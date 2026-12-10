/* scenes_r1.js — the cold open (0–17.3 s) and ROUND 1: Beerus (17.4–92.3 s), ending on the hakai blast whose
   flash is held to ~95.3 s so Round 2's newsprint page can arrive over it.
   Beerus's world is cinematic anime: cosmos, palace, wasteland, auras. Everything he says about the cat is shown
   as a gold-framed "vision" — a newspaper panel floating in space, which is how the gods watch Earth. */
(function () {
  const W = 1920, H = 1080;
  const s = (id) => Show.s(id);
  const mouth = (t) => Show.mouth(t);
  const wS = (id, i) => { const w = Show.L(id).words; return w[Math.min(i, w.length - 1)].s; };
  const bz = (ctx, t, o) => Beerus.draw(ctx, Object.assign({ t, talk: mouth(t) }, o));
  const bh = (ctx, t, o) => Beerus.head(ctx, Object.assign({ t, talk: mouth(t) }, o));
  const INK = '#1c130b';
  const WAVE = Object.assign({}, Beerus.POSES.wave, { L: Object.assign({}, Beerus.POSES.wave.L, { hand: 'open' }) });   /* dismissive wave with an open hand (the stock limp hand read as a raised clawed fist) */

  function label(ctx, text, x, y, px, a, o = {}) {
    if (a <= 0.004) return;
    ctx.save(); ctx.globalAlpha *= U.clamp(a); U.font(ctx, px, o.font || 'Cinzel', o.weight || 900);
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; if (ctx.letterSpacing !== undefined) ctx.letterSpacing = (o.ls || 0) + 'px';
    ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke || 'rgba(10,4,24,0.92)'; ctx.lineWidth = px * (o.sw || 0.2); ctx.strokeText(text, x, y);
    let fill = o.col;
    if (!fill) { fill = ctx.createLinearGradient(0, y - px / 2, 0, y + px / 2); fill.addColorStop(0, '#fff8d0'); fill.addColorStop(0.55, '#f6cc55'); fill.addColorStop(1, '#b97a14'); }
    ctx.fillStyle = fill; ctx.fillText(text, x, y); ctx.restore();
  }
  /* flat comic room inside a vision panel */
  function room(c, w, h, bg, fl, flc) {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); Comic.dots(c, 0, 0, w, h, { color: '#000000', size: 12, alpha: 0.07 });
    if (fl) { c.fillStyle = flc || '#d9a066'; c.fillRect(0, h * fl, w, h); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(0, h * fl); c.lineTo(w, h * fl); c.stroke(); }
  }
  const nap = (t) => (c, w, h) => {
    room(c, w, h, '#f8c9d2', 0.72, '#d9a066');
    GF.prop.bed(c, { x: w * 0.5, y: h - 34, s: w / 470, layer: 'back' });
    GF.cat(c, { x: w * 0.46, y: h - 34 - 40 * w / 470, s: 0.78 * w / 560, pose: 'sleep', expr: 'asleep', t });
    GF.prop.bed(c, { x: w * 0.5, y: h - 34, s: w / 470, layer: 'front' });
  };
  function castle(ctx, x, y, sc) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = '#1a0a1e';
    U.poly(ctx, [[-170, 0], [-170, -150], [-150, -150], [-150, -175], [-130, -175], [-130, -150], [-110, -150], [-110, -175], [-90, -175], [-90, -150], [-70, -150], [-70, -90], [-30, -90], [-30, -240], [-45, -240], [0, -320], [45, -240], [30, -240], [30, -90], [70, -90], [70, -200], [55, -200], [95, -270], [135, -200], [120, -200], [120, -60], [170, -60], [170, 0]]);
    ctx.fill(); ctx.restore();
  }

  /* ============================== COLD OPEN ============================== */
  Show.add(0, 5.3, (ctx, lt, p, t) => {
    B.cam(ctx, { x: 960, y: 540, z: 1.12 - 0.1 * p }, () => { B.cosmos(ctx, t, { px: lt * 26 }); FX.rays(ctx, 1500, 260, t, { a: 0.1, col: '#c080ff' }); });
    label(ctx, 'IN THE SEVENTH UNIVERSE', 960, 480, 70, U.clamp((lt - 0.7) / 0.9) * U.clamp((4.9 - lt) / 0.5), { ls: 8 });
    label(ctx, 'A GOD IS WAKING FROM A VERY LONG NAP', 960, 572, 32, U.clamp((lt - 1.9) / 0.9) * U.clamp((4.9 - lt) / 0.5), { ls: 6, col: '#e9dcff' });
    FX.flash(ctx, 1 - lt / 1.5, '#000000'); FX.flash(ctx, 0.45 * (1 - lt / 0.7), '#c080ff');
  });
  Show.add(5.3, 11.0, (ctx, lt, p, t) => {
    const e = U.smooth(U.inv(3.0, 3.35, lt));
    B.cam(ctx, { x: 960, y: U.lerp(600, 430, U.ease.inOut(p)), z: U.lerp(1.0, 1.55, U.ease.inOut(p)) }, () => {
      B.hall(ctx, t, { dim: 0.2 });
      B.throne(ctx, 960, 940, 0.85);
      const a = Beerus.draw(ctx, { x: 960, y: 940, s: 0.85, pose: 'sit', expr: e > 0.5 ? 'cold' : 'sleepy', t, blink: false });
      ctx.fillStyle = `rgba(6,2,16,${U.lerp(0.9, 0.28, U.smooth(U.inv(3.0, 5.2, lt)))})`; ctx.fillRect(-600, -600, W + 1200, H + 1200);
      const eg = e * (0.95 - 0.5 * U.smooth(U.inv(3.6, 5.2, lt)));
      if (eg > 0) { ctx.save(); ctx.globalAlpha = eg; a.eyes(ctx, 1); ctx.restore(); }   // the real eyes, re-lit above the darkness
    });
    label(ctx, 'THIRTY-NINE YEARS OF SLUMBER', 960, 850, 46, U.clamp((lt - 0.5) / 0.8) * U.clamp((2.9 - lt) / 0.4), { ls: 7 });
    label(ctx, 'ENDED BY A PROPHECY', 960, 850, 46, U.clamp((lt - 3.5) / 0.5) * U.clamp((5.5 - lt) / 0.4), { ls: 7 });
    FX.flash(ctx, 0.75 * (1 - lt / 0.5), '#e0c0ff'); if (e > 0 && lt < 3.6) FX.flash(ctx, 0.35 * (1 - (lt - 3.0) / 0.6), '#ffe9a0');
  });
  function vsCard(ctx, lt, t) {
    const sl = U.ease.out(U.clamp(lt / 0.35));
    ctx.save(); U.poly(ctx, [[0, 0], [1090, 0], [830, H], [0, H]]); ctx.clip(); ctx.translate((sl - 1) * 600, 0);
    FX.space(ctx, t, { hue: 'purple', px: lt * 18 }); FX.rays(ctx, 440, 520, t, { a: 0.16, col: '#c080ff' });
    FX.aura(ctx, 450, 1250, 900, 1350, t, { pow: 0.85 });
    Beerus.head(ctx, { x: 430, y: 610, s: 2.6, flip: true, expr: 'smirk', t, look: [0.7, 0] });   // high enough that the name plate sits under his chin, not over his mouth
    ctx.restore();
    ctx.save(); U.poly(ctx, [[1090, 0], [W, 0], [W, H], [830, H]]); ctx.clip(); ctx.translate((1 - sl) * 600, 0);
    ctx.fillStyle = '#fbe58c'; ctx.fillRect(700, 0, 1300, H); Comic.dots(ctx, 780, 0, 1200, H, { color: '#f08a1c', size: 24, alpha: 0.32 });
    GF.cat(ctx, { x: 1500, y: 1200, s: 2.2, flip: true, pose: 'smug', expr: 'smug', t });
    ctx.restore();
    ctx.lineCap = 'butt'; ctx.strokeStyle = '#0c0812'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(1094, -20); ctx.lineTo(826, H + 20); ctx.stroke();
    FX.bolt(ctx, 1094, -20, 826, H + 20, Math.floor(t * 10), { w: 7, col: '#ffffff' });
    B.slam(ctx, 'BEERUS', 330, 950, 116, lt - 0.25, { hold: 99 });
    B.slam(ctx, 'VS', 962, 540, 170, lt - 1.05, { col: 'white', font: 'Anton', hold: 99 });
    Comic.sfx(ctx, 'GARFIELD', 1500, 880, { size: 180, rot: -0.04, fill: '#f7941d', at: 1.8, t: lt });
    label(ctx, 'THE RAP BATTLE', 960, 150, 58, U.clamp((lt - 2.7) / 0.4), { font: 'Anton', weight: 400, ls: 10, col: '#ffffff' });
  }
  Show.add(11.0, 16.05, (ctx, lt, p, t) => { B.cam(ctx, { x: 960, y: 540, z: 1 + 0.035 * p }, () => vsCard(ctx, lt, t)); FX.flash(ctx, 1 - lt / 0.4); });
  Show.add(16.05, 17.25, (ctx, lt, p, t) => {
    ctx.fillStyle = '#0a0418'; ctx.fillRect(0, 0, W, H); FX.space(ctx, t, { hue: 'purple', px: lt * 300 });
    FX.speed(ctx, 960, 500, t, { col: '#b060ff', n: 60, inner: 300, a: 0.6 });
    B.slam(ctx, 'ROUND 1', 960, 450, 190, lt, { hold: 9 });
    label(ctx, 'BEERUS · GOD OF DESTRUCTION', 960, 640, 44, U.clamp((lt - 0.25) / 0.25), { ls: 8, col: '#e9dcff' });
    FX.flash(ctx, U.clamp((lt - 1.0) / 0.2));
  });
  window.drawPoster = (ctx) => { vsCard(ctx, 6, 14.2); FX.vignette(ctx, 0.5, '#05010c'); };

  /* ============================== ROUND 1 ============================== */
  // "Whis... this is my opponent?"
  Show.add(17.25, 20.1, (ctx, lt, p, t) => {
    const talking = t < Show.e('r1_00') + 0.15;
    B.cam(ctx, { x: U.lerp(1010, 950, U.ease.out(p)), y: 560, z: U.lerp(1.14, 1.0, U.ease.out(p)) }, () => {
      B.hall(ctx, t, { px: -40 });
      B.throne(ctx, 1130, 950, 0.85);
      bz(ctx, t, { x: 1130, y: 950, s: 0.85, pose: 'sit', expr: talking ? 'annoyed' : 'bored', look: [-0.8, 0.1] });
      DB.whis(ctx, { x: 1640, y: 1000, s: 0.8, flip: true, t, pose: t > 19.0 ? 'chuckle' : 'stand' });
      B.vision(ctx, { x: 430, y: 480, w: 560, h: 420, rot: -0.05, t, pop: (lt - 0.1) / 0.4, label: 'EARTH · LIVE' }, nap(t));
    });
    FX.flash(ctx, 1 - lt / 0.35);
  });
  // "How utterly disappointing."
  Show.add(20.1, s('r1_02'), (ctx, lt, p, t) => {
    B.cam(ctx, { x: 960, y: 540, z: 1 + 0.06 * p }, () => {
      B.hall(ctx, t, { px: 130, dim: 0.4 }); FX.glow(ctx, 1160, 520, 760, '#8030d0', 0.3);
      bh(ctx, t, { x: 1180, y: 640, s: 3.5, expr: 'annoyed', tilt: -4, look: [-0.7, 0.15] });
      B.vision(ctx, { x: 400, y: 520, w: 500, h: 380, rot: -0.07, t, label: 'EARTH · LIVE' }, nap(t));
    });
  });
  // "Thirty-nine years of slumber, I awakened for a god,"
  B.shot('r1_02', (ctx, lt, p, t) => {
    const k = U.smooth(U.inv(1.0, 1.5, lt));
    B.cosmos(ctx, t, { px: lt * 40 });
    [[400, 300], [1520, 250], [290, 740], [1640, 720], [700, 150]].forEach(([x, y], i) => {   // none of them between his ears
      const d = lt - (0.1 + i * 0.26);
      if (d < 0) B.hourglass(ctx, x, y, 1.5, t); else if (d < 0.55) { FX.glow(ctx, x, y, 300 * (1 - d * 0.8), '#ffb0ff', 1 - d); FX.ring(ctx, x, y, d * 520, 1 - d * 1.8, {}); }
    });
    FX.aura(ctx, 960, 1020, 540, 880, t, { pow: 0.25 + 0.95 * k });
    bz(ctx, t, { x: 960, y: 1010, s: 0.86, pose: ['yawn', 'power', k], expr: ['yawn', 'annoyed', k] });
    B.slam(ctx, '39 YEARS', 420, 520, 98, lt - 0.05, { hold: 1.5, rot: -0.06 });
    B.slam(ctx, 'OF SLUMBER', 1520, 520, 82, lt - 0.75, { hold: 1.2, rot: 0.05, col: 'white' });
  });
  // "Now I'm standing face-to-face with an overweight facade."
  B.shot('r1_03', (ctx, lt, p, t) => {
    const sl = U.ease.out(U.clamp(lt / 0.3));
    ctx.save(); U.poly(ctx, [[0, 0], [1060, 0], [860, H], [0, H]]); ctx.clip(); ctx.translate((sl - 1) * 500, 0);
    FX.space(ctx, t, { hue: 'purple', px: lt * 30 }); FX.aura(ctx, 500, 1250, 1000, 1400, t, { pow: 0.8 });
    bh(ctx, t, { x: 470, y: 610, s: 2.8, flip: true, expr: 'cold', look: [0.8, 0.1] });
    ctx.restore();
    ctx.save(); U.poly(ctx, [[1060, 0], [W, 0], [W, H], [860, H]]); ctx.clip(); ctx.translate((1 - sl) * 500, 0);
    ctx.fillStyle = '#bfe3f2'; ctx.fillRect(700, 0, 1300, H); Comic.dots(ctx, 780, 0, 1200, H, { color: '#3a7fb0', size: 22, alpha: 0.2 });
    ctx.fillStyle = '#d9a066'; ctx.fillRect(700, 850, 1300, 300); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(700, 850); ctx.lineTo(2000, 850); ctx.stroke();
    GF.cat(ctx, { x: 1470, y: 900, s: 1.8, flip: true, pose: 'hold', hold: 'lasagna', expr: 'smug', t });
    ctx.restore();
    ctx.lineCap = 'butt'; ctx.strokeStyle = '#0c0812'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(1064, -20); ctx.lineTo(856, H + 20); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
  });
  // "I sought a worthy rival, something capable of might,"
  B.shot('r1_04', (ctx, lt, p, t) => {
    B.cam(ctx, { x: 960, y: 560, z: 1.04, shake: 5 + 8 * p, t }, () => {
      B.waste(ctx, t, { pow: 1 });
      FX.aura(ctx, 1400, 990, 480, 820, t, { col: '#ff3a2a', col2: '#ffb070', pow: 1.15, seed: 4 });
      DB.saiyan(ctx, { x: 1400, y: 985, s: 0.95, who: 'goku', hair: 'red', pose: 'power', t });
      FX.aura(ctx, 520, 1000, 460, 820, t, { pow: 0.75 });
      bz(ctx, t, { x: 520, y: 990, s: 0.84, flip: true, pose: 'regal', expr: 'smirk' });
      FX.storm(ctx, 960, 560, 300, t, { n: 4, rate: 9 }); FX.glow(ctx, 960, 600, 440, '#ffffff', 0.22 + 0.2 * B.pulse(t));
    });
  });
  // "Not a creature inconvenienced by an ordinary flight." / "Of stairs."
  B.shot('r1_05', 'r1_06', (ctx, lt, p, t) => {
    const of = t >= s('r1_06') - 0.05;
    B.cosmos(ctx, t, { px: 200 + lt * 20, hue: 'blue' });
    B.vision(ctx, { x: 720, y: 500, w: 980, h: 600, rot: -0.025, t, pop: lt / 0.35, label: 'EARTH · LIVE' }, (c, w, h) => {
      room(c, w, h, '#d6cbf2', 0.82, '#b98a5a');
      GF.prop.stairs(c, { x: w * 0.68, y: h * 0.82, w: 540, h: 400, steps: 6 });
      GF.cat(c, { x: w * 0.2, y: h * 0.9, s: 0.86, pose: 'slump', expr: 'sad', t });
      GF.prop.sweat(c, { x: w * 0.2 + 240, y: h * 0.9 - 240, t, s: 1.3 });   /* off his brow on the stairs side, clear of the ears and of the thought bubble's trail */
      if (lt > 1.1) Comic.bubble(c, { kind: 'thought', text: 'Maybe tomorrow.', x: w * 0.3, y: 40, w: 300, size: 36, tail: [w * 0.26, h * 0.4], grow: U.ease.outBack(U.clamp((lt - 1.1) / 0.25)) });
    });
    bz(ctx, t, { x: 1570, y: 1060, s: 0.8, pose: of ? WAVE : 'cross', expr: of ? 'bored' : 'annoyed', look: [-0.8, 0.2] });
    if (of) B.slam(ctx, 'OF STAIRS.', 1480, 230, 92, t - s('r1_06'), { col: 'white', hold: 0.9, rot: 0.04 });
  });
  // "With a flick of my finger, a Super Saiyan fell,"
  B.shot('r1_07', (ctx, lt, p, t) => {
    const tf = wS('r1_07', 5) - s('r1_07'), d = lt - tf;
    const px = d > 0 ? Math.min(d, 1) * 140 : 0, sh = d > 0 ? Math.max(0, 28 * (1 - d / 0.6)) : 0;
    B.cam(ctx, { x: 960 + px, y: 560, z: Math.max(1.03, (966 + sh) / (960 - px)), shake: sh, t }, () => {   // zoom in as the camera pans so the backdrop always fills the right edge
      B.waste(ctx, t, { pow: 0.7 });
      if (d > 0) FX.streaks(ctx, t, { col: '#ffe9a0', n: 26 });
      bz(ctx, t, { x: 520, y: 990, s: 0.84, flip: true, pose: ['stand', 'flick', U.ease.out(U.clamp((d + 0.24) / 0.2))], expr: 'bored' });
      if (d < 0) { FX.aura(ctx, 1280, 990, 440, 780, t, { col: '#ffd23a', col2: '#fff6b0', pow: 1.1, seed: 2 }); DB.saiyan(ctx, { x: 1280, y: 985, s: 0.9, who: 'goku', hair: 'gold', pose: 'power', t }); }
      else {
        DB.saiyan(ctx, { x: 1280 + d * 2400, y: 985 - d * 560 + d * d * 320, s: 0.9 * (1 - Math.min(d, 1) * 0.25), who: 'goku', hair: d > 0.22 ? 'black' : 'gold', pose: 'hit', t });
        FX.ring(ctx, 880, 600, d * 1500, 1 - d * 1.5, {});
      }
    });
    if (d >= 0) FX.impact(ctx, d, { x: 880, y: 600 });
  });
  // "You get frightened by a veterinarian's personnel."
  B.shot('r1_08', (ctx, lt, p, t) => {
    B.cosmos(ctx, t, { px: 420 + lt * 20 });
    B.vision(ctx, { x: 1190, y: 490, w: 900, h: 600, rot: 0.02, t, pop: lt / 0.3, label: 'EARTH · THE VET' }, (c, w, h) => {
      room(c, w, h, '#bfeedd', 0.84, '#9fb8c8');
      GF.prop.table(c, { x: w * 0.36, y: h * 0.73, w: 420, h: 26, color: '#dfe6ea', legs: h * 0.11 - 22 });
      GF.cat(c, { x: w * 0.36, y: -8 + 445 * 0.8, s: 0.8, pose: 'cling', expr: 'shock', t });   /* claws hooked just above the panel's top edge, so his dangling feet hang clear of the table instead of sinking into it */
      const jab = Math.sin(t * 9) * 8;
      U.rrect(c, w * 0.74 + jab, h * 0.47, w * 0.4, 84, 30); GF.ink(c, '#ffffff', 9);
      GF.prop.syringe(c, { x: w * 0.74 - 80 + jab, y: h * 0.47 + 12, s: 1.5, rot: Math.PI, t });
      U.ell(c, w * 0.74 + jab, h * 0.47 + 42, 46, 40); GF.ink(c, '#9fd0e8', 9);   /* the gloved fist closes over the barrel's back end (drawn after the syringe) */
      Comic.sfx(c, 'YEEOW!', w * 0.74, 120, { size: 92, rot: 0.07, fill: '#ff5a3c', at: s('r1_08') + 0.45, t });
    });
    bh(ctx, t, { x: 300, y: 610, s: 2.8, flip: true, expr: 'smirk', look: [0.8, -0.2] });
  });
  // "I've brought monarchs to their knees, made their kingdoms disappear,"
  B.shot('r1_09', (ctx, lt, p, t) => {
    const k2 = U.smooth(U.inv(1.35, 2.6, lt));
    B.cam(ctx, { x: 960, y: U.lerp(556, 530, p), z: 1.04 }, () => {   // framed so his ear tips stay under the letterbox
      FX.sky(ctx, t, { y: 800, c1: '#1a0612', c2: '#6a1c2a', c3: '#e08a4a', speed: 1 }); FX.glow(ctx, 960, 760, 900, '#ffb060', 0.3);
      [[250, 1], [1670, 2]].forEach(([cx, sd]) => { ctx.save(); ctx.globalAlpha = 1 - k2; castle(ctx, cx, 804, 1.25); ctx.restore(); FX.dustAway(ctx, cx - 210, 400, 420, 400, k2, { seed: sd, col: '#ffc890', n: 160 }); });
      FX.ground(ctx, t, { y: 800, glow: 0.5 });
      FX.aura(ctx, 960, 850, 520, 880, t, { pow: 0.85 });
      bz(ctx, t, { x: 960, y: 850, s: 0.74, pose: 'regal', expr: 'cold', rim: '#ffb060' });
      [[400, 0], [730, 0], [1200, 1], [1520, 1]].forEach(([x, f], i) => {
        const a = DB.saiyan(ctx, { x, y: 1090, s: 0.74, who: i % 2 ? 'vegeta' : 'goku', hair: 'black', pose: 'kneel', sil: '#0b0512', flip: !!f, t: 0 });
        ctx.save(); ctx.translate(a.head[0], a.head[1] - 86); ctx.rotate((f ? 1 : -1) * 0.25); B.crown(ctx, 0, 0, 0.95, '#e8b83a'); ctx.restore();
      });
    });
  });
  // "While a bathroom scale is apparently your greatest fear."
  B.shot('r1_10', (ctx, lt, p, t) => {
    B.cosmos(ctx, t, { px: 600 + lt * 20, hue: 'blue' });
    B.vision(ctx, { x: 710, y: 490, w: 900, h: 600, rot: -0.02, t, pop: lt / 0.3, label: 'EARTH · 6:00 AM' }, (c, w, h) => {
      room(c, w, h, '#fbd2aa', 0.8, '#8fc3c9');
      c.strokeStyle = 'rgba(28,19,11,0.25)'; c.lineWidth = 3; for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(i * w / 7, h * 0.8); c.lineTo(i * w / 7 - 60 + i * 18, h); c.stroke(); }
      GF.prop.scale(c, { x: w * 0.42, y: h * 0.93, s: 1.7, needle: (lt * 1.9) % 1 });
      GF.cat(c, { x: w * 0.42, y: h * 0.93 - 92, s: 0.92, pose: 'stand', expr: 'shock', hair: 1, t });
      Comic.sfx(c, 'CREEEAK', w * 0.8, h * 0.72, { size: 70, rot: -0.1, fill: '#ffd23f', at: s('r1_10') + 0.5, t });
      if (lt > 1.2) Comic.bubble(c, { kind: 'speech', text: 'One at a time, please!', x: w * 0.62, y: 50, w: 300, size: 34, tail: [w * 0.555, h * 0.86], grow: U.ease.outBack(U.clamp((lt - 1.2) / 0.25)) });   /* the scale talks: tail lands on its right end, clear of his arm */
    });
    bz(ctx, t, { x: 1560, y: 1060, s: 0.8, pose: 'shrug', expr: 'smirk', look: [-0.8, 0.1] });
  });
  // "I could pulverize your planet without rising from my seat,"
  B.shot('r1_11', (ctx, lt, p, t) => {
    const d = lt - (wS('r1_11', 2) - s('r1_11') + 0.2), cr = U.clamp(d / 1.1);
    B.cam(ctx, { x: U.lerp(1060, 1000, p), y: U.lerp(570, 500, U.ease.inOut(p)), z: U.lerp(1.02, 1.2, U.ease.inOut(p)), shake: d > 0 ? 16 * Math.max(0, 1 - d / 0.8) : 0, t }, () => {
      B.hall(ctx, t, { winX: -270 });
      ctx.save(); U.circ(ctx, 690, 330, 198); ctx.clip(); ctx.fillStyle = '#0a0618'; ctx.fillRect(480, 120, 420, 420); FX.stars(ctx, t, { n: 160, a: 0.9, seed: 4 });
      FX.planet(ctx, 690, 330, 118, { col: '#3a8ad6', col2: '#2e8a4a', crack: cr, seed: 5 }); if (d > 0) FX.glow(ctx, 690, 330, 320 * cr, '#ffb0ff', 0.8 * (1 - cr * 0.4)); ctx.restore();
      B.throne(ctx, 1260, 960, 0.85);
      const a = bz(ctx, t, { x: 1260, y: 960, s: 0.85, pose: 'sit', expr: d > 0.2 ? 'smirk' : 'bored', look: [-0.8, -0.1] });
      if (d > 0 && d < 0.7) FX.ring(ctx, a.handL[0], a.handL[1], d * 420, 1 - d / 0.7, { sy: 0.4 });
      if (d > 0 && d < 0.9) label(ctx, 'tap.', a.handL[0] - 130, a.handL[1] - 60 - d * 30, 54, 1 - d / 0.9, { font: 'Anton', weight: 400, col: '#ffffff' });
    });
    if (d >= 0) FX.flash(ctx, 0.6 * (1 - d / 0.3), '#f0c8ff');
  });
  // "Yet you cannot be persuaded to pursue the mice you meet."
  B.shot('r1_12', (ctx, lt, p, t) => {
    B.cosmos(ctx, t, { px: 800 + lt * 20 });
    B.vision(ctx, { x: 1200, y: 490, w: 900, h: 600, rot: 0.02, t, pop: lt / 0.3, label: 'EARTH · LIVE' }, (c, w, h) => {
      room(c, w, h, '#c3e6b6', 0.8, '#d9a066');
      GF.cat(c, { x: w * 0.3, y: h * 0.93, s: 0.92, pose: 'lieside', expr: 'smug', t });
      GF.mouse(c, { x: w * 0.82, y: h * 0.93, s: 1.6, flip: true, pose: 'wave', t });
      if (lt > 0.6) Comic.bubble(c, { kind: 'speech', text: 'Morning, Garfield!', x: w * 0.56, y: h * 0.36, w: 300, size: 32, tail: [w * 0.8, h * 0.635], grow: U.ease.outBack(U.clamp((lt - 0.6) / 0.25)) });   /* stops just above the mouse's head instead of stabbing its ear */
      if (lt > 1.5) Comic.bubble(c, { kind: 'thought', text: 'Chasing is cardio.', x: w * 0.05, y: 34, w: 330, size: 34, tail: [w * 0.3, h * 0.5], grow: U.ease.outBack(U.clamp((lt - 1.5) / 0.25)) });
    });
    bh(ctx, t, { x: 300, y: 610, s: 2.8, flip: true, expr: 'annoyed', look: [0.8, -0.1] });
  });
  // "You're a failure as a feline, an embarrassment in fur,"
  B.shot('r1_13', (ctx, lt, p, t) => {
    B.cam(ctx, { x: 960, y: 540, z: 1.0 + 0.06 * p, shake: 4, t }, () => {
      ctx.fillStyle = '#12041e'; ctx.fillRect(-200, -200, W + 400, H + 400); FX.space(ctx, t, { hue: 'red', px: lt * 60 });
      FX.speed(ctx, 640, 460, t, { col: '#ff9060', n: 50, inner: 400, a: 0.45 });
      FX.aura(ctx, 640, 1120, 660, 1040, t, { pow: 1, col: '#c02060', col2: '#ff80a0' });
      bz(ctx, t, { x: 640, y: 1110, s: 1.05, flip: true, pose: 'point', expr: 'angry' });
    });
    B.slam(ctx, 'FAILURE', 1400, 330, 170, lt - (wS('r1_13', 2) - s('r1_13')), { col: 'red', font: 'Anton', rot: -0.07, hold: 2.3 });
    B.slam(ctx, 'AS A FELINE', 1420, 500, 88, lt - (wS('r1_13', 5) - s('r1_13')), { col: 'white', font: 'Anton', rot: -0.07, hold: 1.4 });
  });
  // "Even Champa has ambition when his appetite's incurred."
  B.shot('r1_14', (ctx, lt, p, t) => {
    B.cosmos(ctx, t, { hue: 'gold', px: lt * 30, planets: false });
    FX.glow(ctx, 620, 600, 700, '#ffb040', 0.25);
    DB.champa(ctx, { x: 640, y: 1010, s: 1.25, eat: true, expr: 'grin', t, talk: 0.5 + 0.5 * Math.sin(t * 14) });
    ctx.fillStyle = '#2e1a10'; for (const lx of [150, 470]) ctx.fillRect(lx, 900, 26, 200);   // a little banquet table under the puddings, not a floating tray
    ctx.fillStyle = '#4a2a1a'; U.rrect(ctx, 120, 880, 400, 46, 10); ctx.fill(); ctx.fillStyle = '#e8b83a'; ctx.fillRect(120, 880, 400, 8);
    [0, 1, 2, 3, 4].forEach((i) => DB.pudding(ctx, { x: 190 + (i % 3) * 110 + (i > 2 ? 55 : 0), y: i > 2 ? 792 : 880, s: 1.25 }));
    bz(ctx, t, { x: 1500, y: 1050, s: 0.82, pose: WAVE, expr: 'annoyed', look: [-0.9, 0.1] });
    const a = U.clamp((lt - 0.3) / 0.3);
    const nx = 862;   // name plate sits in the clear sky between Champa and Beerus (it used to cover Champa's ear and drumstick)
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(12,6,24,0.8)'; U.rrect(ctx, nx, 150, 560, 104, 10); ctx.fill(); ctx.fillStyle = '#e8b83a'; ctx.fillRect(nx, 150, 10, 104); ctx.restore(); }
    label(ctx, 'CHAMPA', nx + 30, 186, 44, a, { align: 'left' }); label(ctx, 'GOD OF DESTRUCTION · UNIVERSE 6', nx + 30, 230, 22, a, { align: 'left', col: '#e9dcff', ls: 3 });
  });
  // "I have witnessed civilizations blossom into dust,"
  B.shot('r1_15', (ctx, lt, p, t) => {
    const g = U.ease.out(U.clamp(lt / 1.1)), k2 = U.smooth(U.inv(1.4, 2.7, lt));
    FX.space(ctx, t, { hue: 'purple', px: lt * 20 });
    U.fade(ctx, 0.9, (c) => { const hd = Beerus.head(c, { x: 960, y: 450, s: 5.0, sil: '#1a0c30', expr: 'cold', t, neck: false }); hd.eyes(c, 1); });
    FX.planet(ctx, 960, 1620, 800, { col: '#3a8ad6', col2: '#2e8a4a', seed: 7 });
    ctx.save(); ctx.globalAlpha = 1 - k2;
    for (let i = -9; i <= 9; i++) {
      const a = i * 0.052, hgt = g * (40 + U.hash(i * 3.1 + 5) * 190) * (1 - Math.abs(i) / 16);
      ctx.save(); ctx.translate(960 + Math.sin(a) * 800, 1620 - Math.cos(a) * 800); ctx.rotate(a);
      ctx.fillStyle = i % 3 ? '#f2e6ff' : '#ffd98a'; ctx.fillRect(-15, -hgt, 30, hgt + 6);
      if (i % 2 === 0) { ctx.beginPath(); ctx.moveTo(-15, -hgt); ctx.lineTo(0, -hgt - 34 * g); ctx.lineTo(15, -hgt); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
    FX.glow(ctx, 960, 800, 600, '#ffe0b0', 0.25 * g * (1 - k2));
    FX.dustAway(ctx, 460, 560, 1000, 320, k2, { n: 240, col: '#ffd0a0', dir: [0.3, -1] });
  });
  // "When existence grows monotonous, destruction is a must."
  B.shot('r1_16', (ctx, lt, p, t) => {
    const td = wS('r1_16', 4) - s('r1_16'), d = lt - td;
    B.cam(ctx, { x: 960, y: 540, z: 1.02, shake: d > 0 ? 22 * Math.max(0, 1 - d / 0.9) : 0, t }, () => {
      B.cosmos(ctx, t, { px: lt * 30, planets: false });
      if (d < 0.45) FX.planet(ctx, 1480, 380, 170, { col: '#d0704a', col2: '#8a3a2a', seed: 4, crack: U.clamp(d / 0.4), ring: 1 });
      if (d > 0) { FX.glow(ctx, 1480, 380, 760 * Math.min(1, d * 2), '#ffb0ff', Math.max(0, 1 - d / 1.2)); FX.ring(ctx, 1480, 380, d * 1100, 1 - d, {}); FX.dustAway(ctx, 1290, 190, 380, 380, U.clamp(d / 1.3), { n: 220 }); }
      const k = U.smooth(U.inv(td - 0.75, td - 0.2, lt));
      const a = bz(ctx, t, { x: 620, y: 1040, s: 0.86, flip: true, pose: ['yawn', 'flick', k], expr: ['yawn', 'bored', k] });
      if (d > -0.12 && d < 0.14) { FX.bolt(ctx, a.handL[0], a.handL[1], 1480, 380, 3, { w: 7, col: '#ffffff' }); FX.glow(ctx, a.handL[0], a.handL[1], 120, '#ff9af4', 0.9); }
    });
    if (d >= 0) FX.impact(ctx, d, { x: 1480, y: 380 });
  });
  // "You mistake my lack of interest for an inability,"
  B.shot('r1_17', (ctx, lt, p, t) => {
    const ws = Show.L('r1_17').words, d = lt - (ws[ws.length - 1].s - s('r1_17')), k = U.clamp(d / 0.08);
    ctx.fillStyle = '#0a0418'; ctx.fillRect(0, 0, W, H); FX.space(ctx, t, { hue: 'purple', dim: 0.4 });
    B.cam(ctx, { x: 960, y: 540, z: 1 + 0.08 * p + (d > 0 ? 0.12 * U.ease.out(U.clamp(d / 0.25)) : 0), shake: d > 0 ? 12 * Math.max(0, 1 - d / 0.5) : 0, t }, () => {
      Beerus.head(ctx, { x: 960, y: 600, s: 6.6, expr: ['sleepy', 'cold', k], t, talk: mouth(t) * 0.5, blink: false, neck: false });
    });
    if (d > 0) { FX.speed(ctx, 960, 480, t, { col: '#e0b0ff', n: 40, inner: 560, a: 0.5 * Math.max(0, 1 - d / 0.9) }); FX.flash(ctx, 0.7 * (1 - d / 0.25)); }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 170); ctx.fillRect(0, 890, W, 190);
  });
  // "There's a difference between weakness and divine tranquility."
  B.shot('r1_18', (ctx, lt, p, t) => {
    B.cam(ctx, { x: 960, y: 540, z: U.lerp(1.16, 1.0, U.ease.out(p)) }, () => {
      FX.space(ctx, t, { hue: 'blue', px: lt * 15 }); FX.rays(ctx, 960, 470, t, { a: 0.22, col: '#fff0b0', n: 18 });
      [0, 1, 2].forEach((i) => FX.ring(ctx, 960, 620, 240 + i * 160 + ((t * 50) % 160), 0.26 - i * 0.07, { sy: 0.32 }));
      FX.rocks(ctx, t, { n: 12, area: [160, 180, 1600, 720], rise: 14, size: 40 });
      FX.aura(ctx, 960, 900, 520, 780, t, { pow: 0.7, col: '#ffd86a', col2: '#fff6d0', speed: 0.5 });
      bz(ctx, t, { x: 960, y: 950 + Math.sin(t * 1.4) * 10, s: 0.84, pose: 'float', expr: 'serene' });
    });
  });
  // "You torment a witless puppy just to satisfy your pride,"
  B.shot('r1_19', (ctx, lt, p, t) => {
    const tk = wS('r1_19', 4) - s('r1_19'), d = lt - tk;
    B.cosmos(ctx, t, { px: 1000 + lt * 20 });
    B.vision(ctx, { x: 730, y: 490, w: 1000, h: 600, rot: -0.02, t, pop: lt / 0.3, label: 'EARTH · LIVE' }, (c, w, h) => {
      room(c, w, h, '#fbe58c', 0.86, '#d9a066');
      const ty = h * 0.64;
      GF.prop.table(c, { x: w * 0.42, y: ty, w: 660, h: 28, color: '#b9814a', legs: h * 0.86 - ty - 24 });   // the kitchen table, legs down to the floor
      if (d < 0) { GF.dog(c, { x: w * 0.58, y: ty, s: 0.78, pose: 'sit', t }); GF.cat(c, { x: w * 0.27, y: ty, s: 0.74, pose: 'stand', expr: 'sly', t }); }
      else {
        const q = Math.min(d, 1.6);
        GF.cat(c, { x: w * 0.33, y: ty, s: 0.74, pose: d < 0.7 ? 'kick' : 'smug', expr: 'grin', t });
        GF.dog(c, { x: w * 0.6 + q * 560, y: ty - q * 300 + q * q * 330, s: 0.78, pose: 'air', rot: q * 5, expr: 'dizzy', t });
        Comic.sfx(c, 'PUNT!', w * 0.66, 130, { size: 120, at: s('r1_19') + tk, t, fill: '#ff5a3c' });
      }
    });
    bz(ctx, t, { x: 1600, y: 1060, s: 0.8, pose: 'cross', expr: 'cold', look: [-0.8, 0] });
  });
  // "How impressive! Such a challenge when your victim cannot hide."
  B.shot('r1_20', (ctx, lt, p, t) => {
    const b = Show.beat(t), clap = Math.sin(Math.min(1, b.ph * 2.4) * Math.PI);
    B.cam(ctx, { x: 960, y: 430, z: 1.42 + 0.05 * p }, () => {
      B.hall(ctx, t, { px: 60, dim: 0.2 });
      B.slam(ctx, 'HOW IMPRESSIVE!', 960, 150, 66, lt - 0.05, { col: 'white', hold: 1.1 });   // behind him: the ears stand in front of the title
      bz(ctx, t, { x: 960, y: 1070, s: 0.9, pose: ['clap', 'stand', 0.26 * (1 - clap)], expr: 'smirk' });
    });
  });
  // "Your teddy bear, your television, your pathetic little throne,"
  B.shot('r1_21', (ctx, lt, p, t) => {
    const s0 = s('r1_21'), t1 = wS('r1_21', 0) - s0, t2 = wS('r1_21', 3) - s0, t3 = wS('r1_21', 5) - s0;
    B.cosmos(ctx, t, { px: 1200 + lt * 20, planets: false });
    B.vision(ctx, { x: 360, y: 470, w: 500, h: 470, rot: -0.05, t, pop: (lt - t1) / 0.25, seed: 1, label: 'EXHIBIT A' }, (c, w, h) => { room(c, w, h, '#f8c9d2', 0.82, '#d9a066'); GF.teddy(c, { x: w / 2, y: h * 0.9, s: 2.0, t }); });
    B.vision(ctx, { x: 960, y: 510, w: 500, h: 470, rot: 0.02, t, pop: (lt - t2) / 0.25, seed: 2, label: 'EXHIBIT B' }, (c, w, h) => { room(c, w, h, '#bfe3f2', 0.82, '#d9a066'); GF.prop.tv(c, { x: w / 2, y: h * 0.9, s: 1.15, on: 1, t }); });
    B.vision(ctx, { x: 1560, y: 470, w: 500, h: 470, rot: 0.05, t, pop: (lt - t3) / 0.25, seed: 3, label: 'EXHIBIT C' }, (c, w, h) => {
      room(c, w, h, '#c3e6b6', 0.82, '#d9a066');
      GF.prop.armchair(c, { x: w / 2, y: h * 0.94, s: 1.0, layer: 'back' }); GF.cat(c, { x: w / 2 - 10, y: h * 0.94 - 120, s: 0.66, pose: 'sit', expr: 'smug', t }); GF.prop.armchair(c, { x: w / 2, y: h * 0.94, s: 1.0, layer: 'front' });
    });
  });
  // "Without that human feeding you, how long would you last alone?"
  B.shot('r1_22', (ctx, lt, p, t) => {
    const d = lt - (wS('r1_22', 5) - s('r1_22')), k = U.clamp(d / 1.0);
    B.cosmos(ctx, t, { px: 1400 + lt * 20 });
    B.vision(ctx, { x: 700, y: 490, w: 1000, h: 600, rot: -0.02, t, pop: lt / 0.3, label: 'EARTH · DINNER TIME' }, (c, w, h) => {
      room(c, w, h, '#fbd2aa', 0.86, '#c9955a');
      if (k < 1) U.fade(c, 1 - k, (c2) => GF.owner(c2, { x: w * 0.27, y: h * 0.99, s: 0.74, pose: 'hold', hold: 'lasagna', expr: 'happy', t }));   // fades as one solid figure
      if (k > 0) FX.dustAway(c, w * 0.08, h * 0.06, 420, 540, k, { n: 180, col: '#a050f0', blend: 'source-over' });
      GF.prop.bowl(c, { x: w * 0.52, y: h * 0.95, s: 1.0, full: 0, label: 'CAT' });
      GF.cat(c, { x: w * 0.76, y: h * 0.95, s: 0.84, flip: true, pose: 'stand', expr: k > 0.25 ? 'shock' : 'hungry', t });
      if (k > 0.6) Comic.bubble(c, { kind: 'thought', text: 'Jon?!', x: w * 0.5, y: 46, w: 200, size: 44, tail: [w * 0.7, h * 0.4], grow: U.ease.outBack(U.clamp((k - 0.6) / 0.2)) });
    });
    const a = bz(ctx, t, { x: 1640, y: 1080, s: 0.86, pose: ['stand', 'hakai', U.ease.out(U.clamp((d + 0.3) / 0.25))], expr: 'cold', look: [-0.8, 0] });
    if (d > -0.1) FX.glow(ctx, a.handL[0] - 20, a.handL[1], 170, '#c050ff', 0.75 * U.clamp((d + 0.1) / 0.2));
  });
  // "I am Beerus, Lord of Destruction, every world beneath my gaze,"
  B.shot('r1_23', (ctx, lt, p, t) => {
    const tl = wS('r1_23', 3) - s('r1_23');
    B.cam(ctx, { x: 960, y: U.lerp(600, 530, U.ease.out(p)), z: U.lerp(1.28, 1.02, U.ease.out(U.clamp(lt / 0.8))), shake: 5 + 6 * B.pulse(t), t }, () => {
      B.waste(ctx, t, { pow: 1.3 });
      FX.rays(ctx, 960, 420, t, { a: 0.14, col: '#e0a0ff' });
      FX.aura(ctx, 960, 1020, 620, 960, t, { pow: 1.25 });
      B.slam(ctx, 'LORD OF DESTRUCTION', 960, 210, 108, lt - tl, { hold: 2.2 });   // poster-style: the title sits behind his ears instead of slicing across them
      const a = bz(ctx, t, { x: 960, y: 1000, s: 0.9, pose: 'orb', expr: 'smirk', rim: '#e9a0ff' });
      const fc = [a.head[0], a.head[1] - 36, 136];   // lightning keeps off his face
      FX.orb(ctx, a.handL[0], a.handL[1] - 90, 80 + 10 * B.pulse(t), t, { avoid: fc });
      FX.storm(ctx, 960, 500, 620, t, { n: 5, avoid: fc }); FX.embers(ctx, t, { n: 70 });
    });
    FX.flash(ctx, 0.8 * (1 - lt / 0.3), '#f0c8ff');
  });
  // "You declare yourself exhausted after being up for days?" / "Hours?" / "Minutes?" / "Oh, forget it."
  Show.add(s('r1_24'), s('r1_28'), (ctx, lt, p, t) => {
    const fg = t >= s('r1_27') - 0.05, w24 = Show.L('r1_24').words;
    B.cam(ctx, { x: 960, y: 500, z: 1.1 }, () => {
      B.hall(ctx, t, { px: -80, dim: 0.3 });
      const chin = Object.assign({}, Beerus.POSES.chin, { L: Object.assign({}, Beerus.POSES.chin.L, { ikHead: [-28, 142] }) });   /* fist under the chin, not over the mouth he is talking with */
      bz(ctx, t, { x: 540, y: 1130, s: 1.0, flip: true, pose: fg ? [chin, 'facepalm', U.ease.out(U.clamp((t - s('r1_27') + 0.05) / 0.25))] : chin, expr: fg ? 'annoyed' : 'curious', look: [0.7, -0.1] });
      B.vision(ctx, { x: 1370, y: 400, w: 640, h: 430, rot: 0.03, t, pop: lt / 0.3, label: 'EARTH · LIVE' }, (c, w, h) => {
        room(c, w, h, '#d6cbf2', 0.76, '#d9a066');
        const up = t < s('r1_25');
        GF.prop.bed(c, { x: w * 0.42, y: h - 30, s: 1.25, layer: 'back' });
        GF.cat(c, { x: w * 0.4, y: h - 76, s: up ? 0.62 : 0.7, pose: up ? Object.assign({}, GF.POSES.yawn, { tail: 'none' }) : 'sleep', expr: up ? 'yawn' : 'asleep', t });   /* tail stays under the blanket (it poked out as a stray stub); near-equal scales so he doesn't grow when he drops off */
        GF.prop.bed(c, { x: w * 0.42, y: h - 30, s: 1.25, layer: 'front' });
        GF.prop.clock(c, { x: w * 0.86, y: h - 36, s: 1.15, t });
      });
    });
    const items = [['DAYS?', w24[w24.length - 1].s], ['HOURS?', s('r1_25')], ['MINUTES?', s('r1_26')]];
    items.forEach(([tx, at], i) => {
      const d = t - at; if (d < 0) return;
      const nx = items[i + 1], cut = nx ? t - nx[1] : t - s('r1_27'), x = 1380, y = 720 + i * 72, k = U.ease.outBack(U.clamp(d / 0.14));
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      label(ctx, tx, 0, 0, 66, cut > 0 ? 0.55 : 1, { font: 'Anton', weight: 400, col: '#ffffff', ls: 4 });
      if (cut > 0) { ctx.strokeStyle = '#ff3040'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-150, 6); ctx.lineTo(-150 + 300 * U.clamp(cut / 0.12), -6); ctx.stroke(); }
      ctx.restore();
    });
  });
  // "There's a reason I am feared throughout the universe, you see..."
  B.shot('r1_28', (ctx, lt, p, t) => {
    const rise = U.ease.out(U.clamp(lt / 1.7));
    B.cam(ctx, { x: 960, y: U.lerp(600, 530, U.ease.inOut(p)), z: 1.05, shake: 3 + 5 * p, t }, () => {
      FX.space(ctx, t, { hue: 'purple', px: lt * 20, dim: 0.2 });
      FX.aura(ctx, 960, 1150, 1500, 1100, t, { pow: 0.7, n: 30 });
      const hd = Beerus.head(ctx, { x: 960, y: 470 + (1 - rise) * 320, s: 5.4, sil: '#150826', expr: 'cold', t, neck: false });
      ctx.save(); ctx.globalAlpha = rise; hd.eyes(ctx, 1); ctx.restore();
      ctx.fillStyle = '#0c0616'; ctx.fillRect(-200, 985, W + 400, 300);
      const q = (x) => x + Math.sin(t * 38 + x) * 2.5;
      DB.shin(ctx, { x: q(320), y: 1010, s: 0.9, expr: 'worry', t });
      DB.saiyan(ctx, { x: q(650), y: 1010, s: 0.8, who: 'vegeta', hair: 'black', pose: 'kneel', t });
      DB.buu(ctx, { x: q(1010), y: 1010, s: 0.85, expr: 'shock', t });
      DB.quitela(ctx, { x: q(1330), y: 1010, s: 1.0, expr: 'strain', t });
      DB.zamasu(ctx, { x: q(1610), y: 1010, s: 0.7, t });
    });
  });
  // "Now, why don't you demonstrate / What makes you worth my energy?"
  Show.add(s('r1_29') - 0.1, 92.84, (ctx, lt, p, t) => {
    const g = U.clamp((t - s('r1_29')) / (92.5 - s('r1_29')));
    B.cam(ctx, { x: U.lerp(960, 880, g), y: U.lerp(560, 500, g), z: U.lerp(1.0, 1.32, g * g), shake: 4 + 24 * g * g, t }, () => {
      B.waste(ctx, t, { pow: 1 + g });
      FX.aura(ctx, 1080, 1020, 620, 960, t, { pow: 0.9 + 0.6 * g });
      const a = bz(ctx, t, { x: 1080, y: 1000, s: 0.9, pose: ['stand', 'hakai', U.ease.out(U.clamp(lt / 0.5))], expr: g > 0.45 ? 'grin' : 'smirk', rim: '#e9a0ff' });
      const r = 26 + 240 * g * g;
      const fc = [a.head[0], a.head[1] - 36, 136];
      FX.orb(ctx, a.handL[0] - r * 0.95, a.handL[1], r, t, { pow: 1, avoid: fc });
      FX.storm(ctx, a.handL[0] - r, a.handL[1], 200 + r * 1.6, t, { n: 4 + Math.floor(g * 5), rate: 10, avoid: fc });
      FX.embers(ctx, t, { n: 90, speed: 140 });
    });
  });
  // HAKAI — the blast swallows the frame; the flash is held so Round 2's page can drop in over it
  Show.add(92.5, 95.3, (ctx, lt, p, t) => {
    const k = U.clamp(lt / 0.32);
    if (k < 1) { const R = 260 + U.ease.in(k) * 2600, g = ctx.createRadialGradient(700, 520, R * 0.25, 700, 520, R); g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#ffd0ff'); g.addColorStop(1, 'rgba(176,48,240,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); FX.flash(ctx, k * k); return; }
    const d = lt - 0.32, wh = U.smooth(U.inv(0.9, 2.2, d));
    ctx.fillStyle = U.mixc('#ffffff', '#f3ead2', wh); ctx.fillRect(0, 0, W, H);
    if (d < 1.3) { FX.speed(ctx, 700, 520, t, { col: '#b030f0', n: 70, inner: 240 + d * 900, a: 0.55 * (1 - d / 1.3), rate: 18 }); FX.ring(ctx, 700, 520, 200 + d * 1600, 0.7 * (1 - d / 1.3), {}); }
  }, { z: 5 });

  B.frame(0, 92.9);
  Captions.auto(1);
})();
