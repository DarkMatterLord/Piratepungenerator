'use strict';
/* ROUND 4 — Cyn, calm then eldritch (lines 193-271).  The black takes the frame; the Anti-Void shrinks to an island, a plate, a doorway. */
function shotsD() {
  const RIM = '#6b4d1a', GHOSTS = [428.96, 430.24, 431.44];
  const tired = { mute: true, brow: .8, smile: -.5, glitch: .5, labels: 1, armL: 'down', armR: 'down', handL: 'open', handR: 'open' };
  // what is left of the Anti-Void: a ragged white island in the black
  const isle = (c, t, cx, cy, rx, ry, o = {}) => { blackVoid(c, t, Object.assign({ glow: .4, gx: cx, gy: cy, gr: rx * 1.7 }, o)); c.save(); c.save(); c.translate(cx, cy); c.scale(rx, ry); blobPath(c, 0, 0, 1, 5, .1, 18, t * .8); c.restore(); c.clip(); antiVoid(c, t, { chips: 12, hz: cy + ry * .45 }); c.restore(); };
  const orb = (c, x, y, r, i, t, a = 1) => { c.save(); c.globalAlpha *= a; const cols = ['#3d73dc', '#d81f2d', '#39d353', '#f7c81c', '#8a3fe0', '#ff8a2a', '#19d7e8', '#ff4fb0']; const gr = c.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, cols[i % 8]); gr.addColorStop(1, 'rgba(0,0,0,.6)'); ell(c, x, y, r, r); c.fillStyle = gr; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); c.restore(); };
  const swapPap = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#f2efe6'; c.fillRect(-36, -150, 22, 120); c.fillRect(14, -150, 22, 120); c.fillStyle = '#c0453a'; rrect(c, -62, -36, 60, 36, 14); c.fill(); rrect(c, 2, -36, 60, 36, 14); c.fill();
    c.fillStyle = '#8a7a52'; rrect(c, -62, -290, 124, 150, 16); c.fill(); c.strokeStyle = '#5c5136'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(0, -250); c.lineTo(0, -140); c.stroke();
    c.strokeStyle = '#d9721a'; c.lineWidth = 50; c.beginPath(); c.moveTo(-82, -480); c.lineTo(-110, -330); c.lineTo(-60, -290); c.moveTo(82, -480); c.lineTo(110, -330); c.lineTo(60, -290); c.stroke();
    c.fillStyle = '#f08a24'; rrect(c, -92, -520, 184, 260, 44); c.fill(); c.strokeStyle = '#b85c10'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#d9721a'; rrect(c, -62, -340, 124, 60, 18); c.fill();
    c.fillStyle = '#d9721a'; c.beginPath(); c.ellipse(0, -520, 86, 44, 0, 0, TAU); c.fill(); c.strokeStyle = '#f2efe6'; c.lineWidth = 5; c.beginPath(); c.moveTo(-22, -500); c.lineTo(-26, -430); c.moveTo(22, -500); c.lineTo(26, -430); c.stroke();
    c.fillStyle = '#f6f6f2'; c.strokeStyle = '#0d0d10'; c.lineWidth = 5; c.beginPath(); c.moveTo(-52, -640); c.quadraticCurveTo(-58, -716, 0, -720); c.quadraticCurveTo(58, -716, 52, -640); c.lineTo(46, -590); c.quadraticCurveTo(44, -548, 0, -544); c.quadraticCurveTo(-44, -548, -46, -590); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#0d0d10'; c.beginPath(); c.ellipse(-22, -654, 14, 18, .15, 0, TAU); c.fill(); c.beginPath(); c.ellipse(22, -654, 14, 18, -.15, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-6, -618); c.lineTo(0, -632); c.lineTo(6, -618); c.closePath(); c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(-34, -592); c.quadraticCurveTo(0, -580, 34, -592); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 12, -596); c.lineTo(i * 12, -580); c.stroke(); }
    c.strokeStyle = '#f6f6f2'; c.lineWidth = 5; c.beginPath(); c.moveTo(26, -584); c.lineTo(66, -570); c.stroke(); c.fillStyle = '#ff6fae'; c.beginPath(); c.arc(74, -568, 12, 0, TAU); c.fill(); c.restore(); };
  const bigWord = (c, s, t0, t, y = 300, size = 190) => { if (t < t0) return; const k = clamp((t - t0) / .14), sc = lerp(1.5, 1, easeOut(k)); c.save(); c.translate(W / 2, y); c.scale(sc, sc); c.globalAlpha = clamp(k * 3); txt(c, s, 10 * Math.sin(t * 9), 8, { font: 'OrbitronX', size, fill: 'rgba(216,31,45,.85)', sp: 10 }); txt(c, s, -8 * Math.sin(t * 7), -6, { font: 'OrbitronX', size, fill: 'rgba(255,154,0,.7)', sp: 10 }); c.shadowColor = COL.amber; c.shadowBlur = 40; txt(c, s, 0, 0, { font: 'OrbitronX', size, fill: '#fff6d0', sp: 10 }); c.restore(); };
  const fxS = (t, k = 1) => { fxC(t); FX.ca = .003 + k * .003; FX.splitY = Math.sin(t * 5) * 3 * k; FX.wave = .25 * k; FX.vig = .6; FX.hal = .6; };

  /* ---------- 193-195  how very loud you've grown / for someone who likes to be alone ---------- */
  SH(193, 194, (c, t, u) => { blackVoid(c, t, { glow: .6, gx: 1300, gy: 500 }); cam(c, W / 2, H / 2, 1.03 + u * .012);
    for (let i = 0; i < 14; i++) { const x = 500 + hash2(i, 1) * 1300, y = 300 + hash2(i, 2) * 600 - u * 30, r = 180 + hash2(i, 4) * 200; const gr = c.createRadialGradient(x, y, 10, x, y, r); gr.addColorStop(0, `rgba(90,90,100,${.35 * (1 - clamp(u / 2.2))})`); gr.addColorStop(1, 'rgba(90,90,100,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
    Cy(c, t, { x: lerp(1500, 1380, clamp(u / 2.4)), y: 1010, s: 1.36, speak: true, rim: RIM, tent: .6, tentN: 6, tilt: .18, look: [-.6, 0], legs: u < 2 ? 'shuffle' : 'stand', armR: 'chin' });
    E(c, t, Object.assign({}, tired, { x: 440, y: 990, s: 1.35, rim: true, lean: .14, look: [.7, .5], bob: Math.sin(t * 8) * 7, headY: 24 }));
    // volume slider
    const v = lerp(1, .18, ss(u, .2, 1.8)); hudBox(c, 700, 120, 520, 120, { fill: 'rgba(6,5,4,.9)' }); hud(c, 'VOLUME', 730, 160, { t, size: 30, caret: false }); c.fillStyle = '#3a2d10'; c.fillRect(730, 196, 460, 14); c.fillStyle = COL.amber; c.fillRect(730, 196, 460 * v, 14); ell(c, 730 + 460 * v, 203, 16, 16); c.fill(); txt(c, Math.round(v * 100) + '%', 1150, 160, { font: 'Mono', size: 30, fill: COL.amber });
    fxC(t); FX.fade = ss(u, 0, .4); CAP.noCue = u > .6; }, 'loud');
  SH(194, 196, (c, t, u) => { const k = clamp(u / 7); isle(c, t, 960, 600, lerp(520, 330, k), lerp(330, 210, k)); cam(c, W / 2, H / 2 + 30, lerp(1.25, 1.0, easeOut(k)));
    shadow(c, 960, 700, 150); E(c, t, Object.assign({}, tired, { x: 960, y: 700, s: .7, look: [0, .4], lean: .06, labels: 0, glitch: .25 }));
    faceC(c, t, 1640, 250, 1.35, { speak: true, rim: RIM, tent: 0, tilt: -.24, look: [-.8, .6] }); for (let i = 0; i < 3; i++) { ell(c, 960, 600, lerp(520, 330, k) + 110 + i * 150, lerp(330, 210, k) + 80 + i * 110); c.strokeStyle = `rgba(255,210,31,${.12 - i * .03})`; c.lineWidth = 2; c.stroke(); }
    hud(c, 'occupants: 1', 140, 150, { t, size: 40, k: (t - T(195)) / .6 }); hud(c, 'status: alone (as requested)', 140, 210, { t, size: 40, k: (t - wt(195, 3)) / .8 }); fxC(t); }, 'alone');

  /* ---------- 196-199  you could make it all disappear, yet you refrain / the little noises ---------- */
  SH(196, 200, (c, t, u) => { isle(c, t, 800, 620, 760, 420); cam(c, W / 2 - 60, H / 2, 1.03 + u * .006); const noises = t > T(198);
    // universes hanging on his strings; his hand over the last cut
    for (let i = 0; i < 11; i++) { const x = 300 + i * 105 + Math.sin(t * 1.2 + i) * 8, y = 330 + (i % 3) * 90 + Math.sin(t * 1.5 + i * 2) * 10; stringLine(c, x, y - 40, x + 10, -80, t, { seed: i, w: 2.5 }); orb(c, x, y, 40 + (i % 3) * 8, i, t);
      if (noises) { const tt = T(198) + i * .34; if (t > tt) txt(c, ['heh', 'nyeh!', '♪', 'hi!', '…', 'mweh', '♪♪', 'howdy'][i % 8], x + 34, y - 64 - (t - tt) * 14, { font: 'Comic', size: 46, fill: '#0a0a0d', stroke: '#fff', lw: 8, alpha: clamp(1.6 - (t - tt) * .6) }); } }
    shadow(c, 800, 962, 240); E(c, t, Object.assign({}, tired, { x: 800, y: 960, s: 1.3, armR: [150, -470 + Math.sin(t * 2) * 14], handR: 'claw', armL: 'pocket', look: [.3, -.8], brow: noises ? .9 : .5, smile: noises ? .1 : -.4, tilt: noises ? .1 : 0, glitch: .3 }));
    c.save(); c.translate(1190, 300); c.fillStyle = COL.red; rrect(c, -150, -56, 300, 112, 20); c.fill(); c.strokeStyle = '#0a0a0d'; c.lineWidth = 6; c.stroke(); txt(c, 'DELETE ALL', 0, 4, { font: 'RubikMono', size: 34, fill: '#fff' }); c.restore(); if (t > T(197)) stamp(c, 'NOT PRESSED', 1240, 452, 46, T(197) + .3, t, { col: '#0a0a0d', bg: '#f4f4f6', rot: -.06, alpha: 1 });
    faceC(c, t, 1700, 760, 1.5, { speak: true, rim: RIM, tent: 0, tilt: .22, look: [-.8, -.2] }); fxC(t, .8); FX.hal = .35; }, 'refrain');

  /* ---------- 200-203  you mentioned my big brother / your little kidnapping operation ---------- */
  SH(200, 204, (c, t, u) => { blackVoid(c, t, { glow: .6, gx: 1100, gy: 520 }); cam(c, W / 2, H / 2, 1.03 + u * .008); const file = ss(t, T(202), T(202) + .6);
    Cy(c, t, { x: 520, y: 1030, s: 1.4, speak: true, rim: RIM, tent: .5, tilt: -.16, look: [.6, 0], armR: file > .2 ? 'out' : 'chin', flip: false });
    if (file < 1) { c.save(); c.globalAlpha = (1 - file) * ss(u, .3, .8); hudBox(c, 900, 200, 520, 520, { fill: 'rgba(6,5,4,.9)' }); c.save(); c.beginPath(); c.rect(900, 200, 520, 520); c.clip(); drawDrone(c, { kind: 'n', x: 1160, y: 800, s: 1.7, t, eyes: 'happy', rim: '#3a3a44', tail: 1 }); c.restore(); hud(c, 'big_brother.png', 920, 760, { t, size: 36, caret: false }); hud(c, 'observation: lovely', 920, 810, { t, size: 36, k: (t - T(201)) / .7 }); c.restore(); }
    if (file > 0) { c.save(); c.translate(lerp(2400, 1260, easeOut(file)), 520); c.rotate(.04); c.fillStyle = '#c9a25a'; rrect(c, -400, -360, 800, 720, 14); c.fill(); c.fillStyle = '#b08a44'; rrect(c, -400, -400, 300, 70, 14); c.fill(); txt(c, 'CASE FILE', -250, -362, { font: 'Mono', size: 34, fill: '#3a2a1c' });
      c.fillStyle = '#f2e8cf'; c.fillRect(-350, -300, 700, 620); txt(c, 'SUBJECT: UNDERSWAP SANS', -320, -250, { font: 'Mono', size: 36, fill: '#3a2a1c', align: 'left' }); txt(c, 'alias: "Blueberry"', -320, -200, { font: 'Mono', size: 30, fill: '#3a2a1c', align: 'left' }); txt(c, 'taken by: ERROR', -320, 250, { font: 'Mono', size: 34, fill: COL.red, align: 'left' });
      c.save(); c.translate(120, 10); c.rotate(-.05); c.fillStyle = '#bfe9ff'; c.fillRect(-170, -190, 340, 380); c.strokeStyle = '#fff'; c.lineWidth = 14; c.strokeRect(-170, -190, 340, 380); c.beginPath(); c.rect(-170, -190, 340, 380); c.clip(); drawSans(c, { skin: 'berry', x: 0, y: 460, s: 1.25, t, armL: 'cheer', armR: 'hip', talk: .2, scarfL: 90 }); c.restore();
      stamp(c, 'KIDNAPPED', -120, 80, 70, wt(203, 2), t, { rot: -.2 }); c.restore(); }
    E(c, t, Object.assign({}, tired, { x: 1760, y: 1140, s: 1.2, rim: true, look: [-1, -.2], eyes: t > wt(203, 2) ? 'wide' : 'auto', armL: 'guard', armR: 'guard', flip: false })); fxC(t); hit(t, wt(203, 2), .5); }, 'case-file');

  /* ---------- 204-207  Designation Eleven / made him fight his brother with a twitch of your strings ---------- */
  const swapBG = (c, t) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8fd2ff'); gr.addColorStop(1, '#e4f6ff'); c.fillStyle = gr; c.fillRect(-300, -300, W + 600, H + 600); for (let i = 0; i < 22; i++) { c.save(); c.translate(hash2(i, 3) * W, hash2(i, 4) * 700); c.rotate(t * .4 + i); starPath(c, 0, 0, 12 + hash2(i, 5) * 18, 4, .3); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); c.restore(); } c.fillStyle = '#f7fbff'; c.fillRect(-300, 900, W + 600, 400); };
  SH(204, 206, (c, t, u) => { swapBG(c, t); cam(c, W / 2, H / 2, 1.04 + u * .008); shadow(c, 760, 1002, 260, .18);
    drawSans(c, { skin: 'berry', x: 760, y: 1000, s: 1.75, t, armL: 'cheer', armR: [150, -420 + Math.sin(t * 5) * 30], handR: 'open', talk: .3 + .3 * Math.sin(t * 6), bob: Math.sin(t * 4) * 5, tilt: Math.sin(t * 2) * .06, scarfL: 180 });
    hudBox(c, 1150, 240, 620, 260, { fill: 'rgba(6,5,4,.88)' }); hud(c, 'DESIGNATION 11', 1180, 300, { t, size: 50, k: u / .7, caret: false }); hud(c, 'cute:      TRUE', 1180, 380, { t, size: 36, k: (t - T(205)) / .6, caret: false }); hud(c, 'trusting:  TRUE', 1180, 440, { t, size: 36, k: (t - wt(205, 3)) / .6, caret: false }); for (let i = 0; i < 5; i++) txt(c, '★', 1220 + i * 110, 620 + Math.sin(t * 3 + i) * 12, { font: 'Mono', size: 60, fill: '#2f9bf0' });
    fxC(t, .3); FX.vig = .3; FX.hal = .2; FX.scan = .12; }, 'eleven');
  SH(206, 208, (c, t, u) => { swapBG(c, t); c.fillStyle = 'rgba(30,20,60,.42)'; c.fillRect(-300, -300, W + 600, H + 600); cam(c, W / 2, H / 2, 1.03 + u * .01); const tw = Math.sin(t * 18) * (t > T(207) ? 1 : .25);
    swapPap(c, 1420, 1010, 1.22); const out = {}; drawSans(c, { skin: 'berry', x: 760, y: 1000, s: 1.5, t, armL: [-150, -480 + tw * 26], armR: [190 + tw * 30, -400], handL: 'fist', handR: 'fist', brow: 1, smile: -.6, talk: .3, look: [.8, 0], tilt: tw * .05, lean: .08, out, scarfL: 150 });
    // the hand above, strings down to wrists, ankles and skull
    capsule(c, 420, -200, 640, 60, 150, '#000'); capsule(c, 420, -200, 640, 60, 136, '#16161b'); sansHand(c, SKINS.error, 660, 100 + tw * 14, Math.PI / 2 - .2 + tw * .12, 'claw', 3.0);
    for (const p of [out.handL, out.handR, out.head, [700, 960], [820, 960]]) stringLine(c, 680 + (p[0] - 760) * .25, 190 + tw * 10, p[0], p[1], t, { w: 4, vib: 4 + Math.abs(tw) * 6 });
    txt(c, 'brother...?', 1420, 70, { font: 'Comic', size: 54, fill: '#fff', alpha: .95 }); if (t > T(207)) txt(c, '* twitch *', 1010, 110, { font: 'Mono', size: 44, fill: COL.str }); fxC(t, .4); FX.vig = .45; FX.hal = .25; FX.shx = t > T(207) ? tw * 4 : 0; }, 'fight-brother');

  /* ---------- 208-211  he offered you forgiveness / you even shared your chocolate ---------- */
  SH(208, 210, (c, t, u) => { antiVoid(c, t, { chips: 10 }); cam(c, W / 2, H / 2, 1.04 + u * .008); shadow(c, 720, 1002, 260); shadow(c, 1320, 962, 240);
    drawSans(c, { skin: 'berry', x: 720, y: 1000, s: 1.6, t, armR: [200, -330 + Math.sin(t * 2) * 6], handR: 'open', armL: 'hip', talk: .2, look: [.8, 0], bob: Math.sin(t * 3) * 4, scarfL: 150 });
    E(c, t, Object.assign({}, tired, { x: 1320, y: 980, s: 1.32, flip: true, lean: -.1, look: [1, .2], armL: 'pocket', armR: 'pocket', brow: .4, smile: -.2, glitch: .4, labels: 0 }));
    for (let i = 0; i < 4; i++) txt(c, '♥', 900 + i * 40, 500 - ((t * 60 + i * 50) % 220), { font: 'Mono', size: 44, fill: '#2f9bf0', alpha: .7 }); hud(c, 'offer: forgiveness', 1180, 110, { t, size: 40, col: '#0a0a0d', glow: 0, k: u / .7 }); hud(c, 'cost: nothing', 1180, 170, { t, size: 40, col: '#0a0a0d', glow: 0, k: (t - T(209)) / .7 }); fxC(t, .3); FX.vig = .3; FX.hal = .15; }, 'forgive');
  SH(210, 212, (c, t, u) => { antiVoid(c, t, { chips: 10 }); cam(c, W / 2, H / 2, 1.05 + u * .008); shadow(c, 760, 962, 240); shadow(c, 1180, 962, 240);
    drawSans(c, { skin: 'berry', x: 760, y: 960, s: 1.35, t, legs: 'sit', armR: [150, -300], handR: 'fist', armL: 'hip', talk: Math.abs(Math.sin(t * 6)) * .5, look: [.6, 0], scarfL: 120 });
    E(c, t, { x: 1180, y: 960, s: 1.35, mute: true, flip: true, legs: 'sit', armL: [150, -300], handL: 'fist', armR: 'pocket', look: [.8, 0], smile: .8, brow: .2, glitch: .15, labels: 0, talk: Math.abs(Math.sin(t * 5 + 1)) * .4 });
    chocolate(c, 970, 660 + Math.sin(t * 3) * 5, .9, .15, .6); const q = t > T(211); hudBox(c, 1300, 150, 500, 150, { fill: 'rgba(6,5,4,.9)' }); hud(c, 'having fun:', 1330, 196, { t, size: 36, caret: false }); hud(c, q ? 'TRUE ?' : '...', 1330, 256, { t, size: 44, col: '#fff6d0' });
    faceC(c, t, 1800, 860, 1.2, { speak: true, rim: RIM, tent: 0, tilt: -.25, look: [-.9, -.1] }); fxC(t, .3); FX.vig = .3; FX.hal = .15; }, 'chocolate');

  /* ---------- 212-215  left him in the whiteness / watched the stars / his face resembled ours ---------- */
  SH(212, 213, (c, t, u) => { antiVoid(c, t, { chips: 0 }); cam(c, W / 2, H / 2, lerp(1.5, 1.0, easeOut(u / 2.4))); shadow(c, 960, 702, 90, .15);
    drawSans(c, { skin: 'berry', x: 960, y: 700, s: .5, t, armR: [140, -470 + Math.sin(t * 7) * 30], handR: 'open', armL: 'down', smile: .6, brow: .4, look: [.5, 0], scarfL: 100 });
    hud(c, 'time alone: ' + String(Math.floor(u * u * 90)).padStart(4, '0') + ' days', 640, 840, { t, size: 46, col: '#0a0a0d', glow: 0, caret: false }); fxC(t, .3); FX.vig = .45; FX.hal = .1; FX.sat = 1 - u * .2; }, 'left');
  SH(213, 214, (c, t, u) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#060818'); gr.addColorStop(1, '#1a1f4a'); c.fillStyle = gr; c.fillRect(-300, -300, W + 600, H + 600); cam(c, W / 2, H / 2, 1.03 + u * .01);
    for (let i = 0; i < 160; i++) { const tw = .5 + .5 * Math.sin(t * 3 + i); c.fillStyle = `rgba(255,255,255,${.3 + hash2(i, 9) * .6 * tw})`; const r = 2 + hash2(i, 5) * 4; c.fillRect(hash2(i, 1) * W, hash2(i, 2) * 760, r, r); } const sx = ((t * 500) % 2600) - 300; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(sx, 200); c.lineTo(sx - 160, 150); c.stroke();
    c.fillStyle = '#05060f'; c.beginPath(); c.moveTo(-300, 1300); c.lineTo(-300, 860); c.lineTo(900, 820); c.lineTo(1160, 900); c.lineTo(1220, 1300); c.closePath(); c.fill();
    E(c, t, { x: 760, y: 850, s: 1.0, mute: true, rim: true, legs: 'sit', armL: 'pocket', armR: 'pocket', look: [.4, -1], smile: .7, glitch: .15, labels: 0, tilt: -.1 }); txt(c, 'OUTERTALE', 1560, 800, { font: 'Mono', size: 34, fill: '#8fa0e0' }); fxC(t, .5); FX.hal = .6; }, 'stars');
  SH(214, 216, (c, t, u) => { antiVoid(c, t, { tone: .92, chips: 30 }); const k = ss(t, T(215) - .2, T(215) + 1.4), f = Math.floor(frameOf(t) / 2); cam(c, W / 2, H / 2 - 40, 1.05 + u * .03);
    const flick = k > 0 && k < 1 ? hash2(f, 7) < k : k >= 1; shadow(c, 960, 1082, 300);
    drawSans(c, { skin: flick ? 'berror' : 'berry', x: 960 + (k > 0 && k < 1 ? jit(t, 3, 1) * 14 : 0), y: 1080, s: 2.0, t, armL: 'down', armR: 'down', handL: 'open', handR: 'open', smile: flick ? 1 : .1, brow: flick ? 0 : .8, look: [0, 0], tilt: flick ? .08 : 0, scarfL: 150 });
    if (k > 0) errGlitch(c, 960, 600, 700, 900, t, 2.4 * (1 - Math.abs(k - .5) * 1.2), k < 1 ? 3 : 1); if (k >= 1) { hud(c, 'resemblance: ours', 1280, 260, { t, size: 44, col: '#0a0a0d', glow: 0 }); cynGlyph(c, 'x', 1300, 360, 30, 0, '#b8860b'); cynGlyph(c, 'x', 1380, 360, 30, 0, '#b8860b'); }
    fxC(t, .3); FX.vig = .35; FX.hal = .25; FX.blocks = k > 0 && k < 1 ? .9 : 0; FX.glitch = k > 0 && k < 1 ? .8 : 0; FX.splitX = k > 0 && k < 1 ? 14 : 2; hit(t, T(215), .6); }, 'blueberror');

  /* ---------- 216-219  turned him into something you couldn't stand / he wanted to take your hand ---------- */
  SH(216, 218, (c, t, u) => { antiVoid(c, t, { tone: .92, chips: 30 }); cam(c, W / 2, H / 2, 1.03 + u * .008); shadow(c, 620, 1002, 260); shadow(c, 1400, 962, 240);
    drawSans(c, { skin: 'berror', x: 620, y: 1000, s: 1.6, t, armR: 'reach', armL: 'down', handL: 'open', smile: 1, look: [.8, 0], glitch: .8, labels: 2, bob: Math.sin(t * 3) * 4, scarfL: 150 });
    E(c, t, Object.assign({}, tired, { x: 1400, y: 960, s: 1.45, flip: true, lean: -.14, armL: 'guard', armR: 'guard', look: [1, 0], brow: -.3, smile: -.7, glitch: .6 }));
    label(c, 'ANOMALY (made by: you)', 760, 180, 640, 330, T(216) + .6, t, { size: 40 }); stamp(c, "CAN'T STAND", 1400, 220, 64, wt(217, -1), t, { rot: .06 }); fxC(t, .3); FX.vig = .35; FX.hal = .2; }, 'something');
  SH(218, 220, (c, t, u) => { antiVoid(c, t, { tone: .95, chips: 6 }); const k = clamp(u / 4.8); cam(c, W / 2, H / 2, 1.04 + k * .06);
    // two hands that never meet
    const gapX = lerp(240, 90, ss(k, 0, .6)) + ss(k, .6, 1) * 130; const lx = 960 - gapX, rx = 960 + gapX + 60;
    { const ac = c.createLinearGradient(-200, 0, lx, 0); ac.addColorStop(0, '#2350d8'); ac.addColorStop(.6, '#8a3fe0'); ac.addColorStop(1, '#f2e9ff'); capsule(c, -200, 640, lx - 150, 560, 74, '#000'); capsule(c, -200, 640, lx - 150, 560, 62, ac); capsule(c, lx - 260, 578, lx - 100, 552, 104, '#000'); capsule(c, lx - 260, 578, lx - 100, 552, 94, '#141418'); sansHand(c, SKINS.berror, lx - 60, 548, -.05, 'open', 3.4); }
    { const rr = jit(t, 2, 2) * 6 * ss(k, .5, 1); capsule(c, W + 200, 500, rx + 190, 540 + rr, 150, '#000'); capsule(c, W + 200, 500, rx + 190, 540 + rr, 136, '#16161b'); sansHand(c, SKINS.error, rx + 60, 548 + rr, Math.PI + .1, ss(k, .6, 1) > .5 ? 'fist' : 'open', 3.4); if (k > .5) errGlitch(c, rx + 120, 548, 400, 300, t, 1.6, 1); }
    c.strokeStyle = COL.red; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(lx + 70, 700); c.lineTo(rx - 60, 700); c.stroke(); c.setLineDash([]); txt(c, 'never closed', 960 + 30, 752, { font: 'Mono', size: 46, fill: COL.red });
    hud(c, 'request: hold hand', 180, 200, { t, size: 40, col: '#0a0a0d', glow: 0, k: u / .8 }); hud(c, 'response: recoil', 1150, 200, { t, size: 40, col: COL.red, glow: 0, k: (t - T(219)) / .8 }); fxC(t, .3); FX.vig = .4; FX.hal = .15; }, 'hand');

  /* ---------- 220-225  I erase a memory / your friend remembered and forgave you / you couldn't stay / embarrassing ---------- */
  SH(220, 222, (c, t, u) => { blackVoid(c, t, { glow: .6 }); cam(c, W / 2, H / 2, 1.03 + u * .008); const k = clamp((t - T(221)) / 1.6);
    Cy(c, t, { x: 420, y: 1030, s: 1.35, speak: true, rim: RIM, tent: .5, tilt: .1, look: [.6, 0], armR: 'out', flip: false });
    winBox(c, 780, 180, 900, 560, 'memories\\', { bar: '#3a3a44', bg: '#141418' }); const fx = lerp(980, 1480, easeInOut(k)), fy = lerp(380, 560, easeInOut(k)); c.save(); c.globalAlpha = 1 - ss(k, .8, 1); folder(c, fx, fy, 1.4, 'him_remembering.mem', { tc: '#fff' }); c.restore();
    c.strokeStyle = '#cfd3da'; c.lineWidth = 6; c.strokeRect(1400, 480, 180, 200); c.fillStyle = '#cfd3da'; c.fillRect(1380, 456, 220, 26); txt(c, 'erase', 1490, 720, { font: 'Mono', size: 30, fill: '#cfd3da' });
    drawDrone(c, { kind: 'n', x: 1780, y: 1060, s: 1.2, t, eyes: k > .85 ? 'dead' : 'sad', rim: '#3a3a44' }); if (k > .85) txt(c, 'erased.', 1230, 320, { font: 'Mono', size: 50, fill: COL.amber }); fxC(t); }, 'erase');
  SH(222, 224, (c, t, u) => { antiVoid(c, t, { tone: .93, chips: 20 }); cam(c, W / 2, H / 2, 1.04 + u * .008); shadow(c, 800, 1042, 280);
    drawSans(c, { skin: 'berror', x: 800, y: 1040, s: 1.85, t, armL: 'chest', armR: 'chest', handL: 'open', handR: 'open', smile: 1, squint: .3, cheek: true, look: [.4, 0], glitch: .6, labels: 1, bob: Math.sin(t * 2.5) * 4, scarfL: 150 });
    for (let i = 0; i < 5; i++) txt(c, '♥', 620 + i * 90, 300 - ((t * 50 + i * 60) % 200), { font: 'Mono', size: 50, fill: '#18d7ff', alpha: .8 });
    hudBox(c, 1230, 300, 560, 220, { fill: 'rgba(6,5,4,.9)' }); hud(c, 'remembers you: TRUE', 1260, 364, { t, size: 38, k: (t - wt(222, 3)) / .7, caret: false }); hud(c, 'forgives you:  TRUE', 1260, 440, { t, size: 38, k: (t - T(223)) / .7, caret: false, col: '#fff6d0' }); fxC(t, .3); FX.vig = .35; FX.hal = .2; }, 'forgave');
  SH(224, 226, (c, t, u) => { const emb = t > T(225) - .15;
    if (!emb) { antiVoid(c, t, { tone: .9, chips: 6 }); cam(c, W / 2, H / 2, 1.03); const k = clamp(u / 1.6); shadow(c, lerp(1250, 1700, k), 780, 120, .15); E(c, t, { x: lerp(1250, 1700, k), y: 780, s: lerp(.8, .5, k), mute: true, legs: 'walk', armL: 'pocket', armR: 'pocket', look: [1, 0], eyes: 'none', glitch: .3, labels: 0, alpha: 1 - k * .4 });
      capsule(c, -200, 900, 380, 700, 70, '#000'); capsule(c, -200, 900, 380, 700, 58, '#8a3fe0'); capsule(c, 280, 736, 440, 680, 100, '#000'); capsule(c, 280, 736, 440, 680, 90, '#141418'); sansHand(c, SKINS.berror, 480, 664, -.34, 'open', 3.2); fxC(t, .3); FX.vig = .5; FX.hal = .1; FX.sat = .8; }
    else { c.fillStyle = '#040405'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.04 + (t - T(225)) * .02); faceC(c, t, 960, 430, 2.3, { speak: true, rim: RIM, tent: 0, tilt: 0, mouth: 'flat', eyes: 'slit', look: [0, 0], flip: false, glow: 1.2 }); c.fillStyle = 'rgba(3,3,4,.86)'; c.fillRect(-300, 790, W + 600, 190); c.fillStyle = COL.amber; c.fillRect(-300, 790, W + 600, 4); c.fillRect(-300, 976, W + 600, 4); txt(c, 'Embarrassing.', 960, 888, { font: 'Mono', size: 116, fill: '#fff6d0', alpha: ss(t, T(225), T(225) + .15) }); fxC(t); CAP.offOnce = true; }
    CAP.noCue = true; }, 'embarrassing');

  /* ---------- 226-229  what came before the white? ---------- */
  SH(226, 230, (c, t, u) => { const k = clamp(u / 4.8); isle(c, t, 960, 560, lerp(900, 420, k), lerp(520, 260, k)); cam(c, W / 2, H / 2, lerp(1.2, 1.0, easeOut(k)), Math.sin(t * .7) * .02);
    // a ghost of whoever he was
    c.save(); c.globalAlpha = (.18 + .14 * Math.sin(t * 9)) * ss(t, T(227), T(227) + .4); drawSans(c, { skin: 'classic', x: 1100, y: 700, s: .8, t, armL: 'pocket', armR: 'pocket', eyes: 'none', smile: 0 }); c.restore();
    shadow(c, 900, 702, 120, .18); E(c, t, Object.assign({}, tired, { x: 900, y: 700, s: .8, look: [.5, -.4], brow: .9, glitch: .5, labels: 0 }));
    for (let i = 0; i < 6; i++) { const a = t * .9 + i * TAU / 6; txt(c, '?', 960 + Math.cos(a) * 520, 560 + Math.sin(a) * 300, { font: 'OrbitronX', size: 70, fill: COL.amber, alpha: .7 }); }
    Cy(c, t, { x: 1650, y: 1330, s: 1.6, speak: true, rim: RIM, tent: .5, tilt: -.2 + Math.sin(t * .9) * .06, look: [-.9, -.1], armR: 'chin' });
    hud(c, 'origin: ' + '█'.repeat(8), 150, 900, { t, size: 40, k: (t - T(227)) / .6 }); hud(c, 'first night: ' + (t > T(229) ? 'NOT FOUND' : '...'), 150, 960, { t, size: 40, k: (t - T(228)) / .6, col: t > T(229) ? '#ff5a4a' : COL.amber }); fxC(t); FX.fade = ss(u, 0, .12); CAP.yOnce = 110; }, 'before-white');

  /* ---------- 230-233  anybody saying your real name? / did the silence eat the parts ---------- */
  SH(230, 234, (c, t, u) => { blackVoid(c, t, { glow: .5, gx: 960, gy: 560 }); cam(c, W / 2, H / 2, 1.03 + u * .01); const eat = ss(t, T(232), T(232) + 2.2);
    // name tag with the name gone
    c.save(); c.translate(1380, 420); c.rotate(.04); c.fillStyle = COL.red; rrect(c, -330, -210, 660, 420, 30); c.fill(); c.fillStyle = '#fff'; c.fillRect(-330, -60, 660, 220); txt(c, 'HELLO', 0, -150, { font: 'RubikMono', size: 76, fill: '#fff' }); txt(c, 'my REAL name is', 0, -90, { font: 'Mono', size: 32, fill: '#fff' }); for (let i = 0; i < 6; i++) { c.fillStyle = hash2(i, Math.floor(frameOf(t) / 4)) > .3 ? '#0a0a0d' : '#fff'; c.fillRect(-250 + i * 86, 0, 70, 100); } c.restore();
    // speech bubbles whose words dissolve
    for (let i = 0; i < 4; i++) { const x = 200 + i * 170, y = 220 + (i % 2) * 110, a = 1 - clamp(eat * 4 - i * .7); if (a <= 0) continue; c.save(); c.globalAlpha = a * .9; c.fillStyle = '#f4f4f6'; rrect(c, x - 110, y - 44, 220, 88, 24); c.fill(); for (let j = 0; j < 5; j++) { c.fillStyle = '#0a0a0d'; c.fillRect(x - 84 + j * 36, y - 12, 26, 24); } c.restore(); }
    // the ghost, eaten block by block
    c.save(); c.beginPath(); for (let i = 0; i < 12; i++) for (let j = 0; j < 16; j++) if (hash2(i, j + 40) > eat * 1.05) c.rect(330 + i * 50, 330 + j * 46, 50, 46); c.clip(); drawSans(c, { skin: 'classic', x: 630, y: 1040, s: 1.5, t, armL: 'pocket', armR: 'pocket', eyes: 'none', smile: 0, alpha: .75 }); c.restore();
    if (eat > .1) maw(c, eat * .35, { n: 15 }); hud(c, 'silence: ate ' + Math.round(eat * 100) + '%', 180, 110, { t, size: 40, k: (t - T(232)) / .5 }); fxC(t); }, 'real-name');

  /* ---------- 234-237  you are everything that you believe should not exist ---------- */
  SH(234, 238, (c, t, u) => { isle(c, t, 960, 560, 880, 500); cam(c, W / 2, H / 2, 1.03 + u * .012); const tw = t > T(236);
    shadow(c, 960, 1002, 300); E(c, t, Object.assign({}, tired, { x: 960, y: 1090, s: 1.42, look: [0, 0], brow: tw ? 1 : .5, eyes: tw ? 'wide' : 'auto', armL: 'down', armR: 'down', glitch: tw ? 1.4 : .6, labels: 0 }));
    const tags = [['GLITCH', 420, 330, 830, 430], ['ALTERED', 380, 560, 800, 700], ['ANOMALY', 1500, 330, 1090, 410], ['COPY OF A COPY', 1480, 560, 1120, 740], ['SHOULD NOT EXIST', 1440, 800, 1040, 900]];
    tags.forEach(([s, x, y, tx, ty], i) => label(c, s, x, y, tx, ty, T(234) + .2 + i * .52, t, { size: 40, right: x < 960, bg: COL.red }));
    if (tw) { stamp(c, 'ERROR', 960, 730, 190, T(236), t, { rot: -.1, alpha: 1 }); hit(t, T(236), 1); } slam(c, 'YOU', 960, 175, 130, T(236), t, { fill: COL.amber, font: 'OrbitronX' });
    fxC(t, .6); FX.hal = .3; FX.splitX = tw ? 6 : 1; }, 'twist');

  /* ---------- 238-241  the little drone beneath the scrap / something reached back ---------- */
  SH(238, 242, (c, t, u) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#07070f'); gr.addColorStop(1, '#17172a'); c.fillStyle = gr; c.fillRect(-300, -300, W + 600, H + 600); cam(c, W / 2, H / 2 + 30, 1.04 + u * .014); const reach = ss(t, T(240), T(241) + .9);
    const gl = c.createRadialGradient(960, 60, 20, 960, 60, 900); gl.addColorStop(0, `rgba(255,190,30,${.2 + .5 * reach})`); gl.addColorStop(1, 'rgba(255,190,30,0)'); c.fillStyle = gl; c.fillRect(-300, -300, W + 600, H + 600);
    scrapHeap(c, 960, 1180, 2100, 620, 6, '#0b0b16', '#1d1d33'); drawDrone(c, { kind: 'maid', x: 900, y: 820, s: 1.3, t, lean: lerp(-1.1, -.25, reach), eyes: reach > .3 ? 'hollow' : (Math.floor(t * 5) % 3 ? 'dead' : 'hollow'), rim: '#34345a', armR: [70, lerp(-110, -330, reach)] }); scrapHeap(c, 500, 1220, 900, 330, 12, '#0d0d1a', '#22223a');
    solverGlyph(c, 960, 110 - (1 - reach) * 260, 130, t, { glow: 2 }); c.strokeStyle = 'rgba(255,210,31,.9)'; c.lineCap = 'round'; c.lineWidth = 26; const hy = lerp(-100, 470, reach); c.beginPath(); c.moveTo(960, 110); c.quadraticCurveTo(1040, hy * .5, 990, hy); c.stroke(); for (let i = 0; i < 4; i++) { c.lineWidth = 11; c.beginPath(); c.moveTo(982 + i * 6, hy); c.lineTo(962 + i * 20, hy + 58); c.stroke(); }
    if (reach > .9) { const g2 = c.createRadialGradient(985, 520, 4, 985, 520, 160); g2.addColorStop(0, 'rgba(255,246,208,.95)'); g2.addColorStop(1, 'rgba(255,190,30,0)'); c.fillStyle = g2; c.fillRect(800, 340, 380, 380); hud(c, 'held.', 1140, 520, { t, size: 50 }); }
    E(c, t, Object.assign({}, tired, { x: 1760, y: 1180, s: 1.1, rim: true, look: [-1, -.3], flip: false, labels: 0 })); fxC(t); FX.vhs = .6; }, 'reach-back');

  /* ---------- 242-245  I remember every face / the things I want are never getting thrown away ---------- */
  SH(242, 246, (c, t, u) => { blackVoid(c, t, { glow: .9, gy: 560 }); cam(c, W / 2, H / 2, 1.02 + u * .014); const keep = ss(t, T(244), T(244) + .8);
    for (let i = 0; i < 24; i++) { const x = 130 + (i % 8) * 236, y = 110 + Math.floor(i / 8) * 250, a = clamp((t - T(242)) * 5 - i * .12); if (a <= 0) continue; c.save(); c.globalAlpha = a * (1 - keep * .5); c.strokeStyle = COL.amber; c.lineWidth = 3; c.strokeRect(x - 86, y - 96, 172, 200); c.beginPath(); c.rect(x - 86, y - 96, 172, 200); c.clip();
      if (i % 3 === 0) girlSil(c, x, y + 330, .78, '#2a2010'); else if (i % 3 === 1) drawDrone(c, { kind: ['worker', 'n', 'uzi'][i % 9 % 3], x, y: y + 150, s: .6, t, eyes: 'hollow', eyeCol: COL.amber }); else { ell(c, x, y - 10, 46, 52); c.fillStyle = '#2a2010'; c.fill(); c.fillRect(x - 60, y + 50, 120, 80); } c.restore(); }
    c.save(); c.globalAlpha = ss(u, .2, .9); Cy(c, t, { x: 960, y: 1270, s: 1.7, speak: true, rim: RIM, tent: .5 + keep * .5, tentN: 6, tentSpread: 1.3, tilt: -.06, look: [0, 0], armL: keep > .3 ? [-50, -380] : 'down', armR: keep > .3 ? [50, -380] : 'down', handL: 'open', handR: 'open', eyes: keep > .5 ? 'happy' : 'x', flip: false }); c.restore();
    if (keep > .3) bigWord(c, 'MINE', T(245) + .2, t, 130, 140); fxC(t); }, 'faces');

  /* ---------- 246-249  Translate. Rotate. Scale. Edit. ---------- */
  SH(246, 250, (c, t, u) => { blackVoid(c, t, { glow: 1.2, gy: 540, gr: 900, grid: .25 }); const ph = t < T(247) ? 0 : t < T(248) ? 1 : t < T(249) ? 2 : 3, t0 = [T(246), T(247), T(248), T(249)][ph], k = clamp((t - t0) / .7); cam(c, W / 2, H / 2, 1.04 + pulse(t) * .02);
    solverGlyph(c, 960, 540, 520, t * (1 + ph), { alpha: .22, glow: 1 });
    let ex = 960, ey = 900, es = 1.25, rot = 0, sq = 0; if (ph === 0) ex = lerp(500, 1380, easeInOut(k)); if (ph === 1) { rot = easeInOut(k) * Math.PI; ey = 900 - Math.sin(k * Math.PI) * 60; } if (ph === 2) { es = 1.25 * lerp(1, .45, easeInOut(Math.min(1, k * 2))) * (k > .5 ? lerp(1, 3.2, easeInOut((k - .5) * 2)) : 1); } if (ph === 3) sq = Math.sin(t * 20) * .28;
    c.save(); c.translate(ex, ey - 280 * es); c.rotate(rot); c.translate(-ex, -(ey - 280 * es)); E(c, t, { x: ex, y: ey, s: es, mute: true, rim: true, squash: sq, armL: 'out', armR: 'out', handL: 'open', handR: 'open', eyes: 'wide', brow: 1, smile: -.9, talk: .7, look: [0, 0], glitch: 1.2, labels: 2 }); c.restore();
    if (ph === 3) meshCage(c, ex, ey + 20, 420, 620, t, 1, 2); else gizmo(c, ['translate', 'rotate', 'scale'][ph], ex, ey - 280 * (ph === 2 ? 1.25 : es), 260, t, clamp(k * 3));
    bigWord(c, ['TRANSLATE.', 'ROTATE.', 'SCALE.', 'EDIT.'][ph], t0, t, 190, 170); fxS(t, 1 + ph * .5); hit(t, t0, .9, .3); CAP.noCue = true; CAP.offOnce = true; }, 'commands');

  /* ---------- 250-253  our appetite / make the metal blossom / make the darkness bite ---------- */
  SH(250, 252, (c, t, u) => { blackVoid(c, t, { glow: 1.3, gy: 480, gr: 1000 }); cam(c, W / 2, H / 2, 1.02 + u * .02); solverGlyph(c, 960, 430, 600, t * .6, { alpha: .25, glow: 1 });
    tendrils(c, t, .5 + u * .12, 960, 500, 18, 3, { w: 44, rim: RIM, reach: .55 });
    faceC(c, t, 960, 520, 3.4, { speak: true, rim: RIM, tent: 0, tilt: Math.sin(t * .8) * .04, eyes: 'hollow', grin: 1, flip: false }); solverGlyph(c, 817, 492, 70, t * 3, { glow: 2 }); solverGlyph(c, 1103, 492, 70, -t * 3, { glow: 2 });
    E(c, t, Object.assign({}, tired, { x: 240, y: 1160, s: .9, rim: true, look: [1, -1], eyes: 'wide', glitch: 1 })); fxS(t, 1.2); CAP.yOnce = 980; }, 'appetite');
  SH(252, 254, (c, t, u) => { const bite = t > T(253), k = clamp((t - (bite ? T(253) : T(252))) / 1.2);
    if (!bite) { blackVoid(c, t, { glow: 1, gy: 620 }); cam(c, W / 2, H / 2, 1.03 + u * .02); solverGlyph(c, 960, 300, 300, t * .8, { alpha: .5, glow: 1.5 }); scrapHeap(c, 960, 1200, 2200, 420, 6, '#101018', '#26263a');
      for (let f = 0; f < 5; f++) { const x = 260 + f * 350, kk = 1.45 * easeOut(clamp(k * 2.2 - f * .22)), y = 700 - (f % 2) * 110; c.strokeStyle = '#6b7280'; c.lineWidth = 12; c.beginPath(); c.moveTo(x, 1000); c.quadraticCurveTo(x + 30, 940, x, y); c.stroke(); c.save(); c.translate(x, y); c.rotate(t * .5 + f); for (let p = 0; p < 9; p++) { c.save(); c.rotate(p * TAU / 9); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(46 * kk, -70 * kk, 0, -210 * kk); c.quadraticCurveTo(-46 * kk, -70 * kk, 0, 0); const gg = c.createLinearGradient(0, 0, 0, -210 * kk - 1); gg.addColorStop(0, '#3a3d47'); gg.addColorStop(.6, '#cfd6de'); gg.addColorStop(1, '#fff'); c.fillStyle = gg; c.fill(); c.strokeStyle = '#1b1b22'; c.lineWidth = 3; c.stroke(); c.restore(); } ell(c, 0, 0, 30 * kk, 30 * kk); c.fillStyle = COL.amber; c.fill(); c.restore(); } }
    else { isle(c, t, 960, 560, 470, 250); cam(c, W / 2, H / 2, 1.03); shadow(c, 960, 722, 130); E(c, t, Object.assign({}, tired, { x: 960, y: 720, s: .78, look: [0, -1], eyes: 'wide', armL: 'guard', armR: 'guard', glitch: 1 })); const sn = clamp((t - wt(253, -1)) / .1); maw(c, lerp(easeOut(k) * .78, 1.05, sn), { n: 13, col: '#efe6c8' }); const bl = clamp((t - wt(253, -1) - .1) / .22); if (bl > 0) { c.fillStyle = `rgba(2,2,3,${bl})`; c.fillRect(-300, -300, W + 600, H + 600); } hit(t, wt(253, -1), 1.1, .4); }
    fxS(t, 1.3); }, 'blossom-bite');

  /* ---------- 254-256  you call that empty whiteness home? Mm. An empty plate. ---------- */
  SH(254, 257, (c, t, u) => { c.fillStyle = '#060506'; c.fillRect(-300, -300, W + 600, H + 600); const pl = ss(t, T(256) - .1, T(256) + .5); cam(c, W / 2, H / 2, 1.0 + u * .012);
    // wood-dark table, the white void seen from above
    const gr = c.createRadialGradient(960, 560, 100, 960, 560, 1100); gr.addColorStop(0, '#1a1210'); gr.addColorStop(1, '#040303'); c.fillStyle = gr; c.fillRect(-300, -300, W + 600, H + 600);
    plateSet(c, 960, 560, 380, { cut: pl, col: '#fbfbfd' }); shadow(c, 960, 590, 60, .25); E(c, t, { x: 960, y: 650, s: .42, mute: true, armL: 'down', armR: 'down', look: [0, -1], glitch: 0, labels: 0, bob: 0 }); errTag(c, 1130, 500, 34, 'home?');
    if (pl > .5) { c.save(); c.globalAlpha = (pl - .5) * 2; c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(60, 60); c.lineTo(420, 60); c.lineTo(240, 330); c.closePath(); c.fill(); c.restore(); }
    c.save(); c.translate(960, 0); c.rotate(Math.PI); faceC(c, t, 0, -90, 1.9, { speak: true, rim: RIM, tent: 0, look: [0, -1], grin: pl * .7, flip: false, bob: 0 }); c.restore(); fxC(t); FX.vig = .7; hit(t, T(256), .5); }, 'plate');

  /* ---------- 257-260  world at arm's length under strings / you want it to vanish ---------- */
  SH(257, 261, (c, t, u) => { isle(c, t, 960, 600, 860, 440); cam(c, W / 2, H / 2, 1.03 + u * .008); const van = t > T(259);
    const out = {}; shadow(c, 960, 982, 260); E(c, t, Object.assign({}, tired, { x: 960, y: 980, s: 1.4, armL: [-190, -400], armR: [190, -400], handL: 'claw', handR: 'claw', look: [0, 0], brow: van ? .9 : -.4, out, glitch: .6 }));
    for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, j = i % 4, hx = sd < 0 ? out.handL : out.handR, x = 960 + sd * (430 + j * 130), y = 330 + j * 110 + Math.sin(t * 2 + i) * 10; const gone = van ? clamp((t - T(259)) * 3.2 - i * .28) : 0; stringLine(c, hx[0], hx[1], x, y, t, { seed: i, w: 3, sag: gone * 120 }); if (gone < 1) { orb(c, x, y, 48, i, t, 1 - gone); if (gone > 0) errGlitch(c, x, y, 160, 140, t, 1.5, 0); } else txt(c, '×', x, y, { font: 'Mono', size: 44, fill: '#b9bcc6' }); }
    c.strokeStyle = '#0a0a0d'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(700, 1020); c.lineTo(1220, 1020); c.stroke(); c.setLineDash([]); txt(c, "← arm's length →", 960, 1052, { font: 'Mono', size: 28, fill: '#0a0a0d' }); fxC(t, .6); FX.hal = .3; }, 'arms-length');

  /* ---------- 261-265  we want the world inside us / nothing left outside ---------- */
  SH(261, 264, (c, t, u) => { blackVoid(c, t, { glow: 1.2, gy: 560, gr: 900 }); cam(c, W / 2, H / 2, 1.02 + u * .02);
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + t * .3, k = ((t - T(261)) * .45 + hash2(i, 3)) % 1, r = lerp(1150, 60, k * k); orb(c, 960 + Math.cos(a) * r, 560 + Math.sin(a) * r * .6, 46 * (1 - k * .7), i, t, 1 - k * .3); }
    tendrils(c, t, .55, 960, 560, 16, 5, { w: 40, rim: RIM, reach: .6 }); Cy(c, t, { x: 960, y: 1290, s: 1.55, speak: true, rim: RIM, tent: 0, eyes: 'hollow', grin: 1, armL: 'hug', armR: 'hug', flip: false, tilt: Math.sin(t) * .04 }); solverGlyph(c, 960, 810, 90, t * 3, { glow: 2 });
    bigWord(c, 'NOTHING WASTED.', T(262), t, 105, 88); if (t > T(263)) bigWord(c, 'NOTHING SPARED.', T(263), t, 210, 88); fxS(t, 1); CAP.yOnce = 990; }, 'inside-us');
  SH(264, 266, (c, t, u) => { const mine = t > T(265); cam(c, W / 2, H / 2, 1.02 + u * .012); c.fillStyle = '#040405'; c.fillRect(-300, -300, W + 600, H + 600);
    // left: his nothing.  right: her everything.
    c.save(); c.beginPath(); c.rect(-300, -300, 1260, H + 600); c.clip(); antiVoid(c, t, { chips: 0 }); shadow(c, 480, 762, 110, .15); E(c, t, { x: 480, y: 760, s: .7, mute: true, armL: 'pocket', armR: 'pocket', look: [1, 0], glitch: .2, labels: 0, brow: .6, smile: -.4 }); txt(c, 'NOTHING LEFT', 480, 210, { font: 'RubikMono', size: 70, fill: '#0a0a0d' }); c.restore();
    c.save(); c.beginPath(); c.rect(960, -300, W, H + 600); c.clip(); blackVoid(c, t, { glow: 1, gx: 1440, gy: 560 }); // her silhouette full of worlds
    c.save(); c.translate(1440, 1150); c.scale(1.5, 1.5); c.beginPath(); c.ellipse(0, -536, 100, 96, 0, 0, TAU); c.moveTo(-20, -620); c.ellipse(-66, -640, 50, 34, -.5, 0, TAU); c.moveTo(110, -640); c.ellipse(66, -640, 50, 34, .5, 0, TAU); c.moveTo(-64, -430); c.lineTo(64, -430); c.lineTo(130, -206); c.lineTo(-130, -206); c.closePath(); c.rect(-40, -210, 30, 210); c.rect(10, -210, 30, 210); c.restore(); c.save(); c.clip(); c.fillStyle = '#0d0a1c'; c.fillRect(960, -300, W, H + 600); for (let i = 0; i < 60; i++) { c.fillStyle = '#fff'; c.fillRect(1200 + hash2(i, 1) * 480, 150 + hash2(i, 2) * 900, 3, 3); } for (let i = 0; i < 12; i++) orb(c, 1290 + (i % 4) * 100 + Math.sin(t + i) * 10, 420 + Math.floor(i / 4) * 170 + Math.cos(t * 1.3 + i) * 12, 40, i, t); c.restore();
    c.save(); c.translate(1440, 1150); c.scale(1.5, 1.5); c.strokeStyle = COL.amber; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -536, 100, 96, 0, 0, TAU); c.moveTo(-20, -620); c.ellipse(-66, -640, 50, 34, -.5, 0, TAU); c.moveTo(110, -640); c.ellipse(66, -640, 50, 34, .5, 0, TAU); c.moveTo(-64, -430); c.lineTo(64, -430); c.lineTo(130, -206); c.lineTo(-130, -206); c.closePath(); c.stroke(); c.restore(); cynGlyph(c, 'x', 1377, 334, 34, 1.4); cynGlyph(c, 'x', 1503, 334, 34, 1.4);
    if (mine) { txt(c, 'NOTHING LEFT', 1440, 90, { font: 'OrbitronX', size: 60, fill: COL.amber }); txt(c, 'OUTSIDE', 1440, 170, { font: 'OrbitronX', size: 84, fill: '#fff6d0' }); } c.restore(); c.fillStyle = COL.amber; c.fillRect(957, -300, 6, H + 600);
    fxC(t, .7); FX.hal = .4; hit(t, T(265), .5); }, 'nothing-left');

  /* ---------- 266-267  now... may I come inside? ---------- */
  const doorway = (c, t, w, h, o = {}) => { c.fillStyle = '#030304'; c.fillRect(-400, -400, W + 800, H + 800); c.save(); c.beginPath(); c.rect(960 - w / 2, 560 - h / 2, w, h); c.clip(); antiVoid(c, t, { chips: 8, hz: 560 + h * .3 }); if (o.inside) o.inside(); c.restore(); c.strokeStyle = COL.amber; c.lineWidth = 4; c.strokeRect(960 - w / 2, 560 - h / 2, w, h); };
  SH(266, 268, (c, t, u) => { cam(c, W / 2, H / 2, 1.02 + u * .02); const knock = t > T(267);
    doorway(c, t, 620, 760, { inside: () => { shadow(c, 960, 842, 120, .2); E(c, t, Object.assign({}, tired, { x: 960, y: 840, s: .75, look: [1, 0], eyes: 'wide', lean: -.1, armL: 'guard', armR: 'guard', glitch: .8, labels: 1 })); } });
    Cy(c, t, { x: 1530, y: 1040, s: 1.45, speak: true, rim: RIM, tent: .7, tentN: 6, tilt: knock ? .3 : .1, look: [-.8, 0], armL: knock ? [-150, -470 + Math.abs(Math.sin(t * 12)) * 26] : 'down', handL: 'fist', armR: 'down', eyes: knock ? 'happy' : 'x', mouth: 'smile' });
    if (!knock) for (let i = 0; i < 4; i++) { const tt = T(266) - 1.0 + i * .2; if (t > tt) txt(c, 'hee.', 1300 + (i % 2) * 300, 170 + i * 44, { font: 'Mono', size: 40, fill: COL.amber, alpha: clamp(1.4 - (t - tt)) }); }
    hud(c, 'request: entry', 100, 150, { t, size: 40, k: (t - T(267)) / .6 }); hud(c, 'manners: excellent', 100, 210, { t, size: 40, k: (t - wt(267, 2)) / .6 }); fxC(t); }, 'may-i');

  /* ---------- 268-270  LET ME IN. ×3 ---------- */
  shot(T(268), 428.6, (c, t, u) => { const n = t < T(269) ? 0 : t < T(270) ? 1 : 2, t0 = [T(268), T(269), T(270)][n], k = clamp((t - t0) / 1.25), all = clamp(u / 4.7);
    cam(c, W / 2, H / 2, 1.03 + n * .04 + k * .05, jit(t, 5, 1) * .008 * (n + 1));
    doorway(c, t, 620 - n * 150 - k * 60, 760 - n * 190 - k * 80, { inside: () => { E(c, t, { x: 960, y: 800, s: .6, mute: true, eyes: 'wide', brow: 1, smile: -1, talk: .8, armL: 'guard', armR: 'guard', glitch: 1.5 + n, labels: 3 }); } });
    voidCracks(c, 960, 560, 700, 4 + n, .3 + all * .7, '#0a0a0d', 12, 6); tendrils(c, t, .35 + all * .7, 960, 560, 22, 7, { w: 54, rim: RIM, reach: .82 });
    c.save(); c.globalAlpha = .55 + n * .2; faceC(c, t, 960, 480, 3.4 + n * 1.2 + k * .5, { rim: RIM, tent: 0, eyes: n === 2 ? 'hollow' : 'x', grin: .4 + n * .3, tilt: .12 - n * .06, flip: false, glow: 2, talk: clamp(A.vocal(t)) }); c.restore(); if (n === 2) { solverGlyph(c, 960 - 42 * (4.6 + k * .5) * 1.25, 480 - 30, 150, t * 5, { glow: 2 }); solverGlyph(c, 960 + 42 * (4.6 + k * .5) * 1.25, 480 - 30, 150, -t * 5, { glow: 2 }); }
    const sz = [160, 200, 236][n]; c.save(); c.translate(W / 2 + jit(t, 1, 1) * 10 * (n + 1), 560 + jit(t, 2, 1) * 8 * (n + 1)); const sc = lerp(1.6, 1, easeOut(clamp((t - t0) / .15))); c.scale(sc, sc); for (let i = n; i >= 0; i--) txt(c, 'LET ME IN.', i * 12, i * 10, { font: 'OrbitronX', size: sz, fill: i ? (i === 1 ? COL.red : COL.amber2) : '#fff6d0', sp: 6, alpha: i ? .7 : 1 }); c.restore();
    fxS(t, 1 + n * .4); const kk = k * k; const fin = clamp((t - 427.75) / .85); FX.blocks = .08 + n * .06 + kk * (.15 + n * .2) + fin * 1.2; FX.glitch = .06 + n * .04 + kk * (.14 + n * .1) + fin * .6; FX.splitX = 4 + n * 3 + kk * (6 + n * 6) + fin * 30; FX.shx += jit(t, 8, 1) * 10 * (n + 1); FX.shy += jit(t, 9, 1) * 8 * (n + 1); FX.invert = n === 2 && k > .25 && jit(t, 4, 2) > .7 ? 1 : 0; FX.pix = fin * 26; hit(t, t0, .55, .22); CAP.offOnce = true; CAP.noCue = true; }, 'let-me-in');

  /* ---------- catastrophic distortion -> sudden silence (three more whispers in the dark) ---------- */
  shot(428.6, T(271), (c, t, u) => { c.fillStyle = '#020203'; c.fillRect(0, 0, W, H); const burst = clamp(1 - u / .35);
    if (burst > 0) { for (let i = 0; i < 40; i++) { c.fillStyle = ['#fff', COL.red, COL.amber, COL.blu, '#000'][i % 5]; c.fillRect(hash2(i, frameOf(t)) * W, hash2(i + 9, frameOf(t)) * H, 80 + hash2(i, 3) * 600, 8 + hash2(i, 4) * 70); } }
    // the last of the white: a sliver closing
    const w = lerp(260, 0, ss(u, .3, 3.4)); if (w > 1) { c.fillStyle = '#f4f4f6'; c.fillRect(960 - w / 2, 500, w, 120 * (w / 260)); }
    GHOSTS.forEach((g, i) => { if (t > g) { const a = clamp(1.25 - (t - g) * 1.0) * (.8 - i * .2); txt(c, 'let me in.', [520, 1380, 960][i], [330, 420, 800][i], { font: 'Mono', size: 66 - i * 10, fill: COL.amber, alpha: a }); } });
    FX.blocks = burst * 2; FX.glitch = burst; FX.splitX = burst * 40; FX.flash = burst * .4; FX.scan = .2; FX.vig = .6; FX.hal = .5; FX.grain = .06; CAP.offOnce = true; CAP.noCue = u < 1.2 || u > 3.6; CAP.yOnce = 700; }, 'silence');

  /* ---------- 271  ...Knock knock.  + end card ---------- */
  shot(T(271), SONG + POST + 1, (c, t, u) => { c.fillStyle = '#020203'; c.fillRect(0, 0, W, H); const k1 = t > wt(271, 0), k2 = t > wt(271, 1), end = ss(u, 2.3, 2.9);
    c.save(); c.globalAlpha = 1 - end; const s = '...' + (k1 ? 'Knock' : '') + (k2 ? ' knock.' : ''); txt(c, s, W / 2, 560, { font: 'Mono', size: 84, fill: COL.amber }); for (const [tt, x] of [[wt(271, 0), 700], [wt(271, 1), 1220]]) if (t > tt && t - tt < .5) { const r = (t - tt) * 500; ell(c, x, 560, r, r * .5); c.strokeStyle = `rgba(255,210,31,${.6 * (1 - (t - tt) * 2)})`; c.lineWidth = 4; c.stroke(); }
    // inside the dark: his eyes — one of them answers
    const open = ss(u, 1.2, 1.5); if (open > 0) { for (const sd of [-1, 1]) { ell(c, 960 + sd * 150, 300, 92 * open, 102 * open); c.fillStyle = '#a50d17'; c.fill(); } ell(c, 810, 300, 20, 20); c.fillStyle = '#fff'; c.fill(); const sw = u > 1.9 && (u > 2.15 || Math.floor(u * 14) % 2); if (sw) cynGlyph(c, 'x', 1110, 300, 60, 1.5); else { ell(c, 1110, 300, 52, 52); c.fillStyle = '#f7c81c'; c.fill(); ell(c, 1110, 300, 30, 30); c.fillStyle = '#2350d8'; c.fill(); ell(c, 1110, 300, 11, 11); c.fillStyle = '#000'; c.fill(); } } c.restore();
    if (end > 0) { c.save(); c.globalAlpha = end; txt(c, 'ERROR SANS', 850, 430, { font: 'Glitch', size: 84, fill: '#f4f4f6', align: 'right' }); txt(c, 'VS.', 960, 436, { font: 'RubikMono', size: 54, fill: COL.red }); txt(c, 'CYN', 1070, 430, { font: 'OrbitronX', size: 110, fill: COL.amber, sp: 10, align: 'left' }); txt(c, 'WHO WON?', 960, 640, { font: 'RubikMono', size: 120, fill: '#fff' }); txt(c, 'you decide.', 960, 760, { font: 'Mono', size: 44, fill: '#888' }); c.restore(); }
    FX.scan = .2; FX.vig = .6; FX.hal = .6; FX.grain = .06; FX.splitX = u > 1.9 && u < 2.2 ? 10 : 1; FX.glitch = u > 1.9 && u < 2.15 ? .6 : 0; FX.fade = 1 - ss(t, SONG + POST - 1.0, SONG + POST - .1); CAP.offOnce = true; CAP.noCue = true; }, 'knock');
}
function buildTimeline() { shotsA(); shotsB(); shotsC(); shotsD(); SHOTS.sort((a, b) => a.t0 - b.t0); }
