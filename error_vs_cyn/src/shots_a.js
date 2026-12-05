'use strict';
/* Shared shot helpers + title + ROUND 1 (Error Sans, lines 0-59, the white Anti-Void). */
const T = i => LY[i].start;
function wt(i, k) { const w = LY[i].words; return w[k < 0 ? w.length + k : k].t; }
function SH(i0, i1, fn, name) { shot(T(i0), T(i1), fn, name); }
const talkV = t => clamp(A.vocal(t) * 1.7);
// default actors: Error stage-left, Cyn stage-right
function E(c, t, o = {}) { drawSans(c, Object.assign({ skin: 'error', x: 620, y: 960, s: 1.45, t, bob: Math.sin(t * 5.2) * 3 - pulse(t, 9) * 7, talk: o.mute ? 0 : talkV(t), glitch: .45, labels: 2, look: [.5, 0] }, o)); }
function Cy(c, t, o = {}) { drawCyn(c, Object.assign({ x: 1400, y: 990, s: 1.28, t, flip: true, bob: Math.sin(t * 1.5) * 3, tent: .45, eyes: 'x', tilt: Math.sin(t * .7) * .04, talk: o.speak ? clamp(A.vocal(t) * 1.3) : 0 }, o)); }
const faceE = (c, t, cx, cy, s, o = {}) => E(c, t, Object.assign({ x: cx, y: cy + 448 * s, s }, o));
const faceC = (c, t, cx, cy, s, o = {}) => Cy(c, t, Object.assign({ x: cx, y: cy + 536 * s, s }, o));
function fxE(t, k = 1) { const p = pulse(t, 8); FX.zoom = 1 + p * .012 * k; FX.splitX = 1.5 + p * 5 * k; FX.glitch = (jit(t, 5, 3) > .84 ? .45 : 0) * k; FX.vig = .12; FX.grain = .035; FX.hal = .1; }
function fxC(t, k = 1) { FX.scan = .22 * k; FX.vig = .5; FX.hal = .5; FX.ca = .002; FX.grain = .05; FX.zoom = 1 + Math.sin(t * .6) * .006; }
function hit(t, t0, amt = 1, dur = .35) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 - u / dur; FX.shx += jit(t, 31, 1) * 26 * amt * k; FX.shy += jit(t, 37, 1) * 20 * amt * k; FX.glitch = Math.max(FX.glitch, .7 * amt * k); FX.splitX += 14 * amt * k; FX.flash += .18 * amt * k * k; }
function label(c, s, x, y, tx, ty, t0, t, o = {}) { if (t < t0) return; const k = easeOut((t - t0) / .18); c.save(); c.globalAlpha *= clamp(k * 2); c.strokeStyle = o.col || '#0a0a0d'; c.lineWidth = 4; c.beginPath(); c.moveTo(tx, ty); c.lineTo(lerp(tx, x, k), lerp(ty, y, k)); c.stroke(); ell(c, tx, ty, 8, 8); c.fillStyle = o.col || '#0a0a0d'; c.fill(); setFont(c, 'Mono', o.size || 38); const w = c.measureText(s).width + 28; c.fillStyle = o.bg || '#0a0a0d'; c.fillRect(x - (o.right ? w : 0), y - 30, w, 60); txt(c, s, x + (o.right ? -w + 14 : 14), y + 2, { font: 'Mono', size: o.size || 38, fill: o.fg || '#fff', align: 'left' }); c.restore(); }

function shotsA() {
  /* ---------- title ---------- */
  shot(-PRE, .72, (c, t, u) => { const sx = W / 2 + Math.sin(t * 1.3) * 14, k = easeOut(u / .9);
    splitVoid(c, t, sx, { rag: 90 }); stringWeb(c, t, 10, 3, .35, clamp(u / 1.2));
    c.save(); c.beginPath(); c.rect(0, 0, sx - 10, H); c.clip(); E(c, t, { x: lerp(-200, 430, k), y: 1010, s: 1.5, mute: true, armR: 'strings', armL: 'pocket', glitch: .8 }); c.restore();
    c.save(); c.beginPath(); c.rect(sx + 10, 0, W, H); c.clip(); Cy(c, t, { x: lerp(2150, 1500, k), y: 1040, s: 1.3, rim: '#6b4d1a', tilt: .16 * ss(u, 1.2, 2), tent: .7 * ss(u, .8, 2.4) }); c.restore();
    const a1 = ss(u, .5, .9), a2 = ss(u, 1.2, 1.6), a3 = ss(u, 1.9, 2.3);
    c.save(); c.globalAlpha = a1; jtxt(c, 'ERROR SANS', 60, 140, { font: 'Glitch', size: 112, fill: '#0a0a0d', align: 'left' }, t, 3, 2); errTag(c, 300, 232, 32, 'DESTROYER OF WORLDS'); c.restore();
    c.save(); c.globalAlpha = a3; txt(c, 'CYN', W - 90, 150, { font: 'OrbitronX', size: 190, fill: COL.amber, align: 'right', sp: 16 }); hud(c, 'ABSOLUTE SOLVER', W - 760, 262, { size: 34, t, k: clamp((u - 2.1) / .7) }); c.restore();
    if (a2 > 0) { c.save(); c.translate(sx, 560); c.rotate(-.08); c.scale(lerp(3, 1, easeOut((u - 1.2) / .25)), lerp(3, 1, easeOut((u - 1.2) / .25))); c.globalAlpha = a2; c.fillStyle = COL.red; c.fillRect(-130, -74, 260, 148); txt(c, 'VS.', 0, 8, { font: 'RubikMono', size: 110, fill: '#fff' }); c.restore(); }
    txt(c, 'R A P   B A T T L E', sx, 1010, { font: 'Silk', size: 34, fill: '#888', alpha: ss(u, 2.4, 2.9) });
    fxE(t, .6); FX.fade = ss(u, 0, .4); hit(t, -PRE + 1.2, .8); hit(t, -PRE + 1.9, .5); FX.blocks = ss(t, .3, .7) * 1.2; CAP.offOnce = true; }, 'title');

  /* ---------- 0-1  hello? what the hell is this ---------- */
  shot(.72, T(1), (c, t, u) => { const z = 1 + u * .02; cam(c, W / 2 + u * 20, H / 2, z); antiVoid(c, t); stringWeb(c, t, 12, 3, .4);
    const seen = ss(t, 1.9, 2.2); shadow(c, 620, 962, 240); E(c, t, { armL: 'pocket', armR: 'pocket', look: [lerp(-.6, 1, seen), 0], tilt: -.08 * seen, brow: -.4 * seen });
    if (t > 1.55) { const k = clamp((t - 1.55) / .25); c.save(); c.globalAlpha = k; shadow(c, 1560, 842, 90, .15); Cy(c, t, { x: 1560, y: 840, s: .5, tent: 0, tilt: .2, armL: 'down', armR: 'down' }); c.restore(); if (k < 1) errGlitch(c, 1560, 700, 200, 300, t, 2, 0); }
    if (t > 2.0) { txt(c, '?', 1560, 520 - Math.sin(t * 6) * 6, { font: 'RubikMono', size: 90, fill: '#0a0a0d' }); }
    fxE(t); hit(t, 2.0, .6); }, 'hello');
  shot(T(1), T(2), (c, t, u) => { antiVoid(c, t, { hz: 900 }); const z = 1 + u * .05; cam(c, W / 2, H / 2, z);
    Cy(c, t, { x: 1050, y: 1230, s: 1.9, tent: 0, tilt: .22 + Math.sin(t * 1.2) * .02, look: [-.5, 0], armL: 'down', armR: 'down' });
    // Error's pointing arm from the left edge + scan tags
    E(c, t, { x: 40, y: 1260, s: 2.2, armR: [330, -420], handR: 'point', armL: 'pocket', glitch: 0, look: [1, 0], brow: -.6 });
    reticle(c, 1050, 450, 250 - 30 * Math.sin(t * 5), t, { col: COL.red, lw: 6 }); errTag(c, 1420, 250, 46, 'UNKNOWN ENTITY'); errTag(c, 1480, 330, 34, 'ID: ????');
    slam(c, 'THIS?', 1500, 760, 150, wt(1, -1), t, { fill: COL.red }); fxE(t); hit(t, wt(1, -1), .8); }, 'this');

  /* ---------- 2-4  busted little maid / abomination ---------- */
  SH(2, 5, (c, t, u) => { antiVoid(c, t); cam(c, W / 2 + Math.sin(u * .8) * 30, H / 2, 1.03); stringWeb(c, t, 8, 5, .3);
    shadow(c, 560, 962, 240); shadow(c, 1340, 992, 200);
    Cy(c, t, { x: 1340, tent: .25, tilt: .2, look: [-.6, 0] }); E(c, t, { x: 560, lean: .1, armR: 'point', armL: 'pocket', brow: -.5, look: [1, .1] });
    label(c, 'BUSTED', 1560, 330, 1380, 420, wt(2, 1), t); label(c, 'LITTLE MAID', 1560, 410, 1400, 600, wt(2, 2), t);
    stamp(c, 'ABOMINATION', 1300, 250, 74, wt(3, 1), t, { rot: -.08 });
    if (t > T(4)) { const k = easeOut((t - T(4)) / .3); c.save(); c.translate(1720, lerp(1300, 900, k)); c.strokeStyle = '#0a0a0d'; c.lineWidth = 7; c.fillStyle = '#c9ccd4'; c.beginPath(); c.moveTo(-70, -150); c.lineTo(70, -150); c.lineTo(56, 60); c.lineTo(-56, 60); c.closePath(); c.fill(); c.stroke(); c.fillRect(-84, -176, 168, 26); c.strokeRect(-84, -176, 168, 26); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 34, -120); c.lineTo(i * 28, 34); c.stroke(); } c.restore();
      errTag(c, 1720, 660, 34, 'PROPERTY OF: HUMANS'); stamp(c, 'DISCARDED', 1700, 590, 56, wt(4, 3), t, { rot: .1 }); }
    fxE(t); hit(t, wt(3, 1), .6); }, 'maid');

  /* ---------- 5-8  junkyard clearance sale / batteries ---------- */
  SH(5, 9, (c, t, u) => { antiVoid(c, t); cam(c, W / 2 - 20 + u * 8, H / 2, 1.04);
    c.save(); c.globalAlpha = .5 * ss(u, 0, .4); scrapHeap(c, 1380, 1000, 1300, 620, 4, '#b9bcc6', '#9da1ad'); c.restore();
    shadow(c, 1340, 992, 200); Cy(c, t, { x: 1340, tent: .2, tilt: -.16, look: [-.5, .2] });
    // price tag on a string
    { const a = Math.sin(t * 3) * .12; c.save(); c.translate(1490, 560); c.rotate(a + .2); c.strokeStyle = '#0a0a0d'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -60); c.stroke(); c.fillStyle = COL.yel; c.beginPath(); c.moveTo(0, 0); c.lineTo(50, -40); c.lineTo(330, -40); c.lineTo(330, 110); c.lineTo(50, 110); c.closePath(); c.fill(); c.stroke(); ell(c, 44, 34, 10, 10); c.fillStyle = '#fff'; c.fill(); c.stroke(); txt(c, 'CLEARANCE', 195, 8, { font: 'RubikMono', size: 34, fill: COL.red }); txt(c, '99% OFF', 195, 66, { font: 'RubikMono', size: 46, fill: '#0a0a0d' }); c.restore(); }
    E(c, t, { x: 520, armR: 'shrug', armL: 'shrug', smile: 1, look: [1, 0], tilt: Math.sin(t * 6) * .05 });
    slam(c, 'JUNK-JUNK-JUNKYARD', 560, 150, 58, wt(5, 2), t, { jit: 9 });
    if (t > T(7)) { for (let i = 0; i < 2; i++) { const k = clamp((t - T(7) - i * .25) / 1.1), x = lerp(820, 1750, k), y = 520 - Math.sin(k * Math.PI) * 300 + i * 40; c.save(); c.translate(x, y); c.rotate(k * 9 + i); c.fillStyle = '#2b2b33'; rrect(c, -46, -20, 92, 40, 8); c.fill(); c.fillStyle = COL.yel; c.fillRect(-46, -20, 30, 40); c.fillStyle = '#888'; c.fillRect(46, -8, 9, 16); txt(c, '−', 18, 0, { font: 'Mono', size: 34, fill: COL.red }); c.restore(); }
      errTag(c, 1000, 330, 40, 'BATTERIES: STILL INCLUDED?!'); }
    fxE(t); hit(t, wt(5, 2), .5); hit(t, wt(6, 1), .4); }, 'junkyard');

  /* ---------- 9-12  1001 / numbered ---------- */
  SH(9, 11, (c, t, u) => { antiVoid(c, t, { chips: 0 }); const z = 1.02 + u * .03; cam(c, W / 2, H / 2, z);
    // extreme close-up of the badge on her collar
    c.fillStyle = '#141318'; c.fillRect(-200, 300, W + 400, 900); c.fillStyle = '#ecebe6'; c.beginPath(); c.moveTo(300, 250); c.lineTo(960, 520); c.lineTo(1620, 250); c.lineTo(1400, 760); c.lineTo(960, 600); c.lineTo(520, 760); c.closePath(); c.fill(); c.strokeStyle = '#55555d'; c.lineWidth = 8; c.stroke();
    ell(c, 960, 800, 400, 250); c.fillStyle = '#ecebe6'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#55555d'; c.stroke();
    const digs = ['1', '0', '0', '1'], tt = [wt(9, 0), wt(9, 0) + .5, wt(9, 0) + .85, wt(9, 0) + 1.15, wt(10, 0), wt(10, 0) + .3, wt(10, 0) + .55, wt(10, 1)];
    for (let i = 0; i < 4; i++) { const on = t > tt[i], on2 = t > tt[4 + i]; if (!on) continue; const k = Math.exp(-(t - (on2 ? tt[4 + i] : tt[i])) * 8); txt(c, digs[i], 720 + i * 160 + jit(t, i, 2) * 6 * k, 810, { font: 'Pixel', size: 150 + k * 40, fill: on2 && k > .2 ? COL.red : '#141318' }); }
    reticle(c, 960, 800, 470, t, { col: COL.red, lw: 7 }); errTag(c, 420, 170, 44, 'SERIAL No.'); fxE(t, 1.3); for (const x of tt) hit(t, x, .35, .2); }, '1001');
  SH(11, 13, (c, t, u) => { antiVoid(c, t); cam(c, W / 2, H / 2, 1.03 + u * .01); shadow(c, 520, 962, 240);
    E(c, t, { x: 520, armL: 'cheer', armR: 'cheer', smile: 1, squint: .3, tilt: Math.sin(t * 9) * .06, look: [.7, 0] });
    const k = easeOut(u / .3); c.save(); c.translate(lerp(2300, 1340, k), 520); c.rotate(.03); winBox(c, -420, -330, 840, 660, 'TO_DELETE.txt');
    const rows = ['#0998  ........ DELETED', '#0999  ........ DELETED', '#1000  ........ DELETED', '#1001  ........ NUMBERED!']; rows.forEach((r, i) => { const yy = -220 + i * 110; const done = i < 3 || t > wt(11, -1); txt(c, r, -370, yy, { font: 'Mono', size: 44, fill: i === 3 ? COL.red : '#0a0a0d', align: 'left' }); if (i < 3) { c.strokeStyle = COL.red; c.lineWidth = 6; c.beginPath(); c.moveTo(-380, yy); c.lineTo(380, yy); c.stroke(); } });
    progressBar(c, -370, 200, 740, 60, clamp(.5 + (t - T(12)) * .0), { col: COL.blu, seg: 20 }); txt(c, 'WORK: 50% DONE', 0, 290, { font: 'Mono', size: 34, fill: '#0a0a0d' }); c.restore();
    fxE(t); hit(t, wt(11, -1), .6); hit(t, wt(12, -1), .5); }, 'numbered');

  /* ---------- 13-17  seen your kind / parasite / Fresh / something else from hell ---------- */
  SH(13, 16, (c, t, u) => { // 90s burst behind Fresh
    c.fillStyle = '#ff4fb0'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.04 + pulse(t) * .02);
    const cols = ['#19e0ff', '#ffe14a', '#8a3fe0', '#39d353', '#ff4fb0']; c.save(); c.translate(W / 2, 600); c.rotate(t * .3); for (let i = 0; i < 20; i++) { c.fillStyle = cols[i % 5]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1700, i * TAU / 20, (i + 1) * TAU / 20); c.closePath(); c.fill(); } c.restore();
    for (let i = 0; i < 16; i++) { const x = hash2(i, 1) * W, y = ((hash2(i, 2) * H + t * 120) % H); c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.fillStyle = cols[(i + 2) % 5]; if (i % 2) { c.beginPath(); c.moveTo(0, -30); c.lineTo(26, 20); c.lineTo(-26, 20); c.fill(); } else { c.fillRect(-22, -8, 44, 16); } c.restore(); }
    const para = ss(t, wt(14, 1) - .05, wt(14, 1) + .15) * (1 - ss(t, T(15) - .1, T(15) + .1));
    shadow(c, 960, 1042, 300, .3); drawSans(c, { skin: 'fresh', x: 960, y: 1040, s: 1.85, t, armL: para > .5 ? 'down' : 'point', armR: para > .5 ? 'down' : 'up', talk: .4 + .4 * Math.sin(t * 9), bob: -pulse(t) * 14, tilt: Math.sin(t * 4.8) * .08, parasite: para, shadesUp: para > .3, noShades: false, shadesText: 'YOLO' });
    if (para > .1) { FX.invert = para * .9; FX.tint = para * .5; FX.tintC = [.8, .4, 1]; errTag(c, 1500, 300, 56, 'PARASITE'); errTag(c, 1500, 370, 36, 'host: skeleton (deceased)'); }
    slam(c, 'FRESH', 340, 240, 150, T(15), t, { fill: '#fff', stroke: '#0a0a0d' }); stamp(c, 'BAD ENOUGH', 1500, 760, 80, wt(15, 2), t, { col: '#0a0a0d' });
    FX.sat = 1.25; FX.vig = .15; FX.splitX = 3 + pulse(t) * 8; hit(t, T(15), .6); }, 'fresh');
  SH(16, 18, (c, t, u) => { c.fillStyle = '#12020a'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2 - 30, 1.02 + u * .05);
    const gr = c.createRadialGradient(1060, 500, 60, 1060, 500, 1100); gr.addColorStop(0, '#c2161f'); gr.addColorStop(.5, '#5a0810'); gr.addColorStop(1, '#090104'); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400);
    solverGlyph(c, 1060, 480, 520, t, { col: '#2a0308', alpha: .9 }); speedLines(c, t, 1060, 500, 46, 'rgba(0,0,0,.5)', 520);
    const g = ss(t, T(17), T(17) + .5); Cy(c, t, { x: 1060, y: 1120, s: 1.75, tent: .5 + g * .7, tentN: 6, eyes: 'mix', grin: g, tilt: -.14, rim: '#3a0a0e', look: [-.4, .2] });
    E(c, t, { x: 220, y: 1180, s: 1.6, armR: 'point', armL: 'pocket', rim: '#3a2030', look: [1, -.3], brow: -1, smile: .2 });
    slam(c, 'YOU?', 420, 250, 170, wt(16, 1), t, { fill: COL.yel }); slam(c, 'FROM HELL', 1500, 900, 96, wt(17, -2), t, { fill: '#fff' });
    FX.hal = .5; FX.vig = .5; FX.splitX = 4 + pulse(t) * 8; FX.glitch = jit(t, 3, 2) > .7 ? .5 : 0; hit(t, wt(16, 1), .9); hit(t, wt(17, -2), .7); }, 'hell');

  /* ---------- 18-21  borrowed skin, yellow eyes, bow / appliance that won't let go ---------- */
  SH(18, 20, (c, t, u) => { antiVoid(c, t, { chips: 8 }); const ph = t < wt(18, 3) ? 0 : t < T(19) ? 1 : 2;
    const tg = [[960, 560, 1], [960, 470, 1.25], [960, 250, 1.15]][ph]; cam(c, tg[0] + Math.sin(t * 2) * 6, tg[1], tg[2] + (t % .6) * .03);
    faceC(c, t, 960, 520, 3.4, { tent: 0, tilt: .05, look: [0, 0], glow: ph === 1 ? 1.6 : 1 });
    if (ph === 0) { label(c, 'BORROWED SKIN', 1230, 800, 1010, 640, wt(18, 0), t, { size: 54 }); reticle(c, 1000, 600, 150, t, { col: COL.red, lw: 6 }); }
    if (ph === 1) { label(c, 'YELLOW EYES', 1290, 640, 1110, 500, wt(18, 3), t, { size: 54 }); reticle(c, 1103, 492, 150, t, { col: COL.red, lw: 6 }); reticle(c, 817, 492, 150, -t, { col: COL.red, lw: 6 }); }
    if (ph === 2) { label(c, 'STUPID LITTLE BOW', 1200, 420, 1130, 190, wt(19, 1), t, { size: 54 }); reticle(c, 960, 170, 260, t, { col: COL.red, lw: 6 }); }
    fxE(t); hit(t, wt(18, 0), .4, .2); hit(t, wt(18, 3), .4, .2); hit(t, T(19), .4, .2); }, 'inventory');
  SH(20, 22, (c, t, u) => { antiVoid(c, t); cam(c, W / 2, H / 2, 1.03); shadow(c, 520, 962, 240); shadow(c, 1380, 992, 200);
    const pull = t > T(21) ? Math.abs(Math.sin((t - T(21)) * 13)) * (1 - ss(t, wt(21, 3), wt(21, 3) + .2) * .0) : 0;
    const out = {}; Cy(c, t, { x: 1380, tent: .15, tilt: .2, look: [-.5, .2], grin: .15, out });
    // one tentacle has him by the ankle
    tentacle(c, 1330, 560, 1050, 1080 + pull * 20, 660 - pull * 30, 930, 26, { t, seed: 2, wob: 8 + pull * 10, tipK: .7 });
    E(c, t, { x: 560 - pull * 46, lean: -.14 - pull * .08, armL: 'out', armR: 'guard', brow: -1, smile: -.3, look: [.8, .5] });
    hudBox(c, 1150, 190, 470, 150, { col: COL.red, fill: 'rgba(255,255,255,.9)', lw: 6 }); txt(c, '⚠ MALFUNCTION', 1385, 240, { font: 'Mono', size: 46, fill: COL.red }); txt(c, 'unit refuses to release', 1385, 300, { font: 'Mono', size: 30, fill: '#0a0a0d' });
    const ws = [wt(21, 1), wt(21, 2), wt(21, 3)]; ws.forEach((x, i) => slam(c, i < 2 ? "WON'T—" : "WON'T LET GO!", 360 + i * 250, 170 + i * 110, i < 2 ? 80 : 104, x, t, { fill: i < 2 ? '#0a0a0d' : COL.red, align: 'left', jit: 8 }));
    fxE(t, 1.2); ws.forEach(x => hit(t, x, .7, .25)); }, 'letgo');

  /* ---------- 22-25  Classic is the only one / defective copies ---------- */
  SH(22, 26, (c, t, u) => { antiVoid(c, t, { tone: .93 }); cam(c, W / 2 + ss(t, T(24) - .2, T(24) + .3) * 330, H / 2, 1.02);
    // spotlight + pedestal
    c.save(); const gr = c.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, 'rgba(255,240,180,.75)'); gr.addColorStop(1, 'rgba(255,240,180,.05)'); c.fillStyle = gr; c.beginPath(); c.moveTo(430, -100); c.lineTo(590, -100); c.lineTo(800, 1000); c.lineTo(220, 1000); c.closePath(); c.fill(); c.restore();
    c.fillStyle = '#d9dbe2'; c.fillRect(330, 860, 360, 140); c.strokeStyle = '#0a0a0d'; c.lineWidth = 5; c.strokeRect(330, 860, 360, 140); c.fillRect(300, 836, 420, 30); c.strokeRect(300, 836, 420, 30); txt(c, 'THE ORIGINAL', 510, 934, { font: 'RubikMono', size: 34, fill: '#0a0a0d' });
    drawSans(c, { skin: 'classic', x: 510, y: 826, s: 1.25, t, armL: 'pocket', armR: 'pocket', squint: .35, bob: Math.sin(t * 2) * 2 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .5; txt(c, '✦', 510 + Math.cos(a) * 330, 440 + Math.sin(a) * 260, { font: 'Mono', size: 40, fill: COL.yel }); }
    // the copies, on strings
    const kill = ss(t, T(25), T(25) + .9); const copies = [['fresh', 1080], ['berry', 1420], ['classic', 1760], ['berror', 2100]];
    copies.forEach(([sk, x], i) => { const dead = clamp(kill * 4 - i * .7), y = 900 + Math.sin(t * 2 + i) * 6 + dead * dead * 500; stringLine(c, x, y - 500, x + 20, -60, t, { seed: i, w: 3 }); c.save(); if (dead > 0) c.globalAlpha = 1 - dead * .6; drawSans(c, { skin: sk, x, y, s: .95, t: t + i, armL: 'down', armR: 'down', tilt: .12, lean: Math.sin(t * 1.4 + i) * .04 + dead * .5, eyes: dead > .1 ? 'x' : 'auto', smile: sk === 'classic' ? .2 : 1 }); c.restore();
      stamp(c, i === 2 ? 'CHEAP' : i % 2 ? 'DEFECTIVE' : 'COPY', x, 560, 50, T(24) + i * .22, t, { rot: (i - 1.5) * .08 }); if (dead > .05) errGlitch(c, x, y - 250, 260, 460, t, 1.5, 1); });
    E(c, t, { x: 2330, y: 980, s: 1.2, armL: 'strings', armR: 'strings', brow: -1, look: [-1, 0], flip: true });
    slam(c, 'CLASSIC', 1180, 190, 120, wt(22, 0), t, { fill: COL.blu }); fxE(t); hit(t, T(25), .7); hit(t, wt(25, -1), .7); }, 'classic');

  /* ---------- 26-31  Underswap? one in nine billion / you think YOU belong / WRONG ---------- */
  SH(26, 28, (c, t, u) => { c.fillStyle = '#bfe9ff'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.03 + pulse(t) * .015);
    for (let i = 0; i < 24; i++) { const x = hash2(i, 3) * W, y = hash2(i, 4) * H; c.save(); c.translate(x, y); c.rotate(t + i); starPath(c, 0, 0, 14 + hash2(i, 5) * 22, 4, .3); c.fillStyle = i % 2 ? '#fff' : '#7fd0ff'; c.fill(); c.restore(); }
    shadow(c, 520, 1022, 260, .2); drawSans(c, { skin: 'berry', x: 520, y: 1020, s: 1.7, t, armL: 'cheer', armR: 'hip', talk: .3, bob: -pulse(t) * 12, scarfL: 170 });
    txt(c, 'UNDERSWAP', 1280, 200, { font: 'RubikMono', size: 110, fill: '#1c63b0', stroke: '#fff', lw: 16 }); errTag(c, 1280, 290, 40, 'AU #—  "Blueberry"');
    if (t > T(27)) { const n = Math.min(9, Math.floor((t - T(27)) / .09)); const s9 = '9,000,000,000'; let shown = ''; let cnt = 0; for (const ch of s9) { if (ch === ',') { shown += ','; continue; } shown += cnt === 0 ? '9' : (cnt <= n ? '0' : String(Math.floor(hash2(cnt, frameOf(t)) * 10))); cnt++; }
      txt(c, '1 in', 1280, 470, { font: 'Mono', size: 80, fill: '#0a0a0d' }); txt(c, shown, 1280, 620, { font: 'Pixel', size: 76, fill: COL.red, stroke: '#fff', lw: 12 }); txt(c, 'universes', 1280, 730, { font: 'Mono', size: 60, fill: '#0a0a0d' }); }
    FX.vig = .15; FX.splitX = 2 + pulse(t) * 6; hit(t, T(27), .5); hit(t, wt(27, -1), .6); }, 'underswap');
  shot(T(28), 41.55, (c, t, u) => { antiVoid(c, t); const laugh = t > T(29) && t < T(31), wr = t >= T(31);
    if (!wr) { cam(c, W / 2, H / 2 + (laugh ? Math.abs(Math.sin(t * 16)) * 14 : 0), 1.04 + ss(t, T(28), T(29)) * .1);
      faceE(c, t, 900, 500, 3.3, { armR: [300, -330], handR: 'point', armL: 'pocket', brow: laugh ? .2 : -.7, squint: laugh ? .6 : .2, smile: 1, look: [.6, .2], tilt: laugh ? Math.sin(t * 16) * .06 : -.1, glitch: .3, cheek: laugh });
      slam(c, 'YOU', 1480, 300, 190, wt(28, 3), t, { fill: COL.red }); if (laugh) for (let i = 0; i < 5; i++) { const tt = T(29) + i * .22; if (t > tt) txt(c, i < 3 ? 'HEH' : 'heh', 1380 + i * 80 + jit(t, i, 2) * 5, 700 - (t - tt) * 120 + i * 22, { font: 'RubikMono', size: 70 - i * 6, fill: '#0a0a0d', alpha: clamp(1.2 - (t - tt) * .8), rot: (i - 2) * .08 }); }
      if (t > T(30)) txt(c, "that's adorable.", 1500, 880, { font: 'Mono', size: 58, fill: '#0a0a0d', alpha: ss(t, T(30), T(30) + .2) }); }
    else { cam(c, W / 2, H / 2, 1.05); shadow(c, 1400, 992, 200); Cy(c, t, { x: 1400, tent: .2, tilt: .22, look: [-.5, 0] }); E(c, t, { x: 520, armR: 'point', armL: 'out', brow: -1, smile: .4, look: [1, 0], lean: .12 });
      const ws = [wt(31, 1), wt(31, 1) + .42, wt(31, 1) + .84]; ws.forEach((x, i) => { stamp(c, 'WRONG', 1240 + i * 150, 330 + i * 190, 110 + i * 26, x, t, { rot: -.2 + i * .17 }); hit(t, x, .9, .3); }); }
    fxE(t); }, 'belong');

  /* ---------- break (41.5-50.3): strings out, the descending distortion drags us into a memory ---------- */
  shot(41.55, 50.32, (c, t, u) => { const ph = t < 44.6 ? 0 : t < 47.4 ? 1 : 2, desc = ss(t, 45.4, 50.2);
    if (ph === 0) { antiVoid(c, t); cam(c, W / 2, H / 2, 1.02 + u * .01); const k = clamp(u / 2.2); shadow(c, 520, 962, 240); shadow(c, 1400, 992, 200);
      const outE = {}, outC = {}; Cy(c, t, { x: 1400, tent: .3, tilt: .2 + ss(u, 1.6, 2.4) * .12, out: outC, look: [-.5, 0] }); E(c, t, { x: 520, mute: true, armL: 'strings', armR: 'strings', brow: -1, smile: 1, look: [1, 0], out: outE, glitch: .9 });
      for (let i = 0; i < 10; i++) { const kk = easeOut(clamp(k * 1.6 - i * .06)); const src = i % 2 ? outE.handR : outE.handL; const tx = 1400 + (hash2(i, 3) - .5) * 240, ty = 380 + hash2(i, 4) * 560; stringLine(c, src[0], src[1], lerp(src[0], tx, kk), lerp(src[1], ty, kk), t, { seed: i, w: 3.5, vib: 3 }); }
      stringWeb(c, t, 16, 9, .5, k); hit(t, 41.6, 1); }
    else if (ph === 1) { antiVoid(c, t); cam(c, W / 2, H / 2 + 20, 1.05 + (t - 44.6) * .03); faceC(c, t, 960, 500, 2.5, { tent: 0, tilt: .24 + Math.sin(t * 1.3) * .03, look: [Math.sin(t * 2.2) * .5, .3], eyes: 'x' });
      for (let i = 0; i < 16; i++) { const y = 120 + i * 58 + Math.sin(t * 3 + i) * 8; stringLine(c, -60, y - 220 + i * 20, W + 60, y + 100 - i * 14, t, { seed: i, w: 4, vib: 3 }); }
      hud(c, '> restraint detected.', 1220, 880, { t, k: clamp((t - 45.2) / .8), size: 44, col: '#0a0a0d', glow: 0 }); hud(c, '> concern: none.', 1220, 940, { t, k: clamp((t - 46.2) / .7), size: 44, col: '#0a0a0d', glow: 0 }); }
    else { antiVoid(c, t, { tone: 1 - desc * .75 }); cam(c, W / 2, H / 2, 1.08 + (t - 47.4) * .06, Math.sin(t * 20) * .004);
      faceE(c, t, 960, 520, 3.6, { mute: true, talk: .3 + A.vocalRaw(t) * .6, armL: 'strings', armR: 'strings', brow: -1, smile: 1, squint: .25, look: [0, .1], glitch: 1.2, labels: 4 });
      txt(c, '▶ MEMORY_1001.LOG', W / 2, 930, { font: 'Pixel', size: 44, fill: '#fff', stroke: '#0a0a0d', lw: 12, alpha: ss(t, 48.3, 48.7) * (Math.floor(t * 4) % 2 ? 1 : .6) }); }
    fxE(t, 1 + desc * 2); FX.blocks = desc * .9 * (ph === 2 ? 1 : .3); FX.wave = desc * 1.4; FX.sat = 1 - desc * .7; FX.roll = ph === 2 ? ss(t, 49.6, 50.3) * .5 : 0; FX.pix = ss(t, 49.5, 50.3) * 26; FX.bright = 1 - ss(t, 49.8, 50.32) * .7; CAP.noCue = t < 47.5; }, 'break');

  /* ---------- 32-35  flashback: picked up from the scrap / "her corpse should be your form" ---------- */
  const memFX = t => { FX.vhs = 1; FX.scan = .35; FX.vig = .65; FX.grain = .09; FX.ca = .0035; FX.hal = .45; FX.sat = .8; FX.zoom = 1 + Math.sin(t * .5) * .01; };
  const rain = (c, t, a = .35) => { c.save(); c.strokeStyle = `rgba(170,190,230,${a})`; c.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = hash2(i, 1) * (W + 300) - 150, y = ((hash2(i, 2) * H + t * (900 + hash2(i, 3) * 500)) % (H + 100)) - 50; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 46); c.stroke(); } c.restore(); };
  SH(32, 33, (c, t, u) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#16224e'); gr.addColorStop(1, '#3a4c86'); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.03 + u * .02);
    ell(c, 1500, 220, 90, 90); c.fillStyle = '#cfd8f0'; c.fill(); { const mg = c.createRadialGradient(1500, 220, 60, 1500, 220, 520); mg.addColorStop(0, 'rgba(207,216,240,.45)'); mg.addColorStop(1, 'rgba(207,216,240,0)'); c.fillStyle = mg; c.fillRect(900, -300, 1200, 1100); } scrapHeap(c, 700, 1130, 1700, 760, 2, '#0c1126', '#232c52'); scrapHeap(c, 1700, 1180, 1100, 520, 8, '#090d1e', '#1c2444');
    const lift = ss(t, wt(32, 3), wt(32, 5) + .3); drawDrone(c, { kind: 'maid', x: 880, y: 760 - lift * 60, s: 1.05, t, lean: lerp(-1.2, -.2, lift), eyes: lift > .5 ? 'hollow' : 'dead', rim: '#27304f', armR: [80, -140 - lift * 60] });
    girlSil(c, 1174, 896, 1.25, '#7f93d0', { flip: true, arm: [170 + lift * 40, -260 + lift * 30] }); girlSil(c, 1180, 900, 1.25, '#05060c', { flip: true, arm: [170 + lift * 40, -260 + lift * 30] }); rain(c, t); memFX(t); FX.fade = ss(u, 0, .5); FX.tint = .25; FX.tintC = [.7, .8, 1.2]; }, 'mem-scrap');
  SH(33, 34, (c, t, u) => { const gr = c.createRadialGradient(960, 520, 50, 960, 520, 1100); gr.addColorStop(0, '#ffcf7a'); gr.addColorStop(.6, '#b8621f'); gr.addColorStop(1, '#2a1208'); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.04 + u * .015);
    // warm room: window + fireplace glow
    c.fillStyle = 'rgba(255,240,200,.5)'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) c.fillRect(250 + i * 150, 180 + j * 190, 136, 176); c.strokeStyle = '#3a1c0c'; c.lineWidth = 16; c.strokeRect(240, 170, 306, 386);
    c.fillStyle = '#3a1c0c'; c.fillRect(-200, 900, W + 400, 300);
    girlSil(c, 1120, 920, 1.3, '#1c0d06', { arm: [-150, -210], flip: true }); drawDrone(c, { kind: 'maid', x: 820, y: 918, s: 1.25, t, eyes: 'happy', armR: [96, -140], bob: Math.sin(t * 3) * 3 });
    for (let i = 0; i < 12; i++) { const x = 600 + hash2(i, 1) * 700, y = 800 - ((t * 40 + hash2(i, 2) * 500) % 500); txt(c, '♥', x, y, { font: 'Mono', size: 26 + hash2(i, 3) * 20, fill: '#fff2c9', alpha: .35 }); }
    memFX(t); }, 'mem-warm');
  SH(34, 36, (c, t, u) => { const turn = ss(t, wt(35, 2) - .1, wt(35, 2) + .25), form = ss(t, wt(35, -1) - .1, wt(35, -1) + .5);
    const gr = c.createRadialGradient(960, 520, 50, 960, 520, 1100); gr.addColorStop(0, lerpCol('#b8621f', '#7a0c14', turn)); gr.addColorStop(1, '#0a0204'); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2 - 40, 1.05 + u * .03);
    c.fillStyle = '#120608'; c.fillRect(-200, 930, W + 400, 300);
    // the maid behind her, tentacle shadows rising
    drawDrone(c, { kind: 'maid', x: 560, y: 930, s: 1.2, t, eyes: turn > .3 ? 'x' : 'hollow', tilt: .25 * turn });
    if (turn > 0) tendrils(c, t, turn * .55, 960, 500, 10, 4, { w: 30, reach: .7 });
    c.save(); c.globalAlpha = 1 - form; girlSil(c, 1060, 960, 1.5, '#060203', { eye: turn > .5 ? COL.amber : null }); c.restore();
    if (form > 0) { c.save(); c.globalAlpha = form; Cy(c, t, { x: 1060, y: 1000, s: 1.38, tent: .5 * form, rim: '#4a0e12', grin: .5 * form, tilt: .18, eyes: 'x' }); c.restore(); }
    slam(c, 'CORPSE', 520, 250, 120, wt(35, 2), t, { fill: '#fff' }); slam(c, 'YOUR FORM', 1500, 250, 96, wt(35, -1), t, { fill: COL.amber });
    memFX(t); FX.tint = .15 * turn; FX.tintC = [1.3, .5, .5]; hit(t, wt(35, 2), .7); hit(t, wt(35, -1), .9); FX.fade = 1 - ss(t, T(36) - .12, T(36)); }, 'mem-form');

  /* ---------- 36-40  nice, real nice / nobody taught you to behave ---------- */
  SH(36, 41, (c, t, u) => { antiVoid(c, t); cam(c, W / 2, H / 2, 1.03); shadow(c, 560, 962, 240); shadow(c, 1380, 992, 200);
    const clap = Math.abs(Math.sin(t * 7)), lec = t > T(39);
    const dip = bump(t, T(38), T(39), .3); Cy(c, t, { x: 1380, y: 990 + dip * 26, tent: .2, tilt: -.2 * dip + .06, armL: dip > .3 ? 'curtsy' : 'down', armR: dip > .3 ? 'curtsy' : 'down', look: [-.5, .3 * dip], mouth: 'smile' });
    if (!lec) E(c, t, { x: 560, armL: [-40 - clap * 50, -300], armR: [40 + clap * 50, -300], handL: 'open', handR: 'open', smile: 1, squint: .5, brow: -.3, tilt: -.08, look: [.8, 0] });
    else E(c, t, { x: 560, armL: 'hip', armR: [200 + Math.sin(t * 12) * 26, -430], handR: 'point', brow: -1, smile: -.2, lean: .1, look: [1, 0] });
    if (!lec) { [T(36), T(37)].forEach((x, i) => slam(c, i ? 'REAL NICE!' : 'NICE!', 300 + i * 420, 130 + i * 120, 80, x, t, { rot: -.06 + i * .1 })); for (let i = 0; i < 3; i++) if (clap > .9) txt(c, '✸', 560 + (i - 1) * 60, 500 - i * 10, { font: 'Mono', size: 50, fill: COL.yel }); errTag(c, 1380, 250, 38, t > T(38) ? 'lovely. little. maid.' : ''); }
    else { slam(c, 'BEHAVE!', 1120, 230, 150, wt(40, -1), t, { fill: COL.red }); errTag(c, 1050, 110, 40, 'MANNERS.EXE NOT FOUND'); }
    fxE(t); hit(t, wt(40, -1), .8); FX.fade = ss(u, 0, .12); }, 'nice');

  /* ---------- 41-44  couple of planets / step between creations ---------- */
  SH(41, 43, (c, t, u) => { c.fillStyle = '#07070d'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.03 + u * .02);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.3 + hash2(i, 9) * .6})`; c.fillRect(hash2(i, 1) * W, hash2(i, 2) * H, 3, 3); }
    planet(c, 620, 560, 250, { sea: '#b0462a', land: '#7a2a16', seed: 3, crack: 1, dead: .5, bite: .9 * ss(u, .2, .7), biteA: -.4 }); planet(c, 1250, 420, 150, { sea: '#b6763a', land: '#7a4a20', seed: 7, crack: 1, dead: .4, bite: .8 * ss(u, .5, 1), biteA: 2.4 });
    solverGlyph(c, 620, 560, 120, t, { glow: 1 }); solverGlyph(c, 1250, 420, 70, -t, { glow: 1 });
    if (t > T(42)) { for (let i = 0; i < 60; i++) { const k = (t - T(42)) * (.5 + hash2(i, 4) * .6), x = hash2(i, 1) * W, y = -40 + k * 900 + Math.sin(k * 9 + i) * 30; c.save(); c.translate(x, y); c.rotate(k * 8 + i); c.fillStyle = [COL.red, COL.yel, COL.blu, '#fff'][i % 4]; c.fillRect(-10, -5, 20, 10); c.restore(); }
      c.save(); c.translate(W / 2, 880); c.rotate(-.04); c.fillStyle = COL.yel; c.fillRect(-560, -70, 1120, 140); c.strokeStyle = '#0a0a0d'; c.lineWidth = 8; c.strokeRect(-560, -70, 1120, 140); txt(c, 'CONGRATULATIONS!', 0, 6, { font: 'RubikMono', size: 84, fill: '#0a0a0d' }); c.restore(); txt(c, '(two whole planets. wow.)', W / 2, 1000, { font: 'Mono', size: 36, fill: '#aaa' }); }
    E(c, t, { x: 1680, y: 1120, s: 1.5, rim: true, armL: 'shrug', armR: 'shrug', smile: 1, squint: .4, look: [-1, -.2], glitch: .3 });
    FX.vig = .4; FX.hal = .35; FX.splitX = 2 + pulse(t) * 5; hit(t, T(42), .6); }, 'planets');
  SH(43, 45, (c, t, u) => { antiVoid(c, t, { chips: 10 }); const k = clamp(u / (T(45) - T(43))); cam(c, W / 2, H / 2, 1.02);
    const AU = [['UNDERTALE', '#1b1b22', '#f4f4f6'], ['UNDERSWAP', '#bfe9ff', '#1c63b0'], ['UNDERFELL', '#2a0508', COL.red], ['OUTERTALE', '#0b1030', '#cfd8f0'], ['UNDERNOVELA', '#ffb14a', '#7a1c5a'], ['???', '#111', COL.amber]];
    AU.forEach((a, i) => { const x = 180 + i * 312, y = 250 + Math.sin(t * 1.5 + i) * 10, w = 270, h = 560; c.save(); c.translate(x, y); c.rotate(Math.sin(t + i) * .02); c.fillStyle = a[1]; c.fillRect(-w / 2, 0, w, h); c.save(); c.beginPath(); c.rect(-w / 2, 0, w, h); c.clip();
      if (i === 3) for (let j = 0; j < 30; j++) { c.fillStyle = '#fff'; c.fillRect(-w / 2 + hash2(j, i) * w, hash2(j, i + 1) * h, 3, 3); } if (i === 1) for (let j = 0; j < 6; j++) { starPath(c, -w / 2 + hash2(j, 5) * w, hash2(j, 6) * h, 20, 4, .3); c.fillStyle = '#fff'; c.fill(); } if (i === 2) { c.fillStyle = '#5a0810'; c.fillRect(-w / 2, h * .6, w, h); } if (i === 4) { ell(c, 0, h * .35, 70, 70); c.fillStyle = '#fff2c9'; c.fill(); } if (i === 0) { c.fillStyle = '#f4f4f6'; c.fillRect(-w / 2, h * .7, w, 8); } if (i === 5) solverGlyph(c, 0, h / 2, 80, t, {});
      c.restore(); c.strokeStyle = '#0a0a0d'; c.lineWidth = 8; c.strokeRect(-w / 2, 0, w, h); txt(c, a[0], 0, h + 40, { font: 'Mono', size: 30, fill: '#0a0a0d' }); c.restore(); });
    const ex = lerp(-100, 2020, k); E(c, t, { x: ex, y: 900, s: 1.15, legs: 'walk', armL: 'pocket', armR: 'strings', smile: 1, look: [1, 0], lean: .06 }); for (let i = 0; i < 6; i++) if (ex > 180 + i * 312) stringLine(c, 180 + i * 312, 250, 180 + i * 312 + 40, -60, t, { seed: i });
    slam(c, 'ALTERNATE CRE-CRE-CREATIONS', W / 2, 130, 70, T(44), t, { jit: 8 }); fxE(t); }, 'creations');

  /* ---------- 45-49  you eat the world, I delete timelines / don't need to wear my victims ---------- */
  SH(45, 47, (c, t, u) => { const sx = W / 2; const del = ss(t, wt(46, 1), wt(46, 1) + .9);
    antiVoid(c, t); c.save(); c.beginPath(); c.rect(-200, -200, sx + 200, H + 400); c.clip(); blackVoid(c, t, { glow: .6, gx: 480, gy: 500 });
    planet(c, 480, 470, 230, { seed: 5, bite: ss(t, T(45), T(45) + .5) * 1.1, biteA: -.2, crack: .6 }); faceC(c, t, 300, 770, 1.5, { tent: .4, rim: '#6b4d1a', grin: .9, look: [.6, -.6], tilt: -.2 }); txt(c, 'EAT', 480, 130, { font: 'OrbitronX', size: 120, fill: COL.amber }); c.restore();
    // his half: a folder of timelines, struck out one per stutter ("t- t- ti- timeline-ines!")
    const D = [wt(46, 1) + .14, wt(46, 2), wt(46, 2) + .14, wt(46, 2) + .32, wt(46, 3), wt(46, 3) + .27, wt(46, 3) + .55]; let left = D.length;
    c.save(); c.beginPath(); c.rect(sx, -200, W, H + 400); c.clip(); winBox(c, 1040, 170, 800, 470, 'timelines\\'); c.save(); c.beginPath(); c.rect(1044, 216, 792, 420); c.clip();
    D.forEach((d0, i) => { const y = 262 + i * 54, d = t - d0, gone = d > 0, sh = gone && d < .16 ? jit(t, i + 3, 1) * 18 : 0; if (gone) left--;
      txt(c, 'timeline_' + String(994 + i).padStart(4, '0'), 1066, y, { font: 'Mono', size: 30, fill: gone ? '#b9bcc6' : '#0a0a0d', align: 'left' });
      c.strokeStyle = gone ? '#c9ccd4' : COL.blu; c.lineWidth = gone ? 3 : 6; if (gone) c.setLineDash([6, 10]); c.beginPath(); c.moveTo(1330 + sh, y); for (let j = 1; j <= 8; j++) c.lineTo(1330 + j * 40 + sh, y + (gone ? 0 : Math.sin(t * 4 + i + j) * 3)); c.stroke(); c.setLineDash([]);
      if (!gone) for (let j = 0; j < 5; j++) { ell(c, 1350 + j * 70, y + Math.sin(t * 4 + i + j * 1.75 + .5) * 3, 9, 9); c.fillStyle = [COL.red, COL.yel, '#0a0a0d'][(i + j) % 3]; c.fill(); }
      else { c.fillStyle = COL.red; c.fillRect(1060, y - 3, 600 * clamp(d / .08), 6); txt(c, 'DELETED', 1822, y, { font: 'RubikMono', size: 24, fill: COL.red, align: 'right' }); if (d < .22) errGlitch(c, 1440, y, 760, 50, t, 2.2, 0); } });
    c.restore(); txt(c, left + ' left', 1780, 194, { font: 'Mono', size: 26, fill: left ? '#fff' : COL.yel, align: 'right' });
    if (t > T(46)) { hudBox(c, 990, 668, 460, 104, { col: '#0a0a0d', fill: '#fff', lw: 4 }); txt(c, 'DELETE FOREVER?', 1136, 720, { font: 'Mono', size: 28, fill: '#0a0a0d' }); c.fillStyle = del > 0 ? COL.red : '#ccc'; c.fillRect(1284, 696, 146, 48); txt(c, 'YES', 1357, 721, { font: 'RubikMono', size: 30, fill: '#fff' }); }
    E(c, t, { x: 1730, y: 1290, s: 1.5, armL: [-150, -470], handL: 'point', armR: 'pocket', smile: 1, look: [-.4, -.6], glitch: .3 }); slam(c, 'DELETE', 1440, 96, 100, wt(46, 1), t, { fill: COL.red }); c.restore();
    c.fillStyle = COL.red; c.fillRect(sx - 6, -200, 12, H + 400); fxE(t); hit(t, wt(46, 1), .8); D.slice(1, -1).forEach(d0 => hit(t, d0, .3, .12)); hit(t, D[D.length - 1], .7); }, 'eat-delete');
  SH(47, 50, (c, t, u) => { antiVoid(c, t); const low = t < T(48); cam(c, W / 2, H / 2 + (low ? 60 : 0), 1.03 + u * .01);
    shadow(c, 700, 1000, 300); // looming Error, small Cyn; behind her a hollow "costume" outline on a hanger
    if (!low) { c.save(); c.globalAlpha = .55 * ss(t, T(48), T(48) + .3); c.setLineDash([16, 12]); c.strokeStyle = '#0a0a0d'; c.lineWidth = 5; c.translate(1560, 960); c.scale(1.05, 1.05); c.beginPath(); c.ellipse(0, -400, 52, 58, 0, 0, TAU); c.moveTo(-40, -346); c.lineTo(40, -346); c.lineTo(52, -230); c.lineTo(120, -60); c.lineTo(-120, -60); c.lineTo(-52, -230); c.closePath(); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(0, -470); c.lineTo(0, -520); c.moveTo(-80, -458); c.lineTo(0, -486); c.lineTo(80, -458); c.stroke(); c.restore(); errTag(c, 1560, 380, 30, 'worn: 1 (one) human'); }
    Cy(c, t, { x: 1500, y: 1000, s: .95, tent: .25, tilt: .18, look: [-.6, -.4] });
    E(c, t, { x: 700, y: 1010, s: low ? 1.9 : 2.0, armL: low ? 'point' : 'chest', armR: low ? 'hip' : 'chest', handL: low ? 'point' : 'open', handR: 'open', flip: low, brow: -.8, smile: .6, look: [.8, .4], lean: .05 });
    slam(c, 'LITTLE PEST', 1420, 200, 90, wt(47, -2), t); slam(c, 'I EXIST', 1400, 220, 130, wt(49, -2), t, { fill: COL.blu }); fxE(t); hit(t, wt(47, -2), .6); hit(t, wt(49, -2), .8); }, 'exist');

  /* ---------- 50-54  Solver of the what? / walking system failure ---------- */
  SH(50, 53, (c, t, u) => { antiVoid(c, t, { chips: 40 }); cam(c, W / 2, H / 2, 1.03 + pulse(t) * .02, Math.sin(t * 9) * .01);
    solverGlyph(c, W / 2, 540, 330, t * 2, { col: '#0a0a0d' }); const qs = [['SOLVER', 'OF THE WHAT?', T(50)], ['THE', 'ABSOLUTE?', T(51)], ['THE', 'FABRIC?', T(52)]];
    qs.forEach((q, i) => { if (t < q[2]) return; const a = [-2.5, -.6, .9][i], k = easeOut((t - q[2]) / .2), x = W / 2 + Math.cos(a) * 560 * k, y = 540 + Math.sin(a) * 330 * k; txt(c, q[1], x, y, { font: 'RubikMono', size: 68, fill: i === 0 ? '#0a0a0d' : COL.red, rot: (i - 1) * .08, stroke: '#fff', lw: 14 }); for (let j = 0; j < 4; j++) txt(c, '?', x + (j - 1.5) * 150 + jit(t, i * 9 + j, 2) * 20, y - 110 + jit(t, i * 5 + j, 2) * 20, { font: 'RubikMono', size: 60, fill: COL.blu }); });
    faceE(c, t, 300, 900, 1.4, { armR: 'shrug', armL: 'shrug', smile: 1, squint: .4, tilt: Math.sin(t * 7) * .1, look: [.8, -.4], glitch: .3 }); fxE(t, 1.5); qs.forEach(q => hit(t, q[2], .5, .22)); }, 'solver-what');
  SH(53, 55, (c, t, u) => { c.fillStyle = COL.blu; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.02 + u * .01);
    txt(c, ':(', 250, 290, { font: 'Mono', size: 260, fill: '#fff', align: 'left' }); txt(c, 'Your SOLVER ran into a problem', 250, 500, { font: 'Mono', size: 54, fill: '#fff', align: 'left' }); txt(c, 'and needs to be thrown away.', 250, 566, { font: 'Mono', size: 54, fill: '#fff', align: 'left' });
    txt(c, 'Stop code: WALKING_SYSTEM_FAILURE', 250, 690, { font: 'Mono', size: 36, fill: '#cfe0ff', align: 'left' }); const ind = t > T(54); txt(c, 'Cause: ' + (ind ? 'INDIGESTION  (≠ MAGIC)' : '...'), 250, 746, { font: 'Mono', size: 36, fill: ind ? COL.yel : '#cfe0ff', align: 'left' }); progressBar(c, 250, 820, 700, 44, clamp(u / 2.4), { col: '#fff', seg: 24 });
    Cy(c, t, { x: 1520, y: 1060, s: 1.5, tent: .3, tilt: .2, rim: '#fff', look: [-.4, 0], mouth: ind ? 'o' : 'smile' }); if (ind) for (let i = 0; i < 3; i++) { const k = ((t - T(54)) * 1.4 + i * .33) % 1; ell(c, 1520, 620, 60 + k * 160, 40 + k * 100); c.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; c.lineWidth = 6; c.stroke(); }
    FX.scan = .3; FX.vig = .3; FX.splitX = 2; FX.glitch = jit(t, 2, 3) > .75 ? .6 : 0; hit(t, T(53), .8); hit(t, wt(54, 1), .5); }, 'bsod');

  /* ---------- 55-59  take your hairbow, flesh off my floor / show to catch / THE AD BEFORE ---------- */
  SH(55, 57, (c, t, u) => { antiVoid(c, t); cam(c, W / 2, H / 2, 1.03); const fl = ss(t, T(56), T(56) + .4);
    c.save(); c.translate(1400, 1000); c.scale(1, .22); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; blobPath(c, Math.cos(a) * 190 * fl, Math.sin(a) * 190 * fl, 150 * fl + 20, i, .4, 10, t * 2); c.fillStyle = i % 2 ? '#5a0d12' : COL.flesh; c.fill(); } c.restore();
    shadow(c, 540, 962, 240); const bowY = t > wt(55, -1) ? Math.min(1, (t - wt(55, -1)) * 2.4) : 0;
    Cy(c, t, { x: 1400, tent: .3, tilt: .14, look: [-.5, 0] }); if (bowY > 0) { reticle(c, 1400, 180, 150, t, { col: COL.red, lw: 6 }); label(c, 'STUPID. HAIRBOW.', 1010, 110, 1330, 170, wt(55, -1), t, { right: true, size: 44 }); }
    E(c, t, { x: 540, armR: [250 + Math.sin(t * 14) * 24, -370], handR: 'open', armL: 'hip', brow: -1, smile: -.2, lean: .12, look: [1, .2] });
    slam(c, 'OFF MY FLOOR!', 700, 190, 96, wt(56, 3), t, { fill: COL.red, rot: -.04 }); fxE(t); hit(t, wt(55, -1), .5); hit(t, wt(56, 3), .8); }, 'floor');
  const adScreen = (c, t, w, h, skip) => { c.fillStyle = '#060504'; c.fillRect(0, 0, w, h); const gr = c.createRadialGradient(w / 2, h * .45, 20, w / 2, h * .45, w * .6); gr.addColorStop(0, 'rgba(255,170,20,.3)'); gr.addColorStop(1, 'rgba(255,170,20,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    drawCyn(c, { x: w / 2, y: h * 1.5, s: h / 420, t, tent: .5, tilt: .2, rim: '#6b4d1a', eyes: 'x' }); c.fillStyle = COL.yel; c.fillRect(w * .03, h * .82, w * .12, h * .1); txt(c, 'AD', w * .09, h * .872, { font: 'RubikMono', size: h * .06, fill: '#0a0a0d' }); txt(c, '0:0' + Math.max(1, 5 - Math.floor(skip)), w * .22, h * .872, { font: 'Mono', size: h * .06, fill: '#fff' });
    c.fillStyle = 'rgba(20,20,24,.9)'; c.fillRect(w * .68, h * .8, w * .32, h * .14); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(w * .68, h * .8, w * .32, h * .14); txt(c, 'Skip Ad ▶|', w * .84, h * .872, { font: 'Mono', size: h * .065, fill: '#fff' }); };
  SH(57, 58, (c, t, u) => { antiVoid(c, t); cam(c, W / 2, H / 2, 1.03); const k = backOut(clamp(u / .35));
    tvSet(c, 1250, lerp(-400, 470, k), 760, 470, t, (cc, w, h) => { cc.fillStyle = '#ffb14a'; cc.fillRect(0, 0, w, h); cc.fillStyle = '#7a1c5a'; cc.fillRect(0, h * .62, w, h); ell(cc, w * .5, h * .34, 90, 90); cc.fillStyle = '#fff2c9'; cc.fill(); txt(cc, 'UNDERNOVELA', w / 2, h * .5, { font: 'Bangers', size: 110, fill: '#fff', stroke: '#7a1c5a', lw: 16, rot: -.05 }); txt(cc, 'season finale — tonight', w / 2, h * .82, { font: 'Mono', size: 34, fill: '#fff2c9' }); });
    shadow(c, 450, 962, 240); E(c, t, { x: 450, armR: 'point', armL: 'cheer', smile: 1, look: [1, -.3], tilt: .08, brow: -.2 }); slam(c, 'SH-SH-SHOW', 500, 170, 84, wt(57, 3), t, { jit: 9 }); fxE(t); hit(t, T(57) + .3, .5); }, 'show');
  shot(T(58), 88.3, (c, t, u) => { c.fillStyle = '#000'; c.fillRect(-200, -200, W + 400, H + 400); const z = 1 + ss(u, 0, .3) * .0; cam(c, W / 2, H / 2, z);
    adScreen(c, t, W, H, (t - T(58)) * 2.2);
    const ws = [wt(58, 3), wt(58, 3) + .28, wt(58, 3) + .52]; ws.forEach((x, i) => slam(c, 'AD', 330 + i * 300, 260, 190, x, t, { fill: COL.yel, stroke: '#0a0a0d', jit: 12 })); slam(c, 'THE AD BEFORE!', W / 2, 520, 150, T(59), t, { fill: '#fff', stroke: '#0a0a0d' });
    // his hand mashing the skip button
    const mash = t > T(59) ? Math.abs(Math.sin((t - T(59)) * 20)) : 0; { const hx = 1560, hy = 1010 - mash * 40; capsule(c, 1900, 1300, hx + 60, hy + 110, 150, '#000', '#2b2f52'); capsule(c, 1900, 1300, hx + 60, hy + 110, 136, '#16161b'); sansHand(c, SKINS.error, hx, hy + 30, -2.1, 'point', 3.2); }
    fxE(t, 1.6); FX.scan = .35; FX.vig = .35; ws.forEach(x => hit(t, x, .7, .2)); hit(t, T(59), 1, .4); hit(t, wt(59, 2), 1, .4); }, 'ad');
  // violent corruption: the ad will not skip — the picture tears and the black comes through
  shot(88.3, T(60), (c, t, u) => { const k = ss(t, 88.3, 90.3), calm = ss(t, 90.3, 90.8);
    if (calm < 1) { c.fillStyle = '#000'; c.fillRect(-200, -200, W + 400, H + 400); adScreen(c, t, W, H, 4.9); hudBox(c, 560, 420, 800, 220, { col: COL.red, fill: 'rgba(10,10,13,.92)', lw: 6 }); txt(c, 'CANNOT SKIP', W / 2, 500, { font: 'RubikMono', size: 84, fill: COL.red }); txt(c, 'this ad is longer than your show.', W / 2, 590, { font: 'Mono', size: 36, fill: '#fff' });
      tendrils(c, t, k * .9, W / 2, H / 2, 16, 2, { w: 60, reach: .95 }); c.fillStyle = `rgba(4,4,5,${k * k})`; c.fillRect(-200, -200, W + 400, H + 400); }
    if (calm > 0) { blackVoid(c, t, { grid: .1 * calm, glow: .5 * calm, gy: 440 }); const open = ss(t, 90.8, 91.3), tilt = ss(t, 91.4, 92.3) * .32; cam(c, W / 2, H / 2, 1 + (t - 90.3) * .02);
      c.save(); c.globalAlpha = open; faceC(c, t, 960, 500, 2.3, { tent: 0, rim: '#6b4d1a', tilt, look: [0, 0], glow: 1.4, mouth: 'flat', eyes: 'x' }); c.restore();
      if (open < 1) { c.save(); c.globalAlpha = ss(t, 90.3, 90.7); cynGlyph(c, 'x', 960 - 97, 482, 48, 1.5); cynGlyph(c, 'x', 960 + 97, 482, 48, 1.5); c.restore(); } }
    FX.blocks = (1 - calm) * (1.2 + k); FX.glitch = (1 - calm) * (.6 + k * .6); FX.splitX = (1 - calm) * (8 + k * 30); FX.wave = (1 - calm) * k * 2; FX.shx = (1 - calm) * jit(t, 1, 1) * 30; FX.shy = (1 - calm) * jit(t, 2, 1) * 22; FX.roll = (1 - calm) * (jit(t, 9, 4) > .6 ? jit(t, 3, 4) * .3 : 0); FX.invert = (1 - calm) * (jit(t, 6, 3) > .7 ? 1 : 0);
    if (calm > 0) { fxC(t); FX.fade = ss(t, 90.3, 90.9) * 1; } hit(t, 90.3, .8, .3); }, 'corruption');
}
function lerpCol(a, b, k) { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k)))).join(',')})`; }
