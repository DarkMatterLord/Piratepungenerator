"""Dipper Pines - code-drawn puppet rig (front 3/4 view, facing right)."""
import math
from rig import *

OL = '#2a1915'; SW = 7
SKIN = '#fcd6b8'; SKIN_D = '#e2ab8e'; NOSE = '#f8bfa6'; HAIR = '#8a5638'; HAIR_D = '#6f422a'
CAP_W = '#f8f8f5'; CAP_B = '#3f6aa8'; CAP_BD = '#31558b'
VEST = '#28406a'; VEST_D = '#20334f'; SHIRT = '#ee6a4c'; SHIRT_D = '#cf5238'
SHORTS = '#8f99a3'; SHORTS_D = '#737d88'; SHOE = '#26232a'
MOUTH = '#7a2633'; TONGUE = '#e8707f'


def xf(pts, k=1.0, c=(0, 0), d=(0, 0)):
    """scale points by k about c, then shift by d (keeps the 'c' corner flags)"""
    return [(c[0] + (p[0] - c[0]) * k + d[0], c[1] + (p[1] - c[1]) * k + d[1]) + tuple(p[2:]) for p in pts]


def hand_d(cx, cy, side, k=1.0):
    """path-data list of an open hand hanging down from the wrist at (cx, cy). side=+1: thumb to +x"""
    segs = [capsule_d((cx, cy + 2 * k), (cx, cy + 20 * k), 40 * k, 44 * k)]
    for i, a in enumerate((-34, -12, 10, 32)):
        ar = math.radians(90 + a)
        L = (30 if i in (1, 2) else 24) * k
        x0, y0 = cx + math.cos(ar) * 9 * k, cy + 22 * k
        segs.append(capsule_d((x0, y0), (x0 + math.cos(ar) * L, y0 + math.sin(ar) * L), 15 * k, 14 * k))
    tx = cx + side * 17 * k
    segs.append(capsule_d((tx, cy + 8 * k), (tx + side * 20 * k, cy + 20 * k), 15 * k, 14 * k))
    return segs


def teeth(clip_d, top, bot):
    """white upper teeth band clipped to the mouth"""
    return clipped(clip_d, shape(top + bot[::-1], '#ffffff', OL, 4, t=0.8))


def build():
    R = Rig('dipper', canvas=(1000, 1040), ground=(500, 962), height=904, kind='human')
    R.meta['facecrop'] = (230, 20, 830, 540)

    # ---------------- body (root): navy vest over the orange tee
    torso = [(404, 484), (448, 468), (552, 468), (596, 484), (618, 560), (626, 650), (628, 716, 'c'), (500, 728),
             (372, 716, 'c'), (374, 650), (382, 560)]
    td = spline(torso)
    strip = [(462, 440), (566, 440), (572, 560), (584, 760), (446, 760), (456, 560)]
    tee = clipped(td, shape(strip, SHIRT, OL, SW, t=0.6)
                  + curve([(446, 700), (512, 712), (584, 700)], SHIRT_D, 5)
                  + curve([(466, 474), (514, 496), (562, 474)], SHIRT_D, 4))
    neck = rrect(472, 440, 62, 50, 16, SKIN, OL, SW)
    R.part('body', neck + path(td, VEST, OL, SW) + tee + path(td, None, OL, SW), pivot=(500, 740), parent=None, z=3.0)
    shorts = [(380, 700, 'c'), (620, 700, 'c'), (630, 806, 'c'), (512, 812, 'c'), (500, 772, 'c'), (488, 812, 'c'), (370, 806, 'c')]
    R.part('shorts', shape(shorts, SHORTS, OL, SW, t=0.5) + curve([(500, 716), (500, 768)], SHORTS_D, 5),
           pivot=(500, 740), parent='body', z=2.0)

    # ---------------- legs
    for s, x in (('L', 440), ('R', 560)):
        limb(R, 'leg' + s, (x, 770), (x, 842), 40, 38, SKIN, OL, (x, 770), 'body', 1.0)
        sock = path(capsule_d((x, 878), (x, 922), 44, 44), '#ffffff', OL, 6) + curve([(x - 20, 892), (x + 20, 892)], '#d8d8dc', 4)
        shoe = shape([(x - 30, 924), (x - 4, 910), (x + 30, 916), (x + 62, 934), (x + 68, 954), (x + 32, 964), (x - 28, 964),
                      (x - 36, 944)], SHOE, OL, 5) + curve([(x - 30, 954), (x + 20, 957), (x + 64, 950)], '#e9e9ec', 5) \
            + curve([(x + 14, 926), (x + 36, 934)], '#e9e9ec', 5)
        limb(R, 'shin' + s, (x, 842), (x, 890), 38, 38, SKIN, OL, (x, 842), 'leg' + s, 1.02, extra=sock + shoe)

    # ---------------- arms (thin bare arms, short tee sleeves; hang straight down in the neutral design)
    for s, x, sd in (('L', 392, 1), ('R', 608, -1)):
        ex = x - sd * 10; wx = x - sd * 18
        hx = x - sd * 5
        sleeve = shape([(x - 25, 506), (x - 18, 484), (x, 477), (x + 18, 484), (x + 25, 506), (hx + 29, 552, 'c'), (hx - 29, 552, 'c')],
                       SHIRT, OL, 6, t=0.8)
        limb(R, 'arm' + s, (x, 504), (ex, 592), 38, 35, SKIN, OL, (x, 504), 'body', 4.0, extra=sleeve)
        limb(R, 'fore' + s, (ex, 592), (wx, 668), 35, 33, SKIN, OL, (ex, 592), 'arm' + s, 4.02, more=hand_d(wx, 684, sd, 0.95))
        R.anchor('hand' + s, 'fore' + s, wx, 716)
    # vest armholes sit over the sleeves
    vs = ''
    for sd in (1, -1):
        def mx(pts): return [(500 - sd * (500 - px), py) for px, py in pts]
        strip_d = spline(mx([(396, 466), (436, 456), (440, 510), (446, 552), (420, 552), (410, 512)]), True, 0.5)
        vs += clipped(strip_d, path(td, VEST, OL, SW)) + curve(mx([(404, 486), (410, 514), (420, 552)]), OL, 6)
    R.part('vest_top', vs, pivot=(500, 740), parent='body', z=4.5)

    # ---------------- head
    face = [(508, 150), (604, 174), (668, 250), (684, 336), (662, 414), (598, 470), (508, 488), (424, 474), (364, 420),
            (340, 336), (354, 246), (416, 174)]
    R.part('head', shape(face, SKIN, OL, SW), pivot=(505, 458), parent='body', z=6.0)
    hb = [(352, 196), (314, 238), (292, 296), (260, 346, 'c'), (296, 358), (274, 416, 'c'), (314, 416), (314, 462, 'c'),
          (350, 442), (372, 468, 'c'), (390, 420), (430, 400), (440, 220)]
    R.part('hair_b', shape(hb, HAIR, OL, SW, t=0.8), pivot=(505, 458), parent='head', z=5.4)
    R.part('ear', circ(350, 378, 29, SKIN, OL, SW) + curve([(338, 368), (350, 378), (344, 392)], OL, 4),
           (350, 378), 'head', 6.2)

    eL, eR, er = (444, 304), (566, 300), 54
    rings = circ(eL[0], eL[1], er, None, OL, SW) + circ(eR[0], eR[1], er, None, OL, SW)
    bags = curve([(eL[0] - 26, eL[1] + 64), (eL[0], eL[1] + 70), (eL[0] + 26, eL[1] + 64)], SKIN_D, 4) + \
        curve([(eR[0] - 22, eR[1] + 64), (eR[0] + 4, eR[1] + 70), (eR[0] + 30, eR[1] + 64)], SKIN_D, 4)
    EP = (505, 302)
    R.part('eyeW', circ(eL[0], eL[1], er, '#ffffff') + circ(eR[0], eR[1], er, '#ffffff'), EP, 'head', 6.5,
           grp='eyes', var=('open', 'half'), tag='eyeW', bone='eyes')
    R.part('pupils', circ(eL[0] + 12, eL[1] + 2, 13.5, '#16110f') + circ(eR[0] - 8, eR[1] + 2, 13.5, '#16110f'), EP,
           'head', 6.6, grp='eyes', var=('open', 'half'), clip='eyeW', bone='pupils')
    R.part('eyeO', bags + rings, EP, 'head', 6.7, grp='eyes', var='open', bone='eyes')
    lid = clipped('M370,220H640V296H370Z', circ(eL[0], eL[1], er, SKIN) + circ(eR[0], eR[1], er, SKIN))
    R.part('eyeH', bags + lid + rings + curve([(eL[0] - 53, 296), (eL[0] + 53, 294)], OL, 6) + curve([(eR[0] - 53, 294), (eR[0] + 53, 292)], OL, 6),
           EP, 'head', 6.7, grp='eyes', var='half', bone='eyes')
    R.part('eyeB', curve([(394, 302), (444, 326), (494, 302)], OL, 8) + curve([(516, 298), (566, 322), (616, 298)], OL, 8),
           EP, 'head', 6.7, grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', curve([(396, 324), (444, 278), (492, 324)], OL, 9) + curve([(518, 320), (566, 274), (614, 320)], OL, 9),
           EP, 'head', 6.7, grp='eyes', var='happy', bone='eyes')
    R.part('nose', path(spline([(492, 366), (494, 336), (518, 320), (544, 336), (542, 364)], False), NOSE, OL, 6),
           (518, 348), 'head', 6.8)

    # ---------------- mouths
    MP = (522, 426)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.9, grp='mouth', var=var, bone='mouth')

    def M(pts): return xf(pts, 0.82, (518, 424), (4, 4))

    mouth('neutral', curve(M([(470, 432), (520, 424), (566, 430)]), OL, 8) + curve(M([(566, 420), (574, 436)]), OL, 5))
    mouth('smile', curve(M([(446, 410), (482, 430), (522, 436), (562, 428), (596, 406)]), OL, 8)
          + curve(M([(438, 402), (450, 414)]), OL, 6) + curve(M([(604, 396), (592, 410)]), OL, 6))
    grin = M([(424, 394, 'c'), (520, 406), (614, 386, 'c'), (606, 434), (566, 466), (510, 474), (456, 460), (430, 432)])
    gd = spline(grin)
    mouth('grin', path(gd, MOUTH) + clipped(gd, ell(526, 470, 50, 22, TONGUE))
          + teeth(gd, M([(424, 394), (520, 406), (614, 386)]), M([(428, 418), (520, 430), (611, 410)])) + path(gd, None, OL, SW))
    op = M([(442, 400, 'c'), (520, 408), (598, 396, 'c'), (590, 434), (556, 458), (512, 462), (466, 452), (448, 428)])
    od = spline(op)
    mouth('open', path(od, MOUTH) + clipped(od, ell(524, 458, 40, 18, TONGUE))
          + teeth(od, M([(442, 400), (520, 408), (598, 396)]), M([(446, 418), (520, 427), (596, 414)])) + path(od, None, OL, SW))
    wd = M([(436, 388, 'c'), (520, 396), (604, 384, 'c'), (604, 438), (570, 474), (514, 484), (462, 470), (436, 434)])
    wdd = spline(wd)
    mouth('wide', path(wdd, MOUTH) + clipped(wdd, ell(524, 476, 46, 24, TONGUE))
          + teeth(wdd, M([(436, 388), (520, 396), (604, 384)]), M([(438, 410), (520, 418), (603, 406)])) + path(wdd, None, OL, SW))
    sm = M([(464, 408, 'c'), (520, 414), (576, 406, 'c'), (566, 434), (520, 446), (474, 436)])
    smd = spline(sm)
    mouth('small', path(smd, MOUTH) + clipped(smd, ell(524, 446, 28, 12, TONGUE)) + path(smd, None, OL, SW))
    mouth('o', ell(524, 430, 22, 26, MOUTH, OL, SW) + clipped(spline([(502, 430), (524, 404), (546, 430), (524, 456)]),
                                                                ell(524, 456, 18, 10, TONGUE)))
    ee = M([(432, 400, 'c'), (520, 410), (608, 394, 'c'), (596, 430), (520, 450), (446, 436)])
    eed = spline(ee)
    mouth('ee', path(eed, '#ffffff') + clipped(eed, curve(M([(434, 422), (520, 432), (606, 416)]), OL, 4)
                                                 + ''.join(curve(M([(x, 396), (x, 452)]), OL, 3) for x in (476, 520, 564)))
          + path(eed, None, OL, SW))
    mouth('sad', curve(M([(462, 446), (520, 424), (578, 444)]), OL, 8))
    mouth('wavy', curve(M([(454, 430), (478, 420), (504, 434), (530, 420), (556, 434), (584, 422)]), OL, 8, t=1.2))
    mouth('pout', curve(M([(482, 434), (520, 420), (558, 434)]), OL, 8) + curve(M([(502, 452), (520, 446), (538, 452)]), OL, 5))

    # ---------------- hair under the cap + cap
    fr = [(336, 196), (486, 188), (506, 236), (492, 270, 'c'), (474, 246), (432, 236), (398, 246), (376, 270), (364, 312),
          (360, 360, 'c'), (346, 332), (336, 280)]
    rt = [(636, 190), (692, 198), (696, 252), (682, 304, 'c'), (670, 264), (650, 240)]
    R.part('hair_front', shape(fr, HAIR, OL, SW, t=0.9) + shape(rt, HAIR, OL, SW, t=0.9), pivot=(505, 300), parent='head', z=7.5)

    dome = [(328, 216, 'c'), (322, 150), (360, 96), (430, 64), (510, 56), (590, 72), (650, 112), (686, 160), (694, 202, 'c'),
            (600, 192), (500, 198), (400, 208)]
    dd = spline(dome)
    back = clipped(dd, shape([(280, 40), (438, 56), (420, 96), (404, 150), (398, 230), (280, 240)], CAP_B, OL, 6))
    tree = poly([(556, 86), (578, 112), (568, 112), (590, 138), (578, 138), (600, 164), (566, 164), (566, 180), (546, 180),
                 (546, 164), (512, 164), (534, 138), (522, 138), (544, 112), (534, 112)], CAP_B)
    brim = ell(640, 216, 168, 32, CAP_B, OL, SW, rot=4) + curve([(520, 236), (640, 242), (760, 236)], CAP_BD, 5)
    R.part('hat', brim + path(dd, CAP_W, OL, SW) + back + tree + path(dd, None, OL, SW), pivot=(505, 210), parent='head', z=7.8)

    # ---------------- brows (thin; drawn over hair/cap like in the show)
    def brow(var, svg): R.part('brow_' + var, svg, (505, 236), 'head', 8.2, grp='brows', var=var, bone='brows')
    brow('neutral', curve([(404, 248), (440, 238), (474, 240)], OL, 7) + curve([(536, 236), (570, 232), (606, 240)], OL, 7))
    brow('angry', curve([(398, 232), (490, 262)], OL, 10) + curve([(522, 260), (612, 228)], OL, 10))
    brow('sad', curve([(396, 258), (440, 238), (488, 230)], OL, 9) + curve([(524, 228), (572, 234), (616, 252)], OL, 9))
    brow('up', curve([(400, 232), (444, 216), (488, 228)], OL, 9) + curve([(522, 226), (568, 212), (612, 226)], OL, 9))
    brow('none', '')

    R.anchor('head_top', 'head', 505, 58)
    R.anchor('face', 'head', 510, 330)
    R.anchor('mouth', 'head', MP[0], MP[1])
    R.anchor('chest', 'body', 500, 600)
    R.anchor('feet', 'body', 500, 962)

    R.mouths = dict(closed='smile', small='small', open='open', wide='wide', o='o', ee='ee', rest='neutral')
    R.poses = {
        # arm angles: L raises with +, R raises with -
        'rest': {'armL': (10,), 'armR': (-10,), 'foreL': (5,), 'foreR': (-5,)},
        'cheer': {'armL': (130,), 'armR': (-130,), 'foreL': (14,), 'foreR': (-14,)},
        'open': {'armL': (112,), 'armR': (-118,), 'foreL': (14,), 'foreR': (-18,)},
        'point': {'armR': (-96,), 'foreR': (-4,), 'armL': (28,), 'foreL': (70,)},
        'pointL': {'armL': (96,), 'foreL': (4,), 'armR': (-28,), 'foreR': (-70,)},
        'hips': {'armL': (42,), 'foreL': (-100,), 'armR': (-42,), 'foreR': (100,)},
        'shrug': {'armL': (50,), 'foreL': (80,), 'armR': (-50,), 'foreR': (-80,), 'head': (6,)},
        'think': {'armR': (-30,), 'foreR': (-130,), 'armL': (20,), 'foreL': (60,), 'head': (-6,)},
        'hug': {'armL': (60,), 'foreL': (-90,), 'armR': (-60,), 'foreR': (90,)},
        'up1': {'armR': (-165,), 'foreR': (-8,), 'armL': (20,), 'foreL': (20,)},
        'ow': {'armL': (40,), 'foreL': (-120,), 'armR': (-40,), 'foreR': (120,), 'head': (-5, 0, 6), 'body': (0, 0, 0, 1.02, 0.97)},
        'sad': {'armL': (6,), 'armR': (-6,), 'head': (0, 0, 14), 'body': (0, 0, 0, 1, 0.98)},
        'kick': {'legL': (38,), 'shinL': (70,)},
        'punch': {'armR': (-92,), 'foreR': (0,), 'armL': (40,), 'foreL': (-110,), 'body': (6,)},
    }
    R.emo = {
        'happy': dict(mouth='grin', brows='up'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='grin', brows='up'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smile'),
        'uneasy': dict(brows='sad', mouth='wavy'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
        'pout': dict(brows='angry', mouth='pout'), 'determined': dict(brows='angry', mouth='neutral'),
    }
    return R
