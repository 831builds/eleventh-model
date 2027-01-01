import * as THREE from 'three';
import type { Rig } from './engine';

const { sin, max, min, PI } = Math;

/** A person in the world. Give it a position; it works out how to walk there convincingly. */
export class Walker {
  readonly pos = new THREE.Vector3();
  heading = PI;
  /** Leans into something heavy, 0 to 1. */
  push = 0;
  sit = false;
  /** A hand up, 0 to 1. */
  hand = 0;
  /** Counts footsteps, so the sound knows when to play. */
  steps = 0;
  private stride = 0;
  private go = 0;
  private last = new THREE.Vector3();
  private lean = 0;
  private seed = Math.random() * 9;
  private wave = -9;
  private held = 0;

  constructor(readonly rig: Rig) {}
  place(x: number, y: number, z: number, heading = this.heading): void {
    this.pos.set(x, y, z);
    this.last.copy(this.pos);
    this.heading = heading;
  }
  face(x: number, z: number): void { this.heading = Math.atan2(x - this.pos.x, z - this.pos.z); }
  gesture(t: number): void { this.wave = t; }

  update(t: number, dt: number): void {
    const d = Math.hypot(this.pos.x - this.last.x, this.pos.z - this.last.z);
    this.last.copy(this.pos);
    const v = dt > 0 ? d / dt : 0;
    this.go += (min(1, v / 3) - this.go) * min(1, dt * 12);
    const was = Math.floor(this.stride / PI);
    this.stride += d * 3.1;
    if (Math.floor(this.stride / PI) !== was) this.steps++;
    this.lean += (this.push - this.lean) * min(1, dt * 10);
    const { rig, go, lean } = this;
    const r = rig.root;
    r.position.copy(this.pos);
    let turn = (this.heading - r.rotation.y) % (PI * 2);
    if (turn > PI) turn -= PI * 2;
    if (turn < -PI) turn += PI * 2;
    r.rotation.y += turn * min(1, dt * 13);
    const s = sin(this.stride);
    const idle = sin(t * 1.9 + this.seed);
    const w = max(0, 1 - Math.abs(t - this.wave - 0.45) / 0.45);
    this.held += (this.hand - this.held) * min(1, dt * 5);
    const up = this.held;
    if (this.sit) {
      rig.shift('hips', 0, -0.36, 0);
      rig.rot('torso', 0.18 + idle * 0.02);
      rig.rot('head', 0.05 + idle * 0.03, sin(t * 0.5 + this.seed) * 0.25);
      for (const [n, k] of [['L', -1], ['R', 1]] as const) { rig.rot(`leg${n}`, -1.45, 0, k * 0.12); rig.rot(`foot${n}`, 1.35); rig.rot(`arm${n}`, -0.75 - w * 0.9, 0, k * 0.05); rig.rot(`fore${n}`, -0.5); }
      if (up > 0.02) { rig.rot('armR', -0.75 - up * 2.05, 0, up * 0.12); rig.rot('foreR', -0.5 * (1 - up)); }
      return;
    }
    rig.shift('hips', 0, Math.abs(s) * go * 0.035 + idle * 0.006 - lean * 0.08, 0);
    rig.rot('hips', 0, s * go * 0.1, 0);
    rig.rot('torso', go * 0.1 + lean * 0.42 + idle * 0.012, -s * go * 0.16, 0);
    rig.rot('head', -go * 0.05 - lean * 0.3, sin(t * 0.7 + this.seed) * 0.16 * (1 - go) * (1 - lean));
    for (const [n, k] of [['L', -1], ['R', 1]] as const) {
      rig.rot(`leg${n}`, s * k * go * 0.72 - lean * 0.15 * k);
      rig.rot(`foot${n}`, max(0, -sin(this.stride - 0.7) * k) * go * 0.95 + lean * 0.2);
      rig.rot(`arm${n}`, -s * k * go * 0.6 * (1 - lean) - lean * 1.35 - (k > 0 ? w * 1.1 : 0), 0, k * (0.09 - lean * 0.05));
      rig.rot(`fore${n}`, -0.18 - go * 0.5 - lean * 0.25 - (k > 0 ? w * 0.7 : 0));
    }
    if (up > 0.02) { rig.rot('armR', -up * 2.85, 0, up * 0.16); rig.rot('foreR', -0.18 * (1 - up)); }
  }
}
