"""Waddles, Mabel's pig (Gravity Falls) - code-drawn creature rig, 3/4 side view facing right.

Bones: body (root), head, earL (near, floppy), earR (far), tail, legL (near back), legR (near front),
legL2 (far back), legR2 (far front), pupils, mouth, brows.
"""
import math
from rig import *

OL = '#2a1915'; SW = 7
PINK = '#f6adbd'; PINK_D = '#dc8799'; SNOUT = '#ec6c79'; NOSTRIL = '#9c3a48'; HOOF = '#63504d'
MOUTH = '#7a2633'; TONGUE = '#ee8a98'
GROUND = (335, 672)


def _about(q, pivot, a):
    """(rot, dx, dy) that rotates a part by `a` degrees about point q instead of its own pivot"""
    ar = math.radians(a)
    vx, vy = q[0] - pivot[0], q[1] - pivot[1]
    rx, ry = vx * math.cos(ar) - vy * math.sin(ar), vx * math.sin(ar) + vy * math.cos(ar)
    return (a, vx - rx, vy - ry)


def build():
    R = Rig('waddles', canvas=(1000, 1000), ground=GROUND, height=658, kind='creature', origin=(150, 200))
    ox, oy = 150, 200
    R.meta['facecrop'] = (ox + 190, oy - 20, ox + 730, oy + 450)
    R.meta['bodycrop'] = (ox - 110, oy - 190, ox + 800, oy + 730)
    R.meta['look'] = 5.0

    # ---------------- body (outline layer below every fill so head / near legs merge into one silhouette)
    BP = (335, 560)
    body = [(74, 328), (150, 262), (240, 208), (340, 180), (460, 186), (580, 218), (662, 262), (692, 320), (674, 392),
            (628, 462), (548, 536), (430, 578), (300, 592), (180, 590), (100, 568), (56, 508), (46, 428)]
    bd = spline(body)
    spots = circ(170, 384, 50, PINK_D) + circ(122, 462, 21, PINK_D) + circ(211, 455, 21, PINK_D)
    # short creases where the near legs meet the belly
    crease = ''.join(curve(c, OL, 5.5) for c in ([(170, 546), (168, 578)], [(302, 556), (305, 588)], [(398, 546), (396, 580)]))
    R.part('body', path(bd, PINK) + clipped(bd, spots) + crease, pivot=BP, parent=None, z=3.0)
    R.part('body_o', path(bd, OL, OL, 2 * SW), pivot=BP, parent='body', z=2.0, bone='_body_o')

    # ---------------- tail (curly)
    pts = []
    for i in range(36):
        t = i / 35.0 * 1.5
        a = math.radians(75 + 360 * t)
        r = 27 * (1 - 0.2 * t)
        pts.append((66 - 30 * t + r * math.cos(a), 290 - 30 * t + r * math.sin(a)))
    pts = [(98, 338), (88, 326)] + pts
    R.part('tail', tube(pts, 7, PINK, OL, 5.5), pivot=(86, 326), parent='body', z=0.5)

    # ---------------- legs
    def hoof(x, y0, y1, w):
        h = w / 2.0
        return shape([(x - h, y0, 'c'), (x + h, y0, 'c'), (x + h - 1, y1 - 20), (x + h - 14, y1 - 2), (x + 10, y1 - 1),
                      (x, y1 - 15, 'c'), (x - 10, y1 - 1), (x - h + 14, y1 - 2), (x - h + 1, y1 - 20)], HOOF, OL, 6, t=0.8)

    def leg(name, x, yh, ya, yg, w0, w1, near):
        hip = (x, yh); ank = (x, ya)
        ex = hoof(x, ya - 6, yg, w1 + 4)
        if near:
            limb(R, name, hip, ank, w0, w1, PINK, OL, hip, 'body', 3.2, extra=ex, sw=SW, zo=2.2)
        else:
            limb(R, name, hip, ank, w0, w1, PINK, OL, hip, 'body', 1.0, extra=ex, sw=SW)

    leg('legL2', 208, 520, 596, 638, 80, 72, False)     # far back
    leg('legR2', 512, 500, 606, 652, 90, 80, False)     # far front
    leg('legL', 128, 530, 604, 650, 88, 78, True)       # near back
    leg('legR', 350, 548, 626, 672, 98, 88, True)       # near front

    # ---------------- head
    HP = (470, 330)
    head = [(298, 170), (336, 104), (420, 86), (505, 94), (592, 124), (652, 184), (686, 252), (693, 320), (675, 390),
            (630, 446), (540, 470), (420, 440), (330, 362), (290, 256)]
    hd = spline(head)
    patch = clipped(hd, circ(533, 130, 36, PINK_D))
    cheek = curve([(420, 204), (432, 228), (450, 246)], OL, 5.5)
    R.part('head_o', path(hd, OL, OL, 2 * SW), pivot=HP, parent='body', z=2.1, bone='head')
    R.part('head', path(hd, PINK) + patch + cheek, pivot=HP, parent='body', z=6.0)

    # far ear (behind the head) / near floppy ear (in front)
    earR = [(486, 110), (496, 44), (528, 14, 'c'), (574, 30), (604, 64), (598, 116), (548, 132)]
    R.part('earR', shape(earR, PINK, OL, SW) + curve([(532, 40), (560, 72), (574, 110)], OL, 5), pivot=(545, 108),
           parent='head', z=1.6)
    earL = [(298, 74), (326, 86), (322, 132), (298, 190), (263, 242, 'c'), (228, 196), (210, 142), (224, 98), (258, 76)]
    R.part('earL', shape(earL, PINK, OL, SW), pivot=(292, 88), parent='head', z=7.0)

    # ---------------- eyes (black dots)
    eL, eR = (402, 164), (534, 131)
    EP = (468, 148)
    R.part('pupils', circ(eL[0], eL[1], 10, '#16110f') + circ(eR[0], eR[1], 10, '#16110f'), EP, 'head', 6.5,
           grp='eyes', var=('open', 'half'), bone='pupils')
    lid = rrect(eL[0] - 20, eL[1] - 22, 40, 20, 4, PINK) + rrect(eR[0] - 20, eR[1] - 22, 40, 20, 4, PINK_D)
    R.part('eyeH', lid + curve([(eL[0] - 17, eL[1] - 2), (eL[0] + 17, eL[1] - 3)], OL, 6)
           + curve([(eR[0] - 17, eR[1] - 2), (eR[0] + 17, eR[1] - 3)], OL, 6), EP, 'head', 6.6, grp='eyes', var='half', bone='eyes')
    R.part('eyeB', curve([(eL[0] - 17, eL[1] - 2), (eL[0], eL[1] + 5), (eL[0] + 17, eL[1] - 2)], OL, 6.5)
           + curve([(eR[0] - 17, eR[1] - 2), (eR[0], eR[1] + 5), (eR[0] + 17, eR[1] - 2)], OL, 6.5), EP, 'head', 6.6,
           grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', curve([(eL[0] - 18, eL[1] + 8), (eL[0], eL[1] - 10), (eL[0] + 18, eL[1] + 8)], OL, 7)
           + curve([(eR[0] - 18, eR[1] + 8), (eR[0], eR[1] - 10), (eR[0] + 18, eR[1] + 8)], OL, 7), EP, 'head', 6.6,
           grp='eyes', var='happy', bone='eyes')

    # ---------------- mouths (tucked under the snout)
    MP = (508, 276)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.7, grp='mouth', var=var, bone='mouth')

    mouth('smile', curve([(456, 262), (474, 282), (508, 290), (546, 282), (570, 262)], OL, 6) + curve([(574, 240), (583, 256), (586, 270)], OL, 5.5))
    sm = spline([(470, 262, 'c'), (510, 268), (550, 258, 'c'), (540, 286), (510, 296), (480, 288)])
    mouth('small', path(sm, MOUTH) + clipped(sm, ell(512, 298, 22, 10, TONGUE)) + path(sm, None, OL, 6))
    op = spline([(456, 254, 'c'), (510, 264), (566, 250, 'c'), (556, 296), (512, 316), (470, 300)])
    mouth('open', path(op, MOUTH) + clipped(op, ell(514, 318, 34, 16, TONGUE)) + path(op, None, OL, 6.5))
    wd = spline([(450, 250, 'c'), (510, 260), (572, 246, 'c'), (566, 306), (514, 340), (462, 314)])
    mouth('wide', path(wd, MOUTH) + clipped(wd, ell(516, 340, 40, 22, TONGUE)) + path(wd, None, OL, 6.5))
    mouth('o', ell(512, 290, 21, 24, MOUTH, OL, 6.5) + clipped(spline(epts(512, 290, 21, 24)), ell(512, 314, 16, 9, TONGUE)))
    ee = spline([(452, 254, 'c'), (510, 264), (570, 250, 'c'), (560, 284), (512, 300), (464, 290)])
    mouth('ee', path(ee, '#ffffff') + clipped(ee, curve([(456, 276), (512, 284), (566, 272)], '#c9c2c4', 4)) + path(ee, None, OL, 6.5))
    mouth('sad', curve([(462, 296), (508, 278), (556, 290)], OL, 6.5))
    mouth('wavy', curve([(458, 284), (480, 276), (502, 288), (526, 276), (548, 288), (566, 278)], OL, 6.5, t=1.2))

    # ---------------- snout
    sn = shape([(446, 200), (474, 170), (536, 152), (572, 168), (584, 212), (562, 246), (504, 266), (458, 244)], SNOUT, OL, SW)
    sn += ell(486, 214, 9.5, 19, NOSTRIL, OL, 3, rot=14) + ell(541, 198, 9.5, 19, NOSTRIL, OL, 3, rot=14)
    R.part('snout', sn, (512, 208), 'head', 6.9)

    # ---------------- brows
    R.default['brows'] = 'none'

    def brow(var, l, r):
        svg = curve([(eL[0] + x, eL[1] + y) for x, y in l], OL, 7) + curve([(eR[0] + x, eR[1] + y) for x, y in r], OL, 7)
        R.part('brow_' + var, svg, (468, 120), 'head', 7.2, grp='brows', var=var, bone='brows')
    brow('angry', [(-24, -34), (20, -18)], [(-18, -20), (24, -38)])
    brow('sad', [(-24, -20), (0, -30), (20, -34)], [(-18, -36), (4, -32), (24, -22)])
    brow('up', [(-22, -30), (0, -40), (22, -32)], [(-20, -34), (2, -44), (24, -36)])

    R.anchor('head_top', 'head', 440, 90)
    R.anchor('face', 'head', 468, 176)
    R.anchor('mouth', 'head', 510, 282)
    R.anchor('snout', 'head', 512, 208)
    R.anchor('chest', 'body', 560, 470)
    R.anchor('back', 'body', 250, 215)
    R.anchor('feet', 'body', GROUND[0], GROUND[1])

    R.mouths = dict(closed='smile', small='small', open='open', wide='wide', o='o', ee='ee', rest='smile')
    hop = {'body': (-7, 0, -150), 'head': (-5,), 'legR': (-38,), 'legR2': (-48,), 'legL': (36,), 'legL2': (46,),
           'earL': (34,), 'earR': (-14,), 'tail': (22,)}
    R.poses = {
        'rest': {},
        'sit': {'body': _about((440, 616), BP, -24), 'head': (12,), 'legL': (-46, 34, -4), 'legL2': (-40, 30, -10), 'legR': (24,),
                'legR2': (24,), 'tail': (-14,), 'earL': (6,)},
        'hop': hop, 'happy-hop': hop,
        'crouch': {'body': (0, 0, 22, 1.03, 0.94), 'legL': (10,), 'legL2': (10,), 'legR': (-10,), 'legR2': (-10,), 'head': (4, 0, 6)},
        'sniff': {'head': (12, 8, 20), 'earL': (-8,), 'tail': (10,)},
        'sad': {'head': (10, 0, 16), 'earL': (-10,), 'tail': (-25,)},
    }
    R.emo = {
        'happy': dict(mouth='open'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='open'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smile'),
        'uneasy': dict(brows='sad', mouth='wavy'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
    }
    return R
