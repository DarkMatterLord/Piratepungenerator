"""Cutout puppets: one supplied picture per character, animated as a paper puppet.

A Cut is a single RGBA picture plus a hand-written description of it:
  * parts  - generous zones (polygon + pivot) that are bent / turned / stretched with a smooth puppet warp
  * eyes   - the eye openings; paper eyelids are laid over them, pupils are nudged, blinks cover them
  * mouth  - the drawn mouth is stretched open / shut for lip-sync and can be bent into a frown
  * anchors- named points that follow the warp (so props can be attached)
All coordinates are pixels of the picture.  Rotation is in degrees, positive = clockwise on screen.
"""
import os, math
import faces as FX
import numpy as np, cv2
from engine import ROOT, C, clamp

CUTDIR = os.path.join(ROOT, 'cutouts')
WS = 0.25      # weight maps are stored at this scale
GRID = 6       # output pixels per warp-grid cell
PAPER = '#fffdf4'


def _sm(z):
    z = np.clip(z, 0.0, 1.0)
    return z * z * (3 - 2 * z)


def _fall(z, a=1.0, b=1.45):
    """1 for z<=a, smoothly down to 0 at z>=b"""
    return 1.0 - _sm((z - a) / (b - a))


def _sym(a, r, e, R):
    """inverse of 'scale the band |a|<=r by e, squeezing/stretching what lies between r and R' (piecewise linear)"""
    e = np.clip(e, 0.03, 0.94 * R / r)
    s = np.sign(a); m = np.abs(a)
    inner = m / e
    outer = r + (m - e * r) * (R - r) / (R - e * r)
    return s * np.where(m <= e * r, inner, np.where(m <= R, outer, m))


def ell(cx, cy, rx, ry, rot=0.0, n=10):
    """n points on an ellipse (rot in degrees, clockwise on screen)"""
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)
    return [(cx + rx * math.cos(2 * math.pi * i / n) * c - ry * math.sin(2 * math.pi * i / n) * s,
             cy + rx * math.cos(2 * math.pi * i / n) * s + ry * math.sin(2 * math.pi * i / n) * c) for i in range(n)]


def spline(pts, n=5):
    """closed Catmull-Rom through pts"""
    P = np.array(pts, np.float64); N = len(P); out = []
    for i in range(N):
        p0, p1, p2, p3 = P[(i - 1) % N], P[i], P[(i + 1) % N], P[(i + 2) % N]
        for j in range(n):
            t = j / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return np.array(out)


def hand(kind, wrist, ang, size, skin, ink, thumb=1, lw=None):
    """shapes (see Cut.drawn) for a paper hand made from scratch: kind = 'fist' | 'point' | 'flat'.  wrist = (x, y);
    ang = the way the hand points (degrees, clockwise on screen, 0 = to the right); size = length of an open hand;
    thumb = +1 if the thumb is on the side that is 'up' when the hand points right, -1 for the other side."""
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a); s = size / 100.0
    P = lambda x, y: (wrist[0] + (x * ca + y * thumb * sa) * s, wrist[1] + (x * sa - y * thumb * ca) * s)     # y = towards the thumb
    out = [('circ', P(2, 0), 16 * s, skin, ink, lw)]
    if kind == 'point':
        out += [('cap', P(40, 9), P(100, 11), 10.5 * s, 9 * s, skin, ink, lw),          # the finger
                ('cap', P(26, 16), P(33, 37), 10 * s, 8.5 * s, skin, ink, lw),          # thumb, cocked
                ('cap', P(46, -9), P(54, -15), 11 * s, 9.5 * s, skin, ink, lw),         # the other fingers, curled
                ('cap', P(22, 0), P(40, -1), 24 * s, 22 * s, skin, ink, lw)]
    elif kind == 'fist':
        out += [('cap', P(24, 0), P(44, 0), 25 * s, 25 * s, skin, ink, lw),
                ('cap', P(34, 13), P(54, 6), 10 * s, 9.5 * s, skin, ink, lw),           # thumb across the front
                ('line', [P(60, -16), P(64, -8), P(63, 0)], ink, max(1.5, (lw or 5) * 0.6))]
    else:                                                                                   # flat: a mitten, palm out
        out += [('cap', P(46, 26), P(58, 44), 9.5 * s, 8 * s, skin, ink, lw),
                ('cap', P(26, 0), P(74, 0), 24 * s, 20 * s, skin, ink, lw),
                ('line', [P(70, 6), P(92, 7)], ink, max(1.5, (lw or 5) * 0.6)), ('line', [P(70, -6), P(90, -8)], ink, max(1.5, (lw or 5) * 0.6))]
    return out


class Part:
    """smooth zone of the base picture (or of a piece) - bends / turns with a soft edge"""
    is_piece = False

    def __init__(s, name, poly, pivot, parent, feather, ramp, tip, piece):
        s.name, s.poly, s.pivot, s.parent, s.feather, s.ramp, s.tip, s.piece = name, poly, pivot, parent, feather, ramp, tip, piece
        s.w = None; s.up = 1.0; s.fwd = 1.0


class Piece:
    """a limb cut out of the picture as its own piece of paper; it turns rigidly about its joint, over or under the rest"""
    is_piece = True

    def __init__(s, name, poly, pivot, seeds, tol, grow, jr, z, extend, tip, feather, under, jb):
        s.name, s.poly, s.pivot, s.seeds, s.tol, s.grow, s.jr, s.z, s.extend, s.tip, s.feather, s.under, s.jb = \
            name, poly, pivot, seeds, tol, grow, jr, z, extend, tip, feather, under, jb
        s.up = 1.0; s.fwd = 1.0; s.parent = None
        s.kind = 'cut'; s.hide = False; s.group = None; s.variant = None; s.face = False; s.shapes = None; s.over = None
        s.src = None; s.off = (0, 0); s.shade = 1.0; s.nobrad = False; s.caps = None; s.plus = None; s.kb = 12; s.cg = 3


def _signs(p):
    vx, vy = p.tip[0] - p.pivot[0], p.tip[1] - p.pivot[1]
    p.up = -1.0 if vx > 0 else 1.0          # rotation sign that lifts the tip
    p.fwd = -1.0 if vy > 0 else 1.0         # rotation sign that swings the tip to the right


class Cut:
    is_cut = True

    def __init__(self, name, ground, faces=1, kind='human', height=None, pad=0.2, img=None):
        """ground=(x,y) feet point; faces=+1 if the picture looks to the right, -1 if it looks left;
        height = how many picture pixels count as the character's nominal standing height."""
        self.name = name; self.kind = kind; self.faces = 1 if faces >= 0 else -1
        self.file = os.path.join(CUTDIR, (img or name) + '.png')
        self.ground = ground
        self.height = height
        self.padf = pad
        self.parts = {}; self.order = []
        self.eyes = []; self.mouth = None
        self.anch = {}; self.poses = {}; self.emo = {}; self.meta = {}
        self.default = {}; self.mouths = {}
        self.groups = {}; self.patches = []; self.face_on = None; self.roles = {}
        self._built = False

    # ------------------------------------------------------------ description
    def part(self, name, poly, pivot, parent=None, feather=14, ramp=None, tip=None, piece=None):
        """A soft zone that bends / turns smoothly (head, hair, tail, ear, wing ...).  poly: polygon that crosses
        the joint and then loops GENEROUSLY around the thing through empty space.  pivot: the joint.  feather: softness
        (px) of the zone edge.  ramp=((x0,y0),(x1,y1)): weight grows 0->1 along that axis (bends like hair / a tail).
        tip: the far end (default: zone centre).  piece: name of the piece this zone lives in (default: the base)."""
        p = Part(name, [tuple(q) for q in poly], tuple(pivot), parent, feather, ramp, tip, piece)
        self.parts[name] = p; self.order.append(p)
        return p

    def piece(self, name, poly, pivot, seeds=None, tol=26, grow=None, jr=0, z=1, extend=0, tip=None, feather=1.3, under=None, jb=None,
              parent=None, hide=False, group=None, variant=None, face=False, shapes=None, over=None, nobrad=False,
              caps=None, shade=1.0, kb=12, cg=3, plus=None):
        """A limb cut out as its own piece (arm, leg ...) that turns rigidly about pivot.
        poly: zone that crosses the joint and loops generously around the limb.  seeds: points on the limb's flat
        colours - the piece is everything inside poly that is colour-connected to a seed (so it hugs the limb's
        outline even where it lies over hair / body); without seeds the piece is simply everything inside poly.
        grow: px to add so the limb's own outline is included (default: about 0.9% of the height).  jr: radius of a round joint patch at the pivot (only
        if the pivot sits on flat colour shared with the body).  z>0: in front of the rest, z<0: behind it.
        extend: for z<0 pieces, px to grow the piece underneath the body so no gap opens when it turns.
        under: what shows where the piece used to lie once it moves away (z>0 pieces).  Default: painted in
        automatically from the surroundings.  'clear': nothing (for a limb that only sticks out into empty space).  Or a list of (colour, poly) - colour is a point (x,y) to sample or
        '#rrggbb', poly limits where it applies (None = everywhere under the piece); later entries win.
        jb: radius of a fixed round patch of body colour left under the joint (default 1.7*jr) so no gap opens.
        parent: the piece this one is pinned to (a forearm to its upper arm, a hand to the forearm ...): it follows
        everything the parent does and then turns about its own joint.  caps=[(x, y, r)]: round ends of the picture
        added to the piece at other joints (the elbow end of an upper arm).  shapes / over: coloured-paper shapes (see
        plus=[dict(poly=..., seeds=..., tol=..., grow=...)]: more areas that belong to the same piece (a head cut along
        the jaw plus the mane that hangs down over the body, found by its colour).
        kb: how many px of a 'clear' piece's root the body keeps underneath it (0 = cut it clean away, when what was
        under it is painted in with patch()); cg: px the cut is widened by.  drawn()) laid under / over the cut art - a tab that runs up under the skirt, an outlined rim round an elbow.
        hide: not shown unless a pose asks for it.  group / variant: one of several interchangeable pieces (hands).
        face=True: the piece that carries the eyes and the mouth (a head cut out as a piece).  shade: darken (<1)."""
        p = Piece(name, [tuple(q) for q in poly], tuple(pivot), seeds, tol, grow, jr, z, extend, tip, feather, under,
                  jb if jb is not None else jr * 1.7)
        p.shapes, p.over, p.face, p.caps, p.shade, p.kb, p.cg, p.plus = shapes, over, face, caps, shade, kb, cg, plus
        return self._reg(p, parent, hide, group, variant, nobrad)

    def _reg(self, p, parent, hide, group, variant, nobrad):
        p.parent, p.hide, p.group, p.variant, p.nobrad = parent, hide, group, variant, nobrad
        if group is not None:
            g = self.groups.setdefault(group, {})
            g[variant] = p.name
            if '' not in g and not hide: g[''] = variant            # the first one that is not hidden is the default
        if p.face: self.face_on = p
        self.parts[p.name] = p; self.order.append(p)
        return p

    def clone(self, name, src, dx=0, dy=0, z=None, parent=None, shade=1.0, hide=False, group=None, variant=None, nobrad=True):
        """A second copy of piece src, shifted by (dx,dy) px - the limb the picture does not show (the far leg ...).
        shade<1 darkens it a little, as paper further back.  Its joint is src's joint, shifted the same way."""
        s_ = self.parts[src]; dx, dy = int(round(dx)), int(round(dy))
        p = Piece(name, s_.poly, (s_.pivot[0] + dx, s_.pivot[1] + dy), None, 0, 0, 0, s_.z if z is None else z, 0,
                  None if s_.tip is None else (s_.tip[0] + dx, s_.tip[1] + dy), s_.feather, 'clear', 0)
        p.kind = 'clone'; p.src = src; p.off = (dx, dy); p.shade = shade
        return self._reg(p, parent, hide, group, variant, nobrad)

    def drawn(self, name, pivot, tip, shapes, z=1, parent=None, hide=False, group=None, variant=None, nobrad=True):
        """A piece that is not in the picture at all, cut from coloured paper (a pointing hand, a fist, a thigh that
        the skirt hides ...).  shapes: list of
            ('poly', pts, fill, line, lw, smooth)   closed outline (splined unless smooth=False)
            ('cap', (x0,y0), (x1,y1), r0, r1, fill, line, lw)   a limb: two circles and what lies between
            ('circ', (x,y), r, fill, line, lw)
            ('line', pts, colour, lw, smooth)       an open stroke
        A colour is '#rrggbb', or a point (x, y[, k]) of the picture to take it from (k = brightness factor)."""
        p = Piece(name, [], tuple(pivot), None, 0, 0, 0, z, 0, tuple(tip), 1.0, 'clear', 0)
        p.kind = 'drawn'; p.shapes = shapes
        return self._reg(p, parent, hide, group, variant, nobrad)

    def erase(self, name, poly, **kw):
        """cut something out of the body for good (what should be there instead is painted in with patch())"""
        p = self.piece(name, poly, poly[0], under='clear', kb=0, hide=True, nobrad=True, **kw)
        p.never = True
        return p

    def patch(self, shapes, mode='over'):
        """paint shapes (as for drawn()) onto the body once the limbs are lifted off: 'over' = on top of it,
        'under' = only where the body is not"""
        self.patches.append((shapes, mode))

    def role(self, name, *parts):
        """tell the animator what is what: role('armF', 'upR', 'loR', 'handR') ... (see cutanim.py)"""
        self.roles[name] = list(parts)

    def eye(self, poly, pupil=None, skin=None, line=None, lw=None, inner=None, angle=0.0, pr=None, cover=None, full=None,
            low=1.0, lash=None):
        """poly: the eye opening just INSIDE its outline (6-12 points, smoothed).  pupil=(x,y,r).  skin: a point of
        bare skin to take the eyelid colour from, or '#rrggbb'.  line: lid-line colour (default: the darkest
        colour around the eye).  inner: +1 if the nose is to the right of this eye, -1 if to the left.
        cover: 0 = a ball eye whose outline always stays (round outlined cartoon eyes): the lids are paper laid
        inside the outline.  >0 = a lash eye (ponies): the lids hide that many px of the outline around the opening
        and carry the lash line down with them; use about 1.3x the thickness of the upper lash line
        (default: 0, or 32% of the eye height for kind='pony').
        full: the whole eye shape when part of it is hidden behind something (the lids follow this shape, and
        show only inside poly).  low: scale for the lower lid of this eye (0 = never).  lash: thickness of the
        upper lash line in px (default: measured from the picture)."""
        self.eyes.append(dict(poly=[tuple(q) for q in poly], pupil=pupil, skin=skin, line=line, lw=lw, inner=inner,
                              angle=angle, pr=pr, cover=cover, full=full, lowk=low, lash=lash))

    def set_mouth(self, c, rx, ry, angle=0.0, art='open', hinge=-1.0, flip=True, mood='smile', tol=30, pad=1.2, skin=None,
                  line=None, sag=0.3, mmin=0.0, mmax=1.6, mmaxf=None, erase=None, **_old):
        """The mouth is a swappable paper piece: the drawn mouth is lifted off the face (the skin under it is
        painted in), then stuck back on at whatever size the syllable needs, bent the other way for a frown (teeth
        stay on top), or replaced by a drawn lip line when shut.
        c: centre of the drawn mouth, rx/ry: its half width / half height, angle: its tilt (deg, clockwise).
        art: 'open' if the mouth is drawn open, 'line' if it is a closed line.  mood: 'smile' | 'frown' | 'flat'
        (what the drawn mouth expresses).  flip: whether it may be bent into the opposite mood (smile<->frown): the
        shape is bent so its curve reverses, the contents are NOT mirrored (upper teeth stay on top).
        hinge: which line of the mouth stays put when it opens and shuts (-1 = its top edge, 0 = its middle).
        tol: how different from the skin colour a pixel must be to count as mouth.  pad: the search ellipse is
        this much bigger than rx/ry.  skin: a point of bare skin (default: found around the mouth).
        sag: depth of the shut-lip curve in units of rx.  mmin: never shut further than this (0..1).
        mmax: never open further than this (1 = as drawn); keep the mouth inside the chin.  mmaxf: the same limit
        while the mouth is bent into the opposite mood (its far edge is then flat, so it reaches the chin sooner).
        erase: [(x, y, r), ...] extra spots to paint over with skin on the face (stray ends of the mouth line)."""
        self.mouth = dict(c=tuple(c), rx=float(rx), ry=float(ry), angle=angle, art=art, hinge=hinge, flip=flip, mood=mood,
                          tol=tol, pad=pad, skin=skin, line=line, sag=sag, mmin=mmin, mmax=mmax, mmaxf=mmaxf if mmaxf is not None else mmax, erase=erase or [])

    def anchor(self, name, x, y, on=None):
        """a named point that follows the puppet; on = name of the piece it sits on (default: the base)"""
        self.anch[name] = (on, float(x), float(y))

    def pose(self, name, **parts):
        """named pose: part=(rot, dx, dy, sx, sy) ... plus root=(rot, dx, dy, sx, sy) for the whole figure"""
        self.poses[name] = parts

    def variants(self, grp):
        return []

    # ------------------------------------------------------------ build
    def build(self):
        if self._built: return self
        im = cv2.imread(self.file, cv2.IMREAD_UNCHANGED)
        assert im is not None and im.shape[2] == 4, 'cutout picture missing: ' + self.file
        ih, iw = im.shape[:2]
        if self.height is None: self.height = float(self.ground[1] - np.flatnonzero(im[..., 3].max(axis=1) > 40)[0])
        pad = int(round(max(ih, iw) * self.padf / 8.0)) * 8
        self.ox = self.oy = pad
        self.gx, self.gy = self.ground[0] + pad, self.ground[1] + pad        # canvas coords (like the rigs)
        can = cv2.copyMakeBorder(im, pad, pad + (-ih) % 8, pad, pad + (-iw) % 8, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
        self.ch, self.cw = can.shape[:2]
        a = can[..., 3]
        self.straight = can
        bgr = np.ascontiguousarray(can[..., :3])
        opaque = (a > 24).astype(np.uint8)
        # ---- pieces: tight masks
        self.pieces = [p for p in self.order if p.is_piece]
        allp = self.pieces
        self.pieces = [p for p in allp if p.kind == 'cut']               # (the loops below: cut pieces only)
        hole = np.zeros(a.shape, np.uint8); cutaway = np.zeros(a.shape, np.float32)
        def tight(p):
            def sub(poly, seeds, tol, grow):
                zone = np.zeros(a.shape, np.uint8)
                cv2.fillPoly(zone, [(np.array(poly, np.float64) + pad).astype(np.int32)], 1)
                if seeds:
                    m = np.zeros(a.shape, np.uint8)
                    src = bgr.copy(); src[opaque == 0] = (255, 0, 255)
                    for sd in seeds:
                        tl = sd[2] if len(sd) > 2 else tol
                        ff = np.zeros((a.shape[0] + 2, a.shape[1] + 2), np.uint8)
                        cv2.floodFill(src, ff, (int(sd[0]) + pad, int(sd[1]) + pad), 0, (tl,) * 3, (tl,) * 3,
                                      4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
                        m |= ff[1:-1, 1:-1]
                    fl = m.copy()
                    m &= zone
                    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
                    core = m.copy()
                    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
                    m[:] = 0; cv2.drawContours(m, [c for c in cs if cv2.contourArea(c) > 30], -1, 1, -1)
                    g = grow if grow is not None else max(5, int(round(self.height * 0.009)))
                    if g:
                        ke = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * g + 1, 2 * g + 1))
                        m = cv2.dilate(m, ke); core = cv2.dilate(core, ke); fl = cv2.dilate(fl, ke)
                    m &= zone
                    return m & opaque, core & m & opaque, fl & opaque        # (fl: all of that colour, also beyond the zone)
                return zone & opaque, zone & opaque, opaque
            m, p.m_own, p.m_flood = sub(p.poly, p.seeds, p.tol, p.grow)
            for ex in (p.plus or []):
                m2, o2, f2 = sub(ex['poly'], ex.get('seeds'), ex.get('tol', p.tol), ex.get('grow', p.grow))
                m = m | m2; p.m_own = p.m_own | o2; p.m_flood = p.m_flood | f2
            return m
        def rootof(q):
            while q.parent: q = self.parts[q.parent]
            return q
        for p in self.pieces: p.m_t = tight(p)
        for p in self.pieces:
            m = p.m_t
            mf = cv2.GaussianBlur(m.astype(np.float32), (0, 0), p.feather)
            if p.jr:
                d = np.zeros(a.shape, np.float32)
                cv2.circle(d, (int(round(p.pivot[0] + pad)), int(round(p.pivot[1] + pad))), int(p.jr), 1.0, -1, cv2.LINE_AA)
                mf = np.maximum(mf, cv2.GaussianBlur(d, (0, 0), max(1.5, p.jr * 0.12)) * opaque)
            for (qx, qy, qr) in (p.caps or []):          # a round end at a joint further along the limb (elbow, knee)
                d = np.zeros(a.shape, np.float32)
                cv2.circle(d, (int(round((qx + pad) * 16)), int(round((qy + pad) * 16))), int(round(qr * 16)), 1.0, -1, cv2.LINE_AA, 4)
                mf = np.maximum(mf, d * p.m_flood)
            p.mask = mf
            ys, xs = np.nonzero(mf > 0.004)
            assert len(ys), 'piece %s of %s is empty - check poly / seeds' % (p.name, self.name)
            if p.tip is None:
                yy, xx = np.nonzero(mf > 0.5)
                d2 = (xx - pad - p.pivot[0]) ** 2 + (yy - pad - p.pivot[1]) ** 2
                far = d2 >= np.percentile(d2, 70)
                p.tip = (float(xx[far].mean() - pad), float(yy[far].mean() - pad))
            _signs(p)
            img = can.astype(np.float32)
            # a piece that sits BEHIND the body: whatever lies in front of it (another piece, a leg, the body) and got
            # caught inside its outline is painted over in the piece's own main colour
            col = None
            if p.z < 0:
                fg = m & (1 - p.m_own)
                for q in self.pieces:
                    if q is not p and q.z > p.z and rootof(q) is not rootof(p):      # (not the next part of the same limb)
                        fg |= cv2.dilate(q.m_t, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) & m
                own = p.m_own & (1 - fg)
                if own.any():
                    px = bgr[own > 0].astype(np.int32)
                    qz = px // 10; key = qz[:, 0] * 10000 + qz[:, 1] * 100 + qz[:, 2]
                    vals, cnt = np.unique(key, return_counts=True)
                    col = np.median(px[key == vals[cnt.argmax()]], axis=0).astype(np.float32)
                    if fg.any():
                        ff = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), 2.0)[..., None]
                        img[..., :3] = img[..., :3] * (1 - ff) + col[None, None] * ff
            al = img[..., 3] * mf
            if p.z < 0 and p.extend and col is not None:
                # a plain tab at the root of the piece, so it can swing without a gap opening at the body
                ext = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * p.extend + 1, 2 * p.extend + 1))) & opaque & (1 - m)
                near = np.zeros(a.shape, np.uint8)
                cv2.circle(near, (int(round(p.pivot[0] + pad)), int(round(p.pivot[1] + pad))), int(max(4.5 * p.extend, 0.11 * self.height)), 1, -1)
                ext &= near
                grown = cv2.GaussianBlur(np.maximum(m, ext).astype(np.float32), (0, 0), 1.5)
                img[..., :3] = np.where(ext[..., None] > 0, col[None, None], img[..., :3])
                al = np.maximum(al, 255.0 * grown * (ext > 0))
                ys, xs = np.nonzero(al > 1)
            if p.shade != 1.0: img[..., :3] *= p.shade
            pm = np.dstack([img[..., :3] * (al[..., None] / 255.0), al])
            if p.shapes:                                   # paper tabs underneath the art
                lay = self._draw(p.shapes, can, pad).astype(np.float32)
                pm = pm + lay * (1 - pm[..., 3:4] / 255.0)
            if p.over:
                lay = self._draw(p.over, can, pad).astype(np.float32)
                pm = lay + pm * (1 - lay[..., 3:4] / 255.0)
            if p.shapes or p.over: ys, xs = np.nonzero(pm[..., 3] > 1)
            x0 = max(0, (xs.min() - 6) // 8 * 8); y0 = max(0, (ys.min() - 6) // 8 * 8)
            x1 = min(self.cw, ((xs.max() + 7) // 8 + 1) * 8); y1 = min(self.ch, ((ys.max() + 7) // 8 + 1) * 8)
            if p.face:
                x0, y0, x1, y1 = 0, 0, self.cw, self.ch    # the face is worked on in canvas coordinates
                st_ = np.dstack([img[..., :3], al]); p.straight = np.clip(st_ + 0.5, 0, 255).astype(np.uint8)
            p.box = (x0, y0, x1, y1)
            p.mips = self._mips(np.clip(pm[y0:y1, x0:x1] + 0.5, 0, 255).astype(np.uint8))
            if p.z > 0 and p.under != 'clear': hole = np.maximum(hole, (mf > 0.02).astype(np.uint8))
            else:
                ca = cv2.GaussianBlur(cv2.dilate(m, np.ones((2 * p.cg + 1, 2 * p.cg + 1), np.uint8)).astype(np.float32), (0, 0), 1.2)
                if p.z > 0 and p.kb > 0:
                    # along the cut line (where the piece joins the body, not its free edge) the body keeps running a
                    # few px under the piece, so no seam shows; thin leftovers of the limb's own outline do not count
                    E_ = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
                    rest = cv2.erode(opaque & (1 - cv2.dilate(m, np.ones((7, 7), np.uint8))), E_(4))
                    keep = cv2.dilate(rest, E_(int(p.kb))) & opaque
                    ca = ca * (1 - cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 1.0))
                cutaway = np.maximum(cutaway, ca)
            p.m8 = (mf > 0.02).astype(np.uint8)
        # ---- base: the picture with the front pieces lifted off (what was under them is painted in)
        base = can.copy()
        if hole.any():
            hm = cv2.dilate(hole, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) * 255
            base[..., :3] = cv2.inpaint(bgr, hm, 5, cv2.INPAINT_TELEA)
            ia = cv2.inpaint(a, hm, 5, cv2.INPAINT_TELEA)
            ia = np.where(hm > 0, np.clip((ia.astype(np.float32) - 96) * 4, 0, 255), ia).astype(np.uint8)
            base[..., 3] = ia
            k5 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
            for p in self.pieces:
                if p.z <= 0 or p.under == 'clear': continue
                ph = cv2.dilate(p.m8, k5)
                for col, poly in (p.under or []):
                    if isinstance(col, str): c3 = np.array(C(col), np.float32)
                    else: c3 = np.median(bgr[int(col[1]) + pad - 2:int(col[1]) + pad + 3, int(col[0]) + pad - 2:int(col[0]) + pad + 3].reshape(-1, 3), axis=0)
                    zone = ph.copy()
                    if poly is not None:
                        zz = np.zeros(a.shape, np.uint8); cv2.fillPoly(zz, [(np.array(poly, np.float64) + pad).astype(np.int32)], 1); zone &= zz
                    zf = cv2.GaussianBlur(zone.astype(np.float32), (0, 0), 2.5)[..., None] * ph[..., None]
                    base[..., :3] = (base[..., :3] * (1 - zf) + c3[None, None] * zf).astype(np.uint8)
                if p.jb:
                    d = np.zeros(a.shape, np.float32)
                    cv2.circle(d, (int(round(p.pivot[0] + pad)), int(round(p.pivot[1] + pad))), int(p.jb), 1.0, -1, cv2.LINE_AA)
                    d = cv2.GaussianBlur(d, (0, 0), 1.5) * ph
                    base[..., 3] = np.maximum(base[..., 3], (d * 255).astype(np.uint8))
        if cutaway.any():
            base[..., 3] = (base[..., 3].astype(np.float32) * (1 - cutaway)).astype(np.uint8)
        for p in self.pieces:
            if p.z > 0 and p.under == 'clear' and p.jb:
                d = np.zeros(a.shape, np.float32)
                cv2.circle(d, (int(round(p.pivot[0] + pad)), int(round(p.pivot[1] + pad))), int(p.jb), 1.0, -1, cv2.LINE_AA)
                d = cv2.GaussianBlur(d, (0, 0), 1.5)
                base[..., 3] = np.maximum(base[..., 3], (d * a).astype(np.uint8))
        if self.pieces:
            # crumbs left behind where a limb was lifted off
            n, lab, st, _ = cv2.connectedComponentsWithStats((base[..., 3] > 40).astype(np.uint8), 8)
            if n > 2:
                big = st[1:, cv2.CC_STAT_AREA].max()
                for i in range(1, n):
                    if st[i, cv2.CC_STAT_AREA] < big * 0.02: base[..., 3][lab == i] = 0
        for shapes, mode in self.patches:
            lay = self._draw(shapes, can, pad).astype(np.float32)
            b = base.astype(np.float32); bp = b[..., :3] * (b[..., 3:4] / 255.0)
            if mode == 'over':
                rgb = lay[..., :3] + bp * (1 - lay[..., 3:4] / 255.0); al_ = lay[..., 3:4] + b[..., 3:4] * (1 - lay[..., 3:4] / 255.0)
            else:
                rgb = bp + lay[..., :3] * (1 - b[..., 3:4] / 255.0); al_ = b[..., 3:4] + lay[..., 3:4] * (1 - b[..., 3:4] / 255.0)
            base = np.clip(np.dstack([rgb / np.maximum(al_ / 255.0, 1e-3), al_]) + 0.5, 0, 255).astype(np.uint8)
        self.pieces = allp
        for p in self.pieces:
            if p.kind == 'drawn':
                lay = self._draw(p.shapes, can, pad)
                ys, xs = np.nonzero(lay[..., 3] > 1)
                assert len(ys), 'drawn piece %s of %s is empty' % (p.name, self.name)
                x0 = max(0, (xs.min() - 6) // 8 * 8); y0 = max(0, (ys.min() - 6) // 8 * 8)
                x1 = min(self.cw, ((xs.max() + 7) // 8 + 1) * 8); y1 = min(self.ch, ((ys.max() + 7) // 8 + 1) * 8)
                p.box = (x0, y0, x1, y1); p.mips = self._mips(np.ascontiguousarray(lay[y0:y1, x0:x1])); _signs(p)
            elif p.kind == 'clone':
                s_ = self.parts[p.src]; dx, dy = p.off
                p.box = (s_.box[0] + dx, s_.box[1] + dy, s_.box[2] + dx, s_.box[3] + dy)
                if p.shade != 1.0:
                    p.mips = [np.dstack([np.clip(m_[..., :3].astype(np.float32) * p.shade, 0, 255).astype(np.uint8), m_[..., 3]]) for m_ in s_.mips]
                else: p.mips = s_.mips
                if p.tip is None: p.tip = (s_.tip[0] + dx, s_.tip[1] + dy)
                _signs(p)
        ba = base[..., 3]
        pm = base.copy(); pm[..., :3] = (base[..., :3].astype(np.float32) * (ba[..., None] / 255.0) + 0.5).astype(np.uint8)
        self.base = self._mips(pm)
        self.pieces.sort(key=lambda p: p.z)
        # ---- soft zones
        wh, ww = int(math.ceil(self.ch * WS)), int(math.ceil(self.cw * WS))
        ys, xs = np.mgrid[0:wh, 0:ww].astype(np.float32)
        cx = (xs + 0.5) / WS - pad; cy = (ys + 0.5) / WS - pad      # picture coords of weight texels
        asm = cv2.resize(a, (ww, wh), interpolation=cv2.INTER_AREA)
        for p in self.order:
            if p.is_piece: continue
            m = np.zeros((wh, ww), np.uint8)
            q = ((np.array(p.poly, np.float64) + pad) * WS * 16).astype(np.int32)
            cv2.fillPoly(m, [q], 255, lineType=cv2.LINE_AA, shift=4)
            w = m.astype(np.float32) / 255.0
            if p.feather > 0.5: w = cv2.GaussianBlur(w, (0, 0), p.feather * WS)
            if p.ramp:
                (x0, y0), (x1, y1) = p.ramp
                L2 = (x1 - x0) ** 2 + (y1 - y0) ** 2
                w = w * _sm(((cx - x0) * (x1 - x0) + (cy - y0) * (y1 - y0)) / L2)
            p.w = np.ascontiguousarray(w)
            if p.tip is None:
                vis = (asm > 60) & (w > 0.6)
                p.tip = (float(cx[vis].mean()), float(cy[vis].mean())) if vis.any() else p.pivot
            _signs(p)
        def dep(n):
            q = self.parts[n]
            return 0 if q.parent is None else 1 + dep(q.parent)
        soft = [p for p in self.order if not p.is_piece]
        self.leaf_first = sorted(soft, key=lambda p: -dep(p.name))
        # ---- eyes
        for i, e in enumerate(self.eyes):
            P = spline(e['poly'], 5); e['P'] = P
            c = P.mean(axis=0); e['c'] = c
            an = math.radians(e['angle']); ca, sa = math.cos(an), math.sin(an)
            G = spline(e['full'], 5) if e['full'] is not None else P       # the shape the lids follow
            U = (G[:, 0] - c[0]) * ca + (G[:, 1] - c[1]) * sa; V = -(G[:, 0] - c[0]) * sa + (G[:, 1] - c[1]) * ca
            e['rx'] = float((U.max() - U.min()) / 2); e['ry'] = float((V.max() - V.min()) / 2)
            e['uc'] = float((U.max() + U.min()) / 2); e['vc'] = float((V.max() + V.min()) / 2)
            # upper and lower outline as functions of u (eye coords about the middle of the opening)
            Pu = U - e['uc']; Pv = V - e['vc']; n_ = len(Pu)
            us_ = np.linspace(-e['rx'], e['rx'], 41); tp_ = []; bt_ = []
            for u_ in us_ * 0.998:
                vs_ = [Pv[j] + (u_ - Pu[j]) / (Pu[(j + 1) % n_] - Pu[j]) * (Pv[(j + 1) % n_] - Pv[j]) for j in range(n_)
                       if (Pu[j] - u_) * (Pu[(j + 1) % n_] - u_) <= 0 and Pu[j] != Pu[(j + 1) % n_]]
                tp_.append(min(vs_) if vs_ else 0.0); bt_.append(max(vs_) if vs_ else 0.0)
            e['us'] = us_; e['top'] = np.array(tp_); e['bot'] = np.array(bt_)
            if e['cover'] is None: e['cover'] = 0.32 * e['ry'] if self.kind == 'pony' else 0.0
            if e['inner'] is None:
                if len(self.eyes) == 2:
                    o = np.array(self.eyes[1 - i]['poly']).mean(axis=0)
                    e['inner'] = 1 if o[0] > c[0] else -1
                else: e['inner'] = self.faces
            sk = e['skin']
            if isinstance(sk, str): e['skinc'] = np.array(C(sk), np.float32)
            else:
                if sk is None: sk = (c[0], c[1] - e['ry'] * 1.6)
                x, y = int(sk[0]) + pad, int(sk[1]) + pad
                e['skinc'] = np.median(can[y - 2:y + 3, x - 2:x + 3, :3].reshape(-1, 3), axis=0).astype(np.float32)
            if e['line'] is None:
                x0, x1 = int(c[0] - e['rx'] * 1.3) + pad, int(c[0] + e['rx'] * 1.3) + pad
                y0, y1 = int(c[1] - e['ry'] * 1.3) + pad, int(c[1] + e['ry'] * 1.3) + pad
                px = can[y0:y1, x0:x1].reshape(-1, 4); px = px[px[:, 3] > 200][:, :3].astype(np.float32)
                lum = px.sum(axis=1)
                e['linec'] = np.median(px[lum <= np.percentile(lum, 4)], axis=0)
            else: e['linec'] = np.array(C(e['line']), np.float32)
            if e['lw'] is None: e['lw'] = max(2.5, self.height * 0.0052)
            # the outline just outside the opening (above = lash line, below = lower rim): thickness and colour
            def rim(tab, sgn, reach):
                ths = []; cols = []
                for u_ in (-0.35 * e['rx'], 0.0, 0.35 * e['rx']):
                    v0_ = float(np.interp(u_, us_, tab)); run = 0; gap = 0
                    for k_ in range(int(reach * 2) + 6):
                        v_ = v0_ + sgn * k_ * 0.5
                        px_ = c[0] + (e['uc'] + u_) * ca - (e['vc'] + v_) * sa; py_ = c[1] + (e['uc'] + u_) * sa + (e['vc'] + v_) * ca
                        q_ = can[int(round(py_)) + pad, int(round(px_)) + pad]
                        ink = q_[3] > 128 and np.abs(q_[:3].astype(np.float32) - e['skinc']).max() > 45 and q_[:3].astype(np.float32).sum() < e['skinc'].sum() - 60
                        if ink: run += 1; cols.append(q_[:3].astype(np.float32))
                        elif run: break
                        else:
                            gap += 1
                            if gap > 10: break
                    if run: ths.append(run * 0.5)
                return (float(np.median(ths)) if ths else 0.0), (np.median(np.array(cols), axis=0) if cols else None)
            reach = e['cover'] if e['cover'] > 0 else e['lw'] * 2
            th_, _c = rim(e['top'], -1, reach)
            if e['lash'] is None: e['lash'] = clamp(th_ if th_ > 0 else e['lw'], e['lw'] * 0.8, max(e['lw'], e['cover'] * 0.85) if e['cover'] > 0 else e['lw'] * 2)
            th_, col_ = rim(e['bot'], 1, reach)
            if e['cover'] > 0:      # a pony's raised lower lid is drawn in the coat's outline colour, thin
                e['lashb'] = e['lw'] * 0.6; e['linecb'] = e['skinc'] * 0.74
            else: e['lashb'] = e['lw']; e['linecb'] = e['linec']
            # the white of the eye (what a small pupil leaves behind when it moves)
            mk_ = np.zeros(can.shape[:2], np.uint8); cv2.fillPoly(mk_, [np.round(P + pad).astype(np.int32)], 1)
            px_ = can[mk_ > 0][:, :3].astype(np.float32)
            e['white'] = np.median(px_[px_.sum(axis=1) >= np.percentile(px_.sum(axis=1), 60)], axis=0) if len(px_) else np.array([255.0, 255, 255])
        if self.mouth is not None: self._mouth_build(base if self.face_on is None else self.face_on.straight, pad)
        self._built = True
        return self

    def _col(self, c, can, pad):
        if isinstance(c, str): return tuple(float(v) for v in C(c)[:3])
        x, y = int(round(c[0])) + pad, int(round(c[1])) + pad
        v = np.median(can[y - 2:y + 3, x - 2:x + 3, :3].reshape(-1, 3).astype(np.float32), axis=0)
        if len(c) > 2: v = np.clip(v * c[2], 0, 255)
        return tuple(float(q) for q in v)

    def _draw(self, shapes, can, pad):
        """coloured-paper shapes -> premultiplied BGRA canvas"""
        lay = np.zeros(can.shape[:2] + (4,), np.uint8)
        lw0 = max(2.5, self.height * 0.0062)
        P = lambda pts: np.round((np.array(pts, np.float64) + pad) * 16).astype(np.int32)
        col = lambda c: self._col(c, can, pad) + (255.0,)
        def outline(q, fill, line, lw, closed=True):
            if fill is not None and closed: cv2.fillPoly(lay, [P(q)], col(fill), cv2.LINE_AA, 4)
            if line is not None: cv2.polylines(lay, [P(q)], closed, col(line), max(1, int(round(lw or lw0))), cv2.LINE_AA, 4)
        for sh in shapes:
            k = sh[0]; g = lambda i, d=None: sh[i] if len(sh) > i and sh[i] is not None else d
            if k == 'poly':
                q = spline(sh[1], 6) if g(5, True) else np.array(sh[1], np.float64)
                outline(q, sh[2], g(3), g(4))
            elif k == 'cap':
                (xa, ya), (xb, yb), ra, rb = sh[1], sh[2], float(sh[3]), float(sh[4])
                an = math.atan2(yb - ya, xb - xa); d = math.hypot(xb - xa, yb - ya)
                be = math.asin(max(-1.0, min(1.0, (ra - rb) / max(d, 1e-6))))          # tangent lines of the two circles
                q = []
                for i in range(17):
                    t = an + math.pi / 2 + be + (math.pi - 2 * be) * i / 16.0
                    q.append((xa + ra * math.cos(t), ya + ra * math.sin(t)))
                for i in range(17):
                    t = an - math.pi / 2 - be + (math.pi + 2 * be) * i / 16.0
                    q.append((xb + rb * math.cos(t), yb + rb * math.sin(t)))
                outline(np.array(q), sh[5], g(6), g(7))
            elif k == 'circ':
                (xa, ya), r = sh[1], float(sh[2])
                q = [(xa + r * math.cos(2 * math.pi * i / 40), ya + r * math.sin(2 * math.pi * i / 40)) for i in range(40)]
                outline(np.array(q), sh[3], g(4), g(5))
            elif k == 'line':
                q = np.array(sh[1], np.float64)
                if g(4, True) and len(q) > 2:
                    e_ = np.vstack([2 * q[0] - q[1], q, 2 * q[-1] - q[-2]]); o = []
                    for i in range(1, len(e_) - 2):
                        p0, p1, p2, p3 = e_[i - 1], e_[i], e_[i + 1], e_[i + 2]
                        for j in range(8):
                            t = j / 8.0
                            o.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
                    o.append(q[-1]); q = np.array(o)
                outline(q, None, sh[2], g(3), closed=False)
            else: raise ValueError('unknown shape ' + str(k))
        return lay

    def _mips(self, img):
        out = [np.ascontiguousarray(img)]
        for _ in range(3):
            m = out[-1]
            out.append(cv2.resize(m, (max(1, m.shape[1] // 2), max(1, m.shape[0] // 2)), interpolation=cv2.INTER_AREA))
        return out

    # ------------------------------------------------------------ warp
    @staticmethod
    def _entry(wspec, pivot, v):
        r, dx, dy, sx, sy = v
        a = math.radians(r)
        return (wspec, pivot, math.cos(a), math.sin(a), dx, dy, sx, sy, a)

    @staticmethod
    def _idle(v):
        r, dx, dy, sx, sy = v
        return abs(r) < 0.02 and abs(dx) < 0.05 and abs(dy) < 0.05 and abs(sx - 1) < 0.001 and abs(sy - 1) < 0.001

    def _active(self, T, piece=None):
        out = []
        for p in self.leaf_first:
            if p.piece != piece: continue
            v = T.get(p.name)
            if v is None or self._idle(v[:5]): continue
            out.append(self._entry(p, p.pivot, v[:5]))
        return out

    def _chain(self, p, T, base_act):
        """everything that moves piece p: its own soft zones, its own turn, then its parent pieces' turns (elbow, then
        shoulder ...), then the body it is pinned to.  A piece's value may carry a 6th number: stretch along its own
        length (joint -> tip); the parts pinned further down the limb are carried along without being stretched."""
        act = self._active(T, p.name)
        q = p; child = None
        while True:
            v = T.get(q.name)
            if v is not None:
                k = v[5] if len(v) > 5 else 1.0
                if abs(k - 1.0) > 1e-3:
                    ax = math.atan2(q.tip[1] - q.pivot[1], q.tip[0] - q.pivot[0]); c, s_ = math.cos(ax), math.sin(ax)
                    if child is None:
                        act.append((None, q.pivot, c, -s_, 0.0, 0.0, 1.0, 1.0, -ax))
                        act.append((None, q.pivot, c, s_, 0.0, 0.0, k, 1.0, ax))
                    else:
                        d = ((child.pivot[0] - q.pivot[0]) * c + (child.pivot[1] - q.pivot[1]) * s_) * (k - 1.0)
                        act.append((None, q.pivot, 1.0, 0.0, d * c, d * s_, 1.0, 1.0, 0.0))
                if not self._idle(v[:5]): act.append(self._entry(None, q.pivot, v[:5]))
            if q.parent is None: break
            child = q; q = self.parts[q.parent]
        if base_act:
            fx, fy, ang = self._forward(np.array([[q.pivot[0]]], np.float32), np.array([[q.pivot[1]]], np.float32), base_act)
            dx, dy, an = float(fx[0, 0]) - q.pivot[0], float(fy[0, 0]) - q.pivot[1], float(ang[0, 0])
            if abs(dx) + abs(dy) > 0.05 or abs(an) > 0.0005:
                act.append((None, q.pivot, math.cos(an), math.sin(an), dx, dy, 1.0, 1.0, an))
        return act

    def _w(self, p, x, y):
        if p is None: return 1.0
        return cv2.remap(p.w, np.asarray((x + self.ox) * WS - 0.5, np.float32), np.asarray((y + self.oy) * WS - 0.5, np.float32),
                         cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)

    def _forward(self, x, y, act):
        """picture coords -> posed coords (arrays).  Also the blended rotation (radians)."""
        px, py = x, y; ang = np.zeros_like(x)
        for (p, pv, c, s, dx, dy, sx, sy, a) in act:
            w = self._w(p, x, y)
            ux = (px - pv[0]) * sx; uy = (py - pv[1]) * sy
            tx = pv[0] + ux * c - uy * s + dx; ty = pv[1] + ux * s + uy * c + dy
            px = px + w * (tx - px); py = py + w * (ty - py); ang = ang + w * a
        return px, py, ang

    def _inverse(self, X, Y, act):
        """posed coords -> picture coords"""
        x, y = X.copy(), Y.copy()
        for (p, pv, c, s, dx, dy, sx, sy, a) in reversed(act):          # first guess: undo root-most first
            w = self._w(p, x, y)
            ux = x - dx - pv[0]; uy = y - dy - pv[1]
            ix = pv[0] + (ux * c + uy * s) / sx; iy = pv[1] + (-ux * s + uy * c) / sy
            x = x + w * (ix - x); y = y + w * (iy - y)
        if all(e[0] is None for e in act): return x, y                  # purely rigid: exact already
        for _ in range(4):
            fx, fy, ang = self._forward(x, y, act)
            ex = X - fx; ey = Y - fy
            c = np.cos(ang); s = np.sin(ang)
            x = x + (ex * c + ey * s) * 0.9; y = y + (-ex * s + ey * c) * 0.9
        return x, y

    def forward_pt(self, x, y, T, on=None):
        base_act = self._active(T)
        act = base_act if on is None else self._chain(self.parts[on], T, base_act)
        if not act: return x, y
        fx, fy, _ = self._forward(np.array([[float(x)]], np.float32), np.array([[float(y)]], np.float32), act)
        return float(fx[0, 0]), float(fy[0, 0])

    def anchor_pt(self, name, T):
        on, x, y = self.anch[name]
        fx, fy = self.forward_pt(x, y, T or {}, on)
        return fx + self.ox, fy + self.oy            # canvas coords, like Rig.anchor_pt

    # ------------------------------------------------------------ face
    def _roi(self, m, cx, cy, hw, hh, shape):
        x0 = max(0, int(math.floor((cx - hw + self.ox) * m))); x1 = min(shape[1], int(math.ceil((cx + hw + self.ox) * m)) + 1)
        y0 = max(0, int(math.floor((cy - hh + self.oy) * m))); y1 = min(shape[0], int(math.ceil((cy + hh + self.oy) * m)) + 1)
        return x0, y0, x1, y1

    def _grid(self, m, roi):
        x0, y0, x1, y1 = roi
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / m - self.ox
        ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / m - self.oy
        return np.meshgrid(xs, ys)

    def _sample(self, src, m, x, y):
        return cv2.remap(src, ((x + self.ox) * m - 0.5).astype(np.float32), ((y + self.oy) * m - 0.5).astype(np.float32),
                         cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

    def _mouth_build(self, base, pad):
        M = self.mouth
        cx, cy = M['c'][0] + pad, M['c'][1] + pad
        bgr = np.ascontiguousarray(base[..., :3]); al = base[..., 3]
        sh = al.shape
        def el(k):
            z = np.zeros(sh, np.uint8)
            cv2.ellipse(z, (int(round(cx)), int(round(cy))), (int(round(M['rx'] * k)), int(round(M['ry'] * k))), M['angle'], 0, 360, 1, -1)
            return z
        big = el(M['pad'])
        if isinstance(M['skin'], str): skin = np.array(C(M['skin']), np.float32)
        elif M['skin'] is not None:
            x, y = int(M['skin'][0]) + pad, int(M['skin'][1]) + pad
            skin = np.median(bgr[y - 2:y + 3, x - 2:x + 3].reshape(-1, 3), axis=0).astype(np.float32)
        else:
            ring = (el(M['pad'] + 0.45) & (1 - big)) & (al > 200)
            px = bgr[ring > 0].astype(np.int32)
            q = (px // 12); key = q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2]
            vals, cnt = np.unique(key, return_counts=True)
            skin = np.median(px[key == vals[cnt.argmax()]], axis=0).astype(np.float32)
        M['skinc'] = skin
        diff = np.abs(bgr.astype(np.float32) - skin[None, None]).max(axis=2)
        mm = ((diff > M['tol']) & (big > 0) & (al > 60)).astype(np.uint8)
        # the eyes are no part of the mouth, even where their outlines touch it
        ez = np.zeros(sh, np.uint8)
        for e_ in self.eyes:
            z_ = np.zeros(sh, np.uint8); cv2.fillPoly(z_, [np.round(e_['P'] + pad).astype(np.int32)], 1)
            r_e = int(round(e_['lash'] + 0.5))                 # the opening plus its outline
            ez |= cv2.dilate(z_, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r_e + 1, 2 * r_e + 1)))
        mm[ez > 0] = 0
        # nor is the outline round the edge of the face, where a smile often runs into it: that stretch is lifted
        # off the face with the mouth, inked back on the face afterwards, and left out of the mouth piece itself
        r_b = int(round(self.height * 0.008)) + 2
        band = cv2.dilate((al < 128).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r_b + 1, 2 * r_b + 1)))
        mm_raw = mm & (1 - band)
        mm = cv2.morphologyEx(mm, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
        n, lab, st, _ = cv2.connectedComponentsWithStats(mm, 8)
        core = el(0.55); keep = np.zeros(sh, np.uint8)
        for i in range(1, n):
            if (core[lab == i]).any(): keep[lab == i] = 1
        if not keep.any(): keep = el(1.0)
        cs, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(keep, cs, -1, 1, -1)
        g = max(2, int(round(self.height * 0.003)))
        keep0 = keep & (1 - band)
        if not keep0.any(): keep0 = keep.copy()
        keep = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * g + 1, 2 * g + 1))) & (1 - ez)
        # an open mouth is re-cut along its own outline each time it is stuck back on; a line mouth keeps a soft rim
        M['mask'] = self._mips(np.clip(cv2.GaussianBlur((keep0 if M['art'] == 'open' else keep).astype(np.float32), (0, 0), 1.3) * 255, 0, 255).astype(np.uint8))
        if M['art'] == 'open':
            # the piece itself carries no outline: the drawn one is painted out from the inside (it would smear when
            # the piece is stretched or bent) and a fresh one is inked round the piece every time it is stuck on
            E_ = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
            rim3 = cv2.erode(keep0, E_(2)) & (1 - cv2.erode(keep0, E_(4)))        # the middle of the drawn outline
            px = bgr[rim3 > 0].astype(np.float32)
            M['edgec'] = np.median(px, axis=0) if len(px) else skin
            rb = int(round(max(2.5, self.height * 0.0055) * 1.35)) + 1
            unk = cv2.dilate(keep0, E_(rb + 4)) & (1 - cv2.erode(keep0, E_(rb)))
            sp = base.copy(); sp[..., :3] = cv2.inpaint(bgr, unk * 255, rb, cv2.INPAINT_TELEA)
            sp[..., :3] = (sp[..., :3].astype(np.float32) * (al[..., None] / 255.0) + 0.5).astype(np.uint8)
            M['spr'] = self._mips(sp)
        # ink colour of the lips
        px = bgr[(keep > 0)].astype(np.float32); lum = px.sum(axis=1)
        M['linec'] = np.array(C(M['line']), np.float32) if M['line'] else np.median(px[lum <= np.percentile(lum, 12)], axis=0)
        if M['art'] == 'line' and not M['line']:
            px = bgr[(keep0 & mm_raw) > 0].astype(np.float32)
            if len(px) > 8:
                lum = px.sum(axis=1); M['linec'] = np.median(px[lum <= np.percentile(lum, 45)], axis=0)
        M['lw'] = max(2.5, self.height * 0.0055)
        # the face with the mouth lifted off
        hm = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * g + 3, 2 * g + 3)))
        ex = np.zeros(sh, np.uint8)
        for (ex_, ey_, er_) in M['erase']: cv2.circle(ex, (int(round(ex_ + pad)), int(round(ey_ + pad))), int(er_), 1, -1)
        hm = hm & (1 - ez)
        hm0 = hm.copy(); hm = hm | ex
        opq = bgr.copy(); opq[al < 128] = np.clip(skin, 0, 255).astype(np.uint8)       # never paint in from beyond the paper
        fill = cv2.inpaint(opq, hm * 255, 4, cv2.INPAINT_TELEA).astype(np.float32)
        inner = cv2.GaussianBlur(cv2.erode(hm0, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * g + 5, 2 * g + 5))).astype(np.float32), (0, 0), g * 1.5)[..., None]
        fill = fill * (1 - inner) + skin[None, None] * inner
        # ink the face's edge outline back where the mouth ran into it
        dist = cv2.distanceTransform((al >= 128).astype(np.uint8), cv2.DIST_L2, 3)
        rr_ = int(max(M['rx'], M['ry']) * 0.8) + 4
        near = cv2.dilate(hm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * rr_ + 1, 2 * rr_ + 1))) & (1 - hm)
        cand = (dist > 0.5) & (dist < r_b) & (near > 0) & (diff > M['tol'])
        if cand.sum() > 20 and ((hm > 0) & (dist > 0.5) & (dist < r_b)).any():
            t_o = float(np.percentile(dist[cand], 85)); col_o = np.median(bgr[cand].astype(np.float32), axis=0)
            wo = np.clip(t_o + 0.5 - dist, 0, 1)[..., None] * (hm > 0)[..., None]
            fill = fill * (1 - wo) + col_o[None, None] * wo
        w = cv2.GaussianBlur(hm.astype(np.float32), (0, 0), 1.0)[..., None]
        pl = base.copy()
        pl[..., :3] = np.clip(bgr * (1 - w) + fill * w + 0.5, 0, 255).astype(np.uint8)
        pl[..., :3] = (pl[..., :3].astype(np.float32) * (al[..., None] / 255.0) + 0.5).astype(np.uint8)
        M['plate'] = self._mips(pl)
        ys, xs = np.nonzero(keep)
        an = math.radians(M['angle']); ca, sa = math.cos(an), math.sin(an)
        U = (xs - cx) * ca + (ys - cy) * sa; V = -(xs - cx) * sa + (ys - cy) * ca
        M['u0'], M['u1'], M['v0'], M['v1'] = float(U.min()), float(U.max()), float(V.min()), float(V.max())
        # the mouth's centre line (half-way between its top and bottom edge, column by column).  A frown is made by
        # bending the mouth so this line is mirrored - the shape turns from a smile into an arch while everything
        # inside keeps its place: upper teeth stay along the top edge, the tongue stays at the bottom.
        nb = 40
        edges = np.linspace(M['u0'], M['u1'], nb + 1)
        bi = np.clip(np.digitize(U, edges) - 1, 0, nb - 1)
        mid = np.full(nb, np.nan, np.float32)
        for i in range(nb):
            vv = V[bi == i]
            if len(vv): mid[i] = (vv.min() + vv.max()) / 2
        ok = ~np.isnan(mid)
        mid = np.interp(np.arange(nb), np.flatnonzero(ok), mid[ok]).astype(np.float32)
        mid = np.convolve(np.pad(mid, 3, mode='edge'), np.ones(7, np.float32) / 7, mode='valid')
        M['mid_u'] = ((edges[:-1] + edges[1:]) / 2).astype(np.float32); M['mid_v'] = mid.astype(np.float32)
        if M['art'] == 'line':
            # a line mouth is re-inked each time rather than stretched: its centre line and the weight of its stroke
            ys0, xs0 = np.nonzero(keep0 & mm_raw)
            U0 = (xs0 - cx) * ca + (ys0 - cy) * sa; V0 = -(xs0 - cx) * sa + (ys0 - cy) * ca
            b0 = np.clip(np.digitize(U0, edges) - 1, 0, nb - 1)
            cen = np.full(nb, np.nan, np.float32); wt = np.zeros(nb, np.float32)
            bw = (edges[1] - edges[0])
            for i in range(nb):
                vv = V0[b0 == i]
                if len(vv) >= 2:
                    lo_, hi_ = np.percentile(vv, 10), np.percentile(vv, 90)
                    core_ = vv[(vv >= lo_) & (vv <= hi_)]
                    cen[i] = np.median(vv); wt[i] = min(len(vv) / bw, (hi_ - lo_) * 1.25 + 1.0) * 0.82      # less the soft fringe
            ok = ~np.isnan(cen)
            if ok.sum() >= 4:
                cen = np.interp(np.arange(nb), np.flatnonzero(ok), cen[ok]).astype(np.float32)
                cen = np.convolve(np.pad(cen, 3, mode='edge'), np.ones(7, np.float32) / 7, mode='valid')
                slope = np.gradient(cen) / bw
                wt = wt * np.cos(np.arctan(slope))                      # across the stroke, not down the column
                body = np.median(wt[ok & (wt > 0)]) if (ok & (wt > 0)).any() else M['lw']
                wt = np.clip(np.convolve(np.pad(wt, 4, mode='edge'), np.ones(9, np.float32) / 9, mode='valid'), body * 0.55, body * 1.25)
                i0, i1 = np.flatnonzero(ok)[0], np.flatnonzero(ok)[-1]
                M['ln'] = (M['mid_u'][i0:i1 + 1].copy(), cen[i0:i1 + 1].astype(np.float32), np.maximum(wt[i0:i1 + 1], 1.2), float(body))
            else: M['ln'] = None

    def _mouth_op(self, out, src, m, L, f, g, flip):
        M = self.mouth
        cx, cy = M['c']; rx, ry = M['rx'], M['ry']
        f = min(max(f, M['mmin']), M['mmax'] + (M['mmaxf'] - M['mmax']) * clamp(flip))
        R = 1.5 * max(rx * max(1.0, g), ry * max(1.0, f)) + 6
        roi = self._roi(m, cx, cy, R, R, src.shape)
        x0, y0, x1, y1 = roi
        if x1 <= x0 or y1 <= y0: return
        plate = M['plate'][L][y0:y1, x0:x1].astype(np.float32)
        X, Y = self._grid(m, roi)
        an = math.radians(M['angle']); ca, sa = math.cos(an), math.sin(an)
        u = (X - cx) * ca + (Y - cy) * sa; v = -(X - cx) * sa + (Y - cy) * ca
        uc = (M['u0'] + M['u1']) / 2; vt, vb = M['v0'], M['v1']
        hv = (vt + vb) / 2 + M['hinge'] * (vb - vt) / 2          # the line that stays put
        if M['art'] == 'line' and M.get('ln') is not None:
            lu0, lv0, lt0, body = M['ln']
            res = plate
            mm_ = lv0 * (1 - 2 * flip) + flip * (vt + vb)
            lu = uc + (lu0 - uc) * g; lv = hv + (mm_ - hv) * f
            if len(lu) >= 9:
                k5 = np.ones(5) / 5.0
                lv = np.convolve(np.pad(lv, 2, mode='edge'), k5, mode='valid')
            du = np.gradient(lu); dv = np.gradient(lv); nn = np.sqrt(du * du + dv * dv) + 1e-6
            nx, ny = -dv / nn, du / nn
            hw = lt0 * 0.5
            pu = np.concatenate([lu + nx * hw, (lu - nx * hw)[::-1]]); pv = np.concatenate([lv + ny * hw, (lv - ny * hw)[::-1]])
            px = (cx + pu * ca - pv * sa + self.ox) * m - x0 - 0.5; py = (cy + pu * sa + pv * ca + self.oy) * m - y0 - 0.5
            lay = np.zeros(res.shape[:2], np.uint8)
            cv2.fillPoly(lay, [np.round(np.stack([px, py], axis=1) * 16).astype(np.int32)], 255, lineType=cv2.LINE_AA, shift=4)
            for j in (0, -1):
                ex_ = (cx + lu[j] * ca - lv[j] * sa + self.ox) * m - x0 - 0.5; ey_ = (cy + lu[j] * sa + lv[j] * ca + self.oy) * m - y0 - 0.5
                cv2.circle(lay, (int(round(ex_ * 16)), int(round(ey_ * 16))), max(1, int(round(hw[j] * m * 16))), 255, -1, cv2.LINE_AA, 4)
            la = (lay.astype(np.float32) / 255.0 * (plate[..., 3] / 255.0))[..., None]
            ink = np.append(M['linec'], 255.0)[None, None]
            res = res * (1 - la) + ink * la
        elif M['art'] == 'open' and f <= 0.3:
            # shut: a drawn lip line
            res = plate
            w2 = (M['u1'] - M['u0']) / 2 * g * 0.86
            sg = M['sag'] * rx * (1 - 2 * flip) * (1 if M['mood'] != 'frown' else -1)
            if M['mood'] == 'flat': sg = 0.0
            vv = hv + (vb - vt) * 0.16
            ts = np.linspace(-1, 1, 25)
            lu = uc + ts * w2; lv = vv + sg * (1 - ts ** 2) - sg * 0.45
            px = (cx + lu * ca - lv * sa + self.ox) * m - x0; py = (cy + lu * sa + lv * ca + self.oy) * m - y0
            pts = np.round(np.stack([px, py], axis=1) * 16).astype(np.int32)
            lay = np.zeros(res.shape[:2], np.uint8)
            cv2.polylines(lay, [pts], False, 255, max(1, int(round(M['lw'] * m))), cv2.LINE_AA, shift=4)
            la = (lay.astype(np.float32) / 255.0 * (plate[..., 3] / 255.0))[..., None]
            ink = np.append(M['linec'], 255.0)[None, None]
            res = res * (1 - la) + ink * la
        else:
            us = uc + (u - uc) / max(g, 0.05); vs = hv + (v - hv) / max(f, 0.05)
            if flip > 0.01:
                # bend, do not mirror: each column slides so the centre line is mirrored about the mouth's middle
                mid = np.interp(us, M['mid_u'], M['mid_v']).astype(np.float32)
                vs = vs - flip * ((vt + vb) - 2 * mid)
            sx_ = cx + us * ca - vs * sa; sy_ = cy + us * sa + vs * ca
            spr = self._sample(M['spr'][L] if M['art'] == 'open' else src, m, sx_, sy_).astype(np.float32)
            a_ = self._sample(M['mask'][L], m, sx_, sy_).astype(np.float32) / 255.0
            if M['art'] == 'open':
                # cut crisp, then ink a fresh outline of even weight all round: stretching or bending the piece
                # would otherwise leave the drawn outline fat in one place and thin in another
                aa = np.clip((a_ - 0.5) * 3.2 + 0.5, 0, 1) * (plate[..., 3] / 255.0)       # never past the face's own edge
                d = cv2.distanceTransform((a_ > 0.5).astype(np.uint8), cv2.DIST_L2, 3)
                ink = np.clip(M['lw'] * 1.05 * m + 0.5 - d, 0, 1) * aa
                lc = np.append(M['edgec'], 255.0)[None, None]
                res = plate * (1 - aa[..., None]) + spr * aa[..., None]
                res = res * (1 - ink[..., None]) + lc * (plate[..., 3:4] / 255.0) * ink[..., None]
            else:
                res = plate * (1 - a_[..., None]) + spr * a_[..., None]
        out[y0:y1, x0:x1] = np.clip(res + 0.5, 0, 255).astype(np.uint8)

    def _eye_op(self, out, src, m, e, st):
        """paper eyelids + pupil + blink for one eye (st = dict of the eye state)"""
        lid = clamp(st.get('lid', 0.0)); low = clamp(st.get('low', 0.0), 0, 0.8) * e['lowk']; tilt = st.get('tilt', 0.0)
        blink = clamp(st.get('blink', 0.0)); look = st.get('look'); pup = st.get('pup', 1.0); happy = st.get('happy', False)
        es = st.get('es', 1.0)
        cx, cy = e['c']; rx, ry = e['rx'], e['ry']
        lash = e['cover'] > 0
        Rr = 1.6 * max(rx, ry) + e['cover']
        roi = self._roi(m, cx, cy, Rr, Rr, src.shape)
        x0, y0, x1, y1 = roi
        if x1 <= x0 or y1 <= y0: return
        w, h = x1 - x0, y1 - y0
        patch = out[y0:y1, x0:x1].copy()
        S = 4
        def P2(pts):   # picture coords -> roi px (fixed point)
            q = (np.asarray(pts, np.float64) + (self.ox, self.oy)) * m - (x0, y0) - 0.5
            return (q * (1 << S)).astype(np.int32)
        Me = np.zeros((h, w), np.uint8); cv2.fillPoly(Me, [P2(e['P'])], 255, lineType=cv2.LINE_AA, shift=S)
        Mef = Me.astype(np.float32) / 255.0
        an = math.radians(e['angle']); ca, sa = math.cos(an), math.sin(an)
        closed = max(blink, 1.0 if lid >= 0.97 else 0.0)
        # ---- lid edges in eye coords (u along the eye, v down, from the middle of the opening).  A lid is hinged at
        # the corners of the eye and follows the eye's own outline on its way down, like a real one; a strong brow
        # tilt (anger, worry) straightens it into a slanted cut.
        ut = e['us']
        tu = math.tan(math.radians(clamp(e['inner'] * tilt, -42, 42))) * min(1.0, lid / 0.18)
        tl = math.tan(math.radians(clamp(-e['inner'] * tilt * 0.3, -42, 42))) * min(1.0, low / 0.18)
        keep = (1.0 if lash else 0.3) * (1 - 0.8 * clamp((abs(tilt) - 5) / 17.0))
        top0 = float(np.interp(0.0, ut, e['top']))
        A0 = top0 + lid * (0.46 * ry - top0)
        def edge_up(u_):
            u_ = np.asarray(u_, np.float64); uh = np.clip(u_ / rx, -1, 1)
            tp = np.interp(u_, ut, e['top'])
            A = tp + lid * ((0.10 + 0.36 * (1 - uh * uh)) * ry - tp)
            return A0 + (A - A0) * keep + tu * u_
        def edge_low(u_):
            u_ = np.asarray(u_, np.float64); uh = np.clip(u_ / rx, -1, 1)
            bt = np.interp(u_, ut, e['bot'])
            return bt + low * ((0.30 - 0.70 * (1 - uh * uh)) * ry - bt) + tl * u_
        def E2P(u_, v_):
            u_ = np.asarray(u_, np.float64) + e['uc']; v_ = np.asarray(v_, np.float64) + e['vc']
            return np.stack([cx + u_ * ca - v_ * sa, cy + u_ * sa + v_ * ca], axis=-1)
        # ---- pupil: a paper dot that travels whole (never squashed); only the white around it gives way
        pu = e['pupil']
        lx = ly = 0.0
        if pu is not None and look is not None:
            amt = self.meta.get('look', pu[2] * 0.9)
            lx, ly = look[0] * amt * self.faces, look[1] * amt
        small = pu is not None and pu[2] < 0.45 * min(rx, ry)
        if small and closed < 0.5 and (lid > 0.02 or low > 0.02):
            # a lid never chops a small pupil in half: the pupil slides until most of it shows
            dxp, dyp = pu[0] + lx - cx, pu[1] + ly - cy
            up_ = dxp * ca + dyp * sa - e['uc']; vp_ = -dxp * sa + dyp * ca - e['vc']
            r_ = pu[2]
            lo = float(edge_up(up_)) + 0.4 * r_ if lid > 0.02 else -1e9
            hi = float(edge_low(up_)) - 0.4 * r_ if low > 0.02 else 1e9
            hi = min(hi, max(float(np.interp(up_, ut, e['bot'])) - 1.15 * r_, vp_))
            tgt = (lo + hi) / 2 if lo > hi else clamp(vp_, lo, hi)
            dv = tgt - vp_
            lx += -sa * dv; ly += ca * dv
        if pu is not None and closed < 0.5 and (abs(lx) + abs(ly) > 0.02 or abs(pup - 1) > 0.02):
            X, Y = self._grid(m, roi)
            r_in = pu[2] * 1.18
            pr = max(e['pr'] or pu[2] * 2.3, r_in + (2.0 if small else 3.0) * math.hypot(lx, ly))
            ddx = X - (pu[0] + lx); ddy = Y - (pu[1] + ly)               # from where the pupil now sits
            z = np.clip((np.sqrt(ddx * ddx + ddy * ddy) - r_in) / (pr - r_in), 0, 1)
            bmp = 1 - z * z * (3 - 2 * z)
            if not small:
                # a big iris is pinned where it meets the rim of the eye: it stretches rather than tears
                dist = cv2.distanceTransform((Me > 127).astype(np.uint8), cv2.DIST_L2, 3) / m
                z = np.clip(dist / (3.0 * math.hypot(lx, ly) + 2.0), 0, 1)
                bmp = bmp * (z * z * (3 - 2 * z))
            sxx = X - lx * bmp; syy = Y - ly * bmp
            if abs(pup - 1) > 0.02:
                ddx = sxx - pu[0]; ddy = syy - pu[1]
                rr = np.sqrt(ddx * ddx + ddy * ddy) + 1e-4
                r2 = _sym(rr, pu[2] * 1.12, np.full_like(rr, pup), pr)
                sxx = pu[0] + ddx * r2 / rr; syy = pu[1] + ddy * r2 / rr
            moved = self._sample(src, m, sxx, syy)
            # only paper from inside the opening may slide: nothing of the outline is dragged in
            ins = cv2.remap(Me, ((sxx + self.ox) * m - 0.5 - x0).astype(np.float32), ((syy + self.oy) * m - 0.5 - y0).astype(np.float32),
                            cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0).astype(np.float32) / 255.0
            moved = moved.astype(np.float32)
            if small:       # what the dot uncovers at the rim is the white of the eye
                wh = np.concatenate([e['white'], [255.0]])[None, None] * (moved[..., 3:4] / 255.0)
                moved = moved * ins[..., None] + wh * (1 - ins[..., None])
            k = Mef[..., None]
            patch = (patch.astype(np.float32) * (1 - k) + moved * k + 0.5).astype(np.uint8)
        # ---- lids (paper pieces in the skin colour)
        fill = np.zeros((h, w), np.float32); line = np.zeros((h, w), np.float32); lineb = np.zeros((h, w), np.float32)
        lwe = min(e['lw'], 0.10 * min(rx, ry) + 1.0)          # a small eye gets a finer lid line
        cv_ = int(round(e['cover'] * m))
        if cv_ > 0:
            big = cv2.dilate(Me, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * cv_ + 1, 2 * cv_ + 1)))
            D = cv2.GaussianBlur(big, (0, 0), max(0.8, 1.6 * m)).astype(np.float32) / 255.0
        def shape(us_, vs_, far, th):
            cur = E2P(us_, vs_)
            quad = np.concatenate([cur, E2P([us_[-1], us_[0]], [far, far])])
            mk = np.zeros((h, w), np.uint8); cv2.fillPoly(mk, [P2(quad)], 255, lineType=cv2.LINE_AA, shift=S)
            ln = np.zeros((h, w), np.uint8)
            cv2.polylines(ln, [P2(cur)], False, 255, max(1, int(round(th * m))), cv2.LINE_AA, S)
            return mk.astype(np.float32) / 255.0, ln.astype(np.float32) / 255.0
        if closed > 0.5:
            fill = D if cv_ > 0 else Mef.copy()
            # the lid line: sagging curve for a blink, an arch for happy-shut eyes
            us = np.linspace(-1.08, 1.08, 25); uq = np.clip(np.abs(us), 0, 1) ** 2
            vs = (0.30 - 0.70 * (1 - uq)) if happy else (0.10 + 0.36 * (1 - uq))
            ln = np.zeros((h, w), np.uint8)
            cv2.polylines(ln, [P2(E2P(us * rx, vs * ry))], False, 255, max(1, int(round((e['lash'] if lash else lwe * 1.2) * m))), cv2.LINE_AA, S)
            grown = cv2.dilate(Me, np.ones((3, 3), np.uint8)) if cv_ <= 0 else big
            line = ln.astype(np.float32) / 255.0 * (grown.astype(np.float32) / 255.0)
        elif lash:
            # lash eye: the lid hides the outline it leaves behind and carries the lash line down with it
            def runs(sel):
                out_ = []; i0 = None
                for i, v_ in enumerate(list(sel) + [False]):
                    if v_ and i0 is None: i0 = i
                    elif not v_ and i0 is not None:
                        if i - i0 >= 3: out_.append(slice(i0, i))
                        i0 = None
                return out_
            far = 6 * max(rx, ry)
            if lid > 0.02:
                th = e['lash']; us_ = np.linspace(-rx - th, rx + th, 81)
                eu = edge_up(us_); d = eu - np.interp(us_, ut, e['top'])
                wv = np.clip(d / (0.5 * th), 0, 1)             # 0 where the lid has not come down past the outline
                mk, _ = shape(us_, eu - th * 0.5 - (1 - wv) * e['cover'] * 2.5, -far, th)
                fill = np.maximum(fill, D * mk)
                for r_ in runs((np.abs(us_) <= rx + th * 0.35) & (d > 0.12 * th)):
                    _, ln = shape(us_[r_], eu[r_] - th * 0.5, -far, th)
                    line = np.maximum(line, D * ln)
            if low > 0.02:
                th = e['lashb']; us_ = np.linspace(-rx - th, rx + th, 81)
                el = edge_low(us_); d = np.interp(us_, ut, e['bot']) - el
                wv = np.clip(d / (0.5 * th), 0, 1)
                mk, _ = shape(us_, el + th * 0.5 + (1 - wv) * e['cover'] * 2.5, far, th)
                fill = np.maximum(fill, D * mk)
                for r_ in runs((np.abs(us_) <= rx * 0.94) & (d > 0.12 * th)):
                    _, ln = shape(us_[r_], el[r_] + th * 0.5, far, th)
                    lineb = np.maximum(lineb, D * ln)
        else:
            # ball eye: the outline stays, the lids are laid inside it
            us_ = np.linspace(-1.5 * rx, 1.5 * rx, 61)
            if lid > 0.02:
                mk, ln = shape(us_, edge_up(us_), -6 * max(rx, ry), lwe)
                fill = np.maximum(fill, Mef * mk); line = np.maximum(line, Mef * ln)
            if low > 0.02:
                mk, ln = shape(us_, edge_low(us_), 6 * max(rx, ry), lwe)
                fill = np.maximum(fill, Mef * mk); line = np.maximum(line, Mef * ln)
        if fill.max() > 0:
            pf = patch.astype(np.float32)
            a_ = pf[..., 3:4] / 255.0
            sk = np.concatenate([e['skinc'], [255.0]])[None, None] * a_
            pf = pf * (1 - fill[..., None]) + sk * fill[..., None]
            if lineb.max() > 0:
                lc = np.concatenate([e['linecb'], [255.0]])[None, None] * a_
                pf = pf * (1 - lineb[..., None]) + lc * lineb[..., None]
            lc = np.concatenate([e['linec'], [255.0]])[None, None] * a_
            pf = pf * (1 - line[..., None]) + lc * line[..., None]
            patch = np.clip(pf + 0.5, 0, 255).astype(np.uint8)
        out[y0:y1, x0:x1] = patch

    def _eye_wide(self, out, m, e, st):
        """widen / narrow the whole eye (surprise, suspicion); run once every eye has its lids and pupil"""
        es = st.get('es', 1.0)
        closed = max(clamp(st.get('blink', 0.0)), 1.0 if clamp(st.get('lid', 0.0)) >= 0.97 else 0.0)
        if abs(es - 1) > 0.01 and closed < 0.5:
            cx, cy = e['c']; rx, ry = e['rx'], e['ry']
            Rr = 1.6 * max(rx, ry) + e['cover']
            roi = self._roi(m, cx, cy, Rr, Rr, out.shape)
            x0, y0, x1, y1 = roi
            if x1 <= x0 or y1 <= y0: return
            an = math.radians(e['angle']); ca, sa = math.cos(an), math.sin(an)
            X, Y = self._grid(m, roi)
            u = (X - cx) * ca + (Y - cy) * sa - e['uc']; v = -(X - cx) * sa + (Y - cy) * ca - e['vc']
            ow = 1.16; r_x = rx * ow; r_y = ry * ow
            ey = 1 + (es - 1) * _fall(np.abs(u) / r_x, 0.9, 1.4)
            ex = 1 + (es - 1) * _fall(np.abs(v) / r_y, 0.9, 1.4)
            v2 = _sym(v, r_y, ey, 1.32 * r_y) + e['vc']
            u2 = _sym(u, r_x, ex, 1.32 * r_x) + e['uc']
            sx_ = cx + u2 * ca - v2 * sa; sy_ = cy + u2 * sa + v2 * ca
            tmp = out[y0:y1, x0:x1].copy()
            mx = ((sx_ + self.ox) * m - 0.5 - x0).astype(np.float32); my = ((sy_ + self.oy) * m - 0.5 - y0).astype(np.float32)
            out[y0:y1, x0:x1] = cv2.remap(tmp, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

    def _face(self, src, m, S, L=0):
        out = None
        M = self.mouth
        if M is not None and S.get('m_shape'):
            out = src.copy()
            FX.mouth_shape(self, out, m, L, S)
        elif M is not None:
            f = S.get('m_open', 1.0); g = S.get('m_wide', 1.0); fl = S.get('m_flip', 0.0)
            if not M['flip']: fl = 0.0
            if abs(f - 1) > 0.01 or abs(g - 1) > 0.01 or fl > 0.01:
                out = src.copy()
                self._mouth_op(out, src, m, L, f, g, fl)
        if self.eyes:
            keys = ('lid', 'low', 'tilt', 'blink', 'look', 'pup', 'happy', 'es')
            st = {k: S[k] for k in keys if k in S}
            on = (st.get('lid', 0) > 0.02 or st.get('low', 0) > 0.02 or st.get('blink', 0) > 0.02 or abs(st.get('pup', 1) - 1) > 0.02
                  or abs(st.get('es', 1) - 1) > 0.01 or (st.get('look') is not None and abs(st['look'][0]) + abs(st['look'][1]) > 0.02)
                  or any((k + str(i)) in S for k in keys for i in range(len(self.eyes))))
            if on:
                if out is None: out = src.copy()
                base = out.copy() if M is not None and out is not src else src
                sts = []
                for i, e in enumerate(self.eyes):
                    s2 = dict(st)
                    for k in keys:
                        if (k + str(i)) in S: s2[k] = S[k + str(i)]
                    sts.append(s2)
                    self._eye_op(out, base, m, e, s2)
                for e, s2 in zip(self.eyes, sts): self._eye_wide(out, m, e, s2)
            if FX.needs(S):
                if out is None: out = src.copy()
                FX.apply(self, out, m, S, L)
        return src if out is None else out

    # ------------------------------------------------------------ render
    def _map(self, act, k, m, x0, y0, w, h, ox, oy):
        """remap tables for an output window (x0,y0,w,h) in output px; source = mip scale m, origin (ox,oy) canvas px"""
        gw, gh = int(math.ceil((w - 1) / GRID)) + 2, int(math.ceil((h - 1) / GRID)) + 2
        X, Y = np.meshgrid((np.arange(gw, dtype=np.float32) * GRID + x0 + 0.5) / k - self.ox,
                           (np.arange(gh, dtype=np.float32) * GRID + y0 + 0.5) / k - self.oy)
        sx_, sy_ = self._inverse(X, Y, act) if act else (X, Y)
        mx = ((sx_ + self.ox - ox) * m - 0.5).astype(np.float32); my = ((sy_ + self.oy - oy) * m - 0.5).astype(np.float32)
        A = np.array([[GRID, 0, 0], [0, GRID, 0]], np.float64)
        mx = cv2.warpAffine(mx, A, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        my = cv2.warpAffine(my, A, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        return mx, my

    def shown(self, T):
        """the pieces on show in this pose, back to front: [(z, piece)]"""
        vis = T.get('@vis') or {}; var = T.get('@var') or {}; zo = T.get('@z') or {}
        out = []
        for i, p in enumerate(self.pieces):
            q = p; ok = not getattr(p, 'never', False)
            while q is not None and ok:
                if q.group is not None:
                    g = self.groups[q.group]; want = var.get(q.group, g.get(''))
                    if want not in g: want = g.get('')
                    ok = (q.variant == want)
                else: ok = bool(vis.get(q.name, not q.hide))
                q = self.parts[q.parent] if q.parent else None
            if ok: out.append((zo.get(p.name, p.z), i, p))
        out.sort(key=lambda l: (l[0], l[1]))
        return [(z, p) for z, i, p in out]

    def piece_rot(self, name, T):
        """how far a piece is turned in all (degrees): its own turn plus its parents'"""
        r = 0.0; p = self.parts[name]
        while p is not None:
            v = T.get(p.name)
            if v is not None: r += v[0]
            p = self.parts[p.parent] if getattr(p, 'is_piece', False) and p.parent else None
        return r

    def render(self, T, S, hpx, zov=None):
        """-> (premultiplied BGRA buffer of the whole padded canvas at k px per picture px, k, T)"""
        self.build()
        T = T or {}
        k = float(hpx) / float(self.height)
        L = 0
        while L < 3 and (0.5 ** (L + 1)) >= k * 0.8: L += 1
        m = 0.5 ** L
        src = self.base[L]
        if S and self.face_on is None: src = self._face(src, m, S, L)
        bw, bh = int(math.ceil(self.cw * k)), int(math.ceil(self.ch * k))
        base_act = self._active(T)
        if not base_act:
            buf = cv2.resize(src, (bw, bh), interpolation=cv2.INTER_AREA if k < m * 0.9 else cv2.INTER_LINEAR)
        else:
            mx, my = self._map(base_act, k, m, 0, 0, bw, bh, 0, 0)
            buf = cv2.remap(src, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
        lay = self.shown(T)
        # in front of the body: back to front, each over what is there; behind it: nearest first, each under
        for z, p in [l for l in lay if l[0] > 0] + [l for l in lay if l[0] <= 0][::-1]:
            act = self._chain(p, T, base_act)
            bx0, by0, bx1, by1 = p.box
            pim = p.mips[L]
            if p.face:
                if S: pim = self._face(pim, m, S, L)
                ys_, xs_ = np.nonzero(p.mips[3][..., 3]); f8 = 8.0
                bx0, by0, bx1, by1 = xs_.min() * f8 - 8, ys_.min() * f8 - 8, (xs_.max() + 1) * f8 + 8, (ys_.max() + 1) * f8 + 8
            # where does the piece land?
            cxs = np.array([[bx0, bx1, bx1, bx0, (bx0 + bx1) / 2]], np.float32) - self.ox
            cys = np.array([[by0, by0, by1, by1, (by0 + by1) / 2]], np.float32) - self.oy
            if act:
                fx, fy, _ = self._forward(cxs, cys, act)
                soft = any(e[0] is not None for e in act)
                mar = 0.12 * max(bx1 - bx0, by1 - by0) if soft else 2
            else: fx, fy, mar = cxs, cys, 0
            x0 = max(0, int(math.floor((fx.min() - mar + self.ox) * k))); x1 = min(bw, int(math.ceil((fx.max() + mar + self.ox) * k)) + 1)
            y0 = max(0, int(math.floor((fy.min() - mar + self.oy) * k))); y1 = min(bh, int(math.ceil((fy.max() + mar + self.oy) * k)) + 1)
            if x1 - x0 < 2 or y1 - y0 < 2: continue
            mx, my = self._map(act, k, m, x0, y0, x1 - x0, y1 - y0, p.box[0], p.box[1])
            pc = cv2.remap(pim, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
            roi = buf[y0:y1, x0:x1]
            if z > 0:
                ia = 255 - pc[..., 3]
                roi[...] = cv2.add(cv2.multiply(roi, cv2.merge([ia, ia, ia, ia]), scale=1 / 255.0), pc)
            else:
                ia = 255 - roi[..., 3]
                roi[...] = cv2.add(cv2.multiply(pc, cv2.merge([ia, ia, ia, ia]), scale=1 / 255.0), roi)
        return buf, k, T


# ---------------------------------------------------------------- registry
_IMG = {}


def seeds_like(name, poly, refs, step=18, tol=24):
    """seed points for a piece, found automatically: a grid of points inside poly whose colour is close to the colour
    at one of the reference points (handy for a tail or mane made of many strands of the same few colours)"""
    if name not in _IMG: _IMG[name] = cv2.imread(os.path.join(CUTDIR, name + '.png'), cv2.IMREAD_UNCHANGED)
    im = _IMG[name]; h, w = im.shape[:2]
    cols = [im[int(y), int(x), :3].astype(np.int32) for x, y in refs]
    q = np.array(poly, np.float32)
    out = []
    for y in range(step // 2, h, step):
        for x in range(step // 2, w, step):
            if im[y, x, 3] < 250 or cv2.pointPolygonTest(q, (float(x), float(y)), False) < 0: continue
            # the point and its neighbours must all be that colour (not an edge pixel)
            blk = im[max(0, y - 2):y + 3, max(0, x - 2):x + 3, :3].reshape(-1, 3).astype(np.int32)
            if any(np.abs(blk - c).max() <= tol for c in cols): out.append((x, y))
    return out


_CUTS = {}


def get_cut(name):
    if name not in _CUTS:
        import importlib
        m = importlib.import_module('cuts.' + name)
        _CUTS[name] = m.build().build()
    return _CUTS[name]


def has_cut(name):
    return os.path.exists(os.path.join(ROOT, 'cuts', name + '.py'))
