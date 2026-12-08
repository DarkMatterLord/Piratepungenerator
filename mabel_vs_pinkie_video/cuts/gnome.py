"""A gnome - the supplied picture cut into a jointed paper puppet: arms with an elbow in the middle of the sleeve and
hands that can be swapped (open / pointing / fist), short legs that bend at the knee (trouser leg + shoe), head and hat.
The upper arms are pinned on BEHIND the beard (as the picture shows them), the forearms and hands lie in front of it, so
a lowered arm or a hand at the chin is not lost behind that enormous beard."""
from cut import Cut, ell, hand

INK = '#14110f'
BLUE, SKIN, TROU = '#638299', '#fccbae', '#453f3a'
# joints (picture px).  F = the arm on the right of the picture (the side he faces), B = the other one
SF, EF, WF = (518, 437), (548, 387), (566, 356)
SB, EB, WB = (202, 539), (144, 561), (103, 577)
HN, KN = (432, 676), (432, 742)          # N = the leg on the right of the picture (its shoe points the way he faces)
HF, KF = (240, 676), (238, 742)
# roughly the silhouette of head + beard + coat: where a forearm lies ON the body its elbow needs an outline of its own
BODY = [(188, 500), (150, 450), (165, 395), (205, 385), (215, 290), (290, 15), (445, 290), (480, 330), (505, 385), (552, 440),
        (562, 520), (552, 600), (505, 640), (512, 700), (160, 700), (166, 640), (186, 600)]


def _inside(poly, x, y):
    n = len(poly); c = False
    for i in range(n):
        (x0, y0), (x1, y1) = poly[i], poly[(i + 1) % n]
        if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0): c = not c
    return c


def build():
    R = Cut('gnome', ground=(330, 812), faces=1, kind='human', height=800)
    R.part('head', [(120, 520), (200, 560), (330, 580), (470, 560), (560, 500), (560, 250), (450, -40), (130, -40), (120, 300)],
           pivot=(330, 520), feather=30)
    # the tip of the hat wobbles
    R.part('hairH', [(200, 300), (190, -40), (450, -40), (430, 260), (330, 280)], pivot=(300, 270), parent='head', feather=14,
           ramp=((300, 260), (290, 60)), tip=(290, 30))

    # ---- the raised arm (right of the picture)
    R.piece('upF', [(505, 362), (591, 412), (568, 468), (553, 452), (548, 428), (538, 410), (518, 400), (503, 392), (496, 380)],
            pivot=SF, seeds=[(535, 400), (550, 425)], z=-3, cg=4, caps=[EF + (40,)],
            shapes=[('circ', EF, 43, BLUE, INK, 7), ('cap', SF, EF, 48, 41, BLUE, INK, 7)])
    R.piece('loF', [(505, 362), (591, 412), (605, 378), (590, 351), (562, 336), (530, 329), (521, 342)], pivot=EF,
            seeds=[(560, 372), (575, 380)], z=4, under='clear', kb=0, cg=4, parent='upF', caps=[EF + (40,)])
    R.drawn('elF', EF, WF, [('circ', EF, 43, BLUE, INK, 7)], z=3.9, parent='loF', hide=True)
    R.piece('handF', [(527, 346), (545, 339), (575, 353), (598, 386), (625, 374), (672, 345), (668, 270), (600, 225), (520, 255),
                      (512, 320)], pivot=WF, seeds=[(590, 320), (550, 300), (585, 270), (620, 300), (640, 338), (565, 335)],
            z=4.1, under='clear', kb=0, cg=4, parent='loF', tip=(608, 292), group='handF', variant='open', nobrad=True)
    R.drawn('handF_point', WF, (608, 292), hand('point', WF, -59.7, 92, SKIN, INK, thumb=1, lw=7), z=4.1, parent='loF',
            group='handF', variant='point')
    R.drawn('handF_fist', WF, (590, 315), hand('fist', WF, -59.7, 92, SKIN, INK, thumb=1, lw=7), z=4.1, parent='loF',
            group='handF', variant='fist')

    # ---- the arm held out to the side (left of the picture)
    R.piece('upB', [(126, 512), (162, 610), (185, 602), (190, 548), (186, 498), (176, 495)], pivot=SB,
            seeds=[(160, 550), (170, 575), (165, 525)], z=-3.1, cg=4, caps=[EB + (40,)],
            shapes=[('circ', EB, 43, BLUE, INK, 7), ('cap', SB, EB, 47, 42, BLUE, INK, 7)])
    R.piece('loB', [(126, 512), (162, 610), (121, 624), (110, 619), (104, 598), (95, 572), (80, 540), (88, 529)], pivot=EB,
            seeds=[(125, 570), (115, 550)], z=5, under='clear', kb=0, cg=4, parent='upB', caps=[EB + (40,)])
    R.drawn('elB', EB, WB, [('circ', EB, 43, BLUE, INK, 7)], z=4.9, parent='loB', hide=True)
    R.piece('handB', [(93, 535), (112, 575), (122, 616), (118, 640), (80, 665), (-10, 645), (-10, 555), (40, 518), (76, 522)],
            pivot=WB, seeds=[(60, 590), (55, 555), (30, 582), (50, 612), (80, 632), (92, 585)], z=5.1, under='clear', kb=0, cg=4,
            parent='loB', tip=(30, 588), group='handB', variant='open', nobrad=True)
    R.drawn('handB_point', WB, (30, 588), hand('point', WB, 159.6, 92, SKIN, INK, thumb=-1, lw=7), z=5.1, parent='loB',
            group='handB', variant='point')
    R.drawn('handB_fist', WB, (55, 586), hand('fist', WB, 159.6, 92, SKIN, INK, thumb=-1, lw=7), z=5.1, parent='loB',
            group='handB', variant='fist')

    # ---- legs: a trouser leg that runs up under the coat, and the shoe with the end of the trouser leg
    R.piece('thN', [(376, 716), (392, 713), (470, 706), (486, 700), (490, 742), (374, 742)], pivot=HN, seeds=[(430, 730)],
            z=-5, cg=4, tip=KN, caps=[KN + (46,)],
            shapes=[('circ', KN, 49, TROU, INK, 7), ('cap', HN, KN, 47, 47, TROU, INK, 7)])
    R.piece('shN', [(374, 742), (490, 742), (500, 752), (560, 770), (560, 822), (372, 822)], pivot=KN,
            seeds=[(430, 750), (480, 785), (420, 780), (520, 790), (450, 800), (400, 795)], tol=40, z=-4.9, cg=4, parent='thN',
            tip=(432, 806), caps=[KN + (46,)])
    R.piece('thF', [(184, 706), (200, 708), (280, 716), (296, 716), (292, 742), (180, 742)], pivot=HF, seeds=[(240, 728)],
            z=-6, cg=4, tip=KF, caps=[KF + (46,)],
            shapes=[('circ', KF, 49, TROU, INK, 7), ('cap', HF, KF, 47, 47, TROU, INK, 7)])
    R.piece('shF', [(180, 742), (292, 742), (296, 822), (110, 822), (110, 770), (172, 750)], pivot=KF,
            seeds=[(240, 750), (200, 780), (260, 780), (150, 790), (230, 800), (270, 795)], tol=40, z=-5.9, cg=4, parent='thF',
            tip=(238, 806), caps=[KF + (46,)])
    # that shoe points away from the way he faces: fine while he stands, wrong once the leg is swung out in front of
    # him or folded under him - then a copy of the other leg (shoe pointing forward) takes its place
    R.clone('thF2', 'thN', dx=-192, dy=0, z=-6, shade=0.96, hide=True)
    R.clone('shF2', 'shN', dx=-192, dy=0, z=-5.9, parent='thF2', shade=0.96)

    # ---- the body where the limbs were lifted off: the outlines they used to interrupt
    R.patch([('line', [(183, 499), (184, 520), (185, 548), (184, 575), (187, 597)], INK, 8),              # side of the beard
             ('line', [(214, 601), (196, 600), (181, 603), (175, 622)], INK, 8),                          # shoulder of the coat
             ('line', [(184, 701), (200, 705), (240, 710), (280, 714), (298, 715)], INK, 7),              # hem
             ('line', [(374, 716), (392, 713), (430, 709), (470, 703), (490, 697)], INK, 7)], 'over')

    # ---- face
    # near eye: its top is cut straight by the brim of the hat
    R.eye([(277, 355), (296, 348.5), (315, 343), (334, 337.5), (352, 332), (359, 331), (369, 340), (376.5, 353), (379, 370),
           (378, 385), (373.5, 399.5), (364, 411.5), (349.5, 420), (330, 423.5), (310.5, 420.5), (293.5, 411.5), (280.5, 397),
           (274, 380), (274, 365)], pupil=(328.4, 360.6, 9.5), skin=(165, 440), pr=24)
    # far eye: tucked behind the near one and the nose
    R.eye([(379, 341), (387, 326), (400, 317), (423, 311.5), (445, 317.5), (460, 328.5), (471.5, 345), (473.5, 362), (471, 380),
           (461.5, 393), (454, 401), (441, 391), (421, 381.5), (401, 378), (390, 379), (388, 366), (384, 352)],
          pupil=(423.9, 350.9, 9), skin=(165, 440), pr=24, full=ell(424, 357, 50, 47, 0, 14))
    R.meta['look'] = 6
    R.meta['soft_max'] = dict(hairH=8)
    R.meta['knee_r'] = 44
    R.anchor('head_top', 290, 15); R.anchor('face', 370, 400); R.anchor('mouth', 345, 530); R.anchor('eye', 327, 377)
    R.anchor('chest', 350, 640); R.anchor('feet', 330, 812); R.anchor('seat', 335, 716)
    R.anchor('handL', 60, 590, on='handB'); R.anchor('handR', 590, 320, on='handF')
    R.anchor('handB', 60, 590, on='handB'); R.anchor('handF', 590, 320, on='handF')
    R.anchor('heelN', 392, 808, on='shN'); R.anchor('toeN', 536, 804, on='shN')
    R.anchor('heelF', 200, 808, on='shF2'); R.anchor('toeF', 344, 804, on='shF2')
    R.role('armF', 'upF', 'loF', 'handF'); R.role('armB', 'upB', 'loB', 'handB')
    R.role('legN', 'thN', 'shN'); R.role('legF', 'thF2', 'shF2')

    def animate(T, S, info):
        # an elbow that lies on the beard / coat gets its own outlined rim (off the body the upper arm's rim does that)
        vis = T.setdefault('@vis', {})
        for ring, lo, e in (('elF', 'loF', EF), ('elB', 'loB', EB)):
            x, y = R.forward_pt(e[0], e[1], T, lo)
            if _inside(BODY, x, y): vis[ring] = 1
        th, sh = T.get('thF2'), T.get('shF2')
        a = th[0] if th else 0.0; b = a + (sh[0] if sh else 0.0)
        if info.get('anim') in ('walk', 'run', 'trot', 'gallop') or abs(a) > 40 or abs(b) > 35:
            vis['thF'] = 0; vis['thF2'] = 1
        else:                                                    # the picture's own leg does what the copy was told to do
            if th: T['thF'] = list(th)
            if sh: T['shF'] = list(sh)
    R.animate = animate
    return R
