import * as THREE from 'three';
import { Area } from './Area';
import { $, btn, cable, CHROME, cyl, E, focus, glow, halo, mood, PAINT, place, portrait, PropBuilder, rbox, ring, Rig, RUBBER, sign, STEEL, type FightDef } from './engine';
import { TILE, type Cell } from './Grid';
import { AFTER, L, type Line, type Who } from './lines';
import { DRAIN, YARD } from './maps';
import { closeUp, mags, sal as salRig, teo } from './heroes';
import { boltz } from './people';
import { CAST } from './cast';
import { hideArenas } from './arenas';
import { DRAFTS, PARTS, partOf } from './chapters';
import { Tale } from './chapters/tale';
import { Coop } from './coop';
import { LocalLog, RoomLog, type Ev, type Log, type Pos } from './net';
import type { Room } from './Room';
import { frameShot, type Seen } from './shot';
import { fresh, Saves, STAGES as ORDER, type At, type Hero, type Save } from './Saves';
import { Skyline } from './Skyline';
import { horizon } from './town';
import { DRESS } from './dressing';
import { PROPS } from './props';
import { SKINS } from './look';
import { Walker } from './Walker';

interface Spot { id: string; x: number; z: number; reach: number; label: string; run: () => Promise<void> | void; when?: () => boolean; goal?: () => boolean; top?: number; /** When somebody has more than one thing to say, this one goes first. */ first?: boolean }

const WHERE: Record<string, string> = { yard: 'The pump yard', drain: 'The storm drain', gate: 'The sluice room', door: 'The last door', won: 'The hand switch', ...Object.fromEntries([...PARTS, ...DRAFTS].map((p) => [p.id, p.where])) };
/** What a player has when they get to each part, for level select. */
const TRY: Record<string, { lvl: number; xp: number; kits: number; text: string }> = {
  yard: { lvl: 1, xp: 0, kits: 1, text: 'Walking, talking and the blackout' },
  drain: { lvl: 1, xp: 0, kits: 2, text: 'Two-person gate, then one Repo Hound' },
  gate: { lvl: 1, xp: 55, kits: 3, text: 'Water puzzle, then two Repo Hounds' },
  door: { lvl: 2, xp: 60, kits: 3, text: 'The fight with BOLTZ' },
  won: { lvl: 3, xp: 30, kits: 3, text: 'The hand switch and the ending' },
  ...Object.fromEntries([...PARTS, ...DRAFTS].map((p) => [p.id, p.try])),
};
const CHAPTERS = ['Prologue: Lights Out', 'Chapter 1: Brownout', 'Chapter 2: Thaw', 'Chapter 3: Commons'];
/** How high props stand, so the camera only climbs over the ones that hide somebody. */
const TOP: Record<string, number> = { '': 0.6, desk: 0.8, table: 0.8, chair: 0.8, bed: 0.7, cone: 0.4, bollard: 0.7, fire: 0.9, plant: 1, net: 0.8, lamp: 0.4, crate: 1.4, barrel: 1, ice: 1.2, monitor: 1.1, console: 1.4, bench: 0.7, hatch: 0.5, exit: 0.3, wreck: 1, container: 2.6, van: 2.4, tree: 0.9, fruit: 0.9, hedge: 0.9, picket: 0.9, post: 0.4, seat: 0.7, tub: 0.9, letterbox: 1.1, fountain: 1.9, swings: 0.6, way: 0.4, car: 1.5, shut: 2.6, shelf: 2.2, rack: 2.2, transformer: 2.4, crane: 2.6 };
const chapterOf = (at: At): number => partOf(at)?.chapter ?? 0;
const FIGHTS: Record<string, FightDef> = {
  first: { id: 'first', name: 'Repo Hound', blurb: '', foes: ['hound'], level: 1, bpm: 118, music: 'drip', place: 'drain' },
  pair: { id: 'pair', name: 'Two Repo Hounds', blurb: '', foes: ['hound', 'hound'], level: 1, bpm: 118, music: 'drip', place: 'drain' },
  boltz: { id: 'boltz', name: 'BOLTZ', blurb: '', foes: ['boltz'], level: 1, bpm: 112, music: 'lecture', place: 'drain' },
};
const same = (a: Cell, b: Cell): boolean => a.c === b.c && a.r === b.r;

/** The prologue: two people, a pump yard and a storm drain. */
export class Story {
  on = false;
  root = $('div', 'tale-ui');
  goalBox = $('div', 'goal hide');
  nudge = $('div', 'nudge hide');
  stick = $('div', 'stick rest hide', $('i'));
  useKey!: HTMLButtonElement;
  sendKey!: HTMLButtonElement;
  pauseKey!: HTMLButtonElement;
  chat = $('div', 'chat hide');
  dark = $('div', 'dark');
  faces = new Map<Who, string>();

  area: Area | null = null;
  sky: Skyline | null = null;
  me!: Walker;
  pal!: Walker;
  extras: Walker[] = [];
  boltz: Walker | null = null;
  lever: THREE.Object3D | null = null;
  marks: THREE.Mesh[] = [];
  spots: Spot[] = [];
  near: Spot | null = null;

  /** True while a scene runs, so your thumbs do nothing. */
  busy = true;
  free = false;
  watch: { pos: [number, number, number]; look: [number, number, number]; fov: number; speed: number } | null = null;
  thumb: { id: number; x: number; y: number; dx: number; dy: number } | null = null;
  keys = new Set<string>();
  grab: string | null = null;
  slide: { t0: number; from: THREE.Vector3; to: THREE.Vector3; w: Walker }[] = [];
  trail: THREE.Vector3[] = [];
  sent: { cells: Cell[]; plate: string } | null = null;
  stuck = 0;
  latched = false;
  last = 0;
  stepsMe = 0;
  timers: { t: number; ok: () => void }[] = [];
  noes = new Set<(e: unknown) => void>();
  next: (() => void) | null = null;
  rain: GainNode | null = null;
  idle = 0;
  tip = '';

  readonly room: Room;
  /** What happens in the story, in order. Alone it is a list on this phone, with a friend it is shared. */
  log: Log = new LocalLog();
  /** Playing in a room with a friend, present or not. */
  shared = false;
  run = 0;
  /** Counts the shared lines and the fights, the same on both phones. */
  line = 0;
  bout = 0;
  fightId = '';
  out = false;
  solo = false;
  trip: { s: string; f: () => boolean } | null = null;
  poke: (() => void) | null = null;

  constructor(room: Room) {
    this.room = room;
    room.where = () => this.mine();
    room.onAck = () => this.poke?.();
    room.enter = () => this.open('duo');
    room.gone = () => { if (this.on) E.app.menu(); };
    window.addEventListener('pointerdown', (e) => this.down(e));
    window.addEventListener('pointermove', (e) => this.move(e));
    for (const n of ['pointerup', 'pointercancel'] as const) window.addEventListener(n, (e) => { if (this.thumb?.id === e.pointerId) this.lift(); });
    window.addEventListener('keydown', (e) => {
      if (!this.live() || e.repeat) return;
      this.keys.add(e.code);
      if (this.next && ['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); this.next(); } else if (['KeyE', 'Space'].includes(e.code)) { e.preventDefault(); this.use(); } else if (e.code === 'KeyQ') this.send();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => { this.keys.clear(); this.lift(); });
  }

  /* ---------------------------------------------------------------- menu ---- */
  readonly saves = new Saves();
  save: Save = this.saves.load();
  /** Continue and New game. */
  cards(go: { saves: () => void }): HTMLElement[] {
    const { saves } = this;
    const n = saves.latest();
    const s = saves.load(n || undefined);
    const start = btn(`fight new${n ? '' : ' tale'}`, () => { if (!this.begin()) go.saves(); },
      $('div', '', $('b', '', 'New game'), $('span', '', n ? 'In a save slot of its own' : 'Prologue: Lights Out. The night it started')));
    const load = btn('fight load', go.saves, $('div', '', $('b', '', 'Saved games'), $('span', '', `${saves.all().filter((k) => saves.used(k)).length} of ${saves.n} slots used`)));
    return n ? [btn('fight tale go', () => this.resume(n), $('div', '', $('b', '', 'Continue'), $('span', '', `Save ${n}. ${CHAPTERS[chapterOf(s.at)].split(':')[0]}: ${this.title1(s)}`))), $('div', 'duo', start, load)] : [start, load];
  }
  title1(s: Save): string { return `${WHERE[s.at]}, as ${s.who === 'mags' ? 'Mags' : 'Teo'}`; }
  pickSlot(n: number): void { this.saves.use(n); E.lend(0); this.save = this.saves.load(n); }
  resume(n: number): void { this.pickSlot(n); if (this.save.duo) { delete this.save.duo; this.saves.put(this.save); } this.open('go'); }
  /** A new game in an empty slot. False when there is none. */
  begin(n = this.saves.free()): boolean {
    if (!n) return false;
    this.saves.clear(n);
    this.pickSlot(n);
    this.open('new');
    return true;
  }
  /** The page with all save slots. */
  slots(draw: () => void): HTMLElement[] {
    const { saves } = this;
    return saves.all().map((n) => {
      if (!saves.used(n)) return btn('fight slot empty', () => void this.begin(n), $('em', '', String(n)), $('div', '', $('b', '', 'Empty'), $('span', '', 'Start a new game here')));
      const s = saves.load(n);
      const when = s.when ? new Date(s.when).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
      const open = btn('fight slot', () => {
        if (s.started) return this.resume(n);
        const again = (): void => { this.pickSlot(n); this.keep({ ...fresh(), done: s.done }); this.open('new'); };
        if (!s.done) return again();
        const p = this.panel($('h2', '', `Save ${n}: finished`), $('p', '', 'You have played everything that is built so far. You can start again with these robots.'), $('div', 'row', btn('main', () => { p.remove(); again(); }, 'Play it again'), btn('', () => p.remove(), 'Close')));
      }, $('em', '', String(n)), $('div', '', $('b', '', s.started ? WHERE[s.at] : s.done ? 'Finished so far' : 'Not started yet'), $('span', '', `${s.started ? `${s.who === 'mags' ? 'Mags' : 'Teo'}. ` : ''}Robots level ${saves.level(n)}${when ? `. ${when}` : ''}`)));
      const del = btn('fight del', () => {
        const p = this.panel($('h2', '', `Delete save ${n}?`), $('p', '', 'The place in the story and the robots in this slot are gone for good.'), $('div', 'row', btn('', () => { p.remove(); saves.clear(n); if (n === saves.on) this.pickSlot(n); draw(); }, 'Delete it'), btn('main', () => p.remove(), 'Keep it')));
      }, 'Delete');
      return $('div', 'duo', open, del);
    });
  }
  /** Level select: every part of the story that is built, with a borrowed squad. Nothing here touches the save. */
  levels(): HTMLElement[] {
    const all = [...ORDER, ...DRAFTS.map((p) => p.id)];
    return all.flatMap((at, i) => [...(i === 0 || chapterOf(all[i - 1]) !== chapterOf(at) ? [$('h3', 'chap', `${CHAPTERS[chapterOf(at)]}${ORDER.includes(at) ? '' : ' (being built)'}`)] : []), btn('fight level', () => this.open('try', at), $('em', '', String(i + 1)), $('div', '', $('b', '', WHERE[at]), $('span', '', TRY[at].text)), $('small', '', `Squad level ${TRY[at].lvl}`))]);
  }
  /** Who you play in level select. */
  tryAs: Hero = 'mags';
  trying = false;
  where(at = this.save.at as string): string { return WHERE[at] ?? WHERE.yard; }
  get fresh(): boolean { return !this.save.started || this.save.at === 'yard'; }
  /** With a friend, from the beginning: your own game stays in its slot. */
  forget(): void { this.save = fresh({ who: this.save.who }); }
  help(): string {
    return (this.shared ? 'Your friend keeps playing while you are paused. Hold the green button to talk. A text box moves on when you have both tapped. ' : '') + 'Left thumb: walk. The round button on the right: look, talk, pull, grab. The blue button sends your partner to hold a plate, or calls them back. The game is saved each time you reach a new room.';
  }
  keep(p: Partial<Save> = {}): void {
    Object.assign(this.save, p);
    // level select saves nothing, and with a friend the one who opened the room keeps the save
    if (this.trying || this.noSlot) return;
    this.saves.put(this.save);
  }
  noSlot = false;
  /** In level select: is this game not in a slot yet? */
  get loose(): boolean { return this.on && this.trying && ORDER.includes(this.save.at); }
  /** Level select turns into a real game, in an empty slot. Gives back the slot, or 0 when all are full. */
  keepTry(): number {
    const n = this.saves.free();
    if (!n || !this.trying) return 0;
    this.saves.use(n);
    this.trying = false;
    E.keepSquad();
    this.keep();
    return n;
  }
  /** What the Unstuck button offers. */
  rescue(): { text: string; ways: [string, () => void][] } {
    const back: [string, () => void] = [this.human ? 'Put me next to my friend' : 'Put me back at the start', () => this.putBack()];
    const walk = this.free && !this.busy && !this.fightId && this.area?.group.visible;
    if (this.shared) return { text: walk ? 'This moves you out of whatever you are stuck in. If that is not enough, go to the main menu, then Two players and Go back in. You come back in where the game is now.' : 'Go to the main menu, then Two players and Go back in. You come back in where the game is now, and nothing is lost.', ways: walk ? [back] : [] };
    return { text: `${walk ? 'Go back to where you came in, with everything as it is now. Or' : 'You can'} start this part again: ${WHERE[this.save.at]}. Doors, boxes and water are reset.`, ways: [...(walk ? [back] : []), ['Start this part again', () => this.redo()]] };
  }
  putBack(): void {
    this.letGo();
    this.lift();
    this.slide = [];
    if (this.human) return this.beside(this.pal);
    this.come();
    const g = this.area!.grid;
    const home = this.tale ? g.cell('S') : null;
    const [c, r] = home ? [home.c, home.r] : ({ yard: [7, 7], drain: [6, 22], gate: [6, 13], door: [8, 5], won: [8, 5] } as Record<string, readonly [number, number]>)[this.save.at] ?? [1, 1];
    const at = [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, d]) => ({ c: c + a, r: r + d })).find((p) => g.passable(p.c, p.r)) ?? { c, r };
    this.put(this.me, at.c, at.r, Math.PI);
    this.beside();
    this.follow(true);
  }
  /** Starts the current part again from its checkpoint, whatever state things are in. */
  redo(): void {
    const all = [...this.noes];
    this.noes.clear();
    this.timers = [];
    this.next = null;
    this.poke = null;
    for (const no of all) no(E.quit);
    E.app.out();
    this.log.close();
    this.log = new LocalLog();
    this.fightId = '';
    this.solo = false;
    this.root.querySelectorAll('.title-card').forEach((q) => q.remove());
    this.chat.classList.add('hide');
    this.dark.classList.add('on');
    E.app.ui.append(this.root);
    setTimeout(() => { if (this.on) void this.acts().catch((e) => { if (e !== E.quit) throw e; }); }, 60);
  }

  open(how: 'new' | 'go' | 'try' | 'duo', at: At = 'yard'): void {
    const { app } = E;
    const shared = how === 'duo';
    this.shared = shared;
    this.trying = how === 'try';
    if (this.trying) {
      this.save = fresh({ who: this.tryAs, at, kits: TRY[at].kits, started: true });
      E.lend(TRY[at].lvl, TRY[at].xp);
    }
    app.begin();
    // asking the graphics card after every shader whether it is happy takes longer than making them
    app.stage.renderer.debug.checkShaderErrors = false;
    this.on = true;
    this.root = $('div', 'tale-ui');
    this.root.querySelector('.aside')?.remove();
    this.chat.classList.add('hide'); // words from a scene you left halfway
    this.pauseKey = btn('pause hide', () => app.pause(), 'II');
    this.pauseKey.setAttribute('aria-label', 'Pause');
    const key = (cls: string, f: () => void): HTMLButtonElement => {
      const b = btn(cls, () => {});
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 120); if (this.live()) f(); });
      return b;
    };
    this.useKey = key('use idle hide', () => this.use());
    this.sendKey = key('send hide', () => this.send());
    this.root.append(this.goalBox, this.nudge, this.stick, this.sendKey, this.useKey, this.pauseKey, this.chat, this.dark, this.savedBox);
    this.checkAt = Date.now();
    this.passed = false;
    this.chat.classList.add('hide');
    app.ui.append(this.root);
    this.makeFaces();
    this.rainOn();
    app.snd.play('drain');
    app.snd.intensity = 0;
    void (shared ? this.together() : this.tell()).catch((e) => { if (e !== E.quit) throw e; });
  }
  /** The menu is taking over. */
  stop(): void {
    if (!this.on) return;
    this.on = false;
    this.log.close();
    this.coop?.close();
    this.coop = null;
    if (this.shared) this.room.leave();
    this.shared = false;
    if (this.trying) E.lend(0);
    this.trying = this.noSlot = false;
    this.save = this.saves.load();
    const all = [...this.noes];
    this.noes.clear();
    this.timers = [];
    this.next = null;
    this.clear();
    this.rain?.gain.setTargetAtTime(0, E.app.snd.ctx.currentTime, 0.2);
    for (const no of all) no(E.quit);
  }

  /* ---------------------------------------------------------------- waiting ---- */
  hold<T>(f: (ok: (v: T) => void) => void): Promise<T> {
    return new Promise((ok, no) => {
      this.noes.add(no);
      f((v) => { this.noes.delete(no); ok(v); });
    });
  }
  wait(s: number): Promise<void> { return this.log.fast ? Promise.resolve() : this.hold((ok) => this.timers.push({ t: this.now + s, ok: () => ok() })); }
  get now(): number { return E.app.clock.now(); }

  /** Pictures for the talk box, made the first time somebody is needed. */
  makeFaces(who: Who[] = ['MAGS', 'TEO', 'INES', 'SAL', 'BOLTZ']): void {
    for (const w of who) {
      const c = CAST[w];
      if (!c?.rig || this.faces.has(w)) continue;
      const r = closeUp(c.rig);
      this.faces.set(w, portrait(r, c.far ?? 1.2));
      r.dispose();
    }
  }
  tale: Tale | null = null;
  plateIds = ['p', 'q'];
  weather(v: number): void { this.rain?.gain.setTargetAtTime(v, E.app.snd.ctx?.currentTime ?? 0, 0.5); }
  /** Builds the place a part of a chapter happens in. */
  stage(t: Tale): void {
    const { def } = t;
    const town = def.theme === 'town';
    const open = def.theme === 'street' || def.theme === 'dock' || town;
    place(town ? 'town' : open ? 'street' : 'tunnel');
    this.clear();
    this.tale = t;
    this.plateIds = [];
    this.latched = this.pumped = false;
    this.makeFaces(Object.values(def.people ?? {}).map(([w]) => w));
    const d = DRESS[def.id];
    const skin = d ? SKINS[d.skin] : null;
    const area = (this.area = new Area({ ...def.map }, open, def.theme, Object.fromEntries([...(def.map.solid ?? '')].map((c) => { const q = def.props?.[c]; return [c, def.people?.[c] ? 1.6 : TOP[typeof q === 'string' ? q : q?.[0] ?? ''] ?? 1.9]; })), skin));
    if (skin) mood(skin);
    if (def.light) mood(def.light);
    area.painting = d?.paint ?? null;
    this.me = new Walker(this.save.who === 'mags' ? mags() : teo());
    this.pal = new Walker(this.save.who === 'mags' ? teo() : mags());
    if (town) area.group.add(horizon(area.grid.w, area.grid.h, !!def.light));
    else if (open && !def.bare) { this.sky = new Skyline(area.grid.w, -26); area.group.add(this.sky.group); }
    E.app.stage.scene.add(area.group, this.me.rig.root, this.pal.rig.root);
    t.dress();
    area.finish();
    area.settle();
    this.pointers();
  }

  /* ---------------------------------------------------------------- the script ---- */
  /** With a friend: finds the game that is going on in the room, or starts one. */
  async together(): Promise<void> {
    const { room } = this;
    const net = room.net!;
    this.dark.classList.add('on');
    const goOn = !room.active && this.save.started;
    this.noSlot = true;
    if (!room.active) await this.hold<void>((ok) => { void net.mark(`run_${room.run + 1}`, `${net.slot === 'a' ? room.hero : room.hero === 'mags' ? 'teo' : 'mags'}|${this.save.started ? this.save.at : 'yard'}|${this.save.kits}`).then(() => { const f = (): void => { room.active ? ok() : setTimeout(f, 50); }; f(); }, () => room.gone()); });
    const run = room.active!;
    this.run = run.n;
    room.heroA = run.a;
    const at: At = run.at in WHERE ? run.at : 'yard';
    const duo = `${net.code!.slice(0, 8)}.${run.n}`;
    if (net.slot === 'a') {
      // the shared game has a slot of its own, unless it goes on from your own game
      const n = goOn ? this.saves.on : this.saves.all().find((k) => this.saves.load(k).duo === duo) ?? this.saves.free();
      if (n) { if (!this.saves.used(n)) this.saves.clear(n); this.pickSlot(n); this.noSlot = false; } else room.toast('All save slots are full, so this game is only kept in the shared room.', 7);
    }
    const seen = goOn && net.slot === 'a' ? this.save.seen : [];
    this.save = fresh({ seen, done: this.save.done, started: true, who: net.slot === 'a' ? run.a : run.a === 'mags' ? 'teo' : 'mags', at, kits: run.kits, duo });
    const has = await this.hold<At[]>((ok) => { void Promise.all(ORDER.map(async (k) => ((await net.fb.get(net.room(`fight/t${run.n}${k}/start`))).exists() ? k : null))).then((l) => ok(l.filter((k): k is At => !!k)), () => room.gone()); });
    await this.advance(has.length ? has[has.length - 1] : at, true);
    await this.acts();
  }
  /** On to the next part of the story, with a new list. */
  /** When the story last saved your place, or when you came back to it. */
  checkAt = 0;
  passed = false;
  savedBox = $('div', 'saved hide', $('i'), $('div', '', $('b', '', 'Checkpoint saved'), $('span')));
  /** A small word in the corner and two soft notes, low and slow so nobody takes them for a parry. */
  checkpoint(where: string): void {
    this.checkAt = Date.now();
    this.passed = true;
    if (this.trying || this.noSlot) return;
    const box = this.savedBox;
    box.querySelector('span')!.textContent = where;
    box.classList.remove('hide');
    box.getAnimations().forEach((a) => a.cancel());
    box.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none', offset: 0.09 }, { opacity: 1, transform: 'none', offset: 0.86 }, { opacity: 0, transform: 'none' }], { duration: 3400, easing: 'ease-out' }).finished.then(() => box.classList.add('hide'), () => {});
    const { snd } = E.app;
    if (snd.ok()) for (const [f, at, v] of [[392, 0, 0.12], [523.25, 0.16, 0.13], [784, 0.16, 0.035]] as const) snd.tone(snd.sfx, f, snd.ctx.currentTime + at, 0.75, v, 'sine');
  }
  /** The main menu button asks first. */
  leaving(go: () => void): void {
    const min = Math.floor((Date.now() - this.checkAt) / 60000);
    const ago = min < 1 ? 'less than a minute ago' : min === 1 ? '1 minute ago' : `${min} minutes ago`;
    const text = this.trying ? 'Level select doesn\'t save anything, so you would start this part over.'
      : this.shared ? `Your last checkpoint was ${ago}. The shared game is kept. To come back, open Two players and choose Go back in.`
      : this.passed ? `Your last checkpoint was ${ago}: ${WHERE[this.save.at]}. You'll start again from there.`
      : `You haven't passed a checkpoint since you started playing ${ago}. You'll start again from ${WHERE[this.save.at].replace(/^The/, 'the')}.`;
    const p = this.panel($('h2', '', 'Are you sure?'), $('p', '', text), $('div', 'row', btn('main', () => p.remove(), 'Keep playing'), btn('', () => { p.remove(); go(); }, 'Main menu')));
  }
  /** Seconds since the clock was last written down. It runs while you play and stops when you pause. */
  private spent = 0;
  private bank(): void { const ch = chapterOf(this.save.at); const time = [...(this.save.time ?? [])]; for (let i = 0; i <= ch; i++) time[i] ??= 0; time[ch] += this.spent; this.spent = 0; this.save.time = time; }
  /** How long somebody really took for a chapter, in words. */
  private took(ch: number): string { const m = Math.round((this.save.time?.[ch] ?? 0) / 60); return m < 60 ? `${m} minute${m === 1 ? '' : 's'}` : `${Math.floor(m / 60)} hour${m < 120 ? '' : 's'}${m % 60 ? ` and ${m % 60} minute${m % 60 === 1 ? '' : 's'}` : ''}`; }
  async advance(at: At, first = false): Promise<void> {
    if (!first) this.bank();
    if (!first) this.checkpoint(WHERE[at]);
    if (!this.shared) return void this.keep({ at });
    if (!first) this.keep({ at });
    this.log.close();
    const log = new RoomLog(this.room.net!, `t${this.run}${at}`);
    // the first phone knows what has happened so far, so the second one lets it write that down
    if (first && this.room.net!.slot === 'b') for (let i = 0; i < 16 && !(await this.hold<boolean>((ok) => { void this.room.net!.fb.get(this.room.net!.room(`fight/${log.id}/start`)).then((s: any) => ok(s.exists()), () => ok(false)); })); i++) await this.hold<void>((ok) => { setTimeout(() => ok(), 500); });
    const s = await this.hold<any>((ok) => { void log.begin(() => ({ kits: this.save.kits, seen: this.save.seen })).then(ok, () => this.room.gone()); });
    this.log = log;
    this.line = this.bout = 0;
    this.keep({ at, kits: Math.max(1, Math.min(3, Number(s.kits) || 1)), seen: Array.isArray(s.seen) ? s.seen.map(String) : [] });
  }
  async tell(): Promise<void> {
    this.log = new LocalLog();
    if (!this.save.started) {
      const who = await this.pick();
      this.keep({ ...fresh(), done: this.save.done, who, started: true });
    }
    await this.acts();
  }
  async acts(): Promise<void> {
    if (!partOf(this.save.at)) {
      if (this.save.at === 'yard') await this.yard();
      await this.drain();
      if (!(await this.ending())) return;
    }
    // a piece that isn't in the story yet, from level select
    const draft = DRAFTS.find((p) => p.id === this.save.at);
    if (draft) { await draft.play(new Tale(this, draft)); return void E.app.menu(); }
    for (let i = PARTS.findIndex((p) => p.id === this.save.at); i >= 0 && i < PARTS.length; i++) {
      const p = PARTS[i];
      if (i === 0 || PARTS[i - 1].chapter !== p.chapter) {
        this.dark.classList.add('on');
        if (!this.has0(`title${p.chapter}`)) { await this.title(CHAPTERS[p.chapter].split(': ')[0], CHAPTERS[p.chapter].split(': ')[1], p.where); this.count(`title${p.chapter}`); }
      }
      await p.play(new Tale(this, p));
      this.dark.classList.add('on');
      const n = PARTS[i + 1];
      // the end of a chapter says how long it took you. Only when you played all of it, and not in level select
      if (n?.chapter !== p.chapter && !this.trying) { this.bank(); if (this.has0(`title${p.chapter}`) && (this.save.time?.[p.chapter] ?? 0) > 600) await this.title(CHAPTERS[p.chapter].split(': ')[0], CHAPTERS[p.chapter].split(': ')[1], `The end of the chapter. You played it for ${this.took(p.chapter)}.`); }
      if (n) { await this.advance(n.id); continue; }
      this.keep({ done: true, started: false });
      await this.title('', 'The Eleventh Model', 'This is as far as it is built. The story goes on from here.');
      E.app.menu();
    }
  }
  has0(f: string): boolean { return this.save.seen.includes(f); }

  panel(...kids: (Node | string)[]): HTMLElement {
    const p = $('div', 'panel', $('div', 'box', ...kids));
    E.app.ui.append(p);
    return p;
  }
  ask(head: string, text: string, keys: string[]): Promise<number> {
    return this.hold((ok) => {
      const p = this.panel($('h2', '', head), $('p', '', text), $('div', 'row', ...keys.map((k, i) => btn(i ? '' : 'main', () => { p.remove(); ok(i); }, k))));
    });
  }
  pick(): Promise<Hero> {
    return this.hold((ok) => {
      const one = (w: Hero, name: string, text: string): HTMLElement => {
        const im = $('img') as HTMLImageElement;
        im.src = this.faces.get(w.toUpperCase() as Who)!;
        im.alt = '';
        return btn('', () => { p.remove(); ok(w); }, im, $('div', '', $('b', '', name), $('span', '', text)));
      };
      const p = this.panel(
        $('h2', '', 'Who are you tonight?'),
        $('div', 'pickers', one('mags', 'Mags Dufresne', 'Power line worker. Trained her own replacement.'), one('teo', 'Teo Baptista', 'Fixes circuits at the night market. Talks when nervous.')),
        $('p', '', 'You walk and talk as one of them. The other one follows you.'),
        $('p', 'fine', 'This is satire and a work of fiction. Real public figures appear as fictional characters in an invented future. Their words and actions here are made up. None of them endorsed or took part in this game.'),
      );
    });
  }

  async yard(): Promise<void> {
    this.dark.classList.add('on');
    place('street');
    this.build('yard');
    const g = this.area!.grid;
    const mid = g.at('P');
    const [one, two] = this.duo();
    this.put(one, 7, 7, Math.PI);
    this.put(two, 6, 7, Math.PI);
    this.look([mid.x + 7, 5, mid.z + 13], [mid.x + 1, 3.4, mid.z - 8], 42, 0.35, true);
    await this.title('Prologue', 'Lights Out', 'Sable Point, California. December 2029. 10:05 p.m.');
    this.dark.classList.remove('on');
    this.look([mid.x + 3, 4.4, mid.z + 11], [mid.x + 1, 1.4, mid.z], 38, 0.5);
    await this.wait(2.4);
    await this.talk(L.open);
    this.goal('Strip the dead pump with your partner');
    this.play();
    if (!this.log.fast) this.hint(matchMedia('(pointer:coarse)').matches ? 'Drag your left thumb to walk' : 'W A S D to walk, E to use, Q to send your partner');
    await this.roam('pump');
    // the pump comes apart, and then the city does
    this.scene();
    const px = mid.x + 1;
    const pz = mid.z + 1;
    await this.fade(() => {
      one.place(px - 1.05, 0, pz + 2.1, Math.PI);
      two.place(px + 1.05, 0, pz + 2.1, Math.PI);
      this.trail = [];
      this.me.push = this.pal.push = 0.9;
      this.look([px + 3.6, 3, pz + 7.2], [px, 1.1, pz + 1], 36, 3, true);
    });
    await this.talk(L.pump);
    this.me.push = this.pal.push = 0;
    E.app.snd.impact(this.now, 0.8, 'jack');
    E.app.cam.shake(0.3);
    await this.wait(0.7);
    const sky = this.sky!;
    const sx = sky.group.position.x;
    const sz = sky.group.position.z;
    this.look([sx - 1, 5.2, sz + 34], [sx - 1, 7.6, sz], 40, 1.6);
    this.me.heading = this.pal.heading = Math.PI;
    await this.wait(1.5);
    for (const [i, id] of ['t8', 't7', 't6', 't5', 't4', 't3', 't2', 't1', 't0'].entries()) {
      sky.set(id, false);
      E.app.snd.impact(this.now, 0.45);
      await this.wait(i < 3 ? 0.62 : 0.3);
    }
    await this.talk(L.dark1, false);
    this.look([sx - 9, 4.6, sz + 21], [sx - 13, 6, sz], 38, 1.6);
    await this.wait(1.4);
    sky.set('hospital', false);
    E.app.snd.boom();
    E.app.cam.shake(0.4);
    await this.wait(0.9);
    await this.talk(L.dark2, false);
    await this.talk(L.dark3, false);
    this.look([sx + 6, 4.6, sz + 25], [sx + 11, 6.8, sz], 38, 1.5);
    await this.wait(1.6);
    sky.set('hall', true);
    E.app.snd.rise(this.now + 1.2, this.now, 90, 260);
    E.app.snd.ui('status');
    await this.wait(1.3);
    await this.talk(L.dark4, false);
    this.me.face(px, pz + 6);
    this.pal.face(px, pz + 6);
    this.look([px + 2.4, 2.9, pz + 8.6], [px, 1.4, pz + 1.6], 36, 2);
    await this.wait(1);
    await this.talk(L.dark5, false);
    this.pumped = true;
    this.goal('Open the storm hatch');
    this.play();
    await this.roam('hatch');
    this.scene();
    E.app.snd.impact(this.now, 1, 'jack');
    await this.advance('drain');
  }
  pumped = false;

  async drain(): Promise<void> {
    this.dark.classList.add('on');
    await this.wait(0.45);
    place('tunnel');
    this.build('drain');
    const { save } = this;
    const g = this.area!.grid;
    const [one, two] = this.duo();
    if (save.at === 'drain') {
      this.put(one, 6, 22, Math.PI);
      this.put(two, 6, 23, Math.PI);
    } else {
      Object.assign(g.block('B'), g.cell('p'));
      this.latched = true;
      g.opened.add('G');
      if (save.at === 'gate') {
        this.put(one, 6, 13, Math.PI);
        this.put(two, 6, 14, Math.PI);
      } else {
        g.block('R').c = 8;
        this.put(one, 8, 5, Math.PI);
        this.put(two, 8, 6, Math.PI);
      }
      this.area!.settle();
    }
    this.dark.classList.remove('on');
    if (!this.tale) E.app.snd.play('drain');
    E.app.snd.intensity = 0;
    this.follow(true);
    if (save.at === 'drain') {
      await this.wait(0.8);
      await this.talk(L.drain);
      this.goal('Get through the two-person gate');
      const by = await this.roam('latch', () => g.down.size === 2 && this.cell(this.me).r < 16);
      this.latched = true;
      g.opened.add('G');
      this.come();
      this.scene();
      E.app.snd.impact(this.now, 0.9, 'jack');
      this.gather(by, true);
      await this.talk(L.gateDone);
      this.goal('Go on up the tunnel');
      this.gather(await this.roam('tunnel', () => this.cell(this.me).r <= 15));
      this.scene();
      await this.meet(['hound'], 6, 13);
      await this.talk(L.hound0);
      await this.fight('first', ...AFTER.first);
      await this.talk(L.hound1);
      await this.advance('gate');
    }
    if (save.at === 'gate') {
      this.goal('Cross the channel');
      const by = await this.roam('pair', () => { const c = this.cell(this.me); return c.c === 8 && c.r <= 8; });
      this.scene();
      this.come();
      this.gather(by);
      await this.meet(['hound', 'hound'], 8, 6);
      await this.talk(L.pair0);
      await this.fight('pair', ...AFTER.pair);
      await this.talk(L.pair1);
      await this.advance('door');
    }
    if (save.at === 'door') {
      this.goal('Find the hand switch');
      const by = await this.roam('boltz');
      this.scene();
      this.gather(by);
      await this.fight('boltz', ...AFTER.boltz, L.boltz0);
      this.moveBoltz();
      await this.talk(L.boltz1);
      await this.advance('won');
    }
    this.moveBoltz();
    this.goal('Throw the hand switch together');
    await this.roam('switch');
    this.scene();
    const z = this.area!.grid.at('Z');
    await this.fade(() => {
      one.place(z.x - 0.9, 0, z.z - 1.7, Math.PI);
      two.place(z.x + 0.9, 0, z.z - 1.7, Math.PI);
      this.trail = [];
      this.me.push = this.pal.push = 1;
      this.look([z.x + 2.6, 3, z.z + 4.6], [z.x, 1.4, z.z - 2], 36, 3, true);
    });
    await this.talk(L.switchHint, false);
    this.throwAt = this.now;
    await this.wait(0.55);
    E.app.snd.boom();
    E.app.cam.shake(0.8);
    E.app.fx.burst(new THREE.Vector3(z.x, 1.9, z.z - 2.4), '#9ff0ff', 60, 8, 0.12, 0.8);
    E.app.fx.flash(new THREE.Vector3(z.x, 1.9, z.z - 2.2), '#9ff0ff', 3);
    await this.wait(1.2);
  }
  throwAt = 1e9;

  /** True when the story goes straight on into Chapter 1. */
  async ending(): Promise<boolean> {
    this.dark.classList.add('on');
    await this.wait(0.5);
    place('street');
    this.build('yard');
    const sky = this.sky!;
    for (const id of [...sky.towers, 'hospital']) sky.set(id, false, true);
    sky.set('hall', true, true);
    const sx = sky.group.position.x;
    const sz = sky.group.position.z;
    const [one, two] = this.duo();
    this.put(one, 13, 5, Math.PI);
    this.put(two, 12, 5, Math.PI);
    this.look([sx - 9, 4.6, sz + 23], [sx - 12, 6, sz], 38, 1.2, true);
    this.dark.classList.remove('on');
    await this.wait(1.2);
    sky.set('hospital', true);
    E.app.snd.ui('heal');
    await this.wait(1.4);
    await this.talk(L.lit.slice(0, 1), false);
    this.look([sx + 4, 4.6, sz + 27], [sx + 10, 6.8, sz], 38, 1.6);
    await this.wait(1);
    sky.set('hall', false);
    E.app.snd.boom();
    await this.wait(1);
    await this.talk(L.lit.slice(1), false);
    sky.set('hall', true);
    E.app.snd.ui('status');
    await this.wait(0.8);
    await this.talk(L.eleven, false);
    this.dark.classList.add('on');
    await this.title('', 'The Eleventh Model', 'End of the prologue.');
    const seen = this.save.seen.length;
    if (this.shared) void this.room.net!.mark(`end_${this.run}`).catch(() => {});
    const next = PARTS[0];
    if (next && !this.trying) await this.advance(next.id);
    else this.keep({ done: true, started: false, at: 'yard' });
    if (!next || this.trying) this.checkpoint('Prologue finished');
    let go = false;
    await this.ask('The hospital has power', `You looked at ${Math.min(seen, 11)} of the 11 things to find along the way.`, next && !this.trying ? ['On to Chapter 1', 'Back to the menu'] : ['Back to the menu']).then((k) => (go = k === 0 && !!next && !this.trying));
    if (go) return true;
    E.app.menu();
    return false;
  }

  /* ---------------------------------------------------------------- two of you ---- */
  /** Where I am, for the other phone. */
  mine(): Pos {
    const { me } = this;
    const paused = E.app.clock.paused;
    if (this.on && this.fightId) return { x: 0, z: 0, h: 0, m: this.out ? 'x' : paused ? 'p' : 'f', a: this.fightId, t: 0 };
    if (!this.on || !me || !this.log.id || this.log.fast) return { x: 0, z: 0, h: 0, m: 'l', a: '', t: 0 };
    return { x: me.pos.x, z: me.pos.z, h: me.heading, m: paused ? 'p' : this.solo ? 'r' : this.busy ? 's' : this.grab ? 'g' : 'f', a: this.log.id, t: 0 };
  }
  /** A friend is walking the other person right now. */
  get human(): boolean { return this.shared && this.room.mateHere; }
  /** Mags first, so both phones put people in the same places. */
  duo(): [Walker, Walker] { return !this.shared || this.save.who === 'mags' ? [this.me, this.pal] : [this.pal, this.me]; }
  isMe(e: Ev): boolean { return !this.shared || e.by === this.room.net!.slot; }
  event(): Promise<Ev> { return this.hold((ok) => { void this.log.next().then(ok); }); }
  /** You walk about until one of you sets off the next part. Gives back who did. */
  async roam(s: string, f?: () => boolean): Promise<Walker> {
    this.trip = f ? { s, f } : null;
    this.play();
    for (;;) {
      const e = await this.event();
      if (e.k === 'go' && e.s === s) { this.trip = null; return this.isMe(e) ? this.me : this.pal; }
      await this.happen(e);
    }
  }
  go(s: string): void { this.log.send({ k: 'go', s }); }
  async happen(e: Ev): Promise<void> {
    if (e.k === 'read') return this.reads.get(e.id)?.(e);
    if (e.k === 'push') return this.pushed(e);
    if (e.k === 'water') return this.turnWater();
    if (e.k === 'gate' && !this.area!.grid.opened.has(e.id)) { this.area!.grid.opened.add(e.id); this.count(`gate:${this.save.at}:${e.id}`); this.sent = null; E.app.snd.impact(this.now, 0.9, 'jack'); return; }
    if (e.k === 'reset') { this.letGo(); this.area!.grid.resetBlock(e.b); this.nudgeOut(); E.app.snd.impact(this.now, 0.6); void this.flashHint(L.reset[0][1]); }
  }
  reads = new Map<string, (e: Ev) => Promise<void>>();
  /** Something to read or somebody to talk to. If your friend is close enough to hear it, you both get it. */
  words(id: string, lines: () => readonly Line[], then?: () => void): () => void {
    this.reads.set(id, async (e) => {
      const l = lines();
      const spot = this.spots.find((q) => q.id === id) ?? null;
      if (e.w || !this.shared) { this.about = spot; if (this.shared && !this.isMe(e) && spot) this.me.face(spot.x, spot.z); await this.talk(l); }
      else if (this.isMe(e) && !this.log.fast) { this.about = spot; await this.talk(l, true, true); }
      this.about = null;
      then?.();
    });
    return () => this.log.send({ k: 'read', id, w: this.human && this.me.pos.distanceTo(this.pal.pos) < (this.tale ? 3.3 : 8) ? 1 : 0 });
  }
  about: Spot | null = null;
  /** Before a scene, the one who is far off comes along. */
  gather(lead: Walker, close = false): void {
    if (close || this.me.pos.distanceTo(this.pal.pos) > 3.6) this.beside(lead);
  }

  /* ---------------------------------------------------------------- scenes ---- */
  scene(): void {
    this.busy = true;
    this.free = false;
    this.letGo();
    this.lift();
    this.hint('');
    this.show();
  }
  play(): void {
    this.busy = false;
    this.free = true;
    this.watch = null;
    this.idle = 0;
    this.show();
  }
  show(): void {
    const on = this.free && !this.busy;
    for (const e of [this.stick, this.useKey]) e.classList.toggle('hide', !on);
    // always there, so nothing can lock you in
    this.pauseKey.classList.remove('hide');
    this.goalBox.classList.toggle('hide', !on || !this.goalBox.textContent);
    this.sendKey.classList.toggle('hide', !on || !this.canSend());
    this.nudge.classList.toggle('hide', !on || !this.tip);
  }
  goal(s: string): void { this.goalBox.textContent = s; }
  hint(s: string): void {
    this.tip = s;
    this.nudge.textContent = s;
    this.nudge.classList.toggle('hide', !s || this.busy);
  }
  look(pos: [number, number, number], look: [number, number, number], fov: number, speed: number, snap = false): void {
    this.watch = { pos, look, fov, speed };
    const { cam } = E.app;
    cam.to(pos, look, fov, speed);
    if (snap) this.snap();
  }
  /** Looks at a spot from wherever everyone in `all` can be seen. */
  frameUp(all: Seen[], look: [number, number, number], speed: number, want: { yaw?: number; tilt?: number; far?: number } = {}): void {
    const a = this.area!;
    const s = frameShot(a.grid, (c, r) => a.top(c, r), all, look, want);
    this.look(s.pos, s.look, 35, speed);
  }
  snap(): void {
    const { cam } = E.app;
    cam.pos.copy(cam.shot.pos);
    cam.look.copy(cam.shot.look);
    cam.fov = cam.shot.fov;
    cam.slide.x = cam.slide.y = cam.slide.back = 0;
  }
  async fade(f: () => void): Promise<void> {
    this.dark.classList.add('on');
    await this.wait(0.5);
    f();
    this.dark.classList.remove('on');
    await this.wait(0.4);
  }
  async title(small: string, big: string, text: string): Promise<void> {
    const t = $('div', 'title-card', $('p', '', small), $('h2', '', big), $('p', '', text));
    this.root.append(t);
    t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
    if (!this.log.fast) { await this.wait(0.8); await this.tap(); }
    t.remove();
  }
  tap(): Promise<void> { return this.hold((ok) => { this.next = () => { this.next = null; ok(); }; }); }
  async talk(lines: readonly Line[], shot = true, solo = false): Promise<void> {
    const was = this.free;
    this.busy = true;
    this.solo = solo;
    this.letGo();
    this.lift();
    this.show();
    // what this is about, unless the two of them have walked on since
    const at = this.about ?? this.near;
    const near = at && this.distTo(at) < 5.5 ? at : null;
    if (shot && this.area) {
      // your partner comes and stands next to you, not between you and the camera
      if (this.tale && !this.human && !solo && near && this.me.pos.distanceTo(this.pal.pos) < 9) {
        const g = this.area.grid;
        const c = this.cell(this.me);
        const p = this.cell(this.pal);
        if (p.r > c.r || same(p, c) || Math.abs(p.c - c.c) + Math.abs(p.r - c.r) > 2) {
          const free = [[1, 0], [-1, 0], [1, -1], [-1, -1], [0, 1]].map(([a, d]) => ({ c: c.c + a, r: c.r + d })).filter((q) => g.passable(q.c, q.r) && Math.hypot(q.c * TILE - near.x, q.r * TILE - near.z) > 1.2);
          const to = free.sort((a, b) => Math.hypot(a.c * TILE - this.pal.pos.x, a.r * TILE - this.pal.pos.z) - Math.hypot(b.c * TILE - this.pal.pos.x, b.r * TILE - this.pal.pos.z))[0];
          if (to) this.put(this.pal, to.c, to.r, this.pal.heading);
        }
      }
      const a = this.about && this.pal.pos.distanceTo(new THREE.Vector3(this.about.x, 0, this.about.z)) < this.distTo(this.about) ? this.pal.pos : this.me.pos;
      const b = a === this.me.pos ? this.pal.pos : this.me.pos;
      const o = near && lines.some(([w]) => w && !['MAGS', 'TEO', 'INES', 'ELEVEN'].includes(w)) ? near : a.distanceTo(b) < 5 ? b : a;
      const x = (a.x + o.x) / 2;
      const z = (a.z + o.z) / 2;
      const all: Seen[] = [this.me, ...(solo ? [] : [this.pal])].filter((w) => Math.hypot(w.pos.x - x, w.pos.z - z) < 5).map((w) => ({ x: w.pos.x, y: w.pos.y, z: w.pos.z, h: 1.5, own: true }));
      if (o === near && near) all.push({ x: near.x, y: 0, z: near.z, h: 1.1, own: true });
      for (const r of this.beasts) all.push({ x: r.root.position.x, y: 0, z: r.root.position.z, h: 0.8, own: true });
      this.frameUp(all, [x, a.y + 0.85, z], 4);
      // they half turn to each other and half to the camera, wherever it ended up
      const eye = this.watch!.pos;
      const yaw = Math.atan2(eye[0] - x, eye[2] - z);
      for (const [w, q] of [[this.me, a === this.me.pos ? o : a], [this.pal, a === this.pal.pos ? o : a]] as const) if (!solo || w === this.me) w.heading = Math.atan2(Math.sign(q.x - w.pos.x || 1) * Math.min(1, Math.abs(q.x - w.pos.x)) * 0.9, 0.75) + yaw;
    }
    this.makeFaces([...new Set(lines.map(([w]) => w))]);
    for (const [who, text] of lines) {
      const m = solo || !this.shared ? -1 : this.line++;
      if (m >= 0 && await this.known(m)) continue;
      const face = this.faces.get(who);
      const im = $('img') as HTMLImageElement;
      if (face) { im.src = face; im.alt = ''; }
      this.chat.style.setProperty('--c', CAST[who]?.tint ?? '#9fb0cc');
      this.chat.className = `chat${face ? '' : ' plain'}`;
      this.chat.replaceChildren(...(face ? [im] : []), $('div', '', ...(who ? [$('b', '', CAST[who]?.name ?? who)] : []), text));
      const w = this.whose(who);
      w?.gesture(this.now);
      this.blip(who, text.length);
      await this.wait(0.18);
      if (m >= 0) await this.both(m); else await this.tap();
      // the story has moved on without you
      if (solo && this.log.ahead('go')) break;
    }
    this.chat.classList.add('hide');
    this.busy = !was;
    this.solo = false;
    if (was) this.watch = null;
    this.show();
  }
  /** Catching up: was this line already read before this phone came in? */
  async known(m: number): Promise<boolean> {
    while (this.log.fast) { const e = await this.event(); if (e.k === 'next' && e.m === m) return true; }
    return false;
  }
  /** A line you both read. It moves on when you have both tapped. If one is slow, the other can tap again. */
  async both(m: number): Promise<void> {
    const net = this.room.net!;
    const id = `${this.log.id}:${m}`;
    let at = 0;
    let sent = false;
    const send = (): void => { if (!sent) { sent = true; this.log.send({ k: 'next', m }); } };
    const label = (t: string): void => { this.chat.classList.toggle('waiting', !!t); if (t && this.chat.dataset.wait !== t) this.chat.dataset.wait = t; };
    this.poke = () => {
      const here = this.human && !'xl'.includes(net.track.last!.m);
      const yes = here && net.acked === id;
      if (!at) return label(yes ? `${this.room.mateName} is ready` : '');
      if (!here || yes) send();
      else label(performance.now() - at > 5000 ? 'Tap again to go on' : `Waiting for ${this.room.mateName}`);
    };
    this.next = () => {
      if (!at) { at = performance.now(); net.ack(id); E.app.snd.ui('move'); } else if (performance.now() - at > 5000) send();
      this.poke?.();
    };
    this.poke();
    for (;;) { const e = await this.event(); if (e.k === 'next' && e.m === m) break; }
    this.next = this.poke = null;
  }
  whose(w: Who): Walker | null {
    const mine = this.save.who === 'mags' ? 'MAGS' : 'TEO';
    return w === mine ? this.me : w === 'MAGS' || w === 'TEO' ? this.pal : this.tale?.people.get(w) ?? (w === 'SAL' ? this.extras[0] ?? null : w === 'BOLTZ' ? this.boltz : null);
  }
  blip(who: Who, n: number): void {
    const { snd } = E.app;
    const f = CAST[who]?.pitch;
    if (!f || !snd.ok()) return;
    for (let i = 0; i < Math.min(5, Math.ceil(n / 22)); i++) snd.tone(snd.sfx, f * (1 + ((i * 7) % 5) * 0.045), snd.ctx.currentTime + i * 0.075, 0.06, who === 'ELEVEN' ? 0.07 : 0.1, who === 'BOLTZ' ? 'square' : 'triangle', undefined, 1800);
  }

  /** Something with teeth stands in the way for a moment. */
  async meet(kinds: string[], c: number, r: number): Promise<void> {
    const rigs = kinds.map((k, i) => {
      const rig = E.tables.robots[k]() as Rig;
      // the tunnel is one tile wide: a pair stands one behind the other, clear of the walls
      rig.root.position.set(c * TILE + (kinds.length > 1 ? (i ? 0.3 : -0.3) : 0), 0, r * TILE - i * 2.1);
      rig.root.scale.setScalar(0.9);
      this.area!.group.add(rig.root);
      return rig;
    });
    this.beasts = rigs;
    E.app.snd.glint(this.now + 0.1, true);
    this.frameUp(rigs.map((q) => ({ x: q.root.position.x, y: 0, z: q.root.position.z, h: 0.8, own: true })), [c * TILE, 0.8, r * TILE - (kinds.length - 1)], 5, { yaw: 0.42, tilt: 0.3, far: 5.8 + kinds.length * 0.5 });
    await this.wait(1.5);
  }
  beasts: Rig[] = [];

  /** A fight from a chapter. */
  async battle(def: FightDef, who: string, text: string, before: readonly Line[] = []): Promise<void> {
    FIGHTS[def.id] = def;
    if (before.length) await this.talk(before);
    await this.fight(def.id, who, text);
    hideArenas();
    place(this.area!.theme === 'town' ? 'town' : this.area!.look.open ? 'street' : 'tunnel');
    this.scenery();
  }
  async fight(id: string, who: string, text: string, before: readonly Line[] = []): Promise<void> {
    if (before.length) {
      const b = this.boltz!;
      b.sit = false;
      this.look([b.pos.x + 2.6, 2.7, b.pos.z + 6.4], [b.pos.x, 1.2, b.pos.z + 0.6], 36, 4);
      this.pal.face(b.pos.x, b.pos.z);
      this.me.face(b.pos.x, b.pos.z);
      await this.talk(before, false);
    }
    this.dark.classList.add('on');
    await this.wait(0.45);
    for (const r of this.beasts) r.dispose();
    this.beasts = [];
    this.area!.group.visible = false;
    for (const w of [this.me, this.pal, ...this.extras, ...(this.boltz ? [this.boltz] : [])]) w.rig.root.visible = false;
    this.rain?.gain.setTargetAtTime(0.012, E.app.snd.ctx?.currentTime ?? 0, 0.2);
    if (this.shared) await this.duel(id, this.bout++, who, text);
    else await this.hold<void>((ok) => E.app.fight(FIGHTS[id], { kits: this.save.kits, plain: this.trying, teach: id === 'first', head: id === 'boltz' ? 'BOLTZ is satisfied' : `${FIGHTS[id].name}: beaten`, after: { who, text }, done: () => ok() }));
    place('tunnel');
    this.area!.group.visible = true;
    for (const w of [this.me, this.pal, ...this.extras, ...(this.boltz ? [this.boltz] : [])]) w.rig.root.visible = true;
    E.app.ui.append(this.root);
    this.dark.classList.remove('on');
    if (!this.tale) E.app.snd.play('drain');
    E.app.snd.intensity = 0;
    this.come();
    this.follow(true);
    await this.wait(0.7);
  }

  coop: Coop | null = null;
  async duel(id: string, n: number, who: string, text: string): Promise<void> {
    for (let t = 0; ;) {
      while (this.log.fast) {
        const e = await this.event();
        if (e.k === 'won' && e.n === n) return;
        if (e.k === 'retry' && e.n === n && e.t === t) t++;
      }
      if (await this.round(id, n, t, who, text)) break;
      t++;
    }
  }
  /** One try at a fight, on two phones. True when it is won, false when you go again. */
  async round(id: string, n: number, t: number, who: string, text: string): Promise<boolean> {
    const net = this.room.net!;
    const fid = `${this.log.id}f${n}x${t}`;
    this.dark.classList.add('on');
    // already going on without this phone: wait for it to end
    const late = await this.hold<boolean>((ok) => { void net.fb.get(net.room(`fight/${fid}/log/0000`)).then((s: any) => ok(s.exists()), () => ok(true)); });
    this.fightId = fid;
    this.out = late;
    let panel: HTMLElement | null = null;
    let over = false;
    const step = (): void => {
      this.out = true;
      E.app.out();
      let alone = 0;
      const p = $('p', '', '');
      panel = this.panel($('h2', '', 'You dropped out for a moment'), p, $('div', 'row', btn('', () => E.app.menu(), 'Main menu')));
      const look = (): void => {
        if (!panel?.isConnected || over) return;
        const l = net.track.last;
        const there = this.human && l?.a === fid && l.m !== 'x';
        p.textContent = there ? `${this.room.mateName} is finishing this fight. You come back in as soon as it ends.` : 'Nobody is in this fight any more. It starts again in a moment.';
        if (there) alone = 0; else if (++alone === 16) this.log.send({ k: 'retry', n, t });
        setTimeout(look, 250);
      };
      look();
    };
    const co = (this.coop = new Coop(this.room, fid, step));
    try {
      return await this.hold<boolean>((ok) => {
        let won = false;
        let gone = false;
        const check = (): void => { if (won && (gone || this.out)) ok(true); };
        void (async () => {
          for (;;) {
            const e = await this.event();
            if (e.k === 'won' && e.n === n) { won = true; check(); return; }
            if (e.k === 'retry' && e.n === n && e.t === t) { if (!this.out) E.app.out(); ok(false); return; }
          }
        })().catch(() => {});
        if (late) return step();
        E.app.fight(FIGHTS[id], {
          kits: this.save.kits, teach: id === 'first', head: id === 'boltz' ? 'BOLTZ is satisfied' : `${FIGHTS[id].name}: beaten`, after: { who, text },
          begin: (f) => {
            co.bind(f);
            const run = f.run.bind(f);
            f.run = async () => {
              f.everyone();
              const s = await co.slots.begin(() => f.s);
              f.s = s;
              f.everyone();
              for (let i = 0; i < 100 && this.human && net.track.last!.a !== fid; i++) { f.hud.say(`Waiting for ${this.room.mateName}`); await f.clock.wait(0.2); f.check(); }
              f.hud.say(null);
              return run();
            };
          },
          over: (w) => { if (w) this.log.send({ k: 'won', n }); },
          again: () => this.log.send({ k: 'retry', n, t }),
          done: () => { gone = true; check(); },
        });
      });
    } finally {
      over = true;
      (panel as HTMLElement | null)?.remove();
      co.close();
      this.coop = null;
      this.fightId = '';
      this.out = false;
    }
  }

  /* ---------------------------------------------------------------- building places ---- */
  clear(): void {
    this.tale?.close();
    this.tale = null;
    this.plateIds = ['p', 'q'];
    this.area?.dispose();
    this.sky?.dispose();
    for (const w of [this.me, this.pal, this.boltz, ...this.extras]) w?.rig.dispose();
    for (const r of this.beasts) r.dispose();
    this.beasts = [];
    this.area = this.sky = this.boltz = this.lever = null;
    this.extras = [];
    this.marks = [];
    this.spots = [];
    this.near = this.grab = this.sent = null;
    this.trail = [];
    this.slide = [];
    this.trip = this.about = null;
    this.reads.clear();
    this.pushing = 0;
    this.me = this.pal = undefined as unknown as Walker;
    this.goalBox.textContent = '';
    this.watch = null;
    this.busy = true;
    this.free = false;
    this.lift();
  }
  build(kind: 'yard' | 'drain'): void {
    this.clear();
    this.latched = this.pumped = false;
    this.throwAt = 1e9;
    const { scene } = E.app.stage;
    const area = (this.area = new Area({ ...(kind === 'yard' ? YARD : DRAIN), more: DRESS[kind].more }, kind === 'yard', kind === 'yard' ? 'street' : 'tunnel', undefined, SKINS[DRESS[kind].skin]));
    mood(SKINS[DRESS[kind].skin]);
    area.painting = DRESS[kind].paint ?? null;
    const other = this.save.who === 'mags' ? 'teo' : 'mags';
    this.me = new Walker(this.save.who === 'mags' ? mags() : teo());
    this.pal = new Walker(other === 'mags' ? mags() : teo());
    if (kind === 'yard') this.dressYard(area);
    else this.dressDrain(area);
    for (const [name, c, r, o] of DRESS[kind].more ?? []) area.prop((b, q) => PROPS[name](b, q, c * TILE, r * TILE, { ...o, c, r, first: true }));
    area.finish();
    area.settle();
    scene.add(area.group, this.me.rig.root, this.pal.rig.root);
    for (const w of this.extras) scene.add(w.rig.root);
    this.pointers();
  }
  pointers(): void {
    const { scene } = E.app.stage;
    const area = this.area!;
    for (let i = 0; i < 2; i++) {
      const m = new PropBuilder().add(cyl(0.015, 0.17, 0.24, 4, 0.004), i ? '#49e2ff' : '#ffc75a', glow(2.6), { rx: Math.PI }).add(cyl(0.17, 0.015, 0.1, 4, 0.004), i ? '#49e2ff' : '#ffc75a', glow(2.6), { y: 0.17, rx: Math.PI }).build('#ffffff', 0.2);
      m.visible = false;
      scene.add(m);
      area.group.add(m);
      this.marks.push(m);
    }
  }
  spot(id: string, label: string, run: Spot['run'], more: Partial<Spot> = {}): void {
    const p = this.area!.grid.at(id);
    this.spots.push({ id, ...p, reach: 2.5, label, run, ...more });
  }
  /** A thing to look at. It counts the first time. */
  read(id: string, name: string, label: string, first: readonly Line[], later?: readonly Line[], more: Partial<Spot> = {}, then?: () => void): void {
    const seen = (): boolean => this.save.seen.includes(name);
    this.spot(id, label, this.words(id, () => (seen() && later ? later : first), () => {
      if (seen()) return;
      this.count(name);
      then?.();
    }), more);
  }
  kit(): void {
    this.keep({ kits: Math.min(3, this.save.kits + 1) });
    E.app.snd.ui('heal');
    this.flashHint(`Repair kits for the next fights: ${this.save.kits}`);
  }
  async flashHint(s: string): Promise<void> {
    this.hint(s);
    try { await this.wait(3.2); } catch { return; }
    if (this.tip === s) this.hint('');
  }

  dressYard(a: Area): void {
    const g = a.grid;
    const b = a.props;
    this.sky = new Skyline(15, -24);
    a.group.add(this.sky.group);
    const at = (id: string, f: (x: number, z: number) => void): void => { const p = g.at(id); f(p.x, p.z); };
    // Ines's van, with the hoist
    at('V', (x, z) => {
      const X = x + 1;
      const Z = z + 0.9;
      b.add(rbox(4, 1.9, 2, 0.25), '#d8dde4', PAINT, { x: X, y: 1.45, z: Z }).add(rbox(1.2, 1.2, 1.9, 0.25), '#c4cad3', PAINT, { x: X + 2.3, y: 1.05, z: Z }).add(rbox(4.02, 0.28, 2.04, 0.05), '#e14a7d', PAINT, { x: X, y: 1.2, z: Z })
        .add(rbox(0.06, 0.6, 1.5, 0.03), '#26333f', [0.1, 0.3, 0, 0], { x: X + 2.72, y: 1.35, z: Z, rz: 0.2 });
      for (const [dx, dz] of [[-1.3, 0.95], [1.9, 0.95], [-1.3, -0.95], [1.9, -0.95]]) b.add(ring(0.34, 0.15, 18), '#16171b', RUBBER, { x: X + dx, y: 0.42, z: Z + dz });
      for (const dz of [-0.6, 0.6]) b.add(rbox(0.05, 0.16, 0.26, 0.03), '#fff3cf', glow(5), { x: X + 2.92, y: 0.85, z: Z + dz });
      b.add(rbox(0.16, 1.6, 0.16, 0.03), '#b5521f', PAINT, { x: X - 1.7, y: 3, z: Z }).add(rbox(1.7, 0.14, 0.16, 0.03), '#b5521f', PAINT, { x: X - 2.3, y: 3.75, z: Z }).add(cable([[X - 3, 3.7, Z], [X - 3, 2.6, Z], [X - 3, 1.7, Z]], 0.03), '#111', RUBBER).add(ring(0.14, 0.04, 12), '#b5521f', PAINT, { x: X - 3, y: 1.55, z: Z });
    });
    // the dead pump
    at('P', (x, z) => {
      const X = x + 1;
      const Z = z + 1;
      b.add(rbox(3.7, 0.3, 3.5, 0.06), '#5a5d62', [0.7, 0, 0, 1], { x: X, y: 0.15, z: Z }).add(cyl(1.05, 1.15, 1.9, 26), '#3b5a3e', PAINT, { x: X, y: 1.2, z: Z }).add(cyl(0.8, 0.95, 0.5, 26), '#8a6a22', PAINT, { x: X, y: 2.35, z: Z })
        .add(cyl(0.34, 0.34, 0.7, 18), '#7d828c', STEEL, { x: X, y: 2.85, z: Z }).add(ring(0.55, 0.06, 22), '#a83226', PAINT, { x: X, y: 3.1, z: Z, rx: Math.PI / 2 })
        .add(cyl(0.42, 0.42, 1.5, 18), '#5b6a5e', STEEL, { x: X - 1.3, y: 0.95, z: Z, rz: Math.PI / 2 }).add(cyl(0.42, 0.42, 1.5, 18), '#5b6a5e', STEEL, { x: X + 1.3, y: 0.95, z: Z, rz: Math.PI / 2 })
        .add(ring(0.46, 0.08, 18), '#3a4048', STEEL, { x: X - 1.9, y: 0.95, z: Z, ry: Math.PI / 2 }).add(ring(0.46, 0.08, 18), '#3a4048', STEEL, { x: X + 1.9, y: 0.95, z: Z, ry: Math.PI / 2 })
        .add(rbox(0.7, 0.5, 0.1, 0.03), '#22262c', STEEL, { x: X, y: 1.35, z: Z + 1.12 }).add(rbox(0.5, 0.3, 0.05, 0.02), '#3a0f0a', glow(0.4), { x: X, y: 1.38, z: Z + 1.18 }).add(rbox(0.5, 0.3, 0.7, 0.06), '#a83226', PAINT, { x: X + 1.5, y: 0.47, z: Z + 1.35, ry: 0.4 });
    });
    at('N', (x, z) => {
      for (const s of [-1, 1]) b.add(cyl(0.06, 0.06, 2.4, 8), '#5b626e', STEEL, { x: x + s * 0.9, y: 1.2, z });
      b.add(rbox(2, 1.3, 0.12, 0.04), '#3a2c20', PAINT, { x, y: 1.6, z });
      for (let i = 0; i < 10; i++) b.add(rbox(0.3, 0.38, 0.02, 0.005), ['#e8e2d0', '#d8d2c0', '#f0d890'][i % 3], [0.9, 0, 0.08, 0], { x: x - 0.75 + (i % 5) * 0.37, y: 1.36 + Math.floor(i / 5) * 0.48, z: z + 0.075, rz: ((i * 7) % 5) * 0.05 - 0.1 });
      a.group.add(sign({ text: 'LIGHTS OUT 6 TO 9', sub: 'THANK YOU FOR COMPUTING', color: '#ffd45a', w: 2.4, h: 0.66, box: true }, x, 2.7, z + 0.05, 1));
    });
    at('E', (x, z) => {
      b.add(rbox(1.5, 2.3, 1.1, 0.12), '#1d3b52', PAINT, { x, y: 1.17, z }).add(rbox(0.95, 1.4, 0.06, 0.04), '#bfeaff', glow(1.3), { x: x - 0.17, y: 1.45, z: z + 0.55 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) b.add(cyl(0.07, 0.07, 0.24, 10, 0.02), ['#d6452e', '#e8e2d0', '#2c7f6a'][(r + c) % 3], PAINT, { x: x - 0.5 + c * 0.22, y: 1.02 + r * 0.42, z: z + 0.62 });
      b.add(rbox(0.8, 0.22, 0.08, 0.03), '#0a0d12', RUBBER, { x: x - 0.17, y: 0.42, z: z + 0.55 }).add(rbox(0.16, 0.24, 0.05, 0.02), '#49e2ff', glow(2.6), { x: x + 0.52, y: 1.5, z: z + 0.56 });
      a.group.add(halo(4, '#1d5a72', x, 1.5, z + 0.8));
    });
    at('K', (x, z) => {
      const X = x + 1;
      b.add(rbox(3.7, 1.9, 1.9, 0.12), '#7a4a26', PAINT, { x: X - 0.1, y: 1.35, z }).add(rbox(1, 1.3, 1.8, 0.2), '#8d9199', PAINT, { x: X + 2.1 - 0.4, y: 0.95, z });
      for (const [dx, dz] of [[-1.2, 0.95], [1.4, 0.95], [-1.2, -0.95], [1.4, -0.95]]) b.add(ring(0.3, 0.13, 16), '#16171b', RUBBER, { x: X + dx, y: 0.33, z: z + dz });
      a.group.add(sign({ text: 'ON ITS WAY', color: '#ffc75a', w: 2.4, h: 0.6 }, X - 0.2, 1.6, z + 0.98, 0.7));
    });
    at('C', (x, z) => {
      b.add(rbox(1.1, 1.9, 0.8, 0.06), '#5b6a5e', PAINT, { x, y: 0.95, z }).add(cyl(0.26, 0.26, 0.08, 22), '#e8e2d0', glow(0.35), { x, y: 1.35, z: z + 0.42, rx: Math.PI / 2 }).add(rbox(0.04, 0.2, 0.02, 0.005), '#a83226', PAINT, { x, y: 1.4, z: z + 0.48, rz: 0.6 }).add(cyl(0.07, 0.07, 3, 8), '#5b626e', STEEL, { x, y: 3, z });
    });
    at('W', (x, z) => {
      b.add(cyl(0.42, 0.36, 0.85, 18), '#6b3a26', STEEL, { x: x + 1.25, y: 0.43, z: z + 0.2 }).add(cyl(0.34, 0.34, 0.06, 16), '#ff7a2e', glow(3.2), { x: x + 1.25, y: 0.86, z: z + 0.2 }).add(rbox(1, 0.36, 0.8, 0.06), '#6a4a2c', PAINT, { x, y: 0.2, z });
      a.group.add(halo(4.4, '#8a4214', x + 1.25, 1.1, z + 0.4));
      const sal = new Walker(salRig());
      sal.sit = true;
      sal.place(x, 0.1, z + 0.12, 0.35);
      this.extras.push(sal);
    });
    at('H', (x, z) => {
      b.add(cyl(0.95, 0.95, 0.08, 30, 0.02), '#30343c', STEEL, { x, y: 0.05, z }).add(ring(0.95, 0.07, 30), '#c79a1c', PAINT, { x, y: 0.07, z, rx: Math.PI / 2 }).add(ring(0.16, 0.035, 14), '#aab2bd', CHROME, { x, y: 0.16, z });
      for (let i = 0; i < 4; i++) b.add(rbox(1.3, 0.03, 0.07, 0.01), '#1b1e24', STEEL, { x, y: 0.1, z: z - 0.45 + i * 0.3 });
    });
    const P = g.at('P');
    this.read('N', 'board', 'Read', L.board);
    this.read('V', 'van', 'Look', L.van, undefined, { x: g.at('V').x + 1, z: g.at('V').z + 1, reach: 3.7, top: 3.2 });
    this.read('E', 'vend', 'Look', L.vend, L.vendAgain, {}, () => this.kit());
    this.read('K', 'truck', 'Look', L.truck, undefined, { x: g.at('K').x + 1, reach: 3.2 });
    this.read('W', 'sal', 'Talk', L.sal, L.salAgain, { top: 2 });
    this.read('C', 'meter', 'Look', L.meter);
    const later = this.words('H', () => L.hatchLater);
    this.spot('P', 'Strip it', () => this.go('pump'), { x: P.x + 1, z: P.z + 1, reach: 3.7, top: 3.7, when: () => !this.pumped, goal: () => !this.pumped });
    this.spot('H', 'Open', () => (this.pumped ? this.go('hatch') : later()), { reach: 2.5, top: 1, goal: () => this.pumped });
  }

  dressDrain(a: Area): void {
    const g = a.grid;
    const b = a.props;
    a.addBlock('B', false);
    a.addBlock('R', true);
    a.addGate('G');
    a.addPlate('p');
    a.addPlate('q');
    for (const id of ['X', 'x']) {
      const p = g.at(id);
      b.add(rbox(0.6, 1.2, 0.4, 0.05), '#5b6a5e', PAINT, { x: p.x, y: 0.6, z: p.z }).add(cyl(0.02, 0.02, 0.5, 6), '#aab2bd', CHROME, { x: p.x + 0.4, y: 0.95, z: p.z }).add(ring(0.1, 0.03, 12), '#d6452e', PAINT, { x: p.x + 0.4, y: 0.62, z: p.z });
    }
    const gp = g.at('G');
    a.group.add(sign({ text: 'BOTH PLATES', sub: 'BOTH WORKERS. NOBODY ALONE.', color: '#ffc75a', w: 2.7, h: 0.8, box: true }, gp.x + 3, 1.4, gp.z + 1.3, 1));
    this.spots.push({ id: 'sign', x: gp.x + 3, z: gp.z + 1.1, reach: 2.2, label: 'Read', run: this.words('sign', () => L.gateSign, () => this.count('gateSign')) });
    const l = g.at('L');
    b.add(rbox(0.9, 2, 0.7, 0.05), '#3b5a6e', PAINT, { x: l.x, y: 1, z: l.z - 0.4 }).add(rbox(0.3, 0.12, 0.03, 0.01), '#e8e2d0', PAINT, { x: l.x, y: 1.6, z: l.z - 0.03 }).add(rbox(0.05, 0.2, 0.05, 0.01), '#aab2bd', CHROME, { x: l.x + 0.32, y: 1, z: l.z - 0.02 });
    this.read('L', 'locker', 'Open', L.locker);
    const k = g.at('k');
    b.add(rbox(1, 0.7, 0.7, 0.06), '#d8dde4', PAINT, { x: k.x - 0.2, y: 0.35, z: k.z }).add(rbox(0.1, 0.36, 0.03, 0.01), '#d6452e', glow(0.8), { x: k.x - 0.2, y: 0.38, z: k.z + 0.36 }).add(rbox(0.36, 0.1, 0.03, 0.01), '#d6452e', glow(0.8), { x: k.x - 0.2, y: 0.38, z: k.z + 0.36 });
    this.spot('k', 'Open', this.words('k', () => L.supply, () => { if (this.save.seen.includes('supply')) return; this.count('supply'); this.kit(); }), { when: () => !this.save.seen.includes('supply'), top: 1.4 });
    // the sluice wheel
    const y = g.at('Y');
    b.add(cyl(0.3, 0.42, 1.1, 18), '#5b6a5e', STEEL, { x: y.x, y: 0.55, z: y.z }).add(cyl(0.06, 0.06, 0.6, 8), '#aab2bd', CHROME, { x: y.x, y: 1.35, z: y.z });
    const wheel = new PropBuilder().add(ring(0.6, 0.07, 28), '#d6452e', PAINT, { rx: Math.PI / 2 }).add(rbox(1.15, 0.07, 0.09, 0.02), '#d6452e', PAINT).add(rbox(0.09, 0.07, 1.15, 0.02), '#d6452e', PAINT).build('#ffb06a', 0.4);
    wheel.position.set(y.x, 1.5, y.z);
    a.group.add(wheel);
    this.wheel = wheel;
    a.group.add(sign({ text: 'SLUICE', sub: 'DOWN: WALK. UP: FLOAT.', color: '#49e2ff', w: 1.9, h: 0.7, box: true }, y.x - 0.2, 2.45, y.z - 0.68, 1));
    this.spot('Y', 'Turn', () => this.once({ k: 'water' }), { top: 2.2, goal: () => this.latched && g.high && g.block('R').c !== 8 });
    this.spot('X', 'Reset', () => this.once({ k: 'reset', b: 'B' }), { when: () => !this.latched, reach: 1.9, top: 1.7 });
    this.spot('x', 'Reset', () => { if (!g.high) this.once({ k: 'reset', b: 'R' }); else void this.flashHint('The raft only moves when the water is down.'); }, { when: () => this.latched && this.save.at === 'gate', reach: 1.9, top: 1.7 });
    const m = g.at('m');
    a.group.add(sign({ text: 'PAGE 1', color: '#e8e2d0', w: 0.7, h: 0.5, box: true }, m.x, -0.75, m.z - 0.96, 0.9));
    this.spot('m', 'Read', this.words('m', () => L.memo, () => this.count('memo')), { reach: 2.5, when: () => !g.high });
    // BOLTZ on the switch
    const z = g.at('Z');
    b.add(rbox(1.7, 2.3, 0.3, 0.06), '#33383f', STEEL, { x: z.x, y: 1.55, z: z.z - 2.85 }).add(rbox(1.1, 0.5, 0.3, 0.06), '#5a4330', PAINT, { x: z.x, y: 0.25, z: z.z }).add(cable([[z.x - 0.6, 2.7, z.z - 2.8], [z.x - 2, 3, z.z - 2.9], [z.x - 4.4, 2.8, z.z - 2.9]], 0.07), '#111', RUBBER);
    for (const s of [-1, 1]) b.add(rbox(0.16, 0.5, 0.14, 0.03), '#c98a3a', CHROME, { x: z.x + s * 0.4, y: 2.2, z: z.z - 2.62 }).add(rbox(0.16, 0.3, 0.14, 0.03), '#c98a3a', CHROME, { x: z.x + s * 0.4, y: 1.1, z: z.z - 2.62 });
    a.group.add(sign({ text: 'BY HAND ONLY', color: '#ffc75a', w: 1.7, h: 0.4, box: true }, z.x, 2.95, z.z - 2.6, 1));
    const lever = new PropBuilder().add(rbox(0.09, 1.1, 0.09, 0.02), '#c98a3a', CHROME, { x: -0.4, y: 0.5 }).add(rbox(0.09, 1.1, 0.09, 0.02), '#c98a3a', CHROME, { x: 0.4, y: 0.5 }).add(cyl(0.08, 0.08, 1.3, 14), '#d6452e', PAINT, { y: 1.05, rz: Math.PI / 2 }).build('#ffd9a0', 0.4);
    lever.position.set(z.x, 1.1, z.z - 2.5);
    lever.rotation.x = 1.15;
    a.group.add(lever);
    this.lever = lever;
    this.boltz = new Walker(boltz());
    this.boltz.sit = true;
    this.boltz.place(z.x, 0.08, z.z, 0);
    this.extras.push();
    E.app.stage.scene.add(this.boltz.rig.root);
    this.spot('Z', 'Talk', () => this.go('boltz'), { reach: 2.9, top: 2.9, when: () => this.save.at === 'door', goal: () => this.save.at === 'door' });
    this.spots.push({ id: 'switch', x: z.x, z: z.z - 2, reach: 2.2, top: 3.1, label: 'Throw it', run: () => this.go('switch'), when: () => this.save.at === 'won', goal: () => this.save.at === 'won' });
    this.spots.push({ id: 'chat', x: z.x - 3.4, z: z.z + 0.6, reach: 1.9, label: 'Talk', when: () => this.save.at === 'won', run: this.words('chat', () => L.boltzMore), top: 2.6 });
    // knocked-about things along the way
    for (const [c, r, s] of [[2, 20, 1], [10, 17, 0.8], [5, 12, 0.7], [4, 4, 0.9]] as const) b.add(cyl(0.34 * s, 0.34 * s, 0.95 * s, 18), '#23516b', PAINT, { x: c * TILE - 0.7, y: 0.47 * s, z: r * TILE - 0.6 });
  }
  wheel: THREE.Mesh | null = null;
  wheelTurn = 0;
  count(name: string): void { if (!this.save.seen.includes(name)) this.keep({ seen: [...this.save.seen, name] }); }
  moveBoltz(): void {
    const z = this.area!.grid.at('Z');
    this.boltz!.sit = false;
    this.boltz!.place(z.x - 3.4, 0, z.z + 0.6, 0.9);
    this.area!.def.solid = this.area!.def.solid!.replace('Z', '');
  }
  /** For things that would be odd twice in a row: a second press waits until the first has happened. */
  lately = 0;
  once(e: Ev): void { if (this.now - this.lately < 0.7) return; this.lately = this.now; this.log.send(e); }
  async turnWater(): Promise<void> {
    const g = this.area!.grid;
    const first = !this.save.seen.includes('sluice');
    if (first) { await this.talk(L.valveSign); this.count('sluice'); }
    this.nudgeOut(true);
    this.scene();
    this.watch = null;
    g.high = !g.high;
    this.wheelTurn += g.high ? 5 : -5;
    const { snd } = E.app;
    if (snd.ok()) snd.noise(snd.sfx, snd.ctx.currentTime, 1.7, 0.3, g.high ? 260 : 900, 'bandpass', 0.8, g.high ? 900 : 200);
    const c = g.at('R');
    this.look([c.x + 2, 9, c.z + 9.5], [c.x + 1, -0.4, c.z], 36, 4);
    await this.wait(1.9);
    if (first) await this.talk(L.low, false);
    else if (g.high && g.block('R').c === 8) await this.talk(L.high, false);
    this.play();
  }

  /* ---------------------------------------------------------------- walking ---- */
  put(w: Walker, c: number, r: number, heading: number): void { w.place(c * TILE, this.area!.grid.height(c * TILE, r * TILE), r * TILE, heading); this.trail = []; }
  cell(w: Walker): Cell { return this.area!.grid.of(w.pos.x, w.pos.z); }
  live(): boolean { return this.on && !!this.area?.group.visible && !E.app.clock.paused && !E.app.ui.querySelector('.panel') && this.root.isConnected || (this.on && !!this.next && !E.app.clock.paused && !E.app.ui.querySelector('.panel')); }

  down(e: PointerEvent): void {
    if (!this.live() || (e.target as Element).closest?.('button')) return;
    if (this.next) return void this.next();
    if (this.busy || this.thumb) return;
    const [x, y] = E.app.spot(e);
    if (x > E.app.stage.w * 0.62) return;
    this.thumb = { id: e.pointerId, x, y, dx: 0, dy: 0 };
    this.stick.classList.remove('rest');
    this.stick.style.transform = `translate(${x}px,${y}px)`;
    if (this.tip.startsWith('Drag')) this.hint('');
  }
  move(e: PointerEvent): void {
    const t = this.thumb;
    if (!t || t.id !== e.pointerId) return;
    const [x, y] = E.app.spot(e);
    let dx = (x - t.x) / 46;
    let dy = (y - t.y) / 46;
    const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    t.dx = dx;
    t.dy = dy;
    (this.stick.firstChild as HTMLElement).style.transform = `translate(${dx * 34}px,${dy * 34}px)`;
  }
  lift(): void {
    this.thumb = null;
    this.stick.classList.add('rest');
    const s = E.app?.stage;
    if (s) this.stick.style.transform = `translate(92px,${s.h - 82}px)`;
    (this.stick.firstChild as HTMLElement).style.transform = '';
  }
  input(): [number, number] {
    if (this.busy) return [0, 0];
    let x = this.thumb?.dx ?? 0;
    let y = this.thumb?.dy ?? 0;
    const k = (...c: string[]): number => (c.some((q) => this.keys.has(q)) ? 1 : 0);
    x += k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
    y += k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp');
    const l = Math.hypot(x, y);
    return l < 0.18 ? [0, 0] : l > 1 ? [x / l, y / l] : [x, y];
  }

  /** The block you could take hold of from here. */
  handy(): string | null {
    const g = this.area?.grid;
    if (!g) return null;
    const me = this.cell(this.me);
    for (const b of g.blocks) {
      if (b.raft ? g.high : this.latched) continue;
      if (Math.abs(b.c - me.c) + Math.abs(b.r - me.r) !== 1 || Math.abs(g.height(b.c * TILE, b.r * TILE) - this.me.pos.y) > 0.4) continue;
      if (Math.hypot(b.c * TILE - this.me.pos.x, b.r * TILE - this.me.pos.z) < 2.45) return b.id;
    }
    return null;
  }
  use(): void {
    if (this.busy) return;
    this.idle = 0;
    if (this.grab) return this.letGo();
    const b = this.handy();
    if (b && (!this.near || this.near.reach < 9 && this.distTo(this.near) > 1.4)) {
      const g = this.area!.grid;
      const c = this.cell(this.me);
      this.grab = b;
      this.me.push = 1;
      const q = g.block(b);
      this.slideTo(this.me, c, 0.12);
      this.me.face(q.c * TILE, q.r * TILE);
      this.me.heading = Math.atan2(q.c - c.c, q.r - c.r);
      E.app.snd.impact(this.now, 0.3, 'jack');
      this.hint('Holding on. Push or pull with the stick');
      return;
    }
    if (this.near) {
      this.me.face(this.near.x, this.near.z);
      E.app.snd.ui('pick');
      void Promise.resolve(this.near.run()).catch((e) => { if (e !== E.quit) throw e; });
    } else E.app.snd.ui('no');
  }
  distTo(s: Spot): number { return Math.hypot(s.x - this.me.pos.x, s.z - this.me.pos.z); }
  letGo(): void {
    if (!this.grab) return;
    this.grab = null;
    this.me.push = 0;
    if (this.tip.startsWith('Holding')) this.hint('');
  }
  slideTo(w: Walker, c: Cell, dur = 0.36): void {
    const to = new THREE.Vector3(c.c * TILE, w.pos.y, c.r * TILE);
    this.slide = this.slide.filter((s) => s.w !== w);
    this.slide.push({ t0: this.now, from: w.pos.clone(), to, w });
    this.slideDur = dur;
  }
  slideDur = 0.36;
  haul(ix: number, iy: number): void {
    if (this.slide.length || this.pushing > this.now || Math.hypot(ix, iy) < 0.5) return;
    const g = this.area!.grid;
    const b = g.block(this.grab!);
    const me = this.cell(this.me);
    const along: [number, number] = [b.c - me.c, b.r - me.r];
    const d: [number, number] = Math.abs(ix) > Math.abs(iy) ? [Math.sign(ix), 0] : [0, Math.sign(iy)];
    if (d[0] * along[0] + d[1] * along[1] === 0) return void this.hint('Holding on. It only slides straight ahead or straight back');
    const from = { c: b.c, r: b.r };
    const to = g.shove(this.grab!, me, d[0], d[1]);
    if (!to) {
      if (this.now - this.thud > 0.5) { this.thud = this.now; E.app.snd.impact(this.now, 0.25); }
      return;
    }
    const e = { k: 'push', b: b.id, fc: from.c, fr: from.r, tc: b.c, tr: b.r, mc: to.c, mr: to.r };
    Object.assign(b, from);
    this.pushing = this.now + 2.5;
    this.log.send(e);
  }
  pushing = 0;
  pushed(e: Ev): void {
    const g = this.area!.grid;
    const b = g.block(e.b);
    const mine = this.isMe(e);
    if (mine) this.pushing = 0;
    if (b.c !== e.fc || b.r !== e.fr) return;
    const from = { c: b.c, r: b.r };
    Object.assign(b, { c: e.tc, r: e.tr });
    if (mine) {
      const palIn = this.cell(this.pal);
      const was = this.cell(this.me);
      if (!this.human && (same(palIn, from) || same(palIn, b))) this.put(this.pal, was.c, was.r, this.pal.heading);
      if (!this.log.fast) this.slideTo(this.me, { c: e.mc, r: e.mr });
    } else { if (this.grab === e.b) this.letGo(); this.nudgeOut(); }
    const { snd } = E.app;
    if (snd.ok() && !this.log.fast) snd.noise(snd.sfx, snd.ctx.currentTime, 0.34, 0.26, 300, 'bandpass', 1.5, 190);
  }
  thud = 0;
  /** Nobody may stand where a block or the water is about to be. */
  nudgeOut(water = false): void {
    const g = this.area!.grid;
    const bad = (w: Walker): boolean => { const c = this.cell(w); return (water && ['deep', 'ramp'].includes(g.kind(c.c, c.r))) || !!g.blocks.find((b) => same(b, c) && !(b.raft && g.high)); };
    if (bad(this.me)) { const c = this.cell(this.me); for (const [a, d] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (g.passable(c.c + a, c.r + d)) { this.put(this.me, c.c + a, c.r + d, 0); break; } }
    if (!this.human && (bad(this.pal) || (water && !g.path(this.cell(this.pal), this.cell(this.me))))) this.beside();
  }
  beside(lead = this.me): void {
    const g = this.area!.grid;
    const c = this.cell(lead);
    const w = lead === this.me ? this.pal : this.me;
    const spot = [[0, 1], [-1, 0], [1, 0], [0, -1]].map(([a, d]) => ({ c: c.c + a, r: c.r + d })).find((p) => g.step(c, p)) ?? c;
    this.put(w, spot.c, spot.r, w.heading);
    this.stuck = 0;
  }
  private fetched = false;
  canSend(): boolean { return !this.human && (!!this.tale || this.save.at === 'drain') && !!this.area?.plates.size && !this.latched; }
  send(): void {
    if (this.busy || !this.canSend()) return;
    this.idle = 0;
    const g = this.area!.grid;
    if (this.sent) { this.come(); E.app.snd.ui('move'); return; }
    const me = this.me.pos;
    const free = this.plateIds.filter((id) => { const c = g.cell(id); return !g.blocks.some((b) => same(b, c)) && !same(this.cell(this.me), c); })
      .sort((a, b) => Math.hypot(g.at(a).x - me.x, g.at(a).z - me.z) - Math.hypot(g.at(b).x - me.x, g.at(b).z - me.z));
    for (const id of free) {
      const cells = g.path(this.cell(this.pal), g.cell(id));
      if (cells) {
        this.sent = { cells, plate: id };
        this.pal.gesture(this.now);
        E.app.snd.ui('pick');
        return;
      }
    }
    // somewhere they can't walk from: they come to you first, and then it works from there
    if (free.length && !this.fetched) { this.fetched = true; this.beside(this.me); this.send(); this.fetched = false; return; }
    E.app.snd.ui('no');
    this.flashHint('There is no free plate to stand on.');
  }
  come(): void { this.sent = null; this.trail = []; }

  walkPal(dt: number): void {
    const g = this.area!.grid;
    const { pal, me } = this;
    if (this.human) {
      this.sent = null;
      const net = this.room.net!;
      const p = net.track.view(net.now());
      if (!p || p.a !== this.log.id || !'fgr'.includes(p.m)) { pal.push = 0; return; }
      const far = Math.hypot(p.x - pal.pos.x, p.z - pal.pos.z);
      const k = far > 5 ? 1 : Math.min(1, (dt * 9) / Math.max(far, 1e-6));
      pal.pos.x += (p.x - pal.pos.x) * k;
      pal.pos.z += (p.z - pal.pos.z) * k;
      if (far > 5) pal.pos.y = g.height(pal.pos.x, pal.pos.z);
      pal.heading = p.h;
      pal.push = p.m === 'g' ? 1 : 0;
      this.trail = [];
      this.ground(pal, dt);
      return;
    }
    // never inside a box somebody just pushed
    const in_ = this.cell(pal);
    if (g.blockAt(in_.c, in_.r) && !g.passable(in_.c, in_.r)) { this.sent = null; return this.beside(); }
    let to: THREE.Vector3 | null = null;
    if (this.sent) {
      const c = this.sent.cells[0];
      if (!c) { pal.heading = 0; return; }
      if (!g.passable(c.c, c.r)) { this.sent = null; return; }
      to = new THREE.Vector3(c.c * TILE, 0, c.r * TILE);
      if (Math.hypot(to.x - pal.pos.x, to.z - pal.pos.z) < 0.12) { this.sent.cells.shift(); return; }
    } else {
      const gap = Math.hypot(me.pos.x - pal.pos.x, me.pos.z - pal.pos.z);
      const tip = this.trail[this.trail.length - 1];
      if (!tip || tip.distanceTo(me.pos) > 0.3) this.trail.push(me.pos.clone());
      if (gap < 1.75 && Math.abs(me.pos.y - pal.pos.y) < 0.5) { this.trail = []; this.stuck = 0; if (gap > 0.6) pal.face(me.pos.x, me.pos.z); return; }
      if (gap > 6 || (this.trail.length === 1 && gap > 2.6)) {
        const way = g.path(this.cell(pal), this.cell(me));
        if (way) this.trail = way.slice(1).map((c) => new THREE.Vector3(c.c * TILE, 0, c.r * TILE));
        else this.stuck += dt * 3;
      }
      to = this.trail[0] ?? null;
      if (!to) return;
      if (Math.hypot(to.x - pal.pos.x, to.z - pal.pos.z) < 0.25) { this.trail.shift(); return; }
      this.stuck += dt;
      if (gap > 14 || this.stuck > 5) return this.beside();
    }
    const dx = to.x - pal.pos.x;
    const dz = to.z - pal.pos.z;
    const d = Math.hypot(dx, dz);
    const v = Math.min(d, dt * 4.9);
    pal.pos.x += (dx / d) * v;
    pal.pos.z += (dz / d) * v;
    pal.heading = Math.atan2(dx, dz);
    this.ground(pal, dt);
  }
  ground(w: Walker, dt: number): void {
    const y = this.area!.grid.height(w.pos.x, w.pos.z);
    w.pos.y += (y - w.pos.y) * Math.min(1, dt * 18);
  }

  plates(): void {
    const g = this.area!.grid;
    if (this.tale || !this.area!.plates.size || this.latched) return;
    for (const id of ['p', 'q']) {
      const c = g.cell(id);
      const on = [this.me, this.pal].some((w) => same(this.cell(w), c)) || g.blocks.some((b) => same(b, c));
      if (on === g.down.has(id)) continue;
      on ? g.down.add(id) : g.down.delete(id);
      E.app.snd.ui(on ? 'pick' : 'move');
    }
    const open = g.down.size === 2;
    if (open !== g.opened.has('G')) {
      open ? g.opened.add('G') : g.opened.delete('G');
      E.app.snd.impact(this.now, 0.8, 'jack');
    }
  }

  follow(snap = false): void {
    const p = this.me.pos;
    // in a town you look along the street, not down on the roofs
    if (this.area?.def.sections) { E.app.cam.to([p.x, p.y + 8.8, p.z + 11.6], [p.x, p.y + 1, p.z - 2.6], 35, 4.5); if (snap) this.snap(); return; }
    const d = 12.5;
    E.app.cam.to([p.x, p.y + d * 0.8, p.z + d * 0.62], [p.x, p.y + 0.6, p.z - 1.9], 35, 4.5);
    if (snap) this.snap();
  }

  /* ---------------------------------------------------------------- every frame ---- */
  frame(t: number): void {
    const dt = Math.min(0.05, Math.max(0, t - this.last));
    if (this.on && t - this.last < 1) this.spent += Math.max(0, t - this.last);
    this.last = t;
    const due = this.timers.filter((q) => q.t <= t);
    if (due.length) {
      this.timers = this.timers.filter((q) => q.t > t);
      for (const q of due) q.ok();
    }
    const a = this.area;
    if (!a || !a.group.visible) return;
    const { me, pal } = this;
    const [ix, iy] = this.input();
    this.slide = this.slide.filter((s) => {
      const k = Math.min(1, (t - s.t0) / this.slideDur);
      s.w.pos.x = s.from.x + (s.to.x - s.from.x) * k;
      s.w.pos.z = s.from.z + (s.to.z - s.from.z) * k;
      return k < 1;
    });
    if (this.grab) this.haul(ix, iy);
    else if ((ix || iy) && !this.slide.length) {
      const g = a.grid;
      const v = 4.5 * dt;
      const to = g.walk(me.pos.x, me.pos.z, me.pos.y, ix * v, iy * v);
      me.pos.x = to.x;
      me.pos.z = to.z;
      me.heading = Math.atan2(ix, iy);
      this.idle = 0;
    }
    this.ground(me, dt);
    // while people talk, a partner who is already close stays put and keeps facing you
    if ((this.free && (!this.busy || this.human || me.pos.distanceTo(pal.pos) > 3)) || this.sent) this.walkPal(dt);
    this.plates();
    this.tale?.frame(t, dt);
    a.update(t, dt);
    if (a.sections.length || a.tall.length) this.wide(a, dt);
    this.sky?.update(t, dt);
    for (const w of [me, pal, ...this.extras, ...(this.boltz ? [this.boltz] : [])]) w.update(t, dt);
    for (const [i, r] of this.beasts.entries()) { r.rot('head', Math.sin(t * 2 + i) * 0.1, Math.sin(t * 1.3 + i * 2) * 0.2); r.rot('jaw', 0.15 + Math.max(0, Math.sin(t * 5 + i)) * 0.2); }
    if (me.steps !== this.stepsMe) { this.stepsMe = me.steps; this.step(); }
    if (this.wheel) this.wheel.rotation.y += (this.wheelTurn - this.wheel.rotation.y) * Math.min(1, dt * 2.4);
    if (this.lever) this.lever.rotation.x = 1.15 - 1.15 * Math.min(1, Math.max(0, (t - this.throwAt) / 0.5)) ** 3;

    // what is in reach
    this.near = this.free && !this.grab ? this.spots.filter((s) => (s.when?.() ?? true) && this.distTo(s) < s.reach).sort((p, q) => this.distTo(p) - (p.first ? 1 : 0) - this.distTo(q) + (q.first ? 1 : 0))[0] ?? null : this.near;
    const b = this.free && !this.grab ? this.handy() : null;
    const label = this.grab ? 'Let go' : b && (!this.near || this.distTo(this.near) > 1.4) ? 'Grab' : this.near?.label ?? 'Use';
    if (this.useKey.textContent !== label) this.useKey.textContent = label;
    this.useKey.classList.toggle('idle', label === 'Use');
    const send = `${this.sent ? 'Call' : 'Send'} ${this.save.who === 'mags' ? 'Teo' : 'Mags'}`;
    if (this.sendKey.textContent !== send) this.sendKey.textContent = send;
    const goal = this.spots.find((s) => s.goal?.());
    this.mark(0, this.free ? goal ?? null : null, t);
    this.mark(1, this.free && !this.busy && this.near !== goal ? this.near : null, t);

    if (!this.watch) this.follow();
    focus(me.pos.x, Math.max(0, me.pos.y), me.pos.z, this.tale ? !this.sky || this.tale.def.theme === 'dock' : this.save.at !== 'yard' || !this.sky);
    this.idle += this.busy ? 0 : dt;
    if (this.idle > 26 && !this.tip) { this.idle = 0; const h = this.help2(); if (h) void this.flashHint(h); }
    this.poke?.();
    if (this.trip && this.free && !this.busy && this.trip.f()) { this.go(this.trip.s); this.trip = null; }
    if (this.solo && this.log.ahead('go')) this.next?.();
    if (this.shared) this.sendKey.classList.toggle('hide', !this.free || this.busy || !this.canSend());
  }
  /** A big place: builds the sections you walk towards, and makes what hides somebody see-through: Mags, Teo, or whoever they are talking to. Nothing else counts. */
  wide(a: Area, dt: number): void {
    const { me, pal, about } = this;
    a.near(me.pos.x, me.pos.z);
    const p = me.pos;
    const to: [number, number, number][] = [me, pal].flatMap((w) => [[w.pos.x, 0.3, w.pos.z], [w.pos.x, 1.6, w.pos.z]] as [number, number, number][]);
    if (about) to.push([about.x, 0.5, about.z], [about.x, 1.6, about.z]);
    a.duck(E.app.stage.camera.position, to, dt);
    if (a.sections.length) for (const w of this.extras) w.rig.root.visible = Math.hypot(w.pos.x - p.x, w.pos.z - p.z) < 34;
  }
  /** The light and weather of the place you are in, after something else borrowed the stage. */
  scenery(): void { const s = this.area?.skin; if (s) { mood(s); this.area!.shine(); } if (this.tale?.def.light) mood(this.tale.def.light); }
  /** After half a minute without progress, a nudge towards the answer. */
  help2(): string {
    if (this.tale) return this.tale.def.help?.(this.tale) ?? '';
    if (this.sky) return this.pumped ? 'The hatch is the yellow ring by the east fence.' : 'The pump is the big green thing in the middle.';
    const g = this.area!.grid;
    if (!this.latched) return this.save.at !== 'drain' ? '' : !g.blocks.some((b) => b.id === 'B' && ['p', 'q'].some((i) => same(g.cell(i), b))) ? 'Grab the orange box and slide it onto a plate.' : `The box holds one plate. ${this.save.who === 'mags' ? 'Teo' : 'Mags'} can hold the other.`;
    if (this.save.at !== 'gate') return '';
    if (g.block('R').c === 8) return g.high ? 'The raft is your bridge now.' : 'The raft is in line with the tunnel. Bring the water back up.';
    return g.high ? 'Turn the red wheel to let the water down.' : 'Walk down the ramp and push the raft along, until it is below the north tunnel.';
  }
  mark(i: number, s: Spot | null, t: number): void {
    const m = this.marks[i];
    m.visible = !!s;
    if (!s) return;
    m.position.set(s.x, (s.top ?? 2.5) + (s.id === 'm' ? -1.6 : 0) + Math.sin(t * 3) * 0.08, s.z);
    m.rotation.y = t * 1.6;
  }
  step(): void {
    const { snd } = E.app;
    if (snd.ok()) snd.noise(snd.sfx, snd.ctx.currentTime, 0.07, 0.07, this.me.pos.y < -0.5 ? 1500 : 700, 'bandpass', 0.9, 300);
  }
  rainOn(): void {
    const { snd } = E.app;
    if (!snd.ctx) return;
    if (!this.rain) {
      const s = snd.ctx.createBufferSource() as AudioBufferSourceNode;
      s.buffer = snd.hiss;
      s.loop = true;
      const f = snd.ctx.createBiquadFilter() as BiquadFilterNode;
      f.type = 'lowpass';
      f.frequency.value = 1500;
      this.rain = snd.ctx.createGain() as GainNode;
      this.rain.gain.value = 0;
      s.connect(f).connect(this.rain).connect(snd.sfx);
      s.start();
    }
    this.rain.gain.setTargetAtTime(0.05, snd.ctx.currentTime, 0.5);
  }
}
