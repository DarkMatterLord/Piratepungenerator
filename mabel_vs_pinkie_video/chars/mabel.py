"""Mabel Pines - code-drawn puppet rig (front 3/4 view)."""
import math
import numpy as np
from rig import *

OL = '#2a1915'; SW = 7
SKIN = '#fcd6b8'; HAIR = '#8a5638'; HAIR_D = '#6f422a'; BAND = '#ee4a80'
SWT = '#ea4b6c'; SWT_D = '#d2385b'; SKIRT = '#9460b4'; SHOE = '#1c1a20'
MOUTH = '#7a2633'; TONGUE = '#e8707f'; BRACE = '#79d3c2'; CHEEK = '#f5a9a0'


def arc(cx, cy, r, a0, a1):
    x0, y0 = cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0))
    x1, y1 = cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1))
    return 'M%.1f,%.1f A%.1f,%.1f 0 0 1 %.1f,%.1f' % (x0, y0, r, r, x1, y1)


def hand(cx, cy, side):
    """open hand hanging down from the wrist at (cx, cy). side=+1: thumb to +x"""
    segs = [capsule_d((cx, cy + 2), (cx, cy + 20), 40, 44)]
    for i, a in enumerate((-34, -12, 10, 32)):
        ar = math.radians(90 + a)
        L = 30 if i in (1, 2) else 24
        x0, y0 = cx + math.cos(ar) * 9, cy + 22
        segs.append(capsule_d((x0, y0), (x0 + math.cos(ar) * L, y0 + math.sin(ar) * L), 15, 14))
    tx = cx + side * 17
    segs.append(capsule_d((tx, cy + 8), (tx + side * 20, cy + 20), 15, 14))
    return ''.join(path(d, OL, OL, 11) for d in segs) + ''.join(path(d, SKIN) for d in segs)


def teeth_braces(clip_d, top, bot, n=4):
    """white upper teeth band with teal braces, clipped to the mouth"""
    band = shape(top + bot[::-1], '#ffffff', OL, 4, t=0.8)
    mid = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(top, bot)]
    br = path(spline(mid, False), None, BRACE, 4)
    xs = np.array([m[0] for m in mid]); ys = np.array([m[1] for m in mid])
    for k in range(n):
        x = xs[0] + (xs[-1] - xs[0]) * (k + 0.5) / n
        y = float(np.interp(x, xs, ys))
        br += rrect(x - 12, y - 6.5, 24, 13, 3, BRACE)
    return clipped(clip_d, band, br)


def build():
    R = Rig('mabel', canvas=(1000, 1040), ground=(500, 962), height=880, kind='human')
    R.meta['facecrop'] = (240, 50, 780, 540)

    # ---------------- body (root)
    torso = [(388, 478), (440, 462), (560, 462), (612, 478), (640, 550), (656, 650), (664, 712, 'c'), (500, 728),
             (336, 712, 'c'), (344, 650), (360, 550)]
    td = spline(torso)
    rb = ''
    for i, c in enumerate(['#a274c8', '#58b6e6', '#72c873', '#f7e267', '#f5a04e']):
        rb += path(arc(670, 833, 353 - i * 15, 224, 278), None, c, 15.6, cap='butt')
    st = star(446, 600, 48, '#ffd84f', '#eeb432', 3, rot=-100)
    hem = clipped(td, curve([(330, 684), (500, 700), (670, 684)], SWT_D, 5))
    collar = shape([(420, 456), (500, 444), (584, 456), (600, 492), (500, 512), (404, 492)], SWT, OL, SW) + \
        curve([(436, 476), (500, 490), (566, 476)], SWT_D, 4)
    R.part('body', path(td, SWT, OL, SW) + clipped(td, rb) + hem + st + collar, pivot=(500, 740), parent=None, z=3.0)
    R.part('skirt', shape([(360, 700, 'c'), (640, 700, 'c'), (672, 782, 'c'), (500, 798), (328, 782, 'c')], SKIRT, OL, SW),
           pivot=(500, 740), parent='body', z=2.0)

    # ---------------- legs
    for s, x in (('L', 450), ('R', 550)):
        limb(R, 'leg' + s, (x, 770), (x, 840), 40, 38, SKIN, OL, (x, 770), 'body', 1.0)
        sock = path(capsule_d((x, 884), (x, 922), 42, 42), '#ffffff', OL, 6)
        shoe = shape([(x - 28, 924), (x - 4, 912), (x + 30, 918), (x + 60, 936), (x + 62, 956), (x + 30, 964), (x - 26, 964),
                      (x - 34, 944)], SHOE, OL, 5) + curve([(x + 20, 928), (x + 42, 938)], '#5a5664', 5)
        limb(R, 'shin' + s, (x, 840), (x, 890), 38, 38, SKIN, OL, (x, 840), 'leg' + s, 1.02, extra=sock + shoe)

    # ---------------- arms (hang straight down in the rest pose; bell sleeves)
    for s, x, sd in (('L', 394, 1), ('R', 606, -1)):
        ex = x - sd * 14; wx = x - sd * 24
        limb(R, 'arm' + s, (x, 504), (ex, 592), 70, 76, SWT, OL, (x, 504), 'body', 4.0, sw=SW)
        cuff = path(capsule_d((wx - 30, 676), (wx + 30, 676), 14, 14), SWT_D, OL, 5)
        limb(R, 'fore' + s, (ex, 592), (wx, 664), 76, 88, SWT, OL, (ex, 592), 'arm' + s, 4.02, sw=SW,
             under=hand(wx, 690, sd), extra=cuff)
        R.anchor('hand' + s, 'fore' + s, wx, 725)

    # ---------------- back hair (hangs behind the body, follows the head)
    hb = [(300, 420), (268, 500), (246, 570), (226, 640), (218, 696), (240, 736), (284, 744), (318, 722), (350, 746),
          (392, 730), (416, 690), (438, 630), (462, 560), (540, 520), (650, 512), (708, 462), (722, 400), (640, 320), (420, 320)]
    R.part('hair_back', shape(hb, HAIR, OL, SW) + curve([(290, 560), (266, 640), (272, 704)], HAIR_D, 5)
           + curve([(360, 590), (346, 660), (352, 716)], HAIR_D, 5), pivot=(500, 330), parent='body', z=0.0)

    # ---------------- head
    face = [(508, 150), (604, 174), (668, 250), (684, 336), (662, 414), (598, 470), (508, 488), (424, 474), (364, 420),
            (340, 336), (354, 246), (416, 174)]
    R.part('head', shape(face, SKIN, OL, SW) + circ(380, 388, 32, CHEEK) + circ(644, 374, 30, CHEEK),
           pivot=(505, 458), parent='body', z=6.0)

    eL, eR, er = (440, 296), (568, 292), 59
    lash = ''.join(curve(p, OL, 5) for p in ([(394, 258), (381, 246)], [(405, 247), (395, 233)],
                                               [(614, 254), (627, 242)], [(603, 243), (613, 229)]))
    rings = circ(eL[0], eL[1], er, None, OL, SW) + circ(eR[0], eR[1], er, None, OL, SW)
    R.part('eyeW', circ(eL[0], eL[1], er, '#ffffff') + circ(eR[0], eR[1], er, '#ffffff'), (505, 294), 'head', 6.5,
           grp='eyes', var=('open', 'half'), tag='eyeW', bone='eyes')
    R.part('pupils', circ(eL[0] + 12, eL[1] + 2, 14.5, '#16110f') + circ(eR[0] - 8, eR[1] + 2, 14.5, '#16110f'), (505, 294),
           'head', 6.6, grp='eyes', var=('open', 'half'), clip='eyeW', bone='pupils')
    R.part('eyeO', lash + rings, (505, 294), 'head', 6.7, grp='eyes', var='open', bone='eyes')
    lid = clipped('M370,200H640V288H370Z', circ(eL[0], eL[1], er, SKIN) + circ(eR[0], eR[1], er, SKIN))
    R.part('eyeH', lid + rings + curve([(eL[0] - 58, 288), (eL[0] + 58, 286)], OL, 6) + curve([(eR[0] - 58, 286), (eR[0] + 58, 284)], OL, 6),
           (505, 294), 'head', 6.7, grp='eyes', var='half', bone='eyes')
    R.part('eyeB', curve([(386, 294), (440, 320), (494, 294)], OL, 8) + curve([(514, 290), (568, 316), (622, 290)], OL, 8),
           (505, 294), 'head', 6.7, grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', curve([(388, 318), (440, 268), (492, 318)], OL, 9) + curve([(516, 314), (568, 264), (620, 314)], OL, 9),
           (505, 294), 'head', 6.7, grp='eyes', var='happy', bone='eyes')
    R.part('nose', path(spline([(492, 352), (496, 322), (518, 308), (538, 326), (534, 350)], False), SKIN, OL, 6),
           (515, 336), 'head', 6.8)

    # ---------------- mouths
    MP = (518, 424)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.9, grp='mouth', var=var, bone='mouth')

    grin = [(420, 392, 'c'), (520, 406), (618, 384, 'c'), (610, 434), (568, 468), (510, 476), (454, 462), (426, 432)]
    gd = spline(grin)
    mouth('grin', path(gd, MOUTH) + clipped(gd, ell(522, 474, 58, 26, TONGUE))
          + teeth_braces(gd, [(420, 392), (520, 406), (618, 384)], [(426, 416), (520, 430), (614, 408)])
          + path(gd, None, OL, SW))
    op = [(438, 398, 'c'), (520, 408), (602, 394, 'c'), (592, 434), (556, 458), (512, 462), (464, 452), (444, 428)]
    od = spline(op)
    mouth('open', path(od, MOUTH) + clipped(od, ell(520, 462, 46, 20, TONGUE))
          + teeth_braces(od, [(438, 398), (520, 408), (602, 394)], [(442, 418), (520, 428), (599, 414)])
          + path(od, None, OL, SW))
    wd = [(432, 386, 'c'), (520, 394), (608, 382, 'c'), (608, 436), (572, 472), (514, 482), (460, 468), (432, 432)]
    wdd = spline(wd)
    mouth('wide', path(wdd, MOUTH) + clipped(wdd, ell(520, 480, 54, 28, TONGUE))
          + teeth_braces(wdd, [(432, 386), (520, 394), (608, 382)], [(434, 408), (520, 416), (607, 404)])
          + path(wdd, None, OL, SW))
    sm = [(460, 406, 'c'), (520, 412), (580, 404, 'c'), (568, 432), (520, 444), (472, 434)]
    smd = spline(sm)
    mouth('small', path(smd, MOUTH) + clipped(smd, ell(520, 446, 34, 14, TONGUE)) + path(smd, None, OL, SW))
    mouth('o', ell(520, 428, 26, 30, MOUTH, OL, SW) + clipped(spline([(494, 428), (520, 398), (546, 428), (520, 458)]),
                                                                ell(520, 458, 22, 12, TONGUE)))
    eed = spline([(428, 398, 'c'), (520, 410), (612, 392, 'c'), (598, 428), (520, 450), (444, 434)])
    mouth('ee', path(eed, '#ffffff') + clipped(eed, path(spline([(432, 416), (520, 430), (608, 410)], False), None, BRACE, 4)
                                                 + ''.join(rrect(x - 12, y - 7, 24, 14, 3, BRACE) for x, y in
                                                           ((460, 420), (500, 427), (542, 426), (584, 417))))
          + path(eed, None, OL, SW))
    mouth('smile', curve([(434, 404), (478, 430), (522, 438), (566, 428), (606, 398)], OL, 8)
          + curve([(426, 394), (438, 408)], OL, 6) + curve([(614, 388), (602, 402)], OL, 6))
    mouth('sad', curve([(458, 446), (520, 422), (582, 444)], OL, 8))
    mouth('wavy', curve([(450, 430), (476, 420), (502, 434), (530, 420), (558, 434), (586, 422)], OL, 8, t=1.2))
    mouth('pout', curve([(480, 434), (520, 420), (560, 434)], OL, 8) + curve([(500, 452), (520, 446), (540, 452)], OL, 5))

    # ---------------- brows (only for strong expressions)
    R.default['brows'] = 'none'

    def brow(var, svg): R.part('brow_' + var, svg, (505, 222), 'head', 8.2, grp='brows', var=var, bone='brows')
    brow('angry', curve([(388, 212), (490, 246)], OL, 10) + curve([(520, 244), (620, 208)], OL, 10))
    brow('sad', curve([(388, 240), (436, 220), (488, 212)], OL, 9) + curve([(522, 210), (574, 216), (622, 236)], OL, 9))
    brow('up', curve([(392, 214), (440, 198), (488, 212)], OL, 9) + curve([(520, 210), (568, 194), (616, 210)], OL, 9))

    # ---------------- front hair: dome + headband + fringe
    dome = [(272, 478, 'c'), (258, 352), (290, 222), (378, 122), (505, 84), (612, 104), (686, 172), (718, 266), (724, 360),
            (708, 432, 'c'), (686, 350), (668, 262), (640, 204), (520, 184), (420, 206), (368, 280), (350, 360), (346, 474, 'c')]
    band_d = spline([(600, 116), (504, 96), (420, 124), (364, 192), (338, 284), (330, 372), (330, 462)], False)
    band = path(band_d, None, OL, 30 + 12) + path(band_d, None, BAND, 30)
    fringe = [(622, 130, 'c'), (566, 146), (486, 168), (412, 214), (368, 290), (354, 372, 'c'), (390, 304), (446, 252),
              (520, 226), (592, 222), (656, 250, 'c'), (654, 184)]
    strands = curve([(560, 162), (486, 190), (430, 234)], HAIR_D, 5) + curve([(646, 202), (670, 252), (678, 296)], HAIR_D, 5)
    R.part('hair_front', shape(dome, HAIR, OL, SW) + clipped(spline(dome), band) + shape(fringe, HAIR, OL, SW) + strands,
           pivot=(505, 300), parent='head', z=7.5)

    R.anchor('head_top', 'head', 505, 84)
    R.anchor('face', 'head', 510, 330)
    R.anchor('mouth', 'head', 518, 424)
    R.anchor('star', 'body', 446, 600)
    R.anchor('chest', 'body', 500, 600)
    R.anchor('feet', 'body', 500, 962)

    R.mouths = dict(closed='smile', small='small', open='open', wide='wide', o='o', ee='ee', rest='grin')
    R.poses = {
        # arm angles: L raises with +, R raises with -
        'rest': {'armL': (14,), 'armR': (-14,), 'foreL': (6,), 'foreR': (-6,)},
        'cheer': {'armL': (150,), 'armR': (-150,), 'foreL': (10,), 'foreR': (-10,)},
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
        'happy': dict(mouth='grin'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='grin'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smile'),
        'uneasy': dict(brows='sad', mouth='wavy'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
        'pout': dict(brows='angry', mouth='pout'),
    }
    return R
