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
    // (chuckle: the staff stays in his right hand; the left hand comes up in front of the mouth, drawn after the head)
    if (pose !== 'chuckle') { U.curve(ctx, [[-70, -630], [-118, -560], [-106, -440], [-60, -450], [-62, -560]], true, 0.4); FS(ctx, c, robe); }
    U.curve(ctx, [[62, -632], [120, -590], [168, -500], [150, -440], [104, -470], [70, -540]], true, 0.4); FS(ctx, c, robe); hand(ctx, c, sx - 24, -466, 0.1, 'grip', skin, 21, false);
    // neck + head
    ctx.beginPath(); ctx.moveTo(-18, -640); ctx.lineTo(-15, -700); ctx.lineTo(15, -700); ctx.lineTo(18, -640); ctx.closePath(); FS(ctx, c, skin);
    U.curve(ctx, [[0, -820], [44, -806], [56, -760], [44, -712], [0, -676], [-44, -712], [-56, -760], [-44, -806]], true); FS(ctx, c, skin);
    // tall swept hair
    U.curve(ctx, [[-56, -770], [-64, -830], [-40, -900], [8, -960], [46, -940], [30, -900], [62, -870], [58, -800], [40, -810], [0, -822], [-36, -806]], true, 0.45); FS(ctx, c, hair);
    if (!c.flat) {
      eyes(ctx, c, 0, -752, 22, pose === 'chuckle' ? 'calm' : 'stern');
      ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8; ctx.beginPath(); ctx.arc(0, -716, 16, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    }
    if (pose === 'chuckle') { limb(ctx, c, [[-84, -616], [-124, -528], [-46, -662]], [34, 30, 24], robe); hand(ctx, c, -40, -670, -0.95, 'relax', skin, 19, false); }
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
      const sh = [sg * 148, -420], el = eat ? [sg * 262, -404] : [sg * 228, -352], wr = eat ? [sg * 236, -540] : [sg * 204, -286];
      limb(ctx, c, [sh, el, wr], [27, 25, 22], skin); band(ctx, c, el, wr, 0.62, 0.9, 25, P.gold);
      if (!eat) hand(ctx, c, wr[0], wr[1], Math.PI / 2 + sg * 0.2, 'fist', skin, 25, sg > 0);   // the eating paw + drumstick go on after the head (held up beside it, in front)
    }
    // collar
    ctx.beginPath(); ctx.ellipse(0, -470, 168, 78, 0, 0, TAU); FS(ctx, c, P.collar);
    if (!c.flat) { ctx.save(); ctx.clip(); ctx.fillStyle = P.blue; for (let i = 0; i < 9; i++) { if (i === 4) continue; const a0 = (18 + i * 16.2) * Math.PI / 180, a1 = a0 + 0.15; ctx.beginPath(); ctx.moveTo(Math.cos(a0) * 80, -480 + Math.sin(a0) * 34); ctx.lineTo(Math.cos(a0) * 150, -470 + Math.sin(a0) * 68); ctx.lineTo(Math.cos(a1) * 150, -470 + Math.sin(a1) * 68); ctx.lineTo(Math.cos(a1) * 80, -480 + Math.sin(a1) * 34); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = '#f4f4f8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, -470, 160, 70, 0, 0, TAU); ctx.stroke(); U.poly(ctx, [[0, -428], [14, -410], [0, -392], [-14, -410]]); ctx.fillStyle = '#f08020'; ctx.fill(); ctx.restore(); }
    ctx.restore();
    // head: Beerus's head, widened
    const s = o.s === undefined ? 1 : o.s, hx = (o.x || 0), hy = (o.y || 0) - 560 * s;
    ctx.save(); ctx.translate(hx, hy); ctx.scale(1.28, 1); Beerus.head(ctx, { x: 0, y: 0, s: s * 0.95, flip: o.flip, expr: o.expr || 'grin', talk: o.talk, tongueOut: o.tongueOut, t, style: o.style, sil: o.sil, neck: false, turn: -0.15, lw: o.lw }); ctx.restore();
    if (o.eat) {   // drumstick held up beside the face, gripped in a paw that is in front of everything (it used to sit behind his head)
      const c2 = setup(ctx, o), wr = [-236, -540], bx = wr[0] + 24, wob = Math.sin(t * 3) * 0.05;
      ctx.save(); ctx.translate(bx, wr[1]); ctx.rotate(-0.22 + wob);
      U.rrect(ctx, -10, -112, 20, 150, 9); FS(ctx, c2, '#f4ecd8');
      for (const k of [-1, 1]) { U.circ(ctx, k * 10, 40, 12); FS(ctx, c2, '#f4ecd8'); }
      U.ell(ctx, 0, -142, 50, 62); FS(ctx, c2, '#a8581c');
      if (!c2.flat) { ctx.fillStyle = 'rgba(255,220,160,0.45)'; U.ell(ctx, -16, -160, 14, 26, 0.3); ctx.fill(); }
      ctx.restore();
      hand(ctx, c2, wr[0], wr[1], 0, 'grip', c.comic ? '#a88ad6' : P.skin, 25, false);
      ctx.restore();
    }
    return { head: [hx, hy] };
  }

  /* ---- shared anatomy: outlined unions of capsules / ellipses / rounded rects, and drawn hands ---- */
  function sPath(ctx, s, e) {
    if (s.k === 'cap') {
      const a = s.a, b = s.b, ra = s.r + e, rb = (s.r2 === undefined ? s.r : s.r2) + e, an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      ctx.beginPath(); ctx.arc(a[0], a[1], ra, an + Math.PI / 2, an + Math.PI * 1.5); ctx.arc(b[0], b[1], rb, an - Math.PI / 2, an + Math.PI / 2); ctx.closePath();
    } else if (s.k === 'ell') { ctx.beginPath(); ctx.ellipse(s.x, s.y, s.rx + e, s.ry + e, s.rot || 0, 0, TAU); }
    else U.rrect(ctx, s.x - e, s.y - e, s.w + 2 * e, s.h + 2 * e, (s.r || 0) + e);
  }
  function union(ctx, c, shapes, col) {          // ink pass (grown by lw) then colour pass → one clean outlined silhouette
    ctx.fillStyle = c.line; for (const s of shapes) { sPath(ctx, s, c.lw); ctx.fill(); }
    ctx.fillStyle = c.col(col); for (const s of shapes) { sPath(ctx, s, 0); ctx.fill(); }
  }
  const cap = (a, b, r, r2) => ({ k: 'cap', a, b, r, r2 });
  const along = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  /* tapered limb through joints pts with radii rs */
  function limb(ctx, c, pts, rs, col) { const sh = []; for (let i = 0; i + 1 < pts.length; i++) sh.push(cap(pts[i], pts[i + 1], rs[i], rs[i + 1])); union(ctx, c, sh, col); }
  /* sleeve / band / cuff: a short piece of the segment a→b (from f0 to f1), slightly fatter than the limb */
  function band(ctx, c, a, b, f0, f1, r, col) { union(ctx, c, [cap(along(a, b, f0), along(a, b, f1), r)], col); }
  /* a drawn hand at the wrist (x,y), fingers pointing along ang. kind 'fist' | 'open' | 'relax' | 'grip'; r ≈ half-width; mir puts the thumb on the other side */
  function hand(ctx, c, x, y, ang, kind, col, r, mir) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const k = r / 24; ctx.scale(k, mir ? -k : k);
    const cc = Object.assign({}, c, { lw: c.lw / k });
    if (kind === 'open' || kind === 'relax') {
      const sp = kind === 'open' ? 1 : 0.3;
      [[-15, 21], [-5, 26], [5, 25], [15, 20]].forEach(([fy, len]) => { const a2 = fy * 0.026 * sp; union(ctx, cc, [cap([28, fy * 0.9], [28 + Math.cos(a2) * len, fy * 0.9 + Math.sin(a2) * len], 6.2, 5.2)], col); });
      union(ctx, cc, [{ k: 'rr', x: -2, y: -21, w: 38, h: 42, r: 15 }], col);
      union(ctx, cc, [cap([12, -16], kind === 'open' ? [24, -40] : [32, -27], 7.5, 6.2)], col);
    } else {
      union(ctx, cc, [{ k: 'rr', x: -2, y: -23, w: 46, h: 46, r: 16 }], col);
      if (!c.flat) { ctx.strokeStyle = c.line; ctx.lineWidth = cc.lw * 0.7; ctx.beginPath(); for (const fy of [-9, 3, 14]) { ctx.moveTo(30, fy); ctx.lineTo(44, fy); } ctx.stroke(); }
      union(ctx, cc, [cap([8, -21], kind === 'grip' ? [36, -18] : [30, -6], 8.5, 7.5)], col);
    }
    ctx.restore();
  }

  /* ---------------- Saiyan warrior (Goku / Vegeta builds) ---------------- */
  function saiyan(ctx, o) {
    o = o || {}; const c = setup(ctx, o), t = o.t || 0, who = o.who || 'goku', pose = o.pose || 'stand', veg = who === 'vegeta';
    const hairC = { gold: '#ffd93a', black: '#16141c', red: '#e8324a', blue: '#3ab8f0', pink: '#ff8ad8' }[o.hair || 'gold'], skin = '#f2c8a0';
    const gi = veg ? '#27408f' : '#f07a1c', under = '#27408f', bootC = veg ? '#f4f4f8' : '#27408f', armC = veg ? '#27408f' : skin, handC = veg ? '#f4f4f8' : skin;
    const kn = pose === 'kneel', pw = pose === 'power', hit = pose === 'hit';
    if (hit) { ctx.translate(0, -330); ctx.rotate(-1.05); ctx.translate(0, 330); }
    const ty = kn ? 150 : pw ? 22 : 0, tr = pw ? Math.sin(t * 31) * 1.6 : 0;
    // legs: hip → knee → ankle (feet on y = 0)
    const LR = veg ? [40, 31, 24] : [46, 38, 31];
    const LEG = {
      stand: [[[-40, -335], [-56, -190], [-60, -70]], [[40, -335], [56, -190], [60, -70]]],
      power: [[[-44, -313], [-124, -180], [-120, -70]], [[44, -313], [124, -180], [120, -70]]],
      hit: [[[-40, -335], [-86, -196], [-44, -84]], [[40, -335], [96, -204], [152, -114]]],
      kneel: [[[-40, -185], [-56, -32], [-60, -30]], [[40, -185], [100, -196], [104, -70]]],   // left knee on the ground, right knee up at hip height
    }[pose] || null;
    const legs = LEG || [[[-40, -335], [-56, -190], [-60, -70]], [[40, -335], [56, -190], [60, -70]]];
    const boot = (ax, ay, sg, tilt) => {
      ctx.save(); ctx.translate(ax, ay + 70); ctx.rotate(tilt || 0);
      ctx.beginPath(); ctx.moveTo(-31, -118); ctx.lineTo(31, -118); ctx.lineTo(31 + sg * 3, -44); ctx.quadraticCurveTo(36 + sg * 16, -10, 24 + sg * 16, 0); ctx.lineTo(-24 + sg * 16, 0); ctx.quadraticCurveTo(-36 + sg * 16, -10, -31 + sg * 3, -44); ctx.closePath(); FS(ctx, c, bootC);
      if (!c.flat) { if (veg) { U.ell(ctx, sg * 16, -13, 26, 13); FS(ctx, c, '#e8b83a'); } else { U.rrect(ctx, -33, -122, 66, 18, 8); FS(ctx, c, '#d83a3a'); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.6; ctx.beginPath(); ctx.moveTo(sg * 6, -100); ctx.lineTo(sg * 8, -40); ctx.stroke(); } }
      ctx.restore();
    };
    if (kn) { // the kneeling leg's boot shows behind the knee
      ctx.save(); ctx.translate(-92, -6); ctx.rotate(-0.2); U.rrect(ctx, -36, -30, 72, 34, 14); FS(ctx, c, bootC); ctx.restore();
    }
    legs.forEach((p, i) => {
      const sg = i ? 1 : -1;
      limb(ctx, c, p, LR, gi);
      if (!(kn && sg < 0)) boot(p[2][0], p[2][1], sg, hit ? (sg < 0 ? 0.2 : -0.7) : 0);
    });
    ctx.save(); ctx.translate(tr, ty);
    // arms: shoulder → elbow → wrist, hand kind, hand angle. Whole arm goes behind the torso (it comes out of the arm-hole);
    // the forearm + hand are drawn again on top so a hand in front of the body stays in front.
    const ARM = {
      stand: [[[-104, -570], [-138, -452], [-144, -356], 'fist', 1.62], [[104, -570], [138, -452], [144, -356], 'fist', 1.52]],
      power: [[[-106, -566], [-184, -474], [-128, -396], 'fist', 2.3], [[106, -566], [184, -474], [128, -396], 'fist', 0.84]],
      hit: [[[-104, -570], [-180, -652], [-226, -744], 'open', -2.0], [[104, -570], [176, -664], [244, -716], 'open', -0.6]],
      kneel: [[[-104, -570], [-138, -452], [-142, -356], 'fist', 1.62], [[104, -570], [150, -462], [102, -362], 'relax', 1.9]],   // same arm lengths as standing; right paw rests on the raised knee
    }[pose] || null;
    const arms = ARM || [[[-104, -570], [-138, -452], [-144, -356], 'fist', 1.62], [[104, -570], [138, -452], [144, -356], 'fist', 1.52]];
    const AR = veg ? [30, 25, 20] : [31, 25, 19];
    const drawArms = (front) => arms.forEach(([sh, el, wr, kind, ha], i) => {
      const sg = i ? 1 : -1;
      if (front) limb(ctx, c, [el, wr], AR.slice(1), armC); else limb(ctx, c, [sh, el, wr], AR, armC);
      if (!veg) band(ctx, c, el, wr, 0.66, 0.97, 22, under); else band(ctx, c, el, wr, 0.6, 0.98, 24, '#f4f4f8');
      hand(ctx, c, wr[0], wr[1], ha, kind, handC, 24, (kind === 'open' ? sg < 0 : sg > 0) !== (kn && sg > 0));
    });
    drawArms(0);
    // torso
    ctx.beginPath(); ctx.moveTo(-58, -604); ctx.quadraticCurveTo(0, -616, 58, -604); ctx.quadraticCurveTo(116, -600, 126, -550); ctx.quadraticCurveTo(128, -470, 96, -418); ctx.quadraticCurveTo(72, -384, 72, -340); ctx.lineTo(-72, -340); ctx.quadraticCurveTo(-72, -384, -96, -418); ctx.quadraticCurveTo(-128, -470, -126, -550); ctx.quadraticCurveTo(-116, -600, -58, -604); ctx.closePath(); FS(ctx, c, gi);
    if (!c.flat) {
      if (veg) {
        ctx.beginPath(); ctx.moveTo(-116, -560); ctx.quadraticCurveTo(-118, -608, -56, -608); ctx.lineTo(56, -608); ctx.quadraticCurveTo(118, -608, 116, -560); ctx.quadraticCurveTo(114, -496, 82, -468); ctx.quadraticCurveTo(0, -446, -82, -468); ctx.quadraticCurveTo(-114, -496, -116, -560); ctx.closePath(); FS(ctx, c, '#f4f4f8');
        for (const sg of [-1, 1]) { U.ell(ctx, sg * 92, -598, 30, 15, sg * 0.25); FS(ctx, c, '#e8b83a'); }
        ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.6; ctx.beginPath(); ctx.moveTo(0, -440); ctx.lineTo(0, -370); ctx.moveTo(-36, -410); ctx.quadraticCurveTo(0, -400, 36, -410); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-48, -607); ctx.lineTo(0, -498); ctx.lineTo(48, -607); ctx.closePath(); FS(ctx, c, under);
        ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.7; ctx.beginPath(); ctx.moveTo(0, -498); ctx.quadraticCurveTo(-14, -430, -40, -346); ctx.moveTo(-70, -520); ctx.quadraticCurveTo(-60, -470, -76, -430); ctx.moveTo(70, -520); ctx.quadraticCurveTo(60, -470, 76, -430); ctx.stroke();
      }
    }
    U.rrect(ctx, -78, -364, 156, 34, 12); FS(ctx, c, under);
    if (!veg) { union(ctx, c, [cap([40, -342], [48, -306], 8, 6)], under); union(ctx, c, [cap([54, -342], [68, -310], 8, 6)], under); }
    drawArms(1);
    // neck, ears, head
    ctx.beginPath(); ctx.moveTo(-28, -598); ctx.lineTo(-22, -636); ctx.lineTo(22, -636); ctx.lineTo(28, -598); ctx.quadraticCurveTo(0, -590, -28, -598); ctx.closePath(); FS(ctx, c, skin);
    for (const sg of [-1, 1]) { U.ell(ctx, sg * 50, -662, 11, 17); FS(ctx, c, skin); }
    U.curve(ctx, [[0, -718], [44, -706], [52, -662], [40, -626], [0, -604], [-40, -626], [-52, -662], [-44, -706]], true); FS(ctx, c, skin);
    // hair
    ctx.beginPath();
    if (veg) { ctx.moveTo(-56, -660); ctx.lineTo(-66, -720); ctx.lineTo(-50, -800); ctx.lineTo(-28, -770); ctx.lineTo(-14, -870); ctx.lineTo(8, -790); ctx.lineTo(30, -850); ctx.lineTo(44, -770); ctx.lineTo(64, -790); ctx.lineTo(56, -660); ctx.lineTo(40, -700); ctx.lineTo(0, -676); ctx.lineTo(-40, -700); }
    else { const sw = Math.sin(t * 9) * 4; ctx.moveTo(-54, -650); ctx.lineTo(-104, -700 + sw); ctx.lineTo(-60, -716); ctx.lineTo(-110, -800 - sw); ctx.lineTo(-44, -772); ctx.lineTo(-40, -880 + sw); ctx.lineTo(0, -790); ctx.lineTo(40, -870 - sw); ctx.lineTo(48, -770); ctx.lineTo(112, -800 + sw); ctx.lineTo(62, -712); ctx.lineTo(100, -690); ctx.lineTo(54, -650); ctx.lineTo(44, -700); ctx.lineTo(10, -690); ctx.lineTo(0, -664); ctx.lineTo(-16, -694); ctx.lineTo(-44, -700); }
    ctx.closePath(); FS(ctx, c, hairC);
    if (!c.flat) {
      eyes(ctx, c, 0, -656, 15, hit ? 'wide' : 'stern');
      ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8;
      if (hit) { U.ell(ctx, 0, -622, 10, 8); ctx.fillStyle = '#3a1030'; ctx.fill(); ctx.stroke(); }
      else if (pw) { U.rrect(ctx, -17, -632, 34, 15, 5); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-17, -624.5); ctx.lineTo(17, -624.5); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(-12, -624); ctx.lineTo(12, -624); ctx.stroke(); }
    }
    ctx.restore();
    ctx.restore(); return { head: W2(o, [0, -660 + ty]) };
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
    // chubby arms, white gloves with gold cuffs. Elbows drop to his sides (never a straight-out coat-hanger arm);
    // with puddings the forearms come in to grip the bottom plate of a stack held in front of the belly, below the chin
    const AR = (sg) => { const sh = [sg * 146, -404], el = n ? [sg * 216, -268] : [sg * 212, -326], wr = n ? [sg * 104, -300] : [sg * 204, -238]; return { sh, el, wr }; };
    for (const sg of [-1, 1]) { const a = AR(sg); limb(ctx, c, [a.sh, a.el, a.wr], [40, 36, 31], pink); band(ctx, c, a.el, a.wr, 0.74, 0.99, 34, '#f0c82e'); if (!n) hand(ctx, c, a.wr[0], a.wr[1], sg < 0 ? 1.95 : 1.19, 'fist', '#f4f4f8', 32, sg > 0); }
    for (let i = 0; i < n; i++) window.DB.pudding(ctx, { x: ((i % 3) - 1) * 54 + Math.sin(t * 3 + i) * 2, y: -300 - Math.floor(i / 3) * 58, s: 0.9, style: o.style, sil: o.sil });
    if (n) for (const sg of [-1, 1]) { const a = AR(sg); hand(ctx, c, a.wr[0], a.wr[1], sg < 0 ? -0.35 : Math.PI + 0.35, 'grip', '#f4f4f8', 30, sg < 0); }
    // head + antenna
    ctx.strokeStyle = c.line; ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(0, -590); ctx.quadraticCurveTo(-10, -690, -80 + Math.sin(t * 2) * 10, -650); ctx.stroke(); ctx.strokeStyle = c.col(pink); ctx.lineWidth = 44 - c.lw * 2; ctx.stroke();
    U.ell(ctx, 0, -520, 104, 92); FS(ctx, c, pink);
    if (!c.flat) {
      ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; const shock = o.expr === 'shock';
      for (const sg of [-1, 1]) { ctx.beginPath(); if (shock) { U.circ(ctx, sg * 40, -540, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.fillStyle = c.line; U.circ(ctx, sg * 40, -540, 4); ctx.fill(); } else { ctx.arc(sg * 40, -530, 18, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); } }
      if (shock) { U.ell(ctx, 0, -470, 40, 46 + (o.jaw || 0)); ctx.fillStyle = '#5a1030'; ctx.fill(); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(0, -500, 50, 0.15 * Math.PI, 0.85 * Math.PI); ctx.closePath(); ctx.fillStyle = '#5a1030'; ctx.fill(); ctx.stroke(); }
      for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) { U.circ(ctx, sg * (62 + k * 12), -590 + k * 14, 4); ctx.fillStyle = c.line; ctx.fill(); }
    }
    ctx.restore(); return { head: W2(o, [0, -520]), hands: W2(o, [0, -300]) };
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
    for (const sg of [-1, 1]) { const sh = [sg * 92, -584], el = [sg * 138, -440], wr = [sg * 114, -334]; limb(ctx, c, [sh, el, wr], [32, 29, 27], '#3a3450'); band(ctx, c, el, wr, 0.8, 1.0, 31, '#8a86a0'); hand(ctx, c, wr[0], wr[1] + 4, Math.PI / 2 + sg * 0.12, 'relax', skin, 20, sg > 0); }
    ctx.beginPath(); ctx.moveTo(-18, -620); ctx.lineTo(-16, -650); ctx.lineTo(16, -650); ctx.lineTo(18, -620); ctx.closePath(); FS(ctx, c, skin);
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 44, -704); ctx.lineTo(sg * 98, -732); ctx.lineTo(sg * 56, -676); ctx.quadraticCurveTo(sg * 54, -664, sg * 46, -668); ctx.closePath(); FS(ctx, c, skin);   /* pointed ear with a lobe; the potara hangs from it */
      ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.9; ctx.beginPath(); ctx.moveTo(sg * 51, -668); ctx.lineTo(sg * 52, -658); ctx.stroke(); U.circ(ctx, sg * 52, -650, 8.5); FS(ctx, c, '#3ad69a'); }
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
    for (const sg of [-1, 1]) { ctx.strokeStyle = c.line; ctx.lineWidth = 24; ctx.beginPath(); const up = o.expr === 'happy', hp = sg > 0 ? o.hR : o.hL, hx = hp ? hp[0] : sg * (up ? 112 : 78), hy = hp ? hp[1] : up ? -136 : -70; ctx.moveTo(sg * 44, -116); ctx.lineTo(hx, hy); ctx.stroke(); ctx.strokeStyle = c.col('#e8508a'); ctx.lineWidth = 24 - c.lw * 2; ctx.stroke(); U.circ(ctx, hx + sg * 3, hy - 4, 13);   /* happy: little arms out beside the head, not hidden behind it */ FS(ctx, c, '#bfe8f4'); }
    // wide striped head
    U.ell(ctx, 0, -210, 124, 88); FS(ctx, c, '#bfe8f4');
    if (!c.flat) { ctx.save(); U.ell(ctx, 0, -210, 124, 88); ctx.clip(); for (const sg of [-1, 1]) { U.ell(ctx, sg * 126, -214, 74, 104); ctx.fillStyle = '#6a96e4'; ctx.fill(); U.ell(ctx, sg * 128, -214, 48, 80); ctx.fillStyle = '#9a4ac8'; ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; U.ell(ctx, -18, -268, 44, 14, -0.1); ctx.fill(); ctx.restore(); U.ell(ctx, 0, -210, 124, 88); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; ctx.stroke();
      for (const sg of [-1, 1]) { U.ell(ctx, sg * 28, -216, 8.5, 11.5); ctx.fillStyle = c.line; ctx.fill(); U.circ(ctx, sg * 28 - 2.5, -220, 3); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8; ctx.beginPath(); if (o.expr === 'happy') { ctx.arc(0, -190, 16, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.fillStyle = '#5a1030'; ctx.fill(); } else { ctx.moveTo(-7, -182); ctx.lineTo(7, -182); } ctx.stroke(); }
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
    const ag = o.arm ? (Array.isArray(o.arm) ? o.arm : [-104, -150]) : null;   // o.arm: raise the near paw (true) or reach it to a local point [x, y]
    for (const sg of [-1, 1]) {
      const hx = ag && sg < 0 ? ag[0] : sg * 84, hy = ag && sg < 0 ? ag[1] : -126, el = ag && sg < 0 && o.elbow;   // o.elbow: a bent near arm (local elbow point)
      limb(ctx, c, el ? [[sg * 58, -182], el, [hx, hy]] : [[sg * 58, -182], [hx, hy]], el ? [13, 12, 11] : [13, 11], fur);
      hand(ctx, c, hx, hy, el ? Math.atan2(hy - el[1], hx - el[0]) : Math.atan2(hy + 182, hx - sg * 58), ag && sg < 0 ? 'fist' : 'relax', fur, 12, sg > 0);
    }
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
    for (const sg of [-1, 1]) { const sh = [sg * 76, -384], el = [sg * 106, -282], wr = worry ? [sg * 46, -322] : [sg * 98, -206]; limb(ctx, c, [sh, el, wr], [22, 19, 16], '#3a5ac8'); hand(ctx, c, wr[0], wr[1], worry ? (sg < 0 ? -0.55 : Math.PI + 0.55) : Math.PI / 2 - sg * 0.08, worry ? 'relax' : 'fist', skin, 15, worry ? sg > 0 : sg > 0); }
    ctx.beginPath(); ctx.moveTo(-14, -400); ctx.lineTo(-12, -424); ctx.lineTo(12, -424); ctx.lineTo(14, -400); ctx.closePath(); FS(ctx, c, skin);
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 40, -470); ctx.lineTo(sg * 92, -496); ctx.lineTo(sg * 46, -444); ctx.closePath(); FS(ctx, c, skin); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.6; ctx.beginPath(); ctx.moveTo(sg * 52, -440); ctx.lineTo(sg * 56, -420); ctx.stroke(); U.circ(ctx, sg * 57, -410, 10); FS(ctx, c, '#f0c82e'); }
    U.curve(ctx, [[0, -520], [42, -508], [50, -466], [34, -428], [0, -410], [-34, -428], [-50, -466], [-42, -508]], true); FS(ctx, c, skin);
    ctx.beginPath(); ctx.moveTo(-26, -508); ctx.quadraticCurveTo(-6, -620, 36, -596); ctx.quadraticCurveTo(18, -566, 30, -512); ctx.quadraticCurveTo(0, -530, -26, -508); ctx.closePath(); FS(ctx, c, '#f4f4f8');
    if (!c.flat) { eyes(ctx, c, 0, -464, 14, worry ? 'wide' : 'stern'); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.8; ctx.beginPath(); if (worry) { U.ell(ctx, 0, -430, 9, 8); ctx.fillStyle = '#3a1030'; ctx.fill(); } else { ctx.moveTo(-9, -430); ctx.lineTo(9, -430); } ctx.stroke(); }
    ctx.restore(); return { head: W2(o, [0, -466]) };
  }

  window.DB = { whis, champa, saiyan, buu, pudding, zamasu, zeno, quitela, shin };
})();
