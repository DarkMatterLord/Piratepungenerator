"""Mabel Pines - the supplied picture cut into a fully jointed paper puppet: two-part arms with hands that can be
swapped (open / pointing / fist), two-part legs (the second leg is a copy of the one the picture shows), head and hair."""
from cut import Cut, ell, hand

INK = '#180e0d'
SKIN, PINK, HAIR = (60, 320), (200, 380), (160, 500)


def build():
    R = Cut('mabel', ground=(372, 822), faces=1, kind='human', height=800)
    R.part('head', [(60, 262), (-90, 240), (-90, -120), (560, -120), (575, 200), (512, 318), (470, 352), (402, 374), (338, 362),
                    (296, 336), (236, 296), (150, 286)], pivot=(392, 352), feather=13)
    R.part('hair', [(285, 440), (280, 600), (255, 660), (40, 700), (20, 430), (130, 436)], pivot=(240, 450), feather=16,
           ramp=((250, 440), (170, 640)), tip=(170, 600))

    # ---- the arm on the left of the picture (nearer to us; trails behind her): in front of everything
    R.piece('upB', [(291, 360), (325, 414), (322, 466), (250, 462), (205, 458), (205, 298), (240, 316)],
            pivot=(300, 410), seeds=[(260, 400), (232, 380), (285, 420)], z=5, under='clear', kb=0, cg=5, caps=[(215, 381, 52)],
            shapes=[('circ', (215, 381), 55, PINK, INK, 7), ('circ', (300, 410), 26, PINK, None)])
    R.piece('loB', [(226, 300), (226, 468), (150, 450), (96, 440), (96, 300), (124, 282), (160, 296)],
            pivot=(215, 381), seeds=[(180, 375), (160, 350), (127, 372), (122, 395), (130, 345)], z=5.1, under='clear', kb=0, cg=5,
            parent='upB', caps=[(215, 381, 52)],
            shapes=[('poly', [(112, 304), (136, 296), (146, 330), (128, 350), (108, 336)], (127, 372), INK, 6, False)])
    R.piece('handB', [(152, 250), (150, 300), (140, 346), (112, 354), (70, 420), (-40, 400), (-40, 250), (60, 228)],
            pivot=(128, 322), seeds=[(60, 320), (75, 290), (100, 316), (45, 345), (62, 268), (120, 322)], z=5.2, under='clear', kb=0,
            cg=5, parent='loB', tip=(40, 328), group='handB', variant='open', nobrad=True,
            shapes=[('circ', (128, 322), 13, SKIN, None)])
    R.drawn('handB_point', (128, 322), (40, 328), hand('point', (128, 322), 212, 104, SKIN, INK, thumb=1, lw=6.5), z=5.2,
            parent='loB', group='handB', variant='point')
    R.drawn('handB_fist', (128, 322), (70, 326), hand('fist', (128, 322), 212, 104, SKIN, INK, thumb=1, lw=6.5), z=5.2,
            parent='loB', group='handB', variant='fist')
    R.erase('trimB', [(293, 352), (330, 412), (350, 434), (326, 468), (318, 468), (322, 414), (288, 362)])

    # ---- the arm on the right of the picture (further from us; leads): behind the body and the head
    R.piece('upF', [(440, 350), (474, 259), (606, 381), (590, 430), (500, 455), (440, 440)],
            pivot=(468, 398), seeds=[(520, 350), (500, 390), (540, 380)], z=-5, caps=[(540, 320, 56)],
            shapes=[('circ', (540, 320), 59, PINK, INK, 7), ('cap', (464, 402), (540, 320), 36, 55, PINK, INK, 7)])
    R.piece('loF', [(474, 259), (606, 381), (632, 300), (612, 240), (590, 212), (572, 186), (530, 172), (478, 236)],
            pivot=(540, 320), seeds=[(545, 270), (570, 300), (550, 235)], z=-4.9, parent='upF', caps=[(540, 320, 56)],
            shapes=[('cap', (540, 320), (556, 250), 54, 44, PINK, INK, 7)])
    R.piece('handF', [(566, 150), (700, 140), (720, 290), (612, 290), (600, 268), (586, 240), (574, 204)],
            pivot=(585, 228), seeds=[(606, 215), (650, 205), (672, 236), (598, 180), (640, 180)], z=-5.1, parent='loF',
            tip=(672, 212), group='handF', variant='open', shapes=[('circ', (585, 230), 15, SKIN, None)])
    R.drawn('handF_point', (585, 228), (672, 212), hand('point', (585, 228), -62, 104, SKIN, INK, thumb=1, lw=6.5), z=-5.1,
            parent='loF', group='handF', variant='point')
    R.drawn('handF_fist', (585, 228), (640, 218), hand('fist', (585, 228), -62, 104, SKIN, INK, thumb=1, lw=6.5), z=-5.1,
            parent='loF', group='handF', variant='fist')

    # ---- legs: the standing leg of the picture, cut at the knee, and a copy of it for the other leg
    LEG = (385, 690)
    R.piece('thF', [(346, 665), (440, 665), (428, 714), (338, 714)], pivot=(399, 634), seeds=[(385, 690), (392, 676)], z=-6,
            caps=[(379, 700, 20)], shade=0.9, tip=(379, 700),
            shapes=[('circ', (379, 700), 22, LEG, INK, 6.5), ('cap', (399, 634), (379, 700), 21, 21, LEG, INK, 7)])
    R.piece('shF', [(320, 692), (424, 692), (440, 756), (486, 786), (486, 834), (316, 834)], pivot=(379, 700), z=-5.9, parent='thF',
            caps=[(379, 700, 20)], shade=0.9, tip=(360, 800))
    R.erase('trimL', [(350, 648), (436, 648), (434, 668), (348, 668)])
    R.clone('thN', 'thF', dx=-60, dy=0, z=-4, shade=1 / 0.9)
    R.clone('shN', 'shF', dx=-60, dy=0, z=-3.9, parent='thN', shade=1 / 0.9)
    # the kicked-up leg of the picture: only shown when a pose asks for it
    R.piece('kick', [(322, 612), (334, 700), (300, 760), (60, 800), (40, 640), (150, 560), (262, 588)], pivot=(300, 652),
            seeds=[(262, 682), (205, 640), (160, 675), (185, 615)], tip=(190, 660), z=1, under='clear', kb=0, cg=5, hide=True)

    # ---- what the body looks like where the limbs were lifted off
    SKIRT = (370, 620)
    R.patch([('poly', [(296, 356), (286, 376), (280, 398), (280, 426), (287, 452), (302, 476), (345, 480), (362, 440), (350, 400),
                       (320, 360)], PINK, None, None, False)], 'under')                          # near shoulder
    R.patch([('poly', [(126, 268), (130, 330), (142, 390), (155, 446), (200, 472), (312, 482), (332, 400), (312, 340), (230, 298),
                       (160, 268)], HAIR, None, None, False),                                    # her hair, behind the arm
             ('line', [(127, 270), (131, 330), (143, 390), (158, 444)], INK, 7)], 'under')
    R.patch([('line', [(213, 299), (232, 317), (258, 334), (282, 347), (298, 354)], INK, 7),      # jaw
             ('line', [(299, 357), (287, 375), (280, 398), (280, 426), (287, 452), (303, 474)], INK, 7),
             ('poly', [(458, 352), (472, 362), (480, 385), (482, 410), (482, 436), (466, 436), (462, 400), (460, 370)],
              PINK, None, None, False),                                                           # far shoulder
             ('line', [(459, 351), (473, 362), (481, 386), (483, 410), (481, 436)], INK, 7),
             ('poly', [(124, 588), (150, 628), (175, 645), (215, 650), (250, 642), (268, 626), (262, 606), (250, 585), (200, 578),
                       (150, 578)], HAIR, None, None, False),                                    # end of her hair
             ('line', [(150, 630), (175, 646), (215, 651), (250, 643), (270, 626)], INK, 7),
             ('poly', [(288, 628), (335, 648), (400, 656), (456, 647), (456, 640), (400, 646), (335, 638), (292, 620)],
              SKIRT, None, None, False),                                                          # skirt hem
             ('line', [(286, 628), (310, 641), (335, 650), (365, 656), (400, 658), (430, 656), (458, 649)], INK, 7)], 'over')

    # ---- face
    R.eye(ell(337, 200, 45, 42, 0, 10), pupil=(338, 187, 9.5), skin=(352, 124), pr=30)
    R.eye([(404, 123), (425, 128), (441, 145), (446, 163), (440, 182), (428, 193), (410, 187), (393, 193), (384, 178),
           (374, 162), (370, 148), (380, 132)], pupil=(405, 153, 8.5), skin=(352, 124), pr=26)
    R.set_mouth((398, 287), 76, 50, angle=-19, art='open', mood='smile', pad=1.14)
    R.anchor('head_top', 330, 14); R.anchor('face', 380, 220); R.anchor('mouth', 396, 286); R.anchor('eye', 337, 200)
    R.anchor('star', 357, 516); R.anchor('chest', 400, 480); R.anchor('feet', 372, 822); R.anchor('seat', 372, 652)
    R.anchor('handL', 66, 330, on='handB'); R.anchor('handR', 632, 214, on='handF')
    R.anchor('handB', 66, 330, on='handB'); R.anchor('handF', 632, 214, on='handF')
    R.anchor('heelF', 350, 820, on='shF'); R.anchor('toeF', 476, 820, on='shF')
    R.anchor('heelN', 290, 820, on='shN'); R.anchor('toeN', 416, 820, on='shN')
    R.role('armB', 'upB', 'loB', 'handB'); R.role('armF', 'upF', 'loF', 'handF')
    R.role('legN', 'thN', 'shN'); R.role('legF', 'thF', 'shF')
    return R
