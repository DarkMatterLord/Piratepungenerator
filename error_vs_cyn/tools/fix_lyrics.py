"""Hand corrections on top of the automatic alignment (spots the recogniser could not hear: stutters, crashes, whispers)."""
import json, sys
src, out = sys.argv[1:3]
L = json.load(open(src))
def setw(i, ts, end=None):
    assert len(ts) == len(L[i]['words']), (i, L[i]['text'])
    for w, t in zip(L[i]['words'], ts): w['t'] = t
    L[i]['start'] = ts[0]
    if end is not None: L[i]['end'] = end
def find(txt, k=0):
    return [i for i, l in enumerate(L) if l['text'].startswith(txt)][k]
setw(find('H-h-heh-heh'), [0.8, 2.0], 3.3)
setw(find('I d-delete t-t-ti-'), [70.96, 71.08, 71.70, 72.18], 73.28)   # the recogniser dropped the stutter; timed from the vocal envelope
i = find("AND YOU'RE THE AD"); L[i]['end'] = 87.5
setw(find('THE AD BEFORE'), [87.5, 87.72, 87.95], 89.2)
i = find('No?'); L[i]['end'] = 177.4
setw(find('Oh.'), [182.55], 183.4)
i = find('System failure'); L[i]['end'] = 185.5
setw(find('D-D-D-D-D'), [185.66], 187.3)
setw(find('Mm.', 1), [405.6], 406.4)
i = find('...Knock knock'); setw(i, [432.72, 433.2], 435.6)
i = find('LET ME IN', 2); L[i]['end'] = 428.6
for a, b in zip(L, L[1:]):
    if a['end'] > b['start']: a['end'] = b['start']
json.dump(L, open(out, 'w'), indent=0)
print('lines', len(L))
