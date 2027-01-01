/** Things that only exist in and around Commons. */
import * as THREE from 'three';
import type { Area } from './Area';
import { folk } from './pumphall';
import { ball, CERAMIC, CHROME, cyl, glow, halo, PAINT, PropBuilder, rbox, ring, RUBBER, sign, STEEL, texture, type Stuff } from './engine';

type O = Record<string, any> & { c: number; r: number; first: boolean };
type Prop = (b: PropBuilder, a: Area, x: number, z: number, o: O) => void;
const WOOD: Stuff = [0.8, 0, 0, 0.5];
const CLOTH: Stuff = [0.92, 0, 0, 0.2];
const LEAF: Stuff = [0.95, 0, 0, 0.5];
const SOFT: Stuff = [0.8, 0, 0, 0.3];
const CLEAN: Stuff = [0.35, 0.05, 0, 0.1];
const TILE3 = 2;

export const PROPS3: Record<string, Prop> = {
  /** The outside of Commons: a hundred and forty feet of plain gray wall, with a hole in it for the gate. Drawn once, `wide` tiles from the hole. */
  bigwall(b, a, x, z, o) {
    const half = (o.gap ?? 3) + 0.3;
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.add(rbox(8, 44, 1.6, 0.05), i % 2 ? '#a3a7aa' : '#9a9ea2', SOFT, { x: x + s * (half + 4 + i * 8), y: 22, z });
    b.add(rbox(half * 2 + 0.4, 38.4, 1.5, 0.05), '#9a9ea2', SOFT, { x, y: 5.8 + 19.2, z });
    // joints, stains and a line of very small lamps
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.add(rbox(0.12, 44, 1.7, 0.02), '#868a8e', SOFT, { x: x + s * (half + 8 + i * 8), y: 22, z });
    for (let y = 1; y < 5; y++) b.add(rbox(88, 0.1, 1.72, 0.02), '#868a8e', SOFT, { x, y: y * 8, z: z - 0.01 }); // the joint over the hole is hidden by the frame
    for (const s of [-1, 1]) b.add(rbox(0.7, 6.2, 2.1, 0.08), '#f6f3ea', CERAMIC, { x: x + s * (half + 0.05), y: 3.1, z });
    b.add(rbox(half * 2 + 1.4, 0.8, 2.1, 0.08), '#f6f3ea', CERAMIC, { x, y: 6, z });
    a.group.add(sign({ text: 'COMMONS', color: '#f0b45a', w: 4.2, h: 0.62 }, x, 6, z + 1.1, 1.3));
  },
  /** One gate you talk to: a small speaker with a face that is only two lights. */
  greetbox(b, a, x, z) {
    b.add(cyl(0.09, 0.14, 1.35, 14), '#f6f3ea', CERAMIC, { x, y: 0.67, z }).add(rbox(0.62, 0.5, 0.34, 0.14), '#f6f3ea', CERAMIC, { x, y: 1.55, z });
    for (const s of [-1, 1]) b.add(ball(0.045, 10), '#ffc56a', glow(2.2), { x: x + s * 0.13, y: 1.6, z: z + 0.16 });
    for (let i = 0; i < 4; i++) b.add(rbox(0.26, 0.016, 0.02, 0.004), '#8a8f94', STEEL, { x, y: 1.4 + i * 0.035, z: z + 0.17 });
    a.group.add(halo(1.2, '#6a4a20', x, 1.6, z + 0.3));
  },
  /** An orchard ladder, three legs. */
  ladder(b, _a, x, z, o) {
    const k = o.turn ?? 0.1;
    for (const s of [-1, 1]) b.add(rbox(0.07, 2.5, 0.06, 0.015), '#b08a5a', WOOD, { x: x + s * 0.3, y: 1.2, z: z + 0.1, rx: -0.22, rz: s * 0.09 + k * 0.1 });
    for (let i = 0; i < 6; i++) b.add(rbox(0.72 - i * 0.075, 0.05, 0.08, 0.01), '#c49a66', WOOD, { x, y: 0.3 + i * 0.38, z: z + 0.32 - i * 0.085 });
    b.add(rbox(0.06, 2.5, 0.06, 0.015), '#a07a4c', WOOD, { x, y: 1.2, z: z - 0.42, rx: 0.24 });
  },
  /** A wooden bin of fruit, the size of a table. */
  bin(b, _a, x, z, o) {
    b.add(rbox(1.5, 0.7, 1.3, 0.04), '#a8845a', WOOD, { x, y: 0.42, z }).add(rbox(1.36, 0.1, 1.16, 0.02), '#5a4636', WOOD, { x, y: 0.75, z });
    for (let i = 0; i < 3; i++) b.add(rbox(1.54, 0.03, 1.34, 0.01), '#7a5f40', WOOD, { x, y: 0.22 + i * 0.2, z });
    const n = o.few ? 6 : 26;
    for (let i = 0; i < n; i++) b.add(ball(0.12, 8), i % 4 ? '#ff8f33' : '#ffa64a', [0.45, 0, 0.05, 0], { x: x - 0.52 + (i % 6) * 0.21, y: 0.83 + (i % 5 === 0 ? 0.1 : 0), z: z - 0.42 + Math.floor(i / 6) * 0.2, sy: 0.82 });
  },
  /** Fruit nobody picked up. You walk over it. */
  windfall(b, _a, x, z, o) { for (let i = 0; i < 7; i++) { const t = i * 2.4 + o.c; const k = 0.25 + (i % 4) * 0.2; b.add(ball(0.1, 7), i % 3 ? '#e07a2a' : '#b8551f', [0.55, 0, 0, 0], { x: x + Math.cos(t) * k, y: 0.07, z: z + Math.sin(t) * k, sy: 0.7 }); } },
  /** Tufts of long grass. */
  tuft(b, _a, x, z, o) { for (let i = 0; i < 9; i++) { const t = i * 2.1 + o.r; const k = 0.15 + (i % 3) * 0.28; b.add(cyl(0.004, 0.05, 0.3 + (i % 3) * 0.12, 4), i % 2 ? '#93a852' : '#6f8a3c', LEAF, { x: x + Math.cos(t) * k, y: 0.15, z: z + Math.sin(t) * k, rz: Math.cos(t) * 0.3 }); } },
  /** The line where the road stops belonging to everybody. */
  line(b, _a, x, z, o) { b.add(rbox((o.wide ?? 6) * 2, 0.02, 0.34, 0.005), '#f4f1e6', PAINT, { x, y: 0.02, z }); },
  /** The picker: an orange machine on long legs that puts half of it back. Its arm is hung on by the script. */
  picker(b, a, x, z) {
    for (const [i, s, q] of [[0, -1, -1], [1, 1, -1], [2, -1, 1], [3, 1, 1]] as const) b.add(rbox(0.11, 1.75, 0.11, 0.03), '#d9701f', PAINT, { x: x + s * 0.72, y: 0.95, z: z + q * 0.6, rz: s * 0.12, rx: -q * 0.1 }).add(cyl(0.16, 0.2, 0.1, 14), '#2a2d33', RUBBER, { x: x + s * 0.83, y: 0.05, z: z + q * 0.7, ry: i });
    b.add(rbox(1.5, 0.62, 1.15, 0.16), '#f0862a', PAINT, { x, y: 2.05, z }).add(rbox(1.1, 0.12, 1.2, 0.04), '#fff2e0', PAINT, { x, y: 1.98, z }).add(cyl(0.2, 0.26, 0.34, 18), '#2a2d33', STEEL, { x, y: 2.5, z }).add(ball(0.2, 16), '#f0862a', PAINT, { x: x + 0.5, y: 2.52, z: z + 0.4 }).add(ball(0.1, 12), '#bfeaff', glow(1.4), { x: x + 0.56, y: 2.54, z: z + 0.54 });
    for (let i = 0; i < 4; i++) b.add(rbox(0.5, 0.05, 0.05, 0.01), '#8a5a2a', PAINT, { x: x - 0.4, y: 1.9 + i * 0.1, z: z + 0.59 });
    a.group.add(sign({ text: '12', color: '#fff2e0', w: 0.5, h: 0.36, on: '#d9701f' } as any, x + 0.3, 2.14, z + 0.6, 1));
  },
  /** A phone on a pole, out on the street. */
  bluephone(b, a, x, z, o) {
    if (o.back) { // on the back wall of the bread shop, facing the other way
      z += 0.62;
      b.add(rbox(0.5, 0.72, 0.26, 0.1), '#3f86c8', PAINT, { x, y: 1.5, z }).add(rbox(0.6, 0.1, 0.5, 0.05), '#e8edf0', PAINT, { x, y: 1.93, z: z - 0.06 }).add(rbox(0.12, 0.46, 0.1, 0.04), '#f4f6f8', CLEAN, { x: x + 0.12, y: 1.51, z: z - 0.17 }).add(ball(0.05, 10), '#ffd27a', glow(2), { x: x - 0.12, y: 1.69, z: z - 0.14 });
      a.group.add(halo(1.1, '#5a4218', x - 0.1, 1.69, z - 0.25));
      return;
    }
    b.add(cyl(0.05, 0.07, 1.3, 12), '#e8edf0', PAINT, { x, y: 0.65, z }).add(rbox(0.5, 0.72, 0.26, 0.1), '#3f86c8', PAINT, { x, y: 1.55, z }).add(rbox(0.6, 0.1, 0.5, 0.05), '#e8edf0', PAINT, { x, y: 1.98, z: z + 0.06 });
    b.add(rbox(0.12, 0.46, 0.1, 0.04), '#f4f6f8', CLEAN, { x: x - 0.12, y: 1.56, z: z + 0.17 }).add(ball(0.05, 10), '#ffd27a', glow(2), { x: x + 0.12, y: 1.74, z: z + 0.14 });
    a.group.add(halo(1.1, '#5a4218', x + 0.1, 1.74, z + 0.25));
  },
  /* ---- number 43 ---- */
  /** A plain white phone on a wall. It has no back. */
  wallphone(b, a, x, z) {
    z -= 1.05;
    b.add(rbox(0.34, 0.62, 0.12, 0.05), '#fbfaf6', CERAMIC, { x, y: 1.52, z: z + 0.12 }).add(rbox(0.13, 0.5, 0.1, 0.045), '#f1efe8', CERAMIC, { x: x - 0.06, y: 1.54, z: z + 0.22 }).add(ball(0.028, 8), '#ffc56a', glow(2.4), { x: x + 0.1, y: 1.7, z: z + 0.19 });
    a.group.add(halo(0.8, '#6a4a20', x + 0.1, 1.7, z + 0.3));
  },
  stove(b, a, x, z) {
    z -= 0.5;
    b.add(rbox(1.5, 0.88, 0.9, 0.05), '#f3efe4', CERAMIC, { x, y: 0.44, z }).add(rbox(1.1, 0.42, 0.04, 0.02), '#2c3238', [0.15, 0.3, 0, 0], { x, y: 0.4, z: z + 0.45 }).add(rbox(1.2, 0.04, 0.05, 0.02), '#c9ced4', CHROME, { x, y: 0.7, z: z + 0.49 });
    for (const [dx, dz] of [[-0.36, -0.18], [0.36, -0.18], [-0.36, 0.2], [0.36, 0.2]]) b.add(ring(0.15, 0.02, 18), '#3a4048', STEEL, { x: x + dx, y: 0.9, z: z + dz, rx: Math.PI / 2 });
    // the pan of rice
    b.add(cyl(0.27, 0.24, 0.16, 24), '#8a9298', CHROME, { x: x + 0.34, y: 1, z: z + 0.16 }).add(cyl(0.24, 0.24, 0.04, 22), '#fffdf4', SOFT, { x: x + 0.34, y: 1.08, z: z + 0.16 }).add(rbox(0.36, 0.03, 0.05, 0.01), '#3a2a20', WOOD, { x: x + 0.76, y: 1.03, z: z + 0.16 });
    b.add(rbox(1.5, 0.5, 0.3, 0.04), '#f3efe4', CERAMIC, { x, y: 2.1, z: z - 0.25 });
    void a;
  },
  /** A run of kitchen: a cupboard, a top, and something on it. */
  kitchen(b, _a, x, z, o) {
    z -= 0.5;
    b.add(rbox(2, 0.84, 0.86, 0.03), '#8fb4ac', PAINT, { x, y: 0.42, z }).add(rbox(2.02, 0.06, 0.94, 0.02), '#c49a66', WOOD, { x, y: 0.88, z });
    for (const s of [-0.5, 0.5]) b.add(rbox(0.9, 0.66, 0.03, 0.01), '#9dc2ba', PAINT, { x: x + s, y: 0.42, z: z + 0.44 }).add(ball(0.03, 8), '#d9b46a', CHROME, { x: x + s * 0.24, y: 0.62, z: z + 0.47 });
    if (o.sink) b.add(rbox(0.9, 0.03, 0.55, 0.02), '#7d868c', CHROME, { x, y: 0.92, z }).add(cyl(0.025, 0.025, 0.34, 10), '#c9ced4', CHROME, { x, y: 1.08, z: z - 0.32 }).add(cyl(0.02, 0.02, 0.24, 8), '#c9ced4', CHROME, { x, y: 1.25, z: z - 0.2, rx: Math.PI / 2 });
    else if (o.shelf) { b.add(rbox(1.8, 0.05, 0.3, 0.01), '#c49a66', WOOD, { x, y: 1.75, z: z - 0.25 }); ['#d8574a', '#f0c86a', '#8fb4ac', '#efe6d2', '#d8574a', '#6d8f96'].forEach((c, i) => b.add(i % 2 ? cyl(0.08, 0.07, 0.16, 12) : cyl(0.07, 0.07, 0.24, 12), c, CERAMIC, { x: x - 0.7 + i * 0.28, y: 1.88, z: z - 0.25 })); }
    else b.add(cyl(0.2, 0.13, 0.13, 18), '#efe6d2', CERAMIC, { x: x - 0.3, y: 0.98, z }).add(ball(0.09, 9), '#ff8f33', [0.45, 0, 0.05, 0], { x: x - 0.36, y: 1.06, z: z + 0.03 }).add(ball(0.09, 9), '#ffa64a', [0.45, 0, 0.05, 0], { x: x - 0.22, y: 1.06, z: z - 0.02 });
  },
  /** Work boots, new, side by side. */
  boots(b, _a, x, z) { b.add(rbox(1.2, 0.03, 0.6, 0.01), '#7d8a6a', CLOTH, { x, y: 0.03, z }); for (const s of [-0.14, 0.14]) b.add(rbox(0.17, 0.36, 0.2, 0.05), '#a8703a', CLOTH, { x: x + s, y: 0.24, z: z - 0.08 }).add(rbox(0.18, 0.14, 0.4, 0.06), '#a8703a', CLOTH, { x: x + s, y: 0.13, z: z + 0.04 }).add(rbox(0.19, 0.04, 0.43, 0.015), '#efe6d2', RUBBER, { x: x + s, y: 0.05, z: z + 0.04 }); },
  /** The bench with a vise and a drawer just for tweezers. */
  vise(b, a, x, z) {
    z -= 0.45;
    b.add(rbox(1.9, 0.1, 0.9, 0.02), '#c49a66', WOOD, { x, y: 0.88, z }); for (const s of [-0.82, 0.82]) b.add(rbox(0.12, 0.86, 0.78, 0.02), '#a07a4c', WOOD, { x: x + s, y: 0.43, z });
    for (let i = 0; i < 3; i++) b.add(rbox(0.5, 0.16, 0.03, 0.01), '#8fb4ac', PAINT, { x: x + 0.45, y: 0.3 + i * 0.19, z: z + 0.42 }).add(ball(0.022, 8), '#d9b46a', CHROME, { x: x + 0.45, y: 0.3 + i * 0.19, z: z + 0.45 });
    b.add(rbox(0.26, 0.2, 0.2, 0.03), '#3f6f9a', PAINT, { x: x - 0.6, y: 1.03, z: z + 0.2 }).add(rbox(0.22, 0.14, 0.1, 0.02), '#c9ced4', CHROME, { x: x - 0.6, y: 1.12, z: z + 0.36 }).add(cyl(0.02, 0.02, 0.34, 8), '#c9ced4', CHROME, { x: x - 0.6, y: 1.02, z: z + 0.44, rz: Math.PI / 2 });
    b.add(rbox(1.8, 0.9, 0.05, 0.01), '#e9dcc0', WOOD, { x, y: 1.7, z: z - 0.5 }); for (let i = 0; i < 7; i++) b.add(rbox(0.05, 0.34 + (i % 3) * 0.1, 0.04, 0.01), i % 2 ? '#d8574a' : '#6b7480', STEEL, { x: x - 0.72 + i * 0.24, y: 1.72, z: z - 0.45 });
    b.add(cyl(0.02, 0.02, 0.5, 8), '#3a4048', STEEL, { x: x + 0.7, y: 1.16, z: z - 0.2, rz: 0.4 }).add(cyl(0.05, 0.13, 0.14, 16), '#d8574a', PAINT, { x: x + 0.56, y: 1.42, z: z - 0.2, rz: 0.7 }); a.group.add(halo(1.6, '#6a4a20', x + 0.5, 1.3, z));
  },
  /** A made bed with a folded blanket. */
  goodbed(b, _a, x, z, o) {
    b.add(rbox(1.5, 0.3, 2.1, 0.04), '#c49a66', WOOD, { x, y: 0.25, z }).add(rbox(1.42, 0.28, 2, 0.1), '#fbf8f0', CLOTH, { x, y: 0.5, z }).add(rbox(1.46, 0.14, 1.3, 0.06), o.color ?? '#8fb4ac', CLOTH, { x, y: 0.62, z: z + 0.36 }).add(rbox(1.46, 0.08, 0.36, 0.04), '#efe6d2', CLOTH, { x, y: 0.7, z: z + 0.7 }).add(rbox(1.5, 0.9, 0.1, 0.04), '#b08a5a', WOOD, { x, y: 0.62, z: z - 1.04 });
    for (const s of [-0.34, 0.34]) b.add(rbox(0.56, 0.2, 0.38, 0.09), '#ffffff', CLOTH, { x: x + s, y: 0.74, z: z - 0.72 });
  },
  /** A window with a sun in it that never moves. */
  sunny(b, a, x, z) {
    z -= 0.98;
    b.add(rbox(1.5, 1.2, 0.08, 0.02), '#fbf6ea', WOOD, { x, y: 1.75, z: z + 0.02 }).add(rbox(1.3, 1, 0.1, 0.01), '#ffd08a', glow(0.95), { x, y: 1.75, z: z + 0.03 }).add(rbox(0.05, 1, 0.13, 0.01), '#fbf6ea', WOOD, { x, y: 1.75, z: z + 0.04 }).add(rbox(1.3, 0.05, 0.13, 0.01), '#fbf6ea', WOOD, { x, y: 1.75, z: z + 0.04 });
    for (const s of [-0.82, 0.82]) b.add(rbox(0.36, 1.4, 0.08, 0.03), '#e8a88a', CLOTH, { x: x + s, y: 1.72, z: z + 0.1 }); a.group.add(halo(2.6, '#7a5020', x, 1.7, z + 0.5));
  },
  /** The kitchen table, for two. */
  fortwo(b, _a, x, z) {
    b.add(cyl(0.68, 0.68, 0.06, 28), '#c49a66', WOOD, { x, y: 0.76, z }).add(cyl(0.06, 0.3, 0.74, 14), '#a07a4c', WOOD, { x, y: 0.37, z });
    for (const s of [-1, 1]) b.add(rbox(0.46, 0.05, 0.46, 0.02), '#8fb4ac', PAINT, { x: x + s * 0.92, y: 0.46, z }).add(rbox(0.05, 0.5, 0.46, 0.02), '#8fb4ac', PAINT, { x: x + s * 1.13, y: 0.72, z }).add(cyl(0.16, 0.13, 0.03, 18), '#fffdf6', CERAMIC, { x: x + s * 0.38, y: 0.8, z }).add(cyl(0.2, 0.2, 0.44, 8), '#a07a4c', WOOD, { x: x + s * 0.92, y: 0.22, z });
    b.add(cyl(0.06, 0.05, 0.16, 12), '#d8574a', CERAMIC, { x, y: 0.87, z: z - 0.1 }); for (let i = 0; i < 4; i++) b.add(ball(0.05, 7), '#ffe08a', SOFT, { x: x + Math.cos(i * 1.6) * 0.07, y: 1.03, z: z - 0.1 + Math.sin(i * 1.6) * 0.07 });
  },
  /* ---- Main Street ---- */
  /** A grill with lamb on it. */
  grill(b, a, x, z) {
    b.add(cyl(0.44, 0.3, 0.34, 24), '#a83a30', PAINT, { x, y: 0.82, z }).add(cyl(0.42, 0.42, 0.03, 24), '#2a2d33', STEEL, { x, y: 1, z }); for (let i = 0; i < 3; i++) b.add(cyl(0.02, 0.02, 0.7, 8), '#3a4048', STEEL, { x: x + Math.cos(i * 2.1) * 0.25, y: 0.34, z: z + Math.sin(i * 2.1) * 0.25 });
    for (let i = 0; i < 6; i++) b.add(rbox(0.2, 0.06, 0.12, 0.03), i % 2 ? '#7a3f24' : '#8f4f2c', SOFT, { x: x - 0.2 + (i % 3) * 0.2, y: 1.05, z: z - 0.1 + Math.floor(i / 3) * 0.2, ry: i }); a.group.add(halo(1.5, '#6a3210', x, 1.05, z + 0.2));
  },
  /** Loaves on a tray outside the shop. */
  loaves(b, _a, x, z) { b.add(rbox(1.7, 0.08, 0.8, 0.02), '#c49a66', WOOD, { x, y: 0.82, z }); for (const s of [-0.7, 0.7]) b.add(rbox(0.07, 0.8, 0.7, 0.02), '#a07a4c', WOOD, { x: x + s, y: 0.4, z }); for (let i = 0; i < 9; i++) b.add(rbox(0.3, 0.17, 0.22, 0.08), i % 3 ? '#c8863e' : '#b87430', SOFT, { x: x - 0.6 + (i % 5) * 0.3, y: 0.95 + (i > 4 ? 0.13 : 0), z: z - 0.15 + (i % 2) * 0.28, ry: i * 0.2 }); },
  /** A cobbler's last with one bad heel on it. */
  cobbler(b, _a, x, z) { b.add(rbox(1.2, 0.07, 0.7, 0.02), '#a07a4c', WOOD, { x, y: 0.72, z }); for (const s of [-0.5, 0.5]) b.add(rbox(0.07, 0.7, 0.6, 0.02), '#8a6844', WOOD, { x: x + s, y: 0.35, z }); b.add(cyl(0.03, 0.05, 0.3, 10), '#6b7480', STEEL, { x: x - 0.2, y: 0.9, z }).add(rbox(0.11, 0.1, 0.32, 0.05), '#6b7480', STEEL, { x: x - 0.2, y: 1.06, z }); for (let i = 0; i < 3; i++) b.add(rbox(0.12, 0.13, 0.3, 0.05), ['#5a3a26', '#2f2a2a', '#8a4a2a'][i], CLOTH, { x: x + 0.12 + i * 0.17, y: 0.82, z: z + 0.1 }); },
  /** Buckets of flowers. */
  blooms(b, _a, x, z, o) { for (let i = 0; i < 4; i++) { const X = x - 0.66 + i * 0.44; const Z = z + (i % 2) * 0.24 - 0.1; b.add(cyl(0.18, 0.14, 0.36, 14), '#c9d2d8', STEEL, { x: X, y: 0.18, z: Z }); for (let k = 0; k < 6; k++) { const t = k * 1.05; b.add(ball(0.075, 7), ['#ffffff', '#f08a9a', '#ffd35a', '#c58ae0'][(i + (o.c ?? 0)) % 4], SOFT, { x: X + Math.cos(t) * 0.12, y: 0.56 + (k % 3) * 0.07, z: Z + Math.sin(t) * 0.12 }).add(cyl(0.008, 0.008, 0.3, 4), '#5f8a46', LEAF, { x: X + Math.cos(t) * 0.09, y: 0.42, z: Z + Math.sin(t) * 0.09 }); } } },
  /** A folding table with a checkerboard. */
  checkers(b, _a, x, z) { b.add(rbox(0.8, 0.05, 0.8, 0.02), '#a07a4c', WOOD, { x, y: 0.62, z }).add(cyl(0.05, 0.22, 0.6, 12), '#8a6844', WOOD, { x, y: 0.3, z }); for (let i = 0; i < 16; i++) if ((i + Math.floor(i / 4)) % 2) b.add(rbox(0.17, 0.012, 0.17, 0.002), '#7a2f28', PAINT, { x: x - 0.26 + (i % 4) * 0.174, y: 0.65, z: z - 0.26 + Math.floor(i / 4) * 0.174 }); for (let i = 0; i < 5; i++) b.add(cyl(0.06, 0.06, 0.03, 14), i % 2 ? '#2a2a2e' : '#d8453a', PAINT, { x: x - 0.26 + ((i * 3) % 4) * 0.174, y: 0.67, z: z - 0.26 + (i % 4) * 0.174 }); },
  /* ---- the Friend Works ---- */
  /** The camera over the front door. It has eyelashes. */
  lashes(b, a, x, z) {
    b.add(cyl(0.16, 0.22, 0.08, 20), '#c9d2da', STEEL, { x, y: 0.04, z }).add(cyl(0.05, 0.06, 1.5, 14), '#f0a8b8', PAINT, { x, y: 0.78, z }).add(ball(0.33, 26), '#ffffff', CERAMIC, { x, y: 1.75, z }).add(ball(0.19, 20), '#4fa9c8', glow(0.7), { x, y: 1.74, z: z + 0.2 }).add(ball(0.095, 14), '#14202a', CLEAN, { x, y: 1.74, z: z + 0.32 }).add(ball(0.03, 8), '#ffffff', glow(1), { x: x - 0.05, y: 1.8, z: z + 0.4 });
    // a lid, and lashes long enough to notice
    b.add(ball(0.345, 24), '#f0a8b8', PAINT, { x, y: 1.86, z: z - 0.02, sy: 0.72 });
    for (let i = 0; i < 7; i++) b.add(rbox(0.026, 0.24, 0.026, 0.006), '#1c2229', RUBBER, { x: x - 0.27 + i * 0.09, y: 2.02 - Math.abs(i - 3) * 0.035, z: z + 0.3, rz: (3 - i) * 0.2, rx: 0.75 });
    a.group.add(halo(1.3, '#2a6a80', x, 1.74, z + 0.45));
  },
  /** One tile of belt. The faces on it are hung on by the script. */
  belt(b, a, x, z, o) {
    const row = a.def.rows[o.r];
    const me = row[o.c];
    b.add(rbox(2.02, 0.16, 1.1, 0.03), '#2b3138', RUBBER, { x, y: 0.82, z }).add(rbox(2.02, 0.1, 0.1, 0.02), '#f4c9d2', PAINT, { x, y: 0.92, z: z - 0.6 }).add(rbox(2.02, 0.3, 0.1, 0.02), '#f4c9d2', PAINT, { x, y: 0.82, z: z + 0.6 });
    for (const s of [-1, 1]) b.add(cyl(0.05, 0.05, 0.76, 10), '#aeb8c0', CHROME, { x: x + s * 0.7, y: 0.38, z: z + 0.45 }).add(cyl(0.05, 0.05, 0.76, 10), '#aeb8c0', CHROME, { x: x + s * 0.7, y: 0.38, z: z - 0.45 });
    // a hood at each end, where they come from and where they go
    if (row[o.c - 1] !== me || row[o.c + 1] !== me) { b.add(rbox(1.5, 1.5, 1.5, 0.16), '#eef2f5', CERAMIC, { x, y: 1.1, z }).add(rbox(1.1, 0.12, 0.04, 0.02), '#ff9fb4', glow(1.4), { x, y: 1.55, z: z + 0.76 }); a.group.add(halo(1.6, '#6a2a3a', x, 1.5, z + 0.9)); }
  },
  /** Bodies in a row, waiting for a face. */
  bodies(b, _a, x, z, o) {
    z -= 0.4;
    for (const s of [-0.5, 0.5]) {
      const X = x + s;
      const c = ['#bcd8c4', '#f2d58a', '#c9bfd8', '#f0b8a8', '#b9cfd8'][(o.c * 2 + (s > 0 ? 1 : 0)) % 5];
      b.add(rbox(0.46, 0.58, 0.26, 0.11), c, CLOTH, { x: X, y: 1.24, z }).add(rbox(0.36, 0.2, 0.24, 0.08), '#e8e2d4', CLOTH, { x: X, y: 0.88, z }).add(cyl(0.06, 0.07, 0.12, 12), '#eef2f5', CERAMIC, { x: X, y: 1.58, z }).add(cyl(0.03, 0.03, 0.05, 10), '#7dffb0', glow(1.6), { x: X, y: 1.66, z });
      for (const q of [-1, 1]) b.add(cyl(0.055, 0.045, 0.58, 10), '#eef2f5', CERAMIC, { x: X + q * 0.28, y: 1.16, z }).add(cyl(0.085, 0.07, 0.78, 10), '#8d949c', CLOTH, { x: X + q * 0.1, y: 0.42, z });
      b.add(rbox(0.16, 0.2, 0.01, 0.003), '#fffdf4', CLOTH, { x: X + 0.1, y: 1.2, z: z + 0.14, rz: -0.12 });
    }
    b.add(rbox(2, 0.07, 0.07, 0.02), '#aeb8c0', CHROME, { x, y: 1.86, z: z - 0.15 });
  },
  /** Where the shift is sorted: a screen, a slot and a bell. */
  sorter(b, a, x, z, o) {
    b.add(rbox(1.3, 0.9, 0.7, 0.08), '#eef2f5', CERAMIC, { x, y: 0.45, z }).add(rbox(1.36, 0.08, 0.78, 0.03), '#ff9fb4', PAINT, { x, y: 0.92, z }).add(rbox(0.95, 0.62, 0.08, 0.03), '#1b2a33', [0.15, 0.2, 0, 0], { x, y: 1.36, z: z - 0.2, rx: -0.2 }).add(rbox(0.86, 0.53, 0.02, 0.01), '#7fd8e8', glow(0.9), { x, y: 1.36, z: z - 0.15, rx: -0.2 }).add(ball(0.08, 14), '#e0b45a', CHROME, { x: x + 0.45, y: 1, z: z + 0.2 });
    a.group.add(sign({ text: `BELT ${o.text ?? '1'}`, color: '#2f6f86', w: 0.8, h: 0.24, on: '#f1f4f5' } as any, x, 1.78, z - 0.2, 1), halo(1.4, '#2a6a80', x, 1.4, z + 0.2));
  },
  /** The wall of levers: drawn once, for six tiles. */
  levers(b, a, x, z, o) {
    if (!o.first) return;
    z -= 0.75;
    b.add(rbox(11.6, 2.2, 0.3, 0.05), '#dfe6ea', PAINT, { x: x + 5, y: 1.25, z });
    ['#d8453a', '#e8a13a', '#e8d64a', '#4fae5a', '#3f86c8', '#8a5fb0'].forEach((c, i) => {
      const X = x + i * 2;
      b.add(rbox(0.5, 1.2, 0.12, 0.03), '#3a4048', STEEL, { x: X, y: 1.15, z: z + 0.2 }).add(cyl(0.05, 0.05, 0.72, 10), '#aeb8c0', CHROME, { x: X, y: 1.35, z: z + 0.42, rx: 0.5 }).add(ball(0.13, 14), c, PAINT, { x: X, y: 1.66, z: z + 0.6 }).add(rbox(0.6, 0.16, 0.04, 0.01), c, glow(0.5), { x: X, y: 2.12, z: z + 0.17 });
      b.add(cyl(0.09, 0.09, 1.2, 12), i % 2 ? '#8fc4d4' : '#c9d2da', STEEL, { x: X + 1, y: 2.4, z: z + 0.1, rz: Math.PI / 2 });
    });
    a.group.add(halo(3, '#4a5a60', x + 5, 2, z + 0.6));
  },
  /** A white block to sit on until somebody buys you. You walk round it, it belongs to whoever sits there. */
  plinth(b, _a, x, z) { b.add(rbox(1.1, 0.42, 0.8, 0.06), '#ffffff', CERAMIC, { x, y: 0.21, z: z - 0.12 }).add(rbox(1.12, 0.05, 0.82, 0.02), '#ff9fb4', glow(0.6), { x, y: 0.05, z: z - 0.12 }); },
  /** The drain on two. It has been two years. */
  drain2(b, _a, x, z) {
    b.add(cyl(0.8, 0.8, 0.012, 26), '#7f9aa0', [0.05, 0.3, 0.05, 0], { x, y: 0.012, z }).add(cyl(0.34, 0.34, 0.03, 20), '#3a4048', STEEL, { x, y: 0.02, z }); for (let i = 0; i < 4; i++) b.add(rbox(0.5, 0.02, 0.04, 0.004), '#15181c', STEEL, { x, y: 0.04, z: z - 0.18 + i * 0.12 });
    b.add(rbox(0.5, 0.66, 0.03, 0.01), '#f4d33a', PAINT, { x: x + 0.95, y: 0.36, z: z + 0.2, rx: -0.25 }).add(rbox(0.5, 0.66, 0.03, 0.01), '#f4d33a', PAINT, { x: x + 0.95, y: 0.36, z: z - 0.02, rx: 0.25 }).add(cyl(0.2, 0.16, 0.36, 16), '#4f86a8', PAINT, { x: x - 0.9, y: 0.18, z }).add(cyl(0.02, 0.02, 1.5, 8), '#c49a66', WOOD, { x: x - 0.95, y: 0.85, z: z - 0.05, rz: 0.16 });
  },
  /** A run of small gray boxes, each with a label, each with somebody's voice in it. */
  voices(b, a, x, z, o) {
    b.add(rbox(2.02, 2.15, 0.12, 0.02), '#dfe5e8', PAINT, { x, y: 1.08, z }); for (let y = 0; y < 5; y++) b.add(rbox(2.02, 0.05, 0.84, 0.01), '#eef2f5', PAINT, { x, y: 0.1 + y * 0.46, z });
    for (const f of [-1, 1]) for (let y = 0; y < 4; y++) for (let i = 0; i < 6; i++) {
      if (o.gap && f > 0 && y === 2 && i === 3) { b.add(rbox(0.22, 0.09, 0.01, 0.002), '#fffdf4', CLOTH, { x: x - 0.83 + i * 0.33, y: 0.2 + y * 0.46, z: z + 0.41 }); continue; }
      const k = (o.c * 7 + o.r * 3 + y * 5 + i * 11) % 7;
      b.add(new THREE.BoxGeometry(0.26, 0.28 + (k % 3) * 0.03, 0.26), k % 2 ? '#8d969c' : '#7d868c', PAINT, { x: x - 0.83 + i * 0.33, y: 0.28 + y * 0.46, z: z + f * 0.24 }).add(new THREE.BoxGeometry(0.17, 0.08, 0.01), '#fffdf4', CLOTH, { x: x - 0.83 + i * 0.33, y: 0.25 + y * 0.46, z: z + f * 0.375 });
      if (k < 2) b.add(new THREE.BoxGeometry(0.03, 0.03, 0.02), k ? '#7dffb0' : '#ffc56a', glow(2.4), { x: x - 0.75 + i * 0.33, y: 0.36 + y * 0.46, z: z + f * 0.378 });
    }
    if (o.text) a.group.add(sign({ text: o.text, color: '#2f6f86', w: 0.62, h: 0.34, on: '#f1f4f5' } as any, x, 2.36, z + 0.1, 1));
  },
  /** A lock that listens. */
  ear(b, a, x, z) {
    b.add(cyl(0.08, 0.12, 1.1, 14), '#c9d2da', CHROME, { x, y: 0.55, z }).add(rbox(0.56, 0.7, 0.2, 0.1), '#eef2f5', CERAMIC, { x, y: 1.4, z }).add(ring(0.16, 0.035, 22), '#ff9fb4', glow(1.3), { x, y: 1.48, z: z + 0.11 }).add(cyl(0.12, 0.12, 0.03, 18), '#1c2229', STEEL, { x, y: 1.48, z: z + 0.1, rx: Math.PI / 2 }); a.group.add(halo(1.1, '#6a2a3a', x, 1.48, z + 0.25));
  },
  /** A plain black phone. No label. */
  blackphone(b, _a, x, z) { b.add(rbox(0.5, 1.2, 0.12, 0.03), '#e4e9ec', PAINT, { x, y: 1.4, z: z - 0.94 }).add(rbox(0.32, 0.56, 0.12, 0.04), '#121417', CLEAN, { x, y: 1.5, z: z - 0.84 }).add(rbox(0.12, 0.48, 0.1, 0.04), '#1b1e22', CLEAN, { x: x - 0.05, y: 1.52, z: z - 0.75 }); for (let i = 0; i < 5; i++) b.add(ring(0.045, 0.012, 10), '#121417', RUBBER, { x: x - 0.05 + (i % 2) * 0.02, y: 1.2 - i * 0.06, z: z - 0.76 }); },
  /** Boxes with a window in them, and somebody looking out. */
  boxed(b, _a, x, z, o) {
    for (let i = 0; i < 2; i++) { const X = x - 0.48 + i * 0.96; b.add(rbox(0.86, 1.9, 0.7, 0.03), i % 2 ? '#f4c9d2' : '#bfe0e8', PAINT, { x: X, y: 0.95, z }).add(rbox(0.6, 0.9, 0.02, 0.01), '#e8f4f8', [0.08, 0.2, 0.1, 0], { x: X, y: 1.25, z: z + 0.36 }).add(ball(0.15, 14), ['#e6bfa2', '#8a5a3e', '#d8a888'][(o.c + i) % 3], SOFT, { x: X, y: 1.36, z: z + 0.27 }).add(rbox(0.6, 0.18, 0.02, 0.005), '#ffffff', CLOTH, { x: X, y: 0.5, z: z + 0.36 }); for (const s of [-1, 1]) b.add(ball(0.02, 8), '#20262b', CLEAN, { x: X + s * 0.05, y: 1.38, z: z + 0.412 }); }
  },
  /** A tank of something pale, with a gauge. */
  vat(b, a, x, z, o) { b.add(cyl(0.78, 0.82, 1.9, 30), '#eef2f5', CERAMIC, { x, y: 1, z }).add(cyl(0.8, 0.8, 0.5, 30), o.color ?? '#f0c4b0', glow(0.35), { x, y: 1.1, z }).add(cyl(0.5, 0.74, 0.3, 26), '#c9d2da', STEEL, { x, y: 2.05, z }).add(cyl(0.07, 0.07, 1.1, 10), '#aeb8c0', CHROME, { x: x + 0.4, y: 2.5, z }).add(cyl(0.14, 0.14, 0.05, 18), '#fffdf4', CLEAN, { x: x - 0.3, y: 1.62, z: z + 0.74, rx: Math.PI / 2 }); a.group.add(halo(1.6, '#5a3a2a', x, 1.1, z + 0.8)); },
  /* ---- the supper ---- */
  /** One tile of a table a hundred feet long. No two tiles are laid the same. */
  longtable(b, a, x, z, o) {
    const row = a.def.more?.filter((m) => m[0] === 'longtable').map((m) => m[1]) ?? [];
    const d = (n: number): number => { const q = Math.sin(o.c * 91.7 + n * 47.3) * 9173.1; return q - Math.floor(q); };
    b.add(rbox(2.02, 0.06, 1.5, 0.01), '#fffaf0', CLOTH, { x, y: 0.77, z });
    // the cloths don't match: everybody brought their own
    const c = ['#fffaf0', '#f4c9c0', '#cfe2dc', '#f3e0a8', '#d8d0e4'][Math.floor(d(1) * 5)];
    b.add(rbox(1.96, 0.02, 1.62, 0.005), c, CLOTH, { x, y: 0.805, z }); for (const s of [-1, 1]) b.add(rbox(1.96, 0.26, 0.02, 0.005), c, CLOTH, { x, y: 0.69, z: z + s * 0.81 });
    for (const s of [-0.7, 0.7]) b.add(cyl(0.035, 0.035, 0.76, 8), '#8a6844', WOOD, { x: x + 0.8, y: 0.38, z: z + s }).add(cyl(0.035, 0.035, 0.76, 8), '#8a6844', WOOD, { x: x - 0.8, y: 0.38, z: z + s });
    for (const s of [-1, 1]) { b.add(cyl(0.2, 0.17, 0.025, 22), '#ffffff', CERAMIC, { x, y: 0.83, z: z + s * 0.5 }).add(cyl(0.05, 0.04, 0.13, 12), '#bfe0e8', CLEAN, { x: x + 0.3, y: 0.88, z: z + s * 0.42 }).add(rbox(0.02, 0.01, 0.2, 0.003), '#c9ced4', CHROME, { x: x + 0.25 - 0.5, y: 0.825, z: z + s * 0.5 }); b.add(ball(0.09, 10), ['#c8863e', '#e8d8a8', '#a8503a', '#7f9a4a'][Math.floor(d(s + 3) * 4)], SOFT, { x: x + (d(s + 5) - 0.5) * 0.1, y: 0.86, z: z + s * 0.5, sy: 0.5 }); }
    // something in the middle
    const k = Math.floor(d(2) * 4);
    if (k === 0) { b.add(cyl(0.26, 0.16, 0.14, 22), '#8fb4ac', CERAMIC, { x: x - 0.4, y: 0.89, z }); for (let i = 0; i < 7; i++) b.add(ball(0.07, 8), i % 2 ? '#7f9a4a' : '#a8c45a', LEAF, { x: x - 0.4 + Math.cos(i) * 0.13, y: 0.97, z: z + Math.sin(i) * 0.13 }); }
    else if (k === 1) { b.add(rbox(0.6, 0.03, 0.3, 0.01), '#a07a4c', WOOD, { x: x - 0.35, y: 0.83, z }); for (let i = 0; i < 3; i++) b.add(rbox(0.17, 0.14, 0.24, 0.06), i % 2 ? '#c8863e' : '#b87430', SOFT, { x: x - 0.55 + i * 0.2, y: 0.91, z, ry: 0.1 * i }); }
    else if (k === 2) { b.add(cyl(0.3, 0.3, 0.02, 24), '#ffffff', CERAMIC, { x: x - 0.38, y: 0.825, z }); for (let i = 0; i < 6; i++) b.add(rbox(0.16, 0.06, 0.1, 0.03), i % 2 ? '#7a3f24' : '#8f4f2c', SOFT, { x: x - 0.38 + Math.cos(i * 1.05) * 0.16, y: 0.87, z: z + Math.sin(i * 1.05) * 0.16, ry: i }); }
    else { b.add(cyl(0.09, 0.07, 0.22, 14), '#d8574a', CERAMIC, { x: x - 0.35, y: 0.93, z }); for (let i = 0; i < 6; i++) b.add(ball(0.06, 8), ['#ffffff', '#ffd35a', '#f08a9a'][i % 3], SOFT, { x: x - 0.35 + Math.cos(i * 1.05) * 0.1, y: 1.1 + (i % 2) * 0.05, z: z + Math.sin(i * 1.05) * 0.1 }); }
    // and the candles, which nobody needs
    for (const [dx, h] of [[0.42, 0.24], [0.6, 0.17]]) b.add(cyl(0.05, 0.06, 0.03, 12), '#d9b46a', CHROME, { x: x + dx, y: 0.83, z }).add(cyl(0.022, 0.025, h, 10), '#fffdf0', SOFT, { x: x + dx, y: 0.84 + h / 2, z }).add(ball(0.026, 8), '#ffd070', glow(6), { x: x + dx, y: 0.88 + h, z, sy: 1.8 });
    if (o.c % 2) a.group.add(halo(1.5, '#7a4a18', x + 0.5, 1.1, z + 0.1)); void row;
  },
  /** A chair from somebody's kitchen. `back` turns it round. */
  supperchair(b, _a, x, z, o) {
    const s = o.back ? -1 : 1; z += s * 0.3; const c = ['#c49a66', '#8fb4ac', '#fbf6ea', '#d8574a', '#8a6844'][(o.c * 3 + (o.back ? 2 : 0)) % 5];
    b.add(rbox(0.5, 0.05, 0.48, 0.02), c, WOOD, { x, y: 0.46, z }).add(rbox(0.5, 0.12, 0.04, 0.015), c, WOOD, { x, y: 0.9, z: z - s * 0.23 }).add(rbox(0.5, 0.08, 0.04, 0.015), c, WOOD, { x, y: 0.68, z: z - s * 0.23 });
    for (const q of [-0.21, 0.21]) b.add(rbox(0.045, 0.96, 0.045, 0.01), c, WOOD, { x: x + q, y: 0.48, z: z - s * 0.23 }).add(rbox(0.045, 0.46, 0.045, 0.01), c, WOOD, { x: x + q, y: 0.23, z: z + s * 0.2 });
  },
  /** Bins that are never full. */
  cleanbins(b, _a, x, z, o) { if (o.back) z += 0.85; ['#8fb4ac', '#f3e0a8', '#e8a88a'].forEach((c, i) => { const X = x - 0.62 + i * 0.62; b.add(rbox(0.54, 0.86, 0.56, 0.07), c, PAINT, { x: X, y: 0.45, z: z - 0.3 }).add(rbox(0.58, 0.08, 0.6, 0.03), '#fbf6ea', PAINT, { x: X, y: 0.92, z: z - 0.3 }).add(rbox(0.24, 0.24, 0.01, 0.003), '#fbf6ea', PAINT, { x: X, y: 0.56, z: z - 0.015 }); }); },
  /** The ladder that goes up past the treetops and stops at the sky. It leans all the way: see `rungs` for where it runs. */
  skyladder(b, a, x, z) {
    b.add(rbox(1.3, 0.06, 0.9, 0.01), '#8f999f', STEEL, { x, y: 0.03, z: z + 0.2 });
    const n = 7;
    for (let k = 0; k < n; k++) {
      const u = new PropBuilder();
      const [p, q] = [climbAt(k / n), climbAt((k + 1) / n)];
      const [y, dz] = [q[0] - p[0], q[1] - p[1]];
      const len = Math.hypot(y, dz) + 0.05;
      const t = Math.atan2(dz, y);
      for (const s of [-1, 1]) u.add(cyl(0.05, 0.05, len, 10), '#aab4bb', STEEL, { x: s * 0.34, y: y / 2, z: dz / 2, rx: t }).add(cyl(0.02, 0.02, len, 8), '#e0b45a', STEEL, { x: s * 0.46, y: y / 2 + 0.55, z: dz / 2 + 0.42, rx: t });
      for (let i = 0; i < 9; i++) u.add(cyl(0.028, 0.028, 0.68, 7), '#c9d2d8', STEEL, { y: (y * i) / 9, z: (dz * i) / 9, rz: Math.PI / 2 });
      a.raise(u, x, p[0], z - 2 + p[1], 1, y, Math.abs(dz) + 0.6);
    }
  },
  /** Rolls under a cloth. Don't lift the cloth. */
  basket(b, _a, x, z) { b.add(cyl(0.34, 0.26, 0.3, 20), '#b08a5a', WOOD, { x, y: 0.15, z }).add(ball(0.33, 18), '#f4f4f0', CLOTH, { x, y: 0.3, z, sy: 0.42 }).add(rbox(0.3, 0.06, 0.2, 0.01), '#8c3b34', CLOTH, { x: x + 0.05, y: 0.42, z, ry: 0.4 }); },
  /* ---- behind the sky ---- */
  /** The back of the sunset: struts, cables and a great many lamps. `tall` is what folds away when it is between you and the camera. */
  skyback(b, a, x, z, o) {
    const u = new PropBuilder();
    b.add(rbox(2.04, 0.9, 0.5, 0.02), '#4a3c38', [0.6, 0.3, 0, 0.6], { x, y: 0.45, z }).add(rbox(2.04, 0.08, 0.6, 0.02), '#e0b45a', PAINT, { x, y: 0.92, z });
    for (const q of [-0.5, 0.5]) b.add(cyl(0.2, 0.26, 0.2, 16), '#23282e', STEEL, { x: x + q, y: 0.5, z: z - 0.32, rx: Math.PI / 2 }).add(cyl(0.17, 0.17, 0.03, 16), '#ff9a3a', glow(1.5), { x: x + q, y: 0.5, z: z - 0.43, rx: Math.PI / 2 });
    a.group.add(halo(2.6, '#8a4a14', x, 0.6, z - 0.7));
    // every other tile carries the wall above it
    if (o.c % 2) return;
    u.add(new THREE.BoxGeometry(4.02, 13, 0.2), '#7a4a38', [0.7, 0.1, 0, 0.5], { y: 6.5 });
    for (let y = 0; y < 6; y++) { u.add(new THREE.BoxGeometry(4.02, 0.14, 0.4), '#2c3238', STEEL, { y: 1.2 + y * 2.1, z: -0.2 }); for (let i = 0; i < 4; i++) u.add(cyl(0.26, 0.32, 0.24, 14), '#23282e', STEEL, { x: -1.5 + i, y: 0.3 + y * 2.1, z: -0.2, rx: Math.PI / 2 }).add(cyl(0.22, 0.22, 0.03, 14), (i + y + o.c) % 9 ? '#ff9a3a' : '#5a4a3a', glow((i + y + o.c) % 9 ? 1.4 : 0.1), { x: -1.5 + i, y: 0.3 + y * 2.1, z: -0.33, rx: Math.PI / 2 }); }
    for (const s of [-1.98, 0]) u.add(new THREE.BoxGeometry(0.16, 13, 0.5), '#2c3238', STEEL, { x: s, y: 6.5, z: -0.22 });
    a.raise(u, x + 1, 0.95, z + 0.2, 4, 13, 0.8);
  },
  /** Four pages behind glass, lit like a painting, with a counter at the bottom. */
  contract(b, a, x, z) {
    // it hangs on the wall, so you see it from the walkway: low enough to read
    b.add(rbox(2.6, 1.7, 0.12, 0.03), '#c49a4a', CHROME, { x, y: 1.75, z: z + 0.5, rx: 0 }).add(rbox(2.4, 1.5, 0.14, 0.01), '#f6f1e2', SOFT, { x, y: 1.75, z: z + 0.48 }).add(cyl(0.05, 0.05, 1, 8), '#3b4148', STEEL, { x: x - 1, y: 0.5, z: z + 0.5 }).add(cyl(0.05, 0.05, 1, 8), '#3b4148', STEEL, { x: x + 1, y: 0.5, z: z + 0.5 });
    for (let p = 0; p < 4; p++) { const X = x + 0.87 - p * 0.58; b.add(rbox(0.5, 1.2, 0.01, 0.002), '#fffdf4', CLOTH, { x: X, y: 1.8, z: z + 0.4 }); for (let i = 0; i < 11; i++) b.add(new THREE.BoxGeometry(p ? 0.36 : i === 1 ? 0.42 : 0.3, i === 1 && !p ? 0.05 : 0.014, 0.006), '#4a4a50', PAINT, { x: X, y: 2.28 - i * 0.1, z: z + 0.39 }); }
    b.add(rbox(0.5, 0.16, 0.03, 0.01), '#1c2229', STEEL, { x, y: 1.1, z: z + 0.39 }).add(rbox(0.3, 0.09, 0.02, 0.005), '#ffb45a', glow(2), { x, y: 1.1, z: z + 0.37 }).add(rbox(1.6, 0.06, 0.12, 0.02), '#c49a4a', CHROME, { x, y: 2.76, z: z + 0.2 }); a.group.add(halo(2.6, '#8a6424', x, 1.9, z));
  },
  /** A folding chair with an umbrella taped to it. */
  brolly(b, _a, x, z) {
    b.add(rbox(0.56, 0.05, 0.5, 0.02), '#4a6a8a', CLOTH, { x, y: 0.46, z }).add(rbox(0.56, 0.5, 0.05, 0.02), '#4a6a8a', CLOTH, { x, y: 0.8, z: z - 0.26, rx: -0.12 }); for (const s of [-0.26, 0.26]) b.add(cyl(0.018, 0.018, 0.72, 8), '#c9d2d8', CHROME, { x: x + s, y: 0.28, z, rx: 0.6 }).add(cyl(0.018, 0.018, 0.72, 8), '#c9d2d8', CHROME, { x: x + s, y: 0.28, z, rx: -0.6 });
    b.add(cyl(0.02, 0.02, 1.7, 8), '#8a6844', WOOD, { x: x + 0.34, y: 1.25, z: z - 0.26 }).add(cyl(0.02, 1, 0.34, 8, 0.004), '#a8404a', CLOTH, { x: x + 0.22, y: 2.12, z: z - 0.16 }).add(rbox(0.1, 0.14, 0.08, 0.02), '#c9ced4', PAINT, { x: x + 0.34, y: 0.82, z: z - 0.26 });
  },
  /** Crates of spare evening. */
  /** A cooling pump as big as a car. It is off, and it says it is fine. Two tiles. */
  deadpump(b, a, x, z, o) {
    const X = x + 1;
    b.add(rbox(3.5, 0.25, 1.5, 0.05), '#8b979c', STEEL, { x: X, y: 0.12, z }).add(cyl(0.52, 0.52, 1.7, 26), '#2f74b0', PAINT, { x: X - 0.75, y: 0.82, z, rz: Math.PI / 2 }).add(cyl(0.6, 0.6, 0.3, 26), '#255e90', PAINT, { x: X + 0.25, y: 0.82, z, rz: Math.PI / 2 }).add(cyl(0.7, 0.7, 0.52, 28), '#3f86c4', PAINT, { x: X + 0.95, y: 0.82, z, rx: Math.PI / 2 }).add(ring(0.72, 0.06, 28), '#255e90', PAINT, { x: X + 0.95, y: 0.82, z: z + 0.24 });
    for (let i = 0; i < 7; i++) b.add(ring(0.53, 0.035, 22), '#2a6aa2', PAINT, { x: X - 1.45 + i * 0.22, y: 0.82, z, ry: Math.PI / 2 });
    b.add(cyl(0.2, 0.2, 0.7, 14), '#5f87a8', PAINT, { x: X + 1.5, y: 1.1, z, rz: Math.PI / 2 }).add(rbox(0.5, 0.34, 0.1, 0.03), '#20262b', PAINT, { x: X - 0.75, y: 1.42, z: z + 0.1, rx: -0.5 }).add(rbox(0.36, 0.1, 0.03, 0.01), '#7dffb0', glow(1.4), { x: X - 0.75, y: 1.44, z: z + 0.16, rx: -0.5 });
    a.group.add(sign({ text: `PUMP ${o.n ?? 1}`, color: '#eaf4ff', w: 0.9, h: 0.24, box: true }, X - 0.7, 0.7, z + 0.56, 0.9));
  },
  /** The sprinkler board: six valves on the wall and nothing written under them. Two tiles. */
  pipeboard(b, _a, x, z) {
    const X = x + 1;
    b.add(rbox(3.3, 1.9, 0.12, 0.04), '#e9eff0', CLEAN, { x: X, y: 1.45, z: z - 0.78 });
    for (let i = 0; i < 6; i++) {
      const px = X - 1.35 + i * 0.54;
      b.add(cyl(0.055, 0.055, 2.3, 10), ['#8d99a6', '#a3978a', '#8a9f98'][i % 3], STEEL, { x: px, y: 1.25, z: z - 0.62 }).add(ring(0.15, 0.028, 18), i % 2 ? '#d8574a' : '#c9a23a', PAINT, { x: px, y: 1.55, z: z - 0.5 }).add(rbox(0.28, 0.035, 0.03, 0.01), i % 2 ? '#d8574a' : '#c9a23a', PAINT, { x: px, y: 1.55, z: z - 0.5 }).add(rbox(0.3, 0.12, 0.01, 0.003), '#f4eedd', PAINT, { x: px, y: 1.95, z: z - 0.7, rz: (i % 3 - 1) * 0.06 });
    }
  },
  /** A wall of books somebody has read. Two tiles. */
  books(b, _a, x, z, o) {
    const X = x + 1;
    b.add(rbox(3.9, 2.6, 0.08, 0.02), '#5a4030', WOOD, { x: X, y: 1.3, z: z - 0.86 });
    for (const s of [-1, 1]) b.add(rbox(0.08, 2.6, 0.5, 0.02), '#6a4a36', WOOD, { x: X + s * 1.94, y: 1.3, z: z - 0.64 });
    for (let j = 0; j < 6; j++) {
      b.add(new THREE.BoxGeometry(3.86, 0.05, 0.46), '#6a4a36', WOOD, { x: X, y: 0.06 + j * 0.5, z: z - 0.64 });
      if (j === 5) break;
      let px = -1.86;
      for (let i = 0; px < 1.78; i++) { const q = Math.abs(Math.sin((o.c * 31 + o.r * 17 + j * 7 + i) * 12.9898) * 43758.5) % 1; const w = 0.05 + q * 0.07; const h = 0.28 + ((q * 7) % 1) * 0.15; if (q > 0.94) { px += 0.14; continue; } b.add(new THREE.BoxGeometry(w, h, 0.3), ['#8c3b34', '#2f6f78', '#d9a53a', '#5a4a6a', '#c9b48a', '#4a6a4a', '#a8795a', '#2f3f5a'][Math.floor(q * 97) % 8], CLOTH, { x: X + px + w / 2, y: 0.09 + j * 0.5 + h / 2, z: z - 0.6, rz: q > 0.88 ? 0.16 : 0 }); px += w + 0.008; }
    }
  },
  /** Forty small drawers with brass handles. */
  catalog(b, _a, x, z) { b.add(rbox(1.6, 1.25, 0.6, 0.03), '#8a5a34', WOOD, { x, y: 0.8, z: z - 0.5 }).add(rbox(1.72, 0.07, 0.7, 0.02), '#6a4226', WOOD, { x, y: 1.46, z: z - 0.5 }); for (let i = 0; i < 40; i++) { const px = x - 0.7 + (i % 8) * 0.2; const y = 0.32 + Math.floor(i / 8) * 0.23; b.add(new THREE.BoxGeometry(0.18, 0.2, 0.02), i === 19 ? '#a8774a' : '#9a683e', WOOD, { x: px, y, z: z - 0.19 + (i === 19 ? 0.14 : 0) }).add(ball(0.018, 6), '#d9b46a', CHROME, { x: px, y, z: z - 0.17 + (i === 19 ? 0.14 : 0) }); } b.add(rbox(0.24, 0.32, 0.012, 0.004), '#dfeaf0', CLEAN, { x: x + 0.4, y: 1.5, z: z - 0.4, rx: -1.45 }); },
  /** A cot with a quilt, and one book open on it, face down. */
  cot(b, _a, x, z) { b.add(rbox(1.7, 0.12, 3.2, 0.04), '#6a5a44', WOOD, { x, y: 0.34, z: z + 0.9 }).add(rbox(1.6, 0.2, 3, 0.08), '#e8dcc4', CLOTH, { x, y: 0.5, z: z + 0.9 }).add(rbox(1.66, 0.1, 2.1, 0.05), '#6f8f8a', CLOTH, { x, y: 0.62, z: z + 1.35 }).add(rbox(1.1, 0.18, 0.5, 0.08), '#fbf6ea', CLOTH, { x, y: 0.66, z: z - 0.25 }).add(rbox(0.5, 0.05, 0.36, 0.01), '#a8323a', CLOTH, { x: x + 0.2, y: 0.71, z: z + 0.9, ry: 0.4 }); for (let i = 0; i < 6; i++) b.add(new THREE.BoxGeometry(0.5, 0.012, 0.5), ['#c98a5a', '#8f6a9a', '#d9b46a'][i % 3], CLOTH, { x: x - 0.5 + (i % 3) * 0.5, y: 0.675, z: z + 1 + Math.floor(i / 3) * 0.7 }); for (const s of [-1, 1]) for (const q of [-0.5, 2.3]) b.add(cyl(0.05, 0.05, 0.3, 8), '#4a3a2a', WOOD, { x: x + s * 0.74, y: 0.15, z: z + q }); },
  /** Where an iron wheel of the pump hall stands. The script builds the wheel itself. */
  wheelspot() {},
  /** What the computer thinks: everything in range. */
  queue(b, a, x, z) {
    b.add(rbox(1.7, 0.75, 0.8, 0.06), '#dfe7e8', CLEAN, { x, y: 0.38, z: z - 0.2 }).add(rbox(1.5, 0.08, 0.5, 0.02), '#5f6c72', PAINT, { x, y: 0.8, z: z - 0.05, rx: 0.16 }).add(rbox(1.5, 0.95, 0.08, 0.03), '#20262b', PAINT, { x, y: 1.5, z: z - 0.5 });
    a.group.add(sign({ text: 'ALL IN RANGE', sub: 'POWER NEEDED ELSEWHERE TONIGHT. THANK YOU.', color: '#7dffb0', w: 1.4, h: 0.85 }, x, 1.5, z - 0.45, 1.1), halo(2.6, '#1c6a48', x, 1.5, z - 0.2));
  },
  /** Stairs that go down under the park. Two tiles; you come to it from the north. */
  pumpdoor(b, a, x, z) {
    const X = x + 1;
    b.add(new THREE.BoxGeometry(3.3, 0.03, 1.7), '#0d1216', CLEAN, { x: X, y: 0.02, z: z + 0.05 });
    for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(3.1, 0.03, 0.3), ['#b4bcbe', '#8b9598', '#5f6a6e', '#364044'][i], CLEAN, { x: X, y: 0.045 - i * 0.004, z: z - 0.62 + i * 0.36 });
    for (const s of [-1, 1]) b.add(rbox(0.24, 0.9, 1.9, 0.05), '#dfe7e8', CLEAN, { x: X + s * 1.75, y: 0.45, z: z + 0.02 }).add(cyl(0.03, 0.03, 1.8, 7), '#5f87a8', STEEL, { x: X + s * 1.75, y: 1.02, z, rx: Math.PI / 2 });
    b.add(rbox(3.7, 0.9, 0.24, 0.05), '#dfe7e8', CLEAN, { x: X, y: 0.45, z: z + 0.92 }).add(rbox(3.72, 0.16, 0.26, 0.02), '#3f86c4', PAINT, { x: X, y: 0.72, z: z + 0.92 });
    b.add(cyl(0.05, 0.05, 2.3, 8), '#3f4a4e', STEEL, { x: X - 1.75, y: 1.15, z: z - 0.95 }).add(rbox(1.5, 0.42, 0.06, 0.02), '#2f6f86', PAINT, { x: X - 1.15, y: 2.1, z: z - 0.95 });
    a.group.add(sign({ text: 'PUMP HALL', color: '#ffffff', w: 1.4, h: 0.32 }, X - 1.15, 2.1, z - 0.9, 0.9), halo(3, '#2a5a7a', X, 0.5, z + 0.1));
  },
  /** Two feet of steel for a screen that is hung on by the script. Three tiles. */
  screenfeet(b, _a, x, z) { for (const s of [-1, 1]) b.add(rbox(0.9, 0.18, 1.5, 0.04), '#2a3036', STEEL, { x: x + TILE3 + s * 2.3, y: 0.09, z }).add(rbox(0.16, 1.5, 0.16, 0.03), '#3a4248', STEEL, { x: x + TILE3 + s * 2.3, y: 0.9, z }); },
  /** A card table, a shoe box with a slot in it, and not enough pens. */
  ballots(b, _a, x, z) {
    b.add(rbox(1.7, 0.06, 0.95, 0.02), '#8a5f3a', WOOD, { x, y: 0.74, z });
    for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(cyl(0.025, 0.025, 0.72, 6), '#5f6a6e', STEEL, { x: x + s * 0.74, y: 0.36, z: z + q * 0.38 });
    b.add(rbox(0.52, 0.32, 0.34, 0.02), '#d8c9a4', WOOD, { x: x - 0.4, y: 0.93, z }).add(new THREE.BoxGeometry(0.26, 0.01, 0.04), '#1c1a16', PAINT, { x: x - 0.4, y: 1.095, z });
    for (let i = 0; i < 14; i++) b.add(new THREE.BoxGeometry(0.15, 0.004, 0.1), i % 3 ? '#f8f3e4' : '#efe6cc', PAINT, { x: x + 0.1 + ((i * 7) % 10) * 0.06, y: 0.775 + i * 0.003, z: z - 0.3 + ((i * 5) % 9) * 0.07, ry: i * 1.3 });
    for (let i = 0; i < 2; i++) b.add(cyl(0.008, 0.008, 0.15, 5), i ? '#2f4f8a' : '#1c1a16', PAINT, { x: x + 0.3 + i * 0.16, y: 0.83, z: z + 0.26, rz: Math.PI / 2, ry: 0.5 + i });
  },
  /** One tile of a crowd. `turn` is where they look. */
  crowd(b, _a, x, z, o) { const n = o.c * 31 + o.r * 7; for (const [i, dx, dz] of [[0, -0.5, -0.36], [1, 0.45, -0.1], [2, -0.12, 0.55]] as const) folk(b, n + i * 13, x + dx + Math.sin(n * 3 + i) * 0.14, 0, z + dz + Math.cos(n * 5 + i) * 0.12, (o.turn ?? Math.PI) + Math.sin(n + i * 2) * 0.3); },
  /** Somebody left their buckets where they were standing. */
  pails(b, _a, x, z, o) { for (let i = 0; i < 3; i++) b.add(cyl(0.17, 0.13, 0.28, 12, 0.01), ['#d8574a', '#5f87a0', '#c9d2da', '#f0c86a'][(i + o.c) % 4], PAINT, { x: x - 0.45 + i * 0.42, y: i === 1 ? 0.13 : 0.14, z: z + Math.sin(i * 4 + o.r) * 0.3, rz: i === 1 ? 1.5 : 0 }); },
  spares(b, _a, x, z, o) { b.add(rbox(1.5, 0.8, 1, 0.04), '#6a5038', WOOD, { x, y: 0.4, z, ry: 0.1 }); for (let i = 0; i < 6; i++) b.add(ball(0.17, 12), (i + o.c) % 4 ? '#ffd8a0' : '#b0a0e0', glow((i + o.c) % 3 ? 0.25 : 1.2), { x: x - 0.45 + (i % 3) * 0.44, y: 0.88, z: z - 0.2 + Math.floor(i / 3) * 0.4 }); b.add(rbox(0.7, 0.24, 0.01, 0.003), '#f0e4c8', PAINT, { x, y: 0.45, z: z + 0.51, ry: 0.1 }); },
};
/** Where the ladder is at `k`, 0 to 1: how high, and how far north. It starts at the hedge and stops at the sky. */
export const TOP_Y = 17.5;
export const climbAt = (k: number): [y: number, z: number] => [k * TOP_Y, 1.6 - k * 14.4];
/** What is up there: a ledge, an open hatch, and a cloud with a serial number. */
export function skyTop(x: number): THREE.Group {
  const g = new THREE.Group();
  const b = new PropBuilder();
  const z = -13.6;
  b.add(rbox(7.4, 0.12, 1.9, 0.03), '#8f999f', STEEL, { x: x + 1.6, y: TOP_Y - 0.06, z: z + 0.85 });
  for (let i = 0; i < 18; i++) b.add(rbox(0.03, 0.02, 1.8, 0.004), '#6f7a80', STEEL, { x: x - 1.9 + i * 0.41, y: TOP_Y + 0.01, z: z + 0.85 });
  for (const s of [-1.9, 1.2, 3.2, 5.2]) b.add(cyl(0.03, 0.03, 1, 8), '#e0b45a', STEEL, { x: x + s, y: TOP_Y + 0.5, z: z + 1.75 });
  b.add(cyl(0.025, 0.025, 4.1, 8), '#e0b45a', STEEL, { x: x + 3.2, y: TOP_Y + 1, z: z + 1.75, rz: Math.PI / 2 }).add(cyl(0.02, 0.02, 4.1, 8), '#e0b45a', STEEL, { x: x + 3.2, y: TOP_Y + 0.55, z: z + 1.75, rz: Math.PI / 2 });
  // the hatch, open, with the night in it
  b.add(rbox(1.5, 2.2, 0.06, 0.02), '#0b1018', CLEAN, { x: x + 0.6, y: TOP_Y + 1.1, z: z + 0.02 }).add(rbox(0.1, 2.3, 0.12, 0.02), '#c9d2d8', STEEL, { x: x - 0.2, y: TOP_Y + 1.12, z: z + 0.04 }).add(rbox(0.1, 2.3, 0.12, 0.02), '#c9d2d8', STEEL, { x: x + 1.4, y: TOP_Y + 1.12, z: z + 0.04 }).add(rbox(1.7, 0.1, 0.12, 0.02), '#c9d2d8', STEEL, { x: x + 0.6, y: TOP_Y + 2.26, z: z + 0.04 }).add(rbox(0.06, 2.1, 1.35, 0.02), '#e2a07a', PAINT, { x: x - 0.28, y: TOP_Y + 1.1, z: z + 0.7 });
  for (let i = 0; i < 9; i++) b.add(cyl(0.006, 0.006, 0.5, 4, 0.002), '#9fc4e8', glow(0.7), { x: x + 0.05 + ((i * 7) % 11) * 0.11, y: TOP_Y + 0.4 + ((i * 5) % 9) * 0.2, z: z + 0.06 });
  g.add(b.build('#ffe0b0', 0.15));
  // the cloud is paint on a panel. Up close you can see the brush
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 420;
  const p = c.getContext('2d')!;
  for (const [cx, cy, rx, ry, col] of [[330, 220, 280, 70, 'rgba(255,226,190,.95)'], [520, 180, 230, 84, 'rgba(255,236,206,.97)'], [700, 230, 260, 62, 'rgba(255,222,186,.95)'], [500, 262, 400, 42, 'rgba(226,150,120,.75)']] as const) { p.fillStyle = col; p.beginPath(); p.ellipse(cx, cy, rx, ry, 0, 0, 7); p.fill(); }
  p.strokeStyle = 'rgba(255,255,255,.35)'; p.lineWidth = 3; for (let i = 0; i < 26; i++) { p.beginPath(); p.moveTo(140 + i * 28, 170 + (i % 5) * 22); p.lineTo(220 + i * 28, 164 + (i % 5) * 22); p.stroke(); }
  p.fillStyle = '#7a4a3a'; p.font = '700 40px "Courier New", monospace'; p.fillText('CLOUD 0417-C', 560, 250); p.font = '700 24px "Courier New", monospace'; p.fillText('THIS SIDE IN', 564, 284);
  const tex = texture(c);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false }));
  q.position.set(x + 5.9, TOP_Y + 2.1, z - 0.02);
  q.userData.own = true;
  g.add(q);
  return g;
}
/** The night on the other side: a road with trucks on it, a fence, and tents as far as you can see. Everything is forty feet down. */
export function waiting(w: number): { group: THREE.Group; tick: (t: number) => void } {
  const g = new THREE.Group();
  const Y = -12;
  const dice = (n: number): number => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const flat = (W: number, D: number, x: number, z: number, y: number, color: string, rough = 0.9): void => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); g.add(m); };
  flat(w + 260, 230, w / 2, -92, Y, '#232c28'); flat(w + 260, 11, w / 2, -13, Y + 0.03, '#2b3038', 0.35); flat(w + 260, 24, w / 2, 8, Y, '#1a2020');
  const b = new PropBuilder();
  for (let i = 0; i < 40; i++) b.add(new THREE.BoxGeometry(2.4, 0.04, 0.16), '#c9c4a8', PAINT, { x: -50 + i * 5, y: Y + 0.06, z: -13 });
  for (let i = 0; i < 56; i++) b.add(new THREE.BoxGeometry(0.1, 2.6, 0.1), '#7d868c', STEEL, { x: -50 + i * 3.4, y: Y + 1.3, z: -21 });
  for (const y of [0.5, 1.4, 2.4]) b.add(new THREE.BoxGeometry(190, 0.05, 0.05), '#7d868c', STEEL, { x: 44, y: Y + y, z: -21 });
  // a man in a poncho, by the fence
  b.add(cyl(0.12, 0.62, 1.3, 14), '#d9b43a', CLOTH, { x: 22, y: Y + 0.95, z: -22.2 }).add(ball(0.2, 12), '#b98a6a', SOFT, { x: 22, y: Y + 1.8, z: -22.2 }).add(cyl(0.06, 0.06, 0.8, 8), '#d9b43a', CLOTH, { x: 22.45, y: Y + 1.9, z: -22.2, rz: -0.5 });
  // the clinic tent
  b.add(rbox(9, 3, 6, 0.3), '#e8ecea', CLOTH, { x: 58, y: Y + 1.5, z: -34 }).add(new THREE.BoxGeometry(1.6, 0.44, 0.05), '#d8453a', glow(0.9), { x: 58, y: Y + 2.2, z: -30.9 }).add(new THREE.BoxGeometry(0.44, 1.6, 0.05), '#d8453a', glow(0.9), { x: 58, y: Y + 2.2, z: -30.9 });
  g.add(b.build('#8fb0d0', 0.1));
  const COLORS = ['#6d8f96', '#a8795a', '#8a8f5a', '#7a6a8c', '#b0a48c', '#5f7a6a', '#96584a'];
  const tents = new PropBuilder();
  const lit = new PropBuilder();
  for (let i = 0; i < 620; i++) {
    const row = Math.floor(i / 34);
    const x = -46 + (i % 34) * 5.4 + (dice(i) - 0.5) * 2.6 + (row % 2) * 2.4;
    const z = -26.5 - row * 5.2 + (dice(i + 900) - 0.5) * 2;
    if (Math.abs(x - 58) < 6.5 && z > -40) continue;
    const k = 0.85 + dice(i + 50) * 0.4;
    tents.add(cyl(0.05, 1.7 * k, 1.75 * k, 4, 0.001), COLORS[Math.floor(dice(i + 200) * 7)], [0.95, 0, 0, 0.4], { x, y: Y + 0.87 * k, z, ry: Math.PI / 4 + dice(i + 70) * 0.7 });
    if (dice(i + 400) > 0.52) lit.add(new THREE.BoxGeometry(0.28, 0.28, 0.28), '#ffc87a', glow(3), { x: x + 1.2, y: Y + 1.25, z: z + 1.5 });
  }
  g.add(tents.build('#8fb0d0', 0.05), lit.build('#ffc87a', 0));
  // trucks with their lights off
  const trucks = [0, 1, 2, 3].map((i) => { const u = new PropBuilder(); u.add(rbox(6.4, 2.7, 2.4, 0.08), i % 2 ? '#8fa0a4' : '#a39a8c', PAINT, { y: 1.9 }).add(rbox(1.9, 2.1, 2.3, 0.2), '#c4c9c8', PAINT, { x: 4.3, y: 1.5 }).add(rbox(0.1, 0.8, 1.9, 0.02), '#1c252c', CLEAN, { x: 5.25, y: 2 }); for (const x of [-2.2, -1.1, 4]) for (const s of [-1, 1]) u.add(cyl(0.48, 0.48, 0.3, 12), '#14171a', RUBBER, { x, y: 0.48, z: s * 1.1, rx: Math.PI / 2 }); const q = u.build('#8fb0d0', 0.15); q.rotation.y = i % 2 ? Math.PI : 0; g.add(q); return q; });
  return { group: g, tick: (t) => trucks.forEach((q, i) => { const s = i % 2 ? -1 : 1; const x = (((t * (3.4 + i * 0.5) + i * 47) % 190) + 190) % 190; q.position.set(s > 0 ? x - 50 : 140 - x, Y, s > 0 ? -10.4 : -15.6); }) };
}
/** Faces on a belt, a metre apart, each one about to smile. The script slides them along and starts over every metre, so it never ends. */
export function faces(n: number): THREE.Mesh {
  const b = new PropBuilder();
  for (let i = 0; i < n; i++) {
    // the same row every metre is what makes the trick work, so they differ only in ways you don't catch
    const X = i;
    b.add(ball(0.24, 18), '#e2b696', SOFT, { x: X, y: 0, sz: 0.42, sy: 1.22 }).add(ball(0.05, 10), '#dba98a', SOFT, { x: X, y: -0.01, z: 0.11 }).add(ring(0.07, 0.013, 14, Math.PI), '#a8453f', CLOTH, { x: X, y: -0.09, z: 0.085, rz: Math.PI });
    for (const s of [-1, 1]) b.add(ball(0.034, 10), '#ffffff', CLEAN, { x: X + s * 0.085, y: 0.055, z: 0.082 }).add(ball(0.018, 8), '#3a5a6a', CLEAN, { x: X + s * 0.085, y: 0.055, z: 0.108 }).add(rbox(0.07, 0.014, 0.02, 0.004), '#5a3a28', CLOTH, { x: X + s * 0.085, y: 0.115, z: 0.088, rz: -s * 0.12 });
    b.add(rbox(0.1, 0.13, 0.008, 0.002), '#fffdf4', CLOTH, { x: X + 0.2, y: -0.22, z: 0.05, rz: -0.2 });
  }
  return b.build('#ffd0d8', 0.2);
}
