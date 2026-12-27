// Tiny pixel-art toolkit: a colour grid, a 5x7 bitmap font, and SVG helpers.
// No dependencies. Text becomes paths, so no font has to load on GitHub.

export const C = {
  ink: '#0B0620', panel: '#140C2E', slot: '#1E1344', line: '#3A2673',
  text: '#F5EEFF', dim: '#A898D6',
  pink: '#FF4D9D', cyan: '#35E4E8', yellow: '#FFD447', purple: '#9B6BFF', green: '#5BE59A',
};

/* ---------- font ---------- */
const hex = (s) => s.split(' ').map((h) => parseInt(h, 16));
const F = {
  A: '0E 11 11 1F 11 11 11', B: '1E 11 11 1E 11 11 1E', C: '0E 11 10 10 10 11 0E', D: '1C 12 11 11 11 12 1C',
  E: '1F 10 10 1E 10 10 1F', F: '1F 10 10 1E 10 10 10', G: '0E 11 10 17 11 11 0E', H: '11 11 11 1F 11 11 11',
  I: '0E 04 04 04 04 04 0E', J: '07 02 02 02 02 12 0C', K: '11 12 14 18 14 12 11', L: '10 10 10 10 10 10 1F',
  M: '11 1B 15 15 11 11 11', N: '11 11 19 15 13 11 11', O: '0E 11 11 11 11 11 0E', P: '1E 11 11 1E 10 10 10',
  Q: '0E 11 11 11 15 12 0D', R: '1E 11 11 1E 14 12 11', S: '0F 10 10 0E 01 01 1E', T: '1F 04 04 04 04 04 04',
  U: '11 11 11 11 11 11 0E', V: '11 11 11 11 11 0A 04', W: '11 11 11 15 15 15 0A', X: '11 11 0A 04 0A 11 11',
  Y: '11 11 11 0A 04 04 04', Z: '1F 01 02 04 08 10 1F',
  0: '0E 11 13 15 19 11 0E', 1: '04 0C 04 04 04 04 0E', 2: '0E 11 01 02 04 08 1F', 3: '1F 02 04 02 01 11 0E',
  4: '02 06 0A 12 1F 02 02', 5: '1F 10 1E 01 01 11 0E', 6: '06 08 10 1E 11 11 0E', 7: '1F 01 02 04 08 08 08',
  8: '0E 11 11 0E 11 11 0E', 9: '0E 11 11 0F 01 02 0C',
  '.': '00 00 00 00 00 0C 0C', ',': '00 00 00 00 0C 04 08', '!': '04 04 04 04 04 00 04', '?': '0E 11 01 02 04 00 04',
  '-': '00 00 00 0E 00 00 00', '+': '00 04 04 1F 04 04 00', '/': '00 01 02 04 08 10 00', ':': '00 0C 0C 00 0C 0C 00',
  "'": '0C 04 08 00 00 00 00', '#': '0A 0A 1F 0A 1F 0A 0A', '&': '0C 12 14 08 15 12 0D', '·': '00 00 00 0C 0C 00 00',
  '×': '00 00 11 0A 04 0A 11', '▶': '10 18 1C 1E 1C 18 10', '♥': '00 0A 1F 1F 0E 04 00', '✓': '00 01 03 16 1C 08 00',
  ' ': '00 00 00 00 00 00 00',
};
const glyph = {};
for (const [k, v] of Object.entries(F)) {
  const px = [];
  hex(v).forEach((row, y) => { for (let x = 0; x < 5; x++) if (row & (16 >> x)) px.push([x, y]); });
  glyph[k] = { px, w: 6 };
}
// Vietnamese capitals: base letter plus marks drawn above the cap line.
glyph['Ũ'] = { w: 6, px: [...glyph.U.px, [1, -3], [2, -3], [4, -3], [0, -2], [2, -2], [3, -2]] };
glyph['Đ'] = { w: 7, px: [...glyph.D.px.map(([x, y]) => [x + 1, y]), [0, 3], [2, 3], [3, 3]] };
glyph['Ứ'] = { w: 7, px: [...glyph.U.px, [5, 0], [6, -1], [3, -3], [2, -2]] };

export const textWidth = (s, k = 1) => ([...s].reduce((n, c) => n + (glyph[c]?.w ?? 6), 0) - 1) * k;

export class Grid {
  constructor() { this.m = new Map(); }
  set(x, y, c) { if (c) this.m.set(`${x},${y}`, c); else this.m.delete(`${x},${y}`); return this; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  disc(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, c);
    return this;
  }
  sprite(rows, x, y, pal) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') { if (!pal[ch]) throw Error('palette: ' + ch); this.set(x + i, y + j, pal[ch]); } }));
    return this;
  }
  text(s, x, y, c, k = 1) {
    for (const ch of s) {
      const g = glyph[ch]; if (!g) throw Error('no glyph: ' + ch);
      for (const [i, j] of g.px) this.rect(x + i * k, y + j * k, k, k, c);
      x += g.w * k;
    }
    return this;
  }
  // Merge pixels into rectangles, one <path> per colour.
  svg(k = 1, attr = '') {
    const runs = new Map(), rows = new Map();
    for (const [key, c] of this.m) { const [x, y] = key.split(',').map(Number); if (!rows.has(y)) rows.set(y, []); rows.get(y).push([x, c]); }
    const open = new Map();
    const emit = (r) => { if (!runs.has(r.c)) runs.set(r.c, ''); runs.set(r.c, runs.get(r.c) + `M${r.x * k} ${r.y * k}h${r.w * k}v${r.h * k}h${-r.w * k}z`); };
    for (const y of [...rows.keys()].sort((a, b) => a - b)) {
      const line = rows.get(y).sort((a, b) => a[0] - b[0]); const cur = [];
      for (const [x, c] of line) { const l = cur.at(-1); if (l && l.c === c && l.x + l.w === x) l.w++; else cur.push({ x, y, w: 1, h: 1, c }); }
      const seen = new Set();
      for (const r of cur) {
        const id = `${r.x}|${r.w}|${r.c}`, o = open.get(id);
        if (o && o.y + o.h === y) { o.h++; seen.add(id); } else { if (o) emit(o); open.set(id, r); seen.add(id); }
      }
      for (const [id, o] of open) if (!seen.has(id)) { emit(o); open.delete(id); }
    }
    for (const o of open.values()) emit(o);
    const body = [...runs].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
    return attr ? `<g ${attr}>${body}</g>` : body;
  }
}

/* ---------- svg helpers ---------- */
export const text = (s, x, y, c, k = 2) => // smooth edges: crisp ones drop strokes when a phone shrinks the image
  `<g transform="translate(${x} ${y})" shape-rendering="geometricPrecision">${new Grid().text(s, 0, 0, c).svg(k)}</g>`;
export const textMid = (s, cx, y, c, k = 2) => text(s, Math.round(cx - textWidth(s, k) / 2), y, c, k);
export const textEnd = (s, x, y, c, k = 2) => text(s, x - textWidth(s, k), y, c, k);

const r4 = (n) => +n.toFixed(4);
// Show the parent only during the given [start, end) windows (seconds) of a looping timeline.
export const showDuring = (windows, dur) => {
  // opacity, not visibility: a visible child would show through a hidden parent
  const pts = new Map([[0, 0]]);
  for (const [a, b] of windows) { pts.set(r4(a / dur), 1); if (b < dur) pts.set(r4(b / dur), 0); }
  const ks = [...pts.keys()].sort((a, b) => a - b);
  return `<animate attributeName="opacity" calcMode="discrete" dur="${dur}s" repeatCount="indefinite" keyTimes="${ks.join(';')}" values="${ks.map((k) => pts.get(k)).join(';')}"/>`;
};
export const frames = (list, step) => list.map((f, i) =>
  `<g${i ? ' opacity="0"' : ''}>${f}${showDuring([[i * step, (i + 1) * step]], +(list.length * step).toFixed(3))}</g>`).join('');
export const slide = (from, to, dur, extra = '') =>
  `<animateTransform attributeName="transform" type="translate" from="${from}" to="${to}" dur="${dur}s" repeatCount="indefinite"${extra}/>`;
export const blink = (dur = 1) => `<animate attributeName="opacity" calcMode="discrete" values="1;0" dur="${dur}s" repeatCount="indefinite"/>`;

export const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

export const doc = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}" shape-rendering="crispEdges"><title>${title}</title>${body}</svg>\n`;

// RPG-style window: stepped corners, double border.
export const frame = (x, y, w, h, border = C.line, fill = C.panel) => {
  const oct = (i, c) => { const a = x + i, b = y + i, W = w - 2 * i, H = h - 2 * i;
    return `<path fill="${c}" d="M${a + 8} ${b}h${W - 16}v4h4v4h4v${H - 16}h-4v4h-4v4h${-(W - 16)}v-4h-4v-4h-4v${-(H - 16)}h4v-4h4z"/>`; };
  return oct(0, C.ink) + oct(4, border) + oct(8, fill);
};
