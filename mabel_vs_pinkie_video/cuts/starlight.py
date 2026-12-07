"""Starlight Glimmer - a paper puppet (no picture was supplied for her: the cutout is printed from the code-drawn version)."""
from cut import Cut, ell, seeds_like

TAIL = [(215, 640), (200, 700), (205, 760), (195, 880), (215, 1000), (0, 1000), (0, 560), (160, 560)]


def build():
    R = Cut('starlight', ground=(430, 1045), faces=1, kind='pony', height=950)
    R.piece('tail', TAIL, pivot=(200, 680), z=-2, extend=16, tip=(110, 930),
            seeds=seeds_like('starlight', TAIL, [(100, 700), (88, 800)], step=20, tol=22))
    R.part('head', [(520, 604), (470, 540), (450, 440), (398, 420), (392, 240), (480, 80), (900, -40), (900, 620), (700, 644),
                    (600, 628)], pivot=(560, 592), feather=18)
    R.part('hairB', [(280, 200), (392, 232), (440, 430), (540, 560), (600, 700), (580, 820), (400, 820), (300, 700), (270, 500)],
           pivot=(420, 330), feather=16, ramp=((420, 360), (470, 740)), tip=(480, 760))
    # the far front leg has room to swing
    R.part('legFR', [(590, 690), (700, 690), (700, 1060), (592, 1060), (584, 900)], pivot=(615, 710), feather=8,
           ramp=((615, 720), (620, 860)), tip=(620, 1030))
    R.eye(ell(610, 405, 58, 88, 0, 14), pupil=(615, 405, 32), skin=(640, 560), inner=1, pr=52, cover=14)
    R.eye(ell(775, 368, 24, 62, 0, 12), pupil=(775, 372, 14), skin=(700, 470), inner=-1, pr=22, cover=12)
    R.set_mouth((760, 516), 60, 24, art='line', mood='smile')
    R.meta['look'] = 6
    R.anchor('head_top', 660, 110); R.anchor('horn_tip', 785, 30); R.anchor('face', 680, 440); R.anchor('mouth', 760, 520)
    R.anchor('eye', 610, 405); R.anchor('chest', 580, 700); R.anchor('feet', 430, 1045); R.anchor('back', 330, 620)
    R.anchor('cutie', 290, 690); R.anchor('hoofFL', 540, 1030); R.anchor('hoofFR', 620, 1030); R.anchor('tail', 110, 850, on='tail')
    return R
