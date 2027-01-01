/** Chapter 3, second half: a night in the pump hall, and a vote. */
import { ball, E, glow, halo, PAINT, PropBuilder, rbox, STEEL, type Rig } from '../engine';
import { PointLight } from 'three';
import { TILE, type More } from '../Grid';
import { L3 as L } from './ch3.lines';
import { blanket, dimmer, HOME, morningMore, onThePhone, townMap, townProps, WINDOWS } from './ch3';
import { ballots, film as filmPanel, heave, pipes, wheels, type Slip } from './panels3';
import { ROUNDS, type Pools } from './pools';
import { settled } from './sides3';
import { film, grip, hall, screen, type Hall } from '../pumphall';
import type { Line } from '../lines';
import type { Walker } from '../Walker';
import type { PartDef, Tale } from './tale';

/** Three wheels, in metres. The same places as in pumphall.ts. */
const WX = [23.2, 26, 28.8];
const WZ = 16;

/* ------------------------------------------------------------------ 7a: ten past three ---- */
const KNOCK: PartDef = {
  id: 'c3knock', end: 'X', chapter: 3, where: 'Number 43, ten past three', theme: 'market', music: 'hush',
  map: { rows: HOME, solid: 'kzRTBbop', marks: { S: [10, 4], mat: [4, 7] } },
  props: { k: ['kitchen', { shelf: true }], z: ['kitchen', { sink: true }], R: 'stove', p: 'wallphone', T: 'fortwo', B: 'vise', b: 'goodbed', o: 'boots', X: ['exit', { text: 'PORCH' }] },
  try: { lvl: 19, xp: 90, kits: 3, text: 'Somebody is knocking with both hands' },
  help: () => 'Somebody is at the front door. It is past the kitchen table, by the boots.',
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI);
    const { group } = s.area!;
    for (const [, c, color] of WINDOWS) group.add(blanket(c, color));
    // the door is open a hand's width once he is in, and the evening comes in with him
    const door = new PointLight('#ffa04a', 0, 12, 1.5);
    door.position.set(4 * TILE, 1.7, 8.6 * TILE);
    group.add(door);
    let open = 0;
    let want = 0;
    const light = dimmer(t);
    t.every((_q, dt) => { open += (want - open) * Math.min(1, dt * 3); light(0.03 + open * 0.13, 0.5); door.intensity = 2 + open * 26; });
    let knocking = true;
    let last = 0;
    const { snd } = E.app;
    t.every((q) => { if (!knocking || s.busy || q - last < 1.9 || !snd.ok()) return; last = q; for (const [i, k] of [0, 0.13, 0.26, 0.39, 0.52].entries()) snd.noise(snd.sfx, snd.ctx.currentTime + k, 0.07, i % 2 ? 0.3 : 0.4, 240, 'lowpass', 1, 90); });
    t.goal('Somebody is at the door', 'X');
    t.spot('X', 'Open it', async () => {
      knocking = false;
      s.dark.classList.add('on');
      await s.wait(0.3);
      want = 1;
      t.person('mat', 'RAJ', { face: 0 });
      s.dark.classList.remove('on');
      await t.say(L['a-noise-he-does-like'], { at: 'mat' });
      t.set('knocked');
    }, { reach: 3.2 });
    await t.until(() => t.has('knocked'));
  },
};

/* ------------------------------------------------------------------ 7b: the pump hall ---- */
/* ~ the pools. Everything else has a name: the wheels stand between tiles, so they are marks and not letters. */
const HALL = [
  '###########################',
  '#.........................#',
  '#.........................#',
  '#....~~~....~~~....~~~....#',
  '#....~~~....~~~....~~~....#',
  '#....~~~....~~~....~~~....#',
  '#.........................#',
  '#.........................#',
  '#.........................#',
  '#.........................#',
  '#.........................#',
  '#.........................#',
  '#............S............#',
  '#############X#############',
];
const HALL_MARKS: Record<string, [number, number]> = { raj: [7, 8], board: [9, 1], w1: [12, 8], w2: [13, 8], w3: [14, 8], pM: [12, 7], pJ: [13, 7], pT: [14, 7], raj2: [15, 9], pam: [11, 9], rail: [16, 7], eM: [1, 5], eT: [1, 6], eR: [2, 7], out1: [23, 9], out2: [24, 9], out3: [25, 9], west: [0, 6] };
/** The hall, with everything that moves in it. */
function pumpHall(t: Tale): { h: Hall; jack: (on: boolean) => void; work: { k: number } } {
  const { s } = t;
  const h = hall();
  const a = s.area!;
  a.group.add(h.group);
  if (a.water) a.water.visible = false;
  // less light from everywhere, so the light from the one window throws real shadows
  const air = E.app.stage.scene as unknown as { environmentIntensity: number };
  const usual = air.environmentIntensity;
  air.environmentIntensity = usual * 0.5;
  t.leaving.push(() => { air.environmentIntensity = usual; });
  let rig: Rig | null = null;
  const work = { k: 0 };
  let now = 0;
  t.every((q, dt) => { h.tick(q, dt); now += (work.k - now) * Math.min(1, dt * 3); if (rig) grip(rig, q, 0.55 + now * 0.45); });
  return { h, work, jack: (on) => { if (on && !rig) rig = t.robot('jack', WX[1], WZ - 1.25, 0); if (rig) rig.root.visible = on; } };
}
/** Puts the two of them behind their wheels, hands on the iron. */
function atWheels(t: Tale, on = true): void {
  const { s } = t;
  for (const [who, i] of [['MAGS', 0], ['TEO', 2]] as const) { const w = s.whose(who)!; w.place(WX[i], 0, WZ - 1.02, 0); w.push = on ? 0.62 : 0; }
  s.trail = [];
}
const REACTOR: PartDef = {
  id: 'c3pumps', end: 'X', chapter: 3, where: 'The pump hall', theme: 'hall', music: 'pumps',
  map: { rows: HALL, solid: '', marks: HALL_MARKS },
  props: { X: ['exit', { text: 'PARK' }] },
  people: { raj: ['RAJ', { face: 0.5 }] },
  try: { lvl: 19, xp: 90, kits: 3, text: 'Three pools, three wheels, and an hour to get through by hand' },
  help: (t) => (t.has('under1') ? 'The way out is the stairs on the south side.' : !t.has('degree') ? 'Raj is by the first pool.' : !t.has('lines') ? 'The sprinkler board is on the north wall, between the first two pools.' : !t.has('two') ? 'The three iron wheels are in front of the middle pool.' : 'Wheel one and wheel three are still stuck. Walk up to one and pull when the mark is on the orange part.'),
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI);
    const { h, jack, work } = pumpHall(t);
    const { snd } = E.app;
    const w = (n: string): Walker => s.whose(n)!;
    const blink = async (f: () => void): Promise<void> => { s.dark.classList.add('on'); await s.wait(0.35); f(); s.dark.classList.remove('on'); await s.wait(0.3); };
    const rush = (sec: number, v: number, f = 700): void => { if (snd.ok()) snd.noise(snd.sfx, snd.ctx.currentTime, sec, v, f, 'bandpass', 0.6, f * 1.6); };
    if (!t.has('degree')) {
      t.goal('Talk to Raj, at the first pool', 'raj');
      const ask = async (): Promise<void> => { if (t.has('degree')) return; await t.say(L['a-degree-a-minute'], { at: 'raj' }); t.set('degree'); };
      t.zone('rajzone', (c) => c.r <= 10 && c.c <= 11, ask);
      t.spot('raj', 'Talk', ask, { when: () => !t.has('degree') });
      await t.until(() => t.has('degree'));
    }
    if (!t.has('lines')) {
      t.goal('Open the line from the pond: the board on the north wall', 'board');
      t.spot('board', 'Open valves', async () => {
        if (!(await t.panel('pipes', (done) => pipes(4317, done)))) return;
        rush(2.4, 0.25, 420);
        t.set('lines');
      }, { when: () => !t.has('lines'), top: 3, reach: 3, x: 1 });
      await t.until(() => t.has('lines'));
    }
    h.flow.fill(0.1);
    if (!t.has('two')) {
      t.goal('Go to the three wheels', 'w2');
      const two = async (): Promise<void> => {
        if (t.has('two')) return;
        await t.finish();
        const l = L['number-two'];
        t.move('RAJ', 'raj2', -2.2);
        await t.apart('pM', 'pT', 'w2');
        atWheels(t, false);
        const view = { yaw: 0.28, tilt: 0.32, far: 7.6 };
        await t.shot(l.slice(0, 4), [w('MAGS'), w('TEO'), w('RAJ')], view);
        await blink(() => jack(true));
        await t.shot(l.slice(4), [w('MAGS'), w('TEO'), w('RAJ')], view);
        // he turns it the wrong way, which is the right way
        work.k = 1;
        h.spin[1] += 2;
        snd.impact(s.now, 0.9, 'jack');
        E.app.cam.shake(0.3);
        await s.wait(1.1);
        work.k = 0;
        s.put(s.duo()[0], 13, 9, Math.PI);
        s.put(s.duo()[1], 12, 9, Math.PI);
        s.trail = [];
        t.set('two');
      };
      t.zone('twozone', (c) => c.r >= 7 && c.r <= 10 && c.c >= 11 && c.c <= 16, two);
      t.spot('w2', 'Look', two, { when: () => !t.has('two'), top: 2 });
      await t.until(() => t.has('two'));
    }
    jack(true);
    if (t.people.get('RAJ')) t.move('RAJ', 'raj2', -2.2);
    if (!t.has('held')) {
      const loose = (): string => (!t.has('loose1') ? 'w1' : !t.has('loose3') ? 'w3' : '');
      const aim = (): void => { if (loose()) t.goal('Get wheels one and three loose', loose()); };
      aim();
      for (const [at, i, n] of [['w1', 0, 1], ['w3', 2, 3]] as const) t.spot(at, 'Pull', async () => {
        s.whose('MAGS')!.push = 0;
        if (!(await t.panel(`loose${n}`, (done) => heave(`Number ${n === 1 ? 'one' : 'three'}`, 'Nobody has turned it in two years. Pull when the mark is on the orange part.', n === 3, done)))) return;
        t.set(`loose${n}`);
        h.spin[i] -= 1;
        aim();
      }, { when: () => !t.has(`loose${n}`), x: WX[i] - t.grid.at(at).x, top: 2, reach: 2.9 });
      await t.until(() => !loose());
      await t.finish();
      await holding();
    }
    // the hour is over. What is left is the walk back
    await blink(() => { for (const q of [s.me, s.pal]) q.push = 0; s.put(s.duo()[0], 12, 10, Math.PI); s.put(s.duo()[1], 13, 10, Math.PI); h.heat.fill(50); h.flow.fill(0.35); h.park(true); s.follow(true); });
    t.goal('Go back up', 'X');
    t.spot('X', 'Go up', async () => { t.set('night1'); }, { reach: 3 });
    await t.until(() => t.has('night1'));

    /** Three times at the wheels, with a talk in between, a mayor in rubber boots, and two hundred people on a hill. */
    async function holding(): Promise<void> {
      const mags = w('MAGS');
      const teo = w('TEO');
      const talk = (l: readonly Line[], yaw = 0.12, who: Walker[] = [mags, teo]): Promise<void> => t.shot(l, who, { yaw, tilt: 0.3, far: 7.4, high: 0.95 });
      const l = L['holding-it'];
      const find = (from: readonly Line[], start: string): number => from.findIndex(([, q]) => q.startsWith(start));
      const post = (): void => { atWheels(t); work.k = 0.4; };
      await blink(post);
      const round = async (n: number, title: string, text: string, clock: [number, number]): Promise<void> => {
        if (t.has(`held:${n}`)) return;
        // high enough to see all three pools, and the two of them in the top half of the picture
        const look = (snap = false): void => { s.look([26.4, 7.4, 25.6], [26, -2.2, 13.2], 38, 3, snap); };
        for (let go = 0; ; go++) {
          look();
          h.spin.fill(0);
          const id = `hold${n}x${go}`;
          const base = ROUNDS[n];
          // every time it goes wrong there is a little more water
          const plan = { ...base, water: (q: number) => base.water(q) * (1 + Math.min(go, 4) * 0.07) };
          const was = [...plan.open];
          const tell = (p: Pools): void => { for (let i = 0; i < 3; i++) { h.heat[i] = p.temp[i]; h.flow[i] = p.flow[i]; h.spin[i] = (p.open[i] - was[i]) * (i === 1 ? 1 : -1); } const busy = Math.max(...p.flow); work.k = 0.3 + busy * 0.5; };
          const mine = (): boolean[] => (s.human ? [s.save.who === 'mags', true, s.save.who === 'teo'] : [true, true, true]);
          if (await t.panel(id, (done) => wheels({ round: plan, title, text, clock, who: ['Mags', 'JACK', 'Teo'], mine, send: (i, d) => s.log.send({ k: 'turn', id, i, d }), tell }, done), { quit: false, look: 'low' })) break;
        }
        s.watch = null;
        t.set(`held:${n}`);
      };
      await round(0, 'Holding it', 'Left opens one and three. Number two is backwards. Hottest pool first.', [3 * 60 + 18, 3 * 60 + 31]);
      const calls = find(l, "One's at");
      const queue = find(l, 'Who turned');
      if (!t.has('chess')) { await talk(l.slice(0, calls), 0.3, [mags, teo, w('RAJ')]); t.set('chess'); }
      if (!t.has('held:1')) { h.heat.splice(0, 3, 68, 71, 60); await talk(l.slice(calls, queue), -0.15); }
      await round(1, 'One and two are climbing', 'The heat moves around. Watch the arrows, not only the numbers.', [3 * 60 + 31, 3 * 60 + 46]);
      if (!t.has('queue')) { await talk(l.slice(queue), 0.3, [mags, teo, w('RAJ')]); t.set('queue'); }
      if (!t.has('pamcame')) {
        const p = L['pam-comes'];
        const strap = find(p, 'She undoes');
        snd.impact(s.now, 1);
        await blink(() => { t.person('pam', 'PAM', { as: 'PAMROBE', face: -0.5 }); w('PAM').face(WX[1], WZ - 1); });
        await t.shot(p.slice(0, strap), [mags, teo, w('PAM')], { yaw: 0.16, tilt: 0.36, far: 7.8 });
        // the strap comes off. The phone goes on the rail, face down
        await blink(() => {
          t.gone('PAM');
          t.person('pam', 'PAM', { as: 'PAMBARE', face: -0.5 });
          w('PAM').face(WX[1], WZ - 1);
          const phone = new PropBuilder().add(rbox(0.17, 0.035, 0.1, 0.012), '#20262b', PAINT, { y: 0.97 }).add(rbox(0.5, 0.01, 0.045, 0.004), '#f4f0e0', PAINT, { x: 0.02, y: 0.965, ry: 0.3 }).add(rbox(0.15, 0.006, 0.08, 0.002), '#ff8a5a', glow(1.4), { y: 0.95 }).build('#ffe0b0', 0.2);
          phone.position.set(23.9, 0, 11.35);
          s.area!.group.add(phone);
        });
        await t.shot(p.slice(strap), [mags, teo, w('PAM')], { yaw: 0.16, tilt: 0.36, far: 7.8 });
        t.set('pamcame');
      }
      if (t.people.has('PAM')) await t.off('PAM');
      atWheels(t);
      await round(2, 'Twenty minutes of leaves', 'The main is nearly shut. Give it to whoever needs it most, and keep changing your mind.', [3 * 60 + 46, 4 * 60 + 6]);
      if (!t.has('fifty')) {
        const f = L['fifty-people'];
        const cough = find(f, 'Under the floor');
        await blink(() => {
          h.park(true);
          for (const q of [mags, teo]) q.push = 0;
          mags.place(1.5, 0, 10.4, -Math.PI / 2 + 0.25);
          teo.place(1.7, 0, 12.7, -Math.PI / 2 - 0.25);
          s.trail = [];
          t.move('RAJ', 'eR', -Math.PI / 2);
          // the one who yells, and both of Gus
          const far: [Walker, number, number][] = [[t.person('out1', 'PAM', { as: 'PAMBARE' }), -5.4, 14.6], [t.person('out2', 'GUS'), -7.2, 8.2], [t.person('out3', 'GUS2'), -8.6, 7.4]];
          t.every((q) => { for (const [i, [p, x, z]] of far.entries()) { p.pos.set(x, i ? (-x - 5) * 0.34 : 0, z); p.heading = i ? 0.9 : Math.PI + 0.3; p.hand = i ? 0 : 1; if (i) p.gesture(q - 0.3 - Math.abs(Math.sin(q * 2 + i)) * 0.3); p.rig.root.visible = true; } });
        });
        const view = { yaw: Math.PI / 2 - 0.1, tilt: -0.04, far: 7.6, high: 1.95 };
        await t.shot(f.slice(0, cough), [mags, teo], view);
        rush(0.5, 0.4, 180);
        await s.wait(0.5);
        h.flow.fill(0.9);
        rush(4, 0.5, 260);
        snd.boom();
        E.app.cam.shake(0.5);
        await t.shot(f.slice(cough), [mags, teo, w('RAJ')], { yaw: Math.PI / 2 - 0.35, tilt: 0.02, far: 7.8, high: 1.7 });
        for (const n of ['PAM', 'GUS', 'GUS2']) t.gone(n);
        t.set('fifty');
      }
      const u = L['under-one'];
      const hands = find(u, 'Give them');
      await blink(() => { h.park(true); t.move('RAJ', 'raj2', -2.2); atWheels(t); mags.push = 0; h.heat.fill(54); h.flow.fill(0.8); work.k = 0; });
      await t.shot(u.slice(0, hands), [mags, teo, w('RAJ')], { yaw: 0.2, tilt: 0.28, far: 7, high: 1 });
      // she walks over and takes them
      await blink(() => { teo.push = 0.35; mags.place(WX[2] - 0.95, 0, WZ - 0.6, 1.2); });
      await t.shot(u.slice(hands), [mags, teo], { yaw: -0.3, tilt: 0.24, far: 4.8, high: 1.05 });
      teo.push = 0;
      t.set('under1');
      t.set('held');
    }
  },
};

/* ------------------------------------------------------------------ 7c: back up through the town ---- */
/** What the night left on the street: buckets, and a few people who have forgotten how to go to bed. */
const wet: More[] = ([[11, 37], [9, 33], [11, 29], [12, 31], [17, 32], [25, 31], [28, 33], [34, 31], [40, 31]] as const).map(([c, r]): More => ['pails', c, r, { flat: true }]);
const BACKHOME: PartDef = {
  id: 'c3home', end: 'home', chapter: 3, where: 'Orchard Lane, a quarter past four', theme: 'town', music: 'supper',
  map: townMap({ S: [10, 39], home: [44, 39], a1: [13, 33], a2: [20, 31], a3: [21, 32], a4: [29, 31], a5: [36, 33] }, [...morningMore.filter(([p]) => p !== 'grill'), ['pumpdoor', 9, 41, { w: 2 }], ...wet]), props: townProps,
  people: { a1: ['NB3', { face: 0.3 }], a2: ['GUS', { face: 1.1 }], a3: ['GUS2', { face: -2 }], a4: ['NB1', { face: 2.6 }], a5: ['NB4', { face: -1 }] },
  try: { lvl: 19, xp: 90, kits: 3, text: 'What would you do with a day off?' },
  help: () => 'Number 43 has the yellow door. Follow Orchard Lane east.',
  async play(t) {
    await t.open('S', Math.PI);
    t.stroll('back', L['on-the-way-back'], () => true);
    t.goal('Go home to number 43', 'home');
    t.spot('home', 'Go in', async () => { await t.finish(); t.set('homeagain'); }, { reach: 2.4 });
    await t.until(() => t.has('homeagain'));
  },
};

/* ------------------------------------------------------------------ 8a: noon, by the clock ---- */
/** The whole town in front of the fountain. A lane stays free along it, and one up the middle. */
const CROWD: [number, number][] = [
  ...[25, 29, 39].map((c): [number, number] => [c, 16]), ...[25, 28, 29, 30, 34, 35, 37, 38].map((c): [number, number] => [c, 17]),
  ...[26, 27, 28, 29, 30, 34, 35, 36, 37, 38].map((c): [number, number] => [c, 18]), ...[25, 27, 28, 30, 33, 35, 36, 38, 39].map((c): [number, number] => [c, 19]), ...[26, 28, 29, 31, 34, 36, 37].map((c): [number, number] => [c, 20]),
];
const NOON: Record<string, [number, number]> = {
  S: [24, 15], pam: [30, 15], delphine: [28, 12], junie: [31, 15], front: [33, 15], screen: [32, 10], door: [10, 41], phone: [34, 13], jphone: [34, 14], urn: [37, 14], pam2: [37, 13], mM: [29, 15], mT: [28, 15], ears: [27, 15], open: [32, 16],
  bettina: [28, 16], lindqvist: [30, 16], carmen: [27, 16], raj: [39, 15], gus: [35, 16], gus2: [37, 16], abel: [31, 16], carol: [38, 16], yusuf: [26, 17], warren: [36, 16], neil: [39, 17], tilly: [38, 14], nb1: [26, 16], nb2: [25, 18], nb4: [33, 17],
};
const noonMore: More[] = [
  ...morningMore.filter(([p, c, r]) => !['bike', 'grill', 'checkers', 'bluephone'].includes(p) && !(c >= 24 && c <= 40 && r >= 14 && r <= 20)),
  ['bluephone', 34, 13], ['screenfeet', 31, 10, { w: 3 }], ['pumpdoor', 9, 41, { w: 2 }], ...CROWD.map(([c, r]): More => ['crowd', c, r]), ...wet.slice(0, 5),
];
const look = Math.PI;
const noonPeople: PartDef['people'] = {
  pam: ['PAM', { as: 'PAMNOON', face: -0.3 }], delphine: ['DELPHINE', { sit: 0.3, face: 0.3, z: 0.1 }], junie: ['JUNIE', { sit: 0.34, face: -0.4, z: -0.55 }], bettina: ['BETTINA', { face: look }], lindqvist: ['LINDQVIST', { face: look }], carmen: ['CARMEN', { face: look }], raj: ['RAJ', { face: -1.9 }], gus: ['GUS', { face: look }], gus2: ['GUS2', { face: look - 0.3 }], abel: ['ABEL', { face: look }],
  carol: ['CAROL', { face: look }], yusuf: ['YUSUF', { face: look }], warren: ['WARREN', { face: look }], neil: ['NEIL', { face: look }], tilly: ['TILLY', { face: look + 0.5 }], nb1: ['NB1', { face: look }], nb2: ['NB2', { face: look }], nb4: ['NB4', { face: look }],
};
/** The big screen, over the fountain. It turns see-through like anything else when it hides somebody. */
function bigScreen(t: Tale): void {
  const at = t.grid.at('screen');
  const q = screen(5.6);
  q.mesh.position.set(0, 1.58, 0.11);
  t.s.area!.raise(new PropBuilder().add(rbox(5.9, 3.45, 0.18, 0.05), '#1c2126', STEEL, { y: 1.58 }).add(rbox(0.7, 0.1, 0.3, 0.03), '#3a4248', STEEL, { y: 3.36 }), at.x, 1.6, at.z, 5.9, 3.4, 0.3, [q.mesh]);
  t.every((n) => q.tick(n));
}
const VIDEO: PartDef = {
  id: 'c3video', end: 'door', chapter: 3, where: 'The square, noon', theme: 'town', music: 'noon',
  map: townMap(NOON, noonMore), props: townProps, people: noonPeople,
  try: { lvl: 19, xp: 90, kits: 3, text: 'Nine seconds of film, and a town that has not slept' },
  help: (t) => (t.has('dontlook') ? 'The stairs to the pump hall are at the south end of the west street, past the pond.' : 'Delphine is on the bench on the left side of the fountain.'),
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI / 2);
    bigScreen(t);
    if (!t.has('sawit')) {
      const l = L['the-video'];
      const cut = l.findIndex(([who]) => who === 'NEIGHBOR');
      await t.apart('mM', 'mT', 'screen');
      await t.shot(l.slice(0, cut), [s.me, s.pal], { yaw: -0.5, tilt: 0.1, far: 6.2, high: 1.75 });
      await t.say(l.slice(cut), { at: 'pam' });
      t.set('sawit');
    }
    const aim = (): void => (t.has('dontlook') ? t.goal('Go and stand where he was standing: the pump hall, under the park', 'door') : t.goal('Somebody on the bench is watching you, and not the screen', 'delphine'));
    aim();
    t.spot('delphine', 'Talk', async () => { await t.say(t.has('dontlook') ? L['dont-look-at-the-robot'].slice(-1) : L['dont-look-at-the-robot'], { at: 'delphine' }); t.set('dontlook'); aim(); }, { top: 1.7 });
    t.spot('door', 'Go down', async () => { t.set('goneback'); }, { when: () => t.has('dontlook'), reach: 3, top: 2 });
    await t.until(() => t.has('goneback'));
  },
};

/* ------------------------------------------------------------------ 8b: two things that aren't so ---- */
const PROOF: PartDef = {
  id: 'c3proof', end: 'X', chapter: 3, where: 'The pump hall, by day', theme: 'hall', music: 'hush',
  map: { rows: HALL, solid: '', marks: HALL_MARKS }, props: { X: ['exit', { text: 'PARK' }] },
  try: { lvl: 19, xp: 90, kits: 3, text: "Two things that aren't so" },
  help: (t) => (t.has('wheelwrong') ? 'The way out is the stairs on the south side.' : t.has('shadow') ? 'Put your hands on the wheel he was turning, and turn it the way he does.' : 'In the film there is a wheel on both sides of him.'),
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI);
    const { h } = pumpHall(t);
    h.heat.fill(40);
    h.flow.fill(0.2);
    const { frames, marks } = film();
    const mags = s.whose('MAGS')!;
    const teo = s.whose('TEO')!;
    const view = { yaw: 0.3, tilt: 0.5, far: 7.2, high: 0.5 };
    const there = async (): Promise<void> => { s.dark.classList.add('on'); await s.wait(0.3); teo.place(WX[1], 0, WZ - 1.1, 0); mags.place(WX[1] + 2.5, 0, WZ + 1.6, -2.2); s.trail = []; s.dark.classList.remove('on'); await s.wait(0.2); };
    const aim = (): void => (t.has('wheelwrong') ? t.goal('Go back and tell them', 'X') : t.has('shadow') ? t.goal('Turn the wheel the way he does', 'w2') : t.goal('Find the place where he stands in the film', 'w2'));
    aim();
    if (!t.has('shadow')) {
      for (const [at, i] of [['w1', 0], ['w3', 2]] as const) t.spot(at, 'Stand here', () => { void s.flashHint('In the film there is a wheel on both sides of him.'); }, { when: () => !t.has('shadow'), x: WX[i] - t.grid.at(at).x, top: 2, reach: 2.4 });
      t.spot('w2', 'Stand here', async () => {
        await there();
        // look at the floor first: that is the whole trick
        s.frameUp([{ x: teo.pos.x, y: 0, z: teo.pos.z, h: 1.3, own: true }], [teo.pos.x - 0.9, 0.4, teo.pos.z], 2, { yaw: 0.15, tilt: 0.85, far: 7 });
        await t.caption('The light comes from the high window. Look at the floor.', 3.6);
        if (!(await t.panel('film1', (done) => filmPanel('Nine seconds', "You are standing where he stands. Something about that spot isn't the same. Put a finger on it.", frames, marks, 'shadow', done)))) { s.watch = null; return; }
        await t.shot(L['the-first-thing-the-shadow'], [teo, mags], view);
        t.set('shadow');
        aim();
      }, { when: () => !t.has('shadow'), top: 2, reach: 2.4 });
      await t.until(() => t.has('shadow'));
    }
    if (!t.has('wheelwrong')) {
      t.spot('w2', 'Turn it', async () => {
        await there();
        teo.push = 0.62;
        s.frameUp([{ x: teo.pos.x, y: 0, z: teo.pos.z, h: 1.3, own: true }], [teo.pos.x, 0.7, teo.pos.z], 2, { yaw: 0.35, tilt: 0.55, far: 5.4 });
        await s.wait(0.7);
        for (let i = 0; i < 3; i++) { h.spin[1]++; E.app.snd.impact(s.now, 0.5); h.flow[1] = 0.3 + i * 0.3; await s.wait(0.55); }
        E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, 2.2, 0.3, 420, 'bandpass', 0.6, 700);
        await t.caption('You turn it to the right. Under the floor, water starts to run.', 2.8);
        teo.push = 0;
        if (!(await t.panel('film2', (done) => filmPanel('Nine seconds', 'They say he is shutting the water off. What gives it away?', frames, marks.map((m) => (m.id === 'shadow' ? { ...m, say: 'That is one. She asked for two.' } : m)), 'wheel', done)))) { s.watch = null; return; }
        await t.shot(L['the-second-thing-the-wheel'], [teo, mags], { ...view, tilt: 0.34 });
        t.set('wheelwrong');
        aim();
      }, { id: 'turn2', when: () => !t.has('wheelwrong'), top: 2, reach: 2.9 });
      await t.until(() => t.has('wheelwrong'));
    }
    t.spot('X', 'Go up', async () => { t.set('proofdone'); }, { reach: 3, when: () => t.has('wheelwrong') });
    await t.until(() => t.has('proofdone'));
  },
};

/* ------------------------------------------------------------------ 8c: in front of everybody ---- */
/** The people you gave something to: a talk in the morning, a talk at the supper, a game, a story. Twelve of them. */
const KNOWN = ['bettina', 'lindqvist', 'carmen', 'abel', 'gus', 'warren', 'yusuf', 'neil', 'delphine', 'raj'];
export const helped = (t: Tale): number => KNOWN.filter((k) => t.has(`met:${k}`) || t.has(`met2:${k}`)).length + Number(t.has('junie=0') || t.has('junie=1')) + Number(t.has('tilly=0') || t.has('tilly=1')) + settled(t);
const SLIPS: Slip[] = [
  { text: 'YES', pile: 0 }, { text: 'no thank you', pile: 1 }, { text: 'Yes. And about time.', pile: 0 }, { text: '', pile: 2 }, { text: "I don't want to know.\nSo, no.", pile: 1 }, { text: "I'd want to know.\n(yes)", pile: 0 },
  { text: '', pile: 2, boat: true }, { text: 'Ask my friend', pile: 2 }, { text: 'yes yes yes', pile: 0 }, { text: 'NO. I like it here.', pile: 1 }, { text: 'I had to borrow a pen for this. Yes.', pile: 0 }, { text: 'not if it means the trucks stop', pile: 1 },
];
const VOTE: PartDef = {
  id: 'c3vote', end: 'urn', chapter: 3, where: 'The square, in front of everybody', theme: 'town', music: 'noon',
  map: townMap({ ...NOON, S: [10, 39] }, [...noonMore, ['ballots', 37, 14]]), props: townProps, people: noonPeople,
  try: { lvl: 19, xp: 90, kits: 3, text: 'Nineteen hundred people, one blue phone, and a shoe box' },
  help: (t) => (!t.has('spoke') ? 'Back up the west street and along Main Street to the fountain.' : !t.has('asked8') ? 'Junie is on the edge of the fountain.' : !t.has('lunch') ? 'The mayor is next to the fountain.' : 'The shoe box is on the table on the right side of the square.'),
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI);
    bigScreen(t);
    const w = (n: string): Walker => s.whose(n)!;
    const mags = w('MAGS');
    const teo = w('TEO');
    const { snd } = E.app;
    t.stroll('pickone', L['pick-one-guy'], (c) => c.r <= 38);
    const aim = (): void => {
      if (!t.has('spoke')) t.goal('Go back to the fountain', 'open');
      else if (!t.has('asked8')) t.goal('Junie is climbing down', 'junie');
      else if (!t.has('lunch')) t.goal('Listen to the mayor', 'pam');
      else t.goal('Help Pam count', 'urn');
    };
    aim();
    const speech = async (): Promise<void> => {
      if (t.has('spoke')) return;
      await t.finish();
      const l = L['in-front-of-everybody'];
      const ground = l.findIndex(([, q]) => q.startsWith('Nineteen hundred people look'));
      const hands = l.findIndex(([, q]) => q.startsWith('About a dozen'));
      s.dark.classList.add('on');
      await s.wait(0.4);
      const rim = { x: 64, y: 0.56, z: 28.75 };
      let up = true;
      t.every(() => { if (up) teo.pos.set(rim.x, rim.y, rim.z); });
      teo.place(rim.x, rim.y, rim.z, 0);
      mags.place(66.3, 0, 30.2, -2.4);
      s.trail = [];
      // his handset, held like a microphone. It isn't on
      const mike = new PropBuilder().add(rbox(0.06, 0.16, 0.05, 0.015), '#20262b', PAINT, {}).add(ball(0.035, 8), '#3a4248', STEEL, { y: 0.1 }).build('#ffe0b0', 0.2);
      mike.position.set(0, -0.3, 0.06);
      (teo.rig as unknown as { bones: Map<string, { add(o: unknown): void }> }).bones.get('foreR')?.add(mike);
      let speaking = true;
      t.every((q) => { if (speaking) teo.gesture(q - 0.4); });
      s.dark.classList.remove('on');
      await t.shot(l.slice(0, ground), [teo, mags], { yaw: 0.3, tilt: 0.24, far: 7, high: 1.7 });
      // from behind him: everybody, and every shadow going the same way
      await t.shot(l.slice(ground, hands), [teo, mags], { yaw: Math.PI - 0.5, tilt: 0.44, far: 8.4, high: 1.1 });
      const dozen = ['BETTINA', 'LINDQVIST', 'CARMEN', 'GUS', 'ABEL', 'YUSUF', 'WARREN', 'NB1', 'NB2', 'NB4', 'RAJ'].map((n) => s.whose(n));
      for (const q of dozen) if (q) q.hand = 1;
      const arms = new PropBuilder();
      for (const [i, [c, r]] of CROWD.entries()) if (i % 4 === 1) arms.add(rbox(0.1, 0.5, 0.1, 0.03), ['#8fc0a0', '#e8bc5a', '#e0907a', '#86aec4'][i % 3], PAINT, { x: c * TILE + 0.2, y: 1.62, z: r * TILE - 0.1, rz: -0.12 }).add(ball(0.06, 8), '#c08a62', PAINT, { x: c * TILE + 0.23, y: 1.92, z: r * TILE - 0.1 });
      const raised = arms.build('#ffe0b0', 0.2);
      s.area!.group.add(raised);
      await t.shot(l.slice(hands, hands + 2), [teo, mags], { yaw: Math.PI - 0.5, tilt: 0.36, far: 8, high: 1.2 });
      for (const q of dozen) if (q) q.hand = 0;
      raised.removeFromParent();
      await t.shot(l.slice(hands + 2), [teo, mags, w('BETTINA')], { yaw: Math.PI + 0.4, tilt: 0.36, far: 8.2, high: 1.1 });
      s.dark.classList.add('on');
      await s.wait(0.35);
      up = speaking = false;
      mike.removeFromParent();
      s.put(mags, 33, 15, 0);
      s.put(teo, 32, 15, 0);
      s.follow(true);
      s.dark.classList.remove('on');
      t.set('spoke');
      aim();
    };
    t.zone('speechzone', (c) => !t.has('spoke') && c.c >= 26 && c.c <= 38 && c.r >= 12 && c.r <= 18, speech);
    t.spot('open', 'Get up on the edge', speech, { when: () => !t.has('spoke') });
    t.overhear('insquare', 'ears', L['in-the-square'], 15);
    if (t.has('asked8')) t.gone('JUNIE');
    t.spot('junie', 'Watch her', async () => {
      await t.finish();
      const l = L['junie-asks'];
      const j = w('JUNIE');
      // off the fountain, round the corner, and up to the blue phone
      s.dark.classList.add('on');
      await s.wait(0.3);
      s.put(mags, 37, 15, -1.2);
      s.put(teo, 36, 15, -1.3);
      t.move('JUNIE', 'jphone', Math.PI);
      const end = t.grid.at('jphone');
      j.sit = false;
      j.place(62.4, 0, 29.9, 1.5);
      s.trail = [];
      s.dark.classList.remove('on');
      // phones in nineteen hundred pockets
      const lit = new PropBuilder();
      for (const [i, [c, r]] of CROWD.entries()) for (let n = 0; n < 2; n++) lit.add(rbox(0.07, 0.12, 0.02, 0.005), '#bfe6ff', glow(3), { x: c * TILE - 0.4 + n * 0.8, y: 1.02 + ((i * 7 + n) % 5) * 0.05, z: r * TILE - 0.5 });
      const glows = lit.build('#bfe6ff', 0);
      glows.visible = false;
      const wash = halo(9, '#143a52', 68, 1.3, 28.6);
      wash.userData = {};
      wash.visible = false;
      s.area!.group.add(glows, wash);
      let k = 0;
      t.every((_q, dt) => { if (k >= 1) return; k = Math.min(1, k + dt / 2.6); const b = Math.min(1, k * 1.25); j.pos.x = 62.4 + (end.x - 62.4) * b; j.pos.z = 29.9 + (end.z - 0.35 - 29.9) * Math.max(0, (k - 0.72) / 0.28); j.heading = k < 0.8 ? Math.PI / 2 : Math.PI; });
      const view = { yaw: -0.3, tilt: 0.36, far: 7, high: 0.85 };
      await t.shot(l.slice(0, 1), [mags, teo, j], view);
      k = Math.max(k, 0.999);
      const down = onThePhone(t, j);
      E.app.snd.intensity = 0;
      const hang = l.findIndex(([, q]) => q.startsWith('She hangs up'));
      for (let i = 1; i < hang; ) {
        const eleven = l[i][0] === 'ELEVEN';
        let n = i + 1;
        // the picture changes when the phones do
        while (n < hang && (l[n][0] === 'ELEVEN') === eleven && l[n][0] !== '') n++;
        glows.visible = wash.visible = eleven;
        if (eleven && snd.ok()) for (let e = 1; e < 5; e++) for (let b = 0; b < 3; b++) snd.tone(snd.sfx, 440 * (1 + ((b * 7) % 5) * 0.045), snd.ctx.currentTime + e * 0.11 + b * 0.075, 0.06, 0.05 / e, 'triangle', undefined, 1500);
        await t.shot(l.slice(i, n), [mags, teo, j], view);
        i = n;
      }
      glows.visible = wash.visible = false;
      down();
      await t.shot(l.slice(hang), [mags, teo, j], { ...view, far: 7.8 });
      await s.wait(1.8);
      glows.removeFromParent();
      wash.removeFromParent();
      await t.off('JUNIE');
      t.set('asked8');
      aim();
    }, { when: () => t.has('spoke') && !t.has('asked8'), top: 1.7 });
    t.spot('pam', 'Listen', async () => {
      await t.finish();
      const l = L['who-does-lunch'];
      const carol = l.findIndex(([who]) => who === 'CAROL');
      await t.apart('mM', 'mT', 'pam');
      w('PAM').heading = -1.2;
      const a = w('ABEL');
      a.face(mags.pos.x, mags.pos.z);
      await t.shot(l.slice(0, carol), [mags, teo, w('PAM'), a], { yaw: 0.35, tilt: 0.42, far: 7.4 });
      // the ones who are not sure they are allowed
      s.dark.classList.add('on');
      await s.wait(0.3);
      s.put(mags, 35, 15, 0.9);
      s.put(teo, 34, 15, 0.9);
      t.move('PAM', 'pam2', 0);
      for (const n of ['CAROL', 'GUS', 'GUS2']) w(n).face(68, 30);
      s.trail = [];
      s.dark.classList.remove('on');
      await t.shot(l.slice(carol), [mags, teo, w('GUS'), w('CAROL')], { yaw: -0.35, tilt: 0.46, far: 8 });
      t.set('lunch');
      aim();
    }, { when: () => t.has('asked8') && !t.has('lunch') });
    if (t.has('lunch')) t.move('PAM', 'pam2', 0);
    t.spot('urn', 'Help count', async () => {
      const l = L['the-count'];
      const pam = w('PAM');
      const up = async (): Promise<void> => { s.dark.classList.add('on'); await s.wait(0.3); s.put(mags, 36, 15, Math.PI - 0.5); s.put(teo, 37, 15, Math.PI); pam.heading = 0; s.trail = []; s.dark.classList.remove('on'); };
      await up();
      const view = { yaw: 0.5, tilt: 0.4, far: 6.4 };
      await t.shot(l, [mags, teo, pam], view);
      while (!(await t.panel('count', (done) => ballots(SLIPS, done), { quit: false })));
      const n = helped(t);
      const how = n >= 8 ? 2 : n >= 3 ? 1 : 0;
      await t.shot(L[(['the-count.if-you-didnt-help-anybody', 'the-count.if-you-helped-a-few', 'the-count.if-you-helped-most-of'] as const)[how]], [mags, teo, pam], { ...view, far: 5.6 });
      t.set(`vote=${how}`);
      t.set('voted');
    }, { when: () => t.has('lunch'), top: 2, reach: 3 });
    await t.until(() => t.has('voted'));
  },
};

export const CH3B: PartDef[] = [KNOCK, REACTOR, BACKHOME, VIDEO, PROOF, VOTE];
