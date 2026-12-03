'use strict';
/* Drawing primitives. All art is authored in greys (the post pass tints it), 1920x1080 logical units. */

/* ---------- basics ---------- */
const g = v => { v = Math.round(clamp(v) * 255); return `rgb(${v},${v},${v})`; };
const ga = (v, a) => { v = Math.round(clamp(v) * 255); return `rgba(${v},${v},${v},${a})`; };
function rrect(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); }
function cam(c, cx, cy, z = 1, rot = 0) { c.translate(W / 2, H / 2); c.scale(z, z); c.rotate(rot); c.translate(-cx, -cy); }
function blobPath(c, cx, cy, r, seed, wob = .25, n = 14, phase = 0) {
  c.beginPath();
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; const rr = r * (1 + wob * (hash2(i, seed) * 2 - 1) + wob * .4 * Math.sin(phase + i * 1.7)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  for (let i = 0; i < n; i++) { const p0 = pts[i], p1 = pts[(i + 1) % n]; const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; if (i === 0) c.moveTo(mx, my); const p2 = pts[(i + 2) % n]; c.quadraticCurveTo(p1[0], p1[1], (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2); }
  c.closePath();
}

/* ---------- type ---------- */
function setFont(c, fam, size, style = '') { c.font = `${style} ${size}px "${fam}"`; }
function txt(c, s, x, y, o = {}) {
  c.save();
  setFont(c, o.font || 'Limelight', o.size || 60, o.style || '');
  c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
  if (o.sp) c.letterSpacing = o.sp + 'px';
  c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1);
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.shadow) { c.fillStyle = o.shadow; c.fillText(s, o.shx == null ? 5 : o.shx, o.shy == null ? 5 : o.shy); }
  if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.lw || 8; c.strokeStyle = o.stroke; c.strokeText(s, 0, 0); }
  c.fillStyle = o.fill || '#fff'; c.fillText(s, 0, 0);
  c.restore();
}
function wrapWords(c, words, maxW) { const lines = [[]]; let w = 0; const sp = c.measureText(' ').width; for (const wd of words) { const ww = c.measureText(wd).width; if (w + ww > maxW && lines[lines.length - 1].length) { lines.push([]); w = 0; } lines[lines.length - 1].push(wd); w += ww + sp; } return lines; }
// text whose letters jitter independently (hand-inked / unstable)
function jtxt(c, s, x, y, o = {}, t = 0, amp = 2, hold = 3) {
  c.save(); setFont(c, o.font || 'Limelight', o.size || 60, o.style || ''); c.textBaseline = 'middle'; c.textAlign = 'left';
  const tw = c.measureText(s).width; let px = x - (o.align === 'left' ? 0 : o.align === 'right' ? tw : tw / 2);
  for (let i = 0; i < s.length; i++) { const ch = s[i]; const w = c.measureText(ch).width; const dx = jit(t, i * 3.1 + (o.seed || 0), hold) * amp, dy = jit(t, i * 7.7 + 5 + (o.seed || 0), hold) * amp, r = jit(t, i * 1.3 + 9, hold) * amp * .008;
    c.save(); c.translate(px + w / 2 + dx, y + dy); c.rotate(r + (o.rot || 0)); c.textAlign = 'center';
    if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.lw || 8; c.strokeStyle = o.stroke; c.strokeText(ch, 0, 0); }
    c.fillStyle = o.fill || '#fff'; c.fillText(ch, 0, 0); c.restore(); px += w; }
  c.restore();
}

/* ---------- vintage stage ---------- */
const FLOOR_Y = 800;
function drawStage(c, t, o = {}) {
  const spot = o.spot || { x: 960, y: 560, r: 520, a: 1 }; const dim = o.dim || 0; const tone = o.tone == null ? .74 : o.tone;
  // wall
  c.fillStyle = g(tone * (1 - dim * .6)); c.fillRect(-200, -200, W + 400, FLOOR_Y + 200);
  if (o.rays !== false) {   // sunburst backdrop
    c.save(); c.translate(o.rx == null ? 960 : o.rx, o.ry == null ? 640 : o.ry); const n = 28; const rot = (o.raySpin || 0) * t;
    for (let i = 0; i < n; i += 2) { c.beginPath(); c.moveTo(0, 0); const a0 = i / n * TAU + rot, a1 = (i + 1) / n * TAU + rot; c.lineTo(Math.cos(a0) * 1900, Math.sin(a0) * 1900); c.lineTo(Math.cos(a1) * 1900, Math.sin(a1) * 1900); c.closePath(); c.fillStyle = ga(1, .1 * (1 - dim)); c.fill(); }
    c.restore();
  }
  if (spot.a > 0) { const gr = c.createRadialGradient(spot.x, spot.y, spot.r * .25, spot.x, spot.y, spot.r); gr.addColorStop(0, ga(1, .75 * spot.a)); gr.addColorStop(.7, ga(1, .28 * spot.a)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(-200, -200, W + 400, FLOOR_Y + 200); }
  // wall stains / age
  c.save(); c.globalAlpha = .045; for (let i = 0; i < 6; i++) { c.fillStyle = g(.2); blobPath(c, 240 + hash(i * 3.3) * 1440, hash(i * 9.1) * 700, 40 + hash(i) * 90, i + 40, .5); c.fill(); } c.restore();
  // floor
  const fg = c.createLinearGradient(0, FLOOR_Y, 0, H); fg.addColorStop(0, g(.46 * (1 - dim * .5))); fg.addColorStop(1, g(.26 * (1 - dim * .5))); c.fillStyle = fg; c.fillRect(-200, FLOOR_Y, W + 400, H - FLOOR_Y + 200);
  c.strokeStyle = ga(0, .45); c.lineWidth = 3;
  for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(960 + i * 110, FLOOR_Y); c.lineTo(960 + i * 330, H + 20); c.stroke(); }
  c.fillStyle = g(.12); c.fillRect(-200, FLOOR_Y - 10, W + 400, 14);
  // spotlight pool on the floor
  if (spot.a > 0) { c.save(); c.globalAlpha = .5 * spot.a; const fx = o.pool || spot.x; const pg = c.createRadialGradient(fx, FLOOR_Y + 120, 10, fx, FLOOR_Y + 120, 520); pg.addColorStop(0, ga(1, .8)); pg.addColorStop(1, ga(1, 0)); c.translate(0, (FLOOR_Y + 120) * (1 - .32)); c.scale(1, .32); c.fillStyle = pg; c.fillRect(-200, FLOOR_Y - 900, W + 400, 2400); c.restore(); }
  if (dim > 0) { c.fillStyle = ga(0, dim * .55); c.fillRect(-200, -200, W + 400, H + 400); }
}
function drawCurtains(c, t, o = {}) {
  const open = o.open == null ? 1 : o.open; const sway = Math.sin(t * .9) * 4; const dark = o.dark == null ? .16 : o.dark;
  for (const side of [-1, 1]) {
    c.save(); c.translate(960, 0); c.scale(side, 1);
    const inner = lerp(40, 560, open);          // distance from centre to curtain's inner edge at the top
    c.beginPath(); c.moveTo(inner, -20);
    c.bezierCurveTo(inner + 30 + sway, 300, inner + 150 * open, 520, inner + 190 * open + sway, 700);
    c.bezierCurveTo(inner + 120 * open, 820, inner + 60 * open, 930, inner + 40 * open - sway, H + 20);
    c.lineTo(1200, H + 20); c.lineTo(1200, -20); c.closePath();
    c.fillStyle = g(dark); c.fill(); c.save(); c.clip();
    for (let i = 0; i < 16; i++) { const x = inner - 40 + i * 46 + Math.sin(i * 2.1) * 10; const gr = c.createLinearGradient(x, 0, x + 46, 0); gr.addColorStop(0, ga(0, .5)); gr.addColorStop(.5, ga(1, .1)); gr.addColorStop(1, ga(0, .35)); c.fillStyle = gr; c.fillRect(x, -20, 46, H + 40); }
    c.restore();
    c.strokeStyle = g(.03); c.lineWidth = 6; c.stroke();
    // tie-back
    c.restore();
  }
  // valance
  c.fillStyle = g(dark * .8); c.beginPath(); c.moveTo(200, -20); c.lineTo(1720, -20); c.lineTo(1720, 90);
  const n = 9; for (let i = n; i > 0; i--) { const x1 = 200 + (1520 / n) * (i - 1), x0 = 200 + (1520 / n) * i; c.quadraticCurveTo((x0 + x1) / 2, 190 + Math.sin(t + i) * 3, x1, 90); }
  c.closePath(); c.fill(); c.strokeStyle = g(.03); c.lineWidth = 6; c.stroke();
  c.strokeStyle = g(.55); c.lineWidth = 5; c.beginPath(); for (let i = 0; i < n; i++) { const x0 = 200 + (1520 / n) * i, x1 = x0 + 1520 / n; c.moveTo(x0, 78); c.quadraticCurveTo((x0 + x1) / 2, 172, x1, 78); } c.stroke();
}

/* ---------- intertitle card ---------- */
function cardBG(c, t, o = {}) {
  c.fillStyle = g(o.bg == null ? .05 : o.bg); c.fillRect(0, 0, W, H);
  const x0 = o.x0 == null ? 300 : o.x0, x1 = W - x0, y0 = 70, y1 = H - 70; const col = g(o.ink == null ? .88 : o.ink);
  c.strokeStyle = col; c.lineWidth = 7; rrect(c, x0, y0, x1 - x0, y1 - y0, 34); c.stroke();
  c.lineWidth = 2.5; rrect(c, x0 + 18, y0 + 18, x1 - x0 - 36, y1 - y0 - 36, 22); c.stroke();
  // corner flourishes
  for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    c.save(); c.translate(cx + sx * 62, cy + sy * 62); c.scale(sx, sy); c.strokeStyle = col; c.lineWidth = 4; c.fillStyle = col;
    c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(34, 0); c.bezierCurveTo(80, -6, 120, 14, 150, 0); c.moveTo(0, 34); c.bezierCurveTo(-6, 80, 14, 120, 0, 150); c.stroke();
    c.beginPath(); c.arc(156, 0, 6, 0, TAU); c.arc(0, 156, 6, 0, TAU); c.fill(); c.restore();
  }
}
function ornament(c, x, y, w, col) { c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - 26, y); c.moveTo(x + 26, y); c.lineTo(x + w / 2, y); c.stroke(); c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 16, y); c.lineTo(x, y + 12); c.lineTo(x - 16, y); c.closePath(); c.fill(); c.restore(); }

/* ---------- film leader ---------- */
function leader(c, n, ph) {
  c.fillStyle = g(.62); c.fillRect(0, 0, W, H);
  c.save(); c.translate(960, 540);
  c.fillStyle = g(.5); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1200, -TAU / 4, -TAU / 4 + ph * TAU); c.closePath(); c.fill();
  c.strokeStyle = g(.08); c.lineWidth = 5; c.beginPath(); c.moveTo(-1000, 0); c.lineTo(1000, 0); c.moveTo(0, -600); c.lineTo(0, 600); c.stroke();
  c.lineWidth = 9; for (const r of [360, 310]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
  c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(-TAU / 4 + ph * TAU) * 1200, Math.sin(-TAU / 4 + ph * TAU) * 1200); c.stroke();
  txt(c, String(n), 0, 22, { font: 'Limelight', size: 460, fill: g(.06) });
  c.restore();
}

/* ---------- ink ---------- */
// drips hanging down from the line y between x0..x1
function drips(c, x0, x1, y, amt, t, seed, o = {}) {
  const n = o.n || Math.max(3, Math.round((x1 - x0) / 46)); const maxLen = o.len || 260; c.fillStyle = o.color || '#000';
  for (let i = 0; i < n; i++) {
    const h1 = hash2(i, seed), h2 = hash2(i, seed + 3), h3 = hash2(i, seed + 7);
    const x = x0 + (i + h1) / n * (x1 - x0); const w = (o.w || 16) * (.4 + h2 * 1.1);
    const grow = clamp(amt * 1.6 - h3 * .6); if (grow <= 0) continue;
    const len = maxLen * grow * (.25 + h2 * .85) * (1 + .08 * Math.sin(t * (1 + h1) + i));
    c.beginPath(); c.moveTo(x - w * 1.6, y - 2); c.quadraticCurveTo(x - w * .5, y + 4, x - w * .5, y + Math.min(len, w * 2));
    c.lineTo(x - w * .5, y + len); c.arc(x, y + len, w * (.5 + .35 * h3), Math.PI, 0, true); c.lineTo(x + w * .5, y + Math.min(len, w * 2));
    c.quadraticCurveTo(x + w * .5, y + 4, x + w * 1.6, y - 2); c.closePath(); c.fill();
    if (o.drops && h3 > .5) { const ph = ((t * (.5 + h1) + h2 * 5) % 1.6) / 1.6; const dy = y + len + ph * ph * (o.fall || 500); c.beginPath(); c.ellipse(x, dy, w * .3, w * .45 * (1 + ph), 0, 0, TAU); c.fill(); }
  }
}
// ink curtain descending from the top to y=level (with drips), or a pool rising from the bottom
function inkTop(c, level, t, seed, o = {}) { c.fillStyle = o.color || '#000'; c.beginPath(); c.moveTo(-50, -50); c.lineTo(-50, level); const n = 24; for (let i = 0; i <= n; i++) { const x = -50 + (W + 100) * i / n; c.lineTo(x, level + 14 * Math.sin(i * 1.3 + t * 1.1 + seed) + 22 * (hash2(i, seed) - .5)); } c.lineTo(W + 50, -50); c.closePath(); c.fill(); drips(c, -40, W + 40, level - 6, o.amt == null ? 1 : o.amt, t, seed + 1, { len: o.len || 300, w: o.w || 22, n: o.n || 34, color: o.color, drops: o.drops }); }
function inkPool(c, level, t, seed, o = {}) { c.fillStyle = o.color || '#000'; c.beginPath(); c.moveTo(-50, H + 50); c.lineTo(-50, level); const n = 40; for (let i = 0; i <= n; i++) { const x = -50 + (W + 100) * i / n; c.lineTo(x, level + (o.wave || 10) * Math.sin(i * .9 + t * 1.7 + seed) + (o.wave || 10) * .6 * Math.sin(i * 2.3 - t * 2.3)); } c.lineTo(W + 50, H + 50); c.closePath(); c.fill(); }
function splat(c, x, y, r, seed, o = {}) { c.fillStyle = o.color || '#000'; blobPath(c, x, y, r, seed, .35, 13); c.fill(); for (let i = 0; i < (o.n || 10); i++) { const a = hash2(i, seed) * TAU, d = r * (1.1 + hash2(i, seed + 1) * 1.4), rr = r * (.05 + .16 * hash2(i, seed + 2)); ell(c, x + Math.cos(a) * d, y + Math.sin(a) * d, rr * 1.5, rr, a); c.fill(); if (hash2(i, seed + 4) > .5) { c.lineWidth = rr * .7; c.strokeStyle = o.color || '#000'; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.stroke(); } } }
// branching cracks / veins from a point
function cracks(c, x, y, len, seed, prog = 1, o = {}) {
  c.strokeStyle = o.color || '#000'; c.lineCap = 'round';
  const br = (px, py, a, l, w, s, d) => { if (l < 14 || d > 5) return; const segs = 4; let qx = px, qy = py; c.lineWidth = w; c.beginPath(); c.moveTo(px, py);
    for (let i = 1; i <= segs; i++) { a += (hash2(i, s) - .5) * .9; qx += Math.cos(a) * l / segs; qy += Math.sin(a) * l / segs; c.lineTo(qx, qy); } c.stroke();
    br(qx, qy, a + .5 + hash2(1, s) * .4, l * .62, w * .7, s * 1.7 + 1, d + 1); if (hash2(2, s) > .25) br(qx, qy, a - .5 - hash2(3, s) * .4, l * .55, w * .7, s * 2.3 + 2, d + 1); };
  const n = o.n || 6; for (let i = 0; i < n; i++) br(x, y, i / n * TAU + hash2(i, seed), len * prog * (.6 + .6 * hash2(i, seed + 1)), o.w || 5, seed + i * 11, 0);
}

/* ---------- mouths & eyes ---------- */
// A crescent grin full of teeth. cx,cy = centre; w = width; h = max thickness; o.curve = how much the smile bows down.
function grin(c, cx, cy, w, h, o = {}) {
  const n = o.n || 14, curve = o.curve == null ? .5 : o.curve, open = o.open || 0, seed = o.seed || 1, style = o.style || 'human';
  const tooth = o.tooth || (style === 'human' ? [.93, .9, .8] : [1, .85, .5]);
  const U = u => cy - curve * w * .22 + curve * w * .44 * (1 - Math.pow(2 * u - 1, 2)) - h * .5 * Math.pow(Math.sin(Math.PI * u), .7);
  const TH = u => h * Math.pow(Math.sin(Math.PI * clamp(u, .001, .999)), .55);
  const X = u => cx - w / 2 + u * w;
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha; if (o.rot) { c.translate(cx, cy); c.rotate(o.rot); c.translate(-cx, -cy); }
  // lips / gum cavity
  c.beginPath(); const N = 30; for (let i = 0; i <= N; i++) { const u = i / N; c.lineTo(X(u), U(u) - 6); } for (let i = N; i >= 0; i--) { const u = i / N; c.lineTo(X(u), U(u) + TH(u) * (1 + open) + 6); } c.closePath();
  c.fillStyle = o.gum || (style === 'human' ? 'rgb(58,10,12)' : '#050302'); c.fill();
  if (o.inner) o.inner(U, TH, X);       // let callers draw things in the throat (second mouth...)
  for (let i = 0; i < n; i++) {
    const u0 = (i + .06) / n, u1 = (i + .94) / n, um = (u0 + u1) / 2; const th = TH(um); if (th < 3) continue;
    const hh = hash2(i, seed), h2 = hash2(i, seed + 5); const shade = .82 + .18 * hh;
    const col = `rgb(${Math.round(255 * tooth[0] * shade)},${Math.round(255 * tooth[1] * shade)},${Math.round(255 * tooth[2] * (shade - .1 * h2))})`;
    const split = .5 + (h2 - .5) * .12 * (style === 'demon' ? 2 : 1);
    const gapT = th * open * .5;
    const jag = style === 'demon' ? (hh - .5) * th * .22 : 0;
    // upper tooth
    let y0 = U(um), y1 = U(um) + th * split - 2 + jag;
    c.fillStyle = col; rrect(c, X(u0), y0, X(u1) - X(u0), Math.max(2, y1 - y0), Math.min(9, (X(u1) - X(u0)) * .3)); c.fill();
    // lower tooth
    y0 = U(um) + th * split + 2 + gapT * 2 + jag; y1 = U(um) + th * (1 + open);
    c.fillStyle = col; rrect(c, X(u0) + 1, y0, X(u1) - X(u0) - 2, Math.max(2, y1 - y0), Math.min(9, (X(u1) - X(u0)) * .3)); c.fill();
    if (o.stain) { c.fillStyle = `rgba(40,10,0,${.25 * h2})`; c.fillRect(X(u0), U(um) + th * split - 6, X(u1) - X(u0), 12 + gapT * 2); }
  }
  if (style === 'demon') { c.fillStyle = '#000'; for (let i = 0; i < n; i++) { const u = (i + hash2(i, seed + 9)) / n; const th = TH(u); if (hash2(i, seed + 2) > .45) { const x = X(u), y = U(u) - 8, ln = th * (.3 + .8 * hash2(i, seed + 3)) * (o.drip == null ? 1 : o.drip), ww = 5 + 9 * hash2(i, seed + 4); c.beginPath(); c.moveTo(x - ww * 1.5, y); c.lineTo(x - ww * .5, y + ln); c.arc(x, y + ln, ww * .5, Math.PI, 0, true); c.lineTo(x + ww * 1.5, y); c.closePath(); c.fill(); } } }
  c.restore();
}
function eyeBall(c, x, y, r, o = {}) {
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  const sy = o.sy || 1; c.translate(x, y); c.scale(1, sy);
  const gr = c.createRadialGradient(-r * .2, -r * .25, r * .1, 0, 0, r); gr.addColorStop(0, o.c0 || 'rgb(250,248,235)'); gr.addColorStop(1, o.c1 || 'rgb(190,186,165)');
  c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  if (o.rim !== false) { c.strokeStyle = '#000'; c.lineWidth = r * .08; c.stroke(); }
  const pr = r * (o.pupil == null ? .28 : o.pupil); const lx = (o.lx || 0) * (r - pr) * .8, ly = (o.ly || 0) * (r - pr) * .8;
  c.fillStyle = '#000'; c.beginPath(); c.arc(lx, ly, pr, 0, TAU); c.fill();
  if (o.pie) { c.fillStyle = 'rgb(240,238,225)'; c.beginPath(); c.moveTo(lx, ly); c.arc(lx, ly, pr * 1.05, -1.2, -.6); c.closePath(); c.fill(); }
  c.restore();
}

/* ---------- long hand (silhouette or glove) ---------- */
// base at (x,y), pointing along angle a. fingers splay; curl 0..1 closes them.
function clawHand(c, x, y, s, a, o = {}) {
  const fill = o.fill || '#000', n = o.n || 4, curl = o.curl || 0, t = o.t || 0, seed = o.seed || 0;
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s * (o.flip ? -1 : 1));
  c.lineJoin = 'round'; c.lineCap = 'round'; c.fillStyle = fill; c.strokeStyle = fill;
  if (o.arm) { c.beginPath(); c.moveTo(-o.arm, -(o.armW || 14)); c.lineTo(0, -30); c.lineTo(0, 30); c.lineTo(-o.arm, (o.armW || 14)); c.closePath(); c.fill(); }
  ell(c, 40, 0, 62, 50); c.fill();
  for (let i = 0; i <= n; i++) {
    const thumb = i === n; const u = thumb ? 0 : (n > 1 ? i / (n - 1) - .5 : 0);
    let ang = thumb ? -1.15 : u * .8; let px = thumb ? 25 : 80 + (.25 - u * u) * 30, py = thumb ? -36 : u * 84;
    const lens = thumb ? [70, 58] : [(118 - Math.abs(u) * 30) * (o.long || 1), 96 * (o.long || 1), 78 * (o.long || 1)]; const w = thumb ? 24 : 22;
    ang += Math.sin(t * 1.3 + i * 1.9 + seed) * .07;
    const bendJ = thumb ? .32 : .08 + curl * 1.0;
    const pts = [[px, py]];
    for (let k = 0; k < lens.length; k++) { if (k > 0) ang += bendJ; px += Math.cos(ang) * lens[k]; py += Math.sin(ang) * lens[k]; pts.push([px, py]); }
    c.strokeStyle = fill;
    for (let k = 0; k < pts.length - 1; k++) { c.lineWidth = w * (1 - k * .22); c.beginPath(); c.moveTo(pts[k][0], pts[k][1]); c.lineTo(pts[k + 1][0], pts[k + 1][1]); c.stroke(); }
    if (o.claw) { const p = pts[pts.length - 1], q = pts[pts.length - 2]; const aa = Math.atan2(p[1] - q[1], p[0] - q[0]); c.fillStyle = o.clawFill || fill; c.beginPath(); c.moveTo(p[0] + Math.sin(aa) * 7, p[1] - Math.cos(aa) * 7); c.lineTo(p[0] + Math.cos(aa + .2) * 50, p[1] + Math.sin(aa + .2) * 50); c.lineTo(p[0] - Math.sin(aa) * 7, p[1] + Math.cos(aa) * 7); c.closePath(); c.fill(); c.fillStyle = fill; }
  }
  if (o.lines) { c.strokeStyle = o.lines; c.lineWidth = 4; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(16, i * 16); c.lineTo(60, i * 18); c.stroke(); } }
  c.restore();
}

/* ---------- misc ---------- */
function irisMask(c, x, y, r) { c.fillStyle = '#000'; c.beginPath(); c.rect(-100, -100, W + 200, H + 200); c.arc(x, y, Math.max(0, r), 0, TAU, true); c.fill('evenodd'); }
function coverImage(c, img, o = {}) {   // draw image covering the frame with Ken-Burns params
  const z = o.z || 1, fx = o.fx == null ? .5 : o.fx, fy = o.fy == null ? .5 : o.fy; const s = Math.max(W / img.width, H / img.height) * z; const w = img.width * s, h = img.height * s;
  c.drawImage(img, W / 2 - w * fx + (o.dx || 0), H / 2 - h * fy + (o.dy || 0), w, h);
}
function shade(c, a, col = '#000') { c.save(); c.setTransform(KSCALE, 0, 0, KSCALE, 0, 0); c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
function spotBeam(c, x0, y0, x1, y1, r, a) { c.save(); const gr = c.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, ga(1, a)); gr.addColorStop(1, ga(1, a * .15)); c.fillStyle = gr; const ang = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.sin(ang) * r, y1 + Math.cos(ang) * r); c.lineTo(x1 + Math.sin(ang) * r, y1 - Math.cos(ang) * r); c.closePath(); c.fill(); c.restore(); }
