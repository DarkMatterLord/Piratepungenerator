/* scenes_r3.js — ROUND 3: Beerus's second verse (174.0 – 275.0), lyric lines r3_00 … r3_36.
   Anime staging: one shot per lyric line, cut on the line start (all times come from Show.s / Show.e / word times).
   Garfield's world only ever appears as floating newsprint "vision" panels (B.vision) with flat comic-strip contents.
   Everything is a pure function of song time (no Math.random, no shadowBlur). */
(function () {
  const W = 1920, H = 1080, TAU = Math.PI * 2;
  const cl = U.clamp, lerp = U.lerp, ez = U.ease, INK = '#1c130b';
  const S = (id) => Show.s(id), En = (id) => Show.e(id);
  const wd = (id, re) => { const w = Show.L(id).words.find((x) => re.test(x.w)); return w ? w.s : S(id); };   // start time of a word
  const rp = (t, a, b) => cl((t - a) / (b - a));
  const sm = (t, a, b) => U.smooth(rp(t, a, b));
  const talk = (t) => Show.mouth(t);
  const R_IN = 174.0, R_OUT = 275.0;

  /* ================= local helpers ================= */

  /* Beerus + his aura. o = Beerus.draw options, plus pow (aura power), aw/ah (aura size at s=1), col/col2 */
  function god(ctx, t, o) {
    const s = o.s === undefined ? 0.9 : o.s, x = o.x === undefined ? 960 : o.x, y = o.y === undefined ? 1010 : o.y, pow = o.pow === undefined ? 0.8 : o.pow;
    if (pow > 0.02) FX.aura(ctx, x, y + 14 * s, (o.aw || 620) * s, (o.ah || 1060) * s, t, { pow, col: o.col, col2: o.col2, n: o.n });
    return Beerus.draw(ctx, Object.assign({ t, talk: talk(t) }, o, { x, y, s }));
  }
  const face = (a, s) => [a.head[0], a.head[1] - 40 * s, 150 * s];   // keep-out circle for lightning: face + ear roots
  function clipPoly(ctx, pts, fn) { ctx.save(); U.poly(ctx, pts); ctx.clip(); fn(); ctx.restore(); }
  /* FX.space whose star field (o.sx / o.sy) can drift forever: FX.space's own px slides the nebula off-frame beyond ~±1400 */
  function space(ctx, t, o) {
    FX.space(ctx, t, { hue: o.hue, seed: o.seed, px: o.px || 0, n: 1, starA: 0 });
    FX.stars(ctx, t, { n: o.n || 240, px: o.sx || 0, py: o.sy || 0, seed: 3 + (o.seed || 0), streak: o.streak });
    if (o.dim) { ctx.fillStyle = `rgba(0,0,0,${o.dim})`; ctx.fillRect(0, 0, W, H); }
  }
  function hexMix(h1, h2, k) { const a = U.rgb(h1), b = U.rgb(h2); return '#' + [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], k)).toString(16).padStart(2, '0')).join(''); }
  /* run fn with the Beerus rig's palette sunk into shadow (the eyes stay lit); k = how much true colour survives. Restored straight after. */
  function darkPal(k, fn) {
    const P = Beerus.PAL, keep = {};
    for (const key in P) if (typeof P[key] === 'string' && P[key][0] === '#' && !/^(eye|eyeSh|pupil)$/.test(key)) { keep[key] = P[key]; P[key] = hexMix('#07040f', P[key], cl(k)); }
    try { fn(); } finally { Object.assign(P, keep); }
  }

  /* a jagged crack growing out of (x,y): p = 0..1 how much of it has opened */
  function crackPts(x, y, ang, len, seed, n) {
    const pts = [[x, y]]; let px = x, py = y;
    for (let i = 1; i <= n; i++) { const a = ang + (U.hash(seed * 7.3 + i * 3.1) - 0.5) * 1.35, l = len / n * (0.6 + 0.8 * U.hash(seed * 1.7 + i)); px += Math.cos(a) * l; py += Math.sin(a) * l; pts.push([px, py]); }
    return pts;
  }
  function crack(ctx, x, y, ang, len, seed, p, o = {}) {
    p = cl(p); if (p <= 0.01) return;
    const n = o.n || 9, pts = crackPts(x, y, ang, len, seed, n), m = n * p, k = Math.floor(m), f = m - k, w = o.w || 8;
    const cut = pts.slice(0, k + 1); if (k < n) cut.push([lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)]);
    if (cut.length < 2) return;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; U.poly(ctx, cut, false);
    if (o.glow !== 0) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = U.rgba(o.col || '#b040f0', 0.5); ctx.lineWidth = w * 3.4; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    ctx.strokeStyle = o.dark || '#12041e'; ctx.lineWidth = w * 1.5; ctx.stroke();
    ctx.strokeStyle = o.core || '#f4d8ff'; ctx.lineWidth = w * 0.45; ctx.stroke();
    ctx.restore();
    if (o.branch !== 0) for (let b = 2; b < cut.length - 1; b += 2) crack(ctx, pts[b][0], pts[b][1], ang + (U.hash(seed * 3.3 + b) > 0.5 ? 0.9 : -0.9), len * 0.32, seed * 1.9 + b * 11, (m - b) / 2.2, Object.assign({}, o, { branch: 0, w: w * 0.6, n: 5 }));
  }
  /* fissures spreading over the battlefield floor from his feet */
  function groundCracks(ctx, x, y, p) {
    if (p <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3);
    FX.glow(ctx, 0, 0, 300 + 700 * p, '#e070ff', 0.5 * p);
    for (let i = 0; i < 12; i++) crack(ctx, 0, 0, i / 12 * TAU + (U.hash(i * 2.7) - 0.5) * 0.4, 700 + 500 * U.hash(i * 4.1), 60 + i, p * (0.7 + 0.5 * U.hash(i * 9.3)), { w: 9, col: '#e070ff' });
    ctx.restore();
  }
  /* four-point sparkles twinkling around a point */
  function sparkles(ctx, x, y, r, t, n, col) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col || '#fff6c8';
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + t * 0.4, rr = r * (0.55 + 0.45 * U.hash(i * 3.7)), tw = Math.max(0, Math.sin(t * 5 + i * 2.3)), s = (8 + 16 * U.hash(i * 5.1)) * tw;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.8;
      ctx.beginPath(); ctx.moveTo(px, py - s * 2); ctx.quadraticCurveTo(px, py, px + s * 2, py); ctx.quadraticCurveTo(px, py, px, py + s * 2); ctx.quadraticCurveTo(px, py, px - s * 2, py); ctx.quadraticCurveTo(px, py, px, py - s * 2); ctx.fill();
    }
    ctx.restore();
  }
  /* newsprint shards of a shattered vision panel */
  function shards(ctx, x, y, lt, seed) {
    if (lt < 0 || lt > 0.9) return;
    for (let i = 0; i < 12; i++) {
      const a = U.hash(i * 3.3 + seed) * TAU, v = 700 + 1500 * U.hash(i * 5.7 + seed), px = x + Math.cos(a) * v * lt, py = y + Math.sin(a) * v * lt + 900 * lt * lt, s = 30 + 60 * U.hash(i * 1.9 + seed);
      ctx.save(); ctx.translate(px, py); ctx.rotate(lt * (U.hash(i + seed) - 0.5) * 30); ctx.globalAlpha *= cl(1.6 - lt * 1.8);
      U.poly(ctx, [[-s, -s * 0.5], [s * 0.7, -s * 0.8], [s, s * 0.6], [-s * 0.4, s * 0.7]]); U.fs(ctx, i % 3 ? '#f3e9c9' : '#f2cc5a', '#0c0812', 4);
      ctx.restore();
    }
  }
  function redX(ctx, x, y, s, lt) {
    if (lt <= 0) return; const a = ez.out(rp(lt, 0, 0.12)), b = ez.out(rp(lt, 0.08, 0.2));
    ctx.save(); ctx.lineCap = 'round';
    const stroke = () => { ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x - s + 2 * s * a, y - s + 2 * s * a); if (b > 0) { ctx.moveTo(x + s, y - s); ctx.lineTo(x + s - 2 * s * b, y - s + 2 * s * b); } ctx.stroke(); };
    ctx.strokeStyle = '#1a0408'; ctx.lineWidth = s * 0.34; stroke(); ctx.strokeStyle = '#ff3a30'; ctx.lineWidth = s * 0.2; stroke();
    ctx.restore();
  }
  function plate(ctx, x, y, title, sub, k) {
    if (k <= 0) return; k = ez.outBack(k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.03); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    U.font(ctx, 26, 'Cinzel', 700); const w = Math.max(360, ctx.measureText(sub).width + 70);
    U.rrect(ctx, -w / 2, -62, w, 124, 12); U.fs(ctx, 'rgba(18,6,31,0.88)', '#f2cc5a', 5);
    U.font(ctx, 62, 'Cinzel Decorative', 900); ctx.fillStyle = '#f6cc55'; ctx.fillText(title, 0, -16);
    U.font(ctx, 26, 'Cinzel', 700); ctx.fillStyle = '#efe6ff'; ctx.fillText(sub, 0, 34);
    ctx.restore();
  }
  function heart(c, x, y, s, col) {
    c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.6, y - s * 1.2, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.9); c.closePath();
    c.fillStyle = col || '#e8344a'; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2.5, s * 0.16); c.lineJoin = 'round'; c.stroke();
  }

  /* ---------- flat comic contents for the vision panels (panel coords: 0,0 = top-left) ---------- */
  function room(c, w, h, bg, floor, fy, dots) {
    fy = fy || 0.78; c.fillStyle = Comic.BG[bg] || bg; c.fillRect(0, 0, w, h);
    if (dots) Comic.dots(c, 0, 0, w, h, { color: dots, size: 12, alpha: 0.22 });
    c.fillStyle = floor; c.fillRect(0, h * fy, w, h * (1 - fy));
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(0, h * fy); c.lineTo(w, h * fy); c.stroke();
  }
  function ctext(c, text, x, y, size, fill, font) {
    c.save(); c.font = `${font === 'Bangers' ? 400 : 700} ${size}px "${font || 'Comic Neue'}", "Comic Sans MS", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (font === 'Bangers') { c.strokeStyle = INK; c.lineWidth = size * 0.16; c.strokeText(text, x, y); }
    c.fillStyle = fill || INK; c.fillText(text, x, y); c.restore();
  }
  function signBoard(c, x, y, w, h, text, size, fill) {          // a little hand-lettered sign, base centre at x,y (top of its post)
    c.save(); c.lineJoin = 'round'; U.rrect(c, x - w / 2, y - h, w, h, 6); U.fs(c, fill || '#fffdf4', INK, 6); ctext(c, text, x, y - h / 2 + 2, size, INK); c.restore();
  }
  function tableTop(c, w, h, y, col) {
    c.fillStyle = col || '#b9773a'; c.fillRect(0, y, w, h - y); c.fillStyle = '#8f5524'; c.fillRect(0, y + 26, w, h - y - 26);
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.moveTo(0, y + 26); c.lineTo(w, y + 26); c.stroke();
  }
  /* "a purple lampshade": an artist's impression */
  function lampPanel(c, w, h, t) {
    room(c, w, h, 'peach', '#c98f5a', 0.8, '#e08a3a');
    const x = w * 0.5, fy = h * 0.8; c.lineJoin = 'round'; c.lineCap = 'round';
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#fff6c0'; U.poly(c, [[x - 96, fy - 120], [x + 96, fy - 120], [x + 170, fy + 40], [x - 170, fy + 40]]); c.fill(); c.restore();   // pool of light
    c.fillStyle = '#8a5a2c'; c.strokeStyle = INK; c.lineWidth = 6; U.rrect(c, x - 120, fy - 14, 240, 24, 6); c.fill(); c.stroke();                                  // side table
    c.fillRect(x - 96, fy + 10, 16, 60); c.strokeRect(x - 96, fy + 10, 16, 60); c.fillRect(x + 80, fy + 10, 16, 60); c.strokeRect(x + 80, fy + 10, 16, 60);
    U.ell(c, x, fy - 20, 44, 12); U.fs(c, '#e8b83a', INK, 6); c.beginPath(); c.moveTo(x - 12, fy - 24); c.quadraticCurveTo(x - 30, fy - 70, x - 8, fy - 118); c.lineTo(x + 8, fy - 118); c.quadraticCurveTo(x + 30, fy - 70, x + 12, fy - 24); c.closePath(); U.fs(c, '#2f6fd0', INK, 6);
    for (const sg of [-1, 1]) { U.poly(c, [[x + sg * 18, fy - 222], [x + sg * 74, fy - 322 + Math.sin(t * 9) * 3], [x + sg * 62, fy - 216]]); U.fs(c, '#a88ad6', INK, 6); U.poly(c, [[x + sg * 32, fy - 232], [x + sg * 66, fy - 296], [x + sg * 56, fy - 226]]); c.fillStyle = '#7d5a98'; c.fill(); }   // the ears give it away
    U.poly(c, [[x - 58, fy - 226], [x + 58, fy - 226], [x + 104, fy - 112], [x - 104, fy - 112]]); U.fs(c, '#a88ad6', INK, 7);                                            // the shade
    c.strokeStyle = INK; c.lineWidth = 5; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * 18, fy - 170); c.lineTo(x + sg * 62, fy - 182); c.stroke(); U.ell(c, x + sg * 40, fy - 160, 15, 7); U.fs(c, '#f7d117', INK, 4); U.circ(c, x + sg * 40, fy - 160, 3.5); c.fillStyle = INK; c.fill(); }
    c.beginPath(); c.moveTo(x - 16, fy - 134); c.quadraticCurveTo(x, fy - 142, x + 16, fy - 134); c.stroke();
    c.beginPath(); c.moveTo(x + 60, fy - 112); c.lineTo(x + 60 + Math.sin(t * 5) * 5, fy - 62); c.stroke(); U.circ(c, x + 60 + Math.sin(t * 5) * 5, fy - 56, 7); U.fs(c, '#e8b83a', INK, 4);
    Comic.bubble(c, { kind: 'caption', text: 'A purple lampshade.', x: 12, y: 10, w: w - 60, size: 25 });
  }
  function lasagnaPanel(c, w, h, t) {
    room(c, w, h, 'yellow', '#d9b98a', 0.78, '#f09a2a');
    c.save(); c.translate(w * 0.38, h * 0.42); c.rotate(t * 0.25); c.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i / 12 * TAU - 0.09) * 700, Math.sin(i / 12 * TAU - 0.09) * 700); c.lineTo(Math.cos(i / 12 * TAU + 0.09) * 700, Math.sin(i / 12 * TAU + 0.09) * 700); c.fill(); } c.restore();
    GF.cat(c, { x: w * 0.73, y: h * 0.72 + 90, s: 0.86, pose: 'table', expr: 'hungry', flip: true, t, part: 'body' });
    tableTop(c, w, h, h * 0.72);
    GF.prop.lasagna(c, { x: w * 0.33, y: h * 0.72, s: 1.45, steam: 1, t });
    GF.cat(c, { x: w * 0.73, y: h * 0.72 + 90, s: 0.86, pose: 'table', expr: 'hungry', flip: true, t, part: 'arms' });
  }
  function avoidPanel(c, w, h, t) {
    room(c, w, h, 'mint', '#d9b98a', 0.72, '#5aa88a');
    const hx = w * 0.72, fy = h * 0.9; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 9;                 // the world's smallest hurdle
    c.beginPath(); c.moveTo(hx - 70, fy); c.lineTo(hx - 70, fy - 46); c.moveTo(hx + 70, fy); c.lineTo(hx + 70, fy - 46); c.stroke();
    c.strokeStyle = '#d8342b'; c.lineWidth = 12; c.beginPath(); c.moveTo(hx - 78, fy - 46); c.lineTo(hx + 78, fy - 46); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(hx, fy - 52); c.lineTo(hx, fy - 150); c.stroke();
    signBoard(c, hx, fy - 150, 230, 84, 'CHALLENGE', 34);
    GF.cat(c, { x: w * 0.3, y: h * 0.94, s: 0.95, pose: 'lieback', expr: 'asleep', t });
  }
  function framePanel(c, w, h, t, tp) {
    room(c, w, h, 'lilac', '#c9a070', 0.82, '#9a86d0');
    const u = t * 1.5, cyc = Math.floor(u), ph = u - cyc, dir = cyc % 2 ? 1 : -1, tilt = dir * 0.2 * (1 - 2 * ez.outBack(rp(ph, 0.5, 0.78)));
    GF.prop.frame(c, { x: w * 0.64, y: h * 0.62, s: 1.75, tilt, t });
    GF.cat(c, { x: w * 0.28, y: h * 0.96, s: 1.02, pose: ph > 0.25 && ph < 0.62 ? 'point' : 'stand', expr: t > tp ? 'angry' : 'deadpan', t, look: [0.8, -0.5] });
    Comic.sfx(c, 'TILT', w * 0.86, h * 0.86, { size: 64, at: (cyc + 0.5) / 1.5, t, hold: 0.3, fill: '#ff7a3a' });
    if (t > tp) GF.prop.sweat(c, { x: w * 0.36, y: h * 0.3, s: 1.2, t });
  }
  function mondayPanel(c, w, h, t, ttr) {
    room(c, w, h, 'blue', '#8a7ab0', 0.8, '#3a5aa0');
    const amp = 2 + 7 * rp(t, ttr - 0.1, ttr + 0.2), jx = Math.sin(t * 61) * amp, loom = sm(t, ttr - 1.2, ttr + 0.4);
    c.save(); c.translate(w * 0.25, h * 0.36); c.fillStyle = 'rgba(20,10,50,0.55)';                                    // dread radiating off the wall
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + Math.floor(t * 8) * 0.2; c.beginPath(); c.moveTo(Math.cos(a - 0.06) * 150, Math.sin(a - 0.06) * 150); c.lineTo(Math.cos(a) * (300 + 60 * U.hash(i)), Math.sin(a) * (300 + 60 * U.hash(i))); c.lineTo(Math.cos(a + 0.06) * 150, Math.sin(a + 0.06) * 150); c.fill(); }
    c.restore();
    c.save(); c.translate(w * 0.25, h * 0.6); c.rotate(-0.06 + Math.sin(t * 2.2) * 0.03); GF.prop.calendar(c, { x: 0, y: 0, s: 1.35 + 0.25 * loom, text: 'MONDAY', num: 13, t }); c.restore();
    GF.prop.bed(c, { x: w * 0.68, y: h * 0.95, s: 1.45, layer: 'back', t });
    GF.cat(c, { x: w * 0.7 + jx, y: h * 0.9, s: 0.86, pose: 'sit', expr: 'shock', hair: 1, flip: true, t });
    GF.prop.bed(c, { x: w * 0.68, y: h * 0.95, s: 1.45, layer: 'front', t });
    GF.prop.sweat(c, { x: w * 0.56 + jx, y: h * 0.26, s: 1.3, t });
    if (t > ttr) Comic.sfx(c, 'TREMBLE', w * 0.7, h * 0.13, { size: 58, at: ttr, t, fill: '#bfe3f2', rot: -0.05 + Math.sin(t * 40) * 0.02 });
  }
  function prisonPanel(c, w, h, t, tpz, tdec) {
    room(c, w, h, 'peach', '#b98a5a', 0.8, '#f09a6a');
    GF.prop.window(c, { x: w * 0.8, y: h * 0.62, s: 0.78, t });
    GF.prop.tv(c, { x: w * 0.72, y: h * 0.97, s: 0.62, on: 1, t });
    GF.prop.armchair(c, { x: w * 0.3, y: h * 0.97, s: 0.98, layer: 'back', t });
    GF.cat(c, { x: w * 0.3, y: h * 0.88, s: 0.84, pose: Object.assign({}, GF.POSES.hold, { legs: 'sit', tail: 'down' }), expr: t > tpz + 0.2 && t < tdec ? 'deadpan' : 'smug', hold: 'mug', t });   // seated, mug in both paws
    GF.prop.armchair(c, { x: w * 0.3, y: h * 0.97, s: 0.98, layer: 'front', t });
    const dq = t - tpz; if (dq < 0) return;
    const drop = h * (1 - ez.outBounce(rp(dq, 0, 0.45))), n = 10;                                                       // the bars come down
    c.save(); c.translate(0, -drop);
    for (let i = 0; i < n; i++) { const x = w * (i + 0.5) / n; c.fillStyle = '#3a3a46'; c.fillRect(x - 11, -10, 22, h + 20); c.fillStyle = '#8a8a9a'; c.fillRect(x - 6, -10, 6, h + 20); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x - 11, -10, 22, h + 20); }
    c.fillStyle = '#3a3a46'; c.fillRect(0, 0, w, 26); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-5, 0, w + 10, 26); c.fillRect(0, h - 22, w, 22); c.strokeRect(-5, h - 22, w + 10, 22);
    const k = (d) => ez.outBack(rp(t, tdec + d, tdec + d + 0.2));                                                       // …tastefully decorated
    if (t > tdec) {
      c.save(); c.translate(w * 0.55, h * 0.3); c.scale(k(0), k(0)); c.rotate(-0.04); signBoard(c, 0, 50, 330, 100, 'HOME SWEET HOME', 34, '#fbe58c'); c.restore();
      [[0.15, 0.22, 0.1], [0.85, 0.2, 0.2], [0.35, 0.62, 0.3], [0.75, 0.66, 0.38]].forEach(([fx, fyy, d], i) => { const kk = k(d); if (kk <= 0) return; c.save(); c.translate(w * fx, h * fyy); c.scale(kk, kk); for (const sg of [-1, 1]) { U.poly(c, [[0, 0], [sg * 44, -24], [sg * 44, 24]]); U.fs(c, i % 2 ? '#f6a6b2' : '#e8344a', INK, 5); } U.circ(c, 0, 0, 11); U.fs(c, '#fff0cc', INK, 5); c.restore(); });
      for (let i = 0; i < 9; i++) { const kk = k(0.15 + i * 0.03); if (kk <= 0) continue; const x = w * (0.08 + i * 0.105), y = h * 0.085 + Math.sin(i * 1.3) * 5 + 30; U.poly(c, [[x - 20, 30], [x + 20, 30], [x, 30 + 40 * kk]]); U.fs(c, ['#e8344a', '#f4c531', '#5aa8e8', '#7ac86a'][i % 4], INK, 4); }
    }
    c.restore();
    Comic.sfx(c, 'CLANG!', w * 0.66, h * 0.3, { size: 104, at: tpz + 0.28, t, hold: 0.42, fill: '#ffd23f' });
  }
  function bellPanel(c, w, h, t) {
    room(c, w, h, 'yellow', '#e8e2d0', 0.8, '#f0b030');
    c.strokeStyle = 'rgba(28,19,11,0.25)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * w / 8, h * 0.8); c.lineTo(i * w / 8 - 40, h); c.stroke(); }
    const o = GF.owner(c, { x: w * 0.8, y: h * 0.99, s: 0.68, pose: 'bell', expr: 'happy', flip: true, t });
    GF.prop.bowl(c, { x: w * 0.5, y: h * 0.95, s: 1.05, full: 1, t });
    const bob = Math.abs(Math.sin(t * 9)) * 10, a = GF.cat(c, { x: w * 0.24 + Math.sin(t * 4.5) * 14, y: h * 0.95 - bob, s: 0.8, pose: 'walk', expr: 'hungry', t });
    GF.prop.motion(c, { x: w * 0.1, y: h * 0.7, s: 1, len: 110, n: 4 });
    const bx = (o.hold || o.handN || [w * 0.66, h * 0.4])[0], by = (o.hold || o.handN || [w * 0.66, h * 0.4])[1];           // strings from the bell to the cat
    c.strokeStyle = INK; c.lineWidth = 3;   // to the crown of his head (from above) and to the paws (from the side, low) — never across his face
    if (a.top) { c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + a.top[0]) / 2, Math.min(by, a.top[1]) - 120, a.top[0], a.top[1] + 8); c.stroke(); }
    [a.handN, a.handF].forEach((pt) => { if (!pt) return; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + pt[0]) / 2 + 60, pt[1] - 20, pt[0], pt[1]); c.stroke(); });
    const dk = Math.floor(t * 2.6); Comic.sfx(c, 'DING!', w * (0.56 + 0.1 * (dk % 2)), h * (0.16 + 0.1 * (dk % 2)), { size: 70, at: dk / 2.6, t, hold: 0.34, rot: dk % 2 ? 0.1 : -0.1 });
  }
  function superiorPanel(c, w, h, t, tn) {
    const hurt = t > tn + 0.25;
    c.fillStyle = Comic.BG.orange; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 0.42); c.fillStyle = 'rgba(255,240,170,0.55)'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + (hurt ? 0 : t * 0.3); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.1) * 700, Math.sin(a - 0.1) * 700); c.lineTo(Math.cos(a + 0.1) * 700, Math.sin(a + 0.1) * 700); c.fill(); } c.restore();
    U.rrect(c, w * 0.5 - 130, h * 0.78, 260, h * 0.3, 8); U.fs(c, '#f4c531', INK, 7); ctext(c, 'Nº 1', w * 0.5, h * 0.9, 56, INK, 'Bangers');
    const a = GF.cat(c, { x: w * 0.5, y: h * 0.79, s: 0.82, pose: hurt ? 'slump' : 'smug', expr: hurt ? 'angry' : 'smug', look: hurt ? [0.9, 0] : undefined, t });
    const fall = hurt ? rp(t, tn + 0.25, tn + 0.6) : 0, top = a.top || [w * 0.5, h * 0.2];
    c.save(); c.translate(top[0] + fall * 90, top[1] + 4 + fall * fall * 150); c.rotate(fall * 1.4); B.crown(c, 0, 0, 1.25, '#f4c531'); c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-50, 0); c.lineTo(-60, -55); c.lineTo(-27, -27); c.lineTo(0, -70); c.lineTo(27, -27); c.lineTo(60, -55); c.lineTo(50, 0); c.closePath(); c.stroke(); c.restore();
    if (!hurt) Comic.bubble(c, { kind: 'caption', text: 'Superior.', x: 12, y: 10, w: 220, size: 30 });
  }
  function nermalPanel(c, w, h, t) {
    c.fillStyle = Comic.BG.pink; c.fillRect(0, 0, w, h); Comic.dots(c, 0, 0, w, h, { color: '#e86a9a', size: 14, alpha: 0.25 });
    GF.kitten(c, { x: w * 0.5, y: h * 0.9, s: 1.55, pose: 'cute', t });
    for (let i = 0; i < 5; i++) { const ph = (t * 0.5 + i * 0.23) % 1; c.save(); c.globalAlpha = Math.sin(ph * Math.PI); heart(c, w * (0.14 + 0.18 * i) + Math.sin(t * 2 + i) * 10, h * (0.6 - ph * 0.5), 15 + 5 * (i % 2)); c.restore(); }
    Comic.bubble(c, { kind: 'caption', text: 'The world’s cutest kitten.', x: 12, y: 10, w: w - 80, size: 27 });
  }
  function attnPanel(c, w, h, t, sub) {
    room(c, w, h, 'sky', '#c9a070', 0.82, '#5a9ad0');
    GF.cat(c, { x: w * 0.14, y: h * 0.97, s: lerp(0.8, 0.4, sub), pose: 'slump', expr: 'sad', t, look: [0.9, -0.3] });
    c.save(); c.fillStyle = 'rgba(24,12,48,0.5)'; c.beginPath(); c.rect(0, 0, w, h); c.ellipse(w * 0.62, h * 0.5, w * 0.27, h * 0.62, 0, 0, TAU); c.fill('evenodd'); c.restore();       // the spotlight has moved on
    const o = GF.owner(c, { x: w * 0.64, y: h * 1.06, s: 0.76, pose: 'hold', expr: 'happy', flip: true, t });
    const hp = o.hold || [w * 0.52, h * 0.55];
    GF.kitten(c, { x: hp[0], y: hp[1] + 62, s: 0.82, pose: 'cute', t });
    for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i * 0.27) % 1; c.save(); c.globalAlpha = Math.sin(ph * Math.PI); heart(c, hp[0] - 60 + i * 44 + Math.sin(t * 2 + i) * 8, hp[1] - 60 - ph * 120, 13 + 4 * (i % 2)); c.restore(); }
  }
  function takePanel(c, w, h, t, i, g) {
    room(c, w, h, ['pink', 'green', 'yellow'][i], '#c9a070', 0.8, ['#e86a9a', '#5aa85a', '#f0a030'][i]);
    U.fade(c, 1 - ez.in(g), (c) => {
      if (i === 0) GF.teddy(c, { x: w * 0.5, y: h * 0.92, s: 1.25, t });
      if (i === 1) GF.owner(c, { x: w * 0.5, y: h * 1.5, s: 0.66, pose: 'stand', expr: g > 0 ? 'worried' : 'happy', t });
      if (i === 2) GF.dog(c, { x: w * 0.5, y: h * 0.93, s: 0.72, pose: 'sit', expr: 'happy', t });
    });
    if (g > 0) { c.fillStyle = `rgba(21,14,28,${0.9 * ez.out(g)})`; c.fillRect(0, 0, w, h); FX.dustAway(c, w * 0.25, h * 0.2, w * 0.5, h * 0.7, g * 1.25, { n: 70, col: '#e9a0ff', seed: i + 1, dir: [0.6, -0.8] }); }
  }
  function carePanel(c, w, h, t, q) {
    if (q < 0) {
      room(c, w, h, 'green', '#c9a070', 0.8, '#5aa85a');
      c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(w * 0.72, h * 0.8); c.lineTo(w * 0.72, h * 0.6); c.stroke();
      signBoard(c, w * 0.72, h * 0.6, 250, 170, '', 30); ctext(c, 'CHORES', w * 0.72, h * 0.6 - 136, 34, INK); c.strokeStyle = INK; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.strokeRect(w * 0.72 - 96, h * 0.6 - 108 + i * 32, 18, 18); c.beginPath(); c.moveTo(w * 0.72 - 62, h * 0.6 - 98 + i * 32); c.lineTo(w * 0.72 + 90, h * 0.6 - 98 + i * 32); c.stroke(); }
      GF.cat(c, { x: w * 0.3, y: h * 0.96, s: 0.86, pose: 'wave', expr: 'smug', flip: true, t });
    } else {
      room(c, w, h, 'pink', '#c9a070', 0.8, '#e86a9a');
      GF.cat(c, { x: w * 0.5, y: h * 0.98, s: 1.0, pose: 'hug', hold: 'teddy', expr: 'sad', t });
      for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i * 0.33) % 1; c.save(); c.globalAlpha = Math.sin(ph * Math.PI); heart(c, w * (0.2 + 0.3 * i), h * (0.5 - ph * 0.3), 14, '#f6a6b2'); c.restore(); }
      Comic.sfx(c, 'HOLD ME', w * 0.5, h * 0.13, { size: 50, at: 0, t: q, fill: '#fff0cc', rot: -0.03 });
    }
  }
  function gutPanel(c, w, h, t, q) {
    room(c, w, h, 'orange', '#d9b98a', 0.74, '#e07a1a');
    GF.cat(c, { x: w * 0.42, y: h * 0.76 + 102, s: 1.02, pose: q > 0 ? 'table' : 'eat', expr: q > 0 ? 'shock' : 'hungry', t, part: 'body' });
    tableTop(c, w, h, h * 0.76);
    GF.prop.lasagna(c, { x: w * 0.74, y: h * 0.76, s: 1.2, steam: 1, t }); GF.prop.lasagna(c, { x: w * 0.76, y: h * 0.76 - 70, s: 1.0, t });
    GF.cat(c, { x: w * 0.42, y: h * 0.76 + 102, s: 1.02, pose: q > 0 ? 'table' : 'eat', expr: q > 0 ? 'shock' : 'hungry', t, part: 'arms', hold: q > 0 ? undefined : 'fork' });   /* the paw at his mouth holds a fork, not an empty paw on the chin */
    if (q < 0) { const k = Math.floor(t * 3.2); Comic.sfx(c, k % 2 ? 'CHOMP' : 'GULP', w * (0.2 + 0.12 * (k % 2)), h * 0.16, { size: 60, at: k / 3.2, t, hold: 0.28, fill: '#fff0cc' }); }
    else for (let i = 0; i < 5; i++) crack(c, w * 0.5, h * 0.45, i / 5 * TAU + 0.4, 420, 90 + i, ez.out(rp(q, 0, 0.18)), { w: 5 });
  }
  function stagPanel(c, w, h, t, ts, tc) {
    room(c, w, h, 'grey', '#a89a8a', 0.8, '#8a8a9a');
    c.strokeStyle = 'rgba(28,19,11,0.55)'; c.lineWidth = 2.5; for (let i = 1; i <= 4; i++) { c.beginPath(); c.arc(0, 0, i * 34, 0, Math.PI / 2); c.stroke(); } for (let i = 0; i <= 3; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * Math.PI / 6) * 150, Math.sin(i * Math.PI / 6) * 150); c.stroke(); }   // cobweb
    GF.spider(c, { x: w * 0.2, y: h * 0.34 + Math.sin(t * 1.4) * 10, s: 0.8, thread: h * 0.34, t });
    GF.prop.bed(c, { x: w * 0.56, y: h * 0.96, s: 1.2, layer: 'back', t });
    GF.cat(c, { x: w * 0.56, y: h * 0.86, s: 0.78, pose: 'sleep', expr: 'asleep', t });
    GF.prop.bed(c, { x: w * 0.56, y: h * 0.96, s: 1.2, layer: 'front', t });
    const k = ez.outBack(rp(t, tc - 0.1, tc + 0.12)); if (k > 0) { c.save(); c.translate(w * 0.72, h * 0.36); c.scale(k, k); c.rotate(0.05); signBoard(c, 0, 0, 250, 84, 'SHORTCUT ↓', 34, '#fbe58c'); c.restore(); }
    for (let i = 0; i < 3; i++) crack(c, w * 0.98, h * 0.02, 2.75 + i * 0.17, 300, 70 + i, 0.8 * rp(t, ts + 0.2 + i * 0.15, tc + 0.4), { w: 3.5, branch: 0 });   // cracks run along the top of the screen, clear of the sleeper's face
  }
  function grinPanel(c, w, h, t, tsl, g) {
    room(c, w, h, 'yellow', '#d9b98a', 0.9, '#f0b030');
    U.fade(c, 1 - ez.in(g), (c) => GF.cat(c, { x: w * 0.4, y: h + 150, s: 1.3, pose: 'smug', expr: g > 0.05 ? 'shock' : 'grin', t }));
    const left = 3 - Math.floor(Math.max(0, t - tsl) / 0.16);                                                             // every syllable, silenced
    if (left > 0) Comic.bubble(c, { kind: 'thought', text: 'Blah blah blah.', x: w * 0.56, y: 16, w: 200, size: 32, tail: [w * 0.5, h * 0.42], shown: t < tsl ? 3 : left });
    else if (g <= 0) { c.save(); c.translate(w * 0.74, h * 0.22); const k = ez.outBack(rp(t, tsl + 0.48, tsl + 0.64)); c.scale(k, k); U.circ(c, 0, 0, 54); U.fs(c, '#fffdf4', INK, 6); ctext(c, '…', 0, -8, 60, INK); c.restore(); }
    if (g > 0) { c.fillStyle = `rgba(21,14,28,${0.92 * ez.out(g)})`; c.fillRect(0, 0, w, h); FX.dustAway(c, w * 0.1, h * 0.1, w * 0.7, h * 0.9, g * 1.25, { n: 110, col: '#e9a0ff', seed: 3, dir: [0.7, -0.7] }); }
  }

  /* ---------- props drawn in the anime world ---------- */
  function banquet(ctx, x, y, w) {
    const g = ctx.createLinearGradient(0, y, 0, y + 260); g.addColorStop(0, '#f4f0ff'); g.addColorStop(1, '#a898d8');
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, y, w, 300); ctx.fillStyle = '#e8b83a'; ctx.fillRect(x - w / 2, y + 44, w, 8);
    ctx.fillStyle = '#fbf8ff'; ctx.fillRect(x - w / 2 - 14, y - 14, w + 28, 26); ctx.strokeStyle = '#24143a'; ctx.lineWidth = 4; ctx.strokeRect(x - w / 2 - 14, y - 14, w + 28, 26);
  }
  function tablet(ctx, cx, cy, t, T) {
    const w = 780, h = 560, x = cx - w / 2, y = cy - h / 2, pop = ez.outBack(rp(t, T[0] - 0.1, T[0] + 0.18)); if (pop <= 0) return;
    ctx.save(); ctx.translate(cx, cy + Math.sin(t * 1.4) * 6); ctx.scale(pop, pop); ctx.rotate(0.02); ctx.translate(-cx, -cy);
    FX.glow(ctx, cx, cy, 640, '#e8b83a', 0.22);
    U.rrect(ctx, x, y, w, h, 26); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2e1a58'); g.addColorStop(1, '#120a26'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#8a6212'; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = '#f2cc5a'; ctx.lineWidth = 7; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; U.font(ctx, 50, 'Cinzel Decorative', 900); ctx.fillStyle = '#f6cc55'; ctx.fillText('RULES OF ETIQUETTE', cx, y + 84);
    ctx.fillStyle = '#f2cc5a'; ctx.fillRect(x + 90, y + 132, w - 180, 4);
    [['I', 'ASK FIRST'], ['II', 'SHARE THE PUDDING'], ['III', 'I EAT FIRST']].forEach((r, i) => {
      const a = rp(t, T[i + 1], T[i + 1] + 0.16); if (a <= 0) return; const ry = y + 214 + i * 108, k = 1 + 0.25 * (1 - ez.out(a));
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, ry); ctx.scale(k, k);
      U.font(ctx, 54, 'Cinzel Decorative', 900); ctx.textAlign = 'right'; ctx.fillStyle = '#f08020'; ctx.fillText(r[0] + '.', -w / 2 + 150, 0);
      U.font(ctx, 43, 'Cinzel', 900); ctx.textAlign = 'left'; ctx.fillStyle = '#fff8d0'; ctx.fillText(r[1], -w / 2 + 180, 2);
      ctx.restore();
    });
    ctx.restore();
  }
  function empire(ctx, PX, PY, PR, t, t0, tFall) {
    for (let i = 0; i < 38; i++) {
      const u = i / 37, a = -Math.PI / 2 + (u - 0.5) * 0.92, bx = PX + Math.cos(a) * PR, by = PY + Math.sin(a) * PR, d = U.hash(i * 7.7) * 1.3;
      const hh = (46 + 190 * U.hash(i * 3.3) ** 1.7) * (0.3 + 0.7 * Math.abs(u - 0.5) * 2);
      const g = ez.out(rp(t, t0 + d, t0 + d + 0.55)), f = ez.in(rp(t, tFall + U.hash(i * 1.9) * 0.12, tFall + 0.26 + U.hash(i * 1.9) * 0.12)), hgt = hh * g * (1 - f * 0.86), wv = 16 + 28 * U.hash(i * 5.1);
      if (hgt < 2) continue;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(a + Math.PI / 2 + f * (U.hash(i) - 0.5) * 1.3);
      ctx.fillStyle = '#150a28'; ctx.fillRect(-wv / 2, -hgt, wv, hgt + 8);
      if (U.hash(i * 9.1) > 0.5) { ctx.beginPath(); ctx.moveTo(-wv / 2, -hgt); ctx.lineTo(0, -hgt - wv); ctx.lineTo(wv / 2, -hgt); ctx.fill(); } else ctx.fillRect(-wv * 0.3, -hgt - 10, wv * 0.6, 10);
      ctx.fillStyle = `rgba(255,214,120,${0.9 * (1 - f)})`; for (let k = 0; k < Math.floor(hgt / 22); k++) if (U.hash(i * 2.2 + k) > 0.4) ctx.fillRect(-wv / 4 + (k % 2) * wv / 3, -hgt + 8 + k * 22, 4, 7);
      ctx.restore();
    }
  }
  const EYE = { dx: 37, dy: -12 };                      // eye centres in head units (frontal view), for the glow only

  /* ================= frame + captions ================= */
  B.frame(R_IN, R_OUT);
  Captions.auto(3, { skip: { r3_36: true } });          // the last line is drawn by its own shot so it clears before Round 4's page lands
  Show.add(S('r3_36') - 0.18, R_OUT + 0.2, (ctx, lt, p, t) => { Captions.draw(ctx, 'r3_36', t, { alpha: cl(lt / 0.12) * cl((R_OUT + 0.2 - t) / 0.3) }); }, { z: 60 });

  /* ================= 174.0 — the comic page is destroyed ================= */
  Show.add(R_IN, R_IN + 2.1, (ctx, lt, p, t) => {
    const cx = 980, cy = 500, tint = sm(lt, 0, 0.9);
    if (lt < 1.0) {
      ctx.fillStyle = `rgba(40,8,80,${0.5 * tint})`; ctx.fillRect(0, 0, W, H);
      FX.glow(ctx, cx, cy, 160 + 1000 * tint, '#c050ff', 0.35 + 0.5 * tint);
      for (let i = 0; i < 11; i++) crack(ctx, cx, cy, i / 11 * TAU + (U.hash(i * 3.7) - 0.5) * 0.4, 800 + 600 * U.hash(i * 5.1), 20 + i, ez.out(rp(lt, 0.03 + i * 0.03, 0.7 + i * 0.02)), { w: 8 });
    }
    const sw = ez.in(rp(lt, 0.42, 0.95)), out = sm(lt, 1.3, 1.95);                      // hakai light swallows the frame … then blows away
    if (sw > 0) {
      ctx.save(); ctx.globalAlpha = 1 - out;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, 2400 * sw)); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#f6d8ff'); g.addColorStop(0.68, '#b848f0'); g.addColorStop(1, 'rgba(90,20,160,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    const dp = rp(lt, 0.8, 2.1) * 1.25;
    FX.dustAway(ctx, -200, 0, W, H, dp, { n: 240, col: '#f3e9c9', blend: 'source-over', dir: [0.95, -0.4], size: 2.4, seed: 3 });
    FX.dustAway(ctx, -200, 0, W, H, dp, { n: 160, col: '#e9a0ff', dir: [0.95, -0.4], size: 1.6, seed: 8 });
  }, { z: 12 });

  /* r3_00 "A purple..." — dangerously quiet; the eye twitches */
  Show.add(R_IN + 1.1, S('r3_01'), (ctx, lt, p, t) => {
    const q = t - S('r3_00'), tw = q > 0.72 && U.hash(Math.floor(t * 13)) > 0.42 ? 1 : 0, g0 = S('r3_00') + 0.98;
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.62, planets: false, px: lt * 6 });
    B.cam(ctx, { x: 960, y: 540, z: 1 + 0.07 * p }, () => {
      FX.glow(ctx, 860, 560, 900, '#7a2bd6', 0.18 + 0.05 * Math.sin(t * 2));
      Beerus.head(ctx, { x: 850, y: 480, s: 6.2, t, talk: talk(t) * 0.45, turn: -0.12, look: [0.2, 0.05], tilt: -2 + tw * 0.5, blink: false, vein: q > 0.7 ? 1 : 0, expr: { eye: 0.46 - 0.2 * tw, brow: 0.9 + 0.12 * tw, smile: -0.42, asym: 0.5 * tw } });
    });
    if (t > g0) B.vision(ctx, { x: 1560, y: 400, w: 390, h: 330, rot: 0.06, t, pop: (t - g0) / 0.28, label: 'ARTIST’S IMPRESSION' }, (c, w, h) => lampPanel(c, w, h, t));
    FX.vignette(ctx, 0.5, '#000000');
  });

  /* r3_01 "Lampshade?!" — the explosion, then the deep breath */
  B.shot('r3_01', (ctx, lt, p, t) => {
    const calm = sm(lt, 0.95, 2.05), pow = lerp(1.7, 0.1, calm);
    B.cam(ctx, { x: 960, y: lerp(560, 480, calm), z: lerp(1.08, 1.34, calm) * (1 + 0.22 * Math.max(0, 1 - lt / 0.25)), shake: 30 * (1 - calm) * Math.max(0.3, 1 - lt / 0.9), t, seed: 3 }, () => {
      B.waste(ctx, t, { pow, rocks: 14 });
      groundCracks(ctx, 960, 1010, (1 - calm) * ez.out(rp(lt, 0, 0.3)));
      if (calm < 0.7) FX.speed(ctx, 960, 520, t, { n: 40, col: '#e9a0ff', inner: 560, a: 0.3 * (1 - calm / 0.7) });
      const a = god(ctx, t, { x: 960, y: 1010, s: 0.88, pose: ['power', 'regal', calm], expr: calm > 0.5 ? ['serene', 'cold', rp(calm, 0.93, 1)] : ['rage', 'serene', rp(calm, 0.3, 0.5)], pow, aw: 780, ah: 1250, talk: lt < 0.85 ? Math.max(talk(t), 0.85 * (1 - lt / 0.85)) : 0 });
      if (calm < 0.45) FX.storm(ctx, 960, 520, 720, t, { n: 7, pow: 1.1 * (1 - calm * 2), w: 4, avoid: face(a, 0.88) });
      const ex = rp(lt, 1.35, 2.2);                                                           // the exhale
      if (ex > 0 && ex < 1) for (let i = 0; i < 4; i++) { const e2 = cl(ex * 1.25 - i * 0.08); if (e2 > 0 && e2 < 1) FX.glow(ctx, a.mouth[0] - 16 - e2 * (70 + i * 22), a.mouth[1] + 12 + e2 * 26 + i * 4, 16 + e2 * 34, '#efe0ff', 0.2 * Math.sin(e2 * Math.PI)); }
    });
    shards(ctx, 1560, 400, lt, 7);
    B.slam(ctx, 'LAMPSHADE?!', 480, 300, 116, lt, { col: 'red', hold: 0.8, rot: -0.05 });   // beside his head, not across his ears
    FX.impact(ctx, lt, { x: 960, y: 520 });
  });

  /* r3_02 "You insolent little creature." — cold, looming over a very small panel */
  B.shot('r3_02', (ctx, lt, p, t) => {
    const tl = wd('r3_02', /little/i), k = lerp(1, 0.6, ez.outBack(rp(t, tl, tl + 0.22)));
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.45, px: lt * 14, planets: false, seed: 6 });
    B.cam(ctx, { x: 960, y: 540, z: 1 + 0.05 * p }, () => {
      FX.glow(ctx, 640, 420, 800, '#7a2bd6', 0.2);
      god(ctx, t, { x: 640, y: 1430, s: 1.34, flip: true, pose: 'cross', expr: ['cold', 'annoyed', 0.3], look: [0.75, 0.55], pow: 0.25 });
      ctx.save(); ctx.translate(1480, 600); ctx.scale(k, k);
      B.vision(ctx, { x: 0, y: 0, w: 400, h: 320, rot: 0.05, t, label: 'EARTH · LIVE' }, (c, w, h) => { room(c, w, h, 'peach', '#d9a66a', 0.8, '#f09a6a'); GF.cat(c, { x: w * 0.5, y: h - 20, s: 0.66, pose: 'smug', expr: 'smug', flip: true, t }); });
      ctx.restore();
    });
  });

  /* r3_03 "Do not speak to me of Champa, do not mention his physique," — versus split */
  B.shot('r3_03', (ctx, lt, p, t) => {
    const phys = wd('r3_03', /physique/i), ch = wd('r3_03', /Champa/i), k = ez.out(rp(lt, 0, 0.3)), mid = 930, sl = 150, ang = t > phys;
    clipPoly(ctx, [[0, 0], [mid + sl, 0], [mid - sl, H], [0, H]], () => {
      FX.space(ctx, t, { hue: 'purple', px: -lt * 60, seed: 4 }); FX.streaks(ctx, t, { n: 24, col: '#c080ff', dir: -1, a: 0.22 });
      god(ctx, t, { x: 470 - (1 - k) * 400, y: 1050, s: 0.93, flip: ang, pose: ang ? 'wave' : 'cross', expr: ang ? 'angry' : 'annoyed', vein: 1, pow: ang ? 1.1 : 0.6 });
    });
    clipPoly(ctx, [[mid + sl, 0], [W, 0], [W, H], [mid - sl, H]], () => {
      FX.space(ctx, t, { hue: 'red', px: lt * 60, seed: 8 }); FX.streaks(ctx, t, { n: 24, col: '#ffb060', dir: 1, a: 0.22 });
      const b = ang ? 1 + 0.1 * Math.exp(-(t - phys) * 5) * Math.cos((t - phys) * 24) : 1;
      FX.aura(ctx, 1430 + (1 - k) * 400, 1050, 640, 840, t, { pow: 0.6, col: '#e0382e', col2: '#ffb347' });
      ctx.save(); ctx.translate(1430 + (1 - k) * 400, 1078); ctx.scale(b, 2 - b); DB.champa(ctx, { x: 0, y: 0, s: 1.04, t, eat: true, expr: 'smirk' }); ctx.restore();   // ears end below the name plate
      if (ang) for (let i = 0; i < 2; i++) { const ph = ((t - phys) * 1.8 + i * 0.5) % 1; FX.ring(ctx, 1430, 760, 120 + ph * 220, (1 - ph) * 0.8, { col: '#ffd24a', w: 14 }); }
    });
    ctx.save(); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(mid + sl, 0); ctx.lineTo(mid - sl, H); ctx.strokeStyle = '#12061f'; ctx.lineWidth = 30; ctx.stroke(); ctx.strokeStyle = '#f2cc5a'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
    plate(ctx, 1500, 152, 'CHAMPA', 'GOD OF DESTRUCTION · UNIVERSE 6', rp(t, ch - 0.1, ch + 0.15));
    FX.flash(ctx, 0.5 * Math.max(0, 1 - lt / 0.14), '#f0c8ff');
  });

  /* r3_04 "I'm considerably slimmer, stronger, faster, more unique!" — one beat per boast */
  B.shot('r3_04', (ctx, lt, p, t) => {
    const T = [S('r3_04'), wd('r3_04', /slimmer/i), wd('r3_04', /stronger/i), wd('r3_04', /faster/i), wd('r3_04', /more/i)], tu = wd('r3_04', /unique/i);
    let k = 0; while (k < 4 && t >= T[k + 1]) k++;
    const q = t - T[k], hit = Math.max(0, 1 - q / 0.22);
    FX.space(ctx, t, { hue: ['purple', 'blue', 'red', 'purple', 'gold'][k], seed: 11 + k, px: lt * 30 });
    B.cam(ctx, { x: 960, y: 540, z: 1.03 + 0.03 * q + (k ? 0.12 * hit : 0), shake: k ? 14 * hit : 0, t, seed: k }, () => {
      const bx = k ? 1270 : 960;
      if (k === 0) god(ctx, t, { x: bx, y: 1330, s: 1.25, pose: 'regal', expr: 'smirk', pow: 0.5 });
      if (k === 1) {
        const wv = lerp(900, 330, ez.out(rp(q, 0, 0.3)));
        FX.rays(ctx, bx, 420, t, { n: 10, col: '#bcd8ff', a: 0.22 });
        god(ctx, t, { x: bx, y: 1040, s: 0.9, pose: 'regal', expr: 'smirk', pow: 0.3, col: '#3a7ad6', col2: '#a0e0ff' });
        ctx.fillStyle = 'rgba(4,6,20,0.82)'; ctx.fillRect(-100, -100, bx - wv / 2 + 100, H + 200); ctx.fillRect(bx + wv / 2, -100, W, H + 200);
        ctx.fillStyle = '#bcd8ff'; ctx.fillRect(bx - wv / 2 - 6, -100, 6, H + 200); ctx.fillRect(bx + wv / 2, -100, 6, H + 200);
      }
      if (k === 2) {
        groundCracks(ctx, bx, 1040, ez.out(rp(q, 0, 0.2)));
        FX.rocks(ctx, t, { n: 12, area: [820, 100, 900, 860], rise: 300, size: 44, seed: 4 });
        god(ctx, t, { x: bx, y: 1040, s: 0.92, pose: 'fistup', expr: 'grin', pow: 1.5, aw: 760, ah: 1200, col: '#e0382e', col2: '#ffb347' });
        FX.ring(ctx, bx, 1000, q * 1800, Math.max(0, 1 - q / 0.35), { sy: 0.3 });
      }
      if (k === 3) {
        FX.streaks(ctx, t, { n: 46, col: '#e9c0ff', dir: 1, a: 0.5 });
        for (let i = 4; i >= 1; i--) U.fade(ctx, 0.34 - i * 0.06, (c) => Beerus.draw(c, { x: bx + i * 150, y: 1040, s: 0.9, pose: 'flick', sil: '#c070ff', t }));
        god(ctx, t, { x: bx - 40 + 60 * Math.max(0, 1 - q / 0.15), y: 1040, s: 0.9, pose: 'flick', expr: 'smirk', pow: 0.5 });
      }
      if (k === 4) {
        FX.rays(ctx, bx, 440, t, { n: 18, col: '#ffe9a0', a: 0.3, spin: 0.25 });
        god(ctx, t, { x: bx, y: 1040, s: 0.92, pose: 'cross', expr: 'grin', pow: 1.0, col: '#e0a02e', col2: '#fff0a0' });
        sparkles(ctx, bx, 460, 420, t, 9);
      }
    });
    if (k === 1) B.slam(ctx, 'SLIMMER', 520, 430, 118, q, { col: 'white', hold: 0.6 });
    if (k === 2) B.slam(ctx, 'STRONGER', 520, 430, 122, q, { col: 'red', hold: 0.5 });
    if (k === 3) B.slam(ctx, 'FASTER', 520, 430, 132, q, { col: 'purple', hold: 0.5, rot: -0.07 });
    if (k === 4 && t >= tu) B.slam(ctx, 'UNIQUE', 520, 430, 150, t - tu, { col: 'gold', hold: 1.5 });
    if (k) FX.flash(ctx, 0.4 * Math.max(0, 1 - q / 0.12), '#ffffff');
  });

  /* r3_05 "And concerning Buu's behavior, he was insolent and rude," — the pudding incident */
  B.shot('r3_05', (ctx, lt, p, t) => {
    const ins = wd('r3_05', /insolent/i), rude = wd('r3_05', /rude/i), hit = t - rude;
    B.cam(ctx, { x: lerp(1010, 960, p), y: 540, z: 1.06 + 0.05 * p, shake: hit > 0 ? 18 * Math.max(0, 1 - hit / 0.4) : 0, t, seed: 5 }, () => {
      B.hall(ctx, t, { px: 60 + lt * 14, dim: 0.28 });
      god(ctx, t, { x: 470, y: 1030, s: 0.84, flip: true, pose: t > ins ? 'point' : 'cross', expr: t > ins ? 'angry' : 'annoyed', vein: 1, pow: t > ins ? 1.0 : 0.3 });
      DB.buu(ctx, { x: 1320, y: 1050, s: 1.12, t, pudding: 6, expr: hit > 0 ? 'shock' : 'happy' });
      banquet(ctx, 1330, 860, 940);
      [[-380, 0.8, 1], [-270, 0.9, 1], [-150, 0.8, 0.7], [250, 0.85, 1], [370, 0.8, 1]].forEach(([dx, s, b]) => DB.pudding(ctx, { x: 1330 + dx, y: 852, s, bite: b }));
    });
    if (hit > 0) { FX.impact(ctx, hit, { x: 1320, y: 520 }); B.slam(ctx, 'RUDE!', 1330, 240, 150, hit, { col: 'red', hold: 0.9, rot: 0.04 }); }
  });

  /* r3_06 "There are certain rules of etiquette when sharing people's food!" — the lecture */
  B.shot('r3_06', (ctx, lt, p, t) => {
    const T = [wd('r3_06', /rules/i), wd('r3_06', /etiquette/i), wd('r3_06', /sharing/i), wd('r3_06', /food/i)], hit = t - T[3];
    B.cam(ctx, { x: 960, y: 540, z: 1.03 + 0.04 * p, shake: hit > 0 ? 16 * Math.max(0, 1 - hit / 0.35) : 0, t, seed: 6 }, () => {
      B.hall(ctx, t, { px: -80 + lt * 10, dim: 0.42 });
      god(ctx, t, { x: 540, y: 1340, s: 1.2, pose: 'fistup', expr: hit > 0 ? 'rage' : 'angry', pow: hit > 0 ? 1.4 : 0.7 });
      tablet(ctx, 1300, 450, t, T);
    });
    if (hit > 0) FX.impact(ctx, hit, { x: 1300, y: 450 });
  });

  /* r3_07 "Although..." / r3_08 "What precisely is lasagna?" / r3_09 "Never mind!" — the aside */
  Show.add(S('r3_07'), S('r3_10'), (ctx, lt, p, t) => {
    const tq = S('r3_08'), nm = t - S('r3_09'), ask = t >= tq && nm < 0, v0 = tq - 0.12;
    B.cam(ctx, { x: 960, y: 540, z: nm > 0 ? 1.06 + 0.2 * Math.max(0, 1 - nm / 0.2) : 1.03 + 0.02 * lt, shake: nm > 0 ? 20 * Math.max(0, 1 - nm / 0.3) : 0, t, seed: 9 }, () => {
      B.hall(ctx, t, { px: -80, dim: nm > 0 ? 0.3 : 0.6 });
      if (nm <= 0) FX.glow(ctx, 640, 480, 760, '#ffe9a0', 0.16);
      const a = god(ctx, t, { x: 620, y: 1340, s: 1.2, flip: true, pose: nm > 0 ? 'wave' : 'chin', expr: nm > 0 ? 'angry' : 'curious', look: nm > 0 ? [0.3, 0] : [0.85, -0.25], sweat: ask ? 1 : 0, pow: nm > 0 ? 1.1 : 0 });
      if (ask) { const k = ez.outBack(rp(t, tq + 0.05, tq + 0.3)); ctx.save(); ctx.translate(a.head[0] + 250, a.head[1] - 250 + Math.sin(t * 3) * 8); ctx.scale(k, k); ctx.rotate(0.14); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; U.font(ctx, 190, 'Cinzel Decorative', 900); ctx.lineJoin = 'round'; ctx.strokeStyle = '#12061f'; ctx.lineWidth = 30; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#f6cc55'; ctx.fillText('?', 0, 0); ctx.restore(); }
      if (t >= v0) { const fly = Math.max(0, nm); if (fly < 0.45) B.vision(ctx, { x: 1390 + fly * 2800, y: 480 - fly * 1700, w: 540, h: 400, rot: 0.04 + fly * 10, t, pop: (t - v0) / 0.28, label: 'EARTH · LIVE' }, (c, w, h) => lasagnaPanel(c, w, h, t)); }
      if (nm > 0) FX.speed(ctx, 960, 520, t, { n: 36, col: '#e9a0ff', inner: 600, a: 0.3 });
    });
    if (nm > 0) FX.flash(ctx, 0.7 * Math.max(0, 1 - nm / 0.14), '#f0c8ff');
  });

  /* r3_10 "I have governed through millennia, seen empires rise and fall," */
  B.shot('r3_10', (ctx, lt, p, t) => {
    const fall = wd('r3_10', /fall/i) - 0.2, PX = 960, PY = 2290, PR = 1570;
    space(ctx, t, { hue: 'purple', sx: -t * 420, streak: 0.7, seed: 21 });
    for (let i = 0; i < 2; i++) { const ph = (t * 0.8 + i * 0.5) % 1; FX.glow(ctx, lerp(-200, W + 200, ph), 560 - Math.sin(ph * Math.PI) * 420, i ? 240 : 170, i ? '#ffe9a0' : '#c8d8ff', 0.6 * Math.sin(ph * Math.PI)); }   // days and nights racing by
    B.cam(ctx, { x: 960, y: 540, z: 1 + 0.06 * p }, () => {
      FX.planet(ctx, PX, PY, PR, { col: '#3a5aa8', col2: '#2e7a5a', seed: 4, light: [-0.15, -0.92] });
      empire(ctx, PX, PY, PR, t, S('r3_10') + 0.1, fall);
      FX.dustAway(ctx, 300, 500, 1300, 220, rp(t, fall, fall + 0.5) * 1.2, { n: 120, col: '#d8c8ff', dir: [0.3, -0.9], seed: 6 });
      god(ctx, t, { x: 960, y: 580, s: 0.52, pose: 'float', expr: 'bored', pow: 0.6, aw: 760, ah: 950 });
    });
    B.hourglass(ctx, 300, 330, 1.7, t); B.hourglass(ctx, 1640, 300, 1.3, t + 2);
  });

  /* r3_11 "When you've lived as long as I have, there's no thrill in much at all." */
  B.shot('r3_11', (ctx, lt, p, t) => {
    const th = wd('r3_11', /thrill/i), e = ez.inOut(p);
    B.cam(ctx, { x: 960, y: lerp(560, 440, e), z: lerp(1.0, 1.55, e) }, () => {
      B.hall(ctx, t, { px: 0, dim: 0.2 }); B.throne(ctx, 960, 900, 0.9);
      Beerus.draw(ctx, { x: 960, y: 900, s: 0.9, pose: 'sit', expr: ['bored', 'sleepy', sm(t, th - 0.2, th + 0.7)], t, talk: talk(t) * 0.7 });
      [[600, 420, 1.5], [1320, 360, 1.2], [1430, 610, 0.9], [510, 650, 1.0]].forEach(([x, y, s], i) => B.hourglass(ctx, x + Math.sin(t * 0.6 + i) * 16, y + Math.cos(t * 0.8 + i * 2) * 12, s, t + i * 1.7));
    });
  });

  /* r3_12 "Every warrior who challenged me eventually met defeat," */
  B.shot('r3_12', (ctx, lt, p, t) => {
    const tw = wd('r3_12', /warrior/i), te = wd('r3_12', /eventually/i), tm = wd('r3_12', /met/i), hit = t - tm, dq = t - wd('r3_12', /defeat/i);
    B.cam(ctx, { x: 960, y: 540, z: 1.05 + (hit > 0 ? 0.1 * Math.max(0, 1 - hit / 0.25) : 0), shake: hit > 0 ? 24 * Math.max(0, 1 - hit / 0.5) : 0, t, seed: 12 }, () => {
      B.waste(ctx, t, { pow: 0.7 });
      [[1500, 840, 0.3, 'goku'], [1720, 870, 0.38, 'vegeta'], [1300, 826, 0.25, 'goku'], [180, 850, 0.33, 'vegeta']].forEach(([x, y, s, who], i) => DB.saiyan(ctx, { x, y, s, who, pose: 'kneel', sil: '#160a26', t, flip: i === 3 }));
      const a = god(ctx, t, { x: 560, y: 1020, s: 0.86, flip: true, pose: ['regal', 'flick', rp(t, te - 0.14, te + 0.08)], expr: hit > 0 ? 'smirk' : 'bored', pow: 0.5 });
      if (hit < 0) {
        const cx = lerp(2300, 1100, ez.out(rp(t, tw - 0.15, te + 0.25)));
        FX.aura(ctx, cx, 1020, 460, 760, t, { pow: 1.1, col: '#f0b020', col2: '#fff2a0' });
        DB.saiyan(ctx, { x: cx, y: 1010, s: 0.95, who: 'goku', hair: 'gold', pose: 'power', t, flip: true });
        FX.streaks(ctx, t, { n: 18, col: '#ffe9a0', dir: -1, a: 0.3 });
      } else {
        const fx = 1100 + hit * 2300, fy = 700 - hit * 1100 + hit * hit * 700;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(hit * 6); DB.saiyan(ctx, { x: 0, y: 320 * 0.95, s: 0.95 * Math.max(0.25, 1 - hit * 0.5), who: 'goku', hair: 'black', pose: 'hit', t }); ctx.restore();
        FX.ring(ctx, a.handL[0] + 70, a.handL[1], hit * 1500, Math.max(0, 1 - hit / 0.5), {});
      }
      if (hit > -0.15 && hit < 0.3) FX.glow(ctx, a.handL[0] + 50, a.handL[1], 170, '#ffffff', 0.9 * (1 - Math.abs(hit) / 0.3));
    });
    if (hit > 0) FX.impact(ctx, hit, { x: 760, y: 560 });
    if (dq > 0) B.slam(ctx, 'DEFEAT', 1260, 290, 150, dq, { col: 'red', hold: 0.5 });
  });

  /* r3_13 "So forgive me if I find more entertainment in a treat." */
  B.shot('r3_13', (ctx, lt, p, t) => {
    const q = t - wd('r3_13', /treat/i), e = ez.inOut(p);
    FX.space(ctx, t, { hue: 'gold', seed: 31, px: lt * 20 });
    B.cam(ctx, { x: lerp(960, 850, e), y: lerp(540, 470, e), z: lerp(1.0, 1.26, e) }, () => {
      const a0 = { x: 1010, y: 1340, s: 1.22 };
      FX.rays(ctx, 760, 320, t, { n: 16, col: '#ffe9a0', a: 0.22, spin: 0.2 });
      const a = god(ctx, t, Object.assign(a0, { pose: 'orb', expr: q > 0 ? 'laugh' : 'grin', look: [-0.85, -0.5], pow: 0.35, col: '#e0a02e', col2: '#fff0a0' }));
      const px = a.handL[0] - 6, py = a.handL[1] - 62 + Math.sin(t * 2.4) * 8;
      FX.glow(ctx, px, py - 50, 280, '#ffe9a0', 0.5 + 0.2 * B.pulse(t));
      DB.pudding(ctx, { x: px, y: py, s: 2.1, bite: q > 0 ? 0.5 * cl(q / 0.5) : 0 });
      sparkles(ctx, px, py - 60, 200, t, 8);
    });
  });

  /* r3_14 "You avoid the slightest challenge, I have searched across the stars," */
  B.shot('r3_14', (ctx, lt, p, t) => {
    const q = t - wd('r3_14', /^I$/i);
    if (q < 0) {
      B.cosmos(ctx, t, { hue: 'purple', dim: 0.42, px: lt * 20, seed: 32 });
      B.cam(ctx, { x: 960, y: 540, z: 1.02 + 0.03 * lt }, () => {
        god(ctx, t, { x: 300, y: 1340, s: 1.15, flip: true, pose: 'wave', expr: 'annoyed', look: [0.8, 0], pow: 0.3 });
        B.vision(ctx, { x: 1160, y: 470, w: 880, h: 540, rot: -0.02, t, pop: lt / 0.25, label: 'EARTH · LIVE' }, (c, w, h) => avoidPanel(c, w, h, t));
      });
    } else {
      space(ctx, t, { hue: 'blue', sx: t * 2600, streak: 1.4, seed: 33 });
      for (let i = 0; i < 3; i++) { const x = -300 + ((q * (900 + i * 500) + i * 800 + 300) % (W + 700)); FX.planet(ctx, x, [250, 800, 520][i], [70, 130, 36][i], { col: ['#d0a04a', '#c84a6a', '#7ad0c0'][i], col2: ['#a8642a', '#8a2a4a', '#3a8a7a'][i], seed: 3 + i, ring: i === 0 }); }
      ctx.save(); ctx.translate(lerp(1420, 900, ez.out(rp(q, 0, 1.3))), 530 + Math.sin(t * 3) * 14); ctx.rotate(-1.12);
      ctx.save(); ctx.rotate(Math.PI); FX.aura(ctx, 0, 430, 400, 1250, t, { pow: 1.3, speed: 2.2 }); ctx.restore();
      Beerus.draw(ctx, { x: 0, y: 330, s: 0.72, pose: 'regal', expr: 'cold', t, talk: talk(t) });
      ctx.restore();
      FX.streaks(ctx, t, { n: 30, col: '#d8c0ff', dir: 1, a: 0.35 });
      FX.flash(ctx, 0.6 * Math.max(0, 1 - q / 0.18), '#e8d8ff');
    }
  });

  /* r3_15 "Seeking warriors deserving of the effort that is ours." — candidates, dismissed */
  B.shot('r3_15', (ctx, lt, p, t) => {
    const T = [wd('r3_15', /warriors/i), wd('r3_15', /deserving/i)], tk = wd('r3_15', /effort/i);
    B.cosmos(ctx, t, { hue: 'blue', px: lt * 60, seed: 35, planets: false });
    B.cam(ctx, { x: lerp(920, 1010, p), y: 540, z: 1.04 }, () => {
      god(ctx, t, { x: 380, y: 1050, s: 0.86, flip: true, pose: 'regal', expr: 'bored', look: [0.8, 0], pow: 0.45 });
      [980, 1310, 1640].forEach((x, i) => {
        const y = 760 + Math.sin(t * 1.1 + i * 2) * 10 - (i === 1 ? 70 : 0), dq = i < 2 ? t - T[i] : -1, lit = i === 2 ? rp(t, tk, tk + 0.5) : 0;
        FX.glow(ctx, x, y - 60, 300, lit ? '#ff5030' : '#6a8aff', 0.25 + 0.4 * lit);
        U.ell(ctx, x, y + 30, 160, 46); ctx.fillStyle = '#1c1430'; ctx.fill(); U.ell(ctx, x, y, 160, 42); U.fs(ctx, '#4a3a6a', '#160c26', 4);
        if (lit > 0) FX.aura(ctx, x, y, 300, 520, t, { pow: 1.3 * lit, col: '#e0382e', col2: '#ffb347' });
        U.fade(ctx, dq > 0 ? lerp(1, 0.4, rp(dq, 0, 0.3)) : 1, (ctx) => {
          if (i === 0) DB.saiyan(ctx, { x, y: y - 4, s: 0.54, who: 'vegeta', pose: 'stand', sil: '#120a22', t });
          if (i === 1) DB.buu(ctx, { x, y: y - 4, s: 0.6, sil: '#120a22', t });
          if (i === 2) DB.saiyan(ctx, { x, y: y - 4, s: 0.56, who: 'goku', pose: 'stand', sil: lit > 0.3 ? '#3a0a12' : '#120a22', t });
        });
        if (dq > 0) redX(ctx, x, y - 200, 110, dq);
      });
    });
  });

  /* r3_16 "I discovered something promising within a Saiyan's flame," */
  B.shot('r3_16', (ctx, lt, p, t) => {
    const tf = wd('r3_16', /flame/i), fq = t - tf, pw = 0.9 + 0.7 * rp(t, tf - 0.25, tf + 0.15), e = ez.inOut(p);
    FX.space(ctx, t, { hue: 'red', seed: 37, px: lt * 30 });
    B.cam(ctx, { x: lerp(960, 1060, e), y: lerp(540, 510, e), z: lerp(1.03, 1.2, e), shake: fq > 0 ? 9 : 0, t, seed: 16 }, () => {
      FX.ground(ctx, t, { y: 830, glow: 0.8, col: '#ff7a3a' });
      FX.glow(ctx, 1220, 560, 950, '#ff5a2a', 0.32 + 0.14 * B.pulse(t));
      FX.aura(ctx, 1220, 1020, 640, 1060, t, { pow: pw, col: '#e0382e', col2: '#ffc060', n: 26 });
      DB.saiyan(ctx, { x: 1220, y: 1010, s: 1.12, who: 'goku', hair: 'red', pose: 'power', t });
      FX.embers(ctx, t, { n: 90, col: '#ffb060', area: [700, 80, 1100, 940], speed: 150 });
      god(ctx, t, { x: 330, y: 1420, s: 1.3, flip: true, pose: 'chin', expr: ['curious', 'smirk', rp(t, tf - 0.7, tf)], look: [0.85, 0], pow: 0 });
    });
    if (fq > 0) FX.flash(ctx, 0.35 * Math.max(0, 1 - fq / 0.2), '#ffd0a0');
  });

  /* r3_17 "While the greatest struggle in your life involves a picture frame." */
  B.shot('r3_17', (ctx, lt, p, t) => {
    const tp = wd('r3_17', /picture/i);
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.42, px: 300 + lt * 16, seed: 39 });
    B.cam(ctx, { x: 960, y: 540, z: 1.02 + 0.04 * p }, () => {
      god(ctx, t, { x: 290, y: 1340, s: 1.15, flip: true, pose: 'cross', expr: 'bored', look: [0.85, -0.1], pow: 0.2 });
      B.vision(ctx, { x: 1180, y: 470, w: 900, h: 550, rot: 0.015, t, pop: lt / 0.25, label: 'EARTH · LIVE' }, (c, w, h) => framePanel(c, w, h, t, tp));
    });
  });

  /* r3_18 "I taught Vegeta to relinquish all the burdens of his past," */
  B.shot('r3_18', (ctx, lt, p, t) => {
    const tr = wd('r3_18', /relinquish/i), tb = wd('r3_18', /burdens/i), q = t - wd('r3_18', /past/i), pw = 0.3 + 1.2 * sm(t, tr - 0.2, tb), bp = rp(t, tb, tb + 1.2) * 1.25;
    B.cam(ctx, { x: lerp(1010, 960, p), y: 540, z: 1.05 + 0.05 * p, shake: 3 + 9 * rp(t, tr, tb), t, seed: 18 }, () => {
      B.waste(ctx, t, { pow: 0.5 + pw * 0.5 });
      god(ctx, t, { x: 480, y: 1020, s: 1.0, flip: true, pose: 'regal', expr: 'smirk', look: [0.7, 0.2], pow: 0.35 });
      FX.aura(ctx, 1260, 1020, 560, 940, t, { pow: pw, n: 24 });
      DB.saiyan(ctx, { x: 1260, y: 1010, s: 1.02, who: 'vegeta', hair: 'black', pose: 'power', t });
      FX.dustAway(ctx, 1110, 300, 300, 700, bp, { n: 170, col: '#1a0e22', blend: 'source-over', dir: [0.5, -0.9], size: 2.8, seed: 5 });
      FX.dustAway(ctx, 1110, 300, 300, 700, bp, { n: 90, col: '#d890ff', dir: [0.5, -0.9], seed: 9 });
      FX.storm(ctx, 1260, 620, 440, t, { n: 4, pow: pw * 0.7, w: 3 });
      if (q > 0) FX.ring(ctx, 1260, 930, q * 1700, Math.max(0, 1 - q / 0.5), { sy: 0.35 });
    });
    if (q > 0) FX.flash(ctx, 0.5 * Math.max(0, 1 - q / 0.2), '#e9c0ff');
  });

  /* r3_19 "For creation follows ruin, nothing's ever meant to last." */
  B.shot('r3_19', (ctx, lt, p, t) => {
    const tr = wd('r3_19', /ruin/i), q = t - tr, cx = 1080, cy = 450;
    B.cosmos(ctx, t, { hue: 'purple', px: lt * 30, seed: 41, planets: false });
    B.cam(ctx, { x: 960, y: 540, z: 1.04 + 0.05 * p, shake: q > 0 ? 22 * Math.max(0, 1 - q / 0.5) : 4 * rp(t, S('r3_19'), tr), t, seed: 19 }, () => {
      const crk = q < 0 ? 0.03 + 0.47 * ez.in(rp(t, S('r3_19'), tr)) : 0.5 + 0.5 * ez.out(rp(q, 0, 1.1)), born = sm(q, 0.35, 1.5);
      if (born > 0) FX.rays(ctx, cx, cy, t, { n: 18, col: '#c8ffb0', a: 0.32 * born, spin: 0.3 });
      ctx.save(); ctx.globalAlpha = 1 - 0.8 * sm(q, 0.6, 1.7); FX.planet(ctx, cx, cy, 250, { col: '#a05a3a', col2: '#6a3a2a', seed: 7, crack: crk }); ctx.restore();
      FX.dustAway(ctx, cx - 260, cy - 260, 520, 520, rp(q, 0, 1.7) * 1.25, { n: 200, col: '#ffb0ff', seed: 2 });
      if (born > 0) { FX.glow(ctx, cx, cy, 460 * born, '#b8ffa0', 0.55); FX.planet(ctx, cx, cy, 120 * ez.outBack(born), { col: '#3a9ad6', col2: '#3ab060', seed: 12, atmoCol: '#9affc0' }); sparkles(ctx, cx, cy, 260, t, 8, '#e8ffd8'); }
      FX.glow(ctx, 360, 640, 520, '#7a2bd6', 0.3);
      Beerus.draw(ctx, { x: 340, y: 1080, s: 0.84, flip: true, pose: 'regal', sil: '#0b0516', t });
      B.hourglass(ctx, 1660, 300, 1.9, t);
    });
    if (q > 0) FX.impact(ctx, q, { x: cx, y: cy });
  });

  /* r3_20 "I erased the traitor Zamasu when his treachery was clear," — HAKAI */
  B.shot('r3_20', (ctx, lt, p, t) => {
    const te = wd('r3_20', /erased/i), q = t - te, dp = rp(t, te + 0.15, te + 2.1), zx = 1400, zy = 1010;
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.3, px: lt * 20, seed: 43, planets: false });
    B.cam(ctx, { x: 960, y: 540, z: 1.04 + 0.04 * p, shake: q > 0 ? 16 * Math.max(0.15, 1 - q / 0.6) : 0, t, seed: 20 }, () => {
      FX.ground(ctx, t, { y: 840, glow: 0.6 });
      const a = god(ctx, t, { x: 520, y: 1020, s: 0.9, flip: true, pose: ['regal', 'hakai', rp(t, te - 0.28, te - 0.06)], expr: 'cold', pow: 0.6 + 0.7 * rp(q, 0, 0.3) });
      const hx = a.handL[0] + 46, hy = a.handL[1];
      U.fade(ctx, 1 - ez.in(dp), (c) => DB.zamasu(c, { x: zx, y: zy, s: 1.02, expr: 'shock', t, flip: true }));
      if (q > 0) {
        FX.glow(ctx, zx, zy - 400, 560, '#c050ff', 0.5 * (1 - dp) + 0.12);
        FX.dustAway(ctx, zx - 180, zy - 790, 360, 790, dp * 1.25, { n: 260, col: '#e9a0ff', dir: [0.85, -0.5], size: 1.5 });
        FX.dustAway(ctx, zx - 180, zy - 790, 360, 790, dp * 1.25, { n: 130, col: '#6a8a4a', blend: 'source-over', dir: [0.85, -0.5], seed: 4, size: 1.6 });
        FX.orb(ctx, hx, hy, 32 + 10 * B.pulse(t), t, { bolts: 2 });
        for (let i = 0; i < 3; i++) { const ph = (q * 1.6 + i / 3) % 1; FX.ring(ctx, lerp(hx, zx, ph), lerp(hy, zy - 420, ph), 40 + ph * 260, (1 - ph) * 0.7 * (1 - dp), { w: 12 }); }
      }
    });
    if (q > 0) { FX.impact(ctx, q, { x: 700, y: 560 }); B.slam(ctx, 'HAKAI', 960, 236, 176, q, { col: 'purple', hold: 1.8 }); }
  });

  /* r3_21 "You cannot confront a Monday without trembling in fear." */
  B.shot('r3_21', (ctx, lt, p, t) => {
    const ttr = wd('r3_21', /trembling/i);
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.42, px: -200 + lt * 16, seed: 45 });
    B.cam(ctx, { x: 960, y: 540, z: 1.02 + 0.04 * p }, () => {
      B.vision(ctx, { x: 750, y: 470, w: 900, h: 550, rot: -0.015, t, pop: lt / 0.25, label: 'EARTH · LIVE' }, (c, w, h) => mondayPanel(c, w, h, t, ttr));
      god(ctx, t, { x: 1640, y: 1340, s: 1.15, pose: 'cross', expr: 'smirk', look: [-0.85, -0.1], pow: 0.25 });
    });
  });

  /* r3_22 "Your existence is a prison that you've decorated well," */
  B.shot('r3_22', (ctx, lt, p, t) => {
    const tpz = wd('r3_22', /prison/i), tdec = wd('r3_22', /decorated/i), j = FX.shake(t, 18 * U.hit(t, tpz + 0.3, 0.3), 4);
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.42, px: 200 + lt * 16, seed: 46, planets: false });
    B.cam(ctx, { x: 960, y: 540, z: 1.02 + 0.04 * p }, () => {
      god(ctx, t, { x: 290, y: 1340, s: 1.15, flip: true, pose: 'wave', expr: 'smirk', look: [0.85, -0.1], pow: 0.25 });
      B.vision(ctx, { x: 1180 + j[0], y: 470 + j[1], w: 900, h: 550, rot: 0.015, t, pop: lt / 0.25, label: 'EARTH · LIVE' }, (c, w, h) => prisonPanel(c, w, h, t, tpz, tdec));
    });
  });

  /* r3_23 "Every meal reinforces your dependency upon that bell." */
  B.shot('r3_23', (ctx, lt, p, t) => {
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.42, px: -100 + lt * 16, seed: 47 });
    B.cam(ctx, { x: 960, y: 540, z: 1.02 + 0.04 * p }, () => {
      B.vision(ctx, { x: 750, y: 470, w: 900, h: 550, rot: -0.015, t, pop: lt / 0.25, label: 'EARTH · LIVE' }, (c, w, h) => bellPanel(c, w, h, t));
      god(ctx, t, { x: 1620, y: 1340, s: 1.15, pose: 'point', expr: 'smirk', look: [-0.85, -0.1], pow: 0.3 });
    });
  });

  /* r3_24 "You proclaim yourself superior, yet Nermal bruises your pride," */
  B.shot('r3_24', (ctx, lt, p, t) => {
    const tn = wd('r3_24', /Nermal/i);
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.42, px: 100 + lt * 16, seed: 48, planets: false });
    B.cam(ctx, { x: 960, y: 540, z: 1.02 + 0.04 * p }, () => {
      B.vision(ctx, { x: 420, y: 480, w: 540, h: 500, rot: -0.03, t, pop: lt / 0.25, seed: 1 }, (c, w, h) => superiorPanel(c, w, h, t, tn));
      if (t > tn - 0.12) B.vision(ctx, { x: 1040, y: 470, w: 540, h: 500, rot: 0.03, t, pop: (t - tn + 0.12) / 0.25, seed: 2, glow: '#ff8ac0' }, (c, w, h) => nermalPanel(c, w, h, t));
      god(ctx, t, { x: 1650, y: 1340, s: 1.15, pose: t > tn ? 'wave' : 'shrug', expr: t > tn ? 'grin' : 'smirk', look: [-0.85, -0.1], pow: 0.3 });
    });
  });

  /* r3_25 "Let a kitten steal attention, watch your confidence subside!" */
  B.shot('r3_25', (ctx, lt, p, t) => {
    const sub = sm(t, wd('r3_25', /watch/i), En('r3_25'));
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.42, px: 260 + lt * 16, seed: 49 });
    B.cam(ctx, { x: 960, y: 540, z: 1.02 + 0.04 * p }, () => {
      god(ctx, t, { x: 290, y: 1340, s: 1.15, flip: true, pose: 'cross', expr: 'grin', look: [0.85, -0.1], pow: 0.3 });
      B.vision(ctx, { x: 1180, y: 470, w: 900, h: 550, rot: 0.015, t, pop: lt / 0.25, label: 'EARTH · LIVE' }, (c, w, h) => attnPanel(c, w, h, t, sub));
    });
  });

  /* r3_26 "Take away your precious Pooky, take your human and your hound," — one flick each */
  B.shot('r3_26', (ctx, lt, p, t) => {
    const T = [wd('r3_26', /Pooky/i), wd('r3_26', /human/i), wd('r3_26', /hound/i)], P = [[870, 330, -0.05], [1250, 590, 0.03], [1630, 330, 0.06]];
    let fl = 0; T.forEach((x) => { fl = Math.max(fl, U.hit(t, x, 0.3)); });
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.5, px: lt * 14, seed: 50, planets: false });
    B.cam(ctx, { x: 960, y: 540, z: 1.03 + 0.03 * p, shake: 10 * fl, t, seed: 26 }, () => {
      const a = god(ctx, t, { x: 330, y: 1050, s: 0.88, flip: true, pose: 'flick', expr: 'cold', look: [0.8, -0.1], pow: 0.5 + 0.6 * fl });
      P.forEach(([x, y, r], i) => {
        const g = rp(t, T[i], T[i] + 0.75);
        B.vision(ctx, { x, y, w: 370, h: 290, rot: r, t, seed: i * 2, pop: (lt - i * 0.1) / 0.25, glow: g > 0.4 ? '#30183a' : undefined, label: ['POOKY', 'THE HUMAN', 'THE HOUND'][i] }, (c, w, h) => takePanel(c, w, h, t, i, g));
        if (g > 0 && g < 0.35) FX.bolt(ctx, a.handL[0] + 40, a.handL[1], x - 120, y, i * 7 + Math.floor(t * 24), { a: 1 - g / 0.35, w: 4 });
      });
      FX.glow(ctx, a.handL[0] + 40, a.handL[1], 150, '#ffffff', fl);
    });
    FX.flash(ctx, 0.3 * fl, '#e9c0ff');
  });

  /* r3_27 "Would your arrogance sustain you when there's no one else around?" — one small panel in a very large dark */
  Show.add(S('r3_27'), S('r3_28'), (ctx, lt, p, t) => {
    const e = ez.inOut(rp(lt, 0, 2.5)), z = lerp(1.85, 0.92, e);
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.62, px: lt * 8, seed: 51, planets: false });
    U.fade(ctx, 0.3 + 0.12 * e, (c) => Beerus.head(c, { x: 960, y: 420, s: 5.0, expr: 'cold', t, talk: talk(t), look: [0, 0.7], neck: false, turn: 0 }));
    FX.vignette(ctx, 0.6, '#04010a');
    ctx.save(); ctx.translate(960, lerp(540, 650, e)); ctx.scale(z, z);
    [[-520, -210, -0.3], [540, -250, 0.25], [470, 150, 0.5]].forEach(([x, y, r], i) => { const d = 1 + lt * 0.22; ctx.save(); ctx.globalAlpha = 0.6 * (1 - 0.75 * e); B.vision(ctx, { x: x * d, y: y * d, w: 240, h: 190, rot: r + lt * 0.06 * (i - 1), t, seed: i, glow: '#20102a' }, (c, w, h) => { c.fillStyle = '#15101c'; c.fillRect(0, 0, w, h); }); ctx.restore(); });
    B.vision(ctx, { x: 0, y: 0, w: 330, h: 260, rot: 0.01, t, seed: 5, label: 'EARTH · LIVE' }, (c, w, h) => {
      c.fillStyle = '#fffdf4'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(28,19,11,0.18)'; U.ell(c, w / 2, h - 34, 70, 12); c.fill();
      GF.cat(c, { x: w / 2, y: h - 34, s: 0.4, pose: 'stand', expr: 'sad', t, look: [Math.sin(t * 2.2) * 0.9, 0] });
    });
    ctx.restore();
  });

  /* r3_28 "You despise responsibility, yet desperately need care," */
  B.shot('r3_28', (ctx, lt, p, t) => {
    const q = t - wd('r3_28', /yet/i);
    B.cam(ctx, { x: 960, y: 540, z: 1.04 + 0.04 * p }, () => {
      B.waste(ctx, t, { pow: 0.5 });
      god(ctx, t, { x: 540, y: 1340, s: 1.22, flip: true, pose: q > 0 ? 'point' : 'shrug', expr: q > 0 ? 'smirk' : 'bored', look: [0.6, 0], pow: 0.5 });
      B.vision(ctx, { x: 1400, y: 460, w: 580, h: 450, rot: 0.03, t, pop: (lt - 0.1) / 0.25, label: 'EARTH · LIVE' }, (c, w, h) => carePanel(c, w, h, t, q));
    });
    if (q > 0) FX.flash(ctx, 0.35 * Math.max(0, 1 - q / 0.15), '#ffffff');
  });

  /* r3_29 "What a curious contradiction for a cat who doesn't care." — close on the face */
  const BD0 = En('r3_29') + 0.02;
  const BD1 = (() => {                                  // the hit: the steepest rise in loudness around the first word of r3_30
    const T = Show.T, r = T.envRate || 30, a = T.loud || []; let best = S('r3_30'), bd = 0;
    for (let i = Math.round((S('r3_30') - 0.2) * r); i < (S('r3_30') + 0.4) * r; i++) { const d = (a[i + 1] || 0) - (a[i - 1] || 0); if (d > bd) { bd = d; best = i / r; } }
    return best;
  })();
  Show.add(S('r3_29'), BD0, (ctx, lt, p, t) => {
    const td = wd('r3_29', /doesn't/i), q = t - td;
    B.cosmos(ctx, t, { hue: 'purple', dim: 0.5, px: lt * 12, seed: 52, planets: false });
    B.cam(ctx, { x: 960, y: 540, z: 1 + 0.1 * ez.inOut(p), r: -0.012 }, () => {
      FX.glow(ctx, 960, 520, 900, '#7a2bd6', 0.24 + 0.06 * B.pulse(t));
      Beerus.head(ctx, { x: 980, y: 545, s: 3.5, t, talk: talk(t), tilt: lerp(7, -3, sm(t, td - 0.3, td + 0.2)), look: [0.1, 0.15], expr: q > 0 ? ['smirk', 'cold', rp(q, 0.3, 0.62)] : ['curious', 'smirk', rp(lt, 0.9, 1.5)] });
    });
    FX.vignette(ctx, 0.35, '#000000');
  });

  /* 253.1 – 257.1 breakdown: the build */
  Show.add(BD0, BD1, (ctx, lt, p, t) => {
    const e = 0.4 * p + 0.6 * ez.in(p), kick = B.pulse(t);
    B.cam(ctx, { x: 960, y: lerp(430, 550, ez.inOut(p)), z: lerp(2.3, 1.05, ez.inOut(rp(p, 0, 0.94))), shake: 2 + 30 * e * e, t, seed: 25 }, () => {
      B.waste(ctx, t, { pow: 0.3 + 1.4 * e, rocks: 6 });
      groundCracks(ctx, 960, 1020, e);
      FX.rocks(ctx, t, { n: 26, area: [240, 40, 1440, 980], rise: 30 + 420 * e, size: 46, seed: 7, a: cl(e * 2.5) });
      const ga = god(ctx, t, { x: 960, y: 1020, s: 0.8, pose: ['regal', 'power', sm(p, 0.1, 0.6)], expr: ['cold', 'rage', sm(p, 0.4, 0.95)], pow: 0.15 + 1.5 * e + 0.2 * kick, aw: 620 + 520 * e, ah: 1060 + 700 * e, talk: 0.8 * sm(p, 0.62, 1) });
      FX.storm(ctx, 960, 560, 320 + 620 * e, t, { n: 3 + Math.round(6 * e), pow: 0.2 + e, w: 3 + 2 * e, avoid: face(ga, 0.8) });
      FX.embers(ctx, t, { n: 90, area: [200, 80, 1520, 920], speed: 60 + 260 * e, a: 0.3 + 0.7 * e });
    });
    FX.flash(ctx, 0.85 * rp(p, 0.9, 1) ** 2, '#f4d8ff');
  });

  /* r3_30 "My destruction serves a purpose!" — maximum power */
  Show.add(BD1, B.after('r3_30'), (ctx, lt, p, t) => {
    const tp = wd('r3_30', /purpose/i), q = t - tp;
    B.cam(ctx, { x: 960, y: 520, z: 1.07 + 0.2 * Math.max(0, 1 - lt / 0.3) + 0.04 * p, shake: 14 + 16 * U.hit(t, tp, 0.5), r: -0.02, t, seed: 30 }, () => {
      B.waste(ctx, t, { pow: 1.6, rocks: 16 });
      groundCracks(ctx, 960, 1050, 1);
      FX.speed(ctx, 960, 480, t, { n: 36, col: '#d890ff', inner: 640, a: 0.2 });
      FX.rocks(ctx, t, { n: 22, area: [100, 40, 1720, 920], rise: 420, size: 50, seed: 9 });   // debris behind him, never across his face
      const a = god(ctx, t, { x: 1000, y: 1070, s: 0.96, pose: 'orb', expr: 'rage', pow: 1.7 + 0.2 * B.pulse(t), aw: 900, ah: 1400, n: 30 });
      const r = 70 + 60 * ez.out(rp(lt, 0, 1.2)) + 10 * B.pulse(t);
      FX.orb(ctx, a.handL[0] - 8, a.handL[1] - r - 40, r, t, { bolts: 5, avoid: face(a, 0.96) });
      FX.storm(ctx, 960, 520, 900, t, { n: 8, pow: 1.2, w: 4, avoid: face(a, 0.96) });
    });
    FX.impact(ctx, lt, { x: 960, y: 520 });
    if (q > 0) B.slam(ctx, 'PURPOSE!', 1330, 330, 150, q, { col: 'gold', hold: 1 });
  });

  /* r3_31 "Your consumption serves your gut!" */
  B.shot('r3_31', (ctx, lt, p, t) => {
    const q = t - wd('r3_31', /gut/i), j = q > 0 ? FX.shake(t, 28 * Math.max(0, 1 - q / 0.3), 2) : [0, 0];
    B.cam(ctx, { x: 960, y: 540, z: 1.06 + 0.14 * Math.max(0, 1 - lt / 0.2), shake: 10 + 18 * U.hit(t, t - q, 0.4), t, seed: 31 }, () => {
      B.waste(ctx, t, { pow: 1.3 });
      const ga = god(ctx, t, { x: 1440, y: 1060, s: 0.95, pose: 'point', expr: 'angry', pow: 1.4, aw: 760, ah: 1200 });
      B.vision(ctx, { x: 600 + j[0], y: 480 + j[1], w: 650, h: 470, rot: -0.05, t, pop: lt / 0.16, label: 'EARTH · LIVE' }, (c, w, h) => gutPanel(c, w, h, t, q));
      FX.storm(ctx, 1440, 520, 620, t, { n: 5, avoid: face(ga, 0.95) });
    });
    FX.flash(ctx, 0.5 * Math.max(0, 1 - lt / 0.12), '#f0c8ff');
    if (q > 0) { FX.flash(ctx, 0.5 * Math.max(0, 1 - q / 0.1), '#ffffff'); B.slam(ctx, 'GUT!', 600, 236, 170, q, { col: 'red', hold: 1, rot: -0.05 }); }
  });

  /* r3_32 "You mistake your own stagnation for a clever little shortcut!" */
  B.shot('r3_32', (ctx, lt, p, t) => {
    const ts = wd('r3_32', /stagnation/i), tc = wd('r3_32', /shortcut/i);
    FX.space(ctx, t, { hue: 'purple', seed: 53, px: -lt * 80 });
    B.cam(ctx, { x: 960, y: 540, z: 1.05 + 0.05 * p, shake: 9, t, seed: 32 }, () => {
      FX.speed(ctx, 680, 560, t, { n: 50, col: '#b060ff', inner: 760, a: 0.3 });
      FX.aura(ctx, 680, 1300, 1300, 1500, t, { pow: 1.3 });
      FX.storm(ctx, 680, 520, 820, t, { n: 6, w: 4 });
      Beerus.head(ctx, { x: 680, y: 560, s: 3.6, t, talk: talk(t), expr: 'angry', tilt: 4, look: [0.6, 0.1], flip: true });
      B.vision(ctx, { x: 1450, y: 440, w: 500, h: 400, rot: 0.05, t, pop: lt / 0.2, label: 'EARTH · LIVE' }, (c, w, h) => stagPanel(c, w, h, t, ts, tc));
    });
  });

  /* r3_33 "I could silence every syllable and wipe away your grin," */
  B.shot('r3_33', (ctx, lt, p, t) => {
    const tsl = wd('r3_33', /silence/i), tw = wd('r3_33', /wipe/i), q = t - tw, g = rp(t, tw, tw + 0.85);
    B.cam(ctx, { x: 960, y: 540, z: 1.05 + 0.06 * p, shake: 8 + 12 * U.hit(t, tw, 0.5), t, seed: 33 }, () => {
      B.waste(ctx, t, { pow: 1.4 });
      const a = god(ctx, t, { x: 540, y: 1050, s: 0.95, flip: true, pose: 'hakai', expr: 'cold', pow: 1.4, aw: 760, ah: 1200 });
      const r = 30 + 46 * rp(lt, 0, 2.0) + 8 * B.pulse(t), hx = a.handL[0] + r + 34, hy = a.handL[1];
      B.vision(ctx, { x: 1440, y: 450, w: 520, h: 420, rot: 0.04, t, pop: lt / 0.2, glow: g > 0.5 ? '#30183a' : undefined, label: 'EARTH · LIVE' }, (c, w, h) => grinPanel(c, w, h, t, tsl, g));
      if (g > 0 && g < 0.4) FX.bolt(ctx, hx, hy, 1260, 470, Math.floor(t * 24), { a: 1 - g / 0.4, w: 5 });
      FX.orb(ctx, hx, hy, r, t, { bolts: 4, avoid: face(a, 0.95) });
      FX.storm(ctx, 540, 520, 620, t, { n: 5, avoid: face(a, 0.95) });
    });
    if (q > 0) FX.flash(ctx, 0.45 * Math.max(0, 1 - q / 0.15), '#f0c8ff');
  });

  /* r3_34 "The only reason you're still breathing is the mood that I am in." — the sphere, and the choice not to */
  B.shot('r3_34', (ctx, lt, p, t) => {
    const tm = wd('r3_34', /mood/i), q = t - tm, end = B.after('r3_34');
    const grow = ez.out(rp(lt, 0, 1.7)), snuff = ez.inOut(rp(q, 0.1, 1.0)), r = lerp(lerp(90, 270, grow), 18, snuff);
    FX.space(ctx, t, { hue: 'purple', px: lt * 10, seed: 55 });
    const z = lerp(lerp(1.25, 0.92, ez.out(rp(lt, 0, 1.6))), 1.5, ez.inOut(rp(q, 0.2, 1.6)));
    B.cam(ctx, { x: lerp(960, 800, ez.inOut(rp(q, 0.2, 1.6))), y: lerp(540, 560, ez.inOut(rp(q, 0.2, 1.6))), z, shake: 14 * grow * (1 - snuff), t, seed: 34 }, () => {
      FX.planet(ctx, 1540, 740, 100, { col: '#3a8ad6', col2: '#2e8a4a', seed: 5 });                                     // Earth: very small, very breakable
      ctx.save(); ctx.font = '700 22px "Cinzel", serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(239,230,255,0.75)'; ctx.fillText('EARTH', 1540, 878); ctx.restore();
      const a = god(ctx, t, { x: 780, y: 880, s: 0.46, pose: 'orb', expr: ['cold', 'smirk', snuff * 0.7], pow: 1.3 * (1 - 0.75 * snuff), aw: 760, ah: 1150 });
      const ox = a.handL[0] - 4, oy = Math.min(a.handL[1] - r - 22, a.head[1] - 118 - r);   // levitates above the palm, always clear of his ears
      if (snuff < 0.7) { FX.rays(ctx, ox, oy, t, { n: 14, col: '#e9a0ff', a: 0.2 * (1 - snuff / 0.7), spin: 0.2 }); FX.storm(ctx, ox, oy, r * 2.3, t, { n: 7, pow: 1 - snuff, w: 4, avoid: face(a, 0.46) }); }
      FX.orb(ctx, ox, oy, r, t, { bolts: snuff < 0.5 ? 6 : 2, avoid: face(a, 0.46) });
      FX.embers(ctx, t, { n: 60, area: [200, 100, 1500, 900], speed: 120, a: 0.8 * (1 - snuff) });
    });
    FX.flash(ctx, 0.6 * Math.max(0, 1 - lt / 0.15), '#ffffff');
    ctx.fillStyle = `rgba(3,1,8,${0.9 * sm(t, tm + 0.7, end)})`; ctx.fillRect(0, 0, W, H);                             // the light dies with the sphere
  });

  /* r3_35 "Now choose your next words carefully." — near-black: eyes, and one small orb */
  function finale(ctx, t, o) {
    ctx.fillStyle = '#04020a'; ctx.fillRect(0, 0, W, H);
    FX.stars(ctx, t, { n: 70, a: 0.25, seed: 9 });
    FX.glow(ctx, o.x, o.y, 900, '#3a1466', 0.2);
    const k = o.s * 1.13;
    darkPal(o.lit, () => Beerus.head(ctx, { x: o.x, y: o.y, s: o.s, t, expr: o.expr, look: o.look, turn: 0, tilt: o.tilt || 0, talk: talk(t) * 0.6, blink: false }));
    for (const sg of [-1, 1]) FX.glow(ctx, o.x + sg * EYE.dx * k, o.y + EYE.dy * k, 42 * k, '#f7d117', 0.13 + 0.04 * Math.sin(t * 3));
    if (o.orb > 0.01) {
      darkPal(Math.min(1, o.lit * 2.6), () => Beerus.hand(ctx, 'point', { x: o.hx, y: o.hy, rot: -Math.PI / 2 - 0.12, s: o.hs }));
      FX.orb(ctx, o.hx + o.tip[0], o.hy + o.tip[1] - o.orb - 8, o.orb, t, { bolts: 2 });
    }
    FX.vignette(ctx, 0.75, '#000000');
  }
  Show.add(S('r3_35'), S('r3_36'), (ctx, lt, p, t) => {
    const push = 1 + 0.05 * p;
    B.cam(ctx, { x: 960, y: 540, z: push }, () => finale(ctx, t, { x: 900, y: 560, s: 3.3, expr: { eye: 0.44, brow: 0.95, smile: -0.3 }, look: [0, 0.1], lit: 0.1 + 0.03 * B.pulse(t), orb: 24 + 3 * B.pulse(t), hx: 1430, hy: 860, hs: 1.5, tip: [-18, -150] }));
    ctx.fillStyle = `rgba(3,1,8,${1 - sm(lt, 0, 0.5)})`; ctx.fillRect(0, 0, W, H);
  });

  /* r3_36 "I'm beginning to lose my patience." — held until Round 4's page lands on top */
  Show.add(S('r3_36'), R_OUT + 1.2, (ctx, lt, p, t) => {
    const tp = wd('r3_36', /patience/i), drop = En('r3_36') - 0.2, out = rp(t, drop, drop + 0.14);
    const sw = ez.out(rp(t, tp, tp + 0.25)), orb = (26 + 30 * sw + 4 * B.pulse(t)) * (1 - out);
    B.cam(ctx, { x: 960, y: 540, z: 1.04 + 0.08 * rp(lt, 0, 2.4) }, () => finale(ctx, t, { x: 930, y: 590, s: 4.6, expr: { eye: 0.44 - 0.16 * out, brow: 1.0 + 0.1 * out, smile: -0.4 }, look: [0, 0.1], lit: (0.12 + 0.14 * sw) * (1 - out), orb, hx: 1540, hy: 900, hs: 1.7, tip: [-20, -170] }));
    if (out > 0 && out < 1) FX.flash(ctx, 0.25 * (1 - out), '#e9a0ff');
  });
})();
