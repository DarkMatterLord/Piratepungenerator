// ===== the battle script: every lyric line staged as a shot or a panel =====
// Lyrics are reproduced exactly as supplied by the requester.

// ---- little composition helpers for panels ----
const HX = (o) => headOf(o);
const glasses = (h) => `<g ${ink(3)} fill="none"><circle cx="${h[0] - 21}" cy="${h[1] - 14}" r="20"/><circle cx="${h[0] + 21}" cy="${h[1] - 14}" r="20"/><path d="M${h[0] - 1},${h[1] - 16} L${h[0] + 1},${h[1] - 16}"/></g>`;
const shades = (h) => PROP.sunglasses(h[0], h[1] - 12, 1.05);
const hatOn = (h, rot = -10) => PROP.hat(h[0] + 4, h[1] - 52, 1, rot);
function catAt(o) { return { art: cat(o), head: headOf(o) }; }
function withArt(base, extra) { return { art: base.art + extra, head: base.head }; }
function tvGod(cx, cy, s, expr = 'angry', pose = 'power', o = {}) {
  // an `after` hook that puts the live god rig inside the TV screen
  return (pg) => {
    const art = pg.g.querySelector('.art');
    const x0 = cx - 74 * s, y0 = cy - 136 * s, w = 120 * s, h = 110 * s;
    const id = uid('tv');
    const clip = el('clipPath', { id }, art); el('rect', { x: x0, y: y0, width: w, height: h, rx: 14 * s }, clip);
    const holder = grp(art, { 'clip-path': `url(#${id})` });
    el('rect', { x: x0, y: y0, width: w, height: h, fill: o.bg || '#2a1458' }, holder);
    const sg = h / 400;
    const god = makeGod(holder, { x: x0 + w / 2, y: y0 + 850 * sg, s: sg, pose, expr });
    god.aura = o.aura ?? 0.6; god.wind = 0.4;
    if (pose === 'orb') god.hakai = 1;
    el('rect', { x: x0, y: y0, width: w, height: h, fill: 'url(#pDots)', opacity: 0.35 }, holder);
    return { update: (dt) => god.update(dt) };
  };
}
function vanish(node) {
  // dissolve an element of the floating comic window into purple dust (window sits at 1200,330 scaled .72)
  const bb = node.getBBox();
  const cx = WIN_X + (bb.x + bb.width / 2 - PW / 2) * WIN_S, cy = WIN_Y + (bb.y + bb.height / 2 - PH / 2) * WIN_S;
  dissolve(node, cx, cy, bb.width * WIN_S, bb.height * WIN_S, true);
}

// =================================================================
// ROUND 1 / ROUND 3 comic windows (shown floating in the god's world)
// =================================================================
const WIN = {
  belly: { bg: ['living', { window: 440 }], art: () => catAt({ x: 300, y: FLOOR + 70, s: 1, pose: 'back', expr: 'content' }), over: sfx('BURP', 430, 230, 50, 8) },
  stairs: { bg: ['living', {}], art: () => ({ art: PROP.stairs(230, FLOOR + 70, 1) + cat({ x: 130, y: FLOOR + 70, s: 0.95, pose: 'sit', expr: 'shock', armL: [60, 50], armR: [60, 50] }) }), over: sfx('PANT PANT', 400, 120, 46, -6, '#fff') },
  vet: { bg: ['plain', '#bfe3f2'], art: () => ({ art: `<rect x="330" y="120" width="170" height="70" fill="#fff" ${ink()}/>${label('THE VET', 415, 168, 34)}` + PROP.door(415, FLOOR + 80, 0.9) + `<g class="tremble">${cat({ x: 170, y: FLOOR + 70, s: 1, pose: 'stand', expr: 'scared', armL: [140, 50], armR: [140, 50] })}</g>` }), over: sfx('EEK!', 160, 90, 64, -10, '#ff5a3c') },
  scale: { bg: ['plain', '#f2f2ea', 'pDotsBlue'], art: () => ({ art: `<rect width="560" height="470" fill="url(#pTile)"/>` + PROP.scale(280, FLOOR + 76, 1.3) + cat({ x: 280, y: FLOOR + 50, s: 0.95, pose: 'stand', expr: 'shock', armL: [40, 50], armR: [40, 50] }) }), over: sfx('?!', 450, 120, 90, 10, '#ff5a3c') },
  mouse: { bg: ['kitchen'], art: () => ({ art: cat({ x: 340, y: FLOOR + 76, s: 0.9, pose: 'lie', expr: 'bored' }) + `<g class="bob">${mouse({ x: 110, y: FLOOR + 70, s: 1.1, wave: true })}</g>` + PROP.motion(-30, FLOOR + 10, 90, 3, 16) }) },
  kick: { bg: ['kitchen'], art: () => ({ art: cat({ x: 170, y: FLOOR + 70, s: 1, pose: 'stand', expr: 'grin', legR: 80, armL: [40, 50], armR: [70, 50] }) + `<g class="fly">${dog({ x: 360, y: FLOOR + 50, s: 0.75, mood: 'flying' })}</g>` }), over: sfx('PUNT!', 380, 140, 70, -12, '#ffd22e') },
  stuff: { bg: ['living', {}], art: () => ({ art: PROP.tv(470, FLOOR + 80, 0.75) + `<g class="k1">${teddy({ x: 70, y: FLOOR + 90, s: 0.75 })}</g>` + `<g class="k3">${COMP.chair('smug', { cx: 270 }).art}</g>` }),
    beats: [[0.2, (w) => xMark(w, 70, 330)], [0.45, (w) => xMark(w, 470, 300)], [0.7, (w) => xMark(w, 270, 260)]] },
  alone: { bg: ['kitchen'], art: () => ({ art: `<g class="hm">${human({ x: 410, y: FLOOR + 90, s: 0.8, mood: 'smile' })}</g>` + PROP.bowl(240, FLOOR + 74, 1, false) + cat({ x: 120, y: FLOOR + 70, s: 0.85, pose: 'sit', expr: 'sad' }) }),
    beats: [[0.4, (w, st, inst) => { const n = w.pg.g.querySelector('.hm'); if (inst) n.setAttribute('opacity', 0); else vanish(n); }]] },
  yawn: { bg: ['plain', '#fff59a'], art: () => catAt({ x: 280, y: FLOOR + 90, s: 1.25, pose: 'sit', expr: 'yawn' }), over: sfx('YAAAWN', 140, 120, 48, -8, '#fff') },
  hours: { bg: ['living', { window: 440 }], art: () => ({ art: `<g transform="translate(440,110)"><circle r="48" fill="#fff" ${ink()}/><g class="spin"><path d="M0,0 L0,-36" ${ink(4)}/></g><g class="spinfast"><path d="M0,0 L26,0" ${ink(3)}/></g></g>` + cat({ x: 220, y: FLOOR + 70, s: 1, pose: 'sit', expr: 'sleepy' }) }) },
  minutes: { bg: ['night'], art: () => catAt({ x: 300, y: FLOOR + 80, s: 1.1, pose: 'curl', expr: 'sleep' }) },
  sleepy: { bg: ['living', { window: 440 }], art: () => COMP.chair('sleep') },
  frame: { bg: ['living', {}], art: () => ({ art: PROP.frame(330, 130, 1, 24) + cat({ x: 200, y: FLOOR + 70, s: 1, pose: 'stand', expr: 'angry', armL: [50, 50], armR: [140, 50], held: (h) => PROP.hammer(h.r[0], h.r[1] + 10, 1, 30) }) }), over: sfx('OW!', 450, 260, 60, 12, '#ff5a3c') },
  monday: { bg: ['bedroom'], art: () => ({ art: PROP.calendar(130, 200, 1, 'MONDAY', '1') + `<g class="tremble">${PROP.blanket(330, FLOOR + 80, 1.1)}<g transform="translate(330,${FLOOR - 30})"><ellipse cx="-20" cy="0" rx="12" ry="16" fill="#fff" ${ink(2.4)}/><ellipse cx="20" cy="0" rx="12" ry="16" fill="#fff" ${ink(2.4)}/><circle cx="-20" cy="2" r="4" fill="${CC.ink}"/><circle cx="20" cy="2" r="4" fill="${CC.ink}"/></g></g>` }) },
  prison: { bg: ['living', { picture: 100 }], art: () => COMP.chair('content'), beats: [[0.3, (w, st, inst) => { const g = grp(w.pg.g); g.innerHTML = `<g class="${inst ? '' : 'drop'}">${PROP.bars(8)}</g>`; if (!inst) Music.sfx('crack'); }]] },
  bell: { bg: ['kitchen'], art: () => ({ art: PROP.bell(420, 210, 1.2) + PROP.bowl(420, FLOOR + 74, 1, true) + cat({ x: 170, y: FLOOR + 70, s: 1, pose: 'stand', expr: 'starry', armL: [60, 50], armR: [60, 50] }) + PROP.motion(40, 300, 80, 3, 16) }), over: sfx('DING! DING!', 420, 100, 50, 8, '#ffd22e') },
  kitten: { bg: ['plain', '#f9cfd6', 'pDotsRed'], art: () => ({ art: kitten({ x: 180, y: FLOOR + 80, s: 1.4, mood: 'hearts' }) + cat({ x: 420, y: FLOOR + 70, s: 0.9, pose: 'sit', expr: 'annoyed' }) }) },
  kittenWin: { bg: ['plain', '#f9cfd6', 'pDotsRed'], art: () => ({ art: kitten({ x: 180, y: FLOOR + 80, s: 1.5, mood: 'hearts' }) + `<g class="shrink">${cat({ x: 430, y: FLOOR + 70, s: 0.9, pose: 'sit', expr: 'sad' })}</g>` }) },
  takeaway: { bg: ['living', {}], art: () => ({ art: `<g class="k1">${teddy({ x: 70, y: FLOOR + 90, s: 0.7 })}</g><g class="k2">${human({ x: 190, y: FLOOR + 96, s: 0.62 })}</g><g class="k3">${dog({ x: 340, y: FLOOR + 90, s: 0.55 })}</g>` + cat({ x: 470, y: FLOOR + 80, s: 0.75, pose: 'sit', expr: 'shock' }) }),
    beats: [[0.12, (w, st, i) => takeAway(w, '.k1', i)], [0.4, (w, st, i) => takeAway(w, '.k2', i)], [0.68, (w, st, i) => takeAway(w, '.k3', i)]] },
  void: { bg: ['void'], art: () => catAt({ x: 280, y: FLOOR + 30, s: 0.45, pose: 'sit', expr: 'sad' }), over: label('...', 340, 260, 30) },
  gut: { bg: ['plain', '#fff59a'], art: () => ({ art: `<g transform="translate(280,${FLOOR + 140}) scale(1.6)">${cat({ pose: 'sit', expr: 'chew', s: 1, armL: [30, 50], armR: [80, 50], held: (h) => PROP.fork(h.r[0], h.r[1], 1, 20) })}</g>` }), over: sfx('GRRMBL', 140, 130, 50, -8, '#fff') },
  grin: { bg: ['plain', '#7fc8f8'], art: () => catAt({ x: 280, y: FLOOR + 110, s: 1.35, pose: 'sit', expr: 'grin' }),
    beats: [[0.55, (w, st, inst) => { const a = w.pg.g.querySelector('.art'); a.innerHTML = catAt({ x: 280, y: FLOOR + 110, s: 1.35, pose: 'sit', expr: 'shock', exprO: { m: 'none' } }).art; if (!inst) { FX.burst(WIN_X, WIN_Y, 40, { screen: true, colors: ['#b45cff', '#f1d2ff'], min: 60, max: 260 }); Music.sfx('hakai', 0.6); } }]] },
};
function xMark(w, x, y) {
  const g = grp(w.pg.g); g.innerHTML = `<g transform="translate(${x},${y})"><path d="M-50,-50 L50,50 M50,-50 L-50,50" stroke="#b45cff" stroke-width="16" stroke-linecap="round" opacity=".9"/><path d="M-50,-50 L50,50 M50,-50 L-50,50" stroke="#f1d2ff" stroke-width="5" stroke-linecap="round"/></g>`;
  Music.sfx('crack', 0.6);
}
function takeAway(w, sel, inst) { const n = w.pg.g.querySelector(sel); if (!n) return; if (inst) n.setAttribute('opacity', 0); else vanish(n); }

// =================================================================
// COMIC PAGES
// =================================================================
const P = (t, def = {}) => ({ t, ...def });
const PAGE2 = {
  title: 'ROUND TWO', sub: 'THE COUCH CAT RESPONDS', edition: 'SUNDAY EDITION · ROUND 2', price: '25¢', label: 'ROUND 2 · THE COUCH CAT',
  card: { dir: 'Playful Jazz Introduction', d: 5.4, music: 'jazzIntro' },
  strips: [
    [
      P('Oh, good.', { type: 'spoken', dir: 'Spoken, Unimpressed', music: 'jazz', bg: ['living', { picture: 300 }], art: () => withArt(COMP.chair('deadpan', { cx: 210 }), PROP.tv(460, FLOOR + 80, 0.85)), after: tvGod(460, FLOOR + 80, 0.85, 'angry', 'power') }),
      P('An angry purple lampshade.', { type: 'spoken', bg: ['living', {}], art: () => withArt(catAt({ x: 170, y: FLOOR + 120, s: 1.35, pose: 'sit', expr: 'deadpan' }), PROP.lamp(430, FLOOR + 80, 0.95)) }),
    ],
    [
      P('Thirty-nine years sleeping? How terribly elite,', { dir: 'Verse', bg: ['bedroom'], art: () => withArt({ art: PROP.bed(280, FLOOR + 80, 1) + cat({ x: 280, y: FLOOR - 10, s: 0.85, pose: 'curl', expr: 'squint' }), head: headOf({ x: 280, y: FLOOR - 10, s: 0.85, pose: 'curl' }) }, PROP.clock(470, FLOOR - 4, 0.8)) }),
      P('I prefer my naps productive, waking up in time to eat.', { bg: ['kitchen'], art: () => withArt(catAt({ x: 170, y: FLOOR + 70, s: 1, pose: 'stand', expr: 'starry', armL: [80, 50], armR: [80, 50] }), PROP.bowl(420, FLOOR + 74, 1.2, true) + PROP.motion(20, 260, 70, 3, 18) + sfx('DINNER!', 420, 200, 44, 8, '#ffd22e')), sfx: 'boing' }),
      P("You've got Whis to get you moving, he's your personal alarm,", { bg: ['bedroom'], art: () => catAt({ x: 260, y: FLOOR + 70, s: 1, pose: 'stand', expr: 'annoyed', armL: [30, 50], armR: [120, 50], held: (h) => PROP.clock(h.r[0] + 10, h.r[1] + 30, 0.9, true) }), sfx: 'crack' }),
      P('And you criticize my lifestyle? Where exactly is the harm?', { bg: ['living', { window: 440 }], art: () => withArt(COMP.chair('smug', { armL: [100, 50], armR: [100, 50] }), PROP.plate(90, FLOOR + 80, 0.8, true)) }),
    ],
    [
      P("I'm a highly educated connoisseur of doing less,", { bg: ['living', { picture: 450 }], art: () => { const c = COMP.chair('smug', { armL: [-10, 46], armR: [-10, 46], held: (h) => PROP.book((h.l[0] + h.r[0]) / 2, (h.l[1] + h.r[1]) / 2 + 20, 0.9, 'THE ART OF NOTHING') }); return withArt(c, glasses(c.head)); } }),
      P("I've eliminated labor from my formula for success.", { bg: ['plain', '#bfe3f2'], art: () => withArt(catAt({ x: 120, y: FLOOR + 80, s: 0.95, pose: 'stand', expr: 'smug', armL: [20, 50], armR: [130, 54] }), PROP.chalkboard(370, 290, 0.9, 'NAP + EAT = BLISS')) }),
      P('Why would anybody chase a mouse across the kitchen floor,', { bg: ['kitchen'], art: () => withArt(catAt({ x: 380, y: FLOOR + 76, s: 0.85, pose: 'lie', expr: 'bored' }), `<g class="bob">${mouse({ x: 120, y: FLOOR + 80, s: 1.1, wave: true })}</g>` + PROP.motion(-10, FLOOR + 10, 80, 3, 16)) }),
      P('When a perfectly good human brings Italian to your door?', { bg: ['living', {}], art: () => withArt(catAt({ x: 400, y: FLOOR + 74, s: 0.95, pose: 'stand', expr: 'starry', armL: [60, 50], armR: [60, 50] }), PROP.door(120, FLOOR + 80, 1) + human({ x: 140, y: FLOOR + 96, s: 0.78, hold: PROP.lasagna(0, 0, 0.6) })), sfx: 'ding' }),
    ],
    [
      P('You got angry over pudding, nearly wiped away the Earth,', { bg: ['living', {}], art: () => withArt(catAt({ x: 170, y: FLOOR + 74, s: 1, pose: 'sit', expr: 'smug', armL: [10, 46], armR: [60, 50], held: (h) => PROP.pudding(h.r[0], h.r[1] + 6, 1) }), PROP.tv(450, FLOOR + 80, 0.85)), after: tvGod(450, FLOOR + 80, 0.85, 'furious', 'orb') }),
      P('Finally, a deity who understands what food is worth.', { bg: ['burst', '#fff59a', '#ffe08a'], art: () => withArt(catAt({ x: 280, y: FLOOR + 84, s: 1.05, pose: 'sit', expr: 'loving', armL: [-30, 44], armR: [-30, 44] }), PROP.sparkle(120, 200, 1.2) + PROP.sparkle(450, 240, 1) + PROP.heart(470, 170, 1.3)) }),
      P("Though your methods lack refinement, that's a dreadful little flaw,", { bg: ['plain', '#c9f0c0'], art: () => withArt(catAt({ x: 280, y: FLOOR + 80, s: 1.05, pose: 'stand', expr: 'smug', armL: [20, 50], armR: [160, 54] }), '') }),
      P('I would finish every pudding before Buu could drop his jaw.', { bg: ['kitchen'], art: () => withArt(catAt({ x: 290, y: FLOOR + 80, s: 1.05, pose: 'sit', expr: 'content', armL: [40, 50], armR: [40, 50] }), [70, 120, 460, 500, 100, 430].map((x, i) => PROP.pudding(x, FLOOR + 80 - (i > 3 ? 50 : 0), 0.9, true)).join('')) }),
    ],
    [
      P('', { type: 'dir', dir: 'Chuckles', d: 1.6, kind: 'none', bg: ['plain', '#ffd8a0'], art: () => ({ art: cat({ x: 280, y: FLOOR + 90, s: 1.2, pose: 'sit', expr: 'snicker', armL: [10, 44], armR: [150, 44] }) + sfx('HEH HEH HEH', 280, 90, 54, -6, '#fff') }), sfx: 'pop' }),
      P('Amateur.', { type: 'spoken', bg: ['plain', '#7fc8f8'], art: () => catAt({ x: 280, y: FLOOR + 150, s: 1.6, pose: 'sit', expr: 'smug' }) }),
    ],
    [
      P("You're the mighty Lord of Destruction? That's a fascinating claim,", { bg: ['living', {}], art: () => catAt({ x: 200, y: FLOOR + 74, s: 0.95, pose: 'sit', expr: 'smug', armL: [30, 48], armR: [110, 54], held: (h) => PROP.doodle(h.r[0] + 70, h.r[1] - 10, 0.95, 6, 'LORD OF DESTRUCTION') }) }),
      P('But apparently your brother makes you angry just the same.', { bg: ['plain', '#fff59a'], art: () => ({ art: PROP.doodle(170, 290, 1.1, -8, 'ME') + PROP.doodle(390, 290, 1.25, 7, 'MY BROTHER') + sfx('GRRR!', 280, 180, 56, -4, '#ff5a3c'), head: [280, 400] }), tail: [520, 450] }),
      P("I've got Nermal for annoyance, you've got Champa on your case,", { bg: ['living', {}], art: () => withArt(catAt({ x: 400, y: FLOOR + 74, s: 0.95, pose: 'sit', expr: 'annoyed' }), kitten({ x: 140, y: FLOOR + 84, s: 1.1, mood: 'hearts' })), say: [{ t: 'HIIII!', x: 140, y: 150, tail: [150, 210], maxW: 140 }] }),
      P('Although frankly, I can hardly tell which one has got your face.', { bg: ['living', {}], art: () => catAt({ x: 280, y: FLOOR + 80, s: 0.95, pose: 'sit', expr: 'squint', armL: [110, 54], armR: [110, 54], held: (h) => PROP.doodle(h.l[0] - 60, h.l[1] + 10, 0.8, -6, '?') + PROP.doodle(h.r[0] + 60, h.r[1] + 10, 0.8, 6, '?') }) }),
    ],
    [
      P('You can pulverize a planet, I can pulverize a meal,', { bg: ['kitchen'], shake: 8, art: () => { const co = { x: 280, y: FLOOR + 20, s: 1, pose: 'sit', expr: 'chew', armL: [150, 50], armR: [150, 50], anim: 'jitter', noTail: true, held: (h) => PROP.fork(h.l[0], h.l[1] + 10, 1.1, -30) + PROP.fork(h.r[0], h.r[1] + 10, 1.1, 30) };
        return { art: cat(co) + PROP.table(280, FLOOR + 6, 470) + PROP.lasagna(170, FLOOR - 8, 0.85, false) + [0, 1, 2, 3, 4].map((k) => PROP.plate(400 + (k % 2) * 6, FLOOR - 8 - k * 12, 0.7)).join('') + PROP.slice(300, FLOOR - 8, 0.6) + sfx('CHOMP! CHOMP!', 280, 440, 46, -4, '#ffd22e'), head: headOf(co) }; }, sfx: 'gulp' }),
      P('And unlike your reputation, my accomplishments are real.', { bg: ['living', { picture: 120 }], art: () => catAt({ x: 260, y: FLOOR + 74, s: 1, pose: 'stand', expr: 'smug', armL: [30, 50], armR: [140, 54], held: (h) => PROP.trophy(h.r[0] + 6, h.r[1] + 90, 0.9, "WORLD'S BEST NAPPER") }) }),
      P('Every layer of lasagna is a monument to taste,', { bg: ['burst', '#ffe08a', '#fff59a'], art: () => withArt(catAt({ x: 120, y: FLOOR + 80, s: 0.85, pose: 'sit', expr: 'starry' }), PROP.pedestal(370, FLOOR + 80, 1.1) + PROP.lasagna(370, FLOOR - 70, 1)), sfx: 'shimmer' }),
      P('Why annihilate a universe when nothing should go to waste?', { bg: ['kitchen'], art: () => ({ art: `<g transform="translate(280,${FLOOR + 40})">${PROP.lasagna(0, 0, 1.3, false)}</g>` + `<g transform="translate(280,${FLOOR - 100})">${catHead('content')}<path d="M-14,30 C-10,56 10,56 14,30" fill="${CC.pink}" ${ink(2.4)}/></g>` + PROP.sparkle(120, 260, 1) + PROP.sparkle(450, 220, 0.8), head: [280, FLOOR - 100] }) }),
    ],
    [
      P('You call picking on poor Odie an unnecessary crime?', { bg: ['kitchen'], art: () => withArt(catAt({ x: 150, y: FLOOR + 74, s: 0.95, pose: 'stand', expr: 'smug', exprO: { px: 1 } }), dog({ x: 340, y: FLOOR + 84, s: 0.85 })) }),
      P("Well, the television's boring, and I've got a lot of time.", { bg: ['kitchen'], art: () => withArt(catAt({ x: 170, y: FLOOR + 70, s: 1, pose: 'stand', expr: 'grin', legR: 80, armL: [40, 50], armR: [70, 50] }), `<g class="fly">${dog({ x: 350, y: FLOOR + 50, s: 0.75, mood: 'flying' })}</g>` + sfx('PUNT!', 390, 170, 70, -12, '#ffd22e')), sfx: 'punt', shake: 10 }),
      P('Now, if being fat offends you,', { bg: ['living', { window: 440 }], art: () => catAt({ x: 290, y: FLOOR + 80, s: 1, pose: 'back', expr: 'bored' }) }),
    ],
    [
      P('Kindly turn your head away.', { bg: ['plain', '#c9f0c0'], art: () => catAt({ x: 280, y: FLOOR + 90, s: 1.1, pose: 'sit', expr: 'bored', armL: [20, 46], armR: [150, 50] }) }),
      P("I'm conserving all my calories.", { bg: ['living', {}], art: () => catAt({ x: 300, y: FLOOR + 80, s: 1.1, pose: 'flat', expr: 'sleepy' }) }),
      P('', { type: 'dir', dir: 'Brief Pause', d: 1.5, kind: 'none', bg: ['living', {}], art: () => ({ art: cat({ x: 300, y: FLOOR + 80, s: 1.1, pose: 'flat', expr: 'sleep' }) + PROP.clock(48, FLOOR + 78, 0.6) + sfx('TICK... TICK...', 150, 150, 34, -6, '#fff') }) }),
      P("It's a very busy day.", { bg: ['night'], art: () => catAt({ x: 300, y: FLOOR + 80, s: 1.1, pose: 'curl', expr: 'sleep' }) }),
    ],
  ],
};

const PAGE4 = {
  title: 'FINAL ROUND', sub: 'THE COUCH CAT CLOSES IT OUT', edition: 'LATE EDITION · FINAL ROUND', price: "FREE (IT'S MONDAY)", label: 'FINAL ROUND · THE COUCH CAT',
  card: { dir: 'Funky Bass Introduction', d: 5.4, music: 'funkIntro' },
  strips: [
    [
      P('Beginning?', { type: 'spoken', dir: 'Spoken, Deadpan', music: 'funk', bg: ['living', { picture: 450 }], art: () => COMP.chair('wink') }),
      P("Could've fooled me.", { type: 'spoken', bg: ['plain', '#7fc8f8'], art: () => catAt({ x: 280, y: FLOOR + 150, s: 1.6, pose: 'sit', expr: 'deadpan' }) }),
    ],
    [
      P("Oh, dependence is a weakness? That's an interesting reply,", { dir: 'Verse', bg: ['living', {}], art: () => catAt({ x: 200, y: FLOOR + 74, s: 0.95, pose: 'sit', expr: 'smug', armL: [30, 48], armR: [110, 54], held: (h) => PROP.doodle(h.r[0] + 70, h.r[1] - 10, 0.95, 6, 'DEPENDENT?') }) }),
      P('Coming from a god who vanishes whenever Shin should die.', { bg: ['plain', '#fff59a'], art: () => ({ art: PROP.doodle(170, 290, 1.1, -6, 'SHIN', 'stick') + `<g opacity=".45" stroke-dasharray="8 8">${PROP.doodle(390, 290, 1.1, 7, 'POOF!')}</g>`, head: [280, 420] }), tail: [520, 450] }),
      P("You've got Whis to keep you grounded, Zeno keeping you in check,", { bg: ['stage'], art: () => ({ art: `<rect x="90" y="${FLOOR - 20}" width="380" height="130" fill="#a8693a" ${ink()}/>` + PROP.puppet(200, FLOOR - 60, 1, '#7a3fd0', true) + PROP.puppet(360, FLOOR - 60, 1, '#e9e9f6', false) + `<g transform="translate(280,${FLOOR + 40}) scale(.7)">${catHead('smug')}</g>`, head: [280, FLOOR + 20] }) }),
      P('Quite a lot of supervision for a cosmic train wreck.', { bg: ['living', {}], shake: 8, art: () => withArt(catAt({ x: 130, y: FLOOR + 74, s: 0.9, pose: 'sit', expr: 'deadpan', exprO: { py: 1, px: 1 } }), PROP.train(350, FLOOR + 80, 1.1, true) + sfx('CRASH!', 380, 170, 64, -10, '#ffd22e')), sfx: 'boom' }),
    ],
    [
      P('Fifty years of hide-and-seek, you fell asleep and stayed,', { bg: ['bedroom'], art: () => ({ art: PROP.basket(280, FLOOR + 84, 1.4) + `<g transform="translate(280,${FLOOR - 50})">${catHead('sleep')}</g>` + `<g transform="translate(0,0)">${PROP.basket(280, FLOOR + 84, 1.4).replace('<g transform', '<g opacity="0" transform')}</g>`, head: [280, FLOOR - 50] }) }),
      P("Nearly doomed your fellow gods because you couldn't finish a game.", { bg: ['living', {}], art: () => ({ art: PROP.boardgame(280, FLOOR + 80, 1.6) + cat({ x: 300, y: FLOOR + 20, s: 0.8, pose: 'curl', expr: 'sleep' }), head: headOf({ x: 300, y: FLOOR + 20, s: 0.8, pose: 'curl' }) }) }),
      P('Second lowest mortal ranking, what a wonderful career,', { bg: ['plain', '#bfe3f2'], art: () => withArt(catAt({ x: 100, y: FLOOR + 80, s: 0.85, pose: 'stand', expr: 'smug', armL: [20, 50], armR: [120, 54] }), PROP.chart(360, FLOOR + 50, 1)) }),
      P("If incompetence were pudding, you'd be eating well this year.", { bg: ['kitchen'], art: () => withArt(catAt({ x: 120, y: FLOOR + 80, s: 0.9, pose: 'sit', expr: 'grin' }), [[300, 0], [370, 0], [440, 0], [510, 0], [335, 1], [405, 1], [475, 1], [370, 2], [440, 2], [405, 3]].map(([x, r]) => PROP.pudding(x, FLOOR + 80 - r * 52, 0.95)).join('')) }),
    ],
    [
      P("Didn't Quitela beat you arm-wrestling? Oh, what a shame,", { bg: ['kitchen'], shake: 10, art: () => ({ art: PROP.table(280, FLOOR + 10, 420) + `<g transform="translate(200,${FLOOR - 20}) rotate(-80)">${PROP.doodle(0, 0, 0.7, 0, 'LORD OF D.')}</g>` + mouse({ x: 360, y: FLOOR - 4, s: 1.3, flex: true }) + sfx('SLAM!', 280, 170, 70, -8, '#ffd22e'), head: [300, 300] }), tail: [500, 440], sfx: 'boom' }),
      P('Getting humbled by a rodent must have damaged your acclaim.', { bg: ['burst', '#c9f0c0', '#e6f8df'], art: () => ({ art: PROP.trophy(330, FLOOR + 60, 0.9, 'CHAMP') + mouse({ x: 330, y: FLOOR - 92, s: 1.1, flex: true }) + cat({ x: 110, y: FLOOR + 80, s: 0.75, pose: 'sit', expr: 'smug' }), head: headOf({ x: 110, y: FLOOR + 80, s: 0.75, pose: 'sit' }) }) }),
      P("See, I let the mice go freely, that's a choice I get to make,", { bg: ['outdoor'], art: () => withArt(catAt({ x: 150, y: FLOOR + 84, s: 0.95, pose: 'sit', expr: 'content', armL: [30, 48], armR: [140, 50] }), mouse({ x: 420, y: FLOOR + 74, s: 1, bindle: true, flip: true })) }),
      P("You apparently can't beat one when your reputation's at stake.", { bg: ['plain', '#ffd8a0'], art: () => catAt({ x: 280, y: FLOOR + 84, s: 1.05, pose: 'stand', expr: 'smug', armL: [110, 50], armR: [110, 50] }) }),
    ],
    [
      P('', { type: 'dir', dir: 'Snickers', d: 1.5, kind: 'none', bg: ['plain', '#fff59a'], art: () => ({ art: cat({ x: 280, y: FLOOR + 90, s: 1.2, pose: 'sit', expr: 'snicker', armL: [10, 44], armR: [150, 44] }) + sfx('SNRK!', 280, 100, 64, -6, '#fff') }), sfx: 'pop' }),
      P("And you're calling me a lousy cat?", { type: 'spoken', bg: ['plain', '#f9cfd6', 'pDotsRed'], art: () => catAt({ x: 280, y: FLOOR + 90, s: 1.15, pose: 'sit', expr: 'annoyed', armL: [20, 46], armR: [150, 44] }) }),
    ],
    [
      P("You say Pooky makes me weak? Well, that's where you're incorrect,", { bg: ['living', {}], art: () => catAt({ x: 280, y: FLOOR + 84, s: 1, pose: 'sit', expr: 'loving', armL: [-40, 46], armR: [-40, 46], under: () => teddy({ x: 0, y: -24, s: 0.6 }) }) }),
      P('There are things beyond destruction that a fellow can respect.', { bg: ['burst', '#fff59a', '#fffbd0'], art: () => withArt(catAt({ x: 240, y: FLOOR + 84, s: 1, pose: 'sit', expr: 'content' }), teddy({ x: 430, y: FLOOR + 84, s: 0.8 }) + PROP.heart(340, 230, 1.2)) }),
      P("Sure, I'd miss my human, maybe even miss that stupid pup,", { bg: ['living', {}], art: () => ({ art: human({ x: 380, y: FLOOR + 40, s: 0.62 }) + dog({ x: 160, y: FLOOR + 30, s: 0.55 }) + cat({ x: 300, y: FLOOR + 130, s: 1.05, pose: 'sit', expr: 'smug', exprO: { px: -1 } }), head: headOf({ x: 300, y: FLOOR + 130, s: 1.05, pose: 'sit' }) }) }),
      P('Who would fetch my morning paper? Who would get my breakfast up?', { bg: ['kitchen'], art: () => ({ art: dog({ x: 60, y: FLOOR + 84, s: 0.65 }) + PROP.newspaper(190, FLOOR - 60, 0.8, -10) + human({ x: 440, y: FLOOR + 96, s: 0.7, hold: PROP.pancakes(0, 0, 0.6) }) + cat({ x: 300, y: FLOOR + 84, s: 0.8, pose: 'sit', expr: 'starry' }), head: headOf({ x: 300, y: FLOOR + 84, s: 0.8, pose: 'sit' }) }) }),
    ],
    [
      P('', { type: 'dir', dir: 'Brief Pause', d: 1.4, kind: 'none', bg: ['living', {}], art: () => ({ art: cat({ x: 330, y: FLOOR + 80, s: 1, pose: 'sit', expr: 'deadpan', exprO: { px: -1 } }) + dog({ x: 60, y: FLOOR + 84, s: 0.65 }) }) }),
      P("Besides, tormenting Odie wouldn't work if he weren't there.", { bg: ['living', {}], art: () => withArt(catAt({ x: 360, y: FLOOR + 80, s: 1, pose: 'sit', expr: 'deadpan' }), dog({ x: 80, y: FLOOR + 84, s: 0.8, mood: 'lick' }) + PROP.heart(250, 190, 0.8)) }),
      P("Don't tell him I said that.", { type: 'spoken', bg: ['plain', '#7fc8f8'], art: () => catAt({ x: 280, y: FLOOR + 150, s: 1.6, pose: 'sit', expr: 'shh', armL: [20, 44], armR: [205, 52] }) }),
      P('', { type: 'dir', dir: 'Relaxed Flow', d: 1.8, w: 0.6, kind: 'cap', text: 'LATER THAT AFTERNOON...', bg: ['plain', '#fff59a'], art: () => ({ art: `<g transform="translate(168,330) scale(1.6)">${PROP.clock(0, 40, 1)}</g>` + PROP.sparkle(70, 400, 0.8) + PROP.sparkle(270, 260, 0.6) }), bx: 168, by: 120, maxW: 250, music: 'relaxed' }),
    ],
    [
      P("You've spent countless years pursuing something worthy of your time,", { bg: ['living', { window: 420 }], art: () => withArt(COMP.chair('sleepy', { cx: 200, armL: [36, 50], armR: [60, 50] }), `<g transform="translate(420,120)"><g class="jitter"><circle r="10" fill="#8c76bd" ${ink(2)}/><path d="M-8,-8 L-12,-22 L-2,-10 M8,-8 L12,-22 L2,-10" fill="#8c76bd" ${ink(2)}/></g>${PROP.motion(14, -6, 40, 2, 10)}</g>`) }),
      P('Yet a couch and some lasagna make an afternoon sublime.', { bg: ['living', { window: 450 }], art: () => withArt(COMP.chair('content', { cx: 240 }), PROP.lasagna(470, FLOOR + 70, 0.7) + PROP.rays(450, 130, 10, 50, 300, 'rgba(255,245,154,.45)')) }),
      P('You need gods to entertain you, need a battle to feel thrilled,', { bg: ['stage'], art: () => ({ art: `<rect x="90" y="${FLOOR - 20}" width="380" height="130" fill="#a8693a" ${ink()}/><g class="jitter">${PROP.puppet(210, FLOOR - 60, 1, '#7a3fd0', true)}</g><g class="jitter">${PROP.puppet(350, FLOOR - 60, 1, '#3e8f6d', true)}</g>` + sfx('POW!', 280, 210, 56, -10, '#ffd22e') + `<g transform="translate(280,${FLOOR + 40}) scale(.7)">${catHead('grin')}</g>`, head: [280, FLOOR + 20] }) }),
      P('I can find complete fulfillment when my dinner plate is filled.', { bg: ['kitchen'], art: () => catAt({ x: 280, y: FLOOR + 84, s: 1.05, pose: 'sit', expr: 'loving', armL: [-30, 44], armR: [-30, 44], held: () => PROP.plate(280, FLOOR - 30, 0.9, true) }) }),
    ],
    [
      P("What's the point of being mighty if existence is a chore?", { bg: ['plain', '#c9f0c0'], art: () => catAt({ x: 280, y: FLOOR + 80, s: 1, pose: 'stand', expr: 'shock', armL: [160, 50], armR: [160, 50], held: (h) => PROP.dumbbell((h.l[0] + h.r[0]) / 2, h.l[1] - 6, 1.4) }), sfx: 'boing' }),
      P("You've got everything imaginable, yet always hunger for more.", { bg: ['kitchen'], art: () => withArt(catAt({ x: 280, y: FLOOR + 84, s: 1.05, pose: 'sit', expr: 'sad', armL: [-20, 46], armR: [-20, 46] }), sfx('GRRMBL', 280, 440, 46, -4, '#fff')) }),
      P("I don't need another challenge, I don't need another throne,", { bg: ['living', { picture: 120 }], art: () => withArt(catAt({ x: 120, y: FLOOR + 80, s: 0.85, pose: 'stand', expr: 'content', armL: [20, 50], armR: [90, 54] }), PROP.armchair(380, FLOOR + 84, 0.8) + PROP.crown(380, FLOOR - 160, 1)) }),
      P("I've got everything I wanted in the place that I call home.", { bg: ['living', { picture: 280 }], art: () => ({ art: human({ x: 450, y: FLOOR + 96, s: 0.72 }) + dog({ x: 70, y: FLOOR + 90, s: 0.6 }) + PROP.armchair(280, FLOOR + 94, 0.78) + cat({ x: 280, y: FLOOR + 54, s: 0.72, pose: 'sit', expr: 'loving', under: () => teddy({ x: 50, y: -20, s: 0.5 }) }) + PROP.heart(280, 150, 1.2), head: headOf({ x: 280, y: FLOOR + 54, s: 0.72, pose: 'sit' }) }) }),
    ],
    [
      P("You're exhausted by existence, I'm just comfortable in mine,", { bg: ['outdoor'], art: () => ({ art: PROP.hammock(280, FLOOR - 20, 1.1) + cat({ x: 280, y: FLOOR - 30, s: 0.75, pose: 'back', expr: 'content' }), head: headOf({ x: 280, y: FLOOR - 30, s: 0.75, pose: 'back' }) }) }),
      P("You've been searching for enjoyment.", { bg: ['outdoor'], art: () => { const c = catAt({ x: 260, y: FLOOR + 84, s: 1.05, pose: 'sit', expr: 'smug', armL: [30, 46], armR: [70, 50], held: (h) => PROP.lemonade(h.r[0] + 6, h.r[1] + 10, 1) }); return withArt(c, shades(c.head)); } }),
      P("I've been having a good time.", { bg: ['outdoor'], art: () => { const c = catAt({ x: 280, y: FLOOR + 90, s: 1.25, pose: 'sit', expr: 'happy', armL: [120, 50], armR: [120, 50] }); return withArt(c, shades(c.head) + PROP.sparkle(90, 200, 1.2) + PROP.sparkle(480, 260, 1)); } }),
    ],
    [
      P('', { type: 'dir', dir: 'Instrumental Break', d: 8, w: 2, kind: 'none', music: 'dance', bg: ['stage'], art: () => {
        const c = { x: 560, y: FLOOR + 74, s: 1.15, pose: 'stand', expr: 'happy', armL: [70, 50], armR: [140, 50], legR: -40 };
        const h = headOf(c);
        return { art: `<g class="dance">${cat(c)}${hatOn(h)}</g>` + `<g class="dance" style="animation-delay:.45s">${dog({ x: 220, y: FLOOR + 90, s: 0.6 })}</g>` + `<g class="dance" style="animation-delay:.2s">${human({ x: 900, y: FLOOR + 100, s: 0.6, armsUp: true })}</g>`
          + PROP.cane(700, FLOOR + 70, 1, 18) + ['♪', '♫', '♪', '♫'].map((n, i) => `<g class="zzz" style="animation-delay:${i * 0.6}s"><text x="${300 + i * 180}" y="${180 + (i % 2) * 40}" font-size="56" fill="${CC.ink}">${n}</text></g>`).join('') }; } }),
    ],
    [
      P('But tell you what, Your Destructiveness.', { type: 'spoken', dir: 'Spoken', music: 'funk', bg: ['living', { picture: 450 }], art: () => COMP.chair('smug', { armL: [36, 50], armR: [150, 50] }) }),
      P("If you're really as powerful as you say...", { type: 'spoken', bg: ['plain', '#ffd8a0'], art: () => catAt({ x: 280, y: FLOOR + 160, s: 1.6, pose: 'sit', expr: 'grin' }) }),
      P('Destroy Mondays.', { type: 'spoken', bg: ['burst', '#ffd22e', '#ff9a2e'], art: () => catAt({ x: 200, y: FLOOR + 84, s: 1, pose: 'stand', expr: 'smug', armL: [20, 50], armR: [140, 54], held: (h) => PROP.calendar(h.r[0] + 70, h.r[1] + 40, 1.1, 'MONDAY', '7') }), sfx: 'stinger' }),
    ],
    [
      P("Can't?", { type: 'spoken', bg: ['living', { picture: 450 }], art: () => COMP.chair('wink'), camDur: 0.6 }),
      P('Figures.', { type: 'spoken', bg: ['plain', '#7fc8f8'], art: () => catAt({ x: 280, y: FLOOR + 150, s: 1.6, pose: 'sit', expr: 'smug', tilt: -8 }) }),
      P('Jon! More lasagna!', { type: 'spoken', bg: ['living', {}], art: () => withArt(catAt({ x: 170, y: FLOOR + 80, s: 1, pose: 'sit', expr: 'yell' }), `<g class="bob">${human({ x: 440, y: FLOOR + 96, s: 0.72, hold: PROP.lasagna(0, 0, 0.6), mood: 'shout' })}</g>` + PROP.motion(480, 200, 70, 3, 18)), say: [{ t: 'COMING!', x: 440, y: 150, tail: [440, 210], maxW: 150 }] }),
      P('', { type: 'dir', dir: 'Yawns', d: 2.2, kind: 'none', bg: ['plain', '#fff59a'], art: () => ({ art: cat({ x: 280, y: FLOOR + 110, s: 1.35, pose: 'sit', expr: 'yawn' }) + sfx('YAAAWN', 280, 90, 60, -6, '#fff') }), sfx: 'yawn' }),
    ],
    [
      P('And somebody get this guy a scratching post.', { type: 'spoken', w: 2, bg: ['living', { window: 900, picture: 300 }], art: () => ({ art: PROP.scratchPost(260, FLOOR + 82, 1.05) + PROP.armchair(800, FLOOR + 86, 0.95, '#c0463a') + cat({ x: 800, y: FLOOR + 40, s: 0.92, pose: 'sit', expr: 'smug', armL: [36, 50], armR: [100, 54] }) + PROP.armchairFront(800, FLOOR + 86, 0.95, '#c0463a') + PROP.lasagna(1000, FLOOR + 76, 0.6), head: headOf({ x: 800, y: FLOOR + 40, s: 0.92, pose: 'sit' }) }),
        sfx: 'scratch', after: (pg) => { const god = makeGod(pg.g.querySelector('.art'), { x: 380, y: FLOOR + 84, s: 0.42, pose: 'scratch', expr: 'content' }); god.aura = 0.2; god.billow = 0.3; god.wind = 0; return { update: (dt) => { god.update(dt); const k = Math.sin(god.t * 14); god.pose.L.el = -70 + k * 12; god.pose.R.el = -70 - k * 12; } }; } }),
    ],
  ],
};

// =================================================================
// THE TIMELINE
// =================================================================
const R1 = 'ROUND I · THE GOD OF DESTRUCTION', R3 = 'ROUND III · THE GOD OF DESTRUCTION', R4G = 'FINAL ROUND · THE GOD OF DESTRUCTION';
function buildScript() {
  const T = [];
  const add = (c) => { T.push(c); return c; };
  const g = (sec, t, p = {}) => add({ sc: 'arena', sec, who: 'B', type: 'verse', t, ...p });
  const gs = (sec, t, p = {}) => add({ sc: 'arena', sec, who: 'B', type: 'spoken', t, ...p });
  const gd = (sec, dir, d, p = {}) => add({ sc: 'arena', sec, who: 'B', type: 'dir', dir, d, t: '', ...p });

  add({ sc: 'title', sec: 0, type: 'dir', d: 6.5, t: '', music: 'godIntro' });

  // ---------------- ROUND 1 ----------------
  add({ sc: 'godCard', sec: 1, type: 'dir', d: 6, round: 1, title: 'ROUND ONE', sub: 'THE GOD OF DESTRUCTION', dir: 'Orchestral Introduction', music: 'godIntro' });
  const L1 = { label: R1 };
  gs(1, 'Whis... this is my opponent?', { ...L1, dir: 'Spoken, Disinterested', bg: 'throne', side: 'L', cam: 'full', pose: 'cross', expr: 'bored', aura: 0.6, vis: 'herald', tilt: 6, mood: 'calm' });
  gs(1, 'How utterly disappointing.', { ...L1, bg: 'throne', side: 'L', cam: 'full', pose: 'cross', expr: 'disdain', aura: 0.5, vis: 'herald', orbFade: 1, tilt: -6, mood: 'calm' });
  g(1, 'Thirty-nine years of slumber, I awakened for a god,', { ...L1, dir: 'Verse', music: 'god', bg: 'waste', cam: 'eyes', side: 'C', camDur: 0, pose: 'power', expr: 'closed', aura: 0.4, mood: 'storm',
    at: [[0.34, { expr: 'fierce', fx: ['flash', 'thunder'], sfx: 'stinger' }], [0.55, { cam: 'full', camDur: 1.4, aura: 2.2, fx: ['burst'] }]] });
  g(1, "Now I'm standing face-to-face with an overweight facade.", { ...L1, cam: 'full', pose: 'point', expr: 'smug', aura: 1.4, win: WIN.belly });
  g(1, 'I sought a worthy rival, something capable of might,', { ...L1, cam: 'low', pose: 'orb', hakai: 1, expr: 'fierce', aura: 2.4, fx: ['thunder'] });
  g(1, 'Not a creature inconvenienced by an ordinary flight.', { ...L1, cam: 'full', pose: 'cross', expr: 'bored', aura: 1, win: WIN.stairs });
  gs(1, 'Of stairs.', { ...L1, cam: 'mid', pose: 'cross', expr: 'bored', aura: 0.8, win: WIN.stairs, tilt: 8 });
  gd(1, 'Dismissive Chuckle', 1.7, { ...L1, cam: 'mid', pose: 'cross', expr: 'chuckle', aura: 0.8, win: WIN.stairs, tilt: -4 });
  g(1, 'With a flick of my finger, a Super Saiyan fell,', { ...L1, cam: 'full', side: 'L', pose: 'idle', expr: 'smug', aura: 1.2, vis: 'warrior', at: [[0.44, { pose: 'flick', poseDur: 0.15 }]] });
  g(1, "You get frightened by a veterinarian's personnel.", { ...L1, cam: 'mid', pose: 'idle', expr: 'smug', aura: 1, win: WIN.vet });
  g(1, "I've brought monarchs to their knees, made their kingdoms disappear,", { ...L1, cam: 'wide', side: 'C', pose: 'orb2', hakai: 1, expr: 'fierce', aura: 2.6, vis: 'kingdoms', at: [[0.45, { fx: ['vflash', 'shake'] }]] });
  g(1, 'While a bathroom scale is apparently your greatest fear.', { ...L1, cam: 'full', pose: 'idle', expr: 'chuckle', aura: 1, win: WIN.scale });
  g(1, 'I could pulverize your planet without rising from my seat,', { ...L1, cam: 'mid', side: 'L', pose: 'rest', expr: 'bored', aura: 1, vis: ['throne', 'planet'], visSide: 'R' });
  g(1, 'Yet you cannot be persuaded to pursue the mice you meet.', { ...L1, cam: 'full', pose: 'cross', expr: 'disdain', aura: 0.8, win: WIN.mouse });
  g(1, "You're a failure as a feline, an embarrassment in fur,", { ...L1, cam: 'close', side: 'C', pose: 'point', expr: 'angry', aura: 1.6, fx: ['thunder'] });
  g(1, "Even Champa has ambition when his appetite's incurred.", { ...L1, cam: 'full', side: 'L', pose: 'cross', expr: 'smug', aura: 1, vis: 'twin', visSide: 'R' });
  g(1, 'I have witnessed civilizations blossom into dust,', { ...L1, cam: 'wide', side: 'L', pose: 'meditate', expr: 'serene', aura: 1.4, vis: 'city', visSide: 'R' });
  g(1, 'When existence grows monotonous, destruction is a must.', { ...L1, cam: 'low', side: 'C', pose: 'orb', hakai: 1, expr: 'fierce', aura: 3, fx: ['thunder', 'shake'], at: [[0.6, { fx: ['orbpulse', 'vflash'] }]] });
  g(1, 'You mistake my lack of interest for an inability,', { ...L1, cam: 'close', pose: 'idle', expr: 'bored', aura: 1, tilt: 6 });
  g(1, "There's a difference between weakness and divine tranquility.", { ...L1, cam: 'full', pose: 'meditate', expr: 'serene', aura: 0.6, mood: 'calm', fx: ['ring'], sfx: 'shimmer', lean: 0 });
  g(1, 'You torment a witless puppy just to satisfy your pride,', { ...L1, cam: 'full', pose: 'idle', expr: 'disdain', aura: 1, mood: 'storm', win: WIN.kick });
  g(1, 'How impressive! Such a challenge when your victim cannot hide.', { ...L1, cam: 'mid', pose: 'clap', expr: 'smug', aura: 1, win: WIN.kick, at: [[0.15, { sfx: 'clap' }], [0.45, { sfx: 'clap' }], [0.75, { sfx: 'clap' }]] });
  g(1, 'Your teddy bear, your television, your pathetic little throne,', { ...L1, cam: 'full', pose: 'point', expr: 'smug', aura: 1.3, win: WIN.stuff });
  g(1, 'Without that human feeding you, how long would you last alone?', { ...L1, cam: 'mid', pose: 'snap', expr: 'cold', aura: 1.2, win: WIN.alone, at: [[0.38, { sfx: 'snap' }]] });
  g(1, 'I am Beerus, Lord of Destruction, every world beneath my gaze,', { ...L1, cam: 'wide', side: 'C', pose: 'orb2', hakai: 1, expr: 'fierce', aura: 3, vis: ['sigil'], fx: ['burst', 'thunder'], sfx: 'stinger', scale: 1.15, at: [[0.5, { fx: ['vflash', 'bigshake'] }]] });
  g(1, 'You declare yourself exhausted after being up for days?', { ...L1, cam: 'full', side: 'L', pose: 'cross', expr: 'smug', aura: 1, scale: GOD_S, scaleDur: 0.6, win: WIN.yawn });
  gs(1, 'Hours?', { ...L1, cam: 'mid', pose: 'cross', expr: 'curious', aura: 0.8, win: WIN.hours, tilt: 10 });
  gs(1, 'Minutes?', { ...L1, cam: 'mid', pose: 'cross', expr: 'surprised', aura: 0.8, win: WIN.minutes, tilt: -10 });
  gd(1, 'Amused Scoff', 1.6, { ...L1, cam: 'mid', pose: 'cross', expr: 'chuckle', aura: 0.8, win: WIN.minutes });
  gs(1, 'Oh, forget it.', { ...L1, cam: 'mid', side: 'C', pose: 'wave', expr: 'disdain', aura: 0.8 });
  g(1, "There's a reason I am feared throughout the universe, you see...", { ...L1, cam: 'face', side: 'C', camDur: 3.6, pose: 'idle', expr: 'cold', aura: 2, vis: 'galaxy', fx: ['thunder'] });
  gs(1, "Now, why don't you demonstrate", { ...L1, cam: 'mid', pose: 'point', expr: 'fierce', aura: 2 });
  gs(1, 'What makes you worth my energy?', { ...L1, cam: 'low', pose: 'orb', hakai: 1, expr: 'fierce', aura: 3, at: [[0.62, { pose: 'throw', hakai: 0, fx: ['vflash', 'bigshake'], sfx: ['hakai', 'boom'] }]] });

  // ---------------- ROUND 2 (comic) ----------------
  addPage(T, PAGE2, 2);

  // ---------------- ROUND 3 ----------------
  add({ sc: 'godCard', sec: 3, type: 'dir', d: 6, round: 3, title: 'ROUND THREE', sub: 'THE GOD OF DESTRUCTION', dir: 'Heavy Orchestral Percussion', music: 'godWar' });
  const L3 = { label: R3 };
  gs(3, 'A purple...', { ...L3, dir: 'Spoken, Increasingly Irritated', bg: 'waste', cam: 'close', side: 'C', pose: 'idle', expr: 'twitch', aura: 0.6, mood: 'calm', ears: -8 });
  gs(3, 'Lampshade?!', { ...L3, cam: 'full', camDur: 0.4, pose: 'power', expr: 'furious', aura: 3, mood: 'rage', fx: ['burst', 'rflash', 'bigshake', 'rocks', 'thunder'], sfx: ['boom', 'stinger'] });
  gd(3, 'Deep Breath', 2, { ...L3, cam: 'mid', pose: 'idle', expr: 'closed', aura: 1.2, mood: 'storm' });
  gs(3, 'You insolent little creature.', { ...L3, cam: 'close', pose: 'idle', expr: 'cold', aura: 1.6 });
  g(3, 'Do not speak to me of Champa, do not mention his physique,', { ...L3, dir: 'Verse', cam: 'full', side: 'L', pose: 'point', expr: 'angry', aura: 2, vis: 'twin', visSide: 'R', twinMood: 'eat', shatter: 1, mood: 'storm' });
  g(3, "I'm considerably slimmer, stronger, faster, more unique!", { ...L3, cam: 'low', side: 'C', pose: 'flex', expr: 'smug', aura: 2.2, sfx: 'shimmer', at: [[0.3, { fx: ['ring'] }], [0.65, { fx: ['ring'] }]] });
  g(3, "And concerning Buu's behavior, he was insolent and rude,", { ...L3, cam: 'full', side: 'L', pose: 'cross', expr: 'annoyed', aura: 1.4, vis: 'pudding', visSide: 'R' });
  g(3, "There are certain rules of etiquette when sharing people's food!", { ...L3, cam: 'mid', side: 'C', pose: 'wag', expr: 'angry', aura: 1.8 });
  gd(3, 'Brief Pause', 1.2, { ...L3, cam: 'mid', pose: 'idle', expr: 'neutral', aura: 1, mood: 'calm' });
  gs(3, 'Although...', { ...L3, cam: 'face', pose: 'chin', expr: 'curious', aura: 0.8, tilt: 8 });
  gs(3, 'What precisely is lasagna?', { ...L3, cam: 'mid', side: 'L', pose: 'chin', expr: 'curious', aura: 0.8, vis: 'lasagnaThought', visSide: 'R', tilt: 10 });
  gd(3, 'Clears Throat', 1.3, { ...L3, cam: 'mid', side: 'L', pose: 'chin', expr: 'closed', aura: 0.8, tilt: 0 });
  gs(3, 'Never mind!', { ...L3, cam: 'mid', side: 'C', pose: 'wave', expr: 'annoyed', aura: 1.4, mood: 'storm' });
  g(3, 'I have governed through millennia, seen empires rise and fall,', { ...L3, cam: 'wide', side: 'C', pose: 'meditate', expr: 'serene', aura: 1.4, vis: 'columns' });
  g(3, "When you've lived as long as I have, there's no thrill in much at all.", { ...L3, cam: 'mid', pose: 'cross', expr: 'bored', aura: 0.8 });
  g(3, 'Every warrior who challenged me eventually met defeat,', { ...L3, cam: 'full', side: 'L', pose: 'idle', expr: 'smug', aura: 1.6, vis: 'warriors', at: [[0.5, { pose: 'flick', poseDur: 0.12 }]] });
  g(3, 'So forgive me if I find more entertainment in a treat.', { ...L3, cam: 'mid', side: 'C', pose: 'eat', expr: 'eat', aura: 0.6, mood: 'calm', sfx: 'shimmer' });
  g(3, 'You avoid the slightest challenge, I have searched across the stars,', { ...L3, cam: 'wide', side: 'C', pose: 'meditate', expr: 'cold', aura: 1.6, vis: 'stars', mood: 'storm' });
  g(3, 'Seeking warriors deserving of the effort that is ours.', { ...L3, cam: 'full', pose: 'power', expr: 'fierce', aura: 2 });
  g(3, "I discovered something promising within a Saiyan's flame,", { ...L3, cam: 'full', side: 'L', pose: 'point', expr: 'smug', aura: 1.6, vis: 'flame', visSide: 'R' });
  g(3, 'While the greatest struggle in your life involves a picture frame.', { ...L3, cam: 'full', pose: 'cross', expr: 'chuckle', aura: 1, win: WIN.frame });
  g(3, 'I taught Vegeta to relinquish all the burdens of his past,', { ...L3, cam: 'full', side: 'L', pose: 'meditate', expr: 'serene', aura: 1.4, vis: 'chains', visSide: 'R' });
  g(3, "For creation follows ruin, nothing's ever meant to last.", { ...L3, cam: 'full', side: 'L', pose: 'meditate', expr: 'serene', aura: 1, vis: 'bloom', visSide: 'R', sfx: 'shimmer' });
  g(3, 'I erased the traitor Zamasu when his treachery was clear,', { ...L3, cam: 'full', side: 'L', pose: 'point', expr: 'cold', aura: 2.4, vis: 'traitor', visSide: 'R', at: [[0.45, { fx: ['vflash'] }]] });
  g(3, 'You cannot confront a Monday without trembling in fear.', { ...L3, cam: 'full', pose: 'cross', expr: 'smug', aura: 1, win: WIN.monday });
  g(3, "Your existence is a prison that you've decorated well,", { ...L3, cam: 'mid', pose: 'point', expr: 'cold', aura: 1.2, win: WIN.prison });
  g(3, 'Every meal reinforces your dependency upon that bell.', { ...L3, cam: 'full', pose: 'idle', expr: 'disdain', aura: 1, win: WIN.bell, sfx: 'ding' });
  g(3, 'You proclaim yourself superior, yet Nermal bruises your pride,', { ...L3, cam: 'mid', pose: 'cross', expr: 'chuckle', aura: 1, win: WIN.kitten });
  g(3, 'Let a kitten steal attention, watch your confidence subside!', { ...L3, cam: 'full', pose: 'point', expr: 'smug', aura: 1.4, win: WIN.kittenWin });
  g(3, 'Take away your precious Pooky, take your human and your hound,', { ...L3, cam: 'full', pose: 'snap', expr: 'cold', aura: 2.2, win: WIN.takeaway, at: [[0.1, { sfx: 'snap' }], [0.38, { sfx: 'snap' }], [0.66, { sfx: 'snap' }]] });
  g(3, "Would your arrogance sustain you when there's no one else around?", { ...L3, cam: 'mid', pose: 'cross', expr: 'cold', aura: 1.4, win: WIN.void });
  g(3, 'You despise responsibility, yet desperately need care,', { ...L3, cam: 'mid', side: 'C', pose: 'point', expr: 'angry', aura: 1.8 });
  g(3, "What a curious contradiction for a cat who doesn't care.", { ...L3, cam: 'close', pose: 'idle', expr: 'smug', aura: 1.4, tilt: 6 });
  gd(3, 'Music Intensifies', 2.6, { ...L3, music: 'godRage', cam: 'wide', camDur: 2.4, pose: 'power', expr: 'furious', aura: 3, mood: 'rage', fx: ['thunder', 'shake'], tilt: 0 });
  gs(3, 'My destruction serves a purpose!', { ...L3, cam: 'low', pose: 'orb2', hakai: 1, expr: 'furious', aura: 3, mood: 'rage', fx: ['burst', 'thunder'] });
  gs(3, 'Your consumption serves your gut!', { ...L3, cam: 'full', side: 'L', pose: 'point', expr: 'angry', aura: 2.6, mood: 'rage', win: WIN.gut });
  g(3, 'You mistake your own stagnation for a clever little shortcut!', { ...L3, cam: 'full', side: 'C', pose: 'power', expr: 'angry', aura: 3, mood: 'rage', fx: ['shake'] });
  g(3, 'I could silence every syllable and wipe away your grin,', { ...L3, cam: 'full', side: 'L', pose: 'orb', hakai: 1, expr: 'fierce', aura: 2.6, mood: 'rage', win: WIN.grin });
  g(3, "The only reason you're still breathing is the mood that I am in.", { ...L3, cam: 'mid', side: 'C', camDur: 3.4, pose: 'idle', expr: 'cold', aura: 2, mood: 'storm', scale: 1.06, scaleDur: 3 });
  gs(3, 'Now choose your next words carefully.', { ...L3, dir: 'Spoken, Coldly', music: 'cold', cam: 'eyes', camDur: 2.8, pose: 'idle', expr: 'cold', aura: 0.3, mood: 'cold', scale: GOD_S, scaleDur: 0.1 });
  gs(3, "I'm beginning to lose my patience.", { ...L3, cam: 'face', camDur: 0.8, pose: 'orb', hakai: 1, expr: 'cold', aura: 1.2, mood: 'cold', at: [[0.8, { fx: ['vflash'], sfx: 'hakai' }]] });

  // ---------------- FINAL ROUND (comic, with a divine interruption) ----------------
  addPage(T, PAGE4, 4, (slotDef) => {
    if (slotDef.t === 'Destroy Mondays.') return [{ sc: 'arena', sec: 4, who: 'B', type: 'dir', dir: 'Long Pause', d: 8, t: '', label: R4G, bg: 'waste', music: 'cold', side: 'L', cam: 'full', pose: 'idle', expr: 'smug', aura: 1, mood: 'storm', vis: 'mondays',
      at: [[0.07, { pose: 'orb', hakai: 1, expr: 'fierce', aura: 2.2 }], [0.18, { pose: 'throw', hakai: 0, poseDur: 0.15 }], [0.31, { pose: 'idle', expr: 'surprised' }], [0.4, { expr: 'twitch', ears: -10 }],
        [0.44, { pose: 'orb', hakai: 1, expr: 'angry', aura: 3 }], [0.5, { pose: 'throw', hakai: 0, poseDur: 0.15 }], [0.63, { pose: 'idle', expr: 'surprised' }], [0.73, { expr: 'sweat', ears: -24, aura: 0.3, cam: 'mid', mood: 'calm' }]],
      atQuick: [[0, { pose: 'throw', hakai: 0, poseDur: 0.14, expr: 'fierce', aura: 2.4 }], [0.36, { pose: 'idle', expr: 'surprised' }], [0.6, { expr: 'sweat', ears: -24, aura: 0.3 }]] }];
    return null;
  });
  add({ sc: 'end', sec: 5, type: 'dir', dir: 'Comedic Jazz Outro', d: 10, t: '', music: 'outro' });

  // timings
  let t = 0;
  for (const c of T) {
    if (!c.d) c.d = c.type === 'spoken' ? Math.max(1.3, 0.9 + syllables(c.t) * 0.27) : c.type === 'verse' ? Math.max(1.8, 0.45 + syllables(c.t) * 0.19) : 2;
    c.start = t; t += c.d;
  }
  return T;
}

function addPage(T, page, sec, hook) {
  T.push({ sc: 'comic', sec, page, slot: -1, type: 'dir', t: '', dir: page.card.dir, d: page.card.d, music: page.card.music });
  let slot = 0;
  for (const strip of page.strips) for (const def of strip) {
    def.text = def.kind === 'cap' ? def.text : def.t;
    const cue = { sc: 'comic', sec, page, slot, who: 'G', type: def.type || 'verse', t: def.t || '', dir: def.dir, d: def.d, music: def.music, camDur: def.camDur };
    T.push(cue);
    slot++;
    if (hook) { const extra = hook(def); if (extra) for (const e of extra) T.push(e); }
  }
}
