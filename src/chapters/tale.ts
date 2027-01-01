/** What a chapter is written with. Every part of a chapter is a map, a cast and a script; the script calls the things in
 *  here. Whatever changes the world goes through the story's log first, so two phones always do the same in the same order. */
import * as THREE from 'three';
import { $, btn, cyl, E, glow, halo, PAINT, PropBuilder, rbox, ring, STEEL, type FightDef, type Rig } from '../engine';
import { TILE, type Cell, type GridDef } from '../Grid';
import type { Line } from '../lines';
import type { Story } from '../Story';
import { Walker } from '../Walker';
import type { Area, Theme } from '../Area';
import { house } from '../town';
import { CAST } from '../cast';
import { OVER } from '../clutter';
import { PROPS } from '../props';

export interface PartDef {
  id: string;
  chapter: number;
  /** Where the part ends, for the tests. */
  end: string;
  /** The name of the place, for saves and the corner of the screen. */
  where: string;
  theme: Theme;
  map: GridDef;
  /** Which letter is which prop, and who stands where. */
  props?: Record<string, string | [string, Record<string, unknown>]>;
  people?: Record<string, [who: string, opts?: Stand]>;
  /** Song while walking, and how much of the band plays. */
  music: string;
  lively?: number;
  rain?: boolean;
  /** For level select: what the squad has by now. */
  /** Outdoors, but without the city in the distance. */
  bare?: boolean;
  /** Real daylight, for places that are not under the painted sky. */
  light?: { hemi: [string, number]; key: [string, number]; fog: [string, number]; lamp: number; sun?: [number, number, number] };
  try: { lvl: number; xp: number; kits: number; text: string };
  /** After half a minute of nothing, a nudge. */
  help?: (t: Tale) => string;
  play: (t: Tale) => Promise<void>;
}

export interface Stand { /** The same person in other clothes: a name from the cast. */ as?: string; sit?: number; face?: number; y?: number; x?: number; z?: number }
interface Prowler { line?: (c: Cell) => boolean; near?: number; id: string; rig: Rig; way: { x: number; z: number }[]; leg: number; k: number; speed: number; kinds: string[]; wait: number; more: Rig[] }
/** Experience for beating one of each. */
const XP: Record<string, number> = { hound: 25, drone: 25, badge: 35, tagger: 35, reefer: 25, icebreaker: 50, lockjaw: 55, tallyman: 130, octet: 180, greeter: 40, keeper: 200, hugger: 60, modbot: 90, yesman: 80, mirror: 70 };
type Handler = (by: Walker) => Promise<void> | void;
export interface Bout { name: string; foes: string[]; who: string; text: string; music?: string; place?: string; before?: readonly Line[]; level?: number; /** The enemies step up to this place first, so you see who is talking. */ meet?: string; /** For somebody very tall: how the camera stands back while they talk. */ view?: View }
export interface View { yaw?: number; tilt?: number; far?: number; /** How high it looks. */ high?: number }

export class Tale {
  private on = new Map<string, Handler>();
  private zones: { id: string; hit: (c: Cell) => boolean }[] = [];
  private prowlers: Prowler[] = [];
  private groups: { plates: string[]; gate: string }[] = [];
  private fences = new Map<string, THREE.Object3D[]>();
  /** What you see in the same place once it is open: a sheet of ice over the water. */
  private under = new Map<string, THREE.Object3D[]>();
  /** What each breaker flips, also for the test that plays by itself. */
  readonly wiring = new Map<string, string>();
  private levers = new Map<string, { m: THREE.Object3D; on: boolean }>();
  private marks: Record<string, string> = {};
  private aim = '';
  private tried = '';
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
    s.area!.near(s.me.pos.x, s.me.pos.z, true);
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
    const put = (a: Area, c: number, r: number): void => {
      const ch = rows[r][c];
      const p = def.props?.[ch];
      if (!p) return;
      const [name, o] = typeof p === 'string' ? [p, {}] : p;
      const f = PROPS[name];
      if (!f) throw new Error(`No prop ${name}`);
      a.prop((b, q) => f(b, q, c * TILE, r * TILE, { ...o, c, r, first: this.grid.cell(ch).c === c && this.grid.cell(ch).r === r }), OVER[name]);
    };
    if (def.map.sections) { a.dresser = put; a.raiser = house; } else rows.forEach((row, r) => [...row].forEach((_, c) => put(a, c, r)));
    for (const [name, c, r, o] of def.map.more ?? []) { if (!PROPS[name]) throw new Error(`No prop ${name}`); a.prop((b, q) => PROPS[name](b, q, c * TILE + (o?.x ?? 0), r * TILE + (o?.z ?? 0), { ...o, c, r, first: true }), OVER[name]); }
    // a place somebody only comes to later is not in your way yet (a small v is the rest of the van)
    for (const ch of def.map.solid ?? '') if (!def.props?.[ch] && !def.people?.[ch] && !def.map.blocks?.some((b) => b.id === ch) && !(ch === 'v' && def.props?.V)) this.grid.empty.add(ch);
    for (const [ch, [who, o]] of Object.entries(def.people ?? {})) this.person(ch, who, o);
  }
  private spots = new Map<string, string>();
  /** Somebody or something is on this letter from now on. Whoever stood there takes a step aside. */
  private taken(at: string): void {
    if (!this.grid.empty.delete(at)) return;
    for (const w of [this.s.me, this.s.pal]) this.aside(w);
  }
  private aside(w: Walker): void {
    const g = this.grid;
    if (g.fits(w.pos.x, w.pos.z, w.pos.y)) return;
    const c = this.s.cell(w);
    const out = [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, d]) => ({ c: c.c + a, r: c.r + d })).find((p) => g.passable(p.c, p.r));
    if (out) this.s.put(w, out.c, out.r, w.heading);
  }
  person(at: string, who: string, o: Stand = {}): Walker {
    const p = this.grid.at(at);
    p.x += o.x ?? 0;
    p.z += o.z ?? 0;
    const w = new Walker(CAST[o.as ?? who].rig!());
    if (o.sit !== undefined) w.sit = true;
    // the small picture wears what they wear
    const { faces } = this.s;
    const own = `${who}:own`;
    if (o.as) {
      if (!faces.has(own)) { this.s.makeFaces([who]); faces.set(own, faces.get(who)!); }
      this.s.makeFaces([o.as]);
      faces.set(who, faces.get(o.as)!);
    } else if (faces.has(own)) faces.set(who, faces.get(own)!);
    w.place(p.x, o.y ?? o.sit ?? 0, p.z, o.face ?? 0);
    this.people.set(who, w);
    this.stand(who, at);
    const body = this.grid.folk.get(at);
    if (body && !o.y) { body.x = p.x; body.z = p.z; }
    this.s.extras.push(w);
    E.app.stage.scene.add(w.rig.root);
    return w;
  }
  /** Biscuit, sitting. */
  dog(at: string, face = 0): void { this.stand(`dog ${at}`, at); const r = E.tables.robots.hound() as Rig; const p = this.grid.at(at); r.root.scale.setScalar(0.62); r.root.position.set(p.x, -0.12, p.z); r.root.rotation.set(-0.32, face, 0, 'YXZ'); this.s.area!.group.add(r.root); this.pets.push(r); }
  private pets: Rig[] = [];
  /** One of the four robots, standing around. It goes when the place goes. */
  robot(kind: string, x: number, z: number, face: number, k = 0.74): Rig { const r = E.tables.robots[kind]() as Rig; r.root.scale.setScalar(k); r.root.position.set(x, 0, z); r.root.rotation.y = face; this.s.area!.group.add(r.root); this.pets.push(r); return r; }
  /** What is left of TALLYMAN. */
  wreck(at: string): void { this.taken(at); const r = E.tables.robots.tallyman() as Rig; const p = this.grid.at(at); r.root.scale.setScalar(0.62); r.root.position.set(p.x + 1, 0.3, p.z); r.root.rotation.set(0, 0.6, 1.45); this.s.area!.group.add(r.root); this.pets.push(r); }
  private stand(who: string, at: string): void {
    this.spots.set(who, at);
    if (this.def.map.solid?.includes(at) && !this.def.props?.[at]) this.grid.folk.set(at, { ...this.grid.at(at), r: 0.36 });
    const { marks } = this.def.map;
    if (marks?.[at]) { this.grid.folk.set(at, { ...this.grid.at(at), r: 0.36 }); this.grid.stood.set(at, marks[at][1] * this.grid.w + marks[at][0]); for (const w of [this.s.me, this.s.pal]) this.aside(w); }
    this.taken(at);
  }
  /** The place somebody stood is free again, unless something is built on it. */
  private leave(who: string): void { const at = this.spots.get(who); if (at) { this.grid.folk.delete(at); this.grid.stood.delete(at); } if (at && !this.def.props?.[at] && this.def.map.solid?.includes(at)) this.grid.empty.add(at); this.spots.delete(who); }
  gone(who: string): void {
    const w = this.people.get(who);
    if (!w) return;
    this.people.delete(who);
    this.leave(who);
    this.s.extras = this.s.extras.filter((e) => e !== w);
    w.rig.dispose();
  }

  /** The first words in a place. Not again when you come back to a saved game. */
  async first(lines: readonly Line[], o: { at?: string } = {}): Promise<void> { const f = `in:${this.def.id}`; if (this.has(f)) return; await this.say(lines, o); this.set(f); }

  /* ---- things to do ---- */
  /** Something that happens when one of you uses a place. */
  spot(at: string, label: string, f: Handler, o: { id?: string; when?: () => boolean; reach?: number; top?: number; x?: number; z?: number; first?: boolean } = {}): void {
    const id = o.id ?? at;
    const p = this.grid.at(at);
    this.on.set(id, f);
    this.s.spots.push({ id, x: p.x + (o.x ?? 0), z: p.z + (o.z ?? 0), reach: o.reach ?? 2.6, top: o.top, label, when: o.when, first: o.first, run: () => this.s.go(id), goal: () => this.aim === id && (o.when?.() ?? true) });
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
    const { s } = this;
    const was = s.about;
    if (o.at) {
      const p = this.grid.at(o.at);
      const far = (w: Walker): boolean => Math.hypot(w.pos.x - p.x, w.pos.z - p.z) > 4.6;
      // nobody shouts across a room: the two of them walk up first
      if (far(s.me) || far(s.pal) || s.human) await this.up(o.at);
      s.about = { id: o.at, ...p, reach: 2, label: '', run: () => {} };
    } else if (s.me.pos.distanceTo(s.pal.pos) > 4.5) s.beside(s.duo()[0]);
    await s.talk(lines, o.shot ?? true);
    s.about = was;
  }
  /** Puts the two of them in front of somebody, with a short blink of the lights. */
  async up(at: string): Promise<void> {
    const { s } = this;
    const c = this.grid.cell(at);
    const free = [[0, 1], [1, 1], [-1, 1], [0, 2], [1, 2], [-1, 2], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]].map(([a, d]) => ({ c: c.c + a, r: c.r + d })).filter((p) => this.grid.passable(p.c, p.r));
    if (free.length < 2) return;
    // already standing there from the line before
    if (s.duo().every((w, i) => Math.hypot(w.pos.x - free[i].c * TILE, w.pos.z - free[i].r * TILE) < 0.7)) return;
    s.dark.classList.add('on');
    await s.wait(0.3);
    s.duo().forEach((w, i) => { s.put(w, free[i].c, free[i].r, 0); w.face(c.c * TILE, c.r * TILE); });
    s.follow(true);
    s.dark.classList.remove('on');
    await s.wait(0.3);
  }
  /** One of the two is somewhere else right now, on purpose. The test that wants them both in the picture reads this. */
  away: 'mags' | 'teo' | 'both' | '' = '';
  gone4now(who: 'mags' | 'teo' | 'both' | ''): void { this.away = who; for (const n of ['mags', 'teo'] as const) this.s.whose(n.toUpperCase())!.rig.root.visible = n !== who && who !== 'both'; }
  /** Sits the two of them down on chairs, facing north, or lets them stand up again. */
  async seat(mags: string, teo: string): Promise<void> {
    const { s } = this;
    s.dark.classList.add('on');
    await s.wait(0.3);
    for (const [who, to] of [['MAGS', mags], ['TEO', teo]]) { const w = s.whose(who)!; const p = this.grid.at(to); w.sit = true; w.place(p.x, 0.16, p.z - 0.3, Math.PI); }
    s.trail = [];
    s.follow(true);
    s.dark.classList.remove('on');
    await s.wait(0.3);
  }
  rise(): void { const { s } = this; for (const w of [s.me, s.pal]) { if (!w.sit) continue; w.sit = false; const c = s.cell(w); s.put(w, c.c, c.r, w.heading); } }
  /** A talk seen from a camera you choose: everybody in `on` is in the picture. */
  async shot(lines: readonly Line[], on: Walker[], want: View = {}): Promise<void> {
    const { s } = this;
    const x = on.reduce((n, w) => n + w.pos.x, 0) / on.length;
    const z = on.reduce((n, w) => n + w.pos.z, 0) / on.length;
    s.frameUp(on.map((w) => ({ x: w.pos.x, y: w.pos.y, z: w.pos.z, h: 1.3, own: true })), [x, want.high ?? 0.85, z], 4, want);
    await s.talk(lines, false);
    s.watch = null;
  }
  /** Somebody leaves, behind a short blink of the lights. */
  async off(who: string): Promise<void> { const { s } = this; s.dark.classList.add('on'); await s.wait(0.3); this.gone(who); s.dark.classList.remove('on'); await s.wait(0.25); }
  /** Puts Mags on one place and Teo on another, both looking at a third. */
  async apart(mags: string, teo: string, at: string): Promise<void> {
    const { s } = this;
    const p = this.grid.at(at);
    s.dark.classList.add('on');
    await s.wait(0.3);
    for (const [who, to] of [['MAGS', mags], ['TEO', teo]]) { const w = s.whose(who)!; const c = this.grid.cell(to); s.put(w, c.c, c.r, 0); w.face(p.x, p.z); }
    s.follow(true);
    s.dark.classList.remove('on');
    await s.wait(0.3);
  }
  /** A few words at the bottom while nobody can walk: what you should be looking at. */
  async caption(text: string, sec: number): Promise<void> { const { nudge } = this.s; this.s.hint(text); nudge.classList.remove('hide'); try { await this.s.wait(sec); } finally { this.s.hint(''); nudge.classList.add('hide'); } }
  /** Somebody goes and stands somewhere else. */
  move(who: string, at: string, face = 0): void { const w = this.people.get(who); const p = this.grid.at(at); if (!w) return; this.leave(who); w.place(p.x, 0, p.z, face); this.stand(who, at); }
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
    const def: FightDef = { tier: b.level ?? this.def.try.lvl, id, name: b.name, blurb: '', foes: b.foes, level: b.level ?? this.def.try.lvl, bpm: 120, music: b.music ?? 'brownout', place: b.place ?? { street: 'yard', tunnel: 'drain' }[this.def.theme as string] ?? this.def.theme };
    E.tables.xp[id] ??= b.foes.reduce((n, k) => n + (XP[k] ?? 30), 0);
    if (b.meet) await this.faceOff(b.meet, b.foes.slice(0, 3));
    if (b.view && b.before) await this.shot(b.before, [this.s.me, this.s.pal], b.view);
    await this.s.battle(def, b.who, b.text, b.view ? [] : b.before ?? []);
    this.s.about = null;
    const song = this.def.music;
    E.app.snd.play(song);
    E.app.snd.intensity = this.def.lively ?? 0;
  }
  /** Out in the open: they stand side by side in front of you, and they are in the picture while they talk. */
  private async faceOff(at: string, kinds: string[]): Promise<void> {
    const { s } = this;
    const p = this.grid.at(at);
    const c = this.grid.cell(at);
    const spots = [[0, 1], [1, 1], [-1, 1], [0, 2], [1, 2]].map(([a, d]) => ({ c: c.c + a, r: c.r + d })).filter((q) => this.grid.passable(q.c, q.r));
    s.dark.classList.add('on');
    await s.wait(0.3);
    s.duo().forEach((w, i) => { s.put(w, spots[i].c, spots[i].r, Math.PI); w.face(p.x, p.z); });
    s.beasts = kinds.map((k, i) => {
      const r = E.tables.robots[k]() as Rig;
      r.root.position.set(p.x + (kinds.length > 1 ? [0, 1.9, -1.8][i] : 0.6), 0, p.z + 0.3);
      r.root.rotation.y = 0.15 - i * 0.3;
      r.root.scale.setScalar(0.9);
      // arms open
      if (k === 'greeter' || k === 'hugger') for (const [n, q] of [['L', -1], ['R', 1]] as const) r.rot(`arm${n}`, -0.5, 0, q * 1.05);
      s.area!.group.add(r.root);
      return r;
    });
    // the one that claps, claps
    const fan = s.beasts[kinds.indexOf('yesman')];
    if (fan) this.every((q) => { if (!s.beasts.includes(fan)) return; const k = Math.abs(Math.sin(q * 7)); for (const [n, d] of [['L', 1], ['R', -1]] as const) { fan.rot(`arm${n}`, -1.0, 0, d * -0.1); fan.rot(`fore${n}`, -0.75, 0, d * (0.62 - k * 0.55)); } fan.rot('head', Math.sin(q * 3.5) * 0.08, 0); });
    s.about = { id: at, x: p.x + 0.6, z: p.z + 0.7, reach: 2, label: '', run: () => {} };
    s.follow(true);
    E.app.snd.glint(s.now + 0.1, true);
    s.dark.classList.remove('on');
    await s.wait(0.5);
  }
  /** An enemy that walks a round. Touch it and the fight starts; beat it and it stays gone. */
  prowl(id: string, way: string | string[], kinds: string[], b: Omit<Bout, 'foes'>, after?: Handler, speed = 1.7, line?: (c: Cell) => boolean): void {
    if (this.has(id)) return;
    const pts = [...way].map((ch) => this.grid.at(ch));
    const make = (k: string): Rig => { const r = E.tables.robots[k]() as Rig; r.root.scale.setScalar(k === 'lockjaw' ? 0.72 : 0.78); this.s.area!.group.add(r.root); return r; };
    const [rig, ...more] = kinds.slice(0, pts.length > 1 ? 2 : 3).map(make);
    this.prowlers.push({ line, id, rig, more, way: pts, leg: 0, k: 0, speed, kinds, wait: 0 });
    this.on.set(id, async (by) => {
      const p = this.prowlers.find((q) => q.id === id);
      if (!p) return;
      await this.finish();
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
  /** Water you can walk over once it is frozen, and doors of ice that open once they melt. On paper they are the same thing as a fence. */
  ice(water: string, doors: string, live: string): void {
    const g = this.grid;
    for (const ch of water + doors) {
      const shut: THREE.Object3D[] = [];
      const open: THREE.Object3D[] = [];
      this.def.map.rows.forEach((row, r) => [...row].forEach((q, c) => {
        if (q !== ch) return;
        const put = (b: PropBuilder, rim: string, l: THREE.Object3D[]): void => { const m = b.build(rim, 0.35); m.position.set(c * TILE, 0, r * TILE); m.receiveShadow = true; this.s.area!.group.add(m); l.push(m); };
        if (water.includes(ch)) {
          put(new PropBuilder().add(rbox(1.98, 0.05, 1.98, 0.02), '#0b3f58', [0.05, 0.35, 0.6, 0], { y: 0.02 }).add(rbox(1.5, 0.02, 0.05, 0.01), '#3f93b8', [0.1, 0.2, 0.5, 0], { x: 0.1, y: 0.05, z: ((c + r) % 3) * 0.4 - 0.4 }).add(rbox(0.9, 0.02, 0.04, 0.01), '#3f93b8', [0.1, 0.2, 0.5, 0], { x: -0.3, y: 0.05, z: 0.6 }), '#5ab8e0', shut);
          put(new PropBuilder().add(rbox(1.96, 0.1, 1.96, 0.03), '#cfe9f5', [0.18, 0.05, 0.4, 0.1], { y: 0.03 }).add(rbox(1.1, 0.012, 0.03, 0.004), '#8fc4dc', PAINT, { y: 0.085, ry: 0.7 + c }).add(rbox(0.7, 0.012, 0.03, 0.004), '#8fc4dc', PAINT, { x: 0.3, y: 0.085, z: -0.4, ry: 2.2 + r }), '#ffffff', open);
        } else {
          const b = new PropBuilder().add(rbox(1.96, 2, 1.4, 0.24), '#a9d8ec', [0.16, 0.05, 0.5, 0.1], { y: 0.95 });
          for (const [x, h, z] of [[-0.6, 2.5, 0.2], [0.1, 2.75, -0.1], [0.62, 2.3, 0.25]]) b.add(cyl(0.02, 0.3, h * 0.5, 7), '#d8f0fa', [0.14, 0.05, 0.5, 0], { x, y: h * 0.78, z });
          put(b, '#dff6ff', shut);
          put(new PropBuilder().add(rbox(1.5, 0.02, 1, 0.01), '#1f4a5c', [0.05, 0.3, 0.5, 0], { y: 0.012 }), '#5ab8e0', open);
        }
        if (shut.length === 1) this.s.area!.label(ch.toUpperCase(), c * TILE, water.includes(ch) ? 0.75 : 2.6, r * TILE + 0.9, '#7fe8ff', 0.5);
      }));
      this.fences.set(ch, shut);
      this.under.set(ch, open);
      if (!live.includes(ch)) g.opened.add(ch);
    }
    this.fenceLook();
  }
  /** Pieces of walkway that slide in and out. A winch moves them: in is a gap, out is a bridge. On paper it is the same as a fence. */
  private bridges: { ch: string; m: THREE.Object3D; x: number; z: number; dx: number; dz: number; k: number }[] = [];
  spans(letters: string, live: string): void {
    const g = this.grid;
    const { rows } = this.def.map;
    for (const ch of letters) {
      const at: [number, number][] = [];
      rows.forEach((row, r) => [...row].forEach((q, c) => { if (q === ch) at.push([c, r]); }));
      const [c0, r0] = at[0];
      const side = at.length > 1 ? at[1][0] !== c0 : g.kind(c0 - 1, r0) !== 'void';
      const n = at.length;
      const L = n * TILE;
      const b = new PropBuilder();
      const put = (w: number, h: number, l: number, color: string, across: number, y: number, along: number): void => { b.add(rbox(side ? l : w, h, side ? w : l, 0.015), color, STEEL, side ? { x: along, y, z: across } : { x: across, y, z: along }); };
      put(1.7, 0.1, L, '#7b858d', 0, -0.05, 0);
      for (let i = 0; i < n * 5; i++) put(1.6, 0.02, 0.1, '#5b656d', 0, 0.006, -L / 2 + 0.2 + i * 0.4);
      for (const s of [-0.84, 0.84]) { put(0.06, 0.05, L, '#e0b45a', s, 0.95, 0); put(0.05, 0.04, L, '#e0b45a', s, 0.5, 0); for (let i = 0; i <= n; i++) put(0.06, 0.96, 0.06, '#e0b45a', s, 0.48, -L / 2 + 0.05 + (i * (L - 0.1)) / n); }
      const m = b.build('#ffb06a', 0.25);
      m.castShadow = true;
      const x = (c0 + (side ? (n - 1) / 2 : 0)) * TILE;
      const z = (r0 + (side ? 0 : (n - 1) / 2)) * TILE;
      this.s.area!.group.add(m);
      this.s.area!.label(ch.toUpperCase(), x - (side ? L / 2 + 0.7 : 0.95), 1.5, z + (side ? 1.2 : L / 2 + 0.8), '#7fe8ff', 0.5);
      if (!live.includes(ch)) g.opened.add(ch);
      this.bridges.push({ ch, m, x, z, dx: side ? -L * 0.92 : 0, dz: side ? 0 : L * 0.92, k: g.opened.has(ch) ? 1 : 0 });
    }
  }
  private get wheels(): boolean { return this.under.size > 0 || this.bridges.length > 0; }
  fence(letters: string, live: string): void {
    const g = this.grid;
    for (const ch of letters) {
      const list: THREE.Object3D[] = [];
      this.def.map.rows.forEach((row, r) => [...row].forEach((q, c) => {
        if (q !== ch) return;
        const side = ['wall', 'void'].includes(g.kind(c - 1, r)) || ['wall', 'void'].includes(g.kind(c + 1, r)) || this.def.map.rows[r][c - 1] === ch || this.def.map.rows[r][c + 1] === ch;
        const b = new PropBuilder();
        const posts = new PropBuilder();
        for (const s of [-0.95, 0.95]) posts.add(cyl(0.09, 0.11, 1.9, 10), '#2a2d33', STEEL, { x: c * TILE + (side ? s : 0), y: 0.95, z: r * TILE + (side ? 0 : s) }).add(ring(0.13, 0.05, 12), '#d8c9a8', PAINT, { x: c * TILE + (side ? s : 0), y: 1.6, z: r * TILE + (side ? 0 : s), rx: Math.PI / 2 });
        this.s.area!.group.add(posts.build('#ffb06a', 0.25));
        for (let i = 0; i < 4; i++) b.add(cyl(0.024, 0.024, 1.9, 6, 0.004), '#2f9dff', glow(2.1), { y: 0.35 + i * 0.42, ...(side ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 }) });
        const m = b.build('#7fe8ff', 0.6);
        m.position.set(c * TILE, 0, r * TILE);
        this.s.area!.group.add(m);
        if (!list.length) this.s.area!.label(ch.toUpperCase(), c * TILE + (side ? 0 : 0.2), 2.2, r * TILE + 0.1, '#7fe8ff', 0.5);
        list.push(m);
      }));
      this.fences.set(ch, list);
      if (!live.includes(ch)) g.opened.add(ch);
    }
    this.fenceLook();
  }
  private fenceLook(): void { for (const [ch, l] of this.fences) for (const m of l) m.visible = !this.grid.opened.has(ch); for (const [ch, l] of this.under) for (const m of l) m.visible = this.grid.opened.has(ch); }
  live(ch: string): boolean { return !this.grid.opened.has(ch); }
  flip(letters: string): void {
    const g = this.grid;
    for (const ch of letters) g.opened.has(ch) ? g.opened.delete(ch) : g.opened.add(ch);
    // nobody is caught in one that comes on
    for (const w of [this.s.me, this.s.pal]) {
      const c = this.s.cell(w);
      if (g.roomy(c.c, c.r)) continue;
      const out = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, d]) => ({ c: c.c + a, r: c.r + d })).find((p) => g.passable(p.c, p.r));
      if (out) this.s.put(w, out.c, out.r, w.heading);
    }
    this.fenceLook();
    if (this.under.size) { E.app.snd.impact(this.s.now, 0.8); E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, 0.9, 0.22, 2400, 'bandpass', 0.7, 500); } else E.app.snd.boom();
    E.app.cam.shake(0.25);
  }
  /** A breaker box: a lever that flips fences. */
  breaker(at: string, flips: string, o: { label?: string; when?: () => boolean; then?: Handler; color?: string } = {}): void {
    this.wiring.set(at, flips);
    this.taken(at);
    const p = this.grid.at(at);
    const b = new PropBuilder();
    b.add(rbox(0.9, 1.5, 0.5, 0.06), '#5b6a5e', PAINT, { x: p.x, y: 0.75, z: p.z }).add(rbox(0.6, 0.7, 0.06, 0.03), '#1b2026', STEEL, { x: p.x, y: 0.95, z: p.z + 0.26 });
    if (!this.wheels) this.s.area!.group.add(b.build('#ffb06a', 0.25));
    if (this.wheels) { // a pipe with a wheel on it
      const w = new PropBuilder().add(cyl(0.16, 0.16, 1.3, 14), '#5b6a5e', STEEL, { y: 0.65 }).add(cyl(0.16, 0.16, 1.6, 14), '#8a5a32', STEEL, { y: 0.25, rz: Math.PI / 2 });
      const q = w.build('#8fd0ff', 0.3); q.position.set(p.x, 0, p.z); this.s.area!.group.add(q);
    }
    const m = this.wheels ? new PropBuilder().add(ring(0.38, 0.05, 24), '#3f8fd0', PAINT).add(rbox(0.7, 0.06, 0.05, 0.02), '#3f8fd0', PAINT).add(rbox(0.06, 0.7, 0.05, 0.02), '#3f8fd0', PAINT).build('#8fd0ff', 0.4) : new PropBuilder().add(rbox(0.09, 0.55, 0.09, 0.03), o.color ?? '#d6452e', PAINT, { y: 0.24 }).add(cyl(0.07, 0.07, 0.3, 10), o.color ?? '#d6452e', PAINT, { y: 0.5, rz: Math.PI / 2 }).build('#ffb06a', 0.4);
    m.position.set(p.x, 0.9, p.z + 0.32);
    this.s.area!.group.add(m);
    const lv = { m, on: true };
    this.levers.set(at, lv);
    this.spot(at, this.bridges.length ? 'Crank it' : this.under.size ? 'Turn it' : 'Throw it', async (by) => {
      lv.on = !lv.on;
      this.flip(flips);
      await this.s.wait(0.35);
      await o.then?.(by);
    }, { when: o.when });
    // the letters of the fences it switches, on a sign on the box itself
    this.s.area!.label(o.label ?? [...flips].join(' ').toUpperCase(), p.x, 1.85, p.z + 0.1);
  }

  /* ---- plates, boxes and gates ---- */
  /** Stand on every plate at once, or put something heavy on them, and the gate opens for good. */
  gate(plates: string, gate: string): void {
    if (this.has(`gate:${this.def.id}:${gate}`)) { this.s.area!.addGate(gate); this.grid.opened.add(gate); this.s.area!.settle(); return; }
    this.groups.push({ plates: [...plates], gate });
    for (const p of plates) this.s.area!.addPlate(p);
    this.s.area!.addGate(gate);
    this.s.plateIds = this.groups.flatMap((g) => g.plates);
  }
  /** A door that opens once and stays open. */
  door(id: string): void { this.s.area!.addGate(id); }
  unlock(id: string): void { this.grid.opened.add(id); E.app.snd.impact(this.s.now, 0.9, 'jack'); }
  box(id: string, back = ''): void {
    this.s.area!.addBlock(id, false);
    // a box in a corner is nobody's fault
    if (back) { const p = this.grid.at(back); this.s.spots.push({ id: `back${id}`, ...p, reach: 1.5, label: 'Put the box back', when: () => { const b = this.grid.block(id); const h = this.grid.cell(id); return b.c !== h.c || b.r !== h.r; }, run: () => this.s.log.send({ k: 'reset', b: id }) }); }
  }

  /* ---- puzzles on a panel. Either of you can solve it; both see it happen. ---- */
  async panel(id: string, make: (done: (ok: boolean) => void) => HTMLElement, o: { quit?: boolean; /** How the panel lies on the screen. */ look?: string } = {}): Promise<boolean> {
    const { s } = this;
    if (s.log.fast) { for (;;) { const e = await s.event(); if (e.k === 'panel' && e.id === id) return e.ok === 1; } }
    const body = make((ok) => s.log.send({ k: 'panel', id, ok: ok ? 1 : 0 }));
    const box = s.panel(body, ...(o.quit === false ? [] : [$('div', 'row', btn('', () => s.log.send({ k: 'panel', id, ok: 0 }), 'Leave it for now'))]));
    if (o.look) box.classList.add(o.look);
    // a puzzle you do together hears what either of you turns
    const hear = (body as unknown as { hear?: (i: number, d: number) => void }).hear;
    try { for (;;) { const e = await s.event(); if (e.k === 'panel' && e.id === id) return e.ok === 1; if (e.k === 'turn' && e.id === id) hear?.(e.i, e.d); } } finally { box.remove(); }
  }

  /* ---- talking while you walk ---- */
  private talks: { id: string; hit: (c: Cell) => boolean; lines: readonly Line[]; at?: { x: number; z: number } }[] = [];
  private queue: { id: string; lines: readonly Line[]; at?: { x: number; z: number } }[] = [];
  private i = 0;
  private left = 0;
  private strip: HTMLElement | null = null;
  private shown = '';
  /** A talk the two of them have while you keep walking. Each phone reads it at its own speed. */
  stroll(id: string, lines: readonly Line[], hit: (c: Cell) => boolean): void { if (!this.has(`walk:${id}`)) this.talks.push({ id, lines, hit }); }
  /** Two people talking to each other. You hear it when you pass, and it stops when you walk off. */
  overhear(id: string, at: string, lines: readonly Line[], reach = 6.5): void { const p = this.grid.at(at); this.talks.push({ id, lines, at: p, hit: (c) => Math.hypot(c.c * TILE - p.x, c.r * TILE - p.z) < reach }); }
  /** Before a scene, whatever they were still saying is said, so no line gets lost. */
  async finish(): Promise<void> {
    if (this.s.shared) return;
    const rest = this.queue.filter((q) => !q.at).flatMap((q, n) => (n ? [...q.lines] : q.lines.slice(this.i)));
    this.queue = [];
    this.i = this.left = 0;
    this.hush();
    const { about } = this.s;
    this.s.about = null;
    if (rest.length) await this.s.talk(rest);
    this.s.about = about;
  }
  private hush(): void { this.strip?.classList.add('hide'); this.s.root.classList.remove('talking'); this.shown = ''; }
  private chatter(dt: number): void {
    const { s } = this;
    if (!s.free || s.busy || s.log.fast) return void (this.shown && this.hush());
    const c = s.cell(s.me);
    for (const q of this.talks.filter((q) => q.hit(c))) {
      this.talks = this.talks.filter((k) => k !== q);
      // somebody else's talk waits for nobody, and doesn't wait in line either
      if (q.at && this.queue.length) { this.talks.push(q); continue; }
      this.queue.push(q);
      if (!q.at) this.set(`walk:${q.id}`);
    }
    const q = this.queue[0];
    if (!q) return void (this.shown && this.hush());
    if (q.at && Math.hypot(q.at.x - s.me.pos.x, q.at.z - s.me.pos.z) > 11) { this.queue.shift(); this.i = 0; return; }
    const [who, text] = q.lines[this.i];
    const key = `${q.id}${this.i}`;
    if (this.shown !== key) {
      if (!this.strip) { this.strip = $('div', 'aside'); this.strip.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.left = 0; }); }
      if (!this.strip.isConnected) s.root.append(this.strip);
      this.shown = key;
      this.left = 1.1 + text.length * 0.047;
      const face = s.faces.get(who);
      const im = $('img') as HTMLImageElement;
      if (face) im.src = face;
      im.alt = '';
      this.strip.style.setProperty('--c', CAST[who]?.tint ?? '#9fb0cc');
      this.strip.className = `aside${face ? '' : ' plain'}`;
      this.strip.replaceChildren(...(face ? [im] : []), $('div', '', ...(who ? [$('b', '', CAST[who]?.name ?? who)] : []), text));
      s.root.classList.add('talking');
      s.whose(who)?.gesture(s.now);
      s.blip(who, text.length);
    }
    this.left -= dt;
    if (this.left <= 0 && ++this.i >= q.lines.length) { this.queue.shift(); this.i = 0; }
  }
  private ticks: ((t: number, dt: number) => void)[] = [];
  /** Something that moves by itself for as long as you are here. */
  every(f: (t: number, dt: number) => void): void { this.ticks.push(f); }

  /* ---- every frame ---- */
  frame(t: number, dt: number): void {
    const { s } = this;
    this.chatter(dt);
    for (const f of this.ticks) f(t, dt);
    // a street full of people: only those near you are drawn
    if (this.people.size > 8) for (const w of this.people.values()) w.rig.root.visible = Math.hypot(w.pos.x - s.me.pos.x, w.pos.z - s.me.pos.z) < 27;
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
        // the second one follows the same line, so it turns where the first one turned
        const back = p.way.length > 1 ? p.k * len - i * 1.5 : -i * 1.5;
        const o = p.way[(p.leg - 1 + p.way.length) % p.way.length];
        const lo = Math.max(0.01, Math.hypot(o.x - a.x, o.z - a.z));
        const [fx, fz] = back >= 0 ? [a.x + ((b.x - a.x) * back) / len, a.z + ((b.z - a.z) * back) / len] : p.way.length > 1 ? [a.x + ((o.x - a.x) * -back) / lo, a.z + ((o.z - a.z) * -back) / lo] : [q.x + i * 1.4, q.z];
        r.root.position.set(fx, Math.abs(Math.sin(t * 7 + i)) * 0.05, fz);
        let d = (h - r.root.rotation.y) % (Math.PI * 2);
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        r.root.rotation.y += d * Math.min(1, dt * 6);
        r.rot('head', Math.sin(t * 2 + i) * 0.1, Math.sin(t * 1.3 + i * 2) * 0.35);
        for (const [n, k] of [['legFL', 0], ['legBR', 0], ['legFR', 1], ['legBL', 1], ['legL', 0], ['legR', 1]] as const) r.rot(n, Math.sin(t * 8 + k * Math.PI) * (p.wait > 0 ? 0 : 0.4));
      }
      if (s.free && !s.busy && !s.log.fast && (Math.hypot(q.x - s.me.pos.x, q.z - s.me.pos.z) < 1.7 || p.line?.(s.cell(s.me)))) { s.scene(); s.go(p.id); }
    }
    if (s.free && !s.busy) { const c = s.cell(s.me); const z = this.zones.find((q) => q.hit(c)); if (z) { s.scene(); s.go(z.id); } }
    for (const q of this.groups) {
      for (const id of q.plates) {
        const c = g.cell(id);
        const on = [s.me, s.pal].some((w) => { const p = s.cell(w); return p.c === c.c && p.r === c.r; }) || g.blocks.some((b) => b.c === c.c && b.r === c.r);
        if (on !== g.down.has(id)) { on ? g.down.add(id) : g.down.delete(id); E.app.snd.ui(on ? 'pick' : 'move'); }
      }
      const all = q.plates.every((id) => g.down.has(id));
      if (!all && this.tried === q.gate) this.tried = '';
      if (all && !g.opened.has(q.gate) && this.tried !== q.gate && s.free) { this.tried = q.gate; s.log.send({ k: 'gate', id: q.gate }); }
    }
    for (const b of this.bridges) { b.k += ((g.opened.has(b.ch) ? 1 : 0) - b.k) * Math.min(1, dt * 4.5); b.m.position.set(b.x + b.dx * (1 - b.k), -0.3 * Math.min(1, (1 - b.k) * 6), b.z + b.dz * (1 - b.k)); }
    for (const l of this.levers.values()) l.m.rotation.x += ((l.on ? -0.7 : 0.9) - l.m.rotation.x) * Math.min(1, dt * 10);
    if (!this.under.size) for (const l of this.fences.values()) for (const m of l) if (m.visible) m.position.y = Math.sin(t * 40 + m.position.x) * 0.008;
    void this.marks;
  }
  /** Put back what a part changed for everybody, like the light of the whole game. */
  readonly leaving: (() => void)[] = [];
  close(): void { for (const f of this.leaving.splice(0)) f(); this.strip?.remove(); this.s.root.classList.remove('talking'); for (const p of [...this.prowlers]) this.drop(p); for (const r of this.pets) r.dispose(); this.pets = []; }
}
export { halo };
