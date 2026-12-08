"""Waddles the pig - the supplied picture cut into a jointed paper puppet: four stumpy legs, each a pink stump with a
trotter that bends at the pastern (the far hind leg, of which the picture shows only the trotter, is a copy of the near
one), curly tail, head and ears."""
import math
from cut import Cut, ell

LINE = '#1a1210'
PINK = (300, 470)
# joints (picture px): H = where the leg is pinned to the body, K = the pastern (middle of the line where the trotter starts)
# (the near legs are pinned deep inside the body: a leg flap pinned near the belly line would swing its cut end out past it)
HFN, KFN = (345, 505), (345, 629)
HBN, KBN = (135, 510), (124, 630)
HFF, KFF = (508, 522), (505, 615)
BFD = (80, -24)                              # where the copy of the near hind leg goes to stand in for the far one


def build():
    R = Cut('waddles', ground=(320, 672), faces=1, kind='creature', height=625)
    R.piece('tail', [(66, 346), (80, 326), (94, 306), (108, 284), (108, 215), (-30, 215), (-30, 346)], pivot=(82, 331), z=-1,
            extend=4, tip=(30, 262))

    # ---- near legs: pinned on in front of the body
    R.piece('fnU', [(284, 542), (292, 482), (402, 482), (410, 524), (410, 552), (406, 577), (401, 602), (394, 622), (387, 617), (370, 623), (345, 627),
                    (320, 624), (303, 619), (296, 624), (291, 606), (287, 590), (285, 570)], pivot=HFN, z=3, under='clear', kb=0,
            cg=4, tip=KFN, shapes=[('circ', KFN, 32, PINK, LINE, 8)])
    R.piece('fnL', [(296, 624), (303, 619), (320, 624), (345, 627), (370, 623), (387, 617), (394, 622), (392, 650), (375, 692),
                    (310, 692), (298, 650)], pivot=KFN, z=3.1, under='clear', kb=0, cg=4, parent='fnU', tip=(345, 676),
            nobrad=True)
    # (hind legs: the stump is the whole leg as far as the pose library is concerned - a pig has no hock to speak of; the
    #  trotter is pinned to it and kept from tipping over by animate() below)
    R.piece('bnU', [(60, 570), (86, 570), (86, 492), (236, 492), (236, 512), (227, 531), (216, 551), (205, 567), (197, 585), (178, 597), (170, 605), (168, 617), (162, 614), (150, 623), (125, 627),
                    (100, 624), (83, 617), (76, 623), (68, 612), (62, 596)], pivot=HBN, z=2, under='clear', kb=0, cg=4,
            tip=(127, 668))
    R.drawn('bnR', KBN, (124, 668), [('circ', KBN, 32, PINK, LINE, 8)], z=1.95, parent='bnU')
    R.piece('bnL', [(76, 623), (83, 617), (100, 624), (125, 627), (150, 623), (162, 614), (169, 617), (166, 640), (150, 682),
                    (95, 682), (78, 645)], pivot=KBN, z=2.1, under='clear', kb=0, cg=4, parent='bnU', tip=(124, 668),
            nobrad=True)

    # ---- far legs: behind the body.  The front one is the picture's own, the hind one a copy of the near hind leg
    R.piece('ffU', [(456, 574), (466, 567), (480, 559), (500, 548), (520, 535), (540, 521), (557, 508), (566, 500), (564, 560),
                    (557, 595), (551, 605), (546, 598), (530, 607), (505, 612), (485, 610), (468, 604), (462, 610), (455, 592),
                    (453, 578)], pivot=HFF, z=-2, cg=1, tip=KFF,
            shapes=[('circ', KFF, 30, PINK, LINE, 8), ('cap', HFF, (506, 585), 45, 44, PINK, LINE, 8)])
    R.piece('ffL', [(462, 610), (468, 604), (485, 610), (505, 612), (530, 607), (546, 598), (552, 604), (550, 630), (535, 670),
                    (478, 670), (464, 636)], pivot=KFF, z=-1.9, parent='ffU', tip=(508, 655))
    R.clone('bfU', 'bnU', dx=BFD[0], dy=BFD[1], z=-4, shade=0.9)
    KBF = (KBN[0] + BFD[0], KBN[1] + BFD[1])
    R.drawn('bfR', KBF, (KBF[0], KBF[1] + 38), [('circ', KBF, 32, PINK + (0.9,), LINE, 8)], z=-4.05, parent='bfU')
    R.clone('bfL', 'bnL', dx=BFD[0], dy=BFD[1], z=-3.9, parent='bfU', shade=0.9)
    R.erase('trimBF', [(174, 603), (186, 600), (243, 604), (243, 656), (164, 656), (166, 612)])
    R.erase('trimFF', [(448, 576), (460, 570), (480, 560), (500, 548), (520, 535), (540, 521), (558, 508), (572, 497), (580, 497),
                       (580, 625), (448, 625)], z=-9)    # ghosts of the far front leg below the belly line

    # ---- the body where the legs were lifted off: belly and rump painted in, their outline drawn through
    R.patch([('poly', [(74, 478), (250, 478), (244, 540), (226, 575), (204, 594), (150, 597), (115, 594), (88, 585), (74, 570)],
              PINK, None, None, False),
             ('poly', [(268, 468), (424, 468), (420, 560), (404, 583), (365, 597), (330, 602), (270, 601)],
              PINK, None, None, False)], 'under')
    R.patch([('line', [(71, 556), (72, 570), (86, 585), (115, 595), (150, 598), (190, 593), (220, 598), (240, 601), (280, 601),
                       (296, 601), (330, 602), (365, 596), (402, 584), (420, 579), (440, 571), (460, 563), (480, 553), (500, 541),
                       (520, 528), (540, 514), (556, 501)], LINE, 8)], 'over')

    # ---- soft zones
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
    R.meta['axis'] = 0.0; R.meta['centre'] = (330, 400)
    R.anchor('head_top', 420, 48); R.anchor('face', 470, 170); R.anchor('mouth', 470, 262); R.anchor('eye', 401, 165)
    R.anchor('chest', 560, 380); R.anchor('feet', 320, 672); R.anchor('back', 250, 300); R.anchor('cutie', 170, 385)
    R.anchor('tail', 30, 262, on='tail'); R.anchor('seat', 100, 572)
    R.anchor('hoofFL', 345, 668, on='fnL'); R.anchor('hoofFR', 510, 655, on='ffL')
    R.anchor('hoofFN', 345, 677, on='fnL'); R.anchor('hoofFF', 508, 657, on='ffL')
    R.anchor('hoofBN', 124, 668, on='bnL'); R.anchor('hoofBF', 124 + BFD[0], 668 + BFD[1], on='bfL')
    R.role('legFN', 'fnU', 'fnL'); R.role('legFF', 'ffU', 'ffL'); R.role('legBN', 'bnU'); R.role('legBF', 'bfU')
    R.role('tail', 'tail')

    # Waddles is drawn sitting back on his haunches already (his body slopes ~35 deg up), so the library's upright poses
    # (sit, hips, cheer: 40-50 deg more) would stand him on end.  animate() eases any pitch beyond LIM back and puts him
    # on the ground again; it also keeps a hind trotter nearer the vertical than its stump.
    LIM, SOFT = 26.0, 0.22
    G = R.ground
    HOOVES = ('hoofFN', 'hoofFF', 'hoofBN', 'hoofBF')

    def _rot(deg, x, y):
        a = math.radians(deg); c, s_ = math.cos(a), math.sin(a); ux, uy = x - G[0], y - G[1]
        return G[0] + ux * c - uy * s_, G[1] + ux * s_ + uy * c

    def _low(T, rr, sit):
        ys = []
        for a in HOOVES:
            on, x, y = R.anch[a]
            ys.append(_rot(rr, *R.forward_pt(x, y, T, on))[1])
        low = max(ys)
        if sit > 0:
            on, x, y = R.anch['seat']
            sy = _rot(rr, *R.forward_pt(x, y, T, on))[1]
            if sy > low: low += (sy - low) * sit
        return low

    def _flex(T):
        """the near hind leg is a wide flap lying ON the body: swung far forward it would cover the spots on the rump, so
        it stops at 25 deg and its trotter does the rest (the far one, behind the body, swings freely); a hind trotter
        stays nearer the vertical than its stump.  -> True if the near leg was held back"""
        held = False
        v = T.get('bnU')
        if v:
            want = v[0]; v[0] = max(-25.0, min(52.0, want)); held = abs(want - v[0]) > 0.01
            T['bnL'] = [max(-34.0, min(34.0, -0.55 * v[0] + 0.6 * (want - v[0]))), 0.0, 0.0, 1.0, 1.0]
        v = T.get('bfU')
        if v: T['bfL'] = [max(-38.0, min(38.0, -0.55 * v[0])), 0.0, 0.0, 1.0, 1.0]
        return held

    def animate(T, S, info):
        root = T.get('root')
        rr = root[0] if root else 0.0
        if root and abs(rr) > LIM:
            sit = max(0.0, min(1.0, (1.0 - root[5]) / 0.9)) if len(root) > 5 else 0.0
            low0 = _low(T, rr, sit); cx0 = _rot(rr, 330, 400)[0]
            r2 = math.copysign(LIM + (abs(rr) - LIM) * SOFT, rr); d = r2 - rr
            for n in ('fnU', 'ffU', 'bnU', 'bfU'):               # the legs keep the directions they were given
                if n in T: T[n][0] -= d
            if 'tail' in T: T['tail'][0] -= 0.6 * d
            _flex(T)
            root[0] = r2
            root[1] += (cx0 - _rot(r2, 330, 400)[0]) * 0.7
            root[2] += low0 - _low(T, r2, sit)
        elif root and info.get('pose') not in ('run', 'leap', 'hop', 'happy-hop'):
            low0 = _low(T, rr, 0.0)
            if _flex(T): root[2] += min(0.0, low0 - _low(T, rr, 0.0))      # never pushed into the floor by the held leg
        else:
            _flex(T)
    R.animate = animate
    return R
