/* bkit.js — scene kit shared by the Beerus rounds (1 and 3). Global: B
   B.after(id)                 time the line after `id` starts (capped at id's end + 1.6s) → use as a shot's end
   B.shot(a, b, fn, o)         Show.add from the start of line a to B.after(b||a); o.pre / o.post extend it; fn(ctx, lt, p, t)
   B.cam(ctx, {x,y,z,r,shake,t}, fn)   draw fn through a camera centred on (x,y) with zoom z, roll r (rad), shake px
   B.hall(ctx, t, o)           Beerus's palace hall (columns, oculus window on space, braziers). o.px parallax, o.dim
   B.throne(ctx, x, y, s)      his throne (base centre at x,y); seat Beerus with pose 'sit' at (x, y) scale s*1.0
   B.waste(ctx, t, o)          stormy wasteland battlefield (sky, cracked glowing ground, rocks, lightning). o.y horizon, o.pow
   B.cosmos(ctx, t, o)         deep space with a few planets. o.hue, o.px, o.planets:false
   B.vision(ctx, {x,y,w,h,rot,t,pop,label}, draw)   floating newsprint "vision" panel (how the gods watch Earth); draw(ctx,w,h) in panel coords
   B.slam(ctx, text, x, y, size, lt, o)  impact typography (gold, slams in at lt=0). o.col 'gold'|'red'|'white', o.font, o.rot, o.hold
   B.hourglass(ctx, x, y, s, t) Whis's alarm-bomb hourglass;  B.crown(ctx,x,y,s,col);  B.pulse(t) beat pulse 0..1
   B.frame(a, b)               registers the cinematic letterbox + vignette for [a,b] (z=55; captions sit at z=60)
*/
(function () {
  const W = 1920, H = 1080, TAU = Math.PI * 2;
  const B = { W, H };
  const cache = {};
  const off = (key, w, h, draw) => { if (!cache[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); cache[key] = c; } return cache[key]; };
  const lines = Show.T.lines;
  B.after = (id) => { const i = lines.findIndex((l) => l.id === id); const L = lines[i], n = lines[i + 1]; return Math.min(n ? n.s : L.e + 1.6, L.e + 1.6); };
  B.shot = (a, b, fn, o = {}) => { if (typeof b === 'function') { o = fn || {}; fn = b; b = a; } Show.add(Show.s(a) - (o.pre || 0), B.after(b) + (o.post || 0), fn, o); };
  B.pulse = (t) => Show.beat(t).pulse;
  B.cam = (ctx, c, fn) => {
    ctx.save(); const sh = c.shake ? FX.shake(c.t || 0, c.shake, c.seed || 0) : [0, 0];
    ctx.translate(W / 2 + sh[0], H / 2 + sh[1]); if (c.r) ctx.rotate(c.r); ctx.scale(c.z || 1, c.z || 1); ctx.translate(-(c.x === undefined ? W / 2 : c.x), -(c.y === undefined ? H / 2 : c.y));
    fn(); ctx.restore();
  };

  /* ---------- palace hall ---------- */
  function column(c, x, w, h) {
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#1c1436'); g.addColorStop(0.35, '#4a3a86'); g.addColorStop(0.6, '#3a2c6e'); g.addColorStop(1, '#120c26');
    c.fillStyle = g; c.fillRect(x - w / 2, 0, w, h);
    c.fillStyle = 'rgba(10,6,24,0.35)'; for (let i = 1; i < 5; i++) c.fillRect(x - w / 2 + i * w / 5, 0, 3, h);
    const gold = (y, hh) => { const gg = c.createLinearGradient(0, y, 0, y + hh); gg.addColorStop(0, '#fff0a8'); gg.addColorStop(0.4, '#e8b83a'); gg.addColorStop(1, '#8a6212'); c.fillStyle = gg; c.fillRect(x - w / 2 - 14, y, w + 28, hh); };
    gold(130, 34); gold(176, 12); gold(h - 150, 40); gold(h - 196, 12);
    c.fillStyle = '#e8b83a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, 220 + i * 150); c.lineTo(x + 16, 250 + i * 150); c.lineTo(x, 280 + i * 150); c.lineTo(x - 16, 250 + i * 150); c.closePath(); c.fill(); }
  }
  B.hall = (ctx, t, o = {}) => {
    const px = o.px || 0;
    const bg = off('hall', 2240, 1080, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d0820'); g.addColorStop(0.6, '#24164a'); g.addColorStop(1, '#3a2466'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      // wall panels with gold inlay
      c.strokeStyle = 'rgba(232,184,58,0.35)'; c.lineWidth = 3;
      for (let i = 0; i < 9; i++) { const x = 60 + i * 260; c.strokeRect(x, 120, 200, 560); c.beginPath(); c.moveTo(x + 100, 150); c.lineTo(x + 170, 400); c.lineTo(x + 100, 650); c.lineTo(x + 30, 400); c.closePath(); c.stroke(); }
      // floor
      const fy = 760, fg = c.createLinearGradient(0, fy, 0, h); fg.addColorStop(0, '#2a1c52'); fg.addColorStop(1, '#0e0820'); c.fillStyle = fg; c.fillRect(0, fy, w, h - fy);
      c.strokeStyle = 'rgba(232,184,58,0.28)'; c.lineWidth = 2;
      for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(w / 2 + i * 60, fy); c.lineTo(w / 2 + i * 420, h); c.stroke(); }
      for (let k = 0; k < 7; k++) { const y = fy + (k / 7) ** 1.8 * (h - fy); c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.fillStyle = '#e8b83a'; c.fillRect(0, fy - 8, w, 8);
    });
    ctx.drawImage(bg, -160 - px * 0.25, 0);
    // oculus window onto space
    const ox = W / 2 - px * 0.25 + (o.winX || 0), oy = 330, or = 210;
    ctx.save(); U.circ(ctx, ox, oy, or); ctx.clip(); ctx.translate(ox - W / 2 * 0.5, oy - H / 2 * 0.5); ctx.scale(0.5, 0.5); FX.space(ctx, t, { hue: 'purple', seed: 2 }); FX.planet(ctx, W / 2 + 120, H / 2 - 60, 150, { col: '#d07ae0', col2: '#8a3ab0', ring: 1, atmo: 0 }); ctx.restore();
    ctx.lineWidth = 22; ctx.strokeStyle = '#8a6212'; U.circ(ctx, ox, oy, or); ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = '#f2cc5a'; U.circ(ctx, ox, oy, or + 2); ctx.stroke();
    FX.glow(ctx, ox, oy, 560, '#a040f0', 0.22);
    // foreground columns (parallax)
    const cols = off('cols', 2600, 1080, (c, w, h) => { [200, 760, 1840, 2400].forEach((x) => column(c, x, 150, h)); });
    ctx.drawImage(cols, -340 - px * 0.6, 0);
    // braziers
    [[520, 610], [1400, 610]].forEach(([bx, by], i) => {
      const x = bx - px * 0.45;
      ctx.fillStyle = '#8a6212'; ctx.fillRect(x - 6, by, 12, 160); ctx.beginPath(); ctx.moveTo(x - 46, by - 20); ctx.lineTo(x + 46, by - 20); ctx.lineTo(x + 26, by + 14); ctx.lineTo(x - 26, by + 14); ctx.closePath(); ctx.fillStyle = '#e8b83a'; ctx.fill();
      FX.aura(ctx, x, by - 16, 90, 150, t + i * 3, { pow: 0.9, n: 9, col: '#a030f0', col2: '#ff9af4' }); FX.glow(ctx, x, by - 60, 240, '#c050ff', 0.25 + 0.08 * Math.sin(t * 7 + i));
    });
    if (o.dim) { ctx.fillStyle = `rgba(6,2,16,${o.dim})`; ctx.fillRect(0, 0, W, H); }
  };
  B.throne = (ctx, x, y, s = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    const gold = '#e8b83a', dk = '#24143a';
    // dais
    for (let i = 0; i < 3; i++) { const w = 520 - i * 90, yy = 40 - i * 36; ctx.fillStyle = ['#3a2c6e', '#4a3a86', '#5a489a'][i]; ctx.strokeStyle = dk; ctx.lineWidth = 4; U.rrect(ctx, -w / 2, yy - 36, w, 40, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = gold; ctx.fillRect(-w / 2 + 8, yy - 36, w - 16, 6); }
    // tall back with cat-ear finials
    ctx.beginPath(); ctx.moveTo(-170, -70); ctx.lineTo(-180, -700); ctx.lineTo(-150, -900); ctx.lineTo(-96, -730); ctx.quadraticCurveTo(0, -800, 96, -730); ctx.lineTo(150, -900); ctx.lineTo(180, -700); ctx.lineTo(170, -70); ctx.closePath();
    const g = ctx.createLinearGradient(0, -900, 0, -70); g.addColorStop(0, '#7a2bd6'); g.addColorStop(1, '#2a1650'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = dk; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-146, -90); ctx.lineTo(-154, -690); ctx.lineTo(-146, -820); ctx.lineTo(-104, -700); ctx.quadraticCurveTo(0, -770, 104, -700); ctx.lineTo(146, -820); ctx.lineTo(154, -690); ctx.lineTo(146, -90); ctx.stroke();
    U.poly(ctx, [[0, -700], [34, -640], [0, -580], [-34, -640]]); U.fs(ctx, '#f08020', dk, 4);
    // seat + armrests
    U.rrect(ctx, -200, -330, 400, 70, 18); U.fs(ctx, '#6a2ab8', dk, 5); U.rrect(ctx, -210, -270, 420, 240, 14); U.fs(ctx, '#3a2466', dk, 5);
    for (const sg of [-1, 1]) { U.rrect(ctx, sg * 230 - 44, -380, 88, 350, 20); U.fs(ctx, '#4a2f86', dk, 5); U.rrect(ctx, sg * 230 - 54, -404, 108, 42, 18); U.fs(ctx, gold, dk, 5); }   // armrests at a seated elbow's height
    ctx.restore();
  };
  B.waste = (ctx, t, o = {}) => {
    const y = o.y || 800, pow = o.pow === undefined ? 1 : o.pow;
    FX.sky(ctx, t, { y, c1: '#1a0a36', c2: '#5a2a92', c3: '#c070c8', speed: 1.4 });
    FX.glow(ctx, W / 2, y - 20, 900, '#e070ff', 0.28);
    FX.storm(ctx, W * 0.5 + Math.sin(t * 0.3) * 500, 120, 520, t, { n: 2, rate: 3.2, pow: 0.6 * pow, w: 4, inner: 0.1, sy: 0.6 });
    FX.ground(ctx, t, { y, glow: 0.5 + 0.4 * pow });
    FX.rocks(ctx, t, { n: o.rocks === undefined ? 10 : o.rocks, area: [0, 80, W, y - 60], rise: 26 * pow + 6, size: 56 });
  };
  B.cosmos = (ctx, t, o = {}) => {
    const px = o.px || 0;
    FX.space(ctx, t, { hue: o.hue, px, py: o.py, seed: o.seed, dim: o.dim, zoom: o.zoom, streak: o.streak });
    if (o.planets !== false) {
      FX.planet(ctx, 330 - px * 0.5, 250, 86, { col: '#d0a04a', col2: '#a8642a', ring: 1, seed: 3 });
      FX.planet(ctx, 1640 - px * 0.7, 800, 150, { col: '#3a8ad6', col2: '#2e8a4a', seed: 5 });
      FX.planet(ctx, 1500 - px * 0.35, 190, 40, { col: '#c84a6a', col2: '#8a2a4a', seed: 9 });
    }
  };

  /* ---------- the "vision": a newspaper comic panel floating in the cosmos ---------- */
  B.vision = (ctx, o, draw) => {
    const pop = U.ease.outBack(U.clamp(o.pop === undefined ? 1 : o.pop)); if (pop <= 0.01) return;
    const t = o.t || 0, w = o.w, h = o.h, bob = Math.sin(t * 1.3 + (o.seed || 0)) * 8;
    ctx.save(); ctx.translate(o.x, o.y + bob); ctx.rotate((o.rot || 0) + Math.sin(t * 0.9 + (o.seed || 0)) * 0.008); ctx.scale(pop, pop);
    FX.glow(ctx, 0, 0, Math.max(w, h) * 0.95, o.glow || '#b060ff', 0.55);
    // gold filigree frame
    ctx.lineJoin = 'miter'; ctx.strokeStyle = '#8a6212'; ctx.lineWidth = 22; ctx.strokeRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
    ctx.strokeStyle = '#f2cc5a'; ctx.lineWidth = 10; ctx.strokeRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { U.poly(ctx, [[sx * (w / 2 + 8), sy * (h / 2 + 8) - 20], [sx * (w / 2 + 8) + 20, sy * (h / 2 + 8)], [sx * (w / 2 + 8), sy * (h / 2 + 8) + 20], [sx * (w / 2 + 8) - 20, sy * (h / 2 + 8)]]); U.fs(ctx, '#f08020', '#5a3c08', 3); }
    // newsprint panel
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = o.bg || '#f3e9c9'; ctx.fillRect(0, 0, w, h);
    try { draw(ctx, w, h); } catch (e) { if (!B._verr) { B._verr = 1; console.error('vision draw', e); } }
    ctx.restore();
    ctx.strokeStyle = '#0c0812'; ctx.lineWidth = 7; ctx.strokeRect(-w / 2, -h / 2, w, h);
    if (o.label) {
      U.font(ctx, 26, 'Anton', 400); const tw = ctx.measureText(o.label).width + 58;
      U.rrect(ctx, -w / 2 + 14, -h / 2 - 54, tw, 40, 8); U.fs(ctx, '#12081e', '#f2cc5a', 3);
      ctx.fillStyle = (t * 2) % 1 < 0.6 ? '#ff3040' : '#701018'; U.circ(ctx, -w / 2 + 36, -h / 2 - 34, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(o.label, -w / 2 + 52, -h / 2 - 32);
    }
    ctx.restore();
  };

  B.slam = (ctx, text, x, y, size, lt, o = {}) => {
    if (lt < 0) return; const hold = o.hold || 1.2, out = U.clamp((lt - hold) / 0.2); if (out >= 1) return;
    const k = U.ease.outBack(U.clamp(lt / 0.16)), sc = U.lerp(2.4, 1, k) * (1 + out * 0.15);
    const cols = { gold: ['#fff8d0', '#f6cc55', '#a86a10'], red: ['#fff0d0', '#ff7a4a', '#c0181e'], white: ['#ffffff', '#f0e8ff', '#a898d8'], purple: ['#ffe8ff', '#e070ff', '#7a20c0'] }[o.col || 'gold'];
    ctx.save(); const sh = lt < 0.3 ? FX.shake(lt, (0.3 - lt) * 60, 5) : [0, 0];
    ctx.translate(x + sh[0], y + sh[1]); ctx.rotate(o.rot || 0); ctx.scale(sc, sc); ctx.globalAlpha *= U.clamp(lt / 0.06) * (1 - out);
    U.font(ctx, size, o.font || 'Cinzel Decorative', 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = U.rgba('#a030f0', 0.35); ctx.lineWidth = size * 0.36; ctx.strokeText(text, 0, 0);
    ctx.strokeStyle = '#12061f'; ctx.lineWidth = size * 0.17; ctx.strokeText(text, 0, 0);
    const g = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5); g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]); ctx.fillStyle = g; ctx.fillText(text, 0, 0);
    const fl = Math.max(0, 1 - lt / 0.25); if (fl > 0) { ctx.globalAlpha *= fl; ctx.fillStyle = '#fff'; ctx.fillText(text, 0, 0); }
    ctx.restore();
  };
  B.hourglass = (ctx, x, y, s, t) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2 + x) * 0.1); ctx.lineJoin = 'round';
    FX.glow(ctx, 0, 0, 90, '#c060ff', 0.35);
    ctx.beginPath(); ctx.moveTo(-26, -44); ctx.lineTo(26, -44); ctx.quadraticCurveTo(24, -8, 4, 0); ctx.quadraticCurveTo(24, 8, 26, 44); ctx.lineTo(-26, 44); ctx.quadraticCurveTo(-24, 8, -4, 0); ctx.quadraticCurveTo(-24, -8, -26, -44); ctx.closePath(); U.fs(ctx, 'rgba(200,170,255,0.5)', '#24143a', 4);
    const k = (t * 0.25 + x * 0.01) % 1; ctx.fillStyle = '#b040f0'; ctx.beginPath(); ctx.moveTo(-20 * (1 - k), -40 + 34 * k); ctx.lineTo(20 * (1 - k), -40 + 34 * k); ctx.lineTo(2, -2); ctx.lineTo(-2, -2); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-22, 42); ctx.lineTo(22, 42); ctx.lineTo(0, 42 - 30 * k); ctx.closePath(); ctx.fill();
    U.rrect(ctx, -34, -54, 68, 12, 5); U.fs(ctx, '#e8b83a', '#24143a', 4); U.rrect(ctx, -34, 42, 68, 12, 5); U.fs(ctx, '#e8b83a', '#24143a', 4);
    ctx.restore();
  };
  B.crown = (ctx, x, y, s, col = '#e8b83a') => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-48, -44); ctx.lineTo(-22, -22); ctx.lineTo(0, -56); ctx.lineTo(22, -22); ctx.lineTo(48, -44); ctx.lineTo(40, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); };
  B.frame = (a, b) => Show.add(a, b, (ctx, lt, p, t) => { FX.vignette(ctx, 0.55, '#05010c'); FX.letterbox(ctx, U.clamp(lt / 0.6) * U.clamp((b - t) / 0.3)); }, { z: 55 });
  window.B = B;
})();
