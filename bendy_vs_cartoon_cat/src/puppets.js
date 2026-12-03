'use strict';
/* Character rigs built from the supplied reference sprites (Bendy, Felix, Ink Demon) plus a procedural Cartoon Cat. */
const PUP = {};
const FELIX_HEAD_POLY = [[215, 16], [300, 62], [335, 80], [398, 64], [428, -6], [470, 36], [520, 56], [620, 112], [672, 180], [694, 245], [682, 320], [664, 375], [642, 415], [624, 438], [600, 460], [540, 490], [460, 504], [380, 499], [318, 475], [284, 445], [200, 410], [186, 394], [168, 362], [212, 250], [230, 150]];
const FELIX_NECK = [465, 470];
const BENDY_SPLIT = 393, BENDY_JAW = 283, FELIX_JAW = 335;

function initPuppets() {
  // ---- Bendy (2D): floating head + body
  const b = IMG.bendy; const bh = mk(b.width, BENDY_SPLIT), bb = mk(b.width, b.height - BENDY_SPLIT);
  bh.getContext('2d').drawImage(b, 0, 0); bb.getContext('2d').drawImage(b, 0, -BENDY_SPLIT);
  PUP.bendy = { head: bh, body: bb, w: b.width, h: b.height, sil: {} };
  // ---- Felix: head cut out along a polygon, body keeps a black "neck base" behind it
  const f = IMG.felix; const fh = mk(f.width, 520), fb = mk(f.width, f.height);
  let x = fh.getContext('2d'); x.save(); x.beginPath(); FELIX_HEAD_POLY.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.clip(); x.drawImage(f, 0, 0); x.restore();
  x = fb.getContext('2d'); x.drawImage(f, 0, 0); x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); FELIX_HEAD_POLY.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); x.restore();
  x.save(); x.beginPath(); FELIX_HEAD_POLY.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.clip(); x.fillStyle = '#161210'; x.beginPath(); x.ellipse(468, 478, 178, 78, 0, 0, TAU); x.fill(); x.restore();
  PUP.felix = { head: fh, body: fb, w: f.width, h: f.height, sil: {} };
  // ---- Ink Demon
  const d = IMG.demon; PUP.demon = { img: d, w: d.width, h: d.height, sil: {} };
  const gl = mk(d.width + 160, d.height + 160); x = gl.getContext('2d'); x.filter = 'blur(26px)'; x.drawImage(silhouette(d, 'rgb(255,190,90)'), 80, 80); PUP.demon.glow = gl;
  PUP.b3 = { img: IMG.bendy3d, w: IMG.bendy3d.width, h: IMG.bendy3d.height, sil: {} };
  // small cached copy of the 3D Bendy (the source is huge)
  const s3 = mk(740, 1028); s3.getContext('2d').drawImage(IMG.bendy3d, 0, 0, 740, 1028); PUP.b3.small = s3;
}
function silOf(p, key, src, color) { const k = key + color; if (!p.sil[k]) p.sil[k] = silhouette(src, color); return p.sil[k]; }

/* beat-driven rubber-hose dance pose */
function dance(t, e = 1, off = 0) {
  const b = beat(t + off); const par = (b.i % 2) ? -1 : 1; const hop = Math.sin(Math.PI * b.ph); const sq = Math.exp(-b.since * 9);
  return { dy: -hop * 30 * e, squash: (sq * .1 - hop * .035) * e, lean: par * hop * .075 * e, tilt: -par * Math.sin(Math.PI * b.ph + .5) * .13 * e, headLift: hop * 10 * e };
}
// mouth flap from the vocal stem
const talkAmt = (t, k = 1) => clamp(Math.pow(A.vocal(t), .8) * 1.5 * k);

/* ---------------- BENDY ---------------- */
function drawBendy(c, o) {
  const P = PUP.bendy, s = o.s || 1, sq = o.squash || 0, t = o.t || 0;
  const col = o.sil; const head = col ? silOf(P, 'h', P.head, col) : P.head, body = col ? silOf(P, 'b', P.body, col) : P.body;
  c.save(); c.translate(o.x, o.y + (o.dy || 0) * s); c.rotate(o.lean || 0); c.scale((o.flip ? -1 : 1) * s * (1 + sq * .7), s * (1 - sq) * (1 + (o.stretch || 0)));
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  const bw = P.w, bhh = P.h - BENDY_SPLIT;
  if (o.melt) meltDraw(c, body, -bw / 2, -bhh, o.melt, t, 3); else c.drawImage(body, -bw / 2, -bhh);
  if (o.drip && !col) { drips(c, -150, -70, -bhh + 300, o.drip, t, 31, { len: 150, w: 10, n: 4 }); drips(c, 70, 150, -bhh + 300, o.drip, t, 37, { len: 150, w: 10, n: 4 }); drips(c, -60, 60, -bhh + 50, o.drip * .9, t, 41, { len: 220, w: 9, n: 5 }); }
  // head
  const talk = o.talk || 0, jaw = 1 + talk * .34, jh = BENDY_SPLIT - BENDY_JAW;
  c.save(); c.translate((o.headX || 0), -bhh + 6 - (o.headLift || 0)); c.rotate(o.tilt || 0); const hp = 1 + (o.headPop || 0); c.scale(hp, hp);
  c.translate(0, -(jaw - 1) * jh);
  if (o.melt) meltDraw(c, head, -bw / 2, -BENDY_SPLIT, o.melt * .8, t, 9);
  else { c.drawImage(head, 0, 0, bw, BENDY_JAW, -bw / 2, -BENDY_SPLIT, bw, BENDY_JAW); c.drawImage(head, 0, BENDY_JAW, bw, jh, -bw / 2, -BENDY_SPLIT + BENDY_JAW - .5, bw, jh * jaw + .5); }
  if (o.drip && !col) {
    // ink running down the face from the hairline, and hanging from the chin
    c.save(); c.beginPath(); c.arc(0, -BENDY_SPLIT + 205, 196, 0, TAU); c.clip();
    drips(c, -150, 150, -BENDY_SPLIT + 118, o.drip, t, 51, { len: 330, w: 13, n: 9 }); c.restore();
    for (let i = 0; i < 7; i++) { const dx = -150 + i * 50 + (hash(i * 7.7) - .5) * 20; const yy = -BENDY_SPLIT + 205 + Math.sqrt(Math.max(0, 198 * 198 - dx * dx)); drips(c, dx - 12, dx + 12, yy - 8, o.drip * (0.6 + hash(i) * .6), t, 61 + i, { len: 190, w: 11, n: 1, drops: o.drip > .5 }); }
  }
  if (o.frown && !col) { c.save(); c.translate(0, -BENDY_SPLIT + 326); c.scale(1, -1); c.drawImage(head, 128, 284, 194, 84, -95, -42, 194, 84); c.restore(); }
  if (o.eyes === 'hollow' && !col) { c.fillStyle = '#000'; ell(c, -77, -BENDY_SPLIT + 230, 50, 62); c.fill(); ell(c, 77, -BENDY_SPLIT + 230, 50, 62); c.fill(); }
  c.restore();
  c.restore();
}
// draw a sprite in vertical strips that sag/stretch downwards (melting)
function meltDraw(c, img, dx, dy, m, t, seed) {
  const sw = 10; for (let x = 0; x < img.width; x += sw) { const i = x / sw; const k = m * (.15 + 1.6 * Math.pow(.5 + .5 * fbm(i * .31 + seed, seed), 2)) * (1 + .12 * Math.sin(t * 5 + i)); c.drawImage(img, x, 0, sw, img.height, dx + x, dy + img.height * k * .12, sw + .6, img.height * (1 + k)); }
}

/* ---------------- FELIX (the disguise) ---------------- */
function drawFelix(c, o) {
  const P = PUP.felix, s = o.s || 1, sq = o.squash || 0, t = o.t || 0, st = o.stretch || 0;
  const col = o.sil; const head = col ? silOf(P, 'h', P.head, col) : P.head, body = col ? silOf(P, 'b', P.body, col) : P.body;
  const ox = 540, oy = P.h;                      // feet pivot
  c.save(); c.translate(o.x, o.y + (o.dy || 0) * s); c.rotate(o.lean || 0); c.scale((o.flip ? -1 : 1) * s * (1 + sq * .7) * (1 - st * .1), s * (1 - sq) * (1 + st));
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.armStretch && !col) {   // arms pulled outward (gloves "stretch")
    const a = o.armStretch; c.drawImage(body, 0, 0, 300, P.h, -ox - 300 * a, -oy, 300 * (1 + a), P.h); c.drawImage(body, 300, 0, 320, P.h, -ox + 300, -oy, 320, P.h); c.drawImage(body, 620, 0, 370, P.h, -ox + 620, -oy, 370 * (1 + a), P.h);
  } else if (o.melt) meltDraw(c, body, -ox, -oy, o.melt, t, 5); else c.drawImage(body, -ox, -oy);
  const nk = o.neck || 0, bend = o.neckBend || 0;
  const bx = FELIX_NECK[0] - ox, by = FELIX_NECK[1] - oy;
  const hx = bx + bend, hy = by - nk - (o.headLift || 0);
  if (nk > 2) { c.strokeStyle = col || '#161210'; c.lineCap = 'round'; c.lineWidth = lerp(150, 62, clamp(nk / 500)); c.beginPath(); c.moveTo(bx, by + 10); c.bezierCurveTo(bx - bend * .3, by - nk * .45, hx + bend * .5, hy + nk * .45, hx, hy - 30); c.stroke(); }
  c.save(); c.translate(hx, hy); c.rotate(o.tilt || 0); const hp = 1 + (o.headPop || 0); c.scale(hp, hp);
  if (o.customHead) o.customHead(c); else felixHeadCore(c, o, col);
  c.restore();
  c.restore();
}
// Felix's head with the neck joint at the origin (sprite units)
function felixHeadCore(c, o = {}, col) {
  const P = PUP.felix, t = o.t || 0; const head = col ? silOf(P, 'h', P.head, col) : P.head;
  const talk = o.talk || 0, jaw = 1 + talk * .2 + (o.jaw || 0), jh = 520 - FELIX_JAW;
  c.save(); c.translate(-FELIX_NECK[0], -FELIX_NECK[1] - (jaw - 1) * 60);
  if (o.faceInk && !col) {   // ink spreading inside the head's own outline
    const tc = PUP.tmp || (PUP.tmp = mk(990, 900)), x = tc.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 990, 900);
    x.drawImage(head, 0, 0, P.w, FELIX_JAW, 0, 0, P.w, FELIX_JAW); x.drawImage(head, 0, FELIX_JAW, P.w, jh, 0, FELIX_JAW - .5, P.w, jh * jaw + .5);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#000'; inkFace(x, o.faceInk, t); x.globalCompositeOperation = 'source-over'; c.drawImage(tc, 0, 0);
  } else { c.drawImage(head, 0, 0, P.w, FELIX_JAW, 0, 0, P.w, FELIX_JAW); c.drawImage(head, 0, FELIX_JAW, P.w, jh, 0, FELIX_JAW - .5, P.w, jh * jaw + .5); }
  const HY = y => y <= FELIX_JAW ? y : FELIX_JAW + (y - FELIX_JAW) * jaw;
  if (!col) {
    if (o.eyes === 'stare' || o.eyes === 'hollow') {
      for (const [ex, ey, rx, ry, r] of [[380, 221, 38, 52, -.22], [567, 166, 33, 45, -.3]]) {
        c.fillStyle = o.eyes === 'hollow' ? '#000' : '#fff'; ell(c, ex, ey, rx + (o.eyes === 'hollow' ? 22 : 0), ry + (o.eyes === 'hollow' ? 20 : 0), r); c.fill();
        if (o.eyes === 'stare') { c.fillStyle = '#000'; ell(c, ex + 4 + (o.lookX || 0) * 14, ey + 6 + (o.lookY || 0) * 14, o.pupil || 8, o.pupil || 8); c.fill(); }
      }
    }
    if (o.teeth) {   // too-human teeth along the upper lip
      const n = 11, P0 = [308, 356], P1 = [452, 418], P2 = [612, 322];
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, iu = 1 - u; const tx = iu * iu * P0[0] + 2 * u * iu * P1[0] + u * u * P2[0], ty = iu * iu * P0[1] + 2 * u * iu * P1[1] + u * u * P2[1]; const ang = Math.atan2(2 * iu * (P1[1] - P0[1]) + 2 * u * (P2[1] - P1[1]), 2 * iu * (P1[0] - P0[0]) + 2 * u * (P2[0] - P1[0]));
        const tw = 25, th = (16 + 34 * Math.pow(Math.sin(Math.PI * u), .6)) * o.teeth; c.save(); c.translate(tx, HY(ty) - 2); c.rotate(ang); const sh = .86 + .14 * hash(i * 3.3); c.fillStyle = `rgb(${250 * sh | 0},${244 * sh | 0},${215 * sh | 0})`; rrect(c, -tw / 2, 0, tw, th, 7); c.fill(); c.strokeStyle = 'rgba(60,20,10,.7)'; c.lineWidth = 2; c.stroke(); c.restore(); }
    }
  }
  c.restore();
}
// a loose Felix head (mask, portrait, medallion). (x,y) = centre of the face.
function felixHeadAt(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale((o.flip ? -1 : 1) * s, s); if (o.alpha != null) c.globalAlpha *= o.alpha; c.translate(25, 215); felixHeadCore(c, o, o.sil); c.restore(); }
function inkFace(c, a, t) { c.beginPath(); c.moveTo(150, -20); c.lineTo(720, -20); c.lineTo(720, 40 + a * 520); for (let i = 12; i >= 0; i--) { const x = 150 + i * 47.5; c.lineTo(x, 40 + a * 520 + 30 * Math.sin(i * 1.7 + t * 2) + 60 * (hash(i * 3.1) - .5) * a); } c.closePath(); c.fill(); drips(c, 180, 700, 30 + a * 500, a, t, 77, { len: 200, w: 16, n: 9 }); }

/* ---------------- THE INK DEMON ---------------- */
function drawDemon(c, o) {
  const P = PUP.demon, s = o.s || 1, t = o.t || 0; const col = o.sil; const img = col ? silOf(P, 'd', P.img, col) : P.img;
  const br = 1 + .018 * Math.sin(t * 1.7) + (o.swell || 0);
  c.save(); c.translate(o.x + (o.shake || 0) * jit(t, 71, 1) * 6, o.y + (o.shake || 0) * jit(t, 72, 1) * 6); c.rotate((o.lean || 0) + .012 * Math.sin(t * .9)); c.scale((o.flip ? -1 : 1) * s, s * br);
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.glow) { c.save(); c.globalAlpha *= o.glow; c.drawImage(P.glow, -P.w * .47 - 80, -P.h - 80); c.restore(); }
  c.drawImage(img, -P.w * .47, -P.h);
  if (o.drip && !col) { const dk = { w: 8, drops: true, fall: 260 }; drips(c, -82, 20, -P.h + 428, o.drip, t, 81, Object.assign({ len: 150, n: 4 }, dk)); drips(c, 156, 258, -P.h + 384, o.drip, t, 82, Object.assign({ len: 130, n: 4 }, dk)); drips(c, -262, -176, -P.h + 492, o.drip, t, 83, Object.assign({ len: 120, n: 3 }, dk)); drips(c, -70, 20, -P.h + 292, o.drip, t, 84, Object.assign({ len: 60, n: 3 }, dk, { w: 6, drops: false })); }
  c.restore();
}
function drawBendy3D(c, o) {
  const P = PUP.b3, s = (o.s || 1) * 2, t = o.t || 0; const col = o.sil; const img = col ? silOf(P, 's', P.small, col) : P.small;
  c.save(); c.translate(o.x, o.y); c.rotate(o.lean || 0); c.scale((o.flip ? -1 : 1) * s, s * (1 + (o.stretch || 0))); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.melt) meltDraw(c, img, -370, -1028, o.melt, t, 13); else c.drawImage(img, -370, -1028);
  c.restore();
}

/* ---------------- CARTOON CAT (procedural) ---------------- */
// feet at (o.x,o.y); about 1000 units tall at s=1 (before neck extension).
function drawCat(c, o) {
  const s = o.s || 1, t = o.t || 0, neck = o.neck || 0, jaw = o.jaw || 0, arms = o.arms || 0, body = o.fill || '#040404';
  const sway = (k, sp = 1) => Math.sin(t * sp * .8 + k * 1.9) * (o.sway == null ? 1 : o.sway);
  c.save(); c.translate(o.x, o.y); c.rotate((o.lean || 0) + sway(0, .6) * .012); c.scale((o.flip ? -1 : 1) * s, s);
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = body; c.fillStyle = body;
  const limb = (pts, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  // tail
  c.lineWidth = 12; c.beginPath(); c.moveTo(10, -440); c.bezierCurveTo(150, -400, 210 + sway(3) * 20, -520, 170 + sway(4) * 30, -640); c.stroke();
  // legs
  for (const sd of [-1, 1]) { limb([[sd * 26, -440], [sd * (58 + sway(sd) * 6), -220], [sd * 44, -14]], 25); ell(c, sd * 62, -8, 46, 15); c.fill(); }
  // torso
  c.beginPath(); c.moveTo(-44, -430); c.bezierCurveTo(-34, -540, -62, -660, -60, -730); c.lineTo(60, -730); c.bezierCurveTo(62, -660, 34, -540, 44, -430); c.closePath(); c.fill();
  if (o.patch !== false && !o.flat) { c.save(); c.globalAlpha *= .22 * (o.detail == null ? 1 : o.detail); c.fillStyle = 'rgb(170,170,160)'; blobPath(c, 0, -545, 30, 5, .5, 11); c.fill(); c.restore(); c.fillStyle = body; }
  // head position
  const bend = o.neckBend || 0; const nx = bend + sway(6, .7) * (4 + neck * .03), ny = -735 - 30 - neck;
  c.lineWidth = lerp(34, 22, clamp(neck / 400)); c.beginPath(); c.moveTo(0, -725); c.bezierCurveTo(-bend * .4, -735 - neck * .5, nx + bend * .6, ny + neck * .4, nx, ny - 10); c.stroke();
  // arms
  for (const sd of [-1, 1]) {
    const a = Array.isArray(arms) ? arms[sd < 0 ? 0 : 1] : arms;
    const sh = [sd * 56, -712], el = [sd * (96 + a * 90 + sway(sd * 2) * 5), -520 - a * 190], wr = [sd * (84 + a * 250 + sway(sd * 3) * 8), -322 - a * 430 + (a > .5 ? 0 : 0)];
    limb([sh, el, wr], 17);
    if (!o.flat) { const ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]); clawHand(c, wr[0], wr[1], .5, ang, { fill: o.glove || 'rgb(214,210,196)', lines: 'rgba(0,0,0,.55)', n: 4, t, seed: sd, curl: o.curl || .12, flip: sd > 0 }); c.strokeStyle = body; c.fillStyle = body; }
  }
  // head
  c.save(); c.translate(nx, ny - 96); c.rotate((o.tilt || 0) + sway(8, .5) * .03);
  const HR = 108;
  if (jaw > 0) { c.fillStyle = body; ell(c, 0, 40 + jaw * 120, HR * .78 - jaw * 8, 70 + jaw * 60); c.fill(); }
  c.fillStyle = body; ell(c, 0, 0, HR + 6, HR - 6); c.fill();
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 38, -84); c.lineTo(sd * 104, -176 - (o.ears || 0) * 30); c.lineTo(sd * 106, -30); c.closePath(); c.fill(); }
  if (!o.flat) {
    const eb = o.eyes == null ? 1 : o.eyes;
    if (eb > 0) for (const sd of [-1, 1]) eyeBall(c, sd * 45, -22, 37, { pupil: o.pupil == null ? .2 : o.pupil, lx: (o.lookX || 0) + sd * -.08, ly: o.lookY || .1, alpha: eb, pie: o.pie, rim: false, c1: 'rgb(170,165,140)' });
    const gw = 176 + jaw * 20;
    grin(c, 0, 50 + jaw * 10, gw, 44 + jaw * 16, { n: 13, curve: .55, open: jaw * 3.2, style: 'human', seed: 4, stain: true, alpha: o.teethA == null ? 1 : o.teethA,
      inner: jaw > .25 ? (U, TH, X) => { const j2 = o.jaw2 || 0; if (j2 > 0) grin(c, 0, 50 + jaw * 95, gw * .62, 26 + j2 * 20, { n: 11, curve: .5, open: j2 * 2.2, style: 'human', seed: 9, stain: true, gum: 'rgb(40,4,6)', alpha: clamp(j2 * 2),
        inner: j2 > .5 ? () => grin(c, 0, 50 + jaw * 95 + j2 * 55, gw * .34, 16 + j2 * 8, { n: 9, curve: .5, open: (j2 - .5) * 2, style: 'human', seed: 14, gum: '#000', alpha: clamp((j2 - .5) * 3) }) : null }); } : null });
  }
  c.restore();
  c.restore();
}
