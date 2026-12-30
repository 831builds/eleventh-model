/** Chapter 3: Commons. Only the ground so far: Main Street, with nobody in it, to find out whether the size is right. */
import type { House } from '../Grid';
import type { PartDef } from './tale';

const W = 64;
const H = 44;
/* Too big to draw by hand, so it is put together from strips. , grass . pavement : road _ square - path % house
   P lamp t tree o fruit tree s bench u flowers h hedge f fence l letterbox. Places have names in `marks`. */
const HOUSES: House[] = [
  // the top row, with their backs to the sky
  { c: 3, r: 3, w: 4, h: 4, wall: '#f0d9b8', roof: '#8a5a4a' }, { c: 13, r: 3, w: 4, h: 4, wall: '#cfe0dc', roof: '#5f6f78' }, { c: 19, r: 3, w: 5, h: 4, wall: '#f3e6cf', roof: '#7d5a4c' },
  { c: 27, r: 3, w: 10, h: 4, kind: 'hall', wall: '#efe4d2', roof: '#6f8f8a', text: 'COMMONS HALL' },
  { c: 40, r: 3, w: 5, h: 4, wall: '#e8c9b8', roof: '#6a5a68' }, { c: 47, r: 3, w: 4, h: 4, wall: '#dfe6c8', roof: '#7d5a4c' }, { c: 56, r: 3, w: 4, h: 4, wall: '#f0d9b8', roof: '#5f6f78', floors: 1 },
  // the shops on the north side of Main Street
  { c: 2, r: 12, w: 6, h: 4, kind: 'shop', wall: '#dfe9ea', text: 'CLINIC' }, { c: 13, r: 12, w: 5, h: 4, kind: 'shop', wall: '#f0d0b0', text: 'BREAD' }, { c: 19, r: 12, w: 5, h: 4, kind: 'shop', wall: '#d8dcc0', text: 'SHOES', floors: 2 },
  { c: 40, r: 12, w: 6, h: 4, kind: 'shop', wall: '#d0dfe8', text: 'FRIENDS', floors: 2 }, { c: 47, r: 12, w: 4, h: 4, kind: 'shop', wall: '#ecc8c0', text: 'FLOWERS' },
  { c: 55, r: 11, w: 7, h: 13, kind: 'works', wall: '#f1f4f5', text: 'THE FRIEND WORKS' },
  // homes south of Main Street
  { c: 13, r: 25, w: 4, h: 4, front: 'N', wall: '#e0d0e4', roof: '#5f6f78' }, { c: 19, r: 25, w: 5, h: 4, front: 'N', wall: '#f3e6cf', roof: '#8a5a4a' }, { c: 39, r: 25, w: 5, h: 4, front: 'N', wall: '#cfe0dc', roof: '#7d5a4c' }, { c: 46, r: 25, w: 4, h: 4, front: 'N', wall: '#f0d9b8', roof: '#6a5a68' },
  // homes along the orchard
  { c: 36, r: 34, w: 4, h: 4, wall: '#dfe6c8', roof: '#8a5a4a' }, { c: 43, r: 34, w: 4, h: 4, wall: '#f6efdf', roof: '#5f6f78', text: '43' }, { c: 55, r: 34, w: 5, h: 4, wall: '#e8c9b8', roof: '#7d5a4c' }, { c: 55, r: 27, w: 5, h: 3, front: 'N', wall: '#cfe0dc', roof: '#8a5a4a', floors: 1 },
];
function town(): string[] {
  const g = Array.from({ length: H }, () => Array<string>(W).fill(','));
  const fill = (c: number, r: number, w: number, h: number, ch: string): void => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (g[y]?.[x] !== undefined) g[y][x] = ch; };
  const put = (ch: string, ...at: [number, number][]): void => { for (const [c, r] of at) { if (!g[r]?.[c] || g[r][c] === '%') throw new Error(`town: ${ch} at ${c},${r}`); g[r][c] = ch; } };
  // streets: Main Street from west to east, Sky Lane behind the shops, Orchard Lane in the south, and three that cross them
  fill(1, 16, 54, 7, '.');
  fill(1, 18, 54, 3, ':');
  fill(1, 8, 61, 2, '-');
  fill(1, 31, 61, 2, '-');
  fill(9, 8, 3, 34, '.');
  fill(10, 8, 1, 34, ':');
  fill(52, 8, 2, 34, '.');
  fill(30, 23, 4, 20, '.');
  fill(31, 23, 2, 20, ':');
  // the square in front of the hall
  fill(25, 7, 14, 9, '_');
  fill(25, 10, 14, 6, '_');
  fill(0, 0, W, 1, '#'); fill(0, H - 1, W, 1, '#'); fill(0, 0, 1, H, '#'); fill(W - 1, 0, 1, H, '#');
  // a pond with a path round it, in the park
  fill(1, 34, 8, 8, '-');
  fill(3, 35, 4, 5, '~');
  // front paths
  for (const h of HOUSES) fill(h.c, h.r, h.w, h.h, '%');
  for (const h of HOUSES) if (!h.kind || h.kind === 'home') { const y = h.front === 'N' ? h.r - 1 : h.r + h.h; for (let x = h.c; x < h.c + h.w; x++) if (g[y][x] === ',') g[y][x] = '-'; }
  // rows of things along the streets
  for (const c of [3, 7, 14, 20, 27, 36, 41, 47]) put('P', [c, 17]);
  for (const c of [5, 12, 17, 23, 40, 44, 50]) put('t', [c, 21]);
  for (const c of [15, 21, 42, 48]) put('s', [c, 21]);
  for (const c of [16, 22, 43, 49]) put('u', [c, 17]);
  put('T', [27, 10], [36, 10], [27, 14], [36, 14]);
  put('P', [29, 11], [34, 11]);
  put('s', [28, 12], [35, 12]);
  fill(31, 12, 3, 3, 'F');
  put('P', [9, 13], [9, 24], [9, 36], [52, 13], [52, 26], [52, 36], [30, 27], [33, 34], [30, 39], [18, 30], [42, 30], [16, 10], [44, 10], [22, 10]);
  // the back of the shops: trees and hedges
  for (const c of [2, 5, 14, 20, 23, 41, 46, 50, 58]) put('t', [c, 10]);
  for (const c of [18, 46]) for (const r of [12, 13, 14, 15]) if (g[r][c] === ',') put('h', [c, r]);
  // yards of the homes south of Main Street, with a fence and a gate in it
  for (const [a, b] of [[12, 25], [38, 51]]) { for (let c = a; c <= b; c++) if (c % 7 !== 1) put('f', [c, 30]); }
  for (const c of [12, 18, 25, 38, 45, 51]) for (const r of [25, 26, 27, 28, 29]) if (g[r][c] === ',') put('f', [c, r]);
  put('t', [14, 29], [23, 29], [40, 29], [49, 29], [27, 25], [28, 29], [36, 26], [35, 29]);
  put('l', [15, 23], [21, 23], [41, 23], [48, 23], [38, 39], [45, 39], [57, 39]);
  // the orchard, in rows, with room to walk between them
  for (let r = 34; r <= 41; r += 2) for (let c = 13; c <= 27; c += 2) put('o', [c, r]);
  put('s', [28, 35], [28, 39]);
  // homes in the south-east
  for (const c of [35, 41, 48, 51]) for (const r of [34, 35, 36, 37]) if (g[r][c] === ',') put('h', [c, r]);
  put('t', [37, 41], [42, 41], [47, 41], [50, 40], [56, 41], [60, 40], [61, 33], [61, 28]);
  // the park in the south-west, and the playground over it
  put('G', [3, 27], [4, 27], [5, 27]);
  put('s', [2, 29], [6, 29], [2, 41], [7, 41]);
  put('t', [1, 25], [7, 25], [1, 30], [8, 30], [1, 33], [8, 33], [8, 38], [2, 24]);
  put('u', [4, 24], [6, 24]);
  // where the road starts and where it will go on
  put('C', [12, 19], [13, 19]);
  put('A', [30, 41], [31, 41], [32, 41], [33, 41]);
  g[H - 1][31] = g[H - 1][32] = 'D';
  g[0][60] = 'D';
  put('w', [29, 24], [8, 23], [51, 23]);
  return g.map((r) => r.join(''));
}

export const TOWN3: PartDef = {
  id: 'c3town', end: 'home', chapter: 3, where: 'Main Street (empty)', theme: 'town', music: 'market', lively: 0,
  map: { rows: town(), solid: 'PtTsuhflFGCDwo', sections: true, houses: HOUSES, marks: { S: [31, 39], home: [45, 38], works: [54, 19], seam: [60, 1] } },
  props: {
    P: 'post', t: 'tree', T: ['tree', {}], o: 'fruit', s: 'seat', u: 'tub', h: 'hedge', f: 'picket', l: 'letterbox', F: 'fountain', G: 'swings', C: 'car', D: 'shut', w: ['way', { text: 'MAIN ST' }], A: ['arch', { text: 'COMMONS' }],
  },
  try: { lvl: 9, xp: 0, kits: 3, text: 'The empty town, to try the size and speed. No people or story yet' },
  help: () => 'Try the square, the orchard, the pond and the lane behind the shops.',
  async play(t) {
    await t.open('S', Math.PI);
    // how smooth it runs, for whoever is trying it out
    let n = 0;
    let from = performance.now();
    let on = true;
    const tick = (): void => { if (!on || !t.s.on) return; n++; const s = (performance.now() - from) / 1000; if (s >= 1) { t.goal(`Empty town: walk around. Smoothness ${Math.round(n / s)} (60 is great, under 30 is choppy)`); n = 0; from = performance.now(); } requestAnimationFrame(tick); };
    tick();
    t.goal('Empty town: walk around');
    const leave = async (): Promise<void> => { t.set('left'); };
    t.spot('home', 'Back to the menu', leave, { reach: 2.2 });
    await t.until(() => t.has('left'));
    on = false;
  },
};
