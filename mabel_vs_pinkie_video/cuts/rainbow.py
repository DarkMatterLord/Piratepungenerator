"""Rainbow Dash (flying) - the supplied picture cut into a fully jointed paper puppet: four legs that each bend at the
knee, the rainbow tail, and soft zones for head, mane, ear and wing."""
from cut import Cut, ell

LINE = '#5aa0d4'
COAT = '#a6dbfd'


def level_head(T, S, ctx):
    """the head is a soft zone and cannot turn far on its neck - but when the body rears up or dips it should not
    simply tip over with it either: it leans against the body's turn as far as the paper allows"""
    rr = (T.get('root') or [0.0])[0]
    if abs(rr) > 0.5:
        v = T.setdefault('head', [0.0, 0.0, 0.0, 1.0, 1.0])
        v[0] += max(-18.0, min(18.0, -0.6 * rr))


def build():
    R = Cut('rainbow', ground=(540, 1183), faces=1, kind='pony', height=1150)
    # the rainbow tail: its own piece behind everything (one seed per stripe, the flood fill follows the colours)
    R.piece('tail', [(440, 630), (425, 660), (400, 705), (350, 770), (315, 810), (290, 880), (275, 960), (262, 1040), (230, 1120),
                     (150, 1250), (-60, 1250), (-60, 520), (380, 540)], pivot=(425, 672), z=-8, tip=(60, 1120),
            seeds=[(140, 650), (110, 700), (78, 800), (200, 650), (150, 700), (105, 800), (95, 900), (72, 1000), (260, 650),
                   (195, 700), (143, 800), (128, 900), (105, 1000), (340, 650), (245, 700), (180, 800), (165, 900), (148, 1000),
                   (95, 1100), (315, 700), (232, 800), (202, 900), (180, 1000), (125, 1100), (365, 700), (280, 800), (240, 900),
                   (225, 1000)])
    R.part('tailtip', [(-60, 840), (300, 840), (275, 960), (262, 1040), (230, 1120), (150, 1250), (-60, 1250)], pivot=(170, 860),
           piece='tail', feather=30, ramp=((180, 840), (60, 1120)), tip=(40, 1140))

    # ---- far front leg (the raised one): pinned on behind the chest.  The fold line inside the knee goes with the lower leg.
    R.piece('ffU', [(806, 572), (813, 600), (813, 630), (807, 660), (797, 686), (850, 684), (892, 652), (908, 614), (957, 526),
                    (1004, 462), (940, 462), (880, 488), (830, 532)], pivot=(762, 661), z=-5, caps=[(957, 526, 33)],
            tip=(957, 526),
            shapes=[('circ', (957, 526), 40, COAT, LINE, 9), ('cap', (762, 661), (957, 526), 36, 40, COAT, LINE, 9)],
            over=[('line', [(915, 599), (921, 582), (929, 563)], COAT, 14)])
    R.piece('ffL', [(903, 618), (908, 600), (916, 580), (925, 561), (957, 526), (1004, 462), (1070, 480), (1070, 750), (920, 750),
                    (880, 670)], pivot=(957, 526), z=-4.9, parent='ffU', caps=[(957, 526, 33)], tip=(972, 706))

    # ---- near front leg: in front of the body
    R.piece('fnU', [(745, 705), (712, 703), (680, 699), (650, 694), (634, 700), (629, 722), (624, 752), (630, 776), (644, 792),
                    (668, 800), (698, 811), (722, 822), (778, 790), (834, 762), (822, 748), (806, 734), (788, 721), (770, 712)],
            pivot=(692, 750), z=3, under='clear', kb=0, cg=5, caps=[(778, 790, 36)], tip=(778, 790),
            shapes=[('circ', (778, 790), 45, COAT, LINE, 9)], over=[('line', [(732, 803), (738, 795), (745, 786)], COAT, 13)])
    R.piece('fnL', [(706, 824), (719, 811), (723, 807), (740, 785), (778, 790), (834, 762), (856, 800), (856, 900), (800, 1010), (700, 1010),
                    (655, 900), (680, 850)], pivot=(778, 790), z=3.1, under='clear', kb=0, cg=5, parent='fnU',
            caps=[(778, 790, 36)], tip=(746, 974), nobrad=True)

    # ---- near hind leg: in front of the body, cut off level with the underside of the rump
    R.piece('bnU', [(376, 838), (392, 840), (440, 838), (490, 834), (516, 836), (505, 854), (487, 872), (464, 888), (449, 898),
                    (439, 909), (431, 925), (424, 955), (420, 986), (356, 962), (288, 936), (270, 900), (300, 850), (340, 830)],
            pivot=(440, 836), z=2, under='clear', kb=0, cg=5, caps=[(356, 962, 42)], tip=(356, 962),
            seeds=[(400, 880), (350, 920)], tol=18, shapes=[('circ', (356, 962), 47, COAT, LINE, 9)])
    R.piece('bnL', [(288, 936), (356, 962), (420, 986), (430, 1050), (410, 1215), (190, 1215), (210, 1000)], pivot=(356, 962),
            z=2.1, under='clear', kb=0, cg=5, parent='bnU', caps=[(356, 962, 42)], tip=(312, 1177), nobrad=True,
            seeds=[(330, 1050), (310, 1150)], tol=18)

    # ---- the body: the short far hind leg of the picture goes (a copy of the near one stands in for it), and what the
    # limbs covered is painted in
    R.erase('farhind', [(520, 796), (628, 788), (640, 800), (600, 852), (542, 886), (534, 960), (505, 1045), (420, 1045),
                        (390, 992), (424, 900), (470, 860), (506, 824)], seeds=[(480, 950), (560, 840)], tol=12, z=-9)
    R.patch([('poly', [(386, 836), (522, 800), (512, 824), (497, 844), (478, 862), (455, 878), (432, 885), (408, 879), (392, 863)],
              COAT, None, None, False),
             ('poly', [(606, 700), (640, 630), (720, 630), (790, 690), (778, 706), (767, 728), (757, 752), (740, 774), (715, 790), (690, 794),
                       (660, 790), (630, 793), (606, 797)], COAT, None, None, False),
             ('poly', [(505, 780), (640, 780), (640, 795), (600, 803), (560, 809), (530, 807), (518, 804)], COAT, None, None, False)], 'under')
    R.patch([('line', [(798, 550), (806, 580), (810, 610), (808, 640), (800, 668), (790, 690), (778, 706), (767, 728), (757, 752),
                       (740, 774), (715, 790), (690, 794), (660, 790), (630, 793), (600, 802), (560, 808), (530, 806), (521, 803)],
              LINE, 9),                                                                   # chest and belly
             ('line', [(528, 782), (520, 806), (510, 825), (495, 845), (478, 862), (455, 878), (432, 885), (408, 879), (392, 863),
                       (386, 842), (386, 780), (388, 750), (391, 728), (395, 708), (401, 690), (409, 673), (420, 658), (432, 646),
                       (442, 639)], LINE, 9)], 'over')                        # haunch and underside of the rump

    # ---- soft zones
    R.part('head', [(800, 476), (740, 470), (690, 440), (640, 380), (590, 330), (552, 250), (530, 180), (530, -60), (1130, -60),
                    (1130, 420), (960, 440), (880, 470)], pivot=(720, 462), feather=20)
    R.part('hairF', [(640, 120), (700, 60), (840, -20), (1130, -20), (1130, 330), (1000, 280), (935, 235), (860, 215), (780, 190),
                     (700, 170)], pivot=(760, 130), parent='head', feather=12, ramp=((770, 110), (1020, 240)), tip=(1040, 260))
    R.part('ear', [(560, 30), (650, 30), (680, 130), (640, 200), (580, 200), (550, 150)], pivot=(620, 180), parent='head',
           feather=10, tip=(600, 80))
    R.part('hairB', [(600, 250), (700, 400), (730, 560), (700, 720), (590, 720), (560, 600), (540, 480), (535, 300)],
           pivot=(610, 330), feather=14, ramp=((610, 360), (640, 680)), tip=(640, 680))
    R.part('wing', [(590, 628), (560, 560), (535, 480), (535, 250), (400, 140), (140, 190), (140, 480), (300, 610), (430, 650),
                    (520, 668)], pivot=(556, 618), feather=14, ramp=((548, 600), (390, 430)), tip=(260, 330))
    # ---- face
    R.eye([(690, 260), (720, 267.5), (760, 277.5), (800, 287.5), (829, 295.5), (829.5, 320), (825, 345), (810, 366), (785, 383),
           (757, 381.5), (730, 366.5), (710.5, 344), (695, 315), (690, 290)], pupil=(795, 320, 30), skin=(730, 240), angle=11, inner=1, pr=55, cover=10)
    R.eye([(893, 250), (905, 243), (918, 252), (924, 280), (925, 310), (920, 326), (905, 326), (893, 315), (888, 290), (889, 265)],
          pupil=(905, 290, 14), skin=(870, 300), angle=4, inner=-1, pr=22, cover=8)
    R.meta['look'] = 6
    R.meta['axis'] = -12.0; R.meta['centre'] = (590, 730); R.meta['rest_aims'] = {'BF': (100, 150)}; R.meta['tail_clear'] = 190; R.meta['soft_max'] = dict(head=22)
    R.anchor('head_top', 760, 40); R.anchor('face', 800, 330); R.anchor('mouth', 890, 410); R.anchor('eye', 765, 325)
    R.anchor('chest', 780, 620); R.anchor('feet', 540, 1183); R.anchor('back', 480, 620); R.anchor('cutie', 460, 730)
    R.anchor('tail', 100, 1000, on='tail'); R.anchor('seat', 425, 886)
    # the far hind leg: a copy of the near one, a little further forward and darker
    R.clone('bfU', 'bnU', dx=60, dy=-6, z=-6, shade=0.86); R.clone('bfL', 'bnL', dx=60, dy=-6, z=-5.9, parent='bfU', shade=0.86)
    R.anchor('hoofFL', 745, 972, on='fnL'); R.anchor('hoofFR', 972, 704, on='ffL')
    R.anchor('hoofBL', 312, 1180, on='bnL'); R.anchor('hoofBR', 372, 1174, on='bfL')
    R.anchor('hoofFN', 745, 978, on='fnL'); R.anchor('hoofFF', 974, 710, on='ffL')
    R.anchor('hoofBN', 312, 1183, on='bnL'); R.anchor('hoofBF', 372, 1177, on='bfL')
    R.role('legFN', 'fnU', 'fnL'); R.role('legFF', 'ffU', 'ffL'); R.role('legBN', 'bnU', 'bnL'); R.role('legBF', 'bfU', 'bfL')
    R.animate = level_head
    R.role('tail', 'tail')
    return R
