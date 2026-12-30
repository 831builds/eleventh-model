import * as THREE from 'three';
import { cyl, ripple, glow, PAINT, PropBuilder, rbox, sign, STEEL, type Stuff } from './engine';
import { Grid, TILE, type Cell, type GridDef, type House } from './Grid';

const CONCRETE: Stuff = [0.6, 0.04, 0, 1];
const TALL: Record<string, number> = { V: 2.5, v: 2.5, P: 3.2, p: 3.2, K: 2.3, N: 2.9, E: 2.4, C: 1.9, L: 2, X: 1.2, x: 1.2, Y: 1.6 };
const WET: Stuff = [0.4, 0.05, 0, 0.8];

/** town: a perfect street in evening light. street: open sky. tunnel: brick and pipes. market: planks under a highway. hall: white and spotless. ship: rusty steel. dock: wet concrete at night. */
export type Theme = 'street' | 'tunnel' | 'market' | 'hall' | 'ship' | 'dock' | 'town';
const LOOK: Record<Theme, { floor: string[]; wall: string; high: number; pipe: boolean; rim: string; lamp: string; open: boolean }> = {
  street: { floor: ['#3a3f47', '#343941', '#40454d'], wall: '#4a525e', high: 0.7, pipe: false, rim: '#6fa0ff', lamp: '#ffa24a', open: true },
  tunnel: { floor: ['#4a4844', '#403f3d', '#514e49'], wall: '#57534d', high: 3.1, pipe: true, rim: '#ff9a4a', lamp: '#ffa24a', open: false },
  market: { floor: ['#54463a', '#4c3f34', '#5c4d3f'], wall: '#4d4a4c', high: 1.5, pipe: false, rim: '#ffb066', lamp: '#ffc06a', open: false },
  hall: { floor: ['#c9d0d8', '#bfc7d0', '#d2d9e0'], wall: '#e4e9ee', high: 3.1, pipe: false, rim: '#bfeaff', lamp: '#dff6ff', open: false },
  ship: { floor: ['#5a4038', '#523a33', '#61463d'], wall: '#6b4a3e', high: 3.1, pipe: true, rim: '#8fd0ff', lamp: '#8fd0ff', open: false },
  dock: { floor: ['#3b4450', '#353d48', '#414b58'], wall: '#46505c', high: 0.7, pipe: false, rim: '#8fb8ff', lamp: '#ffb469', open: true },
  town: { floor: ['#cfc4b4', '#c8bcab', '#d5cbbc'], wall: '#5f7f46', high: 1, pipe: false, rim: '#ffd9a8', lamp: '#ffd9a0', open: true },
};
/** The ground of a town, by the sign on the map. */
const PAVE: Record<string, string[]> = { '.': ['#cfc4b4', '#c6baa9', '#d5cbbc'], ',': ['#7d9a52', '#789450', '#83a058'], ':': ['#75716e', '#716d6a', '#797572'], _: ['#c99a78', '#c2916e', '#d0a384'], '-': ['#d3bd95', '#cdb58b', '#d8c4a0'] };

/** Something tall that ducks when it stands between you and the camera. The box is in world metres. */
export interface Tall { m: THREE.Mesh; lo: [number, number, number]; hi: [number, number, number]; k: number }
/** A square of a big place. It only exists while you are near it. */
interface Section { c: number; r: number; group: THREE.Group | null; tall: Tall[]; job: Generator<void> | null; half: THREE.Group | null }
/** Tiles along one side of a section, and how close you have to be: built at once, built in good time, and taken away again. All in metres. */
const SIDE = 8;
const NOW = 18;
const SOON = 36;
const GONE = 48;

/** Turns a map drawn with letters into a place you can walk around in. */
export class Area {
  readonly group = new THREE.Group();
  readonly grid: Grid;
  readonly props = new PropBuilder();
  readonly blocks = new Map<string, THREE.Mesh>();
  readonly gates = new Map<string, THREE.Mesh>();
  readonly plates = new Map<string, THREE.Mesh>();
  water: THREE.Mesh | null = null;
  private waterY = 0;
  private ripple: THREE.Texture | null = null;
  readonly sections: Section[] = [];
  /** Where a section puts its things while it is being built. */
  private into: Section | null = null;
  /** Puts the props of one tile down. For a big place this is called again each time a section comes back. */
  dresser: ((a: Area, c: number, r: number) => void) | null = null;
  raiser: ((a: Area, h: House) => void) | null = null;

  readonly look: (typeof LOOK)[Theme];
  constructor(readonly def: GridDef, private outdoors: boolean, readonly theme: Theme = outdoors ? 'street' : 'tunnel', private tall: Record<string, number> = TALL) {
    this.look = LOOK[theme];
    this.grid = new Grid(def);
    if (def.sections) for (let r = 0; r < this.grid.h; r += SIDE) for (let c = 0; c < this.grid.w; c += SIDE) this.sections.push({ c, r, group: null, tall: [], job: null, half: null });
    else this.shell();
  }

  /* ---- a big place, in sections ---- */
  /** Metres from a point to the nearest edge of a section. */
  private away(s: Section, x: number, z: number): number {
    const e = SIDE * TILE;
    const x0 = s.c * TILE - 1;
    const z0 = s.r * TILE - 1;
    return Math.hypot(Math.max(x0 - x, 0, x - x0 - e), Math.max(z0 - z, 0, z - z0 - e));
  }
  /** Builds what is close and clears away what is far. Nothing you are about to reach waits; the rest gets a few thousandths of a second a frame, so walking never stutters. */
  near(x: number, z: number, all = false): void {
    let next: Section | null = null;
    let best = SOON;
    for (const s of this.sections) {
      const d = this.away(s, x, z);
      if (d > GONE) { if (s.group || s.job) this.unmake(s); continue; }
      if (s.group) continue;
      if (d < NOW || (all && d < SOON)) this.make(s);
      else if (d < best) { best = d; next = s; }
    }
    if (next) this.make(next, 3);
  }
  /** Works on a section, for as many milliseconds as it may take. */
  private make(s: Section, ms = Infinity): void {
    s.job ??= this.steps(s);
    const t = performance.now();
    while (!s.job.next().done) if (performance.now() - t > ms) return;
    s.job = null;
  }
  private *steps(s: Section): Generator<void> {
    const group = (s.half = new THREE.Group());
    const props = new PropBuilder();
    const g = this.grid;
    // the same area, but everything it is given ends up in this section
    const a = Object.create(this, { group: { value: group }, props: { value: props }, into: { value: s } }) as Area;
    const c1 = Math.min(g.w, s.c + SIDE);
    const r1 = Math.min(g.h, s.r + SIDE);
    for (let r = s.r; r < r1; r++) { a.shell(s.c, r, c1, r + 1); yield; }
    for (let r = s.r; r < r1; r++) for (let c = s.c; c < c1; c++) if (/[A-Za-z]/.test(this.def.rows[r][c])) { this.dresser?.(a, c, r); yield; }
    for (const h of this.def.houses ?? []) if (h.c >= s.c && h.c < c1 && h.r >= s.r && h.r < r1) { this.raiser?.(a, h); yield; }
    const m = props.build(this.look.rim, 0.12);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    s.group = group;
    s.half = null;
    this.group.add(group);
  }
  private unmake(s: Section): void { for (const g of [s.group, s.half]) if (g) scrap(g); s.group = s.half = s.job = null; s.tall = []; }
  /** Adds something tall. It is drawn from its own foot, so it can duck. */
  raise(b: PropBuilder, x: number, y: number, z: number, w: number, h: number, d: number, kids: THREE.Object3D[] = []): void {
    const m = b.build(this.look.rim, 0.14);
    m.castShadow = m.receiveShadow = true;
    m.position.set(x, y, z);
    if (kids.length) m.add(...kids);
    this.group.add(m);
    this.into?.tall.push({ m, lo: [x - w / 2, y, z - d / 2], hi: [x + w / 2, y + h, z + d / 2], k: 1 });
  }
  /** Tall things between the camera and any of these points duck, and come back up when you have passed. */
  duck(eye: THREE.Vector3, to: readonly [number, number, number][], dt: number): void {
    for (const s of this.sections) for (const t of s.tall) {
      const want = to.some((p) => crosses(t, [eye.x, eye.y, eye.z], p)) ? 0 : 1;
      if (t.k === want) continue;
      t.k += Math.sign(want - t.k) * Math.min(Math.abs(want - t.k), dt * 5);
      t.m.scale.y = Math.max(0.01, t.k * t.k * (3 - 2 * t.k));
      t.m.visible = t.k > 0.02;
    }
  }

  /** How high the wall or the big prop on a tile stands, for the camera. */
  top(c: number, r: number): number {
    const g = this.grid;
    const k = g.kind(c, r);
    const flat = (a: number, d: number): boolean => ['wall', 'void'].includes(g.kind(a, d));
    // Walls between you and the camera are cut low, so nobody is ever hidden.
    if (k === 'wall') return this.theme === 'town' ? (this.def.rows[r][c] === '%' ? 1 : 1.1) : this.outdoors ? 0.7 : !flat(c, r - 1) || !flat(c - 1, r - 1) || !flat(c + 1, r - 1) ? 0.55 : this.look.high;
    if (k === 'void') return 0;
    const b = g.blockAt(c, r);
    if (b) return b.raft ? 0.2 : 1.7;
    return this.tall[this.def.solid?.includes(this.def.rows[r][c]) && !g.empty.has(this.def.rows[r][c]) ? this.def.rows[r][c] : ''] ?? 0;
  }

  /** What a tile of a town is paved with. Under a tree or a bench it is what lies next to it. */
  private pave(c: number, r: number): string {
    for (const [a, d] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const k = this.def.rows[r + d]?.[c + a]; if (k && PAVE[k]) return k; }
    return ',';
  }
  private shell(c0 = 0, r0 = 0, c1 = this.grid.w, r1 = this.grid.h): void {
    const g = this.grid;
    const b = this.props;
    const { floor: tone, wall, lamp, pipe } = this.look;
    const FLOOR: Stuff = this.theme === 'hall' ? [0.16, 0.05, 0, 0.15] : CONCRETE;
    const WALL: Stuff = this.theme === 'hall' ? [0.3, 0.05, 0, 0.1] : this.theme === 'ship' ? [0.6, 0.6, 0, 1] : CONCRETE;
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
      const k = g.kind(c, r);
      const x = c * TILE;
      const z = r * TILE;
      if (k === 'void') continue;
      if (this.theme === 'town' && k !== 'deep') {
        if (this.def.rows[r][c] === '%') continue;
        if (k === 'wall') { b.add(rbox(TILE + 0.06, 1.25, 1.5, 0.3), (c + r) % 2 ? '#5f7f46' : '#587842', [0.95, 0, 0, 0.6], { x, y: 0.55, z }); continue; }
        // flat, so a whole town of it costs next to nothing
        const p = this.pave(c, r);
        b.add(new THREE.PlaneGeometry(TILE, TILE), p === ',' ? PAVE[p][0] : PAVE[p][(c * 7 + r * 13) % 3], [0.85, 0, 0, p === ',' ? 0.3 : 0.7], { x, y: 0, z, rx: -Math.PI / 2 });
        // a kerb where the road starts
        if (p === ':') for (const [a, d] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (this.def.rows[r + d]?.[c + a] && this.pave(c + a, r + d) !== ':') b.add(rbox(a ? 0.18 : TILE, 0.14, d ? 0.18 : TILE, 0.03), '#e2dacc', [0.8, 0, 0, 0.6], { x: x + a, y: 0, z: z + d });
        continue;
      }
      if (k === 'wall') {
        const near = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, d]) => !['wall', 'void'].includes(g.kind(c + a, r + d)));
        if (!near) continue;
        const h = this.top(c, r);
        const open = h < 1;
        b.add(rbox(TILE, h + 2, TILE, 0.07), wall, WALL, { x, y: h / 2 - 1, z });
        if (!this.outdoors && !pipe && !open && !['wall', 'void'].includes(g.kind(c, r + 1)) && c % 3 === 0) b.add(rbox(1.1, 0.07, 0.08, 0.03), lamp, glow(this.theme === 'hall' ? 3 : 4), { x, y: Math.min(2.75, h - 0.3), z: z + 1.06 });
        if (!this.outdoors && pipe && !open && !['wall', 'void'].includes(g.kind(c, r + 1))) {
          b.add(cyl(0.11, 0.11, TILE, 10), '#8a5a32', STEEL, { x, y: 2.35, z: z + 1.12, rz: Math.PI / 2 }).add(cyl(0.07, 0.07, TILE, 8), '#5b6a5e', STEEL, { x, y: 2.05, z: z + 1.1, rz: Math.PI / 2 })
            .add(rbox(TILE, 0.22, 0.12, 0.04), '#6a665e', CONCRETE, { x, y: 0.12, z: z + 1.03 });
          if (c % 3 === 0) b.add(rbox(0.42, 0.16, 0.14, 0.04), lamp, glow(5), { x, y: 2.75, z: z + 1.08 });
        }
        if (this.outdoors) {
          // the south fence stays low, it stands between you and the camera
          const tall = r < g.h - 1;
          b.add(cyl(0.05, 0.05, tall ? 2.4 : 0.5, 8), '#5b626e', STEEL, { x, y: tall ? 1.5 : 0.9, z });
          if (r === 0) for (let i = 0; i < 5; i++) b.add(cyl(0.012, 0.012, TILE, 5, 0.003), '#8a93a1', STEEL, { x, y: 0.95 + i * 0.4, z, rz: Math.PI / 2 });
        }
        continue;
      }
      if (k === 'ramp') { b.add(rbox(TILE, 0.3, Math.hypot(TILE, g.deep), 0.03), '#5a564f', CONCRETE, { x, y: -g.deep / 2 - 0.15, z, rx: -Math.atan2(g.deep, TILE) }); continue; }
      const y = k === 'deep' ? -g.deep : 0;
      b.add(rbox(TILE, 0.4, TILE, 0.025), tone[(c * 7 + r * 13) % 3], (c * 5 + r * 3) % 4 === 0 || k === 'deep' ? (this.theme === 'hall' ? FLOOR : WET) : FLOOR, { x, y: y - 0.2, z });
      if (k === 'deep') for (const [a, d] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const n = g.kind(c + a, r + d);
        if (n === 'floor') {
          b.add(rbox(a ? 0.14 : TILE, g.deep, d ? 0.14 : TILE, 0.02), '#46433e', CONCRETE, { x: x + a * 1.02, y: -g.deep / 2 - 0.02, z: z + d * 1.02 });
          if (this.theme === 'town') b.add(rbox(a ? 0.45 : TILE, 0.2, d ? 0.45 : TILE, 0.07), '#b8ab9b', CONCRETE, { x: x + a * 1.2, y: 0.04, z: z + d * 1.2 });
          else b.add(rbox(a ? 0.16 : TILE, 0.03, d ? 0.16 : TILE, 0.01), '#c79a1c', PAINT, { x: x + a * 1.1, y: 0.012, z: z + d * 1.1 });
        }
      }
    }
  }

  /** A small painted sign on something. */
  label(text: string, x: number, y: number, z: number, color = '#ffc75a', w = 1.5): void { this.group.add(sign({ text, color, w, h: 0.36, box: true }, x, y, z, 1)); }
  addBlock(id: string, raft: boolean): void {
    const b = new PropBuilder();
    if (raft) {
      b.add(rbox(1.86, 0.5, 1.86, 0.08), '#8a6a3c', PAINT, { y: 0.25 });
      for (let i = 0; i < 5; i++) b.add(rbox(1.9, 0.1, 0.32, 0.03), '#a27f4a', PAINT, { y: 0.55, z: -0.74 + i * 0.37 });
      for (const x of [-0.6, 0.6]) b.add(cyl(0.2, 0.2, 1.8, 14), '#23516b', PAINT, { x, y: 0.2, rx: Math.PI / 2 });
    } else {
      b.add(rbox(1.72, 1.2, 1.72, 0.1), '#b5521f', PAINT, { y: 0.62 }).add(rbox(1.78, 0.16, 1.78, 0.05), '#2a2d33', STEEL, { y: 0.12 }).add(rbox(1.78, 0.16, 1.78, 0.05), '#2a2d33', STEEL, { y: 1.12 });
      for (const [x, z] of [[0, 0.87], [0, -0.87], [0.87, 0], [-0.87, 0]]) b.add(rbox(x ? 0.06 : 0.7, 0.12, z ? 0.06 : 0.7, 0.03), '#ffc75a', glow(0.8), { x, y: 0.72, z });
    }
    const m = b.build('#ffb06a', 0.35);
    m.castShadow = m.receiveShadow = true;
    this.group.add(m);
    this.blocks.set(id, m);
  }
  addGate(id: string): void {
    const p = this.grid.at(id);
    const b = new PropBuilder();
    for (let i = 0; i < 6; i++) b.add(cyl(0.06, 0.06, 2.2, 10), '#8a93a1', STEEL, { x: -0.8 + i * 0.32, y: 1.1 });
    for (const y of [0.35, 1.2, 2.1]) b.add(rbox(1.9, 0.14, 0.18, 0.04), '#c79a1c', PAINT, { y });
    const m = b.build('#ffb06a', 0.3);
    m.position.set(p.x, 0, p.z);
    m.castShadow = true;
    this.group.add(m);
    this.gates.set(id, m);
  }
  addPlate(id: string): void {
    const p = this.grid.at(id);
    this.props.add(rbox(1.8, 0.05, 1.8, 0.02), '#23262c', STEEL, { x: p.x, y: 0.015, z: p.z });
    const m = new PropBuilder().add(rbox(1.5, 0.14, 1.5, 0.05), '#ff8a2b', glow(0.9)).build('#ff8a2b', 0.2);
    m.position.set(p.x, 0.07, p.z);
    m.receiveShadow = true;
    this.group.add(m);
    this.plates.set(id, m);
  }

  finish(): void {
    if (this.def.sections) this.props.add(rbox(0.1, 0.1, 0.1, 0.01), '#000000', PAINT, { y: -5 });
    const m = this.props.build(this.look.rim, this.outdoors ? 0.16 : 0.1);
    m.castShadow = m.receiveShadow = true;
    this.group.add(m);
    const deep: Cell[] = [];
    for (let r = 0; r < this.grid.h; r++) for (let c = 0; c < this.grid.w; c++) if (['deep', 'ramp'].includes(this.grid.kind(c, r))) deep.push({ c, r });
    if (!deep.length) return;
    const rs = deep.map((d) => d.r);
    const cs = deep.map((d) => d.c);
    const tall = Math.max(...rs) - Math.min(...rs) + 1;
    const w = (Math.max(...cs) - Math.min(...cs) + 1) * TILE;
    this.ripple = ripple();
    this.ripple.repeat.set(w / 7, tall / 4);
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(w, TILE * tall), new THREE.MeshStandardMaterial({ color: '#0f4a52', roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.86, normalMap: this.ripple, normalScale: new THREE.Vector2(1.3, 1.3) }));
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.set(((Math.max(...cs) + Math.min(...cs)) / 2) * TILE, 0, ((Math.max(...rs) + Math.min(...rs)) / 2) * TILE);
    this.group.add(this.water);
    this.waterY = -0.14;
  }

  update(t: number, dt: number): void {
    const g = this.grid;
    if (this.water) {
      const want = g.high ? -0.14 : -g.deep + 0.07;
      this.waterY += Math.sign(want - this.waterY) * Math.min(Math.abs(want - this.waterY), dt * 1.1);
      this.water.position.y = this.waterY + Math.sin(t * 1.4) * 0.012;
      this.ripple!.offset.set(t * 0.035, Math.sin(t * 0.3) * 0.05);
    }
    for (const [id, m] of this.blocks) {
      const b = g.block(id);
      const y = b.raft ? Math.max(-g.deep, this.waterY - 0.46) : 0;
      m.position.x += (b.c * TILE - m.position.x) * Math.min(1, dt * 9);
      m.position.z += (b.r * TILE - m.position.z) * Math.min(1, dt * 9);
      m.position.y = y + (b.raft && g.high ? Math.sin(t * 1.4 + 1) * 0.015 : 0);
    }
    for (const [id, m] of this.gates) m.position.y += ((g.opened.has(id) ? 2.05 : 0) * -1 - m.position.y) * Math.min(1, dt * 2.6);
    for (const [id, m] of this.plates) m.position.y += ((g.down.has(id) ? 0.02 : 0.08) - m.position.y) * Math.min(1, dt * 12);
  }
  /** True once the water has settled. */
  get still(): boolean { return !this.water || Math.abs(this.waterY - (this.grid.high ? -0.14 : -this.grid.deep + 0.07)) < 0.05; }
  settle(): void {
    if (this.water) this.waterY = this.grid.high ? -0.14 : -this.grid.deep + 0.07;
    for (const [id, m] of this.blocks) { const b = this.grid.block(id); m.position.set(b.c * TILE, 0, b.r * TILE); }
    for (const [id, m] of this.gates) m.position.y = this.grid.opened.has(id) ? -2.05 : 0;
  }
  dispose(): void {
    for (const s of this.sections) this.unmake(s);
    scrap(this.group);
  }
}
/** Takes something away and gives its memory back, with the pictures that were made for its signs. */
function scrap(g: THREE.Object3D): void {
  g.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat() as THREE.Material[]) {
      if (o.userData.own) (m as THREE.MeshBasicMaterial).map?.dispose();
      m.dispose();
    }
  });
  g.removeFromParent();
}
/** Does the line between two points go through the box around something tall? */
function crosses(t: Tall, a: readonly number[], b: readonly number[]): boolean {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 3; i++) {
    const d = b[i] - a[i];
    const pad = i === 1 ? 0.2 : 0.35;
    if (Math.abs(d) < 1e-6) { if (a[i] < t.lo[i] - pad || a[i] > t.hi[i] + pad) return false; continue; }
    const p = (t.lo[i] - pad - a[i]) / d;
    const q = (t.hi[i] + pad - a[i]) / d;
    lo = Math.max(lo, Math.min(p, q));
    hi = Math.min(hi, Math.max(p, q));
  }
  return lo < hi;
}
