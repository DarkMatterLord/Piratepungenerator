"""Twilight Sparkle - the supplied picture cut into a jointed paper puppet (four legs that bend at the knee).
(The picture is first repaired by tools/prep_twilight.py: the supplied cutout had lost its contour line.)"""
from cut import Cut, ell, seeds_like

LINE = '#955aae'
COAT = '#d69fe5'
FAR = '#c58ad5'
NAVY = '#2f367b'
DARK = '#1a1f50'


def level_head(T, S, ctx):
    """the head is a soft zone and cannot turn far on its neck - but when the body rears up or dips it should not
    simply tip over with it either: it leans against the body's turn as far as the paper allows"""
    rr = (T.get('root') or [0.0])[0]
    if abs(rr) > 0.5:
        v = T.setdefault('head', [0.0, 0.0, 0.0, 1.0, 1.0])
        v[0] += max(-18.0, min(18.0, -0.6 * rr))


def build():
    R = Cut('twilight', ground=(485, 1192), faces=1, kind='pony', height=1040)
    # the far wing: its own piece behind the body
    R.piece('wingR', [(764, 596), (770, 575), (788, 535), (803, 505), (813, 476), (828, 464), (842, 450), (853, 432), (858, 412),
                      (885, 395), (920, 380), (955, 362), (985, 338), (1010, 305), (1040, 265), (1250, 200), (1250, 800), (795, 752),
                      (774, 736), (773, 724), (777, 708), (776, 680), (773, 640), (770, 612)],
            pivot=(756, 668), z=-1, extend=30, tip=(1085, 340),
            seeds=[(950, 450), (900, 560), (1000, 500), (1070, 460), (1000, 590), (900, 660), (840, 695), (820, 600), (792, 715),
                   (870, 500), (1050, 350), (800, 650)])
    # ---- tail: one piece pinned on behind the rump (so it can swing clear of the floor), with a floppy tip.  Along the
    # wing and the rump it is cut by colour right up to their outlines (ROOT); underneath, a plain dark-blue tab carries
    # the tail on below the feathers, so no gap opens when it swings
    TAIL = [(236, 572), (246, 606), (262, 618), (300, 628), (338, 622), (336, 652), (368, 670), (372, 688), (352, 722),
            (340, 748), (335, 765), (325, 800), (318, 870), (300, 930), (283, 962), (257, 1010), (242, 1060), (232, 1112),
            (226, 1130), (200, 1190), (-200, 1250), (-200, 400), (150, 480)]
    ROOT = [(246, 566), (262, 580), (300, 588), (368, 580), (366, 624), (390, 634), (430, 640), (400, 686), (380, 716),
            (370, 745), (366, 775), (335, 765), (340, 748), (352, 722), (372, 688), (368, 670), (336, 652), (338, 622),
            (300, 628), (262, 618), (246, 606), (236, 572)]
    TREF = [(110, 860), (145, 904), (195, 904)]
    R.piece('tail', TAIL, pivot=(378, 684), z=-8, tip=(120, 1060), grow=12,
            seeds=seeds_like('twilight', TAIL, TREF, step=20, tol=22),
            plus=[dict(poly=ROOT, seeds=seeds_like('twilight', ROOT, TREF, step=7, tol=22), grow=0)],
            shapes=[('poly', [(252, 590), (256, 562), (300, 552), (360, 560), (402, 590), (428, 640), (428, 700), (398, 728),
                              (372, 735), (350, 700), (300, 650), (255, 632)], NAVY, DARK, 6, False)],
            over=[('line', [(283, 962), (262, 1005), (246, 1050), (236, 1095), (228, 1125)], DARK, 6)])
    R.part('tailtip', [(-200, 760), (340, 760), (340, 1250), (-200, 1250)], pivot=(160, 800), piece='tail', feather=30,
           ramp=((190, 790), (120, 1080)), tip=(110, 1090))
    # ---- far front leg (the raised one), behind the chest: the long rounded lower leg hangs on a short upper leg that
    # stays hidden behind the body, so the straightened leg comes out from under the chest in one clean piece
    R.piece('ffU', [(686, 828), (712, 806), (740, 784), (746, 774), (750, 790), (757, 810), (764, 835), (770, 856), (772, 866),
                    (740, 872), (710, 874), (690, 864)], pivot=(698, 822), z=-0.4, tip=(760, 815),
            shapes=[('cap', (698, 822), (722, 820), 34, 30, COAT, LINE, 8)],
            over=[('line', [(688, 826), (714, 805), (742, 782)], COAT, 12)])
    R.piece('ffL', [(744, 766), (760, 754), (790, 742), (830, 750), (862, 764), (900, 800), (900, 1040), (730, 1040), (736, 900),
                    (756, 868), (772, 866), (770, 856), (764, 835), (757, 810), (750, 790), (746, 774)], pivot=(760, 815),
            z=-0.5, parent='ffU', tip=(808, 1016),
            shapes=[('line', [(743, 773), (747, 791), (754, 811), (761, 836), (767, 857)], LINE, 8)])
    # ---- far hind leg: the darker one, behind the body
    R.piece('bfU', [(470, 824), (556, 832), (556, 870), (540, 930), (528, 990), (468, 990), (408, 990), (412, 940), (430, 900),
                    (445, 870)], pivot=(503, 830), z=-6, caps=[(468, 990, 38)], tip=(468, 990), seeds=[(500, 870), (480, 940)],
            tol=10, shapes=[('circ', (468, 990), 45, FAR, LINE, 8), ('cap', (503, 830), (468, 990), 36, 40, FAR, LINE, 8)])
    R.piece('bfL', [(408, 990), (468, 990), (528, 990), (545, 1050), (585, 1130), (590, 1200), (430, 1200), (414, 1100)],
            pivot=(468, 990), z=-5.9, parent='bfU', caps=[(468, 990, 38)], tip=(505, 1176), seeds=[(470, 1060), (500, 1140)],
            tol=10)
    # ---- near front leg: in front of the body
    R.piece('fnU', [(612, 768), (696, 762), (692, 800), (689, 826), (688, 862), (685, 900), (686, 960), (694, 994), (627, 990),
                    (558, 986), (562, 940), (570, 900), (580, 862), (586, 850), (592, 836), (614, 778)], pivot=(646, 812), z=3,
            under='clear', kb=0, cg=5, caps=[(627, 990, 44)], tip=(627, 990), shapes=[('circ', (627, 990), 50, COAT, LINE, 8)])
    R.piece('fnL', [(558, 986), (627, 990), (694, 994), (702, 1030), (714, 1070), (728, 1110), (746, 1150), (764, 1210),
                    (588, 1210), (574, 1160), (576, 1140), (562, 1100), (556, 1040)], pivot=(627, 990), z=3.1, under='clear',
            kb=0, cg=5, parent='fnU', caps=[(627, 990, 44)], tip=(668, 1188), nobrad=True)
    # ---- near hind leg: in front of the body, cut off level with the underside of the rump
    R.piece('bnU', [(356, 878), (372, 880), (425, 868), (470, 846), (484, 838), (486, 844), (472, 864), (459, 884), (441, 904),
                    (424, 924), (411, 944), (398, 964), (389, 984), (380, 1004), (378, 1024), (318, 1000), (258, 976), (240, 960),
                    (280, 900), (330, 872)], pivot=(425, 858), z=2, under='clear', kb=0, cg=5, caps=[(318, 1000, 40)],
            tip=(318, 1000), seeds=[(400, 900), (340, 960)], tol=10, shapes=[('circ', (318, 1000), 46, COAT, LINE, 8)])
    R.piece('bnL', [(258, 976), (318, 1000), (378, 1024), (385, 1100), (392, 1215), (200, 1215), (205, 1100), (235, 1020)],
            pivot=(318, 1000), z=2.1, under='clear', kb=0, cg=3, parent='bnU', caps=[(318, 1000, 40)], tip=(293, 1190),
            nobrad=True, seeds=[(300, 1100), (290, 1170)], tol=10, grow=8)
    # ---- the body with the legs lifted off: what they covered is painted in, the outline is closed again
    R.patch([('poly', [(596, 748), (704, 744), (742, 776), (712, 800), (684, 822), (660, 843), (630, 851), (598, 846), (588, 838)],
              COAT, None, None, False),
             ('poly', [(366, 870), (490, 826), (478, 842), (462, 862), (449, 882), (430, 902), (400, 914), (378, 906), (366, 888)],
              COAT, None, None, False),
             ('poly', [(470, 815), (600, 815), (600, 846), (545, 844), (500, 846), (486, 834)], COAT, None, None, False)], 'under')
    R.patch([('line', [(756, 748), (748, 766), (742, 776), (712, 800), (684, 822), (660, 843), (630, 851), (598, 846), (570, 844),
                       (545, 843), (515, 845), (500, 845), (488, 833)], LINE, 8),                       # chest and belly
             ('line', [(366, 860), (366, 888), (378, 906), (400, 914), (430, 902), (449, 882), (462, 862), (478, 842), (488, 833)],
              LINE, 8)], 'over')                                                                # underside of the rump
    # soft zones
    R.part('head', [(772, 566), (720, 552), (660, 528), (600, 492), (552, 448), (520, 400), (486, 300), (470, 120), (470, -220),
                    (1300, -220), (1300, 520), (900, 530), (820, 548)], pivot=(716, 532), feather=22)
    R.part('hairF', [(884, 150), (1010, 150), (1020, 360), (902, 350), (884, 290), (874, 230)], pivot=(900, 200), parent='head',
           feather=12, ramp=((892, 190), (975, 320)), tip=(978, 318))
    R.part('ear', [(505, 130), (644, 130), (646, 196), (616, 252), (608, 300), (540, 332)], pivot=(586, 300), parent='head',
           feather=10, tip=(592, 168))
    R.part('hairB', [(520, 470), (600, 500), (700, 548), (706, 640), (680, 760), (630, 760), (540, 660), (520, 560)],
           pivot=(610, 520), feather=16, ramp=((612, 510), (640, 720)), tip=(642, 722))
    R.part('wingL', [(536, 562), (516, 440), (500, 360), (470, 300), (300, 130), (130, 130), (40, 300), (40, 520), (180, 640),
                     (236, 566), (247, 592), (262, 603), (300, 614), (350, 606), (346, 640), (378, 654), (432, 668), (470, 700),
                     (520, 706), (566, 686), (590, 652)], pivot=(566, 640), feather=14, ramp=((560, 630), (230, 300)),
           tip=(190, 300))
    # face
    R.eye([(604, 322), (622, 315), (650, 318), (680, 328), (712, 343), (738, 357), (750, 376), (754, 405), (753, 430), (730, 436),
           (700, 438), (678, 434), (655, 424), (632, 408), (615, 388), (606, 360)], pupil=(650, 375, 34), skin=(700, 312), angle=12,
          inner=1, pr=60, cover=11)
    R.eye([(806, 312), (815, 300), (826, 296), (834, 310), (838, 340), (838, 370), (834, 395), (826, 408), (816, 400), (806, 385),
           (801, 360), (801, 335)], pupil=(812, 350, 14), skin=(780, 330), angle=5, inner=-1, pr=24, cover=9)
    R.meta['look'] = 6
    R.meta['axis'] = 0.0; R.meta['centre'] = (560, 790); R.meta['soft_max'] = dict(head=22); R.meta['tail_clear'] = 165
    R.anchor('head_top', 760, 150); R.anchor('horn_tip', 880, 86); R.anchor('face', 730, 400); R.anchor('mouth', 806, 452)
    R.anchor('eye', 680, 380); R.anchor('chest', 730, 700); R.anchor('back', 520, 640); R.anchor('cutie', 440, 770)
    R.anchor('feet', 485, 1192); R.anchor('tail', 120, 1000, on='tail'); R.anchor('seat', 400, 915)
    R.anchor('hoofFL', 670, 1180, on='fnL'); R.anchor('hoofFR', 810, 1010, on='ffL')
    R.anchor('hoofBL', 295, 1180, on='bnL'); R.anchor('hoofBR', 508, 1172, on='bfL')
    R.anchor('hoofFN', 668, 1190, on='fnL'); R.anchor('hoofFF', 808, 1020, on='ffL')
    R.anchor('hoofBN', 293, 1192, on='bnL'); R.anchor('hoofBF', 505, 1178, on='bfL')
    R.animate = level_head
    R.role('tail', 'tail')
    R.role('legFN', 'fnU', 'fnL'); R.role('legFF', 'ffU', 'ffL'); R.role('legBN', 'bnU', 'bnL'); R.role('legBF', 'bfU', 'bfL')
    return R
