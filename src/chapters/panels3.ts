/** The puzzles of the pump hall and of the vote. The same rules as in panels.ts: each gives back an element with a `solve` for the tests. */
import { $, btn, E } from '../engine';
import { advice, Pools, type Round } from './pools';

const tick = (ok = true): void => { E.app.snd.ui(ok ? 'move' : 'no'); };
const dice = (seed: number): ((n: number) => number) => { let s = seed >>> 0; return (n) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * n); }; };

/* ---- which pipe goes where ---- */
/** Six valves, six pipes that cross each other, and three pools that need one each. You follow them with your eyes. */
export function pipes(seed: number, done: (ok: boolean) => void): HTMLElement {
  const N = 6;
  const W = 420;
  const H = 218;
  const ROWS = 6;
  const X = (i: number): number => 38 + i * ((W - 76) / (N - 1));
  const Y = (r: number): number => 8 + (r * (H - 16)) / ROWS;
  const WRONG = ['The fountain in the square comes on.', 'It is raining in the bakery.', 'Every sprinkler on Orchard Lane starts up.'];
  const say = $('p', 'answer', 'Three of these run to a pool. Nobody wrote down which.');
  const board = $('div', 'maze');
  let round = 0;
  let over = false;
  let ends: string[] = [];
  let keys: HTMLButtonElement[] = [];
  let found = new Set<number>();
  let water: string[] = [];
  const lay = (): void => {
    const rnd = dice(seed + round * 977);
    // every row two or three pairs of neighbors change places
    const lane = Array.from({ length: N }, (_, i) => [i]);
    const now = Array.from({ length: N }, (_, i) => i);
    const over_: number[][] = [];
    for (let r = 0; r < ROWS; r++) {
      const top: number[] = [];
      for (let i = (r + round) % 2; i < N - 1; i += 2) if (rnd(7)) { [now[i], now[i + 1]] = [now[i + 1], now[i]]; top.push(now[i + (rnd(2) ? 1 : 0)]); }
      over_.push(top);
      now.forEach((p, i) => { lane[p][r + 1] = i; });
    }
    const names = ['Pool 1', 'Pool 2', 'Pool 3', 'Fountain', 'Bakery', 'Lawns'];
    ends = [];
    for (let i = N; i > 0; i--) ends.push(names.splice(rnd(i), 1)[0]);
    found = new Set();
    water = lane.map((l) => l.map((i, r) => (r ? `C${X(l[r - 1])} ${Y(r - 0.45)} ${X(i)} ${Y(r - 0.55)} ${X(i)} ${Y(r)}` : `M${X(i)} ${Y(0)}`)).join(' '));
    const part = (p: number, r: number): string => `M${X(lane[p][r])} ${Y(r)} C${X(lane[p][r])} ${Y(r + 0.55)} ${X(lane[p][r + 1])} ${Y(r + 0.45)} ${X(lane[p][r + 1])} ${Y(r + 1)}`;
    const TONE = ['#8d99a6', '#a3978a', '#8a9f98'];
    let svg = '';
    for (let r = 0; r < ROWS; r++) for (const p of [...Array(N).keys()].sort((a, b) => Number(over_[r].includes(a)) - Number(over_[r].includes(b)))) svg += `<path d="${part(p, r)}" stroke="#0b1322" stroke-width="17"/><path d="${part(p, r)}" stroke="${TONE[p % 3]}" stroke-width="11"/><path d="${part(p, r)}" stroke="#ffffff38" stroke-width="3"/>`;
    keys = Array.from({ length: N }, (_, i) => btn('tap', () => open(i), 'ABCDEF'[i]));
    board.replaceChildren($('div', 'taps', ...keys), $('div', 'run'), $('div', 'ends', ...Array.from({ length: N }, (_, i) => $('span', ends[i].startsWith('Pool') ? 'pool' : '', ends[i]))));
    board.querySelector('.run')!.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" fill="none" stroke-linecap="round">${svg}</svg>`;
    last = lane.map((l) => l[ROWS]);
  };
  let last: number[] = [];
  let missed = 0;
  let busy = false;
  const open = (i: number): void => {
    if (over || busy || found.has(i)) return;
    busy = true;
    tick();
    const s = board.querySelector('svg')!;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', water[i]);
    p.setAttribute('stroke', '#49c8ff');
    p.setAttribute('stroke-width', '6');
    s.append(p);
    const len = p.getTotalLength();
    p.style.strokeDasharray = String(len);
    p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 900, easing: 'ease-in' });
    const { snd } = E.app;
    if (snd.ok()) snd.noise(snd.sfx, snd.ctx.currentTime, 0.9, 0.1, 900, 'bandpass', 0.7, 2200);
    setTimeout(() => {
      busy = false;
      const to = ends[last[i]];
      board.querySelectorAll('.ends span')[last[i]].classList.add(to.startsWith('Pool') ? 'on' : 'off');
      if (to.startsWith('Pool')) {
        found.add(i);
        keys[i].classList.add('main');
        E.app.snd.ui('heal');
        say.textContent = found.size === 3 ? 'Water in all three lines.' : `${to} has water. ${3 - found.size} to go.`;
        if (found.size === 3) { over = true; setTimeout(() => done(true), 1300); }
        return;
      }
      tick(false);
      p.remove();
      say.textContent = WRONG[missed++ % 3];
      if (missed % 3 === 0) { say.textContent = 'Raj shuts everything and starts again at the top of the board.'; busy = true; setTimeout(() => { busy = false; round++; lay(); }, 1700); }
    }, 950);
  };
  lay();
  const el = $('div', 'puzzle pipes', $('div', 'say', $('h2', '', 'The sprinkler board'), $('p', '', 'Follow each pipe down with your eyes. Open the three valves that end at a pool, and leave the others shut.'), say), board);
  (el as any).solve = (): void => { const next = ends.map((_e, i) => i).find((i) => ends[last[i]].startsWith('Pool') && !found.has(i)); if (next !== undefined) { open(next); setTimeout(() => (el as any).solve(), 1050); } };
  return el;
}

/* ---- a wheel nobody has turned in two years ---- */
/** A mark goes round the rim. Pull when it is on the rust. Three good pulls and it lets go; each one is a bit narrower. */
export function heave(title: string, text: string, left: boolean, done: (ok: boolean) => void): HTMLElement {
  const WIDE = [52, 42, 34];
  const AT = left ? [215, 70, 300] : [60, 250, 140];
  let n = 0;
  let over = false;
  let angle = 0;
  let lastT = E.app.clock.now();
  const say = $('p', 'answer', 'It does not want to.');
  const rim = $('div', 'rim');
  const key = btn('pull', () => pull(), 'Pull');
  const draw = (): void => {
    const a = ((AT[Math.min(n, 2)] - 90) * Math.PI) / 180;
    const w = (WIDE[Math.min(n, 2)] * Math.PI) / 360;
    const P = (t: number, r: number): string => `${100 + Math.cos(t) * r} ${100 + Math.sin(t) * r}`;
    rim.innerHTML = `<svg viewBox="0 0 200 200" fill="none"><g class="iron" style="transform:rotate(${(left ? -1 : 1) * n * 34}deg)"><circle cx="100" cy="100" r="62" stroke="#4b6f8f" stroke-width="15"/><circle cx="100" cy="100" r="62" stroke="#ffffff2e" stroke-width="4"/>${[0, 72, 144, 216, 288].map((q) => `<path d="M100 100L${P((q * Math.PI) / 180, 58)}" stroke="#4b6f8f" stroke-width="10"/>`).join('')}<circle cx="100" cy="100" r="15" fill="#33506a"/></g>${over ? '' : `<path d="M${P(a - w, 86)}A86 86 0 0 1 ${P(a + w, 86)}" stroke="#ffb04a" stroke-width="13"/>`}<g class="mark"><path d="M100 4L108 24L92 24Z" fill="#eaf4ff"/></g></svg>`;
  };
  const turn = (): void => {
    if (!el.isConnected && seen) return;
    seen ||= el.isConnected;
    const t = E.app.clock.now();
    const dt = Math.min(0.1, Math.max(0, t - lastT));
    lastT = t;
    if (!over) angle = (angle + (left ? -1 : 1) * dt * (150 + n * 25) + 360) % 360;
    rim.querySelector<SVGGElement>('.mark')?.style.setProperty('transform', `rotate(${angle}deg)`);
    requestAnimationFrame(turn);
  };
  let seen = false;
  const pull = (): void => {
    if (over) return;
    const off = Math.abs(((angle - AT[n] + 540) % 360) - 180);
    if (off > WIDE[n] / 2 + 4) { tick(false); say.textContent = n ? 'Your hands slip. It holds where it is.' : 'Your hands slip.'; return; }
    n++;
    E.app.snd.impact(E.app.clock.now(), 0.6);
    E.app.cam.shake(0.2);
    if (n === 3) { over = true; say.textContent = 'It lets go all at once, and then it turns like any other wheel.'; E.app.snd.ui('heal'); setTimeout(() => done(true), 1300); } else say.textContent = ['', 'It gives a little. Rust comes down like tea.', 'More. Something in it clicks.'][n];
    draw();
  };
  const el = $('div', 'puzzle heave', $('div', 'say', $('h2', '', title), $('p', '', text), say, key), rim);
  draw();
  requestAnimationFrame(turn);
  (el as any).solve = (): void => { const f = (): void => { if (over || !el.isConnected) return; angle = AT[n]; pull(); setTimeout(f, 250); }; f(); };
  return el;
}

/* ---- holding it ---- */
export interface WheelWork { round: Round; title: string; text: string; clock: [from: number, to: number]; who: [string, string, string]; /** Which wheels this phone turns. */ mine: () => boolean[]; send: (i: number, d: number) => void; tell: (p: Pools) => void }
/** Three wheels and three thermometers. Turning goes through the shared list, so both phones see every wheel move. */
export function wheels(o: WheelWork, done: (ok: boolean) => void): HTMLElement {
  const p = new Pools(o.round);
  let over = false;
  let pilot = false;
  let last = E.app.clock.now();
  const say = $('p', 'answer', '');
  const bar = $('i');
  const clock = $('b', 'clock', '');
  const cols = [0, 1, 2].map((i) => {
    const key = (d: number, t: string): HTMLButtonElement => btn('quarter', () => { if (over || !o.mine()[i]) return tick(false); o.send(i, d); }, t);
    const l = key(-1, '\u21ba');
    const r = key(1, '\u21bb');
    l.setAttribute('aria-label', `Wheel ${i + 1}, a quarter turn to the left`);
    r.setAttribute('aria-label', `Wheel ${i + 1}, a quarter turn to the right`);
    const deg = $('b', 'deg', '');
    const way = $('span', 'way', '');
    const fill = $('i');
    const pipe = $('i');
    const iron = $('div', 'iron');
    iron.innerHTML = '<svg viewBox="0 0 60 60" fill="none"><circle cx="30" cy="30" r="23" stroke="#5d86ad" stroke-width="7"/><path d="M30 30V7M30 30L51.9 22.9M30 30L43.5 48.6M30 30L16.5 48.6M30 30L8.1 22.9" stroke="#5d86ad" stroke-width="4"/><circle cx="30" cy="7" r="6" fill="#ff6a4a"/></svg>';
    return { el: $('div', 'tank', $('small', '', `${i + 1}. ${o.who[i]}`), $('div', 'read', deg, way), $('div', 'glass', fill), $('div', 'turns', l, iron, r), $('div', 'stream', pipe)), l, r, deg, way, fill, pipe, iron, a: 0 };
  });
  const draw = (): void => {
    const mine = o.mine();
    cols.forEach((c, i) => {
      const t = p.temp[i];
      const ok = t <= (o.round.ok ?? 80);
      c.deg.textContent = `${Math.round(t)}\u00b0`;
      c.way.textContent = p.rise[i] > 0.25 ? '\u25b2' : p.rise[i] < -0.25 ? '\u25bc' : '\u2013';
      c.el.classList.toggle('hot', !ok);
      c.el.classList.toggle('worst', t > 84);
      c.el.classList.toggle('theirs', !mine[i]);
      c.fill.style.width = `${Math.max(3, Math.min(100, ((t - 30) / 60) * 100))}%`;
      c.pipe.style.width = `${Math.min(100, p.flow[i] * 100)}%`;
      c.iron.style.transform = `rotate(${c.a * 90}deg)`;
    });
    const k = o.round.ok ? p.good / o.round.hold : p.t / o.round.hold;
    bar.style.width = `${Math.min(100, k * 100)}%`;
    const min = Math.floor(o.clock[0] + (o.clock[1] - o.clock[0]) * Math.min(1, k));
    clock.textContent = `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
    if (!over) say.textContent = p.temp.some((t) => t > 84) ? 'That one is close to boiling.' : o.round.ok && p.temp.some((t) => t > o.round.ok!) ? `The clock only runs while all three are at ${o.round.ok}\u00b0 or less.` : p.r.water(p.t) < 1 ? 'The water is getting less. There is not enough for all three.' : o.text;
  };
  const run = (): void => {
    if (!el.isConnected && seen) return;
    seen ||= el.isConnected;
    const t = E.app.clock.now();
    let dt = Math.min(0.25, Math.max(0, t - last)) * (pilot ? 5 : 1);
    last = t;
    if (el.isConnected && !over) {
      for (; dt > 0; dt -= 0.033) p.step(Math.min(dt, 0.033));
      if (pilot && Math.floor(p.t * 1.5) !== beat) { beat = Math.floor(p.t * 1.5); const a = advice(p); if (a) o.send(...a); }
      o.tell(p);
      if (p.state !== 'on') {
        over = true;
        const won = p.state === 'won';
        E.app.snd.ui(won ? 'heal' : 'no');
        draw();
        say.textContent = won ? 'Steady, all three.' : 'One of them touched ninety, and Raj drowns it with a fire hose. Back to where you were.';
        setTimeout(() => done(won), won ? 900 : 2200);
      }
    }
    draw();
    requestAnimationFrame(run);
  };
  let seen = false;
  let beat = -1;
  const el = $('div', 'puzzle hold', $('div', 'line1', $('h2', '', o.title), clock, $('div', 'time', bar)), say, $('div', 'tanks', ...cols.map((c) => c.el)));
  draw();
  requestAnimationFrame(run);
  (el as any).hear = (i: number, d: number): void => { if (over) return; if (p.turn(i, d)) { cols[i].a += d; E.app.snd.impact(E.app.clock.now(), 0.3); } else E.app.snd.ui('no'); };
  (el as any).solve = (): void => { pilot = true; };
  return el;
}

/* ---- nine seconds ---- */
/** Something you can put a finger on: where it is in the picture, 0 to 1, and what there is to say about it. */
export interface Mark { id: string; x: number; y: number; w: number; h: number; say: string }
export function film(title: string, text: string, frames: HTMLCanvasElement[], marks: Mark[], right: string, done: (ok: boolean) => void): HTMLElement {
  const c = document.createElement('canvas');
  c.width = frames[0]?.width ?? 480;
  c.height = frames[0]?.height ?? 270;
  const p = c.getContext('2d')!;
  const say = $('p', 'answer', 'It plays over and over.');
  const ring = $('i', 'ring');
  const box = $('div', 'film', c, ring, $('span', 'tag', 'SHARED BY A NEIGHBOR. 2:58 A.M.'));
  let over = false;
  let seen = false;
  const play = (): void => {
    if (!box.isConnected && seen) return;
    seen ||= box.isConnected;
    const f = frames[Math.floor(E.app.clock.now() * 8) % frames.length];
    if (f) p.drawImage(f, 0, 0);
    requestAnimationFrame(play);
  };
  const point = (x: number, y: number): void => {
    if (over) return;
    ring.style.left = `${x * 100}%`;
    ring.style.top = `${y * 100}%`;
    ring.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(1.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1)' }], 1100);
    const m = marks.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
    if (!m) { tick(); say.textContent = 'White tiles. Nothing wrong with the tiles.'; return; }
    say.textContent = m.say;
    if (m.id !== right) return tick();
    over = true;
    E.app.snd.ui('heal');
    setTimeout(() => done(true), 1700);
  };
  box.addEventListener('pointerdown', (e) => { const r = box.getBoundingClientRect(); point((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  requestAnimationFrame(play);
  const el = $('div', 'puzzle nine-seconds', box, $('div', 'say', $('h2', '', title), $('p', '', text), say));
  (el as any).solve = (): void => { const m = marks.find((q) => q.id === right)!; for (let i = 0; i < 25; i++) { const x = m.x + (m.w * ((i % 5) + 0.5)) / 5; const y = m.y + (m.h * (Math.floor(i / 5) + 0.5)) / 5; if (marks.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) === m) return point(x, y); } };
  (el as any).marks = marks;
  return el;
}

/* ---- paper ---- */
/** One slip at a time, and three piles. */
export interface Slip { text: string; pile: number; boat?: boolean }
export function ballots(slips: Slip[], done: (ok: boolean) => void): HTMLElement {
  let i = 0;
  let over = false;
  const count = [0, 0, 0];
  const say = $('p', 'answer', 'Pam reads it, then she hands it to you.');
  const card = $('div', 'slip');
  const NAMES = ['Yes', 'No', 'Neither'];
  const keys = NAMES.map((n, k) => btn('pile', () => put(k), $('b', '', n), $('span', '', '0')));
  const draw = (): void => {
    const s = slips[i];
    keys.forEach((k, j) => { k.querySelector('span')!.textContent = String(count[j]); });
    if (!s) { card.replaceChildren($('p', '', 'That was the last of this box.')); return; }
    const p = $('p', '', s.text);
    card.replaceChildren(p);
    if (s.boat) p.innerHTML = '<svg viewBox="0 0 120 74" fill="none" stroke="#2a3f7a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 48L104 46L90 64L28 65Z"/><path d="M58 46L60 8L92 40L60 41"/><path d="M56 14L30 41L57 42"/><path d="M4 70C14 64 20 76 30 70S48 64 58 70S76 76 86 70S104 64 116 70"/></svg>';
    card.animate([{ transform: 'translateY(-14px) rotate(2deg)', opacity: 0 }, { transform: 'rotate(-0.6deg)', opacity: 1 }], 200);
  };
  const put = (k: number): void => {
    if (over || !slips[i]) return;
    if (slips[i].pile !== k) { tick(false); say.textContent = 'Pam puts it back in your hand. "Read it again."'; return; }
    count[k]++;
    i++;
    tick();
    say.textContent = i < slips.length ? `${slips.length - i} left in this box.` : 'Pam writes it down twice, once for herself.';
    draw();
    if (i === slips.length) { over = true; E.app.snd.ui('heal'); setTimeout(() => done(true), 1500); }
  };
  draw();
  const el = $('div', 'puzzle paper', $('div', 'say', $('h2', '', 'Help her count'), $('p', '', 'Which pile does it go on?'), say, $('div', 'piles', ...keys)), card);
  (el as any).solve = (): void => { while (slips[i]) put(slips[i].pile); };
  return el;
}

/* ---- where the signal goes ---- */
/** A beam from the tower, mirrors on rooftops, and four towns it has to pass through. Tap a mirror to turn it. */
export function mirrors(seed: number, towns: string[], done: (ok: boolean) => void): HTMLElement {
  const W = 8;
  const H = 5;
  const key = (x: number, y: number): number => y * W + x;
  const rnd = dice(seed);
  /** Follows the beam: every square it crosses, in order, and where it bends. */
  const shine = (m: Map<number, number>): { path: number[]; pts: [number, number][]; bends: number } => {
    let x = -1, y = 2, dx = 1, dy = 0, bends = 0;
    const path: number[] = [];
    const pts: [number, number][] = [[-0.5, 2]];
    for (let i = 0; i < 90; i++) {
      x += dx; y += dy;
      if (x < 0 || y < 0 || x >= W || y >= H) { pts.push([x - dx * 0.5, y - dy * 0.5]); break; }
      path.push(key(x, y));
      const k = m.get(key(x, y));
      if (k === undefined) continue;
      // 0 leans like a slash, 1 like a backslash
      [dx, dy] = k ? [dy, dx] : [-dy, -dx];
      bends++;
      pts.push([x, y]);
    }
    return { path, pts, bends };
  };
  let want = new Map<number, number>();
  let at: number[] = [];
  for (let go = 0; go < 4000; go++) {
    const m = new Map<number, number>();
    while (m.size < 10) m.set(key(rnd(W), rnd(H)), rnd(2));
    const s = shine(m);
    const free = [...new Set(s.path)].filter((k) => !m.has(k));
    if (s.bends < 7 || free.length < 11 || s.path.length > 60) continue;
    want = m;
    at = [0.2, 0.45, 0.7, 0.98].map((q) => free[Math.min(free.length - 1, Math.floor(q * free.length))]);
    break;
  }
  const now = new Map([...want].map(([k, v]) => [k, rnd(3) ? 1 - v : v]));
  let over = false;
  const say = $('p', 'answer', '');
  const board = $('div', 'sky-map');
  const draw = (): void => {
    const s = shine(now);
    const lit = at.map((k) => s.path.includes(k));
    const P = (x: number, y: number): string => `${30 + x * 50} ${30 + y * 44}`;
    board.innerHTML = `<svg viewBox="0 0 410 236" fill="none">${Array.from({ length: W * H }, (_, i) => `<circle cx="${30 + (i % W) * 50}" cy="${30 + Math.floor(i / W) * 44}" r="1.6" fill="#4a5f8c"/>`).join('')}<path d="M${s.pts.map(([x, y]) => P(x, y)).join('L')}" stroke="#ff6a5a" stroke-width="9" stroke-linejoin="round" opacity=".28"/><path d="M${s.pts.map(([x, y]) => P(x, y)).join('L')}" stroke="#ffd0c8" stroke-width="2.6" stroke-linejoin="round"/>${at.map((k, i) => `<g transform="translate(${P(k % W, Math.floor(k / W))})"><rect x="-9" y="-9" width="18" height="18" rx="3" fill="${lit[i] ? '#ffc75a' : '#1a2740'}" stroke="${lit[i] ? '#fff2cc' : '#6f86b0'}" stroke-width="2"/><text y="21" text-anchor="middle" font-size="10.5" font-weight="700" fill="${lit[i] ? '#ffe2a0' : '#9fb0cc'}">${towns[i]}</text></g>`).join('')}</svg>`;
    const svg = board.firstChild as SVGElement;
    for (const [k, v] of now) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${P(k % W, Math.floor(k / W))})`);
      g.innerHTML = `<rect x="-22" y="-20" width="44" height="40" fill="transparent"/><path d="M${v ? '-12 -12L12 12' : '-12 12L12 -12'}" stroke="#0b1322" stroke-width="10" stroke-linecap="round"/><path d="M${v ? '-12 -12L12 12' : '-12 12L12 -12'}" stroke="${s.path.includes(k) ? '#dff4ff' : '#7f95bd'}" stroke-width="6" stroke-linecap="round"/>`;
      g.addEventListener('pointerdown', (e) => { e.stopPropagation(); flip(k); });
      svg.append(g);
    }
    const n = lit.filter(Boolean).length;
    say.textContent = n === 4 ? 'All four. From San Jose to Vallejo.' : n ? `${n} of 4 towns would hear you.` : 'Nobody would hear you yet.';
    if (n === 4 && !over) { over = true; E.app.snd.ui('heal'); setTimeout(() => done(true), 1400); }
  };
  const flip = (k: number): void => { if (over) return; now.set(k, 1 - now.get(k)!); tick(); draw(); };
  draw();
  const el = $('div', 'puzzle skyline', $('div', 'say', $('h2', '', 'Line up the dishes'), $('p', '', 'The signal leaves the tower on the left and bounces off every dish it meets. Tap a dish to turn it. It has to cross all four towns.'), say), board);
  (el as any).solve = (): void => { for (const [k, v] of want) now.set(k, v); draw(); };
  return el;
}

/* ---- a letter and a pencil ---- */
/** Tap a line to cross it out. `keep` are the ones he wrote himself. Done is true when only those are left. */
export function letter(lines: string[], keep: number[], done: (ok: boolean) => void): HTMLElement {
  const out = new Set<number>();
  let over = false;
  const say = $('p', 'answer', 'He holds out the pencil, and then he looks at the fence.');
  const rows = lines.map((l, i) => btn('line', () => { if (over) return; out.has(i) ? out.delete(i) : out.add(i); tick(); rows[i].classList.toggle('struck', out.has(i)); }, l));
  const give = btn('', () => {
    if (over) return;
    const left = lines.map((_l, i) => i).filter((i) => !out.has(i));
    if (!left.length) { tick(false); say.textContent = 'He turns the page over, to see if there is anything on the back.'; return; }
    const polite = left.some((i) => !keep.includes(i));
    if (!polite && left.length < keep.length) { tick(false); say.textContent = '"I did mean that one," he says, and points to a line you crossed out.'; return; }
    over = true;
    E.app.snd.ui(polite ? 'move' : 'heal');
    setTimeout(() => done(!polite), 600);
  }, 'Give it back');
  const el = $('div', 'puzzle letter', $('div', 'page', ...rows), $('div', 'say', $('h2', '', "Warren's letter"), $('p', '', 'He wrote it with help. Cross out as much as you like, or leave it.'), say, give));
  (el as any).solve = (): void => { lines.forEach((_l, i) => { if (out.has(i) === keep.includes(i)) rows[i].click(); }); give.click(); };
  return el;
}
