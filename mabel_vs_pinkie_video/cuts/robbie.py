"""Robbie (hoodie, hands in pockets) - the supplied picture as a paper puppet."""
from cut import Cut, ell


def build():
    R = Cut('robbie', ground=(150, 815), faces=1, kind='human', height=805)
    R.part('head', [(30, 222), (110, 222), (140, 240), (160, 270), (190, 300), (215, 322), (245, 342), (275, 332), (300, 300),
                    (420, 300), (420, -80), (-60, -80), (-60, 222)], pivot=(175, 272), feather=11)
    # the long lock of hair over his eye
    R.part('hair', [(296, 60), (420, 60), (420, 300), (300, 300), (284, 200)], pivot=(322, 92), parent='head', feather=10,
           ramp=((322, 110), (322, 250)), tip=(320, 262))
    # one eye shows, half shut under its heavy lid
    R.eye([(174, 151.5), (189, 151), (205, 151), (221, 151), (235.5, 151.5), (235, 162.5), (227.5, 175), (216, 183), (204.7, 185),
           (193.5, 183), (182, 175), (174.5, 162.5)], pupil=(184.3, 152.5, 7), skin=(200, 140), inner=1, pr=16)
    # the corner of his other eye, between the first one and the lock of hair
    R.eye([(241.5, 152), (250, 151.5), (258, 152), (262, 159), (267, 168.5), (272, 177), (274, 180.5), (268, 181.5), (260, 181),
           (252, 176), (245.5, 169.5), (240.5, 165), (240, 158)], pupil=(248.2, 151.5, 7), skin=(200, 140), inner=-1, pr=14)
    R.set_mouth((210.5, 232.5), 23.5, 10, angle=-14, art='line', mood='frown', pad=1.08)     # stops short of the nose
    R.meta['look'] = 4
    R.anchor('head_top', 200, 15); R.anchor('face', 215, 200); R.anchor('mouth', 212, 233); R.anchor('eye', 205, 168)
    R.anchor('chest', 130, 400); R.anchor('feet', 150, 815); R.anchor('handL', 75, 500); R.anchor('handR', 200, 480)
    return R
