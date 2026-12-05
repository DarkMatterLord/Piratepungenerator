'use strict';
/* Skeleton rig shared by Error, Classic, Fresh, Blueberry (Underswap) and Blueberror.  All of it is drawn in code.
   drawSans(c, { skin, x, y (feet), s, flip, t, lean, bob, squash, tilt, look:[x,y], brow (-1 angry … +1 sad), squint, smile (-1…1), talk (0…1),
                 eyes ('auto'|'none'|'x'|'load'|'wide'), armL / armR (preset name or [x,y] in body space), handL / handR ('open'|'fist'|'point'|'claw'|'none'),
                 rim (outline colour for dark-on-dark), glasses, alpha, glitch (0…1 Error artefacts), parasite (Fresh), legs ('stand'|'walk'|'sit'), out:{} })
   Body space: origin at the feet, y up is negative, the figure is ~530 tall at s = 1.  out receives world positions of handL/handR/head/mouth/eyeL/eyeR. */
const SKINS = {
  error: { kind: 'hoodie', bone: '#17151b', line: '#000', socket: '#d8141f', socketRim: '#7c0911', teeth: '#f7c81c', toothLine: '#7a5a00', nose: '#6b0c14', jacket: '#16161b', jacket2: '#0a0a0d', hood: '#2350d8', hood2: '#0e2277', shirt: '#d81f2d', shirt2: '#96111c',
    shorts: '#101014', stripe: '#2a5cf0', leg: '#d81f2d', shoe: '#131317', shoe2: '#30303a', trim: '#f7c81c', hand: '#17151b', finger: '#d81f2d', tip: '#f7c81c', rim: '#2b2f52' },
  classic: { kind: 'hoodie', bone: '#f6f6f2', line: '#17171c', socket: '#0d0d10', socketRim: '#0d0d10', teeth: '#ffffff', toothLine: '#222', nose: '#0d0d10', jacket: '#3d73dc', jacket2: '#2a55ab', hood: '#e6ecf2', hood2: '#b4c0cc', shirt: '#f6f6f2', shirt2: '#cfd3d8',
    shorts: '#15151b', stripe: '#f6f6f2', leg: '#f6f6f2', shoe: '#f28db8', shoe2: '#fff', trim: '#2a55ab', hand: '#f6f6f2', finger: '#f6f6f2', tip: '#f6f6f2', rim: '#17171c' },
  fresh: { kind: 'hoodie', bone: '#f8f6f0', line: '#17171c', socket: '#0d0d10', socketRim: '#0d0d10', teeth: '#ffffff', toothLine: '#222', nose: '#0d0d10', jacket: '#8a3fe0', jacket2: '#5e22aa', hood: '#ff4fb0', hood2: '#c81f7e', shirt: '#ffe14a', shirt2: '#ff9a1f',
    shorts: '#39d353', stripe: '#19a8ff', leg: '#f8f6f0', shoe: '#ff3b3b', shoe2: '#fff', trim: '#19e0ff', hand: '#19d7e8', finger: '#f8f6f0', tip: '#f8f6f0', rim: '#17171c' },
  berry: { kind: 'armor', bone: '#f8f8f4', line: '#17202e', socket: '#0d0d10', socketRim: '#0d0d10', teeth: '#ffffff', toothLine: '#222', nose: '#0d0d10', armor: '#9aa3ad', armor2: '#6d7781', pad: '#2f8fe6', pad2: '#1c63b0', scarf: '#35a6f2', scarf2: '#1b76c9',
    pants: '#2a57b8', pants2: '#1c3d86', stripe: null, boot: '#2f8fe6', boot2: '#1c63b0', glove: '#2f8fe6', glove2: '#1c63b0', arm: '#f8f8f4', rim: '#17202e' },
  berror: { kind: 'armor', bone: '#1a1326', line: '#000', socket: '#18d7ff', socketRim: '#0a6c8a', teeth: '#27e0ff', toothLine: '#0a5a70', nose: '#000', armor: '#15151a', armor2: '#08080b', pad: '#1b1b22', pad2: '#0c0c10', scarf: '#d81f2d', scarf2: '#8d0f19',
    pants: '#121217', pants2: '#08080b', stripe: '#f7c81c', boot: '#d81f2d', boot2: '#8d0f19', glove: '#141418', glove2: '#000', arm: 'grad', rim: '#3a2f66' },
};
const ARM_PRESET = { pocket: [60, -208], down: [120, -196], up: [150, -480], out: [218, -332], point: [228, -366], strings: [186, -436], face: [60, -396], shrug: [182, -296], hip: [98, -250], reach: [236, -320], guard: [120, -380], cheer: [120, -500], chest: [40, -300] };
function ik2(sx, sy, tx, ty, l1, l2, bend) { let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const m = l1 + l2 - 1; if (d > m) { dx *= m / d; dy *= m / d; d = m; } if (d < 4) d = 4; const a = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const sd = Math.sign(bend) || 1, e1 = a + k, e2 = a - k; const sc = e => sd * Math.cos(e) * 1 + Math.sin(e) * .55; const e = (Math.abs(bend) === 2 ? sc(e1) < sc(e2) : sc(e1) >= sc(e2)) ? e1 : e2;   // elbows go outward and down unless bend = ±2
  return [sx + Math.cos(e) * l1, sy + Math.sin(e) * l1, sx + dx, sy + dy]; }
function capsule(c, x1, y1, x2, y2, w, col, rim) { c.lineCap = 'round'; if (rim) { c.strokeStyle = rim; c.lineWidth = w + 5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function starPath(c, x, y, r, n = 5, inner = .45, rot = -Math.PI / 2) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r * inner : r, a = rot + i * Math.PI / n; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }

/* ---- hand: palm + fingers.  dir = angle the fingers point ---- */
function sansHand(c, K, x, y, dir, pose, sc = 1) {
  if (pose === 'none') return;
  c.save(); c.translate(x, y); c.rotate(dir); c.scale(sc, sc);
  const glove = K.kind === 'armor', palm = glove ? K.glove : K.hand, fin = glove ? K.glove : K.finger, tip = glove ? K.glove : K.tip;
  const fl = pose === 'fist' ? 9 : pose === 'claw' ? 30 : 24, spread = pose === 'open' ? .34 : pose === 'claw' ? .42 : pose === 'fist' ? .2 : .2;
  c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    let a = (i - 1.5) * spread, L = fl * (i === 0 || i === 3 ? .88 : 1);
    if (pose === 'point') { if (i === 1) { L = 38; a = -.05; } else { L = 8; } }
    const bx = 14 * Math.cos(a * .6), by = 16 * Math.sin(a * 1.6), ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L;
    c.strokeStyle = K.line; c.lineWidth = 13; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = fin; c.lineWidth = 9; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke();
    if (tip !== fin && L > 12) { c.strokeStyle = tip; c.lineWidth = 9; c.beginPath(); c.moveTo(bx + Math.cos(a) * L * .62, by + Math.sin(a) * L * .62); c.lineTo(ex, ey); c.stroke(); }
  }
  // thumb
  { const a = -1.25, L = pose === 'fist' ? 8 : 18; c.strokeStyle = K.line; c.lineWidth = 13; c.beginPath(); c.moveTo(2, -12); c.lineTo(2 + Math.cos(a) * L, -12 + Math.sin(a) * L); c.stroke(); c.strokeStyle = fin; c.lineWidth = 9; c.stroke(); if (tip !== fin && L > 12) { c.strokeStyle = tip; c.beginPath(); c.moveTo(2 + Math.cos(a) * L * .6, -12 + Math.sin(a) * L * .6); c.lineTo(2 + Math.cos(a) * L, -12 + Math.sin(a) * L); c.stroke(); } }
  ell(c, 2, 0, 19, 18); c.fillStyle = palm; c.fill(); c.lineWidth = 2.5; c.strokeStyle = K.line; c.stroke();
  if (K === SKINS.fresh) { c.fillStyle = '#ff4fb0'; c.fillRect(-14, -17, 9, 34); }
  c.restore();
}

/* ---- skull (local origin = skull centre) ---- */
function sansSkull(c, K, o) {
  const skin = o.skin, open = clamp(o.talk || 0), smile = o.smile == null ? 1 : o.smile, brow = o.brow || 0, squint = o.squint || 0, look = o.look || [0, 0], t = o.t || 0;
  const j = open * 30;                      // jaw drop
  const path = () => { c.beginPath(); c.moveTo(-104, -10); c.bezierCurveTo(-112, -112, 112, -112, 104, -10); c.bezierCurveTo(104, 30, 88, 48, 76, 62 + j * .4); c.bezierCurveTo(62, 92 + j, -62, 92 + j, -76, 62 + j * .4); c.bezierCurveTo(-88, 48, -104, 30, -104, -10); c.closePath(); };
  if (o.rim) { path(); c.lineWidth = 9; c.strokeStyle = o.rim; c.lineJoin = 'round'; c.stroke(); }
  path(); c.fillStyle = K.bone; c.fill();
  c.save(); path(); c.clip();
  if (skin === 'error') { const gr = c.createRadialGradient(-30, -50, 10, 0, 0, 130); gr.addColorStop(0, '#2b2733'); gr.addColorStop(1, '#0c0b0f'); c.fillStyle = gr; c.fillRect(-120, -110, 240, 240); }
  else if (skin === 'berror') { const gr = c.createRadialGradient(-30, -50, 10, 0, 0, 130); gr.addColorStop(0, '#33254d'); gr.addColorStop(1, '#0e0916'); c.fillStyle = gr; c.fillRect(-120, -110, 240, 240);
    for (let i = 0; i < 9; i++) { const sx = (hash2(i, 3) - .5) * 180, sy = -95 + hash2(i, 5) * 70; starPath(c, sx, sy, 3 + hash2(i, 9) * 4, 4, .35); c.fillStyle = i % 3 ? '#f7c81c' : '#ff4fb0'; c.fill(); } }
  else { c.fillStyle = 'rgba(120,130,150,.22)'; c.beginPath(); c.ellipse(60, 40, 90, 110, .4, 0, TAU); c.fill(); c.fillStyle = K.bone; c.beginPath(); c.ellipse(-12, -8, 100, 96, 0, 0, TAU); c.fill(); }
  c.restore();
  path(); c.lineWidth = 4; c.strokeStyle = K.line; c.lineJoin = 'round'; c.stroke();
  // eye sockets
  const eyes = o.eyes || 'auto';
  for (const sd of [-1, 1]) {
    const ex = sd * 44, ey = -14, rx = 31, ry = 35 * (eyes === 'wide' ? 1.1 : 1);
    c.save(); c.translate(ex, ey); c.rotate(sd * -.08);
    ell(c, 0, 0, rx, ry); c.fillStyle = K.socket; c.fill();
    c.save(); ell(c, 0, 0, rx, ry); c.clip();
    if (skin === 'error') { const gr = c.createRadialGradient(0, 0, 4, 0, 0, 36); gr.addColorStop(0, '#ff3140'); gr.addColorStop(1, '#a50d17'); c.fillStyle = gr; c.fillRect(-40, -40, 80, 80); }
    if (skin === 'berror') { const gr = c.createRadialGradient(0, 0, 4, 0, 0, 36); gr.addColorStop(0, '#9af2ff'); gr.addColorStop(1, '#08a8d8'); c.fillStyle = gr; c.fillRect(-40, -40, 80, 80); }
    const px = look[0] * 11, py = look[1] * 9;
    if (eyes === 'x') { c.strokeStyle = skin === 'error' ? '#000' : '#fff'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-13, -13); c.lineTo(13, 13); c.moveTo(13, -13); c.lineTo(-13, 13); c.stroke(); }
    else if (eyes === 'load') { c.fillStyle = '#000'; c.fillRect(-24, -8, 48, 16); c.fillStyle = '#fff'; const k = ((t * 1.6 + (sd > 0 ? .3 : 0)) % 1); c.fillRect(-21, -5, 42 * k, 10); }
    else if (eyes === 'none') { /* empty */ }
    else if (skin === 'error') {
      if (sd < 0) { ell(c, px, py, 7, 7); c.fillStyle = '#fff'; c.fill(); }
      else { ell(c, px, py, 19, 19); c.fillStyle = '#f7c81c'; c.fill(); ell(c, px, py, 11, 11); c.fillStyle = '#2350d8'; c.fill(); ell(c, px, py, 4.5, 4.5); c.fillStyle = '#0a0a0d'; c.fill(); }
    } else if (skin === 'berry') { ell(c, px, py, 24, 26); c.fillStyle = '#bfe9ff'; c.fill(); starPath(c, px, py, 21, 5, .48, -Math.PI / 2 + Math.sin(t * 2 + sd) * .08); c.fillStyle = '#2f9bf0'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1560b0'; c.stroke(); starPath(c, px - 2, py - 2, 8, 5, .5); c.fillStyle = '#e6f7ff'; c.fill(); }
    else if (skin === 'berror') { ell(c, px, py, 14, 14); c.lineWidth = 5; c.strokeStyle = '#f7c81c'; c.stroke(); ell(c, px, py, 6, 6); c.fillStyle = '#ff2fa0'; c.fill(); }
    else if (skin === 'fresh' && !o.noShades) { /* hidden behind the shades */ }
    else { ell(c, px, py, 9, 9); c.fillStyle = '#fff'; c.fill(); }
    // lids
    const drop = ry * 2 * (squint * .5 + Math.abs(brow) * .3);
    if (drop > 0.5) { c.save(); c.translate(0, -ry + drop); c.rotate(-sd * brow * .55); c.fillStyle = K.bone === '#17151b' ? '#141217' : K.bone; c.fillRect(-70, -90, 140, 90); c.strokeStyle = K.line; c.lineWidth = 3; c.beginPath(); c.moveTo(-70, 0); c.lineTo(70, 0); c.stroke(); c.restore(); }
    if (squint > 0 || smile > .6 && o.cheek) { const up = ry * 2 * (squint * .28 + (o.cheek ? .16 : 0)); c.save(); c.translate(0, ry - up); c.fillStyle = K.bone === '#17151b' ? '#141217' : K.bone; c.beginPath(); c.ellipse(0, 60, 60, 60, 0, 0, TAU); c.fill(); c.restore(); }
    c.restore();
    ell(c, 0, 0, rx, ry); c.lineWidth = 3.5; c.strokeStyle = K.socketRim; c.stroke();
    c.restore();
  }
  // Error: blue tear tracks
  if (skin === 'error') { c.lineCap = 'round'; for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const x = sd * 44 + (i - 1.5) * 12, y0 = 20 + Math.abs(i - 1.5) * -3, y1 = 52 + hash2(i, sd + 2) * 22 + j * .3; c.strokeStyle = i % 2 ? '#2a5cf0' : '#1b3fc4'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + sd * 2, y1); c.stroke(); } }
  if (skin === 'berror') { c.lineCap = 'round'; for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { const x = sd * 44 + (i - .5) * 16; c.strokeStyle = '#18d7ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 22); c.lineTo(x, 44 + i * 10); c.stroke(); } }
  // nose
  c.fillStyle = K.nose; c.beginPath(); c.moveTo(0, 12); c.quadraticCurveTo(-11, 30, -6, 32); c.lineTo(0, 27); c.lineTo(6, 32); c.quadraticCurveTo(11, 30, 0, 12); c.fill();
  // mouth
  const cy0 = 42 - smile * 6, cx = 74, co = 14 * smile;     // corners lift with a smile
  const up = () => { c.moveTo(-cx, cy0 - co); c.quadraticCurveTo(0, cy0 + co + 10, cx, cy0 - co); };
  const th = 17, low = th + j * 1.25;
  c.beginPath(); up(); c.quadraticCurveTo(cx - 6, cy0 - co + low * .6, cx - 16, cy0 - co * .4 + low * .9); c.quadraticCurveTo(0, cy0 + co + 12 + low * 1.5, -cx + 16, cy0 - co * .4 + low * .9); c.quadraticCurveTo(-cx + 6, cy0 - co + low * .6, -cx, cy0 - co); c.closePath();
  c.fillStyle = open > .08 ? (skin === 'error' ? '#12060a' : skin === 'berror' ? '#03222b' : '#0d0d10') : K.teeth; c.fill();
  c.save(); c.clip();
  if (open > .08) {
    if (skin === 'error') { c.fillStyle = '#2a5cf0'; c.beginPath(); c.ellipse(0, cy0 + co + 14 + low * 1.25, 34, 14 + j * .3, 0, 0, TAU); c.fill(); }
    else if (skin === 'fresh') { c.fillStyle = '#ff6fae'; c.beginPath(); c.ellipse(0, cy0 + co + 14 + low * 1.25, 34, 14 + j * .3, 0, 0, TAU); c.fill(); }
    c.lineWidth = 26; c.strokeStyle = K.teeth; c.beginPath(); c.moveTo(-cx, cy0 - co - 4); c.quadraticCurveTo(0, cy0 + co + 6, cx, cy0 - co - 4); c.stroke();
    c.lineWidth = 18; c.beginPath(); c.moveTo(-cx + 16, cy0 - co * .4 + low * .9 + 6); c.quadraticCurveTo(0, cy0 + co + 12 + low * 1.5 + 6, cx - 16, cy0 - co * .4 + low * .9 + 6); c.stroke();
  }
  c.strokeStyle = K.toothLine; c.lineWidth = 2.5; for (let i = -4; i <= 4; i++) { const x = i * 15 + 7.5 * (i < 0 ? 1 : -1) * 0; c.beginPath(); c.moveTo(x, cy0 - co - 20); c.lineTo(x, cy0 - co + 34 + (open > .08 ? -18 : 20)); c.stroke(); if (open > .08) { c.beginPath(); c.moveTo(x + 7, cy0 + low); c.lineTo(x + 7, cy0 + low * 2.2 + 30); c.stroke(); } }
  if (skin === 'fresh') { c.fillStyle = '#f7c81c'; c.fillRect(15, cy0 - co - 12, 15, 30); }
  c.restore();
  c.beginPath(); up(); c.quadraticCurveTo(cx - 6, cy0 - co + low * .6, cx - 16, cy0 - co * .4 + low * .9); c.quadraticCurveTo(0, cy0 + co + 12 + low * 1.5, -cx + 16, cy0 - co * .4 + low * .9); c.quadraticCurveTo(-cx + 6, cy0 - co + low * .6, -cx, cy0 - co); c.closePath();
  c.lineWidth = 3.5; c.strokeStyle = K.toothLine === '#222' ? K.line : K.toothLine; c.stroke();
  // accessories
  if (skin === 'fresh') {
    if (!o.noShades) { // YOLO shades
      const dy = o.shadesUp ? -50 : 0;
      c.save(); c.translate(0, -14 + dy); c.rotate(o.shadesUp ? -.06 : 0);
      c.fillStyle = '#0b0b0f'; rrect(c, -92, -26, 84, 52, 9); c.fill(); rrect(c, 8, -26, 84, 52, 9); c.fill(); c.fillRect(-12, -18, 24, 9); c.fillRect(-106, -20, 16, 8); c.fillRect(90, -20, 16, 8);
      c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(-86, -22); c.lineTo(-52, -22); c.lineTo(-76, 22); c.lineTo(-88, 22); c.fill(); c.beginPath(); c.moveTo(14, -22); c.lineTo(48, -22); c.lineTo(24, 22); c.lineTo(12, 22); c.fill();
      const cols = ['#ffe14a', '#19e0ff', '#ff4fb0', '#7dff5a'], k = Math.floor(t * 4);
      const two = o.shadesText || 'YOLO';
      for (let i = 0; i < 4; i++) txt(c, two[i], [-70, -30, 30, 70][i], 3, { font: 'Bangers', size: 44, fill: cols[(i + k) % 4] });
      c.restore();
    }
    // thick brows
    c.strokeStyle = '#111'; c.lineWidth = 11; c.lineCap = 'round'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 22, -62 - brow * 6 * -1); c.lineTo(sd * 76, -66 + brow * 10); c.stroke(); }
    // backwards cap + propeller
    c.save();
    c.beginPath(); c.moveTo(-108, -52); c.bezierCurveTo(-112, -132, 112, -132, 108, -52); c.bezierCurveTo(60, -74, -60, -74, -108, -52); c.closePath(); c.fillStyle = '#ff3b3b'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#17171c'; c.stroke();
    c.save(); c.clip(); c.fillStyle = '#19a8ff'; c.beginPath(); c.moveTo(-30, -140); c.lineTo(30, -140); c.lineTo(46, -40); c.lineTo(-46, -40); c.fill(); c.fillStyle = '#ffe14a'; c.fillRect(-122, -140, 44, 110); c.fillRect(78, -140, 44, 110); c.restore();
    c.beginPath(); c.ellipse(-112, -70, 46, 15, -.5, 0, TAU); c.fillStyle = '#ffe14a'; c.fill(); c.stroke();     // brim, turned to the back
    c.fillStyle = '#17171c'; c.fillRect(-3, -138, 6, 16); const pa = t * 14; c.save(); c.translate(0, -138); c.scale(Math.cos(pa), 1); c.fillStyle = '#ffe14a'; c.beginPath(); c.ellipse(-22, 0, 22, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#19e0ff'; c.beginPath(); c.ellipse(22, 0, 22, 6, 0, 0, TAU); c.fill(); c.restore(); ell(c, 0, -138, 5, 5); c.fillStyle = '#ff3b3b'; c.fill();
    c.restore();
    if (o.parasite) { const p = o.parasite; c.save(); c.globalAlpha = p; for (let i = 0; i < 5; i++) { const a = -1.9 + i * .5 + Math.sin(t * 5 + i) * .15; c.strokeStyle = '#a23cff'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(44, -14); c.quadraticCurveTo(44 + Math.cos(a) * 50, -14 + Math.sin(a) * 50, 44 + Math.cos(a + .4) * 110 * p, -14 + Math.sin(a + .4) * 110 * p); c.stroke(); }
      ell(c, 44, -14, 26, 26); c.fillStyle = '#a23cff'; c.fill(); ell(c, 44, -14, 14, 14); c.fillStyle = '#ff5cf0'; c.fill(); ell(c, 44, -14, 5, 9); c.fillStyle = '#12001a'; c.fill(); c.restore(); }
  }
  if (o.glasses) { c.save(); c.translate(0, -14 + (o.glassesY || 0)); c.strokeStyle = '#e01b2b'; c.lineWidth = 7; rrect(c, -86, -24, 76, 48, 12); c.stroke(); rrect(c, 10, -24, 76, 48, 12); c.stroke(); c.beginPath(); c.moveTo(-10, -6); c.quadraticCurveTo(0, -14, 10, -6); c.stroke(); c.fillStyle = 'rgba(190,225,255,.22)'; rrect(c, -86, -24, 76, 48, 12); c.fill(); rrect(c, 10, -24, 76, 48, 12); c.fill(); c.restore(); }
}

/* ---- full figure ---- */
function drawSans(c, o) {
  const K = SKINS[o.skin], s = o.s || 1, flip = o.flip ? -1 : 1, t = o.t || 0, lean = o.lean || 0, bob = o.bob || 0, sq = o.squash || 0, rim = o.rim === true ? K.rim : o.rim;
  const armor = K.kind === 'armor';
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  c.translate(o.x, o.y); c.rotate(lean); c.scale(s * flip * (1 + sq * .5), s * (1 - sq));
  const by = bob;                                    // torso / head offset
  const legs = o.legs || 'stand';
  c.lineJoin = 'round'; c.lineCap = 'round';
  // --- back layer: hood back / scarf tails
  if (armor) { for (let i = 0; i < 2; i++) { const ph = t * 2.2 + i * 1.3, L = (o.scarfL || 150) - i * 30; c.beginPath(); c.moveTo(-30, -352 + by); c.bezierCurveTo(-120, -380 + by + Math.sin(ph) * 16, -190, -330 + by + Math.sin(ph + 1) * 26, -150 - L * .55, -330 + by + i * 46 + Math.sin(ph + 2) * 30);
      c.lineTo(-150 - L * .5, -300 + by + i * 46 + Math.sin(ph + 2.4) * 30); c.bezierCurveTo(-170, -290 + by + Math.sin(ph + 1) * 22, -110, -330 + by, -20, -322 + by); c.closePath(); c.fillStyle = i ? K.scarf2 : K.scarf; c.fill(); c.lineWidth = 3.5; c.strokeStyle = K.line; c.stroke(); } }
  else { ell(c, 0, -352 + by, 128, 62); if (rim) { c.lineWidth = 8; c.strokeStyle = rim; c.stroke(); } const gr = c.createLinearGradient(0, -410, 0, -300); gr.addColorStop(0, K.hood); gr.addColorStop(1, K.hood2); c.fillStyle = gr; c.fill(); c.lineWidth = 3.5; c.strokeStyle = K.line; c.stroke(); }
  // --- legs
  const hipY = -150 + by * .5;
  const legPts = sd => { if (legs === 'walk') { const ph = Math.sin(t * 9 + (sd > 0 ? 0 : Math.PI)); return [sd * 38, hipY, sd * 44 + ph * 34, -22 - Math.max(0, -ph) * 0 - Math.max(0, Math.cos(t * 9 + (sd > 0 ? 0 : Math.PI))) * 20]; } if (legs === 'sit') return [sd * 40, hipY + 30, sd * 96, -18]; return [sd * 38, hipY, sd * 48, -22]; };
  for (const sd of [-1, 1]) { const [hx, hy, fx, fy] = legPts(sd);
    if (armor) { capsule(c, hx, hy, fx, fy - 30, 46, K.pants, rim || K.line); capsule(c, hx, hy, fx, fy - 30, 40, K.pants); if (K.stripe) { c.strokeStyle = K.stripe; c.lineWidth = 6; c.beginPath(); c.moveTo(hx + sd * 14, hy - 20); c.lineTo(fx + sd * 14, fy - 34); c.stroke(); }
      c.beginPath(); c.moveTo(fx - 30, fy - 62); c.lineTo(fx + 30, fy - 62); c.lineTo(fx + 34, fy + 4); c.quadraticCurveTo(fx + sd * 50 + 10, fy + 24, fx + sd * 30, fy + 22); c.lineTo(fx - 34 + (sd > 0 ? 0 : -20), fy + 22); c.quadraticCurveTo(fx - 44, fy + 6, fx - 30, fy - 62); c.closePath(); c.fillStyle = K.boot; c.fill(); c.lineWidth = 3.5; c.strokeStyle = rim || K.line; c.stroke(); c.fillStyle = K.boot2; c.fillRect(fx - 32, fy - 66, 64, 14); if (o.skin === 'berror') { c.fillStyle = '#111'; c.fillRect(fx - 33, fy - 34, 66, 9); c.fillRect(fx - 33, fy - 12, 66, 9); } }
    else { capsule(c, hx, hy, fx, fy, 19, K.leg, rim || K.line); if (o.skin === 'error') { c.strokeStyle = '#7a0d15'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy); c.lineTo(fx, fy); c.stroke(); }
      c.beginPath(); c.ellipse(fx + sd * 12, fy + 10, 50, 20, 0, 0, TAU); c.fillStyle = K.shoe; c.fill(); c.lineWidth = 3.5; c.strokeStyle = rim || K.line; c.stroke(); c.beginPath(); c.ellipse(fx + sd * 4, fy + 2, 28, 12, 0, Math.PI, TAU); c.fillStyle = K.shoe2; c.fill(); } }
  // --- shorts
  if (!armor) { c.beginPath(); c.moveTo(-98, -232 + by); c.lineTo(98, -232 + by); c.lineTo(106, -128 + by * .6); c.lineTo(14, -124 + by * .6); c.lineTo(0, -160 + by * .6); c.lineTo(-14, -124 + by * .6); c.lineTo(-106, -128 + by * .6); c.closePath(); if (rim) { c.lineWidth = 8; c.strokeStyle = rim; c.stroke(); } c.fillStyle = K.shorts; c.fill(); c.lineWidth = 3.5; c.strokeStyle = K.line; c.stroke();
    c.fillStyle = K.stripe; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 80, -230 + by); c.lineTo(sd * 94, -230 + by); c.lineTo(sd * 102, -130 + by * .6); c.lineTo(sd * 86, -129 + by * .6); c.closePath(); c.fill(); } }
  // --- torso
  const ty = by;
  if (armor) {
    c.beginPath(); c.moveTo(-74, -350 + ty); c.lineTo(74, -350 + ty); c.quadraticCurveTo(92, -280 + ty, 80, -206 + ty); c.lineTo(-80, -206 + ty); c.quadraticCurveTo(-92, -280 + ty, -74, -350 + ty); c.closePath(); if (rim) { c.lineWidth = 8; c.strokeStyle = rim; c.stroke(); }
    const gr = c.createLinearGradient(-80, 0, 80, 0); gr.addColorStop(0, K.armor); gr.addColorStop(1, K.armor2); c.fillStyle = gr; c.fill(); c.lineWidth = 3.5; c.strokeStyle = K.line; c.stroke();
    c.beginPath(); c.moveTo(-80, -210 + ty); c.lineTo(80, -210 + ty); c.lineTo(64, -132 + ty * .5); c.lineTo(-64, -132 + ty * .5); c.closePath(); c.fillStyle = K.pants; c.fill(); c.lineWidth = 3.5; c.strokeStyle = rim || K.line; c.stroke(); c.fillStyle = K.pants2; c.fillRect(-82, -214 + ty, 164, 18);
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 92, -338 + ty, 44, 30, sd * .35, 0, TAU); if (rim) { c.lineWidth = 8; c.strokeStyle = rim; c.stroke(); } c.fillStyle = K.pad; c.fill(); c.lineWidth = 3.5; c.strokeStyle = K.line; c.stroke(); c.beginPath(); c.ellipse(sd * 96, -330 + ty, 30, 14, sd * .35, 0, Math.PI); c.fillStyle = K.pad2; c.fill(); }
  } else {
    c.beginPath(); c.moveTo(-100, -352 + ty); c.quadraticCurveTo(0, -372 + ty, 100, -352 + ty); c.quadraticCurveTo(128, -280 + ty, 116, -206 + ty); c.quadraticCurveTo(0, -190 + ty, -116, -206 + ty); c.quadraticCurveTo(-128, -280 + ty, -100, -352 + ty); c.closePath();
    if (rim) { c.lineWidth = 8; c.strokeStyle = rim; c.stroke(); }
    c.fillStyle = K.jacket; c.fill(); c.save(); c.clip();
    if (o.skin === 'error') { const gr = c.createLinearGradient(0, -372 + ty, 0, -250 + ty); gr.addColorStop(0, 'rgba(35,80,216,.95)'); gr.addColorStop(1, 'rgba(35,80,216,0)'); c.fillStyle = gr; c.fillRect(-130, -380 + ty, 260, 140); }
    if (o.skin === 'fresh') { c.fillStyle = '#19e0ff'; c.fillRect(-130, -300 + ty, 260, 26); c.fillStyle = '#fff'; c.fillRect(-130, -274 + ty, 260, 10); c.fillStyle = '#ffe14a'; c.fillRect(-130, -264 + ty, 260, 12); }
    // open front: shirt
    c.beginPath(); c.moveTo(-34, -372 + ty); c.lineTo(34, -372 + ty); c.lineTo(24, -190 + ty); c.lineTo(-24, -190 + ty); c.closePath(); const sg = c.createLinearGradient(0, -370 + ty, 0, -190 + ty); sg.addColorStop(0, K.shirt); sg.addColorStop(1, K.shirt2); c.fillStyle = sg; c.fill(); c.lineWidth = 3; c.strokeStyle = K.line; c.stroke();
    // pocket trims + drawstrings
    c.strokeStyle = K.trim; c.lineWidth = 7; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 50, -246 + ty); c.quadraticCurveTo(sd * 84, -244 + ty, sd * 98, -222 + ty); c.stroke(); }
    if (o.skin !== 'fresh') { c.lineWidth = 5; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 30, -352 + ty); c.lineTo(sd * 34 + Math.sin(t * 3 + sd) * 3, -288 + ty); c.stroke(); } }
    c.restore();
    c.beginPath(); c.moveTo(-100, -352 + ty); c.quadraticCurveTo(0, -372 + ty, 100, -352 + ty); c.quadraticCurveTo(128, -280 + ty, 116, -206 + ty); c.quadraticCurveTo(0, -190 + ty, -116, -206 + ty); c.quadraticCurveTo(-128, -280 + ty, -100, -352 + ty); c.closePath(); c.lineWidth = 3.5; c.strokeStyle = K.line; c.stroke();
    if (o.skin === 'fresh') { c.fillStyle = '#ff3b3b'; rrect(c, -52, -226 + ty, 104, 34, 12); c.fill(); c.strokeStyle = K.line; c.lineWidth = 3; c.stroke(); c.fillStyle = '#fff'; c.fillRect(-40, -214 + ty, 80, 5); }
  }
  // --- head (neck pivot)
  const headFn = () => { c.save(); c.translate((o.headX || 0), -364 + ty + (o.headY || 0)); c.rotate(o.tilt || 0); c.translate(0, -84);
    if (armor) { c.save(); c.translate(0, 84); c.beginPath(); c.moveTo(-96, -6); c.quadraticCurveTo(0, -40, 96, -6); c.quadraticCurveTo(70, 34, 0, 60); c.quadraticCurveTo(-70, 34, -96, -6); c.closePath(); c.restore(); }
    sansSkull(c, K, Object.assign({}, o, { rim }));
    c.restore(); };
  const scarfFn = () => { if (!armor) { // hood collar in front of the jaw
      c.beginPath(); c.moveTo(-112, -356 + ty); c.quadraticCurveTo(-60, -318 + ty, 0, -330 + ty); c.quadraticCurveTo(60, -318 + ty, 112, -356 + ty); c.quadraticCurveTo(70, -372 + ty, 36, -366 + ty); c.lineTo(0, -338 + ty); c.lineTo(-36, -366 + ty); c.quadraticCurveTo(-70, -372 + ty, -112, -356 + ty); c.closePath(); const gr = c.createLinearGradient(0, -372 + ty, 0, -320 + ty); gr.addColorStop(0, K.hood); gr.addColorStop(1, K.hood2); c.fillStyle = gr; c.fill(); c.lineWidth = 3.5; c.strokeStyle = K.line; c.stroke();
      if (o.skin === 'error') { c.beginPath(); c.moveTo(-36, -366 + ty); c.lineTo(0, -338 + ty); c.lineTo(36, -366 + ty); c.quadraticCurveTo(0, -384 + ty, -36, -366 + ty); c.fillStyle = K.shirt; c.fill(); c.stroke(); }
    } else { c.beginPath(); c.moveTo(-98, -366 + ty); c.quadraticCurveTo(0, -396 + ty, 98, -366 + ty); c.quadraticCurveTo(84, -318 + ty, 30, -300 + ty); c.lineTo(8, -268 + ty); c.lineTo(-14, -300 + ty); c.quadraticCurveTo(-84, -318 + ty, -98, -366 + ty); c.closePath(); if (rim) { c.lineWidth = 8; c.strokeStyle = rim; c.stroke(); } const gr = c.createLinearGradient(0, -390 + ty, 0, -280 + ty); gr.addColorStop(0, K.scarf); gr.addColorStop(1, K.scarf2); c.fillStyle = gr; c.fill(); c.lineWidth = 3.5; c.strokeStyle = K.line; c.stroke(); } };
  // --- arms
  const armFn = sd => { const spec = sd < 0 ? (o.armL || 'pocket') : (o.armR || 'pocket'); const pose = sd < 0 ? o.handL : o.handR;
    let tx, tyy, pocket = false; if (typeof spec === 'string') { const p = ARM_PRESET[spec] || ARM_PRESET.down; tx = p[0] * sd; tyy = p[1]; pocket = spec === 'pocket'; } else { tx = spec[0]; tyy = spec[1]; }
    const sx = sd * (armor ? 92 : 104), sy = -334 + ty; const [exx, eyy, hx, hy] = ik2(sx, sy, tx, tyy + ty, 80, 80, sd * (o.elbow || 1));
    const dir = Math.atan2(hy - eyy, hx - exx);
    if (armor) { let ac = K.arm; if (ac === 'grad') { ac = c.createLinearGradient(sx, sy, hx, hy); ac.addColorStop(0, '#2350d8'); ac.addColorStop(.55, '#8a3fe0'); ac.addColorStop(1, '#f2e9ff'); }
      capsule(c, sx, sy, exx, eyy, 22, ac, rim || K.line); capsule(c, exx, eyy, hx, hy, 20, ac, rim || K.line); capsule(c, sx, sy, exx, eyy, 22, ac); capsule(c, lerp(exx, hx, .45), lerp(eyy, hy, .45), hx, hy, 34, K.glove, K.line); }
    else { let jc = K.jacket; if (o.skin === 'error') { jc = c.createLinearGradient(sx, sy, exx, eyy); jc.addColorStop(0, '#2350d8'); jc.addColorStop(1, K.jacket); }
      capsule(c, sx, sy, exx, eyy, 58, K.line, rim); capsule(c, exx, eyy, hx, hy, 54, K.line, rim); capsule(c, sx, sy, exx, eyy, 52, jc); capsule(c, exx, eyy, hx, hy, 48, K.jacket);
      if (o.skin === 'fresh') { capsule(c, lerp(sx, exx, .5), lerp(sy, eyy, .5), exx, eyy, 52, '#19e0ff'); capsule(c, lerp(exx, hx, .7), lerp(eyy, hy, .7), hx, hy, 50, '#ffe14a'); }
      else if (!pocket) capsule(c, lerp(exx, hx, .84), lerp(eyy, hy, .84), hx, hy, 52, o.skin === 'error' ? '#0a0a0d' : K.hood2); }
    if (!pocket) sansHand(c, K, hx + Math.cos(dir) * 12, hy + Math.sin(dir) * 12, dir, pose || (typeof spec === 'string' && { point: 'point', strings: 'claw', up: 'open', out: 'open', shrug: 'open', reach: 'open', cheer: 'fist', guard: 'open' }[spec]) || 'fist', 1.15);
    if (o.out) { const wx = hx + Math.cos(dir) * 34, wy = hy + Math.sin(dir) * 34; o.out[sd < 0 ? 'handL' : 'handR'] = sansWorld(o, wx, wy); }
  };
  if (o.headFront === false) { headFn(); scarfFn(); armFn(-1); armFn(1); } else { armFn(-1); armFn(1); headFn(); scarfFn(); if (o.armsOver) { armFn(-1); armFn(1); } }
  c.restore();
  if (o.out) { o.out.head = sansWorld(o, o.headX || 0, -448 + ty); o.out.mouth = sansWorld(o, 0, -400 + ty); o.out.chest = sansWorld(o, 0, -290 + ty); }
  if (o.glitch) errGlitch(c, o.x, o.y - 270 * s, 300 * s, 560 * s, t, o.glitch, o.labels);
}
function sansWorld(o, lx, ly) { const s = o.s || 1, f = o.flip ? -1 : 1, a = o.lean || 0, sq = o.squash || 0; const X = lx * s * f * (1 + sq * .5), Y = ly * s * (1 - sq); return [o.x + Math.cos(a) * X - Math.sin(a) * Y, o.y + Math.sin(a) * X + Math.cos(a) * Y]; }

/* glitch artefacts that follow Error around: black / white bars, primary-colour chips and "ERROR" labels */
function errGlitch(c, cx, cy, w, h, t, amt = 1, labels = 3) {
  const f = Math.floor(frameOf(t) / 3);
  c.save();
  const n = Math.round(14 * amt);
  for (let i = 0; i < n; i++) { const r1 = hash2(i, f), r2 = hash2(i + 31, f), r3 = hash2(i + 67, f), r4 = hash2(i + 91, f);
    const x = cx + (r1 - .5) * w * 1.25, y = cy + (r2 - .5) * h * 1.05, ww = (10 + r3 * 70) * (w / 300), hh = (5 + r4 * 9) * (w / 300);
    c.fillStyle = r4 < .44 ? '#0a0a0d' : r4 < .8 ? '#ffffff' : ['#d81f2d', '#f7c81c', '#2a5cf0'][i % 3]; c.fillRect(x, y, ww, hh); if (r3 > .6) c.fillRect(x + ww * .3, y + hh, ww * .5, hh * .8); }
  for (let i = 0; i < labels; i++) { const f2 = Math.floor(frameOf(t) / 9); const r1 = hash2(i + 5, f2), r2 = hash2(i + 15, f2); const x = cx + (r1 - .5) * w * 1.3, y = cy + (r2 - .5) * h; const sz = (20 + hash2(i, 77) * 24) * (w / 300);
    txt(c, 'ERROR', x, y, { font: 'Mono', size: sz, fill: '#fff', stroke: '#0a0a0d', lw: sz * .22, alpha: .95 }); }
  c.restore();
}
