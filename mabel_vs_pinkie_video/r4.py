"""Final Round (Pinkie) — lyric lines 95..139, the party-cannon blast and the outro"""
from base import *
from r3 import guest

BLAST = 415.11
FRIENDS = ['twilight', 'rainbow', 'applejack', 'rarity', 'fluttershy']
BLUE, YEL = '#7fd4f5', '#fff06a'


def balloon(G, x, y, r, col, cam_=True, alpha=1.0, sway=0.0):
    """code-drawn party balloon (same shapes as Pinkie's cutie mark)"""
    G.line([(x, y + r * 1.15), (x + sway * 0.4, y + r * 2.0), (x - sway * 0.2, y + r * 2.9)], INK, max(2, r * 0.07), alpha=alpha, cam=cam_)
    G.ellipse(x, y, r * 0.86, r * 1.08, INK, alpha=alpha, cam=cam_)
    G.ellipse(x, y, r * 0.86 - 4, r * 1.08 - 4, col, alpha=alpha, cam=cam_)
    G.poly([(x - r * 0.16, y + r * 1.2), (x + r * 0.16, y + r * 1.2), (x, y + r * 1.0)], col, alpha=alpha, cam=cam_, outline=INK, ow=3)
    G.ellipse(x - r * 0.3, y - r * 0.4, r * 0.16, r * 0.3, '#ffffff', alpha=0.7 * alpha, cam=cam_, rot=25)


def gift(G, x, y, w, h, col='#ff5fb0', rib='#fff06a', lid=0.0, cam_=True):
    """present with base centre at (x,y); lid 0..1 flips the lid off"""
    G.rect(x - w / 2, y - h, x + w / 2, y, col, cam=cam_, r=10, outline=INK, ow=6)
    G.rect(x - w * 0.09, y - h, x + w * 0.09, y, rib, cam=cam_, outline=INK, ow=4)
    ly = y - h - lid * h * 1.6; lx = x + lid * w * 0.9; a = lid * 50
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a))

    def P(px, py): return (lx + px * c - py * s, ly + px * s + py * c)
    G.poly([P(-w * 0.56, -h * 0.24), P(w * 0.56, -h * 0.24), P(w * 0.56, 0), P(-w * 0.56, 0)], mix(col, '#ffffff', 0.2), cam=cam_, outline=INK, ow=6)
    G.poly([P(-w * 0.1, -h * 0.24), P(w * 0.1, -h * 0.24), P(w * 0.1, 0), P(-w * 0.1, 0)], rib, cam=cam_, outline=INK, ow=4)
    bx, by = P(0, -h * 0.24)
    G.ellipse(bx - w * 0.14, by - h * 0.1, w * 0.14, h * 0.11, rib, cam=cam_, rot=a - 20); G.ellipse(bx + w * 0.14, by - h * 0.1, w * 0.14, h * 0.11, rib, cam=cam_, rot=a + 20)


def panel(G, x, y, w, h, col, s_=1.0, rot=0.0, cam_=False):
    """comic panel plate centred at (x,y)"""
    if s_ <= 0: return
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)

    def P(px, py): return (x + (px * c - py * s) * s_, y + (px * s + py * c) * s_)
    G.poly([P(-w / 2 + 8, -h / 2 + 10), P(w / 2 + 8, -h / 2 + 10), P(w / 2 + 8, h / 2 + 10), P(-w / 2 + 8, h / 2 + 10)], INK, alpha=0.45, cam=cam_)
    G.poly([P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)], col, cam=cam_, outline='#ffffff', ow=9)
    G.line([P(-w / 2 - 5, -h / 2 - 5), P(w / 2 + 5, -h / 2 - 5), P(w / 2 + 5, h / 2 + 5), P(-w / 2 - 5, h / 2 + 5)], INK, 4, cam=cam_, closed=True)


def rain(G, x0, x1, y0, y1, n=40, seed=3, color='#9fc4ff', cam_=True, alpha=0.8):
    r = rng(seed)
    for i in range(n):
        x = r.uniform(x0, x1); ph = (r.uniform(0, 1) + G.t * r.uniform(1.6, 2.4)) % 1.0
        y = lerp(y0, y1, ph)
        G.line([(x, y), (x - 6, y + 26)], color, 4, alpha=alpha * (1 - ph * 0.5), cam=cam_)


def crowd(G, names, xs, y, h, u, t0=0.0, step=0.06, face=1, anim='bounce', emo='joy', enter='bottom', cam_=True, dark=1.0, small=1.0, **kw):
    """row of supporting rigs. xs = list of x or (x0, x1)"""
    n = len(names)
    out = []
    for k, c in enumerate(names):
        x = xs[k] if isinstance(xs, list) else lerp(xs[0], xs[1], k / max(1, n - 1))
        hh = h * {'waddles': 0.5, 'gummy': 0.36, 'spike': 0.5, 'gnome': 0.5, 'bill': 0.6, 'stan': 1.16, 'ford': 1.16, 'robbie': 1.1,
                  'dipper': 1.0, 'cooldipper': 1.0, 'mabel': 1.0}.get(c, 0.92) * small
        f = face if not isinstance(face, (list, tuple)) else face[k]
        e_ = ent(emo, ('joy', 'laugh', 'excited', 'grin', 'wink', 'happy', 'love')[k % 7]) if emo == 'joy' else emo
        out.append(actor(G, c, x, y, hh, u, face=f, anim=anim, amp=0.55, ph=k * 0.37, enter=enter, t0=t0 + k * step, emo=e_, cam=cam_, dark=dark, **kw))
    return out


# ------------------------------------------------------------------ spoken intro: how do you even make one?!
@line(95, tr='none')
def l95(G):
    u = G.u
    te, tg, tb = at(G, 95, 'emotional'), at(G, 95, 'glitter'), at(G, 95, 'bomb')
    cam(G, 1.05, 1.18, cx=640, cy=400, shake=3)
    bgP(G, 4)
    glitter_rain(G, 120, 9, t0=G.t0 - 2.2, size=9)
    actor(G, 'mabel', 1120, 690, 300, u, face=-1, anim='bounce', amp=0.5, emo=ent('smug', 'proud'), pose=ent('hips', kit.seq(u, 'dab', tg, 'hips')), dark=0.9)
    actor(G, 'pinkie', 470, 720, 560, u, face=1, anim='tremble', amp=0.35, emo=ent('wow', 'shocked' if u < tg else 'starstruck'), pose=ent(None, kit.seq(u, 'shock', tg, 'plead')), tint=('#ffe9a8', 0.22))
    sparkles(G, 26, seed=5, area=(220, 200, 760, 680), size=18, cam=True)
    for k, (ch, t0_) in enumerate((('💣', 0.12), ('💖', te), ('✨', tg))):
        G.em(ch, 780 + k * 125, 250, 92 * pop(u, t0_), cam=False, outline=True)
        if k < 2: G.txt('+', 842 + k * 125, 250, 56, s_=pop(u, t0_ + 0.12), font='lucky', fill='#ffffff', stroke=INK, sw=0.14)
    big(G, '= ?!?', 900, 370, 120, u, tb, fill='#ffffff', stroke=PNK['dark'], rot=5, shake=10)


@line(96, tr='pink')
def l96(G):
    u = G.u
    cam(G, 1.0, 1.1, cx=640, cx1=600)
    G.image('chalkboard')
    words = [('STEP 1:', 250, 150, 0.0, 44), ('FEELINGS', 470, 150, at(G, 96, 'you'), 54), ('STEP 2:', 250, 250, at(G, 96, 'even'), 44),
             ('GLITTER?', 480, 250, at(G, 96, 'make'), 54), ('STEP 3:', 250, 350, at(G, 96, 'one'), 44), ('???', 430, 350, at(G, 96, 'those'), 70)]
    for (tx, x, y, t0_, sz) in words:
        if u >= t0_: G.txt(tx, x, y, sz, rot=-2, font='marker', fill='#f4f1e6', stroke=None, sw=0, cam=True, alpha=0.92 * clamp((u - t0_) / 0.1))
    G.em('💣', 700, 150, 76 * pop(u, at(G, 96, 'you')), cam=True); G.em('✨', 715, 250, 76 * pop(u, at(G, 96, 'make')), cam=True)
    G.line([(180, 420), (760, 420)], '#f4f1e6', 5, alpha=0.7, cam=True)
    for k in range(3): G.txt('?', 560 + k * 80, 480 + math.sin(G.t * 6 + k) * 8, 80, rot=-10 + k * 10, font='marker', fill=('#ffb3d9', '#fff06a', '#9be7ff')[k],
                             stroke=None, sw=0, cam=True, s_=pop(u, at(G, 96, 'those') + k * 0.08))
    ap = actor(G, 'pinkie', 980, 700, 520, u, face=-1, anim='rap', amp=0.8, emo=ent('wow', 'confused' if u < 0.7 else 'awe'), pose=ent('point', kit.seq(u, 'shrug', 0.7, 'think', 1.1, 'point')), tint=('#ffe9a8', 0.12))
    hx, hy = ap.pt('head_top')
    G.em('🎓', hx + 10, hy + 6, 120, rot=8, cam=True)
    sparkles(G, 10, seed=5, area=(820, 250, 1150, 680), size=14, cam=True)


@line(97, tr='white')
def l97(G):
    u = G.u
    td = at(G, 97, "don't")
    cam(G, 1.1, 1.22, cx=560, cy=380, shake=7 * math.exp(-u * 5))
    bgP(G, 2)
    speedlines(G, cx=520, cy=380, alpha=0.35)
    am = actor(G, 'mabel', 1060, 700, 380, u, face=-1, anim='idle', emo=ent('smug' if u < td else 'wow', 'smirk' if u < td else 'shocked'), pose=ent('think' if u < td else None, kit.seq(u, 'pointup', td, 'recoil')), show=None if u < td else {'mouth': 'small'})
    mx, my = am.pt('mouth')
    if u < td: bubble(G, 'WELL, FIRST YOU—', 1010, 250, 30, u, 0.25, tail='br')
    else: G.em('🤐', mx, my - 4, 86 * pop(u, td), cam=True)
    actor(G, 'pinkie', 430, 760, 640, u, face=1, anim='shake' if u < 0.5 else 'rap', amp=0.8, emo=ent('shout', 'scared' if u < td else 'yell'), pose=ent('point', kit.seq(u, 'shock', td, 'point')))
    big(G, 'WAIT!', 330, 130, 190, u, 0.0, fill='#ffffff', stroke='#e11d48', stroke2=INK, rot=-8, shake=16)
    big(G, "DON'T TELL ME!", 800, 480, 76, u, td, fill=PNK['c'], stroke=PNK['dark'], rot=4, shake=10)


@line(98, tr='flash')
def l98(G):
    u = G.u
    tf, tl = at(G, 98, 'figure'), at(G, 98, 'later')
    cam(G, 1.0, 1.08)
    bgP(G, 3)
    clipboard(G, 860, 330, 430, 420, "PINKIE'S TO-DO LIST", ['[x] ROUND 2', '[x] GET GLITTER-BOMBED', '[  ] FIGURE OUT GLITTER BOMB', '[  ] ...LATER!!'], u, 0.05, rot=5, step=0.24)
    if u > tl: G.em('📌', 1040, 150, 70 * pop(u, tl), rot=20, cam=False)
    zip_ = ease_in(ramp(u, tl + 0.25, 0.4))
    ap = actor(G, 'pinkie', 360 - zip_ * 900, 690, 480, u, face=1 if zip_ == 0 else -1, anim=ent('rap' if zip_ == 0 else 'trot', 'rap' if zip_ == 0 else 'run'), emo=ent('joy', 'wink' if zip_ == 0 else 'laugh'), pose='wave' if u > tf and zip_ == 0 else None,
               sx=1 + zip_ * 0.5)
    if zip_ > 0:
        poof(G, 360, 600, tl + 0.25, 220)
        for k in range(5): G.line([(420 - zip_ * 700 + k * 40, 430 + k * 50), (640 - zip_ * 500 + k * 40, 430 + k * 50)], '#ffffff', 8, alpha=0.7 * (1 - zip_), cam=True)
    actor(G, 'mabel', 1180, 700, 260, u, face=-1, anim='idle', emo=ent('smile', 'confused'), pose=ent(None, kit.seq(u, 'hips', tl, 'shrug')), dark=0.9)


# ------------------------------------------------------------------ verse: fair points, lessons learned
@line(99, tr='white')
def l99(G):
    u = G.u
    ts, tp = at(G, 99, 'sister'), at(G, 99, 'pies')
    cam(G, 1.0, 1.1)
    G.image('pony_sunset')
    tape(G, 'OKAY... FAIR POINTS', 70, '#ffffff', INK, u, 0.1, size=38)
    actor(G, 'pinkie', 330, 660, 470, u, face=1, anim='nod', emo=ent('soft', 'embarrassed' if u < tp else 'shy'), pose=ent('sit' if u > tp + 0.4 else None, kit.seq(u, 'nervous', ts, 'shrug', tp + 0.4, 'sit')))
    am = actor(G, 'maud', 760, 650, 380, u, face=-1, enter=ent('pop'), t0=ts - 0.25, anim='still', emo=ent('flat', 'bored'), pose=ent(None, kit.seq(u, 'stand', ts + 0.5, 'wave')))
    if u > ts - 0.25:
        G.em('🪨', 900, 640, 110 * pop(u, ts - 0.1), cam=True)
        label(G, 'MY SISTER', 770, 215, 38, u, ts, bg='#bfc2cf')
        check(G, 930, 215, 30, 12, u=u, t0=ts + 0.25, cam=False)
    if u > tp - 0.3:
        G.em('🥧', 1090, 560, 170 * pop(u, tp - 0.3), cam=True, outline=True)
        label(G, 'THE PIES', 1090, 410, 38, u, tp - 0.1, bg='#ffb86b', rot=3)
        check(G, 1215, 410, 30, 12, u=u, t0=tp + 0.15, cam=False)
    stamp(G, "YOU'RE RIGHT", 330, 190, 56, u, 0.15, color='#22a559', rot=-8)


@line(100)
def l100(G):
    u = G.u
    tsd, tl, ts = at(G, 100, 'super-duper'), at(G, 100, 'lost'), at(G, 100, 'surprise')
    cam(G, 1.0, 1.14, shake=8 * math.exp(-max(0, u - ts) * 4) if u > ts else 0)
    bgP(G, 2)
    rise = ease_back(ramp(u, 0.15, 0.4))
    ap = actor(G, 'pinkie', 640, 640 - rise * 150 + 150, 470, u, face=1, anim='bounce' if u > ts else 'shake' if u > tl else 'rap', amp=0.8,
               emo=ent('joy' if u > ts else ('wow' if u > tl else 'happy'), 'excited' if u > ts else ('dizzy' if u > tl else 'giggle')), pose=ent('cheer' if u > ts else None, kit.seq(u, 'shrug', tl, 'ow', ts, 'cheer')), shadow=False)
    gift(G, 640, 690, 420, 250, lid=ease_out(ramp(u, 0.1, 0.4)))
    hx, hy = ap.pt('head_top')
    if tl - 0.1 < u < ts: orbit(G, ['🌀', '❓', '🌀', '💫', '❓'], hx, hy + 30, 190, 60, 62, 0.7, u, tl - 0.1, 0.05)
    big(G, 'SUPER-DUPER', 320, 150, 76, u, tsd, fill='#ffffff', stroke=PNK['dark'], rot=-6, shake=8)
    big(G, 'LOST', 1000, 170, 120, u, tl, fill=PNK['b'], stroke=INK, rot=6, shake=10, out=ts)
    if u > ts:
        big(G, 'SURPRISE!', 950, 200, 130, u, ts, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=5, shake=16)
        confetti_burst(G, G.t0 + ts, 640, 380, n=200, a0=-170, a1=-10, speed=1500, life=3.0, size=12, cam=True)
        impact(G, ts, 10)


@line(101)
def l101(G):
    u = G.u
    tp, tf, tu = at(G, 101, 'party'), at(G, 101, 'finally'), at(G, 101, 'understood')
    cam(G, 1.0, 1.1, cx=640, cx1=700)
    G.image('pony_day')
    ac = actor(G, 'cranky', 360, 660, 470, u, face=1, anim='idle', emo=ent('angry' if u < tu else 'flat', 'furious' if u < tp else 'annoyed' if u < tu else 'suspicious'), pose=ent(None, kit.seq(u, 'fists', tf, 'stand', tu, 'think')))
    hx, hy = ac.pt('head_top')
    sgn = pop(u, tp - 0.35)
    if sgn > 0:
        G.line([(210, 640), (210, 330)], INK, 16, cam=True); G.line([(210, 640), (210, 330)], '#b98a4a', 9, cam=True)
        panel(G, 210, 280, 230 * sgn, 150 * sgn, '#fffdf5', rot=-4, cam_=True)
        G.txt('NO', 210, 250, 54 * sgn, rot=-4, font='anton', fill='#e11d48', stroke=None, sw=0, cam=True)
        G.txt('PARTIES', 210, 305, 44 * sgn, rot=-4, font='anton', fill=INK, stroke=None, sw=0, cam=True)
    drop = ease_out(ramp(u, tf, 0.35))
    ap = actor(G, 'pinkie', 930, 660, 440, u, face=-1, anim='rap' if u < tf else 'nod', amp=0.7, emo=ent('joy' if u < tp else ('uneasy' if u < tu else 'soft'), 'excited' if u < tp else ('confused' if u < tf else 'thinking' if u < tu else 'soft')),
               pose=ent('cheer' if u < tp else None, kit.seq(u, 'cheer', tp, 'shrug', tf, 'think', tu, 'hug')))
    cannon(G, 1150, 660 + drop * 30, 210, face=-1, rot=drop * 28)
    if u < tf:
        G.em('🎉', 760, 330 + math.sin(G.t * 8) * 8, 90, cam=True, alpha=1 - ramp(u, tf - 0.3, 0.3))
    px, py = ap.pt('head_top')
    if u > tu - 0.1:
        G.glow(px, py - 70, 150, '#fff6a0', 0.8 * pop(u, tu - 0.1)); G.em('💡', px, py - 70, 120 * pop(u, tu - 0.1), cam=True)
        big(G, 'OHHH.', 900, 150, 110, u, tu, fill='#ffffff', stroke=PNK['dark'], rot=4, shake=6)


@line(102)
def l102(G):
    u = G.u
    tm, tw, tg = at(G, 102, 'matilda'), at(G, 102, 'world'), at(G, 102, 'good')
    cam(G, 1.0, 1.14, cx=640, cx1=620, cy1=380)
    G.image('pony_sunset')
    G.glow(640, 430, 380, '#ffd1e8', 0.5 + 0.2 * math.sin(G.t * 3))
    meet = ease_out(ramp(u, tm - 0.4, 0.6))
    actor(G, 'cranky', 520, 660, 430, u, face=1, anim='idle', emo=ent('wow' if u < tm else 'soft', 'shocked' if u < tm + 0.5 else 'love'), show=ent({'eyes': 'happy'} if u > tm + 0.4 else None, None), pose=ent(None, kit.seq(u, 'stand', tm, 'shock', tm + 0.5, 'hug')))
    actor(G, 'matilda', lerp(1500, 790, meet), 660, 410, u, face=-1, anim='trot' if meet < 1 else 'idle', emo='joy' if meet < 1 else 'soft')
    if meet >= 1:
        hearts_float(G, 655, 380, n=9, spread=170, rise=260, size=54)
        heart(G, 655, 250 + math.sin(G.t * 3) * 8, 46 * pop(u, tm + 0.3) * (1 + 0.12 * math.exp(-(G.beatf % 1.0) * 6)), cam=True)
    actor(G, 'pinkie', 150, 700, 280, u, face=1, anim='bounce', amp=0.6, emo=ent('joy', 'love' if u > tw else 'giggle'), pose=ent(None, kit.seq(u, 'point', tw, 'plead')), dark=0.95)
    G.em('🥹', 1160, 250, 10, alpha=0, cam=True)
    label(G, 'LONG-LOST LOVE: FOUND', 640, 110, 44, u, tm - 0.1, bg='#ff8fb8', fg='#ffffff', tstroke=INK, tsw=0.08)
    big(G, 'WHOLE WORLD: GOOD!', 640, 200, 70, u, tw, fill='#ffffff', stroke='#b03a7a', rot=-2, shake=5)


@line(103, tr='white')
def l103(G):
    u = G.u
    tc, tf = at(G, 103, 'challenged'), at(G, 103, 'forgot')
    k = smooth(ramp(u, tf, 0.5))

    def left(G):
        cam(G, 1.0, 1.08, cx=640, cx1=600)
        G.rays('#ff5fb0', '#ff8fd0', n=14, rot=G.t * 0.05, dark=170)
        cannon(G, 110, 700, 230, face=1, fire=[tc + 0.2, tc + 1.0])
        actor(G, 'pinkie', 380, 690, 470, G.u, face=1, anim='rap', amp=1.0, emo=ent('angry', 'furious'), pose=ent('point', kit.seq(G.u, 'fists', 0.8, 'point')))

    def right(G):
        cam(G, 1.0, 1.08, cx=640, cx1=680)
        G.rays('#f6b24b', '#ffd27a', n=14, rot=-G.t * 0.05, dark=170)
        cannon(G, 1180, 700, 230, face=-1, fire=[tc + 0.6, tc + 1.4], seed=77)
        cheese(G, 900, 690, 350, G.u, 0.1, 'smug', face=-1, enter='right')

    split(G, left, right, xt=700, xb=580)
    starburst(G, 640, 330, 120 * pop(u, tc - 0.2), color='#ffe14d', rot=G.t * 20, n=12)
    G.txt('VS', 640, 334, 90, s_=pop(u, tc - 0.2), font='lucky', fill='#e11d48', stroke='#ffffff', sw=0.12, rot=-6)
    big(G, 'THE GOOF-OFF!', 640, 110, 100, u, tc, grad=('#fff06a', '#ff9f1c'), rot=-3, shake=12, out=tf + 0.1)
    if k > 0:
        G.dim(0.55 * k, '#0b0d18')
        spot(G, 640, 470, int(lerp(700, 150, k)), int(lerp(1400, 420, k)), int(lerp(255, 60, k)))
        actor(G, 'rainbow', 640, 640, 250, u, face=1, enter='fade', t0=tf, edur=0.5, anim='sad', pose='sad', emo='sad', show={'wing': 'fold'}, cam=False)
        label(G, 'WHOSE BIRTHIVERSARY WAS IT, AGAIN?', 640, 130, 36, u, tf + 0.3, bg='#ffffff', rot=-2)


@line(104)
def l104(G):
    u = G.u
    th, tb, tg, tho = at(G, 104, 'happiness'), at(G, 104, 'bigger'), at(G, 104, 'bragging'), at(G, 104, 'host')
    cam(G, 1.0, 1.1)
    bgP(G, 1)
    tilt = ease_back(ramp(u, tb, 0.5)) * 17 + math.sin(G.t * 2) * 1.2
    px, py, Lb = 640, 250, 330
    a = math.radians(tilt); c, s = math.cos(a), math.sin(a)
    xl, yl = px - Lb * c, py + Lb * s; xr, yr = px + Lb * c, py - Lb * s
    G.poly([(px - 60, 610), (px + 60, 610), (px + 16, py), (px - 16, py)], '#c9a227', cam=True, outline=INK, ow=6)
    G.rect(px - 130, 600, px + 130, 630, '#c9a227', cam=True, r=10, outline=INK, ow=6)
    G.line([(xl, yl), (xr, yr)], INK, 26, cam=True); G.line([(xl, yl), (xr, yr)], '#f5d04a', 15, cam=True)
    G.circle(px, py, 24, '#f5d04a', cam=True, outline=INK, ow=6)
    for (x, y) in ((xl, yl), (xr, yr)):
        G.line([(x, y), (x - 110, y + 190)], INK, 5, cam=True); G.line([(x, y), (x + 110, y + 190)], INK, 5, cam=True)
        G.ellipse(x, y + 196, 130, 26, INK, cam=True); G.ellipse(x, y + 192, 122, 20, '#f5d04a', cam=True)
    actor(G, 'rainbow', xl, yl + 190, 250, u, face=1, enter='pop', t0=th - 0.3, anim='bounce', amp=0.4, emo='joy', shadow=False, show={'wing': 'open'}, pose=ent(None, 'cheer'))
    G.em('🏆', xr, yr + 135, 120 * pop(u, tg - 0.3), cam=True, outline=True)
    label(G, "RAINBOW'S HAPPINESS", 300, 110, 38, u, th - 0.1, bg='#7fd4f5')
    label(G, 'MY BRAGGING RIGHTS', 990, 110, 34, u, tg - 0.1, bg='#ffe14d', rot=3)
    big(G, '>', 640, 110, 120, u, tb, fill='#ffffff', stroke=PNK['dark'], rot=0, shake=10)
    actor(G, 'pinkie', 1090, 700, 330, u, face=-1, anim='nod', emo=ent('soft' if u > tb else 'uneasy', 'soft' if u > tb else 'embarrassed'), pose=ent(None, kit.seq(u, 'nervous', tb, 'hug', tg, 'bow')))
    if u > tho: strike(G, 990, 110, 340, u, tho, rot=3)


@line(105)
def l105(G):
    u = G.u
    tq, ts, tb = at(G, 105, 'quit'), at(G, 105, 'saw'), at(G, 105, 'blue')
    cam(G, 1.0, 1.12, cx=640, cx1=720)
    G.image('pony_day'); G.grade(sat=0.75); G.dim(0.12, '#20304a')
    prop(G, 'cloud_dark', 930, 290 + math.sin(G.t * 1.5) * 6, 190, anchor=(0.5, 1.0))
    rain(G, 800, 1060, 290, 640, n=30)
    actor(G, 'rainbow', 930, 650, 400, u, face=-1, anim='sad', pose='sad', emo='sad', show={'wing': 'fold'}, tint=('#5b8fe8', 0.3 * pop(u, tb)) if u > tb else None)
    drop = ease_out(ramp(u, tq, 0.3))
    cannon(G, 110, 660 + drop * 20, 200, face=1, rot=-drop * 35)
    ap = actor(G, 'pinkie', 400, 660, 440, u, face=1, anim='idle' if u > ts else 'rap', amp=0.6, emo=ent('sad' if u > ts else 'uneasy', 'sad' if u > ts else 'determined'), pose=ent('wave' if ts > u > tq else None, kit.seq(u, 'stand', tq, 'wave', ts, 'sad')))
    hx, hy = ap.pt('hoofFR')
    if u > tq:
        G.line([(560, 560), (590, 250)], INK, 14, cam=True); G.line([(560, 560), (590, 250)], '#b98a4a', 8, cam=True)
        fw = math.sin(G.t * 6) * 10
        G.poly([(592, 250), (720, 262 + fw), (716, 340 + fw), (584, 330)], '#ffffff', cam=True, outline=INK, ow=5)
    stamp(G, 'I FORFEIT!', 330, 150, 64, u, tq + 0.1)
    label(G, 'LOOKING BLUE', 930, 150, 44, u, tb - 0.15, bg='#5b8fe8', fg='#ffffff', tstroke=INK, tsw=0.08, rot=3)
    label(G, '(MORE THAN USUAL)', 950, 205, 24, u, tb + 0.15, bg='#ffffff', rot=3)


@line(106)
def l106(G):
    u = G.u
    tf, tt = at(G, 106, 'favorite'), at(G, 106, 'true')
    cam(G, 1.0, 1.16, cx=640, cy=380)
    bgP(G, 3)
    G.glow(640, 420, 420, '#ffffff', 0.35)
    actor(G, 'rainbow', 760, 670, 440, u, face=-1, anim='bounce', amp=0.5, emo='joy', show={'wing': 'open'}, pose=ent('hug', kit.dance(G, ['hug', 'cheer', 'point'], 4)))
    actor(G, 'pinkie', 520, 670, 440, u, face=1, anim='bounce', amp=0.5, emo=ent('joy', 'soft' if u < tt else 'love'), pose=ent('hug', kit.seq(u, 'shrug', tf + 0.6, 'hug')))
    hearts_float(G, 640, 330, n=8, spread=200, rise=260, size=50)
    toss = ease_in(ramp(u, tf + 0.25, 0.6))
    G.em('🥇', 1040 + toss * 420, 250 - math.sin(toss * math.pi) * 170 + toss * 300, 130 * pop(u, tf - 0.25), rot=toss * 400, cam=True, outline=True)
    label(G, '#1 FAVORITE', 1040, 130, 36, u, tf - 0.2, bg='#ffe14d', out=tf + 0.4)
    if tf + 0.2 < u < tf + 0.45: strike(G, 1040, 130, 250, u, tf + 0.2, rot=-3)
    big(G, 'TRUE FRIENDS', 640, 130, 120, u, tt - 0.25, grad=('#ffffff', '#ffd1f0'), stroke=PNK['dark'], stroke2='#ffffff', rot=-3, shake=10)
    if u > tt - 0.25: confetti_burst(G, G.t0 + tt - 0.25, 640, 300, n=120, a0=-180, a1=0, speed=1100, cam=True)


# ------------------------------------------------------------------ the turn: Mabeland
@line(107, tr='black')
def l107(G):
    u = G.u
    ta, to, tg = at(G, 107, 'abandonment'), at(G, 107, 'oh'), at(G, 107, 'goodness')
    cam(G, 1.02, 1.14, rot=-2, rot1=2)
    G.rays('#3b2a9c', '#241760', n=16, rot=G.t * 0.04, dark=110)
    lightning(G, 1040, 0, 940, 300, seed=int(G.t * 6), hold=3) if ta < u < ta + 0.5 else None
    am = actor(G, 'mabel', 1010, 690, 400, u, face=-1, enter=ent('right', 'walk'), t0=to - 0.3, anim='tremble' if u > to else 'idle', amp=0.3, emo=ent('uneasy', 'nervous'), pose=ent('think', 'nervous'))
    actor(G, 'pinkie', 400, 720, 560, u, face=1, anim='rap', amp=0.7, emo=ent('smug' if u < to else 'uneasy', 'suspicious' if u < ta else 'smirk' if u < tg else 'shocked'), pose=ent('point' if u > ta else None, kit.seq(u, 'think', ta, 'point', tg, 'facepalm')))
    big(G, 'ABANDONMENT?', 760, 130, 110, u, ta - 0.1, fill='#ffffff', stroke='#e11d48', stroke2=INK, rot=4, shake=12, out=to)
    flash_at(G, ta - 0.1, 0.5)
    if u > to:
        big(G, 'OH, MABEL...', 780, 130, 104, u, to, fill=PNK['c'], stroke=PNK['dark'], rot=-3, shake=6)
        label(G, 'GOODNESS GRACIOUS!', 800, 235, 40, u, tg, bg='#ffffff', rot=-3)
        hx, hy = am.pt('head_top')
        G.em('💧', hx - 90, hy + 60 + ((u - to) * 60) % 50, 50, cam=True)


@line(108)
def l108(G):
    u = G.u
    ts, to, tv = at(G, 108, 'someone'), at(G, 108, 'offer'), at(G, 108, 'summer-long')
    cam(G, 1.0, 1.16, cx=640, cx1=700, cy1=380, sway=1.5)
    G.image('gf_dusk'); G.dim(0.45, '#0a0618')
    spot(G, 420, 470, 220, 620, 70)
    am = actor(G, 'mabel', 400, 660, 430, u, face=1, anim='sad' if u < to else 'idle', emo=ent('sad' if u < to else 'wow', 'gloom' if u < to else 'awe' if u < tv else 'starstruck'), pose=ent('sad' if u < to else ('up1' if u > tv else None), kit.seq(u, 'sad', to, 'shock', tv, 'cheer')),
               look=(0.9, -0.2) if u > to else None)
    # the stranger in the dark
    k = smooth(ramp(u, ts - 0.2, 0.5))
    if k > 0:
        G.poly([(1280, 150), (1010, 190), (900, 330), (930, 720), (1280, 720)], '#07040f', alpha=0.92 * k, cam=True)
        eyes_dark(G, 1090, 300, 26, u, ts, color='#ffe14d')
        G.txt('?', 1090, 200, 60, font='lucky', fill='#ffe14d', stroke=INK, sw=0.14, cam=True, s_=pop(u, ts + 0.2))
    j = ease_out(ramp(u, to, 0.5))
    if j > 0:
        bx, by = lerp(1100, 760, j), 430 + math.sin(G.t * 2.5) * 10
        G.line([(1000, 470), (bx + 40, by + 50)], '#07040f', 34, cam=True)
        G.glow(bx, by, 190, '#ff9de6', 0.7)
        G.circle(bx, by, 96, '#ffd9f4', alpha=0.9, cam=True, outline='#ffffff', ow=7)
        G.em('🏖️', bx, by + 6, 120, cam=True); G.em('☀️', bx + 34, by - 46, 44, rot=G.t * 40, cam=True)
        G.ellipse(bx - 36, by - 40, 16, 30, '#ffffff', alpha=0.8, cam=True, rot=30)
        sparkles(G, 10, seed=4, area=(bx - 130, by - 130, bx + 130, by + 130), size=14, cam=True)
    label(G, 'ENDLESS SUMMER', 740, 180, 54, u, tv, bg='#ff9de6')
    label(G, 'NO CATCH!*', 760, 250, 30, u, tv + 0.3, bg='#ffffff', rot=2)
    G.txt('*there is absolutely a catch', 1040, 596, 22, font='marker', fill='#ffe14d', stroke=INK, sw=0.14, alpha=clamp((u - tv - 0.5) / 0.2))


@line(109)
def l109(G):
    u = G.u
    ts = [at(G, 109, 'rift') - 0.12, at(G, 109, 'wish') - 0.12, at(G, 109, 'deal') - 0.12]
    tb = at(G, 109, 'blendin')
    cam(G, 1.0, 1.06)
    G.rays('#2b1d7a', '#1a1050', n=16, rot=G.t * 0.03, dark=120)
    cols = ('#132a52', '#3a1a5c', '#0e2f3d')
    names = ('A LITTLE RIFT', 'A LITTLE WISH', 'A LITTLE DEAL')
    for k in range(3):
        s_ = pop(u, ts[k])
        if s_ <= 0: continue
        x = 250 + k * 390; y = 300; rot = (-4, 2, -2)[k]
        panel(G, x, y, 340, 380, cols[k], s_, rot)
        v = u - ts[k]
        if k == 0:
            G.glow(x, y, 150, '#7af0ff', 0.6); G.circle(x, y + 10, 92 * s_, '#0b1030', cam=False, outline='#cfe8ff', ow=7)
            G.em('🌌', x, y + 10, 150 * s_, rot=G.t * 30, cam=False)
            G.rect(x - 70, y + 96, x + 70, y + 124, '#6b4a2b', cam=False, r=8, outline=INK, ow=4)
            G.line([(x - 20, y - 60), (x + 6, y - 10), (x - 16, y + 20), (x + 14, y + 70)], '#ffffff', 5, cam=False, alpha=clamp((v - 0.3) / 0.2))
        elif k == 1:
            G.em('🌠', x, y - 10, 210 * s_, cam=False); sparkles(G, 8, seed=k, area=(x - 140, y - 150, x + 140, y + 120), size=14)
            G.txt('"make summer last forever"', x, y + 120, 24, rot=rot, font='marker', fill='#ffffff', stroke=None, sw=0, alpha=clamp((v - 0.2) / 0.2))
        else:
            G.glow(x, y + 20, 170, '#3fb8ff', 0.8)
            for i in range(4): G.em('🔥', x - 90 + i * 60, y + 70 + math.sin(G.t * 9 + i) * 6, 110, cam=False)
            G.rect(x - 150, y - 20, x + 150, y + 140, '#3fb8ff', alpha=0.35, cam=False)
            G.em('🤝', x, y + 10, 170 * s_, cam=False, outline=True)
        plate(G, names[k], x, y - 215, 34, rot=rot, bg='#ffffff', fg=INK, font='anton', radius=0.15, s_=s_)
    if u > tb - 0.1:
        label(G, 'BLENDIN', 1030, 500, 44, u, tb - 0.1, bg='#ffe14d', rot=-3)
        actor(G, 'bill', 1170, 640, 190, u, face=-1, enter='pop', t0=tb + 0.2, anim='float', shadow=False, cam=False, emo=ent(None, 'smug'), pose=ent(None, 'wave'))
        G.txt('(...ish)', 1030, 556, 30, font='marker', fill='#ffffff', stroke=INK, sw=0.14, alpha=clamp((u - tb - 0.3) / 0.15), rot=-3)
    actor(G, 'pinkie', 150, 760, 300, u, face=1, anim='rap', amp=0.6, emo=ent('uneasy', 'nervous' if u < tb else 'scared'), pose=ent(None, kit.seq(u, 'think', 1.0, 'pointup', tb, 'facepalm')), cam=False)


@line(110, tr='white')
def l110(G):
    u = G.u
    ts, tp, tw, te = at(G, 110, 'suddenly'), at(G, 110, 'perfect'), at(G, 110, "world's"), at(G, 110, 'ending')
    cam(G, 1.0, 1.2, cx=640, cy=360, cy1=320, shake=5 + (10 * math.exp(-max(0, u - tw) * 3) if u > tw else 0))
    G.image('gf_weird')
    G.glow(640, 250, 520, '#ff3b2f', 0.35 + 0.15 * math.sin(G.t * 8))
    rise = ease_out(ramp(u, ts - 0.2, 0.7))
    ab = actor(G, 'bill', 640, 420 - rise * 40 + (1 - rise) * 500, 420, u, anim='float', amp=0.6, emo='joy', shadow=False, outline=False, pose=ent(None, 'cheer'))
    G.glow(640, 260, 300, '#ffe14d', 0.3 * rise)
    emoji_rain(G, ['🔥', '👁️', '🦇', '🫧'], n=14, seed=6, speed=320, size=58, t0=G.t0 - 2, cam=True)
    # Mabel floating off in her bubble
    j = ramp(u, tp - 0.2, 2.6)
    bx, by = lerp(240, 330, j), lerp(620, 300, ease_io(j)) + math.sin(G.t * 3) * 8
    actor(G, 'mabel', bx, by + 78, 150, u, anim='float', emo='happy', pose=ent(None, 'sit'), show={'eyes': 'blink'}, shadow=False, outline=False, talk=False)
    G.circle(bx, by, 100, '#ff9de6', alpha=0.32, cam=True); G.circle(bx, by, 100, '#ffd9f4', cam=True, w=7)
    G.ellipse(bx - 38, by - 44, 14, 28, '#ffffff', alpha=0.8, cam=True, rot=30)
    if u > tp: label(G, 'PERFECT SUMMER', 300, 110, 36, u, tp, bg='#ff9de6')
    big(G, 'WEIRDMAGEDDON', 700, 520, 116, u, tw - 0.15, grad=('#ffe14d', '#ff3b2f'), stroke=INK, stroke2='#ffffff', rot=-3, shake=18)
    actor(G, 'dipper', 1040, 700, 250, u, face=-1, enter='right', t0=tw, anim='tremble', emo=ent('shout', 'scared'), pose=ent('ow', 'cower'))
    impact(G, tw - 0.15, 16)


@line(111, tr='black', cap='bottom')
def l111(G):
    u = G.u
    cam(G, 1.06, 1.14, cx=640, cy=400, pulse=0.0, sway=1)
    G.image('gf_dusk'); fireflies(G)
    G.glow(640, 430, 420, '#ffd9a8', 0.22)
    actor(G, 'mabel', 760, 690, 430, u, face=-1, anim='sad', pose=ent('sad', 'kneel'), emo=ent('sad', 'cry'), look=(-0.4, 0.8))
    actor(G, 'pinkie', 470, 690, 430, u, face=1, anim='idle', emo='soft', pose=ent('point' if u > at(G, 111, 'know') else None, kit.seq(u, 'stand', at(G, 111, 'know'), 'hug')), enter=ent(None, ('walk', 150)), edur=0.9, gest=False)
    bars(G, smooth(ramp(u, 0, 0.5)))


@line(112, end=cut_time(114))
def l112(G):
    u = G.u
    tm, tt = at(G, 112, 'triangle'), at(G, 112, 'tricked')
    cam(G, 1.0, 1.1, shake=6 * math.exp(-max(0, u - tt) * 5) if u > tt else 0)
    G.rays('#52209a', '#3b1670', n=14, rot=G.t * 0.04, dark=130)
    ab = actor(G, 'bill', 950, 500 + math.sin(G.t * 3) * 10, 300, u, face=-1, anim='float', emo='smug' if u < tt else 'wow', shadow=False,
               rot=ease_out(ramp(u, tt, 0.4)) * 30, pose=ent(None, kit.seq(u, 'hips', tt, 'shock')))
    hx, hy = ab.pt('head_top')
    label(G, 'MEAN TRIANGLE', 950, 120, 50, u, tm - 0.15, bg='#ffe14d', rot=3)
    arrow(G, 950, 160, 950, 240, '#ffe14d', u=u, t0=tm)
    actor(G, 'mabel', 110, 700, 280, u, face=1, anim='idle', emo=ent('pout', 'sad' if u < tt else 'annoyed'), pose=ent('hips', kit.seq(u, 'sad', tt, 'cross')), dark=0.92)
    actor(G, 'pinkie', 430, 700, 500, u, face=1, anim='rap', amp=0.7, emo=ent('angry', 'furious' if u > tt else 'angry'), pose=ent('point', kit.seq(u, 'pointup', tm, 'point', tt, 'fists')))
    if u > tt:
        G.em('🧁', lerp(600, 930, ease_out(ramp(u, tt, 0.25))), lerp(420, 440, ramp(u, tt, 0.25)), 90, rot=(u - tt) * 900, cam=True, alpha=1 - ramp(u, tt + 0.25, 0.1))
        if u > tt + 0.25:
            G.em('💥', 930, 440, 200 * pop(u, tt + 0.25), cam=True, alpha=clamp(1.8 - (u - tt - 0.25) * 3))
            stamp(G, 'TRICKED!', 760, 300, 70, u, tt + 0.2, rot=8)
    bars(G, 1 - smooth(ramp(u, 0, 0.3)))


def clock(G, x, y, r, hh=10.0, mm=10.0, cam_=True):
    if r <= 1: return
    G.circle(x, y, r, '#fffdf5', cam=cam_, outline=INK, ow=7)
    for k in range(12):
        a = math.radians(k * 30)
        G.line([(x + math.cos(a) * r * 0.78, y + math.sin(a) * r * 0.78), (x + math.cos(a) * r * 0.9, y + math.sin(a) * r * 0.9)], INK, 4, cam=cam_)
    for (ang, ln, w) in ((hh * 30 - 90, 0.5, 9), (mm * 6 - 90, 0.74, 6)):
        a = math.radians(ang); G.line([(x, y), (x + math.cos(a) * r * ln, y + math.sin(a) * r * ln)], INK, w, cam=cam_)
    G.circle(x, y, r * 0.08, '#e11d48', cam=cam_)


def soap(G, x, y, r, cam_=True, alpha=1.0, fill=0.22):
    G.circle(x, y, r, '#ffd9f4', alpha=fill * alpha, cam=cam_)
    G.circle(x, y, r, '#ffffff', cam=cam_, w=max(4, r * 0.028), alpha=0.9 * alpha)
    G.circle(x, y, r - r * 0.05, '#ff9de6', cam=cam_, w=max(2, r * 0.012), alpha=0.6 * alpha)
    G.ellipse(x - r * 0.42, y - r * 0.5, r * 0.1, r * 0.24, '#ffffff', alpha=0.75 * alpha, cam=cam_, rot=35)


def bunting(G, y=96, n=13, sag=46, cam_=False, k=1.0):
    cols = ['#ff5fb0', '#fff06a', '#47c8ff', '#59d96b', '#b48cff', '#ff9f1c']
    pts = [(i / (n - 1) * W, y + math.sin(i / (n - 1) * math.pi) * sag - (1 - k) * 260) for i in range(n)]
    G.line(pts, INK, 6, cam=cam_)
    for i in range(n - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        sw = math.sin(G.t * 3 + i) * 6
        G.poly([(x0 + 6, y0), (x1 - 6, y1), ((x0 + x1) / 2 + sw, (y0 + y1) / 2 + 74)], cols[i % len(cols)], cam=cam_, outline=INK, ow=4)


# ------------------------------------------------------------------ why Mabel did it
@line(114, tr='pink')
def l114(G):
    u = G.u
    te, ts, tx, tw = at(G, 114, 'everything'), at(G, 114, 'stay'), at(G, 114, 'exactly'), at(G, 114, 'was')
    fr = smooth(ramp(u, tw, 0.3))
    cam(G, 1.0, 1.12, cx=640, cy=370, pulse=0.03 * (1 - fr))
    G.image('bubble_land')
    balloons_up(G, 5, 8, 40, 60, cam_=True, chars=('🫧',))
    actor(G, 'mabel', 640, 650, 400, u, anim='still' if u > tw else ('idle' if u > ts else 'bounce'), amp=0.5, emo=ent('happy', 'giggle' if u < ts else 'happy'), pose=ent('hug' if u > ts else 'cheer', kit.seq(u, 'cheer', ts, 'hold')),
          shadow=False, gest=False, show={'eyes': 'happy'} if u > ts else None)
    soap(G, 640, 440, 290 + math.sin(G.t * 2) * 5 * (1 - fr))
    s_ = pop(u, te - 0.1)
    clock(G, 1070, 250, 104 * s_, 10, 10)
    G.em('⏸️', 1070, 250, 110 * pop(u, ts), cam=True)
    c2 = pop(u, te + 0.1)
    if c2 > 0:
        panel(G, 215, 260, 200 * c2, 220 * c2, '#fffdf5', rot=-5, cam_=True)
        G.rect(215 - 100 * c2, 260 - 110 * c2, 215 + 100 * c2, 260 - 56 * c2, '#e11d48', cam=True)
        G.txt('AUGUST', 213, 176, 34 * c2, rot=-5, font='anton', fill='#ffffff', stroke=None, sw=0, cam=True)
        G.txt('31', 218, 285, 110 * c2, rot=-5, font='anton', fill=INK, stroke=None, sw=0, cam=True)
        G.em('📌', 290, 170, 60 * pop(u, ts + 0.1), rot=20, cam=True)
    big(G, 'STAY', 640, 78, 104, u, ts - 0.05, fill='#ffffff', stroke='#b03a9a', rot=-2, shake=6)
    big(G, 'EXACTLY THE SAME', 640, 166, 54, u, tx, fill=PNK['c'], stroke='#b03a9a', rot=1, shake=6)
    if fr > 0:
        G.grade(sat=1 - 0.45 * fr, tint='#bfe6ff', tk=0.18 * fr)
        for (x, y) in ((70, 70), (1210, 70), (70, 560), (1210, 560)): G.em('❄️', x, y, 80 * fr, rot=G.t * 20, cam=False)
        stamp(G, 'PAUSED FOREVER', 640, 330, 60, u, tw, color='#3b82f6', rot=-6)


@line(115)
def l115(G):
    u = G.u
    tg, tl, to = at(G, 115, 'growing'), at(G, 115, 'lose'), at(G, 115, 'ones')
    cam(G, 1.0, 1.12, cx=640, cx1=600)
    G.image('gf_dusk'); G.dim(0.25, '#120a24')
    G.glow(1080, 400, 320, '#ffe9a8', 0.55)
    G.rect(990, 250, 1170, 600, '#fff6d8', alpha=0.85, cam=True, r=80)
    walk = ramp(u, tg - 0.2, 2.6); fade = 1 - 0.75 * smooth(ramp(u, tl - 0.1, 0.9))
    actor(G, 'ford', lerp(900, 1090, walk), 640, lerp(420, 300, walk), u, face=1, anim='bounce', amp=0.25, alpha=fade, dark=0.7, emo='smile', gest=False, talk=False)
    actor(G, 'dipper', lerp(760, 1010, walk), 650, lerp(330, 240, walk), u, face=1, anim=ent('bounce', 'walk'), amp=0.25, alpha=fade, dark=0.75, emo='smile', gest=False, talk=False)
    label(G, 'GROWING UP  >>', 900, 190, 34, u, tg, bg='#fff6d8', rot=2)
    am = actor(G, 'mabel', 360, 680, 440, u, face=1, anim='sad' if u < tl else 'tremble', amp=0.4, emo=ent('sad', 'nervous' if u < tl else 'scared' if u < to else 'cry'), pose=ent('sad' if u < tl else 'up1', kit.seq(u, 'nervous', tl, 'grab', to, 'plead')), look=(0.9, -0.1))
    cx_, cy_ = am.pt('chest')
    ck = pop(u, tg - 0.3)
    G.em('🎂', 130, 640, 190 * ck, cam=True, outline=True)
    G.txt('13', 130, 430 + math.sin(G.t * 4) * 4, 80 * ck, font='lucky', fill='#ffe14d', stroke=INK, sw=0.14, cam=True)
    if u > tl:
        G.em('💔', cx_ + 210, cy_ - 60, 110 * pop(u, tl), rot=math.sin(G.t * 8) * 6, cam=True, outline=True)
        big(G, "DON'T GO!", 420, 130, 100, u, tl, fill='#ffffff', stroke=MAB['dark'], rot=-5, shake=8)
    G.dim(0.15 * smooth(ramp(u, tl, 0.8)), '#0a0618')


@line(116, tr='pink')
def l116(G):
    u = G.u
    tn, ta, tw = at(G, 116, 'never'), at(G, 116, 'anything'), at(G, 116, 'wrong')
    cam(G, 1.0, 1.1, rot=-2, rot1=2)
    G.image('memphis')
    b2 = int(G.beatf) % 2
    actor(G, 'mabel', 300, 700, 380, u, face=1, anim='bounce', amp=0.5, emo=ent('happy' if u < tw else 'uneasy', 'laugh' if u < ta else 'happy' if u < tw else 'confused'), pose=ent('cheer' if u < tw else 'think', kit.seq(u, 'fingerguns', ta, 'cheer', tw, 'think')))
    actor(G, 'cooldipper', 800, 700, 540, u, face=-1, enter=ent('pop'), anim='bounce', amp=0.9, emo='cool' if b2 else 'joy', pose=ent('radical' if b2 else 'fingerguns', kit.dance(G, ['art', 'dab', 'fingerguns', 'cheer2'], 2)))
    label(G, 'DIPPY FRESH', 800, 96, 56, u, 0.1, bg='#ff5fb0', fg='#ffffff', tstroke=INK, tsw=0.08, rot=3)
    bubble(G, "YOU'RE ALWAYS RIGHT, DUDETTE!", 1010, 230, 28, u, 0.35, tail='bl', w=300)
    bubble(G, 'WIGGITY-WICKED CHOICE!', 520, 210, 26, u, tn, tail='br', w=260)
    bubble(G, 'ZERO NOTES! HIGH FIVE!', 1040, 400, 26, u, ta, tail='bl', w=260)
    if u > tw - 0.1:
        big(G, 'WRONG', 420, 400, 110, u, tw - 0.1, fill='#ffffff', stroke='#e11d48', stroke2=INK, rot=-6, shake=8)
        strike(G, 420, 400, 400, u, tw + 0.12, th=18, rot=-6)


@line(117)
def l117(G):
    u = G.u
    tb, ts, tso = at(G, 117, 'brother'), at(G, 117, 'backup'), at(G, 117, 'song')
    cam(G, 1.0, 1.1, cx=640, cx1=680)
    G.image('stage_blue')
    for k, x in enumerate((700, 880, 1060)):
        ac = actor(G, 'cooldipper', x, 640, 330, u, face=-1, anim='bounce', amp=0.8, pose=ent('radical', kit.dance(G, ['disco', 'dab', 'cheer2', 'art'], 2, ph=k)), emo='joy', enter='bottom', t0=0.04 * k, dark=0.88)
        hx, hy = ac.pt('head_top')
        j = (G.beatf * 0.5 + k / 3.0) % 1.0
        G.txt(('OOH~', 'YEAH~', 'SO TRUE~')[k], hx + 20, hy - 20 - j * 70, 34, rot=-8 + k * 8, alpha=math.sin(math.pi * j), font='lucky', fill='#9be7ff', stroke=INK, sw=0.14, cam=True)
        G.em('🎵', hx - 50 + k * 10, hy - 40 - ((j + 0.5) % 1.0) * 80, 40, alpha=math.sin(math.pi * ((j + 0.5) % 1.0)), cam=True)
    am = actor(G, 'mabel', 330, 700, 470, u, face=1, anim='rap', amp=0.9, emo=ent('joy', 'excited' if u < ts else 'scream'), pose=ent('cheer', kit.seq(u, 'disco', ts, 'cheer2')), talk=True)
    mx, my = am.pt('handR')
    G.em('🎤', mx + 6, my - 30, 90, rot=-20, cam=True, outline=True)
    label(G, 'NOT A BROTHER', 330, 110, 44, u, tb - 0.2, bg='#ffffff')
    label(G, 'BACKUP SINGERS  x3', 880, 240, 44, u, ts, bg='#ffe14d', rot=3)
    if u > tb:
        s_ = pop(u, tb)
        panel(G, 1130, 130, 210 * s_, 190 * s_, '#3b3f52', rot=4)
        actor(G, 'dipper', 1130, 215, 190, u, face=-1, enter='pop', t0=tb, anim='idle', emo='pout', gray=0.6, shadow=False, outline=False, cam=False, gest=False)
        plate(G, 'ACTUAL BROTHER (HAS NOTES)', 1120, 250, 20, rot=4, bg='#ffffff', fg=INK, font='anton', radius=0.2, s_=pop(u, tb + 0.15))
    big(G, 'TO YOUR SONG!', 640, 520, 90, u, tso - 0.25, grad=('#fff06a', '#ff9f1c'), rot=-3, shake=10)


@line(118, tr='black')
def l118(G):
    u = G.u
    tp, tf, tg = at(G, 118, 'pretend'), at(G, 118, 'friends'), at(G, 118, 'gone')
    cam(G, 1.0, 1.12, cx=640, cx1=600, sway=1.5)
    G.image('room_dark')
    spot(G, 620, 470, 280, 720, 70)
    guest(G, 'turnip', 280, 610, 180, u, tp - 0.1, name='MR. TURNIP')
    guest(G, 'flour', 480, 620, 190, u, tp + 0.05, name='MADAME LE FLOUR')
    guest(G, 'rock', 1040, 630, 160, u, tp + 0.2, name='ROCKY')
    ap = actor(G, 'pinkie', 770, 670, 430, u, face=-1, anim='tremble', amp=0.3, emo=ent('uneasy', 'dizzy' if u < tf else 'gloom'), pose=ent(None, kit.seq(u, 'open', tf, 'sit')), gray=0.7, dark=0.92, talk=True, show={'mouth': 'wavy'} if (G.beatf % 2) < 1 else None)
    hx, hy = ap.pt('head_top')
    party_hat(G, hx - 6, hy + 14, 90, rot=-10, cam=True)
    label(G, 'PRETEND COMPANIONS', 400, 130, 46, u, tp, bg='#c9ccd1')
    if u > tf - 0.1:
        s_ = pop(u, tf - 0.1)
        panel(G, 1060, 190, 300 * s_, 170 * s_, '#1a1d29', rot=3)
        for k, c in enumerate(FRIENDS):
            actor(G, c, 940 + k * 60, 250, 116, u, face=-1, anim='still', sil='#3b3f52', shadow=False, outline=False, cam=False, enter='pop', t0=tf - 0.1 + k * 0.04, gest=False)
        if u > tg: cross(G, 1060, 190, 74, 12, u=u, t0=tg, cam=False)
        plate(G, '"THEY DON\'T LIKE ME ANYMORE"', 1050, 300, 22, rot=3, bg='#ffffff', fg=INK, font='marker', radius=0.2, s_=pop(u, tg + 0.1))


@line(119)
def l119(G):
    u = G.u
    tsm, tc, tco = at(G, 119, 'smiling'), at(G, 119, "can't"), at(G, 119, 'carry')
    cam(G, 1.0, 1.1)
    bgP(G, 4)
    g = clamp((u - tc) / 0.3)
    gone = u > tco + 0.1
    if not gone:
        for x in (300, 980): G.rect(x - 120, 560, x + 120, 610, '#ffffff', cam=True, r=10, outline=INK, ow=5)
        guest(G, 'flour', 300, 562, 250, u, 0.05)
        actor(G, 'cooldipper', 980, 562, 360, u, anim='still', emo='joy', pose='fingerguns', enter='pop', t0=0.1, gray=0.8 * g, shadow=False, gest=False)
        if g > 0: G.rect(170, 290, 430, 562, '#8a8f9c', alpha=0.35 * g, cam=True)
        for x in (300, 980): label(G, 'SMILING SUBSTITUTE', x, 200, 30, u, tsm - 0.1 + (x > 500) * 0.15, bg='#ffe14d', rot=-3 if x < 500 else 3)
        if u > tc:
            for x in (300, 980): cross(G, x, 420, 140, 22, u=u, t0=tc + (x > 500) * 0.12, cam=True)
    else:
        for x in (300, 980): poof(G, x, 450, tco + 0.1, 280)
        hearts_float(G, 640, 330, n=6, spread=260, rise=220, size=46)
    actor(G, 'pinkie', 640, 730, 470, u, face=1, anim='rap', amp=0.7, emo=ent('soft' if u < tc else 'sad' if u < tco else 'smile', 'soft' if u < tc else 'sad' if u < tco else 'determined'), pose=ent('point' if tc < u < tco else None, kit.seq(u, 'hug', tc, 'shrug', tco, 'proud')))
    big(G, "CAN'T HELP YOU", 640, 100, 84, u, tc, fill='#ffffff', stroke=PNK['dark'], rot=-2, shake=8)
    big(G, 'CARRY ON', 640, 190, 100, u, tco, fill=PNK['c'], stroke=PNK['dark'], rot=2, shake=8)


# ------------------------------------------------------------------ what real friendship does
@line(120, tr='black')
def l120(G):
    u = G.u
    tp, ta, th = at(G, 120, 'pushed'), at(G, 120, 'away'), at(G, 120, 'hurt')
    cam(G, 1.0, 1.1, cx=640, cx1=580)
    G.image('pony_gray')
    push = ease_out(ramp(u, tp, 0.6))
    actor(G, 'twilight', 1010, 650, 430, u, face=1, anim='idle', emo='angry' if u < th else 'sad', show={'wing': 'fold'}, gray=0.35, look=(0.6, 0.3), gest=False, pose=ent(None, kit.seq(u, 'fists', th, 'sad')))
    if 0 <= u - tp < 0.5: shockwave(G, G.t0 + tp, 860, 470, '#c9a6ff', r1=520, dur=0.5)
    for k, c in enumerate(('fluttershy', 'rarity', 'applejack', 'rainbow')):
        actor(G, c, 190 + k * 100 - push * (110 + k * 16), 620 + (k % 2) * 16, 300, u, face=1, anim='sad' if push > 0.5 else 'idle', emo='sad' if push > 0.2 else 'uneasy',
              pose='cower' if 0.05 < push < 1 else ('sad' if push >= 1 else None), gray=0.5, dark=0.9, ph=k * 0.4, show={'wing': 'fold'} if c in ('fluttershy', 'rainbow') else None)
    ap = actor(G, 'pinkie', 640 - push * 140, 680, 400, u, face=1, anim='sad' if u > th else 'idle', emo=ent('sad' if u > ta else 'wow', 'cry' if u > th else 'hurt' if u > ta else 'shocked'), pose=ent('cower' if tp < u < th else ('sad' if u >= th else None), kit.seq(u, 'plead', tp, 'recoil', th, 'sit')),
               gray=0.5 * smooth(ramp(u, th, 0.6)))
    cx_, cy_ = ap.pt('chest')
    label(G, 'PUSHED AWAY', 1000, 130, 46, u, tp, bg='#b48cff', rot=3)
    if u > th:
        G.em('💔', cx_ + 10, cy_ - 250, 150 * pop(u, th), rot=math.sin(G.t * 7) * 6, cam=True, outline=True)
        big(G, 'THROUGH AND THROUGH', 400, 110, 52, u, at(G, 120, 'through'), fill='#c9ccd1', stroke='#1a1d29', rot=-3, shake=4)
    G.dim(0.12, '#0b0d18')


@line(121, tr='white')
def l121(G):
    u = G.u
    tc, ts, tr, td = at(G, 121, 'came'), at(G, 121, 'save'), at(G, 121, 'real'), at(G, 121, 'do')
    k = smooth(ramp(u, ts - 0.15, 0.5))
    cam(G, 1.0, 1.14, cx=640, cy=370, shake=6 * math.exp(-max(0, u - ts) * 4) if u > ts else 0)
    G.image('pony_day'); G.grade(sat=0.15 + 0.85 * k)
    if k > 0:
        rainbow_arc(G, 640, 700, 560, w=22, k=ramp(u, ts - 0.1, 0.5), alpha=0.9)
        G.glow(700, 430, 420, '#ffffff', 0.5 * k)
    rush = ease_out(ramp(u, tc - 0.15, 0.6))
    actor(G, 'twilight', 720, 650, 420, u, face=-1, anim='idle' if k < 0.5 else 'bounce', amp=0.5, emo='sad' if u < ts - 0.2 else ('wow' if k < 0.6 else 'joy'),
          pose='cower' if u < ts - 0.2 else ('hug' if k > 0.6 else None), gray=0.5 * (1 - k), show={'wing': 'fold'} if k < 0.6 else {'wing': 'open'})
    for i, (c, xa, xb, f) in enumerate((('rainbow', -300, 300, 1), ('applejack', -440, 140, 1), ('rarity', 1500, 1045, -1), ('fluttershy', 1620, 1160, -1))):
        r2 = ease_out(ramp(u, ts - 0.1 + i * 0.1, 0.5))
        actor(G, c, lerp(xa, xb, r2), 610 + (i % 2) * 22, 300, u, face=f, anim='bounce', amp=0.5, emo='joy', ph=i * 0.3, show={'wing': 'open'} if c in ('rainbow', 'fluttershy') else None)
    actor(G, 'pinkie', lerp(-320, 480, rush), 670 - math.sin(rush * math.pi) * 90, 420, u, face=1, anim='bounce' if rush >= 1 else 'still', amp=0.6, emo=ent('shout' if rush < 1 else 'joy', 'yell' if rush < 1 else 'determined' if u < tr else 'love'),
          pose=ent('leap' if rush < 1 else ('hug' if u > ts else None), 'leap' if rush < 1 else kit.seq(u, 'fists', ts, 'hug', td, 'cheer')))
    if u > ts:
        shockwave(G, G.t0 + ts, 640, 430, '#ffffff', r1=900, dur=0.6)
        glitter_burst(G, G.t0 + ts, 640, 430, n=160, a0=-180, a1=180, speed=1100, life=2.4, cam=True)
        hearts_float(G, 620, 330, n=6, spread=220, rise=240, size=46)
    big(G, 'I CAME BACK', 400, 110, 84, u, tc - 0.1, fill='#ffffff', stroke=PNK['dark'], rot=-4, shake=8, out=tr - 0.1)
    big(G, 'REAL FRIENDSHIPS', 640, 110, 92, u, tr - 0.1, grad=('#fff06a', '#ff9f1c'), rot=-3, shake=10)
    big(G, 'DO!', 1040, 220, 130, u, td - 0.05, fill='#ffffff', stroke='#e11d48', stroke2=INK, rot=6, shake=14)


@line(122)
def l122(G):
    u = G.u
    tl, tj, tc = at(G, 122, 'laughter'), at(G, 122, 'jokes'), at(G, 122, 'chore')
    k = smooth(ramp(u, tl - 0.15, 0.4))
    cam(G, 1.0, 1.1, cx=640, cx1=680)
    bgP(G, 2 if k > 0.5 else 4)
    if k < 1: G.grade(sat=0.35 + 0.65 * k)
    ac = actor(G, 'cheese', 860, 670, 450, u, face=-1, anim='sad' if k < 0.5 else 'bounce', amp=0.7, emo='sad' if k < 0.5 else 'joy', pose='sad' if k < 0.5 else ('cheer' if u > tl + 0.3 else None),
               gray=0.75 * (1 - k))
    ap = actor(G, 'pinkie', 400, 670, 440, u, face=1, anim='rap', amp=0.8, emo=ent('soft' if k < 0.5 else 'joy', 'soft' if k < 0.5 else 'laugh'), pose=ent('point' if k < 0.5 else None, 'hug' if k < 0.5 else 'cheer'))
    hx, hy = ap.pt('hoofFR')
    G.em('🐔', 610 + math.sin(G.t * 7) * 10, 420 + math.cos(G.t * 9) * 8, 130, rot=math.sin(G.t * 8) * 25, cam=True, outline=True)
    if k >= 1: haha(G, 8, 5, area=(560, 90, 1220, 330), u=u, t0=tl, step=0.07, size=64)
    if u > tj - 0.15:
        clipboard(G, 190, 250, 300, 300, 'CHORE LIST', ['1. TELL JOKE', '2. TELL JOKE', '3. TELL JOKE', '4. (SIGH)'], u, tj - 0.15, rot=-6, step=0.12)
        if u > tc: cross(G, 190, 270, 150, 18, u=u, t0=tc, cam=False)


@line(123, tr='white')
def l123(G):
    u = G.u
    to, tm, tr = at(G, 123, 'only'), at(G, 123, 'making'), at(G, 123, 'roar')
    cam(G, 1.0, 1.12, shake=9 * math.exp(-max(0, u - tr) * 4) if u > tr else 0)
    bgP(G, 1)
    cannon(G, 100, 600, 210, face=1, fire=[tr, tr + 0.25])
    cannon(G, 1190, 600, 210, face=-1, fire=[tr + 0.12], seed=91)
    actor(G, 'pinkie', 420, 600, 400, u, face=1, anim='rap', amp=0.9, emo=ent('joy', 'proud' if u < tm else 'giggle' if u < tr else 'laugh'), pose=ent('cheer' if u > tr else None, kit.seq(u, 'shrug', tm, 'open', tr, 'cheer')))
    cheese(G, 860, 600, 290, u, 0.0, 'happy', face=-1, enter='right')
    crowd(G, ['fluttershy', 'twilight', 'rarity', 'applejack', 'rainbow', 'maud', 'starlight'], (130, 1150), 790, 290, u, 0.1, 0.05, face=[1, 1, 1, 1, -1, -1, -1], cam_=False, dark=0.9)
    if u > tm: haha(G, 10, 3, area=(120, 70, 1160, 300), u=u, t0=tm, step=0.08, size=66)
    big(G, 'THE ONLY PONY', 640, 110, 76, u, to - 0.2, fill='#ffffff', stroke=PNK['dark'], rot=-3, shake=6, out=tm)
    if to + 0.1 < u < tm: strike(G, 640, 110, 560, u, to + 0.1, th=14, rot=-3)
    big(G, 'ROAR!', 640, 210, 190, u, tr, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=-5, shake=18)
    impact(G, tr, 12)


@line(124, tr='pink')
def l124(G):
    u = G.u
    tc, tm, ta = at(G, 124, 'cutie'), at(G, 124, 'medal'), at(G, 124, 'above')
    kx, ky = lm('pinkie', 'cutie', 520, 700, 620, 1)
    z = ease_io(ramp(u, tc - 0.3, 0.8))
    G.set_cam(lerp(1.0, 1.75, z) * (1 + 0.02 * G.pulse), lerp(640, kx + 110, z), lerp(360, ky - 20, z), math.sin(G.t * 0.9) * 0.4, 0, 0)
    bgP(G, 3)
    ap = actor(G, 'pinkie', 520, 700, 620, u, face=1, anim='idle', amp=0.3, emo=ent('soft', 'shy' if u < tm else 'determined'), gest=False)
    kx, ky = ap.pt('cutie')
    G.circle(kx, ky, 74 + math.sin(G.t * 6) * 5, '#ffffff', cam=True, w=6, alpha=0.9 * z)
    sparkles(G, 8, seed=2, area=(kx - 110, ky - 110, kx + 110, ky + 110), size=12, cam=True, k=z)
    label(G, 'CUTIE MARK', 330, 150, 50, u, tc, bg=BLUE)
    if u > tm - 0.2:
        G.em('🥇', 1010, 330, 210 * pop(u, tm - 0.2), rot=-8, cam=False, outline=True)
        cross(G, 1010, 330, 105, 22, u=u, t0=tm + 0.1, cam=False)
        label(G, 'NOT A MEDAL', 1010, 160, 44, u, tm, bg='#ffffff', rot=3)
    if u > ta - 0.1:
        label(G, 'ABOVE THE REST', 1000, 520, 38, u, ta - 0.1, bg='#ffe14d', rot=-3)
        strike(G, 1000, 520, 340, u, ta + 0.25, rot=-3)


@line(125)
def l125(G):
    u = G.u
    tr, tt, tl, tb = at(G, 125, 'reminder'), at(G, 125, 'thing'), at(G, 125, 'love'), at(G, 125, 'best')
    cam(G, 1.0, 1.1, cy=370, cy1=330)
    G.image('pony_day')
    ap = actor(G, 'pinkie', 260, 690, 430, u, face=1, anim='bounce', amp=0.5, emo=ent('joy' if u > tl else 'soft', 'love' if u > tl else 'soft'), look=(0.5, -0.8), pose=ent('sit' if u < tl else 'cheer', kit.seq(u, 'sit', tl, 'rear', tb, 'cheer')))
    kx, ky = ap.pt('cutie')
    who = ('twilight', 'mabel', 'rainbow')
    for k in range(3):
        j = ease_out(ramp(u, 0.15 + k * 0.18, 1.5))
        if j <= 0: continue
        x = lerp(kx, (610, 830, 1050)[k], j) + math.sin(G.t * 1.6 + k * 2) * 12; y = lerp(ky, (300, 250, 310)[k], j) + math.sin(G.t * 2 + k) * 8
        r = lerp(10, 104, j)
        balloon(G, x, y, r, (BLUE, YEL, BLUE)[k], sway=math.sin(G.t * 2 + k) * 20)
        if u > tt - 0.2 + k * 0.12:
            actor(G, who[k], x, y + r * 0.62, r * 1.25, u, face=-1, anim='still', emo='joy', shadow=False, outline=False, enter='pop', t0=tt - 0.2 + k * 0.12, gest=False, talk=False)
    label(G, 'A SWEET LITTLE REMINDER', 440, 110, 40, u, tr - 0.1, bg='#ffffff')
    big(G, 'MAKING MY FRIENDS SMILE', 700, 560, 76, u, tl, grad=('#fff06a', '#ff9f1c'), stroke=PNK['dark'], rot=-2, shake=8)
    if u > tb: hearts_float(G, 830, 200, n=7, spread=330, rise=180, size=44)


# ------------------------------------------------------------------ crescendo
@line(126, tr='white')
def l126(G):
    u = G.u
    tl, tb, tp, tc = at(G, 126, 'left'), at(G, 126, 'bubble'), at(G, 126, 'proud'), at(G, 126, 'choice')
    tpop = tb + 0.12
    out = u >= tpop
    cam(G, 1.0, 1.14, cx=640, cy=380, shake=9 * math.exp(-max(0, u - tpop) * 4) if out else 2 * ramp(u, tl, 0.8))
    if not out:
        G.image('bubble_land')
    else:
        G.image('gf_dusk'); fireflies(G); G.glow(640, 430, 460, '#ffd9a8', 0.3)
    actor(G, 'dipper', 770, 670, 400, u, face=-1, anim='idle' if not out else 'bounce', amp=0.5, emo=ent('smile' if not out else 'joy', 'soft' if not out else 'laugh'), pose='open' if not out else 'hug')
    actor(G, 'mabel', 540, 670, 420, u, face=1, anim='idle' if not out else 'bounce', amp=0.5, emo=ent('angry' if not out else 'joy', 'determined' if not out else 'laugh'), pose=ent('punch' if tl < u < tpop else ('hug' if out else None), 'punch' if tl < u < tpop else ('cheer2' if out else 'fists')),
          talk=False)
    if not out:
        w = ramp(u, tl, tpop - tl)
        soap(G, 650 + math.sin(G.t * 30) * 4 * w, 440, 330 + math.sin(G.t * 22) * 8 * w)
        for i in range(int(w * 5)):
            a = i * 1.3 + 0.4
            G.line([(650 + math.cos(a) * 250, 440 + math.sin(a) * 250), (650 + math.cos(a + 0.1) * 300, 440 + math.sin(a + 0.1) * 300), (650 + math.cos(a - 0.05) * 330, 440 + math.sin(a - 0.05) * 330)],
                   '#ffffff', 5, cam=True)
    else:
        shockwave(G, G.t0 + tpop, 650, 440, '#ffd9f4', r1=900, dur=0.5)
        emoji_burst(G, ['🫧', '✨', '🫧'], G.t0 + tpop, 650, 440, n=22, speed=900, size=60, a0=-180, a1=180, cam=True, life=1.6)
        big(G, 'POP!', 650, 200, 200, u, tpop, fill='#ffffff', stroke='#ff5fb0', stroke2=INK, rot=-6, shake=16, out=tp)
        flash_at(G, tpop, 0.7, 0.2, '#ffd9f4')
        actor(G, 'pinkie', 1120, 710, 330, u, face=-1, enter=ent('right', 'trot'), t0=tp - 0.25, anim='bounce', amp=0.8, emo=ent('joy', 'proud'), pose=ent('cheer', kit.seq(u, 'stand', tp + 0.9, 'cheer')))
        actor(G, 'waddles', 230, 690, 190, u, face=1, enter=ent('left', 'trot'), t0=tp, anim='bounce', emo='joy')
        big(G, "I'M SO PROUD!", 640, 120, 100, u, tp, grad=('#fff06a', '#ff9f1c'), stroke=PNK['dark'], rot=-3, shake=10)
        label(G, 'BRAVE CHOICE', 640, 225, 40, u, tc - 0.2, bg='#ffffff', rot=2)


@line(127)
def l127(G):
    u = G.u
    th, tn, ta, tv = at(G, 127, 'happiness'), at(G, 127, 'never'), at(G, 127, 'angry'), at(G, 127, 'voice')
    cam(G, 1.0, 1.1)
    bgP(G, 2)
    actor(G, 'pinkie', 350, 720, 540, u, face=1, anim='rap', amp=0.9, emo=ent('happy', 'soft' if u < tn else 'smirk' if u < ta else 'giggle'), pose=ent('proud' if u < tn else None, kit.seq(u, 'proud', tn, 'shrug', ta, 'point')))
    hug = u > tv - 0.1
    am = actor(G, 'mabel', 900 + (30 if hug else 0), 690, 300, u, face=1, enter='pop', t0=tn - 0.3, anim='bounce' if hug else 'shake', amp=0.5, emo=ent('joy' if hug else 'angry', 'love' if hug else 'furious'),
               pose=ent('hug' if hug else 'hips', 'hug' if hug else 'fists'), talk=False)
    ad = actor(G, 'dipper', 1100 - (30 if hug else 0), 690, 290, u, face=-1, enter='pop', t0=tn - 0.2, anim='bounce' if hug else 'shake', amp=0.5, emo='smile' if hug else 'angry',
               pose='hug' if hug else 'point')
    if tn < u and not hug:
        bubble(G, 'YOU ATE MY SMILE DIP?!', 900, 300, 24, u, tn, tail='bl', w=230, shout=True)
        bubble(G, 'YOU BEDAZZLED MY FACE!', 1090, 400, 24, u, tn + 0.35, tail='br', w=230, shout=True)
        G.em('💢', 1000, 470 + math.sin(G.t * 12) * 6, 80, cam=True)
    if hug:
        hearts_float(G, 1000, 430, n=5, spread=140, rise=200, size=46)
        label(G, 'AWKWARD SIBLING HUG', 1000, 330, 34, u, tv - 0.1, bg='#ffffff', rot=3)
        G.txt('pat pat', 1000, 392, 30, font='marker', fill='#ffffff', stroke=INK, sw=0.16, rot=3, cam=False, alpha=clamp((u - tv) / 0.15))
    big(G, 'HAPPINESS', 520, 110, 120, u, th - 0.1, grad=('#fff06a', '#ffffff'), stroke=PNK['dark'], stroke2='#ffffff', rot=-3, shake=10)
    label(G, 'IS MORE THAN "NEVER FIGHTING"', 620, 210, 34, u, tn, bg=PNK['c'], rot=-3)


@line(128, tr='white')
def l128(G):
    u = G.u
    tw, td, tc = at(G, 128, 'wonderful'), at(G, 128, 'disaster'), at(G, 128, 'compliment')
    cam(G, 1.0, 1.12, shake=5 * math.exp(-max(0, u - td) * 3) if u > td else 0)
    bgM(G, 4)
    glitter_rain(G, 70, 4, t0=G.t0 - 3, size=8)
    orbit(G, ['🧶', '✨', '🪝', '🔥', '🎨', '🩹', '⭐', '🧦'], 640, 400, 430, 150, 76, 0.22, u, td - 0.2, 0.05)
    am = actor(G, 'mabel', 640, 700, 500, u, anim='bounce', amp=0.8, pose=ent('shrug' if u < tc else 'cheer', kit.seq(u, 'proud', td, 'ow', tc, 'cheer')), emo=ent('smug' if u < tc else 'joy', 'proud' if u < td else 'shocked' if u < tc else 'laugh'))
    cx_, cy_ = am.pt('chest')
    actor(G, 'waddles', 900, 690, 200, u, face=-1, anim='bounce', emo='happy', enter='pop', t0=td, pose=ent(None, kit.dance(G, ['stand', 'cheer', 'sit', 'cheer'], 2)))
    actor(G, 'pinkie', 200, 720, 330, u, face=1, anim='rap', amp=0.8, emo=ent('joy', 'grin' if u < tc else 'wink'), pose=ent('point', kit.seq(u, 'point', tc, 'fingerguns')))
    big(G, 'WONDERFUL', 330, 90, 92, u, tw - 0.05, fill='#ffffff', stroke=MAB['dark'], rot=-4, shake=8)
    big(G, 'DISASTER', 930, 130, 120, u, td - 0.05, grad=('#ffe14d', '#ff9f1c'), stroke=INK, stroke2='#ffffff', rot=5, shake=16)
    if u > tc - 0.2:
        G.em('🏅', cx_ + 70, cy_ + 10, 110 * pop(u, tc - 0.2), rot=10, cam=True, outline=True)
        stamp(G, '100% COMPLIMENT', 1010, 330, 50, u, tc, color='#22a559', rot=8)
    impact(G, td - 0.05, 10)


@line(129)
def l129(G):
    u = G.u
    tj, tcp, tf, ta = at(G, 129, "joy's"), at(G, 129, 'competition'), at(G, 129, 'final'), at(G, 129, 'argument')
    ch = ramp(u, tf - 0.2, G.d - tf + 0.2)
    cam(G, 1.0, 1.2, cx=640, cx1=560, cy1=390, shake=7 * ch)
    G.rays('#c2267f', '#8e1560', n=18, rot=G.t * (0.05 + 0.3 * ch), dark=120)
    speedlines(G, cx=520, cy=380, alpha=0.2 + 0.4 * ch)
    actor(G, 'mabel', 1090, 700, 360, u, face=-1, anim='idle', emo=ent('smug' if u < tf else 'wow', 'smirk' if u < tf else 'nervous'), pose=ent('hips' if u < tf else 'ow', kit.seq(u, 'cross', tf, 'recoil')))
    actor(G, 'pinkie', 200, 700, 470, u, face=1, anim='rap', amp=0.9, emo=ent('smug' if u < tf else 'shout', 'smirk' if u < tf else 'yell'), pose=ent('point' if u > tf else None, kit.seq(u, 'think', tcp, 'flex', tf, 'pointup', ta, 'point')))
    mx, my = cannon(G, 470, 700, 330, face=1, rot=-6 * ch)
    if ch > 0:
        G.glow(mx, my, 90 + 190 * ch + math.sin(G.t * 40) * 14, '#fff6c0', 0.5 + 0.5 * ch)
        r = rng(int(G.t * 30))
        for i in range(int(8 * ch) + 2):
            a = r.uniform(0, 6.28); d = r.uniform(60, 200) * (0.5 + ch)
            G.line([(mx + math.cos(a) * d, my + math.sin(a) * d), (mx + math.cos(a) * d * 0.6, my + math.sin(a) * d * 0.6)], '#ffffff', 5, cam=True)
    meter(G, 380, 96, 520, 34, 0.25 + 0.75 * ch if u > tj else 0.25, label_='JOY-O-METER')
    label(G, 'JOY: A COMPETITION?', 640, 180, 36, u, tcp - 0.2, bg='#ffffff', out=tf)
    big(G, 'FINAL ARGUMENT!', 700, 250, 110, u, tf, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=-4, shake=10 + 14 * ch)


@line(130, tr='white')
def l130(G):
    u = G.u
    tg, tgo, ts = at(G, 130, 'glitter'), at(G, 130, 'good'), at(G, 130, 'sparkle')
    cam(G, 1.0, 1.1)
    bgM(G, 2)
    k = pop(u, ts)
    crowd(G, ['stan', 'dipper', 'waddles', 'ford'], [820, 960, 1080, 1190], 660, 300, u, tgo - 0.3, 0.06, face=-1, dark=0.92)
    am = actor(G, 'mabel', 400, 700, 500, u, anim='bounce', amp=0.9, emo=ent('joy', 'starstruck' if u > ts else 'excited'), pose=ent('cheer', kit.seq(u, 'open', tg, 'cheer', ts, 'disco')))
    hx, hy = am.pt('handR')
    glitter_burst(G, G.t0 + tg, hx, hy - 20, n=200, a0=-150, a1=10, speed=1200, life=2.6, size=10, cam=True)
    if k > 0: sparkles(G, 44, seed=8, size=24, k=k, cam=False); glitter_rain(G, 90, 5, t0=G.t0 + ts - 1.0, size=8)
    big(G, 'YOUR GLITTER:', 300, 80, 58, u, tg - 0.15, fill='#ffffff', stroke=MAB['dark'], rot=-3, shake=6)
    big(G, 'GOOD TIMES', 880, 84, 80, u, tgo - 0.1, fill=MAB['c'], stroke=MAB['dark'], rot=2, shake=8)
    big(G, '+ SPARKLE', 900, 196, 92, u, ts, grad=('#ffffff', '#ff7ad9'), stroke=MAB['dark'], stroke2='#ffffff', rot=3, shake=12)


@line(131, tr='flash')
def l131(G):
    u = G.u
    tb, tbe = at(G, 131, 'bad'), at(G, 131, 'better')
    k = smooth(ramp(u, tbe - 0.12, 0.3))
    cam(G, 1.0, 1.1, shake=6 * math.exp(-max(0, u - tbe) * 5) if u > tbe else 0)
    G.image('pony_day'); G.grade(sat=0.1 + 0.9 * k)
    if k < 1:
        G.dim(0.25 * (1 - k), '#1a2233')
        prop(G, 'cloud_dark', 900, 300, 190, alpha=1 - k); rain(G, 770, 1030, 300, 640, n=28, alpha=0.8 * (1 - k))
    if k > 0: rainbow_arc(G, 640, 720, 560, w=22, k=k, alpha=0.95)
    actor(G, 'fluttershy', 900, 660, 380, u, face=-1, anim='sad' if k < 0.5 else 'bounce', emo='sad' if k < 0.5 else 'joy', pose='sad' if k < 0.5 else None, gray=0.6 * (1 - k),
          show={'wing': 'fold'} if k < 0.5 else {'wing': 'open'})
    actor(G, 'pinkie', 420, 670, 440, u, face=1, anim='rap', amp=0.9, emo=ent('soft' if k < 0.5 else 'joy', 'soft' if k < 0.5 else 'laugh'), pose='hug' if k < 0.5 else 'cheer')
    if u > tbe: confetti_burst(G, G.t0 + tbe, 560, 420, n=140, a0=-140, a1=-20, speed=1300, cam=True)
    big(G, 'BAD TIMES', 420, 110, 84, u, tb - 0.15, fill='#c9ccd1', stroke='#1a1d29', rot=-3, shake=4, out=tbe)
    big(G, 'BETTER!', 640, 130, 150, u, tbe - 0.05, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=-4, shake=14)


@line(132)
def l132(G):
    u = G.u
    tt, th = at(G, 132, 'trophy'), at(G, 132, 'home')
    cam(G, 1.0, 1.1, cx=640, cx1=700)
    bgP(G, 1)
    s = ease_io(ramp(u, tt - 0.35, 0.7))
    tx = lerp(560, 900, s)
    actor(G, 'pinkie', 300, 690, 450, u, face=1, anim='rap', amp=0.6, emo=ent('soft', 'smile'), pose=ent('point', kit.seq(u, 'grab', th, 'open')))
    actor(G, 'mabel', 1100, 690, 400, u, face=-1, anim='idle', emo=ent('wow' if s > 0.5 else 'uneasy', 'awe' if s > 0.5 else 'confused'), pose=ent('open' if s > 0.5 else None, 'grab' if s > 0.5 else 'think'))
    G.glow(tx, 470, 220, '#fff06a', 0.7)
    G.em('🏆', tx, 500, 260, rot=math.sin(G.t * 5) * 4 * (1 - s), cam=True, outline=True)
    sparkles(G, 10, seed=3, area=(tx - 160, 330, tx + 160, 640), size=16, cam=True)
    for i in range(4): G.line([(tx - 180 - i * 40, 420 + i * 44), (tx - 260 - i * 40, 420 + i * 44)], '#ffffff', 7, alpha=0.8 * math.sin(math.pi * s), cam=True)
    label(G, 'WINNER: MABEL', 900, 160, 50, u, th - 0.1, bg='#ffe14d', rot=3)
    label(G, 'TAKE IT!', 330, 170, 44, u, tt - 0.3, bg='#ffffff', rot=-4)


@line(133, end=BLAST - 0.03)
def l133(G):
    u = G.u
    tf, ts = at(G, 133, 'friend'), at(G, 133, 'sweater')
    cam(G, 1.0, 1.24, cx=640, cy=400, cx1=620, cy1=420)
    G.rays('#ff5fb0', '#ffd1e8', n=16, rot=G.t * 0.08, dark=190)
    toss = ease_in(ramp(u, 0.0, 0.7))
    G.em('🏆', 900 + toss * 500, 450 - math.sin(toss * 2.4) * 380, 220 * (1 - 0.4 * toss), rot=toss * 500, cam=True, outline=True)
    leap = ease_out(ramp(u, tf - 0.35, 0.45))
    actor(G, 'mabel', 750, 690, 460, u, face=-1, anim='bounce' if leap >= 1 else 'idle', amp=0.6, emo=ent('joy' if leap > 0.6 else 'wow', 'love' if leap > 0.6 else 'shocked'), pose='hug' if leap > 0.6 else 'open', talk=False)
    actor(G, 'pinkie', lerp(260, 540, leap), 690 - math.sin(leap * math.pi) * 130, 450, u, face=1, anim='bounce' if leap >= 1 else 'still', amp=0.6, emo=ent('joy', 'love' if leap >= 1 else 'excited'),
          pose='leap' if 0 < leap < 1 else ('hug' if leap >= 1 else None))
    if leap >= 1:
        hearts_float(G, 640, 330, n=10, spread=260, rise=280, size=56)
        G.glow(640, 430, 420, '#ffffff', 0.35)
    big(G, 'A FRIEND', 300, 84, 96, u, tf - 0.1, fill='#ffffff', stroke=PNK['dark'], rot=-4, shake=8)
    big(G, 'IN A SWEATER!', 840, 190, 96, u, ts - 0.1, grad=('#fff06a', '#ff9f1c'), stroke=PNK['dark'], stroke2='#ffffff', rot=3, shake=12)
    fz = ramp(u, ts, G.d - ts)
    cx_, cy_ = cannon(G, 1210, 700, 190, face=-1, cam_=True)
    G.em('✨', cx_ + 150, cy_ + 60 + math.sin(G.t * 30) * 4, 50 + 30 * fz, rot=G.t * 300, cam=True)


@shot(BLAST - 0.03, cut_time(134), cap='none', tr='white')
def blast(G):
    u = G.u
    cam(G, 1.3, 1.05, shake=16 * math.exp(-u * 4))
    G.rays('#fff06a', '#ff5fb0', n=22, rot=G.t * 0.3, dark=220)
    speedlines(G, alpha=0.5)
    confetti_burst(G, BLAST, 640, 400, n=460, seed=99, a0=-180, a1=180, speed=1900, life=4.0, size=14, vt=500)
    shockwave(G, BLAST, 640, 400, '#ffffff', r1=1100, dur=0.5, cam=False)
    emoji_burst(G, ['🎉', '🎈', '🧁', '⭐', '💖'], BLAST, 640, 400, n=26, speed=1300, size=80, a0=-180, a1=180, life=3.0)
    G.em('🎉', 640, 380, 360 * pop(u, 0.02), rot=math.sin(G.t * 20) * 8, cam=True, outline=True)


# ------------------------------------------------------------------ excited spoken outro
def party_bg(G, k=2):
    bgP(G, k)
    confetti_burst(G, BLAST, 640, 400, n=460, seed=99, a0=-180, a1=180, speed=1900, life=4.0, size=14, vt=500)
    confetti_rain(G, 70, seed=31, size=10, speed=260, t0=BLAST)


@line(134, tr='none')
def l134(G):
    u = G.u
    ts = at(G, 134, 'so')
    cam(G, 1.2, 1.3, cx=600, cy=330, shake=8 * math.exp(-max(0, u - ts) * 6) if u > ts else 0)
    party_bg(G, 2)
    actor(G, 'mabel', 1060, 700, 330, u, face=-1, anim='tremble', amp=0.3, emo=ent('wow', 'shocked'), pose=ent(None, 'recoil'), tint=('#ffffff', 0.12))
    actor(G, 'pinkie', 470, 900, 860, u, face=1, anim='bounce', amp=0.5, emo=ent('shout' if u > ts else 'joy', 'scream' if u > ts else 'excited'), pose=ent(None, 'cheer'), shadow=False)
    big(G, 'SO!', 930, 230, 300, u, ts, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=6, shake=20)


@line(135, tr='flash')
def l135(G):
    u = G.u
    tb, ts = at(G, 135, 'best-friend'), at(G, 135, 'sweaters')
    cam(G, 1.0, 1.1)
    party_bg(G, 3)
    actor(G, 'pinkie', 260, 700, 440, u, face=1, anim='bounce', amp=0.9, emo=ent('joy', 'starstruck'), pose=ent('cheer', kit.seq(u, 'plead', ts, 'cheer')))
    actor(G, 'mabel', 1040, 700, 420, u, face=-1, anim='bounce', amp=0.7, emo=ent('wow' if u < ts + 0.3 else 'joy', 'awe' if u < ts + 0.3 else 'scream'), pose=ent('cheer' if u > ts + 0.3 else 'open', kit.seq(u, 'shock', ts + 0.3, 'cheer2')))
    for k, nm in enumerate(('sweater_bff_pink', 'sweater_bff_blue')):
        s_ = pop(u, tb + k * 0.15)
        x = 530 + k * 230
        G.glow(x, 400, 190, '#ffffff', 0.5 * s_)
        prop(G, nm, x, 540 + math.sin(G.t * 5 + k) * 8, 290, rot=(-8, 8)[k] + math.sin(G.t * 4 + k) * 3, s_=s_)
    sparkles(G, 14, seed=2, area=(380, 220, 900, 560), size=18, cam=True)
    big(G, 'BEST-FRIEND SWEATERS?!', 640, 130, 92, u, tb, grad=('#fff06a', '#ffffff'), stroke=PNK['dark'], stroke2='#ffffff', rot=-3, shake=12)


@line(136, tr='flash')
def l136(G):
    u = G.u
    tm, tb = at(G, 136, 'matching'), at(G, 136, 'bracelets')
    cam(G, 1.05, 1.18, cx=640, cy=400)
    party_bg(G, 4)
    ap = actor(G, 'pinkie', 330, 720, 480, u, face=1, anim='bounce', amp=0.6, emo=ent('joy', 'excited'), pose='point')
    am = actor(G, 'mabel', 960, 720, 450, u, face=-1, anim='bounce', amp=0.6, emo=ent('joy', 'love'), pose='point')
    hx, hy = ap.pt('hoofFR'); mx, my = am.pt('handR')
    s_ = pop(u, tb - 0.25)
    for k in range(2):
        x = 560 + k * 170
        G.glow(x, 400, 150, '#fff6a0', 0.6 * s_)
        prop(G, 'bracelet', x, 480, 170, rot=(-12, 12)[k] + math.sin(G.t * 5 + k) * 6, s_=s_)
    starburst(G, 645, 400, 60 * s_ * (1 + 0.2 * math.sin(G.t * 12)), n=8, color='#ffffff', rot=G.t * 60, outline=None)
    big(G, 'MATCHING', 300, 80, 84, u, tm, fill='#ffffff', stroke=PNK['dark'], rot=-4, shake=8)
    big(G, 'FRIENDSHIP BRACELETS?!', 700, 180, 74, u, tb - 0.35, grad=('#fff06a', '#ff9f1c'), stroke=PNK['dark'], stroke2='#ffffff', rot=2, shake=12)


@line(137, tr='white')
def l137(G):
    u = G.u
    tp, tc, tf, tb = at(G, 137, 'party'), at(G, 137, 'celebrate'), at(G, 137, 'friendship'), at(G, 137, 'bracelets')
    cam(G, 1.0, 1.14, cy=370, shake=4 + (8 * math.exp(-max(0, u - tb) * 4) if u > tb else 0))
    G.image('pony_day')
    balloons_up(G, 12, 4, 110, 90)
    confetti_rain(G, 90, seed=31, size=10, speed=260, t0=G.t0 - 2)
    cannon(G, 70, 610, 230, face=1, fire=[tp, tc + 0.1, tb], cam_=True)
    cannon(G, 1210, 610, 230, face=-1, fire=[tp + 0.15, tf, tb + 0.1], seed=71, cam_=True)
    crowd(G, ['stan', 'twilight', 'rainbow', 'cranky', 'matilda', 'rarity', 'fluttershy', 'ford'], (190, 1090), 600, 290, u, tp - 0.1, 0.05, face=[1, 1, 1, 1, -1, -1, -1, -1], dark=0.9)
    crowd(G, ['dipper', 'spike', 'cheese', 'gnome', 'gummy', 'applejack', 'maud', 'waddles'], [120, 250, 400, 850, 925, 1010, 1120, 1215], 700, 300, u, tc - 0.1, 0.05, face=[1, 1, 1, -1, -1, -1, -1, -1])
    actor(G, 'pinkie', 520, 720, 430, u, face=1, anim='bounce', amp=1.0, emo=ent('shout', 'scream'), pose=ent('cheer', kit.seq(u, 'cheer', tc, 'rear', tf, 'leap', tb, 'cheer')))
    actor(G, 'mabel', 760, 720, 420, u, face=-1, anim='bounce', amp=1.0, emo=ent('joy', 'laugh' if u < tf else 'scream'), pose=ent('cheer', kit.seq(u, 'cheer', tc, 'dab', tf, 'disco', tb, 'cheer2')), talk=False)
    bunting(G, 40, k=ease_out(ramp(u, 0.0, 0.4)))
    big(G, 'A PARTY', 640, 150, 150, u, tp - 0.1, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=-4, shake=14, out=tc)
    big(G, 'TO CELEBRATE', 640, 150, 110, u, tc, fill='#ffffff', stroke=PNK['dark'], rot=3, shake=10, out=tf)
    big(G, 'OUR FRIENDSHIP', 640, 140, 100, u, tf, fill=PNK['c'], stroke=PNK['dark'], rot=-3, shake=10, out=tb)
    big(G, 'BRACELETS?!', 640, 160, 170, u, tb, grad=('#ffffff', '#fff06a'), stroke='#e11d48', stroke2=INK, rot=-4, shake=20)
    impact(G, tb, 12)


@line(138, tr='flash')
def l138(G):
    u = G.u
    to, tc, tw = at(G, 138, 'ooh'), at(G, 138, 'can'), at(G, 138, 'waddles')
    cam(G, 1.0, 1.16, cx=640, cx1=720, cy1=400)
    party_bg(G, 1)
    G.glow(860, 520, 300 * pop(u, tw - 0.2), '#ffffff', 0.7)
    actor(G, 'mabel', 1120, 700, 360, u, face=-1, anim='bounce', amp=0.5, emo=ent('smug', 'giggle'), pose=ent('hips', kit.seq(u, 'hips', tw, 'cheer')))
    aw = actor(G, 'waddles', 860, 680, 300, u, face=-1, enter='pop', t0=tw - 0.25, anim='bounce', amp=0.7, emo='happy', pose=ent(None, kit.seq(u, 'stand', tw + 0.5, 'cheer')))
    if aw:
        hx, hy = aw.pt('head_top')
        party_hat(G, hx + 6, hy + 16, 100, rot=10, cam=True)
        sparkles(G, 12, seed=6, area=(700, 380, 1020, 700), size=16, cam=True)
        label(G, 'GUEST OF HONOR?', 860, 330, 38, u, tw + 0.1, bg='#ffb3c8', rot=3)
    actor(G, 'pinkie', 380, 700, 500, u, face=1, anim='tremble' if u < tc else 'bounce', amp=0.6, emo=ent('wow' if u < tw else 'joy', 'awe' if u < tc else 'plead' if u < tw else 'excited'), pose=ent('rear' if u > tw else None, kit.seq(u, 'shock', tc, 'plead', tw, 'rear')))
    big(G, 'OOH!', 300, 140, 200, u, to, fill='#ffffff', stroke='#ff5fb0', stroke2=INK, rot=-8, shake=14)


@line(139, tr='flash')
def l139(G):
    u = G.u
    ts = [w['t0'] - G.t0 for w in L(139)['words']]
    k = sum(1 for t in ts if u >= t)
    last = u - ts[min(k, 5) - 1] if k else 0.0
    cam(G, 1.0 + 0.04 * k, 1.04 + 0.05 * k, cx=640, cy=380, pulse=0.02, punch=0.0, shake=10 * math.exp(-last * 7) if k else 0)
    c1, c2 = PRAY[(k + 1) % 4]
    G.rays(c1, c2, n=14 + 2 * k, rot=G.t * 0.05 * (1 + k), dark=180, cy=400)
    confetti_rain(G, 60, seed=31, size=10, speed=260, t0=BLAST)
    am = actor(G, 'mabel', 700, 600, 300, u, face=-1, anim='idle', emo=ent('smug' if k < 5 else 'joy', ('thinking', 'smirk', 'suspicious', 'cheeky', 'smirk')[min(k, 4)] if k < 5 else 'laugh'), pose=ent('think' if k < 5 else 'cheer', ('think', 'cross', 'hips', 'think', 'shrug')[min(k, 4)] if k < 5 else 'cheer'), talk=False)
    aw = actor(G, 'waddles', 560, 600, 200, u, face=1, anim='idle', emo='happy')
    hx, hy = aw.pt('head_top'); party_hat(G, hx - 4, hy + 12, 70, rot=-10, cam=True)
    spots = [(170, 700, 400, 1, 0), (1110, 700, 400, -1, 0), (330, 250, 300, 1, 180), (960, 250, 300, -1, 180), (640, 1010, 760, 1, 0)]
    for i in range(min(k, 5)):
        x, y, h, f, r = spots[i]
        actor(G, 'pinkie', x, y, h, u, face=f, rot=r, enter='pop', t0=ts[i], edur=0.2, anim='tremble', amp=0.5, emo=ent('sad' if i < 4 else 'wow', ('plead', 'cry', 'bawl', 'plead', 'plead')[i]), pose=ent('cheer' if i < 4 else None, ('plead', 'bow', 'plead', 'hug', 'plead')[i]),
              shadow=(r == 0 and i < 4), look=(0.5 * f, -0.3), talk=(i == min(k, 5) - 1), ph=i * 0.7, show={'mouth': 'wavy'} if i < min(k, 5) - 1 else None)
    pos = [(230, 150, 70, -8), (1040, 160, 84, 7), (300, 520, 96, 5), (990, 520, 110, -6), (640, 330, 200, -4)]
    for i in range(min(k, 5)):
        x, y, sz, r = pos[i]
        big(G, 'PLEASE' + ('?!?!' if i == 4 else '-'), x, y, sz, u, ts[i], fill=('#ffffff', PNK['c'], '#ffffff', PNK['c'], '#ffffff')[i], stroke='#e11d48' if i == 4 else PNK['dark'],
            stroke2=INK if i == 4 else None, rot=r, shake=6 + 4 * i)
    if k >= 5 and u > ts[4] + 0.75:
        bubble(G, 'OBVIOUSLY!!', 860, 360, 34, u, ts[4] + 0.75, tail='bl', shout=True)


@shot(L(139)['t1'] + 1, 434.2, cap='none', tr='white')
def outro(G):
    u = G.u
    cam(G, 1.0, 1.12, cy=370, shake=3)
    G.image('pony_day')
    G.glow(640, 420, 520, '#ffffff', 0.3)
    balloons_up(G, 12, 4, 110, 90)
    confetti_rain(G, 100, seed=31, size=10, speed=260, t0=G.t0 - 3)
    cannon(G, 70, 610, 230, face=1, fire=[0.1, 1.9, 3.8], cam_=True)
    cannon(G, 1210, 610, 230, face=-1, fire=[1.0, 2.8, 4.7], seed=71, cam_=True)
    crowd(G, ['stan', 'twilight', 'rainbow', 'cranky', 'matilda', 'rarity', 'fluttershy', 'ford'], (190, 1090), 600, 290, u, 0.0, 0.03, face=[1, 1, 1, 1, -1, -1, -1, -1], dark=0.9)
    crowd(G, ['dipper', 'spike', 'cheese', 'gnome', 'gummy', 'applejack', 'maud'], [120, 250, 390, 880, 955, 1040, 1150], 700, 300, u, 0.0, 0.03, face=[1, 1, 1, -1, -1, -1, -1])
    actor(G, 'pinkie', 500, 720, 440, u, face=1, anim='bounce', amp=1.0, emo=ent('joy', 'love'), pose='hug', talk=False)
    actor(G, 'mabel', 760, 720, 420, u, face=-1, anim='bounce', amp=1.0, emo=ent('joy', 'laugh'), pose='hug', talk=False)
    aw = actor(G, 'waddles', 640, 740, 210, u, face=1, anim='bounce', emo='happy', enter='bottom', t0=0.2)
    hx, hy = aw.pt('head_top'); party_hat(G, hx - 4, hy + 12, 74, rot=-10, cam=True)
    hearts_float(G, 640, 300, n=8, spread=200, rise=240, size=50)
    bunting(G, 40)
    big(G, 'WHO WON?', 640, 150, 170, u, 0.3, grad=('#fff06a', '#ff9f1c'), stroke=INK, stroke2='#ffffff', rot=-4, shake=14, out=2.5)
    big(G, 'YOU DECIDE!', 640, 150, 150, u, 2.5, fill='#ffffff', stroke='#e11d48', stroke2=INK, rot=3, shake=14, out=4.6)
    big(G, 'WINNER: FRIENDSHIP', 640, 130, 104, u, 4.6, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=-3, shake=10)
    label(G, '(AND WADDLES)', 900, 235, 40, u, 5.2, bg='#ffb3c8', rot=4)


@shot(434.2, 438.4, cap='none', tr='black', vig=120)
def credits(G):
    u = G.u
    cam(G, 1.0, 1.04, pulse=0.0, sway=1)
    G.vgrad('#2a0f4a', '#150826')
    sparkles(G, 26, seed=4, size=12, k=0.8)
    actor(G, 'mabel', 170, 700, 300, u, face=1, anim='idle', emo=ent('joy', 'grin'), pose=ent('cheer', 'wave'), cam=False, talk=False)
    actor(G, 'pinkie', 1110, 700, 300, u, face=-1, anim='idle', emo=ent('joy', 'wink'), pose=ent('cheer', 'wave'), cam=False, talk=False)
    big(G, 'MABEL PINES  vs  PINKIE PIE', 640, 130, 76, u, 0.1, grad=('#fff06a', '#ff5fb0'), stroke=INK, stroke2='#ffffff', rot=0, shake=0)
    lines = ['A fan-made parody rap battle', 'Paper cutout edition: the supplied character art, snipped into jointed puppets' if CUTOUT else 'Every character drawn and animated entirely in code', 'Emoji graphics: Twemoji  (c) Twitter, Inc and other contributors  (CC-BY 4.0)',
             'Gravity Falls (c) Disney      My Little Pony (c) Hasbro']
    for k, tx in enumerate(lines):
        G.txt(tx, 640, 260 + k * 62, 30 if k else 38, font='anton', fill='#ffffff' if k != 1 else '#ffe14d', stroke=INK, sw=0.12, alpha=clamp((u - 0.3 - k * 0.2) / 0.3))
    G.txt('THANKS FOR WATCHING!', 640, 560, 54, font='lucky', fill='#ffffff', stroke='#ff4fa3', sw=0.12, alpha=clamp((u - 1.3) / 0.3), rot=-2)
