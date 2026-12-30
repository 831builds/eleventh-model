import { $, btn, E } from './engine';
import { cleanName, Net, newRoom, readLink, roomOf, type Key, type Pos, type Seat } from './net';
import { Voice } from './voice';

const KEY = 'eleventh.room';
/** Goes up when two builds can no longer play together. */
const BUILD = 1;
type Hero = 'mags' | 'teo';
interface Kept { code: string; slot: Seat; key: string; name: string; mate: string }
const NAME: Record<Hero, string> = { mags: 'Mags', teo: 'Teo' };
const other = (h: Hero): Hero => (h === 'mags' ? 'teo' : 'mags');

/** Playing with a friend: the menu card, the waiting room, who is here, and the talk button. */
export class Room {
  net: Net | null = null;
  phase: 'off' | 'load' | 'in' = 'off';
  readonly voice: Voice;
  /** The story sets this: where I am. */
  where: () => Pos = () => ({ x: 0, z: 0, h: 0, m: 'l', a: '', t: 0 });
  /** The story sets this: start or join the shared game. */
  enter: (again: boolean) => void = () => {};
  /** The story sets this: the seat is lost, or the player left. */
  gone: () => void = () => {};
  onAck: () => void = () => {};
  private kept: Kept | null = null;
  private note = '';
  private panel: HTMLElement | null = null;
  private pick: { w: Hero; wt: number } = { w: 'mags', wt: 0 };
  private bar = $('div', 'duo-bar hide');
  private mic!: HTMLButtonElement;
  private chip = $('span', 'duo-who');
  private toastBox = $('div', 'duo-toast hide');
  private toastT = 0;
  private wasHere = false;
  private hadRun = 0;

  constructor() {
    try {
      const k = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (k && readLink(k.code)) this.kept = { code: k.code, slot: k.slot === 'b' ? 'b' : 'a', key: String(k.key), name: cleanName(k.name), mate: cleanName(k.mate) };
      else if (k?.name) this.kept = { code: '', slot: 'a', key: '', name: cleanName(k.name), mate: '' };
    } catch { /* a fresh start */ }
    this.voice = new Voice(() => (this.phase === 'in' ? this.net : null), () => { this.hello(); this.draw(); }, (s) => this.toast(s, 6));
    this.mic = btn('duo-mic', () => {});
    this.mic.append($('i'), $('i'));
    this.mic.setAttribute('aria-label', 'Hold to talk');
    this.mic.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { this.mic.setPointerCapture(e.pointerId); } catch { /* already up */ } void this.voice.press(); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) this.mic.addEventListener(n, () => this.voice.release());
    window.addEventListener('keydown', (e) => { if (e.code === 'KeyV' && !e.repeat && !this.panel) void this.voice.press(); });
    window.addEventListener('keyup', (e) => { if (e.code === 'KeyV') this.voice.release(); });
    window.addEventListener('blur', () => this.voice.release());
    this.bar.append(this.mic, this.chip);
    document.getElementById('app')!.append(this.bar, this.toastBox);
    setInterval(() => this.tick(), 60);
    window.addEventListener('hashchange', () => this.link());
  }
  /* ---------------------------------------------------------------- facts ---- */
  /** A fresh version must not load while someone is in a waiting room. */
  get busy(): boolean { return !!this.panel || this.phase !== 'off'; }
  get playing(): boolean { return this.phase === 'in' && !!E.story?.on; }
  /** The friend is in the game right now, not only in the waiting room. */
  get mateHere(): boolean { const n = this.net; return this.phase === 'in' && !!n && n.state === 'here' && !!n.track.last && n.track.last.m !== 'l'; }
  get mateName(): string { return this.net?.mate?.name || this.kept?.mate || NAME[other(this.hero)]; }
  get hero(): Hero {
    const m = this.net?.mate;
    return m?.w && m.wt > this.pick.wt ? other(m.w as Hero) : this.pick.w;
  }
  get run(): number { return Math.max(0, ...Object.keys(this.net?.story ?? {}).map((k) => Number(/^run_(\d+)$/.exec(k)?.[1] ?? 0))); }
  /** The game in progress in this room: who seat a plays, where it began, repair kits. */
  get active(): { n: number; a: Hero; at: string; kits: number } | null {
    const n = this.run;
    if (!n || this.net!.story[`end_${n}`]) return null;
    const [a, at, kits] = String(this.net!.story[`run_${n}`].v).split('|');
    return { n, a: a === 'teo' ? 'teo' : 'mags', at, kits: Math.max(1, Math.min(3, Number(kits) || 1)) };
  }
  heroA: Hero = 'mags';

  /* ---------------------------------------------------------------- connecting ---- */
  private store = {
    room: (code: string): Key | null => (this.kept?.code === code ? this.kept : null),
    sat: (k: Key): void => { this.kept = { ...k, name: this.kept?.name ?? '', mate: this.kept?.code === k.code ? this.kept.mate : '' }; this.keep(); },
  };
  private keep(): void { try { localStorage.setItem(KEY, JSON.stringify(this.kept)); } catch { /* private browsing */ } }
  private async connect(): Promise<Net> {
    if (this.net) { this.net.fb.goOnline(this.net.db); return this.net; }
    const v = (document.querySelector('meta[name=version]') as HTMLMetaElement | null)?.content ?? '';
    const { fb, cfg } = await import(/* @vite-ignore */ new URL(`./online.js?v=${v}`, document.baseURI).href);
    const n = new Net(fb, this.store);
    n.on = {
      mate: () => this.mate(), state: () => this.mate(), story: () => this.draw(), ack: () => this.onAck(), link: () => this.draw(),
      kicked: () => { if (this.phase === 'in') { this.leave(); this.note = 'That game is open in another window.'; this.gone(); } },
    };
    const test = (window as any).eleventhTest;
    await n.start(test?.cfg ?? cfg, test?.emu);
    this.net = n;
    return n;
  }
  async sit(code: string): Promise<boolean> {
    if (this.phase === 'load') return false;
    this.phase = 'load';
    this.note = 'Connecting...';
    this.draw();
    try {
      const n = await Promise.race([this.connect(), new Promise<never>((_, no) => setTimeout(() => no(new Error('slow')), 20000))]);
      await n.open(code);
      this.phase = 'in';
      this.note = '';
      this.pick = { w: n.slot === 'a' ? 'mags' : 'teo', wt: 0 };
      this.hadRun = this.run;
      this.hello();
      this.draw();
      return true;
    } catch (e: any) {
      this.phase = 'off';
      const m = String(e?.code || e?.message || e);
      this.note = m === 'full' ? 'That game is full. Two phones are in it already.' : /permission.denied/i.test(m) ? 'The game server said no. Try again in a minute.' : 'No connection. Check your signal and try again.';
      console.warn('room', m);
      this.draw();
      return false;
    }
  }
  /** Steps out for now. The seat stays yours. */
  leave(): void {
    this.voice.release();
    this.voice.drop();
    this.phase = 'off';
    this.net?.leave();
    if (this.net) this.net.fb.goOffline(this.net.db);
    this.wasHere = false;
    this.draw();
  }
  hello(): void {
    if (this.phase !== 'in') return;
    this.net!.hello({ name: this.kept?.name || '', w: this.pick.w, wt: this.pick.wt, vo: this.voice.sid, v: BUILD });
  }
  private mate(): void {
    const m = this.net?.mate;
    this.voice.hear(m?.vo ?? '');
    if (m?.name && this.kept && this.kept.mate !== m.name) { this.kept.mate = m.name; this.keep(); }
    if (m && m.v && m.v !== BUILD && this.playing) this.toast(m.v > BUILD ? 'There is a newer version of the game. Reload the page.' : `${this.mateName} needs to reload the page.`, 8);
    this.draw();
  }
  private tick(): void {
    if (this.phase !== 'in' || !this.net) return;
    this.net.tick({ ...this.where(), t: this.net.now() });
    this.voice.tick();
    const here = this.mateHere;
    if (here !== this.wasHere) {
      this.wasHere = here;
      if (this.playing) this.toast(here ? `${this.mateName} is here` : `${this.mateName} left. The bot takes over.`, 4);
      this.draw();
    }
    // both in the waiting room: when one starts, the other comes along
    if (this.panel && !E.story.on && this.run > this.hadRun && this.active) { this.hadRun = this.run; this.go(false); }
    if (this.toastT && performance.now() > this.toastT) { this.toastT = 0; this.toastBox.classList.add('hide'); }
  }
  toast(s: string, sec = 4): void { this.toastBox.textContent = s; this.toastBox.classList.remove('hide'); this.toastT = performance.now() + sec * 1000; }

  /* ---------------------------------------------------------------- the screen ---- */
  card(): HTMLElement {
    const on = !!this.kept?.code;
    return btn('fight two', () => this.open(), $('div', '', $('b', '', 'Two players'), $('span', '', on ? `Your game with ${this.kept!.mate || 'a friend'}` : 'With a friend, and voice chat')));
  }
  open(): void {
    if (this.panel) return;
    this.voice.wake();
    this.note = '';
    this.panel = $('div', 'panel');
    E.app.ui.append(this.panel);
    this.draw();
  }
  close(): void { this.panel?.remove(); this.panel = null; this.draw(); }
  /** Came in through a friend's link. */
  link(): void {
    const code = readLink(location.hash);
    if (!code || E.story.on) return;
    history.replaceState(history.state, '', location.pathname + location.search);
    this.open();
    void this.sit(code);
  }
  private go(again: boolean, fresh = false): void {
    this.voice.wake();
    this.close();
    if (fresh) E.story.forget();
    this.enter(again);
  }
  private nameBox(): HTMLInputElement {
    const i = $('input') as HTMLInputElement;
    i.maxLength = 12;
    i.placeholder = 'Your name';
    i.value = this.kept?.name ?? '';
    i.setAttribute('aria-label', 'Your name');
    i.addEventListener('input', () => { this.kept = { code: '', slot: 'a', key: '', mate: '', ...this.kept, name: cleanName(i.value) }; this.keep(); });
    i.addEventListener('change', () => this.hello());
    return i;
  }
  private draw(): void {
    this.bar.classList.toggle('hide', !this.playing || !this.net?.full);
    this.bar.classList.toggle('away', !this.mateHere);
    this.mic.classList.toggle('on', this.voice.state === 'on');
    this.mic.classList.toggle('opening', this.voice.state === 'opening');
    this.mic.classList.toggle('hearing', this.voice.hearing);
    this.chip.textContent = this.voice.state === 'on' ? 'Talking' : this.voice.hearing ? `${this.mateName} talks` : this.net && !this.net.online ? 'Reconnecting' : this.mateName;
    const p = this.panel;
    if (!p) return;
    const box = $('div', 'box duo');
    const shut = btn('', () => { this.leave(); this.close(); E.app.refresh(); }, 'Back');
    if (this.phase === 'load') box.append($('h2', '', 'Two players'), $('p', '', this.note), $('div', 'row', shut));
    else if (this.phase === 'off') {
      const code = $('input') as HTMLInputElement;
      code.placeholder = 'A code you both know';
      code.setAttribute('aria-label', 'Shared code');
      code.autocapitalize = 'off';
      const byCode = async (): Promise<void> => {
        const id = await roomOf(code.value);
        if (id) void this.sit(id); else { this.note = 'Use at least 6 letters or numbers.'; this.draw(); }
      };
      box.append($('h2', '', 'Two players'), ...(this.note ? [$('p', 'warn', this.note)] : []),
        $('div', 'line', $('span', '', 'You are'), this.nameBox()),
        ...(this.kept?.code ? [$('div', 'line', $('span', '', 'Last game'), btn('main', () => void this.sit(this.kept!.code), `Go back in${this.kept.mate ? ` with ${this.kept.mate}` : ''}`))] : []),
        $('div', 'line', $('span', '', 'New game'), btn(this.kept?.code ? '' : 'main', () => void this.sit(newRoom()), 'Invite a friend')),
        $('div', 'line', $('span', '', 'Or join'), code, btn('', () => void byCode(), 'Join')),
        $('p', 'fine', 'Type the same code on both phones, any six letters or more, and you land in the same game.'),
        $('div', 'row', shut));
    } else {
      const n = this.net!;
      const url = `${location.origin}${location.pathname}#k=${n.code}`;
      const run = this.active;
      const me = run ? (n.slot === 'a' ? run.a : other(run.a)) : this.hero;
      const here = n.state === 'here';
      const who = (h: Hero): HTMLElement => {
        const b = btn(me === h ? 'sel' : '', () => { if (run) return; this.pick = { w: h, wt: Date.now() }; this.hello(); this.draw(); },
          $('b', '', NAME[h]), $('span', '', me === h ? 'You' : here || n.full ? this.mateName === NAME[other(me)] ? 'Your friend' : this.mateName : 'The bot, until your friend is here'));
        return b;
      };
      const send = btn(n.full ? '' : 'main', async () => {
        try { if (navigator.share) return void (await navigator.share({ title: 'The Eleventh Model', text: 'Play with me:', url })); } catch (e: any) { if (e?.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(url); send.textContent = 'Link copied'; } catch { send.replaceWith($('p', 'fine', url)); }
      }, n.full ? 'Send the link again' : 'Send the invite link');
      const at = E.story.where(run?.at);
      box.append($('h2', '', here ? `${this.mateName} is here` : n.full ? `${this.mateName} is away` : 'Waiting for your friend'),
        $('p', '', run ? `Your game is at: ${run ? E.story.where(run.at) : ''} or later. You go back in where it is now.` : 'Pick who you play. You can start alone: the bot keeps their place, and they can come in at any time.'),
        $('div', 'pickers', who('mags'), who('teo')),
        $('p', 'fine', `Hold the green button to talk${this.kept?.name ? '' : '. Your phone asks to use the microphone the first time'}. In fights Mags drives JACK, Teo drives PATCH, and KETTLE changes hands every round.`),
        $('div', 'row', btn(n.full || run ? 'main' : '', () => this.go(!run), run ? 'Go in' : at && !E.story.fresh ? `Start at: ${at}` : 'Start'),
          ...(!run && !E.story.fresh ? [btn('', () => this.go(true, true), 'From the beginning')] : []), send, shut));
    }
    p.replaceChildren(box);
  }
}
