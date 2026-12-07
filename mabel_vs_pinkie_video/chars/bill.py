"""Bill Cipher (Gravity Falls) - code-drawn creature rig, front view. He floats.

Bones: body (root), hat, armL, foreL, armR, foreR, legL, legR, eyes, pupils.
The neutral design IS the rest pose (arms out a bit, forearms hanging); pose angles are relative to it
(raising armL = positive rotation, armR = negative) - use `arms(...)` below to author poses in absolute angles.

Variant groups
  eyes : open (default) | half | blink | happy | angry (red, slanted) | wide
  mode : normal (default) | angry  -> whole body red, eye turns black with a yellow slit (works with every eye variant)
  mouth: Bill has no mouth.  All lip-sync variants exist; smile/sad are empty and the "open" classes are a faint
         whole-body flash (as in the show, he lights up when he speaks).  Set TALK_GLOW = False for fully empty parts.
  brows: none (variants exist but are empty)
"""
import math
from rig import *

TALK_GLOW = True
OL = '#17120f'; SW = 8
YEL = '#f9e24e'; BRICK = '#cfa62c'; RED = '#e22c20'; RBRICK = '#9a1812'; SLIT_Y = '#ffe53b'; EYE_RED = '#ee3a2a'
NOODLE = 20
A = (500, 262); BL = (236, 716); BR = (764, 716)          # triangle corners (side 528)
TRI = 'M%d,%d L%d,%d L%d,%d Z' % (A + BR + BL)
GROUND = (500, 854)
A_UP, A_FO = 58.0, -30.0        # baked rest angles: upper arm away from straight-down / forearm bend relative to it
L_UP, L_FO = 100.0, 96.0


def _dir(a):
    """unit vector of a limb hanging straight down rotated by a degrees (clockwise on screen)"""
    ar = math.radians(a)
    return (-math.sin(ar), math.cos(ar))


def arms(aL=A_UP, fL=A_FO, aR=None, fR=None):
    """pose entries from absolute arm angles: a = upper arm (0 down, 90 straight out, 180 up),
    f = forearm bend relative to the upper arm (+ keeps turning outward/up, - folds in/down)"""
    aR = aL if aR is None else aR; fR = fL if fR is None else fR
    return {'armL': (aL - A_UP,), 'foreL': (fL - A_FO,), 'armR': (-(aR - A_UP),), 'foreR': (-(fR - A_FO),)}


def _line(p0, p1, w=NOODLE): return path('M%.1f,%.1f L%.1f,%.1f' % (p0 + p1), None, OL, w)


def _hand(w, a, side):
    """little black four-finger hand at wrist w, pointing along limb angle a; thumb on `side`"""
    d = _dir(a); n = (d[1], -d[0])
    c = (w[0] + d[0] * 12, w[1] + d[1] * 12)
    s = circ(c[0], c[1], 17.5, OL)
    for da, L in ((-36, 30), (-7, 36), (22, 31)):
        f = _dir(a + da * side)
        p0 = (c[0] + f[0] * 10, c[1] + f[1] * 10)
        s += path(capsule_d(p0, (p0[0] + f[0] * L, p0[1] + f[1] * L), 13, 7), OL)
    f = _dir(a + 80 * side)
    p0 = (c[0] + f[0] * 8, c[1] + f[1] * 8)
    s += path(capsule_d(p0, (p0[0] + f[0] * 25, p0[1] + f[1] * 25), 13, 7), OL)
    return s


def _bricks(col):
    y1, y2 = 580, 650
    s = ''.join(path('M200,%d H800' % y, None, col, 4.5) for y in (y1, y2))
    s += ''.join(path('M%d,%d V%d' % (x, y1, y2), None, col, 4.5) for x in (372, 628))
    s += ''.join(path('M%d,%d V%d' % (x, y2, 720), None, col, 4.5) for x in (320, 440, 560, 680))
    return clipped(TRI, s)


# ---- the eye: a pointed lens.  top/bottom edges are quadratic arcs
EX, EY, EW, EH = 500, 462, 102, 64


def _lens(w=EW, ht=EH, hb=EH, cy=EY):
    return 'M%s,%s Q%s,%s %s,%s Q%s,%s %s,%sZ' % (EX - w, cy, EX, cy - 2 * ht, EX + w, cy, EX, cy + 2 * hb, EX - w, cy)


def _lashes(w=EW, h=EH, cy=EY, top=True, ts=(0.2, 0.4, 0.6, 0.8), gap=11, L=27):
    s = ''
    sg = -1 if top else 1
    for t in ts:
        x = EX - w + 2 * w * t; y = cy + sg * 4 * h * t * (1 - t)
        tx, ty = 2 * w, sg * 4 * h * (1 - 2 * t)          # tangent (left to right)
        m = math.hypot(tx, ty); nx, ny = -sg * ty / m, sg * tx / m     # outward normal
        s += path('M%.1f,%.1f L%.1f,%.1f' % (x + nx * gap, y + ny * gap, x + nx * (gap + L), y + ny * (gap + L)), None, OL, 6.5)
    return s


def build():
    R = Rig('bill', canvas=(1100, 1060), ground=GROUND, height=798, kind='creature', origin=(50, 60))
    ox, oy = 50, 60
    R.meta['facecrop'] = (ox + 190, oy + 40, ox + 810, oy + 760)
    R.meta['bodycrop'] = (ox + 20, oy - 40, ox + 980, oy + 920)
    R.meta['look'] = 24.0
    BP = (500, 565)

    # ---------------- body
    R.part('body', path(TRI, YEL) + _bricks(BRICK) + path(TRI, None, OL, SW), pivot=BP, parent=None, z=3.0)
    R.part('mode_normal', '', BP, 'body', 3.05, grp='mode', var='normal', bone='_static')
    R.part('body_red', path(TRI, RED) + _bricks(RBRICK) + path(TRI, None, OL, SW), BP, 'body', 3.1, grp='mode', var='angry',
           bone='_static')

    # ---------------- "mouth": no mouth - talking makes the whole body flash a little
    def glow(op): return (path(TRI, '#fff8d2', op=op) + path(TRI, None, OL, SW)) if TALK_GLOW else ''
    R.part('mouth_none', '', BP, 'body', 3.2, grp='mouth', var=('smile', 'sad'), bone='_static')
    R.part('mouth_small', glow(0.13), BP, 'body', 3.2, grp='mouth', var='small', bone='_static')
    R.part('mouth_open', glow(0.25), BP, 'body', 3.2, grp='mouth', var=('open', 'o', 'ee'), bone='_static')
    R.part('mouth_wide', glow(0.37), BP, 'body', 3.2, grp='mouth', var='wide', bone='_static')

    # ---------------- bow tie
    bx, by = 500, 634
    bow = poly([(bx, by), (bx - 58, by - 36), (bx - 58, by + 36)], OL, OL, 5) + poly([(bx, by), (bx + 58, by - 36), (bx + 58, by + 36)], OL, OL, 5) \
        + rrect(bx - 11, by - 15, 22, 30, 5, OL)
    R.part('bowtie', bow, (bx, by), 'body', 4.5)

    # ---------------- top hat (floats above the tip)
    hat = rrect(418, 224, 164, 23, 4, OL) + rrect(455, 56, 90, 176, 4, OL)
    R.part('hat', hat, pivot=(500, 246), parent='body', z=4.6)

    # ---------------- legs (thin noodles with little shoes, hanging from the base)
    for s, x, d in (('L', 444, -1), ('R', 556, 1)):
        leg = path(spline([(x, 706), (x + d * 12, 748), (x + d * 14, 772), (x - d * 6, 798), (x - d * 4, 826)], False), None, OL, NOODLE)
        foot = path(capsule_d((x - d * 2, 836), (x + d * 44, 845), 24, 13), OL)
        R.part('leg' + s, leg + foot, pivot=(x, 712), parent='body', z=1.0)

    # ---------------- arms: upper arm tucks behind the body, forearm + hand pass in front
    for s, sx, d in (('L', 329, 1), ('R', 671, -1)):
        sh = (sx, 560)
        u = _dir(A_UP * d); el = (sh[0] + u[0] * L_UP, sh[1] + u[1] * L_UP)
        fa = (A_UP + A_FO) * d
        f = _dir(fa); wr = (el[0] + f[0] * L_FO, el[1] + f[1] * L_FO)
        R.part('arm' + s, _line(sh, el), pivot=sh, parent='body', z=2.0)
        R.part('fore' + s, _line(el, wr) + _hand(wr, fa, -d), pivot=el, parent='arm' + s, z=4.1)
        R.anchor('hand' + s, 'fore' + s, wr[0] + f[0] * 22, wr[1] + f[1] * 22)

    # ---------------- the eye
    EP = (EX, EY)

    def eye(var, white, line):
        """white: svg of the eyeball fill (pupil is clipped to it) or None for closed eyes; line: outline + lashes"""
        if white:
            R.part('eyeW_' + var, white, EP, 'body', 5.0, grp='eyes', var=var, tag='eyeW', bone='eyes')
        R.part('eyeO_' + var, line, EP, 'body', 5.4, grp='eyes', var=var, bone='eyes')

    lens = _lens()
    eye('open', path(lens, '#ffffff'), path(lens, None, OL, 7) + _lashes(top=True) + _lashes(top=False))
    # half: the lid comes down to a straight line (no lid colour is drawn, so it works in both modes)
    hy = 440
    hclip = 'M370,%dH630V560H370Z' % hy
    hx = EW * math.sqrt(max(0.0, 1 - (EY - hy) / float(EH)))
    eye('half', clipped(hclip, path(lens, '#ffffff')),
        clipped(hclip, path(lens, None, OL, 7)) + path('M%.1f,%d H%.1f' % (EX - hx - 6, hy, EX + hx + 6), None, OL, 8)
        + ''.join(path('M%d,%d L%d,%d' % (x, hy - 13, x + dx, hy - 36), None, OL, 6.5) for x, dx in ((452, -10), (484, -3), (516, 3), (548, 10)))
        + _lashes(top=False))
    eye('blink', None, curve([(EX - EW, EY), (EX, EY + 16), (EX + EW, EY)], OL, 8.5) + _lashes(h=8, top=False, L=24))
    eye('happy', None, curve([(EX - 96, EY + 22), (EX - 50, EY - 22), (EX, EY - 36), (EX + 50, EY - 22), (EX + 96, EY + 22)], OL, 9.5)
        + _lashes(w=96, h=58, cy=EY + 22, top=True))
    # angry: red, the top edge slants down into a shallow V
    vclip = 'M370,402 L500,448 L630,402 V560 H370Z'
    eye('angry', clipped(vclip, path(lens, EYE_RED)),
        clipped(vclip, path(lens, None, OL, 7)) + path('M388,402 L500,446 L612,402', None, OL, 11) + _lashes(top=False))
    big = _lens(112, 78, 78)
    eye('wide', path(big, '#ffffff'), path(big, None, OL, 7) + _lashes(112, 78, top=True) + _lashes(112, 78, top=False))

    R.part('pupils', ell(EX + 12, EY, 11, 45, OL), EP, 'body', 5.1, clip='eyeW', bone='pupils')
    R.part('eye_dark', rrect(EX - 130, EY - 100, 260, 200, 0, '#100c0a'), EP, 'body', 5.2, grp='mode', var='angry', clip='eyeW', bone='eyes')
    R.part('pupil_angry', ell(EX + 12, EY, 12.5, 47, SLIT_Y), EP, 'body', 5.3, grp='mode', var='angry', clip='eyeW', bone='pupils')

    # ---------------- brows: none (variants exist so emotion presets never miss)
    R.default['brows'] = 'none'
    R.part('brow_none', '', EP, 'body', 5.5, grp='brows', var=('angry', 'sad', 'up'), bone='_static')

    R.anchor('head_top', 'hat', 500, 56)
    R.anchor('hat', 'hat', 500, 150)
    R.anchor('face', 'body', EX, EY)
    R.anchor('eye', 'body', EX, EY)
    R.anchor('mouth', 'body', 500, 546)
    R.anchor('chest', 'body', bx, by)
    R.anchor('feet', 'body', GROUND[0], GROUND[1])

    R.mouths = dict(closed='smile', small='small', open='open', wide='wide', o='o', ee='ee', rest='smile')
    R.poses = {
        'rest': {},
        'cheer': arms(142, 22),
        'point': dict(arms(48, -112, 92, 4), body=(4,)),
        'hips': arms(48, -112),
        'shrug': dict(arms(72, 62), hat=(0, 0, -8)),
        'menace': dict(arms(126, 84), body=(0, 0, -8, 1.08, 1.08), hat=(0, 0, -8), legL=(10,), legR=(-10,)),
        'puppet': dict(arms(98, -98), body=(0, 0, -4)),
        'pointL': dict(arms(92, 4, 48, -112), body=(-4,)),
        'deal': dict(arms(40, -20, 76, 14), body=(5,)),
    }
    R.emo = {
        'happy': dict(eyes='happy'), 'smile': dict(eyes='open'), 'joy': dict(eyes='happy'),
        'wow': dict(eyes='wide'), 'angry': dict(eyes='angry'), 'sad': dict(eyes='half'), 'smug': dict(eyes='half'),
        'uneasy': dict(eyes='half'), 'shout': dict(eyes='angry'), 'gross': dict(eyes='half'), 'soft': dict(eyes='happy'),
    }

    def animate(P, S, A_):
        t = A_['t']
        padd(P, 'hat', r=3.0 * math.sin(t * 1.3), dy=-5 + 5 * math.sin(t * 2.3))
        padd(P, 'armL', r=4 * math.sin(t * 1.6)); padd(P, 'foreL', r=6 * math.sin(t * 1.6 + 0.9))
        padd(P, 'armR', r=-4 * math.sin(t * 1.6 + 1.3)); padd(P, 'foreR', r=-6 * math.sin(t * 1.6 + 2.2))
        padd(P, 'legL', r=5 * math.sin(t * 1.9 + 0.4)); padd(P, 'legR', r=-5 * math.sin(t * 1.9 + 1.7))
    R.animate = animate
    return R
