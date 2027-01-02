// Generates every image in ../assets.   Run:  node scripts/build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { C, Grid, text, textMid, textEnd, textWidth, showDuring, frames, slide, blink, rng, doc, frame } from './pixel.mjs';

/* ================= EDIT YOUR CONTENT HERE ================= */
const NAME = 'TRUNG VU';
const TAGLINE = 'UNREAL · UNITY · ALGORITHM · AI';
const STATUS = [
  ['NAME', 'VU DUC TRUNG'],
  ['CLASS', 'GAME DEVELOPER'],
  ['TRAINED AT', 'UIT, VNU-HCM'],
  ['GRINDING', 'C++ AND ALGORITHMS'],
  ['OFF-DUTY', 'BADMINTON, FOOTBALL, BILLIARDS'],
];
const DIALOGUE = ['XIN CHAO! I MAKE GAMES, GAME ENGINES,', 'AND THE OCCASIONAL TERRARIUM.'];
// name, icon, description shown when the cursor lands on the slot
const ITEMS = [
  ['UNREAL', 'unreal', 'CURRENTLY FORGING A SOULSLIKE WITH IT.'],
  ['C++', 'sword', 'SHARP. CUTS THE WIELDER TOO.'],
  ['UNITY', 'unity', 'SKYGUARDIAN, BOOST AND TANKS WERE BUILT HERE.'],
  ['C#', 'csharp', 'MOST USED LANGUAGE ACROSS MY REPOS.'],
  ['JAVA', 'java', 'NICEENGINE RUNS ON IT. CAFFEINE INCLUDED.'],
  ['ALGORITHM', 'algo', 'WEEKLY BOSS FIGHT ON CODEFORCES.'],
  ['TYPESCRIPT', 'ts', 'LIKE JAVASCRIPT, WITH ARMOR EQUIPPED.'],
  ['PYTHON', 'python', 'FRIENDLY SNAKE. ONCE CLONED FLAPPY BIRD.'],
  ['AI', 'ai', 'COMPANION NPC. STILL LEARNING THE MAP.'],
  ['NLP', 'nlp', 'TEACHES MACHINES TO READ THE QUEST TEXT.'],
];
// id (file name), status, name, description. Each row is its own image so README.md can link it to its repo.
const QUESTS = [
  ['knightfall', 'ACTIVE', 'KNIGHTFALL', 'BUILD A SOULSLIKE PROTOTYPE IN UNREAL AND C++'],
  ['niceengine', 'DONE', 'NICEENGINE', 'CO-OP: WRITE A 2D GAME ENGINE FROM SCRATCH IN JAVA'],
  ['editor', 'DONE', 'GAMEDEV EDITOR', 'CO-OP: MAP EDITOR FOR THE UIT GAME DEV COURSE'],
  ['clonebullet', 'DONE', 'CLONEBULLET', 'UNITY SHOOTER WITH BOUNCING, MULTIPLYING BULLETS'],
  ['flappybird', 'DONE', 'FLAPPY BIRD', 'CLONE IT IN UNITY IN TWO HOURS'],
];
const TILES = [
  ['knightfall', 'KNIGHTFALL', 'SOULSLIKE · UNREAL 5 · C++', C.pink],
  ['niceengine', 'NICEENGINE', '2D GAME ENGINE · JAVA · OPENGL', C.green],
  ['skyguardian', 'SKYGUARDIAN', 'RAIL SHOOTER · UNITY · C#', C.cyan],
  ['boost', 'BOOST', 'ROCKET GAME · UNITY · C#', C.yellow],
  ['tanks', 'TANKS', 'TANK BATTLES · UNITY · C#', C.green],
  ['boids', 'BOIDS', 'FLOCKING SIMULATION · UNITY', C.purple],
];
const BUTTONS = [['portfolio', 'PORTFOLIO', C.pink], ['linkedin', 'LINKEDIN', C.cyan], ['leetcode', 'LEETCODE', C.green], ['codeforces', 'CODEFORCES', C.purple], ['call', 'BOOK A 30-MIN CALL', C.yellow]];
/* ========================================================== */

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const save = (name, svg) => { writeFileSync(new URL(name + '.svg', OUT), svg); console.log(name.padEnd(18), (svg.length / 1024).toFixed(1) + ' KB'); };
const at = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
const clipped = (x, y, w, h, s) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const sprite = (rows, pal, k = 4) => new Grid().sprite(rows, 0, 0, pal).svg(k);

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const sky = (w, h, stops) => {            // ordered-dither vertical gradient
  const g = new Grid();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = (y / h) * (stops.length - 1), i = Math.floor(t);
    g.set(x, y, stops[t - i > (BAYER[y % 4][x % 4] + 0.5) / 16 ? i + 1 : i]);
  }
  return g;
};
const stars = (w, h, n, seed, k = 4) => {
  const r = rng(seed);
  return [0, 1, 2].map((s) => {
    const g = new Grid(); for (let i = 0; i < n / 3; i++) g.set(Math.floor(r() * w), Math.floor(r() * h), s ? '#CDBBFF' : '#FFFFFF');
    return `<g>${g.svg(k)}<animate attributeName="opacity" calcMode="discrete" values="1;.35;1" keyTimes="0;.7;.85" begin="${-s * 1.3}s" dur="${3 + s}s" repeatCount="indefinite"/></g>`;
  }).join('');
};

/* ================= banner ================= */
const HERO = { k: '#0B0620', h: '#6A43C2', H: '#9B78F0', c: C.cyan, s: '#FFC9A3', p: C.pink, P: '#C22C7A', n: '#3E63C9', w: '#FFFFFF' };
const BODY = [
  '...hhhHH....', '..hhhhhHH...', '..hhhhhhhh..', '.cchhsssss..', '.cchssksks..', '..hhssssss..', '...sssss....',
  '..PppppP....', '.sPpppppPs..', '.s.ppppp..s.', '...ppppp....'];
const LEGS = [
  ['...nnnnnn...', '..nnn..nnn..', '.nn......nn.', '.ww......www'],
  ['...nnnnn....', '...nnnnn....', '...nn.nn....', '..www.ww....'],
  ['...nnnnn....', '....nnnn....', '....nnn.....', '....www.....'],
  ['...nnnnn....', '...nn.nnn...', '..nn...nn...', '..ww....www.']];
const JUMP = ['...nnnnnnn..', '..nnn...nn..', '.nn.....ww..', '.ww.........'];

function banner() {
  const W = 220, H = 84, K = 4, GROUND = 72;
  const T = 8, V = 50, D = T * V;                 // one gameplay loop: 8 s, 50 px/s, 400 px of street
  let s = sky(W, H, ['#0B0620', '#160A3A', '#2A1158', '#4A1A78', '#83298C', '#D8418F', '#FF7A8A']).svg(K);
  s += stars(W, 40, 60, 7);

  const moon = new Grid().disc(184, 33, 19, '#FFE3EC').disc(180, 25, 4, '#F6B9D3').disc(191, 37, 5, '#F6B9D3').disc(178, 42, 2, '#F6B9D3').disc(194, 23, 2, '#F6B9D3');
  s += moon.svg(K);

  const skyline = (seed, base, minH, maxH, minW, maxW, body, edge, lights, density) => {
    const r = rng(seed), g = new Grid(), glow = new Grid();
    for (let x = 0; x < W;) {
      let w = minW + Math.floor(r() * (maxW - minW)); if (W - x - w < minW) w = W - x;
      const h = minH + Math.floor(r() * (maxH - minH)), top = base - h;
      g.rect(x, top, w, H - top, body).rect(x, top, w, 1, edge).rect(x, top, 1, H - top, edge);
      const roof = r();
      if (roof < 0.35) { const a = x + (w >> 1); g.rect(a, top - 5, 1, 5, body); glow.set(a, top - 6, C.pink); }
      else if (roof < 0.6 && w > 9) g.rect(x + 3, top - 3, 5, 3, body);
      if (lights) for (let j = top + 3; j < base - 2; j += 3) for (let i = x + 2; i < x + w - 2; i += 3)
        if (r() < density) (r() < 0.12 ? glow : g).rect(i, j, 1, 2, lights[Math.floor(r() * lights.length)]);
      x += w;
    }
    return [g, glow];
  };
  const scroll = (id, inner, dist, dur) => `<g>${slide('0 0', `${-dist * K} 0`, dur)}<g id="${id}">${inner}</g><use href="#${id}" x="${dist * K}"/></g>`;
  const slowBlink = `<animate attributeName="opacity" calcMode="discrete" values="1;.2;1" keyTimes="0;.6;.7" dur="2.4s" repeatCount="indefinite"/>`;

  const [f1, f2] = skyline(11, 66, 14, 34, 9, 20, '#3B1A6B', '#4E2585', ['#7B3F9E'], 0.18);
  s += scroll('far', f1.svg(K) + `<g>${f2.svg(K)}${slowBlink}</g>`, W, 88);
  const [m1, m2] = skyline(29, 72, 10, 27, 12, 26, '#1A0D3D', '#2C1860', ['#FFD447', '#FFB36B', '#35E4E8', '#FF4D9D'], 0.42);
  // neon signs on the near buildings
  const signs = new Grid();
  for (const [x, y, t, c] of [[24, 60, 'GG', C.pink], [96, 61, 'PHO', C.cyan], [170, 60, 'C++', C.yellow]]) {
    const w = textWidth(t) + 4; signs.rect(x, y - 2, w, 11, '#0B0620').text(t, x + 2, y, c);
    for (let i = 0; i < w; i++) signs.set(x + i, y - 2, c).set(x + i, y + 8, c);
    for (let j = -2; j < 9; j++) signs.set(x, y + j, c).set(x + w - 1, y + j, c);
  }
  s += scroll('mid', m1.svg(K) + `<g>${m2.svg(K)}${slowBlink}</g>` + signs.svg(K), W, 22);

  // street
  const st = new Grid().rect(0, GROUND, 260, 12, '#120930').rect(0, GROUND, 260, 1, C.cyan).rect(0, GROUND + 1, 260, 1, '#1B6F8F');
  for (let x = 0; x < 260; x += 40) st.rect(x + 4, GROUND + 9, 18, 1, '#2E1C66').rect(x + 28, GROUND + 5, 6, 1, '#2E1C66').rect(x, GROUND + 3, 1, 9, '#22124F');
  s += `<g>${slide('0 0', `${-40 * K} 0`, 40 / V)}${st.svg(K)}</g>`;

  // obstacles and coins live in world space; the hero stays at HX and the world moves
  const HX = 40, CX = HX + 6, JUMP_T = 0.92, JUMP_H = 16;
  const obstacles = [130, 250, 345];
  const crate = ['yyyyyyyyyy', 'yoooooooyy', 'yoyoooyooy', 'yooyoyoooy', 'yoooyooooy', 'yooyoyoooy', 'yoyoooyooy', 'yyyyyyyyyy'];
  const bot = ['....rr....', '.vvvvvvvv.', 'vVVVVVVVVv', 'vVwkVVwkVv', 'vVwkVVwkVv', 'vVVVVVVVVv', '.vvvvvvvv.', '.kk....kk.'];
  let world = '';
  obstacles.forEach((x, i) => {
    const o = i === 1 ? sprite(bot, { v: C.purple, V: '#C8ABFF', w: '#FFFFFF', k: '#0B0620', r: C.pink }) : sprite(crate, { y: '#FFB347', o: '#A8551F' });
    for (const c of [-D, 0, D]) world += at((x + c - 5) * K, (GROUND - 8) * K, o);
  });
  const arc = (u) => 4 * JUMP_H * u * (1 - u);     // u: 0..1 through a jump
  const coins = [];
  for (const o of obstacles) for (const dx of [-12, 0, 12]) coins.push([o + dx, GROUND - 13 - arc(0.5 + dx / V / JUMP_T)]);
  coins.push([185, GROUND - 9], [195, GROUND - 9], [205, GROUND - 9]);
  coins.sort((a, b) => a[0] - b[0]);
  const coin = frames([['.yyy.', 'yyoyy', 'yyoyy', 'yyoyy', '.yyy.'], ['..y..', '.yoy.', '.yoy.', '.yoy.', '..y..'], ['..y..', '..o..', '..o..', '..o..', '..y..'], ['..y..', '.yoy.', '.yoy.', '.yoy.', '..y..']]
    .map((f) => sprite(f, { y: C.yellow, o: '#E08A1E' })), 0.14);
  world += `<g id="coin" transform="translate(-999 0)">${coin}</g>`;
  coins.forEach(([x, y]) => {
    const t = (x - CX) / V, u = (cx, vis) => `<use href="#coin" x="${Math.round(cx + 999 / K * 0 - 2) * K + 999}" y="${Math.round(y - 2) * K}"${vis}`;
    world += u(x, '>') + showDuring([[0, t]], T) + '</use>' + u(x + D, '/>');
  });
  s += `<g>${slide('0 0', `${-D * K} 0`, T)}${world}</g>`;

  // hero
  const jumps = obstacles.map((o) => { const c = (o - CX) / V; return [c - JUMP_T / 2, c + JUMP_T / 2]; });
  const ground = []; let p = 0; for (const [a, b] of jumps) { ground.push([p, a]); p = b; } ground.push([p, T]);
  const kt = [0], kv = ['0 0'];
  for (const [a, b] of jumps) for (let i = 0; i <= 12; i++) { kt.push(+((a + (b - a) * i / 12) / T).toFixed(4)); kv.push(`0 ${-Math.round(arc(i / 12)) * K}`); }
  kt.push(1); kv.push('0 0');
  const outlined = (rows) => { const g = new Grid(), a = new Grid().sprite(rows, 0, 0, HERO); for (const key of a.m.keys()) { const [x, y] = key.split(',').map(Number); for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) g.set(x + i, y + j, '#0B0620'); } return g.sprite(rows, 0, 0, HERO).svg(K); };
  const run = frames(LEGS.map((l) => outlined([...BODY, ...l])), 0.09);
  s += at(HX * K, (GROUND - 15) * K, `<g><animateTransform attributeName="transform" type="translate" dur="${T}s" repeatCount="indefinite" keyTimes="${kt.join(';')}" values="${kv.join(';')}"/>`
    + `<g>${showDuring(ground, T)}${run}</g><g opacity="0">${showDuring(jumps, T)}${outlined([...BODY, ...JUMP])}</g></g>`);

  // title: outline, drop shadow, two-tone face
  const k = 3, tx = 14, ty = 12, title = new Grid(), face = new Grid().text(NAME, tx, ty, 1, k);
  for (const key of face.m.keys()) { const [x, y] = key.split(',').map(Number); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 3; j++) title.set(x + i, y + j, '#0B0620'); }
  for (const key of face.m.keys()) { const [x, y] = key.split(',').map(Number); title.set(x, y + 2, '#A3216B'); }
  const ramp = ['#FFFFFF', '#FFF2C2', '#FFD447', '#FFD447', '#FFA24D', '#FF7A6B', '#FF4D9D'];
  for (const key of face.m.keys()) { const [x, y] = key.split(',').map(Number); title.set(x, y, ramp[Math.floor((y - ty) / k)]); }
  s += title.svg(K);
  const shadowText = (t, x, y, c, kk = 2) => text(t, x + kk, y + kk, '#0B0620', kk) + text(t, x, y, c, kk);
  s += shadowText(TAGLINE, tx * K, 148, C.cyan, 2);
  s += `<g>${shadowText('▶ PRESS START', Math.round(440 - textWidth('▶ PRESS START', 2) / 2), 308, '#FFFFFF', 2)}${blink(1.1)}</g>`;

  // HUD, with a working coin counter
  s += shadowText('1UP', 56, 24, C.pink) + shadowText('♥♥♥', 104, 24, '#FF5E6C') + shadowText('COIN ×', 176, 24, C.yellow);
  const times = coins.map(([x]) => (x - CX) / V);
  for (let n = 0; n <= coins.length; n++)
    s += `<g${n ? ' opacity="0"' : ''}>${shadowText(String(n).padStart(2, '0'), 250, 24, '#FFFFFF')}${showDuring([[n ? times[n - 1] : 0, n < coins.length ? times[n] : T]], T)}</g>`;
  s += shadowText('STAGE 01', 880 - 56 - textWidth('STAGE 01', 2), 24, '#FFFFFF');
  // stepped transparent corners
  const mask = `<clipPath id="r"><path d="M12 0h856v4h4v4h4v4h4v312h-4v4h-4v4h-4v4h-856v-4h-4v-4h-4v-4h-4v-312h4v-4h4v-4h4z"/></clipPath>`;
  save('banner', doc(880, 336, 'Trung Vu, game developer. An endless runner through a neon city at night.', mask + `<g clip-path="url(#r)">${s}</g>`));
}

/* ================= panels ================= */
const header = (label, w, c) => new Grid().rect(0, 0, 4, 4, c).svg(4).replace(/^/, `<g transform="translate(28 26)">`) + '</g>' + text(label, 56, 27, C.text, 2) + `<path fill="${C.line}" d="M28 54h${w - 56}v4h-${w - 56}z"/>`;

function about() {
  const W = 880, H = 344;
  const face = [
    '......hhhhhhhh......', '....hhhhhhHHhhhh....', '...hhhhhhhhHHhhhh...', '..hhhhhhhhhhhhhhhh..', '..hhhhhhhhhhhhhhhh..',
    '..hhhshhhsshhhshhh..', '.cchhsssssssssshhcc.', '.cchssssssssssssscc.', '.cckkkkkksskkkkkkcc.', '.cCkwwkwksskwwkwkCc.',
    '.cCkwwkwkkkkwwkwkCc.', '.cckkkkkksskkkkkkcc.', '..csssssssssssssss..', '...ssssssSSsssssc...', '...sssssssssssscc...',
    '....sssskkkkssc.....', '.....ssssssss.......', '......ssssss........', '...ppppSSSSpppp.....', '..pppppPSSPppppp....'].map((r) => r.padEnd(20, '.').slice(0, 20));
  const pal = { ...HERO, h: '#3A2468', C: '#1B9FB0', S: '#E8A27E' };
  const lids = new Grid().rect(4, 9, 4, 1, '#FFC9A3').rect(12, 9, 4, 1, '#FFC9A3').rect(4, 10, 4, 1, '#E8A27E').rect(12, 10, 4, 1, '#E8A27E');
  let s = frame(0, 0, W, H) + header('PLAYER STATUS', W, C.pink);
  s += `<path fill="${C.slot}" d="M28 74h144v144h-144z"/>` + stars(36, 20, 12, 3).replace(/^/, '<g transform="translate(28 74)">') + '</g>';
  s += clipped(28, 74, 144, 144, at(12, 24, sprite(face, pal, 6) + `<g opacity="0">${lids.svg(6)}${showDuring([[3, 3.15], [3.3, 3.45]], 5)}</g>`));
  s += `<path fill="none" stroke="${C.line}" stroke-width="4" d="M30 76h140v140h-140z"/>`;
  STATUS.forEach(([k, v], i) => { const y = 82 + i * 28; s += text(k, 200, y, C.dim) + text(v, 360, y, i ? C.text : C.yellow); });
  // dialogue box with a looping typewriter
  s += frame(20, 232, W - 40, 92, C.pink, C.ink);
  const DUR = 14, CPS = 22; let t0 = 0.4;
  DIALOGUE.forEach((line, i) => {
    const n = line.length, w = textWidth(line, 2) + 4, y = 258 + i * 28;
    const kt = [0], vals = [0];
    for (let c = 1; c <= n; c++) { kt.push(+((t0 + c / CPS) / DUR).toFixed(4)); vals.push(Math.min(w, textWidth(line.slice(0, c), 2) + 1)); }
    s += `<clipPath id="l${i}"><rect x="0" y="-8" width="${w}" height="32"><animate attributeName="width" calcMode="discrete" dur="${DUR}s" repeatCount="indefinite" keyTimes="${kt.join(';')}" values="${vals.join(';')}"/></rect></clipPath>`;
    s += at(48, y, `<g clip-path="url(#l${i})">${text(line, 0, 0, C.text)}</g>`);
    t0 += n / CPS + 0.25;
  });
  s += `<g>${at(828, 292, sprite(['yyyyy', '.yyy.', '..y..'], { y: C.yellow }, 4))}${blink(0.9)}</g>`;
  save('about', doc(W, H, 'Player status. ' + STATUS.map((r) => r.join(': ')).join('. ') + '. ' + DIALOGUE.join(' '), s));
}

const ICON_PAL = { w: '#FFFFFF', g: '#B9A9E8', d: '#5C4A9C', n: '#160C36', c: C.cyan, b: '#4C8DFF', y: C.yellow, p: C.pink, v: '#6B3FD4', V: '#9B6BFF', r: '#FF5E6C', e: '#3178C6', j: '#F7DF1E' };
const ICONS = {
  unreal: ['cccccccccccc', 'cnnnnnnnnnnc', 'cnwwnnnnwwnc', 'cnwwnnnnwwnc', 'cnwwnnnnwwnc', 'cnwwnnnnwwnc', 'cnwwnnnnwwnc', 'cnwwwwwwwwnc', '.cnwwwwwwnc.', '..cnnnnnnc..', '...cnnnnc...', '....cccc....'],
  sword: ['..........ww', '.........wwb', '........wwb.', '.......wwb..', '......wwb...', '.y...wwb....', '.yy.wwb.....', '..yywb......', '...yy.......', '..pyyy......', '.pp.yy......', 'pp..........'],
  unity: ['.....ww.....', '...wwwwww...', '.wwwwwwwwww.', 'ggwwwwwwwwdd', 'ggggwwwwdddd', 'gggggwwddddd', 'ggggggdddddd', 'ggggggdddddd', 'ggggggdddddd', '.gggggddddd.', '...gggddd...', '.....gd.....'],
  csharp: ['...vvvvvv...', '..vVVVVVVv..', '.vVVwVVwVVv.', 'vVwwwwwwwwVv', 'vVVVwVVwVVVv', 'vVVVwVVwVVVv', 'vVwwwwwwwwVv', 'vVVVwVVwVVVv', '.vVVwVVwVVv.', '..vVVVVVVv..', '...vvvvvv...', '............'],
  java: ['...r...r....', '....r...r...', '...r...r....', '............', '.wwwwwwwww..', '.wnnnnnnnwww', '.wwwwwwwww.w', '.wwwwwwwww.w', '.wwwwwwwwwww', '..wwwwwww...', '............', 'bbbbbbbbbbb.'],
  algo: ['....yyyy....', '....yyyy....', '....yyyy....', '...g....g...', '..g......g..', '.ccc....ppp.', '.ccc....ppp.', '.ccc....ppp.', '.g.g....g.g.', 'VV.VV..VV.VV', 'VV.VV..VV.VV', '............'],
  ts: ['.eeeeeeeeee.', 'eeeeeeeeeeee', 'eeeeeeeeeeee', 'eewwweeewwwe', 'eeeweeeeweee', 'eeeweeeewwwe', 'eeeweeeeeewe', 'eeeweeeewwwe', 'eeeeeeeeeeee', 'eeeeeeeeeeee', 'eeeeeeeeeeee', '.eeeeeeeeee.'],
  python: ['............', '..bbbbbb....', '.bbbwbbbb...', '.bbbbbbbb...', '.bbbbbbbb...', 'r....bbbb...', '...bbbbbyy..', '..bbbbbyyyy.', '..bb...yyyy.', '..yyyyyyyyy.', '...yyyyyyy..', '............'],
  ai: ['.....pp.....', '.....ww.....', '.wwwwwwwwww.', '.wnnnnnnnnw.', 'pwnccnnccnwp', 'pwnccnnccnwp', '.wnnnnnnnnw.', '.wnnccccnnw.', '.wnnnnnnnnw.', '.wwwwwwwwww.', '....wwww....', '..wwwwwwww..'],
  nlp: ['.yyyyyyyyyy.', 'yyyyyyyyyyyy', 'yynnnnnnnnyy', 'yyyyyyyyyyyy', 'yynnnnnyyyyy', 'yyyyyyyyyyyy', 'yynnnnnnnyyy', 'yyyyyyyyyyyy', '.yyyyyyyyyy.', '..yyy.......', '..yy........', '..y.........'],
};
function inventory() {
  const W = 880, H = 392, SW = 156, SH = 112, GAP = 11, STEP = 2.4, DUR = ITEMS.length * STEP;
  const pos = (i) => [28 + (i % 5) * (SW + GAP), 74 + Math.floor(i / 5) * (SH + GAP)];
  let s = frame(0, 0, W, H) + header('INVENTORY', W, C.cyan);
  ITEMS.forEach(([n, icon], i) => {
    const [x, y] = pos(i);
    s += `<path fill="${C.slot}" d="M${x} ${y}h${SW}v${SH}h-${SW}z"/>` + at(x + SW / 2 - 30, y + 14, sprite(ICONS[icon], ICON_PAL, 5)) + textMid(n, x + SW / 2, y + 86, C.text);
  });
  const xs = ITEMS.map((_, i) => pos(i).join(' ')).join(';');
  const L = 20, c = (x, y, a, b) => `M${x} ${y}h${a * L}v${b * 4}h${-a * (L - 4)}v${b * (L - 4)}h${-a * 4}z`;
  s += `<g transform="translate(${pos(0).join(' ')})"><animateTransform attributeName="transform" type="translate" calcMode="discrete" dur="${DUR}s" repeatCount="indefinite" values="${xs}"/>`
    + `<path fill="${C.yellow}" d="${c(-4, -4, 1, 1)}${c(SW + 4, -4, -1, 1)}${c(-4, SH + 4, 1, -1)}${c(SW + 4, SH + 4, -1, -1)}"><animate attributeName="opacity" calcMode="discrete" values="1;.4;1" keyTimes="0;.6;.8" dur=".8s" repeatCount="indefinite"/></path></g>`;
  s += frame(20, 318, W - 40, 58, C.cyan, C.ink);
  ITEMS.forEach(([n, , d], i) => {
    s += `<g${i ? ' opacity="0"' : ''}>${text(n + ':', 44, 340, C.yellow)}${text(d, 44 + textWidth(n + ':', 2) + 14, 340, C.text)}${showDuring([[i * STEP, (i + 1) * STEP]], DUR)}</g>`;
  });
  save('inventory', doc(W, H, 'Inventory: ' + ITEMS.map((i) => i[0]).join(', '), s));
}

function quests() {
  const W = 880, H = 64;
  save('quests', doc(W, H, 'Quest log', frame(0, 0, W, H) + textMid('QUEST LOG', W / 2, 22, C.yellow, 3)));
  for (const [id, st, n, d] of QUESTS) {
    const done = st === 'DONE', c = done ? C.green : C.yellow;
    let s = frame(0, 0, W, H) + `<path fill="${C.line}" d="M28 18h28v28h-28z"/><path fill="${C.ink}" d="M32 22h20v20h-20z"/>`;
    s += done ? text('✓', 34, 25, c, 3) : `<g><path fill="${c}" d="M38 28h8v8h-8z"/>${blink(1.2)}</g>`;
    s += text(n, 76, 15, C.text) + text(d, 76, 37, C.dim) + textEnd(st, W - 32, 25, c);
    save('quest-' + id, doc(W, H, `${n}: ${d}. ${st}`, s));
  }
}

function stageHeader() {
  const W = 880, H = 64, t = 'SELECT STAGE', w = textWidth(t, 3);
  save('stages', doc(W, H, 'Select stage: my projects', frame(0, 0, W, H) + textMid(t, W / 2, 22, C.text, 3)
    + `<g>${text('▶', W / 2 - w / 2 - 44, 22, C.pink, 3)}<g transform="translate(${W / 2 + w / 2 + 44} 22) scale(-1 1)">${text('▶', 0, 0, C.pink, 3)}</g>${blink(1)}</g>`));
}

/* ================= project tiles (art is 104x42 cells) ================= */
const AW = 104, AH = 42;
const move = (vals, dur, extra = '') => `<animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${vals}"${extra}/>`;
const SCENES = {
  knightfall() {
    let s = sky(AW, AH, ['#0D0826', '#2B1050', '#6B1F5E', '#C23A5A', '#FF8A5C']).svg(4) + stars(AW, 16, 18, 5);
    const g = new Grid().disc(80, 14, 9, '#FFE0C7').disc(77, 11, 2, '#F5B79A').disc(83, 17, 2, '#F5B79A');
    const b = '#1B0B36';
    for (const [x, w, h] of [[56, 8, 22], [64, 14, 14], [78, 7, 26], [85, 12, 12], [97, 7, 19]]) { g.rect(x, 36 - h, w, h, b); for (let i = 0; i < w; i += 2) g.set(x + i, 35 - h, b); }
    g.rect(59, 18, 1, 3, '#FFB347').rect(81, 14, 1, 3, '#FFB347').rect(100, 21, 1, 3, '#FFB347');
    g.rect(0, 35, AW, 7, '#0B0620').rect(0, 35, AW, 1, '#5A2350');
    for (const x of [4, 12, 50, 66, 90]) g.rect(x, 34, 2, 1, '#0B0620');
    s += g.svg(4);
    const knight = [
      '......rr........', '.....rrr........', '....ggggg.......', '...ggggggg......', '...gdkkkkk......', '...ggggggg......', '....ggggg.....w.',
      '..PPggggggg...w.', '.PPggdggdggg..w.', '.PPggdggdgggg.w.', '.PPggggggg.gg.w.', '.PPgdddddg..yyyy', 'PPP.ggggg....y..', 'PPP.gg.gg....y..', 'PP..gg.gg.......', '...ddd.ddd......'];
    const p = { r: C.pink, g: '#C9CFEA', d: '#7E86B8', k: '#0B0620', P: '#A3216B', w: '#FFFFFF', y: C.yellow };
    s += at(18 * 4, 19 * 4, `<g>${sprite(knight, p)}<animateTransform attributeName="transform" type="translate" calcMode="discrete" values="0 0;0 4" dur="1.4s" repeatCount="indefinite"/></g>`);
    const fire = [['...y...', '..yo...', '..yyo..', '.oyyo..', '.oywyo.', '..www..'], ['....y..', '...yo..', '..oyy..', '..oyyo.', '.oywyo.', '..www..'], ['..o....', '..yy...', '.oyyo..', '..yyo..', '.oywyo.', '..www..']];
    s += at(42 * 4, 28 * 4, frames(fire.map((f) => sprite(f, { y: C.yellow, o: '#FF7A3C', w: '#FFFFFF' })), 0.16) + at(0, 24, sprite(['bb.b.bb'], { b: '#6B3A1E' })));
    [[43, 0], [46, 0.9], [45, 1.7]].forEach(([x, d]) => { s += `<g opacity="0"><path fill="#FFB347" d="M${x * 4} 108h4v4h-4z"/>${move('0 0;8 -40;-4 -84', 2.6, ` begin="${-d}s"`)}<animate attributeName="opacity" values="1;1;0" dur="2.6s" begin="${-d}s" repeatCount="indefinite"/></g>`; });
    return s;
  },
  niceengine() {
    const g = new Grid().rect(0, 0, AW, AH, '#1E1344').rect(0, 0, AW, 4, '#2C1D60').rect(1, 5, 20, 36, '#140C2E').rect(83, 5, 20, 36, '#140C2E').rect(22, 5, 60, 36, '#2B7FB8');
    g.set(2, 1, C.pink).set(4, 1, C.yellow).set(6, 1, C.green).rect(50, 1, 1, 2, C.green).rect(51, 1, 1, 2, C.green).rect(54, 1, 2, 2, C.pink);
    [[3, 12, C.cyan], [5, 9, C.dim], [5, 11, C.dim], [7, 7, C.dim], [5, 8, C.dim], [3, 10, C.dim], [5, 6, C.dim]].forEach(([x, w, c], i) => g.rect(x, 8 + i * 4, w, 1, c));
    [0, 1, 2].forEach((i) => g.rect(85, 8 + i * 7, 7, 1, C.dim).rect(85, 10 + i * 7, 16, 1, C.line));
    [C.pink, C.green, C.cyan].forEach((c, i) => g.rect(85 + i * 6, 30, 4, 3, c).rect(85 + i * 6, 35, 4, 3, C.line));
    g.rect(28, 10, 9, 2, '#FFFFFF').rect(30, 9, 5, 1, '#FFFFFF').rect(64, 13, 11, 2, '#FFFFFF').rect(67, 12, 5, 1, '#FFFFFF');
    g.rect(22, 36, 60, 5, '#8A4B2A').rect(22, 35, 60, 1, '#5BE59A');
    for (let x = 24; x < 82; x += 6) g.rect(x, 38, 2, 1, '#6B3A1E');
    for (const x of [58, 62, 66]) g.rect(x, 23, 4, 4, '#E08A1E').rect(x, 23, 4, 1, '#FFD447').set(x + 3, 26, '#A8551F');
    let s = g.svg(4);
    [0, 1, 2].forEach((i) => { s += `<path fill="${C.yellow}" d="M340 ${(9 + i * 7) * 4}h8v12h-8z"><animateTransform attributeName="transform" type="translate" values="0 0;${32 + i * 8} 0;0 0" dur="${3 + i}s" repeatCount="indefinite"/></path>`; });
    const hero = ['..ppppp..', '.ppppppp.', '..kskss..', '..sssss..', '.bbybyb..', 's.bbbbb.s', '..bb.bb..', '..kk.kk..'];
    const giz = new Grid().rect(4, -9, 1, 9, C.green).rect(3, -8, 3, 1, C.green).rect(5, 0, 10, 1, '#FF5E6C').rect(13, -1, 1, 3, '#FF5E6C');
    const box = `<path fill="none" stroke="${C.yellow}" stroke-width="2" stroke-dasharray="6 4" d="M-5 -5h46v42h-46z"/>`;
    const cur = ['w....', 'ww...', 'www..', 'wwww.', 'wwwww', 'ww...', 'w....'];
    s += `<g>${at(30 * 4, 27 * 4, sprite(hero, { p: C.pink, k: '#0B0620', s: '#FFC9A3', b: '#3E63C9', y: C.yellow }) + at(0, 8, giz.svg(4)) + box + at(56, 10, sprite(cur, { w: '#FFFFFF' }, 3)))}${move('0 0;0 0;72 0;72 0;0 0', 5, ' keyTimes="0;.15;.45;.65;1"')}</g>`;
    return s;
  },
  skyguardian() {
    let s = sky(AW, AH, ['#0B0620', '#101A52', '#1F3F8F', '#3E7CC4']).svg(4);
    const r = rng(4);
    [[14, 9], [22, 5]].forEach(([n, d], l) => { const g = new Grid(); for (let i = 0; i < n; i++) { const x = Math.floor(r() * AW), y = Math.floor(r() * AH); for (const o of [0, AW]) g.rect(x + o, y, l + 1, 1, l ? '#FFFFFF' : '#8FB4F0'); } s += `<g>${g.svg(4)}${slide('0 0', `${-AW * 4} 0`, d)}</g>`; });
    const pl = new Grid().disc(86, 40, 17, '#3FBF8F').disc(80, 34, 5, '#2C9A7C').disc(93, 38, 4, '#2C9A7C').rect(74, 30, 12, 1, '#B8F5DC').rect(84, 45, 14, 1, '#B8F5DC'); s += pl.svg(4);
    const jet = ['gg............', 'ggg...........', '.gggg..cc.....', '.ggggggccgg...', 'dggggggggggggg', '.dddddddddgg..', '...ddd........', '..ddd.........'];
    const flame = frames([sprite(['.oo', 'oyy', '.oo'], { o: '#FF7A3C', y: C.yellow }), sprite(['..o', '.oy', '..o'], { o: '#FF7A3C', y: C.yellow })], 0.1);
    const enemy = ['....rrrrr...', '..rrRRRRrr..', 'wwRRRRRRRRrr', '..rrRRRRrr..', '....rrrrr...'];
    const boom = frames([['.....', '..y..', '.ywy.', '..y..', '.....'], ['o.y.o', '.ywy.', 'ywwwy', '.ywy.', 'o.y.o'], ['o...o', '.....', '..o..', '.....', 'o...o']].map((f) => sprite(f, { y: C.yellow, w: '#FFFFFF', o: '#FF7A3C' })), 0.12);
    // three waves, 1.5 s each: shot leaves the nose, hits the enemy at x=74
    [[12, 0], [22, 1], [17, 2]].forEach(([y, i]) => {
      const t = i * 1.5, D = 4.5, w = (a, b) => showDuring([[t + a, t + b]], D);
      s += `<g opacity="0">${w(0, 0.9)}<g>${at(74 * 4, y * 4, sprite(enemy, { r: '#A3216B', R: C.pink, w: '#FFFFFF' }))}<animateTransform attributeName="transform" type="translate" dur="1.5s" begin="0s" repeatCount="indefinite" values="130 0;0 0;-20 0;-20 0" keyTimes="0;.35;.6;1"/></g></g>`;
      s += `<g opacity="0">${w(0.5, 0.9)}<g><path fill="${C.yellow}" d="M116 ${(y + 2) * 4}h20v4h-20z"/><animateTransform attributeName="transform" type="translate" dur="1.5s" repeatCount="indefinite" values="0 0;0 0;150 0;150 0" keyTimes="0;.333;.6;1"/></g></g>`;
      s += `<g opacity="0">${w(0.9, 1.26)}${at(75 * 4, y * 4, boom)}</g>`;
    });
    s += `<g>${at(14 * 4, 0, sprite(jet, { g: '#E4E9FF', d: '#8C97D0', c: C.cyan }) + at(-12, 12, flame))}${move('0 40;0 40;0 80;0 80;0 60;0 60;0 40', 4.5, ' keyTimes="0;.25;.38;.58;.7;.9;1"')}</g>`;
    return s;
  },
  boost() {
    let s = sky(AW, AH, ['#0B0620', '#1A1050', '#3B2A8C', '#7A4FC0']).svg(4) + stars(AW, 30, 26, 9);
    const g = new Grid(), a = '#241052', e = '#4B2A8F';
    g.rect(38, 0, 12, 17, a).rect(38, 16, 12, 1, e).rect(38, 0, 1, 17, e).rect(49, 0, 1, 17, e).rect(66, 24, 12, 18, a).rect(66, 24, 12, 1, e).rect(66, 24, 1, 18, e).rect(77, 24, 1, 18, e);
    g.rect(0, 38, AW, 4, a).rect(0, 38, AW, 1, e).rect(10, 37, 14, 1, C.cyan).rect(86, 37, 14, 1, C.green).rect(10, 38, 14, 1, '#1B6F8F').rect(86, 38, 14, 1, '#2C9A7C');
    g.rect(98, 28, 1, 9, '#FFFFFF').rect(93, 28, 5, 3, C.green);
    s += g.svg(4);
    const rocket = ['...r...', '..rrr..', '..www..', '.wwwww.', '.wcccw.', '.wcccw.', '.wwwww.', '.wwwww.', 'rrwwwrr', 'rr.d.rr'];
    const fl = frames([sprite(['yyy', 'oyo', '.o.'], { y: C.yellow, o: '#FF7A3C' }), sprite(['yyy', '.y.', '...'], { y: C.yellow }), sprite(['yyy', 'oyo', 'o.o'], { y: C.yellow, o: '#FF7A3C' })], 0.08);
    const times = '0;.12;.3;.45;.62;.78;.9;1';
    s += `<g><g>${sprite(rocket, { r: '#FF5E6C', w: '#FFFFFF', c: C.cyan, d: '#5C4A9C' })}<g>${at(8, 40, fl)}${showDuring([[0.6, 5]], 6)}</g><animateTransform attributeName="transform" type="rotate" dur="6s" repeatCount="indefinite" values="0 14 20;0 14 20;22 14 20;30 14 20;8 14 20;-10 14 20;0 14 20;0 14 20" keyTimes="${times}"/></g>`
      + `<animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite" values="54 108;54 108;104 84;168 76;250 34;330 50;358 108;358 108" keyTimes="${times}"/></g>`;
    return s;
  },
  tanks() {
    const g = new Grid().rect(0, 0, AW, AH, '#1D4A46'), r = rng(8);
    for (let i = 0; i < 90; i++) g.set(Math.floor(r() * AW), Math.floor(r() * AH), i % 2 ? '#266058' : '#173C3A');
    const brick = (x, y) => { g.rect(x, y, 6, 6, '#C2553F').rect(x, y + 2, 6, 1, '#7A2A2E').rect(x, y + 5, 6, 1, '#7A2A2E').set(x + 3, y, '#7A2A2E').set(x + 3, y + 1, '#7A2A2E').set(x + 1, y + 3, '#7A2A2E').set(x + 1, y + 4, '#7A2A2E'); };
    for (const y of [0, 6, 30, 36]) brick(49, y);
    for (const [x, y] of [[20, 0], [26, 0], [72, 36], [78, 36], [20, 36], [78, 0]]) brick(x, y);
    const tank = (a, b) => sprite(['kkkkkkkkkkk....', 'kdkdkdkdkdk....', 'aaaaaaaaaaa....', 'aabbbbbaaaa....', 'aabbbbbbbbbbbbb', 'aabbbbbbbbbbbbb', 'aabbbbbaaaa....', 'aaaaaaaaaaa....', 'kdkdkdkdkdk....', 'kkkkkkkkkkk....'], { k: '#0B0620', d: '#4A3B7A', a, b });
    let s = g.svg(4);
    const boom = frames([['..y..', '.ywy.', 'ywwwy', '.ywy.', '..y..'], ['o.y.o', '.yoy.', 'yo.oy', '.yoy.', 'o.y.o'], ['o...o', '.....', '.....', '.....', 'o...o']].map((f) => sprite(f, { y: C.yellow, w: '#FFFFFF', o: '#FF7A3C' }, 5)), 0.13);
    const D = 4;
    s += `<g opacity="0">${showDuring([[1.2, 1.7]], D)}<g><path fill="#FFFFFF" d="M96 76h12v8h-12z"/><animateTransform attributeName="transform" type="translate" dur="${D}s" repeatCount="indefinite" values="0 0;0 0;212 0;212 0" keyTimes="0;.3;.425;1"/></g></g>`;
    s += `<g>${at(20, 60, tank('#3FBF8F', '#8AF2C6'))}${move('0 0;12 0;4 0;12 0;0 0;0 0', D, ' keyTimes="0;.28;.32;.4;.6;1"')}</g>`;
    s += `<g><g transform="translate(396 60) scale(-1 1)">${tank('#C22C7A', '#FF8CC2')}</g>${move('0 48;0 0;0 0;0 0;0 48', D, ' keyTimes="0;.28;.42;.7;1"')}</g>`;
    s += `<g opacity="0">${showDuring([[1.7, 2.09]], D)}${at(324, 66, boom)}</g>`;
    return s;
  },
  boids() {
    let s = sky(AW, AH, ['#0B0620', '#140C3A', '#1E1458', '#2C1D78']).svg(4);
    // closed loops, so every flock stays in view
    const r = rng(21), paths = ['M208 84C260 20 370 20 370 84S260 148 208 84S46 20 46 84S156 148 208 84Z', 'M90 50C160 10 330 30 340 90S180 150 100 120S40 80 90 50Z', 'M330 40C250 20 110 30 80 80S170 146 260 130S400 60 330 40Z'];
    s += [0, 1, 2].map((f) => Array.from({ length: 13 }, (_, i) => {
      const ox = (r() - 0.5) * 76, oy = (r() - 0.5) * 52, d = 9 + f * 2.5, b = -(f * 3.4 + r() * 0.8);
      const c = [C.cyan, C.pink, C.yellow][f], P = paths[f];
      return `<g transform="translate(${ox.toFixed(0)} ${oy.toFixed(0)})"><path fill="${c}" d="M-6 -6h4v2h4v2h4v4h-4v2h-4v2h-4v-4h2v-4h-2z"><animateMotion path="${P}" dur="${d}s" begin="${b.toFixed(2)}s" rotate="auto" repeatCount="indefinite"/></path></g>`;
    }).join('')).join('');
    return s;
  },
};
function tiles() {
  for (const [id, name, tag, c] of TILES) {
    const W = 432, H = 248;
    save('stage-' + id, doc(W, H, `${name}: ${tag}`, frame(0, 0, W, H, c) + clipped(8, 8, 416, 168, SCENES[id]()) + `<path fill="${c}" d="M8 176h416v4h-416z"/>`
      + text(name, 24, 190, C.text, 3) + textEnd('▶', W - 24, 190, c, 3) + text(tag, 24, 220, C.dim, 2)));
  }
}

function buttons() {
  for (const [id, label, c] of BUTTONS) {
    const W = textWidth(label, 2) + 48, H = 44;
    save('btn-' + id, doc(W, H, label, `<path fill="#0B0620" d="M4 4h${W - 8}v4h4v${H - 12}h-4v4h-${W - 8}v-4h-4v-${H - 12}h4z"/><path fill="${c}" d="M4 0h${W - 8}v4h4v${H - 12}h-4v4h-${W - 8}v-4h-4v-${H - 12}h4z"/><path fill="#FFFFFF" opacity=".45" d="M4 4h${W - 8}v4h-${W - 8}z"/>` + textMid(label, W / 2, 15, '#0B0620', 2)));
  }
}

function footer() {
  const W = 880, H = 168;
  let s = sky(220, 42, ['#0B0620', '#160A3A', '#2A1158', '#4A1A78']).svg(4) + stars(220, 30, 40, 13);
  s += textMid('CONTINUE?', W / 2, 32, C.text, 4);
  for (let n = 9; n >= 0; n--) s += `<g${n === 9 ? '' : ' opacity="0"'}>${textMid(String(n), W / 2, 76, n < 4 ? '#FF5E6C' : C.yellow, 5)}${showDuring([[9 - n, 10 - n]], 10)}</g>`;
  s += textMid('THANKS FOR PLAYING · INSERT COIN TO COLLABORATE', W / 2, 132, C.cyan, 2);
  s += `<clipPath id="r"><path d="M12 0h856v4h4v4h4v4h4v144h-4v4h-4v4h-4v4h-856v-4h-4v-4h-4v-4h-4v-144h4v-4h4v-4h4z"/></clipPath>`;
  save('footer', doc(W, H, 'Continue? Thanks for playing.', `<g clip-path="url(#r)">${s}</g>`));
}

banner(); about(); inventory(); quests(); stageHeader(); tiles(); buttons(); footer();
