"""Starlight Glimmer - code-drawn puppet rig (bonus character named in the lyrics)."""
from rig import *
from chars.ponybase import build_pony, CUTIE

COAT = '#f3c6ea'; LINE = '#d58fc8'; MANE = '#6b3fa0'; MLINE = '#4a2876'; TEAL = '#7fe3da'


def build():
    mane_back = cloud([(586, 322, 84), (560, 432, 74), (590, 536, 70), (640, 600, 52)], MANE, MLINE, 5) + \
        curve([(560, 300), (530, 420), (560, 540), (620, 610)], TEAL, 12) + curve([(600, 380), (590, 480), (610, 560)], MLINE, 4)
    forelock = shape([(652, 276), (646, 204), (706, 160), (792, 156), (858, 196), (892, 260), (880, 316, 'c'), (846, 276), (794, 252),
                      (734, 262), (688, 284)], MANE, MLINE, 5) + curve([(700, 190), (780, 190), (850, 240), (872, 296)], TEAL, 12)
    tail = cloud([(288, 676, 58), (236, 760, 72), (250, 866, 62), (300, 920, 40)], MANE, MLINE, 6) + \
        curve([(280, 660), (220, 760), (240, 870), (290, 920)], TEAL, 12)
    cx, cy = CUTIE
    cut = star(cx, cy - 4, 26, '#b48cff', '#7a55c9', 2, n=4, inner=0.4) + curve([(cx - 10, cy + 20), (cx + 6, cy + 34), (cx - 8, cy + 46)], TEAL, 4) + \
        curve([(cx + 14, cy + 18), (cx + 26, cy + 32), (cx + 16, cy + 44)], TEAL, 4)
    return build_pony('starlight', COAT, LINE, eye=('#3d47b8', '#8f9cf5'), mane_back=mane_back, forelock=forelock, tail=tail, cutie=cut,
                      horn=(COAT, LINE), mouth_in='#8a2a5c')
