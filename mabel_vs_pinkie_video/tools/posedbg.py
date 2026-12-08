"""posedbg.py NAME out.png [hpx] 'label|{T}' ...   - render a cutout puppet in raw part transforms (picture coords)"""
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
os.environ['STYLE'] = 'cutout'
import numpy as np, cv2
import cut as CUT

def cell(R, T, S, hpx, label, bg=(150, 160, 150), marks=True):
    buf, k, _ = R.render(dict(T), S, hpx)
    a = buf[..., 3:4].astype(np.float32) / 255.0
    img = (buf[..., :3].astype(np.float32) + np.array(bg, np.float32)[None, None] * (1 - a)).astype(np.uint8)
    if marks:
        for p in R.pieces:
            try: fx, fy = R.forward_pt(p.pivot[0], p.pivot[1], T, p.name)
            except Exception: continue
            cv2.circle(img, (int((fx + R.ox) * k), int((fy + R.oy) * k)), 3, (0, 255, 255), -1)
    cv2.putText(img, label, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 2, cv2.LINE_AA)
    cv2.putText(img, label, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1, cv2.LINE_AA)
    return img

if __name__ == '__main__':
    name, out = sys.argv[1], sys.argv[2]
    args = sys.argv[3:]
    hpx = 420
    if args and args[0].replace('.', '').isdigit(): hpx = float(args[0]); args = args[1:]
    R = CUT.get_cut(name)
    cells = []
    for a in args:
        lab, d = a.split('|', 1)
        cells.append(cell(R, eval(d), {}, hpx, lab))
    n = len(cells); cols = min(n, 4); rows = (n + cols - 1) // cols
    h, w = cells[0].shape[:2]
    sheet = np.zeros((rows * h, cols * w, 3), np.uint8)
    for i, c in enumerate(cells): sheet[(i // cols) * h:(i // cols + 1) * h, (i % cols) * w:(i % cols + 1) * w] = c
    cv2.imwrite(out, sheet)
