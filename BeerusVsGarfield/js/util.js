/* util.js — math, easing, deterministic noise and small canvas helpers. Global: U
   Everything in this project renders as a pure function of time (seekable), so use
   U.hash / U.noise for "randomness" — never Math.random(). */
(function () {
  const U = {};
  const TAU = Math.PI * 2;
  U.TAU = TAU;
  U.clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  U.lerp = (a, b, t) => a + (b - a) * t;
  /* inverse lerp, clamped 0..1 : how far x is between a and b */
  U.inv = (a, b, x) => U.clamp((x - a) / (b - a || 1e-9));
  U.map = (x, a, b, c, d) => c + (d - c) * U.inv(a, b, x);
  U.smooth = (x) => { x = U.clamp(x); return x * x * (3 - 2 * x); };
  /* ramp up over [a,a+fi] and down over [b-fo,b] → 0..1 window */
  U.win = (t, a, b, fi = 0.25, fo = 0.25) => U.smooth(U.inv(a, a + fi, t)) * (1 - U.smooth(U.inv(b - fo, b, t)));
  /* a bump that hits 1 at t0 and decays over dur */
  U.hit = (t, t0, dur = 0.4) => (t < t0 ? 0 : Math.max(0, 1 - (t - t0) / dur) ** 2);
  U.ease = {
    lin: (x) => U.clamp(x),
    in: (x) => { x = U.clamp(x); return x * x * x; },
    out: (x) => { x = U.clamp(x); return 1 - (1 - x) ** 3; },
    inOut: (x) => { x = U.clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; },
    outBack: (x) => { x = U.clamp(x); const c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; },
    outElastic: (x) => { x = U.clamp(x); return x === 0 || x === 1 ? x : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3)) + 1; },
    outBounce: (x) => {
      x = U.clamp(x); const n = 7.5625, d = 2.75;
      if (x < 1 / d) return n * x * x;
      if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
      if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
      return n * (x -= 2.625 / d) * x + 0.984375;
    },
  };
  /* deterministic hash → 0..1 */
  U.hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); };
  U.hash2 = (a, b) => U.hash(a * 157.31 + b * 73.97 + 0.5);
  /* seeded generator: const r = U.rng(42); r() → 0..1 */
  U.rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  /* smooth 1D value noise, ~-1..1 */
  U.noise = (x, seed = 0) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return (U.lerp(U.hash(i + seed * 57.3), U.hash(i + 1 + seed * 57.3), u)) * 2 - 1;
  };
  U.noise2 = (x, y, seed = 0) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const h = (a, b) => U.hash(a * 157.31 + b * 73.97 + seed * 31.7);
    return U.lerp(U.lerp(h(xi, yi), h(xi + 1, yi), u), U.lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) * 2 - 1;
  };
  /* --- colour --- */
  U.rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return hex.length === 4 ? [((n >> 8) & 15) * 17, ((n >> 4) & 15) * 17, (n & 15) * 17] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  U.rgba = (hex, a = 1) => { const c = U.rgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  U.mixc = (h1, h2, t) => { const a = U.rgb(h1), b = U.rgb(h2); t = U.clamp(t); return `rgb(${Math.round(U.lerp(a[0], b[0], t))},${Math.round(U.lerp(a[1], b[1], t))},${Math.round(U.lerp(a[2], b[2], t))})`; };
  /* --- canvas helpers --- */
  U.ell = (ctx, x, y, rx, ry, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); };
  U.circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.abs(r), 0, TAU); };
  U.rrect = (ctx, x, y, w, h, r) => {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };
  /* straight polygon through [[x,y],...] */
  U.poly = (ctx, pts, closed = true) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (closed) ctx.closePath(); };
  /* smooth Catmull-Rom curve through points. tension 0.5 = standard */
  U.curve = (ctx, pts, closed = false, tension = 0.5, begin = true) => {
    const n = pts.length; if (n < 2) return;
    if (begin) ctx.beginPath();
    const P = (i) => (closed ? pts[(i + n) % n] : pts[U.clamp(i, 0, n - 1)]);
    ctx.moveTo(pts[0][0], pts[0][1]);
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const k = tension / 3 * 2;
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2, p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2, p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  };
  /* fill + stroke shorthand */
  U.fs = (ctx, fill, stroke, lw) => { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; if (lw) ctx.lineWidth = lw; ctx.stroke(); } };
  U.font = (ctx, px, family = 'Cinzel', weight = 700, style = '') => { ctx.font = `${style} ${weight} ${px}px "${family}", serif`.trim(); };
  /* word-wrap to maxW using the ctx's current font → array of lines */
  U.wrap = (ctx, text, maxW) => {
    const words = String(text).split(/\s+/), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); return lines;
  };
  /* run fn with ctx translated/rotated/scaled, auto save/restore */
  U.at = (ctx, x, y, rot, sx, sy, fn) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx !== undefined && (sx !== 1 || sy !== undefined)) ctx.scale(sx, sy === undefined ? sx : sy); fn(); ctx.restore(); };
  /* point on a polyline of joints: from (x,y) go len at angle a (radians, 0 = right, +π/2 = down) */
  U.polar = (x, y, len, a) => [x + Math.cos(a) * len, y + Math.sin(a) * len];
  U.deg = (d) => d * Math.PI / 180;
  /* draw fn(ctx2) as ONE layer and composite it at opacity a. Fading a figure by setting globalAlpha and drawing it part by part lets every
     overlapping part show through the one above it (an X-ray look: chin through the neck, legs through the shirt). Returns fn's result. */
  const layers = []; let depth = 0;
  U.fade = (ctx, a, fn) => {
    a = U.clamp(a);
    if (a <= 0.003) return undefined;
    if (a >= 0.997) return fn(ctx);
    const cv = ctx.canvas; let L = layers[depth];
    if (!L) L = layers[depth] = document.createElement('canvas');
    if (L.width !== cv.width || L.height !== cv.height) { L.width = cv.width; L.height = cv.height; }
    const lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, L.width, L.height);
    lc.setTransform(ctx.getTransform()); lc.lineJoin = ctx.lineJoin; lc.lineCap = ctx.lineCap; lc.font = ctx.font;
    depth++; let r; try { r = fn(lc); } finally { depth--; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= a; ctx.drawImage(L, 0, 0); ctx.restore();
    return r;
  };
  window.U = U;
})();
