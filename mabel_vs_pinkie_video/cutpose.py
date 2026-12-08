"""Full-body acting for the jointed paper puppets.

A pose is written the way an animator thinks about it - "upper arm points forward and a little up, forearm straight up,
thighs forward, shins down, lean back a bit" - as screen directions, in degrees, for a character that faces RIGHT:
    0 = forward, 90 = straight down, -90 = straight up, 180 = backward.
Every puppet turns those directions into turns of its own paper limbs (whatever position they have in its picture), so
one pose library serves every puppet.  The body is then set down on the ground: whichever foot, knee or seat is lowest
carries it, so a knee-bend really lowers the figure and a walk really bobs.

Humans:  aF / aB = (upper arm, forearm) of the arm on the side the character faces / the arm behind;
         lN / lF = (thigh, shin) of the leg nearer to us / further away;  lean (+ forward);  head (+ chin down);
         hF / hB = hand shape ('open' | 'point' | 'fist').
Ponies:  pitch = slope of the body (0 level, negative = front end up);  head (+ nose down);  tail (+ up);
         FN / FF / BN / BF = (upper, lower) of the Front / Back leg that is Near / Far;  long = 1: legs at standing length.
Flags:   sit=1 (the seat may carry the figure), air=1 (not set down on the ground at all), vis / var / z: see cut.py.
"""
import math
from engine import clamp, smooth, lerp
import anim as AN


def wrap(a): return (a + 180.0) % 360.0 - 180.0


# ------------------------------------------------------------------------------------------------ pose library
HUMAN = {
    'stand': dict(aF=(80, 76), aB=(100, 106), lN=(90, 90), lF=(90, 90), lean=0, head=0, hF='open', hB='open'),
    'open': dict(aF=(-47, -64), aB=(199, 214)),                                  # ta-da (the pose of Mabel's picture)
    'art': dict(aF=None, aB=None, lN=None, lF=None),                             # exactly as the picture shows the character
    'cheer': dict(aF=(-62, -80), aB=(214, 250), lean=-4, head=-6),
    'cheer2': dict(aF=(-74, -92), aB=(222, 264), hF='fist', hB='fist', lean=-3, head=-8),
    'point': dict(aF=(-8, -3), hF='point', aB=(120, 60), hB='fist', lean=6, lN=(84, 92), lF=(100, 96)),
    'pointup': dict(aF=(-56, -68), hF='point', aB=(116, 66), hB='fist', lean=-3, head=-6),
    'pointdown': dict(aF=(34, 42), hF='point', aB=(116, 66), hB='fist', lean=8, head=8),
    'pointback': dict(aB=(186, 178), hB='point', aF=(64, 120), hF='fist', lean=-4),
    'fingerguns': dict(aF=(-12, -6), hF='point', aB=(18, 6), hB='point', lean=4),
    'hips': dict(aF=(58, 128), aB=(128, 54), hF='fist', hB='fist', lean=-2),
    'proud': dict(aF=(58, 128), aB=(128, 54), hF='fist', hB='fist', lean=-7, head=-9),
    'hug': dict(aF=(-20, -6), aB=(24, -4), lean=7),
    'think': dict(aB=(64, -52), hB='fist', aF=(74, 150), head=5, lean=-2),
    'shrug': dict(aF=(46, -20), aB=(134, 198), head=-4, lean=-2),
    'wave': dict(aF=(-48, -96), aB=(104, 100)),
    'punch': dict(aF=(-3, 0), hF='fist', aB=(150, 72), hB='fist', lean=12, lN=(70, 100), lF=(114, 102)),
    'grab': dict(aF=(6, -8), aB=(28, 8), lean=11, lN=(76, 98), lF=(108, 100)),
    'hold': dict(aF=(50, -30), aB=(68, -22)),
    'sad': dict(aF=(92, 97), aB=(98, 104), lean=10, head=14, lN=(84, 96), lF=(88, 98)),
    'cower': dict(aF=(-38, -128), aB=(206, 300), lean=-10, head=11, lN=(68, 114), lF=(72, 118)),
    'ow': dict(aF=(-100, -42), aB=(212, 160), lean=-12, head=-8, lN=(62, 96), lF=(118, 102)),
    'leap': dict(aF=(-70, -82), aB=(214, 246), lN=(28, 126), lF=(142, 168), lean=6, air=1),
    'sit': dict(lN=(2, 10), lF=(-6, 4), aF=(72, 34), aB=(112, 96), lean=-9, sit=1),
    'kneel': dict(lN=(66, 176), lF=(78, 182), aF=(60, 30), aB=(104, 100), lean=3),
    'crouch': dict(lN=(24, 150), lF=(34, 156), lean=14, aF=(58, 22), aB=(112, 62), head=-6),
    'plead': dict(aF=(40, -52), aB=(54, -46), hF='fist', hB='fist', head=-5, lean=5, lN=(82, 98), lF=(86, 100)),
    'facepalm': dict(aB=(46, -80), aF=(78, 80), head=11, lean=3),
    'cross': dict(aF=(74, 166), aB=(78, 6), hF='fist', hB='fist', lean=-3),
    'flex': dict(aF=(-24, -100), aB=(196, 282), hF='fist', hB='fist', lean=-2, head=-4),
    'dab': dict(aF=(-26, -152), aB=(214, 222), head=14, lean=-6),
    'disco': dict(aF=(-58, -62), hF='point', aB=(122, 126), lean=-5, lN=(82, 90), lF=(106, 100)),
    'run': dict(lean=14, aF=(38, -44), aB=(142, 62), hF='fist', hB='fist', lN=(40, 112), lF=(136, 172), air=1),
    'kick': dict(lN=(14, 8), lean=-13, aF=(58, 20), aB=(202, 190)),
    'bow': dict(lean=34, head=10, aF=(118, 160), aB=(150, 120)),
    'fists': dict(aF=(70, 48), hF='fist', aB=(114, 130), hB='fist', lean=6, head=5),
    'shout': dict(aF=(44, -14), hF='fist', aB=(152, 130), hB='fist', lean=11, head=-2, lN=(80, 96), lF=(104, 98)),
    'shock': dict(aF=(-18, -72), aB=(200, 252), lean=-10, head=-6, lN=(86, 90), lF=(98, 94)),
    'nervous': dict(aF=(44, -42), aB=(58, -40), hF='fist', hB='fist', lean=-3, head=4, lN=(86, 94), lF=(92, 96)),
    'smugp': dict(aF=(58, 128), hF='fist', aB=(100, 104), lean=-5, head=-5),
    'recoil': dict(lean=-13, head=-4, aF=(-12, -62), aB=(162, 122), lN=(96, 86), lF=(110, 92)),
    'skip': dict(aF=(-47, -64), aB=(199, 214), vis={'kick': 1, 'thN': 0}),      # the picture's own pose, kicked-up leg and all
}
HUMAN_ALIAS = {'rest': 'stand', 'radical': 'cheer2', 'puppet': 'ow', 'present': 'open', 'hop': 'leap', 'happy-hop': 'leap',
               'sniff': 'think', 'rear': 'cheer', 'up1': 'cheer', 'grabbing': 'grab'}
# rap gestures: the arms snap to one of these every two beats
HUMAN_GEST = [
    dict(aF=(-10, -4), hF='point', aB=(118, 62), hB='fist'),
    dict(aF=(30, -52), aB=(110, 100)),
    dict(aF=(-42, -82), aB=(128, 58), hB='fist'),
    dict(aF=(22, -22), aB=(42, -30)),
    dict(aF=(58, 128), hF='fist', aB=(204, 252)),
    dict(aF=(-58, -66), hF='point', aB=(118, 70)),
    dict(aF=(14, 58), aB=(34, 70)),
    dict(aF=(68, -62), hF='fist', aB=(104, 102)),
    dict(aF=(-30, -8), aB=(210, 188)),
    dict(aF=(40, -40), hF='fist', aB=(60, -34), hB='fist'),
]

PONY = {
    'stand': dict(pitch=0, long=1, head=0, tail=0, FN=(86, 90), FF=(92, 90), BN=(116, 70), BF=(120, 73)),
    'rear': dict(pitch=None, long=0, FN=None, FF=None, BN=None, BF=None),          # (None = as in the picture)
    'art': dict(pitch=None, long=0, FN=None, FF=None, BN=None, BF=None),
    'open': dict(pitch=None, long=0, FN=None, FF=None, BN=None, BF=None),
    'cheer': dict(pitch=-40, long=0, head=-10, FN=(-18, -72), FF=(-44, -92), BN=(102, 76), BF=(114, 96), tail=10),
    'point': dict(pitch=-5, FF=(6, 2), FN=(88, 90), head=-3),
    'pointup': dict(pitch=-16, FF=(-42, -50), FN=(84, 92), head=-10),
    'fingerguns': dict(pitch=-26, long=0.4, FN=(4, -4), FF=(-16, -22), BN=(100, 80), BF=(112, 92)),
    'hug': dict(pitch=-32, long=0.3, FN=(12, -8), FF=(-14, -26), BN=(102, 78), BF=(114, 94)),
    'sit': dict(pitch=-44, sit=1, FN=(96, 88), FF=(88, 86), BN=(36, 8), BF=(28, 2), head=0, tail=-6),
    'hips': dict(pitch=-48, sit=1, FN=(94, 90), FF=(88, 88), BN=(36, 8), BF=(28, 2), head=-7),
    'proud': dict(pitch=-50, sit=1, FN=(94, 92), FF=(88, 90), BN=(36, 8), BF=(28, 2), head=-12, tail=8),
    'think': dict(pitch=-3, FN=(28, -72), head=7),
    'shrug': dict(pitch=-46, sit=1, FN=(40, -14), FF=(18, -34), BN=(36, 8), BF=(28, 2), head=-4),
    'wave': dict(pitch=-44, sit=1, FN=(96, 88), FF=(-36, -84), BN=(36, 8), BF=(28, 2)),
    'punch': dict(pitch=-7, FF=(0, -2), FN=(80, 96), BN=(110, 84), BF=(116, 88), head=4),
    'grab': dict(pitch=-9, FF=(8, 0), FN=(22, 8), BN=(110, 84), BF=(116, 88), head=3),
    'sad': dict(pitch=3, head=24, tail=-14, FN=(88, 92), FF=(94, 92)),
    'cower': dict(pitch=5, head=16, tail=-16, FN=(36, 142), FF=(46, 150), BN=(150, 40), BF=(156, 46)),
    'ow': dict(pitch=-36, long=0.2, head=-15, FN=(-60, -18), FF=(-8, 62), BN=(96, 74), BF=(120, 100)),
    'leap': dict(pitch=-13, long=0.8, head=-5, FN=(-14, -4), FF=(-28, -18), BN=(166, 150), BF=(176, 166), tail=12, air=1),
    'plead': dict(pitch=-46, sit=1, FN=(-8, -82), FF=(-20, -88), BN=(36, 8), BF=(28, 2), head=-6),
    'bow': dict(pitch=15, head=12, FN=(22, 16), FF=(12, 6), BN=(96, 86), BF=(102, 88), tail=16),
    'kick': dict(pitch=10, head=8, FN=(84, 90), FF=(90, 90), BN=(150, 164), BF=(160, 172), tail=14),
    'fists': dict(pitch=3, head=10, FF=(58, 124), tail=6),
    'shout': dict(pitch=4, head=4, FN=(78, 92), FF=(84, 92), BN=(108, 86), BF=(114, 88), tail=10),
    'shock': dict(pitch=-30, long=0.3, head=-12, FN=(-10, -62), FF=(-30, -82), BN=(100, 78), BF=(114, 96), tail=14),
    'nervous': dict(pitch=-2, head=9, FN=(48, 122), tail=-10),
    'smugp': dict(pitch=-48, sit=1, FN=(94, 90), FF=(88, 88), BN=(36, 8), BF=(28, 2), head=-8),
    'recoil': dict(pitch=-15, head=-10, FN=(70, 80), FF=(64, 76), BN=(104, 84), BF=(110, 86), tail=-8),
    'crouch': dict(pitch=8, head=6, FN=(40, 138), FF=(50, 146), BN=(148, 44), BF=(154, 50), tail=12),
    'run': dict(pitch=-6, long=0.9, FN=(-10, 20), FF=(-22, 8), BN=(160, 140), BF=(168, 152), tail=14, air=1),
    'flex': dict(pitch=-42, long=0, head=-8, FN=(-30, -110), FF=(-50, -120), BN=(102, 78), BF=(114, 96)),
    'facepalm': dict(pitch=-44, sit=1, FN=(-6, -96), FF=(88, 86), BN=(36, 8), BF=(28, 2), head=12),
}
PONY_ALIAS = {'rest': 'stand', 'radical': 'cheer', 'puppet': 'ow', 'present': 'open', 'hop': 'leap', 'happy-hop': 'leap',
              'sniff': 'think', 'cheer2': 'cheer', 'hold': 'hug', 'pointdown': 'point', 'cross': 'smugp', 'kneel': 'bow',
              'dab': 'flex', 'disco': 'pointup', 'skip': 'open', 'pointback': 'kick', 'up1': 'cheer'}
PONY_GEST = [
    dict(pitch=-5, FF=(4, 0), head=-3),                                              # point at the other one
    dict(pitch=None, long=0, FN=None, FF=None, BN=None, BF=None),                    # up on the hind legs
    dict(pitch=-2, FN=(40, 126), head=5),                                            # stomp
    dict(pitch=-30, long=0.3, FN=(8, -20), FF=(-24, -50), BN=(102, 78), BF=(114, 94), head=-6),
    dict(pitch=-44, sit=1, FN=(96, 88), FF=(-30, -80), BN=(36, 8), BF=(28, 2)),
    dict(pitch=-12, FF=(-40, -46), FN=(84, 92), head=-9),
    dict(pitch=2, head=8, FN=(70, 100), FF=(100, 84), tail=10),
    dict(pitch=-38, long=0, FN=(-22, -80), FF=(-46, -96), BN=(102, 76), BF=(114, 96), head=-8),
]
# when a shot gives an emotion but no pose, the body acts it: it drifts through these attitudes, a new one every few
# seconds (a listener never just stands there)
EMO_POSE = {
    None: ['stand', 'hips', 'stand', 'think'],
    'joy': ['stand', 'hips', 'open', 'stand'], 'happy': ['stand', 'hips', 'open'], 'smile': ['stand', 'hips'], 'soft': ['stand', 'hold'],
    'grin': ['hips', 'stand', 'fingerguns'], 'laugh': ['open', 'hips', 'flex'], 'cool': ['hips', 'cross', 'smugp'],
    'smug': ['smugp', 'cross', 'hips'], 'smirk': ['smugp', 'cross'], 'proud': ['proud', 'hips'], 'wink': ['fingerguns', 'hips'],
    'cheeky': ['fingerguns', 'hips'], 'excited': ['cheer', 'plead', 'cheer2'], 'starstruck': ['plead', 'cheer'], 'love': ['plead', 'hold'],
    'shy': ['nervous', 'hold'], 'angry': ['fists', 'cross', 'hips'], 'annoyed': ['cross', 'hips'], 'determined': ['fists', 'flex'],
    'shout': ['shout', 'fists'], 'furious': ['shout', 'fists'], 'pout': ['cross'], 'flat': ['cross', 'stand'], 'bored': ['cross', 'stand'],
    'suspicious': ['cross', 'think'], 'thinking': ['think', 'cross'], 'confused': ['shrug', 'think'],
    'sad': ['sad'], 'gloom': ['sad'], 'cry': ['sad', 'facepalm'], 'bawl': ['sad'], 'sleepy': ['sad'], 'plead': ['plead'],
    'uneasy': ['nervous', 'recoil'], 'nervous': ['nervous', 'recoil'], 'embarrassed': ['nervous', 'facepalm'],
    'wow': ['shock', 'recoil'], 'shocked': ['shock', 'recoil'], 'scared': ['cower', 'recoil'], 'gross': ['recoil', 'cross'],
    'disgust': ['recoil', 'cross'], 'hurt': ['ow'], 'ko': ['ow'], 'dizzy': ['ow'],
    'scream': ['cheer2', 'shock', 'plead'], 'yell': ['fists', 'shout', 'flex'], 'awe': ['plead', 'shock'], 'giggle': ['hold', 'hips'],
}
# a bounce with nothing else to do pumps through these
BOUNCE_H = [None, 'cheer', None, 'hips', 'flex', None, 'open', 'fingerguns']
BOUNCE_P = [None, None, 'rear', None, 'cheer', None]
NUM = ('lean', 'head', 'pitch', 'long', 'tail', 'sit', 'air', 'dy', 'dx', 'hFr', 'hBr')
LIMBS_H = ('aF', 'aB', 'lN', 'lF'); LIMBS_P = ('FN', 'FF', 'BN', 'BF')
ROLE = {'aF': 'armF', 'aB': 'armB', 'lN': 'legN', 'lF': 'legF', 'FN': 'legFN', 'FF': 'legFF', 'BN': 'legBN', 'BF': 'legBF'}


# ------------------------------------------------------------------------------------------------ skeleton
class Skel:
    def __init__(s, R):
        s.R = R; s.f = float(R.faces); s.pony = any(k in R.roles for k in ('legFN', 'legFF', 'legBN', 'legBF'))
        s.lib = PONY if s.pony else HUMAN; s.alias = PONY_ALIAS if s.pony else HUMAN_ALIAS
        s.limbs = [k for k in (LIMBS_P if s.pony else LIMBS_H) if ROLE[k] in R.roles]
        s.rest = {}                                           # piece -> direction it has in the picture (deg)
        for k in s.limbs:
            ch = R.roles[ROLE[k]]
            for i, n in enumerate(ch):
                p = R.parts[n]
                if i + 1 < len(ch) and i < 2: p.tip = tuple(R.parts[ch[i + 1]].pivot)     # a segment ends at the next joint
                s.rest[n] = math.degrees(math.atan2(p.tip[1] - p.pivot[1], p.tip[0] - p.pivot[0]))
        s.axis = float(R.meta.get('axis', 0.0))               # slope of a pony's body in its picture
        cs = R.meta.get('contacts')
        if cs is None:
            cs = [a for a in R.anch if a.startswith(('heel', 'toe', 'hoofFN', 'hoofFF', 'hoofBN', 'hoofBF'))]
        s.contacts = cs
        s.knees = []
        for k in s.limbs:
            ch = R.roles[ROLE[k]]
            if len(ch) > 1 and k in ('lN', 'lF'): s.knees.append(ch[1])
        s.centre = R.meta.get('centre'); s.centre_k = R.meta.get('centre_k', 0.7 if s.pony else 1.0)
        if s.centre is None and not s.pony:
            hp = [R.parts[R.roles[ROLE[k]][0]].pivot for k in ('lN', 'lF') if k in s.limbs]
            if hp: s.centre = (sum(p[0] for p in hp) / len(hp), sum(p[1] for p in hp) / len(hp))
        s.long = {}                                            # pony legs: how much longer they are when she stands on them
        s.base = dict(s.lib['stand']); s.dx0 = None
        if s.pony: s._calibrate()

    # the direction a segment has in the picture, as a facing-right aim
    def rest_aim(s, n):
        a = s.rest[n]
        return a if s.f > 0 else 180.0 - a

    def _calibrate(s):
        """lengthen the legs that the picture shows bent or foreshortened, so that all four hooves reach the ground"""
        R = s.R
        hoof = {'FN': 'hoofFN', 'FF': 'hoofFF', 'BN': 'hoofBN', 'BF': 'hoofBF'}
        ref = R.meta.get('refleg', 'BN')
        if ROLE[ref] not in R.roles or any(hoof[k] not in R.anch for k in s.limbs): return
        for _ in range(4):
            P = full(s, {}); P['long'] = 1.0
            T = solve(s, P, ground=False)
            rr = T['root'][0]
            def Y(x, y, on):
                fx, fy = R.forward_pt(x, y, T, on)
                return rot_about(R.ground, rr, fx, fy)[1]
            on, x, y = R.anch[hoof[ref]]; gy = Y(x, y, on)
            for k in s.limbs:
                if k == ref: continue
                on, x, y = R.anch[hoof[k]]; ty = Y(x, y, on)
                hp = R.parts[R.roles[ROLE[k]][0]].pivot; py = Y(hp[0], hp[1], None)
                if ty - py > 20: s.long[k] = clamp(s.long.get(k, 1.0) * (gy - py) / (ty - py), 0.7, 2.2)


def rot_about(g, deg, x, y):
    a = math.radians(deg); c, s_ = math.cos(a), math.sin(a)
    ux, uy = x - g[0], y - g[1]
    return g[0] + ux * c - uy * s_, g[1] + ux * s_ + uy * c


def skel(R):
    sk = getattr(R, '_skel', None)
    if sk is None: sk = R._skel = Skel(R)
    return sk


def jointed(R):
    return bool(getattr(R, 'roles', None)) and any(k in R.roles for k in ROLE.values())


# ------------------------------------------------------------------------------------------------ poses as data
def lookup(sk, name):
    name = sk.alias.get(name, name)
    return sk.lib.get(name)


def full(sk, P):
    """a pose with everything it leaves out filled in from the standing pose (None = 'as in the picture')"""
    out = dict(sk.base)
    out.update(P)
    R = sk.R
    for k in sk.limbs:
        if out.get(k) is None:
            ra = R.meta.get('rest_aims', {}).get(k)
            if ra is None:
                ch = R.roles[ROLE[k]]
                ra = tuple(sk.rest_aim(n) for n in ch[:2]); ra = ra * 2 if len(ra) == 1 else ra
            out[k] = ra
    if out.get('pitch') is None: out['pitch'] = sk.axis
    return out


def blend(A, B, k):
    """between two (full) poses; hand shapes and other switches flip half-way"""
    if k <= 0: return dict(A)
    if k >= 1: return dict(B)
    out = {}
    for key in set(A) | set(B):
        a, b = A.get(key), B.get(key)
        if key in LIMBS_H or key in LIMBS_P:
            if a is None or b is None: out[key] = b if a is None else a
            else: out[key] = tuple(lerp(x, y, k) for x, y in zip(a, b))
        elif key in NUM: out[key] = lerp(a or 0.0, b or 0.0, k)
        elif key in ('vis', 'z', 'var'): out[key] = b if k >= 0.5 else a
        else: out[key] = b if k >= 0.5 else a
    return out


def resolve(sk, pose):
    """pose as the shots give it (name | dict | (a, b, k) | None) -> full pose dict, or None"""
    if pose is None: return None
    if isinstance(pose, str):
        P = lookup(sk, pose)
        return full(sk, P) if P is not None else None
    if isinstance(pose, dict):
        if any(k in pose for k in LIMBS_H + LIMBS_P + NUM + ('hF', 'hB', 'vis', 'var')): return full(sk, pose)
        return None                                                   # (a rig-style bone dict: not for us)
    a, b, k = pose
    A = resolve(sk, a) or full(sk, {}); B = resolve(sk, b) or full(sk, {})
    return blend(A, B, smooth(clamp(k)))


def seq(u, *steps, d=0.28):
    """pose that changes over time: seq(u, 'stand', 1.5, 'point', 3.0, 'cheer') = stand, then from 1.5s point, from 3.0s
    cheer, each change taking d seconds (eased, with the snap of a cut-out being re-posed)"""
    cur = steps[0]; i = 1
    while i + 1 < len(steps) + 1 and i < len(steps):
        t, nxt = steps[i], steps[i + 1]
        if u < t: break
        k = (u - t) / d
        if k < 1.0: return (cur, nxt, k)
        cur = nxt; i += 2
    return cur


# ------------------------------------------------------------------------------------------------ solving a pose
def solve(sk, P, ground=True, long=None):
    """full pose -> part transforms T (with 'root')"""
    R = sk.R; f = sk.f; T = {}
    if sk.pony:
        pitch = P.get('pitch', sk.axis)
        rr = (pitch - sk.axis) * f                                   # turn of the whole figure, picture frame
    else:
        rr = P.get('lean', 0.0) * f
    lg = (P.get('long', 0.0) or 0.0) if long is None else long
    for k in sk.limbs:
        ch = R.roles[ROLE[k]]
        v = P.get(k)
        if v is None:
            v = tuple(sk.rest_aim(n) for n in ch[:2]); v = v * 2 if len(v) == 1 else v
        st = 1.0 + (sk.long.get(k, 1.0) - 1.0) * lg
        par = rr
        if len(ch) == 1:
            # one piece for the whole limb: point it where the hand / hoof of a two-part limb would be
            a = math.degrees(math.atan2(math.sin(math.radians(v[0])) + math.sin(math.radians(v[1])),
                                        math.cos(math.radians(v[0])) + math.cos(math.radians(v[1]))))
            v = (a,)
        for i, n in enumerate(ch[:2]):
            a = v[i] if f > 0 else 180.0 - v[i]
            own = wrap(a - sk.rest[n] - par)
            T[n] = [own, 0.0, 0.0, 1.0, 1.0, st]
            par += own
        if len(ch) > 2:
            hr = P.get('hFr' if k == 'aF' else 'hBr', 0.0) if k in ('aF', 'aB') else 0.0
            if hr: T[ch[2]] = [hr * f, 0.0, 0.0, 1.0, 1.0]
    hd = P.get('head', 0.0) or 0.0
    if 'head' in R.parts:
        if R.parts['head'].is_piece: T['head'] = [wrap(hd * f - rr * R.meta.get('headfree', 1.0)), 0.0, 0.0, 1.0, 1.0]
        elif hd: T['head'] = [clamp(hd, -16, 16) * f, 0.0, 0.0, 1.0, 1.0]
    tl = P.get('tail', 0.0) or 0.0
    if 'tail' in R.parts and R.parts['tail'].is_piece:
        tp = R.parts['tail']
        T['tail'] = [tl * tp.up - rr * R.meta.get('tailfree', 0.6), 0.0, 0.0, 1.0, 1.0]
    var = {}
    if P.get('hF'): var['handF'] = P['hF']
    if P.get('hB'): var['handB'] = P['hB']
    if P.get('var'): var.update(P['var'])
    if var: T['@var'] = var
    if P.get('vis'): T['@vis'] = dict(P['vis'])
    if P.get('z'): T['@z'] = dict(P['z'])
    dy = 0.0; dx = 0.0
    if ground:
        air = clamp(P.get('air', 0.0) or 0.0)
        sit = clamp(P.get('sit', 0.0) or 0.0)
        lows = []
        for a in sk.contacts:
            on, x, y = R.anch[a]
            fx, fy = R.forward_pt(x, y, T, on)
            lows.append(rot_about(R.ground, rr, fx, fy)[1])
        for n in sk.knees:
            p = R.parts[n]
            fx, fy = R.forward_pt(p.pivot[0], p.pivot[1], T, p.parent)
            lows.append(rot_about(R.ground, rr, fx, fy)[1] + R.meta.get('knee_r', 18))
        low = max(lows) if lows else R.ground[1]
        if sit > 0 and 'seat' in R.anch:
            on, x, y = R.anch['seat']
            sy = rot_about(R.ground, rr, *R.forward_pt(x, y, T, on))[1]
            low = max(low, lerp(low, sy, sit)) if sy > low else low
        dy = (R.ground[1] - low) * (1.0 - air)
        cx = sk.centre
        if cx is not None:                                   # lean from the hips: the middle of the body stays where it was
            x1 = rot_about(R.ground, rr, cx[0], cx[1])[0]
            dx = (cx[0] - x1) * sk.centre_k
    if ground and 'tail' in R.anch and 'tail' in T and R.parts['tail'].is_piece:
        tp = R.parts['tail']; on, x, y = R.anch['tail']
        for _ in range(2):                                   # a tail does not go through the floor: it lies on it
            ty = rot_about(R.ground, rr, *R.forward_pt(x, y, T, on))[1] + dy
            over = ty - (R.ground[1] - R.meta.get('tail_clear', 30))
            if over <= 0: break
            ln = math.hypot(x - tp.pivot[0], y - tp.pivot[1])
            T['tail'][0] += math.degrees(math.asin(clamp(over / ln, 0, 0.9))) * tp.up * 1.1
    T['root'] = [rr, dx + (P.get('dx', 0.0) or 0.0) * f, dy + (P.get('dy', 0.0) or 0.0), 1.0, 1.0, 1.0 - 0.9 * clamp(P.get('sit', 0.0) or 0.0)]
    return T


# ------------------------------------------------------------------------------------------------ motion
def _addl(P, k, du=0.0, dl=0.0):
    v = P.get(k)
    if v is None or len(v) != 2 or not isinstance(v[0], (int, float)): return
    P[k] = (v[0] + du, v[1] + dl)


def _gest(sk, name, beatf, ph, per=2.0, snap=0.2):
    """which rap gesture the arms hold now: (pose a, pose b, k)"""
    G = PONY_GEST if sk.pony else HUMAN_GEST
    b = (beatf + ph) / per
    i = int(math.floor(b)); fr = b - i
    seed = sum(map(ord, name))
    def pick(n):
        j = int(AN._h('g%d' % seed, n) * len(G)) % len(G)
        j0 = int(AN._h('g%d' % seed, n - 1) * len(G)) % len(G)
        return (j + 1) % len(G) if j == j0 else j              # never the same one twice running
    k = smooth(clamp(fr / snap))
    k = k + 0.10 * math.sin(math.pi * clamp(fr / (snap * 2.2))) * (1 - clamp(fr / (snap * 2.2)))    # a little overshoot
    return G[pick(i - 1)], G[pick(i)], k


def animate(sk, P, name, t, beatf, anim, amp, ph, posed, gest):
    """lay the motion of an anim mode over pose P (in place).  -> extra soft-part moves {part: [r, dx, dy, sx, sy]}"""
    R = sk.R; X = {}
    bp = beatf + ph; bi = math.floor(bp); bf = bp - bi
    s1 = math.sin(math.pi * bp); hit = math.exp(-bf * 5.0); up = abs(s1)
    lag = math.sin(math.pi * (bp - 0.22)); lag2 = math.sin(math.pi * (bp - 0.4))
    pony = sk.pony
    legs = ('FN', 'FF', 'BN', 'BF') if pony else ('lN', 'lF')
    planted = (P.get('air', 0) or 0) < 0.5 and (P.get('sit', 0) or 0) < 0.5
    def add(n, r=0.0, sy=1.0):
        v = X.setdefault(n, [0.0, 0.0, 0.0, 1.0, 1.0]); v[0] += r; v[4] *= sy
    def P_add(key, v):
        P[key] = (P.get(key) or 0.0) + v if not isinstance(P.get(key), tuple) else P[key]
    if anim == 'rap':
        if gest and not posed:
            a, b, k = _gest(sk, name, beatf, ph, per=4.0 if pony else 2.0, snap=0.12 if pony else 0.2)
            G = blend(full(sk, a), full(sk, b), k)
            keep = ('lN', 'lF') if not pony else ()
            for key, v in G.items():
                if key not in keep: P[key] = v
            planted = (P.get('air', 0) or 0) < 0.5 and (P.get('sit', 0) or 0) < 0.5
        P_add('head', (4.5 * s1 + 3.0 * hit) * amp)
        if pony:
            if planted:
                d = 7 * amp * hit
                for k_ in ('FN', 'FF'): _addl(P, k_, -d, d * 1.3)
                for k_ in ('BN', 'BF'): _addl(P, k_, d * 0.8, -d * 1.2)
            P_add('tail', 9 * amp * lag)
            if isinstance(P.get('pitch'), (int, float)): P['pitch'] += 1.6 * amp * s1
        else:
            P_add('lean', 2.2 * amp * s1)
            if planted:
                d = 9 * amp * hit                                       # knees dip on the beat
                _addl(P, 'lN', -d, d * 1.2); _addl(P, 'lF', -d * 0.8, d * 1.1)
                # shift from foot to foot every other bar
                w = math.sin(math.pi * bp / 2.0)
                _addl(P, 'lN', -5 * amp * max(0, w), 9 * amp * max(0, w)); _addl(P, 'lF', -5 * amp * max(0, -w), 9 * amp * max(0, -w))
            _addl(P, 'aF', -4 * amp * hit, -8 * amp * hit); _addl(P, 'aB', 4 * amp * hit, 7 * amp * hit)
    elif anim == 'bounce':
        air = up ** 0.7; land = (1 - up) ** 3
        if planted: P['air'] = max(P.get('air', 0) or 0, smooth(clamp(up * 1.6)))
        if pony:
            if planted:
                for k_ in ('FN', 'FF'): _addl(P, k_, -(14 * land - 10 * air) * amp, (22 * land + 26 * air) * amp)
                for k_ in ('BN', 'BF'): _addl(P, k_, (10 * land + 8 * air) * amp, -(16 * land - 20 * air) * amp)
            P_add('tail', 14 * amp * abs(lag)); P_add('head', -4 * amp * up)
            if isinstance(P.get('pitch'), (int, float)): P['pitch'] += -3.0 * amp * air
        else:
            if planted:
                _addl(P, 'lN', -(15 * land) * amp + 6 * air * amp, (20 * land + 22 * air) * amp)
                _addl(P, 'lF', -(13 * land) * amp - 8 * air * amp, (18 * land + 30 * air) * amp)
            k = 10.0 if posed else 26.0
            _addl(P, 'aF', -k * amp * air, -k * 0.6 * amp * air); _addl(P, 'aB', k * amp * air, k * 0.6 * amp * air)
            P_add('head', -3.5 * amp * up)
    elif anim in ('walk', 'trot', 'run', 'gallop'):
        fast = anim in ('run', 'gallop')
        ph_ = (bp * (2.0 if anim == 'trot' or fast else 1.0)) * math.pi + ph * 3.0
        A = (34 if fast else 24) * amp; F = (62 if fast else 40) * amp
        def leg(key, phi):
            s_ = math.sin(phi); c_ = math.cos(phi)
            _addl(P, key, -A * s_, -A * s_ + F * max(0.0, c_) ** 1.2)
        if pony:
            leg('FN', ph_); leg('BF', ph_ + 0.35); leg('FF', ph_ + math.pi); leg('BN', ph_ + math.pi + 0.35)
            P_add('head', 3.5 * amp * math.sin(2 * ph_)); P_add('tail', 8 * amp * math.sin(ph_ - 0.6))
        else:
            leg('lN', ph_); leg('lF', ph_ + math.pi)
            sw = (30 if fast else 22) * amp
            if not posed:
                _addl(P, 'aF', -sw * math.sin(ph_), -sw * math.sin(ph_) - (60 if fast else 16))
                _addl(P, 'aB', sw * math.sin(ph_), sw * math.sin(ph_) - (60 if fast else 16))
            P_add('lean', (9 if fast else 3) * amp); P_add('head', 2 * amp * math.sin(2 * ph_))
    elif anim in ('idle', 'nod', 'still'):
        P_add('head', (2.0 if anim != 'nod' else 6.0) * amp * s1)
        if pony:
            P_add('tail', 6 * amp * math.sin(t * 2.2 + ph * 3))
            if planted and anim != 'still':
                w = max(0.0, math.sin(t * 0.9 + ph * 4)) ** 8                  # now and then a hoof paws the ground
                _addl(P, 'FN', -18 * w * amp, 40 * w * amp)
        else:
            _addl(P, 'aF', 2.5 * amp * math.sin(t * 1.7), 3.5 * amp * math.sin(t * 1.7 + 0.6))
            _addl(P, 'aB', 2.5 * amp * math.sin(t * 1.5 + 1), 3.5 * amp * math.sin(t * 1.5 + 1.6))
            P_add('lean', 0.8 * amp * math.sin(t * 1.1 + ph))
            if planted and anim != 'still':
                w = math.sin(t * 0.7 + ph * 5)                                 # weight drifts from one leg to the other
                _addl(P, 'lN', -3 * amp * max(0, w), 6 * amp * max(0, w)); _addl(P, 'lF', -3 * amp * max(0, -w), 6 * amp * max(0, -w))
    elif anim == 'float':
        P['air'] = 1
        if pony:
            for i, k_ in enumerate(legs): _addl(P, k_, 12 * math.sin(t * 2.8 + i * 1.6), 18 * math.sin(t * 2.8 + i * 1.6 + 0.8))
            P_add('tail', 10 * math.sin(t * 2.5))
        else:
            if not posed: P['aF'] = (18, 6); P['aB'] = (162, 172)
            P['lN'] = (78 + 9 * math.sin(t * 2.8), 112 + 12 * math.sin(t * 2.8 + 0.8))
            P['lF'] = (100 + 9 * math.sin(t * 2.8 + 2), 128 + 12 * math.sin(t * 2.8 + 2.8))
            _addl(P, 'aF', 8 * math.sin(t * 2.4), 10 * math.sin(t * 2.4 + 0.7)); _addl(P, 'aB', 8 * math.sin(t * 2.4 + 1.3), 10 * math.sin(t * 2.4 + 2))
        P_add('head', 3 * math.sin(t * 1.5))
    elif anim == 'sad':
        P_add('head', 1.5 * math.sin(t * 1.3)); P_add('tail', 2 * math.sin(t * 1.2))
        if not pony: _addl(P, 'aF', 1.5 * math.sin(t * 1.2), 2 * math.sin(t * 1.2)); _addl(P, 'aB', 1.5 * math.sin(t * 1.1), 2 * math.sin(t * 1.1))
    elif anim in ('shake', 'tremble'):
        q = 3.2 * amp
        for i, k_ in enumerate(legs): _addl(P, k_, q * math.sin(t * 38 + i * 2.1), q * 1.4 * math.sin(t * 41 + i * 1.3))
        if not pony:
            _addl(P, 'aF', q * math.sin(t * 37), q * math.sin(t * 43)); _addl(P, 'aB', q * math.sin(t * 35 + 2), q * math.sin(t * 39 + 1))
        P_add('head', 2.2 * math.sin(t * 40)); P_add('tail', 5 * math.sin(t * 33))
    # ---- soft parts that trail behind: hair, mane, ears
    CA = _ca()
    HR = CA.hairs(R); ER = CA.ears(R); TLs = [p for p in CA.tails(R) if not p.is_piece]; WG = CA.wings(R)
    if anim == 'rap':
        for p in HR: add(p.name, -3.5 * amp * lag2, 1 + 0.03 * amp * hit)
        for p in ER: add(p.name, -7 * amp * hit * p.up)
        for p in TLs: add(p.name, 8 * amp * lag)
        for p in WG: add(p.name, 6 * amp * hit * p.up)
    elif anim == 'bounce':
        for p in HR: add(p.name, 3 * amp * lag2, 1 + 0.04 * amp * up)
        for p in ER: add(p.name, 8 * amp * up * p.up)
        for p in TLs: add(p.name, 9 * amp * abs(lag) * p.up)
        for p in WG: add(p.name, 10 * amp * up * p.up)
    elif anim in ('walk', 'trot', 'run', 'gallop'):
        a_ = bp * math.pi * 2
        for p in HR: add(p.name, 3 * math.sin(a_ - 0.9))
        for p in TLs: add(p.name, 7 * math.sin(a_ - 0.6))
        for p in ER: add(p.name, 3 * math.sin(a_))
    elif anim in ('shake', 'tremble'):
        for p in ER: add(p.name, 5 * math.sin(t * 45))
        for p in TLs: add(p.name, 4 * math.sin(t * 33))
    elif anim == 'float':
        for p in HR: add(p.name, 3 * math.sin(t * 2.0 + 1))
        for p in WG: add(p.name, 16 * math.sin(t * 15) * p.up)
        for p in TLs: add(p.name, 8 * math.sin(t * 2.5))
    else:
        for p in HR: add(p.name, 1.5 * amp * math.sin(t * 1.4 + ph))
        for p in ER: add(p.name, -6 * p.up * max(0, math.sin(t * 1.3 + ph * 5)) ** 6)
        for p in TLs: add(p.name, 5 * amp * math.sin(t * 2.2 + ph * 3))
        for p in WG: add(p.name, 2.5 * math.sin(t * 2.0 + ph))
    return X


_CA = None


def _ca():
    global _CA
    if _CA is None:
        import cutanim
        _CA = cutanim
    return _CA


def pose_T(R, pose):
    """static: the part transforms of a pose (for placing props)"""
    sk = skel(R)
    P = resolve(sk, pose) or full(sk, {})
    return solve(sk, P)


def make(R, name, t, beatf, vox, anim='idle', amp=1.0, ph=0.0, pose=None, emo=None, talk=None, look=None, show=None,
         bones=None, gest=True):
    """the whole performance of a jointed puppet for one frame -> (T, S)"""
    CA = _ca()
    sk = skel(R)
    P = resolve(sk, pose)
    posed = P is not None
    if P is None:
        names = None; per = 2.8
        if anim in ('idle', 'nod', 'still', 'sad', 'tremble', 'shake'):
            names = EMO_POSE.get(emo if isinstance(emo, str) else None)
            if anim == 'sad' and (names is None or emo is None): names = ['sad']
            elif anim in ('tremble', 'shake') and (names is None or emo is None): names = ['nervous']
            elif names is None: names = EMO_POSE[None]
            if not gest: names = names[:1]
        elif anim == 'bounce' and gest:
            names = BOUNCE_P if sk.pony else BOUNCE_H; per = 2.0
        if names:
            seed = sum(map(ord, name)) + (17 if anim == 'bounce' else 0)
            if anim == 'still' or len(names) == 1:
                P = resolve(sk, names[0])
            else:
                q = (beatf / 4.0 if anim == 'bounce' else t / per) + ph
                i = int(math.floor(q)); fr = (q - i) * (per if anim != 'bounce' else 2.0)
                def pick(n):
                    return names[(n + seed) % len(names)] if anim == 'bounce' else names[int(AN._h('i%d' % seed, n) * len(names) * 0.999 + (n % 2) * 0) % len(names)]
                A = resolve(sk, pick(i - 1)) or full(sk, {}); B = resolve(sk, pick(i)) or full(sk, {})
                P = blend(A, B, smooth(clamp(fr / 0.32)))
        if P is None: P = full(sk, R.meta.get('idle', {}) if anim != 'float' else {})
    P = dict(P)
    X = animate(sk, P, name, t, beatf, anim, amp, ph, posed, gest)
    T = solve(sk, P)
    for n, v in X.items():
        if n in T: T[n][0] += v[0]; T[n][4] *= v[4]
        else: T[n] = v
    S = {}
    wv = (show or {}).get('wing')
    if wv == 'fold': CA.raise_(R, T, CA.wings(R), -13)
    elif wv == 'open': CA.raise_(R, T, CA.wings(R), 4)
    if isinstance(pose, str) and pose == 'wave':
        ch = R.roles.get('legFF' if sk.pony else 'armF')
        if ch and len(ch) > 1: T[ch[1]][0] += 16 * math.sin(t * 11) * sk.f
    fn = getattr(R, 'animate', None)
    if fn: fn(T, S, dict(t=t, beatf=beatf + ph, vox=vox, anim=anim, amp=amp, pose=pose if isinstance(pose, str) else None, emo=emo))
    S = CA.face_state(R, name, t, vox, emo, talk, look, show, T, S)
    if bones:
        for n, v in bones.items():
            if n in R.parts or n == 'root': CA._merge(T, {n: v})
    for p in R.order:                                            # soft zones only bend so far before the paper would tear
        if p.is_piece or p.name not in T: continue
        lim = R.meta.get('soft_max', {}).get(p.name, 16.0 if p.name == 'head' else 15.0)
        T[p.name][0] = clamp(T[p.name][0], -lim, lim)
    return T, S
