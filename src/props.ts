/** Things that stand around. A chapter's map says which letter is which. Each one builds itself into the area's one mesh. */
import * as THREE from 'three';
import type { Area } from './Area';
import { dice } from './clutter';
import { print } from './look';
import { TOWN } from './town';
import { PROPS3 } from './props3';
import { CLUTTER } from './clutter';
import { ball, cable, CERAMIC, CHROME, cyl, glow, halo, PAINT, type PropBuilder, rbox, ring, RUBBER, sign, STEEL, type Stuff } from './engine';

type O = Record<string, any> & { c: number; r: number; first: boolean };
type Prop = (b: PropBuilder, a: Area, x: number, z: number, o: O) => void;
const WOOD: Stuff = [0.8, 0, 0, 0.5];
const CLOTH: Stuff = [0.9, 0, 0, 0.2];
const pick = <T>(l: readonly T[], o: O): T => l[(o.c * 7 + o.r * 5) % l.length];
const text = (a: Area, t: string, x: number, y: number, z: number, o: O, w = 1.7, h = 0.5, k = 1.3): void => { a.group.add(sign({ text: t, sub: o.sub, color: o.color ?? '#ffc75a', w: o.w ?? w, h: o.h ?? h, box: o.box ?? true }, x, y, z, k)); };

export const PROPS: Record<string, Prop> = {
  crate(b, _a, x, z, o) {
    const h = 0.8 + ((o.c * 3 + o.r) % 3) * 0.2;
    b.add(rbox(1.3, h, 1.2, 0.05), pick(['#7a5a34', '#6a4a2c', '#5a6a5e'], o), WOOD, { x, y: h / 2, z, ry: ((o.c * 5) % 7) * 0.06 - 0.18 });
    for (const s of [-1, 1]) b.add(rbox(1.36, 0.1, 0.06, 0.02), '#2a2d33', STEEL, { x, y: h / 2 + s * h * 0.32, z: z + 0.62, ry: 0 });
    if ((o.c + o.r) % 2) b.add(rbox(0.8, 0.6, 0.8, 0.05), '#8a6a3c', WOOD, { x: x + 0.1, y: h + 0.3, z: z - 0.05, ry: 0.4 });
  },
  barrel(b, _a, x, z, o) {
    for (const [dx, dz, k] of [[-0.3, 0.1, 1], [0.42, -0.2, 0.9]] as const) b.add(cyl(0.38 * k, 0.38 * k, 1.05 * k, 18), pick(['#23516b', '#7a3a26', '#5b6a5e'], o), PAINT, { x: x + dx, y: 0.52 * k, z: z + dz }).add(ring(0.38 * k, 0.03, 18), '#2a2d33', STEEL, { x: x + dx, y: 0.7 * k, z: z + dz, rx: Math.PI / 2 });
  },
  cone(b, _a, x, z) { b.add(rbox(0.5, 0.05, 0.5, 0.02), '#23262c', RUBBER, { x, y: 0.03, z }).add(cyl(0.05, 0.2, 0.62, 16), '#e0561c', PAINT, { x, y: 0.36, z }).add(cyl(0.115, 0.145, 0.13, 16), '#f4efe2', PAINT, { x, y: 0.4, z }); },
  /** An oil drum with a fire in it. */
  fire(b, a, x, z) {
    b.add(cyl(0.42, 0.36, 0.85, 18), '#6b3a26', STEEL, { x, y: 0.43, z }).add(cyl(0.34, 0.34, 0.06, 16), '#ff7a2e', glow(3.2), { x, y: 0.86, z });
    a.group.add(halo(4.2, '#8a4214', x, 1.1, z + 0.3));
  },
  lamp(b, a, x, z, o) {
    // indoors a street lamp would be silly
    if (a.skin && ['clean', 'panel', 'cold'].includes(a.skin.wall)) return CLUTTER.floorlamp(b, a, x, z, o);
    b.add(cyl(0.06, 0.09, 3.1, 10), '#3a4048', STEEL, { x, y: 1.55, z }).add(rbox(0.5, 0.1, 0.24, 0.04), '#23262c', STEEL, { x: x + 0.15, y: 3.1, z }).add(rbox(0.42, 0.05, 0.18, 0.02), o.color ?? '#ffc06a', glow(o.dead ? 0 : 5), { x: x + 0.15, y: 3.03, z });
    if (!o.dead) a.group.add(halo(3.6, o.halo ?? '#7a4a16', x + 0.15, 2.9, z + 0.2));
  },
  /** String lights between two posts. */
  lights(b, a, x, z, o) {
    const n = o.n ?? 6;
    for (let i = 0; i < n; i++) { const u = i / (n - 1); b.add(ball(0.07, 8), ['#ffd45a', '#ff8f5a', '#7fe0c0', '#ff7fae'][i % 4], glow(3), { x: x + (u - 0.5) * (o.len ?? 4), y: 2.9 - Math.sin(u * Math.PI) * 0.45, z }); }
    b.add(cable([[x - (o.len ?? 4) / 2, 2.98, z], [x, 2.53, z], [x + (o.len ?? 4) / 2, 2.98, z]], 0.015), '#15171b', RUBBER);
    void a;
  },
  /** A market stall with a striped roof and something on the counter. */
  stall(b, a, x, z, o) {
    const [c1, c2] = o.roof ?? pick([['#8c3b34', '#d8cdb8'], ['#2f6f78', '#d8cdb8'], ['#6a4a7a', '#e0c890'], ['#3f6a4a', '#d8cdb8']], o);
    const w = o.wide ?? 1.9;
    b.add(rbox(w, 0.85, 0.85, 0.04), '#5a4632', WOOD, { x, y: 0.43, z: z + 0.25 }).add(rbox(w + 0.12, 0.08, 1, 0.03), '#7a6246', WOOD, { x, y: 0.89, z: z + 0.25 });
    for (const s of [-1, 1]) b.add(cyl(0.04, 0.04, 2.3, 8), '#4a4f58', STEEL, { x: x + s * (w / 2 + 0.02), y: 1.15, z: z + 0.65 }).add(cyl(0.04, 0.04, 2.5, 8), '#4a4f58', STEEL, { x: x + s * (w / 2 + 0.02), y: 1.25, z: z - 0.6 });
    const k = Math.round(w / 0.32);
    for (let i = 0; i < k; i++) b.add(rbox(w / k + 0.01, 0.05, 1.75, 0.015), i % 2 ? c2 : c1, CLOTH, { x: x - w / 2 + (i + 0.5) * (w / k), y: 2.4, z: z + 0.1, rx: 0.12 });
    const kind = o.goods ?? 'mix';
    for (let i = 0; i < 7; i++) {
      const X = x - w / 2 + 0.2 + i * ((w - 0.4) / 6);
      const Z = z + 0.1 + (i % 2) * 0.3;
      if (kind === 'battery') b.add(rbox(0.17, 0.2, 0.12, 0.02), ['#d9a53a', '#b8452f', '#2f7f8a'][i % 3], PAINT, { x: X, y: 1.03, z: Z }).add(cyl(0.02, 0.02, 0.05, 6), '#cfd6de', CHROME, { x: X, y: 1.15, z: Z });
      else if (kind === 'radio') b.add(rbox(0.22, 0.17, 0.1, 0.02), ['#2a2d33', '#7a3a26', '#3f5a4a'][i % 3], PAINT, { x: X, y: 1.02, z: Z, ry: 0.2 * (i % 3) }).add(cyl(0.006, 0.006, 0.3, 5, 0.001), '#cfd6de', CHROME, { x: X + 0.08, y: 1.22, z: Z }).add(rbox(0.1, 0.02, 0.02, 0.005), '#ffb347', glow(1.5), { x: X, y: 1.05, z: Z + 0.06 });
      else if (kind === 'soup') b.add(cyl(0.11, 0.07, 0.1, 14), '#e8e2d0', CERAMIC, { x: X, y: 0.98, z: Z }).add(cyl(0.09, 0.09, 0.02, 12), '#b8662c', glow(0.15), { x: X, y: 1.02, z: Z });
      else if (kind === 'fish') b.add(rbox(0.12, 0.05, 0.34, 0.02), '#a8b8c4', CHROME, { x: X, y: 0.97, z: Z, ry: 0.3 });
      else if (kind === 'paper') b.add(rbox(0.22, 0.01 + (i % 3) * 0.02, 0.28, 0.004), '#efe8d6', CLOTH, { x: X, y: 0.95, z: Z, ry: i * 0.3 });
      else b.add(rbox(0.16, 0.12 + (i % 3) * 0.06, 0.16, 0.03), ['#c9702c', '#8a9a3a', '#7a4a7a', '#c4b040'][i % 4], PAINT, { x: X, y: 1, z: Z, ry: i * 0.4 });
    }
    b.add(rbox(0.3, 0.05, 0.08, 0.02), '#ffd9a0', glow(5), { x, y: 2.2, z: z + 0.3 });
    a.group.add(halo(3.2, '#7a4a16', x, 1.7, z + 0.7));
    if (o.text) text(a, o.text, x, 2.72, z + 0.95, o, w, 0.4);
  },
  /** Volt's switchboard: a wall of batteries and cables. */
  board(b, a, x, z, o) {
    b.add(rbox(1.9, 2.4, 0.5, 0.05), '#2c3036', STEEL, { x, y: 1.2, z });
    for (let i = 0; i < 24; i++) b.add(rbox(0.2, 0.26, 0.1, 0.02), ['#d9a53a', '#b8452f', '#2f7f8a', '#8a9a3a'][(i * 5 + 1) % 4], PAINT, { x: x - 0.75 + (i % 6) * 0.3, y: 0.45 + Math.floor(i / 6) * 0.42, z: z + 0.29 });
    for (let i = 0; i < 6; i++) b.add(ball(0.035, 8), i % 3 ? '#7dffb0' : '#ffb347', glow(2.5), { x: x - 0.75 + i * 0.3, y: 2.2, z: z + 0.27 });
    for (let i = 0; i < 4; i++) b.add(cable([[x - 0.6 + i * 0.4, 2.3, z + 0.2], [x - 0.8 + i * 0.6, 2.75, z + 0.4], [x - 1.4 + i * 0.95, 3, z]], 0.03), ['#c43f55', '#d9a53a', '#15171b', '#2f7f8a'][i], RUBBER);
    if (o.text) text(a, o.text, x, 2.6, z + 0.35, o);
  },
  cart(b, a, x, z, o) {
    b.add(rbox(1.8, 0.75, 0.95, 0.06), '#8c3b34', PAINT, { x, y: 0.72, z }).add(rbox(1.95, 0.07, 1.1, 0.03), '#c9ced6', CHROME, { x, y: 1.12, z });
    for (const s of [-0.7, 0.7]) b.add(ring(0.28, 0.07, 18), '#17181b', RUBBER, { x: x + s, y: 0.3, z: z + 0.5 });
    b.add(cyl(0.3, 0.27, 0.4, 20), '#aab2bd', CHROME, { x: x - 0.45, y: 1.35, z }).add(cyl(0.26, 0.26, 0.03, 20), '#b8662c', glow(0.4), { x: x - 0.45, y: 1.54, z }).add(cyl(0.22, 0.2, 0.3, 20), '#aab2bd', CHROME, { x: x + 0.2, y: 1.3, z: z - 0.1 });
    for (let i = 0; i < 4; i++) b.add(cyl(0.1, 0.06, 0.08, 12), '#e8e2d0', CERAMIC, { x: x + 0.62, y: 1.2 + i * 0.05, z: z + 0.2 });
    for (const s of [-1, 1]) b.add(cyl(0.03, 0.03, 1.4, 8), '#4a4f58', STEEL, { x: x + s * 0.92, y: 1.8, z: z - 0.4 });
    b.add(rbox(2.1, 0.06, 1.5, 0.02), '#c9502c', CLOTH, { x, y: 2.5, z: z + 0.1, rx: 0.1 });
    b.add(ball(0.13, 12), '#ff6a3a', glow(2.4), { x: x - 0.8, y: 2.25, z: z + 0.7 }).add(ball(0.13, 12), '#ff6a3a', glow(2.4), { x: x + 0.8, y: 2.25, z: z + 0.7 });
    a.group.add(halo(3.6, '#8a3a14', x, 1.8, z + 0.8));
    if (o.text) text(a, o.text, x, 2.75, z + 0.6, o);
  },
  table(b, _a, x, z, o) {
    b.add(cyl(0.6, 0.6, 0.07, 22), pick(['#7a6246', '#6a4a7a', '#4a5a5e'], o), WOOD, { x, y: 0.78, z }).add(cyl(0.05, 0.05, 0.76, 8), '#3a4048', STEEL, { x, y: 0.38, z });
    for (const [dx, dz] of [[-0.85, 0], [0.85, 0.1], [0, -0.85]]) b.add(cyl(0.2, 0.17, 0.46, 12), '#b5521f', PAINT, { x: x + dx, y: 0.23, z: z + dz });
    b.add(cyl(0.06, 0.05, 0.1, 10), '#e8e2d0', CERAMIC, { x: x + 0.2, y: 0.86, z: z + 0.1 });
  },
  bench(b, _a, x, z) { b.add(rbox(1.8, 0.1, 0.5, 0.03), '#7a6246', WOOD, { x, y: 0.48, z }); for (const s of [-0.7, 0.7]) b.add(rbox(0.1, 0.46, 0.45, 0.02), '#3a4048', STEEL, { x: x + s, y: 0.23, z }); },
  chair(b, _a, x, z) { b.add(rbox(0.55, 0.07, 0.5, 0.02), '#6a4a2c', WOOD, { x, y: 0.46, z }).add(rbox(0.55, 0.6, 0.06, 0.02), '#6a4a2c', WOOD, { x, y: 0.8, z: z - 0.24 }); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(cyl(0.025, 0.025, 0.45, 6), '#3a4048', STEEL, { x: x + dx * 0.23, y: 0.22, z: z + dz * 0.2 }); },
  phone(b, a, x, z) {
    b.add(rbox(0.9, 2.3, 0.8, 0.05), '#2f6f78', PAINT, { x, y: 1.15, z: z - 0.1 }).add(rbox(0.66, 1.3, 0.1, 0.02), '#0f1a22', [0.1, 0.2, 0, 0], { x, y: 1.35, z: z + 0.28 }).add(rbox(0.26, 0.4, 0.14, 0.03), '#1c1e22', STEEL, { x, y: 1.3, z: z + 0.36 }).add(rbox(0.07, 0.3, 0.07, 0.02), '#15171b', RUBBER, { x: x - 0.17, y: 1.32, z: z + 0.42 });
    text(a, 'PHONE', x, 2.2, z + 0.32, { c: 0, r: 0, first: true, color: '#8fe6ff' }, 0.8, 0.24);
  },
  /** A big public screen. */
  screen(b, a, x, z, o) {
    for (const s of [-1, 1]) b.add(cyl(0.07, 0.07, 3.2, 8), '#3a4048', STEEL, { x: x + s * 1.1, y: 1.6, z });
    b.add(rbox(3, 1.7, 0.2, 0.05), '#15171b', STEEL, { x, y: 2.6, z }).add(rbox(2.8, 1.5, 0.04, 0.03), o.tint ?? '#24507a', glow(0.8), { x, y: 2.6, z: z + 0.12 });
    a.group.add(halo(5, '#1d4a72', x, 2.4, z + 0.7));
    if (o.text) text(a, o.text, x, 2.6, z + 0.17, { ...o, box: false }, 2.6, 0.7, 1.4);
  },
  van(b, _a, x, z, o) {
    if (!o.first) return;
    const X = x + 1;
    const Z = z + 0.9;
    b.add(rbox(4, 1.9, 2, 0.25), '#d8dde4', PAINT, { x: X, y: 1.45, z: Z }).add(rbox(1.2, 1.2, 1.9, 0.25), '#c4cad3', PAINT, { x: X + 2.3, y: 1.05, z: Z }).add(rbox(4.02, 0.28, 2.04, 0.05), '#e14a7d', PAINT, { x: X, y: 1.2, z: Z }).add(rbox(0.06, 0.6, 1.5, 0.03), '#26333f', [0.1, 0.3, 0, 0], { x: X + 2.72, y: 1.35, z: Z, rz: 0.2 });
    for (const [dx, dz] of [[-1.3, 0.95], [1.9, 0.95], [-1.3, -0.95], [1.9, -0.95]]) b.add(ring(0.34, 0.15, 18), '#16171b', RUBBER, { x: X + dx, y: 0.42, z: Z + dz });
    for (const dz of [-0.6, 0.6]) b.add(rbox(0.05, 0.16, 0.26, 0.03), '#fff3cf', glow(5), { x: X + 2.92, y: 0.85, z: Z + dz });
  },
  pillar(b, _a, x, z) { b.add(rbox(1.5, 5, 1.5, 0.1), '#6a6660', [0.8, 0, 0, 1], { x, y: 2.5, z }).add(rbox(1.56, 0.3, 1.56, 0.04), '#c79a1c', PAINT, { x, y: 0.4, z }); },
  tarp(b, _a, x, z, o) { for (const s of [-1, 1]) b.add(cyl(0.04, 0.04, 2.6, 8), '#4a4f58', STEEL, { x: x + s * 0.9, y: 1.3, z }); b.add(rbox(2.1, 0.05, 2, 0.02), pick(['#2f6f78', '#8a5a2a', '#5a4a6a'], o), CLOTH, { x, y: 2.62, z, rx: 0.1, rz: 0.06 }); },
  shelf(b, _a, x, z, o) {
    const k = Math.floor(dice(o.c, o.r) * 3);
    const flat = (w: number, h: number, d: number): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d);
    const wood = ['#5a4634', '#6a7a70', '#4a3a2c'][k];
    b.add(flat(1.76, 2, 0.06), '#2a2420', WOOD, { x, y: 1, z: z - 0.68 });
    for (const s of [-1, 1]) b.add(flat(0.06, 2.05, 0.52), wood, WOOD, { x: x + s * 0.88, y: 1.02, z: z - 0.44 });
    for (let r = 0; r < 5; r++) {
      const y = 0.12 + r * 0.47;
      b.add(flat(1.76, 0.05, 0.52), wood, WOOD, { x, y, z: z - 0.44 });
      if (r === 4) continue;
      let q = -0.8;
      for (let i = 0; q < 0.7; i++) {
        const d = dice(o.c * 9 + i, o.r * 7 + r);
        const w = k === 1 ? 0.07 + d * 0.05 : k === 0 ? 0.3 + d * 0.16 : 0.09 + d * 0.22;
        const h = k === 1 ? 0.3 + d * 0.08 : 0.16 + d * 0.22;
        if (d > 0.13) b.add(flat(w - 0.012, h, 0.34), k === 0 ? ['#a9845a', '#9a764e', '#b8946a'][i % 3] : ['#7a3a34', '#3f5f6a', '#c2ab7a', '#4f6a4a', '#d8d2c0', '#5a4a66', '#a5672a'][Math.floor(d * 70) % 7], [0.8, 0, 0, 0.3], { x: x + q + w / 2, y: y + 0.03 + h / 2, z: z - 0.42 });
        q += w;
      }
    }
  },
  /** Substation: a humming grey box with fins and three insulators. */
  transformer(b, a, x, z, o) {
    if (!o.first) return;
    const X = x + (o.big ? 1 : 0);
    const Z = z + (o.big ? 1 : 0);
    const k = o.big ? 1.6 : 1;
    b.add(rbox(1.7 * k, 1.7 * k, 1.4 * k, 0.08), '#6a7480', PAINT, { x: X, y: 0.95 * k, z: Z });
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) b.add(rbox(0.06, 1.3 * k, 0.24, 0.02), '#5a636e', PAINT, { x: X - 0.7 * k + i * 0.23 * k, y: 0.9 * k, z: Z + s * 0.8 * k });
    for (let i = 0; i < 3; i++) { for (let j = 0; j < 4; j++) b.add(cyl(0.13 - j * 0.015, 0.16 - j * 0.015, 0.09, 14), '#a8623c', CERAMIC, { x: X - 0.5 * k + i * 0.5 * k, y: 1.85 * k + j * 0.13, z: Z }); b.add(ball(0.06, 8), o.dead ? '#5a636e' : '#7fe8ff', o.dead ? STEEL : glow(2.4), { x: X - 0.5 * k + i * 0.5 * k, y: 1.85 * k + 0.56, z: Z }); }
    b.add(rbox(0.5, 0.35, 0.04, 0.02), '#ffc75a', PAINT, { x: X, y: 1.1 * k, z: Z + 0.95 * k });
    if (!o.dead) a.group.add(halo(3, '#1d4a5a', X, 2.3 * k, Z + 0.4));
  },
  pylon(b, _a, x, z) { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(cyl(0.05, 0.07, 5.4, 8), '#7d828c', STEEL, { x: x + dx * 0.55, y: 2.6, z: z + dz * 0.55, rz: dx * 0.08, rx: -dz * 0.08 }); for (let i = 0; i < 4; i++) b.add(rbox(1.3 - i * 0.2, 0.06, 0.06, 0.02), '#7d828c', STEEL, { x, y: 0.8 + i * 1.2, z: z + 0.5 - i * 0.08 }); b.add(rbox(3, 0.1, 0.1, 0.02), '#7d828c', STEEL, { x, y: 4.9, z }); },
  cabinet(b, a, x, z, o) { b.add(rbox(1.2, 1.9, 0.7, 0.05), o.paint ?? '#5b6a5e', PAINT, { x, y: 0.95, z }).add(rbox(0.9, 0.5, 0.04, 0.02), '#101820', [0.1, 0.2, 0, 0], { x, y: 1.35, z: z + 0.36 }); for (let i = 0; i < 3; i++) b.add(ball(0.03, 8), ['#7dffb0', '#ffb347', '#ff5a4a'][i], glow(2), { x: x - 0.3 + i * 0.3, y: 0.9, z: z + 0.37 }); if (o.text) text(a, o.text, x, 1.36, z + 0.4, { ...o, box: false }, 0.8, 0.3, 1.4); },
  console(b, a, x, z, o) { b.add(rbox(1.5, 0.95, 0.7, 0.06), o.white ? '#dfe5ea' : '#3a424c', PAINT, { x, y: 0.48, z }).add(rbox(1.4, 0.6, 0.08, 0.03), '#0e1a24', [0.1, 0.2, 0, 0], { x, y: 1.32, z: z - 0.2, rx: -0.2 }).add(rbox(1.25, 0.46, 0.03, 0.02), o.tint ?? '#3f8fb0', glow(1), { x, y: 1.33, z: z - 0.15, rx: -0.2 }); a.group.add(halo(2.4, '#1d4a72', x, 1.4, z + 0.3)); if (o.text) text(a, o.text, x, 1.95, z, o, 1.4, 0.3); },
  /** A server rack in a white hall. */
  rack(b, _a, x, z, o) {
    b.add(rbox(1.8, 2.5, 1.5, 0.04), o.dark ? '#2a3038' : '#eef2f5', [0.25, 0.05, 0, 0.1], { x, y: 1.25, z }).add(rbox(1.6, 2.25, 0.04, 0.02), '#141b24', [0.1, 0.3, 0, 0], { x, y: 1.28, z: z + 0.76 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 5 + o.c * 3 + o.r) % 4) b.add(rbox(0.12, 0.03, 0.02, 0.005), (i + j) % 5 ? '#bfeaff' : '#7dffb0', glow(1.8), { x: x - 0.6 + j * 0.3, y: 0.35 + i * 0.23, z: z + 0.785 });
  },
  plant(b, _a, x, z) { b.add(cyl(0.34, 0.26, 0.55, 18), '#e8ecef', CERAMIC, { x, y: 0.28, z }); for (let i = 0; i < 9; i++) b.add(rbox(0.12, 0.95, 0.03, 0.03), i % 2 ? '#3f7a4a' : '#5a9a5a', CLOTH, { x: x + Math.cos(i * 2.4) * 0.17, y: 0.95, z: z + Math.sin(i * 2.4) * 0.17, rx: Math.sin(i * 2.4) * 0.45, rz: -Math.cos(i * 2.4) * 0.45, ry: i }); },
  desk(b, _a, x, z, o) { b.add(rbox(1.7, 0.08, 0.9, 0.03), o.white ? '#e8ecef' : '#7a6246', o.white ? CERAMIC : WOOD, { x, y: 0.78, z }); for (const s of [-0.75, 0.75]) b.add(rbox(0.08, 0.76, 0.8, 0.02), o.white ? '#cfd6de' : '#5a4632', PAINT, { x: x + s, y: 0.38, z }); b.add(rbox(0.6, 0.4, 0.04, 0.02), '#141b24', STEEL, { x: x - 0.3, y: 1.06, z: z - 0.2 }).add(rbox(0.52, 0.32, 0.02, 0.01), '#7fb8d8', glow(0.8), { x: x - 0.3, y: 1.06, z: z - 0.17 }); for (let i = 0; i < 3; i++) b.add(rbox(0.3, 0.03 + i * 0.03, 0.22, 0.005), '#efe8d6', CLOTH, { x: x + 0.45, y: 0.84, z: z - 0.15 + i * 0.2, ry: i * 0.3 }); },
  bed(b, _a, x, z) { b.add(rbox(1, 0.2, 1.9, 0.06), '#e8ecef', CLOTH, { x, y: 0.72, z }).add(rbox(1, 0.12, 1.2, 0.05), '#8fc8d8', CLOTH, { x, y: 0.85, z: z + 0.3 }).add(rbox(0.7, 0.14, 0.36, 0.06), '#ffffff', CLOTH, { x, y: 0.88, z: z - 0.68 }); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(cyl(0.03, 0.03, 0.62, 8), '#aab2bd', CHROME, { x: x + dx * 0.44, y: 0.31, z: z + dz * 0.85 }); b.add(cyl(0.02, 0.02, 1.8, 8), '#aab2bd', CHROME, { x: x + 0.65, y: 0.9, z: z - 0.8 }).add(rbox(0.16, 0.26, 0.06, 0.03), '#bfeaff', glow(0.4), { x: x + 0.65, y: 1.7, z: z - 0.8 }); },
  monitor(b, a, x, z) { b.add(cyl(0.05, 0.2, 1.1, 12), '#aab2bd', CHROME, { x, y: 0.55, z }).add(rbox(0.7, 0.5, 0.14, 0.04), '#3a424c', PAINT, { x, y: 1.35, z }).add(rbox(0.58, 0.38, 0.02, 0.01), '#0a2018', [0.1, 0.2, 0, 0], { x, y: 1.35, z: z + 0.08 }).add(rbox(0.5, 0.02, 0.02, 0.005), '#5dffa8', glow(2.5), { x, y: 1.35, z: z + 0.095 }); a.group.add(halo(1.6, '#1d6a4a', x, 1.35, z + 0.3)); },
  container(b, a, x, z, o) {
    // the same letter side by side is one container, as long as that
    let n = o.long ?? 3;
    if (o.each) { const row = a.def.rows[o.r]; if (row[o.c - 1] === row[o.c]) return; n = 1; while (row[o.c + n] === row[o.c]) n++; } else if (!o.first) return;
    const w = n * 2 - 0.16;
    const X = x + n - 1;
    const wear: Stuff = [0.55, 0.3, 0, 1];
    const one = (y: number, k: number): void => {
      const c = o.paint ?? ['#8c3b34', '#2f6070', '#35507c', '#a5672a', '#566649', '#8d9199', '#6a3a4a'][Math.floor(dice(o.c, o.r, k) * 7)];
      const dx = k ? (dice(o.r, o.c) - 0.5) * 0.3 : 0;
      b.add(new THREE.BoxGeometry(w - 0.1, 2.4, 1.78), c, wear, { x: X + dx, y: y + 1.27, z });
      for (let i = 0; i < Math.round(w / 0.26); i++) b.add(new THREE.BoxGeometry(0.13, 2.14, 0.05), c, wear, { x: X + dx - w / 2 + 0.2 + i * 0.26, y: y + 1.27, z: z + 0.9 }).add(new THREE.BoxGeometry(0.13, 0.04, 1.7), c, wear, { x: X + dx - w / 2 + 0.2 + i * 0.26, y: y + 2.48, z });
      for (const s of [-1, 1]) { b.add(new THREE.BoxGeometry(0.14, 2.56, 0.14), '#2a2d33', STEEL, { x: X + dx + s * (w / 2 - 0.06), y: y + 1.28, z: z + 0.88 }).add(new THREE.BoxGeometry(0.14, 2.56, 0.14), '#2a2d33', STEEL, { x: X + dx + s * (w / 2 - 0.06), y: y + 1.28, z: z - 0.88 }); for (const h of [0.08, 2.5]) b.add(new THREE.BoxGeometry(0.2, 0.16, 0.2), '#6a7078', STEEL, { x: X + dx + s * (w / 2 - 0.08), y: y + h, z: z + 0.86 }); }
      for (const h of [0.1, 2.47]) b.add(new THREE.BoxGeometry(w, 0.14, 0.1), c, wear, { x: X + dx, y: y + h, z: z + 0.9 });
      if (n > 1 && !o.text) { const l = ['HANLIN', 'NORSKA', 'PACIFIC BAY', 'KITE LINE', 'OYSTER', 'TRI-STAR'][Math.floor(dice(o.r, o.c, k) * 6)]; a.group.add(print(l, X + dx, y + 1.6, z + 0.94, w * 0.62, 0.62, { clear: true, ink: '#e4dece' })); a.group.add(print(`${l.slice(0, 3)}U ${100000 + Math.floor(dice(o.c, k) * 899999)}`, X + dx + w * 0.26, y + 2.18, z + 0.94, 1.1, 0.2, { clear: true, ink: '#e4dece' })); }
    };
    one(0, 0);
    if (o.each && n > 1 && dice(o.c, o.r, 4) < 0.34) one(2.56, 1);
    if (o.text) text(a, o.text, X, 1.4, z + 1.02, { ...o, box: false, color: o.color ?? '#e8e2d0' }, 2.6, 0.6, 1);
  },
  bollard(b, _a, x, z) { b.add(cyl(0.22, 0.28, 0.6, 16), '#c79a1c', PAINT, { x, y: 0.3, z }).add(cyl(0.3, 0.22, 0.14, 16), '#c79a1c', PAINT, { x, y: 0.62, z }).add(ring(0.27, 0.05, 16), '#8a7a5a', CLOTH, { x, y: 0.36, z, rx: Math.PI / 2 }); },
  crane(b, a, x, z, o) {
    if (!o.first) return;
    for (const [dx, dz] of [[0, 0], [2.4, 0], [0, 2.2], [2.4, 2.2]]) b.add(rbox(0.36, 6, 0.36, 0.04), o.paint ?? '#d9822a', PAINT, { x: x + dx, y: 3, z: z + dz });
    b.add(rbox(3, 0.5, 2.8, 0.06), o.paint ?? '#d9822a', PAINT, { x: x + 1.2, y: 6, z: z + 1.1 }).add(rbox(9, 0.4, 0.6, 0.05), o.paint ?? '#d9822a', PAINT, { x: x + 3.5, y: 6.5, z: z + 1.1 }).add(rbox(1, 0.9, 1, 0.1), '#26333f', [0.1, 0.3, 0, 0], { x: x + 1.2, y: 5.2, z: z + 2 });
    for (const s of [-0.2, 0.2]) b.add(ball(0.12, 10), '#ffe2a0', glow(4), { x: x + 1.2 + s * 1.4, y: 5.3, z: z + 2.55 });
    b.add(cable([[x + 6.4, 6.3, z + 1.1], [x + 6.4, 4.4, z + 1.1], [x + 6.4, 3.2, z + 1.1]], 0.03), '#15171b', RUBBER).add(rbox(0.9, 0.2, 0.5, 0.05), '#23262c', STEEL, { x: x + 6.4, y: 3.1, z: z + 1.1 });
    if (o.text) text(a, o.text, x + 1.2, 6, z + 2.55, o, 1.8, 0.5);
  },
  hooks(b, _a, x, z) { b.add(cyl(0.05, 0.05, 2, 8), '#7d828c', STEEL, { x, y: 2.7, z, rz: Math.PI / 2 }); for (const s of [-0.6, 0, 0.6]) b.add(cable([[x + s, 2.7, z], [x + s, 2.1, z]], 0.02), '#15171b', RUBBER).add(ring(0.12, 0.03, 14, Math.PI * 1.4), '#aab2bd', CHROME, { x: x + s, y: 1.98, z }).add(rbox(0.3, 0.7, 0.14, 0.08), '#b8c8d4', CHROME, { x: x + s, y: 1.5, z }); },
  pump(b, a, x, z, o) { b.add(cyl(0.6, 0.66, 1.1, 22), '#3b5a3e', PAINT, { x, y: 0.55, z }).add(cyl(0.45, 0.55, 0.3, 22), '#8a6a22', PAINT, { x, y: 1.22, z }).add(cyl(0.2, 0.2, 1.7, 14), '#5b6a5e', STEEL, { x, y: 0.55, z, rz: Math.PI / 2 }).add(ring(0.3, 0.04, 18), '#a83226', PAINT, { x, y: 1.5, z, rx: Math.PI / 2 }); if (o.text) text(a, o.text, x, 1.95, z, o); },
  valve(b, _a, x, z, o) { b.add(cyl(0.16, 0.22, 0.95, 14), '#5b6a5e', STEEL, { x, y: 0.48, z }).add(ring(0.36, 0.05, 22), o.color ?? '#d6452e', PAINT, { x, y: 1.05, z, rx: Math.PI / 2 - 0.5 }).add(rbox(0.68, 0.05, 0.06, 0.02), o.color ?? '#d6452e', PAINT, { x, y: 1.05, z, rx: -0.5 }); },
  pipes(b, _a, x, z) { for (let i = 0; i < 3; i++) b.add(cyl(0.16, 0.16, 2, 12), ['#8a5a32', '#5b6a5e', '#8a5a32'][i], STEEL, { x, y: 0.3 + i * 0.4, z: z - 0.4 + i * 0.1, rz: Math.PI / 2 }); b.add(ring(0.2, 0.05, 14), '#c79a1c', PAINT, { x: x + 0.4, y: 0.7, z: z - 0.3, ry: Math.PI / 2 }); },
  net(b, _a, x, z) { for (let i = 0; i < 6; i++) b.add(ring(0.5 - i * 0.05, 0.06, 16), i % 2 ? '#3f6a5a' : '#2f5a4a', CLOTH, { x: x + (i % 3) * 0.12 - 0.1, y: 0.08 + i * 0.09, z: z + (i % 2) * 0.1, rx: Math.PI / 2, ry: i * 0.4 }); b.add(ball(0.17, 12), '#ff7a2e', PAINT, { x: x + 0.5, y: 0.17, z: z + 0.35 }); },
  ice(b, _a, x, z, o) { for (let i = 0; i < 5; i++) b.add(rbox(0.7 - i * 0.08, 0.6 + (i * 0.37 % 0.6), 0.6, 0.08), '#bfe6f4', [0.08, 0.1, 0.12, 0], { x: x + Math.cos(i * 2.3 + o.c) * 0.45, y: 0.3 + i * 0.1, z: z + Math.sin(i * 2.3 + o.r) * 0.45, ry: i, rz: 0.2 * (i - 2) }); },
  hatch(b, _a, x, z) { b.add(cyl(0.95, 0.95, 0.08, 30, 0.02), '#30343c', STEEL, { x, y: 0.05, z }).add(ring(0.95, 0.07, 30), '#c79a1c', PAINT, { x, y: 0.07, z, rx: Math.PI / 2 }); },
  exit(b, a, x, z, o) { b.add(rbox(1.9, 0.06, 1.9, 0.02), '#1d2026', STEEL, { x, y: 0.02, z }).add(ring(0.62, 0.05, 26), o.glow ?? '#ffc75a', glow(1.6), { x, y: 0.07, z, rx: Math.PI / 2 }); if (o.text) text(a, o.text, x, 2.1, z, o, 1.9, 0.42); },
  signpost(b, a, x, z, o) { b.add(cyl(0.05, 0.05, 2, 8), '#5b626e', STEEL, { x, y: 1, z }); text(a, o.text ?? '', x, 2, z + 0.08, o, 2, 0.6); },
  neon(_b, a, x, z, o) { a.group.add(sign({ text: o.text, sub: o.sub, color: o.color ?? '#ff4fa0', w: o.w ?? 2.6, h: o.h ?? 0.8 }, x, o.y ?? 2.3, z + (o.dz ?? 1.12), o.k ?? 2)); a.group.add(halo(4, o.halo ?? '#5a1a3a', x, o.y ?? 2.3, z + 1.2)); },
  sofa(b, _a, x, z) { b.add(rbox(1.8, 0.42, 0.85, 0.1), '#7a4a3a', CLOTH, { x, y: 0.3, z }).add(rbox(1.8, 0.6, 0.24, 0.1), '#7a4a3a', CLOTH, { x, y: 0.72, z: z - 0.36 }); for (const s of [-0.84, 0.84]) b.add(rbox(0.22, 0.62, 0.85, 0.08), '#6a3f32', CLOTH, { x: x + s, y: 0.4, z }); },
  stamp(b, a, x, z, o) { PROPS.desk(b, a, x, z, o); b.add(cyl(0.05, 0.07, 0.16, 12), '#6a3f22', WOOD, { x: x + 0.1, y: 0.9, z: z + 0.2 }).add(rbox(0.5, 0.12, 0.5, 0.02), '#b8452f', PAINT, { x: x - 0.55, y: 0.88, z: z + 0.2 }); },
  wreck(b, _a, x, z, o) { for (let i = 0; i < 7; i++) b.add(rbox(0.5 + (i % 3) * 0.2, 0.16, 0.4, 0.04), pick(['#c9ced6', '#8a8f99', '#5a636e'], { ...o, c: o.c + i }), PAINT, { x: x + Math.cos(i * 1.7) * 0.5, y: 0.1 + i * 0.09, z: z + Math.sin(i * 2.1) * 0.45, ry: i, rz: 0.3 * (i % 3 - 1) }); },
  ...TOWN,
  ...PROPS3,
  ...CLUTTER,
};
