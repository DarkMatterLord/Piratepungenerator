'use strict';
/* Word-timed captions.  Error: heavy glitching caps on a black plate.  Cyn: amber terminal text typed on.
   Stage directions from the lyric sheet ("[Head Tilt]") appear as small system tags above the plate.
   A shot can set CAP.yOnce (move the plate), CAP.offOnce (hide this frame) or CAP.noCue (hide tags) while it draws. */
const CAP = { y: 972, yOnce: null, offOnce: false, noCue: false, solver: [246, 253] };
function capLineAt(t) { let i = -1; for (let k = 0; k < LY.length; k++) { const L = LY[k], nx = LY[k + 1]; const hold = nx && nx.start - L.end < .5 ? 0 : .35; if (t >= L.start - .05 && t < L.end + hold) i = k; } return i; }
function drawCaptions(c, t) {
  const y = CAP.yOnce == null ? CAP.y : CAP.yOnce, off = CAP.offOnce, noCue = CAP.noCue; CAP.yOnce = null; CAP.offOnce = false; CAP.noCue = false;
  if (!noCue) drawCues(c, t, y);
  if (off) return;
  const i = capLineAt(t); if (i < 0) return;
  const L = LY[i], cyn = L.who === 'cyn', solver = i >= CAP.solver[0] && i <= CAP.solver[1];
  const font = cyn ? (solver ? 'OrbitronX' : 'Mono') : 'RubikMono', size = cyn ? (solver ? 60 : 58) : 52;
  c.save(); setFont(c, font, size); c.letterSpacing = cyn ? '1px' : '0px';
  const words = L.words.map(w => cyn ? w.w : w.w.toUpperCase()), sp = c.measureText(' ').width * (cyn ? 1 : .8);
  const ws = words.map(w => c.measureText(w).width); const rows = [[]]; let acc = 0; const maxW = 1560;
  for (let k = 0; k < words.length; k++) { if (acc + ws[k] > maxW && rows[rows.length - 1].length) { rows.push([]); acc = 0; } rows[rows.length - 1].push(k); acc += ws[k] + sp; }
  const lh = size * 1.28, rowW = rows.map(r => r.reduce((a, k) => a + ws[k], 0) + sp * (r.length - 1)), bw = Math.max(...rowW) + 70, bh = rows.length * lh + 26, by = y - bh / 2;
  const a = clamp((t - L.start + .05) / .08);
  // plate
  c.globalAlpha = a * .86; c.fillStyle = cyn ? '#060504' : '#0a0a0d'; rrect(c, W / 2 - bw / 2, by, bw, bh, cyn ? 4 : 10); c.fill(); c.globalAlpha = a;
  if (cyn) { c.strokeStyle = solver ? COL.red : COL.amber; c.lineWidth = 2.5; c.strokeRect(W / 2 - bw / 2, by, bw, bh); c.fillStyle = solver ? COL.red : COL.amber; c.fillRect(W / 2 - bw / 2, by, 10, bh); }
  else { const f = Math.floor(frameOf(t) / 3); c.fillStyle = COL.red; c.fillRect(W / 2 - bw / 2 - 8 + (hash2(f, 1) - .5) * 10, by + 8, 8, bh * .4); c.fillStyle = COL.yel; c.fillRect(W / 2 + bw / 2 + (hash2(f, 2) - .5) * 10, by + bh * .3, 8, bh * .4); c.fillStyle = COL.blu; c.fillRect(W / 2 - bw / 2 + 30 + hash2(f, 3) * 60, by + bh - 3, 90, 6); }
  let caretX = null, caretY = null;
  rows.forEach((r, ri) => { let x = W / 2 - rowW[ri] / 2; const yy = by + 13 + lh * (ri + .5);
    for (const k of r) { const wt0 = L.words[k].t, wt1 = k + 1 < L.words.length ? L.words[k + 1].t : L.end, sung = t >= wt0 - .03, cur = sung && t < wt1 - .03, age = t - wt0, w = words[k];
      c.save(); c.textAlign = 'left'; c.textBaseline = 'middle'; setFont(c, font, size);
      if (cyn) { if (sung) { if (solver) { c.fillStyle = 'rgba(216,31,45,.8)'; c.fillText(w, x + 4 + Math.sin(t * 9 + k) * 3, yy + 3); } c.fillStyle = cur ? '#fff6d0' : (solver ? '#ffd21f' : '#ffcf2e'); if (cur) { c.shadowColor = COL.amber; c.shadowBlur = 16; } c.fillText(w, x, yy); caretX = x + ws[k] + 6; caretY = yy; } }
      else { const stut = /[-—]/.test(L.words[k].w), shout = L.words[k].w.replace(/[^A-Za-z]/g, '').length > 1 && L.words[k].w === L.words[k].w.toUpperCase();
        if (!sung) { c.fillStyle = '#55555e'; c.fillText(w, x, yy); }
        else { const pop = cur ? 1 + .14 * Math.exp(-age * 9) : 1, jx = (cur && stut ? jit(t, k * 7 + 1, 1) * 7 : 0), jy = (cur && stut ? jit(t, k * 7 + 2, 1) * 5 : 0);
          c.translate(x + ws[k] / 2 + jx, yy + jy); c.scale(pop, pop); c.textAlign = 'center';
          if (cur || stut) { c.fillStyle = COL.blu; c.fillText(w, -4, 0); c.fillStyle = COL.red; c.fillText(w, 4, 0); }
          c.fillStyle = cur ? (shout ? '#ff4250' : COL.yel) : '#f4f4f6'; c.fillText(w, 0, 0); } }
      c.restore(); x += ws[k] + sp; } });
  if (cyn && Math.floor(t * 3.2) % 2 === 0) { c.fillStyle = COL.amber; if (caretX == null) { caretX = W / 2 - rowW[0] / 2; caretY = by + 13 + lh * .5; } c.fillRect(caretX, caretY - size * .4, size * .5, size * .8); }
  c.restore();
}
function cueTag(c, s, x, y, who, a = 1, t = 0) { c.save(); c.globalAlpha *= a; setFont(c, 'Silk', 32); const label = '[ ' + s.toUpperCase() + ' ]', w = c.measureText(label).width + 30; const cyn = who === 'cyn';
  c.fillStyle = cyn ? 'rgba(6,5,4,.88)' : 'rgba(10,10,13,.88)'; c.fillRect(x - w / 2, y - 26, w, 52); c.strokeStyle = cyn ? COL.amber : COL.red; c.lineWidth = 2; c.strokeRect(x - w / 2, y - 26, w, 52);
  txt(c, label, x + (cyn ? 0 : jit(t, 3, 2) * 2), y + 1, { font: 'Silk', size: 32, fill: cyn ? COL.amber : '#fff' }); c.restore(); }
function drawCues(c, t, y) { const cy = y - 110 < 70 ? y + 110 : y - 110;
  for (let k = 0; k < LY.length; k++) { const L = LY[k]; if (t < L.start - 6 || t > L.end + 6) continue; const prev = LY[k - 1];
    if (L.pre.length) { const gap = prev ? L.start - prev.end : 9, t0 = L.start - Math.max(1.3, Math.min(2.6, gap)), t1 = L.start - .02; if (t >= t0 && t < t1) { const who = (prev && gap < 1 && prev.who !== L.who) ? L.who : L.who; cueTag(c, L.pre.join('  ·  '), W / 2, cy, who, bump(t, t0, t1 + .1, .12), t); } }
    if (L.post.length) { const t0 = L.end + .05, t1 = L.end + 2.6; if (t >= t0 && t < t1) cueTag(c, L.post.join('  ·  '), W / 2, cy, L.who, bump(t, t0, t1, .12), t); } }
}
