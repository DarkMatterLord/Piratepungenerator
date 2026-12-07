"""Cool Dipper (sunglasses, vest, finger guns) - the supplied picture as a paper puppet."""
from cut import Cut, ell


def build():
    R = Cut('cooldipper', ground=(350, 816), faces=1, kind='human', height=800)
    R.part('head', [(312, 378), (250, 370), (170, 392), (-100, 400), (-100, -120), (760, -120), (760, 200), (520, 290),
                    (474, 318), (440, 352), (402, 376)], pivot=(360, 384), feather=13)
    R.part('hair', [(330, -40), (520, -40), (520, 150), (440, 150), (380, 110), (330, 60)], pivot=(380, 110), parent='head',
           feather=12, ramp=((370, 110), (440, 50)), tip=(440, 60))
    # the arms bend at the elbow (the short sleeves and upper arms stay on the body): the cut runs along the elbow
    # crease and across the flat skin; the original picture is kept under the joint (jb), so nothing shows at rest
    R.piece('armL', [(203, 450), (213, 464.5), (246, 487), (243, 495), (238, 540), (120, 560), (-100, 560), (-100, 322),
                     (70, 322), (150, 384), (196, 420)], pivot=(224, 468), under='clear', jb=33,
            seeds=[(215, 485), (180, 470), (60, 440), (110, 455), (105, 482), (100, 380)], tip=(40, 452))
    R.piece('armR', [(502, 356), (501.5, 388), (497, 426), (510, 442), (540, 470), (760, 460), (760, 180), (505, 180), (497, 300)],
            pivot=(503, 393), under='clear', jb=34,
            seeds=[(520, 400), (520, 350), (600, 285), (580, 310), (575, 336), (538, 240)], tip=(640, 285))
    R.anchor('head_top', 330, 20); R.anchor('face', 360, 250); R.anchor('mouth', 362, 292); R.anchor('eye', 400, 220)
    R.anchor('chest', 365, 450); R.anchor('feet', 350, 816)
    R.anchor('handL', 40, 452, on='armL'); R.anchor('handR', 640, 285, on='armR')
    return R
