/** What a chapter is written with. Every part of a chapter is a map, a cast and a script; the script calls the things in
 *  here. Whatever changes the world goes through the story's log first, so two phones always do the same in the same order. */
import * as THREE from 'three';
import { $, btn, cyl, E, glow, halo, PAINT, PropBuilder, rbox, ring, STEEL, type FightDef, type Rig } from '../engine';
import { TILE, type Cell, type GridDef } from '../Grid';
import type { Line } from '../lines';
import type { Story } from '../Story';
import { Walker } from '../Walker';
import type { Theme } from '../Area';
import { CAST } from '../cast';
import { PROPS } from '../props';

export interface PartDef {
  id: string;
  chapter: number;
  /** The name of the place, for saves and the corner of the screen. */
  where: string;
  theme: Theme;
  map: GridDef;
  /** Which letter is which prop, and who stands where. */
  props?: Record<string, string | [string, Record<string, unknown>]>;
  people?: Record<string, [who: string, opts?: { sit?: number; face?: number; y?: number }]>;
  /** Song while walking, and how much of the band plays. */
  music: string;
  lively?: number;
  rain?: boolean;
  /** For level select: what the squad has by now. */
  try: { lvl: number; xp: number; kits: number; text: string };
  /** After half a minute of nothing, a nudge. */
  help?: (t: Tale) => string;
  play: (t: Tale) => Promise<void>;
}

interface Prowler { id: string; rig: Rig; way: { x: number; z: number }[]; leg: number; k: number; speed: number; kinds: string[]; wait: number; more: Rig[] }
type Handler = (by: Walker) => Promise<void> | void;
export interface Bout { name: string; foes: string[]; who: string; text: string; music?: string; place?: string; before?: readonly Line[]; level?: number }

export class Tale {
  private on = new Map<string, Handler>();
  private zones: { id: string; hit: (c: Cell) => boolean }[] = [];
  private prowlers: Prowler[] = [];
  private groups: { plates: string[]; gate: string }[] = [];
  private fences = new Map<string, THREE.Object3D[]>();
  private levers = new Map<string, { m: THREE.Object3D; on: boolean }>();
  private marks: Record<string, string> = {};
  private aim = '';
  people = new Map<string, Walker>();
  constructor(readonly s: Story, readonly def: PartDef) {}

  /* ---- the world remembers ---- */
  has(f: string): boolean { return this.s.save.seen.includes(f); }
  set(f: string): void { this.s.count(f); }
  get kits(): number { return this.s.save.kits; }
  kit(): void { this.s.kit(); }
  get grid(): NonNullable<Story['area']>['grid'] { return this.s.area!.grid; }
  /** Batteries are what people pay with. */
  get cells(): number { return Number(this.s.save.seen.find((f) => f.startsWith('cells:'))?.slice(6) ?? 0); }
  pay(n: number): boolean {
    const have = this.cells;
    if (have + n < 0) return false;
    this.s.keep({ seen: [...this.s.save.seen.filter((f) => !f.startsWith('cells:')), `cells:${have + n}`] });
    void this.s.flashHint(n > 0 ? `+${n} ${n === 1 ? 'battery' : 'batteries'}. You have ${have + n}` : `${-n} ${n === -1 ? 'battery' : 'batteries'} paid. ${have + n} left`);
    return true;
  }

  /* ---- setting up ---- */
  async open(from = 'S', face = Math.PI): Promise<void> {
    const { s, def } = this;
    s.dark.classList.add('on');
    await s.wait(0.4);
    s.stage(this);
    const c = this.grid.cell(from);
    const [one, two] = s.duo();
    s.put(one, c.c, c.r, face);
    const by = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, d]) => ({ c: c.c + a, r: c.r + d })).find((p) => this.grid.step(c, p)) ?? c;
    s.put(two, by.c, by.r, face);
    s.area!.settle();
    E.app.snd.play(def.music);
    E.app.snd.intensity = def.lively ?? 0;
    s.weather(def.rain ? 0.05 : 0.008);
    s.follow(true);
    s.dark.classList.remove('on');
    await s.wait(0.6);
  }
  /** Called by the story while it builds the place. */
  dress(): void {
    const { s, def } = this;
    const a = s.area!;
    const rows = def.map.rows;
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      const p = def.props?.[ch];
      if (!p) return;
      const [name, o] = typeof p === 'string' ? [p, {}] : p;
      const f = PROPS[name];
      if (!f) throw new Error(`No prop ${name}`);
      f(a.props, a, c * TILE, r * TILE, { ...o, c, r, first: this.grid.cell(ch).c === c && this.grid.cell(ch).r === r });
    }));
    for (const [ch, [who, o]] of Object.entries(def.people ?? {})) this.person(ch, who, o);
  }
  person(at: string, who: string, o: { sit?: number; face?: number; y?: number } = {}): Walker {
    const p = this.grid.at(at);
    const w = new Walker(CAST[who].rig!());
    if (o.sit !== undefined) w.sit = true;
    w.place(p.x, o.y ?? o.sit ?? 0, p.z, o.face ?? 0);
    this.people.set(who, w);
    this.s.extras.push(w);
    E.app.stage.scene.add(w.rig.root);
    return w;
  }
  gone(who: string): void {
    const w = this.people.get(who);
    if (!w) return;
    this.people.delete(who);
    this.s.extras = this.s.extras.filter((e) => e !== w);
    w.rig.dispose();
  }

  /* ---- things to do ---- */
  /** Something that happens when one of you uses a place. */
  spot(at: string, label: string, f: Handler, o: { id?: string; when?: () => boolean; reach?: number; top?: number; x?: number; z?: number } = {}): void {
    const id = o.id ?? at;
    const p = this.grid.at(at);
    this.on.set(id, f);
    this.s.spots.push({ id, x: p.x + (o.x ?? 0), z: p.z + (o.z ?? 0), reach: o.reach ?? 2.6, top: o.top, label, when: o.when, run: () => this.s.go(id), goal: () => this.aim === id && (o.when?.() ?? true) });
  }
  /** Something to read or somebody to talk to. If your friend is far away they don't have to listen. */
  look(at: string, label: string, lines: readonly Line[] | (() => readonly Line[]), o: { id?: string; when?: () => boolean; reach?: number; top?: number; then?: () => void } = {}): void {
    const id = o.id ?? at;
    const p = this.grid.at(at);
    this.s.spots.push({ id, ...p, reach: o.reach ?? 2.6, top: o.top, label, when: o.when, run: this.s.words(id, () => (typeof lines === 'function' ? lines() : lines), o.then), goal: () => this.aim === id });
  }
  /** Something that happens when one of you walks somewhere. */
  zone(id: string, hit: (c: Cell) => boolean, f: Handler): void { this.zones.push({ id, hit }); this.on.set(id, async (by) => { this.zones = this.zones.filter((z) => z.id !== id); await f(by); }); }
  zoneAt(id: string, letter: string, f: Handler, near = 1): void { const c = this.grid.cell(letter); this.zone(id, (p) => Math.abs(p.c - c.c) <= near && Math.abs(p.r - c.r) <= near, f); }

  goal(text: string, spot = ''): void { this.aim = spot; this.s.goal(text); this.s.idle = 0; this.s.show(); }

  /** Plays until `done`. Everything the two of you set off happens here, one thing after the other. */
  async until(done: () => boolean): Promise<void> {
    const { s } = this;
    for (;;) {
      if (done()) break;
      if (s.busy || !s.free) s.play();
      const e = await s.event();
      if (e.k === 'go') {
        const f = this.on.get(e.s);
        if (!f) continue;
        const by = s.isMe(e) ? s.me : s.pal;
        s.scene();
        s.about = s.spots.find((q) => q.id === e.s) ?? null;
        await f(by);
        s.about = null;
      } else await s.happen(e);
    }
    s.scene();
  }

  /* ---- people talking ---- */
  async say(lines: readonly Line[], o: { shot?: boolean; at?: string } = {}): Promise<void> {
    if (o.at) { const p = this.grid.at(o.at); this.s.about = { id: o.at, ...p, reach: 2, label: '', run: () => {} }; }
    if (!this.s.human && this.s.me.pos.distanceTo(this.s.pal.pos) > 4.5) this.s.beside();
    await this.s.talk(lines, o.shot ?? true);
  }
  /** A choice. With a friend you both pick, and it counts when you agree. */
  async choose(id: string, ask: string, options: string[]): Promise<number> {
    const { s } = this;
    const was = s.save.seen.find((f) => f.startsWith(`${id}=`));
    if (was) return Number(was.slice(id.length + 1));
    const votes: Record<string, number> = {};
    let mine = -1;
    const note = $('p', 'fine', '');
    const keys = options.map((o, i) => btn(i ? '' : '', () => { mine = i; s.log.send({ k: 'vote', id, n: i }); draw(); }, o));
    const draw = (): void => { keys.forEach((b, i) => b.classList.toggle('main', i === mine)); note.textContent = !s.human ? '' : mine < 0 ? `${s.room.mateName} has to agree with you.` : 'Waiting until you both pick the same.'; };
    const box = s.log.fast ? null : s.panel($('p', 'ask', ask), $('div', 'picks', ...keys), note);
    draw();
    for (;;) {
      const e = await s.event();
      if (e.k !== 'vote' || e.id !== id) continue;
      votes[e.by ?? 'me'] = e.n;
      const all = Object.values(votes);
      if (s.human && all.length < 2) { if (!s.isMe(e)) note.textContent = `${s.room.mateName} picked: ${options[e.n]}`; continue; }
      if (all.some((n) => n !== all[0])) { note.textContent = `${s.room.mateName} picked: ${options[e.n]}`; continue; }
      box?.remove();
      s.count(`${id}=${all[0]}`);
      return all[0];
    }
  }

  /* ---- fights ---- */
  async fight(id: string, b: Bout): Promise<void> {
    const def: FightDef = { id, name: b.name, blurb: '', foes: b.foes, level: b.level ?? 1, bpm: 120, music: b.music ?? 'brownout', place: b.place ?? 'drain' };
    await this.s.battle(def, b.who, b.text, b.before ?? []);
    const song = this.def.music;
    E.app.snd.play(song);
    E.app.snd.intensity = this.def.lively ?? 0;
  }
  /** An enemy that walks a round. Touch it and the fight starts; beat it and it stays gone. */
  prowl(id: string, way: string, kinds: string[], b: Omit<Bout, 'foes'>, after?: Handler, speed = 1.7): void {
    if (this.has(id)) return;
    const pts = [...way].map((ch) => this.grid.at(ch));
    const make = (k: string): Rig => { const r = E.tables.robots[k]() as Rig; r.root.scale.setScalar(k === 'lockjaw' ? 0.72 : 0.78); this.s.area!.group.add(r.root); return r; };
    const [rig, ...more] = kinds.slice(0, 2).map(make);
    this.prowlers.push({ id, rig, more, way: pts, leg: 0, k: 0, speed, kinds, wait: 0 });
    this.on.set(id, async (by) => {
      const p = this.prowlers.find((q) => q.id === id);
      if (!p) return;
      this.s.gather(by);
      E.app.snd.glint(this.s.now + 0.1, true);
      await this.s.wait(0.5);
      this.drop(p);
      await this.fight(id, { ...b, foes: kinds });
      this.set(id);
      this.pay(kinds.length);
      await after?.(by);
    });
  }
  private drop(p: Prowler): void { this.prowlers = this.prowlers.filter((q) => q !== p); for (const r of [p.rig, ...p.more]) r.dispose(); }
  get hunted(): number { return this.prowlers.length; }

  /* ---- live fences and the breakers that switch them ---- */
  /** Fences are gates in the map. `live` are the ones that are on at the start. */
  fence(letters: string, live: string): void {
    const g = this.grid;
    for (const ch of letters) {
      const list: THREE.Object3D[] = [];
      this.def.map.rows.forEach((row, r) => [...row].forEach((q, c) => {
        if (q !== ch) return;
        const side = ['wall', 'void'].includes(g.kind(c - 1, r)) || ['wall', 'void'].includes(g.kind(c + 1, r)) || this.def.map.rows[r][c - 1] === ch || this.def.map.rows[r][c + 1] === ch;
        const b = new PropBuilder();
        for (const s of [-0.95, 0.95]) this.s.area!.props.add(cyl(0.09, 0.11, 1.9, 10), '#2a2d33', STEEL, { x: c * TILE + (side ? s : 0), y: 0.95, z: r * TILE + (side ? 0 : s) }).add(ring(0.13, 0.05, 12), '#d8c9a8', PAINT, { x: c * TILE + (side ? s : 0), y: 1.6, z: r * TILE + (side ? 0 : s), rx: Math.PI / 2 });
        for (let i = 0; i < 4; i++) b.add(cyl(0.02, 0.02, 1.9, 6, 0.004), '#7fe8ff', glow(3), { y: 0.35 + i * 0.42, ...(side ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 }) });
        const m = b.build('#7fe8ff', 0.6);
        m.position.set(c * TILE, 0, r * TILE);
        this.s.area!.group.add(m);
        list.push(m);
      }));
      this.fences.set(ch, list);
      if (!live.includes(ch)) g.opened.add(ch);
    }
    this.fenceLook();
  }
  private fenceLook(): void { for (const [ch, l] of this.fences) for (const m of l) m.visible = !this.grid.opened.has(ch); }
  live(ch: string): boolean { return !this.grid.opened.has(ch); }
  flip(letters: string): void {
    const g = this.grid;
    for (const ch of letters) g.opened.has(ch) ? g.opened.delete(ch) : g.opened.add(ch);
    // nobody is caught in one that comes on
    for (const w of [this.s.me, this.s.pal]) {
      const c = this.s.cell(w);
      if (g.passable(c.c, c.r)) continue;
      const out = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, d]) => ({ c: c.c + a, r: c.r + d })).find((p) => g.passable(p.c, p.r));
      if (out) this.s.put(w, out.c, out.r, w.heading);
    }
    this.fenceLook();
    E.app.snd.boom();
    E.app.cam.shake(0.25);
  }
  /** A breaker box: a lever that flips fences. */
  breaker(at: string, flips: string, o: { label?: string; when?: () => boolean; then?: Handler; color?: string } = {}): void {
    const p = this.grid.at(at);
    const b = this.s.area!.props;
    b.add(rbox(0.9, 1.5, 0.5, 0.06), '#5b6a5e', PAINT, { x: p.x, y: 0.75, z: p.z }).add(rbox(0.6, 0.7, 0.06, 0.03), '#1b2026', STEEL, { x: p.x, y: 0.95, z: p.z + 0.26 });
    const m = new PropBuilder().add(rbox(0.09, 0.55, 0.09, 0.03), o.color ?? '#d6452e', PAINT, { y: 0.24 }).add(cyl(0.07, 0.07, 0.3, 10), o.color ?? '#d6452e', PAINT, { y: 0.5, rz: Math.PI / 2 }).build('#ffb06a', 0.4);
    m.position.set(p.x, 0.9, p.z + 0.32);
    this.s.area!.group.add(m);
    const lv = { m, on: true };
    this.levers.set(at, lv);
    this.spot(at, 'Throw it', async (by) => {
      lv.on = !lv.on;
      this.flip(flips);
      await this.s.wait(0.35);
      await o.then?.(by);
    }, { when: o.when });
    if (o.label) this.s.area!.label(o.label, p.x, 1.85, p.z + 0.1);
  }

  /* ---- plates, boxes and gates ---- */
  gate(plates: string, gate: string): void {
    this.groups.push({ plates: [...plates], gate });
    for (const p of plates) this.s.area!.addPlate(p);
    this.s.area!.addGate(gate);
    this.s.plateIds = this.groups.flatMap((g) => g.plates);
  }
  /** A door that opens once and stays open. */
  door(id: string): void { this.s.area!.addGate(id); }
  unlock(id: string): void { this.grid.opened.add(id); E.app.snd.impact(this.s.now, 0.9, 'jack'); }
  box(id: string): void { this.s.area!.addBlock(id, false); }

  /* ---- puzzles on a panel. Either of you can solve it; both see it happen. ---- */
  async panel(id: string, make: (done: (ok: boolean) => void) => HTMLElement, o: { quit?: boolean } = {}): Promise<boolean> {
    const { s } = this;
    if (s.log.fast) { for (;;) { const e = await s.event(); if (e.k === 'panel' && e.id === id) return e.ok === 1; } }
    const body = make((ok) => s.log.send({ k: 'panel', id, ok: ok ? 1 : 0 }));
    const box = s.panel(body, ...(o.quit === false ? [] : [$('div', 'row', btn('', () => s.log.send({ k: 'panel', id, ok: 0 }), 'Leave it for now'))]));
    try { for (;;) { const e = await s.event(); if (e.k === 'panel' && e.id === id) return e.ok === 1; } } finally { box.remove(); }
  }

  /* ---- every frame ---- */
  frame(t: number, dt: number): void {
    const { s } = this;
    const g = this.grid;
    for (const p of this.prowlers) {
      const a = p.way[p.leg % p.way.length];
      const b = p.way[(p.leg + 1) % p.way.length];
      const len = Math.max(0.01, Math.hypot(b.x - a.x, b.z - a.z));
      if (p.way.length > 1 && s.free && !s.busy) {
        if (p.wait > 0) p.wait -= dt;
        else { p.k += (dt * p.speed) / len; if (p.k >= 1) { p.k = 0; p.leg++; p.wait = 0.9; } }
      }
      const q = { x: a.x + (b.x - a.x) * p.k, z: a.z + (b.z - a.z) * p.k };
      const h = Math.atan2(b.x - a.x, b.z - a.z);
      for (const [i, r] of [p.rig, ...p.more].entries()) {
        r.root.position.set(q.x - Math.sin(h) * i * 1.5, Math.abs(Math.sin(t * 7 + i)) * 0.05, q.z - Math.cos(h) * i * 1.5);
        let d = (h - r.root.rotation.y) % (Math.PI * 2);
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        r.root.rotation.y += d * Math.min(1, dt * 6);
        r.rot('head', Math.sin(t * 2 + i) * 0.1, Math.sin(t * 1.3 + i * 2) * 0.35);
        for (const [n, k] of [['legFL', 0], ['legBR', 0], ['legFR', 1], ['legBL', 1], ['legL', 0], ['legR', 1]] as const) r.rot(n, Math.sin(t * 8 + k * Math.PI) * (p.wait > 0 ? 0 : 0.4));
      }
      if (s.free && !s.busy && !s.log.fast && Math.hypot(q.x - s.me.pos.x, q.z - s.me.pos.z) < 1.7) { s.scene(); s.go(p.id); }
    }
    if (s.free && !s.busy) { const c = s.cell(s.me); const z = this.zones.find((q) => q.hit(c)); if (z) { s.scene(); s.go(z.id); } }
    for (const q of this.groups) {
      for (const id of q.plates) {
        const c = g.cell(id);
        const on = [s.me, s.pal].some((w) => { const p = s.cell(w); return p.c === c.c && p.r === c.r; }) || g.blocks.some((b) => b.c === c.c && b.r === c.r);
        if (on !== g.down.has(id)) { on ? g.down.add(id) : g.down.delete(id); E.app.snd.ui(on ? 'pick' : 'move'); }
      }
      const open = q.plates.every((id) => g.down.has(id));
      if (open !== g.opened.has(q.gate)) { open ? g.opened.add(q.gate) : g.opened.delete(q.gate); E.app.snd.impact(s.now, 0.7, 'jack'); }
    }
    for (const l of this.levers.values()) l.m.rotation.x += ((l.on ? -0.7 : 0.9) - l.m.rotation.x) * Math.min(1, dt * 10);
    for (const l of this.fences.values()) for (const m of l) if (m.visible) m.position.y = Math.sin(t * 40 + m.position.x) * 0.008;
    void this.marks;
  }
  close(): void { for (const p of [...this.prowlers]) this.drop(p); }
}
export { halo };
