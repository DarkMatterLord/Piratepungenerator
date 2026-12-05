'use strict';
/* Cyn rig + small drone rig (N, Uzi, worker, maid).  Drawn in code.
   drawCyn(c, { x, y (feet), s, flip, t, lean, bob, tilt (head), look:[x,y], eyes ('x'|'tri'|'mix'|'hollow'|'dot'|'happy'|'sad'|'wide'), grin (0…1), talk (0…1), mouth ('smile'|'flat'|'o'|'sad'),
               armL / armR (preset or [x,y]), handL / handR, tent (0…1 tentacle length), tentN, tentSpread, rim (outline colour on black), glow (eye glow 0…1), alpha, legs ('stand'|'walk'), out:{} })
   Body space: origin at the feet, ~660 tall at s = 1. */
const CYN = { skin: '#bd845f', skin2: '#87533f', skin3: '#5e3a30', seam: '#4a1a1c', dress: '#141318', dress2: '#23222a', frill: '#34333d', hair: '#151114', hair2: '#3b2b25', metal: '#8d9299', metal2: '#565b63', hand: '#f1f1ee', hand2: '#a9adb3', eye: '#ffd21f', eye2: '#ff9a00', tip: '#8c1a1a', tip2: '#c22b2b', band: '#e7b416' };
const CYN_ARM = { down: [16, -292], side: [74, -286], hug: [176, -436], poke: [214, -424], chin: [34, -452], up: [120, -610], hold: [70, -384], out: [190, -400], wave: [150, -560], curtsy: [120, -300], cover: [40, -520], reach: [220, -380], back: [30, -330] };

function cynHand(c, x, y, dir, pose, sc = 1) {
  if (pose === 'none') return;
  c.save(); c.translate(x, y); c.rotate(dir); c.scale(sc, sc); c.lineCap = 'round';
  const fl = pose === 'fist' ? 8 : 26, spread = pose === 'open' ? .36 : .2;
  for (let i = 0; i < 4; i++) { let a = (i - 1.5) * spread, L = fl * (i === 0 || i === 3 ? .86 : 1); if (pose === 'point') { if (i === 1) { L = 40; a = 0; } else L = 7; }
    const bx = 12, by = (i - 1.5) * 7, ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L;
    c.strokeStyle = '#2a2a30'; c.lineWidth = 10; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = CYN.hand; c.lineWidth = 7; c.stroke();
    if (L > 14) { c.fillStyle = CYN.hand2; c.fillRect(bx + Math.cos(a) * L * .5 - 1.5, by + Math.sin(a) * L * .5 - 4, 3, 8); } }
  { const a = -1.1, L = pose === 'fist' ? 7 : 16; c.strokeStyle = '#2a2a30'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, -10); c.lineTo(Math.cos(a) * L, -10 + Math.sin(a) * L); c.stroke(); c.strokeStyle = CYN.hand; c.lineWidth = 7; c.stroke(); }
  rrect(c, -12, -15, 28, 30, 10); c.fillStyle = CYN.hand; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#2a2a30'; c.stroke();
  c.restore();
}
/* a glossy black tentacle with a barbed dark-red tip, as a tapered polyline through a quadratic path */
function tentacle(c, x0, y0, x1, y1, x2, y2, w0, o = {}) {
  const n = 26, t = o.t || 0, wob = o.wob == null ? 14 : o.wob, seed = o.seed || 0, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; let x = a * x0 + b * x1 + d * x2, y = a * y0 + b * y1 + d * y2; const k = Math.sin(u * 7 - t * 3.2 + seed) * wob * u; const tx = 2 * (1 - u) * (x1 - x0) + 2 * u * (x2 - x1), ty = 2 * (1 - u) * (y1 - y0) + 2 * u * (y2 - y1), L = Math.hypot(tx, ty) || 1; x += -ty / L * k; y += tx / L * k; pts.push([x, y]); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.rim) { for (let i = 0; i < n; i++) { c.strokeStyle = o.rim; c.lineWidth = lerp(w0, w0 * .22, i / n) + 5; c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke(); } }
  for (let i = 0; i < n; i++) { c.strokeStyle = o.color || '#0c0b0f'; c.lineWidth = lerp(w0, w0 * .22, i / n); c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke(); }
  c.strokeStyle = o.shine || 'rgba(150,150,170,.28)'; c.lineWidth = Math.max(1.5, w0 * .12); c.beginPath(); for (let i = 2; i < n - 2; i++) { const p = pts[i]; if (i === 2) c.moveTo(p[0] - w0 * .18, p[1] - w0 * .18); else c.lineTo(p[0] - w0 * .18 * (1 - i / n), p[1] - w0 * .18 * (1 - i / n)); } c.stroke();
  if (o.tip !== false) { const p = pts[n], q = pts[n - 2], a = Math.atan2(p[1] - q[1], p[0] - q[0]), L = w0 * 1.9 * (o.tipK || 1); c.save(); c.translate(p[0], p[1]); c.rotate(a);
    c.beginPath(); c.moveTo(L * 1.5, 0); c.lineTo(-L * .2, -L * .62); c.lineTo(L * .12, -L * .16); c.lineTo(-L * .5, -L * .2); c.lineTo(-L * .5, L * .2); c.lineTo(L * .12, L * .16); c.lineTo(-L * .2, L * .62); c.closePath(); c.fillStyle = CYN.tip; c.fill(); c.lineWidth = 2; c.strokeStyle = o.rim || '#2a0808'; c.stroke(); c.beginPath(); c.moveTo(L * 1.3, 0); c.lineTo(L * .1, -L * .2); c.lineTo(L * .1, 0); c.fillStyle = CYN.tip2; c.fill(); c.restore(); }
  return pts[n];
}
/* glowing eye glyph */
function cynGlyph(c, kind, x, y, r, glow = 1, col = CYN.eye) {
  if (kind === 'hollow') return;
  if (glow > 0) { const gr = c.createRadialGradient(x, y, 1, x, y, r * 1.7); gr.addColorStop(0, `rgba(255,190,30,${.42 * glow})`); gr.addColorStop(1, 'rgba(255,170,0,0)'); c.fillStyle = gr; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); }
  c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = r * .36;
  if (kind === 'x') { c.beginPath(); c.moveTo(x - r * .7, y - r * .7); c.lineTo(x + r * .7, y + r * .7); c.moveTo(x + r * .7, y - r * .7); c.lineTo(x - r * .7, y + r * .7); c.stroke(); }
  else if (kind === 'tri') { c.lineWidth = r * .26; c.beginPath(); c.moveTo(x, y - r * .95); c.lineTo(x + r * .95, y + r * .7); c.lineTo(x - r * .95, y + r * .7); c.closePath(); c.stroke(); c.fillRect(x - r * .09, y - r * .35, r * .18, r * .55); c.fillRect(x - r * .09, y + r * .32, r * .18, r * .18); }
  else if (kind === 'dot') { ell(c, x, y, r * .5, r * .5); c.fill(); }
  else if (kind === 'ring') { ell(c, x, y, r * .7, r * .7); c.stroke(); }
  else if (kind === 'happy') { c.beginPath(); c.arc(x, y + r * .3, r * .75, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
  else if (kind === 'sad') { c.beginPath(); c.arc(x, y - r * .5, r * .75, Math.PI * .12, Math.PI * .88); c.stroke(); }
  else if (kind === 'wide') { ell(c, x, y, r * .85, r * .85); c.lineWidth = r * .2; c.stroke(); ell(c, x, y, r * .3, r * .3); c.fill(); }
  else if (kind === 'slit') { c.fillRect(x - r * .9, y - r * .12, r * 1.8, r * .24); }
}
function cynHead(c, o) {
  const t = o.t || 0, look = o.look || [0, 0], grin = o.grin || 0, talk = clamp(o.talk || 0), rim = o.rim, eyes = o.eyes || 'x', glow = o.glow == null ? 1 : o.glow;
  // back hair
  c.beginPath(); c.moveTo(-70, -78); c.bezierCurveTo(-150, -70, -150, 40, -128, 96); c.lineTo(-136, 150 + Math.sin(t * 1.7) * 5); c.lineTo(-104, 108); c.lineTo(-96, 172 + Math.sin(t * 1.5 + 1) * 6); c.lineTo(-72, 104); c.lineTo(72, 104); c.lineTo(96, 172 + Math.sin(t * 1.6 + 2) * 6); c.lineTo(104, 108); c.lineTo(136, 150 + Math.sin(t * 1.4 + 3) * 5); c.lineTo(128, 96); c.bezierCurveTo(150, 40, 150, -70, 70, -78); c.closePath();
  if (rim) { c.lineWidth = 7; c.strokeStyle = rim; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = CYN.hair; c.fill();
  // bow
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 58, -112); c.rotate(sd * -.42 + Math.sin(t * 1.3 + sd) * .03); c.beginPath(); c.moveTo(-sd * 52, 10); c.bezierCurveTo(-sd * 30, -52, sd * 62, -64, sd * 58, -6); c.bezierCurveTo(sd * 60, 40, -sd * 20, 44, -sd * 52, 10); c.closePath(); if (rim) { c.lineWidth = 7; c.strokeStyle = rim; c.stroke(); } c.fillStyle = CYN.hair; c.fill(); c.strokeStyle = CYN.hair2; c.lineWidth = 3; c.beginPath(); c.moveTo(-sd * 40, 6); c.quadraticCurveTo(sd * 6, -22, sd * 44, -10); c.stroke(); c.restore(); }
  ell(c, 0, -100, 20, 17); if (rim) { c.lineWidth = 6; c.strokeStyle = rim; c.stroke(); } c.fillStyle = '#1e181c'; c.fill();
  // face
  const face = () => { c.beginPath(); c.moveTo(-96, -6); c.bezierCurveTo(-100, -108, 100, -108, 96, -6); c.bezierCurveTo(96, 58, 54, 92, 0, 92); c.bezierCurveTo(-54, 92, -96, 58, -96, -6); c.closePath(); };
  face(); const gr = c.createRadialGradient(-20, -40, 20, 0, 10, 130); gr.addColorStop(0, '#cf966f'); gr.addColorStop(.55, CYN.skin); gr.addColorStop(1, '#6f4234'); c.fillStyle = gr; c.fill();
  c.save(); face(); c.clip();
  // seams + stitches
  c.strokeStyle = CYN.seam; c.lineWidth = 2.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(6, -100); c.lineTo(3, -40); c.lineTo(-5, 20); c.lineTo(2, 92); c.stroke();
  for (let i = 0; i < 7; i++) { const yy = -86 + i * 13; c.beginPath(); c.moveTo(-3, yy); c.lineTo(12, yy + 3); c.stroke(); }
  c.beginPath(); c.moveTo(96, 20); c.lineTo(70, 28); c.lineTo(58, 52); c.stroke(); c.beginPath(); c.moveTo(-96, 30); c.lineTo(-74, 38); c.stroke();
  c.fillStyle = 'rgba(70,14,18,.45)'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 42, 30, 34, 22, 0, 0, TAU); c.fill(); }
  c.restore();
  face(); c.lineWidth = 3.5; c.strokeStyle = '#2a1416'; c.stroke();
  // sockets
  for (const sd of [-1, 1]) { const ex = sd * 42, ey = -8, rx = 35 * (eyes === 'wide' ? 1.08 : 1), ry = 41 * (eyes === 'wide' ? 1.08 : 1);
    c.save(); c.translate(ex, ey); c.rotate(sd * .06);
    ell(c, 0, 0, rx, ry); c.fillStyle = '#060507'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a1a1c'; c.stroke();
    c.save(); ell(c, 0, 0, rx, ry); c.clip();
    let kind = eyes; if (eyes === 'mix') kind = sd < 0 ? 'x' : 'tri'; if (eyes === 'sad') { kind = 'x'; }
    const bl = o.blink ? o.blink : 0;
    if (kind !== 'hollow') cynGlyph(c, kind === 'wide' ? 'x' : kind, look[0] * 10, look[1] * 9, 21, glow);
    if (eyes === 'sad' || o.lid) { const d = o.lid || .4; c.fillStyle = CYN.skin2; c.save(); c.translate(0, -ry + ry * 2 * d); c.rotate(sd * .38); c.fillRect(-70, -90, 140, 90); c.restore(); }
    if (bl) { c.fillStyle = CYN.skin2; c.fillRect(-60, -60, 120, 120 * bl); }
    c.restore(); c.restore(); }
  // mouth
  const mw = lerp(30, 62, grin), my = lerp(50, 40, grin), dep = lerp(10, 40, grin) + talk * 14;
  const kindM = o.mouth || 'smile';
  if (kindM === 'flat' && grin < .05) { c.strokeStyle = '#2a0c0e'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, 56); c.lineTo(22, 56); c.stroke(); if (talk > .1) { ell(c, 0, 58, 16, 3 + talk * 9); c.fillStyle = '#1a0507'; c.fill(); } }
  else if (kindM === 'o') { ell(c, 0, 58, 12, 10 + talk * 6); c.fillStyle = '#1a0507'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#2a0c0e'; c.stroke(); }
  else if (kindM === 'sad') { c.strokeStyle = '#2a0c0e'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-24, 62); c.quadraticCurveTo(0, 48, 24, 62); c.stroke(); if (talk > .1) { ell(c, 0, 58, 13, 2 + talk * 8); c.fillStyle = '#1a0507'; c.fill(); } }
  else { c.beginPath(); c.moveTo(-mw, my); c.quadraticCurveTo(0, my + 12, mw, my); c.quadraticCurveTo(mw * .6, my + dep * 1.25, 0, my + dep * 1.3 + 4); c.quadraticCurveTo(-mw * .6, my + dep * 1.25, -mw, my); c.closePath(); c.fillStyle = '#1a0507'; c.fill();
    c.save(); c.clip(); c.fillStyle = '#9a2a2e'; c.beginPath(); c.ellipse(0, my + dep * 1.3 + 4, mw * .5, dep * .5, 0, 0, TAU); c.fill();
    const nt = Math.round(lerp(5, 11, grin)); c.fillStyle = '#f4f1ea'; for (let i = 0; i < nt; i++) { const u0 = i / nt, u1 = (i + 1) / nt, xa = lerp(-mw, mw, u0), xb = lerp(-mw, mw, u1), ya = my + 12 * 4 * u0 * (1 - u0) * .5 - 2, yb = my + 12 * 4 * u1 * (1 - u1) * .5 - 2; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.lineTo((xa + xb) / 2, (ya + yb) / 2 + lerp(9, 17, grin)); c.closePath(); c.fill(); }
    if (grin > .4) for (let i = 0; i < nt - 1; i++) { const u = (i + .5) / (nt - 1), xa = lerp(-mw * .7, mw * .7, u), yb = my + dep * (1.05 + .25 * 4 * u * (1 - u)) + 4; c.beginPath(); c.moveTo(xa - 6, yb + 2); c.lineTo(xa + 6, yb + 2); c.lineTo(xa, yb - 12 * grin); c.closePath(); c.fill(); }
    c.restore();
    c.beginPath(); c.moveTo(-mw, my); c.quadraticCurveTo(0, my + 12, mw, my); c.quadraticCurveTo(mw * .6, my + dep * 1.25, 0, my + dep * 1.3 + 4); c.quadraticCurveTo(-mw * .6, my + dep * 1.25, -mw, my); c.closePath(); c.lineWidth = 3; c.strokeStyle = '#2a0c0e'; c.stroke(); }
  // bangs
  c.beginPath(); c.moveTo(-104, -20); c.bezierCurveTo(-112, -120, 112, -120, 104, -20); c.lineTo(92, -62); c.lineTo(74, -40); c.lineTo(56, -70); c.lineTo(30, -46); c.lineTo(8, -74); c.lineTo(-24, -44); c.lineTo(-44, -70); c.lineTo(-70, -34); c.lineTo(-86, -58); c.closePath();
  if (rim) { c.lineWidth = 6; c.strokeStyle = rim; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = CYN.hair; c.fill();
  c.strokeStyle = CYN.hair2; c.lineWidth = 3; c.beginPath(); c.moveTo(-70, -84); c.quadraticCurveTo(-20, -104, 40, -88); c.moveTo(-40, -74); c.quadraticCurveTo(0, -90, 50, -74); c.stroke();
}
function drawCyn(c, o) {
  const s = o.s || 1, flip = o.flip ? -1 : 1, t = o.t || 0, by = o.bob || 0, rim = o.rim, legs = o.legs || 'stand';
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  c.translate(o.x, o.y); c.rotate(o.lean || 0); c.scale(s * flip, s); c.lineJoin = 'round'; c.lineCap = 'round';
  // tentacles (behind)
  const tn = o.tentN == null ? 4 : o.tentN, tl = o.tent == null ? .6 : o.tent;
  if (tl > 0.02) for (let i = 0; i < tn; i++) { const sd = i % 2 ? 1 : -1, k = Math.floor(i / 2), sp = (o.tentSpread || 1); const a = (-1.0 - k * .55) * sp + Math.sin(t * 1.1 + i * 1.7) * .16; const L = (330 + k * 90) * tl;
    const mx = sd * Math.cos(a + 1.2) * L * .55, my = -380 + Math.sin(a) * L * .7, ex = sd * (120 + Math.cos(a + .5) * L * .95), ey = -380 + Math.sin(a + .25) * L + Math.sin(t * 1.7 + i) * 24;
    tentacle(c, sd * 20, -372 + by, mx, my + by, ex, ey + by, 25, { t, seed: i * 2.1, rim, wob: 16, tipK: .8 }); }
  // legs
  for (const sd of [-1, 1]) { let fx = sd * 30, fy = 0, kx = sd * 30, ky = -128; if (legs === 'walk') { const ph = t * 6 + (sd > 0 ? 0 : Math.PI); fx += Math.sin(ph) * 30; fy -= Math.max(0, Math.cos(ph)) * 16; kx = lerp(sd * 26, fx, .5) + 6; } if (legs === 'shuffle') { fx += Math.sin(t * 9 + (sd > 0 ? 0 : Math.PI)) * 9; }
    const hx = sd * 26, hy = -252 + by; if (rim) { capsule(c, hx, hy, kx, ky, 31, rim); capsule(c, kx, ky, fx, fy - 26, 27, rim); }
    capsule(c, hx, hy, kx, ky, 26, CYN.skin2); capsule(c, kx, ky, fx, fy - 26, 22, CYN.skin2); capsule(c, hx - 3, hy, kx - 3, ky, 17, CYN.skin); capsule(c, kx - 3, ky, fx - 3, fy - 28, 14, CYN.skin);
    c.strokeStyle = CYN.seam; c.lineWidth = 2.5; c.beginPath(); c.moveTo(kx + 2, ky + 14); c.lineTo(fx + 1, fy - 44); c.stroke(); for (let i = 0; i < 5; i++) { const u = .15 + i * .16, px = lerp(kx + 2, fx + 1, u), py = lerp(ky + 14, fy - 44, u); c.beginPath(); c.moveTo(px - 6, py - 2); c.lineTo(px + 6, py + 2); c.stroke(); }
    c.beginPath(); c.moveTo(fx - 13, fy - 34); c.lineTo(fx + 13, fy - 34); c.lineTo(fx + sd * 4 + 16, fy - 4); c.quadraticCurveTo(fx + sd * 26 + 12, fy + 2, fx + sd * 34, fy); c.lineTo(fx - 14, fy); c.closePath(); if (rim) { c.lineWidth = 6; c.strokeStyle = rim; c.stroke(); } c.fillStyle = '#0d0c10'; c.fill(); c.fillRect(fx - sd * 12 - 3, fy - 14, 6, 14); }
  // skirt (two ruffled tiers)
  const tier = (yTop, yBot, wTop, wBot, col, n) => { c.beginPath(); c.moveTo(-wTop, yTop + by); c.lineTo(wTop, yTop + by); c.quadraticCurveTo(wBot * .98, (yTop + yBot) / 2 + by, wBot, yBot + by); for (let i = 0; i < n; i++) { const x0 = lerp(wBot, -wBot, i / n), x1 = lerp(wBot, -wBot, (i + 1) / n); c.quadraticCurveTo((x0 + x1) / 2, yBot + by + 16 + Math.sin(t * 2 + i) * 2, x1, yBot + by); } c.quadraticCurveTo(-wBot * .98, (yTop + yBot) / 2 + by, -wTop, yTop + by); c.closePath(); if (rim) { c.lineWidth = 7; c.strokeStyle = rim; c.stroke(); } c.fillStyle = col; c.fill(); c.lineWidth = 2.5; c.strokeStyle = CYN.frill; c.stroke(); };
  tier(-300, -206, 78, 128, CYN.dress, 9); tier(-350, -262, 44, 104, CYN.dress2, 8);
  c.strokeStyle = CYN.frill; c.lineWidth = 2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 12, -340 + by); c.lineTo(i * 30, -262 + by); c.stroke(); }
  // bodice (high neckline)
  c.beginPath(); c.moveTo(-60, -428 + by); c.quadraticCurveTo(0, -442 + by, 60, -428 + by); c.quadraticCurveTo(62, -380 + by, 44, -344 + by); c.lineTo(-44, -344 + by); c.quadraticCurveTo(-62, -380 + by, -60, -428 + by); c.closePath(); if (rim) { c.lineWidth = 7; c.strokeStyle = rim; c.stroke(); } c.fillStyle = CYN.dress; c.fill(); c.lineWidth = 2.5; c.strokeStyle = CYN.frill; c.stroke();
  c.fillStyle = CYN.dress2; c.fillRect(-46, -352 + by, 92, 12);
  // neck + collar + badge
  capsule(c, 0, -424 + by, 0, -456 + by, 24, CYN.metal2, rim); capsule(c, 0, -424 + by, 0, -456 + by, 18, CYN.metal); c.strokeStyle = CYN.metal2; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-9, -430 - i * 9 + by); c.lineTo(9, -430 - i * 9 + by); c.stroke(); }
  c.fillStyle = '#ecebe6'; c.beginPath(); c.moveTo(-34, -436 + by); c.lineTo(0, -424 + by); c.lineTo(34, -436 + by); c.lineTo(22, -408 + by); c.lineTo(0, -418 + by); c.lineTo(-22, -408 + by); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = '#55555d'; c.stroke();
  ell(c, 0, -396 + by, 17, 13); c.fillStyle = '#ecebe6'; c.fill(); c.stroke(); txt(c, '1001', 0, -395 + by, { font: 'Silk', size: 11, fill: '#141318' });
  // arms
  const armFn = sd => { const spec = sd < 0 ? (o.armL || 'down') : (o.armR || 'down'); const pose = sd < 0 ? o.handL : o.handR; let tx, ty; if (typeof spec === 'string') { const p = CYN_ARM[spec] || CYN_ARM.down; tx = p[0] * sd; ty = p[1]; } else { tx = spec[0]; ty = spec[1]; }
    const sx = sd * 62, sy = -414 + by; const [ex, ey, hx, hy] = ik2(sx, sy, tx, ty + by, 84, 86, sd * (o.elbow || 1)); const dir = Math.atan2(hy - ey, hx - ex);
    if (rim) { capsule(c, sx, sy, ex, ey, 23, rim); capsule(c, ex, ey, hx, hy, 20, rim); }
    capsule(c, sx, sy, ex, ey, 18, CYN.skin2); capsule(c, ex, ey, hx, hy, 15, CYN.skin2); capsule(c, sx, sy - 2, ex, ey - 2, 11, CYN.skin); capsule(c, ex, ey - 2, hx, hy - 2, 9, CYN.skin);
    if (sd > 0) { const ax = lerp(sx, ex, .62), ay = lerp(sy, ey, .62), bx = lerp(sx, ex, .84), bY = lerp(sy, ey, .84); capsule(c, ax, ay, bx, bY, 22, CYN.band); c.strokeStyle = '#141318'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const u = .2 + i * .3, px = lerp(ax, bx, u), py = lerp(ay, bY, u), nx = -(bY - ay), ny = bx - ax, nl = Math.hypot(nx, ny) || 1; c.beginPath(); c.moveTo(px - nx / nl * 9, py - ny / nl * 9); c.lineTo(px + nx / nl * 9, py + ny / nl * 9); c.stroke(); } }
    capsule(c, lerp(ex, hx, .8), lerp(ey, hy, .8), hx, hy, 22, '#3a3a42'); capsule(c, lerp(ex, hx, .84), lerp(ey, hy, .84), lerp(ex, hx, .96), lerp(ey, hy, .96), 18, '#9a9aa2');
    c.beginPath(); c.ellipse(sx + sd * 6, sy + 4, 32, 27, sd * .3, 0, TAU); if (rim) { c.lineWidth = 7; c.strokeStyle = rim; c.stroke(); } c.fillStyle = CYN.dress; c.fill(); c.lineWidth = 2.5; c.strokeStyle = CYN.frill; c.stroke();
    cynHand(c, hx + Math.cos(dir) * 10, hy + Math.sin(dir) * 10, dir, pose || (typeof spec === 'string' && { poke: 'point', hug: 'open', out: 'open', wave: 'open', up: 'open', reach: 'open', curtsy: 'open' }[spec]) || 'fist', 1.1);
    if (o.out) o.out[sd < 0 ? 'handL' : 'handR'] = cynWorld(o, hx + Math.cos(dir) * 46, hy + Math.sin(dir) * 46); };
  armFn(-1); armFn(1);
  // head
  c.save(); c.translate(o.headX || 0, -452 + by); c.rotate(o.tilt || 0); c.translate(0, -84); cynHead(c, o); c.restore();
  c.restore();
  if (o.out) { o.out.head = cynWorld(o, 0, -536 + by); o.out.back = cynWorld(o, 0, -372 + by); }
}
function cynWorld(o, lx, ly) { const s = o.s || 1, f = o.flip ? -1 : 1, a = o.lean || 0; const X = lx * s * f, Y = ly * s; return [o.x + Math.cos(a) * X - Math.sin(a) * Y, o.y + Math.sin(a) * X + Math.cos(a) * Y]; }

/* ---------- small drones: N, Uzi, generic worker, and Cyn's original maid body ----------
   drawDrone(c, { kind:'n'|'uzi'|'worker'|'maid', x, y, s, flip, t, bob, tilt, eyes ('oval'|'happy'|'sad'|'x'|'hollow'|'dead'|'angry'|'wide'|'fatal'), eyeCol, armL, armR ([x,y]), tail (0…1), rim, alpha }) — ~340 tall at s = 1 */
const DRONE = { n: { hair: '#e9edf2', hair2: '#b9c2cc', eye: '#ffd21f', coat: '#17171c', trim: '#e9edf2', shell: '#eef0f3' }, uzi: { hair: '#7a3fd0', hair2: '#4f2196', eye: '#b06bff', coat: '#17171c', trim: '#8a4fe0', shell: '#eef0f3' },
  worker: { hair: '#3a3f4a', hair2: '#22262e', eye: '#5ad1ff', coat: '#4b5563', trim: '#9aa3ad', shell: '#eef0f3' }, maid: { hair: '#151114', hair2: '#3b2b25', eye: '#ffd21f', coat: '#141318', trim: '#ecebe6', shell: '#eef0f3' } };
function drawDrone(c, o) {
  const D = DRONE[o.kind], s = o.s || 1, flip = o.flip ? -1 : 1, t = o.t || 0, by = o.bob || 0, rim = o.rim, eyeCol = o.eyeCol || D.eye;
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha; c.translate(o.x, o.y); c.rotate(o.lean || 0); c.scale(s * flip, s); c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.tail) { const L = o.tail; tentacle(c, 10, -120 + by, -120 * L, -80, -170 * L, -230 - 20 * Math.sin(t * 2), 13, { t, rim, tip: o.kind !== 'n' && !o.tailFace, color: '#15151a', wob: 8 }); if (o.kind === 'n') { const px = -170 * L, py = -236 - 20 * Math.sin(t * 2); c.fillStyle = '#cfd6de'; c.fillRect(px - 5, py - 30, 10, 30); c.fillStyle = '#ffd21f'; c.fillRect(px - 3, py - 56, 6, 28); } }
  for (const sd of [-1, 1]) { const fx = sd * 26 + (o.walk ? Math.sin(t * 9 + (sd > 0 ? 0 : Math.PI)) * 22 : 0); capsule(c, sd * 20, -110 + by, fx, -22, 15, '#15151a', rim); capsule(c, fx, -22, fx + sd * 8, -8, 26, o.kind === 'maid' ? '#141318' : '#2a2a32', rim); }
  // body
  c.beginPath(); c.moveTo(-40, -196 + by); c.lineTo(40, -196 + by); c.lineTo(o.kind === 'maid' ? 66 : 50, -98 + by); c.lineTo(o.kind === 'maid' ? -66 : -50, -98 + by); c.closePath(); if (rim) { c.lineWidth = 7; c.strokeStyle = rim; c.stroke(); } c.fillStyle = D.coat; c.fill(); c.lineWidth = 3; c.strokeStyle = '#000'; c.stroke();
  if (o.kind === 'n') { c.fillStyle = D.trim; c.beginPath(); c.ellipse(0, -194 + by, 46, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd21f'; c.fillRect(-4, -176 + by, 8, 70); }
  if (o.kind === 'uzi') { c.strokeStyle = D.trim; c.lineWidth = 5; c.beginPath(); c.moveTo(-30, -150 + by); c.lineTo(30, -150 + by); c.moveTo(-34, -132 + by); c.lineTo(34, -132 + by); c.stroke(); }
  if (o.kind === 'maid') { c.fillStyle = D.trim; c.beginPath(); c.moveTo(-22, -190 + by); c.lineTo(22, -190 + by); c.lineTo(34, -104 + by); c.lineTo(-34, -104 + by); c.fill(); }
  for (const sd of [-1, 1]) { const tg = sd < 0 ? o.armL : o.armR; const tx = tg ? tg[0] : sd * 62, ty = tg ? tg[1] : -112; const [ex, ey, hx, hy] = ik2(sd * 40, -184 + by, tx, ty + by, 50, 50, sd); capsule(c, sd * 40, -184 + by, ex, ey, 14, '#15151a', rim); capsule(c, ex, ey, hx, hy, 13, '#15151a', rim); ell(c, hx, hy, 12, 12); c.fillStyle = D.shell; c.fill(); c.lineWidth = 2; c.strokeStyle = '#222'; c.stroke(); }
  // head
  c.save(); c.translate(0, -204 + by); c.rotate(o.tilt || 0); c.translate(0, -70);
  rrect(c, -86, -64, 172, 132, 50); if (rim) { c.lineWidth = 7; c.strokeStyle = rim; c.stroke(); } c.fillStyle = D.shell; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1a20'; c.stroke();
  rrect(c, -70, -34, 140, 84, 30); c.fillStyle = '#0a0a0e'; c.fill();
  // eyes on the visor
  const ek = o.eyes || 'oval'; c.fillStyle = eyeCol; c.strokeStyle = eyeCol; c.lineWidth = 7;
  if (ek === 'fatal') { txt(c, 'FATAL', 0, -4, { font: 'Silk', size: 22, fill: '#ff3b3b' }); txt(c, 'ERROR', 0, 22, { font: 'Silk', size: 22, fill: '#ff3b3b' }); }
  else for (const sd of [-1, 1]) { const ex = sd * 32 + (o.look ? o.look[0] * 8 : 0), ey = 8 + (o.look ? o.look[1] * 6 : 0);
    if (ek === 'x') { c.beginPath(); c.moveTo(ex - 13, ey - 13); c.lineTo(ex + 13, ey + 13); c.moveTo(ex + 13, ey - 13); c.lineTo(ex - 13, ey + 13); c.stroke(); }
    else if (ek === 'happy') { c.beginPath(); c.arc(ex, ey + 8, 15, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else if (ek === 'sad') { c.beginPath(); c.ellipse(ex, ey, 14, 19, 0, 0, TAU); c.fill(); c.fillStyle = '#0a0a0e'; c.save(); c.translate(ex, ey - 20); c.rotate(sd * .45); c.fillRect(-30, -14, 60, 22); c.restore(); c.fillStyle = eyeCol; }
    else if (ek === 'angry') { c.beginPath(); c.ellipse(ex, ey, 14, 19, 0, 0, TAU); c.fill(); c.fillStyle = '#0a0a0e'; c.save(); c.translate(ex, ey - 20); c.rotate(-sd * .5); c.fillRect(-30, -14, 60, 24); c.restore(); c.fillStyle = eyeCol; }
    else if (ek === 'hollow') { c.beginPath(); c.ellipse(ex, ey, 13, 18, 0, 0, TAU); c.lineWidth = 5; c.stroke(); }
    else if (ek === 'dead') { c.fillRect(ex - 14, ey - 3, 28, 6); }
    else if (ek === 'wide') { c.beginPath(); c.ellipse(ex, ey, 17, 23, 0, 0, TAU); c.fill(); }
    else { c.beginPath(); c.ellipse(ex, ey, 14, 20, 0, 0, TAU); c.fill(); } }
  // hair / hats
  if (o.kind === 'n') { c.fillStyle = D.hair; c.beginPath(); c.moveTo(-92, -20); c.bezierCurveTo(-100, -100, 100, -100, 92, -20); c.lineTo(70, -40); c.lineTo(40, -30); c.lineTo(10, -46); c.lineTo(-30, -30); c.lineTo(-60, -44); c.closePath(); c.fill(); c.strokeStyle = '#1a1a20'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#17171c'; c.beginPath(); c.moveTo(-88, -52); c.bezierCurveTo(-80, -118, 80, -118, 88, -52); c.closePath(); c.fill(); c.fillStyle = '#2a2a32'; c.fillRect(-92, -62, 184, 14); for (let i = 0; i < 5; i++) { ell(c, -56 + i * 28, -55, 7, 7); c.fillStyle = '#ffd21f'; c.fill(); } }
  else if (o.kind === 'uzi') { c.fillStyle = D.hair; c.beginPath(); c.moveTo(-96, 40); c.bezierCurveTo(-108, -90, 108, -90, 96, 40); c.lineTo(78, 20); c.lineTo(74, -34); c.lineTo(30, -36); c.lineTo(-20, -30); c.lineTo(-74, -36); c.lineTo(-78, 20); c.closePath(); c.fill(); c.strokeStyle = '#1a1a20'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#1b1b22'; c.beginPath(); c.moveTo(-90, -40); c.bezierCurveTo(-88, -124, 88, -124, 90, -40); c.closePath(); c.fill(); c.fillStyle = '#2c2c36'; c.fillRect(-92, -54, 184, 18); }
  else if (o.kind === 'maid') { c.fillStyle = D.hair; c.beginPath(); c.moveTo(-94, 30); c.bezierCurveTo(-104, -100, 104, -100, 94, 30); c.lineTo(76, -30); c.lineTo(40, -44); c.lineTo(0, -32); c.lineTo(-40, -44); c.lineTo(-76, -30); c.closePath(); c.fill(); c.fillStyle = D.trim; c.fillRect(-60, -74, 120, 12);
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 28, -92, 30, 18, sd * -.4, 0, TAU); c.fillStyle = D.hair; c.fill(); } }
  else { c.fillStyle = D.hair; c.beginPath(); c.moveTo(-90, -30); c.bezierCurveTo(-90, -110, 90, -110, 90, -30); c.closePath(); c.fill(); c.fillStyle = '#f2c14a'; c.fillRect(-94, -42, 188, 14); }
  if (o.tailFace) { /* nothing on the head */ }
  c.restore(); c.restore();
}
