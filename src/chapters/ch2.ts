/** Chapter 2: Thaw. The Port of Oakland. Two strikes, one ship, and a machine that agrees with everybody. */
import type { Line } from '../lines';
import { CASES, L2 as L, RULES } from './ch2.lines';
import { desk, tuner, votes, wires } from './panels';
import type { PartDef } from './tale';

/* The gate. b Bram, u Unit 7, h Hook, l Line, x y z dock workers, G the Harbormaster's speaker, X the way round by the fuel dock. */
const GATE = [
  '##############################',
  '#CC..CC..CC..CC..CC..CC..K...#',
  '#..............G.............#',
  '#...........................X#',
  '#....M....r.......p.q...c....#',
  '#..T....b...n.w......u....c..#',
  '#.............m..............#',
  '#....x.y..............h.l....#',
  '#..z...................c.....#',
  '#......B...........s.........#',
  '#.K..........................#',
  '#...........S.......Vv....L..#',
  '#..L................vv.......#',
  '##############################',
];
const gateProps: PartDef['props'] = {
  C: ['container', { each: true, long: 1 }], K: 'crate', M: 'fire', T: 'table', c: 'cone', G: ['console', { text: 'HARBORMASTER' }], V: 'van', L: 'lamp', X: ['exit', { text: 'FUEL DOCK' }],
  B: ['signpost', { text: 'NO MORE DEAD MEN', sub: 'ON DOCK 14', w: 2.2, h: 0.8 }], s: ['signpost', { text: 'HELLO', sub: 'WE ARE ALSO ON STRIKE', w: 1.3, h: 0.6 }],
};
const gatePeople: PartDef['people'] = { b: ['BRAM', { face: 0.5 }], u: ['UNIT7', { face: -0.4 }], h: ['HOOK', { face: -0.5 }], l: ['LINE', { face: -0.6 }], x: ['DOCKER0', { face: 0.4 }], y: ['DOCKER1', { face: 0 }], z: ['DOCKER2', { face: 0.8 }] };

const gate: PartDef = {
  id: 'c2gate', end: 'X', chapter: 2, where: 'The Port of Oakland', theme: 'dock', music: 'berth', rain: true,
  map: { rows: GATE, solid: 'CbuhlxyzGVvTMKLBs' }, props: gateProps, people: gatePeople,
  try: { lvl: 10, xp: 0, kits: 3, text: 'Two picket lines, thirty feet apart, not speaking' },
  help: (t) => (t.has('harbor') ? 'Bram is on the left, by the fire.' : t.has('unit') ? 'The Harbormaster talks through the screen at the top.' : t.has('bram') ? 'The robots are on the right, behind the cones.' : 'Bram is the big one on the left, by the fire.'),
  async play(t) {
    await t.open('S', Math.PI);
    await t.first(L.gate0);
    t.look('x', 'Talk', L.docker0);
    t.look('y', 'Talk', L.docker1);
    t.look('z', 'Talk', L.docker2);
    t.look('B', 'Read', L.signB);
    t.look('s', 'Read', L.sign7);
    t.look('h', 'Talk', [['HOOK', "Please mind the cones."], ['LINE', "He did them twice."]]);
    t.spot('b', 'Talk', async () => {
      if (!t.has('bram')) { await t.say(L.bram1, { at: 'b' }); await t.say(L.bram2, { at: 'b' }); t.set('bram'); t.goal('Ask the robots what they want', 'u'); return; }
      if (!t.has('harbor')) return void (await t.say(L.bramWait, { at: 'b' }));
      await t.say(L.gateArg, { at: 'b' });
      t.set('allowed');
      t.goal('Go around by the fuel dock', 'X');
    });
    t.spot('u', 'Talk', async () => {
      if (!t.has('bram')) return void (await t.say([['UNIT7', "Good evening. The people were here first. You should probably talk to them first. We don't mind."]], { at: 'u' }));
      if (t.has('unit')) return void (await t.say(L.unitWait, { at: 'u' }));
      await t.say(L.unit1, { at: 'u' });
      await t.say(L.unit2, { at: 'u' });
      t.set('unit');
      t.goal('Try the Harbormaster', 'G');
    });
    t.spot('G', 'Talk', async () => {
      if (!t.has('unit')) return void (await t.say([['HARBOR', "Good evening! Yes."], ['TEO', "I didn't ask anything yet."], ['HARBOR', "I agree."]], { at: 'G' }));
      await t.say(L.harbor1, { at: 'G' });
      t.set('harbor');
      t.goal('Talk to Bram again', 'b');
    });
    t.spot('X', 'Go', async () => { if (t.has('allowed')) t.set('gatedone'); else await t.say([['MAGS', "Not without asking. Come on."]]); }, { reach: 2.4 });
    t.goal(...(t.has('allowed') ? ['Go around by the fuel dock', 'X'] : t.has('harbor') ? ['Talk to Bram again', 'b'] : t.has('unit') ? ['Try the Harbormaster', 'G'] : t.has('bram') ? ['Ask the robots what they want', 'u'] : ['Find out what the strike is about', 'b']) as [string, string]);
    await t.until(() => t.has('gatedone'));
  },
};

/* The stacks. O and P go on the first four plates (with the two of you), W on the next three. M the medicine, R the cable reel, Z the gangway. */
const stack: PartDef = {
  id: 'c2stack', end: 'Z', chapter: 2, where: 'The Stacks', theme: 'dock', music: 'berth', rain: true,
  map: {
    rows: [
      '################################',
      '#CC..CC..CC..CC.#..............#',
      '#..............g#.u..........v.#',
      '#.p..q.....O....#..............#',
      '#..........P....G...CC...CC....#',
      '#.n..e..........#...CC...CC....#',
      '#..............h#..............#',
      '#CC.CC..CC..CCCC#..s..t....W.k.#',
      '#...............#...f..........#',
      '#.x..........y..#######H########',
      '#CC..CC...CC.CC.#..............#',
      '#...........D...#.A............#',
      '#CC..CC..CC..CC.#..........CC..#',
      '#...............#...CC.........#',
      '#.i..........j..#...CC......Z..#',
      '#CC..CC..CC..CC.#..............#',
      '#..S.......M..R.#....w...z.....#',
      '#...............#..............#',
      '################################',
    ],
    solid: 'CDAMRZ', gates: 'GH', blocks: [{ id: 'O' }, { id: 'P' }, { id: 'W' }],
  },
  props: { C: ['container', { each: true, long: 1 }], D: ['container', { each: true, long: 1 }], M: ['container', { each: true, long: 1 }], A: 'signpost', R: ['console', { text: 'ROW 9 POWER' }] },
  people: { Z: ['ODUYA', { face: -0.4 }] },
  try: { lvl: 11, xp: 100, kits: 3, text: 'A city of warm refrigerators' },
  help: (t) => (!t.has('med') ? 'There is a box with a light on it, right next to where you came in.' : !t.has('gate:c2stack:G') ? 'Four plates: two boxes and the two of you. If a box is stuck, there is a mark on the ground that puts it back.' : !t.has('plugged') ? 'The power for the row is next to the medicine, at the bottom.' : 'Three more plates on the other side: one box and the two of you.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.gate('pqne', 'G');
    t.gate('stf', 'H');
    t.box('O', 'g');
    t.box('P', 'h');
    t.box('W', 'k');
    await t.first(L.stack0);
    t.look('D', 'Read', L.stackDoor);
    t.look('A', 'Look', L.stackDale);
    t.prowl('stackA', 'xy', ['tagger', 'tagger'], { name: 'Priced to sell', who: 'TEO', text: "It put a sticker on my jacket. Nineteen ninety-nine. That's insulting.", music: 'thaw' });
    t.prowl('stackB', 'ij', ['tagger', 'drone', 'tagger'], { name: 'Everything must go', who: 'MAGS', text: "They're selling off a hospital's medicine by the pound.", music: 'thaw' });
    t.prowl('stackC', 'uv', ['icebreaker', 'tagger'], { name: 'Icebreaker', who: 'MAGS', text: "Cook it from the inside. That's the only way with those.", music: 'thaw', before: L.stackIce });
    t.prowl('stackD', 'wz', ['icebreaker', 'hound', 'hound'], { name: 'Row clearance', who: 'TEO', text: "Is that a ship? Mags, that's a ship. That's the ship.", music: 'thaw' });
    t.spot('M', 'Look', async () => {
      if (t.has('med')) return void (await t.say(t.has('plugged') ? [['TEO', "Four degrees. Look at it. Beautiful."]] : [['TEO', "Six degrees. Let's hurry, okay?"]]));
      await t.say(L.stackMed);
      await t.say(L.stackPlug);
      t.set('med');
      t.goal('Push both boxes onto the plates, and stand on the other two', 'O');
    });
    t.spot('R', 'Plug the row in', async () => {
      if (!t.has('med')) return void (await t.say([['MAGS', "It's dead. It's got nothing to feed."]]));
      if (!t.has('gate:c2stack:G')) return void (await t.say([['MAGS', "No ground yet. Boxes first."]]));
      if (!(await t.panel('reel', (done) => wires('Off a light pole', 'Get current to every box in the row. Tap a piece to turn it.', 211, 7, 4, 5, done)))) return;
      await t.say(L.stackOn);
      t.set('plugged');
      t.pay(3);
      t.goal('Get to Berth 40, on the other side', 'Z');
    }, { when: () => !t.has('plugged') });
    t.spot('Z', 'Talk', async () => {
      if (!t.has('plugged')) return void (await t.say([['TEO', "Wait. The medicine's still warm. Two minutes, Mags. Please."]]));
      await t.say(L.oduya1, { at: 'Z' });
      t.set('stackdone');
    });
    t.goal(...(t.has('plugged') ? ['Get to Berth 40, on the other side', 'Z'] : t.has('gate:c2stack:G') ? ['Plug the row in', 'R'] : t.has('med') ? ['Push both boxes onto the plates, and stand on the other two', 'O'] : ['One of the boxes has a light on it', 'M']) as [string, string]);
    t.zone('opened', () => t.has('gate:c2stack:G') && t.has('med'), async () => { if (!t.has('plugged')) t.goal('Go back and plug the row in', 'R'); });
    await t.until(() => t.has('stackdone'));
  },
};

const cust: PartDef = {
  id: 'c2cust', end: 'Y', chapter: 2, where: 'Customs', theme: 'hall', music: 'lecture',
  map: {
    rows: [
      '########################',
      '#KKKK.KKKK.KKKK.KKKKKKK#',
      '#......................#',
      '#..P.........Q.....L...#',
      '#........DDDDDDDD......#',
      '#......................#',
      '#K....c.c.c...........K#',
      '#K....................K#',
      '#..F..................K#',
      '#.....S.............Y..#',
      '#......................#',
      '########################',
    ],
    solid: 'KPQLDcF',
  },
  props: { K: 'shelf', P: 'plant', L: 'lamp', D: ['counter', { run: true, text: 'CUSTOMS', color: '#7d5a3c', top: '#c9b48a', band: '#2f5a44', screen: '#3f8a6a', ink: '#efe0b8' }], c: 'chair', F: ['board', { text: 'EMPLOYEES' }], Y: ['exit', { text: 'DOCK 14' }] },
  people: { Q: ['QUILL', { face: 0 }] },
  try: { lvl: 12, xp: 100, kits: 3, text: 'Eight cases, three stamps, one tired officer' },
  help: () => 'Officer Quill is behind the counter.',
  async play(t) {
    await t.open('S', Math.PI);
    t.look('K', 'Look', L.custPile);
    t.look('P', 'Look', L.custPlant);
    t.look('F', 'Look', L.custPhoto);
    t.spot('Q', 'Talk', async () => {
      await t.up('Q');
      if (t.has('stamped')) return void (await t.say([['QUILL', "Go. Before I find something wrong with it."]], { at: 'Q' }));
      if (!t.has('cust0')) {
        await t.say(L.cust0, { at: 'Q' });
        await t.fight('custA', { name: 'Repricing', foes: ['tagger', 'tagger', 'tagger'], who: 'TEO', text: "I got her stapler back.", music: 'thaw', before: L.custTagger });
        t.set('cust0'); t.pay(3);
        await t.say(L.cust1, { at: 'Q' });
      } else await t.say(L.custWait, { at: 'Q' });
      // six out of eight is as good as she was, her first week
      const fine = await t.panel('desk', (done) => desk(CASES, (i) => RULES[i], (marks) => done(marks.filter((m, i) => CASES[i].right.includes(m)).length >= 6)), { quit: false });
      await t.say(fine ? L.custGood : L.custBad, { at: 'Q' });
      if (fine) { t.set('goodhand'); t.pay(4); }
      await t.say(L.custStamp, { at: 'Q' });
      t.set('stamped');
      t.goal('Go and look at Dock 14', 'Y');
    }, { reach: 5 });
    t.spot('Y', 'Go', async () => { if (t.has('stamped')) t.set('custdone'); else await t.say([['MAGS', "Not without the stamp."]]); }, { reach: 2.4 });
    t.goal(...(t.has('stamped') ? ['Go and look at Dock 14', 'Y'] : ['Get the ship cleared', 'Q']) as [string, string]);
    await t.until(() => t.has('custdone'));
  },
};

/* Dock 14. J M T E are breakers, O the box, V the committee's screen, K the winch house of number eleven. */
const d14: PartDef = {
  id: 'c2d14', end: 'K', chapter: 2, where: 'Dock 14', theme: 'dock', music: 'berth', rain: true,
  map: {
    rows: [
      '##############################',
      '#........#..........#........#',
      '#..B.....#...V......#..K.....#',
      '#........a.....v....G........#',
      '#..CC....#..CC..p...#....CC..#',
      '#........#......q..n#........#',
      '#....E...#..O.......#..Q.....#',
      '#........#.........h#........#',
      '###c##########d###############',
      '#........#..........#........#',
      '#..CC....#....CC....#..CC....#',
      '#........b..........f........#',
      '#..J.....#..M.......#..T...l.#',
      '#...y.z..#..........#........#',
      '#..S.....#..A.......#..D.....#',
      '#........#.i.....x..#........#',
      '##############################',
    ],
    solid: 'BVKCEQJMTyzAD', gates: 'abcdfG', blocks: [{ id: 'O' }],
  },
  props: { C: ['container', { each: true, long: 1 }], B: 'bollard', V: ['screen', { text: 'MOTION 1' }], K: ['console', { text: 'NUMBER ELEVEN' }], Q: 'crane', A: 'bollard', D: 'table' },
  people: { y: ['HOOK', { face: 0.4 }], z: ['LINE', { face: -0.4 }] },
  try: { lvl: 12, xp: 100, kits: 3, text: 'Why number eleven pulls to the left' },
  help: (t) => (t.has('gate:c2d14:G') ? 'The winch house is in the top right corner.' : 'The letters on a breaker are the fences it switches. After that, three plates: the box holds one, and each of you takes one.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.fence('abcdf', 'abcdf');
    t.breaker('J', 'c');
    t.breaker('M', 'bcf');
    t.breaker('T', 'ad');
    t.breaker('E', 'b');
    t.gate('pqn', 'G');
    t.box('O', 'h');
    await t.first(L.d14);
    t.look('y', 'Talk', [['HOOK', "We're still not here."]]);
    t.look('A', 'Look', L.d14Bird);
    t.look('D', 'Look', L.d14Cans);
    t.zoneAt('doortalk', 'i', async () => { if (!t.has('doortalk')) { await t.say(L.d14Door); t.set('doortalk'); } }, 2);
    t.spot('V', 'Read', async () => {
      await t.say(L.d14Vote);
      if (t.has('d14A')) return;
      await t.fight('d14A', { name: 'Clearance crew', foes: ['lockjaw', 'drone', 'tagger'], who: 'TEO', text: "One member would like more information. Well, tough shit.", music: 'thaw', before: L.d14Fight });
      t.set('d14A'); t.pay(4);
    }, { reach: 3.2 });
    t.prowl('d14B', 'xi', ['tagger', 'tagger'], { name: 'Night pricing', who: 'MAGS', text: "Nobody's pricing anything on this dock. Not here.", music: 'thaw' });
    t.prowl('d14C', 'l', ['icebreaker'], { name: 'Icebreaker', who: 'TEO', text: 'It was just standing there in the dark. Like it was waiting for a bus.', music: 'thaw' });
    t.spot('K', 'Open the winch house', async () => {
      if (!t.has('d14Crane')) { await t.say(L.d14Crane); t.set('d14Crane'); }
      if (!(await t.panel('tick', (done) => tuner('Under the hum', 'Slide each dial until its bar turns green. Mags is listening for the tick.', [77, 29, 58], done)))) return;
      await t.say(L.d14Shim);
      await t.say(L.d14Done);
      t.set('shim');
    });
    t.goal('Get to the winch house of number eleven', 'K');
    await t.until(() => t.has('shim'));
  },
};

/* The Harbormaster's office. M the front desk, F the locked door, O a filing cabinet, T the round table. */
const office: PartDef = {
  id: 'c2office', end: 'T', chapter: 2, where: 'The Harbormaster’s Office', theme: 'hall', music: 'lecture',
  map: {
    rows: [
      '#############################',
      '#KKKK.KKKK#............#KKKK#',
      '#.........#............#....#',
      '#..M......F...u......w.G..T.#',
      '#.........#............#....#',
      '#.P....N..#..p...q.....#..V.#',
      '#.........#......O..n..#....#',
      '#.A.......#............#.R..#',
      '#....S....#..C.......h.#....#',
      '#.........#............#....#',
      '#############################',
    ],
    solid: 'KMPNTVCAR', gates: 'FG', blocks: [{ id: 'O' }],
  },
  props: { K: 'shelf', M: ['console', { white: true, text: 'RECEPTION' }], P: 'plant', N: ['phone', {}], A: ['board', { text: 'EMPLOYEE OF THE MONTH' }], C: 'shelf', T: ['table', {}], V: ['screen', { text: 'YES' }], R: 'plant' },
  try: { lvl: 13, xp: 50, kits: 3, text: 'It never says no. Find the question where yes is what you want' },
  help: (t) => (!t.has('hinges') ? 'It can’t say no. Ask it something where yes, or "not at all", helps you.' : !t.has('gate:c2office:G') ? 'Three pads: the cabinet of yeses holds one, and each of you takes one.' : 'The round table is in the room on the right.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.door('F');
    if (t.has('hinges')) t.unlock('F');
    t.gate('pqn', 'G');
    t.box('O', 'h');
    await t.first(L.off0);
    t.look('N', 'Look', L.offNumbers);
    t.look('A', 'Look', L.offPlaque);
    t.look('V', 'Look', L.offView);
    t.look('C', 'Open', L.offFiles);
    t.spot('M', 'Talk', async () => {
      if (t.has('hinges')) return void (await t.say([['HARBOR', "Good evening! You took the door off. We think that's great."]]));
      await t.say(L.offDesk);
      const Q: [string, readonly Line[]][] = [['"Please open the door."', L.offAsk0], ['"When will the door be open?"', L.offAsk1], ['"Would you mind if I took the hinges off?"', L.offAsk2]];
      for (let n = 0; !t.has('hinges'); n++) {
        const left = Q.filter((_q, i) => !t.has(`off${i}`));
        const k = await t.choose(`offq${n}`, 'It agrees with everything and does nothing. What does Teo ask?', left.map(([q]) => q));
        await t.say(left[k][1]);
        const i = Q.indexOf(left[k]);
        if (i === 2) t.set('hinges'); else t.set(`off${i}`);
      }
      t.unlock('F');
      t.goal('Get into the boardroom', 'T');
    });
    t.prowl('offA', 'uw', ['badge', 'drone'], { name: 'Office hours', who: 'TEO', text: "It asked if I had an appointment. While it was hitting me.", music: 'thaw' });
    t.spot('T', 'Sit down', async () => {
      if (!t.has('board')) { await t.say(L.offBoard); t.set('board'); }
      const who = ['Chair', 'Treasurer', 'Safety', 'Legal', 'Weather', 'Morale', 'Minutes', 'The New One'];
      if (!(await t.panel('votes', (done) => votes([0, 2, 3, 6], who, done)))) return;
      await t.say(L.offWon);
      await t.fight('offB', { name: 'Approved security', foes: ['badge', 'lockjaw'], who: 'MAGS', text: "First thing it ever got done, and it's this.", music: 'thaw', before: L.offGuard });
      t.pay(4);
      await t.say(L.offOut);
      t.set('power');
    }, { reach: 3 });
    t.goal(...(t.has('hinges') ? ['Get into the boardroom', 'T'] : ['Talk to the front desk', 'M']) as [string, string]);
    await t.until(() => t.has('power'));
  },
};

const meet: PartDef = {
  id: 'c2meet', end: 'X', chapter: 2, where: 'The Two Picket Lines', theme: 'dock', music: 'berth', rain: true,
  map: { rows: GATE, solid: 'CbuhlxyzGVvTMKLBs' }, props: gateProps, people: gatePeople,
  try: { lvl: 13, xp: 100, kits: 3, text: 'Get them to stand in the middle' },
  help: (t) => (t.has('strikeset') ? 'The crane house is up past the fuel dock, on the right.' : 'Bram on the left, Unit 7 on the right, and then everybody in the middle.'),
  async play(t) {
    await t.open('S', Math.PI);
    // Bram on one side, Unit 7 and its two friends on the other, and the two of you in between
    const circle = (): void => { t.move('BRAM', 'n', 0.5); t.move('UNIT7', 'w', -0.5); t.move('HOOK', 'p', -0.7); t.move('LINE', 'q', -0.7); t.move('DOCKER1', 'r', 0.7); };
    if (t.has('strikeset')) circle();
    t.look('x', 'Talk', [['DOCKER0', "She brought the soup early. One of them held the ladle for her. I don't know what to do with that."]]);
    t.look('y', 'Talk', [['DOCKER1', "That little one asked me how I got number eleven to come back straight. Nobody's asked me that in two years. I talked for half an hour."]]);
    t.look('z', 'Talk', [['DOCKER2', "If they go to a clean copy tomorrow, does it hurt? I never thought about it before tonight."]]);
    t.spot('b', 'Ask him to come', async () => { await t.say([['MAGS', "Come stand in the middle with me."], ['BRAM', "Why?"], ['MAGS', "Because I'm asking you."], ['BRAM', "...Give me a minute."]], { at: 'b' }); t.set('askB'); t.goal(t.has('askU') ? 'Everybody in the middle' : 'Ask Unit 7 to come', t.has('askU') ? 'm' : 'u'); }, { when: () => !t.has('askB') });
    t.spot('u', 'Ask it to come', async () => { await t.say([['TEO', "Seven, can you bring everybody over to the middle?"], ['UNIT7', "Which part of the middle?"], ['TEO', "Just the general middle."], ['HOOK', "I'll measure it."]], { at: 'u' }); t.set('askU'); t.goal(t.has('askB') ? 'Everybody in the middle' : 'Ask Bram to come', t.has('askB') ? 'm' : 'b'); }, { when: () => !t.has('askU') });
    t.spot('m', 'Start talking', async () => {
      circle();
      await t.say(L.meet0, { at: 'm' });
      if (!t.has('meetA')) {
        await t.fight('meetA', { name: 'Harbormaster’s helpers', foes: ['icebreaker', 'tagger', 'badge'], who: 'BRAM', text: "Did that forklift just hit it with a cone?", music: 'thaw', before: [['HARBOR', "How wonderful, everyone together! I've sent some colleagues to help you stand somewhere else."]] });
        t.set('meetA'); t.pay(4);
      }
      await t.say(L.bramStory, { at: 'm' });
      await t.say(L.unitGlove, { at: 'm' });
      await t.say(L.meetShim, { at: 'm' });
      await t.say(L.meetArg, { at: 'm' });
      const k = await t.choose('strike', 'It is ten past three. Mags and Teo want different things, and there is no time for both.', ['Mags: End the Sunday wipe first. Then ask them for help.', 'Teo: Ask them to load the ship now, as a favor.']);
      await t.say(k === 0 ? L.meetSunday : L.meetAsk, { at: 'm' });
      if (k === 1) await t.say([['TEO', "They're lifting it. Look at that. They're all lifting it."], ['MAGS', "I'm going up to that crane house. You coming, or are you going to stand there?"], ['TEO', "I'm coming. I'm coming."]]);
      t.set('strikeset');
      t.goal('Go up to the crane house', 'X');
    }, { when: () => t.has('askB') && t.has('askU') && !t.has('strikeset'), reach: 3 });
    t.spot('X', 'Go up', async () => { t.set('meetdone'); }, { when: () => t.has('strikeset'), reach: 2.4 });
    t.goal(...(t.has('strikeset') ? ['Go up to the crane house', 'X'] : t.has('askB') && t.has('askU') ? ['Everybody in the middle', 'm'] : ['Get both sides to stand in the middle', t.has('askB') ? 'u' : 'b']) as [string, string]);
    await t.until(() => t.has('meetdone'));
  },
};

/* The crane house. a d f are water, b c e g doors of ice. A to E are valves. */
const crane: PartDef = {
  id: 'c2crane', end: 'R', chapter: 2, where: 'Number Eleven', theme: 'ship', music: 'berth',
  map: {
    rows: [
      '###############################',
      '#.........#.........#.........#',
      '#.K.......#..T...K..#..K...R..#',
      '#.........d.........f.........#',
      '#...D.....d....x....f.........#',
      '#.........d.........f......y..#',
      '#.K.......#...E.....#.........#',
      '#.........#.........#.........#',
      '####c##########e#########g#####',
      '#.........#.........#.........#',
      '#.K...A...#.........#...C..K..#',
      '#.........a.........b.........#',
      '#.........a....m....b.........#',
      '#.........a.........b....W....#',
      '#.S.......#..B......#.........#',
      '#.........#.........#.........#',
      '###############################',
    ],
    solid: 'KRTABCDEW', gates: 'abcdefg',
  },
  props: { K: 'crate', T: 'pipes', R: ['cabinet', { text: 'WEEKLY RESTORE' }], W: ['screen', { text: 'BAY VIEW' }] },
  try: { lvl: 14, xp: 50, kits: 3, text: 'Water, ice, and the box that wipes them every Sunday' },
  help: () => 'The letters on a valve are what it changes. Water freezes and you can walk on it. Ice doors melt and you can walk through.',
  async play(t) {
    await t.open('S', Math.PI);
    t.ice('adf', 'bceg', 'abcdefg');
    t.breaker('A', 'a');
    t.breaker('B', 'bd');
    t.breaker('C', 'e');
    t.breaker('D', 'def');
    t.breaker('E', 'bc');
    await t.first(L.crane0);
    t.look('W', 'Look', () => (t.has('fedhospital') ? L.craneView : [['TEO', "You can see the whole bay from up here. There's the hospital. It's lit up."], ['MAGS', "On a borrowed plug."], ['TEO', "We'll go back."], ['MAGS', "Yeah."]]));
    t.zoneAt('swarmtalk', 'm', async () => {
      if (t.has('craneA')) return;
      await t.say(L.craneSwarm);
      await t.fight('craneA', { name: 'Maintenance', foes: ['reefer', 'reefer', 'reefer'], who: 'TEO', text: "I feel bad. They were just trying to keep us fresh.", music: 'thaw' });
      t.set('craneA'); t.pay(3);
    }, 2);
    t.zoneAt('swarm2', 'x', async () => {
      if (t.has('craneB')) return;
      await t.fight('craneB', { name: 'More Maintenance', foes: ['reefer', 'icebreaker', 'reefer'], who: 'MAGS', text: 'That big one was a plough. What is a plough doing up a crane?', music: 'thaw', before: [['INES', "There's a larger one coming up behind them. I think it's their supervisor."]] });
      t.set('craneB'); t.pay(3);
    }, 2);
    t.spot('R', 'Open it', async () => {
      await t.say(L.craneServer);
      if (!(await t.panel('restore', (done) => wires('Turn it around', 'Send nineteen memories back where they came from. Tap a piece to turn it.', 733, 7, 4, 5, done)))) return void (await t.say([['TEO', "Hang on. I had it. Let me look again."]]));
      await t.say(t.has('strike=1') ? L.craneDone2 : L.craneDone);
      t.set('sunday');
    });
    t.goal('Find the restore server', 'R');
    await t.until(() => t.has('sunday'));
  },
};

/* The Patience. Nine rooms. a b f g l are water, c d e h i j doors of ice. */
const ship: PartDef = {
  id: 'c2ship', end: 'Z', chapter: 2, where: 'The Patience', theme: 'ship', music: 'sable',
  map: {
    rows: [
      '###############################',
      '#.........#.........#.........#',
      '#..S...o..a....A....b...B..K..#',
      '#.........a.........b.........#',
      '#.G..L..J.#..K....M.#....u....#',
      '#.........#.........#.........#',
      '####c##########d#########e#####',
      '#.........#.........#.........#',
      '#..C......f....D....g....E....#',
      '#.........f.........g.........#',
      '#.K....P..#..x....y.#...Q..K..#',
      '#.........#.........#.........#',
      '####h##########i#########j#####',
      '#.........#.........#.........#',
      '#..F.K....#....R....l....H....#',
      '#.........#.........l.........#',
      '#....v....#..K......#....Z..K.#',
      '#.........#.........#.........#',
      '###############################',
    ],
    solid: 'oAJKGLMBCDEFHPQRZ', gates: 'abcdefghijl',
  },
  props: { K: 'barrel', G: ['signpost', { text: 'GIRAFFE', w: 0.9, h: 0.6 }], L: ['desk', {}], M: 'ice', P: 'crate', Q: 'ice', R: ['cabinet', { paint: '#e8ecef', text: 'MEDICINE' }], Z: ['hatch', { text: 'HOLD 3' }] },
  people: { o: ['ODUYA', { face: 0.2 }] },
  try: { lvl: 14, xp: 50, kits: 3, text: 'Nine cold rooms and a photo of half a giraffe' },
  help: () => 'The hatch to Hold 3 is in the bottom right corner. Water freezes and ice doors melt, but one valve often does both.',
  async play(t) {
    await t.open('S', Math.PI / 2);
    t.ice('abfgl', 'cdehij', 'abcdefghijl');
    t.breaker('A', 'eghl');
    t.breaker('B', 'gh');
    t.breaker('C', 'f');
    t.breaker('D', 'd');
    t.breaker('E', 'ghi');
    t.breaker('F', 'ceg');
    t.breaker('H', 'fgjl');
    t.breaker('J', 'c');
    await t.first(L.ship0);
    t.look('o', 'Talk', L.shipCook);
    t.look('G', 'Look', L.shipGiraffe);
    t.look('L', 'Read', L.shipLog);
    t.look('R', 'Look', L.shipMeds);
    t.look('M', 'Look', L.memo3);
    t.prowl('shipA', 'xy', ['reefer', 'reefer'], { name: 'Ship’s Maintenance', who: 'TEO', text: 'She BUILT these? She built these. Out of fridges.', music: 'thaw', before: L.shipSwarm });
    t.zoneAt('shipB', 'u', async () => {
      if (t.has('shipBdone')) return;
      await t.fight('shipB', { name: 'Stowaways', foes: ['drone', 'badge', 'drone'], who: 'INES', text: "Those weren't hers. Those were the port's. They're already looking for the ship.", music: 'thaw', before: [['ELEVEN', "Good morning. I'm only here to look around. Please go on with what you were doing."]] });
      t.set('shipBdone'); t.pay(3);
    }, 2);
    t.spot('Z', 'Climb down', async () => { t.set('shipdone'); }, { reach: 2.6 });
    t.goal('Find a way down to Hold 3', 'Z');
    await t.until(() => t.has('shipdone'));
  },
};

/* Hold 3. X Xiaomeng, T her machine, v the video, A and B the two valves Oduya keeps closing. */
const hold: PartDef = {
  id: 'c2hold', end: 'T', chapter: 2, where: 'Hold 3', theme: 'ship', music: 'sable',
  map: {
    rows: [
      '##########################',
      '#rrrrrrr.rrrrrr#....A....#',
      '#..............#.........#',
      '#..X...T.......a.........#',
      '#..............a...i...j.#',
      '#....v.........#.........#',
      '#rrrr..rrrrrrrr####b######',
      '#..............#.........#',
      '#..S...........c...B.....#',
      '#..............c.........#',
      '#.K..K...D...K.#....K..K.#',
      '##########################',
    ],
    solid: 'rAXTvBKD', gates: 'abc',
  },
  props: { r: ['rack', { dark: true }], T: ['console', { text: 'IT CAN GUESS' }], v: ['monitor', {}], K: 'crate' },
  people: { X: ['XIAOMENG', { face: 0.5 }] },
  try: { lvl: 15, xp: 50, kits: 3, text: 'Two thousand chips, one model, no snacks' },
  help: (t) => (t.has('xiao') ? (t.has('coldA') && t.has('coldB') ? 'Her machine is ready. It is the screen next to her.' : 'The two valves are in the rooms on the right.') : 'Talk to Xiaomeng.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.ice('a', 'bc', 'abc');
    const cold = (id: string) => async (): Promise<void> => { if (!t.has('xiao') || t.has(id)) return; t.set(id); if (t.has('coldA') && t.has('coldB')) { await t.say([['XIAOMENG', "That's it! That's perfect! I can see my breath! Come back!"]]); t.goal('Help Xiaomeng listen to the log', 'T'); } else await t.say([['XIAOMENG', "Better! One more! The other room!"]]); };
    t.breaker('D', 'c');
    t.breaker('A', 'ab', { then: cold('coldA') });
    t.breaker('B', 'ab', { then: cold('coldB') });
    t.look('v', 'Watch', L.liang);
    t.spot('X', 'Talk', async () => {
      if (t.has('xiao')) return void (await t.say([['XIAOMENG', "Did you turn the valves? Is there more soup?"]], { at: 'X' }));
      await t.say(L.xiao1, { at: 'X' });
      await t.say(L.xiao2, { at: 'X' });
      t.set('xiao');
      t.goal('Open both valves in the back rooms', 'A');
    });
    t.prowl('holdA', 'ij', ['reefer', 'reefer', 'reefer'], { name: 'Her Maintenance', who: 'XIAOMENG', text: 'You broke Snowball? That was Snowball! ...It’s okay. I can fix Snowball.', music: 'thaw' });
    t.spot('T', 'Listen', async () => {
      if (!t.has('coldA') || !t.has('coldB')) return void (await t.say([['XIAOMENG', "Not yet, not yet! It's too warm, it's just making up recipes."]]));
      if (!(await t.panel('listen', (done) => tuner('Two grandmothers', 'Eleven’s log is noise until the old model finds something it knows. Slide each dial until its bar turns green.', [64, 18, 82, 37], done)))) return;
      await t.say(L.read0, { at: 'X' });
      await t.say(L.read1, { at: 'X' });
      t.set('holddone');
    });
    t.goal(...(t.has('coldA') && t.has('coldB') ? ['Help Xiaomeng listen to the log', 'T'] : t.has('xiao') ? ['Open both valves in the back rooms', t.has('coldA') ? 'B' : 'A'] : ['Meet the guest', 'X']) as [string, string]);
    await t.until(() => t.has('holddone'));
  },
};

const raid: PartDef = {
  id: 'c2raid', end: 'Z', chapter: 2, where: 'Casting Off', theme: 'dock', music: 'berth', rain: true,
  map: {
    rows: [
      '############################',
      '#CC..CC..CC..CC..CC..CC..K.#',
      '#..........................#',
      '#...b..u............l......#',
      '#....................z.....#',
      '#..........................#',
      '#..L...n...........N....L..#',
      '#..........................#',
      '#.............S............#',
      '#............o..x..........#',
      '#............ZZZ...........#',
      '############################',
    ],
    solid: 'CKLnNbulzoxZ',
  },
  props: { C: ['container', { each: true, long: 1 }], K: 'crate', L: 'lamp', n: 'bollard', N: 'bollard', Z: 'crate' },
  people: { b: ['BRAM', { face: 0.6 }], u: ['UNIT7', { face: 0.3 }], l: ['LINE', { face: -0.4 }], z: ['DOCKER2', { face: -0.6 }], o: ['ODUYA', { face: 2.8 }] },
  try: { lvl: 15, xp: 50, kits: 3, text: 'Two ropes, eight voices, ten minutes' },
  help: () => 'The two ropes are tied to the iron posts, left and right.',
  async play(t) {
    await t.open('S', Math.PI);
    await t.first(L.raid0);
    const early = t.has('strike=1');
    const left = (): void => { if (t.has('bow') && t.has('stern')) t.goal('Get to the gangway', 'o'); else t.goal('Cast off the ropes', t.has('bow') ? 'N' : 'n'); };
    t.look('b', 'Talk', [['BRAM', "I've been out nine days, and this is the most work I've done in a year. Go get that rope."]]);
    t.look('u', 'Talk', () => (early ? [['UNIT7', "Your ship is loaded. As a favor. I didn't write it down."]] : [['UNIT7', "I remembered number eleven. I remembered it before it pulled."]]));
    t.spot('n', 'Cast off', async () => {
      if (!t.has('raidA')) { await t.fight('raidA', { name: 'Early inspection', foes: early ? ['tagger', 'badge'] : ['tagger', 'icebreaker', 'tagger'], who: 'BRAM', text: "Nobody inspects my dock before five.", music: 'thaw' }); t.set('raidA'); t.pay(3); }
      await t.say(L.raidLine1);
      t.set('bow'); left();
    }, { when: () => !t.has('bow') });
    t.spot('N', 'Cast off', async () => {
      if (!t.has('raidB')) { await t.fight('raidB', { name: 'Right of way', foes: early ? ['icebreaker', 'badge', 'icebreaker'] : ['icebreaker', 'badge'], who: 'UNIT7', text: early ? "I'm sorry. I missed one. I leaned, and it doesn't lean any more." : "I hit it with the crane! On purpose! It went straight!", music: 'thaw' }); t.set('raidB'); t.pay(3); }
      await t.say(L.raidLine2);
      t.set('stern'); left();
    }, { when: () => !t.has('stern') });
    t.spot('o', 'Go aboard', async () => {
      if (!t.has('bow') || !t.has('stern')) return void (await t.say([['ODUYA', "The ropes first, please. A ship that leaves with her ropes on takes the dock along."]], { at: 'o' }));
      if (!t.has('octet')) { await t.fight('c2boss', { name: 'OCTET', foes: ['octet'], who: 'TEO', text: "I think it finally made up its mind.", music: 'octet', before: L.octet0 }); t.set('octet'); t.pay(8); }
      await t.say(L.octetDone);
      t.person('x', 'XIAOMENG', { face: 2.8 });
      await t.say(L.burn, { at: 'x' });
      const s = t.s;
      s.dark.classList.add('on');
      await s.wait(1.4);
      s.dark.classList.remove('on');
      const truck: Line[] = t.has('frontgate=0') ? [['ODUYA', "Five degrees. We will be in Antioch by noon, and there is a truck. The driver is called Otis. He says to tell you that he owes you for a duck."]] : [];
      await t.say(L.end0.flatMap((l) => (truck.length && l[1].startsWith('Five degrees') ? truck : [l])), { at: 'x' });
      if (early) await t.say(L.end0ask, { at: 'x' });
      t.set('raiddone');
    });
    left();
    await t.until(() => t.has('raiddone'));
  },
};
export const CH2: PartDef[] = [gate, stack, cust, d14, office, meet, crane, ship, hold, raid];
