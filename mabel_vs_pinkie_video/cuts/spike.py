"""Spike the dragon - the supplied picture as a paper puppet."""
from cut import Cut, ell


def build():
    R = Cut('spike', ground=(380, 1225), faces=1, kind='creature', height=1150)
    # the waving arm sticks out into the air: cut at the shoulder
    R.piece('armR', [(505, 705), (540, 690), (620, 650), (650, 560), (830, 540), (830, 740), (600, 800), (526, 792)],
            pivot=(522, 746), under='clear', jr=24, jb=38, tip=(740, 640))
    # the tail swings behind the leg
    R.piece('tail', [(262, 880), (285, 945), (255, 1010), (228, 1082), (150, 1078), (-40, 1000), (-40, 790), (150, 790), (240, 830)],
            pivot=(255, 950), z=-1, extend=20, tip=(20, 930))
    R.part('head', [(340, 702), (250, 690), (180, 650), (60, 640), (-40, 640), (-40, -40), (700, -40), (700, 520), (640, 560),
                    (600, 640), (540, 690), (470, 706), (400, 714)], pivot=(400, 700), feather=16)
    R.part('hairS', [(190, 270), (120, 330), (80, 380), (80, -40), (520, -40), (500, 280), (440, 340), (300, 265)], pivot=(330, 270),
           parent='head', feather=14, ramp=((330, 280), (400, 80)), tip=(420, 60))
    R.part('earL', [(215, 480), (225, 600), (100, 640), (-40, 640), (-40, 400), (100, 410)], pivot=(205, 540), parent='head',
           feather=10, ramp=((205, 540), (110, 520)), tip=(30, 480))
    R.part('earR', [(585, 330), (600, 290), (680, 290), (680, 480), (610, 510), (590, 470)], pivot=(600, 450), parent='head',
           feather=8, ramp=((600, 450), (620, 360)), tip=(625, 320))
    R.eye([(260, 455), (275, 420), (305, 400), (340, 400), (380, 425), (415, 465), (440, 520), (441, 558), (395, 567), (360, 584),
           (333, 596), (305, 570), (280, 535), (263, 495)], pupil=(352, 518, 22), skin=(470, 440), angle=30, inner=1, pr=62, cover=8)
    R.eye([(505, 395), (510, 370), (530, 354), (555, 365), (575, 400), (586, 445), (587, 485), (580, 508), (550, 518), (527, 515),
           (510, 485), (503, 440)], pupil=(527, 468, 15), skin=(470, 440), angle=10, inner=-1, pr=45, cover=6)
    R.meta['look'] = 7
    R.meta['soft_max'] = dict(hairS=6, earL=10, earR=10)
    R.anchor('head_top', 360, 265); R.anchor('face', 420, 500); R.anchor('mouth', 490, 630); R.anchor('eye', 350, 495)
    R.anchor('chest', 470, 850); R.anchor('feet', 380, 1225); R.anchor('handL', 290, 890); R.anchor('handR', 740, 640, on='armR')
    R.anchor('tail', 30, 930, on='tail')
    return R
