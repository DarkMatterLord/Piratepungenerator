"""Fluttershy (pegasus) - code-drawn puppet rig."""
from rig import *
from chars.ponybase import build_pony, CUTIE, hg, hx
from chars.ponyparts import set_wings

COAT = '#fdf6af'; LINE = '#e6c34f'
MANE = '#f7b6d2'; MLINE = '#e46fa6'
TEAL = '#34b6b0'


def strand(pts, sw=4): return curve(pts, MLINE, sw)


def butterfly(x, y, s=1.0, rot=0.0):
    w = '#f6a5c8'; wl = '#e77fb0'
    art = ell(-11, -8, 11, 9, w, wl, 1.5, rot=28) + ell(11, -8, 11, 9, w, wl, 1.5, rot=-28) + \
        ell(-8, 9, 8, 8, w, wl, 1.5, rot=-24) + ell(8, 9, 8, 8, w, wl, 1.5, rot=24) + \
        ell(0, 1, 2.6, 11, TEAL) + curve([(-1, -9), (-5, -17), (-9, -19)], TEAL, 1.8) + curve([(1, -9), (5, -17), (9, -19)], TEAL, 1.8)
    return g(art, tf='translate(%.1f %.1f) rotate(%.1f) scale(%.2f)' % (x, y, rot, s))


def build():
    # ---- near-side lock: long soft fall from behind the ear over the shoulder, curled tip at knee height (head space)
    mb = [(690, 280), (640, 262), (590, 284), (556, 340), (540, 420), (538, 510), (548, 600), (570, 680), (604, 742), (652, 764),
          (694, 744), (702, 704), (676, 684, 'c'), (668, 716), (644, 712), (634, 676), (648, 620), (664, 560), (662, 490),
          (678, 420), (700, 360)]
    mane_back = shape(mb, MANE, MLINE, 5) + \
        strand([(640, 290), (596, 344), (580, 430), (582, 520), (596, 606), (616, 676), (640, 722)]) + \
        strand([(672, 330), (636, 400), (622, 480), (626, 560), (622, 630)])
    # ---- far-side lock: sweeps over the crown, hangs past the face and curls in towards the chest (behind head and body)
    fr = [(660, 320), (648, 250), (668, 190), (722, 150), (800, 138), (872, 158), (932, 206), (968, 280), (982, 370), (976, 460),
          (954, 548), (918, 628), (868, 688), (808, 712), (760, 692), (748, 652), (770, 622, 'c'), (780, 656), (812, 668),
          (850, 644), (878, 596), (892, 530), (890, 450), (874, 380), (840, 300), (760, 300)]
    mane_far = shape(fr, MANE, MLINE, 5) + \
        strand([(936, 390), (930, 470), (908, 550), (872, 624), (830, 672), (796, 682)]) + \
        strand([(908, 420), (902, 490), (884, 556)])
    # ---- fringe: swoops across the forehead towards the far side (in front of the face, no outline where it joins the lock)
    fringe = [(668, 282), (700, 260), (748, 252), (800, 260), (846, 284), (880, 324), (900, 374), (892, 310), (868, 258),
              (816, 220), (744, 210), (694, 220), (664, 244)]
    forelock = shape(fringe, MANE) + curve([(668, 282), (700, 260), (748, 252), (800, 260), (846, 284), (880, 324), (900, 374)], MLINE, 5) + \
        strand([(690, 214), (750, 186), (820, 190), (880, 228), (922, 290), (936, 360)]) + \
        strand([(700, 244), (760, 226), (822, 240), (868, 282)], 3.5)
    # ---- tail: long soft sweep to the ground with an upward-curled tip (body space)
    tl = [(348, 632), (304, 588), (240, 570), (172, 592), (118, 660), (92, 752), (78, 846), (52, 916), (18, 948), (-10, 942),
          (-40, 894, 'c'), (-46, 956), (-20, 1006), (34, 1024), (104, 1002), (160, 940), (192, 858), (216, 782), (258, 730),
          (350, 692)]
    tail = shape(tl, MANE, MLINE, 6) + \
        strand([(330, 624), (252, 600), (186, 632), (146, 706), (128, 800), (112, 884), (70, 952), (20, 982), (-14, 972)], 4.5) + \
        strand([(326, 660), (250, 652), (200, 700), (176, 780), (158, 860), (122, 930)], 4.5)
    # ---- cutie mark: three pink butterflies
    cx, cy = CUTIE
    cut = butterfly(cx + 6, cy - 26, 1.05, 12) + butterfly(cx - 26, cy + 14, 0.95, -18) + butterfly(cx + 28, cy + 22, 0.95, 20)

    def extra(R):
        R.part('mane_far', hg(mane_far), pivot=hx(760, 230), parent='head', z=2.5, bone='forelock')
        set_wings(R, COAT, LINE)

    R = build_pony('fluttershy', COAT, LINE, eye=('#0b7d80', '#6fe3cf'), mane_back=mane_back, forelock=forelock, tail=tail, cutie=cut,
                   lashes=3, wings=(COAT, LINE), extra=extra, brow_col='#b0903a')
    return R
