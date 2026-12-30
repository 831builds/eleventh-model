import { ball, cable, CERAMIC, CHROME, cyl, glow, PAINT, rbox, Rig, ring, RUBBER, STEEL, type Stuff } from './engine';

const SKIN: Stuff = [0.62, 0, 0, 0];
const CLOTH: Stuff = [0.82, 0, 0, 0.25];
const WETCOAT: Stuff = [0.3, 0.02, 0, 0.12];

export interface Look {
  coat: string; trim: string; pants: string; skin: string; hair: string; boots?: string;
  hat?: 'hardhat' | 'beanie' | 'hood'; hatColor?: string; beard?: string; pack?: string; wide?: number; tall?: number; headset?: boolean; goggles?: boolean; blanket?: string;
}

/** Everybody human is built here. They face +z and stand on y = 0, a little big in the head so faces read from far away. */
export function person(o: Look): Rig {
  const w = o.wide ?? 1;
  const h = o.tall ?? 1;
  const r = new Rig();
  r.joint('hips', null, 0, 0.84 * h, 0).joint('torso', 'hips', 0, 0.06, 0).joint('head', 'torso', 0, 0.62, 0.02);
  r.add('hips', rbox(0.38 * w, 0.22, 0.26, 0.08), o.pants, CLOTH);
  r.add('torso', rbox(0.5 * w, 0.6, 0.34, 0.13), o.coat, WETCOAT, { y: 0.28 }).add('torso', rbox(0.54 * w, 0.18, 0.38, 0.07), o.coat, WETCOAT, { y: 0.0 })
    .add('torso', rbox(0.515 * w, 0.055, 0.355, 0.02), o.trim, glow(0.55), { y: 0.2 }).add('torso', rbox(0.03, 0.56, 0.02, 0.008), '#20242b', RUBBER, { y: 0.28, z: 0.172 })
    .add('torso', ring(0.15, 0.055, 16), o.coat, WETCOAT, { y: 0.57, rx: Math.PI / 2 });
  for (const x of [-0.15, 0.15]) r.add('torso', rbox(0.13 * w, 0.11, 0.03, 0.012), o.coat, CLOTH, { x: x * w, y: 0.06, z: 0.19 });
  if (o.pack) {
    r.add('torso', rbox(0.38, 0.44, 0.2, 0.07), o.pack, CLOTH, { y: 0.3, z: -0.26 }).add('torso', cyl(0.012, 0.018, 0.62, 6), '#aab2bd', CHROME, { x: 0.14, y: 0.75, z: -0.3 })
      .add('torso', ball(0.03, 8), '#33ffe0', glow(3), { x: 0.14, y: 1.07, z: -0.3 }).add('torso', cyl(0.07, 0.07, 0.1, 12), '#2a3037', STEEL, { x: -0.1, y: 0.46, z: -0.37, rx: Math.PI / 2 });
    r.both((s) => { r.add('torso', rbox(0.06, 0.5, 0.03, 0.01), '#2a2320', CLOTH, { x: s * 0.15, y: 0.32, z: 0.175 }); });
  } else r.add('torso', rbox(0.5 * w, 0.09, 0.36, 0.03), '#4a3322', CLOTH, { y: -0.02 }).add('torso', rbox(0.12, 0.16, 0.08, 0.02), '#8a5a2a', CLOTH, { x: 0.26 * w, y: -0.06, z: 0.06 });
  if (o.blanket) r.add('torso', cyl(0.24, 0.46, 0.72, 14), o.blanket, CLOTH, { y: 0.2, z: -0.02 });
  // head
  r.add('head', cyl(0.075, 0.085, 0.12, 10), o.skin, SKIN, { y: -0.02 }).add('head', ball(0.2, 20), o.skin, SKIN, { y: 0.19, sy: 1.12, sz: 0.98 }).add('head', rbox(0.055, 0.07, 0.07, 0.025), o.skin, SKIN, { y: 0.165, z: 0.205 })
    .add('head', rbox(0.085, 0.016, 0.02, 0.006), '#8a4a40', SKIN, { y: 0.085, z: 0.186 });
  r.both((s) => {
    r.add('head', ball(0.027, 10), '#fbfbf6', CERAMIC, { x: s * 0.075, y: 0.215, z: 0.178 }).add('head', ball(0.017, 8), '#1c1512', CERAMIC, { x: s * 0.073, y: 0.213, z: 0.197 })
      .add('head', rbox(0.07, 0.018, 0.025, 0.007), o.hair, CLOTH, { x: s * 0.077, y: 0.262, z: 0.188, rz: s * -0.1 }).add('head', ball(0.036, 8), o.skin, SKIN, { x: s * 0.2, y: 0.185, z: 0 });
  });
  if (o.hat !== 'hood') r.add('head', ball(0.208, 18), o.hair, CLOTH, { y: 0.222, z: -0.035, sy: 1.03 });
  if (o.beard) r.add('head', ball(0.15, 14), o.beard, CLOTH, { y: 0.07, z: 0.085, sy: 0.85 });
  if (o.hat === 'hardhat') r.add('head', ball(0.235, 20), o.hatColor!, PAINT, { y: 0.27, sy: 0.82 }).add('head', cyl(0.275, 0.275, 0.025, 24, 0.01), o.hatColor!, PAINT, { y: 0.27, z: 0.03 }).add('head', rbox(0.05, 0.05, 0.36, 0.02), o.hatColor!, PAINT, { y: 0.45 })
    .add('head', cyl(0.045, 0.05, 0.06, 12, 0.01), '#2a2d33', STEEL, { y: 0.34, z: 0.23, rx: Math.PI / 2 }).add('head', cyl(0.036, 0.036, 0.02, 12, 0.004), '#fff3cf', glow(5), { y: 0.34, z: 0.265, rx: Math.PI / 2 });
  if (o.hat === 'beanie') r.add('head', ball(0.225, 18), o.hatColor!, CLOTH, { y: 0.275, z: -0.02, sy: 0.88 }).add('head', ring(0.2, 0.038, 20), o.hatColor!, CLOTH, { y: 0.262, z: -0.01, rx: Math.PI / 2 - 0.08 });
  if (o.hat === 'hood') r.add('head', ball(0.25, 18), o.coat, WETCOAT, { y: 0.2, z: -0.07, sy: 1.1 });
  if (o.goggles) r.both((s) => { r.add('head', cyl(0.055, 0.055, 0.05, 14, 0.01), '#3a2a1c', STEEL, { x: s * 0.07, y: 0.345, z: 0.17, rx: Math.PI / 2 - 0.4 }).add('head', cyl(0.04, 0.04, 0.02, 14, 0.004), '#ffb347', glow(0.9), { x: s * 0.07, y: 0.357, z: 0.195, rx: Math.PI / 2 - 0.4 }); });
  if (o.headset) r.add('head', ring(0.225, 0.022, 20, Math.PI), '#20242b', RUBBER, { y: 0.2 }).add('head', cyl(0.065, 0.065, 0.05, 14), '#20242b', RUBBER, { x: 0.225, y: 0.19, rz: Math.PI / 2 }).add('head', cyl(0.065, 0.065, 0.05, 14), '#20242b', RUBBER, { x: -0.225, y: 0.19, rz: Math.PI / 2 })
    .add('head', cable([[0.22, 0.15, 0.03], [0.2, 0.06, 0.15], [0.08, 0.05, 0.23]], 0.01), '#20242b', RUBBER).add('head', ball(0.022, 8), '#33ffe0', glow(1.6), { x: 0.08, y: 0.05, z: 0.235 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.29 * w, 0.5, 0).joint(`fore${n}`, `arm${n}`, s * 0.02, -0.27, 0);
    r.add(`arm${n}`, ball(0.1, 12), o.coat, WETCOAT).add(`arm${n}`, cyl(0.082, 0.072, 0.3, 12), o.coat, WETCOAT, { x: s * 0.01, y: -0.14 });
    r.add(`fore${n}`, cyl(0.076, 0.068, 0.26, 12), o.coat, WETCOAT, { y: -0.12 }).add(`fore${n}`, cyl(0.079, 0.079, 0.045, 12, 0.01), o.trim, glow(0.45), { y: -0.2 }).add(`fore${n}`, ball(0.062, 10), o.skin, SKIN, { y: -0.29 });
    r.joint(`leg${n}`, 'hips', s * 0.105 * w, -0.06, 0).joint(`foot${n}`, `leg${n}`, 0, -0.38 * h, 0);
    r.add(`leg${n}`, cyl(0.1, 0.082, 0.42 * h, 12), o.pants, CLOTH, { y: -0.19 * h });
    r.add(`foot${n}`, cyl(0.08, 0.085, 0.34 * h, 12), o.boots ?? '#2a221c', RUBBER, { y: -0.16 * h }).add(`foot${n}`, rbox(0.15, 0.12, 0.28, 0.05), o.boots ?? '#2a221c', RUBBER, { y: -0.34 * h, z: 0.055 });
  });
  r.mark('top', 'head', 0, 0.62, 0).mark('face', 'head', 0, 0.17, 0).mark('hand', 'foreR', 0, -0.3, 0.05).mark('core', 'torso', 0, 0.3, 0.2);
  return r.build('#8fb8ff', 0.45);
}

export const LOOKS = {
  mags: { coat: '#d9a11c', trim: '#eef3ff', pants: '#2b3444', skin: '#c98d68', hair: '#5d5550', hat: 'hardhat', hatColor: '#e8641a', wide: 1.08, tall: 0.97 },
  teo: { coat: '#1d6f78', trim: '#ffb347', pants: '#3a3340', skin: '#8a5a3c', hair: '#17120f', hat: 'beanie', hatColor: '#c43f55', pack: '#5a4632', goggles: true, wide: 0.92, tall: 1.05 },
  sal: { coat: '#6a5a4a', trim: '#8a8f99', pants: '#33302c', skin: '#d8a888', hair: '#d8d6d0', beard: '#dcdad4', blanket: '#7a3f3a', wide: 1.02, tall: 0.95 },
  ines: { coat: '#4a3a6a', trim: '#e14a7d', pants: '#24242c', skin: '#e2b08e', hair: '#2a1a16', headset: true },
} satisfies Record<string, Look>;

/** A lecture robot from 1985: a television for a head, a bow tie, and a pointer it is far too fond of. */
export function boltz(): Rig {
  const BEIGE = '#cdbf9c';
  const BROWN = '#5a4330';
  const r = new Rig();
  r.joint('hips', null, 0, 0.62, 0).joint('torso', 'hips', 0, 0.1, 0).joint('head', 'torso', 0, 1.0, 0.04);
  r.add('hips', rbox(0.62, 0.22, 0.5, 0.06), '#33363c', STEEL);
  r.add('torso', rbox(0.86, 0.92, 0.58, 0.1), BEIGE, PAINT, { y: 0.46 }).add('torso', rbox(0.7, 0.4, 0.05, 0.03), BROWN, PAINT, { y: 0.54, z: 0.29 });
  // tape reels
  r.both((s) => { r.add('torso', cyl(0.145, 0.145, 0.05, 22, 0.012), '#d8dce2', CHROME, { x: s * 0.17, y: 0.55, z: 0.33, rx: Math.PI / 2 }).add('torso', cyl(0.05, 0.05, 0.06, 12, 0.01), '#1c1e22', RUBBER, { x: s * 0.17, y: 0.55, z: 0.345, rx: Math.PI / 2 }); });
  for (let i = 0; i < 6; i++) r.add('torso', rbox(0.07, 0.05, 0.03, 0.01), ['#ff5a4a', '#ffc75a', '#7dffb0', '#ffc75a', '#e8e2d0', '#ff5a4a'][i], glow(i % 2 ? 1.6 : 0.5), { x: -0.27 + i * 0.108, y: 0.24, z: 0.3 });
  for (let i = 0; i < 5; i++) r.add('torso', rbox(0.5, 0.025, 0.02, 0.006), '#3a2c20', RUBBER, { y: 0.06 + i * 0.03, z: 0.295 });
  // the bow tie
  r.both((s) => { r.add('torso', cyl(0.02, 0.105, 0.2, 4, 0.01), '#b3203a', PAINT, { x: s * 0.11, y: 0.93, z: 0.31, rz: s * Math.PI / 2, ry: 0 }); });
  r.add('torso', ball(0.05, 10), '#8a1228', PAINT, { y: 0.93, z: 0.33 }).add('torso', cyl(0.09, 0.11, 0.16, 12), '#7d828c', STEEL, { y: 0.98 });
  // television head
  r.add('head', rbox(0.78, 0.6, 0.56, 0.1), BEIGE, PAINT, { y: 0.34 }).add('head', rbox(0.56, 0.44, 0.06, 0.06), '#101814', CERAMIC, { x: -0.06, y: 0.35, z: 0.27 }).add('head', rbox(0.5, 0.38, 0.03, 0.05), '#0f4a34', glow(0.7), { x: -0.06, y: 0.35, z: 0.295 });
  for (const x of [-0.17, 0.05]) r.add('head', rbox(0.075, 0.13, 0.02, 0.012), '#9dffc4', glow(3), { x, y: 0.39, z: 0.312 });
  r.add('head', rbox(0.18, 0.025, 0.02, 0.008), '#9dffc4', glow(2.4), { x: -0.06, y: 0.235, z: 0.312 });
  for (let i = 0; i < 2; i++) r.add('head', cyl(0.035, 0.035, 0.04, 12, 0.008), '#33363c', STEEL, { x: 0.31, y: 0.46 - i * 0.13, z: 0.29, rx: Math.PI / 2 });
  r.both((s) => { r.add('head', cyl(0.01, 0.014, 0.6, 6, 0.003), '#c7ccd6', CHROME, { x: s * 0.16, y: 0.88, z: -0.05, rz: -s * 0.5 }).add('head', ball(0.025, 8), '#ff5a4a', glow(1.5), { x: s * 0.305, y: 1.14, z: -0.05 }); });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.52, 0.72, 0).joint(`fore${n}`, `arm${n}`, s * 0.02, -0.42, 0);
    r.add(`arm${n}`, ball(0.12, 12), '#33363c', STEEL).add(`arm${n}`, cyl(0.05, 0.05, 0.42, 10), '#9aa0ab', CHROME, { y: -0.2 });
    for (let i = 0; i < 4; i++) r.add(`arm${n}`, ring(0.065, 0.018, 12), '#33363c', RUBBER, { y: -0.1 - i * 0.075, rx: Math.PI / 2 });
    r.add(`fore${n}`, ball(0.08, 10), '#33363c', STEEL).add(`fore${n}`, cyl(0.075, 0.06, 0.36, 12), BEIGE, PAINT, { y: -0.19 }).add(`fore${n}`, rbox(0.14, 0.12, 0.16, 0.04), '#33363c', STEEL, { y: -0.42 });
    r.mark(`tip${n}`, `fore${n}`, 0, s > 0 ? -0.55 : -0.45, s > 0 ? 1.05 : 0.15);
    r.joint(`leg${n}`, 'hips', s * 0.2, -0.06, 0).joint(`foot${n}`, `leg${n}`, 0, -0.26, 0);
    r.add(`leg${n}`, cyl(0.07, 0.07, 0.28, 10), '#9aa0ab', CHROME, { y: -0.12 }).add(`foot${n}`, cyl(0.06, 0.08, 0.2, 10), '#33363c', STEEL, { y: -0.1 }).add(`foot${n}`, rbox(0.24, 0.12, 0.42, 0.05), BROWN, PAINT, { y: -0.23, z: 0.06 });
  });
  r.add('foreR', cyl(0.012, 0.018, 1.15, 8, 0.003), '#e8d9b0', PAINT, { y: -0.5, z: 0.5, rx: Math.PI / 2 - 0.08 }).add('foreR', ball(0.03, 8), '#ff5a4a', glow(1.4), { y: -0.55, z: 1.06 });
  r.mark('core', 'torso', 0, 0.55, 0.35).mark('top', 'head', 0, 0.95, 0).mark('face', 'head', 0, 0.34, 0);
  return r.build('#ffdf9a', 0.5);
}
