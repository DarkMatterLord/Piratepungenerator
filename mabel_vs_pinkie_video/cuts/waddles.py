"""Waddles the pig - the supplied picture as a paper puppet."""
from cut import Cut, ell


def build():
    R = Cut('waddles', ground=(320, 672), faces=1, kind='creature', height=625)
    # limbs
    R.piece('legFR', [(452, 574), (468, 570), (500, 550), (530, 530), (556, 509), (566, 500), (600, 490), (640, 490), (640, 720),
                      (440, 720)], pivot=(524, 526), z=-1, extend=20, grow=7, feather=0.5, seeds=[(510, 580), (490, 630), (530, 630)], tip=(528, 652))
    R.piece('legFL', [(282, 544), (346, 520), (410, 520), (414, 600), (430, 720), (260, 720), (282, 600)], pivot=(346, 560),
            z=2, jr=28, jb=24, seeds=[(345, 590), (325, 645), (368, 645)], tip=(350, 665), under=[((345, 500), None)])
    R.piece('legBL', [(60, 548), (72, 538), (150, 524), (232, 518), (229, 540), (221, 556), (210, 571), (196, 585), (181, 596),
                      (172, 603), (172, 622), (168, 650), (150, 700), (40, 700), (40, 600)], pivot=(80, 546), z=1,
            seeds=[(120, 580), (105, 640), (140, 640)], tip=(120, 655), under=[((250, 480), [(40, 500), (158, 500), (158, 700), (40, 700)])])
    R.piece('tail', [(66, 346), (80, 326), (94, 306), (108, 284), (108, 215), (-30, 215), (-30, 346)], pivot=(82, 331), z=-1,
            extend=4, tip=(30, 262))
    # soft zones
    R.part('head', [(215, 268), (300, 292), (420, 318), (560, 330), (700, 330), (840, 250), (840, -140), (140, -140), (140, 200)],
           pivot=(455, 300), feather=36)
    R.part('earL', [(296, 56), (326, 84), (312, 120), (292, 165), (268, 205), (236, 218), (170, 205), (170, 60)], pivot=(318, 90),
           parent='head', feather=14, ramp=((286, 188), (226, 122)), tip=(212, 140))
    R.part('earR', [(470, 62), (530, 96), (592, 128), (640, 100), (640, -20), (470, -20)], pivot=(538, 88), parent='head',
           feather=10, tip=(552, 32))
    # face: two dot eyes
    R.eye(ell(401, 165, 14, 14, 0, 10), pupil=(401, 165, 11), skin=(380, 130), pr=14)
    R.eye(ell(531, 133, 14, 14, 0, 10), pupil=(531, 133, 11), skin=(512, 112), pr=14)
    R.meta['look'] = 3
    R.emo['wow'] = dict(pup=1.0, es=1.22)        # dot eyes: grow instead of shrinking the pupil
    R.emo['soft'] = dict(low=0.0)
    # the stock 'point' / 'punch' would use the far front leg (tucked behind the belly): use the near one
    R.pose('point', legFL=(-22, 0, 0, 1.04, 1.04), head=(3,), root=(5,))
    R.pose('punch', legFL=(-26, 0, 0, 1.1, 1.1), head=(5,), root=(9, 14, 0, 1.03, 0.98))
    R.anchor('head_top', 420, 48); R.anchor('face', 470, 170); R.anchor('mouth', 470, 262); R.anchor('eye', 401, 165)
    R.anchor('chest', 560, 380); R.anchor('feet', 320, 672); R.anchor('back', 250, 300); R.anchor('cutie', 170, 385)
    R.anchor('hoofFL', 345, 668, on='legFL'); R.anchor('hoofFR', 510, 655, on='legFR'); R.anchor('tail', 30, 262, on='tail')
    return R
