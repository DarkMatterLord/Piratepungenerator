"""Rarity (unicorn) - code-drawn puppet rig."""
from rig import *
from chars.ponybase import build_pony, CUTIE, EYE_N, EYE_F, hg, hx, eye_half, eye_closed
from chars.ponyparts import ringlet

COAT = '#eef0f5'; LINE = '#b7bacb'
MANE = '#6a4bb0'; MLINE = '#3d2372'; MHI = '#8a63c8'
SHADOW = '#a9def5'; LID = '#1a1420'


def strand(pts, sw=4): return curve(pts, MLINE, sw)


def lid_shape(e, happy=False):
    """eyelid (eyeshadow coloured) covering the eye down to the closed-eye line"""
    cx, cy, rx, ry, rot = e
    top = epts(cx, cy, rx, ry, rot, 180, 360, 14)
    if happy: low = epts(cx, cy + ry * 0.25, rx * 0.95, ry * 0.5, rot, 200, 340, 8)[::-1]
    else: low = epts(cx, cy - ry * 0.05, rx * 0.95, ry * 0.42, rot, 20, 160, 8)
    return poly(top + low, SHADOW)


def shadow_rim(e, up=20):
    """band of eyeshadow visible above the open eye"""
    cx, cy, rx, ry, rot = e
    clip = 'M%d,%dH%dV%dH%dZ' % (cx - rx - 40, cy - ry - 60, cx + rx + 40, cy - ry * 0.15, cx - rx - 40)
    return clipped(clip, ell(cx - rx * 0.04, cy - up, rx * 1.04, ry, SHADOW, rot=rot))


def build():
    # ---- near-side lock: sweeps from behind the ear down the neck and rolls into a big ringlet on the chest (head space)
    mb = [(700, 250), (640, 236), (590, 258), (554, 316), (536, 396), (542, 478), (572, 548), (622, 600), (676, 624),
          (716, 610), (722, 566), (690, 540), (664, 500), (668, 440), (700, 380)]
    mane_back = shape(mb, MANE, MLINE, 5) + \
        strand([(630, 262), (588, 320), (574, 400), (584, 474), (614, 536), (656, 572)]) + \
        strand([(668, 290), (628, 340), (614, 410), (624, 474), (650, 520)]) + \
        curve([(566, 330), (552, 400), (560, 470)], MHI, 6) + \
        ringlet(676, 590, 46, MANE, MLINE, 5, a0=250, turns=1.5)
    # ---- far-side swoop: rises behind the horn, arcs over the far side of the face and curls in beside the cheek.
    #      drawn behind the head; the crown piece (forelock, no outline on its hidden edges) joins it seamlessly on top.
    sw_ = [(664, 320), (650, 240), (670, 170), (720, 118), (790, 90), (866, 92), (934, 124), (982, 184), (1002, 262), (992, 340),
           (962, 396), (926, 420), (894, 400), (880, 350), (860, 300), (760, 300)]
    mane_far = shape(sw_, MANE, MLINE, 5) + \
        strand([(720, 150), (790, 122), (866, 126), (926, 160), (964, 220), (974, 290), (958, 350)]) + \
        strand([(760, 180), (826, 162), (886, 184), (926, 236), (936, 300)]) + \
        curve([(700, 132), (770, 104), (850, 104)], MHI, 6) + \
        ringlet(934, 384, 40, MANE, MLINE, 5, a0=300, turns=1.4)
    crown = [(668, 276), (706, 246), (760, 228), (800, 222), (846, 234), (870, 268), (884, 240), (850, 180), (780, 150), (706, 168),
             (668, 220)]
    forelock = shape(crown, MANE) + curve([(668, 276), (706, 246), (760, 228), (800, 222), (846, 234), (870, 268)], MLINE, 5) + \
        strand([(700, 236), (720, 190), (770, 160)]) + strand([(840, 226), (850, 200), (880, 180)])
    # ---- tail: thick glossy arch ending in a ringlet (body space)
    tl = [(348, 630), (318, 566), (248, 520), (160, 526), (90, 588), (54, 686), (58, 792), (90, 880), (126, 944), (160, 990),
          (214, 968), (226, 908), (218, 858), (196, 806), (188, 742), (206, 690), (250, 666), (304, 676), (350, 696)]
    tail = shape(tl, MANE, MLINE, 6) + \
        strand([(332, 612), (262, 562), (184, 566), (122, 624), (96, 706), (102, 796), (134, 880)], 4.5) + \
        strand([(330, 646), (258, 610), (196, 618), (152, 668), (140, 746), (150, 826), (176, 886)], 4.5) + \
        curve([(286, 536), (204, 534), (130, 574)], MHI, 7) + \
        ringlet(166, 952, 54, MANE, MLINE, 6, a0=280, turns=1.5)
    # ---- cutie mark: three light-blue diamonds
    cx, cy = CUTIE

    def diamond(x, y, w=15, h=25):
        pts = [(x, y - h), (x + w, y), (x, y + h), (x - w, y)]
        return poly(pts, '#7fd3f7', '#2f9fdc', 3) + poly([(x, y - h), (x + w * 0.45, y - h * 0.2), (x, y + h * 0.15), (x - w * 0.45, y - h * 0.2)], '#c9f0ff')
    cut = diamond(cx + 4, cy - 30) + diamond(cx - 24, cy + 16) + diamond(cx + 30, cy + 20)

    def extra(R):
        R.part('mane_far', hg(mane_far), pivot=hx(760, 230), parent='head', z=5.6, bone='forelock')
        R.parts['horn'].z = 8.2          # horn in front of the crown hair
        # eyeshadow: half-closed and closed lids are light blue
        R.parts['eyeH'].svg = hg(eye_half(EYE_N, SHADOW, LID, 3, -1) + eye_half(EYE_F, SHADOW, LID, 3, 1))
        R.parts['eyeB'].svg = hg(lid_shape(EYE_N) + lid_shape(EYE_F) + eye_closed(EYE_N, LID, 3, -1) + eye_closed(EYE_F, LID, 3, 1))
        R.parts['eyeY'].svg = hg(lid_shape(EYE_N, True) + lid_shape(EYE_F, True) + eye_closed(EYE_N, LID, 0, -1, True) +
                                 eye_closed(EYE_F, LID, 0, 1, True))

    R = build_pony('rarity', COAT, LINE, eye=('#1f4f9a', '#7dbdf0'), mane_back=mane_back, forelock=forelock, tail=tail, cutie=cut,
                   lashes=3, horn=(COAT, LINE), head_extra=shadow_rim(EYE_N) + shadow_rim(EYE_F, 16), extra=extra,
                   brow_col='#3d2372')
    return R
