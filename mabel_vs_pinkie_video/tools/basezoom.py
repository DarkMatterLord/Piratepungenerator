"""basezoom.py NAME out.png x0 y0 x1 y1 [zoom] [step] [piece]  - the body with the limbs lifted off (or one piece), with a grid"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
os.environ['STYLE'] = 'cutout'
import numpy as np, cv2
import cut as CUT
name, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = [int(v) for v in sys.argv[3:7]]
zoom = int(sys.argv[7]) if len(sys.argv) > 7 else 3; step = int(sys.argv[8]) if len(sys.argv) > 8 else 25
pc = sys.argv[9] if len(sys.argv) > 9 else None
R = CUT.get_cut(name)
if pc:
    p = R.parts[pc]; pm = np.zeros((R.ch, R.cw, 4), np.uint8)
    bx0, by0, bx1, by1 = p.box; pm[by0:by1, bx0:bx1] = p.mips[0]
else: pm = R.base[0]
a = pm[..., 3:4].astype(np.float32) / 255
img = (pm[..., :3] + np.array((150, 150, 150), np.float32) * (1 - a)).astype(np.uint8)
crop = img[y0 + R.oy:y1 + R.oy, x0 + R.ox:x1 + R.ox]
crop = cv2.resize(crop, None, fx=zoom, fy=zoom, interpolation=cv2.INTER_NEAREST)
for x in range((x0 // step + 1) * step, x1, step):
    c = (0, 255, 255) if x % (step * 5) == 0 else (0, 200, 0)
    cv2.line(crop, ((x - x0) * zoom, 0), ((x - x0) * zoom, crop.shape[0]), c, 1)
    cv2.putText(crop, str(x), ((x - x0) * zoom + 2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 255), 1)
for y in range((y0 // step + 1) * step, y1, step):
    c = (0, 255, 255) if y % (step * 5) == 0 else (0, 200, 0)
    cv2.line(crop, (0, (y - y0) * zoom), (crop.shape[1], (y - y0) * zoom), c, 1)
    cv2.putText(crop, str(y), (2, (y - y0) * zoom - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 255), 1)
cv2.imwrite(out, crop); print(out, crop.shape)
