"""Round 2 (Pinkie) — lyric lines 30..59"""
from base import *


# ------------------------------------------------------------------ spoken intro
@line(30, tail='r', tr='pink')
def l30(G):
    u = G.u
    cam(G, 1.0, 1.22, cx=640, cy=350, shake=3)
    bgP(G, 1)
    speedlines(G, 560, 330, alpha=0.3)
    ap = actor(G, 'pinkie', 780, 930, 900, u, face=-1, anim='tremble', emo=ent('wow', 'starstruck'), shadow=False, look=(0.1, 0.9),
               bones=ent({'iris': (0, 0, 0, 1.12, 1.12)}, None), pose=ent(None, 'shock'))
    cx_, cy_ = ap.pt('chest')
    sticker(G, cx_ - 10, cy_ - 30, 74, rot=-10 + math.sin(G.t * 6) * 4)
    sparkles(G, 10, 4, area=(cx_ - 150, cy_ - 180, cx_ + 130, cy_ + 90), size=22, rate=3, cam=True)
    big(G, 'A STRAWBERRY', 880, 120, 86, u, at(G, 30, 'strawberry') - 0.1, fill='#ffffff', stroke=PNK['dark'], stroke2=PNK['a'], rot=4, shake=8)
    big(G, 'STICKER?!', 930, 230, 110, u, at(G, 30, 'sticker'), fill=PNK['c'], stroke=PNK['dark'], rot=3, shake=12)


@line(31, tail='r')
def l31(G):
    u = G.u
    t1, t2, t3 = at(G, 31, 'strawberries'), at(G, 31, 'stickers', 0), at(G, 31, 'strawberry')
    cam(G, 1.0, 1.1)
    bgP(G, 3)
    emoji_rain(G, ['🍓'], n=18, seed=4, speed=300, size=64, t0=G.t0 + t1)
    actor(G, 'pinkie', 640, 640, 430, u, face=ent(-1 if int(G.beatf / 2) % 2 == 0 else 1, kit.flipflop(G, 2)), anim='bounce', amp=1.2, emo=ent('joy' if u > t3 else 'happy', 'scream' if u > t3 else 'excited' if u > t2 else 'love'),
          pose=ent('cheer' if u > t3 else None, kit.seq(u, 'plead', t2, 'rear', t3, 'cheer')))
    big(G, 'STRAWBERRIES!', 300, 150, 76, u, t1, fill='#ff4f6d', stroke='#ffffff', stroke2=INK, rot=-6, out=t3 + 0.2)
    big(G, 'STICKERS!', 990, 170, 84, u, t2, fill=PNK['b'], stroke='#ffffff', stroke2=INK, rot=6, out=t3 + 0.2)
    if u > t2 and u < t3 + 0.2:
        for k, (x, y) in enumerate(((1040, 330), (1150, 420), (930, 440))):
            sticker(G, x, y, 40, rot=k * 30 + math.sin(G.t * 4 + k) * 10, s_=pop(u, t2 + 0.08 * k), cam_=False)
    big(G, 'STRAWBERRY STICKERS!!', 640, 130, 96, u, t3 + 0.2, grad=('#ff7ad9', '#ff4f6d'), stroke='#ffffff', stroke2=INK, rot=-3, shake=12)
    if u > t3 + 0.2:
        r = rng(7)
        for k in range(12):
            x = r.uniform(80, 1200); y = r.uniform(230, 640)
            if abs(x - 640) < 230: x += 420 * (1 if x > 640 else -1)
            sticker(G, x % 1280, y, r.uniform(26, 46), rot=r.uniform(-30, 30), s_=pop(u, t3 + 0.25 + k * 0.05), cam_=False)


@line(32, tail='r')
def l32(G):
    u = G.u
    tf, tb = at(G, 32, 'fighting'), at(G, 32, 'best')
    cam(G, 1.0, 1.08)
    G.halftone('#ff8fc7', '#ffb3da', 30)
    side = -1 if u < tb - 0.15 else 1
    actor(G, 'pinkie', 640, 640, 420, u, face=ent(-1, kit.turn(u, tb - 0.2, -1, 1)), anim='idle', emo=ent('uneasy' if u < tb + 1.0 else 'wow', 'confused' if u < tf else 'yell' if u < tb - 0.2 else 'love'), look=(-side * 0.9, -0.2),
          pose=ent('sit' if u > 0.2 else None, kit.seq(u, 'think', tf, 'fists', tb - 0.2, 'plead')))
    G.em('❓', 640, 150 + math.sin(G.t * 5) * 8, 90 * pop(u, 0.15), cam=True)
    if u > tf:
        starburst(G, 250, 300, 190 * pop(u, tf), n=16, color='#ff2d55', rot=G.t * 20)
        G.em('🥊', 250, 300, 170 * pop(u, tf), rot=-12 + math.sin(G.t * 9) * 8, cam=False)
        label(G, 'FIGHTING?', 250, 480, 52, u, tf + 0.1, bg='#ff2d55', fg='#ffffff', tstroke=INK, tsw=0.08)
    if u > tb:
        starburst(G, 1030, 300, 190 * pop(u, tb), n=16, color='#ffd1ec', rot=-G.t * 20)
        G.em('💖', 1030, 300, 170 * pop(u, tb), rot=math.sin(G.t * 5) * 8, cam=False)
        label(G, 'BEST FRIENDS?', 1030, 480, 52, u, tb + 0.1, bg='#ffffff', rot=3)


@line(33, tail='r')
def l33(G):
    u = G.u
    tb = at(G, 33, 'both')
    cam(G, 1.0, 1.1, shake=6 * math.exp(-max(0, u - tb) * 5) if u > tb else 0)
    bgP(G, 2)
    actor(G, 'pinkie', 640, 660, 460, u, face=-1, anim='bounce', amp=1.3, emo=ent('joy' if u > tb else 'wow', 'scream' if u > tb else 'awe'), pose=ent('cheer' if u > tb else None, kit.seq(u, 'think', tb, 'cheer')))
    big(G, 'BOTH!', 640, 170, 230, u, tb, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=-5, shake=18)
    confetti_burst(G, G.t0 + tb, 640, 420, n=150, a0=-180, a1=180, speed=1200)
    G.em('🥊', 250, 420, 130 * pop(u, tb + 0.05), rot=-20, cam=False); G.em('💖', 1030, 420, 130 * pop(u, tb + 0.1), rot=14, cam=False)
    impact(G, tb, 14)


# ------------------------------------------------------------------ verse
def gnome_pile(G, cx, base_y, u, t0=0.0, rows=(4, 3, 2, 1), h=150, wob=1.0, kiss=False, face=1):
    k = 0
    for r, n in enumerate(rows):
        for i in range(n):
            x = cx + (i - (n - 1) / 2) * h * 0.72 + math.sin(G.t * 3 + r) * 5 * wob * r
            y = base_y - r * h * 0.62
            actor(G, 'gnome', x, y, h, u, face=face if (i + r) % 2 == 0 else -face, enter='bottom', t0=t0 + k * 0.05, edur=0.2,
                  anim='bounce', amp=0.35, ph=k * 0.31, pose=ent(None, ('cheer', 'hips', 'fists', 'flex', 'wave', 'stand')[(i * 3 + r) % 6]), shadow=(r == 0), show={'mouth': 'kiss'} if kiss else None,
                  emo='angry' if (not kiss and (i + r) % 3 == 0) else None)
            k += 1


@line(34, tr='pink')
def l34(G):
    u = G.u
    tm, tf = at(G, 34, 'mountain'), at(G, 34, 'funny')
    cam(G, 1.0, 1.1, cx=640, cy=380)
    G.image('gf_dusk'); fireflies(G)
    gnome_pile(G, 470, 640, u, tm - 0.25, rows=(5, 4, 3, 2, 1), h=140)
    label(G, 'A MOUNTAIN OF GNOMES', 470, 80, 44, u, tm + 0.2, bg='#b4ff4a')
    actor(G, 'mabel', 130, 650, 250, u, face=1, anim='idle', pose=ent('punch', kit.seq(u, 'punch', tm + 1.3, 'flex')), emo=ent('angry', 'determined' if u < tm + 1.3 else 'proud'), enter=ent('left', 'run'), t0=tm)
    actor(G, 'pinkie', 1060, 640, 380, u, face=-1, anim=ent('bounce', 'shake' if u > tf else 'rap'), amp=0.7, emo=ent('joy' if u > tf else 'happy', 'laugh' if u > tf else 'smirk'), pose=ent(None, kit.seq(u, 'think', tm, 'point', tf, 'sit')))
    if u > tf: haha(G, 5, seed=3, area=(860, 80, 1220, 300), u=u, t0=tf, size=58, fill=PNK['c'])


@line(35)
def l35(G):
    u = G.u
    tn, tp = at(G, 35, 'norman'), at(G, 35, 'pieces')
    cam(G, 1.0, 1.12, cx=640, cx1=560)
    G.image('gf_night'); fireflies(G, 14, 9, '#9ff6ff')
    x, y = 430, 650
    if u > tp:
        for k in range(5):
            gy = y - k * 96
            actor(G, 'gnome', x + (14 if k % 2 else -14), gy, 170, u, face=1, enter='pop', t0=tp + 0.02, anim='bounce', amp=0.3, ph=k * 0.4,
                  shadow=(k == 0), emo='angry' if k == 4 else None, pose=ent(None, ('hips', 'cheer', 'wave', 'fists', 'flex')[k]))
            numtag(G, str(k + 1), x + 150, gy - 80, 26, u, tp + 0.15 + k * 0.1, color=PNK['c'])
    a = 1.0 if u < tp else clamp(1 - (u - tp) / 0.35)
    prop(G, 'hoodie', x, y, 600, alpha=a, rot=math.sin(G.t * 3) * 2)
    if u < tp: G.em('❓', x, y - 520, 110 * pop(u, tn), cam=True)
    label(G, '"NORMAN"', 430, 70, 50, u, tn, bg='#3b3f52', fg='#ffffff', tstroke=INK, tsw=0.08)
    label(G, '= 5 GNOMES IN A HOODIE', 880, 300, 40, u, tp + 0.2, bg=PNK['c'], rot=3)
    actor(G, 'pinkie', 960, 650, 360, u, face=-1, anim='rap', emo=ent('smug', 'suspicious' if u < tp else 'cheeky'), pose=ent(None, kit.seq(u, 'think', tp, 'point')))


@line(36)
def l36(G):
    u = G.u
    ts = [at(G, 36, 'jeff'), at(G, 36, 'steve'), at(G, 36, 'shmebulock')]
    cam(G, 1.0, 1.08)
    bgP(G, 4)
    names = ['JEFF?', 'STEVE?', 'SHMEBULOCK!']
    cols = [PNK['c'], PNK['b'], '#b4ff4a']
    for k in range(3):
        x = 300 + k * 340
        if u > ts[k]:
            spot_ = 1.0 + 0.25 * math.exp(-(u - ts[k]) * 6)
            actor(G, 'gnome', x, 640, 330 * spot_, u, enter='drop', t0=ts[k], edur=0.3, anim='bounce', amp=0.5, ph=k * 0.5,
                  emo=ent('wow' if k == 2 else 'happy', ('grin', 'proud', 'dizzy')[k]), pose=ent('cheer' if k == 2 else None, ('wave', 'flex', 'cheer')[k]))
            label(G, names[k], x, 210 if k != 2 else 170, 54 if k != 2 else 62, u, ts[k] + 0.12, bg=cols[k], rot=(-4, 3, -2)[k])
            shockwave(G, G.t0 + ts[k] + 0.22, x, 640, cols[k], r1=260, dur=0.4)
    actor(G, 'pinkie', 120, 760, 330, u, face=1, anim='idle', cam=False, look=(0.8, -0.3), emo=ent('happy', ('thinking', 'grin', 'cheeky', 'laugh')[sum(u > t_ for t_ in ts)]), pose=ent(None, kit.seq(u, 'think', ts[0], 'point', ts[1], 'pointup', ts[2], 'shrug')))


@line(37)
def l37(G):
    u = G.u
    tsm, te = at(G, 37, 'smooch'), at(G, 37, 'every')
    cam(G, 1.0, 1.1, cx=640, cx1=600)
    G.image('gf_dusk')
    gnome_pile(G, 900, 650, u, 0.0, rows=(3, 2, 1), h=190, kiss=u > tsm, face=-1)
    am = actor(G, 'mabel', 330, 650, 420, u, face=1, anim='tremble' if u > tsm else 'idle', emo=ent('gross' if u > tsm else 'uneasy', 'scared' if u > te else 'disgust' if u > tsm else 'embarrassed'),
               pose=ent('ow' if u > tsm else None, kit.seq(u, 'nervous', tsm, 'recoil', te, 'cower')))
    if u > tsm:
        fx, fy = am.pt('face')
        for k in range(9):
            ph = ((u - tsm) * 0.9 + k / 9.0) % 1.0
            x = lerp(860, fx + 40, ph); y = lerp(300 + (k % 3) * 90, fy, ph) - math.sin(ph * math.pi) * 90
            G.em('💋', x, y, 66, rot=-20 + k * 9, alpha=clamp(4 * (1 - ph)), cam=True)
    label(G, 'SMOOCH x EVERY HEAD', 880, 110, 40, u, te, bg=PNK['a'], fg='#ffffff', tstroke=INK, tsw=0.08, rot=3)


@line(38, cap='none')
def l38(G):
    u = G.u
    cam(G, 1.05, 1.2, shake=7)
    G.rays('#3f8f2f', '#2f7423', n=16, rot=G.t * 0.1, dark=130)
    speedlines(G, alpha=0.3, color='#d6ff8a')
    if kit.CUTOUT:
        big(G, 'EWWWW!', 880, 185, 170, u, 0.02, fill='#b4ff4a', stroke='#1c3d0f', stroke2='#ffffff', rot=-5, shake=20)
        actor(G, 'pinkie', 300, 800, 600, u, face=1, anim='tremble', emo='disgust', pose=kit.seq(u, 'shock', 0.25, 'recoil'), shadow=False)
    else:
        actor(G, 'pinkie', 380, 760, 620, u, face=1, anim='tremble', emo='gross', shadow=False)
        big(G, 'EWWWW!', 800, 250, 220, u, 0.02, fill='#b4ff4a', stroke='#1c3d0f', stroke2='#ffffff', rot=-6, shake=20)
    G.em('🤢', 1060, 520, 190 * pop(u, 0.15), rot=math.sin(G.t * 9) * 10, cam=False, outline=True)
    for k in range(5): G.em('💋', 150 + k * 250, 660 - (k % 2) * 40, 70, rot=k * 40, alpha=0.5, cam=False)


@line(39)
def l39(G):
    u = G.u
    tr_, tf = at(G, 39, 'rainbow'), at(G, 39, 'family')
    tb = tr_ + 0.42
    cam(G, 1.0, 1.08)
    if u < tb:
        G.image('pony_gray')
        actor(G, 'pinkie', 420, 620, 330, u, face=1, gray=1.0, anim='sad', emo=ent('sad', 'gloom'), pose=ent(None, 'sit'), talk=False)
        k = ramp(u, tr_ - 0.05, 0.47)
        if k > 0:
            x = lerp(-250, 1550, k); y = 240 - math.sin(k * math.pi) * 60
            for i, c in enumerate(RAINBOW): G.line([(x - 700, y + i * 10 + 15), (x - 60, y + i * 10 - 25)], c, 11)
            actor(G, 'rainbow', x, y + 110, 240, u, anim='still', shadow=False, pose='leap', show={'wing': 'open'})
    else:
        G.image('pony_day')
        for i, c in enumerate(RAINBOW): shockwave(G, G.t0 + tb + i * 0.035, 640, 240, c, r1=1300, dur=0.9, w=34)
        rainbow_arc(G, 640, 620, 560, 22, k=ramp(u, tb, 0.5), alpha=0.9)
        actor(G, 'pinkie', 420, 620, 380, u, face=1, anim='bounce', emo=ent('joy', 'awe' if u < tb + 0.6 else 'excited'), pose=ent('cheer', kit.seq(u, 'shock', tb + 0.6, 'rear', tf, 'cheer')))
        flash_at(G, tb, 0.85, 0.25)
        for k, (x, s) in enumerate(((820, 150), (960, 120), (1090, 170))):
            sc = pop(u, tf + k * 0.1)
            if sc > 0:
                y = 610 - abs(math.sin(G.beatf * math.pi + k)) * 14
                G.em('🪨', x, y, s * sc, cam=True)
                for dx in (-0.16, 0.16): googly(G, x + dx * s, y - s * 0.52, s * 0.1 * sc, (0, -0.3), jig=0.3, seed=k)
                G.ellipse(x, y - s * 0.36, s * 0.14, s * 0.09, INK, cam=True, w=5, a0=0, a1=180)
        label(G, 'THE FAMILY: GRINNING', 950, 380, 36, u, tf + 0.2, bg='#ffffff', rot=3)
    tape(G, 'ONE SONIC RAINBOOM LATER...', 56, PNK['c'], u=u, t0=tb, size=30, x=330)


@line(40)
def l40(G):
    u = G.u
    tl, tj = at(G, 40, 'love'), at(G, 40, 'join')
    cam(G, 1.0, 1.1)
    bgP(G, 0)
    G.em('🧪', 300, 330, 230 * pop(u, tl - 0.1), rot=-12, cam=True, outline=True)
    heart(G, 300, 215, 34 * pop(u, tl), cam=True)
    label(G, 'LOVE POTION', 300, 490, 40, u, tl, bg='#ff9ad5')
    cross(G, 300, 330, 150, 24, u=u, t0=tl + 0.35)
    actor(G, 'pinkie', 820, 640, 400, u, face=-1, anim='rap', emo=ent('happy', 'smirk' if u < tl else 'proud' if u < tj else 'joy'), pose=ent(None, kit.seq(u, 'shrug', tl, 'smugp', tj, 'open')))
    if u > tj:
        confetti_burst(G, G.t0 + tj, 820, 300, n=90, speed=900, a0=-180, a1=0, cam=True)
        for k, ch in enumerate(('🎉', '🎈', '🎂', '🎶')):
            G.em(ch, 620 + k * 150, 170 + (k % 2) * 60, 96 * pop(u, tj + k * 0.07), rot=math.sin(G.t * 4 + k) * 12, cam=True)
        label(G, 'JUST A PARTY!', 900, 110, 46, u, tj, bg=PNK['c'], rot=3)


@line(41)
def l41(G):
    u = G.u
    tf, tt, ts = at(G, 41, 'forest'), at(G, 41, 'twilight'), at(G, 41, 'showed')
    cam(G, 1.08, 1.0)
    G.image('everfree'); G.dim(0.22, '#04121a')
    for k, (x, y, s) in enumerate(((180, 250, 30), (1090, 210, 34), (330, 420, 20), (980, 430, 22), (640, 160, 26), (820, 300, 18))):
        eyes_dark(G, x, y + math.sin(G.t * 2 + k) * 4, s, u, 0.1 + k * 0.08, color='#b4ff4a' if k % 2 else '#fff36b')
    label(G, 'THE EVERFREE FOREST', 300, 80, 36, u, tf, bg='#1d3b2f', fg='#d6ffe8', tstroke=INK, tsw=0.06)
    actor(G, 'twilight', 760, 640, 360, u, face=-1, anim='tremble', pose='cower', emo='uneasy', dark=0.8, look=(-0.5, -0.5))
    if u > tt: G.em('😨', 900, 320, 70 * pop(u, tt), cam=True)
    actor(G, 'pinkie', 330, 640, 380, u, face=1, enter=ent('left', 'trot'), t0=ts - 0.3, anim='bounce', amp=0.9, emo=ent('happy', 'giggle'), pose=ent(None, kit.seq(u, 'stand', ts + 0.8, 'hug')))


@line(42)
def l42(G):
    u = G.u
    tg, th = at(G, 42, 'giggle'), at(G, 42, 'hope')
    k = smooth(ramp(u, tg, 1.2))
    cam(G, 1.0, 1.08)
    G.image('everfree'); G.dim(0.22 * (1 - k), '#04121a')
    if k > 0: G.glow(640, 380, 700, '#fff3c0', 0.4 * k)
    for i, (x, y, s) in enumerate(((180, 250, 30), (1090, 210, 34), (330, 420, 20), (980, 430, 22), (640, 160, 26), (820, 300, 18))):
        t_out = tg + 0.2 + i * 0.15
        if u < t_out: eyes_dark(G, x, y, s, u, 0.0, color='#b4ff4a' if i % 2 else '#fff36b')
        else: poof(G, x, y, t_out, size=110)
    haha(G, 9, seed=6, area=(120, 70, 1160, 330), u=u, t0=tg, step=0.1, fill=PNK['c'], size=66)
    actor(G, 'twilight', 760, 640, 360, u, face=-1, anim='bounce' if u > tg + 0.8 else 'idle', amp=0.5, emo='joy' if u > tg + 0.8 else 'wow',
          dark=lerp(0.8, 1.0, k), pose=ent(None, kit.seq(u, 'cower', tg + 0.3, 'shock', tg + 0.9, 'cheer')))
    actor(G, 'pinkie', 430, 640, 390, u, face=1, anim='bounce', amp=0.9, emo=ent('joy', 'giggle' if u < tg + 0.9 else 'laugh' if u < th else 'proud'), pose=ent(None, kit.seq(u, 'hug', tg, 'rear', th, 'cheer')))
    big(G, 'HOPE!', 640, 130, 130, u, th, grad=('#fff06a', '#7ce0b0'), rot=-3, shake=8)
    if u > th: sparkles(G, 24, 4, size=18, rate=2.2, area=(60, 40, W - 60, 460))


@line(43)
def l43(G):
    u = G.u
    t5, tb, tm = at(G, 43, 'five'), at(G, 43, 'betcha'), at(G, 43, 'magic')
    cam(G, 1.0, 1.08)
    bgP(G, 1)
    # the other five of the Mane 6 are counted in, then Spike as the honorary plus-one
    crew = [('twilight', 290), ('rainbow', 290), ('applejack', 290), ('rarity', 290), ('fluttershy', 290), ('spike', 215)]
    step = max(0.12, (tb - t5 + 0.5) / 6.0)
    for k, (c, h) in enumerate(crew):
        x = (150, 315, 480, 800, 965, 1135)[k]          # three on each side, Pinkie in the gap
        t_in = t5 + k * step
        actor(G, c, x, 650 - (k % 2) * 30, h, u, face=1 if k < 3 else -1, enter='bottom', t0=t_in, edur=0.22, anim='bounce', amp=0.6, ph=k * 0.4,
              emo='happy')
        numtag(G, str(k + 1) if k < 5 else '+1', x, 250 - (k % 2) * 30, 36, u, t_in + 0.1, color=RAINBOW[(k * 5 + 1) % len(RAINBOW)], cam_=False)
    if u > tm:
        rainbow_arc(G, 640, 700, 640, 20, k=ramp(u, tm, 0.5), cam_=False, alpha=0.9)
        big(G, 'MAGIC!', 640, 110, 120, u, tm, grad=('#b48cff', '#47c8ff'), stroke='#ffffff', stroke2=INK, rot=-3, shake=8)
        sparkles(G, 26, 5, size=18, rate=2.4, area=(60, 40, W - 60, 420))
    actor(G, 'pinkie', 640, 760, 300, u, face=1, anim='bounce', amp=0.8, cam=False, emo=ent('joy', 'smirk' if u < tb else 'wink' if u < tm else 'excited'), pose=ent('cheer', kit.seq(u, 'shrug', tb, 'fingerguns', tm, 'cheer')))


@line(44)
def l44(G):
    u = G.u
    th, tc, tw = at(G, 44, 'hog'), at(G, 44, 'credit'), at(G, 44, 'heavyweight')
    cam(G, 1.0, 1.08)
    bgP(G, 3)
    crew = ['twilight', 'rainbow', 'applejack', 'rarity', 'fluttershy', 'spike']
    for k, c in enumerate(crew):
        x = 480 + k * 140
        a = actor(G, c, x, 640 - (k % 2) * 26, 190 if c == 'spike' else 280, u, face=-1, anim='idle', ph=k * 0.3, emo='joy' if u > tc + 0.2 + k * 0.12 else 'smile')
        hx, hy = a.pt('chest')
        G.em('🏅', hx, hy, 74 * pop(u, tc + 0.2 + k * 0.12), cam=True)
    actor(G, 'pinkie', 220, 650, 400, u, face=1, anim='rap', emo=ent('happy', 'smirk' if u < tc else 'proud' if u < tw else 'yell'), pose=ent(None, kit.seq(u, 'shrug', tc, 'proud', tw, 'flex')))
    label(G, 'CREDIT: SHARED', 860, 130, 50, u, tc, bg=PNK['c'], rot=3)
    if u > tw:
        G.em('🏋️', 220, 170, 120 * pop(u, tw), cam=True, outline=True)
        label(G, 'HEAVYWEIGHT', 220, 270, 34, u, tw + 0.1, bg='#ffffff')


@line(45)
def l45(G):
    u = G.u
    th, tr_, ts = at(G, 45, 'hogging'), at(G, 45, 'remember'), at(G, 45, 'sev')
    if u < tr_ - 0.1:
        cam(G, 1.1, 1.25, cx=640, cy=400, pulse=0)
        G.rays('#ffb7d9', '#ff9ccb', n=14, rot=G.t * 0.04, dark=170)
        actor(G, 'waddles', 640, 640, 360, u, face=-1, anim='bounce', amp=0.5, enter='pop', emo='wow', pose=ent(None, 'shock'))
        label(G, '"HOGGING"?', 900, 200, 50, u, th, bg='#ffffff', rot=5)
        G.em('❓', 430, 240, 100 * pop(u, th + 0.15), cam=True)
    else:
        v = u - (tr_ - 0.1)
        cam(G, 1.0, 1.1)
        G.image('stage_blue')
        for k in range(5):
            x = 250 + k * 195
            dance = abs(math.sin(G.beatf * math.pi + k * 0.5)) * 28
            G.em('🕺', x, 600 - dance, 250 * pop(v, 0.05 + k * 0.06), flip=(k % 2 == 1), cam=True, outline=True)
        big(G, "SEV'RAL TIMEZ", 640, 130, 110, u, ts, grad=('#6ff7ff', '#b48cff'), stroke='#ffffff', stroke2=INK, rot=-3, shake=8)
        for k in range(6): G.em('🎵', 120 + k * 210, 250 + math.sin(G.t * 3 + k) * 30, 60 * pop(v, 0.3 + k * 0.05), rot=math.sin(G.t * 2 + k) * 20, cam=False)
        hearts_float(G, 640, 520, n=8, spread=520, cam_=False)
        if kit.CUTOUT: actor(G, 'pinkie', 1180, 745, 320, u, face=-1, anim='rap', cam=False, emo='smirk', pose=kit.seq(u, 'think', ts, 'pointup'), enter='trot', t0=tr_ - 0.1, edur=0.7)


@line(46)
def l46(G):
    u = G.u
    tc, td, tm = at(G, 46, 'cages'), at(G, 46, 'declared'), at(G, 46, 'mine')
    cam(G, 1.0, 1.08)
    G.image('stage_blue')
    for k in range(5):
        x = 420 + k * 150
        G.em('🕺', x, 600 - abs(math.sin(G.beatf * math.pi + k * 0.5)) * 14, 200, flip=(k % 2 == 1), cam=True, outline=True)
    lift = ease_io(ramp(u, tc + 0.15, 0.6))
    cage(G, 330, 330, 1110, 620, lift=lift)
    label(G, 'RESCUED!', 720, 120, 52, u, tc + 0.5, bg='#59d96b', fg='#ffffff', tstroke=INK, tsw=0.08, out=td)
    am = actor(G, 'mabel', 170, 650, 400, u, face=1, anim='bounce' if u > td else 'idle', amp=0.8, pose=ent('point' if u > td else 'hips', kit.seq(u, 'hips', tc, 'grab', td, 'point', tm, 'hug')),
               emo=ent('joy' if u > td else 'smug', 'love' if u > tm else 'grin' if u > td else 'determined' if u > tc else 'proud'))
    if u > td:
        for k in range(5): stamp(G, 'MINE!', 420 + k * 150, 380 + (k % 2) * 60, 44, u, td + k * 0.1, rot=-14 + k * 7)
        big(G, 'YOURS AND MINE!', 720, 130, 84, u, tm - 0.3, fill=MAB['c'], rot=-3, shake=8)


@line(47)
def l47(G):
    u = G.u
    tc, tg, to, tb, ta = at(G, 47, 'candy'), at(G, 47, 'grenda'), at(G, 47, 'out'), at(G, 47, 'boys'), at(G, 47, 'all')
    cam(G, 1.0, 1.08)
    G.image('stage_blue')
    G.em('🚪', 1160, 470, 330, cam=True)
    plate(G, 'EXIT', 1160, 270, 30, bg='#59d96b', fg='#ffffff', font='anton', radius=0.1, cam=True)
    for k, (nm, t_in, ch) in enumerate((('CANDY', tc, '👧'), ('GRENDA', tg, '👩'))):
        if u > t_in:
            k2 = ease_in(ramp(u, to + k * 0.15, 0.5))
            x = lerp(820 + k * 130, 1220, k2); y = 600
            G.em(ch, x, y - 70, 150 * pop(u, t_in) * (1 - 0.5 * k2), rot=k2 * 30, cam=True, outline=True)
            if k2 < 0.9: plate(G, nm, x, y - 180, 26, bg='#ffffff', fg=INK, font='anton', radius=0.2, cam=True, s_=pop(u, t_in + 0.1))
    for k in range(5):
        G.em('🕺', 300 + k * 90, 590 - abs(math.sin(G.beatf * math.pi + k * 0.5)) * 12, 170, flip=(k % 2 == 1), cam=True, outline=True)
    actor(G, 'mabel', 420, 700, 420, u, face=1, anim='bounce', amp=0.6, pose=ent('open' if u > tb else 'pointL', kit.seq(u, 'point', to, 'kick', tb, 'hug', ta, 'cheer2')), emo=ent('joy' if u > tb else 'angry', 'scream' if u > ta else 'love' if u > tb else 'furious' if u > to else 'annoyed'), cam=False)
    big(G, 'OUT YOU GO!', 900, 130, 80, u, to, fill='#ffffff', rot=4, shake=8, out=tb)
    big(G, 'ALL MINE!', 520, 130, 120, u, ta, fill=MAB['c'], stroke2=MAB['a'], rot=-5, shake=14)


@line(48)
def l48(G):
    u = G.u
    tr_, tm = at(G, 48, 'rescue'), at(G, 48, 'merchandise')
    cam(G, 1.0, 1.08)
    G.vgrad('#3a2f5c', '#1c1532')
    G.rect(0, 520, W, 590, '#4a4f63', outline=INK, ow=5)
    for k in range(18):
        x = (k * 80 - G.t * 240) % (W + 80) - 40
        G.line([(x, 524), (x - 22, 586)], '#2b2f3f', 6)
    items = ['👕', '💿', '🧢', '🎒', '📀', '🧸']
    for k in range(8):
        x = (k * 190 - G.t * 240) % (W + 190) - 95
        G.em(items[k % len(items)], x, 470, 110, cam=True, outline=True)
        plate(G, '$$$', x, 395, 20, bg='#59d96b', fg='#ffffff', font='anton', radius=0.2, cam=True)
    label(G, 'RESCUE MISSION?', 330, 130, 50, u, tr_, bg='#ffffff')
    big(G, 'MERCH LINE!', 860, 240, 110, u, tm, grad=('#59d96b', '#ffe14d'), rot=4, shake=10)
    actor(G, 'mabel', 240, 720, 330, u, face=1, anim='idle', pose=ent('shrug', kit.seq(u, 'shrug', tm, 'nervous')), emo=ent('uneasy', 'confused' if u < tm else 'embarrassed'), cam=False)
    actor(G, 'pinkie', 1080, 720, 330, u, face=-1, anim='rap', emo=ent('smug', 'suspicious' if u < tm else 'smirk'), pose=ent(None, kit.seq(u, 'think', tr_, 'point', tm, 'shrug')), cam=False)
    if u > tm: emoji_rain(G, ['💵', '💰'], n=12, seed=5, speed=260, size=56, t0=G.t0 + tm)


@line(49)
def l49(G):
    u = G.u
    tr_, tt, tp = at(G, 49, 'robbie'), at(G, 49, 'tambry'), at(G, 49, 'potion')
    cam(G, 1.0, 1.1)
    G.image('gf_dusk')
    kiss = smooth(ramp(u, tt + 0.1, 0.5))
    actor(G, 'robbie', lerp(380, 520, kiss), 650, 500, u, face=1, enter='left', t0=tr_ - 0.2, anim='idle', emo='joy' if kiss > 0.5 else None)
    prop(G, 'tambry', lerp(900, 760, kiss), 650, 460, s_=pop(u, tt - 0.1), flip=True)
    label(G, 'ROBBIE', 330, 100, 40, u, tr_, bg='#2b2f3f', fg='#ffffff', tstroke=INK, tsw=0.06)
    label(G, 'TAMBRY', 950, 100, 40, u, tt, bg='#b48cff', rot=3)
    if kiss > 0.6: hearts_float(G, 640, 330, n=9, spread=200)
    if u > tp:
        G.em('🍟', 1130, 560, 150 * pop(u, tp), cam=True, outline=True)
        G.em('🧪', 1080, 380, 130 * pop(u, tp + 0.1), rot=120, cam=True, outline=True)
        sparkles(G, 10, 6, area=(1040, 420, 1220, 600), colors=['#ff7ad9', '#ffd1ec', '#ffffff'], size=18, rate=3, cam=True)
        label(G, '+ LOVE POTION', 1080, 250, 34, u, tp + 0.2, bg='#ff9ad5', rot=4)
    actor(G, 'mabel', 130, 760, 300, u, face=1, anim=ent('bounce', 'idle' if u < tp + 0.5 else 'bounce'), amp=0.5, pose=ent('hug', kit.seq(u, 'crouch', tp, 'hold', tp + 0.5, 'cheer')), emo=ent('joy', 'cheeky' if u < tp + 0.5 else 'love'), cam=False)


@line(50)
def l50(G):
    u = G.u
    tm, tl, ts = at(G, 50, 'miss'), at(G, 50, 'love'), at(G, 50, 'sued')
    cam(G, 1.0, 1.08)
    bgM(G, 4)
    am = actor(G, 'mabel', 330, 650, 440, u, face=1, anim='idle', pose=ent('hips' if u < ts else 'ow', kit.seq(u, 'proud', tl, 'shrug', ts, 'recoil')), emo=ent('smug' if u < ts else 'uneasy', 'proud' if u < tl else 'cheeky' if u < ts else 'shocked'))
    cx_, cy_ = am.pt('chest')
    plate(G, 'MISS MATCHMAKER', cx_, cy_ - 10, 26, rot=-24, bg='#ffffff', fg=MAB['a'], font='anton', radius=0.1, cam=True, s_=pop(u, tm))
    G.em('👼', 900, 260 + math.sin(G.t * 2.5) * 14, 240 * pop(u, tl - 0.1), cam=True, outline=True)
    label(G, 'THE LOVE GOD', 900, 100, 44, u, tl, bg='#ffd1ec', rot=3)
    if u > ts:
        G.em('⚖️', 1100, 500, 170 * pop(u, ts), rot=math.sin(G.t * 5) * 8, cam=True, outline=True)
        G.em('📜', 720, 520, 150 * pop(u, ts + 0.1), rot=-10, cam=True, outline=True)
        stamp(G, 'NOT SUED (LUCKY!)', 900, 400, 46, u, ts + 0.25)


@line(51)
def l51(G):
    u = G.u
    tb, tp = at(G, 51, 'brother'), at(G, 51, 'puppet')

    def left(G):
        cam(G, 1.0, 1.08, cx=600)
        G.image('gf_night'); G.dim(0.2, '#050a1c')
        actor(G, 'dipper', 300, 650, 420, u, face=1, anim='tremble', emo=ent('uneasy', 'scared'), pose=ent('think', 'nervous'))
        G.em('💻', 470, 560, 150, cam=True, outline=True)
        if int(G.t * 4) % 2 == 0: G.em('⚠️', 470, 420, 80, cam=True)
        label(G, 'NEEDS BACKUP!', 300, 110, 42, u, tb + 0.3, bg='#ff2d55', fg='#ffffff', tstroke=INK, tsw=0.08)
        G.em('💦', 180, 300, 60, cam=True)

    def right(G):
        cam(G, 1.0, 1.08, cx=680)
        G.image('stage_red')
        am = actor(G, 'mabel', 960, 660, 400, u, face=-1, anim='bounce', amp=0.6, pose=ent('cheer', kit.seq(u, 'hold', tp, 'cheer')), emo=ent('joy', 'laugh' if u > tp + 0.8 else 'excited'))
        for hn, ch_rot in (('handL', -14), ('handR', 14)):
            hx, hy = am.pt(hn)
            G.em('🧦', hx, hy - 40, 120 * pop(u, tp), rot=ch_rot + math.sin(G.t * 8) * 12, cam=True, outline=True)
            googly(G, hx - 10, hy - 70, 12 * pop(u, tp), jig=0.5, seed=ch_rot); googly(G, hx + 14, hy - 70, 12 * pop(u, tp), jig=0.5, seed=ch_rot + 2)
        label(G, 'PUPPET SHOW: FIRST', 960, 110, 42, u, tp + 0.2, bg=MAB['c'], rot=3)
    split(G, left, right, 700, 580)


@line(52)
def l52(G):
    u = G.u
    tg, tbl, tw = at(G, 52, 'gabe'), at(G, 52, 'bill'), at(G, 52, 'worse')
    if u < tbl - 0.12:
        cam(G, 1.0, 1.1)
        G.image('stage_red')
        actor(G, 'mabel', 420, 660, 440, u, face=1, anim='bounce', amp=0.5, pose=ent('hug', kit.seq(u, 'plead', tg + 0.7, 'hug')), emo=ent('joy', 'love'), look=(0.9, -0.2))
        G.em('😍', 420, 150, 90 * pop(u, tg), cam=True)
        starburst(G, 930, 330, 170 * pop(u, tg), n=14, color='#ffd1ec', rot=G.t * 25)
        G.em('🧑‍🎤', 930, 330, 190 * pop(u, tg), cam=False, outline=True)
        label(G, 'GABE', 930, 520, 52, u, tg + 0.1, bg='#ffffff')
        hearts_float(G, 680, 380, n=6, spread=120)
    else:
        v = u - (tbl - 0.12)
        cam(G, 1.0, 1.12, shake=4 if u > tw else 0)
        G.image('gf_weird') ; G.dim(0.25, '#1a0505')
        ab = actor(G, 'bill', 640, 330, 300, u, anim='float', shadow=False, enter='pop', t0=tbl - 0.12, pose='puppet')
        ad = actor(G, 'dipper', 640, 690, 330, u, anim='float', amp=0.5, shadow=False, tint=('#ffe14d', 0.18), emo='smug',
                   bones=ent({'armL': (60,), 'armR': (-60,)}, None), pose=ent(None, 'puppet'))
        for hn, dn in (('handL', 'handL'), ('handR', 'handR')):
            x0, y0 = ab.pt(hn); x1, y1 = ad.pt(dn)
            G.line([(x0, y0), (x1, y1)], '#ffe14d', 4, alpha=0.9)
        hx, hy = ad.pt('head_top'); x0, y0 = ab.pt('feet')
        G.line([(x0, y0), (hx, hy)], '#ffe14d', 4, alpha=0.9)
        label(G, 'BILL GOT DIPPER', 300, 130, 46, u, tbl + 0.15, bg='#ffe14d')
        big(G, "OOH, THAT'S WORSE!", 640, 600, 96, u, tw - 0.35, fill='#ff2d55', stroke='#ffffff', stroke2=INK, rot=-3, shake=12)
        impact(G, tw - 0.35, 12)


@line(53)
def l53(G):
    u = G.u
    tp, tf = at(G, 53, 'pinkies'), at(G, 53, 'fun')
    cam(G, 1.0, 1.08)
    bgP(G, 0)
    r = rng(5)
    for i in range(9):
        x = 120 + (i % 5) * 260 + (130 if i >= 5 else 0); y = 520 if i < 5 else 640
        if abs(x - 640) < 150 and i >= 5: continue
        actor(G, 'pinkie', x, y, 230 if i < 5 else 280, u, face=1 if i % 2 else -1, anim='bounce', amp=0.8, ph=i * 0.37, enter='bottom',
              t0=tp + i * 0.05 - 0.3, emo=ent('joy', ('joy', 'laugh', 'cheeky', 'excited', 'wink')[i % 5]), talk=False, dark=0.92)
    label(G, 'TOO MANY PINKIES', 330, 100, 46, u, tp, bg=PNK['c'])
    actor(G, 'pinkie', 640, 690, 400, u, face=-1, anim='rap', emo=ent('soft' if u > tf else 'happy', 'determined' if u > tf else 'embarrassed' if u > tp else 'smile'), pose=ent(None, kit.seq(u, 'shrug', tp, 'nervous', tf, 'sit')))
    if u > tf:
        big(G, 'FUN', 960, 180, 150, u, tf, fill='#ffffff', stroke=PNK['dark'], rot=5)
        cross(G, 960, 185, 120, 24, u=u, t0=tf + 0.3, cam=False)


@line(54)
def l54(G):
    u = G.u
    tw, te, td = at(G, 54, 'wall'), at(G, 54, 'eyeballs'), at(G, 54, 'dried')
    cam(G, 1.0, 1.16, cx=640, cy=380)
    G.image('room_wall')
    plate(G, 'WET PAINT', 820, 150, 44, rot=3, bg='#ffe14d', fg=INK, font='anton', radius=0.1, cam=True)
    G.em('🕐', 330, 200, 140, cam=True, outline=True)
    G.line([(330, 200), (330 + math.cos(G.t * 9) * 44, 200 + math.sin(G.t * 9) * 44)], '#e11d48', 6, cam=True)
    dry = u > te
    ap = actor(G, 'pinkie', 620, 650, 420, u, face=1, anim='tremble' if dry else 'still', amp=0.5, emo=ent('flat' if not dry else 'uneasy', 'bored' if not dry else 'scared'),
               show={'eyes': 'open'}, look=(0.8, -0.2), bones=ent({'iris': (0, 0, 0, 0.7, 0.7)} if dry else None, None), pose=ent(None, 'sit'))
    ex, ey = ap.pt('eye')
    if dry:
        for k in range(3): G.em('💢', ex + 60 + k * 30, ey - 80 - k * 26, 44, alpha=0.5 + 0.5 * math.sin(G.t * 10 + k), cam=True)
        label(G, 'EYEBALLS: CRISPY', 300, 420, 36, u, te + 0.1, bg='#ffffff')
    if u > td:
        stamp(G, 'THE REAL PINKIE', 960, 420, 52, u, td, color='#16a34a')
        G.em('✅', 1190, 330, 84 * pop(u, td + 0.15), cam=False)
    tape(G, 'HOURS... AND HOURS... LATER', 56, PNK['c'], u=u, t0=tw, size=30, x=330)


@line(55)
def l55(G):
    u = G.u
    ts = [at(G, 55, 'baker'), at(G, 55, 'party'), at(G, 55, 'laughter'), at(G, 55, 'promise')]
    k = sum(1 for t in ts[1:] if u >= t - 0.06)
    v = u - (ts[k] - 0.06 if k else 0)
    data = [('BAKER', ['🧁', '🍰', '🥧', '🍪'], 'bakery', PNK['c']), ('PARTY PLANNER', ['🎉', '🎈', '🎊', '🎁'], None, PNK['b']),
            ('LAUGHTER-BRINGER', ['😂', '🤣', '😆', '😹'], None, '#ffe14d'), ('PROMISE-KEEPER', ['🤞', '🤐', '👁️', '🧁'], None, '#b48cff')]
    title, chars, bg, col = data[k]
    cam(G, 1.0 + 0.1 * math.exp(-v * 10), 1.06)
    if bg: G.image(bg)
    else: bgP(G, k + 1)
    if v < 0.12: G.flash(0.7 * (1 - v / 0.12))
    face = -1 if k % 2 == 0 else 1
    actor(G, 'pinkie', 420 if face < 0 else 860, 660, 440, v, face=face, enter='pop', edur=0.18, anim='bounce', amp=0.8,
          emo=ent(('happy', 'joy', 'joy', 'smug')[k], ('grin', 'excited', 'laugh', 'determined')[k]), pose=ent((None, 'cheer', None, 'point')[k], ('hug', 'cheer', 'sit', 'pointup')[k]))
    orbit(G, chars, 420 if face < 0 else 860, 380, 330, 130, 84, 0.3, v, 0.05)
    big(G, title, 860 if face < 0 else 420, 250, 84 if k else 120, v, 0.02, fill=col, stroke='#ffffff', stroke2=INK, rot=4 * face, shake=10)
    numtag(G, str(k + 1), (860 if face < 0 else 420) - 0, 120, 34, v, 0.0, color='#ffffff', cam_=False)
    if k == 3: label(G, 'CROSS MY HEART, HOPE TO FLY...', 420, 380, 30, v, 0.25, bg='#ffffff', font='marker')


@line(56)
def l56(G):
    u = G.u
    tg, ts = at(G, 56, 'gummy'), at(G, 56, 'sleeper')
    cam(G, 1.0, 1.14, cx=640, cx1=560, cy1=400)
    bgP(G, 0)
    ag = actor(G, 'gummy', 470, 630, 300, u, face=1, enter='pop', t0=tg - 0.3, anim='still', show={'eyes': 'blink'} if u > ts - 0.3 else None)
    hx, hy = ag.pt('head_top')
    if u > ts - 0.3: zzz(G, hx + 40, hy - 10)
    label(G, 'GUMMY', 470, 250, 46, u, tg, bg='#9be564')
    label(G, 'TEETH: 0   NAPS: ALL OF THEM', 520, 110, 34, u, ts, bg='#ffffff', rot=2)
    actor(G, 'pinkie', 960, 650, 400, u, face=-1, anim='rap', amp=0.6, emo=ent('joy' if u > ts else 'happy', 'soft' if u > ts else 'grin'), pose=ent('point' if u < ts else None, kit.seq(u, 'open', tg, 'point', ts, 'hug')))
    if u > ts: G.em('🤫', 1130, 250, 100 * pop(u, ts), cam=True)


@line(57)
def l57(G):
    u = G.u
    tc, tg, tn = at(G, 57, 'crown'), at(G, 57, 'glitter'), at(G, 57, 'note')
    cam(G, 1.0, 1.08)
    bgP(G, 2)
    actor(G, 'pinkie', 930, 650, 420, u, face=-1, anim='rap', emo=ent('smug', 'smirk' if u < tn else 'determined'), pose=ent('point', kit.seq(u, 'point', tg, 'wave', tn, 'hug')))
    am = actor(G, 'mabel', 280, 650, 400, u, face=1, anim='idle', emo=ent('uneasy' if u > tn else 'pout', 'nervous' if u > tn else 'annoyed' if u > tg else 'pout'), pose=ent('hug' if u > tg else 'hips', kit.seq(u, 'cross', tc, 'hips', tg, 'hug', tn, 'nervous')))
    hx, hy = am.pt('head_top')
    k = ease_out(ramp(u, tc, 0.35))
    if k > 0: G.em('👑', lerp(860, hx, k), lerp(380, hy - 30, k) - math.sin(k * math.pi) * 120, 120, rot=(1 - k) * -200 - 10, cam=True)
    if u > tg:
        k2 = ramp(u, tg, 0.4)
        glitter_burst(G, G.t0 + tg, 820, 420, n=120, a0=170, a1=200, speed=1100, life=2.0, size=10, cam=True)
        G.em('✨', lerp(840, 330, k2), 430, 90 * (1 - k2), cam=True)
    if u > tn:
        k3 = ease_io(ramp(u, tn, 0.5))
        nx, ny = lerp(880, 430, k3), lerp(360, 300, k3) - math.sin(k3 * math.pi) * 140
        G.em('📝', nx, ny, 150, rot=k3 * 360, cam=True, outline=True)
        label(G, 'A FRIENDLY NOTE', 640, 110, 46, u, tn + 0.1, bg='#ffffff')


@line(58, end=203.2)
def l58(G):
    u = G.u
    tq, tf, tv = at(G, 58, 'queen'), at(G, 58, 'friends'), at(G, 58, 'vote')
    cam(G, 1.0, 1.16, shake=5 if tv < u < tv + 0.5 else 0)
    G.rays('#ff5fb0', '#ff8fd0', n=16, rot=G.t * 0.05, dark=170)
    speedlines(G, alpha=0.2)
    am = actor(G, 'mabel', 1090, 660, 300, u, face=-1, anim='idle', emo=ent('sad' if u > tf else 'uneasy', 'gloom' if u > tv else 'embarrassed' if u > tf else 'shocked'), pose=ent('sad' if u > tv else None, kit.seq(u, 'recoil', tf, 'nervous', tv, 'kneel')))
    hx, hy = am.pt('head_top')
    fall = ease_in(ramp(u, tq + 0.3, 0.7))
    G.em('👑', hx + fall * 90, hy - 26 + fall * 330, 90, rot=fall * 160 - 8, cam=True)
    actor(G, 'pinkie', 330, 700, 560, u, face=1, anim='rap', amp=1.1, emo=ent('shout' if u > tv else 'angry', 'yell' if u > tv else 'determined'), pose=ent(None, kit.seq(u, 'point', tf, 'fists', tv, 'shout')))
    big(G, 'NOT THE QUEEN', 800, 110, 80, u, tq - 0.15, fill='#ffffff', stroke=PNK['dark'], rot=3, shake=6)
    big(G, 'OF FRIENDSHIP', 820, 200, 80, u, tq + 0.35, fill=PNK['c'], stroke=PNK['dark'], rot=3, shake=6)
    if u > tf:
        for k in range(6):                      # one vote each for the five ponies and Spike
            x = 590 + k * 92
            G.em('🗳️', x, 470, 80 * pop(u, tf + k * 0.08), cam=False, outline=True)
            check(G, x, 404, 24, 9, u=u, t0=tf + 0.2 + k * 0.08, cam=False)
    big(G, 'GET A VOTE!', 820, 320, 110, u, tv - 0.15, grad=('#fff06a', '#ffffff'), stroke=PNK['dark'], stroke2='#ffffff', rot=-3, shake=14)
    impact(G, tv - 0.15, 14)


@shot(203.2, 204.72, cap='none', tr='white', line=59)
def l59(G):
    u = G.u
    th = 203.85 - G.t0
    cam(G, 1.0, 1.1, shake=10 * math.exp(-max(0, u - th) * 4) if u > th else 0)
    bgP(G, 1)
    blast = ease_out(ramp(u, th, 0.4))
    actor(G, 'mabel', 1020 + blast * 420, 640 - math.sin(blast * math.pi) * 160, 380, u, face=-1, rot=blast * 250, anim='still', emo=ent('shout' if blast > 0 else 'wow', 'dizzy' if blast > 0.5 else 'scream' if blast > 0 else 'shocked'),
          pose=ent('cheer' if blast > 0 else None, 'ow' if blast > 0 else 'recoil'), shadow=(blast == 0))
    ap = actor(G, 'pinkie', 380, 660, 480, u, face=1, anim='bounce' if u > th else 'idle', emo=ent('joy' if u > th else 'smug', 'laugh' if u > th + 0.4 else 'cheeky'), talk=False,
               show={'mouth': 'o'} if u < th + 0.4 else None, pose=ent(None, kit.seq(u, 'hug', th + 0.4, 'cheer')))
    mx, my = ap.pt('mouth')
    G.em('🥳', mx + 150, my - 60, 10, alpha=0, cam=True)
    k = pop(u, 0.05)
    G.line([(mx + 10, my), (mx + 60 + 150 * clamp(blast + 0.3), my - 20)], '#ffe14d', 26 * k, cam=True)
    G.line([(mx + 10, my), (mx + 60 + 150 * clamp(blast + 0.3), my - 20)], '#ff4fa3', 10 * k, cam=True)
    if u > th:
        confetti_burst(G, G.t0 + th, mx + 220, my - 20, n=220, a0=-60, a1=40, speed=1700, life=3.0, size=13, cam=True)
        shockwave(G, G.t0 + th, mx + 200, my - 20, '#ffffff', r1=900, dur=0.5)
        big(G, 'TOOT!', 800, 220, 240, u, th, grad=('#fff06a', '#ff5fb0'), stroke='#ffffff', stroke2=INK, rot=-6, shake=20)
        flash_at(G, th, 0.8, 0.2)


@shot(204.72, cut_time(60), cap='none', tr='white')
def r3_card(G):
    cam(G, 1.0, 1.08)
    card(G, 'ROUND 3', 'MABEL PINES', '#6a2bb8', '#52209a', G.u, sub='THINGS ARE GETTING PERSONAL')
    actor(G, 'mabel', 150, 760, 380, G.u, face=1, enter=ent('left', 'run'), anim='bounce', pose=ent('hips', kit.seq(G.u, 'fists', 1.6, 'flex')), emo=ent('angry', 'determined'), cam=False)
    actor(G, 'waddles', 1120, 730, 230, G.u, face=-1, enter=ent('right', 'trot'), anim='bounce', emo='angry', cam=False)
