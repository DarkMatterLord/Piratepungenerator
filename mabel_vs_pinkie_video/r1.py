"""Intro + Round 1 (Mabel) — lyric lines 0..29"""
from base import *
import kit

HOOVES = ['hoofBL', 'hoofBR', 'hoofFL', 'hoofFR']


# ================================================================= INTRO
@shot(0, 2.38, cap='none', tr='none')
def intro_title(G):
    u = G.u
    cam(G, 1.0, 1.12, pulse=0.0, punch=0)
    G.rays('#2a1257', '#1a0a3a', n=12, rot=G.t * 0.04)
    sparkles(G, 36, 2, size=11)
    big(G, 'EPIC', 640, 205, 150, u, 0.3, fill='#ffffff', rot=-4)
    big(G, 'RAP BATTLE', 640, 380, 185, u, 0.8, grad=('#ffe14d', '#ff9f1c'), rot=-3, shake=10)
    glitter_burst(G, G.t0 + 0.8, 640, 380, n=170, a0=-180, a1=180, speed=900, vt=60)
    label(G, 'GRAVITY FALLS  vs  PONYVILLE', 640, 560, 40, u, 1.35, bg=MAB['a'], fg='#ffffff', tstroke=INK, tsw=0.08, rot=-2)
    if kit.CUTOUT:
        label(G, 'PAPER CUTOUT EDITION', 640, 652, 34, u, 1.6, bg='#fdf8ec', fg=INK, font='anton', rot=1.5)
        for k, (ch, ex, ey, er) in enumerate((('✂', 330, 655, -25), ('🖍', 950, 655, 20), ('📎', 150, 120, -15), ('📌', 1130, 110, 12))):
            if u > 1.7 + k * 0.08: G.em(ch, ex, ey + 8 * math.sin(G.t * 5 + k), size=70 * ease_back(ramp(u, 1.7 + k * 0.08, 0.2)), rot=er, cam=False)


@shot(2.38, 4.30, cap='none', tr='white')
def intro_mabel(G):
    u = G.u
    cam(G, 1.15, 1.02, cx=620)
    bgM(G, 1)
    speedlines(G, 480, 380, alpha=0.22)
    actor(G, 'mabel', 400, 700, 600, u, face=1, enter=ent('left'), edur=ent(0.32, 0.9), anim='bounce', amp=0.7, pose=ent('open', kit.seq(u, 'open', 1.05, 'flex', 1.5, 'hips')), emo='happy')
    big(G, 'MABEL', 930, 240, 165, u, 0.12, fill=MAB['c'], rot=-5)
    big(G, 'PINES', 950, 400, 165, u, 0.32, fill=MAB['a'], rot=-3)
    label(G, 'GRAVITY FALLS, OREGON', 940, 535, 34, u, 0.6, bg=MAB['b'], fg=INK, font='anton')
    glitter_rain(G, 60, 3, t0=G.t0)


@shot(4.30, 5.88, cap='none', tr='white')
def intro_pinkie(G):
    u = G.u
    cam(G, 1.15, 1.02, cx=660)
    bgP(G, 1)
    speedlines(G, 800, 380, alpha=0.22)
    actor(G, 'pinkie', 880, 690, 560, u, face=-1, enter=ent('right'), edur=ent(0.32, 0.9), anim='rap', amp=0.7, pose=ent('rear', kit.seq(u, 'rear', 1.0, 'wave')), emo='happy', gest=False)
    big(G, 'PINKIE', 350, 240, 165, u, 0.12, fill=PNK['c'], stroke=PNK['dark'], rot=5)
    big(G, 'PIE', 330, 400, 175, u, 0.32, fill='#ffffff', stroke=PNK['dark'], stroke2=PNK['a'], rot=3)
    label(G, 'PONYVILLE, EQUESTRIA', 340, 535, 34, u, 0.6, bg=PNK['c'], fg=INK, font='anton', rot=3)


@shot(5.88, 7.82, cap='none', tr='white')
def intro_vs(G):
    u = G.u

    def left(G):
        cam(G, 1.05, 1.16, cx=560)
        G.rays(*MRAY[0], rot=G.t * 0.03, cx=300, cy=400)
        actor(G, 'mabel', 300, 900, 900, u, face=1, anim='idle', shadow=False, pose=ent('hips', kit.seq(u, 'hips', 0.8, 'fists')), emo=ent('angry', 'determined'))

    def right(G):
        cam(G, 1.05, 1.16, cx=720)
        G.rays(*PRAY[0], rot=-G.t * 0.03, cx=980, cy=400, dark=175)
        actor(G, 'pinkie', 1090, 960, 900, u, face=-1, anim='idle', shadow=False, pose=ent(None, 'rear'), emo=ent('smug', 'smirk'))
    split(G, left, right, 720, 560)
    lightning(G, 720, -10, 560, 730, seed=3, w=8)
    big(G, 'VS', 640, 360, 240, u, 0.05, grad=('#fff06a', '#ff9f1c'), rot=-6, shake=14)
    impact(G, 0.05, 16)


@shot(7.82, 9.55, cap='none', tr='white')
def intro_begin(G):
    u = G.u
    cam(G, 1.0, 1.06, shake=7 * math.exp(-u * 4))
    G.rays('#ffb300', '#ffd54a', n=18, rot=G.t * 0.08, dark=150)
    speedlines(G, alpha=0.3)
    actor(G, 'mabel', 240, 650, 430, u, face=1, enter=ent('left', 'run'), edur=ent(0.32, 0.7), anim='bounce', pose=ent('cheer', 'cheer2'), emo=ent(None, 'excited'))
    actor(G, 'pinkie', 1040, 650, 400, u, face=-1, enter=ent('right', 'trot'), edur=ent(0.32, 0.7), anim='bounce', emo=ent('happy', 'excited'))
    shockwave(G, G.t0 + 0.05, 640, 360, r1=900, cam=False)
    big(G, 'BEGIN!', 640, 330, 230, u, 0.05, fill='#ffffff', stroke=INK, stroke2='#ff2d87', rot=-5, shake=18)
    confetti_burst(G, G.t0 + 0.05, 640, 380, n=140, a0=-180, a1=180, speed=1100)


# ================================================================= ROUND 1
@line(0, start=9.55, tail='l')
def l0(G):
    u = G.u
    to, tp = at(G, 0, 'Oh'), at(G, 0, 'A')
    cam(G, 1.0, 1.1, cx=640, cx1=700)
    bgM(G, 0)
    actor(G, 'pinkie', 960, 600, 380, u, face=-1, anim='bounce', amp=0.6, enter=ent('right', 'trot'), t0=0.3, emo='happy', pose=ent('wave' if u > tp + 0.9 else None, kit.seq(u, 'stand', tp + 0.9, 'wave')))
    actor(G, 'mabel', 330, 600, 440, u, face=1, anim='bounce' if u > to else 'idle', amp=0.8, enter=ent('left', 'walk'), edur=ent(0.32, 0.9), pose=ent('point' if u > tp else ('ow' if u > to else None), kit.seq(u, 'stand', to, 'shock', tp, 'point')), emo=ent('joy' if u > tp else 'wow', 'starstruck' if u > tp else ('shocked' if u > to else 'happy')), look=(0.8, 0))
    if u > to: sparkles(G, 14, 5, area=(170, 110, 520, 330), size=22, rate=2.4, cam=True)
    label(G, 'A TALKING PONY?!', 900, 120, 48, u, tp, bg=MAB['c'])
    arrow(G, 900, 165, 940, 250, MAB['c'], u=u, t0=tp + 0.15, cam_=False)
    bubble(G, 'HI!!', 1130, 300, 44, u, tp + 1.0, tail='bl')


@line(1, end=18.85, tail='l')
def l1(G):
    u = G.u
    tf = at(G, 1, 'freaking')
    cam(G, 1.0, 1.12, shake=4 if u > tf else 0)
    G.halftone('#12b3a3', '#3de0c8', 30)
    if u > tf: speedlines(G, 640, 380, alpha=0.3)
    actor(G, 'mabel', 640, 640, 480, u, anim='shake' if u > tf else 'bounce', amp=1.6, pose=ent('cheer' if u > tf else None, kit.seq(u, 'plead', tf, 'cheer2')), emo=ent('shout' if u > tf else None, 'scream' if u > tf else 'excited'))
    label(G, '12-YEAR-OLD ME', 290, 150, 46, u, at(G, 1, 'Twelve'), bg='#ffffff')
    arrow(G, 330, 200, 470, 300, '#ffffff', u=u, t0=at(G, 1, 'me'))
    for k, (ch, x, y) in enumerate((('🤩', 980, 260), ('😱', 1090, 420), ('🦄', 250, 400))):
        G.em(ch, x, y + math.sin(G.t * 6 + k) * 8, 120 * pop(u, tf + k * 0.12), rot=math.sin(G.t * 4 + k) * 10, cam=False, outline=True)
    big(G, 'AAAAH!', 960, 130, 110, u, tf, fill=MAB['c'], rot=6, shake=10)


@line(2, start=18.85, tail='l')
def l2(G):
    u = G.u
    t12, t1, t2 = at(G, 2, "I'm"), at(G, 2, 'One'), at(G, 2, 'two')
    ts, tw, td = at(G, 2, 'sweater'), at(G, 2, 'Waddles'), at(G, 2, 'drop')
    if u < t1 - 0.08:
        cam(G, 1.2, 1.36, cx=640, cy=330, pulse=0, sway=0)
        G.halftone('#2b1d7a', '#3b2a9c', 30)
        actor(G, 'mabel', 640, 760, 640, u, anim='still', pose=ent('think', kit.seq(u, 'think', t12, 'shock')), emo=ent('wow', 'shocked' if u > t12 else 'thinking'))
        G.grade(sat=0.3)
        big(G, 'WAIT.', 280, 190, 120, u, 0.05, fill='#ffffff', rot=-8)
        big(G, "I'M TWELVE!", 930, 210, 96, u, t12, fill=MAB['c'], rot=5, shake=8)
        arrow(G, 930, 270, 790, 360, MAB['c'], u=u, t0=t12 + 0.1)
    else:
        cam(G, 1.0, 1.05)
        bgM(G, 2)
        am = actor(G, 'mabel', 400, 620, 470, u, anim='bounce', amp=0.8, pose=ent('hips' if u > ts else 'cheer', kit.seq(u, 'cheer', t2 + 0.3, 'fingerguns', ts, 'proud')), emo=ent(None, 'proud' if u > ts else 'joy'))
        big(G, '1', 720, 190, 150, u, t1, fill=MAB['c'], rot=-8, out=ts)
        big(G, '2', 880, 190, 150, u, t2, fill=MAB['a'], rot=8, out=ts)
        if u > ts:
            sx, sy = am.pt('star')
            G.circle(sx, sy, 50 + math.sin(G.t * 10) * 5, MAB['c'], cam=True, w=9)
            sparkles(G, 8, 9, area=(sx - 90, sy - 90, sx + 90, sy + 90), size=18, rate=3, cam=True)
            if u < tw: label(G, 'SWEATER: CHECK ✓'.replace('✓', ''), 800, 300, 44, u, ts, bg='#ffffff'); G.em('✅', 1010, 296, 60 * pop(u, ts + 0.1), cam=False)
        actor(G, 'waddles', 930, 620, 250, u, face=-1, enter='drop', t0=tw, edur=0.42, anim='bounce', amp=0.6, emo=ent(None, 'happy'), pose=ent(None, kit.seq(u, 'stand', tw + 0.9, 'sit')))
        shockwave(G, G.t0 + tw + 0.32, 930, 610, MAB['c'], r1=380)
        big(G, 'DROP THAT BEAT!', 790, 150, 92, u, td, fill='#ffffff', stroke2=MAB['a'], rot=-4, shake=10)


@line(3, tr='white')
def l3(G):
    u = G.u
    tc, tf = at(G, 3, 'cupcake'), at(G, 3, 'four')
    cam(G, 1.14, 1.0, cy=380)
    bgP(G, 0)
    G.em('📦', 290, 480, 300, rot=-6, outline=True)
    plate(G, 'FROM: PONYVILLE', 290, 610, 30, rot=-6, bg='#ffffff', fg=INK, font='anton', radius=0.1)
    px, py, ph = 820, 620, 400
    ap = actor(G, 'pinkie', px, py, ph, u, face=-1, enter='pop', anim='idle', pose=ent(None, 'stand'), emo='happy')
    hx, hy = ap.pt('head_top')
    G.em('🧁', hx, hy - 6, 130 * pop(u, tc), rot=10, outline=True)
    label(G, '1 CUPCAKE', 1050, 150, 46, u, tc, bg=PNK['c'], rot=4)
    for k, hn in enumerate(HOOVES):
        x, y = ap.pt(hn)
        numtag(G, str(k + 1), x, y, 30, u, tf + k * 0.13, color=MAB['c'])
    label(G, '(4 FEET INCLUDED)', 1040, 230, 34, u, tf + 0.5, bg='#ffffff', rot=4)
    confetti_burst(G, G.t0 + 0.05, 290, 420, n=60, speed=700)


@line(4)
def l4(G):
    u = G.u
    tq, tc, tk = at(G, 4, 'queen'), at(G, 4, 'craft'), at(G, 4, 'crime')
    cam(G, 1.0, 1.1, cy=340)
    G.image('mugshot')
    flash_at(G, 0.0, 0.85, 0.16)
    x, y, h = 640, 650, 480
    am = actor(G, 'mabel', x, y, h, u, anim='rap', amp=0.5, pose=ent('hips', kit.seq(u, 'hips', 1.3, 'proud', 2.1, 'flex')), emo=ent('smug', 'smirk'))
    hx, hy = am.pt('head_top')
    G.em('👑', hx, hy - 30, 130 * pop(u, tq), rot=-10)
    plate(G, 'PINES, M.   #0618', x + 10, y - 56, 34, rot=-2, bg=INK, fg='#ffffff', font='anton', radius=0.1, cam=True)
    orbit(G, ['✂️', '🖍️', '🧶', '🪡', '🎨', '✨'], x, 370, 440, 150, 86, 0.22, u, tc)
    stamp(G, 'CRAFT-SUPPLY CRIME', 970, 150, 52, u, tk)
    flash_at(G, tk, 0.6, 0.14)


@line(5)
def l5(G):
    u = G.u
    tg, tf = at(G, 5, 'googly'), at(G, 5, 'fabric')
    cam(G, 1.0, 1.12, rot=-2, rot1=2)
    G.image('space_time')
    sparkles(G, 20, 4, size=10)
    cx, cy = 830, 330
    G.em('⏰', cx, cy, 380, rot=math.sin(G.t * 3) * 4, outline=True)
    for k, dx in enumerate((-72, 72)):
        s_ = pop(u, tg + k * 0.12)
        if s_ > 0: googly(G, cx + dx, cy - 6, 64 * s_, look=(math.sin(G.t * 5 + k), math.cos(G.t * 4)), jig=0.5, seed=k)
    for k, (ch, x, y) in enumerate((('⌛', 1130, 150), ('⏳', 520, 170))):
        G.em(ch, x, y + math.sin(G.t * 2 + k) * 10, 100, rot=math.sin(G.t + k) * 14)
        if u > tg + 0.3: googly(G, x - 14, y - 4, 16, jig=0.6, seed=k); googly(G, x + 14, y - 4, 16, jig=0.6, seed=k + 3)
    actor(G, 'mabel', 290, 630, 410, u, anim='rap')
    big(G, 'THE FABRIC OF TIME', 800, 560, 62, u, tf, fill='#6ff7ff', rot=-3)


@line(6)
def l6(G):
    u = G.u
    tr_, ta = at(G, 6, 'rocks'), at(G, 6, 'aggressively')
    cam(G, 1.0, 1.08)
    G.image('pony_gray')
    tape(G, 'FLASHBACK: THE ROCK FARM', 56, '#c9ccd1', u=u, t0=0.1, size=30, x=300)
    actor(G, 'pinkie', 780, 610, 380, u, face=-1, gray=1.0, anim='sad', emo='sad')
    for k, (x, y, s) in enumerate(((420, 590, 130), (1050, 600, 110), (560, 620, 80), (950, 480, 70), (300, 520, 90))):
        G.em('🪨', x, y - abs(math.sin(G.beatf * math.pi + k)) * 8, s * pop(u, tr_ + k * 0.08))
    big(G, 'AGGRESSIVELY GRAY', 660, 190, 96, u, ta, fill='#d6d9de', stroke='#2b2f3a', stroke2='#8d93a1', rot=-3, shake=8)
    actor(G, 'mabel', 150, 650, 300, u, enter=ent('left', 'walk'), edur=ent(0.32, 0.8), anim='idle', pose=ent('point', kit.seq(u, 'point', 2.0, 'shrug')), emo=ent('smug', 'smirk'))


@line(7)
def l7(G):
    u = G.u
    tr_, tw = at(G, 7, 'rainbow'), at(G, 7, 'walking')
    tb = tr_ + 0.4
    cam(G, 1.0, 1.08)
    if u < tb:
        G.image('pony_gray')
        actor(G, 'pinkie', 780, 610, 380, u, face=-1, gray=1.0, anim='sad', emo='wow', look=(0.3, -0.8))
        k = ramp(u, tr_ - 0.05, 0.45)
        if k > 0:
            x = lerp(-250, 1550, k); y = 250 - math.sin(k * math.pi) * 60
            for i, c in enumerate(RAINBOW): G.line([(x - 700, y + i * 10 - 25 + 40), (x - 60, y + i * 10 - 25)], c, 11)
            actor(G, 'rainbow', x, y + 130, 250, u, anim='still', shadow=False, pose='leap', show={'wing': 'open'})
    else:
        G.image('pony_day')
        for i, c in enumerate(RAINBOW): shockwave(G, G.t0 + tb + i * 0.035, 640, 250, c, r1=1200, dur=0.9, w=34)
        actor(G, 'pinkie', 640, 610, 400, u, face=-1, anim='bounce', enter='pop', t0=tb, emo='joy')
        orbit(G, ['🧁', '🍰', '🍩', '🍭', '🍬', '🍪', '🥧', '🎂'], 640, 400, 420, 170, 88, 0.3, u, tw)
        big(G, 'WALKING BUFFET', 640, 120, 96, u, tw, grad=('#fff06a', '#ff9f1c'), rot=-3)
        flash_at(G, tb, 0.85, 0.25)


@line(8)
def l8(G):
    u = G.u
    tc, ta = at(G, 8, 'cannon'), at(G, 8, 'adorable')
    cam(G, 1.0, 1.08)
    bgP(G, 1)
    actor(G, 'mabel', 220, 630, 340, u, anim='idle', pose=ent('hug' if u > ta else 'hips', kit.seq(u, 'hips', ta, 'hug')), emo=ent('joy' if u > ta else 'smug', 'laugh' if u > ta else 'smirk'))
    actor(G, 'pinkie', 1040, 620, 380, u, face=-1, anim='bounce', amp=0.6, emo=ent('happy', 'proud' if u < ta else 'confused'), pose=ent(None, kit.seq(u, 'proud', ta, 'shrug')))
    cannon(G, 720, 620, 250, face=-1, fire=tc + 0.2, n=36)
    label(G, 'PARTY CANNON', 760, 250, 40, u, tc, bg=PNK['c'])
    if u > ta:
        big(G, 'aww, ADORABLE', 330, 180, 76, u, ta, fill='#ffd1ec', stroke=PNK['dark'], rot=-6, font='bangers')
        hearts_float(G, 330, 320, cam_=False)


@line(9)
def l9(G):
    u = G.u
    t1, t2 = at(G, 9, 'grappling', 0), at(G, 9, 'grappling', 1)
    if u < t2 - 0.05:
        cam(G, 1.0, 1.1)
        bgM(G, 0)
        am = actor(G, 'mabel', 300, 620, 440, u, anim='idle', pose='point', emo=ent('shout', 'yell'))
        gx, gy = am.pt('handR'); gx -= 40
        k = ramp(u, t1, 0.22)
        if k > 0:
            hx = lerp(gx + 110, 1190, ease_out(k)); hy = lerp(gy - 14, 150, ease_out(k))
            rope(G, gx + 100, gy - 14, hx, hy)
            G.spr(sprite('hook'), hx, hy, h=130, rot=62, anchor=(0.5, 0.5))
        G.spr(sprite('grapple_gun'), gx + 34, gy + 6, h=120, rot=-12, anchor=(0.5, 0.5))
        big(G, 'GRAPPLING HOOK!', 790, 420, 104, u, t1 + 0.1, fill=MAB['b'], rot=-5, shake=12)
        impact(G, t1 + 0.22)
    else:
        cam(G, 1.0, 1.05)
        bgM(G, 5)
        speedlines(G, alpha=0.28)
        v = u - t2
        ang = -62 * math.cos(v * 2.7)
        ax, ay, Lr = 640, -220, 700
        a = math.radians(ang); mx = ax + Lr * math.sin(a); my = ay + Lr * math.cos(a)
        rope(G, ax, ay, mx, my - 150)
        G.spr(sprite('hook'), ax, 20, h=120, rot=180, anchor=(0.5, 0.5))
        actor(G, 'mabel', mx, my + 150, 370, u, rot=-ang * 0.55, anim='still', shadow=False, pose=ent('up1', dict(aF=(-78, -88), aB=(-100, -84), hF='fist', hB='fist', lN=(64, 128), lF=(112, 150), air=1)), emo=ent('joy', 'laugh'), bones={'legL': (20,), 'legR': (-14,), 'shinL': (30,)})
        big(G, 'MORE FUN!', 640, 560, 100, u, at(G, 9, 'more'), fill=MAB['c'], rot=-4)
        bubble(G, 'WHEEE!', 1030, 150, 46, u, 0.12, tail='bl')


@line(10)
def l10(G):
    u = G.u
    tt, td = at(G, 10, 'twitching'), at(G, 10, 'danger')
    cam(G, 1.0, 1.08)
    bgP(G, 0)
    px = 520 + (math.sin(G.t * 42) * 4 if u > tt else 0)
    ap = actor(G, 'pinkie', px, 610, 400, u, face=1, anim='idle', pose=ent(None, kit.seq(u, 'stand', tt + 0.5, 'nervous')), emo=ent('uneasy', 'nervous') if u > tt else 'smile', bones={'tail': (math.sin(G.t * 40) * 14 if u > tt else 0,)}, look=(-0.6, 0.2) if u > tt else None)
    tx, ty = ap.pt('tail')
    if u > tt:
        for k in range(3):
            rr = 130 + k * 26 + math.sin(G.t * 30) * 6
            G.ellipse(tx, ty, rr, rr * 0.8, PNK['c'], cam=True, w=8, a0=120, a1=240)
        label(G, 'TWITCHY TAIL!', 250, 200, 44, u, tt, bg=PNK['c'])
        arrow(G, 250, 245, tx - 20, ty - 80, PNK['c'], u=u, t0=tt + 0.1, cam_=True)
    if u > td - 0.3:
        land = td + 0.5
        if u < land and int(G.t * 8) % 2 == 0: G.em('⚠️', 930, 150, 130)
        k = ease_in(ramp(u, td, 0.5))
        by = lerp(-260, 600, k)
        G.spr(sprite('boulder'), 930, by, h=250, rot=k * 40, anchor=(0.5, 1.0))
        shockwave(G, G.t0 + land, 930, 600, '#ffffff', r1=380)
        impact(G, land, 18)
        big(G, 'DANGER!', 930, 300, 80, u, land, fill='#ff2d55', rot=6, shake=10)


@line(11)
def l11(G):
    u = G.u
    tw, tt = at(G, 11, 'weirdness'), at(G, 11, 'twitching')
    cam(G, 1.0, 1.1, shake=2)
    G.image('gf_night')
    fireflies(G, 14, 9, '#9ff6ff')
    G.glow(1080, 250, 240, '#ffe14d', 0.5 * pop(u, tw - 0.15))
    actor(G, 'bill', 1080, 360, 260, u, enter=ent('pop'), t0=tw - 0.15, anim='float', shadow=False, emo=ent(None, 'smug'), pose=ent(None, kit.seq(u, 'open', tw + 0.5, 'point')))
    actor(G, 'gnome', 180, 620, 240, u, enter='bottom', t0=tw - 0.3, anim='bounce', amp=0.6)
    for k, (ch, x, y, s) in enumerate((('👻', 330, 210, 120), ('👽', 880, 150, 100), ('🦖', 1010, 600, 190), ('🧟', 400, 560, 150), ('🦇', 620, 110, 90), ('🛸', 180, 150, 110))):
        G.em(ch, x + math.sin(G.t * 2 + k) * 14, y + math.cos(G.t * 2.6 + k) * 10, s * pop(u, tw + k * 0.09), rot=math.sin(G.t * 3 + k) * 10, outline=True)
    actor(G, 'mabel', 640, 630, 420, u, anim='tremble' if u > tt else 'rap', amp=1.6, emo=ent('uneasy', 'dizzy') if u > tt else None, pose='ow' if u > tt else None)
    big(G, 'SO MUCH WEIRDNESS', 640, 330, 84, u, tw + 0.25, fill='#b4ff4a', rot=-4, shake=6, out=tt + 0.2)


@line(12)
def l12(G):
    u = G.u
    tt, tm, tc = at(G, 12, 'toothless'), at(G, 12, "mine's"), at(G, 12, 'cutest')

    def left(G):
        cam(G, 1.0, 1.08, cx=600)
        G.rays(*PRAY[2], rot=G.t * 0.02, cx=320, cy=380, dark=175)
        actor(G, 'gummy', 330, 600, 330, u, face=1, anim='idle', enter=ent('pop'))
        label(G, 'TEETH: 0', 330, 150, 52, u, tt, bg='#ffffff')
        G.em('🦷', 540, 300, 100 * pop(u, tt + 0.1), cam=True)
        cross(G, 540, 300, 56, u=u, t0=tt + 0.25)

    def right(G):
        cam(G, 1.0, 1.08, cx=680)
        if u < tm:
            G.fill('#1a0b2e'); G.txt('?', 980, 330, 260, font='lucky', fill='#3b2a6c', stroke=None, sw=0)
        else:
            G.rays(*MRAY[1], rot=-G.t * 0.03, cx=960, cy=380)
            actor(G, 'waddles', 970, 610, 360, u, face=-1, enter=ent('pop'), t0=tm, anim='bounce', amp=0.7, emo=ent(None, 'joy'), pose=ent(None, kit.seq(u, 'stand', tm + 0.6, 'cheer')))
            hearts_float(G, 970, 330)
            label(G, 'CUTEST HAM IN TOWN', 970, 130, 44, u, tc, bg=MAB['c'], rot=3)
            G.em('🎀', 1130, 250, 90 * pop(u, tc + 0.15), rot=14, cam=True)
    split(G, left, right, 700, 580)
    flash_at(G, tm, 0.5, 0.12)


@line(13, end=cut_time(14))
def l13(G):
    u = G.u
    to, tf = at(G, 13, 'official'), at(G, 13, 'frown')
    cam(G, 1.0, 1.3, cx=640, cy=330, shake=3 if u > tf else 0)
    G.rays('#b3001b', '#7a0012', n=16, rot=G.t * 0.06, dark=120)
    if u > to: speedlines(G, 640, 300, alpha=0.3, color='#ffb3b3')
    x, y, h = 640, 660, 430
    aw = actor(G, 'waddles', x, y, h, u, face=1, anim='still', enter='zoom', edur=0.22, emo='angry' if u > to else None)
    if u > to:
        ax, ay = aw.pt('head_top')
        G.em('💢', ax - 90, ay + 10, 100 * pop(u, to + 0.2), rot=math.sin(G.t * 8) * 8)
    stamp(G, 'OFFICIAL BATTLE FROWN', 930, 150, 50, u, tf)
    impact(G, tf, 16)
    if u > 3.2:
        actor(G, 'pinkie', 1130, 800, 400, u, face=-1, enter='right', t0=3.2, anim='idle', cam=False, emo='uneasy')
        bubble(G, 'IS... IS HE OKAY?', 930, 420, 40, u, 3.5, tail='br')


@line(14, end=62.1, tail='l')
def l14(G):
    u = G.u
    cam(G, 1.05, 1.14)
    G.rays('#7b5cd6', '#6a4bc4', n=12, rot=G.t * 0.02)
    actor(G, 'mabel', 400, 640, 440, u, anim='bounce', amp=0.5, pose=ent('hug', kit.seq(u, 'plead', 1.3, 'hug')), emo=ent('joy', 'love'))
    x, y, h = 840, 640, 260
    actor(G, 'waddles', x, y, h, u, face=-1, anim='idle', emo='angry')
    hearts_float(G, 840, 360)
    label(G, "HE'S TRYING HIS BEST", 840, 190, 44, u, at(G, 14, "He's"), bg='#ffffff')
    sparkles(G, 12, 3, area=(650, 250, 1040, 620), cam=True)


@line(15, start=62.1)
def l15(G):
    u = G.u
    tp, ts = at(G, 15, 'party'), at(G, 15, 'show')
    cam(G, 1.0, 1.08)
    bgP(G, 3)
    face = 1 if int(G.beatf) % 2 == 0 else -1
    actor(G, 'pinkie', 640, 620, 380, u, face=face, anim='tremble', emo='uneasy')
    G.em('🎉', 220, 340, 200 * pop(u, tp), rot=math.sin(G.t * 4) * 8, cam=True, outline=True)
    label(G, 'THIS PARTY?', 220, 180, 40, u, tp, bg=PNK['c'])
    G.em('🎪', 1060, 340, 200 * pop(u, ts), rot=math.sin(G.t * 4 + 1) * 8, cam=True, outline=True)
    label(G, 'THAT SHOW?', 1060, 180, 40, u, ts, bg=PNK['b'], rot=3)
    G.em('💦', 770, 250, 70, cam=True); G.em('❓', 640, 150, 90 + math.sin(G.t * 9) * 8, cam=True)
    if u < at(G, 15, 'Couldn') + 0.1: big(G, 'C-C-C-C-', 640, 330, 110, u, 0.0, fill='#ffffff', stroke=PNK['dark'], rot=-3, shake=8)


@line(16)
def l16(G):
    u = G.u
    tj, tn = at(G, 16, 'jumped'), at(G, 16, 'numbers')
    cam(G, 1.0, 1.1, cy=400)
    G.image('cave_pool')
    sparkles(G, 16, 6, area=(300, 500, 980, 640), size=12, cam=True)
    label(G, 'THE MIRROR POOL', 250, 110, 38, u, 0.2, bg='#6ff3ff')
    k = ramp(u, tj - 0.1, 0.55)
    land = tj + 0.45
    if k < 1:
        x = lerp(120, 640, k); y = lerp(420, 640, k) - math.sin(k * math.pi) * 300
        actor(G, 'pinkie', x, y, 280, u, face=1, rot=k * 260, anim='still', shadow=False, pose='leap', emo='joy')
    else:
        emoji_burst(G, ['💦', '💧'], G.t0 + land, 640, 560, n=14, speed=700, size=60, cam=True)
        shockwave(G, G.t0 + land, 640, 570, '#e9ffff', r1=420)
        spots = [(640, 600, 300), (430, 610, 260), (850, 610, 260), (270, 600, 220), (1010, 600, 220), (540, 520, 200), (740, 520, 200), (140, 560, 180), (1140, 560, 180)]
        n = 0
        for i, (x, y, h) in enumerate(spots):
            t_in = land + 0.15 + i * 0.2
            if u > t_in:
                n += 1
                actor(G, 'pinkie', x, y, h, u, face=1 if i % 2 else -1, enter='bottom', t0=t_in, edur=0.25, anim='bounce', ph=i * 0.3, amp=0.6, emo='happy')
        if n: big(G, f'x{n}', 1080, 150, 120, u, land + 0.15, fill=PNK['c'], stroke=PNK['dark'], rot=6)


@line(17)
def l17(G):
    u = G.u
    cam(G, 1.0, 1.12, shake=4)
    bgP(G, 0)
    for row, (y, h, sp) in enumerate(((430, 170, 260), (530, 240, 340), (650, 330, 430))):
        n = 9 - row * 2
        d = 1 if row % 2 == 0 else -1
        for i in range(n):
            x = ((i / n) * (W + 500) + u * sp * d) % (W + 500) - 250
            if kit.CUTOUT:
                # a chain of paper dolls: folded up in the middle, pulled open, then every copy twirls on its stick
                x = 640 + (x - 640) * ease_out(clamp(u / 0.8))
                tw = math.cos(clamp((u - 0.9 - i * 0.11 - row * 0.3) % 2.6 / 0.5) * math.pi * 2) if u > 0.9 else 1.0
                actor(G, 'pinkie', x, y, h, u, face=d, anim='bounce', ph=i * 0.37 + row * 0.2, shadow=False, amp=0.8, sx=tw if abs(tw) > 0.06 else 0.06,
                      emo='joy' if i % 2 else 'happy', talk=False)
                continue
            actor(G, 'pinkie', x, y, h, u, face=d, anim='bounce', ph=i * 0.37 + row * 0.2, shadow=False, amp=0.8, outline=(row == 2), emo='joy' if i % 2 else 'happy', talk=False)
    confetti_rain(G, 60, 5, t0=G.t0 - 3)
    for k, (x, y) in enumerate(((240, 150), (1040, 130), (700, 90))):
        bubble(G, 'FUN!', x, y, 44, u, 0.2 + k * 0.25, tail='bl' if k % 2 else 'br')
    big(G, 'CHAOS!', 640, 300, 170, u, at(G, 17, 'chaos'), fill=PNK['c'], stroke=PNK['dark'], rot=-6, shake=16)


@line(18)
def l18(G):
    u = G.u
    tw = at(G, 18, 'wall')
    cam(G, 1.0, 1.1)
    G.image('room_wall')
    plate(G, 'WET PAINT', 800, 140, 44, rot=3, bg='#ffe14d', fg=INK, font='anton', radius=0.1, cam=True)
    tape(G, 'THE TEST: WATCH PAINT DRY', 56, PNK['c'], u=u, t0=0.1, size=30, x=330)
    xs = [230, 420, 610, 800, 990]
    for k, x in enumerate(xs):
        t_out = tw + 0.25 + (k if k < 2 else k - 1) * 0.4
        if k != 2 and u > t_out:
            poof(G, x, 500, t_out)
        else:
            actor(G, 'pinkie', x, 650, 250, u, face=1, anim='still' if k == 2 else 'tremble', amp=0.5, pose=ent(None, 'sit'), emo='smile' if k == 2 else ent('uneasy', ('bored', 'sleepy', 'uneasy', 'dizzy')[k % 4]), talk=(None if k == 2 else False), look=(0.6, -0.4))
    G.em('👀', 610, 250, 70 * pop(u, tw), cam=True)
    label(G, 'COMPETITION: 1 WALL', 950, 300, 40, u, at(G, 18, 'competition'), bg='#ffffff', rot=4)


@line(19)
def l19(G):
    u = G.u
    tc, te = at(G, 19, 'confidence'), at(G, 19, 'exploded')
    cam(G, 1.0, 1.08, shake=6 if te < u < te + 0.4 else 0)
    bgP(G, 0)
    cheese(G, 360, 600, 290, u, 0.05, mood='smug', face=1)
    label(G, 'CHEESE SANDWICH', 360, 190, 44, u, at(G, 19, 'Cheese') + 0.1, bg='#ff9f1c', fg='#ffffff', tstroke=INK, tsw=0.08)
    label(G, 'the OTHER party pony', 360, 250, 28, u, at(G, 19, 'came'), bg='#ffffff', font='marker')
    actor(G, 'pinkie', 940, 610, 380, u, face=-1, anim='tremble' if u > tc else 'idle', emo=('sad' if u > te else 'uneasy') if u > tc else 'smile', pose='sad' if u > te else None)
    if tc < u < te:
        s = lerp(70, 300, ramp(u, tc, te - tc))
        G.em('🎈', 940, 210, s, cam=True, rot=math.sin(G.t * 30) * 3)
        G.txt('CONFIDENCE', 940, 215, s * 0.13, font='anton', fill='#ffffff', stroke=INK, sw=0.14, cam=True)
    if u > te:
        a = u - te
        if a < 0.5: G.em('💥', 940, 210, 360 * (0.6 + a), alpha=1 - a / 0.5, cam=True)
        confetti_burst(G, G.t0 + te, 940, 210, n=90, a0=-180, a1=180, speed=900, cam=True)
        big(G, 'POP!', 940, 210, 120, u, te, fill='#ffffff', stroke2='#ff2d55', rot=8, shake=10, out=te + 0.9)


@line(20)
def l20(G):
    u = G.u
    to = at(G, 20, 'overloaded')
    k = ramp(u, 0.25, to - 0.25)
    cam(G, 1.0, 1.1, shake=6 if u > to else 0)
    bgP(G, 2)
    if u > to and int(G.t * 6) % 2 == 0: G.flash(0.18, '#ff2d55')
    actor(G, 'pinkie', 380, 630, 380 * (1 + 0.3 * k), u, face=1, anim='tremble' if u > to else 'bounce', amp=0.7, emo=ent('shout' if u > to else 'angry', 'furious' if u > to else 'annoyed'))
    meter(G, 700, 300, 470, 64, k, 'EGO-METER')
    label(G, 'PARTY PLANNERS IN TOWN: 2', 930, 150, 34, u, at(G, 20, 'competing'), bg='#ffffff', rot=3)
    cheese(G, 1120, 640, 150, u, at(G, 20, 'party'), mood='happy', face=-1, cam_=False)
    if u > to:
        stamp(G, 'OVERLOAD!', 930, 450, 74, u, to)
        if int(G.t * 5) % 2 == 0: G.em('⚠️', 700, 450, 100)
        impact(G, to, 14)


@line(21)
def l21(G):
    u = G.u
    tl = at(G, 21, 'leave')
    cam(G, 1.0, 1.08)
    bgP(G, 0)
    actor(G, 'cranky', 640, 620, 400, u, face=1, anim=ent('idle', 'idle' if u < tl else 'shake'), emo=ent('angry', 'annoyed' if u < tl else 'furious'), pose=ent(None, kit.seq(u, 'sit', tl, 'shout')), talk=(u > tl and u < tl + 1.2))
    bubble(G, 'LEAVE ME\nALONE!', 930, 170, 42, u, tl, tail='bl', shout=True)
    per = A.period * 2
    k = int(u / per) % 4; ls = u - int(u / per) * per
    spots = [(230, 620, 1, 0), (1090, 630, -1, 0), (330, 80, 1, 180), (1000, 420, -1, 0)]
    x, y, f, rot = spots[k]
    actor(G, 'pinkie', x, y, 290, ls, face=f, enter='pop', edur=0.16, anim='bounce', rot=rot, shadow=(rot == 0), amp=0.6, emo='joy' if k % 2 else 'happy', pose='wave')
    words = ['HI!', 'PARTY?', 'HIIII!', 'FRIENDS?']
    bx = x + (150 if f > 0 else -150); by = (y - 300) if rot == 0 else (y + 300)
    bubble(G, words[k], clamp(bx, 120, W - 120), clamp(by, 70, 520), 36, ls, 0.08, tail=None, cam=False)


@line(22)
def l22(G):
    u = G.u
    tn, te = at(G, 22, 'no'), at(G, 22, 'eaten')
    cam(G, 1.0, 1.1)
    G.image('bakery')
    s = text('NO', 330, font='lucky', fill='#ff8fd0', stroke='#ffffff', sw=0.06, stroke2=INK, sw2=0.04)
    nb = 0 if u < te else min(9, 1 + int((u - te) / 0.16))
    if nb > 0: s = s.var(*v_bites(nb))
    G.spr(s, 500, 310, s_=pop(u, tn - 0.1), rot=-4, cam=True)
    if u > tn:
        r = rng(4)
        for i in range(26):
            if nb > 0 and i % 9 < nb: continue
            x = 500 + r.uniform(-300, 300); y = 310 + r.uniform(-110, 110)
            G.line([(x - 9, y - 3), (x + 9, y + 3)], CONF[i % 7], 7, cam=True)
    label(G, '100% FROSTING', 300, 110, 36, u, at(G, 22, 'frosting'), bg='#ffffff')
    px = 1010 if u < te else lerp(1010, 880, ramp(u, te, 0.6))
    actor(G, 'pinkie', px, 640, 400, u, face=-1, anim='bounce' if u > te else 'idle', amp=1.2, emo='joy' if u > te else 'smile')
    if u > te:
        for k in range(min(nb, 5)):
            a = u - te - k * 0.32
            if 0 <= a < 0.3: G.txt('CHOMP!', 760 - k * 30, 180 + (k % 2) * 60, 70, rot=-10 + k * 8, alpha=1 - a / 0.3, s_=1 + a, font='lucky', fill='#ffffff', stroke=PNK['dark'], sw=0.13)
        emoji_burst(G, ['🧁', '🍰'], G.t0 + te, 700, 320, n=8, speed=500, size=44, cam=True)


@line(23)
def l23(G):
    u = G.u
    tn, tg = at(G, 23, 'necklace'), at(G, 23, 'giggles')
    cam(G, 1.0, 1.1)
    bgP(G, 4)
    actor(G, 'pinkie', 400, 620, 400, u, face=1, anim='bounce', amp=0.5, emo='joy' if u > tg else 'happy', look=(0.7, -0.6))
    k = ease_out(ramp(u, tn - 0.25, 0.5))
    nx, ny = 900, lerp(-220, 290, k)
    G.glow(nx, ny + 40, 300, '#8fe9ff', 0.75 * k)
    G.spr(sprite('necklace'), nx, ny, h=300, anchor=(0.5, 0.5), rot=math.sin(G.t * 2) * 5)
    sparkles(G, 14, 8, area=(720, 120, 1080, 480), size=18, rate=2, k=k)
    label(G, 'ELEMENT OF LAUGHTER', 900, 520, 36, u, tn + 0.25, bg='#ffffff')
    haha(G, 6, seed=4, area=(120, 70, 640, 260), u=u, t0=tg, size=64, fill=PNK['c'])


@line(24)
def l24(G):
    u = G.u
    tm, tb = at(G, 24, 'monsters'), at(G, 24, 'brother')
    cam(G, 1.12, 1.0)
    G.image('gf_night'); G.dim(0.3, '#020512')
    actor(G, 'gnome', 640, 700, 760, u, sil='#040a1c', outline=False, shadow=False, enter='bottom', t0=tm - 0.2, edur=0.5, anim='idle')
    if u > tm: eyes_dark(G, 640, 250 + math.sin(G.t) * 4, 34, u, tm + 0.25)
    for k, (x, y, s) in enumerate(((190, 300, 22), (1080, 260, 26), (330, 470, 16), (960, 460, 18))):
        eyes_dark(G, x, y, s, u, tm + 0.1 + k * 0.1)
    G.glow(640, 470, 430, '#fff3c0', 0.35)
    actor(G, 'mabel', 520, 640, 400, u, face=-1, anim='rap', amp=0.6, emo=ent('angry', 'determined'))
    actor(G, 'dipper', 780, 640, 390, u, face=ent(1, kit.turn(u, tb + 0.7, -1, 1)), enter=ent('right', 'run'), t0=tb - 0.35, anim='idle', pose=ent('hips', 'art'), emo=ent(None, 'determined'))
    label(G, 'MYSTERY TWINS', 640, 120, 50, u, tb + 0.1, bg=MAB['b'])


@line(25)
def l25(G):
    u = G.u
    tj, ti = at(G, 25, 'jewelry'), at(G, 25, 'imagination')
    cam(G, 1.0, 1.08)
    if u < ti - 0.1:
        bgM(G, 1)
        actor(G, 'mabel', 360, 630, 440, u, anim='rap')
        G.spr(sprite('necklace'), 900, 320, h=300, anchor=(0.5, 0.5), rot=-8)
        cross(G, 900, 320, 150, 22, u=u, t0=tj)
        label(G, 'MAGIC JEWELRY: NOPE', 900, 530, 38, u, tj + 0.15, bg='#ffffff', rot=3)
    else:
        v = u - ti
        bgM(G, 3)
        actor(G, 'mabel', 640, 650, 430, u, anim='bounce', amp=0.6, pose='cheer', emo='joy')
        rainbow_arc(G, 640, 560, 520, 20, k=ramp(v, 0.0, 0.45), cam_=False)
        arc_text(G, 'IMAGINATION', 640, 560, 580, 200, 340, 76, RAINBOW, u, ti + 0.1, 0.045)
        sparkles(G, 26, 4, size=18, rate=2.2, area=(60, 40, W - 60, 460))
        flash_at(G, ti - 0.1, 0.5, 0.15)


@line(26, end=cut_time(27))
def l26(G):
    u = G.u
    tt, tg, td = at(G, 26, 'thumbs'), at(G, 26, 'glitter'), at(G, 26, 'domination')
    cam(G, 1.0, 1.15, shake=5 if td < u < td + 0.6 else 0)
    bgM(G, 1)
    actor(G, 'mabel', 640, 650, 480, u, anim='rap', amp=1.2, pose='cheer' if u > td else None, emo='shout' if u > td else None)
    k = ease_back(ramp(u, tt - 0.1, 0.3))
    for sgn in (-1, 1):
        G.em('👍', 640 + sgn * 420, lerp(950, 420, k) + math.sin(G.beatf * math.pi) * 10, 270, flip=(sgn < 0), rot=sgn * -8, outline=True)
    glitter_burst(G, G.t0 + tg, 640, 400, n=280, a0=-180, a1=180, speed=1300, life=4.5, size=11)
    glitter_rain(G, 90, 7, t0=G.t0 + tg, size=8)
    big(G, 'GLITTER-GLAM', 640, 110, 100, u, tg, grad=('#ff7ad9', '#ffe14d'), rot=-3)
    big(G, 'DOMINATION!', 640, 225, 120, u, td, fill='#ffffff', stroke2=MAB['a'], rot=-3, shake=14)
    impact(G, td, 16)


# ------------------------------------------------------------------ spoken: the sticker
@line(27, tail='l')
def l27(G):
    u = G.u
    ts = at(G, 27, 'sticker'); tp = at(G, 27, 'participating')
    cam(G, 1.0, 1.1, cx=660, cx1=760, cy1=340)
    bgM(G, 0)
    am = actor(G, 'mabel', 340, 610, 440, u, face=1, anim='idle', amp=0.5, pose='point', emo='joy')
    px, py, ph = 900, 610, 400
    ap = actor(G, 'pinkie', px, py, ph, u, face=-1, anim='idle', emo='wow' if u > ts + 0.35 else 'smile', look=(0.2, 0.7) if u > ts + 0.35 else None)
    hx, hy = am.pt('handR')
    cx_, cy_ = ap.pt('chest')
    k = ease_io(ramp(u, ts, 0.35))
    if u > ts - 0.4:
        x = lerp(hx, cx_, k); y = lerp(hy, cy_, k) - math.sin(k * math.pi) * 120
        sticker(G, x, y, 44, rot=k * 360, s_=pop(u, ts - 0.4))
    if u > ts + 0.35:
        shockwave(G, G.t0 + ts + 0.35, cx_, cy_, MAB['c'], r1=200, dur=0.4, w=14)
        sparkles(G, 8, 3, area=(cx_ - 90, cy_ - 90, cx_ + 90, cy_ + 90), size=16, rate=2.5, cam=True)
    label(G, 'PARTICIPANT!', 940, 150, 46, u, tp, bg=MAB['c'], rot=4)
    G.em('🏅', 1120, 150, 80 * pop(u, tp + 0.15), cam=False)


@line(28, tail='l')
def l28(G):
    u = G.u
    cam(G, 1.25, 1.4, cx=820, cy=360)
    bgM(G, 0)
    px, py, ph = 900, 640, 440
    ap = actor(G, 'pinkie', px, py, ph, u, face=-1, anim='idle', emo='wow', look=(0.2, 0.8))
    cx_, cy_ = ap.pt('chest')
    sticker(G, cx_, cy_, 50, rot=-10)
    ts = at(G, 28, 'smells')
    for k in range(4):
        ph_ = (G.t * 0.5 + k / 4) % 1.0
        pts = [(cx_ - 60 + k * 40 + math.sin((ph_ * 4 + j * 0.5)) * 12, cy_ - 60 - ph_ * 160 - j * 14) for j in range(6)]
        if u > ts: G.line(pts, '#ff8fb8', 6, alpha=math.sin(math.pi * ph_) * 0.9)
    if u > at(G, 28, 'strawberries'): emoji_rain(G, ['🍓'], n=10, seed=3, speed=120, size=54, t0=G.t0 + at(G, 28, 'strawberries'), up=True, cam=False)
    actor(G, 'mabel', 540, 660, 300, u, face=1, anim='bounce', amp=0.4, pose='open', emo='joy')
    label(G, 'SCRATCH & SNIFF', 620, 200, 36, u, ts, bg='#ffffff')


@line(29, end=112.78, tail='l')
def l29(G):
    u = G.u
    cam(G, 1.0, 1.1)
    bgM(G, 4)
    actor(G, 'mabel', 640, 1180, 1100, u, face=1, anim='idle', shadow=False, pose=ent('hug', 'fingerguns'), emo=ent('joy', 'wink'))
    G.em('✨', 930, 200, 150 * pop(u, at(G, 29, 'welcome')), rot=math.sin(G.t * 6) * 10)
    sparkles(G, 14, 6, size=20, rate=2)


@shot(112.78, cut_time(30), cap='none', tr='pink')
def r2_laugh(G):
    u = G.u
    cam(G, 1.1, 1.0)
    bgP(G, 1)
    actor(G, 'pinkie', 640, 660, 480, u, face=-1, anim='bounce', amp=1.0, enter='pop', emo=ent('joy', 'laugh'))
    haha(G, 5, seed=9, area=(120, 100, 1160, 300), u=u, t0=0.02, step=0.1, fill=PNK['c'], size=80)
