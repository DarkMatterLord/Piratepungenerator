"""Timeline assembly + per-frame post-processing."""
import math
from base import *
import base
import kit
import r1, r2, r3, r4  # noqa: F401  (register shots)

SH = sorted(SHOTS, key=lambda s: s.t0)
DUR = A.dur
END = 437.6


def find(t):
    best = None
    for k, s in enumerate(SH):
        if s.t0 <= t < s.t1: best = (s, k)
        if s.t0 > t: break
    if best is None:
        prev = [(s, k) for k, s in enumerate(SH) if s.t1 <= t]
        best = prev[-1] if prev else (SH[0], 0)
    return best


BANNERS = [(9.75, 'ROUND 1', 'MABEL PINES', MAB['a']), (112.45, 'ROUND 2', 'PINKIE PIE', PNK['b']),
           (309.0, 'FINAL ROUND', 'PINKIE PIE', PNK['b'])]
# big musical hits: (time, strength)
HITS = [(203.85, 1.0), (306.72, 1.0), (415.11, 1.0)]


def banners(G):
    for t0, a, b, col in BANNERS:
        u = G.t - t0
        if 0 <= u < 2.6:
            k = ease_back(ramp(u, 0, 0.3)) * (1 - ease_in(ramp(u, 2.25, 0.3)))
            y = lerp(-90, 62, k)
            plate(G, a, W / 2 - 150, y, 40, rot=-3, bg=INK, fg='#ffffff', font='anton', radius=0.15)
            plate(G, b, W / 2 + 90, y + 6, 46, rot=2, bg=col, fg='#ffffff', font='lucky', tstroke=INK, tsw=0.08)


def frame_at(t):
    G = Ctx(t)
    sh, idx = find(t)
    G.sh = sh; G.shot_idx = idx; G.t0 = sh.t0; G.u = t - sh.t0; G.d = sh.t1 - sh.t0
    G.set_cam()
    sh.fn(G)
    o = sh.opts
    vig = o.get('vig', 165)
    if vig: G.vignette(lo=vig)
    for th, st in HITS:
        a = t - th
        if 0 <= a < 0.45:
            k = (1 - a / 0.45) ** 2 * st
            rr = rng(G.fi * 3 + 1)
            G.shake_frame(rr.uniform(-16, 16) * k, rr.uniform(-16, 16) * k)
            G.post['chroma'] = max(G.post.get('chroma', 0), 8 * k)
    if G.post.get('chroma', 0) > 0.5: G.chroma(G.post['chroma'])
    if kit.CUTOUT:
        for th, st in HITS:
            if 0 <= t - th < 1.6:
                confetti_burst(G, th, W / 2, H * 0.45, n=int(46 * st) + 14, seed=int(th * 10), speed=1000, life=1.6, colors=kit.PP.SCRAP,
                               size=15, a0=-180, a1=180, vt=420)
    tr = o.get('tr', 'flash')
    if tr == 'flash' and G.u < 0.1: G.flash(0.22 * (1 - G.u / 0.1))
    elif tr == 'white' and kit.CUTOUT: kit.PP.page_turn(G, G.u, seed=idx)
    elif tr == 'white' and G.u < 0.22: G.flash(0.85 * (1 - G.u / 0.22) ** 1.5)
    elif tr == 'black' and G.u < 0.3: G.dim(1 - G.u / 0.3)
    elif tr == 'pink' and G.u < 0.2: G.flash(0.7 * (1 - G.u / 0.2), '#ff7ad9')
    if 'flash' in G.post: G.flash(*G.post['flash'])
    if G.post.get('letterbox', 0) > 0: G.letterbox(G.post['letterbox'])
    if kit.CUTOUT: kit.PP.grain(G.f, G.fi)
    cap = o.get('cap', 'bottom')
    if cap != 'none': captions(G, where=cap, tail=o.get('tail'))
    banners(G)
    if t < 0.5: G.dim(1 - t / 0.5)
    if t > END - 1.2: G.dim(clamp((t - (END - 1.2)) / 1.2))
    return G.f
