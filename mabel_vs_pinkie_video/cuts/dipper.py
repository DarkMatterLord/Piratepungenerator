"""Dipper Pines (holding journal 3) - the supplied picture cut into a fully jointed paper puppet.
He either HOLDS the journal with both hands exactly as in the picture (whenever his arms would otherwise just hang:
standing, walking, sitting, sad ...) or puts it away and acts with both arms: the near arm is the picture's own arm cut
at the elbow and the wrist; the far arm (the picture hides it behind the journal) is made of paper capsules.  The legs:
the leg whose shoe points the way he looks, cut at the knee, and a copy of it; the picture's own second leg (shoe
pointing the other way) only shows in the picture's pose ('art').  The body behind the journal is painted in."""
import math
from cut import Cut, ell, hand

INK = '#0c0a0a'
SKIN, RED, NAVY, GREY, SHORTS = (200, 540), (262, 470), (130, 600), (160, 640), (160, 640)
# joints
SB, EB, WB = (188, 450), (152, 546), (264, 540)          # near arm: shoulder, elbow, wrist
SF, EF, WF = (300, 468), (386, 546), (478, 548)          # far arm (paper): its hand ends where the picture's far hand is
HR, KR = (268, 656), (324, 696)                          # far leg: hip, knee
DX = -70                                                 # the near leg is the far leg, moved this far
STAND = dict(upF=80, loF=76, upB=100, loB=106)           # where the pose library lets idle arms hang


def _dir(a, b): return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))


REST = dict(upF=_dir(SF, EF), loF=_dir(EF, WF), upB=_dir(SB, EB), loB=_dir(EB, WB))


def build():
    R = Cut('dipper', ground=(230, 826), faces=1, kind='human', height=820)
    R.part('head', [(256, 400), (250, 388), (236, 372), (200, 364), (165, 376), (140, 392), (100, 410), (60, 424), (-120, 440),
                    (-120, -120), (660, -120), (660, 330), (430, 346), (400, 364), (332, 388), (300, 402)],
           pivot=(277, 410), feather=13)
    R.part('hairB', [(-60, 300), (60, 296), (122, 304), (128, 400), (60, 440), (-60, 420)], pivot=(112, 316), parent='head',
           feather=12, ramp=((112, 316), (48, 372)), tip=(45, 370))

    # ---- the journal with the far hand on it: only on show while he holds it (see animate)
    R.piece('book', [(298, 408), (286, 474), (260, 500), (258, 576), (262, 590), (245, 641), (323, 657), (376, 663), (455, 673),
                     (475, 662), (534, 640), (540, 500), (534, 395), (500, 384), (420, 379), (398, 388), (382, 393), (332, 393), (312, 401)],
            pivot=(290, 515), z=7, under='clear', kb=0, cg=1, tip=(500, 500))

    # ---- near arm (the picture's): sleeve + upper arm, forearm, the gripping hand
    R.piece('upB', [(190, 521), (118, 572), (96, 545), (120, 480), (160, 425), (196, 422), (222, 446), (220, 492), (200, 521)],
            pivot=SB, seeds=[(175, 462), (150, 525), (185, 440)], z=5, under='clear', kb=0, cg=5, caps=[EB + (34,)], tip=EB,
            shapes=[('circ', EB, 20, SKIN, INK, 5)],
            over=[('poly', [(150, 506), (186, 511), (185, 527), (160, 546), (134, 536)], SKIN, None, None, False)])
    R.piece('loB', [(190, 521), (118, 572), (126, 592), (200, 588), (262, 580), (264, 500), (200, 508)],
            pivot=EB, seeds=[(210, 542), (160, 550), (250, 540)], z=5.1, under='clear', kb=0, cg=5, parent='upB', caps=[EB + (34,)],
            tip=WB, shapes=[('circ', WB, 17, SKIN, INK, 5)])
    R.piece('handB', [(263, 500), (262, 580), (285, 592), (342, 572), (342, 476), (300, 460), (262, 476)],
            pivot=WB, seeds=[(268, 510), (264, 540), (290, 527), (302, 517), (300, 539), (310, 500), (275, 482)], z=8, under='clear', kb=0,
            cg=5, parent='loB', tip=(322, 528), group='handB', variant='open', shapes=[('circ', WB, 16, SKIN, None)])
    R.drawn('handB_point', WB, (345, 535), hand('point', WB, -4, 86, SKIN, INK, thumb=1, lw=5), z=8, parent='loB',
            group='handB', variant='point')
    R.drawn('handB_fist', WB, (315, 538), hand('fist', WB, -4, 104, SKIN, INK, thumb=1, lw=5), z=8, parent='loB',
            group='handB', variant='fist')

    # ---- far arm: coloured paper (red sleeve, bare arm), pinned on behind the body
    R.drawn('upF', SF, EF, [('cap', SF, EF, 23, 20, SKIN, INK, 5), ('cap', SF, (338, 502), 27, 25, RED, INK, 5)], z=-1)
    R.drawn('loF', EF, WF, [('cap', EF, WF, 20, 17, SKIN, INK, 5)], z=-0.9, parent='upF')
    R.drawn('handF', WF, (545, 550), hand('flat', WF, 1, 84, SKIN, INK, thumb=1, lw=5), z=-0.8, parent='loF',
            group='handF', variant='open')
    R.drawn('handF_point', WF, (560, 550), hand('point', WF, 1, 86, SKIN, INK, thumb=1, lw=5), z=-0.8, parent='loF',
            group='handF', variant='point')
    R.drawn('handF_fist', WF, (530, 550), hand('fist', WF, 1, 104, SKIN, INK, thumb=1, lw=5), z=-0.8, parent='loF',
            group='handF', variant='fist')

    # ---- legs, pinned on behind the body.  The picture hides most of the thighs (journal, vest), so the thighs are paper:
    # a leg of the shorts over a bare knee.  The shin with sock and shoe is the picture's (right leg); the near leg is a copy.
    R.drawn('thF', HR, KR, [('cap', HR, KR, 25, 22, SKIN, INK, 5), ('cap', HR, (303, 681), 31, 29, SHORTS, INK, 5)], z=-3)
    R.piece('shF', [(296, 705), (352, 688), (380, 700), (440, 780), (440, 840), (250, 840), (255, 760), (285, 715)],
            pivot=KR, z=-2.9, cg=2, parent='thF', caps=[KR + (22,)], tip=(345, 818))
    R.clone('thN', 'thF', dx=DX, dy=0, z=-2)
    R.clone('shN', 'shF', dx=DX, dy=0, z=-1.9, parent='thN')
    # the picture's own legs, each in one piece: only on show in the picture's pose
    R.piece('legAR', [(236, 648), (246, 641), (323, 656), (340, 653), (352, 688), (380, 700), (440, 780), (440, 840), (250, 840),
                      (255, 760), (285, 715), (275, 702), (254, 698), (238, 668)], pivot=HR, z=-2.5, cg=2, hide=True,
            tip=(345, 818), shapes=[('circ', (270, 662), 18, SHORTS, None)])
    R.piece('legA', [(204, 650), (201, 630), (176, 626), (120, 619), (100, 640), (60, 720), (10, 780), (10, 840), (150, 840),
                     (150, 740), (170, 690), (198, 672)], pivot=(165, 645), z=-1.5, cg=2, hide=True, tip=(80, 818),
            shapes=[('circ', (168, 642), 20, GREY, None)])

    # ---- the body behind the journal and under the near arm
    ARMHOLE = [(160, 420), (200, 416), (223, 444), (222, 490), (252, 496), (248, 574), (130, 577), (109, 560), (107, 522),
               (140, 468)]
    FARVEST = [(292, 410), (318, 398), (336, 397), (348, 440), (354, 510), (351, 580), (339, 630), (300, 630), (300, 540),
               (303, 480), (299, 440)]
    R.patch([('poly', [(256, 402), (296, 402), (300, 442), (258, 446)], SKIN, None, None, False),                       # neck
             ('poly', FARVEST, NAVY, None, None, False),                                                                # far side of the vest
             ('poly', [(246, 438), (304, 438), (304, 614), (228, 614)], RED, None, None, False),                        # shirt
             ('poly', ARMHOLE, NAVY, None, None, False)], 'under')                                                      # near vest
    R.patch([('poly', ARMHOLE, NAVY, None, None, False),
             ('poly', [(257, 462), (300, 462), (300, 612), (232, 612), (245, 585), (255, 515)], RED, None, None, False),
             ('line', [(256, 462), (255, 500), (253, 530), (249, 560), (244, 582), (236, 599), (228, 613)], INK, 6),     # near vest: front edge
             ('line', [(258, 441), (280, 447), (299, 441)], INK, 5),                             # collar
             ('line', [(293, 411), (299, 441), (303, 480), (301, 540), (300, 600), (302, 630)], INK, 6),     # far vest: front edge
             ('line', [(293, 411), (318, 398), (336, 397), (348, 440), (354, 510), (351, 580), (339, 630), (302, 630)], INK, 6, False),
             ('line', [(228, 613), (260, 615), (301, 614)], INK, 5)], 'over')                    # shirt hem

    # ---- face
    R.eye([(240, 214), (258, 209), (276, 205), (290, 204), (303, 206.8), (309.3, 215), (313.5, 227.4), (314.6, 244),
           (312.5, 258.5), (306.3, 268.9), (299, 276.2), (288.6, 281.5), (272, 284.6), (257.4, 281.5), (244.9, 272.2),
           (236.6, 262.7), (231.4, 250.2), (230.4, 235.7), (232.6, 223.3)],
          pupil=(288, 211.5, 8.5), skin=(250, 190), angle=-8, pr=22)
    R.eye([(311, 200), (316, 190), (324, 183), (334, 179), (346, 178), (358, 181), (366, 186), (372, 195), (376, 205),
           (377.5, 217), (376.5, 229), (372, 238), (368, 243), (363, 247), (358, 242), (352, 238.5), (342, 237.5), (334, 239),
           (329, 243), (324, 249), (321, 246), (321, 236), (318, 222), (313, 211), (309.5, 205)],
          pupil=(353, 189, 8), skin=(250, 190), pr=20)
    R.set_mouth((319, 299), 26, 8, angle=-24, art='line', mood='frown', mmin=0.6)
    R.anchor('head_top', 240, 8); R.anchor('face', 292, 262); R.anchor('mouth', 320, 300); R.anchor('eye', 272, 244)
    R.anchor('chest', 215, 500); R.anchor('feet', 230, 826); R.anchor('seat', 232, 668)
    R.anchor('handL', 290, 515, on='handB'); R.anchor('handR', 495, 545, on='handF')
    R.anchor('heelF', 272, 823, on='shF'); R.anchor('toeF', 422, 823, on='shF')
    R.anchor('heelN', 272 + DX, 823, on='shN'); R.anchor('toeN', 422 + DX, 823, on='shN')
    R.role('armB', 'upB', 'loB', 'handB'); R.role('armF', 'upF', 'loF', 'handF')
    R.role('legN', 'thN', 'shN'); R.role('legF', 'thF', 'shF')

    def animate(T, S, info):
        pose = info.get('pose')
        # how far are the arms from just hanging?  If they have nothing to do, he holds the journal as in the picture
        d = max(abs((REST[n] + R.piece_rot(n, T) - STAND[n] + 180.0) % 360.0 - 180.0) for n in STAND)
        vis = T.setdefault('@vis', {})
        if pose == 'art' or d < 50.0:
            for n in ('upF', 'loF', 'upB', 'loB', 'handF', 'handB'): T[n] = [0.0, 0.0, 0.0, 1.0, 1.0]
            T.setdefault('@var', {}).update(handB='open')
            vis['upF'] = 0
        else:
            vis['book'] = 0
        if pose == 'art': vis['legA'] = 1; vis['legAR'] = 1; vis['thN'] = 0; vis['thF'] = 0
    R.animate = animate
    return R
