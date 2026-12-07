"""Robbie Valentino - code-drawn puppet rig (front 3/4 view, facing right).

Default look is bored/sulky: half-lidded eyes (R.default['eyes'] == 'half') and a flat frown.
The 'slouch' pose puts both hands in the hoodie pocket (the pocket flap is drawn over the hands).
"""
import math
from rig import *

OL = '#141118'; SW = 7
SKIN = '#fbe1d2'; SKIN_D = '#e3b9a8'; NOSE = '#f2a0a6'; HAIR = '#2f2e36'; HAIR_L = '#4a4954'
HOOD = '#3d3c41'; HOOD_L = '#4c4b51'; HOOD_D = '#2a292d'; HEART = '#cf3530'; HEART_D = '#8f1f1f'
JEAN = '#7a7896'; JEAN_L = '#a9a7c2'; JEAN_D = '#5d5b76'; SHOE = '#26252b'
MOUTH = '#6a1f2a'; TONGUE = '#e0707a'; TEETH = '#fbfaf2'; ACNE = '#e2776f'


def hand(cx, cy, side, k=1.0):
    """open hand hanging down from the wrist at (cx, cy). side=+1: thumb to +x"""
    segs = [capsule_d((cx, cy + 2 * k), (cx, cy + 20 * k), 40 * k, 44 * k)]
    for i, a in enumerate((-34, -12, 10, 32)):
        ar = math.radians(90 + a)
        L = (32 if i in (1, 2) else 26) * k
        x0, y0 = cx + math.cos(ar) * 9 * k, cy + 22 * k
        segs.append(capsule_d((x0, y0), (x0 + math.cos(ar) * L, y0 + math.sin(ar) * L), 14 * k, 13 * k))
    tx = cx + side * 17 * k
    segs.append(capsule_d((tx, cy + 8 * k), (tx + side * 20 * k, cy + 20 * k), 14 * k, 13 * k))
    return ''.join(path(d, OL, OL, 11) for d in segs) + ''.join(path(d, SKIN) for d in segs)


def heart_d(cx, cy, s):
    return ('M%.1f,%.1f C%.1f,%.1f %.1f,%.1f %.1f,%.1f C%.1f,%.1f %.1f,%.1f %.1f,%.1fZ' %
            (cx, cy + 0.95 * s, cx - 1.5 * s, cy - 0.05 * s, cx - 0.75 * s, cy - 1.15 * s, cx, cy - 0.38 * s,
             cx + 0.75 * s, cy - 1.15 * s, cx + 1.5 * s, cy - 0.05 * s, cx, cy + 0.95 * s))


def toothy(clip_d, top, bot, xs=(), y0=0, y1=0):
    band = shape(top + bot[::-1], TEETH, OL, 4, t=0.8)
    return clipped(clip_d, band + ''.join(curve([(x, y0), (x + 2, y1)], OL, 3) for x in xs))


def build():
    R = Rig('robbie', canvas=(1400, 1310), ground=(600, 1150), height=1066, kind='human', origin=(100, 60))
    R.meta['facecrop'] = (480, 110, 980, 590)
    R.meta['bodycrop'] = (150, 80, 1250, 1260)

    # ---------------- body (root): black hoodie with the stitched broken heart
    torso = [(512, 444), (564, 424), (658, 424), (710, 444), (724, 520), (728, 660), (724, 764, 'c'), (611, 774), (498, 764, 'c'),
             (494, 660), (498, 520)]
    td = spline(torso)
    hx, hy, hs = 598, 572, 46
    hdd = heart_d(hx, hy, hs)
    crack = [(hx, hy - 0.38 * hs), (hx - 9, hy - 2), (hx + 9, hy + 12), (hx - 7, hy + 26), (hx, hy + 0.95 * hs)]
    heart = path(hdd, HEART, OL, 5) + poly(crack, None, HOOD, 9, closed=False) + poly(crack, None, OL, 3, closed=False) + \
        ''.join(curve([(x - 9, y - 3), (x + 9, y + 3)], HEART_D, 3) for x, y in ((hx - 4, hy - 8), (hx + 1, hy + 6), (hx - 1, hy + 20)))
    hem = clipped(td, curve([(490, 746), (611, 754), (732, 746)], HOOD_D, 6))
    strings = curve([(592, 468), (588, 520), (590, 548)], '#c9c8cf', 5) + curve([(634, 468), (640, 520), (636, 544)], '#c9c8cf', 5)
    hood = shape([(516, 452), (530, 408), (580, 388), (650, 388), (700, 408), (712, 452), (680, 478), (611, 486), (544, 478)], HOOD_L, OL, SW)
    R.part('body', path(td, HOOD, OL, SW) + hem + heart + hood + strings, pivot=(611, 780), parent=None, z=3.0)
    # kangaroo pocket (above the arms, so hands can slide into it)
    pk = [(556, 656, 'c'), (666, 656, 'c'), (696, 742, 'c'), (526, 742, 'c')]
    R.part('pocket', shape(pk, HOOD, OL, 6, t=0.3) + curve([(556, 656), (538, 716)], HOOD_D, 4) + curve([(666, 656), (684, 716)], HOOD_D, 4),
           pivot=(611, 780), parent='body', z=4.6)
    # skinny jeans: hips outline below / fill above the leg layers so they read as one piece
    hips = [(504, 744, 'c'), (718, 744, 'c'), (694, 840, 'c'), (622, 846, 'c'), (611, 818, 'c'), (600, 846, 'c'), (528, 840, 'c')]
    hd = spline(hips, True, 0.5)
    R.part('hips_o', path(hd, OL, OL, 2 * SW), pivot=(611, 780), parent='body', z=0.98)
    R.part('hips', path(hd, JEAN) + curve([(611, 800), (611, 846)], OL, 5), pivot=(611, 780), parent='body', z=1.12)

    # ---------------- legs (long and thin, rolled cuffs, black sneakers)
    for s, x in (('L', 566), ('R', 656)):
        rip = (curve([(x - 18, 884), (x + 2, 878), (x + 16, 886)], JEAN_L, 7) + curve([(x - 12, 897), (x + 10, 893)], JEAN_L, 5)) if s == 'L' else ''
        limb(R, 'leg' + s, (x, 800), (x, 930), 64, 52, JEAN, OL, (x, 806), 'body', 1.0, extra=rip)
        shoe = shape([(x - 34, 1100), (x - 20, 1074), (x + 22, 1076), (x + 54, 1098), (x + 86, 1114), (x + 94, 1134), (x + 84, 1150),
                      (x - 30, 1150), (x - 40, 1128)], SHOE, OL, 6) + \
            curve([(x - 36, 1140), (x + 20, 1142), (x + 90, 1138)], '#ecebef', 7) + curve([(x + 16, 1092), (x + 40, 1104)], '#bdbcc4', 4) + \
            curve([(x + 30, 1084), (x + 54, 1098)], '#bdbcc4', 4)
        cuff = rrect(x - 29, 1042, 58, 30, 7, JEAN_L, OL, 5)
        limb(R, 'shin' + s, (x, 930), (x, 1058), 52, 46, JEAN, OL, (x, 930), 'leg' + s, 1.02, under=shoe, extra=cuff)

    # ---------------- arms (thin hoodie sleeves; hang straight down in the neutral design)
    for s, x, sd in (('L', 508, 1), ('R', 714, -1)):
        ex = x - sd * 6; wx = x - sd * 8
        limb(R, 'arm' + s, (x, 466), (ex, 606), 66, 58, HOOD, OL, (x, 466), 'body', 4.0, sw=SW)
        cuff = rrect(wx - 31, 716, 62, 24, 8, HOOD_L, OL, 5)
        limb(R, 'fore' + s, (ex, 606), (wx, 716), 58, 54, HOOD, OL, (ex, 606), 'arm' + s, 4.02, sw=SW,
             under=hand(wx, 744, sd, 1.0), extra=cuff)
        R.anchor('hand' + s, 'fore' + s, wx, 788)

    # ---------------- head
    HP = (610, 440)
    face = [(596, 170), (664, 182), (714, 232), (732, 300), (726, 376), (696, 430), (648, 460), (600, 454), (546, 420), (510, 358),
            (500, 284), (522, 212)]
    fd = spline(face)
    acne = circ(688, 400, 6, ACNE) + circ(704, 386, 5, ACNE) + circ(676, 420, 5, ACNE)
    R.part('head', path(fd, SKIN, OL, SW) + acne, pivot=HP, parent='body', z=6.0)
    hb = [(520, 140), (468, 200), (450, 290), (444, 364, 'c'), (470, 352), (466, 408, 'c'), (496, 390), (506, 432, 'c'), (536, 392), (552, 300)]
    R.part('hair_b', shape(hb, HAIR, OL, SW, t=0.9), pivot=HP, parent='head', z=5.4)
    ear = ell(500, 326, 27, 36, SKIN, OL, SW, rot=-6) + curve([(490, 312), (502, 326), (496, 344)], OL, 4) + \
        circ(492, 354, 10, '#1a181d', OL, 3) + circ(492, 354, 4, '#55545c') + circ(480, 306, 4, '#1a181d') + circ(478, 320, 4, '#1a181d')
    R.part('ear', ear, (520, 326), 'head', 5.8)

    # eyes: bored half-lids by default
    eL, eR, er = (600, 292), (668, 288), 31
    EP = (634, 290)
    rings = circ(eL[0], eL[1], er, None, OL, 6) + circ(eR[0], eR[1], er, None, OL, 6)
    bags = curve([(eL[0] - 20, eL[1] + 38), (eL[0] + 2, eL[1] + 43), (eL[0] + 22, eL[1] + 38)], SKIN_D, 4) + \
        curve([(eR[0] - 18, eR[1] + 38), (eR[0] + 4, eR[1] + 43), (eR[0] + 24, eR[1] + 38)], SKIN_D, 4)
    lid = clipped('M560,250H710V286H560Z', circ(eL[0], eL[1], er, SKIN_D) + circ(eR[0], eR[1], er, SKIN_D))
    R.part('eyeW', circ(eL[0], eL[1], er, '#ffffff') + circ(eR[0], eR[1], er, '#ffffff'), EP, 'head', 6.5,
           grp='eyes', var=('half', 'open'), tag='eyeW', bone='eyes')
    R.part('pupils', circ(eL[0] + 9, eL[1] + 7, 8.5, '#16110f') + circ(eR[0] + 5, eR[1] + 7, 8.5, '#16110f'), EP,
           'head', 6.6, grp='eyes', var=('half', 'open'), clip='eyeW', bone='pupils')
    R.part('eyeH', bags + lid + rings + curve([(eL[0] - 31, 286), (eL[0] + 31, 285)], OL, 6) + curve([(eR[0] - 31, 285), (eR[0] + 31, 284)], OL, 6),
           EP, 'head', 6.7, grp='eyes', var='half', bone='eyes')
    R.part('eyeO', bags + rings, EP, 'head', 6.7, grp='eyes', var='open', bone='eyes')
    R.part('eyeB', bags + curve([(570, 292), (600, 306), (630, 292)], OL, 7) + curve([(640, 288), (668, 302), (698, 288)], OL, 7),
           EP, 'head', 6.7, grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', curve([(570, 304), (600, 278), (630, 304)], OL, 8) + curve([(640, 300), (668, 274), (698, 300)], OL, 8),
           EP, 'head', 6.7, grp='eyes', var='happy', bone='eyes')

    # ---------------- mouths (default: flat sulky frown)
    MP = (636, 408)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.9, grp='mouth', var=var, bone='mouth')

    mouth('flat', curve([(594, 414), (628, 402), (668, 406)], OL, 7) + curve([(586, 422), (596, 410)], OL, 5))
    mouth('smirk', curve([(596, 404), (630, 414), (664, 408), (688, 390)], OL, 7) + curve([(694, 382), (684, 394)], OL, 5))
    mouth('smile', curve([(590, 398), (616, 414), (644, 418), (672, 410), (692, 392)], OL, 7) + curve([(584, 390), (594, 402)], OL, 5))
    op = [(592, 398, 'c'), (638, 404), (684, 394, 'c'), (678, 422), (656, 438), (630, 440), (606, 432), (596, 416)]
    od = spline(op)
    mouth('open', path(od, MOUTH) + clipped(od, ell(640, 440, 26, 11, TONGUE))
          + toothy(od, [(592, 398), (638, 404), (684, 394)], [(594, 410), (638, 416), (682, 406)]) + path(od, None, OL, 6))
    wd = [(586, 392, 'c'), (638, 398), (690, 388, 'c'), (688, 426), (666, 446), (632, 450), (602, 440), (588, 420)]
    wdd = spline(wd)
    mouth('wide', path(wdd, MOUTH) + clipped(wdd, ell(640, 448, 30, 13, TONGUE))
          + toothy(wdd, [(586, 392), (638, 398), (690, 388)], [(588, 406), (638, 412), (689, 402)]) + path(wdd, None, OL, 6))
    sm = [(606, 402, 'c'), (638, 406), (672, 398, 'c'), (666, 420), (638, 428), (612, 422)]
    smd = spline(sm)
    mouth('small', path(smd, MOUTH) + clipped(smd, ell(640, 428, 18, 8, TONGUE)) + path(smd, None, OL, 6))
    mouth('o', ell(640, 414, 15, 19, MOUTH, OL, 6) + clipped(spline([(625, 414), (640, 395), (655, 414), (640, 433)]),
                                                               ell(640, 432, 11, 7, TONGUE)))
    ee = [(588, 396, 'c'), (638, 404), (692, 390, 'c'), (684, 422), (638, 434), (596, 426)]
    eed = spline(ee)
    mouth('ee', path(eed, TEETH) + clipped(eed, curve([(590, 412), (638, 420), (690, 406)], OL, 3)
                                             + ''.join(curve([(x, 388), (x + 2, 438)], OL, 3) for x in (614, 640, 666)))
          + path(eed, None, OL, 6))
    mouth('sad', curve([(596, 426), (636, 406), (676, 418)], OL, 7) + curve([(590, 432), (598, 422)], OL, 5))
    gr = [(586, 394, 'c'), (638, 406), (694, 386, 'c'), (690, 416), (664, 438), (632, 442), (602, 430)]
    grd = spline(gr)
    mouth('grin', path(grd, TEETH) + clipped(grd, curve([(590, 414), (638, 424), (690, 408)], OL, 3)
                                               + ''.join(curve([(x, 386), (x + 2, 446)], OL, 3) for x in (614, 640, 666)))
          + path(grd, None, OL, 6) + curve([(700, 378), (692, 390)], OL, 5))
    mouth('pout', curve([(606, 420), (636, 406), (668, 416)], OL, 7) + curve([(624, 434), (638, 430), (652, 434)], OL, 5))
    mouth('wavy', curve([(590, 414), (608, 406), (626, 418), (646, 406), (664, 416), (684, 406)], OL, 7, t=1.2))

    # ---------------- brows (thin, tucked under the fringe)
    def brow(var, svg): R.part('brow_' + var, svg, (634, 248), 'head', 7.5, grp='brows', var=var, bone='brows')
    brow('neutral', curve([(572, 252), (602, 246), (630, 252)], OL, 7) + curve([(642, 250), (670, 244), (698, 250)], OL, 7))
    brow('angry', curve([(568, 236), (630, 262)], OL, 9) + curve([(642, 262), (700, 238)], OL, 9))
    brow('sad', curve([(566, 262), (598, 246), (632, 240)], OL, 8) + curve([(642, 240), (672, 244), (700, 260)], OL, 8))
    brow('up', curve([(570, 240), (600, 226), (630, 238)], OL, 8) + curve([(642, 236), (670, 224), (698, 236)], OL, 8))

    # ---------------- long black hair: tall dome, side lock by the ear, big fringe curtain over the far eye
    hf = [(492, 270), (478, 214), (466, 174, 'c'), (494, 162), (488, 116, 'c'), (524, 124), (538, 84, 'c'), (574, 100), (640, 88),
          (712, 108), (762, 158), (784, 240), (782, 320), (760, 410, 'c'), (728, 352), (694, 304), (664, 260), (628, 222),
          (596, 200, 'c'), (572, 236), (548, 282), (530, 330), (520, 376, 'c'), (508, 326), (496, 296)]
    shine = curve([(560, 150), (620, 128), (690, 142)], HAIR_L, 6) + curve([(700, 200), (740, 260), (752, 330)], HAIR_L, 5) + \
        curve([(520, 230), (510, 290)], HAIR_L, 5)
    R.part('hair_front', shape(hf, HAIR, OL, SW, t=0.9) + shine, pivot=(620, 250), parent='head', z=7.6)
    nose = shape([(652, 306), (694, 310), (730, 332), (744, 362), (730, 388), (698, 394), (666, 380), (648, 346)], NOSE, OL, 6)
    R.part('nose', nose, (670, 340), 'head', 7.8)

    R.anchor('head_top', 'head', 630, 90)
    R.anchor('face', 'head', 630, 330)
    R.anchor('mouth', 'head', MP[0], MP[1])
    R.anchor('chest', 'body', 611, 600)
    R.anchor('feet', 'body', 600, 1150)

    R.mouths = dict(closed='flat', small='small', open='open', wide='wide', o='o', ee='ee', rest='flat')
    R.poses = {
        # arm angles: L raises with +, R raises with -
        'rest': {'armL': (7,), 'armR': (-7,), 'foreL': (4,), 'foreR': (-4,)},
        'slouch': {'armL': (14,), 'foreL': (-67,), 'armR': (-14,), 'foreR': (67,), 'head': (5, 0, 8), 'body': (2,)},
        'cheer': {'armL': (144,), 'armR': (-144,), 'foreL': (12,), 'foreR': (-12,)},
        'open': {'armL': (110,), 'armR': (-114,), 'foreL': (14,), 'foreR': (-18,)},
        'point': {'armR': (-96,), 'foreR': (-4,), 'armL': (24,), 'foreL': (60,)},
        'pointL': {'armL': (96,), 'foreL': (4,), 'armR': (-24,), 'foreR': (-60,)},
        'hips': {'armL': (42,), 'foreL': (-84,), 'armR': (-42,), 'foreR': (84,)},
        'shrug': {'armL': (46,), 'foreL': (84,), 'armR': (-46,), 'foreR': (-84,), 'head': (6,)},
        'think': {'armR': (-28,), 'foreR': (-130,), 'armL': (14,), 'foreL': (-67,), 'head': (-6,)},
        'rock': {'armR': (-150,), 'foreR': (-16,), 'armL': (30,), 'foreL': (-70,), 'head': (-6,), 'body': (-3,)},
        'up1': {'armR': (-162,), 'foreR': (-8,), 'armL': (20,), 'foreL': (20,)},
        'sad': {'armL': (5,), 'armR': (-5,), 'head': (4, 0, 16), 'body': (0, 0, 0, 1, 0.98)},
        'kick': {'legL': (34,), 'shinL': (60,)},
        'punch': {'armR': (-92,), 'foreR': (0,), 'armL': (40,), 'foreL': (-110,), 'body': (6,)},
    }
    R.emo = {
        'bored': dict(eyes='half', mouth='flat'),
        'happy': dict(eyes='open', mouth='smile', brows='up'), 'smile': dict(mouth='smirk'), 'joy': dict(eyes='happy', mouth='open', brows='up'),
        'wow': dict(eyes='open', mouth='o', brows='up'), 'angry': dict(eyes='open', brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smirk'),
        'uneasy': dict(eyes='open', brows='sad', mouth='wavy'), 'shout': dict(eyes='open', mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(eyes='open', brows='sad', mouth='smile'),
        'pout': dict(brows='angry', mouth='pout'), 'grin': dict(eyes='open', mouth='grin', brows='up'),
    }
    return R
