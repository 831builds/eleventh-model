/** Everybody who speaks: their colour in the talk box, how high their voice is, and what they look like. */
import { glow, type Rig } from './engine';
import * as H from './heroes';
import { ballcap, beard, bandana, breather, build, bun, child, crop, eyeshade, glasses, headset, hood, human, jacket, lens, loftShirt, long, longCoat, mask, moustache, peaked, plait, puffs, wideHat, vest, apron, type Face, type Frame, type Human, type Metal } from './heroes';
import { CAST3 } from './cast3';
import { loader } from './foes';
import { boltz } from './people';

export interface Person { /** What it says over their words, when that isn't the name in the script. */ name?: string; tint: string; pitch: number; rig?: () => Rig; far?: number }

const FACE: Face = { ...H.TEO, w: 1, jaw: 0.7, chin: 0.6, nose: 1, noseW: 1.05, cheek: 1, age: 0.6, lip: 0.95, lids: -0.24, brow: 0.9, stubble: 0, arch: 0.2, smile: 0, smirk: 0.15 };
const FRAME: Frame = { hips: 0.92, arm: 0.275, fore: 0.255, sx: 0.178, thigh: 0.43, lx: 0.086, neck: 0.505 };
const iron = (shell: string, light: string): Metal => ({ shell, frame: '#5b626c', light });
const who = (face: Partial<Face>, o: Partial<Human> & Pick<Human, 'top' | 'dress'>, frame: Partial<Frame> = {}): Rig => human({ face: { ...FACE, ...face }, frame: { ...FRAME, ...frame }, fat: 1.05, pants: '#34383f', cuff: 0.09, boots: ['#3a2f28', '#161412', '#5a5248', 0.16], ...o });
const cloth = (color: string, fat = 1): Human['sleeve'] => ({ color, stuff: H.CLOTH, fat });

/* ---- Chapter 1: the Night Market and the hospital ---- */
const volt = (): Rig => build(who({ skin: '#8a5a3e', hair: '#c9c4bb', age: 1.6, w: 1.05, jaw: 0.8, smile: 0.3, smirk: 0.5, iris: '#3b2415', lipTone: [0.3, 0.08, 0.07] }, {
  fat: 1.2, pants: '#3b3a34', boots: ['#c9a227', '#2a2410', '#c9a227', 0.2], sleeve: cloth('#5a4a63', 1.15), gloves: { color: '#2b2d33', tips: true },
  dress: (b, q) => { loftShirt(b, '#5a4a63', 1.04); vest(b, q, '#3d4a3a', (bb, x, y, z, i) => { bb.put('torso', H.cyl(0.014, 0.014, 0.062, 12, 0.003), ['#d9a53a', '#b8452f', '#2f7f8a', '#8a9a3a'][i % 4], H.PLASTIC, { x: x * 1.04, y, z: z + 0.008 }).put('torso', H.cyl(0.006, 0.006, 0.01, 8, 0.001), '#cfd6de', H.BARE, { x: x * 1.04, y: y + 0.035, z: z + 0.008 }); }); },
  top: [plait('#c9c4bb', '#e6e2da', 1), lens(1, '#9fe8ff')],
}, { hips: 0.82, thigh: 0.38, sx: 0.186 }), 1.1, 0.95);
const linh = (): Rig => who({ skin: '#d9ab86', hair: '#1a1513', w: 0.97, jaw: 0.5, nose: 0.86, noseW: 1.05, age: 0.4, iris: '#2e1c12', lipTone: [0.42, 0.11, 0.1], smirk: 0.3, lids: -0.2 }, {
  pants: '#2f3340', sleeve: cloth('#8c3b34', 0.95), mods: { handR: iron('#c9ced6', '#ffb347') },
  dress: (b, q) => { loftShirt(b, '#8c3b34', 0.96); apron(b, q, '#d8cdb8', 0.9); }, top: [bun('#1a1513', '#c43f55'), bandana('#2f6f78', 'x')],
}, { hips: 0.88, thigh: 0.41, sx: 0.168 });
const dov = (): Rig => who({ skin: '#c79471', hair: '#4a3a2c', age: 1.1, w: 1.03, nose: 1.25, noseW: 1.2, jaw: 0.8, smile: 0.4, smirk: -0.4, iris: '#5a4a2a' }, {
  fat: 1.14, pants: '#4a3f35', sleeve: cloth('#2f7a6b', 1.08),
  dress: (b) => { loftShirt(b, '#2f7a6b', 1.06); for (let i = 0; i < 26; i++) { const a = -1.1 + (i % 9) * 0.28; const y = -0.05 + Math.floor(i / 9) * 0.14 + (i % 2) * 0.05; b.put('torso', H.ball(0.016, 8), ['#ffcf5a', '#ff7f5a', '#f4efe2'][i % 3], H.CLOTH, { x: Math.sin(a) * 0.176, y, z: Math.cos(a) * 0.142 + 0.006, sz: 0.3 }); } b.put('torso', H.rbox(0.13, 0.16, 0.05, 0.015), '#2a2d33', H.PLASTIC, { y: 0.2, z: 0.165 }).put('torso', H.cyl(0.036, 0.036, 0.012, 20, 0.003), '#8a8f98', H.BARE, { y: 0.17, z: 0.194, rx: Math.PI / 2 }).put('torso', H.rbox(0.07, 0.014, 0.006, 0.002), '#ffb347', glow(1.2), { y: 0.245, z: 0.192 }); for (const [x, h] of [[0.12, 0.42], [0.145, 0.55], [0.17, 0.36]]) b.put('torso', H.cyl(0.0025, 0.004, h, 6, 0.001), '#cfd6de', H.BARE, { x, y: 0.28 + h / 2, z: 0.16 }); },
  top: [crop('#4a3a2c'), moustache('#4a3a2c', '#6a5540', 0.075, 0.15)],
}, { hips: 0.89 });
const pete = (): Rig => build(who({ skin: '#e0b79a', hair: '#8a4a2a', age: 0.8, w: 0.93, jaw: 0.4, chin: 0.8, nose: 1.2, noseW: 0.85, cheek: 1.4, smirk: 0.6, iris: '#3f6a5a' }, {
  fat: 0.92, pants: '#3a3340', sleeve: cloth('#d8d0bd', 0.88), mods: { eyeL: '#ffd84a' },
  dress: (b, q) => { loftShirt(b, '#d8d0bd', 0.94); vest(b, q, '#4a2f3a', (bb, x, y, z, i) => { if (i % 5 === 0) bb.put('torso', H.cyl(0.004, 0.004, 0.09, 6, 0.001), ['#c43f55', '#2f6f78', '#d9a53a'][i % 3], H.PLASTIC, { x, y, z: z + 0.006 }); }); },
  top: [crop('#8a4a2a'), eyeshade('#2f9a5a'), moustache('#8a4a2a', '#a8623c', 0.03, 0.05)],
}, { hips: 0.96, thigh: 0.45, sx: 0.164 }), 0.95, 1.02);
const reader = (): Rig => who({ skin: '#b98a6a', hair: '#bdb6a8', age: 1.9, w: 1, nose: 1.2, lids: -0.12, iris: '#4a5a6a', beard: 1, under: [0.3, 0.26, 0.21] }, {
  pants: '#3d3a36', sleeve: cloth('#4d4638', 1.06),
  dress: (b, q) => { loftShirt(b, '#a89c84', 0.88); longCoat(b, q, '#4d4638', '#39342a'); b.put('foreL', H.strap([[0.02, -0.33, 0.06], [0.03, -0.42, 0.12], [0.03, -0.62, 0.13], [0.02, -0.85, 0.11]], 0.055, 0.0015, 14), '#efe8d6', H.CLOTH); },
  top: [crop('#bdb6a8'), beard('#c9c2b4', '#e6e0d4', 0.17, 0.5), glasses('#3a3d42', null, 0.018, 0.0145, 2.1)],
}, { hips: 0.9 });
const reyes = (): Rig => who({ skin: '#7d4f35', hair: '#17110e', age: 0.8, w: 0.98, jaw: 0.6, lids: -0.14, noseW: 1.2, lip: 1.15, iris: '#2e1a10', lipTone: [0.26, 0.08, 0.07], smile: -0.2 }, {
  pants: '#2f6f78', boots: ['#d8d8d8', '#f0f0f0', '#9aa0a8', 0.12], sleeve: cloth('#2f6f78', 0.96), mods: { handR: iron('#e6ebf0', '#7dffb0') },
  dress: (b, q) => { loftShirt(b, '#2f6f78', 0.84); jacket(b, q, '#c9ced6', '#aeb5bf'); b.put('torso', H.strap([[-0.06, 0.3, 0.15], [-0.075, 0.42, 0.11], [0, 0.5, -0.07], [0.075, 0.42, 0.11], [0.05, 0.2, 0.158], [0.02, 0.12, 0.158]], 0.005, 0.005, 40, 0.42), '#23262c', H.LEATHER).put('torso', H.cyl(0.018, 0.018, 0.01, 18, 0.003), '#cfd6de', H.BARE, { x: 0.02, y: 0.11, z: 0.162, rx: Math.PI / 2 }); },
  top: [bun('#17110e', '#7dffb0'), mask('#cfe6ee', true)],
}, { hips: 0.91, sx: 0.17 });
/** Eighty-one, fourth floor, one chair. */
const rosa = (): Rig => who({ skin: '#c99a78', hair: '#e8e6e2', age: 1.9, w: 0.97, jaw: 0.4, cheek: 1.2, nose: 1, lids: -0.05, iris: '#4a3222', smile: 0.4 }, {
  fat: 1.03, pants: '#5a4a5f', sleeve: cloth('#8a5a7a', 1.02),
  dress: (b, q) => { loftShirt(b, '#8a5a7a', 0.92); apron(b, q, '#e8ddc8'); }, top: [bun('#e8e6e2', '#8a5a7a'), glasses('#7a5a3a', null, 0.019, 0.016, 2.2)],
}, { hips: 0.8, sx: 0.17 });
/** Volt's niece, on the fourth floor. */
const imani = (): Rig => child(who({ skin: '#7a4c33', hair: '#17110e', age: 0, w: 1, jaw: 0.3, chin: 0.3, nose: 0.62, noseW: 1.2, cheek: 0.4, lids: -0.38, lip: 1.1, brow: 0.6, smile: 0.4, iris: '#2a1a10' }, {
  fat: 1, pants: '#cfe3ea', boots: ['#e8e2d0', '#c9c2b0', '#8a8272', 0.1], sleeve: { color: '#cfe3ea', stuff: H.SHELL, fat: 1.1 },
  dress: (b) => { loftShirt(b, '#cfe3ea', 0.95); }, top: [puffs('#17110e', '#ffd84a'), mask('#e8f4f8')],
}));
const nadia = (): Rig => child(who({ skin: '#9a6544', hair: '#1a1210', age: 0, w: 1, jaw: 0.3, chin: 0.3, nose: 0.62, noseW: 1.1, cheek: 0.4, lids: -0.42, lip: 1, brow: 0.6, smile: 0.5, iris: '#3a2214' }, {
  fat: 1.02, pants: '#4a5a78', boots: ['#c43f55', '#7a1f30', '#c43f55', 0.2], sleeve: { color: '#e0b428', stuff: H.SHELL, fat: 1.15 },
  dress: (b, q) => { loftShirt(b, '#c96a4a', 0.9); jacket(b, q, '#e0b428', '#c49a1c', H.SHELL, 0.2); b.put('torso', H.rbox(0.09, 0.08, 0.07, 0.02), '#8fd0ff', H.PLASTIC, { x: 0.17, y: 0.53, z: 0 }).put('torso', H.rbox(0.06, 0.05, 0.05, 0.015), '#d8dde4', H.PLASTIC, { x: 0.17, y: 0.6, z: 0.005 }); for (const s of [-1, 1]) b.put('torso', H.ball(0.009, 8), '#5dffe6', glow(2), { x: 0.17 + s * 0.014, y: 0.605, z: 0.032 }); },
  top: [puffs('#1a1210', '#e14a7d')],
}));

/* ---- Chapter 2: the port and the ship ---- */
const oduya = (): Rig => who({ skin: '#5a3826', hair: '#8f8a82', age: 1.2, w: 1.04, jaw: 0.95, noseW: 1.3, lip: 1.1, iris: '#24140c', lipTone: [0.17, 0.06, 0.05], beard: 0.95, under: [0.2, 0.18, 0.16] }, {
  fat: 1.14, pants: '#1d2430', sleeve: cloth('#1f2b40', 1.12), gloves: { color: '#15171b', tips: false },
  dress: (b, q) => { loftShirt(b, '#c9c4b8', 0.9); longCoat(b, q, '#1f2b40', '#16202f'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.put('torso', H.cyl(0.011, 0.011, 0.007, 14, 0.002), '#d9b45a', H.BARE, { x: s * 0.075, y: 0.06 + i * 0.1, z: 0.152, rx: Math.PI / 2 }); },
  top: [crop('#8f8a82'), peaked('#e8e6de', '#1f2b40', '#d9b45a'), beard('#8f8a82', '#b3aea6', 0.03, 0.25)],
}, { hips: 0.94, sx: 0.19 });
const bram = (): Rig => build(who({ skin: '#dba58a', hair: '#a3431f', age: 0.7, w: 1.08, jaw: 1, chin: 0.9, nose: 1.1, noseW: 1.25, iris: '#4a7a8a', beard: 1, under: [0.32, 0.12, 0.05], smirk: 0.3 }, {
  fat: 1.25, pants: '#3a4048', sleeve: cloth('#7a2f2a', 1.2), mods: { armR: iron('#d9a53a', '#ff7a2e') },
  dress: (b, q) => { loftShirt(b, '#7a2f2a', 1.1); vest(b, q, '#d96a1f', (bb, x, y, z, i) => { if (i % 3 === 0) bb.put('torso', H.cyl(0.013, 0.013, 0.006, 14, 0.002), ['#e8e2d0', '#d9b45a', '#2f6f78'][i % 4 % 3], H.PLASTIC, { x, y, z: z + 0.006, rx: Math.PI / 2 }); }); },
  top: [crop('#a3431f'), beard('#a3431f', '#c9602c', 0.15, 0.6), bandana('#2a2d33', '')],
}, { hips: 0.95, sx: 0.196 }), 1.14, 1.06);
const quill = (): Rig => who({ skin: '#caa184', hair: '#5a5a5a', age: 1.3, w: 0.95, jaw: 0.5, cheek: 1.3, lids: -0.12, iris: '#5a6a5a', smile: -0.5 }, {
  fat: 0.98, pants: '#2f3a34', sleeve: cloth('#3f5a4a', 0.96),
  dress: (b, q) => { loftShirt(b, '#d8d8d0', 0.84); jacket(b, q, '#3f5a4a', '#2f4438'); b.put('torso', H.strap([[-0.04, 0.45, 0.11], [0, 0.3, 0.16], [0.02, 0.14, 0.165]], 0.004, 0.004, 14), '#d9b45a', H.BARE).put('torso', H.cyl(0.016, 0.022, 0.05, 14, 0.004), '#6a3f22', H.LEATHER, { x: 0.02, y: 0.12, z: 0.17 }); for (const s of [-1, 1]) b.put('torso', H.rbox(0.07, 0.012, 0.05, 0.004), '#d9b45a', H.CLOTH, { x: s * 0.15, y: 0.44, z: 0, rz: s * -0.4 }); },
  top: [crop('#5a5a5a'), breather('#5b6a5e', '#7dffb0'), peaked('#3f5a4a', '#26382e', '#cfd6de')],
}, { hips: 0.93, sx: 0.168 });
const xiaomeng = (): Rig => who({ skin: '#e3b893', hair: '#3f8fd0', age: 0.05, w: 0.98, jaw: 0.5, nose: 0.85, noseW: 1.05, lids: -0.24, lip: 1.05, iris: '#2a1a10', arch: 0.6, smirk: 0.3 }, {
  pants: '#23262e', sleeve: { color: '#5a6a4a', stuff: H.SHELL, fat: 1.22 }, gloves: { color: '#1d1f24', tips: true }, mods: { temple: '#3fd0ff', spine: '#3fd0ff' },
  dress: (b, q) => { loftShirt(b, '#23262e', 0.88); jacket(b, q, '#5a6a4a', '#c9b48a', H.SHELL, 0.24); }, top: [crop('#3f8fd0'), headset('#e8e6de', '#3fd0ff')],
}, { hips: 0.87, thigh: 0.41, sx: 0.176 });
const docker = (n: number) => (): Rig => who({ skin: ['#7a4c33', '#d0a183', '#b07a58', '#5f3d2a'][n % 4], hair: ['#1a1512', '#6a4a2c', '#2a2320', '#3a3a3a'][n % 4], age: 0.3 + n * 0.25, w: 0.96 + (n % 3) * 0.04, jaw: 0.5 + (n % 3) * 0.25, nose: 0.9 + (n % 4) * 0.1, noseW: 1 + (n % 3) * 0.12, stubble: n % 2 ? 0.6 : 0 }, {
  pants: ['#3a4048', '#4a3f35', '#2f3340'][n % 3], sleeve: cloth(['#4a5a6a', '#7a5a34', '#5a3a4a', '#3f5a4a'][n % 4]), mods: ([{ handL: iron('#d9a53a', '#ff7a2e') }, { legR: iron('#7d7466', '#ffb347') }, { armL: iron('#4a5a6a', '#8fd0ff') }, {}] as Human['mods'][])[n % 4],
  dress: (b, q) => { loftShirt(b, ['#4a5a6a', '#7a5a34', '#5a3a4a', '#3f5a4a'][n % 4]); if (n % 2 === 0) vest(b, q, '#d96a1f', () => {}); },
  top: ([[crop('#1a1512'), ballcap('#23262c', '#d96a1f')], [crop('#6a4a2c'), hood('#7a5a34', '#4a3a22')], [bun('#2a2320', '#d96a1f'), headset('#2a2d33', '#ffb347')], [crop('#3a3a3a'), wideHat('#4a4a44', '#23262c', 0.17)]] as Human['top'][])[n % 4],
}, { hips: 0.88 + (n % 3) * 0.04, sx: 0.172 + (n % 3) * 0.008 });
/** People of the market and the docks who only have a line or two. */
const shopper = (n: number) => (): Rig => who({ skin: ['#c79471', '#6a4530', '#e0b79a', '#a06c4a', '#8a5a3e'][n % 5], hair: ['#2a2320', '#17110e', '#b0632c', '#8f8a82', '#4a3a2c'][n % 5], age: 0.2 + (n % 5) * 0.35, w: 0.95 + (n % 4) * 0.03, jaw: 0.45 + (n % 3) * 0.2, nose: 0.85 + (n % 5) * 0.09, noseW: 0.95 + (n % 4) * 0.1, smile: (n % 3) * 0.25 - 0.2 }, {
  pants: ['#34383f', '#4a3f45', '#3b3a34'][n % 3], sleeve: cloth(['#7a4a5a', '#4b6a5a', '#8a6a3a', '#4a4f6a', '#6a3a34'][n % 5]), mods: ([{}, { handR: iron('#5fb0a0', '#ff4fa0') }, { eyeR: '#5fffe6' }, {}, { armR: iron('#c9ced6', '#5fffe6') }] as Human['mods'][])[n % 5],
  dress: (b, q) => { const c = ['#7a4a5a', '#4b6a5a', '#8a6a3a', '#4a4f6a', '#6a3a34'][n % 5]; if (n % 2) { loftShirt(b, '#c9c4b8', 0.86); longCoat(b, q, c, '#2a2a2e'); } else loftShirt(b, c); },
  top: ([[long('#2a2320')], [crop('#17110e'), hood('#4b6a5a', '#2c3f36')], [crop('#b0632c'), mask('#e0d8c8')], [crop('#8f8a82'), wideHat('#6a5a44', '#2a2320', 0.19)], [crop('#4a3a2c'), beard('#4a3a2c', '#6a5540', 0.05, 0.4), ballcap('#6a3a34', '#e8e2d0')]] as Human['top'][])[n % 5],
}, { hips: 0.86 + (n % 4) * 0.03 });

export const CAST: Record<string, Person> = {
  MAGS: { tint: '#ffb03a', pitch: 220, rig: H.mags }, TEO: { tint: '#49e2d0', pitch: 330, rig: H.teo }, INES: { tint: '#ff7fae', pitch: 392, rig: H.ines }, SAL: { tint: '#d8d6d0', pitch: 165, rig: H.sal, far: 1.25 },
  BOLTZ: { tint: '#9dffc4', pitch: 523, rig: boltz, far: 3.1 }, ELEVEN: { tint: '#dff6ff', pitch: 440 }, '': { tint: '#9fb0cc', pitch: 0 },
  VOLT: { tint: '#ffd84a', pitch: 247, rig: volt }, LINH: { tint: '#ff8f7a', pitch: 349, rig: linh }, DOV: { tint: '#7fe0b0', pitch: 185, rig: dov, far: 1.25 }, PETE: { tint: '#b6ff8a', pitch: 277, rig: pete }, READER: { tint: '#cbb9f0', pitch: 147, rig: reader, far: 1.3 },
  ROSA: { tint: '#e8b8d8', pitch: 290, rig: rosa }, BOOK: { name: 'MAN WITH A BOOK', tint: '#c8c0d0', pitch: 200, rig: shopper(4) },
  IMANI: { tint: '#ffd84a', pitch: 470, rig: imani, far: 1 }, OTIS: { tint: '#c8c0d0', pitch: 170, rig: shopper(3) }, GATE: { name: 'THE GATE', tint: '#9fe0ff', pitch: 420 },
  REYES: { tint: '#8fe6ff', pitch: 311, rig: reyes }, NADIA: { tint: '#ffe08a', pitch: 494, rig: nadia, far: 1 }, HUANG: { tint: '#9be07a', pitch: 196 }, AMODEI: { tint: '#e8d0b8', pitch: 208 }, HINTON: { tint: '#c9d8e8', pitch: 175 },
  ODUYA: { tint: '#e8c98a', pitch: 131, rig: oduya, far: 1.3 }, BRAM: { tint: '#ff9a5a', pitch: 123, rig: bram, far: 1.4 }, QUILL: { tint: '#a8d0b0', pitch: 233, rig: quill }, XIAOMENG: { tint: '#7fc8ff', pitch: 370, rig: xiaomeng }, UNIT7: { name: 'UNIT 7', tint: '#ffd98a', pitch: 110, rig: loader('#d9a02c', '#4a5a6a', '#ffe9b0'), far: 2.1 }, HOOK: { tint: '#ff9f7a', pitch: 98, rig: loader('#b5482f', '#3a4048', '#ffd0a0', '#e8e2d0'), far: 2.1 }, LINE: { tint: '#8ab8ff', pitch: 92, rig: loader('#3f6f9a', '#2f3a44', '#b0dcff', '#d96a1f'), far: 2.1 }, HARBOR: { name: 'THE HARBORMASTER', tint: '#ffb0a0', pitch: 300 }, TAG: { name: 'TAGGER', tint: '#ffe08a', pitch: 500 }, LIANG: { tint: '#f0b0a0', pitch: 262 },
  ...CAST3,
  ...Object.fromEntries([0, 1, 2, 3].map((n) => [`DOCKER${n}`, { name: ['DOCK WORKER', 'WINCH OPERATOR', 'RIGGER', 'NIGHT SHIFT'][n], tint: '#d8c0a0', pitch: 160 + n * 24, rig: docker(n) }])),
  ...Object.fromEntries([0, 1, 2, 3, 4].map((n) => [`TOWN${n}`, { name: ['OLD NEIGHBOR', 'SOCK LADY', 'PATIENT', 'FISH MAN', 'MAN WITH A BOOK'][n], tint: '#c8c0d0', pitch: 180 + n * 30, rig: shopper(n) }])),
};
