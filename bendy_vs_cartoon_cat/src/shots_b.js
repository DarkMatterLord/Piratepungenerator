'use strict';
/* ROUND 2 — "Felix". Same stage, colder stock. His shadow runs late, his smile never moves, and the film keeps catching him between frames. */
const wr = t => remap(t, 71, 146);                                        // how wrong things have become, 0..1
// subliminal: for a frame or two the disguise slips
function fGlitch(t, force) {
  const f = frameOf(t), slot = Math.floor(f / 26), k = wr(t); const hit = force || hash(slot * 7.7) < .2 + k * .75; const at = Math.floor(hash(slot * 3.1) * 22); const ff = f % 26;
  if (hit && (ff === at || ff === at + 1 || (k > .6 && ff === at + 2))) return hash(slot) > .5 ? { eyes: 'stare', teeth: 1 } : { eyes: 'stare', teeth: .7, headPop: .06 };
  return {};
}
const bDrip = t => ss(t, 96, 141) * .85;
const fStill = t => ({ dy: 0, squash: 0, lean: 0, tilt: Math.sin(t * 1.6) * .03, headLift: 0 });

function buildB() {
  // "Well, hello there, little devil! What a darling little show!"
  lineShot(22, (c, t, lt) => {
    looks.r2(wr(t)); const k = easeInOut(remap(lt, 0, 3.0)); const walk = Math.abs(Math.sin(lt * 6.4)) * (k < 1 ? 1 : 0);
    duo(c, t, { speaker: 'f', spotX: lerp(1500, 1250, easeInOut(remap(lt, .3, 3.4))), felix: Object.assign({ x: lerp(1620, FXP, k), dy: -walk * 22, lean: (1 - k) * -.06 + dance(t, .5).lean * k }, fGlitch(t)), lag: .35, shadowX: lerp(1620, FXP, easeInOut(remap(lt, .35, 3.4))),
      front: cc => { for (let i = 0; i < 4; i++) { const a = (lt * .9 + i * .25) % 1; musicNote(cc, lerp(1620, FXP, k) - 60 - a * 190, 520 - a * 160 + Math.sin(a * 9 + i) * 20, .55 + a * .3, i % 2, Math.sin(lt * 4 + i) * .3, ga(0, (1 - a) * (lt < 2.6 ? 1 : 0))); } } });
  }, 'r2_hello');
  // "Such a pretty painted prison where the ink and music flow!"
  lineShot(23, (c, t, lt) => {
    looks.r2(wr(t)); const dr = wt(23, 4); const k = remap(t, dr - .15, dr + .5); const fall = k <= 0 ? 0 : (k < .55 ? easeIn(k / .55) : 1 - .08 * Math.sin((k - .55) / .45 * Math.PI));
    duo(c, t, Object.assign({}, CAM_B, { cy: 580, z: 1.36, speaker: 'f', hideF: true, hideFShadow: true, bPose: dance(t, .25), bendy: { tilt: jit(t, 3, 4) * .02 },
      back: cc => { for (let i = 0; i < 5; i++) { const a = (lt * .4 + i * .2) % 1; musicNote(cc, 420 + i * 130, 760 - a * 420, .8, i % 2, Math.sin(lt * 2 + i) * .3, ga(0, .8 * (1 - a))); } },
      front: cc => { // film-strip bars slam down, an ink main runs overhead
        for (let i = 0; i < 5; i++) { const x = 420 + i * 136; const y1 = lerp(-240, 1000, clamp(fall - i * .0)); if (fall > 0) filmStrip(cc, x, -260, x, y1, 42, lt * 30 + i * 13, null, { base: g(.05), frame: g(.5), hole: g(.75) }); }
        cc.fillStyle = g(.1); cc.fillRect(200, 196, 1100, 54); cc.fillStyle = g(.3); cc.fillRect(200, 204, 1100, 10); for (let i = 0; i < 5; i++) { cc.fillStyle = g(.05); cc.fillRect(300 + i * 220, 186, 30, 74); }
        drips(cc, 260, 1240, 248, .5 + .5 * ss(lt, 0, 3), t, 44, { len: 240, w: 12, n: 12, drops: true, fall: 600 }); } }));
  }, 'r2_prison');
  // "You're complaining 'bout my name? Why, that's a silly thing to do!"
  lineShot(24, (c, t, lt) => {
    looks.r2(wr(t)); const f = frameOf(t); const names = ['FELIX', 'FELIX', 'FELIX', 'FELlX', 'FELIX', 'FEL  X', 'FELIX', 'felix?', 'FELIX', '        ', 'FELIX', 'FELIX'];
    const silly = t > wt(24, 6); const nm = silly ? names[Math.floor(f / 3) % names.length] : 'FELIX';
    duo(c, t, { cx: 1270, cy: 650, z: 1.62 + lt * .04, speaker: 'f', hideB: true, lag: .4, fe: .45, felix: fGlitch(t),
      front: (cc, bo, fo) => { nameTag(cc, 1236 + (fo.lean || 0) * -200, 742 + (fo.dy || 0) * .5, .3, nm, -.08 + (silly ? jit(t, 4, 3) * .03 : 0)); } });
  }, 'r2_name');
  // "There was someone drawing Felix long before they doodled you!"
  lineShot(25, (c, t, lt) => {
    looks.r2(wr(t)); paper(c, t, .7);
    const card = (x, y, s, rot, year, sub, headFn, tone) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = ga(0, .35); c.fillRect(-190, -250, 400, 520); c.fillStyle = g(tone); c.fillRect(-200, -260, 400, 520); c.strokeStyle = g(.05); c.lineWidth = 6; c.strokeRect(-200, -260, 400, 520); c.strokeRect(-178, -238, 356, 300); headFn(); txt(c, year, 0, 130, { font: 'Limelight', size: 104, fill: g(.05) }); txt(c, sub, 0, 212, { font: 'FellI', size: 34, fill: g(.15) }); c.restore(); };
    const a1 = backOut(remap(lt, .1, .45)), a2 = backOut(remap(t, wt(25, 7) - .2, wt(25, 7) + .15)), a3 = easeOut(remap(lt, 3.2, 4.0));
    if (a3 > 0) card(lerp(120, 470, a3), 520, .82, -.1, '? ? ? ?', 'no record', () => { c.fillStyle = '#000'; c.fillRect(-178, -238, 356, 300); c.strokeStyle = g(.4); c.lineWidth = 4; for (let i = 0; i < 30; i++) { c.beginPath(); const x = -170 + hash(i) * 340, y = -230 + hash(i * 3) * 280; c.moveTo(x, y); c.lineTo(x + 40, y + 90 * (hash(i * 5) - .3)); c.stroke(); } eyeBall(c, -40, -90, 26, { pupil: .2, alpha: a3 }); eyeBall(c, 50, -96, 26, { pupil: .2, alpha: a3 }); }, .3);
    if (a1 > 0) card(820, lerp(1300, 500, a1), 1.04, -.03, '1919', 'the original', () => felixHeadAt(c, 0, -90, .5, fGlitch(t, lt > 3.3)), .86);
    if (a2 > 0) card(1340, lerp(1400, 600, a2), .8, .07, '1929', 'a doodle', () => { c.save(); c.translate(0, -84); c.scale(.56, .56); c.drawImage(PUP.bendy.head, -223, -200); c.restore(); }, .92);
    if (a2 > 0) { c.strokeStyle = g(.05); c.lineWidth = 7; c.beginPath(); c.moveTo(1040, 230); c.quadraticCurveTo(1200, 150, 1330, 250); c.stroke(); c.beginPath(); c.moveTo(1040, 230); c.lineTo(1080, 198); c.moveTo(1040, 230); c.lineTo(1086, 246); c.stroke(); scrawl(c, 'long before', 1190, 150, 50, .03, g(.05), t); }
  }, 'r2_years');
  // "See, a name can be a hat, and a hat can be a trick," / "Tip it nicely to the audience and make the costume stick!"
  shot(ls(26), ls(28), (c, t, lt) => {
    looks.r2(wr(t)); const two = t >= ls(27); const l2 = t - ls(27);
    const on = backOut(remap(t, wt(26, 5) - .12, wt(26, 5) + .15)); const tip = two ? bump(l2, .15, 1.45, .25) : 0; const slam = two ? remap(l2, 1.45, 1.6) : 0;
    const voidOn = two && l2 > .5 && l2 < 1.3;
    duo(c, t, { cx: 1300, cy: 560, z: 1.7, speaker: 'f', hideB: true, lag: .4, fe: .3, felix: Object.assign({ squash: slam > 0 ? .1 * Math.exp(-(l2 - 1.6) * 10) : 0 }, two ? {} : fGlitch(t)),
      front: (cc, bo, fo) => {
        const hx = 1322 - (fo.lean || 0) * 420, hy = 470 + (fo.dy || 0) * .5;
        if (voidOn) { cc.fillStyle = '#000'; ell(cc, hx, hy + 8, 92, 30, .1); cc.fill(); for (let i = 0; i < 4; i++) { const bl = hash2(Math.floor(frameOf(t) / 3), i) > .25 ? 1 : .1; cc.fillStyle = g(.97); ell(cc, hx - 54 + i * 36, hy + 6 + (i % 2) * 5, 8, 9 * bl); cc.fill(); cc.fillStyle = '#000'; ell(cc, hx - 54 + i * 36, hy + 7 + (i % 2) * 5, 2.5, 3 * bl); cc.fill(); } }
        if (on > 0) topHat(cc, hx + tip * 120, hy + 14 - tip * 110 + (1 - on) * -500, .52, .14 + tip * .8, { label: 'FELIX' });
        if (two && l2 > 1.6) { cc.strokeStyle = g(.9); cc.lineWidth = 4; for (let i = 0; i < 7; i++) { const x = 1196 + i * 26, y = 724 - Math.sin(i / 6 * Math.PI) * 10; cc.beginPath(); cc.moveTo(x - 6, y - 12); cc.lineTo(x + 6, y + 12); cc.stroke(); } }
      } });
  }, 'r2_hat');
  // "Why be stuck with just one face when I've a dozen I can choose?"
  lineShot(28, (c, t, lt) => {
    looks.r2(wr(t)); c.fillStyle = g(.1); c.fillRect(0, 0, W, H); const f = frameOf(t);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) {
      const i = r * 4 + q, x = 470 + q * 327, y = 168 + r * 256; const step = Math.floor((lt - i * .04) * 5.2); const v = Math.floor(hash2(i, step) * 7); const fl = clamp(((lt - i * .04) * 5.2 % 1) * 4);
      c.save(); c.translate(x, y); c.fillStyle = g(.86); rrect(c, -140, -112, 280, 224, 18); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 6; c.stroke(); rrect(c, -140, -112, 280, 224, 18); c.clip(); c.scale(Math.max(.05, fl), 1);
      if (i === 6 && lt > 1.4 && (f % 9 < 3)) { c.drawImage(PUP.catFace, -140, -140, 280, 280); }
      else if (v === 5) { c.save(); c.scale(.56, .56); c.drawImage(PUP.bendy.head, -223, -200); c.restore(); }
      else felixHeadAt(c, 0, 10, .44, [{}, { eyes: 'stare' }, { teeth: 1 }, { eyes: 'stare', teeth: 1 }, { eyes: 'hollow' }, {}, { rot: Math.PI }][v]);
      c.restore();
    }
  }, 'r2_faces');
  // "Such a shame those little horns are something you can never lose!"
  lineShot(29, (c, t, lt) => {
    looks.r2(wr(t));
    duo(c, t, { cx: 690, cy: 440, z: 2.0 + lt * .06, speaker: 'f', hideF: true, hideFShadow: true, bPose: STILL, bendy: { tilt: jit(t, 3, 2) * .012, talk: .08 + .08 * jit(t, 5, 2), drip: bDrip(t) + .12 },
      front: cc => { for (const [sd, x, y] of [[-1, 500, 230], [1, 880, 230]]) { const a = remap(lt, .3 + (sd > 0 ? .25 : 0), .6 + (sd > 0 ? .25 : 0)); if (a > 0) { cc.strokeStyle = g(.03); cc.lineWidth = 6; cc.lineCap = 'round'; cc.beginPath(); cc.moveTo(x, y); const ex = 690 + sd * 118, ey = 318; cc.quadraticCurveTo(x - sd * 20, y + 60, lerp(x, ex, a), lerp(y, ey, a)); cc.stroke(); if (a >= 1) { cc.beginPath(); cc.moveTo(ex, ey); cc.lineTo(ex + sd * 26, ey - 8); cc.moveTo(ex, ey); cc.lineTo(ex + sd * 8, ey - 28); cc.stroke(); } } }
        if (lt > .8) scrawl(cc, 'permanent', 500, 200, 40, -.1, g(.03), t); if (lt > 1.1) scrawl(cc, 'no refunds', 885, 200, 40, .08, g(.03), t, 5); } });
  }, 'r2_horns');
  // "All that fuss about your choir, all that praise for little you!"
  lineShot(30, (c, t, lt) => {
    looks.r2(wr(t)); c.save(); cam(c, 960, 560, 1.02 + lt * .03); drawStage(c, t, { spot: { x: 960, y: 420, r: 420, a: .9 }, dim: .45, rays: false });
    c.fillStyle = g(.2); c.fillRect(860, 560, 200, 250); c.fillStyle = g(.3); c.fillRect(840, 540, 240, 30); cutout(c, 960, 548, .44, {}); c.strokeStyle = g(.95); c.lineWidth = 7; ell(c, 960, 130, 60, 16); c.stroke();
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7 + r; i++) { const x = 960 + (i - (6 + r) / 2) * 190; const bw = .5 + .5 * Math.sin(t * 5.5 + i * .3); c.save(); c.translate(x, 800 + r * 140); c.rotate((x < 960 ? 1 : -1) * .05); c.scale(1, 1 - bw * .16); inkFigure(c, 0, 60, 1.05 + r * .2, { t, i: i + r * 9, face: false, fill: g(.03) }); c.restore(); }
    c.restore();
  }, 'r2_praise');
  // "Do they clap because they love you, or because you tell them to?"
  lineShot(31, (c, t, lt) => {
    looks.r2(wr(t)); c.save(); cam(c, 960, 560, 1.05); const cl = Math.exp(-beat(t * 1).since * 12);
    seats(c, t, { lum: 1.1, rows: 5, occupant: (cc, x, y, sc, r, i) => { if ((i + r) % 2 || r < 2) return; const gap = (20 + 44 * (1 - cl)) * sc; cc.strokeStyle = ga(.8, .5); cc.lineWidth = 2; cc.beginPath(); cc.moveTo(x - gap, y); cc.lineTo(x - gap * .3, -50); cc.moveTo(x + gap, y); cc.lineTo(x + gap * .3, -50); cc.stroke();
      for (const sd of [-1, 1]) { cc.save(); cc.translate(x + sd * gap, y - 20 * sc); cc.rotate(sd * .35); cc.scale(sc * 1.25, sc * 1.25); cc.fillStyle = g(.96); cc.strokeStyle = '#000'; cc.lineWidth = 4; blobPath(cc, 0, 0, 36, 2, .15, 9); cc.fill(); cc.stroke(); rrect(cc, -22, 28, 44, 20, 8); cc.fill(); cc.stroke(); cc.lineWidth = 3; for (let q = -1; q <= 1; q++) { cc.beginPath(); cc.moveTo(q * 11, -16); cc.lineTo(q * 11, 8); cc.stroke(); } cc.restore(); } } });
    applauseSign(c, 960, 300, .62, Math.floor(lt * 4.4) % 2 === 0); c.restore();
  }, 'r2_clap');
  // "Such a happy little family in your lovely little home,"
  lineShot(32, (c, t, lt) => {
    looks.r2(wr(t)); c.fillStyle = g(.55); c.fillRect(0, 0, W, H); c.strokeStyle = ga(0, .18); c.lineWidth = 3; for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(i * 110, 0); c.lineTo(i * 110, H); c.stroke(); }
    const sw = Math.sin(lt * 2.2) * .02 * Math.max(0, 1.5 - lt);
    pictureFrame(c, 960, 500, 860, 560, -.05 + sw, cc => { cc.fillStyle = g(.7); cc.fillRect(-430, -280, 860, 560); cutout(cc, -230, 270, .5, {}); cutout(cc, 240, 270, .44, { rot: .06 }); drawBendy(cc, { x: 0, y: 300, s: .62, t, drip: bDrip(t) + .2 }); inkFigure(cc, -360, 330, .8, { t, i: 3, mouth: .2 }); inkFigure(cc, 370, 330, .7, { t, i: 5, mouth: .2 });
      cc.strokeStyle = g(.97); cc.lineWidth = 3; cracks(cc, 150, -120, 380, 8, ss(lt, .5, 1.6), { color: g(.97), w: 3, n: 5 }); });
    c.fillStyle = g(.9); rrect(c, 760, 850, 400, 70, 8); c.fill(); c.strokeStyle = g(.05); c.lineWidth = 5; c.stroke(); txt(c, 'HOME  SWEET  HOME', 960, 888, { font: 'Limelight', size: 34, fill: g(.05) });
    drips(c, 240, 1680, -4, .5 + lt * .12, t, 9, { len: 330, w: 16, n: 13 });
  }, 'r2_family');
  // "Yet whenever someone sees you, they would rather be alone!"
  lineShot(33, (c, t, lt) => {
    looks.r2(wr(t)); const k = ss(lt, 0, 2.0);
    duo(c, t, { cx: 900, cy: 600, z: lerp(1.0, .86, k), speaker: 'f', hideF: true, hideFShadow: true, door: true, spotX: BX, spotR: lerp(560, 300, k), dim: .5 + k * .3, bPose: STILL, bendy: { drip: bDrip(t) + .15, tilt: jit(t, 2, 3) * .01 },
      mid: cc => { for (let i = 0; i < 9; i++) { const a = remap(lt, .2 + i * .14, .3 + i * .14); if (a > 0) { cc.fillStyle = ga(0, .7); ell(cc, 900 + i * 95, 1000 + (i % 2) * 40 - i * 4, 30, 13, -.2); cc.fill(); ell(cc, 928 + i * 95, 992 + (i % 2) * 40 - i * 4, 11, 9); cc.fill(); } } } });
    FX.vig = .9;
  }, 'r2_alone');
  // "Let's play hide-and-seek, but kitty gets to choose the place!"
  lineShot(34, (c, t, lt) => {
    looks.r2(wr(t)); const go = easeInOut(remap(lt, 1.2, 3.6)); const walk = Math.abs(Math.sin(lt * 6.2)) * (go > 0 && go < 1 ? 1 : 0);
    duo(c, t, { speaker: 'f', dim: .2 + go * .35, spotA: 1 - go * .4, felix: Object.assign({ x: FXP + go * 560, dy: -walk * 20, flip: go < .05 }, fGlitch(t)), fPose: go > 0 ? STILL : undefined, shadowX: FXP, lag: .5, creep: go * .5, shadowEyes: go > .45, bendy: { drip: bDrip(t), tilt: jit(t, 2, 3) * .012 }, bPose: STILL });
  }, 'r2_hide');
  // "You can look behind the curtain while I borrow someone's face!"
  lineShot(35, (c, t, lt) => {
    looks.r2(wr(t)); const op = lerp(.5, 1.12, easeInOut(remap(lt, .5, 1.9))); const face = wt(35, 9);
    duo(c, t, { cx: 1380, cy: 600, z: 1.55 + lt * .03, speaker: 'f', hideB: true, noShadow: true, door: false, open: op, dim: .35, spotX: 1440, spotR: 420,
      fPose: { dy: 0, squash: 0, lean: 0, tilt: Math.sin(lt * 1.1) * .16 + (t > face ? .25 : 0), headLift: 0 },
      felix: { x: 1450, talk: 0, customHead: cc => { cc.save(); cc.scale(-1.22, 1.22); cc.drawImage(PUP.bendy.head, -223, -370); if (t > face) { cc.fillStyle = '#fff'; ell(cc, -77, -393 + 250, 30, 40); cc.fill(); ell(cc, 77, -393 + 250, 30, 40); cc.fill(); cc.fillStyle = '#000'; ell(cc, -77, -393 + 256, 6, 6); cc.fill(); ell(cc, 77, -393 + 256, 6, 6); cc.fill(); } cc.restore(); } } });
    FX.vig = .8; if (t > face && t < face + .12) { FX.invert = .8; FX.shx = 8; }
  }, 'r2_borrow');
  // "If you hear the little footsteps, don't be silly, don't look back!"
  lineShot(36, (c, t, lt) => {
    looks.r2(wr(t)); const step = Math.min(4, Math.floor(lt / .98)); const far = [[1560, 770, .2], [1450, 820, .3], [1320, 890, .43], [1180, 990, .6], [1060, 1130, .86]][step];
    c.save(); cam(c, 960, 540, 1.02); drawStage(c, t, { spot: { x: 560, y: 600, r: 520, a: .55 }, dim: .62, rays: false });
    c.fillStyle = '#000'; c.fillRect(1380, 250, 330, 560);        // open dark doorway at the back
    drawCat(c, { x: far[0], y: far[1], s: far[2], t: step * 3.3, flat: true, sway: 0, fill: g(.015) }); const hs = far[2];
    for (const sd of [-1, 1]) { c.fillStyle = g(.97); ell(c, far[0] + sd * 45 * hs, far[1] - 883 * hs, 13 * hs + 2, 13 * hs + 2); c.fill(); }
    drawBendy(c, { x: 610, y: 1260, s: 1.18, t, drip: bDrip(t), tilt: jit(t, 2, 2) * .014 + (step >= 3 ? .05 : 0), talk: .06 + .06 * jit(t, 4, 2), eyes: step === 4 && frameOf(t) % 5 < 2 ? 'hollow' : null });
    c.restore(); FX.vig = .9; FX.zoom = 1 + .03 * Math.exp(-(lt - step * .98) * 9);
  }, 'r2_footsteps');
  // "It's just someone from the audience who's fallen through a crack!"
  lineShot(37, (c, t, lt) => {
    looks.r2(wr(t)); const k = easeOut(remap(lt, .3, 2.6)); const fall = easeIn(remap(t, wt(37, 7) - .1, wt(37, 7) + 1.0));
    c.save(); cam(c, 960, 560, 1.05 + lt * .02); seats(c, t, { lum: .95, rows: 5 });
    // the tear in the picture
    const zig = i => 1010 + 70 * (hash(i * 3.7) - .5) + Math.sin(i) * 30; c.fillStyle = '#000'; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(zig(i) - k * (30 + 90 * Math.sin(i / 12 * Math.PI)), i * 95 - 20); for (let i = 12; i >= 0; i--) c.lineTo(zig(i) + k * (30 + 110 * Math.sin(i / 12 * Math.PI)), i * 95 - 20); c.closePath(); c.fill();
    c.strokeStyle = g(.9); c.lineWidth = 3; c.stroke();
    if (fall < 1) { c.save(); c.translate(lerp(840, 1010, clamp(fall * 3)), lerp(700, 1300, fall)); c.rotate(fall * 2.4); c.scale(1 - fall * .5, 1 - fall * .5); c.fillStyle = g(.02); ell(c, 0, -150, 44, 50); c.fill(); c.beginPath(); c.moveTo(-70, 0); c.lineTo(-50, -100); c.lineTo(50, -100); c.lineTo(70, 0); c.closePath(); c.fill(); c.lineWidth = 16; c.strokeStyle = g(.02); c.lineCap = 'round'; c.beginPath(); c.moveTo(-50, -90); c.lineTo(-110, -170 - fall * 60); c.moveTo(50, -90); c.lineTo(110, -170 - fall * 60); c.stroke(); c.restore(); }
    if (k > .7) for (const sd of [-1, 1]) eyeBall(c, 1016 + sd * 34, 560, 20, { pupil: .2, ly: .5, alpha: remap(k, .7, 1), rim: false });
    c.restore();
  }, 'r2_crack');
  // "Funny thing about a picture: it can outlive every pen,"
  lineShot(38, (c, t, lt) => {
    looks.r2(wr(t)); c.fillStyle = g(.16); c.fillRect(0, 0, W, H);
    filmStrip(c, 100, 360, 1820, 300, 330, lt * 120, (cc, i) => { cc.save(); cc.scale(1 / 138, 1 / 112); felixHeadAt(cc, 0, 6, .32, ((i % 5) + 5) % 5 === 2 ? { eyes: 'stare', teeth: 1 } : {}); cc.restore(); }, { frame: g(.85) });
    c.save(); c.translate(900, 800); c.rotate(-1.42); propPen(c, 0, 330, 1.6, 0); c.restore();
    c.strokeStyle = ga(1, .4); c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(700, 1010); c.lineTo(760 + i * 60, 760 + Math.sin(i) * 26); c.stroke(); } for (let r = 1; r < 5; r++) { c.beginPath(); for (let i = 0; i < 9; i++) { const x = lerp(700, 760 + i * 60, r / 5), y = lerp(1010, 760 + Math.sin(i) * 26, r / 5) + 8; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.save(); c.translate(1330, 800); c.rotate(.1); c.fillStyle = g(.86); rrect(c, -150, -40, 300, 80, 8); c.fill(); txt(c, 'out of ink since 19—', 0, 2, { font: 'Scrawl', size: 34, fill: g(.05) }); c.restore();
  }, 'r2_pen');
  // "Someone watches an old cartoon and the door is wide again!"
  lineShot(39, (c, t, lt) => {
    looks.r2(wr(t)); c.fillStyle = g(.03); c.fillRect(0, 0, W, H); const d = ss(t, wt(39, 6) - .1, wt(39, 6) + .5);
    c.save(); cam(c, 960, 560, 1.04 + lt * .05); const fl = .85 + .15 * jit(t, 3, 1);
    c.save(); c.globalAlpha = .5 * fl; const gr = c.createRadialGradient(870, 480, 30, 870, 480, 900); gr.addColorStop(0, ga(1, .9)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.restore();
    tvSet(c, 960, 800, 1.05, t, cc => { cc.fillStyle = g(.78 * fl); cc.fillRect(-300, -260, 600, 520); felixHeadAt(cc, 0, 20, .52, { eyes: d > .2 ? 'stare' : null, teeth: d > .6 ? 1 : 0, rot: Math.sin(lt * 3) * .08 * (1 - d) }); if (d > 0) { cc.fillStyle = g(1); cc.globalAlpha = d; cc.fillRect(-60 * d - 6, -200, 120 * d + 12, 400); cc.globalAlpha = 1; drawCat(cc, { x: 0, y: 190, s: .36, t, flat: true, sway: 0, fill: '#000' }); } });
    if (d > .3) { clawHand(c, 890, 560, .9 * remap(d, .3, 1), .45, { fill: '#000', n: 4, t, arm: 0, curl: .1, long: 1.2 }); }
    // the little viewer
    c.fillStyle = g(.015); ell(c, 1300, 880, 120, 130); c.fill(); c.beginPath(); c.moveTo(1080, 1200); c.bezierCurveTo(1100, 990, 1500, 990, 1520, 1200); c.fill();
    c.restore(); FX.vhs = .25;
  }, 'r2_tv');
  // "You're a picture brought to life, I'm a picture looking in—"
  lineShot(40, (c, t, lt) => {
    looks.r2(wr(t)); c.fillStyle = g(.04); c.fillRect(0, 0, W, H); const k = easeOut(remap(lt, 0, .5));
    felixHeadAt(c, 960, 560 + (1 - k) * 60, lerp(1.5, 2.05, easeOut(remap(lt, 0, 2.3))), { eyes: 'stare', flip: true, lookX: Math.sin(lt * .9) * .25, lookY: .2, pupil: 6, teeth: t > wt(40, 6) ? 1 : 0, rot: -.04 });
    for (const sd of [-1, 1]) { c.save(); c.translate(960 + sd * 600, 760 + (1 - k) * 200); c.rotate(sd * .35 - Math.PI / 2); c.globalAlpha = .9; clawHand(c, 0, 0, 1.25, 0, { fill: g(.96), lines: ga(0, .5), n: 4, t: 0, flip: sd < 0, curl: 0 }); c.restore(); }
    c.save(); c.globalAlpha = .1; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(500, 0); c.lineTo(760, 0); c.lineTo(360, H); c.lineTo(100, H); c.closePath(); c.fill(); c.beginPath(); c.moveTo(1200, 0); c.lineTo(1290, 0); c.lineTo(890, H); c.lineTo(800, H); c.closePath(); c.fill(); c.restore();
    c.save(); c.globalAlpha = .14 * (.6 + .4 * Math.sin(lt * 3)); c.fillStyle = '#fff'; ell(c, 960, 800, 210, 120); c.fill(); c.restore();
    FX.barrel = .12; FX.vig = .85;
  }, 'r2_glass');
  // "Oh, dear! Did I say something that disturbed your little grin?"
  lineShot(41, (c, t, lt) => {
    looks.r2(wr(t)); const f = frameOf(t);
    duo(c, t, { cx: 700, cy: 470, z: 2.0 + lt * .08, speaker: 'f', hideF: true, creep: 1, shadowX: 900 - lt * 40, dim: .3, bPose: STILL, door: false,
      bendy: { drip: bDrip(t) + .1, tilt: jit(t, 2, 1) * .02, talk: .12 + .12 * jit(t, 4, 1), eyes: f % 17 < 2 ? 'hollow' : null, headPop: jit(t, 9, 1) * .008 } });
    FX.shx = jit(t, 5, 1) * 2; FX.vig = .85;
  }, 'r2_grin');
  // "Don't mind all that scratching in my lovely bag of tricks..."
  lineShot(42, (c, t, lt) => {
    looks.r2(wr(t)); const k = remap(lt, 0, 4.3);
    c.save(); cam(c, 960, 640, 1.1 + k * .28); drawStage(c, t, { spot: { x: 960, y: 620, r: 430, a: .8 }, dim: .55, rays: false });
    c.fillStyle = ga(0, .5); ell(c, 960, 990, 330, 40); c.fill();
    const op = ss(lt, 2.4, 3.6);
    if (op > 0) { c.save(); c.translate(960, 600); clawHand(c, -40, 10 - op * 60, .55, -1.75, { fill: g(.02), n: 4, t, long: 1.3, curl: .25 - op * .2 }); eyeBall(c, 70, -4 + (1 - op) * 30, 20, { pupil: .2, lx: -.4, ly: .3, alpha: op }); c.restore(); }
    bagOfTricks(c, 960, 990, 1.05, t, .4 + k, { scratch: k * 1.3 });
    c.restore(); FX.vig = .9; FX.shx = jit(t, 3, 1) * 2 * k;
  }, 'r2_bag');
  // "Just keep counting, little devil."
  lineShot(43, (c, t, lt) => {
    looks.r2(1); duo(c, t, { cx: 1300, cy: 590, z: 1.8 + lt * .12, speaker: 'f', hideB: true, noShadow: true, door: false, dim: .45, spotR: 420, fPose: STILL, felix: { talk: 0, eyes: 'stare', teeth: 1, pupil: 6 } });
    FX.weave = 0; FX.flicker = 0; FX.vig = .95; FX.scratch = 0; FX.dust = 0;
  }, 'r2_counting');
  // "Four... and five..."  /  "And six."
  shot(ls(44), 146.35, (c, t, lt) => {
    looks.r2(1); const t4 = 142.86, t5 = 143.98, t6 = 145.92; const f = frameOf(t);
    if (t < t5) {   // Bendy, coming apart
      duo(c, t, { cx: 700, cy: 480, z: 1.9, hideF: true, noShadow: true, door: false, dim: .5, bPose: STILL, bendy: { drip: .95, tilt: jit(t, 2, 1) * .04, talk: .2 + .2 * jit(t, 4, 1), eyes: f % 6 < 2 ? 'hollow' : null, melt: .05 } });
      if (t > t4) txt(c, '4', 1320, 430, { font: 'Scrawl', size: 520, fill: g(.97), stroke: '#000', lw: 26, rot: .1 + jit(t, 1, 2) * .02 });
      FX.shx = jit(t, 5, 1) * 4; FX.shy = jit(t, 6, 1) * 3;
    } else if (t < t6) {   // the eye
      c.fillStyle = g(.9); c.fillRect(0, 0, W, H); felixHeadAt(c, 880, 680, 3.1, { eyes: 'stare', flip: true, pupil: 5, lookX: .2, lookY: .2 });
      txt(c, '5', 1400, 470, { font: 'Scrawl', size: 520, fill: g(.97), stroke: '#000', lw: 26, rot: -.06 });
      FX.zoom = 1 + .1 * Math.exp(-(t - t5) * 6); FX.weave = 0;
    } else {              // lights out. the smile stays.
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const a = clamp((t - t6) * 20);
      for (const [x, y, r] of [[880, 440, 32], [1045, 428, 32]]) eyeBall(c, x, y, r, { pupil: .17, alpha: a, rim: false });
      grin(c, 962, 600, 430, 96, { n: 15, curve: .62, style: 'human', seed: 6, stain: true, alpha: a });
      txt(c, '6', 1450, 300, { font: 'Scrawl', size: 300, fill: g(.9), alpha: .8 * a, rot: .08 }); FX.weave = 0; FX.flicker = 0;
      FX.zoom = 1 + .06 * Math.exp(-(t - t6) * 8);
    }
    FX.vig = .9;
  }, 'r2_456');
  // the laugh track keeps going. he doesn't.
  shot(146.35, 147.42, (c, t, lt) => {
    looks.r2(1); const on = Math.floor(lt * 6) % 2 === 0;
    duo(c, t, { speaker: 'f', dim: .4, fPose: STILL, lag: 0, creep: .15, felix: { talk: 0, eyes: 'stare', teeth: 1, pupil: 6 }, bPose: STILL, bendy: { drip: 1, melt: .08 + lt * .1, tilt: jit(t, 2, 1) * .06, talk: .25 + .25 * jit(t, 4, 1), eyes: frameOf(t) % 4 < 2 ? 'hollow' : null },
      back: cc => applauseSign(cc, 960, 330, .5, on, 'LAUGHTER') });
    FX.weave = 0; FX.flicker = .02; FX.vig = .8;
  }, 'r2_laughter');
}
