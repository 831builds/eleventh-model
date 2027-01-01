export type Hero = 'mags' | 'teo';
import { PARTS } from './chapters';
/** A place in the story: a part of the prologue, or the id of a part of a chapter. */
export type At = string;
/** One game in progress. `duo` names the shared game it belongs to, `when` is when it was last saved. */
export interface Save { who: Hero; at: At; kits: number; seen: string[]; done: boolean; started: boolean; duo?: string; when?: number; /** Seconds played, one number for each chapter. */ time?: number[] }
export const STAGES: At[] = ['yard', 'drain', 'gate', 'door', 'won', ...PARTS.map((p) => p.id)];
export const fresh = (p: Partial<Save> = {}): Save => ({ who: 'mags', at: 'yard', kits: 1, seen: [], done: false, started: false, ...p });
const ON = 'eleventh.slot';
const read = (k: string): any => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } };
const write = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private browsing: the game still runs */ } };

/** The save slots on this phone. Each holds a place in the story and its own robots. Slot 1 is where games from before there were slots live. */
export class Saves {
  readonly n = 5;
  get on(): number { const k = Number(read(ON)); return k >= 1 && k <= this.n ? Math.floor(k) : 1; }
  private key(kind: 'story' | 'squad', n: number): string { return `eleventh.${kind}${n > 1 ? `.${n}` : ''}`; }
  use(n: number): void { write(ON, n); }
  load(n = this.on): Save {
    const s = { ...(read(this.key('story', n)) ?? {}) };
    // somebody who had played everything there was, and now there is more: the story goes on where it stopped
    const more = s.done === true && s.started !== true && PARTS.some((p) => p.id === s.at) ? STAGES[STAGES.indexOf(s.at) + 1] : undefined;
    if (more) { s.at = more; s.started = true; s.done = false; }
    return fresh({
      who: s.who === 'teo' ? 'teo' : 'mags', at: STAGES.includes(s.at) ? s.at : 'yard', kits: Math.max(1, Math.min(3, Number(s.kits) || 1)),
      seen: Array.isArray(s.seen) ? s.seen.filter((x: unknown) => typeof x === 'string') : [], done: s.done === true, started: s.started === true,
      ...(typeof s.duo === 'string' ? { duo: s.duo } : {}), time: Array.isArray(s.time) ? s.time.map((x: unknown) => Math.max(0, Number(x) || 0)) : [], when: Number(s.when) || 0,
    });
  }
  put(s: Save, n = this.on): void { write(this.key('story', n), { ...s, when: Date.now() }); }
  level(n: number): number { return Math.max(1, Math.floor(Number(read(this.key('squad', n))?.lvl) || 1)); }
  used(n: number): boolean {
    const s = this.load(n);
    return s.started || s.done || this.level(n) > 1 || Number(read(this.key('squad', n))?.xp) > 0;
  }
  /** The first empty slot, or 0. */
  free(): number { return this.all().find((n) => !this.used(n)) ?? 0; }
  all(): number[] { return Array.from({ length: this.n }, (_, i) => i + 1); }
  /** The game to go on with: the slot in use, else the one played last. */
  latest(): number {
    if (this.load().started) return this.on;
    return this.all().filter((n) => this.load(n).started).sort((a, b) => this.load(b).when! - this.load(a).when!)[0] ?? 0;
  }
  clear(n: number): void { write(this.key('story', n), fresh()); write(this.key('squad', n), {}); }
}
