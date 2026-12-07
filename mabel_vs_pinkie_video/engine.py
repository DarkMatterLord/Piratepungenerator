"""Tiny 2D compositing engine for the Mabel vs Pinkie rap battle video.

Everything is a pure function of time, so frames can be rendered in parallel.
Logical canvas is 1280x720; RS scales it to the real pixel size.
"""
import os, json, math, functools
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

cv2.setNumThreads(1)
ROOT = os.path.dirname(os.path.abspath(__file__))
W, H = 1280, 720
RS = float(os.environ.get('RS', '1.0'))
PW, PH = int(round(W * RS)), int(round(H * RS))
FPS = 30
SH = 4  # fractional bits for anti-aliased vector drawing


# ----------------------------------------------------------------- helpers
def C(h):
    """'#rrggbb' -> BGR tuple"""
    if isinstance(h, (tuple, list)): return tuple(int(v) for v in h)
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    return (int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16))


def mix(c1, c2, k):
    c1, c2 = C(c1), C(c2)
    return tuple(int(round(a + (b - a) * k)) for a, b in zip(c1, c2))


def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x
def lerp(a, b, k): return a + (b - a) * k
def smooth(k): k = clamp(k); return k * k * (3 - 2 * k)
def ease_out(k): k = clamp(k); return 1 - (1 - k) ** 3
def ease_in(k): k = clamp(k); return k ** 3
def ease_io(k): k = clamp(k); return 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2


def ease_back(k, s=1.9):
    k = clamp(k); k -= 1
    return k * k * ((s + 1) * k + s) + 1


def ease_elastic(k):
    k = clamp(k)
    if k in (0, 1): return k
    return 2 ** (-9 * k) * math.sin((k * 8 - 0.75) * (2 * math.pi) / 3) + 1


def ramp(u, t0, dur):
    """0 before t0, linear to 1 at t0+dur"""
    return clamp((u - t0) / max(dur, 1e-6))


def pop(u, t0=0.0, dur=0.28):
    """scale factor: 0 before t0, overshoot to 1"""
    if u < t0: return 0.0
    return ease_back(ramp(u, t0, dur))


def bump(u, t0, dur=0.3, amt=0.3):
    """1 normally, 1+amt right at t0 decaying back to 1"""
    if u < t0: return 1.0
    return 1 + amt * math.exp(-(u - t0) / (dur / 3))


def rng(seed): return np.random.RandomState(int(seed) & 0x7fffffff)


def hsv(h, s=1.0, v=1.0):
    h = (h % 1.0) * 6; i = int(h); f = h - i
    p, q, t_ = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    r, g, b = [(v, t_, p), (q, v, p), (p, v, t_), (p, q, v), (t_, p, v), (v, p, q)][i % 6]
    return (int(b * 255), int(g * 255), int(r * 255))


RAINBOW = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#59d96b', '#3fb8ff', '#9b6bff']

# ----------------------------------------------------------------- sprites
class Sprite:
    """Premultiplied BGRA image + mip chain. lh = logical height of the *content* box."""

    def __init__(self, img, lh, anchor=(0.5, 1.0), pad=0):
        self.mips = [np.ascontiguousarray(img)]
        while min(self.mips[-1].shape[:2]) > 48 and len(self.mips) < 6:
            m = self.mips[-1]
            self.mips.append(cv2.resize(m, (max(1, m.shape[1] // 2), max(1, m.shape[0] // 2)), interpolation=cv2.INTER_AREA))
        self.h, self.w = img.shape[:2]
        self.pad = pad
        self.ch, self.cw = self.h - 2 * pad, self.w - 2 * pad  # content size in px
        self.lh = lh
        self.ppu = self.ch / lh  # sprite pixels per logical unit at scale 1
        self.lw = self.cw / self.ppu
        self.anchor = anchor
        self._var = {}

    def var(self, key, fn):
        if key not in self._var: self._var[key] = fn(self)
        return self._var[key]


def premult(bgra):
    a = bgra[..., 3:4].astype(np.float32) / 255.0
    out = bgra.copy()
    out[..., :3] = (bgra[..., :3].astype(np.float32) * a + 0.5).astype(np.uint8)
    return out


def _clone(spr, img, pad=None):
    s = Sprite(img, spr.lh, spr.anchor, spr.pad if pad is None else pad)
    return s


def v_outline(px_frac=0.016, color='#ffffff'):
    """white sticker outline variant"""
    def fn(s):
        img = s.mips[0]
        k = max(2, int(round(s.ch * px_frac)))
        pad = k + 3
        big = cv2.copyMakeBorder(img, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
        a = big[..., 3]
        ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1))
        d = cv2.dilate(a, ker)
        d = cv2.GaussianBlur(d, (0, 0), 1.2)
        d = np.clip((d.astype(np.float32) - 90) * 255 / 110, 0, 255).astype(np.uint8)
        col = np.array(C(color), np.float32)
        base = np.zeros_like(big)
        base[..., :3] = (col[None, None] * (d[..., None] / 255.0)).astype(np.uint8)
        base[..., 3] = d
        inv = (255 - big[..., 3:4]).astype(np.float32) / 255.0
        out = big.astype(np.float32) + base.astype(np.float32) * inv
        s2 = Sprite(np.clip(out, 0, 255).astype(np.uint8), s.lh, s.anchor, s.pad + pad)
        return s2
    return ('o', px_frac, color), fn


def v_sil(color):
    def fn(s):
        img = s.mips[0]
        out = np.zeros_like(img)
        a = img[..., 3:4].astype(np.float32) / 255
        out[..., :3] = (np.array(C(color), np.float32)[None, None] * a).astype(np.uint8)
        out[..., 3] = img[..., 3]
        return _clone(s, out)
    return ('sil', color), fn


def v_gray(amt=1.0, dark=1.0):
    amt = round(amt * 8) / 8; dark = round(dark * 8) / 8
    def fn(s):
        img = s.mips[0].astype(np.float32)
        lum = img[..., 0:1] * 0.114 + img[..., 1:2] * 0.587 + img[..., 2:3] * 0.299
        rgb = (img[..., :3] * (1 - amt) + lum * amt) * dark
        out = np.dstack([np.clip(rgb, 0, 255), img[..., 3:4]]).astype(np.uint8)
        return _clone(s, out)
    return ('gray', amt, dark), fn


def v_tint(color, amt=0.5):
    amt = round(amt * 8) / 8
    def fn(s):
        img = s.mips[0].astype(np.float32)
        a = img[..., 3:4] / 255
        col = np.array(C(color), np.float32)[None, None] * a
        rgb = img[..., :3] * (1 - amt) + col * amt
        return _clone(s, np.dstack([np.clip(rgb, 0, 255), img[..., 3:4]]).astype(np.uint8))
    return ('tint', color, amt), fn


def v_mult(color):
    def fn(s):
        img = s.mips[0].astype(np.float32)
        col = np.array(C(color), np.float32)[None, None] / 255
        rgb = img[..., :3] * col
        return _clone(s, np.dstack([np.clip(rgb, 0, 255), img[..., 3:4]]).astype(np.uint8))
    return ('mult', color), fn


_SPR = {}


def load_png(path):
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if im is None: raise FileNotFoundError(path)
    if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    return premult(im)


def sprite(name):
    """prop / scene image by file name (props/ or scenes/) - characters are code-drawn rigs, see rig.py"""
    if name not in _SPR:
        for d in ('props', 'scenes'):
            p = os.path.join(ROOT, d, name + '.png')
            if os.path.exists(p):
                img = load_png(p)
                # keep working resolution sane
                mx = 1100 * max(RS, 1.0)
                if img.shape[0] > mx * 1.3 and d != 'scenes':
                    f = mx / img.shape[0]
                    img = cv2.resize(img, (int(img.shape[1] * f), int(mx)), interpolation=cv2.INTER_AREA)
                _SPR[name] = Sprite(img, 100.0)
                break
        else:
            raise FileNotFoundError(name)
    return _SPR[name]


_EMAP = None


def emoji(ch):
    global _EMAP
    if _EMAP is None: _EMAP = json.load(open(os.path.join(ROOT, 'emoji', 'map.json')))
    key = 'e:' + ch
    if key not in _SPR:
        fn = _EMAP.get(ch) or _EMAP.get(ch + '️') or _EMAP.get(ch.replace('️', ''))
        if fn is None: raise KeyError('emoji not rasterized: ' + ch)
        img = load_png(os.path.join(ROOT, 'emoji', fn))
        _SPR[key] = Sprite(img, 100.0, anchor=(0.5, 0.5))
    return _SPR[key]


# ----------------------------------------------------------------- text
FONTS = {'bangers': 'bangers.ttf', 'lucky': 'luckiest-guy.ttf', 'anton': 'anton.ttf', 'bungee': 'bungee.ttf',
         'marker': 'permanent-marker.ttf', 'sans': 'DejaVuSans-Bold.ttf'}


@functools.lru_cache(maxsize=256)
def _font(name, px):
    return ImageFont.truetype(os.path.join(ROOT, 'fonts', FONTS[name]), px)


_TXT = {}


def text(txt, size=48, font='bangers', fill='#ffffff', stroke='#1a0b2e', sw=0.14, stroke2=None, sw2=0.0, grad=None,
         os_=1.0, spacing=0):
    """Rendered text as a Sprite (anchor centre). size = logical font px. grad=(top,bottom) overrides fill."""
    key = (txt, size, font, fill, stroke, sw, stroke2, sw2, grad, os_, spacing)
    s = _TXT.get(key)
    if s is not None: return s
    px = max(6, int(round(size * RS * os_)))
    f = _font(font, px)
    w1 = int(round(px * sw)) if stroke else 0
    w2 = int(round(px * sw2)) if stroke2 else 0
    wt = w1 + w2
    lines = txt.split('\n')
    asc, desc = f.getmetrics()
    lh = int((asc + desc) * 0.92) + spacing
    widths = [f.getlength(l) for l in lines]
    pad = wt + 4
    iw = int(max(widths) + 2 * pad + px * 0.25); ih = int(lh * len(lines) + 2 * pad + px * 0.1)
    im = Image.new('RGBA', (iw, ih), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    def rgb(c):
        b, g, r = C(c); return (r, g, b, 255)
    for li, l in enumerate(lines):
        x = (iw - widths[li]) / 2; y = pad + li * lh
        if w2: d.text((x, y), l, font=f, fill=rgb(stroke2), stroke_width=wt, stroke_fill=rgb(stroke2))
        if w1: d.text((x, y), l, font=f, fill=rgb(stroke), stroke_width=w1, stroke_fill=rgb(stroke))
        if grad is None:
            d.text((x, y), l, font=f, fill=rgb(fill))
        else:
            mask = Image.new('L', (iw, ih), 0)
            ImageDraw.Draw(mask).text((x, y), l, font=f, fill=255)
            g = np.zeros((ih, iw, 4), np.uint8)
            y0, y1 = y + asc * 0.15, y + asc * 1.0
            k = np.clip((np.arange(ih) - y0) / max(1, (y1 - y0)), 0, 1)[:, None]
            ct, cb = np.array(rgb(grad[0])[:3], np.float32), np.array(rgb(grad[1])[:3], np.float32)
            g[..., :3] = (ct[None, None] * (1 - k[..., None]) + cb[None, None] * k[..., None]).astype(np.uint8)
            g[..., 3] = 255
            im.paste(Image.fromarray(g, 'RGBA'), (0, 0), mask)
    arr = np.array(im)
    ys, xs = np.where(arr[..., 3] > 0)
    if len(ys):
        arr = arr[max(0, ys.min() - 1):ys.max() + 2, max(0, xs.min() - 1):xs.max() + 2]
    bgra = premult(np.ascontiguousarray(arr[..., [2, 1, 0, 3]]))
    s = Sprite(bgra, bgra.shape[0] / (RS * os_), anchor=(0.5, 0.5))
    _TXT[key] = s
    return s


def text_w(txt, size, font='bangers'):
    return _font(font, max(6, int(round(size * 2)))).getlength(txt) / 2.0


# ----------------------------------------------------------------- audio features
class Audio:
    def __init__(self):
        A = json.load(open(os.path.join(ROOT, 'data', 'audio_feat.json')))
        self.dur = A['dur']
        self.beats = np.array(A['beats'])
        self.period = float(np.median(np.diff(self.beats)))
        self.fps = A['fps']
        for k in ('bass', 'mid', 'high', 'rms', 'kick'):
            setattr(self, k, np.array(A[k], np.float32))
        # envelope followers
        def follow(x, rel):
            y = np.zeros_like(x); v = 0.0
            for i, a in enumerate(x):
                v = max(a, v * rel); y[i] = v
            return y
        self.pulse = follow(np.clip(self.kick, 0, 1), 0.72)
        self.loud = follow(self.rms, 0.9)
        self.vox = follow(self.mid, 0.6)
        self.bar_off = 0

    def _i(self, t): return int(clamp(t * self.fps, 0, len(self.rms) - 1))
    def at(self, name, t): return float(getattr(self, name)[self._i(t)])

    def beat(self, t):
        """continuous beat position (float index)"""
        b = self.beats
        if t <= b[0]: return (t - b[0]) / self.period
        if t >= b[-1]: return len(b) - 1 + (t - b[-1]) / self.period
        i = int(np.searchsorted(b, t, side='right') - 1)
        return i + (t - b[i]) / (b[i + 1] - b[i])

    def beat_time(self, k):
        b = self.beats; k = float(k)
        if k <= 0: return b[0] + k * self.period
        if k >= len(b) - 1: return b[-1] + (k - (len(b) - 1)) * self.period
        i = int(k); return b[i] + (k - i) * (b[i + 1] - b[i])

    def snap(self, t, div=1):
        """nearest beat (or 1/div beat) time"""
        return self.beat_time(round(self.beat(t) * div) / div)


AUD = None


def audio():
    global AUD
    if AUD is None: AUD = Audio()
    return AUD


# ----------------------------------------------------------------- matrices
def m_t(x, y): return np.array([[1, 0, x], [0, 1, y], [0, 0, 1]], np.float64)
def m_s(sx, sy=None): return np.array([[sx, 0, 0], [0, sx if sy is None else sy, 0], [0, 0, 1]], np.float64)


def m_r(deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], np.float64)


IDENT = np.eye(3)
_M_RS = m_s(RS)


def blit(dst, spr, M, alpha=1.0, add=False):
    """M: 3x3, sprite level-0 pixel coords -> dst pixels"""
    a, b, tx = M[0]; c, d, ty = M[1]
    sc = math.sqrt(abs(a * d - b * c))
    if sc < 1e-4 or alpha <= 0.003: return
    lvl = 0
    while sc < 0.55 and lvl < len(spr.mips) - 1:
        sc *= 2; lvl += 1
    img = spr.mips[lvl]
    f = spr.w / img.shape[1]; g = spr.h / img.shape[0]
    h, w = img.shape[:2]
    Ml = np.array([[a * f, b * g, tx], [c * f, d * g, ty]], np.float64)
    cx = np.array([0, w, w, 0], np.float64); cy = np.array([0, 0, h, h], np.float64)
    px = Ml[0, 0] * cx + Ml[0, 1] * cy + Ml[0, 2]; py = Ml[1, 0] * cx + Ml[1, 1] * cy + Ml[1, 2]
    x0 = max(0, int(math.floor(px.min())) - 1); y0 = max(0, int(math.floor(py.min())) - 1)
    x1 = min(dst.shape[1], int(math.ceil(px.max())) + 1); y1 = min(dst.shape[0], int(math.ceil(py.max())) + 1)
    if x1 <= x0 or y1 <= y0: return
    Ml[0, 2] -= x0; Ml[1, 2] -= y0
    patch = cv2.warpAffine(img, Ml, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT,
                           borderValue=(0, 0, 0, 0))
    if alpha < 0.997: patch = cv2.convertScaleAbs(patch, alpha=float(alpha))
    roi = dst[y0:y1, x0:x1]
    if add:
        roi[...] = cv2.add(roi, patch[..., :3]); return
    inv = cv2.cvtColor(255 - patch[..., 3], cv2.COLOR_GRAY2BGR)
    tmp = cv2.multiply(roi, inv, scale=1 / 255.0)
    roi[...] = cv2.add(tmp, patch[..., :3])


# ----------------------------------------------------------------- cached maps
@functools.lru_cache(maxsize=8)
def _angle_map(cx, cy):
    ys, xs = np.mgrid[0:PH, 0:PW].astype(np.float32)
    ang = np.arctan2(ys - cy * RS, xs - cx * RS)
    return ((ang / (2 * np.pi) + 0.5) * 2048).astype(np.int32) % 2048


@functools.lru_cache(maxsize=8)
def _radial(cx, cy, r0, r1, lo):
    """uint8 3-channel radial falloff map: 255 inside r0 -> lo at r1"""
    ys, xs = np.mgrid[0:PH, 0:PW].astype(np.float32)
    d = np.sqrt((xs - cx * RS) ** 2 + (ys - cy * RS) ** 2) / RS
    k = np.clip((d - r0) / max(1.0, (r1 - r0)), 0, 1)
    k = k * k * (3 - 2 * k)
    v = (255 - (255 - lo) * k).astype(np.uint8)
    return cv2.merge([v, v, v])


@functools.lru_cache(maxsize=64)
def _vgrad(c_top, c_bot, c_mid=None, mid=0.5):
    k = np.linspace(0, 1, PH, dtype=np.float32)[:, None]
    ct, cb = np.array(C(c_top), np.float32), np.array(C(c_bot), np.float32)
    if c_mid is None:
        col = ct[None] * (1 - k) + cb[None] * k
    else:
        cm = np.array(C(c_mid), np.float32)
        k1 = np.clip(k / mid, 0, 1); k2 = np.clip((k - mid) / (1 - mid), 0, 1)
        col = np.where(k < mid, ct[None] * (1 - k1) + cm[None] * k1, cm[None] * (1 - k2) + cb[None] * k2)
    return np.ascontiguousarray(np.broadcast_to(col[:, None, :], (PH, PW, 3)).astype(np.uint8))


@functools.lru_cache(maxsize=32)
def _halftone(color, dot, size, angle=0, gradient=True):
    """big tile of halftone dots (dot size growing top->bottom) on flat colour"""
    S = int(size * RS)
    hh, ww = PH + 2 * S, PW + 2 * S
    img = np.zeros((hh, ww, 3), np.uint8); img[:] = C(color)
    dc = C(dot)
    for j, y in enumerate(range(0, hh + S, S)):
        for x in range(0, ww + S, S):
            xx = x + (S // 2 if j % 2 else 0)
            k = (y / hh) if gradient else 0.55
            r = int(S * 0.5 * (0.15 + 0.75 * k))
            if r > 0: cv2.circle(img, (xx, y), r, dc, -1, cv2.LINE_AA)
    return img


_GLOW = None


def glow_sprite():
    global _GLOW
    if _GLOW is None:
        n = 256
        ys, xs = np.mgrid[0:n, 0:n].astype(np.float32)
        d = np.sqrt((xs - n / 2) ** 2 + (ys - n / 2) ** 2) / (n / 2)
        v = np.clip(1 - d, 0, 1) ** 2.2 * 255
        img = np.dstack([v, v, v, v]).astype(np.uint8)
        _GLOW = Sprite(img, 100.0, anchor=(0.5, 0.5))
    return _GLOW


# ----------------------------------------------------------------- frame context
class Ctx:
    def __init__(self, t, frame=None):
        self.t = t
        self.f = frame if frame is not None else np.zeros((PH, PW, 3), np.uint8)
        self.cam = IDENT
        A = audio()
        self.A = A
        bp = A.beat(t)
        self.beatf = bp
        self.bi = int(math.floor(bp)); self.bp = bp - math.floor(bp)
        self.pulse = A.at('pulse', t); self.loud = A.at('loud', t); self.vox = A.at('vox', t)
        self.bass = A.at('bass', t); self.high = A.at('high', t)
        self.fi = int(round(t * FPS))
        self.post = {}

    # -- camera ---------------------------------------------------------
    def set_cam(self, zoom=1.0, cx=W / 2, cy=H / 2, rot=0.0, dx=0.0, dy=0.0):
        self.cam = m_t(W / 2 + dx, H / 2 + dy) @ m_r(rot) @ m_s(zoom) @ m_t(-cx, -cy)
        self.zoom = zoom

    def cam_par(self, f):
        """parallax version of the camera (f<1 moves less)"""
        Mc = self.cam.copy()
        base = m_t(W / 2, H / 2) @ m_s(1) @ m_t(-W / 2, -H / 2)
        return base + (Mc - base) * f

    def _M(self, cam):
        if cam is True: return _M_RS @ self.cam
        if cam is False or cam is None: return _M_RS
        return _M_RS @ cam

    def pt(self, x, y, cam=True):
        M = self._M(cam)
        return (M[0, 0] * x + M[0, 1] * y + M[0, 2], M[1, 0] * x + M[1, 1] * y + M[1, 2])

    # -- sprites --------------------------------------------------------
    def spr(self, s, x, y, h=None, s_=1.0, rot=0.0, flip=False, alpha=1.0, sx=1.0, sy=1.0, anchor=None, cam=True,
            add=False):
        """draw Sprite s with its anchor at logical (x,y). h = logical content height (else natural*s_)."""
        if alpha <= 0.003: return
        sc = (h / s.lh if h is not None else s_) / s.ppu
        if sc * max(abs(sx), abs(sy)) < 1e-4: return
        ax, ay = anchor if anchor is not None else s.anchor
        apx = s.pad + ax * s.cw; apy = s.pad + ay * s.ch
        M = self._M(cam) @ m_t(x, y) @ m_r(rot) @ m_s(sc * sx * (-1 if flip else 1), sc * sy) @ m_t(-apx, -apy)
        blit(self.f, s, M, alpha, add)

    def em(self, ch, x, y, size=80, rot=0.0, alpha=1.0, flip=False, cam=True, sx=1.0, sy=1.0, outline=False):
        s = emoji(ch)
        if outline: s = s.var(*v_outline(0.05))
        self.spr(s, x, y, h=size, rot=rot, alpha=alpha, flip=flip, cam=cam, sx=sx, sy=sy)

    def txt(self, t_, x, y, size=48, rot=0.0, alpha=1.0, s_=1.0, cam=False, anchor=(0.5, 0.5), sx=1.0, sy=1.0, **kw):
        if s_ <= 0.001 or alpha <= 0.003: return
        s = text(t_, size, **kw)
        self.spr(s, x, y, s_=s_, rot=rot, alpha=alpha, cam=cam, anchor=anchor, sx=sx, sy=sy)

    def glow(self, x, y, r, color='#ffffff', k=1.0, cam=True):
        s = glow_sprite().var(*v_mult(color))
        self.spr(s, x, y, h=2 * r, alpha=clamp(k), cam=cam, add=True)

    # -- vector shapes --------------------------------------------------
    def _pts(self, pts, cam):
        M = self._M(cam)
        p = np.asarray(pts, np.float64)
        q = np.empty_like(p)
        q[:, 0] = M[0, 0] * p[:, 0] + M[0, 1] * p[:, 1] + M[0, 2]
        q[:, 1] = M[1, 0] * p[:, 0] + M[1, 1] * p[:, 1] + M[1, 2]
        return q

    def _scale(self, cam):
        M = self._M(cam)
        return math.sqrt(abs(M[0, 0] * M[1, 1] - M[0, 1] * M[1, 0]))

    def _draw(self, q, alpha, fn, pad=2):
        """q: transformed float pts (for bbox); fn(img, offset) draws"""
        if alpha <= 0.003: return
        if alpha >= 0.997:
            fn(self.f, (0, 0)); return
        x0 = max(0, int(q[:, 0].min()) - pad); y0 = max(0, int(q[:, 1].min()) - pad)
        x1 = min(PW, int(q[:, 0].max()) + pad + 1); y1 = min(PH, int(q[:, 1].max()) + pad + 1)
        if x1 <= x0 or y1 <= y0: return
        roi = self.f[y0:y1, x0:x1]
        tmp = roi.copy()
        fn(tmp, (x0, y0))
        roi[...] = cv2.addWeighted(roi, 1 - alpha, tmp, alpha, 0)

    def poly(self, pts, color, alpha=1.0, cam=True, outline=None, ow=3.0):
        q = self._pts(pts, cam)
        col = C(color); oc = C(outline) if outline else None
        th = max(1, int(round(ow * self._scale(cam))))

        def fn(img, off):
            qq = np.round((q - np.array(off)) * (1 << SH)).astype(np.int32)
            cv2.fillPoly(img, [qq], col, cv2.LINE_AA, SH)
            if oc is not None: cv2.polylines(img, [qq], True, oc, th, cv2.LINE_AA, SH)
        self._draw(q, alpha, fn, pad=th + 2)

    def line(self, pts, color, w=4.0, alpha=1.0, cam=True, closed=False):
        q = self._pts(pts, cam)
        col = C(color); th = max(1, int(round(w * self._scale(cam))))

        def fn(img, off):
            qq = np.round((q - np.array(off)) * (1 << SH)).astype(np.int32)
            cv2.polylines(img, [qq], closed, col, th, cv2.LINE_AA, SH)
        self._draw(q, alpha, fn, pad=th + 2)

    def circle(self, x, y, r, color, alpha=1.0, cam=True, w=0.0, outline=None, ow=3.0):
        q = self._pts([(x, y)], cam); sc = self._scale(cam)
        rr = max(0.5, r * sc); col = C(color)
        th = -1 if w <= 0 else max(1, int(round(w * sc)))
        oc = C(outline) if outline else None; oth = max(1, int(round(ow * sc)))
        box = np.array([[q[0, 0] - rr, q[0, 1] - rr], [q[0, 0] + rr, q[0, 1] + rr]])

        def fn(img, off):
            c = (int(round((q[0, 0] - off[0]) * (1 << SH))), int(round((q[0, 1] - off[1]) * (1 << SH))))
            cv2.circle(img, c, int(round(rr * (1 << SH))), col, th, cv2.LINE_AA, SH)
            if oc is not None: cv2.circle(img, c, int(round(rr * (1 << SH))), oc, oth, cv2.LINE_AA, SH)
        self._draw(box, alpha, fn, pad=(oth if oc else 0) + (th if th > 0 else 0) + 2)

    def ellipse(self, x, y, rx, ry, color, alpha=1.0, cam=True, rot=0.0, w=0.0, a0=0, a1=360):
        q = self._pts([(x, y)], cam); sc = self._scale(cam); col = C(color)
        th = -1 if w <= 0 else max(1, int(round(w * sc)))
        R = max(rx, ry) * sc
        box = np.array([[q[0, 0] - R, q[0, 1] - R], [q[0, 0] + R, q[0, 1] + R]])

        def fn(img, off):
            cv2.ellipse(img, (int(round(q[0, 0] - off[0])), int(round(q[0, 1] - off[1]))),
                        (max(1, int(round(rx * sc))), max(1, int(round(ry * sc)))), rot, a0, a1, col, th, cv2.LINE_AA)
        self._draw(box, alpha, fn, pad=(th if th > 0 else 0) + 2)

    def rect(self, x0, y0, x1, y1, color, alpha=1.0, cam=True, r=0.0, outline=None, ow=3.0):
        if r <= 0:
            pts = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        else:
            r = min(r, (x1 - x0) / 2, (y1 - y0) / 2); pts = []
            for cx_, cy_, a0 in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)):
                for k in range(7):
                    a = math.radians(a0 + k * 15)
                    pts.append((cx_ + r * math.cos(a), cy_ + r * math.sin(a)))
        self.poly(pts, color, alpha, cam, outline, ow)

    # -- full-frame fills -----------------------------------------------
    def fill(self, color):
        self.f[:] = C(color)

    def vgrad(self, c_top, c_bot, c_mid=None, mid=0.5):
        np.copyto(self.f, _vgrad(c_top, c_bot, c_mid, mid))

    def rays(self, c1, c2, n=14, rot=0.0, cx=W / 2, cy=H / 2, soft=0.03, dark=150, r1=900):
        """sunburst. rot in turns."""
        idx = _angle_map(int(cx), int(cy))
        ph = (np.arange(2048) / 2048.0 * n + rot * n) % 1.0
        k = np.clip((np.abs(ph - 0.5) - 0.25) / soft + 0.5, 0, 1)[:, None]
        lut = (np.array(C(c1), np.float32)[None] * k + np.array(C(c2), np.float32)[None] * (1 - k)).astype(np.uint8)
        self.f[...] = lut[idx]
        if dark < 255:
            self.f[...] = cv2.multiply(self.f, _radial(int(cx), int(cy), 120, r1, dark), scale=1 / 255.0)

    def halftone(self, color, dot, size=28, dx=0.0, dy=0.0, gradient=True):
        S = int(size * RS)
        img = _halftone(color, dot, size, 0, gradient)
        ox = int(dx * RS) % S; oy = (int(dy * RS) % (2 * S)) if not gradient else 0
        self.f[...] = img[S - 0 + oy - oy:PH + S, ox:ox + PW] if gradient else img[oy:oy + PH, ox:ox + PW]

    def image(self, name, cam=True, par=1.0, lw=1600.0):
        """full-bleed scene image (logical width lw, centred), camera-warped"""
        s = sprite(name)
        sc = lw / s.w
        M = (self._M(self.cam_par(par) if (cam is True and par != 1.0) else cam)
             @ m_t(W / 2 - lw / 2, H / 2 - s.h * sc / 2) @ m_s(sc))
        img = s.mips[0]
        if img.shape[2] == 4 and not getattr(s, 'opaque', None):
            s.opaque = bool(img[..., 3].min() == 255)
            if s.opaque: s.bgr = np.ascontiguousarray(img[..., :3])
        if getattr(s, 'opaque', False):
            cv2.warpAffine(s.bgr, M[:2], (PW, PH), dst=self.f, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        else:
            blit(self.f, s, M)

    def dim(self, k, color='#000000'):
        """darken (k=0..1) toward colour"""
        if k <= 0.003: return
        col = np.empty_like(self.f); col[:] = C(color)
        self.f[...] = cv2.addWeighted(self.f, 1 - k, col, k, 0)

    def flash(self, k, color='#ffffff'):
        self.dim(clamp(k), color)

    def grade(self, sat=1.0, tint=None, tk=0.0):
        """global saturation / tint"""
        if sat < 0.995:
            g = cv2.cvtColor(cv2.cvtColor(self.f, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
            self.f[...] = cv2.addWeighted(self.f, sat, g, 1 - sat, 0)
        if tint is not None and tk > 0:
            col = np.empty_like(self.f); col[:] = C(tint)
            self.f[...] = cv2.multiply(self.f, cv2.addWeighted(col, tk, np.full_like(col, 255), 1 - tk, 0), scale=1 / 255.0)

    def vignette(self, lo=120, r0=380, r1=860):
        self.f[...] = cv2.multiply(self.f, _radial(W // 2, H // 2, r0, r1, lo), scale=1 / 255.0)

    def chroma(self, px):
        px = int(round(px * RS))
        if px <= 0: return
        b, g, r = cv2.split(self.f)
        b = np.roll(b, -px, 1); r = np.roll(r, px, 1)
        self.f[...] = cv2.merge([b, g, r])

    def letterbox(self, k, h=70):
        hh = int(h * RS * clamp(k))
        if hh > 0:
            self.f[:hh] = 0; self.f[-hh:] = 0

    def shake_frame(self, dx, dy):
        M = np.float32([[1, 0, dx * RS], [0, 1, dy * RS]])
        self.f[...] = cv2.warpAffine(self.f, M, (PW, PH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

    def zoom_frame(self, z, cx=W / 2, cy=H / 2, rot=0.0):
        M = cv2.getRotationMatrix2D((cx * RS, cy * RS), rot, z)
        self.f[...] = cv2.warpAffine(self.f, M, (PW, PH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
