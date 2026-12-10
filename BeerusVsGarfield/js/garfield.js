/* garfield.js — the comic-strip cast + props, drawn with Canvas 2D paths. Global: GF
   Fan-parody models of the strip cast (the fat orange cat, the yellow dog, the owner, the grey kitten, the teddy),
   drawn from scratch as paths in a thick-ink / flat-colour newspaper-strip style. No traced or copied artwork.

   Every draw call: fn(ctx, o) with
     o.x, o.y  ground contact point (centre of feet / base)      o.s  scale (1 = natural size, see below)
     o.flip    mirror (everything faces RIGHT by default)         o.t  song time (line boil, blinks, idles)
   All return anchors in the caller's coordinate space (same space as o.x / o.y).

   GF.cat(ctx, o) → {head:[x,y], mouth:[x,y], top:[x,y], handN:[x,y], handF:[x,y], hold:[x,y]}
     natural height 400 (ear tips), width ~260.   o.pose and o.expr are independent.
     o.pose : stand | smug (arms folded) | table (paws resting forward at table height) | sit | lieback (belly up, head left)
              | lieside (on side, head propped on paw) | sleep (loaf, tucked) | walk | kick | point | shrug | eat (fork in near paw)
              | hold (object in both paws) | cling (hanging from ceiling by claws; claws are 445*s above o.y) | yawn (big stretch)
              | wave | hug (object squeezed to chest) | mic (microphone at mouth, other arm out) | facepalm | slump
     o.expr : smug (default, half-lidded) | deadpan | shock | angry | grin | sly | asleep | yawn | hungry | sad | happy
     o.hold : prop name from GF.prop (e.g. 'mug','lasagna','pudding','teddy','fork','mic','newspaper','bell') or function(ctx){...}
              drawn at the hold point (between the paws). o.holdS scale (default per prop), o.holdO extra prop options.
     o.part : 'all' (default) | 'body' (everything except front arms + held prop) | 'arms' (only front arms + held prop).
              Draw 'body', then an occluder (table, blanket, fence), then 'arms' to put paws on top of it.
     o.look : [dx,dy] pupil offset override (-1..1).   o.pose can also be a full pose object (see POSES in the code).
     o.hair : 1 = frazzled fur spikes (auto for shock+cling).   o.z : 1 = floating "Z z z" (auto for expr asleep).
     custom pose object fields (all optional, torso space: origin = ground centre, y up negative, shoulders near (-56,-176) far (64,-172)):
       {rot, dx, dy (whole figure), lean, sq (body squash), head:[x,y,tilt], aN:[x,y] aF:[x,y] (near/far paw targets), bN, bF (elbow bend px),
        hN, hF: 'mitt'|'fist'|'open'|'point'|'claw'|'palm'|'none', legs: 'stand'|'sit'|'walk'|'kick'|'hang'|'tuck'|'none',
        tail: 'up'|'curl'|'down'|'straight'|'wrap'|'puff'|'floor'|'none', front: 1 = far arm in front of body, holdAt:[x,y]}
   GF.dog(ctx, o)     natural height 300.  o.pose: stand | sit | air (tumbling, use o.rot radians) ; o.expr: happy | dizzy
   GF.owner(ctx, o)   natural height 700.  o.pose: stand | hold (o.hold prop held out front) | bell | shrug ; o.expr: plain | worried | happy
                      o.part 'body'|'arms' works as for the cat. Returns {head, mouth, top, handN, handF, hold}.
   GF.dog / GF.kitten / GF.teddy / GF.mouse return {head, top}.
   GF.kitten(ctx, o)  natural height 210.  o.pose: cute | sit
   GF.teddy(ctx, o)   natural height 150 (sitting teddy bear).
   GF.mouse(ctx, o)   natural height 90.   o.pose: stand | wave | carry (cheese)
   GF.spider(ctx, o)  natural size 60; o.thread = length of the web thread above it.

   GF.prop.<name>(ctx, o) — o.x,o.y = base centre, o.s scale. Natural sizes (w x h):
     lasagna 230x90 (o.steam=1, o.t) | pudding 70x80 | mug 80x80 (o.text, o.steam) | fork 20x110 | mic 30x110 | bell 80x100 (o.ring, o.t)
     newspaper 150x110 | bowl 150x60 (o.full, o.label) | teddy (= GF.teddy) | table (o.w width, o.h thickness, top surface at o.y; o.color)
     armchair 420x380 (o.layer 'back'|'front'|undefined=both) | tv 300x290 (o.on, o.t, o.screen fn(ctx,w,h)) | bed 380x150 (o.layer 'back'|'front')
     scale 190x60 (o.needle 0..1) | clock 110x130 (o.ring, o.t) | calendar 180x210 (o.text, o.num) | stairs (o.w, o.h, o.steps)
     frame 200x160 (o.tilt radians, o.art fn(ctx,w,h)) | fence (o.w, o.h : night back-yard fence strip, top edge at o.y - o.h)
     moon r=70 | window 260x300 (o.night) | post 120x330 (scratching post) | box 240x190 (o.text) | mailbox 110x330 | syringe 150x40
     steam (o.t) | zzz (o.t) | sweat (o.t) | stars (o.t; dizzy stars) | motion (o.len, o.n : speed lines trailing left)
   GF.ink / GF.line : the house ink helpers (stroke current path with brush-weight variation) for one-off drawings.
   Role-name aliases (identical functions): GF.garfield = GF.cat, GF.odie = GF.dog, GF.jon = GF.owner, GF.nermal = GF.kitten, GF.pooky = GF.teddy.
*/
(function () {
  const GF = window.GF = {};
  const INK = '#1c130b';
  const P = { fur: '#f7941d', furD: '#d9720b', muz: '#ffdb6e', cream: '#fff0cc', pink: '#f6a6b2', nose: '#f08aa6', white: '#fffdf6', iris: '#86c24a', collar: '#d8342b', gold: '#f4c531', mouth: '#7d1f2c' };
  let K = 1, BS = 0;
  const TAU = Math.PI * 2;

  /* ---------- shared helpers ---------- */
  function prep(ctx, o) { const m = ctx.getTransform(); K = Math.hypot(m.a, m.b); BS = Math.floor((o.t || 0) * 7) + (o.seed || 0) * 13; }
  const jit = (k, a = 1.1) => (U.hash2(BS, k) - 0.5) * 2 * a;
  const bo = (pts, k, a) => pts.map((p, i) => [p[0] + jit(k + i * 2, a), p[1] + jit(k + i * 2 + 1, a)]);
  function ink(ctx, fill, lw) {
    lw = lw || 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = lw;
    ctx.shadowColor = INK; ctx.shadowBlur = 0; ctx.shadowOffsetX = lw * 0.12 * K; ctx.shadowOffsetY = lw * 0.2 * K;
    ctx.stroke(); ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function line(ctx, lw, col) { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = col || INK; ctx.lineWidth = lw || 4.5; ctx.stroke(); }
  function seg(ctx, x1, y1, x2, y2, lw, col) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); line(ctx, lw, col); }
  function arc(ctx, x, y, rx, ry, a0, a1, lw, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, a0, a1); line(ctx, lw); }
  const blink = (t, seed) => { const ph = ((t || 0) * 0.29 + (seed || 0) * 0.37) % 1; return ph < 0.034; };
  function open(ctx, o) { ctx.save(); ctx.translate(o.x || 0, o.y || 0); const s = o.s || 1; ctx.scale(o.flip ? -s : s, s); prep(ctx, o); }
  const outer = (o) => (px, py) => [(o.x || 0) + (o.flip ? -1 : 1) * (o.s || 1) * px, (o.y || 0) + (o.s || 1) * py];
  const rot2 = (x, y, a, cx = 0, cy = 0) => { const c = Math.cos(a), s = Math.sin(a); x -= cx; y -= cy; return [cx + x * c - y * s, cy + x * s + y * c]; };
  /* limb: quadratic tube from a to b bulging through elbow offset; returns end tangent angle */
  function limb(ctx, a, b, bend, w, col, ext, clipFn) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const c = [mx - dy / L * bend, my + dx / L * bend];
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w + 9;
    ctx.shadowColor = INK; ctx.shadowBlur = 0; ctx.shadowOffsetX = 1 * K; ctx.shadowOffsetY = 1.6 * K; ctx.stroke(); ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
    const e = ext || 0, ux = (c[0] - a[0]), uy = (c[1] - a[1]), ul = Math.hypot(ux, uy) || 1;
    if (e && clipFn) {
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
      ctx.save(); clipFn(); ctx.clip(); ctx.beginPath(); ctx.moveTo(a[0] - ux / ul * e, a[1] - uy / ul * e); ctx.lineTo(a[0] + ux / ul * 4, a[1] + uy / ul * 4); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.moveTo(a[0] - ux / ul * e, a[1] - uy / ul * e); ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    }
    return { ang: Math.atan2(b[1] - c[1], b[0] - c[0]), c };
  }
  /* point + normal on a quadratic at u */
  function qpt(a, c, b, u) { const v = 1 - u; const x = v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], y = v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]; const tx = 2 * v * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), ty = 2 * v * (c[1] - a[1]) + 2 * u * (b[1] - c[1]), l = Math.hypot(tx, ty) || 1; return { x, y, nx: -ty / l, ny: tx / l }; }
  function bars(ctx, a, c, b, us, w, col, side) { for (const u of us) { const q = qpt(a, c, b, u); ctx.beginPath(); ctx.moveTo(q.x + q.nx * w * 0.5 * side, q.y + q.ny * w * 0.5 * side); ctx.lineTo(q.x - q.nx * w * 0.05 * side, q.y - q.ny * w * 0.05 * side); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w * 0.3; ctx.stroke(); } }

  /* ======================================================================
     THE CAT — parametric rig
     ====================================================================== */
  const EXPR = {
    smug: { lid: 0.46, la: 0.02, pup: [0.25, 0.3], mouth: 'smirk' },
    deadpan: { lid: 0.5, la: 0, pup: [0, 0.25], mouth: 'flat', bags: 1 },
    shock: { lid: 0, la: 0, pup: [0, 0], ps: 0.55, mouth: 'gasp' },
    angry: { lid: 0.3, la: 0.42, pup: [0.2, 0.2], mouth: 'frown' },
    grin: { lid: 0.28, la: -0.06, pup: [0.2, 0.15], mouth: 'grin' },
    sly: { lid: 0.56, la: 0.1, pup: [0.85, 0.3], mouth: 'smirk' },
    asleep: { lid: 1, mouth: 'flat', shut: 'down' },
    yawn: { lid: 1, mouth: 'yawn', shut: 'tight' },
    hungry: { lid: 0.12, la: -0.05, pup: [0.3, 0.45], ps: 1.25, mouth: 'drool' },
    sad: { lid: 0.36, la: -0.4, pup: [0, 0.55], mouth: 'sadm' },
    happy: { lid: 1, mouth: 'open', shut: 'up' },
  };
  /* big oval strip-cat eye: white, black pupil, heavy orange lid. yl = shared lid line (so both lids read as one) */
  function eye(ctx, cx, cy, rx, ry, e, ins, t, seed, yl0) {
    const shut = e.lid >= 0.98 || blink(t, seed);
    ctx.save();
    U.ell(ctx, cx, cy, rx, ry); ctx.fillStyle = shut ? P.fur : P.white; ctx.fill();
    if (!shut) {
      ctx.save(); ctx.clip();
      const ps = e.ps || 1, px = cx + ins * rx * 0.16 + (e.pup ? e.pup[0] : 0) * rx * 0.42, py = cy + ry * 0.2 + (e.pup ? e.pup[1] : 0) * ry * 0.32;
      U.ell(ctx, px, py, rx * 0.21 * ps, ry * 0.21 * ps); ctx.fillStyle = INK; ctx.fill();
      const yl = yl0 !== undefined ? yl0 : cy - ry + e.lid * 2 * ry, sl = (e.la || 0) * rx * ins;
      ctx.beginPath(); ctx.moveTo(cx - rx - 8, cy - ry - 12); ctx.lineTo(cx + rx + 8, cy - ry - 12); ctx.lineTo(cx + rx + 8, yl + sl); ctx.quadraticCurveTo(cx, yl + 3, cx - rx - 8, yl - sl); ctx.closePath();
      ctx.fillStyle = P.fur; ctx.fill();
      if (e.lid > 0.04) { ctx.beginPath(); ctx.moveTo(cx + rx + 8, yl + sl); ctx.quadraticCurveTo(cx, yl + 3, cx - rx - 8, yl - sl); line(ctx, 7.5); }
      ctx.restore();
    }
    U.ell(ctx, cx, cy, rx, ry); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    if (shut) {
      const k = e.shut === 'up' ? -1 : 1;
      ctx.beginPath(); ctx.moveTo(cx - rx * 0.8, cy + ry * 0.3 - k * 3); ctx.quadraticCurveTo(cx, cy + ry * 0.3 + k * ry * 0.34, cx + rx * 0.8, cy + ry * 0.3 - k * 3); line(ctx, 6.5);
      if (e.shut === 'tight') { seg(ctx, cx - rx * 0.5, cy + 2, cx - rx * 0.8, cy - 10, 4); seg(ctx, cx + rx * 0.5, cy + 2, cx + rx * 0.8, cy - 10, 4); }
    }
    if (e.bags && !shut) arc(ctx, cx, cy + ry + 4, rx * 0.6, 5, 0.15 * Math.PI, 0.85 * Math.PI, 3.5);
    ctx.restore();
  }
  function catHead(ctx, e, ex, t, o) {
    const hair = o.hair;
    // ears (behind): small rounded triangles with inner hatching
    const ear = (bx1, by1, tx, ty, bx2, by2, k) => {
      ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.quadraticCurveTo((bx1 + tx) / 2 - 12, (by1 + ty) / 2 - 6, tx + jit(k), ty + jit(k + 1)); ctx.quadraticCurveTo((bx2 + tx) / 2 + 12, (by2 + ty) / 2 - 6, bx2, by2); ctx.closePath(); ink(ctx, P.fur, 9);
      for (let i = 0; i < 3; i++) { const u = 0.3 + i * 0.2, qx = U.lerp(bx1, bx2, u), qy = U.lerp(by1, by2, u); seg(ctx, U.lerp(qx, tx, 0.16), U.lerp(qy, ty, 0.16), U.lerp(qx, tx, 0.6 - Math.abs(i - 1) * 0.12), U.lerp(qy, ty, 0.6 - Math.abs(i - 1) * 0.12), 3.2); }
    };
    ear(-120, -44, -106, -124, -50, -90, 11);
    ear(62, -92, 112, -122, 126, -44, 15);
    // jowl tufts
    const tuft = (pts, k) => { U.poly(ctx, bo(pts, k, 1.4)); ink(ctx, P.fur, 8); };
    tuft([[-120, 30], [-160, 44], [-128, 54], [-150, 78], [-100, 80]], 21);
    tuft([[126, 26], [158, 38], [132, 48], [148, 70], [108, 74]], 25);
    if (hair) { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.18 + i * 0.105), r1 = 96, r2 = 130 + (i % 2) * 14; U.poly(ctx, [[Math.cos(a - 0.09) * r1 * 1.36, Math.sin(a - 0.09) * r1 - 8], [Math.cos(a) * r2 * 1.36, Math.sin(a) * r2 - 8], [Math.cos(a + 0.09) * r1 * 1.36, Math.sin(a + 0.09) * r1 - 8]]); ink(ctx, P.fur, 7); } }
    // skull: wide, jowly oval
    const jd = { grin: 18, open: 10, drool: 10, gasp: 12, yawn: 58 }[e.mouth] || 0;      // jaw drop
    const hp = bo([[-136, 14], [-126, -40], [-88, -84], [-16, -100], [54, -96], [110, -62], [138, -8], [134, 44 + jd * 0.35], [96, 88 + jd * 0.9], [18, 106 + jd], [-76, 94 + jd * 0.9], [-126, 58 + jd * 0.35]], 31, 1.2);
    U.curve(ctx, hp, true); ink(ctx, P.fur, 10);
    // black cheek stripes
    ctx.save(); U.curve(ctx, hp, true); ctx.clip(); ctx.fillStyle = INK;
    [[[-146, -34], [-98, -22], [-146, -12]], [[-150, 0], [-100, 6], [-148, 20]], [[-146, 32], [-104, 34], [-140, 48]],
     [[146, -36], [112, -26], [148, -16]], [[150, -4], [112, 2], [150, 14]]].forEach((m) => { U.poly(ctx, m); ctx.fill(); });
    ctx.restore();
    // ---- muzzle + mouth block (authored at 1x around x=32, drawn enlarged) ----
    ctx.save(); ctx.translate(-21.6, -3.2); ctx.scale(1.3, 1.3);
    const mx = 32;
    // the mouth is clipped to the skull: nothing of it may hang below the jowls (that read as a second mouth on the chest)
    ctx.save(); U.curve(ctx, hp.map((q) => [(q[0] + 21.6) / 1.3, (q[1] + 3.2) / 1.3]), true); ctx.clip();
    if (e.mouth === 'yawn') {
      U.ell(ctx, mx + 2, 80, 42, 46); ink(ctx, P.mouth, 8);
      ctx.save(); U.ell(ctx, mx + 2, 80, 42, 46); ctx.clip(); U.ell(ctx, mx + 4, 122, 30, 24); ctx.fillStyle = P.pink; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      U.poly(ctx, [[mx - 22, 48], [mx - 15, 66], [mx - 8, 48]]); ink(ctx, P.white, 4); U.poly(ctx, [[mx + 12, 48], [mx + 19, 66], [mx + 26, 48]]); ink(ctx, P.white, 4);
    } else if (e.mouth === 'grin') {
      // the toothy grin: a crescent tucked up under the muzzle puffs, wholly inside the face
      const gp = () => { ctx.beginPath(); ctx.moveTo(-30, 46); ctx.quadraticCurveTo(mx, 58, 94, 42); ctx.quadraticCurveTo(84, 92, mx, 94); ctx.quadraticCurveTo(-18, 92, -30, 46); ctx.closePath(); };
      gp(); ink(ctx, P.white, 6);
      ctx.save(); gp(); ctx.clip(); for (let i = -2; i <= 3; i++) seg(ctx, mx - 4 + i * 18, 50, mx - 4 + i * 17, 96, 2.6); ctx.beginPath(); ctx.moveTo(-26, 70); ctx.quadraticCurveTo(mx, 80, 90, 66); line(ctx, 2.6); ctx.restore();
    } else if (e.mouth === 'gasp' || e.mouth === 'open' || e.mouth === 'drool') {
      /* ONE open mouth hanging straight from the muzzle: its top is tucked under the puffs, so the puffs' lower lines are its upper lip
         (no chin patch in between — that gap made the opening read as a second mouth under the chin) */
      const g = e.mouth === 'gasp', mp = () => { if (g) U.ell(ctx, mx + 2, 66, 15, 29); else { ctx.beginPath(); ctx.moveTo(mx - 34, 48); ctx.quadraticCurveTo(mx, 118, mx + 38, 46); ctx.closePath(); } };
      mp(); ink(ctx, P.mouth, 6);
      ctx.save(); mp(); ctx.clip(); U.ell(ctx, mx + 2, g ? 90 : 86, g ? 10 : 18, g ? 6 : 10); ctx.fillStyle = P.pink; ctx.fill(); ctx.restore();
    }
    ctx.restore();
    // chin (closed mouths only) + muzzle puffs
    if (e.mouth !== 'yawn' && e.mouth !== 'gasp' && e.mouth !== 'open' && e.mouth !== 'drool' && e.mouth !== 'grin') { U.ell(ctx, mx, 62, 30, 17); ctx.fillStyle = P.muz; ctx.fill(); if (e.mouth === 'smirk' || e.mouth === 'flat' || e.mouth === 'frown' || e.mouth === 'sadm') arc(ctx, mx, 62, 30, 17, 0.2 * Math.PI, 0.8 * Math.PI, 3.4); }
    const lift = e.mouth === 'yawn' ? -8 : 0;
    U.ell(ctx, 4, 44 + lift, 42, 28); ctx.fillStyle = P.muz; ctx.fill(); U.ell(ctx, 60, 42 + lift, 34, 25); ctx.fillStyle = P.muz; ctx.fill();
    const a0 = e.mouth === 'frown' || e.mouth === 'sadm' || e.mouth === 'gasp' ? 0.12 : 0.0, a1 = e.mouth === 'smirk' || e.mouth === 'grin' || e.mouth === 'open' || e.mouth === 'drool' ? 1.12 : e.mouth === 'gasp' ? 0.88 : 0.95;   /* gasp: the puff lines droop at both ends, so the open O reads as shock, not a grin */
    arc(ctx, 4, 44 + lift, 42, 28, a0 * Math.PI, a1 * Math.PI, 4.6); arc(ctx, 60, 42 + lift, 34, 25, (1 - a1 + 0.1) * Math.PI, (1 - a0) * Math.PI, 4.6);
    if (e.mouth === 'frown') { ctx.beginPath(); ctx.moveTo(mx - 20, 84); ctx.quadraticCurveTo(mx, 72, mx + 22, 84); line(ctx, 3.6); }
    // whisker dots + whiskers
    ctx.fillStyle = INK; [[-12, 40], [2, 50], [-6, 56], [62, 38], [74, 48], [64, 54]].forEach((d) => { U.circ(ctx, d[0], d[1] + lift, 2.2); ctx.fill(); });
    [[-34, 40, -96, 30], [-36, 49, -100, 52], [-32, 58, -92, 74]].forEach((w, i) => seg(ctx, w[0], w[1] + lift, w[2] + jit(40 + i, 2), w[3] + lift + jit(44 + i, 2), 2.5));
    [[92, 38, 134, 26], [94, 46, 138, 46], [90, 54, 130, 66]].forEach((w, i) => seg(ctx, w[0], w[1] + lift, w[2] + jit(50 + i, 2), w[3] + lift + jit(54 + i, 2), 2.5));
    ctx.restore();
    if (e.mouth === 'drool') { ctx.save(); ctx.translate(-21.6, -3.2); ctx.scale(1.3, 1.3); ctx.beginPath(); ctx.moveTo(mx + 26, 66); ctx.quadraticCurveTo(mx + 36, 92 + 6 * Math.sin((t || 0) * 5), mx + 28, 100); ctx.quadraticCurveTo(mx + 18, 90, mx + 26, 66); ctx.closePath(); ctx.fillStyle = '#bfe6ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore(); }
    // eyes: two huge joined ovals, far then near, sharing one heavy lid line
    const NE = [-26, -38, 43, 55], FE = [51, -40, 36, 50], lift2 = e.mouth === 'yawn' ? -6 : 0;
    const yl = NE[1] - NE[3] + e.lid * 2 * NE[3];
    eye(ctx, FE[0], FE[1] + lift2, FE[2], FE[3], e, -1, t, 3 + (o.seed || 0), yl + lift2 - 1);
    eye(ctx, NE[0], NE[1] + lift2, NE[2], NE[3], e, 1, t, 3 + (o.seed || 0), yl + lift2);
    // small pink nose tucked under the eyes
    U.ell(ctx, 19, 22 + lift2 * 0.5, 15, 11.5); ink(ctx, P.nose, 5.5);
  }

  /* pose table — torso space: origin = ground centre, y up is negative. Shoulders near (-70,-150) far (80,-148), under the jowls. */
  const BASE = { rot: 0, dx: 0, dy: 0, lean: 0, sq: 1, head: [12, -282, 0], aN: [-104, -92], aF: [108, -100], bN: 26, bF: -26, hN: 'mitt', hF: 'mitt', legs: 'stand', tail: 'up', front: 0, holdAt: [70, -138] };
  const POSES = {
    stand: {},
    smug: { lean: -0.05, head: [10, -284, -0.06], aN: [50, -142], aF: [-30, -150], bN: 34, bF: 30, hF: 'none', front: 1, tail: 'curl' },
    table: { aN: [-34, -124], aF: [126, -126], bN: 16, bF: -14, front: 1, legs: 'none', tail: 'none', holdAt: [40, -150] },
    sit: { legs: 'sit', aN: [-70, -58], aF: [112, -84], bN: 24, bF: -20, tail: 'down' },
    lieback: { lie: 'sleep' },   // stretched out on the floor, head resting low, front paws tucked under the chin (drawn by catLie)
    lieside: { lie: 'side' },    // stretched out on his side, cheek propped up on the near paw (drawn by catLie)
    sleep: { sq: 0.6, head: [70, -148, 0.22], hN: 'none', hF: 'none', aN: [-40, -40], aF: [60, -40], legs: 'tuck', tail: 'wrap' },
    walk: { lean: 0.06, legs: 'walk', aN: [-96, -116], aF: [124, -112], bN: 22, bF: -20 },
    kick: { lean: -0.3, legs: 'kick', head: [-4, -284, -0.12], aN: [-174, -204], aF: [60, -90], bN: 22, bF: -30, hN: 'open', tail: 'straight', dy: 0 },
    point: { aN: [-104, -92], aF: [206, -196], bF: -8, hF: 'point', front: 1 },
    shrug: { aN: [-178, -150], aF: [196, -156], bN: -46, bF: 46, hN: 'open', hF: 'open', head: [12, -272, 0.04], front: 1, tail: 'down' },   // tail down: raised, its tip sat behind the near paw like a thumbs-up
    eat: { aN: [16, -150], aF: [120, -124], bN: 30, bF: -12, front: 1, holdAt: [16, -150], holdOne: 1, holdRot: 0.45, tail: 'none' },   // the fork tilts into the mouth
    hold: { aN: [30, -128], aF: [112, -138], bN: 34, bF: -18, front: 1, holdAt: [72, -140] },
    cling: { sq: 1.12, head: [8, -300, 0], aN: [-176, -440], aF: [196, -440], bN: -60, bF: 60, hN: 'claw', hF: 'claw', legs: 'hang', tail: 'puff', back: 1 },   // arms up beside the head, not across the face
    // raised arms leave the body under the jowls and bow outward past the cheeks (straight up they'd sprout from behind the head)
    yawn: { lean: -0.08, head: [6, -286, -0.2], aN: [-230, -280], aF: [230, -280], bN: -80, bF: 80, hN: 'fist', hF: 'fist', tail: 'straight' },
    wave: { aN: [-104, -92], aF: [232, -300], bF: 70, hF: 'open' },
    hug: { aN: [72, -72], aF: [20, -104], bN: 40, bF: 30, front: 1, holdAt: [36, -96], hF: 'none', head: [6, -282, 0.1] },
    mic: { aN: [-150, -160], aF: [118, -214], bN: 30, bF: -40, hN: 'open', front: 1, holdAt: [118, -214], holdOne: 2, lean: 0.04 },
    facepalm: { aN: [-104, -92], aF: [40, -290], bF: 60, hF: 'palm', front: 1, head: [12, -278, 0.14] },
    slump: { lean: 0.12, head: [24, -270, 0.18], aN: [-86, -70], aF: [112, -66], bN: 10, bF: -10, tail: 'down' },
  };
  /* paws: wrist at the origin, pointing +x. A mitten that widens out of the arm and ends in three rounded toes
     (toe centres on a fan, k = how far the toes reach). Outline is left open at the wrist so it flows into the arm. */
  function pawPath(ctx, k, r) {
    const tx = 12 + 24 * k;
    ctx.beginPath(); ctx.moveTo(-4, -17); ctx.quadraticCurveTo(6, -25, tx - 16, -23);
    ctx.arc(tx - 5, -12, r, -2.0, 0.75); ctx.arc(tx, 0, r, -0.75, 0.75); ctx.arc(tx - 5, 12, r, -0.75, 2.0);
    ctx.quadraticCurveTo(6, 25, -4, 17);
    return tx;
  }
  function paw(ctx, col, k, r) {
    const tx = pawPath(ctx, k, r);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
    ctx.shadowColor = INK; ctx.shadowOffsetX = 1.1 * K; ctx.shadowOffsetY = 1.8 * K; ctx.stroke(); ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
    pawPath(ctx, k, r); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    pawPath(ctx, k, r); line(ctx, 4.5);                    // crisp outline on top of the fill (still open at the wrist)
    const vx = tx - 5 + r * Math.cos(0.75), vy = -12 + r * Math.sin(0.75);
    seg(ctx, vx, vy, vx - 9, vy + 1.5, 3.6); seg(ctx, vx, -vy, vx - 9, -vy - 1.5, 3.6);   // toe splits
  }
  function hand(ctx, x, y, ang, kind, col) {
    if (kind === 'none') return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    if (kind === 'open' || kind === 'claw' || kind === 'palm') {          // splayed: three stout toes fanning out of a pad
      const sp = kind === 'palm' ? 0.22 : 0.46;
      for (let i = -1; i <= 1; i++) { ctx.save(); ctx.translate(14, 0); ctx.rotate(i * sp); U.rrect(ctx, 0, -9.5, kind === 'claw' ? 30 : 34, 19, 9.5); ink(ctx, col, 8); if (kind === 'claw') { U.poly(ctx, [[30, -5], [44, 0], [30, 5]]); ink(ctx, P.white, 3); } ctx.restore(); }
      ctx.beginPath(); ctx.moveTo(-4, -17); ctx.quadraticCurveTo(10, -26, 24, -18); ctx.quadraticCurveTo(30, 0, 24, 18); ctx.quadraticCurveTo(10, 26, -4, 17); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-4, -17); ctx.quadraticCurveTo(10, -26, 22, -19); ctx.moveTo(22, 19); ctx.quadraticCurveTo(10, 26, -4, 17); line(ctx, 4.5);
    } else if (kind === 'point') {
      U.rrect(ctx, 14, -14, 46, 17, 8.5); ink(ctx, col, 8);              // index toe sticking straight out
      paw(ctx, col, 0.55, 9);
    } else paw(ctx, col, kind === 'fist' ? 0.62 : 1, kind === 'fist' ? 9.5 : 10);
    ctx.restore();
  }
  function foot(ctx, x, y, r, sc) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r || 0); ctx.scale(sc || 1, sc || 1);
    ctx.beginPath(); ctx.moveTo(-44, 8); ctx.quadraticCurveTo(-50, -20, -8, -22); ctx.quadraticCurveTo(40, -26, 52, -4); ctx.quadraticCurveTo(56, 16, 24, 16); ctx.lineTo(-30, 16); ctx.quadraticCurveTo(-44, 16, -44, 8); ctx.closePath(); ink(ctx, P.fur, 9);
    arc(ctx, 34, -4, 10, 12, -1.9, -0.2, 3.5); arc(ctx, 18, -8, 10, 12, -1.9, -0.4, 3.5);
    ctx.restore();
  }
  function tail(ctx, kind, t) {
    if (kind === 'none') return;
    const sway = Math.sin(Math.floor((t || 0) * 3.5) * 1.9) * 7;
    let a = [-80, -62], b, bend;
    if (kind === 'up') { b = [-182 + sway, -196]; bend = -64; }
    else if (kind === 'curl') { b = [-176, -110 + sway]; bend = -78; }
    else if (kind === 'down') { b = [-200, -26]; bend = 30; }
    else if (kind === 'straight') { b = [-214, -140]; bend = -8; }
    else if (kind === 'wrap') { a = [-96, -40]; b = [30, -16]; bend = 92; }
    else if (kind === 'puff') { b = [-190, -150]; bend = -30; }
    else if (kind === 'floor') { b = [-100, 78]; bend = -16; }
    const w = kind === 'puff' ? 44 : 34, w1 = kind === 'puff' ? 30 : 20;
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, c = [mx - dy / L * bend, my + dx / L * bend];
    const wAt = (u) => w + (w1 - w) * Math.pow(u, 1.2);
    if (kind === 'puff') { for (let i = 0; i < 7; i++) { const q = qpt(a, c, b, 0.2 + i * 0.12), sd = i % 2 ? 1 : -1; U.poly(ctx, [[q.x + q.nx * 14 * sd - 8, q.y + q.ny * 14 * sd], [q.x + q.nx * 42 * sd, q.y + q.ny * 42 * sd], [q.x + q.nx * 14 * sd + 10, q.y + q.ny * 14 * sd + 6]]); ink(ctx, P.fur, 6); } }
    const N = 22, Lp = [], Rp = [];
    for (let i = 0; i <= N; i++) { const u = i / N, q = qpt(a, c, b, u), hw = wAt(u) / 2; Lp.push([q.x + q.nx * hw, q.y + q.ny * hw]); Rp.push([q.x - q.nx * hw, q.y - q.ny * hw]); }
    const e = qpt(a, c, b, 1), an = Math.atan2(e.ny, e.nx), ta = an - Math.PI / 2, tip = [e.x + Math.cos(ta) * w1 * 0.9, e.y + Math.sin(ta) * w1 * 0.9];
    ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]); for (const q of Lp) ctx.lineTo(q[0], q[1]);
    ctx.quadraticCurveTo(tip[0] + Math.cos(an) * w1 * 0.55, tip[1] + Math.sin(an) * w1 * 0.55, tip[0], tip[1]);      // soft, slightly pointed tip
    ctx.quadraticCurveTo(tip[0] - Math.cos(an) * w1 * 0.55, tip[1] - Math.sin(an) * w1 * 0.55, Rp[N][0], Rp[N][1]);
    for (let i = N; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); ink(ctx, P.fur, 9);
    for (const u of [0.3, 0.48, 0.66, 0.84]) { const q = qpt(a, c, b, u), hw = wAt(u) / 2; ctx.beginPath(); ctx.moveTo(q.x + q.nx * hw, q.y + q.ny * hw); ctx.lineTo(q.x - q.nx * hw * 0.1, q.y - q.ny * hw * 0.1); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = hw * 0.62; ctx.stroke(); }
  }
  const bodyPts = (sq) => { const mp = (p) => [p[0] * (1 + (1 - sq) * 0.45), -22 + (p[1] + 22) * sq]; return bo([[-50, -212], [44, -214], [86, -160], [110, -96], [96, -44], [36, -22], [-46, -22], [-100, -42], [-114, -96], [-88, -160]], 61, 1.2).map(mp); };
  function catBody(ctx, sq) {
    const mp = (p) => [p[0] * (1 + (1 - sq) * 0.45), -22 + (p[1] + 22) * sq];
    const pts = bodyPts(sq);
    U.curve(ctx, pts, true); ink(ctx, P.fur, 10);
    ctx.save(); U.curve(ctx, pts, true); ctx.clip(); ctx.fillStyle = INK;
    [[[-134, -172], [-60, -154], [-134, -146]], [[-146, -128], [-64, -112], [-146, -102]], [[-146, -84], [-66, -72], [-142, -58]]].forEach((m) => { U.poly(ctx, m.map(mp)); ctx.fill(); });
    ctx.restore();
  }
  function legs(ctx, kind, t) {
    if (kind === 'none') return;
    if (kind === 'stand') { foot(ctx, 58, -16, -0.04, 0.94); foot(ctx, -34, -14, 0.02, 1); }
    else if (kind === 'walk') { limb(ctx, [36, -50], [84, -22], 8, 34, P.fur, 10); foot(ctx, 96, -22, -0.35, 0.94); limb(ctx, [-30, -48], [-62, -18], -6, 34, P.fur, 10); foot(ctx, -52, -14, 0.12, 1); }
    else if (kind === 'kick') { limb(ctx, [-20, -46], [-30, -20], 0, 34, P.fur, 10); foot(ctx, -24, -14, 0.05, 1); limb(ctx, [40, -60], [150, -96], -12, 36, P.fur, 12); foot(ctx, 176, -100, -0.5, 1.06); }
    else if (kind === 'sit') { limb(ctx, [50, -46], [112, -34], -4, 34, P.fur, 10); foot(ctx, 138, -32, -0.32, 0.9); limb(ctx, [10, -42], [70, -24], -4, 36, P.fur, 10); foot(ctx, 98, -20, -0.26, 0.96); }
    else if (kind === 'hang') { limb(ctx, [36, -46], [44, 6], 4, 32, P.fur, 10); foot(ctx, 52, 16, 0.5, 0.9); limb(ctx, [-34, -46], [-40, 10], -4, 32, P.fur, 10); foot(ctx, -34, 22, 0.6, 0.96); }
    else if (kind === 'tuck') { foot(ctx, 84, -12, 0, 0.8); }
    else if (kind === 'lie') { limb(ctx, [-30, -50], [-36, 26], -4, 34, P.fur, 10); foot(ctx, -24, 34, 0.1, 0.96); limb(ctx, [36, -52], [44, 22], 4, 34, P.fur, 10); foot(ctx, 52, 30, 0.1, 0.92); }
  }
  /* Garfield lying on the floor — built upright (not the standing figure rotated 90°, which hid the body behind the head and made the legs
     look like they grew out of his skull). Head at the left; the long pear body runs right to the rump, with the hind feet flat on the
     floor and the tail lying behind. kind 'side': cheek propped on the near paw · 'sleep': head resting low, front paws tucked under the chin */
  function catLie(ctx, o, kind, ex, t, hair) {
    const part = o.part || 'all', sl = kind === 'sleep', br = Math.sin((t || 0) * 1.6) * 2.5, OX = 24;
    const H = sl ? [-128, -150, -0.3] : [-126, -212, -0.1];
    const nearPaw = sl ? [-50, -26] : [-176, -112], farPaw = sl ? [10, -22] : [-6, -22];
    const out = outer(o), Wp = (x, y) => out(x + OX, y);
    if (part !== 'arms') {
      open(ctx, o); ctx.translate(OX, 0);
      ctx.save(); ctx.translate(152, -8); ctx.scale(-1, 1); tail(ctx, 'down', t); ctx.restore();      // tail along the floor behind the rump
      foot(ctx, 252, -34, -0.14, 0.82);                                                                   // far hind foot, peeking out behind
      const pts = bo([[-112, -12], [20, -4], [160, -6], [236, -38], [254, -104], [226, -168 - br], [148, -198 - br], [40, -192 - br], [-56, -178], [-112, -136], [-132, -72]], 71, 1.2);
      U.curve(ctx, pts, true); ink(ctx, P.fur, 10);
      ctx.save(); U.curve(ctx, pts, true); ctx.clip(); ctx.fillStyle = INK;
      [6, 64, 122, 178].forEach((x, i) => { U.poly(ctx, bo([[x - 16, -222], [x + 6 + i * 2, -150], [x + 20, -222]], 80 + i * 6, 1)); ctx.fill(); });   // back stripes
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(118, -156); ctx.quadraticCurveTo(104, -62, 170, -22); line(ctx, 4.5);   // the haunch
      foot(ctx, 262, -16, 0, 0.92);                                                                       // near hind foot, flat on the floor
      const arm = (e, w, bend, kind, ang) => { const r = limb(ctx, e, w, bend, 30, P.fur, 10); hand(ctx, w[0], w[1], ang === undefined ? r.ang : ang, kind, P.fur); };
      if (sl) arm([30, -70], farPaw, 10, 'mitt', 0.3);                                                    // far paw tucked forward
      else arm([-20, -96], farPaw, -12, 'mitt', 0.5);                                                     // far paw resting on the floor
      ctx.save(); ctx.translate(H[0], H[1] + (sl ? br * 0.4 : 0)); ctx.rotate(H[2]);
      const eo = Object.assign({}, EXPR[ex] || EXPR.smug); if (o.look) eo.pup = o.look;
      catHead(ctx, eo, ex, t, { hair, seed: o.seed });
      ctx.restore();
      if (sl) arm([-6, -58], nearPaw, 8, 'mitt', Math.PI - 0.2);                                          // near paw tucked under the chin
      else arm([-118, -22], nearPaw, -14, 'mitt', -1.95);                                                 // elbow on the floor, paw under the cheek
      ctx.restore();
    }
    const tp = rot2(0, -150, H[2]), mo = rot2(20, 80, H[2]);
    const A = { head: Wp(H[0], H[1]), mouth: Wp(H[0] + mo[0], H[1] + mo[1]), top: Wp(H[0] + tp[0], H[1] + tp[1]), handN: Wp(nearPaw[0], nearPaw[1]), handF: Wp(farPaw[0], farPaw[1]), hold: Wp(-40, -110) };
    if ((o.z !== undefined ? o.z : ex === 'asleep') && part !== 'arms') { const sc = (o.s || 1); GF.prop.zzz(ctx, { x: A.top[0] + 70 * sc, y: A.top[1] + 10 * sc, t, s: sc }); }
    return A;
  }
  const HOLD_S = { mug: 0.95, lasagna: 0.8, pudding: 1, teddy: 0.9, fork: 1, mic: 1, newspaper: 1, bell: 0.8, bowl: 0.8 };
  GF.cat = function (ctx, o) {
    o = o || {};
    const p = Object.assign({}, BASE, typeof o.pose === 'object' ? o.pose : (POSES[o.pose] || POSES.stand));
    const ex = o.expr || 'smug', t = o.t || 0, part = o.part || 'all';
    const hair = o.hair !== undefined ? o.hair : (ex === 'shock' && (o.pose === 'cling')) ? 1 : 0;
    if (p.lie) return catLie(ctx, o, p.lie, ex, t, hair);
    open(ctx, o);
    ctx.translate(p.dx, p.dy); ctx.rotate(p.rot);
    // shoulders sit on the sides of the pear body just under the jowls — never inside the face (arms rooted at the chin looked like they grew out of his cheeks)
    const S_N = [-70, -22 + (-150 + 22) * p.sq], S_F = [72, -22 + (-148 + 22) * p.sq];
    const inBody = () => U.curve(ctx, bodyPts(p.sq), true);
    const torso = () => { ctx.save(); ctx.translate(0, -40); ctx.rotate(p.lean); ctx.translate(0, 40); };
    const drawHold = () => {
      if (!o.hold) return; ctx.save(); ctx.translate(p.holdAt[0], p.holdAt[1]);
      if (typeof o.hold === 'function') o.hold(ctx); else if (GF.prop[o.hold]) { const save = [K, BS]; GF.prop[o.hold](ctx, Object.assign({ x: 0, y: o.hold === 'fork' || o.hold === 'mic' ? 20 : 34, s: o.holdS || HOLD_S[o.hold] || 1, t, rot: p.holdRot || 0 }, o.holdO || {})); K = save[0]; BS = save[1]; }
      ctx.restore();
    };
    const arm = (S, H, bend, kind) => { if (kind === 'none' && !bend) return; const r = limb(ctx, S, H, bend, 30, P.fur, 22, inBody); hand(ctx, H[0], H[1], r.ang, kind, P.fur); };
    if (part !== 'arms') {
      legs(ctx, p.legs === 'kick' || p.legs === 'walk' || p.legs === 'hang' || p.legs === 'lie' ? 'none' : p.legs, t);
      torso();
      tail(ctx, p.tail, t);
      if (p.back) { arm(S_F, p.aF, p.bF, p.hF); arm(S_N, p.aN, p.bN, p.hN); }
      else if (!p.front && p.hF !== 'none') arm(S_F, p.aF, p.bF, p.hF);
      ctx.restore();
      if (p.legs === 'kick' || p.legs === 'walk' || p.legs === 'hang' || p.legs === 'lie') legs(ctx, p.legs, t);
      torso();
      catBody(ctx, p.sq);
      // collar + tag
      const ny = -22 + (-206 + 22) * p.sq;
      // head
      ctx.save(); ctx.translate(p.head[0], p.head[1]); ctx.rotate(p.head[2]);
      const idle = Math.floor(t * 2) % 2 ? 0 : 1.5; ctx.translate(0, idle * (ex === 'asleep' ? 2 : 0));
      const eo = Object.assign({}, EXPR[ex] || EXPR.smug); if (o.look) eo.pup = o.look;
      catHead(ctx, eo, ex, t, { hair, seed: o.seed });
      ctx.restore();
      ctx.restore();
    }
    if (part !== 'body') {
      torso();
      if (p.front && p.holdOne !== 2) { if (p.hF !== 'none' || p.bF) arm(S_F, p.aF, p.bF, p.hF); }
      if (!p.holdOne) drawHold();
      if (p.holdOne === 2) { drawHold(); arm(S_F, p.aF, p.bF, 'fist'); }
      if (p.holdOne === 1) drawHold();
      if (p.hN !== 'none' && !p.back) arm(S_N, p.aN, p.bN, p.holdOne === 1 && o.hold ? 'fist' : p.hN);
      ctx.restore();
    }
    ctx.restore();
    const wantZ = (o.z !== undefined ? o.z : ex === 'asleep') && part !== 'arms';
    // anchors
    const out = outer(o);
    const tf = (x, y) => { let q = rot2(x, y, p.lean, 0, -40); q = rot2(q[0], q[1], p.rot); return out(q[0] + p.dx, q[1] + p.dy); };
    const hc = [p.head[0], p.head[1]], mo = rot2(20, 80, p.head[2]), tp = rot2(0, -150, p.head[2]);
    const A = { head: tf(hc[0], hc[1]), mouth: tf(hc[0] + mo[0], hc[1] + mo[1]), top: tf(hc[0] + tp[0], hc[1] + tp[1]), handN: tf(p.aN[0], p.aN[1]), handF: tf(p.aF[0], p.aF[1]), hold: tf(p.holdAt[0], p.holdAt[1]) };
    if (wantZ) { const sc = (o.s || 1); GF.prop.zzz(ctx, { x: A.top[0] + 70 * sc, y: A.top[1] + 10 * sc, t, s: sc }); }
    return A;
  };
  GF.POSES = POSES; GF.EXPR = EXPR; GF.ink = ink; GF.line = line; GF.pal = P;
  /* ======================================================================
     PROPS
     ====================================================================== */
  const prop = GF.prop = {};
  const txt = (ctx, s, x, y, px, col, fam, al) => { ctx.font = `${fam === 'Comic Neue' ? 700 : 400} ${px}px "${fam || 'Bangers'}", sans-serif`; ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col || INK; ctx.fillText(s, x, y); };
  prop.steam = function (ctx, o) { open(ctx, o); const f = Math.floor((o.t || 0) * 4); for (let i = 0; i < 3; i++) { const x = (i - 1) * 26, ph = f * 1.7 + i * 2.1; ctx.beginPath(); ctx.moveTo(x, 0); ctx.bezierCurveTo(x + 14 * Math.sin(ph), -18, x - 14 * Math.sin(ph), -36, x + 6 * Math.sin(ph + 1), -56 - (i === 1 ? 14 : 0)); line(ctx, 3.5); } ctx.restore(); };
  prop.zzz = function (ctx, o) { open(ctx, o); const ph = ((o.t || 0) * 0.7) % 1; ['Z', 'z', 'z'].forEach((c, i) => { if (ph * 3.6 < i) return; ctx.save(); ctx.translate(i * 34, -i * 40); ctx.rotate(-0.15 + i * 0.1); txt(ctx, c, 0, 0, 62 - i * 12, INK); ctx.restore(); }); ctx.restore(); };
  prop.sweat = function (ctx, o) { open(ctx, o); const f = Math.floor((o.t || 0) * 6) % 3; for (let i = 0; i < 3; i++) { const a = -2.4 + i * 0.5, r = 26 + ((i + f) % 3) * 12; ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(9, 4, 0, 8); ctx.quadraticCurveTo(-9, 4, 0, -12); ink(ctx, '#bfe6ff', 4); ctx.restore(); } ctx.restore(); };
  prop.stars = function (ctx, o) { open(ctx, o); const f = Math.floor((o.t || 0) * 6) * 0.5; for (let i = 0; i < 3; i++) { const a = f + i * TAU / 3, x = Math.cos(a) * 60, y = Math.sin(a) * 16; ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 15, b = k * Math.PI / 5 - Math.PI / 2; ctx.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } ctx.closePath(); ink(ctx, P.gold, 4); } ctx.restore(); };
  prop.motion = function (ctx, o) { open(ctx, o); const n = o.n || 4, L = o.len || 120; for (let i = 0; i < n; i++) { const y = (i - (n - 1) / 2) * 22, l = L * (0.6 + 0.4 * U.hash2(i, BS)); seg(ctx, -l, y, -14 - 20 * U.hash2(i + 9, BS), y, 4); } ctx.restore(); };
  prop.lasagna = function (ctx, o) {
    open(ctx, o);
    U.poly(ctx, [[-104, -54], [104, -54], [112, -64], [-112, -64]]); ink(ctx, '#e3e7ec', 7);
    ctx.beginPath(); ctx.moveTo(-98, -60); for (let i = 0; i <= 8; i++) { const x = -98 + i * 24.5; ctx.quadraticCurveTo(x - 12, -92 - 8 * U.hash(i + 3), x, -74 - 6 * U.hash(i)); } ctx.lineTo(98, -58); ctx.lineTo(-98, -58); ctx.closePath(); ink(ctx, '#f6cf5a', 7);
    ctx.fillStyle = '#c8402f'; [[-70, -78, 16, 7], [-20, -84, 20, 7], [34, -80, 17, 6], [74, -76, 13, 6]].forEach((b) => { U.ell(ctx, b[0], b[1], b[2], b[3]); ctx.fill(); });
    U.poly(ctx, [[-104, -56], [104, -56], [90, 0], [-90, 0]]); ink(ctx, '#c3c9d1', 8);
    seg(ctx, -84, -40, -76, -10, 3, '#8f97a3'); seg(ctx, 84, -40, 76, -10, 3, '#8f97a3');
    ctx.beginPath(); ctx.moveTo(-60, -56); ctx.quadraticCurveTo(-56, -34, -50, -56); ctx.closePath(); ctx.fillStyle = '#c8402f'; ctx.fill(); ctx.beginPath(); ctx.moveTo(30, -56); ctx.quadraticCurveTo(36, -26, 44, -56); ctx.closePath(); ctx.fill();
    if (o.steam) prop.steam(ctx, { x: 0, y: -96, t: o.t, s: 1.2 });
    ctx.restore();
  };
  prop.pudding = function (ctx, o) {
    open(ctx, o);
    U.ell(ctx, 0, -6, 44, 9); ink(ctx, P.white, 6);
    ctx.beginPath(); ctx.moveTo(-30, -8); ctx.quadraticCurveTo(-30, -52, -20, -66); ctx.lineTo(20, -66); ctx.quadraticCurveTo(30, -52, 30, -8); ctx.quadraticCurveTo(0, 2, -30, -8); ctx.closePath(); ink(ctx, '#f6d470', 7);
    ctx.beginPath(); ctx.moveTo(-23, -58); ctx.quadraticCurveTo(-21, -72, 0, -72); ctx.quadraticCurveTo(21, -72, 23, -58); ctx.quadraticCurveTo(14, -48, 8, -56); ctx.quadraticCurveTo(0, -46, -8, -56); ctx.quadraticCurveTo(-16, -48, -23, -58); ctx.closePath(); ink(ctx, '#8a4b1f', 6);
    ctx.restore();
  };
  prop.mug = function (ctx, o) {
    open(ctx, o); const col = o.color || '#b5342b';
    U.ell(ctx, 46, -36, 18, 22); ctx.lineWidth = 20; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-36, -70); ctx.lineTo(36, -70); ctx.lineTo(32, -4); ctx.quadraticCurveTo(0, 6, -32, -4); ctx.closePath(); ink(ctx, col, 8);
    U.ell(ctx, 0, -70, 36, 9); ink(ctx, '#4a2a14', 7);
    if (o.text) { const ws = String(o.text).split('|'); ws.forEach((w, i) => txt(ctx, w, 0, -42 + (i - (ws.length - 1) / 2) * 20, ws.length > 1 ? 19 : 22, P.cream)); }
    if (o.steam) prop.steam(ctx, { x: 0, y: -84, t: o.t, s: 0.9 });
    ctx.restore();
  };
  prop.fork = function (ctx, o) { open(ctx, o); ctx.rotate(o.rot || 0); U.rrect(ctx, -5, -70, 10, 76, 5); ink(ctx, '#d4d8de', 6); U.rrect(ctx, -13, -92, 26, 26, 6); ink(ctx, '#d4d8de', 6); seg(ctx, -4, -108, -4, -84, 3); seg(ctx, 5, -108, 5, -84, 3); U.poly(ctx, [[-13, -86], [-13, -112], [-9, -112], [-9, -92], [-2, -92], [-2, -112], [2, -112], [2, -92], [9, -92], [9, -112], [13, -112], [13, -86]]); ink(ctx, '#d4d8de', 5); ctx.restore(); };
  prop.mic = function (ctx, o) { open(ctx, o); ctx.rotate(o.rot || 0.25); U.rrect(ctx, -8, -72, 16, 80, 6); ink(ctx, '#3a3a44', 7); U.circ(ctx, 0, -88, 22); ink(ctx, '#b9bec8', 7); arc(ctx, 0, -88, 22, 8, 0, Math.PI, 3); seg(ctx, 0, -110, 0, -66, 3); ctx.restore(); };
  prop.bell = function (ctx, o) {
    open(ctx, o); const w = o.ring ? Math.sin(Math.floor((o.t || 0) * 10) * 2.4) * 0.3 : 0; ctx.translate(0, -100); ctx.rotate(w);
    U.rrect(ctx, -8, 0, 16, 26, 6); ink(ctx, '#7a4a22', 6);
    ctx.beginPath(); ctx.moveTo(-14, 24); ctx.quadraticCurveTo(-30, 40, -34, 84); ctx.lineTo(34, 84); ctx.quadraticCurveTo(30, 40, 14, 24); ctx.closePath(); ink(ctx, P.gold, 8);
    U.circ(ctx, 0, 92, 9); ink(ctx, '#c79a1e', 5); seg(ctx, -30, 72, 30, 72, 3);
    if (o.ring) { [-1, 1].forEach((d) => { arc(ctx, d * 46, 60, 10, 26, d > 0 ? -0.9 : Math.PI - 0.9, d > 0 ? 0.9 : Math.PI + 0.9, 4); arc(ctx, d * 62, 60, 12, 36, d > 0 ? -0.8 : Math.PI - 0.8, d > 0 ? 0.8 : Math.PI + 0.8, 4); }); }
    ctx.restore();
  };
  prop.newspaper = function (ctx, o) { open(ctx, o); ctx.rotate(o.rot || 0); U.poly(ctx, [[-74, -104], [70, -110], [76, -4], [-70, 0]]); ink(ctx, '#f4f1e6', 7); seg(ctx, 0, -106, 2, -2, 3); ctx.fillStyle = INK; ctx.fillRect(-62, -94, 52, 12); for (let i = 0; i < 6; i++) { seg(ctx, -62, -70 + i * 11, -12, -70 + i * 11, 2.5, '#6b6558'); seg(ctx, 12, -92 + i * 14, 64, -94 + i * 14, 2.5, '#6b6558'); } ctx.restore(); };
  prop.bowl = function (ctx, o) {
    open(ctx, o);
    if (o.full) { ctx.beginPath(); ctx.moveTo(-56, -50); ctx.quadraticCurveTo(-40, -86, -10, -74); ctx.quadraticCurveTo(10, -96, 34, -74); ctx.quadraticCurveTo(58, -74, 56, -50); ctx.closePath(); ink(ctx, '#9a6a3a', 7); }
    U.poly(ctx, [[-62, -52], [62, -52], [76, 0], [-76, 0]]); ink(ctx, o.color || '#d8342b', 8); U.ell(ctx, 0, -52, 62, 9); ink(ctx, o.full ? '#9a6a3a' : '#8e1f1a', 6);
    if (o.label) txt(ctx, o.label, 0, -24, 30, P.cream);
    ctx.restore();
  };
  prop.teddy = function (ctx, o) { GF.teddy(ctx, o); };
  prop.table = function (ctx, o) {
    open(ctx, o); const w = o.w || 700, h = o.h || 44, col = o.color || '#b9773c';
    U.poly(ctx, bo([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], 5, 1)); ink(ctx, col, 9);
    seg(ctx, -w / 2 + 14, 12, w / 2 - 14, 12, 3, 'rgba(60,30,8,.45)');
    if (o.legs) { [-1, 1].forEach((d) => { U.poly(ctx, [[d * (w / 2 - 50) - 14, h], [d * (w / 2 - 50) + 14, h], [d * (w / 2 - 50) + 10, h + o.legs], [d * (w / 2 - 50) - 10, h + o.legs]]); ink(ctx, col, 8); }); }
    ctx.restore();
  };
  prop.armchair = function (ctx, o) {
    open(ctx, o); const col = o.color || '#5f9f76', d = o.dark || '#417a57', L = o.layer;
    if (L !== 'front') {
      ctx.beginPath(); ctx.moveTo(-150, -120); ctx.quadraticCurveTo(-170, -380, 0, -380); ctx.quadraticCurveTo(170, -380, 150, -120); ctx.closePath(); ink(ctx, col, 10);
      ctx.beginPath(); ctx.moveTo(-110, -140); ctx.quadraticCurveTo(-120, -330, 0, -334); ctx.quadraticCurveTo(120, -330, 110, -140); line(ctx, 4, d);
      U.rrect(ctx, -150, -150, 300, 70, 24); ink(ctx, col, 9);
    }
    if (L !== 'back') {
      [-1, 1].forEach((k) => { U.rrect(ctx, k > 0 ? 130 : -210, -220, 80, 200, 34); ink(ctx, col, 10); arc(ctx, k * 170, -186, 26, 22, Math.PI, TAU, 4); });
      U.rrect(ctx, -140, -96, 280, 84, 16); ink(ctx, col, 9); seg(ctx, -120, -60, 120, -60, 4, d);
      U.rrect(ctx, -180, -16, 30, 18, 6); ink(ctx, '#6b4a2e', 6); U.rrect(ctx, 150, -16, 30, 18, 6); ink(ctx, '#6b4a2e', 6);
    }
    ctx.restore();
  };
  prop.tv = function (ctx, o) {
    open(ctx, o);
    seg(ctx, -10, -236, -70, -292, 6); seg(ctx, 10, -236, 76, -288, 6); U.circ(ctx, -70, -292, 7); ink(ctx, INK, 3); U.circ(ctx, 76, -288, 7); ink(ctx, INK, 3);
    U.poly(ctx, [[-110, -24], [-130, 0], [-112, 0], [-96, -24]]); ink(ctx, '#3a3a44', 6); U.poly(ctx, [[110, -24], [130, 0], [112, 0], [96, -24]]); ink(ctx, '#3a3a44', 6);
    U.rrect(ctx, -150, -240, 300, 218, 22); ink(ctx, '#9a6a3a', 10);
    U.rrect(ctx, -128, -220, 196, 178, 26); ink(ctx, o.on ? '#bfe9f5' : '#56606e', 8);
    ctx.save(); U.rrect(ctx, -128, -220, 196, 178, 26); ctx.clip();
    if (o.screen) { ctx.translate(-128, -220); o.screen(ctx, 196, 178); }
    else if (o.on) { const f = Math.floor((o.t || 0) * 8); ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 4; i++) ctx.fillRect(-128, -220 + ((f * 23 + i * 47) % 178), 196, 7); }
    else { ctx.beginPath(); ctx.moveTo(-110, -90); ctx.quadraticCurveTo(-100, -200, -20, -208); line(ctx, 5, 'rgba(255,255,255,.35)'); }
    ctx.restore();
    U.circ(ctx, 110, -190, 18); ink(ctx, '#e9e2d0', 6); seg(ctx, 110, -190, 118, -202, 4); U.circ(ctx, 110, -140, 18); ink(ctx, '#e9e2d0', 6); seg(ctx, 110, -140, 100, -150, 4);
    for (let i = 0; i < 4; i++) seg(ctx, 92, -100 + i * 14, 128, -100 + i * 14, 3.5);
    ctx.restore();
  };
  prop.bed = function (ctx, o) {
    open(ctx, o); const L = o.layer, col = o.color || '#c9955a';
    if (L !== 'front') { U.poly(ctx, bo([[-190, -110], [190, -110], [176, 0], [-176, 0]], 3, 1)); ink(ctx, col, 9); U.ell(ctx, 110, -96, 66, 30, -0.1); ink(ctx, P.white, 7); }
    if (L !== 'back') {
      ctx.beginPath(); ctx.moveTo(-196, -70); ctx.quadraticCurveTo(-120, -96, -40, -74); ctx.quadraticCurveTo(60, -52, 196, -78); ctx.lineTo(182, 0); ctx.lineTo(-182, 0); ctx.closePath(); ink(ctx, o.blanket || '#5b8fd6', 9);
      ctx.beginPath(); ctx.moveTo(-150, -50); ctx.quadraticCurveTo(-60, -66, 30, -44); line(ctx, 4, '#3d6cb0'); ctx.beginPath(); ctx.moveTo(-120, -22); ctx.quadraticCurveTo(0, -36, 140, -30); line(ctx, 4, '#3d6cb0');
    }
    ctx.restore();
  };
  prop.scale = function (ctx, o) {
    open(ctx, o);
    U.rrect(ctx, -95, -40, 190, 40, 14); ink(ctx, '#e9ecf1', 9); U.rrect(ctx, -84, -58, 168, 26, 12); ink(ctx, '#9fd0c8', 8);
    U.rrect(ctx, -38, -54, 76, 18, 7); ink(ctx, P.white, 5);
    const a = -Math.PI * (1 - (o.needle === undefined ? 0.2 : o.needle)); seg(ctx, 0, -38, Math.cos(a) * 30, -38 + Math.sin(a) * 14, 4, '#d8342b');
    ctx.restore();
  };
  prop.clock = function (ctx, o) {
    open(ctx, o); const sh = o.ring ? (Math.floor((o.t || 0) * 14) % 2 ? 5 : -5) : 0; ctx.translate(sh, 0); ctx.rotate(sh * 0.012);
    seg(ctx, -30, -18, -42, 0, 8); seg(ctx, 30, -18, 42, 0, 8);
    U.circ(ctx, -34, -112, 20); ink(ctx, P.gold, 7); U.circ(ctx, 34, -112, 20); ink(ctx, P.gold, 7); seg(ctx, 0, -124, 0, -108, 6); U.circ(ctx, 0, -128, 7); ink(ctx, INK, 3);
    U.circ(ctx, 0, -60, 52); ink(ctx, '#d8342b', 10); U.circ(ctx, 0, -60, 40); ink(ctx, P.white, 5);
    seg(ctx, 0, -60, 0, -88, 5); seg(ctx, 0, -60, 20, -52, 5);
    if (o.ring) { [-1, 1].forEach((d) => { seg(ctx, d * 66, -130, d * 86, -146, 4); seg(ctx, d * 72, -108, d * 96, -112, 4); seg(ctx, d * 60, -150, d * 70, -172, 4); }); }
    ctx.restore();
  };
  prop.calendar = function (ctx, o) {
    open(ctx, o); ctx.rotate(o.rot || 0);
    U.poly(ctx, bo([[-90, -210], [90, -210], [90, 0], [-90, 0]], 7, 1)); ink(ctx, P.white, 8);
    ctx.fillStyle = '#d8342b'; ctx.fillRect(-86, -206, 172, 56); seg(ctx, -90, -150, 90, -150, 5);
    txt(ctx, o.text || 'MONDAY', 0, -177, (o.text || 'MONDAY').length > 7 ? 32 : 40, P.white);
    txt(ctx, String(o.num === undefined ? 13 : o.num), 0, -74, 120, INK);
    U.circ(ctx, -50, -212, 6); ink(ctx, '#888', 3); U.circ(ctx, 50, -212, 6); ink(ctx, '#888', 3);
    ctx.restore();
  };
  prop.stairs = function (ctx, o) {
    open(ctx, o); const w = o.w || 420, h = o.h || 360, n = o.steps || 6, sw = w / n, sh = h / n, pts = [[-w / 2, 0]];
    for (let i = 0; i < n; i++) { pts.push([-w / 2 + i * sw, -(i + 1) * sh]); pts.push([-w / 2 + (i + 1) * sw, -(i + 1) * sh]); }
    pts.push([w / 2, 0]); U.poly(ctx, pts); ink(ctx, o.color || '#c9a070', 9);
    for (let i = 0; i < n; i++) seg(ctx, -w / 2 + i * sw + 6, -(i + 1) * sh + 12, -w / 2 + (i + 1) * sw - 2, -(i + 1) * sh + 12, 3, 'rgba(60,30,8,.4)');
    ctx.restore();
  };
  prop.frame = function (ctx, o) {
    open(ctx, o); ctx.translate(0, -80); ctx.rotate(o.tilt || 0);
    seg(ctx, -40, -80, 0, -112, 3); seg(ctx, 40, -80, 0, -112, 3); U.circ(ctx, 0, -112, 5); ctx.fillStyle = INK; ctx.fill();
    U.rrect(ctx, -100, -80, 200, 160, 6); ink(ctx, '#c79a1e', 10); U.rrect(ctx, -80, -60, 160, 120, 2); ink(ctx, '#cfe6ee', 6);
    ctx.save(); U.rrect(ctx, -80, -60, 160, 120, 2); ctx.clip(); if (o.art) { ctx.translate(-80, -60); o.art(ctx, 160, 120); } else { ctx.fillStyle = '#8fc98a'; ctx.beginPath(); ctx.moveTo(-80, 60); ctx.quadraticCurveTo(-30, -10, 10, 30); ctx.quadraticCurveTo(50, 0, 80, 40); ctx.lineTo(80, 60); ctx.fill(); U.circ(ctx, 44, -30, 14); ctx.fillStyle = P.gold; ctx.fill(); } ctx.restore();
    ctx.restore();
  };
  prop.fence = function (ctx, o) {
    open(ctx, o); const w = o.w || 1000, h = o.h || 260, pw = o.plank || 78, n = Math.ceil(w / pw), col = o.color || '#7d6a8c', d = o.dark || '#5d4d6c';
    for (let i = 0; i < n; i++) { const x = -w / 2 + i * pw, top = -h - 10 * U.hash(i * 3.1 + 2); U.poly(ctx, [[x, 0], [x, top + 14], [x + pw / 2, top], [x + pw, top + 14], [x + pw, 0]]); ink(ctx, col, 7); seg(ctx, x + pw * 0.3, top + 60 + 60 * U.hash(i), x + pw * 0.32, top + 120 + 60 * U.hash(i + 5), 3, d); U.circ(ctx, x + pw * 0.6, -h * 0.72, 3); ctx.fillStyle = d; ctx.fill(); }
    ctx.restore();
  };
  prop.moon = function (ctx, o) { open(ctx, o); U.circ(ctx, 0, 0, 70); ink(ctx, '#fff3c4', 7); arc(ctx, -22, -18, 14, 12, 0.3, 3.6, 3.5); arc(ctx, 24, 14, 20, 17, 0.2, 3.3, 3.5); arc(ctx, 8, -40, 8, 7, 0.4, 3.4, 3); ctx.restore(); };
  prop.window = function (ctx, o) {
    open(ctx, o); U.rrect(ctx, -130, -300, 260, 300, 6); ink(ctx, P.white, 10); U.rrect(ctx, -108, -278, 216, 256, 2); ink(ctx, o.night ? '#27305e' : '#bfe6f7', 6);
    if (o.night) { ctx.fillStyle = '#fff3c4'; [[-60, -220], [30, -250], [70, -170], [-80, -120], [10, -90]].forEach((s) => { U.circ(ctx, s[0], s[1], 4); ctx.fill(); }); }
    else { ctx.fillStyle = P.white; U.ell(ctx, -30, -210, 44, 18); ctx.fill(); U.ell(ctx, 10, -224, 36, 20); ctx.fill(); }
    seg(ctx, 0, -278, 0, -22, 8); seg(ctx, -108, -150, 108, -150, 8); seg(ctx, 0, -278, 0, -22, 3, P.white); seg(ctx, -108, -150, 108, -150, 3, P.white);
    U.rrect(ctx, -146, -18, 292, 22, 6); ink(ctx, P.white, 8);
    ctx.restore();
  };
  prop.post = function (ctx, o) {
    open(ctx, o); U.rrect(ctx, -90, -24, 180, 24, 8); ink(ctx, '#8e7cc3', 9);
    U.rrect(ctx, -26, -300, 52, 280, 6); ink(ctx, '#e2c79a', 9); ctx.save(); U.rrect(ctx, -26, -300, 52, 280, 6); ctx.clip(); for (let i = 0; i < 22; i++) seg(ctx, -30, -296 + i * 14, 30, -306 + i * 14, 3, '#a8895a'); ctx.restore();
    U.rrect(ctx, -60, -330, 120, 34, 10); ink(ctx, '#8e7cc3', 9);
    seg(ctx, 40, -296, 62, -250, 3); U.circ(ctx, 64, -240, 12); ink(ctx, '#d8342b', 5);
    ctx.restore();
  };
  prop.box = function (ctx, o) {
    open(ctx, o); U.poly(ctx, bo([[-120, -150], [120, -150], [120, 0], [-120, 0]], 9, 1)); ink(ctx, '#d2a467', 9);
    U.poly(ctx, [[-120, -150], [-150, -186], [-20, -190], [0, -150]]); ink(ctx, '#c1924f', 8); U.poly(ctx, [[120, -150], [150, -186], [20, -190], [0, -150]]); ink(ctx, '#c1924f', 8);
    ctx.fillStyle = '#e9dcb8'; ctx.fillRect(-14, -148, 28, 60);
    if (o.text) { const ws = String(o.text).split('|'); ws.forEach((w, i) => txt(ctx, w, 0, -52 + (i - (ws.length - 1) / 2) * 40, 42, '#7a2f1c')); }
    [-80, -60, 60, 80].forEach((x) => { U.circ(ctx, x, -120, 6); ctx.fillStyle = INK; ctx.fill(); });
    ctx.restore();
  };
  prop.mailbox = function (ctx, o) { open(ctx, o); U.rrect(ctx, -10, -240, 20, 240, 4); ink(ctx, '#9a6a3a', 8); ctx.beginPath(); ctx.moveTo(-70, -240); ctx.lineTo(-70, -290); ctx.quadraticCurveTo(-70, -330, -20, -330); ctx.lineTo(70, -330); ctx.lineTo(70, -240); ctx.closePath(); ink(ctx, '#6f93c9', 9); arc(ctx, -20, -286, 44, 44, Math.PI, Math.PI * 1.5, 4); seg(ctx, 40, -300, 40, -350, 6); U.poly(ctx, [[40, -350], [76, -340], [40, -328]]); ink(ctx, '#d8342b', 5); ctx.restore(); };
  prop.syringe = function (ctx, o) { open(ctx, o); ctx.rotate(o.rot || 0); U.rrect(ctx, -60, -34, 96, 28, 5); ink(ctx, '#e8f4fb', 7); ctx.fillStyle = '#9fe3b4'; ctx.fillRect(-20, -30, 52, 20); seg(ctx, 36, -20, 78, -20, 4); seg(ctx, -60, -20, -84, -20, 7); seg(ctx, -84, -36, -84, -4, 7); seg(ctx, -60, -40, -60, 0, 6); for (let i = 0; i < 4; i++) seg(ctx, -44 + i * 18, -34, -44 + i * 18, -24, 2.5); ctx.restore(); };
  /* ======================================================================
     SUPPORTING CAST (original designs)
     ====================================================================== */
  /* the dog: yellow, long brown ears, brown back patch, bulging joined eyes, huge tongue. Side view, faces right. */
  GF.dog = function (ctx, o) {
    o = o || {}; open(ctx, o); const pose = o.pose || 'stand', t = o.t || 0, W = '#f8d65c', B = '#8a5527', dizzy = o.expr === 'dizzy';
    if (pose === 'air') { ctx.translate(0, -150); ctx.rotate(o.rot || 0); ctx.translate(0, 150); }
    const wag = Math.floor(t * 8) % 2 ? 0.35 : -0.2, sit = pose === 'sit', air = pose === 'air';
    // tail
    ctx.save(); ctx.translate(-118, sit ? -70 : -150); ctx.rotate(-0.9 + wag); U.rrect(ctx, 0, -9, 64, 18, 9); ink(ctx, W, 8); ctx.restore();
    // far legs
    const leg = (x, y, a, len) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-19, -6); ctx.quadraticCurveTo(-24, len * 0.5, -13, len - 4);
      ctx.quadraticCurveTo(-24, len + 4, -18, len + 14); ctx.lineTo(30, len + 14); ctx.quadraticCurveTo(42, len + 12, 38, len + 2); ctx.quadraticCurveTo(30, len - 10, 12, len - 6);
      ctx.quadraticCurveTo(18, len * 0.5, 17, -6); ctx.closePath(); ink(ctx, W, 8);
      seg(ctx, 12, len + 13, 13, len + 4, 3.2); seg(ctx, 25, len + 13, 25, len + 5, 3.2);
      ctx.restore();
    };
    if (air) { leg(-70, -110, 0.9, 80); leg(60, -110, -1.0, 80); }
    else if (sit) { leg(40, -96, 0.05, 92); }
    else { leg(-70, -104, 0.08, 100); leg(70, -104, -0.06, 100); }
    // body
    if (sit) { ctx.beginPath(); ctx.moveTo(-110, -8); ctx.quadraticCurveTo(-140, -110, -40, -190); ctx.quadraticCurveTo(40, -210, 70, -150); ctx.quadraticCurveTo(80, -60, 30, -8); ctx.closePath(); ink(ctx, W, 9); U.ell(ctx, -60, -14, 52, 18); ink(ctx, W, 8); }
    else { U.ell(ctx, 0, -150, 128, 62, -0.04); ink(ctx, W, 9); ctx.save(); U.ell(ctx, 0, -150, 128, 62, -0.04); ctx.clip(); U.ell(ctx, -50, -190, 60, 40, 0.2); ctx.fillStyle = B; ctx.fill(); ctx.restore(); }
    // near legs
    if (air) { leg(-40, -110, 0.4, 84); leg(90, -116, -0.5, 84); }
    else if (sit) { leg(10, -96, -0.03, 92); }
    else { leg(-96, -108, -0.05, 104); leg(96, -108, 0.06, 104); }
    // head
    ctx.save(); ctx.translate(sit ? 70 : 120, sit ? -230 : -226); ctx.rotate(air ? -0.2 : Math.floor(t * 2) % 2 ? 0.03 : -0.03);
    ctx.beginPath(); ctx.moveTo(-40, -34); ctx.quadraticCurveTo(-64, 20, -54, 70); ctx.quadraticCurveTo(-36, 88, -22, 56); ctx.quadraticCurveTo(-18, 0, -26, -40); ctx.closePath(); ink(ctx, B, 8);
    ctx.beginPath(); ctx.moveTo(-46, -30); ctx.quadraticCurveTo(-40, -76, 10, -70); ctx.quadraticCurveTo(40, -64, 50, -34); ctx.quadraticCurveTo(110, -30, 116, 4); ctx.quadraticCurveTo(112, 36, 50, 38); ctx.quadraticCurveTo(-10, 46, -40, 20); ctx.closePath(); ink(ctx, W, 9);
    U.ell(ctx, 38, -58, 17, 25); ink(ctx, P.white, 5); U.ell(ctx, 6, -56, 19, 28); ink(ctx, P.white, 5);
    if (dizzy) { [[6, -52], [38, -54]].forEach((q) => { seg(ctx, q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8, 4); seg(ctx, q[0] + 8, q[1] - 8, q[0] - 8, q[1] + 8, 4); }); }
    else { U.ell(ctx, 12, -48, 5, 7); ctx.fillStyle = INK; ctx.fill(); U.ell(ctx, 42, -50, 4.5, 6.5); ctx.fill(); }
    U.ell(ctx, 110, -6, 17, 13); ink(ctx, INK, 4);
    ctx.beginPath(); ctx.moveTo(40, 30); ctx.quadraticCurveTo(70, 44, 100, 26); line(ctx, 5);
    ctx.beginPath(); ctx.moveTo(60, 34); ctx.quadraticCurveTo(54, 86 + (Math.floor(t * 6) % 2) * 6, 76, 88); ctx.quadraticCurveTo(96, 80, 86, 32); ctx.closePath(); ink(ctx, P.pink, 6); seg(ctx, 74, 44, 76, 72, 3);
    ctx.beginPath(); ctx.moveTo(-34, -58); ctx.quadraticCurveTo(-60, -20, -48, 44); ctx.quadraticCurveTo(-30, 72, -16, 40); ctx.quadraticCurveTo(-12, -14, -12, -60); ctx.closePath(); ink(ctx, B, 8);
    ctx.restore();
    // collar
    if (dizzy) prop.stars(ctx, { x: sit ? 70 : 130, y: sit ? -330 : -320, t });
    ctx.restore();
    const out = outer(o); return { head: out(sit ? 70 : 120, -226), top: out(sit ? 70 : 120, -310) };
  };
  /* the owner: lanky, wavy brown hair, big round eyes, light-blue collared shirt. 3/4 view, faces right. */
  GF.owner = function (ctx, o) {
    o = o || {}; open(ctx, o); const pose = o.pose || 'stand', t = o.t || 0, SK = '#f6cfa6', HD = '#7fb2e5', HDd = '#5a8fc8', HR = '#7b4a1e', ex = o.expr || 'plain';
    const part = o.part || 'all';
    const armTo = (S, H, bend, front) => {
      const r = limb(ctx, S, H, bend, 44, HD, 18);
      ctx.save(); ctx.translate(H[0], H[1]); ctx.rotate(r.ang); const up = pose === 'shrug' ? -1 : 1; ctx.scale(1, up * (S[0] < 0 ? -1 : 1));
      U.ell(ctx, 4, -20, 13, 8, -0.7); ink(ctx, SK, 7);                       // thumb
      ctx.beginPath(); ctx.moveTo(-6, -16); ctx.quadraticCurveTo(14, -24, 34, -16); ctx.quadraticCurveTo(46, -8, 44, 4); ctx.quadraticCurveTo(40, 18, 24, 19); ctx.quadraticCurveTo(4, 22, -6, 16); ctx.closePath(); ink(ctx, SK, 8);
      seg(ctx, 44, -4, 32, -4, 3); seg(ctx, 42, 8, 31, 7, 3);                   // finger splits
      ctx.restore(); return r;
    };
    let aN = [-104, -300], aF = [116, -300], bN = 20, bF = -20;
    if (pose === 'hold') { aN = [70, -390]; aF = [160, -400]; bN = 60; bF = -30; }
    if (pose === 'bell') { aF = [180, -560]; bF = -40; }
    if (pose === 'shrug') { aN = [-206, -440]; aF = [222, -440]; bN = -78; bF = 78; }
    if (part !== 'arms') {
      // legs + shoes
      U.rrect(ctx, -66, -250, 60, 240, 20); ink(ctx, '#4b5a78', 9); U.rrect(ctx, 6, -250, 60, 240, 20); ink(ctx, '#4b5a78', 9);
      U.ell(ctx, -26, -12, 54, 20); ink(ctx, '#8a5a34', 8); U.ell(ctx, 52, -12, 54, 20); ink(ctx, '#8a5a34', 8);
      if (pose !== 'hold') armTo([70, -470], aF, bF);
      // hoodie torso
      ctx.beginPath(); ctx.moveTo(-90, -500); ctx.quadraticCurveTo(0, -530, 90, -500); ctx.quadraticCurveTo(108, -360, 96, -230); ctx.quadraticCurveTo(0, -210, -96, -230); ctx.quadraticCurveTo(-108, -360, -90, -500); ctx.closePath(); ink(ctx, HD, 10);
      seg(ctx, 14, -486, 18, -236, 3.5); [0, 1, 2, 3].forEach((i) => { U.circ(ctx, 6 + i * 1, -440 + i * 56, 5); ink(ctx, P.white, 3); });
      U.poly(ctx, [[-64, -512], [10, -486], [-34, -452]]); ink(ctx, HD, 7); U.poly(ctx, [[72, -512], [12, -486], [52, -456]]); ink(ctx, HD, 7);
      // neck + head
      U.rrect(ctx, -18, -540, 40, 50, 10); ink(ctx, SK, 8);
      ctx.save(); ctx.translate(10, -610); ctx.rotate(Math.floor(t * 2) % 2 ? 0.015 : -0.015);
      U.ell(ctx, -78, 10, 14, 20); ink(ctx, SK, 7);
      ctx.beginPath(); ctx.moveTo(-76, -20); ctx.quadraticCurveTo(-80, 66, -20, 84); ctx.quadraticCurveTo(50, 92, 76, 40); ctx.quadraticCurveTo(90, -10, 74, -50); ctx.quadraticCurveTo(0, -100, -76, -20); ctx.closePath(); ink(ctx, SK, 10);
      // shaggy hair
      ctx.beginPath(); ctx.moveTo(-86, 8); ctx.quadraticCurveTo(-118, -36, -98, -70); ctx.quadraticCurveTo(-104, -114, -54, -112); ctx.quadraticCurveTo(-30, -142, 10, -120); ctx.quadraticCurveTo(52, -140, 72, -102); ctx.quadraticCurveTo(108, -84, 94, -50);
      ctx.quadraticCurveTo(96, -28, 82, -22); ctx.quadraticCurveTo(64, -50, 40, -42); ctx.quadraticCurveTo(14, -58, -12, -42); ctx.quadraticCurveTo(-40, -50, -52, -26); ctx.quadraticCurveTo(-70, -22, -70, -2); ctx.closePath(); ink(ctx, HR, 9);
      // hair strands run with the shag (the old floating arcs read as eyebrows painted on the hair)
      [[-58, -96, -40, -76, -44, -56], [-14, -112, 4, -92, 0, -66], [34, -114, 54, -94, 52, -70]].forEach((q) => { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[2], q[3], q[4], q[5]); line(ctx, 3.5); });
      // big round strip eyes (touching), small pupils
      U.ell(ctx, 50, -2, 22, 29); ink(ctx, P.white, 6); U.ell(ctx, 4, 0, 26, 32); ink(ctx, P.white, 6);
      const py = ex === 'worried' ? 2 : 8; U.ell(ctx, 12, py, 5.5, 7.5); ctx.fillStyle = INK; ctx.fill(); U.ell(ctx, 54, py - 1, 5, 7); ctx.fill();
      if (ex === 'worried') { seg(ctx, -22, -40, 6, -48, 5); seg(ctx, 40, -48, 70, -38, 5); }
      ctx.beginPath(); ctx.moveTo(28, 22); ctx.quadraticCurveTo(60, 30, 50, 46); ctx.quadraticCurveTo(38, 54, 26, 46); line(ctx, 5);
      if (ex === 'happy') { ctx.beginPath(); ctx.moveTo(-10, 48); ctx.quadraticCurveTo(24, 76, 56, 46); ctx.closePath(); ink(ctx, P.mouth, 6); }
      else if (ex === 'worried') { ctx.beginPath(); ctx.moveTo(0, 62); ctx.quadraticCurveTo(24, 48, 48, 60); line(ctx, 5); }
      else { ctx.beginPath(); ctx.moveTo(0, 54); ctx.quadraticCurveTo(24, 64, 48, 54); line(ctx, 5); }
      ctx.restore();
    }
    if (part !== 'body') {
      if (pose === 'hold') { armTo([70, -470], aF, bF); if (o.hold) { ctx.save(); ctx.translate(130, -400); if (typeof o.hold === 'function') o.hold(ctx); else if (prop[o.hold]) { const sv = [K, BS]; prop[o.hold](ctx, Object.assign({ x: 0, y: 30, s: o.holdS || 1.1, t }, o.holdO || {})); K = sv[0]; BS = sv[1]; } ctx.restore(); } }
      const r = armTo([-70, -470], aN, bN);
      if (pose === 'bell') { const sv = [K, BS]; prop.bell(ctx, { x: aF[0] + 10, y: aF[1] + 40, s: 0.9, ring: 1, t }); K = sv[0]; BS = sv[1]; }
    }
    ctx.restore();
    const out = outer(o); return { head: out(10, -610), mouth: out(36, -552), top: out(10, -730), handN: out(aN[0], aN[1]), handF: out(aF[0], aF[1]), hold: out(130, -400) };
  };
  /* the kitten: small grey tabby, dark stripes, huge long-lashed eyes. */
  GF.kitten = function (ctx, o) {
    o = o || {}; open(ctx, o); const t = o.t || 0, G = '#bfc4cd', Gd = '#727987', cute = (o.pose || 'cute') === 'cute';
    limb(ctx, [-30, -34], [-92, -70 + (Math.floor(t * 4) % 2) * 10], -30, 18, G, 6);
    ctx.beginPath(); ctx.moveTo(-44, -6); ctx.quadraticCurveTo(-56, -92, 0, -100); ctx.quadraticCurveTo(52, -92, 44, -6); ctx.closePath(); ink(ctx, G, 8);
    U.ell(ctx, -22, -8, 22, 11); ink(ctx, P.white, 6); U.ell(ctx, 24, -8, 22, 11); ink(ctx, P.white, 6);
    ctx.save(); ctx.translate(2, -138); ctx.rotate(cute ? 0.14 : 0);
    U.poly(ctx, [[-60, -34], [-64, -84], [-22, -58]]); ink(ctx, G, 8); U.poly(ctx, [[60, -34], [66, -84], [24, -58]]); ink(ctx, G, 8);
    U.poly(ctx, [[-54, -44], [-56, -70], [-34, -56]]); ctx.fillStyle = P.pink; ctx.fill(); U.poly(ctx, [[54, -44], [58, -70], [36, -56]]); ctx.fill();
    U.ell(ctx, 0, 0, 74, 60); ink(ctx, G, 9);
    seg(ctx, -14, -57, -12, -40, 6, Gd); seg(ctx, 0, -59, 0, -40, 6, Gd); seg(ctx, 14, -57, 12, -40, 6, Gd); seg(ctx, -72, -6, -54, -4, 6, Gd); seg(ctx, -70, 10, -54, 10, 6, Gd); seg(ctx, 72, -6, 54, -4, 6, Gd); seg(ctx, 70, 10, 54, 10, 6, Gd);
    [-1, 1].forEach((d) => {
      const bl = blink(t, 5);
      if (bl) { arc(ctx, d * 30, 4, 18, 10, 0.1, Math.PI - 0.1, 5); return; }
      U.ell(ctx, d * 27, 0, 24, 29); ink(ctx, P.white, 6); U.ell(ctx, d * 24, 6, 9, 13); ctx.fillStyle = INK; ctx.fill();
      U.circ(ctx, d * 24 - 3, 1, 4); ctx.fillStyle = P.white; ctx.fill();
      for (let i = 0; i < 3; i++) seg(ctx, d * (40 + i * 5), -22 + i * 4, d * (54 + i * 6), -36 + i * 6, 3);
    });
    U.ell(ctx, 0, 30, 7, 5); ink(ctx, P.nose, 3);
    ctx.beginPath(); ctx.moveTo(-14, 40); ctx.quadraticCurveTo(-6, 48, 0, 37); ctx.quadraticCurveTo(6, 48, 14, 40); line(ctx, 3.5);
    seg(ctx, -44, 26, -84, 20, 2.5); seg(ctx, -44, 34, -82, 40, 2.5); seg(ctx, 44, 26, 84, 20, 2.5); seg(ctx, 44, 34, 82, 40, 2.5);
    ctx.restore();
    if (cute) { U.ell(ctx, -14, -82, 13, 16); ink(ctx, P.white, 6); U.ell(ctx, 16, -82, 13, 16); ink(ctx, P.white, 6); }
    ctx.restore();
    const out = outer(o); return { head: out(2, -138), top: out(2, -220) };
  };
  GF.teddy = function (ctx, o) {
    o = o || {}; open(ctx, o); const B = '#b9814a', L = '#e7c79a';
    U.ell(ctx, -46, -14, 24, 16); ink(ctx, B, 7); U.ell(ctx, 46, -14, 24, 16); ink(ctx, B, 7);
    U.ell(ctx, -48, -62, 16, 24, 0.5); ink(ctx, B, 7); U.ell(ctx, 48, -62, 16, 24, -0.5); ink(ctx, B, 7);
    U.ell(ctx, 0, -46, 42, 46); ink(ctx, B, 8); U.ell(ctx, 0, -40, 24, 28); ctx.fillStyle = L; ctx.fill();
    U.circ(ctx, -32, -136, 15); ink(ctx, B, 7); U.circ(ctx, 32, -136, 15); ink(ctx, B, 7);
    U.ell(ctx, 0, -108, 44, 38); ink(ctx, B, 8); U.ell(ctx, 0, -98, 20, 15); ink(ctx, L, 4);
    U.circ(ctx, -16, -116, 5); ctx.fillStyle = INK; ctx.fill(); U.circ(ctx, 16, -116, 5); ctx.fill(); U.ell(ctx, 0, -104, 7, 5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, -94); ctx.quadraticCurveTo(0, -86, 8, -94); line(ctx, 3);
    ctx.restore(); const out = outer(o); return { head: out(0, -108), top: out(0, -155) };
  };
  GF.mouse = function (ctx, o) {
    o = o || {}; open(ctx, o); const t = o.t || 0, G = '#a9adb8', wave = o.pose === 'wave';
    ctx.beginPath(); ctx.moveTo(-18, -8); ctx.bezierCurveTo(-60, -4, -40, -40, -74, -30); line(ctx, 4);
    U.ell(ctx, -8, -3, 12, 6); ink(ctx, P.pink, 4); U.ell(ctx, 12, -3, 12, 6); ink(ctx, P.pink, 4);
    U.ell(ctx, 0, -28, 22, 26); ink(ctx, G, 6); U.ell(ctx, 4, -24, 11, 15); ctx.fillStyle = P.white; ctx.fill();
    // little furry arms (grey, outlined, pink paw pads) rooted at the shoulders, not ink sticks
    const mArm = (S, H, bend) => { limb(ctx, S, H, bend, 8, G); U.circ(ctx, H[0], H[1], 5.5); ink(ctx, P.pink, 3); };
    const carry = o.pose === 'carry';
    if (carry) {   // far paw under the wedge, cheese, near paw on its heel
      mArm([16, -38], [44, -20], -4);
      ctx.save(); ctx.translate(34, -26); U.poly(ctx, [[-16, 10], [24, 2], [-8, -14]]); ink(ctx, '#ffd23f', 4); U.circ(ctx, -1, 1, 2.8); ctx.fillStyle = '#e0a800'; ctx.fill(); U.circ(ctx, 9, 3, 2.2); ctx.fill(); ctx.restore();
      mArm([-12, -40], [16, -20], 6);
    }
    else if (wave) { const a = Math.floor(t * 6) % 2 ? -2.4 : -2.8; mArm([-14, -42], [-14 + Math.cos(a) * 30, -42 + Math.sin(a) * 30], 4); mArm([14, -40], [24, -18], -4); }   // waves with the back paw so it never crosses the snout
    else { mArm([-14, -40], [-22, -18], 4); mArm([14, -40], [24, -18], -4); }
    U.circ(ctx, -20, -82, 15); ink(ctx, G, 5); U.circ(ctx, -20, -82, 8); ctx.fillStyle = P.pink; ctx.fill(); U.circ(ctx, 14, -86, 15); ink(ctx, G, 5); U.circ(ctx, 14, -86, 8); ctx.fillStyle = P.pink; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-26, -64); ctx.quadraticCurveTo(-24, -84, 0, -82); ctx.quadraticCurveTo(24, -80, 40, -58); ctx.quadraticCurveTo(20, -44, -4, -46); ctx.quadraticCurveTo(-24, -48, -26, -64); ctx.closePath(); ink(ctx, G, 6);
    U.circ(ctx, 40, -58, 5); ctx.fillStyle = INK; ctx.fill(); U.circ(ctx, 6, -66, 3.5); ctx.fill(); U.circ(ctx, 20, -66, 3.5); ctx.fill();
    seg(ctx, 30, -54, 50, -44, 2); seg(ctx, 30, -58, 52, -66, 2);
    ctx.restore(); const out = outer(o); return { head: out(6, -64), top: out(0, -104) };
  };
  GF.spider = function (ctx, o) {
    o = o || {}; open(ctx, o); const t = o.t || 0, f = Math.floor(t * 6) % 2;
    if (o.thread) seg(ctx, 0, -40, 0, -40 - o.thread, 2.5);
    for (let i = 0; i < 4; i++) { [-1, 1].forEach((d) => { const a = -0.5 + i * 0.36 + (f ? 0.06 : -0.06) * (i % 2 ? 1 : -1); ctx.beginPath(); ctx.moveTo(d * 12, -26); ctx.lineTo(d * (30 + i * 2), -40 + i * 10 - 10 * Math.cos(a)); ctx.lineTo(d * (42 - i * 2), -14 + i * 9); line(ctx, 3.5); }); }
    U.ell(ctx, 0, -26, 18, 16); ink(ctx, '#2a2530', 4); U.circ(ctx, -6, -30, 5); ctx.fillStyle = P.white; ctx.fill(); U.circ(ctx, 7, -30, 5); ctx.fill(); U.circ(ctx, -5, -29, 2); ctx.fillStyle = INK; ctx.fill(); U.circ(ctx, 8, -29, 2); ctx.fill();
    ctx.restore();
  };
  /* role-name aliases (same functions, same options, same anchors) */
  GF.garfield = GF.cat; GF.odie = GF.dog; GF.jon = GF.owner; GF.nermal = GF.kitten; GF.pooky = GF.teddy;
})();
