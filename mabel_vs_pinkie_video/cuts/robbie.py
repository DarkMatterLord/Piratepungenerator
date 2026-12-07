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
    R.eye([(172, 160), (190, 158), (210, 158), (232, 160), (234, 170), (226, 184), (212, 192), (196, 193), (182, 186), (174, 174)],
          pupil=(198, 163, 10), skin=(200, 140), inner=1, pr=18)
    R.set_mouth((211, 233), 24, 11, angle=-8, art='line', mood='frown')
    R.meta['look'] = 4
    R.anchor('head_top', 200, 15); R.anchor('face', 215, 200); R.anchor('mouth', 212, 233); R.anchor('eye', 203, 172)
    R.anchor('chest', 130, 400); R.anchor('feet', 150, 815); R.anchor('handL', 75, 500); R.anchor('handR', 200, 480)
    return R
