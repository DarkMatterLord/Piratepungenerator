#!/usr/bin/env python3
"""Build the final soundtrack: 4 s of title-card boot noise, the song, 4 s of silence for the end card.
   python3 tools/make_audio.py assets/audio/song.mp3 out/audio_full.wav"""
import subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR, PRE, POST = 44100, 4.0, 4.0
src, dst = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
song = np.frombuffer(raw, np.int16).astype(np.float32).reshape(-1, 2) / 32768.0
n_pre, n_post = int(PRE * SR), int(POST * SR)
out = np.zeros((n_pre + len(song) + n_post, 2), np.float32)
out[n_pre:n_pre + len(song)] = song

rng = np.random.default_rng(404)
n = n_pre; t = np.arange(n) / SR
def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos'); return signal.sosfilt(sos, x)
L, R = np.zeros(n, np.float32), np.zeros(n, np.float32)
# left channel: the Anti-Void — thin static and bit-crushed glitch chirps
hiss = bp(rng.standard_normal(n), 3000, 9000) * .012 * np.clip(t * 2, 0, 1)
L += hiss
for k in rng.integers(int(.3 * SR), n - 6000, 16):
    m = int(rng.integers(900, 4200)); f = rng.choice([220, 330, 440, 660, 880, 1320]); tt = np.arange(m) / SR
    sq = np.sign(np.sin(2 * np.pi * f * tt)) * np.hanning(m) ** .3
    hold = int(rng.integers(6, 30)); sq = np.repeat(sq[::hold], hold)[:m]
    L[k:k + m] += sq * .05 * rng.random()
# right channel: the Solver — a low drone swelling, slow amber pulse
drone = (np.sin(2 * np.pi * 55 * t) * .5 + np.sin(2 * np.pi * 82.5 * t) * .25 + np.sin(2 * np.pi * 110.3 * t) * .2) * (.5 + .5 * np.sin(2 * np.pi * .75 * t - 1.2)) * np.clip(t / 3.2, 0, 1) ** 1.6 * .1
R += drone
# both: riser into the downbeat, then a hard cut
rise = bp(rng.standard_normal(n), 500, 6000) * np.clip((t - 2.2) / 1.75, 0, 1) ** 2.4 * .06
sweep = np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, 2.4, PRE], [0, 180, 1500])) / SR) * np.clip((t - 2.4) / 1.6, 0, 1) ** 2 * .035
L += rise + sweep; R += np.roll(rise, 53) + sweep
env = np.clip(t * 6, 0, 1) * np.clip((PRE - .03 - t) * 60, 0, 1)
out[:n, 0] += L * env + R * env * .35; out[:n, 1] += R * env + L * env * .35
out = np.clip(out, -1, 1)
wavfile.write(dst, SR, (out * 32767).astype(np.int16))
print('wrote', dst, round(len(out) / SR, 3), 's')
