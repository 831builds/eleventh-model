import { E } from './engine';
import { Slots, type Seat } from './net';
import type { Room } from './Room';

interface Choice { unit: string; kind: string; target: string; h?: string; auto?: 1 }
const hash = (s: any): string => {
  let h = 7;
  for (const c of JSON.stringify([s.seed, s.round, s.compute, s.merge, s.kits, s.units.map((u: any) => [u.hp, u.acted, u.charge, u.strain, u.hot, u.shield, Object.entries(u.status).sort()])])) h = Math.imul(h ^ c.charCodeAt(0), 2654435761);
  return (h >>> 0).toString(36);
};
const roll = (): number => Math.random();

/** One fight on two phones. Both run the same rules from the same start. Only choices and results travel, never a press:
 *  each phone judges its own player. Every result has a numbered slot that can be filled once, so if one of you drops out
 *  the other phone fills the empty slots with a bot. */
export class Coop {
  readonly room: Room;
  readonly slots: Slots;
  readonly id: string;
  private n = 0;
  private dead = false;
  private f: any = null;
  private onFail: () => void;
  constructor(room: Room, id: string, onFail: () => void) { this.room = room; this.id = id; this.slots = new Slots(room.net!, id); this.onFail = onFail; }
  get me(): Seat { return this.room.net!.slot; }
  get them(): Seat { return this.room.net!.other; }
  bind(f: any): void { this.f = f; f.co = this; f.hud.who = (u: string) => (this.mine(u) ? '' : this.room.mateName); }
  close(): void { this.dead = true; this.slots.close(); }
  /** The next free slots. Both phones count the same way. */
  take(k: number): number { const n = this.n; this.n += k; return n; }

  /** Two robots each: Mags drives JACK and KETTLE, Teo drives PATCH and DOLLY. */
  owner(u: string): Seat {
    const mags = this.room.heroA === 'mags' ? 'a' : 'b';
    const teo = mags === 'a' ? 'b' : 'a';
    return u === 'jack' || u === 'kettle' ? mags : teo;
  }
  mine(u: string): boolean { return this.owner(u) === this.me; }

  private quietSince = 0;
  private gone(seat: Seat | 'bot'): boolean {
    if (seat === 'bot') return true;
    if (seat === this.me) return false;
    const p = this.room.net!.track.last;
    if (!this.room.mateHere || p?.a !== this.id || p.m === 'x') return true;
    if (p.m !== 'p') { this.quietSince = 0; return false; }
    this.quietSince ||= performance.now();
    return performance.now() - this.quietSince > 15000;
  }
  private fail(): never {
    if (!this.dead) { this.dead = true; this.onFail(); }
    throw E.quit;
  }
  private check(): void { if (this.dead || this.f?.quit) throw E.quit; }
  /** What goes in a slot that somebody else fills. If they are gone, a bot fills it. */
  async wait(n: number, seat: Seat | 'bot', auto: (() => unknown) | null, limit = Infinity): Promise<{ by: Seat; v: any }> {
    let spent = 0;
    for (let last = performance.now(); ;) {
      this.check();
      const e = this.slots.peek(n);
      if (e) return e;
      const now = performance.now();
      if (!E.app.clock.paused) spent += now - last;
      last = now;
      if (auto && !E.app.clock.paused && (this.gone(seat) || spent > limit * 1000)) {
        const r = await this.slots.put(n, auto());
        this.check();
        return r;
      }
      await new Promise<void>((ok) => {
        const off = this.slots.onChange(() => { off(); clearTimeout(t); ok(); });
        const t = setTimeout(() => { off(); ok(); }, 250);
      });
    }
  }
  /** My own result. It counts here at once. If a bot already answered for me, this phone steps out of the fight. */
  put(n: number, v: unknown): void { void this.slots.put(n, v).then((r) => { if (!r.won && !this.dead && JSON.stringify(r.v) !== JSON.stringify(v)) this.fail(); }).catch(() => {}); }

  /* ---- your turn: either of you can act whenever nobody else is ---- */
  async squadTurn(): Promise<void> {
    const { f } = this;
    const { alive, bot } = E.sim;
    f.snd.intensity = Math.max(1, f.level() - 1);
    for (;;) {
      f.check();
      this.check();
      if (f.s.over) return;
      const free = alive(f.s, 'squad').filter((u: any) => !u.acted);
      if (!free.length) break;
      f.aim();
      const slot = this.take(1);
      const mine = free.filter((u: any) => this.mine(u.id));
      const other = free.find((u: any) => !this.mine(u.id));
      const h = hash(f.s);
      const theirs = this.wait(slot, this.them, other ? () => ({ ...bot(f.s, other.id), auto: 1 }) : null, 45);
      theirs.catch(() => {});
      let got: { by: Seat; v: Choice };
      if (mine.length) {
        if (!mine.some((u: any) => u.id === f.sel)) f.sel = mine[0].id;
        f.choosing = true;
        f.look();
        f.show();
        if (f.set.teach && !f.taught.has('pick')) f.hud.hint('Pick an attack. Tap an enemy to switch target.', 'pick');
        const r = await Promise.race([new Promise<Choice>((ok, no) => { f.choice = ok; f.choiceNo = no; }).then((c) => ({ c })), theirs.then((g) => ({ g }))]);
        f.choice = f.choiceNo = null;
        f.choosing = false;
        f.taught.add('pick');
        f.hud.hint(null);
        f.hud.menu(f.s, null);
        got = 'c' in r ? await this.slots.put(slot, { ...r.c, h }) : r.g;
      } else {
        f.sel = null;
        f.everyone('wide');
        f.show();
        f.hud.menu(f.s, null);
        f.hud.say(`${this.room.mateName} is choosing`);
        got = await theirs;
        f.hud.say(null);
      }
      this.check();
      const { v } = got;
      if (v.h && v.h !== h) { console.warn('fight differs', slot, v.h, h); if (this.me === 'b') this.fail(); }
      f.sel = v.unit;
      await f.perform({ unit: v.unit, kind: v.kind, target: v.target, seat: v.auto ? 'bot' : got.by }, false);
      f.sel = null;
    }
    f.show();
  }

  /** Grades of an attack somebody else makes: one entry per hit, then an end. */
  grade(n: number, seat: Seat | 'bot', auto: () => unknown): Promise<any> { return this.wait(n, seat, auto).then((r) => r.v); }
  luck(): string { const e = roll(); return e < 0.15 ? 'perfect' : e < 0.85 ? 'good' : 'miss'; }
  guess(k: string): string { const e = roll(); const r = e < 0.15 ? 'parry' : e < 0.75 ? 'dodge' : 'hit'; return r === 'hit' ? r : k === 'wave' ? 'jump' : k === 'grab' ? 'dodge' : r; }

  /** Before an enemy strikes: whoever it is coming for starts, and a phone that only watches starts a moment later. */
  async ready(base: number, targets: string[]): Promise<void> {
    const seats = new Set(targets.filter((u) => E.sim.unit(this.f.s, u).hp > 0).map((u) => this.owner(u)));
    const at = (s: Seat): number => base + (s === 'a' ? 0 : 1);
    if (seats.has(this.me)) this.slots.put(at(this.me), 1).catch(() => {});
    if (!seats.has(this.them)) return;
    await this.wait(at(this.them), this.them, () => 1);
    if (!seats.has(this.me)) await this.f.clock.wait(0.35);
  }
}
