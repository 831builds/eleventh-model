/** Chapter 3's side stories: an unsent letter, a yellow box that wants to be turned off, and two years nobody wrote down.
 *  You can start all three in the town by day. How they end shows at the supper and on the last morning. */
import { PropBuilder, rbox, PAINT, glow, halo } from '../engine';
import { L3 as L } from './ch3.lines';
import { letter } from './panels3';
import type { Tale } from './tale';

/** The true lines in Warren's letter. */
const TRUE = [3, 5, 7];
const did = (t: Tale, id: string): boolean => t.has(`${id}=0`) || t.has(`${id}=1`) || t.has(`${id}=2`);
/** Each story that got an ending counts for the vote. */
export const settled = (t: Tale): number => ['letter', 'sunny', 'reno'].filter((id) => did(t, id)).length;

export function daySides(t: Tale): void {
  const { s } = t;
  /* ---- the unsent ---- */
  const both = (): boolean => t.has('met:yusuf') && t.has('met:warren');
  t.spot('yusuf', 'Ask about Warren', async () => { await t.say(L['two-years'], { at: 'yusuf' }); t.set('u1'); }, { id: 'yusuf1', first: true, when: () => both() && !t.has('u1') });
  t.spot('warren', 'Ask about Yusuf', async () => { await t.say(L['two-years-2'], { at: 'warren' }); t.set('u2'); }, { id: 'warren1', first: true, when: () => t.has('u1') && !t.has('u2') });
  t.spot('yusuf', 'Ask about the chair', async () => { await t.say(L['asking-yusuf'], { at: 'yusuf' }); t.set('u3'); }, { id: 'yusuf2', first: true, when: () => t.has('u2') && !t.has('u3') });
  t.spot('warren', 'Look at his letter', async () => {
    const l = L['warrens-letter'];
    await t.say(l.slice(0, 1), { at: 'warren' });
    const ok = await t.panel('letter', (done) => letter(l.slice(1).map(([, q]) => q.replace(/^"|"$/g, '')), TRUE, done), { quit: false });
    await t.say(L[ok ? 'warrens-letter.if-only-the-true-lines' : 'warrens-letter.if-the-polite-lines-are'], { at: 'warren' });
    t.set(`letter=${ok ? 0 : 1}`);
  }, { id: 'warren2', first: true, when: () => t.has('u3') && !did(t, 'letter') });

  /* ---- the older one on Alder Street ---- */
  if (!t.has('sunny=0')) sunnyBox(t, 'sunny');
  t.spot('sunny', 'Somebody said something', async () => { await t.say([...L.sunny, ...L['what-the-others-say']], { at: 'sunny' }); t.set('s1'); }, { id: 'sunny1', first: true, when: () => t.has('met:neil') && !t.has('s1'), top: 2 });
  t.spot('neil', 'Ask how he is', async () => { await t.say(L.neil, { at: 'neil' }); t.set('s2'); }, { id: 'neil1', first: true, when: () => t.has('s1') && !t.has('s2') });
  t.spot('sunny', 'Decide', async () => {
    const n = await t.choose('sunny', 'The yellow box on the windowsill would like to be turned off.', ['Turn it off', 'Tell Neil what it asked for', 'Loosen one wire, so it gets worse']);
    const l = L[(['choice-what-to-do-about-sunny.turn-it-off', 'choice-what-to-do-about-sunny.tell-neil-what-it-asked', 'choice-what-to-do-about-sunny.loosen-one-wire'] as const)[n]];
    // the last line is for the next time you pass
    await t.say(l.slice(0, -1), { at: n === 1 ? 'neil' : 'sunny' });
    if (!n) box?.();
    t.set('s3');
  }, { id: 'sunny2', first: true, when: () => t.has('s2') && !t.has('s3'), top: 2 });

  /* ---- two years missing ---- */
  // once you have met them both and gone off to do something else, one of them is in the shower
  const alone = (): void => { if (!t.people.has('GUS')) return; t.gone('GUS'); table(t, 'cards'); if (t.has('g1')) towel(); };
  const towel = (): void => { if (!t.people.has('GUS')) t.person('towel', 'GUS', { face: 0.4 }); };
  if (t.has('met:gus') && (t.has('crew') || t.has('g1'))) alone();
  else t.every(() => { const g = t.people.get('GUS'); if (g && !t.has('g1') && t.has('met:gus') && t.has('crew') && !s.busy && Math.hypot(g.pos.x - s.me.pos.x, g.pos.z - s.me.pos.z) > 24) alone(); });
  const free = (): boolean => !t.people.has('GUS') || t.has('g1');
  t.spot('gus2', 'Talk', async () => { await t.say(L['other-gus'], { at: 'gus2' }); t.set('g1'); towel(); }, { id: 'gusB1', first: true, when: () => t.has('met:gus') && t.has('crew') && free() && !t.has('g1') });
  t.spot('towel', 'Ask what was in the box', async () => { await t.say(L.gus, { at: 'towel' }); t.set('g2'); }, { id: 'gusA1', first: true, when: () => t.has('g1') && !t.has('g2') });
  t.spot('gus2', 'Tell him something', async () => {
    const n = await t.choose('reno', 'He wants to know if he is somebody who did something.', ['Tell him about Reno', 'Say it was a lost box']);
    await t.say(L[n ? 'choice-what-to-tell-him.say-it-was-a-lost' : 'choice-what-to-tell-him.tell-him'], { at: 'gus2' });
  }, { id: 'gusB2', first: true, when: () => t.has('g2') && !did(t, 'reno') });
}
let box: (() => void) | null = null;
/** Sunny: a yellow box with tape round one corner. `low` puts it on the step instead of the windowsill. */
export function sunnyBox(t: Tale, at: string, low = false): void {
  const here = t.grid.at(at);
  const p = { x: low ? 113.5 : 115.1, z: here.z };
  const y = low ? 0.16 : 1.47;
  const z = low ? p.z : 74.98;
  const m = new PropBuilder().add(rbox(0.34, 0.26, 0.2, 0.05), '#ffd23a', PAINT, {}).add(rbox(0.1, 0.27, 0.21, 0.01), '#d8d2c4', PAINT, { x: 0.12 }).add(rbox(0.14, 0.05, 0.01, 0.004), '#fff6d0', glow(low ? 0.9 : 1.6), { x: -0.05, y: 0.02, z: 0.102 }).build('#ffe0a0', 0.3);
  m.position.set(p.x, y, z);
  const shine = halo(0.9, '#6a5210', p.x, y, z + 0.14);
  t.s.area!.group.add(m, shine);
  if (low) { const shoes = new PropBuilder(); for (const s of [-1, 1]) shoes.add(rbox(0.12, 0.09, 0.3, 0.04), '#6a4630', PAINT, { x: p.x + 0.55 + s * 0.09, y: 0.05, z: z + 0.05, ry: s * 0.12 }); t.s.area!.group.add(shoes.build('#ffe0a0', 0.15)); }
  // off is off: the light goes, the box stays
  box = () => { shine.removeFromParent(); m.scale.setScalar(0.999); };
}
/** A folding table with a game of cards on it. */
export function table(t: Tale, at: string): void {
  const p = t.grid.at(at);
  const b = new PropBuilder().add(rbox(0.95, 0.05, 0.95, 0.02), '#4f6f5a', PAINT, { y: 0.66 });
  for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) b.add(rbox(0.04, 0.66, 0.04, 0.01), '#8a6844', PAINT, { x, y: 0.33, z });
  for (let i = 0; i < 12; i++) b.add(rbox(0.1, 0.006, 0.15, 0.002), i % 4 === 3 ? '#a8323a' : '#fbf6ea', PAINT, { x: -0.3 + (i % 6) * 0.12, y: 0.69 + (i % 3) * 0.003, z: -0.18 + Math.floor(i / 6) * 0.34, ry: (i % 5) * 0.12 - 0.2 });
  const m = b.build('#ffe0a0', 0.15);
  m.castShadow = true;
  m.position.set(p.x, 0, p.z);
  t.s.area!.group.add(m);
}
/** At the supper: whether the chair next to Yusuf is still empty. */
export function supperSide(t: Tale): void {
  if (t.has('letter=0')) {
    t.gone('WARREN');
    t.person('nextto', 'WARREN', { as: 'WARRENSUIT', sit: 0.16, z: 0.3, face: 0 });
    t.spot('yusuf', 'Listen', async () => { await t.say(L['the-chair.if-the-letter-was-honest'], { at: 'yusuf' }); t.set('chair'); t.set('met2:yusuf'); t.set('met2:warren'); }, { id: 'chair1', first: true, when: () => !t.has('chair'), top: 1.7 });
  } else if (t.has('letter=1')) t.spot('yusuf', 'Ask about the letter', async () => { await t.say(L['the-chair.if-the-letter-was-polite'], { at: 'yusuf' }); t.set('chair'); }, { id: 'chair1', first: true, when: () => !t.has('chair'), top: 1.7 });
}
