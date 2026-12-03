#!/usr/bin/env python3
"""Build the final soundtrack: 7 s of projector start-up, the song, 3 s of silence.
   python3 tools/make_audio.py assets/audio/song.mp3 out/audio_full.wav"""
import subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR, PRE, POST = 44100, 7.0, 3.0
src, dst = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
song = np.frombuffer(raw, np.int16).astype(np.float32).reshape(-1, 2) / 32768.0
n_pre, n_post = int(PRE * SR), int(POST * SR)
out = np.zeros((n_pre + len(song) + n_post, 2), np.float32)
out[n_pre:n_pre + len(song)] = song

rng = np.random.default_rng(1929)
dur = PRE + 2.4                      # the projector keeps running under the first bars, then the film sound takes over
n = int(dur * SR); t = np.arange(n) / SR
def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos'); return signal.sosfilt(sos, x)
p = np.zeros(n, np.float32)
# power switch
k0 = int(.22 * SR); m = int(.25 * SR); tt = np.arange(m) / SR
p[k0:k0 + m] += (np.sin(2 * np.pi * 62 * tt) * np.exp(-tt * 22) * .5 + bp(rng.standard_normal(m), 800, 3500) * np.exp(-tt * 70) * .35).astype(np.float32)
# motor spinning up to 24 frames a second: claw + shutter clicks
rate = np.interp(t, [0, .3, 1.7, dur], [0, 3, 24, 24]); phase = np.cumsum(rate) / SR
ticks = np.flatnonzero(np.diff(np.floor(phase)) > 0)
click = bp(rng.standard_normal(int(.012 * SR)), 1400, 5200) * np.exp(-np.arange(int(.012 * SR)) / SR * 420)
clack = bp(rng.standard_normal(int(.02 * SR)), 350, 1300) * np.exp(-np.arange(int(.02 * SR)) / SR * 190)
for i, k in enumerate(ticks):
    a = .16 * (.8 + .4 * rng.random())
    if k + len(clack) < n: p[k:k + len(click)] += click * a; p[k:k + len(clack)] += clack * a * .7
    k2 = k + int(.5 / max(rate[k], 1) * SR)
    if k2 + len(click) < n: p[k2:k2 + len(click)] += click * a * .45
# motor hum + whirr, film hiss, optical-track crackle
spin = np.clip(rate / 24, 0, 1)
p += (np.sin(2 * np.pi * np.cumsum(60 + 36 * spin) / SR) * .028 + np.sin(2 * np.pi * np.cumsum(120 + 72 * spin) / SR) * .014) * spin
p += bp(rng.standard_normal(n), 300, 1100) * .02 * spin * (1 + .3 * np.sin(2 * np.pi * phase))
p += bp(rng.standard_normal(n), 2500, 9000) * .006 * np.clip((t - .25) * 3, 0, 1)
for k in rng.integers(int(.4 * SR), n - 400, 46):
    L = int(rng.integers(20, 120)); p[k:k + L] += bp(rng.standard_normal(L + 200), 500, 6000)[100:100 + L] * np.hanning(L) * rng.random() * .22
# the leader's 2-pop: one frame of 1 kHz on the "2"
k = int(1.717 * SR); L = int(SR / 24); p[k:k + L] += np.sin(2 * np.pi * 1000 * np.arange(L) / SR) * .22 * np.hanning(L) ** .25
env = np.clip((t - .2) * 8, 0, 1) * np.interp(t, [0, PRE - .3, dur], [1, 1, 0]) ** 1.5
p = (p * env * 1.6).astype(np.float32)
out[:n, 0] += p; out[:n, 1] += np.roll(p, 37) * .96
out = np.clip(out, -1, 1)
wavfile.write(dst, SR, (out * 32767).astype(np.int16))
print('wrote', dst, round(len(out) / SR, 3), 's')
