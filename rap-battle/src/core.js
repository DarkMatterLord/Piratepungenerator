// ===== core: svg helpers, easing, tweens, camera, particles, text =====
const NS = 'http://www.w3.org/2000/svg';
const W = 1600, H = 900;
const $id = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const ease = {
  lin: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  io: (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2),
  back: (t) => { const c = 1.7; return 1 + (c + 1) * ((t - 1) ** 3) + c * ((t - 1) ** 2); },
  pop: (t) => { const c = 2.6; return 1 + (c + 1) * ((t - 1) ** 3) + c * ((t - 1) ** 2); },
  expo: (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
};

let _uid = 0;
const uid = (p = 'u') => p + (++_uid).toString(36);

// seeded random
function rng(seed) {
  let s = (seed | 0) % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const R = rng(7);
const rand = (a = 0, b = 1) => a + (b - a) * Math.random();

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function grp(parent, attrs) { return el('g', attrs, parent); }
// append an SVG markup string inside a fresh <g>
function svgg(parent, markup, attrs) {
  const g = grp(parent, attrs);
  g.innerHTML = markup;
  return g;
}
function setT(node, x, y, s = 1, r = 0, sy) {
  node.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(4)},${(sy == null ? s : sy).toFixed(4)})`);
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---- tweens (advance only while playing) ----
const Tweens = {
  list: [],
  add(dur, fn, opts = {}) {
    const tw = { t: -(opts.delay || 0), dur: Math.max(0.0001, dur), fn, ease: opts.ease || ease.io, done: opts.done, tag: opts.tag || 'scene' };
    this.list.push(tw);
    if (tw.t >= 0) fn(tw.ease(0), 0);
    return tw;
  },
  // tweens created inside callbacks land in the fresh list and run from the next frame
  update(dt) {
    const cur = this.list; this.list = [];
    const keep = [];
    for (const tw of cur) {
      if (tw.dead) continue;
      tw.t += dt;
      if (tw.t < 0) { keep.push(tw); continue; }
      const p = clamp(tw.t / tw.dur, 0, 1);
      try { tw.fn(tw.ease(p), p); } catch (e) { console.error(e); }
      if (p < 1) keep.push(tw); else if (tw.done) { try { tw.done(); } catch (e) { console.error(e); } }
    }
    this.list = keep.concat(this.list);
  },
  clear(tag) { this.list = tag ? this.list.filter((t) => t.tag !== tag) : []; },
};
// delayed call on the scene clock
function later(sec, fn, tag) { return Tweens.add(0.0001, () => {}, { delay: sec, done: fn, tag }); }

// ---- camera ----
const Cam = {
  x: 800, y: 450, z: 1, r: 0, shake: 0, shakeT: 0, drift: 0, t: 0,
  node: null,
  ox: 0, oy: 0,
  set(x, y, z, r = 0) { this.x = x; this.y = y; this.z = z; this.r = r; },
  to(x, y, z, dur = 0.8, e = ease.io, r = 0) {
    const a = { x: this.x, y: this.y, z: this.z, r: this.r };
    if (this._tw) this._tw.dead = true;
    if (dur <= 0) { this.set(x, y, z, r); return; }
    const tok = { dead: false };
    const tw = Tweens.add(dur, (p) => {
      if (tok.dead) return;
      this.x = lerp(a.x, x, p); this.y = lerp(a.y, y, p); this.z = a.z * ((z / a.z) ** p); this.r = lerp(a.r, r, p);
    }, { ease: e, tag: 'cam' });
    tw.tok = tok; this._tw = tok;
  },
  kick(amount, dur = 0.5) { this.shake = Math.max(this.shake, amount); this.shakeDur = dur; },
  update(dt) {
    this.t += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * (this.shakeDecay || 22));
    const sx = this.shake ? (Math.random() * 2 - 1) * this.shake : 0;
    const sy = this.shake ? (Math.random() * 2 - 1) * this.shake : 0;
    const dx = this.drift * Math.sin(this.t * 0.37) * 6, dy = this.drift * Math.sin(this.t * 0.29 + 1) * 4;
    this.ox = sx + dx; this.oy = sy + dy;
    if (this.node) this.node.setAttribute('transform',
      `translate(${(800 + this.ox).toFixed(2)},${(450 + this.oy).toFixed(2)}) rotate(${this.r.toFixed(3)}) scale(${this.z.toFixed(4)}) translate(${(-this.x).toFixed(2)},${(-this.y).toFixed(2)})`);
  },
  // apply same transform to a canvas 2d context (stage pixels = 1600x900 * k)
  apply(ctx, k) {
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.translate(800 + this.ox, 450 + this.oy);
    ctx.rotate(this.r * Math.PI / 180);
    ctx.scale(this.z, this.z);
    ctx.translate(-this.x, -this.y);
  },
};

// ---- particles on the fx canvas (world coordinates) ----
const FX = {
  cv: null, ctx: null, k: 1, parts: [], bolts: [], emitters: [], screen: [],
  init(cv) { this.cv = cv; this.ctx = cv.getContext('2d'); this.resize(); },
  resize() {
    const r = this.cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cv.width = Math.max(2, Math.round(r.width * dpr));
    this.cv.height = Math.max(2, Math.round(r.height * dpr));
    this.k = this.cv.width / W;
  },
  clear() { this.parts = []; this.bolts = []; this.emitters = []; this.screen = []; },
  add(p) { // {x,y,vx,vy,life,size,color,g,drag,shape,grow,glow,screen}
    p.age = 0; p.life = p.life || 1; p.drag = p.drag ?? 0.98; p.g = p.g || 0; p.grow = p.grow || 0; p.rot = p.rot || 0; p.vr = p.vr || 0;
    (p.screen ? this.screen : this.parts).push(p);
    if (this.parts.length > 900) this.parts.splice(0, this.parts.length - 900);
  },
  burst(x, y, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (o.dir ?? rand(0, TAU)) + (o.spread != null ? rand(-o.spread, o.spread) : 0);
      const sp = rand(o.min ?? 80, o.max ?? 420);
      this.add({ x: x + rand(-(o.jx || 0), o.jx || 0), y: y + rand(-(o.jy || 0), o.jy || 0), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(o.lmin ?? 0.5, o.lmax ?? 1.3), size: rand(o.smin ?? 2, o.smax ?? 6), color: o.colors ? o.colors[(Math.random() * o.colors.length) | 0] : (o.color || '#c98cff'),
        g: o.g ?? 0, drag: o.drag ?? 0.95, shape: o.shape, glow: o.glow ?? true, grow: o.grow || 0, screen: o.screen, vr: rand(-6, 6) });
    }
  },
  // lightning bolt from (x1,y1) to (x2,y2)
  bolt(x1, y1, x2, y2, o = {}) {
    const pts = [[x1, y1]]; const n = 14;
    for (let i = 1; i < n; i++) {
      const t = i / n; const off = (o.jag || 40) * (1 - Math.abs(t - 0.5));
      pts.push([lerp(x1, x2, t) + rand(-off, off), lerp(y1, y2, t) + rand(-off * 0.4, off * 0.4)]);
    }
    pts.push([x2, y2]);
    const branches = [];
    for (let b = 0; b < (o.branches ?? 3); b++) {
      const s = pts[2 + ((Math.random() * (n - 5)) | 0)]; const bp = [s];
      let [bx, by] = s; const ang = Math.atan2(y2 - y1, x2 - x1) + rand(-1, 1);
      for (let i = 0; i < 6; i++) { bx += Math.cos(ang) * rand(15, 40) + rand(-14, 14); by += Math.sin(ang) * rand(15, 40) + rand(-10, 10); bp.push([bx, by]); }
      branches.push(bp);
    }
    this.bolts.push({ pts, branches, age: 0, life: o.life || 0.32, color: o.color || '#d9a8ff', width: o.width || 3, screen: o.screen });
  },
  update(dt) {
    for (const em of this.emitters) if (!em.off) em.fn(dt, em);
    for (const list of [this.parts, this.screen]) {
      for (const p of list) {
        p.age += dt; p.vy += p.g * dt;
        const d = p.drag ** (dt * 60);
        p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.size = Math.max(0, p.size + p.grow * dt);
      }
    }
    this.parts = this.parts.filter((p) => p.age < p.life);
    this.screen = this.screen.filter((p) => p.age < p.life);
    for (const b of this.bolts) b.age += dt;
    this.bolts = this.bolts.filter((b) => b.age < b.life);
  },
  drawList(ctx, list) {
    for (const p of list) {
      const t = p.age / p.life; const a = (p.fade === 'in-out' ? Math.sin(Math.PI * t) : 1 - t) * (p.alpha ?? 1);
      if (a <= 0.01 || p.size <= 0.05) continue;
      ctx.globalAlpha = a;
      if (p.shape === 'flame') {
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gr.addColorStop(0, p.color); gr.addColorStop(1, 'rgba(120,40,220,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 0.62, p.size, 0, 0, TAU); ctx.fill();
      } else if (p.shape === 'shard') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.moveTo(-p.size, -p.size * 0.5); ctx.lineTo(p.size, -p.size * 0.2); ctx.lineTo(p.size * 0.2, p.size * 0.7); ctx.closePath(); ctx.fill(); ctx.restore();
      } else if (p.shape === 'ring') {
        ctx.strokeStyle = p.color; ctx.lineWidth = p.lw || 4; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.stroke();
      } else if (p.shape === 'star') {
        ctx.fillStyle = p.color; const s = p.size;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - s * 2); ctx.lineTo(p.x + s * 0.4, p.y - s * 0.4); ctx.lineTo(p.x + s * 2, p.y); ctx.lineTo(p.x + s * 0.4, p.y + s * 0.4);
        ctx.lineTo(p.x, p.y + s * 2); ctx.lineTo(p.x - s * 0.4, p.y + s * 0.4); ctx.lineTo(p.x - s * 2, p.y); ctx.lineTo(p.x - s * 0.4, p.y - s * 0.4); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
        if (p.glow) { ctx.globalAlpha = a * 0.25; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 2.6, 0, TAU); ctx.fill(); }
      }
    }
  },
  drawBolts(ctx, screen) {
    for (const b of this.bolts) {
      if (!!b.screen !== !!screen) continue;
      const a = 1 - b.age / b.life; const fl = Math.random() > 0.25 ? 1 : 0.35;
      const path = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) ctx.lineTo(p[0], p[1]); ctx.stroke(); };
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.globalAlpha = a * 0.25 * fl; ctx.strokeStyle = b.color; ctx.lineWidth = b.width * 6; path(b.pts);
      ctx.globalAlpha = a * 0.6 * fl; ctx.lineWidth = b.width * 2.2; path(b.pts); for (const br of b.branches) path(br);
      ctx.globalAlpha = a * fl; ctx.strokeStyle = '#fff'; ctx.lineWidth = b.width * 0.7; path(b.pts);
      ctx.lineWidth = b.width * 0.4; for (const br of b.branches) path(br);
    }
  },
  draw() {
    const ctx = this.ctx; if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    ctx.globalCompositeOperation = 'lighter';
    Cam.apply(ctx, this.k);
    this.drawList(ctx, this.parts);
    this.drawBolts(ctx, false);
    ctx.setTransform(this.k, 0, 0, this.k, 0, 0);
    this.drawList(ctx, this.screen);
    this.drawBolts(ctx, true);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  },
};

// ---- text measuring & wrapping ----
const Measure = {
  c: document.createElement('canvas').getContext('2d'),
  w(text, font) { this.c.font = font; return this.c.measureText(text).width; },
};
function wrapText(text, font, maxW) {
  const words = String(text).split(/\s+/).filter(Boolean); const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (Measure.w(t, font) > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
// balance wrapped lines so the last line is not a lonely word
function wrapBalanced(text, font, maxW) {
  let lines = wrapText(text, font, maxW);
  if (lines.length < 2) return lines;
  let lo = maxW * 0.5, hi = maxW;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2; const l = wrapText(text, font, mid);
    if (l.length > lines.length) lo = mid; else hi = mid;
  }
  return wrapText(text, font, hi);
}

// ---- smooth / tapered paths ----
function catmull(pts, seg = 8) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t;
      const f = (k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const fx1 = (n) => (Math.round(n * 10) / 10);
function taper(pts, w0, w1, seg = 6, wf) {
  const c = catmull(pts, seg); const L = [], Rr = []; const n = c.length - 1;
  for (let i = 0; i <= n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l; const t = i / n;
    const w = (wf ? wf(t) : lerp(w0, w1, t)) / 2;
    L.push([c[i][0] + nx * w, c[i][1] + ny * w]); Rr.push([c[i][0] - nx * w, c[i][1] - ny * w]);
  }
  const pt = (p) => fx1(p[0]) + ',' + fx1(p[1]);
  return 'M' + L.map(pt).join('L') + 'L' + Rr.reverse().map(pt).join('L') + 'Z';
}
function smoothPath(pts, seg = 6, close = false) {
  const c = catmull(close ? pts.concat([pts[0]]) : pts, seg);
  return 'M' + c.map((p) => fx1(p[0]) + ',' + fx1(p[1])).join('L') + (close ? 'Z' : '');
}

// estimate syllables (for default line timings)
function syllables(text) {
  let n = 0;
  for (let w of String(text).toLowerCase().split(/[^a-z']+/)) {
    w = w.replace(/'/g, ''); if (!w) continue;
    if (w.length <= 3) { n += 1; continue; }
    w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const m = w.match(/[aeiouy]{1,2}/g); n += m ? m.length : 1;
  }
  return n;
}
function fmtTime(s) { s = Math.max(0, s); const m = Math.floor(s / 60); const r = Math.floor(s % 60); return m + ':' + String(r).padStart(2, '0'); }
