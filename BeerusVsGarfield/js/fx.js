/* fx.js — cosmic / anime effects for the Beerus rounds. Global: FX
   All effects are pure functions of time (seekable). Colours default to the god-ki purple palette.

   FX.space(ctx, t, o)            full-frame deep space: o.hue ('purple'|'red'|'blue'|'gold'), o.px/o.py parallax offset, o.zoom, o.dim
   FX.stars(ctx, t, o)            star layer only (o.n, o.px, o.py, o.a, o.seed, o.streak)
   FX.sky(ctx, t, o)              stormy violet sky with drifting cloud bands (for planet-surface scenes)
   FX.ground(ctx, t, o)           cracked wasteland floor with glowing fissures, o.y horizon line, o.glow 0..1
   FX.aura(ctx, x, y, w, h, t, o) flame aura centred on (x,y = base), o.col/o.col2, o.pow 0..1.5, o.n
   FX.glow(ctx, x, y, r, col, a)  additive radial glow
   FX.orb(ctx, x, y, r, t, o)     sphere of destruction, o.col, o.pow
   FX.bolt(ctx, x1,y1,x2,y2, seed, o)   one lightning bolt (o.w width, o.col, o.a, o.fork)
   FX.storm(ctx, cx, cy, r, t, o) crackling bolts around a point (o.n, o.rate, o.col, o.avoid: [x,y,r] keep-out circle(s) e.g. a face)
   FX.rocks(ctx, t, o)            floating debris (o.n, o.rise, o.area [x,y,w,h], o.col)
   FX.embers(ctx, t, o)           rising sparks/dust motes (o.n, o.col, o.area, o.speed)
   FX.speed(ctx, cx, cy, t, o)    radial speed lines (o.n, o.col, o.inner, o.a)
   FX.streaks(ctx, t, o)          horizontal action streaks (o.col, o.n, o.dir)
   FX.planet(ctx, x, y, r, o)     planet: o.col, o.col2, o.ring, o.crack 0..1 (splits & glows), o.seed, o.light [dx,dy]
   FX.dustAway(ctx, x, y, w, h, p, o)  hakai disintegration motes flying off a region as p goes 0→1
   FX.flash(ctx, a, col) / FX.vignette(ctx, a, col) / FX.letterbox(ctx, a) / FX.shake(t, amp, seed) → [dx,dy]
   FX.impact(ctx, lt, o)          impact frame: white flash → inverted lines for the first ~0.25 s after a hit
   FX.rays(ctx, x, y, t, o)       god rays fanning from a point
   FX.ring(ctx, x, y, r, a, o)    expanding shockwave ring
*/
(function () {
  const TAU = Math.PI * 2, W = 1920, H = 1080;
  const FX = {};
  const cache = {};
  function off(key, w, h, draw) {
    if (!cache[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); cache[key] = c; }
    return cache[key];
  }
  const HUES = {
    purple: { top: '#0a0618', mid: '#1c0d3a', low: '#3a1466', neb: ['#7a2bd6', '#c038e8', '#3a2bb8', '#e05ad0'] },
    red: { top: '#120408', mid: '#3a0a1c', low: '#6a1424', neb: ['#e0382e', '#ff7a2e', '#a81c5a', '#ffb347'] },
    blue: { top: '#040a18', mid: '#0a1c3e', low: '#12366e', neb: ['#2b7ad6', '#38c0e8', '#3a2bb8', '#7ad0ff'] },
    gold: { top: '#0e0a04', mid: '#2e2008', low: '#5a4010', neb: ['#e0a02e', '#ffd24a', '#b86a1c', '#fff0a0'] },
    green: { top: '#04100a', mid: '#0a2e1c', low: '#125a36', neb: ['#2ed67a', '#9ae838', '#1c8a6a', '#c8ffb0'] },
  };
  FX.HUES = HUES;

  FX.glow = (ctx, x, y, r, col = '#c038e8', a = 1) => {
    if (a <= 0 || r <= 0) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, U.rgba(col, a)); g.addColorStop(0.4, U.rgba(col, a * 0.35)); g.addColorStop(1, U.rgba(col, 0));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  };

  FX.stars = (ctx, t, o = {}) => {
    const n = o.n || 220, seed = o.seed || 1, px = o.px || 0, py = o.py || 0, a = o.a === undefined ? 1 : o.a, st = o.streak || 0;
    ctx.save(); ctx.fillStyle = o.col || '#fff';
    for (let i = 0; i < n; i++) {
      const d = 0.25 + U.hash(i * 3.1 + seed) * 0.75;                      // depth
      let x = (U.hash(i + seed * 9.7) * W + px * d) % W, y = (U.hash(i * 1.7 + seed * 3.3) * H + py * d) % H;
      if (x < 0) x += W; if (y < 0) y += H;
      const tw = 0.6 + 0.4 * Math.sin(t * (1 + U.hash(i * 7.7) * 3) + i), r = (0.6 + U.hash(i * 5.3 + seed) * 1.9) * d;
      ctx.globalAlpha = a * tw * (0.35 + d * 0.65);
      if (st) ctx.fillRect(x, y - r * 0.6, r * 2 + st * d * 60, r * 1.2);
      else { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
      if (r > 1.9 && !st) { ctx.globalAlpha *= 0.5; ctx.fillRect(x - r * 4, y - 0.5, r * 8, 1); ctx.fillRect(x - 0.5, y - r * 4, 1, r * 8); }
    }
    ctx.restore();
  };

  FX.space = (ctx, t, o = {}) => {
    const hue = HUES[o.hue || 'purple'], px = o.px || 0, py = o.py || 0;
    const bg = off('space-' + (o.hue || 'purple') + (o.seed || 0), 960, 540, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, hue.top); g.addColorStop(0.55, hue.mid); g.addColorStop(1, hue.low);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'lighter';
      const r = U.rng(11 + (o.seed || 0) * 7);
      for (let i = 0; i < 46; i++) {
        const x = r() * w, y = r() * h, rad = 60 + r() * 260, col = hue.neb[i % hue.neb.length];
        const gg = c.createRadialGradient(x, y, 0, x, y, rad); gg.addColorStop(0, U.rgba(col, 0.10 + r() * 0.10)); gg.addColorStop(1, U.rgba(col, 0));
        c.fillStyle = gg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      // a diagonal milky band
      c.save(); c.translate(w * 0.5, h * 0.45); c.rotate(-0.42);
      for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * w * 1.6, y = (r() - 0.5) * 90, rad = 30 + r() * 120; const gg = c.createRadialGradient(x, y, 0, x, y, rad); gg.addColorStop(0, U.rgba(hue.neb[1], 0.07)); gg.addColorStop(1, U.rgba(hue.neb[1], 0)); c.fillStyle = gg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      c.restore();
    });
    const z = (o.zoom || 1) * 1.12, dx = -px * 0.08, dy = -py * 0.08;
    ctx.save(); ctx.translate(W / 2 + dx, H / 2 + dy); ctx.scale(z, z); ctx.drawImage(bg, -W / 2, -H / 2, W, H); ctx.restore();
    FX.stars(ctx, t, { n: o.n || 240, px: px * 0.3, py: py * 0.3, seed: 3 + (o.seed || 0), a: o.starA === undefined ? 1 : o.starA, streak: o.streak });
    if (o.dim) { ctx.fillStyle = `rgba(0,0,0,${o.dim})`; ctx.fillRect(0, 0, W, H); }
  };

  FX.sky = (ctx, t, o = {}) => {
    const c1 = o.c1 || '#150a2e', c2 = o.c2 || '#4a2478', c3 = o.c3 || '#8a4aa8';
    const g = ctx.createLinearGradient(0, 0, 0, o.y || 760); g.addColorStop(0, c1); g.addColorStop(0.7, c2); g.addColorStop(1, c3);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const tex = off('clouds' + (o.seed || 0), 1024, 256, (c, w, h) => {
      const r = U.rng(5 + (o.seed || 0));
      for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rx = 60 + r() * 160, ry = 14 + r() * 36; const gg = c.createRadialGradient(x, y, 0, x, y, rx); gg.addColorStop(0, `rgba(20,8,40,${0.25 + r() * 0.3})`); gg.addColorStop(1, 'rgba(20,8,40,0)'); c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = gg; c.fillRect(x - rx, y - rx, rx * 2, rx * 2); c.restore(); if (x < rx) { c.save(); c.translate(x + w, y); c.scale(1, ry / rx); c.translate(-x - w, -y); c.fillStyle = gg; c.fillRect(x + w - rx, y - rx, rx * 2, rx * 2); c.restore(); } }
    });
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const sp = (12 + k * 14) * (o.speed || 1), sc = 2.2 + k * 0.7, wpx = 1024 * sc, x0 = -((t * sp + k * 300) % wpx);
      ctx.globalAlpha = 0.55 + k * 0.15;
      for (let x = x0; x < W; x += wpx) ctx.drawImage(tex, x, 40 + k * 150, wpx, 256 * sc * 0.8);
    }
    ctx.restore();
  };

  FX.ground = (ctx, t, o = {}) => {
    const y0 = o.y || 780, glow = o.glow === undefined ? 0.6 : o.glow, col = o.col || '#c038e8';
    // distant mesas
    ctx.fillStyle = o.far || '#3a2a4a';
    ctx.beginPath(); ctx.moveTo(0, y0);
    for (let x = 0; x <= W; x += 60) ctx.lineTo(x, y0 - 30 - Math.max(0, U.noise(x * 0.004, 3)) * 110 - Math.max(0, U.noise(x * 0.013, 8)) * 30);
    ctx.lineTo(W, y0); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, y0, 0, H); g.addColorStop(0, o.c1 || '#5a4660'); g.addColorStop(1, o.c2 || '#2a1c30');
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, H - y0);
    // perspective cracks
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const bx = U.hash(i * 3.7 + 1) * W * 1.4 - W * 0.2, depth = U.hash(i * 5.1 + 2), yy = y0 + 20 + depth * (H - y0 - 30), len = (120 + U.hash(i * 9.1) * 300) * (0.4 + depth), seg = 6;
      const pts = []; for (let k = 0; k <= seg; k++) pts.push([bx + (k / seg - 0.5) * len + U.noise(i * 7 + k * 1.3, 4) * 30, yy + U.noise(i * 3 + k * 0.9, 9) * 16 * (0.4 + depth)]);
      const fl = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7);
      ctx.globalAlpha = glow * 0.25 * fl; ctx.strokeStyle = col; ctx.lineWidth = 16 * (0.4 + depth); U.curve(ctx, pts); ctx.stroke();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = '#120818'; ctx.lineWidth = 5 * (0.4 + depth); U.curve(ctx, pts); ctx.stroke();
      ctx.globalAlpha = glow * fl; ctx.strokeStyle = '#f0b0ff'; ctx.lineWidth = 1.6 * (0.4 + depth); U.curve(ctx, pts); ctx.stroke();
    }
    ctx.restore();
  };

  /* jagged flame envelope around a figure (the classic power-up aura silhouette) */
  function auraShape(ctx, x, y, w, h, t, seed, spike) {
    const n = 46, cy = y - h * 0.5; ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU - Math.PI / 2, up = Math.max(0, -Math.sin(a)), side = Math.abs(Math.cos(a));
      const jag = U.noise(i * 0.83 + t * (2.2 + up * 2.6), seed) * 0.5 + 0.5, saw = (i % 2 ? 1 : 0.55);
      const r = 1 + spike * (up * (0.16 + 0.6 * jag * saw) + side * 0.1 * jag) + 0.05 * U.noise(i * 1.7 - t * 2, seed + 3);
      const px = x + Math.cos(a) * w * 0.5 * r * (1 - 0.3 * up), py = cy + Math.sin(a) * h * 0.56 * r;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  FX.aura = (ctx, x, y, w, h, t, o = {}) => {
    const pow = o.pow === undefined ? 1 : o.pow; if (pow <= 0.01) return;
    const col = o.col || '#b030f0', col2 = o.col2 || '#ff7af0', n = o.n || 22, sp = o.speed || 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // soft body glow
    const R = Math.max(w, h) * 0.8, gy = y - h * 0.5;
    const g = ctx.createRadialGradient(x, gy, 0, x, gy, R);
    g.addColorStop(0, U.rgba(col2, 0.26 * pow)); g.addColorStop(0.45, U.rgba(col, 0.13 * pow)); g.addColorStop(1, U.rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(x - R, gy - R, R * 2, R * 2);
    // layered jagged envelopes
    for (let k = 0; k < 3; k++) {
      const sc = 1 + k * 0.14 * Math.min(1.4, pow), a = (0.2 - k * 0.05) * Math.min(1.3, pow);
      const eg = ctx.createRadialGradient(x, gy + h * 0.1, h * 0.12, x, gy, h * 0.75 * sc);
      eg.addColorStop(0, U.rgba(col2, a * 0.25)); eg.addColorStop(0.65, U.rgba(k ? col : col2, a)); eg.addColorStop(1, U.rgba(col, a * 0.6));
      ctx.fillStyle = eg; auraShape(ctx, x, y + h * 0.02 * k, w * sc, h * (0.96 + k * 0.1), t * sp + k * 7.3, 11 + k * 5 + (o.seed || 0), 0.75 + 0.3 * pow); ctx.fill();
    }
    // rising flame licks
    for (let i = 0; i < n; i++) {
      const u = i / n, ph = (t * sp * (0.6 + U.hash(i * 3.3) * 0.7) + U.hash(i * 7.1)) % 1;
      const side = (u - 0.5) * 2, bx = x + side * w * 0.52 * (0.7 + 0.3 * U.hash(i * 2.9)), by = y - U.hash(i * 4.3) * h * 0.5 - ph * h * 0.25;
      const fh = h * (0.22 + 0.3 * U.hash(i * 1.9)) * (0.6 + 0.5 * pow), fw = w * (0.035 + 0.045 * U.hash(i * 6.7)) * (1 - ph * 0.6), sway = Math.sin(t * 6 * sp + i * 2.1) * fw * 0.8 + side * fh * 0.1;
      const a = Math.sin(ph * Math.PI) * (0.22 + 0.16 * U.hash(i)) * Math.min(1.3, pow);
      const lg = ctx.createLinearGradient(bx, by, bx + sway, by - fh);
      lg.addColorStop(0, U.rgba(col2, a)); lg.addColorStop(0.5, U.rgba(col, a * 0.8)); lg.addColorStop(1, U.rgba(col, 0));
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(bx - fw, by);
      ctx.bezierCurveTo(bx - fw * 1.1, by - fh * 0.45, bx + sway * 0.4 - fw * 0.3, by - fh * 0.7, bx + sway, by - fh);
      ctx.bezierCurveTo(bx + sway * 0.4 + fw * 0.5, by - fh * 0.65, bx + fw * 1.1, by - fh * 0.4, bx + fw, by);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };

  /* jagged bolt by midpoint displacement */
  function boltPts(x1, y1, x2, y2, seed, rough) {
    let pts = [[x1, y1], [x2, y2]]; const len = Math.hypot(x2 - x1, y2 - y1); let disp = len * rough;
    for (let it = 0; it < 5; it++) {
      const np = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1, d = (U.hash(seed * 13.7 + it * 91.3 + i * 7.77) - 0.5) * disp;
        np.push([(a[0] + b[0]) / 2 + nx / nl * d, (a[1] + b[1]) / 2 + ny / nl * d], b);
      }
      pts = np; disp *= 0.52;
    }
    return pts;
  }
  FX.bolt = (ctx, x1, y1, x2, y2, seed, o = {}) => {
    const pts = boltPts(x1, y1, x2, y2, seed, o.rough || 0.22), w = o.w || 4, col = o.col || '#d070ff', a = o.a === undefined ? 1 : o.a;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    U.poly(ctx, pts, false);
    ctx.globalAlpha = a * 0.18; ctx.strokeStyle = col; ctx.lineWidth = w * 7; ctx.stroke();
    ctx.globalAlpha = a * 0.5; ctx.lineWidth = w * 2.6; ctx.stroke();
    ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = w * 0.8; ctx.stroke();
    if (o.fork !== 0) {
      const nf = o.fork || 2;
      for (let k = 0; k < nf; k++) {
        const i = Math.floor(pts.length * (0.25 + 0.5 * U.hash(seed * 3.1 + k))), p = pts[i], ang = Math.atan2(y2 - y1, x2 - x1) + (U.hash(seed + k * 5.5) - 0.5) * 2.2, l = Math.hypot(x2 - x1, y2 - y1) * (0.18 + 0.2 * U.hash(seed * 7 + k));
        const fp = boltPts(p[0], p[1], p[0] + Math.cos(ang) * l, p[1] + Math.sin(ang) * l, seed * 2.3 + k, 0.25);
        U.poly(ctx, fp, false); ctx.globalAlpha = a * 0.35; ctx.strokeStyle = col; ctx.lineWidth = w * 1.6; ctx.stroke(); ctx.globalAlpha = a * 0.8; ctx.strokeStyle = '#fff'; ctx.lineWidth = w * 0.4; ctx.stroke();
      }
    }
    ctx.restore();
  };
  /* o.avoid: [x, y, r] or a list of them — a bolt whose straight run passes within r (+ jag margin) of the point is skipped */
  function hits(av, x1, y1, x2, y2) {
    const list = Array.isArray(av[0]) ? av : [av];
    for (const c of list) {
      const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((c[0] - x1) * dx + (c[1] - y1) * dy) / L2));
      if (Math.hypot(x1 + dx * u - c[0], y1 + dy * u - c[1]) < c[2] + Math.sqrt(L2) * 0.08) return true;
    }
    return false;
  }
  FX.storm = (ctx, cx, cy, r, t, o = {}) => {
    const n = o.n || 4, rate = o.rate || 9, col = o.col || '#d070ff', pow = o.pow === undefined ? 1 : o.pow;
    for (let i = 0; i < n; i++) {
      const tt = t * rate + i * 0.37, fr = Math.floor(tt), life = tt - fr, seed = fr * 17.3 + i * 101.7;
      if (U.hash(seed) > 0.62 * pow + 0.1) continue;
      const a1 = U.hash(seed + 1) * TAU, a2 = a1 + (U.hash(seed + 2) - 0.5) * 2.4, r1 = r * (o.inner === undefined ? 0.15 : o.inner) * (0.5 + U.hash(seed + 3)), r2 = r * (0.6 + 0.5 * U.hash(seed + 4));
      const x1 = cx + Math.cos(a1) * r1, y1 = cy + Math.sin(a1) * r1 * (o.sy || 1), x2 = cx + Math.cos(a2) * r2, y2 = cy + Math.sin(a2) * r2 * (o.sy || 1);
      if (o.avoid && hits(o.avoid, x1, y1, x2, y2)) continue;   // never crackle across a face
      FX.bolt(ctx, x1, y1, x2, y2, seed, { w: (o.w || 3) * (0.6 + U.hash(seed + 5)), col, a: (1 - life) * (o.a === undefined ? 1 : o.a), fork: o.fork === undefined ? 1 : o.fork });
    }
  };

  FX.orb = (ctx, x, y, r, t, o = {}) => {
    const col = o.col || '#b030f0', pow = o.pow === undefined ? 1 : o.pow; if (r <= 0) return;
    const pulse = 1 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23);
    FX.glow(ctx, x, y, r * 3.6 * pulse, col, 0.55 * pow);
    FX.glow(ctx, x, y, r * 1.9 * pulse, o.col2 || '#ff8af4', 0.7 * pow);
    ctx.save();
    const g = ctx.createRadialGradient(x - r * 0.15, y - r * 0.15, r * 0.05, x, y, r * pulse);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, '#ffd8ff'); g.addColorStop(0.62, o.col2 || '#e050f0'); g.addColorStop(1, U.rgba(col, 0.85));
    ctx.fillStyle = g; U.circ(ctx, x, y, r * pulse); ctx.fill();
    // swirling arcs inside
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const a0 = t * (1.5 + i * 0.6) + i * 1.3, rr = r * (0.45 + 0.1 * i);
      ctx.strokeStyle = `rgba(255,255,255,${0.35 - i * 0.04})`; ctx.lineWidth = r * 0.05;
      ctx.beginPath(); ctx.ellipse(x, y, rr, rr * (0.35 + 0.12 * i), a0 * 0.3 + i, a0, a0 + 2.2); ctx.stroke();
    }
    ctx.strokeStyle = U.rgba('#ffffff', 0.5); ctx.lineWidth = Math.max(1.5, r * 0.035); U.circ(ctx, x, y, r * pulse); ctx.stroke();
    ctx.restore();
    if (o.bolts !== 0) FX.storm(ctx, x, y, r * 2.4, t, { n: o.bolts || 3, rate: 12, col: '#e9a0ff', w: Math.max(1.2, r * 0.035), inner: 0.38, pow, fork: 1, avoid: o.avoid });
  };

  function rockPath(ctx, r, seed) {
    const n = 7; ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (0.7 + 0.45 * U.hash(seed * 3.3 + i * 1.7)); if (i) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); else ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); }
    ctx.closePath();
  }
  FX.rocks = (ctx, t, o = {}) => {
    const n = o.n || 12, ar = o.area || [0, 0, W, H], rise = o.rise === undefined ? 40 : o.rise, col = o.col || '#6a5460', seed = o.seed || 1;
    for (let i = 0; i < n; i++) {
      const sz = (10 + U.hash(i * 2.3 + seed) ** 2 * (o.size || 60)), sp = rise * (0.4 + U.hash(i * 5.9 + seed));
      const x = ar[0] + U.hash(i * 7.1 + seed) * ar[2] + Math.sin(t * 0.7 + i) * 14;
      let y = ar[1] + ar[3] - ((U.hash(i * 1.3 + seed) * ar[3] + t * sp) % ar[3]);
      const edge = Math.min(1, (y - ar[1]) / 80, (ar[1] + ar[3] - y) / 80);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (U.hash(i * 9.9 + seed) - 0.5) * 1.6 + i); ctx.globalAlpha *= U.clamp(edge) * (o.a === undefined ? 1 : o.a);
      rockPath(ctx, sz, i + seed); ctx.fillStyle = col; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(20,8,30,0.45)'; ctx.fillRect(-sz * 2, sz * 0.05, sz * 4, sz * 2); ctx.fillStyle = U.rgba(o.rim || '#e9a0ff', 0.35); ctx.fillRect(-sz * 2, -sz * 2, sz * 4, sz * 1.35); ctx.restore();
      ctx.strokeStyle = '#1a0e22'; ctx.lineWidth = Math.max(1.5, sz * 0.07); ctx.lineJoin = 'round'; rockPath(ctx, sz, i + seed); ctx.stroke();
      ctx.restore();
    }
  };
  FX.embers = (ctx, t, o = {}) => {
    const n = o.n || 60, ar = o.area || [0, 0, W, H], col = o.col || '#f0a0ff', sp = o.speed || 60, seed = o.seed || 1, dir = o.dir === undefined ? -1 : o.dir;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const life = ((t * (0.15 + U.hash(i * 3.1 + seed) * 0.25) * (sp / 60) + U.hash(i * 7.7 + seed)) % 1);
      const x = ar[0] + U.hash(i * 1.9 + seed) * ar[2] + Math.sin(t * 1.3 + i * 2.2) * 26, y = dir < 0 ? ar[1] + ar[3] * (1 - life) : ar[1] + ar[3] * life;
      const r = (1 + U.hash(i * 4.7 + seed) * 3.2) * (o.size || 1);
      ctx.globalAlpha = Math.sin(life * Math.PI) * (0.35 + 0.5 * U.hash(i * 8.3)) * (o.a === undefined ? 1 : o.a);
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };
  FX.speed = (ctx, cx, cy, t, o = {}) => {
    const n = o.n || 46, col = o.col || '#ffffff', inner = o.inner || 330, a = o.a === undefined ? 0.85 : o.a, fr = Math.floor(t * (o.rate || 14));
    ctx.save(); ctx.fillStyle = col; ctx.globalAlpha *= a;
    for (let i = 0; i < n; i++) {
      const ang = (i + U.hash(i * 3.3 + fr * 7.7)) / n * TAU, r0 = inner * (0.75 + 0.6 * U.hash(i * 9.1 + fr)), wd = 0.006 + 0.02 * U.hash(i * 1.7 + fr * 3.1), R = 2400;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * (o.sy || 0.8)); ctx.lineTo(cx + Math.cos(ang - wd) * R, cy + Math.sin(ang - wd) * R); ctx.lineTo(cx + Math.cos(ang + wd) * R, cy + Math.sin(ang + wd) * R); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };
  FX.streaks = (ctx, t, o = {}) => {
    const n = o.n || 40, col = o.col || '#ffffff', dir = o.dir || 1, sp = o.speed || 2600;
    ctx.save(); ctx.fillStyle = col; ctx.rotate(0);
    for (let i = 0; i < n; i++) {
      const y = U.hash(i * 3.7 + 1) * H, len = 200 + U.hash(i * 5.3) * 700, th = 1 + U.hash(i * 7.9) * 5;
      let x = ((U.hash(i * 1.1) * (W + len) + t * sp * (0.5 + U.hash(i * 2.9))) % (W + len * 2)) - len; if (dir < 0) x = W - x;
      ctx.globalAlpha = (o.a === undefined ? 0.5 : o.a) * (0.3 + 0.7 * U.hash(i * 6.1)); ctx.fillRect(x, y, len * dir, th);
    }
    ctx.restore();
  };

  FX.planet = (ctx, x, y, r, o = {}) => {
    const col = o.col || '#3a8ad6', col2 = o.col2 || '#2e6a3a', seed = o.seed || 1, crack = o.crack || 0, L = o.light || [-0.5, -0.5];
    if (o.atmo !== 0) FX.glow(ctx, x, y, r * 1.5, o.atmoCol || col, 0.35);
    const half = (sgn) => {
      ctx.save();
      const sep = crack > 0.5 ? (crack - 0.5) * 2 * r * 0.5 : 0;
      ctx.translate(x + sgn * sep * 0.8, y + sgn * sep * 0.25); ctx.rotate(sgn * sep * 0.0012);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
      if (crack > 0.5) { // keep only one side of a jagged split line
        ctx.beginPath(); ctx.moveTo(sgn * r * 1.2, -r * 1.2);
        for (let k = 0; k <= 8; k++) ctx.lineTo((U.hash(k * 3.3 + seed) - 0.5) * r * 0.22, -r * 1.1 + k / 8 * r * 2.2);
        ctx.lineTo(sgn * r * 1.2, r * 1.2); ctx.closePath(); ctx.clip();
      }
      ctx.fillStyle = col; ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = col2;
      for (let i = 0; i < 7; i++) { const a = U.hash(i * 3.1 + seed) * TAU, d = U.hash(i * 5.7 + seed) * r * 0.8, rr = r * (0.18 + 0.3 * U.hash(i * 7.3 + seed)); ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, rr, rr * 0.6, a, 0, TAU); ctx.fill(); }
      if (o.bands) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = -3; i <= 3; i++) ctx.fillRect(-r, i * r * 0.28 - r * 0.05, r * 2, r * 0.1); }
      const sh = ctx.createRadialGradient(L[0] * r, L[1] * r, r * 0.2, 0, 0, r * 1.25); sh.addColorStop(0, 'rgba(255,255,255,0.28)'); sh.addColorStop(0.45, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,10,0.8)');
      ctx.fillStyle = sh; ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
    };
    if (crack > 0.5) { FX.glow(ctx, x, y, r * (0.8 + crack), o.crackCol || '#ffb0ff', (crack - 0.5) * 2); half(-1); half(1); }
    else half(1);
    if (crack > 0 && crack <= 0.5) {
      const p = crack * 2; ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let k = 0; k <= 8 * p; k++) { const px = x + (U.hash(k * 3.3 + seed) - 0.5) * r * 0.22, py = y - r * 1.1 + k / 8 * r * 2.2; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.strokeStyle = U.rgba(o.crackCol || '#e070ff', 0.5); ctx.lineWidth = r * 0.09; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.025; ctx.stroke(); ctx.restore();
    }
    if (o.ring) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.ringRot === undefined ? -0.35 : o.ringRot); ctx.strokeStyle = U.rgba(o.ringCol || '#e8d8a0', 0.75); ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75, r * 0.38, 0, -0.15, Math.PI + 0.15); ctx.stroke(); ctx.restore(); }
  };

  FX.dustAway = (ctx, x, y, w, h, p, o = {}) => {
    if (p <= 0) return; const n = o.n || 140, col = o.col || '#d890ff', seed = o.seed || 1, dir = o.dir || [0.7, -0.7];
    ctx.save(); ctx.globalCompositeOperation = o.blend || 'lighter'; ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const u = U.hash(i * 3.3 + seed), v = U.hash(i * 7.1 + seed), born = (1 - v) * 0.6 + u * 0.15, life = U.clamp((p - born) / 0.45); if (life <= 0 || life >= 1) continue;
      const d = life * life * (200 + 400 * U.hash(i * 1.9 + seed)), px = x + u * w + dir[0] * d + Math.sin(i + life * 6) * 18, py = y + v * h + dir[1] * d;
      const s = (2 + U.hash(i * 5.5 + seed) * 6) * (1 - life * 0.6) * (o.size || 1);
      ctx.globalAlpha = (1 - life) * 0.9; ctx.fillRect(px - s / 2, py - s / 2, s, s);
    }
    ctx.restore();
  };

  FX.flash = (ctx, a, col = '#ffffff') => { if (a > 0.003) { ctx.save(); ctx.globalAlpha = U.clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
  FX.vignette = (ctx, a = 0.6, col = '#000000') => {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05); g.addColorStop(0, U.rgba(col, 0)); g.addColorStop(1, U.rgba(col, a));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };
  FX.letterbox = (ctx, a = 1) => { if (a <= 0) return; const h = 84 * U.clamp(a); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); };
  FX.shake = (t, amp = 10, seed = 0) => [U.noise(t * 31, seed + 1) * amp, U.noise(t * 37, seed + 2) * amp];
  FX.impact = (ctx, lt, o = {}) => {
    if (lt < 0 || lt > 0.34) return;
    if (lt < 0.07) FX.flash(ctx, 1, '#fff');
    else if (lt < 0.16) { ctx.save(); ctx.fillStyle = o.col || '#12041e'; ctx.fillRect(0, 0, W, H); FX.speed(ctx, o.x || W / 2, o.y || H / 2, lt * 40, { n: 70, col: '#fff', inner: o.inner || 120, a: 1 }); ctx.restore(); }
    else FX.flash(ctx, (0.34 - lt) / 0.18 * 0.7, o.flash || '#f0c8ff');
  };
  FX.rays = (ctx, x, y, t, o = {}) => {
    const n = o.n || 14, col = o.col || '#ffe9a0', a = o.a === undefined ? 0.25 : o.a, R = o.r || 1800;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(t * (o.spin === undefined ? 0.05 : o.spin));
    for (let i = 0; i < n; i++) {
      const ang = i / n * TAU, wd = (0.05 + 0.07 * U.hash(i * 3.3)) * (0.7 + 0.3 * Math.sin(t * 1.3 + i));
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, U.rgba(col, a)); g.addColorStop(1, U.rgba(col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang - wd) * R, Math.sin(ang - wd) * R); ctx.lineTo(Math.cos(ang + wd) * R, Math.sin(ang + wd) * R); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };
  FX.ring = (ctx, x, y, r, a, o = {}) => {
    if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.scale(1, o.sy || 1);
    ctx.strokeStyle = U.rgba(o.col || '#e9a0ff', a * 0.4); ctx.lineWidth = (o.w || 26); U.circ(ctx, 0, 0, r); ctx.stroke();
    ctx.strokeStyle = U.rgba('#ffffff', a); ctx.lineWidth = (o.w || 26) * 0.22; U.circ(ctx, 0, 0, r); ctx.stroke(); ctx.restore();
  };
  window.FX = FX;
})();
