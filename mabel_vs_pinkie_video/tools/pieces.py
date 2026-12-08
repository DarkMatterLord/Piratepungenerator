"""pieces.py NAME out.png [scale]  - every piece of a puppet (and its body with the pieces lifted off) on a sheet"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
os.environ['STYLE'] = 'cutout'
import numpy as np, cv2
import cut as CUT
name, out = sys.argv[1], sys.argv[2]; sc = float(sys.argv[3]) if len(sys.argv) > 3 else 0.6
R = CUT.get_cut(name)
def comp(pm, bg=(170, 150, 170)):
    a = pm[..., 3:4].astype(np.float32) / 255
    return (pm[..., :3] + np.array(bg, np.float32) * (1 - a)).astype(np.uint8)
tiles = [('BODY', comp(R.base[0]))]
for p in R.pieces:
    im = comp(p.mips[0])
    if p.face:
        ys, xs = np.nonzero(p.mips[0][..., 3]); im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        px, py = p.pivot[0] + R.ox - xs.min(), p.pivot[1] + R.oy - ys.min()
    else: px, py = p.pivot[0] + R.ox - p.box[0], p.pivot[1] + R.oy - p.box[1]
    im = np.ascontiguousarray(im)
    cv2.circle(im, (int(px), int(py)), 5, (0, 255, 255), -1); cv2.circle(im, (int(px), int(py)), 5, (0, 0, 0), 1)
    tiles.append(('%s z%g %s' % (p.name, p.z, p.kind), im))
tiles = [(n, cv2.resize(t, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)) for n, t in tiles]
W = 1900; x = y = 0; rowh = 0; pos = []
for n, t in tiles:
    h, w = t.shape[:2]
    if x + w > W: x = 0; y += rowh + 22; rowh = 0
    pos.append((x, y)); x += w + 8; rowh = max(rowh, h)
sheet = np.full((y + rowh + 24, W, 3), 60, np.uint8)
for (n, t), (x, y) in zip(tiles, pos):
    h, w = t.shape[:2]; sheet[y + 20:y + 20 + h, x:x + w] = t[:, :min(w, W - x)]
    cv2.putText(sheet, n, (x + 2, y + 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1, cv2.LINE_AA)
cv2.imwrite(out, sheet); print(sheet.shape)
