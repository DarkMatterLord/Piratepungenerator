"""Code-drawn vector puppet rigs.

Every character is authored as SVG shapes generated in Python (no reference-image pixels are used anywhere),
rasterised once per body part with resvg, and posed per frame through a small bone hierarchy:
head / eyes / brows / mouth shapes / limbs / hair, mane, tail ...
"""
import os, re, math, json, hashlib, subprocess, tempfile, shutil
import numpy as np
import cv2
from engine import ROOT, Sprite, C, m_t, m_s, m_r

RASTER = float(os.environ.get('RIG_RES', '1.5'))  # raster px per design unit
CACHE = os.path.join(ROOT, 'rigcache')
_RASTER_JS = os.path.join(ROOT, 'tools', 'raster.js')
_NODE_PATH = os.pathsep.join([p for p in (os.path.join(ROOT, 'node_modules'), os.path.abspath(os.path.join(ROOT, '..', 'assets', 'node_modules')), os.environ.get('NODE_PATH', '')) if p])


# ------------------------------------------------------------------ SVG helpers
def _n(v): return ('%.2f' % v).rstrip('0').rstrip('.')


def spline(pts, closed=True, t=1.0):
    """Smooth path through points (Catmull-Rom -> cubic bezier). A point (x, y, 'c') is a sharp corner."""
    P = [(float(p[0]), float(p[1])) for p in pts]
    corner = [len(p) > 2 and p[2] == 'c' for p in pts]
    n = len(P)

    def tan(i):
        if corner[i]: return (0.0, 0.0)
        if closed: a, b = P[(i - 1) % n], P[(i + 1) % n]
        else: a, b = P[max(i - 1, 0)], P[min(i + 1, n - 1)]
        return ((b[0] - a[0]) * t / 6.0, (b[1] - a[1]) * t / 6.0)

    d = 'M%s,%s' % (_n(P[0][0]), _n(P[0][1]))
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        t0, t1 = tan(i), tan(j)
        d += 'C%s,%s %s,%s %s,%s' % (_n(P[i][0] + t0[0]), _n(P[i][1] + t0[1]), _n(P[j][0] - t1[0]), _n(P[j][1] - t1[1]),
                                     _n(P[j][0]), _n(P[j][1]))
    return d + ('Z' if closed else '')


def _style(fill, stroke, sw, op=None, join='round', cap='round'):
    s = 'fill="%s"' % (fill or 'none')
    if stroke and sw: s += ' stroke="%s" stroke-width="%s" stroke-linejoin="%s" stroke-linecap="%s"' % (stroke, _n(sw), join, cap)
    if op is not None: s += ' opacity="%s"' % _n(op)
    return s


def path(d, fill=None, stroke=None, sw=5, **kw): return '<path d="%s" %s/>' % (d, _style(fill, stroke, sw, **kw))
def shape(pts, fill, stroke=None, sw=5, t=1.0, **kw): return path(spline(pts, True, t), fill, stroke, sw, **kw)
def curve(pts, stroke, sw=5, t=1.0, **kw): return path(spline(pts, False, t), None, stroke, sw, **kw)


def poly(pts, fill, stroke=None, sw=5, closed=True, **kw):
    d = 'M' + 'L'.join('%s,%s' % (_n(x), _n(y)) for x, y in pts) + ('Z' if closed else '')
    return path(d, fill, stroke, sw, **kw)


def ell(cx, cy, rx, ry, fill, stroke=None, sw=5, rot=0.0, **kw):
    tf = ' transform="rotate(%s %s %s)"' % (_n(rot), _n(cx), _n(cy)) if rot else ''
    return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" %s%s/>' % (_n(cx), _n(cy), _n(rx), _n(ry), _style(fill, stroke, sw, **kw), tf)


def circ(cx, cy, r, fill, stroke=None, sw=5, **kw): return ell(cx, cy, r, r, fill, stroke, sw, **kw)


def rrect(x, y, w, h, r, fill, stroke=None, sw=5, rot=0.0, **kw):
    tf = ' transform="rotate(%s %s %s)"' % (_n(rot), _n(x + w / 2), _n(y + h / 2)) if rot else ''
    return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" %s%s/>' % (_n(x), _n(y), _n(w), _n(h), _n(r), _style(fill, stroke, sw, **kw), tf)


def g(*items, tf=None, op=None):
    a = ''
    if tf: a += ' transform="%s"' % tf
    if op is not None: a += ' opacity="%s"' % _n(op)
    return '<g%s>%s</g>' % (a, ''.join(items))


_cid = [0]


def clipped(clip_d, *items):
    """draw items clipped to path data clip_d"""
    _cid[0] += 1
    i = 'cp%d' % _cid[0]
    return '<clipPath id="%s"><path d="%s"/></clipPath><g clip-path="url(#%s)">%s</g>' % (i, clip_d, i, ''.join(items))


def lgrad(c0, c1, x0=0, y0=0, x1=0, y1=1):
    """returns (defs_svg, 'url(#id)') vertical gradient by default (objectBoundingBox units)"""
    _cid[0] += 1
    i = 'lg%d' % _cid[0]
    return ('<linearGradient id="%s" x1="%s" y1="%s" x2="%s" y2="%s"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/>'
            '</linearGradient>' % (i, x0, y0, x1, y1, c0, c1)), 'url(#%s)' % i


def cloud(circles, fill, stroke, sw=5):
    """union of circles/ellipses with a single outer outline. circles: (cx, cy, r) or (cx, cy, rx, ry[, rot])"""
    def one(c, f, s, w):
        if len(c) == 3: return circ(c[0], c[1], c[2], f, s, w)
        return ell(c[0], c[1], c[2], c[3], f, s, w, rot=(c[4] if len(c) > 4 else 0))
    return ''.join(one(c, stroke, stroke, sw * 2) for c in circles) + ''.join(one(c, fill, None, 0) for c in circles)


def union(shapes_d, fill, stroke, sw=5):
    """union of arbitrary path-data shapes with one outer outline"""
    return ''.join(path(d, stroke, stroke, sw * 2) for d in shapes_d) + ''.join(path(d, fill) for d in shapes_d)


def tube(pts, w, fill, stroke, sw=5, t=1.0, w2=None):
    """round-capped limb along a smooth open path (outline + fill)"""
    d = spline(pts, False, t)
    return path(d, None, stroke, w + 2 * sw) + path(d, None, fill, w)


def _circ_d(cx, cy, r):
    return 'M%s,%s a%s,%s 0 1,0 %s,0 a%s,%s 0 1,0 %s,0Z' % (_n(cx - r), _n(cy), _n(r), _n(r), _n(2 * r), _n(r), _n(r), _n(-2 * r))


def capsule_d(p0, p1, w0, w1=None):
    """path data: tapered round-ended capsule from p0 (width w0) to p1 (width w1)"""
    w1 = w0 if w1 is None else w1
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy) or 1.0
    nx, ny = -dy / L, dx / L
    r0, r1 = w0 / 2.0, w1 / 2.0
    q = [(p0[0] + nx * r0, p0[1] + ny * r0), (p1[0] + nx * r1, p1[1] + ny * r1), (p1[0] - nx * r1, p1[1] - ny * r1),
         (p0[0] - nx * r0, p0[1] - ny * r0)]
    return 'M' + 'L'.join('%s,%s' % (_n(x), _n(y)) for x, y in q) + 'Z' + _circ_d(p0[0], p0[1], r0) + _circ_d(p1[0], p1[1], r1)


def limb(R, name, p0, p1, w0, w1, fill, stroke, pivot, parent, z, extra='', under='', sw=6, zo=None, more=()):
    """two-layer limb segment (outline part + fill part sharing one bone) so joints overlap seamlessly.
    extra: svg drawn on top in the fill layer (cuffs, hands, hooves ...); under: svg added below the outline layer.
    more: extra path-data strings unioned into the limb silhouette. zo: z of the outline layer (default z)."""
    ds = [capsule_d(p0, p1, w0, w1)] + list(more)
    R.part(name + '_o', under + ''.join(path(d, stroke, stroke, 2 * sw) for d in ds), pivot, parent, z if zo is None else zo, bone=name)
    R.part(name, ''.join(path(d, fill) for d in ds) + extra, pivot, parent, z + 0.06, bone=name)


def epts(cx, cy, rx, ry, rot=0.0, a0=0.0, a1=360.0, n=12):
    """points on a rotated ellipse between angles a0..a1 (degrees, screen clockwise from +x)"""
    cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    out = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        x, y = rx * math.cos(a), ry * math.sin(a)
        out.append((cx + x * cr - y * sr, cy + x * sr + y * cr))
    return out


def star(cx, cy, r, fill, stroke=None, sw=4, n=5, inner=0.48, rot=-90, round_=True):
    pts = []
    for i in range(n * 2):
        a = math.radians(rot + i * 180.0 / n); rr = r if i % 2 == 0 else r * inner
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return poly(pts, fill, stroke, sw)


def darker(hex_, k=0.75):
    h = hex_.lstrip('#'); r, g_, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return '#%02x%02x%02x' % (int(r * k), int(g_ * k), int(b * k))


def lighter(hex_, k=0.3):
    h = hex_.lstrip('#'); r, g_, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return '#%02x%02x%02x' % (int(r + (255 - r) * k), int(g_ + (255 - g_) * k), int(b + (255 - b) * k))


# ------------------------------------------------------------------ rig
class Part:
    __slots__ = ('name', 'svg', 'pivot', 'parent', 'z', 'grp', 'var', 'clip', 'tag', 'bone', 'spr', 'off')


class Rig:
    """kind: 'human' | 'pony' | 'creature' (selects the procedural animation in anim.py)"""

    def __init__(self, name, canvas, ground, height, kind='human', defs='', origin=(0, 0)):
        self.name = name; self.cw, self.ch = canvas; self.height = float(height)
        self.ox, self.oy = origin            # design-space origin inside the canvas (margin for big poses)
        self.gx, self.gy = ground[0] + origin[0], ground[1] + origin[1]   # ground point in canvas units
        self.kind = kind; self.defs = defs
        self.parts = {}; self.order = []; self.default = {}; self.anch = {}
        self.poses = {}      # named pose presets: name -> {bone: (r, dx, dy, sx, sy)}
        self.emo = {}        # emotion presets: name -> dict(eyes=, brows=, mouth=, pose=)
        self.mouths = {}     # viseme -> mouth variant
        self.meta = {}
        self._built = False

    def part(self, name, svg, pivot=(0, 0), parent=None, z=0.0, grp=None, var=None, clip=None, tag=None, bone=None):
        p = Part()
        p.name = name; p.svg = svg; p.pivot = pivot; p.parent = parent; p.z = z
        p.grp = grp; p.var = (var,) if isinstance(var, str) else var
        p.clip = clip; p.tag = tag; p.bone = bone or name; p.spr = None; p.off = (0, 0)
        assert name not in self.parts, name
        assert parent is None or parent in self.parts, (name, parent)
        self.parts[name] = p; self.order.append(p)
        if grp and grp not in self.default and p.var: self.default[grp] = p.var[0]
        return p

    def variants(self, grp):
        out = []
        for p in self.order:
            if p.grp == grp:
                for v in p.var:
                    if v not in out: out.append(v)
        return out

    def anchor(self, name, part, x, y): self.anch[name] = (part, float(x), float(y))

    # -- rasterise -------------------------------------------------------
    def _key(self):
        blob = json.dumps([[p.name, p.svg] for p in self.order] + [RASTER, self.cw, self.ch, self.defs, self.ox, self.oy])
        seen = {}   # generated clip / gradient ids depend on import order: renumber them so the cache key is stable
        blob = re.sub(r'\b(?:cp|lg)\d+\b', lambda m: seen.setdefault(m.group(0), 'id%d' % len(seen)), blob)
        return hashlib.md5(blob.encode()).hexdigest()[:12]

    def build(self):
        if self._built: return self
        os.makedirs(CACHE, exist_ok=True)
        fn = os.path.join(CACHE, '%s_%s.npz' % (self.name, self._key()))
        if not os.path.exists(fn):
            tmp = tempfile.mkdtemp(prefix='rig_', dir=CACHE)
            pw, ph = int(round(self.cw * RASTER)), int(round(self.ch * RASTER))
            for i, p in enumerate(self.order):
                with open(os.path.join(tmp, '%03d.svg' % i), 'w') as f:
                    f.write('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %s %s"><defs>%s</defs><g transform="translate(%s %s)">%s</g></svg>'
                            % (pw, ph, _n(self.cw), _n(self.ch), self.defs, _n(self.ox), _n(self.oy), p.svg))
            env = dict(os.environ); env['NODE_PATH'] = _NODE_PATH
            subprocess.run(['node', _RASTER_JS, 'svgdir', tmp], check=True, env=env, stdout=subprocess.DEVNULL)
            data = {}
            for i, p in enumerate(self.order):
                im = cv2.imread(os.path.join(tmp, '%03d.png' % i), cv2.IMREAD_UNCHANGED)
                if im is None or im.shape[2] < 4: raise RuntimeError('raster failed: %s/%s' % (self.name, p.name))
                a = im[..., 3]
                ys, xs = np.where(a > 0)
                if len(xs) == 0:
                    crop = np.zeros((2, 2, 4), np.uint8); off = (0, 0)
                else:
                    x0, x1, y0, y1 = max(xs.min() - 2, 0), min(xs.max() + 3, pw), max(ys.min() - 2, 0), min(ys.max() + 3, ph)
                    crop = im[y0:y1, x0:x1]; off = (x0, y0)
                af = crop[..., 3:4].astype(np.float32) / 255.0
                crop = crop.copy(); crop[..., :3] = (crop[..., :3].astype(np.float32) * af + 0.5).astype(np.uint8)
                data['i%d' % i] = crop; data['o%d' % i] = np.array(off, np.int32)
            shutil.rmtree(tmp, ignore_errors=True)
            t2 = fn + '.%d.tmp.npz' % os.getpid()
            np.savez_compressed(t2, **data)
            os.replace(t2, fn)
        z = np.load(fn)
        for i, p in enumerate(self.order):
            p.spr = Sprite(z['i%d' % i], 100.0); p.off = tuple(int(v) for v in z['o%d' % i])
        self._zsorted = sorted(self.order, key=lambda q: q.z)
        topo = []; done = set(); pend = list(self.order)
        while pend:
            rest = []
            for p in pend:
                if p.parent is None or p.parent in done:
                    topo.append(p); done.add(p.name)
                else: rest.append(p)
            assert len(rest) < len(pend), 'parent cycle in rig ' + self.name
            pend = rest
        self._topo = topo
        self._built = True
        return self

    # -- pose ------------------------------------------------------------
    def matrices(self, pose):
        Ms = {}
        for p in self._topo:
            b = pose.get(p.bone)
            if b is None:
                L = None
            else:
                r, dx, dy, sx, sy = b
                px, py = p.pivot
                L = m_t(px + dx, py + dy) @ m_r(r) @ m_s(sx, sy) @ m_t(-px, -py)
            Pm = Ms[p.parent] if p.parent else None
            if L is None: Ms[p.name] = Pm if Pm is not None else np.eye(3)
            else: Ms[p.name] = L if Pm is None else Pm @ L
        return Ms

    def visible(self, p, show):
        if p.grp is None: return True
        v = show.get(p.grp, self.default.get(p.grp))
        return v in p.var

    def render(self, pose, show, hpx, zov=None):
        """-> (premultiplied BGRA buffer of the whole canvas at k px/unit, k, matrices)"""
        self.build()
        k = hpx / self.height
        bw, bh = int(math.ceil(self.cw * k)), int(math.ceil(self.ch * k))
        buf = np.zeros((bh, bw, 4), np.uint8)
        Ms = self.matrices(pose)
        order = self._zsorted
        zov = zov or pose.get('_z')
        if zov:
            order = sorted(self.order, key=lambda q: zov.get(q.name, q.z))
        pre = m_s(k) @ m_t(self.ox, self.oy); post = m_t(-self.ox, -self.oy) @ m_s(1.0 / RASTER)
        tags = {}
        for p in order:
            if p.tag and self.visible(p, show): tags[p.tag] = p
        for p in order:
            if not self.visible(p, show): continue
            M = pre @ Ms[p.name] @ post @ m_t(p.off[0], p.off[1])
            mask = None
            if p.clip:
                cpart = tags.get(p.clip)
                if cpart is None: continue
                mask = (cpart, pre @ Ms[cpart.name] @ post @ m_t(cpart.off[0], cpart.off[1]))
            blit4(buf, p.spr, M, mask)
        return buf, k, Ms

    def anchor_pt(self, name, Ms):
        part, x, y = self.anch[name]
        M = Ms[part]
        return (M[0, 0] * x + M[0, 1] * y + M[0, 2] + self.ox, M[1, 0] * x + M[1, 1] * y + M[1, 2] + self.oy)


def _warp(spr, M, shape):
    a, b, tx = M[0]; c, d, ty = M[1]
    sc = math.sqrt(abs(a * d - b * c))
    if sc < 1e-5: return None
    lvl = 0
    while sc < 0.55 and lvl < len(spr.mips) - 1:
        sc *= 2; lvl += 1
    img = spr.mips[lvl]
    f = spr.w / img.shape[1]; g_ = spr.h / img.shape[0]
    h, w = img.shape[:2]
    Ml = np.array([[a * f, b * g_, tx], [c * f, d * g_, ty]], np.float64)
    cx = np.array([0, w, w, 0], np.float64); cy = np.array([0, 0, h, h], np.float64)
    px = Ml[0, 0] * cx + Ml[0, 1] * cy + Ml[0, 2]; py = Ml[1, 0] * cx + Ml[1, 1] * cy + Ml[1, 2]
    x0 = max(0, int(math.floor(px.min())) - 1); y0 = max(0, int(math.floor(py.min())) - 1)
    x1 = min(shape[1], int(math.ceil(px.max())) + 1); y1 = min(shape[0], int(math.ceil(py.max())) + 1)
    if x1 <= x0 or y1 <= y0: return None
    return img, Ml, (x0, y0, x1, y1)


def blit4(dst, spr, M, mask=None):
    """premultiplied 'over' of a part sprite into a BGRA buffer; mask=(part, M) multiplies by that part's alpha"""
    r = _warp(spr, M, dst.shape)
    if r is None: return
    img, Ml, (x0, y0, x1, y1) = r
    Ml = Ml.copy(); Ml[0, 2] -= x0; Ml[1, 2] -= y0
    patch = cv2.warpAffine(img, Ml, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    if mask is not None:
        mp, MM = mask
        rm = _warp(mp.spr, MM, dst.shape)
        if rm is None: return
        mi, Mm, _ = rm
        Mm = Mm.copy(); Mm[0, 2] -= x0; Mm[1, 2] -= y0
        ma = cv2.warpAffine(np.ascontiguousarray(mi[..., 3]), Mm, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        patch = cv2.multiply(patch, cv2.merge([ma, ma, ma, ma]), scale=1 / 255.0)
    roi = dst[y0:y1, x0:x1]
    ia = 255 - patch[..., 3]
    tmp = cv2.multiply(roi, cv2.merge([ia, ia, ia, ia]), scale=1 / 255.0)
    roi[...] = cv2.add(tmp, patch)


# ------------------------------------------------------------------ pose helpers
def padd(pose, bone, r=0.0, dx=0.0, dy=0.0, sx=1.0, sy=1.0):
    b = pose.get(bone)
    if b is None: pose[bone] = [r, dx, dy, sx, sy]
    else:
        b[0] += r; b[1] += dx; b[2] += dy; b[3] *= sx; b[4] *= sy
    return pose


def pmerge(pose, preset, k=1.0):
    """add a preset {bone: (r, dx, dy[, sx, sy])} scaled by k"""
    if not preset: return pose
    for bone, v in preset.items():
        if bone == '_z':                      # z-order overrides {part: z} ride along with whichever pose dominates
            if k >= 0.5: pose['_z'] = v
            continue
        v = tuple(v) + (0, 0, 1, 1)[len(v) - 1:] if len(v) < 5 else v
        if not isinstance(v, tuple): v = tuple(v)
        r = v[0] if len(v) > 0 else 0; dx = v[1] if len(v) > 1 else 0; dy = v[2] if len(v) > 2 else 0
        sx = v[3] if len(v) > 3 else 1; sy = v[4] if len(v) > 4 else 1
        padd(pose, bone, r * k, dx * k, dy * k, 1 + (sx - 1) * k, 1 + (sy - 1) * k)
    return pose


def P_(r=0.0, dx=0.0, dy=0.0, sx=1.0, sy=1.0): return (r, dx, dy, sx, sy)


# ------------------------------------------------------------------ registry
_RIGS = {}


def get_rig(name):
    if name not in _RIGS:
        import importlib
        m = importlib.import_module('chars.' + name)
        _RIGS[name] = m.build().build()
    return _RIGS[name]


def has_rig(name):
    return os.path.exists(os.path.join(ROOT, 'chars', name + '.py'))
