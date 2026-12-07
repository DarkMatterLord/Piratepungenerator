"""Ford Pines (long coat, glasses, one hand on the chin, the other raised) - the supplied picture as a paper puppet."""
from cut import Cut, ell


def build():
    R = Cut('ford', ground=(285, 820), faces=1, kind='human', height=815)
    R.part('head', [(40, 345), (78, 340), (150, 334), (172, 334), (200, 340), (216, 338), (240, 322), (270, 309), (303, 306),
                    (350, 300), (372, 292), (385, 270), (385, -120), (-120, -120), (-120, 345)], pivot=(255, 322), feather=12)
    R.part('hair', [(110, -30), (330, -30), (330, 90), (290, 110), (200, 112), (130, 120)], pivot=(210, 110), parent='head',
           feather=12, ramp=((205, 115), (195, 25)), tip=(200, 30))
    # the raised forearm turns at the elbow
    R.piece('armR', [(427, 478), (427, 380), (440, 350), (400, 300), (385, 280), (385, 80), (680, 80), (680, 540), (430, 540)],
            pivot=(478, 442), seeds=[(480, 420), (465, 335), (490, 340), (515, 340), (500, 270), (425, 245), (470, 205),
                                     (510, 190), (550, 195), (585, 215)],
            jb=48, tip=(515, 250), under=[((480, 430), None)])
    R.eye(ell(218, 183, 24, 22, 0, 12), pupil=(220, 171, 6.5), skin=(296, 150))
    R.eye([(247, 152), (255, 144), (268, 141), (280, 145), (286, 155), (287, 166), (282, 175), (270, 176), (255, 176),
           (248, 172), (244, 163)], pupil=(262, 153, 5), skin=(296, 150))
    R.anchor('head_top', 190, 10); R.anchor('face', 240, 210); R.anchor('mouth', 238, 258); R.anchor('eye', 218, 183)
    R.anchor('chest', 300, 480); R.anchor('feet', 285, 820)
    R.anchor('handL', 240, 375); R.anchor('handR', 515, 250, on='armR')
    return R
