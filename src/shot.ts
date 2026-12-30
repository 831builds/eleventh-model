import type { Grid } from './Grid';

/** Someone or something the camera has to show. `y` is how high to look for them, `own` says two of them should not cover each other. */
export interface Seen { x: number; y: number; z: number; h: number; own?: boolean }
type V3 = [number, number, number];
export interface Shot { pos: V3; look: V3; hidden: number }

/** Is there something solid between two points? Walls and big props count, but not the tile somebody stands on. */
function clear(g: Grid, top: (c: number, r: number) => number, a: V3, b: V3): boolean {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.12);
  const end = g.of(b[0], b[2]);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const p = g.of(a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k);
    if (p.c === end.c && p.r === end.r) return true;
    // the camera itself needs a bit more room than a line of sight
    if (a[1] + (b[1] - a[1]) * k < top(p.c, p.r) + (i * 0.12 < 0.6 ? 0.45 : 0.12)) return false;
  }
  return true;
}

/** Finds a place for the camera from which everyone can be seen: first as asked, else from the other side, higher, or closer. */
export function frameShot(g: Grid, top: (c: number, r: number) => number, who: readonly Seen[], look: V3, want: { yaw?: number; tilt?: number; far?: number } = {}): Shot {
  const { yaw = 0.25, tilt = 0.434, far = 7.5 } = want;
  let best: Shot | null = null;
  let low = Infinity;
  for (const a of [yaw, -yaw, 0, 0.5, -0.5, 0.75, -0.75, 1, -1]) for (const e of [tilt, 0.55, 0.68, 0.82, 0.96, 1.1]) for (const d of [far, far - 1.3, far + 1.2]) {
    const pos: V3 = [look[0] + Math.sin(a) * Math.cos(e) * d, look[1] + Math.sin(e) * d, look[2] + Math.cos(a) * Math.cos(e) * d];
    let hidden = 0;
    for (const q of who) for (const h of [q.h, q.h * 0.55]) if (!clear(g, top, pos, [q.x, q.y + h, q.z])) hidden++;
    let cost = hidden * 10 + Math.abs(e - tilt) * 2.2 + Math.abs(a - yaw) * 0.7 + Math.abs(d - far) * 0.25;
    // two people in line with the camera hide each other
    for (const [i, p] of who.entries()) for (const q of who.slice(i + 1)) {
      if (!p.own || !q.own) continue;
      const w = (s: Seen): number => Math.atan2(s.x - pos[0], pos[2] - s.z);
      cost += Math.max(0, 0.13 - Math.abs(w(p) - w(q))) * 14;
    }
    if (cost < low) { low = cost; best = { pos, look, hidden }; }
  }
  return best!;
}
