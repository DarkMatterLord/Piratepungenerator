/* scenes_r2.js — Round 2 (the cat's first verse, 94.0–174.0) as newspaper comic strips.
   Built on the Comic / GF toolkit plus a few props local to this file. The rival walks into the strip drawn in
   its flat, heavy-ink style (Beerus, and Champa for the brother jokes). One lyric line per panel,
   revealed word by word (Comic.say); all times come from the lyric timing data. */
(function () {
  if (!window.Comic || !window.GF || !window.Show) return;
  const S = Show.s, INK = '#1c130b', P = GF.prop, ink = GF.ink;
  const W = (id, i) => Show.L(id).words[i].s;
  const seg = (ctx, x1, y1, x2, y2, lw, col) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); GF.line(ctx, lw, col); };
  const put = (ctx, x, y, s, fn, flip) => { ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); fn(); ctx.restore(); };
  const text = (ctx, str, x, y, px, col, fam, rot, al) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.font = `${fam === 'Comic Neue' ? 700 : 400} ${px}px "${fam || 'Bangers'}", sans-serif`; ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col || INK; ctx.fillText(str, 0, 0); ctx.restore(); };
  /* lyric bubble centred at the top of a panel of width w */
  const say = (ctx, id, t, w, o) => Comic.say(ctx, id, t, Object.assign({ x: w / 2, y: 30, anchor: 'tc', w: Math.min(w - 125, 470) }, o || {}));
  const strip = (def) => Comic.strip(Object.assign({ title: 'GARFIELD vs. BEERUS', tag: 'ROUND 2', z: 10 }, def));
  const frame7 = (t) => Math.floor(t * 7);
  /* sleep Zs as GF.prop.zzz draws them, plus a cream outline so they still read over a dark night window */
  const nightZ = (ctx, a, s, t) => { const ph = (t * 0.7) % 1; ['Z', 'z', 'z'].forEach((c, i) => { if (ph * 3.6 < i) return; ctx.save(); ctx.translate(a.top[0] + (70 + i * 34) * s, a.top[1] + (10 - i * 40) * s); ctx.rotate(-0.15 + i * 0.1); ctx.font = `400 ${(62 - i * 12) * s}px "Bangers", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 9 * s; ctx.strokeStyle = '#fffdf6'; ctx.strokeText(c, 0, 0); ctx.fillStyle = INK; ctx.fillText(c, 0, 0); ctx.restore(); }); };
  const inBed = Object.assign({}, GF.POSES.sleep, { tail: 'none' });   // under the covers: no tail curling out below the bed
  /* strip boundary: the page slide is centred just after the next line's first word */
  const B = (id, d) => S(id) + (d === undefined ? 0.05 : d);

  /* ---------- local props ---------- */
  /* the rival, strip-style: comic-ink Beerus (Champa when o.fat). o.x,o.y = feet, o.s as for the lamp prop it replaced
     (s=1 → about 470 tall to the ear tips). o.fr faces him right; o.mood angry|fume|smug|shock|asleep; o.crown, o.webs, o.away. */
  function lamp(ctx, o) {
    if (o.literal || !window.Beerus) return lampProp(ctx, o);
    const t = o.t || 0, mood = o.mood || 'angry', s = o.s || 1, fr = !!o.fr;
    const wob = mood === 'fume' ? (Math.floor(t * 12) % 2 ? 3 : -3) : 0;
    if (o.fat) {
      const ex = o.tongue ? Object.assign({}, Beerus.EXPRS.smirk, { eye: 0.0, brow: -0.15, mouth: 'flat', smile: 0.2, asym: 0 }) : ({ angry: 'angry', fume: 'rage', smug: 'grin', shock: 'shock' }[mood] || 'grin');
      DB.champa(ctx, { x: o.x + wob, y: o.y, s: 0.62 * s, flip: fr, style: 'comic', expr: ex, t, tongueOut: !!o.tongue });   /* PBBBT: eyes squeezed shut, tongue out */
      return;
    }
    const M = { angry: ['cross', 'angry'], fume: [Object.assign({}, Beerus.POSES.power, { tailCurl: 0.7 }), 'rage'], smug: ['regal', 'smirk'], shock: ['shrug', 'shock'], asleep: ['regal', Object.assign({}, Beerus.EXPRS.sleepy, { eye: 0.04 })] }[mood] || ['stand', 'annoyed'];
    const sb = 0.47 * s, a = Beerus.draw(ctx, { x: o.x + wob, y: o.y, s: sb, flip: o.away ? !fr : fr, style: 'comic', pose: o.away ? 'cross' : (o.pose || M[0]), expr: o.away ? 'annoyed' : M[1], t, vein: mood === 'fume', blink: mood !== 'asleep' });
    const hx = a.head[0], hy = a.head[1];
    if (o.crown) { ctx.save(); ctx.translate(hx, hy - 150 * sb); ctx.scale(sb * 2.1, sb * 2.1); U.poly(ctx, [[-34, 0], [-40, -44], [-18, -22], [0, -52], [18, -22], [40, -44], [34, 0]]); ink(ctx, '#f4c531', 6); ctx.restore(); }
    /* fume: power pose with the tail curled in (the default curl left its tip poking out between his legs as a stub) */
    if (mood === 'fume') {   // steam puffing out beside his head (clusters, so they don't read as a stray thought-bubble trail)
      [-1, 1].forEach((d) => { const u = (t * 1.6 + (d > 0 ? 0.5 : 0)) % 1, px = hx + d * (150 + u * 60) * sb, py = hy - (40 + u * 170) * sb, r = (24 + u * 16) * sb;
        ctx.save(); ctx.globalAlpha *= 1 - u * 0.7; ctx.beginPath(); ctx.arc(px - r * 0.7, py + r * 0.2, r * 0.75, 0, U.TAU); ctx.arc(px + r * 0.7, py + r * 0.25, r * 0.7, 0, U.TAU); ctx.moveTo(px + r, py); ctx.arc(px, py - r * 0.3, r, 0, U.TAU); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ece8f2'; ctx.fill(); ctx.restore(); /* stroke then fill: one clean outline round the cluster */ });
    }
    if (mood === 'asleep') P.zzz(ctx, { x: hx + 150 * sb, y: hy - (o.zy || 380) * sb, t, s: s * 0.9 });   /* o.zy lowers the Zs where a wide bubble would hide them */
    return Object.assign({ sb }, a);
  }
  /* a literal purple floor lamp (kept as a prop). natural height 460 (fat: 400). */
  function lampProp(ctx, o) {
    const t = o.t || 0, fat = o.fat, mood = o.mood || 'angry', s = o.s || 1;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.flip ? -s : s, s);
    const top = fat ? -400 : -460, bot = fat ? -250 : -290, tw = fat ? 104 : 62, bw = fat ? 196 : 124, mid = (top + bot) / 2;
    U.ell(ctx, 0, -12, fat ? 100 : 80, 16); ink(ctx, '#c79a1e', 8);
    U.rrect(ctx, -9, bot - 6, 18, -bot - 4, 6); ink(ctx, '#e0b13a', 7);
    if (o.lit !== 0) { ctx.beginPath(); ctx.moveTo(-bw + 14, bot); ctx.lineTo(bw - 14, bot); ctx.lineTo(bw + 60, -20); ctx.lineTo(-bw - 60, -20); ctx.closePath(); ctx.fillStyle = 'rgba(255,236,140,.38)'; ctx.fill(); }
    const wob = mood === 'fume' ? (Math.floor(t * 12) % 2 ? 4 : -4) : 0; ctx.translate(wob, 0);
    U.poly(ctx, [[-tw, top], [tw, top], [bw, bot], [-bw, bot]]); ink(ctx, mood === 'fume' ? '#a24fb0' : '#8e5bc4', 9);
    seg(ctx, -tw - 5, top + 16, tw + 5, top + 16, 7, '#e9b949'); seg(ctx, -bw + 9, bot - 15, bw - 9, bot - 15, 7, '#e9b949');
    for (let x = -bw + 14; x <= bw - 10; x += 24) { U.circ(ctx, x, bot + 7, 8); ink(ctx, '#e9b949', 4); }
    seg(ctx, bw * 0.55, bot, bw * 0.55, bot + 54, 3); U.circ(ctx, bw * 0.55, bot + 60, 7); ink(ctx, '#e9b949', 4);
    if (o.crown) { U.poly(ctx, [[-34, top], [-40, top - 44], [-18, top - 22], [0, top - 52], [18, top - 22], [40, top - 44], [34, top]]); ink(ctx, '#f4c531', 6); }
    if (o.webs) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(bw - 12, bot); ctx.lineTo(10 + i * 6, bot + 40 + i * 34); ctx.stroke(); } for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.arc(bw - 12, bot, i * 36, Math.PI * 0.56, Math.PI * 0.86); ctx.stroke(); } }
    if (o.away) { seg(ctx, 0, top + 24, 0, bot - 22, 4, '#6b3fa0'); }
    else {
      const ex = (tw + bw) * 0.24, ey = mid - 4, shut = mood === 'asleep';
      [-1, 1].forEach((d) => {
        if (shut) { ctx.beginPath(); ctx.moveTo(d * ex - 18, ey); ctx.quadraticCurveTo(d * ex, ey + 14, d * ex + 18, ey); GF.line(ctx, 6); return; }
        U.ell(ctx, d * ex, ey, 19, mood === 'shock' ? 24 : 17); ink(ctx, '#fffdf6', 5);
        U.circ(ctx, d * ex + (mood === 'smug' ? 6 : 0) - d * 3, ey + (mood === 'shock' ? 0 : 3), mood === 'shock' ? 5 : 7); ctx.fillStyle = INK; ctx.fill();
        if (mood === 'angry' || mood === 'fume') seg(ctx, d * (ex + 26), ey - 30, d * (ex - 20), ey - 10, 9);
        if (mood === 'smug') seg(ctx, d * ex - 22, ey - 15, d * ex + 22, ey - 15, 8);
        if (mood === 'shock') seg(ctx, d * (ex - 18), ey - 38, d * (ex + 18), ey - 42, 6);
      });
      const my = ey + 44;
      if (mood === 'angry' || mood === 'fume') { ctx.beginPath(); ctx.moveTo(-26, my + 8); ctx.quadraticCurveTo(0, my - 12, 26, my + 8); GF.line(ctx, 7); }
      else if (mood === 'smug') { ctx.beginPath(); ctx.moveTo(-22, my - 2); ctx.quadraticCurveTo(4, my + 14, 28, my - 8); GF.line(ctx, 7); if (o.tongue) { ctx.beginPath(); ctx.moveTo(-6, my + 4); ctx.quadraticCurveTo(-4, my + 34, 10, my + 32); ctx.quadraticCurveTo(22, my + 28, 16, my + 2); ctx.closePath(); ink(ctx, '#f6a6b2', 5); } }
      else if (mood === 'shock') { U.ell(ctx, 0, my + 2, 11, 14); ink(ctx, '#3b1c4f', 6); }
      else { U.ell(ctx, 4, my, 8, 6); ink(ctx, '#3b1c4f', 5); }
    }
    if (mood === 'fume') { const f = Math.floor(t * 5) % 3; [-1, 0, 1].forEach((d, i) => { U.circ(ctx, d * 38, top - 26 - ((i + f) % 3) * 16, 13 + ((i + f) % 3) * 3); ink(ctx, '#fffdf6', 5); }); }
    ctx.restore();
    if (mood === 'asleep') P.zzz(ctx, { x: o.x + 70 * s, y: o.y + (top - 20) * s, t, s: s * 0.9 });
  }
  function note(ctx, x, y, s, rot) { put(ctx, x, y, s, () => { ctx.rotate(rot || 0); U.ell(ctx, 0, 0, 12, 9, -0.4); ctx.fillStyle = INK; ctx.fill(); seg(ctx, 10, -2, 10, -46, 4.5); ctx.beginPath(); ctx.moveTo(10, -46); ctx.quadraticCurveTo(32, -40, 28, -20); GF.line(ctx, 4.5); }); }
  function cup(ctx, x, y, s, rot) { put(ctx, x, y, s, () => { ctx.rotate(rot || 0); U.poly(ctx, [[-21, -48], [21, -48], [14, 0], [-14, 0]]); ink(ctx, '#e6f4fa', 5); U.ell(ctx, 0, -48, 21, 5); ink(ctx, '#fffdf6', 3.5); ctx.beginPath(); ctx.moveTo(-12, -30); ctx.quadraticCurveTo(0, -22, 12, -30); GF.line(ctx, 2.5, '#d9a441'); }); }
  function plate(ctx, x, y, s) { put(ctx, x, y, s, () => { U.ell(ctx, 0, 0, 62, 13); ink(ctx, '#fffdf6', 6); U.ell(ctx, 0, -1, 40, 7); GF.line(ctx, 2.5, '#b9b3a2'); }); }
  function sparkle(ctx, x, y, r, t, k) { const f = (frame7(t) + (k || 0)) % 3, q = r * (0.7 + 0.2 * f); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? q * 0.28 : q; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ink(ctx, '#fff7b8', 3.5); }
  function zap(ctx, pts) { U.poly(ctx, pts, false); ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.stroke(); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 8; ctx.stroke(); }
  function globe(ctx, x, y, s, t) { put(ctx, x, y, s, () => { const w = Math.floor(t * 10) % 2 ? 0.06 : -0.06; U.rrect(ctx, -34, -12, 68, 12, 5); ink(ctx, '#8a5a2b', 6); seg(ctx, 0, -12, 0, -30, 7); ctx.translate(0, -84); ctx.rotate(w); ctx.beginPath(); ctx.arc(0, 0, 66, -0.9, 2.3); GF.line(ctx, 6); U.circ(ctx, 0, 0, 54); ink(ctx, '#6db3e8', 7); ctx.save(); U.circ(ctx, 0, 0, 54); ctx.clip(); ctx.fillStyle = '#7cc47a'; U.ell(ctx, -22, -14, 24, 30, 0.4); ctx.fill(); U.ell(ctx, 26, 20, 22, 16, -0.3); ctx.fill(); ctx.restore(); U.poly(ctx, [[-6, -54], [6, -30], [-8, -14], [8, 6], [-4, 26], [6, 54]], false); GF.line(ctx, 4.5); }); }
  function planet(ctx, x, y, r, t) { const sh = Math.floor(t * 12) % 2 ? 3 : -3; ctx.save(); ctx.translate(x + sh, y); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.7, r * 0.42, -0.3, Math.PI * 0.95, Math.PI * 2.05); GF.line(ctx, 7, '#f2c078'); U.circ(ctx, 0, 0, r); ink(ctx, '#e98f5a', 8); ctx.save(); U.circ(ctx, 0, 0, r); ctx.clip(); ctx.fillStyle = '#c96a3c'; U.ell(ctx, -r * 0.3, -r * 0.3, r * 0.4, r * 0.2, 0.3); ctx.fill(); U.ell(ctx, r * 0.3, r * 0.4, r * 0.5, r * 0.18, 0.2); ctx.fill(); ctx.restore(); U.poly(ctx, [[-r * 0.1, -r], [r * 0.12, -r * 0.5], [-r * 0.18, -r * 0.1], [r * 0.14, r * 0.3], [-r * 0.06, r]], false); GF.line(ctx, 5); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.7, r * 0.42, -0.3, Math.PI * 0.05, Math.PI * 0.95); GF.line(ctx, 7, '#f2c078'); [[-1.5, -1.0], [1.4, -1.1], [1.6, 0.9], [-1.3, 1.1]].forEach((d, i) => { U.poly(ctx, [[d[0] * r, d[1] * r], [d[0] * r + 14, d[1] * r + 6], [d[0] * r + 4, d[1] * r + 16]]); ink(ctx, '#e98f5a', 4); }); ctx.restore(); }
  function trophy(ctx, x, y, s, lbl) { put(ctx, x, y, s, () => { U.rrect(ctx, -30, -18, 60, 18, 4); ink(ctx, '#6b4a2e', 6); U.rrect(ctx, -8, -44, 16, 28, 3); ink(ctx, '#f4c531', 5); [-1, 1].forEach((d) => { ctx.beginPath(); ctx.ellipse(d * 34, -84, 14, 18, 0, 0, U.TAU); GF.line(ctx, 6); }); ctx.beginPath(); ctx.moveTo(-34, -112); ctx.lineTo(34, -112); ctx.quadraticCurveTo(30, -52, 0, -44); ctx.quadraticCurveTo(-30, -52, -34, -112); ctx.closePath(); ink(ctx, '#f4c531', 7); if (lbl) text(ctx, lbl, 0, -84, 26, INK); }); }
  function starfield(ctx, w, h, seed) { ctx.fillStyle = '#fff3c4'; for (let i = 0; i < 26; i++) { U.circ(ctx, U.hash(seed + i * 1.3) * w, U.hash(seed + i * 2.9) * h, 2 + 3 * U.hash(seed + i * 4.1)); ctx.fill(); } }
  function haloClock(ctx, x, y, s, t) { const bob = Math.sin(frame7(t) * 0.9) * 6; P.clock(ctx, { x, y: y + bob, s, ring: 1, t }); ctx.save(); ctx.translate(x, y + bob - 172 * s); ctx.beginPath(); ctx.ellipse(0, 0, 46 * s, 12 * s, 0, 0, U.TAU); ctx.lineWidth = 12 * s; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6 * s; ctx.strokeStyle = '#ffe14a'; ctx.stroke(); ctx.restore(); [-1, 1].forEach((d) => { ctx.save(); ctx.translate(x + d * 64 * s, y + bob - 70 * s); ctx.scale(d * s, s); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -50, 70, -20); ctx.quadraticCurveTo(52, -14, 56, 2); ctx.quadraticCurveTo(38, 0, 36, 16); ctx.quadraticCurveTo(14, 16, 0, 0); ctx.closePath(); ink(ctx, '#fffdf6', 5); ctx.restore(); }); }
  function mortarboard(ctx, a, s) { put(ctx, a.head[0] + 6 * s, a.head[1] - 100 * s, s, () => { U.poly(ctx, [[-46, 4], [-40, 30], [44, 30], [48, 2]]); ink(ctx, '#2a2530', 6); U.poly(ctx, [[-96, -8], [0, -40], [100, -12], [2, 18]]); ink(ctx, '#2a2530', 7); seg(ctx, 2, -12, 78, 0, 4, '#f4c531'); seg(ctx, 78, 0, 80, 44, 4, '#f4c531'); U.rrect(ctx, 73, 40, 14, 22, 4); ink(ctx, '#f4c531', 4); }); }
  function chalkboard(ctx, x, y, w, h, t) { U.rrect(ctx, x, y, w, h, 8); ink(ctx, '#8a5a2b', 12); U.rrect(ctx, x + 14, y + 14, w - 28, h - 28, 4); ink(ctx, '#2f5d4a', 5); const cx = x + w / 2; text(ctx, 'SUCCESS =', cx, y + h * 0.24, 62, '#f4f1e6', 'Bangers', -0.02); text(ctx, 'NAPS + LASAGNA', cx, y + h * 0.48, 58, '#ffe98a', 'Bangers', 0.01); text(ctx, '+ WORK', cx, y + h * 0.74, 58, '#f4f1e6', 'Bangers', -0.01); seg(ctx, cx - 110, y + h * 0.66, cx + 112, y + h * 0.82, 10, '#ff6b4a'); seg(ctx, cx - 110, y + h * 0.82, cx + 112, y + h * 0.66, 10, '#ff6b4a'); U.rrect(ctx, x + 30, y + h - 12, 60, 14, 4); ink(ctx, '#f4f1e6', 4); }
  function doggyBag(ctx, x, y, s, t) { put(ctx, x, y, s, () => { starfieldBag(ctx, t); U.poly(ctx, [[-78, -150], [78, -150], [88, 0], [-88, 0]]); ink(ctx, '#d2a467', 8); seg(ctx, -78, -150, -40, -120, 4); seg(ctx, 78, -150, 40, -120, 4); U.rrect(ctx, -62, -96, 124, 62, 4); ink(ctx, '#fffdf6', 4); text(ctx, 'ONE UNIVERSE', 0, -76, 22, INK); text(ctx, '(LEFTOVERS)', 0, -52, 20, '#b5342b'); }); }
  function starfieldBag(ctx, t) { const f = frame7(t) % 2; [[-44, -176, 12], [8, -196, 16], [48, -172, 11]].forEach((p, i) => sparkle(ctx, p[0], p[1] - (i === f ? 6 : 0), p[2], t, i)); U.circ(ctx, -8, -160, 16); ink(ctx, '#6db3e8', 4); ctx.beginPath(); ctx.ellipse(-8, -160, 28, 7, -0.3, 0, U.TAU); GF.line(ctx, 3.5, '#f2c078'); }
  function crumbs(ctx, x, y, n, seed) { ctx.fillStyle = '#b9814a'; for (let i = 0; i < n; i++) { U.circ(ctx, x + (U.hash(seed + i) - 0.5) * 160, y - U.hash(seed + i * 3) * 10, 3 + 2 * U.hash(seed + i * 5)); ctx.fill(); } }
  const BELLY = { aN: [8, -112], aF: [100, -120], bN: 34, bF: -22, front: 1 };

  /* ============================== STRIPS ============================== */
  const T0 = 94.0, tA = B('r2_02');
  /* A — the page lands; "Oh, good." / "An angry purple lampshade." */
  strip({ s: T0, e: tA, enter: 'cut', open: 'wide', wide: [[T0, S('r2_00')], [101.8, tA]],
    xf(ctx, t) { const p = U.inv(T0, T0 + 0.5, t); if (p >= 1) return; const k = U.ease.outBack(p); ctx.translate(960, 540 - 1500 * (1 - k)); ctx.rotate((1 - p) * -0.07); ctx.translate(-960, -540); },
    over(ctx, t) { Comic.sfx(ctx, 'THWAP!', 1500, 965, { size: 110, rot: -0.1, fill: '#ff6b4a', at: T0 + 0.42, t, hold: 0.8 }); Comic.sfx(ctx, 'ROUND 2!', 1210, 560, { size: 210, rot: -0.06, fill: '#ffd23f', at: T0 + 0.75, t, hold: 1.75 }); },
    panels: [
      { bg: 'peach', floor: { y: 0.82, color: '#c9a070' }, at: 95.5, draw(ctx, w, h, lt, t) {
        P.window(ctx, { x: w * 0.2, y: h * 0.62, s: 0.6 });
        P.armchair(ctx, { x: w * 0.56, y: h * 0.97, s: 0.95, layer: 'back' }); GF.cat(ctx, { x: w * 0.56, y: h * 0.84, s: 0.7, pose: 'sit', expr: 'asleep', t }); P.armchair(ctx, { x: w * 0.56, y: h * 0.97, s: 0.95, layer: 'front' });
        const f = frame7(t); [0, 1, 2].forEach((i) => note(ctx, w * (0.78 + 0.06 * i) + Math.sin(f * 0.7 + i) * 6, h * (0.3 - 0.07 * i) + ((f + i) % 3) * 5, 1 - i * 0.12, -0.2 + i * 0.2));
        Comic.bubble(ctx, { kind: 'caption', text: 'Meanwhile, back on Earth...', x: 18, y: 18, w: 420, size: 30 }); } },
      { bg: 'yellow', at: S('r2_00'), draw(ctx, w, h, lt, t) {
        P.armchair(ctx, { x: w * 0.5, y: h * 1.62, s: 1.6, layer: 'back' });
        const a = GF.cat(ctx, { x: w * 0.47, y: h * 1.34, s: 1.22, pose: 'sit', expr: lt < 0.35 ? 'asleep' : 'deadpan', look: [0.9, 0.1], z: 0, t });
        say(ctx, 'r2_00', t, w, { w: 280, size: 46, tail: [a.top[0] + 20, a.top[1] + 40] }); } },
      { bg: 'lilac', floor: { y: 0.84, color: '#9a86c9' }, at: S('r2_01'), draw(ctx, w, h, lt, t) {
        lamp(ctx, { x: w * 0.72, y: h * 0.96, s: 0.9, mood: 'angry', t });
        P.armchair(ctx, { x: w * 0.22, y: h * 0.97, s: 0.56, layer: 'back' }); const a = GF.cat(ctx, { x: w * 0.22, y: h * 0.9, s: 0.42, pose: 'sit', expr: 'sly', t }); P.armchair(ctx, { x: w * 0.22, y: h * 0.97, s: 0.56, layer: 'front' });
        say(ctx, 'r2_01', t, w, { x: 190, w: 270, tail: [a.top[0] + 10, a.top[1] + 20] }); } },
    ] });

  /* B — thirty-nine years asleep vs. a productive nap */
  const tB = B('r2_04');
  strip({ s: tA, e: tB, panels: [
    { bg: 'sky', floor: { y: 0.82, color: '#c9a070' }, at: tA, draw(ctx, w, h, lt, t) {
      const bz = lamp(ctx, { x: w * 0.8, y: h * 0.96, s: 0.68, mood: 'asleep', lit: 0, t });
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 3; for (let i = 0; i <= 4; i++) { const a = Math.PI / 2 + i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w + Math.cos(a) * 190, Math.sin(a) * 190); ctx.stroke(); }   // a cobweb in the panel corner: he's been asleep that long
      for (let r = 50; r <= 170; r += 40) { ctx.beginPath(); for (let i = 0; i <= 4; i++) { const a = Math.PI / 2 + i * Math.PI / 8, x = w + Math.cos(a) * r, y = Math.sin(a) * r; if (i) { const am = a - Math.PI / 16; ctx.quadraticCurveTo(w + Math.cos(am) * r * 0.86, Math.sin(am) * r * 0.86, x, y); } else ctx.moveTo(x, y); } ctx.stroke(); } ctx.restore();
      { const px = bz.head[0], py = bz.head[1] + 250 * bz.sb;   // placard hung round his neck on a string (it used to float beside him)
        ctx.beginPath(); ctx.moveTo(px - 40, py - 18); ctx.lineTo(px - 18, bz.head[1] + 120 * bz.sb); ctx.moveTo(px + 40, py - 18); ctx.lineTo(px + 18, bz.head[1] + 120 * bz.sb); GF.line(ctx, 3);
        U.rrect(ctx, px - 48, py - 20, 96, 40, 4); ink(ctx, '#fffdf6', 4); text(ctx, '39 YRS', px, py + 2, 26, '#b5342b'); }
      const a = GF.cat(ctx, { x: w * 0.3, y: h * 0.97, s: 0.6, pose: 'lieside', expr: 'sly', t });
      say(ctx, 'r2_02', t, w, { x: 205, w: 320, tail: [a.top[0], a.top[1] + 30] }); } },
    { bg: 'lilac', floor: { y: 0.84, color: '#9a86c9' }, at: S('r2_03'), draw(ctx, w, h, lt, t) {
      P.window(ctx, { x: w * 0.82, y: h * 0.7, s: 0.6, night: 1 });
      P.bed(ctx, { x: w * 0.42, y: h * 0.96, layer: 'back' }); const a = GF.cat(ctx, { x: w * 0.4, y: h * 0.94, s: 0.82, pose: inBed, expr: 'asleep', z: 0, t }); P.bed(ctx, { x: w * 0.42, y: h * 0.96, layer: 'front' }); nightZ(ctx, a, 0.82, t);
      say(ctx, 'r2_03', t, w, { to: 5, x: 220, w: 330, tail: [a.head[0], a.head[1] - 100] }); } },
    { bg: 'yellow', at: W('r2_03', 5), draw(ctx, w, h, lt, t) {
      GF.cat(ctx, { x: w * 0.4, y: h * 0.81 + 100, s: 1.0, pose: 'eat', expr: 'grin', t, part: 'body' });
      P.table(ctx, { x: w / 2, y: h * 0.81, w: w + 40, h: 160 }); P.lasagna(ctx, { x: w * 0.68, y: h * 0.81, steam: 1, t });
      const a = GF.cat(ctx, { x: w * 0.4, y: h * 0.81 + 100, s: 1.0, pose: 'eat', expr: 'grin', t, part: 'arms', hold: 'fork' });
      P.clock(ctx, { x: w * 0.85, y: h * 0.52, s: 0.8, ring: 1, t });
      say(ctx, 'r2_03', t, w, { from: 5, x: 205, w: 300, tail: [a.top[0] - 30, a.top[1] + 40] }); } },
  ] });

  /* C — the personal alarm / where exactly is the harm? */
  const tC = B('r2_06');
  strip({ s: tB, e: tC, panels: [
    { bg: 'blue', floor: { y: 0.84, color: '#5f86b8' }, at: tB, draw(ctx, w, h, lt, t) {
      lamp(ctx, { x: w * 0.76, y: h * 0.96, s: 0.72, mood: t > W('r2_04', 7) ? 'shock' : 'asleep', lit: 0, zy: 250, t });
      haloClock(ctx, w * 0.34, h * 0.86, 0.8, t);   // low and left: wings clear of his shrugging claw, thought trail passes above it
      Comic.sfx(ctx, 'BRRRING!', w * 0.47, h * 0.93, { size: 54, rot: -0.06, at: tB + 0.5, t });
      GF.cat(ctx, { x: w * 0.09, y: h * 1.3, s: 0.7, pose: 'stand', expr: 'sly', t });
      say(ctx, 'r2_04', t, w, { tail: [w * 0.1, h * 0.72] }); } },
    { bg: 'pink', floor: { y: 0.84, color: '#d99aa6' }, at: S('r2_05'), draw(ctx, w, h, lt, t) {
      [0, 1, 2].forEach((i) => P.lasagna(ctx, { x: w * 0.82 + (i % 2) * 8, y: h * 0.95 - i * 44, s: 0.62 }));
      const a = GF.cat(ctx, { x: w * 0.42, y: h * 0.96, s: 0.8, pose: 'shrug', expr: 'deadpan', t });
      say(ctx, 'r2_05', t, w, { to: 5, w: 400, tail: [a.top[0], a.top[1] + 26] }); } },
    { bg: 'mint', floor: { y: 0.84, color: '#8fbf9f' }, at: W('r2_05', 5), draw(ctx, w, h, lt, t) {
      P.lasagna(ctx, { x: w * 0.875, y: h * 0.97, s: 0.5 }); crumbs(ctx, w * 0.62, h * 0.965, 7, 3);   /* the pan sits beside his feet, not under them */
      const a = GF.cat(ctx, { x: w * 0.3, y: h * 0.96, s: 0.64, pose: 'lieback', expr: 'happy', t });
      Comic.sfx(ctx, 'PURRR', w * 0.72, h * 0.58, { size: 54, rot: 0.1, fill: '#fffdf6', at: W('r2_05', 5) + 0.5, t });
      say(ctx, 'r2_05', t, w, { from: 5, w: 400, tail: [a.head[0] + 10, a.head[1] - 90] }); } },
  ] });

  /* D — the educated connoisseur and his formula */
  const tD = B('r2_08');
  strip({ s: tC, e: tD, panels: [
    { w: 1, bg: 'green', floor: { y: 0.84, color: '#8fbf7e' }, at: tC, draw(ctx, w, h, lt, t) {
      P.frame(ctx, { x: w * 0.8, y: h * 0.62, s: 1.15, tilt: 0.04, art(c, fw, fh) { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, fw, fh); text(c, 'Ph.D.', fw / 2, 30, 40, INK); text(c, 'DOING LESS', fw / 2, 68, 26, '#b5342b'); U.circ(c, fw / 2, 98, 13); c.fillStyle = '#f4c531'; c.fill(); } });
      const a = GF.cat(ctx, { x: w * 0.36, y: h * 0.96, s: 0.82, pose: 'smug', expr: 'smug', t });
      mortarboard(ctx, a, 0.82);
      say(ctx, 'r2_06', t, w, { x: w * 0.4, w: 470, tail: [a.top[0] + 175, a.top[1] + 70] }); } },   /* trail lands right of the mortarboard, not on its corner */
    { w: 1.25, bg: 'orange', floor: { y: 0.84, color: '#c98a3c' }, at: S('r2_07'), draw(ctx, w, h, lt, t) {
      chalkboard(ctx, w * 0.43, h * 0.2, w * 0.53, h * 0.56, t);
      const a = GF.cat(ctx, { x: w * 0.2, y: h * 0.96, s: 0.76, pose: 'point', expr: 'grin', t });
      mortarboard(ctx, a, 0.76);
      say(ctx, 'r2_07', t, w, { x: w * 0.215, w: 330, size: 32, tail: [a.top[0] + 10, a.top[1] + 10] }); } },   /* smaller lettering: the 4-line cloud clears his mortarboard */
  ] });

  /* E — why chase a mouse when dinner gets delivered */
  const tE = B('r2_10');
  strip({ s: tD, e: tE, panels: [
    { bg: 'yellow', floor: { y: 0.82, color: '#e9e2d0' }, at: tD, draw(ctx, w, h, lt, t) {
      ctx.beginPath(); ctx.moveTo(w * 0.86, h * 0.82); ctx.lineTo(w * 0.86, h * 0.74); ctx.arc(w * 0.91, h * 0.74, w * 0.05, Math.PI, 0); ctx.lineTo(w * 0.96, h * 0.82); ctx.closePath(); ink(ctx, '#2a2530', 6);
      const mx = w * (0.69 + 0.13 * U.inv(0, 2.6, lt));   /* starts clear of his rump and tail */
      GF.mouse(ctx, { x: mx, y: h * 0.93, s: 1.15, pose: 'wave', t }); P.motion(ctx, { x: mx - 40, y: h * 0.9, len: 60, n: 3, s: 0.8, t });
      const a = GF.cat(ctx, { x: w * 0.26, y: h * 0.97, s: 0.58, pose: 'lieside', expr: 'smug', t });
      say(ctx, 'r2_08', t, w, { tail: [a.top[0] + 10, a.top[1] + 30] }); } },
    { bg: 'sky', floor: { y: 0.84, color: '#b9a27a' }, at: S('r2_09'), draw(ctx, w, h, lt, t) {
      U.rrect(ctx, w * 0.3, h * 0.3, w * 0.56, h * 0.56, 4); ink(ctx, '#fff3c4', 12);
      U.poly(ctx, [[w * 0.86, h * 0.3], [w * 1.02, h * 0.24], [w * 1.02, h * 0.92], [w * 0.86, h * 0.86]]); ink(ctx, '#a8703a', 9); U.circ(ctx, w * 0.9, h * 0.6, 9); ink(ctx, '#f4c531', 4);
      GF.owner(ctx, { x: w * 0.52, y: h * 1.0, s: 0.52, pose: 'hold', hold: 'lasagna', holdO: { steam: 1 }, expr: 'happy', t });
      Comic.sfx(ctx, 'DING-DONG!', w * 0.16, h * 0.76, { size: 44, rot: -0.3, at: S('r2_09') + 0.15, t });
      say(ctx, 'r2_09', t, w, { to: 6, w: 440, tail: [-8, h * 0.46] }); } },
    { bg: 'peach', at: W('r2_09', 6), draw(ctx, w, h, lt, t) {
      GF.cat(ctx, { x: w * 0.38, y: h * 0.81 + 98, s: 0.98, pose: 'eat', expr: 'grin', t, part: 'body' });
      P.table(ctx, { x: w / 2, y: h * 0.81, w: w + 40, h: 160 }); P.lasagna(ctx, { x: w * 0.62, y: h * 0.81, s: 0.95, steam: 1, t });
      const a = GF.cat(ctx, { x: w * 0.38, y: h * 0.81 + 98, s: 0.98, pose: 'eat', expr: 'grin', t, part: 'arms', hold: 'fork' });
      GF.mouse(ctx, { x: w * 0.9, y: h * 0.81, s: 1.0, flip: 1, pose: 'wave', t });
      say(ctx, 'r2_09', t, w, { from: 6, x: 215, w: 320, tail: [a.top[0] - 20, a.top[1] + 40] }); } },
  ] });

  /* F — the pudding incident */
  const tF = B('r2_12');
  strip({ s: tE, e: tF, panels: [
    { w: 1.1, bg: 'lilac', floor: { y: 0.84, color: '#9a86c9' }, at: tE, draw(ctx, w, h, lt, t) {
      const bz = lamp(ctx, { x: w * 0.78, y: h * 0.96, s: 0.86, mood: 'fume', pose: lt > 0.75 ? 'point' : undefined, t });
      P.table(ctx, { x: w * 0.42, y: h * 0.74, w: 330, h: 30, legs: 120 }); cup(ctx, w * 0.33, h * 0.74, 1.1, -1.45); globe(ctx, w * 0.47, h * 0.74, 0.9, t);
      if (lt > 0.9 && bz) { const f = bz.handL, g = [w * 0.5, h * 0.61];   /* the bolt leaves his pointing finger and strikes the globe */
        zap(ctx, [f, [U.lerp(f[0], g[0], 0.4), U.lerp(f[1], g[1], 0.4) - 26], [U.lerp(f[0], g[0], 0.62), U.lerp(f[1], g[1], 0.62) + 22], g]); Comic.sfx(ctx, 'ZAP!', w * 0.52, h * 0.43, { size: 64, rot: -0.15, at: tE + 0.9, t }); }   /* over the bolt, clear of his steam puffs */
      const a = GF.cat(ctx, { x: w * 0.1, y: h * 1.3, s: 0.7, pose: 'stand', expr: 'sly', t });
      say(ctx, 'r2_10', t, w, { x: w * 0.4, w: 470, tail: [w * 0.12, h * 0.72] }); } },
    { w: 1, bg: 'mint', floor: { y: 0.84, color: '#8fbf9f' }, at: S('r2_11'), draw(ctx, w, h, lt, t) {
      const a = GF.cat(ctx, { x: w * 0.46, y: h * 0.96, s: 0.84, pose: 'hold', expr: 'happy', hold: 'pudding', holdS: 1.25, t });
      sparkle(ctx, a.hold[0] + 160, a.hold[1] - 60, 22, t, 0); sparkle(ctx, a.hold[0] + 132, a.hold[1] + 40, 15, t, 1);   // twinkles off to the side, not on his muzzle
      say(ctx, 'r2_11', t, w, { w: 470, tail: [a.top[0] + 10, a.top[1] + 20] }); } },
  ] });

  /* G — the critic, every pudding, "Amateur." */
  const tG = B('r2_15', 0.3);
  strip({ s: tF, e: tG, panels: [
    { bg: 'pink', floor: { y: 0.84, color: '#d99aa6' }, at: tF, draw(ctx, w, h, lt, t) {
      ctx.fillStyle = '#f6d470'; [[w * 0.6, h * 0.93, 22], [w * 0.92, h * 0.91, 14], [w * 0.68, h * 0.975, 11]].forEach((b) => { U.ell(ctx, b[0], b[1], b[2] * 1.5, b[2] * 0.6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke(); });   // pudding splats on the floor (none floating at head height)
      lamp(ctx, { x: w * 0.78, y: h * 0.96, s: 0.68, mood: 'shock', flip: 1, t });
      const a = GF.cat(ctx, { x: w * 0.24, y: h * 0.96, s: 0.66, pose: 'point', expr: 'deadpan', t });
      say(ctx, 'r2_12', t, w, { tail: [a.top[0] + 10, a.top[1] + 30] }); } },
    { bg: 'yellow', floor: { y: 0.84, color: '#d9b860' }, at: S('r2_13'), draw(ctx, w, h, lt, t) {
      const n = Math.min(6, 1 + Math.floor(Math.max(0, lt) * 2.2)), spots = [[0.66, 0.95], [0.78, 0.95], [0.9, 0.95], [0.72, 0.87], [0.84, 0.87], [0.78, 0.79]];
      for (let i = 0; i < n; i++) cup(ctx, w * spots[i][0], h * spots[i][1], 1.15, 0);
      const a = GF.cat(ctx, { x: w * 0.32, y: h * 0.96, s: 0.76, pose: 'hold', expr: Math.floor(t * 5) % 2 ? 'hungry' : 'grin', hold: 'pudding', holdS: 1.15, t });
      Comic.sfx(ctx, 'GULP!', w * 0.72, h * 0.6, { size: 52, rot: 0.12, at: S('r2_13') + 0.7, t, hold: 0.7 }); Comic.sfx(ctx, 'GULP!', w * 0.82, h * 0.5, { size: 60, rot: -0.1, at: S('r2_13') + 1.5, t, hold: 0.7 });
      say(ctx, 'r2_13', t, w, { tail: [a.top[0] + 10, a.top[1] + 30] }); } },
    { bg: 'sky', floor: { y: 0.84, color: '#8db6d1' }, at: S('r2_14') - 0.12, draw(ctx, w, h, lt, t) {
      cup(ctx, w * 0.965, h * 0.885, 0.9, -1.5); cup(ctx, w * 0.93, h * 0.975, 1.0, 0);   /* empty cups in the clear corner (they used to sit under his foot / tail and get cut by the border) */
      lamp(ctx, { x: w * 0.78, y: h * 0.96, s: 0.6, mood: 'shock', flip: 1, t });   // whole figure (both shrugging claws) inside the panel
      const a = GF.cat(ctx, { x: w * 0.28, y: h * 0.97, s: 0.56, pose: 'lieside', expr: 'sly', t });
      say(ctx, 'r2_14', t, w, { x: w * 0.42, w: 300, size: 52, tail: [a.top[0], a.top[1] + 30] }); } },
  ] });

  /* H — a fascinating claim; the brother */
  const tH = B('r2_17');
  strip({ s: tG, e: tH, panels: [
    { bg: 'lilac', floor: { y: 0.84, color: '#9a86c9' }, at: tG, draw(ctx, w, h, lt, t) {
      U.rrect(ctx, w * 0.56, h * 0.78, w * 0.3, h * 0.2, 6); ink(ctx, '#d9d2c0', 9);
      lamp(ctx, { x: w * 0.71, y: h * 0.79, s: 0.74, mood: 'smug', crown: 1, t });
      U.rrect(ctx, w * 0.585, h * 0.83, w * 0.25, 62, 6); ink(ctx, '#f4c531', 6); text(ctx, 'LORD OF DESTRUCTION', w * 0.71, h * 0.83 + 33, 27, INK);
      const a = GF.cat(ctx, { x: w * 0.24, y: h * 0.96, s: 0.8, pose: 'hold', expr: 'sly', hold: 'newspaper', t });
      say(ctx, 'r2_15', t, w, { x: w * 0.34, w: 470, tail: [a.top[0] + 10, a.top[1] + 26] }); } },
    { bg: 'peach', floor: { y: 0.84, color: '#c9a070' }, at: S('r2_16'), draw(ctx, w, h, lt, t) {
      lamp(ctx, { x: w * 0.5, y: h * 0.96, s: 0.8, mood: 'fume', t });
      lamp(ctx, { x: w * 0.78, y: h * 0.96, s: 0.84, fat: 1, mood: 'smug', tongue: 1, flip: 1, t });
      Comic.sfx(ctx, 'PBBBT!', w * 0.84, h * 0.16, { size: 56, rot: 0.1, fill: '#fffdf6', at: S('r2_16') + 0.6, t });   /* above his ear tips, not over them */
      const a = GF.cat(ctx, { x: w * 0.2, y: h * 0.96, s: 0.72, pose: 'stand', expr: 'grin', t });
      say(ctx, 'r2_16', t, w, { x: w * 0.32, w: 440, tail: [a.top[0] + 10, a.top[1] + 26] }); } },
  ] });

  /* I — kitten for annoyance, a brother on your case, and which one is which? */
  const tI = B('r2_19');
  strip({ s: tH, e: tI, panels: [
    { bg: 'pink', dots: { color: '#e0607e', size: 14, alpha: 0.2 }, floor: { y: 0.84, color: '#d99aa6' }, at: tH, draw(ctx, w, h, lt, t) {
      GF.kitten(ctx, { x: w * 0.7, y: h * 0.96, s: 1.25, t }); [[0.49, 0.43], [0.72, 0.39], [0.94, 0.43], [0.95, 0.66]].forEach((p, i) => sparkle(ctx, w * p[0], h * p[1], 20, t, i));   /* twinkles round his head, none on his ears or whiskers */
      const a = GF.cat(ctx, { x: w * 0.26, y: h * 0.96, s: 0.68, pose: 'smug', expr: 'angry', t });
      say(ctx, 'r2_17', t, w, { to: 5, w: 420, tail: [a.top[0] + 10, a.top[1] + 26] }); } },
    { bg: 'lilac', floor: { y: 0.84, color: '#9a86c9' }, at: W('r2_17', 5), draw(ctx, w, h, lt, t) {
      const nudge = Math.floor(t * 4) % 2 ? 14 : 0;
      lamp(ctx, { x: w * 0.32, y: h * 0.96, s: 0.66, mood: 'fume', t });
      lamp(ctx, { x: w * 0.71 - nudge, y: h * 0.96, s: 0.72, fat: 1, mood: 'smug', tongue: 1, flip: 1, t });
      say(ctx, 'r2_17', t, w, { from: 5, w: 420, tail: [-8, h * 0.44] }); } },
    { bg: 'yellow', floor: { y: 0.84, color: '#d9b860' }, at: S('r2_18'), draw(ctx, w, h, lt, t) {
      for (let i = 0; i < 5; i++) { seg(ctx, w * 0.4, h * (0.34 + i * 0.1), w, h * (0.34 + i * 0.1), 3, 'rgba(28,19,11,.35)'); }
      lamp(ctx, { x: w * 0.53, y: h * 0.96, s: 0.6, mood: 'angry', lit: 0, t }); lamp(ctx, { x: w * 0.785, y: h * 0.96, s: 0.6, fat: 1, mood: 'angry', lit: 0, t });
      text(ctx, '?', w * 0.64, h * 0.47, 80, '#b5342b');
      const a = GF.cat(ctx, { x: w * 0.19, y: h * 0.96, s: 0.52, pose: 'shrug', expr: 'sly', t });   /* sized to the brothers; his open paw stops short of Beerus's tail */
      say(ctx, 'r2_18', t, w, { tail: [a.top[0] + 10, a.top[1] + 30] }); } },
  ] });

  /* J — pulverize a planet / pulverize a meal / real accomplishments */
  const tJ = B('r2_21');
  strip({ s: tI, e: tJ, panels: [
    { bg: 'night', at: tI, draw(ctx, w, h, lt, t) {
      starfield(ctx, w, h, 5);
      const bz = lamp(ctx, { x: w * 0.21, y: h * 0.97, s: 0.72, mood: 'angry', lit: 0, fr: 1, pose: lt > 0.42 ? 'point' : undefined, t });
      planet(ctx, w * 0.76, h * 0.62, 70, t);
      if (lt > 0.5 && bz) { const f = [bz.handL[0] + 30, bz.handL[1] + 2], g = [w * 0.76 - 66, h * 0.62];   /* the bolt leaves his pointing finger (it used to start in mid-air beside his folded arms) */
        zap(ctx, [f, [U.lerp(f[0], g[0], 0.4), U.lerp(f[1], g[1], 0.4) - 26], [U.lerp(f[0], g[0], 0.62), U.lerp(f[1], g[1], 0.62) + 22], g]); Comic.sfx(ctx, 'KRAKOOM!', w * 0.66, h * 0.88, { size: 58, rot: -0.06, fill: '#ff6b4a', at: tI + 0.6, t }); }
      say(ctx, 'r2_19', t, w, { to: 5, w: 400, tail: [w + 8, h * 0.4] }); } },
    { bg: 'orange', at: W('r2_19', 5), draw(ctx, w, h, lt, t) {
      GF.cat(ctx, { x: w * 0.36, y: h * 0.81 + 98, s: 0.98, pose: 'eat', expr: 'grin', t, part: 'body' });
      P.table(ctx, { x: w / 2, y: h * 0.81, w: w + 40, h: 160 });
      for (let i = 0; i < 5; i++) plate(ctx, w * 0.76 + (i % 2) * 5, h * 0.8 - i * 15, 1);
      crumbs(ctx, w * 0.5, h * 0.82, 10, 7);
      const a = GF.cat(ctx, { x: w * 0.36, y: h * 0.81 + 98, s: 0.98, pose: 'eat', expr: 'grin', t, part: 'arms', hold: 'fork' });
      Comic.sfx(ctx, 'CHOMP!', w * 0.81, h * 0.5, { size: 56, rot: 0.1, at: W('r2_19', 5) + 0.5, t });   /* clear of his head */
      say(ctx, 'r2_19', t, w, { from: 5, x: 215, w: 330, tail: [a.top[0] - 20, a.top[1] + 40] }); } },
    { bg: 'green', floor: { y: 0.84, color: '#8fbf7e' }, at: S('r2_20'), draw(ctx, w, h, lt, t) {
      U.rrect(ctx, w * 0.46, h * 0.71, w * 0.5, 22, 4); ink(ctx, '#a8703a', 8);
      trophy(ctx, w * 0.555, h * 0.71, 0.86, '#1'); trophy(ctx, w * 0.72, h * 0.71, 1.06, '#1'); trophy(ctx, w * 0.885, h * 0.71, 0.86, '#1');   /* spaced so the handles don't overlap */
      text(ctx, 'MOST LASAGNA EATEN', w * 0.71, h * 0.79, 26, INK);
      const a = GF.cat(ctx, { x: w * 0.26, y: h * 0.96, s: 0.7, pose: 'smug', expr: 'smug', t });
      say(ctx, 'r2_20', t, w, { tail: [a.top[0] + 10, a.top[1] + 30] }); } },
  ] });

  /* K — the monument / nothing goes to waste */
  const tK = B('r2_23');
  strip({ s: tJ, e: tK, panels: [
    { w: 1.2, bg: 'cream', floor: { y: 0.84, color: '#c9b79a' }, at: tJ, draw(ctx, w, h, lt, t) {
      U.rrect(ctx, w * 0.46, h * 0.66, w * 0.34, h * 0.3, 4); ink(ctx, '#e9e4d6', 9); U.rrect(ctx, w * 0.44, h * 0.63, w * 0.38, 26, 4); ink(ctx, '#e9e4d6', 8);
      P.lasagna(ctx, { x: w * 0.63, y: h * 0.63, s: 1.5, steam: 1, t });
      U.rrect(ctx, w * 0.53, h * 0.74, w * 0.2, 54, 4); ink(ctx, '#f4c531', 5); text(ctx, 'A MONUMENT TO TASTE', w * 0.63, h * 0.74 + 28, 24, INK);
      [0.4, 0.86].forEach((x) => { U.rrect(ctx, w * x - 7, h * 0.74, 14, h * 0.22, 4); ink(ctx, '#f4c531', 6); U.circ(ctx, w * x, h * 0.73, 12); ink(ctx, '#f4c531', 5); });
      ctx.beginPath(); ctx.moveTo(w * 0.4, h * 0.77); ctx.quadraticCurveTo(w * 0.63, h * 0.93, w * 0.86, h * 0.77); GF.line(ctx, 9); ctx.beginPath(); ctx.moveTo(w * 0.4, h * 0.77); ctx.quadraticCurveTo(w * 0.63, h * 0.93, w * 0.86, h * 0.77); GF.line(ctx, 5, '#b5342b');
      GF.mouse(ctx, { x: w * 0.93, y: h * 0.96, s: 1.1, flip: 1, pose: 'wave', t }); if (Math.floor(t * 3) % 3 === 0) sparkle(ctx, w * 0.86, h * 0.68, 24, t, 2);   /* above the mouse, off its ears */
      const a = GF.cat(ctx, { x: w * 0.17, y: h * 0.96, s: 0.74, pose: 'point', expr: 'smug', t });
      say(ctx, 'r2_21', t, w, { x: w * 0.27, w: 400, tail: [a.top[0] + 10, a.top[1] + 26] }); } },
    { w: 1, bg: 'blue', floor: { y: 0.84, color: '#5f86b8' }, at: S('r2_22'), draw(ctx, w, h, lt, t) {
      doggyBag(ctx, w * 0.8, h * 0.96, 1.0, t);
      const a = GF.cat(ctx, { x: w * 0.34, y: h * 0.96, s: 0.82, pose: 'hold', expr: 'happy', hold(c) { plate(c, 0, 10, 1.1); }, t });
      sparkle(ctx, a.hold[0] + 130, a.hold[1] - 40, 20, t, 0); sparkle(ctx, a.hold[0] + 108, a.hold[1] + 50, 14, t, 1);
      say(ctx, 'r2_22', t, w, { x: w * 0.42, w: 470, tail: [a.top[0] + 10, a.top[1] + 26] }); } },
  ] });

  /* L — the dog, the table, the boot; the television's boring */
  const tL = B('r2_25'), kickT = W('r2_23', 6);
  strip({ s: tK, e: tL, panels: [
    { bg: 'sky', at: tK, draw(ctx, w, h, lt, t) {
      P.table(ctx, { x: w / 2, y: h * 0.78, w: w + 40, h: 180 });
      GF.dog(ctx, { x: w * 0.7, y: h * 0.78, s: 0.6, t });
      const a = GF.cat(ctx, { x: w * 0.26, y: h * 0.78, s: 0.58, pose: 'stand', expr: 'sly', look: [0.9, 0.3], t });
      say(ctx, 'r2_23', t, w, { to: 6, w: 430, tail: [a.top[0] + 10, a.top[1] + 26] }); } },
    { bg: 'red', at: kickT, draw(ctx, w, h, lt, t) {
      P.table(ctx, { x: w / 2, y: h * 0.78, w: w + 40, h: 180 });
      const fl = U.clamp(lt / 0.5), dx = w * (0.65 + 0.12 * U.ease.out(fl)), dy = h * (0.7 - 0.11 * U.ease.out(fl));   /* lands inside the frame (was cut by the right border) */
      P.motion(ctx, { x: dx - 60, y: dy - 60, len: 150, n: 5, t });
      GF.dog(ctx, { x: dx, y: dy, s: 0.5, pose: 'air', rot: -0.5 - fl * 0.5, expr: 'dizzy', t });
      const a = GF.cat(ctx, { x: w * 0.3, y: h * 0.78, s: 0.58, pose: Object.assign({}, GF.POSES.kick, { aN: [-174, -204], bN: 22 }), expr: 'grin', t });   /* near arm flung back below the jowls (the stock kick arm crossed his cheek) */
      Comic.sfx(ctx, 'PUNT!', w * 0.4, h * 0.9, { size: 88, rot: -0.1, fill: '#ffd23f', at: kickT + 0.08, t });
      say(ctx, 'r2_23', t, w, { from: 6, x: 215, w: 350, tail: [a.top[0] - 6, a.top[1] + 20] }); } },
    { bg: 'lilac', floor: { y: 0.84, color: '#9a86c9' }, at: S('r2_24'), draw(ctx, w, h, lt, t) {
      P.tv(ctx, { x: w * 0.85, y: h * 0.96, s: 0.58, on: 1, t });
      GF.dog(ctx, { x: w * 0.655, y: h * 0.97, s: 0.48, pose: 'sit', expr: 'dizzy', flip: 1, t });   // full-size Odie on the rug, in front of the set
      P.armchair(ctx, { x: w * 0.25, y: h * 0.97, s: 0.62, layer: 'back' }); const a = GF.cat(ctx, { x: w * 0.25, y: h * 0.89, s: 0.47, pose: 'sit', expr: 'deadpan', t }); P.armchair(ctx, { x: w * 0.25, y: h * 0.97, s: 0.62, layer: 'front' });
      say(ctx, 'r2_24', t, w, { tail: [a.top[0] + 10, a.top[1] + 16] }); } },
  ] });

  /* M — conserving calories on a very busy day (stays up until Round 3 tears the page away) */
  const napT = Show.e('r2_27') + 0.2;
  strip({ s: tL, e: 175.4, exit: 'cut', wide: [[173.95, 175.4]], panels: [
    { w: 1, bg: 'peach', floor: { y: 0.84, color: '#c9a070' }, at: tL, draw(ctx, w, h, lt, t) {
      const pat = Math.floor(t * 4) % 2 ? 6 : 0, a = GF.cat(ctx, { x: w * 0.5, y: h * 0.96, s: 0.8, pose: Object.assign({}, BELLY, { aN: [8 + pat, -112 - pat] }), expr: 'smug', t });
      say(ctx, 'r2_25', t, w, { w: w - 120, size: 33, tail: [a.top[0] + 10, a.top[1] + 26] }); } },
    { w: 1, bg: 'yellow', floor: { y: 0.84, color: '#d9b860' }, at: S('r2_26'), draw(ctx, w, h, lt, t) {
      lamp(ctx, { x: w * 0.8, y: h * 0.96, s: 0.62, away: lt > 0.75 ? 1 : 0, mood: 'angry', lit: 0, t });
      const a = GF.cat(ctx, { x: w * 0.3, y: h * 0.96, s: 0.6, pose: 'wave', expr: 'deadpan', t });
      say(ctx, 'r2_26', t, w, { w: w - 120, size: 33, tail: [a.top[0] + 6, a.top[1] + 26] }); } },
    { w: 1, bg: 'lilac', floor: { y: 0.84, color: '#9a86c9' }, at: S('r2_27'), draw(ctx, w, h, lt, t) {
      U.rrect(ctx, w * 0.7, h * 0.4, w * 0.26, h * 0.3, 4); ink(ctx, '#fffdf6', 6); text(ctx, 'TODAY', w * 0.83, h * 0.445, 30, '#b5342b');   /* board right of his raised fist */
      ['NAP', 'EAT', 'NAP', 'NAP'].forEach((s2, i) => text(ctx, s2, w * 0.83, h * (0.5 + i * 0.045), 23, INK, 'Comic Neue'));
      P.bed(ctx, { x: w * 0.42, y: h * 0.97, s: 0.82, layer: 'back' }); const a = GF.cat(ctx, { x: w * 0.38, y: h * 0.93, s: 0.58, pose: Object.assign({}, GF.POSES.yawn, { aN: [-200, -290], aF: [190, -292] }), expr: 'yawn', t });   /* stretch kept inside the panel */ P.bed(ctx, { x: w * 0.42, y: h * 0.97, s: 0.82, layer: 'front' });
      say(ctx, 'r2_27', t, w, { w: w - 120, size: 33, tail: [a.top[0] - 6, a.top[1] + 30] }); } },
    { w: 1.15, bg: 'night', floor: { y: 0.84, color: '#3d4686' }, at: napT, draw(ctx, w, h, lt, t) {
      P.window(ctx, { x: w * 0.78, y: h * 0.7, s: 0.66, night: 1 }); P.moon(ctx, { x: w * 0.22, y: h * 0.52, s: 0.5 });
      P.bed(ctx, { x: w * 0.44, y: h * 0.97, s: 1.0, layer: 'back' }); const a = GF.cat(ctx, { x: w * 0.42, y: h * 0.95, s: 0.82, pose: inBed, expr: 'asleep', z: 0, t }); P.bed(ctx, { x: w * 0.44, y: h * 0.97, s: 1.0, layer: 'front' }); nightZ(ctx, a, 0.82, t);
      say(ctx, 'r2_28', t, w, { x: w * 0.4, w: 320, size: 38, tail: [a.head[0] - 30, a.head[1] - 96] }); } },
  ] });
})();
