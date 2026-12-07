"""Shot registry, camera, reusable backgrounds and composite gags shared by all rounds."""
import math
from engine import *
from kit import *
import kit

A = audio()
SHOTS = []


class Shot:
    def __init__(self, t0, t1, fn, opts):
        self.t0, self.t1, self.fn, self.opts = t0, t1, fn, opts
        self.name = fn.__name__


def shot(t0, t1, **opts):
    def deco(fn):
        SHOTS.append(Shot(t0, t1, fn, opts)); return fn
    return deco


def cut_time(i):
    """shot start for lyric line i: nearest half-beat that does not lag the vocal"""
    t = L(i)['t0']
    c = A.snap(t - 0.05, 2)
    if c > t + 0.03: c = A.beat_time(round(A.beat(t - 0.05) * 2 - 1) / 2)
    if c < t - 0.45: c = t - 0.12
    return c


def line(i, end=None, start=None, **opts):
    """register a shot covering lyric line i (until the next line's cut unless `end`)"""
    t0 = cut_time(i) if start is None else start
    if end is None:
        end = cut_time(i + 1) if i + 1 < len(LINES) else L(i)['t1'] + 1
    opts['line'] = i
    return shot(t0, end, **opts)


_WARNED = set()


def at(G, i, word, nth=0, end=False):
    """shot-relative time of a lyric word (falls back to mid-line, with a warning, if the word is not found)"""
    try:
        return wt(i, word, nth, end) - G.t0
    except KeyError:
        if (i, word, nth) not in _WARNED:
            _WARNED.add((i, word, nth)); print('WARN no word', i, word, nth, [w['w'] for w in L(i)['words']])
        return (L(i)['t0'] + L(i)['t1']) / 2 - G.t0


def prop(G, name, x, y, h, rot=0.0, anchor=(0.5, 1.0), alpha=1.0, flip=False, cam_=True, s_=1.0):
    """draw one of the code-drawn props (props/*.svg)"""
    if s_ <= 0.001: return
    G.spr(sprite(name), x, y, h=h * s_, rot=rot, anchor=anchor, alpha=alpha, flip=flip, cam=cam_)


def card(G, top, name, col, col2, u, sub=None):
    """full-screen round title card"""
    G.rays(col, col2, n=16, rot=G.t * 0.06, dark=150)
    speedlines(G, alpha=0.25)
    big(G, top, 640, 215, 120, u, 0.05, fill='#ffffff', rot=-4, shake=10)
    big(G, name, 640, 400, 170, u, 0.3, grad=('#fff06a', '#ff9f1c'), rot=-3, shake=14)
    if sub: label(G, sub, 640, 560, 40, u, 0.6, bg='#ffffff')


# ------------------------------------------------------------------ camera
def cam(G, z0=1.0, z1=1.07, cx=W / 2, cy=H / 2, cx1=None, cy1=None, rot=0.0, rot1=None, pulse=0.03, punch=0.05, sway=3.0,
        shake=0.0, ease=None):
    u, d = G.u, max(G.d, 1e-3)
    k = u / d
    if ease: k = ease(k)
    z = lerp(z0, z1, k) * (1 + pulse * G.pulse) * (1 + punch * math.exp(-u * 13))
    x = lerp(cx, cx if cx1 is None else cx1, k); y = lerp(cy, cy if cy1 is None else cy1, k)
    r = lerp(rot, rot if rot1 is None else rot1, k) + math.sin(G.t * 0.9) * 0.35
    dx = math.sin(G.t * 1.3) * sway; dy = math.cos(G.t * 1.1) * sway * 0.6
    if shake > 0:
        rr = rng(G.fi * 5 + 3); dx += rr.uniform(-shake, shake); dy += rr.uniform(-shake, shake)
    G.set_cam(z, x, y, r, dx, dy)


def impact(G, t0, amt=14, dur=0.35):
    """extra camera shake + chroma split starting at shot-relative time t0"""
    a = G.u - t0
    if 0 <= a < dur:
        k = (1 - a / dur) ** 2
        rr = rng(G.fi * 11 + 5)
        G.cam = m_t(rr.uniform(-amt, amt) * k, rr.uniform(-amt, amt) * k) @ G.cam
        G.post['chroma'] = max(G.post.get('chroma', 0), 7 * k)


def flash_at(G, t0, k=0.6, dur=0.18, color='#ffffff'):
    a = G.u - t0
    if 0 <= a < dur: G.post['flash'] = (max(G.post.get('flash', (0,))[0], k * (1 - a / dur)), color)


# ------------------------------------------------------------------ backgrounds
MRAY = [('#6a2bb8', '#52209a'), ('#0fb5a6', '#0a968b'), ('#3b2a9c', '#2b1d7a'), ('#c2267f', '#a31a69')]
PRAY = [('#47c8ff', '#7fdcff'), ('#ffe14d', '#fff3a0'), ('#7ce0b0', '#a6f0cc'), ('#b48cff', '#cdb2ff')]


def fireflies(G, n=22, seed=4, color='#fff36b', area=(0, 250, W, 620), cam_=True):
    r = rng(seed)
    for i in range(n):
        x = r.uniform(area[0], area[2]); y = r.uniform(area[1], area[3]); ph = r.uniform(0, 6); sp = r.uniform(0.3, 1.0)
        xx = x + math.sin(G.t * sp + ph) * 40; yy = y + math.cos(G.t * sp * 0.7 + ph) * 22
        b = 0.5 + 0.5 * math.sin(G.t * 2.2 * sp + ph * 3)
        if b > 0.15:
            G.glow(xx, yy, 16, color, 0.55 * b, cam=cam_)
            G.circle(xx, yy, 2.2, '#ffffff', alpha=b, cam=cam_)


def balloons_up(G, n=9, seed=5, speed=70, size=90, k=1.0, cam_=True, chars=('🎈',)):
    r = rng(seed)
    for i in range(n):
        x = r.uniform(40, W - 40); ph = r.uniform(0, 1); sp = r.uniform(0.6, 1.4) * speed; sz = size * r.uniform(0.6, 1.2)
        span = H + 2 * sz
        y = H + sz - ((ph * span + sp * G.t) % span)
        G.em(chars[i % len(chars)], x + math.sin(G.t * 0.8 + ph * 6) * 20, y, sz, rot=math.sin(G.t + ph * 9) * 8, alpha=k, cam=cam_)


def bgM(G, k=0, rot_speed=0.02):
    """Mabel backdrops"""
    if k == 0:
        G.image('gf_dusk'); fireflies(G)
    elif k == 5:
        G.image('gf_night'); fireflies(G, 14, 9, '#9ff6ff')
    else:
        c1, c2 = MRAY[(k - 1) % 4]
        G.rays(c1, c2, n=14, rot=G.t * rot_speed, cy=400)
        sparkles(G, 18, seed=k, size=12, k=0.9)


def bgP(G, k=0, rot_speed=-0.02):
    """Pinkie backdrops"""
    if k == 0:
        G.image('pony_day'); balloons_up(G, 7, 3, 55, 70, cam_=True)
    else:
        c1, c2 = PRAY[(k - 1) % 4]
        G.rays(c1, c2, n=14, rot=G.t * rot_speed, cy=400, dark=175)
        confetti_rain(G, 46, seed=k + 20, size=8, speed=170, t0=G.t0 - 4)


def spot(G, x, y, r0=170, r1=520, lo=40):
    G.f[...] = cv2.multiply(G.f, E._radial(int(x / 8) * 8, int(y / 8) * 8, int(r0), int(r1), int(lo)), scale=1 / 255.0)


# ------------------------------------------------------------------ rapper shots
def other_side(who): return 'pinkie' if who == 'mabel' else 'mabel'


def rapper(G, who, layout=0, bg=None, big_=None, opp=True, crew=(), z=(1.0, 1.08), anim='rap', amp=1.0, h=None,
           x=None, y=640):
    """generic performance shot. layout 0 centre, 1 own side + opponent small, 2 close-up, 3 with crew"""
    u = G.u
    face = 1 if who == 'mabel' else -1
    if bg is None: bg = (G.shot_idx % 5)
    if layout == 2:
        cam(G, z[0] * 1.02, z[1] * 1.06, rot=-3 * face, rot1=2 * face)
    else:
        cam(G, z[0], z[1])
    (bgM if who == 'mabel' else bgP)(G, bg)
    if layout == 0:
        actor(G, who, x or W / 2, y, h or 500, u, face=face, anim=anim, amp=amp, enter='pop')
    elif layout == 1:
        ox = 1010 if who == 'mabel' else 270
        if opp: actor(G, other_side(who), ox, y - 20, 300, u, face=-face, anim='idle', dark=0.85)
        actor(G, who, x or (400 if who == 'mabel' else 880), y, h or 520, u, face=face, anim=anim, amp=amp,
              enter='left' if who == 'mabel' else 'right', edur=0.22)
    elif layout == 2:
        actor(G, who, x or (W / 2 - 40 * face), y + 330, h or 980, u, face=face, anim=anim, amp=amp * 0.6, shadow=False)
    elif layout == 3:
        n = len(crew)
        for k, c in enumerate(crew):
            cx_ = (W / 2) + (k - (n - 1) / 2) * (760 / max(n - 1, 1)) if n > 1 else W / 2 + 260
            actor(G, c, cx_, y - 40, 300 if c not in ('waddles', 'gummy', 'spike', 'gnome') else 190, u, face=face, anim='bounce', amp=0.5,
                  ph=k * 0.5, enter='bottom', t0=0.05 * k, dark=0.92)
        actor(G, who, x or W / 2, y + 10, h or 470, u, face=face, anim=anim, amp=amp)


# ------------------------------------------------------------------ composite gags
def cheese(G, x, y, size=220, u=1e3, t0=0.0, mood='smug', face=1, enter='pop', rot=0.0, cam_=True):
    """Cheese Sandwich, the other party pony"""
    return actor(G, 'cheese', x, y, size * 1.3, u, face=face, enter=enter, t0=t0, rot=rot, cam=cam_, anim='idle' if mood == 'sad' else 'bounce',
                 amp=0.6, emo={'smug': 'smug', 'sad': 'sad', 'happy': 'joy'}[mood], pose='sad' if mood == 'sad' else None)


def sticker(G, x, y, r, rot=0.0, cam_=True, s_=1.0):
    r *= s_
    if r <= 0.5: return
    G.circle(x + r * 0.06, y + r * 0.08, r * 1.02, '#000000', alpha=0.25, cam=cam_)
    G.circle(x, y, r, '#ffffff', cam=cam_, outline=INK, ow=max(2, r * 0.07))
    G.circle(x, y, r * 0.8, '#ffe3ef', cam=cam_, outline='#ff4fa3', ow=max(2, r * 0.07))
    G.em('🍓', x, y - r * 0.02, r * 1.15, rot=rot, cam=cam_)


def cannon(G, x, y, h=260, face=1, fire=None, cam_=True, rot=0.0, n=120, seed=40):
    """party cannon with base at (x,y). fire = shot-relative time of the blast (or list of times)"""
    s = sprite('party_cannon')
    kick = 0.0
    fires = [] if fire is None else (fire if isinstance(fire, (list, tuple)) else [fire])
    for ft in fires:
        a = G.u - ft
        if 0 <= a < 0.5: kick = max(kick, math.exp(-a * 9))
    G.spr(s, x - face * kick * 34, y, h=h, flip=(face < 0), rot=rot - face * kick * 9, cam=cam_, anchor=(0.45, 0.98))
    mx = x + face * h * 0.72; my = y - h * 0.86
    for k, ft in enumerate(fires):
        a = G.u - ft
        if a < 0: continue
        if a < 0.14: G.glow(mx, my, 240 * (1 - a / 0.14) + 60, '#fff6c0', 0.9, cam=cam_)
        a0, a1 = (-80, -10) if face > 0 else (-170, -100)
        confetti_burst(G, G.t0 + ft, mx, my, n=n, seed=seed + k, speed=1500, a0=a0, a1=a1, cam=cam_, life=3.2, size=12)
    return mx, my


def cage(G, x0, y0, x1, y1, lift=0.0, n=9, color='#3a3f4f', cam_=True):
    dy = -lift * (y1 - y0 + 80)
    G.rect(x0 - 14, y0 - 22 + dy, x1 + 14, y0 + dy, color, cam=cam_, r=8, outline=INK, ow=4)
    for i in range(n):
        x = lerp(x0, x1, i / (n - 1))
        G.line([(x, y0 + dy), (x, y1 + dy)], INK, 15, cam=cam_); G.line([(x, y0 + dy), (x, y1 + dy)], '#9aa3b2', 8, cam=cam_)
    G.rect(x0 - 14, y1 + dy, x1 + 14, y1 + 20 + dy, color, cam=cam_, r=8, outline=INK, ow=4)


def meter(G, x, y, w, h, k, label_=None, cam_=False, col=None):
    k = clamp(k, 0, 1.0)
    G.rect(x - 6, y - 6, x + w + 6, y + h + 6, INK, cam=cam_, r=h * 0.5 + 6)
    G.rect(x, y, x + w, y + h, '#2b2140', cam=cam_, r=h * 0.5)
    c = col or (mix('#59d96b', '#ffe14d', clamp(k * 2)) if k < 0.5 else mix('#ffe14d', '#ff2d55', clamp(k * 2 - 1)))
    if k > 0.02: G.rect(x + 4, y + 4, x + 4 + (w - 8) * k, y + h - 4, c, cam=cam_, r=h * 0.5 - 4)
    if label_: G.txt(label_, x + w / 2, y - h * 0.9, h * 1.0, font='anton', fill='#ffffff', stroke=INK, sw=0.16, cam=cam_)


def clipboard(G, x, y, w, h, title, rows, u, t0=0.0, rot=-4, cam_=False, step=0.22):
    s_ = pop(u, t0)
    if s_ <= 0: return
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)

    def P(px, py): return (x + (px * c - py * s) * s_, y + (px * s + py * c) * s_)
    G.poly([P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)], '#b98a4a', cam=cam_, outline=INK, ow=6)
    G.poly([P(-w / 2 + 18, -h / 2 + 34), P(w / 2 - 18, -h / 2 + 34), P(w / 2 - 18, h / 2 - 18), P(-w / 2 + 18, h / 2 - 18)], '#fffdf5', cam=cam_)
    G.poly([P(-60, -h / 2 - 16), P(60, -h / 2 - 16), P(60, -h / 2 + 26), P(-60, -h / 2 + 26)], '#9aa3b2', cam=cam_, outline=INK, ow=5)
    tx, ty = P(0, -h / 2 + 70)
    G.txt(title, tx, ty, 34 * s_, rot=rot, font='anton', fill='#e11d48', stroke=None, sw=0, cam=cam_)
    for k, row in enumerate(rows):
        if u < t0 + 0.25 + k * step: break
        rx, ry = P(-w / 2 + 44, -h / 2 + 122 + k * 44)
        G.txt(row, rx, ry, 27 * s_, rot=rot, font='marker', fill=INK, stroke=None, sw=0, cam=cam_, anchor=(0.0, 0.5))


def rec_frame(G, x0, y0, x1, y1, cam_=False, label_='CAM 01'):
    G.rect(x0, y0, x1, y1, '#000000', alpha=0.0, cam=cam_)
    for (ax, ay, sx, sy) in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
        G.line([(ax + sx * 60, ay), (ax, ay), (ax, ay + sy * 60)], '#ffffff', 6, cam=cam_)
    if int(G.t * 2) % 2 == 0: G.circle(x0 + 34, y0 + 36, 11, '#ff2d55', cam=cam_)
    G.txt('REC', x0 + 56, y0 + 36, 30, font='anton', fill='#ffffff', stroke=INK, sw=0.12, cam=cam_, anchor=(0, 0.5))
    G.txt(label_, x1 - 24, y1 - 30, 26, font='anton', fill='#ffffff', stroke=INK, sw=0.12, cam=cam_, anchor=(1, 0.5))


def scanlines(G, k=0.25):
    G.f[::4] = cv2.convertScaleAbs(G.f[::4], alpha=1 - k)


def zzz(G, x, y, cam_=True, n=3):
    for i in range(n):
        ph = (G.t * 0.6 + i / n) % 1.0
        G.txt('Z', x + ph * 90 + i * 8, y - ph * 130, 30 + ph * 46, rot=-12 + ph * 20, alpha=math.sin(math.pi * ph), font='lucky', fill='#ffffff',
              stroke=INK, sw=0.14, cam=cam_)


def hearts_float(G, x, y, n=7, seed=3, spread=160, rise=220, size=44, cam_=True, chars=('💖', '❤️', '💕')):
    r = rng(seed)
    for i in range(n):
        ph = (G.t * r.uniform(0.35, 0.7) + r.uniform(0, 1)) % 1.0
        xx = x + r.uniform(-spread, spread) + math.sin(G.t * 2 + i) * 12
        ch = chars[i % len(chars)]
        try:
            G.em(ch, xx, y - ph * rise, size * (0.6 + 0.6 * math.sin(math.pi * ph)), alpha=math.sin(math.pi * ph), cam=cam_)
        except KeyError:
            G.em('💖', xx, y - ph * rise, size * (0.6 + 0.6 * math.sin(math.pi * ph)), alpha=math.sin(math.pi * ph), cam=cam_)


def haha(G, n=7, seed=2, area=(80, 80, W - 80, 420), u=1e3, t0=0.0, step=0.12, fill='#ffe14d', txt='HA', size=70, cam_=False,
         alpha=1.0, gray=False):
    r = rng(seed)
    for i in range(n):
        x = r.uniform(area[0], area[2]); y = r.uniform(area[1], area[3]); rot = r.uniform(-22, 22); sz = size * r.uniform(0.7, 1.3)
        s_ = pop(u, t0 + i * step, 0.2)
        if s_ <= 0: continue
        wob = 1 + 0.08 * math.sin(G.t * 9 + i)
        G.txt(txt + ('!' if i % 2 else ''), x, y, sz, rot=rot, s_=s_ * wob, font='lucky', fill='#9aa0aa' if gray else fill, stroke=INK,
              sw=0.12, alpha=alpha, cam=cam_)


def rainbow_arc(G, cx, cy, r, w=16, a0=180, a1=360, k=1.0, cam_=True, alpha=1.0):
    """partial rainbow arc (k = draw progress)"""
    a1 = lerp(a0, a1, clamp(k))
    for i, c in enumerate(RAINBOW):
        rr = r - i * w
        G.ellipse(cx, cy, rr, rr, c, alpha=alpha, cam=cam_, w=w + 1.5, a0=a0, a1=a1)


def tape(G, txt, y=70, col='#ffe14d', fg=INK, u=1e3, t0=0.0, size=40, rot=-2, x=W / 2):
    """caption tape (e.g. 'FLASHBACK') sliding in from the left"""
    k = ease_out(ramp(u, t0, 0.25))
    if k <= 0: return
    plate(G, txt, lerp(-400, x, k), y, size, rot=rot, bg=col, fg=fg, font='anton', radius=0.12)


def bars(G, k=1.0): G.post['letterbox'] = max(G.post.get('letterbox', 0), k)


# ------------------------------------------------------------------ more helpers
def lm(name, anchor, x, y, h, face=1, pose='rest'):
    """static position of a rig anchor (prefer the Act returned by actor())"""
    return rig_pt(name, anchor, x, y, h, face, pose)


def split(G, drawL, drawR, xt=720, xb=560, w=10, color='#ffffff'):
    """diagonal split-screen; each side draws its own background/actors (and sets its own camera)"""
    drawL(G); left = G.f.copy()
    G.set_cam(); drawR(G)
    mask = np.zeros((PH, PW), np.uint8)
    cv2.fillPoly(mask, [np.array([[0, 0], [int(xt * RS), 0], [int(xb * RS), PH], [0, PH]], np.int32)], 255, cv2.LINE_AA)
    cv2.copyTo(left, mask, G.f)
    G.set_cam()
    G.line([(xt, -10), (xb, H + 10)], INK, w + 10, cam=False); G.line([(xt, -10), (xb, H + 10)], color, w, cam=False)


def arrow(G, x0, y0, x1, y1, color='#ffe14d', w=12, u=None, t0=0.0, cam_=False, head=34):
    k = 1.0 if u is None else ease_out(ramp(u, t0, 0.2))
    if k <= 0: return
    xe, ye = lerp(x0, x1, k), lerp(y0, y1, k)
    a = math.atan2(y1 - y0, x1 - x0); c, s = math.cos(a), math.sin(a)
    bx, by = xe - c * head * 0.8, ye - s * head * 0.8
    G.line([(x0, y0), (bx, by)], INK, w + 8, cam=cam_)
    tri = [(xe, ye), (bx - s * head * 0.6, by + c * head * 0.6), (bx + s * head * 0.6, by - c * head * 0.6)]
    G.poly(tri, color, cam=cam_, outline=INK, ow=5)
    G.line([(x0, y0), (bx, by)], color, w, cam=cam_)


def strike(G, x, y, w, u=None, t0=0.0, color='#e11d48', th=12, rot=-4.0, cam_=False):
    """animated strike-through line across a word or label centred at (x, y)"""
    k = 1.0 if u is None else ease_out(ramp(u, t0, 0.18))
    if k <= 0: return
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)
    x0, y0 = x - w / 2 * c, y - w / 2 * s; x1, y1 = x0 + w * k * c, y0 + w * k * s
    G.line([(x0, y0), (x1, y1)], INK, th + 8, cam=cam_); G.line([(x0, y0), (x1, y1)], color, th, cam=cam_)


def orbit(G, chars, cx, cy, rx, ry, size=70, speed=0.25, u=1e3, t0=0.0, step=0.06, cam_=True, ph=0.0):
    n = len(chars)
    for i, ch in enumerate(chars):
        s_ = pop(u, t0 + i * step)
        if s_ <= 0: continue
        a = 2 * math.pi * (i / n + G.t * speed + ph)
        G.em(ch, cx + rx * math.cos(a), cy + ry * math.sin(a), size * s_, rot=math.sin(G.t * 3 + i) * 12, cam=cam_)


def numtag(G, txt, x, y, r=26, u=1e3, t0=0.0, color='#ffe14d', cam_=True, fg=INK):
    s_ = pop(u, t0)
    if s_ <= 0: return
    G.circle(x, y, r * s_, color, cam=cam_, outline=INK, ow=5)
    G.txt(txt, x, y + 1, r * 1.25, s_=s_, font='lucky', fill=fg, stroke=None, sw=0, cam=cam_)


def arc_text(G, txt, cx, cy, r, a0, a1, size, colors, u=1e3, t0=0.0, step=0.04, cam_=False, font='lucky'):
    n = len(txt)
    for i, ch in enumerate(txt):
        if ch == ' ': continue
        s_ = pop(u, t0 + i * step, 0.2)
        if s_ <= 0: continue
        a = math.radians(lerp(a0, a1, i / max(1, n - 1)))
        G.txt(ch, cx + r * math.cos(a), cy + r * math.sin(a), size, rot=math.degrees(a) + 90, s_=s_, font=font, fill=colors[i % len(colors)],
              stroke=INK, sw=0.12, stroke2='#ffffff', sw2=0.05, cam=cam_)


def v_bites(n):
    def fn(s):
        img = s.mips[0].copy(); h, w = img.shape[:2]
        spots = [(0.93, 0.3), (0.80, 0.78), (0.62, 0.2), (0.45, 0.8), (0.27, 0.3), (0.1, 0.7), (0.5, 0.5), (0.3, 0.75), (0.7, 0.5)]
        for k in range(min(n, len(spots))):
            for j in range(3):
                cv2.circle(img, (int(w * spots[k][0] + (j - 1) * h * 0.1), int(h * spots[k][1] + abs(j - 1) * h * 0.06)), int(h * 0.17),
                           (0, 0, 0, 0), -1, cv2.LINE_AA)
        return E.Sprite(img, s.lh, s.anchor, s.pad)
    return ('bites', n), fn


def eyes_dark(G, x, y, s=26, u=1e3, t0=0.0, color='#fff36b', cam_=True, slit=True):
    k = pop(u, t0, 0.2)
    if k <= 0: return
    bl = 0.15 if (math.sin(G.t * 1.7 + x) > 0.96) else 1.0
    for dx in (-1.6, 1.6):
        G.glow(x + dx * s, y, s * 3, color, 0.45, cam=cam_)
        G.ellipse(x + dx * s, y, s * k, s * 0.62 * k * bl, color, cam=cam_)
        if slit: G.ellipse(x + dx * s, y, s * 0.16 * k, s * 0.5 * k * bl, '#111111', cam=cam_)


def poof(G, x, y, t0, size=160, cam_=True):
    a = G.u - t0
    if 0 <= a < 0.4: G.em('💨', x, y - a * 60, size * (0.6 + a * 1.6), alpha=1 - a / 0.4, cam=cam_)
