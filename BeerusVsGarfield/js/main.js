/* main.js — page shell: canvas sizing, audio-synced clock, transport controls. */
(function () {
  const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  const aud = document.getElementById('aud'), cover = document.getElementById('cover');
  const playB = document.getElementById('play'), seek = document.getElementById('seek');
  const timeL = document.getElementById('time'), msg = document.getElementById('msg'), stage = document.getElementById('stage');
  const DUR = Show.dur;
  const q = new URLSearchParams(location.search);

  function fit() {
    const r = stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.min(1920, Math.round(r.width * dpr))), h = Math.round(w * 9 / 16);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    Show.sx = cv.width / Show.W; Show.sy = cv.height / Show.H;
  }

  /* ---- clock: follows the audio element; falls back to a silent wall clock if audio can't load ---- */
  let silent = false, playing = false, started = false;
  let wallT = 0, wallAt = 0;            // silent clock
  let lastA = 0, lastP = 0;             // audio smoothing
  function now() {
    if (silent) return playing ? Math.min(DUR, wallT + (performance.now() - wallAt) / 1000) : wallT;
    const a = aud.currentTime, p = performance.now();
    if (aud.paused) { lastA = a; lastP = p; return a; }
    if (a !== lastA) { lastA = a; lastP = p; }
    return Math.min(DUR, lastA + Math.min(0.12, (p - lastP) / 1000));
  }
  function fmt(t) { t = Math.max(0, t); const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); }
  function setPlaying(v) { playing = v; playB.textContent = v ? 'Pause' : 'Play'; }
  function play() {
    started = true; cover.hidden = true;
    if (silent) { wallAt = performance.now(); setPlaying(true); return; }
    const pr = aud.play();
    if (pr && pr.catch) pr.then(() => setPlaying(true)).catch(() => { goSilent('Audio is blocked here, so the animation is playing without sound.'); play(); });
    else setPlaying(true);
  }
  function pause() { if (silent) { wallT = now(); } else aud.pause(); setPlaying(false); }
  function seekTo(t) {
    t = U.clamp(t, 0, DUR - 0.05);
    if (silent) { wallT = t; wallAt = performance.now(); } else { try { aud.currentTime = t; } catch (e) { /* not ready */ } lastA = t; lastP = performance.now(); }
    if (t > 0.01) { started = true; cover.hidden = true; }
  }
  function goSilent(text) { if (silent) return; silent = true; wallT = aud.currentTime || 0; wallAt = performance.now(); msg.textContent = text; }
  aud.addEventListener('error', () => goSilent('The song could not be loaded, so the animation plays without sound.'));
  aud.addEventListener('ended', () => setPlaying(false));
  aud.addEventListener('pause', () => { if (!silent) setPlaying(false); });
  aud.addEventListener('play', () => { if (!silent) setPlaying(true); });

  cover.addEventListener('click', play);
  playB.addEventListener('click', () => (playing ? pause() : play()));
  cv.addEventListener('click', () => (playing ? pause() : play()));
  let dragging = false;
  seek.addEventListener('input', () => { dragging = true; seekTo(parseFloat(seek.value)); });
  seek.addEventListener('change', () => { dragging = false; });
  document.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { seekTo(parseFloat(b.dataset.t)); if (!playing) play(); }));
  document.getElementById('full').addEventListener('click', () => {
    const el = document.getElementById('app');
    try { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); } catch (e) { /* refused */ }
  });
  document.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|BUTTON/.test(e.target.tagName) && e.code === 'Space') return;
    if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); }
    else if (e.code === 'ArrowRight') seekTo(now() + 5);
    else if (e.code === 'ArrowLeft') seekTo(now() - 5);
    else if (e.code === 'KeyF') document.getElementById('full').click();
    else if (/^Digit[1-4]$/.test(e.code)) { const b = document.querySelectorAll('[data-t]')[+e.code.slice(5) - 1]; if (b) b.click(); }
  });
  window.addEventListener('resize', fit);

  function frame() {
    fit();
    const t = now();
    if (!started && window.drawPoster) { ctx.setTransform(Show.sx, 0, 0, Show.sy, 0, 0); window.drawPoster(ctx); }
    else Show.render(ctx, t);
    if (!dragging) seek.value = t;
    timeL.textContent = fmt(t) + ' / ' + fmt(DUR);
    if (silent && playing && t >= DUR - 0.06) { wallT = DUR - 0.06; setPlaying(false); }
    requestAnimationFrame(frame);
  }

  /* test hooks: ?t=12.5 renders one still frame; window.__renderAt(t) for the offline renderer */
  window.__renderAt = (t, w) => { if (w) { cv.width = w; cv.height = Math.round(w * 9 / 16); Show.sx = cv.width / Show.W; Show.sy = cv.height / Show.H; } else fit(); if (t < 0 && window.drawPoster) { ctx.setTransform(Show.sx, 0, 0, Show.sy, 0, 0); window.drawPoster(ctx); } else Show.render(ctx, t); return true; };
  const ready = (document.fonts && document.fonts.ready) ? Promise.all(['700 20px Cinzel', '900 20px Cinzel', '900 20px "Cinzel Decorative"', '400 20px Bangers', '700 20px "Comic Neue"', 'italic 700 20px "Comic Neue"', '400 20px Anton'].map((f) => document.fonts.load(f).catch(() => {}))) : Promise.resolve();
  ready.then(() => {
    window.__ready = true;
    if (q.has('t')) { cover.hidden = true; started = true; fit(); Show.render(ctx, parseFloat(q.get('t'))); return; }
    requestAnimationFrame(frame);
  });
})();
