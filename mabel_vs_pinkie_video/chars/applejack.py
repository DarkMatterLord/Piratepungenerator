"""Applejack (earth pony) - code-drawn puppet rig. No reference picture was supplied for her, so she is drawn from the
same pony base as the rest of Pinkie's friends: orange coat, blonde mane and tail tied off with red bands, green eyes,
freckles, a stetson and three red apples for a cutie mark."""
from rig import *
from chars.ponybase import build_pony, CUTIE, hg, hx

COAT = '#fbba64'; LINE = '#e5893a'
MANE = '#fbf2a4'; MLINE = '#d9bd52'
RED = '#e8383d'; RLINE = '#a81f2c'
HAT = '#c99a58'; HLINE = '#8a6230'; HBAND = '#9c7238'
LEAF = '#62bc4d'


def band(pts): return poly(pts, RED, RLINE, 4, join='round')


def apple(x, y, r=15):
    return curve([(x, y - r + 3), (x + 2, y - r - 7)], '#7a4a22', 3) + ell(x + 8, y - r - 3, 8, 4.5, LEAF, '#3f8f33', 1.5, rot=-28) + \
        ell(x - r * 0.36, y, r * 0.72, r * 0.94, RED) + ell(x + r * 0.36, y, r * 0.72, r * 0.94, RED) + \
        path(spline([(x - r * 1.06, y - 2), (x - r * 0.7, y - r * 0.9), (x, y - r * 0.62), (x + r * 0.7, y - r * 0.9), (x + r * 1.06, y - 2),
                     (x + r * 0.72, y + r * 0.86), (x, y + r * 0.74), (x - r * 0.72, y + r * 0.86)]), RED, RLINE, 2.5) + \
        ell(x - r * 0.42, y - r * 0.3, r * 0.2, r * 0.3, '#ff8f8f', rot=20)


def build():
    # ---- ponytail behind the head: falls down the back of the neck onto the withers, tied near the end (head space).
    #      It is kept behind the shoulder so a raised foreleg never disappears under it.
    mb = [(736, 190), (676, 182), (614, 206), (566, 258), (542, 336), (536, 420), (542, 500), (556, 556), (574, 586), (602, 588),
          (622, 564), (640, 500), (662, 420), (690, 350), (730, 280)]
    tuft = [(562, 594), (546, 640), (558, 692, 'c'), (582, 664), (602, 694, 'c'), (620, 650), (630, 606), (624, 582)]
    mane_back = shape(tuft, MANE, MLINE, 5) + curve([(580, 620), (574, 662)], MLINE, 3.5) + curve([(604, 618), (600, 664)], MLINE, 3.5) + \
        shape(mb, MANE, MLINE, 5) + curve([(640, 228), (592, 300), (576, 420), (584, 540)], MLINE, 4) + \
        curve([(690, 300), (640, 410), (612, 540)], MLINE, 4) + band([(550, 572), (624, 560), (630, 586), (558, 600)])
    # ---- bangs: a blonde swoop across the forehead ending in three points, tucked under the hat brim
    fl = [(650, 306, 'c'), (640, 240), (688, 200), (760, 184), (830, 198), (882, 238), (908, 304, 'c'), (874, 284), (846, 292),
          (840, 336, 'c'), (806, 300), (770, 294), (742, 302), (724, 340, 'c'), (700, 306)]
    forelock = shape(fl, MANE, MLINE, 5) + curve([(700, 224), (690, 270), (700, 300)], MLINE, 3.5) + \
        curve([(790, 208), (800, 262), (806, 296)], MLINE, 3.5) + curve([(856, 232), (866, 264), (870, 282)], MLINE, 3.5)
    # ---- tail: long and straight, tied near the end like the mane (body space)
    tl = [(344, 632), (298, 598), (232, 592), (168, 626), (124, 706), (104, 800), (104, 880), (124, 930), (170, 940), (206, 912),
          (222, 850), (238, 780), (270, 730), (312, 702), (348, 686)]
    ttuft = [(122, 932), (100, 980), (118, 1018, 'c'), (146, 992), (168, 1020, 'c'), (198, 984), (212, 928)]
    tail = shape(ttuft, MANE, MLINE, 6) + curve([(144, 950), (138, 996)], MLINE, 4) + curve([(180, 946), (176, 996)], MLINE, 4) + \
        shape(tl, MANE, MLINE, 6) + curve([(306, 640), (214, 658), (160, 760), (150, 890)], MLINE, 4) + \
        curve([(322, 692), (262, 742), (222, 832), (200, 904)], MLINE, 4) + band([(106, 904), (216, 888), (222, 918), (114, 938)])
    # ---- cutie mark: three red apples
    cx, cy = CUTIE
    cut = apple(cx - 20, cy + 10) + apple(cx + 20, cy + 10) + apple(cx, cy - 22)
    # ---- freckles on both cheeks (head space)
    fk = '#fde7b4'
    freckles = ''.join(circ(x, y, r, fk) for x, y, r in ((686, 452, 5.5), (706, 464, 5.5), (726, 450, 5.5), (848, 420, 4), (862, 410, 4)))

    def extra(R):
        # stetson: brim tipped slightly back, creased crown, darker band (head space, above the bangs)
        brim = ell(742, 208, 196, 46, HAT, HLINE, 5, rot=-7)
        crown = shape([(634, 214, 'c'), (640, 150), (668, 96), (716, 80), (748, 100), (786, 72), (832, 96), (852, 150), (850, 196, 'c'),
                       (800, 216), (740, 224), (680, 222)], HAT, HLINE, 5)
        hb = curve([(636, 196), (680, 206), (740, 208), (800, 200), (850, 180)], HBAND, 10) + \
            curve([(716, 86), (744, 128), (750, 100)], HLINE, 3.5)
        front = clipped('M520,212H980V300H520Z', ell(742, 208, 196, 46, HAT, HLINE, 5, rot=-7))   # near half of the brim
        R.part('hat', hg(brim + crown + hb + front), pivot=hx(742, 210), parent='head', z=8.2)
        R.anchor('hat_top', 'hat', *hx(748, 80))

    R = build_pony('applejack', COAT, LINE, eye=('#2e8b3a', '#93de6c'), mane_back=mane_back, forelock=forelock, tail=tail, cutie=cut,
                   lashes=3, head_extra=freckles, extra=extra)
    return R
