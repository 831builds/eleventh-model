/** Places to fight in, one per kind of area. Same size and same walls as the storm drain, so the cameras already fit. Built the first time they are needed. */
import * as THREE from 'three';
import { cyl, E, glow, halo, PAINT, place, PropBuilder, rbox, sign, STEEL, type Stuff } from './engine';
import { PROPS } from './props';

interface Look { wall: string; post: string; stuff: Stuff; floor: string; shine: Stuff; lamp: string; halo: string; rim: string; sign: [string, string]; props: [string, number, number, Record<string, unknown>?][]; hemi: string; key: string }
const DULL: Stuff = [0.62, 0.05, 0, 1];
const LOOKS: Record<string, Look> = {
  market: { wall: '#4d4a4c', post: '#3b3533', stuff: DULL, floor: '#54463a', shine: [0.55, 0.04, 0, 1], lamp: '#ffc06a', halo: '#7a4a16', rim: '#ffb066', sign: ['LOW ROW', 'NO COOKING. NO SLEEPING. NO OPEN WIRES.'], hemi: '#b8a392', key: '#ffd9b0', props: [['stall', -7.2, -7, { goods: 'fish', text: 'EEL' }], ['stall', -1.6, -7.2, { goods: 'mix' }], ['crate', 4.4, -7.2], ['barrel', 6.8, -6.8], ['lamp', 9.2, -6.6], ['crate', -9.6, 3], ['net', 9.4, 2]] },
  hall: { wall: '#8f9aa6', post: '#6f7a86', stuff: [0.3, 0.05, 0, 0.1], floor: '#7f8a96', shine: [0.14, 0.06, 0, 0.12], lamp: '#dff6ff', halo: '#2f6a80', rim: '#bfeaff', sign: ['AISLE 11', 'PLEASE KEEP YOUR HANDS WARM'], hemi: '#8fa6bc', key: '#dcecff', props: [['rack', -8, -7.2], ['rack', -6, -7.2], ['rack', -4, -7.2], ['rack', 4, -7.2], ['rack', 6, -7.2], ['rack', 8, -7.2], ['rack', -9.6, 1], ['rack', 9.6, 1], ['plant', 1.8, -7.4]] },
  ship: { wall: '#6b4a3e', post: '#4a332b', stuff: [0.6, 0.6, 0, 1], floor: '#5a4038', shine: [0.5, 0.4, 0, 1], lamp: '#8fd0ff', halo: '#23506e', rim: '#8fd0ff', sign: ['HOLD 3', 'KEEP CLOSED. KEEP COLD.'], hemi: '#93a9c0', key: '#cfe6ff', props: [['pipes', -7, -7.4], ['ice', -4, -7], ['barrel', 3, -7.2], ['ice', 5.4, -7.2], ['pump', 8, -7], ['ice', -9.6, 2.6], ['crate', 9.6, 3]] },
  dock: { wall: '#7a3a2c', post: '#2f5a72', stuff: [0.55, 0.35, 0, 1], floor: '#3b4450', shine: [0.35, 0.05, 0, 0.8], lamp: '#ffb469', halo: '#7a4a16', rim: '#8fb8ff', sign: ['BERTH 40', 'ALL CONTAINERS MAY BE OPENED. BY US.'], hemi: '#8fa3c4', key: '#dbe7ff', props: [['bollard', -7, -7.2], ['crate', -4.6, -7.2], ['barrel', 2.6, -7.2], ['lamp', 6, -7], ['crate', 8.6, -6.8], ['bollard', 9.4, 3], ['barrel', -9.4, 2.4]] },
};
const sets = new Map<string, THREE.Group>();
function build(name: string): THREE.Group {
  const k = LOOKS[name];
  const g = new THREE.Group();
  const b = new PropBuilder();
  b.add(rbox(26, 0.3, 26, 0.02), k.floor, k.shine, { y: -0.17, z: 2 });
  for (let i = -6; i <= 6; i++) b.add(rbox(0.03, 0.012, 24, 0.003), '#1b1d22', DULL, { x: i * 2, y: -0.012, z: 2 });
  for (let i = -3; i <= 3; i++) {
    const wall = name === 'dock' && i % 2 ? '#2f5a72' : k.wall;
    b.add(rbox(3.9, 7, 1, 0.08), wall, k.stuff, { x: i * 4, y: 3.5, z: -9.5 }).add(rbox(0.6, 7.4, 1.4, 0.08), k.post, k.stuff, { x: i * 4 + 2, y: 3.7, z: -9.3 }).add(rbox(3.9, 7, 1, 0.08), wall, k.stuff, { x: i * 4, y: 3.5, z: 13 });
    for (const s of [-1, 1]) b.add(rbox(1, 7, 3.9, 0.08), wall, k.stuff, { x: s * 11.6, y: 3.5, z: i * 4 + 2 }).add(rbox(1.4, 7.4, 0.6, 0.08), k.post, k.stuff, { x: s * 11.4, y: 3.7, z: i * 4 });
    if (name === 'dock') for (let j = -4; j <= 4; j++) b.add(rbox(0.1, 6.4, 0.1, 0.02), wall, k.stuff, { x: i * 4 + j * 0.42, y: 3.4, z: -8.95 });
  }
  for (const y of name === 'hall' ? [] : [4.6, 5.1]) b.add(cyl(0.13, 0.13, 23, 12), k.post, STEEL, { y, z: -8.75, rz: Math.PI / 2 });
  for (const x of [-7, 0.4, 7.6]) { b.add(rbox(1.5, 0.12, 0.14, 0.04), k.lamp, glow(4.5), { x, y: 5.6, z: -8.85 }); g.add(halo(5, k.halo, x, 5.4, -8.5)); }
  for (const s of [-1, 1]) for (const z of [-5, 3]) b.add(rbox(0.14, 0.12, 1.4, 0.04), k.lamp, glow(4.5), { x: s * 10.95, y: 4.8, z });
  const area = { group: g, label: (): void => {} } as any;
  k.props.forEach(([p, x, z, o], i) => PROPS[p](b, area, x, z, { ...(o ?? {}), c: i * 3 + 1, r: i, first: true } as any));
  b.add(cyl(0.02, 0.02, 0.1, 6), k.post, PAINT, { x: 0, y: -1, z: 0 });
  const m = b.build(k.rim, 0.12);
  m.receiveShadow = true;
  g.add(m, sign({ text: k.sign[0], sub: k.sign[1], color: '#d6a531', w: 3.4, h: 1, box: true }, 1.2, 3.9, -8.6, 0.6));
  E.app.stage.scene.add(g);
  return g;
}
export const arena = (name: string): boolean => name in LOOKS;
export function hideArenas(): void { for (const g of sets.values()) g.visible = false; }
export function showArena(name: string): void {
  if (!sets.has(name)) sets.set(name, build(name));
  place('drain');
  const s = E.app.stage;
  s.drainSet.visible = s.floor.visible = false;
  hideArenas();
  sets.get(name)!.visible = true;
  s.hemi.color.set(LOOKS[name].hemi);
  s.key.color.set(LOOKS[name].key);
  if (name === 'hall') { s.hemi.intensity = 0.8; s.key.intensity = 1.3; s.lamp.intensity = 16; }
}
