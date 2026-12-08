"""Round 3 (Mabel) — lyric lines 60..94"""
from base import *

BRIGADE = ['twilight', 'rainbow', 'applejack', 'rarity', 'fluttershy']


def guest(G, kind, x, y, s, u, t0, name=None, cam_=True, hat=True, sad=False):
    """Pinkie's object 'party guests': a turnip bucket, a flour sack and a rock with party hats and googly eyes."""
    sc = pop(u, t0)
    if sc <= 0: return
    bob = abs(math.sin(G.beatf * math.pi + x * 0.01)) * 6
    yy = y - bob
    if kind == 'rock':
        G.em('🪨', x, yy, s * sc, cam=cam_); top = yy - s * 0.92; ey = yy - s * 0.5
    else:
        prop(G, 'turnip_bucket' if kind == 'turnip' else 'flour_sack', x, yy, s * sc, cam_=cam_); top = yy - s * 0.98; ey = yy - s * 0.45
    for dx in (-0.14, 0.14): googly(G, x + dx * s, ey, s * 0.085 * sc, (0, 0.6) if sad else (math.sin(G.t * 2 + x), -0.2), cam=cam_, jig=0.3, seed=int(x) % 7)
    if hat: party_hat(G, x, top + s * 0.06, s * 0.36 * sc, rot=-8, cam=cam_)
    if name: plate(G, name, x, y + 30, 24, bg='#ffffff', fg=INK, font='anton', radius=0.2, cam=cam_, s_=pop(u, t0 + 0.12))


# ------------------------------------------------------------------ spoken intro
@line(60, tail='l', tr='white')
def l60(G):
    u = G.u
    to = at(G, 60, 'ow')
    cam(G, 1.15, 1.25, cx=640, cy=330, shake=6 * math.exp(-max(0, u - to) * 5) if u > to else 0)
    bgM(G, 1)
    am = actor(G, 'mabel', 640, 820, 640, u, anim='tremble' if u > to else 'idle', pose=ent('ow', kit.seq(u, 'recoil', to, 'ow')), emo=ent('shout' if u > to else 'uneasy', 'hurt' if u > to else 'dizzy'), shadow=False)
    sx, sy = am.pt('star')
    if u > to:
        a = u - to
        G.em('💥', sx + 60, sy - 10, 200 * pop(u, to), rot=math.sin(G.t * 12) * 6, alpha=clamp(1.6 - a), cam=True)
        big(G, 'OW!', 1010, 200, 200, u, to, fill='#ffffff', stroke='#e11d48', stroke2=INK, rot=8, shake=16)
        impact(G, to, 12)


@line(61, tail='l')
def l61(G):
    u = G.u
    ts = at(G, 61, 'sweater')
    cam(G, 1.2, 1.36, cx=600, cy=420)
    bgM(G, 1)
    am = actor(G, 'mabel', 560, 860, 680, u, anim='tremble', amp=0.5, pose=ent('ow', 'hold'), emo=ent('sad', 'cry'), shadow=False, look=(0.2, 0.9))
    sx, sy = am.pt('star')
    for k in range(3): G.circle(sx, sy, 70 + k * 26 + math.sin(G.t * 9) * 5, '#ffffff', alpha=0.8 - k * 0.2, cam=True, w=7)
    label(G, 'RIGHT IN THE SWEATER', 960, 260, 46, u, ts - 0.3, bg=MAB['c'], rot=4)
    arrow(G, 900, 310, sx + 110, sy - 20, MAB['c'], u=u, t0=ts - 0.15, cam_=True)
    G.em('🩹', sx + 30, sy + 26, 90 * pop(u, ts + 0.2), rot=-20, cam=True)


@line(62, tail='l')
def l62(G):
    u = G.u
    tw, tp = at(G, 62, 'waddles'), at(G, 62, 'personal')
    cam(G, 1.0, 1.12)
    G.rays('#b3001b', '#7a0012', n=16, rot=G.t * 0.06, dark=120)
    actor(G, 'mabel', 380, 660, 460, u, anim='idle', pose=ent('hips', kit.seq(u, 'hips', tw, 'pointdown', tp, 'fists')), emo=ent('angry', 'annoyed' if u < tp else 'determined'))
    aw = actor(G, 'waddles', 880, 650, 300, u, face=-1, enter='drop', t0=tw, edur=0.3, anim='idle', emo='angry', pose=ent(None, kit.seq(u, 'stand', tw + 0.5, 'fists')))
    if aw:
        fx, fy = aw.pt('face')
        k = ease_out(ramp(u, tp - 0.2, 0.3))
        if k > 0: G.em('🕶️', fx - 6, lerp(fy - 260, fy - 12, k), 150, cam=True)
    stamp(G, "IT'S PERSONAL", 900, 190, 64, u, tp)
    impact(G, tp, 12)


# ------------------------------------------------------------------ verse: Pinkie's record
@line(63, tr='white')
def l63(G):
    u = G.u
    tl, tg = at(G, 63, 'love'), at(G, 63, 'greatest')
    cam(G, 1.0, 1.08)
    bgM(G, 2)
    actor(G, 'mabel', 380, 650, 460, u, anim='rap', pose=ent('shrug' if u < tg + 0.6 else None, kit.seq(u, 'cross', tl, 'shrug', tg, 'facepalm')), emo=ent('uneasy' if u < tg else None, 'annoyed' if u < tl else 'embarrassed'))
    G.em('🧪', 900, 330, 220 * pop(u, tl - 0.1), rot=14, cam=True, outline=True)
    heart(G, 900, 210, 30 * pop(u, tl), cam=True)
    if u > tg:
        plate(G, 'MY BAD.', 900, 480, 44, rot=-5, bg='#fffdf5', fg=INK, font='marker', radius=0.08, cam=True, s_=pop(u, tg))
        G.em('👎', 1090, 300, 110 * pop(u, tg + 0.15), rot=10, cam=True)
    label(G, 'NOT MY GREATEST PLAN', 880, 110, 40, u, tg + 0.2, bg='#ffffff', rot=3)


@line(64)
def l64(G):
    u = G.u
    tb, td = at(G, 64, 'boundaries'), at(G, 64, 'diagram')
    cam(G, 1.0, 1.08)
    G.image('chalkboard')
    ch = '#f5f5ee'
    k1 = ramp(u, tb, 0.5)
    if k1 > 0:
        G.ellipse(760, 350, 150, 150, ch, cam=True, w=6, a0=0, a1=360 * k1)
        G.txt('PERSONAL SPACE', 760, 170, 34, font='marker', fill=ch, stroke=None, sw=0, cam=True, alpha=k1)
    if u > tb + 0.3:
        G.circle(760, 330, 26, ch, cam=True, w=5); G.line([(760, 356), (760, 420)], ch, 5, cam=True)
        G.line([(730, 380), (790, 380)], ch, 5, cam=True); G.line([(760, 420), (738, 462)], ch, 5, cam=True); G.line([(760, 420), (782, 462)], ch, 5, cam=True)
        G.txt('A FRIEND', 760, 492, 26, font='marker', fill=ch, stroke=None, sw=0, cam=True)
    if u > td:
        k2 = ease_out(ramp(u, td, 0.4))
        x = lerp(1200, 900, k2)
        G.line([(x + 140, 350), (x + 20, 350)], '#ff8fc7', 8, cam=True)
        G.poly([(x, 350), (x + 34, 328), (x + 34, 372)], '#ff8fc7', cam=True)
        G.txt('YOU', x + 100, 300, 44, font='marker', fill='#ff8fc7', stroke=None, sw=0, cam=True)
        cross(G, 930, 350, 34, 10, u=u, t0=td + 0.4)
        G.txt('<-- STOP HERE', 1060, 430, 30, font='marker', fill='#ffe14d', stroke=None, sw=0, cam=True, alpha=pop(u, td + 0.5))
    actor(G, 'mabel', 300, 690, 440, u, anim='idle', pose=ent('point', kit.seq(u, 'think', tb, 'pointup', td, 'point')), emo=ent('smug', 'thinking' if u < tb else 'smirk' if u < td else 'determined'), cam=False)


@line(65)
def l65(G):
    u = G.u
    tm, tp = at(G, 65, 'maud'), at(G, 65, 'plan')
    cam(G, 1.0, 1.08)
    G.image('pony_day')
    actor(G, 'maud', 300, 640, 370, u, face=1, anim='still', emo=ent('flat', 'bored'), enter=ent('left', 'walk'), t0=tm - 0.2)
    label(G, 'MAUD', 300, 210, 46, u, tm, bg='#b9bcc9')
    actor(G, 'pinkie', 620, 640, 360, u, face=-1, anim='bounce', amp=0.9, emo=ent('joy', 'excited'), pose=ent(None, kit.seq(u, 'stand', tp + 0.7, 'point', tp + 1.5, 'cheer')), talk=False, enter=ent('right', 'trot'), t0=tp - 0.4)
    clipboard(G, 990, 350, 400, 470, "MAUD'S FRIEND PLAN", ['7:00  FUN', '7:05  MORE FUN', '7:10  MANDATORY FUN', '7:15  FUN REVIEW',
                                                             'ALL DAY:  PINKIE'], u, tp, rot=4, step=0.22)


@line(66)
def l66(G):
    u = G.u
    ts, ta = at(G, 66, 'starlight'), at(G, 66, 'approval')
    cam(G, 1.0, 1.1)
    G.image('pony_sunset')
    actor(G, 'maud', 420, 640, 360, u, face=1, anim='idle', emo=ent('smile', 'soft'), pose=ent(None, kit.seq(u, 'stand', ts + 0.6, 'hug')))
    actor(G, 'starlight', 760, 640, 360, u, face=-1, anim='bounce', amp=0.5, emo='joy', enter='right', t0=ts - 0.3)
    hearts_float(G, 590, 330, n=5, spread=90)
    label(G, 'STARLIGHT', 780, 210, 42, u, ts, bg='#d9a8f0', rot=3)
    stamp(G, 'PINKIE APPROVED', 640, 130, 56, u, ta - 0.5, color='#ff4fa3')
    if u > ta:
        strike(G, 640, 130, 520, u, ta, th=16, rot=-12)
        label(G, 'NOT REQUIRED', 640, 240, 50, u, ta + 0.2, bg='#ffffff')
    actor(G, 'pinkie', 1180, 770, 340, u, face=-1, anim='tremble' if u > ta else 'idle', emo=ent('uneasy', 'shocked' if u > ta else 'suspicious'), pose=ent(None, kit.seq(u, 'think', ta, 'shock')), talk=False, cam=False)


@line(67)
def l67(G):
    u = G.u
    to, tc = at(G, 67, 'obstacle'), at(G, 67, 'connect')
    cam(G, 1.0, 1.08, cx=600, cx1=680)
    G.image('pony_day')
    for k, (ch, x, y, s) in enumerate((('🚧', 260, 600, 150), ('🛞', 470, 610, 120), ('🚧', 700, 600, 150), ('🏁', 1150, 520, 200), ('🪜', 920, 560, 190))):
        G.em(ch, x, y, s * pop(u, to + k * 0.07), cam=True, outline=True)
    for k, c in enumerate(BRIGADE):
        x = ((u * 190 + k * 300) % 1500) - 110
        actor(G, c, x, 640 - abs(math.sin(u * 5 + k * 1.3)) * 70, 240, u, face=1, anim='trot', ph=k * 0.3, emo='uneasy', shadow=False,
              show={'wing': 'fold'})
    actor(G, 'pinkie', 180, 760, 330, u, face=1, anim='bounce', amp=1.1, emo=ent('joy', 'determined' if u < tc else 'excited'), talk=False, pose=ent('cheer', kit.seq(u, 'point', tc, 'cheer')), cam=False)
    label(G, "PINKIE'S FRIENDSHIP OBSTACLE COURSE", 640, 90, 36, u, to, bg=PNK['c'])
    label(G, 'BONDING: MANDATORY', 900, 190, 34, u, tc, bg='#ffffff', rot=3)


@line(68)
def l68(G):
    u = G.u
    ts, tw = at(G, 68, 'smashed'), at(G, 68, 'wrecked')
    cam(G, 1.0, 1.1, shake=10 * math.exp(-max(0, u - ts) * 4) if u > ts else 0)
    G.image('pony_gray') if False else G.image('pony_day')
    actor(G, 'pinkie', 300, 640, 340, u, face=1, anim='tremble', emo=ent('shout' if u < ts else 'wow', 'scared' if u < ts + 0.3 else 'awe'), talk=False, pose=ent('cower', kit.seq(u, 'cower', ts + 0.3, 'shock', tw, 'sit')))
    bx = lerp(1250, 560, ease_in(ramp(u, 0.1, max(0.3, ts - 0.1))))
    if u < ts:
        prop(G, 'boulder', bx, 640, 330, rot=-u * 300)
        speedlines(G, 300, 420, alpha=0.2)
        if int(G.t * 8) % 2 == 0: G.em('⚠️', 300, 220, 110, cam=True)
    else:
        a = u - ts
        if a < 0.5: G.em('💥', 600, 470, 420 * (0.6 + a), alpha=1 - a / 0.5, cam=True)
        emoji_burst(G, ['🪨'], G.t0 + ts, 600, 470, n=16, speed=1000, size=70, a0=-180, a1=0, cam=True)
        shockwave(G, G.t0 + ts, 600, 470, '#ffffff', r1=700)
        big(G, 'SMASH!', 800, 190, 170, u, ts, fill='#ffffff', stroke='#5b5f73', stroke2=INK, rot=6, shake=18)
        flash_at(G, ts, 0.8, 0.18)
    actor(G, 'maud', 760, 640, 380, u, face=-1, anim='still', emo=ent('flat', 'bored'), enter='right', t0=ts - 0.35, edur=0.3, pose=ent('point' if u > ts - 0.1 else None, kit.seq(u, 'stand', ts - 0.12, 'punch', ts + 0.6, 'stand', d=0.1)))
    label(G, 'MAUD: UNBOTHERED', 930, 330, 34, u, tw, bg='#b9bcc9', rot=3)


@line(69)
def l69(G):
    u = G.u
    tp, tu = at(G, 69, 'pies'), at(G, 69, 'undercover')
    cam(G, 1.0, 1.1)
    G.image('pony_day')
    actor(G, 'rainbow', 380, 640, 380, u, face=1, anim='idle', emo='gross', look=(0.6, 0.4), pose=ent(None, kit.seq(u, 'stand', tp - 0.1, 'recoil')))
    G.em('🥧', 600, 560, 150 * pop(u, tp - 0.15), cam=True, outline=True)
    cross(G, 600, 560, 80, 16, u=u, t0=tp + 0.2)
    label(G, 'NO THANKS', 380, 190, 44, u, tp, bg='#9edbf9')
    if u > tu - 0.3:
        k = ease_back(ramp(u, tu - 0.3, 0.35))
        ap = actor(G, 'pinkie', 960, 660 + (1 - k) * 200, 340, u, face=-1, anim='still', emo=ent('smug', 'suspicious'), pose=ent(None, 'crouch'), talk=False, look=(0.8, 0))
        fx, fy = ap.pt('face')
        G.em('🥸', fx - 6, fy - 6, 150 * k, cam=True)
        G.em('🎩', fx + 20, fy - 150, 120 * k, rot=8, cam=True)
        prop(G, 'bush', 1000, 700, 300)
        label(G, 'TOTALLY NOT PINKIE', 990, 190, 38, u, tu, bg='#ffffff', rot=3)


@line(70)
def l70(G):
    u = G.u
    tb, tg = at(G, 70, 'baking'), at(G, 70, 'big')
    cam(G, 1.0, 1.04, pulse=0.01, sway=1)
    G.fill('#0b1220')
    panels = [(40, 40, 620, 340), (660, 40, 1240, 340), (40, 380, 620, 680), (660, 380, 1240, 680)]
    acts = [('idle', 'uneasy', 1), ('trot', 'uneasy', -1), ('still', 'flat', 1), ('tremble', 'shout', -1)]
    for k, (x0, y0, x1, y1) in enumerate(panels):
        G.rect(x0, y0, x1, y1, ['#1f3a34', '#22304a', '#3a2f1f', '#2f1f3a'][k], r=8)
        an, em, f = acts[k]
        actor(G, 'rainbow', (x0 + x1) / 2 + (math.sin(G.t * 2 + k) * 60 if k == 1 else 0), y1 - 20, 230, u, face=f, anim=an, emo=em, cam=False, pose=ent(None, ('nervous', None, 'sit', 'cower')[k]),
              outline=False, shadow=False, gray=0.55)
        rec_frame(G, x0 + 14, y0 + 14, x1 - 14, y1 - 14, label_='CAM 0%d' % (k + 1))
    scanlines(G, 0.22)
    label(G, 'BAKING', 330, 360, 44, u, tb, bg=PNK['c'], out=tg)
    big(G, 'BIG BROTHER', 640, 300, 130, u, tg, fill='#ff2d55', stroke='#ffffff', stroke2=INK, rot=-3, shake=10)
    label(G, 'pinkie is watching', 640, 420, 36, u, tg + 0.35, bg='#ffffff', font='marker')
    if u > tg: G.em('👁️', 640, 560, 130 * pop(u, tg + 0.2), cam=False)


@line(71)
def l71(G):
    u = G.u
    tb, tr_ = at(G, 71, 'busy'), at(G, 71, 'betrayed')
    k = smooth(ramp(u, tr_ - 0.3, 0.8))
    cam(G, 1.0, 1.1, cx=640, cx1=600)
    G.image('pony_day')
    for i, c in enumerate(BRIGADE):
        x = 770 + i * 102
        actor(G, c, x, 600 - (i % 2) * 24, 250, u, face=1 if i < 2 else -1, anim='idle', ph=i * 0.4, emo='smile', dark=0.9)
    G.em('🤫', 960, 300, 90 * pop(u, tb), cam=True); G.em('🎁', 1100, 320, 70 * pop(u, tb + 0.2), cam=True)
    label(G, 'BUSY (PLANNING HER SURPRISE)', 950, 190, 30, u, tb, bg='#ffffff', rot=2)
    G.dim(0.35 * k, '#101425')
    actor(G, 'pinkie', 300, 680, 430, u, face=1, anim=ent('sad' if k > 0.3 else 'idle', 'tremble' if u > tr_ else 'idle'), emo=ent('sad' if k > 0.3 else 'uneasy', 'furious' if u > tr_ else 'suspicious' if u > tb else 'confused'), talk=False, gray=0.7 * k,
          look=(0.8, -0.1), pose=ent(None, kit.seq(u, 'think', tb, 'smugp', tr_, 'fists')))
    big(G, 'BETRAYED?!', 330, 170, 90, u, tr_, fill='#c9ccd1', stroke='#2b2f3a', rot=-5, shake=8)


@line(72)
def l72(G):
    u = G.u
    tp, to = at(G, 72, 'party'), at(G, 72, 'objects')
    cam(G, 1.06, 1.0)
    G.image('room_dark')
    spot(G, 640, 420, 240, 620, 60)
    prop(G, 'table', 640, 650, 200)
    ap = actor(G, 'pinkie', 420, 650, 380, u, face=1, anim='tremble', amp=0.4, emo=ent('uneasy', 'dizzy'), pose=ent(None, kit.seq(u, 'sit', to, 'open')), talk=False, gray=0.35, show={'mouth': 'ee'})
    hx, hy = ap.pt('head_top')
    party_hat(G, hx + 10, hy + 26, 90, rot=-10)
    label(G, 'PARTY OF ONE', 300, 110, 46, u, tp, bg='#8d93a1', fg='#ffffff', tstroke=INK, tsw=0.06)
    for k, (kind, x) in enumerate((('turnip', 760), ('flour', 900), ('rock', 1040))):
        guest(G, kind, x, 640, 170, u, to + k * 0.12)
    label(G, 'GUESTS: OBEDIENT', 900, 250, 36, u, to + 0.4, bg='#ffffff', rot=3)


@line(73)
def l73(G):
    u = G.u
    ts = [at(G, 73, 'bucket'), at(G, 73, 'sack'), at(G, 73, 'pile')]
    k = sum(1 for t in ts[1:] if u >= t - 0.05)
    v = u - (ts[k] - 0.05 if k else 0)
    kinds = ['turnip', 'flour', 'rock']; names = ['MR. TURNIP', 'MADAME LE FLOUR', 'ROCKY']
    cam(G, 1.12 + 0.08 * math.exp(-v * 9), 1.2, cx=640, cy=400, pulse=0.01)
    G.image('room_dark')
    spot(G, 640, 400, 200, 520, 50)
    if v < 0.1: G.flash(0.5 * (1 - v / 0.1))
    guest(G, kinds[k], 640, 610, 380, v, 0.0)
    big(G, names[k], 640, 150, 90, v, 0.05, fill='#ffffff', stroke='#3b2a6c', rot=(-4, 3, -3)[k], shake=6)
    bubble(G, ('...', '...', '(rock noises)')[k], 930, 330, 40, v, 0.3, tail='bl')


@line(74)
def l74(G):
    u = G.u
    tm, ta = at(G, 74, 'miss'), at(G, 74, 'alone')
    cam(G, 1.5, 1.0, cx=640, cy=450, ease=ease_out, pulse=0.0)
    G.image('room_dark')
    spot(G, 640, 470, 170, 480, 30)
    for k, (kind, x) in enumerate((('turnip', 380), ('flour', 900), ('rock', 1040))):
        guest(G, kind, x, 650, 130, 1e3, 0.0, sad=True)
    ap = actor(G, 'pinkie', 640, 650, 300, u, face=1, anim='sad', emo=ent('sad', 'cry' if u > ta else 'gloom'), pose=ent(None, kit.seq(u, 'sad', ta, 'sit')), talk=False, gray=0.6)
    cx_, cy_ = ap.pt('chest')
    plate(G, 'MISS CONGENIALITY', cx_ - 40, cy_ - 30, 20, rot=-28, bg='#ffffff', fg='#ff4fa3', font='anton', radius=0.1, cam=True, s_=pop(u, tm))
    big(G, 'ALONE', 640, 150, 150, u, ta, fill='#c9ccd1', stroke='#1a1d29', rot=0, shake=0)


@line(75)
def l75(G):
    u = G.u
    tb, tp = at(G, 75, 'balloon'), at(G, 75, 'pop')
    cam(G, 1.0, 1.14, cx=640, cx1=700)
    G.rays('#5a3d7a', '#46305f', n=12, rot=G.t * 0.03, dark=140)
    actor(G, 'pinkie', 300, 660, 380, u, face=1, anim='idle', emo=ent('uneasy', 'shocked' if u > tp else 'nervous'), pose=ent(None, kit.seq(u, 'nervous', tp, 'recoil')), talk=False, look=(0.8, -0.6))
    if u < tp:
        G.line([(760, 600), (790, 420)], '#ffffff', 3, cam=True)
        G.em('🎈', 800, 300 + math.sin(G.t * 3) * 8, 300 * pop(u, tb - 0.2), cam=True, outline=True)
        G.txt('TRUST', 800, 290, 44, font='anton', fill='#ffffff', stroke=INK, sw=0.14, cam=True, alpha=pop(u, tb))
        k = ease_in(ramp(u, tb + 0.2, max(0.2, tp - tb - 0.2)))
        px = lerp(1320, 930, k)
        G.em('📌', px, 300, 120, rot=-140, cam=True)
        plate(G, 'DISCORD', px + 110, 240, 30, rot=4, bg='#7a4a2b', fg='#ffe14d', font='anton', radius=0.15, cam=True)
        G.em('😈', px + 110, 330, 90, cam=True)
    else:
        a = u - tp
        if a < 0.45: G.em('💥', 800, 300, 420 * (0.6 + a), alpha=1 - a / 0.45, cam=True)
        big(G, 'POP!', 800, 300, 190, u, tp, fill='#ffffff', stroke='#e11d48', stroke2=INK, rot=8, shake=16)
        confetti_burst(G, G.t0 + tp, 800, 300, n=60, a0=-180, a1=180, speed=800, colors=['#8d93a1', '#c9ccd1', '#5b5f73'], cam=True)
        impact(G, tp, 14)


@line(76, end=258.3, cap='bottom')
def l76(G):
    u = G.u
    tm, tl, ts = at(G, 76, 'mocking'), at(G, 76, 'laughter'), at(G, 76, 'stopped')
    k = smooth(ramp(u, ts, 1.0))
    cam(G, 1.0, 1.22, cx=640, cx1=420, cy1=400, pulse=0.03 * (1 - k))
    G.image('pony_day')
    for i, c in enumerate(BRIGADE):
        actor(G, c, 780 + i * 98, 610 - (i % 2) * 22, 250, u, face=-1, anim='bounce' if u < ts else 'still', amp=0.5, ph=i * 0.4,
              emo='joy' if u < ts else 'uneasy', gray=k, dark=1 - 0.2 * k)
    if u > tm:
        fall = ease_in(ramp(u, ts + 0.1, 1.1))
        r = rng(8)
        for i in range(9):
            x = r.uniform(560, 1200); y = r.uniform(90, 330); rot = r.uniform(-20, 20); sz = r.uniform(46, 80)
            s_ = pop(u, tm + i * 0.1, 0.2)
            if s_ <= 0: continue
            G.txt('HA' if i % 2 else 'HA!', x, y + fall * (760 - y) * (0.6 + 0.4 * r.uniform(0, 1)), sz, rot=rot + fall * 80 * (1 if i % 2 else -1), s_=s_,
                  font='lucky', fill='#9aa0aa' if u > ts else PNK['c'], stroke=INK, sw=0.12, alpha=1 - 0.6 * fall)
    G.grade(sat=1 - 0.85 * k)
    G.dim(0.3 * k, '#0b0d18')
    actor(G, 'pinkie', 330, 670, 430, u, face=1, anim='sad' if u > tl else 'idle', emo=ent('sad' if u > tl else 'uneasy', 'bawl' if u > ts else 'cry' if u > tl else 'embarrassed'), pose=ent(None, kit.seq(u, 'nervous', tm, 'cower', tl, 'sad', ts, 'sit')), talk=False, gray=k)
    if u > ts + 0.6: big(G, '...', 330, 170, 120, u, ts + 0.6, fill='#8d93a1', stroke='#1a1d29', rot=0, shake=0)
    bars(G, k)


@shot(258.3, cut_time(77), cap='none', tr='black')
def l76b(G):
    u = G.u
    cam(G, 1.25, 1.4, cx=640, cy=330, pulse=0, sway=1)
    G.image('gf_dusk'); G.dim(0.25, '#0b0d18')
    actor(G, 'mabel', 640, 900, 760, u, anim='still', emo=ent('soft' if u > 0.6 else 'uneasy', 'soft' if u > 0.9 else 'confused'), pose=ent('rest', kit.seq(u, 'point', 0.5, 'stand')), shadow=False, talk=False, look=(0.6, 0.3))
    G.grade(sat=0.55)
    bars(G, 1.0)


@line(77, tail='l', tr='none', start=cut_time(77))
def l77(G):
    u = G.u
    cam(G, 1.4, 1.5, cx=640, cy=330, pulse=0, sway=1)
    G.image('gf_dusk'); G.dim(0.25, '#0b0d18')
    actor(G, 'mabel', 640, 900, 760, u, anim='still', emo=ent('soft', 'thinking'), pose='think' if u > 0.2 else 'rest', shadow=False, look=(0.3, 0.6))
    G.grade(sat=0.6)
    bars(G, 1.0)


@line(78, tail='l', tr='none')
def l78(G):
    u = G.u
    cam(G, 1.0, 1.08, pulse=0, sway=1)
    G.image('gf_dusk'); G.dim(0.2, '#0b0d18')
    actor(G, 'pinkie', 900, 650, 380, u, face=-1, anim='sad', emo=ent('sad', 'gloom'), pose=ent(None, 'sit'), talk=False, gray=0.8, look=(-0.5, 0.2))
    actor(G, 'mabel', 400, 650, 440, u, face=1, anim='idle', emo=ent('soft', 'shy' if u > 0.9 else 'soft'), pose=ent('rest', kit.seq(u, 'stand', 0.9, 'hold')), enter=ent(None, ('walk', 170)), edur=0.9, look=(0.9, 0))
    G.grade(sat=0.7)
    bars(G, 1.0)


# ------------------------------------------------------------------ verse: Mabel's own growth
@line(79, tr='white')
def l79(G):
    u = G.u
    tb, to = at(G, 79, 'brother'), at(G, 79, 'boys')
    cam(G, 1.0, 1.1)
    bgM(G, 0)
    actor(G, 'dipper', 520, 650, 410, u, face=ent(1, -1), enter=ent('left', 'walk'), t0=tb - 0.3, anim='idle', emo=ent('smile', 'soft'), pose=ent('hips', 'art'))
    actor(G, 'mabel', 330, 650, 430, u, face=1, anim='rap', emo=ent('angry' if u < tb else None, 'determined' if u < tb else 'proud' if u < to else 'yell'), pose=ent(None, kit.seq(u, 'pointup', tb, 'hug', to, 'cross')))
    label(G, 'MY BROTHER', 430, 130, 46, u, tb, bg=MAB['b'])
    for k in range(3):
        x = 860 + k * 130
        G.em('🕺', x, 590, 190 * pop(u, to - 0.3 + k * 0.06), flip=(k % 2 == 1), cam=True, outline=True)
    cross(G, 990, 480, 190, 26, u=u, t0=to + 0.15)
    big(G, 'BROTHER > BOYS', 800, 250, 76, u, to + 0.3, fill=MAB['c'], rot=4, shake=8)


@line(80)
def l80(G):
    u = G.u
    ts, tp = at(G, 80, 'sock'), at(G, 80, 'puppets')
    cam(G, 1.0, 1.1, shake=3)
    G.image('stage_red')
    r = rng(3)
    for k in range(7):
        ph = ((u * 0.7 + k / 7.0) % 1.0)
        x = 260 + k * 130 + math.sin(u * 3 + k) * 20
        G.em('🧦', x, 620 - ph * 520, 100, rot=ph * 400 + k * 50, alpha=clamp(3 * (1 - ph)), cam=True, outline=True)
    for k in range(6): G.em('🔥', 200 + k * 180, 640 + math.sin(G.t * 7 + k) * 8, 150 + math.sin(G.t * 9 + k) * 20, cam=True)
    label(G, 'SOCK OPERA: SACRIFICED', 640, 110, 46, u, ts, bg='#ff2d55', fg='#ffffff', tstroke=INK, tsw=0.08)
    actor(G, 'mabel', 640, 680, 440, u, anim='rap', amp=0.8, emo=ent('shout', 'cry' if u < tp else 'yell'), pose=ent('cheer' if u > tp else None, kit.seq(u, 'hold', ts, 'sad', tp, 'cheer2')))
    if u > tp: emoji_burst(G, ['🧸', '🎭', '🎀', '🧶'], G.t0 + tp, 640, 420, n=12, speed=800, size=70, a0=-180, a1=0, cam=True)


@line(81)
def l81(G):
    u = G.u
    tp, tb, ts = at(G, 81, 'portal'), at(G, 81, 'believed'), at(G, 81, 'stan')
    cam(G, 1.0, 1.12, shake=4)
    G.image('lab_portal')
    G.glow(640, 300, 360 + math.sin(G.t * 6) * 30, '#7ff0ff', 0.6)
    emoji_rain(G, ['📄', '🔧', '🥫', '📎'], n=10, seed=4, speed=110, size=54, t0=G.t0 - 3, up=True)
    actor(G, 'stan', 980, 640, 470, u, face=-1, anim='float', amp=0.5, pose='plead' if False else 'open', emo='uneasy', shadow=False)
    am = actor(G, 'mabel', 360, 520, 380, u, face=1, anim='float', pose=ent('up1' if u < tb else 'hug', kit.seq(u, 'leap', tb, 'hug')), emo=ent('uneasy' if u < tb else 'soft', 'scared' if u < tb else 'determined' if u < ts else 'soft'), shadow=False)
    G.circle(170, 560, 44, '#e11d48', cam=True, outline=INK, ow=6); G.txt('STOP', 170, 560, 26, font='anton', fill='#ffffff', stroke=None, sw=0, cam=True)
    if u > tb:
        cross(G, 170, 560, 60, 14, u=u, t0=tb, color='#ffffff')
        big(G, 'I BELIEVED', 640, 110, 100, u, tb, fill='#ffffff', stroke2=MAB['a'], rot=-3, shake=8)
        big(G, 'IN STAN', 700, 215, 110, u, ts - 0.1, fill=MAB['c'], rot=-3, shake=10)
        hearts_float(G, 660, 420, n=5, spread=160)


@line(82)
def l82(G):
    u = G.u
    th, tc = at(G, 82, 'heart'), at(G, 82, 'con')
    cam(G, 1.0, 1.1)
    G.image('lab_portal'); G.dim(0.25, '#0a1020')
    G.glow(1000, 330, 300, '#7ff0ff', 0.5)
    a = actor(G, 'stan', 460, 660, 520, u, face=1, anim='idle', emo='soft', pose='rest')
    cx_, cy_ = a.pt('chest')
    beat = 1 + 0.18 * math.exp(-((G.beatf % 1.0)) * 6)
    G.glow(cx_, cy_, 120, '#ff3b6b', 0.6 * pop(u, th)); heart(G, cx_, cy_, 44 * pop(u, th) * beat, cam=True)
    if u > tc - 0.4:
        label(G, 'LYING OLD CON MAN', 420, 110, 40, u, tc - 0.4, bg='#3b3f52', fg='#ffffff', tstroke=INK, tsw=0.06)
        if u > tc + 0.5:
            strike(G, 420, 110, 400, u, tc + 0.5, rot=-3)
            label(G, 'GRUNKLE', 430, 200, 60, u, tc + 0.7, bg=MAB['c'])
    actor(G, 'ford', 1000, 650, 500, u, face=-1, enter='fade', t0=tc + 0.3, edur=0.6, anim='idle', emo='smile')
    actor(G, 'mabel', 760, 680, 300, u, face=-1, anim='bounce', amp=0.4, emo=ent('joy', 'smirk' if u < th else 'love'), pose=ent('hug', kit.seq(u, 'point', th, 'hug')))


@line(83)
def l83(G):
    u = G.u
    ts = [0.0, at(G, 83, 'fought') - 0.06, at(G, 83, 'gave') - 0.06]
    k = sum(1 for t in ts[1:] if u >= t)
    v = u - ts[k]
    if v < 0.1: G.post['flash'] = (0.6 * (1 - v / 0.1), '#ffffff')
    if k == 0:
        cam(G, 1.0, 1.08)
        G.vgrad('#3fd0e8', '#1a6fb0')
        for i in range(6): G.em('🫧', 150 + i * 200, 600 - ((u * 120 + i * 90) % 560), 50, cam=True)
        j = ease_out(ramp(v, 0.1, 0.5))
        G.em('🧜‍♂️', 820, 420 - math.sin(j * math.pi) * 160, 300, rot=-20 + j * 40, cam=True, outline=True)
        emoji_burst(G, ['💦', '💧'], G.t0 + 0.1, 820, 500, n=12, speed=700, size=56, cam=True)
        actor(G, 'mabel', 300, 650, 400, u, anim='bounce', pose=ent('cheer', 'wave'), emo=ent('joy', 'grin'))
        label(G, 'FREED A MERMAN', 420, 110, 44, v, 0.1, bg='#6ff3ff')
    elif k == 1:
        cam(G, 1.0, 1.12, shake=8 * math.exp(-v * 4))
        G.image('gf_weird')
        fly = ease_out(ramp(v, 0.12, 0.6))
        actor(G, 'bill', 760 + fly * 420, 380 - fly * 220, 280, u, rot=fly * 400, anim='shake', shadow=False, show={'eyes': 'blink'}, pose=ent(None, 'ow'))
        actor(G, 'mabel', 420, 660, 430, u, anim='still', pose='punch', emo=ent('shout', 'yell'))
        if v > 0.1:
            a = v - 0.1
            if a < 0.4: G.em('💥', 700, 360, 300 * (0.6 + a), alpha=1 - a / 0.4, cam=True)
            big(G, 'POW!', 880, 170, 150, v, 0.1, fill=MAB['c'], stroke='#e11d48', stroke2=INK, rot=8, shake=14)
        label(G, 'FOUGHT A DEMON', 380, 110, 44, v, 0.05, bg='#ffe14d')
    else:
        cam(G, 1.0, 1.08)
        G.image('gf_dusk')
        x = lerp(-200, 700, ease_out(ramp(v, 0.0, 0.7)))
        speedlines(G, 640, 500, alpha=0.15)
        G.em('🚗', x, 600, 330, flip=True, cam=True, outline=True)
        am = actor(G, 'mabel', x - 40, 520, 230, u, anim='bounce', amp=0.4, emo=ent('joy', 'laugh'), pose='up1', shadow=False)
        G.em('👱‍♀️', x + 90, 420, 120, cam=True, outline=True)
        label(G, 'PACIFICA', 1000, 300, 40, v, 0.3, bg='#c9a2f0', rot=3)
        label(G, 'GAVE HER A RIDE', 420, 110, 44, v, 0.1, bg=MAB['b'])


@line(84)
def l84(G):
    u = G.u
    tsf = at(G, 84, 'softer')
    cam(G, 1.0, 1.1)
    bgM(G, 3)
    soft = u > tsf
    G.em('👱‍♀️', 320, 400, 240, cam=True, outline=True)
    G.em('🙂' if soft else '😤', 440, 260, 100 * pop(u, 0.1), cam=True)
    actor(G, 'robbie', 960, 660, 480, u, face=-1, anim='idle', emo='smile' if soft else None)
    G.em('🙂' if soft else '😒', 1110, 220, 100 * pop(u, 0.2), cam=True)
    actor(G, 'mabel', 640, 680, 380, u, anim='rap', amp=0.7, emo=ent('soft' if soft else None, 'soft' if soft else 'smirk'), pose=ent(None, kit.seq(u, 'shrug', tsf, 'hold')))
    if soft:
        hearts_float(G, 640, 300, n=7, spread=420)
        big(G, 'A SOFTER SIDE', 640, 120, 96, u, tsf, grad=('#ffd1ec', '#ffffff'), stroke=MAB['dark'], rot=-3, shake=6)
    else:
        label(G, "PEOPLE YOU CAN'T STAND", 640, 110, 40, u, 0.5, bg='#ffffff')


@line(85)
def l85(G):
    u = G.u
    tu, tr_ = at(G, 85, 'unicorn'), at(G, 85, 'rotten')
    cam(G, 1.0, 1.1)
    G.image('everfree'); G.glow(880, 380, 520, '#ffd1ec', 0.5)
    sparkles(G, 20, 7, area=(600, 100, 1200, 600), size=16, rate=2, cam=True)
    G.em('🦄', 900, 420 + math.sin(G.t * 2) * 8, 360 * pop(u, tu - 0.2), flip=True, cam=True, outline=True)
    bubble(G, 'NOT PURE\nOF HEART!', 560, 190, 44, u, tr_ - 0.3, tail='br', shout=True)
    actor(G, 'mabel', 260, 660, 400, u, face=1, anim='sad' if u > tr_ else 'idle', emo=ent('sad' if u > tr_ else 'wow', 'cry' if u > tr_ + 0.8 else 'shocked' if u > tr_ else 'starstruck'), pose=ent('sad' if u > tr_ else None, kit.seq(u, 'plead', tr_, 'recoil', tr_ + 0.8, 'kneel')))
    stamp(G, 'ROTTEN', 300, 250, 60, u, tr_ + 0.3)


@line(86)
def l86(G):
    u = G.u
    ts, td = at(G, 86, 'sparkly'), at(G, 86, 'decide')
    hit = td - 0.15
    cam(G, 1.0, 1.1, shake=10 * math.exp(-max(0, u - hit) * 4) if u > hit else 0)
    G.image('everfree'); G.glow(880, 380, 520, '#ffd1ec', 0.4)
    fly = ease_out(ramp(u, hit, 0.6))
    G.em('🦄', 880 + fly * 700, 420 - fly * 420, 340, flip=True, rot=fly * 500, cam=True, outline=True)
    actor(G, 'mabel', 480 if u > hit - 0.2 else 300, 660, 440, u, anim='still' if u > hit - 0.2 else 'rap', pose=ent('punch' if u > hit - 0.2 else None, kit.seq(u, 'fists', hit - 0.2, 'punch', d=0.12)),
          emo=ent('shout' if u > hit - 0.2 else 'angry', 'yell' if u > hit - 0.2 else 'determined'))
    if u > hit:
        a = u - hit
        if a < 0.4: G.em('💥', 760, 400, 320 * (0.6 + a), alpha=1 - a / 0.4, cam=True)
        big(G, "CAN'T DECIDE", 640, 110, 96, u, hit, fill='#ffffff', stroke2=MAB['a'], rot=-3, shake=10)
        big(G, "WHAT'S GOOD IN YOU", 640, 215, 84, u, hit + 0.35, fill=MAB['c'], rot=-3, shake=8)
        glitter_burst(G, G.t0 + hit, 760, 400, n=120, a0=-180, a1=180, speed=1000, cam=True)


@line(87)
def l87(G):
    u = G.u
    tp, tl = at(G, 87, 'party'), at(G, 87, 'like')
    cam(G, 1.0, 1.08)
    G.rays('#8e6fd6', '#ff8fc7', n=14, rot=G.t * 0.03, dark=170)
    confetti_rain(G, 50, 4, t0=G.t0 - 3)
    actor(G, 'pinkie', 900, 650, 400, u, face=-1, anim='bounce' if u > tl else 'idle', amp=0.6, emo=ent('smile' if u < tl else 'joy', 'suspicious' if u < tp else 'smile' if u < tl else 'shy'), pose=ent(None, kit.seq(u, 'smugp', tp, 'stand', tl, 'hug')), talk=False)
    actor(G, 'mabel', 380, 650, 440, u, face=1, anim='rap', emo=ent('happy', 'grin' if u < tl else 'soft'), pose=ent('open' if u > tl else None, kit.seq(u, 'point', tp, 'cheer', tl, 'open')))
    for k, ch in enumerate(('🎉', '🎈', '🎂')): G.em(ch, 520 + k * 120, 170 + (k % 2) * 40, 90 * pop(u, tp + k * 0.08), rot=math.sin(G.t * 4 + k) * 12, cam=True)
    if u > tl:
        hearts_float(G, 640, 380, n=6, spread=140)
        label(G, 'OK, YOU ARE PRETTY FUN', 640, 110, 40, u, tl, bg='#ffffff')


@line(88)
def l88(G):
    u = G.u
    tk, tc, tp = at(G, 88, 'kindness'), at(G, 88, 'cutie'), at(G, 88, 'prove')
    z = ease_io(ramp(u, tc - 0.4, 0.6))
    ap0 = rig_pt('pinkie', 'cutie', 760, 650, 420, face=1)
    cam(G, lerp(1.0, 2.1, z), lerp(1.05, 2.3, z), cx=lerp(640, ap0[0], z), cy=lerp(360, ap0[1], z), pulse=0.01)
    bgP(G, 0)
    ap = actor(G, 'pinkie', 760, 650, 420, u, face=1, anim='still', emo=ent('uneasy', 'confused' if u < tp else 'embarrassed'), pose=ent(None, kit.seq(u, 'stand', tp, 'nervous')), talk=False, look=(-0.8, 0.4))
    cx_, cy_ = ap.pt('cutie')
    if z > 0.2:
        G.circle(cx_, cy_ + 8, 78, '#ffffff', alpha=0.25, cam=True); G.circle(cx_, cy_ + 8, 78, INK, cam=True, w=9)
        G.line([(cx_ + 56, cy_ + 64), (cx_ + 130, cy_ + 140)], INK, 16, cam=True)
    actor(G, 'mabel', 170, 760, 360, u, face=1, anim='idle', pose=ent('point', kit.seq(u, 'hold', tk + 0.5, 'point', tp, 'cross')), emo=ent('smug', 'soft' if u < tk + 0.5 else 'determined' if u < tp else 'smirk'), cam=False)
    label(G, 'KINDNESS', 330, 110, 50, u, tk, bg=MAB['c'])
    if u > tp:
        stamp(G, 'PROOF?', 960, 170, 80, u, tp)
        G.em('❌', 1150, 300, 110 * pop(u, tp + 0.2), cam=False)


@line(89)
def l89(G):
    u = G.u
    ts, tb = at(G, 89, 'sweaters'), at(G, 89, 'brand')
    cam(G, 1.0, 1.08)
    bgM(G, 1)
    am = actor(G, 'mabel', 640, 660, 460, u, anim='rap', amp=0.8, emo=ent('happy', 'proud' if u < tb else 'cheeky'), pose=ent('hips' if u > tb else None, kit.seq(u, 'proud', ts + 0.6, 'flex', tb, 'hips')))
    names = ['sweater_star', 'sweater_bff_pink', 'sweater_bff_blue']
    for k in range(6):
        a = G.t * 0.9 + k * math.pi / 3
        x = 640 + math.cos(a) * 470; y = 360 + math.sin(a) * 150
        prop(G, names[k % 3], x, y + 60, 150, rot=math.sin(G.t * 2 + k) * 10, s_=pop(u, ts - 0.2 + k * 0.06))
    G.em('🧶', 260, 590, 130 * pop(u, 0.2), cam=True, outline=True); G.em('🪡', 1020, 580, 120 * pop(u, 0.3), rot=20, cam=True, outline=True)
    label(G, '100% HANDMADE', 300, 110, 44, u, ts, bg=MAB['c'])
    if u > tb:
        label(G, 'MAGIC BRAND', 960, 110, 44, u, tb, bg='#d9a8f0', rot=3)
        strike(G, 960, 110, 300, u, tb + 0.25, rot=3)


@line(90)
def l90(G):
    u = G.u
    tc, tg = at(G, 90, 'choice'), at(G, 90, 'glitter')
    cam(G, 1.0, 1.14, shake=5 * math.exp(-max(0, u - tg) * 4) if u > tg else 0)
    bgM(G, 3)
    am = actor(G, 'mabel', 640, 680, 500, u, anim='rap' if u < tg else 'bounce', amp=1.0, pose=ent('cheer' if u > tg else None, kit.seq(u, 'pointup', tc + 0.5, 'shrug', tg, 'cheer')), emo=ent('shout' if u > tg else None, 'yell' if u > tg else 'determined'))
    big(G, "IT'S A CHOICE", 640, 110, 110, u, tc - 0.2, fill='#ffffff', stroke2=MAB['a'], rot=-3, shake=8)
    if u > tg and am:
        for hn in ('handL', 'handR'):
            hx, hy = am.pt(hn)
            glitter_burst(G, G.t0 + tg, hx, hy, n=140, a0=-170, a1=-10, speed=1100, life=3.5, size=11, cam=True, seed=len(hn) + ord(hn[-1]))
            G.glow(hx, hy, 90, '#fff3c0', 0.7, cam=True); G.em('✨', hx, hy - 20, 80, rot=G.t * 90, cam=True)
        glitter_rain(G, 80, 7, t0=G.t0 + tg, size=8)


@line(91)
def l91(G):
    u = G.u
    tq, tb = at(G, 91, 'question'), at(G, 91, 'brigade')
    cam(G, 1.0, 1.08, cx=600, cx1=680)
    G.rays('#3b2a9c', '#2b1d7a', n=14, rot=G.t * 0.03)
    crew = BRIGADE + ['pinkie']
    for k, c in enumerate(crew):
        x = 520 + k * 128
        actor(G, c, x, 640 - (k % 2) * 30, 260 if c != 'pinkie' else 290, u, face=-1, enter='right', t0=tb - 0.4 + k * 0.06, anim='idle', ph=k * 0.3,
              emo='uneasy', talk=False)
        G.em('❓', x - 20, 300 - (k % 2) * 30 + math.sin(G.t * 4 + k) * 6, 64 * pop(u, tb + 0.2 + k * 0.08), cam=True)
    actor(G, 'mabel', 220, 660, 440, u, face=1, anim='rap', amp=0.7, pose=ent('point', kit.seq(u, 'pointup', tq + 0.4, 'think', tb, 'point')), emo=ent('smug', 'smirk' if u < tb else 'suspicious'))
    label(G, 'ONE LITTLE QUESTION', 330, 110, 44, u, tq, bg=MAB['c'])
    label(G, 'THE GRAND PONY BRIGADE', 860, 190, 36, u, tb, bg='#ffffff', rot=3)


@line(92, cap='bottom')
def l92(G):
    u = G.u
    tl, ts, tf = at(G, 92, 'love'), at(G, 92, 'smile'), at(G, 92, 'fade')
    k = smooth(ramp(u, ts, max(0.5, tf - ts + 0.6)))
    cam(G, 1.0, 1.25, cx=640, cx1=760, cy1=400, pulse=0.01, sway=1)
    G.image('pony_day')
    G.grade(sat=1 - 0.8 * k); G.dim(0.45 * k, '#0b0d18')
    spot(G, 800, 430, int(lerp(700, 200, k)), int(lerp(1400, 520, k)), int(lerp(255, 40, k)))
    actor(G, 'pinkie', 800, 660, 420, u, face=-1, anim='sad' if k > 0.3 else 'idle', emo=ent('sad' if k > 0.45 else ('uneasy' if k > 0.1 else 'smile'), 'gloom' if k > 0.7 else 'sad' if k > 0.45 else ('nervous' if k > 0.1 else 'smile')),
          talk=False, gray=k, pose=ent(None, kit.seq(u, 'stand', ts, 'nervous', tf, 'sad')))
    actor(G, 'mabel', 220, 680, 330, u, face=1, anim='idle', emo=ent('soft', 'plead' if u > tf else 'soft'), pose=ent(None, kit.seq(u, 'open', tl + 0.6, 'hold', tf, 'plead')), dark=1 - 0.3 * k)
    big(G, 'CAN YOU LOVE SOMEBODY', 640, 90, 70, u, tl - 0.3, fill='#ffffff', stroke=MAB['dark'], rot=0, shake=0)
    big(G, 'EVEN WHEN THEIR SMILE', 640, 170, 70, u, ts - 0.5, fill=MAB['c'], stroke=MAB['dark'], rot=0, shake=0)
    big(G, 'BEGINS TO FADE?', 640, 255, 84, u, tf - 0.5, fill='#c9ccd1', stroke='#1a1d29', rot=0, shake=0)
    bars(G, k)


@line(93, cap='none', tr='white')
def l93(G):
    u = G.u
    cam(G, 1.0, 1.2, shake=12 * math.exp(-u * 4))
    G.rays('#ff4fa3', '#ffe14d', n=20, rot=G.t * 0.2, dark=160)
    speedlines(G, alpha=0.4)
    G.em('💣', 640, 420, 300 * pop(u, 0.0), rot=math.sin(G.t * 20) * 8, cam=True, outline=True)
    big(G, 'BOOM!', 640, 300, 320, u, 0.02, grad=('#ffffff', '#ffe14d'), stroke='#e11d48', stroke2=INK, rot=-6, shake=24)
    glitter_burst(G, G.t0 + 0.02, 640, 380, n=300, a0=-180, a1=180, speed=1500, life=3.0, size=12)
    shockwave(G, G.t0 + 0.02, 640, 380, '#ffffff', r1=1000, cam=False)


@line(94, tail='l', tr='none')
def l94(G):
    u = G.u
    cam(G, 1.0, 1.1, shake=4 * math.exp(-u * 3))
    bgM(G, 4)
    glitter_burst(G, G.t0 - 0.75, 640, 380, n=260, a0=-180, a1=180, speed=1500, life=4.0, size=12)
    glitter_rain(G, 110, 9, t0=G.t0 - 0.5, size=9)
    actor(G, 'mabel', 400, 670, 480, u, anim='bounce', amp=0.9, pose=ent('cheer', kit.seq(u, 'cheer2', 0.8, 'dab')), emo=ent('joy', 'laugh'))
    actor(G, 'pinkie', 960, 660, 380, u, face=-1, anim='tremble', amp=0.4, emo=ent('wow', 'plead'), pose=ent(None, 'shock'), talk=False, tint=('#ffe9a8', 0.25))
    big(G, 'EMOTIONAL', 800, 120, 84, u, 0.05, fill='#ffffff', stroke2=MAB['a'], rot=3, shake=8)
    big(G, 'GLITTER BOMB!', 800, 220, 104, u, at(G, 94, 'glitter'), grad=('#ff7ad9', '#ffe14d'), rot=3, shake=12)
