// ===== procedural soundtrack + sound effects (Web Audio, no samples) =====
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const NOTE = (n) => { // 'D2', 'Bb3', 'F#4'
  const m = /^([A-G])([b#]?)(-?\d)$/.exec(n); if (!m) return 440;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return mtof(12 * (+m[3] + 1) + base);
};
const chord = (s) => s.split(' ').map(NOTE);

const Music = {
  ctx: null, master: null, mus: null, sfxBus: null, rev: null, noise: null,
  on: true, style: null, step: 0, next: 0, timer: null, running: false,
  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = this.ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(ctx.destination);
    this.master = ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(comp);
    this.mus = ctx.createGain(); this.mus.gain.value = 0.5; this.mus.connect(this.master);
    this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = 0.6; this.sfxBus.connect(this.master);
    // reverb from generated impulse
    const len = ctx.sampleRate * 2.4; const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    this.rev = ctx.createConvolver(); this.rev.buffer = ir; const rg = ctx.createGain(); rg.gain.value = 0.32; this.rev.connect(rg); rg.connect(this.master);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noise = nb;
  },
  styleGain: 1,
  fxOn: true, fxLevel: 0.6,
  // the synthesized score and the sound effects have separate switches
  setOn(v) { this.on = v; if (this.mus) this.mus.gain.setTargetAtTime(v ? 0.5 * this.styleGain : 0, this.ctx.currentTime, 0.05); },
  setFx(v, level) { this.fxOn = v; if (level != null) this.fxLevel = level; if (this.sfxBus) this.sfxBus.gain.setTargetAtTime(v ? this.fxLevel : 0, this.ctx.currentTime, 0.05); },
  start() { if (!this.ctx) this.init(); if (!this.ctx) return; this.ctx.resume?.(); this.running = true; if (!this.timer) this.timer = setInterval(() => this.tick(), 25); },
  pause() { this.running = false; if (this.ctx && this.ctx.state === 'running') this.ctx.suspend?.(); },
  resume() { this.running = true; if (this.ctx) this.ctx.resume?.(); },
  play(style) {
    if (!this.ctx) return;
    if (style === this.styleName) return;
    this.styleName = style; this.style = STYLES[style] || null; this.step = 0; this.next = this.ctx.currentTime + 0.05;
    // even out loudness between the orchestral and the jazz/funk styles
    this.styleGain = { jazz: 1.9, jazzIntro: 1.8, relaxed: 1.7, dance: 1.8, outro: 1.8, godWar: 0.85, cold: 0.9 }[style] || 1;
    if (this.on) this.mus.gain.setTargetAtTime(0.5 * this.styleGain, this.ctx.currentTime, 0.25);
  },
  tick() {
    if (!this.running || !this.ctx || !this.style) return;
    const S = this.style; const spb = 60 / S.bpm / 4;
    while (this.next < this.ctx.currentTime + 0.14) {
      const st = this.step; let t = this.next;
      if (S.swing && st % 2 === 1) t += spb * S.swing;
      try { S.fn(st, t, spb); } catch (e) { console.error(e); }
      this.step++; this.next += spb;
    }
  },
  // ---- voices ----
  env(g, t, a, peak, d, sustain = 0.0001) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(sustain, 0.0001), t + a + d);
  },
  out(node, wet = 0, bus) { node.connect(bus || this.mus); if (wet) { const s = this.ctx.createGain(); s.gain.value = wet; node.connect(s); s.connect(this.rev); } },
  osc(type, f, t, dur) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + 0.05); return o; },
  nz(t, dur) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); return s; },
  filt(type, f, q = 0.7) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; },
  kick(t, v = 1, bus) { const o = this.osc('sine', 150, t, 0.5); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); const g = this.ctx.createGain(); this.env(g, t, 0.003, v, 0.42); o.connect(g); this.out(g, 0, bus); },
  snare(t, v = 1, wet = 0.15) { const n = this.nz(t, 0.25); const f = this.filt('bandpass', 1900, 0.6); const g = this.ctx.createGain(); this.env(g, t, 0.002, v * 0.55, 0.17); n.connect(f); f.connect(g); this.out(g, wet);
    const o = this.osc('triangle', 190, t, 0.15); const g2 = this.ctx.createGain(); this.env(g2, t, 0.002, v * 0.35, 0.09); o.connect(g2); this.out(g2); },
  clap(t, v = 1) { for (let i = 0; i < 3; i++) { const tt = t + i * 0.011; const n = this.nz(tt, 0.12); const f = this.filt('bandpass', 1300, 1.2); const g = this.ctx.createGain(); this.env(g, tt, 0.001, v * 0.4, i === 2 ? 0.16 : 0.03); n.connect(f); f.connect(g); this.out(g, 0.2); } },
  hat(t, v = 1, open = false) { const n = this.nz(t, 0.3); const f = this.filt('highpass', 7200); const g = this.ctx.createGain(); this.env(g, t, 0.001, v * 0.18, open ? 0.22 : 0.04); n.connect(f); f.connect(g); this.out(g); },
  ride(t, v = 1) { const n = this.nz(t, 0.5); const f = this.filt('bandpass', 7600, 0.9); const g = this.ctx.createGain(); this.env(g, t, 0.001, v * 0.12, 0.38); n.connect(f); f.connect(g); this.out(g, 0.1);
    const o = this.osc('sine', 3300, t, 0.4); const g2 = this.ctx.createGain(); this.env(g2, t, 0.001, v * 0.025, 0.3); o.connect(g2); this.out(g2); },
  brush(t, v = 1) { const n = this.nz(t, 0.3); const f = this.filt('bandpass', 2600, 0.5); const g = this.ctx.createGain(); this.env(g, t, 0.03, v * 0.12, 0.14); n.connect(f); f.connect(g); this.out(g); },
  bass(t, f, d, kind = 'sub', v = 1) {
    const g = this.ctx.createGain(); const lp = this.filt('lowpass', kind === 'funk' ? 300 : kind === 'upright' ? 900 : 520, kind === 'funk' ? 6 : 0.8);
    if (kind === 'funk') { lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1900, t + 0.02); lp.frequency.exponentialRampToValueAtTime(420, t + 0.18); }
    const o = this.osc(kind === 'sub' ? 'triangle' : 'sawtooth', f, t, d + 0.1); o.connect(lp);
    if (kind === 'sub') { const o2 = this.osc('sine', f / 2, t, d + 0.1); o2.connect(lp); }
    this.env(g, t, kind === 'upright' ? 0.01 : 0.008, v * (kind === 'funk' ? 0.42 : 0.5), d * (kind === 'upright' ? 0.9 : 1));
    lp.connect(g); this.out(g);
  },
  pad(t, freqs, d, v = 1, bright = 900, wet = 0.5, trem = 0) {
    for (const f of freqs) for (const det of [-7, 7]) {
      const o = this.osc('sawtooth', f, t, d + 0.8); o.detune.value = det; const lp = this.filt('lowpass', bright); const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.05, t + Math.min(0.5, d * 0.4)); g.gain.setValueAtTime(v * 0.05, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.7);
      if (trem) { const l = this.osc('sine', trem, t, d + 0.8); const lg = this.ctx.createGain(); lg.gain.value = v * 0.03; l.connect(lg); lg.connect(g.gain); }
      o.connect(lp); lp.connect(g); this.out(g, wet);
    }
  },
  choir(t, freqs, d, v = 1) {
    for (const f of freqs) {
      const o = this.osc('sawtooth', f, t, d + 0.8); const vib = this.osc('sine', 5.2, t, d + 0.8); const vg = this.ctx.createGain(); vg.gain.value = f * 0.006; vib.connect(vg); vg.connect(o.frequency);
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.06, t + 0.6); g.gain.setValueAtTime(v * 0.06, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.8);
      for (const fr of [720, 1150]) { const b = this.filt('bandpass', fr, 6); o.connect(b); b.connect(g); }
      this.out(g, 0.7);
    }
  },
  brass(t, freqs, d, v = 1) {
    for (const f of freqs) {
      const o = this.osc('sawtooth', f, t, d + 0.3); const lp = this.filt('lowpass', 400, 1.5); const g = this.ctx.createGain();
      lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(2600, t + 0.06); lp.frequency.exponentialRampToValueAtTime(900, t + d);
      this.env(g, t, 0.02, v * 0.09, d); o.connect(lp); lp.connect(g); this.out(g, 0.35);
    }
  },
  piano(t, freqs, v = 1, d = 1.1) {
    for (const f of freqs) {
      const o = this.osc('triangle', f, t, d); const o2 = this.osc('sine', f * 2, t, d); const g = this.ctx.createGain(); const g2 = this.ctx.createGain();
      this.env(g, t, 0.004, v * 0.09, d); this.env(g2, t, 0.004, v * 0.03, d * 0.5); o.connect(g); o2.connect(g2); this.out(g, 0.2); this.out(g2, 0.2);
    }
  },
  bell(t, f, v = 1) { for (const [m, a] of [[1, 1], [2.76, 0.4], [5.4, 0.18]]) { const o = this.osc('sine', f * m, t, 1.6); const g = this.ctx.createGain(); this.env(g, t, 0.002, v * 0.05 * a, 1.5); o.connect(g); this.out(g, 0.6); } },
  taiko(t, v = 1) { const o = this.osc('sine', 95, t, 0.9); o.frequency.exponentialRampToValueAtTime(46, t + 0.3); const g = this.ctx.createGain(); this.env(g, t, 0.004, v * 0.9, 0.75); o.connect(g); this.out(g, 0.35);
    const n = this.nz(t, 0.2); const lp = this.filt('lowpass', 420); const g2 = this.ctx.createGain(); this.env(g2, t, 0.002, v * 0.4, 0.18); n.connect(lp); lp.connect(g2); this.out(g2, 0.3); },
  clav(t, freqs, v = 1) { for (const f of freqs) { const o = this.osc('square', f, t, 0.2); const b = this.filt('bandpass', 1400, 2); const g = this.ctx.createGain(); this.env(g, t, 0.002, v * 0.07, 0.13); o.connect(b); b.connect(g); this.out(g, 0.1); } },
  bone(t, f, d, v = 1) { // muted trombone "wah"
    const o = this.osc('sawtooth', f, t, d + 0.2); const lp = this.filt('lowpass', 500, 4); const g = this.ctx.createGain();
    lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(1600, t + d * 0.4); lp.frequency.linearRampToValueAtTime(500, t + d);
    const vib = this.osc('sine', 5.5, t, d + 0.2); const vg = this.ctx.createGain(); vg.gain.value = f * 0.012; vib.connect(vg); vg.connect(o.frequency);
    this.env(g, t, 0.04, v * 0.16, d); o.connect(lp); lp.connect(g); this.out(g, 0.3);
  },
  // ---- one-shot sound effects ----
  sfx(name, v = 1) {
    if (!this.ctx || !this.fxOn || !this.running) return;
    const t = this.ctx.currentTime + 0.01; const B = this.sfxBus;
    const nzf = (type, f, q, a, peak, d, sweepTo) => { const n = this.nz(t, a + d + 0.1); const fl = this.filt(type, f, q); if (sweepTo) fl.frequency.exponentialRampToValueAtTime(sweepTo, t + a + d); const g = this.ctx.createGain(); this.env(g, t, a, peak * v, d); n.connect(fl); fl.connect(g); g.connect(B); const s = this.ctx.createGain(); s.gain.value = 0.4; g.connect(s); s.connect(this.rev); };
    const tone = (type, f1, f2, a, peak, d) => { const o = this.osc(type, f1, t, a + d); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); const g = this.ctx.createGain(); this.env(g, t, a, peak * v, d); o.connect(g); g.connect(B); };
    switch (name) {
      case 'thunder': nzf('lowpass', 900, 0.5, 0.02, 0.7, 1.8, 120); tone('sine', 60, 35, 0.02, 0.4, 1.2); break;
      case 'crack': nzf('highpass', 2000, 0.7, 0.001, 0.6, 0.18); break;
      case 'boom': this.kick(t, 1.2 * v, B); nzf('lowpass', 600, 0.5, 0.005, 0.8, 1.2, 80); break;
      case 'hakai': tone('sawtooth', 120, 900, 0.5, 0.06, 0.6); nzf('bandpass', 400, 2, 0.4, 0.5, 0.6, 4000); break;
      case 'whoosh': nzf('bandpass', 300, 1.2, 0.15, 0.5, 0.45, 3000); break;
      case 'pop': tone('sine', 500, 1100, 0.002, 0.35, 0.09); break;
      case 'boing': { const o = this.osc('sine', 180, t, 0.6); o.frequency.linearRampToValueAtTime(520, t + 0.12); o.frequency.linearRampToValueAtTime(240, t + 0.5); const l = this.osc('sine', 18, t, 0.6); const lg = this.ctx.createGain(); lg.gain.value = 40; l.connect(lg); lg.connect(o.frequency); const g = this.ctx.createGain(); this.env(g, t, 0.005, 0.3 * v, 0.5); o.connect(g); g.connect(B); break; }
      case 'slide': tone('sine', 400, 1500, 0.02, 0.25, 0.5); break;
      case 'slidedown': tone('sine', 1400, 300, 0.02, 0.25, 0.6); break;
      case 'ding': tone('sine', 1320, 0, 0.002, 0.3, 1.0); tone('sine', 3640, 0, 0.002, 0.1, 0.6); break;
      case 'page': nzf('bandpass', 1800, 0.6, 0.06, 0.35, 0.3, 5000); break;
      case 'snap': nzf('bandpass', 2600, 3, 0.001, 0.9, 0.06); break;
      case 'clap': this.clap(t, 1.4 * v); break;
      case 'stinger': this.brass(t, chord('D3 A3 D4 F4'), 1.2, 2.2 * v); this.taiko(t, 1.2 * v); nzf('highpass', 5000, 0.5, 0.01, 0.4, 1.6); break;
      case 'punt': this.kick(t, 0.7 * v, B); tone('square', 300, 120, 0.002, 0.08, 0.12); break;
      case 'scratch': for (let i = 0; i < 4; i++) { const tt = t + i * 0.09; const n = this.nz(tt, 0.08); const f = this.filt('bandpass', 3000 + i * 300, 2); const g = this.ctx.createGain(); this.env(g, tt, 0.005, 0.25 * v, 0.06); n.connect(f); f.connect(g); g.connect(B); } break;
      case 'shimmer': for (let i = 0; i < 6; i++) this.bell(t + i * 0.06, NOTE(['A5', 'C6', 'E6', 'A6', 'C7', 'E7'][i]), 1.2 * v); break;
      case 'heartbeat': this.kick(t, 0.6 * v, B); this.kick(t + 0.18, 0.45 * v, B); break;
      case 'gulp': tone('sine', 300, 120, 0.01, 0.3, 0.15); break;
      case 'yawn': tone('sawtooth', 220, 140, 0.2, 0.05, 1.0); break;
      default: break;
    }
  },
};

// ---- styles (16 steps per bar) ----
const STY = {
  bar: (st) => Math.floor(st / 16), pos: (st) => st % 16,
};
const DM = [chord('D3 F3 A3'), chord('Bb2 D3 F3'), chord('G2 Bb2 D3'), chord('A2 C#3 E3')];
const DMroot = ['D2', 'Bb1', 'G1', 'A1'].map(NOTE);
const JAZZ = [{ c: chord('G3 Bb3 D4 F4'), w: ['G2', 'A2', 'Bb2', 'B2'] }, { c: chord('C3 E3 Bb3 D4'), w: ['C3', 'Bb2', 'A2', 'G2'] },
  { c: chord('F3 A3 C4 E4'), w: ['F2', 'G2', 'A2', 'C3'] }, { c: chord('D3 F#3 C4 Eb4'), w: ['D3', 'C3', 'A2', 'F#2'] }];
const FUNKRIFF = [[0, 'E2', 2], [3, 'E2', 1], [4, 'E3', 1], [6, 'G2', 2], [8, 'A2', 2], [10, 'B2', 1], [11, 'D3', 1], [12, 'E2', 2], [14, 'D3', 1], [15, 'B2', 1]];
const STYLES = {
  godIntro: { bpm: 72, fn(st, t, spb) {
    const M = Music, b = STY.bar(st) % 4, p = STY.pos(st);
    if (p === 0) { M.pad(t, DM[b], spb * 16, 1.2, 700, 0.6); M.choir(t, DM[b].map((f) => f * 2), spb * 15, 0.9); M.taiko(t, 0.9); }
    if (b === 3 && p >= 8 && p % 2 === 0) M.taiko(t, 0.25 + p * 0.03);
    if (b >= 2 && p === 0) M.brass(t, DM[b].map((f) => f * 2), spb * 12, 1);
    if (p % 4 === 2) M.bell(t, DM[b][(p / 4 | 0) % 3] * 4, 0.6);
  } },
  god: { bpm: 84, fn(st, t, spb) {
    const M = Music, b = STY.bar(st) % 4, p = STY.pos(st);
    if (p === 0) { M.pad(t, DM[b], spb * 16, 0.9, 800, 0.5); M.choir(t, [DM[b][0] * 2, DM[b][2] * 2], spb * 15, 0.5); }
    if (p === 0 || p === 7 || p === 10) M.kick(t, p === 0 ? 1 : 0.8);
    if (p === 4 || p === 12) { M.snare(t, 0.9); M.clap(t, 0.5); }
    if (p % 2 === 0) M.hat(t, p % 4 === 0 ? 0.8 : 0.5, p === 14);
    if (p === 0 || p === 3 || p === 10) M.bass(t, DMroot[b] * (p === 3 ? 2 : 1), spb * (p === 0 ? 3 : 2), 'sub', 1);
    if (p === 0 && b % 2 === 0) M.brass(t, DM[b].map((f) => f * 2), spb * 3, 1.1);
    if ((b === 1 || b === 3) && p % 2 === 1) M.bell(t, DM[b][(p >> 1) % 3] * 4, 0.35);
  } },
  godWar: { bpm: 90, fn(st, t, spb) {
    const M = Music, b = STY.bar(st) % 4, p = STY.pos(st);
    const C = [chord('D3 F3 A3'), chord('Bb2 D3 F3'), chord('C3 E3 G3'), chord('A2 C#3 E3')]; const Rt = ['D2', 'Bb1', 'C2', 'A1'].map(NOTE);
    if (p === 0) M.pad(t, C[b], spb * 16, 1.1, 1200, 0.45, 9);
    if ([0, 3, 8, 11, 14].includes(p)) M.taiko(t, p === 0 || p === 8 ? 1 : 0.6);
    if (p === 0 || p === 10) M.kick(t, 1);
    if (p === 4 || p === 12) { M.snare(t, 1); M.clap(t, 0.7); }
    M.hat(t, p % 4 === 0 ? 0.6 : 0.3);
    if (p % 4 === 0) M.bass(t, Rt[b], spb * 3, 'sub', 1.1);
    if (p === 0 || p === 6 || p === 12) M.brass(t, C[b].map((f) => f * 2), spb * 2, 1.2);
  } },
  godRage: { bpm: 96, fn(st, t, spb) {
    const M = Music, b = STY.bar(st) % 4, p = STY.pos(st);
    const C = [chord('D3 F3 A3 D4'), chord('Bb2 D3 F3 Bb3'), chord('C3 E3 G3 C4'), chord('A2 C#3 E3 A3')]; const Rt = ['D2', 'Bb1', 'C2', 'A1'].map(NOTE);
    if (p === 0) { M.pad(t, C[b], spb * 16, 1.3, 1800, 0.45, 12); M.choir(t, C[b].map((f) => f * 2), spb * 15, 0.9); }
    if (p % 4 === 0 || p === 14) M.taiko(t, 0.9);
    if (p % 4 === 0 || p === 7) M.kick(t, 1);
    if (p === 4 || p === 12) { M.snare(t, 1.1); M.clap(t, 0.8); }
    M.hat(t, 0.5);
    if (p % 2 === 0) M.bass(t, Rt[b], spb * 1.6, 'sub', 1);
    if (p % 4 === 0) M.brass(t, C[b].map((f) => f * 2), spb * 2.5, 1.3);
  } },
  cold: { bpm: 60, fn(st, t, spb) {
    const M = Music, p = STY.pos(st);
    if (p === 0) { M.pad(t, chord('D2 A2'), spb * 16, 0.9, 400, 0.7); M.kick(t, 0.5); M.kick(t + 0.2, 0.35); }
    if (p === 8) M.bell(t, NOTE('D6'), 0.25);
  } },
  jazz: { bpm: 122, swing: 0.33, fn(st, t, spb) {
    const M = Music, b = STY.bar(st) % 4, p = STY.pos(st); const J = JAZZ[b];
    if (p % 4 === 0) M.bass(t, NOTE(J.w[p / 4]), spb * 3.6, 'upright', 1);
    if (p === 0 || p === 4 || p === 6 || p === 8 || p === 12 || p === 14) M.ride(t, p % 4 === 0 ? 1 : 0.7);
    if (p === 4 || p === 12) M.hat(t, 0.5);
    if (p === 6 || p === 12) M.piano(t, J.c, 0.9, 0.5);
    if (p === 14 && b === 3) M.brush(t, 1);
    if (b === 1 && p === 10) M.piano(t, [J.c[3] * 2], 0.7, 0.4);
  } },
  jazzIntro: { bpm: 122, swing: 0.33, fn(st, t, spb) {
    const M = Music, b = STY.bar(st) % 4, p = STY.pos(st); const J = JAZZ[b];
    if (p % 4 === 0) M.bass(t, NOTE(J.w[p / 4]), spb * 3.6, 'upright', 1);
    if (p === 0 || p === 6 || p === 10) M.piano(t, J.c, 1, 0.6);
    if (p % 2 === 1 && b >= 2) M.piano(t, [J.c[(p >> 1) % 4] * 2], 0.5, 0.3);
    if (b >= 2 && (p === 4 || p === 12)) M.brush(t, 1);
  } },
  funk: { bpm: 100, fn(st, t, spb) {
    const M = Music, p = STY.pos(st), b = STY.bar(st) % 2;
    for (const [s, n, d] of FUNKRIFF) if (s === p) M.bass(t, NOTE(n), spb * d * 0.9, 'funk', 1);
    if (p === 0 || p === 6 || p === 10) M.kick(t, 1);
    if (p === 4 || p === 12) M.snare(t, 1); if (p === 7 || p === 15) M.snare(t, 0.25);
    M.hat(t, p % 4 === 2 ? 0.7 : 0.35, p === 14);
    if (p === 2 || p === 6 || p === 11) M.clav(t, chord('E4 G4 B4 D5'), 1);
    if (b === 1 && p === 0) M.brass(t, chord('E4 G4 B4'), spb * 2, 0.8);
  } },
  funkIntro: { bpm: 100, fn(st, t, spb) {
    const M = Music, p = STY.pos(st), b = STY.bar(st);
    for (const [s, n, d] of FUNKRIFF) if (s === p) M.bass(t, NOTE(n), spb * d * 0.9, 'funk', 1.1);
    if (b >= 1) M.hat(t, p % 4 === 2 ? 0.6 : 0.3);
    if (b >= 1 && (p === 4 || p === 12)) M.snare(t, 0.6);
  } },
  relaxed: { bpm: 92, fn(st, t, spb) {
    const M = Music, p = STY.pos(st), b = STY.bar(st) % 4;
    const C = [chord('E3 G3 B3 D4'), chord('A2 C#3 E3 G3'), chord('C3 E3 G3 B3'), chord('B2 D#3 F#3 A3')]; const Rt = ['E2', 'A1', 'C2', 'B1'].map(NOTE);
    if (p === 0) M.pad(t, C[b], spb * 16, 0.7, 1400, 0.5);
    if (p === 0 || p === 3 || p === 10) M.bass(t, Rt[b] * (p === 10 ? 1.5 : 1), spb * 2, 'sub', 0.9);
    if (p === 0 || p === 10) M.kick(t, 0.8);
    if (p === 4 || p === 12) M.snare(t, 0.55);
    if (p % 2 === 0) M.hat(t, 0.3);
    if (p === 6 || p === 14) M.piano(t, C[b].map((f) => f * 2), 0.6, 0.8);
  } },
  dance: { bpm: 132, swing: 0.3, fn(st, t, spb) {
    const M = Music, b = STY.bar(st) % 4, p = STY.pos(st); const J = JAZZ[(b + 2) % 4];
    if (p % 4 === 0) M.bass(t, NOTE(J.w[p / 4]), spb * 3, 'upright', 1);
    if (p % 4 === 2) M.piano(t, J.c, 0.9, 0.35);
    if (p % 2 === 0) M.ride(t, 0.8);
    if (p === 4 || p === 12) M.brush(t, 1.2);
    if (p % 4 === 3) M.piano(t, [J.c[p % 3] * 4], 0.5, 0.2);
  } },
  outro: { bpm: 112, swing: 0.33, fn(st, t, spb) {
    const M = Music, bar = STY.bar(st), b = bar % 4, p = STY.pos(st); const J = JAZZ[b];
    if (bar < 6) {
      if (p % 4 === 0) M.bass(t, NOTE(J.w[p / 4]), spb * 3.6, 'upright', 1);
      if (p === 0 || p === 4 || p === 6 || p === 8 || p === 12 || p === 14) M.ride(t, 0.8);
      if (p === 6 || p === 12) M.piano(t, J.c, 0.8, 0.5);
      if (p === 0 && bar % 2 === 1) M.bone(t, NOTE(J.w[0]) * 2, spb * 6, 0.8);
    } else if (bar === 6) {
      // "wah wah wah waaah"
      const n = ['D4', 'C#4', 'C4', 'B3']; if (p % 4 === 0) M.bone(t, NOTE(n[p / 4]), p === 12 ? spb * 10 : spb * 3.4, 1.1);
    } else if (bar === 7 && p === 8) { M.piano(t, chord('F3 A3 C4 E4'), 0.8, 2); M.bass(t, NOTE('F2'), 2, 'upright', 1); }
  } },
};
