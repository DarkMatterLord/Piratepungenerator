/* show.js — timeline engine. Global: Show
   A "shot" is a draw function active between two times (seconds of the song).
     Show.add(start, end, (ctx, lt, p, t) => {...}, {z, fi, fo})
       lt = seconds since the shot started, p = 0..1 progress, t = absolute song time
       z  = layer (higher draws later). fi / fo = optional auto fade in / out (seconds).
   The canvas is always 1920x1080 logical units. Rendering must be a pure function of t. */
(function () {
  const T = window.TIMING || { lines: [], env: [], envRate: 30, beats: [], dur: 391.2 };
  const byId = {};
  T.lines.forEach((l) => { byId[l.id] = l; });
  const Show = {
    W: 1920, H: 1080, dur: T.dur, shots: [], T,
    add(s, e, fn, o = {}) {
      if (!(e > s)) { console.warn('bad shot window', s, e); return; }
      Show.shots.push({ s, e, fn, z: o.z || 0, fi: o.fi || 0, fo: o.fo || 0, n: Show.shots.length });
      Show._sorted = false;
    },
    /* lyric line by id, e.g. Show.L('r1_03') → {id, round, kind, text, s, e, words:[{w,s,e}]} */
    L(id) { const l = byId[id]; if (!l) throw new Error('no lyric line ' + id); return l; },
    /* shorthand: start / end time of a line */
    s(id) { return Show.L(id).s; },
    e(id) { return Show.L(id).e; },
    /* vocal loudness 0..1 at time t (from the audio analysis) */
    env(t) {
      const x = t * T.envRate, i = Math.floor(x), a = T.env[i] || 0, b = T.env[i + 1] || 0;
      return (a + (b - a) * (x - i)) / 255;
    },
    /* the line being performed at t (or null) */
    lineAt(t) {
      const ls = T.lines; let lo = 0, hi = ls.length - 1, r = null;
      while (lo <= hi) { const m = (lo + hi) >> 1; if (ls[m].s <= t) { r = ls[m]; lo = m + 1; } else hi = m - 1; }
      return r && t <= r.e + 0.08 ? r : null;
    },
    /* mouth openness 0..1 for lip-sync: follows the vocal, closed between lines */
    mouth(t) {
      const l = Show.lineAt(t); if (!l) return 0;
      const e = Show.env(t), syll = 0.55 + 0.45 * Math.sin(t * 31);
      return U.clamp(e * 1.5 * syll + 0.08);
    },
    /* how many words of line `id` have started by time t (for word-by-word reveals) */
    sung(id, t) { const w = Show.L(id).words; let n = 0; while (n < w.length && w[n].s <= t) n++; return n; },
    /* beat info at t: {i: beat index, ph: 0..1 phase inside the beat, pulse: 1 on the beat decaying to 0} */
    beat(t) {
      const b = T.beats; if (!b.length) return { i: 0, ph: 0, pulse: 0 };
      let lo = 0, hi = b.length - 1, i = 0;
      while (lo <= hi) { const m = (lo + hi) >> 1; if (b[m] <= t) { i = m; lo = m + 1; } else hi = m - 1; }
      const a = b[i], n = b[i + 1] || a + 0.7, ph = U.clamp((t - a) / (n - a));
      return { i, ph, pulse: t < b[0] ? 0 : (1 - ph) ** 2.2 };
    },
    render(ctx, t) {
      if (!Show._sorted) { Show.shots.sort((a, b) => a.z - b.z || a.s - b.s || a.n - b.n); Show._sorted = true; }
      ctx.setTransform(Show.sx || 1, 0, 0, Show.sy || 1, 0, 0);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, Show.W, Show.H);
      for (const sh of Show.shots) {
        if (t < sh.s || t >= sh.e) continue;
        const lt = t - sh.s, d = sh.e - sh.s;
        let a = 1;
        if (sh.fi) a *= U.clamp(lt / sh.fi);
        if (sh.fo) a *= U.clamp((d - lt) / sh.fo);
        ctx.save(); ctx.globalAlpha = a;
        try { sh.fn(ctx, lt, lt / d, t); } catch (err) { if (!sh.err) { sh.err = 1; console.error('shot error @' + t.toFixed(2), err); } }
        ctx.restore();
      }
    },
  };
  window.Show = Show;
})();
