/** Three hot pools and one line of cold water. No graphics here, so a test can play it thousands of times.
 *  A wheel has five places, shut to wide open, and takes a moment to turn: it is about which one, not how fast you tap. */
export interface Round {
  /** Degrees at the start, and how hard each pool heats up. */
  from: number[]; heat: number[];
  /** Later the heat moves to other pools. */
  then?: { at: number; heat: number[] };
  /** How much water there is, after so many seconds. 1 is one wheel wide open. */
  water: (t: number) => number;
  /** Where the wheels stand, 0 to 4. */
  open: number[];
  /** So many seconds with all three under `ok`. Without `ok`: just last that long. */
  hold: number; ok?: number;
}
/** One of them this hot, and the round starts over. */
export const TOO_HOT = 90;
const PULL = 4;
const COLD = 15;
export class Pools {
  t = 0;
  good = 0;
  readonly temp: number[];
  readonly open: number[];
  /** What really comes through, with everything that runs at once sharing one pipe. */
  readonly flow = [0, 0, 0];
  readonly rise = [0, 0, 0];
  private readonly wait = [0, 0, 0];
  state: 'on' | 'won' | 'lost' = 'on';
  readonly r: Round;
  constructor(r: Round) { this.r = r; this.temp = [...r.from]; this.open = [...r.open]; }
  /** A quarter turn. `d` is 1 for right, -1 for left. Right shuts one and three; number two is backwards. */
  turn(i: number, d: number): boolean {
    if (this.wait[i] > 0 || this.state !== 'on') return false;
    const to = this.open[i] + (i === 1 ? d : -d);
    if (to < 0 || to > 4) return false;
    this.open[i] = to;
    this.wait[i] = 0.5;
    return true;
  }
  step(dt: number): void {
    if (this.state !== 'on') return;
    const { r } = this;
    this.t += dt;
    const sum = this.open.reduce((a, b) => a + b, 0) / 4;
    const k = sum ? Math.min(1, r.water(this.t) / sum) : 0;
    const heat = r.then && this.t > r.then.at ? r.then.heat : r.heat;
    for (let i = 0; i < 3; i++) {
      this.wait[i] = Math.max(0, this.wait[i] - dt);
      this.flow[i] += ((this.open[i] / 4) * k - this.flow[i]) * Math.min(1, dt * 2.5);
      this.rise[i] = heat[i] - (PULL * this.flow[i] * (this.temp[i] - COLD)) / 50;
      this.temp[i] = Math.max(COLD, this.temp[i] + this.rise[i] * dt);
      if (this.temp[i] >= TOO_HOT) { this.state = 'lost'; return; }
    }
    if (!r.ok || this.temp.every((t) => t <= r.ok!)) this.good += dt;
    if (this.good >= r.hold) this.state = 'won';
  }
}
/** What a calm person would turn next: the hottest and fastest one up, the coolest one down. */
export function advice(p: Pools, slack = 0): [i: number, d: number] | null {
  const need = p.temp.map((t, i) => t + p.rise[i] * 5);
  const hot = need.indexOf(Math.max(...need));
  const cool = need.indexOf(Math.min(...need));
  const more = (i: number): [number, number] => [i, i === 1 ? 1 : -1];
  const less = (i: number): [number, number] => [i, i === 1 ? -1 : 1];
  if (need[hot] - need[cool] < 6 + slack) return null;
  if (p.open[hot] < 4) return more(hot);
  if (p.open[cool] > 0) return less(cool);
  const mid = 3 - hot - cool;
  return p.open[mid] > 1 ? less(mid) : null;
}
export const ROUNDS: Round[] = [
  { from: [58, 52, 55], heat: [2.9, 0.4, 1], water: () => 1.35, open: [1, 1, 1], hold: 18, ok: 72 },
  { from: [68, 71, 60], heat: [0.6, 2.9, 0.9], then: { at: 17, heat: [2.8, 0.5, 1] }, water: () => 1.35, open: [3, 1, 2], hold: 24, ok: 74 },
  { from: [66, 64, 68], heat: [0.9, 0.4, 2.9], then: { at: 21, heat: [0.5, 2.6, 0.9] }, water: (t) => Math.max(0.92, 1.35 - t * 0.05), open: [2, 2, 2], hold: 40 },
];
