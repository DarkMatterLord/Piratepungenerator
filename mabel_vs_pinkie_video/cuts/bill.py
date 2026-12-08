"""Bill Cipher - the supplied picture as a jointed paper puppet.
(The picture is first tidied by tools/prep_bill.py: the supplied cutout had a dashed fringe round its edge.)

His limbs are plain black sticks, so they are not cut out of the picture but made new - black paper strips pinned
together exactly where the picture has its bends - and the picture's own limbs are taken off the triangle.  Only the
pointing hand is the picture's.  Arms lie in front of the triangle (hanging down they would vanish behind it), legs
come out from under its bottom edge, each with a long foot that animate() keeps square to the shin."""
import math
from cut import Cut, ell, hand

BLK = '#100d09'
# joints (picture px).  F = the arm on the side he faces (right of the picture), B = the other; N = right leg, F = left leg
SF, EF, WF = (444, 423), (512, 446), (518, 352)          # shoulder (just outside the outline), elbow, wrist
SB, EB, WB = (143, 444), (30, 483), (86, 536)
HN, KN, AN, TN = (384, 613), (377, 712), (311, 683), (302, 759)      # hip (on the bottom edge), knee, ankle, toe
HF, KF, AF, TF = (250, 626), (244, 727), (194, 700), (179, 774)
RA, RL = 12.0, 12.5                                       # half the thickness of an arm / a leg


def _stick(a, b, r0, r1=None):
    return ('cap', a, b, r0, r0 if r1 is None else r1, BLK, None, None)


def _aim(a, b):
    return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))


def _wrap(a):
    return (a + 180.0) % 360.0 - 180.0


def _foot_marks(K, A, T, r=13.0):
    """where heel and toe touch the ground when the foot is square to the shin - as points fixed to the shin"""
    d = math.hypot(A[0] - K[0], A[1] - K[1]); ux, uy = (A[0] - K[0]) / d, (A[1] - K[1]) / d
    L = math.hypot(T[0] - A[0], T[1] - A[1]); px, py = uy, -ux                 # the shin's direction turned by -90 deg
    return (A[0] + r * ux, A[1] + r * uy), (A[0] + L * px + r * ux, A[1] + L * py + r * uy)


def build():
    R = Cut('bill', ground=(300, 790), faces=1, kind='creature', height=775)

    # ---- the picture's own limbs come off the triangle; its outline is drawn through where they joined it
    R.erase('xArmF', [(415, 385), (474, 480), (560, 490), (665, 400), (665, 250), (480, 250)], cg=4)
    R.erase('xArmB', [(169, 400), (64, 620), (-10, 625), (-10, 410), (100, 395)], cg=4)
    R.erase('xLegs', [(150, 635), (420, 607), (420, 800), (150, 800)], cg=4)
    R.patch([('line', [(410.1, 385), (469.7, 480)], BLK, 7.5), ('line', [(173.3, 400), (68.1, 620)], BLK, 7.5),
             ('line', [(150, 629.7), (420, 601.3)], BLK, 7.5)], 'over')

    # ---- legs: behind the triangle
    for s, H, K, A, T, z in (('N', HN, KN, AN, TN, -3.0), ('F', HF, KF, AF, TF, -4.0)):
        R.drawn('th' + s, H, K, [_stick(H, K, RL)], z=z)
        R.drawn('sh' + s, K, A, [_stick(K, A, RL)], z=z + 0.1, parent='th' + s)
        R.drawn('ft' + s, A, T, [_stick(A, T, RL + 0.5, RL + 1.0)], z=z + 0.2, parent='sh' + s)

    # ---- arms: in front of it
    R.drawn('upB', SB, EB, [_stick(SB, EB, RA)], z=2.0)
    R.drawn('loB', EB, WB, [_stick(EB, WB, RA)], z=2.1, parent='upB')
    R.drawn('handB', WB, (72, 580), [('circ', (80, 570), 24, BLK, None, None), ('circ', (74, 590), 18, BLK, None, None),
                                     _stick((50, 572), (70, 572), 14)], z=2.2, parent='loB', group='handB', variant='open')
    R.drawn('handB_point', WB, (150, 600), hand('point', WB, _aim(EB, WB), 100, BLK, BLK, thumb=-1, lw=1), z=2.2, parent='loB',
            group='handB', variant='point')
    R.drawn('upF', SF, EF, [_stick(SF, EF, RA)], z=3.0)
    R.drawn('loF', EF, WF, [_stick(EF, WF, RA)], z=3.1, parent='upF')
    R.piece('handF', [(498, 356), (560, 362), (605, 366), (645, 340), (645, 300), (565, 275), (520, 278), (496, 305)], pivot=WF,
            z=3.2, under='clear', kb=0, cg=4, parent='loF', tip=(628, 322), group='handF', variant='open', nobrad=True)
    R.drawn('handF_fist', WF, (520, 300), hand('fist', WF, _aim(EF, WF), 95, BLK, BLK, thumb=1, lw=1), z=3.2, parent='loF',
            group='handF', variant='fist')

    # the top hat tips
    R.part('hairHat', [(170, -30), (370, -30), (380, 216), (180, 228)], pivot=(275, 205), feather=8, ramp=((275, 200), (250, 60)),
           tip=(250, 40))
    R.eye([(212, 400), (235, 362), (265, 335), (300, 325), (335, 330), (362, 350), (384, 385), (365, 420), (335, 447), (300, 456),
           (262, 448), (232, 428)], pupil=(335, 385, 12), skin=(200, 460), pr=22, cover=0)
    R.meta['look'] = 14
    R.meta['soft_max'] = dict(hairHat=7)
    R.meta['knee_r'] = RL
    R.anchor('head_top', 250, 20); R.anchor('face', 300, 390); R.anchor('eye', 300, 390); R.anchor('mouth', 300, 470)
    R.anchor('chest', 310, 540); R.anchor('feet', 300, 790); R.anchor('seat', 100, 636)
    R.anchor('handL', 60, 570, on='handB'); R.anchor('handR', 625, 322, on='handF')
    R.anchor('handB', 72, 575, on='handB'); R.anchor('handF', 625, 322, on='handF')
    for s, K, A, T in (('N', KN, AN, TN), ('F', KF, AF, TF)):
        h, t = _foot_marks(K, A, T)
        R.anchor('heel' + s, h[0], h[1], on='sh' + s); R.anchor('toe' + s, t[0], t[1], on='sh' + s)
    R.role('armF', 'upF', 'loF', 'handF'); R.role('armB', 'upB', 'loB', 'handB')
    R.role('legN', 'thN', 'shN'); R.role('legF', 'thF', 'shF')

    # ---- what the pose library does not know about him
    COCK = _wrap(_aim((525, 335), (628, 322)) - _aim(EF, WF))        # the pointing hand is bent this far at the wrist (79 deg)
    LEGS = [(s, _aim(K, A), _wrap(_aim(A, T) - _aim(K, A)), K, A, T)
            for s, K, A, T in (('N', KN, AN, TN), ('F', KF, AF, TF))]
    ANKLE = [(-90.0, -90.0), (145.0, -90.0), (178.0, -8.0), (186.0, -8.0), (209.0, -111.0), (270.0, -111.0)]
    G = R.ground

    def _ankle(s):
        """foot against shin (deg) for a shin pointing s: square to it, but laid back along it when he kneels"""
        for (a0, v0), (a1, v1) in zip(ANKLE, ANKLE[1:]):
            if s <= a1: return v0 + (v1 - v0) * (s - a0) / (a1 - a0)
        return ANKLE[-1][1]

    def _wy(T, rr, on, p, r):
        x, y = R.forward_pt(p[0], p[1], T, on)
        a = math.radians(rr)
        return G[1] + (x - G[0]) * math.sin(a) + (y - G[1]) * math.cos(a) + r

    def animate(T, S, info):
        # the pointing hand straightens as the forearm leaves the pose of the picture
        dev = abs(_wrap(R.piece_rot('loF', T)))
        k = max(0.0, min(1.0, (dev - 8.0) / 30.0)); k = k * k * (3.0 - 2.0 * k)
        v = T.get('handF')
        T['handF'] = [(v[0] if v else 0.0) - COCK * k, 0.0, 0.0, 1.0, 1.0]
        # feet
        root = T.get('root'); rr = root[0] if root else 0.0
        bent = False
        for s, rest_sh, rest_rel, K, A, T_ in LEGS:
            turn = R.piece_rot('sh' + s, T)
            w = max(0.0, min(1.0, (abs(_wrap(R.piece_rot('th' + s, T))) + abs(_wrap(turn))) / 20.0))
            aim = (rest_sh + turn + rr + 90.0) % 360.0 - 90.0
            rel = _ankle(aim)
            T['ft' + s] = [w * _wrap(rel - rest_rel), 0.0, 0.0, 1.0, 1.0]
            bent = bent or (w > 0.5 and abs(rel + 90.0) > 1.0)
        sit = (1.0 - root[5]) / 0.9 if root and len(root) > 5 else 0.0
        if bent and root and sit < 0.05 and info.get('anim') not in ('float', 'run') and info.get('pose') not in ('leap', 'hop', 'happy-hop'):
            # the library put him on the ground as if both feet were square to their shins: put him down on what
            # really touches (knees, ankles, toes)
            low0 = low1 = -1e9
            for s, rest_sh, rest_rel, K, A, T_ in LEGS:
                kn = _wy(T, rr, 'th' + s, K, RL)
                for a in ('heel' + s, 'toe' + s):
                    on, x, y = R.anch[a]
                    low0 = max(low0, _wy(T, rr, on, (x, y), 0.0))
                low0 = max(low0, kn)
                low1 = max(low1, kn, _wy(T, rr, 'sh' + s, A, RL + 0.5), _wy(T, rr, 'ft' + s, T_, RL + 1.0))
            root[2] += low0 - low1
    R.animate = animate
    return R
