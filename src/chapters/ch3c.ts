/** Chapter 3, the end: a lift, somebody on a stool, four minutes, and the morning after. */
import { ball, cyl, E, glow, halo, PAINT, PropBuilder, rbox, type Rig } from '../engine';
import { PointLight } from 'three';
import { type More } from '../Grid';
import { L3 as L } from './ch3.lines';
import { HOUSES, morningMore, MORNING, onThePhone, TOWN_ROWS, townMap, townProps } from './ch3';
import { mirrors } from './panels3';
import { sunnyBox, table } from './sides3';
import { studioSet } from '../arenas';
import { cab, lift } from '../tower';
import type { Line } from '../lines';
import type { Walker } from '../Walker';
import type { PartDef, Tale } from './tale';

const blink = async (t: Tale, f: () => void, sec = 0.35): Promise<void> => { const { s } = t; s.dark.classList.add('on'); await s.wait(sec); f(); s.dark.classList.remove('on'); await s.wait(0.3); };
const find = (l: readonly Line[], start: string): number => l.findIndex(([, q]) => q.startsWith(start));

/* ------------------------------------------------------------------ 9a: forty floors ---- */
const LIFT: PartDef = {
  id: 'c3lift', end: 'S', chapter: 3, where: 'The lift, going up', theme: 'street', music: 'supper', bare: true,
  map: { rows: ['         ', '         ', '   ...   ', '   .S.   ', '   ...   ', '         ', '         '] },
  try: { lvl: 20, xp: 0, kits: 3, text: 'Forty floors in a glass box, and the top edge of an evening' },
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI);
    const w = (n: string): Walker => s.whose(n)!;
    const at = t.grid.at('S');
    const l = lift(TOWN_ROWS, HOUSES, at.x, at.z);
    s.area!.group.add(l.group);
    let to = 0;
    t.every((q, dt) => { l.up += Math.max(-7, Math.min(7, (to - l.up) * 0.7)) * dt; l.tick(q); });
    w('MAGS').place(at.x - 1.1, 0, at.z - 0.5, 0.6);
    w('TEO').place(at.x + 1, 0, at.z - 0.8, -0.5);
    s.trail = [];
    const lines = L['the-lift'];
    const high = [8, 24, 36, 43, 52, 66, 84, 104];
    // it starts by looking at the roofs, and ends up looking at the weather
    const eye = (k: number, snap = false): void => s.look([at.x + 2.1 - k * 0.8, 3.5 - k * 1.5, at.z + 6.5], [at.x - 0.1, 0.9 + k * 0.35, at.z - 1.5], 42, 0.9, snap);
    eye(0, true);
    E.app.snd.rise(s.now + 2.4, s.now, 60, 120);
    for (const [i, one] of lines.entries()) {
      to = high[Math.min(i, high.length - 1)];
      const k = i / (lines.length - 1);
      eye(k);
      if (to > 46) { s.weather(0.06); E.app.snd.intensity = 0; }
      await s.talk([one], false);
    }
    to = 118;
    await s.wait(1.6);
    t.set('uplift');
  },
};

/* ------------------------------------------------------------------ 9b: the studio ---- */
/* Round, and glass all along the back. ' ' is the window and what is under it. */
const ROUND = Array.from({ length: 13 }, (_, r) => Array.from({ length: 17 }, (_, c) => { const x = (c - 8) * 2; const z = (r - 6) * 2; return (x / 12.2) ** 2 + ((z - 1) / 10.6) ** 2 < 0.86 ? (c === 8 && r === 10 ? 'S' : '.') : ' '; }).join(''));
const STUDIO: PartDef = {
  id: 'c3studio', end: 'desk', chapter: 3, where: 'The studio, fortieth floor', theme: 'street', music: 'hush', bare: true,
  map: { rows: ROUND, marks: { stool: [8, 4], front: [8, 6], sM: [7, 6], sT: [9, 6], desk: [12, 4], mic: [6, 4], mM: [5, 6], mT: [6, 6], pam: [9, 9] } },
  try: { lvl: 20, xp: 20, kits: 3, text: 'Who would you like it to be?' },
  help: (t) => (t.has('persona') ? 'The desk with the lights on it is on the right, by the window.' : 'Somebody is sitting in the middle of the room.'),
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI);
    const { group } = s.area!;
    const set = studioSet();
    const mid = t.grid.at('front');
    set.position.set(mid.x, 0, mid.z);
    group.add(set);
    E.app.stage.rainSet.visible = false;
    const w = (n: string): Walker => s.whose(n)!;
    const at = t.grid.at('stool');
    // the stool, the one light, and the cloth
    const seat = new PropBuilder().add(cyl(0.3, 0.3, 0.08, 24), '#7a5038', [0.6, 0, 0, 0.3], { y: 0.8 });
    for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2 + 0.6; seat.add(cyl(0.025, 0.03, 0.82, 8), '#8f989c', [0.4, 0.8, 0, 0.3], { x: Math.cos(q) * 0.2, y: 0.4, z: Math.sin(q) * 0.2, rx: Math.sin(q) * 0.2, rz: -Math.cos(q) * 0.2 }); }
    const stool = seat.build('#ffe0b0', 0.2);
    stool.position.set(at.x, 0, at.z);
    stool.castShadow = true;
    const spot = new PointLight('#ffe2b4', 6, 9, 1.6);
    spot.position.set(at.x, 4.2, at.z + 1.2);
    group.add(stool, spot, halo(3.4, '#6a4c24', at.x, 4.2, at.z));
    const CLOTH = [0.95, 0, 0, 0.3] as const;
    const cloth = new PropBuilder().add(ball(0.31, 22), '#3d4739', CLOTH, { y: 1.9, sy: 1.05 }).add(cyl(0.24, 0.5, 0.5, 24, 0.1), '#3d4739', CLOTH, { y: 1.58 }).add(ball(0.5, 22), '#3d4739', CLOTH, { y: 1.34, sy: 0.5 }).add(cyl(0.49, 0.8, 1.32, 26, 0.04), '#3d4739', CLOTH, { y: 0.69 });
    for (let i = 0; i < 17; i++) { const q = (i / 17) * Math.PI * 2; cloth.add(cyl(0.02, 0.12, 1.36, 8), i % 2 ? '#353e32' : '#465141', CLOTH, { x: Math.cos(q) * 0.63, y: 0.68, z: Math.sin(q) * 0.63, rz: Math.cos(q) * 0.24, rx: -Math.sin(q) * 0.24 }); }
    const sheet = cloth.build('#ffe2b4', 0.2);
    sheet.castShadow = true;
    sheet.position.set(at.x, 0, at.z);
    group.add(sheet);
    let who: Rig | null = null;
    /** It sits with its hands on its knees, like somebody waiting for a bus. */
    const sit = (): void => { who ??= t.robot('persona', at.x, at.z, 0, 0.94); };
    t.every((q) => { if (!who) return; who.root.position.y = -0.05; who.rot('torso', 0.05 + Math.sin(q * 1.3) * 0.02, 0, 0); who.rot('head', Math.sin(q * 0.8) * 0.05, Math.sin(q * 0.43) * 0.3, Math.sin(q * 0.6) * 0.09); for (const [n, k] of [['L', -1], ['R', 1]] as const) { who.rot(`leg${n}`, -1.35, 0, k * 0.1); who.rot(`foot${n}`, 1.3); who.rot(`arm${n}`, -0.5, 0, k * 0.06); who.rot(`fore${n}`, -0.55); } });
    const wear = (E as any).wear as (r: Rig, n: string) => void;
    const aim = (): void => (!t.has('persona') ? t.goal('Somebody is sitting in the middle of the room', 'stool') : !t.has('dishes') ? t.goal('Line up the dishes, at the desk', 'desk') : t.goal('Put Ines on the air', 'desk'));
    aim();
    if (!t.has('persona')) {
      const meet = async (): Promise<void> => {
        if (t.has('persona')) return;
        const l = L.persona;
        const slides = find(l, 'The cloth slides');
        await t.apart('sM', 'sT', 'stool');
        const view = { yaw: 0.42, tilt: 0.24, far: 6.8, high: 1.25 };
        await t.shot(l.slice(0, slides), [w('MAGS'), w('TEO')], view);
        E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, 0.9, 0.2, 1200, 'bandpass', 0.6, 500);
        sit();
        sheet.visible = false;
        // the face hasn't decided yet
        let trying = true;
        t.every((q) => { if (trying && who) wear(who, ['none', 'volt', 'bram', 'sister', 'mags', 'teo'][Math.floor(q * 5) % 6]); });
        await t.shot(l.slice(slides), [w('MAGS'), w('TEO')], view);
        trying = false;
        if (who) (who as Rig).root.visible = false;
        await t.fight('persona', { name: 'PERSONA', foes: ['persona'], who: 'INES', text: "Two of your robots will hold back from whoever it sounds like, until one of the others has hit it. So it matters who goes first.", music: 'persona', place: 'studio', level: 20 });
        t.set('persona');
        t.pay(10);
        await afterwards();
      };
      t.zone('stoolzone', (c) => c.r <= 7, meet);
      t.spot('stool', 'Talk', meet, { when: () => !t.has('persona'), top: 3, reach: 3.4 });
    } else if (!t.has('aftertalk')) await afterwards();
    /** The cloth goes back on. Also when you come back to a game you left right after the fight. */
    async function afterwards(): Promise<void> {
        const view = { yaw: 0.42, tilt: 0.24, far: 6.8, high: 1.25 };
        E.app.stage.rainSet.visible = false;
        sit();
        if (who) { (who as Rig).root.visible = true; wear(who, 'none'); }
        sheet.visible = false;
        const a = L.after;
        await t.apart('sM', 'sT', 'stool');
        await t.shot(a.slice(0, 1), [w('MAGS'), w('TEO')], view);
        sheet.visible = true;
        if (who) (who as Rig).root.visible = false;
        await t.shot(a.slice(1), [w('MAGS'), w('TEO')], { yaw: -0.32, tilt: 0.24, far: 5.8, high: 1.1 });
        t.set('aftertalk');
        aim();
    }
    t.spot('desk', 'Look at the desk', async () => { if (await t.panel('dishes', (done) => mirrors(90417, ['San Jose', 'Oakland', 'Sable Point', 'Vallejo'], done))) { t.set('dishes'); aim(); } }, { id: 'desk1', when: () => t.has('persona') && !t.has('dishes'), top: 2.2, reach: 3.2 });
    t.spot('desk', 'Go on the air', async () => {
      const l = L['four-minutes'];
      const pamIn = find(l, 'Pam is standing');
      const off = l.length - 1;
      await t.apart('mM', 'mT', 'mic');
      const red = halo(5, '#a82a1c', mid.x, 5.9, mid.z - 9);
      red.userData = {};
      group.add(red);
      E.app.snd.ui('status');
      E.app.snd.intensity = 0;
      const view = { yaw: 0.34, tilt: 0.14, far: 6.9, high: 1.35 };
      const ask = find(l, 'There are sixty-three');
      await t.shot(l.slice(0, 2), [w('MAGS'), w('TEO')], view);
      await t.shot(l.slice(2, ask), [w('MAGS'), w('TEO')], { ...view, yaw: -0.24, far: 6.2 });
      await t.shot(l.slice(ask, pamIn), [w('MAGS'), w('TEO')], { ...view, yaw: 0.1, far: 5.4 });
      await blink(t, () => { t.person('pam', 'PAM', { as: 'PAMNOON' }); const p = w('PAM'); const m = t.grid.at('mic'); p.place(m.x + 0.2, 0, m.z + 1.1, Math.PI + 0.2); w('MAGS').place(m.x - 2, 0, m.z + 1.8, 0.9); w('TEO').place(m.x + 2.3, 0, m.z + 1.9, -1.2); s.trail = []; });
      await t.shot(l.slice(pamIn, off), [w('MAGS'), w('TEO'), w('PAM')], { yaw: 0.25, tilt: 0.16, far: 6.4, high: 1.3 });
      red.removeFromParent();
      await t.shot(l.slice(off), [w('MAGS'), w('TEO'), w('PAM')], { yaw: 0.25, tilt: 0.16, far: 7, high: 1.3 });
      t.set('onair');
    }, { id: 'desk2', when: () => t.has('dishes') && !t.has('onair'), top: 2.2, reach: 3.2 });
    await t.until(() => t.has('onair'));
  },
};

/* ------------------------------------------------------------------ 10a: the next morning ---- */
const LATER: Record<string, [number, number]> = {
  ...MORNING, S: [44, 39], radio: [32, 15], shed: [50, 39], van: [31, 40],
  bettina: [15, 16], lindqvist: [21, 16], q1: [22, 18], q2: [23, 18], q3: [24, 18], carmen: [48, 16], abel: [5, 16], junie: [32, 15], nine: [30, 15], raj: [36, 15], pam: [29, 9], delphine: [42, 21], todd: [51, 19], gus: [20, 24], gus2: [22, 24], cards: [21, 24],
  yusuf: [47, 24], warren: [44, 24], neil: [58, 38], tilly: [49, 38], a1: [35, 23], a2: [36, 24], f1: [26, 28], f2: [25, 31], m1: [47, 9], m2: [49, 9], seatM: [33, 15], seatT: [34, 15], fount: [33, 15], sunny: [57, 38],
};
LATER.radio = [34, 15];
const laterMore: More[] = [...morningMore.filter(([p, c, r]) => p !== 'checkers' && !(c === 31 && r === 15)), ['pumpdoor', 9, 41, { w: 2 }], ['van', 31, 41, { flat: true }], ['ballots', 37, 14]];
const laterPeople: PartDef['people'] = {
  bettina: ['BETTINA', { face: 0.2 }], lindqvist: ['LINDQVIST', { face: 0.5 }], q1: ['NB2', { face: -0.9 }], q2: ['NB4', { face: -0.9 }], q3: ['NB0', { face: -0.9 }], carmen: ['CARMEN', { face: 0 }], abel: ['ABEL', { face: 0.2 }], junie: ['JUNIE', { sit: 0.34, face: -0.2, z: -0.55 }], raj: ['RAJ', { face: -0.5 }], pam: ['PAM', { as: 'PAMNOON', face: 0.2 }], delphine: ['DELPHINE', { sit: 0.3, face: 0, z: 0.1 }], todd: ['TODD', { face: -1.2 }],
  gus: ['GUS', { face: 1.57 }], gus2: ['GUS2', { face: -1.57 }], a1: ['NB1', { face: 0.9 }], a2: ['NB3', { face: -2 }], f1: ['NB5', { face: -0.3 }], m1: ['CAROL', { face: 1.5 }],
};
/** The town after the vote: everybody a little untidier, and one square of the evening a different orange. */
function after(t: Tale): void {
  const { s } = t;
  const patch = new PropBuilder().add(rbox(7, 5.4, 0.1, 0.01), '#f2994e', glow(0.42), {}).build('#000000', 0);
  patch.position.set(98, 15.4, -13.8);
  s.area!.group.add(patch);
  table(t, 'cards');
  const talk = (at: string, lines: () => readonly Line[], o: { then?: () => void; top?: number } = {}): void => t.look(at, 'Talk', lines, { top: o.top, then: () => { t.set('met4:' + at); o.then?.(); } });
  for (const [at, k] of [['bettina', 'bettina-2'], ['lindqvist', 'mr-lindqvist-2'], ['carmen', 'carmen-2'], ['abel', 'abel-2'], ['raj', 'raj-2'], ['pam', 'pam'], ['delphine', 'delphine'], ['todd', 'todd']] as const) talk(at, () => L[k], { top: at === 'delphine' ? 1.6 : undefined });
  // the blunt one. It can stay with somebody who likes losing properly, or come along
  if (t.has('ninecomes') && !t.has('nine=1')) t.person('nine', 'NINE', { face: 0.9 });
  talk('junie', () => L['junie-2'], { top: 1.5 });
  t.spot('nine', 'Ask Nine-Seventeen', async () => { const n = await t.choose('nine', 'Nine-Seventeen has been watching the checkerboard.', ['Leave it here with Junie', 'Ask it to come along']); if (!n) await t.say(L['junie-2.if-you-brought-nineseventeen-and'], { at: 'junie' }); else await t.off('NINE'); }, { when: () => t.people.has('NINE') && t.has('met4:junie') && !t.has('nine=0') && !t.has('nine=1') });
  t.look('gus2', 'Watch', () => [...L['the-card-table'], ...L[t.has('reno=0') ? 'the-card-table.if-you-told-him' : 'the-card-table.if-you-didnt']], { top: 1.9 });
  t.overhear('six4', 'a1', L['the-six-3']);
  t.overhear('fence4', 'f1', L['over-the-fence']);
  t.overhear('menu4', 'm1', L['the-menu']);
  // how the yellow box turned out. Nothing is said about it, you just walk past
  const end = (['choice-what-to-do-about-sunny.turn-it-off', 'choice-what-to-do-about-sunny.tell-neil-what-it-asked', 'choice-what-to-do-about-sunny.loosen-one-wire'] as const)[[0, 1, 2].findIndex((n) => t.has(`sunny=${n}`))];
  if (!end) { t.person('neil', 'NEIL', { face: 0 }); sunnyBox(t, 'sunny'); } else {
    if (!t.has('sunny=1')) t.person('neil', 'NEIL', { face: t.has('sunny=2') ? -1.3 : 0.9 });
    if (t.has('sunny=1')) sunnyBox(t, 'neil', true);
    if (t.has('sunny=2')) { t.person('sunny', 'YUSUF', { face: 1.3 }); sunnyBox(t, 'neil'); }
    t.look('neil', 'Look', () => L[end].slice(-1), { top: 2.2 });
  }
  if (!t.has('sunny=2')) t.person('yusuf', 'YUSUF', { face: t.has('letter=0') ? -1.4 : -0.2 });
  t.person('warren', 'WARREN', { as: t.has('letter=0') ? 'WARRENSUIT' : 'WARREN', face: t.has('letter=0') ? 1.4 : 2.6 });
}
const AFTER: PartDef = {
  id: 'c3after', end: 'shed', chapter: 3, where: 'Main Street, the next morning', theme: 'town', music: 'commons',
  map: townMap(LATER, laterMore), props: townProps, people: laterPeople,
  try: { lvl: 21, xp: 0, kits: 3, text: 'Two hundred and six out of seven million' },
  help: (t) => (t.has('radioed') ? "Tilly's pump shed is behind the hedge, just east of number 43." : 'The radio is on the edge of the fountain. Or say goodbye to people first.'),
  async play(t) {
    const { s } = t;
    await t.open('S', Math.PI);
    after(t);
    await t.first(L['the-next-morning']);
    const aim = (): void => (t.has('radioed') ? t.goal('Tilly has found something. Her pump shed is next to number 43', 'shed') : t.goal("Ines's radio has been going all morning. It's on the fountain", 'radio'));
    aim();
    const p = t.grid.at('radio');
    const set = new PropBuilder().add(rbox(0.62, 0.36, 0.24, 0.05), '#e14a7d', PAINT, {}).add(rbox(0.3, 0.16, 0.02, 0.01), '#2a2022', PAINT, { x: -0.1, z: 0.125 }).add(rbox(0.16, 0.05, 0.02, 0.006), '#ffc75a', glow(1.3), { x: 0.18, y: 0.07, z: 0.125 }).add(cyl(0.008, 0.008, 0.7, 5), '#c7ccd6', [0.3, 0.9, 0, 0], { x: 0.24, y: 0.5, rz: -0.24 }).build('#ffc0d0', 0.3);
    set.position.set(p.x - 0.9, 0.76, p.z - 1.45);
    s.area!.group.add(set, halo(0.9, '#6a4a10', p.x - 0.7, 0.84, p.z - 1.3));
    t.spot('radio', 'Listen', async () => { await t.say(L['the-other-radio'], { at: 'radio' }); t.set('radioed'); aim(); }, { when: () => !t.has('radioed'), top: 1.8, reach: 3 });
    if (!t.people.has('TILLY')) t.person('tilly', 'TILLY', { face: 0.3 });
    t.spot('shed', 'Go in with her', async () => { await t.finish(); t.set('inshed'); }, { when: () => t.has('radioed'), reach: 3.2, top: 2.6 });
    await t.until(() => t.has('inshed'));
  },
};

/* ------------------------------------------------------------------ 10b: nine hundred books ---- */
const SHED: PartDef = {
  id: 'c3shed', end: 'X', chapter: 3, where: "Tilly's pump shed", theme: 'market', music: 'candle',
  map: { rows: ['###########', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#....S....#', '#####X#####'], marks: { tilly: [6, 3], cards: [4, 2], shelf: [9, 2] } },
  props: { X: ['exit', { text: 'OUT' }] }, people: { tilly: ['TILLY', { face: -0.4 }] },
  try: { lvl: 21, xp: 0, kits: 3, text: 'Filed under "Friendship"' },
  help: (t) => (t.has('page4') ? 'The way out is the door behind you. The shelf on the right is for taking things from.' : 'Tilly is by the card catalog.'),
  async play(t) {
    await t.open('S', Math.PI);
    const aim = (): void => (t.has('page4') ? t.goal('Go back out', 'X') : t.goal('See what Tilly found', 'tilly'));
    aim();
    t.spot('tilly', 'Look', async () => { await t.say(L['page-four'], { at: 'tilly' }); t.set('page4'); aim(); }, { when: () => !t.has('page4') });
    t.spot('shelf', 'Three books you can take', async () => { await t.say(L['three-books-you-can-take'], { at: 'shelf' }); t.set('books'); }, { top: 2.6, reach: 3, when: () => !t.has('books') });
    t.spot('X', 'Go out', async () => { t.set('outshed'); }, { when: () => t.has('page4') });
    await t.until(() => t.has('outshed'));
  },
};

/* ------------------------------------------------------------------ 10c: Sunday ---- */
const LEAVE: PartDef = {
  id: 'c3leave', end: 'van', chapter: 3, where: 'Main Street, before you go', theme: 'town', music: 'commons',
  map: townMap({ ...LATER, S: [49, 40] }, laterMore), props: townProps, people: laterPeople,
  try: { lvl: 21, xp: 0, kits: 3, text: 'One phone number Mags knows by heart' },
  help: (t) => (t.has('priya') ? 'The van is under the arch, at the south end of the middle street. Anybody you still want to talk to is on Main Street.' : 'There is a quiet place to sit at the fountain.'),
  async play(t) {
    const { s } = t;
    await t.open('S', -Math.PI / 2);
    after(t);
    const aim = (): void => (t.has('priya') ? t.goal('Get in the van, when you have said goodbye', 'van') : t.goal('Mags has a call to make. The fountain is a good place for it', 'fount'));
    aim();
    t.spot('fount', 'Sit down and call', async () => {
      await t.finish();
      const l = L['priyas-number'];
      const sits = find(l, 'Mags sits down');
      const m = s.whose('MAGS')!;
      const o = s.whose('TEO')!;
      await t.apart('seatM', 'seatT', 'pam');
      m.heading = 0.3;
      o.place(t.grid.at('seatT').x + 1.6, 0, t.grid.at('seatT').z + 0.5, -1.1);
      const down = onThePhone(t, m);
      const view = { yaw: 0.34, tilt: 0.26, far: 5.6, high: 0.95 };
      await t.shot(l.slice(0, sits), [m, o], view);
      await blink(t, () => { m.sit = true; m.place(t.grid.at('seatM').x - 0.4, 0.34, t.grid.at('seatM').z - 0.85, 0.25); });
      await t.shot(l.slice(sits), [m, o], { ...view, yaw: -0.2, far: 5.2 });
      down();
      await blink(t, () => { m.sit = false; s.put(m, 33, 15, 0); s.put(o, 34, 15, 0); s.follow(true); });
      t.set('priya');
      aim();
    }, { when: () => !t.has('priya'), top: 1.8, reach: 3 });
    // the next thing they talk about starts when they walk away from the fountain
    t.stroll('ham', L['the-wrong-flowers'], (c) => t.has('priya') && (c.r >= 18 || Math.abs(c.c - 33) > 4));
    t.spot('van', 'Get in', async () => { await t.finish(); t.set('invan'); }, { when: () => t.has('priya'), reach: 3.4, top: 3 });
    await t.until(() => t.has('invan'));
  },
};

/* ------------------------------------------------------------------ 10d: item 44 ---- */
const DRIVE: PartDef = {
  id: 'c3drive', end: 'S', chapter: 3, where: 'The van, outside the wall', theme: 'street', music: 'downpour', bare: true, rain: true,
  light: { hemi: ['#a9bccc', 1.05], key: ['#dbe6ee', 1.2], fog: ['#93a6b2', 0.018], lamp: 5 },
  map: { rows: ['       ', '       ', '  ...  ', '  .S.  ', '  ...  ', '       ', '       '] },
  try: { lvl: 21, xp: 0, kits: 3, text: 'Present: two, and then a third thing' },
  async play(t) {
    const { s } = t;
    await t.open('S', 0);
    const at = t.grid.at('S');
    const c = cab(at.x, at.z);
    s.area!.group.add(c.group);
    const m = s.whose('MAGS')!;
    const o = s.whose('TEO')!;
    t.every((q, dt) => { c.tick(q, dt); for (const [w, x] of [[m, -0.58], [o, 0.58]] as const) { w.sit = true; w.pos.set(at.x + x, 0.66 + Math.sin(q * 38) * 0.005 * c.shake, at.z + 0.02); w.heading = 0; } });
    s.trail = [];
    const l = L['item-44'];
    const start = find(l, 'He starts the van');
    const near = find(l, "What's up there");
    const see = (yaw: number, far: number, snap = false): void => s.look([at.x + Math.sin(yaw) * far, 2.22, at.z + 0.2 + Math.cos(yaw) * far], [at.x, 1.66, at.z], 36, 1.4, snap);
    see(-0.3, 4.9, true);
    await s.talk(l.slice(0, near), false);
    see(0.1, 4.2);
    await s.talk(l.slice(near, start), false);
    // it catches, and dies, and catches
    const { snd } = E.app;
    const cough = async (sec: number): Promise<void> => { c.shake = 3; if (snd.ok()) snd.noise(snd.sfx, snd.ctx.currentTime, sec, 0.3, 110, 'lowpass', 1, 70); await s.wait(sec); };
    see(0.28, 4.6);
    await cough(0.9);
    c.shake = 0;
    snd.impact(s.now, 0.5);
    await s.wait(0.8);
    await cough(1);
    c.shake = 1;
    await s.talk(l.slice(start), false);
    c.speed = 7;
    c.wheel = 0.3;
    see(0.05, 5.6);
    await s.wait(3.2);
    t.set('ch3end');
  },
};
export const CH3C: PartDef[] = [LIFT, STUDIO, AFTER, SHED, LEAVE, DRIVE];
