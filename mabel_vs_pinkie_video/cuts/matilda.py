"""Matilda - the supplied picture as a paper puppet."""
from cut import Cut, ell, seeds_like

TAIL = [(262, 610), (230, 650), (215, 700), (205, 800), (215, 870), (180, 960), (-40, 960), (-40, 520), (250, 540)]


def build():
    R = Cut('matilda', ground=(370, 1195), faces=1, kind='pony', height=1075)
    R.piece('tail', TAIL, pivot=(240, 640), z=-2, extend=20, tip=(60, 900),
            seeds=seeds_like('matilda', TAIL, [(100, 750)], step=20, tol=26))
    R.part('head', [(580, 562), (520, 546), (470, 500), (430, 440), (400, 330), (340, 250), (330, -60), (860, -60), (860, 600),
                    (700, 600), (640, 577)], pivot=(500, 560), feather=20)
    R.part('earL', [(300, -60), (480, -60), (480, 180), (470, 250), (440, 312), (400, 300), (350, 200), (300, 160)],
           pivot=(425, 270), parent='head', feather=12, ramp=((425, 270), (410, 150)), tip=(410, 40))
    R.part('earR', [(560, -60), (760, -60), (760, 130), (700, 172), (620, 152), (580, 120)], pivot=(655, 150), parent='head',
           feather=10, ramp=((655, 150), (665, 60)), tip=(670, 30))
    R.part('hairF', [(560, 170), (720, 165), (860, 150), (860, 340), (700, 330), (620, 290)], pivot=(600, 200), parent='head',
           feather=12, ramp=((610, 200), (780, 270)), tip=(790, 270))
    R.part('hairB', [(320, 260), (400, 300), (440, 440), (480, 560), (480, 700), (320, 700), (300, 500)], pivot=(400, 330),
           feather=14, ramp=((400, 360), (410, 650)), tip=(410, 660))
    R.part('tailtip', [(-40, 740), (215, 740), (215, 870), (180, 960), (-40, 960)], pivot=(130, 760), piece='tail', feather=26,
           ramp=((130, 750), (60, 900)), tip=(50, 900))
    R.eye([(482, 385), (495, 365), (515, 357), (540, 358), (560, 372), (575, 400), (585, 430), (588, 455), (570, 465), (545, 470),
           (520, 465), (500, 450), (487, 425), (480, 400)], pupil=(510, 415, 28), skin=(540, 500), angle=15, inner=1, pr=46, cover=10)
    R.eye([(642, 345), (655, 333), (670, 335), (682, 355), (688, 385), (688, 415), (680, 430), (665, 425), (650, 410), (642, 385),
           (640, 362)], pupil=(650, 385, 13), skin=(610, 400), angle=8, inner=-1, pr=24, cover=8)
    R.set_mouth((650, 522), 48, 22, angle=12, art='line', mood='smile', skin=(690, 500))
    R.meta['look'] = 5
    R.meta['soft_max'] = dict(earL=12, earR=12)
    R.anchor('head_top', 560, 130); R.anchor('face', 580, 420); R.anchor('mouth', 650, 525); R.anchor('eye', 530, 415)
    R.anchor('chest', 500, 720); R.anchor('feet', 370, 1195); R.anchor('back', 330, 650); R.anchor('cutie', 270, 760)
    R.anchor('hoofFL', 470, 1170); R.anchor('hoofFR', 560, 1150); R.anchor('tail', 70, 850, on='tail')
    return R
