"""Dippy Fresh ("cool Dipper", the radical-90s fake Dipper) - code-drawn puppet rig (front 3/4 view, facing right).

Extra variant groups:
  shades = 'on' (default) | 'off' | 'up' (pushed up on the forehead).  The lenses are tinted but slightly see-through, so the
           eye states (default: cool half-lids) read faintly behind them;  show={'shades': 'off'}  reveals them fully.
  hands  = 'open' (default) | 'gun' (finger guns; use with the 'fingerguns' / 'point' poses).
"""
import math
from rig import *

OL = '#2a1915'; SW = 7
SKIN = '#fcd6b8'; SKIN_D = '#e2ab8e'; NOSE = '#f8bfa6'; HAIR = '#8a5638'; HAIR_D = '#6f422a'
CAP_W = '#f8f8f5'; CAP_B = '#3f6aa8'; CAP_BD = '#31558b'
VEST = '#28406a'; VEST_D = '#1d3052'; SHIRT = '#ee6a4c'; SHIRT_D = '#cf5238'
PANTS = '#8b9199'; PANTS_D = '#6f757e'; GREEN = '#7be04a'; GREEN_D = '#4fb82c'; PINK = '#f25fa5'; BOLT = '#f7d53e'
LENS = '#7d45a8'; LENS_L = '#a877cf'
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


def gun_d(cx, cy, o, k=1.0):
    """'finger gun' hand hanging down from the wrist: index finger along the arm, thumb sticking out to side o"""
    return [capsule_d((cx, cy + 2 * k), (cx, cy + 18 * k), 40 * k, 42 * k),
            capsule_d((cx + o * 9 * k, cy + 24 * k), (cx + o * 11 * k, cy + 68 * k), 17 * k, 15 * k),
            capsule_d((cx + o * 12 * k, cy + 4 * k), (cx + o * 40 * k, cy - 14 * k), 16 * k, 14 * k),
            capsule_d((cx - o * 13 * k, cy + 26 * k), (cx - o * 3 * k, cy + 38 * k), 22 * k, 20 * k)]


def bolt(cx, cy, k, fill, stroke=OL, sw=4, flip=1):
    pts = [(4, -40), (-18, 6), (-3, 6), (-12, 40), (20, -10), (5, -10), (22, -40)]
    return poly([(cx + flip * x * k, cy + y * k) for x, y in pts], fill, stroke, sw)


def toothy(clip_d, top, bot, xs, y0, y1):
    """white teeth filling the mouth between the top and bottom curves, with separation lines"""
    band = shape(top + bot[::-1], '#ffffff', OL, 4, t=0.8)
    return clipped(clip_d, band + ''.join(curve([(x, y0), (x + 2, y1)], OL, 3) for x in xs))


def build():
    R = Rig('cooldipper', canvas=(1000, 1040), ground=(500, 962), height=950, kind='human')
    R.meta['facecrop'] = (190, 0, 830, 560)

    # ---------------- body (root): navy vest with lightning bolts over the orange tee, green belt
    torso = [(404, 484), (448, 468), (552, 468), (596, 484), (618, 560), (626, 650), (628, 716, 'c'), (500, 728),
             (372, 716, 'c'), (374, 650), (382, 560)]
    td = spline(torso)
    strip = [(462, 440), (566, 440), (572, 560), (584, 760), (446, 760), (456, 560)]
    tee = clipped(td, shape(strip, SHIRT, OL, SW, t=0.6) + curve([(466, 474), (514, 496), (562, 474)], SHIRT_D, 4))
    belt = clipped(td, rrect(360, 692, 280, 40, 0, GREEN, OL, 6) + rrect(486, 688, 56, 44, 6, GREEN, OL, 6)
                   + rrect(500, 700, 28, 20, 3, GREEN_D, OL, 4))
    neck = rrect(472, 440, 62, 50, 16, SKIN, OL, SW)
    bolts = bolt(412, 606, 1.55, BOLT, '#c79a1c', 3) + bolt(604, 600, 1.4, BOLT, '#c79a1c', 3)
    R.part('body', neck + path(td, VEST, OL, SW) + tee + bolts + belt + path(td, None, OL, SW), pivot=(500, 740), parent=None, z=3.0)
    # hips: outline below / fill above the leg layers so the jeans read as one piece
    hips = [(378, 700, 'c'), (622, 700, 'c'), (612, 792, 'c'), (514, 800, 'c'), (500, 776, 'c'), (486, 800, 'c'), (388, 792, 'c')]
    hd = spline(hips, True, 0.5)
    R.part('hips_o', path(hd, OL, OL, 2 * SW), pivot=(500, 740), parent='body', z=0.98)
    R.part('shorts', path(hd, PANTS) + curve([(500, 730), (500, 786)], PANTS_D, 5) + curve([(500, 776), (500, 800)], OL, 6)
           + curve([(404, 716), (424, 744), (456, 750)], PANTS_D, 4) + curve([(596, 716), (576, 744), (544, 750)], PANTS_D, 4),
           pivot=(500, 740), parent='body', z=1.12)
    # popped collar wings (in front of the chin)
    col = shape([(398, 500, 'c'), (384, 430, 'c'), (444, 462), (470, 500, 'c')], VEST, OL, SW, t=0.5) + \
        shape([(602, 500, 'c'), (622, 432, 'c'), (564, 462), (540, 500, 'c')], VEST, OL, SW, t=0.5)
    R.part('collar', col, pivot=(500, 740), parent='body', z=6.3)

    # ---------------- legs (long grey jeans, neon high-tops)
    for s, x in (('L', 438), ('R', 562)):
        def K(pts, x=x): return xf(pts, 1.18, (x, 965))
        limb(R, 'leg' + s, (x, 764), (x, 842), 84, 70, PANTS, OL, (x, 770), 'body', 1.0)
        top = shape(K([(x - 30, 884, 'c'), (x + 30, 884, 'c'), (x + 34, 930), (x + 10, 946), (x - 32, 940)]), GREEN, OL, 5, t=0.6)
        sole = shape(K([(x - 36, 946), (x - 30, 926), (x + 8, 922), (x + 44, 918), (x + 76, 932), (x + 82, 954), (x + 40, 965), (x - 30, 965)]),
                     '#ffffff', OL, 5)
        upper = shape(K([(x - 34, 936, 'c'), (x - 30, 912), (x + 8, 914), (x + 34, 904), (x + 50, 922), (x + 44, 944), (x, 948)]),
                      GREEN, OL, 5, t=0.8)
        tongue = shape(K([(x + 2, 880, 'c'), (x + 32, 884, 'c'), (x + 50, 918), (x + 30, 928), (x + 8, 912)]), PINK, OL, 5, t=0.7)
        sline = curve(K([(x - 34, 951), (x + 30, 953), (x + 80, 946)]), '#c9c9d2', 4)
        shoe = top + sole + upper + tongue + sline + bolt(x - 8, 921, 0.44, PINK, None, 0)
        cuff = curve([(x - 33, 868), (x + 33, 868)], OL, 5)
        limb(R, 'shin' + s, (x, 842), (x, 866), 70, 66, PANTS, OL, (x, 842), 'leg' + s, 1.02, under=shoe, extra=cuff)

    # ---------------- arms (thin bare arms, short tee sleeves; hang straight down in the neutral design)
    for s, x, sd in (('L', 392, 1), ('R', 608, -1)):
        ex = x - sd * 10; wx = x - sd * 18
        hx = x - sd * 5
        sleeve = shape([(x - 25, 506), (x - 18, 484), (x, 477), (x + 18, 484), (x + 25, 506), (hx + 29, 552, 'c'), (hx - 29, 552, 'c')],
                       SHIRT, OL, 6, t=0.8)
        limb(R, 'arm' + s, (x, 504), (ex, 592), 38, 35, SKIN, OL, (x, 504), 'body', 4.0, extra=sleeve)
        limb(R, 'fore' + s, (ex, 592), (wx, 668), 35, 33, SKIN, OL, (ex, 592), 'arm' + s, 4.02)
        # hands are a variant group (open / gun) on their own wrist bone handL / handR
        for v, segs, det in (('open', hand_d(wx, 684, sd, 0.95), ''),
                             ('gun', gun_d(wx, 684, -sd, 0.95), curve([(wx + sd * 6, 708), (wx + sd * 8, 722)], OL, 4))):
            R.part('hand%s_o_%s' % (s, v), ''.join(path(d, OL, OL, 12) for d in segs), (wx, 672), 'fore' + s, 4.03,
                   grp='hands', var=v, bone='hand' + s)
            R.part('hand%s_%s' % (s, v), ''.join(path(d, SKIN) for d in segs) + det, (wx, 672), 'fore' + s, 4.09,
                   grp='hands', var=v, bone='hand' + s)
        R.anchor('hand' + s, 'fore' + s, wx, 716)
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
    # backwards cap: the brim points back/down-left behind the hair
    brim = ell(288, 240, 132, 46, CAP_B, OL, SW, rot=-40) + curve([(204, 300), (250, 240), (310, 186)], CAP_BD, 5)
    R.part('brim', brim, pivot=(505, 458), parent='head', z=5.2)
    # long wavy hair down the back/left side
    hb = [(352, 196), (310, 236), (286, 300), (254, 352), (262, 392, 'c'), (284, 378), (268, 430), (286, 470, 'c'),
          (308, 448), (318, 486), (350, 500, 'c'), (360, 462), (392, 440), (430, 400), (440, 220)]
    R.part('hair_b', shape(hb, HAIR, OL, SW, t=0.9) + curve([(318, 300), (300, 350), (310, 392)], HAIR_D, 5),
           pivot=(505, 458), parent='head', z=5.4)
    R.part('ear', circ(350, 378, 29, SKIN, OL, SW) + curve([(338, 368), (350, 378), (344, 392)], OL, 4), (350, 378), 'head', 6.2)

    eL, eR, er = (444, 304), (566, 300), 54
    rings = circ(eL[0], eL[1], er, None, OL, SW) + circ(eR[0], eR[1], er, None, OL, SW)
    EP = (505, 302)
    R.part('eyeW', circ(eL[0], eL[1], er, '#ffffff') + circ(eR[0], eR[1], er, '#ffffff'), EP, 'head', 6.5,
           grp='eyes', var=('open', 'half'), tag='eyeW', bone='eyes')
    R.part('pupils', circ(eL[0] + 12, eL[1] + 2, 13.5, '#16110f') + circ(eR[0] - 8, eR[1] + 2, 13.5, '#16110f'), EP,
           'head', 6.6, grp='eyes', var=('open', 'half'), clip='eyeW', bone='pupils')
    R.part('eyeO', rings, EP, 'head', 6.7, grp='eyes', var='open', bone='eyes')
    lid = clipped('M370,220H640V300H370Z', circ(eL[0], eL[1], er, SKIN) + circ(eR[0], eR[1], er, SKIN))
    R.part('eyeH', lid + rings + curve([(eL[0] - 53, 300), (eL[0] + 53, 298)], OL, 6) + curve([(eR[0] - 53, 298), (eR[0] + 53, 296)], OL, 6),
           EP, 'head', 6.7, grp='eyes', var='half', bone='eyes')
    R.part('eyeB', curve([(394, 302), (444, 326), (494, 302)], OL, 8) + curve([(516, 298), (566, 322), (616, 298)], OL, 8),
           EP, 'head', 6.7, grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', curve([(396, 324), (444, 278), (492, 324)], OL, 9) + curve([(518, 320), (566, 274), (614, 320)], OL, 9),
           EP, 'head', 6.7, grp='eyes', var='happy', bone='eyes')
    R.part('nose', path(spline([(492, 366), (494, 336), (518, 320), (544, 336), (542, 364)], False), NOSE, OL, 6),
           (518, 348), 'head', 8.1)

    # ---------------- mouths (default: the big radical grin)
    MP = (522, 430)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.9, grp='mouth', var=var, bone='mouth')

    def M(pts): return xf(pts, 0.82, (518, 424), (4, 4))

    grin = [(410, 392, 'c'), (470, 404), (540, 404), (600, 392), (638, 370, 'c'), (634, 420), (606, 456), (556, 476), (500, 476),
            (448, 458), (420, 428)]
    gd = spline(grin)
    mouth('grin', path(gd, '#ffffff') + clipped(gd, curve([(416, 432), (470, 444), (540, 446), (600, 434), (636, 412)], OL, 4)
                                                  + ''.join(curve([(x, 380), (x + 3, 490)], OL, 3) for x in (452, 492, 532, 572, 608)))
          + path(gd, None, OL, SW) + curve([(400, 380), (412, 396)], OL, 6) + curve([(646, 358), (636, 374)], OL, 6))
    mouth('smile', curve([(430, 408), (474, 432), (526, 440), (580, 430), (626, 398)], OL, 8)
          + curve([(420, 398), (434, 412)], OL, 6) + curve([(634, 388), (622, 402)], OL, 6))
    op = M([(432, 396, 'c'), (520, 408), (608, 390, 'c'), (598, 436), (560, 462), (512, 466), (462, 454), (440, 428)])
    od = spline(op)
    mouth('open', path(od, MOUTH) + clipped(od, ell(524, 462, 44, 18, TONGUE))
          + toothy(od, M([(432, 396), (520, 408), (608, 390)]), M([(436, 420), (520, 432), (605, 414)]), (486, 524, 562), 396, 436)
          + path(od, None, OL, SW))
    wd = M([(426, 384, 'c'), (520, 394), (614, 380, 'c'), (612, 440), (574, 480), (514, 490), (458, 474), (428, 436)])
    wdd = spline(wd)
    mouth('wide', path(wdd, MOUTH) + clipped(wdd, ell(524, 482, 50, 24, TONGUE))
          + toothy(wdd, M([(426, 384), (520, 394), (614, 380)]), M([(428, 410), (520, 420), (613, 406)]), (484, 524, 564), 386, 424)
          + path(wdd, None, OL, SW))
    sm = M([(458, 406, 'c'), (520, 414), (582, 404, 'c'), (570, 436), (520, 448), (470, 438)])
    smd = spline(sm)
    mouth('small', path(smd, MOUTH) + clipped(smd, ell(524, 448, 30, 12, TONGUE))
          + toothy(smd, M([(458, 406), (520, 414), (582, 404)]), M([(460, 420), (520, 428), (581, 418)]), (), 0, 0) + path(smd, None, OL, SW))
    mouth('o', ell(526, 434, 24, 28, MOUTH, OL, SW) + clipped(spline([(502, 434), (526, 406), (550, 434), (526, 462)]),
                                                                ell(526, 462, 19, 10, TONGUE)))
    ee = [(424, 400, 'c'), (524, 412), (624, 390, 'c'), (612, 436), (526, 458), (440, 442)]
    eed = spline(ee)
    mouth('ee', path(eed, '#ffffff') + clipped(eed, curve([(428, 426), (526, 436), (620, 416)], OL, 4)
                                                 + ''.join(curve([(x, 390), (x + 2, 462)], OL, 3) for x in (470, 508, 546, 584)))
          + path(eed, None, OL, SW))
    mouth('sad', curve(M([(462, 446), (520, 424), (578, 444)]), OL, 8))
    mouth('wavy', curve(M([(454, 430), (478, 420), (504, 434), (530, 420), (556, 434), (584, 422)]), OL, 8, t=1.2))
    mouth('pout', curve(M([(482, 434), (520, 420), (558, 434)]), OL, 8) + curve(M([(502, 452), (520, 446), (538, 452)]), OL, 5))
    mouth('smirk', curve([(462, 432), (510, 440), (566, 432), (610, 404)], OL, 8) + curve([(618, 394), (606, 408)], OL, 6))

    # ---------------- sideburn hair, backwards cap, big quiff poking out the front
    fr = [(336, 196), (420, 190), (404, 240), (380, 268), (366, 312), (362, 362, 'c'), (346, 332), (336, 280)]
    rt = [(650, 186), (694, 198), (696, 252), (682, 300, 'c'), (672, 262), (656, 236)]
    R.part('hair_front', shape(fr, HAIR, OL, SW, t=0.9) + shape(rt, HAIR, OL, SW, t=0.9), pivot=(505, 300), parent='head', z=7.5)
    dome = [(326, 222, 'c'), (318, 152), (356, 96), (428, 62), (510, 56), (590, 72), (650, 112), (686, 160), (694, 206, 'c'),
            (600, 204), (500, 208), (400, 214)]
    dd = spline(dome)
    front = clipped(dd, shape([(760, 40), (566, 50), (552, 110), (548, 170), (552, 240), (760, 240)], CAP_B, OL, 6))
    R.part('hat', path(dd, CAP_W, OL, SW) + front + path(dd, None, OL, SW), pivot=(505, 210), parent='head', z=7.8)
    quiff = [(470, 216, 'c'), (452, 160), (476, 96), (536, 52), (612, 30), (690, 10, 'c'), (676, 56), (736, 58, 'c'), (712, 104),
             (730, 160), (712, 214, 'c'), (668, 232), (610, 226), (552, 236), (510, 226)]
    R.part('quiff', shape(quiff, HAIR, OL, SW, t=0.9) + curve([(520, 150), (560, 96), (628, 64)], HAIR_D, 5)
           + curve([(600, 190), (640, 140), (690, 118)], HAIR_D, 5), pivot=(590, 220), parent='head', z=7.9)

    # ---------------- sunglasses
    lensL = [(388, 262, 'c'), (504, 256, 'c'), (500, 318), (470, 348), (420, 350), (392, 322)]
    lensR = [(522, 254, 'c'), (636, 246, 'c'), (634, 306), (612, 338), (562, 344), (530, 318)]

    def shades(dy=0, rot=0, lens_op=0.85):
        out = ''
        arm = curve([(392, 272), (352, 286)], OL, 22) + curve([(392, 272), (352, 286)], GREEN, 11)
        br = curve([(498, 268), (528, 266)], OL, 24) + curve([(498, 268), (528, 266)], GREEN, 13)
        for lp in (lensL, lensR):
            out += path(spline(lp, True, 0.7), None, OL, 30)
        out += arm + br
        for lp in (lensL, lensR):
            d = spline(lp, True, 0.7)
            x0 = lp[0][0]
            glare = ''.join(poly([(x0 + o, 360), (x0 + o + 18, 360), (x0 + o + 62, 240), (x0 + o + 44, 240)], LENS_L) for o in (14, 46))
            out += path(d, None, GREEN, 17) + path(d, LENS, None, 0, op=lens_op) + clipped(d, g(glare, op=0.75)) + path(d, None, OL, 4)
        tf = 'translate(0 %s) rotate(%s 512 300)' % (dy, rot) if (dy or rot) else None
        return g(out, tf=tf)

    R.part('shades_on', shades(), (512, 300), 'head', 8.0, grp='shades', var='on', bone='shades')
    R.part('shades_up', shades(-104, -3), (512, 200), 'head', 8.3, grp='shades', var='up', bone='shades')
    R.part('shades_off', '', (512, 300), 'head', 8.0, grp='shades', var='off', bone='shades')

    # ---------------- brows (float above the shades)
    R.default['brows'] = 'none'

    def brow(var, svg): R.part('brow_' + var, svg, (505, 236), 'head', 8.2, grp='brows', var=var, bone='brows')
    brow('angry', curve([(398, 222), (490, 250)], OL, 10) + curve([(522, 248), (612, 216)], OL, 10))
    brow('sad', curve([(396, 250), (440, 230), (488, 222)], OL, 9) + curve([(524, 220), (572, 226), (616, 244)], OL, 9))
    brow('up', curve([(400, 226), (444, 208), (488, 222)], OL, 9) + curve([(522, 220), (568, 204), (612, 218)], OL, 9))

    R.anchor('head_top', 'head', 560, 30)
    R.anchor('face', 'head', 510, 330)
    R.anchor('mouth', 'head', MP[0], MP[1])
    R.anchor('chest', 'body', 500, 600)
    R.anchor('feet', 'body', 500, 962)

    R.mouths = dict(closed='smile', small='small', open='open', wide='wide', o='o', ee='ee', rest='grin')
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
        # both hands thrown out in "finger guns", wide stance (the model-sheet pose)
        'fingerguns': {'armL': (48,), 'foreL': (62,), 'armR': (-58,), 'foreR': (-74,), 'legL': (14,), 'shinL': (-14,),
                       'legR': (-14,), 'shinR': (14,), 'head': (-4,), 'body': (0, 0, 8)},
        'radical': {'armR': (-150,), 'foreR': (-20,), 'armL': (40,), 'foreL': (-100,), 'head': (5,), 'body': (3,)},
        'hug': {'armL': (60,), 'foreL': (-90,), 'armR': (-60,), 'foreR': (90,)},
        'up1': {'armR': (-165,), 'foreR': (-8,), 'armL': (20,), 'foreL': (20,)},
        'sad': {'armL': (6,), 'armR': (-6,), 'head': (0, 0, 14), 'body': (0, 0, 0, 1, 0.98)},
        'kick': {'legL': (38,), 'shinL': (70,)},
        'punch': {'armR': (-92,), 'foreR': (0,), 'armL': (40,), 'foreL': (-110,), 'body': (6,)},
    }
    R.default['eyes'] = 'half'      # cool half-lidded eyes are his neutral look (seen faintly through the shades)
    R.emo = {
        'cool': dict(eyes='half', mouth='grin'),
        'happy': dict(eyes='open', mouth='grin', brows='up'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='grin', brows='up'),
        'wow': dict(eyes='open', mouth='o', brows='up'), 'angry': dict(eyes='open', brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smirk'),
        'uneasy': dict(eyes='open', brows='sad', mouth='wavy'), 'shout': dict(eyes='open', mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(eyes='open', brows='sad', mouth='smile'),
        'pout': dict(brows='angry', mouth='pout'),
    }
    return R
