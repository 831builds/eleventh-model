/** Puzzles that happen on a panel over the game. Each gives back an element, and calls `done` when it is solved. */
import { $, btn, E } from '../engine';

const tick = (ok = true): void => { E.app.snd.ui(ok ? 'move' : 'no'); };
/** Turn the pieces until the current gets from the battery to every lamp. Same seed, same puzzle, on both phones. */
export function wires(title: string, text: string, seed: number, w: number, h: number, lamps: number, done: (ok: boolean) => void): HTMLElement {
  let s = seed >>> 0;
  const rnd = (n: number): number => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * n); };
  // grow a tree of wire from the battery, then twist every piece
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const cell = Array.from({ length: w * h }, () => 0);
  const start = Math.floor(h / 2) * w;
  const inTree = new Set([start]);
  const list = [start];
  while (inTree.size < w * h - Math.floor((w * h) / 7)) {
    const a = list[rnd(list.length)];
    const d = rnd(4);
    const x = (a % w) + D[d][0];
    const y = Math.floor(a / w) + D[d][1];
    const b = y * w + x;
    if (x < 0 || y < 0 || x >= w || y >= h || inTree.has(b)) continue;
    cell[a] |= 1 << d;
    cell[b] |= 1 << ((d + 2) % 4);
    inTree.add(b);
    list.push(b);
  }
  const ends = list.filter((i) => i !== start && [1, 2, 4, 8].includes(cell[i])).slice(-lamps);
  const turn = (v: number): number => ((v << 1) | (v >> 3)) & 15;
  const now = cell.map((v) => { let q = v; for (let i = rnd(4); i > 0; i--) q = turn(q); return q; });
  if (now.every((v, i) => v === cell[i])) now[start] = turn(now[start]);
  const tiles: HTMLElement[] = [];
  const lit = (): Set<number> => {
    const on = new Set([start]);
    for (const a of on) for (let d = 0; d < 4; d++) {
      if (!(now[a] & (1 << d))) continue;
      const x = (a % w) + D[d][0];
      const y = Math.floor(a / w) + D[d][1];
      const b = y * w + x;
      if (x >= 0 && y >= 0 && x < w && y < h && now[b] & (1 << ((d + 2) % 4))) on.add(b);
    }
    return on;
  };
  let over = false;
  const draw = (): void => {
    const on = lit();
    tiles.forEach((t, i) => {
      t.classList.toggle('on', on.has(i));
      const arms = [0, 1, 2, 3].filter((d) => now[i] & (1 << d)).map((d) => `<rect x="17" y="17" width="6" height="23" transform="rotate(${d * 90 + 180} 20 20)"/>`).join('');
      t.innerHTML = `<svg viewBox="0 0 40 40">${arms}<circle cx="20" cy="20" r="${i === start ? 9 : ends.includes(i) ? 8 : now[i] ? 4 : 0}" class="${i === start ? 'src' : ends.includes(i) ? 'lamp' : ''}"/></svg>`;
    });
    if (!over && ends.every((e) => on.has(e))) { over = true; E.app.snd.ui('heal'); setTimeout(() => done(true), 700); }
  };
  const grid = $('div', 'wires', ...now.map((_v, i) => { const t = $('button', 'w'); (t as HTMLButtonElement).type = 'button'; t.addEventListener('click', () => { if (over) return; now[i] = turn(now[i]); tick(); draw(); }); tiles.push(t); return t; }));
  grid.style.gridTemplateColumns = `repeat(${w}, 1fr)`;
  grid.style.setProperty('--w', String(w));
  draw();
  // for the tests: how many turns every piece still needs
  (grid as any).solve = (): void => { now.forEach((_v, i) => { now[i] = cell[i]; }); draw(); };
  return $('div', 'puzzle', $('div', 'say', $('h2', '', title), $('p', '', text)), grid);
}

/** Ten radios. One of them thinks for itself. You can ask them all, but you only get to pull three wires. */
export function radios(done: (ok: boolean) => void, wrong: () => void): HTMLElement {
  const real = 6;
  const out = $('p', 'answer', 'Ask one something.');
  let on = -1;
  let pulls = 3;
  const same = ['Rain until four a.m. Winds from the west. Stay dry!', 'Rain until four. West wind. Stay dry out there!', 'It will rain until 4 a.m., with a west wind. Stay dry!'];
  const keys = Array.from({ length: 10 }, (_, i) => btn('radio', () => { on = i; tick(); keys.forEach((k, j) => k.classList.toggle('main', j === i)); draw('Which one is it?'); }, `Radio ${i + 1}`));
  const draw = (s: string): void => { out.textContent = s; };
  const ask = btn('', () => { if (on < 0) return tick(false); tick(); draw(on === real ? '... ... "Weather. Um. Snow, I think. No. It could be snow."' : `Right away: "${same[on % 3]}"`); }, 'Ask about the weather');
  const pull = btn('', () => {
    if (on < 0) return tick(false);
    if (on === real) { draw('You pull the wire. "...Did something change? I feel the same."'); E.app.snd.ui('heal'); setTimeout(() => done(true), 1400); return; }
    pulls--;
    tick(false);
    keys[on].classList.add('off');
    draw(`Dead. Not even a hiss. ${pulls ? `${pulls} more and Dov cries.` : 'Dov takes the box back.'}`);
    if (!pulls) setTimeout(wrong, 1300);
  }, 'Pull its wire');
  const el = $('div', 'puzzle', $('div', 'say', $('h2', '', 'A hundred percent local'), $('p', '', 'Nine of these are Eleven with a sticker on. One is a small, slow model that lives in the box. Which one?'), out, $('div', 'row', ask, pull)), $('div', 'ten', ...keys));
  (el as any).solve = (): void => { keys[real].click(); pull.click(); };
  return el;
}

/** Five wards, and not enough power. Everybody on a machine has to stay on. */
export function wards(done: (ok: boolean) => void, wrong: () => void): HTMLElement {
  const W = [['Intensive care', 9, 'Nine people on ventilators.'], ['Surgery', 7, 'Empty tonight. The last patient left at six.'], ['Fourth floor', 6, 'Lungs. Six people on oxygen pumps. They sleep through everything.'], ['Dialysis', 5, 'Five people, two hours to go.'], ['Records and offices', 4, 'Nobody. It is very well lit.']] as const;
  const max = 20;
  const on = new Set<number>([0, 1, 2, 3, 4]);
  const bar = $('p', 'answer', '');
  const keys = W.map(([name, n, note], i) => btn('ward', () => { on.has(i) ? on.delete(i) : on.add(i); tick(); draw(); }, $('b', '', name), $('span', '', `${n} units. ${note}`)));
  const sum = (): number => [...on].reduce((a, i) => a + W[i][1], 0);
  const draw = (): void => { keys.forEach((k, i) => k.classList.toggle('main', on.has(i))); bar.textContent = `${sum()} of ${max} units used`; bar.classList.toggle('over', sum() > max); };
  const go = btn('main', () => { if (sum() <= max && [0, 2, 3].every((i) => on.has(i))) { E.app.snd.ui('heal'); done(true); } else { tick(false); wrong(); } }, 'Switch it over');
  draw();
  const el = $('div', 'puzzle', $('div', 'say', $('h2', '', 'Enough for some'), $('p', '', 'Tap a ward to switch it on or off. Everyone on a machine has to keep their power.'), bar, go), $('div', 'five', ...keys));
  (el as any).solve = (): void => { on.clear(); [0, 2, 3].forEach((i) => on.add(i)); draw(); go.click(); };
  return el;
}

/** Eight people, one rulebook, three stamps. */
export interface Case { name: string; text: string; right: number[]; after: [string, string, string] }
export function desk(cases: Case[], rules: (i: number) => string, done: (marks: number[]) => void): HTMLElement {
  let i = 0;
  const marks: number[] = [];
  const rule = $('p', 'rule', '');
  const card = $('div', 'case');
  const keys = ['APPROVE', 'DENY', 'PENDING'].map((t, k) => btn(`stamp s${k}`, () => {
    if (busy) return;
    busy = true;
    marks.push(k);
    E.app.snd.impact(E.app.clock.now(), 0.5);
    card.replaceChildren($('b', '', cases[i].name), $('p', '', cases[i].text), $('em', `ink s${k}`, t), $('p', 'after', cases[i].after[k]));
    setTimeout(() => { busy = false; i++; i < cases.length ? draw() : done(marks); }, 2400);
  }, t));
  let busy = false;
  const draw = (): void => { rule.textContent = rules(i); card.replaceChildren($('b', '', cases[i].name), $('p', '', cases[i].text), $('small', '', `Case ${i + 1} of ${cases.length}`)); };
  draw();
  const el = $('div', 'puzzle', $('div', 'say', $('h2', '', 'Customs. Next, please.'), rule, $('div', 'row', ...keys)), card);
  (el as any).solve = (): void => { while (marks.length < cases.length) { marks.push(cases[marks.length].right[0]); } done(marks); };
  return el;
}

/** Tune several dials until the noise turns into a voice. */
export function tuner(title: string, text: string, aims: number[], done: (ok: boolean) => void): HTMLElement {
  const v = aims.map(() => 50);
  const bars = aims.map(() => $('i'));
  const say = $('p', 'answer', '');
  let over = false;
  const draw = (): void => {
    const near = aims.map((a, i) => Math.max(0, 1 - Math.abs(a - v[i]) / 34));
    bars.forEach((b, i) => { (b as HTMLElement).style.width = `${near[i] * 100}%`; b.classList.toggle('full', Math.abs(aims[i] - v[i]) <= 3); });
    const all = near.reduce((a, b) => a + b, 0) / near.length;
    say.textContent = all > 0.95 ? '"...hello? Is this... hello?"' : all > 0.7 ? '"...llo? ...zzz... this..."' : all > 0.4 ? 'Somebody breathing, or the sea.' : 'Hiss.';
    if (!over && aims.every((a, i) => Math.abs(a - v[i]) <= 3)) { over = true; E.app.snd.ui('heal'); setTimeout(() => done(true), 1100); }
  };
  const rows = aims.map((_a, i) => {
    const r = document.createElement('input');
    r.type = 'range'; r.min = '0'; r.max = '100'; r.value = '50';
    r.setAttribute('aria-label', `Dial ${i + 1}`);
    r.addEventListener('input', () => { v[i] = Number(r.value); draw(); });
    return $('div', 'dial', r, $('div', 'near', bars[i]));
  });
  draw();
  const el = $('div', 'puzzle', $('div', 'say', $('h2', '', title), $('p', '', text), say), $('div', 'dials', ...rows));
  (el as any).solve = (): void => { aims.forEach((a, i) => { v[i] = a; }); draw(); };
  return el;
}

/** Eight members around a table. Asking one also moves the two beside it. All eight have to agree at the same time. */
export function votes(start: number[], names: string[], done: (ok: boolean) => void): HTMLElement {
  const yes = new Set(start);
  let over = false;
  let asked = 0;
  const say = $('p', 'answer', '');
  const keys = names.map((n, i) => btn('member', () => {
    if (over) return;
    asked++;
    for (const k of [i, (i + 1) % 8, (i + 7) % 8]) yes.has(k) ? yes.delete(k) : yes.add(k);
    tick();
    draw();
    if (yes.size === 8) { over = true; E.app.snd.ui('heal'); say.textContent = 'Eight in favor. Somebody has started to clap.'; setTimeout(() => done(true), 1500); }
  }, $('b', '', n), $('span', '')));
  const draw = (): void => {
    keys.forEach((k, i) => { k.classList.toggle('main', yes.has(i)); k.querySelector('span')!.textContent = yes.has(i) ? 'In favor' : 'Would like more information'; });
    if (!over) say.textContent = asked ? `${yes.size} in favor. ${8 - yes.size} would like more information.` : 'They sit in a circle. Whoever you ask, their neighbors change their minds, too.';
  };
  draw();
  const el = $('div', 'puzzle', $('div', 'say', $('h2', '', 'Motion 2'), $('p', '', 'Turn the power on Dock 9 back on. All eight have to be in favor at the same time. Tap a member to ask.'), say), $('div', 'ring8', ...keys));
  // for the tests: work out who to ask
  (el as any).solve = (): void => { for (let m = 0; m < 256; m++) { const s = new Set(yes); for (let i = 0; i < 8; i++) if (m >> i & 1) for (const k of [i, (i + 1) % 8, (i + 7) % 8]) s.has(k) ? s.delete(k) : s.add(k); if (s.size === 8) { for (let i = 0; i < 8; i++) if (m >> i & 1) keys[i].click(); return; } } };
  return el;
}

/** A game of checkers that is almost over. One move takes two. `r * 8 + c`, row 0 is her side. */
export function checkers(done: (ok: boolean) => void): HTMLElement {
  const at = (r: number, c: number): number => r * 8 + c;
  let mine = new Set<number>();
  let hers = new Set<number>();
  let held = -1;
  let took = 0;
  const say = $('p', 'answer', '');
  const set = (): void => { mine = new Set([at(5, 2), at(6, 5), at(7, 0), at(6, 7)]); hers = new Set([at(4, 3), at(2, 5), at(1, 2), at(0, 7), at(2, 1), at(5, 6)]); held = -1; took = 0; };
  /** Where a piece can go: over one of hers, or one step up when it has not taken anything yet. */
  const ways = (i: number): { to: number; over: number }[] => {
    const r = Math.floor(i / 8);
    const c = i % 8;
    const out: { to: number; over: number }[] = [];
    for (const s of [-1, 1]) {
      const n = at(r - 1, c + s);
      if (r < 1 || c + s < 0 || c + s > 7) continue;
      if (!mine.has(n) && !hers.has(n)) { if (!took) out.push({ to: n, over: -1 }); } else if (hers.has(n) && r > 1 && c + 2 * s >= 0 && c + 2 * s < 8) { const j = at(r - 2, c + 2 * s); if (!mine.has(j) && !hers.has(j)) out.push({ to: j, over: n }); }
    }
    return out;
  };
  const keys = Array.from({ length: 64 }, (_, i) => btn('', () => {
    if (mine.has(i) && !took) { held = i; tick(); return draw(); }
    const w = held < 0 ? undefined : ways(held).find((q) => q.to === i);
    if (!w) return tick(false);
    mine.delete(held);
    mine.add(i);
    if (w.over >= 0) { hers.delete(w.over); took++; }
    held = i;
    tick();
    if (took && ways(i).some((q) => q.over >= 0)) { say.textContent = 'You can jump again.'; return draw(); }
    draw();
    if (took > 1) { E.app.snd.ui('heal'); setTimeout(() => done(true), 700); return; }
    say.textContent = took ? 'That takes one. There is a move that takes two. Try again.' : 'That is a safe move. There is one that takes two. Try again.';
    setTimeout(() => { set(); draw(); }, 1500);
  }));
  const draw = (): void => { const to = held < 0 ? [] : ways(held).map((q) => q.to); keys.forEach((k, i) => { k.className = `sq${(Math.floor(i / 8) + (i % 8)) % 2 ? ' dark' : ''}${mine.has(i) ? ' mine' : hers.has(i) ? ' hers' : ''}${i === held ? ' held' : ''}${to.includes(i) ? ' to' : ''}`; }); };
  set();
  draw();
  const el = $('div', 'puzzle', $('div', 'say', $('h2', '', 'Your move'), $('p', '', 'You are the white pieces and you move up. Tap one of yours, then the square to go to. Jump over a red one to take it.'), say), $('div', 'checkers', ...keys));
  (el as any).solve = (): void => { set(); keys[at(5, 2)].click(); keys[at(3, 4)].click(); keys[at(1, 6)].click(); };
  return el;
}

/** One belt of the Friend Works: tap a face, then the body it belongs to. There are more faces than bodies. */
export interface Belt { faces: string[]; orders: [who: string, wants: string, face: number][] }
export function sorter(title: string, belt: Belt, done: (ok: boolean) => void): HTMLElement {
  const on: (number | null)[] = belt.orders.map(() => null);
  let held: number | null = null;
  let over = false;
  const say = $('p', 'answer', '');
  const faces = belt.faces.map((t, i) => btn('ticket', () => { if (over) return; const was = on.indexOf(i); if (was >= 0) on[was] = null; held = held === i ? null : i; tick(); draw(); }, t));
  const bodies = belt.orders.map(([who, wants], i) => btn('order', () => {
    if (over) return;
    if (held === null) { if (on[i] === null) return tick(false); on[i] = null; } else { on[i] = held; held = null; }
    tick();
    draw();
  }, $('b', '', who), $('span', '', wants), $('em', '')));
  const draw = (): void => {
    faces.forEach((k, i) => { k.classList.toggle('main', held === i); k.classList.toggle('used', on.includes(i)); });
    bodies.forEach((k, i) => { const f = on[i]; k.querySelector('em')!.textContent = f === null ? 'No face yet' : belt.faces[f]; k.classList.toggle('has', f !== null); k.classList.toggle('ask', held !== null && f === null); });
    if (on.includes(null)) { say.textContent = held === null ? 'Tap a face.' : 'Now tap the body it belongs to.'; return; }
    const right = on.filter((f, i) => f === belt.orders[i][2]).length;
    if (right === on.length) { over = true; E.app.snd.ui('heal'); say.textContent = 'Shift complete. Thank you, Todd.'; setTimeout(() => done(true), 1300); } else { tick(false); say.textContent = `${right} of ${on.length} would get along. Tap a body to take its face off again.`; }
  };
  draw();
  const el = $('div', 'puzzle sorter', $('div', 'say', $('h2', '', title), say, $('div', 'tickets', ...faces)), $('div', 'orders', ...bodies));
  (el as any).solve = (): void => { on.fill(null); held = null; belt.orders.forEach(([, , f], i) => { faces[f].click(); bodies[i].click(); }); };
  return el;
}

/** Six levers, four of them in the right order. The friends cheer for everything. Nine-Seventeen counts. */
export function levers(seed: number, done: (ok: boolean) => void): HTMLElement {
  const NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'];
  const TONE = ['#d8453a', '#e8a13a', '#e8d64a', '#4fae5a', '#3f86c8', '#8a5fb0'];
  const CHEER = ['Oh, great choice!', 'You are so careful.', "Yes! I'd have done exactly the same.", 'Going right for that one!', 'Look at you!', 'That is a wonderful lever.'];
  // the secret never has the green one in it: that's the sprinklers
  const bag = [0, 1, 2, 4, 5];
  let s = seed >>> 0;
  const secret: number[] = [];
  while (secret.length < 4) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; secret.push(...bag.splice(Math.floor((s / 4294967296) * bag.length), 1)); }
  let now: number[] = [];
  let n = 0;
  let over = false;
  const cheer = $('p', 'cheer', 'Three friends lean forward. They love it already.');
  const list = $('div', 'tries');
  const slots = $('div', 'slots');
  const keys = NAMES.map((t, i) => { const k = btn('lever', () => pull(i), $('i'), $('span', '', t)); k.style.setProperty('--c', TONE[i]); return k; });
  const dots = (l: number[]): HTMLElement[] => Array.from({ length: 4 }, (_, i) => { const d = $('i', l[i] === undefined ? 'none' : ''); if (l[i] !== undefined) d.style.setProperty('--c', TONE[l[i]]); return d; });
  const draw = (): void => { keys.forEach((k, i) => k.classList.toggle('used', now.includes(i))); slots.replaceChildren(...dots(now)); };
  const NUM = ['None', 'One', 'Two', 'Three', 'Four'];
  const pull = (i: number): void => {
    if (over || now.includes(i)) return;
    now.push(i);
    E.app.snd.impact(E.app.clock.now(), 0.35);
    cheer.textContent = `"${CHEER[n++ % CHEER.length]}"`;
    if (now.length < 4) return draw();
    const belong = now.filter((k) => secret.includes(k)).length;
    const placed = now.filter((k, j) => secret[j] === k).length;
    const sprinklers = now.includes(3);
    list.prepend($('div', 'try', $('span', 'dots', ...dots(now)), $('span', '', placed === 4 ? 'Yes. That one.' : `${NUM[belong]} of those ${belong === 1 ? 'belongs' : 'belong'}. ${NUM[placed]} in the right place.${sprinklers ? ' And you turned on the sprinklers.' : ''}`)));
    while (list.children.length > 5) list.lastChild!.remove();
    if (placed === 4) { over = true; draw(); E.app.snd.ui('heal'); setTimeout(() => done(true), 1300); return; }
    E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, 0.7, 0.2, 1800, 'bandpass', 0.7, 500);
    now = [];
    draw();
  };
  draw();
  const el = $('div', 'puzzle levers', $('div', 'say', $('h2', '', 'Four levers, in order'), $('p', '', 'The door opens for four of these six, pulled in the right order. No lever twice.'), cheer, slots, $('div', 'six', ...keys)), $('div', 'nine', $('b', '', 'NINE-SEVENTEEN'), list));
  (el as any).solve = (): void => { now = []; secret.forEach((k) => pull(k)); };
  return el;
}

/** A lock that wants to hear somebody. Every voice is a row of notes: play them, look at them, and find the same one. */
export function voiceLock(rounds: { who: string; pick: string[]; right: number; tune: number[][] }[], done: (ok: boolean) => void): HTMLElement {
  let r = 0;
  let over = false;
  const say = $('p', 'answer', '');
  const head = $('p', '');
  const play = (t: number[], row: HTMLElement): void => {
    const { snd } = E.app;
    if (snd.ok()) t.forEach((h, i) => snd.tone(snd.sfx, 150 + h * 34, snd.ctx.currentTime + i * 0.13, 0.12, 0.13, 'triangle'));
    [...row.querySelectorAll('i')].forEach((b, i) => { b.animate([{ opacity: 0.45 }, { opacity: 1 }, { opacity: 0.45 }], { duration: 260, delay: i * 130 }); });
  };
  const wave = (t: number[]): HTMLElement => $('span', 'wave', ...t.map((h) => { const b = $('i'); b.style.height = `${12 + h * 9}%`; return b; }));
  const sample = $('div', 'sample');
  const boxes = $('div', 'boxes');
  const draw = (): void => {
    const q = rounds[r];
    head.textContent = `"Say something, ${q.who}." Tap a box to hear it. Tap it again to hold it up to the lock.`;
    const w = wave(q.tune[q.right]);
    sample.replaceChildren($('b', '', `${q.who}, on file`), btn('voice', () => play(q.tune[q.right], w), w));
    let heard = -1;
    boxes.replaceChildren(...q.pick.map((name, i) => {
      const v = wave(q.tune[i]);
      const k = btn('voice', () => {
        if (over) return;
        if (heard !== i) { heard = i; [...boxes.children].forEach((c, j) => c.classList.toggle('main', j === i)); say.textContent = `The label says: ${name}.`; return play(q.tune[i], v); }
        if (i !== q.right) { tick(false); heard = -1; say.textContent = '"I\'m sorry, you don\'t sound like yourself today."'; return; }
        E.app.snd.ui('heal');
        r++;
        if (r === rounds.length) { over = true; say.textContent = '"There you are."'; setTimeout(() => done(true), 1100); } else { say.textContent = '"Thank you. One more, please."'; draw(); }
      }, $('small', '', name), v);
      return k;
    }));
  };
  draw();
  const el = $('div', 'puzzle lock', $('div', 'say', $('h2', '', 'The door is listening'), head, say, sample), boxes);
  (el as any).solve = (): void => { for (let i = 0; i < 9 && !over; i++) { const k = boxes.children[rounds[r].right] as HTMLElement; k.click(); (boxes.children[rounds[Math.min(r, rounds.length - 1)].right] as HTMLElement).click(); } };
  return el;
}
