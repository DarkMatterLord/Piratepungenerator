"""Cool Dipper (sunglasses, vest, finger guns) - the supplied picture cut into a fully jointed paper puppet: two-part
arms with the finger-gun hands of the picture (plus paper fists and a paper pointing hand), two-part legs: the leg whose
shoe points the way he looks, and a copy of it for the other one.  The picture's own second leg (wide stance, shoe
pointing the other way) is kept as one piece and only shows in the picture's own pose ('art' / 'fingerguns')."""
import math
from cut import Cut, ell, hand

INK = '#0a0808'
SKIN, RED, BLUE, GREY = (180, 470), (250, 420), (262, 520), (450, 590)
ART_POSES = ('art', 'fingerguns')


def build():
    R = Cut('cooldipper', ground=(350, 816), faces=1, kind='human', height=800)
    R.part('head', [(312, 378), (250, 370), (170, 392), (-100, 400), (-100, -120), (760, -120), (760, 200), (520, 290),
                    (474, 318), (440, 352), (402, 376)], pivot=(360, 384), feather=13)
    R.part('hair', [(330, -40), (520, -40), (520, 150), (440, 150), (380, 110), (330, 60)], pivot=(380, 110), parent='head',
           feather=12, ramp=((370, 110), (440, 50)), tip=(440, 60))

    # ---- the arm on the left of the picture (it trails): short sleeve + upper arm, forearm, finger-gun hand
    EL, WL = (218, 484), (152, 456)
    R.piece('upB', [(208, 461), (229, 516), (240, 510), (250, 492), (256, 476), (268, 456), (283, 398), (246, 388), (212, 430),
                    (200, 450)], pivot=(264, 416), z=5, under='clear', kb=0, cg=5, caps=[EL + (24,)], tip=EL,
            shapes=[('circ', EL, 21, SKIN, INK, 6)])
    R.piece('loB', [(208, 461), (229, 516), (200, 530), (140, 510), (151, 490), (152, 420), (180, 430)],
            pivot=EL, z=5.1, under='clear', kb=0, cg=5, parent='upB', caps=[EL + (24,)], tip=WL,
            shapes=[('circ', WL, 20, SKIN, INK, 6)])
    R.piece('handB', [(152, 420), (151, 490), (130, 515), (-20, 510), (-20, 320), (116, 336), (140, 396)],
            pivot=WL, z=5.2, under='clear', kb=0, cg=5, parent='loB', tip=(60, 455), group='handB', variant='open',
            shapes=[('circ', WL, 19, SKIN, None)])
    R.drawn('handB_point', WL, (60, 420), hand('point', WL, 203, 122, SKIN, INK, thumb=1, lw=6), z=5.2, parent='loB',
            group='handB', variant='point')
    R.drawn('handB_fist', WL, (95, 432), hand('fist', WL, 203, 150, SKIN, INK, thumb=1, lw=6), z=5.2, parent='loB',
            group='handB', variant='fist')

    # ---- the arm on the right of the picture (it leads)
    ER, WR = (522, 402), (534, 338)
    R.piece('upF', [(505, 366), (500, 392), (538, 432), (510, 446), (488, 424), (470, 404), (445, 367), (460, 344), (494, 356)],
            pivot=(458, 372), z=6, under='clear', kb=0, cg=5, caps=[ER + (24,)], tip=ER,
            shapes=[('circ', ER, 21, SKIN, INK, 6)])
    R.piece('loF', [(505, 366), (500, 392), (538, 432), (575, 420), (566, 350), (556, 348), (510, 328), (495, 340)],
            pivot=ER, z=6.1, under='clear', kb=0, cg=5, parent='upF', caps=[ER + (24,)], tip=WR,
            shapes=[('circ', WR, 20, SKIN, INK, 6)])
    R.piece('handF', [(510, 328), (556, 348), (566, 352), (600, 370), (700, 340), (700, 180), (500, 180), (495, 300)],
            pivot=WR, z=6.2, under='clear', kb=0, cg=5, parent='loF', tip=(600, 290), group='handF', variant='open',
            shapes=[('circ', WR, 19, SKIN, None)])
    R.drawn('handF_fist', WR, (545, 280), hand('fist', WR, -79, 150, SKIN, INK, thumb=1, lw=6), z=6.2, parent='loF',
            group='handF', variant='fist')

    # ---- legs, pinned on behind the body: the right leg of the picture, cut at the knee, and a copy of it
    HR, KR = (432, 568), (531, 614)
    R.piece('thF', [(392, 607), (497, 532), (520, 525), (600, 570), (588, 598), (476, 634), (450, 640), (400, 622)],
            pivot=HR, z=-3, cg=2, caps=[KR + (42,)], tip=KR,
            shapes=[('circ', KR, 42, GREY, INK, 7), ('cap', HR, KR, 42, 40, GREY, INK, 7)])
    R.piece('shF', [(476, 634), (588, 598), (640, 640), (700, 760), (700, 840), (400, 840), (400, 700), (440, 660)],
            pivot=KR, z=-2.9, cg=2, parent='thF', caps=[KR + (42,)], tip=(545, 812))
    DX = -76
    R.clone('thN', 'thF', dx=DX, dy=0, z=-2)
    R.clone('shN', 'shF', dx=DX, dy=0, z=-1.9, parent='thN')
    R.piece('legA', [(390, 607), (326, 569), (262, 553), (240, 548), (150, 560), (100, 640), (20, 760), (20, 840), (300, 840),
                     (290, 700), (300, 640), (370, 625)], pivot=(340, 590), z=-1.5, cg=2, hide=True, tip=(150, 812),
            shapes=[('circ', (345, 588), 24, GREY, None)])

    # ---- the vest where the sleeves were lifted off
    R.patch([('poly', [(247, 389), (283, 399), (264, 458), (243, 503), (241, 524), (266, 524), (300, 402)], BLUE, None, None, False),
             ('poly', [(468, 336), (447, 366), (470, 401), (504, 442), (490, 456), (430, 400), (430, 350)], BLUE, None, None, False)], 'under')
    R.patch([('line', [(247, 389), (266, 394), (283, 399), (277, 420), (270, 442), (264, 458), (255, 474), (247, 489),
                       (243, 503), (241, 522)], INK, 6),
             ('line', [(468, 336), (457, 350), (449, 366), (458, 384), (470, 401), (486, 419), (506, 444)], INK, 6)], 'over')

    R.anchor('head_top', 330, 20); R.anchor('face', 360, 250); R.anchor('mouth', 362, 292); R.anchor('eye', 400, 220)
    R.anchor('chest', 365, 450); R.anchor('feet', 350, 816)
    R.anchor('handL', 40, 452, on='handB'); R.anchor('handR', 640, 285, on='handF')
    R.anchor('heelF', 445, 814, on='shF'); R.anchor('toeF', 648, 814, on='shF')
    R.anchor('heelN', 445 + DX, 814, on='shN'); R.anchor('toeN', 648 + DX, 814, on='shN')
    R.anchor('seat', 385, 612)
    R.role('armB', 'upB', 'loB', 'handB'); R.role('armF', 'upF', 'loF', 'handF')
    R.role('legN', 'thN', 'shN'); R.role('legF', 'thF', 'shF')

    static = {}

    def animate(T, S, info):
        if info.get('pose') == 'fingerguns':
            # his finger-gun pose IS the picture: keep the picture's arms and legs, with only the motion on top
            if not static:
                import cutpose as CP
                sk = CP.skel(R); static.update(CP.solve(sk, CP.full(sk, CP.lookup(sk, 'fingerguns')), ground=False))
            for n in ('upF', 'loF', 'upB', 'loB'):
                if n in T and n in static: T[n][0] -= static[n][0]
            for n in ('thF', 'shF', 'thN', 'shN'): T[n] = [0.0, 0.0, 0.0, 1.0, 1.0]
            T.setdefault('@var', {}).update(handF='open', handB='open')
            r = T.get('root')
            if r: r[0] -= static['root'][0]; r[1] = 0.0; r[2] = 0.0
        # the picture's hands are cocked at the wrist (finger guns): straighten them as the forearm leaves its place
        for hnd, fore, bend in (('handF', 'loF', -70.0), ('handB', 'loB', 22.0)):
            r = abs((R.piece_rot(fore, T) + 180.0) % 360.0 - 180.0)
            k = min(1.0, r / 40.0); k = k * k * (3 - 2 * k)
            v = T.setdefault(hnd, [0.0, 0.0, 0.0, 1.0, 1.0]); v[0] += bend * k
        if info.get('pose') in ART_POSES:                    # the picture's own wide-stance leg
            vis = T.setdefault('@vis', {}); vis['legA'] = 1; vis['thN'] = 0
    R.animate = animate
    return R
