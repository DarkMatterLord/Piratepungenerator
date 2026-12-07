import sys, os, subprocess, time
import numpy as np, cv2
from engine import *
import shots


def render_range(t0, t1, out, crf=17, preset='veryfast'):
    n0 = int(round(t0 * FPS)); n1 = int(round(t1 * FPS))
    cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{PW}x{PH}', '-r', str(FPS), '-i', '-',
           '-c:v', 'libx264', '-preset', preset, '-crf', str(crf), '-pix_fmt', 'yuv420p', '-g', '60', '-threads', '2', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t = time.time()
    for n in range(n0, n1):
        f = shots.frame_at(n / FPS)
        p.stdin.write(f.tobytes())
        if (n - n0) % 150 == 0:
            el = time.time() - t
            print(f'{out}: frame {n - n0}/{n1 - n0}  {el:.0f}s  {(n - n0 + 1) / max(el, 1e-3):.1f} fps', flush=True)
    p.stdin.close(); p.wait()
    print('done', out, time.time() - t, flush=True)


if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'range':
        render_range(float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], *(sys.argv[5:]))
    elif mode == 'still':
        cv2.imwrite(sys.argv[3], shots.frame_at(float(sys.argv[2])))
    elif mode == 'sheet':
        # sheet out.png cols t1 t2 t3 ...
        out = sys.argv[2]; cols = int(sys.argv[3]); ts = [float(x) for x in sys.argv[4:]]
        tiles = []
        tw = 640
        for t in ts:
            f = shots.frame_at(t)
            f = cv2.resize(f, (tw, int(tw * PH / PW)), interpolation=cv2.INTER_AREA)
            sh, _ = shots.find(t)
            cv2.putText(f, f'{t:.2f} {sh.name}', (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 3)
            cv2.putText(f, f'{t:.2f} {sh.name}', (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
            tiles.append(f)
        while len(tiles) % cols: tiles.append(np.zeros_like(tiles[0]))
        cv2.imwrite(out, np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]))
    elif mode == 'list':
        for s in shots.SH: print(f'{s.t0:8.2f} {s.t1:8.2f} {s.name}')
