#!/usr/bin/env node
/* Character model sheet: the code-drawn rigs side by side.   node tools/model_sheet.js out/model_sheet.jpg */
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
(async () => {
  const server = await new Promise(res => { const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }); s.listen(0, '127.0.0.1', () => res(s)); });
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const pg = await browser.newPage({ viewport: { width: 800, height: 450 } });
  pg.on('pageerror', e => { console.error('PAGE ERROR:', e.message); process.exitCode = 1; });
  await pg.goto(`http://127.0.0.1:${server.address().port}/src/index.html`);
  await pg.evaluate(() => window.boot(1, { grain: 0 }));
  const url = await pg.evaluate(() => {
    const c = CTX, t = 3.3; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    splitVoid(c, t, 1420, { rag: 60, chips: 16, glow: .9, gx: 1670, gy: 520 });
    const name = (s, sub, x, dark) => { txt(c, s, x, 930, { font: 'RubikMono', size: 34, fill: dark ? '#ffd21f' : '#0a0a0d' }); txt(c, sub, x, 976, { font: 'Mono', size: 24, fill: dark ? '#b8860b' : '#55555e' }); };
    const S = 1.0, Y = 870;
    shadow(c, 200, Y, 170); drawSans(c, { skin: 'error', x: 200, y: Y, s: S, t, armL: 'pocket', armR: 'pocket', glitch: .4, labels: 1, look: [.4, 0], talk: .2 });
    shadow(c, 520, Y, 170); drawSans(c, { skin: 'fresh', x: 520, y: Y, s: S, t, armL: 'hip', armR: 'shrug', handR: 'open', talk: .3, parasite: .6 });
    shadow(c, 850, Y, 170); drawSans(c, { skin: 'berry', x: 850, y: Y, s: S, t, armL: 'hip', armR: 'cheer', talk: .3, scarfL: 110 });
    shadow(c, 1180, Y, 170); drawSans(c, { skin: 'berror', x: 1180, y: Y, s: S, t, armL: 'down', armR: 'down', handL: 'open', handR: 'open', smile: 1, glitch: .5, labels: 1, scarfL: 110 });
    drawCyn(c, { x: 1670, y: Y + 10, s: 1.12, t, rim: '#6b4d1a', tent: .7, tentN: 6, eyes: 'x', tilt: .1, mouth: 'smile', look: [-.4, 0] });
    name('ERROR SANS', 'destroyer of AUs', 200); name('FRESH', 'the 90s parasite', 520); name('BLUEBERRY', 'Underswap Sans', 850); name('BLUEBERROR', 'Blueberry, corrupted', 1180); name('CYN', 'the Absolute Solver', 1670, true);
    txt(c, 'CHARACTER MODELS', 60, 70, { font: 'RubikMono', size: 44, fill: '#0a0a0d', align: 'left' }); txt(c, 'rigs drawn in code from the supplied reference images', 62, 118, { font: 'Mono', size: 26, fill: '#55555e', align: 'left' });
    return SC.toDataURL('image/jpeg', .93);
  });
  const out = process.argv[2] || 'out/model_sheet.jpg'; fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', out);
  await browser.close(); server.close();
})();
