"""Pinkie Pie - the supplied picture cut into a fully jointed paper puppet: a head that turns on its neck (mane and all),
four legs that each bend at the knee, and her tail."""
from cut import Cut, ell, seeds_like

LINE = '#e76ea3'
COAT = (820, 800)


def build():
    R = Cut('pinkie', ground=(575, 1196), faces=1, kind='pony', height=1130)
    R.piece('tail', [(398, 470), (424, 560), (452, 640), (420, 700), (352, 830), (330, 900), (300, 1010), (210, 1110), (-200, 1200),
                     (-200, 380), (300, 420)], pivot=(436, 646), z=-8, extend=26, tip=(150, 800),
            seeds=[(80, 700), (150, 600), (250, 520), (340, 590), (250, 700), (300, 760), (200, 830), (110, 900), (250, 900),
                   (60, 960), (150, 1010), (100, 1050), (180, 760), (390, 610), (240, 770), (225, 790), (260, 760)])
    R.part('tailtip', [(-200, 380), (300, 420), (398, 470), (300, 700), (330, 900), (210, 1110), (-200, 1200)], pivot=(300, 640),
           piece='tail', feather=30, ramp=((330, 640), (90, 900)), tip=(110, 950))

    # ---- hind legs: both are pinned on behind the body
    R.piece('bfU', [(287, 919), (340, 848), (398, 852), (408, 866), (416, 925), (403, 1011)], pivot=(418, 885), z=-6, hide=True,
            caps=[(345, 965, 50)], tip=(345, 965), seeds=[(360, 900), (330, 940), (385, 880)],
            shapes=[('circ', (345, 965), 53, COAT, LINE, 10), ('cap', (428, 876), (345, 965), 46, 48, COAT, LINE, 10)])
    R.piece('bfL', [(287, 919), (403, 1011), (350, 1100), (220, 1112), (200, 980)], pivot=(345, 965), z=-5.9, parent='bfU', hide=True,
            caps=[(345, 965, 50)], tip=(278, 1048), seeds=[(300, 1000), (280, 1050), (330, 990)])
    R.piece('bnU', [(486, 916), (500, 914), (530, 897), (580, 893), (622, 884), (645, 905), (565, 1000), (440, 994), (436, 975),
                    (470, 950)], pivot=(560, 880), z=-3, caps=[(500, 992, 46)], tip=(500, 992),
            shapes=[('circ', (500, 992), 49, COAT, LINE, 10), ('cap', (560, 872), (500, 992), 48, 44, COAT, LINE, 10)])
    R.piece('bnL', [(440, 988), (566, 998), (610, 1060), (672, 1180), (672, 1212), (480, 1212), (492, 1150), (438, 1020)],
            pivot=(500, 992), z=-2.9, parent='bnU', caps=[(500, 992, 46)], tip=(576, 1190))

    # ---- front legs: the raised one behind the body, the other in front of it
    R.piece('ffU', [(816, 678), (848, 626), (893, 568), (968, 552), (920, 694), (884, 750), (862, 716)], pivot=(840, 712), z=-5,
            caps=[(945, 628, 46)], tip=(945, 628),
            shapes=[('circ', (945, 628), 49, COAT, LINE, 10), ('cap', (836, 716), (945, 628), 44, 46, COAT, LINE, 10)])
    R.piece('ffL', [(968, 558), (1010, 572), (1085, 690), (1090, 790), (1000, 805), (940, 765), (912, 700), (920, 694)],
            pivot=(945, 628), z=-4.9, parent='ffU', caps=[(945, 628, 46)], tip=(1015, 758))
    R.piece('fnU', [(700, 735), (735, 690), (790, 656), (850, 662), (896, 736), (903, 790), (745, 834), (748, 790), (768, 760)],
            pivot=(793, 712), z=3, under='clear', kb=0, cg=5, caps=[(822, 812, 55)], tip=(822, 812),
            seeds=[(800, 740), (830, 780), (770, 720)],
            shapes=[('circ', (822, 812), 58, COAT, LINE, 10)])
    R.piece('fnL', [(899, 790), (745, 834), (740, 870), (790, 945), (860, 968), (905, 920), (910, 820)], pivot=(822, 812), z=3.1,
            under='clear', kb=0, cg=5, parent='fnU', caps=[(822, 812, 55)], tip=(850, 935), nobrad=True)

    # ---- head: everything above the jaw, plus the mane that hangs down over her back
    MANE = [(370, 400), (730, 400), (735, 560), (730, 790), (500, 790), (500, 630), (455, 621), (432, 609), (414, 590),
            (399, 566), (388, 540), (380, 480)]
    R.piece('head', [(696, 556), (760, 574), (850, 584), (908, 548), (965, 490), (1110, 430), (1110, -70), (300, -70), (300, 415),
                     (420, 430), (560, 462), (650, 500)], pivot=(715, 575), z=5, under='clear', kb=0, cg=5, face=True,
            tip=(700, 250), plus=[dict(poly=MANE, seeds=seeds_like('pinkie', MANE, [(600, 640)], step=14, tol=30), tol=30)])
    R.part('hairF', [(820, 20), (1160, 20), (1160, 380), (930, 340), (896, 210), (836, 150)], pivot=(880, 130), piece='head',
           feather=14, ramp=((870, 120), (1010, 300)), tip=(1010, 290))
    R.part('ear', [(440, 170), (590, 170), (596, 330), (468, 352)], pivot=(524, 322), piece='head', feather=10, tip=(500, 215))
    R.part('hairB', [(384, 472), (600, 548), (706, 596), (724, 700), (600, 772), (500, 700), (400, 560)], pivot=(560, 524),
           piece='head', feather=16, ramp=((560, 520), (624, 724)), tip=(620, 700))

    # ---- the body: what is left once everything is lifted off, with the rest of it painted in underneath
    R.erase('trimF', [(798, 690), (830, 640), (880, 596), (900, 610), (850, 680), (878, 742), (858, 748), (835, 700), (810, 702)])
    R.erase('trimT', [(424, 636), (456, 636), (458, 694), (430, 696)], seeds=[(444, 672), (446, 684)], grow=4)
    R.erase('trimT2', [(444, 638), (464, 638), (464, 672), (444, 672)])
    R.erase('trimM', [(552, 704), (574, 704), (574, 728), (552, 728)], seeds=[(562, 716)], grow=4, tol=60)
    R.patch([('poly', [(400, 700), (430, 676), (500, 664), (560, 655), (620, 628), (670, 585), (700, 540), (770, 560), (800, 600),
                       (815, 668), (822, 720), (808, 765), (775, 800), (740, 832), (640, 872), (520, 898), (424, 920), (412, 880),
                       (395, 800)], COAT, None, None, False)], 'under')
    R.patch([('line', [(423, 704), (441, 687), (466, 675), (505, 668), (560, 656), (620, 630), (668, 588), (696, 545)], LINE, 10),          # her back, under the mane
             ('line', [(797, 655), (812, 690), (818, 725), (806, 765), (778, 798), (752, 818)], LINE, 10),   # chest
             ('line', [(403, 860), (414, 885), (419, 912), (424, 926)], LINE, 10)], 'over')              # rump

    # ---- face
    R.eye([(612, 345), (628, 318), (655, 305), (690, 307), (722, 325), (748, 358), (766, 398), (772, 430), (745, 438), (715, 455),
           (690, 472), (665, 458), (640, 430), (620, 395)], pupil=(668, 398, 36), skin=(700, 270), angle=22, inner=1, pr=52, cover=13)
    R.eye([(808, 255), (822, 243), (842, 246), (862, 262), (876, 290), (885, 330), (888, 362), (870, 368), (845, 372), (830, 350),
           (815, 310), (806, 280)], pupil=(850, 318, 20), skin=(700, 270), angle=8, inner=-1, pr=30, cover=12)
    R.set_mouth((822, 495), 46, 62, angle=3, art='open', mood='smile', mmax=1.12, mmaxf=0.9)
    R.meta['look'] = 7
    R.meta['brow'] = '#c93a78'; R.meta['brow_w'] = 0.8; R.meta['brow_len'] = 0.8; R.meta['mshape_k'] = 1.45
    R.meta['axis'] = -32.0; R.meta['rest_aims'] = {'BF': (140, 150)}; R.meta['tailfree'] = 1.0; R.meta['tail_clear'] = 255; R.meta['centre'] = (560, 800); R.meta['centre_k'] = 0.7
    R.anchor('seat', 400, 935)
    R.anchor('head_top', 700, 24, on='head'); R.anchor('face', 740, 400, on='head'); R.anchor('mouth', 822, 495, on='head')
    R.anchor('eye', 690, 390, on='head')
    R.anchor('cutie', 470, 780); R.anchor('back', 560, 690); R.anchor('chest', 770, 690); R.anchor('feet', 575, 1196)
    R.anchor('hoofFL', 850, 935, on='fnL'); R.anchor('hoofFR', 1015, 758, on='ffL'); R.anchor('tail', 150, 760, on='tail')
    # the far hind leg of the picture is short and half hidden: a copy of the near one stands in for it
    R.clone('bfU2', 'bnU', dx=45, dy=-5, z=-6, shade=0.84); R.clone('bfL2', 'bnL', dx=45, dy=-5, z=-5.9, parent='bfU2', shade=0.84)
    R.anchor('hoofBL', 621, 1189, on='bfL2'); R.anchor('hoofBR', 576, 1190, on='bnL')
    R.anchor('hoofFN', 850, 940, on='fnL'); R.anchor('hoofFF', 1020, 765, on='ffL')
    R.anchor('hoofBN', 576, 1194, on='bnL'); R.anchor('hoofBF', 621, 1189, on='bfL2')
    R.role('legFN', 'fnU', 'fnL'); R.role('legFF', 'ffU', 'ffL'); R.role('legBN', 'bnU', 'bnL'); R.role('legBF', 'bfU2', 'bfL2')
    R.role('head', 'head'); R.role('tail', 'tail')
    return R
