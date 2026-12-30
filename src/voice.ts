// Hold to talk, carried over from Last Call Valley (voice.js). While the button is held the voice goes to the other phone
// in pieces of a third of a second, through the shared room. Each piece is played once and then removed. Nothing is kept.
import { E } from './engine';
import { newId, type Net } from './net';

const RATE = 16000;
const PIECE = 5120;
const LIMIT = 30;
const LAG = 0.35;
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const NEXT = [-1, -1, -1, -1, 2, 4, 6, 8];
interface St { p: number; i: number }
function one(st: St, n: number): number {
  const s = STEP[st.i];
  let d = s >> 3;
  if (n & 4) d += s;
  if (n & 2) d += s >> 1;
  if (n & 1) d += s >> 2;
  st.p = Math.max(-32768, Math.min(32767, st.p + (n & 8 ? -d : d)));
  st.i = Math.max(0, Math.min(88, st.i + NEXT[n & 7]));
  return st.p;
}
export function encode(f: number[], st: St): string {
  const b = new Uint8Array(3 + Math.ceil(f.length / 2));
  b[0] = st.p & 255; b[1] = (st.p >> 8) & 255; b[2] = st.i;
  f.forEach((q, k) => {
    const s = STEP[st.i];
    let d = Math.max(-1, Math.min(1, q)) * 32767 - st.p;
    let n = 0;
    if (d < 0) { n = 8; d = -d; }
    if (d >= s) { n |= 4; d -= s; }
    if (d >= s >> 1) { n |= 2; d -= s >> 1; }
    if (d >= s >> 2) n |= 1;
    one(st, n);
    b[3 + (k >> 1)] |= n << (k & 1 ? 4 : 0);
  });
  return btoa(String.fromCharCode(...b));
}
export function decode(t: string): Float32Array<ArrayBuffer> {
  const s = atob(t);
  const a = s.charCodeAt(0) | (s.charCodeAt(1) << 8);
  const st = { p: a > 32767 ? a - 65536 : a, i: Math.min(88, s.charCodeAt(2)) };
  const o = new Float32Array((s.length - 3) * 2);
  for (let k = 0; k < o.length; k++) o[k] = one(st, (s.charCodeAt(3 + (k >> 1)) >> (k & 1 ? 4 : 0)) & 15) / 32768;
  return o;
}
class Squeeze {
  private at = 0; private sum = 0; private n = 0; private k: number;
  constructor(from: number) { this.k = from / RATE; }
  push(f: Float32Array, out: number[]): void { for (const v of f) { this.sum += v; this.n++; this.at++; if (this.at >= this.k) { this.at -= this.k; out.push(this.sum / this.n); this.sum = this.n = 0; } } }
}
const TAP = 'registerProcessor("tap", class extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice(0)); return true; } });';

export class Voice {
  state: 'off' | 'opening' | 'on' = 'off';
  sid = '';
  private ctx: AudioContext | null = null;
  private tapped = false;
  private run: { let: boolean; finish: () => void } | null = null;
  private since = 0;
  private heard = '';
  private theirs: { sid: string; n: number; got: Record<number, string | null>; offs: Record<number, () => void>; at: number; last: number; end: boolean; done: boolean; dead: boolean } | null = null;
  pieces = 0;
  private net: () => Net | null;
  private changed: () => void;
  private tell: (s: string) => void;
  constructor(net: () => Net | null, changed: () => void, tell: (s: string) => void) { this.net = net; this.changed = changed; this.tell = tell; }
  get hearing(): boolean { return !!this.theirs; }
  private t(): number { return performance.now() / 1000; }
  /** Call this from a tap, so the phone lets the other person's voice play. */
  wake(): AudioContext { this.ctx ??= new AudioContext(); if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {}); return this.ctx; }

  private async mic(on: (f: Float32Array, q: Squeeze) => void): Promise<() => void> {
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    const stop = (): void => s.getTracks().forEach((t) => t.stop());
    try {
      const c = this.wake();
      const src = c.createMediaStreamSource(s);
      const q = new Squeeze(c.sampleRate);
      const end = c.createGain();
      end.gain.value = 0;
      end.connect(c.destination);
      if (!this.tapped) { await c.audioWorklet.addModule(URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }))); this.tapped = true; }
      const node = new AudioWorkletNode(c, 'tap');
      node.port.onmessage = (e) => on(e.data, q);
      src.connect(node).connect(end);
      return () => { src.disconnect(); node.disconnect(); end.disconnect(); node.port.onmessage = null; stop(); };
    } catch (e) { stop(); throw e; }
  }
  async press(): Promise<void> {
    const net = this.net();
    if (this.state !== 'off' || !net) return;
    if (!navigator.mediaDevices?.getUserMedia) return this.tell('This browser has no microphone to use.');
    const opened = this.t();
    const buf: number[] = [];
    const st = { p: 0, i: 0 };
    const sent: number[] = [];
    let n = 0, sid = '', over = false;
    let close: (() => void) | null = null;
    const send = (f: number[], last: boolean): void => {
      const k = n++;
      sent.push(k);
      net.fb.set(net.room(`fight/v${sid}x${k}/start`), (last ? '!' : '.') + encode(f, st)).catch(() => {});
    };
    const me = (this.run = { let: false, finish: () => {
      if (over) return;
      over = true;
      close?.();
      if (sid) { send(buf.splice(0), true); setTimeout(() => { for (const k of sent) net.fb.remove(net.room(`fight/v${sid}x${k}`)).catch(() => {}); }, 9000); }
      this.run = null; this.state = 'off'; this.sid = '';
      this.quiet(); this.changed();
    } });
    this.state = 'opening';
    this.changed();
    try {
      close = await this.mic((f, q) => { if (over || !sid) return; q.push(f, buf); while (buf.length >= PIECE) send(buf.splice(0, PIECE), false); });
    } catch (e: any) {
      over = true; this.run = null; this.state = 'off'; this.changed();
      return this.tell(/NotAllowed|Security|Permission/i.test(e?.name) ? 'The microphone is blocked. Tap the icon left of the web address, then Permissions, and allow it.' : /NotFound/.test(e?.name) ? 'No microphone found.' : 'Another app is using the microphone.');
    }
    if (me.let) { over = true; close(); this.run = null; this.state = 'off'; this.changed(); if (this.t() - opened > 0.8) this.tell('The microphone is on. Hold the button to talk.'); return; }
    sid = this.sid = newId();
    this.state = 'on';
    this.since = this.t();
    this.quiet(); this.changed();
  }
  release(): void { const r = this.run; if (!r) return; r.let = true; if (this.state === 'on') r.finish(); }

  /** The other phone's card says which press is on the air. */
  hear(sid: string): void {
    if (!sid) { if (this.theirs) this.theirs.done = true; return; }
    if (this.heard === sid) return;
    this.drop();
    this.heard = sid;
    const net = this.net();
    if (!net) return;
    const h = (this.theirs = { sid, n: 0, got: {}, offs: {}, at: 0, last: this.t(), end: false, done: false, dead: false } as NonNullable<Voice['theirs']>);
    const watch = (k: number): void => {
      if (h.offs[k] || h.dead) return;
      h.offs[k] = net.fb.onValue(net.room(`fight/v${sid}x${k}/start`), (s: any) => { const v = s.val(); if (!v || h.got[k] !== undefined) return; h.got[k] = v; h.last = this.t(); next(); }, () => {});
    };
    const next = (): void => {
      while (h.got[h.n]) {
        const k = h.n++;
        const v = h.got[k]!;
        h.got[k] = null;
        h.offs[k]?.();
        if (v.length > 6) { try { this.play(decode(v.slice(1)), h); } catch { /* a broken piece is skipped */ } }
        if (v[0] === '!') { h.end = true; return; }
        watch(k + 3);
      }
    };
    for (let k = 0; k < 3; k++) watch(k);
    this.quiet(); this.changed();
  }
  private play(f: Float32Array<ArrayBuffer>, h: { at: number }): void {
    const c = this.wake();
    const b = c.createBuffer(1, f.length, RATE);
    b.getChannelData(0).set(f);
    const s = c.createBufferSource();
    const g = c.createGain();
    g.gain.value = 1.5;
    s.buffer = b;
    s.connect(g).connect(c.destination);
    if (h.at < c.currentTime) h.at = c.currentTime + LAG;
    s.start(h.at);
    h.at += f.length / RATE;
    this.pieces++;
  }
  drop(): void { const h = this.theirs; if (!h) return; h.dead = true; for (const k in h.offs) h.offs[k]?.(); this.theirs = null; this.quiet(); this.changed(); }
  /** Music and effects drop while anyone talks. The parry cues don't. */
  private quiet(): void {
    const { snd } = E.app;
    if (!snd.ctx) return;
    const k = this.state === 'on' || this.theirs ? 0.22 : 1;
    snd.song.gain.setTargetAtTime(snd.musicVolume * 0.6 * k, snd.ctx.currentTime, 0.08);
    snd.sfx.gain.setTargetAtTime(0.75 * k, snd.ctx.currentTime, 0.08);
  }
  tick(): void {
    if (this.state === 'on' && this.t() - this.since > LIMIT) this.release();
    const h = this.theirs;
    if (h && ((h.end && (this.ctx?.currentTime ?? 0) > h.at + 0.1) || (h.done && this.t() - h.last > 2.5) || this.t() - h.last > 6)) this.drop();
  }
}
