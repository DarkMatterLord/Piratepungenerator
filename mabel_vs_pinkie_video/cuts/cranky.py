"""Cranky Doodle Donkey - the supplied picture cut into a fully jointed paper puppet: four legs that each bend at the knee
/ hock (the near ones lie over the body and turn on a round patch of coat, the far ones are pinned on behind it), his
tail, and the soft zones of head and ears."""
from cut import Cut, ell

COAT = (250, 700); FAR = (330, 950); LINE = '#75664c'
SHN = (506, 770); KNN = (459, 955)        # near front leg: shoulder, knee
SHF = (566, 782); KNF = (613, 945)        # far front leg
HIN = (250, 740); HKN = (210, 868)        # near hind leg: hip, hock
HIF = (392, 773); HKF = (322, 905)        # far hind leg


def build():
    R = Cut('cranky', ground=(420, 1198), faces=1, kind='pony', height=915)
    R.piece('tail', [(246, 540), (247, 572), (224, 598), (205, 604), (172, 630), (156, 680), (150, 760), (130, 860), (104, 950),
                     (70, 1010), (-100, 1010), (-100, 480), (180, 480)], pivot=(236, 575), z=-8, extend=0, tip=(60, 900),
            seeds=[(130, 620), (105, 700), (190, 572), (60, 850), (80, 800), (70, 920)])

    # ---- near hind leg (over the body): thigh down to the hock, then the long cannon with the hoof
    R.piece('bnU', [(184, 738), (187, 760), (190, 780), (192, 800), (192, 820), (189, 838), (194, 839), (266, 860), (282, 842),
                    (294, 820), (299, 800), (288, 780), (279, 760), (270, 742)],
            pivot=HIN, z=3, jr=40, jb=0, under='clear', kb=0, cg=2, caps=[HKN + (34,)], tip=HKN, seeds=[(240, 790), (225, 840)],
            shapes=[('circ', HKN, 36.5, COAT, LINE, 6)])
    R.piece('bnL', [(140, 828), (189, 838), (194, 839), (266, 860), (262, 900), (230, 1000), (225, 1100), (240, 1200), (60, 1200),
                    (60, 1060), (120, 900)], pivot=HKN, z=3.1, parent='bnU', under='clear', kb=0, cg=2, caps=[HKN + (34,)],
            tip=(231, 1180), seeds=[(190, 900), (150, 1000), (140, 1080), (150, 1150)], nobrad=True)

    # ---- near front leg (over the chest)
    R.piece('fnU', [(463, 774), (548, 757), (546, 780), (540, 800), (534, 820), (527, 838), (519, 860), (512, 880), (505, 900),
                    (500, 920), (508, 938), (512, 950), (408, 960), (412, 940), (424, 900), (434, 880), (438, 860), (443, 840),
                    (449, 820), (455, 800)],
            pivot=SHN, z=4, jr=42, jb=0, under='clear', kb=0, cg=2, caps=[KNN + (34,)], tip=KNN, seeds=[(480, 900), (495, 800)],
            shapes=[('circ', KNN, 36.5, COAT, LINE, 6)])
    R.piece('fnL', [(408, 960), (512, 950), (520, 1000), (520, 1215), (372, 1215), (372, 1090), (395, 1000)], pivot=KNN, z=4.1,
            parent='fnU', under='clear', kb=0, cg=2, caps=[KNN + (34,)], tip=(440, 1196),
            seeds=[(440, 1020), (430, 1080), (445, 1170)], nobrad=True)

    # ---- far front leg (behind the chest)
    R.piece('ffU', [(601, 789), (592.5, 800), (581, 810), (570.5, 820), (558, 829), (548, 835), (543, 842), (540, 870), (552, 930),
                    (566, 952), (664, 930), (670, 905), (640, 890), (625, 840), (616, 789)],
            pivot=SHF, z=-3, cg=1, caps=[KNF + (32,)], tip=KNF, seeds=[(585, 860), (600, 920)], tol=18,
            shapes=[('circ', KNF, 34.5, FAR, LINE, 6), ('cap', SHF, KNF, 27, 29, FAR, LINE, 6)])
    R.piece('ffL', [(566, 952), (664, 930), (690, 960), (700, 1040), (780, 1100), (780, 1200), (600, 1200), (585, 1100), (570, 1000)],
            pivot=KNF, z=-2.9, parent='ffU', cg=1, caps=[KNF + (32,)], tip=(688, 1168), tol=18,
            seeds=[(620, 1000), (650, 1080), (690, 1140)], nobrad=True)

    # ---- far hind leg (behind the belly)
    R.piece('bfU', [(297, 812), (310, 824), (318.5, 840), (333, 850), (348, 860), (360, 868), (368, 874), (386, 880), (366, 906),
                    (296, 884), (292, 860), (294, 830)],
            pivot=HIF, z=-5, cg=1, caps=[HKF + (30,)], tip=HKF, seeds=[(330, 870), (340, 890)], tol=18,
            shapes=[('circ', HKF, 32.5, FAR, LINE, 6), ('cap', HIF, HKF, 31, 31, FAR, LINE, 6)])
    # (the toe of this hoof is hidden behind the near front leg in the picture: it is cut off there and drawn on)
    HOOF = (345, 1124); HINK = (330, 1141)
    R.piece('bfL', [(296, 884), (366, 906), (372, 960), (386, 1040), (386, 1084), (377, 1092), (377, 1160), (290, 1160), (290, 1080),
                    (262, 940), (262, 900), (280, 884)], pivot=HKF, z=-4.9, parent='bfU', cg=1, caps=[HKF + (30,)],
            tip=(350, 1146), tol=18, seeds=[(320, 950), (330, 1050), (350, 1125)], nobrad=True,
            over=[('poly', [(368, 1099), (384, 1097), (396, 1106), (400, 1144), (368, 1144)], HOOF, None, None, False),
                  ('line', [(366, 1099), (382, 1096), (394, 1103), (399, 1120), (401, 1144)], HINK, 7),
                  ('line', [(362, 1143), (401, 1144)], HINK, 7)])

    R.erase('trimB', [(364, 877), (386, 877), (386, 892), (364, 892)], z=-9, cg=1)      # a spur of the far leg's outline
    # ---- the body under the near legs: coat, and the outline of rump, belly and chest drawn on
    R.patch([('poly', [(184, 700), (300, 700), (302, 800), (297, 812), (272, 830), (240, 834), (212, 822), (198, 800), (190, 770)],
              COAT, None, None, False),
             ('poly', [(452, 715), (562, 715), (556, 800), (530, 839), (510, 850), (485, 860), (455, 868), (436, 871), (434, 850),
                       (445, 790)], COAT, None, None, False)], 'under')
    R.patch([('line', [(185.5, 700), (188.5, 720), (192.5, 740), (196.5, 760), (199, 780), (201, 800), (212, 822), (240, 834),
                       (272, 830), (297, 812)], LINE, 7),
             ('line', [(426, 870), (455, 868), (485, 860), (510, 850), (531, 838)], LINE, 7)], 'over')

    # ---- soft zones
    R.part('head', [(668, 632), (510, 540), (440, 480), (440, -80), (1010, -80), (1010, 720), (700, 720)], pivot=(592, 574),
           feather=24)
    R.part('earL', [(578, 398), (602, 402), (656, 312), (668, 270), (720, 200), (720, -90), (300, -90), (300, 240), (470, 330)],
           pivot=(618, 352), parent='head', feather=12, ramp=((615, 372), (604, 262)), tip=(600, 30))
    R.part('earR', [(745, 283), (775, 306), (826, 336), (850, 342), (1120, 342), (1120, -90), (700, -90), (700, 200), (735, 262)],
           pivot=(790, 302), parent='head', feather=12, ramp=((790, 306), (822, 206)), tip=(858, 40))
    R.part('tailtip', [(-100, 700), (140, 700), (150, 760), (130, 860), (104, 950), (70, 1010), (-100, 1010)], pivot=(97, 765),
           piece='tail', feather=20, ramp=((98, 750), (60, 930)), tip=(45, 960))
    # face (heavy lids: the opening is what shows under the lid bar)
    R.eye([(650.5, 459.5), (670, 455.5), (695, 451), (720, 446.5), (745, 442), (756, 440.5), (757, 455), (752, 470), (742, 485), (725, 497),
           (705, 502), (685, 500), (668, 492), (655, 478)], pupil=(694, 456, 28), skin=(700, 560), angle=-11, inner=1, pr=40, cover=0)
    R.eye([(822, 424), (840, 419), (860, 414), (862, 430), (861, 445), (857, 458), (845, 458), (836, 452), (828, 442), (823, 432)],
          pupil=(832, 432, 15), skin=(700, 560), angle=-11, inner=-1, pr=24, cover=0)
    R.meta['look'] = 5
    R.meta['axis'] = 0.0; R.meta['centre'] = (390, 720); R.meta['tailfree'] = 1.0; R.meta['tail_clear'] = 90
    R.anchor('head_top', 700, 285); R.anchor('face', 740, 480); R.anchor('mouth', 830, 572); R.anchor('eye', 700, 470)
    R.anchor('chest', 600, 700); R.anchor('feet', 420, 1198); R.anchor('back', 350, 590); R.anchor('cutie', 250, 700)
    R.anchor('tail', 70, 850, on='tail'); R.anchor('seat', 215, 825)
    R.anchor('hoofFL', 445, 1165, on='fnL'); R.anchor('hoofFR', 690, 1140, on='ffL')
    R.anchor('hoofFN', 440, 1197, on='fnL'); R.anchor('hoofFF', 688, 1168, on='ffL')
    R.anchor('hoofBN', 150, 1176, on='bnL'); R.anchor('hoofBF', 350, 1146, on='bfL')
    R.role('legFN', 'fnU', 'fnL'); R.role('legFF', 'ffU', 'ffL'); R.role('legBN', 'bnU', 'bnL'); R.role('legBF', 'bfU', 'bfL')
    R.role('tail', 'tail')

    def animate(T, S, ctx):
        # his head is a soft zone, not a piece: when the body rears or sits up, tip the head back down as far as it bends
        rr = (T.get('root') or [0.0])[0]
        if abs(rr) > 0.5:
            v = T.setdefault('head', [0.0, 0.0, 0.0, 1.0, 1.0]); v[0] -= rr
    R.animate = animate
    return R
