/** What a town is made of: houses, shops, trees and a sky that is really a screen. Used by places that are built in sections. */
import * as THREE from 'three';
import type { Area } from './Area';
import { ball, CERAMIC, cyl, glow, halo, PAINT, PropBuilder, rbox as round, ring, STEEL, texture, type Stuff } from './engine';
import { TILE, type House } from './Grid';

type O = Record<string, any> & { c: number; r: number; first: boolean };
type Prop = (b: PropBuilder, a: Area, x: number, z: number, o: O) => void;
/** Soft edges cost a lot of triangles, so only things thick enough to show them get any. */
/** A painted board. */
function sign(s: { text: string; color: string; w: number; h: number; on?: string }, x: number, y: number, z: number, _k = 1): THREE.Mesh {
  const c = document.createElement('canvas');
  c.height = 96;
  c.width = Math.round((96 * s.w) / s.h);
  const p = c.getContext('2d')!;
  p.fillStyle = s.on ?? '#fbf3e2';
  p.fillRect(0, 0, c.width, 96);
  let size = 66;
  do p.font = `700 ${size}px Georgia, 'Times New Roman', serif`; while (p.measureText(s.text).width > c.width - 24 && --size > 14);
  p.fillStyle = s.color;
  p.textAlign = 'center';
  p.textBaseline = 'middle';
  p.fillText(s.text, c.width / 2, 51);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: texture(c), color: new THREE.Color(0.92, 0.88, 0.82), fog: false }));
  q.position.set(x, y, z);
  q.userData.own = true;
  return q;
}
const rbox = (w: number, h: number, d: number, r?: number): THREE.BufferGeometry => (Math.min(w, h, d) > 0.4 ? round(w, h, d, r) : new THREE.BoxGeometry(w, h, d));
const WALL: Stuff = [0.75, 0, 0, 0.35];
const ROOF: Stuff = [0.8, 0, 0, 0.8];
const WOOD: Stuff = [0.75, 0, 0, 0.5];
const LEAF: Stuff = [0.95, 0, 0, 0.5];
const GLASS: Stuff = [0.12, 0.25, 0, 0];
/** Always the same "random" number for the same place, so a section looks the same when you come back. */
const dice = (c: number, r: number, n = 0): number => { const s = Math.sin(c * 127.1 + r * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };

/** One building. The foot stays, the rest is one piece that ducks when it hides you. */
export function house(a: Area, h: House): void {
  const b = a.props;
  const kind = h.kind ?? 'home';
  const x = (h.c + h.w / 2) * TILE - 1;
  const z = (h.r + h.h / 2) * TILE - 1;
  const W = h.w * TILE - 0.4;
  const D = h.h * TILE - 0.4;
  const wall = h.wall ?? '#e9dcc6';
  const roof = h.roof ?? '#7d5a4c';
  const trim = h.trim ?? '#fbf6ea';
  const face = h.front === 'N' ? -1 : 1;
  const floors = h.floors ?? (kind === 'home' ? 2 : 1);
  const H = kind === 'home' ? floors * 2.45 : kind === 'shop' ? 1.2 + floors * 2.5 : kind === 'hall' ? 5.4 : 6.4;
  // the foot: a plinth, a wooden floor and where the rooms were
  b.add(rbox(W, 0.7, D, 0.04), kind === 'home' ? '#a8998a' : '#b8ab9b', WALL, { x, y: 0.35, z }).add(rbox(W - 0.4, 0.05, D - 0.4, 0.02), '#8a6a4a', WOOD, { x, y: 0.71, z });
  for (const s of [-1, 1]) b.add(rbox(W, 0.28, 0.18, 0.02), wall, WALL, { x, y: 0.82, z: z + s * (D / 2 - 0.09) }).add(rbox(0.18, 0.28, D, 0.02), wall, WALL, { x: x + s * (W / 2 - 0.09), y: 0.82, z });
  b.add(rbox(0.12, 0.2, D * 0.9, 0.02), wall, WALL, { x: x - W * 0.16, y: 0.8, z }).add(rbox(W * 0.62, 0.2, 0.12, 0.02), wall, WALL, { x: x + W * 0.15, y: 0.8, z: z - face * D * 0.08 });

  const u = new PropBuilder();
  const kids: THREE.Object3D[] = [];
  const y0 = 0.7;
  u.add(rbox(W, H, D, 0.04), wall, WALL, { y: H / 2 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) u.add(rbox(0.22, H, 0.22, 0.03), trim, WALL, { x: sx * (W / 2 - 0.02), y: H / 2, z: sz * (D / 2 - 0.02) });
  const pane = (px: number, py: number, pz: number, w: number, t: number, side: boolean, lit: boolean, shut?: string): void => {
    const s = Math.sign(side ? px : pz);
    const at = (w0: number, h0: number, d0: number, off: number): THREE.BufferGeometry => (void off, side ? rbox(d0, h0, w0, 0.015) : rbox(w0, h0, d0, 0.015));
    const o = (k: number): [number, number] => (side ? [px + s * k, pz] : [px, pz + s * k]);
    const [fx, fz] = o(0.03);
    const [gx, gz] = o(0.07);
    u.add(at(w + 0.2, t + 0.2, 0.1, 0), trim, WALL, { x: fx, y: py, z: fz }).add(at(w, t, 0.08, 0), lit ? '#ffd48a' : '#7fa0b4', lit ? glow(0.75) : GLASS, { x: gx, y: py, z: gz }).add(at(0.05, t, 0.1, 0), trim, WALL, { x: gx, y: py, z: gz }).add(at(w + 0.34, 0.08, 0.24, 0), trim, WALL, { x: fx, y: py - t / 2 - 0.12, z: fz });
    if (shut) for (const q of [-1, 1]) { const k = q * (w / 2 + 0.28); u.add(at(0.3, t + 0.12, 0.08, 0), shut, WALL, side ? { x: fx, y: py, z: pz + k } : { x: px + k, y: py, z: fz }); }
  };
  const accent = h.door ?? ['#6d8f96', '#8a5f56', '#6f8060', '#7a6a8c', '#b08a4e'][Math.floor(dice(h.c, h.r, 1) * 5)];
  const front = face * D / 2;
  const n = Math.max(2, Math.floor(W / 2.3));
  if (kind === 'home') {
    const door = Math.floor(dice(h.c, h.r, 2) * n);
    for (let f = 0; f < floors; f++) {
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
        const px = -W / 2 + (i + 0.5) * (W / n);
        if (f === 0 && i === door && s === face) continue;
        pane(px, 1.3 + f * 2.45, s * D / 2, 0.85, 1.15, false, dice(h.c + i, h.r + f, s) > 0.45, accent);
      }
      for (const s of [-1, 1]) for (const k of [-0.24, 0.24]) pane(s * W / 2, 1.3 + f * 2.45, k * D, 0.8, 1.1, true, dice(h.c, h.r + f, s + k) > 0.5);
    }
    if (floors > 1) u.add(rbox(W + 0.12, 0.14, D + 0.12, 0.03), trim, WALL, { y: 2.45 });
    // the front door, with a little roof and two steps
    const dx = -W / 2 + (door + 0.5) * (W / n);
    u.add(rbox(1.15, 2.15, 0.12, 0.02), trim, WALL, { x: dx, y: 1.06, z: front }).add(rbox(0.92, 1.98, 0.14, 0.02), accent, PAINT, { x: dx, y: 0.99, z: front + face * 0.03 }).add(ball(0.045, 8), '#e0b860', [0.25, 0.9, 0, 0.1], { x: dx + 0.34, y: 0.95, z: front + face * 0.13 })
      .add(rbox(1.7, 0.12, 1, 0.03), roof, ROOF, { x: dx, y: 2.36, z: front + face * 0.48, rx: face * 0.12 });
    for (const s of [-0.72, 0.72]) u.add(cyl(0.05, 0.05, 2.3, 8), trim, WALL, { x: dx + s, y: 1.15, z: front + face * 0.86 });
    b.add(rbox(1.8, 0.7, 0.95, 0.04), '#b8ab9b', WALL, { x: x + dx, y: 0.35, z: z + front + face * 0.4 }).add(rbox(1.5, 0.35, 0.4, 0.03), '#c4b8a8', WALL, { x: x + dx, y: 0.17, z: z + front + face * 1.02 });
    if (h.text) { const q = sign({ text: h.text, color: '#4a3a2c', w: 0.6, h: 0.36 }, dx + 0.95, 1.75, front + face * 0.09, 1); if (face > 0) kids.push(q); }
    // a pitched roof
    const rise = Math.min(2.4, D * 0.36);
    const half = D / 2;
    const slope = Math.atan(rise / half);
    const long = (half + 0.4) / Math.cos(slope);
    u.add(cyl(1, 1, W - 0.06, 3, 0.001), wall, WALL, { y: H + rise / 3, rx: -Math.PI / 2, rz: Math.PI / 2, sx: D / 1.732, sz: rise / 1.5 });
    for (const s of [-1, 1]) {
      const mz = s * (half + 0.4) / 2;
      const my = H + rise - Math.tan(slope) * Math.abs(mz) + 0.09;
      u.add(rbox(W + 0.7, 0.16, long, 0.03), roof, ROOF, { y: my, z: mz, rx: s * slope });
      for (let i = 0; i < 5; i++) { const q = (i + 0.7) / 5.2; u.add(rbox(W + 0.72, 0.05, 0.07, 0.01), roof, [0.6, 0, 0, 1], { y: H + rise - Math.tan(slope) * q * (half + 0.4) + 0.19, z: s * q * (half + 0.4), rx: s * slope }); }
    }
    u.add(rbox(W + 0.74, 0.14, 0.3, 0.04), trim, WALL, { y: H + rise + 0.16 }).add(rbox(0.65, 1.5, 0.65, 0.03), '#a3685a', WALL, { x: W * 0.28, y: H + rise * 0.72 + 0.5, z: -D * 0.12 }).add(rbox(0.8, 0.14, 0.8, 0.03), trim, WALL, { x: W * 0.28, y: H + rise * 0.72 + 1.28, z: -D * 0.12 });
    a.raise(u, x, y0, z, W + 0.7, H + rise + 0.5, D + 0.8, kids);
    return;
  }
  if (kind === 'shop') {
    // a big window with an awning over it, a glass door, and a flat roof
    u.add(rbox(W * 0.62, 1.75, 0.1, 0.03), trim, WALL, { x: -W * 0.13, y: 1.05, z: front }).add(rbox(W * 0.58, 1.55, 0.12, 0.02), '#ffdca0', glow(0.62), { x: -W * 0.13, y: 1.05, z: front + face * 0.02 });
    for (let i = 1; i < 4; i++) u.add(rbox(0.06, 1.6, 0.14, 0.01), trim, WALL, { x: -W * 0.42 + i * W * 0.145, y: 1.05, z: front + face * 0.03 });
    u.add(rbox(1.3, 2, 0.12, 0.03), accent, PAINT, { x: W * 0.33, y: 0.98, z: front }).add(rbox(0.95, 1.5, 0.14, 0.02), '#ffdca0', glow(0.5), { x: W * 0.33, y: 1.1, z: front + face * 0.02 });
    b.add(rbox(1.3, 0.66, 0.14, 0.02), accent, PAINT, { x: x + W * 0.33, y: 0.36, z: z + front + face * 0.02 });
    const k = Math.round(W / 0.5);
    for (let i = 0; i < k; i++) u.add(rbox(W / k + 0.005, 0.07, 1.25, 0.015), i % 2 ? '#fbf6ea' : accent, WALL, { x: -W / 2 + (i + 0.5) * (W / k), y: 2.28, z: front + face * 0.55, rx: face * 0.32 });
    for (let f = 1; f <= floors; f++) for (let i = 0; i < n; i++) for (const s of f === 1 && floors === 1 ? [] : [-1, 1]) if (f > 1) pane(-W / 2 + (i + 0.5) * (W / n), 1.9 + (f - 1) * 2.5, s * D / 2, 0.95, 1.25, false, dice(h.c + i, h.r + f, s) > 0.5);
    for (const s of [-1, 1]) pane(s * W / 2, 1.3, 0, 1.2, 1.2, true, true);
    // the back has a plain door and one window
    u.add(rbox(1, 2, 0.1, 0.02), '#8a8078', PAINT, { x: -W * 0.25, y: 1, z: -front });
    pane(W * 0.2, 1.35, -front, 1.1, 0.9, false, false);
    u.add(rbox(W + 0.24, 0.5, D + 0.24, 0.04), trim, WALL, { y: H }).add(rbox(W - 0.3, 0.1, D - 0.3, 0.02), '#b9ab98', ROOF, { y: H + 0.24 }).add(rbox(1.2, 0.7, 1, 0.05), '#d8d4cc', PAINT, { x: W * 0.22, y: H + 0.55, z: -face * D * 0.18 });
    if (h.text && face > 0) kids.push(sign({ text: h.text, color: '#5a3f2a', w: Math.min(W * 0.86, h.text.length * 0.52), h: 0.75 }, 0, 3.05, front + 0.06, 1));
    if (h.text) u.add(rbox(W * 0.9, 0.86, 0.08, 0.03), '#fbf6ea', WALL, { y: 3.05, z: front });
    a.raise(u, x, y0, z, W + 0.3, H + 1, D + 1.6, kids);
    return;
  }
  if (kind === 'hall') {
    // columns, wide steps and a clock
    for (let i = 0; i < 6; i++) u.add(cyl(0.24, 0.28, 4.3, 16), trim, WALL, { x: -W * 0.34 + i * W * 0.136, y: 2.15, z: front + 0.75 });
    u.add(rbox(W * 0.8, 0.6, 1.5, 0.05), trim, WALL, { y: 4.55, z: front + 0.55 }).add(rbox(W + 0.3, 0.4, D + 0.3, 0.05), trim, WALL, { y: H }).add(rbox(W - 0.4, 0.5, D - 0.4, 0.05), roof, ROOF, { y: H + 0.35 });
    b.add(rbox(W * 0.86, 0.5, 1.7, 0.03), '#cfc4b4', WALL, { x, y: 0.25, z: z + front + 0.7 }).add(rbox(W * 0.9, 0.25, 2.3, 0.03), '#d8cebf', WALL, { x, y: 0.12, z: z + front + 0.85 });
    for (let i = 0; i < 5; i++) if (i !== 2) pane(-W * 0.36 + i * W * 0.18, 2.2, front, 1.2, 2.4, false, true);
    u.add(rbox(2, 3, 0.12, 0.03), accent, PAINT, { y: 1.5, z: front });
    for (let i = 0; i < 6; i++) pane(-W * 0.4 + i * W * 0.16, 2.6, -front, 1, 1.8, false, i % 2 === 0);
    u.add(rbox(3, 4, 3, 0.05), wall, WALL, { y: H + 2.4 }).add(rbox(3.4, 0.3, 3.4, 0.05), trim, WALL, { y: H + 4.4 }).add(cyl(0.02, 2.4, 2.2, 4, 0.001), roof, ROOF, { y: H + 5.6, ry: Math.PI / 4 });
    u.add(cyl(1.05, 1.05, 0.1, 30), trim, WALL, { y: H + 2.7, z: 1.52, rx: Math.PI / 2 }).add(cyl(0.92, 0.92, 0.12, 30), '#fff4d8', glow(0.7), { y: H + 2.7, z: 1.53, rx: Math.PI / 2 }).add(rbox(0.07, 0.62, 0.05, 0.01), '#2a2420', PAINT, { y: H + 2.98, z: 1.62 }).add(rbox(0.07, 0.42, 0.05, 0.01), '#2a2420', PAINT, { x: -0.16, y: H + 2.6, z: 1.62, rz: 2.2 });
    if (h.text) kids.push(sign({ text: h.text, color: '#5a3f2a', w: 6, h: 0.5 }, 0, 4.56, front + 1.32, 1));
    a.raise(u, x, y0, z, W + 0.4, H + 6.8, D + 2.6, kids);
    return;
  }
  // the works: white, clean, no windows low down, and a saw-tooth roof that glows
  u.add(rbox(W + 0.1, 0.5, D + 0.1, 0.04), '#8fc4d4', PAINT, { y: 1.1 });
  const teeth = Math.round(D / 3);
  for (let i = 0; i < teeth; i++) { const q = -D / 2 + (i + 0.5) * (D / teeth); u.add(rbox(W - 0.2, 0.16, (D / teeth) * 1.12, 0.03), '#dfe6ea', PAINT, { y: H + 0.6, z: q, rx: -0.42 }).add(rbox(W - 0.5, 0.95, 0.1, 0.03), '#d8f2ff', glow(0.9), { y: H + 0.62, z: q + D / teeth / 2 - 0.06 }); }
  for (let i = 0; i < Math.floor(D / 2.4); i++) { const q = -D / 2 + (i + 0.7) * 2.4; pane(-W / 2, 3.9, q, 1.6, 0.8, true, true); }
  for (let i = 0; i < Math.floor(W / 2.4); i++) pane(-W / 2 + (i + 0.7) * 2.4, 3.9, D / 2, 1.6, 0.8, false, true);
  if (h.text) kids.push(sign({ text: h.text, color: '#2f6f86', on: '#f1f4f5', w: W * 0.8, h: 1 }, 0, 5.3, D / 2 + 0.08, 1));
  for (const s of [-1, 1]) u.add(cyl(0.5, 0.6, 3.4, 20), '#e8edf0', PAINT, { x: s * W * 0.25, y: H + 1.9, z: -D * 0.3 }).add(ring(0.52, 0.07, 20), '#8fc4d4', PAINT, { x: s * W * 0.25, y: H + 3.5, z: -D * 0.3, rx: Math.PI / 2 });
  a.raise(u, x, y0, z, W + 0.2, H + 3.8, D + 0.3, kids);
}

const crown = (a: Area, x: number, z: number, y: number, blobs: readonly [number, number, number, number][], tones: string[], o: O, dots = ''): void => {
  const u = new PropBuilder();
  let w = 0;
  let top = 0;
  for (const [i, [dx, dy, dz, r]] of blobs.entries()) { u.add(ball(r, 9), tones[(i + o.c + o.r) % tones.length], LEAF, { x: dx, y: dy, z: dz, sy: 0.86, ry: i }); w = Math.max(w, Math.abs(dx) + r, Math.abs(dz) + r); top = Math.max(top, dy + r); }
  if (dots) for (let i = 0; i < 11; i++) { const q = blobs[i % blobs.length]; const t = i * 2.4; u.add(ball(0.1, 7), dots, [0.5, 0, 0.12, 0], { x: q[0] + Math.cos(t) * q[3] * 0.9, y: q[1] + Math.sin(i * 1.7) * q[3] * 0.4, z: q[2] + Math.abs(Math.sin(t)) * q[3] * 0.92 }); }
  a.raise(u, x, y, z, w * 1.7, top, w * 1.7);
};
export const TOWN: Record<string, Prop> = {
  tree(b, a, x, z, o) {
    const k = 0.9 + dice(o.c, o.r) * 0.35;
    b.add(cyl(0.13 * k, 0.21 * k, 2.4 * k, 10), '#6a4f3a', WOOD, { x, y: 1.2 * k, z }).add(ring(0.62, 0.07, 18), '#a8998a', WALL, { x, y: 0.05, z, rx: Math.PI / 2 }).add(cyl(0.58, 0.58, 0.05, 16), '#5a4636', LEAF, { x, y: 0.03, z });
    crown(a, x, z, 2 * k, [[0, 1.1 * k, 0, 1.15 * k], [0.75 * k, 0.8 * k, 0.2, 0.8 * k], [-0.7 * k, 0.75 * k, 0.25, 0.85 * k], [0.1, 0.7 * k, 0.75 * k, 0.75 * k], [-0.1, 0.85 * k, -0.7 * k, 0.8 * k]], ['#7d9a48', '#8aa552', '#6f8d42', '#a3a84e'], o);
  },
  /** A fruit tree, low and round. */
  fruit(b, a, x, z, o) {
    b.add(cyl(0.1, 0.17, 1.3, 9), '#6a4f3a', WOOD, { x, y: 0.65, z });
    crown(a, x, z, 1.05, [[0, 0.75, 0, 0.9], [0.5, 0.55, 0.3, 0.62], [-0.5, 0.6, 0.25, 0.64], [0, 0.55, -0.45, 0.66]], ['#6f8f40', '#7d9a48', '#62823a'], o, '#ff9a3c');
  },
  hedge(b, a, x, z, o) {
    const rows = a.def.rows;
    const me = rows[o.r][o.c];
    const up = rows[o.r - 1]?.[o.c] === me || rows[o.r + 1]?.[o.c] === me;
    b.add(rbox(up ? 0.9 : TILE + 0.05, 0.85, up ? TILE + 0.05 : 0.9, 0.24), (o.c + o.r) % 2 ? '#64834a' : '#5c7a44', LEAF, { x, y: 0.42, z });
  },
  /** A white fence. It runs whichever way its neighbours are. */
  picket(b, a, x, z, o) {
    const rows = a.def.rows;
    const me = rows[o.r][o.c];
    const up = rows[o.r - 1]?.[o.c] === me || rows[o.r + 1]?.[o.c] === me;
    const flat = rows[o.r][o.c - 1] === me || rows[o.r][o.c + 1] === me || !up;
    for (const side of [...(flat ? [false] : []), ...(up ? [true] : [])]) {
      for (let i = 0; i < 6; i++) { const q = -0.84 + i * 0.336; b.add(rbox(side ? 0.05 : 0.15, 0.85, side ? 0.15 : 0.05, 0.02), '#fbf6ea', WALL, { x: x + (side ? 0 : q), y: 0.45, z: z + (side ? q : 0) }); }
      for (const y of [0.28, 0.66]) b.add(rbox(side ? 0.05 : TILE, 0.08, side ? TILE : 0.05, 0.02), '#f1ead9', WALL, { x: x + (side ? -0.04 : 0), y, z: z + (side ? 0 : -0.04) });
    }
  },
  /** A street lamp that is on, although it never gets dark. */
  post(b, a, x, z) {
    b.add(cyl(0.14, 0.2, 0.4, 14), '#3f4a4e', STEEL, { x, y: 0.2, z }).add(cyl(0.05, 0.07, 3, 10), '#3f4a4e', STEEL, { x, y: 1.7, z }).add(ball(0.24, 14), '#fff0cc', glow(1.6), { x, y: 3.35, z }).add(cyl(0.05, 0.3, 0.14, 14), '#3f4a4e', STEEL, { x, y: 3.6, z });
    a.group.add(halo(1.6, '#6a4a20', x, 3.35, z + 0.2));
  },
  seat(b, _a, x, z, o) {
    for (let i = 0; i < 3; i++) b.add(rbox(1.7, 0.06, 0.15, 0.02), '#a8794e', WOOD, { x, y: 0.48, z: z - 0.18 + i * 0.18 }).add(rbox(1.7, 0.13, 0.05, 0.02), '#a8794e', WOOD, { x, y: 0.62 + i * 0.17, z: z + (o.back ? 0.33 : -0.33) });
    for (const s of [-0.7, 0.7]) b.add(rbox(0.07, 0.48, 0.5, 0.02), '#3f4a4e', STEEL, { x: x + s, y: 0.24, z });
  },
  tub(b, _a, x, z, o) {
    b.add(rbox(1.5, 0.55, 0.8, 0.06), '#d8a07c', CERAMIC, { x, y: 0.27, z }).add(rbox(1.36, 0.08, 0.66, 0.02), '#5a4636', LEAF, { x, y: 0.54, z });
    for (let i = 0; i < 12; i++) { const px = x - 0.58 + (i % 6) * 0.23; const pz = z - 0.16 + Math.floor(i / 6) * 0.32; b.add(cyl(0.02, 0.02, 0.28, 5, 0.002), '#5f7f46', LEAF, { x: px, y: 0.7, z: pz }).add(ball(0.11, 7), ['#e86a7a', '#ffd45a', '#f4f0ff', '#c07ae0'][(i + o.c) % 4], LEAF, { x: px, y: 0.88 + (i % 3) * 0.05, z: pz }); }
  },
  letterbox(b, _a, x, z) { b.add(cyl(0.05, 0.05, 1, 8), '#fbf6ea', WALL, { x, y: 0.5, z }).add(rbox(0.3, 0.26, 0.5, 0.06), '#5f87a0', PAINT, { x, y: 1.1, z }).add(rbox(0.03, 0.2, 0.06, 0.01), '#d85a4a', PAINT, { x: x + 0.17, y: 1.25, z: z + 0.1 }); },
  /** The fountain in the square: 3 by 3 tiles, drawn from its top left one. */
  fountain(b, a, x, z, o) {
    if (!o.first) return;
    const X = x + TILE;
    const Z = z + TILE;
    b.add(cyl(2.9, 3, 0.55, 40, 0.06), '#d8cebf', WALL, { x: X, y: 0.27, z: Z }).add(cyl(2.6, 2.6, 0.06, 40), '#4f9ab0', [0.05, 0.3, 0.12, 0], { x: X, y: 0.56, z: Z }).add(cyl(0.3, 0.45, 1.6, 18), '#d8cebf', WALL, { x: X, y: 1.1, z: Z }).add(cyl(1.25, 0.5, 0.3, 30), '#e2dacc', WALL, { x: X, y: 1.8, z: Z }).add(cyl(1.1, 1.1, 0.05, 30), '#6fb6c8', [0.05, 0.3, 0.2, 0], { x: X, y: 1.95, z: Z });
    for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; b.add(cyl(0.025, 0.04, 1.3, 6, 0.004), '#d8f4ff', [0.1, 0.1, 0.5, 0], { x: X + Math.cos(t) * 1.35, y: 1.25, z: Z + Math.sin(t) * 1.35, rx: Math.sin(t) * 0.16, rz: -Math.cos(t) * 0.16 }); }
    void a;
  },
  swings(b, _a, x, z, o) {
    if (!o.first) return;
    const X = x + 2;
    for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(cyl(0.05, 0.05, 2.7, 8), '#d85a4a', PAINT, { x: X + s * 1.9, y: 1.28, z: z + q * 0.5, rx: q * -0.36 });
    b.add(cyl(0.05, 0.05, 3.9, 8), '#d85a4a', PAINT, { x: X, y: 2.5, z, rz: Math.PI / 2 });
    for (const s of [-0.9, 0.9]) { for (const q of [-0.22, 0.22]) b.add(cyl(0.014, 0.014, 1.95, 5, 0.002), '#8a8f94', STEEL, { x: X + s + q, y: 1.52, z }); b.add(rbox(0.55, 0.05, 0.24, 0.02), '#3f4a4e', PAINT, { x: X + s, y: 0.55, z }); }
  },
  /** A street name on a post. */
  way(b, a, x, z, o) { b.add(cyl(0.05, 0.05, 2.5, 8), '#3f4a4e', STEEL, { x, y: 1.25, z }); const w = Math.max(1.4, (o.text as string).length * 0.2); b.add(rbox(w + 0.1, 0.44, 0.06, 0.03), '#3f7a5a', PAINT, { x, y: 2.35, z: z + 0.05 }); a.group.add(sign({ text: o.text, color: '#fbf6ea', on: '#3f7a5a', w, h: 0.34 }, x, 2.35, z + 0.1, 1)); },
  /** A gate across a road: two posts and a bar, with a sign over it. */
  arch(b, a, x, z, o) {
    if (!o.first) return;
    const w = (o.wide ?? 4) * TILE;
    const X = x + w / 2 - 1;
    const u = new PropBuilder();
    for (const s of [-1, 1]) b.add(rbox(0.7, 1, 0.7, 0.05), '#d8cebf', WALL, { x: X + s * (w / 2 + 0.2), y: 0.5, z });
    for (const s of [-1, 1]) u.add(rbox(0.5, 3.4, 0.5, 0.05), '#e9dcc6', WALL, { x: s * (w / 2 + 0.2), y: 1.7 });
    u.add(rbox(w + 1.4, 0.9, 0.4, 0.06), '#fbf6ea', WALL, { y: 3.5 }).add(rbox(w + 1.7, 0.16, 0.6, 0.04), '#7d5a4c', ROOF, { y: 4.02 });
    a.raise(u, X, 0.8, z, w + 1.6, 4.3, 0.8, [sign({ text: o.text, color: '#5a3f2a', w: Math.min(w, (o.text as string).length * 0.62), h: 0.66 }, 0, 3.5, 0.23, 1)]);
  },
  /** A shut steel door in something that is not a house: a way on that is not open yet. */
  shut(b, _a, x, z) { b.add(rbox(TILE, 2.6, 0.4, 0.05), '#dfe6ea', PAINT, { x, y: 1.3, z }).add(rbox(1.5, 2.1, 0.44, 0.04), '#8fc4d4', PAINT, { x, y: 1.1, z }).add(rbox(0.08, 1.9, 0.48, 0.01), '#4a6470', PAINT, { x, y: 1.1, z }).add(rbox(0.5, 0.1, 0.48, 0.02), '#ff8a5a', glow(1.4), { x, y: 2.36, z }); },
  car(b, _a, x, z, o) {
    if (!o.first) return;
    const X = x + 1;
    b.add(rbox(3.2, 0.7, 1.5, 0.28), '#f1ece2', PAINT, { x: X, y: 0.62, z }).add(rbox(1.9, 0.75, 1.36, 0.3), '#f1ece2', PAINT, { x: X - 0.1, y: 1.2, z }).add(rbox(1.7, 0.45, 1.4, 0.1), '#40586a', GLASS, { x: X - 0.1, y: 1.22, z }).add(rbox(3.22, 0.1, 1.52, 0.04), '#8fc4d4', PAINT, { x: X, y: 0.62, z });
    for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(ring(0.24, 0.1, 16), '#2a2d30', [0.9, 0, 0, 0.6], { x: X + s * 1.05, y: 0.32, z: z + q * 0.7 });
  },
};

/** The edge of the world: an evening sky with seams in it, and grass that goes on underneath. */
export function horizon(w: number, h: number, real = false): THREE.Group {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const x = c.getContext('2d')!;
  const l = x.createLinearGradient(0, 0, 0, 512);
  for (const [k, q] of real ? ([[0, '#6f9fd0'], [0.5, '#a9c8e0'], [0.85, '#dfe8ea'], [1, '#eef0e8']] as const) : ([[0, '#5c79b0'], [0.35, '#a99ab4'], [0.6, '#eaa57e'], [0.82, '#ffcf8a'], [1, '#ffe7b4']] as const)) l.addColorStop(k, q);
  x.fillStyle = l;
  x.fillRect(0, 0, 1024, 512);
  // long flat clouds, lit from below
  for (let i = 0; i < 46; i++) {
    const y = 60 + dice(i, 1) * 330;
    const len = 60 + dice(i, 2) * 190;
    const px = dice(i, 3) * 1024;
    for (const [dy, tone] of (real ? [[0, 'rgba(255,255,255,.2)'], [5, 'rgba(190,205,220,.16)']] : [[0, 'rgba(255,214,170,.17)'], [5, 'rgba(220,120,110,.13)']]) as [number, string][]) for (const off of [-1024, 0, 1024]) { x.fillStyle = tone; x.beginPath(); x.ellipse(px + off, y + dy, len, 5 + dice(i, 4) * 9, 0, 0, 7); x.fill(); }
  }
  // hills
  for (const [base, tone, k] of (real ? [[452, '#9fb0b8', 1], [474, '#8a9e94', 2], [494, '#7f9468', 3]] : [[452, '#b98a86', 1], [474, '#94767c', 2], [494, '#7a6a62', 3]]) as [number, string, number][]) { x.fillStyle = tone; x.beginPath(); x.moveTo(0, 512); for (let i = 0; i <= 1024; i += 8) x.lineTo(i, base - Math.sin((i / 1024) * Math.PI * 2 * k + k) * 13 - Math.sin((i / 1024) * Math.PI * 2 * (k * 3)) * 6); x.lineTo(1024, 512); x.fill(); }
  // the seams, if you look
  if (!real) {
  x.strokeStyle = 'rgba(255,255,255,.13)';
  for (let i = 0; i <= 1024; i += 128) { x.beginPath(); x.moveTo(i + 0.5, 0); x.lineTo(i + 0.5, 512); x.stroke(); }
  for (let i = 0; i <= 512; i += 102.4) { x.beginPath(); x.moveTo(0, i); x.lineTo(1024, i); x.stroke(); }
  x.fillStyle = 'rgba(120,190,255,.16)';
  x.fillRect(641, 205, 126, 101);
  }
  const map = texture(c);
  const W = w * TILE;
  const H = h * TILE;
  const wall = (len: number, px: number, pz: number, ry: number, own: boolean): void => {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(len, 46), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.05, 1.05, 1.05), fog: false }));
    q.position.set(px, 21, pz);
    q.rotation.y = ry;
    q.userData.own = own;
    g.add(q);
  };
  wall(W + 60, W / 2, -14, 0, true);
  wall(H + 60, -26, H / 2, Math.PI / 2, false);
  wall(H + 60, W + 24, H / 2, -Math.PI / 2, false);
  // four strips, not one sheet: a pond is lower than the grass
  for (const [w0, h0, px, pz] of [[W + 80, 40, W / 2, -21], [W + 80, 40, W / 2, H + 19], [40, H, -21, H / 2 - 1], [40, H, W + 19, H / 2 - 1]]) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w0, h0), new THREE.MeshStandardMaterial({ color: '#5f7d38', roughness: 1 }));
    q.rotation.x = -Math.PI / 2;
    q.position.set(px, -0.01, pz);
    g.add(q);
  }
  return g;
}
