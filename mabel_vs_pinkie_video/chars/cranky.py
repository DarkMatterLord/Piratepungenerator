"""Cranky Doodle Donkey - code-drawn puppet rig (pony base with a donkey kit: long ears, big muzzle, thin tufted tail)."""
from rig import *
from chars.ponybase import build_pony, hg, hx, ORIGIN
from chars.ponyparts import (donkey_face, donkey_ears, recolor_jaw, retarget_head, shift_mouths, set_eyes, set_hooves)

COAT = '#b29f79'; LINE = '#74654a'
MUZ = '#f2e8c8'; MUZL = '#b3a47c'; EAR_IN = '#dccba6'
BROW = '#231f20'; TUFT = '#5d5559'; TUFTL = '#3a3438'
HOOF = '#7b797f'; HOOFL = '#4c4a50'
EYE = ('#7a4a10', '#dba93c')      # amber
LEGW = 0.8

HEAD = [(620, 410), (622, 336), (660, 272), (730, 244), (800, 250), (846, 286), (862, 336), (866, 368),
        (896, 372), (926, 392), (940, 428), (934, 470), (914, 504), (874, 526), (826, 532), (780, 522),
        (730, 506), (680, 490), (640, 460)]
MUZZLE = [(848, 374), (896, 364), (934, 390), (948, 430), (940, 476), (916, 512), (874, 534), (822, 540), (782, 522), (772, 480),
          (786, 430), (812, 394)]
# skinny barrel, sagging belly, longer forward-leaning neck
BODY = [(604, 606), (500, 612), (400, 606), (334, 640), (316, 704), (348, 770), (460, 796), (580, 782), (664, 740), (700, 676),
        (722, 606), (732, 540), (722, 486), (656, 478), (636, 540), (622, 584)]
EYE_N = (748, 374, 36, 40, 6); EYE_F = (836, 358, 19, 34, 4)


def build():
    wr = lambda pts, sw=3.5: curve(pts, LINE, sw)
    # thin tail with a ragged dark tuft (body space)
    tuft = [(236, 806), (266, 850), (268, 906), (246, 958), (216, 1004, 'c'), (220, 950), (190, 972, 'c'), (198, 908), (204, 850)]
    tail = tube([(340, 652), (292, 640), (254, 676), (238, 750), (234, 826)], 15, COAT, LINE, 5) + shape(tuft, TUFT, TUFTL, 5) + \
        curve([(238, 850), (236, 900), (226, 940)], TUFTL, 3)
    ribs = wr([(486, 668), (470, 716), (480, 764)]) + wr([(526, 672), (512, 718), (520, 764)]) + wr([(566, 676), (554, 718), (560, 758)])
    face = wr([(744, 282), (776, 274), (808, 284)]) + wr([(760, 300), (784, 296), (806, 302)], 3) + \
        wr([(712, 414), (748, 430), (786, 414)], 4) + wr([(724, 430), (750, 441), (776, 432)], 3) + \
        wr([(822, 394), (838, 401), (853, 392)], 3.5) + wr([(690, 440), (700, 470), (724, 490)], 3)

    def extra(R):
        donkey_face(R, HEAD, COAT, LINE, MUZZLE, MUZ, LINE, face, nostril=(906, 404))
        donkey_ears(R, COAT, LINE, EAR_IN,
                    near=[(662, 300), (640, 232), (628, 150), (640, 84), (664, 46, 'c'), (700, 96), (722, 176), (724, 246), (716, 280)],
                    near_in=[(670, 258), (656, 190), (660, 118), (672, 86), (692, 130), (702, 196), (700, 250)],
                    far=[(800, 266), (806, 192), (830, 114), (866, 60, 'c'), (882, 116), (880, 194), (862, 254), (848, 284)],
                    far_in=[(824, 240), (832, 172), (850, 116), (864, 96), (868, 152), (860, 212), (848, 250)])
        set_eyes(R, EYE_N, EYE_F, EYE, COAT, lid_line='#2a2320', lashes=0, k=0.68, cut=0.5)
        R.default['eyes'] = 'half'
        # heavy black brows are part of his default look
        def brow(var, a, b):
            svg = hg(curve(a, BROW, 15) + curve(b, BROW, 13))
            if 'brow_' + var in R.parts: R.parts['brow_' + var].svg = svg
            else: R.part('brow_' + var, svg, hx(770, 290), 'head', 8.4, grp='brows', var=var, bone='brows')
        brow('grumpy', [(700, 318), (746, 316), (792, 338)], [(816, 336), (838, 320), (862, 318)])
        brow('angry', [(698, 304), (744, 316), (792, 348)], [(816, 346), (838, 322), (862, 312)])
        brow('sad', [(698, 336), (742, 312), (790, 308)], [(816, 308), (840, 310), (862, 326)])
        brow('up', [(700, 306), (746, 290), (792, 302)], [(816, 300), (838, 290), (862, 296)])
        R.default['brows'] = 'grumpy'
        # deep frown as the resting mouth
        R.parts['mouth_sad'].svg = hg(curve([(872, 468), (852, 450), (820, 446), (794, 458), (782, 478)], darker(LINE, 0.7), 5.5) +
                                      curve([(876, 456), (870, 474)], darker(LINE, 0.7), 4))
        recolor_jaw(R, COAT, MUZ)
        shift_mouths(R, 40, 26)
        R.default['mouth'] = 'sad'
        R.mouths.update(closed='sad', rest='sad')
        set_hooves(R, HOOF, HOOFL, LEGW)
        retarget_head(R, s=0.88, dx=18, dy=-44)
        R.emo.update({
            'happy': dict(mouth='open', brows='up', eyes='open'), 'smile': dict(mouth='smile', brows='up'),
            'joy': dict(eyes='happy', mouth='open', brows='up'), 'wow': dict(mouth='o', brows='up', eyes='open'),
            'angry': dict(brows='angry', mouth='ee'), 'sad': dict(brows='sad', mouth='sad'),
            'smug': dict(mouth='smile'), 'uneasy': dict(brows='sad', mouth='wavy', eyes='open'),
            'shout': dict(mouth='wide', brows='angry', eyes='open'), 'gross': dict(brows='sad', mouth='wavy'),
            'soft': dict(brows='sad', mouth='smile', eyes='open'), 'flat': dict(mouth='flat'),
        })
        R.meta['facecrop'] = (ORIGIN[0] + 480, ORIGIN[1] - 20, ORIGIN[0] + 1100, ORIGIN[1] + 650)
        R.meta['bodycrop'] = (ORIGIN[0] - 60, ORIGIN[1] - 110, ORIGIN[0] + 1130, ORIGIN[1] + 1060)

    R = build_pony('cranky', COAT, LINE, eye=EYE, tail=tail, lashes=0, head_pts=HEAD, body_pts=BODY, leg_w=LEGW,
                   body_extra=ribs, extra=extra, brow_col=BROW)
    return R
