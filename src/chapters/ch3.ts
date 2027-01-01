/** Chapter 3: Commons. Everybody found, everything free, and one voice on every kitchen wall. */
import { BoxGeometry, Group, type Material, type Mesh, MeshBasicMaterial, PointLight } from 'three';
import { ball, E, glow, halo, PAINT, PropBuilder, rbox, CERAMIC, cyl, STEEL } from '../engine';
import { TILE, type Cell, type GridDef, type House, type More } from '../Grid';
import { L3 as L } from './ch3.lines';
import { checkers, levers, sorter, voiceLock, type Belt } from './panels';
import { climbAt, faces, skyTop, TOP_Y, waiting } from '../props3';
import type { Line } from '../lines';
import type { Walker } from '../Walker';
import { daySides, supperSide } from './sides3';
import type { PartDef, Tale } from './tale';

/** Real daylight, on the road outside. */
const DAY: PartDef['light'] = { hemi: ['#dbe8f4', 1.25], key: ['#fff1d8', 2.7], fog: ['#c3d4df', 0.006], lamp: 0, sun: [-8, 11, 9] };

/* ------------------------------------------------------------------ 1: the orchard road ---- */
const RW = 31;
const RH = 122;
/** A mile of gravel between rows of persimmons. Rows run north, with a way through to the next alley now and then. */
function road(): string[] {
  const g = Array.from({ length: RH }, () => Array<string>(RW).fill(','));
  const fill = (c: number, r: number, w: number, h: number, ch: string): void => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) g[y][x] = ch; };
  fill(14, 5, 3, RH - 6, '-');
  // the edges, and everything north of the wall but the hole in it
  fill(0, 0, RW, 5, '#'); fill(14, 1, 3, 4, '-'); fill(0, RH - 1, RW, 1, '#'); fill(0, 0, 1, RH, '#'); fill(RW - 1, 0, 1, RH, '#');
  const across = [14, 15, 31, 32, 47, 48, 64, 65, 80, 81, 97, 98];
  for (let r = 9; r < RH - 7; r += 2) for (const c of [2, 5, 8, 11, 19, 22, 25, 28]) if (!(c === 19 && r > RH - 16) && !across.includes(r) && !across.includes(r + 1)) g[r][c] = 'o';
  for (const r of across) fill(1, r, 13, 1, r % 2 ? '-' : ','), fill(17, r, 13, 1, r % 2 ? '-' : ',');
  // the van, across the road where the road stops taking it
  g[RH - 5][13] = 'V'; for (const [r, c] of [[RH - 5, 14], [RH - 4, 13], [RH - 4, 14]]) g[r][c] = 'v';
  return g.map((r) => r.join(''));
}
const roadMore: More[] = [
  ['bigwall', 15, 5, { flat: true, gap: 3 }], ['line', 15, RH - 10, { flat: true, wide: 3 }], ['greetbox', 18, 7],
  ['signpost', 18, RH - 13, { text: 'COMMONS', sub: 'POPULATION 1,906. ALL FOUND?', w: 2.8, h: 1, color: '#5a3f2a' }],
  ['picker', 9, 73],
  // where people worked, before
  ...([[12, 108], [18, 104], [12, 92], [18, 86], [12, 77], [18, 70], [12, 58], [18, 53], [12, 40], [18, 27], [12, 20]] as const).map(([c, r], i): More => ['bin', c, r, { few: i % 3 === 1 }]),
  ...([[10, 106], [20, 94], [10, 86], [21, 75], [6, 70], [20, 60], [10, 52], [21, 41], [10, 28], [20, 19]] as const).map(([c, r]): More => ['ladder', c, r]),
  ...Array.from({ length: 46 }, (_, i): More => ['windfall', [3, 6, 9, 12, 18, 21, 24, 27][(i * 5) % 8], 10 + ((i * 23) % 100), { flat: true }]),
  ...Array.from({ length: 70 }, (_, i): More => ['tuft', [1, 3, 4, 7, 10, 12, 13, 17, 18, 20, 23, 26, 29][(i * 7) % 13], 7 + ((i * 17) % 106), { flat: true }]),
  ['bike', 19, 98, { turn: 0.5 }], ['crates', 12, 65], ['crates', 18, 15], ['toolbox', 11, 73, { flat: true }], ['pallet', 18, 48, { load: 'boxes' }], ['jerrycans', 12, 32],
];
const ORCHARD: PartDef = {
  id: 'c3road', end: 'X', chapter: 3, where: 'The Orchard Road', theme: 'town', music: 'orchard', light: DAY,
  map: { rows: road(), solid: 'oVv', gates: 'Q', sections: true, more: roadMore, marks: { S: [15, RH - 8], X: [15, 3], sign: [18, RH - 13], picker: [9, 73], glad: [15, 37], desk: [18, 7], gate: [15, 9] } },
  props: { o: 'fruit', V: 'van' },
  try: { lvl: 16, xp: 0, kits: 3, text: 'A mile of fruit trees, and two machines that are so glad' },
  help: (t) => (t.has('glad') ? 'The gate is at the north end of the road.' : 'Keep going up the road, north. There are things to look at between the trees.'),
  async play(t) {
    // the gate: two white leaves that slide apart
    const leaf = [-1, 1].map((s) => {
      const b = new PropBuilder().add(rbox(3, 5.6, 0.3, 0.08), '#f6f3ea', CERAMIC, { y: 2.8 }).add(rbox(2.5, 0.14, 0.34, 0.03), '#e0b45a', PAINT, { y: 1.4 }).add(rbox(2.5, 0.14, 0.34, 0.03), '#e0b45a', PAINT, { y: 4.2 });
      for (let i = 0; i < 5; i++) b.add(rbox(0.12, 5.2, 0.34, 0.03), '#ffffff', CERAMIC, { x: -1.1 + i * 0.55, y: 2.8 });
      return { m: b.build('#ffe0b0', 0.15), s };
    });
    // the picker's arm: takes one, looks at it, and hangs it back up
    const arm = new PropBuilder().add(cyl(0.06, 0.06, 1.5, 10), '#d9701f', PAINT, { x: 0.75, rz: Math.PI / 2 }).add(cyl(0.07, 0.07, 0.4, 10), '#2a2d33', STEEL, { x: 1.5, y: -0.1 }).add(ball(0.13, 10), '#ff8f33', [0.45, 0, 0.05, 0], { x: 1.5, y: -0.36 }).build('#ffe0b0', 0.15);
    let open = 0;
    let want = 0;
    t.every((q, dt) => {
      open += (want - open) * Math.min(1, dt * 1.6);
      for (const l of leaf) l.m.position.x = 15 * TILE + l.s * (1.5 + open * 2.95);
      const k = (q % 6) / 6;
      arm.rotation.y = k < 0.3 ? 2.6 : k < 0.6 ? 2.6 - ((k - 0.3) / 0.3) * 1.7 : k < 0.75 ? 0.9 : 0.9 + ((k - 0.75) / 0.25) * 1.7;
      arm.rotation.z = 0.12 + Math.sin(q * 2) * 0.05;
    });
    await t.open('S', Math.PI);
    const { group } = t.s.area!;
    for (const l of leaf) { l.m.position.set(15 * TILE + l.s * 1.5, 0, 5 * TILE - 0.2); l.m.castShadow = true; group.add(l.m); }
    arm.position.set(9 * TILE, 2.5, 73 * TILE);
    group.add(arm);
    await t.first(L['off-the-truck']);
    t.goal('Walk up the road to the town', 'X');
    const below = (r: number) => (c: Cell): boolean => c.r <= r;
    t.stroll('persimmons', L.persimmons, below(RH - 17));
    t.stroll('knees', L.knees, below(82));
    t.stroll('clutch', L['the-clutch'], below(58));
    t.look('sign', 'Read', L['the-sign'], { top: 2.6 });
    t.look('picker', 'Look', L['the-picker'], { reach: 3.4, top: 2.8 });
    t.prowl('glad', ['glad'], ['greeter', 'hugger'], {
      name: 'So Glad', who: 'INES', text: "Don't listen to the first one. Every kind word makes the other one stronger. Take the talker down first.", music: 'sunshine', place: 'orchard', before: L['so-glad'], meet: 'glad', level: 16,
    }, async () => { await t.say(L['so-glad.after-the-fight']); t.goal('Go to the gate', 'X'); }, 0, (c) => c.r <= 39 && c.r >= 35);
    if (t.has('glad')) t.goal('Go to the gate', 'X');
    const gate = async (): Promise<void> => {
      want = 1;
      await t.say(L['the-gate'], { at: 'desk' });
      t.set('gated');
      t.goal('Go in', 'X');
    };
    if (t.has('gated')) { want = 1; t.goal('Go in', 'X'); } else t.zone('gatezone', (c) => c.r <= 10, async () => { await t.finish(); await gate(); });
    const enter = async (): Promise<void> => { if (!t.has('gated')) return; await t.finish(); t.set('inside'); };
    t.zone('hole', (c) => c.r <= 4, enter);
    t.spot('X', 'Go in', enter, { reach: 3 });
    await t.until(() => t.has('inside'));
  },
};

/* ------------------------------------------------------------------ the town ---- */
const W = 64;
const H = 44;
/* Too big to draw by hand, so it is put together from strips. , grass . pavement : road _ square - path % house
   P lamp t tree o fruit tree s bench u flowers h hedge f fence l letterbox. Places have names in `marks`. */
export const HOUSES: House[] = [
  // the top row, with their backs to the sky
  { c: 3, r: 3, w: 4, h: 4, wall: '#f0d9b8', roof: '#8a5a4a' }, { c: 13, r: 3, w: 4, h: 4, wall: '#cfe0dc', roof: '#5f6f78' }, { c: 19, r: 3, w: 5, h: 4, wall: '#f3e6cf', roof: '#7d5a4c' },
  { c: 27, r: 3, w: 10, h: 4, kind: 'hall', wall: '#efe4d2', roof: '#6f8f8a', text: 'COMMONS HALL' },
  { c: 40, r: 3, w: 5, h: 4, wall: '#e8c9b8', roof: '#6a5a68' }, { c: 47, r: 3, w: 4, h: 4, wall: '#dfe6c8', roof: '#7d5a4c' }, { c: 56, r: 3, w: 4, h: 4, wall: '#f0d9b8', roof: '#5f6f78', floors: 1 },
  // the shops on the north side of Main Street
  { c: 2, r: 12, w: 6, h: 4, kind: 'shop', wall: '#dfe9ea', text: 'CLINIC' }, { c: 13, r: 12, w: 5, h: 4, kind: 'shop', wall: '#f0d0b0', text: 'BREAD' }, { c: 19, r: 12, w: 5, h: 4, kind: 'shop', wall: '#d8dcc0', text: 'SHOES', floors: 2 },
  { c: 40, r: 12, w: 6, h: 4, kind: 'shop', wall: '#d0dfe8', text: 'HATS', floors: 2 }, { c: 47, r: 12, w: 4, h: 4, kind: 'shop', wall: '#ecc8c0', text: 'FLOWERS' },
  { c: 55, r: 11, w: 7, h: 13, kind: 'works', wall: '#f1f4f5', text: 'THE FRIEND WORKS' },
  // homes south of Main Street
  { c: 13, r: 25, w: 4, h: 4, front: 'N', wall: '#e0d0e4', roof: '#5f6f78' }, { c: 19, r: 25, w: 5, h: 4, front: 'N', wall: '#f3e6cf', roof: '#8a5a4a' }, { c: 39, r: 25, w: 5, h: 4, front: 'N', wall: '#cfe0dc', roof: '#7d5a4c' }, { c: 46, r: 25, w: 4, h: 4, front: 'N', wall: '#f0d9b8', roof: '#6a5a68' },
  // homes along the orchard
  { c: 36, r: 34, w: 4, h: 4, wall: '#dfe6c8', roof: '#8a5a4a' }, { c: 43, r: 34, w: 4, h: 4, wall: '#f6efdf', roof: '#5f6f78', text: '43', door: '#ffc83a' }, { c: 55, r: 34, w: 5, h: 4, wall: '#e8c9b8', roof: '#7d5a4c' }, { c: 55, r: 27, w: 5, h: 3, front: 'N', wall: '#cfe0dc', roof: '#8a5a4a', floors: 1 },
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


export const TOWN_ROWS = town();
/** Where everybody stands in the morning. */
export const MORNING: Record<string, [number, number]> = {
  S: [31, 39], home: [44, 39], works: [54, 19], pam: [40, 38],
  bettina: [15, 16], lindqvist: [21, 16], carmen: [48, 16], abel: [5, 16], junie: [32, 15], delphine: [42, 21], raj: [44, 22], gus: [20, 24], gus2: [22, 24], warren: [44, 24], yusuf: [47, 24], tilly: [49, 35], neil: [58, 38],
  six1: [35, 23], six2: [26, 24], six3: [37, 28], dog1: [11, 16], dog2: [12, 17], hen1: [20, 31], hen2: [22, 32], day1: [48, 9], day2: [50, 9],
  sunny: [57, 38], cards: [21, 24], towel: [17, 31], phone: [34, 13], crewM: [34, 14], crewT: [35, 15], modbot: [50, 19],
};
export const morningMore: More[] = [
  ['loaves', 14, 16], ['cobbler', 20, 16], ['blooms', 47, 16], ['blooms', 49, 16, {}], ['checkers', 31, 15], ['bluephone', 34, 13], ['grill', 46, 24],
  ...([[26, 16], [27, 16], [28, 16], [38, 22], [39, 22]] as const).map(([c, r], i): More => ['bike', c, r, { turn: 0.25, color: ['#d8574a', '#8fb4ac', '#f0c86a', '#6d8f96', '#e8a88a'][i] }]),
  ...([[2, 11], [22, 11], [47, 11], [6, 33], [26, 33], [38, 33], [47, 33], [12, 33], [60, 26], [35, 40], [3, 2], [24, 2], [41, 2], [54, 2]] as const).map(([c, r]): More => ['tuft', c, r, { flat: true }]),
  ['tub', 24, 16], ['tub', 40, 16], ['pots', 43, 38, { flat: true }], ['pots', 58, 26], ['pots', 6, 7], ['blooms', 30, 7], ['blooms', 33, 7],
];
export const townMap = (marks: Record<string, [number, number]>, more: More[]): GridDef => ({ rows: TOWN_ROWS, solid: 'PtTsuhflFGCDwo', sections: true, houses: HOUSES, marks, more });
export const townProps: PartDef['props'] = {
  P: 'post', t: 'tree', T: ['tree', {}], o: 'fruit', s: 'seat', u: 'tub', h: 'hedge', f: 'picket', l: 'letterbox', F: 'fountain', G: 'swings', C: 'car', D: 'shut', w: ['way', { text: 'MAIN ST' }], A: ['arch', { text: 'COMMONS' }],
};
const morningPeople: PartDef['people'] = {
  bettina: ['BETTINA', { face: 0.2 }], lindqvist: ['LINDQVIST', { face: -0.2 }], carmen: ['CARMEN', { face: 0 }], abel: ['ABEL', { face: 0.2 }], junie: ['JUNIE', { sit: 0.34, face: -0.4, z: -0.55 }], delphine: ['DELPHINE', { sit: 0.3, face: 0, z: 0.1 }],
  gus: ['GUS', { face: 1.1 }], gus2: ['GUS2', { face: -1.1 }], warren: ['WARREN', { face: 1.9 }], yusuf: ['YUSUF', { face: -1.2 }], tilly: ['TILLY', { face: 0.4 }], neil: ['NEIL', { face: 0 }],
  six1: ['NB0', { face: 0.6 }], six2: ['NB1', { face: 2.6 }], six3: ['NB2', { face: -1.4 }], dog1: ['NB3', { face: 1 }], dog2: ['NB4', { face: -2.2 }], hen1: ['NB5', { face: 1.2 }], hen2: ['NB0', { face: -1.9 }], day1: ['NB2', { face: 1.5 }], day2: ['NB1', { face: -1.5 }],
};
/** Everybody on Main Street in the morning. The same before you have seen the house and after. */
function morning(t: Tale): void {
  const talk = (at: string, lines: keyof typeof L, then?: () => void): void => t.look(at, 'Talk', L[lines], { then: () => { t.set('met:' + at); then?.(); }, top: at === 'junie' || at === 'delphine' ? 1.6 : undefined });
  talk('bettina', 'bettina-the-bread-shop');
  talk('lindqvist', 'mr-lindqvist-shoes');
  talk('carmen', 'carmen-flowers');
  talk('abel', 'abel-the-clinic');
  talk('gus', 'gus-and-gus-two-men-on-one-porch-in');
  talk('warren', 'warren-measuring-his-own-fence');
  talk('yusuf', 'yusuf-at-a-grill-next-door');
  talk('neil', 'neil-behind-a-screen-door');
  // Raj only stops because he heard what Mags told Delphine
  const raj = (): void => { if (t.people.has('RAJ')) return; t.person('raj', 'RAJ', { face: -0.6 }); talk('raj', 'raj-running-past-then-back'); };
  talk('delphine', 'delphine-on-a-bench-knitting', raj);
  if (t.has('met:delphine')) raj();
  t.spot('junie', 'Talk', async () => {
    if (t.has('junie=0') || t.has('junie=1')) return void (await t.say(L[t.has('junie=0') ? 'junie-ten-on-the-edge-of-the-fountain.if-you-beat-her' : 'junie-ten-on-the-edge-of-the-fountain.if-you-let-her-win'].slice(-1), { at: 'junie' }));
    await t.say(L['junie-ten-on-the-edge-of-the-fountain'], { at: 'junie' });
    const n = await t.choose('junie', 'Junie sets up the board. She is watching your face.', ['Play to win', 'Let her win']);
    if (!n) while (!(await t.panel('checkers', (done) => checkers(done), { quit: false })));
    await t.say(L[n ? 'junie-ten-on-the-edge-of-the-fountain.if-you-let-her-win' : 'junie-ten-on-the-edge-of-the-fountain.if-you-beat-her'], { at: 'junie' });
  }, { top: 1.6 });
  t.spot('tilly', 'Talk', async () => {
    if (t.has('tilly=0') || t.has('tilly=1')) return void (await t.say(L['tilly-behind-a-hedge.if-mags-tells-her-about'], { at: 'tilly' }));
    await t.say(L['tilly-behind-a-hedge'], { at: 'tilly' });
    await t.choose('tilly', 'Something that happened, that you never told a phone.', ['Mags: the hot tubs on Bayview', 'Teo: four hundred job letters']);
    await t.say(L['tilly-behind-a-hedge.if-mags-tells-her-about'], { at: 'tilly' });
  });
  daySides(t);
  t.overhear('six', 'six1', L['the-six'].slice(1));
  t.overhear('dog', 'dog1', L['the-dog-question']);
  t.overhear('hendersons', 'hen1', L['the-hendersons']);
  t.overhear('moving', 'day1', L['moving-day']);
}

/* ------------------------------------------------------------------ 2a: ten in the morning ---- */
const ARRIVE: PartDef = {
  id: 'c3town', end: 'home', chapter: 3, where: 'Main Street', theme: 'town', music: 'commons',
  map: townMap(MORNING, morningMore), props: townProps, people: morningPeople,
  try: { lvl: 16, xp: 40, kits: 3, text: 'The nicest town in California, and its mayor' },
  help: (t) => (t.has('pam') ? 'Number 43 has the yellow door. It is east of the arch, by the orchard lane.' : 'Number 43 is east of the arch you came in by. Or look around first, nobody minds.'),
  async play(t) {
    await t.open('S', Math.PI);
    await t.first(L['ten-in-the-morning']);
    morning(t);
    t.goal('Find number 43, the yellow door', 'home');
    const pam = async (): Promise<void> => {
      if (t.has('pam')) return;
      await t.finish();
      t.person('pam', 'PAM', { face: 0 });
      await t.say(L['the-mayor'], { at: 'pam' });
      t.set('pam');
      await t.off('PAM');
    };
    if (!t.has('pam')) t.zone('pamzone', (c) => c.c >= 37 && c.r >= 38 && c.c <= 48, pam);
    t.spot('home', 'Go in', async () => { await pam(); t.set('home43'); }, { reach: 2.4 });
    await t.until(() => t.has('home43'));
  },
};

/* ------------------------------------------------------------------ 2b: number 43 ---- */
/* k kitchen with a shelf, z sink, R stove, p the phone, T table, B bench with the vise, b beds, o boots, X out */
export const HOME = [
  '####################',
  '#kzRkp.#....#..B...#',
  '#......#.b..#......#',
  '#......#....#......#',
  '#..T............b..#',
  '#......#....#......#',
  '#......#....#......#',
  '#......######......#',
  '#o....S#    ########',
  '####X###            ',
];
const NUMBER43: PartDef = {
  id: 'c3house', end: 'X', chapter: 3, where: 'Number 43', theme: 'market', music: 'commons',
  map: { rows: HOME, solid: 'kzRTBbop' },
  props: { k: ['kitchen', { shelf: true }], z: ['kitchen', { sink: true }], R: 'stove', p: 'wallphone', T: 'fortwo', B: 'vise', b: 'goodbed', o: 'boots', X: ['exit', { text: 'PORCH' }] },
  try: { lvl: 16, xp: 40, kits: 3, text: 'A house for two people who never asked for one' },
  help: (t) => (t.has('hung') ? 'The way out is the yellow ring by the boots.' : 'The phone is ringing. It is on the kitchen wall.'),
  async play(t) {
    await t.open('S', Math.PI);
    await t.first(L['number-43']);
    if (!t.has('hung')) {
      t.goal('The phone is ringing', 'p');
      const ring = (): void => { if (!t.has('hung') && t.s.on && t.s.tale === t && !t.s.busy) { E.app.snd.ui('status'); } };
      let last = 0;
      t.every((q) => { if (q - last > 2.4) { last = q; ring(); } });
    } else t.goal('Go out on the porch', 'X');
    t.spot('p', 'Answer', async () => {
      await t.say(L['the-phone-on-the-kitchen-wall'], { at: 'p' });
      t.set('hung');
      t.goal('Go out on the porch', 'X');
    }, { when: () => !t.has('hung'), top: 2.1 });
    t.spot('X', 'Go out', async () => {
      if (!t.has('hung')) { await t.say(L['the-phone-on-the-kitchen-wall'], { at: 'p' }); t.set('hung'); t.goal('Go out on the porch', 'X'); return; }
      t.set('out43');
    });
    await t.until(() => t.has('out43'));
  },
};

/* ------------------------------------------------------------------ 2c: borrowed names ---- */
const BORROWED: PartDef = {
  id: 'c3day', end: 'works', chapter: 3, where: 'Main Street', theme: 'town', music: 'commons',
  map: townMap({ ...MORNING, S: [44, 39] }, morningMore), props: townProps, people: morningPeople,
  try: { lvl: 16, xp: 60, kits: 3, text: 'Meet everybody, a voice on a blue phone, and a word that has been reported' },
  help: (t) => (t.has('crew') ? 'The Friend Works is the long white building at the east end of Main Street.' : 'Main Street is north of the house. The square with the fountain is in the middle of it.'),
  async play(t) {
    await t.open('S', 0);
    await t.first(L['whos-talking']);
    morning(t);
    t.stroll('bikes', L.bikes, (c) => c.r <= 32);
    t.stroll('free', L['what-free-smells-like'], (c) => c.r <= 22 && c.c < 46);
    const aim = (): void => { if (!t.has('crew')) t.goal('Go through the square to the Friend Works', 'crewM'); else t.goal('Go to the Friend Works, at the east end', 'works'); };
    aim();
    const crew = async (): Promise<void> => {
      if (t.has('crew')) return;
      await t.finish();
      await t.apart('crewM', 'crewT', 'phone');
      t.s.about = { id: 'phone', ...t.grid.at('phone'), reach: 2, label: '', run: () => {} };
      const teo = t.s.whose('TEO')!;
      const hats = t.grid.at('carmen');
      teo.face(hats.x, hats.z);
      await t.s.talk(L['crew-two']);
      t.set('crew');
      aim();
    };
    if (!t.has('crew')) t.zone('crewzone', (c) => c.r <= 22 && c.r >= 10 && c.c >= 27 && c.c <= 38, crew);
    t.spot('crewM', 'Pick up', crew, { when: () => !t.has('crew') });
    t.prowl('modbot', ['modbot'], ['modbot'], {
      name: 'Not in the Guidelines', who: 'INES', text: 'It will report one of your robots, and that one can only do plain attacks until the Mod Bot is down. Break its shield with a skill first.', music: 'sunshine', place: 'mainst', before: L['not-in-the-guidelines'], meet: 'modbot', level: 16,
    }, async () => aim(), 0, (c) => c.c >= 48 && c.r >= 16 && c.r <= 22);
    t.spot('works', 'Go to the door', async () => { await crew(); if (!t.has('modbot')) return; await t.finish(); t.set('atworks'); }, { reach: 3, when: () => t.has('crew') });
    await t.until(() => t.has('atworks'));
  },
};

/* ------------------------------------------------------------------ 3: the Friend Works ---- */
/* First floor. b bodies, k belts, 1 2 3 the sorters, e the camera, E and D doors, X the stairs, S where you come in */
const FACES = [
  '##############################',
  '#bbbbbbbbbbbbbbbbbb..#.......#',
  '#....................#.......#',
  '#...................r#.......#',
  '#..kkkkkkkkkkkkkkk...#.......#',
  '#....................D.....X.#',
  '#....................#.......#',
  '#...................q#.......#',
  '#..kkkkkkkkkkkkkkk...#.......#',
  '#....................#########',
  '#....................#        ',
  '#...................p#        ',
  '#..kkkkkkkkkkkkkkk...#        ',
  '#....................#        ',
  '#....................#        ',
  '##########E##########         ',
  '#...................#         ',
  '#...................#         ',
  '#.........S.........#         ',
  '#####################         ',
].map((r) => r.padEnd(30));
const BELTS: Record<string, Belt> = {
  p: {
    faces: ['Likes boats. Interrupts.', "Doesn't mind silence.", 'Never sleeps.', 'Likes boats. Listens.'],
    orders: [['Harold, 71', 'Sails on Sundays. Hates being talked over.', 3], ['Dot, 58', 'Talks in her sleep. Wants somebody to answer.', 2], ['Sam, 34', 'Wants to be left alone, with somebody there.', 1]],
  },
  q: {
    faces: ['Plays cards. Wins.', 'Knows horses. Says no.', 'Likes food. Flatters.', "Hasn't heard it before.", 'Plays cards. Badly.', 'Likes food. Honest.'],
    orders: [['Irene, 80', 'Tells the same story every night.', 3], ['Paul, 45', "Cooks for two. Can't stand compliments.", 5], ['The twins, 9', 'Want somebody who loses.', 4], ['Mo, 62', 'Bets. Must not be encouraged.', 1]],
  },
  r: {
    faces: ['Loud. Keeps secrets.', 'Loves mornings. Pushes.', 'Disagrees on Tuesdays.', 'Loves mornings. Lets you sleep.', "Loud. Can't keep a thing to itself.", 'Agrees on Tuesdays.'],
    orders: [['Leon, 29', 'Wants to run at five. Has never got up at five.', 1], ['Bea, 77', 'Deaf in one ear. Lives for gossip.', 4], ['Ray, 51', "Wants to hear that he's wrong. Once a week is plenty.", 2]],
  },
};
const FIRST: PartDef = {
  id: 'c3faces', end: 'X', chapter: 3, where: 'The Friend Works', theme: 'hall', music: 'assembly',
  map: { rows: FACES, solid: 'bkpqr', gates: 'ED', marks: { w1: [2, 10], w2: [18, 10], w3: [18, 6], w4: [2, 6], cam: [12, 16], in: [10, 13] } },
  props: { b: 'bodies', k: 'belt', p: ['sorter', { text: '1' }], q: ['sorter', { text: '2' }], r: ['sorter', { text: '3' }], X: ['exit', { text: 'STAIRS' }] },
  try: { lvl: 17, xp: 0, kits: 3, text: 'Three belts of faces, and a wall of people without one' },
  help: (t) => (['p', 'q', 'r'].every((b) => t.has(`belt:${b}`)) ? 'The door to the stairs is on the right, halfway up.' : 'Each belt has a sorter at its right end. Read both tickets: what the person wants, and what the face is like.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.door('E');
    t.door('D');
    // the belts never stop
    const rows = [4, 8, 12].map((r, i) => { const m = faces(26); m.rotation.x = -0.5; m.position.set(7.4, 1.16, r * TILE); t.s.area!.group.add(m); return { m, v: i % 2 ? -0.34 : 0.42 }; });
    t.every((q) => { for (const b of rows) b.m.position.x = 7.4 + (((q * b.v) % 1) + 1) % 1; });
    if (!t.has('todd')) { await t.say(L['todd-from-facilities'], { at: 'cam' }); t.set('todd'); }
    t.unlock('E');
    const left = (): string[] => ['p', 'q', 'r'].filter((b) => !t.has(`belt:${b}`));
    const aim = (): void => { const l = left(); if (!l.length) { t.unlock('D'); t.goal('Take the stairs', 'X'); } else t.goal(t.has('faces') ? `Match the faces to the bodies (${3 - l.length} of 3)` : 'Go in', t.has('faces') ? l[0] : 'in'); };
    aim();
    const look = async (): Promise<void> => { if (t.has('faces')) return; await t.say(L['first-floor-faces']); t.set('faces'); aim(); };
    if (!t.has('faces')) t.zone('facezone', (c) => c.r <= 13, look);
    t.spot('in', 'Look', look, { when: () => !t.has('faces') });
    for (const [b, n] of [['p', 1], ['q', 2], ['r', 3]] as const) t.spot(b, 'Sort', async () => {
      if (!(await t.panel(`belt${b}`, (done) => sorter(`Belt ${n}`, BELTS[b], done)))) return;
      t.set(`belt:${b}`);
      aim();
    }, { when: () => t.has('faces') && !t.has(`belt:${b}`), top: 2.1 });
    const bout = { who: 'INES', music: 'sunshine', place: 'factory', level: 17 } as const;
    t.prowl('floor1a', ['w1', 'w2'], ['modbot', 'greeter'], { ...bout, name: 'Quality Control', text: 'The kind one makes the Mod Bot stronger. Take the kind one down first.' }, undefined, 1.7, (c) => c.r <= 10 && c.r >= 7 && c.c >= 15 && c.c <= 20);
    t.prowl('floor1b', ['w3', 'w4'], ['hugger', 'greeter', 'greeter'], { ...bout, name: 'Two Kind Words', text: 'Two of them are talking now. Everything they say goes to the one with the arms.' }, undefined, 1.7, (c) => c.r <= 6 && c.r >= 3 && c.c >= 15 && c.c <= 20);
    t.spot('X', 'Go up', async () => { t.set('up1'); }, { when: () => !left().length });
    await t.until(() => t.has('up1'));
  },
};

/* Second floor. L the levers, a n c the friends, G the door they open, H the stairs that stick */
const LEVERS = [
  '##############################',
  '#..LLLLLL....#.........#.....#',
  '#............#.........#.....#',
  '#............#.........#...X.#',
  '#............#.........#.....#',
  '#..a.n.c.....#.........#.....#',
  '#............G.........#.....#',
  '#............#.........#.....#',
  '#............#.........#.....#',
  '#.......S....####.######..####',
  '##############...............#',
  '             #...............#',
  '             #...............#',
  '             #...............#',
  '             #################',
];
const SECOND: PartDef = {
  id: 'c3levers', end: 'X', chapter: 3, where: 'The second floor', theme: 'hall', music: 'assembly',
  map: { rows: LEVERS, solid: 'Lanc', gates: 'G', marks: { pull: [5, 2], w1: [15, 12], w2: [27, 12], w3: [20, 2], w4: [20, 7], todd: [25, 5] } },
  props: { L: 'levers', X: ['exit', { text: 'STAIRS' }] },
  people: { a: ['FRIEND', { sit: 0.12, face: -0.2 }], n: ['NINE', { sit: 0.12, face: 0 }], c: ['FRIEND3', { sit: 0.12, face: 0.2 }] },
  try: { lvl: 17, xp: 40, kits: 3, text: 'Six levers, three fans, and one friend who tells you the truth' },
  help: (t) => (t.has('levers') ? 'The stairs are past the long hall, on the right.' : t.has('nine') ? 'Try four levers and listen to Nine-Seventeen: how many belong, and how many are in the right place. He is never wrong. The others are never anything else.' : 'The levers are on the wall at the back.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.door('G');
    if (t.has('levers')) t.unlock('G');
    const aim = (): void => t.goal(t.has('levers') ? 'Find the stairs to the third floor' : t.has('nine') ? 'Pull four levers in the right order' : 'Look at the levers', t.has('levers') ? 'X' : 'pull');
    aim();
    const scene = async (): Promise<void> => { if (t.has('nine')) return; await t.say(L['second-floor-the-levers'], { at: 'n' }); t.set('nine'); aim(); };
    if (!t.has('nine')) t.zone('leverzone', (c) => c.r <= 6 && c.c <= 12, scene);
    t.spot('pull', 'Pull', async () => {
      await scene();
      if (!(await t.panel('levers', (done) => levers(917, done)))) return;
      t.set('levers');
      t.unlock('G');
      E.app.snd.impact(t.s.now, 0.9, 'jack');
      aim();
    }, { when: () => !t.has('levers'), reach: 3.2, top: 2.6 });
    let asked = 0;
    t.look('n', 'Ask', () => (t.has('levers') ? L['nineseventeen-helps'].slice(2) : L['nineseventeen-helps'].slice(asked++ % 2, 1 + ((asked - 1) % 2))), { when: () => t.has('nine'), top: 1.6 });
    t.stroll('dreams', L['work-dreams'], (c) => c.c >= 14);
    t.stroll('tires', L['over-the-tire-shop'], (c) => c.r >= 10);
    const bout = { who: 'INES', music: 'sunshine', place: 'factory', level: 17 } as const;
    t.prowl('floor2a', ['w3', 'w4'], ['modbot', 'hugger'], { ...bout, name: 'Second Shift', text: 'A Mod Bot and a big one. If the Mod Bot shuts somebody up, get rid of it first.' }, undefined, 1.7, (c) => c.r <= 9 && c.r >= 7 && c.c >= 15 && c.c <= 19);
    t.prowl('floor2b', ['w1', 'w2'], ['yesman', 'greeter'], { ...bout, name: 'Very Good Work', text: "The one in pink will tell your robots every swing was perfect. Don't listen. Look at the numbers." }, undefined, 1.7, (c) => c.r >= 10 && c.c >= 20);
    if (!t.has('metTodd')) t.zone('toddzone', (c) => c.c >= 24 && c.r <= 8, async () => {
      await t.finish();
      t.person('todd', 'TODD', { face: 0 });
      await t.say(L['the-real-todd'], { at: 'todd' });
      t.set('metTodd');
      await t.off('TODD');
    });
    t.spot('X', 'Lift the handle', async () => { if (!t.has('metTodd')) return; await t.finish(); t.set('up2'); }, { when: () => t.has('levers') });
    await t.until(() => t.has('up2'));
  },
};

/* Third floor. h shelves, d the D shelf, v the lock, D the door, K the black phone, X the freight lift */
const VOICES = [
  '##############################',
  '#....................#.......#',
  '#..hhhhhh...hhhhhh...#.......#',
  '#....................#...K...#',
  '#....................#.......#',
  '#..hhhhhh...hhdhhh..v#.......#',
  '#....................D.......#',
  '#....................#.......#',
  '#..hhhhhh...hhhhhh...#.......#',
  '#....................#.....X.#',
  '#....................#########',
  '#..hhhhhh...hhhhhh...#        ',
  '#....................#        ',
  '#.S..................#        ',
  '######################        ',
];
const TUNES = [[2, 5, 3, 6, 4, 7, 3, 1], [2, 5, 3, 6, 7, 4, 3, 1], [1, 3, 7, 6, 4, 6, 3, 2], [2, 5, 6, 3, 4, 7, 1, 3], [6, 4, 3, 5, 2, 4, 6, 7]];
const TUNES2 = [[7, 2, 6, 3, 5, 1, 4, 4], [7, 3, 6, 2, 5, 1, 4, 5], [4, 6, 2, 7, 3, 5, 1, 4], [7, 2, 5, 3, 6, 1, 4, 4], [1, 4, 5, 3, 6, 2, 7, 4], [7, 2, 6, 3, 5, 4, 1, 4]];
const THIRD: PartDef = {
  id: 'c3voices', end: 'X', chapter: 3, where: 'The third floor', theme: 'hall', music: 'hush',
  map: { rows: VOICES, solid: 'hdvK', gates: 'D', marks: { row: [14, 6], door: [16, 6], line: [25, 4] } },
  props: { h: 'voices', d: ['voices', { gap: true, text: 'D' }], v: 'ear', K: 'blackphone', X: ['exit', { text: 'FREIGHT LIFT' }] },
  try: { lvl: 17, xp: 80, kits: 3, text: 'Nineteen hundred voices in small gray boxes, and one question' },
  help: (t) => (t.has('asked') ? 'The freight lift is in the corner of the phone room.' : t.has('lock') ? 'The black phone is on the back wall of the next room.' : t.has('dshelf') ? 'The lock is by the door on the right. It wants to hear two people from the staff list.' : 'The shelves have letters. D is in the second row, on the right.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.door('D');
    if (t.has('lock')) t.unlock('D');
    // when you walk past, they murmur
    let next = 0;
    const { snd } = E.app;
    t.every((q) => {
      if (q < next || !snd.ok() || t.s.busy) return;
      next = q + 0.5 + Math.random() * 1.1;
      const c = t.s.cell(t.s.me);
      if (c.c > 20) return;
      const f = 130 + Math.random() * 190;
      for (let i = 0; i < 3 + Math.floor(Math.random() * 5); i++) snd.tone(snd.sfx, f * (1 + (Math.random() - 0.5) * 0.24), snd.ctx.currentTime + i * 0.11, 0.09, 0.022, 'triangle');
    });
    await t.first(L['third-floor-voices']);
    const aim = (): void => t.goal(...((t.has('asked') ? ['Take the freight lift down', 'X'] : t.has('lock') ? ['Ask one question', 'K'] : t.has('dshelf') ? ['Get the door to listen', 'v'] : ['Look along the shelves for D', 'd']) as [string, string]));
    aim();
    t.spot('d', 'Read the label', async () => {
      await t.apart('door', 'row', 'd');
      const mags = t.s.whose('MAGS')!;
      const d = t.grid.at('v');
      mags.face(d.x, d.z);
      t.s.about = { id: 'd', ...t.grid.at('d'), reach: 2, label: '', run: () => {} };
      await t.s.talk(L['whats-on-the-d-shelf']);
      t.set('dshelf');
      aim();
    }, { when: () => !t.has('dshelf'), top: 2.7 });
    t.spot('v', 'Let it listen', async () => {
      if (!(await t.panel('voice', (done) => voiceLock([
        { who: 'Todd', right: 1, pick: ['voicemail, 40 seconds', 'staff party, 2027', 'wedding video, uncle', 'somebody on hold', 'a choir, second row'], tune: TUNES },
        { who: 'Marguerite', right: 5, pick: ['training video', 'a birthday, off camera', 'answering machine', 'radio call-in, 2021', 'a lullaby', 'complaint to the city'], tune: TUNES2 },
      ], done)))) return;
      t.set('lock');
      t.unlock('D');
      aim();
    }, { when: () => t.has('dshelf') && !t.has('lock'), top: 2 });
    t.spot('K', 'Pick up', async () => { await t.say(L['one-question'], { at: 'K' }); t.set('asked'); aim(); }, { when: () => !t.has('asked'), top: 2.3 });
    t.spot('X', 'Go down', async () => { t.set('down3'); }, { when: () => t.has('asked') });
    await t.until(() => t.has('down3'));
  },
};

/* The loading floor. B people in boxes, T tanks, X the way out */
const LOADING = [
  '############################',
  '#BBBB......X.......BBBBB.TT#',
  '#..........................#',
  '#B.........................#',
  '#B........................B#',
  '#.........................B#',
  '#..........................#',
  '#B.........................#',
  '#B........................B#',
  '#.........................B#',
  '#..........................#',
  '#TT..........S.........BBBB#',
  '############################',
];
const DOCK: PartDef = {
  id: 'c3load', end: 'X', chapter: 3, where: 'The loading floor', theme: 'hall', music: 'assembly',
  map: { rows: LOADING, solid: 'BT', marks: { three: [13, 6], nine: [15, 9] } },
  props: { B: 'boxed', T: 'vat', X: ['exit', { text: 'MAIN STREET' }] },
  try: { lvl: 17, xp: 110, kits: 3, text: 'A Yes-Man, a Mirror Kid, and somebody who wants a hug' },
  help: (t) => (t.has('dockfight') ? 'The big door at the back goes out to Main Street.' : 'The way out is at the back. They are in the way.'),
  async play(t) {
    await t.open('S', Math.PI);
    const friend = (): void => { if (!t.people.has('NINE')) t.person('nine', 'NINE', { face: Math.PI }); };
    t.goal('Get out by the loading door', 'X');
    t.prowl('dockfight', ['three'], ['yesman', 'mirror', 'hugger'], {
      name: 'The Loading Floor', who: 'INES', text: 'The kid copies whatever you did last. Finish your turn with something small, and it only has something small to copy.', music: 'sunshine', place: 'factory', level: 17, meet: 'three', before: L['before-the-fight-on-the-loading-floor'],
    }, async () => { friend(); await t.say(L['before-the-fight-on-the-loading-floor.after-the-fight'], { at: 'nine' }); t.set('ninecomes'); }, 0, (c) => c.r <= 7);
    if (t.has('dockfight')) friend();
    t.spot('X', 'Go out', async () => { if (t.has('dockfight')) t.set('outworks'); });
    await t.until(() => t.has('outworks'));
  },
};

/* ------------------------------------------------------------------ 4: Main Street, evening ---- */
const TABLE = Array.from({ length: 15 }, (_, i) => 24 + i);
/** Who sits where. The north side looks at you, the south side has its back to you. Warren is nine chairs from Yusuf's empty one. */
const NORTH: Record<string, number> = { yusuf: 23, lindqvist: 26, abel: 27, carmen: 28, bettina: 29, gus: 30, gus2: 31, junie: 32, warren: 33, delphine: 34, nine: 35, carol: 36, nb1: 38 };
const SOUTH: Record<string, number> = { nb2: 25, nb3: 27, nb4: 36, nb5: 38 };
const EVENING: Record<string, [number, number]> = {
  S: [51, 19], ladder: [60, 1], pam: [44, 19], raj: [40, 20], tilly: [21, 20], nextto: [24, 18], seats: [31, 20], s0: [33, 20], s1: [31, 20], s2: [32, 20], bins: [15, 11], binM: [16, 11], binT: [18, 11], lane: [55, 9],
  ...Object.fromEntries(Object.entries(NORTH).map(([k, c]) => [k, [c, 18]])), ...Object.fromEntries(Object.entries(SOUTH).map(([k, c]) => [k, [c, 20]])),
};
const eveningMore: More[] = [
  ...[23, ...TABLE].map((c): More => ['longtable', c, 19]),
  ...Object.values(NORTH).map((c): More => ['supperchair', c, 18, { flat: true }]), ['supperchair', 24, 18], ...[...Object.values(SOUTH), 29, 31, 32, 33].map((c): More => ['supperchair', c, 20, { flat: true, back: true }]),
  ['basket', 20, 20], ['bluephone', 15, 11, { back: true }], ['cleanbins', 13, 11, { back: true }], ['bluephone', 34, 13], ['skyladder', 60, 1], ['hedge', 58, 2], ['hedge', 59, 2], ['hedge', 60, 2],
  ...[21, 26, 31, 36].map((c): More => ['bulbs', c, 17, { flat: true, to: [c + 5, 21], y: 3.7 }]), ...[21, 26, 31, 36].map((c): More => ['bulbs', c, 21, { flat: true, to: [c + 5, 17], y: 3.9, tones: ['#ffd48a', '#ffb0a0', '#fff0c8'] }]),
  ['loaves', 14, 16], ['blooms', 47, 16], ['blooms', 49, 16, {}], ['checkers', 31, 15], ['blooms', 22, 18, { flat: true }], ['stools', 41, 18], ['crates', 42, 20], ['grill', 21, 18],
  ...([[26, 16], [27, 16], [28, 16], [38, 22], [39, 22], [40, 22]] as const).map(([c, r], i): More => ['bike', c, r, { turn: 0.25, color: ['#d8574a', '#8fb4ac', '#f0c86a', '#6d8f96', '#e8a88a', '#5f7a8a'][i] }]),
  ['tub', 24, 16], ['tub', 40, 16], ['pots', 58, 26], ['pots', 6, 7], ['blooms', 30, 7], ['blooms', 33, 7], ['tuft', 57, 1, { flat: true }], ['tuft', 61, 4, { flat: true }], ['tuft', 55, 2, { flat: true }], ['tuft', 12, 11, { flat: true }],
];
const north = (who: string): [string, { sit: number; z: number; face: number }] => [who, { sit: 0.16, z: 0.3, face: 0 }];
const south = (who: string): [string, { sit: number; z: number; face: number }] => [who, { sit: 0.16, z: -0.3, face: Math.PI }];
const SUPPER: PartDef = {
  id: 'c3eve', end: 'ladder', chapter: 3, where: 'Main Street, seven at night', theme: 'town', music: 'supper',
  map: townMap(EVENING, eveningMore), props: townProps,
  people: {
    pam: ['PAM', { face: 1.3 }], raj: ['RAJ', { face: -0.8 }], tilly: ['TILLY', { face: 0.5 }],
    yusuf: north('YUSUF'), lindqvist: north('LINDQVIST'), abel: north('ABEL'), carmen: north('CARMEN'), bettina: north('BETTINA'), gus: north('GUS'), gus2: north('GUS2'), junie: north('JUNIE'), warren: ['WARREN', { sit: 0, z: 0.3, face: 0 }], delphine: north('DELPHINE'), nine: north('NINE'), carol: north('CAROL'),
    nb1: north('NB1'), nb2: south('NB2'), nb3: south('NB5'), nb4: south('NB4'), nb5: south('NB0'),
  },
  try: { lvl: 18, xp: 0, kits: 3, text: 'A hundred feet of supper, two speeches, and an empty chair' },
  help: (t) => (t.has('moved') ? 'East along Main Street, then north past the shops. The hedge is in the far corner, behind the last house.' : 'Your two chairs are in the middle of the table, on the near side. Or talk to people first. The far side is easiest from the shops.'),
  async play(t) {
    await t.open('S', -Math.PI / 2);
    await t.first(L['the-same-light'], { at: 'pam' });
    t.stroll('rice', L.rice, () => true);
    t.stroll('reading', L['reading-glasses'], (c) => c.c <= 34);
    const talk = (at: string, lines: () => readonly Line[], o: { then?: () => void; top?: number } = {}): void => t.look(at, 'Talk', lines, { top: o.top ?? 1.7, then: () => { t.set('met2:' + at); o.then?.(); } });
    for (const [at, k] of [['bettina', 'bettina'], ['carmen', 'carmen'], ['abel', 'abel'], ['yusuf', 'yusuf-with-an-empty-chair-beside-him'], ['warren', 'warren-nine-chairs-away'], ['raj', 'raj'], ['tilly', 'tilly-with-a-covered-basket']] as const) if (!(t.has('letter=0') && (at === 'yusuf' || at === 'warren'))) talk(at, () => L[k], { top: at === 'raj' || at === 'tilly' ? 2.2 : 1.7 });
    talk('lindqvist', () => L['mr-lindqvist'], { then: () => t.set('boots') });
    talk('junie', () => L[t.has('junie=1') ? 'junie.if-you-let-her-win' : 'junie.if-you-played-her-for'], { top: 1.4 });
    supperSide(t);
    t.overhear('six2', 'nb2', L['the-six-2'], 5);
    t.overhear('vote', 'nb5', L['the-vote'], 5);
    const aim = (): void => (t.has('moved') ? t.goal('Find the ladder: the hedge past the last lamp', 'ladder') : t.goal('Sit down at the table when you are ready', 'seats'));
    aim();
    const sit = async (): Promise<void> => {
      await t.finish();
      const { s } = t;
      const w = (n: string): Walker => s.whose(n)!;
      await t.seat('s1', 's2');
      if (!t.has('toast')) {
        // up they get, with a glass each, and hold it there for the whole speech
        const both = ['GUS', 'GUS2'].map((n) => w(n));
        const glass = both.map((g) => { const m = new PropBuilder().add(cyl(0.045, 0.034, 0.13, 14), '#dff4fa', [0.08, 0.1, 0.2, 0], {}).add(cyl(0.036, 0.032, 0.07, 14), '#b8384c', PAINT, { y: -0.02 }).build('#ffe0b0', 0.2); m.position.set(0, -0.3, 0.07); (g.rig as unknown as { bones: Map<string, { add(o: unknown): void }> }).bones.get('foreR')?.add(m); return m; });
        let up = true;
        t.every((q) => { if (up) for (const g of both) g.gesture(q - 0.45); });
        for (const g of both) { g.sit = false; g.pos.y = 0; g.pos.z -= 0.3; }
        await t.shot(L['a-toast'], [w('MAGS'), w('TEO'), w('GUS'), w('GUS2'), w('BETTINA')]);
        up = false;
        for (const m of glass) m.removeFromParent();
        for (const g of both) { g.sit = true; g.pos.y = 0.16; g.pos.z += 0.3; }
        t.set('toast');
      }
      if (!t.has('mags=0') && !t.has('mags=1')) {
        // he turns round to pass the bread
        s.dark.classList.add('on');
        await s.wait(0.35);
        t.gone4now('mags');
        s.dark.classList.remove('on');
        w('TEO').face(t.grid.at('s1').x, t.grid.at('s1').z);
        await t.shot(L['wheres-mags'], [w('TEO'), w('JUNIE')]);
        const n = await t.choose('mags', 'Her chair is empty. What does Teo do?', ['Go and find her', 'Let her be, and keep her food warm']);
        if (n === 0) {
          s.dark.classList.add('on');
          await s.wait(0.35);
          t.rise();
          t.gone4now('');
          await t.apart('binM', 'binT', 'bins');
          // her back to the wall, looking out; he comes round the corner. Seen from the lane, or the shop would be in the way
          const m = w('MAGS');
          m.pos.z += 0.45;
          m.heading = Math.PI + 0.25;
          w('TEO').face(m.pos.x, m.pos.z);
          const handset = new PropBuilder().add(rbox(0.05, 0.24, 0.06, 0.02), '#f4f6f8', PAINT, {}).add(rbox(0.06, 0.06, 0.08, 0.02), '#dfe5ea', PAINT, { y: 0.1, z: 0.02 }).add(rbox(0.06, 0.06, 0.08, 0.02), '#dfe5ea', PAINT, { y: -0.1, z: 0.02 }).build('#ffe0b0', 0.2);
          handset.position.set(-0.13, 0.04, 0.05);
          handset.rotation.z = -0.16;
          (m.rig as unknown as { bones: Map<string, { add(o: unknown): void }> }).bones.get('head')?.add(handset);
          let talking = true;
          t.every((q) => { if (talking) m.gesture(q - 0.3); });
          await t.shot(L['choice-follow-her-or-leave-her-be.if-you-follow-her'], [m, w('TEO')], { yaw: Math.PI - 0.35, tilt: 0.3 });
          talking = false;
          handset.removeFromParent();
          await t.seat('s1', 's2');
        } else {
          s.dark.classList.add('on');
          await s.wait(1.1);
          t.gone4now('');
          await t.seat('s1', 's2');
          await t.shot(L['choice-follow-her-or-leave-her-be.if-you-leave-her-be'], [w('MAGS'), w('TEO')]);
        }
      }
      // Delphine takes the chair next to Teo
      s.dark.classList.add('on');
      await s.wait(0.3);
      t.move('DELPHINE', 's0', Math.PI);
      const d = w('DELPHINE');
      d.sit = true;
      d.pos.y = 0.16;
      d.pos.z -= 0.3;
      s.dark.classList.remove('on');
      await t.shot(L['delphine-moves-over'], [w('MAGS'), w('TEO'), d, w('NINE')]);
      t.rise();
      t.set('moved');
      aim();
    };
    t.spot('seats', 'Sit down', sit, { when: () => !t.has('moved'), top: 1.5 });
    if (t.has('moved')) t.gone('DELPHINE');
    t.prowl('lane', ['lane'], ['greeter', 'hugger', 'hugger'], {
      name: "The Party's This Way", who: 'INES', text: 'One of them talks and two of them hug. Same as the orchard, only more of it.', music: 'sunshine', place: 'mainst', level: 18, meet: 'lane', before: L['before-the-fight-in-the-lane'],
    }, async () => aim(), 0, (c) => c.c >= 54 && c.r <= 10);
    t.spot('ladder', 'Look up', async () => { if (!t.has('moved')) return; await t.finish(); t.set('atladder'); }, { reach: 3, when: () => t.has('moved'), top: 2.8 });
    await t.until(() => t.has('atladder'));
  },
};

/* ------------------------------------------------------------------ 5a: up the ladder ---- */
const CLIMB: PartDef = {
  id: 'c3climb', end: 'ladder', chapter: 3, where: 'The ladder to the sky', theme: 'town', music: 'supper',
  map: townMap({ ...EVENING, S: [60, 5], base: [60, 2] }, eveningMore.filter(([, c, r]) => !(r === 2 && c > 57)).concat([['hedge', 57, 1], ['hedge', 58, 1]])), props: townProps,
  try: { lvl: 18, xp: 60, kits: 3, text: 'Sixty feet of ladder, and a story about a sandwich' },
  help: () => 'The ladder starts behind the hedge, in the far corner.',
  async play(t) {
    await t.open('S', Math.PI);
    const { s } = t;
    const x = 60 * TILE;
    s.area!.group.add(skyTop(x));
    if (!t.has('in:c3climb')) {
      // first the whole height of it, then the two of them
      t.away = 'both';
      s.look([x - 7, 2.2, 13], [x + 2.4, 11, -11], 58, 9, true);
      await s.talk(L['the-ladder'].slice(0, 1), false);
      t.away = '';
      await t.shot(L['the-ladder'].slice(1), [s.me, s.pal], { yaw: -0.45, tilt: 0.3 });
      t.set('in:c3climb');
    }
    t.goal('Climb', 'ladder');
    t.spot('ladder', 'Climb', async () => {
      const lines = L['up-a-ladder'];
      const mags = s.whose('MAGS')!;
      const teo = s.whose('TEO')!;
      s.dark.classList.add('on');
      await s.wait(0.35);
      let k = 0;
      let to = 0.16;
      let on = true;
      t.every((_q, dt) => {
        if (!on) return;
        k += Math.max(-1, Math.min(1, to - k)) * Math.min(1, dt * 0.85);
        for (const [w, d] of [[mags, 0.115], [teo, 0]] as const) { const [y, z] = climbAt(Math.min(0.985, k + d)); w.pos.set(x, y, z); w.heading = Math.PI; w.push = 0.85; }
      });
      // the town drops away underneath, and the cloud gets closer
      const eye = (snap = false): void => { const [y, z] = climbAt(Math.min(1, to + 0.06)); s.look([x - 5.4 - to * 1.5, y + 2.6, z + 8.2], [x + 0.9, y - 0.5, z - 1.2], 44, 0.9, snap); };
      await s.wait(0.1);
      eye(true);
      s.dark.classList.remove('on');
      for (const [i, l] of lines.entries()) { to = 0.16 + ((i + 1) / lines.length) * 0.66; eye(); await s.talk([l], false); }
      to = 0.9;
      eye();
      await s.wait(1.4);
      on = false;
      for (const w of [mags, teo]) w.push = 0;
      t.set('climbed');
    }, { reach: 3.4, top: 2.8 });
    await t.until(() => t.has('climbed'));
  },
};

/* ------------------------------------------------------------------ 5b: behind the sky ---- */
/* Steel islands in the air. Small letters are pieces of walkway that slide, big ones are winches, Z is the back of the sunset. */
const BEHIND = [
  '                                          ',
  '                                          ',
  '     .......    ........    ........      ',
  '     ...Q...kkkk...T....    ...V....      ',
  '     .......    ........    ........      ',
  '          d       g   h      i    j       ',
  '          d       g   h      i    j       ',
  '          d       g   h      i    j       ',
  ' ......  ......  ......  ......  ........ ',
  ' S..P..aa...R..bb..U...cc...W..  ........ ',
  ' ......  ......  ......  ......  ........ ',
  ' ZZZZZZ  ZZZZZZ  ZZZZZZ  ZZZZZZ  ZZZZZZZZ ',
  '                                          ',
];
const BACK: PartDef = {
  id: 'c3sky', end: 'chair', chapter: 3, where: 'Behind the sky', theme: 'street', music: 'downpour', rain: true, bare: true,
  map: { rows: BEHIND, solid: 'PQRTUVWZ', gates: 'abcdghijk', marks: { post: [26, 8], chair: [39, 8], frame: [35, 10], read: [35, 9], readM: [34, 9], readT: [36, 9], rail: [37, 8], sky: [3, 10] } },
  props: { Z: 'skyback' },
  try: { lvl: 18, xp: 80, kits: 3, text: 'Rain, four thousand tents, and something big on rails' },
  help: (t) => (t.has('agreement') ? 'Delphine is at the end of the walkway, under the umbrella.' : 'The letters on a winch are the pieces it moves. What is out goes in, and what is in comes out. Try going along the far side, too.'),
  async play(t) {
    await t.open('S', Math.PI / 2);
    const { s } = t;
    const night = waiting(84);
    s.area!.group.add(night.group);
    t.every((q) => night.tick(q));
    railings(t);
    t.spans('abcdghijk', 'abcdghijk');
    for (const [at, flips] of Object.entries(WINCH)) t.breaker(at, flips);
    if (!t.has('rain')) {
      // the one picture that looks at the wall from outside: the two of them, and a hundred and forty feet of the back of an evening
      const two = [s.me, s.pal];
      await t.shot(L.rain, two, { yaw: Math.PI - 0.5, tilt: 0.16, far: 8.2 });
      t.set('rain');
    }
    const garbage = async (): Promise<void> => {
      if (t.has('garbage')) return;
      await t.finish();
      if (s.me.pos.distanceTo(s.pal.pos) > 4.5) s.beside(s.duo()[0]);
      const look = { yaw: 0.2, tilt: 0.33, far: 8.4 };
      const l = L['where-the-garbage-goes'];
      await t.shot(l.slice(0, -1), [s.me, s.pal], look);
      // somebody down there waves. After a second, Teo waves back
      let wave = true;
      const from = s.now + 1;
      t.every((q) => { if (wave && q > from) s.whose('TEO')?.gesture(q - 0.3 - Math.abs(Math.sin(q * 3)) * 0.3); });
      await t.shot(l.slice(-1), [s.me, s.pal], look);
      wave = false;
      t.set('garbage');
      aim();
    };
    const aim = (): void => (t.has('agreement') ? t.goal('Somebody is sitting at the end of the walkway', 'chair') : t.goal('Get to the far end of the walkway', 'read'));
    aim();
    t.prowl('upkeep', ['post'], ['drone', 'modbot', 'drone'], {
      name: 'Upkeep', who: 'INES', text: "They're maintenance. They think you're a loose panel. The Mod Bot shuts one of you up, so get it out of the way.", music: 'sunshine', place: 'backsky', level: 18,
    }, async () => aim(), 0, (c) => c.r >= 8 && c.c >= 26 && c.c <= 31);
    if (!t.has('garbage')) t.zone('garbagezone', (c) => c.r <= 4 || c.c >= 17, garbage);
    const read = async (): Promise<void> => { if (t.has('agreement')) return; await garbage(); await t.apart('readM', 'readT', 'frame'); await t.shot(L['the-agreement'], [s.me, s.pal], { yaw: Math.PI - 0.42, tilt: 0.26, far: 7 }); t.set('agreement'); aim(); };
    if (!t.has('agreement')) t.zone('readzone', (c) => c.c >= 34, read);
    t.spot('read', 'Read', read, { when: () => !t.has('agreement'), top: 3 });
    t.spot('chair', 'Talk', async () => {
      await read();
      if (!t.has('job')) { await t.say(L['delphines-job'], { at: 'chair' }); t.set('job'); }
      if (!t.has('keeper')) {
        E.app.snd.boom();
        E.app.cam.shake(1);
        await t.fight('keeper', { name: 'The Groundskeeper', foes: ['keeper'], who: 'INES', text: 'Both buckets full means jump. Every lamp you break costs it a turn. It has eight.', music: 'dusk', place: 'backsky', level: 18, before: L['the-groundskeeper'], meet: 'rail', view: { yaw: -0.3, tilt: 0.2, far: 10.5, high: 1.75 } });
        t.set('keeper');
        t.pay(8);
      }
      t.set('skydone');
    }, { top: 2.6, reach: 3 });
    await t.until(() => t.has('skydone'));
  },
  people: { chair: ['DELPHINE', { sit: 0.1, face: 0 }] },
};
/** Which winch moves what. Found by trying a great many, see tests/paper.mjs --search. */
const WINCH: Record<string, string> = { P: 'ai', Q: 'djk', R: 'dk', T: 'ch', U: 'bh', V: 'a', W: 'gk' };
/** Yellow rails wherever the steel stops, but not where a piece can slide out. */
function railings(t: Tale): void {
  const { rows } = t.def.map;
  const b = new PropBuilder();
  const at = (c: number, r: number): string => rows[r]?.[c] ?? ' ';
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === ' ' || ch === 'Z' || /[a-l]/.test(ch)) return;
    b.add(rbox(2, 0.3, 2, 0.02), '#3b4148', STEEL, { x: c * TILE, y: -0.2, z: r * TILE });
    for (const [a, d] of [[1, 0], [-1, 0], [0, -1]] as const) {
      if (at(c + a, r + d) !== ' ') continue;
      const x = c * TILE + a * 0.96;
      const z = r * TILE + d * 0.96;
      for (const y of [0.5, 0.98]) b.add(cyl(0.028, 0.028, TILE, 7), '#e0b45a', STEEL, a ? { x, y, z, rx: Math.PI / 2 } : { x, y, z, rz: Math.PI / 2 });
      b.add(cyl(0.032, 0.032, 1, 7), '#e0b45a', STEEL, { x: x + (a ? 0 : -0.96), y: 0.5, z: z + (a ? -0.96 : 0) });
    }
    // legs, all the way down
    if (c % 5 === 1 && at(c, r + 1) !== '.') b.add(rbox(0.3, 12, 0.3, 0.02), '#2c3238', STEEL, { x: c * TILE, y: -6.2, z: r * TILE });
  }));
  const m = b.build('#ffb06a', 0.2);
  m.receiveShadow = true;
  t.s.area!.group.add(m);
}

/* ------------------------------------------------------------------ 5c: it rains on one end of the table ---- */
const LEAK: PartDef = {
  id: 'c3leak', end: 'S', chapter: 3, where: 'A hole in the evening', theme: 'town', music: 'downpour',
  map: { ...SUPPER.map, marks: { ...EVENING, S: [37, 21], two: [38, 21] } }, props: townProps,
  people: Object.fromEntries(Object.entries(SUPPER.people!).filter(([k]) => k !== 'delphine' && k !== 'raj')),
  try: { lvl: 19, xp: 60, kits: 3, text: 'What the town sees when a square of the sunset goes out' },
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI);
    s.dark.classList.add('on');
    if (t.has('letter=0')) { t.gone('WARREN'); t.person('nextto', 'WARREN', { as: 'WARRENSUIT', sit: 0.16, z: 0.3, face: 0 }); }
    s.scene();
    const hole = new PropBuilder().add(rbox(7, 5.4, 0.2, 0.01), '#0a101c', [1, 0, 0, 0], {}).build('#000000', 0);
    hole.position.set(98, 15.4, -13.7);
    // one square of rain, from the hole to the end of the table
    const rain = downpour(74, 33.5, 8.5, 8);
    t.every((q) => {
      rain.position.y = -((q * 13) % 15);
      for (const n of ['CAROL', 'NB1', 'NB4', 'NB0', 'WARREN']) s.whose(n)?.gesture(q - 0.45);
    });
    // where it lands the light is gone: a dark shaft, and wet cloth and wet street
    const shaft = new PropBuilder().add(new BoxGeometry(8.6, 14, 8), '#ffffff', PAINT, { x: 78.2, y: 7, z: 37.5 }).build('#000000', 0);
    (shaft.material as Material).dispose();
    shaft.material = new MeshBasicMaterial({ color: '#2c3a5c', transparent: true, opacity: 0.13, depthWrite: false });
    shaft.castShadow = shaft.receiveShadow = false;
    const wet = new PropBuilder();
    for (const [px, pz, k] of [[76, 41, 1.3], [79.5, 41.6, 1], [81.6, 36.6, 1.2], [75, 35.4, 0.8], [78.4, 34.6, 1]] as const) wet.add(cyl(k, k, 0.012, 22), '#3a4450', [0.04, 0.35, 0.03, 0], { x: px, y: 0.02, z: pz });
    s.area!.group.add(hole, rain, shaft, wet.build('#9fb8e0', 0.2));
    t.gone4now('both');
    s.look([69, 6.6, 56], [77.4, 0.6, 30], 58, 9, true);
    await s.wait(0.4);
    s.dark.classList.remove('on');
    E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, 1.6, 0.12, 1400, 'bandpass', 0.5, 3200);
    await s.talk(L['the-groundskeeper.after-the-fight'].slice(0, 1), false);
    // up on the ledge, next to the hatch
    s.dark.classList.add('on');
    await s.wait(0.4);
    const x = 60 * TILE;
    s.area!.group.add(skyTop(x));
    const d = t.person('ladder', 'DELPHINE', { face: 0.1 });
    const up = [[d, 3.9], [s.whose('MAGS')!, 2.5], [s.whose('TEO')!, 1.2]] as const;
    t.every(() => { for (const [w, dx] of up) w.pos.set(x + dx, TOP_Y, -12.4); });
    t.gone4now('');
    for (const [w] of up) w.heading = -0.35;
    s.look([x - 1.2, TOP_Y + 2.1, -4.6], [x + 2.6, TOP_Y + 1.15, -12.6], 38, 9, true);
    await s.wait(0.3);
    s.dark.classList.remove('on');
    await s.talk(L['the-groundskeeper.after-the-fight'].slice(1), false);
    t.set('leaked');
  },
};
/** Rain over one piece of ground. It is as tall as two falls, so it can start over without anybody seeing. */
function downpour(x: number, z: number, w: number, d: number): Mesh {
  const b = new PropBuilder();
  for (let i = 0; i < 520; i++) b.add(new BoxGeometry(0.03, 0.62, 0.03), '#ffffff', PAINT, { x: x + (((i * 37) % 101) / 101) * w, y: (((i % 260) * 61) % 263) / 263 * 15 + (i < 260 ? 0 : 15), z: z + (((i * 17) % 89) / 89) * d, rx: 0.08 });
  const m = b.build('#000000', 0);
  (m.material as Material).dispose();
  m.material = new MeshBasicMaterial({ color: '#dcebff', transparent: true, opacity: 0.8 });
  m.castShadow = false;
  m.frustumCulled = false;
  return m;
}

/* ------------------------------------------------------------------ 6: the free house, at night ---- */
/** A telephone at somebody's ear. Gives back what takes it away again. */
export function onThePhone(t: Tale, w: Walker): () => void {
  const m = new PropBuilder().add(rbox(0.05, 0.24, 0.06, 0.02), '#f4f6f8', PAINT, {}).add(rbox(0.06, 0.06, 0.08, 0.02), '#dfe5ea', PAINT, { y: 0.1, z: 0.02 }).add(rbox(0.06, 0.06, 0.08, 0.02), '#dfe5ea', PAINT, { y: -0.1, z: 0.02 }).build('#ffe0b0', 0.2);
  m.position.set(-0.13, 0.04, 0.05);
  m.rotation.z = -0.16;
  (w.rig as unknown as { bones: Map<string, { add(o: unknown): void }> }).bones.get('head')?.add(m);
  let on = true;
  t.every((q) => { if (on) w.gesture(q - 0.3); });
  return () => { on = false; m.removeFromParent(); };
}
/** A blanket on four strips of tape, over window `c`. */
export function blanket(c: number, color: string): Mesh {
  const b = new PropBuilder().add(rbox(2.1, 1.75, 0.07, 0.03), color, [0.95, 0, 0, 0.3], { x: c * TILE, y: 1.72, z: 1.24, rz: c % 4 ? 0.02 : -0.025 }).add(rbox(2.06, 0.14, 0.08, 0.02), '#fbf3e2', [0.95, 0, 0, 0.3], { x: c * TILE, y: 1.0, z: 1.25 });
  for (const [q, y] of [[-0.95, 2.5], [0.95, 2.5], [-0.95, 0.98], [0.95, 0.98]] as const) b.add(rbox(0.3, 0.08, 0.02, 0.004), '#b9c0c6', STEEL, { x: c * TILE + q, y, z: 1.3, rz: q * y > 0 ? -0.7 : 0.7 });
  return b.build('#ffcf90', 0.1);
}
/** How much light there is in number 43 at night: `on` is the evening outside, `flame` the candle. Every frame, and back to normal when you leave. */
export function dimmer(t: Tale): (on: number, flame: number) => void {
  const { stage } = E.app;
  const air = stage.scene as unknown as { environmentIntensity: number };
  const usual = air.environmentIntensity;
  t.leaving.push(() => { air.environmentIntensity = usual; });
  return (on, flame) => {
    air.environmentIntensity = usual * (0.1 + flame * 0.16 + on * 0.9);
    stage.hemi.intensity = 0.045 + flame * 0.03 + on * 0.6;
    stage.key.intensity = 0.03 + on * 1.2;
    stage.key.color.set('#ff9c50');
    stage.hemi.color.set(on > 0.05 ? '#ffc890' : '#8fa0c8');
    stage.lamp.intensity = 0.7 + on * 5.5;
    E.lite.uLitOn.value = 0.02 + on * 2.3;
  };
}
export const WINDOWS: [id: string, c: number, color: string][] = [['w1', 6, '#8fb4ac'], ['w2', 9, '#c98a5a'], ['w3', 14, '#a08ab8'], ['w4', 18, '#c9a45a']];
const NIGHT: PartDef = {
  id: 'c3night', end: 'bed1', chapter: 3, where: 'Number 43, midnight', theme: 'market', music: 'candle',
  map: { rows: HOME, solid: 'kzRTBbop', marks: { bed1: [9, 2], bed2: [16, 4], w1: [6, 1], w2: [9, 1], w3: [14, 1], w4: [18, 1], atPhone: [5, 2], sink: [2, 2], byBench: [14, 2] } },
  props: { k: ['kitchen', { shelf: true }], z: ['kitchen', { sink: true }], R: 'stove', p: 'wallphone', T: 'fortwo', B: 'vise', b: 'goodbed', o: 'boots', X: ['exit', { text: 'PORCH' }] },
  try: { lvl: 19, xp: 90, kits: 3, text: 'Four windows, four blankets, one candle, and the longest talk of the chapter' },
  help: (t) => (t.has('talked') ? 'The beds are in the back rooms. Nine-Seventeen is at the sink, if you want to talk.' : 'Two blankets on each bed, four windows. Take one, hang it, take the next.'),
  async play(t) {
    const { s } = t;
    const hung = (): number => WINDOWS.filter(([id]) => t.has(`hung:${id}`)).length;
    await t.open('S', Math.PI);
    const { group } = s.area!;
    // an evening that won't stop, one window at a time
    const panes = new Map<string, Group>();
    for (const [id, c, color] of WINDOWS) {
      const x = c * TILE;
      const z = 1 * TILE - 0.98;
      const g = new Group();
      const b = new PropBuilder().add(rbox(1.5, 1.2, 0.08, 0.02), '#fbf6ea', PAINT, { x, y: 1.75, z: z + 0.02 }).add(rbox(1.3, 1, 0.1, 0.01), '#ff9a3c', glow(1.5), { x, y: 1.75, z: z + 0.03 }).add(rbox(0.05, 1, 0.13, 0.01), '#fbf6ea', PAINT, { x, y: 1.75, z: z + 0.04 }).add(rbox(1.3, 0.05, 0.13, 0.01), '#fbf6ea', PAINT, { x, y: 1.75, z: z + 0.04 });
      for (const q of [-0.82, 0.82]) b.add(rbox(0.36, 1.4, 0.08, 0.03), '#e8a88a', [0.9, 0, 0, 0.2], { x: x + q, y: 1.72, z: z + 0.1 });
      group.add(b.build('#ffb060', 0.2));
      // the light it throws on the floor
      const beam = new PropBuilder().add(rbox(1.3, 0.012, 3.6, 0.002), '#ffffff', PAINT, { x: x + 0.9, y: 0.03, z: z + 2.9, ry: 0.42 }).build('#000000', 0);
      (beam.material as Material).dispose();
      beam.material = new MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0.3, depthWrite: false });
      beam.receiveShadow = false;
      g.add(beam, halo(3.4, '#a85a1c', x, 1.7, z + 0.5));
      group.add(g);
      panes.set(id, g);
      void color;
    }
    const hang = (id: string, tone = ''): void => {
      const [, c, own] = WINDOWS.find((w) => w[0] === id)!;
      group.remove(panes.get(id)!);
      group.add(blanket(c, tone || own));
    };
    for (const [id] of WINDOWS) if (t.has(`hung:${id}`)) hang(id);
    // two folded blankets on each bed, until somebody takes them
    const pile = WINDOWS.map(([, , color], i) => {
      const at = t.grid.at(i < 2 ? 'bed1' : 'bed2');
      const m = new PropBuilder().add(rbox(1.2, 0.17, 0.62, 0.06), color, [0.95, 0, 0, 0.3], { x: at.x, y: 0.86 + (i % 2 ? 0 : 0.17), z: at.z + 0.55 }).add(rbox(1.18, 0.05, 0.6, 0.02), '#fbf3e2', [0.95, 0, 0, 0.3], { x: at.x, y: 0.92 + (i % 2 ? 0 : 0.17), z: at.z + 0.57 }).build('#ffcf90', 0.1);
      m.visible = i >= hung();
      group.add(m);
      return m;
    });
    // how dark it is. The candle is a light of its own, and it is never quite still
    const candle = new PointLight('#ffae58', 0, 9, 1.7);
    candle.position.set(3 * TILE, 1.45, 4 * TILE);
    group.add(candle);
    let dark = hung() / 4;
    let lit = t.has('dark');
    let flame = lit ? 1 : 0;
    let trim = 0;
    const light = dimmer(t);
    t.every((q, dt) => {
      dark += (hung() / 4 - dark) * Math.min(1, dt * 2);
      flame += ((lit ? 1 : 0) - flame) * Math.min(1, dt * 1.2);
      trim = Math.max(0, trim - dt * 0.5);
      light(1 - dark, flame);
      candle.intensity = flame * (12 + Math.sin(q * 11) * 0.7 + Math.sin(q * 23.7) * 0.5) * (1 - trim * 0.75);
    });
    if (!t.has('dark')) {
      const cut = L.blankets.findIndex(([, l]) => l.startsWith('They hang blankets'));
      if (!t.has('in:c3night')) { await t.say(L.blankets.slice(0, cut)); t.set('in:c3night'); }
      let bundle: { removeFromParent(): void } | null = null;
      let carrying = '';
      const used = { bed1: 0, bed2: 0 };
      // after a break, the beds have as many left as there are windows
      for (let i = 0; i < hung(); i++) used[i < 2 ? 'bed1' : 'bed2']++;
      const aim = (): void => t.goal(carrying ? 'Hang it over a window' : `Get a blanket off a bed (${hung()} of 4 windows)`, carrying ? WINDOWS.find(([id]) => !t.has(`hung:${id}`))?.[0] ?? '' : used.bed1 < 2 ? 'bed1' : 'bed2');
      aim();
      for (const bed of ['bed1', 'bed2'] as const) t.spot(bed, 'Take a blanket', (by) => {
        if (carrying || used[bed] > 1) return;
        const i = (bed === 'bed1' ? 0 : 2) + used[bed]++;
        pile[i].visible = false;
        carrying = WINDOWS[i][2];
        const m = new PropBuilder().add(rbox(0.52, 0.2, 0.34, 0.07), carrying, [0.95, 0, 0, 0.3], {}).add(rbox(0.5, 0.12, 0.3, 0.05), '#fbf3e2', [0.95, 0, 0, 0.3], { y: 0.14 }).build('#ffcf90', 0.1);
        m.position.set(0, 0.2, 0.32);
        (by?.rig as unknown as { bones: Map<string, { add(o: unknown): void }> })?.bones.get('torso')?.add(m);
        bundle = m;
        E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, 0.35, 0.12, 900, 'bandpass', 0.6, 500);
        aim();
      }, { when: () => !carrying && used[bed] < 2, reach: 3.1, top: 1.5 });
      for (const [id] of WINDOWS) t.spot(id, 'Hang it', () => {
        if (!carrying || t.has(`hung:${id}`)) return;
        bundle?.removeFromParent();
        bundle = null;
        hang(id, carrying);
        carrying = '';
        t.set(`hung:${id}`);
        E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, 0.5, 0.16, 2600, 'bandpass', 0.8, 1200);
        aim();
      }, { when: () => !!carrying && !t.has(`hung:${id}`), reach: 3.3, top: 2.5 });
      await t.until(() => hung() === 4);
      await s.wait(0.9);
      t.set('dark');
      await s.wait(0.7);
      await t.say(L.blankets.slice(cut));
    }
    const mags = s.whose('MAGS')!;
    const teo = s.whose('TEO')!;
    const sit = async (): Promise<void> => {
      s.dark.classList.add('on');
      await s.wait(0.4);
      lit = true;
      const p = t.grid.at('T');
      for (const [w, q] of [[mags, -1], [teo, 1]] as const) { w.sit = true; w.place(p.x + q * 0.95, 0.16, p.z + 0.06, -q * Math.PI / 2); }
      s.trail = [];
      s.dark.classList.remove('on');
      await s.wait(0.4);
    };
    // a long talk at one table: the camera moves a little every few lines, and never cuts away from them
    const CAMS = [{ yaw: 0.05, tilt: 0.3, far: 5.6 }, { yaw: -0.55, tilt: 0.22, far: 4.9 }, { yaw: 0.55, tilt: 0.22, far: 4.9 }, { yaw: 0.2, tilt: 0.42, far: 6 }];
    let cam = 0;
    const over = async (lines: readonly Line[], step = 5): Promise<void> => { for (let i = 0; i < lines.length; i += step) await t.shot(lines.slice(i, i + step), [mags, teo], { ...CAMS[cam++ % CAMS.length], high: 0.95 }); };
    if (!t.has('talked')) {
      await sit();
      if (!t.has('date')) {
        await over(L['the-date-on-the-label']);
        await over(L[t.has('mags=1') ? 'the-date-on-the-label.if-you-left-her-be' : 'the-date-on-the-label.if-you-followed-her']);
        await over(L['the-date-on-the-label.both']);
        t.set('date');
      }
      if (!t.has('nora')) {
        const wick = L.nora.findIndex(([, l]) => l.startsWith('The candle needs'));
        await over(L.nora.slice(0, wick), 4);
        trim = 1;
        await over(L.nora.slice(wick), 4);
        t.set('nora');
      }
      await over(L['somebody-still-around']);
      // very soft, the way you'd ring if you didn't want to wake anybody
      let ringing = true;
      let last = 0;
      const { snd } = E.app;
      t.every((q) => { if (!ringing || q - last < 3 || !snd.ok()) return; last = q; for (const [i, f] of [660, 830, 660, 830].entries()) snd.tone(snd.sfx, f, snd.ctx.currentTime + i * 0.09, 0.16, 0.035, 'sine'); });
      await t.shot(L['choice-the-phone-on-the-wall'], [mags, teo], { ...CAMS[3], high: 0.95 });
      const n = await t.choose('phone43', 'It rings again. What does Mags do?', ['Pick it up, and tell it to stop', 'Let it ring']);
      if (n === 0) {
        ringing = false;
        s.dark.classList.add('on');
        await s.wait(0.35);
        mags.sit = false;
        s.put(mags, 5, 2, Math.PI);
        mags.pos.z -= 0.5;
        mags.heading = 0.35;
        s.dark.classList.remove('on');
        const down = onThePhone(t, mags);
        const l = L['choice-the-phone-on-the-wall.pick-it-up-and-tell'];
        await t.shot(l.slice(0, -1), [mags, teo], { yaw: 0.85, tilt: 0.34, far: 6.9, high: 0.75 });
        down();
        await t.shot(l.slice(-1), [mags, teo], { yaw: 0.7, tilt: 0.42, far: 7.4, high: 0.7 });
      } else {
        await over(L['choice-the-phone-on-the-wall.let-it-ring']);
        ringing = false;
      }
      t.set('talked');
    }
    s.dark.classList.add('on');
    await s.wait(0.4);
    t.rise();
    for (const w of [mags, teo]) w.sit = false;
    s.put(s.duo()[0], 3, 6, Math.PI);
    s.put(s.duo()[1], 4, 6, Math.PI);
    t.person('sink', 'NINE', { face: Math.PI - 0.5 });
    s.follow(true);
    s.dark.classList.remove('on');
    t.goal('Get some sleep', 'bed1');
    t.look('sink', 'Talk', L['nineseventeen-at-the-sink'], { then: () => t.set('met3:nine') });
    t.spot('B', 'Look', async () => {
      if (t.people.has('NINE')) { s.dark.classList.add('on'); await s.wait(0.25); t.move('NINE', 'byBench', 0.9); s.dark.classList.remove('on'); }
      await t.say(L['the-bench'], { at: 'B' });
      s.dark.classList.add('on'); await s.wait(0.25); t.move('NINE', 'sink', Math.PI - 0.5); s.dark.classList.remove('on');
      t.set('bench43');
    }, { top: 2.2 });
    t.spot('bed1', 'Sleep', async () => { t.set('slept'); }, { reach: 3.1, top: 1.6 });
    await t.until(() => t.has('slept'));
  },
};

export const CH3: PartDef[] = [ORCHARD, ARRIVE, NUMBER43, BORROWED, FIRST, SECOND, THIRD, DOCK, SUPPER, CLIMB, BACK, LEAK, NIGHT];
