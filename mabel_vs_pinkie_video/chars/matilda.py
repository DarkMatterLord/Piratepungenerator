"""Matilda (donkey) - code-drawn puppet rig (pony base with the donkey kit)."""
from rig import *
from chars.ponybase import build_pony, hg, hx, ORIGIN
from chars.ponyparts import donkey_face, donkey_ears, recolor_jaw, retarget_head, shift_mouths, set_eyes, set_hooves

COAT = '#b7a48e'; LINE = '#7b6c5d'
MUZ = '#f4e8cc'; EAR_IN = '#e6d7bb'
MANE = '#dcae52'; MLINE = '#9a7222'
HOOF = '#77757b'; HOOFL = '#4c4a50'
EYE = ('#2a76b4', '#a5dcf5')
LEGW = 0.86

HEAD = [(616, 408), (620, 330), (662, 264), (736, 236), (806, 244), (850, 284), (866, 336), (866, 370),
        (892, 378), (916, 400), (924, 436), (914, 474), (888, 502), (848, 518), (800, 522), (750, 512), (700, 498), (646, 464)]
MUZZLE = [(852, 376), (892, 370), (922, 396), (932, 436), (922, 478), (892, 508), (848, 524), (806, 520), (784, 490), (784, 440),
          (806, 400)]
BODY = [(600, 614), (500, 604), (396, 610), (330, 650), (316, 716), (360, 780), (500, 798), (612, 786), (676, 742), (702, 676),
        (722, 610), (728, 546), (716, 504), (654, 498), (634, 552), (618, 592)]
EYE_N = (722, 374, 44, 60, 8); EYE_F = (834, 350, 21, 45, 4)


def strand(pts, sw=4): return curve(pts, MLINE, sw)


def build():
    # ---- wavy mane down the neck with flicked-out curls (head space)
    mb = [(700, 250), (652, 250), (606, 282), (582, 338), (574, 386), (552, 412), (528, 448, 'c'), (568, 446), (574, 486),
          (560, 520), (538, 556, 'c'), (578, 552), (594, 584), (588, 624, 'c'), (620, 608), (642, 616), (652, 656, 'c'),
          (676, 616), (690, 572), (698, 510), (704, 400)]
    mane_back = shape(mb, MANE, MLINE, 5) + strand([(652, 276), (618, 330), (608, 400), (608, 460), (618, 520), (634, 570)]) + \
        strand([(680, 320), (654, 390), (648, 460), (656, 520)]) + strand([(568, 446), (590, 436), (600, 414)], 3.5) + \
        strand([(578, 552), (598, 542), (608, 522)], 3.5)
    # ---- forelock: soft wave rising between the ears, swept across the forehead and flipping up at the far side
    fl = [(724, 298, 'c'), (712, 252), (722, 202), (760, 162), (822, 146), (880, 164), (922, 200), (952, 212), (976, 196),
          (988, 162, 'c'), (1000, 216), (986, 266), (950, 294), (904, 294), (858, 276), (806, 266), (762, 276)]
    forelock = shape(fl, MANE, MLINE, 5) + strand([(736, 246), (772, 206), (828, 192), (882, 212), (930, 244), (966, 244)]) + \
        strand([(756, 186), (806, 170), (858, 180)], 3.5)
    # ---- thin tail with a curly golden tuft (body space)
    tuft = [(240, 780), (280, 806), (296, 862), (282, 920), (246, 962), (200, 980, 'c'), (220, 938), (170, 944, 'c'), (192, 892),
            (160, 880, 'c'), (192, 846), (204, 808)]
    tail = tube([(340, 652), (294, 644), (260, 676), (244, 738), (240, 800)], 15, COAT, LINE, 5) + shape(tuft, MANE, MLINE, 5) + \
        strand([(250, 820), (256, 872), (240, 924)], 3.5) + strand([(226, 838), (224, 884), (210, 918)], 3.5)

    def extra(R):
        donkey_face(R, HEAD, COAT, LINE, MUZZLE, MUZ, LINE, nostril=(896, 408))
        donkey_ears(R, COAT, LINE, EAR_IN,
                    near=[(664, 298), (642, 238), (632, 170), (644, 110), (666, 78, 'c'), (700, 122), (720, 188), (722, 248), (716, 278)],
                    near_in=[(672, 258), (660, 200), (664, 140), (674, 112), (692, 150), (700, 204), (698, 250)],
                    far=[(800, 262), (806, 200), (826, 136), (858, 90, 'c'), (874, 138), (872, 204), (856, 254), (846, 280)],
                    far_in=[(824, 240), (830, 184), (846, 136), (858, 120), (862, 164), (856, 216), (846, 250)])
        set_eyes(R, EYE_N, EYE_F, EYE, COAT, lashes=3)
        recolor_jaw(R, COAT, MUZ)
        shift_mouths(R, 24, 14)
        set_hooves(R, HOOF, HOOFL, LEGW)
        retarget_head(R, s=0.93, dx=10, dy=-34)
        R.meta['facecrop'] = (ORIGIN[0] + 480, ORIGIN[1] - 20, ORIGIN[0] + 1100, ORIGIN[1] + 650)
        R.meta['bodycrop'] = (ORIGIN[0] - 60, ORIGIN[1] - 110, ORIGIN[0] + 1130, ORIGIN[1] + 1060)

    R = build_pony('matilda', COAT, LINE, eye=EYE, mane_back=mane_back, forelock=forelock, tail=tail, lashes=3, head_pts=HEAD,
                   body_pts=BODY, leg_w=LEGW, extra=extra, brow_col='#5a4a36')
    return R
