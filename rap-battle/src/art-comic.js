// ===== newspaper-strip art: the original ginger couch cat, supporting cast, props, balloons =====
// Everything here returns SVG markup strings in "panel units" (a panel is 560 x 470).
const CC = {
  ink: '#151210', fur: '#f59a23', furD: '#d97a12', white: '#fffaf0', cream: '#fbe7c0', nose: '#f27c98',
  pink: '#f6a7b8', lw: 3.4,
};
const ink = (w = CC.lw) => `stroke="${CC.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ellipse region above a (tilted) lid line, as a polygon path, for comic eyelids
function lidPath(cx, cy, rx, ry, lid, tilt) {
  if (lid <= 0.001) return '';
  const y0 = cy - ry + lid * 2 * ry; const k = Math.tan(tilt * Math.PI / 180);
  const lineY = (x) => y0 + k * (x - cx);
  const N = 60; const pts = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  const above = pts.map((p) => p[1] <= lineY(p[0]));
  if (above.every(Boolean)) return `M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy}Z`;
  let start = above.findIndex((v, i) => v && !above[(i - 1 + N) % N]);
  if (start < 0) return '';
  const poly = [];
  const inter = (p, q) => { // intersection of segment p-q with lid line
    const f = (p[1] - lineY(p[0])) / ((p[1] - lineY(p[0])) - (q[1] - lineY(q[0])));
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  };
  poly.push(inter(pts[(start - 1 + N) % N], pts[start]));
  let i = start;
  while (above[i]) { poly.push(pts[i]); i = (i + 1) % N; if (i === start) break; }
  poly.push(inter(pts[(i - 1 + N) % N], pts[i]));
  return 'M' + poly.map((p) => fx1(p[0]) + ',' + fx1(p[1])).join('L') + 'Z';
}

// ---- the couch cat's head (centred at 0,0; ~170 wide) ----
const CAT_EXPR = {
  smug: { lid: 0.5, tilt: 8, px: 0, py: 0, m: 'smirk' },
  bored: { lid: 0.58, tilt: 0, m: 'flat' },
  deadpan: { lid: 0.52, tilt: 0, m: 'flat', px: 0, py: 1 },
  sleepy: { lid: 0.7, tilt: 4, m: 'flat' },
  sleep: { lid: 1, m: 'flat', zzz: 1 },
  content: { closedArc: 1, m: 'smile' },
  happy: { lid: 0.1, m: 'grin' },
  wide: { lid: 0, ps: 0.8, m: 'o' },
  shock: { lid: 0, ps: 0.55, m: 'open', sweat: 1 },
  annoyed: { lid: 0.5, tilt: -14, m: 'frown' },
  angry: { lid: 0.35, tilt: -22, m: 'frown', mark: 1 },
  yell: { lid: 0.3, tilt: -12, m: 'yell' },
  yawn: { closedArc: 1, m: 'yawn' },
  snicker: { closedArc: 1, m: 'snicker' },
  grin: { lid: 0.45, tilt: 10, m: 'grin' },
  starry: { lid: 0, star: 1, m: 'drool' },
  sad: { lid: 0.42, tilt: 16, m: 'frown', tear: 1 },
  chew: { lid: 0.35, tilt: 6, m: 'chew' },
  wink: { lid: 0.45, wink: 1, m: 'smirk' },
  squint: { lid: 0.72, tilt: -6, m: 'flat' },
  scared: { lid: 0, ps: 0.45, m: 'wavy', sweat: 1 },
  loving: { closedArc: 1, m: 'smile', blush: 1 },
  shh: { lid: 0.5, tilt: 8, m: 'smirk', side: 1 },
};

function catHead(exprName = 'smug', o = {}) {
  const e = { lid: 0.5, tilt: 0, px: 0, py: 0, ps: 1, ...(CAT_EXPR[exprName] || {}), ...o };
  const I = ink(), thin = ink(2);
  const F = CC.fur;
  let s = '';
  // ears (left ear has a notch)
  s += `<path d="M30,-48 C40,-72 52,-86 62,-90 C68,-74 70,-52 66,-30Z" fill="${F}" ${I}/>
        <path d="M38,-48 C46,-64 54,-74 60,-76 C63,-64 64,-50 62,-38Z" fill="${CC.pink}"/>
        <path d="M-30,-48 C-40,-72 -52,-86 -62,-90 C-64,-82 -66,-78 -60,-74 C-67,-70 -69,-62 -68,-52 C-70,-44 -68,-36 -66,-30Z" fill="${F}" ${I}/>
        <path d="M-38,-48 C-46,-64 -54,-74 -58,-74 C-62,-64 -63,-50 -62,-38Z" fill="${CC.pink}"/>`;
  // head with cheek ruffs
  s += `<path d="M0,-56 C30,-58 58,-48 68,-26 C76,-8 78,4 86,12 L75,17 L84,29 L68,32 C56,46 32,56 0,56 C-32,56 -56,46 -68,32 L-84,29 L-75,17 L-86,12 C-78,4 -76,-8 -68,-26 C-58,-48 -30,-58 0,-56Z" fill="${F}" ${I}/>`;
  // tabby M on forehead + temple stripes
  s += `<path d="M-21,-49 L-14,-40 L-7,-50 M7,-50 L14,-40 L21,-49 M0,-55 L0,-46" fill="none" ${ink(3)}/>
        <path d="M72,-12 L58,-8 M77,2 L62,2 M-72,-12 L-58,-8 M-77,2 L-62,2" fill="none" ${ink(3)}/>`;
  // tuft
  s += `<path d="M-2,-56 C-10,-70 4,-82 12,-72 C16,-66 8,-60 6,-66" fill="none" ${ink(3)}/>`;
  // eyes
  const eye = (cx) => {
    const cy = -14, rx = 16, ry = 19;
    let t = '';
    if (e.closedArc) return `<path d="M${cx - 14},${cy + 2} C${cx - 6},${cy - 8} ${cx + 6},${cy - 8} ${cx + 14},${cy + 2}" fill="none" ${ink(3.4)}/>`;
    if (e.wink && cx < 0) return `<path d="M${cx - 14},${cy + 2} C${cx - 6},${cy + 8} ${cx + 6},${cy + 8} ${cx + 14},${cy + 2}" fill="none" ${ink(3.4)}/>`;
    t += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>`;
    if (e.star) {
      t += `<path d="M${cx},${cy - 12} L${cx + 4},${cy - 3} L${cx + 13},${cy - 2} L${cx + 6},${cy + 4} L${cx + 8},${cy + 13} L${cx},${cy + 8} L${cx - 8},${cy + 13} L${cx - 6},${cy + 4} L${cx - 13},${cy - 2} L${cx - 4},${cy - 3}Z" fill="#ffd22e" ${ink(1.6)}/>`;
    } else {
      const lidY = cy - ry + e.lid * 2 * ry;
      const side = e.side ? 7 : 0;
      const pyy = Math.max(lidY + 5, cy - 3) + e.py * 4;
      t += `<ellipse cx="${cx + e.px * 6 + side + (cx > 0 ? -3 : 3)}" cy="${pyy}" rx="${4.6 * e.ps}" ry="${5.6 * e.ps}" fill="${CC.ink}"/>`;
    }
    const tilt = cx > 0 ? e.tilt : -e.tilt;
    const lp = lidPath(cx, cy, rx, ry, e.lid, tilt);
    if (lp && !e.star) {
      t += `<path d="${lp}" fill="${F}"/>`;
      const y0 = cy - ry + e.lid * 2 * ry; const k = Math.tan(tilt * Math.PI / 180);
      if (e.lid < 0.99) t += `<path d="M${cx - rx - 1},${fx1(y0 + k * (-rx - 1))} L${cx + rx + 1},${fx1(y0 + k * (rx + 1))}" ${ink(3)}/>`;
    }
    t += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${ink(3)}/>`;
    if (e.lid >= 0.99) t += `<path d="M${cx - 14},${cy + 4} C${cx - 6},${cy + 9} ${cx + 6},${cy + 9} ${cx + 14},${cy + 4}" fill="none" ${ink(2.6)}/>`;
    return t;
  };
  s += eye(-21) + eye(21);
  // muzzle
  s += `<path d="M-32,12 C-34,-2 -16,-6 0,4 C16,-6 34,-2 32,12 C32,28 16,36 0,32 C-16,36 -32,28 -32,12Z" fill="${CC.white}" ${thin}/>`;
  s += `<g fill="${CC.ink}"><circle cx="-20" cy="12" r="1.6"/><circle cx="-14" cy="19" r="1.6"/><circle cx="-23" cy="20" r="1.6"/><circle cx="20" cy="12" r="1.6"/><circle cx="14" cy="19" r="1.6"/><circle cx="23" cy="20" r="1.6"/></g>`;
  // mouth
  const M = {
    smirk: `<path d="M0,10 L0,17 M-12,19 C-6,23 -2,21 0,17 C3,22 10,22 16,14" fill="none" ${ink(2.6)}/>`,
    flat: `<path d="M0,10 L0,17 M-10,20 C-6,22 -2,20 0,17 C2,20 6,22 10,20" fill="none" ${ink(2.6)}/>`,
    smile: `<path d="M0,10 L0,17 M-14,17 C-8,26 -2,24 0,17 C2,24 8,26 14,17" fill="none" ${ink(2.6)}/>`,
    frown: `<path d="M0,10 L0,17 M-12,26 C-6,19 6,19 12,26" fill="none" ${ink(2.6)}/>`,
    grin: `<path d="M0,10 L0,16 M-22,16 C-14,40 14,40 22,16 C10,22 -10,22 -22,16Z" fill="#7a1c22" ${ink(2.4)}/><path d="M-17,19 C-8,23 8,23 17,19 L15,24 C6,27 -6,27 -15,24Z" fill="#fff"/>`,
    o: `<path d="M0,10 L0,16" ${ink(2.4)}/><ellipse cx="0" cy="24" rx="6" ry="7" fill="#7a1c22" ${ink(2.4)}/>`,
    open: `<path d="M0,10 L0,15" ${ink(2.4)}/><path d="M-14,18 C-14,40 14,40 14,18 C6,22 -6,22 -14,18Z" fill="#7a1c22" ${ink(2.4)}/><path d="M-7,32 C-3,28 3,28 7,32" fill="${CC.pink}"/>`,
    yell: `<path d="M-22,14 C-24,56 24,56 22,14 C10,20 -10,20 -22,14Z" fill="#7a1c22" ${ink(2.6)}/><path d="M-12,40 C-6,34 6,34 12,40 C8,46 -8,46 -12,40Z" fill="${CC.pink}"/><path d="M-18,17 L-14,24 L-10,18 M18,17 L14,24 L10,18" fill="#fff" ${ink(1.2)}/>`,
    yawn: `<path d="M-26,12 C-30,64 30,64 26,12 C12,20 -12,20 -26,12Z" fill="#7a1c22" ${ink(2.6)}/><path d="M-14,44 C-6,36 6,36 14,44 C10,52 -10,52 -14,44Z" fill="${CC.pink}"/><path d="M-22,15 L-18,23 L-14,17 M22,15 L18,23 L14,17" fill="#fff" ${ink(1.2)}/>`,
    snicker: `<path d="M0,10 L0,15 M-14,20 C-6,28 6,28 14,20" fill="none" ${ink(2.6)}/>`,
    chew: `<path d="M0,10 L0,16 M-14,22 C-10,18 -6,26 -2,21 C2,16 6,26 10,20 L14,22" fill="none" ${ink(2.6)}/>`,
    drool: `<path d="M0,10 L0,16 M-14,18 C-8,30 8,30 14,18" fill="none" ${ink(2.6)}/><path d="M9,25 C10,32 8,38 11,40 C14,38 12,32 11,26" fill="#bfefff" ${ink(1.4)}/>`,
    wavy: `<path d="M0,10 L0,16 M-14,24 C-10,20 -6,28 -2,24 C2,20 6,28 10,24 L14,22" fill="none" ${ink(2.6)}/>`,
  };
  s += `<path d="M-7,3 C-5,0 5,0 7,3 C6,8 3,10 0,11 C-3,10 -6,8 -7,3Z" fill="${CC.nose}" ${ink(2)}/>`;
  s += e.m === 'none' ? '' : (M[e.m] || M.flat);
  // whiskers
  s += `<path d="M30,10 L74,2 M32,17 L78,18 M30,24 L72,34 M-30,10 L-74,2 M-32,17 L-78,18 M-30,24 L-72,34" fill="none" ${ink(1.6)}/>`;
  if (e.sweat) s += `<path d="M70,-44 C76,-34 78,-26 74,-21 C70,-17 64,-20 65,-26 C66,-32 68,-38 70,-44Z" fill="#bfefff" ${ink(1.8)}/>`;
  if (e.mark) s += `<path d="M44,-66 l8,8 m-8,0 l8,-8 M58,-74 l6,6 m-6,0 l6,-6" ${ink(2.6)}/>`;
  if (e.tear) s += `<path d="M-30,6 C-28,14 -26,18 -29,22 C-32,24 -35,21 -34,17 C-33,13 -31,10 -30,6Z" fill="#bfefff" ${ink(1.6)}/>`;
  if (e.blush) s += `<ellipse cx="-44" cy="16" rx="10" ry="6" fill="${CC.pink}" opacity=".8"/><ellipse cx="44" cy="16" rx="10" ry="6" fill="${CC.pink}" opacity=".8"/>`;
  if (e.zzz) s += zzz(64, -70);
  return s;
}

function zzz(x, y, size = 30) {
  return `<g transform="translate(${x},${y})"><g class="zzz"><text font-family="Bangers,Comic Neue,sans-serif" font-size="${size}" fill="${CC.ink}">Z</text></g>
    <g class="zzz d2"><text x="10" y="-8" font-family="Bangers,Comic Neue,sans-serif" font-size="${size * 0.8}" fill="${CC.ink}">Z</text></g>
    <g class="zzz d3"><text x="18" y="-16" font-family="Bangers,Comic Neue,sans-serif" font-size="${size * 0.65}" fill="${CC.ink}">Z</text></g></g>`;
}

// limb helper: capsule from (x1,y1) to (x2,y2) with fur colour and a white paw at the end
function limb(x1, y1, x2, y2, w = 26, paw = true, fill = CC.fur) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1; const nx = -dy / L * w / 2, ny = dx / L * w / 2;
  const ux = dx / L, uy = dy / L;
  let s = `<path d="M${fx1(x1 + nx)},${fx1(y1 + ny)} L${fx1(x2 + nx)},${fx1(y2 + ny)} A${w / 2},${w / 2} 0 0 0 ${fx1(x2 - nx)},${fx1(y2 - ny)} L${fx1(x1 - nx)},${fx1(y1 - ny)}Z" fill="${fill}" ${ink()}/>`;
  if (paw) {
    const px = x2 + ux * 2, py = y2 + uy * 2;
    s += `<circle cx="${fx1(px)}" cy="${fx1(py)}" r="${w * 0.56}" fill="${CC.white}" ${ink()}/>`;
    s += `<path d="M${fx1(px + ux * w * 0.56 - nx * 0.35)},${fx1(py + uy * w * 0.56 - ny * 0.35)} L${fx1(px + ux * w * 0.2 - nx * 0.3)},${fx1(py + uy * w * 0.2 - ny * 0.3)} M${fx1(px + ux * w * 0.56 + nx * 0.35)},${fx1(py + uy * w * 0.56 + ny * 0.35)} L${fx1(px + ux * w * 0.2 + nx * 0.3)},${fx1(py + uy * w * 0.2 + ny * 0.3)}" ${ink(2)}/>`;
  }
  return s;
}
function catTail(x, y, pts, swish) {
  const P = pts.map((p) => [x + p[0], y + p[1]]);
  const d = taper(P, 26, 16, 6);
  let s = `<path d="${d}" fill="${CC.fur}" ${ink()}/>`;
  const c = catmull(P, 6); const n = c.length;
  for (const f of [0.35, 0.55, 0.75, 0.92]) {
    const i = Math.floor(f * (n - 1)); const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; const w = lerp(13, 8, f);
    s += `<path d="M${fx1(c[i][0] - dy / L * w)},${fx1(c[i][1] + dx / L * w)} L${fx1(c[i][0] + dy / L * w * 0.2)},${fx1(c[i][1] - dx / L * w * 0.2)}" ${ink(3.2)}/>`;
  }
  return swish ? `<g class="swish">${s}</g>` : s;
}

// ---- full cat figure. origin = ground under the cat, ~230 units tall at s=1 ----
// pose: sit | stand | lie | back | flat | curl | lounge ; arms: {l:[angle,len], r:[...]} (angles in deg, 0 = down, + = outward)
function cat(o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, rot = 0, pose = 'sit', expr = 'smug', tilt = 0, anim = 'breathe', exprO = {} } = o;
  let b = '';
  const head = (hx, hy, hs = 1) => `<g transform="translate(${hx},${hy}) rotate(${tilt}) scale(${hs})">${catHead(expr, exprO)}</g>`;
  const armL = o.armL ?? [24, 54], armR = o.armR ?? [24, 54];
  const arm = (sx, sy, a, len, side) => {
    const r = a * Math.PI / 180; const ex = sx + side * Math.sin(r) * len, ey = sy + Math.cos(r) * len;
    return { svg: limb(sx, sy, ex, ey, 25), ex, ey };
  };
  const stripes = (cx, top, bot, w) => {
    let t = '';
    for (let yy = top; yy < bot; yy += 26) t += `<path d="M${cx - w},${yy} L${cx - w + 18},${yy + 4} M${cx + w},${yy} L${cx + w - 18},${yy + 4}" ${ink(3.2)}/>`;
    return t;
  };
  let hands = {};
  if (pose === 'sit' || pose === 'stand' || pose === 'lounge') {
    const st = pose === 'stand';
    const bodyTop = st ? -158 : -138, belly = st ? 66 : 74;
    if (!o.noTail) b += catTail(0, 0, st ? [[30, -40], [86, -40], [112, -80], [104, -130]] : [[50, -14], [104, -18], [130, -52], [122, -96]], anim !== 'none');
    if (st) {
      const lL = o.legL ?? 0, lR = o.legR ?? 0;
      const leg = (side, a) => { const r = a * Math.PI / 180; const sx = side * 30, sy = -44; const ex = sx + side * Math.sin(r) * 34, ey = sy + Math.cos(r) * 34;
        return `<path d="M${sx - 14},${sy} L${ex - 14},${ey} L${ex + 14},${ey} L${sx + 14},${sy}Z" fill="${CC.fur}" ${ink()}/>` +
          `<ellipse cx="${fx1(ex + side * 12)}" cy="${fx1(ey + 2)}" rx="27" ry="13" fill="${CC.white}" ${ink()} transform="rotate(${fx1(side * a * 0.6)},${fx1(ex)},${fx1(ey)})"/>`; };
      b += leg(-1, lL) + leg(1, lR);
    }
    b += `<path d="M-40,${bodyTop} C-60,${bodyTop + 30} -${belly},-80 -${belly},-44 C-${belly},-12 -50,0 0,0 C50,0 ${belly},-12 ${belly},-44 C${belly},-80 60,${bodyTop + 30} 40,${bodyTop}Z" fill="${CC.fur}" ${ink()}/>`;
    b += stripes(0, bodyTop + 36, -30, belly - 2);
    b += `<path d="M-30,${bodyTop + 4} C-34,${bodyTop + 40} -22,${bodyTop + 66} -10,${bodyTop + 60} L-4,${bodyTop + 70} L4,${bodyTop + 60} L12,${bodyTop + 68} C26,${bodyTop + 60} 36,${bodyTop + 36} 30,${bodyTop + 4}Z" fill="${CC.white}" ${ink(2.4)}/>`;
    if (!st) b += `<ellipse cx="-34" cy="-6" rx="30" ry="14" fill="${CC.white}" ${ink()}/><ellipse cx="34" cy="-6" rx="30" ry="14" fill="${CC.white}" ${ink()}/><path d="M-52,-8 L-50,0 M-42,-6 L-41,2 M52,-8 L50,0 M42,-6 L41,2" ${ink(2)}/>`;
    const a1 = arm(-44, bodyTop + 30, armL[0], armL[1], -1), a2 = arm(44, bodyTop + 30, armR[0], armR[1], 1);
    hands = { l: [a1.ex, a1.ey], r: [a2.ex, a2.ey] };
    const armsFront = a1.svg + a2.svg;
    b += head(0, bodyTop - 46);
    if (o.under) b += o.under(hands);
    b += armsFront;
    if (o.held) b += o.held(hands);
    b = `<g class="${anim === 'none' ? '' : anim}">${b}</g>`;
  } else if (pose === 'lie') {
    b += catTail(0, 0, [[110, -30], [170, -40], [200, -20], [230, -30]], anim !== 'none');
    b += `<path d="M-90,-80 C-60,-110 80,-110 130,-70 C160,-44 150,-4 120,0 L-80,0 C-110,-4 -116,-54 -90,-80Z" fill="${CC.fur}" ${ink()}/>`;
    for (let xx = -20; xx < 130; xx += 30) b += `<path d="M${xx},-102 L${xx + 4},-84" ${ink(3.2)}/>`;
    b += `<ellipse cx="140" cy="-4" rx="30" ry="12" fill="${CC.white}" ${ink()}/><ellipse cx="70" cy="-2" rx="26" ry="11" fill="${CC.white}" ${ink()}/>`;
    b += `<ellipse cx="-70" cy="-6" rx="30" ry="12" fill="${CC.white}" ${ink()}/><ellipse cx="-138" cy="-6" rx="30" ry="12" fill="${CC.white}" ${ink()}/>`;
    b += head(-100, -62, 0.95);
    hands = { l: [-138, -10], r: [-70, -10] };
    if (o.held) b += o.held(hands);
    b = `<g class="${anim === 'none' ? '' : 'breathe'}">${b}</g>`;
  } else if (pose === 'flat') {
    b += `<path d="M-160,-30 C-120,-60 140,-60 170,-30 C180,-12 170,0 150,0 L-150,0 C-176,-2 -178,-18 -160,-30Z" fill="${CC.fur}" ${ink()}/>`;
    for (let xx = -100; xx < 150; xx += 34) b += `<path d="M${xx},-48 L${xx + 3},-34" ${ink(3)}/>`;
    b += catTail(0, 0, [[160, -12], [210, -10], [250, -6]], false);
    b += `<g transform="translate(-120,-40) scale(1,.62)">${catHead(expr, exprO)}</g>`;
    b += `<ellipse cx="-190" cy="-6" rx="24" ry="9" fill="${CC.white}" ${ink()}/><ellipse cx="190" cy="-4" rx="24" ry="9" fill="${CC.white}" ${ink()}/>`;
  } else if (pose === 'back') {
    b += catTail(0, 0, [[120, -30], [180, -20], [220, -40]], anim !== 'none');
    b += `<path d="M-70,-40 C-60,-120 120,-130 140,-50 C150,-10 120,0 80,0 L-50,0 C-80,-4 -80,-20 -70,-40Z" fill="${CC.fur}" ${ink()}/>`;
    b += `<path d="M-30,-60 C-10,-110 90,-112 106,-60 C110,-36 90,-24 40,-24 C-10,-24 -34,-36 -30,-60Z" fill="${CC.cream}" ${ink(2.4)}/>`;
    b += limb(76, -80, 112, -168, 28) + limb(112, -64, 166, -122, 28) + limb(-24, -70, 18, -92, 24) + limb(-30, -54, 20, -66, 24);
    b += head(-96, -52, 0.95);
    hands = { l: [-20, -150], r: [40, -160] };
    if (o.held) b += o.held(hands);
    b = `<g class="${anim === 'none' ? '' : 'breathe'}">${b}</g>`;
  } else if (pose === 'curl') {
    b += `<path d="M-120,0 C-150,-60 -100,-140 10,-140 C110,-140 160,-70 140,-20 C130,0 100,6 60,0Z" fill="${CC.fur}" ${ink()}/>`;
    for (let xx = -60; xx < 120; xx += 30) b += `<path d="M${xx},-136 L${xx + 2},-116" ${ink(3)}/>`;
    b += catTail(0, 0, [[140, -16], [100, 4], [10, 6], [-60, 2]], false);
    b += `<ellipse cx="-30" cy="-8" rx="34" ry="13" fill="${CC.white}" ${ink()}/>`;
    b += head(-70, -64, 0.95);
    b = `<g class="${anim === 'none' ? '' : 'breathe'}">${b}</g>`;
  }
  const tr = `translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`;
  return `<g transform="${tr}">${b}</g>`;
}

// ---- supporting cast (original designs) ----
// the human: lanky, curly black hair, round glasses, moustache, striped green sweater
function human(o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, mood = 'smile', hold = '', armsUp = false, anim = 'bob' } = o;
  const I = ink();
  let b = `<path d="M-40,0 L-34,-150 L34,-150 L40,0 L14,0 L4,-110 L-4,-110 L-14,0Z" fill="#6b4a2f" ${I}/>
    <ellipse cx="-26" cy="0" rx="22" ry="9" fill="#3a2a1c" ${I}/><ellipse cx="26" cy="0" rx="22" ry="9" fill="#3a2a1c" ${I}/>
    <path d="M-56,-290 C-60,-240 -50,-180 -42,-146 L42,-146 C50,-180 60,-240 56,-290 C40,-304 -40,-304 -56,-290Z" fill="#3f9a5c" ${I}/>
    <path d="M-58,-262 L58,-262 M-56,-232 L56,-232 M-52,-202 L52,-202 M-46,-172 L46,-172" stroke="#f2d04a" stroke-width="9"/>
    <path d="M-56,-290 C-60,-240 -50,-180 -42,-146 L42,-146 C50,-180 60,-240 56,-290 C40,-304 -40,-304 -56,-290Z" fill="none" ${I}/>
    <path d="M-18,-300 L0,-284 L18,-300" fill="#fff" ${ink(2.4)}/>
    <path d="M-10,-300 L-10,-326 L10,-326 L10,-300Z" fill="#f4c9a0" ${I}/>`;
  // head
  b += `<path d="M-38,-370 C-40,-406 -20,-424 0,-424 C24,-424 42,-404 38,-366 C36,-340 20,-322 0,-322 C-22,-322 -36,-340 -38,-370Z" fill="#f4c9a0" ${I}/>
    <ellipse cx="-40" cy="-366" rx="7" ry="11" fill="#f4c9a0" ${I}/><ellipse cx="40" cy="-366" rx="7" ry="11" fill="#f4c9a0" ${I}/>
    <g fill="#222" ${ink(2)}><circle cx="-30" cy="-408" r="14"/><circle cx="-10" cy="-422" r="15"/><circle cx="12" cy="-422" r="15"/><circle cx="32" cy="-406" r="14"/><circle cx="-38" cy="-388" r="10"/><circle cx="40" cy="-388" r="10"/><circle cx="0" cy="-430" r="12"/></g>
    <circle cx="-15" cy="-372" r="12" fill="#fff" ${ink(2.6)}/><circle cx="15" cy="-372" r="12" fill="#fff" ${ink(2.6)}/><path d="M-3,-372 L3,-372" ${ink(2.4)}/>
    <circle cx="-13" cy="-371" r="3.4" fill="#222"/><circle cx="13" cy="-371" r="3.4" fill="#222"/>
    <path d="M0,-366 C-6,-356 -4,-350 2,-350" fill="none" ${ink(2.4)}/>
    <path d="M-16,-343 C-10,-350 -2,-348 0,-344 C2,-348 10,-350 16,-343 C10,-340 4,-341 0,-343 C-4,-341 -10,-340 -16,-343Z" fill="#2a1a10" ${ink(1.6)}/>`;
  b += mood === 'shout' ? `<ellipse cx="0" cy="-332" rx="9" ry="7" fill="#7a1c22" ${ink(2)}/>` : mood === 'worried' ? `<path d="M-8,-330 C-4,-334 4,-334 8,-330" fill="none" ${ink(2.4)}/>` : `<path d="M-10,-334 C-4,-326 4,-326 10,-334" fill="none" ${ink(2.4)}/>`;
  // arms
  if (armsUp) {
    b += `<path d="M-54,-280 L-92,-330 L-78,-342 L-40,-292Z" fill="#3f9a5c" ${I}/><circle cx="-88" cy="-342" r="11" fill="#f4c9a0" ${I}/>
      <path d="M54,-280 L92,-330 L78,-342 L40,-292Z" fill="#3f9a5c" ${I}/><circle cx="88" cy="-342" r="11" fill="#f4c9a0" ${I}/>`;
  } else if (hold) {
    b += `<path d="M-54,-284 L-70,-210 L-40,-196 L-26,-206 L-46,-226 L-36,-270Z" fill="#3f9a5c" ${I}/><path d="M54,-284 L70,-210 L40,-196 L26,-206 L46,-226 L36,-270Z" fill="#3f9a5c" ${I}/>`;
    b += `<g transform="translate(0,-196)">${hold}</g>`;
    b += `<circle cx="-36" cy="-204" r="10" fill="#f4c9a0" ${I}/><circle cx="36" cy="-204" r="10" fill="#f4c9a0" ${I}/>`;
  } else {
    b += `<path d="M-54,-284 L-70,-180 L-54,-176 L-40,-270Z" fill="#3f9a5c" ${I}/><circle cx="-63" cy="-172" r="11" fill="#f4c9a0" ${I}/>
      <path d="M54,-284 L70,-180 L54,-176 L40,-270Z" fill="#3f9a5c" ${I}/><circle cx="63" cy="-172" r="11" fill="#f4c9a0" ${I}/>`;
  }
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})"><g class="${anim}">${b}</g></g>`;
}

// the dog: gangly tan mutt, one ear up one ear flopped, long tongue
function dog(o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, mood = 'goofy', anim = 'bob', rot = 0 } = o;
  const I = ink();
  let b = `<g class="wag"><path d="M-88,-96 C-110,-120 -118,-140 -108,-150" fill="none" stroke="${CC.ink}" stroke-width="16" stroke-linecap="round"/><path d="M-88,-96 C-110,-120 -118,-140 -108,-150" fill="none" stroke="#e9c27a" stroke-width="10" stroke-linecap="round"/></g>
    <path d="M-70,-40 L-74,0 M-46,-40 L-44,0 M40,-44 L36,0 M64,-44 L68,0" stroke="${CC.ink}" stroke-width="16" stroke-linecap="round"/>
    <path d="M-70,-40 L-74,0 M-46,-40 L-44,0 M40,-44 L36,0 M64,-44 L68,0" stroke="#e9c27a" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-74" cy="2" rx="12" ry="6" fill="#fff" ${ink(2.4)}/><ellipse cx="-42" cy="2" rx="12" ry="6" fill="#fff" ${ink(2.4)}/><ellipse cx="38" cy="2" rx="12" ry="6" fill="#fff" ${ink(2.4)}/><ellipse cx="70" cy="2" rx="12" ry="6" fill="#fff" ${ink(2.4)}/>
    <path d="M-96,-90 C-100,-120 60,-126 86,-96 C98,-80 90,-40 70,-36 L-80,-36 C-100,-40 -100,-70 -96,-90Z" fill="#e9c27a" ${I}/>
    <ellipse cx="-30" cy="-92" rx="20" ry="13" fill="#a8693a"/><ellipse cx="34" cy="-70" rx="14" ry="10" fill="#a8693a"/>
    <path d="M60,-90 C70,-110 86,-140 92,-150" fill="none" stroke="${CC.ink}" stroke-width="30" stroke-linecap="round"/><path d="M60,-90 C70,-110 86,-140 92,-150" fill="none" stroke="#e9c27a" stroke-width="23" stroke-linecap="round"/>
    <path d="M72,-180 C70,-214 96,-226 120,-218 C150,-208 166,-186 160,-162 C154,-140 120,-132 96,-140 C78,-146 72,-160 72,-180Z" fill="#e9c27a" ${I}/>
    <path d="M86,-206 C80,-236 84,-254 96,-266 C104,-246 104,-226 100,-208Z" fill="#a8693a" ${I}/>
    <path d="M128,-212 C150,-216 170,-206 172,-180 C162,-186 148,-190 134,-196Z" fill="#a8693a" ${I}/>
    <path d="M126,-170 C140,-178 166,-178 178,-168 C178,-150 160,-138 140,-142Z" fill="#fff" ${ink(2.4)}/>
    <ellipse cx="178" cy="-170" rx="11" ry="9" fill="${CC.ink}"/>`;
  if (mood === 'goofy' || mood === 'lick') {
    b += `<ellipse cx="102" cy="-190" rx="11" ry="13" fill="#fff" ${ink(2.4)}/><ellipse cx="124" cy="-192" rx="11" ry="13" fill="#fff" ${ink(2.4)}/><circle cx="104" cy="-186" r="4" fill="${CC.ink}"/><circle cx="122" cy="-196" r="4" fill="${CC.ink}"/>
      <path d="M150,-148 C152,-122 146,-${mood === 'lick' ? 96 : 110} 158,-${mood === 'lick' ? 90 : 104} C170,-${mood === 'lick' ? 96 : 110} 166,-128 164,-146Z" fill="#f27c98" ${ink(2.4)}/>`;
  } else if (mood === 'flying') {
    b += `<path d="M96,-196 l10,10 m0,-10 l-10,10 M118,-198 l10,10 m0,-10 l-10,10" ${ink(2.6)}/><ellipse cx="150" cy="-146" rx="12" ry="8" fill="#7a1c22" ${ink(2)}/>`;
  } else {
    b += `<path d="M96,-190 C100,-196 106,-196 110,-190 M118,-192 C122,-198 128,-198 132,-192" fill="none" ${ink(2.6)}/><path d="M146,-146 C150,-140 158,-140 162,-146" fill="none" ${ink(2.4)}/>`;
  }
  b += `<path d="M72,-150 C80,-140 90,-138 98,-140" fill="none" stroke="#d63a3a" stroke-width="7"/><circle cx="92" cy="-132" r="6" fill="#ffd22e" ${ink(1.6)}/>`;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})"><g class="${anim}">${b}</g></g>`;
}

// the kitten: tiny, cream fluff, enormous eyes, pink bow
function kitten(o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, anim = 'bob', mood = 'cute' } = o;
  const I = ink(2.8);
  let b = `<path d="M30,-20 C60,-20 70,-50 60,-70" fill="none" stroke="${CC.ink}" stroke-width="14" stroke-linecap="round"/><path d="M30,-20 C60,-20 70,-50 60,-70" fill="none" stroke="#f4ead8" stroke-width="8" stroke-linecap="round"/>
    <path d="M-34,0 C-44,-40 -30,-70 0,-70 C30,-70 44,-40 34,0Z" fill="#f4ead8" ${I}/>
    <ellipse cx="-16" cy="-2" rx="14" ry="7" fill="#fff" ${I}/><ellipse cx="16" cy="-2" rx="14" ry="7" fill="#fff" ${I}/>
    <path d="M-38,-130 L-46,-172 L-14,-150Z M38,-130 L46,-172 L14,-150Z" fill="#f4ead8" ${I}/><path d="M-38,-138 L-42,-160 L-24,-148Z M38,-138 L42,-160 L24,-148Z" fill="${CC.pink}"/>
    <path d="M0,-162 C40,-162 56,-136 54,-110 C52,-80 30,-64 0,-64 C-30,-64 -52,-80 -54,-110 C-56,-136 -40,-162 0,-162Z" fill="#f4ead8" ${I}/>
    <ellipse cx="-30" cy="-138" rx="14" ry="10" fill="#b9b2a6" opacity=".7"/>
    <ellipse cx="-20" cy="-112" rx="15" ry="19" fill="${CC.ink}"/><ellipse cx="20" cy="-112" rx="15" ry="19" fill="${CC.ink}"/>
    <circle cx="-24" cy="-118" r="6" fill="#fff"/><circle cx="16" cy="-118" r="6" fill="#fff"/><circle cx="-15" cy="-104" r="3" fill="#fff"/><circle cx="25" cy="-104" r="3" fill="#fff"/>
    <path d="M-34,-128 L-40,-134 M-36,-120 L-43,-122 M34,-128 L40,-134 M36,-120 L43,-122" ${ink(2)}/>
    <path d="M-4,-90 L4,-90 L0,-85Z" fill="${CC.nose}" ${ink(1.6)}/>
    <path d="M-8,-80 C-4,-76 0,-80 0,-84 C0,-80 4,-76 8,-80" fill="none" ${ink(2)}/>
    <ellipse cx="-36" cy="-92" rx="8" ry="5" fill="${CC.pink}" opacity=".8"/><ellipse cx="36" cy="-92" rx="8" ry="5" fill="${CC.pink}" opacity=".8"/>
    <g transform="translate(30,-150)"><path d="M0,0 L-18,-12 L-18,12Z M0,0 L18,-12 L18,12Z" fill="#ff6fa8" ${ink(2)}/><circle r="5" fill="#ff6fa8" ${ink(2)}/></g>`;
  if (mood === 'hearts') b += `<g class="twinkle"><path d="M60,-170 c0,-10 14,-10 14,0 c0,-10 14,-10 14,0 c0,10 -14,18 -14,22 c0,-4 -14,-12 -14,-22Z" fill="#ff4f7b" ${ink(2)}/></g><g class="twinkle" style="animation-delay:.5s"><path d="M-90,-150 c0,-8 11,-8 11,0 c0,-8 11,-8 11,0 c0,8 -11,14 -11,18 c0,-4 -11,-10 -11,-18Z" fill="#ff4f7b" ${ink(2)}/></g>`;
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})"><g class="${anim}">${b}</g></g>`;
}

function teddy(o = {}) {
  const { x = 0, y = 0, s = 1, rot = 0 } = o;
  const I = ink(2.8);
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
    <circle cx="-34" cy="-118" r="16" fill="#a8693a" ${I}/><circle cx="34" cy="-118" r="16" fill="#a8693a" ${I}/><circle cx="34" cy="-118" r="7" fill="#e9c27a"/>
    <rect x="26" y="-126" width="14" height="10" fill="#7fb6e0" ${ink(1.6)} transform="rotate(20,33,-121)"/>
    <ellipse cx="0" cy="-40" rx="40" ry="42" fill="#a8693a" ${I}/><ellipse cx="0" cy="-34" rx="22" ry="24" fill="#e9c27a"/>
    <ellipse cx="-34" cy="-6" rx="16" ry="12" fill="#a8693a" ${I}/><ellipse cx="34" cy="-6" rx="16" ry="12" fill="#a8693a" ${I}/>
    <ellipse cx="-40" cy="-56" rx="11" ry="20" fill="#a8693a" ${I} transform="rotate(30,-40,-56)"/><ellipse cx="40" cy="-56" rx="11" ry="20" fill="#a8693a" ${I} transform="rotate(-30,40,-56)"/>
    <circle cx="0" cy="-102" r="36" fill="#a8693a" ${I}/><ellipse cx="0" cy="-92" rx="16" ry="12" fill="#e9c27a"/>
    <circle cx="-13" cy="-110" r="4.5" fill="${CC.ink}"/><circle cx="13" cy="-110" r="5.5" fill="#fff" ${ink(2)}/><path d="M9,-110 L17,-110 M13,-114 L13,-106" ${ink(1.4)}/>
    <ellipse cx="0" cy="-97" rx="6" ry="4" fill="${CC.ink}"/><path d="M0,-93 L0,-87 M-6,-84 C-3,-82 3,-82 6,-84" fill="none" ${ink(2)}/></g>`;
}

function mouse(o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, mood = 'happy', anim = 'bob', wave = false, bindle = false, flex = false } = o;
  const I = ink(2.6);
  let b = `<path d="M14,-6 C40,-4 52,-20 60,-10" fill="none" ${ink(2.4)}/>
    <ellipse cx="0" cy="-30" rx="20" ry="28" fill="#a6a6b0" ${I}/><ellipse cx="0" cy="-24" rx="11" ry="16" fill="#d9d9e2"/>
    <ellipse cx="-9" cy="0" rx="9" ry="5" fill="${CC.pink}" ${ink(2)}/><ellipse cx="9" cy="0" rx="9" ry="5" fill="${CC.pink}" ${ink(2)}/>
    <circle cx="-20" cy="-92" r="15" fill="#a6a6b0" ${I}/><circle cx="20" cy="-92" r="15" fill="#a6a6b0" ${I}/><circle cx="-20" cy="-92" r="8" fill="${CC.pink}"/><circle cx="20" cy="-92" r="8" fill="${CC.pink}"/>
    <ellipse cx="0" cy="-72" rx="22" ry="20" fill="#a6a6b0" ${I}/>
    <circle cx="-8" cy="-76" r="3.5" fill="${CC.ink}"/><circle cx="8" cy="-76" r="3.5" fill="${CC.ink}"/><circle cx="0" cy="-64" r="4" fill="${CC.nose}" ${ink(1.4)}/>
    <path d="M-6,-58 C-2,-54 2,-54 6,-58" fill="none" ${ink(1.8)}/><path d="M-6,-64 L-24,-68 M-6,-62 L-24,-58 M6,-64 L24,-68 M6,-62 L24,-58" ${ink(1.2)}/>`;
  if (flex) b += `<path d="M-18,-40 C-34,-44 -38,-60 -30,-70" fill="none" stroke="${CC.ink}" stroke-width="12" stroke-linecap="round"/><path d="M-18,-40 C-34,-44 -38,-60 -30,-70" fill="none" stroke="#a6a6b0" stroke-width="7" stroke-linecap="round"/><circle cx="-32" cy="-52" r="7" fill="#a6a6b0" ${ink(2)}/>
      <path d="M18,-40 C34,-44 38,-60 30,-70" fill="none" stroke="${CC.ink}" stroke-width="12" stroke-linecap="round"/><path d="M18,-40 C34,-44 38,-60 30,-70" fill="none" stroke="#a6a6b0" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="-52" r="7" fill="#a6a6b0" ${ink(2)}/>`;
  else if (wave) b += `<g class="wag" style="transform-origin:0% 100%"><path d="M16,-40 L34,-70" stroke="${CC.ink}" stroke-width="11" stroke-linecap="round"/><path d="M16,-40 L34,-70" stroke="#a6a6b0" stroke-width="6" stroke-linecap="round"/><circle cx="36" cy="-73" r="6" fill="${CC.pink}" ${ink(1.6)}/></g>`;
  if (bindle) b += `<path d="M-14,-40 L-50,-90" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/><circle cx="-54" cy="-96" r="16" fill="#d64545" ${ink(2.4)}/><circle cx="-58" cy="-100" r="2" fill="#fff"/><circle cx="-48" cy="-92" r="2" fill="#fff"/>`;
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})"><g class="${anim}">${b}</g></g>`;
}

// ---- props ----
const PROP = {
  armchair: (x, y, s = 1, c = '#c0463a') => `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-130,-260 C-130,-300 130,-300 130,-260 L130,-90 L-130,-90Z" fill="${c}" ${ink()}/>
    <path d="M-100,-250 C-100,-270 100,-270 100,-250 L100,-110 L-100,-110Z" fill="#000" opacity=".12"/>
    <path d="M-160,-170 C-176,-170 -180,-150 -176,-130 L-170,0 L-120,0 L-120,-150 C-120,-166 -140,-172 -160,-170Z" fill="${c}" ${ink()}/>
    <path d="M160,-170 C176,-170 180,-150 176,-130 L170,0 L120,0 L120,-150 C120,-166 140,-172 160,-170Z" fill="${c}" ${ink()}/>
    <path d="M-124,-90 L124,-90 L124,-30 L-124,-30Z" fill="${c}" ${ink()}/><rect x="-124" y="-90" width="248" height="60" fill="url(#pDots)"/>
    <path d="M-150,0 L-150,12 M150,0 L150,12" ${ink(8)}/></g>`,
  armchairFront: (x, y, s = 1, c = '#c0463a') => `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-160,-170 C-176,-170 -180,-150 -176,-130 L-170,0 L-120,0 L-120,-150 C-120,-166 -140,-172 -160,-170Z" fill="${c}" ${ink()}/>
    <path d="M160,-170 C176,-170 180,-150 176,-130 L170,0 L120,0 L120,-150 C120,-166 140,-172 160,-170Z" fill="${c}" ${ink()}/></g>`,
  tv: (x, y, s = 1, screen = '') => `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-20,-150 L-60,-210 M20,-150 L60,-210" ${ink(3)}/><circle cx="-60" cy="-210" r="5" fill="${CC.ink}"/><circle cx="60" cy="-210" r="5" fill="${CC.ink}"/>
    <rect x="-90" y="-150" width="180" height="140" rx="14" fill="#8a5a2a" ${ink()}/><rect x="-74" y="-136" width="120" height="110" rx="16" fill="#1a2a30" ${ink(2.6)}/>
    <g clip-path="none">${screen}</g>
    <circle cx="66" cy="-110" r="8" fill="#e6c27a" ${ink(2)}/><circle cx="66" cy="-80" r="8" fill="#e6c27a" ${ink(2)}/>
    <path d="M-60,-10 L-70,10 M60,-10 L70,10" ${ink(4)}/></g>`,
  lamp: (x, y, s = 1, ears = true) => `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="44" ry="10" fill="#6b4a2f" ${ink()}/><path d="M0,0 L0,-250" ${ink(6)}/><path d="M0,0 L0,-250" stroke="#c9a24a" stroke-width="2.6"/>
    ${ears ? `<path d="M-50,-300 L-72,-370 L-24,-312Z M50,-300 L72,-370 L24,-312Z" fill="#8c76bd" ${ink()}/><path d="M-50,-306 L-64,-352 L-32,-314Z M50,-306 L64,-352 L32,-314Z" fill="#cda9de"/>` : ''}
    <path d="M-54,-310 L54,-310 L80,-240 L-80,-240Z" fill="#8c76bd" ${ink()}/><rect x="-80" y="-310" width="160" height="70" fill="url(#pDots)" clip-path="none" opacity=".6"/>
    <path d="M-54,-310 L54,-310 L80,-240 L-80,-240Z" fill="none" ${ink()}/></g>`,
  lasagna: (x, y, s = 1, steam = true) => `<g transform="translate(${x},${y}) scale(${s})">
    ${steam ? `<g class="steam"><path d="M-30,-60 C-40,-80 -20,-90 -30,-110" fill="none" stroke="#9a9a9a" stroke-width="4" stroke-linecap="round"/></g><g class="steam d2"><path d="M10,-60 C0,-80 20,-90 10,-112" fill="none" stroke="#9a9a9a" stroke-width="4" stroke-linecap="round"/></g><g class="steam"><path d="M48,-58 C38,-78 58,-88 48,-106" fill="none" stroke="#9a9a9a" stroke-width="4" stroke-linecap="round"/></g>` : ''}
    <path d="M-96,-50 L96,-50 L86,0 L-86,0Z" fill="#b9c2cc" ${ink()}/>
    <path d="M-84,-50 C-60,-66 -20,-56 0,-64 C20,-58 60,-68 84,-50Z" fill="#f3c64a" ${ink(2.6)}/>
    <path d="M-60,-58 C-50,-64 -40,-58 -30,-60 M20,-62 C30,-66 40,-58 50,-60" fill="none" stroke="#d1462f" stroke-width="5"/>
    <path d="M-92,-30 L92,-30" stroke="#d1462f" stroke-width="6"/><path d="M-90,-20 L90,-20" stroke="#f6e3b0" stroke-width="5"/><path d="M-88,-10 L88,-10" stroke="#d1462f" stroke-width="5"/>
    <path d="M-96,-50 L96,-50 L86,0 L-86,0Z" fill="none" ${ink()}/></g>`,
  slice: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="70" ry="16" fill="#fff" ${ink()}/>
    <path d="M-40,-4 L40,-4 L36,-40 L-36,-40Z" fill="#f6e3b0" ${ink(2.6)}/><path d="M-38,-14 L38,-14 M-37,-26 L37,-26" stroke="#d1462f" stroke-width="6"/><path d="M-36,-40 C-20,-50 20,-46 36,-40" fill="#f3c64a" ${ink(2.4)}/></g>`,
  pudding: (x, y, s = 1, empty = false) => `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-26,-50 L26,-50 L20,0 L-20,0Z" fill="#f4f4f4" ${ink(2.6)}/>${empty ? '' : `<path d="M-24,-40 L24,-40 L22,-26 L-22,-26Z" fill="#c98a3a"/><path d="M-25,-48 L25,-48 L24,-40 L-24,-40Z" fill="#7a4a1a"/>`}
    <ellipse cx="0" cy="-50" rx="26" ry="6" fill="${empty ? '#fff' : '#e9c27a'}" ${ink(2.4)}/></g>`,
  clock: (x, y, s = 1, smashed = false) => `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="-26" cy="-70" r="14" fill="#d64545" ${ink()}/><circle cx="26" cy="-70" r="14" fill="#d64545" ${ink()}/>
    <circle cx="0" cy="-40" r="40" fill="#d64545" ${ink()}/><circle cx="0" cy="-40" r="30" fill="#fff" ${ink(2.4)}/>
    <path d="M0,-40 L0,-60 M0,-40 L14,-34" ${ink(3)}/>${smashed ? `<path d="M-30,-60 L-50,-90 M30,-20 C50,-10 40,10 60,6 C70,0 64,-20 80,-16" fill="none" ${ink(3)}/><path d="M-20,-50 L20,-30 M10,-64 L-6,-24" ${ink(2)}/>` : ''}
    <path d="M-24,-4 L-30,8 M24,-4 L30,8" ${ink(4)}/></g>`,
  bowl: (x, y, s = 1, full = true) => `<g transform="translate(${x},${y}) scale(${s})">${full ? `<ellipse cx="0" cy="-26" rx="40" ry="14" fill="#a8693a" ${ink(2.4)}/><circle cx="-14" cy="-30" r="6" fill="#7a4a1a"/><circle cx="8" cy="-32" r="6" fill="#7a4a1a"/><circle cx="22" cy="-26" r="5" fill="#7a4a1a"/>` : ''}
    <path d="M-50,-26 L50,-26 L38,0 L-38,0Z" fill="#3a7bd5" ${ink()}/><text x="0" y="-8" text-anchor="middle" font-family="Comic Neue,sans-serif" font-weight="700" font-size="14" fill="#fff">CHOW</text></g>`,
  book: (x, y, s = 1, title = '') => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,0 L0,12 L80,0 L80,-100 L0,-88 L-80,-100Z" fill="#2f6fd6" ${ink()}/><path d="M0,12 L0,-88" ${ink(2.6)}/>
    <text x="-40" y="-56" text-anchor="middle" font-family="Comic Neue,sans-serif" font-weight="700" font-size="13" fill="#fff" transform="rotate(8,-40,-56)">${esc(title)}</text></g>`,
  stairs: (x, y, s = 1) => { let d = ''; for (let i = 0; i < 7; i++) d += `<rect x="${i * 44}" y="${-i * 34 - 34}" width="${300 - i * 44}" height="34" fill="#c98a4a" ${ink(2.6)}/>`; return `<g transform="translate(${x},${y}) scale(${s})">${d}<path d="M0,-60 L0,-300 M0,-300 L300,-300" ${ink(4)}/></g>`; },
  scale: (x, y, s = 1, spin = true) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-70" y="-26" width="140" height="26" rx="8" fill="#e8e8f0" ${ink()}/>
    <circle cx="0" cy="-13" r="10" fill="#fff" ${ink(2)}/><g class="${spin ? 'spinfast' : ''}" style="transform-origin:0px -13px"><path d="M0,-13 L0,-21" ${ink(2.4)}/></g></g>`,
  table: (x, y, w = 260, s = 1, c = '#a8693a') => `<g transform="translate(${x},${y}) scale(${s})"><rect x="${-w / 2}" y="-14" width="${w}" height="16" fill="${c}" ${ink()}/><path d="M${-w / 2 + 20},2 L${-w / 2 + 20},120 M${w / 2 - 20},2 L${w / 2 - 20},120" ${ink(9)}/><path d="M${-w / 2 + 20},2 L${-w / 2 + 20},120 M${w / 2 - 20},2 L${w / 2 - 20},120" stroke="${c}" stroke-width="4"/></g>`,
  bell: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><g class="ring"><path d="M0,-80 L0,-66" ${ink(4)}/><path d="M-40,0 C-40,-40 -30,-66 0,-66 C30,-66 40,-40 40,0Z" fill="#e9c35c" ${ink()}/><rect x="-46" y="-4" width="92" height="10" rx="4" fill="#c59b2e" ${ink(2.4)}/><circle cx="0" cy="12" r="7" fill="#c59b2e" ${ink(2)}/></g></g>`,
  calendar: (x, y, s = 1, word = 'MONDAY', n = '') => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-80" y="-110" width="160" height="150" fill="#fff" ${ink()}/>
    <rect x="-80" y="-110" width="160" height="40" fill="#d64545" ${ink()}/><circle cx="-40" cy="-112" r="6" fill="${CC.ink}"/><circle cx="40" cy="-112" r="6" fill="${CC.ink}"/>
    <text x="0" y="-80" text-anchor="middle" font-family="Bangers,sans-serif" font-size="30" fill="#fff" letter-spacing="2">${esc(word)}</text>
    <text x="0" y="16" text-anchor="middle" font-family="Bangers,sans-serif" font-size="74" fill="${CC.ink}">${esc(n)}</text></g>`,
  frame: (x, y, s = 1, rot = 0, inside = '') => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-70" y="-56" width="140" height="112" fill="#c59b2e" ${ink()}/><rect x="-54" y="-40" width="108" height="80" fill="#bfe3f2" ${ink(2.4)}/>${inside}
    <path d="M-30,30 L-6,0 L10,20 L24,6 L40,30" fill="#4fae6a" ${ink(2)}/><circle cx="30" cy="-18" r="9" fill="#ffd22e" ${ink(2)}/></g>`,
  trophy: (x, y, s = 1, label = '') => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-40,-150 L40,-150 C40,-100 24,-80 0,-76 C-24,-80 -40,-100 -40,-150Z" fill="#e9c35c" ${ink()}/>
    <path d="M-40,-140 C-70,-140 -66,-100 -34,-100 M40,-140 C70,-140 66,-100 34,-100" fill="none" ${ink(5)}/><path d="M-8,-76 L-8,-40 L8,-40 L8,-76" fill="#e9c35c" ${ink()}/>
    <rect x="-40" y="-40" width="80" height="40" fill="#6b4a2f" ${ink()}/><text x="0" y="-14" text-anchor="middle" font-family="Comic Neue,sans-serif" font-weight="700" font-size="12" fill="#fff">${esc(label)}</text></g>`,
  chalkboard: (x, y, s = 1, text = '') => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-150" y="-110" width="300" height="160" fill="#2f5a3a" ${ink()}/><rect x="-158" y="-118" width="316" height="176" fill="none" stroke="#a8693a" stroke-width="10"/>
    <text x="0" y="-22" text-anchor="middle" font-family="Comic Neue,sans-serif" font-weight="700" font-size="34" fill="#fff">${text}</text></g>`,
  doodle: (x, y, s = 1, rot = 0, label = '', kind = 'god') => {
    const g = kind === 'god'
      ? `<path d="M-20,-30 L-34,-80 L-6,-44 M20,-30 L34,-80 L6,-44" fill="none" stroke="#7a3fd0" stroke-width="5" stroke-linejoin="round"/><circle cx="0" cy="-24" r="22" fill="none" stroke="#7a3fd0" stroke-width="5"/><path d="M-10,-28 l6,3 M10,-28 l-6,3 M-8,-14 C-2,-10 2,-10 8,-14" stroke="#7a3fd0" stroke-width="4" fill="none"/><path d="M0,-2 L0,40 M-24,14 L24,14 M0,40 L-16,64 M0,40 L16,64" stroke="#7a3fd0" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : kind === 'stick'
        ? `<circle cx="0" cy="-24" r="18" fill="none" stroke="#2f6fd6" stroke-width="5"/><path d="M-8,-30 l6,6 m0,-6 l-6,6 M8,-30 l-6,6 m0,-6 l6,6" stroke="#2f6fd6" stroke-width="3"/><path d="M0,-6 L0,40 M-24,14 L24,14 M0,40 L-16,64 M0,40 L16,64" stroke="#2f6fd6" stroke-width="5" fill="none" stroke-linecap="round"/>`
        : `<path d="M-40,40 L40,40 M-30,40 L-30,-20 L0,-40 L30,-20 L30,40" fill="none" stroke="#d64545" stroke-width="5"/>`;
    return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M-70,-100 L70,-96 L66,96 L-68,92Z" fill="#fffdf3" ${ink(2.6)}/>${g}
      <text x="0" y="86" text-anchor="middle" font-family="Comic Neue,sans-serif" font-weight="700" font-size="15" fill="#7a3fd0">${esc(label)}</text></g>`;
  },
  puppet: (x, y, s = 1, c = '#7a3fd0', ears = true) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-26,80 L-26,-20 C-26,-60 26,-60 26,-20 L26,80Z" fill="${c}" ${ink()}/>
    ${ears ? `<path d="M-20,-40 L-34,-84 L-4,-52Z M20,-40 L34,-84 L4,-52Z" fill="${c}" ${ink()}/>` : `<circle cx="0" cy="-58" r="14" fill="#fff" ${ink(2.4)}/>`}
    <circle cx="-9" cy="-18" r="7" fill="#fff" ${ink(2)}/><circle cx="9" cy="-18" r="7" fill="#fff" ${ink(2)}/><circle cx="-9" cy="-17" r="3" fill="${CC.ink}"/><circle cx="9" cy="-17" r="3" fill="${CC.ink}"/>
    <path d="M-16,6 C-6,14 6,14 16,6" fill="none" ${ink(3)}/></g>`,
  train: (x, y, s = 1, crashed = true) => `<g transform="translate(${x},${y}) scale(${s})">
    <g transform="rotate(${crashed ? -28 : 0})"><rect x="-60" y="-50" width="80" height="40" fill="#d64545" ${ink()}/><rect x="-40" y="-80" width="34" height="30" fill="#2f6fd6" ${ink()}/><circle cx="-40" cy="-8" r="12" fill="#333" ${ink(2)}/><circle cx="0" cy="-8" r="12" fill="#333" ${ink(2)}/></g>
    <g transform="translate(90,-10) rotate(${crashed ? 40 : 0})"><rect x="-30" y="-36" width="60" height="30" fill="#f2d04a" ${ink()}/><circle cx="-16" cy="-4" r="9" fill="#333" ${ink(2)}/><circle cx="16" cy="-4" r="9" fill="#333" ${ink(2)}/></g>
    ${crashed ? `<path d="M30,-80 L40,-110 L50,-84 L72,-100 L62,-74 L90,-70 L62,-60" fill="#ffd22e" ${ink(2.4)}/>` : ''}</g>`,
  chart: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-110,40 L-80,-200 M110,40 L80,-200 M0,-200 L0,60" ${ink(5)}/>
    <rect x="-120" y="-220" width="240" height="190" fill="#fff" ${ink()}/>
    ${[90, 120, 70, 140, 100, 110, 20, 130].map((h, i) => `<rect x="${-104 + i * 27}" y="${-44 - h}" width="20" height="${h}" fill="${i === 6 ? '#d64545' : '#7fb6e0'}" ${ink(2)}/>`).join('')}
    <path d="M58,-110 L58,-70" ${ink(3)}/><path d="M50,-78 L58,-66 L66,-78" fill="none" ${ink(3)}/><text x="0" y="-198" text-anchor="middle" font-family="Comic Neue,sans-serif" font-weight="700" font-size="15">RANKINGS</text></g>`,
  basket: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-90,-90 L90,-90 L74,0 L-74,0Z" fill="#e3c08a" ${ink()}/><path d="M-80,-60 L80,-60 M-76,-30 L76,-30 M-40,-90 L-36,0 M0,-90 L0,0 M40,-90 L36,0" stroke="#b9925a" stroke-width="3"/><path d="M-90,-90 L90,-90 L74,0 L-74,0Z" fill="none" ${ink()}/></g>`,
  hammock: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-230,-150 L-230,40 M230,-150 L230,40" stroke="#7a4a1a" stroke-width="16"/><path d="M-230,-120 C-120,40 120,40 230,-120" fill="none" ${ink(4)}/>
    <path d="M-200,-90 C-110,50 110,50 200,-90 C110,10 -110,10 -200,-90Z" fill="#e85d5d" ${ink()}/><path d="M-150,-40 C-80,20 80,20 150,-40" stroke="#fff" stroke-width="8" fill="none"/></g>`,
  scratchPost: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-80" y="-20" width="160" height="22" rx="4" fill="#c0463a" ${ink()}/>
    <rect x="-26" y="-300" width="52" height="282" fill="#e3c08a" ${ink()}/>${Array.from({ length: 13 }, (_, i) => `<path d="M-26,${-290 + i * 21} L26,${-282 + i * 21}" stroke="#b9925a" stroke-width="3"/>`).join('')}
    <rect x="-46" y="-316" width="92" height="20" rx="6" fill="#c0463a" ${ink()}/><circle cx="34" cy="-268" r="10" fill="#ffd22e" ${ink(2)}/><path d="M34,-306 L34,-278" ${ink(2)}/></g>`,
  hat: (x, y, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><ellipse cx="0" cy="0" rx="70" ry="14" fill="#f2d04a" ${ink()}/><path d="M-40,-2 L-36,-44 L36,-44 L40,-2Z" fill="#f2d04a" ${ink()}/><path d="M-38,-16 L38,-16" stroke="#d64545" stroke-width="10"/></g>`,
  cane: (x, y, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M0,0 L0,-170 C0,-200 34,-200 34,-176" fill="none" stroke="${CC.ink}" stroke-width="11" stroke-linecap="round"/><path d="M0,0 L0,-170 C0,-200 34,-200 34,-176" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`,
  newspaper: (x, y, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><rect x="-50" y="-34" width="100" height="68" fill="#f4ecd2" ${ink(2.6)}/><path d="M-40,-20 L40,-20 M-40,-8 L10,-8 M-40,4 L40,4 M-40,16 L20,16" stroke="#777" stroke-width="4"/></g>`,
  pancakes: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="70" ry="14" fill="#fff" ${ink()}/>${[0, 1, 2, 3].map((i) => `<ellipse cx="0" cy="${-12 - i * 14}" rx="54" ry="12" fill="#e3a54a" ${ink(2.4)}/>`).join('')}<rect x="-16" y="-72" width="32" height="12" fill="#ffe56a" ${ink(2)}/></g>`,
  door: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-70" y="-300" width="140" height="300" fill="#a8693a" ${ink()}/><rect x="-50" y="-270" width="100" height="100" fill="#8a5a2a" ${ink(2.4)}/><rect x="-50" y="-150" width="100" height="120" fill="#8a5a2a" ${ink(2.4)}/><circle cx="48" cy="-150" r="8" fill="#e9c35c" ${ink(2)}/></g>`,
  window: (x, y, w = 150, h = 130, sky = '#9fd4ff') => `<g transform="translate(${x},${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${sky}" ${ink()}/><path d="M0,${-h / 2} L0,${h / 2} M${-w / 2},0 L${w / 2},0" ${ink(5)}/><path d="M${-w / 2 - 14},${-h / 2 - 8} L${-w / 2 + 30},${-h / 2 - 8} L${-w / 2 + 10},${h / 2} L${-w / 2 - 14},${h / 2}Z M${w / 2 + 14},${-h / 2 - 8} L${w / 2 - 30},${-h / 2 - 8} L${w / 2 - 10},${h / 2} L${w / 2 + 14},${h / 2}Z" fill="#f6c0c8" ${ink(2.4)}/></g>`,
  bars: (n = 7, w = 560, h = 470) => Array.from({ length: n }, (_, i) => `<rect x="${(i + 0.5) * (w / n) - 7}" y="0" width="14" height="${h}" fill="#5b2a99" stroke="#c68cff" stroke-width="3"/>`).join(''),
  dumbbell: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-40" y="-4" width="80" height="8" fill="#999" ${ink(2)}/><rect x="-54" y="-18" width="16" height="36" rx="4" fill="#555" ${ink(2)}/><rect x="38" y="-18" width="16" height="36" rx="4" fill="#555" ${ink(2)}/></g>`,
  crown: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-40,0 L-46,-44 L-20,-20 L0,-54 L20,-20 L46,-44 L40,0Z" fill="#ffd22e" ${ink()}/><circle cx="0" cy="-14" r="6" fill="#d64545" ${ink(1.6)}/></g>`,
  hammer: (x, y, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M0,0 L0,-80" stroke="#8a5a2a" stroke-width="12" stroke-linecap="round"/><rect x="-24" y="-96" width="48" height="22" rx="4" fill="#888" ${ink(2.4)}/></g>`,
  sunglasses: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-44,-8 L-6,-8 L-10,12 C-14,22 -38,22 -42,12Z M6,-8 L44,-8 L42,12 C38,22 14,22 10,12Z" fill="#141414" ${ink(2)}/><path d="M-6,-6 C-2,-10 2,-10 6,-6 M-44,-8 L-60,-12 M44,-8 L60,-12" fill="none" ${ink(3)}/><path d="M-36,-2 L-26,-2 M14,-2 L24,-2" stroke="#fff" stroke-width="3"/></g>`,
  lemonade: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-22,-70 L22,-70 L18,0 L-18,0Z" fill="#fff59a" ${ink(2.6)}/><path d="M8,-70 L22,-104" ${ink(4)}/><circle cx="-22" cy="-68" r="12" fill="#ffd22e" ${ink(2)}/></g>`,
  plate: (x, y, s = 1, full = false) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="80" ry="20" fill="#fff" ${ink()}/><ellipse cx="0" cy="-2" rx="56" ry="12" fill="none" stroke="#9ac0e8" stroke-width="3"/>
    ${full ? `<path d="M-50,-6 C-40,-50 40,-50 50,-6Z" fill="#e3a54a" ${ink(2.4)}/><circle cx="-16" cy="-24" r="9" fill="#a8432a" ${ink(1.6)}/><circle cx="12" cy="-30" r="9" fill="#a8432a" ${ink(1.6)}/><path d="M-30,-14 C-10,-20 10,-12 30,-16" stroke="#4fae6a" stroke-width="5" fill="none"/>` : `<path d="M-30,-4 C-10,-8 10,-2 30,-6" stroke="#f3c64a" stroke-width="3" fill="none" opacity=".7"/>`}</g>`,
  fork: (x, y, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M0,0 L0,-60 M-8,-60 L-8,-84 M0,-60 L0,-86 M8,-60 L8,-84 M-8,-60 L8,-60" fill="none" stroke="#666" stroke-width="5" stroke-linecap="round"/></g>`,
  blanket: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-110,0 C-120,-80 -70,-150 0,-150 C70,-150 120,-80 110,0Z" fill="#7fb6e0" ${ink()}/><path d="M-90,-40 L90,-40 M-70,-90 L70,-90" stroke="#fff" stroke-width="8" opacity=".7"/><path d="M-110,0 C-120,-80 -70,-150 0,-150 C70,-150 120,-80 110,0Z" fill="none" ${ink()}/></g>`,
  bed: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-220" y="-180" width="30" height="180" fill="#a8693a" ${ink()}/><rect x="190" y="-120" width="30" height="120" fill="#a8693a" ${ink()}/>
    <rect x="-200" y="-90" width="400" height="60" fill="#fff" ${ink()}/><ellipse cx="-150" cy="-104" rx="50" ry="22" fill="#fff" ${ink()}/></g>`,
  boardgame: (x, y, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M-110,0 L110,0 L80,-50 L-80,-50Z" fill="#7fb6e0" ${ink()}/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${-66 + i * 22}" y="-36" width="18" height="12" fill="${i % 2 ? '#ffd22e' : '#d64545'}" ${ink(1.4)}/>`).join('')}<circle cx="-40" cy="-60" r="8" fill="#4fae6a" ${ink(2)}/><rect x="30" y="-72" width="18" height="18" fill="#fff" ${ink(2)}/></g>`,
  pedestal: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-60,0 L60,0 L50,-20 L-50,-20Z M-40,-20 L40,-20 L40,-120 L-40,-120Z M-56,-120 L56,-120 L56,-138 L-56,-138Z" fill="#efe8dc" ${ink()}/></g>`,
  rays: (x, y, n = 14, r1 = 60, r2 = 400, c = '#fff59a') => `<g transform="translate(${x},${y})">${Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, b = a + TAU / n / 2; return `<path d="M${fx1(Math.cos(a) * r1)},${fx1(Math.sin(a) * r1)} L${fx1(Math.cos(a) * r2)},${fx1(Math.sin(a) * r2)} L${fx1(Math.cos(b) * r2)},${fx1(Math.sin(b) * r2)} L${fx1(Math.cos(b) * r1)},${fx1(Math.sin(b) * r1)}Z" fill="${c}"/>`; }).join('')}</g>`,
  motion: (x, y, len = 80, n = 3, gap = 16, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot})">${Array.from({ length: n }, (_, i) => `<path d="M0,${i * gap} L${len - i * 14},${i * gap}" ${ink(3)}/>`).join('')}</g>`,
  heart: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><g class="twinkle"><path d="M0,8 C-20,-6 -16,-26 -4,-24 C0,-23 0,-18 0,-16 C0,-18 0,-23 4,-24 C16,-26 20,-6 0,8Z" fill="#ff4f7b" ${ink(2)}/></g></g>`,
  sparkle: (x, y, s = 1, c = '#ffd22e') => `<g transform="translate(${x},${y}) scale(${s})"><g class="twinkle"><path d="M0,-20 L5,-5 L20,0 L5,5 L0,20 L-5,5 L-20,0 L-5,-5Z" fill="${c}" ${ink(1.8)}/></g></g>`,
  question: (x, y, s = 1) => `<text x="${x}" y="${y}" font-family="Bangers,sans-serif" font-size="${60 * s}" fill="${CC.ink}" text-anchor="middle">?</text>`,
};

// SFX lettering: chunky outlined words
function sfx(text, x, y, size = 54, rot = -8, fill = '#ffd22e', cls = 'pulse') {
  return `<g transform="translate(${x},${y}) rotate(${rot})"><g class="${cls}"><text text-anchor="middle" font-family="Bangers,Comic Neue,sans-serif" font-size="${size}" letter-spacing="2"
    fill="${fill}" stroke="${CC.ink}" stroke-width="${size * 0.12}" paint-order="stroke" stroke-linejoin="round">${esc(text)}</text></g></g>`;
}
// small hand-lettered label
function label(text, x, y, size = 20, rot = 0, fill = CC.ink) {
  return `<text x="${x}" y="${y}" transform="rotate(${rot},${x},${y})" text-anchor="middle" font-family="Comic Neue,sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${esc(text)}</text>`;
}
