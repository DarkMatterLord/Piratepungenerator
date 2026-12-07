"""Grunkle Stan Pines (Mr. Mystery outfit) - code-drawn puppet rig (front 3/4 view, facing right)."""
import math
from rig import *

OL = '#1c1412'; SW = 8
SKIN = '#f9cdb0'; SKIN_D = '#e0a98c'; NOSE = '#ee8f80'; STUB = '#a6a5ab'; STUB_D = '#8c8b92'; HAIR = '#c6c5ca'; HAIR_D = '#9d9ca3'
SUIT = '#413d3c'; SUIT_L = '#4e4a49'; SUIT_D = '#2c2928'; SHIRT = '#f5f3ef'; TIE = '#8e2233'; TIE_D = '#6d1826'
FEZ = '#8c2535'; FEZ_D = '#6f1b29'; GOLD = '#e6b53e'; SHOE = '#8b5a3c'; SHOE_D = '#5f3b26'
MOUTH = '#6a1f2a'; TONGUE = '#e0707a'; TEETH = '#f6f0cc'; FRAME = '#1b181a'; BROW = '#2b2628'


def xf(pts, k=1.0, c=(0, 0), d=(0, 0)):
    """scale points by k about c, then shift by d (keeps the 'c' corner flags)"""
    return [(c[0] + (p[0] - c[0]) * k + d[0], c[1] + (p[1] - c[1]) * k + d[1]) + tuple(p[2:]) for p in pts]


def hand(cx, cy, side, k=1.0):
    """big open hand hanging down from the wrist at (cx, cy). side=+1: thumb to +x"""
    segs = [capsule_d((cx, cy + 2 * k), (cx, cy + 20 * k), 42 * k, 46 * k)]
    for i, a in enumerate((-33, -11, 11, 33)):
        ar = math.radians(90 + a)
        L = (28 if i in (1, 2) else 22) * k
        x0, y0 = cx + math.cos(ar) * 10 * k, cy + 22 * k
        segs.append(capsule_d((x0, y0), (x0 + math.cos(ar) * L, y0 + math.sin(ar) * L), 17 * k, 16 * k))
    tx = cx + side * 18 * k
    segs.append(capsule_d((tx, cy + 6 * k), (tx + side * 20 * k, cy + 20 * k), 17 * k, 16 * k))
    return ''.join(path(d, OL, OL, 13) for d in segs) + ''.join(path(d, SKIN) for d in segs)


def scale_head(R, k, c):
    """enlarge the head (every part hanging off 'head', their pivots and anchors) by k about point c"""
    def on_head(name):
        while name:
            if name == 'head': return True
            name = R.parts[name].parent
        return False
    tf = 'translate(%.2f %.2f) scale(%.4f)' % (c[0] * (1 - k), c[1] * (1 - k), k)
    for p in R.order:
        if on_head(p.name):
            p.svg = g(p.svg, tf=tf)
            p.pivot = (c[0] + (p.pivot[0] - c[0]) * k, c[1] + (p.pivot[1] - c[1]) * k)
    for n, (part, x, y) in list(R.anch.items()):
        if on_head(part): R.anch[n] = (part, c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k)


def toothy(clip_d, top, bot, xs=(), y0=0, y1=0):
    band = shape(top + bot[::-1], TEETH, OL, 4, t=0.8)
    return clipped(clip_d, band + ''.join(curve([(x, y0), (x + 2, y1)], OL, 3) for x in xs))


def build():
    R = Rig('stan', canvas=(1400, 1310), ground=(600, 1150), height=1066, kind='human', origin=(100, 60))
    R.meta['facecrop'] = (420, 100, 1020, 660)
    R.meta['bodycrop'] = (90, 80, 1310, 1260)

    # ---------------- body (root): black suit jacket, white shirt, red string tie
    torso = [(442, 424), (506, 400), (694, 400), (758, 424), (790, 476), (802, 600), (796, 720), (780, 814, 'c'), (600, 826),
             (420, 814, 'c'), (404, 720), (398, 600), (410, 476)]
    td = spline(torso)
    CX = 612
    shirt = poly([(CX - 116, 470), (CX + 116, 470), (CX, 700)], SHIRT, OL, 6)
    lapL = poly([(CX - 116, 470), (CX - 176, 476), (CX - 160, 552), (CX - 116, 584), (CX - 138, 602), (CX, 710)], SUIT_L, OL, 6)
    lapR = poly([(CX + 116, 470), (CX + 170, 476), (CX + 158, 552), (CX + 116, 584), (CX + 138, 602), (CX, 710)], SUIT_L, OL, 6)
    front = curve([(CX, 710), (CX + 4, 774), (CX - 8, 822)], OL, 6) + circ(CX + 24, 742, 9, SUIT_D, OL, 4)
    pocket = curve([(690, 600), (760, 592)], SUIT_D, 5)
    # string tie: bow + two hanging ribbons
    tails = shape([(CX - 12, 566, 'c'), (CX + 2, 566, 'c'), (CX - 10, 668, 'c'), (CX - 34, 660, 'c')], TIE, OL, 5, t=0.3) + \
        shape([(CX + 2, 566, 'c'), (CX + 16, 566, 'c'), (CX + 38, 656, 'c'), (CX + 14, 668, 'c')], TIE, OL, 5, t=0.3)
    bow = shape([(CX - 8, 560), (CX - 50, 536), (CX - 92, 548), (CX - 80, 590), (CX - 40, 592)], TIE, OL, 5) + \
        shape([(CX + 8, 560), (CX + 50, 536), (CX + 92, 548), (CX + 80, 590), (CX + 40, 592)], TIE, OL, 5) + \
        ell(CX, 566, 15, 17, TIE, OL, 5) + curve([(CX - 70, 562), (CX - 40, 566)], TIE_D, 4) + curve([(CX + 70, 562), (CX + 40, 566)], TIE_D, 4)
    R.part('body', path(td, SUIT, OL, SW) + clipped(td, shirt + lapL + lapR + front + pocket + tails + bow) + path(td, None, OL, SW),
           pivot=(600, 840), parent=None, z=3.0)
    # trousers: hips outline below / fill above the leg layers so they read as one piece
    hips = [(424, 790, 'c'), (776, 790, 'c'), (740, 900, 'c'), (614, 904, 'c'), (600, 872, 'c'), (586, 904, 'c'), (460, 900, 'c')]
    hd = spline(hips, True, 0.5)
    R.part('hips_o', path(hd, OL, OL, 2 * SW), pivot=(600, 840), parent='body', z=0.98)
    R.part('hips', path(hd, SUIT) + curve([(600, 850), (600, 904)], OL, 6), pivot=(600, 840), parent='body', z=1.12)

    # ---------------- legs (short, thick trousers; brown shoes)
    for s, x in (('L', 524), ('R', 676)):
        limb(R, 'leg' + s, (x, 850), (x, 960), 112, 98, SUIT, OL, (x, 856), 'body', 1.0, sw=SW)
        shoe = shape([(x - 50, 1104), (x - 34, 1078), (x + 20, 1076), (x + 58, 1094), (x + 96, 1112), (x + 106, 1134), (x + 92, 1150),
                      (x - 44, 1150), (x - 56, 1130)], SHOE, OL, 6) + curve([(x - 52, 1136), (x + 20, 1138), (x + 102, 1134)], SHOE_D, 5)
        limb(R, 'shin' + s, (x, 960), (x, 1064), 98, 86, SUIT, OL, (x, 960), 'leg' + s, 1.02, sw=SW, under=shoe)

    # ---------------- arms (suit sleeves, white cuffs, big hands; hang straight down in the neutral design)
    for s, x, sd in (('L', 428, 1), ('R', 772, -1)):
        ex = x - sd * 8; wx = x - sd * 12
        limb(R, 'arm' + s, (x, 456), (ex, 598), 102, 94, SUIT, OL, (x, 456), 'body', 4.0, sw=SW)
        cuff = rrect(wx - 46, 708, 92, 30, 8, SHIRT, OL, 5)
        limb(R, 'fore' + s, (ex, 598), (wx, 700), 94, 86, SUIT, OL, (ex, 598), 'arm' + s, 4.02, sw=SW,
             under=hand(wx, 746, sd, 1.42), extra=cuff)
        R.anchor('hand' + s, 'fore' + s, wx, 800)

    # ---------------- head
    HP = (606, 500)
    face = [(600, 236), (680, 250), (732, 300), (754, 380), (752, 450), (714, 506), (622, 532), (540, 520), (490, 472),
            (476, 400), (486, 320), (520, 256)]
    fd = spline(face)
    stub = clipped(fd, shape([(440, 380), (520, 376), (576, 392), (640, 400), (704, 388), (780, 366), (790, 570), (440, 570)], STUB))
    R.part('head', path(fd, SKIN, OL, SW) + stub + path(fd, None, OL, SW), pivot=HP, parent='body', z=6.0)
    R.part('hair_b', shape([(530, 240), (486, 262), (462, 300, 'c'), (478, 312), (458, 350, 'c'), (500, 350), (530, 300)], HAIR, OL, 6, t=0.8),
           pivot=HP, parent='head', z=5.4)
    R.part('ear', ell(434, 362, 42, 54, SKIN, OL, SW, rot=-8) + curve([(420, 338), (440, 356), (432, 386)], OL, 5)
           + curve([(440, 356), (454, 360)], OL, 4), (470, 362), 'head', 5.8)
    side = shape([(496, 262, 'c'), (544, 258, 'c'), (540, 300), (524, 338, 'c'), (530, 356), (512, 384, 'c'), (480, 392), (478, 330), (484, 292)],
                 HAIR, OL, 6, t=0.8)
    R.part('hair_side', clipped(fd, side) + shape([(716, 262, 'c'), (742, 290), (744, 322, 'c'), (728, 300)], HAIR, OL, 5, t=0.8),
           pivot=HP, parent='head', z=6.1)

    # eyes (behind the glasses)
    eL, eR, er = (582, 320), (664, 318), 29
    EP = (622, 319)
    rings = circ(eL[0], eL[1], er, None, OL, 6) + circ(eR[0], eR[1], er, None, OL, 6)
    R.part('eyeW', circ(eL[0], eL[1], er, '#ffffff') + circ(eR[0], eR[1], er, '#ffffff'), EP, 'head', 6.5,
           grp='eyes', var=('open', 'half'), tag='eyeW', bone='eyes')
    R.part('pupils', circ(eL[0] + 7, eL[1] + 2, 8.5, '#16110f') + circ(eR[0] - 3, eR[1] + 2, 8.5, '#16110f'), EP,
           'head', 6.6, grp='eyes', var=('open', 'half'), clip='eyeW', bone='pupils')
    R.part('eyeO', rings, EP, 'head', 6.7, grp='eyes', var='open', bone='eyes')
    lid = clipped('M540,270H710V316H540Z', circ(eL[0], eL[1], er, SKIN) + circ(eR[0], eR[1], er, SKIN))
    R.part('eyeH', lid + rings + curve([(eL[0] - 28, 316), (eL[0] + 28, 315)], OL, 6) + curve([(eR[0] - 28, 315), (eR[0] + 28, 314)], OL, 6),
           EP, 'head', 6.7, grp='eyes', var='half', bone='eyes')
    R.part('eyeB', curve([(554, 320), (582, 334), (610, 320)], OL, 7) + curve([(636, 318), (664, 332), (692, 318)], OL, 7),
           EP, 'head', 6.7, grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', curve([(554, 332), (582, 306), (610, 332)], OL, 8) + curve([(636, 330), (664, 304), (692, 330)], OL, 8),
           EP, 'head', 6.7, grp='eyes', var='happy', bone='eyes')

    # square glasses
    gl = curve([(536, 300), (484, 312)], FRAME, 9) + curve([(620, 302), (632, 301)], FRAME, 10) + \
        rrect(534, 280, 88, 78, 14, None, FRAME, 10) + rrect(630, 278, 84, 78, 14, None, FRAME, 10)
    R.part('glasses', gl, EP, 'head', 7.2)
    nose = shape([(636, 330), (668, 338), (700, 374), (704, 412), (682, 438), (650, 436), (626, 410), (624, 362)], NOSE, OL, 7)
    R.part('nose', nose, (650, 370), 'head', 7.4)

    # ---------------- mouths
    MP = (628, 462)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.9, grp='mouth', var=var, bone='mouth')

    grin = [(528, 428, 'c'), (580, 444), (640, 448), (694, 434), (736, 404, 'c'), (730, 448), (700, 484), (640, 500), (580, 494),
            (540, 464)]
    gd = spline(grin)
    mouth('grin', path(gd, TEETH) + clipped(gd, curve([(532, 462), (590, 478), (650, 480), (700, 466), (734, 440)], OL, 4)
                                              + ''.join(curve([(x, 420), (x + 3, 510)], OL, 3) for x in (566, 604, 642, 680, 712)))
          + path(gd, None, OL, 7) + curve([(516, 416), (530, 432)], OL, 6) + curve([(744, 390), (734, 408)], OL, 6))
    mouth('smirk', curve([(548, 458), (600, 470), (660, 466), (716, 436)], OL, 8) + curve([(724, 424), (712, 440)], OL, 6))
    mouth('smile', curve([(540, 446), (588, 468), (640, 472), (692, 460), (730, 430)], OL, 8)
          + curve([(530, 436), (544, 450)], OL, 6) + curve([(738, 420), (726, 434)], OL, 6))
    op = [(550, 444, 'c'), (630, 456), (712, 438, 'c'), (704, 480), (668, 504), (624, 508), (578, 498), (556, 474)]
    od = spline(op)
    mouth('open', path(od, MOUTH) + clipped(od, ell(634, 506, 44, 18, TONGUE))
          + toothy(od, [(550, 444), (630, 456), (712, 438)], [(553, 464), (630, 476), (709, 458)], (592, 630, 668), 440, 480)
          + path(od, None, OL, 7))
    wd = [(542, 436, 'c'), (630, 448), (720, 430, 'c'), (718, 486), (684, 516), (628, 524), (574, 512), (546, 480)]
    wdd = spline(wd)
    mouth('wide', path(wdd, MOUTH) + clipped(wdd, ell(634, 520, 52, 22, TONGUE))
          + toothy(wdd, [(542, 436), (630, 448), (720, 430)], [(544, 458), (630, 470), (719, 452)], (590, 630, 670), 432, 474)
          + path(wdd, None, OL, 7))
    sm = [(576, 450, 'c'), (630, 458), (686, 446, 'c'), (676, 478), (630, 490), (586, 480)]
    smd = spline(sm)
    mouth('small', path(smd, MOUTH) + clipped(smd, ell(634, 490, 30, 12, TONGUE))
          + toothy(smd, [(576, 450), (630, 458), (686, 446)], [(578, 464), (630, 472), (684, 460)]) + path(smd, None, OL, 7))
    mouth('o', ell(634, 474, 24, 28, MOUTH, OL, 7) + clipped(spline([(610, 474), (634, 446), (658, 474), (634, 502)]),
                                                               ell(634, 502, 19, 10, TONGUE)))
    ee = [(538, 440, 'c'), (630, 454), (724, 430, 'c'), (712, 478), (630, 498), (552, 484)]
    eed = spline(ee)
    mouth('ee', path(eed, TEETH) + clipped(eed, curve([(542, 466), (630, 478), (720, 456)], OL, 4)
                                             + ''.join(curve([(x, 430), (x + 2, 504)], OL, 3) for x in (580, 616, 652, 688)))
          + path(eed, None, OL, 7))
    mouth('sad', curve([(560, 486), (630, 462), (704, 478)], OL, 8) + curve([(552, 494), (562, 482)], OL, 6))
    mouth('pout', curve([(588, 478), (630, 462), (674, 474)], OL, 8) + curve([(612, 496), (632, 490), (652, 496)], OL, 5))
    mouth('wavy', curve([(556, 474), (584, 462), (612, 478), (642, 462), (672, 476), (704, 462)], OL, 8, t=1.2))

    # ---------------- fez
    fez = [(514, 268, 'c'), (530, 130, 'c'), (602, 114), (674, 128, 'c'), (698, 258, 'c'), (606, 286)]
    fzd = spline(fez, True, 0.8)
    sym = path('M632,170 A32,32 0 1 0 632,214 L606,192 Z', GOLD, '#b98a1e', 3) + \
        poly([(626, 192), (664, 172), (656, 192), (664, 212)], GOLD, '#b98a1e', 3)
    tassel = curve([(598, 118), (560, 112), (518, 124)], OL, 9) + circ(512, 124, 13, FRAME, OL, 5) + \
        shape([(494, 136, 'c'), (526, 138, 'c'), (514, 236), (492, 250), (468, 240)], FRAME, OL, 6, t=0.7) + \
        poly([(492, 150), (526, 153), (524, 168), (490, 165)], GOLD, OL, 4)
    R.part('fez', path(fzd, FEZ, OL, SW) + clipped(fzd, curve([(516, 252), (606, 270), (694, 244)], FEZ_D, 6)) + sym + tassel,
           pivot=(606, 270), parent='head', z=7.8)

    # ---------------- brows (thick, over the glasses / fez edge)
    def brow(var, svg): R.part('brow_' + var, svg, (622, 266), 'head', 8.2, grp='brows', var=var, bone='brows')
    brow('neutral', curve([(532, 268), (572, 258), (612, 272)], BROW, 15) + curve([(634, 270), (672, 254), (712, 262)], BROW, 15))
    brow('angry', curve([(530, 254), (574, 262), (616, 284)], BROW, 16) + curve([(632, 282), (672, 258), (714, 248)], BROW, 16))
    brow('sad', curve([(528, 282), (566, 262), (610, 254)], BROW, 15) + curve([(636, 252), (678, 256), (716, 274)], BROW, 15))
    brow('up', curve([(530, 256), (572, 238), (612, 250)], BROW, 15) + curve([(634, 248), (674, 232), (714, 246)], BROW, 15))

    R.anchor('head_top', 'head', 600, 114)
    R.anchor('face', 'head', 625, 380)
    R.anchor('mouth', 'head', MP[0], MP[1])
    R.anchor('chest', 'body', 600, 620)
    R.anchor('feet', 'body', 600, 1150)

    scale_head(R, 1.07, (606, 520))

    R.mouths = dict(closed='smirk', small='small', open='open', wide='wide', o='o', ee='ee', rest='grin')
    R.poses = {
        # arm angles: L raises with +, R raises with -
        'rest': {'armL': (8,), 'armR': (-8,), 'foreL': (4,), 'foreR': (-4,)},
        'cheer': {'armL': (138,), 'armR': (-138,), 'foreL': (14,), 'foreR': (-14,)},
        'open': {'armL': (108,), 'armR': (-112,), 'foreL': (16,), 'foreR': (-20,)},
        'point': {'armR': (-94,), 'foreR': (-4,), 'armL': (24,), 'foreL': (60,)},
        'pointL': {'armL': (94,), 'foreL': (4,), 'armR': (-24,), 'foreR': (-60,)},
        'hips': {'armL': (44,), 'foreL': (-78,), 'armR': (-44,), 'foreR': (78,)},
        'shrug': {'armL': (44,), 'foreL': (84,), 'armR': (-44,), 'foreR': (-84,), 'head': (6,)},
        'think': {'armR': (-26,), 'foreR': (-128,), 'armL': (16,), 'foreL': (50,), 'head': (-6,)},
        'plead': {'armL': (30,), 'foreL': (78,), 'armR': (-36,), 'foreR': (-72,), 'head': (4, 0, 4)},
        'grab': {'armR': (-82,), 'foreR': (-12,), 'armL': (-58,), 'foreL': (-30,), 'body': (5,), 'head': (-3,)},
        'present': {'armR': (-120,), 'foreR': (-24,), 'armL': (40,), 'foreL': (-98,)},
        'up1': {'armR': (-160,), 'foreR': (-8,), 'armL': (20,), 'foreL': (20,)},
        'sad': {'armL': (5,), 'armR': (-5,), 'head': (0, 0, 14), 'body': (0, 0, 0, 1, 0.98)},
        'kick': {'legL': (34,), 'shinL': (60,)},
        'punch': {'armR': (-92,), 'foreR': (0,), 'armL': (40,), 'foreL': (-110,), 'body': (6,)},
    }
    R.emo = {
        'happy': dict(mouth='grin'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='grin', brows='up'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smirk'),
        'uneasy': dict(brows='sad', mouth='wavy'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
        'grumpy': dict(brows='angry', mouth='sad'), 'pout': dict(brows='angry', mouth='pout'),
    }
    return R
