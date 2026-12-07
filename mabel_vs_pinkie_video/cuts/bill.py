"""Bill Cipher - the supplied picture as a paper puppet.
(The picture is first tidied by tools/prep_bill.py: the supplied cutout had a dashed fringe round its edge.)"""
from cut import Cut, ell


def build():
    R = Cut('bill', ground=(300, 790), faces=1, kind='creature', height=775)
    # stick limbs, each its own piece tucked behind the triangle (the zone edges run just outside the triangle's sides)
    R.piece('armR', [(410, 375), (468, 468), (560, 482), (700, 400), (700, 250), (480, 250)], pivot=(432, 420), z=-1, extend=12,
            tip=(625, 322))
    R.piece('armL', [(172, 395), (137, 470), (108, 530), (84, 580), (69, 612), (-30, 625), (-30, 410), (100, 388)],
            pivot=(160, 432), z=-1, extend=12, tip=(60, 570))
    R.piece('legL', [(213, 629), (272, 624), (278, 700), (268, 760), (215, 810), (130, 810), (150, 680)], pivot=(245, 625), z=-1,
            extend=10, tip=(178, 775))
    R.piece('legR', [(352, 617), (412, 611), (420, 700), (380, 750), (330, 810), (282, 810), (284, 660), (330, 640)],
            pivot=(385, 612), z=-1, extend=10, tip=(305, 765))
    # the top hat tips
    R.part('hairHat', [(170, -30), (370, -30), (380, 216), (180, 228)], pivot=(275, 205), feather=8, ramp=((275, 200), (250, 60)),
           tip=(250, 40))
    R.eye([(212, 400), (235, 362), (265, 335), (300, 325), (335, 330), (362, 350), (384, 385), (365, 420), (335, 447), (300, 456),
           (262, 448), (232, 428)], pupil=(335, 385, 12), skin=(200, 460), pr=22, cover=0)
    R.meta['look'] = 14
    R.meta['soft_max'] = dict(hairHat=7)
    R.anchor('head_top', 250, 20); R.anchor('face', 300, 390); R.anchor('eye', 300, 390); R.anchor('mouth', 300, 470)
    R.anchor('chest', 310, 540); R.anchor('feet', 300, 790)
    R.anchor('handL', 60, 570, on='armL'); R.anchor('handR', 625, 322, on='armR')
    return R
