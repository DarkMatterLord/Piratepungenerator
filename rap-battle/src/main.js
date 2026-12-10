// ===== player: timeline clock, scene switching, controls, song + tap sync =====
const App = $id('app');
const CUES = buildScript();
const SEC_NAME = ['Title', 'Round 1 · The God of Destruction', 'Round 2 · The Couch Cat', 'Round 3 · The God of Destruction', 'Final Round · The Couch Cat', 'Outro'];
const SEC_KIND = ['n', 'g', 'c', 'g', 'c', 'n'];
const STORE_KEY = 'dvd.timings.v1';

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
  song: null, songName: '', taps: null, syncing: false, syncK: 1, music: true, caps: true, scrubF: null };

// ---------- storage (sandboxed pages may refuse it) ----------
const store = {
  get() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; } },
  set(v) { try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del() { try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ } },
};

// ---------- timeline ----------
function retime() {
  const n = CUES.length; const base = CUES.map((c) => c.base.d); const baseTotal = base.reduce((a, b) => a + b, 0);
  const dur = S.song && isFinite(S.song.duration) && S.song.duration > 1 ? S.song.duration : 0;
  if (!dur) { let t = 0; CUES.forEach((c, i) => { c.start = t; c.d = base[i]; t += base[i]; }); }
  else {
    const taps = S.taps || []; const starts = [];
    let m = -1; for (let i = 0; i < n; i++) { if (typeof taps[i] === 'number') m = i; else break; }
    if (m < 1) { const k = dur / baseTotal; let t = 0; for (let i = 0; i < n; i++) { starts.push(t); t += base[i] * k; } }
    else {
      for (let i = 0; i <= m; i++) starts.push(i ? Math.max(taps[i], starts[i - 1] + 0.1) : 0);
      const restBase = base.slice(m).reduce((a, b) => a + b, 0);
      const k = clamp((dur - starts[m]) / restBase, 0.35, 4);
      for (let i = m + 1; i < n; i++) starts.push(starts[i - 1] + base[i - 1] * (i - 1 >= m ? k : 1));
    }
    CUES.forEach((c, i) => { c.start = starts[i]; c.d = Math.max(0.2, (i < n - 1 ? starts[i + 1] : Math.max(dur, starts[i] + base[i])) - starts[i]); });
    S.syncK = dur / baseTotal;
  }
  S.total = CUES[n - 1].start + CUES[n - 1].d;
  drawSections();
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
  if (anim) flash(c.sc === 'comic' || c.sc === 'end' ? '#fffaf0' : '#05020c', 1, 0.55);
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
  $id('where').textContent = SEC_NAME[c.sec] || '';
}
function setMusic() {
  const c = CUES[S.idx]; if (!c || !Music.ctx) return;
  Music.play(S.song ? 'none' : c.mus);
}
function progressOf(c) { return clamp((S.T - c.start) / c.d, 0, 1); }
function renderStill() {
  const c = CUES[S.idx]; if (!c || !S.scene) return;
  try { S.scene.update(S.st, 0, { p: progressOf(c), t: S.T }); } catch (e) { console.error(e); }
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
function play() {
  if (!S.started) {
    S.started = true; Music.start(); Music.setOn(S.music);
    $id('start').classList.add('gone');
    S.T = 0; if (S.song) S.song.currentTime = 0;
    S.playing = true; enter(0, 'jump');
  } else if (S.ended) { S.ended = false; $id('start').classList.add('gone'); S.playing = true; seekTo(0); }
  S.playing = true;
  App.classList.add('playing'); App.classList.remove('paused-anim');
  $id('play').setAttribute('aria-label', 'Pause');
  Music.resume(); setMusic();
  if (S.song) { const pr = S.song.play(); if (pr && pr.catch) pr.catch(() => pause()); }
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
  if (!S.started) { S.started = true; Music.start(); Music.setOn(S.music); $id('start').classList.add('gone'); App.classList.add('paused-anim'); }
  S.ended = false; $id('start').classList.add('gone');
  S.T = clamp(t, 0, Math.max(0, S.total - 0.05));
  if (S.song) { try { S.song.currentTime = S.T; } catch (e) { /* not seekable yet */ } }
  enter(cueAt(S.T), 'jump');
  renderStill();
}
function nextLine() {
  if (S.syncing) { tap(); return; }
  const i = Math.min(CUES.length - 1, S.idx + 1);
  if (S.playing && i === S.idx + 1) { S.T = CUES[i].start; if (S.song) S.song.currentTime = S.T; enter(i, 'seq'); }
  else seekTo(CUES[i].start);
}
function prevLine() {
  if (S.syncing) { undoTap(); return; }
  const c = CUES[S.idx];
  const i = c && S.T - c.start > 1.5 ? S.idx : Math.max(0, S.idx - 1);
  seekTo(CUES[i].start);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const rdt = Math.min(0.1, (now - last) / 1000); last = now;
  let dt = 0;
  if (S.scrubF != null) { const f = S.scrubF; S.scrubF = null; seekTo(f * S.total); }
  if (S.playing) {
    if (S.song) { const nt = S.song.currentTime; dt = clamp(nt - S.T, 0, 0.1); S.T = nt; }
    else { dt = rdt * S.speed; S.T += dt; }
    if (!S.syncing && S.T >= S.total) { S.T = S.total; finish(); }
  }
  if (!S.syncing && S.idx >= 0) while (S.idx + 1 < CUES.length && CUES[S.idx + 1].start <= S.T) enter(S.idx + 1, 'seq');
  const c = CUES[S.idx];
  if (c && dt > 0) {
    Tweens.update(dt);
    try { S.scene.update(S.st, dt, { p: progressOf(c), t: S.T }); } catch (e) { console.error(e); }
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
$id('speed').addEventListener('change', (e) => { S.speed = +e.target.value || 1; });
function setToggle(id, on) { const b = $id(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
function toggleMusic() { S.music = !S.music; setToggle('music', S.music); Music.setOn(S.music); }
function toggleCaps() { S.caps = !S.caps; setToggle('caps', S.caps); HUD.setCapsVisible(S.caps); }
$id('music').addEventListener('click', toggleMusic);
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
document.addEventListener('visibilitychange', () => { if (document.hidden && S.playing && !S.song) pause(); });
window.addEventListener('resize', () => { FX.resize(); if (!S.playing) renderStill(); });

// ---------- your own song ----------
$id('songbtn').addEventListener('click', () => $id('songfile').click());
$id('songfile').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  if (S.song) { S.song.pause(); URL.revokeObjectURL(S.song.src); }
  pause();
  const a = new Audio(); a.preload = 'auto'; a.src = URL.createObjectURL(f);
  S.song = a; S.songName = f.name;
  const b = $id('songbtn'); b.textContent = 'Song: ' + (f.name.length > 18 ? f.name.slice(0, 16) + '…' : f.name); b.title = f.name;
  a.addEventListener('loadedmetadata', () => {
    const saved = store.get();
    S.taps = saved && saved.n === CUES.length && Array.isArray(saved.taps) ? saved.taps : null;
    retime();
    $id('syncbtn').disabled = false; $id('speed').disabled = true;
    seekTo(0); syncMsg();
  });
  a.addEventListener('ended', () => { if (S.syncing) stopSync(true); finish(); });
  a.addEventListener('error', () => { $id('where').textContent = 'That file could not be played.'; S.song = null; retime(); });
  e.target.value = '';
});

// ---------- tap sync ----------
const syncrow = $id('syncrow');
function showSync(v) { syncrow.hidden = !v; App.classList.toggle('sync', v); FX.resize(); if (!S.playing) renderStill(); }
$id('syncbtn').addEventListener('click', () => { showSync(syncrow.hidden); syncMsg(); });
$id('tap').addEventListener('click', () => { if (S.syncing) tap(); else startSync(); });
$id('syncdone').addEventListener('click', () => { if (S.syncing) stopSync(true); else showSync(false); });
function syncMsg(extra) {
  const m = $id('syncmsg'); const n = CUES.length;
  $id('tap').textContent = S.syncing ? 'Tap: next line' : 'Start tapping';
  $id('syncdone').textContent = S.syncing ? 'Stop and save' : 'Close';
  if (extra) { m.textContent = extra; return; }
  if (S.syncing) {
    const c = CUES[S.idx], nx = CUES[S.idx + 1];
    const name = (x) => x ? (x.t ? '“' + x.t + '”' : '[' + (x.dir || x.title || SEC_NAME[x.sec]) + ']') : 'the end';
    m.textContent = `${S.idx + 1}/${n}. Tap the moment this starts: ${name(nx)}  (← undoes)`;
  } else {
    const k = S.taps ? S.taps.filter((x) => typeof x === 'number').length : 0;
    m.textContent = k > 1 ? `${k} of ${n} lines are timed to this song. Start tapping to redo them.` : 'Press Start, then tap Space the moment each line begins. Untimed lines stretch to fit the song.';
  }
}
function startSync() {
  if (!S.song) return;
  S.syncing = true; S.taps = [0];
  if (!S.started) { S.started = true; Music.start(); Music.setOn(S.music); $id('start').classList.add('gone'); }
  S.ended = false; S.T = 0; S.song.currentTime = 0;
  CUES[0].start = 0; CUES[0].d = CUES[0].base.d * S.syncK;
  S.playing = true; enter(0, 'jump'); play(); syncMsg();
}
function tap() {
  if (!S.syncing || !S.song) return;
  const i = S.idx + 1; if (i >= CUES.length) { stopSync(true); return; }
  const t = Math.max(S.song.currentTime, CUES[S.idx].start + 0.1);
  S.taps[i] = +t.toFixed(3); CUES[i].start = t; CUES[i].d = CUES[i].base.d * S.syncK;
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
    const ok = store.set({ v: 1, n: CUES.length, taps: S.taps });
    retime(); syncMsg(`Saved ${S.taps.length} of ${CUES.length} line timings${ok ? ' in this browser' : ''}. Use Copy timings to keep them anywhere.`);
  } else { retime(); syncMsg(); }
  S.idx = cueAt(S.T);
}
$id('cleart').addEventListener('click', () => { S.taps = null; store.del(); retime(); syncMsg('Timings cleared. Lines now stretch evenly across the song.'); if (!S.playing) seekTo(S.T); });
$id('copyt').addEventListener('click', () => {
  const txt = JSON.stringify({ v: 1, n: CUES.length, taps: S.taps || [] });
  if (!S.taps || S.taps.length < 2) { syncMsg('Nothing to copy yet: tap along first, or paste timings.'); return; }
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
    S.taps = taps.slice(0, CUES.length); store.set({ v: 1, n: CUES.length, taps: S.taps });
    closeDlg(); retime(); syncMsg(`Loaded ${S.taps.length} line timings.`); if (!S.playing) seekTo(S.T);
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
  retime();
  // poster: the title card, settled
  S.idx = 0; rebuild(CUES[0], false); S.scene.cue(S.st, CUES[0], { seek: true, dur: CUES[0].d, elapsed: 0 });
  warm(1.2);
  App.classList.add('paused-anim');
  ui(true);
  requestAnimationFrame(frame);
}
window.__dvd = { S, CUES, seekTo, play, pause, renderStill, warm, Music, STYLES };
boot();
