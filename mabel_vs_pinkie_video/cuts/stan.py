"""Grunkle Stan (fez, suit, 8-ball cane) - the supplied picture as a paper puppet."""
from cut import Cut, ell


def build():
    R = Cut('stan', ground=(350, 818), faces=1, kind='human', height=810)
    # the cane arm: cut along the sleeve seam, then down through the gap between arm and jacket
    R.piece('armL', [(176, 214), (188, 268), (216, 300), (232, 338), (224, 384), (206, 420), (190, 470), (192, 560), (170, 640),
                     (170, 850), (-60, 850), (-60, 190), (120, 190)], pivot=(204, 292), under='clear', jr=22, jb=36, tip=(90, 505))
    R.part('head', [(300, 304), (276, 293), (250, 272), (228, 242), (220, 200), (150, 180), (90, 150), (90, -100), (720, -100),
                    (720, 150), (545, 188), (526, 204), (523, 290), (506, 312), (470, 336), (400, 349), (330, 339)],
           pivot=(400, 322), feather=11)
    # the fez tassel swings
    R.part('hairT', [(170, -20), (268, -20), (272, 70), (266, 170), (170, 170)], pivot=(258, 26), parent='head', feather=8,
           ramp=((256, 34), (224, 130)), tip=(222, 128))
    R.eye(ell(392.5, 164.5, 21.5, 20.5, 0, 12), pupil=(391.5, 160, 5.5), skin=(338, 186), pr=17)
    R.eye(ell(439, 151.5, 18.5, 18.5, 0, 12), pupil=(430, 151, 5.5), skin=(338, 186), pr=15)
    R.meta['look'] = 4
    R.anchor('head_top', 370, 10); R.anchor('face', 400, 190); R.anchor('mouth', 400, 245); R.anchor('eye', 392, 164)
    R.anchor('chest', 400, 450); R.anchor('feet', 350, 818)
    R.anchor('handL', 90, 505, on='armL'); R.anchor('handR', 555, 520)
    return R
