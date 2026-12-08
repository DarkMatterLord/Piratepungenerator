"""Paper extras for a puppet's face: eyebrows, tears, sweat, blush, anger marks, gloom, sparkles, symbol eyes
(hearts, stars, spirals, > <) and mouths cut from coloured paper (o, grit, wavy, cat, smirk, tongue ...).

Everything is drawn in picture coordinates straight onto the face image (before the head is turned / bent), so it
rides on the head like a sticker.  Positions are worked out from the eyes and the mouth the puppet already declares,
so every puppet gets all of it for free.  State keys (set by cutanim.face_of from the emotion presets):
    brow = (lift, tilt, curve)      lift / curve in eye heights, tilt in degrees (+ = angry, inner end down)
    brow0 / brow1                   the same for one eye only
    fx = ['blush', 'tears', 'bawl', 'sweat', 'anger', 'gloom', 'sparkle', 'tearjoy']
    eye = 'heart' | 'star' | 'spiral' | 'gt' | 'cross' | 'dot'      (eye0 / eye1 for one eye)
    m_shape = 'smile' | 'frown' | 'flat' | 'smirk' | 'wavy' | 'zigzag' | 'cat' | 'o' | 'gasp' | 'grit' | 'grin' |
              'tongue' | 'tri' | 'kiss' | 'pout'
    _t = time (the tears run, the sweat drop slides, the anger mark throbs)
"""
import math
import numpy as np, cv2
from engine import clamp, lerp, smooth

SH = 4


def bgr(c):
    if isinstance(c, str):
        c = c.lstrip('#'); return np.array([int(c[4:6], 16), int(c[2:4], 16), int(c[0:2], 16)], np.float32)
    return np.asarray(c, np.float32)[:3]


def chaikin(pts, n=2, closed=False):
    p = np.asarray(pts, np.float64)
    for _ in range(n):
        if closed: q = np.vstack([p, p[:1]])
        else: q = p
        a = q[:-1] * 0.75 + q[1:] * 0.25; b = q[:-1] * 0.25 + q[1:] * 0.75
        mid = np.empty((len(a) * 2, 2)); mid[0::2] = a; mid[1::2] = b
        p = mid if closed else np.vstack([q[:1], mid, q[-1:]])
    return p


class Pen:
    """anti-aliased paper shapes in picture coordinates on a premultiplied BGRA image at mip scale m"""

    def __init__(s, R, img, m):
        s.R, s.img, s.m = R, img, m
        s.h, s.w = img.shape[:2]

    def px(s, pts):
        return (np.asarray(pts, np.float64).reshape(-1, 2) + (s.R.ox, s.R.oy)) * s.m - 0.5

    def _roi(s, q, mar):
        x0 = max(0, int(math.floor(q[:, 0].min() - mar))); x1 = min(s.w, int(math.ceil(q[:, 0].max() + mar)) + 1)
        y0 = max(0, int(math.floor(q[:, 1].min() - mar))); y1 = min(s.h, int(math.ceil(q[:, 1].max() + mar)) + 1)
        return x0, y0, x1, y1

    def _fix(s, q, x0, y0):
        return np.round((q - (x0, y0)) * (1 << SH)).astype(np.int32)

    def comp(s, mask, roi, col, alpha=1.0, clip=True, limit=None):
        x0, y0, x1, y1 = roi
        dst = s.img[y0:y1, x0:x1].astype(np.float32)
        la = mask.astype(np.float32) * (alpha / 255.0)
        if limit is not None: la = la * limit
        a = dst[..., 3] / 255.0
        col = bgr(col)
        if clip:
            dst[..., :3] = dst[..., :3] * (1 - la[..., None]) + col[None, None] * (la * a)[..., None]
        else:
            dst[..., :3] = dst[..., :3] * (1 - la[..., None]) + col[None, None] * la[..., None]
            dst[..., 3] = (a + la * (1 - a)) * 255.0
        s.img[y0:y1, x0:x1] = np.clip(dst + 0.5, 0, 255).astype(np.uint8)

    def poly(s, pts, col, alpha=1.0, clip=True, blur=0.0, limit=None):
        q = s.px(pts); roi = s._roi(q, 2 + blur * 3 * s.m)
        x0, y0, x1, y1 = roi
        if x1 - x0 < 2 or y1 - y0 < 2: return None
        mk = np.zeros((y1 - y0, x1 - x0), np.uint8)
        cv2.fillPoly(mk, [s._fix(q, x0, y0)], 255, lineType=cv2.LINE_AA, shift=SH)
        if blur > 0:
            k = max(0.6, blur * s.m); mk = cv2.GaussianBlur(mk, (0, 0), k)
        lm = None if limit is None else limit(roi)
        s.comp(mk, roi, col, alpha, clip, lm)
        return roi

    def stroke(s, pts, w, col, alpha=1.0, clip=True, closed=False, limit=None):
        q = s.px(pts); t = max(1, int(round(w * s.m)))
        roi = s._roi(q, t + 2)
        x0, y0, x1, y1 = roi
        if x1 - x0 < 2 or y1 - y0 < 2: return None
        mk = np.zeros((y1 - y0, x1 - x0), np.uint8)
        f = s._fix(q, x0, y0)
        cv2.polylines(mk, [f], closed, 255, t, cv2.LINE_AA, shift=SH)
        if t >= 3:
            for j in ((0, -1) if not closed else ()):
                cv2.circle(mk, (int(f[j][0]), int(f[j][1])), int(t * (1 << SH) / 2), 255, -1, cv2.LINE_AA, SH)
        lm = None if limit is None else limit(roi)
        s.comp(mk, roi, col, alpha, clip, lm)
        return roi

    def ell(s, c, rx, ry, col, alpha=1.0, clip=True, ang=0.0, blur=0.0, limit=None):
        ts = np.linspace(0, 2 * math.pi, 40, endpoint=False)
        a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
        u = np.cos(ts) * rx; v = np.sin(ts) * ry
        return s.poly(np.stack([c[0] + u * ca - v * sa, c[1] + u * sa + v * ca], axis=1), col, alpha, clip, blur, limit)

    def maskof(s, pts, roi):
        """coverage (0..1) of a polygon inside roi"""
        x0, y0, x1, y1 = roi
        mk = np.zeros((y1 - y0, x1 - x0), np.uint8)
        cv2.fillPoly(mk, [s._fix(s.px(pts), x0, y0)], 255, lineType=cv2.LINE_AA, shift=SH)
        return mk.astype(np.float32) / 255.0


# ------------------------------------------------------------------------------------------------ eyes as a frame
def _eyes(R):
    out = []
    for e in R.eyes:
        an = math.radians(e['angle'])
        out.append(dict(e=e, c=(float(e['c'][0]), float(e['c'][1])), rx=e['rx'], ry=e['ry'], inner=e['inner'], ca=math.cos(an), sa=math.sin(an)))
    return out


def _loc(E, u, v):
    """eye coords (u along the eye, v down) -> picture"""
    u = np.asarray(u, np.float64); v = np.asarray(v, np.float64)
    return np.stack([E['c'][0] + u * E['ca'] - v * E['sa'], E['c'][1] + u * E['sa'] + v * E['ca']], axis=-1)


def _brow(pen, R, E, spec, col, wk):
    lift, tilt, curve = (tuple(spec) + (0.0, 0.0))[:3]
    e = E['e']; rx, ry, inner = E['rx'], E['ry'], E['inner']
    gap = ry * 0.40 + e['cover'] * 0.7
    ts = np.linspace(-1, 1, 15)                               # -1 = outer end ... +1 = the end by the nose
    bl = R.meta.get('brow_len', 1.0)
    u = inner * (ts * rx * 0.86 * bl - rx * 0.12)             # (stops short of the nose, so two brows stay two)
    v = -ry - gap - lift * ry + math.tan(math.radians(clamp(tilt, -40, 40))) * ts * rx * 0.85 - curve * ry * (1 - ts * ts)
    lw = max(ry * 0.105, e['lw'] * 1.15) * wk
    hw = lw * (0.50 + 0.50 * (ts + 1) / 2)                    # fuller towards the nose, like a brush stroke
    du = np.gradient(u); dv = np.gradient(v); nn = np.sqrt(du * du + dv * dv) + 1e-6
    nx, ny = -dv / nn, du / nn
    top = _loc(E, u + nx * hw, v + ny * hw); bot = _loc(E, u - nx * hw, v - ny * hw)
    pen.poly(np.vstack([top, bot[::-1]]), col, 1.0, clip=True)
    for j in (0, -1):
        c = _loc(E, u[j], v[j]); pen.ell((float(c[0]), float(c[1])), hw[j], hw[j], col, 1.0, clip=True)


def _drop(pen, x, y, r, alpha=1.0, clip=True, up=True):
    """a teardrop: round below, pointed above"""
    ts = np.linspace(math.radians(-55), math.radians(235), 16)
    pts = [(x + r * math.cos(t), y + r * math.sin(t)) for t in ts]
    pts.append((x, y - r * 2.3))
    pen.poly(pts, '#4a9fe0', alpha, clip)
    pts2 = [(x + (px_ - x) * 0.78, y + (py_ - y) * 0.78 + r * 0.04) for px_, py_ in pts]
    pen.poly(pts2, '#c9eeff', alpha, clip)
    pen.ell((x - r * 0.3, y - r * 0.15), r * 0.22, r * 0.32, '#ffffff', alpha, clip, ang=20)


def _star(c, r0, r1, n=5, rot=-90.0):
    pts = []
    for i in range(n * 2):
        a = math.radians(rot + i * 180.0 / n); r = r0 if i % 2 == 0 else r1
        pts.append((c[0] + r * math.cos(a), c[1] + r * math.sin(a)))
    return pts


def _spark(pen, c, r, col='#ffffff', alpha=1.0, limit=None):
    pts = []
    for i in range(8):
        a = math.radians(-90 + i * 45); rr = r if i % 2 == 0 else r * 0.26
        pts.append((c[0] + rr * math.cos(a), c[1] + rr * math.sin(a)))
    pen.poly(pts, col, alpha, True, limit=limit)


def _eye_symbol(pen, R, E, kind, t, i):
    e = E['e']; rx, ry, inner = E['rx'], E['ry'], E['inner']
    c = E['c']; s = min(rx, ry)
    lash = e['cover'] > 0
    P = np.asarray(e['P'], np.float64)
    shut = kind in ('gt', 'cross')
    fill = e['skinc'] if shut else e['white']
    # the opening is papered over (a hair's breadth inside, so the eye's own outline stays crisp)
    cc = P.mean(axis=0); Pi = cc + (P - cc) * (0.97 if not lash else 1.0)
    pen.poly(Pi, fill, 1.0, True)
    def lim(roi): return pen.maskof(Pi, roi)
    ink = e['linec']
    if kind == 'heart':
        ts = np.linspace(0, 2 * math.pi, 40, endpoint=False)
        k = s * 0.72 / 17.0 * (1 + 0.08 * math.sin(t * 9 + i))
        hx = 16 * np.sin(ts) ** 3; hy = -(13 * np.cos(ts) - 5 * np.cos(2 * ts) - 2 * np.cos(3 * ts) - np.cos(4 * ts))
        pen.poly(np.stack([c[0] + hx * k, c[1] + hy * k - s * 0.04], axis=1), '#ff2f6d', 1.0, True, limit=lim)
        pen.ell((c[0] - s * 0.28, c[1] - s * 0.3), s * 0.11, s * 0.16, '#ffffff', 0.95, True, ang=-30, limit=lim)
    elif kind == 'star':
        k = 1 + 0.08 * math.sin(t * 9 + i)
        pen.poly(_star(c, s * 0.86 * k, s * 0.40 * k, rot=-90 + 10 * math.sin(t * 5)), '#e08a00', 1.0, True, limit=lim)
        pen.poly(_star(c, s * 0.72 * k, s * 0.31 * k, rot=-90 + 10 * math.sin(t * 5)), '#ffd83a', 1.0, True, limit=lim)
        pen.ell((c[0] - s * 0.12, c[1] - s * 0.16), s * 0.09, s * 0.12, '#ffffff', 0.9, True, limit=lim)
    elif kind == 'spiral':
        ts = np.linspace(0, 2 * math.pi * 2.4, 60)
        rr = s * 0.78 * ts / ts[-1]; a0 = t * 7 * (1 if i % 2 == 0 else -1)
        pen.stroke(np.stack([c[0] + rr * np.cos(ts + a0), c[1] + rr * np.sin(ts + a0)], axis=1), min(max(e['lw'] * 1.1, s * 0.11), s * 0.15), ink, 1.0, True, limit=lim)
    elif kind == 'gt':                                           # > <  (squeezed shut)
        w = min(max(e['lw'] * 1.5, s * 0.15), s * 0.22)
        pts = _loc(E, np.array([-0.62, 0.52, -0.62]) * rx * inner, np.array([-0.56, 0.0, 0.56]) * ry)
        pen.stroke(pts, w, ink, 1.0, True)
    elif kind == 'cross':                                        # X X  (out cold)
        w = min(max(e['lw'] * 1.5, s * 0.15), s * 0.22)
        pen.stroke(_loc(E, np.array([-0.55, 0.55]) * rx, np.array([-0.55, 0.55]) * ry), w, ink, 1.0, True)
        pen.stroke(_loc(E, np.array([-0.55, 0.55]) * rx, np.array([0.55, -0.55]) * ry), w, ink, 1.0, True)
    elif kind == 'dot':
        pen.ell(c, s * 0.13, s * 0.13, ink, 1.0, True)


def _mouth_ink(R):
    M = R.mouth
    if '_inc' not in M:
        try:
            spr = M['spr'][0]; mk = M['mask'][0]
            px = spr[..., :3][mk > 200].reshape(-1, 3).astype(np.float32)
            lum = px.sum(axis=1)
            M['_inc'] = np.median(px[lum <= np.percentile(lum, 35)], axis=0) if len(px) > 20 else bgr('#5a1626')
            if M['_inc'].sum() > 330: M['_inc'] = M['_inc'] * 0.55
        except Exception:
            M['_inc'] = bgr('#5a1626')
    return M['_inc']


def mouth_shape(R, out, m, L, S):
    """replace the drawn mouth by one cut from paper"""
    M = R.mouth; kind = S.get('m_shape')
    cx, cy = M['c']; h = M['ry']; w = max(M['rx'], 0.8 * M['ry']) * R.meta.get('mshape_k', 1.0)
    Rr = 1.5 * max(M['rx'], h) + 8
    x0, y0, x1, y1 = R._roi(m, cx, cy, Rr, Rr, out.shape)
    if x1 <= x0 or y1 <= y0: return
    out[y0:y1, x0:x1] = M['plate'][L][y0:y1, x0:x1]
    pen = Pen(R, out, m)
    an = math.radians(M['angle']); ca, sa = math.cos(an), math.sin(an)
    uc = (M['u0'] + M['u1']) / 2; vc = M['v0'] + (M['v1'] - M['v0']) * 0.38
    def Lp(u, v):
        u = np.asarray(u, np.float64) + uc; v = np.asarray(v, np.float64) + vc
        return np.stack([cx + u * ca - v * sa, cy + u * sa + v * ca], axis=-1)
    ink = M['linec']; lw = M['lw'] * 1.15; dark = _mouth_ink(R)
    f = float(R.faces)
    ts = np.linspace(-1, 1, 25)
    k = S.get('m_k', 1.0)
    if kind == 'smile':
        sg = 0.30 * w; pen.stroke(Lp(0.78 * w * ts, sg * (1 - ts * ts) - sg * 0.55), lw, ink)
    elif kind == 'frown':
        sg = 0.26 * w; pen.stroke(Lp(0.70 * w * ts, -sg * (1 - ts * ts) + sg * 0.6), lw, ink)
    elif kind == 'flat':
        pen.stroke(Lp(0.58 * w * ts, 0 * ts), lw, ink)
    elif kind == 'smirk':
        up = np.array([smooth(clamp((t_ * f + 1) / 2)) for t_ in ts])
        pen.stroke(Lp(0.70 * w * ts, 0.13 * w * (1 - ts * ts) - 0.30 * w * up + 0.10 * w), lw, ink)
    elif kind == 'wavy':
        pen.stroke(Lp(0.74 * w * ts, 0.10 * w * np.sin(ts * math.pi * 2.3)), lw, ink)
    elif kind == 'zigzag':
        us = np.linspace(-0.70, 0.70, 8) * w; vs = np.array([0.11, -0.11] * 4) * w
        pen.stroke(Lp(us, vs), lw, ink)
    elif kind == 'cat':
        pen.stroke(Lp(0.56 * w * ts, 0.20 * w * np.abs(np.sin(math.pi * ts)) - 0.07 * w), lw, ink)
    elif kind == 'pout':
        pen.stroke(Lp(0.34 * w * ts, -0.11 * w * (1 - ts * ts) + 0.03 * w), lw, ink)
        pen.stroke(Lp(0.17 * w * ts, 0.05 * w * (1 - ts * ts) + 0.17 * w), lw * 0.8, ink)
    elif kind in ('o', 'kiss', 'gasp'):
        a_, b_ = {'o': (0.25, 0.30), 'kiss': (0.14, 0.17), 'gasp': (0.36, 0.56)}[kind]
        b_ = min(b_ * w, h * 1.05) * k; a_ = a_ * w
        cen = Lp(0.0, b_ * 0.35)
        tt = np.linspace(0, 2 * math.pi, 40, endpoint=False)
        ring = Lp(a_ * np.cos(tt), b_ * 0.35 + b_ * np.sin(tt))
        pen.poly(ring, dark)
        if kind == 'gasp':
            tg = Lp(a_ * 0.62 * np.cos(tt), b_ * 0.35 + b_ * 0.72 + b_ * 0.34 * np.sin(tt))
            pen.poly(tg, '#f0718f', 1.0, True, limit=lambda roi: pen.maskof(ring, roi))
        pen.stroke(ring, lw, ink, closed=True)
    elif kind == 'tri':
        pts = chaikin(Lp(np.array([0, 0.30, -0.30]) * w, np.array([-0.10, 0.30, 0.30]) * w), 2, closed=True)
        pen.poly(pts, dark); pen.stroke(pts, lw, ink, closed=True)
    elif kind in ('grit', 'grin'):
        if kind == 'grit':
            top = -0.14 * w + 0.07 * w * ts * ts; bot = 0.17 * w + 0.07 * w * ts * ts; hw_ = 0.70 * w
        else:
            top = 0.14 * w * (1 - ts * ts) - 0.16 * w; bot = 0.46 * w * (1 - ts * ts) - 0.14 * w; hw_ = 0.80 * w
        up_ = Lp(hw_ * ts, top); lo_ = Lp(hw_ * ts, bot)
        ring = np.vstack([up_, lo_[::-1]])
        pen.poly(ring, '#ffffff')
        lim = lambda roi: pen.maskof(ring, roi)
        for q in (-0.6, -0.3, 0.0, 0.3, 0.6):
            j = int(round((q + 1) / 2 * (len(ts) - 1)))
            pen.stroke(np.vstack([up_[j], lo_[j]]), lw * 0.55, ink, 0.75, True, limit=lim)
        pen.stroke((up_ + lo_) / 2, lw * 0.55, ink, 0.75, True, limit=lim)
        pen.stroke(ring, lw, ink, closed=True)
    elif kind == 'tongue':
        sg = 0.26 * w
        tt = np.linspace(0, 2 * math.pi, 30, endpoint=False)
        tc = (f * 0.16 * w, 0.24 * w)
        tg = Lp(tc[0] + 0.21 * w * np.cos(tt), tc[1] + 0.26 * w * np.sin(tt))
        pen.poly(tg, '#ff7fa8'); pen.stroke(tg, lw * 0.9, ink, closed=True)
        pen.stroke(Lp(np.array([tc[0], tc[0]]), np.array([tc[1] - 0.10 * w, tc[1] + 0.12 * w])), lw * 0.6, ink, 0.6)
        cover = Lp(0.80 * w * ts, sg * (1 - ts * ts) - sg * 0.55 - lw * 0.6)
        pen.poly(np.vstack([cover, Lp(0.80 * w * ts[::-1], 0 * ts - 0.5 * w)]), M['skinc'], 1.0, True,
                 limit=lambda roi: pen.maskof(np.vstack([Lp(0.5 * w * ts, 0 * ts - 0.5 * w), Lp(0.5 * w * ts[::-1], sg * (1 - ts[::-1] ** 2) - sg * 0.55)]), roi))
        pen.stroke(Lp(0.78 * w * ts, sg * (1 - ts * ts) - sg * 0.55), lw, ink)


def needs(S):
    return bool(S.get('fx') or S.get('eye') or S.get('eye0') or S.get('eye1') or S.get('brow') is not None
                or S.get('brow0') is not None or S.get('brow1') is not None)


def apply(R, out, m, S, L=0):
    """brows, symbol eyes and stuck-on effects (after the lids and the mouth are done)"""
    if not R.eyes: return
    pen = Pen(R, out, m)
    ES = _eyes(R)
    t = float(S.get('_t', 0.0))
    fx = S.get('fx') or ()
    rxm = sum(E['rx'] for E in ES) / len(ES); rym = sum(E['ry'] for E in ES) / len(ES)
    mid = (sum(E['c'][0] for E in ES) / len(ES), sum(E['c'][1] for E in ES) / len(ES))
    bk = -float(R.faces)                                         # towards the back of the head
    back = max(ES, key=lambda E: E['c'][0] * bk)                 # the eye nearest the back of the head
    off = R.meta.get('fx_off', {})
    # ---- on the skin first
    if 'gloom' in fx:
        gy = mid[1] - rym * 2.9
        pen.poly([(mid[0] - rxm * 3.2, gy - rym), (mid[0] + rxm * 3.2, gy - rym), (mid[0] + rxm * 3.2, mid[1] - rym * 0.9),
                  (mid[0] - rxm * 3.2, mid[1] - rym * 0.9)], '#2b2f6b', 0.20, True, blur=rym * 0.5)
        for j in range(7):
            x = mid[0] + (j - 3) * rxm * 0.62 + rxm * 0.1 * math.sin(j * 2.3)
            ln = rym * (1.5 + 0.9 * abs(math.sin(j * 1.7 + 0.6)) + 0.12 * math.sin(t * 3 + j))
            pen.stroke([(x, gy), (x, gy + ln)], max(2.0, rym * 0.07), '#2b2f6b', 0.55, True)
    if 'blush' in fx:
        for E in ES:
            c = _loc(E, -E['inner'] * E['rx'] * 0.10, E['ry'] * 1.42)
            pen.ell((float(c[0]), float(c[1])), E['rx'] * 0.62, E['ry'] * 0.30, '#ff5f86', 0.50, True, blur=E['ry'] * 0.14)
            for q in (-0.3, 0.0, 0.3):
                a = _loc(E, -E['inner'] * E['rx'] * 0.10 + q * E['rx'] - E['ry'] * 0.08, E['ry'] * 1.42 + E['ry'] * 0.16)
                b = _loc(E, -E['inner'] * E['rx'] * 0.10 + q * E['rx'] + E['ry'] * 0.08, E['ry'] * 1.42 - E['ry'] * 0.16)
                pen.stroke(np.vstack([a, b]), max(1.5, E['ry'] * 0.045), '#e8365f', 0.55, True)
    # ---- eyes
    for i, E in enumerate(ES):
        kind = S.get('eye%d' % i, S.get('eye'))
        if kind: _eye_symbol(pen, R, E, kind, t, i)
    if 'sparkle' in fx:
        for i, E in enumerate(ES):
            s = min(E['rx'], E['ry']); P = np.asarray(E['e']['P'], np.float64)
            pu = E['e'].get('pupil')
            if pu is not None and pu[2] < 0.45 * s:              # dot eyes have no room for a glint: it twinkles beside them
                k = 1 + 0.3 * math.sin(t * 8 + i * 2)
                c1 = _loc(E, -E['inner'] * E['rx'] * 1.25, -E['ry'] * 1.05)
                for cc_, r_ in ((c1, s * 0.34 * k),):
                    pts = [(float(cc_[0]) + (r_ if j % 2 == 0 else r_ * 0.3) * math.cos(math.radians(-90 + j * 45)),
                            float(cc_[1]) + (r_ if j % 2 == 0 else r_ * 0.3) * math.sin(math.radians(-90 + j * 45))) for j in range(8)]
                    pen.poly(pts, '#ffffff', 1.0, False)
                    pen.poly([(float(cc_[0]) + (x - float(cc_[0])) * 0.72, float(cc_[1]) + (y - float(cc_[1])) * 0.72) for x, y in pts], '#ffd83a', 1.0, False)
                continue
            lim = lambda roi, P=P: pen.maskof(P, roi)
            k = 1 + 0.22 * math.sin(t * 8 + i * 2)
            _spark(pen, (E['c'][0] - s * 0.34, E['c'][1] - s * 0.36), s * 0.42 * k, limit=lim)
            _spark(pen, (E['c'][0] + s * 0.36, E['c'][1] + s * 0.34), s * 0.22 * (2 - k), limit=lim)
    # ---- brows
    col = R.meta.get('brow')
    wk = R.meta.get('brow_w', 1.0)
    for i, E in enumerate(ES):
        spec = S.get('brow%d' % i, S.get('brow'))
        if spec is not None:
            _brow(pen, R, E, spec, bgr(col) if col is not None else E['e']['linec'], wk)
    # ---- water
    if 'tears' in fx or 'tearjoy' in fx:
        for i, E in enumerate(ES):
            rx, ry = E['rx'], E['ry']
            if 'tears' in fx:
                well = _loc(E, 0.0, ry * 0.80)
                P = np.asarray(E['e']['P'], np.float64)
                pen.ell((float(well[0]), float(well[1])), rx * 0.62, ry * 0.24, '#bfe9ff', 0.85, True, limit=lambda roi, P=P: pen.maskof(P, roi))
                for j in range(2):
                    ph = (t * 0.85 + i * 0.37 + j * 0.5) % 1.0
                    c = (E['c'][0] - E['inner'] * rx * (0.15 + 0.25 * j), E['c'][1] + ry * (1.05 + 2.3 * ph))
                    _drop(pen, float(c[0]), float(c[1]), ry * 0.17, alpha=clamp((1 - ph) * 3), clip=True)
            else:
                c = _loc(E, -E['inner'] * rx * 1.05, ry * 0.15)
                _drop(pen, float(c[0]), float(c[1]), ry * 0.15, 1.0, clip=True)
    if 'bawl' in fx:
        for i, E in enumerate(ES):
            rx, ry = E['rx'], E['ry']
            ts = np.linspace(0, 1, 16)
            x0_ = -E['inner'] * rx * 0.15; wv = rx * 0.34
            wob = 0.10 * rx * np.sin(ts * 9 - t * 12 + i)
            def _dn(E_, u_, v_): return np.stack([E_['c'][0] + np.asarray(u_, np.float64), E_['c'][1] + np.asarray(v_, np.float64)], axis=-1)
            left = _dn(E, x0_ - wv - wob * 0.6, ry * (0.75 + 3.6 * ts)); right = _dn(E, x0_ + wv + wob, ry * (0.75 + 3.6 * ts))
            band = np.vstack([left, right[::-1]])
            pen.poly(band, '#4a9fe0', 0.95, False)
            li = _dn(E, x0_ - wv * 0.72 - wob * 0.6, ry * (0.75 + 3.5 * ts)); ri = _dn(E, x0_ + wv * 0.72 + wob, ry * (0.75 + 3.5 * ts))
            pen.poly(np.vstack([li, ri[::-1]]), '#c9eeff', 0.95, False)
            hl = _dn(E, x0_ - wv * 0.25 + wob * 0.5, ry * (0.9 + 3.2 * ts))
            pen.stroke(hl, max(1.5, rx * 0.07), '#ffffff', 0.9, False)
    if 'sweat' in fx:
        ph = (t * 0.75) % 1.0
        o = off.get('sweat', (0.0, 0.0))
        x = back['c'][0] + bk * back['rx'] * 1.45 + o[0]; y = back['c'][1] - back['ry'] * 1.35 + back['ry'] * 1.1 * ph + o[1]
        _drop(pen, x, y, back['ry'] * 0.30, alpha=clamp((1 - ph) * 4) * clamp(ph * 8), clip=False)
    if 'anger' in fx:
        o = off.get('anger', (0.0, 0.0))
        s = rym * 0.62 * (1 + 0.14 * math.sin(t * 15))
        c = (mid[0] + bk * rxm * 1.9 + o[0], mid[1] - rym * 2.5 + o[1])
        arcs = []
        for qx, qy in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
            arcs.append(chaikin([(c[0] + qx * s * 0.30, c[1] + qy * s * 1.0), (c[0] + qx * s * 0.34, c[1] + qy * s * 0.34),
                                 (c[0] + qx * s * 1.0, c[1] + qy * s * 0.30)], 2))
        for a in arcs: pen.stroke(a, s * 0.44, '#ffffff', 1.0, False)
        for a in arcs: pen.stroke(a, s * 0.22, '#e8202a', 1.0, False)
