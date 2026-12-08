"""Acting for the cutout puppets: turns the same directions the shots give the rigs (pose / emotion / anim / talk)
into puppet-warp part moves, paper eyelids and mouth shapes."""
import math
from engine import clamp, smooth, lerp
import anim as AN
import cutpose as CP


def _add(T, name, r=0.0, dx=0.0, dy=0.0, sx=1.0, sy=1.0):
    v = T.get(name)
    if v is None: T[name] = [r, dx, dy, sx, sy]
    else:
        v[0] += r; v[1] += dx; v[2] += dy; v[3] *= sx; v[4] *= sy


def _merge(T, U, k=1.0):
    for n, v in U.items():
        v = tuple(v) + (0, 0, 1, 1)[len(v) - 1:] if len(v) < 5 else v
        _add(T, n, v[0] * k, v[1] * k, v[2] * k, 1 + (v[3] - 1) * k, 1 + (v[4] - 1) * k)


def _role(R, pre):
    return [p for p in R.order if p.name.startswith(pre)]


def arms(R): return _role(R, 'arm') + _role(R, 'legF')
def tails(R): return _role(R, 'tail')
def hairs(R): return _role(R, 'hair') + _role(R, 'mane')
def ears(R): return _role(R, 'ear')
def wings(R): return _role(R, 'wing')
def legs(R): return [p for p in _role(R, 'leg') if not p.name.startswith('legF')]


def lead_arm(R):
    """the arm on the side the character faces"""
    a = arms(R)
    if not a: return None
    return max(a, key=lambda p: p.tip[0] * R.faces)


def raise_(R, T, parts, deg):
    for p in parts: _add(T, p.name, deg * p.up)


def nod(R, T, deg):
    """+ = chin down / forward"""
    if 'head' in R.parts: _add(T, 'head', deg * R.faces)


def aim(R, T, p, ang_deg, lim=30.0):
    """turn limb p toward screen angle ang_deg (0 = +x, 90 = down), at most lim degrees"""
    cur = math.degrees(math.atan2(p.tip[1] - p.pivot[1], p.tip[0] - p.pivot[0]))
    d = (ang_deg - cur + 180) % 360 - 180
    _add(T, p.name, clamp(d, -lim, lim))


# ---------------------------------------------------------------- poses (generic; a cut can override by name)
def _p_cheer(R, T):
    raise_(R, T, arms(R), 15); nod(R, T, -5); _add(T, 'root', 0, 0, -8, 0.97, 1.045); raise_(R, T, tails(R), 8); raise_(R, T, ears(R), 5)


def _p_point(R, T):
    a = lead_arm(R)
    if a: aim(R, T, a, 0 if R.faces > 0 else 180, 26); _add(T, a.name, 0, 0, 0, 1.06, 1.06)
    _add(T, 'root', 5 * R.faces); nod(R, T, 3)


def _p_hug(R, T):
    raise_(R, T, arms(R), -12); _add(T, 'root', 3 * R.faces, 0, 0, 0.97, 1.0); nod(R, T, 6)


def _p_hips(R, T):
    raise_(R, T, arms(R), -20); _add(T, 'root', 0, 0, 0, 1.02, 1.0); nod(R, T, -3)


def _p_sad(R, T):
    raise_(R, T, arms(R), -20); nod(R, T, 10); raise_(R, T, ears(R), -18); raise_(R, T, tails(R), -12)
    for h in hairs(R): _add(T, h.name, 0, 0, 0, 1.0, 0.96)
    _add(T, 'root', 2 * R.faces, 0, 0, 1.02, 0.955)


def _p_think(R, T):
    nod(R, T, -7); a = lead_arm(R)
    if a: raise_(R, T, [a], 8)
    _add(T, 'root', -3 * R.faces)


def _p_open(R, T):
    raise_(R, T, arms(R), 7); _add(T, 'root', 0, 0, 0, 1.03, 1.0); nod(R, T, -3)


def _p_ow(R, T):
    _add(T, 'root', -9 * R.faces, 0, 0, 1.06, 0.93); nod(R, T, -9); raise_(R, T, arms(R), 16); raise_(R, T, tails(R), 14)
    raise_(R, T, ears(R), -10)


def _p_leap(R, T):
    _add(T, 'root', -6 * R.faces, 0, -34, 0.95, 1.07); raise_(R, T, arms(R), 18); raise_(R, T, tails(R), 12); nod(R, T, -6)
    for p in legs(R): _add(T, p.name, 10 * p.fwd * -R.faces)


def _p_cower(R, T):
    _add(T, 'root', -4 * R.faces, 0, 0, 1.07, 0.89); nod(R, T, 13); raise_(R, T, arms(R), -14); raise_(R, T, ears(R), -20)
    raise_(R, T, tails(R), -14)


def _p_wave(R, T):
    a = lead_arm(R)
    if a: raise_(R, T, [a], 12)
    nod(R, T, -3)


def _p_punch(R, T):
    a = lead_arm(R)
    if a: aim(R, T, a, 0 if R.faces > 0 else 180, 28); _add(T, a.name, 0, 0, 0, 1.14, 1.14)
    _add(T, 'root', 9 * R.faces, 14 * R.faces, 0, 1.03, 0.98); nod(R, T, 5)


def _p_sit(R, T):
    _add(T, 'root', 0, 0, 0, 1.05, 0.9); raise_(R, T, arms(R), -8)


def _p_shrug(R, T):
    raise_(R, T, arms(R), 9); nod(R, T, -4); _add(T, 'root', -2 * R.faces, 0, 0, 0.99, 1.02)
    if 'head' in R.parts: _add(T, 'head', 0, 0, 4)


def _p_rear(R, T):
    _add(T, 'root', -11 * R.faces, 0, -6, 0.98, 1.04); raise_(R, T, arms(R), 16); nod(R, T, -5); raise_(R, T, tails(R), 10)


def _p_proud(R, T):
    _add(T, 'root', -3 * R.faces, 0, 0, 1.0, 1.035); nod(R, T, -8); raise_(R, T, arms(R), -5)


def _p_plead(R, T):
    raise_(R, T, arms(R), 9); nod(R, T, -6); _add(T, 'root', 4 * R.faces, 0, 0, 0.98, 0.98)


POSES = {'cheer': _p_cheer, 'point': _p_point, 'hug': _p_hug, 'hips': _p_hips, 'sad': _p_sad, 'think': _p_think,
         'open': _p_open, 'ow': _p_ow, 'leap': _p_leap, 'cower': _p_cower, 'wave': _p_wave, 'punch': _p_punch,
         'sit': _p_sit, 'shrug': _p_shrug, 'rear': _p_rear, 'proud': _p_proud, 'plead': _p_plead}
ALIAS = {'radical': 'cheer', 'fingerguns': 'point', 'puppet': 'ow', 'grab': 'punch', 'present': 'open', 'crouch': 'cower',
         'hop': 'leap', 'happy-hop': 'leap', 'sniff': 'think', 'rest': None}


def pose_of(R, name):
    if CP.jointed(R):
        T = CP.pose_T(R, name); return T, None
    T = {}
    if isinstance(name, dict): _merge(T, name); return T, None
    if name in R.poses: _merge(T, R.poses[name]); return T, None
    name = ALIAS.get(name, name)
    if name in R.poses: _merge(T, R.poses[name])
    elif name in POSES: POSES[name](R, T)
    return T, None


# ---------------------------------------------------------------- faces
EMO = {
    # ---- the fourteen the shots have always used
    'joy': dict(pup=1.08, mopen=1.0, mood='smile'),
    'happy': dict(mopen=0.92, mood='smile'),
    'smile': dict(mopen=0.55, mood='smile'),
    'soft': dict(lid=0.22, mopen=0.42, mood='smile', nod=3),
    'smug': dict(lid=0.42, tilt=7, mopen=0.45, mood='smile', look=(0.55, 0.1), nod=-3, brow0=(0.35, 4, 0.15), brow1=(-0.12, 10, 0), mshape='smirk'),
    'angry': dict(lid=0.36, tilt=24, mopen=0.62, mood='frown', pup=0.85, nod=5, brow=(-0.22, 24, 0)),
    'shout': dict(lid=0.22, tilt=20, mopen=1.35, mood='frown', nod=-2, energy=1.15, brow=(-0.20, 26, 0), fx=['anger']),
    'sad': dict(lid=0.30, tilt=-22, mopen=0.45, mood='frown', pup=1.12, nod=8, droop=1.0, brow=(0.12, -22, 0.05), mshape='frown'),
    'uneasy': dict(lid=0.12, tilt=-13, mopen=0.36, mwide=1.08, mood='frown', pup=0.75, nod=2, brow=(0.18, -15, 0.05), fx=['sweat'], mshape='wavy'),
    'wow': dict(es=1.09, pup=0.62, mopen=1.22, mwide=0.74, mood='smile', nod=-5, brow=(0.50, 0, 0.35), mshape='o'),
    'flat': dict(lid=0.44, mopen=0.16, mood='flat', brow=(-0.25, 0, -0.04), mshape='flat'),
    'gross': dict(lid=0.5, tilt=-9, mopen=0.5, mood='frown', pup=0.8, nod=4, brow0=(-0.1, 14, 0), brow1=(0.3, -8, 0.1), fx=['gloom'], mshape='zigzag'),
    'pout': dict(lid=0.3, tilt=12, mopen=0.15, mwide=0.76, mood='frown', nod=4, brow=(-0.18, 16, 0), mshape='pout'),
    'cool': dict(lid=0.1, mopen=0.85, mood='smile'),
    # ---- and the rest of the range
    'grin': dict(mopen=0.8, mood='smile', brow=(0.3, 0, 0.25), mshape='grin'),
    'laugh': dict(happy=1, mopen=1.3, mood='smile', nod=-6, energy=1.15, brow=(0.42, -4, 0.3), fx=['tearjoy']),
    'excited': dict(es=1.08, pup=1.12, mopen=1.2, mood='smile', nod=-4, brow=(0.48, 0, 0.3), fx=['sparkle']),
    'starstruck': dict(es=1.08, mopen=1.15, mood='smile', nod=-5, eye='star', brow=(0.5, 0, 0.3)),
    'love': dict(mopen=0.9, mood='smile', eye='heart', fx=['blush'], brow=(0.4, -6, 0.3), nod=-2),
    'shy': dict(lid=0.25, mopen=0.3, mood='smile', look=(-0.5, 0.5), nod=7, fx=['blush'], brow=(0.15, -12, 0.05), mshape='smile'),
    'embarrassed': dict(lid=0.12, tilt=-10, mopen=0.3, mood='frown', look=(-0.6, 0.2), nod=4, fx=['blush', 'sweat'], brow=(0.2, -16, 0.05), mshape='wavy'),
    'proud': dict(lid=0.62, tilt=4, mopen=0.4, mood='smile', nod=-7, brow=(0.3, 2, 0.2), mshape='smile'),
    'smirk': dict(lid=0.36, tilt=6, mopen=0.4, mood='smile', look=(0.5, 0.0), brow0=(0.4, 2, 0.2), brow1=(-0.15, 12, 0), mshape='smirk'),
    'cheeky': dict(blink0=1, mopen=0.5, mood='smile', brow0=(-0.05, 8, 0), brow1=(0.4, 0, 0.2), mshape='tongue'),
    'wink': dict(blink0=1, mopen=0.9, mood='smile', brow0=(-0.05, 8, 0), brow1=(0.42, 0, 0.25)),
    'determined': dict(lid=0.2, tilt=17, mopen=0.4, mood='smile', pup=0.9, nod=4, brow=(-0.2, 22, 0), mshape='smirk'),
    'furious': dict(lid=0.3, tilt=28, mopen=0.9, mood='frown', pup=0.72, nod=6, brow=(-0.28, 30, 0), fx=['anger'], mshape='grit', energy=1.2),
    'annoyed': dict(lid=0.46, tilt=14, mopen=0.2, mood='frown', look=(0.4, -0.2), brow=(-0.24, 14, 0), mshape='flat'),
    'suspicious': dict(lid=0.5, low=0.35, tilt=8, mopen=0.2, mood='flat', look=(0.7, 0.0), brow0=(-0.22, 14, 0), brow1=(0.25, 0, 0.12), mshape='flat'),
    'bored': dict(lid=0.56, mopen=0.15, mood='flat', look=(0.3, 0.3), nod=5, brow=(-0.3, 0, -0.06), mshape='flat'),
    'sleepy': dict(lid=0.74, low=0.1, mopen=0.25, mood='flat', nod=10, droop=0.6, brow=(-0.05, -8, 0), mshape='o'),
    'thinking': dict(lid=0.2, mopen=0.2, mood='flat', look=(0.4, -0.7), nod=-3, brow0=(0.45, 0, 0.2), brow1=(-0.15, 10, 0), mshape='pout'),
    'confused': dict(tilt=-4, mopen=0.3, mood='frown', pup=0.85, nod=-2, brow0=(0.5, -4, 0.25), brow1=(-0.15, 12, 0), mshape='wavy'),
    'nervous': dict(lid=0.05, tilt=-12, pup=0.7, mopen=0.4, mood='frown', nod=2, brow=(0.25, -17, 0.08), fx=['sweat'], mshape='wavy'),
    'scared': dict(es=1.08, pup=0.52, tilt=-10, mopen=1.1, mwide=0.8, mood='frown', nod=-3, brow=(0.42, -20, 0.2), fx=['sweat'], mshape='zigzag'),
    'shocked': dict(es=1.13, pup=0.46, mopen=1.4, mwide=0.7, mood='smile', nod=-7, brow=(0.62, 0, 0.42), mshape='gasp'),
    'hurt': dict(mopen=1.0, mood='frown', nod=6, eye='gt', brow=(0.05, -18, 0), mshape='zigzag'),
    'ko': dict(mopen=0.4, mood='frown', nod=10, droop=1.0, eye='cross', brow=(0.1, -10, 0), mshape='wavy'),
    'dizzy': dict(mopen=0.5, mood='frown', nod=4, eye='spiral', brow=(0.15, -12, 0), mshape='wavy'),
    'gloom': dict(lid=0.46, tilt=-16, mopen=0.25, mood='frown', pup=1.05, nod=12, droop=1.0, brow=(0.05, -18, 0), fx=['gloom'], mshape='frown'),
    'cry': dict(lid=0.34, tilt=-22, mopen=0.8, mood='frown', pup=1.15, nod=9, droop=1.0, brow=(0.18, -26, 0.05), fx=['tears']),
    'bawl': dict(happy=1, mopen=1.4, mood='frown', nod=-8, droop=1.0, energy=1.2, brow=(0.3, -28, 0.1), fx=['bawl']),
    'plead': dict(es=1.12, pup=1.28, tilt=-12, mopen=0.3, mood='frown', nod=-4, brow=(0.3, -24, 0.12), fx=['sparkle'], mshape='wavy'),
    'disgust': dict(lid=0.5, tilt=-9, mopen=0.5, mood='frown', pup=0.8, nod=4, look=(-0.3, 0.3), brow0=(-0.12, 16, 0), brow1=(0.28, -6, 0.1), fx=['gloom'], mshape='tongue'),
    'scream': dict(es=1.1, pup=0.6, mopen=1.5, mood='smile', nod=-7, energy=1.25, brow=(0.56, -6, 0.38)),
    'yell': dict(lid=0.15, tilt=16, mopen=1.35, mood='smile', nod=-3, energy=1.15, brow=(-0.18, 22, 0)),
    'awe': dict(es=1.06, pup=1.2, mopen=0.6, mwide=0.8, mood='smile', nod=-6, brow=(0.5, -4, 0.32), fx=['sparkle'], mshape='o'),
    'giggle': dict(happy=1, mopen=0.7, mood='smile', nod=2, energy=1.1, brow=(0.35, -6, 0.22), fx=['blush']),
}
MOUTH = {'closed': (0.22, 1.0), 'small': (0.5, 1.0), 'ee': (0.72, 1.07), 'open': (1.0, 1.0), 'wide': (1.32, 1.0), 'o': (1.05, 0.68),
         'wavy': (0.3, 1.1), 'kiss': (0.5, 0.55), 'rest': (1.0, 1.0)}


def _flip_for(R, mood):
    M = R.mouth
    if not M or not M['flip'] or mood in (None, 'flat') or M['mood'] == 'flat': return 0.0
    return 1.0 if mood != M['mood'] else 0.0


def face_of(R, emo):
    """-> (T additions, S face state) for an emotion name (or a dict of the same keys)"""
    e = dict(EMO.get(emo, {})) if isinstance(emo, str) else dict(emo or {})
    if isinstance(emo, str) and emo in R.emo: e.update(R.emo[emo])
    T = {}; S = {}
    for k in ('lid', 'low', 'tilt', 'pup', 'es', 'look', 'brow', 'brow0', 'brow1', 'fx', 'eye', 'eye0', 'eye1', 'blink0', 'blink1'):
        if k in e: S[k] = e[k]
    if e.get('happy'): S['blink'] = 1.0; S['happy'] = True
    if e.get('mshape'): S['_mshape'] = e['mshape']
    S['m_open'] = e.get('mopen', 1.0); S['m_wide'] = e.get('mwide', 1.0); S['m_flip'] = _flip_for(R, e.get('mood'))
    if 'nod' in e: nod(R, T, e['nod'])
    if e.get('droop'):
        raise_(R, T, ears(R), -14 * e['droop']); raise_(R, T, tails(R), -8 * e['droop'])
    if 'T' in e: _merge(T, e['T'])
    S['_energy'] = e.get('energy', 1.0)
    return T, S


def mouth_state(R, cls, S):
    """lip shape class -> mouth warp, keeping the emotion's smile / frown"""
    f, g = MOUTH.get(cls, MOUTH['open'])
    en = S.get('_energy', 1.0)
    out = dict(S)
    out['m_open'] = f * (en if f > 0.6 else 1.0); out['m_wide'] = g
    return out


# ---------------------------------------------------------------- the per-frame performance
def _gest(R, T, name, beatf, ph, amp):
    """rap gestures: every two beats the arms snap to a new attitude"""
    a = arms(R)
    if not a: return
    b = (beatf + ph) / 2.0
    i = int(math.floor(b)); f = b - i
    k = smooth(clamp(f / 0.2))
    seed = sum(map(ord, name))
    def pick(n):
        h = AN._h('c%d' % seed, n)
        return int(h * 6) % 6
    def att(j, p, idx):
        s = 1 if idx % 2 == 0 else -1
        return ((16, 16), (20, -12), (-12, 20), (-16, -16), (22, 4), (4, 22))[j][idx % 2] * 1.0
    for idx, p in enumerate(a[:2]):
        v = lerp(att(pick(i - 1), p, idx), att(pick(i), p, idx), k) * amp
        _add(T, p.name, v * p.up)


def face_state(R, name, t, vox, emo, talk, look, show, T, S):
    """the face for this frame: emotion, blinks, lip-sync, gaze.  Adds the emotion's head / ear moves to T; -> S"""
    Te, Se = face_of(R, emo)
    _merge(T, Te); S.update(Se)
    sh = show or {}
    ev = sh.get('eyes')
    sym = S.get('eye') or S.get('eye0') or S.get('eye1')
    if ev == 'blink': S['blink'] = 1.0
    elif ev == 'happy': S['blink'] = 1.0; S['happy'] = True
    elif ev != 'open' and S.get('lid', 0) < 0.9 and not sym and AN.blinking(name, t): S['blink'] = 1.0
    if sym:                                                  # paper symbols instead of eyes: nothing else on them
        for k in ('lid', 'low', 'blink', 'tilt'): S.pop(k, None)
    cls = None
    if talk is True: cls = AN.vox_mouth(vox)
    elif isinstance(talk, str): cls = AN.speaking(talk, t)
    mv = sh.get('mouth')
    shape = S.pop('_mshape', None)
    if mv in MOUTH: S = mouth_state(R, mv, S); shape = None
    elif mv in ('smile', 'frown', 'flat', 'smirk', 'wavy', 'zigzag', 'cat', 'gasp', 'grit', 'grin', 'tongue', 'tri', 'pout'): shape = mv
    elif cls is not None and cls != 'closed': S = mouth_state(R, cls, S); shape = None
    elif cls == 'closed' and shape is None: S = mouth_state(R, cls, S)
    elif talk is not None and talk is not False and emo is None:
        S['m_open'] = 0.5                                   # singer between phrases: mouth eases shut
    if shape and R.mouth is not None: S['m_shape'] = shape   # a mouth cut from paper, while nothing is being said
    if cls is not None and cls not in ('closed',) and 'head' in R.parts:
        _add(T, 'head', 0, 0, 1.5)                          # tiny jaw bob with each syllable
    if look: S['look'] = look
    S['_t'] = t
    S.pop('_energy', None)
    return S


def make(R, name, t, beatf, vox, anim='idle', amp=1.0, ph=0.0, pose=None, emo=None, talk=None, look=None, show=None,
         bones=None, gest=True):
    """-> (T part transforms incl. optional 'root', S face state)"""
    if CP.jointed(R):
        return CP.make(R, name, t, beatf, vox, anim, amp, ph, pose, emo, talk, look, show, bones, gest)
    T = {}; S = {}
    bp = beatf + ph
    bi = math.floor(bp); bf = bp - bi
    s1 = math.sin(math.pi * bp); s2 = math.sin(2 * math.pi * bp)
    hit = math.exp(-bf * 5.0)
    has_pose = pose is not None
    if isinstance(pose, (tuple, list)) and pose and not isinstance(pose, dict):
        a, b, k = pose; k = clamp(k)
        Ta, _ = pose_of(R, a) if a else ({}, None); Tb, _ = pose_of(R, b) if b else ({}, None)
        _merge(T, Ta, 1 - k); _merge(T, Tb, k)
    elif pose is not None:
        Tp, _ = pose_of(R, pose); _merge(T, Tp)
    pn = pose if isinstance(pose, str) else None
    A = arms(R); TL = tails(R); HR = hairs(R); ER = ears(R); WG = wings(R); LG = legs(R)
    fc = R.faces
    lag = math.sin(math.pi * (bp - 0.22)); lag2 = math.sin(math.pi * (bp - 0.4))
    if anim == 'rap':
        nod(R, T, 4.5 * amp * s1 * 1.0 + 3.0 * amp * hit)
        if 'head' in R.parts: _add(T, 'head', 0, 0, 3.0 * amp * hit)
        if not has_pose and gest: _gest(R, T, name, beatf, ph, amp)
        for p in A: _add(T, p.name, 5 * amp * hit * p.up)
        for p in TL: _add(T, p.name, 10 * amp * lag)
        for p in HR: _add(T, p.name, -3.5 * amp * lag2, 0, 0, 1.0, 1 + 0.03 * amp * hit)
        for p in ER: _add(T, p.name, -7 * amp * hit * p.up)
        for i, p in enumerate(LG): _add(T, p.name, 5 * amp * s1 * (1 if i % 2 == 0 else -1))
        for p in WG: _add(T, p.name, 6 * amp * hit * p.up)
    elif anim == 'bounce':
        up = abs(s1)
        for p in A: _add(T, p.name, 13 * amp * up * p.up)
        nod(R, T, -3.5 * amp * up)
        for p in TL: _add(T, p.name, 12 * amp * abs(lag) * p.up)
        for p in HR: _add(T, p.name, 3 * amp * lag2, 0, 0, 1.0, 1 + 0.04 * amp * up)
        for p in ER: _add(T, p.name, 8 * amp * up * p.up)
        for i, p in enumerate(LG): _add(T, p.name, 6 * amp * up * (1 if i % 2 == 0 else -1))
        for p in WG: _add(T, p.name, 10 * amp * up * p.up)
    elif anim in ('idle', 'nod', 'still'):
        nod(R, T, (2.0 if anim != 'nod' else 6.0) * amp * s1)
        for i, p in enumerate(A): _add(T, p.name, 2.5 * amp * math.sin(t * 1.7 + i))
        for p in TL: _add(T, p.name, 6 * amp * math.sin(t * 2.2 + ph * 3))
        for p in HR: _add(T, p.name, 1.5 * amp * math.sin(t * 1.4 + ph))
        for p in ER: _add(T, p.name, -6 * p.up * max(0, math.sin(t * 1.3 + ph * 5)) ** 6)
        for p in WG: _add(T, p.name, 2.5 * math.sin(t * 2.0 + ph))
    elif anim == 'float':
        for i, p in enumerate(A): _add(T, p.name, 9 * math.sin(t * 2.4 + i * 1.3))
        for i, p in enumerate(LG): _add(T, p.name, 8 * math.sin(t * 2.8 + i * 0.9))
        for p in TL: _add(T, p.name, 10 * math.sin(t * 2.5))
        for p in WG: _add(T, p.name, 16 * math.sin(t * 15) * p.up)
        for p in HR: _add(T, p.name, 3 * math.sin(t * 2.0 + 1))
        nod(R, T, 3 * math.sin(t * 1.5))
    elif anim in ('trot', 'walk', 'run'):
        a_ = (beatf + ph) * math.pi * 2 if anim != 'trot' else t * 9 + ph * 6
        for i, p in enumerate(A + LG): _add(T, p.name, 13 * amp * math.sin(a_ + i * math.pi))
        for p in TL: _add(T, p.name, 9 * math.sin(a_ - 0.6))
        for p in HR: _add(T, p.name, 3 * math.sin(a_ - 0.9))
        nod(R, T, 3 * math.sin(a_ * 2))
    elif anim == 'sad':
        if not has_pose: _p_sad(R, T)
        nod(R, T, 1.5 * math.sin(t * 1.3))
        for p in TL: _add(T, p.name, 2 * math.sin(t * 1.2))
    elif anim in ('shake', 'tremble'):
        if 'head' in R.parts: _add(T, 'head', 2.2 * math.sin(t * 40))
        for i, p in enumerate(A): _add(T, p.name, 3.5 * math.sin(t * 37 + i * 2))
        for p in TL: _add(T, p.name, 5 * math.sin(t * 33))
        for p in ER: _add(T, p.name, 5 * math.sin(t * 45))
    wv = (show or {}).get('wing')
    if wv == 'fold': raise_(R, T, WG, -13)
    elif wv == 'open': raise_(R, T, WG, 4)
    if pn == 'wave':
        a = lead_arm(R)
        if a: _add(T, a.name, 11 * math.sin(t * 11))
    fn = getattr(R, 'animate', None)
    if fn: fn(T, S, dict(t=t, beatf=bp, s1=s1, s2=s2, hit=hit, vox=vox, anim=anim, amp=amp, pose=pn, emo=emo))

    S = face_state(R, name, t, vox, emo, talk, look, show, T, S)
    if bones:
        for n, v in bones.items():
            if n in R.parts or n == 'root': _merge(T, {n: v})
    # soft zones (ears, hair, tail tips drawn into the body) only bend so far before the paper would tear
    for p in R.order:
        if p.is_piece or p.name == 'head' or p.name not in T: continue
        lim = R.meta.get('soft_max', {}).get(p.name, 15.0)
        T[p.name][0] = clamp(T[p.name][0], -lim, lim)
    return T, S
