import * as THREE from 'three';
import { cyl, glow, halo, PAINT, PropBuilder, rbox, ring, sign, STEEL, texture, towerCanvas } from './engine';

interface Lamp { m: THREE.MeshBasicMaterial; c: THREE.Color; k: number; want: number }

/** The city over the fence. Its lights go out one block at a time. */
export class Skyline {
  readonly group = new THREE.Group();
  private readonly lamps = new Map<string, Lamp[]>();
  readonly towers: string[] = [];

  constructor(x: number, z: number) {
    this.group.position.set(x, 0, z);
    const spots = [[-31, 6, 19, -8], [-24.5, 6, 25, -12], [-18, 5, 15, -4], [-9.5, 5, 21, -11], [-3.5, 6, 28, -15], [3, 5, 17, -9], [21, 6, 22, -10], [27.5, 5, 17, -6], [33, 6, 26, -13]];
    const shell = new PropBuilder();
    spots.forEach(([px, w, h, pz], i) => {
      const id = `t${i}`;
      this.towers.push(id);
      const m = new THREE.MeshBasicMaterial({ map: texture(towerCanvas(60 + i)), fog: false });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      q.position.set(px, h / 2 - 1, pz);
      this.group.add(q);
      this.lamp(id, m, 2.1, 1);
      shell.add(rbox(w + 0.3, h + 0.4, 3, 0.05), '#0c1019', STEEL, { x: px, y: h / 2 - 0.9, z: pz - 1.7 });
    });
    // the hospital, on the left of the shot
    shell.add(rbox(13, 9, 4, 0.1), '#39424f', PAINT, { x: -13, y: 3.5, z: -2.4 }).add(rbox(5, 13, 4, 0.1), '#434d5b', PAINT, { x: -13, y: 5.5, z: -2.2 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) {
      if (c > 2 && c < 6) continue;
      this.window(`hospital`, '#ffe2ad', 0.85, 0.95, -18.2 + c * 1.3, 1.4 + r * 1.75, -0.34);
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) this.window('hospital', '#ffe2ad', 0.9, 0.9, -14.3 + c * 1.3, 1.6 + r * 1.75, -0.14);
    this.window('hospital', '#ff3a3a', 0.8, 2.6, -13, 9.4, -0.1);
    this.window('hospital', '#ff3a3a', 2.6, 0.8, -13, 9.4, -0.09);
    const hs = sign({ text: 'SABLE POINT GENERAL', color: '#ff8f8f', w: 7, h: 1 }, -13, 7.3, -0.05);
    this.group.add(hs);
    this.lamp('hospital', hs.material as THREE.MeshBasicMaterial, 1.5, 1);
    this.glowing('hospital', '#7a4a28', 16, -13, 5, 0.3);
    // the building with nobody in it
    shell.add(rbox(17, 11, 5, 0.1), '#151a24', STEEL, { x: 12, y: 4.5, z: -3 });
    for (let i = 0; i < 8; i++) shell.add(cyl(0.5, 0.5, 1, 14), '#2a303b', STEEL, { x: 5 + i * 2, y: 10.4, z: -2 }).add(ring(0.5, 0.07, 14), '#3a4350', STEEL, { x: 5 + i * 2, y: 10.95, z: -2, rx: Math.PI / 2 });
    for (let r = 0; r < 11; r++) for (let c = 0; c < 4; c++) this.window('hall', r % 3 === 1 ? '#8ff0ff' : '#dff6ff', 3.7, 0.16, 5.7 + c * 4.2, 0.9 + r * 0.8, -0.44, 0);
    const es = sign({ text: 'ELEVEN', color: '#49e2ff', w: 6, h: 1.7 }, 12, 12.1, -0.3);
    this.group.add(es);
    this.lamp('hall', es.material as THREE.MeshBasicMaterial, 2, 0);
    this.glowing('hall', '#1f6f86', 24, 12, 6, 0.3, 0);
    // a black ground line, so nothing floats
    shell.add(rbox(90, 3, 1, 0.05), '#0a0d14', PAINT, { y: -1.4, z: 0.6 });
    for (let i = 0; i < 9; i++) shell.add(cyl(0.09, 0.12, 6, 8), '#1d232e', STEEL, { x: -32 + i * 8, y: 2.6, z: 3 }).add(rbox(1.6, 0.1, 0.1, 0.02), '#1d232e', STEEL, { x: -32 + i * 8, y: 5.2, z: 3 });
    shell.add(rbox(0.05, 0.05, 0.05, 0.01), '#fff', glow(1), { y: -3 });
    const m = shell.build('#4a6fae', 0.35);
    (m.material as THREE.MeshStandardMaterial).fog = false;
    this.group.add(m);
  }
  private window(id: string, color: string, w: number, h: number, x: number, y: number, z: number, on = 1): void {
    const list = this.lamps.get(`${id}:${color}`) ?? [];
    let m = list[0]?.m;
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color, fog: false });
      this.lamps.set(`${id}:${color}`, [{ m, c: new THREE.Color(color).multiplyScalar(1.5), k: on, want: on }]);
    }
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    q.position.set(x, y, z);
    this.group.add(q);
  }
  private glowing(id: string, color: string, size: number, x: number, y: number, z: number, on = 1): void {
    const h = halo(size, color, x, y, z);
    this.group.add(h);
    const l = { m: h.material as THREE.MeshBasicMaterial, c: new THREE.Color(color), k: on, want: on };
    this.lamps.set(`${id}:halo${color}`, [l]);
  }
  private lamp(id: string, m: THREE.MeshBasicMaterial, k: number, on: number): void {
    this.lamps.set(`${id}:map`, [{ m, c: new THREE.Color(k, k, k), k: on, want: on }]);
  }
  /** `t3`, `hospital` or `hall`. */
  set(id: string, on: boolean, now = false): void {
    for (const [k, list] of this.lamps) if (k.startsWith(`${id}:`)) for (const l of list) {
      l.want = on ? 1 : 0;
      if (now) l.k = l.want;
    }
  }
  update(t: number, dt: number): void {
    for (const list of this.lamps.values()) for (const l of list) {
      l.k += Math.sign(l.want - l.k) * Math.min(Math.abs(l.want - l.k), dt * 5);
      const busy = l.k !== l.want ? (Math.sin(t * 70) > 0 ? 1 : 0.35) : 1;
      l.m.color.copy(l.c).multiplyScalar(0.025 + 0.975 * l.k * busy);
    }
  }
  dispose(): void {
    this.group.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      const m = o.material as THREE.MeshBasicMaterial;
      m.dispose();
    });
    this.group.removeFromParent();
  }
}
