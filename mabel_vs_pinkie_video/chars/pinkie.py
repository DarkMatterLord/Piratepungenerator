"""Pinkie Pie - code-drawn puppet rig."""
from rig import *
from chars.ponybase import build_pony, CUTIE

COAT = '#fbb0d2'; LINE = '#e878ae'; MANE = '#f3378c'; MLINE = '#c1166e'


def curl(pts, sw=5): return curve(pts, MLINE, sw)


def build():
    # big poofy cloud of curls behind the head and down the neck (head space)
    lobes = [(556, 318, 98), (518, 400, 80), (588, 500, 94), (668, 546, 66), (602, 230, 72), (536, 248, 58), (640, 420, 90)]
    mane_back = cloud(lobes, MANE, MLINE, 5) + \
        curl([(500, 296), (478, 350), (500, 404), (548, 410), (566, 376)]) + \
        curl([(520, 470), (522, 530), (570, 566), (624, 552), (640, 512), (612, 492)]) + \
        curl([(636, 580), (680, 596), (716, 572), (712, 534), (684, 526)]) + curl([(548, 214), (590, 196), (636, 204)])
    # forelock: thick swoosh rising from the crown, arcing forward and hooking down in front of the face
    fl = [(700, 262), (662, 206), (672, 148), (728, 114), (790, 122), (830, 140), (884, 132), (944, 176), (980, 248),
          (962, 306, 'c'), (940, 282), (920, 240), (884, 206), (842, 198), (806, 216), (792, 246), (760, 266)]
    forelock = cloud([(646, 196, 58), (712, 150, 54), (624, 262, 50)], MANE, MLINE, 5) + shape(fl, MANE, MLINE, 5) + \
        curl([(700, 180), (740, 150), (800, 152), (834, 180), (826, 214)]) + curl([(850, 160), (900, 170), (940, 210), (950, 250)]) + \
        curl([(612, 220), (640, 200), (672, 210)])
    tl = [(286, 660, 62), (214, 676, 84), (150, 752, 96), (140, 860, 90), (200, 934, 70), (270, 902, 54), (236, 800, 76)]
    tail = cloud(tl, MANE, MLINE, 6) + curl([(250, 650), (186, 690), (160, 770), (200, 820), (246, 800), (244, 764)]) + \
        curl([(104, 820), (116, 890), (180, 936), (236, 912)]) + curl([(300, 712), (288, 780), (298, 846)])
    # cutie mark: three balloons
    bl, yl = '#62cdf5', '#fbf28c'
    cx, cy = CUTIE
    cut = curve([(cx, cy - 8), (cx + 4, cy + 14), (cx - 2, cy + 34)], yl, 2.5) + \
        curve([(cx - 24, cy + 22), (cx - 18, cy + 36), (cx - 24, cy + 48)], bl, 2.5) + \
        curve([(cx + 24, cy + 22), (cx + 18, cy + 36), (cx + 24, cy + 48)], bl, 2.5) + \
        ell(cx, cy - 28, 15, 19, yl) + ell(cx - 26, cy + 4, 14, 18, bl, rot=-14) + ell(cx + 26, cy + 4, 14, 18, bl, rot=14)
    R = build_pony('pinkie', COAT, LINE, eye=('#1877b3', '#9be2fb'), mane_back=mane_back, forelock=forelock, tail=tail, cutie=cut,
                   lashes=3, mouth_in='#a3195c', tongue='#f58a55')
    R.mouths['rest'] = 'open'
    R.anchor('tail', 'tail', 190, 790)
    return R
