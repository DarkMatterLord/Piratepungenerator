/* captions.js — kinetic lyric lines for the Beerus rounds. Global: Captions
   Captions.auto(round, o)  registers one caption shot per lyric line of that round (z=60), word-by-word reveal in gold serif caps.
     o.skip: {lineId: true} to leave a line to the scene (custom typography), o.y: baseline (default 968), o.big: {lineId: scale}
   Captions.draw(ctx, id, t, o)  draw one line now (o.y, o.size, o.col 'gold'|'white'|'red', o.alpha)
   Garfield rounds do NOT use this: their lyrics live in the comic bubbles. */
(function () {
  const W = 1920;
  const GRAD = { gold: ['#fff8d0', '#f6cc55', '#b97a14'], white: ['#ffffff', '#efe6ff', '#b9a6e6'], red: ['#fff0d0', '#ff8a5a', '#d6262e'] };
  function layout(ctx, words, size, maxW) {
    U.font(ctx, size, 'Cinzel', 900);
    const sp = size * 0.3, rows = [[]]; let x = 0;
    for (const w of words) {
      const ww = ctx.measureText(w.w.toUpperCase()).width;
      if (x > 0 && x + ww > maxW) { rows.push([]); x = 0; }
      rows[rows.length - 1].push({ w, x, ww }); x += ww + sp;
    }
    return rows.map((r) => ({ items: r, width: r.length ? r[r.length - 1].x + r[r.length - 1].ww : 0 }));
  }
  function draw(ctx, id, t, o = {}) {
    const L = Show.L(id), base = o.size || (L.kind === 's' ? 60 : 56);
    let size = base, rows = layout(ctx, L.words, size, o.maxW || 1640);
    if (rows.length > 2) { size = base * 0.86; rows = layout(ctx, L.words, size, o.maxW || 1640); }
    const lh = size * 1.18, y0 = (o.y || 968) - (rows.length - 1) * lh, col = GRAD[o.col || (L.kind === 's' ? 'white' : 'gold')];
    const alpha = o.alpha === undefined ? 1 : o.alpha; if (alpha <= 0) return;
    ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; U.font(ctx, size, 'Cinzel', 900);
    rows.forEach((row, ri) => {
      const xs = (W - row.width) / 2, y = y0 + ri * lh;
      for (const it of row.items) {
        const txt = it.w.w.toUpperCase(), age = t - it.w.s, on = age >= 0;
        const pop = on ? 1 + 0.07 * Math.max(0, 1 - age / 0.14) : 1, cx = xs + it.x + it.ww / 2;
        ctx.save(); ctx.translate(cx, y - size * 0.34); ctx.scale(pop, pop); ctx.translate(-it.ww / 2, size * 0.34);
        if (!on) { ctx.globalAlpha = alpha * 0.2; ctx.strokeStyle = '#0d0618'; ctx.lineWidth = size * 0.16; ctx.strokeText(txt, 0, 0); ctx.fillStyle = '#b9a6e6'; ctx.fillText(txt, 0, 0); }
        else {
          ctx.globalAlpha = alpha * 0.28; ctx.strokeStyle = '#a030f0'; ctx.lineWidth = size * 0.42; ctx.strokeText(txt, 0, 0);
          ctx.globalAlpha = alpha; ctx.strokeStyle = '#12061f'; ctx.lineWidth = size * 0.2; ctx.strokeText(txt, 0, 0);
          const g = ctx.createLinearGradient(0, -size * 0.8, 0, size * 0.1); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[2]);
          ctx.fillStyle = g; ctx.fillText(txt, 0, 0);
          const fl = Math.max(0, 1 - age / 0.22); if (fl > 0) { ctx.globalAlpha = alpha * fl * 0.9; ctx.fillStyle = '#ffffff'; ctx.fillText(txt, 0, 0); }
        }
        ctx.restore();
      }
    });
    ctx.restore();
  }
  function auto(round, o = {}) {
    const lines = Show.T.lines.filter((l) => l.round === round);
    lines.forEach((L, i) => {
      if (o.skip && o.skip[L.id]) return;
      const nx = lines[i + 1], end = Math.min(nx ? nx.s - 0.19 : L.e + 1.6, L.e + 1.6), s0 = L.s - 0.18;   // a line is gone before the next one fades in
      Show.add(s0, end, (ctx, lt, p, t) => {
        const a = U.clamp(lt / 0.12) * U.clamp((end - t) / 0.12);
        draw(ctx, L.id, t, { alpha: a, y: (o.y || 968) - (1 - U.ease.out(U.clamp(lt / 0.2))) * 14, size: o.big && o.big[L.id] ? 56 * o.big[L.id] : undefined });
      }, { z: 60 });
    });
  }
  window.Captions = { auto, draw };
})();
