// The room two phones share. Carried over from Last Call Valley (net.js, colog.js), same database, same rules.
// `fb` holds the Firebase functions, passed in, so the tests can bring their own.
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rand = (n: number): string => [...crypto.getRandomValues(new Uint32Array(n))].map((q) => ABC[q % 32]).join('');
export const newId = (): string => rand(8);
export const newRoom = (): string => rand(24);
export const readLink = (t: string): string | null => String(t || '').match(/(?:#k=|^\s*)([A-HJ-NP-Z2-9]{24})\s*$/)?.[1] ?? null;
export const denied = (e: any): boolean => /permission.denied/i.test(`${e?.code ?? ''} ${e?.message ?? ''}`);
export type Seat = 'a' | 'b';
const AWAY = 12;
const BEAT = 5;
const STEP = 0.12;

/** A code two people made up, turned into a room name that doesn't give the code away. */
export async function roomOf(words: string): Promise<string | null> {
  const w = String(words || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  if ([...w].length < 6) return null;
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('eleventh model room 1|' + w)));
  return [...h.slice(0, 24)].map((q) => ABC[q % 32]).join('');
}

/** f free, g holding a block, s in a scene, p paused, x watching a fight finish, l lobby, r in a private talk */
export interface Pos { x: number; z: number; h: number; m: string; a: string; t: number }
export const pack = (p: Pos): string => [Math.round(p.x * 50), Math.round(p.z * 50), Math.round(p.h * 100), p.m, p.a, Math.round(p.t * 1000)].join();
export function unpack(s: string): Pos | null {
  const v = String(s).split(',');
  if (v.length !== 6 || ![0, 1, 2, 5].every((i) => v[i] !== '' && Number.isFinite(+v[i]))) return null;
  return { x: +v[0] / 50, z: +v[1] / 50, h: +v[2] / 100, m: v[3].slice(0, 1), a: v[4].slice(0, 20), t: +v[5] / 1000 };
}

/** Positions arrive in lumps. This plays them back a little late, so walking looks smooth. */
export class Track {
  private q: Pos[] = [];
  private off: number | null = null;
  private late = 0.2;
  private jit = 0;
  private clock: number | null = null;
  private at = 0;
  last: Pos | null = null;
  push(p: Pos, now: number): void {
    this.last = p;
    const off = now - p.t;
    this.off = this.off === null ? off : Math.min(off, this.off + 0.002);
    this.jit = Math.max(off - this.off, this.jit * 0.96);
    this.late += (Math.max(0.15, Math.min(0.9, STEP + this.jit + 0.03)) - this.late) * 0.2;
    const l = this.q[this.q.length - 1];
    if (l && p.t <= l.t) { if (p.t < l.t - 5) { this.q = []; this.off = off; this.clock = null; } else return; }
    if (l && p.t - l.t > STEP * 2.5) this.q.push({ ...l, t: p.t - STEP });
    this.q.push(p);
    if (this.q.length > 24) this.q.shift();
  }
  view(now: number): Pos | null {
    const { q } = this;
    if (!q.length || this.off === null) return null;
    const aim = now - this.off - this.late;
    const dt = now - (this.at || now);
    this.at = now;
    this.clock = this.clock === null || Math.abs(aim - this.clock) > 1.5 ? aim : this.clock + dt * (1 + Math.max(-0.3, Math.min(0.3, (aim - this.clock) * 1.2)));
    const t = this.clock;
    while (q.length > 2 && q[1].t <= t) q.shift();
    const [a, b] = q;
    if (!b || t <= a.t) return a;
    const k = Math.min(1, (t - a.t) / Math.max(0.001, b.t - a.t));
    if (a.a !== b.a || Math.hypot(b.x - a.x, b.z - a.z) > 4) return b;
    return { ...b, x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
  }
}

export interface Key { code: string; slot: Seat; key: string }
export interface Store { room(code: string): Key | null; sat(k: Key): void }
export interface Mate { name: string; w: string; wt: number; vo: string; v: number }

export class Net {
  fb: any;
  store: Store;
  db: any;
  auth: any;
  uid = '';
  code: string | null = null;
  slot: Seat = 'a';
  key = '';
  online = false;
  full = false;
  state: 'none' | 'here' | 'away' = 'none';
  mate: Mate | null = null;
  story: Record<string, { by: Seat; v?: string }> = {};
  acked = '';
  track = new Track();
  on: { state?(s: string): void; mate?(): void; story?(): void; ack?(): void; kicked?(): void; link?(on: boolean): void } = {};
  private skew = 0;
  private seen: number | null = null;
  private gone = false;
  private offs: (() => void)[] = [];
  private info: unknown = null;
  private nextBeat = 0;
  private beatOut: { t: number } | null = null;
  private nextTry = 0;
  private sent: Pos | null = null;
  private sentAt = 0;
  private out = 0;
  private dirty = true;

  constructor(fb: any, store: Store) { this.fb = fb; this.store = store; }
  now(): number { return performance.now() / 1000; }
  get other(): Seat { return this.slot === 'a' ? 'b' : 'a'; }
  r(path: string): any { return this.fb.ref(this.db, path); }
  room(p: string): any { return this.r(`rooms/${this.code}/${p}`); }

  async start(cfg: any, emu?: { host: string; port: number; auth: string }): Promise<void> {
    const F = this.fb;
    const app = F.initializeApp(cfg, 'eleventh');
    this.db = F.getDatabase(app);
    this.auth = F.getAuth(app);
    if (emu) { F.connectDatabaseEmulator(this.db, emu.host, emu.port); F.connectAuthEmulator(this.auth, emu.auth, { disableWarnings: true }); }
    await this.auth.authStateReady();
    if (!this.auth.currentUser) await F.signInAnonymously(this.auth);
    this.uid = this.auth.currentUser.uid;
    F.onValue(this.r('.info/serverTimeOffset'), (s: any) => { this.skew = s.val() || 0; });
    F.onValue(this.r('.info/connected'), (s: any) => {
      const on = s.val() === true;
      if (on !== this.online) { this.online = on; this.out = 0; this.beatOut = null; this.on.link?.(on); }
      if (on && this.code) void this.arrive();
    });
  }
  private async knock(id: string): Promise<void> {
    for (let i = 0; ; i++) {
      try { await this.fb.set(this.r('knock/' + this.uid), { c: id, at: this.fb.serverTimestamp() }); return; } catch (e) {
        if (!denied(e) || i > 3) throw e;
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
  }
  /** Sits down: in the seat this phone had, or in a free one. */
  async open(id: string): Promise<void> {
    await this.knock(id);
    const seats = async (): Promise<any> => (await this.fb.get(this.r(`rooms/${id}/seat`))).val() || {};
    let s = await seats();
    const mine = this.store.room(id);
    const had = (['a', 'b'] as const).find((k) => s[k] === this.uid);
    if (had) return this.sit(id, had, mine?.slot === had ? mine.key : undefined);
    if (mine) {
      try {
        await this.fb.set(this.r(`claims/${id}/${mine.slot}/${this.uid}`), mine.key);
        if (await this.take(id, mine.slot)) return this.sit(id, mine.slot, mine.key);
      } catch (e) { if (!denied(e)) throw e; }
    }
    for (let i = 0; i < 3; i++) {
      const k = (['a', 'b'] as const).find((q) => !s[q]);
      if (!k) break;
      if (await this.take(id, k)) return this.sit(id, k);
      s = await seats();
    }
    throw new Error('full');
  }
  private async take(id: string, slot: Seat): Promise<boolean> {
    try { await this.fb.update(this.r(`rooms/${id}`), { ['seat/' + slot]: this.uid, ['on/' + slot]: this.fb.serverTimestamp() }); return true; } catch (e) { if (denied(e)) return false; throw e; }
  }
  private async sit(code: string, slot: Seat, key = rand(12)): Promise<void> {
    this.leave();
    Object.assign(this, { code, slot, key });
    this.store.sat({ code, slot, key });
    await this.fb.set(this.r(`keys/${code}/${slot}`), key);
    const o = this.other;
    const w = (p: string, f: (v: any) => void): Promise<void> => new Promise((ok) => {
      this.offs.push(this.fb.onValue(this.room(p), (s: any) => { f(s.val()); ok(); }, () => { ok(); this.on.kicked?.(); }));
    });
    const first = [
      w('seat', (v) => { this.full = !!v?.[o]; if (v?.[slot] !== this.uid) this.on.kicked?.(); else this.on.mate?.(); }),
      w('me/' + o, (v) => { this.mate = cleanMate(v); this.on.mate?.(); }),
      w('story', (v) => { this.story = v || {}; this.on.story?.(); }),
    ];
    void w('on/' + o, (v) => {
      if (v === null) return;
      this.gone = v === 0;
      this.seen = this.now() - (this.seen === null ? Math.max(0, (Date.now() + this.skew - v) / 1000) : 0);
      this.check();
    });
    void w('at/' + o, (v) => { const p = v && unpack(v); if (p) this.track.push(p, this.now()); });
    void w('ack/' + o, (v) => { this.acked = String(v ?? ''); this.on.ack?.(); });
    await Promise.all(first);
    if (this.online) await this.arrive();
  }
  leave(): void {
    for (const f of this.offs) f();
    this.offs = [];
    if (this.code) this.fb.set(this.room('on/' + this.slot), 0).catch(() => {});
    Object.assign(this, { code: null, story: {}, full: false, mate: null, seen: null, gone: false, state: 'none', sent: null, acked: '', track: new Track(), info: null });
  }
  private async arrive(): Promise<void> {
    const on = this.room('on/' + this.slot);
    try {
      await this.fb.onDisconnect(on).set(0);
      this.beatOut = null;
      this.nextBeat = 0;
      this.dirty = true;
      if (this.info) await this.fb.set(this.room('me/' + this.slot), JSON.stringify(this.info));
      this.tick();
    } catch { /* the next connection tries again */ }
  }
  hello(info: unknown): void {
    this.info = info;
    if (this.code && this.online) this.fb.set(this.room('me/' + this.slot), JSON.stringify(info)).catch(() => {});
  }
  tick(pos?: Pos): void {
    const t = this.now();
    const F = this.fb;
    if (!this.code) return;
    if (this.online && t >= this.nextBeat && !this.beatOut) {
      this.nextBeat = t + BEAT;
      const b = (this.beatOut = { t });
      const done = (): void => { if (this.beatOut === b) this.beatOut = null; };
      F.set(this.room('on/' + this.slot), F.serverTimestamp()).then(done, done);
    }
    // the line went quiet: open a new one, and keep trying at an even pace
    if (this.beatOut && t - this.beatOut.t > 7) { this.beatOut = null; this.online = false; this.on.link?.(false); F.goOffline(this.db); F.goOnline(this.db); }
    if (this.online) this.nextTry = t + 6;
    else if (t > this.nextTry) { this.nextTry = t + 6; F.goOffline(this.db); F.goOnline(this.db); }
    this.check();
    if (pos) this.sendPos(pos, t);
  }
  private sendPos(p: Pos, t: number): void {
    const l = this.sent;
    const turn = !l || l.m !== p.m || l.a !== p.a;
    const moved = l && (Math.hypot(l.x - p.x, l.z - p.z) > 0.02 || Math.abs(l.h - p.h) > 0.15);
    if (!(turn || moved || this.dirty) || (!turn && t - this.sentAt < STEP)) return;
    if (!this.online || this.out >= (turn ? 5 : 3)) { this.dirty = true; return; }
    this.dirty = false;
    this.sentAt = t;
    this.sent = { ...p };
    this.out++;
    const done = (): void => { this.out = Math.max(0, this.out - 1); };
    this.fb.set(this.room('at/' + this.slot), pack({ ...p, t })).then(done, done);
  }
  private check(): void {
    const s = this.seen === null ? 'none' : this.gone || this.now() - this.seen > AWAY ? 'away' : 'here';
    if (s !== this.state) { this.state = s; this.on.state?.(s); }
  }
  /** A step of the story, written once by whoever gets there first. */
  async mark(step: string, v = ''): Promise<boolean> {
    try { await this.fb.set(this.room('story/' + step), { by: this.slot, at: this.fb.serverTimestamp(), v }); return true; } catch (e) { if (denied(e)) return false; throw e; }
  }
  ack(id: string): void { this.fb.set(this.room('ack/' + this.slot), id).catch(() => {}); }
}
export const cleanName = (t: unknown): string => String(t ?? '').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
function cleanMate(v: unknown): Mate | null {
  try {
    const m = JSON.parse(String(v));
    return m && { name: cleanName(m.name), w: m.w === 'teo' ? 'teo' : m.w === 'mags' ? 'mags' : '', wt: Number(m.wt) || 0, vo: /^[A-Z2-9]{0,8}$/.test(m.vo) ? m.vo : '', v: Number(m.v) || 0 };
  } catch { return null; }
}

/* ---------------------------------------------------------------- numbered lists both phones play back ---- */
const no = (n: number): string => String(n).padStart(4, '0');
interface Raw { by: Seat; id: string; c: string }

/** Write-once slots under fight/{id}/log. Whoever writes a slot first wins it. */
export class Slots {
  readonly net: Net;
  readonly id: string;
  data: Record<string, Raw> = {};
  /** Entries this phone wrote that the database has not confirmed yet. */
  private unsure = new Set<string>();
  private wakes = new Set<() => void>();
  private off: (() => void) | null = null;
  constructor(net: Net, id: string) { this.net = net; this.id = id; }
  protected path(p: string): any { return this.net.room(`fight/${this.id}/${p}`); }
  async begin(setup: () => unknown): Promise<any> {
    let v = (await this.net.fb.get(this.path('start'))).val();
    if (!v) {
      try { await this.net.fb.set(this.path('start'), JSON.stringify(setup())); } catch (e) { if (!denied(e)) throw e; }
      v = (await this.net.fb.get(this.path('start'))).val();
    }
    await new Promise<void>((ok) => { this.off = this.net.fb.onValue(this.path('log'), (s: any) => { this.data = s.val() || {}; ok(); this.wake(); }, () => ok()); });
    return JSON.parse(v);
  }
  close(): void { this.off?.(); this.off = null; this.wakes.clear(); }
  onChange(f: () => void): () => void { this.wakes.add(f); return () => this.wakes.delete(f); }
  private wake(): void { for (const f of [...this.wakes]) f(); }
  /** What is in a slot, once the database has accepted it. */
  peek(n: number): { by: Seat; v: any } | null {
    const e = this.data[no(n)];
    return e && !this.unsure.has(e.id) ? { by: e.by, v: JSON.parse(e.c) } : null;
  }
  get size(): number { let n = 0; while (this.peek(n)) n++; return n; }
  /** Tries to fill a slot. Gives back what ended up in it. */
  async put(n: number, v: unknown): Promise<{ by: Seat; v: any; won: boolean }> {
    const id = newId();
    const c = JSON.stringify(v);
    const p = this.path('log/' + no(n));
    this.unsure.add(id);
    try {
      await this.net.fb.set(p, { by: this.net.slot, id, c });
      this.data = { ...this.data, [no(n)]: { by: this.net.slot, id, c } };
      return { by: this.net.slot, v, won: true };
    } catch (e) {
      if (!denied(e)) throw e;
      // the other phone was first. Its entry can get here a moment after the refusal, so look more than once
      let there: Raw | null = null;
      for (let i = 0; i < 40 && !there; i++) {
        there = (await this.net.fb.get(p)).val() as Raw | null;
        if (there) break;
        await new Promise((r) => setTimeout(r, 100));
        // refused, and nobody is there: ask again
        if (i % 10 === 9) try { await this.net.fb.set(p, { by: this.net.slot, id, c }); there = { by: this.net.slot, id, c }; } catch (again) { if (!denied(again)) throw again; }
      }
      if (!there) throw e;
      this.data = { ...this.data, [no(n)]: there };
      return { by: there.by, v: JSON.parse(there.c), won: there.id === id };
    } finally { this.unsure.delete(id); this.wake(); }
  }
}

export interface Ev { k: string; by?: Seat; [x: string]: any }
/** What has happened in one part of the story, in order. The story takes the entries one at a time, when it is ready for them. */
export interface Log { next(): Promise<Ev>; send(e: Ev): void; readonly fast: boolean; ahead(k: string): boolean; readonly id: string; close(): void }

export class LocalLog implements Log {
  readonly id = '';
  readonly fast = false;
  private q: Ev[] = [];
  private want: ((e: Ev) => void) | null = null;
  send(e: Ev): void { this.q.push(e); this.pump(); }
  private pump(): void { if (this.want && this.q.length) { const f = this.want; this.want = null; f(this.q.shift()!); } }
  next(): Promise<Ev> { return new Promise((ok) => { this.want = ok; this.pump(); }); }
  ahead(k: string): boolean { return this.q.some((e) => e.k === k); }
  close(): void { this.want = null; }
}

export class RoomLog implements Log {
  readonly id: string;
  private s: Slots;
  private at = 0;
  private tail = 0;
  private want: ((e: Ev) => void) | null = null;
  private line: Promise<unknown> = Promise.resolve();
  private shut = false;
  constructor(net: Net, id: string) { this.id = id; this.s = new Slots(net, id); }
  async begin(setup: () => unknown): Promise<any> {
    const v = await this.s.begin(setup);
    this.tail = this.s.size;
    this.s.onChange(() => this.pump());
    return v;
  }
  /** True while catching up on things that happened before this phone came in. */
  get fast(): boolean { return this.at < this.tail; }
  private pump(): void {
    if (!this.want) return;
    const e = this.s.peek(this.at);
    if (!e) return;
    const f = this.want;
    this.want = null;
    this.at++;
    f({ ...e.v, by: e.by });
  }
  next(): Promise<Ev> { return new Promise((ok) => { this.want = ok; this.pump(); }); }
  ahead(k: string): boolean { for (let i = this.at, e; (e = this.s.peek(i)); i++) if (e.v.k === k) return true; return false; }
  /** Written one after another. If the other phone took the place, it goes in the next one. */
  send(e: Ev): void {
    this.line = this.line.then(async () => {
      for (let i = 0; i < 60 && !this.shut; i++) {
        try { if ((await this.s.put(this.s.size, e)).won) return; } catch { await new Promise((r) => setTimeout(r, 700)); }
      }
    });
  }
  close(): void { this.shut = true; this.want = null; this.s.close(); }
}
