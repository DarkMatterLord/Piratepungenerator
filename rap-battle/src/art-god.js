// ===== divine art: the original God of Destruction rig, the Herald, and divine props =====
const GC = {
  skin: '#8c76bd', shade: '#6a5598', deep: '#4b3b73', light: '#b9a6e6', rim: '#efe4ff', ear: '#cda9de',
  line: '#24183f', tunic: '#221a38', tunic2: '#34295a', silver: '#c4cde0', silverD: '#6d7690', silverL: '#f4f7ff',
  gold: '#ffd36b', eye: '#9ffbff', violet: '#b45cff', magenta: '#d04fe0', pants: '#2a2244', cloak: '#120b26',
};

// shared gradients / patterns (live in #world <defs>, referenced from both SVG layers)
function installDefs(defs) {
  defs.innerHTML += `
  <linearGradient id="gSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9d88cf"/><stop offset="1" stop-color="#7b65ad"/></linearGradient>
  <linearGradient id="gSilver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset=".45" stop-color="#c4cde0"/><stop offset=".55" stop-color="#9aa4bd"/><stop offset="1" stop-color="#dfe5f3"/></linearGradient>
  <linearGradient id="gSilverH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d97b0"/><stop offset=".4" stop-color="#eef2fb"/><stop offset=".6" stop-color="#c4cde0"/><stop offset="1" stop-color="#7d87a1"/></linearGradient>
  <linearGradient id="gLining" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1460"/><stop offset=".5" stop-color="#4a1f8f"/><stop offset="1" stop-color="#1a0b3d"/></linearGradient>
  <pattern id="pStars" width="90" height="90" patternUnits="userSpaceOnUse">
    <circle cx="12" cy="18" r="1.6" fill="#fff" opacity=".9"/><circle cx="58" cy="9" r="1" fill="#e6d4ff"/><circle cx="71" cy="52" r="1.8" fill="#fff" opacity=".8"/>
    <circle cx="30" cy="66" r="1.1" fill="#cfe8ff"/><circle cx="84" cy="80" r=".9" fill="#fff"/><circle cx="44" cy="38" r=".8" fill="#fff" opacity=".7"/>
    <path d="M22 44 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" fill="#fff" opacity=".85"/></pattern>
  <radialGradient id="gHakai"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#f1d2ff"/><stop offset=".6" stop-color="#b45cff"/><stop offset=".85" stop-color="#6a1fc4" stop-opacity=".85"/><stop offset="1" stop-color="#4a0f9a" stop-opacity="0"/></radialGradient>
  <radialGradient id="gGlowV"><stop offset="0" stop-color="#c68cff" stop-opacity=".75"/><stop offset=".5" stop-color="#8a3df0" stop-opacity=".28"/><stop offset="1" stop-color="#5a17c0" stop-opacity="0"/></radialGradient>
  <radialGradient id="gGlowGold"><stop offset="0" stop-color="#fff2b8" stop-opacity=".9"/><stop offset=".45" stop-color="#ffc640" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a00" stop-opacity="0"/></radialGradient>
  <radialGradient id="gGlowW"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="gEye"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#b8fdff"/><stop offset="1" stop-color="#3fd6ee"/></radialGradient>
  <radialGradient id="gGem" cx=".35" cy=".3"><stop offset="0" stop-color="#fbe8ff"/><stop offset=".4" stop-color="#c46bff"/><stop offset="1" stop-color="#5b1aa8"/></radialGradient>
  <linearGradient id="gRibbon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a23cc9"/><stop offset="1" stop-color="#e57cff"/></linearGradient>
  <linearGradient id="gPants" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1e1834"/><stop offset=".5" stop-color="#2f2650"/><stop offset="1" stop-color="#1f1936"/></linearGradient>
  <radialGradient id="gPlanet" cx=".35" cy=".35"><stop offset="0" stop-color="#9fe3ff"/><stop offset=".55" stop-color="#2f7fc4"/><stop offset="1" stop-color="#0d2550"/></radialGradient>
  <radialGradient id="gHeraldOrb" cx=".4" cy=".35"><stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset=".6" stop-color="#b9f2ff" stop-opacity=".12"/><stop offset="1" stop-color="#7fd8ff" stop-opacity=".55"/></radialGradient>
  <linearGradient id="gRobe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd5ea"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c0da"/></linearGradient>
  <pattern id="pDots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.6" fill="#000" opacity=".16"/></pattern>
  <pattern id="pDotsBig" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#000" opacity=".13"/></pattern>
  <pattern id="pDotsRed" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.4" fill="#e23b2e" opacity=".35"/></pattern>
  <pattern id="pDotsBlue" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.2" fill="#2a6fd6" opacity=".25"/></pattern>
  <pattern id="pNews" width="220" height="220" patternUnits="userSpaceOnUse"><rect width="220" height="220" fill="#f4ecd2"/>
    <circle cx="40" cy="60" r="60" fill="#e9dfbf" opacity=".35"/><circle cx="170" cy="160" r="80" fill="#efe5c8" opacity=".5"/>
    <g fill="#8a7d5a" opacity=".12"><circle cx="20" cy="20" r="1"/><circle cx="120" cy="40" r="1.2"/><circle cx="80" cy="130" r=".9"/><circle cx="190" cy="90" r="1.1"/><circle cx="150" cy="200" r="1"/><circle cx="30" cy="180" r="1.3"/></g></pattern>
  <pattern id="pWall" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f7df8c"/><path d="M10 0V40" stroke="#e8c76a" stroke-width="5"/><circle cx="30" cy="20" r="2.2" fill="#e8a2a2" opacity=".7"/></pattern>
  <pattern id="pWallBlue" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#bfe3f2"/><path d="M0 20H40" stroke="#a9d3e6" stroke-width="3"/></pattern>
  <pattern id="pWallPink" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#f9cfd6"/><circle cx="9" cy="9" r="3" fill="#f3b3c0"/><circle cx="27" cy="27" r="3" fill="#f3b3c0"/></pattern>
  <pattern id="pFloor" width="60" height="20" patternUnits="userSpaceOnUse"><rect width="60" height="20" fill="#d9a066"/><path d="M0 19.5H60M30 0V20" stroke="#b97f48" stroke-width="2"/></pattern>
  <pattern id="pTile" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f2f2ea"/><path d="M0 0H40V40" fill="none" stroke="#c9c6b6" stroke-width="2"/></pattern>
  `;
}

// shared geometry of the cat-deity head (used by the rig and by static portraits)
const GOD_HEAD = 'M0,-744 C24,-744 42,-733 46,-712 C49,-698 48,-688 44,-679 C40,-670 32,-662 22,-655 C14,-649 7,-645 0,-644 C-7,-645 -14,-649 -22,-655 C-32,-662 -40,-670 -44,-679 C-48,-688 -49,-698 -46,-712 C-42,-733 -24,-744 0,-744Z';
const GOD_EAR = 'M10,-740 C30,-770 56,-806 76,-838 C78,-800 70,-748 47,-704 C40,-722 26,-736 10,-740Z';
const GOD_EAR_IN = 'M21,-737 C35,-760 54,-790 70,-818 C70,-790 63,-756 46,-719 C39,-730 31,-735 21,-737Z';
const GOD_EYE = 'M7,-698 C12,-707 22,-711 34,-709 C30,-700 20,-694 7,-698Z';

const GOD_MOUTHS = {
  neutral: `<path d="M-9,-656 C-4,-655 4,-655 9,-656" fill="none" stroke="${GC.line}" stroke-width="1.8" stroke-linecap="round"/>`,
  smirk: `<path d="M-9,-657 C-2,-655 5,-655 11,-661" fill="none" stroke="${GC.line}" stroke-width="1.8" stroke-linecap="round"/><path d="M11,-661 L13.5,-663" stroke="${GC.line}" stroke-width="1.2" stroke-linecap="round"/>`,
  frown: `<path d="M-9,-653 C-4,-657 4,-657 9,-653" fill="none" stroke="${GC.line}" stroke-width="1.8" stroke-linecap="round"/>`,
  smile: `<path d="M-11,-659 C-5,-652 5,-652 11,-659" fill="none" stroke="${GC.line}" stroke-width="1.8" stroke-linecap="round"/>`,
  grin: `<path d="M-13,-660 C-6,-649 6,-649 13,-660 C6,-656 -6,-656 -13,-660Z" fill="#2b0f33" stroke="${GC.line}" stroke-width="1.2"/><path d="M-9,-657.6 L-7.2,-653.5 L-5.6,-657.2Z M9,-657.6 L7.2,-653.5 L5.6,-657.2Z" fill="#fff"/>`,
  snarl: `<path d="M-12,-659 C-6,-661 6,-661 12,-659 C10,-650 4,-646 0,-646 C-4,-646 -10,-650 -12,-659Z" fill="#2b0f33" stroke="${GC.line}" stroke-width="1.2"/><path d="M-9,-659.5 L-7,-652.5 L-5,-659.6Z M9,-659.5 L7,-652.5 L5,-659.6Z" fill="#fff"/><path d="M-6,-648.6 C-2,-650 2,-650 6,-648.6" stroke="#ff8fb0" stroke-width="2" fill="none"/>`,
  shout: `<ellipse cx="0" cy="-653" rx="9" ry="8" fill="#2b0f33" stroke="${GC.line}" stroke-width="1.2"/><path d="M-6.5,-660 L-5,-654.5 L-3.5,-660.3Z M6.5,-660 L5,-654.5 L3.5,-660.3Z" fill="#fff"/><ellipse cx="0" cy="-648" rx="5" ry="2.4" fill="#ff8fb0"/>`,
  o: `<ellipse cx="0" cy="-655" rx="3.2" ry="3.6" fill="#2b0f33"/>`,
  chew: `<path d="M-8,-656 C-4,-653 -1,-658 2,-655 C5,-652 7,-657 9,-656" fill="none" stroke="${GC.line}" stroke-width="1.8" stroke-linecap="round"/>`,
  wobble: `<path d="M-10,-655 C-7,-658 -4,-653 -1,-656 C2,-659 5,-653 8,-656 L10,-657" fill="none" stroke="${GC.line}" stroke-width="1.8" stroke-linecap="round"/>`,
};

const GOD_EXPR = {
  neutral: { lid: 0.25, m: 'neutral' },
  smug: { lid: 0.44, lr: 7, br: 5, m: 'smirk' },
  bored: { lid: 0.6, lr: 2, br: 3, by: 2, m: 'neutral' },
  closed: { lid: 1, m: 'neutral' },
  serene: { lid: 1, m: 'smile' },
  disdain: { lid: 1, br: 4, m: 'frown' },
  angry: { lid: 0.2, lr: -17, br: -20, by: 4, m: 'snarl', vein: 1, glow: 1.3 },
  furious: { lid: 0.04, lr: -24, br: -26, by: 5, m: 'shout', vein: 1, glow: 1.8 },
  cold: { lid: 0.42, lr: -11, br: -12, by: 3, m: 'neutral', ps: 0.5, glow: 1.6 },
  chuckle: { arcs: 1, m: 'grin' },
  content: { arcs: 1, m: 'smile', blush: 1 },
  surprised: { lid: 0, br: 9, by: -3, m: 'o', ps: 0.55 },
  twitch: { lid: 0.12, lr: -5, br: -6, m: 'wobble', twitch: 1, vein: 1 },
  curious: { lid: 0.18, br: 10, by: -2, m: 'o', ps: 0.9 },
  annoyed: { lid: 0.46, lr: -8, br: -8, m: 'frown', blush: 1 },
  fierce: { lid: 0.3, lr: -13, br: -14, by: 2, m: 'smirk', glow: 1.3 },
  sweat: { lid: 0.18, lr: 5, br: 9, m: 'wobble', sweat: 1 },
  eat: { arcs: 1, m: 'chew', blush: 1 },
};

// poses: per arm {sh: shoulder deg (+ = outward/up), el: elbow deg (+ = keeps rotating outward/up), wr: wrist, ul/fl: length scale, h: hand}
const GOD_POSE = {
  idle: { L: { sh: 13, el: -10, h: 'open' }, R: { sh: 13, el: -10, h: 'open' } },
  power: { L: { sh: 22, el: -28, h: 'fist' }, R: { sh: 22, el: -28, h: 'fist' } },
  cross: { L: { sh: -4, el: -112, ul: 0.86, h: 'fist', wr: -10 }, R: { sh: -4, el: -104, ul: 0.86, h: 'fist', wr: -10 } },
  orb: { L: { sh: 62, el: 92, wr: 5, h: 'claw' }, R: { sh: 20, el: -34, h: 'fist' } },
  orbR: { L: { sh: 20, el: -34, h: 'fist' }, R: { sh: 62, el: 92, wr: 5, h: 'claw' } },
  orb2: { L: { sh: 62, el: 92, wr: 5, h: 'claw' }, R: { sh: 62, el: 92, wr: 5, h: 'claw' } },
  point: { L: { sh: 14, el: -14, h: 'open' }, R: { sh: 92, el: -4, h: 'point' } },
  pointUp: { L: { sh: 14, el: -14, h: 'open' }, R: { sh: 40, el: 120, ul: 0.9, h: 'point' } },
  flick: { L: { sh: 14, el: -14, h: 'open' }, R: { sh: 60, el: 66, h: 'flick' } },
  wave: { L: { sh: 14, el: -14, h: 'open' }, R: { sh: 34, el: 104, h: 'open', wr: 10 } },
  chin: { L: { sh: -6, el: -110, ul: 0.8, h: 'fist' }, R: { sh: 10, el: 150, ul: 0.62, fl: 0.92, h: 'fist', wr: 30 } },
  clap: { L: { sh: 2, el: -92, ul: 0.82, h: 'open', wr: -20 }, R: { sh: 2, el: -92, ul: 0.82, h: 'open', wr: -20 } },
  flex: { L: { sh: 84, el: 112, h: 'fist' }, R: { sh: 84, el: 112, h: 'fist' } },
  meditate: { L: { sh: 30, el: -34, h: 'open', wr: -30 }, R: { sh: 30, el: -34, h: 'open', wr: -30 } },
  wag: { L: { sh: 14, el: -14, h: 'open' }, R: { sh: 46, el: 110, h: 'point', wr: 4 } },
  eat: { L: { sh: 2, el: -96, ul: 0.82, h: 'cup', wr: 8 }, R: { sh: 8, el: 140, ul: 0.68, h: 'spoon', wr: 20 } },
  throw: { L: { sh: 18, el: -30, h: 'fist' }, R: { sh: 128, el: 8, h: 'open' } },
  snap: { L: { sh: 18, el: -30, h: 'fist' }, R: { sh: 54, el: 80, h: 'flick' } },
  scratch: { L: { sh: 48, el: -70, h: 'claw', wr: -10 }, R: { sh: 48, el: -70, h: 'claw', wr: -10 } },
  rest: { L: { sh: 24, el: -66, h: 'open' }, R: { sh: 40, el: 120, ul: 0.9, h: 'point' } },
};

function godHandSVG() {
  const s = GC.skin, l = GC.line;
  const finger = (x1, y1, x2, y2, w = 4.6) =>
    `<path d="M${x1},${y1} L${x2},${y2}" stroke="${l}" stroke-width="${w + 1.6}" stroke-linecap="round"/><path d="M${x1},${y1} L${x2},${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round"/>`;
  const claw = (x, y, a) => { const r = a * Math.PI / 180; const dx = Math.sin(r), dy = Math.cos(r);
    return `<path d="M${fx1(x - dy * 1.6)},${fx1(y + dx * 1.6)} L${fx1(x + dx * 5.5)},${fx1(y + dy * 5.5)} L${fx1(x + dy * 1.6)},${fx1(y - dx * 1.6)}Z" fill="#1a1030"/>`; };
  const palm = `<path d="M-9,-2 C-11.5,8 -11.5,18 -9,25 L9,25 C11.5,18 11.5,8 9,-2Z" fill="${s}" stroke="${l}" stroke-width="1.6"/>`;
  const open = palm + finger(-6.5, 23, -8.5, 39) + finger(-2.2, 24, -2.8, 43) + finger(2.2, 24, 2.8, 43) + finger(6.4, 23, 8.6, 38) + finger(9, 5, 16, 19, 5)
    + claw(-8.5, 39, -8) + claw(-2.8, 43, -2) + claw(2.8, 43, 2) + claw(8.6, 38, 8);
  const fistBody = `<path d="M-10,-2 C-12,8 -12,22 -9,29 C-4,33 4,33 9,29 C12,22 12,8 10,-2Z" fill="${s}" stroke="${l}" stroke-width="1.6"/>
    <path d="M-9,26 C-7,29 -4,29 -3,26 M-3,27 C-1,30 2,30 3,27 M3,26 C5,29 8,29 9,26" fill="none" stroke="${l}" stroke-width="1.2"/>
    <path d="M10,6 C14,12 12,20 4,21" fill="${s}" stroke="${l}" stroke-width="1.5"/>`;
  const point = fistBody + finger(-5, 26, -5, 52, 5) + claw(-5, 52, 0);
  const claw4 = `<path d="M-10,-2 C-12,8 -12,18 -9,24 L9,24 C12,18 12,8 10,-2Z" fill="${s}" stroke="${l}" stroke-width="1.6"/>`
    + finger(-7, 22, -17, 36) + finger(-2.5, 23, -6, 42) + finger(2.5, 23, 6, 42) + finger(7, 22, 17, 36) + finger(-10, 6, -19, 14, 5)
    + claw(-17, 36, -35) + claw(-6, 42, -10) + claw(6, 42, 10) + claw(17, 36, 35);
  const flick = fistBody + finger(1, 24, 14, 38, 4.6) + claw(14, 38, 40);
  const cup = fistBody + `<g transform="translate(0,26)"><path d="M-13,0 L13,0 L10,22 L-10,22Z" fill="#f6f1ff" stroke="${l}" stroke-width="1.4"/><path d="M-12,4 L12,4 L11,10 L-11,10Z" fill="#c98a3a"/><ellipse cx="0" cy="0" rx="13" ry="3" fill="#e9c27a" stroke="${l}" stroke-width="1"/></g>`;
  const spoon = fistBody + `<path d="M-2,26 L-2,58" stroke="${GC.silverD}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-2" cy="62" rx="5" ry="7" fill="${GC.silver}" stroke="${GC.silverD}" stroke-width="1.2"/>`;
  return { open, fist: fistBody, point, claw: claw4, flick, cup, spoon };
}

function godArmSVG(side) {
  const s = GC.skin, l = GC.line;
  const hands = godHandSVG();
  return `<g data-r="${side}up">
    <path d="M-14,-8 C-20,8 -19,30 -16,52 C-14,74 -12,96 -10,114 L10,114 C13,96 16,74 17,52 C19,30 18,6 12,-8 C6,-15 -8,-15 -14,-8Z" fill="${s}" stroke="${l}" stroke-width="1.8"/>
    <path d="M5,-6 C13,20 13,70 8,112 L10,114 C13,96 16,74 17,52 C19,30 18,6 12,-8Z" fill="${GC.shade}" opacity=".55"/>
    <path d="M-15,-2 C-18,14 -17,32 -15,48" fill="none" stroke="${GC.rim}" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>
    <path d="M-15,58 C-5,64 5,64 16,58" fill="none" stroke="${GC.gold}" stroke-width="2.2" opacity=".95"/>
    <path d="M-9,68 L0,74 L9,68" fill="none" stroke="${GC.gold}" stroke-width="1.6" opacity=".85"/>
    <g data-r="${side}fo" transform="translate(0,112)">
      <path d="M-11,-4 C-13,20 -12,50 -9,80 L-8,100 L8,100 C10,80 13,50 12,20 C11,8 10,0 9,-4Z" fill="${s}" stroke="${l}" stroke-width="1.8"/>
      <path d="M4,0 C10,26 10,60 7,99 L8,100 C10,80 13,50 12,20 C11,8 10,0 9,-4Z" fill="${GC.shade}" opacity=".5"/>
      <path d="M-6,18 L0,26 L6,18 M-5,30 L0,37 L5,30" fill="none" stroke="${GC.gold}" stroke-width="1.5" opacity=".9"/>
      <path d="M-11.5,60 L11.5,60 L10.5,98 L-9.5,98Z" fill="url(#gSilver)" stroke="${l}" stroke-width="1.5"/>
      <path d="M-11,66 L11,66 M-10,92 L10,92" stroke="${GC.silverD}" stroke-width="1.1"/>
      <ellipse cx="0" cy="79" rx="3.6" ry="5.6" fill="url(#gGem)" stroke="${l}" stroke-width=".8"/>
      <g data-r="${side}ha" transform="translate(0,99)">
        ${Object.entries(hands).map(([k, v]) => `<g data-h="${k}" style="display:none">${v}</g>`).join('')}
      </g>
    </g>
  </g>`;
}

function godFaceSVG(id) {
  const l = GC.line;
  const eye = (side) => `
    <g data-r="eye${side}" ${side === 'L' ? 'transform="scale(-1,1)"' : ''}>
      <g data-r="eyeopen${side}">
        <path d="${GOD_EYE}" fill="url(#gEye)"/>
        <g clip-path="url(#${id}ec)">
          <ellipse data-r="pup${side}" cx="21" cy="-702.5" rx="1.9" ry="4.8" fill="#0b2b36"/>
          <circle cx="24" cy="-705" r="1.3" fill="#fff"/>
          <g data-r="lid${side}"><rect x="0" y="-740" width="44" height="40" fill="${GC.skin}"/><path d="M0,-700 L44,-700" stroke="${l}" stroke-width="2.2"/></g>
        </g>
        <path d="M5,-697 C12,-708 23,-713 37,-711" fill="none" stroke="${l}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M9,-697.4 C18,-694 27,-698 33,-706" fill="none" stroke="${l}" stroke-width="1.1" opacity=".7"/>
      </g>
      <path data-r="arc${side}" d="M7,-700 C14,-709 26,-710 34,-704" fill="none" stroke="${l}" stroke-width="2.8" stroke-linecap="round" style="display:none"/>
      <path data-r="brow${side}" d="M5,-717 C15,-722 26,-723 36,-718" fill="none" stroke="${GC.deep}" stroke-width="3" stroke-linecap="round" opacity=".75"/>
    </g>`;
  return `
    <clipPath id="${id}ec"><path d="${GOD_EYE}"/></clipPath>
    <path d="M-46,-712 C-49,-698 -48,-688 -44,-679 C-40,-670 -32,-662 -22,-655 C-31,-669 -37,-688 -38,-712Z" fill="${GC.shade}" opacity=".55"/>
    <path d="M46,-712 C49,-698 48,-688 44,-679 C40,-670 32,-662 22,-655" fill="none" stroke="${GC.rim}" stroke-width="2" opacity=".5"/>
    <ellipse cx="0" cy="-661" rx="14" ry="9.5" fill="${GC.light}" opacity=".45"/>
    <path d="M-3,-694 C-4.5,-684 -5.5,-676 -5,-670" fill="none" stroke="${GC.shade}" stroke-width="2" opacity=".6"/>
    ${eye('R')}${eye('L')}
    <path d="M-5.5,-669.5 C-2,-667.6 2,-667.6 5.5,-669.5 L0,-663Z" fill="#3b2a5a" stroke="${l}" stroke-width=".8"/>
    <g data-r="mouths">${Object.entries(GOD_MOUTHS).map(([k, v]) => `<g data-m="${k}" style="display:none">${v}</g>`).join('')}</g>
    <g data-r="runes"><path d="M31,-687 L41,-684 M32,-681 L40,-678 M-31,-687 L-41,-684 M-32,-681 L-40,-678" stroke="${GC.gold}" stroke-width="4.5" opacity=".25" stroke-linecap="round"/>
      <path d="M31,-687 L41,-684 M32,-681 L40,-678 M-31,-687 L-41,-684 M-32,-681 L-40,-678" stroke="${GC.gold}" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M0,-734 L3.8,-727.5 L0,-721 L-3.8,-727.5Z" fill="${GC.gold}"/><circle cx="0" cy="-727.5" r="7" fill="url(#gGlowGold)" opacity=".7"/></g>
    <g data-r="blush" style="display:none"><path d="M22,-676 l5,-4 M27,-675 l5,-4 M32,-674 l5,-4 M-22,-676 l-5,-4 M-27,-675 l-5,-4 M-32,-674 l-5,-4" stroke="#ff7fb5" stroke-width="1.6" stroke-linecap="round"/></g>
    <g data-r="vein" style="display:none" transform="translate(30,-733)"><path d="M-7,-2 C-3,-3 -2,-6 -2,-9 M2,-9 C2,-5 3,-3 7,-2 M7,2 C3,3 2,6 2,9 M-2,9 C-2,5 -3,3 -7,2" fill="none" stroke="#ff3d6e" stroke-width="2.6" stroke-linecap="round"/></g>
    <g data-r="sweat" style="display:none"><path d="M-44,-724 C-40,-716 -38,-710 -41,-706 C-44,-703 -48,-706 -47,-710 C-46,-714 -45,-718 -44,-724Z" fill="#bfefff" stroke="#3a6fa0" stroke-width="1"/></g>`;
}

function godBodySVG(id) {
  const l = GC.line;
  return `
  <g data-r="aura"><ellipse cx="0" cy="-420" rx="260" ry="470" fill="url(#gGlowV)"/></g>
  <g data-r="halo" transform="translate(0,-708)">
    <circle r="86" fill="none" stroke="#a24bff" stroke-width="11" opacity=".3" stroke-dasharray="150 22 96 18 160 30" />
    <circle r="86" fill="none" stroke="#f1dcff" stroke-width="2.6" stroke-dasharray="150 22 96 18 160 30"/>
    <circle r="96" fill="none" stroke="#c68cff" stroke-width="1" opacity=".6" stroke-dasharray="4 10"/>
  </g>
  <path data-r="cloak" fill="url(#gLining)" stroke="${GC.cloak}" stroke-width="6" stroke-linejoin="round"/>
  <path data-r="cloakstars" fill="url(#pStars)" opacity=".9"/>
  <path data-r="cloaktrim" fill="none" stroke="${GC.silver}" stroke-width="1.6" opacity=".8"/>
  <path data-r="tail" fill="${GC.skin}" stroke="${l}" stroke-width="1.8"/>
  <g data-r="tailtip"><circle r="16" fill="url(#gGlowV)"/><circle r="4" fill="#f1dcff"/></g>
  <path data-r="ribbonL" fill="url(#gRibbon)" stroke="#5a1a78" stroke-width="1.2"/>
  <g data-r="legs">
    <path d="M-50,-462 C-56,-400 -58,-320 -54,-250 C-52,-210 -50,-178 -47,-150 L-16,-150 C-14,-200 -10,-300 -4,-420 L0,-436 L0,-462Z" fill="url(#gPants)" stroke="${l}" stroke-width="1.8"/>
    <path d="M50,-462 C56,-400 58,-320 54,-250 C52,-210 50,-178 47,-150 L16,-150 C14,-200 10,-300 4,-420 L0,-436 L0,-462Z" fill="url(#gPants)" stroke="${l}" stroke-width="1.8"/>
    <path d="M-40,-400 C-34,-380 -30,-360 -32,-330 M-44,-210 C-38,-196 -30,-190 -22,-188 M40,-400 C34,-380 30,-360 32,-330 M44,-210 C38,-196 30,-190 22,-188" fill="none" stroke="#141026" stroke-width="1.5" opacity=".8"/>
    <path d="M-22,-276 L-50,-268 L-48,-238 L-36,-224 L-24,-238Z M22,-276 L50,-268 L48,-238 L36,-224 L24,-238Z" fill="url(#gSilver)" stroke="${l}" stroke-width="1.5"/>
    <circle cx="-36" cy="-252" r="3" fill="url(#gGem)"/><circle cx="36" cy="-252" r="3" fill="url(#gGem)"/>
    <g data-r="bootL"><path d="M-16,-152 L-48,-152 L-50,-60 C-54,-40 -66,-20 -86,-6 C-86,-1 -82,2 -76,2 L-14,2 C-12,-30 -14,-90 -16,-152Z" fill="url(#gSilverH)" stroke="${l}" stroke-width="1.8"/>
      <path d="M-15,-152 L-49,-152 L-49,-138 L-15,-138Z" fill="#7a2ea8" stroke="${l}" stroke-width="1.2"/><path d="M-20,-120 L-44,-110 M-20,-90 L-46,-80" stroke="${GC.silverD}" stroke-width="1.3"/><path d="M-14,0 L-80,0" stroke="#1a1430" stroke-width="3"/></g>
    <g data-r="bootR"><path d="M16,-152 L48,-152 L50,-60 C54,-40 66,-20 86,-6 C86,-1 82,2 76,2 L14,2 C12,-30 14,-90 16,-152Z" fill="url(#gSilverH)" stroke="${l}" stroke-width="1.8"/>
      <path d="M15,-152 L49,-152 L49,-138 L15,-138Z" fill="#7a2ea8" stroke="${l}" stroke-width="1.2"/><path d="M20,-120 L44,-110 M20,-90 L46,-80" stroke="${GC.silverD}" stroke-width="1.3"/><path d="M14,0 L80,0" stroke="#1a1430" stroke-width="3"/></g>
  </g>
  <g data-r="torso">
    <path d="M-22,-614 C-40,-612 -62,-606 -76,-596 C-78,-585 -77,-573 -73,-562 C-64,-530 -56,-500 -50,-472 L50,-472 C56,-500 64,-530 73,-562 C77,-573 78,-585 76,-596 C62,-606 40,-612 22,-614Z" fill="${GC.tunic}" stroke="${l}" stroke-width="1.8"/>
    <path d="M-72,-560 C-62,-530 -56,-500 -50,-474 L-30,-474 C-40,-510 -50,-540 -60,-590Z" fill="#000" opacity=".25"/>
    <path d="M-18,-612 C-6,-570 16,-520 44,-474" fill="none" stroke="${GC.silver}" stroke-width="3.2"/>
    <path d="M-12,-612 C0,-572 20,-524 50,-476" fill="none" stroke="${GC.tunic2}" stroke-width="5" opacity=".9"/>
    <path d="M-34,-548 C-24,-540 -12,-538 -4,-542 M10,-528 C18,-522 28,-522 36,-528 M-20,-505 C-12,-500 -4,-500 2,-504" fill="none" stroke="#3d3166" stroke-width="1.5" opacity=".8"/>
    <path d="M-51,-480 L51,-480 L53,-457 L-53,-457Z" fill="url(#gSilver)" stroke="${l}" stroke-width="1.6"/>
    <circle cx="0" cy="-468.5" r="15" fill="url(#gSilver)" stroke="${l}" stroke-width="1.6"/>
    <circle cx="0" cy="-468.5" r="10.5" fill="#1b1230" stroke="${GC.silverD}" stroke-width="1"/>
    <path d="M-2,-476 A7.5,7.5 0 1 0 6,-472" fill="none" stroke="#d58cff" stroke-width="2"/><path d="M-5,-476 L-1,-470 L-4,-467 L2,-461" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
  </g>
  <path data-r="ribbonR" fill="url(#gRibbon)" stroke="#5a1a78" stroke-width="1.2"/>
  <g data-r="neck">
    <path d="M-12,-652 C-12,-640 -13,-628 -15,-610 L15,-610 C13,-628 12,-640 12,-652Z" fill="${GC.skin}" stroke="${l}" stroke-width="1.6"/>
    <path d="M-12,-650 C-6,-641 6,-641 12,-650 L12,-638 C6,-633 -6,-633 -12,-638Z" fill="${GC.deep}" opacity=".55"/>
  </g>
  <g data-r="gorget">
    <path d="M-66,-603 C-52,-581 -28,-565 0,-561 C28,-565 52,-581 66,-603 C48,-600 30,-604 16,-617 L-16,-617 C-30,-604 -48,-600 -66,-603Z" fill="url(#gSilver)" stroke="${l}" stroke-width="1.7"/>
    <path d="M-53,-597 C-37,-582 -19,-574 0,-572 C19,-574 37,-582 53,-597" fill="none" stroke="${GC.silverD}" stroke-width="1" opacity=".8"/>
    <circle cx="0" cy="-575" r="14" fill="url(#gGlowV)"/>
    <ellipse cx="0" cy="-575" rx="7" ry="9" fill="url(#gGem)" stroke="${l}" stroke-width="1.1"/><ellipse cx="-2" cy="-578" rx="2" ry="2.6" fill="#fff" opacity=".85"/>
  </g>
  <g data-r="head">
    <g data-r="earL"><path d="${GOD_EAR}" transform="scale(-1,1)" fill="${GC.skin}" stroke="${l}" stroke-width="1.8"/><path d="${GOD_EAR_IN}" transform="scale(-1,1)" fill="${GC.ear}"/>
      <path d="M-47,-706 C-66,-750 -74,-800 -76,-836" transform="" fill="none" stroke="${GC.shade}" stroke-width="3" opacity=".4"/></g>
    <g data-r="earR"><path d="${GOD_EAR}" fill="${GC.skin}" stroke="${l}" stroke-width="1.8"/><path d="${GOD_EAR_IN}" fill="${GC.ear}"/>
      <circle cx="69.5" cy="-772" r="3.6" fill="none" stroke="${GC.silver}" stroke-width="2.2"/><circle cx="66.5" cy="-753" r="3.6" fill="none" stroke="${GC.silver}" stroke-width="2.2"/><circle cx="62" cy="-735" r="3.6" fill="none" stroke="${GC.silver}" stroke-width="2.2"/></g>
    <path d="${GOD_HEAD}" fill="${GC.skin}" stroke="${l}" stroke-width="1.9"/>
    ${godFaceSVG(id)}
  </g>
  <g data-r="armL" transform="translate(-74,-590)">${godArmSVG('L')}</g>
  <g data-r="armR" transform="translate(74,-590) scale(-1,1)">${godArmSVG('R')}</g>
  <g data-r="hakai" style="display:none"><circle r="70" fill="url(#gGlowV)"/><circle r="30" fill="url(#gHakai)"/>
    <path d="M-18,-6 L-6,-2 L-10,8 M6,-20 L2,-8 L14,-4 M10,8 L4,4 L0,18" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/></g>
  `;
}

function makeGod(parent, opts = {}) {
  const id = uid('god');
  const root = grp(parent, { class: 'god' });
  const inner = grp(root);
  inner.innerHTML = godBodySVG(id);
  const q = {};
  inner.querySelectorAll('[data-r]').forEach((n) => { q[n.dataset.r] = n; });
  const god = {
    root, q, id,
    x: opts.x ?? 800, y: opts.y ?? 820, s: opts.s ?? 0.85, flip: 1, lean: 0,
    pose: JSON.parse(JSON.stringify(GOD_POSE.idle)), poseName: 'idle',
    expr: 'neutral', e: { ...GOD_EXPR.neutral }, aura: 1, hakai: 0, hakaiArm: 'L', t: rand(0, 10), blinkT: 2,
    headTilt: 0, headNod: 0, earTw: 0, breathe: 1, billow: 1, wind: 1, glow: 1, bob: 0, walk: 0, wag: 0, clapT: 0, twitchT: 0,
    setExpr(name, inst) {
      const e = GOD_EXPR[name] || GOD_EXPR.neutral; this.expr = name;
      const target = { lid: e.lid ?? 0.25, lr: e.lr || 0, br: e.br || 0, by: e.by || 0, ps: e.ps || 1, glow: e.glow || 1 };
      const from = { ...this.e };
      if (inst) Object.assign(this.e, target);
      else Tweens.add(0.18, (p) => { for (const k in target) this.e[k] = lerp(from[k] ?? target[k], target[k], p); }, { ease: ease.out });
      for (const n of q.mouths.children) n.style.display = n.dataset.m === e.m ? '' : 'none';
      const arcs = !!e.arcs;
      for (const s of ['L', 'R']) { q['arc' + s].style.display = arcs ? '' : 'none'; q['eyeopen' + s].style.display = arcs ? 'none' : ''; }
      q.vein.style.display = e.vein ? '' : 'none';
      q.sweat.style.display = e.sweat ? '' : 'none';
      q.blush.style.display = e.blush ? '' : 'none';
      this.twitch = !!e.twitch;
    },
    setPose(name, dur = 0.45, e2 = ease.back) {
      const P = GOD_POSE[name] || GOD_POSE.idle; this.poseName = name;
      const from = JSON.parse(JSON.stringify(this.pose));
      const to = { L: { sh: 0, el: 0, wr: 0, ul: 1, fl: 1, ...P.L }, R: { sh: 0, el: 0, wr: 0, ul: 1, fl: 1, ...P.R } };
      for (const s of ['L', 'R']) this.showHand(s, to[s].h);
      if (dur <= 0) { this.pose = to; return; }
      Tweens.add(dur, (p) => {
        for (const s of ['L', 'R']) for (const k of ['sh', 'el', 'wr', 'ul', 'fl']) this.pose[s][k] = lerp(from[s][k] ?? to[s][k], to[s][k], p);
      }, { ease: e2 });
      this.pose.L.h = to.L.h; this.pose.R.h = to.R.h;
    },
    showHand(side, h) { for (const n of q[side + 'ha'].children) n.style.display = n.dataset.h === h ? '' : 'none'; },
    // world position of a hand (for attaching the orb)
    handPos(side) {
      const P = this.pose[side]; const sgn = side === 'L' ? -1 : 1;
      const a1 = P.sh * Math.PI / 180, a2 = (P.sh + P.el) * Math.PI / 180;
      // local arm frame: down = +y, positive angle swings outward (away from body)
      const ux = -Math.sin(a1) * 112 * P.ul, uy = Math.cos(a1) * 112 * P.ul;
      const fx = -Math.sin(a2) * 100 * P.fl, fy = Math.cos(a2) * 100 * P.fl;
      const hx = -Math.sin(a2 + (P.wr || 0) * Math.PI / 180) * 36, hy = Math.cos(a2 + (P.wr || 0) * Math.PI / 180) * 36;
      let lx = sgn * 74 - sgn * (ux + fx + hx) * -1; // mirror for R
      lx = side === 'L' ? -74 + (ux + fx + hx) : 74 - (ux + fx + hx);
      const ly = -590 + uy + fy + hy;
      return this.toWorld(lx, ly);
    },
    toWorld(lx, ly) {
      const r = this.lean * Math.PI / 180; const sx = lx * this.s * this.flip, sy = ly * this.s;
      return { x: this.x + sx * Math.cos(r) - sy * Math.sin(r), y: this.y + this.bob + sx * Math.sin(r) + sy * Math.cos(r) };
    },
    update(dt) {
      this.t += dt; const t = this.t;
      // body
      root.setAttribute('transform', `translate(${this.x.toFixed(1)},${(this.y + this.bob).toFixed(1)}) rotate(${this.lean.toFixed(2)}) scale(${(this.s * this.flip).toFixed(4)},${this.s.toFixed(4)})`);
      const br = Math.sin(t * 2.1) * 0.012 * this.breathe;
      q.torso.setAttribute('transform', `translate(0,${(-470 * br).toFixed(2)}) `);
      q.head.setAttribute('transform', `translate(0,${(-560 * br + this.headNod).toFixed(2)}) rotate(${(this.headTilt + Math.sin(t * 0.9) * 0.8).toFixed(2)},0,-650)`);
      q.neck.setAttribute('transform', `translate(0,${(-560 * br).toFixed(2)})`);
      q.gorget.setAttribute('transform', `translate(0,${(-560 * br).toFixed(2)})`);
      // ears
      let tw = this.earTw;
      if (this.twitch) tw += (Math.sin(t * 40) > 0.6 ? 6 : 0);
      q.earR.setAttribute('transform', `rotate(${(Math.sin(t * 1.3) * 1.2 + tw).toFixed(2)},30,-722)`);
      q.earL.setAttribute('transform', `rotate(${(-Math.sin(t * 1.1 + 1) * 1.2 - (this.twitch ? 0 : tw)).toFixed(2)},-30,-722)`);
      // arms
      for (const s of ['L', 'R']) {
        const P = this.pose[s]; const wag = s === 'R' ? this.wag * Math.sin(t * 16) * 14 : 0;
        const clap = this.clapT ? Math.max(0, Math.sin(t * 7)) * 16 : 0;
        q[s + 'up'].setAttribute('transform', `rotate(${(P.sh + (s === 'L' ? clap * 0.3 : clap * 0.3)).toFixed(2)}) scale(1,${(P.ul || 1).toFixed(3)})`);
        q[s + 'fo'].setAttribute('transform', `translate(0,112) scale(1,${(1 / (P.ul || 1)).toFixed(3)}) rotate(${(P.el - clap).toFixed(2)}) scale(1,${(P.fl || 1).toFixed(3)})`);
        q[s + 'ha'].setAttribute('transform', `translate(0,99) scale(1,${(1 / (P.fl || 1)).toFixed(3)}) rotate(${((P.wr || 0) + wag).toFixed(2)})`);
      }
      // eyes / lids / brows
      this.blinkT -= dt; let blink = 0;
      if (this.blinkT < 0) { blink = 1; if (this.blinkT < -0.13) this.blinkT = rand(2.5, 5.5); }
      const e = this.e; const lid = clamp(blink ? 1 : e.lid, 0, 1);
      const lidY = lerp(-712, -694, lid);
      for (const s of ['L', 'R']) {
        const tw2 = this.twitch && s === 'L' ? (Math.sin(t * 30) > 0.3 ? 0.35 : 0) : 0;
        const ly = lidY + tw2 * 6;
        q['lid' + s].setAttribute('transform', `translate(0,${(ly + 700).toFixed(2)}) rotate(${e.lr.toFixed(2)},21,-700)`);
        q['brow' + s].setAttribute('transform', `translate(0,${e.by.toFixed(2)}) rotate(${e.br.toFixed(2)},20,-719)`);
        q['pup' + s].setAttribute('ry', (4.8 * e.ps).toFixed(2));
        q['pup' + s].setAttribute('rx', (1.9 * (e.ps < 1 ? 0.8 : 1)).toFixed(2));
      }
      // cloak billow, ribbons, tail
      const b = this.billow, w = this.wind;
      const s1 = Math.sin(t * 1.7) * 14 * b, s2 = Math.sin(t * 1.3 + 2) * 16 * b, s3 = Math.sin(t * 2.3 + 1) * 8 * b;
      const cloak = `M66,-690 C76,-660 84,-630 84,-598 C110,-470 ${140 + s1 + w * 20},-260 ${168 + s1 * 1.6 + w * 30},${-46 + s3} C${90 + s3},${-8 + s3} ${-90 + s3},${-8 - s3} ${-168 + s2 * 1.6 - w * 10},${-46 - s3} C${-140 + s2 - w * 6},-260 -110,-470 -84,-598 C-84,-630 -76,-660 -66,-690 C-52,-668 -34,-640 -18,-628 L18,-628 C34,-640 52,-668 66,-690Z`;
      q.cloak.setAttribute('d', cloak); q.cloakstars.setAttribute('d', cloak);
      q.cloaktrim.setAttribute('d', `M64,-682 C74,-656 80,-628 80,-598 C104,-470 ${134 + s1 + w * 20},-262 ${160 + s1 * 1.6 + w * 30},${-50 + s3} M-64,-682 C-74,-656 -80,-628 -80,-598 C-104,-470 ${-134 + s2 - w * 6},-262 ${-160 + s2 * 1.6 - w * 10},${-50 - s3}`);
      const rib = (sx) => {
        const ph = sx > 0 ? 0 : 1.7; const pts = [];
        for (let i = 0; i <= 5; i++) { const k = i / 5; pts.push([sx * (46 + k * 52 + Math.sin(t * 3 + ph + k * 3) * 10 * k * b + w * 24 * k * k), -462 + k * 270 + Math.cos(t * 2.4 + ph + k * 2) * 6 * k]); }
        return taper(pts, 10, 5, 5);
      };
      q.ribbonL.setAttribute('d', rib(-1)); q.ribbonR.setAttribute('d', rib(1));
      const tp = [];
      for (let i = 0; i <= 6; i++) {
        const k = i / 6;
        tp.push([26 + k * 150 + Math.sin(t * 1.4 + k * 2.2) * 26 * k, -440 + k * 150 + Math.sin(k * 3.2) * 60 + Math.cos(t * 1.1 + k * 2) * 18 * k]);
      }
      q.tail.setAttribute('d', taper(tp, 15, 6, 6));
      const tip = tp[tp.length - 1];
      q.tailtip.setAttribute('transform', `translate(${tip[0].toFixed(1)},${tip[1].toFixed(1)})`);
      // halo & aura
      q.halo.setAttribute('transform', `translate(0,${(-708 - 560 * br).toFixed(1)}) rotate(${(t * 14).toFixed(1)})`);
      q.halo.style.opacity = clamp(0.35 + this.aura * 0.25, 0, 1);
      q.aura.style.opacity = clamp(this.aura * 0.33 * (0.85 + Math.sin(t * 6) * 0.15), 0, 1.2);
      q.runes.style.opacity = clamp(0.6 + e.glow * 0.25 + Math.sin(t * 3) * 0.15, 0, 1);
      // hakai orb on hand
      if (this.hakai > 0.01) {
        const hp = this.handPos(this.hakaiArm);
        const lx = (hp.x - this.x) / (this.s * this.flip), ly = (hp.y - this.y - this.bob) / this.s; // approx (lean ignored)
        const pulse = 1 + Math.sin(t * 14) * 0.06;
        const up = this.pose[this.hakaiArm].sh + this.pose[this.hakaiArm].el > 90 ? -46 : 40;
        q.hakai.style.display = '';
        q.hakai.setAttribute('transform', `translate(${lx.toFixed(1)},${(ly + up).toFixed(1)}) scale(${(this.hakai * pulse).toFixed(3)})`);
      } else q.hakai.style.display = 'none';
    },
    // world coords of the orb centre
    orbPos() {
      const hp = this.handPos(this.hakaiArm);
      const up = this.pose[this.hakaiArm].sh + this.pose[this.hakaiArm].el > 90 ? -46 : 40;
      return { x: hp.x, y: hp.y + up * this.s };
    },
    headPos() { return this.toWorld(0, -700); },
  };
  god.setExpr(opts.expr || 'neutral', true);
  god.setPose(opts.pose || 'idle', 0);
  god.update(0);
  return god;
}

// ---- the Herald: a hooded attendant with a seeing-orb staff (original design) ----
function heraldSVG() {
  const l = '#1c2340';
  return `<g class="herald">
    <ellipse cx="0" cy="-6" rx="120" ry="16" fill="#000" opacity=".25"/>
    <path d="M-70,-560 C-96,-420 -120,-200 -130,0 L130,0 C120,-200 96,-420 70,-560 C40,-590 -40,-590 -70,-560Z" fill="url(#gRobe)" stroke="${l}" stroke-width="2"/>
    <path d="M-30,-560 C-36,-380 -40,-200 -44,0 L44,0 C40,-200 36,-380 30,-560Z" fill="#2a3a7a" stroke="${l}" stroke-width="1.5"/>
    <path d="M-44,0 C-40,-200 -36,-380 -30,-560 M44,0 C40,-200 36,-380 30,-560" stroke="#e9c35c" stroke-width="4" fill="none"/>
    <path d="M-20,-470 L0,-440 L20,-470 L0,-500Z" fill="#e9c35c"/><circle cx="0" cy="-470" r="5" fill="#9ff3ff"/>
    <path d="M-120,-80 C-80,-70 -40,-74 -44,-40 M120,-80 C80,-70 40,-74 44,-40" stroke="#b9c0da" stroke-width="2" fill="none"/>
    <path d="M-78,-600 C-90,-690 -60,-760 0,-770 C60,-760 90,-690 78,-600 C50,-560 -50,-560 -78,-600Z" fill="url(#gRobe)" stroke="${l}" stroke-width="2"/>
    <path d="M-54,-610 C-60,-680 -36,-730 0,-734 C36,-730 60,-680 54,-610 C34,-590 -34,-590 -54,-610Z" fill="#0d1026"/>
    <path d="M-30,-672 C-24,-678 -16,-678 -10,-672 M10,-672 C16,-678 24,-678 30,-672" stroke="#ffe9a8" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <circle cx="-20" cy="-672" r="12" fill="url(#gGlowGold)" opacity=".7"/><circle cx="20" cy="-672" r="12" fill="url(#gGlowGold)" opacity=".7"/>
    <path d="M-12,-640 C-4,-634 4,-634 12,-640" stroke="#9aa6d6" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M-80,-600 C-40,-610 40,-610 80,-600" stroke="#e9c35c" stroke-width="3" fill="none"/>
    <g transform="translate(150,0)">
      <path d="M0,0 L0,-780" stroke="#c59b2e" stroke-width="10" stroke-linecap="round"/><path d="M-2,0 L-2,-780" stroke="#ffe08a" stroke-width="3"/>
      <path d="M-46,-830 C-50,-770 -20,-750 0,-760 C20,-750 50,-770 46,-830 C40,-790 20,-780 0,-786 C-20,-780 -40,-790 -46,-830Z" fill="#e9c35c" stroke="#7a5a10" stroke-width="2"/>
    </g>
    <path d="M60,-420 C90,-440 120,-440 140,-430 L146,-410 C120,-404 96,-400 70,-392Z" fill="url(#gRobe)" stroke="${l}" stroke-width="1.6"/>
    <ellipse cx="146" cy="-420" rx="14" ry="12" fill="#8fd0e6" stroke="${l}" stroke-width="1.5"/>
  </g>`;
}

// ---- a generic golden warrior silhouette (no specific franchise look) ----
function warriorSVG(color = '#ffcc33', pose = 'fly') {
  const body = pose === 'fly'
    ? 'M0,-120 C14,-120 22,-108 20,-94 C18,-82 10,-76 0,-76 C-10,-76 -18,-82 -20,-94 C-22,-108 -14,-120 0,-120Z M-24,-72 L24,-72 L30,-20 L18,30 L40,90 L26,96 L4,40 L-4,40 L-26,96 L-40,90 L-18,30 L-30,-20Z M24,-68 L70,-40 L64,-28 L22,-48Z M-24,-68 L-74,-90 L-80,-78 L-24,-48Z'
    : 'M0,-120 C14,-120 22,-108 20,-94 C18,-82 10,-76 0,-76 C-10,-76 -18,-82 -20,-94 C-22,-108 -14,-120 0,-120Z M-26,-72 L26,-72 L30,-10 L22,40 L28,110 L12,110 L4,44 L-4,44 L-12,110 L-28,110 L-22,40 L-30,-10Z M26,-68 L56,-10 L44,-4 L22,-48Z M-26,-68 L-56,-10 L-44,-4 L-22,-48Z';
  return `<g><ellipse cx="0" cy="-10" rx="80" ry="140" fill="url(#gGlowGold)"/>
    <path d="${body}" fill="#2a1a08" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>
    <path d="${body}" fill="none" stroke="#fff6c8" stroke-width="1.2" stroke-linejoin="round"/></g>`;
}

// a plump twin of the god, shown in a medallion
function twinSVG(mood = 'eat') {
  const l = GC.line;
  return `<g>
    <path d="M-120,180 C-130,60 -90,-10 0,-10 C90,-10 130,60 120,180Z" fill="#3e8f6d" stroke="${l}" stroke-width="3"/>
    <path d="M-100,180 C-104,90 -70,30 0,30 C70,30 104,90 100,180Z" fill="#a993d8" stroke="${l}" stroke-width="3"/>
    <ellipse cx="0" cy="120" rx="80" ry="64" fill="#b8a5e6" stroke="${l}" stroke-width="2"/>
    <path d="M-86,128 L86,128 L84,150 L-84,150Z" fill="#e9c35c" stroke="${l}" stroke-width="2"/>
    <g transform="translate(0,850) scale(1.5,1.35)">
      <path d="${GOD_EAR}" fill="#a993d8" stroke="${l}" stroke-width="1.6"/><path d="${GOD_EAR_IN}" fill="${GC.ear}"/>
      <g transform="scale(-1,1)"><path d="${GOD_EAR}" fill="#a993d8" stroke="${l}" stroke-width="1.6"/><path d="${GOD_EAR_IN}" fill="${GC.ear}"/></g>
      <path d="M0,-744 C30,-744 52,-730 56,-706 C60,-686 56,-664 40,-652 C26,-642 12,-638 0,-638 C-12,-638 -26,-642 -40,-652 C-56,-664 -60,-686 -56,-706 C-52,-730 -30,-744 0,-744Z" fill="#a993d8" stroke="${l}" stroke-width="1.8"/>
      <path d="M8,-700 C16,-706 26,-706 32,-700 M-8,-700 C-16,-706 -26,-706 -32,-700" stroke="${l}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M-5,-676 L5,-676 L0,-670Z" fill="#3b2a5a"/>
      ${mood === 'eat' ? `<path d="M-14,-662 C-6,-652 6,-652 14,-662 C6,-658 -6,-658 -14,-662Z" fill="#2b0f33"/>` : `<path d="M-12,-658 C-6,-662 6,-662 12,-658" stroke="${l}" stroke-width="2" fill="none"/>`}
      <ellipse cx="-30" cy="-680" rx="7" ry="4" fill="#ff8fb8" opacity=".5"/><ellipse cx="30" cy="-680" rx="7" ry="4" fill="#ff8fb8" opacity=".5"/>
    </g>
    ${mood === 'eat' ? `<g transform="translate(70,60) rotate(-30)"><path d="M0,0 C-30,-10 -40,-50 -10,-60 C20,-70 34,-30 14,-8Z" fill="#c8742e" stroke="${l}" stroke-width="2.5"/><path d="M8,-6 L30,24" stroke="#f6efe0" stroke-width="9" stroke-linecap="round"/><circle cx="32" cy="27" r="7" fill="#f6efe0"/></g>` : ''}
  </g>`;
}

// a planet with crack overlay (crack opacity driven by caller)
function planetSVG() {
  return `<g><circle r="150" fill="url(#gGlowV)" opacity=".5" transform="scale(1.5)"/><circle r="140" fill="url(#gPlanet)"/>
    <path d="M-90,-60 C-60,-80 -30,-70 -20,-40 C-10,-20 -40,0 -60,10 C-80,20 -110,0 -100,-30Z M30,20 C60,0 100,10 110,40 C100,80 60,90 40,70 C20,50 10,40 30,20Z M-20,70 C0,60 20,80 10,100 C-10,110 -30,90 -20,70Z" fill="#4fae6a" opacity=".9"/>
    <path d="M-120,-30 C-60,-20 40,-60 120,-40 M-130,40 C-60,60 60,30 130,50" stroke="#fff" stroke-width="10" opacity=".18" fill="none"/>
    <g class="cracks" opacity="0"><path d="M-10,-140 L0,-90 L-30,-50 L10,-10 L-20,40 L20,90 L0,140 M0,-90 L50,-70 L90,-90 M-30,-50 L-90,-40 M10,-10 L70,10 L120,0 M-20,40 L-80,70 M20,90 L70,110" stroke="#f3c6ff" stroke-width="5" fill="none" stroke-linejoin="round"/>
      <path d="M-10,-140 L0,-90 L-30,-50 L10,-10 L-20,40 L20,90 L0,140" stroke="#b45cff" stroke-width="14" opacity=".5" fill="none"/></g></g>`;
}

function crownSVG(c = '#ffd36b') {
  return `<path d="M-30,10 L-34,-20 L-18,-4 L0,-28 L18,-4 L34,-20 L30,10Z" fill="${c}" stroke="#7a5212" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-2" r="4" fill="#e0457b"/><circle cx="-34" cy="-22" r="3" fill="${c}"/><circle cx="34" cy="-22" r="3" fill="${c}"/><circle cx="0" cy="-30" r="3" fill="${c}"/>`;
}

function castleSVG(w, h, seed) {
  const r = rng(seed); let d = `M0,0 L0,${-h * 0.5}`; let x = 0;
  while (x < w) {
    const tw = 20 + r() * 40, th = h * (0.5 + r() * 0.6);
    d += ` L${x},${-th} L${x + tw * 0.2},${-th} L${x + tw * 0.2},${-th - 10} L${x + tw * 0.4},${-th - 10} L${x + tw * 0.4},${-th} L${x + tw * 0.6},${-th} L${x + tw * 0.6},${-th - 10} L${x + tw * 0.8},${-th - 10} L${x + tw * 0.8},${-th} L${x + tw},${-th}`;
    if (r() > 0.6) d += ` L${x + tw},${-th - 30 - r() * 30} L${x + tw + 10},${-th - 60 - r() * 30} L${x + tw + 20},${-th - 30} `;
    x += tw + 10;
  }
  d += ` L${x},0Z`;
  return d;
}

function skylineSVG(w, seed) {
  const r = rng(seed); let s = ''; let x = 0;
  while (x < w) {
    const bw = 30 + r() * 60, bh = 80 + r() * 260;
    s += `<g class="bld" data-x="${x + bw / 2}"><rect x="${x}" y="${-bh}" width="${bw}" height="${bh}" fill="#2b1d4f" stroke="#8a6ad8" stroke-width="1.5"/>`;
    for (let yy = -bh + 14; yy < -14; yy += 22) for (let xx = x + 8; xx < x + bw - 8; xx += 16) if (r() > 0.35) s += `<rect x="${xx}" y="${yy}" width="7" height="10" fill="#ffd98a" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
    s += '</g>'; x += bw + 6;
  }
  return s;
}

function columnSVG(h) {
  return `<g><rect x="-26" y="${-h}" width="52" height="${h}" fill="#cbbbe8" stroke="#3a2a60" stroke-width="2.5"/>
    <path d="M-14,${-h + 14} L-14,-14 M0,${-h + 14} L0,-14 M14,${-h + 14} L14,-14" stroke="#9b88c4" stroke-width="3"/>
    <rect x="-36" y="${-h - 18}" width="72" height="18" fill="#e3d6fb" stroke="#3a2a60" stroke-width="2.5"/><rect x="-34" y="-10" width="68" height="12" fill="#e3d6fb" stroke="#3a2a60" stroke-width="2.5"/></g>`;
}

function robedFigureSVG(tint = '#6fbf8f') {
  return `<g><ellipse cx="0" cy="-90" rx="90" ry="130" fill="url(#gGlowV)" opacity=".6"/>
    <path d="M-40,0 C-44,-60 -40,-120 -30,-150 L30,-150 C40,-120 44,-60 40,0Z" fill="#e8e4f4" stroke="#20183a" stroke-width="3"/>
    <path d="M-30,-150 C-10,-140 10,-140 30,-150 L24,-120 C10,-126 -10,-126 -24,-120Z" fill="#7b3fb0"/>
    <circle cx="0" cy="-176" r="22" fill="${tint}" stroke="#20183a" stroke-width="3"/>
    <path d="M-14,-196 C-10,-222 10,-222 14,-196 C8,-206 -8,-206 -14,-196Z" fill="#f4f4ff" stroke="#20183a" stroke-width="2"/>
    <path d="M-8,-178 L-2,-176 M8,-178 L2,-176" stroke="#20183a" stroke-width="2.5"/>
    <circle cx="-22" cy="-172" r="4" fill="none" stroke="#e9c35c" stroke-width="2.5"/></g>`;
}

function chainSVG(len) {
  let s = '';
  for (let i = 0; i < len; i++) s += `<ellipse cx="${i * 26}" cy="0" rx="16" ry="9" fill="none" stroke="${i % 2 ? '#c9a8ff' : '#e9dcff'}" stroke-width="5"/>`;
  return s;
}

function sigilSVG(r = 120) {
  return `<g><circle r="${r * 1.5}" fill="url(#gGlowV)"/>
    <path d="M${-r * 0.2},${-r} A${r},${r} 0 1 0 ${r * 0.72},${-r * 0.69}" fill="none" stroke="#e9d2ff" stroke-width="${r * 0.08}" stroke-linecap="round"/>
    <path d="M${-r * 0.5},${-r * 0.95} L${-r * 0.1},${-r * 0.3} L${-r * 0.45},${-r * 0.05} L${r * 0.15},${r * 0.55}" fill="none" stroke="#fff" stroke-width="${r * 0.07}" stroke-linejoin="round" stroke-linecap="round"/>
    <circle r="${r * 1.18}" fill="none" stroke="#c68cff" stroke-width="2" stroke-dasharray="6 14" opacity=".8"/></g>`;
}
