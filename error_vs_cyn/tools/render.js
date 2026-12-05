#!/usr/bin/env node
/* Frame renderer: drives src/index.html in headless Chromium and pipes JPEG frames to ffmpeg.
   node tools/render.js --out out/video.mp4 [--scale 1] [--workers 3] [--from s --to s] [--crf 18]
   node tools/render.js --sheet out/sheet.jpg --times 1,2.5,10 [--scale .5] [--cols 4]      (contact sheet for review)
   node tools/render.js --seq out/seq.jpg --from 10 --to 12 --step 0.125                    (motion strip)        */
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const { spawn, spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const has = k => process.argv.includes('--' + k);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
function serve() { return new Promise(res => { const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r); }); s.listen(0, '127.0.0.1', () => res(s)); }); }
async function openPage(browser, port, scale) {
  const pg = await browser.newPage({ viewport: { width: 800, height: 450 } });
  pg.on('pageerror', e => { console.error('PAGE ERROR:', e.message, '\n', (e.stack || '').split('\n').slice(0, 6).join('\n')); process.exitCode = 1; });
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('console:', m.text()); });
  await pg.goto(`http://127.0.0.1:${port}/src/index.html`);
  const info = await pg.evaluate(([s, gk]) => window.boot(s, { grain: gk }), [scale, parseFloat(arg('grain', '1'))]);
  return { pg, info };
}
const frameJpeg = async (pg, t, q) => Buffer.from((await pg.evaluate(([t, q]) => { window.__n = window.renderFrame(t); return window.grab(q); }, [t, q])).split(',')[1], 'base64');
(async () => {
  const server = await serve(); const port = server.address().port;
  const scale = parseFloat(arg('scale', '1'));
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  try {
    if (has('sheet') || has('seq')) {
      const { pg, info } = await openPage(browser, port, scale);
      let times;
      if (has('seq')) { const a = parseFloat(arg('from')), b = parseFloat(arg('to')), st = parseFloat(arg('step', '0.25')); times = []; for (let t = a; t < b - 1e-6; t += st) times.push(t); }
      else times = arg('times').split(',').map(Number);
      const song = !has('video-time');           // times are song-time by default
      const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'sheet-')); const names = [];
      for (let i = 0; i < times.length; i++) { const tv = song ? times[i] + info_pre(info) : times[i]; const b = await frameJpeg(pg, tv, 0.9); const f = path.join(dir, String(i).padStart(4, '0') + '.jpg'); fs.writeFileSync(f, b); names.push(await pg.evaluate(() => window.__n)); }
      const out = arg('sheet', arg('seq')); const cols = parseInt(arg('cols', String(Math.min(4, times.length)))); const rows = Math.ceil(times.length / cols);
      const label = has('nolabel') ? '' : `,drawtext=text='%{eif\\:n\\:d}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6`;
      const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(dir, '%04d.jpg'), '-vf', `scale=iw:ih${label},tile=${cols}x${rows}:padding=4`, '-frames:v', '1', '-q:v', '3', out], { stdio: 'inherit' });
      console.log('sheet', out, times.map((t, i) => `${i}:${t.toFixed(2)}s[${names[i]}]`).join(' '));
      fs.rmSync(dir, { recursive: true, force: true });
    } else {
      const out = arg('out', 'out/video.mp4'); const workers = parseInt(arg('workers', '3')); const crf = arg('crf', '18'); const q = parseFloat(arg('quality', '0.93'));
      const first = await openPage(browser, port, scale); const info = first.info;
      const f0 = Math.round(parseFloat(arg('from', '0')) * info.fps), f1 = Math.min(info.frames, Math.round(parseFloat(arg('to', String(info.duration))) * info.fps));
      const total = f1 - f0; const per = Math.ceil(total / workers); const tmp = fs.mkdtempSync(path.join(ROOT, 'out', '.seg-')); const t0 = Date.now(); let done = 0;
      const segs = await Promise.all([...Array(workers)].map(async (_, w) => {
        const a = f0 + w * per, b = Math.min(f1, a + per); if (a >= b) return null;
        const pg = w === 0 ? first.pg : (await openPage(browser, port, scale)).pg;
        const seg = path.join(tmp, `seg${w}.mp4`);
        const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', arg('preset', 'slow'), '-crf', crf, '-pix_fmt', 'yuv420p', '-g', '48', '-bf', '2', '-movflags', '+faststart', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
        for (let f = a; f < b; f++) { const buf = await frameJpeg(pg, f / info.fps, q); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); done++; if (done % 240 === 0) { const el = (Date.now() - t0) / 1000; console.log(`${done}/${total} frames  ${(done / el).toFixed(1)} fps  eta ${Math.round((total - done) / (done / el))}s`); } }
        ff.stdin.end(); await new Promise(r => ff.on('close', r)); return seg;
      }));
      const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, segs.filter(Boolean).map(s => `file '${s}'`).join('\n'));
      const audio = arg('audio', ''); const a = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list];
      if (audio) a.push('-ss', String(f0 / info.fps), '-i', audio, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest'); else a.push('-c', 'copy');
      a.push('-movflags', '+faststart', out); spawnSync('ffmpeg', a, { stdio: 'inherit' });
      fs.rmSync(tmp, { recursive: true, force: true });
      console.log(`wrote ${out}: ${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
function info_pre(info) { return info.pre; }
