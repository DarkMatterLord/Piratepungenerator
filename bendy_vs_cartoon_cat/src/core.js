'use strict';
/* ---------- constants ---------- */
const W = 1920, H = 1080, FPS = 24;
const PRE = 7.0;          // seconds of projector pre-roll before the song starts
const POST = 3.0;         // seconds of darkness after the song ends
const SONG = 344.76;
const DURATION = PRE + SONG + POST;
const TAU = Math.PI * 2;

/* ---------- math ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const remap = (x, a, b) => clamp((x - a) / (b - a));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const ss = (x, a, b) => smooth(remap(x, a, b));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = x => Math.pow(clamp(x), 3);
const easeInOut = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = x => { x = clamp(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const elastic = x => { x = clamp(x); return x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * TAU / 3) + 1; };
const bump = (x, a, b, e = .15) => ss(x, a, a + e) * (1 - ss(x, b - e, b));   // 0→1→0 window
const tri = x => 1 - Math.abs((((x % 1) + 1) % 1) * 2 - 1);
function hash(n) { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); }
function hash2(a, b) { return hash(a * 57.31 + b * 113.97 + 0.137); }
function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function vnoise(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash2(i, seed), hash2(i + 1, seed), u) * 2 - 1; }
function fbm(x, seed = 0) { return vnoise(x, seed) * .6 + vnoise(x * 2.13, seed + 7) * .3 + vnoise(x * 4.7, seed + 13) * .1; }
const frameOf = t => Math.round((t + PRE) * FPS);
// value that is re-rolled every `hold` frames (stop-motion style jitter)
const jit = (t, seed, hold = 2) => hash2(Math.floor(frameOf(t) / hold), seed) * 2 - 1;

/* ---------- data: audio features + lyrics ---------- */
let AF = null, LY = null, BEATS = [];
function feat(name, t) { const a = AF[name]; const x = t * AF.fps; if (x <= 0) return a[0]; const i = Math.floor(x); if (i >= a.length - 1) return a[a.length - 1]; return lerp(a[i], a[i + 1], x - i); }
const A = {
  vocal: t => feat('vocalS', t), vocalRaw: t => feat('vocal', t), bass: t => feat('bass', t), level: t => feat('level', t), flux: t => feat('flux', t), high: t => feat('high', t),
  bassS: t => feat('bassS', t),
};
function smoothArr(a, up, down) { const o = new Array(a.length); let v = 0; for (let i = 0; i < a.length; i++) { const k = a[i] > v ? up : down; v += (a[i] - v) * k; o[i] = v; } return o; }
function initData(features, lyrics) {
  AF = features; LY = lyrics; BEATS = features.beats;
  AF.vocalS = smoothArr(AF.vocal, .55, .2); AF.bassS = smoothArr(AF.bass, .8, .12);
}
function beat(t) {   // {i, ph (0..1 within beat), since (s)}
  let lo = 0, hi = BEATS.length - 1; if (t < BEATS[0]) return { i: -1, ph: 0, since: 9 };
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (BEATS[m] <= t) lo = m; else hi = m - 1; }
  const a = BEATS[lo], b = BEATS[Math.min(lo + 1, BEATS.length - 1)] || a + .566;
  return { i: lo, ph: clamp((t - a) / Math.max(.2, b - a)), since: t - a };
}
const pulse = (t, k = 7) => Math.exp(-beat(t).since * k);          // decaying hit on each beat
const ls = i => LY[i].start, le = i => LY[i].end;

/* ---------- assets ---------- */
const IMG = {};
function loadImage(name, url) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[name] = im; res(im); }; im.onerror = () => rej(new Error('img ' + url)); im.src = url; }); }
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function silhouette(src, color) { const c = mk(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c; }

/* ---------- timeline ---------- */
const SHOTS = [];
function shot(t0, t1, fn, name = '') { SHOTS.push({ t0, t1, fn, name }); }
function findShot(t) { let best = null; for (const s of SHOTS) if (t >= s.t0 && t < s.t1 && (!best || s.t0 >= best.t0)) best = s; return best; }

/* ---------- post-fx parameter block (shots mutate this every frame) ---------- */
let FX = null;
function fxDefaults() {
  return { gate: 1, lo: [.03, .02, .01], hi: [1, .95, .82], tint: 1, keepRed: 0, grain: .13, scratch: .5, dust: .5, flicker: .07, weave: 1.6, vig: .55,
    blur: 0, hal: .35, ca: 0, barrel: .03, glitch: 0, vhs: 0, zoom: 1, rot: 0, shx: 0, shy: 0, bright: 1, contrast: 1.05, invert: 0, fade: 1, roll: 0 };
}
const PAL = {
  bendy: { lo: [.055, .035, .01], hi: [1.0, .9, .62] },       // warm, yellowed nitrate
  felix: { lo: [.03, .032, .036], hi: [.93, .94, .92] },      // cold silver
  ink: { lo: [.012, .008, .004], hi: [1.0, .72, .25] },       // amber on black
  cat: { lo: [.01, .014, .013], hi: [.80, .90, .84] },        // sick green-grey tape
  dead: { lo: [0, 0, 0], hi: [.9, .88, .84] },
};
function setPal(p, k = 1) { for (let i = 0; i < 3; i++) { FX.lo[i] = lerp(FX.lo[i], p.lo[i], k); FX.hi[i] = lerp(FX.hi[i], p.hi[i], k); } }
