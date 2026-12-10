// ===== player: timeline clock, scene switching, controls, song + tap sync =====
const App = $id('app');
const CUES = buildScript();
const SEC_NAME = ['Title', 'Round 1 · The God of Destruction', 'Round 2 · The Couch Cat', 'Round 3 · The God of Destruction', 'Final Round · The Couch Cat', 'Outro'];
const SEC_KIND = ['n', 'g', 'c', 'g', 'c', 'n'];
const STORE_KEY = 'dvd.timings.v2';
// line and word times measured from the song that ships with this page (sync.js)
const BAKED = typeof SYNC !== 'undefined' && SYNC && SYNC.starts && SYNC.starts.length === CUES.length ? SYNC : null;

// prepare cues: remembered default timing, effective music style, scene keys
(() => {
  let mus = 'none', bg = 'waste';
  CUES.forEach((c, i) => {
    c.i = i; c.base = { start: c.start, d: c.d };
    if (c.music) mus = c.music; c.mus = mus;
    if (c.sc === 'arena') { if (c.bg) bg = c.bg; c.bg = bg; c.key = `arena:${c.sec}:${bg}`; }
    else if (c.sc === 'comic') c.key = 'comic:' + c.page.title;
    else if (c.sc === 'godCard') c.key = 'card:' + c.round;
    else c.key = c.sc;
  });
})();

const S = { T: 0, idx: -1, key: null, scene: null, st: null, playing: false, started: false, ended: false, speed: 1, total: 0,
  song: null, builtin: false, free: false, hold: false, taps: null, syncing: false, syncK: 1, music: true, fx: true, caps: true, scrubF: null };
// the audio element drives the clock unless a test asks for a free-running one,
// or the song is being reloaded (hold), when the picture waits for it
const audioOn = () => !!S.song && !S.free && !S.hold;
const songDur = () => {
  const a = S.song; if (!a) return 0;
  if (isFinite(a.duration) && a.duration > 1) return a.duration;
  return S.builtin && BAKED ? BAKED.dur : 0;
};

// ---------- storage (sandboxed pages may refuse it) ----------
const store = {
  get() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; } },
  set(v) { try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del() { try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ } },
};

// ---------- timeline ----------
function retime() {
  const n = CUES.length; const base = CUES.map((c) => c.base.d); const baseTotal = base.reduce((a, b) => a + b, 0);
  const dur = songDur(); const baked = S.builtin && BAKED && dur ? BAKED : null;
  const taps = S.taps || []; const starts = [];
  let m = -1; for (let i = 0; i < n; i++) { if (typeof taps[i] === 'number') m = i; else break; }
  if (m < 1) m = -1;
  if (!dur) { let t = 0; for (let i = 0; i < n; i++) { starts.push(t); t += base[i]; } }
  else {
    // lines tapped by hand come first; the rest follow the measured times, or stretch to fit an unknown song
    for (let i = 0; i <= m; i++) starts.push(i ? Math.max(taps[i], starts[i - 1] + 0.1) : 0);
    if (baked) for (let i = m + 1; i < n; i++) starts.push(i ? Math.max(baked.starts[i], starts[i - 1]) : 0);
    else {
      const from = Math.max(m, 0); const restBase = base.slice(from).reduce((a, b) => a + b, 0);
      const k = clamp((dur - (starts[from] || 0)) / restBase, 0.35, 4);
      for (let i = m + 1; i < n; i++) starts.push(i ? starts[i - 1] + base[i - 1] * k : 0);
    }
    S.syncK = dur / baseTotal;
  }
  const end = dur ? Math.max(dur, starts[n - 1] + (baked ? 1 : base[n - 1])) : starts[n - 1] + base[n - 1];
  // beats the recording leaves no room for (a scripted chuckle with no pause in the song) are passed over
  const skip = baked && baked.skip ? baked.skip : [];
  CUES.forEach((c, i) => {
    c.skip = !!baked && i > m && skip.includes(i);
    c.start = starts[i]; c.d = c.skip ? 0 : Math.max(0.2, (i < n - 1 ? starts[i + 1] : end) - starts[i]);
    c.words = baked && i > m ? baked.words[i] || null : null;
  });
  S.total = end;
  drawSections();
}
// how many words of this line have been sung (null when the line has no measured word times)
function wordsSung(c) {
  const w = c && c.words; if (!w) return null;
  const t = S.T + 0.07; let k = 0; while (k < w.length && w[k] <= t) k++;
  return k;
}
function cueAt(t) { let lo = 0, hi = CUES.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (CUES[mid].start <= t) lo = mid; else hi = mid - 1; } return lo; }

// ---------- scenes ----------
function rebuild(c, anim) {
  Tweens.clear(); FX.clear();
  L.scene.innerHTML = ''; L.inserts.innerHTML = ''; L.back.innerHTML = '';
  L.flash.setAttribute('opacity', 0);
  Cam.set(800, 450, 1); Cam.shake = 0; Cam._tw = null; Cam.drift = 0;
  S.scene = Scenes[c.sc]; S.key = c.key;
  S.st = S.scene.build({ cue: c });
  if (anim) flash(c.sc === 'comic' || c.sc === 'end' ? '#fffaf0' : '#05020c', 1, clamp(c.d * 0.3, 0.18, 0.55));
}
function enter(i, mode) {
  const c = CUES[i]; S.idx = i;
  const elapsed = Math.max(0, S.T - c.start);
  let fresh = false;
  if (mode === 'jump' || c.key !== S.key) { rebuild(c, mode === 'seq' && S.started); fresh = true; }
  const seek = mode === 'jump' && (elapsed > 0.12 || !S.playing);
  try { S.scene.cue(S.st, c, { seek, fresh, dur: c.d, elapsed: seek ? elapsed : 0 }); } catch (e) { console.error(e); }
  setMusic();
  if (c.t) $id('live').textContent = c.t;
  $id('where').textContent = S.hold ? 'Loading the song…' : (SEC_NAME[c.sec] || '');
}
function setMusic() {
  const c = CUES[S.idx]; if (!c || !Music.ctx) return;
  Music.play(S.song ? 'none' : c.mus);
}
// route the switches: Music mutes the song (or the synthesized score), Sound FX the effects
function applySound() {
  if (S.song) { S.song.muted = !S.music; try { S.song.playbackRate = S.speed; } catch (e) { /* rate not supported */ } }
  Music.setOn(S.music && !S.song);
  Music.setFx(S.fx, S.song ? 0.42 : 0.6);
}
function progressOf(c) { return clamp((S.T - c.start) / c.d, 0, 1); }
function renderStill() {
  const c = CUES[S.idx]; if (!c || !S.scene) return;
  try { S.scene.update(S.st, 0, { p: progressOf(c), t: S.T, k: wordsSung(c) }); } catch (e) { console.error(e); }
  if (!S.playing) {
    HUD.progress(1);
    const sl = S.st && S.st.slots && S.st.slots[S.st.cur]; if (sl && sl.built) sl.built.setProgress(1);
  }
  Cam.update(0); FX.draw(); ui(true);
}
function warm(sec) {
  const c = CUES[S.idx]; const n = Math.round(sec * 60);
  for (let k = 0; k < n; k++) { Tweens.update(1 / 60); S.scene.update(S.st, 1 / 60, { p: progressOf(c), t: S.T }); FX.update(1 / 60); Cam.update(1 / 60); }
  FX.draw();
}

// ---------- transport ----------
function begin() {
  S.started = true; Music.start(); applySound();
  $id('start').classList.add('gone');
}
function play() {
  checkSeekable();
  if (!S.started) {
    begin();
    S.T = 0; if (audioOn()) { try { S.song.currentTime = 0; } catch (e) { /* not ready */ } }
    S.playing = true; enter(0, 'jump');
  } else if (S.ended) { S.ended = false; $id('start').classList.add('gone'); S.playing = true; seekTo(0); }
  S.playing = true;
  App.classList.add('playing'); App.classList.remove('paused-anim');
  $id('play').setAttribute('aria-label', 'Pause');
  Music.resume(); setMusic();
  holdForSong(false);
  if (audioOn()) { const a = S.song; const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (S.song === a) pause(); }); }
  poke();
}
function pause() {
  S.playing = false;
  App.classList.remove('playing'); App.classList.add('paused-anim'); App.classList.remove('idle');
  $id('play').setAttribute('aria-label', 'Play');
  Music.pause(); if (S.song) S.song.pause();
}
function toggle() { if (S.playing) pause(); else play(); }
function finish() {
  pause(); S.ended = true; if (S.syncing) stopSync(true);
  const st = $id('start'); st.classList.remove('gone'); st.querySelector('.hint').textContent = 'That’s the battle. Press play to watch it again.';
  $id('bigplay').setAttribute('aria-label', 'Play the battle again');
}
function seekTo(t) {
  if (!S.started) { begin(); App.classList.add('paused-anim'); }
  S.ended = false; $id('start').classList.add('gone');
  S.T = clamp(t, 0, Math.max(0, S.total - 0.05));
  holdForSong(true);
  if (audioOn()) { try { S.song.currentTime = S.T; } catch (e) { /* not seekable yet */ } }
  enter(cueAt(S.T), 'jump');
  renderStill();
}
function nextLine() {
  if (S.syncing) { tap(); return; }
  let i = Math.min(CUES.length - 1, S.idx + 1);
  while (CUES[i].skip && i < CUES.length - 1) i++;
  if (S.playing && i > S.idx) { S.T = CUES[i].start; holdForSong(true); if (audioOn()) S.song.currentTime = S.T; enter(i, 'seq'); }
  else seekTo(CUES[i].start);
}
function prevLine() {
  if (S.syncing) { undoTap(); return; }
  const c = CUES[S.idx];
  let i = c && S.T - c.start > 1.5 ? S.idx : Math.max(0, S.idx - 1);
  while (CUES[i].skip && i > 0) i--;
  seekTo(CUES[i].start);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const rdt = Math.min(0.1, (now - last) / 1000); last = now;
  let dt = 0;
  if (S.scrubF != null) { const f = S.scrubF; S.scrubF = null; seekTo(f * S.total); }
  if (S.playing && !S.hold) {
    if (audioOn()) {
      // follow the song: run on the frame clock for smoothness and lean toward the audio position
      const a = S.song; const ct = a.currentTime;
      let nt = S.T + rdt * (a.playbackRate || 1);
      if (a.readyState < 3 || a.seeking || Math.abs(ct - nt) > 0.3) nt = ct; else nt += (ct - nt) * 0.12;
      dt = clamp(nt - S.T, 0, 0.1); S.T = nt;
    } else { dt = rdt * S.speed; S.T += dt; }
    if (!S.syncing && S.T >= S.total) { S.T = S.total; finish(); }
  }
  if (!S.syncing && S.idx >= 0) {
    const j = cueAt(S.T);
    if (j !== S.idx) {
      let next = j > S.idx; for (let k = S.idx + 1; k < j; k++) if (!CUES[k].skip) next = false;
      enter(j, next ? 'seq' : 'jump');     // anything but the next line means the clock leapt (tab was hidden, media keys): cut straight there
    }
  }
  const c = CUES[S.idx];
  if (c && dt > 0) {
    Tweens.update(dt);
    try { S.scene.update(S.st, dt, { p: progressOf(c), t: S.T, k: wordsSung(c) }); } catch (e) { console.error(e); }
    FX.update(dt); Cam.update(dt); FX.draw();
  }
  ui(false);
  requestAnimationFrame(frame);
}

// ---------- control bar ----------
const track = $id('track'), fill = $id('fill'), knob = $id('knob'), clock = $id('clock');
let lastPct = -1, lastClock = '';
function ui(force) {
  const pct = S.total ? clamp(S.T / S.total, 0, 1) * 100 : 0;
  if (force || Math.abs(pct - lastPct) > 0.05) { lastPct = pct; fill.style.width = pct.toFixed(2) + '%'; knob.style.left = pct.toFixed(2) + '%'; track.setAttribute('aria-valuenow', Math.round(pct)); }
  const txt = fmtTime(S.T) + ' / ' + fmtTime(S.total);
  if (txt !== lastClock) { lastClock = txt; clock.textContent = txt; track.setAttribute('aria-valuetext', txt); }
}
function drawSections() {
  const box = $id('sections'); let s = ''; let cur = -1, acc = 0;
  const flush = () => { if (cur >= 0 && acc > 0) s += `<i class="${SEC_KIND[cur]}" style="width:${(acc / S.total * 100).toFixed(3)}%" title="${SEC_NAME[cur]}"></i>`; };
  for (const c of CUES) { const k = c.sec; if (k !== cur) { flush(); cur = k; acc = 0; } acc += c.d; }
  flush(); box.innerHTML = s;
}
track.addEventListener('pointerdown', (e) => { track.setPointerCapture(e.pointerId); S.scrubbing = true; scrubAt(e); });
track.addEventListener('pointermove', (e) => { if (S.scrubbing) scrubAt(e); });
track.addEventListener('pointerup', () => { S.scrubbing = false; });
track.addEventListener('pointercancel', () => { S.scrubbing = false; });
function scrubAt(e) { if (S.syncing) return; const r = track.getBoundingClientRect(); S.scrubF = clamp((e.clientX - r.left) / r.width, 0, 1); }

$id('bigplay').addEventListener('click', play);
$id('play').addEventListener('click', toggle);
$id('prev').addEventListener('click', prevLine);
$id('next').addEventListener('click', nextLine);
$id('stage').addEventListener('click', (e) => { if (S.started && !S.ended && !e.target.closest('#start')) toggle(); });
$id('speed').addEventListener('change', (e) => { S.speed = +e.target.value || 1; applySound(); });
function setToggle(id, on) { const b = $id(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
function toggleMusic() { S.music = !S.music; setToggle('music', S.music); applySound(); }
function toggleFx() { S.fx = !S.fx; setToggle('fxbtn', S.fx); applySound(); }
function toggleCaps() { S.caps = !S.caps; setToggle('caps', S.caps); HUD.setCapsVisible(S.caps); }
$id('music').addEventListener('click', toggleMusic);
$id('fxbtn').addEventListener('click', toggleFx);
$id('caps').addEventListener('click', toggleCaps);
function toggleFull() {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else { const p = App.requestFullscreen && App.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
  } catch (e) { /* fullscreen not allowed here */ }
}
$id('full').addEventListener('click', toggleFull);

document.addEventListener('keydown', (e) => {
  if (!$id('dlg').hidden) { if (e.key === 'Escape') closeDlg(); return; }
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'textarea' || tag === 'input' || tag === 'select') return;
  if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); if (S.syncing) tap(); else if (!S.started || S.ended) play(); else toggle(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); nextLine(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); prevLine(); }
  else if (e.key === 'm' || e.key === 'M') toggleMusic();
  else if (e.key === 'x' || e.key === 'X') toggleFx();
  else if (e.key === 'c' || e.key === 'C') toggleCaps();
  else if (e.key === 'f' || e.key === 'F') toggleFull();
  else return;
  poke();
});
// tuck the bar away while watching
let idleT = 0;
function poke() {
  App.classList.remove('idle'); clearTimeout(idleT);
  idleT = setTimeout(() => { if (S.playing && !S.syncing && $id('dlg').hidden && !$id('bar').matches(':hover')) App.classList.add('idle'); }, 2600);
}
['mousemove', 'pointerdown', 'touchstart'].forEach((ev) => document.addEventListener(ev, poke, { passive: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden && S.playing && !audioOn()) pause(); });
window.addEventListener('resize', () => { FX.resize(); if (!S.playing) renderStill(); });

// ---------- the song ----------
const builtinEl = $id('song');
let builtinOK = !!(builtinEl && builtinEl.getAttribute('src')) && !builtinEl.error;
function loadTaps() {
  const saved = store.get(); const dur = songDur();
  S.taps = saved && saved.n === CUES.length && Array.isArray(saved.taps) && dur && Math.abs((saved.dur || 0) - dur) < 1.5 ? saved.taps : null;
}
function saveTaps() { return store.set({ v: 2, n: CUES.length, dur: +songDur().toFixed(2), taps: S.taps }); }
function wireSong(a) {
  const mine = () => S.song === a && !S.free && !S.hold;
  a.addEventListener('ended', () => { if (!mine()) return; if (S.syncing) stopSync(true); finish(); });
  // keep the picture in step when the browser or media keys start and stop the audio
  a.addEventListener('pause', () => { if (mine() && S.playing && !a.ended) pause(); });
  a.addEventListener('play', () => { if (mine() && S.started && !S.playing) play(); });
  a.addEventListener('waiting', () => { if (mine() && S.playing) $id('where').textContent = 'Loading the song…'; });
  a.addEventListener('playing', () => { if (mine()) { const c = CUES[S.idx]; $id('where').textContent = (c && SEC_NAME[c.sec]) || ''; } });
  a.addEventListener('durationchange', () => { if (mine() && !S.syncing && Math.abs(S.total - songDur()) > 0.05) { retime(); ui(true); } });
}
function useBuiltin() {
  S.song = builtinEl; S.builtin = true;
  S.fx = false; setToggle('fxbtn', false);
  loadTaps(); retime(); applySound();
  const b = $id('songbtn'); b.textContent = 'Other audio file'; b.title = 'Play along with a different audio file';
}
// the song file is missing or unplayable: carry on with the synthesized score
function noBuiltin() {
  builtinOK = false; S.hold = false;
  if (S.song !== builtinEl) return;
  const was = S.playing; if (was) pause();
  S.song = null; S.builtin = false; S.taps = null;
  S.fx = true; setToggle('fxbtn', true);
  retime(); applySound();
  $id('start').querySelector('.hint').textContent = 'The song file did not load, so a synthesized score plays instead. Space plays and pauses.';
  if (S.started) { seekTo(Math.min(S.T, S.total - 0.1)); if (was) play(); } else ui(true);
}

// ---------- hosts that cannot serve part of a file ----------
// A browser can only jump around in the song if the host can send any part of the file on request.
// Where it cannot (Chromium then starts the song over on every jump, and some browsers will not play
// it at all), the whole file is fetched into memory once, which makes every position reachable.
let whole = 0;                                     // 0 untried · 1 fetching · 2 in memory · 3 gave up
const START_HINT = $id('start').querySelector('.hint').textContent;
const canSeek = (a) => { const r = a.seekable, d = a.duration; return !isFinite(d) || (r.length > 0 && r.end(r.length - 1) >= d - 1); };
function checkSeekable() {
  if (builtinEl && builtinOK && !whole && builtinEl.readyState > 0 && !canSeek(builtinEl)) wholeSong(false);
}
// while the whole song is still arriving, a jump (or a song that will not play from the host)
// shows the frame and waits for the audio
function holdForSong(jump) {
  const a = S.song;
  if (!a || a !== builtinEl || S.free || S.hold || whole !== 1) return;
  if (!a.error && !(jump && !canSeek(a))) return;
  S.hold = true; a.pause();
  $id('where').textContent = 'Loading the song…';
}
function wholeSong(broken) {
  const a = builtinEl; if (whole) return;
  whole = 1;
  const fail = () => {
    whole = 3;
    if (broken) { noBuiltin(); return; }
    if (S.hold) { S.hold = false; if (S.song === a && S.playing) { const pr = a.play(); if (pr && pr.catch) pr.catch(() => pause()); } }
  };
  if (broken && !S.started) $id('start').querySelector('.hint').textContent = 'Loading the song…';
  fetch(a.getAttribute('src')).then((r) => { if (!r.ok) throw new Error('status ' + r.status); return r.blob(); }).then((b) => {
    if (!b.size) throw new Error('empty file');
    whole = 2;
    if (S.song === a) S.hold = true;               // the picture waits the few milliseconds the swap takes
    a.addEventListener('loadedmetadata', () => {
      S.hold = false;
      const h = $id('start').querySelector('.hint'); if (h.textContent === 'Loading the song…') h.textContent = START_HINT;
      if (!S.song && broken) {                     // the page had fallen back to the synthesized score
        const was = S.playing; if (was) pause();
        builtinOK = true; useBuiltin();
        if (S.started) { seekTo(Math.min(S.T, S.total - 0.1)); if (was) play(); } else ui(true);
        return;
      }
      if (S.song !== a) return;                    // another audio file was chosen meanwhile
      try { a.currentTime = S.T; } catch (e) { /* position is set on the next jump */ }
      if (!S.syncing && Math.abs(S.total - songDur()) > 0.05) retime();
      applySound();
      const c = CUES[S.idx]; if (S.started) $id('where').textContent = (c && SEC_NAME[c.sec]) || '';
      if (S.playing) { const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (S.song === a) pause(); }); }
      ui(true);
    }, { once: true });
    a.src = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }));
  }).catch(fail);
}
if (builtinEl) {
  wireSong(builtinEl);
  builtinEl.addEventListener('error', () => {
    // a file that will not play straight from the host may still play from memory
    if (!whole && /^https?:$/.test(location.protocol)) wholeSong(true); else if (whole !== 1) noBuiltin();
  });
  builtinEl.addEventListener('loadedmetadata', checkSeekable);
  builtinEl.addEventListener('canplay', checkSeekable);
}

$id('songbtn').addEventListener('click', () => {
  if (S.song && !S.builtin && builtinOK) {            // back to the song that ships with the page
    pause(); S.song.pause(); try { URL.revokeObjectURL(S.song.src); } catch (e) { /* ignore */ }
    useBuiltin(); seekTo(0); syncMsg('Back to the original song and its timings.');
  } else $id('songfile').click();
});
$id('songfile').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  pause(); if (S.syncing) stopSync(false);
  if (S.song && !S.builtin) { try { URL.revokeObjectURL(S.song.src); } catch (err) { /* ignore */ } }
  const a = new Audio(); a.preload = 'auto'; a.src = URL.createObjectURL(f);
  wireSong(a);
  a.addEventListener('loadedmetadata', () => {
    S.song = a; S.builtin = false; S.hold = false;
    loadTaps(); retime(); applySound();
    const b = $id('songbtn');
    b.textContent = builtinOK ? 'Back to the original song' : 'Song: ' + (f.name.length > 18 ? f.name.slice(0, 16) + '…' : f.name); b.title = f.name;
    seekTo(0); syncMsg();
  }, { once: true });
  a.addEventListener('error', () => { syncMsg('That file could not be played.'); if (S.song === a) { S.song = null; S.builtin = false; if (builtinOK) useBuiltin(); else { retime(); applySound(); } seekTo(0); } });
  e.target.value = '';
});

// ---------- timing by hand (tap along) ----------
const syncrow = $id('syncrow');
function showSync(v) { syncrow.hidden = !v; App.classList.toggle('sync', v); FX.resize(); if (!S.playing) renderStill(); }
$id('syncbtn').addEventListener('click', () => { showSync(syncrow.hidden); syncMsg(); });
$id('tap').addEventListener('click', () => { if (S.syncing) tap(); else startSync(); });
$id('syncdone').addEventListener('click', () => { if (S.syncing) stopSync(true); else showSync(false); });
function tapCount() { let k = 0; const t = S.taps || []; while (k < t.length && typeof t[k] === 'number') k++; return k; }
function syncMsg(extra) {
  const m = $id('syncmsg'); const n = CUES.length;
  $id('tap').textContent = S.syncing ? 'Tap: next line' : 'Start tapping';
  $id('tap').disabled = !S.song;
  $id('syncdone').textContent = S.syncing ? 'Stop and save' : 'Close';
  if (extra) { m.textContent = extra; return; }
  if (S.syncing) {
    const nx = CUES[S.idx + 1];
    const name = (x) => x ? (x.t ? '“' + x.t + '”' : '[' + (x.dir || x.title || SEC_NAME[x.sec]) + ']') : 'the end';
    m.textContent = `${S.idx + 1}/${n}. Tap the moment this starts: ${name(nx)}  (← undoes)`;
  } else if (!S.song) m.textContent = 'No song is loaded. Choose an audio file to time the lines to it.';
  else {
    const k = tapCount(); const baked = S.builtin && BAKED;
    if (k > 1) m.textContent = `${k} of ${n} lines use your own tapped timings. Reset timings to ${baked ? 'go back to the built-in ones' : 'clear them'}.`;
    else if (baked) m.textContent = 'Every line is already timed to the song. To retime by hand, press Start and tap Space as each line begins.';
    else m.textContent = 'Press Start, then tap Space the moment each line begins. Untimed lines stretch to fit the song.';
  }
}
function startSync() {
  if (!S.song || S.free) return;
  S.syncing = true; S.taps = [0];
  if (!S.started) begin();
  S.ended = false; S.T = 0; S.song.currentTime = 0;
  CUES[0].start = 0; CUES[0].d = CUES[0].base.d * S.syncK;
  S.playing = true; enter(0, 'jump'); play(); syncMsg();
}
function tap() {
  if (!S.syncing || !S.song) return;
  const i = S.idx + 1; if (i >= CUES.length) { stopSync(true); return; }
  const t = Math.max(S.song.currentTime, CUES[S.idx].start + 0.1);
  S.taps[i] = +t.toFixed(3); CUES[i].start = t; CUES[i].d = CUES[i].base.d * S.syncK; CUES[i].words = null; CUES[i].skip = false;
  S.T = t; enter(i, 'seq'); syncMsg();
  if (i === CUES.length - 1) stopSync(true);
}
function undoTap() {
  if (!S.syncing || S.idx < 1) return;
  const i = S.idx - 1; S.taps.length = i + 1;
  S.T = CUES[i].start; S.song.currentTime = S.T; enter(i, 'jump'); syncMsg();
}
function stopSync(save) {
  S.syncing = false;
  if (save && S.taps && S.taps.length > 1) {
    const ok = saveTaps(); const k = S.taps.length;
    retime(); syncMsg(`Saved ${k} of ${CUES.length} line timings${ok ? ' in this browser' : ''}. Use Copy timings to keep them anywhere.`);
  } else { if (!save) loadTaps(); retime(); syncMsg(); }
  S.idx = cueAt(S.T);
}
$id('cleart').addEventListener('click', () => {
  if (S.syncing) stopSync(false);
  S.taps = null; store.del(); retime();
  syncMsg(S.builtin && BAKED ? 'Back to the built-in timings.' : 'Timings cleared. Lines now stretch evenly across the song.');
  if (!S.playing && S.started) seekTo(S.T);
});
$id('copyt').addEventListener('click', () => {
  if (tapCount() < 2) { syncMsg('Nothing to copy yet: tap along first, or paste timings.'); return; }
  const txt = JSON.stringify({ v: 2, n: CUES.length, dur: +songDur().toFixed(2), taps: S.taps });
  const fallback = () => openDlg('Copy these timings and keep them somewhere safe:', txt, false);
  try { navigator.clipboard.writeText(txt).then(() => syncMsg('Timings copied to the clipboard.'), fallback); } catch (e) { fallback(); }
});
$id('pastet').addEventListener('click', () => openDlg('Paste timings copied from this page earlier:', '', true));
// small in-page dialog (no browser prompts in sandboxed pages)
let dlgPaste = false;
function openDlg(msg, text, paste) {
  dlgPaste = paste; const d = $id('dlg'); d.querySelector('p').textContent = msg;
  const ta = $id('dlgtext'); ta.value = text; ta.readOnly = !paste;
  $id('dlgok').textContent = paste ? 'Use timings' : 'Done'; $id('dlgno').hidden = !paste;
  d.hidden = false; ta.focus(); if (!paste) ta.select();
}
function closeDlg() { $id('dlg').hidden = true; }
$id('dlgno').addEventListener('click', closeDlg);
$id('dlgok').addEventListener('click', () => {
  if (!dlgPaste) { closeDlg(); return; }
  try {
    const v = JSON.parse($id('dlgtext').value.trim());
    const taps = Array.isArray(v) ? v : v && v.taps;
    if (!Array.isArray(taps) || taps.length < 2 || !taps.every((x) => typeof x === 'number' && isFinite(x) && x >= 0)) throw new Error('bad');
    if (!S.song) { $id('dlg').querySelector('p').textContent = 'Timings need a song to follow. Choose an audio file first.'; return; }
    S.taps = taps.slice(0, CUES.length); saveTaps();
    closeDlg(); retime(); syncMsg(`Loaded ${S.taps.length} line timings.`); if (!S.playing && S.started) seekTo(S.T);
  } catch (e) { $id('dlg').querySelector('p').textContent = 'Those don’t look like timings from this page. Paste the whole copied text.'; }
});

// ---------- boot ----------
async function boot() {
  L.back = $id('back'); L.scene = $id('scene'); L.inserts = $id('inserts'); L.hud = $id('hud'); L.flash = $id('flash');
  Cam.node = $id('cam');
  installDefs($id('defs'));
  HUD.build();
  FX.init($id('fx'));
  try {
    await Promise.race([
      Promise.all(["700 40px Cinzel", "900 40px Cinzel", "700 24px 'Comic Neue'", "40px Bangers"].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (e) { /* fall back to system fonts */ }
  if (builtinOK && (!builtinEl.error || whole === 1)) { useBuiltin(); checkSeekable(); } else { builtinOK = false; retime(); }
  // poster: the title card, settled
  S.idx = 0; rebuild(CUES[0], false); S.scene.cue(S.st, CUES[0], { seek: true, dur: CUES[0].d, elapsed: 0 });
  warm(1.2);
  App.classList.add('paused-anim');
  ui(true);
  requestAnimationFrame(frame);
}
// debug and test handle; free(true) runs the timeline without the audio clock
window.__dvd = { S, CUES, BAKED, seekTo, play, pause, renderStill, warm, retime, Music, STYLES,
  free(v = true) { S.free = v; if (v && S.song) S.song.pause(); } };
boot();
