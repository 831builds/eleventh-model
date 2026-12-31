/** Things that only exist in and around Commons. */
import type { Area } from './Area';
import { ball, CERAMIC, CHROME, cyl, glow, halo, PAINT, PropBuilder, rbox, ring, RUBBER, sign, STEEL, type Stuff } from './engine';

type O = Record<string, any> & { c: number; r: number; first: boolean };
type Prop = (b: PropBuilder, a: Area, x: number, z: number, o: O) => void;
const WOOD: Stuff = [0.8, 0, 0, 0.5];
const CLOTH: Stuff = [0.92, 0, 0, 0.2];
const LEAF: Stuff = [0.95, 0, 0, 0.5];
const SOFT: Stuff = [0.8, 0, 0, 0.3];
const CLEAN: Stuff = [0.35, 0.05, 0, 0.1];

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
  bluephone(b, a, x, z) {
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
};
