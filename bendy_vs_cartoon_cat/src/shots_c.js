'use strict';
/* TRANSFORMATION 1 + ROUND 3 — the Ink Demon. The cartoon's 4:3 gate gives way: ink runs past the frame line and the picture goes wide, amber on black. */
function lookInk(t, o = {}) {
  FX.gate = o.gate == null ? 0 : o.gate; setPal(PAL.ink); FX.grain = .17; FX.flicker = .1; FX.vig = o.vig == null ? .72 : o.vig; FX.barrel = .05; FX.hal = .55; FX.scratch = .35; FX.dust = .4; FX.contrast = 1.12;
  const b = A.bassS(t); FX.zoom = 1 + .022 * b + (o.push || 0); FX.shx += jit(t, 31, 1) * 3 * b; FX.shy += jit(t, 32, 1) * 3 * b;
}
// the demon in the amber room
function demonRoom(c, t, o = {}) {
  c.save(); cam(c, o.cx == null ? 960 : o.cx, o.cy == null ? 540 : o.cy, o.z || 1, o.rot || 0);
  inkRoom(c, t, Object.assign({ lx: 960, ly: 380, a: 1 }, o.room || {}));
  if (o.back) o.back(c);
  const D = Object.assign({ x: 960, y: 1040, s: 1.2, t, glow: .7, drip: .8, shake: A.vocal(t) * .5, swell: A.bassS(t) * .02 }, o.demon || {});
  if (!o.noDemon) drawDemon(c, D);
  if (o.front) o.front(c, D);
  c.restore();
}
function boneHeap(c, x, y, w, seed) { c.save(); c.fillStyle = '#000'; c.strokeStyle = '#000'; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const px = x + (hash2(i, seed) - .5) * w, py = y - hash2(i, seed + 1) * 90 * (1 - Math.abs(px - x) / w * 1.6), a = hash2(i, seed + 2) * Math.PI, l = 50 + hash2(i, seed + 3) * 60; c.lineWidth = 13; c.beginPath(); c.moveTo(px - Math.cos(a) * l / 2, py - Math.sin(a) * l / 2); c.lineTo(px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2); c.stroke(); for (const sd of [-1, 1]) { ell(c, px + sd * Math.cos(a) * l / 2, py + sd * Math.sin(a) * l / 2, 11, 11); c.fill(); } if (i % 6 === 0) { ell(c, px, py - 30, 34, 30); c.fill(); } } c.restore(); }
function endCard(c, x, y, s, a = 1, word = 'THE END') { c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a; c.fillStyle = '#000'; c.fillRect(-480, -270, 960, 540); c.strokeStyle = g(.9); c.lineWidth = 8; c.strokeRect(-450, -240, 900, 480); txt(c, word, 0, 6, { font: 'FellI', size: 190, fill: g(.95) }); c.restore(); }

function buildC() {
  /* ---------- the piano dies; Bendy comes apart ---------- */
  shot(147.42, 150.4, (c, t, lt) => {
    const k = remap(lt, 0, 2.98); const f = frameOf(t);
    looks.r2(1); setPal(PAL.ink, ss(lt, .1, 1.0)); FX.gate = 1 - ss(lt, .7, 1.9); FX.grain = .2; FX.flicker = .2; FX.vig = .85; FX.hal = .5;
    const plate = (lt > .95 && lt < 1.07) || (lt > 1.55 && lt < 1.72) || (lt > 2.05 && lt < 2.2);
    if (plate) { coverImage(c, IMG.bendyShadow, { z: 1.1 + k * .2, fy: .42 }); FX.tint = .8; FX.contrast = 1.3; FX.glitch = .4; }
    else {
      const z = lerp(1.25, 2.3, easeIn(k)); const m = easeIn(remap(lt, 0, 2.5)) * 1.9;
      duo(c, t, { cx: lerp(820, 700, k), cy: lerp(560, 520, k), z, hideF: lt > .9, hideFShadow: true, noShadow: lt > .5, door: false, dim: .4 + k * .5, spotA: 1 - k, bPose: STILL, curtains: lt < 1.2,
        felix: { talk: 0, eyes: 'stare', teeth: 1 },
        bendy: { drip: 1, melt: .1 + m, stretch: m * .12, tilt: jit(t, 2, 1) * .1 * (1 + k * 2), headPop: m * .08, eyes: 'hollow', talk: .4 + .4 * jit(t, 4, 1), x: BX + jit(t, 6, 1) * 10 * (1 + k * 2) },
        front: cc => { splat(cc, BX, 1010, 60 + 420 * k, 4); } });
      inkTop(c, lerp(-60, 420, easeIn(k)), t, 3, { len: 500, amt: .5 + k, drops: true });
      inkPool(c, lerp(1120, 520, easeIn(remap(lt, .8, 2.98))), t, 4, { wave: 16 });
    }
    FX.shx = jit(t, 5, 1) * 10 * k; FX.shy = jit(t, 6, 1) * 8 * k; FX.zoom = 1 + .05 * A.bassS(t); FX.fade = 1 - ss(lt, 2.7, 2.98);
    if (f % 11 === 0 && lt > .6) FX.invert = .6;
  }, 'x1_melt');

  /* ---------- ROUND 3 ---------- */
  // "There is no child beneath these horns, no innocence to mourn,"
  lineShot(46, (c, t, lt) => {
    lookInk(t); const rise = easeOut(remap(lt, .1, 3.6)); const lit = ss(lt, 1.4, 3.6);
    demonRoom(c, t, { cy: 560, z: 1.0 + lt * .03, room: { a: ss(lt, 0, 1.5), poolY: 900 }, noDemon: true, front: cc => {
      drawDemon(cc, { x: 960, y: lerp(1900, 1060, rise), s: 1.28, t, sil: '#000', swell: A.bassS(t) * .02 }); drawDemon(cc, { x: 960, y: lerp(1900, 1060, rise), s: 1.28, t, alpha: lit, glow: .6 * lit, drip: lit, swell: A.bassS(t) * .02 });
      inkPool(cc, 930, t, 5, { wave: 14 });
      // what is left of the dancing demon
      cc.save(); cc.translate(470, 955); cc.rotate(-.4 - lt * .03); cc.scale(.5, .5); cc.globalAlpha = 1 - ss(lt, 1.5, 4.2); cc.drawImage(PUP.bendy.head, -223, -330 + lt * 50); cc.restore(); inkPool(cc, 960, t + 3, 7, { wave: 8 }); } });
    FX.fade = ss(lt, 0, .5);
  }, 'r3_rise');
  // "No beating heart within the flesh from which this shape was formed."
  lineShot(47, (c, t, lt) => {
    lookInk(t, { push: lt * .01 });
    demonRoom(c, t, { cx: 940, cy: 500, z: 1.7 + lt * .05, room: { ly: 480 },
      front: cc => { const head = remap(lt, 0, 3.2) * 2100 - 100; const tr = wt(47, 2); const kk = remap(t, tr, tr + .5);
        for (const [lw, col] of [[16, ga(0, .6)], [6, g(1)]]) { ekg(cc, 380, 1560, 600, t, 0, { col, lw, head }); }
        if (kk > 0 && kk < 1) { cc.fillStyle = ga(1, .5 * Math.sin(kk * Math.PI)); ell(cc, 940, 470, 60, 60); cc.fill(); }
        cc.fillStyle = ga(0, .7); rrect(cc, 1210, 250, 190, 150, 10); cc.fill(); cc.strokeStyle = g(.9); cc.lineWidth = 3; cc.stroke();
        txt(cc, '0', 1305, 306, { font: 'VT', size: 96, fill: g(1) }); txt(cc, 'BPM', 1305, 368, { font: 'VT', size: 38, fill: g(.85) }); } });
  }, 'r3_heart');
  // "I was the failure that survived, the consequence concealed,"
  lineShot(48, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.1); c.fillRect(0, 0, W, H); const gr = c.createRadialGradient(960, 420, 60, 960, 420, 1000); gr.addColorStop(0, ga(1, .32)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); cam(c, 960, 540, 1.02 + lt * .02, -.02);
    const sheet = (x, y, rot, title, fn) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = ga(0, .5); c.fillRect(-268, -338, 560, 700); c.fillStyle = g(.86); c.fillRect(-280, -350, 560, 700); c.strokeStyle = g(.2); c.lineWidth = 3; c.strokeRect(-256, -326, 512, 652); txt(c, title, 0, -280, { font: 'Limelight', size: 34, fill: g(.1) }); fn(); c.restore(); };
    sheet(560, 520, -.06, 'MODEL SHEET — AS DRAWN', () => { drawBendy(c, { x: 0, y: 290, s: .6, t: 0 }); scrawl(c, 'on-model  ✓', 60, 316, 40, -.04, g(.1), t); });
    const st = wt(48, 3); const sk = remap(t, st - .05, st + .12);
    sheet(1340, 540, .05, 'MODEL SHEET — AS BUILT', () => { drawDemon(c, { x: 10, y: 300, s: .72, t: 0, sil: g(.06) });
      if (sk > 0) { c.save(); c.translate(0, 20); c.rotate(-.22); c.scale(lerp(2.2, 1, easeOut(sk)), lerp(2.2, 1, easeOut(sk))); c.strokeStyle = g(.02); c.lineWidth = 9; rrect(c, -230, -74, 460, 148, 12); c.stroke(); txt(c, 'FAILURE', 0, 6, { font: 'Distressed', size: 104, fill: g(.02) }); c.restore(); } });
    // boarded over
    const ct = wt(48, -1);
    for (const [i, rot, y] of [[0, -.16, 420], [1, .12, 640]]) { const a = remap(t, ct - .05 + i * .22, ct + .06 + i * .22); if (a > 0) { c.save(); c.translate(1340, y - (1 - easeIn(a)) * 500); c.rotate(rot); c.fillStyle = g(.3); c.fillRect(-380, -52, 760, 104); c.strokeStyle = g(.05); c.lineWidth = 6; c.strokeRect(-380, -52, 760, 104); c.strokeStyle = ga(0, .4); c.lineWidth = 2; for (let q = 0; q < 5; q++) { c.beginPath(); c.moveTo(-370, -40 + q * 20); c.lineTo(370, -36 + q * 20 + Math.sin(q) * 6); c.stroke(); } c.fillStyle = g(.02); for (const nx of [-340, 340]) { ell(c, nx, 0, 11, 11); c.fill(); } c.restore(); if (a < 1 && a > .8) FX.shy = 14; } }
    c.restore(); drips(c, 0, W, -4, .6, t, 9, { len: 260, w: 18, n: 18 });
  }, 'r3_failure');
  // "The abomination breathing when imagination turned real."
  lineShot(49, (c, t, lt) => {
    lookInk(t); const br = 1 + .03 * Math.sin(lt * 3.2);
    c.save(); cam(c, 960, 520, 1.04 + lt * .03); inkRoom(c, t, { lx: 960, ly: 560, r: 1000, pool: false, dripAmt: .5 });
    inkMachine(c, 960, 620, .92, t, { pour: 600 });
    c.fillStyle = ga(1, .1 * (.7 + .3 * jit(t, 3, 2))); for (const [i, ch] of [...'DREAMS COME TRUE'].entries()) { const dead = (i === 5 || i === 9 || i === 13) && frameOf(t) % 9 < 6; txt(c, ch, 420 + i * 72, 110, { font: 'Limelight', size: 78, fill: dead ? g(.12) : g(.97) }); }
    drawDemon(c, { x: 960, y: lerp(1500, 1080, easeOut(remap(lt, .2, 2.6))), s: .82 * br, t, sil: '#000', swell: A.bassS(t) * .03 });
    inkPool(c, 960, t, 5, { wave: 12 }); c.restore();
  }, 'r3_machine');
  // "Joey fashioned Henry's prison, built his vengeance in the walls,"
  lineShot(50, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.02); c.fillRect(0, 0, W, H); const z = 1 + ((lt * .45) % 1);
    c.save(); cam(c, 960, 540, 1, Math.sin(lt * 1.4) * .012);
    for (let d = 5; d >= 0; d--) { const s = Math.pow(.58, d) * z * 1.6; const w = 960 * s, h = 540 * s; c.strokeStyle = ga(1, .5 * clamp(s)); c.lineWidth = 5; c.strokeRect(960 - w, 540 - h, 2 * w, 2 * h); c.fillStyle = ga(1, .05); c.fillRect(960 - w, 540 - h, 2 * w, 2 * h); }
    c.strokeStyle = ga(1, .4); c.lineWidth = 4; for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(960, 540); c.stroke(); }
    const gr = c.createRadialGradient(960, 540, 10, 960, 540, 520); gr.addColorStop(0, ga(1, .8)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); c.transform(1, .26, 0, 1, 0, 0); scrawl(c, 'THE CREATOR', 330, 250, 92, 0, g(.92), t); scrawl(c, 'LIED TO US', 330, 360, 92, 0, g(.92), t, 4); c.restore();
    c.save(); c.transform(1, -.26, 0, 1, 0, 0); scrawl(c, 'HENRY', 1560, 800, 100, 0, g(.85), t, 9); scrawl(c, 'come home', 1560, 900, 64, 0, g(.7), t, 12); c.restore();
    c.restore(); inkTop(c, 30, t, 6, { len: 300, amt: .7 });
  }, 'r3_prison');
  // "Now his memory lies beneath me while his great creation crawls."
  lineShot(51, (c, t, lt) => {
    lookInk(t); const x = lerp(520, 1380, lt / 2.44);
    demonRoom(c, t, { cy: 600, z: 1.0, room: { lx: x, ly: 420, poolY: 800, r: 800 }, noDemon: true, front: cc => {
      drawDemon(cc, { x, y: 835 + Math.abs(Math.sin(lt * 6)) * -14, s: .9, t, glow: .6, drip: .8, lean: Math.sin(lt * 6) * .04 });
      cc.fillStyle = '#000'; cc.fillRect(-100, 820, W + 200, 400); inkPool(cc, 815, t, 5, { wave: 9 });
      // under the ink: the desk
      cc.save(); cc.globalAlpha = .75; cc.strokeStyle = g(.5); cc.fillStyle = g(.38); cc.lineWidth = 4; cc.save(); cc.translate(1500, 950); cc.rotate(-.12); cc.fillRect(-240, -30, 480, 30); cc.fillRect(-220, 0, 26, 110); cc.fillRect(194, 0, 26, 110); cc.fillStyle = g(.8); cc.fillRect(-90, -74, 180, 44); txt(cc, 'HENRY', 0, -50, { font: 'Limelight', size: 30, fill: g(.02) }); cc.restore(); cc.restore(); } });
  }, 'r3_memory');
  // "Every aspiration curdled, every manuscript decayed,"
  lineShot(52, (c, t, lt) => {
    lookInk(t); c.save(); cam(c, 960, 540, 1.03 + lt * .03); inkRoom(c, t, { lx: 960, ly: 500, r: 1100, pool: false, dripAmt: .6 });
    const rot = ss(lt, .1, 2.0);
    for (const [i, x, r, ttl, sub] of [[0, 430, -.05, 'BENDY', 'in “The Dancing Demon”'], [1, 960, .02, 'BENDY', 'in “Little Devil Darlin’”'], [2, 1490, .06, 'BENDY', 'in “Tombstone Picnic”']]) {
      c.save(); c.translate(x, 560 + rot * 12 * i); c.rotate(r + rot * (i - 1) * .06); c.fillStyle = g(.84); c.fillRect(-210, -330, 420, 660); c.strokeStyle = g(.1); c.lineWidth = 5; c.strokeRect(-190, -310, 380, 620);
      txt(c, ttl, 0, -240, { font: 'Limelight', size: 84, fill: g(.06) }); drawBendy(c, { x: 0, y: 190, s: .42, t: i, tilt: (i - 1) * .1 }); txt(c, sub, 0, 252, { font: 'FellI', size: 30, fill: g(.1) });
      c.save(); c.beginPath(); c.rect(-210, -330, 420, 660); c.clip(); for (let q = 0; q < 5; q++) { splat(c, (hash2(q, i) - .5) * 360, (hash2(q, i + 9) - .5) * 560, rot * (60 + 150 * hash2(q, i + 3)) * clamp(rot * 2 - q * .2), q + i * 7, { n: 7 }); } const lv = rot * 300 * (.4 + .6 * hash(i + 2)); c.fillStyle = '#000'; c.fillRect(-210, -332, 420, lv); drips(c, -210, 210, -334 + lv, rot, t, i + 4, { len: 320, w: 20, n: 8 }); c.restore();
      c.restore(); }
    c.restore();
  }, 'r3_decay');
  // "I became the sovereign of the world his bitterness had made."
  lineShot(53, (c, t, lt) => {
    lookInk(t, { push: lt * .012 }); c.save(); cam(c, 960, 600, 1.0 + lt * .03); c.fillStyle = g(.02); c.fillRect(-200, -200, W + 400, H + 400);
    c.save(); c.translate(960, 460); for (let i = 0; i < 30; i += 2) { c.beginPath(); c.moveTo(0, 0); const a0 = i / 30 * TAU + lt * .1, a1 = (i + 1) / 30 * TAU + lt * .1; c.lineTo(Math.cos(a0) * 1700, Math.sin(a0) * 1700); c.lineTo(Math.cos(a1) * 1700, Math.sin(a1) * 1700); c.closePath(); c.fillStyle = ga(1, .2); c.fill(); } const gr = c.createRadialGradient(0, 0, 40, 0, 0, 800); gr.addColorStop(0, ga(1, .9)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(-1200, -900, 2400, 1900); c.restore();
    throne(c, 960, 1090, 1.0, t, { fill: '#000', rim: g(.6), hole: g(.35) });
    drawDemon(c, { x: 960, y: 1120, s: 1.02, t, glow: .5, drip: .7, swell: A.bassS(t) * .02 });
    c.fillStyle = '#000'; c.fillRect(-200, 1050, W + 400, 300); c.restore();
  }, 'r3_sovereign');
  // "Do not mistake my congregation..." / "I have watched devotion perish in the darkness where it prayed."
  shot(ls(54), ls(56), (c, t, lt) => {
    lookInk(t); const two = t >= ls(55); const l2 = t - ls(55);
    c.save(); cam(c, 960, 560, 1.03 + lt * .02); c.fillStyle = g(.025); c.fillRect(-200, -200, W + 400, H + 400);
    const lum = two ? 1 - ss(l2, .3, 1.9) : 1; const gr = c.createRadialGradient(960, 520, 40, 960, 520, 760); gr.addColorStop(0, ga(1, .75 * lum)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400);
    drawDemon(c, { x: 960, y: 1000, s: 1.5, t, sil: ga(0, .55 + (two ? .4 * ss(l2, .3, 1.9) : 0)) });
    cutout(c, 960, 800, .62, { sil: two && l2 > 1.4 ? g(.03) : null });
    for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1; const k = Math.floor(i / 2); const x = 960 + sd * (250 + k * 180), y = 880 + k * 46; const out = two ? ss(l2, .2 + i * .19, .32 + i * .19) : 0; candle(c, x + sd * 70, y + 10, 1, 1 - out, t, i); kneeler(c, x, y + 10, .82, { flip: sd > 0, fill: '#000', melt: out * .9, arms: .5 + .5 * Math.sin(t * 3 + i) }); }
    c.restore(); FX.vig = .72 + (two ? .2 * ss(l2, 0, 2) : 0);
  }, 'r3_congregation');
  // "Sammy's hymns were merely echoes in a kingdom built of bone,"
  lineShot(56, (c, t, lt) => {
    lookInk(t); c.save(); cam(c, 960, 560, 1.02 + lt * .03); c.fillStyle = g(.03); c.fillRect(-200, -200, W + 400, H + 400);
    const gr = c.createRadialGradient(960, 620, 40, 960, 620, 900); gr.addColorStop(0, ga(1, .8)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400);
    c.strokeStyle = ga(0, .55); for (let r = 0; r < 6; r++) { const rr = ((lt * .5 + r / 6) % 1); c.globalAlpha = 1 - rr; c.lineWidth = 5; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(960, 520, 200 + rr * 900 + k * 14, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); } } c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + .8 * hash(i * 3.1)), rr = 320 + ((lt * .4 + hash(i)) % 1) * 600; musicNote(c, 960 + Math.cos(a) * rr, 520 + Math.sin(a) * rr, .9, i % 2, a, ga(0, 1 - (rr - 320) / 600)); }
    boneHeap(c, 960, 1010, 1500, 3); prophet(c, 960, 960, 1.2, t, { arms: 1, fill: '#000' });
    c.fillStyle = '#000'; c.fillRect(-200, 1000, W + 400, 400); c.restore();
  }, 'r3_sammy');
  // "I require no affirmation to establish what I own."
  lineShot(57, (c, t, lt) => {
    lookInk(t, { push: lt * .02 }); const gk = easeOut(remap(lt, .15, .6));
    demonRoom(c, t, { cx: 940, cy: 420, z: 2.3 + lt * .12, room: { ly: 430, drip: false, pool: false }, demon: { drip: 1 } });
    for (const sd of [-1, 1]) { c.save(); c.translate(960 + sd * lerp(1250, 930, gk), 600); c.scale(sd, 1); clawHand(c, 0, 0, 1.5, Math.PI, { fill: '#000', n: 4, claw: true, t, curl: .3, arm: 400, armW: 30 }); c.restore(); }
  }, 'r3_own');
  // "You wear familiarity because your essence has no face,"
  lineShot(58, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.02); c.fillRect(0, 0, W, H); spotBeam(c, 760, -100, 760, 980, 380, .75);
    c.save(); c.globalAlpha = .9; c.fillStyle = g(.75); c.translate(760, 990); c.scale(1, .2); c.beginPath(); c.arc(0, 0, 340, 0, TAU); c.fill(); c.restore();
    const k = easeInOut(remap(lt, .3, 1.7));
    drawFelix(c, { x: 760, y: 1000, s: .68, flip: true, t, faceInk: 1, eyes: null });
    // the face comes away like a mask
    c.strokeStyle = g(.8); c.lineWidth = 3; const mx = lerp(828, 1330, k), my = lerp(430, 380, k) + Math.sin(lt * 2) * 12 * k; c.beginPath(); c.moveTo(mx, -20); c.lineTo(mx, my - 150); c.stroke();
    felixHeadAt(c, mx, my, .68, { flip: true, rot: k * .22 + Math.sin(lt * 2) * .05 * k });
    if (k > .5) { c.save(); c.translate(1330, 700); c.rotate(.06); c.fillStyle = g(.85); rrect(c, -150, -44, 300, 88, 8); c.fill(); txt(c, '“FELIX” — one size', 0, 2, { font: 'Scrawl', size: 30, fill: g(.03) }); c.restore(); }
  }, 'r3_noface');
  // "An intruder seeking passage through another's mental space."
  lineShot(59, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.05); c.fillRect(0, 0, W, H); const gr = c.createRadialGradient(900, 500, 60, 900, 500, 900); gr.addColorStop(0, ga(1, .5)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const k = easeInOut(remap(lt, .2, 1.9));
    headProfile(c, 900, 520, 1.55, { fill: '#000', stroke: g(.9), inner: cc => { lightDoor(cc, -20, 90, 150, 250, 1, { spillLen: 300, spillA: .5 }); drawCat(cc, { x: lerp(-70, -10, k), y: 92, s: .25, t, flat: true, sway: 0, fill: '#000' });
      cc.fillStyle = '#000'; cc.save(); cc.translate(-20, 90); cc.transform(1, 0, -1.1, .5, 0, 0); drawCat(cc, { x: 0, y: 0, s: .25 + k * .1, t, flat: true, sway: 0, fill: 'rgba(0,0,0,.8)', flip: true }); cc.restore(); } });
    for (let i = 0; i < 4; i++) { const a = remap(lt, .3 + i * .3, .5 + i * .3); if (a > 0) { c.fillStyle = ga(0, .9); ell(c, 1640 - i * 120, 930 - i * 60, 34, 15, -.5); c.fill(); } }
  }, 'r3_intruder');
  // "When the final viewer vanishes, when recognition dies," / "What becomes of your disguise without those fascinated eyes?"
  shot(ls(60), ls(62), (c, t, lt) => {
    lookInk(t); const two = t >= ls(61); const l2 = t - ls(61);
    if (!two) {
      c.save(); cam(c, 960, 560, 1.04 + lt * .03); seats(c, t, { lum: .8, rows: 5, occupant: (cc, x, y, sc, r, i) => { const id = r * 13 + i; if (hash(id * 3.7) > .42) return; const off = .15 + hash(id * 1.3) * 1.7; const open = lt < off ? 1 : Math.max(0, 1 - (lt - off) * 9); if (open <= 0) return; const bl = (hash2(Math.floor(t * 3), id) > .93) ? .15 : 1; for (const sd of [-1, 1]) { cc.fillStyle = g(.97); ell(cc, x + sd * 17 * sc, y, 10 * sc, 12 * sc * open * bl); cc.fill(); cc.fillStyle = '#000'; ell(cc, x + sd * 17 * sc, y, 3.5 * sc, 4 * sc * open * bl); cc.fill(); } } });
      c.restore();
    } else {
      c.fillStyle = g(.02); c.fillRect(0, 0, W, H); const fd = ss(l2, .2, 1.9); spotBeam(c, 960, -100, 960, 980, 330, .34 * (1 - fd * .6));
      c.save(); c.globalAlpha = .7 * (1 - fd * .5); c.fillStyle = g(.5); c.translate(960, 990); c.scale(1, .2); c.beginPath(); c.arc(0, 0, 340, 0, TAU); c.fill(); c.restore();
      drawFelix(c, { x: 960, y: 1000, s: .68, flip: true, t, alpha: 1 - fd * .93, melt: fd * .5 });
      txt(c, '?', 960, 560, { font: 'FellI', size: 300, fill: g(.9), alpha: ss(l2, 1.5, 2.0) * .8 });
    }
  }, 'r3_viewer');
  // "Your existence lacks direction. Your consumption lacks design."
  lineShot(62, (c, t, lt) => {
    lookInk(t); demonRoom(c, t, { cx: 960, cy: 540, z: 1, room: { lx: 520, ly: 420, r: 800 }, demon: { x: 500, y: 1080, s: 1.25 } });
    const w1 = wt(62, 2), w2 = wt(62, 6);
    for (const [s, tt, y, r] of [['NO DIRECTION.', w1, 380, -.03], ['NO DESIGN.', w2, 620, .02]]) { const a = remap(t, tt - .05, tt + .12); if (a > 0) { c.save(); c.translate(1300, y); c.rotate(r); c.scale(lerp(1.8, 1, easeOut(a)), lerp(1.8, 1, easeOut(a))); jtxt(c, s, 0, 0, { font: 'Pirata', size: 150, fill: g(.97), stroke: '#000', lw: 16 }, t, 2, 2); c.restore(); if (a < 1) FX.shx = 12; } }
    // a compass with nowhere to point
    c.save(); c.translate(1640, 880); c.strokeStyle = g(.9); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 90, 0, TAU); c.stroke(); c.rotate(lt * 11 + Math.sin(lt * 5) * 2); c.fillStyle = g(.95); c.beginPath(); c.moveTo(0, -74); c.lineTo(14, 0); c.lineTo(0, 74); c.lineTo(-14, 0); c.closePath(); c.fill(); c.restore();
  }, 'r3_direction');
  // "You're an appetite pretending that its emptiness divine."
  lineShot(63, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.02); c.fillRect(0, 0, W, H); const k = easeOut(remap(lt, 0, .5)); const fall = easeIn(remap(t, wt(63, 6), wt(63, 6) + .7));
    const gr = c.createRadialGradient(960, 520, 60, 960, 520, 800); gr.addColorStop(0, ga(1, .3)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    grin(c, 960, 560, 1100 * k, 180, { n: 19, curve: .6, style: 'human', seed: 2, stain: true, open: .5 + .5 * Math.abs(Math.sin(lt * 5.5)) });
    c.save(); c.translate(960 + fall * 60, 150 + fall * 760); c.rotate(fall * 1.1); c.strokeStyle = g(.97); c.lineWidth = 16; ell(c, 0, 0, 240, 50); c.stroke(); c.restore();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.strokeStyle = ga(1, .25 * (1 - fall)); c.lineWidth = 5; c.beginPath(); c.moveTo(960 + Math.cos(a) * 300, 150 + Math.sin(a) * 90); c.lineTo(960 + Math.cos(a) * 420, 150 + Math.sin(a) * 150); c.stroke(); }
  }, 'r3_appetite');
  // "Let the ink invade your outline, let it saturate your frame,"
  lineShot(64, (c, t, lt) => {
    lookInk(t); const k = easeInOut(remap(lt, .1, 2.2)); c.fillStyle = g(.78); c.fillRect(0, 0, W, H);
    c.save(); c.translate(960, 560); for (let i = 0; i < 28; i += 2) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i / 28 * TAU) * 1800, Math.sin(i / 28 * TAU) * 1800); c.lineTo(Math.cos((i + 1) / 28 * TAU) * 1800, Math.sin((i + 1) / 28 * TAU) * 1800); c.closePath(); c.fillStyle = ga(1, .12); c.fill(); } c.restore();
    drawFelix(c, { x: 960, y: 1010, s: .74, flip: true, t, faceInk: k * 1.05, eyes: k > .8 ? null : null, tilt: jit(t, 3, 2) * .02 * k });
    inkPool(c, lerp(1150, 560, k), t, 5, { wave: 18 }); inkTop(c, lerp(-80, 90, k), t, 6, { len: 300, amt: k });
    c.strokeStyle = '#000'; c.lineWidth = 60; c.strokeRect(0, 0, W, H);
  }, 'r3_invade');
  // "I will strip away your borrowed flesh and give your shape a name."
  lineShot(65, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.03); c.fillRect(0, 0, W, H); const gr = c.createRadialGradient(960, 520, 60, 960, 520, 800); gr.addColorStop(0, ga(1, .75)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const sl = easeOut(remap(lt, .15, .5)); const gap = easeOut(remap(lt, .45, 1.6)) * 90;
    for (const sd of [-1, 1]) { c.save(); c.beginPath(); if (sd < 0) { c.moveTo(0, 0); c.lineTo(1260, 0); c.lineTo(660, H); c.lineTo(0, H); } else { c.moveTo(1260, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(660, H); } c.closePath(); c.clip(); c.translate(sd * gap, sd * gap * .3); c.rotate(sd * gap * .0006); drawFelix(c, { x: 960, y: 1010, s: .74, flip: true, t, sil: '#000' }); c.restore(); }
    if (sl > 0) { c.strokeStyle = g(.97); c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.lineWidth = 16 - i * 2; c.beginPath(); const x0 = 1330 + i * 60, y0 = 60; c.moveTo(x0, y0); c.lineTo(lerp(x0, x0 - 640, sl), lerp(y0, y0 + 960, sl)); c.globalAlpha = 1 - remap(lt, .6, 1.5) * .7; c.stroke(); } c.globalAlpha = 1; if (lt < .5) { FX.shx = 16 * (1 - sl); FX.invert = lt > .15 && lt < .23 ? 1 : 0; } }
    const nt = wt(65, 9); const na = backOut(remap(t, nt - .1, nt + .2)); if (na > 0) { c.save(); c.translate(1420, 800); c.rotate(-.07); c.scale(na, na); c.fillStyle = g(.86); c.beginPath(); c.moveTo(-270, -80); c.lineTo(230, -80); c.lineTo(290, 0); c.lineTo(230, 80); c.lineTo(-270, 80); c.closePath(); c.fill(); c.fillStyle = g(.03); ell(c, 240, 0, 12, 12); c.fill(); txt(c, 'NAME:', -180, -34, { font: 'Limelight', size: 32, fill: g(.1) }); scrawl(c, 'nothing', 0, 26, 76, -.03, g(.02), t); c.restore(); }
  }, 'r3_strip');
  // "Audrey felt my presence in the chambers of her mind,"
  lineShot(66, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.05); c.fillRect(0, 0, W, H); const gr = c.createRadialGradient(1000, 500, 60, 1000, 500, 900); gr.addColorStop(0, ga(1, .6)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const k = ss(lt, .1, 1.5);
    c.save(); cam(c, 1000, 640, 1.3 + lt * .05); womanSil(c, 1000, 1280, 1.75, { fill: '#000' });
    // inside her silhouette: the grin
    c.save(); c.beginPath(); c.ellipse(1000, 1280 - 440 * 1.75, 50 * 1.75, 58 * 1.75, 0, 0, TAU); c.clip(); grin(c, 1000, 520, 150 * k, 34, { style: 'demon', n: 8, curve: .6, seed: 5, alpha: k }); c.restore();
    drips(c, 930, 1070, 420, k, t, 5, { len: 160, w: 9, n: 5, color: g(.9) });
    for (let i = 0; i < 3; i++) { c.strokeStyle = ga(1, .35 * k); c.lineWidth = 3; c.strokeRect(520 - i * 150, 300 + i * 40, 110, 220); c.strokeRect(1380 + i * 150, 300 + i * 40, 110, 220); }
    c.restore();
  }, 'r3_audrey');
  // "Even two opposing wills could birth a beast when intertwined."
  lineShot(67, (c, t, lt) => {
    lookInk(t); const bt = wt(67, 6); const k = easeIn(remap(t, ls(67), bt)); const born = t >= bt;
    c.fillStyle = g(.03); c.fillRect(0, 0, W, H); const gr = c.createRadialGradient(960, 520, 60, 960, 520, 900); gr.addColorStop(0, ga(1, born ? .9 : .5)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (!born) { drawBendy3D(c, { x: lerp(560, 930, k), y: 1010, s: .36, t, lean: -k * .1 }); womanSil(c, lerp(1360, 990, k), 1010, 1.25, { fill: '#000', glow: .3, flip: true }); for (let i = 0; i < 8; i++) { c.strokeStyle = ga(0, .8 * k); c.lineWidth = 9; c.beginPath(); const y = 500 + i * 60; c.moveTo(lerp(560, 930, k), y); c.bezierCurveTo(960, y - 120 * Math.sin(lt * 5 + i), 960, y + 120 * Math.sin(lt * 5 + i), lerp(1360, 990, k), y + 30); c.stroke(); } }
    else { const b = t - bt; drawDemon(c, { x: 960, y: 1100, s: lerp(.9, 1.45, easeOut(remap(b, 0, .35))), t, glow: .9, drip: 1, shake: 1 - remap(b, 0, .6) }); FX.zoom = 1 + .1 * Math.exp(-b * 7); if (b < .08) FX.invert = 1; }
  }, 'r3_wills');
  // "You contort your empty vessel, but your hunger makes you weak,"
  lineShot(68, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.03); c.fillRect(0, 0, W, H); spotBeam(c, 1180, -100, 1180, 1000, 360, .6);
    const f = Math.floor(lt * 5.2); const p = i => hash2(f, i);
    drawCat(c, { x: 1180, y: 1020, s: .82, t: f * 2.1, arms: [p(1) * 1.1, p(2) * 1.1], lean: (p(3) - .5) * .5, neck: p(4) * 200, neckBend: (p(5) - .5) * 260, tilt: (p(6) - .5) * 1.6, jaw: p(7) * .5, sway: 0, pupil: .16 });
    c.save(); c.translate(380, 300 + Math.sin(lt * 2) * 14); clawHand(c, 0, 0, 2.1, .35, { fill: '#000', n: 4, claw: true, t, curl: .18, arm: 600, armW: 40 }); c.restore();
    FX.shx += jit(t, 3, 4) * 3;
  }, 'r3_contort');
  // "You possess a thousand mouths without a purpose when you speak."
  lineShot(69, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.015); c.fillRect(0, 0, W, H);
    for (let i = 0; i < 38; i++) { const a = remap(lt, i * .035, i * .035 + .12); if (a <= 0) continue; const x = 120 + hash(i * 3.3) * 1680, y = 90 + hash(i * 7.1) * 800, w = 150 + hash(i * 1.7) * 330; grin(c, x, y, w * a, w * .17, { n: 9 + Math.floor(hash(i) * 7), curve: .35 + hash(i * 5) * .4, style: 'human', seed: i, stain: true, open: Math.abs(Math.sin(lt * (7 + hash(i) * 6) + i)) * .9, rot: (hash(i * 9) - .5) * .5, alpha: .55 + .45 * hash(i * 2) }); }
  }, 'r3_mouths');
  // "Let them play the final reel. Let creation come undone."
  lineShot(70, (c, t, lt) => {
    lookInk(t); c.fillStyle = g(.03); c.fillRect(0, 0, W, H); spotBeam(c, 300, 300, 2100, 900, 520, .28);
    const un = easeIn(remap(t, wt(70, 6), wt(70, 6) + 1.1));
    c.strokeStyle = g(.5); c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(900, 820); for (let i = 0; i < 40; i++) { const u = i / 40; c.lineTo(900 + u * 1100 * un + Math.sin(u * 26 + lt * 3) * 120 * un, 820 + u * 260 * un + Math.cos(u * 19 + lt * 2) * 150 * un); } c.stroke(); c.strokeStyle = '#000'; c.lineWidth = 22; c.stroke();
    filmReel(c, 700, 540, 400, lt * 4, { fill: g(.08), stroke: g(.85), hole: g(.4) });
    c.save(); c.translate(700, 540); c.fillStyle = g(.9); c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 6; c.stroke(); txt(c, 'THE END', 0, -14, { font: 'Limelight', size: 50, fill: g(.03) }); txt(c, 'final reel', 0, 40, { font: 'FellI', size: 34, fill: g(.1) }); c.restore();
    drawDemon(c, { x: 1560, y: 1180, s: 1.15, t, sil: '#000' });
  }, 'r3_reel');
  // "I have watched a thousand endings crawl toward where they had begun."
  lineShot(71, (c, t, lt) => {
    lookInk(t); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const ph = (lt * .9) % 1;
    for (let d = -1; d <= 7; d++) { const s = Math.pow(.62, d - ph) * 1.25; if (s > 4) continue; endCard(c, 960 + Math.sin(d * 1.3 + lt) * 26 * (1 - s), 540 + Math.cos(d * 1.7 + lt) * 16 * (1 - s), s, clamp(1.4 - s * .25), (d + Math.floor(lt * .9)) % 4 === 3 ? 'ONCE UPON' : 'THE END'); }
    FX.rot = Math.sin(lt * 1.2) * .02;
  }, 'r3_endings');
  // "You came searching for an entrance." / "Now descend into the black."
  shot(ls(72), ls(74), (c, t, lt) => {
    lookInk(t); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const dn = easeIn(remap(t, ls(73) - .05, ls(74)));
    const s = lerp(1, .12, dn), y = lerp(760, -80, dn);
    lightDoor(c, 960, y, 260 * s, 480 * s, 1, { spillLen: 500 * s }); drawFelix(c, { x: 960, y: y - 4, s: .32 * s, flip: true, t, sil: '#000' });
    if (dn > 0) { c.strokeStyle = ga(1, .22); for (let i = 0; i < 40; i++) { const x = hash(i * 3.3) * W, yy = ((hash(i * 7.7) + lt * (2 + hash(i))) % 1) * H; c.lineWidth = 3 + hash(i) * 5; c.beginPath(); c.moveTo(x, H - yy); c.lineTo(x, H - yy - 200 * dn - 60); c.stroke(); } FX.shy += jit(t, 2, 1) * 8 * dn; }
  }, 'r3_descend');
  // "I will give your void a purpose."  (then silence)
  shot(ls(74), ls(75), (c, t, lt) => {
    lookInk(t); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const k = easeOut(remap(lt, 0, 1.0)); const cl = easeIn(remap(lt, 1.0, 1.6)); const gone = lt > 1.62;
    if (!gone) {
      const gr = c.createRadialGradient(960, 600, 30, 960, 600, 600); gr.addColorStop(0, ga(1, .6 * (1 - cl))); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      drawFelix(c, { x: 960, y: 700, s: .2, flip: true, t, sil: '#000' });
      c.save(); c.translate(960, lerp(1700, 1060, k)); clawHand(c, 0, 0, 3.3, -Math.PI / 2, { fill: '#000', n: 4, claw: true, t, curl: .1 + cl * .8, arm: 600, armW: 40, long: 1.1 }); c.restore();
      c.save(); c.globalAlpha = .5; c.translate(960, lerp(1700, 1060, k)); clawHand(c, 0, 0, 3.3, -Math.PI / 2, { fill: 'rgba(0,0,0,0)', n: 4, t, curl: .1 + cl * .8, long: 1.1, lines: g(.6) }); c.restore();
    } else { grin(c, 960, 520, 520, 110, { style: 'demon', n: 11, curve: .55, seed: 3, alpha: ss(lt, 1.7, 2.3) * .9 }); FX.weave = 0; }
  }, 'r3_purpose');
  // "And it will never give you back."
  shot(ls(75), 226.95, (c, t, lt) => {
    lookInk(t, { push: lt * .03 }); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.save(); cam(c, 930, 400, 3.0 + lt * .5); drawDemon(c, { x: 960, y: 1040, s: 1.2, t, glow: .5, drip: 1, shake: .6 }); c.restore();
    FX.vig = .9; FX.fade = 1 - ss(lt, 2.35, 2.55);
  }, 'r3_back');
}
