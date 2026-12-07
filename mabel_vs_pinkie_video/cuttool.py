"""Authoring helper for cutout puppets.

  python3 cuttool.py grid NAME out.png [x0 y0 x1 y1] [zoom]   picture (or a crop) with a labelled pixel grid
  python3 cuttool.py overlay NAME out.png                      the description drawn over the picture
  python3 cuttool.py sheet NAME out.png [parts|poses|emo|mouth|face|all] [cell height px]
                                                               the puppet acting: every part swung both ways, the
                                                               stock poses, the emotions, the lip shapes
  python3 cuttool.py one NAME out.png "armL=-30,head=8;blink=1,lid=0.4" [height px]
                                                               one big picture of one state (part=degrees ; face keys)
"""
import sys, os, math
import numpy as np, cv2
import cut as CUT

BG = (150, 160, 150)


def _flat(buf, bg=BG):
    a = buf[..., 3:4].astype(np.float32) / 255.0
    return np.clip(buf[..., :3].astype(np.float32) + np.array(bg, np.float32) * (1 - a), 0, 255).astype(np.uint8)


def _label(img, txt, x, y, s=0.45, col=(255, 255, 255)):
    cv2.putText(img, txt, (int(x), int(y)), cv2.FONT_HERSHEY_SIMPLEX, s, (0, 0, 0), 3, cv2.LINE_AA)
    cv2.putText(img, txt, (int(x), int(y)), cv2.FONT_HERSHEY_SIMPLEX, s, col, 1, cv2.LINE_AA)


def grid(name, out, box=None, zoom=None):
    im = cv2.imread(os.path.join(CUT.CUTDIR, name + '.png'), cv2.IMREAD_UNCHANGED)
    h, w = im.shape[:2]
    x0, y0, x1, y1 = box or (0, 0, w, h)
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w, x1), min(h, y1)
    crop = im[y0:y1, x0:x1]
    if zoom is None: zoom = max(1, min(8, int(1500 / max(x1 - x0, y1 - y0))))
    a = crop[..., 3:4].astype(np.float32) / 255.0
    flat = (crop[..., :3] * a + np.array(BG) * (1 - a)).astype(np.uint8)
    big = cv2.resize(flat, None, fx=zoom, fy=zoom, interpolation=cv2.INTER_CUBIC if zoom > 1 else cv2.INTER_AREA)
    span = max(x1 - x0, y1 - y0)
    step = 100 if span > 700 else 50 if span > 320 else 20 if span > 130 else 10 if span > 60 else 5
    minor = step // 5 if step >= 10 else 1
    for gx in range((x0 // minor) * minor, x1 + 1, minor):
        X = (gx - x0) * zoom
        if 0 <= X < big.shape[1]:
            major = gx % step == 0
            cv2.line(big, (X, 0), (X, big.shape[0] - 1), (255, 255, 0) if major else (90, 200, 200), 1)
            if major: _label(big, str(gx), X + 2, 12)
    for gy in range((y0 // minor) * minor, y1 + 1, minor):
        Y = (gy - y0) * zoom
        if 0 <= Y < big.shape[0]:
            major = gy % step == 0
            cv2.line(big, (0, Y), (big.shape[1] - 1, Y), (255, 255, 0) if major else (90, 200, 200), 1)
            if major: _label(big, str(gy), 2, Y - 3)
    cv2.imwrite(out, big)
    print('grid', name, 'box', (x0, y0, x1, y1), 'zoom', zoom, '->', out, big.shape[1], 'x', big.shape[0])


def overlay(name, out):
    R = CUT.get_cut(name)
    z = max(1, int(round(1500 / max(R.straight.shape[:2]))))
    im = R.straight
    a = im[..., 3:4].astype(np.float32) / 255.0
    flat = (im[..., :3] * a + np.array(BG) * (1 - a)).astype(np.uint8)
    flat = cv2.resize(flat, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC)
    def P(x, y): return (int((x + R.ox) * z), int((y + R.oy) * z))
    cols = [(60, 60, 255), (255, 120, 40), (40, 200, 60), (220, 60, 220), (0, 200, 255), (255, 255, 60), (120, 60, 160), (60, 160, 160)]
    for i, p in enumerate(R.order):
        col = cols[i % len(cols)]
        q = np.array([P(*v) for v in p.poly], np.int32)
        cv2.polylines(flat, [q], True, col, 2, cv2.LINE_AA)
        if p.is_piece:
            mk = cv2.resize(p.mask, None, fx=z, fy=z, interpolation=cv2.INTER_LINEAR)
            tint = np.zeros_like(flat); tint[:] = col
            flat = (flat * (1 - 0.45 * mk[..., None]) + tint * (0.45 * mk[..., None])).astype(np.uint8)
            cs, _ = cv2.findContours((mk > 0.5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            cv2.drawContours(flat, cs, -1, (255, 255, 255), 1)
            for sd in (p.seeds or []): cv2.circle(flat, P(sd[0], sd[1]), 4, (255, 255, 255), -1); cv2.circle(flat, P(sd[0], sd[1]), 4, (0, 0, 0), 1)
        cv2.circle(flat, P(*p.pivot), 7, col, -1); cv2.circle(flat, P(*p.pivot), 7, (0, 0, 0), 2)
        cv2.drawMarker(flat, P(*p.tip), col, cv2.MARKER_TILTED_CROSS, 14, 2)
        if not p.is_piece and p.ramp: cv2.arrowedLine(flat, P(*p.ramp[0]), P(*p.ramp[1]), col, 2, cv2.LINE_AA)
        _label(flat, p.name + (' [piece z%+d]' % p.z if p.is_piece else ''), P(*p.pivot)[0] + 9, P(*p.pivot)[1] - 6, 0.5, col)
    for e in R.eyes:
        q = np.array([P(*v) for v in e['P']], np.int32)
        cv2.polylines(flat, [q], True, (0, 255, 0), 1, cv2.LINE_AA)
        if e['pupil']: cv2.circle(flat, P(*e['pupil'][:2]), int(e['pupil'][2] * z), (0, 0, 255), 1, cv2.LINE_AA)
    if R.mouth:
        M = R.mouth
        cv2.ellipse(flat, P(*M['c']), (int(M['rx'] * z), int(M['ry'] * z)), M['angle'], 0, 360, (0, 255, 255), 1, cv2.LINE_AA)
    for n, (_on, x, y) in R.anch.items():
        cv2.drawMarker(flat, P(x, y), (255, 255, 255), cv2.MARKER_CROSS, 16, 2)
        _label(flat, n, P(x, y)[0] + 6, P(x, y)[1] + 14, 0.45, (255, 255, 255))
    gx, gy = R.ground
    cv2.drawMarker(flat, P(gx, gy), (0, 0, 255), cv2.MARKER_DIAMOND, 22, 3)
    cv2.line(flat, P(gx - 200, gy), P(gx + 200, gy), (0, 0, 255), 1)
    cv2.line(flat, P(gx - 200, gy - R.height), P(gx + 200, gy - R.height), (0, 0, 255), 1)
    _label(flat, 'faces %+d  height %.0f' % (R.faces, R.height), 8, 20, 0.6)
    cv2.imwrite(out, flat)
    print('overlay ->', out)


def _outline(buf, r, col=(244, 253, 255)):
    a = buf[..., 3]
    d = cv2.GaussianBlur(cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))), (0, 0), 1.1)
    w = np.clip((d.astype(np.float32) - 90) * (255 / 110.0), 0, 255) * (255 - a.astype(np.float32)) / (255.0 * 255.0)
    out = buf.astype(np.float32); out[..., :3] += np.array(col, np.float32) * w[..., None]; out[..., 3] += 255 * w
    return np.clip(out, 0, 255).astype(np.uint8)


def _cell(R, T, S, hpx=330, label='', paper=True):
    buf, k, _ = R.render(T, S, hpx)
    if paper: buf = _outline(buf, max(2, int(hpx * 0.014)))
    img = _flat(buf)
    _label(img, label, 6, 16, 0.5)
    return img


def sheet(name, out, what='all', hpx=330):
    import cutanim as CA
    R = CUT.get_cut(name)
    cells = [_cell(R, {}, {}, hpx, label='as supplied')]
    if what in ('all', 'parts'):
        for p in R.order:
            for sgn in (-1, 1):
                cells.append(_cell(R, {p.name: [18 * sgn * p.up, 0, 0, 1, 1]}, {}, hpx, label='%s %s' % (p.name, 'up' if sgn > 0 else 'down')))
    if what in ('all', 'poses'):
        for pn in sorted(set(list(R.poses) + list(CA.POSES))):
            T, _ = CA.pose_of(R, pn)
            T.pop('root', None)
            if T: cells.append(_cell(R, T, {}, hpx, label='pose ' + pn))
    if what in ('all', 'emo', 'face'):
        for en in CA.EMO:
            T, S = CA.face_of(R, en); S.pop('_energy', None)
            cells.append(_cell(R, T, S, hpx, label='emo ' + en))
    if what in ('all', 'mouth', 'face'):
        for mn in ('closed', 'small', 'ee', 'open', 'wide', 'o'):
            S = CA.mouth_state(R, mn, {}); S.pop('_energy', None)
            cells.append(_cell(R, {}, S, hpx, label='mouth ' + mn))
        cells.append(_cell(R, {}, {'blink': 1.0}, hpx, label='blink'))
        cells.append(_cell(R, {}, {'blink': 1.0, 'happy': True}, hpx, label='happy shut'))
        cells.append(_cell(R, {}, {'look': (1, 0)}, hpx, label='look fwd'))
        cells.append(_cell(R, {}, {'look': (-1, 0.5)}, hpx, label='look back'))
    if what == 'all': cells.append(_cell(R, {}, {}, hpx, label='no paper edge', paper=False))
    h = max(c.shape[0] for c in cells); w = max(c.shape[1] for c in cells)
    cols = 6 if what == 'all' else 4
    rows = []
    for i in range(0, len(cells), cols):
        row = [cv2.copyMakeBorder(c, 0, h - c.shape[0], 0, w - c.shape[1], cv2.BORDER_CONSTANT, value=BG) for c in cells[i:i + cols]]
        while len(row) < cols: row.append(np.full((h, w, 3), BG, np.uint8))
        rows.append(np.hstack(row))
    cv2.imwrite(out, np.vstack(rows))
    print('sheet ->', out, len(cells), 'cells')


def one(name, out, spec, hpx=700):
    """one big picture of a single state, e.g.  one NAME out.png "armL=-30,head=8;blink=1"  (parts ; face state)"""
    R = CUT.get_cut(name)
    T = {}; S = {}
    tp, _, sp = spec.partition(';')
    for kv in filter(None, tp.split(',')):
        k, v = kv.split('='); T[k.strip()] = [float(v), 0, 0, 1, 1]
    for kv in filter(None, sp.split(',')):
        k, v = kv.split('='); S[k.strip()] = float(v)
    cv2.imwrite(out, _cell(R, T, S, hpx, label=spec))
    print('one ->', out)


def rev(name, out, hpx=300):
    """one compact review picture: the overlay next to the puppet acting (all parts swung both ways, poses, faces)"""
    import cutanim as CA, importlib
    CUT._CUTS.pop(name, None) if hasattr(CUT, '_CUTS') else None
    R = CUT.get_cut(name)
    tmp = out + '.ov.png'; overlay(name, tmp); ov = cv2.imread(tmp); os.remove(tmp)
    H = hpx * 2 + 40
    ov = cv2.resize(ov, (int(ov.shape[1] * H / ov.shape[0]), H), interpolation=cv2.INTER_AREA)
    def allp(s): return {p.name: [15 * s * p.up, 0, 0, 1, 1] for p in R.order}
    def pose(pn, emo=None, **S):
        T, _ = CA.pose_of(R, pn) if pn else ({}, None); T.pop('root', None)
        if emo:
            T2, S2 = CA.face_of(R, emo); S2.pop('_energy', None); S = dict(S2, **S)
            for k_, v_ in T2.items(): T.setdefault(k_, v_)
        for p in R.order:
            if not p.is_piece and p.name != 'head' and p.name in T: T[p.name][0] = max(-15.0, min(15.0, T[p.name][0]))
        return T, S
    specs = [('all up', allp(1), {}), ('all down', allp(-1), {}), ('cheer+joy',) + pose('cheer', 'joy'), ('sad+sad',) + pose('sad', 'sad'),
             ('point+angry',) + pose('point', 'angry'), ('ow+wow',) + pose('ow', 'wow'), ('blink', {}, {'blink': 1.0}),
             ('smug look back',) + pose(None, 'smug', look=(-1, 0.5))]
    if R.mouth:
        S = CA.mouth_state(R, 'closed', {}); S.pop('_energy', None); specs[6] = ('blink+closed', {}, dict(S, blink=1.0))
        S = CA.mouth_state(R, 'wide', {}); S.pop('_energy', None); specs.append(('mouth wide', {}, S))
        S = CA.mouth_state(R, 'o', {}); S.pop('_energy', None); specs.append(('mouth o', {}, S))
    cells = [_cell(R, T, S, hpx, label=l) for l, T, S in specs]
    w = max(c.shape[1] for c in cells); h = max(c.shape[0] for c in cells)
    def fit(c):
        return cv2.copyMakeBorder(c, 0, h - c.shape[0], 0, w - c.shape[1], cv2.BORDER_CONSTANT, value=BG)
    cols = (len(cells) + 1) // 2
    cells = [fit(c) for c in cells]
    while len(cells) < cols * 2: cells.append(np.full((h, w, 3), BG, np.uint8))
    grid_ = np.vstack([np.hstack(cells[:cols]), np.hstack(cells[cols:])])
    H = grid_.shape[0]
    ov = cv2.resize(ov, (int(ov.shape[1] * H / ov.shape[0]), H), interpolation=cv2.INTER_AREA)
    cv2.imwrite(out, np.hstack([ov, grid_]))
    print('rev ->', out, ov.shape[1] + grid_.shape[1], 'x', H)


if __name__ == '__main__':
    cmd, name, out = sys.argv[1:4]
    rest = sys.argv[4:]
    if cmd == 'grid':
        box = tuple(int(v) for v in rest[:4]) if len(rest) >= 4 else None
        zoom = int(rest[4]) if len(rest) >= 5 else None
        grid(name, out, box, zoom)
    elif cmd == 'overlay': overlay(name, out)
    elif cmd == 'sheet': sheet(name, out, rest[0] if rest else 'all', int(rest[1]) if len(rest) > 1 else 330)
    elif cmd == 'rev': rev(name, out, int(rest[0]) if rest else 300)
    elif cmd == 'one': one(name, out, rest[0], int(rest[1]) if len(rest) > 1 else 700)
