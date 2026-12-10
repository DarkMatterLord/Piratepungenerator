/* dbcast.js — supporting Dragon Ball cast, simple but recognisable. Global: DB
   Every function: DB.<name>(ctx, o) with o.x, o.y = ground point (centre of feet), o.s scale, o.flip, o.t (idle motion),
   o.style 'anime' (default) | 'comic' (heavy black outline, for newspaper panels), o.sil colour → flat silhouette.
   Natural heights at s=1 (px):  whis 900 · champa 640 · saiyan 720 · buu 620 · zamasu 760 · zeno 300 · quitela 360 · shin 520
     DB.whis(ctx, {pose:'stand'|'chuckle'|'tap' (taps staff), ...})
     DB.champa(ctx, {expr: any Beerus expression name, eat: true → holding a drumstick, talk})
     DB.saiyan(ctx, {who:'goku'|'vegeta', hair:'gold'|'black'|'red'|'blue', pose:'stand'|'power'|'hit' (flung backwards)|'kneel'})
     DB.buu(ctx, {pudding: n cups stacked in his hands, expr:'happy'|'shock'})
     DB.zamasu(ctx, {}) · DB.zeno(ctx, {expr:'happy'|'blank'}) · DB.quitela(ctx, {expr:'smug'|'strain'}) · DB.shin(ctx, {expr:'calm'|'worry'})
   Returns {head:[x,y]} in caller coords. */
(function () {
  const TAU = Math.PI * 2;
  function setup(ctx, o) {
    const comic = o.style === 'comic', sil = o.sil, s = o.s === undefined ? 1 : o.s;
    const c = { lw: (comic ? 6.5 : 3.6) * (o.lw || 1), line: sil || (comic ? '#000' : '#1e1430'), comic, flat: !!sil, col: (h) => sil || h, shade: (h, d) => sil || (comic ? h : d) };
    ctx.save(); ctx.translate(o.x || 0, o.y || 0); ctx.scale((o.flip ? -1 : 1) * s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    return c;
  }
  const W2 = (o, p) => [(o.x || 0) + (o.flip ? -1 : 1) * p[0] * (o.s === undefined ? 1 : o.s), (o.y || 0) + p[1] * (o.s === undefined ? 1 : o.s)];
  const FS = (ctx, c, fill) => U.fs(ctx, c.col(fill), c.line, c.lw);
  function eyes(ctx, c, x, y, w, kind) {           // simple anime eyes; kind: 'calm' closed arcs, 'stern', 'dot', 'wide'
    if (c.flat) return;
    ctx.strokeStyle = c.line; ctx.fillStyle = c.line; ctx.lineWidth = c.lw * 0.8;
    for (const sg of [-1, 1]) {
      if (kind === 'calm') { ctx.beginPath(); ctx.arc(x + sg * w, y, w * 0.45, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
      else if (kind === 'dot') { U.circ(ctx, x + sg * w, y, w * 0.22); ctx.fill(); }
      else if (kind === 'wide') { U.ell(ctx, x + sg * w, y, w * 0.42, w * 0.55); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.fillStyle = c.line; U.circ(ctx, x + sg * w, y, w * 0.16); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x + sg * w * 0.45, y + w * 0.12); ctx.lineTo(x + sg * w * 1.5, y - w * 0.3); ctx.lineTo(x + sg * w * 1.4, y + w * 0.28); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.fillStyle = c.line; U.circ(ctx, x + sg * w * 0.95, y + w * 0.02, w * 0.17); ctx.fill(); ctx.lineWidth = c.lw * 1.2; ctx.beginPath(); ctx.moveTo(x + sg * w * 0.3, y - w * 0.1); ctx.lineTo(x + sg * w * 1.6, y - w * 0.62); ctx.stroke(); ctx.lineWidth = c.lw * 0.8; }
    }
  }
  function diamonds(ctx, c, x, y0, dy, cols) { if (c.flat) return; cols.forEach((col, i) => { const y = y0 + i * dy; U.poly(ctx, [[x, y - 15], [x + 10, y], [x, y + 15], [x - 10, y]]); ctx.fillStyle = col; ctx.fill(); }); }

  /* ---------------- Whis ---------------- */
  function whis(ctx, o) {
    o = o || {}; const c = setup(ctx, o), t = o.t || 0, bob = Math.sin(t * 1.2) * 6, pose = o.pose || 'stand';
    ctx.translate(0, bob - 10);
    const robe = '#7a2140', robeSh = '#5a1530', skin = '#a8dcec', hair = '#f2f6fa';
    // staff (held in viewer-right hand)
    const tap = pose === 'tap' ? Math.max(0, Math.sin(t * 6)) * 14 : 0, sx = 150, sTop = -880 - tap;
    ctx.strokeStyle = c.line; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(sx, sTop + 90); ctx.lineTo(sx, 6 - tap); ctx.stroke();
    ctx.strokeStyle = c.col('#3a3440'); ctx.lineWidth = 16 - c.lw * 1.6; ctx.beginPath(); ctx.moveTo(sx, sTop + 90); ctx.lineTo(sx, 6 - tap); ctx.stroke();
    U.circ(ctx, sx, sTop + 50, 34); FS(ctx, c, '#20283c');
    if (!c.flat) { ctx.fillStyle = 'rgba(120,220,255,0.75)'; U.circ(ctx, sx - 9, sTop + 40, 9); ctx.fill(); }
    ctx.strokeStyle = c.line; ctx.lineWidth = c.lw + 5; ctx.beginPath(); ctx.ellipse(sx, sTop + 50, 54, 15, -0.25, 0, TAU); ctx.stroke(); ctx.strokeStyle = c.col('#e8b83a'); ctx.lineWidth = 5; ctx.stroke();
    // robe body
    U.curve(ctx, [[-70, -640], [70, -640], [96, -420], [124, -20], [0, 0], [-124, -20], [-96, -420]], true, 0.35); FS(ctx, c, robe);
    if (!c.flat && !c.comic) { ctx.save(); ctx.clip(); ctx.fillStyle = robeSh; ctx.fillRect(40, -700, 200, 720); ctx.restore(); ctx.stroke(); }
    // tabard
    U.poly(ctx, [[-36, -470], [36, -470], [38, -200], [0, -164], [-38, -200]]); FS(ctx, c, '#16141f');
    if (!c.flat) { ctx.save(); U.poly(ctx, [[-36, -470], [36, -470], [38, -200], [0, -164], [-38, -200]]); ctx.clip(); ctx.strokeStyle = '#e8b83a'; ctx.lineWidth = 13; ctx.stroke(); ctx.restore(); }
    diamonds(ctx, c, 0, -410, 46, ['#fff', '#fff', '#f08020']);
    U.rrect(ctx, -84, -500, 168, 40, 14); FS(ctx, c, '#27408f');
    // arms: left tucked behind back, right holds staff (or raised to mouth for a chuckle)
    U.curve(ctx, [[-70, -630], [-118, -560], [-106, -440], [-60, -450], [-62, -560]], true, 0.4); FS(ctx, c, robe);
    if (pose === 'chuckle') { U.curve(ctx, [[60, -630], [116, -560], [70, -520], [24, -640], [40, -690], [72, -670]], true, 0.4); FS(ctx, c, robe); U.ell(ctx, 30, -690, 20, 26, -0.4); FS(ctx, c, skin); }
    else { U.curve(ctx, [[62, -632], [120, -590], [168, -500], [150, -440], [104, -470], [70, -540]], true, 0.4); FS(ctx, c, robe); U.circ(ctx, sx, -458, 24); FS(ctx, c, skin); }
    // neck + head
    ctx.beginPath(); ctx.moveTo(-18, -640); ctx.lineTo(-15, -700); ctx.lineTo(15, -700); ctx.lineTo(18, -640); ctx.closePath(); FS(ctx, c, skin);
    U.curve(ctx, [[0, -820], [44, -806], [56, -760], [44, -712], [0, -676], [-44, -712], [-56, -760], [-44, -806]], true); FS(ctx, c, skin);
    // tall swept hair
    U.curve(ctx, [[-56, -770], [-64, -830], [-40, -900], [8, -960], [46, -940], [30, -900], [62, -870], [58, -800], [40, -810], [0, -822], [-36, -806]], true, 0.45); FS(ctx, c, hair);
    if (!c.flat) {
      eyes(ctx, c, 0, -752, 22, pose === 'chuckle' ? 'calm' : 'stern');
      ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8; ctx.beginPath(); ctx.arc(0, -716, 16, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    }
    // halo ring around the shoulders
    ctx.strokeStyle = c.line; ctx.lineWidth = 20 + c.lw; ctx.beginPath(); ctx.ellipse(0, -640, 128, 40, 0, -0.15 * Math.PI, 1.15 * Math.PI); ctx.stroke();
    ctx.strokeStyle = c.col('#8fdcff'); ctx.lineWidth = 20 - c.lw; ctx.beginPath(); ctx.ellipse(0, -640, 128, 40, 0, -0.15 * Math.PI, 1.15 * Math.PI); ctx.stroke();
    ctx.restore(); return { head: W2(o, [0, -760 + bob]), orb: W2(o, [sx, sTop + 40 + bob]) };
  }

  /* ---------------- Champa (Beerus's stout twin) ---------------- */
  function champa(ctx, o) {
    o = o || {}; const c = setup(ctx, o), t = o.t || 0, P = Beerus.PAL, br = Math.sin(t * 2) * 4;
    const skin = c.comic ? '#a88ad6' : P.skin, pants = '#c8323c';
    // tail
    ctx.strokeStyle = c.line; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-60, -200); ctx.bezierCurveTo(-220, -200, -260, -60 + Math.sin(t * 1.4) * 30, -200, -20); ctx.stroke(); ctx.strokeStyle = c.col(skin); ctx.lineWidth = 22 - c.lw * 2; ctx.stroke();
    // legs + boots
    for (const sg of [-1, 1]) { U.curve(ctx, [[sg * 30, -230], [sg * 150, -210], [sg * 150, -70], [sg * 96, -40], [sg * 44, -60]], true, 0.4); FS(ctx, c, pants); ctx.beginPath(); ctx.moveTo(sg * 60, -50); ctx.lineTo(sg * 56, 0); ctx.lineTo(sg * 170, 0); ctx.quadraticCurveTo(sg * 170, -30, sg * 120, -50); ctx.closePath(); FS(ctx, c, P.boot); U.rrect(ctx, sg * 92 - 44, -62, 88, 18, 8); FS(ctx, c, P.gold); }
    // big belly
    U.ell(ctx, 0, -330 - br * 0.3, 190 + br, 170); FS(ctx, c, skin);
    if (!c.flat && !c.comic) { ctx.save(); ctx.clip(); ctx.fillStyle = P.skinSh; U.ell(ctx, 110, -280, 160, 190); ctx.fill(); ctx.restore(); U.ell(ctx, 0, -330 - br * 0.3, 190 + br, 170); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; ctx.stroke(); }
    if (!c.flat) { ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.7; ctx.beginPath(); ctx.arc(0, -250, 10, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke(); }
    U.curve(ctx, [[-150, -238], [0, -180], [150, -238], [140, -200], [0, -150], [-140, -200]], true, 0.4); FS(ctx, c, '#27408f');
    U.poly(ctx, [[-34, -176], [34, -176], [36, -70], [0, -40], [-36, -70]]); FS(ctx, c, P.tabard); diamonds(ctx, c, 0, -138, 40, ['#fff', '#f08020']);
    // arms
    for (const sg of [-1, 1]) {
      const eat = o.eat && sg < 0;
      ctx.strokeStyle = c.line; ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(sg * 150, -420); if (eat) ctx.quadraticCurveTo(sg * 250, -360, sg * 130, -520); else ctx.quadraticCurveTo(sg * 236, -360, sg * 200, -270); ctx.stroke(); ctx.strokeStyle = c.col(skin); ctx.lineWidth = 50 - c.lw * 2; ctx.stroke();
      const hx = eat ? sg * 130 : sg * 200, hy = eat ? -520 : -270;
      if (eat) { ctx.save(); ctx.translate(hx, hy - 20); ctx.rotate(-0.5); U.rrect(ctx, -10, -90, 20, 90, 8); FS(ctx, c, '#f4ecd8'); U.ell(ctx, 0, -110, 46, 56); FS(ctx, c, '#a8581c'); ctx.restore(); }
      U.circ(ctx, hx, hy, 34); FS(ctx, c, skin); U.rrect(ctx, hx - 30, hy + (eat ? 30 : -62), 60, 24, 8); FS(ctx, c, P.gold);
    }
    // collar
    ctx.beginPath(); ctx.ellipse(0, -470, 168, 78, 0, 0, TAU); FS(ctx, c, P.collar);
    if (!c.flat) { ctx.save(); ctx.clip(); ctx.fillStyle = P.blue; for (let i = 0; i < 9; i++) { if (i === 4) continue; const a0 = (18 + i * 16.2) * Math.PI / 180, a1 = a0 + 0.15; ctx.beginPath(); ctx.moveTo(Math.cos(a0) * 80, -480 + Math.sin(a0) * 34); ctx.lineTo(Math.cos(a0) * 150, -470 + Math.sin(a0) * 68); ctx.lineTo(Math.cos(a1) * 150, -470 + Math.sin(a1) * 68); ctx.lineTo(Math.cos(a1) * 80, -480 + Math.sin(a1) * 34); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = '#f4f4f8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, -470, 160, 70, 0, 0, TAU); ctx.stroke(); U.poly(ctx, [[0, -428], [14, -410], [0, -392], [-14, -410]]); ctx.fillStyle = '#f08020'; ctx.fill(); ctx.restore(); }
    ctx.restore();
    // head: Beerus's head, widened
    const s = o.s === undefined ? 1 : o.s, hx = (o.x || 0), hy = (o.y || 0) - 560 * s;
    ctx.save(); ctx.translate(hx, hy); ctx.scale(1.28, 1); Beerus.head(ctx, { x: 0, y: 0, s: s * 0.95, flip: o.flip, expr: o.expr || 'grin', talk: o.talk, t, style: o.style, sil: o.sil, neck: false, turn: -0.15, lw: o.lw }); ctx.restore();
    return { head: [hx, hy] };
  }

  /* ---------------- Saiyan warrior (Goku / Vegeta builds) ---------------- */
  function saiyan(ctx, o) {
    o = o || {}; const c = setup(ctx, o), t = o.t || 0, who = o.who || 'goku', pose = o.pose || 'stand';
    const hairC = { gold: '#ffd93a', black: '#16141c', red: '#e8324a', blue: '#3ab8f0', pink: '#ff8ad8' }[o.hair || 'gold'], skin = '#f2c8a0';
    const gi = who === 'vegeta' ? '#27408f' : '#f07a1c', under = who === 'vegeta' ? '#f4f4f8' : '#27408f', boot = who === 'vegeta' ? '#f4f4f8' : '#27408f';
    if (pose === 'hit') { ctx.translate(0, -330); ctx.rotate(-1.05); ctx.translate(0, 330); }
    if (pose === 'kneel') ctx.translate(0, 120);
    const sp = pose === 'power' ? 34 : 20, kn = pose === 'kneel';
    // legs
    for (const sg of [-1, 1]) {
      const fx = sg * (46 + sp), ky = kn ? -160 : -180;
      ctx.strokeStyle = c.line; ctx.lineWidth = 66; ctx.beginPath(); ctx.moveTo(sg * 34, -340); ctx.lineTo(sg * (44 + sp * 0.7) + (kn ? sg * 30 : 0), ky); ctx.lineTo(fx, kn ? -120 : -40); ctx.stroke(); ctx.strokeStyle = c.col(gi); ctx.lineWidth = 66 - c.lw * 2; ctx.stroke();
      if (!kn) { ctx.beginPath(); ctx.moveTo(fx - 34, -70); ctx.lineTo(fx - 36, 0); ctx.lineTo(fx + sg * 62, 0); ctx.quadraticCurveTo(fx + sg * 58, -34, fx + 34, -70); ctx.closePath(); FS(ctx, c, boot); }
    }
    // torso
    U.curve(ctx, [[-92, -590], [92, -590], [84, -460], [58, -330], [-58, -330], [-84, -460]], true, 0.35); FS(ctx, c, gi);
    if (!c.flat) { if (who === 'vegeta') { U.curve(ctx, [[-96, -596], [96, -596], [78, -470], [-78, -470]], true, 0.3); FS(ctx, c, '#f4f4f8'); U.rrect(ctx, -50, -470, 100, 70, 10); FS(ctx, c, '#e8c860'); } else { ctx.beginPath(); ctx.moveTo(-40, -596); ctx.lineTo(0, -500); ctx.lineTo(40, -596); ctx.closePath(); FS(ctx, c, under); } }
    U.rrect(ctx, -64, -352, 128, 30, 8); FS(ctx, c, who === 'vegeta' ? '#27408f' : '#27408f');
    // arms
    for (const sg of [-1, 1]) {
      const ex = pose === 'power' ? sg * 170 : pose === 'hit' ? sg * 180 : sg * 128, ey = pose === 'power' ? -500 : pose === 'hit' ? -640 : -450, hx = pose === 'power' ? sg * 150 : pose === 'hit' ? sg * 230 : sg * 120, hy = pose === 'power' ? -400 : pose === 'hit' ? -720 : -340;
      ctx.strokeStyle = c.line; ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(sg * 92, -570); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke(); ctx.strokeStyle = c.col(who === 'vegeta' ? gi : skin); ctx.lineWidth = 50 - c.lw * 2; ctx.stroke();
      U.circ(ctx, hx, hy, 30); FS(ctx, c, who === 'vegeta' ? '#f4f4f8' : skin);
      if (who !== 'vegeta') { U.rrect(ctx, hx - 28, hy - 60, 56, 30, 8); FS(ctx, c, under); }
    }
    // head
    ctx.beginPath(); ctx.moveTo(-18, -590); ctx.lineTo(-16, -620); ctx.lineTo(16, -620); ctx.lineTo(18, -590); ctx.closePath(); FS(ctx, c, skin);
    U.curve(ctx, [[0, -716], [44, -704], [52, -660], [36, -622], [0, -604], [-36, -622], [-52, -660], [-44, -704]], true); FS(ctx, c, skin);
    // hair
    ctx.beginPath();
    if (who === 'vegeta') { ctx.moveTo(-56, -660); ctx.lineTo(-66, -720); ctx.lineTo(-50, -800); ctx.lineTo(-28, -770); ctx.lineTo(-14, -870); ctx.lineTo(8, -790); ctx.lineTo(30, -850); ctx.lineTo(44, -770); ctx.lineTo(64, -790); ctx.lineTo(56, -660); ctx.lineTo(40, -700); ctx.lineTo(0, -676); ctx.lineTo(-40, -700); }
    else { const sw = Math.sin(t * 9) * 4; ctx.moveTo(-54, -650); ctx.lineTo(-104, -700 + sw); ctx.lineTo(-60, -716); ctx.lineTo(-110, -800 - sw); ctx.lineTo(-44, -772); ctx.lineTo(-40, -880 + sw); ctx.lineTo(0, -790); ctx.lineTo(40, -870 - sw); ctx.lineTo(48, -770); ctx.lineTo(112, -800 + sw); ctx.lineTo(62, -712); ctx.lineTo(100, -690); ctx.lineTo(54, -650); ctx.lineTo(44, -700); ctx.lineTo(10, -690); ctx.lineTo(0, -664); ctx.lineTo(-16, -694); ctx.lineTo(-44, -700); }
    ctx.closePath(); FS(ctx, c, hairC);
    if (!c.flat) { eyes(ctx, c, 0, -654, 15, pose === 'hit' ? 'wide' : 'stern'); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8; ctx.beginPath(); if (pose === 'hit') { U.ell(ctx, 0, -622, 10, 8); ctx.fillStyle = '#3a1030'; ctx.fill(); } else { ctx.moveTo(-12, -624); ctx.lineTo(12, -624); } ctx.stroke(); }
    ctx.restore(); return { head: W2(o, [0, -660]) };
  }

  /* ---------------- Majin Buu ---------------- */
  function buu(ctx, o) {
    o = o || {}; const c = setup(ctx, o), t = o.t || 0, pink = '#f7a4c4', br = Math.sin(t * 2.4) * 5, n = o.pudding || 0;
    // cape
    U.curve(ctx, [[-150, -420], [-230, -200], [-190, -40], [0, -70], [190, -40], [230, -200], [150, -420]], true, 0.4); FS(ctx, c, '#6a3aa8');
    for (const sg of [-1, 1]) { U.curve(ctx, [[sg * 20, -210], [sg * 140, -220], [sg * 150, -60], [sg * 60, -40]], true, 0.4); FS(ctx, c, '#f4f4f8'); ctx.beginPath(); ctx.moveTo(sg * 40, -50); ctx.lineTo(sg * 36, 0); ctx.lineTo(sg * 160, 0); ctx.quadraticCurveTo(sg * 160, -34, sg * 120, -52); ctx.closePath(); FS(ctx, c, '#f0c82e'); }
    U.ell(ctx, 0, -300, 180 + br, 160); FS(ctx, c, pink);
    U.curve(ctx, [[-150, -400], [-60, -330], [-70, -190], [-170, -230]], true, 0.4); FS(ctx, c, '#20202c'); U.curve(ctx, [[150, -400], [60, -330], [70, -190], [170, -230]], true, 0.4); FS(ctx, c, '#20202c');
    U.rrect(ctx, -150, -216, 300, 40, 14); FS(ctx, c, '#20202c'); U.circ(ctx, 0, -196, 30); FS(ctx, c, '#f0c82e');
    for (const sg of [-1, 1]) { const hx = n ? sg * 90 : sg * 210, hy = n ? -360 : -300; ctx.strokeStyle = c.line; ctx.lineWidth = 56; ctx.beginPath(); ctx.moveTo(sg * 160, -400); ctx.quadraticCurveTo(sg * 250, -380, hx, hy); ctx.stroke(); ctx.strokeStyle = c.col(pink); ctx.lineWidth = 56 - c.lw * 2; ctx.stroke(); U.circ(ctx, hx, hy, 38); FS(ctx, c, '#f0c82e'); }
    for (let i = 0; i < n; i++) window.DB.pudding(ctx, { x: (i % 2 ? 26 : -26) + Math.sin(t * 3 + i) * 3, y: -396 - Math.floor(i / 2) * 62, s: 0.9, style: o.style, sil: o.sil });
    // head + antenna
    ctx.strokeStyle = c.line; ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(0, -590); ctx.quadraticCurveTo(-10, -690, -80 + Math.sin(t * 2) * 10, -650); ctx.stroke(); ctx.strokeStyle = c.col(pink); ctx.lineWidth = 44 - c.lw * 2; ctx.stroke();
    U.ell(ctx, 0, -520, 104, 92); FS(ctx, c, pink);
    if (!c.flat) {
      ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; const shock = o.expr === 'shock';
      for (const sg of [-1, 1]) { ctx.beginPath(); if (shock) { U.circ(ctx, sg * 40, -540, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.fillStyle = c.line; U.circ(ctx, sg * 40, -540, 4); ctx.fill(); } else { ctx.arc(sg * 40, -530, 18, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); } }
      if (shock) { U.ell(ctx, 0, -470, 40, 46 + (o.jaw || 0)); ctx.fillStyle = '#5a1030'; ctx.fill(); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(0, -500, 50, 0.15 * Math.PI, 0.85 * Math.PI); ctx.closePath(); ctx.fillStyle = '#5a1030'; ctx.fill(); ctx.stroke(); }
      for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) { U.circ(ctx, sg * (62 + k * 12), -590 + k * 14, 4); ctx.fillStyle = c.line; ctx.fill(); }
    }
    ctx.restore(); return { head: W2(o, [0, -520]), hands: W2(o, [0, -380]) };
  }
  /* a caramel pudding (flan) on a little plate; o.bite 0..1 eaten */
  function pudding(ctx, o) {
    o = o || {}; const c = setup(ctx, o);
    U.ell(ctx, 0, -4, 46, 10); FS(ctx, c, '#f4f4f8');
    ctx.beginPath(); ctx.moveTo(-34, -6); ctx.quadraticCurveTo(-30, -46, -22, -50); ctx.lineTo(22, -50); ctx.quadraticCurveTo(30, -46, 34, -6); ctx.quadraticCurveTo(0, 4, -34, -6); ctx.closePath(); FS(ctx, c, '#f6d86a');
    ctx.beginPath(); ctx.moveTo(-24, -42); ctx.quadraticCurveTo(-22, -52, -18, -52); ctx.lineTo(18, -52); ctx.quadraticCurveTo(22, -52, 24, -42); ctx.quadraticCurveTo(12, -34, 4, -40); ctx.quadraticCurveTo(-8, -32, -24, -42); ctx.closePath(); FS(ctx, c, '#8a4a1c');
    ctx.restore();
  }

  /* ---------------- Zamasu ---------------- */
  function zamasu(ctx, o) {
    o = o || {}; const c = setup(ctx, o), skin = '#b8d88a';
    U.curve(ctx, [[-96, -620], [96, -620], [110, -360], [150, 0], [-150, 0], [-110, -360]], true, 0.3); FS(ctx, c, '#3a3450');
    U.curve(ctx, [[-60, -620], [60, -620], [50, -330], [70, 0], [-70, 0], [-50, -330]], true, 0.3); FS(ctx, c, '#8a86a0');
    U.rrect(ctx, -100, -390, 200, 44, 12); FS(ctx, c, '#3a8ad6');
    for (const sg of [-1, 1]) { ctx.strokeStyle = c.line; ctx.lineWidth = 56; ctx.beginPath(); ctx.moveTo(sg * 96, -590); ctx.lineTo(sg * 140, -430); ctx.lineTo(sg * 110, -320); ctx.stroke(); ctx.strokeStyle = c.col('#3a3450'); ctx.lineWidth = 56 - c.lw * 2; ctx.stroke(); U.circ(ctx, sg * 108, -310, 28); FS(ctx, c, skin); }
    ctx.beginPath(); ctx.moveTo(-18, -620); ctx.lineTo(-16, -650); ctx.lineTo(16, -650); ctx.lineTo(18, -620); ctx.closePath(); FS(ctx, c, skin);
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 44, -700); ctx.lineTo(sg * 96, -730); ctx.lineTo(sg * 50, -670); ctx.closePath(); FS(ctx, c, skin); U.circ(ctx, sg * 62, -660, 9); FS(ctx, c, '#3ad69a'); }
    U.curve(ctx, [[0, -750], [44, -738], [52, -694], [36, -654], [0, -634], [-36, -654], [-52, -694], [-44, -738]], true); FS(ctx, c, skin);
    ctx.beginPath(); ctx.moveTo(-30, -738); ctx.quadraticCurveTo(-10, -850, 40, -820); ctx.quadraticCurveTo(20, -790, 34, -742); ctx.quadraticCurveTo(0, -760, -30, -738); ctx.closePath(); FS(ctx, c, '#f4f4f8');
    if (!c.flat) { eyes(ctx, c, 0, -690, 15, o.expr === 'shock' ? 'wide' : 'stern'); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8; ctx.beginPath(); if (o.expr === 'shock') { U.ell(ctx, 0, -654, 10, 9); ctx.fillStyle = '#3a1030'; ctx.fill(); } else ctx.arc(0, -640, 16, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
    ctx.restore(); return { head: W2(o, [0, -692]) };
  }

  /* ---------------- Zeno ---------------- */
  function zeno(ctx, o) {
    o = o || {}; const c = setup(ctx, o), t = o.t || 0, hop = Math.abs(Math.sin(t * 3)) * (o.hop === undefined ? 8 : o.hop);
    ctx.translate(0, -hop);
    for (const sg of [-1, 1]) { U.ell(ctx, sg * 24, -8, 22, 10); FS(ctx, c, '#f0c82e'); }
    U.curve(ctx, [[-44, -130], [44, -130], [56, -20], [-56, -20]], true, 0.3); FS(ctx, c, '#e8508a');
    U.rrect(ctx, -20, -118, 40, 86, 6); FS(ctx, c, '#f0c82e');
    if (!c.flat) { ctx.fillStyle = c.line; ctx.font = '700 34px "Cinzel", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('全', 0, -74); }
    for (const sg of [-1, 1]) { ctx.strokeStyle = c.line; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(sg * 44, -116); ctx.lineTo(sg * 78, o.expr === 'happy' ? -150 : -70); ctx.stroke(); ctx.strokeStyle = c.col('#e8508a'); ctx.lineWidth = 24 - c.lw * 2; ctx.stroke(); U.circ(ctx, sg * 80, o.expr === 'happy' ? -156 : -64, 13); FS(ctx, c, '#bfe8f4'); }
    // wide striped head
    U.ell(ctx, 0, -210, 124, 88); FS(ctx, c, '#bfe8f4');
    if (!c.flat) { ctx.save(); U.ell(ctx, 0, -210, 124, 88); ctx.clip(); ctx.fillStyle = '#9a4ac8'; ctx.fillRect(-130, -300, 44, 180); ctx.fillRect(86, -300, 44, 180); ctx.fillStyle = '#5a8ae0'; ctx.fillRect(-86, -300, 26, 180); ctx.fillRect(60, -300, 26, 180); ctx.restore(); U.ell(ctx, 0, -210, 124, 88); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; ctx.stroke();
      eyes(ctx, c, 0, -214, 26, 'dot'); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8; ctx.beginPath(); if (o.expr === 'happy') { ctx.arc(0, -190, 16, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.fillStyle = '#5a1030'; ctx.fill(); } else { ctx.moveTo(-7, -182); ctx.lineTo(7, -182); } ctx.stroke(); }
    for (const sg of [-1, 1]) { U.ell(ctx, sg * 128, -214, 16, 26); FS(ctx, c, '#9a4ac8'); }
    ctx.restore(); return { head: W2(o, [0, -210 - hop]) };
  }

  /* ---------------- Quitela (the mouse-like God of Destruction) ---------------- */
  function quitela(ctx, o) {
    o = o || {}; const c = setup(ctx, o), t = o.t || 0, fur = '#d8cc6a', P = Beerus.PAL, strain = o.expr === 'strain';
    ctx.strokeStyle = c.line; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(30, -60); ctx.bezierCurveTo(150, -40, 150, -160 + Math.sin(t * 2) * 16, 110, -190); ctx.stroke(); ctx.strokeStyle = c.col('#e8a8b8'); ctx.lineWidth = 12 - c.lw; ctx.stroke();
    for (const sg of [-1, 1]) { U.curve(ctx, [[sg * 10, -110], [sg * 70, -110], [sg * 66, -30], [sg * 20, -24]], true, 0.4); FS(ctx, c, '#3a7fe0'); U.ell(ctx, sg * 44, -10, 38, 14); FS(ctx, c, P.boot); }
    U.ell(ctx, 0, -150, 70, 66); FS(ctx, c, fur);
    U.rrect(ctx, -62, -116, 124, 26, 10); FS(ctx, c, '#27408f');
    U.poly(ctx, [[-20, -92], [20, -92], [22, -40], [0, -24], [-22, -40]]); FS(ctx, c, P.tabard);
    for (const sg of [-1, 1]) { const hx = o.arm && sg < 0 ? -110 : sg * 84, hy = o.arm && sg < 0 ? -190 : -120; ctx.strokeStyle = c.line; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(sg * 60, -180); ctx.lineTo(hx, hy); ctx.stroke(); ctx.strokeStyle = c.col(fur); ctx.lineWidth = 26 - c.lw * 2; ctx.stroke(); U.circ(ctx, hx, hy, 16); FS(ctx, c, fur); }
    ctx.beginPath(); ctx.ellipse(0, -200, 78, 34, 0, 0, TAU); FS(ctx, c, P.collar);
    if (!c.flat) { ctx.strokeStyle = '#f4f4f8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -200, 72, 28, 0, 0, TAU); ctx.stroke(); U.poly(ctx, [[0, -186], [8, -176], [0, -166], [-8, -176]]); ctx.fillStyle = '#f08020'; ctx.fill(); }
    for (const sg of [-1, 1]) { U.circ(ctx, sg * 70, -330, 50); FS(ctx, c, fur); U.circ(ctx, sg * 70, -330, 30); FS(ctx, c, '#e8a8b8'); }
    U.curve(ctx, [[0, -330], [56, -316], [64, -270], [34, -226], [0, -208], [-34, -226], [-64, -270], [-56, -316]], true); FS(ctx, c, fur);
    if (!c.flat) {
      ctx.strokeStyle = c.line; ctx.fillStyle = c.line; ctx.lineWidth = c.lw * 0.8;
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 12, -268); ctx.lineTo(sg * 44, strain ? -268 : -284); ctx.lineTo(sg * 40, -256); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.fillStyle = c.line; U.circ(ctx, sg * 28, -266, 5); ctx.fill(); ctx.lineWidth = c.lw * 1.2; ctx.beginPath(); ctx.moveTo(sg * 8, strain ? -290 : -276); ctx.lineTo(sg * 48, strain ? -280 : -296); ctx.stroke(); ctx.lineWidth = c.lw * 0.8; }
      U.ell(ctx, 0, -236, 10, 7); ctx.fillStyle = '#e8708a'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); if (strain) { ctx.rect(-16, -226, 32, 12); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -226); ctx.lineTo(0, -214); } else { ctx.arc(0, -232, 22, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.beginPath(); ctx.rect(-7, -214, 14, 10); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.stroke();
      for (const sg of [-1, 1]) for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(sg * 30, -236 + k * 5); ctx.lineTo(sg * 78, -240 + k * 14); ctx.stroke(); }
    }
    ctx.restore(); return { head: W2(o, [0, -270]) };
  }

  /* ---------------- Shin (the Supreme Kai whose life is linked to Beerus's) ---------------- */
  function shin(ctx, o) {
    o = o || {}; const c = setup(ctx, o), skin = '#c8a8e8', worry = o.expr === 'worry';
    for (const sg of [-1, 1]) { U.curve(ctx, [[sg * 8, -200], [sg * 80, -200], [sg * 70, -40], [sg * 20, -40]], true, 0.4); FS(ctx, c, '#3ab8c8'); ctx.beginPath(); ctx.moveTo(sg * 14, -50); ctx.lineTo(sg * 12, 0); ctx.lineTo(sg * 96, 0); ctx.quadraticCurveTo(sg * 92, -30, sg * 72, -50); ctx.closePath(); FS(ctx, c, '#e84a3a'); }
    U.curve(ctx, [[-78, -400], [78, -400], [70, -180], [-70, -180]], true, 0.3); FS(ctx, c, '#3a5ac8');
    U.curve(ctx, [[-90, -410], [0, -380], [90, -410], [60, -270], [0, -160], [-60, -270]], true, 0.3); FS(ctx, c, '#e84a3a');
    U.rrect(ctx, -70, -220, 140, 30, 10); FS(ctx, c, '#f0a02e');
    for (const sg of [-1, 1]) { ctx.strokeStyle = c.line; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(sg * 78, -385); ctx.lineTo(sg * 108, -280); ctx.lineTo(sg * (worry ? 60 : 96), worry ? -330 : -200); ctx.stroke(); ctx.strokeStyle = c.col('#3a5ac8'); ctx.lineWidth = 40 - c.lw * 2; ctx.stroke(); U.circ(ctx, sg * (worry ? 56 : 96), worry ? -336 : -192, 20); FS(ctx, c, skin); }
    ctx.beginPath(); ctx.moveTo(-14, -400); ctx.lineTo(-12, -424); ctx.lineTo(12, -424); ctx.lineTo(14, -400); ctx.closePath(); FS(ctx, c, skin);
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 40, -470); ctx.lineTo(sg * 92, -496); ctx.lineTo(sg * 46, -444); ctx.closePath(); FS(ctx, c, skin); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.6; ctx.beginPath(); ctx.moveTo(sg * 52, -440); ctx.lineTo(sg * 56, -420); ctx.stroke(); U.circ(ctx, sg * 57, -410, 10); FS(ctx, c, '#f0c82e'); }
    U.curve(ctx, [[0, -520], [42, -508], [50, -466], [34, -428], [0, -410], [-34, -428], [-50, -466], [-42, -508]], true); FS(ctx, c, skin);
    ctx.beginPath(); ctx.moveTo(-26, -508); ctx.quadraticCurveTo(-6, -620, 36, -596); ctx.quadraticCurveTo(18, -566, 30, -512); ctx.quadraticCurveTo(0, -530, -26, -508); ctx.closePath(); FS(ctx, c, '#f4f4f8');
    if (!c.flat) { eyes(ctx, c, 0, -464, 14, worry ? 'wide' : 'stern'); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8; ctx.beginPath(); if (worry) { U.ell(ctx, 0, -430, 9, 8); ctx.fillStyle = '#3a1030'; ctx.fill(); } else { ctx.moveTo(-9, -430); ctx.lineTo(9, -430); } ctx.stroke(); }
    ctx.restore(); return { head: W2(o, [0, -466]) };
  }

  window.DB = { whis, champa, saiyan, buu, pudding, zamasu, zeno, quitela, shin };
})();
