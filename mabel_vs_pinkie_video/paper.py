"""Paper-craft look for the cutout edition: each puppet is a piece of cut paper (off-white cut edge, a shadow where
it lifts off the page, grain), puppets arrive the way paper does (slapped down, dangling on a thread, snipped out of
a notebook page with scissors) and the whole frame gets a paper tooth."""
import math
import numpy as np
import cv2
from engine import *
import engine as E

PAPER = '#fdf8ec'
_KER = {}


def _ker(r):
    if r not in _KER: _KER[r] = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    return _KER[r]


def _qs(img, lh, anchor):
    s = Sprite.__new__(Sprite)
    s.mips = [img]; s.h, s.w = img.shape[:2]; s.pad = 0; s.ch, s.cw = s.h, s.w
    s.lh = lh; s.ppu = s.ch / lh; s.lw = s.cw / s.ppu; s.anchor = anchor; s._var = {}
    return s


def paper_sprite(R, T, S, hpx, outline=True, gray=0.0, dark=1.0, tint=None, sil=None, flip=False, shadow=True, edge=1.0):
    """render a posed cutout puppet as a piece of cut paper -> (Sprite, k px per picture px)"""
    buf, k, _ = R.render(T, S, hpx)
    a = buf[..., 3]
    ys = np.flatnonzero(a.max(axis=1)); xs = np.flatnonzero(a.max(axis=0))
    if len(ys) == 0: return None, k
    r = max(2, int(round(hpx * 0.015 * edge))) if outline else 0
    so = max(2.0, hpx * 0.016) if shadow else 0.0          # how far the paper's shadow falls
    sg = max(1.2, hpx * 0.008)
    pad = int(r + so + sg * 2.5 + 3)
    x0, x1, y0, y1 = xs[0] - pad, xs[-1] + 1 + pad, ys[0] - pad, ys[-1] + 1 + pad
    bx0, by0 = max(x0, 0), max(y0, 0)
    img = buf[by0:min(y1, buf.shape[0]), bx0:min(x1, buf.shape[1])]
    img = cv2.copyMakeBorder(img, by0 - y0, max(0, y1 - buf.shape[0]), bx0 - x0, max(0, x1 - buf.shape[1]), cv2.BORDER_CONSTANT,
                             value=(0, 0, 0, 0))
    # brass paper fasteners where the limbs are pinned on
    br = max(1.6, hpx * 0.0105)
    if br >= 2.2 and not sil:
        img = img.copy()
        for z_, p in R.shown(T):
            if z_ <= 0 or getattr(p, 'nobrad', False): continue
            fx_, fy_ = R.forward_pt(p.pivot[0], p.pivot[1], T, p.name)
            c = (int(round(((fx_ + R.ox) * k - x0) * 16)), int(round(((fy_ + R.oy) * k - y0) * 16)))
            cv2.circle(img, c, int(br * 16), (28, 78, 122, 255), -1, cv2.LINE_AA, 4)
            cv2.circle(img, c, int(br * 0.78 * 16), (70, 170, 226, 255), -1, cv2.LINE_AA, 4)
            cv2.circle(img, (c[0] - int(br * 5), c[1] - int(br * 5)), int(br * 0.3 * 16), (190, 235, 255, 255), -1, cv2.LINE_AA, 4)
    a = img[..., 3]
    if sil:
        col = np.array(C(sil), np.float32)
        img = np.dstack([(col[None, None] * (a[..., None] / 255.0)).astype(np.uint8), a])
    else:
        if gray > 0.01 or dark < 0.99:
            rgb = img[..., :3].astype(np.float32)
            g = cv2.cvtColor(img[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None]
            rgb = (rgb + (g - rgb) * gray) * dark
            img = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), a])
        if tint:
            col = np.array(C(tint[0]), np.float32); am = tint[1]
            rgb = img[..., :3].astype(np.float32) * (1 - am) + col[None, None] * (a[..., None] / 255.0) * am
            img = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), a])
    out = img.astype(np.float32)
    if outline:
        d = cv2.dilate(a, _ker(r))
        d = cv2.GaussianBlur(d, (0, 0), 1.0)
        d = np.clip((d.astype(np.float32) - 90) * (255 / 110.0), 0, 255)
        col = np.array(C(outline if isinstance(outline, str) else PAPER), np.float32)
        if not isinstance(outline, str) and (gray > 0.01 or dark < 0.99): col = col * dark
        w = d * (255 - a.astype(np.float32)) / (255.0 * 255.0)
        out[..., :3] += col[None, None] * w[..., None]
        out[..., 3] += 255.0 * w
    if shadow:
        al = np.clip(out[..., 3], 0, 255)
        M = np.float32([[1, 0, so * 0.75 * (-1 if flip else 1)], [0, 1, so]])
        sh = cv2.warpAffine(al, M, (al.shape[1], al.shape[0]))
        sh = cv2.GaussianBlur(sh, (0, 0), sg) * 0.34
        out[..., 3] = al + (1 - al / 255.0) * sh
    img = np.ascontiguousarray(np.clip(out, 0, 255).astype(np.uint8))
    anchor = ((R.gx * k - x0) / img.shape[1], (R.gy * k - y0) / img.shape[0])
    return _qs(img, img.shape[0] / k, anchor), k


# ------------------------------------------------------------------ the notebook page a puppet is snipped out of
_CARDS = {}


def card(R):
    """-> dict(spr=page Sprite anchored at the puppet's feet, path=[(dx,dy) picture px from the feet] the scissors follow)"""
    if R.name in _CARDS: return _CARDS[R.name]
    hpx = 420.0
    buf, k, _ = R.render({}, {}, hpx)
    a = buf[..., 3]
    ys = np.flatnonzero(a.max(axis=1)); xs = np.flatnonzero(a.max(axis=0))
    mx = int(hpx * 0.13)
    x0, x1, y0, y1 = xs[0] - mx, xs[-1] + 1 + mx, ys[0] - mx, ys[-1] + 1 + int(mx * 0.7)
    w, h = x1 - x0, y1 - y0
    pg = np.zeros((h, w, 4), np.float32)
    pg[..., :3] = np.array(C('#fbf6e6'), np.float32); pg[..., 3] = 255
    step = max(10, int(hpx * 0.062))
    for yy in range(int(step * 1.6), h, step):
        cv2.line(pg, (0, yy), (w, yy), (232, 205, 150, 255), 1, cv2.LINE_AA)            # ruled lines (BGR)
    cv2.line(pg, (int(w * 0.09), 0), (int(w * 0.09), h), (150, 150, 240, 255), 2, cv2.LINE_AA)   # margin
    for yy in range(step, h, step * 3):
        cv2.circle(pg, (int(w * 0.045), yy), max(3, int(step * 0.3)), (0, 0, 0, 0), -1, cv2.LINE_AA)   # punch holes
    # dashed cut line around the figure
    sil = np.zeros((h, w), np.uint8)
    sub = a[max(y0, 0):min(y1, a.shape[0]), max(x0, 0):min(x1, a.shape[1])]
    sil[max(0, -y0):max(0, -y0) + sub.shape[0], max(0, -x0):max(0, -x0) + sub.shape[1]] = sub
    g = max(4, int(hpx * 0.03))
    big = cv2.dilate((sil > 60).astype(np.uint8), _ker(g))
    big = cv2.morphologyEx(big, cv2.MORPH_CLOSE, _ker(g * 2))
    cs, _ = cv2.findContours(big, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)[:, 0, :].astype(np.float32)
    seg = np.sqrt((np.diff(c, axis=0) ** 2).sum(axis=1)); L = np.concatenate([[0], np.cumsum(seg)])
    dash = hpx * 0.035
    i0 = 0
    while i0 < len(c) - 1:
        i1 = int(np.searchsorted(L, L[i0] + dash))
        cv2.polylines(pg, [np.round(c[i0:i1 + 1] * 16).astype(np.int32)], False, (90, 80, 80, 255), 2, cv2.LINE_AA, shift=4)
        i0 = int(np.searchsorted(L, L[i0] + dash * 1.8))
    pg[..., :3] *= pg[..., 3:4] / 255.0
    # top-most point first, clockwise
    s0 = int(np.argmin(c[:, 1])); c = np.roll(c, -s0, axis=0)
    n = 90
    idx = np.linspace(0, len(c) - 1, n).astype(int)
    gx, gy = R.gx * k - x0, R.gy * k - y0
    path = [((c[i, 0] - gx) / k, (c[i, 1] - gy) / k) for i in idx]
    spr = _qs(np.ascontiguousarray(np.clip(pg, 0, 255).astype(np.uint8)), h / k, (gx / w, gy / h))
    _CARDS[R.name] = dict(spr=spr, path=path)
    return _CARDS[R.name]


def draw_card(G, R, x, y, unit, fx, a, dur, cam=True, rot=0.0):
    """the page + the scissors working their way round; a = seconds since the entrance began. -> puppet scale bump"""
    cd = card(R)
    k1 = clamp(a / (dur * 0.62)); k2 = clamp((a - dur * 0.62) / (dur * 0.38))
    fall = ease_in(k2)
    if k2 < 1:
        G.spr(cd['spr'], x + fall * 60 * fx, y + fall * 620, h=cd['spr'].lh * unit, rot=rot - 3 + fall * 26 * fx, flip=fx < 0,
              alpha=1.0 - 0.5 * fall, cam=cam)
    return k1, k2, cd


def draw_scissors(G, cd, x, y, unit, fx, k1, k2, cam=True, rot=0.0):
    if k2 >= 1: return
    p = cd['path']; f = clamp(k1) * (len(p) - 1); i = int(f); j = min(i + 1, len(p) - 1); q = f - i
    px = lerp(p[i][0], p[j][0], q) * fx; py = lerp(p[i][1], p[j][1], q)
    dx = (p[j][0] - p[i][0]) * fx; dy = p[j][1] - p[i][1]
    ang = math.degrees(math.atan2(dy, dx)) if (dx or dy) else 0.0
    a0 = math.radians(rot - 3); ca, sa = math.cos(a0), math.sin(a0)
    sx_, sy_ = px * unit, py * unit
    snip = 10 * math.sin(G.t * 38)
    G.em('✂', x + sx_ * ca - sy_ * sa + k2 * 240 * fx, y + sx_ * sa + sy_ * ca - k2 * 160, size=max(46, 150 * unit * 3.2) if unit < 0.2 else 90,
         rot=ang + 135 + snip, alpha=1 - k2, cam=cam)


# ------------------------------------------------------------------ whole-frame paper tooth
_TEX = {}


def grain(f, fi):
    """multiply the frame by a paper-fibre texture (changes every few frames, like re-shot stop motion)"""
    h, w = f.shape[:2]
    key = (h, w)
    if key not in _TEX:
        r = np.random.RandomState(77)
        n = r.normal(0, 1, (h // 2 + 2, w // 2 + 2)).astype(np.float32)
        fine = cv2.resize(cv2.GaussianBlur(n, (0, 0), 0.8), (w, h), interpolation=cv2.INTER_LINEAR)
        fib = cv2.GaussianBlur(r.normal(0, 1, (h // 2 + 2, w // 2 + 2)).astype(np.float32), (0, 0), sigmaX=7, sigmaY=0.7)
        fib = cv2.resize(fib, (w, h), interpolation=cv2.INTER_LINEAR)
        blot = cv2.resize(cv2.GaussianBlur(r.normal(0, 1, (h // 16 + 2, w // 16 + 2)).astype(np.float32), (0, 0), 2.5), (w, h),
                          interpolation=cv2.INTER_CUBIC)
        t = 128 + 4.0 * fine / fine.std() + 3.2 * fib / fib.std() + 2.5 * blot / blot.std()
        t = np.clip(t, 96, 160).astype(np.uint8)
        _TEX[key] = [cv2.merge([v, v, v]) for v in (t, t[::-1, ::-1].copy(), t[:, ::-1].copy(), t[::-1].copy())]
    tex = _TEX[key][(fi // 4) % 4]
    cv2.multiply(f, tex, dst=f, scale=1.0 / 128.0)
    return f


SCRAP = ['#fdf8ec', '#f3ecd8', '#fffdf6', '#e9dfc4', '#ffd9ec', '#d9f2ff']


def page_turn(G, u, dur=0.26, seed=0):
    """a fresh sheet: the old page is whisked off sideways (drawn over the new shot for its first moments)"""
    if u >= dur: return
    k = ease_out(u / dur)
    d = 1 if seed % 2 == 0 else -1
    x = lerp(-260, W + 420, k) if d > 0 else lerp(W + 260, -420, k)
    if d > 0: pts = [(x, -10), (W + 500, -10), (W + 500, H + 10), (x - 190, H + 10)]
    else: pts = [(x, -10), (-500, -10), (-500, H + 10), (x + 190, H + 10)]
    G.poly([(q[0] - 26 * d, q[1]) for q in pts], '#000000', alpha=0.22, cam=False)
    G.poly(pts, PAPER, cam=False)
    step = 46
    for yy in range(40, H, step):
        xa = x - 190 * d * (yy / H)
        G.line([(xa + 40 * d, yy), (xa + (W + 600) * d, yy)], '#bcd3ea', w=1.6, alpha=0.8, cam=False)
    G.line([(x, -10), (x - 190 * d, H + 10)], '#d8cfb8', w=5, cam=False)
