/** How every place is dressed: which skin it wears, what is painted on its floor, and what stands around that no script needs.
 *  Coordinates in `paint` are metres (a tile is 2, and tile 0,0 has its middle at 0,0), those in `more` are tiles. */
import type { More } from './Grid';
import type { Painter } from './look';

export interface Dress { skin: string; paint?: (p: Painter) => void; more?: More[] }
const T = 2;
/** Parking bays: a row of white lines, some of them worn away. */
const bays = (p: Painter, c: number, r: number, n: number, deep = 2, first = 1): void => { for (let i = 0; i <= n; i++) p.line([[c * T - 1 + i * T * 1.3, r * T - 1], [c * T - 1 + i * T * 1.3, r * T - 1 + deep * T]], '#d8d4c8', 0.11, 0.5 + p.rnd() * 0.3); for (let i = 0; i < n; i++) p.text(String(first + i), c * T - 1 + (i + 0.5) * T * 1.3, r * T - 1 + deep * T - 0.5, 0.6, '#d8d4c8', 0.5); p.rub(c * T - 1, r * T - 1, n * T * 1.3, deep * T, n * 5); };
const tracks = (p: Painter, pts: [number, number][], w = 1.4): void => { for (const s of [-w / 2, w / 2]) { const l = pts.map(([x, y]) => [x * T + s, y * T + s * 0.4]) as [number, number][]; p.line(l, p.s.dirt, 0.26, 0.13); p.line(l, p.s.dirt, 0.2, 0.2, [0.07, 0.06]); } };
const oil = (p: Painter, ...at: [number, number][]): void => { for (const [c, r] of at) { p.blob(c * T, r * T, 0.5 + p.rnd() * 0.4, 'rgba(8,8,10,.55)'); p.spot(c * T, r * T, 1.3, '#08080a', 0.4); } };

const market: Dress = {
  skin: 'market',
  paint(p) {
    // a gutter down the middle, chalk, and wires to everybody who pays for current
    for (let c = 6; c < 20; c++) if (c % 3 !== 2) p.grate(c * T - 1, 15.4, 2, 0.5);
    p.rug(41, 2.6, 6.5, 3.6, '#6a2f35', '#c79a5a'); p.rug(46.2, 15.6, 3, 2.2, '#2f5a5e', '#d8c9a0'); p.rug(9, 4.4, 2.6, 1.6, '#7a4a2a', '#d9b46a');
    p.cable(2.6, 2.4, 10, 1.2); p.cable(10, 1.4, 18, 1.4, '#7a2a24'); p.cable(2.6, 2.6, 8, 17.2, '#2a5a6a'); p.cable(8, 17.4, 18, 17.2); p.cable(18, 1.6, 20, 11, '#c79a1c', 0.04); p.cable(20, 11, 27, 9.4); p.cable(27, 9.4, 46, 17.6, '#7a2a24');
    p.text('LOW ROW', 6.4, 20.4, 0.9, '#e0d8c4', 0.55, -0.06); p.line([[9.2, 20.6], [5, 20.2], [4.4, 18.9]], '#e0d8c4', 0.1, 0.55); p.line([[4, 19.5], [4.4, 18.8], [5.1, 19.3]], '#e0d8c4', 0.1, 0.55);
    for (const [x, y] of [[22, 13], [30, 14.4], [15, 21.5], [34, 21]]) p.puddle(x, y, 1.1);
    oil(p, [8, 12.4], [19, 6]);
  },
  more: [
    ['bulbs', 4, 4, { flat: true, to: [11, 1], y: 3.9 }], ['bulbs', 4, 5, { flat: true, to: [14, 5], y: 3.9 }], ['bulbs', 14, 5, { flat: true, to: [21, 4], y: 3.9 }], ['bulbs', 4, 11, { flat: true, to: [12, 9], y: 3.8, tones: ['#ff8f7a', '#ffd48a', '#7fd8c8'] }], ['bulbs', 12, 9, { flat: true, to: [20, 11], y: 3.8, tones: ['#ff8f7a', '#ffd48a', '#7fd8c8'] }],
    ['crates', 6, 1], ['produce', 7, 1], ['buckets', 10, 1], ['produce', 11, 1], ['crates', 12, 1], ['shutter', 13, 1, { w: 2, wide: 2, text: 'BACK SOON' }], ['pots', 16, 1], ['stools', 7, 3], ['easel', 4, 2, { text: 'NOODLES', sub: '4 BATTERIES' }],
    ['crates', 1, 5], ['buckets', 1, 6], ['reel', 1, 8], ['pallet', 1, 11, { load: 'boxes' }], ['bags', 1, 13], ['bags', 2, 13], ['fishboxes', 5, 9], ['fishboxes', 6, 9], ['crates', 5, 10],
    ['produce', 11, 9], ['shutter', 12, 10, { w: 2, wide: 2, text: 'SOLD OUT', ink: '#d9a53a' }], ['stools', 11, 6], ['candles', 10, 4, { flat: true, y: 0.82, z: 0.1 }], ['candles', 9, 5, { flat: true, y: 0.82 }],
    ['pallet', 17, 13, { load: 'sacks' }], ['pallet', 18, 13, { load: 'wrap' }], ['generator', 13, 13], ['jerrycans', 14, 13], ['tires', 6, 13], ['bike', 19, 9, { flat: true }],
    ['sofa2', 22, 1, { w: 2, color: '#4a5a4a' }], ['heater', 24, 1], ['filing', 26, 3, { open: true }], ['pots', 26, 5], ['washing', 23, 13, { w: 3, wide: 3 }], ['crates', 26, 8], ['stools', 25, 10], ['trolley', 26, 11], ['reel', 19, 7],
  ],
};
const ward: Dress = {
  skin: 'ward',
  paint(p) {
    for (const [x, y] of [[8, 6], [38, 6], [12, 16.4], [24, 16.4], [36, 16.4], [24, 24], [6, 24], [40, 24]]) p.light(x, y, 5.5, '#eaf6ff', 0.42);
    // lines on the floor to follow, the way hospitals do it
    for (const [i, c] of ['#c8605a', '#d9a53a', '#3f8a88'].entries()) { p.line([[1.2, 16.6 + i * 0.22], [44.8, 16.6 + i * 0.22]], c, 0.15, 0.75); }
    p.line([[8.2, 16.6], [8.2, 4]], '#c8605a', 0.15, 0.75); p.line([[38, 16.6], [38, 4]], '#c8605a', 0.15, 0.75); p.line([[24.4, 16.8], [24.4, 26]], '#d9a53a', 0.15, 0.75); p.line([[39.6, 17], [39.6, 24]], '#3f8a88', 0.15, 0.75);
    p.text('WARD A', 13, 15.9, 0.55, '#8c3a36', 0.7); p.text('LOADING', 33, 15.9, 0.55, '#2a5f5e', 0.7);
    for (const c of [1, 5, 15, 19]) { p.box(c * T - 0.95, 0.9, 3.4, 3.6, '#7fa0a0', 0.22); p.line([[c * T - 0.95, 4.5], [c * T + 2.45, 4.5]], '#5f8f92', 0.07, 0.6, [0.3, 0.2]); }
    p.hazard(37.4, 25.2, 4.4, 0.4, 0.8); p.cable(36, 16.6, 30, 9, '#c8762c', 0.07); p.cable(30, 9, 14, 8.6, '#c8762c', 0.07); p.cable(36, 16.8, 40, 10, '#c8762c', 0.07); p.cable(14, 8.6, 4, 5, '#c8762c', 0.07);
    for (let i = 0; i < 26; i++) p.line([[4 + p.rnd() * 38, 13.6 + p.rnd() * 5], [4 + p.rnd() * 38, 13.6 + p.rnd() * 5]].map(([x, y], k, l) => (k ? [l[0][0] + (x - 23) * 0.06, y * 0.04 + l[0][1] * 0.96] : [x, y])) as [number, number][], '#3a4a4e', 0.05, 0.3);
  },
  more: [
    ['curtain', 2, 1, {}], ['curtain', 6, 1, {}], ['curtain', 16, 1, {}], ['curtain', 20, 1, {}], ['medcart', 8, 2, { turn: -1.4 }], ['wheelchair', 1, 3], ['bed', 3, 5], ['bed', 6, 5], ['curtain', 5, 5], ['bed', 17, 5], ['bed', 20, 5], ['curtain', 18, 5], ['medcart', 22, 3, { turn: -1.5 }],
    ['lantern', 4, 3, { flat: true }], ['lantern', 18, 3, { flat: true }], ['bench2', 10, 1, { w: 2 }], ['cooler', 13, 1], ['filing', 12, 1],
    ['counter', 6, 8, { w: 4, text: 'NURSES' }], ['workdesk', 7, 7], ['wheelchair', 1, 9], ['bench2', 13, 7, { w: 2, color: '#6a7f8a' }], ['bench2', 21, 9, { w: 1 }], ['cooler', 12, 7], ['medcart', 16, 7],
    ['filing', 1, 14], ['workdesk', 5, 11], ['pallet', 7, 14, { load: 'boxes' }], ['crates', 1, 11], ['lantern', 3, 14, { flat: true }],
    ['sofa2', 9, 11, { w: 2, color: '#4f6f78' }], ['cooler', 15, 11], ['pots', 9, 14], ['lantern', 11, 14, { flat: true }], ['pallet', 18, 14, { load: 'wrap' }], ['pallet', 21, 11, { load: 'boxes' }], ['jerrycans', 18, 11],
  ],
};
const lot: Dress = {
  skin: 'lot',
  paint(p) {
    for (const [c, r, k] of [[4,4,0.8],[14,5,0.9],[25,3,1],[5,14,0.8],[14,13,0.7],[24,14,0.9]]) p.light(c * T, r * T, 8, '#ffb060', k);
    bays(p, 1, 1, 6, 2, 101); bays(p, 10, 1, 7, 2, 107); bays(p, 1, 8, 3, 2, 120); bays(p, 10, 15, 14, 2, 130);
    for (const [c, r, w] of [[8, 3, 3], [8, 12, 3], [18, 4, 3], [18, 12, 3]]) p.hazard(c * T + 0.2, r * T - 1, 0.5, w * 0.7);
    tracks(p, [[2, 13], [6, 12.4], [12, 12], [20, 11], [27, 8]]); tracks(p, [[24, 6], [23, 4.4], [21, 3.6], [12, 4.6]]); oil(p, [3, 3], [14, 4.6], [24, 11], [12, 9], [5, 10.4]);
    p.text('TOW', 42.6, 11.6, 1.3, '#d8a531', 0.5); p.text('AWAY', 42.6, 13, 1.3, '#d8a531', 0.5); p.text('EXIT', 53, 9.6, 1, '#d8d4c8', 0.5); p.line([[55.4, 9.6], [57, 9.6]], '#d8d4c8', 0.16, 0.5);
    p.grate(28, 12, 2, 0.6); p.grate(44, 23.6, 2, 0.6);
  },
  more: [
    ['car', 10, 1, { w: 2 }], ['car', 15, 1, { w: 2, wreck: true, color: '#5a6a72' }], ['flood', 9 + 9, 6, {}], ['tires', 8, 1], ['tires', 8, 5], ['flood', 1, 6], ['dumpster', 5, 6, { w: 2 }], ['car', 1, 8, { w: 2, color: '#8d8a80' }], ['car', 1, 10, { w: 2, wreck: true, color: '#6a3a34' }], ['bags', 8, 12], ['pallet', 8, 8],
    ['car', 10, 16, { w: 2, color: '#a5672a' }], ['car', 14, 16, { w: 2 }], ['car', 20, 16, { w: 2, color: '#35507c' }], ['car', 24, 16, { w: 2, wreck: true, color: '#8a8f88' }], ['flood', 28, 16], ['jersey', 20, 12, {}], ['jersey', 10, 6], ['reel', 17, 8], ['pallet', 10, 10, { load: 'wrap' }],
    ['booth', 22, 5, { w: 2, text: 'IMPOUND' }], ['flood', 28, 1], ['jersey', 28, 3, { turn: 1.57 }], ['jersey', 28, 4, { turn: 1.57 }], ['tires', 20, 1], ['portaloo', 28, 8], ['generator', 26, 8], ['jerrycans', 25, 8], ['tires', 28, 12],
  ],
};
const ship: Dress = {
  skin: 'ship',
  paint(p) {
    for (const [c, r] of [[4, 6], [15, 6], [25, 6], [4, 12], [15, 12], [25, 12]]) { p.hazard(c * T - 1, r * T - 1.7, 2, 0.4); p.hazard(c * T - 1, r * T + 1.3, 2, 0.4); }
    for (const [i, [c, r]] of [[5, 3], [15, 3], [25, 3], [5, 9], [15, 9], [25, 9], [5, 15], [15, 15], [25, 15]].entries()) p.text(`${'ABC'[Math.floor(i / 3)]}${(i % 3) + 1}`, c * T, r * T + 1, 1.7, '#d8c9a0', 0.24);
    for (const c of [1.2, 11.2, 21.2]) for (const r of [1, 7, 13]) p.line([[c * T, r * T], [c * T + 15.4, r * T], [c * T + 15.4, r * T + 7.8], [c * T, r * T + 7.8], [c * T, r * T]], '#c79a1c', 0.1, 0.3);
    for (const [c, r] of [[18, 4], [24, 10], [10, 9], [20, 9]]) { p.spot(c * T, r * T, 3, '#dff0fa', 0.35); p.puddle(c * T + 1.4, r * T + 1.2, 0.8); }
    oil(p, [22.6, 2], [14, 8]); p.grate(8, 7, 2, 0.6); p.grate(28, 19, 2, 0.6);
  },
  more: [
    ['lockers', 1, 1], ['lockers', 5, 1], ['lockers', 6, 1], ['hammock', 5, 5, { w: 2 }], ['cargo', 1, 5], ['toolbox', 9, 5, { flat: true }], ['cargo', 12, 1], ['cargo', 13, 1], ['cargo', 18, 1], ['fishboxes', 11, 5], ['fishboxes', 12, 5], ['spool', 19, 1, { flat: true }],
    ['machine', 21, 1, { w: 2 }], ['reel', 29, 1], ['toolbox', 23, 2, { flat: true }], ['cargo', 29, 5], ['pallet', 21, 5, { load: 'sacks' }], ['lockers', 1, 7], ['cargo', 6, 7], ['cargo', 9, 11], ['fishboxes', 2, 11], ['pallet', 11, 7, { load: 'wrap' }], ['pallet', 12, 7, { load: 'boxes' }], ['machine', 17, 7, { w: 2, color: '#6a7480' }], ['spool', 11, 11, { flat: true }],
    ['fishboxes', 28, 7], ['fishboxes', 29, 7], ['fishboxes', 21, 7], ['cargo', 29, 11], ['hammock', 6, 13, { w: 2 }], ['lockers', 1, 13], ['reel', 1, 17], ['cargo', 8, 17], ['pallet', 11, 13, { load: 'sacks' }], ['pallet', 18, 13, { load: 'boxes' }], ['cargo', 18, 17], ['cargo', 21, 13], ['machine', 28, 13, { w: 2, color: '#7a6448' }], ['spool', 21, 17, { flat: true }],
  ],
};
const yard: Dress = {
  skin: 'yard',
  paint(p) {
    tracks(p, [[3, 3], [6, 5.4], [12, 6.4]]); oil(p, [3, 3.6], [3, 7], [9, 5.4]); p.hazard(22.6, 6.6, 2.8, 0.3); p.hazard(22.6, 9.1, 2.8, 0.3);
    p.box(12.6, 4.6, 4.8, 4.8, '#6c737a', 0.5); p.line([[12.6, 4.6], [17.4, 4.6], [17.4, 9.4], [12.6, 9.4], [12.6, 4.6]], '#c79a1c', 0.12, 0.6); p.cable(13, 9, 2, 15.6); p.cable(17, 6, 24, 8, '#7a2a24');
    p.text('PUMP 3', 15, 11, 0.9, '#d8d4c8', 0.45); p.grate(18, 14, 2.4, 0.6); for (const [x, y] of [[21, 4.4], [10, 13.6], [19.6, 11.4]]) p.puddle(x, y, 1.3);
  },
  more: [['pallet', 5, 1, { load: 'wrap' }], ['reel', 6, 1], ['flood', 14, 1, { size: 7 }], ['tires', 1, 4], ['bags', 14, 8], ['pallet', 13, 8, { load: 'sacks' }], ['jersey', 5, 8], ['jersey', 6, 8], ['jerrycans', 1, 5]],
};
const drain: Dress = {
  skin: 'drain',
  paint(p) {
    p.hazard(5, 33, 14, 0.4); for (const x of [5, 6.4]) p.line([[x + 6.2, 34], [x + 6.2, 45]], p.s.dirt, 0.4, 0.3); p.text('4', 12, 39, 2.6, '#d6a531', 0.3); p.cable(12, 2, 6.4, 9.4); p.cable(12, 2, 17, 9, '#7a2a24'); p.puddle(4, 38, 1.2); p.puddle(20, 42, 1.4); p.puddle(12, 7, 1);
  },
  more: [['tires', 1, 22], ['pallet', 11, 22, { load: 'sacks' }], ['buckets', 1, 17], ['reel', 11, 17], ['toolbox', 8, 12, { flat: true }], ['reel', 4, 4], ['lantern', 7, 4, { flat: true }], ['lantern', 11, 20, { flat: true }]],
};
const low: Dress = {
  skin: 'low',
  paint(p) {
    p.line([[1, 26], [15, 26]], '#2a3a40', 0.5, 0.5); for (const [x, y] of [[8, 8], [22, 17.4], [34, 8.6], [36, 24], [52, 17.6], [8, 21]]) p.grate(x, y, 1.8, 0.6);
    for (const [x, y] of [[5, 4], [21, 8], [40, 5], [30, 17], [44, 24.4], [12, 26.6], [52, 7]]) { p.puddle(x, y, 1.5); p.puddle(x + 1.6, y + 0.6, 0.9); }
    p.text('A', 3, 9, 1.4, '#c9c2ae', 0.3); p.text('B', 20, 4.4, 1.4, '#c9c2ae', 0.3); p.text('C', 34, 4.6, 1.4, '#c9c2ae', 0.3); p.hazard(49, 13.6, 6, 0.4); p.cable(3.6, 16, 15, 16.4); p.cable(22, 12, 24, 17, '#c79a1c'); p.cable(34, 26, 30, 22);
    for (let i = 0; i < 40; i++) p.spot(p.rnd() * p.W, p.rnd() * p.H, 0.5 + p.rnd(), '#31422e', 0.25);
  },
  more: [
    ['shutter', 6, 1, { w: 2, wide: 2, text: 'GONE HOME' }], ['fishboxes', 1, 5], ['crates', 7, 5], ['buckets', 5, 4], ['fishboxes', 9, 1], ['fishboxes', 10, 1], ['shutter', 12, 1, { w: 2, wide: 2, text: 'CLOSED' }], ['pallet', 14, 5, { load: 'sacks' }], ['reel', 9, 5], ['lockers', 18, 1], ['lockers', 21, 1], ['cargo', 22, 5], ['fishboxes', 16, 5], ['cargo', 24, 5], ['reel', 24, 3], ['fishboxes', 24, 1], ['lockers', 28, 1],
    ['washing', 5, 7, { w: 3, wide: 3 }], ['bike', 7, 10, { flat: true }], ['bags', 1, 11], ['pots', 7, 11], ['fishboxes', 9, 9], ['fishboxes', 9, 10], ['stools', 12, 8], ['candles', 13, 9, { flat: true }], ['cargo', 22, 7], ['pallet', 22, 10], ['sofa2', 1, 14, { w: 2, color: '#4a5a66' }], ['heater', 3, 13], ['crates', 7, 12], ['cargo', 9, 12], ['fishboxes', 13, 14], ['reel', 9, 14], ['trolley', 22, 14], ['tires', 15, 14], ['pallet', 22, 12, { load: 'boxes' }], ['cargo', 24, 7], ['jerrycans', 28, 11],
    ['bulbs', 1, 2, { flat: true, to: [7, 3], y: 3.2 }], ['bulbs', 16, 2, { flat: true, to: [22, 3], y: 3.2, tones: ['#8fe0ff', '#ffd48a'] }], ['bulbs', 9, 9, { flat: true, to: [18, 8], y: 3.2 }], ['bulbs', 15, 11, { flat: true, to: [22, 13], y: 3.2, tones: ['#ff9f7a', '#ffd48a'] }], ['lantern', 26, 5, { flat: true }], ['lantern', 11, 13, { flat: true }],
  ],
};
const sub: Dress = {
  skin: 'sub',
  paint(p) {
    for (const [c, r, k] of [[6,5,0.7],[15,6,0.8],[26,5,0.8],[5,13,0.9],[15,13,0.8],[26,13,0.8]]) p.light(c * T, r * T, 8, '#ffb060', k);
    const pad = (c: number, r: number, w: number, h: number): void => { p.box(c * T - 1.2, r * T - 1.2, w * T + 0.4, h * T + 0.4, '#8b8f90', 0.85); p.box(c * T - 1.2, r * T + h * T - 0.95, w * T + 0.4, 0.15, '#2a2d30', 0.5); };
    for (const [c, r] of [[2, 2], [8, 2], [9, 4], [8, 8], [2, 11], [5, 11], [12, 11], [15, 11], [18, 11], [23, 11], [28, 11], [24, 7], [27, 7]]) { pad(c, r, 1, 1); p.line([[c * T - 1.2, r * T + 1.2], [c * T + 1.2, r * T + 1.2]], '#d6a531', 0.12, 0.8); }
    pad(12, 2, 2, 1); pad(16, 2, 2, 1); pad(12, 4, 2, 1); pad(16, 4, 2, 1); pad(24, 2, 2, 2);
    // cable trenches with steel lids
    for (const [x, y, X, Y] of [[2, 6.2, 19, 6.2], [22, 6.2, 39, 6.2], [4, 25, 18, 25], [22, 25, 38, 25], [42, 25, 60, 25], [30, 7, 30, 16], [48, 9, 48, 13]]) { p.line([[x, y], [X, Y]], '#4d5257', 0.8, 1); p.line([[x, y], [X, Y]], '#7d848a', 0.62, 1, [0.9, 0.06]); }
    for (const [x, y] of [[10, 11.2], [30, 17.4], [46, 17.4], [20.2, 24], [40.2, 24]]) p.hazard(x - 1, y - 0.2, 2, 0.4);
    p.text('66 KV', 14, 9.6, 1, '#d6a531', 0.5); p.text('KEEP CLEAR', 50, 9.6, 0.9, '#d6a531', 0.5); tracks(p, [[3, 28], [9, 27.4], [17, 24.4], [30, 24], [44, 24], [58, 27]]);
  },
  more: [
    ['flood', 1, 1], ['flood', 19, 1], ['flood', 30, 1], ['flood', 9, 15], ['flood', 30, 15], ['flood', 11, 8], ['machine', 5, 1, { w: 2, color: '#6d7a80' }], ['machine', 6, 7, { w: 2, color: '#6d7a80' }], ['booth', 2, 15, { w: 2, text: 'STATION 9' }], ['reel', 28, 15], ['reel', 1, 4], ['generator', 22, 15], ['jerrycans', 23, 15],
    ['jersey', 11, 13, { turn: 1.57 }], ['pallet', 29, 8, { load: 'wrap' }], ['pallet', 15, 15, { load: 'boxes' }], ['reel', 13, 15], ['toolbox', 13, 8, { flat: true }], ['machine', 27, 1, { w: 2, color: '#7a7d70' }], ['spool', 9, 9, { flat: true }], ['tires', 21, 8], ['pallet', 8, 13], ['car', 5, 13, { w: 2, color: '#c9c4b4' }],
  ],
};
const flats: Dress = {
  skin: 'flats',
  paint(p) {
    p.rug(1.4, 3, 6.6, 4.6, '#6a3a3a', '#d8b87a'); p.rug(15, 23.4, 4, 2.2, '#3f5a5e', '#d8c9a0'); p.rug(41, 16.6, 5, 3.4, '#5a4a6a', '#d9b46a');
    for (const [x, y] of [[14, 0.6], [20, 0.6], [28, 0.6], [3, 13.4], [9, 13.4], [40, 13.2], [46, 13.2]]) { p.box(x, y, 1.3, 0.7, '#4a3f34', 0.95); p.line([[x + 0.1, y + 0.1], [x + 1.2, y + 0.1], [x + 1.2, y + 0.6], [x + 0.1, y + 0.6], [x + 0.1, y + 0.1]], '#8a7a5a', 0.04, 0.8); }
    // somebody's children
    for (let i = 0; i < 6; i++) { p.line([[24 + i * 0.9, 24.4], [24.9 + i * 0.9, 24.4], [24.9 + i * 0.9, 25.3], [24 + i * 0.9, 25.3], [24 + i * 0.9, 24.4]], '#e8e2d0', 0.06, 0.6); p.text(String(i + 1), 24.45 + i * 0.9, 24.87, 0.55, i % 2 ? '#e8a0a8' : '#a0d0e0', 0.7); }
    p.text('11', 30, 11, 2.2, '#efe6d2', 0.16); p.cable(18, 4.4, 32, 11); p.cable(32, 11, 46, 15.4, '#c8762c', 0.06); p.puddle(18, 6.4, 0.9);
    p.line([[16, 26], [18, 16], [34, 9], [40, 8.4]], '#efe6d2', 1.3, 0.05);
  },
  more: [
    ['sofa2', 1, 5, { w: 2, color: '#7a5a3a' }], ['heater', 1, 1], ['pots', 2, 1], ['pots', 5, 1], ['shelf', 3, 1], ['bed', 5, 5], ['candles', 2, 3, { flat: true }], ['bike', 7, 1, { flat: true }], ['washing', 11, 1, { w: 3, wide: 3 }], ['pots', 17, 1], ['pots', 7, 6], ['buckets', 9, 3], ['trolley', 17, 6], ['bags', 17, 5], ['stools', 12, 5], ['pots', 1, 7], ['sofa2', 1, 14, { w: 2, color: '#5a4a5e' }], ['stools', 5, 12], ['crates', 17, 14], ['bike', 16, 14, { flat: true }], ['pots', 11, 14], ['shelf', 17, 8],
    ['crates', 19, 1], ['bags', 26, 5], ['washing', 20, 5, { w: 3, wide: 3 }], ['pallet', 26, 1, { load: 'boxes' }], ['trolley', 22, 1], ['pots', 26, 7], ['sofa2', 19, 14, { w: 2, color: '#6a4a3a' }], ['bike', 19, 7, { flat: true }], ['generator', 26, 14], ['lantern', 22, 10, { flat: true }], ['lantern', 15, 3, { flat: true }], ['lantern', 7, 11, { flat: true }], ['lantern', 14, 11, { flat: true }], ['bulbs', 7, 4, { flat: true, to: [17, 4], y: 3 }], ['bulbs', 1, 9, { flat: true, to: [17, 11], y: 3.2, tones: ['#ff8f7a', '#ffd48a', '#8fe0c8'] }],
  ],
};
const cold: Dress = {
  skin: 'cold',
  paint(p) {
    for (const [y, t] of [[5, 'A'], [15, 'B'], [24, 'C'], [32, 'D']] as const) { p.line([[1, y], [57, y]], '#2f9fd0', 0.12, 0.55); for (const x of [8, 28, 48]) p.text(t, x, y + 1.6, 1.5, '#2f7fa8', 0.35); }
    for (let i = 0; i < 26; i++) p.spot(p.rnd() * p.W, p.rnd() * p.H, 0.8 + p.rnd() * 1.6, '#ffffff', 0.25);
    p.hazard(35, 19, 2, 0.4); p.hazard(23, 10.6, 2, 0.4); p.cable(20, 12, 24, 15.6, '#2f7fc0', 0.07); p.cable(42, 2, 48, 6, '#2f7fc0', 0.07); p.cable(48, 6, 52, 12, '#d9a53a', 0.05); p.cable(28, 18, 20, 13, '#1b1c1f', 0.06);
    for (const [x, y] of [[12, 4], [36, 5], [30, 14], [46, 14], [10, 24], [40, 32], [20, 33]]) p.light(x, y, 6, '#bfe6ff', 0.45);
  },
  more: [
    ['pallet', 5, 1, { load: 'wrap' }], ['pallet', 14, 1, { load: 'boxes' }], ['reel', 22, 1, { color: '#2f6fa0' }], ['workdesk', 7, 3], ['toolbox', 10, 3, { flat: true }], ['cooler', 26, 4], ['medcart', 18, 4], ['frost', 20, 2, { flat: true }], ['pallet', 1, 6, { load: 'boxes' }], ['medcart', 5, 6], ['reel', 14, 9, { color: '#2f6fa0' }], ['workdesk', 24, 9], ['pallet', 20, 9, { load: 'wrap' }], ['frost', 9, 9, { flat: true }], ['frost', 26, 7, { flat: true }],
    ['workdesk', 1, 11], ['medcart', 12, 13], ['pallet', 14, 11, { load: 'boxes' }], ['cooler', 21, 11], ['reel', 28, 11, { color: '#d9a53a' }], ['filing', 5, 15], ['bench2', 18, 17, { w: 2 }], ['counter', 14, 17, { w: 3, text: 'VISITORS', color: '#b4c4cc' }], ['bench2', 22, 17, { w: 3 }], ['stanchion', 9, 17, { w: 2, n: 2 }], ['pots', 1, 17], ['frost', 11, 15, { flat: true }],
  ],
};
const dock: Dress = {
  skin: 'wharf',
  paint(p) {
    for (const [c, r, k] of [[4,3,0.9],[14,3,0.9],[9,7,0.8]]) p.light(c * T, r * T, 8, '#ffb060', k);
    p.hazard(1, 0.9, 35, 0.4); for (const [i, c] of [4, 9, 14].entries()) { p.line([[c * T - 3, 1.4], [c * T - 3, 7]], '#d6a531', 0.14, 0.7); p.line([[c * T + 3, 1.4], [c * T + 3, 7]], '#d6a531', 0.14, 0.7); p.text(`BAY ${i + 1}`, c * T, 6.4, 1, '#d8d4c8', 0.45); }
    tracks(p, [[4, 1.4], [5, 4], [9, 6], [16, 6.4]]); tracks(p, [[14, 1.4], [13, 4], [8, 6.6]]); oil(p, [7, 5.4], [12, 3.6]); for (const [x, y] of [[26, 11], [6, 10.6], [31, 7]]) p.puddle(x, y, 1.4); p.grate(17, 9.4, 3, 0.6);
  },
  more: [['forklift', 3, 1, { w: 2 }], ['pallet', 6, 1, { load: 'wrap' }], ['pallet', 11, 1, { load: 'wrap' }], ['pallet', 12, 1, { load: 'boxes' }], ['dumpster', 16, 1, { w: 2 }], ['reel', 18, 8], ['bags', 1, 8], ['pallet', 17, 8, { load: 'sacks' }], ['jersey', 3, 8], ['jersey', 4, 8], ['tires', 18, 5], ['flood', 9, 8]],
};
const rails = (p: Painter, y: number): void => { for (const s of [-0.72, 0.72]) { p.line([[-1, y + s], [p.W, y + s]], '#1a1d21', 0.34, 0.9); p.line([[-1, y + s], [p.W, y + s]], '#8d949c', 0.1, 0.95); } p.line([[-1, y], [p.W, y]], p.s.dirt, 1, 0.3); };
const gate: Dress = {
  skin: 'port',
  paint(p) {
    for (const [c, r, k] of [[9,4,0.7],[20,8,0.7],[26,3,0.8],[5,10,0.7],[15,11,0.6]]) p.light(c * T, r * T, 8, '#ffb060', k);
    rails(p, 21.2); p.line([[1, 13.6], [57, 13.6]], '#d8d4c8', 0.14, 0.5, [2, 1.4]); p.text('GATE 4', 46, 7.2, 1.5, '#d8d4c8', 0.4); p.line([[52, 7.2], [55, 7.2]], '#d8d4c8', 0.2, 0.4);
    p.text('DAY 9', 17, 17.4, 1.7, '#e8e2d0', 0.5, -0.05); p.text('8', 15.9, 19.2, 0.9, '#e8e2d0', 0.25); p.text('WE ALSO HAVE DAY 9', 42, 16.4, 0.9, '#bfe6ff', 0.45); p.line([[31, 5], [31, 19]], '#e8e2d0', 0.16, 0.5, [0.5, 0.4]);
    tracks(p, [[27, 5], [20, 4.4], [8, 4], [2, 3.4]]); oil(p, [21, 11], [10, 8.6]); for (const [x, y] of [[14, 12], [33, 11], [46, 18], [6, 16]]) { p.puddle(x, y, 1.5); p.puddle(x + 1.7, y + 0.4, 0.9); } p.spot(10, 8, 3, '#0c0a09', 0.45);
  },
  more: [
    ['flood', 3, 1], ['flood', 16, 1], ['flood', 27, 1], ['stools', 4, 3], ['stools', 7, 4], ['crates', 2, 3], ['easel', 9, 7, { text: 'STRIKE', sub: 'DAY 9' }], ['easel', 19, 7, { text: 'STRIKE', sub: 'DAY 9, TOO' }], ['tires', 1, 6], ['portaloo', 28, 8], ['dumpster', 26, 12, { w: 2, color: '#35507c' }], ['reel', 5, 12], ['pallet', 9, 12, { load: 'sacks' }], ['pallet', 10, 12, { load: 'wrap' }], ['forklift', 23, 11, { w: 2 }], ['generator', 1, 12], ['jerrycans', 2, 11], ['jersey', 13, 12], ['jersey', 14, 12], ['jersey', 15, 12], ['trolley', 7, 8], ['pallet', 25, 3, { load: 'boxes' }], ['pallet', 12, 2], ['spool', 17, 12, { flat: true }], ['hydrant', 28, 5], ['cooler', 11, 6],
    ['bulbs', 3, 12, { flat: true, to: [7, 9], y: 3 }], ['lantern', 8, 6, { flat: true }],
  ],
};
const stack: Dress = {
  skin: 'port',
  paint(p) {
    for (const [c, r, k] of [[4,4,0.8],[12,9,0.8],[5,13.5,0.7],[23,3,0.9],[27,13,0.9],[20,16,0.7]]) p.light(c * T, r * T, 8, '#ffb060', k);
    for (const [r, t] of [[2.6, '12'], [8.4, '11'], [13.4, '10'], [16.6, '9']] as const) { p.text(`ROW ${t}`, 15, r * T, 1.5, '#d8d4c8', 0.38); p.line([[1, r * T + 1.4], [30, r * T + 1.4]], '#d6a531', 0.12, 0.45, [1.4, 0.8]); }
    for (const c of [20, 25]) p.line([[c * T - 1.4, 6.6], [c * T + 3.4, 6.6], [c * T + 3.4, 11.6], [c * T - 1.4, 11.6], [c * T - 1.4, 6.6]], '#d6a531', 0.14, 0.6);
    rails(p, 34.2); tracks(p, [[2, 16.6], [8, 16], [14, 13.6], [8, 11.4], [3, 11]]); tracks(p, [[18, 11], [22, 11.4], [29, 11]]); oil(p, [6, 11], [19, 8], [26, 14.6]); for (const [x, y] of [[8, 12], [40, 5], [54, 22], [24, 32], [44, 30]]) { p.puddle(x, y, 1.6); p.puddle(x + 1.6, y - 0.5, 1); }
  },
  more: [
    ['flood', 15, 1], ['flood', 17, 1], ['flood', 30, 1], ['flood', 30, 17], ['flood', 1, 17], ['flood', 15, 12], ['flood', 17, 10], ['pallet', 17, 17, { load: 'wrap' }], ['pallet', 18, 17, { load: 'boxes' }], ['reel', 17, 15], ['forklift', 27, 17, { w: 2 }], ['jersey', 17, 8], ['jersey', 18, 8], ['dumpster', 28, 10, { w: 2, color: '#5a6a4a' }], ['tires', 30, 14], ['tires', 23, 1], ['pallet', 28, 1, { load: 'sacks' }], ['generator', 22, 17], ['jerrycans', 23, 17], ['pallet', 7, 17, { load: 'sacks' }], ['reel', 5, 17], ['spool', 13, 13, { flat: true }], ['portaloo', 17, 13],
  ],
};
const cust: Dress = {
  skin: 'customs',
  paint(p) {
    p.rug(17, 9.4, 14, 1.6, '#2f5a44', '#c9b27a'); p.line([[14.6, 9.2], [33.4, 9.2]], '#c8344c', 0.16, 0.7); p.text('WAIT HERE', 24, 13.4, 0.8, '#c8344c', 0.55); p.line([[12, 18], [12, 13], [15, 13]], '#d6a531', 0.14, 0.5, [0.5, 0.3]); p.line([[33, 14], [38, 16], [40, 17.4]], '#2f8a5a', 0.16, 0.6, [0.6, 0.3]);
    for (const [x, y] of [[8, 5], [24, 4.6], [38, 6], [10, 15], [26, 17], [38, 15]]) p.light(x, y, 6.5, '#ffe6bc', 0.5);
    p.line([[12, 18], [18, 13], [24, 11.4], [30, 13], [39, 17]], '#ffffff', 1.5, 0.05);
  },
  more: [
    ['stanchion', 12, 6, { w: 3, n: 3 }], ['stanchion', 12, 8, { w: 3, n: 3 }], ['luggage', 16, 6], ['luggage', 4, 6], ['luggage', 9, 10], ['scanner', 3, 10, { w: 2 }], ['bench2', 12, 10, { w: 3, color: '#7a5a3c' }], ['filing', 20, 4], ['cooler', 21, 6], ['pots', 21, 10], ['pots', 1, 10], ['workdesk', 5, 3], ['luggage', 17, 10], ['trolley', 7, 8], ['easel', 6, 5, { text: 'NOW\nSERVING\n11' }], ['filing', 1, 4], ['pallet', 20, 8, { load: 'boxes' }], ['floorlamp', 7, 2], ['floorlamp', 16, 2],
  ],
};
const d14: Dress = {
  skin: 'wharf',
  paint(p) {
    for (const [c, r, k] of [[5,3,0.8],[15,4,0.7],[25,3,0.9],[4,12,0.9],[14,12,0.8],[24,12,0.8]]) p.light(c * T, r * T, 8, '#ffb060', k);
    p.text('14', 29, 10, 4.4, '#d8d4c8', 0.3); for (const [x, y, w] of [[1, 14.4, 16], [19, 14.4, 20], [41, 14.4, 16]]) p.hazard(x, y, w, 0.4); rails(p, 26.2);
    for (const [c, r] of [[9, 3], [20, 3], [9, 11], [20, 11]]) p.hazard(c * T - 0.4, r * T - 1, 0.6, 2); tracks(p, [[3, 7], [6, 6], [12, 5.6], [17, 6]]); oil(p, [6, 6], [15, 13], [25, 5.6]);
    for (const [x, y] of [[10, 5], [32, 12], [50, 9], [12, 27], [34, 28], [52, 27]]) { p.puddle(x, y, 1.6); p.puddle(x - 1.5, y + 0.6, 0.9); }
    // where the names are
    p.text('NO MORE', 4, 24.6, 0.7, '#e8e2d0', 0.6, -0.04); p.spot(3, 27, 2.4, '#3a2a14', 0.3);
  },
  more: [
    ['flood', 1, 1], ['flood', 8, 7], ['flood', 19, 1], ['flood', 28, 1], ['flood', 1, 15], ['flood', 18, 15], ['flood', 28, 15], ['pallet', 6, 1, { load: 'wrap' }], ['pallet', 7, 1, { load: 'boxes' }], ['forklift', 6, 4, { w: 2 }], ['reel', 1, 6], ['pallet', 1, 9, { load: 'sacks' }], ['tires', 7, 9], ['reel', 8, 15], ['candles', 2, 13, { flat: true }], ['candles', 1, 13, { flat: true }], ['pots', 1, 12], ['jersey', 10, 1], ['jersey', 11, 1], ['dumpster', 16, 1, { w: 2, color: '#6a3a34' }], ['cargo', 10, 7], ['cargo', 18, 9], ['reel', 10, 9], ['spool', 13, 13, { flat: true }], ['cargo', 10, 15], ['pallet', 18, 13, { load: 'boxes' }],
    ['tires', 27, 7], ['crates', 28, 7], ['pallet', 21, 1, { load: 'sacks' }], ['reel', 21, 7], ['portaloo', 28, 9], ['pallet', 21, 15, { load: 'wrap' }], ['generator', 25, 15], ['jerrycans', 26, 15],
  ],
};
const office: Dress = {
  skin: 'office',
  paint(p) {
    p.rug(3, 4, 14, 8.4, '#2f4a5e', '#c9b27a'); p.rug(25, 7.2, 16, 7, '#7a2f35', '#c9a45a'); p.rug(48.2, 12.4, 6, 4.4, '#2f4a5e', '#c9b27a'); p.line([[21, 10.8], [45, 10.8]], '#ffffff', 1.4, 0.05); p.cable(24, 2.4, 36, 2.6); p.cable(36, 2.6, 44, 5);
    for (const [x, y] of [[8, 5], [14, 14], [26, 4], [38, 4], [28, 15], [42, 15], [51, 8]]) p.light(x, y, 7, '#ffdca8', 0.75);
    for (let i = 0; i < 12; i++) p.box(22 + p.rnd() * 22, 4 + p.rnd() * 13, 0.22, 0.3, '#efe8d6', 0.8);
  },
  more: [
    ['bench2', 6, 9, { w: 2, color: '#6a4a3a' }], ['cooler', 9, 9], ['filing', 9, 6], ['pots', 1, 9], ['easel', 7, 2, { text: 'ALL ITEMS\nAPPROVED' }], ['floorlamp', 1, 2], ['floorlamp', 9, 2], ['workdesk', 11, 1], ['workdesk', 13, 1], ['workdesk', 15, 1, { dead: true }], ['workdesk', 18, 1], ['workdesk', 20, 1], ['filing', 22, 1, { open: true }], ['workdesk', 11, 9], ['workdesk', 14, 9, { dead: true }], ['workdesk', 17, 9], ['filing', 19, 9], ['cooler', 22, 9], ['pots', 21, 9], ['luggage', 22, 6], ['pots', 24, 9], ['floorlamp', 27, 9], ['filing', 24, 2], ['floorlamp', 27, 2],
  ],
};
const crane: Dress = {
  skin: 'crane',
  paint(p) {
    for (const [c, r, k] of [[5,4,0.8],[15,5,0.8],[25,4,0.8],[5,13,0.9],[15,13,0.7],[25,13,0.8]]) p.light(c * T, r * T, 8, '#ffb060', k);
    p.text('No. 11', 10, 25.4, 2, '#e8e2d0', 0.3); for (const [c, r] of [[4, 8], [15, 8], [25, 8]]) { p.hazard(c * T - 1, r * T - 1.7, 2, 0.4); p.hazard(c * T - 1, r * T + 1.3, 2, 0.4); }
    for (const c of [1.2, 11.2, 21.2]) for (const r of [1, 9]) p.line([[c * T, r * T], [c * T + 15.4, r * T], [c * T + 15.4, r * T + 11.6], [c * T, r * T + 11.6], [c * T, r * T]], '#d9822a', 0.12, 0.4);
    p.text('40 T', 50, 8.6, 1.6, '#e8e2d0', 0.3); p.text('HOIST', 30, 8.6, 1.6, '#e8e2d0', 0.3); oil(p, [6, 3], [18, 11], [25, 3], [14, 5]); p.cable(12, 3, 18, 14); p.cable(46, 4, 54, 4.6, '#c79a1c'); p.cable(28, 22, 34, 28, '#7a2a24'); for (const [x, y] of [[10, 9], [32, 25], [50, 24]]) p.puddle(x, y, 1.2); p.grate(6, 12, 2, 0.6); p.grate(44, 20, 2, 0.6);
  },
  more: [
    ['machine', 5, 1, { w: 2, color: '#a5672a' }], ['lockers', 8, 1], ['reel', 1, 7], ['cargo', 8, 7], ['toolbox', 6, 4, { flat: true }], ['spool', 7, 6, { flat: true }], ['lockers', 11, 1], ['machine', 15, 1, { w: 2, color: '#6d7a80' }], ['reel', 11, 7], ['cargo', 18, 7], ['toolbox', 16, 4, { flat: true }], ['machine', 25, 1, { w: 2, color: '#a5672a' }], ['lockers', 21, 1], ['cargo', 29, 7], ['pallet', 21, 7, { load: 'sacks' }], ['jerrycans', 22, 7],
    ['machine', 6, 9, { w: 2, color: '#6d7a80' }], ['pallet', 8, 15, { load: 'boxes' }], ['reel', 1, 15], ['lockers', 11, 9], ['machine', 17, 9, { w: 2, color: '#a5672a' }], ['cargo', 18, 15], ['pallet', 11, 15, { load: 'wrap' }], ['lockers', 21, 9], ['pallet', 29, 9, { load: 'wrap' }], ['cargo', 21, 15], ['reel', 29, 15], ['spool', 27, 15, { flat: true }], ['toolbox', 23, 12, { flat: true }],
  ],
};
const hold: Dress = {
  skin: 'hold',
  paint(p) {
    p.rug(3, 4.4, 6, 4, '#7a4a2a', '#d9b46a'); p.text('HOLD 3', 38, 8, 1.7, '#cfe8f4', 0.28); p.hazard(37, 11.2, 2, 0.4); p.hazard(37, 13.2, 2, 0.4);
    p.cable(14, 6, 6, 6.4, '#2f7fc0', 0.07); p.cable(14, 6.2, 22, 3, '#1b1c1f', 0.07); p.cable(14, 6.4, 10, 12, '#c79a1c', 0.05); p.cable(18, 12, 18, 19, '#2f7fc0', 0.07); for (let i = 0; i < 22; i++) p.spot(p.rnd() * p.W, p.rnd() * p.H, 0.7 + p.rnd() * 1.8, '#e8f6ff', 0.22);
    for (const [x, y] of [[34, 5], [46, 4], [34, 18], [46, 17], [24, 17]]) p.light(x, y, 5.5, '#9fdcff', 0.5); p.light(6, 6, 5, '#ffc078', 0.8); for (const [x, y] of [[40, 9], [36, 17.6], [20, 16.6]]) p.puddle(x, y, 1.4);
  },
  more: [
    ['hammock', 9, 4, { w: 2 }], ['stools', 5, 2], ['crates', 1, 4], ['lantern', 2, 5, { flat: true }], ['lantern', 6, 5, { flat: true }], ['pots', 1, 2], ['workdesk', 11, 2], ['reel', 13, 5, { color: '#2f6fa0' }], ['lockers', 17, 1], ['cargo', 23, 1], ['pallet', 16, 5, { load: 'wrap' }], ['cargo', 24, 5], ['frost', 21, 4, { flat: true }], ['frost', 18, 2, { flat: true }], ['cargo', 1, 7], ['pallet', 7, 10, { load: 'sacks' }], ['fishboxes', 16, 7], ['fishboxes', 17, 7], ['cargo', 24, 7], ['frost', 21, 9, { flat: true }], ['pallet', 14, 7, { load: 'boxes' }], ['toolbox', 10, 8, { flat: true }], ['reel', 16, 10],
  ],
};
const raid: Dress = {
  skin: 'wharf',
  paint(p) {
    for (const [c, r, k] of [[7,4,0.9],[18,4,0.9],[13,8,0.8],[24,8,0.7]]) p.light(c * T, r * T, 8, '#ffb060', k);
    p.hazard(-1, 20.6, 56, 0.5); rails(p, 9.4); p.text('BERTH 22', 28, 15, 2, '#d8d4c8', 0.32); p.line([[1, 12.6], [53, 12.6]], '#d6a531', 0.14, 0.5); tracks(p, [[3, 3], [9, 3.6], [18, 3.4], [25, 4]]); oil(p, [10, 5], [20, 8]);
    for (const [x, y] of [[9, 14], [22, 6], [40, 16], [47, 7]]) { p.puddle(x, y, 1.7); p.puddle(x + 1.8, y + 0.5, 1); }
  },
  more: [
    ['flood', 3, 1], ['flood', 16, 1], ['flood', 12, 1], ['pallet', 1, 10, { load: 'wrap' }], ['pallet', 2, 10, { load: 'boxes' }], ['pallet', 24, 10, { load: 'sacks' }], ['ropes', 7, 7, { flat: true }], ['ropes', 19, 7, { flat: true }], ['forklift', 4, 9, { w: 2 }], ['tires', 1, 5], ['tires', 26, 5], ['reel', 26, 8], ['jersey', 8, 10], ['jersey', 9, 10], ['jersey', 18, 10], ['jersey', 19, 10], ['cargo', 22, 10], ['generator', 26, 10], ['spool', 11, 7, { flat: true }], ['reel', 1, 8],
  ],
};
const home: Dress = {
  skin: 'home',
  paint(p) {
    p.rug(3.4, 6.2, 5.4, 4.2, '#8fb4ac', '#fbf3e2'); p.rug(16, 4.6, 4.4, 5, '#e8a88a', '#fbf3e2'); p.rug(27, 5.6, 5.4, 6, '#c9a45a', '#fbf3e2');
    // the sun comes in through every window, always at the same slant
    for (const x of [6, 18, 27.5, 34]) { p.line([[x - 0.3, 2], [x + 1.6, 5.4]], '#ffe2a8', 1.1, 0.3); p.light(x + 0.6, 3.4, 4.4, '#ffc878', 0.9); }
    p.light(6, 9, 6, '#ffcf90', 0.8); p.light(30, 10, 7, '#ffcf90', 0.7); p.light(18, 10, 6, '#ffcf90', 0.6);
  },
  more: [
    ['sunny', 6, 1, { flat: true }], ['sunny', 9, 1, { flat: true }], ['sunny', 14, 1, { flat: true }], ['sunny', 18, 1, { flat: true }],
    ['floorlamp', 8, 1], ['shelf', 10, 1], ['pots', 11, 6], ['sofa2', 8, 6, { w: 2, color: '#7fa39a' }], ['pots', 1, 7], ['shelf', 13, 1], ['floorlamp', 18, 1], ['bike', 13, 7, { flat: true, color: '#ffc83a' }], ['toolbox', 14, 2, { flat: true }], ['pots', 18, 7], ['chair', 13, 5], ['workdesk', 17, 1], ['pots', 6, 6],
  ],
};
/** The factory: pink guide lines on a pale floor, warm pools of light, everything wiped. */
const guide = (p: Painter, pts: [number, number][]): void => { const l = pts.map(([c, r]) => [c * T, r * T]) as [number, number][]; p.line(l, '#f08aa0', 0.34, 0.75); p.line(l, '#ffffff', 0.08, 0.8, [0.5, 0.5]); };
const pools = (p: Painter, at: [number, number][], color = '#fff0e4', k = 0.6): void => { for (const [c, r] of at) p.light(c * T, r * T, 6.5, color, k); };
/** A candy floor: every other square in a second color, from one tile to another. */
const candy = (p: Painter, c: number, r: number, w: number, h: number, color: string, a = 0.42): void => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((x + y) % 2) p.box((c + x) * T - 1, (r + y) * T - 1, T, T, color, a); };
/** A painted square on the floor where something belongs, with its name. */
const bay = (p: Painter, c: number, r: number, w: number, h: number, color: string, t = ''): void => { const x = c * T - 1, y = r * T - 1; p.box(x, y, w * T, h * T, color, 0.28); p.line([[x, y], [x + w * T, y], [x + w * T, y + h * T], [x, y + h * T], [x, y]], '#ffffff', 0.1, 0.6); if (t) p.text(t, x + w * T / 2, y + h * T - 0.45, 0.5, '#ffffff', 0.7); };
const works1: Dress = {
  skin: 'works',
  paint(p) {
    candy(p, 1, 15, 19, 4, '#e8b4c0'); candy(p, 22, 1, 7, 8, '#e8d0a0'); for (const r of [4, 8, 12]) bay(p, 2, r - 1, 17, 3, '#d88a9c');
    guide(p, [[10, 18], [10, 13.4], [19, 13.4], [19, 5], [27, 5]]);
    for (const [r, n] of [[4, '3'], [8, '2'], [12, '1']] as const) { p.hazard(5, r * T - 1.5, 30, 0.24, 0.6, '#f0a8b8', '#ffffff'); p.hazard(5, r * T + 1.26, 30, 0.24, 0.6, '#f0a8b8', '#ffffff'); p.text(n, 3.2, r * T, 2, '#f08aa0', 0.5); }
    p.text('PLEASE SMILE', 20, 28.2, 1.1, '#f08aa0', 0.45); p.box(1, 2.6, 36, 0.12, '#f08aa0', 0.6);
    pools(p, [[4, 2], [12, 2], [19, 4], [8, 6], [15, 6], [4, 10], [12, 10], [19, 9], [8, 14], [16, 14], [25, 4], [10, 17]], '#ffe8d8', 0.42);
  },
  more: [
    ['trolley', 4, 5], ['bags', 8, 2], ['medcart', 14, 2], ['trolley', 9, 5], ['crates', 13, 9], ['medcart', 6, 9], ['stools', 19, 6], ['boxed', 4, 14], ['boxed', 5, 14], ['bodies', 16, 14], ['bodies', 17, 14], ['toolbox', 11, 2, { flat: true }], ['boxed', 23, 3], ['easel', 17, 9, { text: 'EVERY FACE\nHAS A PLACE' }], ['meeting', 24, 3, { w: 2 }],
    ['lashes', 12, 16], ['pots', 1, 16], ['pots', 19, 16], ['bench2', 3, 18, { w: 2, color: '#f0a8b8' }], ['bench2', 15, 18, { w: 2, color: '#f0a8b8' }], ['cooler', 1, 18], ['boxed', 6, 16], ['boxed', 14, 16],
    ['lockers', 22, 1], ['lockers', 23, 1], ['vat', 27, 1, { color: '#bfe0e8' }], ['vat', 28, 2], ['medcart', 24, 7], ['trolley', 22, 7], ['boxed', 27, 7], ['boxed', 26, 7], ['pots', 22, 3], ['easel', 25, 1, { text: 'NOBODY\nLEAVES\nALONE' }],
    ['medcart', 19, 1], ['trolley', 1, 14], ['bags', 2, 14], ['medcart', 20, 14], ['trolley', 13, 14], ['vat', 1, 12, { color: '#f0c4b0' }], ['vat', 1, 8, { color: '#e8d0a8' }], ['vat', 1, 4, { color: '#bfe0e8' }],
  ],
};
const works2: Dress = {
  skin: 'works',
  paint(p) {
    candy(p, 1, 1, 12, 9, '#e8b4c0'); candy(p, 14, 1, 9, 8, '#a9d0dc'); candy(p, 24, 1, 5, 8, '#e8d0a0'); bay(p, 18, 9.6, 5, 1.6, '#d88a9c', 'WAITING'); bay(p, 14, 12.6, 3, 1.4, '#7fb4c4', 'SHIPPING');
    guide(p, [[8, 9], [8, 6], [17, 6], [17, 11.5], [24.5, 11.5], [24.5, 3], [27, 3]]);
    p.rug(5, 8.4, 15, 4, '#f0c0cc', '#ffffff'); p.text('ASK A FRIEND', 12.6, 15.4, 0.9, '#f08aa0', 0.5); p.hazard(2, 3.4, 18, 0.24, 0.6, '#f0a8b8', '#ffffff');
    for (const [x, y] of [[36.6, 8.4], [38.4, 9.2], [35.6, 9.8]]) p.puddle(x, y, 1.2); p.text('2', 38, 22.4, 2.4, '#f08aa0', 0.4);
    pools(p, [[3, 3], [9, 3], [3, 7], [10, 7], [16, 3], [20, 6], [17, 11], [22, 12], [27, 11], [26, 4]], '#ffe8d8', 0.42);
  },
  more: [
    ['stools', 2, 7], ['medcart', 9, 3], ['pots', 11, 6], ['crates', 1, 6], ['trolley', 18, 1], ['bodies', 19, 8], ['bodies', 20, 8], ['cooler', 14, 7], ['meeting', 25, 13, { w: 2 }], ['vat', 14, 11, { color: '#e8d0a8' }], ['crates', 22, 13], ['bodies', 25, 10], ['easel', 18, 13, { text: 'GREAT\nCHOICE' }], ['stools', 26, 6],
    ['plinth', 3, 5, { flat: true }], ['plinth', 5, 5, { flat: true }], ['plinth', 7, 5, { flat: true }], ['pots', 1, 1], ['vat', 11, 1, { color: '#e8d0a8' }], ['medcart', 1, 8], ['bench2', 10, 9, { w: 2, color: '#f0a8b8' }], ['filing', 1, 3], ['cooler', 12, 4], ['trolley', 11, 8],
    ['drain2', 18, 4], ['vat', 14, 1], ['vat', 22, 1, { color: '#bfe0e8' }], ['boxed', 21, 1], ['buckets', 16, 4], ['lockers', 14, 8], ['pots', 22, 8], ['toolbox', 19, 5, { flat: true }], ['pallet', 22, 4, { load: 'boxes' }],
    ['boxed', 14, 13], ['boxed', 15, 13], ['bodies', 19, 10], ['bodies', 20, 10], ['bodies', 21, 10], ['vat', 28, 10], ['trolley', 24, 13], ['pallet', 28, 13, { load: 'wrap' }], ['medcart', 17, 13], ['boxed', 20, 13], ['pots', 14, 10],
    ['bench2', 27, 8, { w: 2, color: '#f0a8b8' }], ['cooler', 28, 1], ['lockers', 24, 1], ['pots', 28, 5], ['filing', 26, 1],
  ],
};
const works3: Dress = {
  skin: 'voices',
  paint(p) {
    for (const r of [2, 5, 8, 11]) for (const c of [3, 12]) bay(p, c, r - 0.5, 6, 2, '#4f6a74');
    guide(p, [[2, 13], [2, 6.5], [19, 6.5], [25, 6.5], [25, 4]]);
    [['A', 6, 2], ['C', 14.4, 2], ['H', 6, 5], ['L', 6, 8], ['P', 14.4, 8], ['S', 6, 11], ['W', 14.4, 11]].forEach(([l, c, r]) => p.text(l as string, (c as number) * T, (r as number) * T + 2.3, 1.2, '#7fa9b4', 0.55));
    pools(p, [[2, 3], [10, 3], [19, 3], [10, 7], [19, 9], [2, 10], [10, 12], [18, 12]], '#a9d0e4', 0.5); pools(p, [[6, 3.4], [6, 6.4], [6, 9.4], [15, 9.4], [6, 12.4], [15, 12.4]], '#ffb870', 0.32); pools(p, [[14, 6.6]], '#ffd0a0', 0.8); pools(p, [[25, 3]], '#ffffff', 0.9);
  },
  more: [
    ['trolley', 10, 9], ['bags', 1, 1], ['medcart', 19, 1], ['filing', 9, 1], ['filing', 10, 1, { open: true }], ['pots', 19, 13], ['trolley', 11, 13], ['stools', 10, 5], ['crates', 1, 8], ['cooler', 20, 10], ['workdesk', 13, 13], ['pallet', 6, 13, { load: 'boxes' }], ['crates', 9, 11],
    ['bags', 11, 2], ['trolley', 19, 10], ['stools', 1, 11], ['crates', 18, 13], ['medcart', 9, 8], ['filing', 1, 4], ['filing', 1, 5], ['workdesk', 15, 13], ['chair', 23, 5], ['floorlamp', 28, 1], ['lockers', 22, 9],
  ],
};
const works4: Dress = {
  skin: 'works',
  paint(p) {
    candy(p, 1, 1, 26, 11, '#e8b4c0', 0.24); bay(p, 2, 3, 6, 4, '#7fb4c4', 'DOCK 1'); bay(p, 19, 3, 6, 4, '#d88a9c', 'DOCK 2'); bay(p, 3, 8, 7, 3, '#c9a45a', 'RETURNS'); bay(p, 17, 8, 8, 3, '#7fb4c4', 'READY'); p.text('12', 26, 14, 0.1, '#ffffff', 0);
    guide(p, [[13, 11], [13, 2], [11, 2]]); for (let i = 0; i < 5; i++) { p.line([[5 + i * 9, 5], [5 + i * 9, 19]], '#7fa9b4', 0.12, 0.5); p.text(String(i + 1), 9 + i * 9, 18.4, 1.6, '#7fa9b4', 0.45); }
    p.hazard(17, 2.6, 12, 0.4, 0.8, '#f0a8b8', '#ffffff'); tracks(p, [[11, 1], [12, 5], [14, 9]]); p.text('THIS WAY HOME', 22.6, 5.4, 1.1, '#f08aa0', 0.5);
    pools(p, [[4, 4], [13, 3], [22, 4], [4, 9], [13, 8], [22, 9]], '#ffe8d8', 0.5);
  },
  more: [
    ['boxed', 19, 6], ['boxed', 20, 6], ['boxed', 22, 5], ['boxed', 23, 5], ['boxed', 8, 3], ['boxed', 9, 3], ['pallet', 3, 3, { load: 'boxes' }], ['boxed', 3, 10], ['boxed', 4, 10], ['bodies', 6, 11], ['bodies', 7, 11], ['trolley', 9, 6], ['trolley', 16, 11], ['crates', 17, 4], ['crates', 21, 9], ['boxed', 19, 10], ['boxed', 20, 10], ['meeting', 23, 9, { w: 2 }], ['bags', 24, 3],
    ['forklift', 5, 5, { w: 2, turn: 0.2 }], ['pallet', 9, 9, { load: 'wrap' }], ['pallet', 10, 9, { load: 'boxes' }], ['pallet', 20, 4, { load: 'wrap' }], ['pallet', 21, 4, { load: 'wrap' }], ['trolley', 18, 9], ['boxed', 5, 9], ['boxed', 6, 9], ['bags', 8, 11], ['crates', 18, 11], ['boxed', 22, 7], ['medcart', 7, 1], ['easel', 16, 1, { text: '1,906\nHAPPY\nHOMES' }], ['shutter', 9, 1, { w: 2, wide: 2, text: 'DOCK 1' }], ['litter', 14, 4, { flat: true }],
  ],
};
/** Behind the sky: wet steel, warm on the side of the lamps, blue on the side of the night. */
const backsky: Dress = {
  skin: 'backsky',
  paint(p) {
    for (let c = 2; c < 41; c += 3) p.light(c * T, 21, 5, '#ffa850', 0.85);
    for (const [c, r] of [[8, 3], [20, 3], [31, 3], [4, 8.4], [12, 8.4], [20, 8.4], [28, 8.4], [37, 8.4]]) p.light(c * T, r * T, 5.5, '#ffb870', 0.4);
    for (const [c, r] of [[3, 9], [11, 10], [19, 8.4], [27, 10], [35, 8.6], [39, 9.6], [7, 2.6], [18, 3.6], [30, 2.4], [33, 3.8]]) { p.puddle(c * T, r * T, 1.1); p.puddle(c * T + 1.2, r * T + 0.4, 0.7); }
    for (const [c, t] of [[3.5, '40'], [11.5, '42'], [19.5, '45'], [27.5, '48'], [36.5, '52']] as const) { p.text(t, c * T, 17, 1.3, '#e0b45a', 0.4); p.hazard((c - 2.6) * T, 20.6, 5.2 * T, 0.3, 0.7); }
  },
  more: [
    ['spares', 1, 8], ['toolbox', 2, 10, { flat: true }], ['reel', 6, 8], ['spares', 9, 10], ['jerrycans', 14, 8], ['lockers', 9, 8], ['spares', 17, 10], ['spool', 21, 10, { flat: true }], ['reel', 17, 8], ['toolbox', 26, 8, { flat: true }], ['spares', 30, 10], ['lockers', 25, 8], ['contract', 35, 10], ['spares', 33, 8], ['brolly', 39, 8, { flat: true }], ['bags', 40, 10], ['lantern', 38, 8, { flat: true }], ['reel', 40, 8],
    ['crates', 5, 2], ['spares', 11, 2], ['lantern', 8, 4, { flat: true }], ['pallet', 16, 2, { load: 'wrap' }], ['toolbox', 21, 2, { flat: true }], ['spares', 23, 4], ['lantern', 17, 4, { flat: true }], ['reel', 28, 2], ['crates', 35, 4], ['lantern', 33, 2, { flat: true }], ['jerrycans', 35, 2],
  ],
};
/** The same house at midnight. Its light comes from the script: four windows that have to be covered, and a candle. */
const night43: Dress = {
  skin: 'home',
  paint(p) {
    p.rug(3.4, 6.2, 5.4, 4.2, '#8fb4ac', '#fbf3e2'); p.rug(16, 4.6, 4.4, 5, '#e8a88a', '#fbf3e2'); p.rug(27, 5.6, 5.4, 6, '#c9a45a', '#fbf3e2');
    for (const x of [12, 18, 28, 36]) p.light(x, 3.4, 6, '#ff9a40', 1); p.light(6, 9, 6, '#ff9a40', 0.5); p.light(30, 10, 7, '#ff9a40', 0.5); p.light(17, 10, 6, '#ff9a40', 0.5);
  },
  more: [
    ['shelf', 10, 1], ['pots', 11, 6], ['sofa2', 8, 6, { w: 2, color: '#7fa39a' }], ['pots', 1, 7], ['shelf', 13, 1], ['bike', 13, 7, { flat: true, color: '#ffc83a' }], ['toolbox', 13, 3, { flat: true }], ['pots', 18, 7], ['chair', 13, 5], ['workdesk', 17, 1, { dead: true }], ['pots', 6, 6], ['candles', 3, 4, { flat: true, y: 0.8, z: 0.12 }]
  ],
};
/** The pump hall: white tiles, blue water, and everything in its place, except that nothing runs. */
const pumphall: Dress = {
  skin: 'pumps',
  paint(p) {
    for (const [i, c] of [6, 13, 20].entries()) { const x = c * T, y = 4 * T; p.box(x - 4.4, y - 4.4, 8.8, 8.8, '#8fb9d4', 0.35); p.line([[x - 4.4, y - 4.4], [x + 4.4, y - 4.4], [x + 4.4, y + 4.4], [x - 4.4, y + 4.4], [x - 4.4, y - 4.4]], '#2f74b0', 0.16, 0.8); p.text(String(i + 1), x - 3.9, y + 3.95, 0.8, '#2f74b0', 0.7); p.light(x, y, 7.5, '#4fb0ff', 1.5); }
    // the place to stand, and the lines that say how to get there
    p.box(20.6, 13.6, 10.8, 5.2, '#e8d9a8', 0.4); p.hazard(20.6, 13.3, 10.8, 0.3, 0.7); p.hazard(20.6, 18.8, 10.8, 0.3, 0.7); p.text('CALL OUT EVERY TURN', 26, 17.9, 0.55, '#6a5a34', 0.6);
    p.line([[26, 25], [26, 19.2]], '#2f74b0', 0.2, 0.55); p.line([[26, 21.6], [3, 21.6], [3, 3], [18, 3]], '#2f74b0', 0.2, 0.55); p.line([[26, 21.6], [49, 21.6], [49, 3]], '#2f74b0', 0.2, 0.55); p.text('BOARD', 20, 4.3, 0.6, '#2f74b0', 0.6); p.text('PARK', 2.6, 20.4, 0.6, '#2f74b0', 0.6);
    for (const [x, y, w, h] of [[9, 20.3, 4.4, 2.6], [17, 20.3, 4.4, 2.6], [33, 20.3, 4.4, 2.6], [41, 20.3, 4.4, 2.6]]) { p.box(x, y, w, h, '#b9c6c8', 0.7); p.line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], '#7f9094', 0.08, 0.7); }
    // the evening lies on the floor under its window, and a long way in
    p.light(45, 8.5, 7.5, '#ff8c2c', 3.4); p.light(38.5, 12, 8, '#ff9c40', 1.6); p.light(49, 15, 7, '#ff9c40', 1.4); p.light(3, 12, 8, '#ffb870', 1); p.light(26, 16, 8, '#eaf4ff', 0.2); p.light(8, 18, 7, '#dff0ff', 0.5); p.light(42, 18, 7, '#ffe2b8', 0.6);
    for (const [x, y] of [[17.6, 8.6], [31.2, 10.6], [45.4, 10.2]]) p.puddle(x, y, 0.5);
    p.cable(4, 3, 9, 20, '#2f7fc0', 0.05); p.cable(30, 21, 38, 20.6, '#1b1c1f', 0.05); p.grate(12, 13.9, 6, 0.4); p.grate(34, 13.9, 6, 0.4);
  },
  more: [
    ['deadpump', 5, 11, { w: 2, n: 1 }], ['deadpump', 9, 11, { w: 2, n: 2 }], ['deadpump', 17, 11, { w: 2, n: 3 }], ['machine', 21, 11, { w: 2, color: '#5f87a8' }], ['pipeboard', 9, 1, { w: 2 }], ['queue', 16, 1], ['queue', 17, 1],
    ['workdesk', 3, 1], ['filing', 4, 1], ['lockers', 23, 1], ['lockers', 24, 1], ['cooler', 2, 1], ['medcart', 18, 1], ['reel', 1, 10], ['spool', 3, 10, { flat: true }], ['toolbox', 11, 10, { flat: true }], ['toolbox', 16, 8, { flat: true }], ['crates', 24, 11], ['jerrycans', 25, 11], ['buckets', 1, 11], ['buckets', 3, 12], ['stools', 9, 8], ['pots', 25, 1], ['meeting', 21, 8, { w: 2 }], ['trolley', 19, 8], ['easel', 15, 11, { text: 'DAYS WITHOUT\nA PROBLEM\n731' }],
    ['lockers', 12, 1], ['cooler', 14, 1], ['bench2', 23, 7, { w: 2, color: '#8fb9d4' }], ['wheelspot', 12, 8], ['wheelspot', 13, 8], ['wheelspot', 14, 8], ['ropes', 2, 8, { flat: true }], ['pails', 10, 9, { flat: true }], ['pails', 4, 8, { flat: true }], ['bags', 1, 1], ['chair', 5, 1],
  ],
};
const studio: Dress = {
  skin: 'studio',
  paint(p) {
    const x = 16, y = 12; for (const [r, c] of [[6.2, '#5a4a52'], [5.9, '#3a3540'], [4.6, '#6a3438'], [4.3, '#57292e']] as const) { p.c.fillStyle = c; p.c.beginPath(); p.c.arc(x, y - 1.6, r, 0, 7); p.c.fill(); }
    p.light(16, 8.6, 6, '#ffd9a0', 1.3); p.light(7, 8, 5, '#8fb8e0', 0.8); p.light(25, 8, 5, '#ffc88a', 1); p.light(16, 19, 6, '#8fa8d0', 0.6);
    p.cable(12, 8, 8, 6, '#c8442c', 0.05); p.cable(20, 8, 25, 7, '#2f7fc0', 0.05); p.cable(25, 7, 27, 12, '#1b1c1f', 0.07); p.cable(8, 6, 6, 12, '#1b1c1f', 0.07);
  },
  more: [['wheelspot', 5, 3], ['wheelspot', 11, 3], ['wheelspot', 3, 5], ['wheelspot', 3, 6], ['wheelspot', 13, 5], ['wheelspot', 13, 6], ['wheelspot', 8, 4], ['chair', 11, 5], ['stools', 4, 7], ['bags', 12, 8], ['toolbox', 10, 9, { flat: true }]],
};
const shed: Dress = {
  skin: 'shed',
  paint(p) { p.rug(6, 4.6, 7, 4.4, '#7a2f35', '#d9b46a'); p.light(10, 5, 7, '#ffcf8a', 1.5); p.light(3, 9, 5, '#ffb870', 0.9); p.light(17, 5, 5, '#ffcf8a', 1); for (let i = 0; i < 9; i++) p.box(2 + p.rnd() * 16, 3 + p.rnd() * 8, 0.3, 0.22, '#f0e8d4', 0.7); },
  more: [['books', 1, 1, { w: 2 }], ['catalog', 4, 1], ['books', 5, 1, { w: 2 }], ['books', 7, 1, { w: 2 }], ['filing', 9, 1], ['books', 8, 5, { w: 2 }], ['cot', 1, 4], ['floorlamp', 3, 1], ['crates', 9, 4], ['stools', 3, 4], ['pots', 9, 6], ['candles', 4, 1, { flat: true, y: 1.5, z: -0.4 }], ['luggage', 1, 6], ['wheelspot', 1, 5]],
};
export const DRESS: Record<string, Dress> = {
  c3studio: studio, c3shed: shed,
  c3knock: night43, c3pumps: pumphall, c3proof: pumphall,
  c3night: night43,
  c3sky: backsky,
  c3faces: works1, c3levers: works2, c3voices: works3, c3load: works4,
  c3house: home,
  yard, drain, c1market: market, c1low: low, c1plan: market, c1lot: lot, c1sub: sub, c1hosp: ward, c1flats: flats, c1cold: cold, c1dock: dock,
  c2gate: gate, c2stack: stack, c2cust: cust, c2d14: d14, c2office: office, c2meet: gate, c2crane: crane, c2ship: ship, c2hold: hold, c2raid: raid,
};
