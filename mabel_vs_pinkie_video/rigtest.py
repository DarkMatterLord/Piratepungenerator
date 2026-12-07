"""Rig check sheets.  python3 rigtest.py <name> out.png [ref.png]"""
import sys, os, numpy as np, cv2
from rig import *


def on_bg(buf, col=(238, 232, 244)):
    a = buf[..., 3:4].astype(np.float32) / 255
    return (buf[..., :3].astype(np.float32) + np.array(col, np.float32) * (1 - a)).astype(np.uint8)


def cell(R, pose=None, show=None, h=520, crop=None):
    p = {}
    pmerge(p, pose or {})
    buf, k, Ms = R.render(p, show or {}, h)
    im = on_bg(buf)
    if crop:
        x0, y0, x1, y1 = [int(v * k) for v in crop]
        im = im[y0:y1, x0:x1]
    return im


def hstack(ims, bg=(238, 232, 244)):
    h = max(i.shape[0] for i in ims)
    out = []
    for i in ims:
        if i.shape[0] < h:
            i = cv2.copyMakeBorder(i, 0, h - i.shape[0], 0, 0, cv2.BORDER_CONSTANT, value=bg)
        out.append(i)
    return np.hstack(out)


def vstack(ims, bg=(238, 232, 244)):
    w = max(i.shape[1] for i in ims)
    return np.vstack([cv2.copyMakeBorder(i, 0, 0, 0, w - i.shape[1], cv2.BORDER_CONSTANT, value=bg) for i in ims])


if __name__ == '__main__':
    name, out = sys.argv[1], sys.argv[2]
    R = get_rig(name)
    rows = []
    bc = R.meta.get('bodycrop')
    first = [cell(R, R.poses.get('rest'), {}, 620, bc)]
    if len(sys.argv) > 3:
        ref = cv2.imread(sys.argv[3], cv2.IMREAD_UNCHANGED)
        a = ref[..., 3:4] / 255.0
        ref = (ref[..., :3] * a + np.array((238, 232, 244)) * (1 - a)).astype(np.uint8)
        f = first[0].shape[0] / ref.shape[0]
        first.append(cv2.resize(ref, None, fx=f, fy=f, interpolation=cv2.INTER_AREA))
    names = [n for n in R.poses if n != 'rest'][:3]
    for n in names: first.append(cell(R, R.poses[n], {}, 620, bc))
    rows.append(hstack(first))
    names = [n for n in R.poses if n != 'rest'][3:]
    for i in range(0, len(names), 6):
        rows.append(hstack([cell(R, R.poses[n], {}, 330, bc) for n in names[i:i + 6]]))
    fc = R.meta.get('facecrop')
    ms = R.variants('mouth')
    for i in range(0, len(ms), 6):
        rows.append(hstack([cell(R, R.poses.get('rest'), {'mouth': m}, 520, fc) for m in ms[i:i + 6]]))
    es = list(R.emo.items())
    for i in range(0, len(es), 6):
        cells = []
        for n, e in es[i:i + 6]:
            sh = {k: v for k, v in e.items() if k in ('eyes', 'mouth', 'brows')}
            cells.append(cell(R, R.poses.get('rest'), sh, 520, fc))
        rows.append(hstack(cells))
    cv2.imwrite(out, vstack(rows))
    print('ok', out)
