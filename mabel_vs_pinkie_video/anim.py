"""Procedural animation for the code-drawn rigs: beat-driven body motion, blinking, emotions and lip-sync."""
import os, re, json, math, bisect
from engine import ROOT, clamp, smooth, lerp
from rig import padd, pmerge

# ------------------------------------------------------------------ lip-sync from the word timings
_LINES = json.load(open(os.path.join(ROOT, 'data', 'timing.json')))
_WORDS = {}
for _l in _LINES:
    for _w in _l['words']:
        _WORDS.setdefault(_l['who'], []).append((_w['t0'], _w['t1'], re.sub(r'[^a-z]', '', _w['w'].lower())))
for _k in _WORDS: _WORDS[_k].sort()
_STARTS = {k: [w[0] for w in v] for k, v in _WORDS.items()}


def _syll(word):
    gs = re.findall(r'[aeiouy]+', word)
    if len(gs) > 1 and word.endswith('e') and not word.endswith(('le', 'ee')): gs = gs[:-1]
    return gs or ['']


def _vshape(v, strong):
    if not v: return 'small'
    if v[0] == 'o' or v in ('u', 'ou', 'ew', 'ue'): return 'o'
    if v[0] in 'ei' or v == 'y': return 'ee'
    if v[0] == 'a': return 'wide' if strong else 'open'
    return 'open'


def speaking(who, t):
    """mouth class for singer `who` at time t, or None when silent"""
    ws = _WORDS.get(who)
    if not ws: return None
    i = bisect.bisect_right(_STARTS[who], t) - 1
    if i < 0: return None
    t0, t1, w = ws[i]
    t1 = max(t1, t0 + 0.09)
    if t > t1:
        if i + 1 < len(ws) and ws[i + 1][0] - t1 < 0.14: return 'small'
        return 'closed' if t - t1 < 0.10 else None
    gs = _syll(w)
    k = (t - t0) / (t1 - t0)
    n = len(gs)
    j = min(n - 1, int(k * n)); p = k * n - j
    strong = (t1 - t0) / n > 0.16
    if j == 0 and p < 0.16 and w[:1] in 'mbp': return 'closed'
    if p < 0.12 or p > 0.86: return 'small'
    return _vshape(gs[j], strong)


def vox_mouth(v):
    return 'closed' if v < 0.10 else 'small' if v < 0.26 else 'open' if v < 0.5 else 'wide'


def _h(name, k):
    x = math.sin(sum(ord(c) for c in name) * 12.9898 + k * 78.233) * 43758.5453
    return x - math.floor(x)


def blinking(name, t):
    per = 2.7 + 1.9 * _h(name, 1)
    x = (t + _h(name, 2) * per) % per
    return x < 0.11 or (_h(name, int(t / per) + 3) > 0.7 and 0.26 < x < 0.36)


# ------------------------------------------------------------------ gesture cycles (used while rapping)
HUMAN_GEST = [
    {'armR': (-118,), 'foreR': (-34,), 'armL': (22,), 'foreL': (24,)},          # right hand up
    {'armL': (104,), 'foreL': (20,), 'armR': (-104,), 'foreR': (-20,)},         # both out
    {'armL': (120,), 'foreL': (36,), 'armR': (-22,), 'foreR': (-28,)},          # left hand up
    {'armR': (-80,), 'foreR': (-70,), 'armL': (80,), 'foreL': (70,)},           # hands in front, elbows out
    {'armR': (-96,), 'foreR': (-6,), 'armL': (36,), 'foreL': (-96,)},           # point + hand on hip
    {'armL': (150,), 'foreL': (10,), 'armR': (-150,), 'foreR': (-10,)},         # both up
]
PONY_GEST = [
    {'legFL': (-70,), 'shinFL': (84,)},                                          # near hoof up
    {'legFL': (-96,), 'shinFL': (20,)},                                          # pointing
    {'body': (-10,), 'legBL': (9,), 'legBR': (10,), 'legFL': (-60,), 'shinFL': (80,), 'legFR': (-84,), 'shinFR': (60,), 'head': (8,)},
    {'legFR': (-64,), 'shinFR': (80,)},
    {'legFL': (-102,), 'shinFL': (-12,)},                                        # wave (kept below the chin so the leg never hides behind the head)
]


def _gesture(P, table, beatf, ph, amp, every=2.0, seed=0):
    b = (beatf + ph) / every
    i = int(math.floor(b)); f = b - i
    k = smooth(clamp(f / 0.22))

    def pick(n): return table[int(_h('g%d' % seed, n) * len(table)) % len(table)]
    a, c = pick(i - 1), pick(i)
    pmerge(P, a, (1 - k) * amp); pmerge(P, c, k * amp)


_WARNED = set()


def _warn(name, kind, val):
    if (name, kind, val) not in _WARNED:
        _WARNED.add((name, kind, val)); print('RIGWARN %s: unknown %s %r' % (name, kind, val))


def make(R, name, t, beatf, vox, anim='idle', amp=1.0, ph=0.0, pose=None, emo=None, talk=None, look=None, show=None,
         bones=None, gest=True):
    """-> (pose dict, show dict) for rig R at time t."""
    P = {}; S = {}
    bp = beatf + ph
    bi = math.floor(bp); bf = bp - bi
    s1 = math.sin(math.pi * bp)             # one swing per 2 beats
    s2 = math.sin(2 * math.pi * bp)         # one swing per beat
    hit = math.exp(-bf * 5.0)               # decays after each beat
    kind = R.kind
    has_pose = pose is not None
    if os.environ.get('RIGCHECK'):
        for p_ in ([pose] if isinstance(pose, str) else [x for x in pose[:2] if isinstance(x, str)] if isinstance(pose, (tuple, list)) else []):
            if p_ not in R.poses: _warn(name, 'pose', p_)
        if isinstance(emo, str) and emo not in R.emo: _warn(name, 'emo', emo)
        for g_, v_ in (show or {}).items():
            if not any(v_ == x or (isinstance(x, tuple) and v_ in x) for x in R.variants(g_)): _warn(name, 'show', '%s=%s' % (g_, v_))

    # ---- named pose(s)
    if isinstance(pose, str): pmerge(P, R.poses.get(pose, {}))
    elif isinstance(pose, dict): pmerge(P, pose)
    elif isinstance(pose, (tuple, list)) and pose:
        a, b, k = pose
        pa = R.poses.get(a, {}) if isinstance(a, str) else (a or {})
        pb = R.poses.get(b, {}) if isinstance(b, str) else (b or {})
        k = clamp(k); pmerge(P, pa, 1 - k); pmerge(P, pb, k)
    elif kind == 'human':
        pmerge(P, R.poses.get('rest', {}))

    # ---- body motion
    if kind == 'human':
        if anim == 'rap':
            padd(P, 'head', r=4.5 * amp * s1, dy=3 * amp * hit)
            padd(P, 'body', r=1.6 * amp * s1)
            if not has_pose and gest:
                P.pop('armL', None); P.pop('armR', None); P.pop('foreL', None); P.pop('foreR', None)
                _gesture(P, getattr(R, 'gestures', None) or HUMAN_GEST, beatf, ph, 1.0, seed=sum(map(ord, name)))
            padd(P, 'foreR', r=-9 * amp * hit); padd(P, 'foreL', r=9 * amp * hit)
            padd(P, 'legL', r=7 * amp * max(0, s1)); padd(P, 'shinL', r=-12 * amp * max(0, s1))
            padd(P, 'legR', r=-7 * amp * max(0, -s1)); padd(P, 'shinR', r=12 * amp * max(0, -s1))
        elif anim == 'bounce':
            up = abs(s1)
            padd(P, 'armL', r=26 * amp * up); padd(P, 'armR', r=-26 * amp * up)
            padd(P, 'head', r=3 * amp * s1)
            padd(P, 'shinL', r=14 * amp * up); padd(P, 'shinR', r=-14 * amp * up)
        elif anim in ('idle', 'nod', 'still'):
            padd(P, 'head', r=(2.0 if anim != 'nod' else 5.0) * amp * s1)
            padd(P, 'armL', r=2.5 * amp * math.sin(t * 1.7)); padd(P, 'armR', r=-2.5 * amp * math.sin(t * 1.7 + 1))
        elif anim == 'float':
            padd(P, 'armL', r=30 + 10 * math.sin(t * 2)); padd(P, 'armR', r=-30 - 10 * math.sin(t * 2 + 1))
            padd(P, 'legL', r=10 * math.sin(t * 2.3)); padd(P, 'legR', r=-10 * math.sin(t * 2.3 + 0.7))
            padd(P, 'head', r=3 * math.sin(t * 1.5))
        elif anim == 'sad':
            if not has_pose: pmerge(P, R.poses.get('sad', {}))
            padd(P, 'head', r=1.5 * math.sin(t * 1.3))
        elif anim in ('shake', 'tremble'):
            padd(P, 'head', r=2.5 * math.sin(t * 40)); padd(P, 'armL', r=4 * math.sin(t * 37)); padd(P, 'armR', r=4 * math.sin(t * 43))
        hr = P.get('head', [0])[0]
        padd(P, 'hair_back', r=-0.55 * hr + 1.5 * math.sin(t * 2.1 + ph))
    elif kind == 'pony':
        if anim == 'rap':
            padd(P, 'head', r=5 * amp * s1 - 3 * amp * hit, dy=4 * amp * hit)
            padd(P, 'tail', r=9 * amp * s1); padd(P, 'mane_back', r=-2.5 * amp * s1); padd(P, 'forelock', r=3 * amp * hit)
            padd(P, 'ear', r=-8 * amp * hit)
            if not has_pose and gest:
                _gesture(P, getattr(R, 'gestures', None) or PONY_GEST, beatf, ph, 1.0, seed=sum(map(ord, name)))
            padd(P, 'shinFL', r=10 * amp * hit)
        elif anim == 'bounce':
            up = abs(s1)
            padd(P, 'legFL', r=-30 * amp * up); padd(P, 'shinFL', r=46 * amp * up)
            padd(P, 'legFR', r=-36 * amp * up); padd(P, 'shinFR', r=40 * amp * up)
            padd(P, 'legBL', r=22 * amp * up); padd(P, 'shinBL', r=-10 * amp * up)
            padd(P, 'legBR', r=28 * amp * up); padd(P, 'shinBR', r=-10 * amp * up)
            padd(P, 'tail', r=-16 * amp * up + 6); padd(P, 'head', r=-4 * amp * up); padd(P, 'mane_back', r=5 * amp * up)
            padd(P, 'ear', r=-10 * amp * up)
        elif anim in ('idle', 'nod', 'still'):
            padd(P, 'head', r=(2.2 if anim != 'nod' else 5.5) * amp * s1)
            padd(P, 'tail', r=5 * amp * math.sin(t * 2.2 + ph * 3)); padd(P, 'ear', r=-6 * max(0, math.sin(t * 1.3 + ph * 5)) ** 6)
        elif anim == 'float':
            padd(P, 'legFL', r=-20 + 10 * math.sin(t * 3)); padd(P, 'shinFL', r=40)
            padd(P, 'legFR', r=-30 + 10 * math.sin(t * 3 + 1)); padd(P, 'shinFR', r=40)
            padd(P, 'legBL', r=24 + 8 * math.sin(t * 3 + 2)); padd(P, 'legBR', r=34 + 8 * math.sin(t * 3 + 3))
            padd(P, 'tail', r=10 * math.sin(t * 2.5)); padd(P, 'wing', r=14 * math.sin(t * 16))
        elif anim == 'trot':
            a = t * 9 + ph * 6
            for tag, o in (('FL', 0), ('BR', 0.3), ('FR', math.pi), ('BL', math.pi + 0.3)):
                sw = math.sin(a + o)
                padd(P, 'leg' + tag, r=-26 * amp * sw); padd(P, 'shin' + tag, r=34 * amp * max(0, math.cos(a + o)))
            padd(P, 'tail', r=8 * math.sin(a)); padd(P, 'head', r=3 * math.sin(a * 2))
        elif anim == 'sad':
            if not has_pose: pmerge(P, R.poses.get('sad', {}))
            padd(P, 'tail', r=2 * math.sin(t * 1.2))
        elif anim in ('shake', 'tremble'):
            padd(P, 'head', r=2.5 * math.sin(t * 40)); padd(P, 'tail', r=5 * math.sin(t * 33)); padd(P, 'ear', r=6 * math.sin(t * 45))
    else:  # creature: generic secondary motion on whichever bones exist
        if anim in ('rap', 'bounce'):
            padd(P, 'head', r=5 * amp * s1, dy=3 * amp * hit)
            padd(P, 'armL', r=18 * amp * s1); padd(P, 'armR', r=18 * amp * s1)
            padd(P, 'tail', r=12 * amp * s1); padd(P, 'earL', r=-8 * amp * hit); padd(P, 'earR', r=8 * amp * hit)
            padd(P, 'legL', r=8 * amp * max(0, s1)); padd(P, 'legR', r=-8 * amp * max(0, -s1))
        elif anim in ('idle', 'nod', 'still'):
            padd(P, 'head', r=2.5 * amp * s1); padd(P, 'tail', r=6 * math.sin(t * 2.4 + ph))
            padd(P, 'armL', r=3 * math.sin(t * 1.9)); padd(P, 'armR', r=-3 * math.sin(t * 1.9 + 1))
            padd(P, 'earL', r=-5 * max(0, math.sin(t * 1.1 + ph)) ** 6); padd(P, 'earR', r=5 * max(0, math.sin(t * 1.1 + ph)) ** 6)
        elif anim == 'float':
            padd(P, 'armL', r=12 * math.sin(t * 2.4)); padd(P, 'armR', r=-12 * math.sin(t * 2.4 + 1))
            padd(P, 'legL', r=10 * math.sin(t * 2.8)); padd(P, 'legR', r=-10 * math.sin(t * 2.8 + 0.6))
        elif anim in ('shake', 'tremble'):
            padd(P, 'head', r=3 * math.sin(t * 40)); padd(P, 'armL', r=6 * math.sin(t * 37)); padd(P, 'armR', r=6 * math.sin(t * 43))
    fn = getattr(R, 'animate', None)
    if fn: fn(P, S, dict(t=t, beatf=bp, s1=s1, s2=s2, hit=hit, vox=vox, anim=anim, amp=amp))

    # ---- face
    e = R.emo.get(emo, {}) if isinstance(emo, str) else (emo or {})
    for k_ in ('eyes', 'brows', 'mouth'):
        if k_ in e: S[k_] = e[k_]
    if 'pose' in e and not has_pose: pmerge(P, e['pose'])
    if S.get('eyes', 'open') == 'open' and blinking(name, t): S['eyes'] = 'blink'
    cls = None
    if talk is True: cls = vox_mouth(vox)
    elif isinstance(talk, str): cls = speaking(talk, t)
    if cls is not None:
        m = R.mouths.get(cls)
        if m: S['mouth'] = m
    elif 'mouth' not in S and talk is not None and talk is not False:
        S['mouth'] = R.mouths.get('rest', R.default.get('mouth'))
    if look:
        amt = R.meta.get('look', 13.0)
        b = 'iris' if kind == 'pony' else R.meta.get('pupil_bone', 'pupils')
        padd(P, b, dx=look[0] * amt, dy=look[1] * amt)
    if bones: pmerge(P, bones)
    if show: S.update(show)
    return P, S
