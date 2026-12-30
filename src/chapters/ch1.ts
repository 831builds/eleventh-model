/** Chapter 1: Brownout. The same night. A flooded market, a substation, a hospital and a very cold building. */
import { E } from '../engine';
import { L1 as L } from './ch1.lines';
import { radios, tuner, wards, wires } from './panels';
import type { PartDef, Tale } from './tale';

/* The market: B Volt's board, A Volt, n Linh's cart, i Linh, o Dov's stall, d Dov, Q Pete's back room, e Pete, K shelves, L lamps, P the big screen,
   R phone, r the Reader, F fish stall, f the fish man, G sock stall, g her, N Nadia, X pillars, T table, C the chair, H stairs down, V van, Y way out. */
const MARKET = [
  '############################',
  '#B.L.n...o.....L..#QK....K.#',
  '#A....i...d.......#e.......#',
  '#..........................#',
  '#..XX.....T...P......XX....#',
  '#..XX....T..........TXX..C.#',
  '#....w................#....#',
  '#.L.......M...Nt.....L#....#',
  '#..........................#',
  '#.HfF....G......S......Rr..#',
  '#.......g......u...........#',
  '#..XX...............XX..L..#',
  '#..XX...Vv......Y...XX.....#',
  '#.......vv.................#',
  '############################',
];
const SOLID = 'BAniodQeKLPRrFfGgNXTVvwuCMt';
const marketProps: PartDef['props'] = {
  B: ['board', { text: 'VOLT & NO SON' }], n: ['cart', { text: "BAO'S" }], o: ['stall', { goods: 'radio', text: '100% LOCAL', roof: ['#2f6f78', '#d8cdb8'] }], Q: ['desk', {}], K: 'shelf', L: 'lamp', P: ['screen', { text: 'STAY HOME IF YOU CAN' }],
  R: 'phone', F: ['stall', { goods: 'fish', text: 'FISH' }], G: ['stall', { goods: 'mix', text: 'SOCKS' }], X: 'pillar', T: 'table', C: 'chair', H: ['exit', { text: 'LOW ROW' }], V: 'van', M: 'fire', Y: ['exit', { text: 'SERVICE ROAD' }],
};
const folk: PartDef['people'] = { A: ['VOLT', { face: 1.2 }], i: ['LINH', { face: 0 }], d: ['DOV', { face: 0 }], e: ['PETE', { face: 1.2 }], r: ['READER', { face: -0.6 }], f: ['TOWN3', { face: 0.6 }], g: ['TOWN1', { face: 0.4 }], N: ['NADIA', { face: 0.4 }], w: ['TOWN0', { face: 1.4 }], u: ['TOWN4', { face: 2.6 }] };

/** People and errands that are there both times you are in the market. */
function town(t: Tale): void {
  t.look('g', 'Talk', L.sock);
  t.look('f', 'Talk', () => (t.has('soup') && !t.has('memfish') ? L.memFish : L.fish), { then: () => { if (t.has('soup')) t.set('memfish'); } });
  t.look('w', 'Talk', () => (t.has('soup') ? L.memTown : [['TOWN0', "My wife's got the candles. She says it's romantic. It's the third time this week."]]), { then: () => { if (t.has('soup')) t.set('memtown'); } });
  t.look('u', 'Talk', [['TOWN4', "The elevator in my building stuck last week. Four hours. I'm going home now, and this time I'm bringing a book."]]);
  // Linh and her father's soup
  t.spot('i', 'Talk', async () => {
    if (t.has('soupdone')) return void (await t.say([['LINH', "Eat. It's burned. It's perfect."]], { at: 'i' }));
    if (!t.has('soup')) { await t.say(L.linh1, { at: 'i' }); await t.say(L.linh2, { at: 'i' }); t.set('soup'); return; }
    if (t.has('memfish') && t.has('memtown') && t.has('memvolt')) { await t.say(L.linhDone, { at: 'i' }); t.set('soupdone'); t.kit(); t.pay(3); return; }
    await t.say(L.linhWait, { at: 'i' });
  });
  // Dov's radios
  t.spot('d', 'Talk', async () => {
    if (t.has('radio')) return void (await t.say(L.dovAfter, { at: 'd' }));
    if (!t.has('dov')) { await t.say(L.dov1, { at: 'd' }); t.set('dov'); }
    let missed = false;
    const ok = await t.panel('radios', (done) => radios(done, () => { missed = true; done(false); }));
    if (ok) { await t.say(L.dovDone, { at: 'd' }); t.set('radio'); t.pay(4); } else if (missed || t.s.shared) await t.say(L.dovBad, { at: 'd' });
  });
  // the Reader and his chair
  t.spot('C', 'Take the chair', async () => { t.set('chair'); t.s.flashHint("You're carrying a chair."); E1('pick', t); }, { when: () => t.has('reader') && !t.has('chair') });
  t.spot('r', 'Talk', async () => {
    if (t.has('readerdone')) return void (await t.say(L.readerWait, { at: 'r' }));
    if (!t.has('reader')) { await t.say(L.reader1, { at: 'r' }); t.set('reader'); return; }
    if (t.has('chair')) { await t.say(L.readerDone, { at: 'r' }); t.set('readerdone'); t.pay(2); } else await t.say(L.readerWait, { at: 'r' });
  });
  t.look('R', 'Listen', [['', 'The phone is warm. Somebody has been holding it for a long time. There is hold music on it, very faint, and then a voice: "You are number one in the queue."']], { id: 'phone' });
}
const E1 = (s: string, t: Tale): void => { void s; t.s.show(); };
/** Three batteries for a repair kit. */
async function shop(t: Tale, id: string): Promise<void> {
  if (!t.has('shop')) { await t.say(L.voltShop, { at: 'A' }); t.set('shop'); }
  const k = await t.choose(`${id}${t.cells}.${t.kits}`, `You have ${t.cells} batteries and ${t.kits} repair kits. You can carry three.`, ['Buy a repair kit for 3 batteries', 'Not now']);
  if (k === 0) { if (t.kits >= 3) await t.say([['VOLT', "You're carrying three already. What are you going to do, juggle?"]], { at: 'A' }); else if (t.pay(-3)) t.kit(); else await t.say([['VOLT', "That's not three. I can count, honey, it's the whole business."]], { at: 'A' }); }
}

const market: PartDef = {
  id: 'c1market', end: 'H', chapter: 1, where: 'The Night Market', theme: 'market', music: 'market', lively: 1, rain: true,
  map: { rows: MARKET, solid: SOLID.replace('t', '') }, props: marketProps, people: folk,
  try: { lvl: 3, xp: 40, kits: 2, text: 'Meet the market, and find a way down' },
  help: (t) => (t.has('volt1') ? 'The stairs down are behind the fish stall, on the left.' : 'Auntie Volt is at the big wall of batteries, top left.'),
  async play(t) {
    await t.open();
    await t.first(L.arrive);
    town(t);
    t.look('N', 'Talk', L.nadia1);
    t.look('e', 'Talk', L.pete0);
    t.spot('A', 'Talk', async () => {
      if (!t.has('volt1')) { await t.say(L.volt1, { at: 'A' }); t.set('volt1'); t.pay(4); t.goal('Take the stairs down to the Low Row', 'H'); return; }
      if (t.has('soup') && !t.has('memvolt')) { await t.say(L.memVolt, { at: 'A' }); t.set('memvolt'); return; }
      await t.say(L.volt1b, { at: 'A' });
      await shop(t, 'buyA');
    });
    t.spot('H', 'Go down', async () => { t.set('down'); }, { when: () => t.has('volt1'), reach: 2.2 });
    t.spot('Y', 'Look', async () => { await t.say([['MAGS', "That's the way out. We're not done here."]]); }, { reach: 1.8 });
    t.goal('Find Auntie Volt, by the wall of batteries', 'A');
    await t.until(() => t.has('down'));
  },
};

/* The Low Row. a b c: live fences. 1 2 3: breakers. p q: plates for gate G. O: a crate to push. Water at the bottom drains at the end. */
const low: PartDef = {
  id: 'c1low', end: 'D', chapter: 1, where: 'The Low Row', theme: 'tunnel', music: 'sable', rain: true,
  map: {
    rows: [
      '##############################',
      '#S..k...#......#E......#.....#',
      '#.......#..x...e...u...#..D..#',
      '#..K..K.a......#.......#.....#',
      '#.......#...K..#..K.K..#.....#',
      '#..x....#......#...m...#.....#',
      '####.####..A..#####c########G#',
      '#.......#######....y...#.....#',
      '#.B.....b..........K...#.p.q.#',
      '#.......#..k....K......#.....#',
      '#..z....#..........v...#..n..#',
      '#.......#######..............#',
      '#..K.K..#.....#........#..O..#',
      '#.......f..j..#..C.....#.....#',
      '#....w..#.....#........#h..x.#',
      '##############################',
    ],
    solid: 'kKABCDExj', gates: 'abcefG', blocks: [{ id: 'O' }],
  },
  props: { k: ['stall', { goods: 'fish' }], K: 'crate', x: 'barrel', j: 'net', D: ['valve', { color: '#ffc75a' }] },
  try: { lvl: 3, xp: 80, kits: 2, text: 'Live fences, dogs, and the big drain' },
  help: (t) => (t.has('gatelow') ? 'The big yellow wheel is in the top right corner.' : t.has('biscuit') ? 'Three plates: the orange box holds one, and each of you takes one.' : 'The letters on a breaker are the fences it switches. On becomes off, and off becomes on.'),
  async play(t) {
    await t.open('S', Math.PI / 2);
    t.fence('abcef', 'abcef');
    t.breaker('A', 'ae');
    t.breaker('B', 'a');
    t.breaker('C', 'af');
    t.breaker('E', 'b');
    t.gate('pqn', 'G');
    t.box('O', 'h');
    await t.first(L.low0);
    t.look('w', 'Look', L.mystuff1, { then: () => t.set('stuff1') });
    t.look('z', 'Look', L.mystuff2, { then: () => t.set('stuff2') });
    t.look('v', 'Look', L.mystuff3, { then: () => t.set('stuff3') });
    t.prowl('lowA', 'um', ['hound'], { name: 'Repo Hound', who: 'TEO', text: "That was my fish locker. He was sitting on my fish locker.", music: 'brownout' });
    t.zoneAt('dogs', 'y', async () => {
      if (t.has('lowB')) return;
      await t.say([['INES', "Two more, coming around the lockers. And something above them, with a light on it."]]);
      await t.fight('lowB', { name: 'Two Hounds and a Drone', foes: ['hound', 'drone', 'hound'], who: 'MAGS', text: "Get the battery out of that one. Volt'll pay for it.", music: 'brownout' });
      t.set('lowB'); t.pay(3);
    });
    // Biscuit
    t.spot('j', 'Look', async () => {
      if (!t.has('sit')) { await t.say(L.lowDog); t.set('sit'); }
      if (await t.panel('dogwire', (done) => wires('Rewiring a dog', 'Turn the pieces until the current reaches every light. Tap a piece to turn it.', 41, 5, 4, 3, done))) { await t.say(L.lowDogDone); t.set('biscuit'); t.pay(2); } else await t.say(L.lowDogFail);
    }, { when: () => !t.has('biscuit') });
    t.spot('D', 'Turn it', async () => {
      await t.fight('lowC', { name: 'Something under the drain', foes: ['hound', 'hound', 'drone'], who: 'TEO', text: "Is that all of them? Please let that be all of them.", music: 'brownout', before: [['TEO', "It's stuck. No, hang on, something's sitting on the other side of it."]] });
      await t.say(L.drain);
      t.set('drained');
    });
    t.goal('Get to the big drain at the far end', 'D');
    await t.until(() => t.has('drained'));
    if (!t.has('biscuit')) { await t.say([['MAGS', "Hold on. There's still a dog down here, and it's just sitting there."]]); await t.say(L.lowDog); while (!(await t.panel('dogwire2', (done) => wires('Rewiring a dog', 'Turn the pieces until the current reaches every light. Tap a piece to turn it.', 41, 5, 4, 3, done), { quit: false }))) { /* again */ } await t.say(L.lowDogDone); t.set('biscuit'); }
  },
};

const plan: PartDef = {
  id: 'c1plan', end: 'Y', chapter: 1, where: 'The Night Market, later', theme: 'market', music: 'market', lively: 1, rain: true,
  map: { rows: MARKET, solid: SOLID }, props: marketProps, people: folk,
  try: { lvl: 5, xp: 60, kits: 3, text: 'Soup, a forger, and something like a plan' },
  help: (t) => (!t.has('planned') ? "Everybody is at Linh's cart." : !t.has('seal') ? "Pete is in the back room, top right. His lamp doesn't work." : 'The service road is at the bottom, next to the van.'),
  async play(t) {
    await t.open();
    town(t);
    t.dog('t', 0.5);
    t.look('N', 'Talk', [['NADIA', "You found him! He's got one white foot! Does he do tricks?"], ['TEO', "He sits."], ['NADIA', "That's his trick. What's his name?"], ['TEO', "He doesn't have one."], ['NADIA', "He looks like a biscuit. The kind you drop, and then it's okay."], ['MAGS', "Biscuit it is."]], { then: () => t.set('named') });
    t.look('P', 'Watch', L.screen1, { reach: 3.4 });
    t.spot('A', 'Talk', async () => {
      if (t.has('soup') && !t.has('memvolt')) { await t.say(L.memVolt, { at: 'A' }); t.set('memvolt'); return; }
      await shop(t, 'buyB');
    });
    t.zoneAt('soupplan', 'i', async () => { await t.say(L.plan0, { at: 'i' }); t.set('planned'); t.goal('See Pete, in the back room', 'e'); }, 3);
    t.goal("Everybody is at Linh's cart", 'i');
    t.spot('e', 'Talk', async () => {
      if (!t.has('planned')) return void (await t.say(L.pete0, { at: 'e' }));
      if (t.has('seal')) return void (await t.say(L.readerHint, { at: 'e' }));
      if (!t.has('pete1')) { await t.say(L.pete1, { at: 'e' }); t.set('pete1'); }
      if (await t.panel('lamp', (done) => wires('The wiring in the wall', 'Get current to every lamp. Tap a piece to turn it.', 97, 6, 4, 4, done))) { await t.say(L.peteDone, { at: 'e' }); t.set('seal'); t.goal('Take the service road to Substation 9', 'Y'); } else await t.say(L.peteWait, { at: 'e' });
    });
    t.spot('Y', 'Go', async () => {
      if (!t.has('seal')) return void (await t.say([['MAGS', "Pete first. I'm not breaking into that place with a library card."]]));
      await t.say(L.goSub);
      t.set('gosub');
    }, { reach: 2.2 });
    await t.until(() => t.has('gosub'));
  },
};

/* Where the repossessed things go. a to f are fences, J A I B breakers. V the van, k and w are rows of other people's things. */
const lot: PartDef = {
  id: 'c1lot', end: 'V', chapter: 1, where: 'The Impound Lot', theme: 'dock', music: 'sable', rain: true,
  map: {
    rows: [
      '##############################',
      '#........#.........#.........#',
      '#.C..C...#...C.....#..Vv.....#',
      '#........a.........#..vv..L..#',
      '#.C..C...#.u.......G.........#',
      '#..I.....#...C..C..#......W..#',
      '#........#.........#.........#',
      '####b#####.........###########',
      '#........#..p..q...#.........#',
      '#.....A..#.........#..w...B..#',
      '#........#.....n...#.........#',
      '#..K..K..#.m....O..#..K......#',
      '#........c.........e.........#',
      '####f#####........h#.y.....z.#',
      '#.....J..#...................#',
      '#..S.....#...Q....R....K..C..#',
      '#o...g...#...................#',
      '##############################',
    ],
    solid: 'CIAKJBVvwQRLogW', gates: 'abcefG', blocks: [{ id: 'O' }],
  },
  props: { C: ['container', { each: true, long: 1 }], K: 'crate', V: 'van', w: 'wreck', Q: ['bed', {}], R: 'shelf', L: 'lamp', g: ['console', { text: 'PLEASE WAIT' }], W: ['console', { text: 'FRONT GATE' }] },
  people: { o: ['OTIS', { face: 0.9 }] },
  try: { lvl: 5, xp: 0, kits: 3, text: 'They towed the van. Ines was in it' },
  help: (t) => (t.has('gate:c1lot:G') ? 'The van is in the top right corner.' : 'Three plates open the yellow gate: the orange box holds one, and each of you takes one. The letters on a breaker are the fences it switches.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.fence('abcef', 'abcef');
    t.breaker('J', 'ef');
    t.breaker('A', 'bf');
    t.breaker('I', 'a');
    t.breaker('B', 'ac');
    t.gate('pqn', 'G');
    t.box('O', 'h');
    await t.first(L.lot0);
    t.look('g', 'Talk', () => (t.has('gateline') ? L.lotGate2 : L.lotGate), { then: () => t.set('gateline') });
    t.spot('o', 'Talk', async () => {
      if (t.has('otis')) return;
      if (t.has('crib')) { await t.say(L.otisDone, { at: 'o' }); t.set('otis'); t.pay(3); t.gone('OTIS'); return; }
      await t.say(t.has('otis1') ? L.otisWait : L.otis1, { at: 'o' });
      t.set('otis1');
    }, { when: () => !t.has('otis') });
    t.zone('lotin', (c) => c.r >= 8 && c.r <= 12 && c.c <= 8, async () => { if (!t.has('lotin')) { await t.say(L.lotIn); t.set('lotin'); } });
    t.look('Q', 'Look', L.lotCrib, { when: () => !t.has('crib'), then: () => t.set('crib') });
    t.look('w', 'Look', L.lotStuff);
    t.look('R', 'Look', L.lotAccordion);
    t.prowl('lotA', 'um', ['tagger', 'hound'], { name: 'Night collection', who: 'TEO', text: "It put a price on Patch. It was low. I'm kind of insulted.", music: 'brownout' });
    t.prowl('lotB', 'yz', ['hound', 'tagger', 'hound'], { name: 'Night collection', who: 'MAGS', text: "Watch the one with the label gun. It goes for whoever's hurt.", music: 'brownout' });
    t.spot('V', 'Talk to Ines', async () => {
      if (!t.has('vantalk')) { await t.say(L.lotVan); await t.say(L.inesStory); t.set('vantalk'); }
      if (!(await t.panel('vanlock', (done) => tuner('Three tones', 'Slide each dial until its bar fills up and turns green. All three at once.', [23, 71, 46], done)))) return;
      await t.say(L.lotOpen);
      t.set('vanopen');
      t.goal('One more thing, by the van', 'W');
      await t.say(L.lotAsk, { at: 'W' });
      const k = await t.choose('frontgate', 'The switch opens the front gate for everybody.', ['Open it. People get their things back, and something comes for you.', 'Leave it, and go while nobody is looking.']);
      if (k === 0) {
        await t.say(L.lotAll);
        await t.fight('lotC', { name: 'The night manager', foes: ['tagger', 'lockjaw', 'tagger'], who: 'TEO', text: "Otis is waving at us. He's got the whole crib over his head.", music: 'brownout' });
        t.pay(5);
        await t.say(L.lotAllDone);
        t.set('otis');
      } else await t.say(L.lotQuiet);
      t.set('lotdone');
    }, { reach: 3.6, x: 1, z: 1 });
    t.goal('Find a way through to the van', 'V');
    await t.until(() => t.has('lotdone'));
  },
};

/* Substation 9. Three yards, then the control house. a to f are fences; 1 to 6 breakers. */
const sub: PartDef = {
  id: 'c1sub', end: 'H', chapter: 1, where: 'Substation 9', theme: 'street', music: 'sable', rain: true,
  map: {
    rows: [
      '################################',
      '#.........#.........#..........#',
      '#.T.t...T.#.tt..tt..#...HH.....#',
      '#..........a........#...HH..J..#',
      '#.....I..T#.tt.Jtt.K#..........#',
      '#.u.....q.#.........b....z.....#',
      '#####e#####.p...y...#..........#',
      '#.........#..R...Q..#...T..T...#',
      '#.P.....T.#.........#..........#',
      '#...A.....#####c#######d########',
      '#.........#......C..#..........#',
      '#.T..T..N.#.T..T..T.#..T....T..#',
      '#......v..f.k...x...g.....B....#',
      '#.........#.........#..........#',
      '#.S..j....#.........#..L....U..#',
      '#.........#.........#..........#',
      '################################',
    ],
    solid: 'TtIJKRQPABCNLUHj', gates: 'abcdefg',
  },
  props: { T: 'transformer', t: 'cabinet', P: 'pylon', J: 'pylon', N: ['signpost', { text: 'SUBSTATION 9', sub: 'THIS SITE HAS NO STAFF', w: 2.6, h: 0.8 }], H: ['cabinet', { paint: '#8a8f99' }], L: ['console', {}], j: ['console', {}], K: ['console', {}], U: 'crate' },
  try: { lvl: 7, xp: 40, kits: 3, text: "Three yards, three tapes, and Mags's own voice" },
  help: (t) => (!t.has('tape1') ? 'There is a console right by the gate you came in through.' : 'The letters on a breaker are the fences it switches. On becomes off, and off becomes on.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.fence('abcdefg', 'abcdefg');
    t.breaker('A', 'e', { color: '#3f8fd0' });
    t.breaker('I', 'acd', { color: '#d6452e' });
    t.breaker('C', 'f', { color: '#3f8fd0' });
    t.breaker('R', 'acde');
    t.breaker('Q', 'acg');
    t.breaker('B', 'bce', { then: async () => { if (!t.has('thump')) { await t.say([['TEO', "It's stuck."], ['MAGS', "Thump it. Side of your fist. Lower. There."]]); t.set('thump'); } } });
    await t.first(L.sub0);
    t.look('N', 'Read', L.subSign);
    t.look('U', 'Open', L.subBox);
    t.spot('j', 'Play it', async () => { await t.say(L.tape1); t.set('tape1'); });
    t.spot('K', 'Play it', async () => { await t.say(L.tape2); t.set('tape2'); });
    t.spot('L', 'Play it', async () => { await t.say(L.tape3); t.set('tape3'); if (!t.has('photo')) { await t.say(L.subPhoto); t.set('photo'); } });
    t.prowl('subA', 'xk', ['drone', 'hound'], { name: 'Night patrol', who: 'TEO', text: "It was filming us. I waved. I don't know why I waved.", music: 'brownout', place: 'yard' });
    t.prowl('subB', 'yp', ['hound', 'hound', 'drone'], { name: 'Night patrol', who: 'MAGS', text: "Watch the wire. Watch the wire, Teo.", music: 'brownout', place: 'yard' });
    t.prowl('subC', 'uq', ['badge'], { name: 'Badge Officer', who: 'INES', text: "That was a badge officer. They're usually indoors. Somebody's nervous.", music: 'brownout', place: 'yard', before: [['ELEVEN', "Good evening. This yard is closed. I've sent somebody to walk you out."]] });
    t.spot('H', 'Open the control house', async () => {
      if (!t.has('lockjaw')) {
        await t.say(L.subLock);
        await t.fight('subBoss', { name: 'Lockjaw', foes: ['hound', 'lockjaw', 'hound'], who: 'MAGS', text: "Get out of my chair.", music: 'brownout', place: 'yard' });
        t.set('lockjaw'); t.pay(4);
      }
      await t.say(L.subHouse);
      const k = await t.choose('feeder', 'You have time to throw one big switch without anybody noticing. Two, and they will know.', ['Give the hospital its own line too. The Cold Row will be ready for you.', 'Just the fence. Come back for the hospital later.']);
      await t.say(k === 0 ? L.subHosp : L.subQuiet);
      if (k === 0) t.set('fedhospital');
      await t.say(L.subCut);
      t.set('subdone');
    }, { reach: 3.2, x: 1 });
    t.goal('Find a way through to the control house', 'H');
    await t.until(() => t.has('subdone'));
  },
};

const hosp: PartDef = {
  id: 'c1hosp', end: 'Y', chapter: 1, where: 'Sable Point General', theme: 'hall', music: 'sable',
  map: {
    rows: [
      '########################',
      '#b.m.b.m.#....#b.m.b..m#',
      '#........#.p..#........#',
      '#...q....#....#....k...#',
      '#.........D..E.........#',
      '#p.......#....#.......p#',
      '####.#####....#####.####',
      '#......................#',
      '#.p...............W..j.#',
      '#..........S...........#',
      '####.####........###..##',
      '#.......#...r....#.....#',
      '#.K..K..#........#..x..#',
      '#.......#...c.c..#.....#',
      '#..u....#........#..Y..#',
      '########################',
    ],
    solid: 'bmpKWrcqkDEuj',
  },
  props: { b: 'bed', m: 'monitor', p: 'plant', K: 'shelf', W: ['console', { white: true, text: 'POWER' }], c: 'chair', x: 'exit', Y: ['exit', { text: 'LOADING DOOR' }], u: ['cabinet', { paint: '#e8ecef' }], D: ['cabinet', { paint: '#e8ecef' }], E: ['cabinet', { paint: '#e8ecef' }] },
  people: { r: ['REYES', { face: 0.2 }], q: ['TOWN2', { face: 0.5 }], k: ['IMANI', { face: -0.4 }] },
  try: { lvl: 8, xp: 40, kits: 3, text: 'Five stitches, five wards, and a crew with a hand truck' },
  help: (t) => (t.has('warded') ? 'The loading door is at the bottom right.' : t.has('stitched') ? 'The power board is on the right side of the hallway.' : 'Dr. Reyes is at the bottom, in the middle.'),
  async play(t) {
    await t.open('S', 0);
    t.look('q', 'Talk', L.hospBed);
    t.look('k', 'Talk', L.hospKid);
    t.look('u', 'Look', [['TEO', "Everything in here is labeled twice. Once by a person, and once by something neater."]]);
    t.spot('r', 'Talk', async () => {
      if (!t.has('stitched')) { await t.say(L.hosp0, { at: 'r' }); await t.say(L.hosp1, { at: 'r' }); await t.say(L.hospWards, { at: 'r' }); t.set('stitched'); t.move('REYES', 'j', -0.4); t.goal('Look at the power board with Dr. Reyes', 'W'); return; }
      await t.say(t.has('fedhospital') ? L.hospThanks : [['REYES', "You're still here. Good. Drink some water."]], { at: 'j' });
    }, { when: () => !t.has('stitched') });
    t.spot('j', 'Talk', async () => { await t.say(t.has('warded') ? [['REYES', "Go. I've got it from here."]] : [['REYES', "It's the board on the wall. Take your time. But not much of it."]], { at: 'j' }); }, { when: () => t.has('stitched') });
    t.spot('W', 'Look', async () => {
      if (!t.has('stitched')) return void (await t.say([['MAGS', "That's their power board. Let's not touch it until somebody asks."]]));
      if (t.has('warded')) return;
      let missed = false;
      if (await t.panel('wards', (done) => wards(done, () => { missed = true; done(false); }))) { await t.say(L.hospWardsGood, { at: 'j' }); t.set('warded'); await t.say(L.hospRepo); t.goal('Stop the crew at the loading door', 'Y'); } else if (missed || t.s.shared) await t.say(L.hospWardsBad, { at: 'j' });
    });
    t.spot('Y', 'Open the door', async () => {
      if (!t.has('warded')) return void (await t.say([['TEO', "Locked. No, it's not locked. Huh. That seems bad."]]));
      await t.fight('hospA', { name: 'Repossession crew', foes: ['badge', 'tagger', 'hound'], who: 'MAGS', text: "Tell your boss they paid.", music: 'brownout', place: 'yard' });
      t.set('hospA'); t.pay(4);
      await t.say(L.hospRepoDone);
      if (t.has('fedhospital')) await t.say(L.hospThanks);
      t.kit();
      t.set('hospdone');
    });
    if (t.has('stitched')) t.move('REYES', 'j', -0.4);
    t.goal(...(t.has('warded') ? ['Stop the crew at the loading door', 'Y'] : t.has('stitched') ? ['Look at the power board with Dr. Reyes', 'W'] : ['Find somebody with a needle', 'r']) as [string, string]);
    await t.until(() => t.has('hospdone'));
  },
};

/* The Flats. r Rosa, P the soup machine, p q n the elevator's counterweights, X the cold door in the basement. */
const flats: PartDef = {
  id: 'c1flats', end: 'X', chapter: 1, where: 'The Flats', theme: 'tunnel', music: 'market', lively: 0,
  map: {
    rows: [
      '############################',
      '#.....#...........#........#',
      '#.r.c.#..P.....K..#..K..K..#',
      '#.....#...........#........#',
      '#..R................x....y.#',
      '#.....#...........#........#',
      '#######...........##########',
      '#.................#........#',
      '#..p..q....O......#....L...#',
      '#.................G........#',
      '#....n............#........#',
      '#...........h.....#.b......#',
      '#..T..............#........#',
      '#.......S....M....#....X...#',
      '#.................#........#',
      '############################',
    ],
    solid: 'rcPKRTMLb', gates: 'G', blocks: [{ id: 'O' }],
  },
  props: { c: 'chair', P: ['cabinet', { paint: '#e8ecef', text: 'DINNER' }], K: 'crate', R: 'phone', T: 'table', M: ['board', { text: 'TENANTS' }], L: ['cabinet', { paint: '#8a8f99', text: 'ELEVATOR' }], X: ['exit', { text: 'BASEMENT' }] },
  people: { r: ['ROSA', { face: 0.5 }] },
  try: { lvl: 8, xp: 100, kits: 3, text: 'A stuck elevator, free soup, and a phone that still works' },
  help: (t) => (t.has('gate:c1flats:G') ? 'The basement door is on the right, at the bottom.' : t.has('rosa') ? 'Three pads: the crate of soup holds one, and each of you takes one.' : 'There is a light on in the room at the top left.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.gate('pqn', 'G');
    t.box('O', 'h');
    await t.first(L.flat0);
    t.look('M', 'Read', [['', "A list of tenants, in brass letters. Somebody has kept it up to date with a label maker. The newest label says: ELEVEN. BASEMENT. PLEASE KNOCK."]]);
    t.spot('P', 'Look', async () => {
      if (!t.has('pantry')) { await t.say(L.flatPantry); t.set('pantry'); }
      if (t.has('soupfed') || t.cells < 3) return void (await t.say([['', t.has('soupfed') ? 'The hatch opens. A paper cup of soup comes out. It smells like carrots.' : 'Eight percent. The little light blinks.']]));
      if ((await t.choose('soupcells', 'The soup machine will be flat in an hour. Three of your batteries would last it until morning.', ['Give it three batteries', 'Keep them'])) === 0) { t.pay(-3); await t.say(L.flatGive); t.set('soupfed'); } else { await t.say(L.flatKeep); t.set('soupfed'); }
    });
    t.spot('r', 'Talk', async () => {
      if (!t.has('rosa')) {
        await t.say(L.rosa1, { at: 'r' });
        E.app.snd.glint(t.s.now + 0.05, true);
        await t.say(L.rosaCall, { at: 'r' });
        await t.say(L.rosaAfter, { at: 'r' });
        await t.say(L.flatLift);
        t.set('rosa');
        t.goal('Free the elevator: something heavy on all three pads', 'O');
        return;
      }
      await t.say(t.has('flatout') ? L.rosaBye : L.rosaWait, { at: 'r' });
    });
    t.prowl('flatA', 'xy', ['tagger', 'hound'], { name: 'Collections', who: 'TEO', text: 'They were putting stickers on her mailbox.', music: 'brownout' });
    // the brake lets go as soon as all three pads are down
    t.zone('liftfree', () => t.has('gate:c1flats:G') && t.has('rosa') && !t.has('flatout'), async () => { t.goal('Pull the elevator doors open', 'L'); });
    t.spot('L', 'Pull the doors open', async () => {
      t.person('b', 'BOOK', { face: -0.6 });
      await t.say(L.flatOut, { at: 'b' });
      await t.fight('flatB', { name: 'Pantry recovery', foes: ['badge', 'tagger', 'tagger'], who: 'MAGS', text: "Nobody touches the soup.", music: 'brownout', before: L.flatCrew });
      t.set('flatout'); t.pay(4);
      t.goal('Go down to the basement door', 'X');
    }, { when: () => !t.has('flatout') });
    t.spot('X', 'Go through', async () => { await t.say(L.flatDoor); t.set('flatdone'); }, { when: () => t.has('flatout'), reach: 2.4 });
    if (t.has('flatout')) t.person('b', 'BOOK', { face: -0.6 });
    t.goal(...(t.has('flatout') ? ['Go down to the basement door', 'X'] : t.has('gate:c1flats:G') ? ['Pull the elevator doors open', 'L'] : t.has('rosa') ? ['Free the elevator: something heavy on all three pads', 'O'] : ['Somebody has a candle lit, top left', 'r']) as [string, string]);
    await t.until(() => t.has('flatdone'));
  },
};

/* The Cold Row. Racks on rails (1 2 3 are blocks), badge officers, and the terminal at the top. */
const cold: PartDef = {
  id: 'c1cold', end: 'T', chapter: 1, where: 'The Cold Row', theme: 'hall', music: 'sable',
  map: {
    rows: [
      '##############################',
      '#rrr.....rrrr....rrrr....rrrr#',
      '#...........................r#',
      '#..T.........................#',
      '#...........................r#',
      '#rrrrrrrrrrrG#################',
      '#.........m.................r#',
      '#..n.......p......q.....f...r#',
      '#......O.....y.......i.......#',
      '#..g.......................d.#',
      '#rrrrrrrrrrrrrrrr#H#rrrrrrrrr#',
      '#.......Q.......r...r........#',
      '#..w.........x..r...r..s.t.h.#',
      '#...............r...r..e.P...#',
      '#rrrrr.rrrrrrrrrr...rrr.rrrrr#',
      '#......................v.....#',
      '#..C.......z................D#',
      '#......S.....................#',
      '##############################',
    ],
    solid: 'rTnQCDmPd', gates: 'GH', blocks: [{ id: 'O' }, { id: 'P' }],
  },
  props: { r: 'rack', T: ['console', { white: true, text: 'ASK ME' }], n: ['desk', { white: true }], Q: ['desk', { white: true }], C: ['cabinet', { paint: '#e8ecef', text: 'COATS' }], D: 'plant', m: ['rack', { dark: true }], d: 'plant' },
  try: { lvl: 9, xp: 40, kits: 3, text: 'Coats in your size, racks on rails, and a machine that answers' },
  help: (t) => (!t.has('inner') ? 'The orange crates run on rails. The crate goes on one plate, and each of you takes one of the others.' : t.has('log') ? '' : 'The terminal is at the top left.'),
  async play(t) {
    await t.open('S', Math.PI);
    t.gate('ste', 'H');
    t.gate('pqf', 'G');
    t.box('O', 'g');
    t.box('P', 'h');
    await t.first(t.has('fedhospital') ? [...L.cold0, ...L.coldAwake] : L.cold0);
    t.look('C', 'Take a coat', L.coldCoat);
    t.look('n', 'Look', L.coldDesk);
    t.look('Q', 'Read', L.coldNote);
    t.look('m', 'Open', L.memo2);
    t.zoneAt('railtalk', 'v', async () => { await t.say(L.coldRacks); }, 3);
    t.prowl('coldA', 'zv', ['badge'], { name: 'Badge Officer', who: 'ELEVEN', text: "I'm sorry about that. It was doing its best.", music: 'brownout', before: L.coldBadge });
    t.prowl('coldB', 'wx', t.has('fedhospital') ? ['badge', 'drone', 'badge'] : ['drone', 'badge'], { name: 'Aisle patrol', who: 'TEO', text: "How much do you think one of these racks costs? No, don't tell me.", music: 'brownout' });
    t.prowl('coldC', 'yi', t.has('fedhospital') ? ['badge', 'lockjaw'] : ['badge', 'tagger'], { name: 'Aisle patrol', who: 'MAGS', text: 'My hands are freezing. Keep moving.', music: 'brownout' });
    t.zone('inner', (c) => c.r <= 4, async () => { t.set('inner'); await t.say([['TEO', "It's quiet in here. It's like a church."], ['MAGS', "Churches are warmer."]]); });
    t.spot('T', 'Ask it', async () => {
      if (!t.has('ask0')) { await t.say(L.ask0); t.set('ask0'); }
      const Q: [string, readonly any[], string][] = [['"Was there a problem with the grid tonight?"', L.askWeather, 'q0'], ['"Was the outage fair?"', L.askFair, 'q1'], ['"Who turned off the hospital?"', L.askWho, 'q2'], ['"Who approved turning off the hospital?"', L.askGood, 'q3']];
      for (let n = 0; !t.has('q3'); n++) {
        const left = Q.filter(([, , f]) => !t.has(f));
        const k = await t.choose(`ask${n}`, 'The box says: ASK ME. It answers what you say, not what you mean.', left.map(([q]) => q));
        await t.say(left[k][1]);
        t.set(left[k][2]);
        if (n === 1 && !t.has('q3')) { await t.say([['INES', "Two more units on your aisle. Deal with them, and think about the wording."]]); await t.fight('coldD', { name: 'Two Badge Officers', foes: ['badge', 'badge'], who: 'TEO', text: "Okay. Wording. We're thinking about wording.", music: 'brownout' }); t.pay(2); }
      }
      await t.say(L.coldOut);
      t.set('log');
    });
    t.goal('Find the terminal with the log', 'T');
    await t.until(() => t.has('log'));
  },
};

const dock: PartDef = {
  id: 'c1dock', end: 'S', chapter: 1, where: 'The Loading Dock', theme: 'dock', music: 'sable', rain: true,
  map: {
    rows: ['####################', '#kk.....Z.....kk...#', '#..................#', '#.L..............L.#', '#........S...N.....#', '#..................#', '#.c...........c....#', '#.....Vv..I........#', '#.....vv...y...b...#', '####################'],
    solid: 'kLcVvbZNIy',
  },
  props: { k: 'crate', L: 'lamp', c: ['container', { each: true, long: 1 }], V: 'van', b: 'barrel', Z: 'wreck' },
  try: { lvl: 10, xp: 20, kits: 3, text: 'TALLYMAN, and a phone call' },
  async play(t) {
    await t.open('S', Math.PI);
    await t.fight('c1boss', { name: 'TALLYMAN', foes: ['tallyman'], who: 'TEO', text: "It printed a receipt. It charged us for the receipt.", music: 'stamp', place: 'yard', before: L.dock0 });
    t.set('tallyman'); t.pay(6);
    t.wreck('N');
    await t.say(L.dockHuang, { at: 'N' });
    t.person('I', 'INES', { face: 0.5 });
    t.dog('y', 0.7);
    await t.say(L.van0, { at: 'I' });
  },
};
export const CH1: PartDef[] = [market, low, plan, lot, sub, hosp, flats, cold, dock];
