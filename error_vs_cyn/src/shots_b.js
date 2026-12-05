'use strict';
/* ROUND 2 — Cyn (lines 60-115).  Her black void bleeds into the white; amber readouts; calm, precise staging. */
function shotsB() {
  const RIM = '#6b4d1a';
  const uneasy = { brow: .7, smile: -.5, armL: 'guard', armR: 'pocket', mute: true, glitch: .25, labels: 1 };
  const PUP = ['#3d73dc', '#d81f2d', '#39d353', '#f7c81c', '#8a3fe0', '#ff8a2a', '#19d7e8', '#e9e9e9', '#ff4fb0'];

  /* ---------- 60-62  what an interesting face / is the blue decoration or a leak ---------- */
  SH(60, 63, (c, t, u) => { const k = clamp(u / 9), sx = lerp(1180, 1010, k); splitVoid(c, t, sx, { rag: 50, chips: 10, glow: .5, gx: 1500, gy: 500 }); cam(c, W / 2, H / 2, 1.02 + k * .05);
    faceE(c, t, 560 - k * 50, 520, 2.7, Object.assign({}, uneasy, { look: [1, .1], lean: -.05 - k * .05, armL: 'pocket', tilt: -.06 }));
    faceC(c, t, lerp(1640, 1330, easeInOut(k * 1.4)), 470, 2.45, { speak: true, rim: RIM, tent: 0, tilt: .2 + ss(u, 0, 1.4) * .16, look: [-.8, .1], mouth: 'smile', glow: 1.3 });
    // analysis overlay on his tear tracks
    if (t > T(61)) { const ex = 560 - k * 50; reticle(c, ex - 118, 640, 86, t, { lw: 5 }); reticle(c, ex + 118, 640, 86, -t, { lw: 5 }); hudBox(c, 60, 90, 620, 190, { fill: 'rgba(6,5,4,.86)' }); hud(c, 'SAMPLE: blue streaks (x8)', 90, 140, { t, size: 34, k: (t - T(61)) / .8 });
      const leak = t > wt(62, 1); hud(c, (leak ? '[ ]' : '[' + (Math.floor(t * 3) % 2 ? 'x' : ' ') + ']') + ' decoration', 90, 190, { t, size: 34, k: (t - T(61) - .6) / .6, caret: false }); hud(c, (leak ? '[x]' : '[ ]') + ' leak', 90, 236, { t, size: 34, k: (t - T(62)) / .5, caret: false, col: leak ? '#ff5a4a' : COL.amber });
      if (leak) for (let i = 0; i < 6; i++) { const kk = ((t - wt(62, 1)) * .9 + i * .17) % 1; const dx = ex + (i % 2 ? 118 : -118) + (i - 2.5) * 9; c.fillStyle = COL.blu; c.beginPath(); c.ellipse(dx, 720 + kk * 330, 7, 12, 0, 0, TAU); c.fill(); } }
    fxC(t, .7); FX.vig = .35; FX.hal = .3; FX.fade = ss(u, 0, .3); }, 'face');

  /* ---------- 63-66  squint / perhaps you cannot see / glasses ---------- */
  SH(63, 64, (c, t, u) => { splitVoid(c, t, 1000, { rag: 50, chips: 10, glow: .5, gx: 1400 }); cam(c, W / 2, H / 2, 1.04);
    const oh = ss(t, wt(63, 0) - .05, wt(63, 0) + .12); faceC(c, t, 1240, 500, 2.5, { speak: true, rim: RIM, tent: 0, tilt: .1, lid: oh > .5 ? 0 : .42, eyes: oh > .5 ? 'wide' : 'x', mouth: oh > .5 ? 'o' : 'flat', look: [-.7, 0] });
    faceE(c, t, 420, 560, 2.2, Object.assign({}, uneasy, { look: [1, 0], armL: 'pocket' })); if (oh > .5) txt(c, '!', 1560, 190, { font: 'OrbitronX', size: 160, fill: COL.amber });
    fxC(t, .7); FX.vig = .35; FX.hal = .3; }, 'squint');
  SH(64, 67, (c, t, u) => { // POV through Error's bad eyes
    const on = ss(t, wt(66, 0) - .1, wt(66, 0) + .25), rise = ss(t, T(65), T(65) + .9); blackVoid(c, t, { glow: .7, gy: 460 }); cam(c, W / 2 + Math.sin(t * .9) * 12, H / 2, 1.03);
    Cy(c, t, { x: 960, y: 1180, s: 1.7, speak: true, rim: RIM, tent: .5, tilt: .16, look: [0, .2], armL: [-110, -400], armR: [110, -400], handL: 'fist', handR: 'fist', flip: false });
    // eye chart he cannot read
    if (t < T(65) + .5) { c.save(); c.globalAlpha = 1 - ss(t, T(65), T(65) + .5); c.fillStyle = '#f4f4f6'; c.fillRect(1360, 150, 380, 560); c.strokeStyle = '#0a0a0d'; c.lineWidth = 6; c.strokeRect(1360, 150, 380, 560); ['E', 'R R', 'O R E', 'R R O R'].forEach((r, i) => txt(c, r, 1550, 240 + i * 130, { font: 'Mono', size: 120 - i * 26, fill: '#0a0a0d' })); c.restore(); }
    // his eyesight: everything out of focus until the glasses are on (captions stay sharp)
    { const bl = (1 - on) * 15; if (bl > .5) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${(bl * KSCALE).toFixed(1)}px)`; c.drawImage(SC, 0, 0); c.restore(); } }
    // the glasses, lifted toward the camera
    const gy = lerp(1500, 520, easeOut(rise)) + on * 30, gs = lerp(2.2, 5.4, on); c.save(); c.translate(960, gy); c.scale(gs, gs); c.strokeStyle = '#e01b2b'; c.lineWidth = 9; rrect(c, -172, -50, 150, 100, 26); c.stroke(); rrect(c, 22, -50, 150, 100, 26); c.stroke(); c.beginPath(); c.moveTo(-22, -10); c.quadraticCurveTo(0, -30, 22, -10); c.stroke(); c.fillStyle = 'rgba(190,225,255,.14)'; rrect(c, -172, -50, 150, 100, 26); c.fill(); rrect(c, 22, -50, 150, 100, 26); c.fill(); c.restore();
    if (on > .6) { hud(c, 'VISION: CORRECTED', 120, 130, { t, size: 44, k: (t - wt(66, 0) - .2) / .5 }); hud(c, 'now. you were criticizing?', 120, 190, { t, size: 34, k: (t - wt(66, 1)) / .6 }); }
    fxC(t); FX.splitX = (1 - on) * 4; FX.hal = .4; }, 'glasses');

  /* ---------- 67-70  you categorize the errors / moral standards on a shelf ---------- */
  SH(67, 69, (c, t, u) => { const mir = ss(t, T(68) - .15, T(68) + .25); antiVoid(c, t, { tone: .9 }); cam(c, lerp(W / 2 - 200, W / 2 + 160, mir), H / 2, 1.03);
    // filing drawers
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = -220 + i * 250, y = 110 + j * 170; c.fillStyle = '#c9ccd4'; c.fillRect(x, y, 230, 150); c.strokeStyle = '#0a0a0d'; c.lineWidth = 5; c.strokeRect(x, y, 230, 150); c.fillStyle = '#fff'; c.fillRect(x + 30, y + 26, 170, 50); c.strokeRect(x + 30, y + 26, 170, 50); txt(c, 'ERROR', x + 115, y + 52, { font: 'Mono', size: 30, fill: COL.red }); c.fillStyle = '#555'; c.fillRect(x + 85, y + 100, 60, 14); }
    // mirror
    c.fillStyle = '#2a2a33'; rrect(c, 1170, 120, 640, 860, 30); c.fill(); c.save(); rrect(c, 1200, 150, 580, 800, 16); c.clip(); c.fillStyle = '#dfe6f0'; c.fillRect(1200, 150, 580, 800); E(c, t, Object.assign({}, uneasy, { x: 1490, y: 1010, s: 1.45, flip: true, armL: 'pocket', armR: 'pocket', glasses: true, look: [0, 0], glitch: 0, brow: .5 + mir * .4 }));
    if (mir > .4) { c.save(); c.translate(1490, 560); c.rotate(-.1); c.fillStyle = '#fff'; c.fillRect(-250, -70, 500, 140); c.strokeStyle = COL.red; c.lineWidth = 10; c.strokeRect(-250, -70, 500, 140); txt(c, 'ERROR', 0, 6, { font: 'RubikMono', size: 110, fill: COL.red }); c.restore(); } c.restore();
    E(c, t, Object.assign({}, uneasy, { x: 860, y: 1010, s: 1.45, armL: 'pocket', armR: 'pocket', glasses: true, look: [1, 0], glitch: .2 }));
    hud(c, 'categorized: 8,999,999,999', 1230, 70, { t, size: 30, col: '#0a0a0d', glow: 0, k: u / .8 }); if (mir > .4) hud(c, 'unchecked: 1', 1230, 1020, { t, size: 36, col: COL.red, glow: 0, k: (t - T(68) - .3) / .5 });
    fxC(t, .5); FX.vig = .3; FX.hal = .15; }, 'mirror');
  SH(69, 71, (c, t, u) => { blackVoid(c, t, { glow: .5, gx: 900, gy: 500 }); cam(c, W / 2 + u * 12, H / 2, 1.03 + u * .01);
    // a shelf in the dark
    c.fillStyle = '#3a2a1c'; c.fillRect(160, 640, 1600, 36); c.fillStyle = '#241a12'; c.fillRect(160, 676, 1600, 14);
    for (let i = 0; i < 3; i++) puppet(c, 320 + i * 190, 560, 1.1, t, { col: PUP[i], string: false, sway: 0, droop: .5, seed: i });
    c.fillStyle = '#5a2d16'; c.fillRect(900, 540, 150, 100); c.fillStyle = COL.red; c.fillRect(900, 580, 150, 30); // chocolate
    // dusty box
    const bx = 1320, by = 470; c.fillStyle = '#b8935a'; c.fillRect(bx - 170, by, 340, 170); c.strokeStyle = '#5c4320'; c.lineWidth = 6; c.strokeRect(bx - 170, by, 340, 170); c.fillStyle = '#e9e2cf'; c.fillRect(bx - 130, by + 40, 260, 90); txt(c, 'MORAL', bx, by + 70, { font: 'Mono', size: 38, fill: '#3a2a1c' }); txt(c, 'STANDARDS', bx, by + 108, { font: 'Mono', size: 38, fill: '#3a2a1c' });
    c.strokeStyle = 'rgba(220,220,220,.5)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(bx + 170, by); c.lineTo(bx + 170 + 130 * Math.cos(-i * .25), by + 130 * Math.sin(-i * .25) * -1 - 130); c.stroke(); } for (let r = 30; r < 140; r += 30) { c.beginPath(); c.arc(bx + 170, by, r, -Math.PI / 2, 0); c.stroke(); }
    hud(c, 'last opened: never', bx - 170, by - 40, { t, size: 32, k: (t - T(70)) / .7 });
    tentacle(c, 2100, 1000, 1800, 500, 1560 + Math.sin(t * 2) * 10, 600, 30, { t, rim: RIM, tipK: .8 });
    faceC(c, t, 300, 930, 1.3, { speak: true, rim: RIM, tent: 0, tilt: -.2, look: [.8, -.5], flip: false }); fxC(t); }, 'shelf');

  /* ---------- 71-74  an anomaly exterminating other anomalies / processing irony / how very silly ---------- */
  SH(71, 73, (c, t, u) => { blackVoid(c, t, { glow: .4 }); cam(c, W / 2, H / 2, 1.03);
    const loop = ss(t, T(72), T(72) + .8); // node graph
    const node = (x, y, s, sub, hot) => { hudBox(c, x - 210, y - 70, 420, 140, { fill: 'rgba(6,5,4,.9)', col: hot ? '#ff5a4a' : COL.amber }); txt(c, s, x, y - 14, { font: 'Mono', size: 44, fill: hot ? '#ff5a4a' : COL.amber }); txt(c, sub, x, y + 32, { font: 'Mono', size: 26, fill: '#b9a36a' }); };
    c.strokeStyle = COL.amber; c.lineWidth = 6; c.setLineDash([18, 12]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(680, 380); c.lineTo(1240, 380); c.stroke(); if (loop > 0) { c.strokeStyle = '#ff5a4a'; c.beginPath(); c.moveTo(1450, 460); c.bezierCurveTo(1450, 760, 470, 760, 470, lerp(760, 460, loop)); c.stroke(); } c.setLineDash([]);
    txt(c, 'exterminates ▶', 960, 340, { font: 'Mono', size: 30, fill: COL.amber }); node(470, 380, 'ANOMALY', 'id: error', loop > .8 && Math.floor(t * 5) % 2); node(1450, 380, 'ANOMALY', 'id: everyone else', false); if (loop > .5) txt(c, '◀ is also', 960, 700, { font: 'Mono', size: 30, fill: '#ff5a4a' });
    E(c, t, Object.assign({}, uneasy, { x: 470, y: 1120, s: 1.0, rim: true, glasses: true, look: [.6, -.6] })); Cy(c, t, { x: 1560, y: 1200, s: 1.15, speak: true, rim: RIM, tent: .3, tilt: .22, look: [-.6, -.3] }); fxC(t); }, 'anomaly');
  SH(73, 75, (c, t, u) => { blackVoid(c, t, { glow: .8, gy: 480 }); const gig = t > T(74) - .9; cam(c, W / 2, H / 2, 1.04 + u * .012);
    const bobK = gig ? Math.floor((t - T(74) + .9) * 6) % 2 : 0; faceC(c, t, 960, 480 + bobK * 14, 2.5, { speak: true, rim: RIM, tent: 0, tilt: gig ? .12 + bobK * .06 : 0, eyes: gig ? 'happy' : 'ring', mouth: gig ? 'smile' : 'flat', grin: gig ? .25 : 0, glow: 1.4, flip: false });
    if (!gig) { const k = clamp((t - T(73) + .5) / 2.4); hudBox(c, 560, 850, 800, 110, { fill: 'rgba(6,5,4,.9)' }); progressBar(c, 590, 880, 740, 50, k, { seg: 24 }); hud(c, 'processing irony' + '.'.repeat(1 + Math.floor(t * 3) % 3), 590, 820, { t, size: 36, caret: false }); CAP.yOnce = 150; }
    else for (let i = 0; i < 6; i++) { const tt = T(74) - .9 + i * .16; if (t > tt && t < T(74) - .02) txt(c, 'heh.', 1420 + (i % 2) * 150, 250 + i * 70, { font: 'Mono', size: 50, fill: COL.amber, alpha: clamp(1.4 - (t - tt)) }); }
    fxC(t); }, 'irony');

  /* ---------- 75-78  one in nine billion / Underfell survives for snacks ---------- */
  SH(75, 77, (c, t, u) => { splitVoid(c, t, 900, { rag: 50, chips: 10, glow: .5, gx: 1400 }); cam(c, W / 2, H / 2, 1.03 + pulse(t) * .01);
    Cy(c, t, { x: 1440, speak: true, rim: RIM, tilt: .16, armR: 'chin', look: [-.5, 0], tent: .35 }); E(c, t, Object.assign({}, uneasy, { x: 460, glasses: true, look: [1, 0] }));
    hudBox(c, 980, 130, 560, 250, { fill: 'rgba(6,5,4,.92)' }); txt(c, '1 ÷ 9,000,000,000', 1260, 200, { font: 'Mono', size: 46, fill: COL.amber }); txt(c, '= 0.00000000011', 1260, 268, { font: 'Mono', size: 46, fill: '#fff6d0' }); hud(c, 'math: overheard.', 1010, 336, { t, size: 32, k: (t - T(76)) / .6 }); fxC(t, .7); FX.vig = .35; FX.hal = .3; }, 'math');
  SH(77, 79, (c, t, u) => { c.fillStyle = '#16030a'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.03 + u * .012);
    const gr = c.createRadialGradient(700, 500, 40, 700, 500, 1000); gr.addColorStop(0, '#8d0f19'); gr.addColorStop(1, '#0a0204'); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400);
    txt(c, 'UNDERFELL', 620, 150, { font: 'RubikMono', size: 96, fill: '#0a0a0d', stroke: COL.red, lw: 10 }); stamp(c, 'SPARED', 620, 290, 76, T(77) + .5, t, { col: COL.amber, rot: -.08 });
    const bite = Math.floor(clamp((t - T(78)) / 1.0) * 3) / 3; chocolate(c, 1210, 520 + Math.sin(t * 3) * 8, 2.1, .2, bite);
    faceE(c, t, 560, 720, 1.7, { mute: true, talk: t > T(78) ? Math.abs(Math.sin(t * 13)) * .7 : 0, rim: true, glasses: false, armR: [330, -330], handR: 'fist', armL: 'pocket', look: [1, -.2], brow: .3, smile: .6, glitch: .2 });
    hud(c, 'exception: snacks', 1100, 900, { t, size: 44, k: (t - T(78)) / .6 }); faceC(c, t, 1640, 900, 1.1, { speak: true, rim: RIM, tent: 0, tilt: .25, look: [-.8, -.2] }); fxC(t); FX.hal = .35; }, 'snack');

  /* ---------- 79-82  Undernovela until the season ends / a ceiling full of friends ---------- */
  SH(79, 83, (c, t, u) => { const up = easeInOut(clamp((t - T(82) + .25) / 1.0)); antiVoid(c, t, { tone: .88 }); cam(c, W / 2, H / 2 - up * 760, 1.02);
    // ceiling of puppets (above the frame until the tilt)
    for (let i = 0; i < 34; i++) { const x = 60 + (i % 12) * 165 + hash2(i, 2) * 60, y = -620 + Math.floor(i / 12) * 190 + hash2(i, 3) * 80; puppet(c, x, y, .9 + hash2(i, 4) * .5, t, { col: PUP[i % 9], seed: i, top: -900, eyes: i % 4 === 0 ? 'x' : null, hat: i % 5 === 0 ? PUP[(i + 3) % 9] : null }); }
    stringWeb(c, t, 14, 21, .35);
    tvSet(c, 1320, 560, 620, 380, t, (cc, w, h) => { cc.fillStyle = '#ffb14a'; cc.fillRect(0, 0, w, h); cc.fillStyle = '#7a1c5a'; cc.fillRect(0, h * .62, w, h); txt(cc, 'UNDERNOVELA', w / 2, h * .34, { font: 'Bangers', size: 84, fill: '#fff', stroke: '#7a1c5a', lw: 14, rot: -.04 }); txt(cc, 'ep. 47 / 48', w / 2, h * .8, { font: 'Mono', size: 34, fill: '#fff2c9' }); });
    c.fillStyle = '#5a6a8a'; c.beginPath(); c.ellipse(560, 950, 250, 90, 0, 0, TAU); c.fill(); E(c, t, { x: 560, y: 930, s: 1.2, mute: true, legs: 'sit', armL: 'pocket', armR: [150, -260], handR: 'fist', look: [1, -.1], smile: 1, glitch: .2, glasses: true });
    if (t > T(80) - .2) { c.save(); c.translate(1000, 200); c.rotate(-.05); c.fillStyle = '#fff'; c.fillRect(-150, -90, 300, 200); c.fillStyle = COL.red; c.fillRect(-150, -90, 300, 50); c.strokeStyle = '#0a0a0d'; c.lineWidth = 5; c.strokeRect(-150, -90, 300, 200); txt(c, 'DELETE', 0, -64, { font: 'Mono', size: 30, fill: '#fff' }); txt(c, 'after', 0, -6, { font: 'Mono', size: 34, fill: '#0a0a0d' }); txt(c, 'FINALE', 0, 54, { font: 'RubikMono', size: 44, fill: '#0a0a0d' }); c.restore(); }
    // Cyn peeking in from the right, in her own darkness
    c.save(); c.beginPath(); c.rect(1740, -900, 400, 2200); c.clip(); blackVoid(c, t, {}); c.restore(); faceC(c, t, 1860, 540 - up * 500, 1.5, { speak: true, rim: RIM, tent: 0, tilt: -.22, look: [-.8, -up] });
    fxC(t, .5); FX.vig = .3; FX.hal = .15; }, 'ceiling');

  /* ---------- 83-86  crochet another puppet / it cannot run ---------- */
  SH(83, 87, (c, t, u) => { antiVoid(c, t, { tone: .92, chips: 8 }); cam(c, W / 2, H / 2, 1.03);
    const dance = t > T(84), run = ss(t, T(85), T(85) + .9), yank = ss(t, wt(86, 3), wt(86, 3) + .2);
    // his two hands, close
    const hx = [640, 1280], hy = 300 + Math.sin(t * 3) * 8; for (const i of [0, 1]) { capsule(c, hx[i] + (i ? 300 : -300), -80, hx[i], hy - 40, 150, '#000'); capsule(c, hx[i] + (i ? 300 : -300), -80, hx[i], hy - 40, 136, '#16161b'); sansHand(c, SKINS.error, hx[i], hy, Math.PI / 2 + (i ? .25 : -.25) + Math.sin(t * 9 + i) * (dance ? .12 : .04), 'claw', 3.0); }
    if (!dance) { // needles + yarn
      c.strokeStyle = '#c9ccd4'; c.lineWidth = 12; c.lineCap = 'round'; const a = Math.sin(t * 10) * .12; c.beginPath(); c.moveTo(640, 380); c.lineTo(1120 + a * 200, 760); c.moveTo(1280, 380); c.lineTo(800 - a * 200, 760); c.stroke(); for (let i = 0; i < 5; i++) stringLine(c, 900 + i * 30, 720, 700 + i * 130, 1200, t, { seed: i, w: 5 }); puppet(c, 960, 640, 2.6 * ss(u, 0, .9), t, { col: PUP[0], string: false, sway: 0, droop: 0 }); }
    else { const px = 960 + run * 520 - yank * 420 + (run > 0 ? 0 : Math.sin(t * 9.5) * 60), py = 760 - Math.abs(Math.sin(t * 9.5)) * 40 * (1 - run) - yank * 40;
      for (let i = 0; i < 4; i++) stringLine(c, hx[i % 2] + (i < 2 ? -40 : 40), hy + 90, px + (i - 1.5) * 26, py - 40, t, { seed: i, w: 4, vib: yank ? 8 : 2, sag: run > .3 && !yank ? 40 : 0 });
      puppet(c, px, py, 2.4, t * (run > 0 ? 3 : 1), { col: PUP[0], string: false, limp: run > 0 ? .3 : .5 - .5 * Math.abs(Math.sin(t * 9.5)), droop: run > 0 ? -.2 : 0, sway: 2, eyes: yank > .5 ? 'x' : null });
      if (run > 0 && yank < .5) for (let i = 0; i < 3; i++) txt(c, '—', px - 150 - i * 60, py - 30 + i * 40, { font: 'Mono', size: 50, fill: '#0a0a0d', alpha: .6 }); }
    c.save(); c.beginPath(); c.rect(-200, 880, W + 400, 400); c.clip(); blackVoid(c, t, { grid: 0 }); c.restore(); hud(c, t < T(84) ? 'craft: 1 new friend' : t < T(85) ? 'input: dance.' : yank > .5 ? 'escape attempts: 0 permitted' : 'chance to leave: not given', 120, 110, { t, size: 40, col: '#0a0a0d', glow: 0 });
    fxC(t, .5); FX.vig = .3; FX.hal = .12; hit(t, wt(86, 3), .5); }, 'crochet');

  /* ---------- 87-90  strings give orders, they cannot make them care / playthings in the air ---------- */
  SH(87, 91, (c, t, u) => { antiVoid(c, t, { tone: .82, chips: 0 }); cam(c, W / 2, H / 2 + 40 - u * 14, 1.0 + u * .012);
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, x = 960 + Math.cos(a) * (520 + (i % 3) * 110), y = 420 + Math.sin(a) * 120 + (i % 2) * 110; puppet(c, x, y, 1.1 + (i % 3) * .2, t, { col: PUP[i % 9], seed: i, top: -200, droop: .55, limp: 1, sway: .5 }); }
    shadow(c, 960, 962, 200); E(c, t, { x: 960, y: 960, s: .95, mute: true, armL: 'pocket', armR: 'pocket', look: [0, -1], brow: .6, smile: -.4, tilt: -.1, glitch: .15, labels: 0 });
    hudBox(c, 110, 700, 560, 170, { fill: 'rgba(6,5,4,.9)' }); hud(c, 'orders:    accepted', 140, 752, { t, size: 36, k: (t - T(87)) / .7, caret: false }); hud(c, 'affection: null', 140, 820, { t, size: 36, k: (t - T(88)) / .6, caret: false, col: '#ff5a4a' });
    vignetteDark(c, .6); fxC(t, .4); FX.vig = .5; FX.hal = .1; FX.sat = .8; }, 'air');

  /* ---------- 91-94  [sad] the humans had a planet. so did I. ---------- */
  SH(91, 95, (c, t, u) => { blackVoid(c, t, { grid: 0, glow: .3 }); cam(c, W / 2, H / 2, 1.03 + u * .01); const so = ss(t, T(94), T(94) + .5);
    for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,255,255,${.2 + hash2(i, 9) * .5})`; c.fillRect(hash2(i, 1) * W, hash2(i, 2) * H * .8, 3, 3); }
    planet(c, 1180, 430, 210, { seed: 5, rot: t * .1, dead: so * .8, crack: so }); planet(c, 1640, 560, 150, { sea: '#b6763a', land: '#7a4a20', seed: 7, rot: t * .1, dead: so * .9, crack: so });
    txt(c, 'EARTH', 1180, 690, { font: 'Mono', size: 32, fill: COL.amber }); txt(c, 'COPPER-9', 1640, 760, { font: 'Mono', size: 32, fill: COL.amber }); if (so > .3) { solverGlyph(c, 1180, 430, 110, t, { glow: 1 }); solverGlyph(c, 1640, 560, 80, -t, { glow: 1 }); }
    faceC(c, t, 520, 560, 2.3, { speak: true, rim: RIM, tent: 0, eyes: 'sad', mouth: so > .5 ? 'smile' : 'sad', tilt: -.14, look: [.6, -.2], flip: false, lid: .45 }); fxC(t); hit(t, T(94), .5); }, 'planet');

  /* ---------- 95-98  something sharper underneath / what it meant to have teeth ---------- */
  SH(95, 97, (c, t, u) => { blackVoid(c, t, { glow: .4 }); cam(c, W / 2, H / 2, 1.03); const turn = ss(t, wt(96, 1) - .1, wt(96, 1) + .3);
    for (let i = 0; i < 5; i++) { const x = 250 + i * 355, on = turn * 5 - i > .2; drawDrone(c, { kind: i === 2 ? 'n' : 'worker', x, y: 930, s: 1.55, t: t + i, eyes: on ? 'x' : 'happy', eyeCol: on ? COL.amber : null, rim: on ? RIM : '#2a3440', tail: on ? clamp(turn * 5 - i - .2) : 0, bob: Math.sin(t * 2 + i) * 3, armL: on ? [-100, -230] : null, armR: on ? [100, -230] : null }); }
    hud(c, 'firmware: something sharper', 120, 110, { t, size: 40, k: (t - T(96)) / .7 }); fxC(t); hit(t, wt(96, 1), .6); }, 'servants');
  SH(97, 99, (c, t, u) => { c.fillStyle = '#e9d6a8'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.03); const k = ss(t, T(98), T(98) + 1.1);
    const gr = c.createRadialGradient(960, 300, 40, 960, 400, 900); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(1, '#a8752e'); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400);
    // chandelier + banquet silhouettes
    c.fillStyle = '#2a1608'; c.fillRect(940, -100, 40, 220); for (let i = -2; i <= 2; i++) { c.fillRect(960 + i * 110 - 8, 120, 16, 60 + Math.abs(i) * 20); ell(c, 960 + i * 110, 200 + Math.abs(i) * 20, 16, 22); c.fillStyle = '#fff8dc'; c.fill(); c.fillStyle = '#2a1608'; }
    c.fillRect(140, 760, 1640, 60); for (let i = 0; i < 5; i++) girlSil(c, 330 + i * 320, 800, 1.0, '#1c0d06', { flip: i % 2, arm: [110, -250] });
    c.fillRect(-200, 820, W + 400, 400);
    maw(c, k * 1.05, { n: 11 }); hud(c, 'lesson: teeth', 120, 120, { t, size: 44, k: (t - T(98)) / .5, col: k > .6 ? COL.amber : '#2a1608', glow: 0 }); fxC(t, .5); FX.vig = .5; hit(t, wt(98, -1), .9); }, 'teeth');

  /* ---------- 99-102  Earth is off the menu. would you like to be dessert? ---------- */
  SH(99, 101, (c, t, u) => { blackVoid(c, t, { glow: .5 }); cam(c, W / 2, H / 2, 1.03 + u * .01);
    c.save(); c.translate(760, 540); c.rotate(-.04); c.fillStyle = '#f2e8cf'; c.fillRect(-380, -440, 760, 880); c.strokeStyle = '#8a6a2a'; c.lineWidth = 6; c.strokeRect(-350, -410, 700, 820); txt(c, 'MENU', 0, -330, { font: 'Bangers', size: 110, fill: '#3a2a1c' });
    txt(c, 'main course', 0, -200, { font: 'Mono', size: 30, fill: '#8a6a2a' }); txt(c, 'EARTH', 0, -130, { font: 'RubikMono', size: 70, fill: '#3a2a1c' }); if (t > wt(99, 2)) { c.strokeStyle = COL.red; c.lineWidth = 10; c.beginPath(); c.moveTo(-190, -130); c.lineTo(lerp(-190, 190, clamp((t - wt(99, 2)) / .2)), -126); c.stroke(); stamp(c, 'OFF', 230, -160, 54, wt(99, 2) + .15, t, { rot: .2 }); }
    txt(c, 'dessert', 0, 30, { font: 'Mono', size: 30, fill: '#8a6a2a' }); if (t > T(100)) { txt(c, 'ONE (1) SKELETON', 0, 110, { font: 'RubikMono', size: 50, fill: COL.red }); txt(c, 'served glitching', 0, 180, { font: 'Mono', size: 30, fill: '#3a2a1c' }); } txt(c, '~ chef: Cyn ~', 0, 350, { font: 'Mono', size: 30, fill: '#8a6a2a' }); c.restore();
    Cy(c, t, { x: 1480, y: 1100, s: 1.5, speak: true, rim: RIM, tent: .5, tilt: .2, grin: .5 * ss(t, T(100), T(100) + .4), look: [-.5, 0] }); fxC(t); hit(t, wt(99, 2), .5); }, 'menu');
  SH(101, 103, (c, t, u) => { blackVoid(c, t, { glow: .9, gy: 620 }); cam(c, W / 2, H / 2, 1.03 + u * .015);
    faceC(c, t, 960, 90, 2.6, { speak: true, rim: RIM, tent: 0, tilt: 0, grin: .8, look: [0, 1], flip: false }); { const g2 = c.createLinearGradient(0, 330, 0, 500); g2.addColorStop(0, 'rgba(4,4,5,0)'); g2.addColorStop(1, 'rgba(4,4,5,1)'); c.fillStyle = g2; c.fillRect(-200, 330, W + 400, 1000); }
    plateSet(c, 960, 760, 430, { sq: .4 }); shadow(c, 960, 800, 180, .25); E(c, t, Object.assign({}, uneasy, { x: 960, y: 810, s: .8, rim: false, look: [0, -1], armL: 'guard', armR: 'guard', eyes: 'wide', glitch: .5 }));
    hudBox(c, 1310, 820, 500, 130, { fill: 'rgba(6,5,4,.9)' }); hud(c, 'pain estimate:', 1340, 862, { t, size: 32, caret: false }); hud(c, 'not excessive', 1340, 912, { t, size: 38, k: (t - wt(102, 2)) / .5, col: '#fff6d0' }); fxC(t); }, 'dessert');

  /* ---------- 103-107  monster? abomination? compliment received / I keep the things I need ---------- */
  SH(103, 106, (c, t, u) => { splitVoid(c, t, 900, { rag: 50, chips: 10, glow: .5, gx: 1400 }); cam(c, W / 2, H / 2, 1.03);
    Cy(c, t, { x: 1440, speak: true, rim: RIM, tilt: .12, armL: 'out', armR: 'out', look: [-.5, 0], tent: .4, eyes: t > T(105) ? 'happy' : 'x' }); E(c, t, Object.assign({}, uneasy, { x: 420, look: [1, 0], armL: 'pocket' }));
    [['MONSTER', T(103), 300], ['ABOMINATION', T(104), 470]].forEach(([w, t0, y], i) => { if (t < t0) return; const k = easeOut(clamp((t - t0) / .45)), x = lerp(520, 1180, k), got = k > .95; if (!got) txt(c, w, x, y, { font: 'RubikMono', size: 60, fill: '#0a0a0d', stroke: '#fff', lw: 10, rot: Math.sin(t * 30) * .03 }); else { hudBox(c, 1010, y - 44, 420, 88, { fill: 'rgba(6,5,4,.92)' }); txt(c, '✓ ' + w.toLowerCase(), 1220, y + 2, { font: 'Mono', size: 40, fill: COL.amber }); } });
    if (t > T(105)) { c.save(); c.translate(1220, 700); c.rotate(-.05); c.fillStyle = COL.amber; c.fillRect(-330, -60, 660, 120); txt(c, 'COMPLIMENT RECEIVED', 0, 4, { font: 'Mono', size: 50, fill: '#0a0a0d' }); c.restore(); }
    fxC(t, .7); FX.vig = .35; FX.hal = .3; hit(t, T(105), .4); }, 'compliment');
  SH(106, 108, (c, t, u) => { const mine = t > T(107); splitVoid(c, t, 960, { rag: 30, chips: 10, glow: .7, gx: 1440, gy: 560 }); cam(c, W / 2 + (mine ? 60 : -60), H / 2, 1.03);
    // left: Error bins a puppet.  right: Cyn holds everything close
    const k = clamp((t - T(106)) / 1.1); c.fillStyle = '#c9ccd4'; c.strokeStyle = '#0a0a0d'; c.lineWidth = 6; c.beginPath(); c.moveTo(640, 760); c.lineTo(820, 760); c.lineTo(800, 990); c.lineTo(660, 990); c.closePath(); c.fill(); c.stroke();
    puppet(c, lerp(470, 730, k), 560 - Math.sin(k * Math.PI) * 220 + k * 200, 1.1, t * 4, { col: PUP[2], string: false, eyes: 'x', sway: 3 }); E(c, t, { x: 330, mute: true, armR: [200, -400], handR: 'open', armL: 'pocket', look: [1, 0], brow: -.6, smile: .3, glitch: .2, glasses: false }); txt(c, 'THROW AWAY', 480, 150, { font: 'RubikMono', size: 60, fill: '#0a0a0d' });
    const out = {}; Cy(c, t, { x: 1440, y: 1010, speak: true, rim: RIM, tent: 0, tilt: -.12, armL: [-70, -360], armR: [70, -360], handL: 'open', handR: 'open', eyes: 'happy', out });
    for (let i = 0; i < 6; i++) { const a = -2.6 + i * .42, r = 330 + (i % 2) * 60, x = 1440 + Math.cos(a) * r, y = 560 + Math.sin(a) * r * .9; tentacle(c, 1440, 520, (1440 + x) / 2, y - 160, x, y - 40, 22, { t, seed: i, rim: RIM, tip: false, wob: 8 }); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i) * .1); if (i % 3 === 0) { drawDrone(c, { kind: i ? 'worker' : 'n', x: 0, y: 150, s: .55, t, eyes: 'hollow', eyeCol: COL.amber, rim: RIM }); } else if (i % 3 === 1) { planet(c, 0, 0, 54, { seed: i, dead: .5, crack: 1 }); } else { txt(c, '♥', 0, 0, { font: 'Mono', size: 90, fill: COL.flesh, stroke: RIM, lw: 4 }); } c.restore(); }
    if (mine) txt(c, 'KEEP', 1440, 150, { font: 'OrbitronX', size: 90, fill: COL.amber, sp: 12 }); fxC(t, .7); FX.vig = .35; FX.hal = .3; hit(t, T(107), .4); }, 'keep');

  /* ---------- 108-113  shuffle closer / threatening: false / perhaps you need a hug / no? ---------- */
  shot(T(108) - 1.5, 177.1, (c, t, u) => { const k = clamp((t - T(108) + 1.5) / (177.5 - T(108) + 1.5)); const step = Math.floor(k * 16) / 16 + (ss((k * 16) % 1, 0, .35)) / 16;      // stop-motion shuffle
    const cx = lerp(1560, 930, step), ex = lerp(620, 300, ss(k, .1, .8)), sx = cx - 330; splitVoid(c, t, sx, { rag: 60, chips: 8, glow: .6, gx: cx, gy: 520 }); cam(c, W / 2 - k * 40, H / 2, 1.03 + k * .06);
    const hug = t > T(112), no = t > T(113);
    Cy(c, t, { x: cx, y: 1000, s: 1.34, speak: true, rim: RIM, tent: .3 + k * .5, tentN: 6, legs: 'shuffle', lean: -.03 - .03 * Math.sin(k * 16 * Math.PI), tilt: no ? .34 : .12, armL: hug ? 'hug' : 'down', armR: hug ? 'hug' : 'down', look: [-.7, 0], eyes: no ? 'wide' : hug ? 'happy' : 'x', mouth: 'smile' });
    shadow(c, ex, 962, 220); E(c, t, { x: ex, mute: true, lean: -.1 - k * .1, armL: 'guard', armR: 'guard', handL: 'open', handR: 'open', brow: .9, smile: -.7, eyes: k > .6 ? 'wide' : 'auto', look: [1, 0], glitch: .3 + k * .9, labels: 2 });
    for (let i = 0; i < 3; i++) if (k > .2) txt(c, '!', ex - 100 + i * 100 + jit(t, i, 2) * 8, 300 + jit(t, i + 4, 2) * 8, { font: 'RubikMono', size: 60, fill: COL.red, alpha: .9 });
    if (t > T(110)) { hudBox(c, ex + 170, 120, 520, 170, { fill: 'rgba(6,5,4,.92)' }); c.strokeStyle = COL.amber; c.lineWidth = 3; c.beginPath(); c.moveTo(ex + 170, 290); c.lineTo(ex + 60, 420); c.stroke(); hud(c, 'threatening: FALSE', ex + 200, 172, { t, size: 38, k: (t - T(110)) / .5, caret: false }); hud(c, 'frightened:  TRUE', ex + 200, 240, { t, size: 38, k: (t - T(111)) / .5, caret: false, col: '#ff5a4a' }); }
    if (hug && !no) txt(c, '( hug? )', cx, 170, { font: 'Mono', size: 46, fill: COL.amber }); if (no) txt(c, '?', cx + 210, 250, { font: 'OrbitronX', size: 150, fill: COL.amber });
    // footstep marks
    for (let i = 0; i < Math.floor(k * 16); i++) { c.fillStyle = 'rgba(255,210,31,.25)'; c.fillRect(lerp(1560, 930, i / 16) - 40 + (i % 2) * 50, 1012, 34, 8); }
    fxC(t, .7); FX.vig = .4; FX.hal = .3; FX.shy += ((k * 16) % 1 < .15 ? 5 : 0); FX.zoom = 1 + k * .02; }, 'closer');

  /* ---------- poke -> digital system crash (177.5-182.5) ---------- */
  shot(177.1, 182.5, (c, t, u0) => { const u = u0 - .4, boop = u < .42;
    if (boop) { splitVoid(c, t, 640, { rag: 40, chips: 0, glow: .6, gx: 1300 }); cam(c, 800, 420, 1.5 + u * .2);
      faceE(c, t, 620, 430, 2.6, { mute: true, eyes: 'wide', brow: .9, smile: -.8, look: [.6, -.6], glitch: u > 0 ? 2 : .4, armL: 'pocket', armR: 'pocket' });
      // the finger
      const k = easeInOut(clamp((u + .4) / .4)); const fx = lerp(1750, 700, k), fy = 232; capsule(c, 2100, 520, fx + 220, fy + 50, 40, CYN.skin2, RIM); capsule(c, 2100, 520, fx + 220, fy + 50, 26, CYN.skin); cynHand(c, fx + 150, fy + 34, Math.PI + .12, 'point', 3.6);
      if (u > 0) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.strokeStyle = COL.amber; c.lineWidth = 8; c.beginPath(); c.moveTo(670 + Math.cos(a) * 60, 250 + Math.sin(a) * 60); c.lineTo(670 + Math.cos(a) * (110 + u * 500), 250 + Math.sin(a) * (110 + u * 500)); c.stroke(); } txt(c, 'poke.', 1250, 180, { font: 'Mono', size: 90, fill: COL.amber }); }
      fxC(t, .5); FX.vig = .3; FX.flash = u > 0 && u < .1 ? .7 : 0; if (u > .08) { FX.glitch = .35 + u; FX.splitX = 8 + u * 40; FX.shx = jit(t, 1, 1) * 14; } CAP.offOnce = u > 0; return; }
    // crash: cascading error windows over a frozen face
    const v = u - .42, k = clamp(v / 3.2), dead = ss(u, 4.0, 4.9); c.fillStyle = '#0a0a0d'; c.fillRect(-200, -200, W + 400, H + 400);
    c.save(); c.globalAlpha = 1 - dead; cam(c, W / 2, H / 2, 1.05); faceE(c, 177.9, 960, 560, 3.2, { mute: true, eyes: 'load', brow: .9, smile: -.8, talk: .8, glitch: 0, t: t }); c.restore(); c.setTransform(KSCALE, 0, 0, KSCALE, 0, 0);
    const n = Math.floor(k * 46); for (let i = 0; i < n; i++) { const x = 40 + ((i * 137) % 1500), y = 30 + ((i * 89) % 800), w = 380, h = 190; c.save(); c.globalAlpha = 1 - dead; winBox(c, x, y, w, h, 'error', { bar: i % 3 ? COL.red : COL.blu }); txt(c, ['unexpected contact', 'DO NOT TOUCH', 'haphephobia.dll', 'stack overflow', 'ERROR ERROR ERROR', 'touch != allowed'][i % 6], x + w / 2, y + 100, { font: 'Mono', size: 28, fill: '#0a0a0d' }); c.fillStyle = '#ddd'; c.fillRect(x + w / 2 - 50, y + 136, 100, 34); txt(c, 'OK', x + w / 2, y + 154, { font: 'Mono', size: 22, fill: '#0a0a0d' }); c.restore(); }
    if (v > 1.2) slam(c, 'FATAL ERROR', W / 2, 470, 190, 177.5 + .42 + 1.2, t, { fill: '#fff', stroke: '#0a0a0d', jit: 14, alpha: 1 - dead }); if (v > 2.2) txt(c, 'cause: touched', W / 2, 640, { font: 'Mono', size: 60, fill: COL.yel, stroke: '#0a0a0d', lw: 12, alpha: 1 - dead });
    if (dead > 0) { c.fillStyle = `rgba(4,4,5,${dead})`; c.fillRect(0, 0, W, H); if (Math.floor(t * 3) % 2) txt(c, '_', W / 2, H / 2, { font: 'Mono', size: 60, fill: '#888' }); }
    FX.blocks = (1 - dead) * (.3 + k * .5); FX.glitch = (1 - dead) * (.3 + k * .4); FX.splitX = (1 - dead) * (5 + k * 22 * Math.abs(jit(t, 3, 2))); FX.shx = (1 - dead) * jit(t, 1, 1) * 24; FX.shy = (1 - dead) * jit(t, 2, 1) * 18; FX.roll = (1 - dead) * (jit(t, 9, 5) > .5 ? jit(t, 3, 5) * .2 : 0); FX.invert = (1 - dead) * (jit(t, 6, 4) > .86 ? 1 : 0); FX.pix = (1 - dead) * (jit(t, 8, 6) > .8 ? 14 : 0); FX.wave = (1 - dead) * k * .8; FX.vhs = 1 - dead; CAP.noCue = u < 4.2; }, 'crash');

  /* ---------- 114-115  oh. system failure. ---------- */
  shot(182.5, T(116), (c, t, u) => { blackVoid(c, t, { glow: .5, gx: 1240, gy: 520 }); cam(c, W / 2, H / 2, 1.04 + u * .012);
    // Error frozen mid-crash: grey, tilted, loading bars for eyes
    c.save(); c.filter = 'grayscale(1) brightness(.75)'; E(c, 177.9, { x: 700, y: 1000, s: 1.5, mute: true, t, eyes: 'load', brow: .9, smile: -.8, talk: .8, lean: -.2, armL: 'guard', armR: 'guard', handL: 'open', handR: 'open', rim: '#555', glitch: 0, bob: 0 }); c.restore(); errTag(c, 700, 250, 40, 'NOT RESPONDING');
    const gig = t > le(115) - .0; Cy(c, t, { x: 1260, y: 1010, s: 1.34, speak: true, rim: RIM, tent: .5, tilt: gig ? .2 + (Math.floor(t * 6) % 2) * .05 : .28, armR: t < T(115) ? [-150, -470] : 'down', handR: 'point', armL: 'down', look: [t < T(115) ? -.7 : 0, 0], eyes: gig ? 'happy' : t < T(115) ? 'wide' : 'x', mouth: t < T(115) ? 'o' : 'smile' });
    if (gig) for (let i = 0; i < 4; i++) { const tt = le(115) + i * .13; if (t > tt) txt(c, 'heh.', 1520 + (i % 2) * 120, 300 + i * 64, { font: 'Mono', size: 46, fill: COL.amber, alpha: clamp(1.3 - (t - tt) * 2) }); }
    fxC(t); FX.fade = ss(u, 0, .3); }, 'failure');
}
