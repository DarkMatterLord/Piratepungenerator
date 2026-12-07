"""Maud Pie - code-drawn puppet rig (bonus character named in the lyrics)."""
from rig import *
from chars.ponybase import build_pony

COAT = '#bfc2cf'; LINE = '#8d90a4'; MANE = '#8d7ab8'; MLINE = '#66568c'; DRESS = '#4f9fb5'; DLINE = '#357a8e'


def build():
    mane_back = shape([(646, 250), (598, 300), (574, 420), (578, 560), (606, 640), (668, 650), (712, 610), (708, 420), (694, 280)], MANE, MLINE, 5) + \
        curve([(622, 330), (606, 460), (620, 600)], MLINE, 4) + curve([(668, 420), (660, 540), (672, 630)], MLINE, 4)
    forelock = shape([(646, 280), (644, 212), (712, 184), (796, 192), (852, 240), (866, 306, 'c'), (832, 292), (792, 304), (752, 290), (706, 304),
                      (664, 312, 'c')], MANE, MLINE, 5) + curve([(720, 200), (716, 280)], MLINE, 4) + curve([(790, 206), (796, 288)], MLINE, 4)
    tail = shape([(336, 640), (284, 656), (252, 760), (246, 900), (296, 940), (344, 906), (352, 760)], MANE, MLINE, 6) + \
        curve([(300, 700), (290, 820), (300, 920)], MLINE, 4)
    dress = shape([(604, 606), (500, 596), (400, 604), (350, 640), (340, 760), (420, 812), (540, 818), (640, 800), (700, 742), (712, 640),
                   (700, 560), (640, 548)], DRESS, DLINE, 6) + curve([(640, 560), (700, 572)], DLINE, 5) + ell(676, 610, 12, 12, '#2b2f3a')
    R = build_pony('maud', COAT, LINE, eye=('#2f8f95', '#7fd6d0'), mane_back=mane_back, forelock=forelock, tail=tail, lashes=1,
                   body_extra=dress, mouth_in='#7a3f6a')
    R.default['eyes'] = 'half'
    R.mouths['rest'] = 'flat'
    for k in R.emo: R.emo[k].setdefault('eyes', 'half')
    return R
