/** Where you can walk. No graphics here, so tests can solve the puzzles on their own. */
export const TILE = 2;
export type Kind = 'void' | 'wall' | 'floor' | 'deep' | 'ramp';
export interface Cell { c: number; r: number }
export interface Block extends Cell { id: string; raft: boolean }
export interface GridDef {
  /** `#` wall, `.` floor, `~` channel, `^` ramp down to the north, space nothing. Letters are floor with a name. */
  rows: string[];
  /** Letters that stand in the channel. */
  deep?: string;
  /** Letters nobody can walk through. */
  solid?: string;
  blocks?: { id: string; raft?: boolean }[];
  gates?: string;
  /** Names for places, when a big map runs out of letters. */
  marks?: Record<string, [c: number, r: number]>;
  /** Buildings. They stand on `%` tiles. */
  houses?: House[];
  /** Things that are only there to look at: what, where, and `flat` when you can walk over it, `w` and `h` when it is more than one tile. */
  more?: More[];
  /** A big place: built in sections, and only the ones near you exist. */
  sections?: boolean;
}
export type More = [prop: string, c: number, r: number, o?: Record<string, any>];
export interface House { c: number; r: number; w: number; h: number; /** The colour of the front door. */ door?: string; front?: 'S' | 'N'; kind?: 'home' | 'shop' | 'hall' | 'works'; wall?: string; roof?: string; trim?: string; text?: string; floors?: number }

export class Grid {
  readonly w: number;
  readonly h: number;
  readonly deep = 1.6;
  /** Water up or down. */
  high = true;
  readonly opened = new Set<string>();
  readonly down = new Set<string>();
  /** Solid letters with nobody there right now: somebody comes later, or has left. You can walk through. */
  readonly empty = new Set<string>();
  /** Somebody stands on this letter. To walk past they are as wide as a person, not as wide as the tile. Paths and boxes still go round. */
  private readonly full = new Set<number>();
  readonly folk = new Map<string, { x: number; z: number; r: number }>();
  /** Tiles where somebody stands whose place is a name and not a letter. */
  readonly stood = new Map<string, number>();
  readonly blocks: Block[];
  private readonly names = new Map<string, Cell>();

  private readonly def: GridDef;

  constructor(def: GridDef) {
    this.def = def;
    this.h = def.rows.length;
    this.w = Math.max(...def.rows.map((r) => r.length));
    def.rows.forEach((row, r) => [...row].forEach((ch, c) => { if (/[A-Za-z]/.test(ch) && !this.names.has(ch)) this.names.set(ch, { c, r }); }));
    for (const [, c, r, o] of def.more ?? []) if (!o?.flat) for (let y = 0; y < (o?.h ?? 1); y++) for (let x = 0; x < (o?.w ?? 1); x++) this.full.add((r + y) * this.w + c + x);
    for (const [id, [c, r]] of Object.entries(def.marks ?? {})) this.names.set(id, { c, r });
    this.blocks = (def.blocks ?? []).map((b) => ({ id: b.id, raft: !!b.raft, ...this.cell(b.id) }));
  }
  private ch(c: number, r: number): string { return this.def.rows[r]?.[c] ?? ' '; }
  cell(id: string): Cell {
    const p = this.names.get(id);
    if (!p) throw new Error(`No place ${id}`);
    return { ...p };
  }
  at(id: string): { x: number; z: number } { const p = this.cell(id); return { x: p.c * TILE, z: p.r * TILE }; }
  of(x: number, z: number): Cell { return { c: Math.round(x / TILE), r: Math.round(z / TILE) }; }
  kind(c: number, r: number): Kind {
    const k = this.ch(c, r);
    if (k === ' ') return 'void';
    if (k === '#' || k === '%') return 'wall';
    if (k === '~' || this.def.deep?.includes(k)) return 'deep';
    return k === '^' ? 'ramp' : 'floor';
  }
  block(id: string): Block { return this.blocks.find((b) => b.id === id)!; }
  blockAt(c: number, r: number): Block | undefined { return this.blocks.find((b) => b.c === c && b.r === r); }
  resetBlock(id: string): void { Object.assign(this.block(id), this.cell(id)); }

  passable(c: number, r: number): boolean {
    const k = this.kind(c, r);
    if (k === 'void' || k === 'wall' || this.full.has(r * this.w + c) || (this.stood.size && [...this.stood.values()].includes(r * this.w + c))) return false;
    const ch = this.ch(c, r);
    if (this.def.solid?.includes(ch) && !this.empty.has(ch)) return false;
    if (this.def.gates?.includes(ch) && !this.opened.has(ch)) return false;
    const b = this.blockAt(c, r);
    if (b) return b.raft && this.high;
    return !(this.high && (k === 'deep' || k === 'ramp'));
  }
  /** Ground height at a point. */
  height(x: number, z: number): number {
    const { c, r } = this.of(x, z);
    const k = this.kind(c, r);
    if (k === 'deep') return this.high && this.blockAt(c, r) ? 0 : -this.deep;
    if (k === 'ramp') return -this.deep * Math.max(0, Math.min(1, ((r + 0.5) * TILE - z) / TILE));
    return 0;
  }
  /** Free, or only somebody standing on it. */
  /** Something that is only there to look at stands here. */
  taken(c: number, r: number): boolean { return this.full.has(r * this.w + c); }
  roomy(c: number, r: number): boolean { return this.passable(c, r) || ((this.folk.has(this.ch(c, r)) || [...this.stood.values()].includes(r * this.w + c)) && !this.full.has(r * this.w + c) && !this.blockAt(c, r) && this.kind(c, r) === 'floor'); }
  /** Can someone standing at height `y` be here? */
  fits(x: number, z: number, y: number, rad = 0.42): boolean {
    for (const dx of [-rad, rad]) for (const dz of [-rad, rad]) {
      const p = this.of(x + dx, z + dz);
      if (!this.roomy(p.c, p.r) || Math.abs(this.height(x + dx, z + dz) - y) > 0.55) return false;
    }
    for (const f of this.folk.values()) if (Math.hypot(f.x - x, f.z - z) < f.r + rad) return false;
    return true;
  }
  /** Can you step from one tile to the next? */
  step(a: Cell, b: Cell): boolean {
    if (!this.passable(b.c, b.r)) return false;
    const e = 0.02;
    const mx = ((a.c + b.c) / 2) * TILE;
    const mz = ((a.r + b.r) / 2) * TILE;
    const dx = (b.c - a.c) * e;
    const dz = (b.r - a.r) * e;
    if (this.kind(b.c, b.r) === 'ramp' && a.c !== b.c) return false;
    if (this.kind(a.c, a.r) === 'ramp' && a.c !== b.c) return false;
    return Math.abs(this.height(mx - dx, mz - dz) - this.height(mx + dx, mz + dz)) < 0.3;
  }
  path(from: Cell, to: Cell): Cell[] | null {
    // right up against somebody counts as standing next to them
    if (!this.passable(to.c, to.r) && this.roomy(to.c, to.r)) to = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, d]) => ({ c: to.c + a, r: to.r + d })).find((p) => this.passable(p.c, p.r)) ?? to;
    const key = (p: Cell): number => p.r * this.w + p.c;
    const prev = new Map<number, Cell | null>([[key(from), null]]);
    const q = [from];
    for (let p = q.shift(); p; p = q.shift()) {
      if (p.c === to.c && p.r === to.r) {
        const out: Cell[] = [];
        for (let n: Cell | null = p; n; n = prev.get(key(n)) ?? null) out.unshift(n);
        return out;
      }
      for (const [a, d] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        const n = { c: p.c + a, r: p.r + d };
        if (!prev.has(key(n)) && this.step(p, n)) { prev.set(key(n), p); q.push(n); }
      }
    }
    return null;
  }
  /** Moves a block one tile, with the person holding it. Returns where that person ends up, or null if something is in the way. */
  shove(id: string, who: Cell, dc: number, dr: number): Cell | null {
    const b = this.block(id);
    if (b.raft && this.high) return null;
    const to = { c: b.c + dc, r: b.r + dr };
    const me = { c: who.c + dc, r: who.r + dr };
    const same = (p: Cell, q: Cell): boolean => p.c === q.c && p.r === q.r;
    const ok = (p: Cell): boolean => this.kind(p.c, p.r) === this.kind(b.c, b.r) && (same(p, b) || this.passable(p.c, p.r));
    if (same(to, who)) { // pulling
      if (!ok(me)) return null;
    } else if (!ok(to)) return null;
    b.c = to.c;
    b.r = to.r;
    return me;
  }
}
