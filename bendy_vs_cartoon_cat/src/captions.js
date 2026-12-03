'use strict';
/* Lyric captions: words land on the beat they are sung. Each round has its own lettering voice. */
const CAP = { on: true, y: 960 };
const CAP_STYLE = {
  1: { font: 'Boogaloo', size: 62, fill: '#fff', stroke: '#000', lw: 12, pop: 'bounce', maxW: 1280 },
  2: { font: 'Boogaloo', size: 62, fill: '#fff', stroke: '#000', lw: 12, pop: 'bounce', maxW: 1280, wrong: true },
  3: { font: 'Fell', size: 66, fill: 'rgb(255,214,140)', stroke: '#000', lw: 12, pop: 'bleed', maxW: 1560 },
  4: { font: 'Elite', size: 54, fill: 'rgb(236,240,232)', stroke: '#000', lw: 10, pop: 'type', maxW: 1560 },
};
function drawCaptions(c, t) {
  if (!CAP.on) { CAP.on = true; return; }           // a shot may suppress captions for its frame
  let L = null, li = -1; for (let i = 0; i < LY.length; i++) if (t >= LY[i].start - .08 && t < LY[i].end) { L = LY[i]; li = i; }
  if (!L) return;
  const st = Object.assign({}, CAP_STYLE[L.round], CAP.style || {}); CAP.style = null;
  const y0 = CAP.yOnce != null ? CAP.yOnce : CAP.y; CAP.yOnce = null;
  c.save(); setFont(c, st.font, st.size); c.textBaseline = 'middle'; c.textAlign = 'left';
  const words = L.words.map(w => w.w); const lines = wrapWords(c, words, st.maxW); const lh = st.size * 1.16; const sp = c.measureText(' ').width;
  // balance two lines
  if (lines.length === 2 && lines[1].length < 3 && lines[0].length > 4) { while (lines[1].length < lines[0].length - 2) lines[1].unshift(lines[0].pop()); }
  const fadeOut = 1 - ss(t, L.end - .12, L.end);
  if (L.round >= 3 && !st.noBand) { const top = y0 - (lines.length - 1) * lh - 90; const gr = c.createLinearGradient(0, top, 0, y0 + 80); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,.62)'); c.save(); c.globalAlpha = fadeOut * clamp((t - L.start + .08) / .25); c.fillStyle = gr; c.fillRect(0, top, W, H - top); c.restore(); }
  let wi = 0; const sinceStart = t - L.start;
  for (let r = 0; r < lines.length; r++) {
    const lw = lines[r].reduce((a, w) => a + c.measureText(w).width, 0) + sp * (lines[r].length - 1); let x = W / 2 - lw / 2; const y = y0 + (r - (lines.length - 1)) * lh;
    for (const w of lines[r]) {
      const wt = L.words[wi].t - .07; const age = t - wt; const ww = c.measureText(w).width;
      if (age >= 0) {
        c.save(); c.translate(x + ww / 2, y); let a = fadeOut;
        if (st.pop === 'bounce') { const k = backOut(age / .16); c.scale(lerp(.4, 1, k), lerp(.4, 1, k)); c.rotate((hash(li * 31 + wi) - .5) * .05 + (st.wrong ? jit(t, wi * 3 + li, 4) * .012 : 0)); if (st.wrong && hash2(Math.floor(frameOf(t) / 3), wi + li * 7) > .9985 - .014 * remap(t, 71, 146)) c.scale(-1, 1); }
        else if (st.pop === 'bleed') { const k = clamp(age / .3); a *= k; c.translate(0, (1 - easeOut(k)) * 14); c.translate(jit(t, wi + li * 3, 2) * 1.6, jit(t, wi + li * 5 + 2, 2) * 1.6); c.scale(1 + (1 - k) * .25, 1 + (1 - k) * .25); }
        else if (st.pop === 'type') { c.translate(jit(t, 3, 1) * .8, 0); }
        c.globalAlpha = a; c.textAlign = 'center'; c.lineJoin = 'round';
        let s = w; if (st.pop === 'type') { const nch = Math.ceil(clamp(age / .1) * w.length); s = w.slice(0, nch); c.textAlign = 'left'; c.translate(-ww / 2, 0); }
        c.lineWidth = st.lw; c.strokeStyle = st.stroke; c.strokeText(s, 0, 0);
        if (st.pop === 'bleed' && age < .5) { c.save(); c.globalAlpha = a * (1 - age / .5) * .6; c.lineWidth = st.lw + 26 * (1 - age / .5); c.strokeText(s, 0, 0); c.restore(); }
        if (st.pop === 'type' && L.round === 4) { c.save(); c.globalAlpha = a * .55; c.fillStyle = 'rgb(255,40,40)'; c.fillText(s, -3, 0); c.fillStyle = 'rgb(40,255,255)'; c.fillText(s, 3, 0); c.restore(); }
        c.fillStyle = st.fill; c.fillText(s, 0, 0); c.restore();
      }
      x += ww + sp; wi++;
    }
  }
  c.restore();
}
