'use strict';
/* Props & set pieces. Grey-scale vector art; (x,y) is usually the bottom-centre of the prop. */
function initProps() {
  // brightened Ink Demon (the render is very dark) + cached face crop of the cat photo
  const d = IMG.demon, b = mk(d.width, d.height), x = b.getContext('2d'); x.filter = 'brightness(1.9) contrast(1.15) saturate(1.2)'; x.drawImage(d, 0, 0); PUP.demon.img = b; PUP.demon.sil = {};
  const cf = mk(300, 300), y = cf.getContext('2d'); y.filter = 'contrast(1.5) brightness(1.25)'; y.drawImage(IMG.cat, 165, 50, 160, 160, 0, 0, 300, 300); PUP.catFace = cf;
}
function strokeProg(c, path, len, prog, lw, col) { c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([len, len]); c.lineDashOffset = len * (1 - clamp(prog)); c.stroke(path); c.restore(); }

function propDoor(c, x, y, w, h, open, o = {}) {
  c.save(); c.translate(x, y);
  c.fillStyle = g(.2); c.fillRect(-w / 2 - 16, -h - 16, w + 32, h + 16);
  c.fillStyle = o.inside || '#000'; c.fillRect(-w / 2, -h, w, h);
  if (o.insideFn) { c.save(); c.beginPath(); c.rect(-w / 2, -h, w, h); c.clip(); o.insideFn(c); c.restore(); }
  const pw = w * (1 - open * .82); const sk = open * 26;
  c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(-w / 2 + pw, -h - sk); c.lineTo(-w / 2 + pw, sk * .4); c.lineTo(-w / 2, 0); c.closePath(); c.fillStyle = g(.52); c.fill(); c.strokeStyle = g(.08); c.lineWidth = 5; c.stroke();
  c.strokeStyle = g(.3); c.lineWidth = 4; for (const [a, b] of [[.08, .46], [.54, .92]]) { c.strokeRect(-w / 2 + pw * .14, -h * (1 - a), pw * .72, -h * (b - a) + h * 0 - h * 0); }
  c.fillStyle = g(.9); ell(c, -w / 2 + pw * .86, -h * .48, 9, 9); c.fill(); c.stroke();
  if (o.label) txt(c, o.label, 0, -h - 44, { font: 'Limelight', size: 30, fill: g(.1) });
  c.restore();
}
function propEraser(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineWidth = 6; c.strokeStyle = g(.05); c.fillStyle = g(.82); rrect(c, -90, -36, 180, 72, 14); c.fill(); c.stroke(); c.fillStyle = g(.45); rrect(c, -90, -36, 78, 72, 14); c.fill(); c.stroke(); c.restore(); }
function propPen(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.strokeStyle = g(.04); c.lineWidth = 5; c.fillStyle = g(.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(-14, -52); c.lineTo(14, -52); c.closePath(); c.fill(); c.fillStyle = g(.7); c.beginPath(); c.moveTo(-14, -52); c.lineTo(-18, -94); c.lineTo(18, -94); c.lineTo(14, -52); c.closePath(); c.fill(); c.stroke(); c.fillStyle = g(.32); rrect(c, -15, -420, 30, 328, 12); c.fill(); c.stroke(); c.restore(); }
// a deliberately awful doodle of a cat, inked stroke by stroke
let DOODLE = null;
function doodleCat(c, x, y, s, prog, col = '#000') {
  if (!DOODLE) { const p = new Path2D(); p.moveTo(-90, 0); p.bezierCurveTo(-130, -120, 130, -130, 92, 4); p.bezierCurveTo(60, 80, -70, 86, -90, 0); p.moveTo(-84, -60); p.lineTo(-112, -150); p.lineTo(-40, -98); p.moveTo(44, -98); p.lineTo(108, -152); p.lineTo(88, -56); p.moveTo(-46, -30); p.arc(-52, -30, 6, 0, TAU); p.moveTo(44, -40); p.arc(36, -40, 9, 0, TAU); p.moveTo(-40, 24); p.quadraticCurveTo(0, 60, 50, 14); p.moveTo(-10, 80); p.bezierCurveTo(-40, 150, 60, 190, 30, 250); p.moveTo(-14, 120); p.lineTo(-90, 150); p.moveTo(10, 130); p.lineTo(96, 120); p.moveTo(20, 250); p.lineTo(-30, 320); p.moveTo(34, 250); p.lineTo(70, 320); p.moveTo(30, 240); p.bezierCurveTo(120, 240, 150, 180, 130, 130); DOODLE = p; }
  c.save(); c.translate(x, y); c.scale(s, s); strokeProg(c, DOODLE, 2600, prog, 9, col); c.restore();
}
function propPencil(c, x, y, s, t, i) {
  const b = beat(t + i * .07); const hop = Math.sin(Math.PI * b.ph); const par = ((b.i + i) % 2) ? -1 : 1;
  c.save(); c.translate(x, y - hop * 34 * s); c.rotate(par * hop * .16); c.scale(s, s); c.lineWidth = 6; c.strokeStyle = g(.05); c.lineCap = 'round';
  c.beginPath(); c.moveTo(-14, 0); c.lineTo(-22 - par * hop * 16, 46); c.moveTo(14, 0); c.lineTo(22 + par * hop * 16, 46); c.stroke();     // little legs
  c.fillStyle = g(.78); rrect(c, -26, -250, 52, 250, 6); c.fill(); c.stroke(); c.fillStyle = g(.55); c.fillRect(-9, -250, 18, 250);
  c.fillStyle = g(.9); c.beginPath(); c.moveTo(-26, -250); c.lineTo(0, -320); c.lineTo(26, -250); c.closePath(); c.fill(); c.stroke(); c.fillStyle = g(.05); c.beginPath(); c.moveTo(-9, -296); c.lineTo(0, -320); c.lineTo(9, -296); c.closePath(); c.fill();
  c.fillStyle = g(.35); rrect(c, -27, -26, 54, 26, 6); c.fill(); c.stroke();
  c.fillStyle = g(.05); ell(c, -9, -170, 6, 10); c.fill(); ell(c, 9, -170, 6, 10); c.fill(); c.lineWidth = 5; c.beginPath(); c.arc(0, -140, 13, .15, Math.PI - .15); c.stroke();
  c.restore();
}
function musicNote(c, x, y, s, kind = 0, rot = 0, col = '#000') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; ell(c, 0, 0, 20, 15, -.4); c.fill(); c.beginPath(); c.moveTo(17, -4); c.lineTo(17, -86); c.stroke(); if (kind === 1) { ell(c, 60, -14, 20, 15, -.4); c.fill(); c.beginPath(); c.moveTo(77, -18); c.lineTo(77, -100); c.stroke(); c.lineWidth = 14; c.beginPath(); c.moveTo(17, -84); c.lineTo(77, -98); c.stroke(); } else { c.beginPath(); c.moveTo(17, -86); c.quadraticCurveTo(52, -72, 44, -38); c.stroke(); } c.restore(); }
function staves(c, x0, x1, y, t, amp = 20, col = 'rgba(0,0,0,.7)', gap = 18) { c.save(); c.strokeStyle = col; c.lineWidth = 3.5; for (let k = 0; k < 5; k++) { c.beginPath(); for (let x = x0; x <= x1; x += 24) { const yy = y + k * gap + Math.sin(x * .006 + t * 2) * amp + Math.sin(x * .013 - t * 1.3) * amp * .4; x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); } c.restore(); }
const staveY = (x, y, t, amp = 20) => y + Math.sin(x * .006 + t * 2) * amp + Math.sin(x * .013 - t * 1.3) * amp * .4;

// ink-people: head + shoulders, hollow eyes, singing mouths
function inkFigure(c, x, y, s, o = {}) {
  const t = o.t || 0, i = o.i || 0; c.save(); c.translate(x, y + Math.sin(t * 2 + i) * 3 * s); c.scale(s, s); c.fillStyle = o.fill || '#050505';
  c.beginPath(); c.moveTo(-95, 0); c.bezierCurveTo(-95, -120, -50, -150, -34, -160); c.lineTo(34, -160); c.bezierCurveTo(50, -150, 95, -120, 95, 0); c.closePath(); c.fill();
  blobPath(c, 0, -215, 72, i * 3 + 1, .1, 12, t * 2 + i); c.fill();
  drips(c, -60, 60, -175, .5 + .5 * hash(i), t, i + 20, { len: 70, w: 9, n: 4, color: o.fill || '#050505' });
  if (o.face !== false) { const e = o.eye == null ? 1 : o.eye; c.fillStyle = o.eyeCol || g(.95); const lx = (o.lookX || 0) * 6; ell(c, -26 + lx, -228, 13 * e, 16 * e); c.fill(); ell(c, 26 + lx, -228, 13 * e, 16 * e); c.fill(); const m = o.mouth == null ? .5 : o.mouth; c.fillStyle = o.mouthCol || g(.95); ell(c, 0, -188, 14 + m * 6, 4 + m * 24); c.fill(); }
  c.restore();
}
function choir(c, t, o = {}) {
  const rows = o.rows || 3, per = o.per || 7, sing = o.sing == null ? 1 : o.sing;
  for (let r = rows - 1; r >= 0; r--) for (let i = 0; i < per + (r % 2); i++) {
    const x = 960 + (i - (per - 1 + (r % 2)) / 2) * (190 + r * 8) * (o.sp || 1); const y = (o.y || 900) - r * 120 + 60; const k = r * 10 + i;
    const m = clamp(sing * (.35 + .65 * Math.abs(Math.sin(t * 5.2 + k * .9))) * (o.vocal == null ? 1 : o.vocal));
    inkFigure(c, x, y, (o.s || 1) * (1 - r * .1), { t, i: k, mouth: m, lookX: o.lookX || 0, eye: o.eye, fill: g(.02 + r * .05) });
  }
}
function miracleStation(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; c.strokeStyle = g(.05);
  c.fillStyle = g(.42); c.fillRect(-170, -560, 340, 560); c.strokeRect(-170, -560, 340, 560);
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 48, -560); c.lineTo(i * 48, 0); c.strokeStyle = ga(0, .3); c.lineWidth = 3; c.stroke(); }
  c.strokeStyle = g(.05); c.lineWidth = 7; c.fillStyle = g(.3); c.beginPath(); c.moveTo(-200, -560); c.lineTo(0, -660); c.lineTo(200, -560); c.closePath(); c.fill(); c.stroke();
  const op = o.open || 0; c.fillStyle = '#000'; c.fillRect(-120, -470, 240, 470);                           // doorway
  if (o.insideFn) { c.save(); c.beginPath(); c.rect(-120, -470, 240, 470); c.clip(); o.insideFn(c); c.restore(); }
  c.fillStyle = g(.5); const dw = 240 * (1 - op * .7); c.fillRect(-120, -470, dw, 470); c.strokeRect(-120, -470, dw, 470);
  c.fillStyle = '#000'; rrect(c, -120 + dw * .2, -400, dw * .6, 60, 8); c.fill();                           // peeping slot
  if (o.slotFn) { c.save(); c.translate(-120 + dw * .5, -370); o.slotFn(c); c.restore(); }
  c.fillStyle = g(.86); rrect(c, -150, -545, 300, 58, 8); c.fill(); c.stroke(); txt(c, 'LITTLE MIRACLE STATION', 0, -515, { font: 'Limelight', size: 21, fill: g(.05) });
  c.strokeStyle = g(.9); c.lineWidth = 6; ell(c, 0, -690, 46, 13); c.stroke();                               // halo
  c.restore();
}
function bigNum(c, s, x, y, size, o = {}) { txt(c, s, x, y, Object.assign({ font: 'Limelight', size, fill: g(.95), stroke: '#000', lw: size * .09 }, o)); }
function applauseSign(c, x, y, s, on, word = 'APPLAUSE') {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 8; c.strokeStyle = g(.02); c.fillStyle = on ? g(.97) : g(.3); rrect(c, -300, -80, 600, 160, 22); c.fill(); c.stroke();
  for (let i = 0; i < 18; i++) { const u = i / 18; const px = u < .5 ? -280 + u * 2 * 560 : 280 - (u - .5) * 2 * 560, py = u < .5 ? -62 : 62; c.fillStyle = on ? g(1) : g(.45); ell(c, px + 15, py, 9, 9); c.fill(); }
  txt(c, word, 0, 6, { font: 'Limelight', size: 92, fill: on ? g(.03) : g(.14) }); c.strokeStyle = g(.02); c.lineWidth = 5; c.beginPath(); c.moveTo(-200, -80); c.lineTo(-200, -400); c.moveTo(200, -80); c.lineTo(200, -400); c.stroke();
  if (on) { c.globalAlpha = .25; const gr = c.createRadialGradient(0, 0, 60, 0, 0, 620); gr.addColorStop(0, ga(1, 1)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(-640, -640, 1280, 1280); }
  c.restore();
}
// the house, seen from the stage: rows of seats fading into the dark
function seats(c, t, o = {}) {
  const lum = o.lum == null ? 1 : o.lum; c.fillStyle = g(.06 * lum); c.fillRect(0, 0, W, H);
  // projector beam from the booth
  c.save(); c.globalAlpha = .5 * lum * (.85 + .15 * jit(t, 5, 1)); const bg = c.createRadialGradient(960, 150, 4, 960, 150, 1200); bg.addColorStop(0, ga(1, .9)); bg.addColorStop(.25, ga(1, .2)); bg.addColorStop(1, ga(1, 0)); c.fillStyle = bg; c.beginPath(); c.moveTo(940, 140); c.lineTo(-200, H + 300); c.lineTo(W + 200, H + 300); c.lineTo(980, 140); c.closePath(); c.fill(); c.restore();
  c.fillStyle = g(.9 * lum); c.fillRect(930, 128, 60, 26); c.fillStyle = g(.02); c.fillRect(700, 60, 520, 62);
  const rows = o.rows || 6;
  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1); const y = lerp(330, 1010, Math.pow(u, 1.25)); const sc = lerp(.34, 1.25, Math.pow(u, 1.3)); const n = Math.ceil(1500 / (150 * sc)) + 2; const tone = lerp(.1, .3, u) * lum;
    for (let i = 0; i < n; i++) { const x = 960 + (i - (n - 1) / 2) * 152 * sc; c.fillStyle = g(tone); rrect(c, x - 62 * sc, y - 150 * sc, 124 * sc, 190 * sc, 30 * sc); c.fill(); c.strokeStyle = g(.02); c.lineWidth = 4 * sc; c.stroke(); c.fillStyle = g(tone * .6); c.fillRect(x - 70 * sc, y - 10 * sc, 16 * sc, 60 * sc); c.fillRect(x + 54 * sc, y - 10 * sc, 16 * sc, 60 * sc);
      if (o.occupant) o.occupant(c, x, y - 120 * sc, sc, r, i); }
  }
}
function nameTag(c, x, y, s, name, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = g(.96); rrect(c, -150, -90, 300, 180, 18); c.fill(); c.strokeStyle = g(.03); c.lineWidth = 6; c.stroke(); c.fillStyle = g(.1); rrect(c, -150, -90, 300, 66, 18); c.fill(); txt(c, 'HELLO', 0, -66, { font: 'Londrina', size: 44, fill: g(.97) }); txt(c, 'my name is', 0, -12, { font: 'Boogaloo', size: 24, fill: g(.2) }); txt(c, name, 0, 44, { font: 'Scrawl', size: 62, fill: g(.02) }); c.restore(); }
function topHat(c, x, y, s, rot = 0, o = {}) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = g(.05); c.strokeStyle = g(.6); c.lineWidth = 4; ell(c, 0, 0, 190, 34); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-120, -4); c.lineTo(-132, -230); c.quadraticCurveTo(0, -262, 132, -230); c.lineTo(120, -4); c.quadraticCurveTo(0, 22, -120, -4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = g(.85); c.beginPath(); c.moveTo(-122, -50); c.quadraticCurveTo(0, -24, 122, -50); c.lineTo(120, -8); c.quadraticCurveTo(0, 18, -120, -8); c.closePath(); c.fill(); if (o.label) txt(c, o.label, 0, -18, { font: 'Londrina', size: 34, fill: g(.03) }); c.restore(); }
function pictureFrame(c, x, y, w, h, rot, inner) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = g(.14); c.fillRect(-w / 2 - 34, -h / 2 - 34, w + 68, h + 68); c.strokeStyle = g(.6); c.lineWidth = 5; c.strokeRect(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44); c.fillStyle = g(.8); c.fillRect(-w / 2, -h / 2, w, h); c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); inner(c); c.restore(); c.restore(); }
function bagOfTricks(c, x, y, s, t, bulge = 0, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); const b = (k) => bulge * 28 * Math.max(0, Math.sin(t * 9 + k * 2.4)) * (hash2(Math.floor(t * 6), k) > .4 ? 1 : 0);
  c.strokeStyle = g(.03); c.lineWidth = 9; c.fillStyle = g(.78);
  c.beginPath(); c.moveTo(-230, 0); c.bezierCurveTo(-290 - b(1), -120, -250 - b(2), -330, -150, -350); c.lineTo(150, -350); c.bezierCurveTo(250 + b(3), -330, 290 + b(4), -120, 230, 0); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = g(.08); for (let r = 0; r < 6; r++) for (let i = -5; i <= 5; i++) { const px = i * 70 + (r % 2) * 35, py = -30 - r * 60; c.beginPath(); c.moveTo(px, py - 22); c.lineTo(px + 22, py); c.lineTo(px, py + 22); c.lineTo(px - 22, py); c.closePath(); c.fill(); } c.restore();
  c.fillStyle = g(.2); rrect(c, -170, -392, 340, 52, 14); c.fill(); c.stroke(); c.lineWidth = 12; c.beginPath(); c.arc(0, -400, 76, Math.PI, 0); c.stroke(); c.fillStyle = g(.9); ell(c, 0, -366, 16, 16); c.fill();
  if (o.scratch) { c.strokeStyle = g(.02); c.lineWidth = 6; c.lineCap = 'round'; const n = Math.floor(o.scratch * 5); for (let k = 0; k < n; k++) { const sx = -150 + hash(k * 3.3) * 240, sy = -300 + hash(k * 5.1) * 180; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(sx + j * 17, sy); c.lineTo(sx + j * 17 + 34, sy + 96); c.stroke(); } } }
  c.restore();
}
function tvSet(c, x, y, s, t, screenFn) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = g(.16); c.strokeStyle = g(.02); c.lineWidth = 8; rrect(c, -330, -480, 660, 480, 36); c.fill(); c.stroke();
  c.fillStyle = g(.1); c.fillRect(-250, 0, 30, 70); c.fillRect(220, 0, 30, 70);
  c.strokeStyle = g(.3); c.lineWidth = 6; c.beginPath(); c.moveTo(-40, -480); c.lineTo(-170, -690); c.moveTo(40, -480); c.lineTo(150, -670); c.stroke();
  c.save(); rrect(c, -290, -440, 440, 380, 60); c.clip(); c.fillStyle = g(.72); c.fillRect(-300, -450, 470, 400); c.translate(-70, -250); screenFn(c); c.restore();
  c.strokeStyle = g(.02); c.lineWidth = 8; rrect(c, -290, -440, 440, 380, 60); c.stroke();
  c.fillStyle = g(.4); ell(c, 240, -350, 40, 40); c.fill(); c.stroke(); ell(c, 240, -230, 40, 40); c.fill(); c.stroke(); for (let i = 0; i < 5; i++) c.fillRect(196, -150 + i * 20, 88, 8);
  c.restore();
}
function filmReel(c, x, y, r, rot, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = o.fill || g(.12); c.strokeStyle = o.stroke || g(.7); c.lineWidth = r * .04; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = o.hole || '#000'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * .56, Math.sin(a) * r * .56, r * .23, 0, TAU); c.fill(); c.stroke(); } c.beginPath(); c.arc(0, 0, r * .12, 0, TAU); c.fill(); c.stroke();
  c.restore();
}
// strip of film between two points; frameFn(c, i) draws inside each frame (unit box -1..1)
function filmStrip(c, x0, y0, x1, y1, w, off, frameFn, o = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0); const fh = w * 1.0; c.save(); c.translate(x0, y0); c.rotate(ang);
  c.fillStyle = o.base || g(.07); c.fillRect(0, -w / 2, len, w); c.save(); c.beginPath(); c.rect(0, -w / 2, len, w); c.clip();
  const o0 = ((off % fh) + fh) % fh; const i0 = Math.floor(off / fh);
  for (let k = -1; k * fh < len + fh; k++) { const fx = k * fh + o0; c.fillStyle = o.frame || g(.75); rrect(c, fx + fh * .08, -w * .34, fh * .84, w * .68, w * .04); c.fill(); if (frameFn) { c.save(); c.translate(fx + fh / 2, 0); c.scale(fh * .42, w * .34); frameFn(c, k - i0); c.restore(); }
    c.fillStyle = o.hole || g(.8); for (let h = 0; h < 4; h++) { rrect(c, fx + fh * (h + .3) / 4, -w * .47, fh * .1, w * .08, 2); c.fill(); rrect(c, fx + fh * (h + .3) / 4, w * .39, fh * .1, w * .08, 2); c.fill(); } }
  c.restore(); c.restore();
}
function candle(c, x, y, s, lit, t, i = 0) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = g(.75); c.fillRect(-9, -70, 18, 70); c.fillStyle = g(.4); c.fillRect(-9, -70, 5, 70); if (lit > 0) { const fl = 1 + .2 * jit(t, i * 3 + 1, 2); c.globalAlpha = lit; const gr = c.createRadialGradient(0, -95, 2, 0, -95, 120 * fl); gr.addColorStop(0, ga(1, .9)); gr.addColorStop(.2, ga(1, .3)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(-140, -230, 280, 280); c.fillStyle = g(1); c.beginPath(); c.moveTo(0, -128 * fl); c.quadraticCurveTo(13, -92, 0, -74); c.quadraticCurveTo(-13, -92, 0, -128 * fl); c.fill(); } else { c.strokeStyle = ga(.6, .5); c.lineWidth = 3; c.beginPath(); c.moveTo(0, -74); c.bezierCurveTo(10, -110, -12, -130, 4 + Math.sin(t * 2 + i) * 8, -170); c.stroke(); } c.restore(); }
function kneeler(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s * (1 - (o.melt || 0) * .7)); c.fillStyle = o.fill || '#000'; c.beginPath(); c.moveTo(-70, 0); c.lineTo(80, 0); c.bezierCurveTo(90, -30, 40, -50, 30, -70); c.bezierCurveTo(70, -120, 60, -170, 20, -180); c.bezierCurveTo(60, -200, 50, -250, 10, -250); c.bezierCurveTo(-30, -250, -34, -200, -6, -184); c.bezierCurveTo(-50, -170, -40, -90, -50, -60); c.closePath(); c.fill(); c.lineWidth = 16; c.strokeStyle = o.fill || '#000'; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, -150); c.lineTo(84, -196 - (o.arms || 0) * 60); c.stroke(); c.restore(); if (o.melt) { c.fillStyle = o.fill || '#000'; ell(c, x, y, 90 * s * (1 + o.melt), 14 * s * (1 + o.melt)); c.fill(); } }
// cardboard Bendy standee
function cutout(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.fillStyle = g(.25); c.beginPath(); c.moveTo(-10 * s, 0); c.lineTo(60 * s, 20 * s); c.lineTo(70 * s, 0); c.lineTo(8 * s, -300 * s); c.closePath(); c.fill(); drawBendy(c, { x: 0, y: 0, s: s * .9, sil: o.sil, alpha: o.alpha }); c.restore(); }
function prophet(c, x, y, s, t, o = {}) {   // the masked music director, arms raised
  c.save(); c.translate(x, y); c.scale(s, s); const f = o.fill || '#000'; c.fillStyle = f; c.strokeStyle = f; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-70, 0); c.lineTo(-56, -330); c.quadraticCurveTo(0, -372, 56, -330); c.lineTo(70, 0); c.closePath(); c.fill();
  const up = o.arms == null ? 1 : o.arms; c.lineWidth = 30; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 50, -318); c.lineTo(sd * (130 + up * 30), -330 - up * 110 + Math.sin(t * 3 + sd) * 8); c.lineTo(sd * (150 + up * 60), -420 - up * 150 + Math.sin(t * 3 + sd) * 14); c.stroke(); }
  ell(c, 0, -420, 66, 72); c.fill();
  if (o.mask !== false) { c.save(); c.translate(0, -430); c.scale(.36, .36); c.drawImage(PUP.bendy.head, -223, -230); c.restore(); }
  c.restore();
}
function womanSil(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.fillStyle = o.fill || '#000'; c.beginPath(); c.moveTo(-60, 0); c.lineTo(-44, -210); c.bezierCurveTo(-70, -300, -52, -372, -40, -380); c.lineTo(40, -380); c.bezierCurveTo(52, -372, 70, -300, 44, -210); c.lineTo(84, 0); c.closePath(); c.fill(); ell(c, 0, -440, 50, 58); c.fill(); c.beginPath(); c.moveTo(-58, -470); c.bezierCurveTo(-70, -520, 60, -530, 62, -460); c.bezierCurveTo(70, -420, 66, -390, 52, -392); c.lineTo(40, -450); c.lineTo(-44, -452); c.lineTo(-56, -392); c.bezierCurveTo(-70, -400, -66, -440, -58, -470); c.fill(); if (o.glow) { c.globalAlpha = o.glow; const gr = c.createRadialGradient(0, -300, 4, 0, -300, 260); gr.addColorStop(0, ga(1, 1)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(-300, -600, 600, 600); } c.restore(); }
function headProfile(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); const p = new Path2D(); p.moveTo(-120, 300); p.bezierCurveTo(-110, 190, -210, 120, -206, -30); p.bezierCurveTo(-200, -210, -40, -290, 70, -250); p.bezierCurveTo(170, -214, 206, -120, 196, -40); p.bezierCurveTo(230, 20, 250, 50, 236, 64); p.lineTo(206, 72); p.lineTo(212, 104); p.lineTo(196, 118); p.lineTo(204, 140); p.bezierCurveTo(206, 190, 150, 196, 96, 190); p.lineTo(80, 300); p.closePath(); c.fillStyle = o.fill || '#000'; c.fill(p); if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = 5; c.stroke(p); } if (o.inner) { c.save(); c.clip(p); o.inner(c); c.restore(); } c.restore(); }
function lightDoor(c, x, y, w, h, open, o = {}) {
  const ww = w * open; c.save(); c.translate(x, y); c.fillStyle = o.col || g(.97); c.fillRect(-ww / 2, -h, ww, h);
  if (o.spill !== false && open > 0) { c.globalAlpha = (o.spillA == null ? .5 : o.spillA) * open; const gr = c.createLinearGradient(0, 0, 0, o.spillLen || 600); gr.addColorStop(0, ga(1, .9)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.beginPath(); c.moveTo(-ww / 2, 0); c.lineTo(ww / 2, 0); c.lineTo(ww * 1.6 + 60, o.spillLen || 600); c.lineTo(-ww * 1.6 - 60, o.spillLen || 600); c.closePath(); c.fill();
    c.globalAlpha = .35 * open; const g2 = c.createRadialGradient(0, -h / 2, 10, 0, -h / 2, h * 1.2); g2.addColorStop(0, ga(1, .8)); g2.addColorStop(1, ga(1, 0)); c.fillStyle = g2; c.fillRect(-h * 1.3, -h * 1.8, h * 2.6, h * 2.6); }
  c.restore();
}
function ekg(c, x0, x1, y, t, alive, o = {}) { c.save(); c.strokeStyle = o.col || g(.95); c.lineWidth = o.lw || 6; c.lineJoin = 'round'; c.beginPath(); const sp = o.speed || 420; const head = o.head == null ? x1 : o.head; for (let x = x0; x <= Math.min(x1, head); x += 6) { const ph = ((x + t * sp) % 420) / 420; let v = 0; if (alive > 0) { if (ph > .40 && ph < .44) v = -30; else if (ph >= .44 && ph < .48) v = 150; else if (ph >= .48 && ph < .53) v = -70; else if (ph > .62 && ph < .72) v = -26 * Math.sin((ph - .62) / .1 * Math.PI); } const yy = y - v * alive * (o.amp || 1); x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); c.restore(); }
function inkMachine(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); const f = o.fill || '#020202'; c.fillStyle = f; c.strokeStyle = f;
  rrect(c, -300, -520, 600, 360, 40); c.fill(); c.fillRect(-360, -420, 720, 60); c.fillRect(-240, -600, 120, 100); c.fillRect(100, -640, 150, 130);
  c.beginPath(); c.moveTo(-90, -170); c.lineTo(90, -170); c.lineTo(54, -40); c.lineTo(-54, -40); c.closePath(); c.fill();   // nozzle
  c.lineWidth = 44; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-340, -390); c.lineTo(-640, -390); c.lineTo(-640, -1200); c.moveTo(340, -390); c.lineTo(560, -390); c.lineTo(560, -1200); c.moveTo(170, -640); c.lineTo(170, -1200); c.stroke();
  for (let i = 0; i < 4; i++) { c.fillStyle = o.light || g(.9); ell(c, -210 + i * 140, -340, 30, 30); c.fill(); c.fillStyle = f; c.save(); c.translate(-210 + i * 140, -340); c.rotate(t * (1 + i * .3) + i); c.fillRect(-3, -28, 6, 28); c.restore(); }
  // the pour
  const pw = 34 + 8 * Math.sin(t * 7); c.fillStyle = f; c.fillRect(-pw / 2, -44, pw, 60 + (o.pour || 400));
  c.restore();
}
function throne(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); const f = o.fill || '#000';
  for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + .5) / 9 * Math.PI; filmReel(c, Math.cos(a) * 430, -420 + Math.sin(a) * 330, 120 - Math.abs(i - 4) * 9, t * (.4 + i * .07) * (i % 2 ? 1 : -1), { fill: f, stroke: o.rim || g(.5), hole: o.hole || g(.35) }); }
  c.fillStyle = f; c.beginPath(); c.moveTo(-250, 0); c.lineTo(-210, -700); c.lineTo(-120, -830); c.lineTo(0, -720); c.lineTo(120, -830); c.lineTo(210, -700); c.lineTo(250, 0); c.closePath(); c.fill(); c.strokeStyle = o.rim || g(.5); c.lineWidth = 5; c.stroke();
  c.fillRect(-330, -300, 100, 300); c.fillRect(230, -300, 100, 300); c.strokeRect(-330, -300, 100, 300); c.strokeRect(230, -300, 100, 300);
  c.restore();
}
// amber-lit plank wall of the ink-soaked studio
function inkRoom(c, t, o = {}) {
  const lx = o.lx == null ? 960 : o.lx, ly = o.ly == null ? 420 : o.ly, a = o.a == null ? 1 : o.a;
  c.fillStyle = g(.03); c.fillRect(-300, -300, W + 600, H + 600);
  const gr = c.createRadialGradient(lx, ly, 30, lx, ly, o.r || 900); gr.addColorStop(0, ga(1, .85 * a)); gr.addColorStop(.45, ga(1, .32 * a)); gr.addColorStop(1, ga(1, 0)); c.fillStyle = gr; c.fillRect(-300, -300, W + 600, H + 600);
  c.strokeStyle = ga(0, .5); c.lineWidth = 5; for (let i = -2; i < 18; i++) { const x = i * 124 + 30 * hash(i * 3.7); c.beginPath(); c.moveTo(x, -300); c.lineTo(x + 8 * (hash(i) - .5), H + 300); c.stroke(); }
  c.fillStyle = ga(0, .35); for (let i = 0; i < 26; i++) { const x = hash(i * 7.1) * W, y = hash(i * 3.3) * H; ell(c, x, y, 3 + hash(i) * 5, 3 + hash(i) * 5); c.fill(); c.fillRect(x - 46, y + 40 + hash(i) * 200, 92 * hash(i * 2), 3); }
  if (o.drip !== false) inkTop(c, o.top == null ? 40 : o.top, t, o.seed || 3, { len: o.dripLen || 420, amt: o.dripAmt == null ? .8 : o.dripAmt, drops: true });
  if (o.pool !== false) inkPool(c, o.poolY || 930, t, 5);
}
function scrawl(c, s, x, y, size, rot = 0, col = '#000', t = 0, seed = 0) { jtxt(c, s, x, y, { font: 'Scrawl', size, fill: col, rot, seed }, t, 1.5, 4); }
// CCTV / camcorder overlay for the final round
function cctv(c, t, o = {}) {
  c.save(); c.setTransform(KSCALE, 0, 0, KSCALE, 0, 0); const col = 'rgb(236,240,232)'; const f = frameOf(t);
  const sec = Math.floor(t - 235 + 3 * 3600 + 13 * 60 + 7); const hh = String(Math.floor(sec / 3600) % 24).padStart(2, '0'), mm = String(Math.floor(sec / 60) % 60).padStart(2, '0'), s2 = String(sec % 60).padStart(2, '0'), ff = String(f % 24).padStart(2, '0');
  txt(c, o.label || 'CAM 03  STAGE', 90, 80, { font: 'VT', size: 46, fill: col, align: 'left' });
  txt(c, `${hh}:${mm}:${s2}:${ff}`, W - 90, 80, { font: 'VT', size: 46, fill: col, align: 'right' });
  txt(c, o.date || 'OCT 31 19--', W - 90, 124, { font: 'VT', size: 36, fill: col, align: 'right' });
  if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = 'rgb(220,30,30)'; ell(c, 104, 132, 12, 12); c.fill(); } txt(c, 'REC', 128, 134, { font: 'VT', size: 40, fill: col, align: 'left' });
  if (o.note) txt(c, o.note, 90, H - 250, { font: 'VT', size: 38, fill: col, align: 'left' });
  c.restore();
}
function staticNoise(c, t, a, seed = 0) { c.save(); c.setTransform(KSCALE, 0, 0, KSCALE, 0, 0); const f = frameOf(t); for (let i = 0; i < 260; i++) { const h1 = hash2(i, f + seed), h2 = hash2(i + 9, f * 3 + seed); c.fillStyle = ga(hash2(i, f * 7) > .5 ? 1 : 0, a * (.4 + .6 * hash2(i, f * 11))); c.fillRect(h1 * W, h2 * H, 20 + 160 * hash2(i, f + 5), 3 + 5 * hash2(i, 13)); } c.restore(); }
