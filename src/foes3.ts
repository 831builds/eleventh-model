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
Object.assign(T.robots, { greeter: greeter(true), hugger: greeter(false), modbot });
Object.assign(T.foes, {
  greeter: { kind: 'greeter', name: 'Greeter', hull: 250, output: 34, guard: 4, reach: 2.4 },
  hugger: { kind: 'hugger', name: 'Greeter', hull: 520, output: 62, guard: 6, reach: 2.2 },
  modbot: { kind: 'modbot', name: 'Mod Bot', hull: 820, output: 84, guard: 12, reach: 2.4, shield: 1 },
});
Object.assign(T.body, { greeter: { r: 0.55, h: 1.9, w: 0.9, t: 2.2 }, hugger: { r: 0.6, h: 2, w: 1.1, t: 2.3 }, modbot: { r: 0.6, h: 2.1, w: 1, t: 2.5 } });
Object.assign(T.lead, { greeter: 0.3, hugger: 0.34, modbot: 0.32 });
Object.assign(T.tough, { greeter: 1.1, hugger: 0.8, modbot: 0.8 });
Object.assign(T.xp ?? {}, {});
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
