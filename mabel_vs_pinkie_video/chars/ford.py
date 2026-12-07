"""Stanford "Ford" Pines - code-drawn puppet rig (front 3/4 view, facing right). Six fingers on each hand."""
import math
from rig import *

OL = '#1c1412'; SW = 8
SKIN = '#f9cdb0'; SKIN_D = '#e0a98c'; NOSE = '#ee8f80'; STUB = '#d3b1a0'; HAIR = '#7d7776'; HAIR_D = '#5f5a59'; HAIR_L = '#b9b4b3'
COAT = '#c9ad7f'; COAT_D = '#a98c5f'; COAT_L = '#d6bd92'; SWT = '#a32c36'; SWT_D = '#7f1f29'; STRAP = '#6b4a35'
PANTS = '#46454e'; BOOT = '#2b2223'; BOOT_L = '#4a3c3c'
MOUTH = '#6a1f2a'; TONGUE = '#e0707a'; TEETH = '#f8f5e6'; FRAME = '#1b181a'; BROW = '#3a3435'


def hand6(cx, cy, side, k=1.0):
    """open SIX-fingered hand (5 fingers + thumb) hanging down from the wrist at (cx, cy). side=+1: thumb to +x"""
    segs = [capsule_d((cx, cy + 2 * k), (cx, cy + 20 * k), 46 * k, 52 * k)]
    for i, a in enumerate((-42, -21, 0, 21, 42)):
        ar = math.radians(90 + a)
        L = (30, 34, 36, 34, 28)[i] * k
        x0, y0 = cx + math.cos(ar) * 12 * k, cy + 22 * k
        segs.append(capsule_d((x0, y0), (x0 + math.cos(ar) * L, y0 + math.sin(ar) * L), 15 * k, 14 * k))
    tx = cx + side * 21 * k
    segs.append(capsule_d((tx, cy + 4 * k), (tx + side * 22 * k, cy + 16 * k), 16 * k, 15 * k))
    return ''.join(path(d, OL, OL, 12) for d in segs) + ''.join(path(d, SKIN) for d in segs)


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
    R = Rig('ford', canvas=(1400, 1310), ground=(600, 1150), height=1096, kind='human', origin=(100, 60))
    R.meta['facecrop'] = (400, 90, 1040, 670)
    R.meta['bodycrop'] = (90, 80, 1310, 1260)

    # ---------------- body (root): red turtleneck, bandolier strap, long open trench coat
    swt = poly([(536, 470), (702, 470), (702, 792), (540, 792)], SWT, OL, 6)
    ribs = rrect(540, 764, 162, 30, 6, SWT_D, OL, 5) + ''.join(curve([(x, 770), (x, 788)], SWT, 4) for x in range(556, 700, 16))
    strap = poly([(676, 470), (708, 470), (566, 770), (534, 770)], STRAP, OL, 6)
    neck = rrect(556, 500, 126, 64, 22, SWT, OL, 6) + ''.join(curve([(x, 512), (x + 2, 552)], SWT_D, 4) for x in range(574, 676, 17))
    panL = [(552, 468, 'c'), (478, 480), (436, 506), (424, 600), (420, 760), (416, 900), (410, 1004, 'c'), (496, 1016), (568, 1008, 'c'),
            (566, 900), (562, 790), (558, 700), (556, 600), (552, 520)]
    panR = [(686, 468, 'c'), (748, 480), (786, 506), (794, 600), (798, 760), (802, 900), (808, 1004, 'c'), (744, 1016), (684, 1008, 'c'),
            (680, 900), (680, 790), (682, 700), (684, 600), (686, 520)]
    lapL = poly([(552, 468), (498, 528), (538, 612), (560, 700), (556, 600), (552, 520)], COAT_L, OL, 6)
    lapR = poly([(686, 468), (734, 524), (700, 606), (682, 700), (684, 600), (686, 520)], COAT_L, OL, 6)
    pocket = poly([(708, 660), (760, 656), (762, 676), (710, 680)], COAT_L, OL, 5) + rrect(728, 622, 13, 44, 5, '#2c2a2e', OL, 4)
    sidep = curve([(440, 868), (516, 874)], COAT_D, 6) + curve([(716, 874), (786, 868)], COAT_D, 6)
    seams = curve([(566, 1000), (566, 800)], COAT_D, 4) + curve([(682, 1000), (680, 800)], COAT_D, 4)
    coat = shape(panL, COAT, OL, SW, t=0.7) + shape(panR, COAT, OL, SW, t=0.7) + lapL + lapR + pocket + sidep
    R.part('body', swt + ribs + strap + neck + coat, pivot=(600, 860), parent=None, z=3.0)
    # trousers: hips outline below / fill above the leg layers so they read as one piece
    hips = [(500, 780, 'c'), (740, 780, 'c'), (722, 900, 'c'), (626, 904, 'c'), (612, 872, 'c'), (598, 904, 'c'), (498, 900, 'c')]
    hd = spline(hips, True, 0.5)
    R.part('hips_o', path(hd, OL, OL, 2 * SW), pivot=(600, 860), parent='body', z=0.98)
    R.part('hips', path(hd, PANTS) + curve([(612, 850), (612, 904)], OL, 6), pivot=(600, 860), parent='body', z=1.12)

    # ---------------- legs (dark trousers, tall black boots) - mostly under the coat
    for s, x in (('L', 548), ('R', 672)):
        limb(R, 'leg' + s, (x, 850), (x, 956), 104, 94, PANTS, OL, (x, 856), 'body', 1.0, sw=SW)
        boot = shape([(x - 48, 1012, 'c'), (x + 48, 1012, 'c'), (x + 50, 1076), (x + 86, 1100), (x + 106, 1124), (x + 100, 1150, 'c'),
                      (x - 48, 1150, 'c'), (x - 54, 1100)], BOOT, OL, 6, t=0.8) + \
            curve([(x - 50, 1134), (x + 20, 1136), (x + 102, 1132)], BOOT_L, 5) + curve([(x - 44, 1028), (x + 44, 1028)], BOOT_L, 5)
        limb(R, 'shin' + s, (x, 956), (x, 1040), 94, 88, PANTS, OL, (x, 956), 'leg' + s, 1.02, sw=SW, extra=boot)

    # ---------------- arms (coat sleeves, red sweater cuffs, six-fingered hands; hang straight down)
    for s, x, sd in (('L', 424, 1), ('R', 788, -1)):
        ex = x - sd * 6; wx = x - sd * 10
        limb(R, 'arm' + s, (x, 520), (ex, 652), 98, 92, COAT, OL, (x, 520), 'body', 4.0, sw=SW)
        patch = ell(ex - sd * 30, 668, 14, 34, STRAP, OL, 5, rot=sd * 3) if s == 'L' else ''
        cuff = patch + rrect(wx - 40, 756, 80, 28, 8, SWT, OL, 5) + ''.join(curve([(wx + o, 762), (wx + o, 778)], SWT_D, 4) for o in (-24, -8, 8, 24))
        limb(R, 'fore' + s, (ex, 652), (wx, 752), 92, 86, COAT, OL, (ex, 652), 'arm' + s, 4.02, sw=SW,
             under=hand6(wx, 794, sd, 1.3), extra=cuff)
        R.anchor('hand' + s, 'fore' + s, wx, 846)

    # ---------------- head
    HP = (606, 500)
    face = [(600, 226), (680, 244), (734, 300), (754, 380), (750, 450), (716, 504), (660, 530), (626, 524), (592, 534), (536, 518),
            (490, 470), (476, 400), (486, 318), (520, 250)]
    fd = spline(face)
    stub = clipped(fd, shape([(440, 396), (520, 392), (576, 404), (640, 412), (704, 400), (780, 380), (790, 570), (440, 570)], STUB))
    cleft = curve([(628, 502), (622, 516), (627, 528)], OL, 5)
    R.part('head', path(fd, SKIN, OL, SW) + stub + cleft + path(fd, None, OL, SW), pivot=HP, parent='body', z=6.0)
    hb = [(500, 220), (440, 250), (404, 310), (398, 380), (410, 430), (392, 470, 'c'), (436, 462), (452, 500, 'c'), (486, 470), (510, 400),
          (530, 300)]
    R.part('hair_b', shape(hb, HAIR, OL, 7, t=0.9), pivot=HP, parent='head', z=5.4)
    R.part('ear', ell(432, 372, 42, 54, SKIN, OL, SW, rot=-8) + curve([(418, 348), (438, 366), (430, 396)], OL, 5)
           + curve([(438, 366), (452, 370)], OL, 4), (470, 372), 'head', 5.8)
    side = [(484, 290, 'c'), (536, 284, 'c'), (540, 336), (528, 392), (538, 438, 'c'), (512, 428), (504, 468, 'c'), (484, 440), (474, 386),
            (476, 330)]
    R.part('hair_side', shape(side, HAIR_L, OL, 6, t=0.8) + curve([(506, 320), (502, 380)], HAIR, 4), pivot=HP, parent='head', z=6.1)

    # eyes (behind the glasses)
    eL, eR, er = (582, 322), (666, 320), 29
    EP = (624, 321)
    rings = circ(eL[0], eL[1], er, None, OL, 6) + circ(eR[0], eR[1], er, None, OL, 6)
    R.part('eyeW', circ(eL[0], eL[1], er, '#ffffff') + circ(eR[0], eR[1], er, '#ffffff'), EP, 'head', 6.5,
           grp='eyes', var=('open', 'half'), tag='eyeW', bone='eyes')
    R.part('pupils', circ(eL[0] + 7, eL[1] + 2, 8.5, '#16110f') + circ(eR[0] - 3, eR[1] + 2, 8.5, '#16110f'), EP,
           'head', 6.6, grp='eyes', var=('open', 'half'), clip='eyeW', bone='pupils')
    R.part('eyeO', rings, EP, 'head', 6.7, grp='eyes', var='open', bone='eyes')
    lid = clipped('M540,270H710V318H540Z', circ(eL[0], eL[1], er, SKIN) + circ(eR[0], eR[1], er, SKIN))
    R.part('eyeH', lid + rings + curve([(eL[0] - 28, 318), (eL[0] + 28, 317)], OL, 6) + curve([(eR[0] - 28, 317), (eR[0] + 28, 316)], OL, 6),
           EP, 'head', 6.7, grp='eyes', var='half', bone='eyes')
    R.part('eyeB', curve([(554, 322), (582, 336), (610, 322)], OL, 7) + curve([(638, 320), (666, 334), (694, 320)], OL, 7),
           EP, 'head', 6.7, grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', curve([(554, 334), (582, 308), (610, 334)], OL, 8) + curve([(638, 332), (666, 306), (694, 332)], OL, 8),
           EP, 'head', 6.7, grp='eyes', var='happy', bone='eyes')

    # big square glasses, one lens cracked
    crack = curve([(528, 356), (550, 340), (556, 316), (566, 300)], FRAME, 4) + curve([(550, 340), (574, 346)], FRAME, 4) + \
        curve([(540, 364), (548, 344)], FRAME, 4)
    gl = curve([(532, 300), (484, 312)], FRAME, 9) + curve([(622, 304), (636, 303)], FRAME, 10) + \
        rrect(528, 276, 96, 88, 14, None, FRAME, 10) + rrect(634, 274, 90, 88, 14, None, FRAME, 10)
    R.part('glasses', clipped('M528,276H624V364H528Z', crack) + gl, EP, 'head', 7.2)
    nose = shape([(640, 336), (670, 344), (698, 376), (702, 410), (682, 434), (652, 432), (630, 408), (628, 366)], NOSE, OL, 7)
    R.part('nose', nose, (652, 372), 'head', 7.4)

    # ---------------- mouths (default: serious flat line)
    MP = (628, 468)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.9, grp='mouth', var=var, bone='mouth')

    mouth('flat', curve([(566, 472), (620, 464), (690, 470)], OL, 8) + curve([(692, 458), (702, 476)], OL, 5))
    mouth('smile', curve([(552, 452), (596, 472), (644, 476), (692, 464), (726, 436)], OL, 8)
          + curve([(542, 442), (556, 456)], OL, 6) + curve([(734, 426), (722, 440)], OL, 6))
    grin = [(540, 440, 'c'), (590, 456), (646, 460), (696, 446), (734, 420, 'c'), (726, 460), (698, 490), (644, 502), (590, 496), (552, 472)]
    gd = spline(grin)
    mouth('grin', path(gd, TEETH) + clipped(gd, curve([(544, 468), (598, 482), (652, 484), (700, 470), (732, 448)], OL, 4)
                                              + ''.join(curve([(x, 430), (x + 3, 512)], OL, 3) for x in (576, 612, 648, 684, 714)))
          + path(gd, None, OL, 7) + curve([(528, 428), (542, 444)], OL, 6) + curve([(742, 406), (732, 424)], OL, 6))
    op = [(556, 450, 'c'), (632, 460), (708, 444, 'c'), (700, 484), (666, 506), (624, 510), (582, 500), (562, 478)]
    od = spline(op)
    mouth('open', path(od, MOUTH) + clipped(od, ell(634, 508, 42, 18, TONGUE))
          + toothy(od, [(556, 450), (632, 460), (708, 444)], [(559, 468), (632, 478), (705, 462)], (596, 632, 668), 446, 482)
          + path(od, None, OL, 7))
    wd = [(546, 442, 'c'), (632, 452), (718, 436, 'c'), (716, 490), (684, 518), (630, 526), (578, 514), (550, 484)]
    wdd = spline(wd)
    mouth('wide', path(wdd, MOUTH) + clipped(wdd, ell(634, 522, 50, 22, TONGUE))
          + toothy(wdd, [(546, 442), (632, 452), (718, 436)], [(548, 462), (632, 472), (717, 456)], (592, 632, 672), 438, 476)
          + path(wdd, None, OL, 7))
    sm = [(580, 456, 'c'), (632, 462), (686, 452, 'c'), (676, 482), (632, 492), (590, 484)]
    smd = spline(sm)
    mouth('small', path(smd, MOUTH) + clipped(smd, ell(634, 492, 28, 12, TONGUE))
          + toothy(smd, [(580, 456), (632, 462), (686, 452)], [(582, 468), (632, 474), (684, 464)]) + path(smd, None, OL, 7))
    mouth('o', ell(636, 478, 23, 27, MOUTH, OL, 7) + clipped(spline([(613, 478), (636, 451), (659, 478), (636, 505)]),
                                                               ell(636, 505, 18, 10, TONGUE)))
    ee = [(544, 446, 'c'), (632, 458), (722, 436, 'c'), (710, 482), (632, 500), (558, 488)]
    eed = spline(ee)
    mouth('ee', path(eed, TEETH) + clipped(eed, curve([(548, 470), (632, 480), (718, 460)], OL, 4)
                                             + ''.join(curve([(x, 436), (x + 2, 506)], OL, 3) for x in (584, 618, 652, 686)))
          + path(eed, None, OL, 7))
    mouth('sad', curve([(564, 490), (632, 468), (702, 482)], OL, 8) + curve([(556, 498), (566, 486)], OL, 6))
    mouth('pout', curve([(590, 484), (632, 468), (676, 480)], OL, 8) + curve([(614, 502), (634, 496), (654, 502)], OL, 5))
    mouth('wavy', curve([(560, 478), (588, 466), (616, 482), (644, 466), (674, 480), (704, 466)], OL, 8, t=1.2))

    # ---------------- fluffy grey hair
    base = [(504, 306, 'c'), (538, 256), (590, 240), (640, 250), (700, 244), (756, 258, 'c'), (742, 200), (690, 150), (600, 130),
            (500, 150), (450, 220), (440, 290), (470, 302)]
    lumps = [(694, 186, 58), (632, 162, 66), (560, 158, 68), (494, 184, 64), (450, 240, 54), (590, 120, 44), (520, 126, 40),
             (672, 130, 38), (462, 290, 30)]
    tufts = [[(706, 160), (776, 132, 'c'), (748, 204)], [(628, 112), (668, 80, 'c'), (688, 128)], [(486, 140), (462, 96, 'c'), (540, 110)],
             [(432, 214), (380, 198, 'c'), (420, 264)], [(432, 268), (388, 302, 'c'), (448, 312)], [(566, 104), (568, 78, 'c'), (614, 96)]]
    hd_ = [spline(base, True, 0.8)] + [spline(epts(cx, cy, r, r, n=10)[:-1]) for cx, cy, r in lumps] + [spline(t_, True, 0.7) for t_ in tufts]
    strands = curve([(520, 206), (560, 166), (620, 156)], HAIR_D, 5) + curve([(600, 222), (650, 190), (706, 194)], HAIR_D, 5) + \
        curve([(468, 252), (498, 226)], HAIR_D, 5)
    R.part('hair_front', union(hd_, HAIR, OL, SW) + strands, pivot=(606, 280), parent='head', z=7.6)

    # ---------------- brows (thick, over the glasses)
    def brow(var, svg): R.part('brow_' + var, svg, (624, 266), 'head', 8.2, grp='brows', var=var, bone='brows')
    brow('neutral', curve([(530, 266), (572, 256), (614, 266)], BROW, 14) + curve([(636, 264), (676, 252), (718, 260)], BROW, 14))
    brow('angry', curve([(528, 252), (574, 260), (618, 282)], BROW, 15) + curve([(634, 280), (674, 256), (718, 246)], BROW, 15))
    brow('sad', curve([(526, 282), (566, 262), (612, 254)], BROW, 14) + curve([(638, 252), (680, 256), (720, 274)], BROW, 14))
    brow('up', curve([(528, 254), (572, 236), (614, 248)], BROW, 14) + curve([(636, 246), (676, 230), (718, 244)], BROW, 14))

    R.anchor('head_top', 'head', 606, 100)
    R.anchor('face', 'head', 625, 380)
    R.anchor('mouth', 'head', MP[0], MP[1])
    R.anchor('chest', 'body', 612, 640)
    R.anchor('feet', 'body', 600, 1150)

    scale_head(R, 1.05, (606, 524))

    R.mouths = dict(closed='flat', small='small', open='open', wide='wide', o='o', ee='ee', rest='flat')
    R.poses = {
        # arm angles: L raises with +, R raises with -
        'rest': {'armL': (7,), 'armR': (-7,), 'foreL': (4,), 'foreR': (-4,)},
        'cheer': {'armL': (138,), 'armR': (-138,), 'foreL': (14,), 'foreR': (-14,)},
        'open': {'armL': (108,), 'armR': (-112,), 'foreL': (16,), 'foreR': (-20,)},
        'point': {'armR': (-94,), 'foreR': (-4,), 'armL': (24,), 'foreL': (60,)},
        'pointL': {'armL': (94,), 'foreL': (4,), 'armR': (-24,), 'foreR': (-60,)},
        'hips': {'armL': (44,), 'foreL': (-78,), 'armR': (-44,), 'foreR': (78,)},
        'shrug': {'armL': (44,), 'foreL': (84,), 'armR': (-44,), 'foreR': (-84,), 'head': (6,)},
        'think': {'armR': (-26,), 'foreR': (-128,), 'armL': (16,), 'foreL': (50,), 'head': (-6,)},
        # six-fingered wave (the model-sheet pose) and a lecturing finger-up pose
        'wave': {'armR': (-74,), 'foreR': (-96,), 'armL': (10,), 'foreL': (14,), 'head': (4,)},
        'explain': {'armR': (-60,), 'foreR': (-70,), 'armL': (40,), 'foreL': (70,)},
        'up1': {'armR': (-160,), 'foreR': (-8,), 'armL': (20,), 'foreL': (20,)},
        'sad': {'armL': (5,), 'armR': (-5,), 'head': (0, 0, 14), 'body': (0, 0, 0, 1, 0.98)},
        'kick': {'legL': (34,), 'shinL': (60,)},
        'punch': {'armR': (-92,), 'foreR': (0,), 'armL': (40,), 'foreL': (-110,), 'body': (6,)},
    }
    R.emo = {
        'happy': dict(mouth='grin', brows='up'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='grin', brows='up'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smile'),
        'uneasy': dict(brows='sad', mouth='wavy'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
        'serious': dict(brows='angry', mouth='flat'), 'pout': dict(brows='angry', mouth='pout'),
    }
    return R
