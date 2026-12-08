"""Maud Pie - the supplied picture cut into a fully jointed paper puppet: a head that turns on its neck (mane and all), four
legs that each bend at the knee (the two far ones are copies of the near ones, pinned on behind her dress), and her tail."""
import math
from cut import Cut, ell

COAT = '#bfc2cf'; LINE = '#8d90a4'; TEAL = '#4f9fb5'; RIM = '#357a8e'
HIP = (195, 610)            # centre of the round haunch that shows through the dress
KNB = (160, 780)            # hock of the near hind leg
SHO = (447, 618)            # shoulder of the near front leg (hidden under the mane)
KNF = (447, 782)            # its knee


def build():
    R = Cut('maud', ground=(340, 924), faces=1, kind='pony', height=900)
    # (the right edge of the zone is exactly where the tail meets the outline of rump and leg)
    R.piece('tail', [(128, 495), (125, 510), (117.5, 518), (112.5, 526), (108.5, 534), (104.5, 542), (102.5, 550), (100.5, 558),
                     (99.5, 566), (99.5, 582), (100.5, 590), (102.5, 598), (106.5, 610), (109.5, 620), (114.5, 630), (118.5, 640),
                     (117.5, 650), (117, 670), (116, 690), (115, 706), (113.5, 724), (112.5, 748), (110.5, 772), (111.5, 784),
                     (113.5, 796), (116, 810), (117, 826), (120, 838), (122, 850), (100, 900), (-60, 900), (-60, 430), (118, 430)],
            pivot=(123, 506), z=-8, grow=14, cg=1, seeds=[(70, 700), (60, 600), (100, 560), (50, 780), (100, 800)], tip=(72, 850))

    # ---- near hind leg: lies over the dress.  The thigh is the round haunch (it turns in place like a paper fastener)
    arc = [(HIP[0] + 70.6 * math.cos(math.radians(a)), HIP[1] + 70.6 * math.sin(math.radians(a))) for a in range(167, 388, 9)]
    R.piece('bnU', [(100, 780), (100, 650), (114, 637)] + arc + [(233.5, 700), (236, 705.5), (246, 708), (222, 781)],
            pivot=HIP, z=3, under='clear', kb=0, cg=1, caps=[KNB + (42,)], tip=KNB, seeds=[(195, 610), (170, 720), (150, 760)],
            shapes=[('circ', KNB, 44.5, COAT, LINE, 7)])
    R.piece('bnL', [(100, 780), (222, 781), (240, 800), (246, 945), (96, 945)], pivot=KNB, z=3.1, parent='bnU', under='clear',
            kb=0, cg=1, caps=[KNB + (42,)], tip=(172, 927), seeds=[(160, 830), (170, 900)], nobrad=True)

    # ---- near front leg: comes out from under the mane and the dress
    R.piece('fnU', [(397.5, 678), (404, 679), (420, 681), (436, 680), (452, 678), (468, 674), (484, 670), (492, 667), (497.8, 664),
                    (497.8, 680), (496.8, 700), (495.8, 740), (494.8, 782), (385, 782), (385, 708), (391, 703), (397.5, 703)],
            pivot=SHO, z=-2, cg=1, caps=[KNF + (42,)], tip=KNF, seeds=[(445, 720), (445, 770), (420, 690)],
            shapes=[('circ', KNF, 44.5, COAT, LINE, 7), ('cap', SHO, KNF, 45.5, 44.5, COAT, LINE, 7)])
    R.piece('fnL', [(385, 782), (494.8, 782), (494.8, 800), (496.8, 840), (500.8, 880), (504.8, 910), (507, 945), (380, 945)], pivot=KNF, z=-1.9, parent='fnU', cg=1,
            caps=[KNF + (42,)], tip=(449, 927), seeds=[(445, 820), (445, 900)], nobrad=True)

    # ---- the far legs of the picture are half hidden: they are cut away, and copies of the near legs stand in for them
    R.erase('trimFF', [(498, 660.5), (505, 652), (510, 644), (516, 636), (520, 628), (524, 620), (527, 612), (529, 604),
                       (530.5, 596), (532, 588), (533, 580), (534, 570), (536, 562), (575, 555), (580, 945), (486, 945),
                       (486, 668), (492, 664)], seeds=[(525, 700), (525, 850), (540, 620)], z=-9, cg=1)
    R.erase('trimBF', [(236, 705.5), (250, 706.5), (268, 708), (286, 708.5), (300, 709), (305, 945), (222, 945), (196, 780)],
            seeds=[(260, 760), (250, 850), (270, 900)], z=-9, cg=1)
    R.clone('ffU', 'fnU', dx=61, dy=-7, z=-5, shade=0.88); R.clone('ffL', 'fnL', dx=61, dy=-7, z=-4.9, parent='ffU', shade=0.88)
    R.clone('bfU', 'bnU', dx=60, dy=-7, z=-6, shade=0.88); R.clone('bfL', 'bnL', dx=60, dy=-7, z=-5.9, parent='bfU', shade=0.88)

    # ---- the body under the near hind leg: the rump is rounded off, the dress runs on to its hem
    R.patch([('poly', [(112, 630), (128, 622), (133, 638), (128, 645), (121, 640), (115, 634)], COAT, None, None, False)], 'under')
    R.patch([('poly', [(124, 600), (128, 572), (150, 545), (195, 532), (240, 545), (272, 600), (270, 650), (245, 706),
                       (165, 704), (140, 690), (128, 660), (124, 630)], TEAL, None, None, False)], 'under')
    R.patch([('line', [(140, 500), (129, 510), (121, 518), (115, 526), (111, 534), (107, 542), (105, 550), (103, 558), (102, 570),
                       (102, 582), (103, 590), (105, 598), (109, 610), (112.5, 620), (117.5, 630), (122, 640), (128, 646),
                       (133, 641)], LINE, 7),                                                        # the rump, closed below
             ('line', [(131, 640), (134, 662), (146, 684), (166, 698), (200, 702), (238, 701.5)], RIM, 7),
             ('line', [(238, 701.5), (262, 703.5), (292, 705), (336, 704), (372, 701.5), (396, 699)], RIM, 6.5)], 'over')

    # ---- head: the face, the ear and the whole mane as one rigid piece that turns on the neck.  Everywhere it touches the
    # body it has its own outline, so the zone simply follows the outer edge of that outline
    R.piece('head', [(310, 430), (320.5, 458), (321, 470), (321.5, 480), (322.5, 496), (324, 512), (325.5, 528), (327.5, 544),
                     (329.5, 560), (332.5, 576), (336, 592), (340.5, 608), (346, 624), (353, 640), (358.5, 648), (364.5, 656),
                     (374, 664), (380, 668.5), (387, 672.5), (396, 676), (404, 677), (420, 679), (436, 678), (452, 676),
                     (468, 672), (484, 668), (492, 664.5), (498, 660.5), (505, 652.5), (510, 644.5), (514, 636.5), (517, 628.5),
                     (519, 620), (520, 612), (521, 604), (521.5, 596), (522, 588), (522.5, 580), (523, 560), (523, 530),
                     (522, 512), (521.5, 496), (521.5, 481), (536, 480.5), (547, 482.5), (560, 500), (700, 520), (960, 480),
                     (960, -160), (230, -160), (230, 430)],
            pivot=(485, 468), z=5, under='clear', kb=0, cg=3, face=True, tip=(560, 200))
    R.part('ear', [(296, 106), (400, 118), (452, 200), (456, 292), (385, 312), (335, 290)], pivot=(426, 252), piece='head',
           feather=10, tip=(326, 142))
    R.part('hairB', [(316, 400), (400, 450), (480, 486), (512, 494), (512, 640), (492, 668), (412, 692), (370, 672), (330, 640),
                     (306, 560)], pivot=(440, 462), piece='head', feather=11, ramp=((440, 480), (440, 680)), tip=(440, 680))
    R.part('tailtip', [(-60, 640), (112, 640), (116, 850), (100, 900), (-60, 900)], pivot=(80, 670), piece='tail', feather=26,
           ramp=((84, 650), (74, 850)), tip=(74, 850))
    # the body under the mane: her dress runs on to a collar behind the head and to a hem above the front legs
    EDGE = [(532, 556), (531.5, 570), (530, 580), (528.5, 590), (526.5, 600), (523.5, 610), (520, 620), (515, 630), (508, 640),
            (501, 648), (495, 656), (490, 659), (484, 661.5), (468, 665.5), (452, 669.5), (436, 671.5), (420, 672.5), (404, 670.5),
            (399.5, 672)]                                  # chest and hem: just inside the outline of the mane that hides them
    R.patch([('poly', [(317, 462), (400, 452), (480, 448), (520, 462), (532, 480)] + EDGE + [(398, 699), (340, 699), (317, 640)],
              TEAL, None, None, False)], 'under')
    R.patch([('line', [(321, 465), (400, 456), (470, 452), (515, 462), (530, 478), (532, 494)], RIM, 8),
             ('line', [(532, 488)] + EDGE, RIM, 7), ('line', [(398.5, 673), (397.5, 686), (397.5, 701)], RIM, 4)], 'over')
    R.erase('trimJaw', [(535.8, 481.5), (548, 483), (553, 490), (547, 518), (535.8, 518)], z=-9, cg=1)   # a grey smear under the chin
    # face (the eyes are drawn half shut: the opening is what shows under the lid bar)
    R.eye([(458, 284), (480, 281), (520, 280), (560, 281), (583, 284), (584, 300), (578, 325), (565, 348), (548, 366), (528, 377),
           (508, 379), (490, 370), (474, 350), (463, 325), (457, 300)], pupil=(525, 312, 28), skin=(600, 420), inner=1, pr=52, cover=0)
    R.eye([(660, 250), (675, 246), (695, 244), (713, 249), (714, 265), (709, 285), (700, 302), (690, 313), (680, 316), (670, 308),
           (663, 290), (660, 270)], pupil=(688, 268, 13), skin=(600, 420), inner=-1, pr=24, cover=0)
    R.meta['look'] = 6
    R.meta['axis'] = 0.0; R.meta['centre'] = (330, 600); R.meta['tailfree'] = 1.0; R.meta['tail_clear'] = 70
    R.anchor('head_top', 560, 28, on='head'); R.anchor('face', 600, 360, on='head'); R.anchor('mouth', 682, 412, on='head')
    R.anchor('eye', 522, 320, on='head')
    R.anchor('chest', 545, 625); R.anchor('feet', 340, 924); R.anchor('back', 330, 478); R.anchor('cutie', 205, 600)
    R.anchor('tail', 70, 720, on='tail'); R.anchor('seat', 150, 700)
    R.anchor('hoofFL', 449, 922, on='fnL'); R.anchor('hoofFR', 510, 915, on='ffL')
    R.anchor('hoofFN', 449, 927, on='fnL'); R.anchor('hoofFF', 510, 920, on='ffL')
    R.anchor('hoofBN', 172, 927, on='bnL'); R.anchor('hoofBF', 232, 920, on='bfL')
    R.role('legFN', 'fnU', 'fnL'); R.role('legFF', 'ffU', 'ffL'); R.role('legBN', 'bnU', 'bnL'); R.role('legBF', 'bfU', 'bfL')
    R.role('head', 'head'); R.role('tail', 'tail')
    return R
