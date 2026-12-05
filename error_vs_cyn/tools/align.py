"""Align the known lyrics to recogniser word timestamps -> per-line / per-word timings."""
import json, re, sys, difflib
asr_json, lyr_txt, out = sys.argv[1:4]
wins = json.load(open(asr_json))
HOP = wins[1]['start'] - wins[0]['start']
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))
# --- recognised words with absolute times (keep the centre of each overlapping window)
rec = []
for i, w in enumerate(wins):
    words = []
    for tok, ts in zip(w['tokens'], w['timestamps']):
        if tok.startswith(' ') or tok.startswith('▁') or not words: words.append([tok.strip(' ▁'), ts])
        else: words[-1][0] += tok
    lo = w['start'] + (0 if i == 0 else HOP * 0.5); hi = w['start'] + HOP * 1.5
    for txt, ts in words:
        t = w['start'] + ts
        if lo <= t < hi and norm(txt): rec.append((norm(txt), t))
rec.sort(key=lambda r: r[1])
# --- reference words.  "@ cue" rows are stage directions: attached to the next lyric line (pre) or, at the end of a round, to the previous one (post)
lines = []; rnd = None; pend = []
for ln in open(lyr_txt):
    ln = ln.strip()
    if not ln: continue
    if ln.startswith('#'):
        if pend and lines: lines[-1]['post'] += pend
        pend = []
        m = re.match(r'# round (\d+) \| (\w+)', ln); rnd = (int(m.group(1)), m.group(2)); continue
    if ln.startswith('@'): pend.append(ln[1:].strip()); continue
    lines.append(dict(round=rnd[0], who=rnd[1], text=ln, pre=pend, post=[])); pend = []
if pend and lines: lines[-1]['post'] += pend
# display words are split on whitespace only (stutters stay intact); each is matched through its hyphen-separated pieces
ref = []; disp = []
for li, L in enumerate(lines):
    for w in L['text'].split():
        segs = [norm(x) for x in re.split(r'[\-—]+', w) if norm(x)]
        if not segs: 
            if disp and disp[-1]['line'] == li: disp[-1]['w'] += ' ' + w
            continue
        d = dict(w=w, line=li, refs=[]); disp.append(d)
        for k, sg in enumerate(segs):
            stub = len(segs) > 1 and k < len(segs) - 1 and len(sg) <= 2
            r = dict(w=w, n=('~' + sg) if stub else sg, line=li, t=None); ref.append(r); d['refs'].append(r)
sm = difflib.SequenceMatcher(None, [r['n'] for r in ref], [r[0] for r in rec], autojunk=False)
matched = 0
for a, b, n in sm.get_matching_blocks():
    for k in range(n): ref[a + k]['t'] = rec[b + k][1]; matched += 1
print('ref words', len(ref), 'rec words', len(rec), 'matched', matched)
# --- drop non-monotonic anchors, then interpolate the gaps by syllable-ish weight
last = -1
for r in ref:
    if r['t'] is not None:
        if r['t'] <= last: r['t'] = None
        else: last = r['t']
syl = lambda w: max(1, len(re.findall(r'[aeiouy]+', w))) if not w.startswith('~') else .6
idx = [i for i, r in enumerate(ref) if r['t'] is not None]
for a, b in zip(idx, idx[1:]):
    if b - a > 1:
        ws = [syl(ref[k]['n']) for k in range(a, b)]; tot = sum(ws); acc = 0
        for k in range(a + 1, b):
            acc += ws[k - a - 1]; ref[k]['t'] = ref[a]['t'] + (ref[b]['t'] - ref[a]['t']) * acc / tot
for k in range(idx[0] - 1, -1, -1): ref[k]['t'] = ref[k + 1]['t'] - 0.25
for k in range(idx[-1] + 1, len(ref)): ref[k]['t'] = ref[k - 1]['t'] + 0.3
rect = set(round(x[1], 4) for x in rec)
for li, L in enumerate(lines):
    ds = [d for d in disp if d['line'] == li]
    L['words'] = [dict(w=d['w'], t=round(d['refs'][0]['t'], 3)) for d in ds]
    L['start'] = L['words'][0]['t']
    L['anch'] = sum(1 for d in ds if any(round(r['t'], 4) in rect for r in d['refs']))
for li, L in enumerate(lines):
    nxt = lines[li + 1]['start'] if li + 1 < len(lines) else L['words'][-1]['t'] + 1.2
    L['end'] = round(min(nxt, L['words'][-1]['t'] + 1.5), 3)
json.dump(lines, open(out, 'w'), indent=0)
json.dump(rec, open(out + '.rec', 'w'))
for li, L in enumerate(lines):
    print(f"{li:3d} R{L['round']} {L['start']:7.2f}-{L['end']:7.2f} ({L['end']-L['start']:4.1f}s, {L['anch']}/{len(L['words'])}) {' '.join('['+x+']' for x in L['pre'])} {L['text'][:70]} {' '.join('['+x+']' for x in L['post'])}")
