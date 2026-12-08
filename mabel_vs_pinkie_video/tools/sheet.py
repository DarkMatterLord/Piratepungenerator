"""sheet.py NAME out.png [--hpx N] [--cols N] [--anim A] [--emo E] [--t T] [--beat B] pose1 pose2 ...
   every pose as the shots would see it (grounded, root applied).  A pose may be 'name@anim@beat' or 'name@anim@beat@emo'."""
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
os.environ['STYLE'] = 'cutout'
import numpy as np, cv2
import cut as CUT, cutanim as CA, cutpose as CP

def one(R, name, pose, anim, beat, emo, hpx, t=None, talk=False, show=None, look=None, W=1.5, H=1.25, bg=(150, 160, 150)):
    t = beat * 0.5 if t is None else t
    T, S = CA.make(R, name, t, beat, 0.0, anim, 1.0, 0.0, pose, emo, talk, look, show, None, True)
    root = T.pop('root', None) or [0, 0, 0, 1, 1]
    buf, k, _ = R.render(dict(T), S, hpx)
    cw, ch = int(hpx * W), int(hpx * H)
    gx, gy = cw * 0.5, ch * 0.9
    sx, sy = (R.ground[0] + R.ox) * k, (R.ground[1] + R.oy) * k
    a = math.radians(root[0]); c, s_ = math.cos(a), math.sin(a)
    tx = gx + root[1] * k; ty = gy + root[2] * k
    M = np.array([[c, -s_, tx - (c * sx - s_ * sy)], [s_, c, ty - (s_ * sx + c * sy)]], np.float32)
    spr = cv2.warpAffine(buf, M, (cw, ch), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    al = spr[..., 3:4].astype(np.float32) / 255.0
    img = np.empty((ch, cw, 3), np.float32); img[:] = bg
    img[int(gy):] = (120, 128, 120)
    img = (spr[..., :3].astype(np.float32) + img * (1 - al)).clip(0, 255).astype(np.uint8)
    return img

def label(img, s):
    cv2.putText(img, s, (6, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 2, cv2.LINE_AA)
    cv2.putText(img, s, (6, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1, cv2.LINE_AA)
    return img

def sheet(cells, cols, out):
    n = len(cells); cols = min(n, cols); rows = (n + cols - 1) // cols
    h, w = cells[0].shape[:2]
    S = np.zeros((rows * h, cols * w, 3), np.uint8)
    for i, c in enumerate(cells): S[(i // cols) * h:(i // cols + 1) * h, (i % cols) * w:(i % cols + 1) * w] = c
    cv2.imwrite(out, S)

if __name__ == '__main__':
    name, out = sys.argv[1], sys.argv[2]
    args = sys.argv[3:]
    opt = dict(hpx=300, cols=6, anim='still', emo=None, beat=0.0, W=1.5, H=1.25)
    poses = []
    i = 0
    while i < len(args):
        if args[i].startswith('--'):
            k = args[i][2:]; v = args[i + 1]; i += 2
            opt[k] = v if k in ('anim', 'emo') else float(v)
        else: poses.append(args[i]); i += 1
    R = CUT.get_cut(name)
    cells = []
    for p in poses:
        q = p.split('@')
        pose = q[0] if q[0] not in ('', '-') else None
        anim = q[1] if len(q) > 1 and q[1] else opt['anim']
        beat = float(q[2]) if len(q) > 2 and q[2] else opt['beat']
        emo = q[3] if len(q) > 3 else opt['emo']
        if emo in ('', 'None'): emo = None
        cells.append(label(one(R, name, pose, anim, beat, emo, opt['hpx'], W=opt['W'], H=opt['H']), p))
    sheet(cells, int(opt['cols']), out)
