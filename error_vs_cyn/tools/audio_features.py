"""Per-frame audio features (48 Hz): vocal level, full level, bass, onset flux + a tracked beat grid."""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
mix_wav, voc_wav, acc_wav, out = sys.argv[1:5]
FPS = 48
def env(x, sr, lo=None, hi=None):
    if lo or hi:
        if lo and hi: sos = butter(4, [lo, hi], 'bandpass', fs=sr, output='sos')
        elif hi: sos = butter(4, hi, 'lowpass', fs=sr, output='sos')
        else: sos = butter(4, lo, 'highpass', fs=sr, output='sos')
        x = sosfiltfilt(sos, x)
    h = sr // FPS; n = len(x) // h
    return np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1))
mono = lambda a: a.mean(1) if a.ndim > 1 else a
mix, sr = sf.read(mix_wav); voc, _ = sf.read(voc_wav); acc, _ = sf.read(acc_wav); mix, voc, acc = mono(mix), mono(voc), mono(acc)
def nrm(e, p=99.5): return np.clip(e / (np.percentile(e, p) + 1e-9), 0, 1)
f = dict(fps=FPS)
f['vocal'] = nrm(env(voc, sr, 150, 4000)); f['level'] = nrm(env(mix, sr)); f['bass'] = nrm(env(acc, sr, None, 110)); f['high'] = nrm(env(acc, sr, 2500, None))
# onset flux on accompaniment
hop = sr // 96; n = 512
fr = np.lib.stride_tricks.sliding_window_view(acc, n)[::hop] * np.hanning(n)
Sp = np.abs(np.fft.rfft(fr, axis=1)); flux = np.maximum(0, np.diff(np.log1p(50 * Sp), axis=0)).sum(1)
flux = np.concatenate([[0], flux]); flux = (flux - np.median(flux)) / (flux.std() + 1e-9); ffps = sr / hop
f['flux'] = nrm(np.maximum(0, flux[::2]), 99.8)
# --- beat tracking (Ellis DP) around 106 bpm
ac = np.correlate(flux[:int(ffps*120)], flux[:int(ffps*120)], 'full')[int(ffps*120)-1:]
lags = np.arange(len(ac)); bpmc = 60 * ffps / np.maximum(lags, 1)
ok = (bpmc >= 70) & (bpmc <= 180); w8 = np.exp(-.5 * (np.log2(bpmc / 110) / .6) ** 2)
best = lags[ok][np.argmax((ac * w8)[ok])]; BPM = float(sys.argv[5]) if len(sys.argv) > 5 else 60 * ffps / best
print('tempo estimate', 60 * ffps / best, 'using', BPM)
period = 60 / BPM * ffps; alpha = 400
N = len(flux); score = flux.copy(); back = -np.ones(N, int)
lo, hi = int(period * 0.5), int(period * 2)
for i in range(hi, N):
    prev = np.arange(i - hi, i - lo); 
    pen = -alpha * (np.log((i - prev) / period)) ** 2
    k = np.argmax(score[prev] + pen); score[i] = flux[i] + score[prev[k]] + pen[k]; back[i] = prev[k]
i = int(np.argmax(score[-int(period * 2):]) + N - int(period * 2)); beats = []
while i > 0: beats.append(i / ffps); i = back[i]
beats = np.array(beats[::-1]); 
print('beats', len(beats), 'median ibi', np.median(np.diff(beats)), 'bpm', 60 / np.median(np.diff(beats)))
f['beats'] = beats
json.dump({k: ([round(float(v), 3) for v in a] if hasattr(a, '__len__') else a) for k, a in f.items()}, open(out, 'w'))
# diagnostics: vocal activity around uncertain regions
v = f['vocal']; bars = " ▁▂▃▄▅▆▇█"
def show(a, b, name='vocal', arr=None):
    arr = v if arr is None else arr
    seg = arr[int(a * FPS):int(b * FPS)]; seg = seg.reshape(-1, 6).max(1)   # 8 chars / sec
    print(f'{name} {a:6.1f}-{b:6.1f} |' + ''.join(bars[min(8, int(x * 9))] for x in seg) + '|')
for a, b in [(0, 8), (38, 54), (56, 68), (84, 96), (174, 192), (264, 288), (402, 410), (418, 434)]:
    show(a, b); show(a, b, 'bass ', f['bass']); show(a, b, 'level', f['level'])
bt = beats
print('beats near', [round(x, 2) for x in bt[:12]])
print('ibi by section', [(a, round(60 / np.median(np.diff(bt[(bt > a) & (bt < b)])), 1)) for a, b in [(0, 42), (50, 92), (93, 131), (131, 178), (186, 270), (284, 366), (366, 428)]])
