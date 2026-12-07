"""Twilight Sparkle (alicorn) - code-drawn puppet rig."""
from rig import *
from chars.ponybase import build_pony, CUTIE
from chars.ponyparts import stripes, set_wings

COAT = '#d4a4e8'; LINE = '#a66ebe'
MANE = '#273873'; MLINE = '#17214f'; PURPLE = '#662d8a'; PINK = '#ed438a'
COLS = [MANE, PINK, PURPLE, MANE]


def build():
    # ---- mane behind the head: straight curtain down the neck with a blunt diagonal cut (head space)
    mb = [(736, 188), (676, 182), (612, 208), (566, 262), (546, 340), (544, 430), (554, 520), (572, 590, 'c'), (708, 640, 'c'),
          (716, 566), (708, 480), (704, 400), (740, 300)]
    gA = [(660, 170), (590, 220), (540, 330), (538, 440), (552, 530), (568, 596)]
    gB = [(760, 200), (740, 300), (712, 400), (712, 480), (720, 566), (712, 646)]
    mane_back = stripes(spline(mb), gA, gB, COLS, MLINE, 5, fr=[0, 0.36, 0.52, 0.70, 1])
    # ---- blunt-cut bangs across the forehead, overhanging the far side of the face
    fl = [(642, 322, 'c'), (634, 268), (656, 214), (712, 178), (784, 168), (850, 184), (902, 226), (928, 282), (934, 338, 'c'),
          (900, 312), (840, 300), (760, 300), (690, 306)]
    fA = [(630, 150), (628, 240), (636, 340)]
    fB = [(960, 150), (950, 250), (944, 350)]
    forelock = stripes(spline(fl), fA, fB, [MANE, PURPLE, PINK, MANE], MLINE, 5, fr=[0, 0.24, 0.32, 0.40, 1]) + \
        curve([(884, 220), (900, 262), (904, 304)], MLINE, 3.5) + curve([(676, 222), (668, 262), (670, 300)], MLINE, 3.5)
    # ---- tail: thick straight fall with a diagonal blunt end (body space)
    tl = [(344, 632), (296, 594), (224, 584), (152, 620), (100, 708), (72, 830), (52, 950, 'c'), (204, 1016, 'c'), (216, 920),
          (238, 824), (272, 746), (312, 704), (348, 686)]
    tA = [(350, 628), (296, 590), (224, 580), (150, 616), (96, 706), (68, 830), (46, 954)]
    tB = [(352, 690), (312, 708), (274, 750), (242, 826), (220, 920), (208, 1020)]
    tail = stripes(spline(tl), tA, tB, COLS, MLINE, 6, fr=[0, 0.36, 0.54, 0.72, 1])
    # ---- cutie mark: pink six-pointed star over a white one, five small white stars around
    cx, cy = CUTIE
    cut = star(cx, cy, 39, '#ffffff', n=6, inner=0.34, rot=-60) + star(cx, cy, 35, PINK, '#c8256e', 2, n=6, inner=0.42)
    for dx, dy in ((-38, -30), (34, -36), (46, 14), (-4, 50), (-46, 22)):
        cut += star(cx + dx, cy + dy, 10, '#ffffff', n=6, inner=0.4)

    def extra(R):
        set_wings(R, COAT, LINE)
        R.parts['horn'].z = 8.2          # the horn pokes out through the bangs

    R = build_pony('twilight', COAT, LINE, eye=('#33185e', '#a06bd0'), mane_back=mane_back, forelock=forelock, tail=tail, cutie=cut,
                   lashes=3, horn=(COAT, LINE), wings=(COAT, LINE), extra=extra)
    return R
