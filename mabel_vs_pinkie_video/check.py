"""Smoke test: evaluate frames in every shot and report exceptions without stopping."""
import sys, traceback, time
import shots
a = float(sys.argv[1]) if len(sys.argv) > 1 else 0; b = float(sys.argv[2]) if len(sys.argv) > 2 else 1e9
n = int(sys.argv[3]) if len(sys.argv) > 3 else 3
bad = 0; t0 = time.time(); cnt = 0
for sh in shots.SHOTS:
    if sh.t1 <= a or sh.t0 >= b: continue
    for k in range(n):
        t = sh.t0 + (sh.t1 - sh.t0) * (k + 0.5) / n
        try:
            shots.frame_at(t); cnt += 1
        except Exception as e:
            bad += 1
            tb = traceback.extract_tb(e.__traceback__)
            fr = [f for f in tb if f.filename.endswith(('r1.py', 'r2.py', 'r3.py', 'r4.py'))]
            loc = '%s:%d' % (fr[-1].filename.split('/')[-1], fr[-1].lineno) if fr else ''
            print('ERR %s t=%.2f %s  %s: %s  [%s:%d]' % (sh.name, t, loc, type(e).__name__, e, tb[-1].filename.split('/')[-1], tb[-1].lineno)); break
print('frames', cnt, 'errors', bad, 'sec/frame %.2f' % ((time.time() - t0) / max(cnt, 1)))
