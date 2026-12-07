"""A gnome - the supplied picture as a paper puppet."""
from cut import Cut, ell


def build():
    R = Cut('gnome', ground=(330, 812), faces=1, kind='human', height=800)
    # both arms come out from behind the beard: pieces under the body
    R.piece('armR', [(505, 470), (495, 420), (520, 380), (540, 340), (520, 250), (690, 240), (690, 400), (600, 480), (550, 492)],
            pivot=(520, 440), z=-1, extend=16, seeds=[(560, 400), (590, 320)], tip=(590, 320))
    R.piece('armL', [(205, 500), (215, 560), (200, 622), (120, 684), (-30, 684), (-30, 500), (100, 480)], pivot=(190, 560), z=-1,
            extend=16, seeds=[(140, 560), (60, 590)], tip=(60, 590))
    R.part('head', [(120, 520), (200, 560), (330, 580), (470, 560), (560, 500), (560, 250), (450, -40), (130, -40), (120, 300)],
           pivot=(330, 520), feather=30)
    # the tip of the hat wobbles
    R.part('hairH', [(200, 300), (190, -40), (450, -40), (430, 260), (330, 280)], pivot=(300, 270), parent='head', feather=14,
           ramp=((300, 260), (290, 60)), tip=(290, 30))
    R.eye(ell(322, 378, 46, 46, 0, 14), pupil=(328, 360, 10), skin=(165, 440), pr=24)
    R.eye(ell(427, 352, 42, 40, 0, 14), pupil=(424, 350, 10), skin=(165, 440), pr=24)
    R.meta['look'] = 6
    R.meta['soft_max'] = dict(hairH=8)
    R.anchor('head_top', 290, 15); R.anchor('face', 370, 400); R.anchor('mouth', 345, 530); R.anchor('eye', 322, 378)
    R.anchor('chest', 350, 640); R.anchor('feet', 330, 812)
    R.anchor('handL', 60, 590, on='armL'); R.anchor('handR', 590, 320, on='armR')
    return R
