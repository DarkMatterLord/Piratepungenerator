"""Scan the shot sources for emoji used as props and rasterise any that are missing (Twemoji, CC-BY 4.0)."""
import json, os, re, subprocess, sys, tempfile, shutil, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from rig import _NODE_PATH, _RASTER_JS
EM = re.compile('(?:[\U0001F1E6-\U0001F1FF]{2}|[←-⯿〰〽㊗㊙\U0001F000-\U0001FAFF][️\U0001F3FB-\U0001F3FF]?(?:‍[←-⯿\U0001F000-\U0001FAFF][️\U0001F3FB-\U0001F3FF]?)*)')
m = json.load(open(os.path.join(ROOT, 'emoji', 'map.json')))
need = set()
for f in glob.glob(os.path.join(ROOT, '*.py')):
    for e in EM.findall(open(f, encoding='utf8').read()):
        if not (e in m or e + '️' in m or e.replace('️', '') in m): need.add(e)
if not need: print('all emoji present'); sys.exit()
tmp = tempfile.mkdtemp(dir=os.path.join(ROOT, 'rigcache'))
json.dump(sorted(need), open(os.path.join(tmp, 'l.json'), 'w'))
env = dict(os.environ); env['NODE_PATH'] = _NODE_PATH
print(subprocess.run(['node', _RASTER_JS, 'emoji', os.path.join(tmp, 'l.json'), os.path.join(tmp, 'o'), '320'], capture_output=True, text=True, env=env).stdout)
m2 = json.load(open(os.path.join(tmp, 'o', 'map.json')))
for k, v in m2.items(): shutil.copy(os.path.join(tmp, 'o', v), os.path.join(ROOT, 'emoji', v)); m[k] = v
json.dump(m, open(os.path.join(ROOT, 'emoji', 'map.json'), 'w'), ensure_ascii=False)
shutil.rmtree(tmp)
print('added', len(m2), ' '.join(m2))
