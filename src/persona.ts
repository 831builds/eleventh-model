/** PERSONA: what the Friend Works was built to make. Five faces on a hoop, one of them on the front.
 *  Its rule is in patch_persona.py: whoever it sounds like, two robots hold back until one of the others has hit it. */
import { ball, CERAMIC, CHROME, cyl, E, glow, PAINT, rbox, Rig, ring, RUBBER, STEEL, type Stuff } from './engine';
import { L3 as L } from './chapters/ch3.lines';

const T = E.tables;
const SKIN: Stuff = [0.5, 0, 0.02, 0];
const HAIR: Stuff = [0.9, 0, 0, 0.2];
/** Whose face is on. */
export const FACES = ['none', 'volt', 'bram', 'sister', 'mags', 'teo'] as const;
/** One thin face, looking forward, with just enough on it to know who it is. */
function face(r: Rig, j: string, who: (typeof FACES)[number]): void {
  const look = { none: ['#eef0ee', '#eef0ee'], volt: ['#8a5a3e', '#d8d3ca'], bram: ['#dba58a', '#a3431f'], sister: ['#94623f', '#17110e'], mags: ['#c08a68', '#8f7f6c'], teo: ['#94623f', '#17110e'] }[who];
  const [skin, hair] = look;
  r.add(j, ball(0.215, 22), skin, who === 'none' ? CERAMIC : SKIN, { sz: 0.42, sy: 1.24 }).add(j, ring(0.212, 0.014, 30), '#f4f6f6', CERAMIC, { sy: 1.24, z: -0.03 });
  if (who === 'none') return;
  r.add(j, ball(0.042, 10), skin, SKIN, { y: -0.02, z: 0.1 });
  for (const s of [-1, 1]) r.add(j, ball(0.03, 10), '#ffffff', CERAMIC, { x: s * 0.075, y: 0.05, z: 0.076 }).add(j, ball(0.0165, 8), '#1c120c', CERAMIC, { x: s * 0.075, y: 0.05, z: 0.1 }).add(j, rbox(0.068, 0.014, 0.02, 0.005), hair, HAIR, { x: s * 0.076, y: 0.105, z: 0.088, rz: s * (who === 'bram' ? 0.24 : -0.1) });
  r.add(j, ring(0.05, 0.011, 14, Math.PI), '#7a3430', SKIN, { y: who === 'sister' ? -0.085 : -0.115, z: 0.082, rz: who === 'bram' ? 0 : Math.PI });
  if (who === 'volt') { r.add(j, ball(0.205, 16), hair, HAIR, { y: 0.1, z: -0.05, sz: 0.5, sy: 0.95 }).add(j, cyl(0.045, 0.025, 0.42, 10), hair, HAIR, { x: 0.2, y: -0.2, z: -0.02 }).add(j, ring(0.05, 0.014, 18), '#9fe8ff', glow(1.2), { x: 0.075, y: 0.05, z: 0.1 }); }
  if (who === 'bram') r.add(j, ball(0.2, 16), hair, HAIR, { y: 0.12, z: -0.06, sz: 0.45, sy: 0.85 }).add(j, ball(0.16, 16), hair, HAIR, { y: -0.2, z: 0.03, sz: 0.55, sy: 1.1 }).add(j, rbox(0.38, 0.06, 0.12, 0.02), '#2a2d33', HAIR, { y: 0.17, z: 0.03 });
  if (who === 'sister') { r.add(j, ball(0.215, 16), hair, HAIR, { y: 0.1, z: -0.05, sz: 0.5 }); for (const s of [-1, 1]) r.add(j, cyl(0.05, 0.075, 0.46, 10), hair, HAIR, { x: s * 0.19, y: -0.14, z: -0.05, rz: s * 0.1 }); r.add(j, ball(0.045, 10), '#ffd45a', PAINT, { x: 0.17, y: 0.19, z: 0.03 }); }
  if (who === 'mags') r.add(j, ball(0.235, 18), '#e8641a', PAINT, { y: 0.14, z: -0.02, sz: 0.62, sy: 0.78 }).add(j, rbox(0.48, 0.03, 0.2, 0.012), '#e8641a', PAINT, { y: 0.14, z: 0.04 }).add(j, cyl(0.04, 0.04, 0.03, 12), '#fff3cf', glow(1.6), { y: 0.21, z: 0.13, rx: Math.PI / 2 });
  if (who === 'teo') { r.add(j, ball(0.228, 18), '#c43f55', HAIR, { y: 0.15, z: -0.03, sz: 0.58, sy: 0.72 }); for (const s of [-1, 1]) r.add(j, cyl(0.05, 0.05, 0.04, 14), '#ffb347', glow(0.7), { x: s * 0.07, y: 0.19, z: 0.1, rx: Math.PI / 2 }); }
}
const persona = (): Rig => {
  const r = new Rig();
  const W = '#e9ecea';
  r.joint('hips', null, 0, 1.0, 0).joint('torso', 'hips', 0, 0.1, 0).joint('head', 'torso', 0, 0.92, 0.02);
  // a dress form that somebody gave arms to
  r.add('hips', ball(0.2, 18), W, CERAMIC, { sy: 0.8 }).add('torso', cyl(0.15, 0.2, 0.34, 22, 0.05), W, CERAMIC, { y: 0.14 }).add('torso', cyl(0.27, 0.16, 0.42, 24, 0.08), W, CERAMIC, { y: 0.5 }).add('torso', cyl(0.055, 0.07, 0.24, 14), '#8f989c', CHROME, { y: 0.82 });
  for (let i = 0; i < 3; i++) r.add('torso', ring(0.175 + i * 0.045, 0.008, 28), '#9aa4a8', STEEL, { y: 0.16 + i * 0.18, rx: Math.PI / 2 });
  r.add('torso', rbox(0.2, 0.05, 0.03, 0.01), '#ff5a4a', glow(1.8), { y: 0.6, z: 0.25 });
  // the hoop, and everybody it could be
  r.add('head', ring(0.74, 0.02, 48), '#aab4b8', CHROME, { y: 0.24, z: -0.24 });
  for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; r.add('head', cyl(0.01, 0.01, 0.74, 6), '#8f989c', STEEL, { x: Math.cos(t) * 0.37, y: 0.24 + Math.sin(t) * 0.37, z: -0.24, rz: t + Math.PI / 2 }); }
  r.add('head', cyl(0.05, 0.05, 0.3, 12), '#8f989c', CHROME, { y: 0.22, z: -0.12, rx: Math.PI / 2 });
  FACES.forEach((w, i) => {
    r.joint(`on_${w}`, 'head', 0, 0.24, 0.1);
    face(r, `on_${w}`, w);
    if (!i) return;
    const t = Math.PI / 2 + ((i - 1) / 5) * Math.PI * 2;
    r.joint(`fan_${w}`, 'head', Math.cos(t) * 0.74, 0.24 + Math.sin(t) * 0.74, -0.2);
    face(r, `fan_${w}`, w);
  });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.3, 0.62, 0).joint(`fore${n}`, `arm${n}`, s * 0.02, -0.42, 0).joint(`leg${n}`, 'hips', s * 0.11, -0.08, 0).joint(`foot${n}`, `leg${n}`, 0, -0.44, 0);
    r.add(`arm${n}`, ball(0.075, 14), '#8f989c', CHROME).add(`arm${n}`, cyl(0.05, 0.045, 0.38, 14), W, CERAMIC, { y: -0.2 }).add(`fore${n}`, ball(0.05, 12), '#8f989c', CHROME).add(`fore${n}`, cyl(0.045, 0.036, 0.38, 14), W, CERAMIC, { y: -0.2 }).add(`fore${n}`, rbox(0.1, 0.12, 0.05, 0.02), '#ffffff', CERAMIC, { y: -0.44 });
    for (let i = 0; i < 4; i++) r.add(`fore${n}`, cyl(0.011, 0.009, 0.15, 7), '#ffffff', CERAMIC, { x: -0.037 + i * 0.025, y: -0.56, rz: (i - 1.5) * 0.09 });
    r.add(`leg${n}`, cyl(0.075, 0.055, 0.42, 14), W, CERAMIC, { y: -0.2 }).add(`foot${n}`, ball(0.055, 12), '#8f989c', CHROME).add(`foot${n}`, cyl(0.05, 0.035, 0.4, 14), W, CERAMIC, { y: -0.2 }).add(`foot${n}`, rbox(0.1, 0.05, 0.24, 0.02), '#3a4044', RUBBER, { y: -0.44, z: 0.05 });
  });
  return r.mark('tipL', 'foreL', 0, -0.6, 0.06).mark('tipR', 'foreR', 0, -0.6, 0.06).mark('core', 'torso', 0, 0.45, 0.26).mark('top', 'head', 0, 1.15, 0).mark('face', 'head', 0, 0.24, 0.2).build('#dfeaf0', 0.5);
};
type Bones = { bones?: Map<string, { scale: { setScalar(k: number): void } }> };
/** Puts one face on. The gap it leaves on the hoop stays empty. */
export function wear(r: Rig, who: string): void {
  const b = (r as unknown as Bones).bones;
  for (const w of FACES) { b?.get(`on_${w}`)?.scale.setScalar(w === who ? 1.32 : 0.001); b?.get(`fan_${w}`)?.scale.setScalar(w === who ? 0.001 : 0.62); }
}
(E as any).wear = wear;
Object.assign(T.robots, { persona: () => { const r = persona(); wear(r, 'none'); return r; } });
Object.assign(T.foes, { persona: { kind: 'persona', name: 'PERSONA', hull: 2250, output: 68, guard: 9, boss: true, reach: 2.6 } });
T.body.persona = { r: 0.6, h: 2.6, w: 1.1, t: 3.1 };
T.lead.persona = 0.31;
T.tough.persona = 0.45;
// `as` is whose voice it needs for this one. Four people, four ways to hit
T.moves.persona = [
  { id: 'job', name: 'One Job', as: 'volt', arrive: 1.2, make: () => [{ g: 5, hold: 1.1 }], power: 1.1 },
  { id: 'roof', name: 'That Roof', as: 'volt', all: true, far: true, make: () => [{ g: 3.5, k: 'stomp' }, { g: 2.5, k: 'stomp' }], power: 0.58 },
  { id: 'fuse', name: 'I Gave You One', as: 'volt', make: () => [{ g: 3 }, { g: 2 }, { g: 1 }], power: 0.58 },
  { id: 'here', name: 'Come Over Here', as: 'bram', special: true, arrive: 1.5, make: () => [{ g: 5, k: 'grab', hold: 0.8 }], power: 1.05 },
  { id: 'show', name: "I'll Show You", as: 'bram', far: true, make: () => [{ g: 4.5, k: 'beam', beep: 1 }], power: 0.95 },
  { id: 'flowers', name: 'The Flowers', as: 'bram', far: true, make: () => [{ g: 3, k: 'shot', fly: 1.35, arc: 2.6 }, { g: 2, k: 'shot', fly: 0.6 }], power: 0.68 },
  { id: 'eat', name: 'Did You Eat?', as: 'sister', far: true, make: () => [{ g: 3, k: 'shot', fly: 1.35, arc: 2.6 }, { g: 1.5, k: 'shot', fly: 1.35, arc: 2.6 }, { g: 1.5, k: 'shot', fly: 0.6 }], power: 0.52 },
  { id: 'windy', name: "It's Windy Up Here", as: 'sister', make: () => [{ g: 3.5, k: 'wave' }, { g: 2.5, k: 'wave' }], power: 0.68 },
  { id: 'fixing', name: 'Always Fixing Something', as: 'sister', make: () => [{ g: 3 }, { g: 1.5 }, { g: 0.75 }, { g: 0.75 }], power: 0.4 },
  { id: 'ninth', name: 'The Ninth of June', as: 'mags', arrive: 1.1, make: () => [{ g: 5, fake: 1.05 }, { g: 2.5, p: 0.8 }], power: 0.82 },
  { id: 'ask', name: 'Ask Him', as: 'mags', far: true, make: () => [{ g: 4, k: 'beam', beep: 1 }, { g: 2.5, k: 'beam', beep: 1 }], power: 0.62 },
  { id: 'needon', name: 'I Need It On', as: 'teo', all: true, far: true, make: () => [{ g: 3.5, k: 'stomp' }, { g: 2, k: 'stomp' }, { g: 1.5, k: 'stomp' }], power: 0.52 },
  { id: 'stay', name: 'Stay On', as: 'teo', make: () => [{ g: 4, hold: 0.7 }, { g: 2.5, hold: 0.5 }], power: 0.72 },
];
const said = (key: keyof typeof L, as: string | ((i: number) => string)): { who: string; text: string }[] => (L[key] as readonly (readonly [string, string])[]).map(([who, text], i) => ({ who: who === 'PERSONA' ? `PERSONA, AS ${typeof as === 'string' ? as : as(i)}` : who, text }));
const first = said('the-first-voices', (i) => (i < 2 ? 'VOLT' : 'BRAM'));
/** What is said at the start of its first turn in each voice. */
(T as any).voices = { volt: first.slice(0, 2), bram: first.slice(2) };
T.words.persona = { 2: said('when-its-half-beaten', 'SOMEBODY NEW'), 3: said('the-last-voices', (i) => (i < 2 ? 'MAGS' : 'TEO')) };
