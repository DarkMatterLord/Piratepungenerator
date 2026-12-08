"""python3 gridzoom.py NAME out.png x0 y0 x1 y1 [zoom=6] [step=10] : part of a cutout picture, enlarged, with a labelled coordinate grid"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import numpy as np, cv2
name, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = [int(v) for v in sys.argv[3:7]]
z = float(sys.argv[7]) if len(sys.argv) > 7 else 6.0
step = int(sys.argv[8]) if len(sys.argv) > 8 else 10
img = cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'mvp', 'cutouts', name + '.png'), cv2.IMREAD_UNCHANGED)
if img.shape[2] == 4:
    a = img[..., 3:4] / 255.0; img = (img[..., :3] * a + 150 * (1 - a)).astype(np.uint8)
c = cv2.resize(img[y0:y1, x0:x1], None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC)
for x in range((x0 // step + 1) * step, x1, step):
    X = int((x - x0) * z); big = x % (step * 5) == 0
    cv2.line(c, (X, 0), (X, c.shape[0]), (0, 255, 255) if big else (0, 200, 0), 1)
    if big or z * step > 45: cv2.putText(c, str(x), (X + 2, 11), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 255), 1, cv2.LINE_AA)
for y in range((y0 // step + 1) * step, y1, step):
    Y = int((y - y0) * z); big = y % (step * 5) == 0
    cv2.line(c, (0, Y), (c.shape[1], Y), (0, 255, 255) if big else (0, 200, 0), 1)
    if big or z * step > 45: cv2.putText(c, str(y), (2, Y - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 255), 1, cv2.LINE_AA)
cv2.imwrite(out, c); print(out, c.shape)
