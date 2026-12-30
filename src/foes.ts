/** Enemies that came after the first three: what they look like, how tough they are, and how they attack. */
import { ball, cable, CERAMIC, CHROME, cyl, E, glow, PAINT, rbox, Rig, ring, RUBBER, STEEL } from './engine';

const T = E.tables;
/** A camera on four fans. It never comes close. */
const drone = (): Rig => {
  const r = new Rig();
  r.joint('hips', null, 0, 1.75, 0).joint('torso', 'hips', 0, 0, 0).joint('head', 'torso', 0, -0.14, 0.2);
  r.add('torso', rbox(0.6, 0.26, 0.74, 0.1), '#dfe5ea', PAINT).add('torso', rbox(0.64, 0.07, 0.5, 0.03), '#2a3038', STEEL, { y: 0.02 }).add('torso', rbox(0.2, 0.05, 0.3, 0.02), '#ffc75a', glow(1.4), { y: 0.15, z: -0.1 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) r.add('torso', cyl(0.03, 0.03, 0.62, 8), '#8a8f99', CHROME, { x: x * 0.4, y: 0.05, z: z * 0.36, rz: Math.PI / 2, ry: x * z * 0.6 }).add('torso', ring(0.27, 0.035, 20), '#2a3038', RUBBER, { x: x * 0.68, y: 0.1, z: z * 0.55, rx: Math.PI / 2 }).add('torso', cyl(0.24, 0.24, 0.012, 16), '#bfd8e8', [0.2, 0.2, 0.25, 0], { x: x * 0.68, y: 0.1, z: z * 0.55 });
  r.add('head', ball(0.17, 16), '#1c2229', STEEL).add('head', cyl(0.1, 0.12, 0.12, 18), '#2a3038', STEEL, { z: 0.14, rx: Math.PI / 2 }).add('head', cyl(0.075, 0.075, 0.03, 18), '#ff4a3a', glow(3), { z: 0.21, rx: Math.PI / 2 });
  r.both((s) => { r.add('torso', cable([[s * 0.18, -0.12, 0], [s * 0.24, -0.4, 0.05], [s * 0.2, -0.56, 0.12]], 0.02), '#15171b', RUBBER); });
  return r.mark('tipL', 'head', 0, 0, 0.3).mark('tipR', 'head', 0, 0, 0.3).mark('core', 'torso', 0, 0, 0.2).mark('top', 'torso', 0, 0.4, 0).build('#ff8a7a', 0.6);
};
/** A badge officer: tall, white, very polite, with a shield made of forms. */
const badge = (): Rig => {
  const r = new Rig();
  const W = '#eef2f5';
  r.joint('hips', null, 0, 0.98, 0).joint('torso', 'hips', 0, 0.12, 0).joint('head', 'torso', 0, 0.86, 0.02);
  r.add('hips', rbox(0.42, 0.24, 0.32, 0.08), '#2a3038', STEEL).add('torso', rbox(0.72, 0.7, 0.42, 0.14), W, CERAMIC, { y: 0.4 }).add('torso', rbox(0.5, 0.2, 0.34, 0.08), '#2a3038', STEEL, { y: 0.02 }).add('torso', rbox(0.2, 0.26, 0.03, 0.02), '#ffc75a', glow(1), { x: 0.17, y: 0.52, z: 0.22 }).add('torso', rbox(0.72, 0.05, 0.44, 0.02), '#3f8fb0', glow(1.2), { y: 0.24 });
  r.add('head', cyl(0.08, 0.1, 0.12, 12), '#2a3038', STEEL, { y: -0.06 }).add('head', rbox(0.36, 0.4, 0.34, 0.14), W, CERAMIC, { y: 0.2 }).add('head', rbox(0.28, 0.1, 0.04, 0.03), '#0e1a24', STEEL, { y: 0.22, z: 0.17 }).add('head', rbox(0.2, 0.03, 0.03, 0.01), '#7fe8ff', glow(3), { y: 0.22, z: 0.19 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.46, 0.62, 0).joint(`fore${n}`, `arm${n}`, s * 0.02, -0.36, 0).joint(`leg${n}`, 'hips', s * 0.15, -0.08, 0).joint(`foot${n}`, `leg${n}`, 0, -0.44, 0);
    r.add(`arm${n}`, ball(0.13, 14), W, CERAMIC).add(`arm${n}`, cyl(0.07, 0.065, 0.34, 12), '#2a3038', STEEL, { y: -0.18 }).add(`fore${n}`, cyl(0.09, 0.075, 0.34, 14), W, CERAMIC, { y: -0.17 }).add(`fore${n}`, rbox(0.11, 0.13, 0.13, 0.04), '#2a3038', RUBBER, { y: -0.4 });
    r.add(`leg${n}`, cyl(0.09, 0.08, 0.42, 12), '#2a3038', STEEL, { y: -0.2 }).add(`foot${n}`, cyl(0.1, 0.085, 0.4, 14), W, CERAMIC, { y: -0.2 }).add(`foot${n}`, rbox(0.18, 0.1, 0.32, 0.04), '#2a3038', RUBBER, { y: -0.43, z: 0.05 });
  });
  r.add('foreL', rbox(0.08, 0.86, 0.6, 0.04), '#cfe6f2', [0.15, 0.1, 0.15, 0], { x: -0.12, y: -0.24, z: 0.08 }).add('foreL', rbox(0.02, 0.5, 0.36, 0.01), '#3f8fb0', glow(0.8), { x: -0.17, y: -0.22, z: 0.08 }).add('foreR', cyl(0.03, 0.03, 0.62, 10), '#2a3038', STEEL, { y: -0.42, z: 0.3, rx: Math.PI / 2 }).add('foreR', cyl(0.04, 0.04, 0.2, 10), '#7fe8ff', glow(2.4), { y: -0.42, z: 0.62, rx: Math.PI / 2 });
  return r.mark('tipL', 'foreL', 0, -0.3, 0.4).mark('tipR', 'foreR', 0, -0.42, 0.72).mark('core', 'torso', 0, 0.4, 0.2).mark('top', 'head', 0, 0.6, 0).build('#9fe0ff', 0.5);
};
/** Icebreaker: a plough with legs. Slow, and the front of it is all armour. */
const icebreaker = (): Rig => {
  const r = new Rig();
  r.joint('hips', null, 0, 0.8, 0).joint('torso', 'hips', 0, 0.2, 0).joint('head', 'torso', 0, 0.8, 0.2);
  r.add('hips', rbox(0.9, 0.3, 0.6, 0.08), '#2a3038', STEEL).add('torso', rbox(1.4, 0.9, 0.9, 0.12), '#3a6a8a', PAINT, { y: 0.42 }).add('torso', rbox(1.44, 0.12, 0.94, 0.04), '#e8e2d0', PAINT, { y: 0.12 });
  for (const s of [-1, 1]) r.add('torso', rbox(0.86, 1.2, 0.12, 0.04), '#c9d6de', CHROME, { x: s * 0.36, y: 0.3, z: 0.72, ry: s * 0.62 });
  r.add('torso', cyl(0.12, 0.14, 0.5, 14), '#23262c', STEEL, { x: -0.4, y: 1.05, z: -0.2 }).add('head', rbox(0.52, 0.34, 0.4, 0.08), '#2a3038', STEEL, { y: 0.14 }).add('head', rbox(0.38, 0.07, 0.03, 0.02), '#8fe6ff', glow(3), { y: 0.16, z: 0.21 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.82, 0.6, 0).joint(`fore${n}`, `arm${n}`, s * 0.04, -0.42, 0).joint(`leg${n}`, 'hips', s * 0.34, -0.1, 0).joint(`foot${n}`, `leg${n}`, 0, -0.32, 0);
    r.add(`arm${n}`, ball(0.2, 14), '#3a6a8a', PAINT).add(`arm${n}`, cyl(0.12, 0.11, 0.4, 14), '#2a3038', STEEL, { y: -0.2 }).add(`fore${n}`, cyl(0.17, 0.2, 0.42, 16), '#3a6a8a', PAINT, { y: -0.2 });
    for (let i = 0; i < 3; i++) r.add(`fore${n}`, cyl(0.01, 0.06, 0.34, 10), '#c9d6de', CHROME, { x: (i - 1) * 0.1, y: -0.55, z: 0.05, rx: Math.PI });
    r.add(`leg${n}`, cyl(0.14, 0.13, 0.32, 14), '#2a3038', STEEL, { y: -0.15 }).add(`foot${n}`, rbox(0.4, 0.32, 0.6, 0.06), '#3a6a8a', PAINT, { y: -0.2, z: 0.06 });
  });
  return r.mark('tipL', 'foreL', 0, -0.7, 0.1).mark('tipR', 'foreR', 0, -0.7, 0.1).mark('core', 'torso', 0, 0.45, 0.5).mark('top', 'head', 0, 0.6, 0).build('#8fd0ff', 0.6);
};
/** Tagger: a label gun on legs. It prices two of you at once. */
const tagger = (): Rig => {
  const r = badge();
  r.dispose();
  const q = new Rig();
  q.joint('hips', null, 0, 0.9, 0).joint('torso', 'hips', 0, 0.1, 0).joint('head', 'torso', 0, 0.62, 0.06);
  q.add('hips', ball(0.2, 14), '#2a3038', STEEL).add('torso', rbox(0.5, 0.56, 0.4, 0.12), '#e0b428', PAINT, { y: 0.3 }).add('torso', ring(0.24, 0.07, 22), '#f4efe2', CERAMIC, { y: 0.34, z: -0.28 }).add('torso', cyl(0.22, 0.22, 0.12, 22), '#f4efe2', CERAMIC, { y: 0.34, z: -0.28, rx: Math.PI / 2 });
  q.add('head', rbox(0.4, 0.26, 0.5, 0.08), '#e0b428', PAINT, { y: 0.12 }).add('head', rbox(0.24, 0.06, 0.1, 0.02), '#ff4a3a', glow(2.8), { y: 0.06, z: 0.26 }).add('head', rbox(0.3, 0.07, 0.03, 0.02), '#0e1a24', STEEL, { y: 0.18, z: 0.25 });
  q.both((s, n) => {
    q.joint(`arm${n}`, 'torso', s * 0.32, 0.46, 0).joint(`fore${n}`, `arm${n}`, 0, -0.3, 0).joint(`leg${n}`, 'hips', s * 0.17, -0.06, 0).joint(`foot${n}`, `leg${n}`, 0, -0.42, 0);
    q.add(`arm${n}`, ball(0.1, 12), '#2a3038', STEEL).add(`arm${n}`, cyl(0.05, 0.05, 0.28, 10), '#8a8f99', CHROME, { y: -0.15 }).add(`fore${n}`, rbox(0.16, 0.3, 0.2, 0.05), '#e0b428', PAINT, { y: -0.16 }).add(`fore${n}`, rbox(0.12, 0.1, 0.26, 0.03), '#2a3038', STEEL, { y: -0.32, z: 0.1 }).add(`fore${n}`, rbox(0.1, 0.02, 0.18, 0.005), '#f4efe2', CERAMIC, { y: -0.36, z: 0.28 });
    q.add(`leg${n}`, cyl(0.05, 0.05, 0.4, 10), '#8a8f99', CHROME, { y: -0.2 }).add(`foot${n}`, cyl(0.055, 0.04, 0.36, 10), '#8a8f99', CHROME, { y: -0.18 }).add(`foot${n}`, rbox(0.16, 0.08, 0.3, 0.03), '#2a3038', RUBBER, { y: -0.37, z: 0.06 });
  });
  return q.mark('tipL', 'foreL', 0, -0.34, 0.36).mark('tipR', 'foreR', 0, -0.34, 0.36).mark('core', 'torso', 0, 0.3, 0.2).mark('top', 'head', 0, 0.5, 0).build('#ffe08a', 0.5);
};
/** A small refrigerator with legs and a job. They come in a crowd. */
const reefer = (): Rig => {
  const r = new Rig();
  r.joint('hips', null, 0, 0.5, 0).joint('torso', 'hips', 0, 0, 0).joint('head', 'torso', 0, 0.86, 0.04);
  r.add('torso', rbox(0.62, 0.86, 0.56, 0.09), '#dfe8ec', PAINT, { y: 0.44 }).add('torso', rbox(0.54, 0.5, 0.04, 0.02), '#c9d6de', CERAMIC, { y: 0.34, z: 0.28 }).add('torso', cyl(0.018, 0.018, 0.3, 8), '#8a8f99', CHROME, { x: 0.22, y: 0.36, z: 0.32 }).add('torso', rbox(0.56, 0.05, 0.05, 0.02), '#8fe6ff', glow(2), { y: 0.66, z: 0.27 });
  r.add('head', rbox(0.4, 0.2, 0.34, 0.06), '#2a3038', STEEL, { y: 0.1 }).add('head', cyl(0.05, 0.05, 0.04, 12), '#8fe6ff', glow(3), { x: -0.09, y: 0.11, z: 0.17, rx: Math.PI / 2 }).add('head', cyl(0.05, 0.05, 0.04, 12), '#8fe6ff', glow(3), { x: 0.09, y: 0.11, z: 0.17, rx: Math.PI / 2 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.36, 0.62, 0).joint(`fore${n}`, `arm${n}`, 0, -0.24, 0).joint(`leg${n}`, 'hips', s * 0.18, 0, 0).joint(`foot${n}`, `leg${n}`, 0, -0.24, 0);
    r.add(`arm${n}`, cyl(0.045, 0.045, 0.24, 10), '#8a8f99', CHROME, { y: -0.12 }).add(`fore${n}`, rbox(0.13, 0.26, 0.15, 0.04), '#5aa0c0', PAINT, { y: -0.14 }).add(`fore${n}`, cyl(0.05, 0.03, 0.14, 10), '#cfeeff', glow(1.2), { y: -0.32 });
    r.add(`leg${n}`, cyl(0.05, 0.05, 0.24, 10), '#8a8f99', CHROME, { y: -0.12 }).add(`foot${n}`, rbox(0.17, 0.12, 0.28, 0.04), '#2a3038', RUBBER, { y: -0.18, z: 0.04 });
  });
  return r.mark('tipL', 'foreL', 0, -0.4, 0).mark('tipR', 'foreR', 0, -0.4, 0).mark('core', 'torso', 0, 0.44, 0.2).mark('top', 'head', 0, 0.4, 0).build('#bfeaff', 0.5);
};
/** The dock robots. Not enemies: they lift things, and they'd like to go on knowing how. */
export const loader = (paint: string, trim: string, eye: string, mark = '') => (): Rig => {
  const r = new Rig();
  r.joint('hips', null, 0, 0.72, 0).joint('torso', 'hips', 0, 0.16, 0).joint('head', 'torso', 0, 0.86, 0.12);
  r.add('hips', rbox(0.62, 0.24, 0.46, 0.08), '#2a3038', STEEL).add('torso', rbox(0.95, 0.8, 0.62, 0.12), paint, PAINT, { y: 0.4 }).add('torso', rbox(0.97, 0.13, 0.64, 0.04), trim, PAINT, { y: 0.14 }).add('torso', rbox(0.5, 0.52, 0.05, 0.03), '#e8e2d0', CERAMIC, { x: 0, y: 0.46, z: 0.32 });
  // the door, with a week of handwriting on it
  for (let i = 0; i < 6; i++) r.add('torso', rbox(0.3 + ((i * 7) % 4) * 0.035, 0.018, 0.01, 0.002), '#4a4640', RUBBER, { x: -0.03, y: 0.66 - i * 0.075, z: 0.35 });
  r.add('torso', cyl(0.05, 0.06, 0.5, 12), '#23262c', STEEL, { x: -0.36, y: 0.98, z: -0.18 });
  r.add('head', rbox(0.5, 0.28, 0.38, 0.08), trim, PAINT, { y: 0.12 }).add('head', rbox(0.4, 0.12, 0.03, 0.02), '#0e1a24', STEEL, { y: 0.13, z: 0.2 });
  for (const s of [-1, 1]) r.add('head', ball(0.045, 12), eye, glow(2.6), { x: s * 0.1, y: 0.13, z: 0.21 }).add('head', rbox(0.03, 0.2, 0.03, 0.01), '#2a3038', STEEL, { x: s * 0.27, y: 0.24, z: -0.05 });
  r.add('head', cyl(0.24, 0.27, 0.1, 18), mark || '#f2c230', PAINT, { y: 0.3 }).add('head', cyl(0.32, 0.32, 0.025, 18), mark || '#f2c230', PAINT, { y: 0.26, z: 0.03 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.6, 0.62, 0).joint(`fore${n}`, `arm${n}`, s * 0.03, -0.38, 0).joint(`leg${n}`, 'hips', s * 0.24, -0.06, 0).joint(`foot${n}`, `leg${n}`, 0, -0.3, 0);
    r.add(`arm${n}`, ball(0.15, 14), trim, PAINT).add(`arm${n}`, cyl(0.08, 0.08, 0.36, 12), '#8a8f99', CHROME, { y: -0.19 }).add(`fore${n}`, rbox(0.2, 0.4, 0.22, 0.06), paint, PAINT, { y: -0.19 });
    for (const k of [-1, 1]) r.add(`fore${n}`, rbox(0.05, 0.05, 0.42, 0.015), '#c9ced6', CHROME, { x: k * 0.06, y: -0.42, z: 0.14 });
    r.add(`leg${n}`, cyl(0.1, 0.09, 0.3, 12), '#2a3038', STEEL, { y: -0.14 }).add(`foot${n}`, rbox(0.28, 0.26, 0.5, 0.06), paint, PAINT, { y: -0.2, z: 0.06 });
  });
  r.add('foreL', rbox(0.05, 0.12, 0.08, 0.02), '#c98a5a', RUBBER, { x: -0.13, y: -0.1 });
  return r.mark('tipL', 'foreL', 0, -0.4, 0.3).mark('tipR', 'foreR', 0, -0.4, 0.3).mark('core', 'torso', 0, 0.4, 0.2).mark('top', 'head', 0, 0.6, 0).mark('face', 'head', 0, 0.13, 0.2).build('#ffd9a0', 0.4);
};
/** OCTET: eight mismatched voices in one frame. Only two of them ever play at once. */
const octet = (): Rig => {
  const r = new Rig();
  r.joint('hips', null, 0, 1.35, 0).joint('torso', 'hips', 0, 0.3, 0).joint('head', 'torso', 0, 1.35, 0.1);
  r.add('hips', cyl(0.6, 0.85, 0.5, 26), '#3a2a2a', STEEL).add('torso', cyl(0.75, 0.6, 1.3, 26), '#7a2f2a', PAINT, { y: 0.6 }).add('torso', ring(0.78, 0.08, 30), '#d9b45a', CHROME, { y: 1.2, rx: Math.PI / 2 }).add('torso', ring(0.66, 0.08, 30), '#d9b45a', CHROME, { y: 0.08, rx: Math.PI / 2 });
  const col = ['#ff5a4a', '#ff9a4a', '#ffd84a', '#8aff7a', '#5dffe6', '#5aa0ff', '#b07aff', '#ff7ad0'];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; r.add('torso', rbox(0.3, 0.8, 0.16, 0.04), ['#c9ced6', '#8a6a3c', '#3f6a5a', '#5a636e'][i % 4], PAINT, { x: Math.sin(a) * 0.76, y: 0.62, z: Math.cos(a) * 0.76, ry: a }).add('torso', rbox(0.16, 0.05, 0.04, 0.01), col[i], glow(2.4), { x: Math.sin(a) * 0.86, y: 0.86, z: Math.cos(a) * 0.86, ry: a }).add('torso', cyl(0.06, 0.06, 0.5 + (i % 3) * 0.22, 12), '#d9b45a', CHROME, { x: Math.sin(a) * 0.5, y: 1.45 + (i % 3) * 0.1, z: Math.cos(a) * 0.5 }); }
  r.add('head', ball(0.3, 20), '#3a2a2a', STEEL, { y: 0.2 }).add('head', cyl(0.2, 0.2, 0.06, 24), '#ff6a4a', glow(2), { y: 0.2, z: 0.27, rx: Math.PI / 2 }).add('head', ring(0.24, 0.03, 26), '#d9b45a', CHROME, { y: 0.2, z: 0.28 });
  r.both((s, n) => {
    r.joint(`arm${n}`, 'torso', s * 0.95, 1.0, 0).joint(`fore${n}`, `arm${n}`, s * 0.05, -0.72, 0).joint(`leg${n}`, 'hips', s * 0.42, -0.2, 0).joint(`foot${n}`, `leg${n}`, 0, -0.6, 0);
    r.add(`arm${n}`, ball(0.24, 16), '#7a2f2a', PAINT).add(`arm${n}`, cyl(0.12, 0.12, 0.68, 14), '#8a8f99', CHROME, { y: -0.35 }).add(`fore${n}`, cyl(0.2, 0.16, 0.66, 18), '#3f6a5a', PAINT, { y: -0.32 }).add(`fore${n}`, ball(0.24, 16), '#d9b45a', CHROME, { y: -0.78 });
    r.add(`leg${n}`, cyl(0.16, 0.14, 0.6, 14), '#5a636e', STEEL, { y: -0.28 }).add(`foot${n}`, cyl(0.2, 0.17, 0.5, 16), '#7a2f2a', PAINT, { y: -0.22 }).add(`foot${n}`, rbox(0.44, 0.18, 0.66, 0.06), '#3a2a2a', RUBBER, { y: -0.5, z: 0.08 });
  });
  return r.mark('tipL', 'foreL', 0, -0.95, 0.1).mark('tipR', 'foreR', 0, -0.95, 0.1).mark('core', 'torso', 0, 0.7, 0.7).mark('top', 'head', 0, 0.8, 0).build('#ff9a7a', 0.6);
};
Object.assign(T.robots, { drone, badge, icebreaker, tagger, octet, reefer });
Object.assign(T.foes, {
  drone: { kind: 'drone', name: 'Spotter Drone', hull: 200, output: 42, guard: 2, reach: 4.4 },
  badge: { kind: 'badge', name: 'Badge Officer', hull: 380, output: 50, guard: 10, reach: 2.3, shield: 1 },
  icebreaker: { kind: 'icebreaker', name: 'Icebreaker', hull: 620, output: 62, guard: 26, reach: 2.4 },
  tagger: { kind: 'tagger', name: 'Tagger', hull: 300, output: 44, guard: 5, reach: 2.8 },
  reefer: { kind: 'reefer', name: 'Maintenance Unit', hull: 190, output: 36, guard: 6, reach: 1.9 },
  octet: { kind: 'octet', name: 'OCTET', hull: 2500, output: 52, guard: 10, boss: true, reach: 2.9 },
});
Object.assign(T.body, { reefer: { r: 0.5, h: 1.6, w: 0.8, t: 1.9 }, drone: { r: 0.7, h: 2.2, w: 1.1, t: 2.4 }, badge: { r: 0.6, h: 2.3, w: 1.1, t: 2.6 }, icebreaker: { r: 0.95, h: 2.1, w: 1.4, t: 2.4 }, tagger: { r: 0.55, h: 1.9, w: 0.9, t: 2.1 }, octet: { r: 1, h: 3.5, w: 1.5, t: 4.2 } });
Object.assign(T.lead, { reefer: 0.28, drone: 0.32, badge: 0.32, icebreaker: 0.36, tagger: 0.28, octet: 0.29 });
Object.assign(T.tough, { reefer: 1, drone: 1.1, badge: 0.8, icebreaker: 0.6, tagger: 1, octet: 0.4 });
T.words.octet = {
  2: { who: 'OCTET', text: 'Seven of us would like to stop. One of us would like more information.' },
  3: { who: 'OCTET', text: 'We have voted. It was unanimous. We are so happy to finally agree on something.' },
};
T.moves.drone = [
  { id: 'scan', name: 'Routine Inspection', far: true, make: () => [{ g: 4.5, k: 'beam', beep: 1 }], power: 1 },
  { id: 'dart', name: 'Friendly Reminder', far: true, make: () => [{ g: 3, k: 'shot', fly: 0.8 }, { g: 1.5, k: 'shot', fly: 0.8 }], power: 0.7 },
  { id: 'lob', name: 'Second Opinion', far: true, make: () => [{ g: 3.5, k: 'shot', fly: 1.35, arc: 2.6 }], power: 1.05 },
];
T.moves.badge = [
  { id: 'stay', name: 'Please Stay Here', make: () => [{ g: 3.5 }, { g: 1.5 }], power: 0.8 },
  { id: 'firm', name: 'Please, More Firmly', arrive: 1, make: () => [{ g: 5, hold: 1.1 }], power: 1.15 },
  { id: 'id', name: 'Show Me Your Badge', make: () => [{ g: 3.5 }, { g: 3, fake: 1.05 }], power: 0.85 },
  { id: 'escort', name: 'Escort', special: true, arrive: 1.4, make: () => [{ g: 5, k: 'grab', hold: 0.8 }], power: 1.1 },
];
T.moves.icebreaker = [
  { id: 'ram', name: 'Right of Way', arrive: 1.2, make: () => [{ g: 5, hold: 1 }], power: 1.35 },
  { id: 'crack', name: 'Black Ice', all: true, far: true, make: () => [{ g: 3.5, k: 'wave' }], power: 0.8 },
  { id: 'dig', name: 'Dig Out', make: () => [{ g: 3.5 }, { g: 2 }, { g: 2 }], power: 0.62 },
];
T.moves.tagger = [
  { id: 'price', name: 'Price Check', far: true, make: () => [{ g: 3, k: 'shot', fly: 0.7 }, { g: 1.5, k: 'shot', fly: 0.7 }, { g: 1.5, k: 'shot', fly: 0.7 }], power: 0.52 },
  { id: 'clear', name: 'Clearance', make: () => [{ g: 3 }, { g: 1.5 }, { g: 1.5 }], power: 0.6 },
  { id: 'recall', name: 'Product Recall', arrive: 1.2, make: () => [{ g: 5, fake: 1.05, p: 1.3 }], power: 0.9 },
];
T.moves.reefer = [
  { id: 'door', name: 'Close the Door', make: () => [{ g: 3 }, { g: 1.5 }], power: 0.7 },
  { id: 'four', name: 'Four Degrees', far: true, make: () => [{ g: 3.5, k: 'shot', fly: 0.9 }], power: 0.9 },
  { id: 'defrost', name: 'Defrost', arrive: 1.1, make: () => [{ g: 5, hold: 0.9 }], power: 1.05 },
];
T.moves.octet = [
  { id: 'duet', name: 'Duet', ph: [1, 2, 3], make: () => [{ g: 3 }, { g: 1.5 }], power: 0.8 },
  { id: 'round', name: 'Round', ph: [1, 2, 3], far: true, make: () => [{ g: 3.5, k: 'shot', fly: 0.8 }, { g: 1.5, k: 'shot', fly: 0.8 }, { g: 1.5, k: 'shot', fly: 1.35, arc: 2.6 }], power: 0.6 },
  { id: 'rest', name: 'Rest', ph: [1, 2], make: () => [{ g: 3 }, { g: 4.5, p: 1.4 }], power: 0.75 },
  { id: 'bass', name: 'Bass Line', ph: [2, 3], all: true, far: true, make: () => [{ g: 3.5, k: 'wave' }, { g: 3, k: 'wave' }], power: 0.6 },
  { id: 'canon', name: 'Canon', ph: [2, 3], make: () => [{ g: 3 }, { g: 1.5 }, { g: 3 }, { g: 1.5 }], power: 0.55 },
  { id: 'tutti', name: 'Everybody', ph: [3], special: true, make: () => [{ g: 3.5 }, { g: 1.5 }, { g: 1.5 }, { g: 1.5 }, { g: 3, k: 'wave' }], power: 0.52 },
];
