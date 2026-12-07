"""Fluttershy - the supplied picture as a paper puppet."""
from cut import Cut, ell, seeds_like

TAIL = [(740, 500), (760, 440), (1250, 400), (1250, 1260), (820, 1260), (808, 1100), (806, 920), (800, 830), (810, 760),
        (815, 690), (800, 620), (770, 590), (745, 560)]


def build():
    R = Cut('fluttershy', ground=(560, 1183), faces=-1, kind='pony', height=1170)
    # the long tail: its own piece behind the body (seeds found by colour: every pink strand and its darker line)
    R.piece('tail', TAIL, pivot=(775, 575), z=-2, extend=26, grow=9, tip=(1120, 1120),
            seeds=seeds_like('fluttershy', TAIL, [(900, 520), (1100, 1120)], step=20, tol=22))
    # soft zones
    R.part('head', [(330, 524), (420, 544), (500, 500), (560, 420), (600, 300), (600, -60), (-60, -60), (-60, 560), (200, 600),
                    (262, 540)], pivot=(420, 540), feather=22)
    R.part('ear', [(420, -20), (580, -20), (590, 200), (560, 270), (500, 180), (440, 130)], pivot=(510, 200), parent='head',
           feather=10, tip=(480, 40))
    R.part('hairB', [(-60, 300), (180, 300), (250, 480), (350, 600), (360, 860), (-60, 900)], pivot=(200, 420), feather=18,
           ramp=((200, 450), (180, 800)), tip=(180, 800))
    R.part('hairF', [(560, 280), (650, 300), (650, 560), (600, 700), (580, 900), (380, 900), (400, 700), (470, 560), (540, 440)],
           pivot=(590, 330), feather=14, ramp=((580, 400), (500, 820)), tip=(500, 850))
    R.part('wing', [(600, 640), (590, 560), (610, 430), (620, 300), (680, 160), (900, 160), (900, 430), (800, 520), (740, 560),
                    (700, 620)], pivot=(640, 590), feather=12, ramp=((640, 560), (740, 300)), tip=(780, 250))
    R.part('tailtip', [(830, 900), (1250, 760), (1250, 1260), (820, 1260)], pivot=(900, 950), piece='tail', feather=40,
           ramp=((900, 900), (1120, 1120)), tip=(1150, 1140))
    # face
    R.eye([(345, 280), (370, 272), (410, 275), (450, 285), (480, 300), (488, 330), (482, 365), (465, 395), (435, 418), (400, 426),
           (378, 410), (360, 380), (348, 340), (342, 305)], pupil=(440, 340, 34), skin=(430, 455), angle=8, inner=-1, pr=58, cover=10)
    R.eye([(232, 322), (248, 330), (265, 352), (280, 380), (290, 410), (290, 432), (272, 438), (250, 425), (232, 405), (218, 378),
           (213, 352), (220, 332)], pupil=(262, 385, 16), skin=(305, 335), angle=60, inner=1, pr=28, cover=8)
    R.meta['look'] = 6
    R.meta['soft_max'] = dict(hairF=6, hairB=9, wing=12, ear=10)
    R.anchor('head_top', 400, 60); R.anchor('face', 360, 400); R.anchor('mouth', 320, 490); R.anchor('eye', 415, 350)
    R.anchor('chest', 450, 680); R.anchor('feet', 560, 1183); R.anchor('back', 640, 600); R.anchor('cutie', 720, 680)
    R.anchor('hoofFL', 370, 1160); R.anchor('hoofFR', 480, 1160); R.anchor('tail', 1080, 1000, on='tail')
    return R
