"""Spike the baby dragon (My Little Pony) - code-drawn creature rig, standing upright, 3/4 view facing right.

Bones: body (root), head, armL, foreL, armR, foreR, legL, legR, tail, earL (near fin), earR (far fin),
eyes, pupils, mouth, brows.
The neutral design IS the rest pose (arms hang a little away from the body); pose angles are relative to it
(raising armL = positive rotation, armR = negative) - use `arms(...)` to author poses in absolute angles.
Arms are drawn in front of the (huge) head so raised hands stay visible.
Authored in sketch units and scaled by K into the rig's design space.
"""
import math
from rig import *

K = 0.75
PUR = '#c58fd1'; POL = '#8d5aa8'; PUR_D = '#b27fc2'
BELLY = '#def2b9'; BELLY_L = '#a6d67c'
SPINE = '#57c557'; SPINE_L = '#2e9a39'
FIN = '#b9dc66'; FIN_L = '#e2f193'; FIN_R = '#9cc84d'
IRIS_T = '#2f9d3b'; IRIS_B = '#a9e262'; IRIS_L = '#1f7a2e'; LID = '#1b1522'
MOUTH = '#8c1d4d'; TONGUE = '#f273a2'; ML = '#6d3f8a'
SW = 8
GROUND = (392, 1238)
A_UP, A_FO = 36.0, -22.0            # baked rest angles: upper arm away from straight-down / forearm bend relative to it
L_UP, L_FO = 112.0, 98.0


class _Scaled:
    """authoring proxy: parts are drawn in sketch units and scaled by k into the rig's design space"""

    def __init__(self, R, k): self.R = R; self.k = k

    def part(self, name, svg, pivot=(0, 0), parent=None, z=0.0, **kw):
        return self.R.part(name, g(svg, tf='scale(%s)' % self.k) if svg else '', (pivot[0] * self.k, pivot[1] * self.k), parent, z, **kw)

    def anchor(self, name, part, x, y): self.R.anchor(name, part, x * self.k, y * self.k)


def _dir(a):
    """unit vector of a limb hanging straight down rotated by a degrees (clockwise on screen)"""
    ar = math.radians(a)
    return (-math.sin(ar), math.cos(ar))


def arms(aL=A_UP, fL=A_FO, aR=None, fR=None):
    """pose entries from absolute arm angles: a = upper arm (0 down, 90 straight out, 180 up),
    f = forearm bend relative to the upper arm (+ keeps turning outward/up, - folds in/down)"""
    aR = aL if aR is None else aR; fR = fL if fR is None else fR
    return {'armL': (aL - A_UP,), 'foreL': (fL - A_FO,), 'armR': (-(aR - A_UP),), 'foreR': (-(fR - A_FO),)}


def _poly_d(pts): return 'M' + 'L'.join('%.1f,%.1f' % (x, y) for x, y in pts) + 'Z'


def finger(b, a, L, w):
    """path data of one chunky pointed finger: base b, pointing along limb angle a"""
    d = _dir(a); n = (math.cos(math.radians(a)), math.sin(math.radians(a)))
    P = lambda u, v: (b[0] + d[0] * u + n[0] * v, b[1] + d[1] * u + n[1] * v)
    return spline([P(-8, -w * 0.5), P(L * 0.42, -w * 0.52), P(L * 0.84, -w * 0.26), P(L, 0), P(L * 0.84, w * 0.26), P(L * 0.42, w * 0.52), P(-8, w * 0.5)])


def claw_hand(w, a, side):
    """path-data pieces of a chunky three-fingered hand at wrist w, pointing along limb angle a; thumb on `side` (+1 = +x)"""
    d = _dir(a); n = (math.cos(math.radians(a)), math.sin(math.radians(a)))
    P = lambda u, v: (w[0] + d[0] * u + n[0] * v, w[1] + d[1] * u + n[1] * v)
    ds = [capsule_d(P(-4, 0), P(26, 0), 60, 70)]
    for off, spread, L in ((-23, 28, 40), (0, 0, 50), (23, -28, 40)):
        ds.append(finger(P(40, off), a + spread, L, 31))
    ds.append(finger(P(12, side * 28), a - side * 68, 36, 28))
    return ds


def ribbon(pts, ws):
    """left / right edge points of a tapering band along centre points pts with widths ws"""
    L, Rr = [], []
    n = len(pts)
    for i, (x, y) in enumerate(pts):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        m = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / m, dx / m
        h = ws[i] / 2.0
        L.append((x + nx * h, y + ny * h)); Rr.append((x - nx * h, y - ny * h))
    return L, Rr


def build():
    ox, oy = 190, 110
    R0 = Rig('spike', canvas=(1000, 1120), ground=(GROUND[0] * K, GROUND[1] * K), height=920, kind='creature', origin=(ox, oy))
    R = _Scaled(R0, K)
    R0.meta['facecrop'] = (ox - 20, oy - 10, ox + 540, oy + 600)
    R0.meta['bodycrop'] = (ox - 170, oy - 90, ox + 780, oy + 970)

    # ---------------- body (pear shape, light belly plates); outline layer under the fills so the legs fuse in
    BP = (420, 1040)
    body = [(404, 690), (500, 690), (556, 742), (594, 830), (606, 920), (592, 1004), (548, 1062), (480, 1088), (400, 1086),
            (326, 1066), (272, 1018), (252, 948), (262, 868), (298, 790), (350, 728)]
    bd = spline(body)
    bel = [(456, 680), (530, 684), (590, 750), (630, 850), (640, 940), (616, 1040), (560, 1110), (470, 1112), (442, 1040),
           (432, 950), (432, 860), (440, 770)]
    beld = spline(bel)
    plates = ''.join(curve([(x0, y), ((x0 + x1) / 2.0, y + 14), (x1, y - 2)], BELLY_L, 5) for x0, x1, y in
                     ((444, 584, 776), (436, 602, 846), (434, 608, 916), (438, 602, 986), (458, 572, 1048)))
    edge = curve([(470, 1112), (442, 1040), (432, 950), (432, 860), (440, 770), (456, 690)], BELLY_L, 6)
    R.part('body', clipped(beld, path(bd, BELLY_L, BELLY_L, 2 * SW)) + path(bd, PUR) + clipped(bd, path(beld, BELLY) + plates + edge),
           pivot=BP, parent=None, z=3.0)
    R.part('body_o', path(bd, POL, POL, 2 * SW), pivot=BP, parent='body', z=2.0, bone='_static')

    # ---------------- tail: thick band curling up behind, arrow tip, green spines, light underside
    TP = (300, 1030)
    cen = [(330, 1040), (268, 1034), (212, 1006), (168, 960), (130, 910), (90, 880)]
    wid = [108, 104, 94, 80, 64, 50]
    tl, tr = ribbon(cen, wid)
    band = spline(tl + tr[::-1])
    e = cen[-1]; dv = (e[0] - cen[-2][0], e[1] - cen[-2][1]); m = math.hypot(*dv); dv = (dv[0] / m, dv[1] / m); nv = (-dv[1], dv[0])
    tipP = (e[0] + dv[0] * 84, e[1] + dv[1] * 84)
    arrow = spline([(e[0] + nv[0] * 54 - dv[0] * 12, e[1] + nv[1] * 54 - dv[1] * 12, 'c'), (e[0] + nv[0] * 32 + dv[0] * 44, e[1] + nv[1] * 32 + dv[1] * 44),
                    (tipP[0], tipP[1], 'c'), (e[0] - nv[0] * 32 + dv[0] * 44, e[1] - nv[1] * 32 + dv[1] * 44),
                    (e[0] - nv[0] * 54 - dv[0] * 12, e[1] - nv[1] * 54 - dv[1] * 12, 'c'), (e[0] + dv[0] * 6, e[1] + dv[1] * 6)])
    ul, ur = ribbon(cen, [w * 0.2 for w in wid])
    under = spline(tr + ur[::-1])                      # lower / outer side of the band = light underside
    tsp = ''
    for i, hgt in ((2, 52), (3, 50), (4, 44)):         # green spines along the upper edge
        q = tl[i]; nx, ny = q[0] - cen[i][0], q[1] - cen[i][1]; mm = math.hypot(nx, ny); nx, ny = nx / mm, ny / mm
        tx, ty = -ny, nx
        Q = lambda u, v: (q[0] + tx * u + nx * v, q[1] + ty * u + ny * v)
        tsp += shape([Q(-30, -8), Q(-22, hgt * 0.5), Q(-2, hgt) + ('c',), Q(20, hgt * 0.45), Q(30, -8)], SPINE, SPINE_L, 6)
    tail = tsp + union([band, arrow], PUR, POL, SW) + clipped(band, path(under, BELLY) + curve(ur, BELLY_L, 5)
                                                               + ''.join(curve([tr[i], ur[i]], BELLY_L, 4) for i in (1, 2, 3, 4)))
    R.part('tail', tail, pivot=TP, parent='body', z=0.5)
    R.anchor('tail', 'tail', tipP[0], tipP[1])

    # ---------------- legs: thick columns with big three-toed feet
    # near leg sits in front of the body; its outline is left open at the top so the thigh melts into the hip
    nl = [(252, 960), (330, 930), (404, 980), (402, 1060), (384, 1130), (372, 1180), (366, 1218), (340, 1238), (250, 1240),
          (180, 1236), (140, 1222), (126, 1196), (142, 1170), (190, 1154), (232, 1140), (240, 1090), (240, 1020)]
    toesN = ''.join(curve(t, POL, 5.5) for t in ([(166, 1236), (170, 1210), (190, 1200)], [(214, 1238), (218, 1210), (240, 1200)]))
    R.part('legL', path(spline(nl), PUR) + curve(nl[2:] + [nl[0]], POL, SW) + toesN, pivot=(320, 1000), parent='body', z=3.4)
    # far leg stands behind the belly
    fl = [(450, 1030), (590, 1010), (592, 1090), (584, 1150), (612, 1160), (650, 1180), (664, 1208), (648, 1230), (600, 1240),
          (520, 1240), (462, 1236), (446, 1214), (452, 1170), (456, 1100)]
    toesF = ''.join(curve(t, POL, 5.5) for t in ([(634, 1236), (630, 1210), (612, 1200)], [(590, 1240), (586, 1212), (566, 1202)]))
    R.part('legR', shape(fl, PUR, POL, SW) + toesF, pivot=(520, 1050), parent='body', z=2.5)

    # ---------------- head
    HP = (440, 690)
    head = [(310, 262), (400, 256), (480, 268), (545, 300), (585, 352), (600, 420), (600, 480), (612, 512), (626, 546),
            (616, 578), (592, 600), (572, 640), (540, 672), (498, 692), (440, 700), (380, 696), (320, 688), (262, 668),
            (212, 634), (172, 588), (148, 530), (138, 462), (150, 392), (184, 330), (240, 286)]
    hd = spline(head)
    muzzle = curve([(598, 504), (552, 512), (508, 526), (484, 552), (488, 580)], POL, 6) + curve([(508, 550), (520, 558), (534, 553)], POL, 5) \
        + curve([(584, 540), (594, 546), (604, 542)], POL, 5)
    R.part('head', path(hd, PUR, POL, SW) + muzzle, pivot=HP, parent='body', z=6.0)
    # spines + far fin sit behind the head
    sb = ''.join(shape(p, SPINE, SPINE_L, SW) for p in (
        [(160, 372), (128, 356), (100, 346, 'c'), (88, 392), (100, 444), (150, 440)],
        [(240, 300), (206, 246), (160, 220, 'c'), (126, 272), (124, 336), (176, 362)],
        [(330, 280), (302, 180), (250, 102, 'c'), (208, 172), (198, 256), (236, 310)]))
    R.part('spines', sb, pivot=HP, parent='head', z=5.0)
    finF = [(590, 330), (610, 302, 'c'), (640, 340), (634, 372), (658, 384, 'c'), (652, 422), (630, 446), (642, 472, 'c'),
            (612, 484), (586, 470)]
    R.part('earR', shape(finF, FIN, FIN_L, 6) + curve([(596, 400), (636, 386)], FIN_R, 4), pivot=(594, 410), parent='head', z=5.2)
    front = [(298, 270), (296, 196), (330, 110), (392, 34), (432, 6), (470, 42), (490, 120), (484, 224), (440, 338, 'c'), (378, 300)]
    R.part('spine_front', shape(front, SPINE, SPINE_L, SW), pivot=(400, 300), parent='head', z=6.3)
    finN = [(216, 468), (150, 440), (80, 428), (10, 438, 'c'), (60, 470), (98, 494), (40, 510), (16, 538, 'c'), (70, 550),
            (112, 562), (82, 584), (66, 608, 'c'), (130, 610), (190, 602), (228, 590), (230, 528)]
    R.part('earL', shape(finN, FIN, FIN_L, 7) + curve([(44, 446), (120, 464), (196, 500)], FIN_R, 4)
           + curve([(48, 532), (120, 526), (196, 528)], FIN_R, 4) + curve([(92, 598), (140, 580), (200, 556)], FIN_R, 4),
           pivot=(214, 530), parent='head', z=6.4)

    # ---------------- eyes
    eN, eF = (345, 492, 94, 118, 8), (552, 440, 46, 100, 4)
    EP = (440, 470)

    def e_d(e, grow=0): return spline(epts(e[0], e[1], e[2] + grow, e[3] + grow, e[4], n=16)[:-1])
    gd, gurl = lgrad(IRIS_T, IRIS_B)
    R0.defs += gd
    R.part('eyeW', path(e_d(eN), '#ffffff') + clipped(hd, path(e_d(eF), '#ffffff')), EP, 'head', 6.5, grp='eyes', var=('open', 'half'),
           tag='eyeW', bone='eyes')
    iris = ell(352, 502, 62, 88, gurl, IRIS_L, 4, rot=8) + ell(356, 508, 23, 47, '#0d0f0d', rot=8) + ell(328, 462, 14, 23, '#ffffff', rot=8) \
        + circ(378, 552, 8, '#ffffff')
    iris += ell(548, 450, 33, 74, gurl, IRIS_L, 4, rot=4) + ell(546, 456, 13, 38, '#0d0f0d', rot=4) + ell(538, 420, 8, 15, '#ffffff', rot=4)
    R.part('pupils', iris, EP, 'head', 6.6, grp='eyes', var=('open', 'half'), clip='eyeW', bone='pupils')

    def lidline(e, w): return curve(epts(e[0], e[1], e[2], e[3], e[4], 186, 354, 14), LID, w)
    def ring(e): return path(e_d(e), None, LID, 3)
    far = lambda svg: clipped(hd, svg)            # the far eye is cut off by the edge of the face
    R.part('eyeO', ring(eN) + lidline(eN, 11) + far(ring(eF) + lidline(eF, 9)), EP, 'head', 6.7, grp='eyes', var='open', bone='eyes')

    def half(e, frac):
        y = e[1] - e[3] + 2 * e[3] * frac
        hw = e[2] * math.sqrt(max(0.0, 1 - ((y - e[1]) / e[3]) ** 2))
        c = clipped('M%d,%dH%dV%dH%dZ' % (e[0] - e[2] - 40, e[1] - e[3] - 40, e[0] + e[2] + 40, y, e[0] - e[2] - 40), path(e_d(e), PUR))
        return c + ring(e) + curve([(e[0] - hw - 2, y + 3), (e[0], y - 4), (e[0] + hw + 2, y + 1)], LID, 10)
    R.part('eyeH', half(eN, 0.40) + far(half(eF, 0.40)), EP, 'head', 6.7, grp='eyes', var='half', bone='eyes')

    def closed(e, up):
        y = e[1] + e[3] * 0.12
        if up: return curve([(e[0] - e[2] * 0.86, y + 22), (e[0], y - 40), (e[0] + e[2] * 0.86, y + 22)], LID, 10)
        return curve([(e[0] - e[2] * 0.9, y - 8), (e[0], y + 30), (e[0] + e[2] * 0.9, y - 8)], LID, 10)
    R.part('eyeB', closed(eN, False) + far(closed(eF, False)), EP, 'head', 6.7, grp='eyes', var='blink', bone='eyes')
    R.part('eyeY', closed(eN, True) + far(closed(eF, True)), EP, 'head', 6.7, grp='eyes', var='happy', bone='eyes')

    # ---------------- mouths (under the snout)
    MP = (522, 612)

    def mouth(var, svg): R.part('mouth_' + var, svg, MP, 'head', 6.9, grp='mouth', var=var, bone='mouth')

    def fang(x, y, h=22): return poly([(x - 10, y), (x + 10, y - 1), (x, y + h)], '#ffffff', ML, 3)

    gr = spline([(452, 592, 'c'), (520, 602), (594, 588, 'c'), (586, 624), (558, 654), (516, 664), (478, 650), (458, 622)])
    mouth('grin', path(gr, MOUTH) + clipped(gr, ell(520, 670, 46, 26, TONGUE) + fang(550, 598, 24)) + path(gr, None, ML, 5))
    mouth('smile', curve([(442, 578), (456, 596), (500, 606), (552, 604), (596, 588)], ML, 6.5) + fang(552, 604, 18))
    sm = spline([(476, 598, 'c'), (522, 604), (568, 596, 'c'), (558, 626), (522, 636), (486, 624)])
    mouth('small', path(sm, MOUTH) + clipped(sm, ell(522, 640, 30, 12, TONGUE)) + path(sm, None, ML, 5))
    op = spline([(458, 594, 'c'), (520, 602), (590, 590, 'c'), (580, 622), (554, 646), (516, 652), (482, 640), (464, 618)])
    mouth('open', path(op, MOUTH) + clipped(op, ell(520, 658, 42, 22, TONGUE) + fang(550, 598, 22)) + path(op, None, ML, 5))
    jaw = shape([(446, 600), (452, 660), (486, 702), (528, 716), (568, 700), (592, 656), (598, 600)], PUR) + \
        curve([(452, 664), (486, 704), (528, 718), (568, 702), (592, 660)], POL, SW)
    wd = spline([(452, 590, 'c'), (520, 600), (594, 586, 'c'), (588, 640), (562, 682), (522, 694), (482, 680), (458, 638)])
    mouth('wide', jaw + path(wd, MOUTH) + clipped(wd, ell(522, 700, 48, 30, TONGUE) + fang(550, 596, 26)) + path(wd, None, ML, 5))
    mouth('o', ell(530, 624, 22, 27, MOUTH, ML, 5) + clipped(spline(epts(530, 624, 22, 27)), ell(530, 650, 16, 10, TONGUE)))
    ee = spline([(452, 592, 'c'), (520, 602), (594, 588, 'c'), (582, 622), (520, 638), (464, 622)])
    mouth('ee', path(ee, '#ffffff') + clipped(ee, curve([(456, 612), (520, 622), (590, 608)], '#cfc8d6', 3.5)) + path(ee, None, ML, 5))
    mouth('sad', curve([(458, 620), (500, 602), (552, 600), (592, 612)], ML, 6.5))
    mouth('wavy', curve([(456, 606), (480, 598), (504, 610), (530, 598), (556, 610), (590, 598)], ML, 6.5, t=1.2))
    mouth('flat', curve([(458, 602), (520, 606), (592, 598)], ML, 6.5))

    # ---------------- brows (thin arcs by default)
    def brow(var, n, f, w=7):
        R.part('brow_' + var, curve(n, ML, w) + curve(f, ML, w), (440, 350), 'head', 7.2, grp='brows', var=var, bone='brows')
    brow('normal', [(234, 384), (258, 358), (296, 346)], [(520, 318), (536, 312), (552, 312)], 6)
    brow('angry', [(240, 344), (320, 362), (398, 398)], [(498, 366), (540, 338), (584, 326)], 10)
    brow('sad', [(232, 404), (300, 360), (384, 348)], [(506, 320), (548, 322), (586, 344)], 10)
    brow('up', [(240, 366), (310, 330), (388, 340)], [(506, 308), (544, 298), (580, 312)], 9)

    # ---------------- arms: slim upper arm, thicker forearm, chunky hand
    # near arm in front of everything (its shoulder melts into the body); far arm comes out from behind the belly
    for s, sx, sy, d, z in (('L', 358, 772, 1, 9.0), ('R', 556, 776, -1, 2.2)):
        sh = (sx, sy)
        u = _dir(A_UP * d); el = (sh[0] + u[0] * L_UP, sh[1] + u[1] * L_UP)
        fa = (A_UP + A_FO) * d
        f = _dir(fa); wr = (el[0] + f[0] * L_FO, el[1] + f[1] * L_FO)
        limb(R, 'arm' + s, sh, el, 52, 56, PUR, POL, sh, 'body', z, sw=SW)
        limb(R, 'fore' + s, el, wr, 56, 62, PUR, POL, el, 'arm' + s, z + 0.02, sw=SW, more=claw_hand(wr, fa, -d))
        R.anchor('hand' + s, 'fore' + s, wr[0] + f[0] * 44, wr[1] + f[1] * 44)
    R.part('shoulderL', circ(360, 774, 40, PUR), pivot=(360, 774), parent='body', z=9.01, bone='_static')

    R.anchor('head_top', 'head', 432, 6)
    R.anchor('face', 'head', 440, 480)
    R.anchor('mouth', 'head', 522, 616)
    R.anchor('chest', 'body', 470, 860)
    R.anchor('feet', 'body', GROUND[0], GROUND[1])

    R0.mouths = dict(closed='smile', small='small', open='open', wide='wide', o='o', ee='ee', rest='grin')
    R0.poses = {
        'rest': {},
        'cheer': dict(arms(120, 34), head=(-4,), tail=(14,)),
        'point': dict(arms(56, -98, 94, 2), head=(2,)),
        'shrug': dict(arms(72, 68), head=(0, 0, 8)),
        'sad': dict(arms(12, -6), head=(10, 0, 14), tail=(-16,), earL=(-10,)),
        'hips': arms(56, -98),
        'wave': dict(arms(30, -18, 138, 22), head=(4,)),
        'pointL': dict(arms(94, 2, 56, -98), head=(-3,)),
        'think': dict(arms(34, 150, 56, -98), head=(-5,)),
    }
    R0.emo = {
        'happy': dict(mouth='grin'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='grin'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smile'),
        'uneasy': dict(brows='sad', mouth='wavy'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
        'flat': dict(mouth='flat', eyes='half'),
    }
    return R0
