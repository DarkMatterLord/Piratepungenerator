"""Reusable pieces: particles, FX, plates/bubbles, actors, karaoke captions."""
import math, json, os
import numpy as np
import cv2
from PIL import Image, ImageDraw
from engine import *
import engine as E
import anim as AN
import cutpose as CP
from rig import get_rig, has_rig

# STYLE=rig (default): characters are the code-drawn rigs.  STYLE=cutout: characters are the supplied pictures,
# cut into jointed paper puppets (cut.py / cutanim.py / paper.py).
STYLE = os.environ.get('STYLE', 'rig')
CUTOUT = STYLE == 'cutout'
_ONLY = set(filter(None, os.environ.get('CUTS', '').split(',')))      # debugging: only these names as cutouts
if CUTOUT:
    import cut as CUT
    import cutanim as CA
    import paper as PP

# ------------------------------------------------------------------ palette
MAB = dict(a='#ff4fa3', b='#3de0c8', c='#ffe14d', dark='#2a0f4a', deep='#150826')
PNK = dict(a='#ff5fb0', b='#47c8ff', c='#fff06a', dark='#7a0f4e', deep='#3a0828')
INK = '#1a0b2e'
CONF = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#59d96b', '#3fb8ff', '#9b6bff', '#ff7ad9', '#ffffff']
GLIT = ['#ffffff', '#ffe14d', '#ff7ad9', '#7af0ff', '#ffd1f0', '#c9a6ff']
FACE_RIGHT = dict(mabel=1, dipper=1, stan=1, ford=1, waddles=1, gnome=1, bill=1, cooldipper=1, robbie=1, pinkie=1,
                  twilight=1, gummy=1, rainbow=1, rarity=1, applejack=1, fluttershy=-1, spike=1, cranky=1, matilda=1)


# ------------------------------------------------------------------ particles
def _polys(G, polys, colors, cam):
    """polys: (n,k,2) logical; colors: list of colour per poly"""
    if len(polys) == 0: return
    M = G._M(cam)
    P = np.asarray(polys, np.float64)
    X = M[0, 0] * P[..., 0] + M[0, 1] * P[..., 1] + M[0, 2]
    Y = M[1, 0] * P[..., 0] + M[1, 1] * P[..., 1] + M[1, 2]
    Q = np.round(np.stack([X, Y], -1) * (1 << SH)).astype(np.int32)
    groups = {}
    for i, c in enumerate(colors): groups.setdefault(c, []).append(i)
    for c, idx in groups.items():
        cv2.fillPoly(G.f, [Q[i] for i in idx], C(c), cv2.LINE_AA, SH)


def _rects(cx, cy, hw, hh, ang):
    ca, sa = np.cos(ang), np.sin(ang)
    out = np.empty((len(cx), 4, 2))
    for k, (ux, uy) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        out[:, k, 0] = cx + ux * hw * ca - uy * hh * sa
        out[:, k, 1] = cy + ux * hw * sa + uy * hh * ca
    return out


def confetti_burst(G, t0, x, y, n=90, seed=1, speed=900, life=3.0, colors=CONF, size=11, a0=-160, a1=-20, vt=300,
                   k=2.2, cam=False):
    a = G.t - t0
    if a < 0 or a > life: return
    r = rng(seed)
    ang = np.radians(r.uniform(a0, a1, n)); sp = r.uniform(0.35, 1.0, n) * speed
    e = (1 - math.exp(-k * a)) / k
    px = x + np.cos(ang) * sp * e + np.sin(a * r.uniform(2, 5, n) + r.uniform(0, 6, n)) * 14
    py = y + np.sin(ang) * sp * e + vt * r.uniform(0.6, 1.2, n) * (a - e)
    spin = r.uniform(-9, 9, n); ph = r.uniform(0, 6, n)
    sz = r.uniform(0.6, 1.3, n) * size * (1 if a < life - 0.5 else max(0, (life - a) / 0.5))
    hw = sz * np.abs(np.cos(a * r.uniform(4, 9, n) + ph)) + 1; hh = sz * 0.55
    ci = r.randint(0, len(colors), n)
    _polys(G, _rects(px, py, hw, hh, a * spin + ph), [colors[i] for i in ci], cam)


def confetti_rain(G, n=70, seed=2, colors=CONF, size=9, speed=230, t0=0.0, fade=0.6, cam=False, area=(0, W)):
    a = G.t - t0
    if a < 0: return
    r = rng(seed)
    x0 = r.uniform(area[0], area[1], n); ph = r.uniform(0, 1, n); sp = r.uniform(0.6, 1.4, n) * speed
    yy = (ph * (H + 60) + sp * a) % (H + 60) - 30
    # only show particles that have "entered" since t0
    vis = (ph * (H + 60) + sp * a) > (H + 60) * ph + 0  # always true; kept for clarity
    px = x0 + np.sin(a * r.uniform(1, 3, n) + ph * 6) * 22
    spin = r.uniform(-6, 6, n)
    k = clamp(a / fade)
    sz = r.uniform(0.6, 1.3, n) * size * k
    hw = sz * np.abs(np.cos(a * r.uniform(3, 7, n) + ph * 9)) + 1; hh = sz * 0.55
    ci = r.randint(0, len(colors), n)
    _polys(G, _rects(px, yy, hw, hh, a * spin), [colors[i] for i in ci], cam)


def _star_pts(cx, cy, r, rot=0.0, n=4, inner=0.28):
    pts = []
    for i in range(n * 2):
        rr = r if i % 2 == 0 else r * inner
        a = rot + i * math.pi / n
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts


def sparkles(G, n=24, seed=3, area=(0, 0, W, H), colors=GLIT, size=14, rate=1.2, cam=False, k=1.0, t0=0.0):
    """twinkling 4-point stars that relocate each cycle"""
    if k <= 0: return
    r = rng(seed)
    ph = r.uniform(0, 1, n); rt = r.uniform(0.6, 1.4, n) * rate
    polys = []; cols = []
    for i in range(n):
        cyc = (G.t - t0) * rt[i] + ph[i]
        c = int(math.floor(cyc)); f = cyc - c
        rr = rng(seed * 7919 + i * 131 + c * 17)
        x = rr.uniform(area[0], area[2]); y = rr.uniform(area[1], area[3])
        b = math.sin(math.pi * f) ** 2 * k
        if b < 0.08: continue
        s = size * rr.uniform(0.5, 1.3) * b
        polys.append(_star_pts(x, y, s, rot=f * 1.5)); cols.append(colors[rr.randint(0, len(colors))])
    if polys: _polys(G, np.array(polys), cols, cam)


def glitter_burst(G, t0, x, y, n=140, seed=5, speed=1100, life=2.6, colors=GLIT, size=9, a0=-180, a1=0, cam=False,
                  vt=220, k=2.6):
    a = G.t - t0
    if a < 0 or a > life: return
    r = rng(seed)
    ang = np.radians(r.uniform(a0, a1, n)); sp = r.uniform(0.2, 1.0, n) ** 0.7 * speed
    e = (1 - math.exp(-k * a)) / k
    px = x + np.cos(ang) * sp * e; py = y + np.sin(ang) * sp * e + vt * r.uniform(0.5, 1.2, n) * (a - e)
    tw = np.abs(np.sin(a * r.uniform(6, 14, n) + r.uniform(0, 6, n)))
    fade = 1 if a < life - 0.7 else max(0, (life - a) / 0.7)
    sz = r.uniform(0.5, 1.4, n) * size * (0.35 + 0.65 * tw) * fade
    ci = r.randint(0, len(colors), n)
    polys = [_star_pts(px[i], py[i], sz[i], rot=a * 2 + i) for i in range(n) if sz[i] > 0.6]
    cols = [colors[ci[i]] for i in range(n) if sz[i] > 0.6]
    if polys: _polys(G, np.array(polys), cols, cam)


def glitter_rain(G, n=80, seed=6, colors=GLIT, size=7, speed=160, cam=False, k=1.0, t0=0.0):
    a = G.t - t0
    if a < 0 or k <= 0: return
    r = rng(seed)
    x0 = r.uniform(0, W, n); ph = r.uniform(0, 1, n); sp = r.uniform(0.5, 1.5, n) * speed
    yy = (ph * (H + 40) + sp * a) % (H + 40) - 20
    px = x0 + np.sin(a * r.uniform(1, 2.5, n) + ph * 6) * 16
    tw = np.abs(np.sin(a * r.uniform(5, 12, n) + ph * 20))
    sz = r.uniform(0.5, 1.4, n) * size * (0.3 + 0.7 * tw) * k * clamp(a / 0.5)
    ci = r.randint(0, len(colors), n)
    polys = [_star_pts(px[i], yy[i], sz[i], rot=a + i) for i in range(n) if sz[i] > 0.6]
    cols = [colors[ci[i]] for i in range(n) if sz[i] > 0.6]
    if polys: _polys(G, np.array(polys), cols, cam)


def emoji_burst(G, chars, t0, x, y, n=18, seed=7, speed=800, life=2.6, size=64, a0=-160, a1=-20, vt=420, k=2.0,
                cam=False):
    a = G.t - t0
    if a < 0 or a > life: return
    r = rng(seed)
    e = (1 - math.exp(-k * a)) / k
    for i in range(n):
        ang = math.radians(r.uniform(a0, a1)); sp = r.uniform(0.4, 1.0) * speed
        px = x + math.cos(ang) * sp * e; py = y + math.sin(ang) * sp * e + vt * r.uniform(0.7, 1.2) * (a - e) * 1.6
        spin = r.uniform(-240, 240); sz = size * r.uniform(0.6, 1.25)
        ch = chars[r.randint(0, len(chars))]
        fade = 1 if a < life - 0.4 else max(0, (life - a) / 0.4)
        G.em(ch, px, py, sz * min(1, a * 8 + 0.3), rot=spin * a, alpha=fade, cam=cam)


def emoji_rain(G, chars, n=16, seed=8, speed=260, size=60, t0=0.0, cam=False, up=False, k=1.0, area=(0, W),
               sway=24, spin=60):
    a = G.t - t0
    if a < 0 or k <= 0: return
    r = rng(seed)
    for i in range(n):
        x0 = r.uniform(area[0], area[1]); ph = r.uniform(0, 1); sp = r.uniform(0.6, 1.4) * speed
        sz = size * r.uniform(0.6, 1.3); ch = chars[r.randint(0, len(chars))]
        rs = r.uniform(-spin, spin); sw = r.uniform(0.8, 2.2)
        span = H + 2 * sz
        d = (ph * span + sp * a)
        if d < span * ph + 0 and False: continue
        yy = d % span - sz
        if up: yy = H - yy
        # hide particles that would have been on screen before t0 (so rain "starts")
        if sp * a < (yy + sz if not up else H - yy + sz) and a < span / sp:
            pass
        px = x0 + math.sin(a * sw + ph * 6) * sway
        G.em(ch, px, yy, sz, rot=rs * a if not up else math.sin(a * sw) * 8, alpha=k * clamp(a / 0.4), cam=cam)


def speedlines(G, cx=W / 2, cy=H / 2, n=46, seed=11, color='#ffffff', alpha=0.55, inner=0.62, hold=2, wid=0.035):
    r = rng(seed + (G.fi // hold) * 31)
    R = 1000
    polys = []
    for i in range(n):
        a = r.uniform(0, 2 * math.pi); w = r.uniform(0.3, 1.0) * wid
        r_in = R * r.uniform(inner * 0.75, inner * 1.15) * 0.5
        polys.append([(cx + R * math.cos(a - w), cy + R * math.sin(a - w)), (cx + R * math.cos(a + w), cy + R * math.sin(a + w)),
                      (cx + r_in * math.cos(a), cy + r_in * math.sin(a))])
    if alpha >= 0.99:
        _polys(G, np.array(polys), [color] * n, False)
    else:
        base = G.f.copy()
        _polys(G, np.array(polys), [color] * n, False)
        G.f[...] = cv2.addWeighted(base, 1 - alpha, G.f, alpha, 0)


def shockwave(G, t0, x, y, color='#ffffff', r1=520, dur=0.55, w=26, cam=True):
    a = (G.t - t0) / dur
    if a < 0 or a > 1: return
    G.circle(x, y, 20 + r1 * ease_out(a), color, alpha=(1 - a) ** 1.2, cam=cam, w=max(1.5, w * (1 - a)))


def lightning(G, x0, y0, x1, y1, seed=1, color='#fff06a', w=7, jag=38, n=9, hold=2, cam=False, glow=True):
    r = rng(seed + (G.fi // hold) * 13)
    pts = []
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) + 1e-6
    nx, ny = -dy / L, dx / L
    for i in range(n + 1):
        k = i / n; off = 0 if i in (0, n) else r.uniform(-jag, jag)
        pts.append((x0 + dx * k + nx * off, y0 + dy * k + ny * off))
    if glow: G.line(pts, color, w * 2.6, alpha=0.35, cam=cam)
    G.line(pts, color, w, cam=cam)
    G.line(pts, '#ffffff', w * 0.4, cam=cam)


def starburst(G, x, y, r_out, r_in=None, n=14, color='#ffe14d', rot=0.0, outline=INK, ow=5, alpha=1.0, cam=False,
              jitter=0.0, seed=0):
    r_in = r_in or r_out * 0.68
    r = rng(seed)
    pts = []
    for i in range(n * 2):
        rr = (r_out if i % 2 == 0 else r_in) * (1 + (r.uniform(-jitter, jitter) if jitter else 0))
        a = math.radians(rot) + i * math.pi / n
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    G.poly(pts, color, alpha, cam, outline, ow)


def rope(G, x0, y0, x1, y1, color='#6b4a2b', w=6, sag=0.0, cam=True):
    pts = []
    for i in range(13):
        k = i / 12
        pts.append((lerp(x0, x1, k), lerp(y0, y1, k) + math.sin(math.pi * k) * sag))
    G.line(pts, INK, w + 4, cam=cam); G.line(pts, color, w, cam=cam)


def googly(G, x, y, r, look=(0, 0), cam=True, jig=0.0, seed=0):
    """one googly eye; look in [-1,1]"""
    G.circle(x, y, r, '#ffffff', cam=cam, outline=INK, ow=max(2, r * 0.14))
    jx = math.sin(G.t * 13 + seed) * jig; jy = math.cos(G.t * 11 + seed * 2) * jig
    px = x + clamp(look[0] + jx, -1, 1) * r * 0.42; py = y + clamp(look[1] + jy, -1, 1) * r * 0.42
    G.circle(px, py, r * 0.5, '#111111', cam=cam)
    G.circle(px - r * 0.16, py - r * 0.18, r * 0.14, '#ffffff', cam=cam)


def party_hat(G, x, y, h, color='#ff5fb0', stripe='#fff06a', rot=0.0, cam=True):
    """cone hat, (x,y) = centre of the base"""
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)

    def P(px, py): return (x + px * c - py * s, y + px * s + py * c)
    w = h * 0.36
    G.poly([P(-w, 0), P(w, 0), P(0, -h)], color, cam=cam, outline=INK, ow=3)
    G.poly([P(-w * 0.62, -h * 0.38), P(w * 0.62, -h * 0.38), P(w * 0.42, -h * 0.58), P(-w * 0.42, -h * 0.58)], stripe, cam=cam)
    tx, ty = P(0, -h)
    G.circle(tx, ty, h * 0.11, stripe, cam=cam, outline=INK, ow=3)


def brows(G, x, y, w, ang=18, th=9, gap=None, color=INK, cam=True):
    """angry eyebrows centred at x,y"""
    gap = w * 0.25 if gap is None else gap
    dy = math.tan(math.radians(ang)) * w
    G.line([(x - gap - w, y - dy), (x - gap, y)], color, th, cam=cam)
    G.line([(x + gap, y), (x + gap + w, y - dy)], color, th, cam=cam)


# ------------------------------------------------------------------ plates & bubbles (PIL-composited sprites)
_PL = {}


def _rgba(c, a=255):
    b, g, r = C(c); return (r, g, b, a)


def plate_sprite(txt, size=44, fg='#ffffff', bg='#ff4fa3', edge=INK, font='lucky', padx=0.55, pady=0.32, radius=0.35,
                 ew=0.09, tstroke=None, tsw=0.0, shadow=True):
    key = ('plate', txt, size, fg, bg, edge, font, padx, pady, radius, ew, tstroke, tsw, shadow)
    if key in _PL: return _PL[key]
    px = int(round(size * RS))
    f = E._font(font, px)
    lines = txt.split('\n')
    asc, desc = f.getmetrics(); lh = int((asc + desc) * 0.95)
    tw = max(f.getlength(l) for l in lines); th = lh * len(lines)
    ex = int(px * padx); ey = int(px * pady); e = max(2, int(px * ew)); sh = int(px * 0.12) if shadow else 0
    iw = int(tw + 2 * ex + 2 * e + sh + 4); ih = int(th + 2 * ey + 2 * e + sh + 4)
    im = Image.new('RGBA', (iw, ih), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    rad = int(px * radius)
    if sh: d.rounded_rectangle([2 + sh, 2 + sh, iw - 3, ih - 3], rad, fill=_rgba(edge, 150))
    d.rounded_rectangle([2, 2, iw - 3 - sh, ih - 3 - sh], rad, fill=_rgba(bg), outline=_rgba(edge), width=e)
    for i, l in enumerate(lines):
        x = 2 + (iw - 4 - sh - f.getlength(l)) / 2; y = 2 + e + ey + i * lh - desc * 0.15
        if tstroke: d.text((x, y), l, font=f, fill=_rgba(fg), stroke_width=int(px * tsw), stroke_fill=_rgba(tstroke))
        else: d.text((x, y), l, font=f, fill=_rgba(fg))
    arr = np.array(im)
    s = Sprite(premult(np.ascontiguousarray(arr[..., [2, 1, 0, 3]])), arr.shape[0] / RS, anchor=(0.5, 0.5))
    _PL[key] = s
    return s


def plate(G, txt, x, y, size=44, rot=0.0, s_=1.0, alpha=1.0, cam=False, **kw):
    if s_ <= 0.001: return
    G.spr(plate_sprite(txt, size, **kw), x, y, s_=s_, rot=rot, alpha=alpha, cam=cam)


def bubble_sprite(txt, size=40, w=None, tail='bl', fg=INK, bg='#ffffff', edge=INK, font='bangers', shout=False):
    """speech bubble with tail. tail in {'bl','br','tl','tr','l','r',None}"""
    key = ('bub', txt, size, w, tail, fg, bg, edge, font, shout)
    if key in _PL: return _PL[key]
    px = int(round(size * RS)); f = E._font(font, px)
    lines = txt.split('\n')
    asc, desc = f.getmetrics(); lh = int((asc + desc) * 0.98)
    tw = max(f.getlength(l) for l in lines); th = lh * len(lines)
    ex, ey = int(px * 0.8), int(px * 0.5); e = max(3, int(px * 0.11)); tl = int(px * 0.9)
    bw = int(tw + 2 * ex); bh = int(th + 2 * ey)
    iw = bw + 2 * e + 2 * tl; ih = bh + 2 * e + 2 * tl
    im = Image.new('RGBA', (iw, ih), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x0, y0 = tl + e, tl + e; x1, y1 = x0 + bw, y0 + bh
    rad = int(min(bh * 0.45, px * 0.9))

    def tailpts():
        if tail == 'bl': return [(x0 + bw * 0.18, y1 - 2), (x0 + bw * 0.18 + tl * 0.9, y1 - 2), (x0 + bw * 0.10, y1 + tl)]
        if tail == 'br': return [(x1 - bw * 0.18, y1 - 2), (x1 - bw * 0.18 - tl * 0.9, y1 - 2), (x1 - bw * 0.10, y1 + tl)]
        if tail == 'tl': return [(x0 + bw * 0.18, y0 + 2), (x0 + bw * 0.18 + tl * 0.9, y0 + 2), (x0 + bw * 0.10, y0 - tl)]
        if tail == 'tr': return [(x1 - bw * 0.18, y0 + 2), (x1 - bw * 0.18 - tl * 0.9, y0 + 2), (x1 - bw * 0.10, y0 - tl)]
        if tail == 'l': return [(x0 + 2, y0 + bh * 0.35), (x0 + 2, y0 + bh * 0.35 + tl * 0.8), (x0 - tl, y0 + bh * 0.7)]
        if tail == 'r': return [(x1 - 2, y0 + bh * 0.35), (x1 - 2, y0 + bh * 0.35 + tl * 0.8), (x1 + tl, y0 + bh * 0.7)]
        return None
    tp = tailpts()
    # outline pass
    if shout:
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; n = 18; pts = []
        for i in range(n * 2):
            a = i * math.pi / n; rr = 1.0 if i % 2 == 0 else 0.82
            pts.append((cx + (bw / 2 + tl * 0.8) * rr * math.cos(a), cy + (bh / 2 + tl * 0.8) * rr * math.sin(a)))
        d.polygon(pts, fill=_rgba(bg), outline=_rgba(edge)); d.line(pts + [pts[0]], fill=_rgba(edge), width=e, joint='curve')
    else:
        d.rounded_rectangle([x0 - e, y0 - e, x1 + e, y1 + e], rad + e, fill=_rgba(edge))
        if tp:
            cxm = sum(p[0] for p in tp) / 3; cym = sum(p[1] for p in tp) / 3
            big = [(cxm + (p[0] - cxm) * 1.0 + (e * 1.4 if p[0] > cxm else -e * 1.4), cym + (p[1] - cym) * 1.0 + (e * 1.6 if p[1] > cym else -e * 1.6)) for p in tp]
            d.polygon(big, fill=_rgba(edge))
        d.rounded_rectangle([x0, y0, x1, y1], rad, fill=_rgba(bg))
        if tp: d.polygon(tp, fill=_rgba(bg))
    for i, l in enumerate(lines):
        d.text((x0 + (bw - f.getlength(l)) / 2, y0 + ey + i * lh - desc * 0.2), l, font=f, fill=_rgba(fg))
    arr = np.array(im)
    ys, xs = np.where(arr[..., 3] > 0)
    arr = arr[max(0, ys.min() - 1):ys.max() + 2, max(0, xs.min() - 1):xs.max() + 2]
    s = Sprite(premult(np.ascontiguousarray(arr[..., [2, 1, 0, 3]])), arr.shape[0] / RS, anchor=(0.5, 0.5))
    _PL[key] = s
    return s


def bubble(G, txt, x, y, size=40, u=None, t0=0.0, rot=0.0, cam=False, alpha=1.0, **kw):
    s_ = 1.0 if u is None else pop(u, t0, 0.22)
    if s_ <= 0.001: return
    G.spr(bubble_sprite(txt, size, **kw), x, y, s_=s_, rot=rot, alpha=alpha, cam=cam)


def big(G, txt, x, y, size=120, u=None, t0=0.0, out=None, rot=-4.0, fill='#ffe14d', grad=None, stroke=INK,
        stroke2='#ffffff', font='lucky', shake=0.0, cam=False, sw=0.11, sw2=0.06, hold_wobble=True, alpha=1.0):
    """big impact word that slams in (scale from 2.4 -> 1) at t0 and optionally leaves at `out`"""
    if u is None: u = 1e3
    if u < t0: return
    a = u - t0
    k = ease_out(ramp(a, 0, 0.16))
    s_ = lerp(2.6, 1.0, k) * (1 + 0.06 * math.exp(-a * 9) * math.sin(a * 40))
    al = clamp(a / 0.07) * alpha
    if out is not None and u > out:
        o = ramp(u, out, 0.18); s_ *= 1 + 0.5 * o; al *= 1 - o
        if o >= 1: return
    dx = dy = 0
    if shake > 0:
        r = rng(G.fi * 7 + int(x)); dx, dy = r.uniform(-shake, shake, 2) * math.exp(-a * 5)
    rr = rot + (math.sin(G.t * 3.1 + x) * 1.2 if hold_wobble else 0)
    s = text(txt, size, font=font, fill=fill, grad=grad, stroke=stroke, sw=sw, stroke2=stroke2, sw2=sw2, os_=1.3)
    G.spr(s, x + dx, y + dy, s_=s_, rot=rr, alpha=al, cam=cam)


def label(G, txt, x, y, size=40, u=None, t0=0.0, rot=-3.0, cam=False, bg='#ffe14d', fg=INK, out=None, **kw):
    s_ = 1.0 if u is None else pop(u, t0, 0.25)
    if out is not None and u is not None and u > out: s_ *= 1 - ramp(u, out, 0.15)
    plate(G, txt, x, y, size, rot=rot + math.sin(G.t * 2.3 + x * 0.01) * 1.0, s_=s_, cam=cam, bg=bg, fg=fg, **kw)


def stamp(G, txt, x, y, size=60, u=None, t0=0.0, rot=-12, color='#e11d48', cam=False):
    """rubber-stamp style text that thunks in"""
    if u is not None and u < t0: return
    a = 1e3 if u is None else u - t0
    s_ = lerp(2.2, 1.0, ease_out(ramp(a, 0, 0.12)))
    sp = plate_sprite(txt, size, fg=color, bg='#fff6f6', edge=color, font='anton', ew=0.12, radius=0.2, shadow=False)
    G.spr(sp, x, y, s_=s_, rot=rot, alpha=clamp(a / 0.06) * 0.96, cam=cam)


def cross(G, x, y, r, w=16, color='#e11d48', u=None, t0=0.0, cam=True):
    k = 1.0 if u is None else ramp(u, t0, 0.18)
    if k <= 0: return
    k1 = clamp(k * 2); k2 = clamp(k * 2 - 1)
    for kk, (ax, ay, bx, by) in ((k1, (-1, -1, 1, 1)), (k2, (1, -1, -1, 1))):
        if kk <= 0: continue
        p0 = (x + ax * r, y + ay * r); p1 = (x + lerp(ax, bx, kk) * r, y + lerp(ay, by, kk) * r)
        G.line([p0, p1], INK, w + 7, cam=cam); G.line([p0, p1], color, w, cam=cam)


def check(G, x, y, r, w=14, color='#22c55e', u=None, t0=0.0, cam=True):
    k = 1.0 if u is None else ramp(u, t0, 0.2)
    if k <= 0: return
    pts = [(x - r, y), (x - r * 0.3, y + r * 0.7), (x + r, y - r * 0.8)]
    if k < 0.4: pts = [pts[0], (lerp(pts[0][0], pts[1][0], k / 0.4), lerp(pts[0][1], pts[1][1], k / 0.4))]
    elif k < 1: pts = [pts[0], pts[1], (lerp(pts[1][0], pts[2][0], (k - .4) / .6), lerp(pts[1][1], pts[2][1], (k - .4) / .6))]
    G.line(pts, INK, w + 7, cam=cam); G.line(pts, color, w, cam=cam)


def heart_pts(x, y, r):
    pts = []
    for i in range(40):
        a = i / 40 * 2 * math.pi
        hx = 16 * math.sin(a) ** 3; hy = -(13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))
        pts.append((x + hx * r / 17, y + hy * r / 17))
    return pts


def heart(G, x, y, r, color='#ff3b6b', cam=True, alpha=1.0, outline=INK, ow=3):
    G.poly(heart_pts(x, y, r), color, alpha, cam, outline, ow)


# ------------------------------------------------------------------ actors
class Act:
    """what actor() returns: lets a shot attach props to the rig's named anchors (same logical space as x, y)"""

    def __init__(self, R, Ms, x, y, unit, rot, fx, sx, sy):
        self.R, self.Ms, self.x, self.y, self.unit, self.rot, self.fx, self.sx, self.sy = R, Ms, x, y, unit, rot, fx, sx, sy

    def __bool__(self):
        return self.Ms is not None

    def pt(self, name):
        if self.R is not None and name not in self.R.anch and os.environ.get('RIGCHECK'): AN._warn(self.R.name, 'anchor', name)
        if self.R is None or self.Ms is None or name not in self.R.anch: return (self.x, self.y - 300 * self.unit)
        cx, cy = self.R.anchor_pt(name, self.Ms)
        dx = (cx - self.R.gx) * self.unit * self.sx * self.fx; dy = (cy - self.R.gy) * self.unit * self.sy
        a = math.radians(self.rot); c, s_ = math.cos(a), math.sin(a)
        return (self.x + dx * c - dy * s_, self.y + dx * s_ + dy * c)


def _qs(img, lh, anchor):
    s = Sprite.__new__(Sprite)
    s.mips = [img]; s.h, s.w = img.shape[:2]; s.pad = 0; s.ch, s.cw = s.h, s.w
    s.lh = lh; s.ppu = s.ch / lh; s.lw = s.cw / s.ppu; s.anchor = anchor; s._var = {}
    return s


_KER = {}


def _ker(r):
    if r not in _KER: _KER[r] = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    return _KER[r]


def rig_sprite(R, P, S, hpx, outline=True, gray=0.0, dark=1.0, tint=None, sil=None):
    """render a posed rig -> (quick Sprite cropped to the art, k px/unit, matrices)"""
    buf, k, Ms = R.render(P, S, hpx)
    a = buf[..., 3]
    ys = np.flatnonzero(a.max(axis=1)); xs = np.flatnonzero(a.max(axis=0))
    if len(ys) == 0: return None, k, Ms
    r = max(2, int(round(hpx * 0.013))) if outline else 0
    pad = r + 3
    x0, x1, y0, y1 = xs[0] - pad, xs[-1] + 1 + pad, ys[0] - pad, ys[-1] + 1 + pad
    bx0, by0 = max(x0, 0), max(y0, 0)
    img = buf[by0:min(y1, buf.shape[0]), bx0:min(x1, buf.shape[1])]
    if bx0 != x0 or by0 != y0 or y1 > buf.shape[0] or x1 > buf.shape[1]:
        img = cv2.copyMakeBorder(img, by0 - y0, max(0, y1 - buf.shape[0]), bx0 - x0, max(0, x1 - buf.shape[1]), cv2.BORDER_CONSTANT,
                                 value=(0, 0, 0, 0))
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
    if outline:
        d = cv2.dilate(a, _ker(r))
        d = cv2.GaussianBlur(d, (0, 0), 1.1)
        d = np.clip((d.astype(np.float32) - 90) * (255 / 110.0), 0, 255)
        col = np.array(C(outline if isinstance(outline, str) else '#ffffff'), np.float32)
        w = d * (255 - a.astype(np.float32)) / (255.0 * 255.0)
        out = img.astype(np.float32)
        out[..., :3] += col[None, None] * w[..., None]
        out[..., 3] += 255.0 * w
        img = np.clip(out, 0, 255).astype(np.uint8)
    img = np.ascontiguousarray(img)
    anchor = ((R.gx * k - x0) / img.shape[1], (R.gy * k - y0) / img.shape[0])
    return _qs(img, img.shape[0] / k, anchor), k, Ms


def ent(rig, cut='cut'):
    """entrance name for the current edition: the rigs keep theirs, the paper puppets get snipped out of a page"""
    return cut if CUTOUT else rig


def _placeholder(G, name, x, y, h, alpha, cam):
    G.rect(x - h * 0.22, y - h * 0.8, x + h * 0.22, y, '#888888', alpha=0.7 * alpha, cam=cam, r=20)
    G.txt(name, x, y - h * 0.4, size=h * 0.12, cam=cam, alpha=alpha)


def actor(G, name, x, y, h, u=1e3, face=1, rot=0.0, alpha=1.0, anim='idle', amp=1.0, enter=None, t0=0.0, edur=0.32,
          exit=None, t1=None, outline=True, shadow=True, gray=0.0, dark=1.0, tint=None, sil=None, ph=0.0, cam=True,
          sx=1.0, sy=1.0, pose=None, emo=None, talk=None, look=None, show=None, bones=None, gest=True):
    """Draw a rigged character with feet at (x,y); h = nominal standing height. face=+1 look right, -1 look left.
    pose: named rig pose | dict | (poseA, poseB, k).  emo: named emotion.  talk: None=auto lip-sync for the two
    singers, True=flap to the vocal level, 'mabel'/'pinkie'=sync to that singer's words, False=mouth from emo.
    look: (dx, dy) eye direction in -1..1.  Returns an Act (use .pt('anchor') to attach props)."""
    if u < t0: return Act(None, None, x, y, h / 900.0, rot, 1, sx, sy)
    a = u - t0
    flip = face < 0
    if abs(face) < 1: sx *= max(abs(face), 0.04)                 # a paper puppet turns round by being flipped over
    wk = enter[0] if isinstance(enter, tuple) else enter
    wox = 0.0
    if wk in ('walk', 'run', 'trot'):                              # comes in on its own feet
        dist = enter[1] if isinstance(enter, tuple) else ((x + h * 0.6) if face > 0 else (W - x + h * 0.6))
        ed = edur if edur != 0.32 else (1.0 if wk != 'walk' else 1.4)
        k = clamp(a / ed)
        if k < 1:
            kk = 1 - (1 - k) ** 1.5
            wox = -dist * (1 - kk) * (1 if face > 0 else -1)
            stride = h * (0.17 if wk == 'walk' else 0.26)
            steps = min(abs(dist) / stride, ed * 6.5) * kk
            anim = wk; amp = 1.0; pose = None; gest = False
            ph = steps / (1.0 if wk == 'walk' else 2.0) - G.beatf
        enter = None
    xk = exit[0] if isinstance(exit, tuple) else exit
    if xk in ('walk', 'run', 'trot') and t1 is not None and u > t1:   # ... and leaves on them
        dist = exit[1] if isinstance(exit, tuple) else ((W - x + h * 0.6) if face > 0 else (x + h * 0.6))
        ed = 1.0 if xk != 'walk' else 1.4
        k = clamp((u - t1) / ed)
        if k >= 1 and not isinstance(exit, tuple): return Act(None, None, x, y, h / 900.0, rot, 1, sx, sy)
        kk = k ** 1.5
        wox = dist * kk * (1 if face > 0 else -1)
        stride = h * (0.17 if xk == 'walk' else 0.26)
        steps = min(abs(dist) / stride, ed * 6.5) * kk
        if k < 1:
            anim = xk; amp = 1.0; pose = None; gest = False
            ph = steps / (1.0 if xk == 'walk' else 2.0) - G.beatf
        exit = None
    cutp = CUTOUT and CUT.has_cut(name) and (not _ONLY or name in _ONLY)
    cutin = None
    ox = wox; oy = 0.0; sc = 1.0; hop = 0.0
    bp = (G.beatf + ph); bfrac = bp - math.floor(bp); bint = int(math.floor(bp))
    if anim == 'rap':
        hop = (math.sin(math.pi * bfrac) ** 0.7) * 14 * amp
        st = 0.04 * amp * (math.sin(math.pi * bfrac) - 0.9 * math.exp(-bfrac * 9))
        sy *= 1 + st; sx *= 1 - st * 0.6
        rot += 2.2 * amp * math.sin(math.pi * (bint + smooth(bfrac))) * (1 if face > 0 else -1)
    elif anim == 'bounce':
        hop = abs(math.sin(math.pi * bp)) * 30 * amp
        st = 0.07 * amp * (abs(math.sin(math.pi * bp)) - 0.6)
        sy *= 1 + st; sx *= 1 - st * 0.7
    elif anim == 'idle':
        sy *= 1 + 0.010 * amp * math.sin(bp * math.pi)
    elif anim == 'float':
        oy += math.sin(G.t * 2.1 + ph * 5) * 12 * amp; ox += math.cos(G.t * 1.3 + ph * 3) * 6 * amp
        rot += math.sin(G.t * 1.7 + ph) * 3 * amp; shadow = False
    elif anim == 'shake':
        r = rng(G.fi * 3 + int(x) + sum(map(ord, name)) % 97)
        ox += r.uniform(-5, 5) * amp; oy += r.uniform(-3, 3) * amp
    elif anim == 'sad':
        sy *= 0.985
    elif anim == 'spin':
        rot += a * 540 * amp
    elif anim == 'tremble':
        ox += math.sin(G.t * 55) * 3.5 * amp; rot += math.sin(G.t * 47) * 1.2 * amp
    al = alpha
    if enter and cutp and enter in ('pop', 'cut', 'left', 'right', 'drop', 'top'):
        # paper arrives the way paper does
        k = ramp(a, 0, edur)
        if enter == 'pop':                                   # slapped down onto the page
            sc *= lerp(1.5, 1.0, ease_out(k)); al *= clamp(k * 4)
            rot += 9 * math.exp(-a * 8) * math.cos(a * 24)
        elif enter == 'cut':                                 # snipped out of a notebook page
            cutin = max(edur, 0.85)
            k2 = clamp((a - cutin * 0.62) / (cutin * 0.38))
            if 0 < k2 < 1: sc *= 1 + 0.14 * math.sin(math.pi * k2); rot += 5 * math.sin(math.pi * 2 * k2)
        elif enter in ('left', 'right'):                     # pushed in, leaning, then swings upright
            sg = 1 if enter == 'left' else -1
            ox += lerp(-(x + h), 0, ease_out(k)) if enter == 'left' else lerp(W - x + h, 0, ease_out(k))
            rot += sg * (-13 * (1 - ease_out(k)) + 7 * math.exp(-a * 5) * math.sin(a * 13))
        else:                                                # lowered on a thread
            kk = ease_out(clamp(a / edur))
            oy += lerp(-(y + 60), 0, kk)
            sw = 7 * math.exp(-a * 2.6) * math.sin(a * 8.5)
            rot += sw; ox += sw * 2.2
            ta = clamp(1 - (a - edur - 0.7) / 0.3)
            if ta > 0:
                G.line([(x + ox - sw * 6, -30), (x + ox, y + oy - h * sc * 0.93)], '#f3ecd8', w=2.6, alpha=0.9 * ta * alpha, cam=cam)
    elif enter:
        k = ramp(a, 0, edur)
        if enter in ('pop', 'cut'): sc *= ease_back(k)
        elif enter == 'left': ox += lerp(-(x + h), 0, ease_out(k))
        elif enter == 'right': ox += lerp(W - x + h, 0, ease_out(k))
        elif enter == 'bottom': oy += lerp(H - y + h + 40, 0, ease_back(k, 1.2))
        elif enter == 'top' or enter == 'drop':
            kk = ease_in(clamp(a / (edur * 0.75)))
            oy += lerp(-(y + 60), 0, kk)
            if a > edur * 0.75:
                b = a - edur * 0.75
                oy -= abs(math.sin(b * 14)) * 30 * math.exp(-b * 6)
                sq = 0.22 * math.exp(-b * 10); sy *= 1 - sq; sx *= 1 + sq
        elif enter == 'fade': al *= k
        elif enter == 'zoom': sc *= lerp(3.0, 1.0, ease_out(k)); al *= k
        elif enter == 'spin': sc *= ease_back(k); rot += (1 - ease_out(k)) * 360
    if exit and t1 is not None and u > t1:
        k = ramp(u, t1, 0.25)
        if exit == 'pop': sc *= 1 - ease_in(k)
        elif exit == 'left': ox -= ease_in(k) * (x + h + 100)
        elif exit == 'right': ox += ease_in(k) * (W - x + h + 100)
        elif exit == 'up': oy -= ease_in(k) * (y + 100)
        elif exit == 'down': oy += ease_in(k) * (H - y + h + 100)
        elif exit == 'fade': al *= 1 - k
        elif exit == 'fly':
            ox += ease_in(k) * 900 * face; oy -= ease_in(k) * 700; rot += k * 720
        if k >= 1: return Act(None, None, x, y, h / 900.0, rot, 1, sx, sy)
    if sc <= 0.001 or al <= 0.003: return Act(None, None, x, y, h / 900.0, rot, 1, sx, sy)
    if cutp:
        if enter == 'bottom' and not sil:
            # popped up from below the stage on a wooden rod, which is then slipped away
            sa = clamp(1 - (a - edur - 0.45) / 0.35)
            if sa > 0:
                G.line([(x + ox, y + oy - hop - h * sc * 0.3), (x + ox + 10, y + oy - hop + 700)], '#7a5230', w=max(5, h * 0.03), alpha=sa * al, cam=cam)
                G.line([(x + ox - 2, y + oy - hop - h * sc * 0.3), (x + ox + 8, y + oy - hop + 700)], '#b98a52', w=max(2, h * 0.012), alpha=sa * al, cam=cam)
        return _cut_actor(G, name, x, y, h, u, face, rot, al, anim, amp, outline, gray, dark, tint, sil, ph, cam, sx, sy,
                          pose, emo, talk, look, show, bones, gest, ox, oy, hop, sc, a, cutin)
    if shadow and al > 0.5:
        k = clamp(1 - hop / 120)
        G.ellipse(x + ox, y + 4, h * 0.26 * sc * k * abs(sx), h * 0.045 * sc * k, '#000000', alpha=0.28, cam=cam)
    if not has_rig(name):
        _placeholder(G, name, x + ox, y + oy - hop, h * sc, al, cam)
        return Act(None, None, x + ox, y + oy - hop, h * sc / 900.0, rot, -1 if flip else 1, sx, sy)
    R = get_rig(name)
    if talk is None: talk = name if name in ('mabel', 'pinkie') else False
    if anim in ('walk', 'run'): anim = 'trot'
    if isinstance(emo, str) and emo not in R.emo: emo = EMO_RIG.get(emo, emo)
    if isinstance(pose, dict) and any(k_ in pose for k_ in CP.LIMBS_H + CP.LIMBS_P + CP.NUM): pose = None
    P, S = AN.make(R, name, G.t, G.beatf, G.vox, anim, amp, ph, pose, emo, talk, look, show, bones, gest)
    zoom = getattr(G, 'zoom', 1.0) if cam is True else 1.0
    hpx = clamp(h * sc * RS * zoom * max(abs(sx), abs(sy)), 20.0, 1400.0 * max(RS, 1.0))
    spr, k, Ms = rig_sprite(R, P, S, hpx, outline, gray, dark, tint, sil)
    unit = h * sc / R.height
    if spr is not None:
        G.spr(spr, x + ox, y + oy - hop, h=spr.lh * unit, rot=rot, flip=flip, alpha=al, sx=sx, sy=sy, cam=cam)
    return Act(R, Ms, x + ox, y + oy - hop, unit, rot, -1 if flip else 1, sx, sy)


def _cut_actor(G, name, x, y, h, u, face, rot, al, anim, amp, outline, gray, dark, tint, sil, ph, cam, sx, sy,
               pose, emo, talk, look, show, bones, gest, ox, oy, hop, sc, a, cutin):
    """the cutout edition of actor(): the supplied picture as a jointed paper puppet"""
    R = CUT.get_cut(name)
    if talk is None: talk = name if name in ('mabel', 'pinkie') else False
    T, S = CA.make(R, name, G.t, G.beatf, G.vox, anim, amp, ph, pose, emo, talk, look, show, bones, gest)
    flip = (face * R.faces) < 0
    fx = -1 if flip else 1
    unit = h * sc / R.height
    root = T.pop('root', None)
    if root:
        rot += root[0] * fx; ox += root[1] * unit * fx; oy += root[2] * unit; sx *= root[3]; sy *= root[4]
        if len(root) > 5: hop *= root[5]                     # (a sitting puppet does not hop)
    # hand-placed paper never lands twice in exactly the same spot
    rb = rng(int(G.t * 8) * 131 + sum(map(ord, name)) * 7 + int(x))
    rot += rb.uniform(-0.4, 0.4); ox += rb.uniform(-0.6, 0.6); oy += rb.uniform(-0.6, 0.6)
    zoom = getattr(G, 'zoom', 1.0) if cam is True else 1.0
    hpx = clamp(h * sc * RS * zoom * max(abs(sx), abs(sy)), 20.0, R.height * 1.15)
    X, Y = x + ox, y + oy - hop
    if anim == 'float' and abs(rot) < 35 and al > 0.6 and not sil and 'head_top' in R.anch:
        # whatever flies in a paper theatre hangs on a thread
        tx, ty = Act(R, T, X, Y, unit, rot, fx, sx, sy).pt('head_top')
        G.line([(tx + (X - 640) * 0.06, -40), (tx, ty + 6 * unit)], '#f3ecd8', w=2.4, alpha=0.75 * al, cam=cam)
    k1 = k2 = 1.0; cd = None
    if cutin is not None and a < cutin:
        k1, k2, cd = PP.draw_card(G, R, X, Y, unit, fx, a, cutin, cam, rot)
    loose = k2 > 0                                           # still printed on the page until the scissors are done
    spr, k = PP.paper_sprite(R, T, S, hpx, outline if loose else False, gray, dark, tint, sil, flip, shadow=loose)
    if spr is not None:
        G.spr(spr, X, Y, h=spr.lh * unit, rot=rot if loose else rot - 3, flip=flip, alpha=al, sx=sx, sy=sy, cam=cam)
    if cd is not None: PP.draw_scissors(G, cd, X, Y, unit, fx, k1, k2, cam, rot)
    return Act(R, T, X, Y, unit, rot, fx, sx, sy)


# emotions the cutout puppets have and the code-drawn rigs do not: the nearest thing a rig can do
EMO_RIG = {'grin': 'happy', 'laugh': 'joy', 'excited': 'joy', 'starstruck': 'wow', 'love': 'joy', 'shy': 'soft', 'embarrassed': 'uneasy',
           'proud': 'smug', 'smirk': 'smug', 'cheeky': 'smug', 'wink': 'smug', 'determined': 'angry', 'furious': 'shout',
           'annoyed': 'angry', 'suspicious': 'smug', 'bored': 'flat', 'sleepy': 'flat', 'thinking': 'flat', 'confused': 'uneasy',
           'nervous': 'uneasy', 'scared': 'uneasy', 'shocked': 'wow', 'hurt': 'sad', 'ko': 'flat', 'dizzy': 'uneasy', 'gloom': 'sad',
           'cry': 'sad', 'bawl': 'sad', 'plead': 'sad', 'disgust': 'gross', 'scream': 'wow', 'yell': 'shout', 'awe': 'wow', 'giggle': 'joy'}


def turn(u, t, a=1, b=-1, d=0.26):
    """face value for a puppet that turns round at time t: it is flipped over like the piece of paper it is"""
    return lerp(a, b, ease_io(clamp((u - t) / d)))


def flipflop(G, beats=2.0, a=-1, d=0.16):
    """face value of a puppet that turns round every `beats` beats (flipped over like the piece of paper it is)"""
    q = G.beatf / beats; i = math.floor(q); fr = q - i
    cur = a if int(i) % 2 == 0 else -a
    return lerp(-cur, cur, ease_io(clamp(fr / d)))


def dance(G, names, beats=2.0, ph=0, d=0.22):
    """a pose that steps through `names` in time with the music: a new one every `beats` beats"""
    q = G.beatf / beats; i = int(math.floor(q)); fr = q - i
    a = names[(i - 1 + ph) % len(names)]; b = names[(i + ph) % len(names)]
    k = clamp(fr / d)
    return b if k >= 1 else (a, b, k)


def seq(u, *steps, d=0.26):
    """a pose that changes during the shot: seq(u, 'stand', 1.5, 'point', 3.0, 'cheer')"""
    return CP.seq(u, *steps, d=d)


def rig_pt(name, anchor, x, y, h, face=1, pose='rest'):
    """logical position of a rig anchor for a character standing at (x,y) in a static pose (no animation)"""
    if CUTOUT and CUT.has_cut(name):
        R = CUT.get_cut(name)
        T, _ = CA.pose_of(R, pose); root = T.pop('root', None)
        fx = -1 if face * R.faces < 0 else 1; unit = h / R.height; rot = 0.0
        if root: rot = root[0] * fx; x += root[1] * unit * fx; y += root[2] * unit
        return Act(R, T, x, y, unit, rot, fx, 1.0, 1.0).pt(anchor)
    R = get_rig(name)
    P = {}
    AN.pmerge(P, R.poses.get(pose, {}) if isinstance(pose, str) else pose)
    Ms = R.matrices(P)
    return Act(R, Ms, x, y, h / R.height, 0.0, -1 if face < 0 else 1, 1.0, 1.0).pt(anchor)


# ------------------------------------------------------------------ captions
LINES = json.load(open(os.path.join(ROOT, 'data', 'timing.json')))
for _l in LINES:
    for _w in _l['words']: _w['w'] = _w['w'].replace('?!?!', '?!')
SPOKEN = set(list(range(0, 3)) + list(range(27, 34)) + [59] + list(range(60, 63)) + [77, 78] + [93, 94] + list(range(95, 99)) +
             [111, 112, 113] + list(range(134, 140)))
CAPSTYLE = {
    'mabel': dict(fill='#ffffff', act='#ffe14d', stroke='#2a0f4a', act2='#ff4fa3'),
    'pinkie': dict(fill='#ffffff', act='#6ef0ff', stroke='#7a0f4e', act2='#fff06a'),
}
_LAY = {}


def L(i): return LINES[i]


def wt(i, word, nth=0, end=False):
    """time of the nth occurrence of `word` (prefix match, case-insensitive) in line i"""
    k = 0
    for w in LINES[i]['words']:
        if w['w'].lower().strip('"\'').startswith(word.lower()):
            if k == nth: return w['t1'] if end else w['t0']
            k += 1
    raise KeyError((i, word, [w['w'] for w in LINES[i]['words']]))


def _layout(i, size, maxw, font):
    key = (i, size, maxw, font)
    if key in _LAY: return _LAY[key]
    words = LINES[i]['words']
    sp = text_w(' ', size, font) * 1.15
    rows = [[]]; x = 0
    ws = [text_w(w['w'], size, font) for w in words]
    for k, w in enumerate(words):
        if rows[-1] and x + ws[k] > maxw:
            rows.append([]); x = 0
        rows[-1].append(k); x += ws[k] + sp
    # balance two rows
    if len(rows) == 2:
        tot = sum(ws) + sp * (len(words) - 1); best = None
        for cut in range(1, len(words)):
            a = sum(ws[:cut]) + sp * (cut - 1); b = tot - a - sp
            if a <= maxw and b <= maxw and (best is None or abs(a - b) < best[0]): best = (abs(a - b), cut)
        if best: rows = [list(range(best[1])), list(range(best[1], len(words)))]
    pos = {}
    for r, row in enumerate(rows):
        rw = sum(ws[k] for k in row) + sp * (len(row) - 1)
        x = -rw / 2
        for k in row:
            pos[k] = (x + ws[k] / 2, r); x += ws[k] + sp
    out = (pos, len(rows))
    _LAY[key] = out
    return out


_SHADE = None


def _cap_shade(G, k, top=False):
    global _SHADE
    if _SHADE is None:
        hh = int(230 * RS)
        g = np.linspace(255, 105, hh, dtype=np.float32)
        g = (255 - (255 - g) * np.linspace(0, 1, hh) ** 0.8).astype(np.uint8)
        _SHADE = np.ascontiguousarray(np.broadcast_to(g[:, None, None], (hh, PW, 3)))
    hh = _SHADE.shape[0]
    sh = _SHADE if k >= 0.99 else (255 - (255 - _SHADE.astype(np.float32)) * k).astype(np.uint8)
    if top:
        G.f[:hh] = cv2.multiply(G.f[:hh], sh[::-1], scale=1 / 255.0)
    else:
        G.f[-hh:] = cv2.multiply(G.f[-hh:], sh, scale=1 / 255.0)


def captions(G, where='bottom', tail=None):
    t = G.t
    cur = None
    for i, ln in enumerate(LINES):
        nxt = LINES[i + 1]['t0'] if i + 1 < len(LINES) else 1e9
        a = ln['t0'] - 0.18; b = min(ln['t1'] + 0.9, nxt - 0.18)
        if b < ln['t1'] + 0.05: b = ln['t1'] + 0.05
        if a <= t < b:
            cur = (i, ln, a, b); break
    if cur is None: return
    i, ln, a, b = cur
    who = ln['who']; st = CAPSTYLE[who]
    spoken = i in SPOKEN
    font = 'bangers'
    size = 50 if not spoken else 46
    maxw = 1150 if not spoken else 1000
    pos, nrows = _layout(i, size, maxw, font)
    if nrows > 2:
        size = 42; pos, nrows = _layout(i, size, maxw, font)
    rowh = size * 1.12
    appear = clamp((t - a) / 0.12); gone = clamp((b - t) / 0.1)
    vis = min(appear, gone)
    top = (where == 'top')
    if spoken:
        # comic speech bubble plate
        bw = max(abs(p[0]) for p in pos.values()) * 2 + 220
        bw = min(max(bw, 320), 1180); bh = nrows * rowh + 46
        cy = (84 if top else 628) if nrows == 1 else (100 if top else 618)
        cx = W / 2
        k = ease_back(appear) * gone
        x0, x1 = cx - bw / 2 * k, cx + bw / 2 * k; y0, y1 = cy - bh / 2 * k, cy + bh / 2 * k
        tl = tail or ('l' if who == 'mabel' else 'r')
        col = MAB['a'] if who == 'mabel' else PNK['b']
        G.rect(x0 + 7, y0 + 9, x1 + 7, y1 + 9, INK, alpha=0.45, cam=False, r=34)
        tx = x0 + 110 if tl == 'l' else x1 - 110
        ty = y0 if not top else y1; td = -34 if not top else 34
        G.poly([(tx - 26, ty + (3 if not top else -3)), (tx + 26, ty + (3 if not top else -3)), (tx + (-30 if tl == 'l' else 30), ty + td)],
               '#ffffff', cam=False, outline=INK, ow=6)
        G.rect(x0, y0, x1, y1, '#ffffff', cam=False, r=34, outline=INK, ow=6)
        G.poly([(tx - 21, ty + (4 if not top else -4)), (tx + 21, ty + (4 if not top else -4)), (tx + (-27 if tl == 'l' else 27), ty + td * 0.8)],
               '#ffffff', cam=False)
        if k < 0.85: return
        y_base = cy - (nrows - 1) * rowh / 2 + 3
        for kx, w in enumerate(ln['words']):
            px, r = pos[kx]
            y = y_base + r * rowh
            if t < w['t0']:
                G.txt(w['w'], cx + px, y, size, font=font, fill='#c4bed0', stroke=None, sw=0)
            else:
                act = t < w['t1'] + 0.12
                bm = bump(t, w['t0'], 0.22, 0.28)
                G.txt(w['w'], cx + px, y - (bm - 1) * 22, size, font=font, fill=col if act else INK, stroke=None, sw=0, s_=bm)
        return
    _cap_shade(G, vis, top)
    y_base = (58 if top else (652 if nrows == 1 else 624))
    cx = W / 2
    for kx, w in enumerate(ln['words']):
        px, r = pos[kx]
        y = y_base + r * rowh
        if t < w['t0']:
            G.txt(w['w'], cx + px, y, size, font=font, fill='#ffffff', stroke=st['stroke'], sw=0.13, alpha=0.5 * vis)
        else:
            act = t < w['t1'] + 0.1
            bm = bump(t, w['t0'], 0.2, 0.32)
            G.txt(w['w'], cx + px, y - (bm - 1) * 26, size, font=font, fill=st['act'] if act else st['fill'], stroke=st['stroke'],
                  sw=0.13, s_=bm, alpha=vis, rot=(bm - 1) * -8)
