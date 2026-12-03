'use strict';
/* PRE-ROLL + ROUND 1 (Bendy, "innocent") + first interlude.  Times are song-seconds. */
const BX = 690, BY = 985, BS = .76, FXP = 1270, FY = 992, FS = .5;
const wt = (i, k) => { const w = LY[i].words; return w[k < 0 ? w.length + k : k].t; };
const lineShot = (i, fn, name, t1) => shot(ls(i), t1 == null ? ls(i + 1) : t1, fn, name || 'L' + i);
const STILL = { dy: 0, squash: 0, lean: 0, tilt: 0, headLift: 0 };

/* the standard two-shot of the stage; everything in R1/R2 is a variation on it */
function duo(c, t, o = {}) {
  const sp = o.speaker || 'b';
  c.save(); cam(c, o.cx == null ? 960 : o.cx, o.cy == null ? 540 : o.cy, o.z || 1, o.rot || 0);
  drawStage(c, t, { spot: { x: o.spotX == null ? (sp === 'b' ? 720 : 1230) : o.spotX, y: o.spotY || 520, r: o.spotR || 580, a: o.spotA == null ? 1 : o.spotA }, dim: o.dim || 0, rays: o.rays });
  if (o.door !== false) propDoor(c, 1290, FLOOR_Y, 250, 500, o.doorOpen || 0, { label: o.doorLabel || 'STAGE DOOR', insideFn: o.doorInside });
  if (o.back) o.back(c);
  const bd = o.bPose || (sp === 'b' ? dance(t, o.be == null ? 1 : o.be) : dance(t, .22));
  const fd = o.fPose || (sp === 'f' ? dance(t, o.fe == null ? .7 : o.fe, .08) : STILL);
  const bo = Object.assign({ x: BX, y: BY, s: BS, t, talk: sp === 'b' ? talkAmt(t) : 0 }, bd, o.bendy || {});
  const fo = Object.assign({ x: FXP, y: FY, s: FS, flip: true, t, talk: sp === 'f' ? talkAmt(t) : 0 }, fd, o.felix || {});
  const cr = o.creep || 0;
  if (!o.noShadow) {
    // Felix's shadow runs late - and, as the short goes on, stops matching him at all
    const lag = o.lag == null ? .22 + cr * .7 : o.lag; const ld = o.fPose ? o.fPose : (sp === 'f' ? dance(t - lag, o.fe == null ? .7 : o.fe, .08) : STILL);
    const so = Object.assign({}, fo, ld, { x: (o.shadowX == null ? fo.x : o.shadowX) + 86 + cr * 50, y: fo.y - 26, s: fo.s * (1.14 + cr * .55), stretch: cr * .4, sil: `rgba(0,0,0,${.3 + cr * .25})`, talk: 0, neck: cr * 210, neckBend: cr * 40, tilt: (ld.tilt || 0) - cr * .3, eyes: null, teeth: 0, alpha: o.shadowA, armStretch: 0, jaw: 0, faceInk: 0, melt: 0 }, o.shadow || {});
    if (!o.hideFShadow) drawFelix(c, so);
    if (o.shadowEyes) { c.fillStyle = g(.97); const hx = so.x + 50 * so.s / .5 + (so.neckBend || 0) * -so.s, hy = so.y - (1097 - 250) * so.s * (1 + so.stretch) - so.neck * so.s * (1 + so.stretch); ell(c, hx - 22, hy, 9, 12); c.fill(); ell(c, hx + 26, hy - 6, 9, 12); c.fill(); }
    if (!o.hideB) drawBendy(c, Object.assign({}, bo, { x: bo.x - 70, y: bo.y - 20, s: bo.s * 1.12, sil: 'rgba(0,0,0,.26)', drip: 0, frown: 0, eyes: null }));
  }
  if (o.mid) o.mid(c, bo, fo);
  if (!o.hideB) drawBendy(c, bo);
  if (!o.hideF) drawFelix(c, fo);
  if (o.front) o.front(c, bo, fo);
  if (o.curtains !== false) drawCurtains(c, t, { open: o.open == null ? 1 : o.open });
  c.restore();
  if (o.dark) shade(c, o.dark);
}
const CAM_B = { cx: 700, cy: 560, z: 1.5 }, CAM_F = { cx: 1290, cy: 610, z: 1.5 };
function paper(c, t, tone = .82) {
  c.fillStyle = g(tone); c.fillRect(0, 0, W, H);
  c.save(); c.translate(960, 560); for (let i = 0; i < 24; i += 2) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i / 24 * TAU) * 1800, Math.sin(i / 24 * TAU) * 1800); c.lineTo(Math.cos((i + 1) / 24 * TAU) * 1800, Math.sin((i + 1) / 24 * TAU) * 1800); c.closePath(); c.fillStyle = ga(1, .13); c.fill(); } c.restore();
  const gr = c.createRadialGradient(960, 540, 300, 960, 540, 1100); gr.addColorStop(0, ga(0, 0)); gr.addColorStop(1, ga(0, .35)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
}
// flash-cut to one of the two "shadow" reference plates: the frame briefly breaks out of its 4:3 gate
function plateFlash(c, t, lt, img, o = {}) {
  coverImage(c, img, { z: 1.07 + lt * .05 + (o.z || 0), fx: o.fx, fy: o.fy });
  FX.gate = o.gate == null ? 0 : o.gate; FX.tint = o.tint == null ? .82 : o.tint; FX.grain = .2; FX.flicker = .16; FX.shx = jit(t, 3, 1) * 5; FX.shy = jit(t, 4, 1) * 5; FX.zoom = 1 + .05 * Math.exp(-lt * 9); FX.contrast = 1.3; FX.bright = .92; FX.hal = .2; FX.vig = .8;
  if (lt < 2 / FPS) FX.invert = .9;
}
const looks = {
  r1() { setPal(PAL.bendy); },
  r2(k = 0) { setPal(PAL.felix); FX.grain = .14 + k * .05; FX.flicker = .07 + k * .06; FX.vig = .55 + k * .2; },
};

function buildTimeline() { buildA(); buildB(); buildC(); buildD(); SHOTS.sort((a, b) => a.t0 - b.t0); }

function buildA() {
  /* ---------- the projector wakes up ---------- */
  shot(-PRE, -PRE + 1.1, (c, t, lt) => {
    looks.r1(); const f = frameOf(t); const on = lt > .25 && hash(f * 1.3) > lerp(.75, .1, lt / 1.1);
    c.fillStyle = on ? g(.5 + .4 * hash(f)) : '#000'; c.fillRect(0, 0, W, H);
    if (on && hash(f * 3.1) > .6) { c.fillStyle = g(.1); c.fillRect(0, hash(f) * H, W, 60 + hash(f * 2) * 200); }
    FX.flicker = .5; FX.scratch = 1.4; FX.dust = 2; FX.roll = on ? hash(f * 9) * .2 : 0; FX.blur = 6 * (1 - lt / 1.1);
  }, 'lamp');
  shot(-PRE + 1.1, -4.05, (c, t, lt) => {
    looks.r1(); const dur = (PRE - 1.1 - 4.05) / 3; const i = Math.min(2, Math.floor(lt / dur)); const ph = (lt - i * dur) / dur;
    leader(c, 3 - i, ph); FX.scratch = 1.2; FX.dust = 1.6; FX.flicker = .2; FX.blur = Math.max(0, 3 - lt * 4);
    if (ph > .93) { c.fillStyle = hash(i) > .4 ? '#000' : g(.95); c.fillRect(0, 0, W, H); }
    if (i === 2 && ph > .5 && ph < .56) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.fillStyle = g(.9); ell(c, 960, 540, 200, 200); c.fill(); }
  }, 'leader');
  shot(-4.05, -.12, (c, t, lt) => {
    looks.r1(); cardBG(c, t); const f = frameOf(t); const col = g(.92);
    txt(c, 'AN  OLD-TIME  CARTOON  RAP  BATTLE', 960, 190, { font: 'Limelight', size: 40, fill: col, sp: 6 }); ornament(c, 960, 248, 620, col);
    const glitch = (lt > 2.55 && lt < 2.64) || (lt > 3.3 && lt < 3.42) || (lt > 3.62 && lt < 3.7);
    txt(c, 'BENDY', 960, 388, { font: 'Limelight', size: 190, fill: col });
    txt(c, 'versus', 960, 520, { font: 'FellI', size: 64, fill: g(.75) });
    if (glitch) { jtxt(c, 'CARTOON CAT', 960, 660, { font: 'Creepster', size: 170, fill: col, seed: f }, t, 7, 1); FX.shx = 10 * jit(t, 1, 1); FX.glitch = .5; FX.invert = hash(f) > .6 ? 1 : 0; }
    else txt(c, 'FELIX', 960, 660, { font: 'Limelight', size: 190, fill: col, rot: lt > 2.64 ? .012 : 0 });
    ornament(c, 960, 800, 620, col);
    txt(c, '“Smile for the Audience”', 960, 868, { font: 'FellI', size: 58, fill: col });
    txt(c, 'IN FOUR ROUNDS   ·   ALL TALKING   ·   ALL SMILING', 960, 950, { font: 'Limelight', size: 28, fill: g(.7), sp: 4 });
    // medallions
    c.save(); c.translate(520, 600); c.rotate(-.08); c.scale(.42, .42); c.drawImage(PUP.bendy.head, -223, -200); c.restore();
    c.save(); c.translate(1420, 610); c.rotate(.06); c.scale(-.36, .36); c.drawImage(PUP.felix.head, -440, -260); c.restore();
    FX.fade = ss(lt, 0, .35) * (1 - ss(lt, 3.75, 3.93)); FX.flicker = .12; FX.scratch = .9;
  }, 'title');

  /* ---------- ROUND 1 ---------- */
  // curtain up; Bendy skips in; "...through the studio door!" -> the door opens and the cat steps out
  shot(-.12, ls(1), (c, t, lt) => {
    looks.r1(); const inK = easeOut(remap(t, .15, 1.95)); const dn = dance(t, 1);
    const hop = Math.abs(Math.sin(lt * 9)) * (1 - inK);
    const doorT = wt(0, 5); const dOpen = backOut(remap(t, doorT, doorT + .45)); const fk = easeOut(remap(t, doorT + .35, doorT + 1.6));
    duo(c, t, { open: easeInOut(remap(lt, 0, 1.3)), doorOpen: dOpen, hideF: fk <= 0, hideFShadow: fk < .9, lag: .3,
      bendy: { x: lerp(60, BX, inK), dy: dn.dy * inK - hop * 70, lean: (1 - inK) * .12 + dn.lean * inK, talk: t > 1.8 ? talkAmt(t) : 0 },
      felix: { x: lerp(1296, FXP, fk), y: lerp(FLOOR_Y + 6, FY, fk), s: lerp(.4, FS, fk), dy: -Math.sin(fk * Math.PI * 3) * 26 * (1 - fk), alpha: clamp(fk * 4) },
      fPose: STILL });
    FX.fade = ss(lt, 0, .3); FX.zoom = 1 + .02 * Math.exp(-Math.max(0, t - 2.42) * 6) * (t > 2.42 ? 1 : 0);
  }, 'r1_open');
  // "A kitty with a grin I've seen a thousand times before!"
  shot(ls(1), 9.45, (c, t, lt) => {
    looks.r1(); const th = wt(1, 8);
    duo(c, t, Object.assign({}, CAM_F, { z: 1.45 + lt * .03, speaker: 'b', hideB: true, spotX: 1280, lag: .3, fPose: { dy: 0, squash: 0, lean: Math.sin(t * 2.2) * .03, tilt: Math.sin(t * 2.2 + .6) * .07, headLift: 0 },
      mid: (cc, bo, fo) => { for (let k = 7; k >= 1; k--) { const a = backOut(remap(t, th + (k - 1) * .09, th + (k - 1) * .09 + .14)); if (a > 0) drawFelix(cc, Object.assign({}, fo, { x: fo.x - k * 74 * a, y: fo.y - k * 6, s: fo.s * (1 - k * .045), alpha: .85 - k * .09, sil: k % 2 ? null : undefined })); } } }));
  }, 'r1_kitty');
  shot(9.45, ls(2), (c, t, lt) => { looks.r1(); const d = dance(t, 1.5); duo(c, t, Object.assign({}, CAM_B, { hideF: true, hideFShadow: true, bPose: Object.assign(d, { tilt: d.tilt * 1.4 }), bendy: { flip: beat(t).i % 4 >= 2 } })); }, 'r1_bsolo');
  // "Did somebody erase you? Did your animator quit?"
  lineShot(2, (c, t, lt) => {
    looks.r1(); const u = remap(lt, .1, 1.25); const back = lt > 1.95;
    const ep = k => [FXP + 30 + Math.sin(k * 15) * 150, 430 + k * 480];
    duo(c, t, { lag: .3, front: cc => {
      if (!back && u > 0) { cc.strokeStyle = g(.86); cc.lineWidth = 96; cc.lineCap = 'round'; cc.lineJoin = 'round'; cc.beginPath(); for (let k = 0; k <= u; k += .01) { const p = ep(k); k === 0 ? cc.moveTo(p[0], p[1]) : cc.lineTo(p[0], p[1]); } cc.stroke();
        cc.fillStyle = g(.55); for (let i = 0; i < 26; i++) { const k = hash(i) * u, p = ep(k); ell(cc, p[0] + (hash(i * 3) - .5) * 190, p[1] + 60 + hash(i * 5) * 90 + (u - k) * 300, 7, 4, i); cc.fill(); } }
      if (!back) { const p = ep(u); propEraser(cc, p[0], p[1], 1.1, -.5 + Math.sin(u * 15) * .3); }
      const sg = backOut(remap(lt, 1.15, 1.5)); if (sg > 0) { cc.save(); cc.translate(960, -330 + sg * 330 + 200); cc.rotate(Math.sin(lt * 5) * .05 * (2.3 - lt)); cc.strokeStyle = g(.05); cc.lineWidth = 4; cc.beginPath(); cc.moveTo(-150, -400); cc.lineTo(-150, 0); cc.moveTo(150, -400); cc.lineTo(150, 0); cc.stroke(); cc.fillStyle = g(.95); rrect(cc, -230, 0, 460, 150, 12); cc.fill(); cc.lineWidth = 6; cc.stroke(); txt(cc, 'ANIMATOR WANTED', 0, 52, { font: 'Limelight', size: 40, fill: g(.05) }); txt(cc, 'inquire within', 0, 108, { font: 'FellI', size: 36, fill: g(.2) }); cc.restore(); }
    }, felix: back ? { headPop: .12 * Math.exp(-(lt - 1.95) * 9) } : {} });
  }, 'r1_erase');
  // "I could draw a better kitty with a teeny drop of ink!"
  lineShot(3, (c, t, lt) => {
    looks.r1(); paper(c, t); const p = easeInOut(remap(lt, .15, 1.55));
    c.fillStyle = g(.97); c.save(); c.translate(1010, 520); c.rotate(-.04); c.fillRect(-330, -400, 660, 800); c.strokeStyle = g(.3); c.lineWidth = 3; c.strokeRect(-330, -400, 660, 800); doodleCat(c, 0, -130, 1.25, p);
    if (lt > 1.6) { scrawl(c, 'better kitty', 20, 330, 60, -.05, g(.05), t); c.strokeStyle = g(.05); c.lineWidth = 6; c.beginPath(); c.moveTo(-120, 372); c.quadraticCurveTo(20, 392, 170, 364); c.stroke(); }
    c.restore();
    propPen(c, 1330 - p * 120 + Math.sin(lt * 23) * 16 * (p < 1 ? 1 : 0), 500 + Math.cos(lt * 19) * 22 * (p < 1 ? 1 : 0) - (p >= 1 ? 60 : 0), 1.1, .5);
    const dk = remap(t, wt(3, 9), wt(3, 9) + .28); if (dk > 0) { if (dk < 1) { c.fillStyle = '#000'; ell(c, 600, lerp(180, 760, dk * dk), 13, 20); c.fill(); } else splat(c, 600, 770, 46, 5); }
    const d = dance(t, 1); drawBendy(c, Object.assign({ x: 420, y: 1230, s: 1.0, t, talk: talkAmt(t) }, d, { lean: .12 + d.lean }));
  }, 'r1_doodle');
  // "Your name's on someone else's little title card, how quaint!"
  lineShot(4, (c, t, lt) => {
    looks.r1(); c.save(); cam(c, 960, 540, 1 + lt * .03, Math.sin(lt * 2) * .004); cardBG(c, t, { bg: .07 }); const col = g(.92);
    txt(c, 'starring', 960, 250, { font: 'FellI', size: 60, fill: col }); ornament(c, 960, 310, 480, col);
    // what is under the label
    const peel = easeOut(remap(lt, .5, 1.9));
    c.save(); c.translate(960, 500); c.rotate(-.035);
    c.save(); rrect(c, -330, -110, 660, 220, 6); c.clip(); c.fillStyle = '#000'; c.fillRect(-340, -120, 680, 240); c.strokeStyle = g(.5); c.lineWidth = 5; for (let i = 0; i < 40; i++) { c.beginPath(); const x = -320 + hash(i) * 640, y = -100 + hash(i * 3) * 200; c.moveTo(x, y); c.lineTo(x + 60 * (hash(i * 5) - .2), y + 80 * (hash(i * 7) - .5)); c.stroke(); }
    if (peel > .55) eyeBall(c, 230, 40, 34, { pupil: .2, lx: -.5, ly: -.3, alpha: remap(peel, .55, .8) }); c.restore();
    // the label, peeling from the bottom-right corner
    c.save(); c.beginPath(); const px = 330 - peel * 300, py = 110 - peel * 150; c.moveTo(-330, -110); c.lineTo(330, -110); c.lineTo(330, py); c.lineTo(px, 110); c.lineTo(-330, 110); c.closePath(); c.fillStyle = g(.95); c.fill(); c.clip(); txt(c, 'FELIX', 0, 8, { font: 'Londrina', size: 210, fill: g(.04) }); c.restore();
    c.beginPath(); c.moveTo(330, py); c.lineTo(px, 110); c.lineTo(px + (330 - px) * .25, py + (110 - py) * .2); c.closePath(); c.fillStyle = g(.7); c.fill(); c.strokeStyle = g(.1); c.lineWidth = 3; c.stroke();
    for (const [tx, ty, r] of [[-300, -104, -.5], [296, -100, .6]]) { c.save(); c.translate(tx, ty); c.rotate(r); c.fillStyle = ga(.8, .75); c.fillRect(-50, -18, 100, 36); c.restore(); }
    c.restore();
    txt(c, 'THE  CAT', 960, 720, { font: 'Limelight', size: 130, fill: col }); txt(c, '(or so the card says)', 960, 850, { font: 'FellI', size: 44, fill: g(.6) });
    c.restore();
  }, 'r1_card');
  // "Can't tell where Felix finishes and where begins the paint!"
  lineShot(5, (c, t, lt) => {
    looks.r1(); const k = easeOut(remap(lt, .2, 1.6));
    duo(c, t, Object.assign({}, CAM_F, { cx: 1250, hideB: true, lag: .35, mid: cc => {
      // the brush stroke his arm turns into
      cc.save(); cc.fillStyle = '#16120f'; cc.beginPath(); const x0 = 1105, y0 = 640, x1 = lerp(1105, 640, k);
      cc.moveTo(x0, y0 - 46); for (let x = x0; x >= x1; x -= 20) cc.lineTo(x, y0 - 44 + 16 * Math.sin(x * .02) - 10 * hash(x)); for (let x = x1; x <= x0; x += 20) cc.lineTo(x - 30 * hash(x * 3) * (x < x1 + 120 ? 1 : 0), y0 + 44 + 16 * Math.sin(x * .02) + 12 * hash(x * 7)); cc.closePath(); cc.fill();
      drips(cc, x1, x0, y0 + 40, k, t, 11, { len: 200, w: 12, n: 9, color: '#16120f' }); cc.restore(); },
      front: cc => { drips(cc, 1400, 1530, 728, k, t, 21, { len: 190, w: 11, n: 4, color: '#16120f', drops: true, fall: 200 }); drips(cc, 1180, 1300, 800, k * .8, t, 23, { len: 130, w: 10, n: 3, color: '#16120f' }); } }));
  }, 'r1_paint');
  // "Here at Joey's, every pencil has a purpose on the page,"
  lineShot(6, (c, t, lt) => {
    looks.r1(); paper(c, t, .9); c.strokeStyle = ga(0, .22); c.lineWidth = 3; for (let y = 170; y < H; y += 92) { c.beginPath(); c.moveTo(240, y); c.lineTo(1680, y); c.stroke(); }
    c.strokeStyle = ga(0, .35); c.beginPath(); c.moveTo(420, 0); c.lineTo(420, H); c.stroke();
    for (let i = 0; i < 6; i++) { const x = 460 + i * 200; propPencil(c, x, 840, 1.25, t, i); c.fillStyle = ga(0, .25); ell(c, x, 905, 60, 12); c.fill(); }
    txt(c, 'JOEY DREW STUDIOS', 960, 110, { font: 'Limelight', size: 54, fill: g(.1), sp: 6 });
  }, 'r1_pencils');
  // "Every little dancing devil knows his place upon the stage!"
  lineShot(7, (c, t, lt) => {
    looks.r1(); const d = dance(t, 1.7);
    duo(c, t, Object.assign({}, CAM_B, { cy: 620, z: 1.35, hideF: true, hideFShadow: true, bPose: d, bendy: { flip: beat(t).i % 2 === 0 },
      mid: cc => { cc.save(); cc.translate(BX, BY + 6); cc.scale(1, .32); cc.strokeStyle = g(.95); cc.lineWidth = 12; cc.setLineDash([26, 18]); cc.beginPath(); cc.arc(0, 0, 250, 0, TAU); cc.stroke(); cc.setLineDash([]); cc.lineWidth = 16; cc.beginPath(); cc.moveTo(-60, -60); cc.lineTo(60, 60); cc.moveTo(60, -60); cc.lineTo(-60, 60); cc.stroke();
        for (let i = 0; i < 4; i++) { cc.fillStyle = g(.95); const a = i / 4 * TAU + .5; ell(cc, Math.cos(a) * 250, Math.sin(a) * 250, 46, 64, a); cc.fill(); txt(cc, String(i + 1), Math.cos(a) * 250, Math.sin(a) * 250, { font: 'Limelight', size: 70, fill: g(.05) }); } cc.restore(); } }));
  }, 'r1_place');
  // "Mr. Lawrence loves my music, he can play it in his sleep,"
  lineShot(8, (c, t, lt) => {
    looks.r1(); paper(c, t, .8);
    staves(c, 200, 1720, 240, t, 26); staves(c, 200, 1720, 620, t + 2, 30);
    for (let i = 0; i < 12; i++) { const x = 1750 - ((lt * 330 + i * 150) % 1560); const row = i % 2; const y = staveY(x, row ? 620 : 240, t + (row ? 2 : 0), row ? 30 : 26) + 20 + (i % 3) * 18; const hp = Math.exp(-beat(t + i * .1).since * 6); musicNote(c, x, y - hp * 26, 1, i % 3 === 0 ? 1 : 0, Math.sin(t * 3 + i) * .15); }
    // the sleeping conductor
    c.save(); c.translate(1280, 1080); c.rotate(.1 + Math.sin(t * 1.2) * .02); prophet(c, 0, 0, 1.45, t, { arms: 0, mask: false, fill: g(.06) }); c.restore();
    c.save(); c.translate(1090, 560); c.rotate(-.9 + Math.sin(beat(t).ph * Math.PI) * .7); c.strokeStyle = g(.06); c.lineWidth = 32; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 100); c.lineTo(0, 0); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(-150, -110); c.stroke(); c.restore();
    for (let i = 0; i < 3; i++) { const k = (lt * .6 + i * .33) % 1; txt(c, 'Z', 1420 + k * 130 + i * 10, 470 - k * 230, { font: 'Limelight', size: 50 + k * 70, fill: g(.06), alpha: 1 - k, rot: .2 }); }
    const d = dance(t, 1); drawBendy(c, Object.assign({ x: 560, y: 1160, s: .86, t, talk: talkAmt(t) }, d));
  }, 'r1_lawrence');
  // "He's been downstairs making promises he probably shouldn't keep!"
  lineShot(9, (c, t, lt) => {
    looks.r1(); c.fillStyle = g(.04); c.fillRect(0, 0, W, H); const z = 1 + lt * .09;
    c.save(); cam(c, 960, 600, z);
    for (let i = 0; i < 11; i++) { const u = i / 10; const y = lerp(1100, 560, Math.pow(u, .7)), w = lerp(1500, 330, Math.pow(u, .8)), h = lerp(120, 20, u); const gr = c.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, g(lerp(.1, .22, u))); gr.addColorStop(1, g(lerp(.34, .3, u))); c.fillStyle = gr; c.fillRect(960 - w / 2, y - h, w, h + 2); c.fillStyle = g(lerp(.7, .5, u)); c.fillRect(960 - w / 2, y - 5, w, 5); }
    c.strokeStyle = g(.5); c.lineWidth = 9; c.beginPath(); c.moveTo(960 - 750, 1100); c.lineTo(960 - 190, 520); c.moveTo(960 + 750, 1100); c.lineTo(960 + 190, 520); c.stroke();
    c.fillStyle = g(.02); c.fillRect(0, 0, 960 - 330 / 2 - 40, 620); c.fillRect(960 + 330 / 2 + 40, 0, 900, 620);
    // the room at the bottom
    lightDoor(c, 960, 548, 290, 380, 1, { col: g(.55 + .1 * jit(t, 1, 2)), spill: false });
    cutout(c, 990, 548, .3, { sil: g(.04) }); kneeler(c, 880, 548, .42, { fill: g(.02), arms: .5 + .5 * Math.sin(t * 4) });
    candle(c, 840, 548, .5, 1, t, 1); candle(c, 1070, 548, .5, 1, t, 2);
    scrawl(c, 'HE WILL SET US FREE', 620, 330, 54, -.06, g(.5), t); txt(c, 'MUSIC DEPT.  ↓', 960, 150, { font: 'Limelight', size: 44, fill: g(.6) }); scrawl(c, 'promise?', 1400, 400, 50, .08, g(.4), t, 9);
    c.restore(); FX.vig = .9; FX.grain = .17;
  }, 'r1_downstairs');
  // "Would you like to meet my choir? ..." / "...they keep on singing when the music goes away!"
  shot(ls(10), ls(12), (c, t, lt) => {
    looks.r1(); const two = t >= ls(11); const off = two ? ss(t, ls(11) + .5, ls(11) + 1.3) : 0;
    c.save(); cam(c, 960, 560 + off * 40, 1.0 + (two ? .16 + (t - ls(11)) * .06 : lt * .02));
    drawStage(c, t, { spot: { x: 960, y: 540, r: 700, a: 1 - off * .85 }, dim: off * .8 });
    c.fillStyle = g(.94); rrect(c, 610, 150, 700, 110, 14); c.fill(); c.strokeStyle = g(.05); c.lineWidth = 6; c.stroke(); txt(c, two ? 'THE  CHOIR' : 'THE  CHOIR', 960, 208, { font: 'Limelight', size: 70, fill: g(.05), sp: 6 });
    choir(c, t, { rows: 3, per: 6, y: 960, s: 1.02, lookX: 0, eye: 1 + off * .35, sing: 1, vocal: two ? 1 : .5 + .5 * talkAmt(t) });
    if (!two) for (let i = 0; i < 7; i++) { const k = (lt * .5 + i * .14) % 1; musicNote(c, 380 + i * 200, 620 - k * 300 + Math.sin(i) * 60, .9, i % 2, Math.sin(t * 3 + i) * .2, ga(0, 1 - k)); }
    else for (let i = 0; i < 7; i++) { const k = easeIn(remap(t, ls(11) + .5 + i * .06, ls(11) + 1.1 + i * .06)); musicNote(c, 380 + i * 200, lerp(420 + Math.sin(i) * 60, 1010, k), .9, i % 2, k * (1.4 + i), g(.05)); }
    drawCurtains(c, t, { open: 1 }); c.restore();
    if (off > 0) { FX.vig = .55 + off * .35; FX.flicker = .07 + off * .1; }
  }, 'r1_choir');
  // "Let's play hide-and-seek together! Run along and hide!"
  lineShot(12, (c, t, lt) => {
    looks.r1(); const run = easeIn(remap(t, wt(12, 6) - .1, wt(12, 9) + .5)); const sg = backOut(remap(lt, .1, .5));
    duo(c, t, { fPose: { dy: -Math.abs(Math.sin(lt * 11)) * 30 * (run > 0 && run < 1 ? 1 : 0), squash: 0, lean: -run * .1, tilt: 0, headLift: 0 }, felix: { x: FXP + run * 620 }, shadowX: FXP + easeIn(remap(t, wt(12, 9) + .35, wt(12, 9) + 1.0)) * 640, lag: .3,
      bendy: { flip: run > .5 },
      back: cc => { cc.save(); cc.translate(960, -400 + sg * 400 + 200); cc.rotate(Math.sin(lt * 3.2) * .04 * Math.max(0, 2 - lt)); cc.strokeStyle = g(.05); cc.lineWidth = 4; cc.beginPath(); cc.moveTo(-260, -400); cc.lineTo(-260, 0); cc.moveTo(260, -400); cc.lineTo(260, 0); cc.stroke(); cc.fillStyle = g(.95); rrect(cc, -360, 0, 720, 170, 16); cc.fill(); cc.lineWidth = 7; cc.stroke(); txt(cc, 'HIDE  &  SEEK', 0, 90, { font: 'Limelight', size: 96, fill: g(.05) }); cc.restore(); } });
  }, 'r1_hide');
  // "If you find a little Miracle Station, hop inside!"
  lineShot(13, (c, t, lt) => {
    looks.r1(); c.save(); cam(c, 960, 560 - lt * 14, 1 + lt * .075);
    drawStage(c, t, { spot: { x: 960, y: 480, r: 520, a: .8 }, dim: .25, rays: false });
    const blink = (lt % 2.1) > 1.95 ? .1 : 1; const op = ss(lt, 2.4, 4.2) * .22;
    miracleStation(c, 960, 990, 1.3, t, { open: op, slotFn: cc => { if (lt > .9) { const lx = Math.sin(lt * 1.6) * 6; cc.fillStyle = g(.97); ell(cc, -30 + lx, 0, 13, 15 * blink); cc.fill(); ell(cc, 30 + lx, 0, 13, 15 * blink); cc.fill(); cc.fillStyle = '#000'; ell(cc, -30 + lx * 1.6, 2, 4, 5 * blink); cc.fill(); ell(cc, 30 + lx * 1.6, 2, 4, 5 * blink); cc.fill(); } } });
    if (op > .04) { const dw = 1.3 * 240 * (1 - op * .7); clawHand(c, 960 - 156 + dw + 34, 620, .34, Math.PI * .98, { fill: g(.03), n: 4, curl: .55 + .1 * Math.sin(t * 2), t, long: 1.25 }); }
    drawCurtains(c, t, { open: 1 }); c.restore(); FX.vig = .7;
  }, 'r1_station');
  // "I'll be counting very slowly, give you plenty time to flee," / "...when I only get to three!"
  shot(ls(14), wt(15, -1) - .04, (c, t, lt) => {
    looks.r1(); const k = remap(t, ls(14), wt(15, -1)); const one = wt(14, 2), two = wt(14, 6);
    const tilt = easeInOut(k) * .62; const d = dance(t, .5 * (1 - k));
    duo(c, t, { cx: lerp(700, 690, k), cy: lerp(560, 500, k), z: lerp(1.4, 2.25, easeInOut(k)), hideF: true, hideFShadow: true, dim: k * .5, spotA: 1 - k * .5, door: false,
      bPose: { dy: d.dy, squash: d.squash, lean: d.lean, tilt: tilt + jit(t, 2, 3) * .015 * k, headLift: 0 }, bendy: { headPop: k * .1, talk: talkAmt(t) * (1 - k * .5) },
      back: cc => { for (const [n, tt, x, y] of [['1', one, 1000, 330], ['2', two, 990, 610]]) { const a = backOut(remap(t, tt, tt + .2)); if (a > 0) { cc.save(); cc.translate(x, y); cc.scale(a, a); txt(cc, n, 0, 0, { font: 'Scrawl', size: 250, fill: g(.06), rot: (hash(x) - .5) * .2 }); cc.restore(); } } } });
    FX.vig = .55 + k * .4; FX.flicker = .07 + k * .1;
  }, 'r1_count');
  shot(wt(15, -1) - .04, ls(16) + .45, (c, t, lt) => {
    plateFlash(c, t, lt, IMG.bendyShadow, { fy: .47 }); setPal(PAL.bendy); FX.tint = .7;
    txt(c, '3', 1500, 250, { font: 'Scrawl', size: 330, fill: 'rgb(255,236,190)', rot: .12, alpha: .9 * (1 - ss(lt, .5, .9)) });
  }, 'r1_three');
  // "Why's your shadow getting longer when the spotlight hasn't moved?"
  shot(ls(16) + .45, wt(16, 8) - .05, (c, t, lt) => {
    looks.r1(); const k = easeIn(remap(lt, 0, wt(16, 8) - ls(16) - .45));
    duo(c, t, Object.assign({}, CAM_F, { cx: 1300, cy: 560 - k * 60, z: 1.25, hideB: true, creep: k * 1.1, shadowEyes: k > .55, fPose: { dy: 0, squash: 0, lean: 0, tilt: Math.sin(t * 2) * .04, headLift: 0 } }));
    FX.vig = .55 + k * .3;
  }, 'r1_shadow');
  shot(wt(16, 8) - .05, ls(17), (c, t, lt) => { plateFlash(c, t, lt, IMG.felixShadow, { fy: .45 }); setPal(PAL.felix); FX.tint = .75; }, 'r1_shadow_plate');
  // "There's a funny little something underneath that friendly suit!"
  lineShot(17, (c, t, lt) => {
    looks.r1(); const k = easeOut(remap(lt, .35, 1.7));
    duo(c, t, { cx: 1250, cy: 720, z: 2.5 + lt * .1, hideB: true, noShadow: true, fPose: STILL, front: cc => {
      const x = 1236, y0 = 668, y1 = 668 + 150; const yz = lerp(y0, y1 - 10, k); const w = 34 * k;
      cc.fillStyle = '#000'; cc.beginPath(); cc.moveTo(x, y0 - 4); cc.quadraticCurveTo(x - w * 1.5, (y0 + yz) / 2, x, yz); cc.quadraticCurveTo(x + w * 1.5, (y0 + yz) / 2, x, y0 - 4); cc.fill();
      cc.strokeStyle = g(.85); cc.lineWidth = 2.2; for (let y = y0; y < y1; y += 7) { const o = y < yz ? w * 1.5 * Math.sin((y - y0) / Math.max(1, yz - y0) * Math.PI) * .52 : 0; cc.beginPath(); cc.moveTo(x - o - 5, y); cc.lineTo(x - o, y); cc.moveTo(x + o, y); cc.lineTo(x + o + 5, y); cc.stroke(); }
      cc.fillStyle = g(.9); rrect(cc, x - 6, yz, 12, 20, 3); cc.fill(); cc.strokeStyle = '#000'; cc.lineWidth = 1.5; cc.stroke();
      if (k > .6) eyeBall(cc, x, (y0 + yz) / 2 + 4, 11 * remap(k, .6, .9), { pupil: .3, lx: Math.sin(t * 5) * .5, ly: -.2, rim: false });
    } });
  }, 'r1_suit');
  // "Keep your gloves on, keep your chin up, keep that smile from slipping down,"
  lineShot(18, (c, t, lt) => {
    looks.r1(); const tg = wt(18, 0), tc = wt(18, 4), tsm = wt(18, 9);
    const gl = backOut(remap(t, tg + .1, tg + .3)); const chin = bump(t, tc, tsm, .12); const slip = easeIn(remap(t, tsm, tsm + .75)) * (t > ls(19) - .12 ? 0 : 1);
    duo(c, t, Object.assign({}, CAM_F, { z: 1.5, hideB: true, lag: .3, fPose: { dy: 0, squash: 0, lean: 0, tilt: chin * .22, headLift: chin * 20 }, felix: { jaw: slip * 1.3 },
      front: cc => { if (gl > 0) for (const [x, y, r] of [[1490, 676, .3], [1098, 606, -.5]]) { cc.save(); cc.translate(x, y); cc.rotate(r); cc.scale(gl, gl); cc.fillStyle = g(.97); cc.strokeStyle = '#000'; cc.lineWidth = 5; blobPath(cc, 0, 0, 58, 3, .16, 9); cc.fill(); cc.stroke(); rrect(cc, -34, 44, 68, 26, 10); cc.fill(); cc.stroke(); cc.lineWidth = 4; for (let i = -1; i <= 1; i++) { cc.beginPath(); cc.moveTo(i * 15, -20); cc.lineTo(i * 15, 14); cc.stroke(); } cc.restore(); } } }));
  }, 'r1_keep');
  // "Nobody enjoys a cartoon with a great big gloomy frown!"
  lineShot(19, (c, t, lt) => {
    looks.r1(); const fr = t > wt(19, 8) - .05 && t < ls(20) - .2; const d = dance(t, fr ? .2 : 1.2);
    duo(c, t, Object.assign({}, CAM_B, { z: fr ? 1.9 : 1.5, cy: fr ? 500 : 560, hideF: true, hideFShadow: true, bPose: d, bendy: { frown: fr, talk: fr ? 0 : talkAmt(t), tilt: fr ? jit(t, 1, 2) * .02 : d.tilt } }));
    if (fr) { FX.vig = .8; FX.shx = jit(t, 7, 1) * 2; }
  }, 'r1_frown');
  // "Every picture has a finish, every gag must have an end!"  /  "When the screen goes black, we'll start again, my furry little friend!"
  shot(ls(20), ls(21), (c, t, lt) => {
    looks.r1(); duo(c, t, { lag: .3 }); const k = easeInOut(remap(lt, .3, 2.1)); irisMask(c, BX, 500, lerp(1300, 230, k));
    const a = backOut(remap(t, wt(20, 9) - .1, wt(20, 9) + .2)); if (a > 0) { c.save(); c.translate(1150, 560); c.rotate(-.08); c.scale(a, a); txt(c, 'The End', 0, 0, { font: 'FellI', size: 190, fill: g(.97), stroke: '#000', lw: 18 }); c.restore(); }
  }, 'r1_end');
  shot(ls(21), 67.0, (c, t, lt) => {
    looks.r1(); const blk = wt(21, 4) - .1, again = wt(21, 5) + .05;
    if (t < again) {
      const k = remap(t, ls(21), blk); duo(c, t, { lag: .3 }); irisMask(c, BX, 500, lerp(230, 0, easeIn(k)));
      if (t >= blk) {   // in the black: only the smile is left
        c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const a = remap(t, blk, blk + .12);
        grin(c, BX, 570, 300, 74, { style: 'demon', n: 9, curve: .6, seed: 3, alpha: a, drip: .5 }); for (const sd of [-1, 1]) { c.save(); c.globalAlpha = a; c.translate(BX + sd * 92, 440); c.scale(sd, 1); c.fillStyle = 'rgb(255,225,150)'; c.beginPath(); c.moveTo(-44, -10); c.arc(0, 0, 62, Math.PI * .98, Math.PI * 2.02); c.lineTo(10, 30); c.closePath(); c.fill(); c.restore(); }
      }
    } else {
      const l2 = t - again; const inK = easeOut(remap(l2, 0, 1.3)); const dn = dance(t, 1); const hop = Math.abs(Math.sin(l2 * 10)) * (1 - inK);
      duo(c, t, { lag: .3, bendy: { x: lerp(60, BX, inK), dy: dn.dy * inK - hop * 70, lean: (1 - inK) * .12 + dn.lean * inK }, felix: { eyes: l2 < .12 ? 'stare' : null } });
      irisMask(c, 960, 540, easeOut(remap(l2, 0, .45)) * 1400);
      if (l2 < 3 / FPS) { leader(c, 3, .2); }
    }
  }, 'r1_again');
  /* ---------- interlude: a bow, and applause from nobody ---------- */
  shot(67.0, 68.55, (c, t, lt) => {
    looks.r1(); const bow = easeOut(remap(lt, 0, .35)) * (1 - ss(lt, 1.1, 1.5));
    duo(c, t, { cx: 900, cy: 560, z: 1.12, lag: .3, bPose: { dy: 0, squash: bow * .14, lean: -bow * .32, tilt: -bow * .45, headLift: 0 }, bendy: { talk: 0 } });
    FX.zoom = 1 + .04 * Math.exp(-lt * 7);
  }, 'bow');
  shot(68.55, ls(22), (c, t, lt) => {
    setPal(PAL.bendy, 1 - ss(lt, 1.2, 2.3)); setPal(PAL.felix, ss(lt, 1.2, 2.3));
    c.save(); cam(c, 960, 540 + lt * 8, 1.04 + lt * .02); seats(c, t, { lum: 1.2 });
    applauseSign(c, 960, 420, .82, Math.floor(lt * 5.5) % 2 === 0);
    // the act card flips over
    const fl = remap(lt, .9, 1.5); c.save(); c.translate(1440, 760); c.rotate(.04); c.strokeStyle = g(.05); c.lineWidth = 9; c.beginPath(); c.moveTo(-90, 180); c.lineTo(-150, 420); c.moveTo(90, 180); c.lineTo(150, 420); c.moveTo(0, 180); c.lineTo(0, 400); c.stroke();
    c.scale(1, Math.abs(Math.cos(fl * Math.PI))); c.fillStyle = g(.95); rrect(c, -210, -200, 420, 390, 14); c.fill(); c.lineWidth = 7; c.stroke();
    if (fl < .5) { txt(c, 'ACT I', 0, -130, { font: 'Limelight', size: 60, fill: g(.05) }); txt(c, 'BENDY', 0, -20, { font: 'Limelight', size: 96, fill: g(.05) }); txt(c, 'the Dancing Demon', 0, 80, { font: 'FellI', size: 44, fill: g(.1) }); }
    else { txt(c, 'ACT II', 0, -130, { font: 'Limelight', size: 60, fill: g(.05) }); txt(c, 'FELIX', 0, -20, { font: 'Limelight', size: 104, fill: g(.05) }); txt(c, '“the Cat”', 0, 84, { font: 'FellI', size: 54, fill: g(.1) }); }
    c.restore(); c.restore();
  }, 'applause');
}
