/* beerus.js — the Beerus rig, drawn entirely with canvas paths. Global: Beerus

   Beerus.draw(ctx, o) → anchors {head:[x,y], mouth:[x,y], handL:[x,y], handR:[x,y], chest:[x,y], top:y} in the caller's coords
     o.x, o.y   ground point between the feet (for floating poses the feet hover above it)
     o.s        scale. At s=1 the skull top is ~800px above the ground and the ear tips ~1000px.
     o.flip     mirror horizontally (un-flipped he is turned 3/4 toward the viewer's LEFT)
     o.pose     pose name | pose object | [poseA, poseB, k] to blend (names in Beerus.POSES)
     o.expr     expression name | object | [a, b, k]            (names in Beerus.EXPRS)
     o.talk     0..1 mouth opening for lip-sync (pass Show.mouth(t)); o.t = time for breathing/tail/blink
     o.look     [x,y] pupil direction, each -1..1
     o.style    'anime' (default, cel-shaded) | 'comic' (flat colours + heavy black outline, for newspaper panels)
     o.sil      colour → flat silhouette;  o.rim colour → rim-light strokes (backlit by aura)
     o.tail     false hides the tail; o.vein / o.sweat add the anime anger-vein / sweat-drop
   Beerus.head(ctx, o)   head only, o.x,o.y = centre of the face, s=1 → ~150px wide skull (for close-ups); same expr/talk/look/style options, o.tilt (deg), o.turn (-1..1)
   Beerus.hand(ctx, kind, o)  a single hand ('open','fist','point','palm','relaxed','flick') at o.x,o.y, o.rot (rad), o.s

   POSES: stand, regal (hands behind back), orb (raised claw, the hakai-sphere pose), point, flick, hakai (palm thrust),
          cross (arms folded), power (fists clenched), shrug, clap, yawn, facepalm, chin (hand on chin), sit (throne, cheek on fist),
          float (cross-legged hover), wave (dismissive hand), fistup
   EXPRS: bored, neutral, smirk, grin, cold, annoyed, angry, rage, shock, curious, sleepy, serene, yawn, laugh
*/
(function () {
  const TAU = Math.PI * 2, D = Math.PI / 180;
  const PAL = {
    line: '#24143a', skin: '#a487d0', skinSh: '#7c61ad', skinHi: '#c7b3ea', earIn: '#83609c', earIn2: '#9a74b2', nose: '#5a427c',
    eye: '#f7d117', eyeSh: '#d9a90c', pupil: '#120a12', mouth: '#3a1030', tongue: '#d0688a', teeth: '#ffffff',
    gold: '#e8b83a', goldSh: '#a87a1a', goldHi: '#fff2a8', collar: '#1c1a2a', blue: '#2fa8e8', white: '#f4f4f8', orange: '#f08020',
    sash: '#27408f', sashSh: '#18296a', pants: '#3a7fe0', pantsSh: '#2456b0', pantsHi: '#5c9cf0', tabard: '#16141f', boot: '#7a5a3c', bootSh: '#553c26', claw: '#35264d',
  };
  const COMIC = Object.assign({}, PAL, { line: '#000000', skin: '#a88ad6', earIn: '#7d5a98', pants: '#3f86e8', gold: '#f0c040' });

  /* ---------- geometry helpers ---------- */
  function cr(p0, p1, p2, p3, u) {
    const u2 = u * u, u3 = u2 * u, f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
    return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
  }
  function sample(pts, n) {
    const out = [], m = pts.length - 1;
    for (let i = 0; i <= n; i++) { const x = i / n * m, k = Math.min(m - 1, Math.floor(x)), u = x - k; out.push(cr(pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(m, k + 2)], u)); }
    return out;
  }
  /* ribbon of varying half-width along a smooth centre line; wf(u) → half width */
  function ribbon(ctx, pts, wf, n = 22) {
    const S = sample(pts, n), Lp = [], Rp = [];
    for (let i = 0; i <= n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = wf(i / n); Lp.push([S[i][0] - dy / l * w, S[i][1] + dx / l * w]); Rp.push([S[i][0] + dy / l * w, S[i][1] - dx / l * w]); }
    ctx.beginPath(); Lp.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = n; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath();
    return S;
  }
  function prof(tab) { return (u) => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const a = tab[i - 1], b = tab[i]; return U.lerp(a[1], b[1], U.smooth((u - a[0]) / (b[0] - a[0]))); } return tab[tab.length - 1][1]; }; }
  function limb(ctx, ax, ay, bx, by, ra, rb) {
    const ang = Math.atan2(by - ay, bx - ax), nx = -Math.sin(ang), ny = Math.cos(ang);
    ctx.beginPath(); ctx.moveTo(ax + nx * ra, ay + ny * ra); ctx.lineTo(bx + nx * rb, by + ny * rb); ctx.arc(bx, by, rb, ang + Math.PI / 2, ang - Math.PI / 2, true); ctx.lineTo(ax - nx * ra, ay - ny * ra); ctx.arc(ax, ay, ra, ang - Math.PI / 2, ang + Math.PI / 2, true); ctx.closePath();
  }
  const dirL = (deg) => [-Math.sin(deg * D), Math.cos(deg * D)], dirR = (deg) => [Math.sin(deg * D), Math.cos(deg * D)];
  function num(a, b, k) { return a + (b - a) * k; }
  function blend(A, B, k) {                      // deep numeric blend of two plain objects
    if (typeof A === 'number' && typeof B === 'number') return num(A, B, k);
    if (A && B && typeof A === 'object' && typeof B === 'object' && !Array.isArray(A)) { const o = {}; for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) o[key] = key in A && key in B ? blend(A[key], B[key], k) : (k < 0.5 ? (key in A ? A[key] : B[key]) : (key in B ? B[key] : A[key])); return o; }
    return k < 0.5 ? A : B;
  }

  /* ---------- poses (degrees: 0 = hanging straight down, + = away from the body midline) ---------- */
  const A = (a1, a2, hand, hr, x) => Object.assign({ a1, a2, hand: hand || 'relaxed', hr: hr || 0 }, x || {});
  const BASE = { lean: 0, tilt: 0, turn: 0.25, nod: 0, lift: 0, L: A(12, 4), R: A(14, 6), legL: { a1: 13, a2: 6, f1: 1, f2: 1 }, legR: { a1: 15, a2: 5, f1: 1, f2: 1 }, tailSide: -1, tailCurl: 1 };
  const P = (x) => blend(BASE, Object.assign({}, BASE, x), 1);
  const POSES = {
    stand: P({}),
    regal: P({ L: A(14, -80, 'none', 0, { back: 1 }), R: A(14, -80, 'none', 0, { back: 1 }), legL: { a1: 9, a2: 4, f1: 1, f2: 1 }, legR: { a1: 10, a2: 4, f1: 1, f2: 1 }, tilt: -3 }),
    orb: P({ lean: -2, L: A(62, 172, 'open', -6, { up: 1 }), R: A(24, -52, 'fist', 0), legL: { a1: 20, a2: 10, f1: 1, f2: 1 }, legR: { a1: 22, a2: 8, f1: 1, f2: 1 }, tilt: 3 }),
    point: P({ lean: -4, L: A(78, 96, 'point', 0), R: A(20, -40, 'fist', 0), tilt: -4, turn: 0.45 }),
    flick: P({ lean: -3, L: A(70, 104, 'flick', 0), R: A(14, 8, 'relaxed', 0), tilt: 2, turn: 0.4 }),
    hakai: P({ lean: -5, L: A(80, 92, 'palm', 84, { fs: 0.9, up: 1 }), R: A(22, -30, 'fist', 0), legL: { a1: 22, a2: 12, f1: 1, f2: 1 }, legR: { a1: 20, a2: 4, f1: 1, f2: 1 }, turn: 0.5 }),
    cross: P({ L: A(24, -94, 'none', 0, { f1: 0.74, f2: 1.22, under: 1 }), R: A(26, -101, 'fist', 0, { f1: 0.8, f2: 1.2, under: 1 }), tilt: -5, legL: { a1: 10, a2: 4, f1: 1, f2: 1 }, legR: { a1: 12, a2: 4, f1: 1, f2: 1 } }),
    power: P({ L: A(46, -56, 'fist', 0, { f2: 0.84 }), R: A(46, -56, 'fist', 0, { f2: 0.84 }), legL: { a1: 26, a2: 6, f1: 1, f2: 1 }, legR: { a1: 26, a2: 6, f1: 1, f2: 1 }, nod: 6, turn: 0.1 }),
    shrug: P({ L: A(40, 118, 'open', -18, { up: 1 }), R: A(40, 118, 'open', -18, { up: 1 }), tilt: 7 }),
    clap: P({ L: A(20, -108, 'fist', 0, { fs: 0.92 }), R: A(22, -104, 'palm', 24, { fs: 0.92, f2: 0.96 }), tilt: 6, turn: 0.3 }),
    yawn: P({ L: A(0, 0, 'palm', -30, { ikHead: [-52, 128], f1: 0.6, up: 1 }), R: A(12, 6, 'relaxed', 0), tilt: 10, nod: -8 }),
    facepalm: P({ L: A(0, 0, 'palm', -20, { ikHead: [-40, 92], f1: 0.6, up: 1 }), R: A(12, 6, 'relaxed', 0), tilt: -8, nod: 12, turn: 0.1 }),
    chin: P({ L: A(0, 0, 'fist', -10, { ikHead: [-26, 116], f1: 0.85, f2: 1.07, up: 1 }), R: A(4, -85, 'relaxed', 0, { f1: 0.8, f2: 1.2 }), tilt: 6 }),
    sit: P({ lean: 5, L: A(0, 0, 'relaxed', -110, { ik: [-214, -98], f1: 0.9, bend: -1 }), R: A(0, 0, 'fist', 0, { ikHead: [78, 128], f1: 0.6 }), tilt: 12, legL: { a1: 42, a2: 6, f1: 0.5, f2: 1 }, legR: { a1: 36, a2: 2, f1: 0.5, f2: 1 }, turn: 0.2 }),
    float: P({ lift: 150, lotus: 1, L: A(0, 0, 'relaxed', 10, { ik: [-150, 4] }), R: A(0, 0, 'relaxed', 10, { ik: [150, 4] }), legL: { a1: 64, a2: -74, f1: 0.52, f2: 1.12 }, legR: { a1: 64, a2: -77, f1: 0.52, f2: 1.12 }, turn: 0.05, tailCurl: 0.5 }),
    wave: P({ L: A(40, 150, 'relaxed', -30, { up: 1 }), R: A(12, 6, 'relaxed', 0), tilt: 8, turn: 0.35 }),
    fistup: P({ L: A(50, 176, 'fist', 0), R: A(22, -44, 'fist', 0), tilt: -2, legL: { a1: 20, a2: 8, f1: 1, f2: 1 }, legR: { a1: 20, a2: 8, f1: 1, f2: 1 } }),
  };
  /* ---------- expressions ---------- */
  const EB = { eye: 0.7, brow: 0.25, raise: 0, smile: 0, asym: 0, mouth: 'closed', open: 0, pupil: 1, vein: 0, sweat: 0 };
  const E = (x) => Object.assign({}, EB, x);
  const EXPRS = {
    bored: E({ eye: 0.4, brow: 0.2, smile: -0.2 }), neutral: E({}), smirk: E({ eye: 0.5, brow: 0.45, smile: 0.75, asym: 1 }),
    grin: E({ eye: 0.5, brow: 0.6, mouth: 'grin', smile: 0.8 }), cold: E({ eye: 0.48, brow: 0.85, smile: -0.35 }),
    annoyed: E({ eye: 0.5, brow: 0.8, smile: -0.55, vein: 1 }), angry: E({ eye: 0.8, brow: 1, mouth: 'snarl', smile: -0.5, pupil: 0.8, vein: 1 }),
    rage: E({ eye: 1, brow: 1.15, mouth: 'snarl', open: 0.7, pupil: 0.55, vein: 1 }), shock: E({ eye: 1.1, brow: -0.5, raise: 6, mouth: 'o', open: 0.5, pupil: 0.5 }),
    curious: E({ eye: 0.9, brow: -0.2, raise: 5, smile: 0.05, asym: 0.6 }), sleepy: E({ eye: 0.16, brow: -0.15, smile: -0.1 }),
    serene: E({ eye: 0, brow: -0.05, smile: 0.25 }), yawn: E({ eye: 0, brow: -0.3, raise: 3, mouth: 'yawn', open: 1 }), laugh: E({ eye: 0.12, brow: 0.3, mouth: 'grin', open: 0.6, smile: 1 }),
  };
  function resolve(tab, v, base) {
    if (!v) return base;
    if (typeof v === 'string') { if (!tab[v]) { console.warn('Beerus: unknown', v); return base; } return tab[v]; }
    if (Array.isArray(v)) return blend(resolve(tab, v[0], base), resolve(tab, v[1], base), U.clamp(v[2]));
    return blend(base, Object.assign({}, base, v), 1);
  }

  /* ---------- hands (wrist at origin, fingers toward +x, thumb toward -y) ---------- */
  function finger(ctx, c, x, y, ang, len, w, curl) {
    const a = ang * D, mx = x + Math.cos(a) * len * 0.55, my = y + Math.sin(a) * len * 0.55, a2 = a + (curl || 0) * D, tx = mx + Math.cos(a2) * len * 0.5, ty = my + Math.sin(a2) * len * 0.5;
    limb(ctx, x, y, mx, my, w, w * 0.9); U.fs(ctx, c.skin, c.line, c.lw); limb(ctx, mx, my, tx, ty, w * 0.9, w * 0.62); U.fs(ctx, c.skin, c.line, c.lw);
    // claw
    const ca = a2, px = -Math.sin(ca), py = Math.cos(ca), cl = w * 1.15;
    ctx.beginPath(); ctx.moveTo(tx + px * w * 0.5, ty + py * w * 0.5); ctx.lineTo(tx + Math.cos(ca) * cl, ty + Math.sin(ca) * cl); ctx.lineTo(tx - px * w * 0.5, ty - py * w * 0.5); ctx.closePath(); U.fs(ctx, c.claw, c.line, c.lw * 0.7);
  }
  function hand(ctx, c, kind) {
    if (kind === 'none' || kind === 'tuck') return;
    ctx.lineJoin = 'round';
    if (kind === 'fist') {
      U.rrect(ctx, 2, -21, 44, 42, 15); U.fs(ctx, c.skin, c.line, c.lw);
      ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.7; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(30, -10 + i * 10); ctx.lineTo(45, -10 + i * 10); } ctx.stroke();
      U.rrect(ctx, 12, -27, 26, 15, 7); U.fs(ctx, c.skin, c.line, c.lw);
      return;
    }
    /* open / palm / relaxed: a broad palm (wrist at x=0, knuckle line at x≈40) with four thick fingers rooted ON the knuckle line,
       fanned no wider than a real hand, and a thumb from the side of the palm — never a ball with spikes radiating out of it */
    const palmShape = () => { ctx.beginPath(); ctx.moveTo(-2, -16); ctx.quadraticCurveTo(16, -25, 41, -21); ctx.quadraticCurveTo(47, 0, 41, 21); ctx.quadraticCurveTo(16, 25, -2, 16); ctx.closePath(); };
    const F = {
      open:    { f: [[38, -15, -20, 38, 9.2, 16], [41, -5, -7, 42, 9.6, 14], [41, 5, 6, 40, 9.4, 14], [38, 14, 19, 32, 8.6, 16]], th: [14, -17, -64, 32, 10, 24] },
      palm:    { f: [[38, -14, -4, 38, 9.2, 0], [41, -4.5, -1, 43, 9.6, 0], [41, 5, 2, 41, 9.4, 0], [38, 14, 6, 33, 8.6, 0]], th: [16, -17, -42, 28, 10, 18] },
      relaxed: { f: [[37, -13, 4, 30, 9, 44], [39, -4, 8, 32, 9.4, 48], [39, 5, 12, 30, 9.2, 50], [36, 13, 18, 24, 8.4, 52]], th: [14, -16, -34, 24, 9.6, 36] },
    }[kind];
    if (F) {
      const heavy = c.lw > 5;   // comic ink: three chunky cartoon fingers read better than four thin ones under a heavy outline
      const fs = heavy ? [[F.f[0][0], -12, F.f[0][2] * 0.9, F.f[0][3] * 0.92, 12.5, F.f[0][5]], [F.f[1][0], 1, (F.f[1][2] + F.f[2][2]) / 2, F.f[1][3] * 0.95, 13, F.f[1][5]], [F.f[3][0], 13, F.f[3][2], F.f[3][3], 12, F.f[3][5]]] : F.f;
      fs.slice().reverse().forEach((f) => finger(ctx, c, f[0], f[1], f[2], f[3], f[4], f[5]));
      finger(ctx, c, F.th[0], F.th[1], F.th[2], F.th[3], heavy ? 12.5 : F.th[4], F.th[5]);
      palmShape(); U.fs(ctx, c.skin, c.line, c.lw);
      if (!heavy) { ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.6; ctx.beginPath(); for (const y of [-10, 0, 10]) { ctx.moveTo(41, y); ctx.lineTo(35, y * 0.9); } ctx.stroke(); }   // knuckle creases
      if (kind !== 'relaxed') { ctx.strokeStyle = c.skinSh; ctx.lineWidth = c.lw * 0.7; ctx.beginPath(); ctx.arc(16, 3, 11, 0.3, 2.3); ctx.stroke(); }
      return;
    }
    if (kind === 'point' || kind === 'flick') {
      U.rrect(ctx, 2, -17, 40, 40, 14); U.fs(ctx, c.skin, c.line, c.lw);
      ctx.strokeStyle = c.line; ctx.lineWidth = c.lw * 0.7; ctx.beginPath(); for (let i = 0; i < 2; i++) { ctx.moveTo(28, 0 + i * 10); ctx.lineTo(42, 0 + i * 10); } ctx.stroke();
      if (kind === 'point') { finger(ctx, c, 34, -11, -3, 44, 9, 0); finger(ctx, c, 14, -16, -30, 24, 9.4, 60); }
      else { finger(ctx, c, 30, -12, -24, 36, 9, 70); finger(ctx, c, 14, -15, -20, 28, 9.4, 30); }   // index cocked against the thumb
      return;
    }
  }

  /* ---------- head ---------- */
  function head(ctx, c, ex, o) {
    const turn = o.turn || 0, talk = U.clamp(o.talk || 0), t = o.t || 0, look = o.look || [0, 0], comic = c.comic;
    let eye = ex.eye; const jawDrop = ex.mouth === 'yawn' ? 30 * ex.open : ex.mouth === 'o' ? 10 * ex.open : ex.mouth === 'snarl' ? 6 + 12 * ex.open : talk * 9 + (ex.mouth === 'grin' ? 6 * ex.open : 0);
    if (o.blink !== false && eye > 0.2) { const bp = (t * 0.31 + 0.13) % 1; if (bp > 0.965) eye *= 0.08; }
    const fx = turn * 11;                                 // feature shift for the 3/4 turn
    const lw = c.lw, EO = !!o.eyesOnly, j = jawDrop;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    /* ears */
    if (!EO) {
    const twitch = Math.max(0, Math.sin(t * 0.9 + 1) - 0.96) * 60;
    for (const sg of [-1, 1]) {
      const far = sg * turn > 0 ? 1 : 0, k = 1 - 0.1 * far * Math.abs(turn) * 4, ox = -turn * 9 + sg * (far ? -4 : 2) * Math.abs(turn);
      const bi = [sg * 16 + ox, -58], bo = [sg * 66 + ox, -26], tip = [sg * (92 * k) + ox + sg * twitch * (sg > 0 ? 1 : 0), -206];
      ctx.beginPath(); ctx.moveTo(bi[0], bi[1]);
      ctx.bezierCurveTo(sg * 20 + ox, -120, sg * 52 * k + ox, -186, tip[0], tip[1]);
      ctx.bezierCurveTo(sg * 112 * k + ox, -176, sg * 108 * k + ox, -84, bo[0], bo[1]);
      ctx.closePath(); U.fs(ctx, c.skin, c.line, lw);
      // inner ear
      ctx.beginPath(); ctx.moveTo(sg * 30 + ox, -62);
      ctx.bezierCurveTo(sg * 32 + ox, -112, sg * 58 * k + ox, -166, tip[0] - sg * 6, tip[1] + 26);
      ctx.bezierCurveTo(sg * 98 * k + ox, -150, sg * 92 * k + ox, -84, sg * 60 + ox, -46);
      ctx.closePath(); ctx.fillStyle = c.earIn; ctx.fill();
      if (!comic && !c.flat) { ctx.save(); ctx.clip(); ctx.fillStyle = c.earIn2; ctx.beginPath(); ctx.ellipse(sg * 74 * k + ox, -110, 16, 62, sg * 0.16, 0, TAU); ctx.fill(); ctx.restore(); }
      if (sg > 0 && !c.flat) {                             // gold ear cuff
        ctx.save(); ctx.translate(sg * 101 * k + ox, -132); ctx.rotate(sg * 0.2);
        U.rrect(ctx, -9, -12, 18, 24, 5); U.fs(ctx, c.gold, c.line, lw * 0.8);
        if (!comic) { ctx.fillStyle = c.goldHi; ctx.fillRect(-5, -8, 4, 14); }
        ctx.restore();
      }
    }
    /* skull */
    const face = [[0, -74], [44, -66], [68, -36], [70, -4], [57, 26], [38, 51 + j * 0.3], [20, 69 + j * 0.75], [0, 79 + j], [-20, 69 + j * 0.75], [-38, 51 + j * 0.3], [-57, 26], [-70, -4], [-68, -36], [-44, -66]];
    U.curve(ctx, face, true); ctx.fillStyle = c.skin; ctx.fill();
    if (!comic && !c.flat) {
      ctx.save(); U.curve(ctx, face, true); ctx.clip();
      ctx.fillStyle = c.skinSh;
      ctx.beginPath(); ctx.moveTo(80, -80); ctx.bezierCurveTo(30 + fx, -60, 62 + fx, 0, 36 + fx, 40); ctx.bezierCurveTo(28 + fx, 62 + j, 8, 84 + j, -30, 92 + j); ctx.lineTo(90, 100 + j); ctx.closePath(); ctx.fill();   // side shadow
      ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(fx, -22, 60, 13, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;       // under the brow
      ctx.fillStyle = c.skinHi; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(-22 + fx * 0.5, -52, 26, 12, -0.3, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.restore();
    }
    U.curve(ctx, face, true); ctx.strokeStyle = c.line; ctx.lineWidth = lw; ctx.stroke();
    }
    /* eyes */
    for (const sg of [-1, 1]) {
      const far = sg * turn > 0, kx = far ? 1 - 0.28 * Math.abs(turn) : 1 + 0.06 * Math.abs(turn);
      const ix = fx + sg * 9 * kx, ox2 = fx + sg * 52 * kx, iy = -2 + ex.brow * 3, oy = -17 - ex.brow * 2, mx = (ix + ox2) / 2, my = (iy + oy) / 2;
      const op = Math.max(0, eye), up = 15 * op + 1.5, dn = 7 * Math.min(1, op * 1.4);
      const path = () => { ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(mx - sg * 2, my - up * 1.5, ox2, oy); ctx.quadraticCurveTo(mx + sg * 3, my + dn * 1.6, ix, iy); ctx.closePath(); };
      if (EO && o.glow > 0 && op > 0.05) { const g = ctx.createRadialGradient(mx, my - 4, 0, mx, my - 4, 46); g.addColorStop(0, `rgba(255,214,70,${0.85 * o.glow})`); g.addColorStop(0.45, `rgba(255,190,40,${0.32 * o.glow})`); g.addColorStop(1, 'rgba(255,170,30,0)'); ctx.fillStyle = g; ctx.fillRect(mx - 50, my - 54, 100, 100); }
      if (op > 0.05) {
        path(); ctx.fillStyle = c.eye; ctx.fill();
        ctx.save(); path(); ctx.clip();
        if (!comic && !c.flat) { ctx.fillStyle = c.eyeSh; ctx.fillRect(mx - 30, my - up * 1.5 - 2, 60, up * 0.55 + 2); }
        const px = mx + look[0] * 9 - sg * 1, py = my + look[1] * 3 - 1;
        ctx.fillStyle = c.pupil; ctx.beginPath(); ctx.ellipse(px, py, 3.6 * ex.pupil + 0.6, Math.max(3, 9.5 * Math.min(1, op + 0.2)) * (0.7 + 0.3 * ex.pupil), 0, 0, TAU); ctx.fill();
        if (!c.flat) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - 3.5, py - 3.5, 1.7, 0, TAU); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = c.line; ctx.lineWidth = lw * 1.35; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(mx - sg * 2, my - up * 1.5, ox2 + sg * 3, oy - 2); ctx.stroke();   // heavy upper lid
        ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.moveTo(ox2, oy); ctx.quadraticCurveTo(mx + sg * 3, my + dn * 1.6, ix, iy); ctx.stroke();
      } else {                                              // closed
        ctx.strokeStyle = c.line; ctx.lineWidth = lw * 1.3; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(mx, my + 7, ox2, oy + 2); ctx.stroke();
      }
      if (EO) continue;
      /* brow ridge */
      const bi = [fx + sg * 6 * kx, -13 + ex.brow * 9 - ex.raise * (sg < 0 || !ex.asym ? 1 : 0.2)], bo = [fx + sg * 58 * kx, -31 - ex.brow * 5 - ex.raise * (sg < 0 || !ex.asym ? 1 : 0.2)];
      ctx.strokeStyle = c.line; ctx.lineWidth = lw * 1.5; ctx.beginPath(); ctx.moveTo(bi[0], bi[1]); ctx.quadraticCurveTo((bi[0] + bo[0]) / 2, (bi[1] + bo[1]) / 2 - 8 + ex.brow * 3, bo[0], bo[1]); ctx.stroke();
      if (!c.flat && op > 0.05) { ctx.lineWidth = lw * 0.55; ctx.strokeStyle = comic ? c.line : c.skinSh; ctx.beginPath(); ctx.moveTo(fx + sg * 20 * kx, 12); ctx.quadraticCurveTo(fx + sg * 32 * kx, 15, fx + sg * 44 * kx, 8); ctx.stroke(); }   // under-eye line (open eyes only: with the lid shut it stacked a third line under brow + lid)
    }
    if (EO) return { mouth: [0, 0] };
    if (ex.brow > 0.6 && !c.flat) { ctx.strokeStyle = c.line; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(fx - 4, -22); ctx.lineTo(fx - 2, -12); ctx.moveTo(fx + 4, -22); ctx.lineTo(fx + 2, -12); ctx.stroke(); }
    /* nose + muzzle */
    const nx = fx * 1.35, ny = 27;
    ctx.beginPath(); ctx.moveTo(nx - 9, ny - 4); ctx.quadraticCurveTo(nx, ny - 8, nx + 9, ny - 4); ctx.quadraticCurveTo(nx + 5, ny + 5, nx, ny + 7); ctx.quadraticCurveTo(nx - 5, ny + 5, nx - 9, ny - 4); ctx.closePath(); U.fs(ctx, c.nose, c.line, lw * 0.7);
    const mY = 44, sm = ex.smile, cL = [nx - 31, mY - sm * 7 * (ex.asym ? 1.5 : 1)], cR = [nx + 29, mY - sm * 7 * (ex.asym ? 0.2 : 1)];
    ctx.strokeStyle = c.line; ctx.lineWidth = lw;
    const mt = ex.mouth;
    const opening = mt === 'yawn' ? 34 * ex.open : mt === 'o' ? 14 * ex.open + 6 : talk * 17;
    if (mt === 'grin' || mt === 'snarl') {
      const hgt = (mt === 'snarl' ? 13 : 10) + jawDrop * 0.9, wL = mt === 'snarl' ? 34 : 38, wR = mt === 'snarl' ? 30 : 36, top = mY - 3;
      const shape = () => { ctx.beginPath(); ctx.moveTo(nx - wL, top - sm * 6 - (mt === 'snarl' ? 5 : 0)); ctx.quadraticCurveTo(nx - 14, top + 5, nx, top + 1); ctx.quadraticCurveTo(nx + 14, top + 5, nx + wR, top - sm * 5); ctx.quadraticCurveTo(nx + 18, top + hgt + 6, nx, top + hgt + 3); ctx.quadraticCurveTo(nx - 18, top + hgt + 6, nx - wL, top - sm * 6 - (mt === 'snarl' ? 5 : 0)); ctx.closePath(); };
      shape(); ctx.fillStyle = jawDrop > 8 ? c.mouth : c.teeth; ctx.fill();
      ctx.save(); shape(); ctx.clip();
      ctx.fillStyle = c.teeth;
      if (jawDrop > 8) {                                    // open: separate upper/lower rows + fangs
        ctx.fillRect(nx - 40, top - 12, 80, 15); ctx.fillRect(nx - 30, top + hgt - 3, 60, 12);
        ctx.fillStyle = c.tongue; ctx.beginPath(); ctx.ellipse(nx, top + hgt + 2, 14, 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = c.teeth;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(nx + s * 15, top); ctx.lineTo(nx + s * 19, top + 12); ctx.lineTo(nx + s * 24, top); ctx.fill(); ctx.beginPath(); ctx.moveTo(nx + s * 10, top + hgt + 6); ctx.lineTo(nx + s * 13, top + hgt - 6); ctx.lineTo(nx + s * 17, top + hgt + 6); ctx.fill(); }
      }
      ctx.strokeStyle = c.line; ctx.lineWidth = lw * 0.55; ctx.beginPath();
      if (jawDrop <= 8) { ctx.moveTo(nx - wL, top + hgt * 0.5); ctx.quadraticCurveTo(nx, top + hgt * 0.75, nx + wR, top + hgt * 0.45); for (let i = -3; i <= 3; i++) { ctx.moveTo(nx + i * 9, top - 4); ctx.lineTo(nx + i * 9.5, top + hgt + 6); } }
      ctx.stroke(); ctx.restore();
      shape(); ctx.strokeStyle = c.line; ctx.lineWidth = lw; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(nx, ny + 7); ctx.lineTo(nx, top + 1); ctx.stroke();
    } else {
      if (opening > 1.5) {                                  // open mouth under the cat lip
        const ow = mt === 'yawn' ? 26 : mt === 'o' ? 13 : 19 + talk * 3;
        const mp = () => { ctx.beginPath(); ctx.moveTo(nx - ow, mY + 1); ctx.quadraticCurveTo(nx, mY + 4, nx + ow, mY + 1); ctx.quadraticCurveTo(nx + ow * 0.9, mY + opening * 1.5, nx, mY + opening * 1.55); ctx.quadraticCurveTo(nx - ow * 0.9, mY + opening * 1.5, nx - ow, mY + 1); ctx.closePath(); };
        mp(); ctx.fillStyle = c.mouth; ctx.fill();
        ctx.save(); ctx.clip(); ctx.fillStyle = c.tongue; ctx.beginPath(); ctx.ellipse(nx, mY + opening * 1.5, ow * 0.7, opening * 0.55, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = c.teeth; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(nx + s * (ow * 0.45), mY); ctx.lineTo(nx + s * (ow * 0.62), mY + Math.min(11, opening * 0.9)); ctx.lineTo(nx + s * (ow * 0.82), mY); ctx.fill(); }
        ctx.restore();
        if (opening > 4) { ctx.beginPath(); ctx.moveTo(nx + ow, mY + 1); ctx.quadraticCurveTo(nx + ow * 0.9, mY + opening * 1.5, nx, mY + opening * 1.55); ctx.quadraticCurveTo(nx - ow * 0.9, mY + opening * 1.5, nx - ow, mY + 1); ctx.strokeStyle = c.line; ctx.lineWidth = lw * 0.7; ctx.stroke(); }   // outline the jaw only (the lip line is drawn below)
      }
      ctx.strokeStyle = c.line; ctx.lineWidth = lw;        // the W-shaped cat lip
      ctx.beginPath(); ctx.moveTo(nx, ny + 7); ctx.lineTo(nx, mY - 2);
      ctx.moveTo(cL[0], cL[1]); ctx.quadraticCurveTo(nx - 14, mY + 7, nx, mY - 2); ctx.quadraticCurveTo(nx + 14, mY + 7, cR[0], cR[1]); ctx.stroke();
      if (sm > 0.4) { ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(cL[0] - 2, cL[1] - 5); ctx.quadraticCurveTo(cL[0] - 6, cL[1], cL[0] - 1, cL[1] + 4); ctx.stroke(); }
    }
    if (o && o.tongueOut) {                                 // raspberry: tongue poked out over the lower lip
      const wg = Math.sin((o.t || 0) * 40) * 2;
      ctx.beginPath(); ctx.moveTo(nx - 15, mY + 1); ctx.lineTo(nx - 15 + wg, mY + 20); ctx.quadraticCurveTo(nx - 14 + wg, mY + 38, nx + wg, mY + 38); ctx.quadraticCurveTo(nx + 14 + wg, mY + 38, nx + 15 + wg, mY + 20); ctx.lineTo(nx + 15, mY + 1); ctx.closePath();
      ctx.fillStyle = c.tongue; ctx.fill(); ctx.strokeStyle = c.line; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.moveTo(nx, mY + 6); ctx.lineTo(nx + wg * 0.6, mY + 24); ctx.stroke();
    }
    if (!c.flat && !comic) { ctx.strokeStyle = c.skinSh; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.moveTo(nx - 12, 63 + j); ctx.quadraticCurveTo(nx, 67 + j, nx + 12, 63 + j); ctx.stroke(); }
    /* anime marks */
    if ((ex.vein > 0.5 || o.vein) && !c.flat) {
      ctx.save(); ctx.translate(-36 + fx, -52); ctx.rotate(0.3); const pu = 1 + 0.12 * Math.sin(t * 14); ctx.scale(pu, pu);
      ctx.strokeStyle = comic ? '#000' : '#e02040'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      for (let q = 0; q < 4; q++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(3, 12); ctx.quadraticCurveTo(4, 4, 12, 3); ctx.stroke(); }
      ctx.restore();
    }
    if ((ex.sweat > 0.5 || o.sweat) && !c.flat) {
      const sy = ((t * 0.8) % 1) * 14;
      ctx.beginPath(); ctx.moveTo(60, -58 + sy); ctx.quadraticCurveTo(70, -40 + sy, 60, -34 + sy); ctx.quadraticCurveTo(50, -40 + sy, 60, -58 + sy); ctx.closePath(); U.fs(ctx, '#bfe8ff', c.line, lw * 0.6);
    }
    return { mouth: [nx, mY + 6] };
  }

  /* ---------- full figure ---------- */
  function draw(ctx, o) {
    o = o || {};
    let pA = null, pB = null, pk = 0;
    if (Array.isArray(o.pose)) { pA = resolve(POSES, o.pose[0], POSES.stand); pB = resolve(POSES, o.pose[1], POSES.stand); pk = U.clamp(o.pose[2]); }
    const pose = pA ? blend(pA, pB, pk) : resolve(POSES, o.pose, POSES.stand), ex = resolve(EXPRS, o.expr, EXPRS.neutral), t = o.t || 0, s = o.s === undefined ? 1 : o.s;
    const comic = o.style === 'comic';
    let c = Object.assign({}, comic ? COMIC : PAL); c.lw = (comic ? 6.5 : 3.6) * (o.lw || 1); c.comic = comic;
    if (o.sil) { for (const k in c) if (typeof c[k] === 'string') c[k] = o.sil; c.flat = true; }
    const breath = Math.sin(t * 1.9) * 2.2;
    // legs → pelvis height
    const leg = (L, sg) => { const d1 = (sg < 0 ? dirL : dirR)(L.a1), d2 = (sg < 0 ? dirL : dirR)(L.a2), l1 = 215 * (L.f1 || 1), l2 = 200 * (L.f2 || 1); return { d1, d2, l1, l2, ext: d1[1] * l1 + d2[1] * l2 }; };
    const gL = leg(pose.legL, -1), gR = leg(pose.legR, 1), ext = Math.max(gL.ext, gR.ext);
    const pel = [0, -(ext + 40) - (pose.lift || 0) - (pose.lift ? Math.sin(t * 1.3) * 10 : 0)];
    const lean = (pose.lean || 0) * D, cs = Math.cos(lean), sn = Math.sin(lean);
    const tp = (x, y) => [pel[0] + x * cs - y * sn, pel[1] + x * sn + y * cs];       // torso-local → figure
    const shY = -166 - breath;
    const shL = tp(-98, shY + 8), shR = tp(98, shY + 8);
    const headC = tp(0 + (pose.turn || 0) * -4, shY - 112 + (pose.nod || 0));
    /* arm joints: either by angles (a1, a2) or by IK to a wrist target: ik:[x,y] in torso space (origin = pelvis), ikHead:[x,y] relative to the head centre */
    const armJ = (Aa, sg, sh) => {
      const l1 = 116 * (Aa.f1 || 1), l2 = 108 * (Aa.f2 || 1);
      if (Aa.ik || Aa.ikHead || Aa.ikFig) {   /* ikFig: wrist target in figure coords (feet origin, unscaled, unflipped) */
        const T = Aa.ikFig ? Aa.ikFig : Aa.ikHead ? [headC[0] + Aa.ikHead[0], headC[1] + Aa.ikHead[1]] : tp(Aa.ik[0], Aa.ik[1]);
        let dx = T[0] - sh[0], dy = T[1] - sh[1], d = Math.hypot(dx, dy) || 1; const mx = l1 + l2 - 1, mn = Math.abs(l1 - l2) + 1;
        const dd = U.clamp(d, mn, mx); dx *= dd / d; dy *= dd / d;
        const a = Math.acos(U.clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1)), ea = Math.atan2(dy, dx) - sg * (Aa.bend || 1) * a;
        const el = [sh[0] + Math.cos(ea) * l1, sh[1] + Math.sin(ea) * l1]; return { el, wr: [sh[0] + dx, sh[1] + dy] };
      }
      const d1 = (sg < 0 ? dirL : dirR)(Aa.a1), d2 = (sg < 0 ? dirL : dirR)(Aa.a2), el = [sh[0] + d1[0] * l1, sh[1] + d1[1] * l1];
      return { el, wr: [el[0] + d2[0] * l2, el[1] + d2[1] * l2] };
    };
    const arm = (side, sg, sh) => {
      let j;
      if (pA) { const a = armJ(pA[side], sg, sh), b = armJ(pB[side], sg, sh), kk = U.ease.inOut(pk); j = { el: [num(a.el[0], b.el[0], kk), num(a.el[1], b.el[1], kk)], wr: [num(a.wr[0], b.wr[0], kk), num(a.wr[1], b.wr[1], kk)] }; }
      else j = armJ(pose[side], sg, sh);
      const dx = j.wr[0] - j.el[0], dy = j.wr[1] - j.el[1], l = Math.hypot(dx, dy) || 1;
      return { sh, el: j.el, wr: j.wr, d2: [dx / l, dy / l], A: pose[side], sg };
    };
    const aL = arm('L', -1, shL), aR = arm('R', 1, shR);
    const out = {};
    ctx.save(); ctx.translate(o.x || 0, o.y || 0); ctx.scale((o.flip ? -1 : 1) * s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    /* tail */
    if (o.tail !== false) {
      const sd = pose.tailSide || -1, k = pose.tailCurl || 1, w1 = Math.sin(t * 1.5) * 16, w2 = Math.sin(t * 1.5 - 1.1) * 30, w3 = Math.sin(t * 1.5 - 2.0) * 46;
      const pts = [[pel[0] + sd * 20, pel[1] + 6], [pel[0] + sd * 92, pel[1] + 40 * k], [pel[0] + sd * (176 + w1), pel[1] + 150 * k], [pel[0] + sd * (228 + w2), pel[1] + 262 * k], [pel[0] + sd * (196 + w3), pel[1] + 338 * k], [pel[0] + sd * (120 + w3 * 1.3), pel[1] + 352 * k]];
      ribbon(ctx, pts, (u) => U.lerp(11, 5, u), 28); U.fs(ctx, c.skin, c.line, c.lw);
    }
    const drawUpper = (a) => {
      limb(ctx, a.sh[0], a.sh[1], a.el[0], a.el[1], 31, 22); U.fs(ctx, c.skin, c.line, c.lw);
      if (!c.flat && !comic) { ctx.save(); limb(ctx, a.sh[0], a.sh[1], a.el[0], a.el[1], 31, 22); ctx.clip(); ctx.fillStyle = c.skinSh; limb(ctx, a.sh[0] + 19, a.sh[1] + 9, a.el[0] + 19, a.el[1] + 9, 23, 17); ctx.fill(); ctx.restore(); limb(ctx, a.sh[0], a.sh[1], a.el[0], a.el[1], 31, 22); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; ctx.stroke(); }
      const u1 = 0.42, u2 = 0.62, p1 = [U.lerp(a.sh[0], a.el[0], u1), U.lerp(a.sh[1], a.el[1], u1)], p2 = [U.lerp(a.sh[0], a.el[0], u2), U.lerp(a.sh[1], a.el[1], u2)];
      ctx.lineWidth = 60; ctx.lineCap = 'butt'; ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); ctx.lineWidth = 60 - c.lw * 2; ctx.strokeStyle = c.gold; ctx.beginPath(); const e = c.lw / 24; ctx.moveTo(U.lerp(p1[0], p2[0], e), U.lerp(p1[1], p2[1], e)); ctx.lineTo(U.lerp(p2[0], p1[0], e), U.lerp(p2[1], p1[1], e)); ctx.stroke(); ctx.lineCap = 'round';
    };
    const drawFore = (a) => {
      limb(ctx, a.el[0], a.el[1], a.wr[0], a.wr[1], 23, 16); U.fs(ctx, c.skin, c.line, c.lw);
      const p1 = [U.lerp(a.el[0], a.wr[0], 0.6), U.lerp(a.el[1], a.wr[1], 0.6)], p2 = [U.lerp(a.el[0], a.wr[0], 0.98), U.lerp(a.el[1], a.wr[1], 0.98)];
      ctx.lineCap = 'butt'; ctx.lineWidth = 51; ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      const e = c.lw / 40; ctx.lineWidth = 51 - c.lw * 2; ctx.strokeStyle = c.gold; ctx.beginPath(); ctx.moveTo(U.lerp(p1[0], p2[0], e), U.lerp(p1[1], p2[1], e)); ctx.lineTo(U.lerp(p2[0], p1[0], e), U.lerp(p2[1], p1[1], e)); ctx.stroke();
      if (!c.flat && !comic) { ctx.lineWidth = 6; ctx.strokeStyle = c.goldHi; const nxn = -(p2[1] - p1[1]), nyn = p2[0] - p1[0], nl = Math.hypot(nxn, nyn) || 1, q = 12; ctx.beginPath(); ctx.moveTo(U.lerp(p1[0], p2[0], 0.15) - nxn / nl * q, U.lerp(p1[1], p2[1], 0.15) - nyn / nl * q); ctx.lineTo(U.lerp(p1[0], p2[0], 0.85) - nxn / nl * q, U.lerp(p1[1], p2[1], 0.85) - nyn / nl * q); ctx.stroke(); }
      ctx.lineCap = 'round';
      if (a.A.hand !== 'none' && a.A.hand !== 'tuck') {
        const ang = Math.atan2(a.d2[1], a.d2[0]) + (a.A.hr || 0) * D * (a.sg < 0 ? 1 : -1);
        ctx.save(); ctx.translate(a.wr[0], a.wr[1]); ctx.rotate(ang); const hsz = 1.42 * (a.A.fs || 1); ctx.scale(hsz, hsz * (a.sg < 0 ? (a.A.up ? -1 : 1) : (a.A.up ? 1 : -1))); hand(ctx, c, a.A.hand); ctx.restore();
      }
    };
    const handPos = (a) => [a.wr[0] + a.d2[0] * 48, a.wr[1] + a.d2[1] * 48];
    /* arms that sit entirely behind the body */
    for (const a of [aL, aR]) if (a.A.back) { drawUpper(a); drawFore(a); }

    /* legs: baggy trousers + boots */
    const hipL = [pel[0] - 46, pel[1] + 6], hipR = [pel[0] + 46, pel[1] + 6];
    const legs = [[gL, hipL, -1], [gR, hipR, 1]].map(([g, h, sg]) => { const kn = [h[0] + g.d1[0] * g.l1, h[1] + g.d1[1] * g.l1], an = [kn[0] + g.d2[0] * g.l2, kn[1] + g.d2[1] * g.l2]; return { h, kn, an, sg, g }; });
    const folded = pose.legL.f2 < 0.8, lotus = (pose.lotus || 0) > 0.5;
    const boot = (Lg) => {
      ctx.save(); ctx.translate(Lg.an[0], Lg.an[1]);
      /* lotus: the shin crosses in front and the foot rests on the far thigh, toes pointing on across the lap */
      if (lotus) { ctx.rotate(Math.atan2(Lg.g.d2[1], Lg.g.d2[0]) + (Lg.sg > 0 ? Math.PI : 0) + Lg.sg * 0.18); ctx.translate(Lg.sg * 4, -8); }
      else if (folded) ctx.rotate(Lg.sg * -1.9); else if (pose.lift) ctx.rotate(Lg.sg * 0.5);
      const sg = lotus ? -Lg.sg : Lg.sg;
      ctx.beginPath(); ctx.moveTo(-sg * 20, -6); ctx.lineTo(-sg * 24, 30); ctx.quadraticCurveTo(-sg * 24, 40, -sg * 12, 40); ctx.lineTo(sg * 62, 40); ctx.quadraticCurveTo(sg * 86, 38, sg * 92, 26); ctx.quadraticCurveTo(sg * 60, 22, sg * 30, 4); ctx.lineTo(sg * 20, -6); ctx.closePath(); U.fs(ctx, c.boot, c.line, c.lw);
      if (!c.flat && !comic) { ctx.save(); ctx.clip(); ctx.fillStyle = c.bootSh; ctx.fillRect(-100, 26, 200, 20); ctx.restore(); ctx.stroke(); }
      U.rrect(ctx, -27, -12, 54, 17, 7); U.fs(ctx, c.gold, c.line, c.lw);
      ctx.restore();
    };
    if (!lotus) for (const Lg of legs) boot(Lg);             // boots first (trouser cuff overlaps them)
    U.ell(ctx, pel[0], pel[1] + 16, 78, 50, 0); U.fs(ctx, c.pants, c.line, c.lw);
    for (const Lg of legs) {
      const mid = [(Lg.h[0] + Lg.kn[0]) / 2 + Lg.sg * 10, (Lg.h[1] + Lg.kn[1]) / 2], low = [(Lg.kn[0] + Lg.an[0]) / 2 + Lg.sg * 8, (Lg.kn[1] + Lg.an[1]) / 2];
      const wf = prof([[0, 54], [0.3, 70], [0.62, 82], [0.86, 66], [0.97, 34], [1, 27]]), pts = [Lg.h, mid, Lg.kn, low, [Lg.an[0], Lg.an[1] - 8]];
      ribbon(ctx, pts, wf, 26); U.fs(ctx, c.pants, c.line, c.lw);
      if (!c.flat) {
        ctx.save(); ribbon(ctx, pts, wf, 26); ctx.clip();
        if (!comic) { ctx.fillStyle = c.pantsSh; ribbon(ctx, pts.map((p) => [p[0] + 44, p[1] + 10]), (u) => wf(u) * 0.62, 20); ctx.fill(); ctx.fillStyle = c.pantsHi; ctx.globalAlpha = 0.5; ribbon(ctx, pts.map((p) => [p[0] - 40, p[1]]), (u) => wf(u) * 0.3, 20); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.strokeStyle = comic ? c.line : c.pantsSh; ctx.lineWidth = c.lw * 0.7;
        for (let i = 0; i < 3; i++) { const ox = (i - 1) * 30; U.curve(ctx, [[U.lerp(Lg.kn[0], Lg.an[0], 0.2) + ox, U.lerp(Lg.kn[1], Lg.an[1], 0.2)], [low[0] + ox * 0.8 + 6, low[1] + 20], [Lg.an[0] + ox * 0.35, Lg.an[1] - 14]]); ctx.stroke(); }
        ctx.restore(); ribbon(ctx, pts, wf, 26); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; ctx.stroke();
      }
    }
    if (lotus) for (const Lg of legs) boot(Lg);

    /* torso */
    ctx.save(); ctx.translate(pel[0], pel[1]); ctx.rotate(lean);
    const tor = [[-100, shY + 2], [-62, shY - 16], [-24, shY - 24], [24, shY - 24], [62, shY - 16], [100, shY + 2], [103, shY + 34], [86, -92], [66, -44], [63, 4], [-63, 4], [-66, -44], [-86, -92], [-103, shY + 34]];
    U.curve(ctx, tor, true, 0.4); ctx.fillStyle = c.skin; ctx.fill();
    if (!c.flat) {
      ctx.save(); U.curve(ctx, tor, true, 0.4); ctx.clip();
      if (!comic) { ctx.fillStyle = c.skinSh; ctx.beginPath(); ctx.moveTo(120, shY - 30); ctx.lineTo(52, shY + 20); ctx.quadraticCurveTo(70, -80, 36, 10); ctx.lineTo(120, 10); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.ellipse(0, shY + 78, 80, 14, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.strokeStyle = comic ? c.line : c.skinSh; ctx.lineWidth = c.lw * 0.65;
      ctx.beginPath(); ctx.moveTo(0, shY + 62); ctx.lineTo(0, -6);                                             // linea alba
      ctx.moveTo(-58, shY + 70); ctx.quadraticCurveTo(-30, shY + 86, -4, shY + 70); ctx.moveTo(58, shY + 70); ctx.quadraticCurveTo(30, shY + 86, 4, shY + 70);   // pecs
      for (let i = 0; i < 3; i++) { const yy = shY + 100 + i * 22; ctx.moveTo(-30 + i * 2, yy); ctx.quadraticCurveTo(-16, yy + 5, -3, yy); ctx.moveTo(30 - i * 2, yy); ctx.quadraticCurveTo(16, yy + 5, 3, yy); }
      ctx.moveTo(-74, -78); ctx.quadraticCurveTo(-62, -70, -56, -52); ctx.moveTo(74, -78); ctx.quadraticCurveTo(62, -70, 56, -52);
      ctx.stroke(); ctx.restore();
    }
    U.curve(ctx, tor, true, 0.4); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; ctx.stroke();
    ctx.restore();
    /* a forearm marked 'under' (the lower arm of a fold) goes over the torso but under both upper arms, so its hand tucks under the other bicep */
    for (const a of [aL, aR]) if (!a.A.back && a.A.under) drawFore(a);
    /* upper arms in front of the torso, under the collar */
    for (const a of [aL, aR]) if (!a.A.back) drawUpper(a);
    ctx.save(); ctx.translate(pel[0], pel[1]); ctx.rotate(lean);
    /* tabard + sash */
    const sway = Math.sin(t * 1.4) * 5 - lean * 40;
    const tab = [[-38, 6], [38, 6], [40 + sway * 0.6, 178], [sway, 214], [-40 + sway * 0.6, 178]];
    U.poly(ctx, tab); U.fs(ctx, c.tabard, c.line, c.lw);
    if (!c.flat) {
      ctx.save(); U.poly(ctx, tab); ctx.clip(); ctx.strokeStyle = c.gold; ctx.lineWidth = 15; U.poly(ctx, tab); ctx.stroke(); ctx.restore();
      U.poly(ctx, tab); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; ctx.stroke();
      [[58, c.white], [100, c.white], [144, c.orange]].forEach(([yy, col]) => { const xx = sway * (yy / 214); U.poly(ctx, [[xx, yy - 17], [xx + 12, yy], [xx, yy + 17], [xx - 12, yy]]); U.fs(ctx, col, null); });
    }
    const sashP = [[-72, -30], [0, -24], [72, -30], [76, 0], [70, 20], [0, 26], [-70, 20], [-76, 0]];
    U.curve(ctx, sashP, true, 0.4); U.fs(ctx, c.sash, c.line, c.lw);
    if (!c.flat) { ctx.save(); U.curve(ctx, sashP, true, 0.4); ctx.clip(); ctx.strokeStyle = comic ? c.line : c.sashSh; ctx.lineWidth = c.lw * 0.7; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-80, -16 + i * 14); ctx.quadraticCurveTo(0, -8 + i * 14, 80, -18 + i * 14); } ctx.stroke(); ctx.restore(); }
    /* collar (usekh): black crescent over the shoulders, blue bars, white trim, orange diamond */
    const cy0 = shY - 6;
    const outer = () => { ctx.beginPath(); ctx.ellipse(0, cy0 + 12, 128, 80, 0, 0, TAU); };
    ctx.save(); outer(); ctx.moveTo(40, cy0 - 14); ctx.ellipse(0, cy0 - 14, 40, 22, 0, 0, TAU, true);
    ctx.fillStyle = c.collar; ctx.fill('evenodd');
    if (!c.flat) {
      ctx.save(); outer(); ctx.clip();
      ctx.fillStyle = c.blue;
      for (let i = 0; i < 9; i++) { if (i === 4) continue; const a0 = (18 + i * 16.2) * D, a1 = a0 + 8.4 * D; ctx.beginPath(); ctx.moveTo(Math.cos(a0) * 62, cy0 - 4 + Math.sin(a0) * 40); ctx.lineTo(Math.cos(a0) * 114, cy0 + 12 + Math.sin(a0) * 69); ctx.lineTo(Math.cos(a1) * 114, cy0 + 12 + Math.sin(a1) * 69); ctx.lineTo(Math.cos(a1) * 62, cy0 - 4 + Math.sin(a1) * 40); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = c.white; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, cy0 + 12, 122, 74, 0, 0, TAU); ctx.stroke();
      ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, cy0 - 12, 50, 30, 0, 0, TAU); ctx.stroke();
      U.poly(ctx, [[0, cy0 + 34], [15, cy0 + 56], [0, cy0 + 78], [-15, cy0 + 56]]); U.fs(ctx, c.orange, null);
      ctx.restore();
    }
    outer(); ctx.strokeStyle = c.line; ctx.lineWidth = c.lw; ctx.stroke();
    ctx.restore();
    /* neck + gold ring */
    ctx.beginPath(); ctx.moveTo(-23, cy0 - 6); ctx.lineTo(-19, cy0 - 60); ctx.lineTo(19, cy0 - 60); ctx.lineTo(23, cy0 - 6); ctx.closePath(); U.fs(ctx, c.flat || comic ? c.skin : c.skinSh, c.line, c.lw);
    U.rrect(ctx, -30, cy0 - 34, 60, 19, 9); U.fs(ctx, c.gold, c.line, c.lw);
    if (!c.flat && !comic) { ctx.fillStyle = c.goldHi; ctx.fillRect(-20, cy0 - 30, 16, 5); }
    ctx.restore();

    /* head */
    const hRot = lean * 0.6 + (pose.tilt || 0) * D + Math.sin(t * 0.8) * 0.012, hOpt = { turn: -(pose.turn || 0) + (o.turn || 0), talk: o.talk, t, look: o.look, vein: o.vein, sweat: o.sweat, blink: o.blink };
    ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(hRot); ctx.scale(1.13, 1.13);
    const hr = head(ctx, c, ex, hOpt);
    ctx.restore();
    /* out.eyes(ctx, glow, colours?) redraws only the eyes, exactly over the drawn ones (glowing eyes in the dark) */
    out.eyes = (ctx2, glow, cc) => { const c2 = Object.assign({}, cc ? Object.assign({}, PAL, cc) : (o.sil ? PAL : c)); c2.lw = c.lw; c2.comic = comic; ctx2.save(); ctx2.translate(o.x || 0, o.y || 0); ctx2.scale((o.flip ? -1 : 1) * s, s); ctx2.translate(headC[0], headC[1]); ctx2.rotate(hRot); ctx2.scale(1.13, 1.13); head(ctx2, c2, ex, Object.assign({}, hOpt, { eyesOnly: true, glow: glow || 0 })); ctx2.restore(); };
    /* forearms + hands on top */
    const order = [aL, aR].filter((a) => !a.A.back && !a.A.under);
    for (const a of order) drawFore(a);
    ctx.restore();
    const W2 = (p) => [(o.x || 0) + (o.flip ? -1 : 1) * p[0] * s, (o.y || 0) + p[1] * s];
    out.head = W2(headC); out.mouth = W2([headC[0] + hr.mouth[0] * 1.13, headC[1] + hr.mouth[1] * 1.13]); out.handL = W2(handPos(aL)); out.handR = W2(handPos(aR)); out.chest = W2(tp(0, shY + 60)); out.top = (o.y || 0) + (headC[1] - 320) * s; out.pelvis = W2(pel);
    return out;
  }

  function headOnly(ctx, o) {
    o = o || {}; const comic = o.style === 'comic', ex = resolve(EXPRS, o.expr, EXPRS.neutral);
    let c = Object.assign({}, comic ? COMIC : PAL); c.lw = (comic ? 6.5 : 3.6) * (o.lw || 1); c.comic = comic;
    if (o.sil) { for (const k in c) if (typeof c[k] === 'string') c[k] = o.sil; c.flat = true; }
    const s = (o.s === undefined ? 1 : o.s) * 1.13;
    ctx.save(); ctx.translate(o.x || 0, o.y || 0); ctx.rotate((o.tilt || 0) * D); ctx.scale((o.flip ? -1 : 1) * s, s);
    if (o.neck !== false) {                                 // neck, gold ring and a hint of collar so close-ups don't float
      ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-22, 60); ctx.lineTo(-27, 150); ctx.lineTo(27, 150); ctx.lineTo(22, 60); ctx.closePath(); U.fs(ctx, c.flat || comic ? c.skin : c.skinSh, c.line, c.lw);
      ctx.beginPath(); ctx.ellipse(0, 196, 150, 70, 0, Math.PI, TAU); ctx.lineTo(150, 260); ctx.lineTo(-150, 260); ctx.closePath(); U.fs(ctx, c.collar, c.line, c.lw);
      if (!c.flat) { ctx.strokeStyle = c.white; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 196, 140, 60, 0, Math.PI, TAU); ctx.stroke(); }
      U.rrect(ctx, -32, 108, 64, 21, 10); U.fs(ctx, c.gold, c.line, c.lw);
    }
    const hOpt = { turn: o.turn === undefined ? -0.25 : o.turn, talk: o.talk, t: o.t || 0, look: o.look, vein: o.vein, sweat: o.sweat, blink: o.blink, tongueOut: o.tongueOut };
    const r = head(ctx, c, ex, hOpt);
    ctx.restore();
    const eyes = (ctx2, glow, cc) => { const c2 = Object.assign({}, cc ? Object.assign({}, PAL, cc) : (o.sil ? PAL : c)); c2.lw = c.lw; c2.comic = comic; ctx2.save(); ctx2.translate(o.x || 0, o.y || 0); ctx2.rotate((o.tilt || 0) * D); ctx2.scale((o.flip ? -1 : 1) * s, s); head(ctx2, c2, ex, Object.assign({}, hOpt, { eyesOnly: true, glow: glow || 0 })); ctx2.restore(); };
    return { eyes, mouth: [(o.x || 0) + (o.flip ? -1 : 1) * r.mouth[0] * s, (o.y || 0) + r.mouth[1] * s] };
  }
  function handOnly(ctx, kind, o) {
    o = o || {}; let c = Object.assign({}, o.style === 'comic' ? COMIC : PAL); c.lw = (o.style === 'comic' ? 6.5 : 3.6) * (o.lw || 1);
    if (o.sil) { for (const k in c) if (typeof c[k] === 'string') c[k] = o.sil; c.flat = true; }
    ctx.save(); ctx.translate(o.x || 0, o.y || 0); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, (o.s || 1) * (o.mirror ? -1 : 1)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // a stub of forearm with the gold cuff
    if (o.arm !== false) { limb(ctx, -150, 0, 0, 0, 17, 13); U.fs(ctx, c.skin, c.line, c.lw); U.rrect(ctx, -46, -20, 44, 40, 6); U.fs(ctx, c.gold, c.line, c.lw); }
    hand(ctx, c, kind); ctx.restore();
  }
  window.Beerus = { draw, head: headOnly, hand: handOnly, POSES, EXPRS, PAL };
})();
