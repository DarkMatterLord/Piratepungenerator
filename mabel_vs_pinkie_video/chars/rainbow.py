"""Rainbow Dash (pegasus) - code-drawn puppet rig."""
from rig import *
from chars.ponybase import build_pony, CUTIE
from chars.ponyparts import stripes, ribbons, set_wings

COAT = '#9edbf9'; LINE = '#6aaede'
RED = '#ee4144'; ORANGE = '#f37033'; YELLOW = '#fdf6af'; GREEN = '#62bc4d'; BLUE = '#1e98d3'; PURPLE = '#672f89'
MLINE = '#1c84c6'


def build():
    # ---- back of the mane: choppy spikes down the neck, green / blue / purple (head space)
    mb = [(726, 196), (672, 186), (618, 206), (578, 256), (556, 330), (548, 410), (540, 480), (510, 572, 'c'),
          (566, 524), (590, 506, 'c'), (592, 574), (574, 646, 'c'), (630, 594), (654, 562, 'c'), (670, 622), (680, 682, 'c'),
          (708, 600), (716, 520), (708, 440), (720, 340), (744, 260)]
    mane_back = ribbons(spline(mb), [[(700, 180), (634, 236), (598, 320), (586, 410), (586, 470), (590, 506, 'c'), (556, 720)],
                                     [(740, 216), (694, 280), (658, 360), (648, 450), (650, 520), (654, 562, 'c'), (640, 740)]],
                        [(800, 200), (780, 400), (790, 760)], [GREEN, BLUE, PURPLE], MLINE, 5)
    # ---- spiky bangs swept forward over the forehead: red on top, orange, yellow underneath; two choppy tufts on the crown
    fl = [(648, 300, 'c'), (636, 262), (640, 214), (610, 158, 'c'), (668, 184), (692, 174, 'c'), (692, 138), (676, 92, 'c'),
          (732, 136), (792, 134), (862, 150), (928, 182), (982, 236), (1026, 306, 'c'),
          (974, 268), (936, 256, 'c'), (962, 300), (980, 358, 'c'), (936, 310), (900, 294, 'c'), (916, 334), (922, 386, 'c'),
          (886, 322), (830, 290), (764, 280), (700, 288)]
    forelock = ribbons(spline(fl), [[(600, 256), (660, 224), (730, 192), (800, 182), (872, 200), (936, 256, 'c'), (1020, 348)],
                                    [(600, 292), (670, 258), (740, 238), (800, 236), (858, 258), (900, 294, 'c'), (958, 398)]],
                       [(590, 340), (760, 330), (880, 370), (940, 440), (1040, 440)], [RED, ORANGE, YELLOW], MLINE, 5)
    # ---- tail: six rainbow bands, ragged spiky end (body space)
    tl = [(346, 632), (300, 584), (232, 562), (160, 584), (100, 650), (64, 750), (48, 860), (18, 994, 'c'),
          (76, 932), (92, 908, 'c'), (98, 972), (88, 1034, 'c'), (138, 962), (152, 930, 'c'), (162, 982), (170, 1028, 'c'),
          (200, 950), (206, 902, 'c'), (224, 942), (242, 972, 'c'), (242, 880), (254, 800), (286, 736), (324, 702), (350, 688)]
    tA = [(352, 624), (300, 578), (232, 556), (158, 578), (94, 648), (58, 750), (40, 860), (10, 1004)]
    tB = [(354, 694), (324, 708), (290, 742), (260, 802), (248, 880), (248, 980)]
    tail = stripes(spline(tl), tA, tB, [PURPLE, BLUE, GREEN, YELLOW, ORANGE, RED], MLINE, 6)
    # ---- cutie mark: white cloud with a red / yellow / blue lightning bolt
    cx, cy = CUTIE
    bolt = lambda dx, col: poly([(cx + 4 + dx, cy - 4), (cx - 8 + dx, cy + 22), (cx + 3 + dx, cy + 20), (cx - 14 + dx, cy + 50)],
                                None, col, 6.5, closed=False, join='miter', cap='butt')
    cut = bolt(7, RED) + bolt(-7, '#1e98d3') + bolt(0, '#fbe45a') + \
        cloud([(cx - 16, cy - 16, 13), (cx + 1, cy - 24, 16), (cx + 19, cy - 16, 13), (cx + 2, cy - 10, 22, 11)], '#ffffff', '#58a6de', 2.5)

    def extra(R):
        set_wings(R, COAT, LINE)

    R = build_pony('rainbow', COAT, LINE, eye=('#6e0843', '#e3509f'), mane_back=mane_back, forelock=forelock, tail=tail, cutie=cut,
                   lashes=3, wings=(COAT, LINE), extra=extra)
    return R
