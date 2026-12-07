"""Cheese Sandwich - a paper puppet (no picture was supplied for him: the cutout is printed from the code-drawn version)."""
from cut import Cut, ell, seeds_like

TAIL = [(205, 560), (185, 640), (200, 700), (195, 800), (215, 900), (0, 920), (0, 540)]


def build():
    R = Cut('cheese', ground=(430, 1000), faces=1, kind='pony', height=970)
    R.piece('tail', TAIL, pivot=(195, 650), z=-2, extend=16, tip=(110, 850),
            seeds=seeds_like('cheese', TAIL, [(100, 700)], step=20, tol=22))
    R.part('head', [(500, 562), (455, 500), (440, 400), (395, 380), (388, 200), (440, 60), (900, -40), (900, 560), (700, 584),
                    (600, 574)], pivot=(560, 560), feather=18)
    R.part('hairB', [(290, 150), (388, 200), (445, 400), (520, 540), (570, 600), (560, 664), (430, 664), (330, 560), (290, 400)],
           pivot=(400, 330), feather=16, ramp=((400, 350), (470, 620)), tip=(480, 620))
    R.part('legFR', [(578, 690), (700, 690), (700, 1012), (582, 1012), (572, 860)], pivot=(605, 700), feather=8,
           ramp=((605, 710), (610, 850)), tip=(610, 990))
    R.eye(ell(602, 362, 60, 90, 0, 14), pupil=(605, 365, 32), skin=(640, 520), inner=1, pr=52, cover=14)
    R.eye(ell(767, 327, 26, 64, 0, 12), pupil=(768, 330, 14), skin=(700, 440), inner=-1, pr=22, cover=12)
    R.set_mouth((752, 470), 58, 26, art='line', mood='smile')
    R.meta['look'] = 6
    R.anchor('head_top', 640, 40); R.anchor('face', 680, 400); R.anchor('mouth', 752, 475); R.anchor('eye', 602, 362)
    R.anchor('chest', 580, 660); R.anchor('feet', 430, 1000); R.anchor('back', 330, 580); R.anchor('cutie', 280, 640)
    R.anchor('hoofFL', 530, 990); R.anchor('hoofFR', 610, 990); R.anchor('tail', 100, 780, on='tail')
    return R
