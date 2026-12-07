"""Forest gnome (Gravity Falls, Jeff & co.) - code-drawn creature rig, front view glancing right.

Bones: body (root), head, hat, armL, armR, legL, legR, pupils, eyes, mouth, brows.
The neutral design IS the rest pose (arms hang slightly away from the body); pose angles are relative to it:
raising armL = positive rotation, raising armR = negative.
"""
import math
from rig import *

OL = '#2a1915'; SW = 7
SKIN = '#f6cdab'; SKIN_D = '#e0a98a'; HAT = '#c9483b'; HAT_D = '#a93a30'; BEARD = '#bcbcc2'; BEARD_D = '#96969e'
SHIRT = '#4f78a8'; SHIRT_D = '#3d6190'; PANTS = '#4c423f'; BOOT = '#8c5b3b'; BOOT_D = '#6e452b'; NOSE = '#f2a29b'
MOUTH = '#6e2430'; TONGUE = '#ea7b8c'; LIP = '#e0606c'
CX = 340; GROUND = (340, 800)
ARM_A = 32          # baked arm angle (degrees away from straight down)


def _rot(p, c, a):
    ar = math.radians(a)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(ar) - y * math.sin(ar), c[1] + x * math.sin(ar) + y * math.cos(ar))


def cap(p0, p1, w0, w1, fill, sw=SW):
    """outlined capsule (single silhouette)"""
    d = capsule_d(p0, p1, w0, w1)
    return path(d, OL, OL, 2 * sw) + path(d, fill)


def hand(cx, cy, side):
    """open four-finger hand hanging down from the wrist at (cx, cy); thumb towards `side` (+1 = +x)"""
    segs = [capsule_d((cx, cy + 8), (cx, cy + 28), 56, 60)]
    for dx, a, L in ((-20, 20, 30), (0, 0, 36), (20, -20, 30)):
        ar = math.radians(90 + a)
        x0, y0 = cx + dx, cy + 34
        segs.append(capsule_d((x0, y0), (x0 + math.cos(ar) * L, y0 + math.sin(ar) * L), 21, 18))
    tx = cx + side * 24
    segs.append(capsule_d((tx, cy + 12), (tx + side * 27, cy + 28), 21, 18))
    return ''.join(path(d, OL, OL, 12) for d in segs) + ''.join(path(d, SKIN) for d in segs)


def build():
    R = Rig('gnome', canvas=(1000, 1000), ground=GROUND, height=786, kind='creature', origin=(170, 110))
    ox, oy = 170, 110
    R.meta['facecrop'] = (ox + 80, oy + 190, ox + 610, oy + 720)
    R.meta['bodycrop'] = (ox - 130, oy - 70, ox + 810, oy + 850)

    # ---------------- body (blue tunic)
    torso = [(206, 532), (CX, 520), (474, 532), (512, 600), (520, 690, 'c'), (CX, 720), (160, 690, 'c'), (168, 600)]
    td = spline(torso)
    hem = clipped(td, curve([(156, 668), (CX, 696), (524, 668)], SHIRT_D, 5))
    R.part('body', path(td, SHIRT, OL, SW) + hem, pivot=(CX, 700), parent=None, z=3.0)

    # ---------------- legs (trouser stub + boot), behind the body
    for s, x, d in (('L', 258, -1), ('R', 422, 1)):
        stub = cap((x, 690), (x, 752), 96, 92, PANTS)
        boot = [(x - d * 50, 738, 'c'), (x + d * 46, 738, 'c'), (x + d * 62, 750), (x + d * 98, 748), (x + d * 130, 764),
                (x + d * 136, 788), (x + d * 116, 803, 'c'), (x - d * 52, 803, 'c')]
        bs = shape(boot, BOOT, OL, SW, t=0.9) + curve([(x - d * 50, 786), (x + d * 126, 786)], BOOT_D, 5)
        R.part('leg' + s, stub + bs, pivot=(x, 700), parent='body', z=1.0)

    # ---------------- arms (single segment, sleeve + hand)
    for s, x, d in (('L', 200, 1), ('R', 480, -1)):
        sy = 578; sh = (x, sy); a = ARM_A * d
        wr = _rot((x, sy + 100), sh, a)
        tf = 'rotate(%s %s %s)' % (a, sh[0], sh[1])
        cuff = g(cap((x - 33, sy + 110), (x + 33, sy + 110), 14, 14, SHIRT_D, 5), tf=tf)
        hnd = g(hand(x, sy + 108, -d), tf=tf)
        limb(R, 'arm' + s, sh, wr, 78, 74, SHIRT, OL, sh, 'body', 4.0, sw=SW, under=hnd, extra=cuff)
        hp = _rot((x, sy + 156), sh, a)
        R.anchor('hand' + s, 'arm' + s, hp[0], hp[1])

    # ---------------- head
    HP = (CX, 560)
    # the ear follows the head bone but is drawn just behind the skull
    R.part('ear', circ(178, 442, 36, SKIN, OL, SW) + curve([(170, 424), (158, 440), (168, 458)], SKIN_D, 5), pivot=HP,
           parent='body', z=5.8, bone='head')
    R.part('head', ell(CX - 12, 425, 150, 128, SKIN, OL, SW), pivot=HP, parent='body', z=6.0)

    # beard: one big fluffy cloud covering the lower face and chest
    lobes = [(232, 470, 52), (222, 545, 50), (252, 618, 54), (318, 662, 52), (392, 666, 54), (458, 628, 56), (494, 552, 56),
             (482, 478, 52), (350, 540, 124)]
    curls = curve([(250, 560), (262, 592), (290, 604)], BEARD_D, 5) + curve([(420, 640), (452, 632), (468, 604)], BEARD_D, 5) + \
        curve([(318, 628), (340, 642), (364, 632)], BEARD_D, 5)
    R.part('beard', cloud(lobes, BEARD, OL, SW) + curls, pivot=HP, parent='head', z=6.2)

    # hat: tall red cone, leaning a little
    hat = [(292, 12), (316, 40), (392, 180), (464, 318, 'c'), (420, 352), (330, 384), (240, 402), (174, 404, 'c'), (222, 200),
           (268, 40)]
    R.part('hat', shape(hat, HAT, OL, SW, t=0.85),
           pivot=(320, 380), parent='head', z=6.5)

    # ---------------- mouths (in the beard, under the moustache)
    MP = (350, 536)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.4, grp='mouth', var=var, bone='mouth')

    def tooth(x, y, w=40, h=38): return rrect(x - w / 2, y, w, h, 6, '#ffffff', OL, 5)

    grin = spline([(282, 500, 'c'), (350, 506), (424, 492, 'c'), (420, 548), (392, 586), (350, 596), (308, 584), (284, 546)])
    mouth('grin', path(grin, MOUTH) + clipped(grin, ell(352, 600, 52, 30, TONGUE) + tooth(356, 488, 42, 46)) + path(grin, None, OL, SW))
    sm = spline([(306, 512, 'c'), (350, 518), (396, 510, 'c'), (386, 540), (350, 552), (316, 542)])
    mouth('small', path(sm, MOUTH) + clipped(sm, ell(352, 556, 30, 12, TONGUE)) + path(sm, None, OL, 6))
    op = spline([(292, 504, 'c'), (350, 510), (412, 498, 'c'), (404, 546), (350, 572), (300, 548)])
    mouth('open', path(op, MOUTH) + clipped(op, ell(352, 576, 44, 22, TONGUE) + tooth(356, 492, 40, 40)) + path(op, None, OL, SW))
    wd = spline([(278, 498, 'c'), (350, 502), (428, 488, 'c'), (428, 556), (396, 604), (350, 614), (304, 600), (278, 550)])
    mouth('wide', path(wd, MOUTH) + clipped(wd, ell(352, 618, 56, 34, TONGUE) + tooth(356, 484, 44, 46)) + path(wd, None, OL, SW))
    mouth('o', ell(352, 540, 26, 31, MOUTH, OL, SW) + clipped(spline(epts(352, 540, 26, 31)), ell(352, 572, 20, 12, TONGUE)))
    ee = spline([(284, 504, 'c'), (350, 512), (420, 498, 'c'), (408, 540), (350, 556), (296, 544)])
    mouth('ee', path(ee, '#ffffff') + clipped(ee, curve([(288, 528), (350, 538), (414, 524)], '#b9b2b4', 4)
                                                + ''.join(curve([(x, 500), (x, 560)], '#b9b2b4', 4) for x in (318, 352, 386)))
          + path(ee, None, OL, SW))
    mouth('smile', curve([(288, 512), (318, 540), (352, 548), (388, 538), (416, 506)], OL, 8)
          + curve([(280, 504), (292, 518)], OL, 6) + curve([(424, 498), (412, 512)], OL, 6))
    mouth('sad', curve([(300, 552), (352, 526), (406, 548)], OL, 8))
    mouth('wavy', curve([(292, 540), (316, 528), (340, 542), (366, 528), (392, 542), (414, 530)], OL, 8, t=1.2))
    # puckered kissy lips
    kiss = ell(376, 540, 25, 33, LIP, OL, 6) + curve([(356, 540), (378, 535), (400, 540)], OL, 5) + \
        curve([(410, 516), (422, 506)], OL, 4) + curve([(414, 540), (428, 540)], OL, 4) + curve([(410, 564), (422, 574)], OL, 4)
    mouth('kiss', kiss)

    # ---------------- eyes (big round GF eyes sitting over the hat brim)
    eL, eR = (316, 374, 55), (424, 354, 50)
    EP = (370, 364)

    def discs(fill): return ''.join(circ(e[0], e[1], e[2], fill) for e in (eL, eR))
    rings = ''.join(circ(e[0], e[1], e[2], None, OL, SW) for e in (eL, eR))
    R.part('eyeW', discs('#ffffff'), EP, 'head', 6.6, grp='eyes', var=('open', 'half'), tag='eyeW', bone='eyes')
    R.part('pupils', circ(eL[0] + 14, eL[1] - 8, 10.5, '#16110f') + circ(eR[0] + 6, eR[1] - 6, 10.5, '#16110f'), EP, 'head', 6.65,
           grp='eyes', var=('open', 'half'), clip='eyeW', bone='pupils')
    R.part('eyeO', rings, EP, 'head', 6.7, grp='eyes', var='open', bone='eyes')
    lid = clipped('M240,290H490V%dH240Z' % 362, discs(SKIN))
    R.part('eyeH', lid + rings + curve([(eL[0] - 53, 364), (eL[0] + 53, 362)], OL, 6) + curve([(eR[0] - 49, 350), (eR[0] + 49, 348)], OL, 6),
           EP, 'head', 6.7, grp='eyes', var='half', bone='eyes')
    R.part('eyeB', discs(SKIN) + rings + curve([(eL[0] - 50, eL[1] + 14), (eL[0], eL[1] + 30), (eL[0] + 50, eL[1] + 12)], OL, 6)
           + curve([(eR[0] - 46, eR[1] + 14), (eR[0], eR[1] + 28), (eR[0] + 46, eR[1] + 12)], OL, 6), EP, 'head', 6.7,
           grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', discs(SKIN) + rings + curve([(eL[0] - 36, eL[1] + 16), (eL[0], eL[1] - 18), (eL[0] + 36, eL[1] + 16)], OL, 8)
           + curve([(eR[0] - 32, eR[1] + 16), (eR[0], eR[1] - 16), (eR[0] + 32, eR[1] + 16)], OL, 8), EP, 'head', 6.7,
           grp='eyes', var='happy', bone='eyes')

    # ---------------- moustache + big round nose
    mo = cloud([(322, 464, 36), (276, 464, 30), (240, 452, 22), (462, 454, 36), (508, 442, 30), (540, 426, 21), (390, 470, 40)],
               BEARD, OL, SW)
    R.part('moustache', mo, (390, 460), 'head', 7.0)
    R.part('nose', circ(392, 442, 56, NOSE, OL, SW) + curve([(360, 420), (372, 404), (392, 398)], '#f9c4bc', 7), (392, 442), 'head', 7.2)

    # ---------------- bushy brows (always visible, floating on the hat)
    bl = cloud([(270, 286, 21), (298, 272, 24), (328, 276, 20)], BEARD, OL, 5.5)
    br = cloud([(394, 262, 21), (424, 254, 24), (454, 266, 20)], BEARD, OL, 5.5)

    def brow(var, tl, tr):
        R.part('brow_' + var, g(bl, tf=tl) + g(br, tf=tr), (360, 270), 'head', 7.4, grp='brows', var=var, bone='brows')
    brow('normal', 'translate(0 0)', 'translate(0 0)')
    brow('angry', 'translate(8 26) rotate(24 300 278)', 'translate(-8 30) rotate(-26 424 260)')
    brow('sad', 'translate(0 6) rotate(-22 300 278)', 'translate(0 8) rotate(22 424 260)')
    brow('up', 'translate(-2 -22) rotate(-6 300 278)', 'translate(2 -22) rotate(6 424 260)')

    R.anchor('head_top', 'hat', 292, 12)
    R.anchor('face', 'head', 372, 400)
    R.anchor('mouth', 'head', 352, 540)
    R.anchor('chest', 'body', CX, 650)
    R.anchor('feet', 'body', GROUND[0], GROUND[1])

    R.mouths = dict(closed='smile', small='small', open='open', wide='wide', o='o', ee='ee', rest='grin')
    R.poses = {
        'rest': {},
        'cheer': {'armL': (112,), 'armR': (-112,), 'head': (-3,)},
        'point': {'armR': (-66,), 'armL': (4,), 'head': (3,)},
        'kiss': {'body': (9,), 'head': (7, 6, 0), 'armL': (20,), 'armR': (50,), 'legL': (-9,), 'legR': (-9,)},
        'wave': {'armR': (-122,), 'head': (4,)},
        'shrug': {'armL': (44,), 'armR': (-44,), 'head': (0, 0, 8)},
        'sad': {'armL': (-20,), 'armR': (20,), 'head': (6, 0, 12)},
        'pointL': {'armL': (66,), 'armR': (-4,), 'head': (-3,)},
    }
    R.emo = {
        'happy': dict(mouth='grin'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='grin'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smile'),
        'uneasy': dict(brows='sad', mouth='wavy'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
        'kiss': dict(eyes='blink', mouth='kiss', brows='up'),
    }
    return R
