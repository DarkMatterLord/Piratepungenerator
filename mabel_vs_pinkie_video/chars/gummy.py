"""Gummy, Pinkie Pie's toothless baby alligator (My Little Pony) - code-drawn creature rig, 3/4 side view facing right.

Bones: body (root), head, tail, legL (near back), legR (near front), legL2 (far back), legR2 (far front),
eyes, pupils, mouth, brows.
The lower jaw is part of every mouth variant (flat = closed default ... chomp = jaw dropped wide), so lip-sync and
chomping are just mouth variants; the 'chomp' pose throws the head back for the bite.
Authored in sketch units and scaled by K into the rig's design space.
"""
import math
from rig import *

K = 0.8
G = '#6dc553'; GL = '#3c973d'; G_FAR = '#61b74b'; RIDGE = '#55b046'
BELLY = '#d6f0b4'; BELLY_L = '#9cd57b'
EYE_T = '#a968df'; EYE_B = '#dcb9f4'; EYE_S = '#c79aee'; EYE_L = '#7a44a8'
MOUTH = '#b8456a'; MOUTH_D = '#8e2f52'; TONGUE = '#f392aa'
SW = 9
GROUND = (500, 936)


class _Scaled:
    """authoring proxy: parts are drawn in sketch units and scaled by k into the rig's design space"""

    def __init__(self, R, k): self.R = R; self.k = k

    def part(self, name, svg, pivot=(0, 0), parent=None, z=0.0, **kw):
        return self.R.part(name, g(svg, tf='scale(%s)' % self.k) if svg else '', (pivot[0] * self.k, pivot[1] * self.k), parent, z, **kw)

    def anchor(self, name, part, x, y): self.R.anchor(name, part, x * self.k, y * self.k)


def _rot(p, c, a):
    ar = math.radians(a)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(ar) - y * math.sin(ar), c[1] + x * math.sin(ar) + y * math.cos(ar))


def build():
    ox, oy = 110, 150
    R0 = Rig('gummy', canvas=(1150, 1000), ground=(GROUND[0] * K, GROUND[1] * K), height=744, kind='creature', origin=(ox, oy))
    R = _Scaled(R0, K)
    R0.meta['facecrop'] = (ox + 370, oy - 40, ox + 1010, oy + 600)
    R0.meta['bodycrop'] = (ox - 60, oy - 120, ox + 1000, oy + 800)
    R0.meta['look'] = 14.0

    # ---------------- body: outline layer under every fill so tail / head / near legs fuse into one silhouette
    BP = (500, 760)
    body = [(540, 452), (610, 446), (690, 480), (750, 552), (776, 640), (756, 730), (706, 800), (630, 838), (520, 848),
            (400, 834), (300, 798), (236, 732), (216, 650), (238, 570), (290, 516), (360, 510), (440, 514), (500, 492)]
    bd = spline(body)
    # light belly: everything below / right of this line (throat -> chest -> belly -> under the tail)
    bl = [(626, 462), (634, 560), (624, 660), (594, 742), (536, 778), (458, 774), (378, 752), (300, 720), (236, 690)]
    belly = spline([(626, 462, 'c')] + bl[1:-1] + [(236, 690, 'c'), (150, 680, 'c'), (150, 960, 'c'), (900, 960, 'c'), (900, 380, 'c'),
                    (640, 380, 'c')])
    ridge_b = [(350, 512, 29), (398, 518, 29), (446, 514, 29), (492, 498, 28), (530, 472, 25)]
    scales_b = ''.join(circ(x, y, r, RIDGE, GL, 7) for x, y, r in ridge_b)
    plates = ''.join(curve(c, BELLY_L, 5) for c in ([(634, 588), (702, 606), (774, 596)], [(627, 660), (698, 678), (772, 666)],
                                                    [(606, 728), (676, 746), (750, 734)]))
    R.part('body', path(bd, G) + clipped(bd, path(belly, BELLY) + plates + curve(bl, GL, 6)), pivot=BP, parent=None, z=3.0)
    R.part('body_o', scales_b + path(bd, GL, GL, 2 * SW) + clipped(belly, path(bd, BELLY_L, BELLY_L, 2 * SW)), pivot=BP,
           parent='body', z=2.0, bone='_static')

    # ---------------- tail
    TP = (300, 640)
    tail = [(10, 378, 'c'), (62, 354), (124, 360), (184, 396), (244, 450), (306, 500), (380, 530), (420, 600), (380, 720),
            (300, 790), (236, 760), (190, 680), (156, 590), (128, 500), (92, 430), (46, 392)]
    td = spline(tail)
    under = spline([(126, 512, 'c'), (162, 548), (198, 642), (246, 728), (310, 772), (310, 830, 'c'), (150, 830, 'c'), (90, 560, 'c')])
    ridge_t = [(310, 500, 28), (266, 472, 27), (228, 440, 25), (194, 410, 23), (162, 384, 20), (132, 366, 17), (106, 358, 14)]
    scales_t = ''.join(circ(x, y, r, RIDGE, GL, 7) for x, y, r in ridge_t)
    R.part('tail_o', scales_t + path(td, GL, GL, 2 * SW) + clipped(under, path(td, BELLY_L, BELLY_L, 2 * SW)), pivot=TP,
           parent='body', z=1.9, bone='tail')
    R.part('tail', path(td, G) + clipped(td, path(under, BELLY)), pivot=TP, parent='body', z=2.5)

    # ---------------- legs (stubby, with a wide foot and toe arcs)
    def leg(name, hip, ank, w0, w1, foot, toes, near, crease=None):
        fd = spline(foot)
        col = G if near else G_FAR
        ex = ''.join(curve(t, GL, 5.5) for t in toes)
        if crease: ex += curve(crease, GL, 6)
        if near: limb(R, name, hip, ank, w0, w1, col, GL, hip, 'body', 3.2, extra=ex, sw=SW, zo=2.2, more=[fd])
        else: limb(R, name, hip, ank, w0, w1, col, GL, hip, 'body', 1.0, extra=ex, sw=SW, more=[fd])

    def toes(x, y, n=2, w=34, h=24, gap=8):
        return [[(x + i * (w + gap), y), (x + i * (w + gap) + 6, y - h), (x + i * (w + gap) + w - 6, y - h), (x + i * (w + gap) + w, y)]
                for i in range(n)]

    leg('legL2', (392, 770), (396, 818), 92, 82, [(342, 826), (362, 806), (398, 800), (432, 808), (448, 830), (436, 848),
                                                  (394, 852), (352, 846)], toes(384, 850, 1, 30, 20), False)
    leg('legR2', (716, 760), (724, 858), 104, 90, [(654, 876), (676, 852), (726, 846), (776, 854), (802, 880), (790, 902),
                                                   (726, 908), (664, 900)], toes(712, 906, 2, 32, 22), False)
    leg('legL', (292, 730), (276, 874), 122, 94, [(212, 898), (232, 872), (278, 864), (322, 874), (340, 902), (328, 924),
                                                  (276, 930), (222, 922)], toes(256, 928, 2, 30, 22), True,
        crease=[(226, 800), (236, 740), (262, 700), (290, 684)])
    leg('legR', (528, 720), (528, 878), 126, 106, [(446, 906), (470, 878), (530, 870), (590, 882), (614, 912), (600, 934),
                                                   (528, 940), (460, 934)], toes(508, 938, 2, 36, 26), True,
        crease=[(467, 800), (474, 738), (498, 696), (528, 678)])

    # ---------------- head (skull + upper jaw; the lower jaw lives in the mouth variants)
    HP = (592, 472)
    H = (626, 494)                 # jaw hinge / mouth corner
    mline = [H, (680, 476), (760, 458), (880, 448), (1000, 440), (1096, 434)]      # underside of the upper jaw
    head = [(552, 474), (526, 400), (514, 300), (520, 190), (544, 92), (592, 30), (650, 24), (704, 52), (738, 66),
            (764, 22), (806, 6), (842, 36), (868, 120), (884, 240), (888, 300), (902, 340), (942, 358), (984, 362), (1006, 344),
            (1024, 320), (1048, 314), (1066, 324), (1086, 314), (1110, 328), (1128, 368), (1122, 410), (1096, 434, 'c'),
            (1000, 440), (880, 448), (760, 458), (680, 476), (626, 494, 'c'), (596, 524)]
    hd = spline(head)
    nostrils = ell(1044, 372, 11, 19, GL, rot=-18) + ell(1090, 366, 9.5, 17, GL, rot=-14)
    R.part('head_o', path(hd, GL, GL, 2 * SW), pivot=HP, parent='body', z=2.1, bone='head')
    R.part('head', path(hd, G) + nostrils, pivot=HP, parent='body', z=6.0)

    # ---------------- eyes: huge blank purple eyes staring in slightly different directions
    eN, eF = (640, 262, 88, 158, -4), (828, 204, 49, 128, -3)
    EP = (720, 240)

    def e_d(e, grow=0): return spline(epts(e[0], e[1], e[2] + grow, e[3] + grow, e[4], n=16)[:-1])

    gd, gurl = lgrad(EYE_T, EYE_B)

    def ball(e):
        d = e_d(e)
        cx, cy = e[0] + e[2] * 0.25, e[1] + e[3] * 0.72
        rays = ''
        for a0 in (188, 214, 240, 268, 296, 326):
            p1 = (cx + 400 * math.cos(math.radians(a0)), cy + 400 * math.sin(math.radians(a0)))
            p2 = (cx + 400 * math.cos(math.radians(a0 + 12)), cy + 400 * math.sin(math.radians(a0 + 12)))
            rays += poly([(cx, cy), p1, p2], EYE_S, op=0.55)
        return path(d, gurl) + clipped(d, rays + path(d, None, EYE_L, 22))

    def rim(e): return path(e_d(e), None, GL, 8)
    R0.defs += gd
    R.part('eyeW', ball(eN) + ball(eF), EP, 'head', 6.5, grp='eyes', var=('open', 'half'), tag='eyeW', bone='eyes')
    pup = ell(622, 250, 13, 50, '#0e0a14', rot=-4) + ell(846, 208, 8.5, 42, '#0e0a14', rot=-3)
    R.part('pupils', pup, EP, 'head', 6.6, grp='eyes', var=('open', 'half'), clip='eyeW', bone='pupils')
    shine = ell(606, 172, 24, 40, '#ffffff', rot=-8) + circ(584, 262, 10, '#ffffff') + ell(812, 150, 15, 33, '#ffffff', rot=-6) + \
        circ(801, 222, 6.5, '#ffffff')
    R.part('eyeO', shine + rim(eN) + rim(eF), EP, 'head', 6.7, grp='eyes', var='open', bone='eyes')

    def lid(e, frac):
        y = e[1] - e[3] + 2 * e[3] * frac
        hw = e[2] * math.sqrt(max(0.0, 1 - ((y - e[1]) / e[3]) ** 2))
        c = clipped('M%d,%dH%dV%dH%dZ' % (e[0] - e[2] - 40, e[1] - e[3] - 40, e[0] + e[2] + 40, y, e[0] - e[2] - 40), path(e_d(e), G))
        return c + curve([(e[0] - hw, y + 2), (e[0], y - 5), (e[0] + hw, y + 2)], GL, 8)
    R.part('eyeH', shine + lid(eN, 0.42) + lid(eF, 0.42) + rim(eN) + rim(eF), EP, 'head', 6.7,
           grp='eyes', var='half', bone='eyes')

    def closed(e, up):
        s = path(e_d(e), G) + rim(e)
        y = e[1] + e[3] * 0.18
        if up: return s + curve([(e[0] - e[2] * 0.78, y + 18), (e[0], y - 34), (e[0] + e[2] * 0.78, y + 18)], GL, 9)
        return s + curve([(e[0] - e[2] * 0.86, y - 6), (e[0], y + 26), (e[0] + e[2] * 0.86, y - 6)], GL, 9)
    R.part('eyeB', closed(eN, False) + closed(eF, False), EP, 'head', 6.7, grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', closed(eN, True) + closed(eF, True), EP, 'head', 6.7, grp='eyes', var='happy', bone='eyes')

    # ---------------- mouths (each variant = lower jaw at some angle + mouth interior)
    jaw_top = [H, (680, 478), (760, 461), (880, 451), (1000, 444), (1090, 438)]
    jaw_tip = (1106, 446)
    jaw_bot = [(1044, 468), (944, 490), (862, 512), (808, 538), (784, 584)]
    jaw_in = [(776, 640), (700, 652), (640, 600)]

    def mouth(var, ang=0.0, corner=None, tongue=True):
        rp = lambda q: _rot(q, H, ang)
        jt = [rp(q) for q in jaw_top]; tip = rp(jaw_tip); jb = [rp(q) for q in jaw_bot]; ji = [rp(q) for q in jaw_in]
        s = ''
        if ang > 0.5:
            ut = mline[-1]
            mid = _rot((H[0] + (ut[0] - H[0]) * 0.72, H[1] + (ut[1] - H[1]) * 0.72), H, ang * 0.55)     # far corner of the lips
            wedge = spline([(H[0], H[1], 'c')] + mline[1:-1] + [(ut[0], ut[1], 'c'), mid, (jt[-1][0], jt[-1][1], 'c')] + jt[::-1][1:-1], True, 0.9)
            tg = g(ell(900, 478, 170, 30, TONGUE), tf='rotate(%s %s %s)' % (ang, H[0], H[1])) if tongue else ''
            throat = circ(H[0] + 40, H[1] - 4, 70, MOUTH_D)
            s += path(wedge, MOUTH) + clipped(wedge, throat + tg)
        jaw = spline([(H[0], H[1], 'c')] + jt[1:] + [(tip[0], tip[1])] + jb + ji, True)
        s += path(jaw, BELLY)
        s += curve([jt[-1], tip] + jb, BELLY_L, SW)                        # chin / underside outline
        if ang > 0.5: s += curve(jt, BELLY_L, 6)                               # lower lip
        s += curve(mline, GL, 7)                                             # upper lip (edge of the snout)
        if corner: s += curve(corner, GL, 7)
        R.part('mouth_' + var, s, H, 'head', 6.9, grp='mouth', var=var, bone='mouth')

    mouth('flat')
    mouth('smile', corner=[(632, 492), (610, 488), (598, 470)])
    mouth('small', 5)
    mouth('open', 11)
    mouth('wide', 19)
    mouth('o', 8, tongue=False)
    mouth('ee', 3.5, corner=[(632, 492), (612, 490), (602, 478)], tongue=False)
    mouth('sad', corner=[(632, 494), (612, 502), (602, 522)])
    mouth('chomp', 33)

    # ---------------- brows: lid cuts across the top of the eyes (none by default - Gummy is always blank)
    R0.default['brows'] = 'none'

    def cut(e, y0, y1):
        """green lid above the line from the eye's left side at height y0 to its right side at y1"""
        x0, x1 = e[0] - e[2] - 14, e[0] + e[2] + 14
        c = clipped(e_d(e, 3), poly([(x0, e[1] - e[3] - 40), (x1, e[1] - e[3] - 40), (x1, y1), (x0, y0)], G))
        return c + clipped(e_d(e, 14), path('M%d,%d L%d,%d' % (x0, y0, x1, y1), None, GL, 11))

    def brow(var, svg): R.part('brow_' + var, svg, EP, 'head', 7.2, grp='brows', var=var, bone='brows')
    brow('angry', cut(eN, 150, 236) + rim(eN) + cut(eF, 176, 116) + rim(eF))
    brow('sad', cut(eN, 236, 150) + rim(eN) + cut(eF, 112, 176) + rim(eF))
    brow('up', curve([(572, 20), (630, -14), (700, 8)], GL, 9) + curve([(770, -6), (812, -26), (852, 0)], GL, 9))

    R.anchor('head_top', 'head', 700, 26)
    R.anchor('face', 'head', 730, 250)
    R.anchor('mouth', 'head', 900, 452)
    R.anchor('snout', 'head', 1122, 384)
    R.anchor('chest', 'body', 700, 640)
    R.anchor('back', 'body', 430, 500)
    R.anchor('tail', 'tail', 60, 372)
    R.anchor('feet', 'body', GROUND[0], GROUND[1])

    R0.mouths = dict(closed='flat', small='small', open='open', wide='wide', o='o', ee='ee', rest='flat')
    R0.poses = {
        'rest': {},
        'chomp': {'head': (-24, -6, 4), 'body': (-3,), 'tail': (14,), 'legR': (4,), 'legR2': (4,)},
        'look_up': {'head': (-14,), 'tail': (8,)},
        'sad': {'head': (12, 0, 10), 'tail': (-14,)},
        'hop': {'body': (-6, 0, -110), 'legR': (-30,), 'legR2': (-38,), 'legL': (30,), 'legL2': (36,), 'tail': (18,), 'head': (-6,)},
    }
    R0.emo = {
        'happy': dict(mouth='smile'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='open'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='small'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smile'),
        'uneasy': dict(brows='sad', mouth='sad'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='sad', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
        'blank': dict(mouth='flat'), 'chomp': dict(mouth='chomp'),
    }
    return R0
