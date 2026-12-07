"""Cheese Sandwich - code-drawn puppet rig (bonus character named in the lyrics)."""
from rig import *
from chars.ponybase import build_pony, CUTIE

COAT = '#f6b24b'; LINE = '#d6892a'; MANE = '#7b4a2a'; MLINE = '#553018'


def build():
    mane_back = cloud([(596, 300, 72), (566, 388, 62), (592, 470, 58), (640, 530, 44)], MANE, MLINE, 5) + \
        curve([(560, 300), (548, 370), (580, 410)], MLINE, 4) + curve([(574, 450), (600, 500), (640, 500)], MLINE, 4)
    forelock = cloud([(690, 212, 58), (762, 188, 58), (832, 216, 50), (648, 262, 46), (876, 262, 34)], MANE, MLINE, 5) + \
        curve([(700, 190), (740, 170), (790, 180), (810, 210), (790, 230)], MLINE, 4) + curve([(640, 250), (660, 230), (690, 240)], MLINE, 4)
    tail = cloud([(288, 676, 54), (236, 752, 64), (252, 846, 56), (300, 890, 36)], MANE, MLINE, 6) + \
        curve([(270, 680), (226, 760), (256, 820), (290, 800)], MLINE, 4)
    cx, cy = CUTIE
    cut = poly([(cx - 26, cy - 14), (cx + 26, cy - 22), (cx + 28, cy + 10), (cx - 24, cy + 18)], '#f3d58a', '#b8863a', 3) + \
        poly([(cx - 30, cy - 2), (cx + 30, cy - 10), (cx + 30, cy - 2), (cx - 30, cy + 6)], '#ffd23f')
    shirt = shape([(640, 548), (716, 548), (722, 620), (700, 700), (640, 720), (600, 660), (616, 586)], '#ffe27a', '#d6a93a', 5)
    return build_pony('cheese', COAT, LINE, eye=('#2f8a3c', '#9be08a'), mane_back=mane_back, forelock=forelock, tail=tail, cutie=cut,
                      lashes=0, body_extra=shirt, mouth_in='#8a2a3c')
