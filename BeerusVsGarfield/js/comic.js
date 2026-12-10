/* comic.js — newspaper comic-strip presentation layer. Global: Comic   (needs util.js, show.js)
   Everything is a pure function of time and works under any ctx transform (no setTransform inside).

   Comic.L                      page layout of the strip row, in 1920x1080 page units: {x:60, y:226, w:1800, h:620, gap:22}
   Comic.BG                     flat panel colours: sky pink yellow green lilac peach mint night white grey orange blue red cream
   Comic.page(ctx, o)           full-frame aged newsprint + strip header. o: {title, sub, tag, foot, header:false to hide}
   Comic.panel(ctx, x, y, w, h, o, drawFn)
        clipped panel, flat background, hand-inked wobbly border. drawFn(ctx, w, h) draws in panel-local coords (0,0 = top-left).
        o: {bg (name or css colour), floor:{y:0..1 fraction of h, color}, dots:{color,size,alpha}, seed, pop:0..1 ink-in progress, lw, noBorder}
   Comic.dots(ctx, x, y, w, h, o)      Ben-Day dot fill. o: {color, size (cell px, default 12), alpha}
   Comic.bubble(ctx, o) → {x,y,w,h}    (box actually drawn, in the caller's coords)
        o.kind  'thought' (cloud + trailing bubbles; the cat) | 'speech' | 'caption' (yellow box) | 'shout' (spiky) | 'plain' (text only)
        o.text  string (drawn UPPERCASE)   o.x,o.y  anchor point   o.anchor 'tl' (default) 'tc' 'c' 'bl' 'bc' 'tr'
        o.w     max text width (default 440)     o.size  font px (default 36)
        o.tail  [x,y] point the tail aims at (omit for none)
        o.shown number of words visible (default all) — box is sized for the FULL text so nothing reflows
        o.popT  seconds since the newest word appeared (gives it a little pop)      o.fill / o.color  overrides
        o.grow  0..1 pop-in scale of the whole bubble (default 1)
   Comic.say(ctx, lineIds, t, o) → box or null
        puts one lyric line (id string) or several (array of ids) in a bubble with timed word-by-word reveal.
        Draws nothing before the first word minus o.lead (default 0.12s). o = bubble options (kind defaults to 'thought').
        o.text overrides the displayed words only if it has the same word count.
        o.from / o.to : show only that word range of the line(s) (0-based, `to` exclusive) — for splitting one lyric line over two panels.
   Comic.sfx(ctx, text, x, y, o)       Bangers sound effect. o: {size=90, rot=-0.08, fill='#ffd23f', stroke, at, t, hold}
        with o.at + o.t it pops in at time `at` (nothing before); o.hold = seconds to stay (default forever).
   Comic.strip(def)                    registers the Show shot(s) for one strip:
        def.s, def.e       song window of the strip
        def.panels         [{w:1 (relative width), bg, floor, dots, at (time it inks in; default def.s), draw(ctx, w, h, lt, t)}]
                           lt = seconds since that panel's `at`. Panel-local coords; panel height is Comic.L.h (620), widths follow from w
                           (three equal panels are 585 wide; use Comic.panelSize(def, i) → {w,h} if you need numbers).
        def.wide           [[t0,t1], ...] time ranges where the camera pulls back to show the whole strip
        def.open           'wide' to start on the whole strip (default: start framed on panel 0)
        def.enter/def.exit 'slide' (default; page scrolls up to the next strip) | 'cut'
        def.title, def.sub, def.tag, def.foot   header texts passed to Comic.page
        def.over(ctx, t)   optional overlay in PAGE coords drawn above all panels (things that break the borders)
        def.xf(ctx, t)     optional extra screen-space transform applied before the page is drawn (e.g. an entrance drop)
        def.z              Show layer (default 0)
        Camera: eases (0.44s, centred on each `at`) to frame the active panel at ~1.58x so 36px lettering reads at ~57px.
   Comic.panelRect(def, i) → {x,y,w,h} in page coords.     Comic.cam(def, t) → {cx, cy, k} (for overlays that must match the camera)
*/
(function () {
  const INK = '#1c130b', PAPER = '#f3ead2';
  const Comic = window.Comic = {};
  const L = Comic.L = { x: 60, y: 226, w: 1800, h: 620, gap: 22 };
  Comic.BG = { sky: '#bfe3f2', pink: '#f8c9d2', yellow: '#fbe58c', green: '#c3e6b6', lilac: '#d6cbf2', peach: '#fbd2aa', mint: '#bfeedd', night: '#2b3266', white: '#fffdf4', grey: '#dcdad2', orange: '#f9bb62', blue: '#93c5ee', red: '#f0907f', cream: '#f8eecf' };
  const scaleOf = (ctx) => { const m = ctx.getTransform(); return Math.hypot(m.a, m.b); };
  function inkStroke(ctx, lw) { const K = scaleOf(ctx); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.shadowColor = INK; ctx.shadowBlur = 0; ctx.shadowOffsetX = lw * 0.1 * K; ctx.shadowOffsetY = lw * 0.18 * K; ctx.stroke(); ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowOffsetX = ctx.shadowOffsetY = 0; }

  /* ---------- paper ---------- */
  let paper = null;
  function paperTex() {
    if (paper) return paper;
    const c = document.createElement('canvas'); c.width = 960; c.height = 540; const g = c.getContext('2d');
    g.fillStyle = PAPER; g.fillRect(0, 0, 960, 540);
    const rg = g.createLinearGradient(0, 0, 960, 0); rg.addColorStop(0, 'rgba(176,140,84,0.22)'); rg.addColorStop(0.2, 'rgba(255,250,235,0.2)'); rg.addColorStop(0.8, 'rgba(255,250,235,0.2)'); rg.addColorStop(1, 'rgba(176,140,84,0.22)'); g.fillStyle = rg; g.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 5200; i++) { const x = U.hash(i * 1.7) * 960, y = U.hash(i * 2.3 + 9) * 540, a = U.hash(i * 3.1 + 4); g.fillStyle = a > 0.5 ? `rgba(90,70,40,${0.03 + a * 0.05})` : `rgba(255,255,255,${0.05 + a * 0.1})`; g.fillRect(x, y, 1 + (a > 0.9 ? 1 : 0), 1); }
    g.strokeStyle = 'rgba(120,96,60,0.07)'; g.lineWidth = 0.6;
    for (let i = 0; i < 140; i++) { const x = U.hash(i * 5.1) * 960, y = U.hash(i * 7.7) * 540, a = U.hash(i * 1.3) * 6.3, l = 6 + U.hash(i * 9.1) * 16; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return (paper = c);
  }
  const dotPats = {};
  Comic.dots = function (ctx, x, y, w, h, o) {
    o = o || {}; const size = o.size || 12, color = o.color || '#000', key = color + size;
    if (!dotPats[key]) { const c = document.createElement('canvas'); c.width = c.height = size * 2; const g = c.getContext('2d'); g.fillStyle = color; [[size * 0.5, size * 0.5], [size * 1.5, size * 1.5]].forEach((p) => { g.beginPath(); g.arc(p[0], p[1], size * 0.3, 0, 7); g.fill(); }); dotPats[key] = ctx.createPattern(c, 'repeat'); }
    ctx.save(); ctx.globalAlpha *= o.alpha === undefined ? 0.25 : o.alpha; ctx.fillStyle = dotPats[key]; ctx.fillRect(x, y, w, h); ctx.restore();
  };
  function letter(ctx, text, x, y, px, fill, lw, fam, rot) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.font = `400 ${px}px "${fam || 'Bangers'}", Impact, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    ctx.fillStyle = INK; ctx.fillText(text, px * 0.05, px * 0.07); ctx.strokeStyle = INK; ctx.lineWidth = lw || px * 0.13; ctx.strokeText(text, px * 0.05, px * 0.07); ctx.strokeText(text, 0, 0); ctx.fillStyle = fill; ctx.fillText(text, 0, 0); const w = ctx.measureText(text).width; ctx.restore(); return w;
  }
  Comic.page = function (ctx, o) {
    o = o || {};
    ctx.drawImage(paperTex(), -480, -270, 2880, 1620);
    if (o.header === false) return;
    const title = o.title === undefined ? 'THE CAT vs. THE GOD' : o.title;
    const w = letter(ctx, title, 70, 168, 118, '#f7941d', 14, 'Bangers', -0.012);
    ctx.font = 'italic 700 30px "Comic Neue", sans-serif'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(o.sub === undefined ? 'a strip in four rounds' : o.sub, 96 + w, 160);
    if (o.tag) { ctx.font = '400 46px "Bangers", sans-serif'; const tw = ctx.measureText(o.tag).width; U.rrect(ctx, 1860 - tw - 44, 104, tw + 44, 66, 10); ctx.fillStyle = INK; ctx.fill(); ctx.fillStyle = PAPER; ctx.textAlign = 'left'; ctx.fillText(o.tag, 1860 - tw - 22, 154); }
    ctx.fillStyle = INK; ctx.fillRect(60, 196, 1800, 5); ctx.fillRect(60, 206, 1800, 1.5);
    ctx.font = '700 22px "Comic Neue", sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(28,19,11,.72)'; ctx.fillText(o.foot === undefined ? '12-10  ·  RAP BATTLE FEATURES' : o.foot, 1860, L.y + L.h + 34);
  };

  /* ---------- panel ---------- */
  function wobbleRect(ctx, w, h, seed, amp) {
    const j = (k) => (U.hash(seed * 7.3 + k) - 0.5) * 2 * amp;
    ctx.beginPath(); ctx.moveTo(j(1), j(2)); ctx.lineTo(w * 0.5 + j(3), j(4) * 0.6); ctx.lineTo(w + j(5), j(6)); ctx.lineTo(w + j(7) * 0.6, h * 0.5 + j(8)); ctx.lineTo(w + j(9), h + j(10)); ctx.lineTo(w * 0.5 + j(11), h + j(12) * 0.6); ctx.lineTo(j(13), h + j(14)); ctx.lineTo(j(15) * 0.6, h * 0.5 + j(16)); ctx.closePath();
  }
  Comic.panel = function (ctx, x, y, w, h, o, drawFn) {
    o = o || {}; const pop = o.pop === undefined ? 1 : U.clamp(o.pop), seed = o.seed || (x * 0.013 + y * 0.007 + w * 0.003);
    if (pop <= 0) return;
    ctx.save(); ctx.translate(x, y);
    if (pop < 1) { const k = 0.9 + 0.1 * U.ease.outBack(pop); ctx.translate(w / 2, h / 2); ctx.scale(k, k); ctx.rotate((1 - pop) * -0.02); ctx.translate(-w / 2, -h / 2); ctx.globalAlpha *= U.clamp(pop * 3); }
    ctx.save(); wobbleRect(ctx, w, h, seed, 2.2); ctx.clip();
    ctx.fillStyle = Comic.BG[o.bg] || o.bg || Comic.BG.sky; ctx.fillRect(-6, -6, w + 12, h + 12);
    if (o.dots) Comic.dots(ctx, -6, -6, w + 12, h + 12, o.dots);
    if (o.floor) { const fy = h * (o.floor.y === undefined ? 0.78 : o.floor.y); ctx.fillStyle = o.floor.color || '#d9b98a'; ctx.fillRect(-6, fy, w + 12, h - fy + 6); ctx.beginPath(); ctx.moveTo(-6, fy + (U.hash(seed + 3) - 0.5) * 3); ctx.lineTo(w + 6, fy + (U.hash(seed + 4) - 0.5) * 3); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); }
    if (drawFn) { ctx.save(); drawFn(ctx, w, h); ctx.restore(); }
    if (pop < 1) { ctx.fillStyle = `rgba(255,253,244,${(1 - pop) * 0.9})`; ctx.fillRect(-6, -6, w + 12, h + 12); }
    ctx.restore();
    if (!o.noBorder) { wobbleRect(ctx, w, h, seed, 2.2); inkStroke(ctx, o.lw || 8); }
    ctx.restore();
  };

  /* ---------- lettering + bubbles ---------- */
  const layCache = {};
  function layout(ctx, text, maxW, size) {
    const key = text + '|' + maxW + '|' + size; if (layCache[key]) return layCache[key];
    ctx.save(); ctx.font = `700 ${size}px "Comic Neue", "Comic Sans MS", sans-serif`;
    const sp = ctx.measureText(' ').width, words = text.split(/\s+/).filter(Boolean), lines = []; let cur = { words: [], w: 0 };
    words.forEach((s) => { const ww = ctx.measureText(s).width; if (cur.words.length && cur.w + sp + ww > maxW) { lines.push(cur); cur = { words: [], w: 0 }; } const x = cur.words.length ? cur.w + sp : 0; cur.words.push({ s, x, w: ww }); cur.w = x + ww; });
    if (cur.words.length) lines.push(cur);
    ctx.restore();
    const tw = Math.max(1, ...lines.map((l) => l.w)), lh = size * 1.12;
    return (layCache[key] = { lines, tw, lh, th: lines.length * lh, n: words.length });
  }
  function cloud(ctx, cx, cy, bw, bh, seed) {
    const rx = bw / 2, ry = bh / 2, per = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))), n = Math.max(8, Math.round(per / 70)), pts = [];
    for (let i = 0; i < n; i++) { const a = (i + 0.5 * U.hash(seed + i * 0.0)) / n * U.TAU, r = 30 + 12 * U.hash(seed * 3.3 + i * 1.7); pts.push([cx + Math.cos(a) * (rx - r * 0.45), cy + Math.sin(a) * (ry - r * 0.45), r]); }
    ctx.lineWidth = 11; ctx.strokeStyle = INK; pts.forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, U.TAU); ctx.stroke(); });
    ctx.fillStyle = '#fffdf6'; pts.forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, U.TAU); ctx.fill(); });
    ctx.beginPath(); ctx.ellipse(cx, cy, rx - 8, ry - 8, 0, 0, U.TAU); ctx.fill();
  }
  Comic.bubble = function (ctx, o) {
    const kind = o.kind || 'thought', size = o.size || 36, maxW = o.w || 440, text = String(o.text || '').toUpperCase();
    const lay = layout(ctx, text, maxW, size), padX = kind === 'caption' ? 18 : kind === 'plain' ? 0 : 34, padY = kind === 'caption' ? 12 : kind === 'plain' ? 0 : 26;
    const bw = lay.tw + padX * 2, bh = lay.th + padY * 2, an = o.anchor || 'tl';
    let bx = o.x || 0, by = o.y || 0;
    if (an[1] === 'c' || an === 'c') bx -= bw / 2; else if (an[1] === 'r') bx -= bw;
    if (an === 'c') by -= bh / 2; else if (an[0] === 'b') by -= bh;
    const cx = bx + bw / 2, cy = by + bh / 2, grow = o.grow === undefined ? 1 : U.clamp(o.grow), seed = (o.seed || 0) + text.length * 0.37 + maxW * 0.01;
    if (grow <= 0) return { x: bx, y: by, w: bw, h: bh };
    ctx.save();
    if (grow < 1) { const k = 0.6 + 0.4 * U.ease.outBack(grow); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); ctx.globalAlpha *= U.clamp(grow * 2.5); }
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const tail = o.tail;
    if (kind === 'thought') {
      /* the trail stops short of the thinker's head (o.tailStop px) so the last bubble never sits on an ear or an eye */
      if (tail) { const dx = tail[0] - cx, dy = tail[1] - cy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, edge = Math.min(Math.abs(bw / 2 / (ux || 1e-6)), Math.abs(bh / 2 / (uy || 1e-6))), gap = Math.max(0, d - edge - (o.tailStop === undefined ? 44 : o.tailStop));
        [[0.3, 17], [0.58, 12], [0.82, 8]].forEach((b) => { const px = cx + ux * (edge + gap * b[0]), py = cy + uy * (edge + gap * b[0]); if (gap < 30) return; ctx.beginPath(); ctx.arc(px, py, b[1], 0, U.TAU); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#fffdf6'; ctx.fill(); }); }
      cloud(ctx, cx, cy, bw + 30, bh + 26, seed);
    } else if (kind === 'speech') {
      U.rrect(ctx, bx, by, bw, bh, 30); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
      if (tail) { const dx = tail[0] - cx, dy = tail[1] - cy, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, bxp = U.clamp(cx + dx * 0.25, bx + 40, bx + bw - 40), byp = U.clamp(cy + dy * 0.25, by + 24, by + bh - 24);
        ctx.beginPath(); ctx.moveTo(bxp + nx * 20, byp + ny * 20); ctx.lineTo(tail[0], tail[1]); ctx.lineTo(bxp - nx * 20, byp - ny * 20); ctx.closePath(); ctx.lineWidth = 11; ctx.stroke(); ctx.fillStyle = o.fill || '#fffdf6'; ctx.fill(); }
      U.rrect(ctx, bx, by, bw, bh, 30); ctx.fillStyle = o.fill || '#fffdf6'; ctx.fill();
    } else if (kind === 'caption') {
      ctx.save(); ctx.translate(bx, by); wobbleRect(ctx, bw, bh, seed, 1.6); ctx.fillStyle = o.fill || '#ffe680'; ctx.fill(); ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    } else if (kind === 'shout') {
      const n = Math.max(12, Math.round((bw + bh) / 46)), rx = bw / 2 + 26, ry = bh / 2 + 22; ctx.beginPath();
      for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * U.TAU, sp = i % 2 ? 1.0 : 1.28 + 0.16 * U.hash(seed + i); let px = cx + Math.cos(a) * rx * sp, py = cy + Math.sin(a) * ry * sp; if (tail && i % 2 === 0) { const ta = Math.atan2(tail[1] - cy, tail[0] - cx); let da = Math.abs(((a - ta + Math.PI * 3) % U.TAU) - Math.PI); if (da < Math.PI / n) { px = tail[0]; py = tail[1]; } } i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.closePath(); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = o.fill || '#fffdf6'; ctx.fill();
    }
    // lettering
    ctx.font = `700 ${size}px "Comic Neue", "Comic Sans MS", sans-serif`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillStyle = o.color || INK;
    const shown = o.shown === undefined ? lay.n : o.shown; let k = 0;
    lay.lines.forEach((ln, li) => {
      const lx = kind === 'caption' ? bx + padX : cx - ln.w / 2, ly = by + padY + li * lay.lh + size * 0.86;
      ln.words.forEach((wd) => {
        if (k < shown) {
          if (k === shown - 1 && o.popT !== undefined && o.popT < 0.14) { const s = 1 + 0.1 * (1 - U.ease.out(o.popT / 0.14)); ctx.save(); ctx.translate(lx + wd.x, ly - size * 0.3); ctx.scale(s, s); ctx.fillText(wd.s, 0, size * 0.3); ctx.restore(); }
          else ctx.fillText(wd.s, lx + wd.x, ly);
        }
        k++;
      });
    });
    ctx.restore();
    return { x: bx, y: by, w: bw, h: bh };
  };
  Comic.say = function (ctx, ids, t, o) {
    o = Object.assign({ kind: 'thought' }, o || {});
    const lines = (Array.isArray(ids) ? ids : [ids]).map((id) => Show.L(id)), allW = [].concat(...lines.map((l) => l.words)), words = allW.slice(o.from || 0, o.to === undefined ? allW.length : o.to);
    if (!words.length) return null;
    const lead = o.lead === undefined ? 0.12 : o.lead, t0 = words[0].s;
    if (t < t0 - lead) return null;
    let shown = 0; while (shown < words.length && words[shown].s <= t) shown++;
    let text = words.map((w) => w.w).join(' ');
    if (o.text && o.text.split(/\s+/).filter(Boolean).length === words.length) text = o.text;
    o.text = text; o.shown = shown; o.popT = shown ? t - words[shown - 1].s : undefined;
    if (o.grow === undefined) o.grow = U.inv(t0 - lead, t0 - lead + 0.16, t);
    return Comic.bubble(ctx, o);
  };
  Comic.sfx = function (ctx, text, x, y, o) {
    o = o || {}; const size = o.size || 90; let k = 1;
    if (o.at !== undefined) { const lt = (o.t || 0) - o.at; if (lt < 0 || (o.hold && lt > o.hold)) return; k = U.ease.outBack(lt / 0.16); if (o.hold) k *= 1 - U.smooth(U.inv(o.hold - 0.12, o.hold, lt)); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot === undefined ? -0.08 : o.rot); ctx.scale(k, k);
    ctx.font = `400 ${size}px "Bangers", Impact, sans-serif`; const w = ctx.measureText(text).width;
    letter(ctx, text, -w / 2, size * 0.36, size, o.fill || '#ffd23f', size * 0.14, 'Bangers', 0);
    ctx.restore();
  };

  /* ---------- strip ---------- */
  function rects(def) { if (def._r) return def._r; const n = def.panels.length, tot = def.panels.reduce((a, p) => a + (p.w || 1), 0), avail = L.w - L.gap * (n - 1); let x = L.x; def._r = def.panels.map((p) => { const w = avail * (p.w || 1) / tot, r = { x, y: L.y, w, h: L.h }; x += w + L.gap; return r; }); return def._r; }
  Comic.panelRect = (def, i) => rects(def)[i];
  Comic.panelSize = (def, i) => { const r = rects(def)[i]; return { w: r.w, h: r.h }; };
  const WIDE = { cx: 960, cy: 540, k: 1 };
  function focus(def, i) { const r = rects(def)[i], k = Math.min(1000 / r.h, 1780 / r.w, 1.62); return k < 1.06 ? WIDE : { cx: r.x + r.w / 2, cy: r.y + r.h / 2 - 6, k }; }
  function events(def) {
    if (def._ev) return def._ev;
    const ev = [], at = (i) => (def.panels[i].at === undefined ? def.s : def.panels[i].at);
    const active = (t) => { let a = 0; def.panels.forEach((p, i) => { if (at(i) <= t + 1e-6) a = i; }); return a; };
    ev.push({ t: def.s - 10, cam: def.open === 'wide' ? WIDE : focus(def, 0) });
    def.panels.forEach((p, i) => { if (i > 0 || def.open === 'wide') ev.push({ t: at(i), cam: focus(def, i) }); });
    (def.wide || []).forEach((w) => { ev.push({ t: w[0], cam: WIDE }); if (w[1] < def.e - 0.05) ev.push({ t: w[1], cam: focus(def, active(w[1])) }); });
    ev.sort((a, b) => a.t - b.t);
    // a panel event that falls inside a wide range keeps the wide framing
    (def.wide || []).forEach((w) => ev.forEach((e) => { if (e.t > w[0] + 1e-6 && e.t < w[1] - 1e-6) e.cam = WIDE; }));
    return (def._ev = ev);
  }
  Comic.cam = function (def, t) {
    const ev = events(def), D = 0.44, lead = 0.2; let c = ev[0].cam;
    for (let i = 1; i < ev.length; i++) { const a = U.ease.inOut(U.inv(ev[i].t - lead, ev[i].t - lead + D, t)); if (a <= 0) break; const n = ev[i].cam; c = { cx: U.lerp(c.cx, n.cx, a), cy: U.lerp(c.cy, n.cy, a), k: U.lerp(c.k, n.k, a) }; }
    return c;
  };
  Comic.strip = function (def) {
    const TR = 0.4, enter = def.enter || 'slide', exit = def.exit || 'slide', R = rects(def);
    Show.add(def.s - (enter === 'slide' ? TR / 2 : 0), def.e + (exit === 'slide' ? TR / 2 : 0), (ctx, lt, p, t) => {
      let oy = 0;
      if (enter === 'slide') oy += (1 - U.ease.inOut(U.inv(def.s - TR / 2, def.s + TR / 2, t))) * 1080;
      if (exit === 'slide') oy -= U.ease.inOut(U.inv(def.e - TR / 2, def.e + TR / 2, t)) * 1080;
      const c = Comic.cam(def, t);
      ctx.translate(0, oy); if (oy > 0) { ctx.beginPath(); ctx.rect(-10, 0, 1940, 1100); ctx.clip(); } /* an entering page must not cover the leaving strip with its bleed */
      if (def.xf) def.xf(ctx, t);
      ctx.translate(960, 540); ctx.scale(c.k, c.k); ctx.translate(-c.cx, -c.cy);
      Comic.page(ctx, { title: def.title, sub: def.sub, tag: def.tag, foot: def.foot });
      def.panels.forEach((pn, i) => {
        const r = R[i], at = pn.at === undefined ? def.s : pn.at, pl = t - at;
        if (pl < -0.04) { ctx.save(); ctx.translate(r.x, r.y); wobbleRect(ctx, r.w, r.h, i + 1.5, 2.2); ctx.strokeStyle = 'rgba(120,170,220,.38)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.stroke(); ctx.restore(); return; }
        Comic.panel(ctx, r.x, r.y, r.w, r.h, { bg: pn.bg, floor: pn.floor, dots: pn.dots, seed: i + 1.5 + (def.seed || 0), pop: (i === 0 && enter === 'slide' && at <= def.s) ? 1 : U.inv(-0.04, 0.18, pl) }, (cx, w, h) => pn.draw && pn.draw(cx, w, h, pl, t));
      });
      if (def.over) def.over(ctx, t);
    }, { z: def.z || 0 });
  };
})();
