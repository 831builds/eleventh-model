/** The glass lift, and the inside of the van. Places that are mostly what goes past them. */
import * as THREE from 'three';
import { ball, cyl, E, glow, halo, PAINT, PropBuilder, rbox, ring, RUBBER, STEEL, type Stuff } from './engine';
import { nightCity } from './arenas';
import { TILE, type House } from './Grid';
import { paveMat, type Ground } from './look';
import { horizon, house } from './town';
import { PROPS } from './props';

const NONE: Stuff = [1, 0, 0, 0];
const SOFT: Stuff = [0.9, 0, 0, 0.3];
const basic = (color: string, opacity = 1): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
/** A stand-in for an area, so town props can be built anywhere. */
const plot = (g: THREE.Group, b: PropBuilder, rows: string[]): any => ({ group: g, label: () => {}, props: b, def: { rows }, raise: (u: PropBuilder, x: number, y: number, z: number, _w: number, _h: number, _d: number, kids: THREE.Object3D[] = []) => { const m = u.build('#ffe0b0', 0.12); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); if (kids.length) m.add(...kids); g.add(m); } });

/** How high the evening goes. Above it there is only weather. */
export const SKY_TOP = 44;
export interface Lift { group: THREE.Group; /** Metres above the street. */ up: number; tick: (t: number) => void }
/** The whole town on a string, and a glass box that goes up past it. The box stays where it is; everything else goes down. `x`, `z`: the middle of the box. */
export function lift(rows: string[], houses: readonly House[], x: number, z: number): Lift {
  const g = new THREE.Group();
  const world = new THREE.Group();
  g.add(world);
  // the town, all of it at once: you are about to see it from above
  const PAVED: Record<string, [Ground, string]> = { ',': ['grass', '#5f7d38'], '.': ['tiles', '#a89d8e'], ':': ['asphalt', '#55524f'], '-': ['gravel', '#b39c72'], _: ['pavers', '#b5805c'] };
  const soils = new Map<Ground, PropBuilder>();
  const b = new PropBuilder();
  const a = plot(world, b, rows);
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    const [s, color] = PAVED[ch] ?? (/[PsuTF]/.test(ch) && r > 6 && r < 24 ? (r > 9 && c > 24 && c < 39 && r < 16 ? PAVED._ : PAVED['.']) : PAVED[',']);
    if (!soils.has(s)) soils.set(s, new PropBuilder());
    if (ch === '~') b.add(new THREE.PlaneGeometry(TILE, TILE), '#3f8aa0', [0.05, 0.3, 0.1, 0], { x: c * TILE, y: 0, z: r * TILE, rx: -Math.PI / 2 }); else soils.get(s)!.add(new THREE.PlaneGeometry(TILE, TILE), color, NONE, { x: c * TILE, z: r * TILE, rx: -Math.PI / 2 });
    if (ch === 't' || ch === 'T') PROPS.tree(b, a, c * TILE, r * TILE, { c, r, first: true } as any);
    if (ch === 'o') b.add(ball(0.95, 7), ['#6f8f40', '#7d9a48'][c % 2], SOFT, { x: c * TILE, y: 1.7, z: r * TILE }).add(cyl(0.1, 0.16, 1.2, 6), '#6a4f3a', SOFT, { x: c * TILE, y: 0.6, z: r * TILE });
    if (ch === 'P') PROPS.post(b, a, c * TILE, r * TILE, { c, r, first: true } as any);
    if (ch === 'F' && rows[r - 1][c] !== 'F' && rows[r][c - 1] !== 'F') PROPS.fountain(b, a, c * TILE, r * TILE, { c, r, first: true } as any);
  }));
  for (const h of houses) house(a, h);
  const m = b.build('#ffe0b0', 0.1);
  m.castShadow = m.receiveShadow = true;
  world.add(m);
  for (const [s, q] of soils) { const f = q.build('#000000', 0); (f.material as THREE.Material).dispose(); f.material = paveMat(s); f.receiveShadow = true; f.userData.kept = true; world.add(f); }
  world.add(horizon(rows[0].length, rows.length));
  // the top edge of the sunset: a steel rail, struts behind it, and lamps that point the other way
  const edge = new PropBuilder();
  const W = rows[0].length * TILE;
  edge.add(rbox(W + 60, 0.7, 1.4, 0.05), '#3b4148', STEEL, { x: W / 2, y: SKY_TOP + 0.2, z: -14.4 });
  for (let i = -5; i < 30; i++) edge.add(new THREE.BoxGeometry(0.3, 46, 0.5), '#2c3238', STEEL, { x: i * 6, y: SKY_TOP / 2, z: -15.6 }).add(cyl(0.3, 0.4, 0.4, 10), '#ffc56a', glow(2.6), { x: i * 6 + 3, y: SKY_TOP + 0.9, z: -14.4 });
  world.add(edge.build('#ffb070', 0.2));
  const rest = new THREE.Group();
  nightCity(rest, W / 2, SKY_TOP + 8, -190, 620);
  world.add(rest);
  // the box
  const car = new PropBuilder();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) car.add(rbox(0.12, 3.1, 0.12, 0.02), '#dfe6ea', STEEL, { x: x + sx * 2.9, y: 1.5, z: z + sz * 2.9 });
  for (const y of [0.02, 1.05, 3.05]) for (const s of [-1, 1]) car.add(rbox(5.9, y === 1.05 ? 0.06 : 0.14, 0.1, 0.02), '#dfe6ea', STEEL, { x, y, z: z + s * 2.9 }).add(rbox(0.1, y === 1.05 ? 0.06 : 0.14, 5.9, 0.02), '#dfe6ea', STEEL, { x: x + s * 2.9, y, z });
  car.add(rbox(5.9, 0.1, 5.9, 0.02), '#8f9aa0', STEEL, { x, y: 3.12, z }).add(rbox(0.5, 1.2, 0.3, 0.04), '#eef2f5', PAINT, { x: x + 2.3, y: 0.6, z: z - 2.5 }).add(rbox(0.34, 0.34, 0.04, 0.02), '#7dffb0', glow(1.6), { x: x + 2.3, y: 1.02, z: z - 2.33 });
  for (const s of [-1, 1]) car.add(ring(0.5, 0.05, 20), '#5a6670', STEEL, { x: x + s * 1.2, y: 3.4, z }).add(cyl(0.05, 0.05, 30, 6), '#23282e', STEEL, { x: x + s * 1.2, y: 18, z });
  const box = car.build('#dff0ff', 0.3);
  box.castShadow = false;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3, 5.8), basic('#cfe8ff', 0.05));
  glass.position.set(x, 1.55, z);
  // drops on the glass, once there is rain
  const wet = new PropBuilder();
  for (let i = 0; i < 240; i++) { const q = (i * 37) % 290 / 50 - 2.9; const s = i % 3; wet.add(new THREE.BoxGeometry(0.018, 0.1 + (i % 7) * 0.05, 0.018), '#ffffff', NONE, { x: x + (s === 0 ? q : s === 1 ? 2.93 : -2.93), y: 0.2 + ((i * 61) % 280) / 100, z: z + (s === 0 ? -2.93 : q) }); }
  const drops = wet.build('#000000', 0);
  (drops.material as THREE.Material).dispose();
  drops.material = basic('#cfe4ff', 0.45);
  g.add(box, glass, drops);
  const ox = x - 32 * TILE;
  const oz = z - 30 * TILE;
  const s = E.app.stage;
  const C = (c: string): THREE.Color => new THREE.Color(c);
  const day = { hemi: C('#ffe6cc'), key: C('#ffcf96'), fog: C('#e9b98c') };
  const night = { hemi: C('#7f96c4'), key: C('#a9bbdc'), fog: C('#0a101c') };
  const out: Lift = { group: g, up: 0, tick(t) {
    world.position.set(ox, -out.up, oz);
    const k = Math.max(0, Math.min(1, (out.up - SKY_TOP + 9) / 11));
    s.hemi.color.copy(day.hemi).lerp(night.hemi, k); s.hemi.intensity = 1.5 - k * 0.75;
    s.key.color.copy(day.key).lerp(night.key, k); s.key.intensity = 3.1 - k * 2;
    s.scene.fog.color.copy(day.fog).lerp(night.fog, k); s.scene.fog.density = 0.004;
    s.scene.background.copy(s.scene.fog.color);
    s.lamp.intensity = k * 16;
    s.rainSet.visible = k > 0.55;
    drops.visible = k > 0.55;
    drops.position.y = -((t * 0.25) % 0.3);
  } };
  return out;
}

export interface Cab { group: THREE.Group; /** Metres a second. */ speed: number; /** The engine: 0 is off. */ shake: number; wheel: number; tick: (t: number, dt: number) => void }
/** The front of Ines's van, seen from the hood, and an orchard in the rain. `x`, `z`: between the seats. They look towards the camera. */
export function cab(x: number, z: number): Cab {
  const g = new THREE.Group();
  const inside = new THREE.Group();
  const b = new PropBuilder();
  const DARK = '#2c3036';
  for (const s of [-1, 1]) b.add(rbox(0.72, 0.18, 0.7, 0.07), '#6a4a3a', SOFT, { x: x + s * 0.58, y: 0.52, z: z + 0.02 }).add(rbox(0.72, 0.95, 0.18, 0.08), '#6a4a3a', SOFT, { x: x + s * 0.58, y: 1, z: z - 0.4, rx: -0.12 });
  b.add(rbox(2.6, 0.12, 3, 0.03), DARK, SOFT, { x, y: 0.06, z: z + 0.1 }).add(rbox(2.5, 0.28, 0.5, 0.1), '#3a3f46', RUBBER, { x, y: 0.82, z: z + 1.16 }).add(rbox(2.5, 0.5, 0.16, 0.05), '#33383f', RUBBER, { x, y: 0.5, z: z + 1.3 });
  b.add(rbox(0.5, 0.2, 0.04, 0.02), '#ffb45a', glow(0.5), { x: x - 0.05, y: 0.86, z: z + 0.91 }).add(rbox(0.16, 0.26, 0.1, 0.03), '#20262b', PAINT, { x, y: 1.06, z: z + 1.05 }).add(cyl(0.01, 0.01, 0.4, 5), '#aab4b8', STEEL, { x: x + 0.06, y: 1.34, z: z + 1.05 });
  // pillars, roof, doors: his window is up, hers is down
  for (const s of [-1, 1]) b.add(rbox(0.1, 1.15, 0.12, 0.03), '#d8dde4', PAINT, { x: x + s * 1.25, y: 1.5, z: z + 1.05, rx: -0.42 }).add(rbox(0.1, 1.1, 0.12, 0.03), '#d8dde4', PAINT, { x: x + s * 1.3, y: 1.48, z: z - 0.5 }).add(rbox(0.12, 0.85, 1.9, 0.05), '#d8dde4', PAINT, { x: x + s * 1.3, y: 0.55, z: z + 0.3 }).add(rbox(0.13, 0.16, 1.9, 0.03), '#e14a7d', PAINT, { x: x + s * 1.31, y: 0.66, z: z + 0.3 });
  b.add(rbox(2.7, 0.12, 2.2, 0.05), '#d8dde4', PAINT, { x, y: 2.05, z: z - 0.3 }).add(rbox(2.6, 1.9, 0.1, 0.03), '#1d2126', SOFT, { x, y: 1.05, z: z - 1.5 });
  // what hangs in the back: tools, a roll of cable, four blankets
  for (let i = 0; i < 7; i++) b.add(rbox(0.07, 0.3 + (i % 3) * 0.12, 0.04, 0.01), ['#c8442c', '#6b7480', '#c79a1c'][i % 3], STEEL, { x: x - 0.9 + i * 0.3, y: 1.55, z: z - 1.42 });
  for (const [i, c] of ['#8fb4ac', '#c98a5a', '#a08ab8', '#c9a45a'].entries()) b.add(rbox(0.7, 0.12, 0.4, 0.05), c, SOFT, { x: x + 0.05, y: 0.62 + i * 0.12, z: z - 1.2 });
  const shell = b.build('#9fc0e0', 0.16);
  shell.receiveShadow = true;
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), basic('#9fc4e0', 0.2));
  pane.position.set(x + 1.3, 1.45, z + 0.3);
  pane.rotation.y = Math.PI / 2;
  const rim = new PropBuilder().add(ring(0.24, 0.022, 28), '#1b1e22', RUBBER).add(rbox(0.44, 0.04, 0.02, 0.01), '#1b1e22', RUBBER).add(cyl(0.05, 0.05, 0.04, 14), '#1b1e22', RUBBER, { rx: Math.PI / 2 }).build('#9fc0e0', 0.2);
  rim.position.set(x + 0.58, 1.02, z + 0.78);
  rim.rotation.x = -0.45;
  inside.add(shell, pane, rim);
  // rain on the windshield's edge, and a wiper that means well
  g.add(inside);
  const road = new THREE.Group();
  const r = new PropBuilder();
  const t0 = plot(road, r, Array.from({ length: 60 }, () => 'o'.repeat(40)));
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) for (const q of [5.5, 11, 16.5]) PROPS.fruit(r, t0, x + s * q, z - 46 + i * 6, { c: i * 2 + Math.round(q), r: i, first: true } as any);
  const gr = new PropBuilder().add(new THREE.PlaneGeometry(90, 130), '#5f7d38', NONE, { x, y: 0.03, z: z - 20, rx: -Math.PI / 2 });
  const lawn = gr.build('#000000', 0); (lawn.material as THREE.Material).dispose(); lawn.material = paveMat('grass'); lawn.userData.kept = true;
  const gv = new PropBuilder().add(new THREE.PlaneGeometry(6, 130), '#8a7a5c', NONE, { x, y: 0.05, z: z - 20, rx: -Math.PI / 2 });
  const way = gv.build('#000000', 0); (way.material as THREE.Material).dispose(); way.material = paveMat('gravel'); way.userData.kept = true;
  const trees = r.build('#b0c4d4', 0.1);
  trees.castShadow = true;
  road.add(trees);
  g.add(road, lawn, way, halo(2.2, '#5a3a14', x, 1.6, z + 1));
  const out: Cab = { group: g, speed: 0, shake: 0, wheel: 0, tick(t, dt) {
    road.position.z = (road.position.z - out.speed * dt) % 6;
    inside.position.y = 0.5 + Math.sin(t * 38) * 0.006 * out.shake + Math.sin(t * 2.3) * 0.008 * Math.min(1, out.speed / 4);
    rim.rotation.z += (out.wheel - rim.rotation.z) * Math.min(1, dt * 4);
  } };
  return out;
}
