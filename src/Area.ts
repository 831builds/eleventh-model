import * as THREE from 'three';
import { cyl, E, ripple, glow, PAINT, PropBuilder, rbox, sign, STEEL, type Stuff } from './engine';
import { CLUTTER, dice, HANGS, LOOSE, skinName } from './clutter';
import { SKINS, base, floorMat, lightOn, linkMat, Painter, paveMat, shade, wallMat, type Ground, type Skin } from './look';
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
const PAVE: Record<string, string[]> = { '.': ['#a89d8e', '#a4998a', '#aca193'], ',': ['#5f7d38', '#5f7d38', '#5f7d38'], ':': ['#55524f', '#55524f', '#55524f'], _: ['#b07a58', '#ab7553', '#b57f5d'], '-': ['#a58a62', '#a58a62', '#a58a62'] };
const LAID: Record<string, Ground> = { '.': 'tiles', ',': 'grass', ':': 'asphalt', _: 'pavers', '-': 'gravel' };

/** Something tall that turns see-through when it stands between you and the camera. It never moves or folds. The box is in world metres. `k` is how solid it is, `rest` how long nothing has been behind it. */
export interface Tall { m: THREE.Mesh; lo: [number, number, number]; hi: [number, number, number]; k: number; rest: number; veil?: THREE.Mesh }
/** How much is left of something you look through. */
const GHOST = 0.3;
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
  private readonly tops = new Map<number, number>();
  /** Tall things in a place that is built in one go. */
  readonly tall: Tall[] = [];
  /** Paint that belongs to this place alone. */
  painting: ((p: Painter) => void) | null = null;
  private floorB = new PropBuilder();
  private wallB = new PropBuilder();
  private linkB = new PropBuilder();
  private links = 0;
  private lamps: THREE.Texture | null = null;

  /** The builder for one kind of ground, while a section is being made. */
  private soil?: (p: string) => PropBuilder;
  readonly look: (typeof LOOK)[Theme];
  constructor(readonly def: GridDef, private outdoors: boolean, readonly theme: Theme = outdoors ? 'street' : 'tunnel', private high: Record<string, number> = TALL, readonly skin: Skin | null = null) {
    this.look = LOOK[theme];
    this.grid = new Grid(def);
    if (skin) this.skinned();
    else if (def.sections) for (let r = 0; r < this.grid.h; r += SIDE) for (let c = 0; c < this.grid.w; c += SIDE) this.sections.push({ c, r, group: null, tall: [], job: null, half: null });
    else this.shell();
  }

  /** Floor, walls and fences of a place with a skin. Their pictures go on in `finish`, when everything stands where it stands. */
  private skinned(): void {
    const g = this.grid;
    const s = this.skin!;
    const b = this.props;
    const D = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const solid = (c: number, r: number): boolean => ['wall', 'void'].includes(g.kind(c, r));
    const fence = s.wall === 'fence';
    const NONE: Stuff = [1, 0, 0, 0];
    this.shell(0, 0, g.w, g.h, true);
    for (let r = 0; r < g.h; r++) for (let c = 0; c < g.w; c++) {
      const k = g.kind(c, r);
      const x = c * TILE;
      const z = r * TILE;
      if (k === 'floor' || (k === 'wall' && fence)) this.floorB.add(new THREE.PlaneGeometry(TILE, TILE), '#ffffff', NONE, { x, z, rx: -Math.PI / 2 });
      if (k !== 'wall') continue;
      const near = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, d]) => !solid(c + a, r + d));
      if (!near) continue;
      if (fence) {
        // a wire fence on a low kerb, from the middle of one tile to the middle of the next
        const high = r === g.h - 1 ? 1 : 2.1;
        b.add(cyl(0.05, 0.05, high + 0.25, 8), s.trim, STEEL, { x, y: high / 2 + 0.12, z }).add(cyl(0.075, 0.02, 0.08, 8), s.trim, STEEL, { x, y: high + 0.28, z });
        for (const [a, d] of [[1, 0], [0, 1]]) {
          if (g.kind(c + a, r + d) !== 'wall' || (solid(c + a + d, r + d + a) && solid(c + d, r + a) && c + d < g.w && r + a < g.h)) continue;
          const y = Math.min(high, r + d === g.h - 1 ? 1 : 2.1);
          this.linkB.add(new THREE.PlaneGeometry(TILE, y), '#ffffff', NONE, { x: x + a, y: y / 2 + 0.2, z: z + d, ry: d ? Math.PI / 2 : 0 });
          this.links++;
          b.add(cyl(0.028, 0.028, TILE, 6, 0.004), s.trim, STEEL, { x: x + a, y: y + 0.2, z: z + d, ...(d ? { rx: Math.PI / 2 } : { rz: Math.PI / 2 }) })
            .add(new THREE.BoxGeometry(a ? TILE : 0.26, 0.24, d ? TILE : 0.26), s.cap, [0.9, 0, 0, 0.9], { x: x + a, y: 0.12, z: z + d });
          if (r === 0 && a) for (let i = 0; i < 2; i++) b.add(cyl(0.012, 0.012, TILE, 5, 0.003), s.trim, STEEL, { x: x + a, y: y + 0.38 + i * 0.16, z: z + 0.08 * i, rz: Math.PI / 2 });
        }
        continue;
      }
      const h = this.top(c, r);
      for (const [i, [a, d]] of D.entries()) {
        const q = g.kind(c + a, r + d);
        const n = q === 'wall' ? this.top(c + a, r + d) : q === 'void' ? h : 0;
        if (n >= h - 0.01) continue;
        this.wallB.add(new THREE.PlaneGeometry(TILE, h - n), s.tint, NONE, { x: x + a, y: (h + n) / 2, z: z + d, ry: (i * Math.PI) / 2 });
        // a bright edge along the cut, so you can read where the wall runs
        b.add(new THREE.BoxGeometry(a ? 0.1 : TILE, 0.05, d ? 0.1 : TILE), s.trim, [0.6, 0, 0, 0.3], { x: x + a * 0.95, y: h + 0.01, z: z + d * 0.95 });
      }
      b.add(new THREE.PlaneGeometry(TILE, TILE), s.top ?? '#050608', [1, 0, 0, 0], { x, y: h, z, rx: -Math.PI / 2 });
    }
  }
  /** Things on the walls, and loose things on the ground beside them. */
  private hang(): void {
    const g = this.grid;
    const name = skinName(this.skin!, SKINS);
    const free = (c: number, r: number): boolean => this.def.rows[r]?.[c] === '.' && !g.taken(c, r);
    const h = HANGS[name];
    let n = 0;
    if (h) for (let r = 0; r < g.h - 1; r++) for (let c = 0; c < g.w; c++) {
      if (g.kind(c, r) !== 'wall' || g.kind(c, r + 1) !== 'floor' || this.top(c, r) < 1) continue;
      const at = { c, r };
      for (const f of h.all) f(this.props, this, c * TILE, r * TILE + 1, at);
      n++;
      if (g.passable(c, r + 1)) h.some[(n + r * 3) % h.some.length](this.props, this, c * TILE, r * TILE + 1, at);
    }
    for (const [what, k] of LOOSE[name] ?? []) for (let r = 1; r < g.h - 1; r++) for (let c = 1; c < g.w - 1; c++) {
      if (!free(c, r)) continue;
      const side = [[0, -1], [-1, 0], [1, 0], [0, 1]].find(([a, d]) => !g.passable(c + a, r + d));
      if (!side || dice(c, r, what.length) > k) continue;
      CLUTTER[what](this.props, this, c * TILE + side[0] * 0.55, r * TILE + side[1] * 0.55, { c, r, first: true });
    }
  }
  /** Paints the floor and the light, now that everything has its place. */
  private paint(): void {
    const s = this.skin!;
    const g = this.grid;
    this.hang();
    const p = new Painter(g, s);
    const solid = (c: number, r: number): number => { const ch = this.def.rows[r][c]; return g.taken(c, r) || (this.def.solid?.includes(ch) && !g.empty.has(ch) && !g.folk.has(ch)) ? 1 : 0; };
    base(p);
    this.painting?.(p);
    shade(p, solid);
    this.group.traverse((o) => { const q = o.userData.halo as [number, string] | undefined; if (!q) return; const v = new THREE.Vector3(); o.updateWorldMatrix(true, false); o.getWorldPosition(v); if (v.y < q[0] / 2) o.scale.setScalar(Math.max(0.3, (v.y * 1.9) / q[0])); /* a glow never sinks into the floor */ const c = new THREE.Color(q[1]); const m = Math.max(c.r, c.g, c.b); c.multiplyScalar(1 / m); p.light(v.x, v.z, 1.6 + q[0] * 1.15, `#${c.getHexString()}`, 0.75); });
    const put = (b: PropBuilder, m: THREE.Material, shadow = true): THREE.Mesh => { const k = b.build('#000000', 0); (k.material as THREE.Material).dispose(); k.material = m; k.receiveShadow = shadow; this.group.add(k); return k; };
    put(this.floorB, floorMat(p));
    if (s.wall !== 'fence') put(this.wallB, wallMat(s)).castShadow = true;
    if (this.links) { const m = linkMat(); m.map!.repeat.set(6, 6); put(this.linkB, m); }
    if (s.out) { const q = new THREE.Mesh(new THREE.PlaneGeometry(p.W + 90, p.H + 90), new THREE.MeshStandardMaterial({ color: s.out, roughness: 0.7 })); q.rotation.x = -Math.PI / 2; q.position.set(p.W / 2 - 1, -0.04, p.H / 2 - 1); q.receiveShadow = true; this.group.add(q); }
    this.lamps = E.kit.texture(p.l.canvas, true, false);
    this.shine();
  }
  /** The painted light of this place is on. */
  shine(): void { if (this.skin) lightOn(this.lamps, [-1, -1, this.grid.w * TILE, this.grid.h * TILE], this.skin.lit); }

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
    const soils = new Map<string, PropBuilder>();
    const soil = (p: string): PropBuilder => { let q = soils.get(p); if (!q) soils.set(p, (q = new PropBuilder())); return q; };
    const a = Object.create(this, { group: { value: group }, props: { value: props }, into: { value: s }, soil: { value: soil } }) as Area;
    const c1 = Math.min(g.w, s.c + SIDE);
    const r1 = Math.min(g.h, s.r + SIDE);
    for (let r = s.r; r < r1; r++) { a.shell(s.c, r, c1, r + 1); yield; }
    for (let r = s.r; r < r1; r++) for (let c = s.c; c < c1; c++) if (/[A-Za-z]/.test(this.def.rows[r][c])) { this.dresser?.(a, c, r); yield; }
    for (const h of this.def.houses ?? []) if (h.c >= s.c && h.c < c1 && h.r >= s.r && h.r < r1) { this.raiser?.(a, h); yield; }
    const m = props.build(this.look.rim, 0.12);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    for (const [p, b] of soils) { const q = b.build('#000000', 0); (q.material as THREE.Material).dispose(); q.material = paveMat(LAID[p]); q.receiveShadow = true; q.userData.kept = true; group.add(q); }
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
    (this.into?.tall ?? this.tall).push({ m, lo: [x - w / 2, y, z - d / 2], hi: [x + w / 2, y + h, z + d / 2], k: 1, rest: 9 });
  }
  /** One prop. A low one becomes part of the big mesh; a tall one stays by itself, so it can duck. */
  prop(f: (b: PropBuilder, a: Area) => void, over = 9): void {
    const b = new PropBuilder();
    const group = new THREE.Group();
    f(b, Object.create(this, { group: { value: group }, props: { value: b } }) as Area);
    const list = (b as unknown as { list: THREE.BufferGeometry[] }).list;
    const lo: [number, number, number] = [1e9, 0, 1e9];
    const hi: [number, number, number] = [-1e9, 0, -1e9];
    for (const g of list) { g.computeBoundingBox(); const q = g.boundingBox!; lo[0] = Math.min(lo[0], q.min.x); lo[2] = Math.min(lo[2], q.min.z); hi[0] = Math.max(hi[0], q.max.x); hi[1] = Math.max(hi[1], q.max.y); hi[2] = Math.max(hi[2], q.max.z); }
    const kids = [...group.children];
    if (!list.length) { if (kids.length) this.group.add(...kids); return; }
    const g = this.grid;
    const [a, z] = [g.of(lo[0] + 0.7, lo[2] + 0.7), g.of(hi[0] - 0.7, hi[2] - 0.7)];
    for (let r = a.r; r <= z.r; r++) for (let c = a.c; c <= z.c; c++) if (!['wall', 'void'].includes(g.kind(c, r)) && !g.passable(c, r)) this.tops.set(r * g.w + c, Math.max(this.tops.get(r * g.w + c) ?? 0, Math.min(over, hi[1] < 1.65 ? hi[1] : 0.45)));
    if (hi[1] < 1.65 || this.sections.length) {
      (this.props as unknown as { list: THREE.BufferGeometry[] }).list.push(...list);
      if (kids.length) this.group.add(...kids);
      return;
    }
    const m = this.plain(b.build(this.look.rim, 0.12));
    m.castShadow = m.receiveShadow = true;
    for (const q of kids) (q.userData.halo ? this.group : m).add(q);
    this.group.add(m);
    this.tall.push({ m, lo, hi, k: 1, rest: 9 });
  }
  private plain(m: THREE.Mesh): THREE.Mesh {
    return m;
  }
  /** Tall things between the camera and any of these points fade, and come back a moment after you have passed. */
  duck(eye: THREE.Vector3, to: readonly [number, number, number][], dt: number): void {
    for (const l of [this.tall, ...this.sections.map((s) => s.tall)]) for (const t of l) {
      // what you are looking at is never in the way of itself
      const want = to.some((p) => !(p[0] > t.lo[0] - 0.1 && p[0] < t.hi[0] + 0.1 && p[2] > t.lo[2] - 0.1 && p[2] < t.hi[2] + 0.1) && crosses(t, [eye.x, eye.y, eye.z], p)) ? 0 : 1;
      t.rest = want ? t.rest + dt : 0;
      // not solid again at once: walking past a row of trees would make them blink
      if (t.k === want || (want && t.k < 1 && t.rest < 0.3)) continue;
      t.k += Math.sign(want - t.k) * Math.min(Math.abs(want - t.k), dt * (want ? 2.4 : 4.5));
      fade(t);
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
    // how tall it really is; what ducks is as good as low
    const real = this.tops.get(r * g.w + c);
    if (real !== undefined && !g.folk.has(this.def.rows[r][c])) return real;
    if (g.taken(c, r)) return 0.9;
    return this.high[this.def.solid?.includes(this.def.rows[r][c]) && !g.empty.has(this.def.rows[r][c]) ? this.def.rows[r][c] : ''] ?? 0;
  }

  /** What a tile of a town is paved with. Under a tree or a bench it is what lies next to it. */
  private pave(c: number, r: number): string {
    for (const [a, d] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const k = this.def.rows[r + d]?.[c + a]; if (k && PAVE[k]) return k; }
    return ',';
  }
  private shell(c0 = 0, r0 = 0, c1 = this.grid.w, r1 = this.grid.h, deep = false): void {
    const g = this.grid;
    const b = this.props;
    const { floor: tone, wall, lamp, pipe } = this.look;
    const FLOOR: Stuff = this.theme === 'hall' ? [0.16, 0.05, 0, 0.15] : CONCRETE;
    const WALL: Stuff = this.theme === 'hall' ? [0.3, 0.05, 0, 0.1] : this.theme === 'ship' ? [0.6, 0.6, 0, 1] : CONCRETE;
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
      const k = g.kind(c, r);
      const x = c * TILE;
      const z = r * TILE;
      if (k === 'void' || (deep && !['deep', 'ramp'].includes(k))) continue;
      if (this.theme === 'town' && k !== 'deep') {
        if (this.def.rows[r][c] === '%') continue;
        if (k === 'wall') { b.add(rbox(TILE + 0.06, 1.25, 1.5, 0.3), (c + r) % 2 ? '#5f7f46' : '#587842', [0.95, 0, 0, 0.6], { x, y: 0.55, z }); continue; }
        // flat, so a whole town of it costs next to nothing
        const p = this.pave(c, r);
        (this.soil?.(p) ?? b).add(new THREE.PlaneGeometry(TILE, TILE), p === ',' ? PAVE[p][0] : PAVE[p][(c * 7 + r * 13) % 3], [0.85, 0, 0, p === ',' ? 0.3 : 0.7], { x, y: 0, z, rx: -Math.PI / 2 });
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
    // a steel plate with a lit edge and two feet on it, so you know what it wants
    const q = new PropBuilder().add(rbox(1.5, 0.14, 1.5, 0.05), '#6a5230', [0.5, 0.5, 0, 0.8]);
    for (const [x, z, w, d] of [[0, 0.68, 1.42, 0.07], [0, -0.68, 1.42, 0.07], [0.68, 0, 0.07, 1.42], [-0.68, 0, 0.07, 1.42]]) q.add(rbox(w, 0.03, d, 0.01), '#ffa63a', glow(2.2), { x, y: 0.075, z });
    for (const s of [-1, 1]) q.add(cyl(0.12, 0.12, 0.02, 16, 0.004), '#ffc75a', glow(0.7), { x: s * 0.2, y: 0.08, z: -0.12, sz: 1.7 }).add(cyl(0.09, 0.09, 0.02, 14, 0.004), '#ffc75a', glow(0.7), { x: s * 0.2, y: 0.08, z: 0.24 });
    const m = q.build('#ff8a2b', 0.12);
    m.position.set(p.x, 0.07, p.z);
    m.receiveShadow = true;
    this.group.add(m);
    this.plates.set(id, m);
  }

  finish(): void {
    if (this.def.sections) this.props.add(rbox(0.1, 0.1, 0.1, 0.01), '#000000', PAINT, { y: -5 });
    if (this.skin) this.paint();
    const m = this.plain(this.props.build(this.look.rim, this.outdoors ? 0.16 : 0.1));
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
    if (this.skin) lightOn(null, [0, 0, 1, 1], 0);
    this.lamps?.dispose();
    scrap(this.group);
  }
}
/** Takes something away and gives its memory back, with the pictures that were made for its signs. */
function scrap(g: THREE.Object3D): void {
  g.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    if (o.userData.kept) return;
    for (const m of [o.material].flat() as THREE.Material[]) {
      if (o.userData.own) (m as THREE.MeshBasicMaterial).map?.dispose();
      for (const t of (m.userData.own ?? []) as THREE.Texture[]) t.dispose();
      m.dispose();
    }
  });
  g.removeFromParent();
}
/** Does the line between two points go through the box around something tall? */
/** Shows something as solid as its `k` says. While it is see-through, an invisible copy is drawn first, so you look through its skin once and not through every board inside it. */
function fade(t: Tall): void {
  const solid = t.k >= 1;
  const a = GHOST + (1 - GHOST) * t.k * t.k * (3 - 2 * t.k);
  if (!solid && !t.veil) {
    t.veil = new THREE.Mesh(t.m.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }));
    t.veil.renderOrder = 4;
    t.m.add(t.veil);
  }
  if (t.veil) t.veil.visible = !solid;
  t.m.traverse((o) => {
    if (o === t.veil || !(o instanceof THREE.Mesh)) return;
    o.renderOrder = solid ? 0 : 5;
    for (const q of [o.material].flat() as (THREE.Material & { opacity: number })[]) {
      if (q.userData.full === undefined) { q.userData.full = q.opacity; q.userData.clear = q.transparent; }
      const clear = !solid || q.userData.clear;
      if (q.transparent !== clear) { q.transparent = clear; q.needsUpdate = true; }
      q.opacity = q.userData.full * a;
    }
  });
}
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
  // somebody leaning on the front of a house is not behind it: it has to come between, well before you get to them
  return lo < hi && (1 - lo) * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > 0.85;
}
