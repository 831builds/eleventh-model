import * as THREE from 'three';

/** Everything the prologue borrows from the game itself. The other end of this is in patch.py. */
export type Stuff = readonly [number, number, number, number];
export interface Place { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; sz?: number }
type Geo = THREE.BufferGeometry;
type Col = THREE.ColorRepresentation;
export interface PropBuilder { add(g: Geo, c: Col, s: Stuff, p?: Place): this; build(rim: Col, power: number): THREE.Mesh }
export interface Rig {
  root: THREE.Group;
  joint(n: string, p: string | null, x: number, y: number, z: number): this;
  add(j: string, g: Geo, c: Col, s: Stuff, p?: Place): this;
  both(f: (s: -1 | 1, n: 'L' | 'R') => void): this;
  mark(n: string, j: string, x: number, y: number, z: number): this;
  build(rim: Col, power: number): this;
  rot(n: string, x?: number, y?: number, z?: number): void;
  shift(n: string, x?: number, y?: number, z?: number): void;
  where(n: string, out: THREE.Vector3): THREE.Vector3;
  see(k: number): void;
  dispose(): void;
}
export interface SignSpec { text: string; sub?: string; color: string; w: number; h: number; vertical?: boolean; box?: boolean }
export interface Kit {
  rbox(w: number, h: number, d: number, r?: number): Geo;
  cyl(r1: number, r2: number, h: number, seg?: number, c?: number): Geo;
  ball(r: number, seg?: number): Geo;
  ring(r: number, t: number, seg?: number, arc?: number): Geo;
  cable(p: [number, number, number][], r?: number): Geo;
  glow(k?: number): Stuff;
  PAINT: Stuff; STEEL: Stuff; CHROME: Stuff; RUBBER: Stuff; CERAMIC: Stuff;
  PropBuilder: new () => PropBuilder;
  Rig: new () => Rig;
  texture(c: HTMLCanvasElement, color?: boolean, repeat?: boolean): THREE.Texture;
  glowDot(): THREE.Texture;
  signCanvas(s: SignSpec): HTMLCanvasElement;
  towerCanvas(seed: number): HTMLCanvasElement;
}
export interface FightDef { /** How far along the story is: enemies grow with it. */ tier?: number; id: string; name: string; blurb: string; foes: string[]; level: number; bpm: number; music: string; place: string }
export interface FightOpt { kits: number; plain?: boolean; teach: boolean; head: string; after: { who: string; text: string }; done: (won: boolean) => void; begin?: (f: any) => void; over?: (won: boolean) => void; again?: () => void }
export interface App {
  clock: { now(): number; at(stamp: number): number; paused: boolean; wait(s: number): Promise<void>; abort(): void };
  snd: any;
  stage: any;
  fx: any;
  cam: any;
  ui: HTMLElement;
  prefs: any;
  spot(e: PointerEvent): [number, number];
  begin(): void;
  menu(): void;
  refresh(): void;
  pause(): void;
  resize(): void;
  fight(def: FightDef, opt: FightOpt): void;
  out(): void;
}
export interface Engine { lend(level: number, xp?: number): void; keepSquad(): void; kit: Kit; app: App; quit: unknown; tables: any; walls: number[][] | null; lite: Record<string, { value: any }>; story: any; room: any; sim: any; dom(tag: string, cls?: string, ...kids: (Node | string)[]): HTMLElement; btn(cls: string, fn: () => void, ...kids: (Node | string)[]): HTMLButtonElement }

export const E = (window as any).eleventh as Engine;
export const { rbox, cyl, ball, ring, cable, glow, PAINT, STEEL, CHROME, RUBBER, CERAMIC, Rig, texture, glowDot, signCanvas, towerCanvas } = E.kit;
/** Things built for the story get soft dirt instead of the arena's scratches. look.ts says how. */
let soften: ((m: THREE.Mesh) => void) | null = null;
export const softenWith = (f: (m: THREE.Mesh) => void): void => { soften = f; };
export const PropBuilder: new () => PropBuilder = class extends (E.kit.PropBuilder as any) { build(rim: Col, power: number): THREE.Mesh { const m = (super.build as any)(rim, power) as THREE.Mesh; soften?.(m); return m; } } as any;
export const $ = E.dom;
export const btn = E.btn;

export function ripple(): THREE.Texture {
  const t = (E.app.stage.normal as THREE.Texture).clone();
  t.needsUpdate = true;
  return t;
}

let sun = [6, 12, 5];
/** Where the light comes from everywhere in Commons. It is bolted on, so every shadow in town goes the same way: west, to the bakery. */
export const BOLTED: [number, number, number] = [12, 9.5, 5];
let usual = 0;
/** How far the shadows normally reach. */
const reach0 = (s: any): number => (usual ||= s.key.shadow.camera.right);
/** Light, shadow and rain go with the person you are playing. */
export function focus(x: number, y: number, z: number, lamp: boolean): void {
  const s = E.app.stage;
  const q = ((s.key.shadow.camera.right * 2) / 1024) * 4;
  const sx = Math.round(x / q) * q;
  const sz = Math.round(z / q) * q;
  s.key.position.set(sx + sun[0], y + sun[1], sz + sun[2]);
  s.key.target.position.set(sx, y, sz);
  s.rainSet.position.set(Math.round(x), 0, Math.round(z));
  if (lamp) s.lamp.position.set(x + 0.4, y + 3, z + 0.8);
}

/** Which place is on show: the repo yard, the drain dressed for a fight, or the story's own ground. */
export function place(name: 'yard' | 'drain' | 'street' | 'tunnel' | 'town'): void {
  const s = E.app.stage;
  E.lite.uLitOn.value = 0;
  const out = name === 'yard' || name === 'street';
  const story = name === 'street' || name === 'tunnel' || name === 'town';
  s.yardSet.visible = name === 'yard';
  s.drainSet.visible = name === 'drain';
  s.floor.visible = !story;
  s.rainSet.visible = out;
  s.rainSet.position.set(0, 0, 0);
  s.hemi.intensity = out ? 1 : 0.9;
  s.hemi.color.set(out ? '#7f9bd0' : '#a3a8b4');
  s.key.intensity = out ? 2.5 : 1.7;
  s.key.color.set(out ? '#dbe7ff' : '#ffd9b0');
  s.lamp.color.set(name === 'yard' ? '#ff7a2e' : '#ffb469');
  s.lamp.intensity = story ? 24 : 70;
  s.key.position.set(6, 12, 5);
  s.key.target.position.set(0, 0, 0);
  s.lamp.position.set(8.5, 4, -3);
  s.scene.fog.color.set(out ? '#0b1220' : '#0a0c10');
  s.scene.fog.density = story ? 0.014 : 0.026;
  // the light of a sun that never goes down: low, warm, with long shadows over a wider piece of ground
  const wide = name === 'town' ? 17 : reach0(s);
  sun = name === 'town' ? BOLTED : [6, 12, 5];
  if (name === 'town') {
    s.hemi.intensity = 1.5;
    s.hemi.color.set('#ffe6cc');
    s.key.intensity = 3.1;
    s.key.color.set('#ffcf96');
    s.lamp.intensity = 0;
    s.scene.fog.color.set('#e9b98c');
    s.scene.fog.density = 0.007;
  }
  const c = s.key.shadow.camera;
  if (c.right !== wide) { c.left = c.bottom = -wide; c.right = c.top = wide; c.updateProjectionMatrix(); }
  s.scene.background.copy(s.scene.fog.color);
  E.walls = name === 'drain' ? [[0, -9.6, 13, 1.1, 8], [-11.8, 2, 1.1, 12, 8], [11.8, 2, 1.1, 12, 8], [0, 13, 13, 0.7, 8]] : null;
}

/** The light and the weather of one place, on top of `place`. */
export function mood(k: { hemi: readonly [string, number]; key: readonly [string, number]; fog: readonly [string, number]; lamp: number; sun?: readonly number[] }): void {
  const s = E.app.stage;
  if (k.sun) sun = [...k.sun];
  s.hemi.color.set(k.hemi[0]);
  s.hemi.intensity = k.hemi[1];
  s.key.color.set(k.key[0]);
  s.key.intensity = k.key[1];
  s.lamp.intensity = k.lamp;
  s.scene.fog.color.set(k.fog[0]);
  s.scene.fog.density = k.fog[1];
  s.scene.background.copy(s.scene.fog.color);
}
/** A small picture of a character's head for the talk box. */
export function portrait(rig: Rig, dist: number): string {
  const { stage } = E.app;
  const s = new THREE.Scene();
  s.environment = stage.scene.environment;
  s.background = new THREE.Color('#1b2740');
  const k = new THREE.DirectionalLight('#ffe6c8', 3);
  k.position.set(2, 3, 4);
  const f = new THREE.DirectionalLight('#5aa0ff', 1.6);
  f.position.set(-4, 2, 1);
  s.add(k, f, rig.root);
  rig.root.updateMatrixWorld(true);
  const head = rig.where('face', new THREE.Vector3());
  const c = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
  c.position.set(head.x + dist * 0.35, head.y + dist * 0.08, head.z + dist);
  c.lookAt(head);
  const r = stage.renderer as THREE.WebGLRenderer;
  const on = E.lite.uLitOn.value;
  E.lite.uLitOn.value = 0;
  r.setPixelRatio(1);
  r.setSize(176, 176, false);
  r.render(s, c);
  E.lite.uLitOn.value = on;
  const url = r.domElement.toDataURL('image/jpeg', 0.85);
  stage.resize(stage.w, stage.h);
  s.remove(rig.root);
  return url;
}

/** The storm drain, dressed for a fight. Built once, the first time it is needed. */
export function drainSet(): void {
  const { stage } = E.app;
  if (stage.drainSet.children.length) return;
  const b = new PropBuilder();
  const wall = '#4a4d52';
  const put = (w: number, h: number, d: number, x: number, y: number, z: number, c = wall): void => { b.add(rbox(w, h, d, 0.08), c, [0.62, 0.05, 0, 1], { x, y, z }); };
  for (let i = -3; i <= 3; i++) {
    put(3.9, 7, 1, i * 4, 3.5, -9.5);
    put(0.7, 7.4, 1.5, i * 4 + 2, 3.7, -9.3, '#3a3d42');
    for (const s of [-1, 1]) {
      put(1, 7, 3.9, s * 11.6, 3.5, i * 4 + 2);
      put(1.5, 7.4, 0.7, s * 11.4, 3.7, i * 4, '#3a3d42');
    }
    put(3.9, 7, 1, i * 4, 3.5, 13);
  }
  put(24, 0.5, 1.6, 0, 0.25, -8.4, '#55585c');
  for (const y of [2.6, 3.1]) b.add(cyl(0.16, 0.16, 23, 12), '#8a5a32', STEEL, { y, z: -8.75, rz: Math.PI / 2 });
  b.add(cyl(0.34, 0.34, 23, 16), '#5b6a5e', STEEL, { y: 4.4, z: -8.6, rz: Math.PI / 2 });
  for (const x of [-7, 0.4, 7.6]) b.add(ring(0.5, 0.09), '#b5521f', PAINT, { x, y: 3.1, z: -8.5 }).add(rbox(0.5, 0.22, 0.16, 0.04), '#ffa24a', glow(5), { x: x + 2, y: 5.2, z: -8.9 });
  for (const s of [-1, 1]) for (const z of [-5, 3]) b.add(rbox(0.16, 0.22, 0.5, 0.04), '#ffa24a', glow(5), { x: s * 10.95, y: 4.4, z });
  b.add(ring(2.1, 0.22, 34), '#6a6d72', [0.7, 0, 0, 1], { x: -4.5, y: 2.1, z: -8.9 }).add(cyl(2.05, 2.05, 0.1, 34), '#04050a', RUBBER, { x: -4.5, y: 2.1, z: -8.95, rx: Math.PI / 2 });
  for (let i = -2; i <= 2; i++) b.add(cyl(0.05, 0.05, 4, 8), '#7d828c', STEEL, { x: -4.5 + i * 0.75, y: 2.1, z: -8.75 });
  const m = b.build('#ff9a4a', 0.12);
  m.receiveShadow = true;
  stage.drainSet.add(m);
  stage.drainSet.add(sign({ text: 'OUTFALL 4', sub: 'NO DUMPING. NO SWIMMING. NO REFUNDS.', color: '#d6a531', w: 3.4, h: 1, box: true }, 3.6, 1.7, -8.6, 0.6));
  for (const x of [-5, 2.4, 9.4]) stage.drainSet.add(halo(5, '#7a4316', x, 5, -8.5));
}
export function sign(s: SignSpec, x: number, y: number, z: number, k = 1.5): THREE.Mesh {
  const q = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: texture(signCanvas(s)), color: new THREE.Color(k, k, k), fog: false }));
  q.position.set(x, y, z);
  q.userData.own = true; // its picture is its own, so it can go when the sign goes
  return q;
}
let dot: THREE.Texture | null = null;
export function halo(size: number, color: string, x: number, y: number, z: number): THREE.Mesh {
  const h = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: (dot ??= glowDot()), color, transparent: true, blending: THREE_ADD, depthWrite: false, fog: false }));
  h.position.set(x, y, z);
  h.userData.halo = [size, color];
  return h;
}
const THREE_ADD = 2 as THREE.Blending;
