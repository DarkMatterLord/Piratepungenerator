"""Shared pony puppet (3/4 view, facing right). Ponies/donkeys pass colours + their own mane, tail, cutie mark art.

BODY SPACE (tail, cutie mark, wings, anything attached to the body): ground y=1020, back y~600, belly y~800,
rump x~316, chest x~704, flank / cutie-mark centre CUTIE=(404,692), tail root (332,650).
HEAD SPACE (mane_back, forelock, ear, horn, face extras): authored around a skull whose outline is HEAD below -
head centre ~(745,375), top of skull (742,228), back of head (612,404), chin (770,514), near eye (716,372),
far eye (836,344), muzzle tip (890,412), ear base ~(630,340).  The base scales/moves head-space art onto the body
(hx()/hg()), so character files simply draw in these coordinates.
"""
import math
from rig import *

CANVAS = (1500, 1500); ORIGIN = (150, 400); GROUND = (520, 1020)
HS = 1.28; HTX = 690 - 690 * HS - 22; HTY = 480 - 480 * HS + 90      # head space -> body space


def hx(x, y): return (x * HS + HTX, y * HS + HTY)
def hg(svg): return g(svg, tf='translate(%.2f %.2f) scale(%.3f)' % (HTX, HTY, HS))
HEAD = [(612, 404), (618, 326), (662, 258), (742, 228), (812, 238), (854, 280), (868, 336), (864, 376), (882, 392), (890, 412),
        (880, 436), (858, 452), (846, 478), (818, 506), (770, 514), (702, 502), (642, 466)]
BODY = [(600, 612), (500, 600), (392, 608), (326, 650), (314, 718), (362, 784), (500, 804), (616, 790), (680, 742), (704, 672),
        (720, 610), (716, 548), (640, 540), (620, 580)]
EYE_N = (716, 372, 50, 72, 8)     # near eye: cx, cy, rx, ry, rot
EYE_F = (836, 344, 23, 52, 4)     # far eye
MOUTH_PIVOT = (830, 456)
CUTIE = (404, 692)


def eye_white(e): return ell(e[0], e[1], e[2], e[3], '#ffffff', rot=e[4])


def eye_iris(e, c_top, c_bot, pupil='#12172b', look=(0.12, 0.08), k=0.82):
    cx, cy, rx, ry, rot = e
    ix, iy = cx + rx * look[0], cy + ry * look[1]
    d, url = lgrad(c_top, c_bot)
    s = d + ell(ix, iy, rx * k, ry * (k + 0.02), url, darker(c_top, 0.7), 3, rot=rot)
    s += ell(ix, iy + ry * 0.04, rx * 0.44, ry * 0.52, pupil, rot=rot)
    s += circ(ix - rx * 0.3, iy - ry * 0.34, rx * 0.26, '#ffffff') + circ(ix + rx * 0.3, iy + ry * 0.42, rx * 0.13, '#ffffff')
    return s


def eye_lid(e, line='#1a1420', lashes=3, outer=-1, lw=9):
    """upper lid line (+ lashes at the outer corner). outer=-1: lashes on the left, +1: on the right"""
    cx, cy, rx, ry, rot = e
    s = ell(cx, cy, rx, ry, None, line, 3, rot=rot)
    s += curve(epts(cx, cy, rx, ry, rot, 186, 354, 14), line, lw)
    for i in range(lashes):
        a = (214 + i * 22) if outer < 0 else (326 - i * 22)
        p0 = epts(cx, cy, rx, ry, rot, a, a, 1)[0]
        ar = math.radians(a + rot + (-14 if outer < 0 else 14))
        L = rx * 0.30 + 9
        p1 = (p0[0] + math.cos(ar) * L, p0[1] + math.sin(ar) * L)
        pm = ((p0[0] + p1[0]) / 2 + outer * 2, (p0[1] + p1[1]) / 2 + 5)
        s += curve([p0, pm, p1], line, 6)
    return s


def eye_closed(e, line='#1a1420', lashes=3, outer=-1, happy=False):
    cx, cy, rx, ry, rot = e
    if happy: pts = epts(cx, cy + ry * 0.25, rx * 0.95, ry * 0.5, rot, 200, 340, 8)
    else: pts = epts(cx, cy - ry * 0.05, rx * 0.95, ry * 0.42, rot, 20, 160, 8)
    s = curve(pts, line, 8)
    if not happy:
        for i in range(lashes):
            a = (150 - i * 20) if outer < 0 else (30 + i * 20)
            p0 = epts(cx, cy - ry * 0.05, rx * 0.95, ry * 0.42, rot, a, a, 1)[0]
            ar = math.radians(a + (20 if outer < 0 else -20))
            s += curve([p0, (p0[0] + math.cos(ar) * (rx * 0.3 + 8), p0[1] + math.sin(ar) * (rx * 0.3 + 8))], line, 6)
    return s


def eye_half(e, coat, line='#1a1420', lashes=3, outer=-1, cut=0.42):
    """sclera with a coat-coloured upper lid covering the top `cut` fraction"""
    cx, cy, rx, ry, rot = e
    ylid = cy - ry + 2 * ry * cut
    lid = clipped('M%d,%dH%dV%dH%dZ' % (cx - rx - 30, cy - ry - 30, cx + rx + 30, ylid, cx - rx - 30), ell(cx, cy, rx, ry, coat, rot=rot))
    hw = rx * math.sqrt(max(0.0, 1 - ((ylid - cy) / ry) ** 2))
    s = lid + ell(cx, cy, rx, ry, None, line, 3, rot=rot) + curve([(cx - hw - 2, ylid + 2), (cx, ylid - 3), (cx + hw + 2, ylid + 2)], line, 9)
    for i in range(lashes):
        x0 = cx + outer * (hw - i * 9); y0 = ylid + 1
        s += curve([(x0, y0), (x0 + outer * (16 + i * 2), y0 - 10 + i * 6)], line, 6)
    return s


def build_pony(name, coat, line, eye=('#1d79b0', '#8fdcf9'), mane_back='', forelock='', tail='', cutie='',
               lashes=3, horn=None, wings=None, ear=1.0, muzzle=None, mouth_in='#a31a5c', tongue='#f58a55',
               head_pts=None, body_pts=None, extra=None, brow_col=None, leg_w=1.0, lid_line='#1a1420', ear_in=None,
               head_extra='', body_extra='', pupil='#12172b'):
    """coat/line: body fill + outline colours.
    mane_back / forelock: svg strings in HEAD SPACE.  tail / cutie / body_extra: svg strings in BODY SPACE.
    horn: (fill, line) or None.  wings: (fill, line) or None.  muzzle: lighter muzzle colour (donkeys).
    head_extra: svg drawn on the head just above the coat (freckles, blush, stubble...), HEAD SPACE.
    extra(R): callback to add / tweak parts after the base is built."""
    R = Rig(name, canvas=CANVAS, ground=GROUND, height=930, kind='pony', origin=ORIGIN)
    R.meta['facecrop'] = (ORIGIN[0] + 500, ORIGIN[1] + 60, ORIGIN[0] + 1080, ORIGIN[1] + 690)
    R.meta['bodycrop'] = (ORIGIN[0] - 60, ORIGIN[1] + 40, ORIGIN[0] + 1130, ORIGIN[1] + 1060)
    SW = 6; HW = 5
    head_pts = head_pts or HEAD; body_pts = body_pts or BODY
    brow_col = brow_col or darker(line, 0.55)

    # ---------------- body, tail, legs
    R.part('body', shape(body_pts, coat, line, SW) + body_extra, pivot=(400, 730), parent=None, z=3.0)
    R.part('tail', tail, pivot=(332, 650), parent='body', z=0.5)

    def leg(tag, sx, sy, front, near):
        z = 4.0 if near else 1.0
        w = leg_w
        if front:
            p0 = (628 + sx, 742 + sy); p1 = (632 + sx, 880 + sy); p2 = (634 + sx, 982 + sy); w0 = 94
        else:
            p0 = (398 + sx, 730 + sy); p1 = (364 + sx, 884 + sy); p2 = (378 + sx, 982 + sy); w0 = 130
        limb(R, 'leg' + tag, p0, p1, w0 * w, 78 * w, coat, line, p0, 'body', z, zo=(2.9 if near else 1.0), sw=SW)
        hd = 'M%d,%dL%d,%dL%d,%dL%d,%dZ' % (p2[0] - 40 * w, 960 + sy, p2[0] + 40 * w, 960 + sy, p2[0] + 47 * w, 1020 + sy,
                                              p2[0] - 45 * w, 1020 + sy)
        limb(R, 'shin' + tag, p1, p2, 76 * w, 80 * w, coat, line, p1, 'leg' + tag, z + 0.02, sw=SW, more=[hd],
             zo=(4.02 if near else 1.02))
        R.anchor('hoof' + tag, 'shin' + tag, p2[0], 1012 + sy)

    if wings:
        wf, wl = wings
        far = [(470, 616), (430, 536), (400, 446), (420, 356), (470, 416), (520, 486), (560, 576)]
        R.part('wingF', shape(far, wf, wl, SW), (500, 606), 'body', 0.8, grp='wing', var='open', bone='wing')
    leg('FR', 56, -6, True, False); leg('BR', 56, -6, False, False)
    leg('FL', 0, 0, True, True); leg('BL', 0, 0, False, True)
    R.part('cutie', cutie, pivot=CUTIE, parent='body', z=4.3)
    if wings:
        wf, wl = wings
        fold = [(596, 622), (540, 600), (470, 610), (410, 640), (372, 684), (420, 688), (400, 720), (452, 716), (440, 750),
                (500, 736), (560, 700), (604, 660)]
        R.part('wing_fold', shape(fold, wf, wl, SW) + curve([(560, 638), (500, 660), (452, 716)], wl, 4)
               + curve([(576, 660), (530, 692), (500, 736)], wl, 4), (584, 630), 'body', 4.5, grp='wing', var='fold', bone='wing')
        opn = [(590, 630), (560, 520), (520, 420), (470, 340), (440, 270), (500, 310), (480, 240), (550, 300), (540, 230),
               (600, 310), (640, 420), (650, 540), (630, 620)]
        R.part('wing_open', shape(opn, wf, wl, SW) + curve([(500, 310), (560, 440), (590, 560)], wl, 4)
               + curve([(550, 300), (600, 440), (615, 560)], wl, 4), (600, 620), 'body', 4.5, grp='wing', var='open', bone='wing')

    # ---------------- head (everything below is authored in head space and mapped with hg()/hx())
    R.part('head', '', pivot=hx(690, 500), parent='body', z=6.0)      # filled in below (needs to exist for parenting)
    R.part('mane_back', hg(mane_back), pivot=hx(660, 330), parent='head', z=5.0)
    ear_pts = [(600, 372), (580, 318), (566, 258, 'c'), (616, 268), (660, 318), (664, 372)]
    inner = [(606, 352), (592, 306), (584, 280)]
    if ear != 1.0:
        ear_pts = [(664 + (q[0] - 664) * (1 + (ear - 1) * 0.35), 372 + (q[1] - 372) * ear) + tuple(q[2:]) for q in ear_pts]
        inner = [(664 + (x - 664) * (1 + (ear - 1) * 0.35), 372 + (y - 372) * ear) for x, y in inner]
    hd = spline(head_pts)
    mz = clipped(hd, ell(858, 452, 78, 74, muzzle)) if muzzle else ''
    R.parts['head'].svg = hg(path(hd, coat) + mz + head_extra + path(hd, None, line, HW) + curve([(872, 404), (878, 410)], line, 4))
    R.part('ear', hg(shape(ear_pts, coat, line, HW) + curve(inner, ear_in or line, 4)), pivot=hx(630, 360), parent='head', z=6.2)

    cN, cF = EYE_N, EYE_F
    ep = hx(760, 360)
    R.part('eyeW', hg(eye_white(cN) + eye_white(cF)), ep, 'head', 6.5, grp='eyes', var=('open', 'half'), tag='eyeW', bone='eyes')
    R.part('iris', hg(eye_iris(cN, eye[0], eye[1], pupil) + eye_iris(cF, eye[0], eye[1], pupil, look=(0.1, 0.08), k=0.86)), ep, 'head', 6.6,
           grp='eyes', var=('open', 'half'), clip='eyeW', bone='iris')
    R.part('eyeO', hg(eye_lid(cN, lid_line, lashes, -1) + eye_lid(cF, lid_line, lashes, 1, lw=8)), ep, 'head', 6.7, grp='eyes',
           var='open', bone='eyes')
    R.part('eyeH', hg(eye_half(cN, coat, lid_line, lashes, -1) + eye_half(cF, coat, lid_line, lashes, 1)), ep, 'head', 6.7,
           grp='eyes', var='half', bone='eyes')
    R.part('eyeB', hg(eye_closed(cN, lid_line, lashes, -1) + eye_closed(cF, lid_line, lashes, 1)), ep, 'head', 6.7, grp='eyes',
           var='blink', bone='eyes')
    R.part('eyeY', hg(eye_closed(cN, lid_line, 0, -1, True) + eye_closed(cF, lid_line, 0, 1, True)), ep, 'head', 6.7,
           grp='eyes', var='happy', bone='eyes')

    # ---------------- mouths (under the muzzle, right side of the face)
    def mouth(var, svg): R.part('mouth_' + var, hg(svg), hx(*MOUTH_PIVOT), 'head', 6.9, grp='mouth', var=var, bone='mouth')
    ml = darker(line, 0.8)
    mouth('smile', curve([(866, 446), (846, 462), (818, 464), (796, 452), (788, 438)], ml, 5))
    jaw = shape([(776, 470), (800, 520), (846, 534), (878, 500), (876, 450), (780, 440)], coat) + \
        curve([(790, 510), (816, 530), (850, 532), (874, 506)], line, HW)
    op = [(778, 434, 'c'), (826, 450), (868, 440, 'c'), (864, 478), (842, 508), (808, 504), (786, 470)]
    od = spline(op)
    mouth('open', path(od, mouth_in) + clipped(od, ell(834, 506, 28, 22, tongue)) + path(od, None, ml, 4))
    wd = [(776, 432, 'c'), (826, 444), (870, 436, 'c'), (868, 486), (844, 522), (806, 514), (784, 476)]
    wdd = spline(wd)
    mouth('wide', jaw + path(wdd, mouth_in) + clipped(wdd, ell(830, 522, 30, 24, tongue)) + path(wdd, None, ml, 4))
    sm = [(800, 446, 'c'), (830, 454), (860, 446, 'c'), (852, 474), (830, 484), (808, 472)]
    smd = spline(sm)
    mouth('small', path(smd, mouth_in) + clipped(smd, ell(832, 486, 18, 10, tongue)) + path(smd, None, ml, 4))
    mouth('o', ell(842, 468, 15, 19, mouth_in, ml, 4))
    ee = [(786, 438, 'c'), (828, 452), (868, 440, 'c'), (860, 468), (826, 480), (794, 464)]
    mouth('ee', shape(ee, '#ffffff', ml, 4) + curve([(792, 452), (828, 466), (864, 454)], '#d9d9e6', 3))
    mouth('sad', curve([(864, 456), (840, 452), (814, 458), (798, 470)], ml, 5))
    mouth('wavy', curve([(866, 452), (850, 460), (834, 452), (818, 462), (802, 454)], ml, 5, t=1.2))
    mouth('flat', curve([(866, 452), (834, 458), (804, 456)], ml, 5))

    # ---------------- brows
    R.default['brows'] = 'none'

    def brow(var, svg): R.part('brow_' + var, hg(svg), hx(770, 290), 'head', 8.4, grp='brows', var=var, bone='brows')
    brow('angry', curve([(672, 286), (718, 296), (758, 318)], brow_col, 7) + curve([(812, 300), (832, 282), (856, 276)], brow_col, 7))
    brow('sad', curve([(668, 312), (712, 290), (754, 284)], brow_col, 7) + curve([(816, 280), (838, 280), (858, 292)], brow_col, 7))
    brow('up', curve([(672, 290), (714, 272), (756, 282)], brow_col, 7) + curve([(816, 272), (836, 264), (856, 272)], brow_col, 7))

    if horn:
        hf, hl = horn
        hp = [(776, 238, 'c'), (824, 232, 'c'), (846, 96, 'c')]
        R.part('horn', hg(shape(hp, hf, hl, HW, t=0.3) + curve([(790, 200), (826, 190)], hl, 4) + curve([(804, 164), (834, 152)], hl, 4)
               + curve([(818, 130), (840, 120)], hl, 4)), hx(800, 236), 'head', 7.4)
        R.anchor('horn_tip', 'horn', *hx(846, 96))
    R.part('forelock', hg(forelock), pivot=hx(760, 230), parent='head', z=8.0)

    R.anchor('head_top', 'head', *hx(745, 150))
    R.anchor('face', 'head', *hx(760, 380))
    R.anchor('mouth', 'head', *hx(834, 468))
    R.anchor('eye', 'head', *hx(716, 372))
    R.anchor('cutie', 'body', *CUTIE)
    R.anchor('back', 'body', 500, 600)
    R.anchor('chest', 'body', 670, 690)
    R.anchor('feet', 'body', 520, 1020)

    R.mouths = dict(closed='smile', small='small', open='open', wide='wide', o='o', ee='ee', rest='smile')
    R.poses = {
        'rest': {},
        # rearing up on the hind legs, front legs prancing
        'rear': {'body': (-34,), 'legBL': (30,), 'legBR': (44,), 'shinBR': (-16,), 'head': (26,), 'legFL': (-50,), 'shinFL': (96,),
                 'legFR': (-24,), 'shinFR': (84,), 'tail': (26,)},
        # sitting on her haunches: rump on the ground, hind legs folded forward (their outline is lifted above the body
        # by '_z', otherwise the folded leg would melt into the belly), forelegs planted in front
        'sit': {'body': (-54, 0, 212), 'legBL': (-26,), 'shinBL': (-16,), 'legBR': (-34,), 'shinBR': (-12,), 'head': (46,),
                'legFL': (24,), 'legFR': (20,), 'tail': (88,), '_z': {'legBL_o': 3.9, 'shinBL_o': 3.92}},
        'point': {'legFL': (-84,), 'shinFL': (6,), 'head': (-2,)},
        'wave': {'legFL': (-102,), 'shinFL': (-12,), 'head': (-4,)},
        'trot': {'legFL': (-40,), 'shinFL': (62,), 'legBR': (-22,), 'shinBR': (36,), 'legFR': (16,), 'legBL': (14,)},
        'leap': {'body': (-14,), 'legFL': (-74,), 'shinFL': (34,), 'legFR': (-54,), 'shinFR': (22,), 'legBL': (60,), 'shinBL': (-20,),
                 'legBR': (46,), 'shinBR': (-14,), 'head': (10,), 'tail': (-20,)},
        'sad': {'head': (14, 0, 8), 'tail': (-12,), 'ear': (-18,)},
        'proud': {'head': (-8,), 'body': (-3,), 'legFL': (-34,), 'shinFL': (70,)},
        'cower': {'body': (4, 0, 30), 'head': (16, 0, 10), 'legFL': (-14,), 'shinFL': (34,), 'legFR': (-16,), 'shinFR': (34,),
                  'legBL': (-20,), 'shinBL': (38,), 'legBR': (-20,), 'shinBR': (38,), 'ear': (-24,), 'tail': (-22,)},
        'cheer': {'body': (-32,), 'legBL': (28,), 'legBR': (34,), 'head': (22,), 'legFL': (-96,), 'shinFL': (-14,),
                  'legFR': (-112,), 'shinFR': (-8,), 'tail': (22,)},
        'hug': {'body': (-26,), 'legBL': (24,), 'legBR': (30,), 'head': (18,), 'legFL': (-72,), 'shinFL': (44,),
                'legFR': (-98,), 'shinFR': (44,)},
    }
    R.emo = {
        'happy': dict(mouth='open'), 'smile': dict(mouth='smile'), 'joy': dict(eyes='happy', mouth='open'),
        'wow': dict(mouth='o', brows='up'), 'angry': dict(brows='angry', mouth='ee'),
        'sad': dict(brows='sad', mouth='sad', eyes='half'), 'smug': dict(eyes='half', mouth='smile'),
        'uneasy': dict(brows='sad', mouth='wavy'), 'shout': dict(mouth='wide', brows='angry'),
        'gross': dict(brows='sad', mouth='wavy', eyes='half'), 'soft': dict(brows='sad', mouth='smile'),
        'flat': dict(mouth='flat', eyes='half'),
    }
    if extra: extra(R)
    return R
