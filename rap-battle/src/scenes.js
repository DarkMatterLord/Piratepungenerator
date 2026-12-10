// ===== scenes: title, round cards, divine arena, comic page, ending =====
const L = {}; // layer nodes, filled by main
const Scenes = {};

function flash(color = '#fff', peak = 0.9, dur = 0.5) {
  const f = L.flash; f.setAttribute('fill', color);
  Tweens.add(dur, (p) => f.setAttribute('opacity', (peak * (1 - p)).toFixed(3)), { ease: ease.out, tag: 'fx' });
}
function worldToScreen(x, y) {
  const r = -Cam.r * Math.PI / 180;
  const dx = (x - Cam.x) * Cam.z, dy = (y - Cam.y) * Cam.z;
  return { x: 800 + dx * Math.cos(r) + dy * Math.sin(r), y: 450 - dx * Math.sin(r) + dy * Math.cos(r) };
}
function screenToWorld(x, y) { return { x: Cam.x + (x - 800) / Cam.z, y: Cam.y + (y - 450) / Cam.z }; }

// ---------- HUD: round label, lyric caption, stage direction ----------
const HUD = {
  showCaps: true,
  build() {
    L.hud.innerHTML = `
      <linearGradient id="gCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e1"/><stop offset=".55" stop-color="#ffe08a"/><stop offset="1" stop-color="#f0b43c"/></linearGradient>
      <linearGradient id="gCapBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05020c" stop-opacity="0"/><stop offset=".55" stop-color="#05020c" stop-opacity=".62"/><stop offset="1" stop-color="#05020c" stop-opacity=".82"/></linearGradient>
      <g id="hudLabel" opacity="0"></g>
      <g id="hudCap"><rect id="capBand" x="0" y="660" width="1600" height="240" fill="url(#gCapBand)" opacity="0"/><g id="capText"></g></g>
      <g id="hudDir" opacity="0"></g>`;
    this.label = $id('hudLabel'); this.capBand = $id('capBand'); this.capText = $id('capText'); this.dir = $id('hudDir');
    this.words = [];
  },
  setLabel(text, style) {
    if (this._label === text + style) return; this._label = text + style;
    if (!text) { this.label.setAttribute('opacity', 0); return; }
    if (style === 'comic') {
      const w = Measure.w(text, "26px Bangers") + 36;
      this.label.innerHTML = `<g transform="translate(28,24) rotate(-2)"><rect width="${w}" height="44" fill="#fff59a" stroke="#151210" stroke-width="4"/><text x="18" y="32" font-family="Bangers,sans-serif" font-size="26" letter-spacing="1.5" fill="#151210">${esc(text)}</text></g>`;
    } else {
      this.label.innerHTML = `<g transform="translate(36,52)"><text font-family="Cinzel,serif" font-weight="700" font-size="22" letter-spacing="3" fill="#ffe7a6" stroke="#12062a" stroke-width="5" paint-order="stroke">${esc(text)}</text>
        <path d="M0,14 L${Measure.w(text, "700 22px Cinzel") + 30},14" stroke="#c68cff" stroke-width="2" opacity=".8"/></g>`;
    }
    this.label.setAttribute('opacity', 1);
  },
  setCaption(text, style = 'god') {
    this.words = [];
    if (!text) { this.capText.innerHTML = ''; this.capBand.setAttribute('opacity', 0); return; }
    const font = style === 'god' ? "700 40px Cinzel" : "700 34px 'Comic Neue'";
    const lines = wrapBalanced(text, font, 1340);
    const lh = 52; const base = 836 - (lines.length - 1) * lh;
    let s = '';
    let wi = 0;
    if (style === 'god') {
      s += `<text text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="40" letter-spacing=".5" fill="url(#gCap)" stroke="#1a0833" stroke-width="7" stroke-linejoin="round" paint-order="stroke">`;
    } else {
      s += `<text text-anchor="middle" font-family="'Comic Neue',sans-serif" font-weight="700" font-size="34" fill="#fff" stroke="#151210" stroke-width="7" stroke-linejoin="round" paint-order="stroke">`;
    }
    lines.forEach((ln, i) => {
      s += `<tspan x="800" y="${base + i * lh}">`;
      const ws = ln.split(' ');
      ws.forEach((w, j) => { s += `<tspan class="cw" data-i="${wi++}">${esc(w)}${j < ws.length - 1 ? ' ' : ''}</tspan>`; });
      s += '</tspan>';
    });
    s += '</text>';
    this.capText.innerHTML = s;
    this.words = Array.from(this.capText.querySelectorAll('.cw'));
    this.capBand.setAttribute('opacity', this.showCaps ? 1 : 0);
    this.capText.style.display = this.showCaps ? '' : 'none';
    this.progress(0);
  },
  // p: 0..1 through the cue; k (optional): how many words have been sung so far, from the song's word timings
  progress(p, k) {
    const n = this.words.length; if (!n) return;
    if (k != null) { this.words.forEach((w, i) => w.setAttribute('opacity', i < k ? 1 : 0.24)); return; }
    const kk = clamp(p / 0.8, 0, 1) * n;
    this.words.forEach((w, i) => { const a = clamp(kk - i + 0.6, 0.18, 1); w.setAttribute('opacity', a.toFixed(2)); });
  },
  setDir(text, style = 'god') {
    if (!text) { this.dir.setAttribute('opacity', 0); return; }
    const t = text.replace(/^\[|\]$/g, '');
    if (style === 'comic') {
      const w = Measure.w(t.toUpperCase(), "700 24px 'Comic Neue'") + 40;
      this.dir.innerHTML = `<g transform="translate(${1600 - w - 30},28)"><rect width="${w}" height="42" fill="#fff" stroke="#151210" stroke-width="3.5"/><text x="${w / 2}" y="29" text-anchor="middle" font-family="'Comic Neue',sans-serif" font-weight="700" font-size="22" fill="#151210">${esc(t.toUpperCase())}</text></g>`;
    } else {
      this.dir.innerHTML = `<text x="1564" y="62" text-anchor="end" font-family="Cinzel,serif" font-weight="700" font-size="20" letter-spacing="2" fill="#d9c7ff" stroke="#12062a" stroke-width="5" paint-order="stroke" font-style="italic">~ ${esc(t)} ~</text>`;
    }
    this.dir.setAttribute('opacity', 1);
  },
  setCapsVisible(v) { this.showCaps = v; this.capText.style.display = v ? '' : 'none'; this.capBand.setAttribute('opacity', v && this.words.length ? 1 : 0); },
};

// =================================================================
// TITLE
// =================================================================
Scenes.title = {
  build() {
    const st = {};
    L.back.innerHTML = '';
    const g = st.g = grp(L.scene);
    // divine half
    g.innerHTML = `
      <defs><linearGradient id="gTitleSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0520"/><stop offset=".6" stop-color="#3b1670"/><stop offset="1" stop-color="#8a3aa0"/></linearGradient>
      <clipPath id="cpL"><path d="M0,0 L940,0 L700,900 L0,900Z"/></clipPath><clipPath id="cpR"><path d="M940,0 L1600,0 L1600,900 L700,900Z"/></clipPath></defs>
      <g id="tL" clip-path="url(#cpL)"><rect width="1600" height="900" fill="url(#gTitleSky)"/><rect width="1600" height="900" fill="url(#pStars)" opacity=".7"/>
        <g id="tGod"></g></g>
      <g id="tR" clip-path="url(#cpR)"><rect width="1600" height="900" fill="#f4ecd2"/><rect width="1600" height="900" fill="url(#pDotsRed)" opacity=".55"/>
        ${PROP.rays(1260, 560, 20, 60, 1100, '#ffd8a0')}
        <g id="tCat" transform="translate(1040,170) scale(1.18)">${PROP.armchair(280, FLOOR + 74, 1, '#c0463a')}${cat({ x: 280, y: FLOOR + 24, s: 0.98, pose: 'sit', expr: 'smug', armL: [36, 50], armR: [36, 50] })}${PROP.armchairFront(280, FLOOR + 74, 1, '#c0463a')}${PROP.lasagna(500, 380, 0.7)}</g></g>
      <path d="M940,0 L700,900" stroke="#fff" stroke-width="10"/><path d="M940,0 L700,900" stroke="#b45cff" stroke-width="26" opacity=".35"/>
      <g id="tTitles">
        <text x="70" y="140" font-family="Cinzel,serif" font-weight="900" font-size="92" letter-spacing="4" fill="url(#gCap)" stroke="#1a0833" stroke-width="10" paint-order="stroke">DESTRUCTION</text>
        <text x="1540" y="140" text-anchor="end" font-family="Bangers,sans-serif" font-size="118" letter-spacing="4" fill="#ff5a3c" stroke="#151210" stroke-width="12" paint-order="stroke" transform="rotate(-3,1540,140)">DIGESTION</text>
        <text x="800" y="856" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="26" letter-spacing="6" fill="#fff" stroke="#120626" stroke-width="6" paint-order="stroke">A RAP BATTLE IN FOUR ROUNDS</text>
      </g>
      <g id="tVS" transform="translate(820,450)"><g id="tVSi">
        <path d="M0,-150 L34,-60 L130,-84 L66,-10 L140,60 L40,54 L20,150 L-20,70 L-110,120 L-70,30 L-150,-20 L-56,-48 L-60,-140Z" fill="#ffd22e" stroke="#151210" stroke-width="8" stroke-linejoin="round"/>
        <text y="40" text-anchor="middle" font-family="Bangers,sans-serif" font-size="128" fill="#d62a2a" stroke="#151210" stroke-width="9" paint-order="stroke">VS</text></g></g>`;
    st.god = makeGod($id('tGod'), { x: 380, y: 1010, s: 1.06, pose: 'orb', expr: 'smug' });
    st.god.hakai = 1; st.god.aura = 2;
    st.tL = $id('tL'); st.tR = $id('tR'); st.vs = $id('tVSi'); st.titles = $id('tTitles');
    Cam.set(800, 450, 1); Cam.drift = 0;
    FX.emitters.push({ fn: (dt) => { if (Math.random() < dt * 30) FX.add({ x: rand(0, 700), y: 920, vx: rand(-10, 10), vy: rand(-160, -60), life: rand(1.5, 3), size: rand(1.5, 3.5), color: Math.random() < 0.5 ? '#d9a8ff' : '#ffd36b' }); } });
    st.boltT = 0.5;
    return st;
  },
  cue(st, cue, o) {
    HUD.setLabel(''); HUD.setCaption(''); HUD.setDir('');
    if (o.seek) return;
    setT(st.tL, -900, 0); setT(st.tR, 900, 0); st.vs.setAttribute('transform', 'scale(0)'); st.titles.setAttribute('opacity', 0);
    Tweens.add(0.9, (p) => { setT(st.tL, -900 * (1 - p), 0); setT(st.tR, 900 * (1 - p), 0); }, { ease: ease.out });
    Tweens.add(0.5, (p) => st.vs.setAttribute('transform', `scale(${p}) rotate(${(1 - p) * -40})`), { ease: ease.pop, delay: 1.0, done: () => { Cam.kick(18); flash('#fff', 0.8, 0.4); Music.sfx('stinger'); } });
    Tweens.add(0.8, (p) => st.titles.setAttribute('opacity', p), { delay: 1.3 });
    later(0.2, () => Music.sfx('whoosh'));
    Cam.to(800, 450, 1.05, Math.max(4, o.dur), ease.io);
    if (o.dur > 8) later(o.dur * 0.49, () => { Cam.kick(14); flash('#c68cff', 0.45, 0.5); st.boltT = 0; Music.sfx('thunder'); });
  },
  update(st, dt, o) {
    st.god.update(dt);
    st.boltT -= dt;
    if (st.boltT < 0) { st.boltT = rand(0.8, 2.2); FX.bolt(rand(60, 640), -10, rand(100, 700), rand(260, 520), { width: 2.4 }); }
    if (st.god.hakai > 0.5 && Math.random() < dt * 8) { const op = st.god.orbPos(); FX.burst(op.x, op.y, 2, { min: 20, max: 80, colors: ['#e9c8ff', '#b45cff'], lmin: 0.3, lmax: 0.6, smin: 1.5, smax: 3 }); }
  },
};

// =================================================================
// ROUND CARDS (god style)
// =================================================================
Scenes.godCard = {
  build(ctx) {
    const st = {}; const c = ctx.cue; const angry = c.round === 3;
    L.back.innerHTML = `<rect width="1600" height="900" fill="${angry ? '#16030c' : '#07020f'}"/><rect width="1600" height="900" fill="url(#pStars)" opacity=".8"/>
      <ellipse cx="800" cy="430" rx="700" ry="420" fill="url(#gGlowV)" opacity="${angry ? 0.5 : 0.8}"/>${angry ? '<rect width="1600" height="900" fill="#ff1a3c" opacity=".22"/>' : ''}`;
    const g = st.g = grp(L.scene);
    g.innerHTML = `<g id="cSig" transform="translate(800,400)">${sigilSVG(150)}</g>
      <g id="cTxt" opacity="0">
        <text x="800" y="440" text-anchor="middle" font-family="Cinzel,serif" font-weight="900" font-size="120" letter-spacing="10" fill="url(#gCap)" stroke="#1a0833" stroke-width="12" paint-order="stroke">${esc(c.title)}</text>
        <text x="800" y="520" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="36" letter-spacing="8" fill="${angry ? '#ffb3c4' : '#e3cfff'}" stroke="#12062a" stroke-width="6" paint-order="stroke">${esc(c.sub)}</text>
        <text x="800" y="600" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-style="italic" font-size="24" letter-spacing="3" fill="#bfa9e6">~ ${esc(c.dir)} ~</text></g>`;
    st.sig = $id('cSig'); st.txt = $id('cTxt'); st.angry = angry;
    Cam.set(800, 450, 1); Cam.drift = 0.5;
    FX.emitters.push({ fn: (dt) => { if (Math.random() < dt * 60) { const a = rand(0, TAU); const r = rand(600, 900); FX.add({ x: 800 + Math.cos(a) * r, y: 420 + Math.sin(a) * r * 0.6, vx: -Math.cos(a) * 420, vy: -Math.sin(a) * 250, life: 1.4, size: rand(1.5, 3.5), drag: 0.995, color: angry ? '#ff9fb4' : '#e2c8ff' }); } } });
    return st;
  },
  cue(st, cue, o) {
    HUD.setLabel(''); HUD.setCaption(''); HUD.setDir('');
    if (o.seek) { st.txt.setAttribute('opacity', 1); return; }
    const q = clamp(o.dur / 6, 0.22, 1);   // a short gap in the song gets a quick stinger version
    st.sig.setAttribute('transform', 'translate(800,400) scale(0.2)');
    Tweens.add(1.6 * q, (p) => st.sig.setAttribute('transform', `translate(800,400) scale(${0.2 + p * 1.1}) rotate(${p * 90})`), { ease: ease.out });
    Tweens.add(0.9 * q, (p) => st.txt.setAttribute('opacity', p), { delay: 0.9 * q });
    later(0.9 * q, () => { Cam.kick(st.angry ? 16 : 8); flash(st.angry ? '#ff3d6e' : '#c68cff', 0.5, 0.6 * Math.max(q, 0.5)); Music.sfx('stinger'); });
    if (st.angry) for (let i = 0; i < 4; i++) { const at = (1.4 + i * 0.75) * Math.max(q, 0.45); if (at < o.dur - 0.15) later(at, () => { Cam.kick(10); Music.sfx('boom', 0.6); }); }
  },
  update(st, dt, o) {
    st.sig.firstChild && (st.sig.style.opacity = 0.7 + Math.sin(o.t * 5) * 0.3);
  },
};

// =================================================================
// ARENA — the god's world
// =================================================================
const GOD_Y = 840, GOD_S = 0.92;
const WIN_X = 1190, WIN_Y = 345, WIN_S = 0.8;
function arenaFrame(name, side, gx) {
  const sx = side === 'L' ? 520 : side === 'R' ? 1000 : 800;
  const F = {
    full: [1, 450], low: [1.1, 500], mid: [1.75, 300], close: [3.3, 192], eyes: [8, 193], wide: [0.74, 400], face: [2.4, 230], chest: [2.2, 330],
  }[name] || [1, 450];
  const z = F[0];
  return { x: gx + (800 - sx) / z, y: F[1], z };
}

Scenes.arena = {
  build(ctx) {
    const st = { bg: ctx.cue.bg || 'waste', aura: 1, auraT: 1, mood: 'storm', moodV: 0, boltT: 1, t: 0, vis: [], win: null };
    const throne = st.bg === 'throne';
    // --- backdrop (screen space)
    L.back.innerHTML = '';
    const back = st.back = grp(L.back);
    back.innerHTML = throne
      ? `<linearGradient id="gSkyT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03010a"/><stop offset=".6" stop-color="#140a33"/><stop offset="1" stop-color="#2a1458"/></linearGradient>
         <rect width="1600" height="900" fill="url(#gSkyT)"/><rect width="1600" height="900" fill="url(#pStars)"/>
         <g opacity=".85"><ellipse cx="300" cy="220" rx="420" ry="150" fill="#5a2aa0" opacity=".25" transform="rotate(-18,300,220)"/><ellipse cx="1180" cy="160" rx="360" ry="110" fill="#2a6ab0" opacity=".18" transform="rotate(12,1180,160)"/></g>
         <g transform="translate(1230,170)"><circle r="96" fill="#d9b3ff"/><circle r="96" fill="url(#gHakai)" opacity=".25"/><ellipse rx="170" ry="26" fill="none" stroke="#f1dcff" stroke-width="6" opacity=".7" transform="rotate(-14)"/><circle cx="-30" cy="-20" r="22" fill="#b993e6" opacity=".6"/></g>`
      : `<linearGradient id="gSkyW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0620"/><stop offset=".45" stop-color="#2e1260"/><stop offset=".75" stop-color="#5c2384"/><stop offset="1" stop-color="#9a4a96"/></linearGradient>
         <rect width="1600" height="900" fill="url(#gSkyW)"/><rect width="1600" height="560" fill="url(#pStars)" opacity=".35"/>`;
    st.mood = grp(back); st.mood.innerHTML = '<rect width="1600" height="900" fill="#ff1a3c"/>'; st.mood.setAttribute('opacity', 0);
    st.visBack = grp(back);
    // --- world
    const w = st.world = grp(L.scene);
    let s = '';
    if (!throne) {
      // clouds
      for (let i = 0; i < 7; i++) {
        const cx = -400 + i * 380, cy = 120 + (i % 3) * 60;
        s += `<g class="cloud" data-x="${cx}" data-y="${cy}" data-v="${(8 + (i % 3) * 5)}"><path d="M-260,40 C-250,-10 -170,-40 -110,-20 C-80,-70 20,-80 60,-34 C120,-60 220,-30 230,20 C280,30 290,70 240,80 L-240,80 C-300,80 -300,46 -260,40Z" fill="#3a1a6a" opacity="${0.55 - (i % 3) * 0.12}"/>
          <path d="M-240,74 C-180,60 -60,70 0,62 C80,56 180,66 240,74" stroke="#c68cff" stroke-width="3" opacity=".35" fill="none"/></g>`;
      }
      // mesas
      s += `<path d="M-800,700 L-800,560 L-640,540 L-600,470 L-470,460 L-430,520 L-300,530 L-220,600 L-60,610 L20,560 L180,555 L230,610 L420,620 L520,590 L700,600 L760,640 L980,630 L1080,560 L1240,550 L1300,500 L1460,495 L1520,560 L1700,580 L1820,620 L2000,610 L2100,540 L2300,530 L2400,700Z" fill="#2a1546"/>
        <path d="M-800,560 L-640,540 L-600,470 L-470,460 L-430,520 L-300,530 L-220,600 L-60,610 L20,560 L180,555 L230,610 L420,620 L520,590 L700,600 L760,640 L980,630 L1080,560 L1240,550 L1300,500 L1460,495 L1520,560 L1700,580 L1820,620 L2000,610 L2100,540 L2300,530" fill="none" stroke="#b77de0" stroke-width="2.5" opacity=".55"/>
        <path d="M-800,720 L-800,640 L-500,630 L-380,660 L-100,650 L200,680 L500,660 L760,690 L1100,670 L1400,690 L1700,660 L2000,690 L2400,650 L2400,720Z" fill="#3a2050"/>`;
    } else {
      s += `<path d="M-900,720 L2500,720 L2500,1500 L-900,1500Z" fill="#100822"/>`;
    }
    w.innerHTML = s;
    st.visFar = grp(w);
    // rocks
    st.rocks = [];
    const rr = rng(throne ? 3 : 11);
    const rocksG = grp(w);
    for (let i = 0; i < (throne ? 5 : 9); i++) {
      const sz = 16 + rr() * 46; const x = -300 + rr() * 2200; const y = 120 + rr() * 480;
      const pts = []; const n = 6 + Math.floor(rr() * 3);
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU; const r = sz * (0.7 + rr() * 0.5); pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.8]); }
      const d = 'M' + pts.map((p) => fx1(p[0]) + ',' + fx1(p[1])).join('L') + 'Z';
      const g = grp(rocksG);
      g.innerHTML = `<path d="${d}" fill="${throne ? '#3b2d5c' : '#6d5a7a'}" stroke="#1d1030" stroke-width="2.5"/><path d="${d}" fill="#000" opacity=".35" transform="translate(0,${sz * 0.25}) scale(.9,.6)"/>
        <path d="M${fx1(pts[n - 1][0])},${fx1(pts[n - 1][1])} L${fx1(pts[0][0])},${fx1(pts[0][1])} L${fx1(pts[1][0])},${fx1(pts[1][1])}" stroke="#e3c8ff" stroke-width="2.5" fill="none" opacity=".6"/>
        <ellipse cx="0" cy="${sz}" rx="${sz}" ry="${sz * 0.3}" fill="url(#gGlowV)" opacity=".6"/>`;
      st.rocks.push({ g, x, y, ph: rr() * TAU, sp: 0.5 + rr() * 0.8, rot: rr() * 360, vr: (rr() - 0.5) * 10, base: y });
    }
    // ground
    const gr = grp(w);
    gr.innerHTML = throne
      ? `<path d="M-200,812 C200,790 1400,790 1800,812 L1700,880 C1200,940 400,940 -100,880Z" fill="#2c2148" stroke="#0e0820" stroke-width="3"/>
         <path d="M-200,812 C200,790 1400,790 1800,812" stroke="#c68cff" stroke-width="3" fill="none" opacity=".7"/>
         <path d="M-100,880 C400,940 1200,940 1700,880 L1500,1200 L100,1200Z" fill="#160e2a"/>
         ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 190 - 40},${820} l20,-10 l20,10 l-20,10z" fill="#c68cff" opacity=".5"/>`).join('')}`
      : `<path d="M-900,760 L2500,760 L2500,1600 L-900,1600Z" fill="#5a3d52"/>
         <path d="M-900,760 L2500,760" stroke="#c9a0c0" stroke-width="3" opacity=".5"/>
         <path d="M-900,800 C-400,790 200,812 800,804 C1400,796 2000,816 2500,806 L2500,1600 L-900,1600Z" fill="#6b4a5c"/>
         <g class="cracks" fill="none" stroke-linejoin="round" stroke-linecap="round">
           <path d="M200,900 L320,860 L420,900 L560,870 L640,920 M640,920 L760,880 L900,930 L1040,890 L1180,940 M420,900 L460,980 M900,930 L880,1010 M1180,940 L1320,900 L1500,950" stroke="#b45cff" stroke-width="10" opacity=".35"/>
           <path d="M200,900 L320,860 L420,900 L560,870 L640,920 M640,920 L760,880 L900,930 L1040,890 L1180,940 M420,900 L460,980 M900,930 L880,1010 M1180,940 L1320,900 L1500,950" stroke="#f1d2ff" stroke-width="3"/>
           <path d="M-200,850 L-60,830 L60,870 M1600,840 L1760,870 L1900,836" stroke="#f1d2ff" stroke-width="2.4" opacity=".8"/></g>
         ${Array.from({ length: 14 }, (_, i) => `<path d="M${-500 + i * 230},${812 + (i % 3) * 8} l14,-8 l18,4 l6,8 l-30,4z" fill="#3e2738"/>`).join('')}`;
    st.cracks = gr.querySelector('.cracks');
    // shadow + god
    st.shadow = el('ellipse', { cx: 560, cy: GOD_Y + 4, rx: 120, ry: 18, fill: '#000', opacity: 0.35 }, w);
    st.godX = ctx.cue.side === 'C' ? 800 : 560;
    st.god = makeGod(w, { x: st.godX, y: GOD_Y, s: GOD_S, pose: 'idle', expr: 'smug' });
    st.throneG = null;
    st.near = grp(w);
    // emitters
    FX.emitters.push({ fn: (dt) => this.emit(st, dt) });
    st.clouds = Array.from(w.querySelectorAll('.cloud')).map((g) => ({ g, x: +g.dataset.x, y: +g.dataset.y, v: +g.dataset.v }));
    Cam.drift = 0.6;
    return st;
  },
  emit(st, dt) {
    const g = st.god; const a = st.aura;
    // aura flames hugging the silhouette
    const n = a * 70 * dt; let k = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    while (k-- > 0) {
      const t = Math.random();
      const ly = -t * 760; const wid = t < 0.55 ? 70 : t < 0.8 ? 95 : 55;
      const lx = (Math.random() * 2 - 1) * wid;
      const p = g.toWorld(lx, ly);
      const hot = Math.random() < 0.25;
      FX.add({ x: p.x, y: p.y, vx: rand(-20, 20), vy: -rand(70, 200) * (0.6 + a * 0.3), life: rand(0.5, 1.1), size: rand(14, 34) * g.s * (0.7 + a * 0.25), color: hot ? '#f6e1ff' : Math.random() < 0.5 ? '#b45cff' : '#d04fe0', shape: 'flame', drag: 0.97, alpha: 0.55 });
    }
    // embers drifting up across the scene
    if (Math.random() < dt * (8 + a * 10)) FX.add({ x: Cam.x + rand(-900, 900) / Cam.z, y: Cam.y + 480 / Cam.z, vx: rand(-20, 20), vy: -rand(40, 120), life: rand(2, 4), size: rand(1.2, 3), color: Math.random() < 0.6 ? '#e2b8ff' : '#ffd36b', drag: 0.995 });
    // debris lifting when aura is high
    if (a >= 2.5 && Math.random() < dt * 12) FX.add({ x: g.x + rand(-300, 300), y: GOD_Y + 10, vx: rand(-15, 15), vy: -rand(80, 220), life: rand(1, 2), size: rand(3, 7), color: '#8a6a80', shape: 'shard', glow: false, drag: 0.99 });
    // orb crackle
    if (g.hakai > 0.5 && Math.random() < dt * 14) { const op = g.orbPos(); FX.burst(op.x, op.y, 2, { min: 30, max: 110, colors: ['#f1d2ff', '#b45cff'], lmin: 0.25, lmax: 0.5, smin: 1.2, smax: 2.6 }); if (Math.random() < 0.3) FX.bolt(op.x, op.y, op.x + rand(-60, 60) * g.s, op.y + rand(-60, 60) * g.s, { width: 1.2, life: 0.12, branches: 0, jag: 8 }); }
  },
  apply(st, c, o = {}) {
    const g = st.god; const inst = !!o.seek;
    if (c.pose) { g.setPose(c.pose, inst ? 0 : (c.poseDur ?? 0.45)); g.clapT = c.pose === 'clap' ? 1 : 0; g.wag = c.pose === 'wag' ? 1 : 0; }
    if (c.expr) g.setExpr(c.expr, inst);
    if (c.aura != null) st.auraT = c.aura;
    if (c.hakai != null) { if (inst) g.hakai = c.hakai; else Tweens.add(0.35, (p) => { g.hakai = lerp(g.hakai, c.hakai, p); }, { ease: ease.out }); g.hakaiArm = c.hakaiArm || (c.pose === 'orbR' ? 'R' : 'L'); }
    if (c.side) st.side = c.side;
    if (c.mood) st.moodName = c.mood;
    if (c.tilt != null) Tweens.add(0.4, (p) => { g.headTilt = lerp(g.headTilt, c.tilt, p); });
    if (c.lean != null) Tweens.add(0.4, (p) => { g.lean = lerp(g.lean, c.lean, p); });
    if (c.ears != null) Tweens.add(0.3, (p) => { g.earTw = lerp(g.earTw, c.ears, p); });
    if (c.cam || c.side) {
      const side = st.side || 'C'; const gx = side === 'L' ? 560 : side === 'R' ? 1040 : 800;
      if (gx !== st.godX) { const a = g.x; st.godX = gx; if (inst) g.x = gx; else Tweens.add(0.7, (p) => { g.x = lerp(a, gx, p); }, { ease: ease.io }); }
      const f = arenaFrame(c.cam || st.camName || 'full', side, gx); st.camName = c.cam || st.camName;
      Cam.to(f.x, f.y, f.z, inst ? 0 : (c.camDur ?? 0.9), c.camEase ? ease[c.camEase] : ease.io, c.camR || 0);
    }
    if (c.scale != null) { const a = g.s; if (inst) g.s = c.scale; else Tweens.add(c.scaleDur || 1.2, (p) => { g.s = lerp(a, c.scale, p); }, { ease: ease.io }); }
    if (!inst && c.fx) for (const f of [].concat(c.fx)) this.fx(st, f);
    if (!inst && c.sfx) for (const s of [].concat(c.sfx)) Music.sfx(s);
  },
  fx(st, f) {
    const g = st.god;
    if (f === 'flash') flash('#fff', 0.85, 0.45);
    else if (f === 'vflash') flash('#c68cff', 0.6, 0.6);
    else if (f === 'rflash') flash('#ff3d6e', 0.55, 0.6);
    else if (f === 'shake') Cam.kick(14);
    else if (f === 'bigshake') Cam.kick(28);
    else if (f === 'thunder') this.bolt(st, true);
    else if (f === 'burst') { const p = g.toWorld(0, -420); FX.burst(p.x, p.y, 70, { min: 200, max: 700, colors: ['#f1d2ff', '#b45cff', '#d04fe0'], lmin: 0.5, lmax: 1.2, smin: 3, smax: 8 }); FX.add({ x: p.x, y: p.y, life: 0.7, size: 40, grow: 1400, shape: 'ring', color: '#e9c8ff', lw: 6 }); Cam.kick(16); }
    else if (f === 'ring') { const p = g.toWorld(0, -10); FX.add({ x: p.x, y: p.y, life: 0.9, size: 30, grow: 1100, shape: 'ring', color: '#c68cff', lw: 5 }); }
    else if (f === 'rocks') { for (const r of st.rocks) FX.burst(r.x, r.y, 10, { min: 60, max: 300, colors: ['#8a6a80', '#6d5a7a'], shape: 'shard', glow: false, smin: 3, smax: 9, g: 300 }); for (const r of st.rocks) r.g.setAttribute('opacity', 0); }
    else if (f === 'calm') { st.moodName = 'calm'; }
    else if (f === 'orbpulse') { const op = g.orbPos(); FX.add({ x: op.x, y: op.y, life: 0.6, size: 20, grow: 500, shape: 'ring', color: '#f1d2ff', lw: 4 }); }
  },
  bolt(st, big) {
    const x = Cam.x + rand(-700, 700) / Cam.z, y0 = Cam.y - 520 / Cam.z;
    FX.bolt(x, y0, x + rand(-200, 200) / Cam.z, Cam.y + rand(-100, 250) / Cam.z, { width: (big ? 4 : 2.4) / Math.max(1, Cam.z * 0.6), jag: 50 / Cam.z });
    flash('#e9d2ff', big ? 0.35 : 0.14, 0.3);
    if (big) Music.sfx('thunder', 0.8); else if (Math.random() < 0.4) Music.sfx('crack', 0.3);
  },
  cue(st, cue, o) {
    const c = cue;
    HUD.setLabel(c.label || '', 'god');
    HUD.setCaption(c.t || '', 'god');
    HUD.setDir(c.dir || '', 'god');
    if (!c.side) st.side = (c.win || c.visSide === 'R') ? 'L' : (st.side && c.keepSide ? st.side : 'C');
    if (!c.cam) c.cam = 'full';
    const base = { pose: 'idle', expr: 'smug', aura: 1, hakai: 0, ...c };
    if (o.fresh && !o.seek) { this.apply(st, { ...base, fx: null, sfx: null }, { seek: true }); this.apply(st, { fx: c.fx, sfx: c.sfx }, {}); }
    else this.apply(st, base, o);
    // window + visions
    this.setWindow(st, c.win, o);
    for (const v of st.vis) v.kill(o.seek);
    st.vis = [];
    if (c.vis) for (const name of [].concat(c.vis)) { const V = VIS[name]; if (V) st.vis.push(V(st, c, o)); }
    const el = o.elapsed || 0;
    const beats = (o.dur < 3.2 && c.atQuick) || c.at;   // a short gap in the song plays the quick version of a gag
    if (beats) for (const [f, params] of beats) {
      const when = f * o.dur - el;
      if (when > 0) later(when, () => this.apply(st, params, {}));
      else this.apply(st, { ...params, fx: null, sfx: null }, { seek: true });
    }
  },
  setWindow(st, def, o) {
    const old = st.win;
    if (old && (!def || old.def !== def)) {
      st.win = null;
      if (o.seek) old.g.remove();
      else Tweens.add(0.3, (p) => { old.g.setAttribute('opacity', 1 - p); old.g.setAttribute('transform', `translate(${WIN_X},${WIN_Y}) rotate(${-3 + p * 8}) scale(${WIN_S * (1 - p * 0.3)})`); }, { done: () => old.g.remove() });
    }
    if (def && (!old || old.def !== def)) {
      const g = grp(L.inserts, { opacity: 0 });
      const jag = []; const rr = rng(def.seed || 5);
      for (let i = 0; i <= 20; i++) jag.push([-300 + i * 30, -258 + rr() * 10]);
      for (let i = 0; i <= 16; i++) jag.push([300 + rr() * 10, -258 + i * 32]);
      for (let i = 20; i >= 0; i--) jag.push([-300 + i * 30, 258 + rr() * 10]);
      for (let i = 16; i >= 0; i--) jag.push([-300 - rr() * 10, -258 + i * 32]);
      g.innerHTML = `<ellipse rx="420" ry="340" fill="url(#gGlowV)"/><path d="M${jag.map((p) => fx1(p[0]) + ',' + fx1(p[1])).join('L')}Z" fill="#f4ecd2" stroke="#c68cff" stroke-width="3"/><path d="M${jag.map((p) => fx1(p[0]) + ',' + fx1(p[1])).join('L')}Z" fill="url(#pDotsBig)" opacity=".6"/>`;
      const inner = grp(g, { transform: `translate(${-PW / 2},${-PH / 2})` });
      const pg = buildPanel(inner, def, def.text || '', 0, 0);
      if (def.text) pg.setProgress(1);
      const w = st.win = { g, def, pg, inner };
      if (def.after) w.dyn = def.after(pg, st);
      const tr = (p, r) => g.setAttribute('transform', `translate(${WIN_X},${WIN_Y}) rotate(${r}) scale(${WIN_S * p})`);
      if (o.seek) { g.setAttribute('opacity', 1); tr(1, -3); }
      else { Tweens.add(0.5, (p) => { g.setAttribute('opacity', clamp(p * 2, 0, 1)); tr(0.6 + p * 0.4, -10 + p * 7); }, { ease: ease.back }); Music.sfx('page', 0.8); }
      if (def.beats) for (const [f, fn] of def.beats) { const when = f * o.dur - (o.elapsed || 0); if (when > 0) later(when, () => fn(w, st)); else fn(w, st, true); }
    }
  },
  update(st, dt, o) {
    st.t += dt;
    const g = st.god;
    st.aura = lerp(st.aura, st.auraT, 1 - Math.exp(-dt * 4));
    g.update(dt);
    st.shadow.setAttribute('cx', g.x.toFixed(1)); st.shadow.setAttribute('rx', (130 * g.s / GOD_S).toFixed(1));
    const rage = st.moodName === 'rage' ? 1 : 0;
    st.moodV = lerp(st.moodV, rage ? 0.28 : st.moodName === 'cold' ? 0 : 0, 1 - Math.exp(-dt * 2));
    st.mood.setAttribute('opacity', st.moodV.toFixed(3));
    for (const r of st.rocks) { r.y = r.base + Math.sin(st.t * r.sp + r.ph) * 12 - (st.aura > 2.5 ? 30 : 0); r.rot += r.vr * dt; r.g.setAttribute('transform', `translate(${r.x.toFixed(1)},${r.y.toFixed(1)}) rotate(${r.rot.toFixed(1)})`); }
    for (const c of st.clouds) { c.x += c.v * dt * (st.moodName === 'rage' ? 4 : 1); if (c.x > 2400) c.x = -800; c.g.setAttribute('transform', `translate(${c.x.toFixed(1)},${c.y})`); }
    if (st.cracks) st.cracks.setAttribute('opacity', (0.55 + st.aura * 0.15 + Math.sin(st.t * 3) * 0.1).toFixed(2));
    // lightning cadence by mood
    st.boltT -= dt;
    const mood = st.moodName || 'storm';
    if (st.bg !== 'throne' && mood !== 'calm' && mood !== 'cold' && st.boltT < 0) {
      st.boltT = mood === 'rage' ? rand(0.25, 0.9) : rand(1.6, 4);
      this.bolt(st, mood === 'rage' && Math.random() < 0.5);
    }
    for (const v of st.vis) v.update && v.update(dt, o.p);
    if (st.win) { if (st.win.dyn) st.win.dyn.update(dt); if (st.win.def.text) st.win.pg.setProgress(1); }
    HUD.progress(o.p, o.k);
  },
};

// ---------- visions for the arena ----------
function dissolve(node, sx, sy, w, h, screen = true, colors) {
  Tweens.add(0.9, (p) => node.setAttribute('opacity', (1 - p).toFixed(2)), { ease: ease.in });
  for (let i = 0; i < 60; i++) FX.add({ x: sx + rand(-w / 2, w / 2), y: sy + rand(-h / 2, h / 2), vx: rand(-40, 40), vy: -rand(40, 200), life: rand(0.6, 1.6), size: rand(2, 6), color: (colors || ['#e9c8ff', '#b45cff', '#d04fe0'])[i % 3], screen, drag: 0.97 });
  Music.sfx('hakai', 0.7);
}
const VIS = {
  herald(st, c, o) {
    const g = grp(st.visFar, { transform: 'translate(1260,840) scale(.78)' });
    g.innerHTML = `<g class="bob">${heraldSVG()}</g>`;
    // seeing-orb above the staff, showing the couch cat asleep
    const orb = grp(st.visFar, { transform: 'translate(1377,170)' });
    const id = uid('orb');
    orb.innerHTML = `<circle r="190" fill="url(#gGlowW)" opacity=".25"/><clipPath id="${id}"><circle r="120"/></clipPath><g clip-path="url(#${id})"><g transform="translate(-280,-250) scale(1)" class="orbpanel"></g></g>
      <circle r="120" fill="url(#gHeraldOrb)" stroke="#e9fbff" stroke-width="5"/><ellipse cx="-40" cy="-60" rx="34" ry="18" fill="#fff" opacity=".35" transform="rotate(-30,-40,-60)"/>`;
    const pn = orb.querySelector('.orbpanel');
    pn.innerHTML = BG.living({ window: 430 }) + COMP.chair('sleep').art;
    if (!o.seek) { orb.setAttribute('opacity', 0); Tweens.add(0.8, (p) => orb.setAttribute('opacity', p)); Music.sfx('shimmer', 0.7); }
    const v = { node: g, kill: (inst) => { if (inst) { g.remove(); orb.remove(); } else Tweens.add(0.4, (p) => { g.setAttribute('opacity', 1 - p); orb.setAttribute('opacity', 1 - p); }, { done: () => { g.remove(); orb.remove(); } }); },
      update: (dt, p) => { if (c.orbFade) orb.setAttribute('opacity', clamp(1 - (p - 0.45) * 2.4, 0.08, 1).toFixed(2)); orb.setAttribute('transform', `translate(1377,${(170 + Math.sin(st.t * 1.6) * 6).toFixed(1)})`); } };
    return v;
  },
  warrior(st, c, o) {
    const g = grp(L.inserts); g.innerHTML = `<g class="wr">${warriorSVG()}</g>`; const wr = g.firstChild;
    let x = 1700, y = 320, r = 0, s = 0.9, flicked = false; const D = o.dur;
    const v = { kill: () => g.remove(), update: (dt, p) => {
      if (p < 0.5) { x = lerp(1700, 1020, ease.out(clamp(p / 0.4, 0, 1))); y = 330 + Math.sin(st.t * 3) * 10; }
      else {
        if (!flicked) { flicked = true; Music.sfx('snap'); Music.sfx('whoosh'); Cam.kick(10); const h = worldToScreen(st.god.handPos('R').x, st.god.handPos('R').y); FX.burst(x, y, 30, { screen: true, colors: ['#fff6c8', '#ffcc33'], min: 100, max: 500 }); FX.add({ x: h.x, y: h.y, life: 0.5, size: 10, grow: 400, shape: 'ring', color: '#fff', screen: true, lw: 3 }); }
        const k = (p - 0.5) * D; x += dt * 1600; y -= dt * 900; r += dt * 900; s = Math.max(0.05, s - dt * 0.6);
        if (k > 0.55 && !v.star) { v.star = true; FX.add({ x: 1560, y: 60, life: 0.8, size: 14, shape: 'star', color: '#fff6c8', screen: true }); Music.sfx('ding', 0.6); }
      }
      g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s.toFixed(3)})`);
    } };
    return v;
  },
  kingdoms(st, c, o) {
    const g = grp(st.visBack); const D = o.dur;
    let s = '';
    const xs = [[60, 420, 3], [480, 360, 7], [900, 440, 9], [1300, 340, 13]];
    xs.forEach(([x, w, seed], i) => { s += `<g class="k" transform="translate(${x},620)"><path d="${castleSVG(w, 150, seed)}" fill="#2a1546" stroke="#c68cff" stroke-width="2.5"/></g>`; });
    g.innerHTML = s;
    const ks = Array.from(g.querySelectorAll('.k'));
    const crowns = grp(L.inserts); crowns.innerHTML = Array.from({ length: 7 }, (_, i) => `<g class="cr" data-x="${120 + i * 220}" data-d="${(i % 3) * 0.12 + i * 0.03}">${crownSVG()}</g>`).join('');
    const cr = Array.from(crowns.querySelectorAll('.cr'));
    let crumbled = false;
    return { kill: () => { g.remove(); crowns.remove(); }, update: (dt, p) => {
      if (p > 0.45 && !crumbled) { crumbled = true; ks.forEach((k, i) => later(i * 0.15, () => { k.setAttribute('opacity', 0); for (let j = 0; j < 40; j++) FX.add({ x: xs[i][0] + rand(0, xs[i][1]), y: 620 - rand(0, 160), vx: rand(-30, 30), vy: -rand(20, 120), life: rand(0.8, 1.8), size: rand(2, 5), color: j % 2 ? '#b45cff' : '#e9c8ff', screen: true }); Music.sfx('crack', 0.5); })); }
      cr.forEach((n) => { const d = +n.dataset.d; const q = clamp((p - 0.05 - d) / 0.5, 0, 1); const yy = lerp(-60, 760, ease.in(q)); n.setAttribute('transform', `translate(${n.dataset.x},${yy.toFixed(1)}) rotate(${(q * 200 * (d > 0.15 ? 1 : -1)).toFixed(0)}) scale(1.3)`); n.setAttribute('opacity', q > 0.95 ? 0 : 1); });
    } };
  },
  planet(st, c, o) {
    const g = grp(st.visBack, { transform: 'translate(1180,250) scale(.95)' }); g.innerHTML = planetSVG(); const cracks = g.querySelector('.cracks');
    let boom = false;
    return { kill: () => g.remove(), update: (dt, p) => {
      cracks.setAttribute('opacity', clamp((p - 0.35) * 3, 0, 1).toFixed(2));
      if (p > 0.35 && p < 0.8) g.setAttribute('transform', `translate(${1180 + rand(-3, 3)},${250 + rand(-3, 3)}) scale(.95)`);
      if (p > 0.8 && !boom) {
        boom = true; g.setAttribute('opacity', 0); flash('#f1d2ff', 0.7, 0.6); Cam.kick(20); Music.sfx('boom');
        FX.burst(1180, 250, 120, { screen: true, colors: ['#9fe3ff', '#4fae6a', '#f1d2ff', '#b45cff'], min: 100, max: 700, smin: 3, smax: 10, shape: 'shard', lmin: 0.8, lmax: 1.8 });
        FX.add({ x: 1180, y: 250, life: 1, size: 40, grow: 1200, shape: 'ring', color: '#f1d2ff', screen: true, lw: 8 });
      }
    } };
  },
  throne(st, c, o) {
    const g = grp(st.visFar); g.innerHTML = `<g transform="translate(${st.godX},${GOD_Y})"><path d="M-150,-40 L-150,-720 C-150,-800 150,-800 150,-720 L150,-40Z" fill="#1d1236" stroke="#c68cff" stroke-width="4"/>
      <g transform="translate(0,-640) scale(.7)">${sigilSVG(80)}</g><path d="M-200,-300 L200,-300 L200,0 L-200,0Z" fill="#2a1d4a" stroke="#c68cff" stroke-width="4"/></g>`;
    if (!o.seek) { g.setAttribute('opacity', 0); Tweens.add(0.5, (p) => g.setAttribute('opacity', p)); }
    return { kill: () => g.remove() };
  },
  twin(st, c, o) {
    const g = grp(L.inserts); const id = uid('tw');
    g.innerHTML = `<circle r="200" fill="url(#gGlowGold)" opacity=".6"/><clipPath id="${id}"><circle r="160"/></clipPath><circle r="160" fill="#1d2a3a"/><g clip-path="url(#${id})"><g transform="translate(0,110) scale(.85)">${twinSVG(c.twinMood || 'eat')}</g></g>
      <circle r="160" fill="none" stroke="#e9c35c" stroke-width="10"/><circle r="172" fill="none" stroke="#e9c35c" stroke-width="2" stroke-dasharray="6 10"/>
      <g class="shards" opacity="0"><path d="M-160,0 L-20,-30 L40,-160 M-20,-30 L60,40 L160,20 M60,40 L20,160 M-20,-30 L-80,140" stroke="#fff" stroke-width="6" fill="none"/></g>`;
    const shards = g.querySelector('.shards'); let broke = false;
    const tr = (s) => g.setAttribute('transform', `translate(1200,340) scale(${s})`);
    if (!o.seek) { tr(0.01); Tweens.add(0.5, (p) => tr(p), { ease: ease.back }); } else tr(1);
    return { kill: () => g.remove(), update: (dt, p) => {
      if (c.shatter && p > 0.6 && !broke) { broke = true; shards.setAttribute('opacity', 1); Music.sfx('crack'); later(0.3, () => { FX.burst(1200, 340, 80, { screen: true, colors: ['#e9c35c', '#fff', '#3e8f6d'], shape: 'shard', min: 200, max: 700, smin: 4, smax: 12, g: 500 }); g.setAttribute('opacity', 0); Cam.kick(12); Music.sfx('boom', 0.6); }); }
    } };
  },
  city(st, c, o) {
    const g = grp(st.visBack); g.innerHTML = `<g transform="translate(700,640)">${skylineSVG(900, 21)}</g>`;
    const b = Array.from(g.querySelectorAll('.bld')); let gone = false;
    return { kill: () => g.remove(), update: (dt, p) => {
      const grow = clamp(p / 0.35, 0, 1);
      b.forEach((n, i) => { const q = clamp(grow * 1.6 - (i % 7) * 0.08, 0, 1); n.setAttribute('transform', `translate(0,0) scale(1,${ease.out(q).toFixed(3)})`); n.style.transformOrigin = `${n.dataset.x}px 0px`; });
      if (p > 0.5 && !gone) { gone = true; b.forEach((n, i) => later(i * 0.05, () => { n.setAttribute('opacity', 0); const x = 700 + (+n.dataset.x); for (let j = 0; j < 14; j++) FX.add({ x: x + rand(-25, 25), y: 640 - rand(0, 260), vx: rand(20, 90), vy: -rand(20, 100), life: rand(1, 2), size: rand(2, 5), color: j % 2 ? '#b45cff' : '#ffd98a', screen: true }); })); Music.sfx('hakai', 0.6); }
    } };
  },
  sigil(st, c, o) {
    const g = grp(st.visBack, { transform: 'translate(800,380)' }); g.innerHTML = sigilSVG(220);
    if (!o.seek) { g.setAttribute('opacity', 0); Tweens.add(0.8, (p) => g.setAttribute('opacity', p)); }
    return { kill: () => g.remove(), update: (dt) => g.setAttribute('transform', `translate(800,380) rotate(${(st.t * 10).toFixed(1)}) scale(${(1 + Math.sin(st.t * 3) * 0.03).toFixed(3)})`) };
  },
  galaxy(st, c, o) {
    const g = grp(st.visBack); let s = '';
    const r = rng(42);
    for (let i = 0; i < 260; i++) { const a = r() * TAU * 3, d = 20 + r() * 520; const arm = (i % 2) * Math.PI; s += `<circle cx="${fx1(Math.cos(a / 3 * 2 + arm + d / 140) * d)}" cy="${fx1(Math.sin(a / 3 * 2 + arm + d / 140) * d * 0.45)}" r="${fx1(0.8 + r() * 2.2)}" fill="${r() > 0.7 ? '#ffd98a' : '#e9d2ff'}" opacity="${fx1(0.4 + r() * 0.6)}"/>`; }
    g.innerHTML = `<ellipse rx="500" ry="220" fill="url(#gGlowV)"/>${s}<ellipse rx="60" ry="30" fill="url(#gGlowW)"/>`;
    if (!o.seek) { g.setAttribute('opacity', 0); Tweens.add(1, (p) => g.setAttribute('opacity', p)); }
    return { kill: () => g.remove(), update: (dt) => g.setAttribute('transform', `translate(800,300) rotate(${(-12 + st.t * 4).toFixed(2)})`) };
  },
  pudding(st, c, o) {
    const g = grp(L.inserts, { transform: 'translate(1180,420)' });
    g.innerHTML = `<ellipse cy="-60" rx="200" ry="200" fill="url(#gGlowGold)" opacity=".7"/>${PROP.pedestal(0, 120, 1.2)}<g transform="translate(0,-46) scale(2)">${PROP.pudding(0, 0, 1)}</g>
      <g class="hand" transform="translate(420,-120)"><path d="M0,0 C-60,-20 -120,0 -160,30 C-180,40 -170,60 -150,56 C-120,50 -100,40 -80,44 C-40,52 40,40 80,30" fill="#f2a6c8" stroke="#6a2050" stroke-width="5"/><circle cx="-160" cy="44" r="16" fill="#f2a6c8" stroke="#6a2050" stroke-width="4"/></g>`;
    const hand = g.querySelector('.hand'); const cup = g.children[2]; let took = false;
    return { kill: () => g.remove(), update: (dt, p) => {
      const q = clamp((p - 0.2) / 0.4, 0, 1); const back = clamp((p - 0.65) / 0.3, 0, 1);
      hand.setAttribute('transform', `translate(${(420 - ease.out(q) * 280 + ease.in(back) * 500).toFixed(1)},-120)`);
      if (q >= 1 && !took) { took = true; Music.sfx('pop'); }
      if (took) cup.setAttribute('transform', `translate(${(140 + ease.in(back) * 500).toFixed(1)},-150) scale(2)`);
    } };
  },
  lasagnaThought(st, c, o) {
    const g = grp(L.inserts);
    g.innerHTML = `<g transform="translate(1160,300)"><circle cx="-250" cy="170" r="14" fill="#fff" opacity=".85"/><circle cx="-210" cy="130" r="22" fill="#fff" opacity=".85"/>
      <ellipse rx="230" ry="160" fill="url(#gGlowGold)"/><path d="M-200,0 C-220,-80 -140,-140 -60,-120 C-30,-170 70,-170 100,-120 C170,-140 230,-80 210,-10 C250,40 200,120 130,110 C90,160 -40,160 -80,110 C-170,130 -240,60 -200,0Z" fill="#fff8e6" stroke="#e9c35c" stroke-width="6"/>
      <g transform="translate(0,40) scale(1.3)">${PROP.lasagna(0, 0, 1)}</g>
      <text x="150" y="-40" font-family="Cinzel,serif" font-weight="900" font-size="90" fill="#b45cff" stroke="#fff" stroke-width="4" paint-order="stroke">?</text></g>`;
    if (!o.seek) { g.setAttribute('opacity', 0); Tweens.add(0.6, (p) => g.setAttribute('opacity', p)); Music.sfx('shimmer', 0.6); }
    return { kill: (inst) => { if (inst) g.remove(); else { FX.burst(1160, 300, 40, { screen: true, colors: ['#fff', '#ffd98a'], min: 80, max: 300 }); Music.sfx('pop'); g.remove(); } } };
  },
  columns(st, c, o) {
    const g = grp(st.visBack); g.innerHTML = Array.from({ length: 8 }, (_, i) => `<g class="col" data-i="${i}" transform="translate(${140 + i * 190},640)">${columnSVG(200 + (i % 3) * 50)}</g>`).join('');
    const cols = Array.from(g.querySelectorAll('.col')); const fell = new Set();
    return { kill: () => g.remove(), update: (dt, p) => {
      cols.forEach((n, i) => {
        const rise = clamp(p * 2.4 - i * 0.12, 0, 1); const fall = clamp((p - 0.55 - i * 0.03) * 4, 0, 1);
        n.setAttribute('transform', `translate(${140 + i * 190},${(640 + (1 - ease.out(rise)) * 320 + fall * 60).toFixed(1)}) rotate(${(fall * (i % 2 ? 24 : -24)).toFixed(1)})`);
        n.setAttribute('opacity', (1 - fall).toFixed(2));
        if (fall > 0.1 && !fell.has(i)) { fell.add(i); FX.burst(140 + i * 190, 560, 16, { screen: true, colors: ['#cbbbe8', '#9b88c4'], shape: 'shard', min: 60, max: 260, g: 400, smin: 3, smax: 8, glow: false }); if (i % 2 === 0) Music.sfx('crack', 0.4); }
      });
    } };
  },
  warriors(st, c, o) {
    const g = grp(L.inserts); g.innerHTML = [0, 1, 2].map((i) => `<g class="wr" data-i="${i}">${warriorSVG(['#ffcc33', '#6fd0ff', '#ff7a5a'][i], 'stand')}</g>`).join('');
    const ws = Array.from(g.querySelectorAll('.wr')); let blasted = false;
    return { kill: () => g.remove(), update: (dt, p) => {
      ws.forEach((n, i) => {
        const run = clamp(p / 0.5, 0, 1); const blow = clamp((p - 0.55) / 0.45, 0, 1);
        const x = lerp(1750 + i * 120, 1080 + i * 120, ease.out(run)) + blow * (600 + i * 200); const y = 560 - i * 40 - blow * (300 + i * 120);
        n.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(blow * 720 * (i % 2 ? 1 : -1)).toFixed(0)}) scale(${(0.8 - blow * 0.6).toFixed(2)})`);
      });
      if (p > 0.55 && !blasted) { blasted = true; Music.sfx('boom', 0.8); Cam.kick(14); FX.burst(1150, 520, 60, { screen: true, colors: ['#f1d2ff', '#b45cff', '#ffcc33'], min: 200, max: 700 }); }
    } };
  },
  stars(st, c, o) {
    let on = true;
    FX.emitters.push({ fn: (dt, em) => { if (!on) { em.off = true; return; } for (let i = 0; i < 6; i++) { const a = rand(0, TAU); FX.add({ x: 800 + Math.cos(a) * 20, y: 380 + Math.sin(a) * 12, vx: Math.cos(a) * rand(300, 900), vy: Math.sin(a) * rand(200, 600), life: 1.2, size: rand(1, 2.6), color: '#f1e6ff', screen: true, drag: 1.02 }); } } });
    return { kill: () => { on = false; } };
  },
  flame(st, c, o) {
    const g = grp(L.inserts, { transform: 'translate(1230,470)' });
    g.innerHTML = `<ellipse rx="160" ry="230" fill="url(#gGlowGold)"/><g class="fl"><path d="M0,-260 C40,-180 120,-160 90,-40 C130,-90 140,-20 100,40 C80,100 -80,100 -100,40 C-140,-20 -130,-90 -90,-40 C-120,-160 -40,-180 0,-260Z" fill="#ff7a2e" opacity=".75"/>
      <path d="M0,-190 C30,-130 80,-110 60,-30 C80,-50 80,0 60,30 C40,70 -40,70 -60,30 C-80,0 -80,-50 -60,-30 C-80,-110 -30,-130 0,-190Z" fill="#ffd36b" opacity=".9"/></g>
      <g transform="translate(0,40) scale(.7)">${warriorSVG('#ffe08a', 'stand')}</g>`;
    const fl = g.querySelector('.fl');
    if (!o.seek) { g.setAttribute('opacity', 0); Tweens.add(0.6, (p) => g.setAttribute('opacity', p)); }
    return { kill: () => g.remove(), update: (dt) => { fl.setAttribute('transform', `scale(${(1 + Math.sin(st.t * 9) * 0.05).toFixed(3)},${(1 + Math.sin(st.t * 7) * 0.08).toFixed(3)})`); if (Math.random() < dt * 30) FX.add({ x: 1230 + rand(-60, 60), y: 430, vx: rand(-20, 20), vy: -rand(100, 260), life: rand(0.5, 1), size: rand(2, 5), color: '#ffd36b', screen: true }); } };
  },
  chains(st, c, o) {
    const g = grp(L.inserts, { transform: 'translate(1200,520)' });
    g.innerHTML = `<ellipse cy="-80" rx="200" ry="200" fill="url(#gGlowV)"/><g transform="scale(.9)"><path d="M0,-200 C14,-200 22,-188 20,-174 C18,-162 10,-156 0,-156 C-10,-156 -18,-162 -20,-174 C-22,-188 -14,-200 0,-200Z M-26,-150 L26,-150 L34,-70 L40,-20 L60,0 L-60,0 L-40,-20 L-34,-70Z" fill="#20102e" stroke="#ffcc33" stroke-width="4"/></g>
      <g class="ch"><g transform="translate(-180,-110) rotate(14)">${chainSVG(14)}</g><g transform="translate(-180,-60) rotate(-12)">${chainSVG(14)}</g></g>`;
    const ch = g.querySelector('.ch'); let broke = false;
    return { kill: () => g.remove(), update: (dt, p) => {
      if (p > 0.55 && !broke) { broke = true; ch.setAttribute('opacity', 0); Music.sfx('crack'); Cam.kick(8); FX.burst(1200, 440, 60, { screen: true, colors: ['#e9dcff', '#c9a8ff', '#ffcc33'], shape: 'shard', min: 150, max: 600, g: 600, smin: 3, smax: 9 }); FX.add({ x: 1200, y: 420, life: 0.8, size: 20, grow: 700, shape: 'ring', color: '#ffe08a', screen: true, lw: 5 }); }
    } };
  },
  bloom(st, c, o) {
    const g = grp(L.inserts, { transform: 'translate(1180,640)' });
    g.innerHTML = `<path d="M-200,0 L-170,-60 L-120,-40 L-100,-110 L-40,-80 L-10,-30 L40,-90 L90,-50 L120,-120 L170,-40 L210,0Z" fill="#3a2050" stroke="#c68cff" stroke-width="3"/>
      <g class="stem"><path d="M0,-30 C-10,-90 20,-140 0,-200" stroke="#7fe0a0" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M0,-110 C30,-130 60,-120 70,-100 C40,-96 20,-100 0,-110Z M0,-150 C-30,-170 -60,-160 -70,-140 C-40,-136 -20,-140 0,-150Z" fill="#7fe0a0"/></g>
      <g class="fl" transform="translate(0,-210)"><circle r="70" fill="url(#gGlowGold)"/>${Array.from({ length: 6 }, (_, i) => `<ellipse rx="16" ry="40" fill="#f1d2ff" stroke="#b45cff" stroke-width="3" transform="rotate(${i * 60}) translate(0,-34)"/>`).join('')}<circle r="16" fill="#ffd36b"/></g>`;
    const stem = g.querySelector('.stem'), fl = g.querySelector('.fl');
    return { kill: () => g.remove(), update: (dt, p) => {
      const q = ease.out(clamp((p - 0.15) / 0.5, 0, 1)); stem.setAttribute('transform', `scale(1,${q.toFixed(3)})`);
      const f = ease.pop(clamp((p - 0.55) / 0.3, 0, 1)); fl.setAttribute('transform', `translate(0,${(-30 - 180 * q).toFixed(1)}) scale(${f.toFixed(3)}) rotate(${(st.t * 20).toFixed(1)})`);
    } };
  },
  traitor(st, c, o) {
    const g = grp(L.inserts, { transform: 'translate(1200,640) scale(1.5)' }); g.innerHTML = robedFigureSVG();
    let gone = false;
    return { kill: () => g.remove(), update: (dt, p) => {
      if (p > 0.5 && !gone) { gone = true; dissolve(g, 1200, 420, 160, 360, true); FX.add({ x: 1200, y: 420, life: 0.9, size: 20, grow: 600, shape: 'ring', color: '#c68cff', screen: true, lw: 5 }); }
    } };
  },
  mondays(st, c, o) {
    // the destroy-Mondays gag: three calendar pages, two get erased, the third keeps coming
    const g = grp(L.inserts);
    const page = (n) => `<g transform="translate(1180,320) rotate(4) scale(1.7)">${PROP.calendar(0, 0, 1, 'MONDAY', n)}</g>`;
    let stage = 0; let cur = grp(g); cur.innerHTML = page('7');
    const proj = grp(L.inserts); proj.innerHTML = '<circle r="44" fill="url(#gGlowV)"/><circle r="20" fill="url(#gHakai)"/>'; proj.setAttribute('opacity', 0);
    // with a long pause both pages get erased; in a short one there is only time for one shot
    const quick = o.dur < 3.2;
    const throwAt = quick ? [0.05, 9] : [0.18, 0.5], hitAt = quick ? [0.3, 9] : [0.28, 0.6], dropAt = quick ? [0.42, 9] : [0.38, 0.7];
    return { kill: () => { g.remove(); proj.remove(); }, update: (dt, p) => {
      for (let k = 0; k < 2; k++) {
        if (p >= throwAt[k] && p < hitAt[k]) {
          const op = worldToScreen(st.god.orbPos().x, st.god.orbPos().y); const q = (p - throwAt[k]) / (hitAt[k] - throwAt[k]);
          proj.setAttribute('opacity', 1); proj.setAttribute('transform', `translate(${lerp(op.x, 1180, q).toFixed(1)},${lerp(op.y, 320, q).toFixed(1)}) scale(${(1 + q).toFixed(2)})`);
          if (!g['t' + k]) { g['t' + k] = 1; Music.sfx('whoosh'); }
        }
        if (p >= hitAt[k] && stage === k * 2) { stage++; proj.setAttribute('opacity', 0); const old = cur; dissolve(old, 1180, 300, 280, 280, true); later(1, () => old.remove()); Cam.kick(10); flash('#c68cff', 0.4, 0.4); }
        if (p >= dropAt[k] && stage === k * 2 + 1) {
          stage++; const nu = cur = grp(g); nu.innerHTML = page(k === 0 ? '14' : '21'); Music.sfx('page');
          Tweens.add(0.45, (q) => nu.setAttribute('transform', `translate(0,${((1 - q) * -500).toFixed(1)})`), { ease: ease.back });
        }
      }
    } };
  },
};

// =================================================================
// COMIC — a page of strips per round
// =================================================================
const PAGE_W = 2500, ROW_H = PH + 64, PAGE_TOP = 330;
Scenes.comic = {
  build(ctx) {
    const page = ctx.cue.page; const st = { page, slots: [], dyn: [], cur: -1 };
    L.back.innerHTML = `<rect width="1600" height="900" fill="#2b1b12"/><rect width="1600" height="900" fill="url(#pDotsBig)" opacity=".5"/>
      <radialGradient id="gVig"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient><rect width="1600" height="900" fill="url(#gVig)"/>`;
    const g = st.g = grp(L.scene);
    const rows = page.strips.length; const pageH = PAGE_TOP + rows * ROW_H + 80;
    g.innerHTML = `<rect x="16" y="22" width="${PAGE_W}" height="${pageH}" fill="#000" opacity=".35"/><rect width="${PAGE_W}" height="${pageH}" fill="url(#pNews)"/>
      <rect x="40" y="40" width="${PAGE_W - 80}" height="230" fill="none" stroke="${CC.ink}" stroke-width="4"/>
      <text x="${PAGE_W / 2}" y="170" text-anchor="middle" font-family="Bangers,sans-serif" font-size="150" letter-spacing="10" fill="${CC.ink}">THE DAILY FUNNIES</text>
      <path d="M60,200 L${PAGE_W - 60},200 M60,210 L${PAGE_W - 60},210" stroke="${CC.ink}" stroke-width="3"/>
      <text x="80" y="250" font-family="'Comic Neue',sans-serif" font-weight="700" font-size="30" fill="${CC.ink}">${esc(page.edition)}</text>
      <text x="${PAGE_W - 80}" y="250" text-anchor="end" font-family="'Comic Neue',sans-serif" font-weight="700" font-size="30" fill="${CC.ink}">${esc(page.price)}</text>
      <g id="pgStamp" opacity="0" transform="translate(${PAGE_W / 2},${PAGE_TOP + 250})"><g>${PROP.rays(0, 0, 16, 30, 420, '#ffd22e')}
        <text y="40" text-anchor="middle" font-family="Bangers,sans-serif" font-size="210" letter-spacing="8" fill="#ff5a3c" stroke="${CC.ink}" stroke-width="16" paint-order="stroke">${esc(page.title)}</text>
        <text y="130" text-anchor="middle" font-family="Bangers,sans-serif" font-size="64" letter-spacing="4" fill="#fff" stroke="${CC.ink}" stroke-width="10" paint-order="stroke">${esc(page.sub)}</text></g></g>`;
    st.stamp = g.querySelector('#pgStamp');
    // slot positions
    page.strips.forEach((strip, r) => {
      const widths = strip.map((p) => PW * (p.w || 1)); const total = widths.reduce((a, b) => a + b, 0) + (strip.length - 1) * 26;
      let x = (PAGE_W - total) / 2; const y = PAGE_TOP + r * ROW_H;
      strip.forEach((p, i) => { st.slots.push({ def: p, x, y, w: widths[i], row: r, built: null }); x += widths[i] + 26; });
    });
    st.slotsG = grp(g);
    Cam.drift = 0.25;
    return st;
  },
  ensure(st, i, animate) {
    const s = st.slots[i]; if (!s || s.built) return s;
    const frame = grp(st.slotsG);
    s.built = buildPanel(frame, s.def, s.def.text, s.x, s.y);
    s.frame = frame;
    if (s.def.after) { const d = s.def.after(s.built, st); if (d) st.dyn.push(d); }
    if (animate) {
      frame.setAttribute('opacity', 0);
      const cx = s.x + s.w / 2, cy = s.y + PH / 2;
      Tweens.add(0.35, (p) => { frame.setAttribute('opacity', clamp(p * 1.5, 0, 1)); frame.setAttribute('transform', `translate(${cx},${cy}) scale(${(0.94 + p * 0.06).toFixed(3)}) translate(${-cx},${-cy})`); }, { ease: ease.back });
    }
    return s;
  },
  cue(st, cue, o) {
    HUD.setLabel(st.page.label, 'comic'); HUD.setCaption(''); HUD.setDir(cue.dir || '', 'comic');
    if (cue.slot == null || cue.slot < 0) {
      // masthead / round stamp
      const q = clamp(o.dur / 5.4, 0.3, 1);   // quicker when the song leaves little room
      Cam.to(PAGE_W / 2, PAGE_TOP + 60, 0.62, o.seek ? 0 : 1.2 * q);
      if (o.seek) st.stamp.setAttribute('opacity', 1);
      else {
        Tweens.add(0.6 * Math.max(q, 0.6), (p) => { st.stamp.setAttribute('opacity', p); st.stamp.firstChild.setAttribute('transform', `scale(${(0.3 + 0.7 * p).toFixed(3)}) rotate(${((1 - p) * -12).toFixed(1)})`); }, { ease: ease.pop, delay: 0.6 * q, done: () => { Cam.kick(10); Music.sfx('boing'); } });
        Music.sfx('page');
      }
      return;
    }
    // hide the stamp once strips begin
    st.stamp.setAttribute('opacity', 0);
    const row = st.slots[cue.slot].row;
    for (let i = 0; i < cue.slot; i++) { if (st.slots[i].row < row - 1) continue; const s = this.ensure(st, i, false); s.built.setProgress(1); }
    const s = this.ensure(st, cue.slot, !o.seek);
    st.cur = cue.slot;
    const z = Math.min(1.48, 1480 / (s.w + 120)); const cx = clamp(s.x + s.w / 2, 800 / z - 10, PAGE_W - 800 / z + 10), cy = s.y + PH / 2 + 6;
    Cam.to(cx, cy, z, (o.seek || o.fresh) ? 0 : Math.min(cue.camDur ?? 0.75, Math.max(0.28, o.dur * 0.42)), ease.io);   // a page just cut to starts on its panel
    if (!o.seek) {
      if (s.def.sfx) for (const n of [].concat(s.def.sfx)) later(s.def.sfxAt ? s.def.sfxAt * o.dur : 0.25, () => Music.sfx(n));
      if (s.def.shake) later(0.3, () => Cam.kick(s.def.shake));
    }
    if (s.def.beats) for (const [f, fn] of s.def.beats) { const when = f * o.dur - (o.elapsed || 0); if (when > 0) later(when, () => fn(s.built, st)); else fn(s.built, st, true); }
  },
  update(st, dt, o) {
    const s = st.slots[st.cur];
    if (s && s.built) s.built.setProgress(o.p, o.k);
    for (const d of st.dyn) d.update && d.update(dt);
  },
};

// =================================================================
// END CARD
// =================================================================
Scenes.end = {
  build(ctx) {
    const st = {};
    L.back.innerHTML = `<rect width="1600" height="900" fill="#2b1b12"/>`;
    const g = st.g = grp(L.scene);
    g.innerHTML = `<rect x="70" y="40" width="1460" height="820" fill="url(#pNews)"/>
      <g transform="translate(100,70)"><g id="endPanel"></g></g>`;
    const def = { w: 2.48, bg: ['living', { window: 1150, picture: 250 }], kind: 'none',
      art: () => ({ art: PROP.armchair(980, FLOOR + 74, 1, '#c0463a') + cat({ x: 980, y: FLOOR + 24, s: 0.98, pose: 'sit', expr: 'sleep', armL: [36, 50], armR: [36, 50] }) + PROP.armchairFront(980, FLOOR + 74, 1, '#c0463a')
        + PROP.scratchPost(330, FLOOR + 82, 1.05) + PROP.plate(1220, FLOOR + 70, 0.8) + sfx('SCRITCH SCRITCH', 330, 70, 44, -6, '#ffd22e') }),
      after: (pg) => { const god = makeGod(pg.g.querySelector('.art'), { x: 430, y: FLOOR + 84, s: 0.42, pose: 'scratch', expr: 'content' }); god.aura = 0; god.billow = 0.3; god.wind = 0; return { update: (dt) => { god.update(dt); const k = Math.sin(god.t * 14); god.pose.L.el = -70 + k * 12; god.pose.R.el = -70 - k * 12; } }; } };
    st.def = def;
    const pg = buildPanel($id('endPanel'), def, '', 0, 0);
    st.dyn = def.after(pg);
    st.endTitle = grp(g);
    st.endTitle.innerHTML = `<g transform="translate(800,610)"><text text-anchor="middle" font-family="Bangers,sans-serif" font-size="170" letter-spacing="8" fill="#ffd22e" stroke="${CC.ink}" stroke-width="16" paint-order="stroke">THE END</text>
      <text y="80" text-anchor="middle" font-family="Cinzel,serif" font-weight="900" font-size="40" letter-spacing="5" fill="#fff" stroke="#1a0833" stroke-width="8" paint-order="stroke">WHO WON? YOU DECIDE.</text></g>`;
    st.endTitle.setAttribute('opacity', 0);
    Cam.set(800, 450, 1); Cam.drift = 0.2;
    return st;
  },
  cue(st, cue, o) {
    HUD.setLabel(''); HUD.setCaption(''); HUD.setDir(cue.dir || '', 'comic');
    if (o.seek) { st.endTitle.setAttribute('opacity', 1); return; }
    Tweens.add(0.6, (p) => { st.endTitle.setAttribute('opacity', p); st.endTitle.firstChild.setAttribute('transform', `translate(800,610) scale(${(0.5 + p * 0.5).toFixed(3)})`); }, { ease: ease.pop, delay: o.dur * 0.36, done: () => Music.sfx('boing') });
  },
  update(st, dt) { st.dyn.update(dt); },
};
