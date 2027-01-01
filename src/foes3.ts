/** Chapter 3's machines: soft, white, and very pleased to see you. */
import { ball, CERAMIC, CHROME, cyl, E, glow, PAINT, rbox, Rig, ring, RUBBER, STEEL } from './engine';

const T = E.tables;
/** A Greeter: a round face and long arms, held open. `talk` has a mouth and does the kind words; the other one does the hugging. */
const greeter = (talk: boolean) => (): Rig => {
  const r = new Rig();
  const W = talk ? '#fbf6f0' : '#f0e4e0';
  const P = talk ? '#ffb8c4' : '#f08a98';
  r.joint('hips', null, 0, 0.62, 0).joint('torso', 'hips', 0, 0.1, 0).joint('head', 'torso', 0, 1.02, 0.02);
  // a skirt instead of legs: it glides
  r.add('hips', cyl(0.3, 0.48, 0.52, 26, 0.06), W, CERAMIC, { y: -0.3 }).add('hips', ring(0.47, 0.03, 30), P, PAINT, { y: -0.52, rx: Math.PI / 2 }).add('torso', cyl(talk ? 0.27 : 0.36, 0.33, 0.82, 26, 0.1), W, CERAMIC, { y: 0.42 }).add('torso', cyl(0.13, 0.13, 0.03, 22), P, glow(talk ? 1.2 : 0.4), { y: 0.56, z: talk ? 0.29 : 0.36, rx: Math.PI / 2 });
  r.add('head', ball(0.31, 26), W, CERAMIC, { y: 0.24, sy: 0.92 });
  for (const s of [-1, 1]) r.add('head', ball(0.036, 12), '#3a2a30', RUBBER, { x: s * 0.12, y: 0.28, z: 0.285, sy: 1.5 }).add('head', ball(0.055, 12), P, PAINT, { x: s * 0.19, y: 0.19, z: 0.245, sz: 0.4 });
  if (talk) r.add('head', ring(0.075, 0.014, 18, Math.PI), '#3a2a30', RUBBER, { y: 0.2, z: 0.3, rz: Math.PI });
  r.both((s, n) => {
    const k = talk ? 1 : 1.35;
    r.joint(`arm${n}`, 'torso', s * 0.36, 0.7, 0).joint(`fore${n}`, `arm${n}`, s * 0.02, -0.42, 0);
    r.add(`arm${n}`, ball(0.12 * k, 14), W, CERAMIC).add(`arm${n}`, cyl(0.07 * k, 0.08 * k, 0.4, 16, 0.03), W, CERAMIC, { y: -0.2 }).add(`fore${n}`, cyl(0.08 * k, 0.1 * k, 0.42, 16, 0.03), W, CERAMIC, { y: -0.2 }).add(`fore${n}`, ball(0.14 * k, 16), P, RUBBER, { y: -0.46, sz: 0.7 });
    r.joint(`leg${n}`, 'hips', s * 0.14, -0.1, 0).joint(`foot${n}`, `leg${n}`, 0, -0.3, 0).add(`foot${n}`, cyl(0.06, 0.06, 0.06, 12), '#4a4f58', RUBBER, { y: -0.18 });
  });
  return r.mark('tipL', 'foreL', 0, -0.5, 0.1).mark('tipR', 'foreR', 0, -0.5, 0.1).mark('core', 'torso', 0, 0.45, 0.25).mark('top', 'head', 0, 0.7, 0).mark('face', 'head', 0, 0.24, 0.25).build('#ffd8e0', 0.55);
};
/** A Mod Bot: a filing cabinet with a blank face and a rubber stamp for a hand. */
const modbot = (): Rig => {
  const r = new Rig();
  r.joint('hips', null, 0, 0.5, 0).joint('torso', 'hips', 0, 0.1, 0).joint('head', 'torso', 0, 1.06, 0.04);
  r.add('hips', rbox(0.6, 0.22, 0.5, 0.06), '#3a4048', STEEL).add('torso', rbox(0.72, 1, 0.5, 0.06), '#9aa4ae', PAINT, { y: 0.52 });
  for (let i = 0; i < 3; i++) r.add('torso', rbox(0.6, 0.26, 0.03, 0.015), '#b0bac4', PAINT, { y: 0.24 + i * 0.3, z: 0.26 }).add('torso', rbox(0.18, 0.03, 0.05, 0.01), '#4a525c', STEEL, { y: 0.28 + i * 0.3, z: 0.28 });
  r.add('head', rbox(0.46, 0.4, 0.3, 0.05), '#c4ccd4', PAINT, { y: 0.2 }).add('head', rbox(0.38, 0.3, 0.03, 0.02), '#e8ecf0', glow(0.25), { y: 0.21, z: 0.15 }).add('head', rbox(0.24, 0.045, 0.02, 0.008), '#c8344c', glow(1.6), { y: 0.21, z: 0.17 }).add('head', cyl(0.02, 0.02, 0.2, 8), '#5b626e', STEEL, { x: 0.18, y: 0.48 }).add('head', ball(0.04, 10), '#c8344c', glow(2.2), { x: 0.18, y: 0.6 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.44, 0.84, 0).joint(`fore${n}`, `arm${n}`, s * 0.02, -0.36, 0).joint(`leg${n}`, 'hips', s * 0.2, -0.08, 0).joint(`foot${n}`, `leg${n}`, 0, -0.2, 0);
    r.add(`arm${n}`, ball(0.1, 12), '#3a4048', STEEL).add(`arm${n}`, cyl(0.05, 0.05, 0.34, 12), '#7d848c', CHROME, { y: -0.18 }).add(`fore${n}`, rbox(0.15, 0.34, 0.16, 0.04), '#9aa4ae', PAINT, { y: -0.18 });
    r.add(`foot${n}`, ring(0.12, 0.05, 18), '#23262c', RUBBER, { y: -0.08, ry: Math.PI / 2 });
  });
  r.add('foreR', cyl(0.05, 0.05, 0.16, 12), '#6a3f22', PAINT, { y: -0.42 }).add('foreR', rbox(0.3, 0.09, 0.22, 0.02), '#6a3f22', PAINT, { y: -0.53 }).add('foreR', rbox(0.28, 0.03, 0.2, 0.008), '#c8344c', glow(0.5), { y: -0.59 }).add('foreL', rbox(0.3, 0.38, 0.03, 0.01), '#f4f0e4', CERAMIC, { y: -0.36, z: 0.12, rx: -0.4 });
  return r.mark('tipL', 'foreL', 0, -0.4, 0.2).mark('tipR', 'foreR', 0, -0.6, 0).mark('core', 'torso', 0, 0.5, 0.25).mark('top', 'head', 0, 0.75, 0).build('#cfd8e0', 0.5);
};
/** A Yes-Man: a pink dinner jacket, a grille for a grin, and hands made for clapping. */
const yesman = (): Rig => {
  const r = new Rig();
  const J = '#f7a8b8';
  r.joint('hips', null, 0, 0.94, 0).joint('torso', 'hips', 0, 0.1, 0).joint('head', 'torso', 0, 0.94, 0.03);
  r.add('hips', rbox(0.44, 0.24, 0.32, 0.1), '#3a3440', PAINT).add('torso', cyl(0.36, 0.26, 0.78, 24, 0.08), J, PAINT, { y: 0.4 }).add('torso', rbox(0.2, 0.62, 0.06, 0.02), '#ffffff', CERAMIC, { y: 0.46, z: 0.3 });
  for (const s of [-1, 1]) r.add('torso', rbox(0.13, 0.5, 0.05, 0.02), '#d87a90', PAINT, { x: s * 0.13, y: 0.52, z: 0.32, rz: s * 0.24 }).add('torso', cyl(0.02, 0.1, 0.13, 4, 0.004), '#c8344c', PAINT, { x: s * 0.06, y: 0.76, z: 0.34, rz: s * Math.PI / 2 });
  r.add('head', rbox(0.5, 0.52, 0.42, 0.2), '#fdf6f0', CERAMIC, { y: 0.26 }).add('head', rbox(0.4, 0.15, 0.05, 0.05), '#ffffff', glow(1.1), { y: 0.13, z: 0.2 });
  for (let i = 0; i < 6; i++) r.add('head', rbox(0.012, 0.14, 0.02, 0.003), '#3a3440', RUBBER, { x: -0.15 + i * 0.06, y: 0.13, z: 0.228 });
  for (const s of [-1, 1]) r.add('head', ring(0.06, 0.018, 16, Math.PI), '#3a3440', RUBBER, { x: s * 0.12, y: 0.33, z: 0.21 }).add('head', ball(0.05, 10), '#ffb0be', PAINT, { x: s * 0.2, y: 0.22, z: 0.18, sz: 0.4 });
  r.add('head', rbox(0.46, 0.12, 0.38, 0.06), '#3a3440', PAINT, { y: 0.55 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.44, 0.7, 0).joint(`fore${n}`, `arm${n}`, s * 0.02, -0.38, 0).joint(`leg${n}`, 'hips', s * 0.14, -0.08, 0).joint(`foot${n}`, `leg${n}`, 0, -0.42, 0);
    r.add(`arm${n}`, ball(0.13, 14), J, PAINT).add(`arm${n}`, cyl(0.08, 0.075, 0.36, 14), J, PAINT, { y: -0.18 }).add(`fore${n}`, cyl(0.085, 0.09, 0.34, 14), J, PAINT, { y: -0.16 }).add(`fore${n}`, rbox(0.3, 0.36, 0.13, 0.06), '#ffffff', CERAMIC, { y: -0.5 });
    for (let i = 0; i < 4; i++) r.add(`fore${n}`, rbox(0.06, 0.2, 0.09, 0.03), '#ffffff', CERAMIC, { x: -0.1 + i * 0.068, y: -0.74 });
    r.add(`leg${n}`, cyl(0.1, 0.085, 0.42, 12), '#3a3440', PAINT, { y: -0.2 }).add(`foot${n}`, cyl(0.085, 0.07, 0.38, 12), '#3a3440', PAINT, { y: -0.18 }).add(`foot${n}`, rbox(0.17, 0.09, 0.34, 0.04), '#fdf6f0', CERAMIC, { y: -0.38, z: 0.06 });
  });
  return r.mark('tipL', 'foreL', 0, -0.6, 0.1).mark('tipR', 'foreR', 0, -0.6, 0.1).mark('core', 'torso', 0, 0.45, 0.28).mark('top', 'head', 0, 0.75, 0).build('#ffc0d0', 0.55);
};
/** A Mirror Kid: the size of a child, smooth as a spoon, with a mirror where the face should be. */
const mirror = (): Rig => {
  const r = new Rig();
  const C = '#cfdbe4';
  r.joint('hips', null, 0, 0.6, 0).joint('torso', 'hips', 0, 0.06, 0).joint('head', 'torso', 0, 0.56, 0.02);
  r.add('hips', ball(0.17, 16), C, CHROME).add('torso', cyl(0.17, 0.22, 0.46, 22, 0.08), C, CHROME, { y: 0.24 }).add('torso', rbox(0.3, 0.34, 0.16, 0.06), '#ffd45a', PAINT, { y: 0.26, z: -0.22 });
  r.add('head', cyl(0.34, 0.34, 0.1, 36, 0.03), '#8f9aa4', STEEL, { y: 0.28, rx: Math.PI / 2 }).add('head', cyl(0.29, 0.29, 0.04, 36), '#e8f6ff', [0.02, 1, 0.25, 0], { y: 0.28, z: 0.06, rx: Math.PI / 2 }).add('head', ring(0.31, 0.03, 34), '#ffd45a', PAINT, { y: 0.28, z: 0.06 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.25, 0.42, 0).joint(`fore${n}`, `arm${n}`, s * 0.01, -0.24, 0).joint(`leg${n}`, 'hips', s * 0.1, -0.06, 0).joint(`foot${n}`, `leg${n}`, 0, -0.24, 0);
    r.add(`arm${n}`, ball(0.075, 12), C, CHROME).add(`arm${n}`, cyl(0.045, 0.045, 0.22, 12), C, CHROME, { y: -0.12 }).add(`fore${n}`, cyl(0.045, 0.055, 0.22, 12), C, CHROME, { y: -0.11 }).add(`fore${n}`, ball(0.085, 14), C, CHROME, { y: -0.26 });
    r.add(`leg${n}`, cyl(0.055, 0.05, 0.24, 12), C, CHROME, { y: -0.12 }).add(`foot${n}`, cyl(0.05, 0.045, 0.22, 12), C, CHROME, { y: -0.11 }).add(`foot${n}`, rbox(0.12, 0.08, 0.22, 0.035), '#ffd45a', PAINT, { y: -0.23, z: 0.04 });
  });
  return r.mark('tipL', 'foreL', 0, -0.3, 0.08).mark('tipR', 'foreR', 0, -0.3, 0.08).mark('core', 'torso', 0, 0.28, 0.16).mark('top', 'head', 0, 0.75, 0).build('#dff2ff', 0.7);
};
/** The Groundskeeper: a garden shed on rails, with eight lamps and a bucket of light in each hand. Lamps and light are joints of their own, so they can go out. */
const keeper = (): Rig => {
  const r = new Rig();
  const W = '#e9b48c';
  r.joint('hips', null, 0, 0.95, 0).joint('torso', 'hips', 0, 0.35, 0).joint('head', 'torso', 0, 2.05, 0.1);
  // the bogie
  r.add('hips', rbox(2.3, 0.4, 1.5, 0.08), '#3b4148', STEEL).add('hips', rbox(2.4, 0.12, 1.6, 0.03), '#e0b45a', PAINT, { y: -0.2 });
  for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) r.add('hips', cyl(0.36, 0.36, 0.2, 22), '#23282e', STEEL, { x: s * 0.95, y: -0.56, z, rx: Math.PI / 2 }).add('hips', cyl(0.14, 0.14, 0.24, 14), '#e0b45a', CHROME, { x: s * 0.95, y: -0.56, z, rx: Math.PI / 2 });
  // the shed: boards painted like the evening, patched with other evenings
  r.add('torso', rbox(1.9, 1.75, 1.25, 0.05), W, PAINT, { y: 0.95 });
  const tones = ['#e9b48c', '#e29a7c', '#c9889a', '#f0c89a', '#a98ab0'];
  for (let i = 0; i < 7; i++) r.add('torso', rbox(0.25, 1.72, 0.05, 0.01), tones[(i * 3) % 5], PAINT, { x: -0.81 + i * 0.27, y: 0.95, z: 0.64 });
  r.add('torso', rbox(0.6, 0.5, 0.04, 0.01), '#6f8fc0', PAINT, { x: 0.45, y: 0.6, z: 0.68, rz: 0.12 }).add('torso', rbox(2, 0.12, 1.36, 0.03), '#5a4438', PAINT, { y: 0.08 }).add('torso', cyl(0.06, 0.06, 1.2, 10), '#8a6844', PAINT, { x: -0.6, y: 1.1, z: -0.75, rz: 0.3 }).add('torso', rbox(0.5, 0.36, 0.05, 0.02), '#6b7480', STEEL, { x: -0.78, y: 1.7, z: -0.75, rz: 0.3 });
  // a pitched roof for a hat, with a brim
  r.add('head', rbox(1.5, 0.6, 1.1, 0.1), '#4a5058', STEEL, { y: 0.1 }); for (const s of [-1, 1]) r.add('head', rbox(1.35, 0.12, 1.75, 0.03), '#8a5a4a', PAINT, { x: s * 0.52, y: 0.72, rz: -s * 0.62 }); r.add('head', rbox(0.2, 0.16, 1.8, 0.04), '#5a3a30', PAINT, { y: 1.1 }).add('head', rbox(0.7, 0.05, 0.05, 0.01), '#23282e', RUBBER, { y: -0.08, z: 0.57 });
  const lamp = (i: number, on: string, x: number, y: number, z: number, k: number): void => { r.add(on, cyl(k * 1.25, k * 1.4, 0.16, 20), '#23282e', STEEL, { x, y, z: z - 0.04, rx: Math.PI / 2 }); r.joint(`lamp${i}`, on, x, y, z + 0.07); r.add(`lamp${i}`, ball(k, 18), i < 2 ? '#fff0c0' : '#ffc56a', glow(3.2), { sz: 0.6 }); };
  lamp(0, 'head', -0.38, 0.14, 0.56, 0.2); lamp(1, 'head', 0.38, 0.14, 0.56, 0.2);
  [[-0.7, 1.55], [0.7, 1.55], [-0.7, 1], [0.7, 0.98], [-0.35, 0.42], [0, 1.4]].forEach(([x, y], i) => lamp(i + 2, 'torso', x, y, 0.72, 0.13));
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 1.12, 1.55, 0.1).joint(`fore${n}`, `arm${n}`, s * 0.08, -0.85, 0).joint(`leg${n}`, 'hips', s * 0.4, -0.2, 0).joint(`foot${n}`, `leg${n}`, 0, -0.2, 0);
    r.add(`arm${n}`, ball(0.26, 18), '#4a5058', STEEL).add(`arm${n}`, cyl(0.12, 0.12, 0.8, 14), '#8f979f', CHROME, { y: -0.42 }).add(`fore${n}`, ball(0.17, 14), '#4a5058', STEEL).add(`fore${n}`, cyl(0.1, 0.12, 0.7, 14), '#e0b45a', PAINT, { y: -0.36 }).add(`fore${n}`, rbox(0.3, 0.16, 0.2, 0.05), '#4a5058', STEEL, { y: -0.76 });
    r.add(`fore${n}`, ring(0.36, 0.025, 24, Math.PI), '#aab4bb', CHROME, { y: -1.12 }).add(`fore${n}`, cyl(0.4, 0.28, 0.56, 24), '#7f8a92', STEEL, { y: -1.38 }).add(`fore${n}`, ring(0.4, 0.035, 26), '#aab4bb', CHROME, { y: -1.1, rx: Math.PI / 2 });
    r.joint(`pail${n}`, `fore${n}`, 0, -1.14, 0).add(`pail${n}`, ball(0.36, 20), '#ffb45a', glow(3.4), { sy: 0.5 });
  });
  return r.mark('tipL', 'foreL', 0, -1.3, 0.2).mark('tipR', 'foreR', 0, -1.3, 0.2).mark('core', 'torso', 0, 1, 0.8).mark('top', 'head', 0, 1.4, 0).build('#ffb070', 0.6);
};
Object.assign(T.robots, { keeper, yesman, mirror, greeter: greeter(true), hugger: greeter(false), modbot });
Object.assign(T.foes, {
  keeper: { kind: 'keeper', name: 'Groundskeeper', hull: 1900, output: 84, guard: 10, boss: true, reach: 3.2 },
  yesman: { kind: 'yesman', name: 'Yes-Man', hull: 270, output: 28, guard: 6, reach: 2.4 },
  mirror: { kind: 'mirror', name: 'Mirror Kid', hull: 230, output: 34, guard: 6, reach: 2 },
  greeter: { kind: 'greeter', name: 'Greeter', hull: 250, output: 34, guard: 4, reach: 2.4 },
  hugger: { kind: 'hugger', name: 'Greeter', hull: 420, output: 48, guard: 6, reach: 2.2 },
  modbot: { kind: 'modbot', name: 'Mod Bot', hull: 600, output: 74, guard: 12, reach: 2.4, shield: 1 },
});
Object.assign(T.body, { keeper: { r: 1.25, h: 4, w: 1.9, t: 4.7 }, yesman: { r: 0.55, h: 2.1, w: 0.9, t: 2.4 }, mirror: { r: 0.42, h: 1.4, w: 0.7, t: 1.7 }, greeter: { r: 0.55, h: 1.9, w: 0.9, t: 2.2 }, hugger: { r: 0.6, h: 2, w: 1.1, t: 2.3 }, modbot: { r: 0.6, h: 2.1, w: 1, t: 2.5 } });
Object.assign(T.lead, { keeper: 0.32, yesman: 0.32, mirror: 0.3, greeter: 0.3, hugger: 0.34, modbot: 0.32 });
Object.assign(T.tough, { keeper: 0.4, yesman: 0.9, mirror: 1, greeter: 1.1, hugger: 0.8, modbot: 0.8 });
// `gift`: when the move is over, it says something nice, and somebody else feels better for it
T.moves.greeter = [
  { id: 'well', name: "You're Doing So Well", far: true, gift: 'praise', make: () => [{ g: 3.5, k: 'shot', fly: 1.35, arc: 2.6 }], power: 0.6 },
  { id: 'proud', name: "I'm So Proud Of You", far: true, gift: 'praise', make: () => [{ g: 3, k: 'shot', fly: 0.9 }, { g: 1.5, k: 'shot', fly: 0.9 }], power: 0.4 },
];
T.moves.hugger = [
  { id: 'hug', name: 'A Big Hug', arrive: 1.2, make: () => [{ g: 5, hold: 1.1 }], power: 1.2 },
  { id: 'pat', name: 'There, There', make: () => [{ g: 3 }, { g: 1.5 }, { g: 1.5 }], power: 0.55 },
  { id: 'carry', name: 'Let Me Carry You', special: true, arrive: 1.4, make: () => [{ g: 5, k: 'grab', hold: 0.8 }], power: 1.1 },
];
// `mute`: whoever is hit can't use skills until it is gone
T.moves.modbot = [
  { id: 'flag', name: 'This Has Been Reported', far: true, mute: true, make: () => [{ g: 4.5, k: 'beam', beep: 1 }], power: 0.8 },
  { id: 'stamp', name: 'Removed', make: () => [{ g: 3.5 }, { g: 2 }], power: 0.75 },
  { id: 'appeal', name: 'Appeal Denied', arrive: 1.1, make: () => [{ g: 5, fake: 1.05, p: 1.2 }], power: 0.95 },
];
// While it stands, every swing of yours is called perfect. Its own attacks keep a beat, like applause.
T.moves.yesman = [
  { id: 'clap', name: 'A Round of Applause', make: () => [{ g: 3.5 }, { g: 1 }, { g: 1 }, { g: 1 }], power: 0.4 },
  { id: 'point', name: 'Great Point', far: true, gift: 'praise', make: () => [{ g: 3, k: 'shot', fly: 1.1, arc: 1.6 }, { g: 2, k: 'shot', fly: 0.7 }], power: 0.5 },
  { id: 'ovation', name: 'Standing Ovation', all: true, far: true, special: true, make: () => [{ g: 3, k: 'stomp' }, { g: 2, k: 'stomp' }], power: 0.5 },
];
// It never uses this one if you did anything at all: `echo` in patch_ch3.py swaps in a copy of your last move.
T.moves.mirror = [{ id: 'wait', name: 'Whatever You Do', make: () => [{ g: 4 }], power: 0.7 }];
// Two buckets that fill a little every round. Full, it throws them, and that you jump. Every eighth of its hull is a lamp, and a broken lamp costs it a turn: see `lamps` in patch_ch3.py.
T.moves.keeper = [
  { id: 'back', name: 'Please Stand Back', ph: [1], arrive: 1.2, make: () => [{ g: 5, hold: 1.1 }], power: 1.15 },
  { id: 'trim', name: 'Trim the Edge', ph: [1, 2], make: () => [{ g: 3.5 }, { g: 1 }, { g: 2 }], power: 0.6 },
  { id: 'golden', name: 'Golden Hour', ph: [1, 2], far: true, make: () => [{ g: 4.5, k: 'beam', beep: 1 }], power: 1 },
  { id: 'tracks', name: 'Changing Tracks', ph: [2], arrive: 1.1, make: () => [{ g: 5, fake: 1.05 }, { g: 2.5, p: 0.8 }], power: 0.85 },
  { id: 'color', name: 'A Different Color', ph: [2], far: true, make: () => [{ g: 3, k: 'shot', fly: 0.9 }, { g: 1.5, k: 'shot', fly: 1.35, arc: 2.6 }, { g: 1, k: 'shot', fly: 0.6 }], power: 0.62 },
  { id: 'repot', name: 'Repot', ph: [2], special: true, arrive: 1.5, make: () => [{ g: 5, k: 'grab', hold: 0.9 }], power: 1.05 },
  { id: 'pails', name: 'Both Buckets', pails: true, all: true, far: true, make: (s: { units: { kind?: string; phase?: number }[] }) => (s.units.find((u) => u.kind === 'keeper')?.phase === 2 ? [{ g: 3.5, k: 'stomp' }, { g: 2, k: 'stomp' }, { g: 1.5, k: 'stomp' }] : [{ g: 3.5, k: 'stomp' }, { g: 2.5, k: 'stomp' }]), power: 0.62 },
];
T.words.keeper = { 2: [{ who: 'GROUNDSKEEPER', text: "It's all right. It's all right. It will be a different color tonight." }, { who: 'MAGS', text: "Get off the rail, Teo! It's changing tracks!" }] };
