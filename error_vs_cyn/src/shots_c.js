'use strict';
/* ROUND 3 — Error Sans reboots furious (lines 116-192).  The white void is cracking, everything shakes. */
function shotsC() {
  const RIM = '#6b4d1a', rage = { brow: -1, smile: -.3, glitch: .9, labels: 3 };
  const rageVoid = (c, t, k = .5, o = {}) => { antiVoid(c, t, Object.assign({ tone: 1 - k * .08, chips: 40 }, o)); voidCracks(c, 300, 900, 900, 3, k, '#0a0a0d', 7, 4); voidCracks(c, 1700, 200, 800, 8, k * .8, COL.red, 6, 4); const gr = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); gr.addColorStop(0, 'rgba(216,31,45,0)'); gr.addColorStop(1, `rgba(216,31,45,${.3 * k})`); c.fillStyle = gr; c.fillRect(-300, -300, W + 600, H + 600); };
  const fxR = (t, k = 1) => { fxE(t, 1.4 * k); FX.shx += jit(t, 41, 2) * 5 * k; FX.shy += jit(t, 43, 2) * 4 * k; FX.contrast = 1.1; };
  const haha = (c, t, t0, x, y, n = 6, s = 'HA') => { for (let i = 0; i < n; i++) { const tt = t0 + i * .13; if (t > tt) txt(c, s, x + (i % 3) * 150 + jit(t, i, 2) * 8, y + Math.floor(i / 3) * 110 - (t - tt) * 60, { font: 'RubikMono', size: 96 - i * 6, fill: i % 2 ? COL.red : '#0a0a0d', stroke: '#fff', lw: 10, rot: (i % 3 - 1) * .1, alpha: clamp(1.5 - (t - tt)) }); } };

  /* ---------- 116-117  corrupted reboot -> DON'T TOUCH ME ---------- */
  shot(T(116), T(117), (c, t, u) => { c.fillStyle = '#050506'; c.fillRect(0, 0, W, H);
    const lines = ['ERROR_OS v0.404   (c) nobody', 'memory check ........ CORRUPT', 'personal space ...... VIOLATED', 'restoring last known mood: RAGE']; lines.forEach((s, i) => { if (u > i * .3) txt(c, s, 120, 150 + i * 62, { font: 'Mono', size: 40, fill: i === 3 ? COL.red : '#cfd3da', align: 'left' }); });
    const n = Math.min(5, 1 + Math.floor(u / .3)); for (let i = 0; i < n; i++) txt(c, 'D-', 300 + i * 270 + jit(t, i, 1) * 10, 600 + jit(t, i + 9, 1) * 10, { font: 'RubikMono', size: 210, fill: i % 2 ? COL.red : '#fff' });
    progressBar(c, 300, 800, 1320, 70, [.1, .1, .4, .2, .7, .5, .9, 1][Math.min(7, Math.floor(u / .2))], { col: COL.red, seg: 30 });
    // two sockets lighting up
    const on = ss(u, .9, 1.5); for (const sd of [-1, 1]) { ell(c, 1560 + sd * 110, 230, 70 * on, 80 * on); c.fillStyle = COL.red; c.fill(); }
    FX.blocks = .8; FX.glitch = .6; FX.splitX = 12 + jit(t, 2, 1) * 14; FX.scan = .4; FX.vhs = 1; FX.roll = jit(t, 4, 3) > .5 ? jit(t, 5, 3) * .15 : 0; FX.shx = jit(t, 1, 1) * 12; CAP.yOnce = 950; }, 'reboot');
  shot(T(117), T(118), (c, t, u) => { rageVoid(c, t, .5); cam(c, W / 2, H / 2, 1.06 + u * .03, Math.sin(t * 40) * .008);
    speedLines(c, t, 960, 520, 60, 'rgba(10,10,13,.55)', 480); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + .1; stringLine(c, 960 + Math.cos(a) * 200, 560 + Math.sin(a) * 200, 960 + Math.cos(a) * 1500 * clamp(u * 5), 560 + Math.sin(a) * 1500 * clamp(u * 5), t, { seed: i, w: 4, vib: 5 }); }
    faceE(c, t, 960, 560, 3.3, Object.assign({}, rage, { armL: [-330, -520], armR: [330, -520], handL: 'claw', handR: 'claw', smile: -.6, eyes: 'wide', look: [0, 0], glitch: 1.6 }));
    slam(c, "DON'T", 380, 170, 150, wt(117, 0), t, { fill: '#0a0a0d' }); [0, .25, .5].forEach((d, i) => slam(c, 'TOUCH', 1380 + i * 60, 170 + i * 150, 120, wt(117, 1) + d, t, { fill: COL.red, jit: 14 })); slam(c, 'ME!', 400, 900, 210, wt(117, 2), t, { fill: COL.red, stroke: '#0a0a0d' });
    fxR(t, 1.4); FX.flash = Math.max(0, .8 - u * 4); hit(t, wt(117, 0), 1); hit(t, wt(117, 2), 1.2, .5); }, 'dont-touch');

  /* ---------- 118-121  YOU disgusting little freak / rip that grin apart ---------- */
  SH(118, 120, (c, t, u) => { rageVoid(c, t, .5); cam(c, W / 2, H / 2, 1.04);
    shadow(c, 1440, 992, 200); Cy(c, t, { x: 1440, tent: .3, tilt: .22, look: [-.5, 0], mouth: 'smile', grin: .2 });
    shadow(c, 600, 962, 240); E(c, t, Object.assign({}, rage, { x: 600 + Math.sin(t * 30) * 4, lean: .18, armR: 'point', armL: [-200, -420], handL: 'claw', look: [1, 0] }));
    slam(c, 'Y-Y-YOU!', 420, 180, 130, T(118), t, { fill: COL.red, jit: 12 }); slam(c, 'DISGUSTING', 1150, 150, 80, wt(119, 1), t); slam(c, 'LITTLE FREAK!', 1230, 250, 80, wt(119, 2), t, { fill: COL.red });
    fxR(t); hit(t, T(118), 1); hit(t, wt(119, 3), .8); }, 'freak');
  SH(120, 122, (c, t, u) => { rageVoid(c, t, .55, { chips: 10 }); cam(c, W / 2, H / 2, 1.05 + u * .03); const pull = Math.abs(Math.sin(t * 11)) * .5 + .5;
    faceC(c, t, 960, 380, 3.6, { tent: 0, tilt: .04, grin: .75 + pull * .25, look: [0, .2], flip: false });
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) stringLine(c, 960 + sd * (215 + pull * 14), 530 + i * 12, 960 + sd * 1300, 100 + i * 260, t, { seed: i + sd, w: 5, vib: 6 });
    hud(c, 'grin integrity: 100%', 1250, 880, { t, size: 44, col: '#0a0a0d', glow: 0, k: (t - T(121)) / .6 }); slam(c, 'RIP', 260, 200, 200, wt(120, 1), t, { fill: COL.red }); fxR(t); hit(t, wt(120, 1), 1); hit(t, wt(121, -1), .8); }, 'grin');

  /* ---------- 122-125  your callback ping / not one of your drones ---------- */
  SH(122, 126, (c, t, u) => { rageVoid(c, t, .5); cam(c, W / 2, H / 2, 1.03); const deny = t > T(125);
    shadow(c, 1480, 992, 200); Cy(c, t, { x: 1480, tent: .4, tilt: .16, look: [-.5, 0], armR: 'out' });
    // amber ping rings travelling left, breaking on him
    for (let i = 0; i < 7; i++) { const k = ((t - T(122)) * .9 + i / 7) % 1, r = k * 1150; if (t < T(122)) break; c.save(); c.beginPath(); c.rect(deny ? 760 : 0, 0, W, H); c.clip(); c.strokeStyle = `rgba(255,170,0,${(1 - k) * .9})`; c.lineWidth = 10; c.beginPath(); c.arc(1480, 520, r, Math.PI * .6, Math.PI * 1.4); c.stroke(); c.restore(); }
    [0, .28, .56].forEach((d, i) => { const tt = wt(123, 2) + d; if (t > tt) txt(c, 'PING', 1240 - i * 180, 300 + i * 60, { font: 'OrbitronX', size: 70, fill: COL.amber2, stroke: '#0a0a0d', lw: 10, alpha: clamp(1.6 - (t - tt) * 1.5) }); });
    shadow(c, 520, 962, 240); E(c, t, Object.assign({}, rage, { x: 520, armL: deny ? 'strings' : 'hip', armR: deny ? 'strings' : 'guard', handR: 'open', look: [1, 0], lean: deny ? .1 : -.06 }));
    if (t > T(124) && !deny) for (let i = 0; i < 4; i++) drawDrone(c, { kind: 'worker', x: 760 + i * 130, y: 300, s: .55, t: t + i, eyes: 'x', eyeCol: COL.amber, alpha: .9 }), i === 3 && stamp(c, 'NOT ME', 960, 440, 60, wt(124, 2), t, { rot: -.05 });
    if (deny) { for (let i = 0; i < 9; i++) stringLine(c, 760 + Math.sin(i) * 20, -40, 780 + Math.cos(i * 2) * 30, H + 40, t, { seed: i, w: 5, vib: 6 }); hudBox(c, 780, 150, 620, 170, { col: COL.red, fill: 'rgba(255,255,255,.94)', lw: 7 }); txt(c, 'ACCESS DENIED', 1090, 210, { font: 'RubikMono', size: 58, fill: COL.red }); txt(c, 'host is not a drone', 1090, 276, { font: 'Mono', size: 32, fill: '#0a0a0d' }); slam(c, 'A THING!', 460, 180, 110, wt(125, -1), t, { fill: COL.red }); }
    fxR(t); hit(t, T(125), .9); hit(t, wt(125, -1), .9); }, 'ping');

  /* ---------- 126-129  let's talk about N / break him, boot him up again ---------- */
  SH(126, 128, (c, t, u) => { rageVoid(c, t, .45); cam(c, W / 2, H / 2, 1.03); const nn = t > wt(127, 2);
    for (let i = 0; i < 5; i++) puppet(c, 150 + i * 150, 330 + (i % 2) * 70, 1.2, t, { col: ['#3d73dc', '#d81f2d', '#39d353', '#f7c81c', '#8a3fe0'][i], seed: i });
    shadow(c, 640, 962, 240); E(c, t, Object.assign({}, rage, { x: 640, armL: nn ? 'hip' : [-230, -440], handL: 'open', armR: nn ? 'point' : 'hip', look: [nn ? 1 : -.5, 0], smile: nn ? .8 : -.3 }));
    if (nn) { const k = backOut(clamp((t - wt(127, 2)) / .3)); c.save(); const gr = c.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, 'rgba(255,220,80,.6)'); gr.addColorStop(1, 'rgba(255,220,80,.05)'); c.fillStyle = gr; c.beginPath(); c.moveTo(1340, -100); c.lineTo(1500, -100); c.lineTo(1720, 1000); c.lineTo(1120, 1000); c.closePath(); c.fill(); c.restore();
      drawDrone(c, { kind: 'n', x: 1420, y: lerp(1500, 960, k), s: 1.9, t, eyes: 'happy', tail: 1, bob: Math.sin(t * 5) * 4, armR: [110, -260 + Math.sin(t * 10) * 16] }); slam(c, 'N', 1420, 190, 260, wt(127, -1), t, { fill: COL.yel, stroke: '#0a0a0d' }); errTag(c, 1420, 330, 36, 'serial designation N'); }
    fxR(t, .8); hit(t, wt(127, -1), .9); }, 'n-intro');
  SH(128, 130, (c, t, u) => { c.fillStyle = '#0a0a10'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.04 + u * .01);
    const cyc = (u * 2.6) % 1, broke = cyc < .5, cnt = 1 + Math.floor(u * 2.6) + Math.floor(u * u * 9);
    blackVoid(c, t, { glow: .5, gx: 960, gy: 560 }); drawDrone(c, { kind: 'n', x: 960, y: 1000, s: 2.4, t, eyes: broke ? 'fatal' : 'happy', tilt: broke ? .5 : 0, lean: broke ? .12 : 0, bob: broke ? 14 : 0, rim: '#3a3a44', tail: .8, armL: broke ? [-70, -60] : null, armR: broke ? [70, -60] : null });
    if (broke) { errGlitch(c, 960, 600, 600, 760, t, 2.5, 2); for (let i = 0; i < 2; i++) tentacle(c, i ? 2100 : -180, 200, i ? 1500 : 420, 300, 960 + (i ? 180 : -180), 470, 30, { t, seed: i, rim: RIM, tipK: .8 }); }
    hudBox(c, 1330, 150, 480, 210, { col: broke ? COL.red : '#39d353', fill: 'rgba(6,6,8,.9)', lw: 5 }); txt(c, broke ? 'BREAK' : 'BOOT', 1570, 210, { font: 'RubikMono', size: 60, fill: broke ? COL.red : '#39d353' }); txt(c, 'cycle #' + String(cnt).padStart(4, '0'), 1570, 300, { font: 'Mono', size: 44, fill: '#fff' });
    E(c, t, Object.assign({}, rage, { x: 260, y: 1120, s: 1.3, rim: true, armR: 'point', look: [1, -.2] })); fxR(t, .9); FX.vig = .45; FX.hal = .35; if (cyc < .08 || (cyc > .5 && cyc < .58)) { FX.glitch = 1; FX.splitX = 20; } }, 'n-break');

  /* ---------- 130-134  big brother ×3 / he makes one choice, you make another ---------- */
  SH(130, 133, (c, t, u) => { c.fillStyle = '#0a0a10'; c.fillRect(-200, -200, W + 400, H + 400); blackVoid(c, t, { glow: .5, gx: 900, gy: 600 }); const lv = t < T(131) ? 0 : t < T(132) ? 1 : 2; cam(c, W / 2, H / 2, 1.03 + lv * .04);
    drawDrone(c, { kind: 'n', x: 1180, y: 1010, s: 2.2, t, eyes: lv === 2 ? 'sad' : 'oval', rim: '#3a3a44', tail: .7, look: [-.8, .4], armL: [-120, -100] });
    drawDrone(c, { kind: 'maid', x: 760, y: 1010, s: 1.5 + lv * .12, t, eyes: lv === 2 ? 'x' : 'hollow', rim: RIM, tilt: .15 + lv * .12, armR: [150, -150], look: [.8, -.4] });
    [T(130), T(131), T(132)].forEach((tt, i) => { if (t < tt) return; const k = backOut(clamp((t - tt) / .2)); c.save(); c.translate(430 - i * 30, 330 - i * 60 + i * i * 20); c.scale(k * (1 + i * .35), k * (1 + i * .35)); c.rotate(-.06 * i); c.fillStyle = i === 2 ? '#1a0507' : '#f4f4f6'; rrect(c, -230, -64, 460, 128, 30); c.fill(); c.strokeStyle = i === 2 ? COL.amber : '#0a0a0d'; c.lineWidth = 5; c.stroke(); txt(c, i === 2 ? 'BIG BROTHER.' : 'big brother.', 0, 4, { font: 'Mono', size: 54, fill: i === 2 ? COL.amber : '#0a0a0d' }); c.restore(); });
    if (lv === 2) for (let i = 0; i < 3; i++) tentacle(c, 760, 760, 500 + i * 200, 300, 1040 + i * 110, 520 + i * 70, 22, { t, seed: i, rim: RIM, tipK: .8 });
    fxR(t, .7); FX.vig = .45; FX.hal = .35; [T(130), T(131), T(132)].forEach(x => hit(t, x, .6, .2)); }, 'big-brother');
  SH(133, 135, (c, t, u) => { c.fillStyle = '#0a0a10'; c.fillRect(-200, -200, W + 400, H + 400); blackVoid(c, t, { glow: .4 }); cam(c, W / 2, H / 2, 1.03); const sw = ss(t, T(134), T(134) + .35), cx = lerp(690, 1230, sw);
    hudBox(c, 360, 170, 1200, 520, { fill: 'rgba(8,8,12,.94)', col: '#cfd3da' }); txt(c, 'N.decide()', 960, 240, { font: 'Mono', size: 50, fill: '#cfd3da' });
    for (const i of [0, 1]) { const x = 690 + i * 540, sel = i === (sw > .5 ? 1 : 0); c.fillStyle = sel ? (i ? COL.amber : '#39d353') : '#22232b'; rrect(c, x - 220, 360, 440, 150, 16); c.fill(); txt(c, i ? "CYN'S CHOICE" : 'HIS CHOICE', x, 438, { font: 'RubikMono', size: 44, fill: sel ? '#0a0a0d' : '#777' }); }
    if (sw > 0) tentacle(c, 2100, 900, 1700, 760, cx + 70, 600, 30, { t, seed: 2, rim: RIM, tipK: .9 }); else { ell(c, cx, 600, 22, 22); c.fillStyle = '#eef0f3'; c.fill(); }
    txt(c, sw > .5 ? 'overridden.' : 'selected.', 960, 630, { font: 'Mono', size: 40, fill: sw > .5 ? COL.red : '#39d353' });
    drawDrone(c, { kind: 'n', x: 420, y: 1100, s: 1.5, t, eyes: sw > .5 ? 'sad' : 'happy', rim: '#3a3a44', look: [.8, -.6] }); E(c, t, Object.assign({}, rage, { x: 1640, y: 1150, s: 1.3, rim: true, armL: 'point', look: [-1, -.4], flip: false })); fxR(t, .8); FX.vig = .45; hit(t, T(134), .8); }, 'choice');

  /* ---------- 135-138  kept his personality because watching was fun / he wants to run ---------- */
  SH(135, 137, (c, t, u) => { blackVoid(c, t, { glow: .9, gy: 420, gr: 900 }); cam(c, W / 2, H / 2, 1.03 + u * .012);
    faceC(c, t, 960, 330, 4.2, { tent: 0, rim: RIM, tilt: 0, look: [0, .7], eyes: 'x', glow: 1.5, flip: false, alpha: .85 });
    // N under a glass dome
    c.fillStyle = '#3a2a1c'; c.fillRect(700, 940, 520, 50); drawDrone(c, { kind: 'n', x: 960, y: 940, s: 1.45, t, eyes: 'happy', bob: Math.sin(t * 6) * 5, armL: [-90, -200 + Math.sin(t * 8) * 20], armR: [90, -200 - Math.sin(t * 8) * 20] });
    c.strokeStyle = 'rgba(220,235,255,.8)'; c.lineWidth = 6; c.beginPath(); c.moveTo(720, 940); c.lineTo(720, 620); c.arc(960, 620, 240, Math.PI, 0); c.lineTo(1200, 940); c.stroke(); c.fillStyle = 'rgba(200,225,255,.08)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(960, 620, 200, Math.PI * 1.15, Math.PI * 1.4); c.stroke();
    hud(c, 'personality: KEPT', 1300, 800, { t, size: 40, k: u / .6 }); hud(c, 'reason: entertainment', 1300, 860, { t, size: 40, k: (t - T(136)) / .6 }); fxR(t, .6); FX.vig = .5; FX.hal = .45; }, 'jar');
  SH(137, 139, (c, t, u) => { const run = t > T(138); rageVoid(c, t, .3, { tone: .96 }); cam(c, W / 2, H / 2, 1.03);
    if (!run) { cam(c, W / 2, H / 2, 1 + u * .08); drawDrone(c, { kind: 'n', x: 960, y: 1260, s: 3.4, t, eyes: 'wide', tilt: -.06 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.strokeStyle = 'rgba(10,10,13,.7)'; c.lineWidth = 8; c.beginPath(); c.moveTo(960 + Math.cos(a) * 560, 500 + Math.sin(a) * 420); c.lineTo(960 + Math.cos(a) * 760, 500 + Math.sin(a) * 600); c.stroke(); } errTag(c, 960, 130, 56, 'MEMORY RESTORED'); }
    else { const k = clamp((t - T(138)) / 2.1); // he runs left; her shadow fills the right
      const g2 = c.createLinearGradient(700, 0, W, 0); g2.addColorStop(0, 'rgba(4,4,5,0)'); g2.addColorStop(1, 'rgba(4,4,5,.96)'); c.fillStyle = g2; c.fillRect(-200, -200, W + 400, H + 400); faceC(c, t, 1560, 420, 3.2, { tent: 0, rim: RIM, eyes: 'x', glow: 1.6, look: [-.9, .3], grin: .5 }); tendrils(c, t, .3 + k * .35, lerp(1000, 300, k), 700, 9, 6, { w: 34, rim: RIM, reach: .8 });
      drawDrone(c, { kind: 'n', x: lerp(1000, 120, k), y: 960, s: 1.5, t: t * 2.4, eyes: 'sad', walk: true, flip: true, lean: -.2, tail: .6, armL: [-90, -230], armR: [80, -130] }); for (let i = 0; i < 5; i++) txt(c, '—', lerp(1000, 120, k) + 170 + i * 70, 700 + i * 44, { font: 'Mono', size: 60, fill: '#0a0a0d', alpha: .5 });
      slam(c, 'RUN!', 520, 240, 240, wt(138, -1), t, { fill: COL.red }); }
    fxR(t, 1.1); hit(t, T(137), .5); hit(t, wt(138, -1), 1.1, .5); }, 'run');

  /* ---------- 139-142  my dolls don't need a memory wipe / an entire backup folder ---------- */
  SH(139, 141, (c, t, u) => { rageVoid(c, t, .4); cam(c, W / 2, H / 2, 1.03);
    for (let i = 0; i < 9; i++) puppet(c, 180 + i * 195, 380 + (i % 2) * 90, 1.35, t, { col: ['#3d73dc', '#d81f2d', '#39d353', '#f7c81c', '#8a3fe0', '#ff8a2a', '#19d7e8', '#e9e9e9', '#ff4fb0'][i], seed: i, sway: .4 });
    shadow(c, 960, 1002, 260); E(c, t, Object.assign({}, rage, { x: 960, y: 1000, s: 1.3, armL: 'strings', armR: 'strings', smile: 1, squint: .3, look: [0, -.3], cheek: true })); haha(c, t, T(139) - 1.0, 1300, 700, 5, 'HA');
    stamp(c, 'NO WIPE NEEDED', 460, 800, 64, wt(139, -1), t, { col: COL.blu, rot: -.07 }); fxR(t); hit(t, wt(140, -1), .7); }, 'dolls');
  SH(141, 143, (c, t, u) => { c.fillStyle = '#1b2a4a'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.03 + u * .012); winBox(c, 180, 110, 1560, 860, 'C:\\SOLVER\\brother\\backups\\', { bar: '#3a3a44' });
    const n = Math.min(21, Math.floor(u * 12)); for (let i = 0; i < n; i++) { const x = 330 + (i % 7) * 210, y = 280 + Math.floor(i / 7) * 220; folder(c, x, y, 1.15, i === 20 ? 'N_FINAL_final(2)' : 'N_backup_' + String(i + 1).padStart(3, '0')); }
    txt(c, n + ' items — personality.bak, memories.wiped', 960, 930, { font: 'Mono', size: 30, fill: '#0a0a0d' });
    faceE(c, t, 1700, 900, 1.5, Object.assign({}, rage, { rim: true, armL: 'point', smile: 1, look: [-1, -.3], flip: false })); fxR(t, .8); FX.vig = .3; hit(t, wt(142, -1), .7); }, 'backup');

  /* ---------- 143-146  the Exponential End? / spoiled little dumpster pet ---------- */
  SH(143, 145, (c, t, u) => { blackVoid(c, t, { glow: 1, gy: 480 }); cam(c, W / 2, H / 2, 1.03 + u * .02); solverGlyph(c, 960, 470, 380, t, { alpha: .5, glow: 1 });
    txt(c, 'THE', 960, 300, { font: 'OrbitronX', size: 80, fill: COL.amber, sp: 30 }); txt(c, 'EXPONENTIAL', 960, 450, { font: 'OrbitronX', size: 150, fill: COL.amber, sp: 8 }); txt(c, 'END', 960, 620, { font: 'OrbitronX', size: 190, fill: '#fff6d0', sp: 40 });
    if (t > T(144)) { const k = clamp((t - T(144)) / .5); c.strokeStyle = COL.red; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(260, 380); c.lineTo(lerp(260, 1660, k), 520 + Math.sin(k * 20) * 30); c.stroke(); txt(c, '"fancy."', 1500, 800, { font: 'Mono', size: 70, fill: '#fff', rot: -.08 }); }
    E(c, t, Object.assign({}, rage, { x: 300, y: 1160, s: 1.4, rim: true, armR: [220, -430], handR: 'point', look: [1, -.4], smile: .6 })); fxR(t, .8); FX.vig = .5; FX.hal = .5; hit(t, T(144), .8); }, 'exp-end');
  SH(145, 147, (c, t, u) => { rageVoid(c, t, .4); cam(c, W / 2, H / 2, 1.03); const fit = t > T(146);
    // dumpster with a tantrum inside
    c.fillStyle = '#2f6b3a'; c.strokeStyle = '#0a0a0d'; c.lineWidth = 7; c.beginPath(); c.moveTo(900, 600); c.lineTo(1640, 600); c.lineTo(1580, 990); c.lineTo(960, 990); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#24522c'; c.fillRect(880, 570, 780, 44); c.strokeRect(880, 570, 780, 44); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1010 + i * 160, 630); c.lineTo(1030 + i * 150, 970); c.stroke(); }
    c.save(); c.beginPath(); c.rect(600, -200, 1400, 772); c.clip(); const sh = fit ? Math.sin(t * 34) * 16 : 0; drawDrone(c, { kind: 'maid', x: 1270 + sh, y: 740, s: 1.7, t, eyes: fit ? 'angry' : 'hollow', tilt: fit ? Math.sin(t * 28) * .2 : .1, armL: fit ? [-150, -300 + Math.sin(t * 30) * 70] : null, armR: fit ? [150, -300 - Math.sin(t * 30) * 70] : null, eyeCol: COL.amber }); c.restore();
    c.save(); c.translate(1270, 800); c.rotate(-.04); c.fillStyle = '#fff'; c.fillRect(-190, -50, 380, 100); c.strokeRect(-190, -50, 380, 100); txt(c, 'DUMPSTER PET', 0, 4, { font: 'RubikMono', size: 38, fill: '#0a0a0d' }); c.restore();
    if (fit) for (let i = 0; i < 8; i++) { const a = -Math.PI * (i + .5) / 8, r = 330 + ((t * 300 + i * 50) % 200); txt(c, ['!', '#', '@', '!!'][i % 4], 1270 + Math.cos(a) * r, 520 + Math.sin(a) * r * .8, { font: 'RubikMono', size: 60, fill: COL.amber2, stroke: '#0a0a0d', lw: 8 }); }
    shadow(c, 440, 962, 240); E(c, t, Object.assign({}, rage, { x: 440, armR: 'point', armL: 'hip', smile: .9, squint: .3, look: [1, .1] })); slam(c, 'SPOILED', 460, 170, 100, wt(145, 2), t); fxR(t); hit(t, T(146), .6); }, 'dumpster');

  /* ---------- 147-150  couldn't grab a scalpel / hold his core / lost to a DOOR ---------- */
  SH(147, 149, (c, t, u) => { blackVoid(c, t, { glow: .5 }); cam(c, W / 2, H / 2, 1.03); const core = t > T(148), k = clamp((t - (core ? T(148) : T(147))) / 1.1);
    for (let i = 0; i < 3; i++) tentacle(c, 2200, 300 + i * 260, 1500, 200 + i * 200, 1100 - k * 60 + i * 30, 430 + i * 60 + Math.sin(t * 9 + i) * 20, 34, { t, seed: i, rim: RIM, wob: 20 });
    const fx = 900 - k * 380, fy = 480 + k * k * 620; c.save(); c.translate(fx, fy); c.rotate(k * 7);
    if (!core) { c.fillStyle = '#cfd6de'; c.beginPath(); c.moveTo(-150, -8); c.lineTo(10, -8); c.lineTo(10, 8); c.lineTo(-150, 8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(10, -14); c.quadraticCurveTo(110, -20, 150, 6); c.lineTo(10, 14); c.closePath(); c.fillStyle = '#f4f4f6'; c.fill(); c.strokeStyle = '#555'; c.lineWidth = 3; c.stroke(); }
    else { const gr = c.createRadialGradient(0, 0, 6, 0, 0, 150); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(.4, COL.amber); gr.addColorStop(1, 'rgba(255,170,0,0)'); c.fillStyle = gr; c.fillRect(-160, -160, 320, 320); ell(c, 0, 0, 54, 54); c.fillStyle = '#fff6d0'; c.fill(); c.strokeStyle = COL.amber2; c.lineWidth = 6; c.stroke(); }
    c.restore(); txt(c, core ? 'core: DROPPED' : 'scalpel: MISSED', 420, 180, { font: 'Mono', size: 60, fill: COL.red }); txt(c, 'grip strength: embarrassing', 420, 250, { font: 'Mono', size: 34, fill: '#cfd3da' });
    E(c, t, Object.assign({}, rage, { x: 300, y: 1150, s: 1.35, rim: true, armR: 'shrug', armL: 'shrug', smile: 1, look: [1, -.4] })); fxR(t, .9); FX.vig = .45; FX.hal = .4; hit(t, T(148), .6); }, 'scalpel');
  SH(149, 151, (c, t, u) => { const dr = t > wt(150, 4) - .05; blackVoid(c, t, { glow: 1, gx: 1300, gy: 500 }); cam(c, W / 2, H / 2, 1.03);
    if (!dr) { solverGlyph(c, 1280, 500, 430, t * 2, { glow: 1.5 }); tendrils(c, t, .75, 1280, 500, 12, 3, { w: 44, rim: RIM, reach: .5 }); txt(c, 'ALL THAT POWER', 620, 240, { font: 'OrbitronX', size: 80, fill: COL.amber }); }
    else { const ds = [wt(150, 4), wt(150, 4) + .34, wt(150, 4) + .68], last = ds.filter(x => t >= x).pop(), kk = clamp((t - last) / .12); c.fillStyle = '#d9dbe2'; c.fillRect(-200, -200, W + 400, H + 400);
      tentacle(c, 1500, 600, 1300, 520, 1060 + (1 - kk) * 60, 560, 40, { t, seed: 1, wob: 30 * (1 - kk), tip: false }); door(c, 960, 1010, 520, 900, (1 - kk) * .5, { col: '#6b7280', frame: '#2a2a33' });
      if (kk >= 1) { for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * .3; c.strokeStyle = '#0a0a0d'; c.lineWidth = 8; c.beginPath(); c.moveTo(1230 + Math.cos(a) * 40, 520 + Math.sin(a) * 300); c.lineTo(1230 + Math.cos(a) * 130, 520 + Math.sin(a) * 380); c.stroke(); } txt(c, 'ow.', 1500, 700, { font: 'Mono', size: 50, fill: '#8a6a2a' }); }
      ds.forEach((x, i) => { slam(c, 'DOOR', 300 + i * 90, 220 + i * 250, 150, x, t, { fill: COL.red, stroke: '#0a0a0d' }); hit(t, x, 1.1, .25); }); }
    fxR(t, dr ? 1.2 : .7); FX.vig = .4; }, 'door');

  /* ---------- 151-155  UZI / hologram / she saw through that ---------- */
  SH(151, 154, (c, t, u) => { const uz = t > T(152); c.fillStyle = '#12061f'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.04 + pulse(t) * .02);
    c.save(); c.translate(960, 600); c.rotate(-t * .4); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#2a0f4a' : '#3d1870'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1700, i * TAU / 16, (i + 1) * TAU / 16); c.closePath(); c.fill(); } c.restore();
    if (!uz) { const n = Math.min(3, 1 + Math.floor((t - wt(151, 1)) / .2)); for (let i = 0; i < n; i++) txt(c, 'U-', 520 + i * 320 + jit(t, i, 1) * 12, 520 + jit(t, i + 3, 1) * 12, { font: 'RubikMono', size: 260, fill: '#b06bff', stroke: '#0a0a0d', lw: 20 }); }
    else { const k = backOut(clamp((t - T(152)) / .25)); drawDrone(c, { kind: 'uzi', x: 960, y: lerp(1700, 1080, k), s: 2.9, t, eyes: 'angry', armL: [-40, -150], armR: [40, -150], tilt: -.08, bob: -pulse(t) * 10 }); slam(c, 'UZI!', 420, 240, 200, T(152), t, { fill: '#b06bff', stroke: '#0a0a0d' }); if (t > T(153)) errTag(c, 1480, 300, 44, '"that little brat"'); txt(c, 'bite me.', 1500, 760, { font: 'Mono', size: 60, fill: '#fff', alpha: ss(t, wt(153, 2), wt(153, 2) + .2), rot: .06 }); }
    FX.vig = .4; FX.hal = .4; FX.splitX = 3 + pulse(t) * 9; FX.glitch = !uz ? .8 : (jit(t, 2, 3) > .8 ? .5 : 0); FX.blocks = !uz ? .7 : 0; hit(t, T(152), 1.1); }, 'uzi');
  SH(154, 156, (c, t, u) => { blackVoid(c, t, { glow: .5 }); cam(c, W / 2, H / 2, 1.03); const saw = ss(t, T(155), T(155) + .3);
    // the hologram: a "normal girl" projected in front of the real thing
    Cy(c, t, { x: 1180, y: 1020, s: 1.3, rim: RIM, tent: .6, eyes: 'x', tilt: .2, alpha: .35 + saw * .65, grin: saw * .6 });
    if (saw < 1) { c.save(); c.globalAlpha = (1 - saw) * (.75 + jit(t, 4, 2) * .2); girlSil(c, 1180 + jit(t, 5, 3) * (4 + saw * 40), 1020, 1.5, '#39d9ff', { eye: '#fff', eye2: true }); c.globalCompositeOperation = 'destination-out'; for (let y = 300; y < 1040; y += 14) c.fillRect(800, y + (t * 60 % 14), 800, 5); c.restore(); hud(c, 'hologram.exe — "trust me :)"', 1380, 330, { t, size: 32, col: '#39d9ff', glow: 0, caret: false }); }
    drawDrone(c, { kind: 'uzi', x: 520, y: 1010, s: 1.9, t, eyes: saw > .5 ? 'angry' : 'dead', armR: saw > .5 ? [150, -230] : [40, -150], armL: [-40, -150], look: [.8, 0] });
    if (saw > .5) { slam(c, 'SAW THROUGH THAT', 960, 190, 80, wt(155, 1), t, { fill: '#b06bff', stroke: '#0a0a0d' }); txt(c, 'nope.', 660, 520, { font: 'Mono', size: 64, fill: '#fff' }); errGlitch(c, 1180, 700, 500, 700, t, 2 * (1 - saw) + .3, 0); }
    fxR(t, .8); FX.vig = .45; FX.hal = .4; hit(t, T(155), .9); }, 'hologram');

  /* ---------- 156-159  ate through planets, eaten by your prey / dangling from her backside ---------- */
  SH(156, 158, (c, t, u) => { const eaten = t > T(157); c.fillStyle = '#07070d'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.03 + (eaten ? pulse(t) * .03 : 0));
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${.3 + hash2(i, 9) * .5})`; c.fillRect(hash2(i, 1) * W, hash2(i, 2) * H, 3, 3); }
    if (!eaten) { for (let i = 0; i < 4; i++) planet(c, 330 + i * 300, 420 + (i % 2) * 140, 120, { seed: i + 2, sea: ['#2b6fd6', '#b6763a', '#6b3fa0', '#3fae8a'][i], bite: clamp((t - T(156)) * 4 - i * .7) * 1.1, biteA: .2, dead: .3 }); const k = clamp((t - T(156)) / 1.1); solverGlyph(c, lerp(200, 1560, k), 500, 150, t * 4, { glow: 1.5 }); txt(c, 'nom.', lerp(200, 1560, k), 760, { font: 'Mono', size: 50, fill: COL.amber }); }
    else { const k = clamp((t - T(157)) / .35); drawDrone(c, { kind: 'uzi', x: 760, y: 1500, s: 4.2, t, eyes: 'angry', tilt: .06 }); const gx = lerp(1700, 1080, k), gs = 150 * (1 - ss(t, wt(157, 2), wt(157, 2) + .25)); if (gs > 4) solverGlyph(c, gx, 520, gs, t * 6, { glow: 1.5 }); if (t > wt(157, 2)) { slam(c, 'CHOMP', 1380, 380, 170, wt(157, 2), t, { fill: '#b06bff', stroke: '#fff' }); txt(c, 'prey: 1   predator: 0', 1380, 560, { font: 'Mono', size: 44, fill: '#fff' }); } }
    FX.vig = .45; FX.hal = .4; FX.splitX = 3 + pulse(t) * 6; hit(t, wt(157, 2), 1.1); }, 'eaten');
  SH(158, 160, (c, t, u) => { rageVoid(c, t, .35); const k = clamp(u / (T(160) - T(158))); cam(c, W / 2, H / 2, 1.03);
    const ux = lerp(1300, 760, k), tipX = ux + 420, tipY = 520 + Math.sin(t * 5) * 30; shadow(c, ux, 992, 200);
    tentacle(c, ux + 30, 760, ux + 300, 900, tipX, tipY + 60, 26, { t, seed: 1, tip: false, wob: 10, color: '#15151a' });
    // tiny Cyn head on the tail tip
    c.save(); c.translate(tipX, tipY); c.rotate(Math.sin(t * 5) * .15); c.scale(.62, .62); cynHead(c, { t, eyes: 'x', look: [-.6, .3], talk: clamp(A.vocal(t)), mouth: 'smile' }); c.restore();
    drawDrone(c, { kind: 'uzi', x: ux, y: 990, s: 2.1, t: t * 1.2, eyes: 'dead', walk: true, flip: true, armL: [-70, -120], armR: [70, -120] });
    if (t > T(159)) { const bx = tipX + 20, by2 = 250; c.fillStyle = '#fff'; rrect(c, bx - 250, by2 - 70, 500, 140, 30); c.fill(); c.strokeStyle = '#0a0a0d'; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(bx - 20, by2 + 70); c.lineTo(bx, by2 + 130); c.lineTo(bx + 30, by2 + 70); c.fillStyle = '#fff'; c.fill(); c.stroke(); txt(c, ['that beanie? no.', 'more bows.'][Math.floor((t - T(159)) / .75) % 2], bx, by2 + 4, { font: 'Mono', size: 44, fill: '#0a0a0d' }); }
    faceE(c, t, 260, 900, 1.35, Object.assign({}, rage, { armR: 'point', smile: 1, squint: .5, look: [1, 0], cheek: true })); slam(c, 'DANGLING', 560, 170, 90, wt(158, 2), t); fxR(t); }, 'tail');

  /* ---------- 160-163  THE ABSOLUTE TAIL / THE EXPONENTIAL JOKE / swallowed whole ---------- */
  SH(160, 162, (c, t, u) => { rageVoid(c, t, .5); cam(c, W / 2, H / 2 + Math.abs(Math.sin(t * 15)) * 10, 1.04);
    faceE(c, t, 1420, 620, 2.6, Object.assign({}, rage, { smile: 1, squint: .7, brow: -.2, tilt: Math.sin(t * 15) * .07, cheek: true, armL: 'chest', armR: 'chest', handL: 'open', handR: 'open', look: [-.3, 0] })); haha(c, t, T(160) - .9, 1050, 120, 6);
    c.save(); c.translate(600, 420); c.rotate(-.05); slam(c, 'THE ABSOLUTE', 0, -80, 86, T(160), t, { fill: '#0a0a0d' }); slam(c, 'TAIL!', 0, 60, 200, wt(160, -1), t, { fill: COL.red }); c.restore();
    c.save(); c.translate(620, 800); c.rotate(.04); slam(c, 'THE EXPONENTIAL', 0, -70, 70, T(161), t, { fill: '#0a0a0d' }); slam(c, 'JOKE!', 0, 60, 180, wt(161, -1), t, { fill: COL.blu }); c.restore();
    fxR(t, 1.2); hit(t, wt(160, -1), 1); hit(t, wt(161, -1), 1); CAP.noCue = true; }, 'titles');
  SH(162, 164, (c, t, u) => { blackVoid(c, t, { glow: .5 }); cam(c, W / 2, H / 2, 1.03 + u * .012);
    const ttl = ['ABSOLUTE SOLVER', 'THE EXPONENTIAL END', 'DEVOURER OF WORLDS', 'FABRIC OF THE VOID']; ttl.forEach((s, i) => { const y = 200 + i * 130, k = clamp((t - T(162) - i * .28) / .2); txt(c, s, 760, y, { font: 'OrbitronX', size: 70, fill: COL.amber, alpha: .9 }); if (k > 0) { c.strokeStyle = COL.red; c.lineWidth = 12; c.beginPath(); c.moveTo(260, y); c.lineTo(lerp(260, 1260, k), y + 6); c.stroke(); } });
    stamp(c, 'SWALLOWED WHOLE', 820, 800, 110, wt(163, -2), t, { rot: -.06, col: '#b06bff' }); drawDrone(c, { kind: 'uzi', x: 1600, y: 1030, s: 2.0, t, eyes: 'happy', armR: [60, -120], armL: [-60, -120] }); txt(c, '*burp*', 1600, 330, { font: 'Mono', size: 50, fill: '#fff', alpha: ss(t, wt(163, -1), wt(163, -1) + .2) });
    fxR(t, .9); FX.vig = .45; FX.hal = .4; hit(t, wt(163, -2), 1); }, 'swallowed');

  /* ---------- 164-167  something found you in the garbage / what the catch was ---------- */
  SH(164, 168, (c, t, u) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0a14'); gr.addColorStop(1, '#1a1a2c'); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.03 + u * .01); const catchK = ss(t, T(166), T(166) + .5);
    scrapHeap(c, 620, 1130, 1500, 640, 2, '#0c0c18', '#1e1e34'); const gl = c.createRadialGradient(700, 170, 20, 700, 170, 700); gl.addColorStop(0, 'rgba(255,190,30,.55)'); gl.addColorStop(1, 'rgba(255,190,30,0)'); c.fillStyle = gl; c.fillRect(-200, -200, W + 400, H + 400);
    solverGlyph(c, 700, 190, 150, t, { glow: 1.5 }); // a hand of light reaching down
    c.strokeStyle = 'rgba(255,210,31,.85)'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(700, 330); c.quadraticCurveTo(760, 480, 720, 600); c.stroke(); for (let i = 0; i < 4; i++) { c.lineWidth = 12; c.beginPath(); c.moveTo(712 + i * 6, 600); c.lineTo(690 + i * 24, 664); c.stroke(); }
    drawDrone(c, { kind: 'maid', x: 720, y: 900, s: 1.25, t, eyes: 'hollow', tilt: -.2, look: [0, -1], armR: [40, -300], rim: '#3a3a55' }); hud(c, '"i won\'t throw you out."', 840, 470, { t, size: 36, k: (t - T(165)) / .9 });
    // the contract
    c.save(); c.translate(1420, lerp(1500, 540, easeOut(catchK))); c.rotate(.03); c.fillStyle = '#f2e8cf'; c.fillRect(-280, -400, 560, 800); c.strokeStyle = '#8a6a2a'; c.lineWidth = 5; c.strokeRect(-256, -376, 512, 752); txt(c, 'TERMS', 0, -300, { font: 'Bangers', size: 90, fill: '#3a2a1c' }); for (let i = 0; i < 9; i++) { c.fillStyle = '#b9a98a'; c.fillRect(-210, -210 + i * 44, 420 - (i % 3) * 60, 12); }
    c.strokeStyle = COL.red; c.lineWidth = 6; c.strokeRect(-220, 200, 440, 90); txt(c, 'the catch: everything.', 0, 246, { font: 'Mono', size: 30, fill: COL.red }); txt(c, 'x  cyn', -80, 340, { font: 'Mono', size: 34, fill: '#3a2a1c' }); c.restore();
    if (catchK > .5) { reticle(c, 1420, 790, 150, t, { col: COL.red, lw: 6 }); slam(c, 'THE CATCH?!', 1380, 150, 90, wt(167, 2), t, { fill: '#fff', stroke: '#0a0a0d' }); }
    faceE(c, t, 1820, 980, 1.2, Object.assign({}, rage, { rim: true, armL: 'point', look: [-1, -.3], flip: false })); fxR(t, .7); FX.vig = .5; FX.hal = .45; hit(t, wt(167, 2), .8); }, 'catch');

  /* ---------- 168-172  when you say I / WE / are you pulling strings or a puppet that keeps walking ---------- */
  SH(168, 171, (c, t, u) => { const we = t > T(169); splitVoid(c, t, 960, { rag: 30, chips: 10, glow: .8, gx: 1400, gy: 500 }); cam(c, W / 2, H / 2, 1.04 + u * .012);
    // one face, two halves
    c.save(); c.beginPath(); c.rect(-200, -200, 1160, H + 400); c.clip(); faceC(c, t, 960, 520, 3.2, { tent: 0, eyes: 'x', tilt: 0, look: [0, 0], flip: false }); c.restore();
    c.save(); c.beginPath(); c.rect(960, -200, W, H + 400); c.clip(); faceC(c, t, 960, 520, 3.2, { tent: 0, eyes: 'hollow', rim: RIM, tilt: 0, grin: 1, flip: false }); solverGlyph(c, 1094, 494, 62, t * 3, { glow: 2 }); c.restore();
    c.fillStyle = COL.red; c.fillRect(954, -200, 12, H + 400);
    slam(c, '"I"', 300, 300, 260, wt(168, -1), t, { fill: '#0a0a0d' }); if (we) slam(c, '"WE"', 1620, 300, 220, wt(169, -1), t, { fill: COL.amber }); if (t > T(170)) txt(c, 'WHICH ONE?', 960, 960, { font: 'RubikMono', size: 80, fill: '#fff', stroke: '#0a0a0d', lw: 16, rot: Math.sin(t * 20) * .02 });
    fxR(t); hit(t, wt(168, -1), .8); hit(t, wt(169, -1), .8); CAP.yOnce = 840; }, 'i-we');
  SH(171, 173, (c, t, u) => { blackVoid(c, t, { glow: 1, gy: 160, gr: 800 }); cam(c, W / 2, H / 2, 1.03 + u * .012); const walk = t > T(172);
    solverGlyph(c, 960, 130, 240, t, { glow: 1.5 }); const cx = 960 + (walk ? Math.sin(t * 6) * 60 : 0), out = {};
    Cy(c, t, { x: cx, y: 1030, s: 1.2, rim: RIM, tent: 0, tilt: Math.sin(t * 6) * .12, legs: walk ? 'walk' : 'stand', armL: [-150 + Math.sin(t * 6) * 30, -470], armR: [150 + Math.sin(t * 6 + 2) * 30, -430], handL: 'open', handR: 'open', eyes: 'hollow', mouth: 'flat', out, flip: false, lean: walk ? Math.sin(t * 6) * .06 : 0 });
    c.strokeStyle = COL.amber; c.lineWidth = 3.5; for (const p of [out.handL, out.handR, out.head, [cx - 40, 990], [cx + 40, 990]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(960 + (p[0] - cx) * .3, 250); c.stroke(); }
    E(c, t, Object.assign({}, rage, { x: 320, y: 1100, s: 1.25, rim: true, armR: [200, -520], handR: 'point', look: [.8, -.8] })); txt(c, walk ? 'PUPPET?' : 'PUPPETEER?', 1500, 620, { font: 'RubikMono', size: 76, fill: walk ? COL.red : '#fff', rot: .05 });
    fxR(t, .8); FX.vig = .5; FX.hal = .5; hit(t, T(172), .7); }, 'puppet-q');

  /* ---------- 173-177  CYN?! SOLVER?! who am I addressing / parasite with delusions ---------- */
  SH(173, 176, (c, t, u) => { const f = Math.floor(frameOf(t) / (t < T(175) ? 3 : 2)) % 2, sol = t < T(174) ? 0 : t < T(175) ? 1 : f; c.fillStyle = sol ? '#040405' : '#f4f4f6'; c.fillRect(-200, -200, W + 400, H + 400); cam(c, W / 2, H / 2, 1.05 + pulse(t) * .02, jit(t, 3, 2) * .01);
    if (sol) { solverGlyph(c, 1160, 520, 380, t * 3, { glow: 2 }); } else faceC(c, t, 1160, 500, 2.9, { tent: 0, eyes: 'x', tilt: .1, flip: false });
    // name tag
    c.save(); c.translate(470, 560); c.rotate(-.06); c.fillStyle = COL.red; rrect(c, -330, -230, 660, 460, 30); c.fill(); c.fillStyle = '#fff'; c.fillRect(-330, -70, 660, 250); txt(c, 'HELLO', 0, -164, { font: 'RubikMono', size: 84, fill: '#fff' }); txt(c, 'my name is', 0, -98, { font: 'Mono', size: 34, fill: '#fff' }); txt(c, sol ? 'SOLVER?!' : 'CYN?!', jit(t, 5, 1) * 8, 56, { font: 'RubikMono', size: 110, fill: sol ? COL.amber2 : '#0a0a0d' }); c.restore();
    if (t > T(175)) txt(c, 'WHO THE HELL?!', 960, 130, { font: 'RubikMono', size: 96, fill: COL.red, stroke: sol ? '#000' : '#fff', lw: 16 });
    fxR(t, 1.4); FX.vig = .3; hit(t, T(173), .7, .2); hit(t, T(174), .7, .2); hit(t, wt(175, -1), 1); }, 'who');
  SH(176, 178, (c, t, u) => { rageVoid(c, t, .5); cam(c, W / 2, H / 2, 1.03); const del = t > T(177);
    // a trash can wearing a crown, the glyph squatting inside
    c.fillStyle = '#c9ccd4'; c.strokeStyle = '#0a0a0d'; c.lineWidth = 7; c.beginPath(); c.moveTo(1120, 520); c.lineTo(1640, 520); c.lineTo(1580, 990); c.lineTo(1180, 990); c.closePath(); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1230 + i * 100, 560); c.lineTo(1250 + i * 86, 960); c.stroke(); }
    c.save(); c.beginPath(); c.rect(900, -200, 1000, 720); c.clip(); solverGlyph(c, 1380, 470, 150, t * 2, { col: '#b8860b' }); ell(c, 1340, 440, 16, 20); c.fillStyle = '#0a0a0d'; c.fill(); ell(c, 1420, 440, 16, 20); c.fill(); c.restore();
    if (del) { c.fillStyle = COL.yel; c.beginPath(); c.moveTo(1260, 300); c.lineTo(1290, 210); c.lineTo(1335, 270); c.lineTo(1380, 190); c.lineTo(1425, 270); c.lineTo(1470, 210); c.lineTo(1500, 300); c.closePath(); c.fill(); c.stroke(); c.save(); c.globalAlpha = .5; c.setLineDash([14, 10]); c.strokeStyle = COL.blu; c.lineWidth = 5; c.strokeRect(940, 330, 140, 300); c.setLineDash([]); c.restore(); txt(c, 'host?', 1010, 300, { font: 'Mono', size: 36, fill: COL.blu }); stamp(c, 'DELUSIONS', 1380, 760, 76, wt(177, 1), t, { rot: -.07 }); }
    errTag(c, 1380, 130, 44, 'PARASITE (garbage-dwelling)'); shadow(c, 480, 962, 240); E(c, t, Object.assign({}, rage, { x: 480, armR: 'point', armL: 'hip', look: [1, 0], lean: .1 })); fxR(t); hit(t, wt(177, 1), .8); }, 'delusions');

  /* ---------- 178-181  I don't need another body / face / host / my own damn space ---------- */
  SH(178, 182, (c, t, u) => { const space = t > T(181); rageVoid(c, t, space ? .25 : .5); cam(c, W / 2, H / 2, space ? 1 + (t - T(181)) * .02 : 1.03);
    if (!space) { const items = [['BODY', T(178), wt(178, -1)], ['FACE', T(179), wt(179, -1)], ['HOST', T(180), wt(180, -1)]]; items.forEach(([s, t0, tx], i) => { if (t < t0) return; const x = 1080 + i * 290, y = 430; c.save(); c.translate(x, y); c.strokeStyle = '#0a0a0d'; c.lineWidth = 7; c.fillStyle = '#fff'; rrect(c, -120, -170, 240, 340, 20); c.fill(); c.stroke();
        if (i === 0) { ell(c, 0, -70, 40, 44); c.stroke(); c.beginPath(); c.moveTo(-60, 110); c.lineTo(-40, -10); c.lineTo(40, -10); c.lineTo(60, 110); c.closePath(); c.stroke(); } else if (i === 1) { ell(c, 0, -20, 76, 86); c.stroke(); ell(c, -28, -36, 16, 20); c.fill(); c.stroke(); ell(c, 28, -36, 16, 20); c.stroke(); c.beginPath(); c.arc(0, 6, 40, .2, Math.PI - .2); c.stroke(); } else { drawDrone(c, { kind: 'worker', x: 0, y: 110, s: .7, t, eyes: 'hollow' }); }
        txt(c, s, 0, 140, { font: 'RubikMono', size: 36, fill: '#0a0a0d' }); if (t > tx) { const k = clamp((t - tx) / .1); c.strokeStyle = COL.red; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(-110, -160); c.lineTo(lerp(-110, 110, k), lerp(-160, 160, k)); c.moveTo(110, -160); c.lineTo(lerp(110, -110, k), lerp(-160, 160, k)); c.stroke(); } c.restore(); hit(t, tx, .7, .2); });
      shadow(c, 480, 962, 240); E(c, t, Object.assign({}, rage, { x: 480, armR: [230, -400 + Math.sin(t * 11) * 30], handR: 'open', armL: 'chest', handL: 'open', look: [1, 0] })); slam(c, "I DON'T NEED", 520, 160, 76, T(178), t); }
    else { stringWeb(c, t, 22, 5, .5); shadow(c, 960, 962, 300); E(c, t, Object.assign({}, rage, { x: 960, y: 960, s: 1.6, armL: 'out', armR: 'out', handL: 'open', handR: 'open', smile: .4, look: [0, 0] })); txt(c, 'MY', 400, 300, { font: 'RubikMono', size: 200, fill: '#0a0a0d' }); txt(c, 'OWN', 1520, 300, { font: 'RubikMono', size: 200, fill: '#0a0a0d' }); slam(c, 'DAMN SPACE!', 960, 150, 110, wt(181, -2), t, { fill: COL.red }); hit(t, wt(181, -2), 1); }
    fxR(t); }, 'space');

  /* ---------- 182-185 + gap  STAY BACK / GET AWAY — she keeps coming ---------- */
  shot(T(182), T(186), (c, t, u) => { const k = clamp(u / (T(186) - T(182))), step = Math.floor(k * 14) / 14 + ss((k * 14) % 1, 0, .4) / 14, gap = t > 269.3;
    const cx = lerp(1520, 760, step), ex = lerp(700, 230, ss(k, 0, .75)), sx = cx - 300; splitVoid(c, t, sx, { rag: 80, chips: 30, glow: .7, gx: cx, gy: 500 }); cam(c, W / 2 - k * 60, H / 2, 1.04 + k * .08, gap ? 0 : jit(t, 7, 2) * .006);
    // his strings and bones do nothing
    const out = {}; shadow(c, ex, 962, 220); E(c, t, { x: ex, y: 960, s: 1.45, lean: -.14, armL: gap ? 'guard' : 'strings', armR: gap ? 'guard' : [240, -400 + Math.sin(t * 20) * 30], handR: 'open', handL: gap ? 'open' : 'claw', brow: .6, smile: -.8, eyes: 'wide', look: [1, 0], glitch: 1 + k, labels: 4, out, mute: gap });
    if (!gap) for (let i = 0; i < 12; i++) { const a = -.5 + i * .09 + Math.sin(t * 9 + i) * .05; stringLine(c, out.handR[0], out.handR[1], out.handR[0] + Math.cos(a) * 1800, out.handR[1] + Math.sin(a) * 1800, t, { seed: i, w: 4, vib: 8 }); }
    Cy(c, t, { x: cx, y: 1000, s: 1.36, rim: RIM, tent: .4 + k * .6, tentN: 6, legs: 'shuffle', tilt: .14 + (gap ? .16 : 0), lean: -.03, look: [-.7, 0], eyes: gap ? 'wide' : 'x', mouth: 'smile', armL: gap ? 'hug' : 'down', armR: gap ? 'hug' : 'down' });
    const sl = [['STAY BACK!', T(182), 250, 200], ['GET AWAY!', T(183), 1000, 140], ['GET AWAY!', T(184), 620, 330], ['GET-GET-GET', wt(185, 0), 1030, 160], ['AWAY!!', wt(185, 1), 940, 520]]; sl.forEach(([s, t0, x, y], i) => { slam(c, s, x + 300 - k * 60, y, i === 4 ? 190 : 86, t0, t, { fill: i % 2 ? COL.red : '#0a0a0d', stroke: '#fff', jit: 12, alpha: gap ? clamp(1 - (t - 269.3) * 2) : clamp(2.2 - (t - t0) * 1.6) }); hit(t, t0, .9, .25); });
    if (gap) { txt(c, '. . .', (cx + ex) / 2 + 40, 300, { font: 'Mono', size: 80, fill: '#888' }); hud(c, 'distance: ' + Math.max(0, (cx - ex - 300) / 100).toFixed(1) + ' m', cx - 100, 150, { t, size: 36 }); }
    fxR(t, gap ? .3 : 1.5); FX.vig = .35; if (gap) { FX.sat = .7; FX.zoom = 1 + (t - 269.3) * .02; } }, 'get-away');

  /* ---------- 186-190  I DON'T WANT YOU HERE / NEAR / I don't— (half-time) ---------- */
  SH(186, 191, (c, t, u) => { const stut = t >= T(188), k = clamp(u / 6); c.fillStyle = '#f4f4f6'; c.fillRect(-200, -200, W + 400, H + 400); antiVoid(c, t, { tone: 1 - k * .5, chips: 50 }); tendrils(c, t, .25 + k * .5, 960, 560, 16, 9, { w: 50, reach: .62 });
    cam(c, W / 2, H / 2, 1.05 + k * .12 + (stut ? Math.floor((t - T(188)) / .32) * .05 : 0), stut ? jit(t, 5, 3) * .02 : Math.sin(t * 2) * .01);
    faceE(c, t, 960, 560, 3.0, { armL: [-64, -470], armR: [64, -470], handL: 'claw', handR: 'claw', armsOver: true, brow: 1, squint: stut ? 1 : .55, smile: -1, look: [0, .6], glitch: 1.4 + k, labels: 5, tilt: Math.sin(t * 17) * .03, elbow: 1 });
    slam(c, 'HERE!', 1560, 260, 150, wt(186, -1), t, { fill: COL.red, alpha: clamp(2.5 - (t - wt(186, -1))) }); slam(c, 'NEAR!', 340, 260, 150, wt(187, -1), t, { fill: COL.red, alpha: clamp(2.5 - (t - wt(187, -1))) });
    if (stut) { const n = Math.min(5, 1 + Math.floor((t - T(188)) / .29)); for (let i = 0; i < n; i++) txt(c, "I DON'T—", 960 + jit(t, i, 1) * 12, 130 + i * 190, { font: 'RubikMono', size: 120, fill: i % 2 ? COL.red : '#0a0a0d', stroke: '#fff', lw: 12, alpha: .9 }); }
    fxR(t, 1 + k); FX.blocks = stut ? 1.2 : k * .5; FX.sat = 1 - k * .3; hit(t, wt(186, -1), .9); hit(t, wt(187, -1), .9); if (stut) FX.glitch = 1; }, 'dont-want');

  /* ---------- 191-192  GET OUT OF MY SIGHT / LEAVE ME THE HELL ALONE -> blaster barrage ---------- */
  const FIRE = wt(192, -1) + .15;
  shot(T(191), 283.0, (c, t, u) => { const k = clamp((t - T(191)) / (FIRE - T(191))), fire = t > FIRE, f = clamp((t - FIRE) / 1.4); rageVoid(c, t, .8, { tone: .9 }); cam(c, W / 2, H / 2, 1.02 + k * .03, jit(t, 3, 1) * .008 * (1 + k));
    const tx = 1480, ty = 560; shadow(c, 420, 962, 240); Cy(c, t, { x: tx, y: 1000, s: 1.3, tent: .7, tentN: 6, tilt: .2, look: [-.6, 0], mouth: 'smile' });
    E(c, t, Object.assign({}, rage, { x: 420, armL: [-200, -500], armR: [220, -430], handL: 'claw', handR: 'point', eyes: 'wide', glitch: 1.6, look: [1, 0], mute: fire }));
    const B = [[130, 110], [700, 90], [1010, 180], [860, 430], [780, 720], [80, 500]]; B.forEach(([bx, by], i) => { const a = clamp(k * 7 - i * .7); if (a <= 0) return; const ang = Math.atan2(ty - by, tx - bx); c.save(); c.globalAlpha = a; blaster(c, bx + jit(t, i, 2) * 4, by + (1 - a) * -80, 1.25, ang, fire ? 1 : k * .5, fire ? 1 : k, t); c.restore(); if (fire && f < .85) beam(c, bx + Math.cos(ang) * 120, by + Math.sin(ang) * 120 + 24, bx + Math.cos(ang) * 2600, by + Math.sin(ang) * 2600, 90 * (1 - f * .5), t); });
    slam(c, 'GET OUT', 1180, 620, 100, wt(191, 1), t, { fill: '#0a0a0d', stroke: '#fff', alpha: fire ? 0 : 1 }); slam(c, 'OF MY SIGHT!', 1180, 740, 80, wt(191, -1), t, { fill: COL.red, stroke: '#fff', alpha: fire ? 0 : 1 }); slam(c, 'ALONE!', 960, 540, 330, wt(192, -1), t, { fill: COL.red, stroke: '#fff', alpha: clamp(1.4 - f * 2) });
    fxR(t, 1.5 + k); FX.flash = fire ? Math.max(0, 1.1 - f * 1.5) : 0; FX.blocks = fire ? 1.5 * (1 - f) : 0; if (fire) { FX.shx += jit(t, 1, 1) * 40 * (1 - f); FX.shy += jit(t, 2, 1) * 30 * (1 - f); } FX.bright = 1 + (fire ? (1 - f) * .6 : 0); CAP.noCue = true; }, 'barrage');
  // aftermath: smoke, critical failure, and she is still standing
  shot(283.0, T(193), (c, t, u) => { const k = clamp(u / 1.0); c.fillStyle = '#d9dbe2'; c.fillRect(-200, -200, W + 400, H + 400); antiVoid(c, t, { tone: .8 - k * .35, chips: 60 }); cam(c, W / 2, H / 2, 1.03 + u * .02);
    for (let i = 0; i < 26; i++) { const x = 900 + hash2(i, 1) * 1100, y = 300 + hash2(i, 2) * 700 - u * 40 * hash2(i, 3), r = 160 + hash2(i, 4) * 220; const gr = c.createRadialGradient(x, y, 10, x, y, r); gr.addColorStop(0, `rgba(60,60,70,${.5 * (1 - k * .5)})`); gr.addColorStop(1, 'rgba(60,60,70,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
    c.save(); c.globalAlpha = .25 + k * .75; Cy(c, t, { x: 1480, y: 1000, s: 1.3, tent: .7, tentN: 6, tilt: .26, look: [-.6, 0], rim: RIM, glow: 1.6 }); c.restore();
    E(c, t, { x: 420, y: 980, s: 1.4, mute: true, lean: .16, armL: 'down', armR: 'down', handL: 'open', handR: 'open', brow: 1, smile: -.6, squint: .5, look: [.6, .6], glitch: 1.2, bob: Math.sin(t * 9) * 8, headY: 30 });
    if (Math.floor(t * 6) % 2) txt(c, 'CRITICAL SYSTEM FAILURE', 960, 150, { font: 'RubikMono', size: 70, fill: COL.red, stroke: '#fff', lw: 12 }); fxR(t, .8); FX.sat = .6; FX.flash = Math.max(0, .5 - u); FX.vig = .4; CAP.noCue = true; }, 'aftermath');
}
