// Rasterize twemoji SVGs (by emoji string) and custom SVG files to PNG with resvg.
const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs'), path = require('path');
let TW = path.join(__dirname, '../node_modules/@twemoji/svg');
try { TW = path.dirname(require.resolve('@twemoji/svg/package.json')); } catch (e) { /* fall back to the local path */ }
function cps(s) { return Array.from(s).map(c => c.codePointAt(0).toString(16)); }
function find(s) {
  let c = cps(s);
  let cands = [c.join('-'), c.filter(x => x !== 'fe0f').join('-')];
  for (const n of cands) { const p = path.join(TW, n + '.svg'); if (fs.existsSync(p)) return p; }
  return null;
}
const mode = process.argv[2];
if (mode === 'emoji') {
  const list = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const out = process.argv[4]; const size = parseInt(process.argv[5] || '320');
  fs.mkdirSync(out, { recursive: true });
  const map = {};
  for (const e of list) {
    const p = find(e);
    if (!p) { console.log('MISSING', e, cps(e).join('-')); continue; }
    const png = new Resvg(fs.readFileSync(p), { fitTo: { mode: 'width', value: size } }).render().asPng();
    const name = cps(e).filter(x => x !== 'fe0f').join('-') + '.png';
    fs.writeFileSync(path.join(out, name), png); map[e] = name;
  }
  fs.writeFileSync(path.join(out, 'map.json'), JSON.stringify(map));
  console.log('ok', Object.keys(map).length);
} else if (mode === 'svg') {
  // node raster.js svg in.svg out.png width
  const svg = fs.readFileSync(process.argv[3]);
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: parseInt(process.argv[5]) }, font: { loadSystemFonts: true, fontDirs: [path.join(__dirname, '../fonts')] } });
  fs.writeFileSync(process.argv[4], r.render().asPng());
} else if (mode === 'svgdir') {
  // node raster.js svgdir dir  (each foo.svg -> foo.png at its intrinsic size)
  const d = process.argv[3];
  for (const f of fs.readdirSync(d).filter(f => f.endsWith('.svg'))) {
    const r = new Resvg(fs.readFileSync(path.join(d, f)), { font: { loadSystemFonts: true, fontDirs: [path.join(__dirname, '../fonts')] } });
    fs.writeFileSync(path.join(d, f.replace('.svg', '.png')), r.render().asPng());
  }
  console.log('ok');
}
