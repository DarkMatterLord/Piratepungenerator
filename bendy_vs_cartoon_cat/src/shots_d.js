'use strict';
/* TRANSFORMATION 2 + FINAL ROUND — Cartoon Cat. The film is gone; what is left is tape: found footage from a camera that should not have been recording. */
function lookCat(t, o = {}) {
  FX.gate = 0; setPal(PAL.cat); FX.keepRed = 1; FX.tint = .94; FX.grain = .19; FX.flicker = .035; FX.vig = o.vig == null ? .82 : o.vig; FX.barrel = .1; FX.hal = .3; FX.scratch = 0; FX.dust = 0; FX.weave = .15;
  FX.vhs = o.vhs == null ? .6 : o.vhs; FX.ca = .0055; FX.contrast = 1.16;
  const f = frameOf(t); if (hash(f * .731) > .972) FX.glitch = .45 + .5 * hash(f * 1.3); if (hash(f * .113) > .993) FX.roll = (hash(f * 3) - .5) * .25;
  FX.zoom = 1 + .016 * A.bassS(t) + (o.push || 0);
}
const GLOVE = 'rgb(226,224,210)';
function outlined(c, r, col, fn, inner = '#000') { for (let i = 0; i < 8; i++) { c.save(); c.translate(Math.cos(i / 8 * TAU) * r, Math.sin(i / 8 * TAU) * r); fn(col, true); c.restore(); } fn(inner, false); }
function glove(c, x, y, s, a, o = {}) { outlined(c, 5 / s, '#000', (col, edge) => clawHand(c, x, y, s, a, Object.assign({ n: 4, long: 1.25, curl: .2 }, o, { fill: edge ? col : GLOVE, lines: edge ? null : 'rgba(0,0,0,.55)' })), GLOVE); }
function darkGlow(c, x, y, r, a) { const gr = c.createRadialGradient(x, y, r * .05, x, y, r); gr.addColorStop(0, ga(1, a)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
// an empty concrete hall lit only by the lamp on the camera
function catHall(c, t, o = {}) {
  const l = o.lum == null ? 1 : o.lum; const bx0 = 640, bx1 = 1280, by0 = 280, by1 = 790;
  c.fillStyle = g(.015); c.fillRect(-400, -400, W + 800, H + 800);
  const quad = (p, v) => { c.fillStyle = g(v * l); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.lineTo(p[6], p[7]); c.closePath(); c.fill(); };
  quad([-400, -330, bx0, by0, bx0, by1, -400, 1500], .2); quad([W + 400, -330, bx1, by0, bx1, by1, W + 400, 1500], .2);
  quad([-400, 1500, bx0, by1, bx1, by1, W + 400, 1500], .36); quad([-400, -330, bx0, by0, bx1, by0, W + 400, -330], .13); quad([bx0, by0, bx1, by0, bx1, by1, bx0, by1], .075);
  for (let k = 0; k < 4; k++) { const u = Math.pow((k + .6) / 4.4, .8); const hw = lerp(1250, 330, u);
    for (const sd of [-1, 1]) { const x = 960 + sd * hw, y0 = lerp(-330, by0, u), y1 = lerp(1500, by1, u), w = lerp(120, 26, u); c.fillStyle = g(lerp(.34, .15, u) * l); c.fillRect(x - w / 2, y0, w, y1 - y0); c.fillStyle = g(lerp(.5, .22, u) * l); c.fillRect(x - w / 2, y0, w * .18, y1 - y0); }
    c.fillStyle = g(lerp(.26, .12, u) * l); c.fillRect(960 - hw, lerp(-330, by0, u), 2 * hw, lerp(60, 14, u)); }
  c.strokeStyle = ga(0, .5); c.lineWidth = 3; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(960 + i * 110, by1); c.lineTo(960 + i * 420, 1500); c.stroke(); }
  darkGlow(c, 960, o.ly || 600, o.r || 800, .42 * l);
}
function animPaper(c, w, h, inner) { c.fillStyle = ga(0, .5); c.fillRect(-w / 2 + 14, -h / 2 + 14, w, h); c.fillStyle = g(.86); c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = g(.03); for (const px of [-w * .28, 0, w * .28]) { rrect(c, px - 22, -h / 2 + 18, 44, 14, 7); c.fill(); } if (inner) { c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); inner(c); c.restore(); } }
function heartPath(s) { const p = new Path2D(); p.moveTo(0, 30 * s); p.bezierCurveTo(-60 * s, -10 * s, -30 * s, -55 * s, 0, -22 * s); p.bezierCurveTo(30 * s, -55 * s, 60 * s, -10 * s, 0, 30 * s); return p; }
function deskScene(c, t, hk, o = {}) {   // the creator's desk: a drawing, a hand, a heart it was never meant to have
  c.fillStyle = g(.07); c.fillRect(0, 0, W, H); darkGlow(c, 900, 480, 1000, .3);
  c.save(); c.translate(900, 560); c.rotate(-.04); animPaper(c, 760, 900, cc => { drawBendy(cc, { x: 0, y: 400, s: .78, t: 0, eyes: o.hollow ? 'hollow' : null, drip: o.bleed || 0 });
    cc.save(); cc.translate(4, 150); strokeProg(cc, heartPath(1.15), 330, hk, 9, g(.02)); if (o.fill) { cc.globalAlpha = o.fill; cc.fillStyle = 'rgb(200,20,20)'; cc.fill(heartPath(1.15 * (1 + (o.beat || 0) * .25))); } cc.restore();
    if (o.bleed) drips(cc, -40, 50, 180, o.bleed, t, 4, { len: 420, w: 16, n: 5 });
    if (o.ekg) { ekg(cc, -380, 380, -250, t, o.ekg, { col: g(.03), lw: 6, speed: 300, amp: .7 }); } }); c.restore();
  if (!o.noHand) { const hx = 930 + Math.sin(hk * 9) * 22, hy = 735 + Math.cos(hk * 7) * 18; propPen(c, hx, hy, 1.15, .62); c.save(); c.translate(hx, hy); c.rotate(.62); c.fillStyle = g(.02); c.strokeStyle = g(.02); c.lineCap = 'round'; c.lineWidth = 104; c.beginPath(); c.moveTo(70, -330); c.lineTo(420, -1300); c.stroke(); ell(c, 30, -250, 92, 120, .25); c.fill(); for (let i = 0; i < 4; i++) { ell(c, -44 + i * 6, -330 + i * 52, 52, 30, .2); c.fill(); } c.strokeStyle = g(.3); c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-70 + i * 6, -304 + i * 52); c.lineTo(-20 + i * 6, -296 + i * 52); c.stroke(); } c.restore(); }
}

function buildD() {
  /* ---------- "The Ink Demon towers over the stage." ---------- */
  shot(226.95, 228.3, (c, t, lt) => {
    lookInk(t); setPal(PAL.cat, .3 * ss(lt, .3, 1.35)); CAP.on = false;
    c.save(); cam(c, 960, 540, 1.0 + lt * .02); inkRoom(c, t, { lx: 700, ly: 400, r: 950, poolY: 990 });
    drawDemon(c, { x: 720, y: 1130, s: 1.6, t, glow: .5, drip: 1, swell: A.bassS(t) * .03 });
    spotBeam(c, 1450, -100, 1450, 985, 230, .55); c.save(); c.globalAlpha = .8; c.fillStyle = g(.8); c.translate(1450, 990); c.scale(1, .2); c.beginPath(); c.arc(0, 0, 240, 0, TAU); c.fill(); c.restore();
    drawFelix(c, { x: 1450, y: 1000, s: .34, t: 0, eyes: 'stare' }); c.restore(); FX.fade = ss(lt, 0, .3);
  }, 'x2_tower');
  // gloves stretch; the neck elongates — deliberate, controlled
  shot(228.3, 232.2, (c, t, lt) => {
    const k = remap(lt, 0, 3.9); lookInk(t); setPal(PAL.cat, .3 + .7 * ss(lt, .2, 3.2)); FX.vhs = .5 * ss(lt, 1.2, 3.9); FX.keepRed = 1; FX.scratch = .35 * (1 - k); FX.dust = .4 * (1 - k); CAP.on = false;
    const nk = easeInOut(remap(lt, .6, 3.75)) * 600, arm = easeInOut(remap(lt, .15, 2.4)) * .9;
    c.save(); cam(c, 960, lerp(640, 440, easeInOut(k)), lerp(1.5, .9, easeInOut(k)));
    c.fillStyle = g(.02); c.fillRect(-400, -400, W + 800, H + 800); darkGlow(c, 960, 600, 1000, .5);
    drawDemon(c, { x: 300, y: 1010, s: lerp(1.3, .9, k), t, sil: ga(0, .85) });
    drawCat(c, { x: 1260 + k * 60, y: 1010, s: lerp(.7, 1.02, k), t, flat: true, fill: ga(0, .5), sway: .3, neck: nk * .5, arms: arm * .2 });     // the shadow is ahead of him
    c.save(); c.globalAlpha = .85; c.fillStyle = g(.72); c.translate(960, 1004); c.scale(1, .18); c.beginPath(); c.arc(0, 0, 430, 0, TAU); c.fill(); c.restore();
    drawFelix(c, { x: 960, y: 1010, s: .6, t: 0, armStretch: arm, neck: nk, neckBend: Math.sin(lt * 1.3) * 46 * k, tilt: -.55 * easeInOut(remap(lt, 1.6, 3.7)), eyes: 'stare', teeth: ss(lt, 2.6, 3.7) });
    c.restore();
  }, 'x2_stretch');
  // the smile splits; more teeth, further down
  shot(232.2, 235.0, (c, t, lt) => {
    lookCat(t, { vhs: .5 }); const f = frameOf(t); c.fillStyle = g(.02); c.fillRect(0, 0, W, H);
    if (lt < 1.2) { const k = remap(lt, 0, 1.2); darkGlow(c, 960, 520, 1000, .45); c.save(); cam(c, 960, 540, 1 + k * .14);
      felixHeadAt(c, 960, 470, 1.3, { rot: -.5 + k * .12, eyes: 'stare', teeth: 1, jaw: easeIn(k) * .9, t }); c.restore(); FX.shx = jit(t, 4, 1) * 5 * k; CAP.on = false; }
    else if (lt < 1.2 + 3 / FPS) { coverImage(c, IMG.felixShadow, { z: 1.15, fy: .4 }); FX.tint = .8; FX.contrast = 1.35; FX.glitch = .7; if (lt < 1.2 + 1 / FPS) FX.invert = 1; CAP.on = false; }
    else if (lt < 2.68) { const l2 = lt - 1.325; const j = easeOut(remap(l2, .05, .7)), j2 = easeInOut(remap(l2, .45, 1.3)); darkGlow(c, 960, 460, 1000, .4);
      c.save(); cam(c, 960, 540 + j * 60, 1 + l2 * .14); drawCat(c, { x: 960, y: 400 + 861 * 2.5, s: 2.5, t, jaw: j * .95, jaw2: j2, pupil: .12, sway: .2, tilt: lerp(-.5, 0, easeOut(remap(l2, 0, .5))), ears: 1 }); c.restore();
      if (f % 13 === 5) { coverImage(c, IMG.cat, { z: 1.7, fy: .27 }); FX.tint = .7; FX.contrast = 1.4; } CAP.on = false; }
    else { staticNoise(c, t, .5, 3); FX.vhs = 1; }
  }, 'x2_split');

  /* ---------- FINAL ROUND ---------- */
  // "Do not name me by the outline. I was never born in ink."
  lineShot(76, (c, t, lt) => {
    lookCat(t); const k = remap(lt, 0, 4.68);
    c.save(); cam(c, 960, lerp(570, 500, k), lerp(1.0, 1.2, easeInOut(k))); catHall(c, t, { lum: .9 + .1 * jit(t, 3, 3) });
    drawDemon(c, { x: 560, y: 800, s: .34, t, sil: ga(0, .7) });
    c.save(); c.translate(960, 912); c.transform(1, 0, .75, -.3, 0, 0); c.globalAlpha = (frameOf(t) % 19 < 2) ? .25 : .85; outlined(c, 9, g(.9), col => drawFelix(c, { x: 0, y: 0, s: .62, t: 0, sil: col }), g(.13)); c.restore();
    drawCat(c, { x: 960, y: 905, s: .78, t, sway: .25, pupil: .13, tilt: Math.sin(lt * .5) * .08 });
    c.restore(); cctv(c, t, { label: 'CAM 03  STAGE', note: t > wt(76, 7) ? 'SUBJECT: UNKNOWN' : 'SUBJECT: “FELIX”' });
  }, 'r4_outline');
  // "I wear something recognizable so frightened minds can think."
  lineShot(77, (c, t, lt) => {
    lookCat(t); const k = easeInOut(remap(lt, .3, 2.6)); const look = ss(t, wt(77, 5) - .1, wt(77, 5) + .2);
    c.save(); cam(c, 960, 520, 1.02 + lt * .012); catHall(c, t, { lum: .7, ly: 420 });
    const S = 1.02, cx = 800, base = 1230, a = lerp(.35, .95, k);
    drawCat(c, { x: cx, y: base, s: S, t, sway: .2, pupil: .12, arms: [0, a], tilt: lerp(0, .22, k) * (1 - look), lookX: .8 * (1 - look), curl: .5 });
    const wx = cx + (84 + a * 250) * S, wy = base + (-322 - a * 430) * S;
    felixHeadAt(c, wx + 40, wy + 150, .44, { rot: Math.sin(lt * 1.7) * .07 - .1, eyes: look > .5 ? 'stare' : null, lookX: -.6, t });
    c.restore(); cctv(c, t, { label: 'CAM 03  STAGE', note: 'IT IS HOLDING A FACE' });
  }, 'r4_wear');
  // "There are things beyond your paper, past the borders of your sight,"
  lineShot(78, (c, t, lt) => {
    lookCat(t, { vhs: .45 }); c.fillStyle = g(.012); c.fillRect(0, 0, W, H); const eo = ss(lt, 1.5, 2.3);
    c.save(); cam(c, 960, 540, 1.12 - lt * .03);
    for (const sd of [-1, 1]) eyeBall(c, 960 + sd * 700, 250, 200, { pupil: .1, lx: -sd * .8, ly: .55, alpha: .6 * eo, rim: false, sy: eo });
    c.save(); c.translate(960, 560); c.rotate(-.015); animPaper(c, 780, 590, cc => { cc.fillStyle = g(.7); cc.fillRect(-400, 150, 800, 200); for (let i = 0; i < 12; i += 2) { cc.beginPath(); cc.moveTo(0, 150); cc.lineTo(Math.cos(Math.PI + i / 12 * Math.PI) * 900, 150 + Math.sin(Math.PI + i / 12 * Math.PI) * 900); cc.lineTo(Math.cos(Math.PI + (i + 1) / 12 * Math.PI) * 900, 150 + Math.sin(Math.PI + (i + 1) / 12 * Math.PI) * 900); cc.closePath(); cc.fillStyle = ga(1, .5); cc.fill(); }
      const d = dance(t, 1); drawBendy(cc, Object.assign({ x: 0, y: 262, s: .5, t }, d)); }); c.restore();
    const r = d0 => easeOut(remap(lt, d0, d0 + 1.0));
    glove(c, lerp(260, 520, r(.5)), 640, 1.05, .05, { t, curl: .32, arm: 900, armW: 22 });
    glove(c, lerp(1660, 1400, r(1.0)), 470, 1.05, Math.PI + .06, { t, curl: .32, arm: 900, armW: 22, flip: true, seed: 3 });
    glove(c, 1130, lerp(-140, 190, r(1.6)), .95, Math.PI / 2 + .05, { t, curl: .36, arm: 900, armW: 20, seed: 5 });
    c.restore();
  }, 'r4_paper');
  // "That have learned to mimic innocence to usher in the night."
  lineShot(79, (c, t, lt) => {
    lookCat(t, { vhs: .8 }); const f = frameOf(t); const k = remap(lt, 0, 5.28); const z = 1.0 + easeInOut(k) * .55, fy = lerp(.36, .27, k), s = 3.75 * z;
    coverImage(c, IMG.cat, { z, fy }); FX.tint = .78; FX.contrast = 1.25; FX.barrel = .14;
    const fx = 960 - s, fyy = 540 - 512 * s * fy + 112 * s;
    if (t > wt(79, 4) - .1 && t < wt(79, 6) && hash(f * 1.91) > .5) felixHeadAt(c, fx, fyy, .5 * z, { alpha: .9, t });
    const nt = wt(79, 10); if (t > nt) { const d = ss(t, nt, nt + .5); FX.bright = lerp(1, .42, d); FX.contrast = lerp(1.25, 2.4, d); }
    cctv(c, t, { label: 'CAM 11  LOADING BAY', note: t > wt(79, 4) ? 'DO NOT WAVE BACK' : '' });
  }, 'r4_photo');
  // "You mistook an open doorway for the place where I began,"
  lineShot(80, (c, t, lt) => {
    lookCat(t, { vhs: .45 }); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); cam(c, 960, 520, 1 + lt * .04);
    lightDoor(c, 960, 880, 330, 650, 1, { spillLen: 380 }); drawCat(c, { x: 960, y: 878, s: .62, t, flat: true, fill: '#000', sway: .3 });
    for (const sd of [-1, 1]) { c.fillStyle = g(.97); ell(c, 960 + sd * 27, 878 - 883 * .62, 12, 13); c.fill(); c.fillStyle = '#000'; ell(c, 960 + sd * 27, 878 - 880 * .62, 3, 3); c.fill(); }
    txt(c, '← IN', 640, 520, { font: 'VT', size: 54, fill: g(.5) }); c.restore();
  }, 'r4_doorway');
  // "I exploit the recollections in the fragile minds of man."
  lineShot(81, (c, t, lt) => {
    lookCat(t, { vhs: .45 }); c.fillStyle = g(.04); c.fillRect(0, 0, W, H); darkGlow(c, 1000, 500, 900, .35);
    headProfile(c, 1000, 520, 1.6, { fill: g(.02), stroke: g(.85), inner: cc => { for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) { const id = r * 5 + q; const x = -200 + q * 92 + (r % 2) * 20, y = -200 + r * 104; const turned = lt > .35 + hash(id * 2.3) * 1.4;
      cc.fillStyle = g(turned ? .6 : .85); cc.fillRect(x - 38, y - 44, 76, 88); felixHeadAt(cc, x, y + 4, .095, { eyes: turned ? 'stare' : null, teeth: turned ? 1 : 0, t }); } } });
    const r = easeOut(remap(lt, .2, 1.5)); glove(c, lerp(180, 560, r), 430, 1.25, .1, { t, curl: .3, arm: 900, armW: 24 });
  }, 'r4_memories');
  // "Let the final viewer vanish, let that doorway close tonight—"
  lineShot(82, (c, t, lt) => {
    lookCat(t, { vhs: .45 }); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const cl = easeInOut(remap(t, wt(82, 6), wt(82, 9) + .25));
    lightDoor(c, 960, 800, 300, 590, 1 - cl, { spillLen: 420 });
    c.fillStyle = g(.03); rrect(c, 760, 760, 400, 420, 60); c.fill(); c.strokeStyle = g(.3); c.lineWidth = 4; c.stroke();
    const out = remap(t, wt(82, 4), wt(82, 4) + .12); const bl = 1 - out; if (bl > 0) for (const sd of [-1, 1]) { c.fillStyle = g(.95); ell(c, 960 + sd * 46, 700, 22, 24 * bl); c.fill(); c.fillStyle = '#000'; ell(c, 960 + sd * 46, 700, 7, 8 * bl); c.fill(); }
  }, 'r4_close');
  // "That reveals where I could enter, not what waits beyond the light."
  lineShot(83, (c, t, lt) => {
    lookCat(t, { vhs: .5 }); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const k = easeOut(remap(t, wt(83, 6) - .2, wt(83, 6) + .5));
    c.fillStyle = g(.9); c.fillRect(960 - 4, 1010 - 120, 8, 120); c.strokeStyle = ga(1, .3); c.lineWidth = 3; c.strokeRect(960 - 32, 1010 - 120, 64, 120);
    for (const sd of [-1, 1]) eyeBall(c, 960 + sd * 340, 300, 160, { pupil: .09, ly: .6, lx: -sd * .12, sy: k, rim: false, alpha: k });
    grin(c, 960, 620, 1320 * k, 200, { n: 21, curve: .62, style: 'human', seed: 6, stain: true, open: .1 + .3 * A.vocal(t), alpha: k });
    FX.zoom += .04 * (1 - k) * (k > 0 ? 1 : 0);
  }, 'r4_beyond');
  // "You pronounce yourself a sovereign, but your kingdom is a cage,"
  lineShot(84, (c, t, lt) => {
    lookCat(t); c.fillStyle = g(.03); c.fillRect(0, 0, W, H); darkGlow(c, 960, 460, 900, .55);
    c.save(); cam(c, 960, 600, 1.0 + lt * .02); throne(c, 960, 1090, 1.0, t, { fill: '#000', rim: g(.6), hole: g(.3) }); drawDemon(c, { x: 960, y: 1120, s: 1.02, t, swell: A.bassS(t) * .02 }); c.restore();
    const ct = wt(84, 9) - .12; for (let i = 0; i < 8; i++) { const d = easeIn(remap(t, ct - .28 + i * .02, ct + i * .02)); if (d <= 0) continue; const x = 150 + i * 232; filmStrip(c, x, lerp(-1250, -60, d), x, lerp(-50, 1140, d), 104, i * 31, null, { base: g(.02), frame: g(.13), hole: g(.55) }); }
    if (t > ct && t < ct + .25) FX.shy = 14 * (1 - (t - ct) / .25);
    cctv(c, t, { label: 'CAM 07  THRONE ROOM', note: t > ct ? 'CELL 07' : '' });
  }, 'r4_cage');
  // "Every revolution binds you to the same corrupted page."
  lineShot(85, (c, t, lt) => {
    lookCat(t); c.fillStyle = g(.03); c.fillRect(0, 0, W, H); darkGlow(c, 960, 540, 900, .4);
    const fr = cc => { drawDemon(cc, { x: 0, y: .92, s: .0023, t: 0, sil: '#000' }); };
    filmStrip(c, -100, 150, 2100, 110, 250, lt * 760, fr); filmStrip(c, -100, 930, 2100, 970, 250, -lt * 760, fr);
    filmReel(c, 960, 540, 330, lt * 2.6, { fill: g(.05), stroke: g(.8), hole: g(.28) });
    c.save(); c.translate(960, 540); c.rotate(lt * 2.6); drawDemon(c, { x: 0, y: 150, s: .4, t }); c.restore();
    txt(c, 'REVOLUTION No. ' + (4140 + Math.floor(lt * 6)), 960, 1000 - 250, { font: 'VT', size: 44, fill: g(.9) });
  }, 'r4_revolution');
  // "Henry never had to kill you, he just showed you how it ends,"
  lineShot(86, (c, t, lt) => {
    lookCat(t); c.fillStyle = g(.02); c.fillRect(0, 0, W, H); const k = ss(lt, .5, 2.1);
    c.save(); cam(c, 960, 540, 1.02 + lt * .02);
    c.save(); c.globalAlpha = .2; c.fillStyle = g(1); c.beginPath(); c.moveTo(2100, -60); c.lineTo(420, 180); c.lineTo(420, 900); c.closePath(); c.fill(); c.restore();
    c.fillStyle = g(.86); c.fillRect(420, 170, 1000, 740); txt(c, 'THE END', 920, 470, { font: 'FellI', size: 200, fill: g(.05) }); txt(c, 'a Joey Drew Studios production', 920, 640, { font: 'FellI', size: 44, fill: g(.1) });
    drawDemon(c, { x: 1120, y: 1090, s: 1.12, t, sil: ga(0, 1 - k * .8), shake: k });
    for (let i = 0; i < 9; i++) { const kk = clamp(k * 1.8 - hash(i * 1.7)); if (kk > 0) splat(c, 950 + hash(i * 3.1) * 340, 380 + hash(i * 5.3) * 560, kk * (40 + hash(i) * 90), i, { color: g(.86), n: 6 }); }
    c.restore();
  }, 'r4_ends');
  // "And the daughter of your maker held a will you couldn't bend."
  lineShot(87, (c, t, lt) => {
    lookCat(t); c.fillStyle = g(.025); c.fillRect(0, 0, W, H); darkGlow(c, 1270, 640, 620, .85);
    c.save(); cam(c, 1000, 560, 1.02 + lt * .03); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + lt * .1; c.strokeStyle = ga(1, .16); c.lineWidth = 8; c.beginPath(); c.moveTo(1270 + Math.cos(a) * 190, 640 + Math.sin(a) * 190); c.lineTo(1270 + Math.cos(a) * 900, 640 + Math.sin(a) * 900); c.stroke(); }
    womanSil(c, 1270, 1000, 1.05, { fill: '#000' });
    drawDemon(c, { x: 560, y: 1150, s: 1.65, t, sil: '#000', lean: .2 + Math.sin(lt * 5) * .015 }); c.restore();
  }, 'r4_daughter');
  // "You absorbed her, called it power, tried to smother her control,"
  lineShot(88, (c, t, lt) => {
    lookCat(t); const k = easeIn(remap(lt, 0, 1.9)); c.fillStyle = g(.025); c.fillRect(0, 0, W, H); darkGlow(c, 1270, 640, 620 * (1 - k * .8), .85);
    womanSil(c, 1270, 1000, 1.05, { fill: '#000' });
    drawDemon(c, { x: lerp(560, 1100, k), y: 1150 + k * 260, s: lerp(1.65, 2.9, k), t, sil: '#000', lean: .2 * (1 - k) });
    inkPool(c, lerp(1150, 420, k), t, 5, { wave: 22 }); inkTop(c, lerp(-120, 330, k), t, 6, { len: 420, amt: k });
  }, 'r4_absorb');
  // "Yet the flesh you both inhabited could not consume her soul."
  lineShot(89, (c, t, lt) => {
    lookCat(t); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const k = easeOut(remap(lt, .1, 1.5)); const p = .75 + .25 * Math.sin(lt * 7);
    c.save(); cam(c, 960, 560, 1.05 + lt * .04); drawDemon(c, { x: 960, y: 1130, s: 1.4, t, sil: g(.1), shake: k });
    darkGlow(c, 950, 640, 300 * k * p + 20, .95); cracks(c, 950, 640, 520, 4, k, { color: g(.97), n: 8, w: 6 });
    womanSil(c, 950, 760, .44, { fill: g(1) }); c.restore();
  }, 'r4_soul');
  // "Now you offer me salvation like a parasite in prayer,"
  lineShot(90, (c, t, lt) => {
    lookCat(t); catHall(c, t, { lum: .65 }); const k = easeOut(remap(lt, 0, .9));
    drawCat(c, { x: 1330, y: 985, s: .86, t, sway: .3, tilt: lerp(0, 1.3, easeInOut(remap(lt, .7, 1.7))), pupil: .1, lookX: -.8, lookY: .3 });
    c.save(); c.translate(lerp(-200, 560, k), 700 + Math.sin(lt * 2) * 8); clawHand(c, 0, 0, 1.7, -.12, { fill: '#000', n: 4, claw: true, t, curl: .42, arm: 900, armW: 40 });
    c.strokeStyle = g(.95); c.lineWidth = 9; ell(c, 190, -150 + Math.sin(lt * 3) * 6, 80, 20); c.stroke(); darkGlow(c, 190, -130, 150, .35); c.restore();
  }, 'r4_salvation');
  // "But there's nothing in this vessel that requires your repair."
  lineShot(91, (c, t, lt) => {
    lookCat(t, { vhs: .4 }); c.fillStyle = g(.03); c.fillRect(0, 0, W, H); darkGlow(c, 960, 520, 800, .2);
    c.save(); cam(c, 960, 540, 1.0 + lt * .03);
    outlined(c, 5, g(.85), col => drawCat(c, { x: 960, y: 1060, s: 1.0, t: 0, flat: true, fill: col, sway: 0, arms: .1 }), g(.04));
    for (let i = 0; i < 6; i++) { const a = remap(lt, .2 + i * .22, .35 + i * .22); if (a > 0) grin(c, 960, 245 + i * 92, (150 - i * 15) * a, 34 - i * 3, { n: 11 - i, curve: .5, style: 'human', seed: i + 3, alpha: 1 - i * .1 }); }
    c.strokeStyle = g(.7); c.lineWidth = 3; c.beginPath(); c.moveTo(1010, 560); c.lineTo(1330, 480); c.lineTo(1540, 480); c.stroke(); txt(c, 'CONTENTS: NONE', 1340, 450, { font: 'VT', size: 46, fill: g(.9), align: 'left' });
    txt(c, 'X-RAY 04 / SUBJECT “CAT”', 120, 190, { font: 'VT', size: 40, fill: g(.7), align: 'left' }); c.restore();
  }, 'r4_vessel');
  // "I don't hunger for a kingdom. I don't covet your domain."
  lineShot(92, (c, t, lt) => {
    lookCat(t); const k = remap(lt, 0, 2.32); catHall(c, t, { lum: .75, ly: 820 });
    throne(c, 960, 985, .2, t, { fill: '#000', rim: g(.6), hole: g(.3) }); drawDemon(c, { x: 960, y: 990, s: .19, t });
    const st = Math.floor(k * 4) + easeInOut(clamp((k * 4 % 1) * 1.6)); drawCat(c, { x: lerp(250, 1700, st / 4), y: 1075, s: 1.95, t: t * 1.4, sway: 1.6, lean: Math.sin(k * 4 * Math.PI) * .03 });
  }, 'r4_kingdom');
  // "I don't need a grand philosophy to justify your pain."
  lineShot(93, (c, t, lt) => {
    lookCat(t); c.fillStyle = g(.02); c.fillRect(0, 0, W, H); darkGlow(c, 960, 620, 800, .4);
    for (const sd of [-1, 1]) eyeBall(c, 960 + sd * 420, 190, 130, { pupil: .1, lx: -sd * .3, ly: .8, rim: false, alpha: .7 });
    const sw = Math.sin(lt * 2.4) * .16 * Math.exp(-lt * .25); c.save(); c.translate(960, 300); c.rotate(sw); drawBendy(c, { x: 0, y: 640, s: .68, t: 0 });
    c.restore(); glove(c, 960 + sw * 40, 250, 1.25, Math.PI / 2, { t, curl: .75, arm: 900, armW: 22 });
  }, 'r4_pain');
  // "Every inch is calculated, every limb obeys my urge,"
  lineShot(94, (c, t, lt) => {
    lookCat(t, { vhs: .35 }); c.fillStyle = g(.06); c.fillRect(0, 0, W, H); c.strokeStyle = ga(1, .07); c.lineWidth = 2; for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    const stp = Math.floor(lt * 3.6); const aL = [.1, .9, .9, .25, .25, 1.1, 1.1, .1, .6][stp % 9], aR = [.1, .1, .7, .7, 1.1, 1.1, .2, .2, .6][stp % 9], nk = [0, 0, 0, 120, 120, 120, 260, 260, 60][stp % 9];
    const P = { x: 900, y: 1050, s: .92, t: 0, sway: 0, arms: [aL, aR], neck: nk * .5, pupil: .12 };
    outlined(c, 4, g(.8), (col, edge) => drawCat(c, edge ? Object.assign({}, P, { flat: true, fill: col }) : P));
    const dim = (x0, y0, x1, y1, s) => { c.strokeStyle = g(.85); c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); for (const [x, y] of [[x0, y0], [x1, y1]]) { c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x + 14, y); c.moveTo(x, y - 14); c.lineTo(x, y + 14); c.stroke(); } txt(c, s, x1 + 24, (y0 + y1) / 2, { font: 'VT', size: 40, fill: g(.9), align: 'left' }); };
    dim(1340, 130, 1340, 1050, 'HEIGHT: varies'); dim(1200, 250, 1200, 400, 'NECK: 0 – ∞'); txt(c, 'TEETH: n + 1', 1224, 190, { font: 'VT', size: 40, fill: g(.9), align: 'left' }); txt(c, 'LIMB ' + (1 + stp % 4) + ' / 4   OK', 150, 190, { font: 'VT', size: 44, fill: g(.9), align: 'left' });
  }, 'r4_calculated');
  // "When the outer jaws divide, watch what lies beneath emerge."
  lineShot(95, (c, t, lt) => {
    lookCat(t, { vhs: .7 }); c.fillStyle = g(.02); c.fillRect(0, 0, W, H); darkGlow(c, 960, 460, 1000, .4);
    const j = easeOut(remap(t, wt(95, 3), wt(95, 4) + .3)), j2 = easeInOut(remap(t, wt(95, 5), wt(95, 9) + .25));
    c.save(); cam(c, 960, 540 + j * 120 + j2 * 90, 1 + lt * .05 + j2 * .55); drawCat(c, { x: 960, y: 380 + 861 * 2.7, s: 2.7, t, jaw: .12 + j * .88, jaw2: j2, pupil: .1, sway: .15, ears: 1 }); c.restore();
    if (t > wt(95, 9) + .1 && frameOf(t) % 5 < 2) { coverImage(c, IMG.cat, { z: 2.3, fy: .265 }); FX.tint = .7; FX.contrast = 1.5; FX.glitch = .8; }
  }, 'r4_jaws');
  // "You can drown this imitation. You can blot it from the reel."
  lineShot(96, (c, t, lt) => {
    lookCat(t); const k = easeInOut(remap(lt, .05, 1.1)); c.fillStyle = g(.8); c.fillRect(0, 0, W, H);
    c.save(); c.translate(960, 620); for (let i = 0; i < 28; i += 2) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i / 28 * TAU) * 1800, Math.sin(i / 28 * TAU) * 1800); c.lineTo(Math.cos((i + 1) / 28 * TAU) * 1800, Math.sin((i + 1) / 28 * TAU) * 1800); c.closePath(); c.fillStyle = ga(1, .14); c.fill(); } c.restore();
    const d = dance(t, .5); drawFelix(c, Object.assign({ x: 960, y: 1010, s: .72, t }, d)); inkPool(c, lerp(1150, 470, k), t, 5, { wave: 18 });
    const bk = easeOut(remap(t, wt(96, 7) - .04, wt(96, 7) + .25)); if (bk > 0) { splat(c, 960, 430, 620 * bk, 3, { n: 14 }); splat(c, 500, 700, 380 * bk, 8); splat(c, 1460, 300, 330 * bk, 11); }
    c.fillStyle = '#000'; c.fillRect(0, 0, 150, H); c.fillRect(W - 150, 0, 150, H); c.fillStyle = g(.75); for (let y = 30; y < H; y += 110) { rrect(c, 50, y, 54, 70, 10); c.fill(); rrect(c, W - 104, y, 54, 70, 10); c.fill(); }
  }, 'r4_drown');
  // "Tell me how you plan to swallow what you've never seen for real."
  lineShot(97, (c, t, lt) => {
    lookCat(t, { vhs: .5 }); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const k = easeInOut(remap(lt, .15, 1.7)); const e = ss(k, .55, 1);
    c.save(); cam(c, 960, lerp(640, 540, k), lerp(2.3, 1, k)); darkGlow(c, 960, 700, 700, .3);
    for (const sd of [-1, 1]) eyeBall(c, 960 + sd * 640, 330, 200, { pupil: .09, lx: -sd * .5, ly: .75, rim: false, alpha: .75 * e, sy: e });
    const CX = 960, CY = 990, S = .5; const pts = [[CX - 84 * S, CY - 322 * S, 640], [CX - 20, CY - 960 * S, 850], [CX + 20, CY - 960 * S, 1070], [CX + 84 * S, CY - 322 * S, 1280]];
    c.strokeStyle = ga(1, .55); c.lineWidth = 2.5; for (const [x, y, tx] of pts) { c.beginPath(); c.moveTo(x, y); c.lineTo(tx, 180); c.stroke(); }
    clawHand(c, 960, -470, 2.3, Math.PI / 2, { fill: g(.2), n: 4, t, curl: .05, arm: 600, armW: 70, long: 1.05, lines: null });
    drawCat(c, { x: CX, y: CY, s: S, t, sway: .5, pupil: .14 }); drawDemon(c, { x: 380, y: 1010, s: .3, t });
    c.restore();
  }, 'r4_real');
  // "You're the consequence of arrogance, of man's desire to give"
  lineShot(98, (c, t, lt) => { lookCat(t, { vhs: .35 }); deskScene(c, t, easeInOut(remap(lt, .3, 2.1)), {}); }, 'r4_arrogance');
  // "Something fictional a heartbeat, something lifeless room to live."  — and then the music stops.
  shot(ls(99), 302.4, (c, t, lt) => {
    lookCat(t, { vhs: .35 }); const hb = wt(99, 3); const on = ss(t, hb - .05, hb + .1); const b = beat(t); const pu = Math.exp(-b.since * 7) * on; const bl = ss(t, wt(99, 5), 301.6);
    deskScene(c, t, 1, { fill: on, beat: pu, ekg: on * (t < 301.9 ? 1 : 0), bleed: bl * .9, hollow: bl > .45, noHand: t > hb + .3 });
    FX.zoom += pu * .03; FX.keepRed = 1; FX.tint = .9;
  }, 'r4_heartbeat');
  shot(302.4, 304.82, (c, t, lt) => { lookCat(t, { vhs: 1 }); FX.glitch = 0; FX.roll = 0; FX.grain = .1; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (lt < .2) { staticNoise(c, t, .6 * (1 - lt / .2), 5); FX.glitch = .8; } CAP.on = false; }, 'r4_cut');
  // "But the pictures never made me."
  shot(304.82, ls(101) - .05, (c, t, lt) => {
    lookCat(t, { vhs: .15, vig: .86 }); FX.glitch = 0; FX.roll = 0; FX.zoom = 1 + lt * .006; c.fillStyle = g(.015); c.fillRect(0, 0, W, H);
    const pic = (x, y, w, h, rot, a, pose) => { if (a <= 0) return; c.save(); c.globalAlpha = a; darkGlow(c, x, y - 40, h * 1.1, .28); pictureFrame(c, x, y, w, h, rot, cc => { cc.fillStyle = g(.8); cc.fillRect(-w, -h, 2 * w, 2 * h); drawFelix(cc, Object.assign({ x: 0, y: h * .46, s: h / 1250, t: 0 }, pose)); }); c.restore(); };
    pic(960, 500, 420, 540, 0, ss(t, wt(100, 2) - .1, wt(100, 2) + .5), {});
    pic(430, 540, 300, 390, -.03, ss(t, wt(100, 3) - .1, wt(100, 3) + .5), { flip: true, tilt: .1 });
    pic(1490, 540, 300, 390, .03, ss(t, wt(100, 4) - .1, wt(100, 4) + .5), { tilt: -.1 });
    FX.fade = ss(lt, 0, .4);
  }, 'r4_pictures');
  // "They concealed what lurked within."
  shot(ls(101) - .05, 313.95, (c, t, lt) => {
    lookCat(t, { vhs: .2, vig: .86 }); FX.glitch = 0; FX.roll = 0; c.fillStyle = g(.015); c.fillRect(0, 0, W, H); const k = easeInOut(remap(t, wt(101, 2) - .2, wt(101, 4) + .9));
    c.save(); cam(c, 960, 500, 1.3 + lt * .04); darkGlow(c, 960, 460, 700, .28);
    pictureFrame(c, 960, 500, 420, 540, 0, cc => { cc.fillStyle = g(.8); cc.fillRect(-420, -540, 840, 1080); drawFelix(cc, { x: 0, y: 248, s: .432, t: 0, eyes: k > .3 ? 'stare' : null });
      if (k > 0) { const edge = sd => { for (let i = 0; i <= 12; i++) { const y = sd > 0 ? -280 + i * 47 : 280 - i * 47; const wv = (hash2(i, 5) - .5) * 26; const half = k * 150 * Math.pow(Math.sin(Math.PI * clamp((y + 300) / 600, .02, .98)), .6) + 2; cc.lineTo(12 + wv + sd * half, y); } };
        cc.save(); cc.beginPath(); edge(1); edge(-1); cc.closePath(); cc.fillStyle = '#000'; cc.fill(); cc.strokeStyle = g(.97); cc.lineWidth = 5; cc.stroke(); cc.clip();
        for (const sd of [-1, 1]) eyeBall(cc, 12 + sd * 70, -80, 54, { pupil: .13, ly: .1, lx: -sd * .1, rim: false }); grin(cc, 12, 70, 330, 60, { n: 13, curve: .5, style: 'human', seed: 4, stain: true }); cc.restore(); } });
    c.restore(); FX.fade = 1 - ss(t, 313.5, 313.95);
  }, 'r4_within');
  shot(313.95, 314.55, (c, t) => { lookCat(t, { vhs: .2 }); FX.glitch = 0; FX.roll = 0; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); }, 'r4_black1');
  // "You're what happens when a cartoon comes alive."
  shot(314.55, 321.55, (c, t, lt) => {
    lookInk(t); FX.zoom = 1 + lt * .008; FX.shx = 0; FX.shy = 0; c.fillStyle = g(.02); c.fillRect(0, 0, W, H); darkGlow(c, 1100, 520, 1000, .8);
    const rise = easeInOut(remap(t, wt(102, 3), wt(102, 7) + .4)); const mv = ss(t, wt(102, 3) - .4, wt(102, 7));
    c.save(); c.translate(520, 590); c.rotate(-.05); animPaper(c, 560, 740, cc => { drawBendy(cc, { x: 0, y: 320, s: .62, t: 0, melt: mv * 1.3, drip: mv, eyes: mv > .5 ? 'hollow' : null }); }); c.restore();
    c.strokeStyle = '#000'; c.lineWidth = 60 * mv + 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(540, 900); c.bezierCurveTo(600, 1080, 900, 960, 1180, 1030); c.stroke(); splat(c, 540, 930, 150 * mv, 4);
    drawDemon(c, { x: 1220, y: lerp(1900, 1070, rise), s: 1.3, t, glow: .6 * rise, drip: 1 }); inkPool(c, 1010, t, 5, { wave: 10 });
    FX.fade = ss(lt, 0, .5) * (1 - ss(lt, 6.5, 7.0));
  }, 'r4_alive');
  // "I'm what happens when a cartoon lets something in."
  shot(321.55, wt(103, 7) - .06, (c, t, lt) => {
    lookCat(t, { vhs: .3, vig: .86 }); FX.glitch = 0; FX.roll = 0; FX.zoom = 1 + lt * .008; c.fillStyle = g(.02); c.fillRect(0, 0, W, H); darkGlow(c, 960, 520, 1000, .5);
    const sh = easeInOut(remap(t, wt(103, 1), wt(103, 6) + .4)); const inn = ss(t, wt(103, 5), wt(103, 6) + .3);
    c.save(); c.translate(960, 540); c.rotate(.03); animPaper(c, 620, 800, cc => { drawFelix(cc, { x: 0, y: 350, s: .56, t: 0, eyes: inn > .5 ? 'stare' : null, teeth: inn, jaw: inn * .25 });
      cc.save(); cc.globalAlpha = .82; drawCat(cc, { x: lerp(260, 20, sh), y: lerp(1500, 640, sh), s: 1.25, t, flat: true, fill: '#000', sway: .4, arms: .15 }); cc.restore(); }); c.restore();
    c.save(); c.globalAlpha = .5 * sh; drawCat(c, { x: lerp(1500, 1260, sh), y: 2100 - sh * 500, s: 2.2, t, flat: true, fill: '#000', sway: .3 }); c.restore();
    FX.fade = ss(lt, 0, .4);
  }, 'r4_in');
  shot(wt(103, 7) - .06, 328.6, (c, t, lt) => {
    lookCat(t, { vhs: 1 }); const k = remap(lt, 0, 328.6 - wt(103, 7) + .06); const z = lerp(1.25, 2.9, easeIn(k)); const fy = lerp(.3, .268, k);
    coverImage(c, IMG.cat, { z, fy }); FX.tint = .75; FX.contrast = 1.3 + k * .5; FX.barrel = .16; staticNoise(c, t, .15 + .5 * k * k, 2); FX.glitch = Math.max(FX.glitch, k > .7 ? .5 : 0);
    if (lt < 2 / FPS) FX.invert = 1; cctv(c, t, { label: 'CAM --  NO SIGNAL', note: '' });
  }, 'r4_something');

  /* ---------- the projector switches off ---------- */
  shot(328.6, 330.0, (c, t, lt) => {   // the reel has run out: bare lamp on the screen
    setPal(PAL.bendy); FX.gate = 1; FX.flicker = .28; FX.scratch = 1; FX.dust = 1; FX.grain = .2; FX.vig = .7; FX.weave = 3; CAP.on = false;
    c.fillStyle = g(.9); c.fillRect(0, 0, W, H); if (lt < .3) { FX.roll = lt * 5; c.fillStyle = '#000'; c.fillRect(0, 500, W, 90); txt(c, 'END OF REEL 4', 960, 300, { font: 'Limelight', size: 110, fill: g(.1) }); }
    FX.bright = .9 + .1 * jit(t, 4, 1);
  }, 'out_lamp');
  shot(330.0, 334.6, (c, t, lt) => {
    setPal(PAL.bendy); FX.gate = 1; FX.flicker = 0; FX.scratch = 0; FX.dust = 0; FX.grain = .06; FX.vig = .4; FX.weave = 0; CAP.on = false;
    const d = Math.exp(-lt * 7); c.fillStyle = g(.9 * d); c.fillRect(0, 0, W, H); darkGlow(c, 960, 540, 60 + 500 * d, .9 * Math.exp(-lt * 2.2));
  }, 'out_off');
  // in the darkness, two enormous grins. Neither belongs to the original cartoon.
  shot(334.6, 342.6, (c, t, lt) => {
    FX.gate = 0; FX.tint = 0; FX.grain = .1; FX.flicker = .03; FX.scratch = 0; FX.dust = 0; FX.vig = .45; FX.weave = 0; FX.hal = .6; FX.barrel = .03; FX.contrast = 1.1; CAP.on = false;
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const a = ss(lt, .1, 2.2); const sw = ss(t, 337, 342.5); const tr = sw * 3;
    // left: the Ink Demon
    const gl = c.createRadialGradient(520, 560, 20, 520, 560, 520); gl.addColorStop(0, `rgba(255,170,40,${.16 * a})`); gl.addColorStop(1, 'rgba(255,170,40,0)'); c.fillStyle = gl; c.fillRect(0, 0, 1040, H);
    grin(c, 500 + jit(t, 1, 2) * tr, 580 + jit(t, 2, 2) * tr, lerp(700, 860, sw), lerp(150, 190, sw), { n: 12, curve: .6, style: 'demon', seed: 3, tooth: [1, .72, .25], alpha: a, drip: 1 + sw * 1.2, rot: .04 });
    // right: Cartoon Cat
    const a2 = ss(lt, .7, 2.8); const eo = ss(t, 338.6, 339.4);
    grin(c, 1410, 600, lerp(720, 880, sw), lerp(140, 170, sw), { n: 17, curve: .64, style: 'human', seed: 6, stain: true, tooth: [.84, .93, .86], alpha: a2, rot: -.03, open: sw * .12 });
    for (const sd of [-1, 1]) eyeBall(c, 1410 + sd * 165, 310, 84, { pupil: .1, lx: -.15, ly: .1, rim: false, alpha: eo, sy: eo, c0: 'rgb(226,240,228)', c1: 'rgb(150,170,150)' });
    const tt = 338.2; if (t > tt) { const s = 'Neither belongs to the original cartoon.'; const n = Math.ceil(clamp((t - tt) / 2.2) * s.length); txt(c, s.slice(0, n), 960, 980, { font: 'Elite', size: 44, fill: 'rgb(150,150,144)' }); }
    FX.zoom = 1 + sw * .05;
  }, 'out_grins');
  shot(342.6, SONG + POST + 1, (c, t, lt) => {
    FX.gate = 0; FX.tint = 0; FX.grain = .05; FX.flicker = 0; FX.scratch = 0; FX.dust = 0; FX.vig = .3; FX.weave = 0; CAP.on = false; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const a = ss(t, 343.5, 344.3) * (1 - ss(t, 346.3, 347.2)); txt(c, 'BENDY  VS.  CARTOON CAT', 960, 520, { font: 'Limelight', size: 64, fill: 'rgb(200,196,184)', alpha: a, sp: 6 }); txt(c, 'the end?', 960, 610, { font: 'FellI', size: 40, fill: 'rgb(120,118,110)', alpha: a });
  }, 'out_black');
}
