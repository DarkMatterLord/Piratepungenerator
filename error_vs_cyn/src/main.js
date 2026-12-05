'use strict';
/* boot + per-frame driver.  window.boot(scale) -> Promise;  window.renderFrame(videoTimeSeconds);  window.grab(q) */
let SC = null, CTX = null, OUT = null, KSCALE = 1;
const FONTS = ['Pixel', 'Orbitron', 'OrbitronX', 'Comic', 'Silk', 'Audiowide', 'RubikMono', 'Mono', 'VT', 'Glitch', 'Bangers', 'Dot'];
window.boot = async function (scale = 1, opts = {}) {
  KSCALE = scale; window.GRAIN_K = opts.grain == null ? 1 : opts.grain;
  SC = document.getElementById('scene'); OUT = document.getElementById('out');
  SC.width = OUT.width = Math.round(W * scale); SC.height = OUT.height = Math.round(H * scale);
  CTX = SC.getContext('2d', { alpha: false });
  const [f, l] = await Promise.all([fetch('../data/features.json').then(r => r.json()), fetch('../data/lyrics.json').then(r => r.json())]);
  initData(f, l);
  await Promise.all(FONTS.map(n => document.fonts.load(`${n === 'Orbitron' ? '700 ' : ''}40px "${n}"`)));
  await document.fonts.ready;
  Post.init(OUT);
  buildTimeline();
  return { duration: DURATION, fps: FPS, pre: PRE, frames: Math.round(DURATION * FPS), shots: SHOTS.length };
};
window.renderFrame = function (tv) {
  const t = tv - PRE;                      // song time
  const frame = Math.round(tv * FPS);
  FX = fxDefaults();
  const c = CTX;
  c.setTransform(KSCALE, 0, 0, KSCALE, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const s = findShot(t);
  if (s) { c.save(); s.fn(c, t, t - s.t0, (t - s.t0) / (s.t1 - s.t0), s); c.restore(); }
  c.setTransform(KSCALE, 0, 0, KSCALE, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
  drawCaptions(c, t);
  FX.grain *= window.GRAIN_K;
  Post.run(SC, FX, frame);
  return s ? s.name : '';
};
window.grab = q => OUT.toDataURL('image/jpeg', q);
