"""Shared art helpers for the pony rigs built on chars/ponybase.py (twilight, rainbow, rarity, fluttershy, cranky,
matilda): striped hair, feathered wings, curls, and the donkey kit (hooves, small eyes, long ears, head re-targeting).
Not a character - no build()."""
import math
from rig import *
from chars.ponybase import hx, hg, eye_white, eye_iris, eye_lid, eye_half, eye_closed


# ------------------------------------------------------------------ geometry
def lerp_pts(A, B, f):
    return [(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f) for a, b in zip(A, B)]


def sample(pts, n=28, t=1.0):
    """n+1 points spaced evenly (by arc length) along the smooth open spline through pts"""
    P = [(float(p[0]), float(p[1])) for p in pts]
    m = len(P)

    def tan(i):
        if len(pts[i]) > 2 and pts[i][2] == 'c': return (0.0, 0.0)
        a, b = P[max(i - 1, 0)], P[min(i + 1, m - 1)]
        return ((b[0] - a[0]) * t / 6.0, (b[1] - a[1]) * t / 6.0)

    dense = [P[0]]
    for i in range(m - 1):
        t0, t1 = tan(i), tan(i + 1)
        c0 = (P[i][0] + t0[0], P[i][1] + t0[1]); c1 = (P[i + 1][0] - t1[0], P[i + 1][1] - t1[1])
        for k in range(1, 13):
            u = k / 12.0; v = 1 - u
            dense.append(tuple(v * v * v * P[i][j] + 3 * v * v * u * c0[j] + 3 * v * u * u * c1[j] + u * u * u * P[i + 1][j]
                               for j in (0, 1)))
    L = [0.0]
    for a, b in zip(dense, dense[1:]): L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    out = []; j = 0
    for k in range(n + 1):
        s = L[-1] * k / n
        while j < len(L) - 2 and L[j + 1] < s: j += 1
        f = (s - L[j]) / ((L[j + 1] - L[j]) or 1.0)
        out.append((dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f, dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f))
    return out


def stripes(d, A, B, cols, line, sw=5, fr=None, n=28, seam=None, seam_w=3):
    """the closed shape `d` (path data) filled with colour stripes running between the guide polylines A (first colour
    side) and B (last colour side), plus one outline.  fr: optional stripe boundaries, 0..1 across A->B."""
    A2, B2 = sample(A, n), sample(B, n)
    k = len(cols)
    fr = fr or [i / float(k) for i in range(k + 1)]
    s = path(d, cols[-1])
    far = lerp_pts(A2, B2, 1.7)[::-1]
    for i, c in enumerate(cols):
        edge = lerp_pts(A2, B2, -0.7 if i == 0 else fr[i])
        s += poly(edge + far, c)
        if seam and i: s += poly(edge, None, seam, seam_w, closed=False)
    return clipped(d, s) + path(d, None, line, sw)


def ribbons(d, edges, far, cols, line, sw=5, seam=None, seam_w=3):
    """like stripes() but with explicit colour boundaries: cols[0] fills the shape, then for each boundary polyline
    edges[i] everything between it and the polyline `far` (beyond the last colour's side) is painted cols[i + 1]."""
    s = path(d, cols[0])
    F = sample(far, 20)[::-1]
    for e, c in zip(edges, cols[1:]):
        E = sample(e, 24)
        s += poly(E + F, c)
        if seam: s += poly(E, None, seam, seam_w, closed=False)
    return clipped(d, s) + path(d, None, line, sw)


def spiral(cx, cy, r0, r1, a0, turns, n=28):
    """points of a spiral from radius r0 (angle a0, degrees) winding `turns` turns (clockwise if > 0) to radius r1"""
    out = []
    for i in range(n + 1):
        f = i / float(n)
        a = math.radians(a0 + 360.0 * turns * f); r = r0 + (r1 - r0) * f
        out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out


def ringlet(cx, cy, r, fill, line, sw=5, a0=200, turns=1.4, hole=None):
    """the rolled-up end of a curl: disc + spiral line"""
    s = circ(cx, cy, r, fill, line, sw) + curve(spiral(cx, cy, r, r * 0.18, a0, turns), line, max(2.5, sw - 1.5))
    if hole: s += circ(cx, cy, r * 0.16, hole)
    return s


# ------------------------------------------------------------------ wings (BODY SPACE)
_WING = [(34, 6), (0, -84), (-58, -176), (-136, -252), (-232, -310), (-316, -330),          # leading edge
         (-352, -318), (-338, -290), (-262, -252, 'c'),                                        # long feather 1
         (-336, -262), (-372, -236), (-352, -206), (-250, -196, 'c'),                          # 2
         (-322, -190), (-352, -160), (-326, -134), (-224, -140, 'c'),                          # 3
         (-284, -116), (-304, -86), (-276, -66), (-184, -86, 'c'),                             # 4
         (-232, -52), (-244, -22), (-214, -8), (-134, -34, 'c'),                               # 5
         (-166, 6), (-160, 34), (-122, 40), (-50, 36)]                                         # 6 + root
_WING_IN = [[(-8, -40), (-70, -112), (-150, -164), (-230, -196)], [(-30, 0), (-96, -50), (-170, -84)],
            [(-262, -252), (-190, -214)], [(-250, -196), (-196, -174)], [(-224, -140), (-176, -128)]]


def wing_spread(x, y, fill, line, sw=6, rot=0.0, s=1.0):
    """a spread wing swept up and back (to the left), root at body-space (x, y)"""
    k = sw / s
    art = shape(_WING, fill, line, k) + ''.join(curve(c, line, 4 / s) for c in _WING_IN)
    return g(art, tf='translate(%.1f %.1f) rotate(%.1f) scale(%.3f)' % (x, y, rot, s))


def wing_folded(fill, line, sw=6):
    """folded wing lying high along the back / flank; the feather tips stop just short of the cutie mark"""
    o = [(608, 630), (572, 598), (512, 586), (456, 596), (424, 622), (432, 644), (478, 640, 'c'), (450, 668), (460, 690),
         (508, 678, 'c'), (492, 708), (506, 728), (556, 716), (598, 686), (614, 654)]
    return shape(o, fill, line, sw) + curve([(594, 640), (536, 634), (478, 640)], line, 4) + \
        curve([(590, 670), (548, 672), (508, 678)], line, 4)


def set_wings(R, fill, line, default='open', near=(596, 640), far_off=(52, -30), far_rot=10, s=1.0):
    """swap the plain base wings for feathered ones (same part names / group / variants)"""
    R.parts['wing_fold'].svg = wing_folded(fill, line)
    R.parts['wing_open'].svg = wing_spread(near[0], near[1], fill, line, rot=0, s=s)
    R.parts['wing_open'].pivot = near
    fx, fy = near[0] + far_off[0], near[1] + far_off[1]
    R.parts['wingF'].svg = wing_spread(fx, fy, darker(fill, 0.93), line, rot=far_rot, s=s * 0.96)
    R.parts['wingF'].pivot = (fx, fy)
    R.default['wing'] = default


# ------------------------------------------------------------------ donkey kit
def _under_head(R, p):
    while p is not None:
        if p.name == 'head': return True
        p = R.parts.get(p.parent) if p.parent else None
    return False


def retarget_head(R, s=1.0, dx=0.0, dy=0.0):
    """scale the whole head assembly by s about the neck pivot and shift it by (dx, dy) (body units).
    Call LAST in an extra(R) callback (parts added afterwards would not be transformed)."""
    px, py = R.parts['head'].pivot
    tf = 'translate(%.3f %.3f) scale(%.4f)' % (px * (1 - s) + dx, py * (1 - s) + dy, s)

    def m(x, y): return (px + (x - px) * s + dx, py + (y - py) * s + dy)
    for p in R.order:
        if _under_head(R, p):
            p.svg = g(p.svg, tf=tf); p.pivot = m(*p.pivot)
    for k, (part, x, y) in list(R.anch.items()):
        if _under_head(R, R.parts[part]): R.anch[k] = (part,) + m(x, y)


def shift_mouths(R, dx, dy):
    """move every mouth shape by (dx, dy) HEAD-space units (bigger / longer muzzles)"""
    from chars.ponybase import HS
    for p in R.order:
        if p.grp == 'mouth':
            p.svg = g(p.svg, tf='translate(%.2f %.2f)' % (dx * HS, dy * HS)); p.pivot = (p.pivot[0] + dx * HS, p.pivot[1] + dy * HS)
    part, x, y = R.anch['mouth']; R.anch['mouth'] = (part, x + dx * HS, y + dy * HS)


def set_eyes(R, eN, eF, eye, coat, lid_line='#1a1420', lashes=3, pupil='#12172b', k=0.82, cut=0.42, under=''):
    """rebuild the six eye parts with different eye ellipses (cx, cy, rx, ry, rot in HEAD space).
    under: extra svg (head space) added to every eye state (bags, wrinkles)."""
    P = R.parts
    P['eyeW'].svg = hg(under + eye_white(eN) + eye_white(eF))
    P['iris'].svg = hg(eye_iris(eN, eye[0], eye[1], pupil, k=k) + eye_iris(eF, eye[0], eye[1], pupil, look=(0.1, 0.08), k=min(0.9, k + 0.04)))
    P['eyeO'].svg = hg(eye_lid(eN, lid_line, lashes, -1) + eye_lid(eF, lid_line, lashes, 1, lw=8))
    P['eyeH'].svg = hg(eye_half(eN, coat, lid_line, lashes, -1, cut=cut) + eye_half(eF, coat, lid_line, lashes, 1, cut=cut))
    P['eyeB'].svg = hg(under + eye_closed(eN, lid_line, lashes, -1) + eye_closed(eF, lid_line, lashes, 1))
    P['eyeY'].svg = hg(under + eye_closed(eN, lid_line, 0, -1, True) + eye_closed(eF, lid_line, 0, 1, True))


def set_hooves(R, fill, line, leg_w=1.0, sw=6):
    """paint dark hooves over the base's coat-coloured ones (same geometry as ponybase.leg())"""
    for tag, sx, sy, front in (('FR', 56, -6, True), ('BR', 56, -6, False), ('FL', 0, 0, True), ('BL', 0, 0, False)):
        x = (634 if front else 378) + sx; w = leg_w
        pts = [(x - 41 * w, 972 + sy), (x + 41 * w, 972 + sy), (x + 47 * w, 1020 + sy), (x - 45 * w, 1020 + sy)]
        R.parts['shin' + tag].svg += poly(pts, fill, line, sw)


def donkey_face(R, head_pts, coat, line, muz_pts, muz, muz_line, extra_svg='', nostril=(902, 408), sw=5):
    """rebuild the head art: coat + outlined light muzzle patch + nostril (+ extra_svg: wrinkles, eye bags), HEAD space"""
    hd = spline(head_pts)
    nz = ell(nostril[0], nostril[1], 10, 6.5, darker(muz, 0.5), rot=-35)
    R.parts['head'].svg = hg(path(hd, coat) + clipped(hd, shape(muz_pts, muz, muz_line, 4)) + extra_svg + nz + path(hd, None, line, sw))


def donkey_ears(R, coat, line, inner, near, near_in, far, far_in, piv_n=(690, 282), piv_f=(828, 270), sw=5):
    """long upright ears (HEAD space): the near one replaces the base ear, the far one is added behind the head"""
    # near ear: no outline across its base, so it grows out of the skull
    R.parts['ear'].svg = hg(shape(near, coat) + shape(near_in, inner) + curve(near, line, sw))
    R.parts['ear'].pivot = hx(*piv_n)
    fc = darker(coat, 0.92)
    R.part('earF', hg(shape(far, fc, line, sw) + shape(far_in, darker(inner, 0.92))), pivot=hx(*piv_f), parent='head', z=5.5, bone='ear')


def recolor_jaw(R, coat, muz):
    """the dropped jaw of the 'wide' mouth sits on the light muzzle"""
    p = R.parts['mouth_wide']
    p.svg = p.svg.replace('fill="%s"' % coat, 'fill="%s"' % muz, 1)
