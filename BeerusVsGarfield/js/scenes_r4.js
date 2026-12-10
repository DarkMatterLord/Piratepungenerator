/* scenes_r4.js — FINAL ROUND (the cat's second verse, lines r4_00 … r4_38) + the ending of the video.
   Newspaper strips built on Comic.* (page, panels, bubbles, camera) and the generic GF.prop.* household props.
   The cast is the shared rigs (Garfield, Odie, Jon via GF.*; Beerus in comic style; Whis, Zeno, Shin, Champa and
   Quitela via DB.*) behind the small adapters in "the cast" below. Lyric timing always comes from Show.s / Show.e / word start times; the only literal times are
   the round window start (T0) and the three outro music cues (HIT, HUSH, STING). */
(function () {
  'use strict';
  if (!window.Comic || !window.GF || !window.Show) return;
  const TAU = Math.PI * 2, PI = Math.PI, INK = '#1c130b';
  const S = (id) => Show.s(id), E = (id) => Show.e(id), wS = (id, i) => Show.L(id).words[i].s;
  const TITLE = 'GARFIELD vs. BEERUS', TAG = 'FINAL ROUND';
  const strip = (def) => Comic.strip(Object.assign({ title: TITLE, tag: TAG }, def));
  const T0 = 275.0, HIT = 386.6, HUSH = 387.55, STING = 389.0, END = Show.dur || 391.22;

  /* ====================== tiny drawing kit ====================== */
  function ink(ctx, fill, lw) { ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = lw || 9; ctx.stroke(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
  function line(ctx, lw, col) { ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = col || INK; ctx.lineWidth = lw || 5; ctx.stroke(); }
  function blob(ctx, x, y, rx, ry, fill, lw, rot) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); ink(ctx, fill, lw || 8); }
  function tube(ctx, a, b, bend, w, col) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx - dy / L * bend, my + dx / L * bend, b[0], b[1]);
    line(ctx, w + 9, INK); line(ctx, w, col);
  }
  function star(ctx, x, y, r, fill, lw, rot) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r, a = k * PI / 5 - PI / 2 + (rot || 0); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ink(ctx, fill || '#f4c531', lw || 5); }
  function heart(ctx, x, y, r, fill) { ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4); ctx.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); ink(ctx, fill || '#e5483a', 5); }
  function txt(ctx, s, x, y, size, col, o) {
    o = o || {}; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.font = `${o.wt || 400} ${size}px "${o.f || 'Bangers'}", Impact, sans-serif`; ctx.textAlign = o.al || 'center'; ctx.textBaseline = 'middle';
    if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.lw || size * 0.2; ctx.strokeStyle = o.stroke; ctx.strokeText(s, 0, 0); }
    ctx.fillStyle = col || INK; ctx.fillText(s, 0, 0); ctx.restore();
  }
  function puff(ctx, x, y, r, col) { ctx.beginPath(); [[0, 0, 1], [-0.8, 0.25, 0.7], [0.8, 0.2, 0.75], [0.1, -0.6, 0.7]].forEach((q) => { ctx.moveTo(x + q[0] * r + q[2] * r, y + q[1] * r); ctx.arc(x + q[0] * r, y + q[1] * r, q[2] * r, 0, TAU); }); ink(ctx, col || '#fffdf6', 8); }
  function stars(ctx, w, h, seed, n) { for (let i = 0; i < (n || 40); i++) { const x = U.hash(seed + i * 1.7) * w, y = U.hash(seed + i * 2.9 + 5) * h, r = 1.5 + U.hash(seed + i) * 2.6; ctx.fillStyle = i % 5 ? '#fff6c8' : '#ffd23f'; ctx.fillRect(x - r, y - r, r * 2, r * 2); } }
  function planet(ctx, x, y, r, col, ring) {
    if (ring) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.42, -0.35, 0, TAU); line(ctx, 10, INK); line(ctx, 5, '#f6e3a1'); }
    blob(ctx, x, y, r, r, col, 7); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(x - r, y + r * 0.1, r * 2, r * 0.28); ctx.fillRect(x - r, y - r * 0.55, r * 2, r * 0.14); ctx.restore();
  }
  function beam(ctx, a, b, wd) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); line(ctx, wd + 14, INK); line(ctx, wd, '#b98cff'); line(ctx, wd * 0.4, '#fff7c2'); }
  function sign(ctx, x, y, text, o) {
    o = o || {}; const w = o.w || 190, hh = o.h || 54, ph = o.post === undefined ? 110 : o.post; ctx.save(); ctx.translate(x, y);
    if (ph) { U.rrect(ctx, -7, -ph, 14, ph, 3); ink(ctx, '#8a5a2b', 6); }
    ctx.translate(0, -ph - hh / 2); ctx.rotate(o.rot || 0); U.rrect(ctx, -w / 2, -hh / 2, w, hh, 6); ink(ctx, o.fill || '#f1dfb1', 6); txt(ctx, text, 0, 2, o.size || 26, o.col || INK); ctx.restore();
  }
  function bush(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); [[0, -52, 62], [-62, -34, 46], [62, -34, 48], [-24, -86, 40], [32, -90, 38]].forEach((q) => { ctx.moveTo(q[0] + q[2], q[1]); ctx.arc(q[0], q[1], q[2], 0, TAU); }); ctx.rect(-100, -40, 200, 44); ink(ctx, '#5faa55', 9); ctx.restore(); }
  function peel(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot || 0); U.poly(ctx, [[0, -36], [10, -12], [42, -4], [14, 0], [0, 4], [-14, 0], [-42, -4], [-10, -12]]); ink(ctx, '#ffd23f', 6); ctx.restore(); }
  function hourglass(ctx, x, y, s, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    U.poly(ctx, [[-34, -70], [34, -70], [4, 0], [34, 70], [-34, 70], [-4, 0]]); ink(ctx, '#e8f6ff', 7);
    ctx.fillStyle = '#e9b44c'; U.poly(ctx, [[-24, 64], [24, 64], [0, 26]]); ctx.fill(); if (k > 0.02) { U.poly(ctx, [[-9 * k - 3, -16 * k - 6], [9 * k + 3, -16 * k - 6], [0, -2]]); ctx.fill(); }
    U.rrect(ctx, -44, -84, 88, 16, 6); ink(ctx, '#8a5a2b', 6); U.rrect(ctx, -44, 68, 88, 16, 6); ink(ctx, '#8a5a2b', 6); ctx.restore();
  }
  function trophy(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 30, -74, 14, -PI / 2, PI / 2, k < 0); line(ctx, 11, INK); line(ctx, 5, '#f4c531'); }
    U.rrect(ctx, -26, -14, 52, 14, 3); ink(ctx, '#8a5a2b', 6); U.rrect(ctx, -7, -42, 14, 30, 2); ink(ctx, '#f4c531', 6);
    ctx.beginPath(); ctx.moveTo(-30, -96); ctx.lineTo(30, -96); ctx.quadraticCurveTo(26, -42, 0, -40); ctx.quadraticCurveTo(-26, -42, -30, -96); ctx.closePath(); ink(ctx, '#f4c531', 7); ctx.restore();
  }
  function loco(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot || 0);
    U.rrect(ctx, -90, -152, 30, 46, 4); ink(ctx, '#3a3a3a', 8);
    U.rrect(ctx, -112, -112, 152, 82, 14); ink(ctx, '#d8342b', 9); U.rrect(ctx, 30, -164, 92, 134, 8); ink(ctx, '#2f6fb0', 9); U.rrect(ctx, 48, -144, 56, 46, 6); ink(ctx, '#bfe3f2', 6);
    U.poly(ctx, [[-112, -44], [-154, -22], [-112, -22]]); ink(ctx, '#f4c531', 7);
    for (const wx of [-72, -12, 72]) { blob(ctx, wx, -20, 27, 27, '#444', 8); blob(ctx, wx, -20, 8, 8, '#f4c531', 4); }
    ctx.restore();
  }
  function throne(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(-100, -330); ctx.quadraticCurveTo(0, -430, 100, -330); ctx.lineTo(100, 0); ctx.closePath(); ink(ctx, '#f4c531', 10);
    U.rrect(ctx, -76, -312, 152, 196, 22); ink(ctx, '#8f3fa0', 7);
    U.rrect(ctx, -150, -196, 46, 196, 10); ink(ctx, '#f4c531', 9); U.rrect(ctx, 104, -196, 46, 196, 10); ink(ctx, '#f4c531', 9);
    U.rrect(ctx, -112, -132, 224, 48, 12); ink(ctx, '#8f3fa0', 9); star(ctx, 0, -386, 24, '#fff6c8');
    ctx.restore();
  }
  function hoard(ctx, x, y, w, h) {
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * 0.3, y - h * 1.1, x, y - h); ctx.quadraticCurveTo(x + w * 0.32, y - h * 1.05, x + w / 2, y); ctx.closePath(); ink(ctx, '#f4c531', 9);
    for (let i = 0; i < 22; i++) { const u = U.hash(i * 3.1 + 2), v = U.hash(i * 5.7 + 1), px = x + (u - 0.5) * w * 0.8, py = y - v * h * 0.72 * (1 - Math.abs(u - 0.5) * 1.5) - 10; ctx.beginPath(); ctx.ellipse(px, py, 14, 7, 0, 0, TAU); ink(ctx, i % 4 ? '#ffe27a' : '#e5483a', 4); }
  }
  function board(ctx, x, y, w, h, t) {     // the league table
    U.rrect(ctx, x, y, w, h, 10); ink(ctx, '#2f5d50', 11); txt(ctx, 'MORTAL RANKINGS', x + w / 2, y + 30, 32, '#fff6c8');
    const n = 12, rh = (h - 64) / n;
    for (let i = 0; i < n; i++) {
      const yy = y + 60 + i * rh, me = i === 10, len = (w - 96) * (1 - i / 13.5);
      if (me && Math.floor(t * 4) % 2) { ctx.fillStyle = 'rgba(255,210,63,.3)'; ctx.fillRect(x + 6, yy - rh / 2 + 1, w - 12, rh - 2); }
      txt(ctx, String(i + 1), x + 34, yy + 1, rh * 0.84, me ? '#ffd23f' : '#fffdf6'); ctx.fillStyle = me ? '#e5483a' : '#9fd6c2'; ctx.fillRect(x + 62, yy - rh * 0.27, me ? 30 : len, rh * 0.54);
      if (me) txt(ctx, '◀ YOUR UNIVERSE', x + 104, yy + 1, rh * 0.8, '#ffd23f', { al: 'left' });
    }
  }
  function web(ctx, x, y, r, a0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a0 || 0); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5; for (let i = 0; i <= 3; i++) { const a = i * PI / 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); } for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(0, 0, r * k / 3.2, 0, PI / 2); ctx.stroke(); } ctx.restore(); }
  function link(ctx, a, b, t) {            // the dotted life-line between two characters
    ctx.save(); ctx.setLineDash([3, 18]); ctx.lineDashOffset = -t * 34; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 90, b[0], b[1]); line(ctx, 13, INK); line(ctx, 7, '#ffd23f'); ctx.restore();
    const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 52; U.rrect(ctx, mx - 62, my - 17, 124, 34, 6); ink(ctx, '#fffdf6', 5); txt(ctx, 'LIFE-LINK', mx, my + 2, 24, '#c2362b');
  }
  function room(ctx, w, h, o) {            // cosy wall dressing; the floor itself comes from the panel's floor option
    o = o || {}; const fy = h * (o.fy || 0.84);
    ctx.strokeStyle = 'rgba(170,96,50,.12)'; ctx.lineWidth = 12; for (let x = 24; x < w; x += 52) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, fy); ctx.stroke(); }
    if (o.win) GF.prop.window(ctx, { x: o.win[0], y: o.win[1], s: o.win[2] || 0.6, night: o.night });
    if (o.frame) GF.prop.frame(ctx, { x: o.frame[0], y: o.frame[1], s: o.frame[2] || 0.5, tilt: 0.05 });
    ctx.fillStyle = o.base || '#a9764a'; ctx.fillRect(-6, fy - 18, w + 12, 18); ctx.fillStyle = INK; ctx.fillRect(-6, fy - 21, w + 12, 4);
  }

  /* ====================== the cast ======================
     The shared rigs, drawn in strip style, behind the call signatures the staging below was written against:
       god(ctx, {x, y, s, flip, pose, expr, t, arms:{aL,aR}, alpha, head:0, vein, sweat, frazz}) → {head, top, handL, handR, chest}
            Beerus (comic style). Natural height ~530 at s=1, faces RIGHT unless flip. handR = front paw, handL = back paw.
            pose: stand cross point blast fume shrug slump chin claw wrestle hold up; arms = paw targets in that old
            ground-origin space (x forward), converted to IK targets for the rig.
       godHead(ctx, {x, y, s, flip, expr, tilt (rad), t, look, frazz})   head alone, origin = face centre (~240 wide at s=1)
       godNap(ctx, {x, y, s, t, z})          asleep, sitting cross-legged on the ground
       kit = GF.cat · mutt = GF.dog · guy = GF.owner (height 740 at s=1)
       sage = Shin · nanny = Whis · kinglet = Zeno · elder = a fellow god (Champa, Quitela or Shin by robe colour) · champ = Quitela */
  const BS = 0.53;                                                // Beerus scale per unit of god scale
  const BCOL = '#a88ad6';                                         // his comic-style fur
  const GEXB = { grump: 'annoyed', angry: 'angry', shock: 'shock', smug: 'smirk', bored: 'bored', tired: 'sleepy', happy: 'laugh', strain: 'rage', look: 'curious' };
  const gex = (e) => (e === 'asleep' ? Object.assign({}, Beerus.EXPRS.sleepy, { eye: 0.03 }) : GEXB[e] || 'annoyed');
  /* paw targets in the old god space (ground origin, facing right), per pose */
  const GP = {
    stand: { aL: [-86, -120], aR: [86, -120] }, slump: { aL: [-36, -70], aR: [74, -66] }, claw: { aL: [190, -338], aR: [196, -232] },
    wrestle: { aL: [-84, -140], aR: [236, -263] }, hold: { aL: [66, -196], aR: [122, -200] }, up: { aL: [-128, -400], aR: [128, -400] },
    point: { aL: [-74, -150], aR: [178, -292] },
  };
  const NATIVE = { stand: 'stand', cross: 'cross', point: 'point', blast: 'hakai', fume: 'power', shrug: 'shrug', chin: 'chin', sit: 'sit' };
  const GHAND = { hold: ['open', 'open'], claw: ['open', 'open'], wrestle: ['fist', 'relaxed'], up: ['fist', 'open'], point: ['point', 'fist'], stand: ['fist', 'relaxed'], slump: ['relaxed', 'relaxed'] };
  const GEXTRA = { slump: { nod: 18, tilt: -9, lean: 5 }, wrestle: { lean: -6 }, claw: { lean: -8, tilt: -4 }, up: { tilt: 8 }, hold: { tilt: 4 } };
  /* old-space paw target → IK target in the rig's torso space (un-flipped rig faces left, so forward is −x) */
  const ikF = (g) => [-98 - (g[0] - 50) * 1.5, -158 + (g[1] + 266) * 1.5];
  const ikB = (g) => [98 - (g[0] + 48) * 1.5, -158 + (g[1] + 266) * 1.5];
  function god(ctx, o) {
    const s = (o.s || 1) * BS, t = o.t || 0, name = o.pose || 'stand', ar = o.arms || {};
    const custom = !NATIVE[name] || (name !== 'chin' && name !== 'cross' && name !== 'sit' && (ar.aL || ar.aR || ar.atR || ar.atL));
    let pose = NATIVE[name] || 'stand';
    if (custom) {
      const g = Object.assign({}, GP[name] || GP.stand, ar), hd = ar.hd || GHAND[name] || GHAND.stand;
      pose = Object.assign({}, GEXTRA[name] || {}, { L: { a1: 0, a2: 0, hand: hd[0], hr: 0, ik: ikF(g.aR) }, R: { a1: 0, a2: 0, hand: hd[1], hr: 0, ik: ikB(g.aL) } });
    } else if (name === 'slump') pose = Object.assign({}, GEXTRA.slump);
    const jx = ar.shake ? (U.hash(Math.floor(t * 16)) - 0.5) * 7 * (o.s || 1) : 0;
    if (ar.atR) pose.L = Object.assign({}, pose.L, { ikFig: [(o.flip ? 1 : -1) * (ar.atR[0] - o.x - jx) / s - 30, (ar.atR[1] - o.y) / s + 26] });   // front paw to a point in the caller's coords (wrist sits a little behind the paw)
    if (ar.atL) pose.R = Object.assign({}, pose.R, { ikFig: [(o.flip ? 1 : -1) * (ar.atL[0] - o.x - jx) / s - 30, (ar.atL[1] - o.y) / s + 26] });   // back paw likewise
    ctx.save();
    if (o.head === 0) { ctx.beginPath(); ctx.rect(o.x - 1000, o.y - 640 * s, 2000, 2000); ctx.clip(); }
    const b = U.fade(ctx, o.alpha === undefined ? 1 : o.alpha, (c) => Beerus.draw(c, { x: o.x + jx, y: o.y, s, flip: !o.flip, style: 'comic', pose, expr: gex(o.expr), t, vein: !!(o.vein || o.frazz), sweat: !!o.sweat }))
      || { head: [o.x, o.y - 400 * s], top: o.y - 500 * s, handL: [o.x, o.y - 250 * s], handR: [o.x, o.y - 250 * s], chest: [o.x, o.y - 300 * s] };
    ctx.restore();
    return { head: b.head, top: [b.head[0], b.top], handL: b.handR, handR: b.handL, chest: b.chest };
  }
  function godHead(ctx, o) {
    Beerus.head(ctx, { x: o.x, y: o.y, s: (o.s || 1) * 1.3, flip: !o.flip, expr: gex(o.expr), tilt: (o.tilt || 0) * 57.3, t: o.t, look: o.look, style: 'comic', neck: false, vein: !!o.frazz });
  }
  function godNap(ctx, o) {
    const s = (o.s || 1) * 0.36, t = o.t || 0;
    Beerus.draw(ctx, { x: o.x, y: o.y + 6 * (o.s || 1), s, flip: !!o.flip, style: 'comic', pose: Object.assign({}, Beerus.POSES.float, { lift: 0, nod: 16, tilt: 16 }), expr: gex('asleep'), t, blink: false });
    if (o.z !== 0) GF.prop.zzz(ctx, { x: o.x + (o.flip ? -1 : 1) * 150 * (o.s || 1), y: o.y - 300 * (o.s || 1), s: (o.s || 1) * 0.85, t });
  }
  const KP = { whisper: { aN: [-104, -92], aF: [118, -226], bF: -30, hF: 'open', front: 1, lean: 0.08, head: [16, -282, 0.08] } };
  const kit = (ctx, o) => GF.cat(ctx, Object.assign({}, o, { pose: KP[o.pose] || o.pose }));
  function mutt(ctx, o) { const a = GF.dog(ctx, o), d = o.flip ? -1 : 1, sc = o.s || 1; return { head: a.head, top: a.top, mouth: [a.head[0] + d * 100 * sc, a.head[1] + 10 * sc] }; }
  const guy = (ctx, o) => GF.owner(ctx, Object.assign({}, o, { s: (o.s || 1) * 1.06 }));
  /* the DB guests stand in the old robed figures' footprint: H = old height at s=1 */
  function guest(ctx, o, H, fn, nat, opts) {
    const s = o.s || 1, d = o.flip ? -1 : 1, hh = (o.h || H) * s;
    ctx.save(); ctx.translate(o.x, o.y); if (o.rot) ctx.rotate(o.rot);
    fn(ctx, Object.assign({ x: 0, y: 0, s: hh / nat, flip: !!o.flip, t: o.t, style: 'comic' }, opts || {}));
    ctx.restore();
    return { head: [o.x, o.y - hh * 0.8], top: [o.x, o.y - hh], chest: [o.x, o.y - hh * 0.5], handR: [o.x + d * hh * 0.22, o.y - hh * 0.48] };
  }
  const sage = (ctx, o) => guest(ctx, o, 300, DB.shin, 520, { expr: o.eyes === 'wide' ? 'worry' : 'calm' });
  const nanny = (ctx, o) => {   // handR = his real staff-gripping hand (DB.whis grips at (126, -466), body bobbing by sin(1.2t)*6 - 10)
    const r = guest(ctx, o, 620, DB.whis, 900, { pose: (o.aL && o.aL[1] < -500) ? 'chuckle' : 'stand' }), k = (o.h || 620) * (o.s || 1) / 900;
    r.handR = [o.x + (o.flip ? -1 : 1) * 126 * k, o.y + (-476 + Math.sin((o.t || 0) * 1.2) * 6) * k]; return r;
  };
  const kinglet = (ctx, o) => {   // aR / aL: hand targets in the old 215-tall figure's space, mapped onto Zeno (300 tall) so his hands really move
    const k = 300 / 215, m = (a) => a && [a[0] * k, a[1] * k];
    return guest(ctx, Object.assign({}, o, { rot: (o.rot || 0) + Math.sin((o.t || 0) * 6) * 0.04 }), 215, DB.zeno, 300, { expr: 'happy', hR: m(o.aR), hL: m(o.aL) });
  };
  function elder(ctx, o) {
    const who = { '#6fae7a': [DB.quitela, 360, { expr: 'smug' }], '#c96fae': [DB.shin, 520, { expr: 'worry' }] }[o.robe] || [DB.champa, 640, { expr: o.eyes === 'wide' ? 'shock' : 'bored' }];
    const r = guest(ctx, o, 300, who[0], who[1], who[2]), s = o.s || 1, hx = r.head[0], hy = r.head[1];
    if (o.beard) { ctx.beginPath(); ctx.moveTo(hx - 40 * s, hy + 30 * s); ctx.quadraticCurveTo(hx, hy + (80 + o.beard * 150) * s, hx + 40 * s, hy + 30 * s); ctx.quadraticCurveTo(hx, hy + 56 * s, hx - 40 * s, hy + 30 * s); ctx.closePath(); ink(ctx, '#fffdf6', 6); }
    if (o.web) { web(ctx, hx - 60 * s, hy - 40 * s, 52 * s, PI * 0.55); web(ctx, hx + 30 * s, hy + 110 * s, 46 * s, 0.1); }
    return r;
  }
  const champ = (ctx, o) => guest(ctx, Object.assign({}, o, { flip: !o.flip }), 150, DB.quitela, 360, { expr: o.expr || (o.pose === 'wave' ? 'smug' : 'strain'), arm: o.arm, elbow: o.elbow });

  /* ====================== staging helpers ====================== */
  const cat = (ctx, x, y, s, pose, expr, t, o) => kit(ctx, Object.assign({ x, y, s, pose, expr, t }, o));
  const peek = (ctx, x, h, s, t, expr, o) => kit(ctx, Object.assign({ x, y: h + 150 * s, s, pose: 'stand', expr: expr || 'deadpan', t }, o));
  /* lyric bubble: whole line, or words [from, to) of it, revealed word by word on the recorded timing */
  function say(ctx, id, t, w, tail, o) {
    o = Object.assign({ x: w / 2, y: 26, anchor: 'tc', w: w - 128, size: 34, tail }, o || {});
    if (o.from === undefined) return Comic.say(ctx, id, t, o);
    const ws = Show.L(id).words.slice(o.from, o.to), t0 = ws[0].s, lead = 0.12; if (t < t0 - lead) return null;
    let n = 0; while (n < ws.length && ws[n].s <= t) n++;
    return Comic.bubble(ctx, Object.assign({ kind: 'thought', text: ws.map((x) => x.w).join(' '), shown: n, popT: n ? t - ws[n - 1].s : undefined, grow: U.inv(t0 - lead, t0 - lead + 0.16, t) }, o));
  }
  /* narration box for the flashback panels the cat is not standing in */
  const cap = (ctx, id, t, w, o) => say(ctx, id, t, w, null, Object.assign({ kind: 'caption', y: 20, w: w - 86, size: 32 }, o));
  function inChair(ctx, x, y, sc, t, o) {
    GF.prop.armchair(ctx, { x, y, s: sc, layer: 'back' });
    const c = kit(ctx, Object.assign({ x: x - 6 * sc, y: y - 74 * sc, s: sc * 0.86, pose: 'smug', expr: 'smug', t }, o));
    if (o && o.blanket) { ctx.beginPath(); ctx.moveTo(x - 138 * sc, y - 236 * sc); ctx.quadraticCurveTo(x - 30 * sc, y - 286 * sc, x + 138 * sc, y - 246 * sc); ctx.lineTo(x + 142 * sc, y - 80 * sc); ctx.lineTo(x - 142 * sc, y - 80 * sc); ctx.closePath(); ink(ctx, '#e5645a', 9); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,240,200,.55)'; ctx.lineWidth = 7; for (let i = -3; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * 44 * sc, y - 300 * sc); ctx.lineTo(x + i * 44 * sc + 20, y - 60 * sc); ctx.stroke(); } ctx.restore(); }
    GF.prop.armchair(ctx, { x, y, s: sc, layer: 'front' });
    return c;
  }
  /* the cosy living room: window, rug, armchair with the cat in it, teddy on the arm, the pup, optionally the human */
  function home(ctx, w, h, t, o) {
    o = o || {}; const cx = o.cx === undefined ? w * 0.4 : o.cx, wx = o.winX === undefined ? w * 0.82 : o.winX;
    room(ctx, w, h, { fy: 0.84, win: [wx, h * 0.6, 0.62], night: o.night, frame: o.frame === 0 ? null : [o.frameX || w * 0.63, h * 0.44, 0.42] });
    if (!o.night) { ctx.fillStyle = 'rgba(255,236,150,.26)'; U.poly(ctx, [[wx - 70, h * 0.32], [wx + 70, h * 0.32], [wx - 60, h], [wx - 360, h]]); ctx.fill(); }
    blob(ctx, cx + 40, h * 0.93, w * 0.34, 28, o.rug || '#d98a6a', 7);
    if (o.owner) guy(ctx, Object.assign({ x: cx - 205, y: h * 1.02, s: 0.62, pose: 'stand', expr: 'happy', t }, o.owner));
    const c = inChair(ctx, cx, h * 0.96, 0.95, t, o.cat);
    if (o.teddy !== 0) GF.teddy(ctx, { x: cx + 162, y: h * 0.96 - 198, s: 0.62, t });
    if (o.dog !== 0) mutt(ctx, Object.assign({ x: wx - 30, y: h * 0.97, s: 0.6, pose: 'sit', expr: 'happy', flip: 1, t }, o.dog));
    return c;
  }
  const violin = (c) => { c.save(); c.scale(1.5, 1.5); c.rotate(1.45); blob(c, 0, 2, 13, 17, '#b5651d', 5); blob(c, 0, -18, 10, 12, '#b5651d', 5); c.beginPath(); c.moveTo(0, -28); c.lineTo(0, -58); line(c, 6, '#5a3a1a'); c.beginPath(); c.moveTo(-30, -6); c.lineTo(34, -12); line(c, 3); c.restore(); };   // neck out to the side under the jowl (it used to point into his muzzle), bow across the strings
  const emptyPan = (c) => { U.poly(c, [[-84, -34], [84, -34], [68, 12], [-68, 12]]); ink(c, '#c9cdd3', 8); c.beginPath(); c.moveTo(-58, -20); c.lineTo(58, -20); line(c, 3, 'rgba(0,0,0,.3)'); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-36 + i * 24, -6 + (i % 2) * 6, 3, 0, TAU); c.fillStyle = '#c2622b'; c.fill(); } };
  const note = (ctx, x, y, s, rot) => txt(ctx, '♪', x, y, 54 * s, INK, { rot, f: 'Comic Neue', wt: 700 });

  /* ====================== 275.0 — the newsprint drops in over the cosmos ====================== */
  const sA = T0 + 1.6, a0 = S('r4_00'), a1 = S('r4_01');
  const defA = {
    s: sA, e: S('r4_02') - 0.14, open: 'wide', enter: 'cut', z: 12, panels: [
      { bg: 'peach', floor: { y: 0.8, color: '#c99a6b' }, at: a0 - 0.3, draw(ctx, w, h, lt, t) {
        god(ctx, { x: w * 0.77, y: h * 0.95, s: 0.54, flip: 1, pose: 'fume', expr: 'angry', vein: 1, t });
        const c = cat(ctx, w * 0.3, h * 0.96, 0.72, 'smug', 'deadpan', t);
        say(ctx, 'r4_00', t, w, c.top, { size: 46, x: w * 0.36, y: 44 });
      } },
      { bg: 'night', at: a0 + 0.74, draw(ctx, w, h, lt, t) {       // silent beat: his patience, nearly out
        stars(ctx, w, h, 3, 46);
        god(ctx, { x: w * 0.66, y: h * 0.99, s: 0.86, flip: 1, pose: 'cross', expr: 'angry', vein: 1, t });   // arms folded, glaring at it
        const hx = w * 0.25, hy = h * 0.97 - 80;   // the hourglass stands on its own, PATIENCE label on its cap — nowhere near his ears
        hourglass(ctx, hx, hy, 1.1, 0.1 * (1 - U.inv(0, 2, lt)));
        sign(ctx, hx, hy - 100, 'PATIENCE', { post: 0, w: 150, h: 40, size: 24, rot: -0.05 });
        Comic.sfx(ctx, 'TAP! TAP! TAP!', w * 0.5, h * 0.1, { size: 56, at: t - lt + 0.2, t, rot: -0.05 });
      } },
      { bg: 'yellow', floor: { y: 0.8, color: '#d9a55b' }, at: a1 - 0.22, draw(ctx, w, h, lt, t) {
        const c = cat(ctx, w * 0.5, h * 0.96, 0.8, Object.assign({}, GF.POSES.shrug, { tail: 'down' }), 'deadpan', t);   // tail down: its raised tip poked up behind the near paw like a thumbs-up
        say(ctx, 'r4_01', t, w, c.top, { size: 42 });
      } },
    ],
  };
  Show.add(T0, sA, (ctx, lt, p, t) => {
    const d = U.ease.outBounce(U.inv(0.05, 0.9, lt)), rot = (1 - U.ease.out(U.inv(0.05, 0.75, lt))) * -0.06;
    ctx.fillStyle = `rgba(8,6,20,${0.5 * U.inv(0, 0.5, lt)})`; ctx.fillRect(0, 0, 1920, 1080);
    ctx.save(); ctx.translate(960, 540 - (1 - d) * 1180); ctx.rotate(rot); ctx.translate(-960, -540);
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(22, 30, 1920, 1080);
    Comic.page(ctx, { title: TITLE, tag: TAG });
    for (let i = 0; i < 3; i++) { const r = Comic.panelRect(defA, i); ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = 'rgba(120,170,220,.38)'; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.restore(); }
    const st = lt - 0.98;                     // rubber stamp
    if (st > 0 && st < 0.56) {
      const k = 1 + 1.4 * (1 - U.ease.out(U.inv(0, 0.12, st)));
      ctx.save(); ctx.globalAlpha = 0.9 * (1 - U.smooth(U.inv(0.36, 0.55, st))); ctx.translate(960, 540); ctx.rotate(-0.1); ctx.scale(k, k);
      U.rrect(ctx, -430, -120, 860, 240, 26); ctx.lineWidth = 16; ctx.strokeStyle = '#c2362b'; ctx.stroke(); txt(ctx, 'FINAL ROUND', 0, -14, 170, '#c2362b'); txt(ctx, "THE CAT'S REBUTTAL", 0, 82, 44, '#c2362b'); ctx.restore();
    }
    ctx.restore();
    Comic.sfx(ctx, 'FWUMP!', 1500, 880, { size: 120, at: T0 + 0.42, t, hold: 0.5, rot: -0.1 });
  }, { z: 12 });
  strip(defA);

  /* ====================== dependence: the sage, the nanny, the tiny king ====================== */
  strip({ s: S('r4_02') - 0.14, e: S('r4_04') - 0.14, panels: [
    { bg: 'sky', floor: { y: 0.8, color: '#9ccf86' }, draw(ctx, w, h, lt, t) {
      const c = cat(ctx, w * 0.5, h * 0.96, 0.72, 'hold', 'sly', t, { hold: 'mug' });
      say(ctx, 'r4_02', t, w, c.top);
    } },
    { bg: 'lilac', floor: { y: 0.84, color: '#a99ad6' }, at: wS('r4_03', 0) - 0.1, draw(ctx, w, h, lt, t) {
      const g = god(ctx, { x: w * 0.75, y: h * 0.96, s: 0.58, flip: 1, pose: 'cross', expr: 'smug', t });
      const sg = sage(ctx, { x: w * 0.2 + U.clamp(lt, 0, 3) * 14, y: h * 0.96 - Math.abs(Math.sin(lt * 7)) * 7, s: 0.6, t });
      peel(ctx, w * 0.46, h * 0.955, 0.95);
      link(ctx, sg.chest, g.chest, t);
      cap(ctx, 'r4_03', t, w, { from: 0, to: 6 });
    } },
    { bg: 'orange', floor: { y: 0.84, color: '#c98a4a' }, at: wS('r4_03', 6) - 0.1, draw(ctx, w, h, lt, t) {
      const k = U.ease.out(U.inv(0, 0.35, lt)), fade = 1 - 0.74 * U.smooth(U.inv(0.3, 1.0, lt));
      god(ctx, { x: w * 0.75, y: h * 0.96, s: 0.58, flip: 1, pose: 'shrug', expr: 'shock', alpha: fade, t });
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, r = 70 + 50 * U.inv(0.3, 1.2, lt); if (lt > 0.3) puff(ctx, w * 0.75 + Math.cos(a) * r, h * 0.66 + Math.sin(a) * r * 0.9, 26 + i * 3); }
      sage(ctx, { x: w * 0.45, y: h * 0.84 - k * 50, s: 0.62, rot: -1.2 * k, eyes: 'wide', mouth: 'o', aL: [-120, -250], aR: [120, -262], t });
      peel(ctx, w * 0.5 + k * 30, h * 0.92 - k * 190, 0.95, lt * 9);
      Comic.sfx(ctx, 'WHOOPS!', w * 0.27, h * 0.4, { size: 60, at: t - lt + 0.08, t });
      Comic.sfx(ctx, 'POOF!', w * 0.75, h * 0.4, { size: 70, fill: '#fffdf6', at: t - lt + 0.5, t, rot: 0.06 });
      cap(ctx, 'r4_03', t, w, { from: 6, to: 10 });
    } },
  ] });

  strip({ s: S('r4_04') - 0.14, e: S('r4_06') - 0.14, panels: [
    { bg: 'mint', floor: { y: 0.84, color: '#8fd0b6' }, draw(ctx, w, h, lt, t) {
      const n = nanny(ctx, { x: w * 0.24, y: h * 0.97, s: 0.6, aR: [128, -330], bR: -20, t });
      const g = god(ctx, { x: w * 0.72, y: h * 0.96, s: 0.56, pose: 'fume', expr: 'angry', t });
      ctx.beginPath(); ctx.moveTo(n.handR[0], n.handR[1]); ctx.quadraticCurveTo(w * 0.48, h * 0.7, g.chest[0] - 34, g.chest[1] - 14); line(ctx, 10, INK); line(ctx, 5, '#e5483a');
      GF.prop.motion(ctx, { x: w * 0.93, y: h * 0.72, s: 0.8, n: 3, len: 60, t });
      cap(ctx, 'r4_04', t, w, { from: 0, to: 7 });
    } },
    { bg: 'pink', floor: { y: 0.84, color: '#e7a3b4' }, at: wS('r4_04', 7) - 0.1, draw(ctx, w, h, lt, t) {
      for (let i = 0; i < 3; i++) { U.rrect(ctx, w * 0.25 - 92 + i * 9, h * 0.96 - 44 * (i + 1), 184 - i * 18, 44, 18); ink(ctx, ['#e5483a', '#f4c531', '#5b8fd6'][i], 8); }
      const wag = Math.sin(t * 9) * 16;
      kinglet(ctx, { x: w * 0.25, y: h * 0.96 - 130, s: 0.82, aR: [128 + wag, -168], bR: -10, t });
      U.rrect(ctx, w * 0.5 - 50, h * 0.96 - 40, 100, 40, 6); ink(ctx, '#c9cdd3', 8); ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.96 - 40, 34, 22, 0, PI, TAU); ctx.closePath(); ink(ctx, '#e5483a', 8); txt(ctx, 'ERASE', w * 0.5, h * 0.96 - 18, 22, INK);
      god(ctx, { x: w * 0.78, y: h * 0.96, s: 0.56, flip: 1, pose: 'shrug', expr: 'shock', sweat: 1, t });
      cap(ctx, 'r4_04', t, w, { from: 7, to: 12 });
    } },
    { w: 1.15, bg: 'night', floor: { y: 0.86, color: '#4a4f8a' }, at: S('r4_05') - 0.1, draw(ctx, w, h, lt, t) {
      stars(ctx, w, h * 0.8, 9, 44);
      ctx.beginPath(); ctx.moveTo(-10, h * 0.92); ctx.lineTo(w * 0.2, h * 0.92); ctx.quadraticCurveTo(w * 0.3, h * 0.8, w * 0.36, h * 0.95); line(ctx, 12, INK); line(ctx, 5, '#c9cdd3');
      for (let i = 0; i < 4; i++) { U.rrect(ctx, 20 + i * 34, h * 0.9, 14, 34, 3); ink(ctx, '#8a5a2b', 5); }
      const sh = U.hit(t, t - lt + 0.08, 0.5) * 10;
      /* the wreck: Beerus has gone head-first into the toy engine — the whole god, upside down, legs kicking out of the top */
      const kk = Math.sin(t * 9), legs = { legL: { a1: 30 + 10 * kk, a2: 16 - 8 * kk, f1: 1, f2: 1 }, legR: { a1: 26 - 10 * kk, a2: 8 + 8 * kk, f1: 1, f2: 1 } };
      ctx.save(); ctx.translate(w * 0.5 + sh, h * 0.92 - 372); ctx.rotate(Math.PI + 0.16);
      Beerus.draw(ctx, { x: 0, y: 0, s: 0.62 * BS, style: 'comic', pose: Object.assign({}, Beerus.POSES.shrug, legs), expr: gex('frazzled'), t, vein: true });
      ctx.restore();
      loco(ctx, w * 0.56 + sh, h * 0.92, 1.2, 0.38);
      puff(ctx, w * 0.34, h * 0.62 - (t * 30 % 40), 30, '#d9d9e6'); puff(ctx, w * 0.72, h * 0.5, 24, '#d9d9e6');
      GF.prop.stars(ctx, { x: w * 0.5, y: h * 0.34, s: 0.95, t });
      Comic.sfx(ctx, 'CRASH!', w * 0.7, h * 0.3, { size: 84, at: t - lt + 0.08, t, rot: 0.08 });
      cap(ctx, 'r4_05', t, w);
    } },
  ] });

  /* ====================== the fifty-year nap ====================== */
  strip({ s: S('r4_06') - 0.14, e: S('r4_08') - 0.14, panels: [
    { bg: 'green', floor: { y: 0.82, color: '#7fbf6a' }, draw(ctx, w, h, lt, t) {
      U.rrect(ctx, w * 0.04, h * 0.2, 74, h * 0.66, 10); ink(ctx, '#8a5a2b', 9);
      const el = elder(ctx, { x: w * 0.3, y: h * 0.95, s: 0.62, flip: 1, robe: '#e9a13b', aL: [-12, -252], aR: [34, -252], armsLast: 1, eyes: 0, t });
      Comic.bubble(ctx, { kind: 'speech', text: '...98 ...99 ...100!', x: w * 0.3, y: el.top[1] - 34, anchor: 'bc', size: 25, w: 250, tail: [el.head[0] - 10, el.head[1] - 34] });
      god(ctx, { x: w * 0.76, y: h * 0.93, s: 0.5, pose: 'chin', expr: 'smug', arms: { aR: [30, -322] }, t });
      bush(ctx, w * 0.76, h * 0.96, 1.25);
      cap(ctx, 'r4_06', t, w, { from: 0, to: 4 });
    } },
    { bg: 'night', floor: { y: 0.82, color: '#3d5a4a' }, at: wS('r4_06', 4) - 0.1, draw(ctx, w, h, lt, t) {
      stars(ctx, w, h * 0.8, 5, 36); GF.prop.moon(ctx, { x: w * 0.84, y: h * 0.25, s: 0.7 });   // above the flying pages and his rising Zs (they crossed its face)
      for (let i = 0; i < 5; i++) { const u = ((t * 0.35 + i * 0.2) % 1), x = w * (1.05 - u * 1.2), y = h * (0.44 + 0.08 * Math.sin(u * 9 + i)); ctx.save(); ctx.translate(x, y); ctx.rotate(u * 7 + i); U.rrect(ctx, -16, -20, 32, 40, 3); ink(ctx, '#fffdf6', 4); ctx.fillStyle = '#d8342b'; ctx.fillRect(-13, -17, 26, 9); ctx.restore(); }
      bush(ctx, w * 0.14, h * 0.86, 1.4);
      godNap(ctx, { x: w * 0.56, y: h * 0.93, s: 0.8, t });
      web(ctx, w * 0.26, h * 0.6, 60, -0.3);
      Comic.bubble(ctx, { kind: 'caption', text: '50 years later...', x: 18, y: h - 16, anchor: 'bl', size: 26, fill: '#fffdf6' });
      cap(ctx, 'r4_06', t, w, { from: 4, to: 9 });
    } },
    { bg: 'orange', floor: { y: 0.84, color: '#c98a4a' }, at: S('r4_07') - 0.1, draw(ctx, w, h, lt, t) {
      const px = w * 0.8, py = h * 0.47, wob = Math.sin(t * 22) * 3;
      planet(ctx, px + wob, py, 62, '#7fb3d9'); ctx.beginPath(); ctx.moveTo(px - 30, py - 50); ctx.lineTo(px - 4, py - 16); ctx.lineTo(px - 22, py + 6); ctx.lineTo(px + 8, py + 44); line(ctx, 6);
      txt(ctx, '!!', px + 84, py - 60, 70, '#d8342b', { stroke: INK, rot: 0.2 });
      elder(ctx, { x: w * 0.18, y: h * 0.96, s: 0.6, robe: '#e9a13b', beard: 0.9, web: 1, eyes: 'wide', aR: [110, -150], t });
      elder(ctx, { x: w * 0.46, y: h * 0.96, s: 0.66, h: 360, robe: '#6fae7a', beard: 1.2, web: 1, flip: 1, mouth: 'flat', t });
      elder(ctx, { x: w * 0.68, y: h * 0.96, s: 0.56, h: 240, w: 200, robe: '#c96fae', web: 1, eyes: 'shut', mouth: 'o', t });
      cap(ctx, 'r4_07', t, w, { size: 30 });
    } },
  ] });

  /* ====================== the league table, the pudding ====================== */
  strip({ s: S('r4_08') - 0.14, e: S('r4_10') - 0.14, panels: [
    { bg: 'cream', floor: { y: 0.9, color: '#d9c08a' }, draw(ctx, w, h, lt, t) {
      board(ctx, w * 0.42, h * 0.3, w * 0.54, h * 0.6, t);
      const c = cat(ctx, w * 0.19, h * 0.98, 0.6, Object.assign({}, GF.POSES.point, { aF: [206, -166] }), 'smug', t);   // paw level with row 11 (it pointed at 10)
      say(ctx, 'r4_08', t, w, c.top, { from: 0, to: 4, x: w * 0.37, w: 340, y: 22 });
    } },
    { bg: 'yellow', floor: { y: 0.84, color: '#d9a55b' }, at: wS('r4_08', 4) - 0.1, draw(ctx, w, h, lt, t) {
      for (let i = 0; i < 18; i++) { const u = (U.hash(i * 2.3) + t * (0.12 + U.hash(i) * 0.1)) % 1; ctx.save(); ctx.translate(w * U.hash(i * 7.1 + 3), h * u * 0.84); ctx.rotate(i + t * 3); ctx.fillStyle = ['#e5483a', '#5b8fd6', '#6fae7a', '#fffdf6'][i % 4]; ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
      /* the trophy's base rests on his front fist ('11th' engraved on the cup; the old hanging tag sat hidden behind the cat's waving arm, and open claws dangled under the base) */
      const G = { x: w * 0.72, y: h * 0.96, s: 0.58, flip: 1, pose: 'hold', expr: 'grump', t };
      ctx.save(); ctx.globalAlpha = 0; const g0 = god(ctx, G); ctx.restore();          // dry run: where his chest is
      const tx = g0.chest[0] - 66, ty = g0.chest[1] + 30;
      god(ctx, Object.assign({}, G, { pose: 'stand', arms: { atR: [tx + 11, ty - 18], hd: ['fist', 'relaxed'] } }));   // the base sits on his front fist
      trophy(ctx, tx, ty, 0.7); txt(ctx, '11th', tx, ty - 0.7 * 70, 19, '#8a5a2b');
      const c = cat(ctx, w * 0.24, h * 0.96, 0.68, 'wave', 'grin', t);
      say(ctx, 'r4_08', t, w, c.top, { from: 4, to: 8, x: w * 0.42, w: 380 });
    } },
    { bg: 'pink', floor: { y: 0.9, color: '#e7a3b4' }, at: S('r4_09') - 0.1, draw(ctx, w, h, lt, t) {
      // he stands beside the pudding pyramid, spoon raised (he used to poke out of the middle of it)
      const n = 4; for (let r = 0; r < n; r++) for (let i = 0; i < n - r + 1; i++) GF.prop.pudding(ctx, { x: w * 0.62 + (i - (n - r) / 2) * 76, y: h * 0.96 - r * 55, s: 0.95 });
      sign(ctx, w * 0.62, h * 0.38, 'ALL YOU CAN EAT', { w: 170, h: 54, size: 19, post: 0, rot: 0.04 });
      const g = god(ctx, { x: w * 0.2, y: h * 0.96, s: 0.5, pose: 'up', expr: 'happy', arms: { aL: [-132, -300], aR: [140, -330] }, t });
      ctx.beginPath(); ctx.moveTo(g.handR[0], g.handR[1] + 8); ctx.lineTo(g.handR[0] + 18, g.handR[1] - 62); line(ctx, 10, INK); line(ctx, 5, '#c9cdd3'); blob(ctx, g.handR[0] + 20, g.handR[1] - 72, 13, 17, '#c9cdd3', 5, 0.2);
      cap(ctx, 'r4_09', t, w, { size: 30 });
    } },
  ] });

  /* ====================== humbled by a rodent ====================== */
  /* arm-wrestle staging: Quitela stands on a crate behind the table, elbow planted, forearm turning about it by angle a (0 = upright,
     +π/2 = slammed flat toward Beerus); returns the locked-paw point (for Beerus's IK) and a drawer for Quitela (call after Beerus) */
  function wrestle(ctx, w, h, ty, a, dx, t) {
    const X0 = w * (0.53 + dx), qx = w * (0.41 + dx), qy = ty + 30, qs = 1.35 * 150 / 360, el = [X0 - 12, ty - 8], fl = 84;
    const cl = [el[0] + Math.sin(a) * fl, el[1] - Math.cos(a) * fl], loc = (p) => [(qx - p[0]) / qs, (p[1] - qy) / qs];
    return { cl, quit() {
      U.rrect(ctx, qx - 46, qy - 4, 92, h * 0.88 - qy + 4, 6); ink(ctx, '#b07a3c', 7);   // crate
      champ(ctx, { x: qx, y: qy, s: 1.35, pose: 'wrestle', expr: 'smug', arm: loc(cl), elbow: loc(el), t });
    } };
  }
  strip({ s: S('r4_10') - 0.14, e: S('r4_12') - 0.14, panels: [
    { bg: 'blue', floor: { y: 0.88, color: '#6f9fd0' }, draw(ctx, w, h, lt, t) {
      const ty = h * 0.74, k = U.ease.outBounce(U.inv(0.25, 0.7, lt));
      const W = wrestle(ctx, w, h, ty, U.lerp(0.12, 1.42, k), 0, t);   // the locked paws: upright, then slammed flat on Beerus's side
      god(ctx, { x: w * 0.64, y: h * 0.92, s: 0.78, flip: 1, pose: 'wrestle', expr: k > 0.6 ? 'shock' : 'strain', sweat: 1, arms: { atR: W.cl }, t });   // he stands behind the table
      W.quit(); GF.prop.table(ctx, { x: w * 0.5, y: ty, w: 400, h: 34, legs: 150 });
      Comic.sfx(ctx, 'WHAM!', w * 0.33, h * 0.3, { size: 80, at: t - lt + 0.52, t });
      cap(ctx, 'r4_10', t, w, { from: 0, to: 5 });
    } },
    { bg: 'mint', floor: { y: 0.82, color: '#8fd0b6' }, at: wS('r4_10', 5) - 0.1, draw(ctx, w, h, lt, t) {
      const c = cat(ctx, w * 0.48, h * 0.96, 0.8, 'hold', 'sad', t, { hold: violin });
      note(ctx, w * 0.8, h * 0.52 + Math.sin(t * 3) * 10, 1, 0.2); note(ctx, w * 0.88, h * 0.38 + Math.cos(t * 3) * 10, 0.8, -0.2);
      say(ctx, 'r4_10', t, w, c.top, { from: 5, to: 9, size: 40 });
    } },
    { bg: 'yellow', floor: { y: 0.88, color: '#d9a55b' }, at: S('r4_11') - 0.1, draw(ctx, w, h, lt, t) {
      const bx = w * 0.12, by = h * 0.62;
      U.rrect(ctx, bx, by, 180, h * 0.36, 6); ink(ctx, '#fffdf6', 9); txt(ctx, '1', bx + 90, by + h * 0.19, 120, '#e5483a');
      champ(ctx, { x: bx + 66, y: by, s: 1.55, pose: 'wave', t }); trophy(ctx, bx + 140, by, 0.62);
      const gx = w * 0.72, gy = h * 0.97, gs = 0.58, L = (px, py) => [gx - gs * px, gy + gs * py];
      const g = god(ctx, { x: gx, y: gy, s: gs, flip: 1, pose: 'stand', expr: 'tired', arms: { aR: [6, -198], bR: 50, front: 1 }, t });
      // arm sling: a white cloth cradle under the folded forearm, its two straps running up under the gold collar
      const hw = g.handR, hd = g.head, A = [hw[0] - 46, hw[1] - 4], Bw = [hw[0] + 12, hw[1] - 7], C = [hw[0] - 22, hw[1] + 30];
      const nL = [hd[0] - 26, hd[1] + 30], nR = [hd[0] + 24, hd[1] + 30];
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.ellipse(hd[0], hd[1] + 32, 40, 16, 0, 0, TAU); ctx.clip('evenodd');   /* straps vanish under the gold collar */
      ctx.beginPath(); ctx.moveTo(A[0] + 4, A[1]); ctx.lineTo(nL[0], nL[1]); ctx.moveTo(Bw[0] - 3, Bw[1]); ctx.lineTo(nR[0], nR[1]);
      line(ctx, 10, INK); line(ctx, 5, '#fffdf6'); ctx.restore();
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo((A[0] + Bw[0]) / 2, A[1] - 8, Bw[0], Bw[1]); ctx.quadraticCurveTo(Bw[0] - 4, C[1] - 6, C[0], C[1]); ctx.quadraticCurveTo(A[0] - 2, C[1] - 12, A[0], A[1]); ctx.closePath(); ink(ctx, '#fffdf6', 4);
      ctx.beginPath(); ctx.moveTo(C[0] + 2, C[1] - 6); ctx.lineTo(C[0] + 8, A[1] + 10); ctx.moveTo(C[0] - 8, C[1] - 8); ctx.lineTo(C[0] - 16, A[1] + 10); line(ctx, 2, INK);
      cap(ctx, 'r4_11', t, w, { size: 30 });
    } },
  ] });

  /* ====================== the mice go freely — "a lousy cat?" ====================== */
  strip({ s: S('r4_12') - 0.14, e: S('r4_15') - 0.14, wide: [[E('r4_14') + 0.3, S('r4_15') - 0.14]], panels: [
    { bg: 'peach', floor: { y: 0.84, color: '#c99a6b' }, draw(ctx, w, h, lt, t) {
      room(ctx, w, h, { fy: 0.84 });
      ctx.beginPath(); ctx.arc(w * 0.9, h * 0.84 - 3, 30, PI, TAU); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
      const c = cat(ctx, w * 0.26, h * 0.97, 0.7, 'wave', 'smug', t);
      const mx = w * (0.56 + 0.2 * U.inv(0, 2.8, lt)), m = GF.mouse(ctx, { x: mx, y: h * 0.95 - Math.abs(Math.sin(lt * 8)) * 5, s: 1.25, pose: 'carry', t }) || {};   /* hugs the cheese to its chest */
      say(ctx, 'r4_12', t, w, c.top, { size: 31 });
    } },
    { bg: 'lilac', floor: { y: 0.88, color: '#a99ad6' }, at: S('r4_13') - 0.1, draw(ctx, w, h, lt, t) {
      const ty = h * 0.74, W = wrestle(ctx, w, h, ty, 0.3 + Math.sin(t * 21) * 0.03, 0.01, t);   // dead heat: the paws tremble upright
      god(ctx, { x: w * 0.65, y: h * 0.92, s: 0.78, flip: 1, pose: 'wrestle', expr: 'strain', vein: 1, sweat: 1, arms: { atR: W.cl, shake: 1 }, t });
      W.quit(); GF.prop.table(ctx, { x: w * 0.5, y: ty, w: 400, h: 34, legs: 150 });
      GF.prop.newspaper(ctx, { x: w * 0.2, y: ty - 6, s: 0.62 });
      txt(ctx, 'grrrnnk!', w * 0.8, h * 0.3, 40, INK, { rot: -0.1, f: 'Comic Neue', wt: 700 });
      cap(ctx, 'r4_13', t, w, { size: 30 });
    } },
    { bg: 'yellow', floor: { y: 0.84, color: '#d9a55b' }, at: S('r4_14') - 0.08, draw(ctx, w, h, lt, t) {
      const c = cat(ctx, w * 0.5, h * 0.99, 0.84, 'smug', 'smug', t);
      GF.mouse(ctx, { x: c.top[0] + 92, y: c.top[1] + 52, s: 0.95, pose: 'wave', t });   /* perched by the ear, clear of the thought trail */
      say(ctx, 'r4_14', t, w, [c.top[0] - 90, c.top[1] + 40], { size: 38 });
    } },
  ] });

  /* ====================== the teddy, the human, the pup ====================== */
  strip({ s: S('r4_15') - 0.14, e: S('r4_17') - 0.14, panels: [
    { bg: 'pink', floor: { y: 0.82, color: '#e7a3b4' }, draw(ctx, w, h, lt, t) {
      const c = cat(ctx, w * 0.5, h * 0.96, 0.8, 'hug', 'angry', t, { hold: 'teddy' });
      say(ctx, 'r4_15', t, w, c.top, { from: 0, to: 6, size: 38 });
    } },
    { bg: 'sky', floor: { y: 0.82, color: '#9ccf86' }, at: wS('r4_15', 6) - 0.1, draw(ctx, w, h, lt, t) {
      U.rrect(ctx, w * 0.6, h * 0.89, 170, 44, 20); ink(ctx, '#e5483a', 8); GF.teddy(ctx, { x: w * 0.745, y: h * 0.9, s: 1.05, t });
      const c = cat(ctx, w * 0.3, h * 0.96, 0.74, 'wave', 'smug', t);
      say(ctx, 'r4_15', t, w, c.top, { from: 6, to: 11, x: w * 0.44 });
    } },
    { bg: 'night', floor: { y: 0.86, color: '#5a4a7a' }, at: S('r4_16') - 0.1, draw(ctx, w, h, lt, t) {
      GF.prop.window(ctx, { x: w * 0.16, y: h * 0.72, s: 0.5, night: 1 });
      ctx.fillStyle = 'rgba(255,214,120,.2)'; U.circ(ctx, w * 0.46, h * 0.74, 250); ctx.fill();
      GF.prop.bed(ctx, { x: w * 0.36, y: h * 0.97, s: 1.0, layer: 'back' }); GF.teddy(ctx, { x: w * 0.36 + 108, y: h * 0.97 - 46, s: 0.8, t }); GF.prop.bed(ctx, { x: w * 0.36, y: h * 0.97, s: 1.0, layer: 'front' });
      const c = cat(ctx, w * 0.8, h * 0.98, 0.56, 'stand', 'happy', t, { flip: 1 });   // whole cat inside the border
      heart(ctx, w * 0.6, h * 0.56 + Math.sin(t * 2.4) * 6, 15);
      say(ctx, 'r4_16', t, w, c.top, { size: 32 });
    } },
  ] });

  strip({ s: S('r4_17') - 0.14, e: S('r4_19') - 0.14, panels: [
    { w: 0.85, bg: 'green', floor: { y: 0.88, color: '#7fbf6a' }, draw(ctx, w, h, lt, t) {
      guy(ctx, { x: w * 0.62, y: h * 1.05, s: 0.62, pose: 'shrug', expr: 'happy', t });
      const c = peek(ctx, w * 0.18, h, 0.58, t, 'deadpan');
      say(ctx, 'r4_17', t, w, c.top, { from: 0, to: 5, x: w * 0.42, w: 310 });
    } },
    { w: 0.85, bg: 'yellow', floor: { y: 0.86, color: '#d9a55b' }, at: wS('r4_17', 5) - 0.1, draw(ctx, w, h, lt, t) {
      blob(ctx, w * 0.84, h * 0.95, 38, 9, '#bfe6ff', 5);
      mutt(ctx, { x: w * 0.6, y: h * 0.95, s: 0.82, pose: 'stand', expr: 'happy', t });
      const c = peek(ctx, w * 0.17, h, 0.58, t, 'deadpan');
      say(ctx, 'r4_17', t, w, c.top, { from: 5, to: 11, x: w * 0.44, w: 330 });
    } },
    { w: 1.3, bg: 'peach', floor: { y: 0.84, color: '#c99a6b' }, at: S('r4_18') - 0.1, draw(ctx, w, h, lt, t) {
      room(ctx, w, h, { fy: 0.84 });
      const c = inChair(ctx, w * 0.46, h * 0.97, 0.92, t, { pose: 'smug', expr: 'smug' });
      const d = mutt(ctx, { x: w * 0.13, y: h * 0.97, s: 0.6, pose: 'stand', expr: 'happy', t }) || {};
      if (d.head) {   // the rolled-up morning paper carried crosswise in his jaws (the open sheet used to hang in the air under his chin)
        const mx = d.head[0] + 40, my = d.head[1] + 20; ctx.save(); ctx.translate(mx, my); ctx.rotate(-0.12);
        U.rrect(ctx, -62, -13, 124, 26, 12); ink(ctx, '#f4f1e6', 6); for (const yy of [-5, 4]) { ctx.beginPath(); ctx.moveTo(-50, yy); ctx.lineTo(-14, yy); ctx.moveTo(14, yy); ctx.lineTo(50, yy); line(ctx, 2.5, '#8a8577'); }
        ctx.beginPath(); ctx.moveTo(-2, -13); ctx.lineTo(-2, 13); line(ctx, 5, '#d8342b'); ctx.restore();
      }
      guy(ctx, { x: w * 0.87, y: h * 1.03, s: 0.6, flip: 1, pose: 'hold', hold: 'lasagna', expr: 'happy', t });
      say(ctx, 'r4_18', t, w, c.top, { x: w * 0.42, w: 470, size: 31 });
    } },
  ] });

  /* ====================== the aside ====================== */
  strip({ s: S('r4_19') - 0.14, e: S('r4_21') - 0.16, wide: [[E('r4_20') + 0.3, S('r4_21') - 0.16]], panels: [
    { bg: 'sky', draw(ctx, w, h, lt, t) {
      const ty = h * 0.74; GF.prop.table(ctx, { x: w / 2, y: ty, w: w + 60, h: h - ty + 30 });
      mutt(ctx, { x: w * 0.78, y: ty + 4, s: 0.6, pose: 'sit', expr: 'happy', t });
      const c = cat(ctx, w * 0.3 + U.inv(0, 1.2, lt) * 30, ty + 4, 0.62, 'walk', 'sly', t);
      say(ctx, 'r4_19', t, w, c.top, { from: 0, to: 3, size: 36, x: w * 0.4, w: 400 });
    } },
    { bg: 'grey', at: wS('r4_19', 3) - 0.1, draw(ctx, w, h, lt, t) {
      const ty = h * 0.74, x = w * 0.78; GF.prop.table(ctx, { x: w / 2, y: ty, w: w + 60, h: h - ty + 30 });
      ctx.save(); ctx.setLineDash([12, 10]); ctx.strokeStyle = 'rgba(28,19,11,.5)'; ctx.lineWidth = 5; U.ell(ctx, x - 6, ty - 62, 54, 62); ctx.stroke(); U.ell(ctx, x + 40, ty - 138, 44, 34, -0.3); ctx.stroke(); U.ell(ctx, x + 6, ty - 126, 15, 38, 0.3); ctx.stroke(); ctx.restore();
      txt(ctx, '?', x - 4, ty - 60, 76, 'rgba(28,19,11,.35)');
      const c = cat(ctx, w * 0.38, ty + 4, 0.62, 'kick', 'sad', t);
      Comic.sfx(ctx, 'WHIFF!', w * 0.66, h * 0.44, { size: 58, fill: '#fffdf6', at: t - lt + 0.3, t, rot: 0.08 });
      say(ctx, 'r4_19', t, w, c.top, { from: 3, to: 9, x: w * 0.42, w: 400 });
    } },
    { bg: 'yellow', at: S('r4_20') - 0.1, draw(ctx, w, h, lt, t) {
      U.rrect(ctx, w * 0.62, h * 0.34, 180, h * 0.5, 6); ink(ctx, '#bfe3f2', 9); ctx.fillStyle = '#9ccf86'; ctx.fillRect(w * 0.62 + 5, h * 0.72, 170, h * 0.12 - 5);
      mutt(ctx, { x: w * 0.78, y: h * 0.83, s: 0.42, pose: 'sit', expr: 'happy', flip: 1, t });
      const c = kit(ctx, { x: w * 0.34, y: h * 1.2, s: 1.05, pose: 'whisper', expr: 'sly', t });
      say(ctx, 'r4_20', t, w, [c.top[0] - 40, c.top[1] + 30], { x: w * 0.4, w: 390, size: 36 });
    } },
  ] });

  /* ====================== the warm final verse — wider panels, home colours ====================== */
  strip({ s: S('r4_21') - 0.16, e: S('r4_23') - 0.14, panels: [
    { bg: 'night', draw(ctx, w, h, lt, t) {
      stars(ctx, w, h, 21, 80);
      planet(ctx, w * 0.84, h * 0.4, 52, '#e58f5a', 1); planet(ctx, w * 0.36, h * 0.52, 26, '#7fb3d9'); planet(ctx, w * 0.6, h * 0.36, 15, '#c9a0e8');
      for (let i = 0; i < 24; i++) { const u = i / 23, x = w * (0.2 + 0.5 * u), y = h * (0.92 - 0.05 * Math.sin(u * 7)); ctx.beginPath(); ctx.ellipse(x, y + (i % 2) * 9, 9, 5, 0, 0, TAU); ctx.fillStyle = 'rgba(180,190,255,.5)'; ctx.fill(); }
      sign(ctx, w * 0.33, h * 0.9, 'NOT IT', { w: 110, h: 40, size: 22, post: 70, rot: -0.06 }); sign(ctx, w * 0.54, h * 0.92, 'NOPE', { w: 96, h: 40, size: 22, post: 80, rot: 0.05 });
      god(ctx, { x: w * 0.78, y: h * 0.96, s: 0.52, pose: 'slump', expr: 'tired', t });
      const c = peek(ctx, w * 0.1, h, 0.56, t, 'deadpan');
      say(ctx, 'r4_21', t, w, c.top, { x: w * 0.44, w: 600, size: 32 });
    } },
    { bg: 'peach', floor: { y: 0.84, color: '#c99a6b' }, at: S('r4_22') - 0.1, draw(ctx, w, h, lt, t) {
      const c = home(ctx, w, h, t, { cat: { pose: 'hold', expr: 'happy', hold: 'lasagna', holdO: { t } }, dog: 0 });   // no steam: held under his chin it rose straight across his face
      say(ctx, 'r4_22', t, w, c.top, { x: w * 0.42, w: 580, size: 32 });
    } },
  ] });

  strip({ s: S('r4_23') - 0.14, e: S('r4_25') - 0.14, panels: [
    { bg: 'lilac', floor: { y: 0.88, color: '#a99ad6' }, draw(ctx, w, h, lt, t) {
      throne(ctx, w * 0.76, h * 0.97, 0.68);   // sized to him (as in r4_29) so his limp paw drapes over the armrest instead of hanging in mid-air
      god(ctx, { x: w * 0.76, y: h * 0.97 - 3, s: 0.56, flip: 1, pose: 'sit', expr: 'bored', t });   // seated: pelvis on the cushion
      const n = nanny(ctx, { x: w * 0.24, y: h * 0.98, s: 0.5, aL: [-140, -604], aR: [140, -604], bL: -24, bR: 24, t });
      for (let i = 0; i < 3; i++) { const a = t * 3.2 + i * TAU / 3; planet(ctx, n.head[0] + Math.cos(a) * 84, n.head[1] - 104 + Math.sin(a) * 30, 17, ['#e58f5a', '#7fb3d9', '#6fae7a'][i]); }
      const bang = Math.abs(Math.sin(t * 7)) * 30;
      blob(ctx, w * 0.47 + 62, h * 0.97 - 30, 34, 30, '#e5483a', 7); blob(ctx, w * 0.47 + 62, h * 0.97 - 52, 34, 11, '#fffdf6', 6);
      kinglet(ctx, { x: w * 0.47, y: h * 0.97, s: 0.62, aR: [100, -66 - bang], aL: [-96, -120 - bang * 0.6], t });   // drumming on the toy
      txt(ctx, 'yawn', w * 0.63, h * 0.55, 38, INK, { rot: -0.1, f: 'Comic Neue', wt: 700 });   // beside his head, not floating over Zeno
      cap(ctx, 'r4_23', t, w, { w: w - 150 });
    } },
    { bg: 'yellow', at: S('r4_24') - 0.1, draw(ctx, w, h, lt, t) {
      const cx = w * 0.4, cy = h * 0.82 + 100;   // table top just under his chest, so the arms leave his body above the table
      const c = kit(ctx, { x: cx, y: cy, s: 1.0, pose: 'eat', expr: 'happy', t, part: 'body' });
      GF.prop.table(ctx, { x: w / 2, y: h * 0.82, w: w + 40, h: 160 });
      GF.prop.lasagna(ctx, { x: w * 0.64, y: h * 0.82, s: 1.3, steam: 1, t });
      kit(ctx, { x: cx, y: cy, s: 1.0, pose: 'eat', expr: 'happy', t, part: 'arms', hold: 'fork' });
      for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - u; heart(ctx, w * (0.76 + i * 0.07), h * (0.6 - u * 0.3), 12 + i * 3); ctx.restore(); }
      say(ctx, 'r4_24', t, w, c.top, { x: w * 0.46, w: 600, size: 32 });
    } },
  ] });

  strip({ s: S('r4_25') - 0.14, e: S('r4_27') - 0.14, panels: [
    { bg: 'orange', draw(ctx, w, h, lt, t) {
      const Y = (x) => h * 0.94 - (x / w) * h * 0.42, u = 0.3 + 0.025 * Math.sin(t * 1.5), gx = w * u, bx = gx + 150;
      U.poly(ctx, [[-10, Y(-10)], [w + 10, Y(w + 10)], [w + 10, h + 10], [-10, h + 10]]); ink(ctx, '#b9773c', 9);
      sign(ctx, w * 0.9, Y(w * 0.9) + 4, 'PURPOSE', { w: 130, h: 40, size: 23, post: 70 });
      planet(ctx, bx, Y(bx) - 92, 94, '#7fb3d9', 0); blob(ctx, bx - 20, Y(bx) - 110, 30, 18, '#6fae7a', 5, 0.4); blob(ctx, bx + 30, Y(bx) - 60, 22, 14, '#6fae7a', 5, -0.3);
      god(ctx, { x: gx, y: Y(gx) + 4, s: 0.54, pose: 'claw', expr: 'strain', sweat: 1, arms: { aL: [156, -272], aR: [160, -196], rot: 0.22 }, t });
      cap(ctx, 'r4_25', t, w, { w: w - 240, x: w * 0.42 });
    } },
    { bg: 'mint', floor: { y: 0.9, color: '#8fd0b6' }, at: S('r4_26') - 0.12, draw(ctx, w, h, lt, t) {
      hoard(ctx, w * 0.5, h * 0.98, w * 0.86, h * 0.3);
      throne(ctx, w * 0.18, h * 0.97, 0.42); trophy(ctx, w * 0.8, h * 0.9, 1.1); planet(ctx, w * 0.3, h * 0.8, 28, '#e58f5a', 1); trophy(ctx, w * 0.68, h * 0.84, 0.7); planet(ctx, w * 0.9, h * 0.93, 22, '#c9a0e8');
      const G = { x: w * 0.5, y: h * 0.7, s: 0.52, pose: 'stand', expr: 'look', t };
      ctx.save(); ctx.globalAlpha = 0; const g0 = god(ctx, G); ctx.restore();          // dry run: where his chest is
      const fx = g0.chest[0] + 66, fy = g0.chest[1] + 24, bx = fx + 40, by = fy + 2;     // the empty bowl held out by its rim in his front fist (it used to swallow that paw)
      ctx.beginPath(); ctx.ellipse(bx, by, 46, 13, 0, 0, TAU); ink(ctx, '#fffdf6', 6); ctx.beginPath(); ctx.arc(bx, by, 44, 0.05 * PI, 0.95 * PI); ctx.closePath(); ink(ctx, '#fffdf6', 6);
      const g = god(ctx, Object.assign({}, G, { arms: { atR: [fx - 11, fy - 14], hd: ['fist', 'relaxed'] } }));
      Comic.bubble(ctx, { kind: 'speech', text: 'More.', x: w * 0.76, y: h * 0.33, anchor: 'c', size: 34, tail: [g.head[0] + 34, g.head[1] - 4], grow: U.inv(0.9, 1.05, lt) });
      cap(ctx, 'r4_26', t, w, { w: w - 150 });
    } },
  ] });

  strip({ s: S('r4_27') - 0.14, e: S('r4_29') - 0.14, panels: [
    { bg: 'sky', floor: { y: 0.84, color: '#9ccf86' }, draw(ctx, w, h, lt, t) {
      throne(ctx, w * 0.17, h * 0.96, 0.78); sign(ctx, w * 0.17, h * 0.63, 'FREE!', { post: 0, w: 120, h: 46, size: 30, rot: -0.08, fill: '#fffdf6' });
      U.rrect(ctx, w * 0.4 - 46, h * 0.96 - 90, 92, 90, 6); ink(ctx, '#fffdf6', 8); trophy(ctx, w * 0.4, h * 0.96 - 90, 1.0); sign(ctx, w * 0.4, h * 0.96 - 22, 'NEW CHALLENGE', { post: 0, w: 150, h: 34, size: 19, fill: '#ffe27a' });
      const c = cat(ctx, w * (0.64 + 0.1 * U.inv(0, 2.8, lt)), h * 0.97, 0.74, 'walk', 'happy', t);
      say(ctx, 'r4_27', t, w, c.top, { x: w * 0.56, w: 560, size: 32 });
    } },
    { bg: 'peach', floor: { y: 0.84, color: '#c99a6b' }, at: S('r4_28') - 0.1, draw(ctx, w, h, lt, t) {
      const c = home(ctx, w, h, t, { cat: { pose: 'hug', expr: 'happy', hold: 'teddy' }, teddy: 0, owner: { pose: 'stand', expr: 'happy' }, dog: { pose: 'sit' } });
      say(ctx, 'r4_28', t, w, c.top, { x: w * 0.47, w: 600, size: 32 });
    } },
  ] });

  strip({ s: S('r4_29') - 0.14, e: S('r4_30') - 0.14, panels: [
    { bg: 'night', draw(ctx, w, h, lt, t) {
      stars(ctx, w, h, 31, 60);
      throne(ctx, w * 0.6, h * 1.02, 1.12);
      god(ctx, { x: w * 0.6, y: h * 1.02 - 5, s: 0.92, flip: 1, pose: 'sit', expr: 'tired', t });
      cap(ctx, 'r4_29', t, w, { from: 0, to: 4, x: w * 0.4 });
    } },
    { bg: 'peach', floor: { y: 0.84, color: '#c99a6b' }, at: wS('r4_29', 4) - 0.1, draw(ctx, w, h, lt, t) {
      const c = home(ctx, w, h, t, { cat: { pose: 'stand', expr: 'happy', blanket: 1 }, dog: { pose: 'sit' } });
      say(ctx, 'r4_29', t, w, c.top, { from: 4, to: 9, x: w * 0.44, w: 560, size: 34 });
    } },
  ] });

  /* searching / having a good time — then the instrumental break: he peeks over the gutter */
  const brk = E('r4_31') + 0.45, peekT = brk + 1.5, iE = S('r4_32') - 0.14;
  const defI = { s: S('r4_30') - 0.14, e: iE, wide: [[brk, iE]], panels: [
    { bg: 'night', draw(ctx, w, h, lt, t) {
      stars(ctx, w, h, 41, 70); planet(ctx, w * 0.16, h * 0.42, 34, '#e58f5a', 1); planet(ctx, w * 0.74, h * 0.34, 20, '#7fb3d9');
      if (t < peekT) {
        const turned = t > peekT - 0.8, k = turned ? 1 : -1, G = { x: w * 0.48, y: h * 0.96, s: 0.62, flip: turned ? 0 : 1, pose: 'point', expr: turned ? 'look' : 'grump', t };
        ctx.save(); ctx.globalAlpha = 0; const g0 = god(ctx, G); ctx.restore();          // dry run: where his eye lands
        /* the eyepiece sits on his eye; both paws hold the tube (near paw by the eyepiece, far paw further out) */
        const hs = 0.62 * BS * 1.13, E0 = [g0.head[0] + k * 30 * hs, g0.head[1] - 2 * hs], dv = [k * Math.cos(0.16), -Math.sin(0.16)], at = (u) => [E0[0] + dv[0] * u, E0[1] + dv[1] * u];
        const g = god(ctx, Object.assign({}, G, { arms: { atR: at(34), atL: at(86), hd: ['fist', 'fist'] } }));
        ctx.beginPath(); ctx.moveTo(...at(-4)); ctx.lineTo(...at(118)); line(ctx, 30, INK); line(ctx, 20, '#f4c531'); const L0 = at(122); blob(ctx, L0[0], L0[1], 9, 19, '#bfe3f2', 6, k * 0.14);
        if (!turned) txt(ctx, '?', g.top[0] - 70, g.top[1] + 30, 64, '#fff6c8', { rot: -0.2 });
      }   /* after peekT he is drawn by over(): one whole figure leaning out across the gutter */
      cap(ctx, 'r4_30', t, w, { w: w - 220 });
    } },
    { bg: 'peach', floor: { y: 0.84, color: '#c99a6b' }, at: S('r4_31') - 0.1, draw(ctx, w, h, lt, t) {
      const seen = t > peekT + 1.0;
      const c = home(ctx, w, h, t, { cat: { pose: 'hold', expr: seen ? 'deadpan' : 'happy', hold: 'lasagna', look: seen ? [-1, 0] : undefined }, owner: { pose: 'stand', expr: 'happy' }, dog: { pose: 'sit' } });
      say(ctx, 'r4_31', t, w, c.top, { x: w * 0.47, w: 520, size: 36 });
    } },
  ], over(ctx, t) {
    if (t < peekT) return;
    const r = Comic.panelRect(defI, 0), r1 = Comic.panelRect(defI, 1), k = U.ease.outBack(U.inv(peekT, peekT + 0.45, t));
    const sn = t > peekT + 1.0 ? Math.max(0, Math.sin((t - peekT) * 11)) * 1.5 : 0;   // little sniffing bob
    /* feet stay inside his panel; only the leaning upper body breaks the border (no hard horizontal cut through his waist) */
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.rect(r.x + r.w - 2, r.y, r1.x - r.x - r.w + 170, r.h); ctx.clip();
    Beerus.draw(ctx, { x: r.x + r.w - 64, y: r.y + r.h * 0.96, s: 0.62 * BS, flip: true, style: 'comic', pose: Object.assign({}, Beerus.POSES.regal, { lean: -24 * k - sn, tilt: -16 * k, turn: 0.4 }), expr: gex('look'), t, look: [1, 0.3] });   // a gentler lean: at -36 the rigid tabard stuck out sideways like a board
    ctx.restore();
    if (t > peekT + 1.0) txt(ctx, 'sniff sniff', r.x + r.w - 170, r.y + r.h * 0.46, 34, '#fff6c8', { rot: -0.08, f: 'Comic Neue', wt: 700 });
  } };
  strip(defI);

  /* ====================== the dare ====================== */
  const dare = S('r4_34') - 0.16, zap = E('r4_34') + 0.1;
  strip({ s: iE, e: dare, panels: [
    { bg: 'peach', floor: { y: 0.84, color: '#c99a6b' }, draw(ctx, w, h, lt, t) {
      const c = home(ctx, w, h, t, { cx: w * 0.3, winX: w * 0.62, frame: 0, cat: { pose: 'point', expr: 'sly' }, dog: 0, teddy: 0 });
      GF.teddy(ctx, { x: w * 0.3 - 162, y: h * 0.96 - 198, s: 0.62, t });   // teddy on the far arm: on the near arm his pointing paw vanished behind it
      god(ctx, { x: w * 0.86, y: h * 0.97, s: 0.6, flip: 1, pose: 'cross', expr: 'grump', t });   // arms folded; his tea waits on a side table (no paw hanging under a floating saucer)
      const tx = w * 0.68, ty = h * 0.97 - 146; GF.prop.table(ctx, { x: tx, y: ty, w: 150, h: 24, legs: 122, color: '#a8683a' });
      blob(ctx, tx, ty - 4, 38, 8, '#fffdf6', 5); U.poly(ctx, [[tx - 22, ty - 40], [tx + 22, ty - 40], [tx + 15, ty - 8], [tx - 15, ty - 8]]); ink(ctx, '#fffdf6', 6);
      ctx.beginPath(); ctx.arc(tx + 24, ty - 26, 9, -1.3, 1.3); line(ctx, 5, INK); GF.prop.steam(ctx, { x: tx, y: ty - 46, s: 0.5, t });
      say(ctx, 'r4_32', t, w, c.top, { x: w * 0.36, w: 480, size: 34 });
    } },
    { bg: 'cream', floor: { y: 0.84, color: '#c99a6b' }, at: S('r4_33') - 0.16, draw(ctx, w, h, lt, t) {
      room(ctx, w, h, { fy: 0.84 });
      god(ctx, { x: w * 0.16, y: h * 0.97, s: 0.6, pose: 'cross', expr: 'smug', t });
      const cx2 = w * 0.84, cy2 = h * 0.66;       // something on the wall under a dust sheet
      ctx.beginPath(); ctx.moveTo(cx2 - 100, cy2 - 250); ctx.lineTo(cx2 + 100, cy2 - 250); ctx.lineTo(cx2 + 112, cy2 + 6); ctx.quadraticCurveTo(cx2 + 50, cy2 - 16, cx2, cy2 + 8); ctx.quadraticCurveTo(cx2 - 50, cy2 - 16, cx2 - 112, cy2 + 6); ctx.closePath(); ink(ctx, '#fffdf6', 8); txt(ctx, '?', cx2, cy2 - 126, 120, 'rgba(28,19,11,.25)');
      const c = cat(ctx, w * (0.42 + 0.14 * U.ease.out(U.inv(0, 1.6, lt))), h * 0.97, 0.72, 'walk', 'sly', t);
      say(ctx, 'r4_33', t, w, c.top, { x: w * 0.46, w: 520, size: 34 });
    } },
  ] });

  /* ====================== DESTROY MONDAYS ====================== */
  const cant = S('r4_35') - 0.42;
  strip({ s: dare, e: S('r4_37') - 0.15, panels: [
    { bg: 'red', draw(ctx, w, h, lt, t) {
      const z = t - zap, cx = w * 0.64, cy = h * 0.84;
      if (z < 0.26) GF.prop.calendar(ctx, { x: cx + (z > 0 ? Math.sin(z * 70) * 6 : 0), y: cy, s: 1.7, text: 'MONDAY', num: 13 });
      else { ctx.fillStyle = 'rgba(28,19,11,.5)'; U.ell(ctx, cx, cy - 180, 150, 170); ctx.fill(); for (let i = 0; i < 5; i++) puff(ctx, cx + Math.cos(i * 1.4) * (40 + z * 120), cy - 180 + Math.sin(i * 1.4) * (40 + z * 110), 34 - i * 2, i % 2 ? '#d9d9e6' : '#8f8f9c'); }
      if (z > 0 && z < 0.4) { beam(ctx, [w + 30, h * 0.22], [cx + 30, cy - 190], 34); star(ctx, cx + 30, cy - 190, 70 + z * 160, '#fff7c2', 8, z * 6); }
      const c = cat(ctx, w * 0.2, h * 0.98, 0.66, 'point', 'deadpan', t);
      Comic.sfx(ctx, 'ZAP!', w * 0.84, h * 0.74, { size: 84, fill: '#fff7c2', at: zap, t, rot: -0.12 });   // by the impact, off the thought trail it used to sit on
      say(ctx, 'r4_34', t, w, c.top, { size: 46, w: 470, x: w * 0.47 });
    } },
    { bg: 'grey', at: cant, draw(ctx, w, h, lt, t) {         // a fresh Monday unrolls from the nail
      const cx = w * 0.5, top = h * 0.27, k = U.ease.outBounce(U.inv(0.04, 0.5, lt));   // centred, so his ear no longer covers the '20'
      ctx.fillStyle = 'rgba(28,19,11,.22)'; U.ell(ctx, cx, top + 150, 170, 190); ctx.fill();
      ctx.save(); ctx.translate(cx, top); ctx.scale(1, 0.06 + 0.94 * k); GF.prop.calendar(ctx, { x: 0, y: 305, s: 1.45, text: 'MONDAY', num: 20 }); ctx.restore();
      blob(ctx, cx, top - 4, 8, 8, '#c9cdd3', 5);
      godHead(ctx, { x: w * 0.84, y: h * 0.86, s: 0.74, flip: 1, expr: 'shock', tilt: 0.1, t, frazz: 1 });   // both eyes inside the panel (the border used to cut through his far eye)
      puff(ctx, w * 0.68, h * 0.92 - (lt * 26 % 30), 17, '#d9d9e6');
      const c = peek(ctx, w * 0.17, h, 0.6, t, 'deadpan');
      Comic.sfx(ctx, 'FLOP!', w * 0.76, h * 0.2, { size: 66, fill: '#fffdf6', at: cant + 0.3, t, rot: 0.1 });
      say(ctx, 'r4_35', t, w, [c.top[0], c.top[1] + 10], { size: 50, x: w * 0.18, w: 190, y: 40 });
    } },
    { bg: 'yellow', floor: { y: 0.86, color: '#d9a55b' }, at: S('r4_36') - 0.12, draw(ctx, w, h, lt, t) {
      GF.prop.calendar(ctx, { x: w * 0.74, y: h * 0.52, s: 0.9, text: 'MONDAY', num: 27 });
      for (let i = 0; i < 6; i++) GF.prop.calendar(ctx, { x: w * (0.4 + U.hash(i * 3.3) * 0.56), y: h * (0.93 + U.hash(i * 1.9) * 0.06), s: 0.3, rot: (U.hash(i * 7) - 0.5) * 2.4, text: 'MONDAY', num: 6 + i * 7 });
      const u = (t * 0.6) % 1; GF.prop.calendar(ctx, { x: w * 0.5 + Math.sin(u * 9) * 30, y: h * (0.3 + u * 0.6), s: 0.3, rot: u * 5, text: 'MONDAY', num: 34 });
      god(ctx, { x: w * 0.7, y: h * 0.97, s: 0.56, flip: 1, pose: 'slump', expr: 'tired', frazz: 1, t });
      puff(ctx, w * 0.6, h * 0.44 - (t * 24 % 30), 16, '#d9d9e6');
      const c = cat(ctx, w * 0.22, h * 0.97, 0.68, 'walk', 'deadpan', t, { flip: 1 });
      say(ctx, 'r4_36', t, w, c.top, { size: 46, x: w * 0.3, w: 300 });
    } },
  ] });

  /* ====================== more lasagna — and the scratching post ====================== */
  const jon = E('r4_37') + 0.1, kS = E('r4_38') + 0.5;
  strip({ s: S('r4_37') - 0.15, e: kS, panels: [
    { bg: 'peach', floor: { y: 0.84, color: '#c99a6b' }, draw(ctx, w, h, lt, t) {
      const c = home(ctx, w, h, t, { cx: w * 0.32, winX: w * 0.6, frame: 0, cat: { pose: 'hold', expr: 'hungry', hold: emptyPan }, dog: 0 });
      const k = U.ease.out(U.inv(jon, jon + 0.45, t));
      if (k > 0) {
        const ox = w * (1.22 - 0.38 * k), o = guy(ctx, { x: ox, y: h * 1.03 - Math.abs(Math.sin(t * 9)) * 6, s: 0.62, flip: 1, pose: 'hold', hold: 'lasagna', expr: 'happy', t }) || {};
        if (k < 1) GF.prop.motion(ctx, { x: ox + 150, y: h * 0.6, s: 1, n: 4, len: 110, flip: 1, t });
        if (k >= 1) { const m = o.mouth || [ox - 20, h * 0.42]; Comic.bubble(ctx, { kind: 'speech', text: 'Coming!', x: m[0] - 200, y: m[1] - 10, anchor: 'c', size: 34, tail: m, grow: U.inv(jon + 0.45, jon + 0.6, t) }); }   // beside his mouth, the tail never crosses his face
      }
      say(ctx, 'r4_37', t, w, c.top, { size: 44, x: w * 0.36, w: 480 });
    } },
    { bg: 'mint', floor: { y: 0.86, color: '#8fd0b6' }, at: S('r4_38') - 0.15, draw(ctx, w, h, lt, t) {
      const sc = Math.sin(t * 15), px = w * 0.8;
      GF.prop.post(ctx, { x: px, y: h * 0.97, s: 1.2 });
      god(ctx, { x: w * 0.668, y: h * 0.97, s: 0.6, pose: 'claw', expr: 'happy', arms: { aL: [196, -300 + sc * 24], aR: [200, -214 - sc * 24] }, t });   // close enough that both paws rake the post
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(px - 16 + i * 14, h * 0.97 - 250); ctx.lineTo(px - 22 + i * 14, h * 0.97 - 130); line(ctx, 3, 'rgba(90,60,30,.6)'); }
      Comic.sfx(ctx, 'SCRITCH', w * 0.78, h * 0.37, { size: 52, at: t - lt + 0.5, t, rot: sc > 0 ? 0.06 : -0.06 });
      Comic.sfx(ctx, 'SCRITCH', w * 0.84, h * 0.47, { size: 44, at: t - lt + 0.9, t, rot: sc > 0 ? -0.08 : 0.04 });
      for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; ctx.save(); ctx.globalAlpha = 1 - u; heart(ctx, w * (0.5 + i * 0.08), h * (0.36 - u * 0.12), 12); ctx.restore(); }
      txt(ctx, 'purrrr', w * 0.5, h * 0.46, 34, INK, { rot: -0.12, f: 'Comic Neue', wt: 700 });
      const c = cat(ctx, w * 0.16, h * 0.98, 0.64, 'point', 'deadpan', t);
      say(ctx, 'r4_38', t, w, c.top, { x: w * 0.36, w: 520, size: 32 });
    } },
  ] });

  /* ====================== outro: that night … and the end card on the final sting ====================== */
  const defK = { s: kS, e: END, exit: 'cut', panels: [
    { w: 0.82, bg: 'night', floor: { y: 0.86, color: '#4a3f6a' }, draw(ctx, w, h, lt, t) {
      GF.prop.window(ctx, { x: w * 0.22, y: h * 0.5, s: 0.56, night: 1 });   // window over the teddy, so his Zs rise into clear air
      GF.prop.bed(ctx, { x: w * 0.46, y: h * 0.97, s: 1.02, layer: 'back' });
      kit(ctx, { x: w * 0.49, y: h * 0.93, s: 0.66, pose: 'sleep', expr: 'asleep', t });   // head on the pillow, not beside it
      GF.prop.bed(ctx, { x: w * 0.46, y: h * 0.97, s: 1.02, layer: 'front' });
      GF.teddy(ctx, { x: w * 0.2, y: h * 0.97, s: 0.7, t });
      Comic.bubble(ctx, { kind: 'caption', text: 'That night...', x: 20, y: 20, anchor: 'tl', size: 30 });
    } },
    { w: 0.92, bg: 'lilac', floor: { y: 0.86, color: '#8c7cc0' }, at: HIT - 0.12, draw(ctx, w, h, lt, t) {
      const f = U.inv(HUSH, HUSH + 0.34, t), cx = w * 0.7, cy = h * 0.5;       // the page turns itself …
      GF.prop.calendar(ctx, { x: cx, y: cy, s: 0.95, text: 'MONDAY', num: f > 0 ? 20 : 13 });   // the next page waits underneath
      if (f > 0 && f < 1) { ctx.save(); ctx.translate(cx, cy - 200); ctx.scale(1, Math.cos(f * PI));   /* the old '13' page folds up over the top (it used to turn into a blank white sheet at once) */
        if (f < 0.5) GF.prop.calendar(ctx, { x: 0, y: 200, s: 0.95, text: 'MONDAY', num: 13 }); else { ctx.fillStyle = '#fffdf6'; ctx.fillRect(-84, 0, 168, 196); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-84, 0, 168, 196); }
        ctx.restore(); }
      Comic.sfx(ctx, 'FLIP!', w * 0.36, h * 0.3, { size: 54, fill: '#fffdf6', at: HUSH + 0.05, t, hold: 1.0 });
      GF.prop.post(ctx, { x: w * 0.14, y: h * 0.97, s: 0.86 });
      godNap(ctx, { x: w * 0.5, y: h * 0.97, s: 0.78, t });
    } },
    { w: 1.5, bg: 'yellow', dots: { color: '#f2a83b', size: 7, alpha: 0.35 }, at: STING - 0.1, draw(ctx, w, h, lt, t) {
      const k = U.ease.outBack(U.inv(0.02, 0.3, lt)), k2 = U.ease.outBack(U.inv(0.55, 0.8, lt));
      god(ctx, { x: w * 0.8, y: h * 0.84, s: 0.6, flip: 1, pose: 'cross', expr: 'grump', t });
      GF.prop.post(ctx, { x: w * 0.93, y: h * 0.84, s: 0.7 });
      cat(ctx, w * 0.2, h * 0.84, 0.76, 'hold', 'grin', t, { hold: 'lasagna' });
      ctx.save(); ctx.translate(w / 2, h * 0.2); ctx.scale(k, k); ctx.rotate(-0.04); txt(ctx, 'THE END?', 0, 0, 150, '#e5483a', { stroke: INK, lw: 26 }); txt(ctx, 'THE END?', 0, 0, 150, '#e5483a'); ctx.restore();
      txt(ctx, 'VS.', w * 0.5, h * 0.56, 70, '#fffdf6', { stroke: INK, lw: 16 });
      if (k2 > 0) { ctx.save(); ctx.translate(w / 2, h * 0.92); ctx.scale(k2, k2); U.rrect(ctx, -330, -34, 660, 68, 12); ink(ctx, '#c2362b', 9); txt(ctx, 'WHO WON?  YOU DECIDE.', 0, 3, 50, '#fffdf6'); ctx.restore(); }
    } },
  ], over(ctx, t) {
    const a = U.inv(END - 0.95, END - 0.1, t); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(-4000, -4000, 10000, 10000); }
  } };
  strip(defK);
})();
