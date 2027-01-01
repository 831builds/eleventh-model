/** Places to fight in, one per kind of area. Same size and same walls as the storm drain, so the cameras already fit. Built the first time they are needed. */
import * as THREE from 'three';
import type { House } from './Grid';
import { cyl, E, glow, halo, PAINT, place, PropBuilder, rbox, sign, STEEL, type Stuff } from './engine';
import { PROPS } from './props';
import { horizon, house } from './town';
import { mood } from './engine';
import { paveMat, type Ground } from './look';

interface Look { wall: string; post: string; stuff: Stuff; floor: string; shine: Stuff; lamp: string; halo: string; rim: string; sign: [string, string]; props: [string, number, number, Record<string, unknown>?][]; hemi: string; key: string }
const DULL: Stuff = [0.62, 0.05, 0, 1];
const LOOKS: Record<string, Look> = {
  market: { wall: '#4d4a4c', post: '#3b3533', stuff: DULL, floor: '#54463a', shine: [0.55, 0.04, 0, 1], lamp: '#ffc06a', halo: '#7a4a16', rim: '#ffb066', sign: ['LOW ROW', 'NO COOKING. NO SLEEPING. NO OPEN WIRES.'], hemi: '#b8a392', key: '#ffd9b0', props: [['stall', -7.2, -7, { goods: 'fish', text: 'EEL' }], ['stall', -1.6, -7.2, { goods: 'mix' }], ['crate', 4.4, -7.2], ['barrel', 6.8, -6.8], ['lamp', 9.2, -6.6], ['crate', -9.6, 3], ['net', 9.4, 2]] },
  hall: { wall: '#8f9aa6', post: '#6f7a86', stuff: [0.3, 0.05, 0, 0.1], floor: '#7f8a96', shine: [0.14, 0.06, 0, 0.12], lamp: '#dff6ff', halo: '#2f6a80', rim: '#bfeaff', sign: ['AISLE 11', 'PLEASE KEEP YOUR HANDS WARM'], hemi: '#8fa6bc', key: '#dcecff', props: [['rack', -8, -7.2], ['rack', -6, -7.2], ['rack', -4, -7.2], ['rack', 4, -7.2], ['rack', 6, -7.2], ['rack', 8, -7.2], ['rack', -9.6, 1], ['rack', 9.6, 1], ['plant', 1.8, -7.4]] },
  factory: { wall: '#dfe8ea', post: '#f0a8b8', stuff: [0.35, 0.05, 0, 0.1], floor: '#b9c0c0', shine: [0.2, 0.05, 0, 0.12], lamp: '#fff4f0', halo: '#6a4a50', rim: '#ffd8e0', sign: ['THE FRIEND WORKS', 'NOBODY LEAVES ALONE'], props: [['boxed', -8.6, -7.2], ['boxed', -5.6, -7.4], ['vat', 8.8, -6.4], ['vat', 6.4, -7.2, { color: '#bfe0e8' }], ['sorter', -9.2, -1.4, { text: '7' }], ['boxed', 9.4, 0.4], ['bodies', 3, -8]], hemi: '#e4f0f4', key: '#fff0ea' },
  ship: { wall: '#6b4a3e', post: '#4a332b', stuff: [0.6, 0.6, 0, 1], floor: '#5a4038', shine: [0.5, 0.4, 0, 1], lamp: '#8fd0ff', halo: '#23506e', rim: '#8fd0ff', sign: ['HOLD 3', 'KEEP CLOSED. KEEP COLD.'], hemi: '#93a9c0', key: '#cfe6ff', props: [['pipes', -7, -7.4], ['ice', -4, -7], ['barrel', 3, -7.2], ['ice', 5.4, -7.2], ['pump', 8, -7], ['ice', -9.6, 2.6], ['crate', 9.6, 3]] },
  dock: { wall: '#7a3a2c', post: '#2f5a72', stuff: [0.55, 0.35, 0, 1], floor: '#3b4450', shine: [0.35, 0.05, 0, 0.8], lamp: '#ffb469', halo: '#7a4a16', rim: '#8fb8ff', sign: ['BERTH 40', 'ALL CONTAINERS MAY BE OPENED. BY US.'], hemi: '#8fa3c4', key: '#dbe7ff', props: [['bollard', -7, -7.2], ['crate', -4.6, -7.2], ['barrel', 2.6, -7.2], ['lamp', 6, -7], ['crate', 8.6, -6.8], ['bollard', 9.4, 3], ['barrel', -9.4, 2.4]] },
};
const sets = new Map<string, THREE.Group>();
function build(name: string): THREE.Group {
  const k = LOOKS[name];
  const g = new THREE.Group();
  const b = new PropBuilder();
  b.add(rbox(26, 0.3, 26, 0.02), k.floor, k.shine, { y: -0.17, z: 2 });
  for (let i = -6; i <= 6; i++) b.add(rbox(0.03, 0.012, 24, 0.003), '#1b1d22', DULL, { x: i * 2, y: -0.012, z: 2 });
  for (let i = -3; i <= 3; i++) {
    const wall = name === 'dock' && i % 2 ? '#2f5a72' : k.wall;
    b.add(rbox(3.9, 7, 1, 0.08), wall, k.stuff, { x: i * 4, y: 3.5, z: -9.5 }).add(rbox(0.6, 7.4, 1.4, 0.08), k.post, k.stuff, { x: i * 4 + 2, y: 3.7, z: -9.3 }).add(rbox(3.9, 7, 1, 0.08), wall, k.stuff, { x: i * 4, y: 3.5, z: 13 });
    for (const s of [-1, 1]) b.add(rbox(1, 7, 3.9, 0.08), wall, k.stuff, { x: s * 11.6, y: 3.5, z: i * 4 + 2 }).add(rbox(1.4, 7.4, 0.6, 0.08), k.post, k.stuff, { x: s * 11.4, y: 3.7, z: i * 4 });
    if (name === 'dock') for (let j = -4; j <= 4; j++) b.add(rbox(0.1, 6.4, 0.1, 0.02), wall, k.stuff, { x: i * 4 + j * 0.42, y: 3.4, z: -8.95 });
  }
  for (const y of name === 'hall' ? [] : [4.6, 5.1]) b.add(cyl(0.13, 0.13, 23, 12), k.post, STEEL, { y, z: -8.75, rz: Math.PI / 2 });
  for (const x of [-7, 0.4, 7.6]) { b.add(rbox(1.5, 0.12, 0.14, 0.04), k.lamp, glow(4.5), { x, y: 5.6, z: -8.85 }); g.add(halo(5, k.halo, x, 5.4, -8.5)); }
  for (const s of [-1, 1]) for (const z of [-5, 3]) b.add(rbox(0.14, 0.12, 1.4, 0.04), k.lamp, glow(4.5), { x: s * 10.95, y: 4.8, z });
  const area = { group: g, label: (): void => {} } as any;
  k.props.forEach(([p, x, z, o], i) => PROPS[p](b, area, x, z, { ...(o ?? {}), c: i * 3 + 1, r: i, first: true } as any));
  b.add(cyl(0.02, 0.02, 0.1, 6), k.post, PAINT, { x: 0, y: -1, z: 0 });
  const m = b.build(k.rim, 0.12);
  m.receiveShadow = true;
  g.add(m, sign({ text: k.sign[0], sub: k.sign[1], color: '#d6a531', w: 3.4, h: 1, box: true }, 1.2, 3.9, -8.6, 0.6));
  E.app.stage.scene.add(g);
  return g;
}
/** Fights in the open: a piece of road, what grows next to it, and the sky of that place. */
export const DAY = { hemi: ['#dbe8f4', 1.25], key: ['#fff1d8', 2.7], fog: ['#c3d4df', 0.007], lamp: 0 } as { hemi: [string, number]; key: [string, number]; fog: [string, number]; lamp: number };
const OPEN: Record<string, { ground: string; road: string[]; props: [string, number, number, Record<string, unknown>?][]; town?: boolean }> = {
  orchard: { ground: '#5f7d38', road: ['#a58a62', '#a08660', '#aa8f66'], props: [...[-14, -10.4, -7, 7, 10.4, 14].flatMap((x) => [-8.6, -4.4, 0, 4.4].filter((z) => Math.abs(x) > 8 || z < -4).map((z) => ['fruit', x, z] as [string, number, number])), ['bin', -6.4, -6], ['ladder', 5.4, -6.4], ['windfall', -7, -1], ['windfall', 7.4, 0], ['tuft', -5.4, -4], ['tuft', 5.6, -3], ['tuft', -8.6, 2.4], ['bin', 8.6, 1.4, { few: true }]] },
  mainst: { town: true, ground: '#5f7d38', road: ['#55524f', '#524f4c', '#585552'], props: [['post', -5.6, -6], ['post', 5.6, -6], ['tub', -7.6, -6.2], ['tub', 7.8, -6.2], ['tree', -10.4, -4.8], ['tree', 10.4, -4.8], ['seat', 0, -6.6], ['blooms', -3.2, -7], ['hedge', -11, 2], ['hedge', 11, 2], ['letterbox', 9, 0.6]] },
};
function outside(name: string): THREE.Group {
  const k = OPEN[name];
  const g = new THREE.Group();
  const b = new PropBuilder();
  const soils = new Map<Ground, PropBuilder>();
  const flat = (w: number, d: number, x: number, z: number, c: string, y: number, s: Ground): void => { if (!soils.has(s)) soils.set(s, new PropBuilder()); soils.get(s)!.add(new THREE.PlaneGeometry(w, d), c, [0.9, 0, 0, 0.6], { x, y, z, rx: -Math.PI / 2 }); };
  flat(80, 60, 0, 0, k.ground, -0.05, 'grass');
  for (let i = -20; i < 20; i++) for (let j = -3; j < 5; j++) { const c = k.road[Math.abs(i * 7 + j * 13) % 3]; if (k.town) flat(2, 2, i * 2 + 1, j * 2, c, 0, 'asphalt'); else if (i >= -3 && i < 3) for (const q of [j, j - 8, j + 8]) flat(2, 2, i * 2 + 1, q * 2, c, 0, 'gravel'); }
  if (k.town) { for (let i = -20; i < 20; i++) flat(1.96, 2.6, i * 2 + 1, -7.4, ['#a89d8e', '#a4998a', '#aca193'][Math.abs(i) % 3], 0.01, 'tiles'); b.add(rbox(80, 0.16, 0.2, 0.03), '#e2dacc', DULL, { y: 0.02, z: -6.1 }); }
  const raise = (u: PropBuilder, x: number, y: number, z: number, _w: number, _h: number, _d: number, kids: THREE.Object3D[] = []): void => { const m = u.build('#ffe0b0', 0.12); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); if (kids.length) m.add(...kids); g.add(m); };
  const area = { group: g, label: (): void => {}, raise, props: b, def: { rows: Array.from({ length: 40 }, (_, r) => Array.from({ length: 80 }, (_, c) => `${r}.${c}`)) } } as any;
  k.props.forEach(([p, x, z, o], i) => PROPS[p](b, area, x, z, { ...(o ?? {}), c: i * 3 + 1, r: i, first: true } as any));
  // two shops and a home across the street
  if (k.town) for (const h of [{ c: -10, r: -8, w: 5, h: 4, kind: 'shop', wall: '#d8dcc0', text: 'SHOES', floors: 2 }, { c: -4, r: -8, w: 6, h: 4, kind: 'shop', wall: '#d0dfe8', text: 'HATS', floors: 2 }, { c: 3, r: -8, w: 4, h: 4, kind: 'shop', wall: '#ecc8c0', text: 'FLOWERS' }, { c: 8, r: -9, w: 5, h: 4, wall: '#f0d9b8', roof: '#5f6f78' }, { c: -16, r: -9, w: 5, h: 4, wall: '#cfe0dc', roof: '#7d5a4c' }] as House[]) house(area, h);
  const m = b.build('#ffe0b0', 0.1);
  for (const [s, q] of soils) { const f = q.build('#000000', 0); (f.material as THREE.Material).dispose(); f.material = paveMat(s); f.receiveShadow = true; g.add(f); }
  m.receiveShadow = true;
  const sky = horizon(20, 20, !k.town);
  sky.position.set(-19, 0, -18);
  g.add(m, sky);
  E.app.stage.scene.add(g);
  return g;
}
/** Behind the sky: a steel walkway in the rain, with the back of the sunset for a wall. Halfway through the boss the lamps change color. */
let lampMat: THREE.MeshBasicMaterial | null = null;
function backsky(): THREE.Group {
  const g = new THREE.Group();
  const b = new PropBuilder();
  const S: Stuff = [0.45, 0.6, 0, 0.8];
  b.add(rbox(30, 0.3, 15, 0.02), '#4a525a', S, { y: -0.17, z: 0.5 });
  for (let i = -36; i <= 36; i++) b.add(new THREE.BoxGeometry(0.06, 0.02, 15), '#333a41', S, { x: i * 0.41, y: 0, z: 0.5 });
  for (const z of [-5.6, -4.1]) b.add(rbox(40, 0.16, 0.16, 0.02), '#aab4bb', STEEL, { y: 0.08, z }); for (let i = -14; i <= 14; i++) b.add(rbox(0.3, 0.06, 2.4, 0.01), '#2a2f35', STEEL, { x: i * 1.3, y: 0.02, z: -4.85 });
  for (let i = -7; i <= 7; i++) b.add(cyl(0.04, 0.04, 1, 8), '#e0b45a', STEEL, { x: i * 2, y: 0.5, z: 7.8 }); b.add(cyl(0.035, 0.035, 30, 8), '#e0b45a', STEEL, { y: 1, z: 7.8, rz: Math.PI / 2 });
  // the wall: ribs, cables, and lamps in rows, some of them dead
  b.add(new THREE.BoxGeometry(60, 30, 0.3), '#2e2c2c', DULL, { y: 14, z: -9.2 });
  for (let i = -12; i <= 12; i++) b.add(new THREE.BoxGeometry(0.3, 30, 0.7), '#3b4148', STEEL, { x: i * 2.4, y: 14, z: -8.9 });
  for (let j = 0; j < 9; j++) b.add(new THREE.BoxGeometry(60, 0.16, 0.5), '#2c3238', STEEL, { y: 0.6 + j * 2.1, z: -8.95 });
  for (let i = 0; i < 9; i++) b.add(cyl(0.05, 0.05, 30, 6), i % 2 ? '#7a2a24' : '#1b1c1f', DULL, { x: -11 + i * 2.7 + (i % 3) * 0.3, y: 14, z: -8.55 });
  lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb45a').multiplyScalar(1.5) });
  const lamps = new PropBuilder();
  for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) { const x = -27.6 + i * 2.4 + 1.2; const y = 1.65 + j * 2.1; b.add(cyl(0.34, 0.4, 0.3, 14, 0.002), '#23282e', DULL, { x, y, z: -8.85, rx: Math.PI / 2 }); if ((i * 5 + j * 3) % 11) lamps.add(cyl(0.3, 0.3, 0.02, 16, 0.002), '#ffffff', PAINT, { x, y, z: -8.68, rx: Math.PI / 2 }); }
  const on = lamps.build('#000000', 0);
  (on.material as THREE.Material).dispose();
  on.material = lampMat;
  g.add(on);
  for (const x of [-9, -3, 3, 9]) g.add(halo(7, '#7a4014', x, 3.4, -8.2));
  const q = b.build('#ffb070', 0.14);
  q.receiveShadow = true;
  g.add(q, sign({ text: 'EVENING', sub: 'SECTION 40 TO 52. DO NOT TOUCH.', color: '#ffd8a0', w: 4, h: 1, box: true }, -6.4, 5.6, -8.3, 0.7));
  E.app.stage.scene.add(g);
  return g;
}
(E as any).dusk = (): void => { lampMat?.color.set('#a878ff').multiplyScalar(1.5); const s = E.app.stage; s.key.color.set('#c9a0ff'); s.lamp.color.set('#a878ff'); };
/** What you see from the top of the tower at night: rain, and the whole Bay a very long way down. Shared by the studio and its arena. */
export function nightCity(g: THREE.Group, x: number, y: number, z: number, wide = 120): void {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const p = c.getContext('2d')!;
  const l = p.createLinearGradient(0, 0, 0, 512);
  for (const [k, q] of [[0, '#05080f'], [0.42, '#0d1626'], [0.5, '#22304a'], [0.53, '#16202f'], [1, '#04060b']] as const) l.addColorStop(k, q);
  p.fillStyle = l; p.fillRect(0, 0, 1024, 512);
  const r = (n: number): number => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
  // streets of lamps that get closer together the further away they are, water where there are none, and a dark patch that is somebody's turn
  for (let i = 0; i < 2600; i++) { const d = r(i) ** 1.7; const py = 268 + d * 240; const px = r(i + 7000) * 1024; const bay = Math.abs(px - 560 - (py - 268) * 0.5) < 40 + (py - 268) * 0.35; const off = px > 200 && px < 330 && py < 360; if (bay || (off && r(i + 3) > 0.06)) continue; p.fillStyle = ['rgba(255,196,110,', 'rgba(255,226,180,', 'rgba(150,200,255,'][Math.floor(r(i + 90) * 3)] + (0.25 + r(i + 40) * 0.6) + ')'; const s = 0.8 + d * 2.4; p.fillRect(px, py, s, s); }
  p.strokeStyle = 'rgba(255,190,110,.5)'; p.lineWidth = 1.4; p.beginPath(); p.moveTo(430, 300); p.lineTo(660, 326); p.stroke();
  const q = new THREE.Mesh(new THREE.PlaneGeometry(wide, wide / 2), new THREE.MeshBasicMaterial({ map: E.kit.texture(c), fog: false }));
  q.position.set(x, y, z);
  q.userData.own = true;
  g.add(q);
}
/** The studio at the top of the tower: dark, round, glass all along the back, and one light. When PERSONA changes, the screens do too. */
let airMat: THREE.MeshBasicMaterial | null = null;
export function studioSet(stool = false): THREE.Group {
  const g = new THREE.Group();
  const b = new PropBuilder();
  const DARK: Stuff = [0.5, 0.05, 0, 0.3];
  b.add(cyl(13, 13, 0.3, 48, 0.02), '#4a4248', [0.4, 0.05, 0, 0.3], { y: -0.17, z: 1 }).add(cyl(4.6, 4.6, 0.06, 48, 0.02), '#6a3438', [0.9, 0, 0, 0.3], { y: 0, z: -1.4 }).add(cyl(4.3, 4.3, 0.07, 48, 0.02), '#57292e', [0.9, 0, 0, 0.3], { y: 0, z: -1.4 });
  // the window goes all the way round the back
  for (let i = 0; i <= 12; i++) { const t = Math.PI * (1.06 + (i / 12) * 0.88); b.add(rbox(0.2, 7, 0.34, 0.04), '#2c3238', STEEL, { x: Math.cos(t) * 12.4, y: 3.5, z: 1 + Math.sin(t) * 11.4, ry: -t + Math.PI / 2 }); }
  for (let i = 0; i < 12; i++) { const t = Math.PI * (1.06 + ((i + 0.5) / 12) * 0.88); for (const y of [0.35, 2.4, 6.6]) b.add(rbox(2.95, y < 1 ? 0.7 : 0.16, 0.2, 0.03), y < 1 ? '#3a3438' : '#2c3238', DARK, { x: Math.cos(t) * 12.3, y, z: 1 + Math.sin(t) * 11.3, ry: -t + Math.PI / 2 }); }
  // desks, racks, cables and a row of screens with nobody on them
  const pics = new PropBuilder();
  for (const s of [-1, 1]) { b.add(rbox(3.4, 0.95, 1.1, 0.06), '#3a3f46', DARK, { x: s * 7.4, y: 0.47, z: -5.4, ry: -s * 0.55 }).add(rbox(3.1, 0.06, 0.8, 0.02), '#1c2026', DARK, { x: s * 7.35, y: 0.98, z: -5.3, ry: -s * 0.55, rx: 0.12 }); for (let i = 0; i < 26; i++) b.add(rbox(0.06, 0.05, 0.1, 0.01), ['#ffc75a', '#e8e2d0', '#ff5a4a', '#7dffb0'][i % 4], glow(i % 4 === 1 ? 0.1 : 0.7), { x: s * (6.1 + (i % 13) * 0.2), y: 1.05, z: -4.5 - (i % 13) * 0.12 + Math.floor(i / 13) * 0.3 - 0.1 }); for (let j = 0; j < 3; j++) { b.add(rbox(0.9, 2.3, 0.8, 0.04), '#23282e', STEEL, { x: s * 10.4, y: 1.15, z: -2.2 + j * 1.2, ry: -s * Math.PI / 2 }); for (let i = 0; i < 7; i++) b.add(rbox(0.03, 0.04, 0.5, 0.01), i % 3 ? '#7dffb0' : '#ffc75a', glow(0.9), { x: s * 9.98, y: 0.4 + i * 0.26, z: -2.2 + j * 1.2 }); } }
  for (let i = 0; i < 6; i++) { const t = Math.PI * (1.22 + (i / 5) * 0.56); const x = Math.cos(t) * 11.2; const z = 1 + Math.sin(t) * 10.2; b.add(rbox(1.9, 1.15, 0.14, 0.04), '#15181c', DARK, { x, y: 4.5, z, ry: -t + Math.PI * 1.5, rx: 0.16 }); pics.add(rbox(1.7, 0.95, 0.02, 0.01), '#ffffff', PAINT, { x: x * 0.992, y: 4.49, z: 1 + Math.sin(t) * 10.1, ry: -t + Math.PI * 1.5, rx: 0.16 }); }
  airMat = new THREE.MeshBasicMaterial({ color: '#2f4a5a' });
  const on = pics.build('#000000', 0);
  (on.material as THREE.Material).dispose();
  on.material = airMat;
  // the stool, and a microphone that comes down from the ceiling
  if (stool) b.add(cyl(0.3, 0.3, 0.08, 24), '#7a5038', DARK, { x: 2.5, y: 0.78, z: -5 }); if (stool) for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + 0.6; b.add(cyl(0.025, 0.03, 0.82, 8), '#8f989c', STEEL, { x: 2.5 + Math.cos(t) * 0.2, y: 0.38, z: -5 + Math.sin(t) * 0.2, rx: Math.sin(t) * 0.2, rz: -Math.cos(t) * 0.2 }); }
  b.add(cyl(0.02, 0.02, 3.6, 6), '#23282e', STEEL, { x: -2.6, y: 5.4, z: -5.4 }).add(cyl(0.1, 0.13, 0.36, 14), '#aab4b8', STEEL, { x: -2.6, y: 3.5, z: -5.4 });
  for (let i = 0; i < 260; i++) b.add(new THREE.BoxGeometry(0.014, 0.5, 0.014), '#8fb0d0', glow(0.5), { x: -15 + ((i * 37) % 300) / 10, y: ((i * 61) % 80) / 10, z: -12.2 - (i % 5) * 0.5, rz: 0.1 });
  const m = b.build('#9fc4e8', 0.18);
  m.receiveShadow = true;
  g.add(m, on, sign({ text: 'ON AIR', color: '#ff5a4a', w: 2, h: 0.6, box: true }, 0, 6.1, -9.7, 1.6), halo(9, '#6a4a2a', 0, 4.6, -3.4), halo(4, '#7a1f1a', 0, 6.1, -9.5));
  nightCity(g, 0, 3, -48);
  return g;
}
(E as any).static = (phase: number): void => { airMat?.color.set(phase === 2 ? '#e8b46a' : '#d84a5a').multiplyScalar(phase === 2 ? 0.9 : 1.2); const s = E.app.stage; s.lamp.color.set(phase === 2 ? '#ffc88a' : '#ff7a8a'); s.key.color.set(phase === 2 ? '#ffe2c0' : '#ffc4cc'); };
export const arena = (name: string): boolean => name in LOOKS || name in OPEN || name === 'backsky' || name === 'studio';
export function hideArenas(): void { for (const g of sets.values()) g.visible = false; }
export function showArena(name: string): void {
  if (name === 'studio') {
    if (!sets.has(name)) { const g = studioSet(true); E.app.stage.scene.add(g); sets.set(name, g); }
    place('street');
    const s = E.app.stage;
    s.rainSet.visible = false;
    s.hemi.intensity = 0.62; s.hemi.color.set('#8fa4c8'); s.key.color.set('#e8f0ff'); s.key.intensity = 2; s.lamp.color.set('#ffe0b0'); s.lamp.intensity = 52; s.lamp.position.set(0, 6, -2);
    airMat!.color.set('#2f4a5a');
    hideArenas();
    sets.get(name)!.visible = true;
    return;
  }
  if (name === 'backsky') {
    if (!sets.has(name)) sets.set(name, backsky());
    place('street');
    const s = E.app.stage;
    s.hemi.intensity = 0.85; s.hemi.color.set('#7f96c4'); s.key.color.set('#ffbe80'); s.key.intensity = 2.3; s.lamp.color.set('#ffb45a'); s.lamp.intensity = 46; s.lamp.position.set(0, 5, -6);
    lampMat!.color.set('#ffb45a').multiplyScalar(1.5);
    hideArenas();
    sets.get(name)!.visible = true;
    return;
  }
  if (name in OPEN) {
    if (!sets.has(name)) sets.set(name, outside(name));
    place('town');
    if (!OPEN[name].town) mood(DAY);
    hideArenas();
    sets.get(name)!.visible = true;
    return;
  }
  if (!sets.has(name)) sets.set(name, build(name));
  place('drain');
  const s = E.app.stage;
  s.drainSet.visible = s.floor.visible = false;
  hideArenas();
  sets.get(name)!.visible = true;
  s.hemi.color.set(LOOKS[name].hemi);
  s.key.color.set(LOOKS[name].key);
  if (name === 'factory') { s.hemi.intensity = 0.95; s.key.intensity = 1.6; s.lamp.intensity = 14; }
  if (name === 'hall') { s.hemi.intensity = 0.8; s.key.intensity = 1.3; s.lamp.intensity = 16; }
}
