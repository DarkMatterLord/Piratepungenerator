// ===== comic panels: backgrounds, compositions, balloons, panel builder =====
const PW = 560, PH = 470;
const FLOOR = 372;
const BAL_FONT = "700 24px 'Comic Neue', 'Comic Sans MS', sans-serif";

const BG = {
  living: (o = {}) => `<rect width="${PW}" height="${FLOOR}" fill="url(#pWall)"/><rect y="${FLOOR}" width="${PW}" height="${PH - FLOOR}" fill="url(#pFloor)"/>
    <path d="M0,${FLOOR} L${PW},${FLOOR}" ${ink(4)}/><rect y="${FLOOR - 14}" width="${PW}" height="14" fill="#fff6df" ${ink(2.4)}/>
    ${o.window ? PROP.window(o.window, 120) : ''}${o.picture ? `<g transform="translate(${o.picture},104)"><rect x="-46" y="-36" width="92" height="72" fill="#c59b2e" ${ink(3)}/><rect x="-34" y="-24" width="68" height="48" fill="#9fd4ff"/><path d="M-30,20 L-10,-4 L6,12 L16,2 L32,20Z" fill="#4fae6a"/></g>` : ''}`,
  kitchen: () => `<rect width="${PW}" height="${FLOOR}" fill="url(#pWallBlue)"/><rect y="${FLOOR}" width="${PW}" height="${PH - FLOOR}" fill="url(#pTile)"/>
    <path d="M0,${FLOOR} L${PW},${FLOOR}" ${ink(4)}/>
    <rect x="300" y="60" width="240" height="90" fill="#e9c27a" ${ink(3)}/><path d="M420,60 L420,150" ${ink(3)}/><circle cx="408" cy="105" r="5" fill="${CC.ink}"/><circle cx="432" cy="105" r="5" fill="${CC.ink}"/>`,
  bedroom: () => `<rect width="${PW}" height="${FLOOR}" fill="url(#pWallPink)"/><rect y="${FLOOR}" width="${PW}" height="${PH - FLOOR}" fill="#b98ac9"/><path d="M0,${FLOOR} L${PW},${FLOOR}" ${ink(4)}/>
    ${PROP.window(440, 120, 120, 110, '#26306a')}<circle cx="470" cy="96" r="16" fill="#fff59a"/>`,
  plain: (c = '#7fc8f8', dots = 'pDots') => `<rect width="${PW}" height="${PH}" fill="${c}"/><rect width="${PW}" height="${PH}" fill="url(#${dots})"/>`,
  outdoor: () => `<rect width="${PW}" height="${PH}" fill="#8fd3ff"/><circle cx="470" cy="80" r="44" fill="#ffe35a" ${ink(3)}/>
    <path d="M30,90 C40,60 90,60 100,84 C120,74 150,86 146,104 L24,104 C10,104 14,88 30,90Z" fill="#fff" ${ink(2.6)}/>
    <rect y="${FLOOR - 10}" width="${PW}" height="${PH - FLOOR + 10}" fill="#6cc24a"/><path d="M0,${FLOOR - 10} L${PW},${FLOOR - 10}" ${ink(4)}/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 48},${FLOOR - 10} L${i * 48},${FLOOR - 80} L${i * 48 + 18},${FLOOR - 96} L${i * 48 + 36},${FLOOR - 80} L${i * 48 + 36},${FLOOR - 10}" fill="#fff" ${ink(2.4)}/>`).join('')}
    <path d="M0,${FLOOR - 60} L${PW},${FLOOR - 60} M0,${FLOOR - 34} L${PW},${FLOOR - 34}" ${ink(3)}/>`,
  night: () => `<rect width="${PW}" height="${PH}" fill="#1f2a5a"/><rect width="${PW}" height="${PH}" fill="url(#pDotsBlue)"/>
    <circle cx="460" cy="90" r="40" fill="#fff59a" ${ink(3)}/>${[[80, 60], [200, 120], [330, 50], [520, 200], [40, 220]].map(([x, y]) => PROP.sparkle(x, y, 0.5, '#fff')).join('')}`,
  stage: () => `<rect width="${PW}" height="${PH}" fill="#2a1430"/><path d="M180,0 L380,0 L520,${PH} L40,${PH}Z" fill="#fff59a" opacity=".45"/>
    <path d="M0,0 C60,60 40,200 70,${PH} L0,${PH}Z M${PW},0 C${PW - 60},60 ${PW - 40},200 ${PW - 70},${PH} L${PW},${PH}Z" fill="#c0263a" ${ink(3)}/>
    <rect y="${FLOOR + 30}" width="${PW}" height="${PH - FLOOR}" fill="#8a5a2a" ${ink(3)}/>`,
  burst: (c = '#ffd22e', c2 = '#ff9a2e') => `<rect width="${PW}" height="${PH}" fill="${c}"/>${PROP.rays(PW / 2, PH / 2 + 30, 18, 20, 700, c2)}`,
  void: () => `<rect width="${PW}" height="${PH}" fill="#ffffff"/>`,
  garden: () => BG.outdoor(),
};

// ---- balloons ----
function balloonParts(text, kind, o = {}) {
  const font = o.font || BAL_FONT; const size = o.size || 24; const lh = Math.round(size * 1.22);
  const maxW = o.maxW || PW - 90;
  const lines = wrapBalanced(String(text).toUpperCase(), font, maxW);
  const tw = Math.max(...lines.map((l) => Measure.w(l, font)), 30);
  const padX = kind === 'think' ? 30 : 24, padY = kind === 'think' ? 18 : 14;
  const w = tw + padX * 2, h = lines.length * lh + padY * 2;
  return { lines, w, h, lh, size, padX, padY, font };
}
function roundRectPts(x, y, w, h, r, step) {
  const pts = []; r = Math.min(r, h / 2, w / 2);
  const per = 2 * (w - 2 * r) + 2 * (h - 2 * r) + TAU * r; const n = Math.max(8, Math.round(per / step));
  for (let i = 0; i < n; i++) {
    let d = (i / n) * per;
    const segs = [w - 2 * r, Math.PI / 2 * r, h - 2 * r, Math.PI / 2 * r, w - 2 * r, Math.PI / 2 * r, h - 2 * r, Math.PI / 2 * r];
    let k = 0; while (k < 8 && d > segs[k]) { d -= segs[k]; k++; }
    k = k % 8;
    let px, py;
    if (k === 0) { px = x + r + d; py = y; }
    else if (k === 1) { const a = -Math.PI / 2 + d / r; px = x + w - r + Math.cos(a) * r; py = y + r + Math.sin(a) * r; }
    else if (k === 2) { px = x + w; py = y + r + d; }
    else if (k === 3) { const a = d / r; px = x + w - r + Math.cos(a) * r; py = y + h - r + Math.sin(a) * r; }
    else if (k === 4) { px = x + w - r - d; py = y + h; }
    else if (k === 5) { const a = Math.PI / 2 + d / r; px = x + r + Math.cos(a) * r; py = y + h - r + Math.sin(a) * r; }
    else if (k === 6) { px = x; py = y + h - r - d; }
    else { const a = Math.PI + d / r; px = x + r + Math.cos(a) * r; py = y + r + Math.sin(a) * r; }
    pts.push([px, py]);
  }
  return pts;
}
// returns {svg, words:count}; words are <tspan class="w"> for reveal
function balloonSVG(text, kind, cx, top, tail, o = {}) {
  const B = balloonParts(text, kind, o);
  const x0 = clamp(cx - B.w / 2, 10, (o.panelW || PW) - B.w - 10), y0 = top;
  let shape = '';
  if (kind === 'think') {
    const pts = roundRectPts(x0 + 8, y0 + 8, B.w - 16, B.h - 16, 40, 30);
    const r = 19;
    shape += `<g ${ink(3.2)} fill="#fff">${pts.map((p) => `<circle cx="${fx1(p[0])}" cy="${fx1(p[1])}" r="${r}"/>`).join('')}</g>`;
    shape += `<g fill="#fff">${pts.map((p) => `<circle cx="${fx1(p[0])}" cy="${fx1(p[1])}" r="${r - 1.8}"/>`).join('')}<rect x="${x0 + 8}" y="${y0 + 8}" width="${B.w - 16}" height="${B.h - 16}" rx="30"/></g>`;
    if (tail) {
      const bx = clamp(tail[0], x0 + 40, x0 + B.w - 40), by = y0 + B.h + 10;
      const dx = tail[0] - bx, dy = tail[1] - by; const L = Math.hypot(dx, dy) || 1;
      const reach = Math.max(10, Math.min(L - 40, 110));
      [[0.28, 11], [0.62, 7.5], [0.95, 5]].forEach(([f, rr]) => {
        shape += `<circle cx="${fx1(bx + dx / L * reach * f)}" cy="${fx1(by + dy / L * reach * f)}" r="${rr}" fill="#fff" ${ink(2.8)}/>`;
      });
    }
  } else if (kind === 'say' || kind === 'shout') {
    const r = Math.min(B.h / 2, 46);
    let tailSvg = '';
    if (tail) {
      const bx = clamp(tail[0], x0 + 34, x0 + B.w - 34), by = y0 + B.h - 4;
      tailSvg = `<path d="M${bx - 14},${by} L${tail[0]},${tail[1]} L${bx + 12},${by}Z" fill="#fff" ${ink(3.2)}/>`;
      shape += tailSvg;
      shape += `<rect x="${x0}" y="${y0}" width="${B.w}" height="${B.h}" rx="${r}" fill="#fff" ${ink(3.2)}/>`;
      shape += `<path d="M${bx - 12},${by - 2} L${tail[0] - (tail[0] - bx) * 0.15},${by + 10} L${bx + 10},${by - 2}Z" fill="#fff"/>`;
    } else shape += `<rect x="${x0}" y="${y0}" width="${B.w}" height="${B.h}" rx="${r}" fill="#fff" ${ink(3.2)}/>`;
    if (kind === 'shout') shape = `<g transform="translate(${x0 + B.w / 2},${y0 + B.h / 2}) scale(1.04)"><g transform="translate(${-(x0 + B.w / 2)},${-(y0 + B.h / 2)})">${shape}</g></g>`;
  } else if (kind === 'cap') {
    shape += `<rect x="${x0}" y="${y0}" width="${B.w}" height="${B.h}" fill="#fff59a" ${ink(3)}/>`;
  }
  let t = `<text font-family="'Comic Neue','Comic Sans MS',sans-serif" font-weight="700" font-size="${B.size}" text-anchor="middle" fill="${CC.ink}" letter-spacing=".4">`;
  let wi = 0;
  B.lines.forEach((ln, i) => {
    const words = ln.split(' ');
    t += `<tspan x="${fx1(x0 + B.w / 2)}" y="${fx1(y0 + B.padY + B.size * 0.86 + i * B.lh)}">`;
    words.forEach((w, j) => { t += `<tspan class="w" data-i="${wi++}">${esc(w)}${j < words.length - 1 ? ' ' : ''}</tspan>`; });
    t += '</tspan>';
  });
  t += '</text>';
  return { svg: `<g class="bal">${shape}${t}</g>`, words: wi, box: [x0, y0, B.w, B.h] };
}

// ---- compositions (return art markup + where the cat's head is) ----
function headOf(o) {
  const s = o.s || 1, x = o.x || 0, y = o.y || 0, f = o.flip ? -1 : 1;
  const off = { sit: [0, -184], stand: [0, -204], lounge: [0, -184], lie: [-100, -62], back: [-96, -52], flat: [-120, -40], curl: [-70, -64] }[o.pose || 'sit'];
  return [x + off[0] * s * f, y + off[1] * s];
}
const COMP = {
  // cat lounging in the armchair, centred
  chair(expr = 'smug', o = {}) {
    const cx = o.cx ?? 280, c = o.chair || '#c0463a';
    const co = { x: cx, y: FLOOR + 24, s: 0.98, pose: 'sit', expr, armL: o.armL ?? [36, 50], armR: o.armR ?? [36, 50], held: o.held, tilt: o.tilt || 0, anim: o.anim, exprO: o.exprO };
    return { art: PROP.armchair(cx, FLOOR + 74, 1, c) + cat(co) + PROP.armchairFront(cx, FLOOR + 74, 1, c), head: headOf(co) };
  },
  sit(x, expr, o = {}) { const co = { x, y: o.y ?? FLOOR + 70, s: o.s ?? 1, pose: 'sit', expr, ...o }; return { art: cat(co), head: headOf(co) }; },
  stand(x, expr, o = {}) { const co = { x, y: o.y ?? FLOOR + 70, s: o.s ?? 1, pose: 'stand', expr, ...o }; return { art: cat(co), head: headOf(co) }; },
  lie(x, expr, o = {}) { const co = { x, y: o.y ?? FLOOR + 74, s: o.s ?? 0.95, pose: 'lie', expr, ...o }; return { art: cat(co), head: headOf(co) }; },
  pose(p, x, expr, o = {}) { const co = { x, y: o.y ?? FLOOR + 74, s: o.s ?? 0.95, pose: p, expr, ...o }; return { art: cat(co), head: headOf(co) }; },
};

// ---- build a panel <g> (in panel units), returns {g, setProgress(p)} ----
function buildPanel(parent, def, text, x, y) {
  const w = PW * (def.w || 1), h = PH;
  const id = uid('pc');
  const g = grp(parent, { transform: `translate(${x},${y})`, class: 'panel' });
  const bgFn = def.bg && BG[def.bg[0]] ? BG[def.bg[0]] : BG.plain;
  const bgArgs = def.bg ? def.bg.slice(1) : [];
  let art = typeof def.art === 'function' ? def.art() : def.art || {};
  if (typeof art === 'string') art = { art };
  const scaleW = w / PW;
  let inner = `<clipPath id="${id}"><rect width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`;
  inner += `<g transform="scale(${scaleW},1)">${bgFn(...bgArgs)}</g>`;
  inner += `<g class="art">${art.art || ''}</g>`;
  let words = 0;
  const kind = def.kind || 'think';
  if (text && kind !== 'none') {
    const tail = def.tail || art.head || [w / 2, h * 0.6];
    const tailPt = def.tail ? def.tail : [tail[0], tail[1] - 70];
    const B = balloonSVG(text, kind, def.bx ?? w / 2, def.by ?? 14, kind === 'cap' ? null : tailPt, { panelW: w, size: def.fs || 24, maxW: def.maxW || Math.min(w - 90, 520) });
    inner += B.svg.replace('<g class="bal">', '<g class="bal main">'); words = B.words;
  }
  if (def.say) for (const sy of def.say) inner += balloonSVG(sy.t, sy.k || 'say', sy.x, sy.y, sy.tail, { panelW: w, size: sy.fs || 22, maxW: sy.maxW || 260 }).svg;
  if (def.over) inner += def.over;
  inner += '</g>';
  inner += `<rect width="${w}" height="${h}" fill="none" stroke="${CC.ink}" stroke-width="6"/>`;
  g.innerHTML = inner;
  const ws = Array.from(g.querySelectorAll('.bal.main tspan.w'));
  const bal = g.querySelector('.bal.main');
  const setProgress = (p, k) => {
    const n = ws.length; const shown = k != null ? k : Math.ceil(clamp(p / 0.82, 0, 1) * n);
    ws.forEach((t, i) => t.setAttribute('opacity', i < shown ? 1 : 0));
  };
  setProgress(0);
  return { g, w, h, setProgress, bal, words };
}
