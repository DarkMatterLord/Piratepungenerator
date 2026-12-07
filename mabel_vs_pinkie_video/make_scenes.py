"""Generate background scenes and props as SVG, rasterized to PNG with resvg (see assets/raster.js)."""
import os, math, random, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SC = os.path.join(ROOT, 'scenes'); PR = os.path.join(ROOT, 'props')
os.makedirs(SC, exist_ok=True); os.makedirs(PR, exist_ok=True)
VW, VH = 1600, 900
INK = '#1a0b2e'


def svg(body, w=VW, h=VH, pw=2000, defs=''):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{pw}" height="{int(pw * h / w)}">'
            f'<defs>{defs}</defs>{body}</svg>')


def _stops(stops):
    out = ''
    for st in stops:
        op = f' stop-opacity="{st[2]}"' if len(st) > 2 else ''
        out += f'<stop offset="{st[0]}" stop-color="{st[1]}"{op}/>'
    return out


def lg(id_, stops, x1=0, y1=0, x2=0, y2=1):
    return f'<linearGradient id="{id_}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{_stops(stops)}</linearGradient>'


def rg(id_, stops, cx=0.5, cy=0.5, r=0.5):
    return f'<radialGradient id="{id_}" cx="{cx}" cy="{cy}" r="{r}">{_stops(stops)}</radialGradient>'


def blur(id_, sd): return f'<filter id="{id_}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{sd}"/></filter>'
def rect(x, y, w, h, fill, extra=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" {extra}/>'
def circ(x, y, r, fill, extra=''): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}" {extra}/>'
def ell(x, y, rx, ry, fill, extra=''): return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" {extra}/>'
def poly(pts, fill, extra=''): return '<polygon points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts) + f'" fill="{fill}" {extra}/>'
def path(d, fill='none', extra=''): return f'<path d="{d}" fill="{fill}" {extra}/>'


def pine(x, y, h, col, w=None):
    w = w or h * 0.42
    out = rect(x - h * 0.03, y - h * 0.12, h * 0.06, h * 0.14, col)
    for i in range(4):
        k = i / 4
        yy = y - h * 0.1 - k * h * 0.72; ww = w * (1 - k * 0.72)
        out += poly([(x - ww / 2, yy), (x + ww / 2, yy), (x, yy - h * 0.36)], col)
    return out


def pines(y, n, hmin, hmax, col, seed, x0=-60, x1=VW + 60, jy=14):
    r = random.Random(seed); out = ''
    xs = [x0 + (x1 - x0) * (i + r.uniform(-0.35, 0.35)) / n for i in range(n + 1)]
    for x in xs: out += pine(x, y + r.uniform(-jy, jy), r.uniform(hmin, hmax), col)
    return out


def hills(y, amp, col, seed, n=5, bottom=VH):
    r = random.Random(seed)
    pts = [(-100, bottom)]
    d = f'M -100 {bottom} L -100 {y}'
    x = -100; step = (VW + 200) / n
    for i in range(n):
        x2 = x + step; cy1 = y - r.uniform(0.3, 1.0) * amp; y2 = y + r.uniform(-0.25, 0.25) * amp
        d += f' Q {x + step / 2:.0f} {cy1:.0f} {x2:.0f} {y2:.0f}'
        x = x2
    d += f' L {VW + 100} {bottom} Z'
    return path(d, col)


def cloud(x, y, s, col='#ffffff', swirl='#cfe9ff', op=1.0):
    out = f'<g opacity="{op}">'
    for dx, dy, r in ((-70, 10, 48), (-20, -18, 62), (45, -6, 54), (95, 14, 40), (10, 22, 60)):
        out += circ(x + dx * s, y + dy * s, r * s, col)
    out += rect(x - 105 * s, y + 14 * s, 235 * s, 46 * s, col, f'rx="{23 * s}"')
    out += path(f'M {x - 30 * s:.0f} {y + 6 * s:.0f} a {22 * s:.0f} {22 * s:.0f} 0 1 1 {22 * s:.0f} {20 * s:.0f} a {11 * s:.0f} {11 * s:.0f} 0 1 1 {-9 * s:.0f} {-12 * s:.0f}',
                'none', f'stroke="{swirl}" stroke-width="{6 * s:.1f}" stroke-linecap="round"')
    return out + '</g>'


def stars(n, seed, y1=420, col='#ffffff'):
    r = random.Random(seed); out = ''
    for _ in range(n):
        out += circ(r.uniform(0, VW), r.uniform(0, y1), r.uniform(0.8, 2.6), col, f'opacity="{r.uniform(0.4, 1):.2f}"')
    return out


# ------------------------------------------------------------------ Gravity Falls
def shack(x, y, s=1.0, body='#1d1238', lit='#ffd27a'):
    o = f'<g transform="translate({x},{y}) scale({s})">'
    o += rect(-150, -150, 300, 150, body)
    o += poly([(-180, -150), (180, -150), (60, -260), (-60, -260)], body)
    o += poly([(-60, -260), (60, -260), (0, -330)], body)
    o += rect(-190, -300, 170, 46, body, 'transform="rotate(-8 -105 -277)"')
    o += f'<text x="-105" y="-262" font-family="Anton" font-size="27" fill="{lit}" text-anchor="middle" transform="rotate(-8 -105 -277)">MYSTERY SHACK</text>'
    for wx in (-110, -30, 60): o += rect(wx, -110, 46, 56, lit, 'rx="4"')
    o += rect(120, -90, 0, 0, lit)
    o += rect(100, -80, 40, 80, '#120a26')
    o += poly([(-200, -40), (-150, -60), (-150, -40)], body)
    o += rect(150, -200, 16, 60, body) + poly([(140, -200), (176, -200), (158, -236)], body)
    return o + '</g>'


def cliffs(col):
    return (poly([(250, 620), (300, 300), (520, 270), (640, 330), (700, 620)], col) +
            poly([(820, 620), (860, 350), (980, 250), (1230, 290), (1330, 620)], col))


def gf(name, sky, sun, far, mid, near, ground, extra='', star_n=90, shack_lit='#ffd27a', fog=None):
    defs = lg('sky', sky) + rg('sun', [(0, sun[0]), (0.35, sun[0]), (1, sun[0], 0)]) + blur('b8', 8) + blur('b30', 30)
    b = rect(0, 0, VW, VH, 'url(#sky)') + stars(star_n, 3)
    b += circ(sun[1], sun[2], sun[3] * 2.6, 'url(#sun)', 'opacity="0.55"') + circ(sun[1], sun[2], sun[3], sun[0])
    b += cliffs(far)
    b += hills(600, 60, far, 5)
    b += pines(640, 26, 120, 210, mid, 11)
    if fog: b += ell(800, 660, 1100, 70, fog, 'opacity="0.35" filter="url(#b30)"')
    b += shack(330, 720, 0.9, near, shack_lit)
    b += pines(760, 16, 220, 380, near, 12)
    b += hills(800, 30, ground, 9)
    b += extra
    return name, svg(b, defs=defs)


def weird_extra():
    r = random.Random(4)
    # X rift in the sky
    def jag(x0, y0, x1, y1, w, seed):
        rr = random.Random(seed); n = 9; top = []; bot = []
        for i in range(n + 1):
            k = i / n; x = x0 + (x1 - x0) * k; y = y0 + (y1 - y0) * k
            ww = w * math.sin(math.pi * k) ** 0.6 * rr.uniform(0.6, 1.2) + 2
            top.append((x + rr.uniform(-8, 8), y - ww)); bot.append((x + rr.uniform(-8, 8), y + ww))
        return top + bot[::-1]
    a = jag(480, 60, 1150, 420, 46, 1); c = jag(1150, 70, 500, 430, 40, 2)
    o = f'<g filter="url(#b30)" opacity="0.9">{poly(a, "#ff3df2")}{poly(c, "#ff3df2")}</g>'
    o += f'<g filter="url(#b8)">{poly(a, "#6ff7ff")}{poly(c, "#6ff7ff")}</g>'
    o += poly([(x, y * 0.6 + 96 + (x - 480) * 0.215 if False else y) for x, y in a], '#ffffff', 'opacity="0.0"')
    a2 = jag(520, 82, 1110, 400, 18, 1); c2 = jag(1110, 92, 540, 408, 16, 2)
    o += poly(a2, '#14062e') + poly(c2, '#14062e')
    for _ in range(40):
        k = r.random(); x = 520 + 590 * k + r.uniform(-12, 12); y = 82 + 318 * k + r.uniform(-10, 10)
        o += circ(x, y, r.uniform(1, 2.6), '#ffffff')
    # fearamid
    o += poly([(1220, 330), (1500, 330), (1360, 90)], '#0a0408')
    for i in range(1, 6):
        yy = 330 - i * 40; hw = 140 * (1 - i * 40 / 240)
        o += f'<line x1="{1360 - hw:.0f}" y1="{yy}" x2="{1360 + hw:.0f}" y2="{yy}" stroke="#3a0d12" stroke-width="3"/>'
    # floating rocks
    for _ in range(14):
        x, y, s = r.uniform(0, VW), r.uniform(80, 520), r.uniform(8, 30)
        o += poly([(x - s, y), (x - s * 0.3, y - s * 0.8), (x + s * 0.8, y - s * 0.4), (x + s, y + s * 0.3), (x, y + s * 0.9)], '#1a0608')
    # lava cracks
    for i in range(7):
        x = 100 + i * 230 + r.uniform(-40, 40)
        o += path(f'M {x:.0f} 900 l {r.uniform(-30, 30):.0f} -50 l {r.uniform(-40, 40):.0f} -40 l {r.uniform(-20, 20):.0f} -30', 'none',
                  'stroke="#ffb02e" stroke-width="7" stroke-linecap="round" filter="url(#b8)"')
    return o


def night_extra():
    r = random.Random(8); o = ''
    for _ in range(11):
        x, y = r.uniform(80, VW - 80), r.uniform(470, 640); s = r.uniform(4, 8)
        o += ell(x, y, s, s * 0.7, '#fff36b') + ell(x + s * 3.2, y, s, s * 0.7, '#fff36b')
        o += circ(x, y, s * 0.3, '#000') + circ(x + s * 3.2, y, s * 0.3, '#000')
    return o


# ------------------------------------------------------------------ Ponyville
def cottage(x, y, s, wall='#fff3d6', roof='#e8c36a', trim='#ff7ac8'):
    o = f'<g transform="translate({x},{y}) scale({s})">'
    o += rect(-70, -90, 140, 90, wall, f'rx="8" stroke="{trim}" stroke-width="5"')
    o += path('M -100 -84 Q -60 -190 0 -196 Q 60 -190 100 -84 Q 50 -100 0 -92 Q -50 -100 -100 -84 Z', roof)
    o += rect(-18, -52, 36, 52, trim, 'rx="18"')
    o += circ(-44, -52, 13, '#8fdcff', f'stroke="{trim}" stroke-width="4"') + circ(44, -52, 13, '#8fdcff', f'stroke="{trim}" stroke-width="4"')
    o += rect(30, -200, 20, 40, wall)
    return o + '</g>'


def bakery(x, y, s):
    o = f'<g transform="translate({x},{y}) scale({s})">'
    o += rect(-120, -150, 240, 150, '#f6c98a', 'rx="10"')
    o += path('M -150 -140 Q -90 -260 0 -270 Q 90 -260 150 -140 Z', '#a8683a')
    o += path('M -150 -140 q 25 34 50 0 q 25 34 50 0 q 25 34 50 0 q 25 34 50 0 q 25 34 50 0 q 25 34 50 0 L 150 -150 L -150 -150 Z', '#ff9ad5')
    o += rect(-40, -330, 80, 70, '#ffe9a8', 'rx="12"') + path('M -52 -322 q 52 -70 104 0 Z', '#ff7ac8') + circ(0, -366, 12, '#ff3b6b')
    o += rect(-26, -80, 52, 80, '#ff7ac8', 'rx="26"')
    for wx in (-84, 84): o += circ(wx, -84, 22, '#bfeaff', 'stroke="#ff7ac8" stroke-width="6"')
    for i in range(7): o += circ(-108 + i * 36, -156, 9, ['#ff3b6b', '#ffe14d', '#59d96b', '#3fb8ff'][i % 4])
    return o + '</g>'


def bunting(y, sag, cols, n=22):
    o = path(f'M -20 {y} Q {VW / 2} {y + sag * 2} {VW + 20} {y}', 'none', 'stroke="#ffffff" stroke-width="4" opacity="0.9"')
    for i in range(n):
        k = (i + 0.5) / n; x = k * (VW + 40) - 20
        yy = y + sag * 2 * 2 * k * (1 - k)
        o += poly([(x - 26, yy), (x + 26, yy), (x, yy + 58)], cols[i % len(cols)])
    return o


def pony(name, sky, sunc, h1, h2, h3, pathc, clouds=True, houses=True, bunt=True, extra='', cloudc=('#ffffff', '#cfe9ff')):
    defs = lg('sky', sky) + rg('sun', [(0, sunc[0]), (0.3, sunc[0]), (1, sunc[0], 0)]) + blur('b8', 8)
    b = rect(0, 0, VW, VH, 'url(#sky)')
    b += circ(sunc[1], sunc[2], 260, 'url(#sun)', 'opacity="0.7"') + circ(sunc[1], sunc[2], 78, sunc[0])
    if clouds:
        for x, y, s in ((180, 170, 1.1), (560, 100, 0.8), (1010, 210, 1.25), (1420, 120, 0.9), (780, 300, 0.6)):
            b += cloud(x, y, s, cloudc[0], cloudc[1])
    b += hills(560, 110, h1, 21, 4)
    if houses:
        b += cottage(260, 600, 0.75) + cottage(1340, 585, 0.7, trim='#9b6bff') + cottage(1080, 600, 0.55, trim='#3fb8ff')
        b += bakery(700, 640, 0.8)
    b += hills(660, 70, h2, 22, 5)
    b += path(f'M 700 900 Q 760 780 640 720 Q 560 690 720 650 L 760 650 Q 640 700 760 730 Q 920 790 900 900 Z', pathc)
    b += hills(790, 40, h3, 23, 6)
    if bunt: b += bunting(26, 34, ['#ff5fb0', '#fff06a', '#47c8ff', '#9b6bff', '#59d96b'])
    return name, svg(b + extra, defs=defs)


def rocks_extra():
    r = random.Random(5); o = ''
    o += rect(1180, 400, 150, 170, '#5e6269') + poly([(1160, 400), (1350, 400), (1255, 320)], '#4c5056')
    o += rect(1050, 360, 60, 210, '#666a71', 'rx="28"')
    for _ in range(26):
        x, y, s = r.uniform(0, VW), r.uniform(600, 880), r.uniform(18, 60)
        c = r.choice(['#6f737a', '#84888f', '#5a5e65'])
        o += poly([(x - s, y), (x - s * 0.6, y - s * 0.7), (x + s * 0.3, y - s * 0.9), (x + s, y - s * 0.2), (x + s * 0.8, y + s * 0.2), (x - s * 0.7, y + s * 0.25)], c)
        o += poly([(x - s * 0.6, y - s * 0.7), (x + s * 0.3, y - s * 0.9), (x, y - s * 0.3)], '#a3a7ad', 'opacity="0.5"')
    return o


def hearts_extra():
    o = ''
    for x, y, s in ((300, 180, 1.0), (1250, 140, 0.8), (820, 90, 0.6)):
        o += path(f'M {x} {y} c {-60 * s} {-70 * s} {-150 * s} {10 * s} 0 {110 * s} c {150 * s} {-100 * s} {60 * s} {-180 * s} 0 {-110 * s} Z', '#ffe3ef', 'opacity="0.85"')
    return o


# ------------------------------------------------------------------ spooky forest / cave
def everfree():
    r = random.Random(13)
    defs = lg('sky', [(0, '#04100d'), (0.6, '#0b2a22'), (1, '#06140f')]) + blur('b8', 8) + blur('b30', 30)
    b = rect(0, 0, VW, VH, 'url(#sky)')
    b += circ(1180, 190, 120, '#bfffe0', 'opacity="0.25" filter="url(#b30)"') + circ(1180, 190, 64, '#dcfff0', 'opacity="0.85"')
    for i in range(9):
        x = 60 + i * 190 + r.uniform(-40, 40); w = r.uniform(26, 44)
        b += path(f'M {x - w} 900 Q {x - w * 0.4} 500 {x - w * 1.6} 120 L {x + w * 0.2} 160 Q {x + w * 0.8} 520 {x + w} 900 Z', '#0a1f1a')
    b += ell(800, 760, 1100, 80, '#7dffd0', 'opacity="0.16" filter="url(#b30)"')
    for i, x in enumerate((150, 520, 1040, 1430)):
        w = 90 + (i % 2) * 20; h = 760
        b += path(f'M {x - w} 900 Q {x - w * 0.7} 600 {x - w * 1.1} 380 Q {x - w * 2.4} 300 {x - w * 2.8} 150 Q {x - w * 1.6} 250 {x - w * 0.8} 260 '
                  f'Q {x - w * 0.7} 150 {x - w * 0.2} 20 Q {x + w * 0.3} 150 {x + w * 0.6} 250 Q {x + w * 1.8} 200 {x + w * 2.9} 80 Q {x + w * 2.2} 300 {x + w * 1.1} 390 '
                  f'Q {x + w * 0.8} 620 {x + w * 1.1} 900 Z', '#030a08')
        ey = 470 + (i % 2) * 30
        b += poly([(x - 46, ey), (x - 12, ey + 16), (x - 44, ey + 30)], '#b4ff4a', 'filter="url(#b8)"') + poly([(x - 46, ey), (x - 12, ey + 16), (x - 44, ey + 30)], '#e9ffb0')
        b += poly([(x + 46, ey), (x + 12, ey + 16), (x + 44, ey + 30)], '#b4ff4a', 'filter="url(#b8)"') + poly([(x + 46, ey), (x + 12, ey + 16), (x + 44, ey + 30)], '#e9ffb0')
        m = [(x - 50, ey + 80)]
        for k in range(9): m.append((x - 50 + (k + 1) * 11, ey + 80 + (22 if k % 2 == 0 else 0)))
        m += [(x + 50, ey + 120), (x - 50, ey + 120)]
        b += poly(m, '#b4ff4a', 'opacity="0.9"')
    b += hills(840, 30, '#020605', 3)
    return 'everfree', svg(b, defs=defs)


def cave_pool():
    r = random.Random(17)
    defs = (lg('sky', [(0, '#041220'), (1, '#0c3350')]) + rg('pool', [(0, '#e9ffff'), (0.5, '#6ff3ff'), (1, '#178fc4')]) +
            lg('ray', [(0, '#9ff6ff', 0), (1, '#9ff6ff', 0.5)]) + blur('b8', 8) + blur('b30', 30))
    b = rect(0, 0, VW, VH, 'url(#sky)')
    for i in range(16):
        x = i * 110 + r.uniform(-30, 30); w = r.uniform(40, 90); h = r.uniform(120, 330)
        b += poly([(x - w, -10), (x + w, -10), (x + r.uniform(-10, 10), h)], '#08223a')
    b += poly([(540, 680), (1060, 680), (1240, 0), (360, 0)], 'url(#ray)', 'opacity="0.55"')
    for i in range(12):
        x = i * 150 + r.uniform(-40, 40); w = r.uniform(50, 110); h = r.uniform(80, 220)
        b += poly([(x - w, 910), (x + w, 910), (x + r.uniform(-10, 10), 900 - h)], '#061a2c')
    b += ell(800, 720, 600, 150, '#6ff3ff', 'opacity="0.35" filter="url(#b30)"')
    b += ell(800, 720, 520, 110, '#0a2a44') + ell(800, 712, 500, 100, 'url(#pool)')
    for i in range(5):
        b += ell(800 + r.uniform(-300, 300), 712 + r.uniform(-50, 50), r.uniform(40, 120), r.uniform(5, 10), '#ffffff', 'opacity="0.55"')
    for _ in range(40):
        b += circ(r.uniform(300, 1300), r.uniform(100, 640), r.uniform(1.5, 4), '#d6ffff', f'opacity="{r.uniform(0.3, 0.9):.2f}"')
    return 'cave_pool', svg(b, defs=defs)


# ------------------------------------------------------------------ interiors
def stage(name='stage_red', curtain='#c21d3c', fold='#8f1230', back=('#1b0b1f', '#3a1238'), floor='#8a5a2b', trim='#ffcf4d'):
    defs = lg('bk', [(0, back[0]), (1, back[1])]) + lg('spot', [(0, '#ffffff', 0.34), (1, '#ffffff', 0)]) + blur('b30', 30)
    b = rect(0, 0, VW, VH, 'url(#bk)')
    for i in range(20): b += rect(200 + i * 60, 0, 30, 700, '#000000', 'opacity="0.13"')
    for x in (430, 800, 1170): b += poly([(x - 30, -10), (x + 30, -10), (x + 260, 760), (x - 260, 760)], 'url(#spot)')
    b += rect(0, 700, VW, 200, floor)
    for i in range(9): b += rect(0, 700 + i * 24, VW, 3, '#5c3a18', 'opacity="0.55"')
    b += ell(800, 760, 520, 60, '#fff3c0', 'opacity="0.22" filter="url(#b30)"')
    for side in (0, 1):
        o = ''
        o += path('M -20 -10 L 330 -10 Q 300 300 240 520 Q 200 700 120 900 L -20 900 Z', curtain)
        for i in range(5):
            xx = 30 + i * 58
            o += path(f'M {xx} -10 Q {xx + 16} 400 {xx - 40} 900', 'none', f'stroke="{fold}" stroke-width="16" opacity="0.8"')
        o += path('M 150 560 Q 215 580 252 500', 'none', f'stroke="{trim}" stroke-width="16" stroke-linecap="round"')
        b += f'<g transform="{"translate(1600,0) scale(-1,1)" if side else ""}">{o}</g>'
    d = 'M -20 -10 L 1620 -10 L 1620 90'
    for i in range(10): d += f' q -82 90 -164 0'
    b += path(d + ' Z', curtain) + rect(-20, -10, 1660, 26, trim)
    for i in range(10): b += circ(1538 - i * 164, 136, 10, trim)
    return name, svg(b, defs=defs)


def room_dark():
    defs = lg('w', [(0, '#231a3a'), (1, '#3a2b57')]) + rg('moon', [(0, '#dfe9ff', 0.9), (1, '#dfe9ff', 0)]) + blur('b30', 30)
    b = rect(0, 0, VW, VH, 'url(#w)')
    for i in range(14): b += rect(i * 120 + 40, 0, 50, 640, '#000', 'opacity="0.07"')
    b += rect(1090, 130, 280, 330, '#101a3a', 'rx="12" stroke="#57407f" stroke-width="16"') + circ(1260, 240, 50, '#dfe9ff')
    b += rect(1222, 130, 16, 330, '#57407f') + rect(1090, 285, 280, 16, '#57407f')
    b += poly([(1090, 470), (1370, 470), (1700, 900), (760, 900)], 'url(#moon)', 'opacity="0.25"')
    b += rect(0, 640, VW, 260, '#1c1530') + rect(0, 632, VW, 14, '#4a3870')
    b += path('M 120 90 Q 420 250 690 120', 'none', 'stroke="#6d5a96" stroke-width="5"')
    cols = ['#7a5c9c', '#8c6a8f', '#5f6aa0', '#8a7a55']
    for i in range(7):
        k = (i + 0.5) / 7; x = 120 + 570 * k; y = 90 + 2 * 130 * k * (1 - k) + 30 * k
        b += poly([(x - 20, y), (x + 20, y), (x, y + 46)], cols[i % 4])
    b += path('M 690 120 Q 720 300 700 430', 'none', 'stroke="#6d5a96" stroke-width="5"')
    b += ell(210, 640, 34, 14, '#7a4a6a') + ell(1420, 652, 30, 12, '#4a6a8a')
    return 'room_dark', svg(b, defs=defs)


def room_wall():
    defs = lg('w', [(0, '#c9b6ff'), (1, '#a892f0')]) + lg('fl', [(0, '#e6d3ae'), (1, '#c9b28a')]) + blur('b8', 6)
    b = rect(0, 0, VW, VH, '#efe6d6')
    b += rect(140, 60, 1320, 600, 'url(#w)') + rect(140, 60, 1320, 600, 'none', 'stroke="#ffffff" stroke-width="10" opacity="0.5"')
    r = random.Random(3)
    for i in range(22):
        x = 170 + i * 58 + r.uniform(-8, 8); h = r.uniform(30, 150)
        b += rect(x, 60, 9, h, '#ffffff', 'rx="4" opacity="0.28"')
        b += rect(x + 18, 660 - r.uniform(0, 60), 7, r.uniform(20, 70), '#9a82e6', 'rx="3" opacity="0.7"')
    b += rect(0, 660, VW, 240, 'url(#fl)') + rect(0, 652, VW, 16, '#ffffff')
    b += ell(360, 800, 300, 40, '#ffffff', 'opacity="0.5"')
    b += rect(1270, 250, 14, 520, '#b98a4a') + rect(1400, 250, 14, 520, '#b98a4a')
    for i in range(8): b += rect(1270, 290 + i * 60, 144, 12, '#d2a868')
    b += rect(220, 730, 110, 100, '#9aa3b2', 'rx="10"') + ell(275, 730, 55, 16, '#b9a3ff') + path('M 222 742 Q 275 650 328 742', 'none', 'stroke="#6b7280" stroke-width="7"')
    b += rect(380, 800, 150, 34, '#b9a3ff', 'rx="17"') + rect(520, 808, 120, 12, '#8a5a2b', 'rx="6" transform="rotate(-20 520 814)"')
    return 'room_wall', svg(b, defs=defs)


def chalkboard():
    r = random.Random(2)
    defs = lg('bd', [(0, '#24533f'), (1, '#18402f')]) + blur('b30', 26)
    b = rect(0, 0, VW, VH, '#f0e2c0')
    for i in range(30): b += rect(i * 56, 0, 4, VH, '#e2d2aa')
    b += rect(60, 40, 1480, 770, '#7a4f25', 'rx="16"') + rect(92, 72, 1416, 706, 'url(#bd)', 'rx="6"')
    for _ in range(9):
        b += ell(r.uniform(200, 1400), r.uniform(150, 700), r.uniform(120, 300), r.uniform(30, 80), '#ffffff', 'opacity="0.05" filter="url(#b30)"')
    b += rect(60, 810, 1480, 34, '#946234', 'rx="8"')
    for i, c in enumerate(('#ffffff', '#ff9ad5', '#fff06a', '#8fdcff')): b += rect(300 + i * 90, 796, 60, 16, c, 'rx="8"')
    b += rect(1180, 792, 110, 26, '#5c5c66', 'rx="6"')
    return 'chalkboard', svg(b, defs=defs)


def mugshot():
    b = rect(0, 0, VW, VH, '#dfe3ea')
    labels = ["6'0\"", "5'6\"", "5'0\"", "4'6\"", "4'0\"", "3'6\"", "3'0\"", "2'6\""]
    for i, lb in enumerate(labels):
        y = 110 + i * 86
        b += rect(0, y, VW, 6, '#2b2f3a') + rect(0, y + 43, VW, 2, '#9aa1ae')
        for x in (150, 1450):
            b += f'<text x="{x}" y="{y - 12}" font-family="Anton" font-size="44" fill="#2b2f3a" text-anchor="middle">{lb.replace(chr(34), "&quot;")}</text>'
    b += rect(0, 800, VW, 100, '#8d93a1')
    return 'mugshot', svg(b)


def lab_portal():
    r = random.Random(6)
    defs = (lg('bk', [(0, '#030814'), (1, '#0a1c38')]) + rg('pt', [(0, '#ffffff'), (0.25, '#c9fbff'), (0.6, '#35c9ff'), (1, '#0b3f8e')]) +
            blur('b30', 40) + blur('b8', 8))
    b = rect(0, 0, VW, VH, 'url(#bk)')
    for i in range(12): b += rect(0, 700 + i * i * 2.2, VW, 2, '#1f4a7a', 'opacity="0.6"')
    for i in range(-10, 11): b += f'<line x1="{800 + i * 60}" y1="700" x2="{800 + i * 260}" y2="900" stroke="#1f4a7a" stroke-width="2" opacity="0.6"/>'
    b += circ(800, 390, 380, '#35c9ff', 'opacity="0.35" filter="url(#b30)"')
    b += poly([(800, -40), (1230, 700), (370, 700)], '#141f33', 'stroke="#2c3e5e" stroke-width="12"')
    b += circ(800, 400, 285, '#26344d', 'stroke="#465a7e" stroke-width="10"') + circ(800, 400, 236, 'url(#pt)')
    for i in range(24):
        a = i * math.pi / 12
        b += f'<line x1="{800 + 246 * math.cos(a):.0f}" y1="{400 + 246 * math.sin(a):.0f}" x2="{800 + 276 * math.cos(a):.0f}" y2="{400 + 276 * math.sin(a):.0f}" stroke="#8fb4e8" stroke-width="6"/>'
    for i in range(3):
        b += path(f'M {800 - 200 + i * 30} {400 + i * 16} q 120 -{150 - i * 20} 220 -20 q 60 80 -40 120', 'none', 'stroke="#ffffff" stroke-width="5" opacity="0.5"')
    for sx in (120, 1240):
        b += rect(sx, 520, 240, 190, '#17233a', 'rx="10" stroke="#2c3e5e" stroke-width="8"')
        for j in range(12):
            b += circ(sx + 36 + (j % 4) * 56, 560 + (j // 4) * 44, 10, r.choice(['#ff4d6d', '#ffe14d', '#59d96b', '#35c9ff']))
        b += path(f'M {sx + 120} 520 Q {sx + 120} 300 {800 + (-300 if sx < 800 else 300)} 300', 'none', 'stroke="#2c3e5e" stroke-width="10"')
    return 'lab_portal', svg(b, defs=defs)


def bubble_land():
    r = random.Random(9)
    defs = lg('sky', [(0, '#ff9ad5'), (0.45, '#ffe9a8'), (1, '#a8ffe0')])
    b = rect(0, 0, VW, VH, 'url(#sky)')
    cols = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#59d96b', '#3fb8ff', '#9b6bff']
    for i, c in enumerate(cols):
        b += circ(800, 900, 900 - i * 46, 'none', f'stroke="{c}" stroke-width="46" opacity="0.75"')
    for x, y, s in ((220, 170, 1.0), (1320, 140, 1.2), (760, 90, 0.7)): b += cloud(x, y, s, '#fff0fa', '#ffb8e6')
    for i in range(7):
        x = 60 + i * 250 + r.uniform(-30, 30); rr = r.uniform(180, 300); c1, c2 = r.sample(['#ff7ac8', '#ffe14d', '#7af0ff', '#b48cff', '#7dffb0'], 2)
        b += circ(x, 900, rr, c1)
        for k in range(1, 4): b += circ(x, 900, rr * (1 - k * 0.22), c2 if k % 2 else c1)
    for i in range(8):
        x = r.uniform(80, 1520); y = r.uniform(360, 620); s = r.uniform(26, 52)
        b += rect(x - 4, y, 8, 220, '#ffffff') + circ(x, y, s, r.choice(cols)) + circ(x, y, s * 0.62, '#ffffff', 'opacity="0.7"') + circ(x, y, s * 0.3, r.choice(cols))
    for _ in range(26):
        x, y, s = r.uniform(0, VW), r.uniform(40, 520), r.uniform(8, 22)
        pts = []
        for k in range(10):
            a = k * math.pi / 5 - math.pi / 2; rr = s if k % 2 == 0 else s * 0.45
            pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
        b += poly(pts, r.choice(['#ffffff', '#fff06a']), 'opacity="0.9"')
    return 'bubble_land', svg(b, defs=defs)


def bakery_in():
    defs = lg('fl', [(0, '#ffd9ec'), (1, '#ffb8dc')])
    b = rect(0, 0, VW, VH, '#fff1d6')
    for i in range(14): b += rect(i * 120, 0, 60, 620, '#ffc9e3')
    b += rect(0, 0, VW, 46, '#a8683a')
    d = 'M 0 46'
    for i in range(20): d += ' q 40 50 80 0'
    b += path(d + ' L 1600 0 L 0 0 Z', '#ff8fd0')
    for sx in (150, 1090):
        b += rect(sx, 190, 360, 18, '#a8683a', 'rx="6"') + rect(sx, 370, 360, 18, '#a8683a', 'rx="6"')
        for j in range(3):
            cx = sx + 60 + j * 120
            b += rect(cx - 40, 130, 80, 60, ['#ffe9a8', '#ffb8dc', '#c9a6ff'][j], 'rx="10"') + path(f'M {cx - 44} 138 q 44 -50 88 0 Z', ['#ff7ac8', '#fff', '#fff06a'][j]) + circ(cx, 100, 9, '#ff3b6b')
            b += poly([(cx - 36, 370), (cx + 36, 370), (cx + 26, 320), (cx - 26, 320)], ['#c98a4f', '#e0a060', '#b5723c'][j]) + path(f'M {cx - 34} 322 q 34 -52 68 0 Z', ['#ff9ad5', '#8fdcff', '#fff6d6'][j])
    b += rect(620, 150, 360, 300, '#bfeaff', 'rx="150" stroke="#ff8fd0" stroke-width="16"')
    b += cloud(800, 290, 0.7)
    b += rect(0, 620, VW, 280, 'url(#fl)')
    for j in range(4):
        for i in range(14):
            if (i + j) % 2 == 0:
                y0 = 620 + j * 70; b += poly([(i * 120 - j * 16, y0), (i * 120 + 120 - j * 16, y0), (i * 120 + 120 - (j + 1) * 16, y0 + 70), (i * 120 - (j + 1) * 16, y0 + 70)], '#ffffff', 'opacity="0.6"')
    b += rect(0, 612, VW, 14, '#a8683a')
    return 'bakery', svg(b, defs=defs)


def space_time():
    r = random.Random(12)
    defs = rg('bk', [(0, '#3b1478'), (0.6, '#190a3d'), (1, '#07031a')], r=0.75) + blur('b30', 30)
    b = rect(0, 0, VW, VH, 'url(#bk)') + stars(240, 5, 900)
    b += circ(1280, 190, 150, '#ff7ac8', 'opacity="0.25" filter="url(#b30)"') + circ(260, 240, 120, '#3fb8ff', 'opacity="0.22" filter="url(#b30)"')
    # warped grid = "fabric" of time
    for j in range(13):
        d = ''
        for i in range(41):
            x = -100 + i * 45; k = (x - 800) / 620
            y = 460 + j * 34 + j * j * 1.6 + 150 * math.exp(-k * k * 2.2) * (j / 12)
            d += ('M' if i == 0 else 'L') + f' {x:.0f} {y:.0f}'
        b += path(d, 'none', f'stroke="#6ff7ff" stroke-width="{1.5 + j * 0.25:.1f}" opacity="{0.25 + j * 0.05:.2f}"')
    for i in range(-14, 15):
        d = ''
        for j in range(13):
            x0 = 800 + i * 70 * (1 + j * 0.09); k = (x0 - 800) / 620
            y = 460 + j * 34 + j * j * 1.6 + 150 * math.exp(-k * k * 2.2) * (j / 12)
            d += ('M' if j == 0 else 'L') + f' {x0:.0f} {y:.0f}'
        b += path(d, 'none', 'stroke="#b48cff" stroke-width="2" opacity="0.5"')
    b += ell(1210, 300, 120, 26, 'none', 'stroke="#ffe9a8" stroke-width="8" transform="rotate(-18 1210 300)"') + circ(1210, 300, 60, '#ff9f6b')
    return 'space_time', svg(b, defs=defs)


def memphis():
    r = random.Random(21)
    b = rect(0, 0, VW, VH, '#22d9c5')
    for i in range(0, VW, 80): b += rect(i, 0, 3, VH, '#18b8a6')
    for j in range(0, VH, 80): b += rect(0, j, VW, 3, '#18b8a6')
    for _ in range(26):
        x, y, s, a = r.uniform(0, VW), r.uniform(0, VH), r.uniform(30, 90), r.uniform(0, 360)
        t = r.choice(['tri', 'circ', 'zig', 'squig', 'ring', 'dots'])
        g = f'<g transform="translate({x:.0f},{y:.0f}) rotate({a:.0f})">'
        if t == 'tri': g += poly([(-s, s * 0.8), (s, s * 0.8), (0, -s)], r.choice(['#ff4fa3', '#ffe14d']), f'stroke="{INK}" stroke-width="7"')
        elif t == 'circ': g += circ(0, 0, s * 0.7, r.choice(['#9b6bff', '#ff9f1c']), f'stroke="{INK}" stroke-width="7"')
        elif t == 'ring': g += circ(0, 0, s * 0.7, 'none', 'stroke="#ffffff" stroke-width="14"')
        elif t == 'zig': g += path(f'M {-s} 0 l {s * .4} {-s * .5} l {s * .4} {s * .5} l {s * .4} {-s * .5} l {s * .4} {s * .5}', 'none', f'stroke="{INK}" stroke-width="10" stroke-linejoin="round"')
        elif t == 'squig': g += path(f'M {-s} 0 q {s * .25} {-s * .6} {s * .5} 0 t {s * .5} 0 t {s * .5} 0 t {s * .5} 0', 'none', 'stroke="#ff4fa3" stroke-width="12" stroke-linecap="round"')
        else:
            for i in range(3):
                for j in range(3): g += circ(i * 22 - 22, j * 22 - 22, 6, INK)
        b += g + '</g>'
    return 'memphis', svg(b)


# ------------------------------------------------------------------ props
def S(w, h, body, defs='', pw=None): return svg(body, w, h, pw or w * 2, defs)
ST = f'stroke="{INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"'


def p_cannon():
    b = ''
    b += f'<g transform="rotate(-24 300 250)">'
    b += rect(150, 170, 330, 150, '#6fd3ff', f'rx="60" {ST}')
    for x in (215, 300, 385): b += rect(x, 170, 26, 150, '#2aa7e6')
    b += rect(150, 170, 330, 150, 'none', f'rx="60" {ST}')
    b += path('M 470 150 L 540 120 L 540 370 L 470 340 Z', '#ff7ac8', ST) + ell(540, 245, 26, 125, '#3a0828', ST)
    b += circ(150, 245, 40, '#ff7ac8', ST)
    b += '</g>'
    b += path('M 120 330 L 420 330 L 380 400 L 160 400 Z', '#9b6bff', ST)
    for cx in (170, 370):
        b += circ(cx, 400, 78, '#ff5fb0', ST) + circ(cx, 400, 50, '#ffd1ec', ST)
        for i in range(6):
            a = i * math.pi / 3
            b += f'<line x1="{cx}" y1="400" x2="{cx + 50 * math.cos(a):.0f}" y2="{400 + 50 * math.sin(a):.0f}" stroke="{INK}" stroke-width="7"/>'
        b += circ(cx, 400, 18, '#fff06a', ST)
    return 'party_cannon', S(640, 500, b)


def p_sweater(name, col, rib, emblem):
    b = path('M 150 60 L 60 110 L 10 330 L 100 350 L 130 220 L 130 440 L 370 440 L 370 220 L 400 350 L 490 330 L 440 110 L 350 60 Q 250 120 150 60 Z', col, ST)
    b += path('M 150 60 Q 250 120 350 60 L 330 44 Q 250 90 170 44 Z', rib, ST)
    b += rect(130, 410, 240, 30, rib, ST) + path('M 14 300 L 104 322 L 100 350 L 10 330 Z', rib, ST) + path('M 486 300 L 396 322 L 400 350 L 490 330 Z', rib, ST)
    return name, S(500, 470, b + emblem)


def star_path(cx, cy, r, fill, extra=''):
    pts = []
    for k in range(10):
        a = k * math.pi / 5 - math.pi / 2; rr = r if k % 2 == 0 else r * 0.45
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return poly(pts, fill, extra)


def p_sweaters():
    out = []
    rb = ''
    for i, c in enumerate(['#ff4d6d', '#ff9f1c', '#ffe14d', '#59d96b', '#3fb8ff']):
        rb += path(f'M 250 {236 + i * 12} Q 320 {200 + i * 12} 366 {280 + i * 12}', 'none', f'stroke="{c}" stroke-width="12"')
    out.append(p_sweater('sweater_star', '#ff4fa3', '#d6337f', rb + star_path(232, 250, 50, '#ffe14d', f'stroke="{INK}" stroke-width="6"')))
    bff = (f'<text x="250" y="212" font-family="Luckiest Guy" font-size="54" fill="#ffffff" stroke="{INK}" stroke-width="5" paint-order="stroke" text-anchor="middle">BEST</text>'
           f'<text x="250" y="270" font-family="Luckiest Guy" font-size="46" fill="#fff06a" stroke="{INK}" stroke-width="5" paint-order="stroke" text-anchor="middle">FRIENDS</text>')
    hrt = path('M 250 300 c -26 -30 -66 4 0 48 c 66 -44 26 -78 0 -48 Z', '#ff3b6b', f'stroke="{INK}" stroke-width="6"')
    out.append(p_sweater('sweater_bff_pink', '#ff5fb0', '#d6337f', bff + star_path(250, 360, 0, '#fff') + hrt.replace('M 250 300', 'M 250 316')))
    out.append(p_sweater('sweater_bff_blue', '#47c8ff', '#1c9bd6', bff + hrt.replace('M 250 300', 'M 250 316')))
    return out


def p_bracelet():
    b = circ(150, 150, 104, 'none', f'stroke="{INK}" stroke-width="16"') + circ(150, 150, 104, 'none', 'stroke="#ffffff" stroke-width="8"')
    cols = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#59d96b', '#3fb8ff', '#9b6bff', '#ff7ad9']
    n = 16
    for i in range(n):
        a = i * 2 * math.pi / n - math.pi / 2; x, y = 150 + 104 * math.cos(a), 150 + 104 * math.sin(a)
        if i in (15, 0, 1):
            ch = 'BFF'[(i + 1) % 16]
            b += rect(x - 22, y - 22, 44, 44, '#ffffff', f'rx="9" stroke="{INK}" stroke-width="6"')
            b += f'<text x="{x:.0f}" y="{y + 13:.0f}" font-family="Luckiest Guy" font-size="34" fill="#ff4fa3" text-anchor="middle">{ch}</text>'
        else:
            b += circ(x, y, 21, cols[i % 7], f'stroke="{INK}" stroke-width="6"') + circ(x - 6, y - 7, 6, '#ffffff', 'opacity="0.8"')
    return 'bracelet', S(300, 300, b)


def p_hoodie():
    b = path('M 120 150 Q 60 170 40 260 L 10 520 L 90 540 L 110 330 L 110 600 L 290 600 L 290 330 L 310 540 L 390 520 L 360 260 Q 340 170 280 150 Z', '#1e2a44', ST)
    b += path('M 110 170 Q 90 20 200 14 Q 310 20 290 170 Q 200 210 110 170 Z', '#26365a', ST)
    b += ell(200, 110, 62, 70, '#0a0f1c')
    b += rect(150, 430, 100, 70, '#18223a', f'rx="14" stroke="{INK}" stroke-width="6"')
    b += f'<line x1="180" y1="186" x2="176" y2="270" stroke="#dfe6f5" stroke-width="6"/><line x1="220" y1="186" x2="224" y2="270" stroke="#dfe6f5" stroke-width="6"/>'
    return 'hoodie', S(400, 620, b)


def p_flour():
    b = path('M 70 110 Q 20 250 50 350 Q 150 390 250 350 Q 280 250 230 110 Z', '#f2e3c2', ST)
    b += path('M 90 112 Q 150 70 210 112 L 236 50 Q 150 20 64 50 Z', '#e6d3a8', ST) + rect(84, 96, 132, 22, '#b5723c', f'rx="10" {ST}')
    b += f'<text x="150" y="260" font-family="Anton" font-size="56" fill="#8a5a2b" text-anchor="middle">FLOUR</text>'
    return 'flour_sack', S(300, 400, b)


def p_turnips():
    b = ''
    for x, y, a in ((95, 120, -14), (150, 96, 0), (208, 122, 14)):
        g = f'<g transform="rotate({a} {x} {y})">'
        g += path(f'M {x} {y - 40} q -26 -50 -6 -78 q 16 34 6 78 Z', '#59d96b', ST) + path(f'M {x} {y - 40} q 30 -44 14 -76 q -20 30 -14 76 Z', '#3fbf5a', ST)
        g += circ(x, y, 46, '#f6eefa', ST) + path(f'M {x - 46} {y} a 46 46 0 0 1 92 0 Z', '#b266d9', ST)
        b += g + '</g>'
    b += path('M 50 150 L 250 150 L 226 330 L 74 330 Z', '#9aa3b2', ST) + rect(40, 136, 220, 30, '#c3cad6', f'rx="12" {ST}')
    b += path('M 62 150 Q 150 30 238 150', 'none', f'stroke="{INK}" stroke-width="8"')
    return 'turnip_bucket', S(300, 350, b)


def p_necklace():
    b = path('M 40 40 Q 40 260 180 260 Q 320 260 320 40', 'none', f'stroke="{INK}" stroke-width="30" stroke-linecap="round"')
    b += path('M 40 40 Q 40 260 180 260 Q 320 260 320 40', 'none', 'stroke="#ffcf4d" stroke-width="18" stroke-linecap="round"')
    b += circ(180, 262, 62, '#ffcf4d', ST)
    b += path('M 180 216 c -44 0 -44 62 0 86 c 44 -24 44 -86 0 -86 Z', '#47c8ff', f'stroke="{INK}" stroke-width="7"') + ell(166, 244, 9, 14, '#ffffff', 'opacity="0.85"')
    b += poly([(172, 300), (188, 300), (180, 312)], '#47c8ff', f'stroke="{INK}" stroke-width="5"')
    return 'necklace', S(360, 340, b)


def p_hook():
    b = rect(86, 150, 28, 110, '#9aa3b2', f'rx="8" {ST}') + circ(100, 262, 20, 'none', f'stroke="{INK}" stroke-width="22"') + circ(100, 262, 20, 'none', 'stroke="#c3cad6" stroke-width="8"')
    for a in (-55, 0, 55):
        b += f'<g transform="rotate({a} 100 150)">' + path('M 100 150 L 100 90 Q 100 30 150 22', 'none', f'stroke="{INK}" stroke-width="30" stroke-linecap="round"') + \
             path('M 100 150 L 100 90 Q 100 30 150 22', 'none', 'stroke="#c3cad6" stroke-width="14" stroke-linecap="round"') + '</g>'
    b += circ(100, 150, 26, '#6b7280', ST)
    return 'hook', S(340, 320, f'<g transform="translate(70,14)">{b}</g>')


def p_grapple():
    b = path('M 60 80 L 300 80 L 340 110 L 300 150 L 190 150 L 170 250 L 100 250 L 120 150 L 60 150 Z', '#3de0c8', ST)
    b += rect(300, 92, 80, 46, '#6b7280', f'rx="10" {ST}') + rect(90, 60, 150, 26, '#ff4fa3', f'rx="10" {ST}')
    b += path('M 190 150 Q 200 190 168 196', 'none', f'stroke="{INK}" stroke-width="9" stroke-linecap="round"')
    b += star_path(120, 116, 20, '#ffe14d', f'stroke="{INK}" stroke-width="5"')
    return 'grapple_gun', S(400, 270, b)


def p_cloud(name='cloud', col='#ffffff', sw='#cfe9ff'):
    return name, S(420, 270, cloud(190, 140, 1.5, col, sw))


def p_bush():
    b = ''
    for x, y, r_ in ((90, 190, 80), (190, 130, 100), (310, 150, 95), (400, 200, 75), (250, 210, 100)):
        b += circ(x, y, r_, '#3fbf5a', ST)
    for x, y, r_ in ((90, 190, 76), (190, 130, 96), (310, 150, 91), (400, 200, 71), (250, 210, 96)):
        b += circ(x, y, r_, '#3fbf5a')
    for x, y in ((150, 120), (300, 110), (380, 180), (100, 200), (240, 190)):
        b += path(f'M {x} {y} q 16 -22 34 0', 'none', 'stroke="#2c9a45" stroke-width="7" stroke-linecap="round"')
    b += rect(0, 262, 480, 60, 'none')
    return 'bush', S(480, 330, b)


def p_table():
    b = path('M 20 60 Q 400 -10 780 60 L 740 300 L 60 300 Z', '#7a4a8a', ST) + ell(400, 60, 380, 56, '#b48cff', ST)
    for i in range(9):
        b += path(f'M {60 + i * 78} 110 q 39 60 78 0', 'none', 'stroke="#5a3270" stroke-width="7"')
    return 'table', S(800, 330, f'<g transform="translate(0,14)">{b}</g>')


def p_boulder():
    b = path('M 40 300 Q 0 180 80 90 Q 170 0 300 40 Q 420 70 440 200 Q 450 320 360 370 Q 200 420 40 300 Z', '#8a8f98', ST)
    b += path('M 110 110 Q 200 50 300 80 Q 240 110 210 160 Q 150 130 110 110 Z', '#b3b8c0', 'opacity="0.8"')
    b += path('M 150 250 l 40 30 l -10 40 M 300 180 l 30 50 l 50 10', 'none', f'stroke="{INK}" stroke-width="7" stroke-linecap="round"')
    return 'boulder', S(470, 420, b)


def p_tambry():
    """a simple generic teen silhouette-ish figure with a phone (stand-in)"""
    b = path('M 110 190 Q 80 260 84 420 L 216 420 Q 220 260 190 190 Z', '#7b3fa0', ST)
    b += rect(104, 410, 40, 150, '#3a3f5a', f'rx="12" {ST}') + rect(156, 410, 40, 150, '#3a3f5a', f'rx="12" {ST}')
    b += circ(150, 120, 70, '#f6c9a0', ST)
    b += path('M 76 130 Q 60 20 150 30 Q 250 20 226 150 Q 210 80 150 78 Q 110 80 96 190 Q 70 180 76 130 Z', '#b266d9', ST)
    b += rect(196, 250, 44, 70, '#22d9c5', f'rx="8" {ST}') + path('M 190 230 Q 230 250 216 290', 'none', f'stroke="{INK}" stroke-width="22" stroke-linecap="round"') + \
         path('M 190 230 Q 230 250 216 290', 'none', 'stroke="#f6c9a0" stroke-width="10" stroke-linecap="round"')
    b += path('M 120 130 l 22 0 M 160 130 l 22 0', 'none', f'stroke="{INK}" stroke-width="7" stroke-linecap="round"')
    b += path('M 138 160 l 24 0', 'none', f'stroke="{INK}" stroke-width="6" stroke-linecap="round"')
    return 'tambry', S(300, 580, b)


def main():
    scenes = [
        gf('gf_dusk', [(0, '#160d3a'), (0.4, '#58297a'), (0.72, '#e0587f'), (0.92, '#ffb86b')], ('#ffe3a3', 1160, 560, 90),
           '#5b3585', '#2d1c57', '#170e33', '#0f0824'),
        gf('gf_night', [(0, '#050a22'), (0.55, '#12305a'), (1, '#2f6a86')], ('#eaf6ff', 1270, 170, 70),
           '#12305a', '#0b2040', '#06122a', '#030a18', extra=night_extra(), star_n=160, fog='#bfe9ff'),
        gf('gf_weird', [(0, '#120305'), (0.35, '#6e0a0c'), (0.75, '#ff5a1f'), (1, '#ffc24d')], ('#fff0b0', 300, 600, 60),
           '#4a0a10', '#22050a', '#0c0204', '#060102', extra=weird_extra(), star_n=0, shack_lit='#ff7a2e'),
        pony('pony_day', [(0, '#3fb0ff'), (1, '#c9efff')], ('#fff6b0', 1330, 150), '#a6ea8a', '#7fd870', '#57c05c', '#f6e2ac'),
        pony('pony_gray', [(0, '#8f959d'), (1, '#c9ccd1')], ('#e3e5e8', 1330, 150), '#9a9ea5', '#84888f', '#6f737a', '#a9adb3',
             houses=False, bunt=False, extra=rocks_extra(), cloudc=('#dadde1', '#b9bdc3')),
        pony('pony_sunset', [(0, '#ff7f6e'), (0.55, '#ffc48f'), (1, '#fff0c8')], ('#fff2c0', 800, 520), '#c77fbf', '#9a58a8', '#6c3a82',
             '#f3b8c9', clouds=False, houses=False, bunt=False, extra=hearts_extra()),
        everfree(), cave_pool(), stage(), stage('stage_blue', '#3a4fd6', '#27379a', ('#0b0b2a', '#1a1a55'), '#3a3a55', '#ffe14d'),
        room_dark(), room_wall(), chalkboard(), mugshot(), lab_portal(), bubble_land(), bakery_in(), space_time(), memphis(),
    ]
    for name, s in scenes:
        open(os.path.join(SC, name + '.svg'), 'w').write(s)
    props = [p_cannon(), *p_sweaters(), p_bracelet(), p_hoodie(), p_flour(), p_turnips(), p_necklace(), p_hook(), p_grapple(),
             p_cloud(), p_cloud('cloud_dark', '#6b7280', '#4b5563'), p_bush(), p_table(), p_boulder(), p_tambry()]
    for name, s in props:
        open(os.path.join(PR, name + '.svg'), 'w').write(s)
    js = os.path.join(ROOT, '..', 'assets', 'raster.js')
    for d in (SC, PR):
        print(subprocess.run(['node', js, 'svgdir', d], capture_output=True, text=True).stdout.strip())


if __name__ == '__main__':
    main()
