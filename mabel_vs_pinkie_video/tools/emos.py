"""emos.py NAME out.png [--px 260] [--cols 8] [--t 0.4] [emo ...]   - close-ups of the face in every emotion (default: all)"""
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
os.environ['STYLE'] = 'cutout'
import numpy as np, cv2
import cut as CUT, cutanim as CA

if __name__ == '__main__':
    name, out = sys.argv[1], sys.argv[2]
    args = sys.argv[3:]; opt = dict(px=260, cols=8, t=0.4, zoom=1.0); emos = []
    i = 0
    while i < len(args):
        if args[i].startswith('--'): opt[args[i][2:]] = float(args[i + 1]); i += 2
        else: emos.append(args[i]); i += 1
    if not emos: emos = list(CA.EMO)
    R = CUT.get_cut(name)
    ex = [e['c'][0] for e in R.eyes]; ey = [e['c'][1] for e in R.eyes]
    rx = max(e['rx'] for e in R.eyes)
    cx, cy = sum(ex) / len(ex), sum(ey) / len(ey)
    if R.mouth is not None: cy = (cy + R.mouth['c'][1]) / 2; cx = (cx + R.mouth['c'][0]) / 2
    half = max(rx * 4.6, (max(ex) - min(ex)) * 1.6 + rx * 2.5) / opt['zoom']
    px = int(opt['px']); k = px / (2 * half); hpx = R.height * k
    cells = []
    for emo in emos:
        T, S = CA.make(R, name, opt['t'], 0.0, 0.0, 'still', 1.0, 0.0, 'art', emo, False, None, None, None, False)
        T.pop('root', None)
        for n in list(T):
            if not n.startswith('@'): T[n] = [0, 0, 0, 1, 1]            # (face only: keep the head still so the crops line up)
        buf, kk, _ = R.render(T, S, hpx)
        a = buf[..., 3:4].astype(np.float32) / 255.0
        img = (buf[..., :3].astype(np.float32) + np.array((150, 160, 150), np.float32) * (1 - a)).astype(np.uint8)
        X, Y = int((cx + R.ox) * kk), int((cy + R.oy) * kk); h2 = px // 2
        pad = cv2.copyMakeBorder(img, h2, h2, h2, h2, cv2.BORDER_CONSTANT, value=(150, 160, 150))
        c = np.ascontiguousarray(pad[Y:Y + px, X:X + px])
        cv2.putText(c, emo, (5, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 2, cv2.LINE_AA)
        cv2.putText(c, emo, (5, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1, cv2.LINE_AA)
        cells.append(c)
    cols = int(opt['cols']); rows = (len(cells) + cols - 1) // cols
    sh = np.zeros((rows * px, cols * px, 3), np.uint8)
    for j, c in enumerate(cells): sh[(j // cols) * px:(j // cols + 1) * px, (j % cols) * px:(j % cols + 1) * px] = c
    cv2.imwrite(out, sh); print(sh.shape)
