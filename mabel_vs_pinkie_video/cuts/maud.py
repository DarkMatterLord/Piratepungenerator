"""Maud Pie - the supplied picture as a paper puppet."""
from cut import Cut, ell


def build():
    R = Cut('maud', ground=(340, 924), faces=1, kind='pony', height=900)
    # limbs cut out as their own pieces.  All sit behind the body: the legs come out from under the mane / dress.
    # (equal z on purpose: the near leg is listed first so it is drawn in front of the far one)
    R.piece('legFL', [(399, 694), (420, 695), (440, 694), (460, 691), (480, 685), (492, 678), (499, 672), (499, 960), (380, 960),
                      (380, 708), (396, 708), (399, 702)],
            pivot=(386, 714), z=-1, extend=20, seeds=[(450, 800), (450, 720), (450, 900)], tip=(452, 915))
    R.piece('legFR', [(538, 566), (541, 584), (535, 600), (530, 620), (521, 640), (510, 655), (503, 668), (503, 706), (491, 706),
                      (491, 960), (600, 960), (600, 555), (545, 555)],
            pivot=(540, 572), z=-1, extend=36, seeds=[(530, 800), (540, 640), (530, 900)], tip=(550, 912))
    R.piece('tail', [(120, 507), (109, 520), (101, 540), (97, 560), (96, 580), (97, 600), (102, 620), (110, 641), (110, 700),
                     (109, 740), (105, 778), (108, 800), (113, 832), (120, 850), (100, 900), (-60, 900), (-60, 430), (118, 430),
                     (124, 494)],
            pivot=(123, 506), z=-2, grow=11, seeds=[(70, 700), (60, 600), (100, 560), (50, 780), (100, 800)], tip=(72, 850))
    # soft zones
    R.part('head', [(720, 478), (650, 502), (560, 498), (480, 478), (420, 440), (385, 400), (360, 360), (300, 340), (240, 340),
                    (240, -150), (950, -150), (950, 478)], pivot=(492, 468), feather=22)
    R.part('ear', [(296, 106), (400, 118), (452, 200), (456, 292), (385, 312), (335, 290)], pivot=(426, 252), parent='head',
           feather=10, tip=(326, 142))
    R.part('hairB', [(316, 400), (400, 450), (480, 486), (512, 494), (512, 640), (492, 668), (412, 692), (370, 672), (330, 640),
                     (306, 560)], pivot=(440, 462), feather=11, ramp=((440, 480), (440, 680)), tip=(440, 680))
    R.part('tailtip', [(-60, 640), (112, 640), (116, 850), (100, 900), (-60, 900)], pivot=(80, 670), piece='tail', feather=26,
           ramp=((84, 650), (74, 850)), tip=(74, 850))
    # face (the eyes are drawn half shut: the opening is what shows under the lid bar)
    R.eye([(458, 284), (480, 281), (520, 280), (560, 281), (583, 284), (584, 300), (578, 325), (565, 348), (548, 366), (528, 377),
           (508, 379), (490, 370), (474, 350), (463, 325), (457, 300)], pupil=(525, 312, 28), skin=(600, 420), inner=1, pr=52, cover=0)
    R.eye([(660, 250), (675, 246), (695, 244), (713, 249), (714, 265), (709, 285), (700, 302), (690, 313), (680, 316), (670, 308),
           (663, 290), (660, 270)], pupil=(688, 268, 13), skin=(600, 420), inner=-1, pr=24, cover=0)
    R.meta['look'] = 6
    R.anchor('head_top', 560, 28); R.anchor('face', 600, 360); R.anchor('mouth', 682, 412); R.anchor('eye', 522, 320)
    R.anchor('chest', 545, 625); R.anchor('feet', 340, 924); R.anchor('back', 330, 478); R.anchor('cutie', 205, 600)
    R.anchor('hoofFL', 450, 915, on='legFL'); R.anchor('hoofFR', 530, 912, on='legFR'); R.anchor('tail', 70, 720, on='tail')
    return R
