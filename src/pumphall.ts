/** The pump hall under the park: three blue pools, three iron wheels, one high window, and a hill full of people in pajamas.
 *  Also the nine seconds of film somebody made of it. */
import * as THREE from 'three';
import { ball, BOLTED, CERAMIC, cyl, E, glow, halo, PAINT, PropBuilder, rbox, ring, ripple, RUBBER, sign, STEEL, texture, type Rig, type Stuff } from './engine';
import { TILE } from './Grid';
import { paveMat } from './look';
import type { Mark } from './chapters/panels3';

const CLOTH: Stuff = [0.92, 0, 0, 0.2];
const SKIN: Stuff = [0.7, 0, 0, 0];
const CLEAN: Stuff = [0.35, 0.05, 0, 0.1];
const LEAF: Stuff = [0.95, 0, 0, 0.5];
const dice = (n: number): number => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** Where the three pools are, in tiles: the middle of each. */
export const POOLS = [[6, 4], [13, 4], [20, 4]] as const;
/** Where the three wheels stand, in metres. Close together, so you can shout. */
export const WHEELS = [[23.2, 16], [26, 16], [28.8, 16]] as const;
const SUN = BOLTED;

/** An iron wheel lying flat on its pipe, as wide as a car door. */
export function wheelTop(): THREE.Mesh {
  const b = new PropBuilder().add(ring(0.56, 0.055, 36), '#3f6f9a', PAINT, { rx: Math.PI / 2 }).add(cyl(0.11, 0.13, 0.16, 16), '#2f5478', STEEL, {});
  for (let i = 0; i < 5; i++) { const t = (i / 5) * Math.PI * 2; b.add(rbox(0.5, 0.05, 0.07, 0.02), '#3f6f9a', PAINT, { x: Math.cos(t) * 0.3, z: Math.sin(t) * 0.3, ry: -t }); }
  b.add(ball(0.085, 12), '#ff6a3a', glow(0.5), { x: 0.56, y: 0.05 });
  const m = b.build('#9fd0ff', 0.25);
  m.castShadow = true;
  return m;
}
export function wheelFoot(b: PropBuilder, x: number, z: number): void {
  b.add(cyl(0.2, 0.2, 0.9, 18), '#5f7f9c', PAINT, { x, y: 0.45, z }).add(cyl(0.34, 0.38, 0.14, 20), '#465f78', STEEL, { x, y: 0.07, z }).add(cyl(0.27, 0.27, 0.1, 18), '#465f78', STEEL, { x, y: 0.72, z });
  for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; b.add(cyl(0.028, 0.028, 0.06, 6), '#c9d2da', STEEL, { x: x + Math.cos(t) * 0.3, y: 0.16, z: z + Math.sin(t) * 0.3 }); }
}

/** One of a great many people, far enough away to be simple. */
export function folk(b: PropBuilder, i: number, x: number, y: number, z: number, face: number, o: { night?: boolean; arms?: number; bucket?: boolean } = {}): void {
  const k = 0.9 + dice(i) * 0.16;
  const tone = ['#e6bfa2', '#c08a62', '#8a5a3e', '#f0d0b8', '#6a4530', '#d8ab8a'][Math.floor(dice(i + 11) * 6)];
  const hair = ['#8a6a4a', '#2a2018', '#17110e', '#c9a45a', '#6f6a62', '#b0632c'][Math.floor(dice(i + 23) * 6)];
  const top = (o.night ? ['#8fb4d8', '#e8b0b8', '#f0e4c8', '#a8c8b0', '#c9b4dc', '#f4f0e6', '#d88a7a'] : ['#8fc0a0', '#e8bc5a', '#e0907a', '#86aec4', '#c8b48c', '#a894c8', '#e8dcc0'])[Math.floor(dice(i + 37) * 7)];
  const legs = o.night ? top : ['#8d949c', '#d8d0c0', '#7f8a78', '#6f7a88'][Math.floor(dice(i + 41) * 4)];
  const c = Math.cos(face);
  const s = Math.sin(face);
  const at = (dx: number, dy: number, dz: number, more: Record<string, number> = {}): Record<string, number> => ({ x: x + (dx * c + dz * s) * k, y: y + dy * k, z: z + (dz * c - dx * s) * k, ry: face, ...more });
  for (const q of [-1, 1]) b.add(cyl(0.085, 0.068, 0.8, 7, 0.01), legs, CLOTH, at(q * 0.1, 0.44, 0)).add(new THREE.BoxGeometry(0.11, 0.09, 0.25), o.night ? '#c9a07a' : '#4a4038', RUBBER, at(q * 0.1, 0.05, 0.05));
  b.add(cyl(0.17, 0.2, 0.62, 9, 0.05), top, CLOTH, at(0, 1.1, 0, { sz: 0.72 })).add(ball(0.125, 10), tone, SKIN, at(0, 1.56, 0.01, { sy: 1.15 })).add(ball(0.135, 9), hair, CLOTH, at(0, 1.6, -0.03, { sy: dice(i + 5) > 0.5 ? 1.05 : 0.9 }));
  if (dice(i + 5) > 0.62) b.add(ball(0.1, 8), hair, CLOTH, at(0, 1.45, -0.1, { sy: 1.5 }));
  for (const q of [-1, 1]) b.add(ball(0.016, 5), '#1c1512', CERAMIC, at(q * 0.045, 1.58, 0.125));
  const lift = o.arms ?? 0;
  for (const q of [-1, 1]) {
    // 0 hangs down, 1 holds something out in front
    if (lift) b.add(new THREE.BoxGeometry(0.09, 0.09, 0.46), top, CLOTH, at(q * 0.2, 1.14, 0.2)).add(ball(0.05, 6), tone, SKIN, at(q * 0.17, 1.14, 0.45));
    else b.add(cyl(0.052, 0.045, 0.56, 7, 0.01), top, CLOTH, at(q * 0.235, 1.08, 0.02)).add(ball(0.05, 6), tone, SKIN, at(q * 0.24, 0.78, 0.03));
  }
  if (o.night && dice(i + 61) > 0.5) for (let n = 0; n < 3; n++) b.add(new THREE.BoxGeometry(0.03, 0.56, 0.3), '#ffffff', CLOTH, at(-0.1 + n * 0.1, 1.1, 0));
  if (o.bucket) b.add(cyl(0.16, 0.12, 0.26, 10, 0.01), ['#d8574a', '#5f87a0', '#c9d2da'][i % 3], PAINT, at(0, 1.02, 0.5));
}

export interface Hall { group: THREE.Group; heat: number[]; flow: number[]; spin: number[]; shine: number; park: (on: boolean) => void; tick: (t: number, dt: number) => void }
/** Everything in the hall that moves or glows. */
export function hall(): Hall {
  const g = new THREE.Group();
  const heat = [52, 52, 52];
  const flow = [0, 0, 0];
  const spin = [0, 0, 0];
  const still = new PropBuilder();
  const now = [52, 52, 52];
  // the wheels
  const tops = WHEELS.map(([x, z], i) => {
    wheelFoot(still, x, z);
    const m = wheelTop();
    m.position.set(x, 0.98, z);
    g.add(m);
    g.add(sign({ text: String(i + 1), color: '#eaf4ff', w: 0.34, h: 0.34, box: true }, x, 0.45, z + 0.24, 0.9));
    return m;
  });
  // three pools. Something at the bottom of each keeps glowing, whoever turns the pumps off
  const skins = POOLS.map(([c, r], i) => {
    const x = c * TILE;
    const z = r * TILE;
    for (let a = 0; a < 5; a++) for (let d = 0; d < 5; d++) still.add(cyl(0.16, 0.16, 0.9, 8), '#bff0ff', glow(i ? 1.1 : 2.4), { x: x - 1.5 + a * 0.75, y: -1.1, z: z - 1.5 + d * 0.75 });
    still.add(rbox(4, 0.16, 4, 0.04), '#8fa4b4', STEEL, { x, y: -0.72, z }).add(rbox(4.4, 0.1, 4.4, 0.03), '#4a6478', STEEL, { x, y: -1.52, z });
    // white tiles, a gutter for what spills over, and a rail you could lean on
    for (const s of [-1, 1]) still.add(rbox(6.9, 0.12, 0.4, 0.03), '#f2f6f6', CERAMIC, { x, y: 0.04, z: z + s * 3.2 }).add(rbox(0.4, 0.12, 6.9, 0.03), '#f2f6f6', CERAMIC, { x: x + s * 3.2, y: 0.04, z });
    for (const y of [0.5, 0.95]) { for (const s of [-1, 1]) still.add(cyl(0.025, 0.025, 6.7, 7), '#dfe6ea', STEEL, { x: x + s * 3.35, y, z, rx: Math.PI / 2 }); still.add(cyl(0.025, 0.025, 6.7, 7), '#dfe6ea', STEEL, { x, y, z: z - 3.35, rz: Math.PI / 2 }).add(cyl(0.025, 0.025, 6.7, 7), '#dfe6ea', STEEL, { x, y, z: z + 3.35, rz: Math.PI / 2 }); }
    for (let n = 0; n < 4; n++) for (const s of [-1, 1]) still.add(cyl(0.03, 0.03, 0.95, 7), '#dfe6ea', STEEL, { x: x - 3.35 + n * 2.233, y: 0.48, z: z + s * 3.35 }).add(cyl(0.03, 0.03, 0.95, 7), '#dfe6ea', STEEL, { x: x + s * 3.35, y: 0.48, z: z - 3.35 + n * 2.233 });
    const tex = ripple();
    tex.repeat.set(1.3, 1.3);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({ color: '#1673d8', emissive: '#0a3f9a', emissiveIntensity: 0.9, roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.72, normalMap: tex, normalScale: new THREE.Vector2(0.7, 0.7) }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, -0.1, z);
    m.receiveShadow = true;
    g.add(m, halo(8, '#1c5fb0', x, 0.5, z + 0.4));
    // steam, one soft piece at a time
    const steam = Array.from({ length: 9 }, (_, n) => { const q = halo(2.6, '#ffffff', x, 0, z); q.userData = {}; (q.material as THREE.MeshBasicMaterial).opacity = 0; g.add(q); return { q, n: n + i * 9 }; });
    return { m, tex, steam, x, z };
  });
  // a pipe from every wheel to its own pool, lying on the floor
  WHEELS.forEach(([x, z], i) => {
    const px = POOLS[i][0] * TILE;
    const turnZ = 13.1 + Math.abs(i - 1) * 0;
    still.add(cyl(0.13, 0.13, z - turnZ, 12), '#5f87a8', PAINT, { x, y: 0.1, z: (z + turnZ) / 2, rx: Math.PI / 2 });
    if (px !== x) still.add(cyl(0.13, 0.13, Math.abs(px - x) + 0.2, 12), '#5f87a8', PAINT, { x: (px + x) / 2, y: 0.1, z: turnZ, rz: Math.PI / 2 });
    still.add(cyl(0.13, 0.13, turnZ - 11, 12), '#5f87a8', PAINT, { x: px, y: 0.1, z: (turnZ + 11) / 2, rx: Math.PI / 2 }).add(ball(0.19, 12), '#465f78', STEEL, { x: px, y: 0.1, z: turnZ }).add(ball(0.19, 12), '#465f78', STEEL, { x, y: 0.1, z: turnZ });
  });
  // the walls go on up to a roof with lamps in it, so it feels as tall as it is
  const X = 26;
  still.add(new THREE.BoxGeometry(56, 5, 0.3), '#e4eaea', CLEAN, { x: X, y: 5.6, z: -0.4 });
  for (let i = 0; i < 8; i++) still.add(rbox(0.5, 8, 0.5, 0.04), '#e9eff0', CLEAN, { x: 0.5 + i * 7.3, y: 4, z: 0.9 }).add(rbox(2.6, 0.12, 0.3, 0.04), '#eaf6ff', glow(1.7), { x: 4.1 + i * 7.3, y: 4.4, z: 0.1 });
  // the end wall in the east: shut, but for one high window that lets the evening in
  for (const [y, h] of [[1.9, 3.8], [7.4, 1.6]] as const) still.add(new THREE.BoxGeometry(0.3, h, 25), '#f2efe6', CLEAN, { x: 52.6, y, z: 12 });
  for (const [z, d] of [[3.6, 8.2], [18.4, 12.2]] as const) still.add(new THREE.BoxGeometry(0.3, 3, d), '#f2efe6', CLEAN, { x: 52.6, y: 5.2, z });
  still.add(new THREE.BoxGeometry(0.1, 2.8, 4.6), '#ffc46a', glow(2.4), { x: 52.66, y: 5.2, z: 10 });
  for (const z of [7.7, 10, 12.3]) still.add(rbox(0.36, 3, 0.16, 0.03), '#f4f7f6', CLEAN, { x: 52.5, y: 5.2, z });
  for (const y of [3.8, 6.6]) still.add(rbox(0.5, 0.18, 5, 0.03), '#f4f7f6', CLEAN, { x: 52.5, y, z: 10 });
  const len = 9.5;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(4, 2.3, len), new THREE.MeshBasicMaterial({ color: '#ffb65a', transparent: true, opacity: 0.17, depthWrite: false }));
  const d = Math.hypot(...SUN);
  beam.position.set(52.4 - (SUN[0] / d) * len * 0.5, 5.2 - (SUN[1] / d) * len * 0.5, 10 - (SUN[2] / d) * len * 0.5);
  beam.lookAt(52.4, 5.2, 10);
  g.add(beam, halo(7, '#a8692a', 51.9, 5.2, 10));
  // the end wall in the west is glass, and behind it the park goes up
  for (let i = 0; i <= 6; i++) still.add(rbox(0.22, 6.4, 0.22, 0.03), '#f4f7f6', CLEAN, { x: -0.8, y: 3.2, z: 0.4 + i * 3.9 });
  for (const y of [0.9, 3.4, 6.3]) still.add(rbox(0.2, 0.16, 24, 0.03), '#f4f7f6', CLEAN, { x: -0.8, y, z: 12 });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(24, 6.3), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.07, side: 2, depthWrite: false }));
  pane.position.set(-0.8, 3.2, 12);
  pane.rotation.y = Math.PI / 2;
  g.add(pane);
  const s = still.build('#dff0ff', 0.12);
  s.receiveShadow = true;
  g.add(s);
  const hill = park();
  g.add(hill.group);
  const cool = new THREE.Color('#1673d8');
  const warm = new THREE.Color('#35b8b0');
  const hot = new THREE.Color('#e4f4e4');
  const out: Hall = {
    group: g, heat, flow, spin, shine: 1,
    park: (on) => { hill.crew.visible = on; },
    tick(t, dt) {
      const eye = E.app.stage.camera as THREE.PerspectiveCamera;
      skins.forEach((q, i) => {
        now[i] += (heat[i] - now[i]) * Math.min(1, dt * 1.5);
        const k = Math.max(0, Math.min(1, (now[i] - 48) / 40));
        const m = q.m.material as THREE.MeshStandardMaterial;
        m.color.copy(cool).lerp(warm, Math.min(1, k * 1.7)).lerp(hot, Math.max(0, k * 1.6 - 0.75));
        m.emissive.copy(m.color).multiplyScalar(0.42);
        q.tex.offset.set(t * 0.02 * (1 + k * 4) + i, Math.sin(t * (0.4 + k)) * 0.05 + t * flow[i] * 0.16);
        m.normalScale.setScalar(0.35 + k * 1.6 + flow[i] * 0.7);
        for (const { q: p, n } of q.steam) {
          const life = (t * (0.12 + k * 0.16) + dice(n)) % 1;
          p.position.set(q.x - 2.4 + dice(n + 30) * 4.8 + Math.sin(t * 0.5 + n) * 0.4, 0.1 + life * (1 + k * 2.4), q.z - 2.2 + dice(n + 60) * 4.4);
          p.scale.setScalar(0.5 + life * (0.7 + k));
          p.quaternion.copy(eye.quaternion);
          (p.material as THREE.MeshBasicMaterial).opacity = Math.sin(life * Math.PI) * (0.04 + k * 0.34);
        }
      });
      tops.forEach((m, i) => { m.rotation.y += (-spin[i] * (Math.PI / 2) - m.rotation.y) * Math.min(1, dt * 4); });
      hill.tick(t);
    },
  };
  out.park(false);
  return out;
}

/** The hill behind the glass: a lawn, a pond at the top, and a line of people who ought to be in bed. */
function park(): { group: THREE.Group; crew: THREE.Group; tick: (t: number) => void } {
  const g = new THREE.Group();
  const crew = new THREE.Group();
  g.add(crew);
  const up = (x: number): number => Math.max(0, Math.min(9.2, (-x - 5) * 0.34));
  // the lawn, mown in stripes, with a path where two hundred pairs of slippers have been
  const lawn = new PropBuilder();
  const NONE: Stuff = [1, 0, 0, 0];
  const TURF = ['#8cab4c', '#7c9c42'];
  const strip = (x0: number, x1: number, n: number): void => { for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n; const c = x0 + ((x1 - x0) * (i + 1)) / n; const rise = up(c) - up(a); lawn.add(new THREE.PlaneGeometry(Math.hypot(c - a, rise) + 0.02, 110), TURF[i % 2], NONE, { x: (a + c) / 2, y: (up(a) + up(c)) / 2, z: 12, rx: -Math.PI / 2, ry: Math.atan2(rise, a - c) }); } };
  strip(-0.9, -5, 2);
  strip(-5, -32, 11);
  strip(-32, -62, 8);
  const turf = lawn.build('#000000', 0);
  (turf.material as THREE.Material).dispose();
  turf.material = paveMat('grass');
  turf.userData.kept = true;
  turf.receiveShadow = true;
  g.add(turf);
  const b = new PropBuilder();
  // the edge of the pond, reeds, lamps that never go out, and trees
  b.add(rbox(1, 0.5, 30, 0.1), '#b8ab9b', CERAMIC, { x: -33.4, y: 9.3, z: 9 }).add(new THREE.BoxGeometry(14, 0.1, 29), '#4f9ab0', [0.05, 0.3, 0.2, 0], { x: -41, y: 9.42, z: 9 });
  for (let i = 0; i < 26; i++) b.add(cyl(0.02, 0.03, 1 + dice(i) * 0.7, 5, 0.004), '#6f8d42', LEAF, { x: -34.2 - dice(i + 4) * 1.4, y: 9.9, z: -5 + i * 1.1, rz: (dice(i + 8) - 0.5) * 0.3 });
  for (const z of [-9, 2, 22, 33]) { const x = -24 + (z % 5); b.add(cyl(0.05, 0.07, 3.4, 8), '#3f4a4e', STEEL, { x, y: up(x) + 1.7, z }).add(ball(0.26, 12), '#fff0cc', glow(1.8), { x, y: up(x) + 3.5, z }); g.add(halo(2.4, '#7a5626', x + 0.3, up(x) + 3.5, z)); }
  for (let i = 0; i < 17; i++) {
    const z = -24 + i * 4.7 + dice(i + 90) * 2;
    const x = Math.abs(z - 10) < 12 ? -50 - dice(i) * 4 : -14 - dice(i) * 24;
    const y = up(x);
    b.add(cyl(0.16, 0.26, 2.6, 8), '#6a4f3a', CLOTH, { x, y: y + 1.3, z });
    for (let n = 0; n < 5; n++) b.add(ball(1.15 + dice(i * 7 + n) * 0.5, 9), ['#7d9a48', '#8aa552', '#6f8d42', '#a3a84e'][n % 4], LEAF, { x: x + Math.cos(n * 1.3) * 0.85, y: y + 3 + (n % 3) * 0.6, z: z + Math.sin(n * 1.3) * 0.9 });
  }
  const s = b.build('#ffd8a0', 0.15);
  s.receiveShadow = true;
  g.add(s);
  // the line: down from the pond in long bends, to a hatch by the glass
  const path = (k: number): [number, number, number] => { const x = -32.6 + k * 27.4; return [x, up(x), 10 + Math.sin(k * 10.6 + 0.6) * (9 - k * 5.5)]; };
  const N = 62;
  const rows = [0, 1, 2].map(() => new PropBuilder());
  for (let i = 0; i < N; i++) { const [x, y, z] = path(i / (N - 1)); const [X, , Z] = path(Math.min(1, (i + 1) / (N - 1))); const along = Math.atan2(X - x, Z - z); folk(rows[i % 3], i, x, y, z, along + (i % 2 ? Math.PI / 2 : -Math.PI / 2) * 0.85, { night: true, arms: 1 }); }
  // and everybody who came to look and stayed to help: a second line going back up with the empty ones
  for (let i = 0; i < 26; i++) { const [x, , z] = path((i + 0.5) / 26); folk(rows[i % 3], i + 200, x - 1.1, up(x - 1.1), z + 0.9 + dice(i + 3) * 0.5, Math.PI * 1.5 + (dice(i) - 0.5), { night: true, bucket: i % 2 === 0, arms: i % 2 ? 0 : 1 }); }
  for (let i = 0; i < 22; i++) { const x = -31 + dice(i + 300) * 20; folk(rows[i % 3], i + 300, x, up(x), 10 + (i % 2 ? -1 : 1) * (11 + dice(i + 310) * 6), dice(i + 320) * 6, { night: true }); }
  const lines = rows.map((r) => { const m = r.build('#ffd8a0', 0.2); m.castShadow = true; crew.add(m); return m; });
  const pails = Array.from({ length: 23 }, (_, i) => { const m = new PropBuilder().add(cyl(0.17, 0.13, 0.27, 12, 0.01), ['#d8574a', '#5f87a0', '#c9d2da', '#f0c86a'][i % 4], PAINT, {}).add(cyl(0.15, 0.15, 0.02, 12), '#6a5a34', LEAF, { y: 0.13 }).build('#ffd8a0', 0.2); crew.add(m); return m; });
  // heaps of leaves by the hatch
  const heap = new PropBuilder();
  for (let i = 0; i < 70; i++) { const t = i * 2.4; const r = Math.sqrt(i / 70) * 2; heap.add(ball(0.24 + dice(i) * 0.12, 6), ['#8a5a2a', '#a8702f', '#6f5a2a', '#b88a3a'][i % 4], LEAF, { x: -4 + Math.cos(t) * r * 0.5, y: 0.1 + (1 - r / 2) * 0.7, z: 17 + Math.sin(t) * r, sy: 0.5 }); }
  g.add(heap.build('#ffd8a0', 0.1));
  // the evening itself, on its screen
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const p = c.getContext('2d')!;
  const l = p.createLinearGradient(0, 0, 0, 256);
  for (const [k, q] of [[0, '#5c79b0'], [0.35, '#a99ab4'], [0.6, '#eaa57e'], [0.82, '#ffcf8a'], [1, '#ffe7b4']] as const) l.addColorStop(k, q);
  p.fillStyle = l;
  p.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 30; i++) { p.fillStyle = i % 2 ? 'rgba(255,214,170,.2)' : 'rgba(220,120,110,.15)'; p.beginPath(); p.ellipse(dice(i) * 512, 30 + dice(i + 7) * 170, 40 + dice(i + 9) * 90, 3 + dice(i + 2) * 5, 0, 0, 7); p.fill(); }
  p.strokeStyle = 'rgba(255,255,255,.14)';
  for (let i = 0; i <= 512; i += 64) { p.beginPath(); p.moveTo(i, 0); p.lineTo(i, 256); p.stroke(); }
  for (let i = 0; i <= 256; i += 51.2) { p.beginPath(); p.moveTo(0, i); p.lineTo(512, i); p.stroke(); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(190, 56), new THREE.MeshBasicMaterial({ map: texture(c), fog: false }));
  sky.position.set(-62, 27, 12);
  sky.rotation.y = Math.PI / 2;
  sky.userData.own = true;
  g.add(sky);
  return { group: g, crew, tick(t) {
    if (!crew.visible) return;
    lines.forEach((m, i) => { m.position.y = Math.abs(Math.sin(t * 2.6 + i * 2.1)) * 0.05; });
    pails.forEach((m, i) => { const k = ((i + t * 0.9) / pails.length) % 1; const [x, y, z] = path(1 - k); const hop = (k * (N - 1)) % 1; m.position.set(x, y + 1.05 + Math.sin(hop * Math.PI) * 0.16, z); });
  } };
}

/** JACK or one of the others, standing in a place instead of in a fight. */
export function grip(r: Rig, t: number, work: number): void {
  const s = Math.sin(t * 2.2) * work;
  r.rot('torso', 0.16 * work, s * 0.34, 0);
  r.rot('head', 0, -s * 0.2, 0);
  for (const [n, k] of [['L', -1], ['R', 1]] as const) { r.rot(`arm${n}`, -0.72 * work, 0, -k * 0.24 * work); r.rot(`fore${n}`, -0.5 * work, 0, -k * 0.3 * work); }
}

/* ---------------------------------------------------------------- nine seconds ---- */
const LEN = 24;
let reel: { frames: HTMLCanvasElement[]; marks: Mark[] } | null = null;
/** The film, made the first time somebody needs it: the pump hall as it is, with two things in it that are not so. */
export function film(): { frames: HTMLCanvasElement[]; marks: Mark[] } {
  if (reel) return reel;
  const { stage } = E.app;
  const W = 480;
  const H = 270;
  const s = new THREE.Scene();
  s.environment = stage.scene.environment;
  s.background = new THREE.Color('#1a2428');
  const b = new PropBuilder();
  // the floor in white tiles, the far wall, the pools, and the same three wheels
  for (let i = 0; i < 30; i++) for (let k = 0; k < 16; k++) b.add(new THREE.PlaneGeometry(0.96, 0.96), (i + k) % 2 ? '#7f8c8e' : '#737f82', CLEAN, { x: -15 + i, y: 0.002, z: -6.6 + k, rx: -Math.PI / 2 });
  b.add(new THREE.PlaneGeometry(40, 26), '#4f5a5c', CLEAN, { y: 0, rx: -Math.PI / 2 }).add(new THREE.BoxGeometry(40, 7, 0.3), '#7f8c8e', CLEAN, { y: 3.5, z: -10.6 });
  for (let i = 0; i < 7; i++) b.add(rbox(0.5, 7, 0.5, 0.04), '#98a4a6', CLEAN, { x: -15 + i * 5, y: 3.5, z: -10.2 });
  for (const x of [-9.5, 0, 9.5]) {
    b.add(new THREE.BoxGeometry(6, 0.06, 5), '#2b86e0', glow(0.55), { x, y: 0.03, z: -6.4 });
    for (const q of [-1, 1]) b.add(rbox(6.6, 0.14, 0.34, 0.03), '#eef3f3', CERAMIC, { x, y: 0.06, z: -6.4 + q * 2.6 }).add(rbox(0.34, 0.14, 5.4, 0.03), '#eef3f3', CERAMIC, { x: x + q * 3.1, y: 0.06, z: -6.4 });
    for (const y of [0.5, 0.95]) b.add(cyl(0.03, 0.03, 6.4, 7), '#dfe6ea', STEEL, { x, y, z: -3.7, rz: Math.PI / 2 });
    for (let n = 0; n < 4; n++) b.add(cyl(0.035, 0.035, 0.95, 7), '#dfe6ea', STEEL, { x: x - 3.2 + n * 2.13, y: 0.48, z: -3.7 });
  }
  const tops = [-2.8, 0, 2.8].map((x) => { wheelFoot(b, x, 0); const m = wheelTop(); m.position.set(x, 0.98, 0); s.add(m); return m; });
  const set = b.build('#dff0ff', 0.1);
  set.receiveShadow = true;
  const rig = E.tables.robots.jack() as Rig;
  rig.root.scale.setScalar(0.74);
  rig.root.position.set(0, 0, -1.15);
  const sun = new THREE.DirectionalLight('#fff0d8', 1.5);
  sun.castShadow = false;
  const fill = new THREE.DirectionalLight('#9fc4e8', 0.4);
  sun.position.set(-3, 8, 9);
  fill.position.set(5, 5, -3);
  // his shadow, laid out flat, pointing at the pools: whoever made this had a real sun in mind
  const dark = new THREE.MeshBasicMaterial({ color: '#05090c', transparent: true, opacity: 0.7, depthWrite: false });
  const shade = new THREE.Group();
  const flat = (w: number, l: number, x: number, z: number): void => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), dark); m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); shade.add(m); };
  flat(0.78, 1.1, 0, -0.5); flat(1.34, 1.15, 0, -1.6); flat(0.5, 0.42, 0, -2.38);
  shade.position.set(0, 0.016, -1.0);
  shade.rotation.y = -0.42;
  for (const x of [-2.8, 0, 2.8]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.1), dark); m.rotation.x = -Math.PI / 2; m.position.set(x + 0.22, 0.014, -0.58); m.rotation.z = -0.42; s.add(m); }
  s.add(sun, sun.target, fill, set, rig.root, shade);
  const c = new THREE.PerspectiveCamera(33, W / H, 0.1, 80);
  c.position.set(2.5, 5.3, 4.6);
  c.lookAt(0.3, 0.5, -1.5);
  c.updateMatrixWorld(true);
  const r = stage.renderer as THREE.WebGLRenderer;
  const on = E.lite.uLitOn.value;
  E.lite.uLitOn.value = 0;
  r.setPixelRatio(1);
  r.setSize(W, H, false);
  const frames: HTMLCanvasElement[] = [];
  for (let i = 0; i < LEN; i++) {
    grip(rig, (i / LEN) * Math.PI * 2 / 2.2, 1);
    // to the right, seen from above
    tops[1].rotation.y = -(i / LEN) * Math.PI * 2;
    rig.root.updateMatrixWorld(true);
    r.render(s, c);
    const q = document.createElement('canvas');
    q.width = W;
    q.height = H;
    const p = q.getContext('2d')!;
    p.drawImage(r.domElement, 0, 0, W, H);
    // the look of a cheap camera on a wall
    p.fillStyle = 'rgba(20,40,60,.14)';
    for (let y = 0; y < H; y += 3) p.fillRect(0, y, W, 1);
    frames.push(q);
  }
  E.lite.uLitOn.value = on;
  stage.resize(stage.w, stage.h);
  const at = (x: number, y: number, z: number): [number, number] => { const v = new THREE.Vector3(x, y, z).project(c); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
  const box = (id: string, say: string, pts: [number, number, number][], pad = 0.02): Mark => { const q = pts.map((p) => at(...p)); const xs = q.map((p) => p[0]); const ys = q.map((p) => p[1]); const x = Math.min(...xs) - pad; const y = Math.min(...ys) - pad; return { id, say, x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y }; };
  const marks = [
    box('wheel', 'The middle wheel. He is turning it to the right.', [[-0.6, 1, 0.5], [0.6, 1, 0.5], [-0.6, 1, -0.5], [0.6, 1, -0.5], [0, 0.5, 0]], 0.012),
    box('shadow', 'His shadow. It points at the pools.', [[0.5, 0, -1.7], [1.5, 0, -1.9], [0.9, 0, -3.5], [2, 0, -3.3]], 0.02),
    box('face', 'His face is perfect. Every bolt is where it belongs.', [[-0.3, 1.45, -1], [0.3, 1.45, -1], [-0.3, 1.9, -1], [0.3, 1.9, -1]], 0.012),
    box('body', 'That is JACK, down to the scratches.', [[-0.9, 0.9, -1.1], [0.9, 0.9, -1.1], [-0.9, 1.45, -1.1], [0.9, 1.45, -1.1]], 0),
    box('wheel1', 'Number one. Nobody is at it.', [[-3.4, 1, 0.4], [-2.2, 1, 0.4], [-2.8, 0, 0]]),
    box('wheel3', 'Number three. Nobody is at it.', [[2.2, 1, 0.4], [3.4, 1, 0.4], [2.8, 0, 0]]),
    box('pools', 'Blue pools, white rails. That is what it looks like.', [[-12, 0, -9], [12, 0, -9], [-12, 0, -3.7], [12, 0, -3.7]], 0),
  ];
  rig.dispose();
  s.remove(rig.root);
  for (const m of [set, ...tops]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
  return (reel = { frames, marks });
}
/** The same film on a big screen: a picture that changes by itself. */
export function screen(w: number): { mesh: THREE.Mesh; tick: (t: number) => void } {
  const { frames } = film();
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 270;
  const p = c.getContext('2d')!;
  const tex = texture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, (w * 270) / 480), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.15, 1.15, 1.15), fog: false }));
  m.userData.own = true;
  let was = -1;
  return { mesh: m, tick(t) {
    const i = Math.floor(t * 8) % frames.length;
    if (i === was) return;
    was = i;
    p.drawImage(frames[i], 0, 0);
    p.fillStyle = 'rgba(5,8,15,.8)';
    p.fillRect(0, 240, 480, 30);
    p.fillStyle = '#ffffff';
    p.font = '700 17px Arial, sans-serif';
    p.fillText('SHARED BY A NEIGHBOR. 2:58 A.M.', 14, 261);
    tex.needsUpdate = true;
  } };
}
