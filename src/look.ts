/** What places are made of. Every place has a skin: its floor, its walls, its light and its weather.
 *  The floor is two pictures: a small one that repeats (grain, joints, boards) and one as big as the whole place, on which
 *  dirt, puddles, painted lines, shadows under things and wear are painted. Lamps are painted too, into a third picture
 *  that every surface and every person in the place looks up, so a hundred lamps cost as much as none. */
import * as THREE from 'three';
import { BOLTED, E, softenWith, texture } from './engine';
import { TILE, type Grid } from './Grid';

export type Ground = 'asphalt' | 'concrete' | 'planks' | 'pavers' | 'vinyl' | 'raised' | 'steel' | 'carpet' | 'gravel' | 'tiles' | 'terrazzo' | 'grass';
export type Wall = 'brick' | 'concrete' | 'ribbed' | 'clean' | 'plaster' | 'steel' | 'panel' | 'cold' | 'fence' | 'home';
export interface Skin {
  ground: Ground; floor: string; dirt: string; wet: number; wear: number;
  wall: Wall; tint: string; cap: string; trim: string;
  hemi: [string, number]; key: [string, number]; fog: [string, number]; lamp: number;
  /** How strong painted light is here. */
  lit: number;
  /** What the cut tops of the walls look like. Almost black, unless a place is too cheerful for that. */
  top?: string;
  /** What lies outside the fence. */
  out?: string;
  /** Where the light comes from, when it matters which way the shadows go. */
  sun?: readonly number[];
}
const NIGHT = { hemi: ['#7d8ba8', 0.66], key: ['#a9bbdc', 1.2], fog: ['#0a0f18', 0.012], lamp: 15 } as const;
const skin = (s: Omit<Skin, 'hemi' | 'key' | 'fog' | 'lamp' | 'lit'> & Partial<Skin>): Skin => ({ ...(NIGHT as unknown as Pick<Skin, 'hemi' | 'key' | 'fog' | 'lamp'>), lit: 3, ...s });
export const SKINS: Record<string, Skin> = {
  yard: skin({ lit: 6.5, ground: 'concrete', floor: '#626870', dirt: '#23272c', wet: 0.8, wear: 0.8, wall: 'fence', tint: '#8d959f', cap: '#5a6068', trim: '#7b838d', out: '#1c2229' }),
  drain: skin({ ground: 'concrete', floor: '#5a5650', dirt: '#1d1c19', wet: 1, wear: 1, wall: 'brick', tint: '#8a7566', cap: '#0d0e11', trim: '#4f4a43', hemi: ['#8d94a4', 0.5], key: ['#ffd9b0', 0.9], fog: ['#08090c', 0.018] }),
  market: skin({ ground: 'planks', floor: '#76583e', dirt: '#221812', wet: 0.55, wear: 1, wall: 'concrete', tint: '#7d7873', cap: '#0e0d0e', trim: '#57504a', hemi: ['#8a86a0', 0.42], key: ['#a9b4d8', 0.7], fog: ['#0c0a0d', 0.012], lamp: 14, lit: 3.6 }),
  low: skin({ ground: 'pavers', floor: '#5f5b57', dirt: '#1b1b1a', wet: 1, wear: 1, wall: 'brick', tint: '#8b6f5e', cap: '#0c0d0f', trim: '#4a453f', hemi: ['#7f8ba0', 0.42], key: ['#c9d2e6', 0.7], fog: ['#080a0d', 0.017], lit: 3.4 }),
  lot: skin({ lit: 8.5, ground: 'asphalt', floor: '#4b4f56', dirt: '#15181d', wet: 0.9, wear: 1, wall: 'fence', tint: '#8a929c', cap: '#5c636c', trim: '#8a929c', out: '#14181e' }),
  sub: skin({ lit: 6, ground: 'gravel', floor: '#6c6f72', dirt: '#23272b', wet: 0.4, wear: 0.4, wall: 'fence', tint: '#97a0a8', cap: '#6a7178', trim: '#9aa2aa', out: '#1a1f24' }),
  ward: skin({ ground: 'vinyl', floor: '#8fa3a6', dirt: '#6d7c80', wet: 0, wear: 0.2, wall: 'clean', tint: '#c9d3d1', cap: '#10151a', trim: '#5f8f92', hemi: ['#9fb6c8', 0.42], key: ['#cfe0f0', 0.75], fog: ['#0a1015', 0.01], lamp: 12, lit: 3 }),
  flats: skin({ ground: 'tiles', floor: '#7d6f63', dirt: '#2a231d', wet: 0.1, wear: 0.9, wall: 'plaster', tint: '#c4b596', cap: '#100e0d', trim: '#6b5a48', hemi: ['#a39a94', 0.4], key: ['#e6d3b8', 0.65], fog: ['#0c0a09', 0.013], lit: 3.4 }),
  cold: skin({ ground: 'raised', floor: '#b8c4cc', dirt: '#7f8f9c', wet: 0, wear: 0.15, wall: 'cold', tint: '#c3d2dc', cap: '#0b1118', trim: '#6fa9c4', hemi: ['#9cc4e6', 0.45], key: ['#cfe6ff', 0.7], fog: ['#0a1620', 0.016], lamp: 9, lit: 2.8 }),
  port: skin({ lit: 8.5, ground: 'asphalt', floor: '#4c5159', dirt: '#171b21', wet: 1, wear: 0.9, wall: 'fence', tint: '#8f979f', cap: '#6a7077', trim: '#8f979f', out: '#10161d' }),
  wharf: skin({ lit: 6.5, ground: 'concrete', floor: '#5f646b', dirt: '#1d2126', wet: 0.8, wear: 1, wall: 'fence', tint: '#8f979f', cap: '#6a7077', trim: '#c79a1c', out: '#0c1a24' }),
  customs: skin({ ground: 'terrazzo', floor: '#8f897e', dirt: '#5f584e', wet: 0, wear: 0.25, wall: 'panel', tint: '#b9b29c', cap: '#11110f', trim: '#4f6b58', hemi: ['#c2c0b4', 0.48], key: ['#fff0d4', 0.7], fog: ['#0e0e0c', 0.01], lamp: 12, lit: 2.8 }),
  office: skin({ ground: 'carpet', floor: '#6d5f57', dirt: '#3a302a', wet: 0, wear: 0.15, wall: 'panel', tint: '#cfc6b4', cap: '#0f1114', trim: '#8a6a48', hemi: ['#bfc6cc', 0.45], key: ['#ffeed2', 0.7], fog: ['#0c0e11', 0.01], lamp: 12, lit: 2.8 }),
  crane: skin({ lit: 5, ground: 'steel', floor: '#5b626a', dirt: '#1e2226', wet: 0.7, wear: 1, wall: 'steel', tint: '#c07a34', cap: '#0c0f13', trim: '#d9822a', hemi: ['#7f9cc4', 0.5], key: ['#b7cdf0', 1], fog: ['#0a1119', 0.013] }),
  ship: skin({ ground: 'steel', floor: '#5f4b44', dirt: '#1f1613', wet: 0.6, wear: 1, wall: 'steel', tint: '#7d8f86', cap: '#0c0c0e', trim: '#8a5f3c', hemi: ['#86a0b0', 0.4], key: ['#bcd6e6', 0.65], fog: ['#080c10', 0.017], lit: 3.4 }),
  home: skin({ lit: 3.2, ground: 'planks', floor: '#b8895c', dirt: '#8a6440', wet: 0, wear: 0.05, wall: 'home', top: '#c9b594', tint: '#f3e6cc', cap: '#2a221c', trim: '#fbf6ea', hemi: ['#fff0dc', 0.75], key: ['#ffdca8', 1.25], fog: ['#1a1410', 0.008], lamp: 8 }),
  works: skin({ lit: 2.6, ground: 'vinyl', floor: '#9fb3b2', dirt: '#6f8284', wet: 0, wear: 0.12, wall: 'clean', top: '#7f9296', tint: '#d6e0de', cap: '#10151a', trim: '#f0a8b8', hemi: ['#cfe2ea', 0.42], key: ['#ffeadf', 0.85], fog: ['#10181c', 0.008], lamp: 9 }),
  voices: skin({ lit: 3.4, ground: 'vinyl', floor: '#6f8288', dirt: '#3f4e54', wet: 0, wear: 0.1, wall: 'clean', top: '#4a5a60', tint: '#a9bcc2', cap: '#0b1014', trim: '#7fa9b4', hemi: ['#a9c8d8', 0.34], key: ['#cfe2f0', 0.55], fog: ['#080d11', 0.014], lamp: 8 }),
  backsky: skin({ lit: 5.5, ground: 'steel', floor: '#59626b', dirt: '#1c2126', wet: 1, wear: 0.9, wall: 'fence', tint: '#8f979f', cap: '#3a4048', trim: '#e0b45a', hemi: ['#6f86b0', 0.62], key: ['#ffb36a', 1.5], fog: ['#0a1020', 0.011], lamp: 13 }),
  studio: skin({ lit: 2.2, ground: 'carpet', floor: '#3a3540', dirt: '#1c1a20', wet: 0, wear: 0.15, wall: 'fence', tint: '#5a6068', cap: '#23262c', trim: '#3a4048', hemi: ['#7f92b8', 0.4], key: ['#c4d4f0', 0.7], fog: ['#070a12', 0.008], lamp: 6 }),
  shed: skin({ lit: 3.4, ground: 'planks', floor: '#8a6a4a', dirt: '#3a2a1c', wet: 0, wear: 0.5, wall: 'panel', top: '#4a3a2a', tint: '#c9b08a', cap: '#1a140e', trim: '#6a4a30', hemi: ['#d8c0a0', 0.42], key: ['#ffd9a0', 0.9], fog: ['#120d08', 0.012], lamp: 11 }),
  pumps: skin({ lit: 1.5, ground: 'tiles', floor: '#c2d0d2', dirt: '#a3b2b4', wet: 0, wear: 0.04, wall: 'clean', top: '#8a9ca0', tint: '#dbe5e6', cap: '#10151a', trim: '#f4f7f6', hemi: ['#b9d4e4', 0.34], key: ['#ffd59c', 3.7], fog: ['#1a2428', 0.006], lamp: 3, sun: BOLTED }),
  hold: skin({ ground: 'steel', floor: '#46535c', dirt: '#141b20', wet: 0.5, wear: 1, wall: 'steel', tint: '#6f8894', cap: '#090d11', trim: '#6fa9c4', hemi: ['#7fa8c8', 0.4], key: ['#b4dcf4', 0.6], fog: ['#07101a', 0.02], lit: 3.2 }),
};

/* ---------------------------------------------------------------- pictures that repeat ---- */
type Ctx = CanvasRenderingContext2D;
const rand = (seed: number): (() => number) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function paper(w: number, h: number, f: (c: Ctx) => void): HTMLCanvasElement { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true })!); return c; }
const grey = (v: number, a = 1): string => { const g = Math.max(0, Math.min(255, Math.round(v))); return `rgba(${g},${g},${g},${a})`; };
/** Draws near an edge appear on the other side too, so the picture repeats without a seam. */
const round = (w: number, h: number, f: (x: number, y: number) => void): void => { for (const x of [0, -w, w]) for (const y of [0, -h, h]) f(x, y); };
function grain(c: Ctx, w: number, h: number, r: () => number, k: number): void {
  const d = c.getImageData(0, 0, w, h);
  for (let i = 0; i < d.data.length; i += 4) { const v = (r() + r() - 1) * k; d.data[i] += v; d.data[i + 1] += v; d.data[i + 2] += v; }
  c.putImageData(d, 0, 0);
}
const half = (c: HTMLCanvasElement): HTMLCanvasElement => paper(c.width / 2, c.height / 2, (x) => x.drawImage(c, 0, 0, c.width / 2, c.height / 2));
/** How bumpy a surface is, from how light its picture is. */
function bumps(src: HTMLCanvasElement, k: number): HTMLCanvasElement {
  const { width: w, height: h } = src;
  const a = src.getContext('2d')!.getImageData(0, 0, w, h).data;
  return paper(w, h, (c) => {
    const o = c.createImageData(w, h);
    const at = (x: number, y: number): number => a[(((y + h) % h) * w + ((x + w) % w)) * 4 + 1] / 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * k;
      const dy = (at(x, y + 1) - at(x, y - 1)) * k;
      const l = 1 / Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      o.data[i] = (dx * l * 0.5 + 0.5) * 255; o.data[i + 1] = (dy * l * 0.5 + 0.5) * 255; o.data[i + 2] = (l * 0.5 + 0.5) * 255; o.data[i + 3] = 255;
    }
    c.putImageData(o, 0, 0);
  });
}
/** Metres one picture covers, how rough it is, how deep the bumps are, and how to draw it on 512 dots in greys around 128. */
const GROUND: Record<Ground, [number, number, number, (c: Ctx, r: () => number) => void]> = {
  asphalt: [3, 0.86, 1.5, (c, r) => {
    for (let i = 0; i < 2600; i++) { c.fillStyle = grey(r() < 0.55 ? 95 + r() * 30 : 140 + r() * 45, 0.55); const x = r() * 512, y = r() * 512, s = 0.8 + r() * 1.8; round(512, 512, (a, b) => { c.beginPath(); c.arc(x + a, y + b, s, 0, 7); c.fill(); }); }
    c.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) { let x = r() * 512, y = r() * 512, t = r() * 6; c.strokeStyle = grey(58, 0.75); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 16; k++) { t += (r() - 0.5) * 1.1; x += Math.cos(t) * 9; y += Math.sin(t) * 9; c.lineTo(x, y); } c.stroke(); }
    grain(c, 512, 512, r, 26);
  }],
  concrete: [4, 0.78, 1.2, (c, r) => {
    for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, s = 20 + r() * 70; const g = c.createRadialGradient(x, y, 0, x, y, s); const v = r() < 0.5 ? 108 : 146; g.addColorStop(0, grey(v, 0.35)); g.addColorStop(1, grey(v, 0)); c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2); }
    for (let i = 0; i < 90; i++) { c.fillStyle = grey(80, 0.7); c.beginPath(); c.arc(r() * 512, r() * 512, 0.7 + r() * 1.4, 0, 7); c.fill(); }
    for (let i = 0; i < 3; i++) { let x = r() * 512, y = r() * 512, t = r() * 6; c.strokeStyle = grey(70, 0.7); c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 14; k++) { t += (r() - 0.5); x += Math.cos(t) * 8; y += Math.sin(t) * 8; c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = grey(52); c.fillRect(0, 0, 512, 3); c.fillRect(0, 0, 3, 512); c.fillStyle = grey(165, 0.8); c.fillRect(0, 3, 512, 2); c.fillRect(3, 0, 2, 512);
    grain(c, 512, 512, r, 12);
  }],
  planks: [4, 0.66, 2.2, (c, r) => {
    for (let i = 0; i < 16; i++) {
      const y = i * 32;
      const cut = 40 + r() * 430;
      for (const [x, w] of [[0, cut], [cut, 512 - cut]]) {
        const v = 100 + r() * 58;
        c.fillStyle = grey(v); c.fillRect(x, y, w, 32);
        for (let k = 0; k < 9; k++) { c.fillStyle = grey(v + (r() - 0.6) * 44, 0.5); const q = y + 2 + r() * 28; c.fillRect(x, q, w, 0.7 + r() * 1.5); }
        if (r() < 0.4) { const kx = x + r() * w, ky = y + 8 + r() * 16; c.fillStyle = grey(v - 40, 0.8); c.beginPath(); c.ellipse(kx, ky, 5, 3, 0, 0, 7); c.fill(); }
        c.fillStyle = grey(48); c.fillRect(x, y, 2.5, 32);
        for (const n of [x + 8, x + w - 6]) for (const m of [8, 24]) { c.beginPath(); c.arc(n, y + m, 1.6, 0, 7); c.fill(); }
      }
      c.fillStyle = grey(30); c.fillRect(0, y, 512, 3); c.fillStyle = grey(170, 0.5); c.fillRect(0, y + 3, 512, 1.5);
    }
    grain(c, 512, 512, r, 14);
  }],
  pavers: [2, 0.62, 2.4, (c, r) => {
    c.fillStyle = grey(52); c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const v = 104 + r() * 52; c.fillStyle = grey(v); const x = i * 64 + (j % 2) * 32; const w = v; c.beginPath(); c.roundRect(x + 2, j * 32 + 2, 60, 28, 5); c.fill(); if (i === -1 || i === 7) { c.beginPath(); c.roundRect(x + 2 + (i < 0 ? 512 : -512), j * 32 + 2, 60, 28, 5); c.fillStyle = grey(w); c.fill(); } }
    grain(c, 512, 512, r, 24);
  }],
  vinyl: [4, 0.3, 0.25, (c, r) => {
    for (let i = 0; i < 2200; i++) { c.fillStyle = grey(112 + r() * 36, 0.45); c.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); }
    for (let i = 0; i < 26; i++) { c.strokeStyle = grey(96, 0.22); c.lineWidth = 1; const x = r() * 512, y = r() * 512; c.beginPath(); c.arc(x, y, 20 + r() * 90, r() * 6, r() * 6 + 0.5); c.stroke(); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { if ((i + j) % 2) { c.fillStyle = grey(112, 0.4); c.fillRect(i * 128, j * 128, 128, 128); } } c.fillStyle = grey(84, 0.8); for (let i = 0; i < 4; i++) { c.fillRect(0, i * 128, 512, 2); c.fillRect(i * 128, 0, 2, 512); }
  }],
  raised: [2.4, 0.34, 1, (c, r) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const v = 126 + (r() - 0.5) * 12;
      c.fillStyle = grey(v); c.fillRect(i * 128, j * 128, 128, 128);
      if ((i === 1 && j === 0) || (i === 3 && j === 2)) { c.fillStyle = grey(38); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { c.beginPath(); c.arc(i * 128 + 16 + x * 12, j * 128 + 16 + y * 12, 3.4, 0, 7); c.fill(); } }
      c.strokeStyle = grey(66); c.lineWidth = 3; c.strokeRect(i * 128, j * 128, 128, 128); c.strokeStyle = grey(160, 0.6); c.lineWidth = 1; c.strokeRect(i * 128 + 2.5, j * 128 + 2.5, 123, 123);
    }
    grain(c, 512, 512, r, 7);
  }],
  steel: [4, 0.5, 2, (c, r) => {
    for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, s = 14 + r() * 60; const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, grey(r() < 0.6 ? 100 : 150, 0.4)); g.addColorStop(1, grey(128, 0)); c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2); }
    // raised bars, so nobody slips
    c.lineCap = 'round'; c.lineWidth = 4;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = x * 32 + 16, Y = y * 32 + 16, s = (x + y) % 2 ? 1 : -1; c.strokeStyle = grey(86, 0.55); c.beginPath(); c.moveTo(X - 7, Y - 5 * s + 2); c.lineTo(X + 7, Y + 5 * s + 2); c.stroke(); c.strokeStyle = grey(168, 0.6); c.beginPath(); c.moveTo(X - 7, Y - 5 * s); c.lineTo(X + 7, Y + 5 * s); c.stroke(); }
    c.fillStyle = grey(50); c.fillRect(0, 0, 512, 4); c.fillRect(0, 0, 4, 512); c.fillStyle = grey(178, 0.7); c.fillRect(0, 4, 512, 3); c.fillRect(4, 0, 3, 512);
    for (let i = 0; i < 16; i++) for (const [x, y] of [[i * 32 + 16, 16], [16, i * 32 + 16]]) { c.fillStyle = grey(180); c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); c.fillStyle = grey(80); c.beginPath(); c.arc(x, y + 2, 2.4, 0, 7); c.fill(); }
    grain(c, 512, 512, r, 16);
  }],
  carpet: [2, 0.95, 1, (c, r) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = grey((i + j) % 2 ? 122 : 134); c.fillRect(i * 128, j * 128, 128, 128); for (let k = 0; k < 42; k++) { c.fillStyle = grey(100 + r() * 60, 0.3); (i + j) % 2 ? c.fillRect(i * 128 + r() * 126, j * 128, 1.6, 128) : c.fillRect(i * 128, j * 128 + r() * 126, 128, 1.6); } }
    grain(c, 512, 512, r, 34);
  }],
  grass: [3, 0.95, 2.2, (c, r) => {
    c.fillStyle = grey(112); c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 512, s = 20 + r() * 60; const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, grey(r() < 0.5 ? 92 : 146, 0.4)); g.addColorStop(1, grey(128, 0)); c.fillStyle = g; round(512, 512, (a, b) => { c.save(); c.translate(a, b); c.fillRect(x - s, y - s, s * 2, s * 2); c.restore(); }); }
    c.lineCap = 'round';
    for (let i = 0; i < 5200; i++) { const x = r() * 512, y = r() * 512, t = -1.57 + (r() - 0.5) * 1.5, l = 6 + r() * 12; c.strokeStyle = grey(78 + r() * 108, 0.62); c.lineWidth = 1 + r() * 1.5; round(512, 512, (a, b) => { if (x + a < -20 || x + a > 532 || y + b < -20 || y + b > 532) return; c.beginPath(); c.moveTo(x + a, y + b); c.lineTo(x + a + Math.cos(t) * l, y + b + Math.sin(t) * l); c.stroke(); }); }
    grain(c, 512, 512, r, 12);
  }],
  gravel: [2.4, 0.92, 3, (c, r) => {
    c.fillStyle = grey(70); c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 512, s = 4 + r() * 8, t = r() * 3, v = 84 + r() * 100, q = 0.6 + r() * 0.35; round(512, 512, (a, b) => { if (x + a < -14 || x + a > 526 || y + b < -14 || y + b > 526) return; c.fillStyle = grey(44, 0.6); c.beginPath(); c.ellipse(x + a + 1, y + b + 2, s, s * q, t, 0, 7); c.fill(); c.fillStyle = grey(v); c.beginPath(); c.ellipse(x + a, y + b, s, s * q, t, 0, 7); c.fill(); }); }
    grain(c, 512, 512, r, 16);
  }],
  tiles: [2.4, 0.42, 1.4, (c, r) => {
    c.fillStyle = grey(66); c.fillRect(0, 0, 512, 512);
    const n = 8, s = 512 / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = ((i + j) % 2 ? 104 : 146) + (r() - 0.5) * 16; c.fillStyle = grey(v); c.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); if (r() < 0.07) { c.strokeStyle = grey(60, 0.8); c.lineWidth = 1.3; c.beginPath(); c.moveTo(i * s + r() * s, j * s + 2); c.lineTo(i * s + r() * s, j * s + s - 2); c.stroke(); } }
    grain(c, 512, 512, r, 10);
  }],
  terrazzo: [3, 0.3, 0.3, (c, r) => {
    for (let i = 0; i < 3400; i++) { c.fillStyle = grey(r() < 0.5 ? 92 + r() * 24 : 140 + r() * 50, 0.7); const x = r() * 512, y = r() * 512, s = 1.5 + r() * 3.6; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s, y + s * 0.3); c.lineTo(x - s * 0.7, y + s); c.fill(); }
    c.fillStyle = grey(176); c.fillRect(0, 0, 512, 3); c.fillRect(0, 0, 3, 512);
  }],
};
/** Walls: 8 metres wide and 4 high, in color. Greys are tinted by the skin. */
const WALLS: Record<Exclude<Wall, 'fence'>, [number, number, (c: Ctx, r: () => number) => void]> = {
  brick: [0.85, 2.4, (c, r) => {
    c.fillStyle = '#6b625a'; c.fillRect(0, 0, 1024, 512);
    for (let j = 0; j < 52; j++) for (let i = -1; i < 33; i++) { const v = 168 + r() * 62; c.fillStyle = `rgb(${v},${v * (0.86 + r() * 0.08)},${v * (0.78 + r() * 0.08)})`; c.fillRect(i * 32 + (j % 2) * 16 + 1, j * 9.85 + 1, 30, 8); }
    streaks(c, r, 34, '30,28,24'); grain(c, 1024, 512, r, 20);
  }],
  concrete: [0.85, 1.2, (c, r) => {
    c.fillStyle = '#c4c2be'; c.fillRect(0, 0, 1024, 512); blots(c, r, 70);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(40,38,36,.75)'; c.fillRect(i * 256, 0, 3, 512); for (const x of [48, 208]) for (const y of [90, 256, 420]) { c.fillStyle = 'rgba(40,38,36,.8)'; c.beginPath(); c.arc(i * 256 + x, y, 5, 0, 7); c.fill(); c.fillStyle = 'rgba(250,250,250,.35)'; c.beginPath(); c.arc(i * 256 + x, y + 2, 3, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(40,38,36,.7)'; c.fillRect(0, 168, 1024, 2); c.fillRect(0, 340, 1024, 2);
    streaks(c, r, 46, '36,32,28'); grain(c, 1024, 512, r, 14);
  }],
  ribbed: [0.6, 3, (c, r) => {
    for (let i = 0; i < 64; i++) { const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, '#8d8d8d'); g.addColorStop(0.35, '#e6e6e6'); g.addColorStop(0.7, '#cfcfcf'); g.addColorStop(1, '#7c7c7c'); c.fillStyle = g; c.fillRect(i * 16, 0, 16, 512); }
    c.fillStyle = 'rgba(40,40,40,.6)'; c.fillRect(0, 170, 1024, 3); c.fillRect(0, 340, 1024, 3); streaks(c, r, 40, '96,52,26'); grain(c, 1024, 512, r, 10);
  }],
  clean: [0.45, 0.8, (c, r) => {
    c.fillStyle = '#eef0ee'; c.fillRect(0, 0, 1024, 512); blots(c, r, 24, 0.12);
    // a colored lower half, a rail to hold on to, and a skirting board
    c.fillStyle = 'rgba(96,160,158,.55)'; c.fillRect(0, 372, 1024, 140); c.fillStyle = '#f7f8f6'; c.fillRect(0, 362, 1024, 12); c.fillStyle = 'rgba(30,50,54,.4)'; c.fillRect(0, 374, 1024, 4);
    c.fillStyle = '#4c5d60'; c.fillRect(0, 494, 1024, 18);
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(60,76,80,.45)'; c.fillRect(i * 170.6, 0, 2, 362); }
    for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(40,40,40,.18)'; c.fillRect(r() * 1024, 400 + r() * 80, 8 + r() * 40, 1 + r() * 2); }
    grain(c, 1024, 512, r, 5);
  }],
  home: [0.7, 0.5, (c, r) => {
    // warm paint, a white rail, and white boards under it. Not a mark on it.
    c.fillStyle = '#f7efdf'; c.fillRect(0, 0, 1024, 512); for (let i = 0; i < 1024; i += 64) { c.fillStyle = 'rgba(214,170,120,.16)'; c.fillRect(i, 0, 32, 330); }
    c.fillStyle = '#fffdf6'; c.fillRect(0, 330, 1024, 182); c.fillStyle = 'rgba(120,96,70,.35)'; c.fillRect(0, 342, 1024, 3);
    for (let i = 0; i < 1024; i += 42.67) { c.fillStyle = 'rgba(120,96,70,.28)'; c.fillRect(i, 346, 2.5, 146); }
    c.fillStyle = 'rgba(120,96,70,.35)'; c.fillRect(0, 490, 1024, 3); grain(c, 1024, 512, r, 4);
  }],
  plaster: [0.8, 0.9, (c, r) => {
    c.fillStyle = '#efe6d2'; c.fillRect(0, 0, 1024, 512); blots(c, r, 60, 0.3);
    c.fillStyle = 'rgba(70,104,92,.82)'; c.fillRect(0, 330, 1024, 182); c.fillStyle = 'rgba(38,58,52,.9)'; c.fillRect(0, 326, 1024, 6);
    for (let i = 0; i < 22; i++) { const x = r() * 1024, y = 40 + r() * 440; c.fillStyle = 'rgba(150,136,118,.95)'; c.beginPath(); for (let k = 0; k < 9; k++) { const t = (k / 9) * 6.28, q = 6 + r() * 26; c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * 0.7); } c.fill(); }
    c.fillStyle = '#4a3b2e'; c.fillRect(0, 490, 1024, 22); streaks(c, r, 34, '80,62,40'); grain(c, 1024, 512, r, 10);
  }],
  steel: [0.5, 1.8, (c, r) => {
    c.fillStyle = '#d6d6d4'; c.fillRect(0, 0, 1024, 512); blots(c, r, 60, 0.3);
    c.fillStyle = 'rgba(110,42,30,.75)'; c.fillRect(0, 410, 1024, 102);
    for (let i = 0; i < 8; i++) { const x = i * 128; const g = c.createLinearGradient(x, 0, x + 22, 0); g.addColorStop(0, '#f2f2f0'); g.addColorStop(0.5, '#b4b4b2'); g.addColorStop(1, '#5c5c5a'); c.fillStyle = g; c.fillRect(x, 0, 22, 512); for (let y = 18; y < 512; y += 34) { c.fillStyle = '#8a8a88'; c.beginPath(); c.arc(x + 34, y, 3, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x + 33, y - 1, 1.4, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(40,40,40,.6)'; c.fillRect(0, 172, 1024, 3); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, 175, 1024, 2);
    streaks(c, r, 70, '104,54,26'); grain(c, 1024, 512, r, 12);
  }],
  panel: [0.55, 1, (c, r) => {
    c.fillStyle = '#ece8dc'; c.fillRect(0, 0, 1024, 512); for (let i = 0; i < 1024; i += 16) { c.fillStyle = 'rgba(120,112,92,.07)'; c.fillRect(i, 0, 8, 340); }
    c.fillStyle = '#7d5a3c'; c.fillRect(0, 340, 1024, 172);
    for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(40,24,12,.55)'; c.fillRect(i * 128 + 10, 362, 108, 120); c.fillStyle = '#8d6846'; c.fillRect(i * 128 + 14, 366, 100, 112); for (let k = 0; k < 14; k++) { c.fillStyle = 'rgba(60,36,18,.16)'; c.fillRect(i * 128 + 14, 366 + r() * 110, 100, 1.5); } }
    c.fillStyle = '#a27a52'; c.fillRect(0, 334, 1024, 10); c.fillStyle = 'rgba(30,18,10,.6)'; c.fillRect(0, 344, 1024, 4); c.fillStyle = '#4a3322'; c.fillRect(0, 494, 1024, 18); blots(c, r, 18, 0.12); grain(c, 1024, 512, r, 6);
  }],
  cold: [0.35, 0.8, (c, r) => {
    c.fillStyle = '#eef4f8'; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(70,100,124,.6)'; c.fillRect(i * 146.3, 0, 3, 512); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(i * 146.3 + 3, 0, 2, 512); }
    c.fillStyle = 'rgba(70,150,190,.55)'; c.fillRect(0, 250, 1024, 10); c.fillStyle = '#5c7484'; c.fillRect(0, 496, 1024, 16);
    // frost creeps up from the floor
    for (let i = 0; i < 420; i++) { const x = r() * 1024, y = 512 - r() ** 2 * 190; c.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`; c.beginPath(); c.arc(x, y, 1 + r() * 5, 0, 7); c.fill(); }
    grain(c, 1024, 512, r, 5);
  }],
};
function streaks(c: Ctx, r: () => number, n: number, rgb: string): void { for (let i = 0; i < n; i++) { const x = r() * 1024, y = r() * 300, h = 60 + r() * 260; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(${rgb},${0.12 + r() * 0.28})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x, y, 2 + r() * 12, h); } }
function blots(c: Ctx, r: () => number, n: number, k = 0.22): void { for (let i = 0; i < n; i++) { const x = r() * 1024, y = r() * 512, s = 30 + r() * 110; const g = c.createRadialGradient(x, y, 0, x, y, s); const v = r() < 0.55 ? '40,38,36' : '255,255,255'; g.addColorStop(0, `rgba(${v},${k * (0.5 + r() * 0.5)})`); g.addColorStop(1, `rgba(${v},0)`); c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2); } }

const made = new Map<string, [THREE.Texture, THREE.Texture]>();
const pair = (id: string, w: number, h: number, base: string, draw: (c: Ctx, r: () => number) => void, deep: number, color: boolean): [THREE.Texture, THREE.Texture] => {
  let t = made.get(id);
  if (!t) { const c = paper(w, h, (x) => { x.fillStyle = base; x.fillRect(0, 0, w, h); draw(x, rand(id.length * 97 + id.charCodeAt(0) * 31)); }); made.set(id, (t = [texture(c, color, true), texture(bumps(w > 512 ? half(c) : c, deep), false, true)])); for (const q of t) q.userData = { keep: true }; }
  return t;
};
/** Soft dirt for everything that stands around: no scratches, no holes. */
export const grime = (): [THREE.Texture, THREE.Texture, THREE.Texture] => {
  const [map, bump] = pair('grime', 512, 512, '#f0f0f0', (c, r) => {
    for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, s = 20 + r() * 80; round(512, 512, (a, b) => { const g = c.createRadialGradient(x + a, y + b, 0, x + a, y + b, s); g.addColorStop(0, `rgba(60,48,38,${0.02 + r() * 0.05})`); g.addColorStop(1, 'rgba(60,48,38,0)'); c.fillStyle = g; c.fillRect(x + a - s, y + b - s, s * 2, s * 2); }); }
    for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, h = 40 + r() * 120; round(512, 512, (a, b) => { const g = c.createLinearGradient(0, y + b, 0, y + b + h); g.addColorStop(0, 'rgba(50,36,26,.12)'); g.addColorStop(1, 'rgba(50,36,26,0)'); c.fillStyle = g; c.fillRect(x + a, y + b, 2 + r() * 5, h); }); }
    grain(c, 512, 512, r, 12);
  }, 0.5, true);
  return [map, map, bump];
};

softenWith((m) => { const k = m.material as THREE.MeshStandardMaterial; if (!k.userData.u) return; [k.map, k.roughnessMap, k.normalMap] = grime(); k.userData.u.uWorldUv.value = 0.28; });

/* ---------------------------------------------------------------- the big pictures ---- */
const DOTS = 34;
/** Paints on the floor of a place, in metres. */
export class Painter {
  readonly c: Ctx;
  readonly w: Ctx;
  readonly l: Ctx;
  readonly k: number;
  readonly rnd = rand(7);
  readonly W: number;
  readonly H: number;
  constructor(readonly g: Grid, readonly s: Skin) {
    this.W = g.w * TILE;
    this.H = g.h * TILE;
    this.k = Math.min(DOTS, 2048 / Math.max(this.W, this.H));
    const make = (k: number, fill: string): Ctx => { const c = paper(Math.round(this.W * k), Math.round(this.H * k), (x) => { x.fillStyle = fill; x.fillRect(0, 0, 9999, 9999); x.setTransform(k, 0, 0, k, k, k); }); return c.getContext('2d')!; };
    this.c = make(this.k, s.floor);
    this.w = make(this.k / 2, '#000');
    this.l = make(8, '#000');
  }
  /** A soft spot. */
  spot(x: number, y: number, r: number, color: string, a = 0.5, c = this.c, flat = 1): void {
    c.save(); c.translate(x, y); c.scale(1, flat);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r); const [R, G, B] = rgb(color); g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(0.55, `rgba(${R},${G},${B},${a * 0.55})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
  }
  /** A blob with an uneven edge: a puddle, a stain, a patch. */
  blob(x: number, y: number, r: number, fill: string, c = this.c, flat = 0.7, n = 13): void {
    const p: [number, number][] = [];
    for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; const q = r * (0.68 + this.rnd() * 0.5); p.push([x + Math.cos(t) * q, y + Math.sin(t) * q * flat]); }
    c.fillStyle = fill; c.beginPath();
    for (let i = 0; i < n; i++) { const [a, b] = [p[i], p[(i + 1) % n]]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo(m[0], m[1]); }
    c.quadraticCurveTo(p[0][0], p[0][1], (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); c.fill();
  }
  puddle(x: number, y: number, r: number): void { this.w.globalAlpha = 0.35; this.blob(x, y, r * 1.18, '#fff', this.w); this.w.globalAlpha = 1; this.blob(x, y, r, '#fff', this.w); }
  line(pts: [number, number][], color: string, w = 0.12, a = 0.8, dash: number[] = []): void { const { c } = this; c.save(); c.globalAlpha = a; c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); }
  box(x: number, y: number, w: number, h: number, color: string, a = 1): void { const { c } = this; c.save(); c.globalAlpha = a; c.fillStyle = color; c.fillRect(x, y, w, h); c.restore(); }
  /** Yellow and black, for edges you should not cross. */
  hazard(x: number, y: number, w: number, h: number, a = 0.85, one = '#d6a531', two = '#1c1d20'): void { const { c } = this; c.save(); c.globalAlpha = a; c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = two; c.fillRect(x, y, w, h); c.fillStyle = one; const s = 0.32; for (let i = -h; i < w + h; i += s * 2) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + s, y + h); c.lineTo(x + i + s + h, y); c.lineTo(x + i + h, y); c.fill(); } c.restore(); }
  text(t: string, x: number, y: number, size: number, color: string, a = 0.75, turn = 0): void { const { c } = this; c.save(); c.translate(x, y); c.rotate(turn); c.globalAlpha = a; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${size}px "Barlow Condensed","Arial Narrow",Impact,sans-serif`; c.fillText(t, 0, 0); c.restore(); }
  /** Rubs paint and floor away in small bits, so nothing looks printed. */
  rub(x: number, y: number, w: number, h: number, n: number): void { for (let i = 0; i < n; i++) this.spot(x + this.rnd() * w, y + this.rnd() * h, 0.08 + this.rnd() * 0.35, this.s.floor, 0.55); }
  rug(x: number, y: number, w: number, h: number, a: string, b: string): void {
    const { c } = this; const t = 0.26; const dark = 'rgba(0,0,0,.28)';
    this.spot(x + w / 2, y + h / 2 + 0.1, Math.max(w, h) * 0.62, '#000', 0.35, c, h / w);
    this.box(x, y, w, h, b); for (let i = 0; i < w / 0.09; i++) { this.box(x + i * 0.09, y - 0.1, 0.04, 0.1, b, 0.9); this.box(x + i * 0.09, y + h, 0.04, 0.1, b, 0.9); }
    this.box(x + 0.07, y + 0.07, w - 0.14, h - 0.14, a); this.box(x + t, y + t, w - t * 2, h - t * 2, b, 0.85); this.box(x + t + 0.05, y + t + 0.05, w - t * 2 - 0.1, h - t * 2 - 0.1, a);
    const gem = (X: number, Y: number, q: number, col: string, k = 1): void => { c.fillStyle = col; c.beginPath(); c.moveTo(X, Y - q * k); c.lineTo(X + q, Y); c.lineTo(X, Y + q * k); c.lineTo(X - q, Y); c.fill(); };
    // a row of small diamonds round the edge, a big one in the middle, a quarter in each corner
    for (let i = 1; i < (w - t) / 0.3; i++) for (const Y of [y + t / 2 + 0.03, y + h - t / 2 - 0.03]) gem(x + t / 2 + i * 0.3, Y, 0.06, b); for (let i = 1; i < (h - t) / 0.3; i++) for (const X of [x + t / 2 + 0.03, x + w - t / 2 - 0.03]) gem(X, y + t / 2 + i * 0.3, 0.06, b);
    const X = x + w / 2, Y = y + h / 2, q = Math.min(w, h) * 0.34; for (const [s, col] of [[1, b], [0.9, a], [0.72, dark], [0.62, b], [0.5, a], [0.26, b]] as const) gem(X, Y, q * 1.5 * s, col, 0.66);
    c.save(); c.beginPath(); c.rect(x + t + 0.05, y + t + 0.05, w - t * 2 - 0.1, h - t * 2 - 0.1); c.clip(); for (const [cx, cy] of [[x + t, y + t], [x + w - t, y + t], [x + t, y + h - t], [x + w - t, y + h - t]]) for (const [s, col] of [[1, b], [0.86, a], [0.5, b], [0.38, a]] as const) gem(cx, cy, q * s, col, 0.8); c.restore();
    for (let i = 0; i < w * h * 3; i++) this.spot(x + this.rnd() * w, y + this.rnd() * h, 0.1 + this.rnd() * 0.5, '#000000', 0.06);
  }
  /** A thin cable, lying the way cables lie. */
  cable(x: number, y: number, X: number, Y: number, color = '#121316', w = 0.05): void { const { c } = this; const n = this.rnd; const m = [(x + X) / 2 + (n() - 0.5) * 1.6, (y + Y) / 2 + (n() - 0.5) * 1.6]; for (const [o, col, q] of [[0.04, 'rgba(0,0,0,.45)', w * 1.8], [0, color, w]] as const) { c.strokeStyle = col; c.lineWidth = q; c.beginPath(); c.moveTo(x, y + o); c.bezierCurveTo(x + (n() - 0.5), y + 0.6, m[0], m[1] + o, X, Y + o); c.stroke(); } }
  grate(x: number, y: number, w: number, h: number): void { const { c } = this; this.box(x - 0.06, y - 0.06, w + 0.12, h + 0.12, '#17191c', 0.9); c.fillStyle = '#5c636b'; const n = Math.round(w / 0.13); for (let i = 0; i < n; i++) c.fillRect(x + (i / n) * w, y, 0.06, h); c.fillRect(x, y + h / 2 - 0.03, w, 0.06); }
  /** A lamp: a pool of light that stops at walls. */
  light(x: number, y: number, r: number, color: string, k = 1): void {
    const { l, g } = this;
    l.save(); l.globalCompositeOperation = 'lighter';
    for (const [ox, oy] of [[0, 0], [0.25, 0.1], [-0.2, -0.2]]) {
      l.save(); l.beginPath();
      for (let i = 0; i <= 56; i++) { const t = (i / 56) * Math.PI * 2; let d = 0.5; for (; d < r; d += 0.3) { const p = g.of(x + ox + Math.cos(t) * d, y + oy + Math.sin(t) * d); if (['wall', 'void'].includes(g.kind(p.c, p.r))) { d += 0.75; break; } } l.lineTo(x + ox + Math.cos(t) * d, y + oy + Math.sin(t) * d); }
      l.clip();
      const [R, G, B] = rgb(color); const q = l.createRadialGradient(x, y, 0, x, y, r); const at = (a: number): string => `rgba(${R},${G},${B},${(a * k) / 3})`; q.addColorStop(0, at(1)); q.addColorStop(0.2, at(0.72)); q.addColorStop(0.5, at(0.3)); q.addColorStop(0.8, at(0.07)); q.addColorStop(1, at(0)); l.fillStyle = q; l.fillRect(x - r, y - r, r * 2, r * 2); l.restore();
    }
    l.restore();
  }
}
export const rgb = (c: string): [number, number, number] => { const n = parseInt(c.slice(1).length === 3 ? [...c.slice(1)].map((q) => q + q).join('') : c.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

/** Dirt, wear, water and shadows that every place gets, before its own paint goes on. */
export function base(p: Painter): void {
  const { s, rnd } = p;
  const area = p.W * p.H;
  for (let i = 0; i < area / 22; i++) p.spot(rnd() * p.W, rnd() * p.H, 1 + rnd() * 3.4, s.dirt, (0.06 + rnd() * 0.16) * s.wear + 0.02);
  for (let i = 0; i < (area / 26) * s.wear; i++) { const x = rnd() * p.W, y = rnd() * p.H, q = 0.1 + rnd() ** 2 * 0.55; for (let k = 0; k < 4; k++) p.blob(x + (rnd() - 0.5) * q * 1.6, y + (rnd() - 0.5) * q, q * (0.4 + rnd() * 0.6), `rgba(${rgb(s.dirt).join(',')},${0.05 + rnd() * 0.12})`); }
  for (let i = 0; i < (area / 70) * s.wear; i++) { const x = rnd() * p.W, y = rnd() * p.H, t = rnd() * 6; p.line([[x, y], [x + Math.cos(t) * (0.5 + rnd() * 1.6), y + Math.sin(t) * (0.5 + rnd() * 1.6)]], s.dirt, 0.03 + rnd() * 0.05, 0.3); }
  for (let i = 0; i < (area / 60) * s.wet; i++) { const x = rnd() * p.W, y = rnd() * p.H; const n = 1 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) p.puddle(x + (rnd() - 0.5) * 2.4, y + (rnd() - 0.5) * 1.2, 0.25 + rnd() ** 2 * 1.1); }
}
/** Shade in the corners and under things. Painted last, over everything. */
export function shade(p: Painter, solid: (c: number, r: number) => number): void {
  const { g, s, c } = p;
  const wall = (a: number, b: number): boolean => ['wall', 'void'].includes(g.kind(a, b));
  // the walls throw one soft shadow together, so it bends round corners by itself
  if (s.wall !== 'fence') for (const [blur, a] of [[1.5, 0.55], [0.45, 0.6]]) { c.save(); c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = blur * p.k; c.fillStyle = '#000'; c.beginPath(); for (let r = 0; r < g.h; r++) for (let q = 0; q < g.w; q++) if (wall(q, r)) c.rect(q * TILE - 1, r * TILE - 1, TILE + 0.02, TILE + 0.02); c.fill(); c.restore(); }
  for (let r = 0; r < g.h; r++) for (let q = 0; q < g.w; q++) { const k = solid(q, r); if (k) { p.spot(q * TILE, r * TILE + 0.1, 1.25, '#000000', 0.34 * k); p.spot(q * TILE, r * TILE + 0.1, 0.75, '#000000', 0.3 * k); } }
}

/* ---------------------------------------------------------------- materials ---- */
const LIGHT = `vec2 lq = (vW.xz - uLitBox.xy) / uLitBox.zw; vec3 lit = texture2D(uLit, vec2(lq.x, 1.0 - lq.y)).rgb * uLitOn;`;
const MOVE = '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;';
const laid = new Map<string, THREE.MeshStandardMaterial>();
/** The ground of a town: one surface for every tile of a kind, with no seams between them. Kept for as long as the game runs. */
export function paveMat(ground: Ground): THREE.MeshStandardMaterial {
  const old = laid.get(ground);
  if (old) return old;
  const [size, rough, deep, draw] = GROUND[ground];
  const [det, nor] = pair(`g-${ground}`, 512, 512, '#808080', draw, deep, false);
  const m = new THREE.MeshStandardMaterial({ map: det, normalMap: nor, normalScale: new THREE.Vector2(0.7, 0.7), roughness: rough, metalness: 0, vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uSize = { value: 1 / size };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform float uSize;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMapUv = position.xz * uSize; vNormalMapUv = vMapUv * vec2(1.0, -1.0);').replace('#include <project_vertex>', MOVE);
    // slow, wide changes of tone, so a whole lawn is never one flat color
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <map_fragment>', 'vec2 w = vW.xz; float slow = sin(w.x * 0.31 + sin(w.y * 0.23) * 1.7) * sin(w.y * 0.27 + sin(w.x * 0.19) * 2.1) * 0.5 + sin(w.x * 0.83 + w.y * 0.61) * sin(w.y * 0.97 - w.x * 0.37) * 0.25; diffuseColor.rgb *= mix(vec3(1.0), texture2D(map, vMapUv).rgb * 2.0, 0.85) * (1.0 + slow * 0.2);');
  };
  m.customProgramCacheKey = () => 'pave';
  laid.set(ground, m);
  return m;
}
/** The floor. */
export function floorMat(p: Painter): THREE.MeshStandardMaterial {
  const [size, rough, deep, draw] = GROUND[p.s.ground];
  const [det, nor] = pair(`g-${p.s.ground}`, 512, 512, '#808080', draw, deep, false);
  const own = (c: Ctx): THREE.Texture => texture(c.canvas, true, false);
  const macro = own(p.c);
  const wet = texture(p.w.canvas, false, false);
  const m = new THREE.MeshStandardMaterial({ map: det, normalMap: nor, normalScale: new THREE.Vector2(0.75, 0.75), roughness: 1, metalness: 0 });
  m.userData.own = [macro, wet];
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uMacro: { value: macro }, uWet: { value: wet }, uBox: { value: [-1, -1, p.W, p.H] }, uSize: { value: 1 / size }, uRough: { value: rough }, uSheen: { value: new THREE.Color(p.s.hemi[0]).multiplyScalar(0.24) } }, E.lite);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform float uSize;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMapUv = position.xz * uSize; vNormalMapUv = vMapUv * vec2(1.0, -1.0);').replace('#include <project_vertex>', MOVE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform sampler2D uMacro, uWet, uLit;\nuniform vec4 uBox, uLitBox;\nuniform float uRough, uLitOn;\nuniform vec3 uSheen;')
      .replace('#include <map_fragment>', 'vec2 mq = (vW.xz - uBox.xy) / uBox.zw; mq.y = 1.0 - mq.y; float wet = smoothstep(0.25, 0.8, texture2D(uWet, mq).r); diffuseColor.rgb *= texture2D(uMacro, mq).rgb * mix(vec3(1.0), texture2D(map, vMapUv).rgb * 2.0, 0.9) * mix(1.0, 0.4, wet);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(uRough, 0.07, wet);')
      .replace('#include <normal_fragment_maps>', 'vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0; mapN.xy *= normalScale * (1.0 - wet * 0.92); normal = normalize(tbn * mapN);')
      .replace('#include <emissivemap_fragment>', `${LIGHT} totalEmissiveRadiance += (diffuseColor.rgb + vec3(0.07) * wet) * lit + wet * uSheen * pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 1.4);`);
  };
  m.customProgramCacheKey = () => 'floor';
  return m;
}
/** Walls, and the floor beyond the fence. */
export function wallMat(s: Skin): THREE.MeshStandardMaterial {
  const [rough, deep, draw] = WALLS[s.wall === 'fence' ? 'concrete' : s.wall];
  const [map, nor] = pair(`w-${s.wall}`, 1024, 512, '#ffffff', draw, deep, true);
  const m = new THREE.MeshStandardMaterial({ map, normalMap: nor, normalScale: new THREE.Vector2(0.8, 0.8), roughness: rough, metalness: 0, vertexColors: true });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, E.lite);
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMapUv = vec2(abs(normal.x) > 0.5 ? position.z : position.x, position.y * 2.0) / 8.0; vNormalMapUv = vMapUv;').replace('#include <project_vertex>', MOVE);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform sampler2D uLit;\nuniform vec4 uLitBox;\nuniform float uLitOn;')
      .replace('#include <emissivemap_fragment>', `${LIGHT} float up = clamp(vW.y / 3.2, 0.0, 1.0); diffuseColor.rgb *= mix(0.55, 1.0, smoothstep(0.0, 0.16, up)) * mix(1.0, 0.72, up); totalEmissiveRadiance += diffuseColor.rgb * lit * mix(1.1, 0.55, up);`);
  };
  m.customProgramCacheKey = () => 'wall';
  return m;
}
let link: THREE.Texture | null = null;
/** Chain link: you see through it. */
export function linkMat(): THREE.MeshStandardMaterial {
  if (!link) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!;
    for (const [w, col] of [[7, '#23272c'], [4, '#aab3bd']] as const) { x.strokeStyle = col; x.lineWidth = w; for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 128, 128); x.moveTo(i * 64 + 128, 0); x.lineTo(i * 64, 128); x.stroke(); } }
    link = texture(c, true, true);
  }
  return new THREE.MeshStandardMaterial({ map: link, transparent: true, alphaTest: 0.25, side: 2, roughness: 0.5, metalness: 0.4 });
}
/** Turns the painted light on for the place you are in, or off for a fight. */
export function lightOn(t: THREE.Texture | null, box: number[], k: number): void { E.lite.uLit.value = t; E.lite.uLitBox.value = box; E.lite.uLitOn.value = t ? k : 0; }
/** An ordinary material that also sees the painted light. For signs, posters and other small pictures. */
export function litMat(o: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, E.lite);
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', MOVE);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform sampler2D uLit;\nuniform vec4 uLitBox;\nuniform float uLitOn;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${LIGHT} totalEmissiveRadiance += diffuseColor.rgb * lit * 0.7;`);
  };
  m.customProgramCacheKey = () => 'lit';
  return m;
}
const prints = new Map<string, THREE.Texture>();
/** Something printed: a poster, a notice, a number on a wall. `clear` leaves out the paper. */
export function print(text: string, x: number, y: number, z: number, w: number, h: number, o: { bg?: string; ink?: string; sub?: string; clear?: boolean; font?: string; turn?: number; flat?: boolean; band?: string; ry?: number } = {}): THREE.Mesh {
  const id = JSON.stringify([text, w, h, o.bg, o.ink, o.sub, o.clear, o.font, o.band]);
  let t = prints.get(id);
  if (!t) {
    const k = Math.min(160, 512 / Math.max(w, h));
    const W = Math.max(32, Math.round(w * k)), H = Math.max(32, Math.round(h * k));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const p = c.getContext('2d')!; const r = rand(text.length * 131 + W);
    if (!o.clear) { p.fillStyle = o.bg ?? '#e6dfcc'; p.fillRect(0, 0, W, H); if (o.band) { p.fillStyle = o.band; p.fillRect(0, 0, W, H * 0.2); p.fillRect(0, H * 0.93, W, H * 0.07); } for (let i = 0; i < 26; i++) { p.fillStyle = `rgba(60,44,28,${r() * 0.1})`; p.fillRect(r() * W, r() * H, r() * W * 0.4, r() * H * 0.2); } }
    const rows = text.split('\n'); const room = o.sub ? 0.62 : 0.86; let s = (H * room) / rows.length * 0.86;
    const font = (q: number): string => `800 ${q}px ${o.font ?? '"Barlow Condensed","Arial Narrow",Impact,sans-serif'}`;
    p.font = font(s); const wide = Math.max(...rows.map((q) => p.measureText(q).width)); if (wide > W * 0.88) s *= (W * 0.88) / wide;
    p.font = font(s); p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillStyle = o.ink ?? '#2a2622';
    const mid = o.band ? 0.56 : o.sub ? 0.4 : 0.52; rows.forEach((q, i) => p.fillText(q, W / 2, H * mid + (i - (rows.length - 1) / 2) * s * 1.05));
    if (o.sub) { let u = H * 0.17; p.font = font(u); const m = p.measureText(o.sub).width; if (m > W * 0.88) { u *= (W * 0.88) / m; p.font = font(u); } p.fillText(o.sub, W / 2, H * 0.84); }
    t = texture(c, true, false); prints.set(id, t);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), litMat({ map: t, transparent: !!o.clear, alphaTest: o.clear ? 0.2 : 0, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(x, y, z); if (o.flat) m.rotation.x = -Math.PI / 2; if (o.ry) m.rotation.y = o.ry; if (o.turn) m.rotation.z = o.turn; m.receiveShadow = true;
  return m;
}
