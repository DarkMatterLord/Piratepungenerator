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
    # near eye: its top is cut straight by the brim of the hat
    R.eye([(277, 355), (296, 348.5), (315, 343), (334, 337.5), (352, 332), (359, 331), (369, 340), (376.5, 353), (379, 370),
           (378, 385), (373.5, 399.5), (364, 411.5), (349.5, 420), (330, 423.5), (310.5, 420.5), (293.5, 411.5), (280.5, 397),
           (274, 380), (274, 365)], pupil=(328.4, 360.6, 9.5), skin=(165, 440), pr=24)
    # far eye: tucked behind the near one and the nose
    R.eye([(379, 341), (387, 326), (400, 317), (423, 311.5), (445, 317.5), (460, 328.5), (471.5, 345), (473.5, 362), (471, 380),
           (461.5, 393), (454, 401), (441, 391), (421, 381.5), (401, 378), (390, 379), (388, 366), (384, 352)],
          pupil=(423.9, 350.9, 9), skin=(165, 440), pr=24, full=ell(424, 357, 50, 47, 0, 14))
    R.meta['look'] = 6
    R.meta['soft_max'] = dict(hairH=8)
    R.anchor('head_top', 290, 15); R.anchor('face', 370, 400); R.anchor('mouth', 345, 530); R.anchor('eye', 327, 377)
    R.anchor('chest', 350, 640); R.anchor('feet', 330, 812)
    R.anchor('handL', 60, 590, on='armL'); R.anchor('handR', 590, 320, on='armR')
    return R
