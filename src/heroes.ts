/** One shared human body: a face, a build, clothes, and any part swapped for metal. Mags and Teo are at the bottom.
 * Same joints as people.ts, so Walker moves them without knowing the difference. */
import { ball as ball0, cable as cable0, CERAMIC, CHROME, cyl as cyl0, glow, rbox as rbox0, Rig, ring as ring0, RUBBER, type Place, type Stuff } from './engine';

const { sin, cos, abs, max, min, PI, hypot, exp, sign: sgn } = Math;
type V = [number, number, number];
/** y, half width, half depth, middle x, middle z, squareness (2 is an oval) */
type Cut = [number, number, number, number?, number?, number?];
type Bend = (p: V, a: number, k: number) => void;
type Geo = ReturnType<typeof ball0>;

/** People come in two versions: a light one that walks around, and a close-up one for the pictures beside the dialogue. */
let fine = false;
export function closeUp<T>(make: () => T): T { fine = true; try { return make(); } finally { fine = false; } }
const less = (n: number, k: number, least: number): number => (fine ? n : Math.max(least, Math.round(n * k)));
const ball = (r: number, seg = 18): Geo => ball0(r, less(seg, 0.45, r < 0.012 ? 4 : 7));
const cyl = (a: number, b: number, h: number, seg = 18, c = 0.03): Geo => cyl0(a, b, h, less(seg, 0.4, a < 0.012 ? 4 : 8), c);
const ring = (r: number, t: number, seg = 22, arc?: number): Geo => { if (fine) return ring0(r, t, seg, arc); const A = arc ?? PI * 2; const n = max(8, Math.round(seg * 0.4)); return sheet(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * A; return Array.from({ length: 5 }, (_, j): V => { const q = (-j / 5) * PI * 2; const k = r + cos(q) * t; return [cos(a) * k, sin(a) * k, sin(q) * t]; }); }), true); };
const cable = (p: V[], r = 0.025): Geo => (fine ? cable0(p, r) : strap(p, r, r, max(3, Math.round(p.length * 1.1))));
/** A plain box is enough from across the street. */
const rbox = (w: number, h: number, d: number, r = 0.05): Geo => { if (fine) return rbox0(w, h, d, r); const [x, y, z] = [w / 2, h / 2, d / 2]; const k = min(r, x * 0.7, z * 0.7); const at = (yy: number, s: number): V[] => ([[x - k, z], [x, z - k], [x, k - z], [x - k, -z], [k - x, -z], [-x, k - z], [-x, z - k], [k - x, z]] as const).map(([a, b]): V => [a * s, yy, b * s]); return sheet([at(-y, 0.001), at(-y, 0.92), at(-y + min(k, y * 0.6), 1), at(y - min(k, y * 0.6), 1), at(y, 0.92), at(y, 0.001)], true); };

const SKIN: Stuff = [0.64, 0, 0.025, 0];
const CLOTH: Stuff = [0.88, 0, 0, 0];
const SHELL: Stuff = [0.62, 0, 0, 0];
const LEATHER: Stuff = [0.62, 0, 0, 0];
const HAIR: Stuff = [0.92, 0, 0, 0];
const PLASTIC: Stuff = [0.4, 0.02, 0, 0];
const TAPE: Stuff = [0.4, 0.1, 0.1, 0];

const later = (): void => { for (const [k, s] of [[1, SKIN], [2, CLOTH], [3, SHELL], [4, LEATHER], [5, HAIR], [6, PLASTIC]] as const) KIND.set(s, k); };
const clamp = (x: number, a = 0, b = 1): number => min(b, max(a, x));
const ease = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (x: number, y: number, cx: number, cy: number, sx: number, sy = sx): number => exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** A mesh from rows of points. The game's three.js only hands out a few classes, so the rest are borrowed from a ball. */
const probe = ball0(1, 4) as any;
const Buffer3 = Object.getPrototypeOf(probe.constructor);
const Attr = probe.attributes.position.constructor;
function sheet(rows: V[][], wrap: boolean): Geo {
  const n = rows[0].length;
  const g = new Buffer3();
  g.setAttribute('position', new Attr(rows.flat(2), 3));
  g.setAttribute('uv', new Attr(new Array(rows.length * n * 2).fill(0), 2));
  const ix: number[] = [];
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < (wrap ? n : n - 1); j++) {
    const k = (j + 1) % n;
    const [a, b, c, d] = [i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j];
    ix.push(a, b, c, a, c, d);
  }
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
function cutAt(cuts: Cut[], y: number): Required<Cut> {
  const f = (c: Cut): number[] => [c[0], c[1], c[2], c[3] ?? 0, c[4] ?? 0, c[5] ?? 2];
  let i = 0;
  while (i < cuts.length - 2 && y > cuts[i + 1][0]) i++;
  const [p, a, b, q] = [cuts[max(0, i - 1)], cuts[i], cuts[i + 1], cuts[min(cuts.length - 1, i + 2)]].map(f);
  const t = clamp((y - a[0]) / (b[0] - a[0]));
  const out = a.map((v, k) => {
    const m = (b[k] - p[k]) / 2;
    const w = (q[k] - v) / 2;
    return (2 * t ** 3 - 3 * t * t + 1) * v + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * b[k] + (t ** 3 - t * t) * w;
  });
  out[0] = y;
  return out as Required<Cut>;
}
interface Loft { from?: number; to?: number; rows?: number; seg?: number; grow?: number; bend?: Bend; caps?: boolean; open?: number; inside?: boolean }
/** Cloth or a limb: smooth skin over a stack of cross sections. `open` leaves a gap down the front. */
function loft(cuts: Cut[], o: Loft = {}): Geo {
  const { from = cuts[0][0], to = cuts[cuts.length - 1][0], grow = 0, bend, caps = true, open = 0, inside = false } = o;
  const rows = less(o.rows ?? 18, 0.42, (o.rows ?? 18) < 5 ? 1 : 4);
  const seg = less(o.seg ?? 28, 0.42, 8);
  const out: V[][] = [];
  const line = (y: number, s: number): V[] => {
    const [, w, d, x, z, n] = cutAt(cuts, y);
    return Array.from({ length: seg + (open ? 1 : 0) }, (_, j) => {
      const a = open ? open + (j / seg) * (PI * 2 - open * 2) : (j / seg) * PI * 2;
      const e = 2 / n;
      const p: V = [x + sgn(sin(a)) * abs(sin(a)) ** e * (w + grow) * s, y, z + sgn(cos(a)) * abs(cos(a)) ** e * (d + grow) * s];
      bend?.(p, a, (y - from) / (to - from));
      return p;
    });
  };
  if (caps) out.push(line(from, 0.001), line(from, 0.9));
  for (let i = 0; i <= rows; i++) out.push(line(mix(from, to, i / rows), 1));
  if (caps) out.push(line(to, 0.9), line(to, 0.001));
  // `inside` is the lining: the same shape, seen from within
  return sheet(inside ? out.reverse() : out, !open);
}
/** Part of a ball, for eyelids and caps. Angles run up from the equator. */
const cap = (r: number, lo: number, hi = PI / 2, seg0 = 18, rows0 = 7, seg = less(seg0, 0.4, 8), rows = less(rows0, 0.5, 2)): Geo => sheet(Array.from({ length: rows + 1 }, (_, i) => { const e = mix(lo, hi, i / rows); return Array.from({ length: seg }, (_, j): V => { const a = (j / seg) * PI * 2; return [sin(a) * cos(e) * r, sin(e) * r, cos(a) * cos(e) * r]; }); }), true);

/** What a part is made of, carried in the unused texture coordinate. */
const KIND = new Map<Stuff, number>();
const SURFACE = `
float hsh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hsh(i), hsh(i + vec3(1,0,0)), f.x), mix(hsh(i + vec3(0,1,0)), hsh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hsh(i + vec3(0,0,1)), hsh(i + vec3(1,0,1)), f.x), mix(hsh(i + vec3(0,1,1)), hsh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float rdg(vec3 p){ return 1.0 - abs(ns(p) * 2.0 - 1.0); }
float near(float size){ return 1.0 - smoothstep(0.15, 0.6, fwidth(vBind.y) / size + fwidth(vBind.x) / size); }
float relief(float k, vec3 p){
  if (k < 0.5) return 0.0;
  if (k < 1.5) return near(0.006) * 0.00016 * ns(p * 420.0) + 0.0003 * ns(p * 80.0);
  float hot = 0.28 + 0.9 * exp(-pow((p.y - 0.46) / 0.1, 2.0)) + 0.8 * exp(-pow((p.y - 1.0) / 0.09, 2.0)) + 0.8 * exp(-pow((p.y - 1.13) / 0.08, 2.0)) * step(0.17, abs(p.x)) + 0.7 * exp(-pow((p.y - 0.14) / 0.08, 2.0));
  vec3 q = p + 0.05 * vec3(ns(p * 6.0), ns(p * 6.0 + 4.0), ns(p * 6.0 + 8.0));
  float f1 = ns(q * vec3(8.0, 30.0, 8.0)), f2 = ns(q * vec3(16.0, 52.0, 16.0) + 9.0);
  float fold = smoothstep(0.35, 0.8, f1) * 0.0042 + smoothstep(0.3, 0.8, f2) * 0.0016;
  if (k < 2.5) return fold * hot * 0.85 + near(0.003) * 0.00009 * (sin(p.y * 2600.0) + sin((p.x + p.z) * 2600.0));
  if (k < 3.5) return fold * hot;
  if (k < 4.5) return 0.0007 * ns(p * 60.0) + 0.0003 * rdg(p * 150.0);
  if (k < 5.5) return near(0.004) * 0.0005 * sin((atan(p.x, p.z) * 90.0) + ns(p * 60.0) * 5.0);
  return 0.0004 * ns(p * 90.0);
}
`;
/** Adds to the rig what a robot never needed: skin that bends across a joint, and shading painted into the colour. */
class Body {
  readonly r = new Rig();
  put(j: string, g: Geo, c: string, s: Stuff, p: Place = {}): this {
    const uv = (g as any).attributes.uv;
    // no rivets on people; the first number names the material instead
    if (uv) for (let i = 0; i < uv.array.length; i += 2) { uv.array[i] = KIND.get(s) ?? 0; uv.array[i + 1] = 0; }
    this.r.add(j, g, c, s, p);
    return this;
  }
  private get last(): any { return (this.r as any).parts.at(-1); }
  /** Share the last part between two joints. `f` gets world height and says how much belongs to the other one. */
  blend(other: string, f: (x: number, y: number, z: number) => number): this {
    const r = this.r as any;
    const k = r.order.indexOf(r.bones.get(other));
    const { position: p, skinIndex: i, skinWeight: w } = this.last.attributes;
    for (let n = 0; n < p.count; n++) { const v = clamp(f(p.array[n * 3], p.array[n * 3 + 1], p.array[n * 3 + 2])); i.array[n * 4 + 1] = k; w.array[n * 4] = 1 - v; w.array[n * 4 + 1] = v; }
    return this;
  }
  /** Tint the last part, point by point, in the joint's own space. */
  tint(j: string, f: (x: number, y: number, z: number, c: V) => void): this {
    const o = (this.r as any).at.get(j);
    const { position: p, color: q } = this.last.attributes;
    for (let n = 0; n < p.count; n++) { const c: V = [q.array[n * 3], q.array[n * 3 + 1], q.array[n * 3 + 2]]; f(p.array[n * 3] - o.x, p.array[n * 3 + 1] - o.y, p.array[n * 3 + 2] - o.z, c); q.array.set(c, n * 3); }
    return this;
  }
}
const dim = (c: V, k: number): void => { c[0] *= k; c[1] *= k; c[2] *= k; };
const toward = (c: V, t: V, k: number): void => { for (let i = 0; i < 3; i++) c[i] = mix(c[i], t[i], k); };

interface Face { w: number; jaw: number; chin: number; nose: number; noseW: number; cheek: number; age: number; lip: number; lids: number; brow: number; skin: string; hair: string; iris: string; lipTone: V; stubble: number; arch: number; smile: number; smirk: number; beard?: number; under?: V; fit?: number[] }

/** The middle of the head, above the head joint. Everything on a face is measured from here. */
const HY = 0.158;
const HZ = 0.018;
/** height, half width, front, (unused), back, squareness */
const HEAD: Cut[] = [[-0.134, 0.034, 0.091, 0, -0.05, 2.1], [-0.118, 0.045, 0.0965, 0, -0.03, 2.1], [-0.1, 0.0585, 0.093, 0, -0.006, 2.15], [-0.082, 0.0695, 0.0935, 0, 0.016, 2.2], [-0.062, 0.0775, 0.0945, 0, 0.048, 2.2], [-0.03, 0.0845, 0.0985, 0, 0.1, 2.25], [0.005, 0.0885, 0.1005, 0, 0.1225, 2.25], [0.045, 0.0915, 0.103, 0, 0.1265, 2.25], [0.09, 0.0925, 0.103, 0, 0.126, 2.2], [0.137, 0.0925, 0.103, 0, 0.126, 2.2]];
const EYE = { x: 0.0335, y: 0.009, r: 0.0172 };
/** Where the lips are: how much of a point is lip, how far it stands out, and how close it is to the line between them. */
function lips(f: Face, x: number, m: number): { mask: number; out: number; line: number } {
  const u = x / (0.0262 + 0.0008 * f.lip);
  const along = max(0, 1 - u * u);
  const mid = -0.0688 - 0.0009 * exp(-((u / 0.2) ** 2)) + 0.0006 * exp(-(((abs(u) - 0.45) / 0.25) ** 2));
  const top = 0.0058 * f.lip ** 0.7 * along ** 0.75 * (1 - 0.24 * exp(-((u / 0.13) ** 2)) + 0.1 * exp(-(((abs(u) - 0.24) / 0.14) ** 2)));
  const low = 0.008 * f.lip ** 0.7 * along ** 0.62;
  const v = m > mid ? (m - mid) / max(1e-5, top) : (mid - m) / max(1e-5, low);
  const mask = along > 0 ? ease(1.3, 0.72, v) * ease(0, 0.12, along) : 0;
  const swell = v < 1.25 ? sin(PI * clamp(v / 1.25) ** 0.72) : 0;
  return { mask, out: along ** 0.45 * swell * (m > mid ? 0.0017 : 0.0021) * f.lip ** 0.5, line: exp(-(((m - mid) / 0.0013) ** 2)) * ease(1.06, 0.9, abs(u)) };
}
/** Where a short beard grows, 0 to 1: sideburn, jaw, chin and moustache, but not the lips. Uneven at the edge, like a real one. */
function growth(f: Face, x: number, y: number, z: number): number {
  if (!f.beard) return 0;
  const ax = abs(x);
  const rough = 0.0022 * sin(x * 410 + y * 230) + 0.0018 * sin(y * 510 - x * 170);
  const line = mix(-0.068, -0.004, ease(0.034, 0.088, ax)) + rough;
  const jaw = ease(line + 0.007, line - 0.011, y) * ease(-0.02, 0.016, z) * ease(-0.128, -0.112, y);
  const m = y - f.smile * ax * ax * 5.5 - f.smirk * x * 0.075;
  const gap = ease(1.12, 0.92, (x / 0.0335) ** 2 + ((m + 0.0695) / 0.0165) ** 2) * (1 - 0.8 * ease(0.009, 0.005, ax) * ease(-0.0795, -0.083, m));
  const lip = ease(-0.0635, -0.0608, m) * ease(-0.0478, -0.0515, y + rough * 0.6) * ease(0.034, 0.027, ax) * ease(0.0005, 0.0035, ax);
  return max(jaw * (1 - gap), lip) * f.beard;
}
function skull(f: Face, az: number, el: number): V {
  const v = sin(el);
  let y = v > 0 ? v * 0.137 : v * 0.134;
  const [, W, F, , B, N] = cutAt(HEAD, y);
  const round = v > 0 ? (1 - v ** 2.25) ** (1 / 2.1) : (1 - (-v) ** 7) ** (1 / 2.6);
  const low0 = ease(-0.02, -0.12, y);
  const e = 2 / N;
  let x = sgn(sin(az)) * abs(sin(az)) ** e * W * f.w * (1 + low0 * (f.jaw - 0.75) * 0.3) * max(0.001, round);
  let z = cos(az) > 0 ? cos(az) ** e * F * max(0.001, round) : -(abs(cos(az)) ** e) * B * max(0.001, round);
  const front = ease(-0.01, 0.075, z);
  z -= front * 0.006 * ease(0.05, 0.0, abs(x)) * ease(0.1, 0.03, abs(y));
  if (front > 0) {
    const Y = y;
    const X = x;
    {
    const y = Y < 0 ? Y * 0.86 : Y;
    const x = X - 0.0016 * f.smirk * ease(0.0, -0.05, y) - 0.0009;
    const ax = abs(x);
    z -= front * 0.0155 * bump(ax, y, EYE.x, EYE.y - 0.001, 0.021, 0.0155);
    z += front * 0.0065 * bump(ax, y, 0.032, 0.037, 0.03, 0.011) * f.brow;
    z += front * 0.0075 * bump(ax, y, 0.058, -0.028, 0.02, 0.018) * f.cheek;
    z -= front * 0.0066 * bump(ax, y, 0.052, -0.062, 0.017, 0.021) * f.cheek;
    // the nose: a bridge that grows into a tip with two wings
    const t = clamp((0.022 - y) / 0.06);
    const on = ease(0.032, 0.012, y) * ease(-0.047, -0.0335, y);
    z += front * on * (0.006 + 0.0125 * t ** 1.1) * f.nose * exp(-((x / ((0.0078 + 0.0042 * t) * f.noseW)) ** 2));
    z += front * 0.0098 * f.nose * exp(-((x / (0.0092 * f.noseW)) ** 2) - ((y + 0.0315) / (y > -0.0315 ? 0.0125 : 0.0085)) ** 2);
    const wing = ((ax - 0.0122 * f.noseW) / (0.0072 * f.noseW)) ** 2 + ((y + 0.0352) / 0.0078) ** 2;
    z += front * 0.0082 * exp(-(((ax - 0.0118 * f.noseW) / (0.0056 * f.noseW)) ** 2) - ((y + 0.0348) / 0.0066) ** 2);
    // the crease round the wing, and the hole under it
    z -= front * 0.0009 * exp(-(((wing - 1.7) / 0.55) ** 2)) * ease(0.012, 0.018, ax) * ease(-0.046, -0.04, y);
    z -= front * 0.002 * max(0, 1 - ((ax - 0.0071 * f.noseW) / (0.0043 * f.noseW)) ** 2 - ((y + 0.0407) / 0.0024) ** 2);
    // mouth
    const m = y - f.smile * ax * ax * 5.5 - f.smirk * x * 0.075;
    z += front * 0.0012 * bump(x, y, 0, -0.068, 0.036, 0.024);
    const q = lips(f, x, m);
    z += front * (q.out - 0.0021 * q.line) * (fine ? 1 : 0.4);
    // corners tuck in
    z -= front * 0.0026 * bump(ax, m, 0.028, -0.069, 0.004, 0.0042);
    z -= front * 0.0026 * bump(x, y, 0, -0.087, 0.02, 0.007);
    z += front * 0.0125 * f.chin ** 0.6 * bump(x, y, 0, -0.103, 0.024, 0.0125);
    // the fold from nose to mouth
    z -= front * 0.0021 * f.age * bump(ax - 0.026 - (-0.045 - y) * 0.42, y, 0, -0.053, 0.0035, 0.017);
    z += front * 0.0013 * f.age * bump(ax, y, 0.036, -0.016, 0.017, 0.007);
    // the ledge the brow sits on, the side of the nose, the groove under it, and a frown
    z += front * 0.0042 * f.brow * bump(ax, y, 0.02, 0.0285, 0.014, 0.0075);
    z -= front * 0.0035 * bump(ax, y, 0.0165, 0.012, 0.0065, 0.013);
    z -= front * 0.0007 * bump(x, y, 0, -0.0525, 0.0034, 0.0055);
    z += front * 0.0005 * bump(ax, y, 0.0056, -0.0545, 0.003, 0.0045);
    z -= front * 0.0013 * f.age * bump(ax, y, 0.0065, 0.031, 0.0017, 0.0085);
    z -= front * 0.002 * bump(ax, y, 0.031, -0.066, 0.005, 0.006);
    z -= front * 0.0034 * f.age * bump(ax, y, 0.036, -0.092, 0.012, 0.012);
    }
  }
  // hollow under the cheekbone
  x -= sgn(x) * front * 0.0045 * (f.cheek - 0.7) * bump(abs(x), y, 0.072, -0.07, 0.024, 0.024);
  // the corner of the jaw
  x += sgn(x) * 0.0042 * f.jaw * exp(-(((y + 0.072) / 0.02) ** 2) - ((z - 0.012) / 0.028) ** 2);
  const g = growth(f, x, y < 0 ? y * 0.86 : y, z);
  if (g) { const k = 1 + (g * 0.0021) / max(0.03, hypot(x, z)); x *= k; z *= k; }
  if (f.fit && z > 0) {
    // pull the outline onto the measured one, fading out towards the cheeks
    const mid = exp(-((x / 0.052) ** 4)) * ease(-0.0, 0.05, z);
    z += mid * through(OUTLINE.map((p) => p[0]), f.fit, y);
    z += f.fit[OUTLINE.length] * exp(-((x / 0.0125) ** 2) - ((y - TIP[0]) / 0.0135) ** 2);
  }
  return [x, y + HY, z + HZ];
}
/** The side view of an adult, from chin to hairline: height, and how far out. Averages of real heads (232 mm from crown to chin). */
const OUTLINE: [number, number][] = [[-0.115, 0.1045], [-0.0985, 0.1005], [-0.0885, 0.1075], [-0.08, 0.1055], [-0.0715, 0.1095], [-0.0545, 0.1095], [0.006, 0.0985], [0.026, 0.1045], [0.055, 0.102], [0.09, 0.09]];
const TIP: [number, number] = [-0.039, 0.1295];
/** A smooth line through a few heights. */
function through(ys: number[], vs: number[], y: number): number {
  if (y <= ys[0]) return vs[0] * ease(-0.136, -0.122, y);
  for (let i = 0; i < ys.length - 1; i++) if (y <= ys[i + 1]) return mix(vs[i], vs[i + 1], ease(ys[i], ys[i + 1], y));
  return vs[ys.length - 1] * ease(0.137, 0.09, y);
}
/** How far this face is from the outline, height by height. Done once per person; the features keep their own shape on top. */
function fitted(f: Face): Face {
  const raw = { ...f, fit: undefined, beard: 0 };
  const depth = (g: Face, y: number): number => { let el = y / 0.14; for (let i = 0; i < 40; i++) el += (y + HY - skull(g, 0, el)[1]) * 5; return skull(g, 0, el)[2] - HZ; };
  const fit = OUTLINE.map(([y, z]) => z + (f.age > 1 && y < -0.075 && y > -0.095 ? -0.001 : 0) - depth(raw, y));
  fit.push(0);
  const g = { ...f, fit };
  fit[OUTLINE.length] = TIP[1] + (f.nose - 1) * 0.008 - depth({ ...g, beard: 0 }, TIP[0]);
  return g;
}
/** The skin above a spot on the face, so brows and creases can lie on it. */
function onFace(f: Face, x: number, y: number, lift = 0): V {
  let az = x / 0.1;
  let el = y / 0.14;
  for (let i = 0; i < 24; i++) { const p = skull(f, az, el); az += (x - p[0]) * 6; el += (y + HY - p[1]) * 5; }
  const p = skull(f, az, el);
  return [p[0], p[1], p[2] + lift];
}

/** An ear in one piece: a rolled rim, the fold inside it, the bowl, the little flap in front and a lobe. Hinged at the front, open to the back. */
function ear(b: Body, f: Face, s: number): void {
  const at = (rho: number, t: number, back: number): V => {
    const up = cos(t);
    const u = sin(t); // 1 is the back of the ear, -1 the side by the cheek
    const w = mix(0.0138, 0.0225, ease(-1, 0.35, up)) * (u < 0 ? 0.72 : 1);
    const v = up * rho * (up > 0 ? 0.0355 : 0.0365);
    const z = -u * rho * w - v * 0.2;
    const cheek = ease(0.25, 0.85, -u) * ease(0.75, 0.2, up);
    const lobe = ease(-0.5, -0.85, up);
    let h = 0.0075 + (0.014 - z) * 0.34;
    h += 0.0052 * exp(-(((rho - 0.87) / 0.105) ** 2)) * (1 - cheek) * (1 - lobe * 0.65);
    h -= 0.003 * exp(-(((rho - 0.68) / 0.075) ** 2)) * (1 - cheek) * (1 - lobe);
    h += 0.0036 * exp(-(((rho - 0.5) / 0.095) ** 2)) * ease(-0.35, 0.25, u) * (1 - lobe);
    h -= 0.0085 * exp(-((rho / 0.3) ** 2));
    h += 0.0042 * exp(-(((rho - 0.62) / 0.2) ** 2)) * ease(0.6, 0.95, -u);
    h += 0.0022 * lobe * exp(-(((rho - 0.7) / 0.25) ** 2));
    h -= cheek * 0.004 * rho + back;
    return [s * (0.0815 * f.w + h), HY - 0.014 + v, HZ - 0.014 + z];
  };
  const E1 = less(22, 0.36, 6);
  const E2 = less(40, 0.35, 10);
  const turn = (j: number): number => (j / E2) * PI * 2;
  const rows = Array.from({ length: E1 + 1 }, (_, i) => Array.from({ length: E2 }, (_, j) => at(max(0.002, i / E1), turn(j), 0)));
  for (const [rho, back] of [[1.02, 0.0025], [0.99, 0.0055], [0.86, 0.0095], [0.6, 0.016]] as const) rows.push(Array.from({ length: E2 }, (_, j) => at(rho, turn(j), back)));
  // the left ear is the right one seen in a mirror, so its rows run the other way round
  if (s < 0) for (const r of rows) r.reverse();
  b.put('head', sheet(rows, true), f.skin, SKIN).tint('head', (x, y, z, c) => {
    const [v, q] = [(y - HY + 0.014) / 0.036, (z - HZ + 0.014 + (y - HY + 0.014) * 0.2) / 0.0225];
    const depth = abs(x) - 0.0815 * f.w - 0.0075 - (0.026 - z + HZ - 0.026) * 0.34;
    dim(c, clamp(0.86 + depth * 70, 0.4, 1.06) * (1 - 0.35 * exp(-((hypot(v, q) / 0.34) ** 2))));
    toward(c, [c[0] * 1.1, c[1] * 0.8, c[2] * 0.74], 0.4);
  });
}
function head(b: Body, f: Face, m: Mods): void {
  const seg = less(112, 0.4, 8);
  const rows = less(108, 0.36, 8);
  const grid = Array.from({ length: rows + 1 }, (_, i) => {
    const e = -1 + (2 * i) / rows;
    // rows crowd together between the brow and the chin
    const k = e + 0.2;
    const el = -0.27 + (k < 0 ? 1.3 / 0.8 : 1.84 / 1.2) * k * (0.42 + 0.58 * abs(k / (k < 0 ? 0.8 : 1.2)) ** 1.6) * 0.999;
    return Array.from({ length: seg }, (_, j) => { const t = (j / seg) * 2 - 1; return skull(f, PI * (0.3 * t + 0.7 * t ** 3), el); });
  });
  b.put('head', sheet(grid, true), f.skin, SKIN).tint('head', (x, yy, zz, c) => {
    const real = yy - HY;
    const y = real < 0 ? real * 0.86 : real;
    const z = zz - HZ;
    const ax = abs(x);
    const front = ease(0.01, 0.07, z);
    // blood near the surface in the middle of the face, less of it in the forehead, a cooler jaw
    toward(c, [c[0] * 1.06, c[1] * 0.83, c[2] * 0.78], 0.75 * front * bump(x, y, 0, -0.022, 0.07, 0.022));
    toward(c, [c[0] * 0.98, c[1] * 1.03, c[2] * 0.93], 0.8 * ease(0.03, 0.06, y));
    toward(c, [c[0] * 0.86, c[1] * 0.9, c[2] * 0.97], 0.7 * front * ease(-0.05, -0.085, y));
    dim(c, 1 - 0.3 * front * bump(ax, y, 0.0165, 0.013, 0.007, 0.012));
    // the skin under the brow hair
    dim(c, 1 - 0.45 * front * exp(-(((y - 0.031 - 0.007 * sin(clamp((ax - 0.012) / 0.048) * PI * 0.62)) / 0.0036) ** 2)) * ease(0.01, 0.016, ax) * ease(0.064, 0.05, ax));
    dim(c, 1 - 0.3 * f.age * front * bump(ax, y, 0.0065, 0.031, 0.0014, 0.008));
    dim(c, 1 - 0.34 * front * bump(ax, y, EYE.x, EYE.y + 0.004, 0.022, 0.015));
    // crow's feet
    for (const d of [-0.007, 0, 0.007]) dim(c, 1 - 0.24 * f.age * ease(0.02, 0.05, z) * bump(ax, y - EYE.y - d * (0.6 + (ax - 0.058) * 40), 0.068, 0, 0.007, 0.0013));
    toward(c, [c[0] * 1.12, c[1] * 0.74, c[2] * 0.68], front * 0.6 * (bump(ax, y, 0.055, -0.026, 0.022, 0.018) + 0.9 * bump(x, y, 0, -0.03, 0.013, 0.012)));
    // lips, and the line between them
    const m = y - f.smile * ax * ax * 5.5 - f.smirk * x * 0.075;
    const q = lips(f, x, m);
    const mouth = front * q.mask;
    toward(c, f.lipTone, mouth * 0.58);
    dim(c, 1 - 0.16 * mouth * ease(-0.069, -0.066, m));
    dim(c, 1 - 0.7 * front * q.line);
    dim(c, 1 - 0.24 * front * bump(x, m, 0, -0.0825, 0.014, 0.0028));
    dim(c, 1 - 0.88 * front * ease(0.05, 0.6, max(0, 1 - ((ax - 0.0071 * f.noseW) / (0.0046 * f.noseW)) ** 2 - ((y + 0.0409) / 0.0026) ** 2)));
    { const wing = ((ax - 0.0122 * f.noseW) / (0.0072 * f.noseW)) ** 2 + ((y + 0.0352) / 0.0078) ** 2; dim(c, 1 - 0.2 * front * exp(-(((wing - 1.6) / 0.55) ** 2)) * ease(0.012, 0.018, ax) * ease(-0.046, -0.04, y)); }
    dim(c, 1 - 0.09 * f.age * front * bump(ax - 0.026 - (-0.045 - y) * 0.42, y, 0, -0.053, 0.004, 0.018));
    dim(c, 1 - 0.07 * f.age * front * bump(ax, y, EYE.x, -0.016, 0.017, 0.004));
    const beard = f.stubble * front * ease(-0.04, -0.062, y) * (1 - mouth) * ease(0.0, 0.016, hypot(x, (y + 0.05) * 1.3)) + f.stubble * 1.5 * front * bump(x, y, 0, -0.0535, 0.021, 0.0045);
    toward(c, [0.018, 0.012, 0.01], clamp(beard) * 0.3);
    // bags, and lines across the forehead
    dim(c, 1 - (0.08 + 0.07 * f.age) * front * bump(ax, y, EYE.x - 0.002, -0.0185, 0.014, 0.0035));
    for (const h of [0.047, 0.056]) dim(c, 1 - 0.14 * f.age * front * bump(x, y - h - 0.002 * sin(x * 120), 0, 0, 0.035, 0.0016));
    dim(c, 1 - 0.38 * ease(-0.095, -0.14, y));
    const g = growth(f, x, y, z);
    if (g) { const n = 0.5 + 0.5 * sin(x * 310 + y * 170) * sin(y * 260 - x * 140); toward(c, f.under ?? [0.012 + 0.016 * n, 0.008 + 0.011 * n, 0.006 + 0.008 * n], clamp(g * 1.05) * 0.86); }
  });
  b.put('head', loft([[-0.09, 0.07, 0.068, 0, -0.02], [-0.03, 0.0605, 0.063, 0, -0.014], [0.03, 0.0585, 0.0615, 0, -0.006], [0.07, 0.0575, 0.0585, 0, 0.0], [0.11, 0.05, 0.047, 0, 0.004]], { rows: 8, seg: 20, caps: false }), f.skin, SKIN).tint('head', (_x, y, _z, c) => dim(c, mix(0.5, 0.82, ease(0.07, -0.05, y))));
  for (const s of [-1, 1]) {
    // ears
    ear(b, f, s);
    const swap = s < 0 ? m.eyeL : m.eyeR;
    // an eye is a wet ball with a coloured disc, under two lids
    const e = onFace(f, s * EYE.x, EYE.y);
    const c: V = [s * EYE.x, HY + EYE.y, e[2] - EYE.r * 0.62];
    b.put('head', ball(EYE.r, 22), swap ? '#59616c' : '#c9bdb0', CERAMIC, { x: c[0], y: c[1], z: c[2] }).tint('head', (x, y, _z, q) => { dim(q, 1 - 0.6 * ease(-0.004, 0.009, y - c[1]) - 0.35 * ease(0.007, 0.015, abs(x - c[0]))); toward(q, [0.42, 0.17, 0.13], 0.55 * ease(0.009, 0.015, (c[0] - x) * s)); });
    const disc = (r: number, out: number, col: string, st: Stuff): void => { b.put('head', cap(EYE.r + out, PI / 2 - r / EYE.r, PI / 2, 40, 6), col, st, { x: c[0], y: c[1], z: c[2], rx: PI / 2, ry: 0, rz: 0 }); };
    disc(0.0088, 0.0003, '#17110e', CERAMIC);
    disc(0.0079, 0.0005, swap ?? f.iris, swap ? [0.12, 0, 0.16, 0] : [0.08, 0, 0.07, 0]);
    b.tint('head', (x, y, _z, q) => { const r = hypot(x - c[0], y - c[1]) / 0.0079; const a = Math.atan2(y - c[1], x - c[0]); dim(q, (0.8 + 0.35 * sin(a * 9 + sin(a * 4) * 2) * sin(a * 5)) * mix(1.35, 0.5, ease(0.5, 1, r)) * (1 - 0.45 * ease(0.1, 0.8, (y - c[1]) / 0.0079))); });

    disc(0.0036, 0.0008, '#050505', CERAMIC);
    b.put('head', ball(0.00125, 8), '#ffffff', glow(0.7), { x: c[0] + 0.0032, y: c[1] + 0.0035, z: c[2] + EYE.r * 0.975 });
    const lid = EYE.r + 0.0019;
    const open = f.lids + (s > 0 ? -0.035 : 0.025) * (0.5 + f.smirk);
    b.put('head', cap(lid, 0, PI / 2, 26, 8), f.skin, SKIN, { x: c[0], y: c[1], z: c[2] - 0.0008, rx: 0.02 + open, rz: s * -0.13 }).tint('head', (_x, y, z, q) => { const k = hypot(y - c[1], z - c[2]) * 0; dim(q, 0.62 + 0.3 * ease(0.004, 0.012, y - c[1]) + k); toward(q, [q[0], q[1] * 0.8, q[2] * 0.76], 0.6); })
      .put('head', cap(lid, 0, PI / 2, 26, 8), f.skin, SKIN, { x: c[0], y: c[1], z: c[2] - 0.0012, rx: PI + 0.43 - f.smile * 0.1, rz: s * 0.1 }).tint('head', (_x, _y, _z, q) => { dim(q, 0.72); toward(q, [q[0], q[1] * 0.74, q[2] * 0.72], 0.7); });
    // lashes along the edge of the upper lid
    const lash = Array.from({ length: 7 }, (_, i): V => { const a = -1.12 + (2.24 * i) / 6; const q = 0.02 + open; return [c[0] + sin(a) * lid * 1.01, c[1] - sin(q) * cos(a) * lid + s * sin(a) * lid * -0.13, c[2] + cos(q) * cos(a) * lid * 1.015]; });
    b.put('head', cable(lash, f.stubble ? 0.0008 : 0.0009), '#120d0b', HAIR);
    if (fine) for (let i = 0; i < 17; i++) { const a = -0.95 + (1.9 * i) / 16; const q = 0.02 + open; const o = s * a; b.put('head', cyl(0.0001, 0.00055, (f.stubble ? 0.0042 : 0.0048) * (0.75 + 0.35 * ease(-0.4, 0.9, o)), 4, 0.0001), '#120d0b', HAIR, { x: c[0] + sin(a) * lid * 1.06, y: c[1] - sin(q) * cos(a) * lid + s * sin(a) * lid * -0.13 + 0.0012, z: c[2] + cos(q) * cos(a) * lid * 1.05 + 0.0012, rx: 0.95, rz: -a * 0.75 }); }
    // the wet edge of the lower lid, and the pink corner by the nose
    const rim = Array.from({ length: 9 }, (_, i): V => { const a = -1.05 + (2.1 * i) / 8; const q = 0.43 - f.smile * 0.1; return [c[0] + sin(a) * lid, c[1] - sin(q) * cos(a) * lid - s * sin(a) * lid * 0.1, c[2] - 0.0009 + cos(q) * cos(a) * lid]; });
    b.put('head', cable(rim, 0.00095), '#c98a78', [0.18, 0, 0.02, 0]);
    b.put('head', ball(0.0026, 10), '#b9695a', [0.2, 0, 0.02, 0], { x: c[0] - s * 0.0142, y: c[1] - 0.0012, z: c[2] + 0.0088, sy: 0.75 });
    // a brow is a lot of small hairs that lean outward
    const up = f.arch * 0.003 + (s > 0 ? 1 : -1) * 0.0016 * f.smirk;
    if (!fine) b.put('head', strap(Array.from({ length: 5 }, (_, i): V => { const k = i / 4; return onFace(f, s * mix(0.014, 0.057, k), 0.0305 + up + 0.0085 * sin(k * PI * 0.62) - 0.0042 * k ** 3, 0.0008); }), 0.0034 * f.brow, 0.0016, 5), f.hair, HAIR);
    else for (let i = 0; i < 96; i++) {
      const r = (k: number): number => abs(sin(i * 12.9898 * k + s * 3 + k) * 43758.5) % 1;
      const k = (i + r(1)) / 96;
      const mid = 0.0305 + up + 0.0085 * sin(k * PI * 0.62) - 0.0042 * k ** 3;
      const p = onFace(f, s * mix(0.0135, 0.057, k), mid + (r(2) - 0.5) * 0.0078 * f.brow * (1 - 0.72 * k), 0.0006);
      const lean = mix(0.5, 1.45, ease(0, 0.45, k)) + (r(3) - 0.5) * 0.4;
      b.put('head', cyl(0.0001, 0.00052, 0.0078 + 0.003 * r(4), 4, 0.0001), f.hair, HAIR, { x: p[0], y: p[1], z: p[2], rz: s * -lean, rx: 0.28 });
    }
  }
}

/** A flat strap along a path, lying against the body. */
function strap(path: V[], wide: number, thick: number, n0 = 40, mid = 0): Geo {
  const n = n0 > 12 ? less(n0, 0.4, 6) : n0;
  const round = fine ? 12 : 5;
  const at = (t: number): V => { const u = clamp(t) * (path.length - 1); const i = min(path.length - 2, Math.floor(u)); const k = u - i; const P = [max(0, i - 1), i, i + 1, min(path.length - 1, i + 2)].map((q) => path[q]); return [0, 1, 2].map((c) => 0.5 * (2 * P[1][c] + (P[2][c] - P[0][c]) * k + (2 * P[0][c] - 5 * P[1][c] + 4 * P[2][c] - P[3][c]) * k * k + (3 * P[1][c] - P[0][c] - 3 * P[2][c] + P[3][c]) * k ** 3)) as V; };
  const unit = (q: V): V => { const l = hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l]; };
  const cross = (q: V, r: V): V => [q[1] * r[2] - q[2] * r[1], q[2] * r[0] - q[0] * r[2], q[0] * r[1] - q[1] * r[0]];
  return sheet(Array.from({ length: n + 1 }, (_, i) => {
    const p = at(i / n);
    const [a, c] = [at(i / n - 0.01), at(i / n + 0.01)];
    const T = unit([c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    const out: V = [p[0] * 0.25, max(0, p[1] - mid) * 3 * ease(0.1, 0.02, abs(p[2])), p[2]];
    const d = out[0] * T[0] + out[1] * T[1] + out[2] * T[2];
    const N = unit([out[0] - d * T[0], out[1] - d * T[1], out[2] - d * T[2]]);
    const S = cross(N, T);
    return Array.from({ length: round }, (_, j): V => { const q = (j / round) * PI * 2; const u = sgn(cos(q)) * abs(cos(q)) ** 0.5 * wide; const h = sgn(sin(q)) * abs(sin(q)) ** 0.7 * thick; return [0, 1, 2].map((k) => p[k] + S[k] * u + N[k] * h) as V; });
  }), true);
}
/** Folds: cloth is never as smooth as a balloon. */
const folds = (at: number, wide: number, deep: number, seed = 0): Bend => (p, a) => {
  const k = exp(-(((p[1] - at) / wide) ** 2));
  const u = p[1] * 62 + sin(a * 2 + seed) * 1.9 + seed + a * 0.8;
  const v = p[1] * 41 - a * 2.4 + seed * 2 + sin(a * 3) * 0.7;
  const w = (1 - abs(sin(u)) ** 0.75 * 1.9) * 0.62 + (1 - abs(sin(v)) ** 0.8 * 1.9) * 0.5;
  p[0] += sin(a) * w * deep * k;
  p[2] += cos(a) * w * deep * k;
};
const both = (...f: Bend[]): Bend => (p, a, k) => f.forEach((q) => q(p, a, k));

function hand(b: Body, n: 'L' | 'R', s: number, skin: string, glove: string, tips: boolean, y: number): void {
  const j = `fore${n}`;
  const st = LEATHER;
  b.put(j, loft([[-0.095, 0.021, 0.036, 0, 0.004, 2.6], [-0.05, 0.022, 0.041, 0, 0.002, 2.6], [0, 0.021, 0.029]], { rows: 8, seg: 18 }), glove, st, { y, x: s * -0.002 });
  // fingers curl in towards the leg, a little more from first to last
  for (let i = 0; i < 4; i++) {
    const z = 0.031 - i * 0.0185;
    const len = [0.036, 0.041, 0.038, 0.03][i];
    const c = 0.28 + i * 0.09;
    const x1 = -s * sin(c) * len;
    const y1 = -0.092 - cos(c) * len;
    const r = 0.0098 - i * 0.0004;
    b.put(j, cable([[0, y - 0.085, z], [x1 * 0.45, y - 0.092 - cos(c) * len * 0.5, z], [x1, y + y1, z]], r), glove, st)
      .put(j, cable([[x1, y + y1, z], [x1 - s * sin(c + 0.5) * len * 0.4, y + y1 - cos(c + 0.5) * len * 0.4, z], [x1 - s * sin(c + 0.8) * len * 0.85, y + y1 - cos(c + 0.8) * len * 0.7, z]], r * 0.94), tips ? skin : glove, tips ? SKIN : st)
      .put(j, ball(r, 8), tips ? skin : glove, tips ? SKIN : st, { x: x1, y: y + y1, z }).put(j, ball(r * 0.94, 8), tips ? skin : glove, tips ? SKIN : st, { x: x1 - s * sin(c + 0.8) * len * 0.85, y: y + y1 - cos(c + 0.8) * len * 0.7, z });
  }
  b.put(j, cable([[0, y - 0.035, 0.03], [-s * 0.006, y - 0.06, 0.05], [-s * 0.014, y - 0.09, 0.054]], 0.0112), glove, st).put(j, ball(0.0112, 8), tips ? skin : glove, tips ? SKIN : st, { x: -s * 0.014, y: y - 0.09, z: 0.054 });
}

/** What can be swapped for metal. Leave a part out and it is flesh and cloth. */
export interface Mods { handL?: Metal; handR?: Metal; armL?: Metal; armR?: Metal; legL?: Metal; legR?: Metal; eyeL?: string; eyeR?: string; jaw?: Metal; temple?: string; spine?: string }
/** Paint, bare metal, and the colour of its small lights. */
export interface Metal { shell: string; frame: string; light: string }
const WORN: Stuff = [0.42, 0.55, 0, 0.35];
const BARE: Stuff = [0.32, 0.9, 0, 0.3];

/** A working hand: palm plate, and four fingers of three links each. */
function metalHand(b: Body, n: 'L' | 'R', s: number, m: Metal, y: number): void {
  const j = `fore${n}`;
  b.put(j, cyl(0.024, 0.024, 0.03, 18, 0.005), m.frame, BARE, { y: y + 0.004 }).put(j, loft([[-0.094, 0.0165, 0.041, 0, 0.002, 4], [-0.05, 0.02, 0.043, 0, 0.002, 4], [-0.008, 0.018, 0.028, 0, 0, 3]], { rows: 6, seg: 20 }), m.frame, BARE, { y }).put(j, loft([[-0.08, 0.008, 0.031, 0, 0, 4], [-0.045, 0.01, 0.034, 0, 0, 4], [-0.018, 0.008, 0.024, 0, 0, 4]], { rows: 5, seg: 18 }), m.shell, WORN, { y, x: s * 0.0165 });
  for (let i = 0; i < 4; i++) {
    let [x, h] = [0, y - 0.096];
    const z = 0.032 - i * 0.0195;
    for (let k = 0; k < 3; k++) {
      const a = 0.18 + i * 0.07 + k * 0.34;
      const l = [0.031, 0.025, 0.02][k] * [0.95, 1.06, 1, 0.84][i];
      const r = 0.0088 - k * 0.0009;
      b.put(j, ball(r * 1.08, 10), '#1d2025', RUBBER, { x, y: h, z }).put(j, cyl(r, r * 0.88, l * 0.82, 12, 0.002), k === 1 ? m.shell : m.frame, k === 1 ? WORN : BARE, { x: x - s * sin(a) * l * 0.5, y: h - cos(a) * l * 0.5, z, rz: -s * a });
      x -= s * sin(a) * l;
      h -= cos(a) * l;
    }
    b.put(j, ball(0.0068, 8), '#1d2025', RUBBER, { x, y: h, z });
  }
  b.put(j, cable([[0, y - 0.03, 0.03], [-s * 0.005, y - 0.05, 0.05]], 0.0105), m.frame, BARE).put(j, ball(0.0108, 10), '#1d2025', RUBBER, { x: -s * 0.005, y: y - 0.052, z: 0.051 }).put(j, cable([[-s * 0.005, y - 0.055, 0.051], [-s * 0.015, y - 0.088, 0.054]], 0.0092), m.shell, WORN);
}
/** A whole arm: a shoulder cap, a piston, a bare elbow and a plated forearm. Nothing to bend, so nothing needs skin. */
function metalArm(b: Body, q: Frame, n: 'L' | 'R', s: number, m: Metal, whole: boolean): void {
  const f = `fore${n}`;
  const a = `arm${n}`;
  const w = -q.fore;
  if (whole) {
    b.put(a, ball(0.066, 24), m.shell, WORN, { x: -s * 0.008, y: -0.012, sz: 1.08 }).put(a, ring(0.05, 0.007, 26), m.frame, BARE, { x: s * 0.004, y: -0.058, rx: PI / 2 }).put(a, loft([[-q.arm + 0.045, 0.034, 0.038, s * 0.011], [-q.arm * 0.55, 0.047, 0.053, s * 0.006], [-0.06, 0.044, 0.05]], { rows: 12, seg: 24 }), m.frame, BARE);
    b.put(a, loft([[-q.arm + 0.075, 0.02, 0.045, 0, 0, 3], [-q.arm * 0.5, 0.023, 0.05, 0, 0, 3], [-0.075, 0.018, 0.042, 0, 0, 3]], { rows: 10, seg: 20 }), m.shell, WORN, { x: s * 0.036 }).put(a, cyl(0.0085, 0.0085, q.arm * 0.62, 12, 0.002), '#dfe4ea', CHROME, { x: -s * 0.012, y: -q.arm * 0.55, z: 0.052 }).put(a, cyl(0.013, 0.013, q.arm * 0.3, 12, 0.003), m.frame, BARE, { x: -s * 0.012, y: -q.arm * 0.36, z: 0.052 });
  }
  b.put(f, cyl(0.034, 0.034, 0.085, 24, 0.006), '#23272d', BARE, { rz: PI / 2 }).put(f, cyl(0.019, 0.019, 0.094, 20, 0.004), m.shell, WORN, { rz: PI / 2 }).put(f, loft([[w + 0.02, 0.026, 0.03], [w * 0.5, 0.036, 0.041], [-0.025, 0.037, 0.043]], { rows: 10, seg: 22 }), m.frame, BARE);
  // two plates with the works showing between them
  for (const k of [-1, 1]) b.put(f, loft([[w + 0.034, 0.013, 0.037, 0, 0, 3], [w * 0.55, 0.017, 0.049, 0, 0, 3], [-0.045, 0.013, 0.042, 0, 0, 3]], { rows: 12, seg: 22 }), m.shell, WORN, { x: k * 0.0315 }).tint(f, (_x, y, _z, c) => dim(c, 0.86 + 0.14 * sin(y * 330) ** 8));
  for (const z of [-0.012, 0.004]) b.put(f, cable([[0.004, -0.02, z + 0.046], [-0.004, w * 0.5, z + 0.05], [0.003, w + 0.03, z + 0.034]], 0.0052), z < 0 ? '#a8322a' : '#15171b', RUBBER);
  b.put(f, rbox(0.006, 0.034, 0.007, 0.002), m.light, glow(1.6), { x: s * 0.0495, y: w * 0.42, z: 0.014 });
  b.put(f, ring(0.031, 0.006, 24), m.shell, WORN, { y: w + 0.022, rx: PI / 2 });
}
function metalLeg(b: Body, q: Frame, n: 'L' | 'R', s: number, m: Metal): void {
  const j = `foot${n}`;
  const g = -(q.hips - 0.03 - q.thigh);
  b.put(j, cyl(0.045, 0.045, 0.115, 26, 0.008), '#23272d', BARE, { rz: PI / 2 }).put(j, cyl(0.026, 0.026, 0.126, 20, 0.004), m.shell, WORN, { rz: PI / 2 }).put(j, loft([[g + 0.09, 0.026, 0.03, 0, -0.012], [g * 0.5, 0.034, 0.044, 0, -0.012], [-0.03, 0.041, 0.047]], { rows: 10, seg: 22 }), m.frame, BARE)
    .put(j, loft([[g + 0.13, 0.036, 0.017, 0, 0, 3], [g * 0.45, 0.049, 0.026, 0, 0, 3], [-0.03, 0.046, 0.022, 0, 0, 3]], { rows: 14, seg: 24 }), m.shell, WORN, { z: 0.036 }).put(j, cyl(0.009, 0.009, -g * 0.55, 12, 0.002), '#dfe4ea', CHROME, { y: g * 0.55, z: -0.056 }).put(j, cyl(0.015, 0.015, -g * 0.28, 14, 0.003), m.frame, BARE, { y: g * 0.32, z: -0.056 }).put(j, rbox(0.02, 0.007, 0.006, 0.002), m.light, glow(1.6), { y: -0.07, z: 0.0605 });
  b.put(j, ball(0.031, 18), '#23272d', BARE, { y: g + 0.085, z: -0.01 }).put(j, loft([[-0.07, 0.036, 0.02, 0, 0.004, 3], [0, 0.046, 0.034, 0, -0.008, 3], [0.09, 0.052, 0.022, 0, 0.004, 3], [0.17, 0.045, 0.014, 0, 0.01, 3]], { rows: 14, seg: 24 }), m.shell, WORN, { y: g + 0.036, rx: PI / 2 }).put(j, rbox(0.1, 0.014, 0.25, 0.006), '#17191c', RUBBER, { y: g + 0.008, z: 0.05 });
  void s;
}
function implants(b: Body, f: Face, o: Mods): void {
  if (o.temple) for (const [i, y] of [0.012, -0.004].entries()) { const x = 0.0925 * f.w; b.put('head', cyl(0.0068, 0.0068, 0.008, 16, 0.002), '#7d848e', BARE, { x, y: HY + 0.03 + y, z: HZ + 0.024 - i * 0.004, rz: PI / 2 }).put('head', cyl(0.0034, 0.0034, 0.0095, 12, 0.001), o.temple, glow(1.4), { x: x + 0.0006, y: HY + 0.03 + y, z: HZ + 0.024 - i * 0.004, rz: PI / 2 }); }
  if (o.spine) for (let i = 0; i < 4; i++) b.put('head', rbox(0.03 - i * 0.002, 0.014, 0.014, 0.004), '#6a717b', BARE, { y: 0.075 - i * 0.021, z: -0.067 + i * 0.002 }).put('head', rbox(0.012, 0.004, 0.004, 0.001), o.spine, glow(1.5), { y: 0.075 - i * 0.021, z: -0.075 + i * 0.002 });
  if (o.jaw) {
    // a plate laid over the chin: the same skull, a little bigger, from the lips down
    const m = o.jaw;
    const g = Array.from({ length: 19 }, (_, i) => Array.from({ length: 41 }, (_, k): V => { const az = -1.5 + (3 * k) / 40; const top = -0.66 + 0.42 * ease(0.35, 1.3, abs(az)); const p = skull({ ...f, lip: 0, age: 0 }, az, mix(-1.42, top, i / 18)); const r = 1 + 0.045; return [p[0] * r, HY + (p[1] - HY) * 1.025, HZ + (p[2] - HZ) * r]; }));
    b.put('head', sheet(g, false), m.shell, WORN);
    for (const s of [-1, 1]) b.put('head', cyl(0.013, 0.013, 0.01, 18, 0.003), m.frame, BARE, { x: s * 0.089 * f.w, y: HY - 0.04, z: HZ - 0.002, rz: PI / 2 }).put('head', cable([[s * 0.086, HY - 0.045, HZ + 0.005], [s * 0.078, HY - 0.085, HZ + 0.018], [s * 0.045, HY - 0.118, HZ + 0.055]], 0.004), m.frame, BARE);
    b.put('head', rbox(0.022, 0.004, 0.004, 0.001), m.light, glow(1.4), { y: HY - 0.112, z: HZ + 0.119 });
  }
}

/** Something for the top of the head. */
export type Top = (b: Body, f: Face) => void;
export interface Human {
  /** Hair, a hat, a mask, or several. Never empty: a bare head looks like a shop window dummy. */
  top: [Top, ...Top[]];
  face: Face; frame: Frame; fat: number; pants: string; cuff: number;
  boots: [leather: string, sole: string, lace: string, tall: number];
  sleeve?: { color: string; stuff: Stuff; fat: number };
  gloves?: { color: string; tips: boolean };
  mods?: Mods;
  /** Clothes, hair, hats and whatever they carry. */
  dress: (b: Body, q: Frame) => void;
}
/** Everybody human can be built here: say who they are, what they wear, and what they had replaced. */
export function human(o: Human): Rig {
  if (!KIND.size) later();
  const b = new Body();
  const { frame: q, mods: m = {} } = o;
  const f = fitted(o.face);
  bones(b, q);
  legs(b, q, o.pants, o.fat, o.cuff, m);
  boots(b, q, ...o.boots, m);
  const c = o.sleeve ?? { color: f.skin, stuff: SKIN, fat: 0.78 };
  b.r.both((s, n) => {
    const whole = m[`arm${n}`];
    if (whole) metalArm(b, q, n, s, whole, true); else sleeve(b, q, c.color, c.stuff, c.fat, n, s);
    const metal = whole ?? m[`hand${n}`];
    if (metal) metalHand(b, n, s, metal, -q.fore); else hand(b, n, s, f.skin, o.gloves?.color ?? f.skin, o.gloves?.tips ?? true, -q.fore);
  });
  head(b, f, m);
  implants(b, f, m);
  o.dress(b, q);
  for (const t of o.top) t(b, f);
  b.r.mark('top', 'head', 0, 0.42, 0).mark('face', 'head', 0, HY - 0.03, 0).mark('hand', 'foreR', 0, -q.fore - 0.08, 0.04).mark('core', 'torso', 0, 0.27, 0.16);
  const r = b.r.build('#8fb8ff', 0.2);
  const near = fine;
  const mat = (r as any).mesh.material;
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (e: any, g: any): void => {
    base(e, g);
    e.vertexShader = e.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind; varying float vKind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind = position; vKind = uv.x;');
    e.fragmentShader = e.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind; varying float vKind;' + (near ? SURFACE : SURFACE.replace(/float relief[\s\S]*$/, 'float relief(float k, vec3 p){ return 0.0; }\n')))
      .replace('#include <color_fragment>', `#include <color_fragment>
  float kd = floor(vKind + 0.5);
  float big = ns(vBind * 7.0) * 0.6 + ns(vBind * 19.0) * 0.4;
  if (kd > 0.5 && kd < 1.5) { float blot = ns(vBind * 38.0 + 3.0); diffuseColor.rgb *= mix(vec3(1.04, 1.0, 0.96), vec3(1.0, 0.86, 0.83), smoothstep(0.35, 0.75, blot)); diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.8, 0.9, ns(vBind * 210.0 + 11.0)) * smoothstep(0.4, 0.7, ns(vBind * 26.0)); }
  if (kd > 0.5 && kd < 1.5) diffuseColor.rgb *= mix(vec3(0.97, 0.92, 0.9), vec3(1.03), ns(vBind * 40.0) * 0.6 + ns(vBind * 170.0) * 0.4);
  if (kd > 1.5 && kd < 4.5) { diffuseColor.rgb *= 0.8 + 0.34 * big; float dirt = smoothstep(0.75, 0.0, vBind.y) * smoothstep(0.35, 0.75, big) + 0.35 * smoothstep(0.62, 0.8, ns(vBind * 11.0 + 5.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.036, 0.028), dirt * 0.42); }
  if (kd > 4.5 && kd < 5.5) diffuseColor.rgb *= 0.75 + 0.5 * ns(vec3(atan(vBind.x, vBind.z) * 60.0, vBind.y * 12.0, 1.0));
  if (kd > 5.5) { diffuseColor.rgb *= 0.86 + 0.24 * big; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45, smoothstep(0.7, 0.86, ns(vBind * vec3(30.0, 90.0, 30.0)))); }`)
      .replace('float metalnessFactor = vPbr.y;', `float metalnessFactor = vPbr.y;
  if (kd > 0.5 && kd < 1.5) roughnessFactor *= 0.78 + 0.4 * ns(vBind * 70.0);
  if (kd > 2.5 && kd < 3.5) roughnessFactor *= mix(0.55, 1.1, smoothstep(0.3, 0.7, big));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float h = relief(kd, vBind); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1) * faceDirection; vec3 gr = sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2); normal = normalize(abs(dt) * normal - gr); }`);
  };
  const key = fine ? 'person-near' : 'person';
  mat.customProgramCacheKey = (): string => key;
  // faces have to read from across a street on a phone
  (r as any).bones.get('head').scale.setScalar(1.13);
  return r;
}

interface Frame { hips: number; arm: number; fore: number; sx: number; thigh: number; lx: number; neck: number }
function bones(b: Body, q: Frame): void {
  const { r } = b;
  r.joint('hips', null, 0, q.hips, 0).joint('torso', 'hips', 0, 0.08, 0).joint('head', 'torso', 0, q.neck, 0.005);
  r.both((s, n) => { r.joint(`arm${n}`, 'torso', s * q.sx, q.neck - 0.085, -0.005).joint(`fore${n}`, `arm${n}`, s * 0.012, -q.arm, 0).joint(`leg${n}`, 'hips', s * q.lx, -0.03, 0).joint(`foot${n}`, `leg${n}`, 0, -q.thigh, 0); });
}
function legs(b: Body, q: Frame, cloth: string, fat: number, cuff0: number, m: Mods): void {
  b.r.both((s, n) => {
    const L = q.hips - 0.03;
    const cuff = m[`leg${n}`] ? L - q.thigh + 0.05 : cuff0;
    if (m[`leg${n}`]) metalLeg(b, q, n, s, m[`leg${n}`]!);
    const cut = !!m[`leg${n}`];
    const knee = -q.thigh;
    const w = fat;
    // one trouser leg from hip to boot, bent across the knee
    b.put(`leg${n}`, loft(cut ? [[-L + cuff, 0.074 * w, 0.082 * w], [-0.2, 0.082 * w, 0.092 * w], [-0.08, 0.091 * w, 0.102 * w], [0.03, 0.09 * w, 0.106 * w, -s * 0.004, -0.004]] : [[-L + cuff, 0.061 * w, 0.067 * w, 0, -0.006], [-L + cuff + 0.05, 0.057 * w, 0.064 * w, 0, -0.01], [knee - 0.1, 0.06 * w, 0.072 * w, 0, -0.014], [knee, 0.062 * w, 0.069 * w, 0, 0.004], [knee + 0.13, 0.079 * w, 0.088 * w, 0, 0.002], [-0.08, 0.094 * w, 0.104 * w, -s * 0.004, 0], [0.03, 0.094 * w, 0.112 * w, -s * 0.008, -0.002]], { rows: 34, seg: 24, bend: both(folds(knee - 0.02, 0.07, 0.0042, s), folds(-L + cuff + 0.03, 0.06, 0.006, s * 2), folds(-0.08, 0.08, 0.0035, 3)) }), cloth, CLOTH)
      .tint(`leg${n}`, (x, y, _z, c) => dim(c, (0.72 + 0.28 * ease(-0.05, 0.07, s * x + 0.02)) * mix(0.62, 1, ease(-L + cuff, -L + cuff + 0.3, y)) * (1 - 0.3 * ease(-0.08, 0.02, y))))
      .blend(`foot${n}`, (_x, y) => ease(q.hips - 0.03 + knee + 0.055, q.hips - 0.03 + knee - 0.055, y));
  });
  b.put('hips', loft([[-0.085, 0.05, 0.05, 0, -0.01, 2.2], [-0.05, 0.12, 0.08, 0, -0.01, 2.3], [-0.01, 0.165 * fat, 0.106, 0, -0.004, 2.4], [0.05, 0.165 * fat, 0.115, 0, 0, 2.4], [0.12, 0.155 * fat, 0.108, 0, 0, 2.4]], { rows: 10 }), cloth, CLOTH).tint('hips', (_x, y, _z, c) => dim(c, mix(0.68, 0.9, ease(-0.1, 0.06, y))));
}
function boots(b: Body, q: Frame, leather: string, sole: string, lace: string, tall: number, m: Mods): void {
  b.r.both((s, n) => {
    if (m[`leg${n}`]) return;
    const out: Bend = (p) => { p[0] += s * 0.17 * p[1]; };
    const g = -(q.hips - 0.03 - q.thigh); // the ground, seen from the knee
    const j = `foot${n}`;
    b.put(j, loft([[g + 0.03, 0.05, 0.07, 0, -0.006, 2.4], [g + 0.09, 0.05, 0.062, 0, -0.012], [g + tall, 0.058, 0.066, 0, -0.012]], { rows: 10, seg: 22 }), leather, LEATHER).tint(j, (_x, y, _z, c) => dim(c, mix(0.7, 1, ease(g + 0.02, g + 0.12, y))));
    // the foot runs along z, so it is a loft lying down
    b.put(j, loft([[-0.078, 0.02, 0.02, 0, -0.002, 2.2], [-0.066, 0.041, 0.041, 0, -0.008, 2.3], [-0.04, 0.05, 0.052, 0, -0.014, 2.4], [0.03, 0.051, 0.05, 0, -0.012, 2.4], [0.09, 0.057, 0.039, 0, 0.002, 2.4], [0.14, 0.055, 0.034, 0, 0.008, 2.3], [0.166, 0.045, 0.027, 0, 0.014, 2.2], [0.179, 0.03, 0.018, 0, 0.02, 2.1], [0.186, 0.012, 0.008, 0, 0.025, 2]], { rows: 18, seg: 22, bend: out }), leather, LEATHER, { y: g + 0.06, rx: PI / 2 }).put(j, loft([[-0.082, 0.036, 0.013, 0, 0, 4], [-0.05, 0.053, 0.0145, 0, 0, 4], [0.03, 0.05, 0.0145, 0, 0, 4], [0.1, 0.061, 0.0145, 0, 0, 4], [0.15, 0.057, 0.0145, 0, 0, 3.4], [0.178, 0.043, 0.014, 0, 0, 3], [0.193, 0.022, 0.012, 0, 0, 2.6]], { rows: 16, seg: 24, bend: out }), sole, RUBBER, { y: g + 0.0145, rx: PI / 2 });
    for (let i = 0; i < 3; i++) b.put(j, cable([[-0.026, g + 0.112 - i * 0.008, 0.058 + i * 0.019], [s * 0.012, g + 0.1225 - i * 0.0085, 0.061 + i * 0.019], [0.032, g + 0.112 - i * 0.008, 0.058 + i * 0.019]], 0.0034), lace, CLOTH);
  });
}
/** A whole sleeve, from inside the shoulder to the cuff. */
function sleeve(b: Body, q: Frame, c: string, st: Stuff, fat: number, n: 'L' | 'R', s: number, end = 0.035): void {
    const e = -q.arm;
    const w = -q.arm - q.fore;
    const dx = s * 0.012;
    b.put(`arm${n}`, loft([[w + end, 0.046 * fat, 0.05 * fat, dx], [w + end + 0.03, 0.048 * fat, 0.052 * fat, dx], [e - 0.06, 0.054 * fat, 0.058 * fat, dx], [e, 0.055 * fat, 0.06 * fat, dx], [e + 0.09, 0.059 * fat, 0.066 * fat, dx * 0.6], [-0.06, 0.061 * fat, 0.073 * fat, -s * 0.004], [-0.01, 0.054 * fat, 0.069 * fat, -s * 0.014], [0.022, 0.038 * fat, 0.055 * fat, -s * 0.032], [0.036, 0.014, 0.026, -s * 0.046]], { rows: 44, seg: 32, bend: both(folds(e, 0.075, 0.0052, s), folds(w + end + 0.04, 0.05, 0.0045, s * 3), folds(-0.06, 0.05, 0.003, 1)) }), c, st)
      .tint(`arm${n}`, (x, y, _z, k) => dim(k, (0.7 + 0.3 * ease(-0.05, 0.03, s * x)) * (1 - 0.13 * exp(-(((y - e) / 0.03) ** 2)))));
    const jy = q.hips + 0.08 + q.neck - 0.085;
    b.blend(`fore${n}`, (_x, y) => ease(jy + e + 0.05, jy + e - 0.05, y));
}

const MAGS: Face = { w: 1.0, jaw: 0.72, chin: 0.5, nose: 0.92, noseW: 1.0, cheek: 1.1, age: 1.7, lip: 0.95, lids: -0.17, brow: 0.8, skin: '#c08a68', hair: '#8f7f6c', iris: '#4f6b58', lipTone: [0.38, 0.1, 0.09], stubble: 0, arch: -0.1, smile: -0.5, smirk: 0.1 };
const TEO: Face = { w: 0.95, jaw: 0.5, chin: 0.85, nose: 1.08, noseW: 1.1, cheek: 1.35, age: 0.12, lip: 1.25, lids: -0.31, brow: 0.9, skin: '#94623f', hair: '#17110e', iris: '#5b3416', lipTone: [0.27, 0.085, 0.07], stubble: 0.5, arch: 0.8, smile: 0.35, smirk: 0.75 };

/** Thirty years on the harbor: a faded rain shell over a sweatshirt, a belt that has been re-holed twice, and her own hat. */
// ---- things to put on a head. Mix them: hair under a cap, a headset over a hood.
const shellOf = (f: Face, line: (az: number) => number, out: number, top = 1.55): V[][] => Array.from({ length: less(26, 0.4, 8) + 1 }, (_, i, N = less(26, 0.4, 8), M = less(72, 0.4, 20)) => Array.from({ length: M }, (_, j): V => { const az = ((j / M) * 2 - 1) * PI; const p = skull({ ...f, brow: 0, age: 0 }, az, mix(line(az), top, i / N)); const k = 1 + out * ease(0, 0.12, i / N); return [p[0] * k, HY + (p[1] - HY) * k, HZ + (p[2] - HZ) * k]; }));
const hairline = (az: number): number => { const a = abs(az); return a < 0.75 ? mix(0.52, 0.42, a / 0.75) : a < 1.25 ? mix(0.42, -0.02, ease(0.75, 1.2, a)) : a < 1.75 ? mix(-0.02, 0.2, ease(1.25, 1.6, a)) : mix(0.2, -0.38, ease(1.75, 2.5, a)); };
/** Short hair, cut close at the sides. */
export const crop = (color: string): Top => (b, f) => { b.put('head', sheet(shellOf(f, hairline, 0.055), true), color, HAIR); };
/** A strip of longer hair down the middle, shaved at the sides. */
export const mohawk = (color: string, tip: string): Top => (b, f) => {
  b.put('head', sheet(shellOf(f, hairline, 0.012), true), '#1b1715', HAIR);
  for (let i = 0; i < 26; i++) { const a = -0.95 + (i / 25) * 2.75; const s = i % 3 - 1; const [y, z] = [HY + 0.128 * cos(a), HZ - 0.112 * sin(a)]; const l = 0.034 + 0.014 * abs(sin(i * 5.1)); b.put('head', cyl(0.0015, 0.0125, l, 9, 0.001), i % 2 ? tip : color, HAIR, { x: s * 0.0095, y: y + cos(a) * l * 0.42, z: z - sin(a) * l * 0.42 - 0.004, rx: -a - 0.18, rz: s * -0.16 }); }
};
/** A ball cap, brim forward, a little bent. */
export const ballcap = (color: string, badge: string): Top => (b) => {
  const at: Place = { y: HY + 0.05, z: HZ - 0.006, rx: -0.07 };
  b.put('head', loft([[-0.006, 0.1035, 0.122], [0.03, 0.105, 0.123], [0.066, 0.092, 0.107, 0, -0.002], [0.09, 0.062, 0.073, 0, -0.006], [0.1, 0.03, 0.036, 0, -0.008], [0.1025, 0.004, 0.004, 0, -0.008]], { rows: 22, seg: 48 }), color, CLOTH, at).tint('head', (x, _y, z, c) => dim(c, 1 - 0.22 * exp(-((sin(Math.atan2(x, z - HZ) * 3) / 0.07) ** 2))));
  const bill = (y: number, up: boolean): Geo => sheet(Array.from({ length: 12 }, (_, i) => Array.from({ length: 25 }, (_, j): V => { const u = (up ? -1 : 1) * (j / 12 - 1); const v = i / 11; const w = Math.sqrt(max(0, 1 - (u * 0.92) ** 2)); return [u * 0.088 * (1 - 0.06 * v), y - 0.02 * u * u - 0.012 * v, 0.036 + w * 0.084 + v * 0.07 * w ** 0.8]; })), false);
  b.put('head', bill(0.003, true), color, CLOTH, at).put('head', bill(-0.0025, false), color, CLOTH, at).tint('head', (_x, _y, _z, c) => dim(c, 0.6)).put('head', cable(Array.from({ length: 19 }, (_, j): V => { const u = j / 9 - 1; const w = Math.sqrt(max(0, 1 - (u * 0.92) ** 2)); return [u * 0.083, -0.012 - 0.02 * u * u, 0.036 + w * 0.084 + 0.07 * w ** 0.8]; }), 0.0032), color, CLOTH, at);
  b.put('head', ball(0.007, 10), color, CLOTH, { y: HY + 0.152, z: HZ - 0.02, sy: 0.6 }).put('head', rbox(0.042, 0.026, 0.006, 0.003), badge, PLASTIC, { y: HY + 0.094, z: HZ + 0.112, rx: -0.32 });
};
/** A rain hood, up. */
export const hood = (color: string, lining: string): Top => (b) => {
  const cuts: Cut[] = [[-0.16, 0.1, 0.105, 0, -0.016], [-0.09, 0.116, 0.13, 0, -0.008], [0, 0.119, 0.142, 0, -0.004], [0.07, 0.113, 0.138, 0, -0.004], [0.12, 0.085, 0.108, 0, -0.01], [0.15, 0.042, 0.055, 0, -0.02], [0.16, 0.006, 0.008, 0, -0.024]];
  const o: Loft = { rows: 34, seg: 48, open: 0.8, caps: false, bend: folds(-0.06, 0.09, 0.0035, 3) };
  const at: Place = { y: HY, z: HZ };
  b.put('head', loft(cuts, o), color, SHELL, at).put('head', loft(cuts, { ...o, grow: -0.004, inside: true }), lining, CLOTH, at).tint('head', (_x, _y, _z, c) => dim(c, 0.55));
  for (const s of [-1, 1]) b.put('head', cable(Array.from({ length: 24 }, (_, i): V => { const y = mix(-0.158, 0.158, i / 23); const [, w, d, , z, n] = cutAt(cuts, y); const e = 2 / n; return [s * sin(0.8) ** e * w, y, z + cos(0.8) ** e * d]; }), 0.0065), color, SHELL, at);
};
/** A welding mask. `up` rests it on the forehead. */
export const welder = (color: string, up = true): Top => (b) => {
  const at: Place = up ? { y: HY + 0.142, z: HZ + 0.062, rx: -1.02, ry: PI } : { y: HY - 0.012, z: HZ + 0.03, rx: 0.06, ry: PI };
  const cuts: Cut[] = [[-0.115, 0.052, 0.075, 0, 0, 2.6], [-0.08, 0.082, 0.1, 0, 0, 3], [0.02, 0.104, 0.112, 0, 0, 3.2], [0.075, 0.1, 0.104, 0, 0, 3], [0.1, 0.082, 0.078, 0, 0, 2.6]];
  const o: Loft = { rows: 20, seg: 40, open: 1.25, caps: false };
  b.put('head', loft(cuts, o), color, WORN, at).put('head', loft(cuts, { ...o, grow: -0.004, inside: true }), '#17191c', PLASTIC, at);
  // everything on the front of it, placed in the mask's own space
  const a = at.rx!;
  const on = (y: number, z: number): Place => ({ y: at.y! + y * cos(a) - z * sin(a), z: at.z! + y * sin(a) + z * cos(a), rx: a });
  b.put('head', rbox(0.108, 0.056, 0.012, 0.007), '#23272d', BARE, on(0.028, 0.112)).put('head', rbox(0.09, 0.038, 0.01, 0.005), '#143a2c', [0.08, 0.2, 0.1, 0], on(0.028, 0.116));
  for (const x of [-0.047, 0.047]) for (const y of [0.008, 0.049]) b.put('head', ball(0.0032, 8), '#aab2bd', CHROME, { ...on(y, 0.119), x });
  b.put('head', loft([[0.03, 0.1, 0.119], [0.054, 0.0985, 0.118]], { rows: 3, seg: 40, caps: false }), '#1d1a18', LEATHER, { y: HY, z: HZ - 0.006 });
  for (const s of [-1, 1]) b.put('head', cyl(0.018, 0.018, 0.014, 20, 0.004), '#3c4149', BARE, { x: s * 0.106, y: HY + 0.043, z: HZ + 0.008, rz: PI / 2 }).put('head', strap([[s * 0.108, HY + 0.043, HZ + 0.008], [s * 0.109, HY + (up ? 0.095 : 0.03), HZ + 0.045]], 0.008, 0.003, 8), '#3c4149', BARE);
};
/** Work headphones with a microphone. */
export const headset = (color: string, light: string): Top => (b) => {
  b.put('head', ring(0.116, 0.0062, 40, PI), color, PLASTIC, { y: HY + 0.012, z: HZ - 0.012, sy: 1.22 });
  for (const s of [-1, 1]) b.put('head', cyl(0.036, 0.033, 0.026, 28, 0.007), color, PLASTIC, { x: s * 0.112, y: HY - 0.008, z: HZ - 0.012, rz: s * -PI / 2 }).put('head', ring(0.024, 0.0022, 26), light, glow(0.9), { x: s * 0.1255, y: HY - 0.008, z: HZ - 0.012, ry: PI / 2 }).put('head', ring(0.029, 0.0085, 26), '#17191c', LEATHER, { x: s * 0.099, y: HY - 0.008, z: HZ - 0.012, ry: PI / 2 });
  b.put('head', cable([[0.114, HY - 0.03, HZ], [0.105, HY - 0.068, HZ + 0.04], [0.07, HY - 0.082, HZ + 0.085], [0.036, HY - 0.078, HZ + 0.112]], 0.0032), color, PLASTIC).put('head', ball(0.0085, 12), '#17191c', RUBBER, { x: 0.034, y: HY - 0.078, z: HZ + 0.113 });
};
/** Mirrored glasses. `round` runs from 2, a circle, up to 4, almost a box. */
export const glasses = (frame: string, mirror: string | null, w = 0.0275, h = 0.0215, round = 2.6): Top => (b, f) => {
  const face = max(onFace(f, EYE.x, 0.031)[2], onFace(f, EYE.x, -0.02)[2]) + 0.0035;
  const mid = 0.0345;
  const at = (s: number, a: number, rho: number): V => { const e = 2 / round; const x = s * mid + sgn(cos(a)) * abs(cos(a)) ** e * w * rho; const y = 0.0065 + sgn(sin(a)) * abs(sin(a)) ** e * h * rho * (sin(a) < 0 ? 1.08 : 1); return [x, HY + y, face + 0.004 - x * x * 5.2 + 0.0028 * (1 - rho * rho) - (y - 0.0065) * 0.06]; };
  for (const s of [-1, 1]) {
    const [R, A] = [less(8, 0.4, 3), less(40, 0.4, 14)];
    if (mirror) b.put('head', sheet(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: A }, (_, j) => at(s, (-j / A) * PI * 2, max(0.002, i / R)))), true), mirror, [0.05, 0.95, 0.02, 0]);
    b.put('head', strap(Array.from({ length: 41 }, (_, j) => at(s, (j / 40) * PI * 2, 1.01)), 0.0017, 0.0017, 72), frame, BARE);
    const hinge = at(s, s > 0 ? 0.35 : PI - 0.35, 1.02);
    b.put('head', cable([hinge, [s * (abs(hinge[0]) + 0.012), hinge[1] + 0.001, hinge[2] - 0.016], [s * 0.0935 * f.w, HY + 0.016, HZ + 0.03], [s * 0.0925 * f.w, HY + 0.014, HZ - 0.016]], 0.0018), frame, BARE);
  }
  const n = onFace(f, 0, 0.012);
  b.put('head', cable([at(-1, 0.45, 1), [-0.004, HY + 0.0165, n[2] + 0.0022], [0.004, HY + 0.0165, n[2] + 0.0022], at(1, PI - 0.45, 1)], 0.0017), frame, BARE);
};
/** A band of glass across the eyes, lit from inside. */
export const visor = (frame: string, light: string): Top => (b) => {
  const at: Place = { y: HY + 0.006, z: HZ + 0.002, ry: PI };
  const cuts: Cut[] = [[-0.02, 0.1, 0.112, 0, 0, 2.5], [0, 0.103, 0.117, 0, 0, 2.5], [0.022, 0.102, 0.114, 0, 0, 2.5]];
  b.put('head', loft(cuts, { rows: 8, seg: 44, open: PI - 1.42, caps: false }), '#0c1420', [0.1, 0.3, 0, 0], at).put('head', loft(cuts, { from: -0.004, to: 0.005, rows: 2, seg: 44, open: PI - 1.12, grow: 0.001, caps: false }), light, glow(1.5), at);
  for (const y of [-0.021, 0.023]) b.put('head', cable(Array.from({ length: 27 }, (_, i): V => { const a = -1.5 + (3 * i) / 26; const [, w, d] = cutAt(cuts, y); return [sin(a) * w, y, cos(a) * d]; }), 0.0034), frame, BARE, { y: HY + 0.006, z: HZ + 0.002 });
  for (const s of [-1, 1]) b.put('head', rbox(0.01, 0.05, 0.03, 0.004), frame, BARE, { x: s * 0.101, y: HY + 0.007, z: HZ + 0.01 });
};
/** One lock of hair: thick where it grows, thin at the end, pulled down by its own weight. */
function lock(root: V, dir: V, len: number, wide: number, thick: number): Geo {
  const [N, R] = [less(7, 0.5, 3), fine ? 7 : 4];
  const unit = (q: V): V => { const l = hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l]; };
  const cross = (q: V, r: V): V => [q[1] * r[2] - q[2] * r[1], q[2] * r[0] - q[0] * r[2], q[0] * r[1] - q[1] * r[0]];
  const at = (t: number): V => [root[0] + dir[0] * len * t * (1 - 0.35 * t), root[1] + dir[1] * len * t - len * 0.38 * t * t, root[2] + dir[2] * len * t * (1 - 0.3 * t)];
  return sheet(Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const p = at(t);
    const [a, c] = [at(t - 0.02), at(t + 0.02)];
    const T = unit([c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    const o: V = [root[0], 0.15 * root[1], root[2]];
    const d = o[0] * T[0] + o[1] * T[1] + o[2] * T[2];
    const n = unit([o[0] - d * T[0], o[1] - d * T[1], o[2] - d * T[2]]);
    const S = cross(n, T);
    const k = max(0.03, (0.75 + 0.6 * sin(t * PI * 0.8)) * (1 - t ** 2.2));
    return Array.from({ length: R }, (_, j): V => { const q = (j / R) * PI * 2; return [0, 1, 2].map((e) => p[e] + S[e] * cos(q) * wide * k + n[e] * sin(q) * thick * k) as V; });
  }), true);
}
/** A full beard with a moustache. `long` is how far it hangs from the chin, `wild` how much the locks disagree. */
export const beard = (color: string, tip: string, long = 0.06, wild = 0.4): Top => (b, f) => {
  const rnd = (i: number, k: number): number => abs(sin(i * 127.1 * k + k * 311.7) * 43758.5) % 1;
  const [C, L] = [less(23, 0.62, 14), less(8, 0.65, 5)];
  for (let l = 0; l < L; l++) for (let c = 0; c < C; c++) {
    const id = l * 40 + c;
    const az = mix(-1.42, 1.42, (c + 0.5 + (rnd(id, 1) - 0.5) * 0.7 + (l % 2) * 0.5 - 0.25) / C);
    const side = abs(az) / 1.42;
    // from under the chin up to a line that climbs towards the ears
    const el = mix(-1.16, mix(-0.68, 0.02, ease(0.28, 0.95, side)), (l + rnd(id, 2) * 0.5) / (L - 0.5));
    const p = skull({ ...f, lip: 0, beard: 0 }, az, el);
    const y = (p[1] - HY) * 0.86;
    // the mouth stays clear
    if (abs(p[0]) < 0.0335 && y > -0.087) continue;
    const front = 1 - ease(0.15, 0.85, side);
    const len = (0.026 + long * (0.25 + 0.75 * front) * mix(1, 0.45, l / (L - 1))) * (0.82 + 0.36 * rnd(id, 3));
    const out = hypot(p[0], p[2]) || 1;
    const w = wild * (rnd(id, 4) - 0.5);
    b.put('head', lock([p[0] * 0.985, p[1], p[2] * 0.985], [(p[0] / out) * 0.42 + w * 0.7, -0.62, (p[2] / out) * 0.5 + w * 0.3], len, (fine ? 0.0094 : 0.0132) * (0.85 + 0.4 * rnd(id, 5)), 0.0062), rnd(id, 6) > 0.62 ? tip : color, HAIR);
  }
  moustache(color, tip, 0.03 + long * 0.12)(b, f);
};
/** Two sweeps from under the nose. */
export const moustache = (color: string, tip: string, len = 0.034, droop = 0.55): Top => (b, f) => {
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const p = onFace(f, s * (0.0035 + i * 0.0058), -0.0605 - i * 0.0006, -0.0005); b.put('head', lock(p, [s * (0.9 - i * 0.05), -droop + i * 0.05, 0.12 - i * 0.05], len * (1 - i * 0.1), 0.0052, 0.0044), i % 2 ? tip : color, HAIR); }
};
const brim = (b: Body, at: Place, color: string, st: Stuff, w: number, len: number, z0: number, droop: number): void => {
  const J = less(24, 0.42, 10);
  const I = less(11, 0.4, 3);
  const face = (y: number, up: boolean): Geo => sheet(Array.from({ length: I + 1 }, (_, i) => Array.from({ length: J + 1 }, (_, j): V => { const u = (up ? -1 : 1) * ((j / J) * 2 - 1); const v = i / I; const k = Math.sqrt(max(0, 1 - (u * 0.92) ** 2)); return [u * w * (1 - 0.06 * v), y - 0.02 * u * u - droop * v, z0 + k * (w * 0.95) + v * len * k ** 0.8]; })), false);
  b.put('head', face(0.003, true), color, st, at).put('head', face(-0.0025, false), color, st, at).tint('head', (_x, _y, _z, c) => dim(c, 0.6));
};
/** A driver's or captain's cap: soft flat top, stiff band, shiny peak. */
export const peaked = (color: string, band: string, badge: string): Top => (b) => {
  const at: Place = { y: HY + 0.052, z: HZ - 0.006, rx: -0.1 };
  b.put('head', loft([[0.018, 0.1045, 0.1225], [0.045, 0.11, 0.129], [0.076, 0.124, 0.146, 0, 0.004], [0.09, 0.12, 0.141, 0, 0.004], [0.1, 0.088, 0.104, 0, 0.002], [0.104, 0.008, 0.008, 0, 0]], { rows: 20, seg: 52, bend: (p, a) => { p[1] -= 0.012 * max(0, -cos(a)) * ease(0.05, 0.09, p[1]); } }), color, CLOTH, at)
    .put('head', loft([[-0.01, 0.1035, 0.1215], [0.02, 0.1055, 0.1235]], { rows: 3, seg: 48, caps: false }), band, CLOTH, at);
  brim(b, at, '#15161a', PLASTIC, 0.082, 0.05, 0.04, 0.024);
  b.put('head', rbox(0.03, 0.018, 0.006, 0.003), badge, CHROME, { y: HY + 0.073, z: HZ + 0.12, rx: -0.12 });
};
/** Straight hair to the jaw, parted at one side. */
export const bob = (color: string): Top => (b, f) => {
  crop(color)(b, f);
  const cuts: Cut[] = [[-0.1, 0.098, 0.088, 0, -0.03, 2.3], [-0.06, 0.105, 0.108, 0, -0.022, 2.3], [0, 0.1045, 0.124, 0, -0.014, 2.3], [0.06, 0.1015, 0.124, 0, -0.01, 2.2], [0.105, 0.082, 0.102, 0, -0.012], [0.135, 0.046, 0.06, 0, -0.018], [0.146, 0.006, 0.008, 0, -0.022]];
  const comb: Bend = (p, a) => { const w = 1 + 0.012 * sin(a * 23 + p[1] * 14); p[0] *= w; p[2] = -0.014 + (p[2] + 0.014) * w; };
  const o: Loft = { rows: 26, seg: 60, open: 0.98, caps: false, bend: comb };
  b.put('head', loft(cuts, o), color, HAIR, { y: HY, z: HZ }).put('head', loft(cuts, { ...o, grow: -0.006, inside: true }), color, HAIR, { y: HY, z: HZ }).tint('head', (_x, _y, _z, c) => dim(c, 0.45));
};
/** A jacket worn open over whatever is underneath, with a turned-down collar. */
export function jacket(b: Body, q: Frame, color: string, edge: string, st: Stuff = CLOTH, gap = 0.3): void {
  const k = q.sx / 0.178;
  const cuts: Cut[] = ([[-0.13, 0.196, 0.15, 0, -0.002, 2.4], [-0.05, 0.189, 0.146, 0, -0.002, 2.4], [0.06, 0.178, 0.139, 0, 0, 2.4], [0.2, 0.186, 0.144, 0, 0.006, 2.4], [0.32, 0.19, 0.14, 0, 0.004, 2.4], [0.395, 0.186, 0.12, 0, -0.002, 2.3], [0.447, 0.148, 0.102, 0, -0.008, 2.1], [0.49, 0.094, 0.088, 0, -0.008, 2]] as Cut[]).map((c) => [c[0], c[1] * k, c[2], c[3], c[4], c[5]] as Cut);
  const jy = q.hips + 0.08;
  const swing = (_x: number, y: number): number => ease(jy + 0.04, jy - 0.1, y) * 0.75;
  b.put('torso', loft(cuts, { rows: 34, seg: 40, open: gap, caps: false, bend: both(folds(0.05, 0.07, 0.005, 7), folds(-0.08, 0.05, 0.004, 3)) }), color, st).tint('torso', (x, y, _z, c) => dim(c, (1 - 0.3 * ease(0.08, 0.17, abs(x)) * ease(0.36, 0.2, y)) * mix(0.64, 1, ease(-0.12, 0.06, y)))).blend('hips', swing);
  for (const s of [-1, 1]) {
    b.put('torso', strap(Array.from({ length: 10 }, (_, i): V => { const y = mix(-0.13, 0.485, i / 9); const [, w, d, , z, n] = cutAt(cuts, y); const e = 2 / n; return [s * sin(gap) ** e * w, y, z + cos(gap) ** e * d]; }), 0.009, 0.0055, 30), edge, st).blend('hips', swing);
    b.put('torso', strap([[s * 0.05, 0.36, 0.142], [s * 0.074, 0.44, 0.108], [s * 0.096, 0.492, 0.05], [s * 0.088, 0.51, -0.03], [s * 0.03, 0.515, -0.092]], 0.021, 0.006, 30, 0.42), edge, st);
    b.put('torso', rbox(0.07, 0.012, 0.01, 0.004), edge, st, { x: s * 0.118 * k, y: -0.01, z: 0.133, ry: s * 0.5, rz: s * 0.35 });
  }
}
/** A bun on top, or hair tied up in a cloth. */
export const bun = (color: string, band: string): Top => (b, f) => {
  crop(color)(b, f);
  b.put('head', ball(0.05, 18), color, HAIR, { y: HY + 0.15, z: HZ - 0.055, sy: 0.85 }).put('head', ring(0.03, 0.008, 18), band, CLOTH, { y: HY + 0.128, z: HZ - 0.045, rx: PI / 2 - 0.35 });
};
/** Two round puffs, one each side. */
export const puffs = (color: string, band: string): Top => (b, f) => {
  crop(color)(b, f);
  for (const s of [-1, 1]) for (let i = 0; i < (fine ? 9 : 5); i++) { const r = (k: number): number => abs(sin(i * 31.7 * k + s) * 4375.8) % 1 - 0.5; b.put('head', ball(0.036, 12), color, HAIR, { x: s * (0.108 + r(1) * 0.03), y: HY + 0.092 + r(2) * 0.04, z: HZ - 0.03 + r(3) * 0.04 }); }
  for (const s of [-1, 1]) b.put('head', ring(0.026, 0.008, 16), band, CLOTH, { x: s * 0.082, y: HY + 0.076, z: HZ - 0.028, ry: PI / 2, rz: s * 0.6 });
};
/** A long plait hanging down the back or over a shoulder. */
export const plait = (color: string, tip: string, side = 0): Top => (b, f) => {
  crop(color)(b, f);
  for (let i = 0; i < 9; i++) { const t = i / 8; b.put('head', ball(0.03 - t * 0.012, 12), i % 2 ? tip : color, HAIR, { x: side * (0.03 + 0.07 * ease(0, 0.6, t)), y: HY - 0.02 - t * 0.25, z: HZ - 0.115 + side * side * 0.16 * ease(0.2, 0.9, t), sy: 1.15 }); }
};
/** A cloth tied round the head. */
export const bandana = (color: string, dots: string): Top => (b) => {
  const at: Place = { y: HY + 0.045, z: HZ - 0.008, rx: -0.16 };
  b.put('head', loft([[-0.004, 0.1035, 0.1225], [0.035, 0.1035, 0.1225], [0.07, 0.088, 0.105, 0, -0.004], [0.094, 0.052, 0.064, 0, -0.01], [0.103, 0.006, 0.008, 0, -0.012]], { rows: 16, seg: 40 }), color, CLOTH, at).tint('head', (x, y, z, c) => { if (sin(x * 190) * sin(y * 190) * sin(z * 190 + 1) > 0.35) toward(c, [0.8, 0.8, 0.75], dots ? 0.7 : 0); });
  b.put('head', ball(0.02, 12), color, CLOTH, { y: HY + 0.03, z: HZ - 0.13 }).put('head', strap([[0.004, HY + 0.03, HZ - 0.135], [0.03, HY - 0.02, HZ - 0.15], [0.022, HY - 0.07, HZ - 0.14]], 0.014, 0.003, 12), color, CLOTH).put('head', strap([[-0.004, HY + 0.03, HZ - 0.135], [-0.026, HY - 0.03, HZ - 0.152], [-0.03, HY - 0.085, HZ - 0.146]], 0.014, 0.003, 12), color, CLOTH);
};
/** A green eyeshade, for close work under a bad lamp. */
export const eyeshade = (color: string): Top => (b) => {
  const at: Place = { y: HY + 0.05, z: HZ - 0.004, rx: 0.1 };
  b.put('head', loft([[0, 0.1025, 0.1215], [0.022, 0.1035, 0.122]], { rows: 2, seg: 40, caps: false }), '#1d2026', LEATHER, at);
  brim(b, at, color, [0.12, 0.05, 0.12, 0], 0.09, 0.075, 0.034, 0.03);
};
/** A magnifier or a jeweller's lens over one eye, on a strap. */
export const lens = (s: number, light: string, big = 0.027): Top => (b, f) => {
  const e = onFace(f, s * EYE.x, EYE.y);
  b.put('head', cyl(big, big * 0.86, 0.034, 24, 0.005), '#8a6a3c', CHROME, { x: e[0], y: e[1], z: e[2] + 0.02, rx: PI / 2 }).put('head', cyl(big * 0.8, big * 0.8, 0.006, 24, 0.002), light, [0.06, 0.2, 0.35, 0], { x: e[0], y: e[1], z: e[2] + 0.037, rx: PI / 2 });
  b.put('head', loft([[0.018, 0.0985, 0.1185], [0.03, 0.099, 0.119]], { rows: 1, seg: 36, caps: false }), '#1d1a18', LEATHER, { y: HY, z: HZ - 0.003 });
};
/** A paper or cloth mask: up over the nose, or pulled down under the chin. */
export const mask = (color: string, down = false): Top => (b, f) => {
  const g = { ...f, lip: 0, beard: 0, age: 0 };
  const [C, R] = [less(26, 0.45, 10), less(12, 0.5, 5)];
  b.put('head', sheet(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: C + 1 }, (_, j): V => { const az = mix(-1.05, 1.05, j / C); const p = skull(g, az, mix(-1.25, down ? -0.88 : -0.16 - 0.16 * abs(az), i / R)); const k = down ? 1.09 : 1.05; return [p[0] * k, p[1] - (down ? 0.022 : 0), HZ + (p[2] - HZ) * k + 0.004]; })), false), color, CLOTH);
  for (const s of [-1, 1]) b.put('head', cable([[s * 0.075, HY - (down ? 0.1 : 0.03), HZ + 0.055], [s * 0.093, HY - 0.02, HZ + 0.01], [s * 0.094, HY + 0.01, HZ - 0.02]], 0.0016), '#e8e8e8', CLOTH);
};
/** A mouth and nose piece with two filters. */
export const breather = (color: string, light: string): Top => (b, f) => {
  const p = onFace({ ...f, lip: 0 }, 0, -0.066);
  b.put('head', ball(0.046, 20), color, PLASTIC, { x: 0, y: p[1] + 0.004, z: p[2] - 0.012, sz: 0.8, sy: 0.95 });
  for (const s of [-1, 1]) b.put('head', cyl(0.024, 0.024, 0.03, 20, 0.005), '#2a2d33', PLASTIC, { x: s * 0.044, y: p[1] - 0.012, z: p[2] - 0.004, rx: PI / 2, rz: s * -0.6 }).put('head', ring(0.015, 0.003, 18), light, glow(1), { x: s * 0.053, y: p[1] - 0.012, z: p[2] + 0.009, ry: s * 0.6 }).put('head', strap([[s * 0.04, p[1] + 0.006, p[2] - 0.02], [s * 0.088, HY - 0.03, HZ + 0.02], [s * 0.094, HY - 0.01, HZ - 0.05], [s * 0.03, HY + 0.005, HZ - 0.125]], 0.007, 0.002, 16), '#1d1a18', LEATHER);
};
/** A wide hat, straw or felt. */
export const wideHat = (color: string, band: string, w = 0.2): Top => (b) => {
  const at: Place = { y: HY + 0.056, z: HZ - 0.006, rx: -0.08 };
  b.put('head', loft([[0, 0.108, 0.126], [0.05, 0.102, 0.118], [0.085, 0.09, 0.104], [0.1, 0.06, 0.07], [0.103, 0.006, 0.006]], { rows: 16, seg: 40 }), color, CLOTH, at).put('head', loft([[0.004, 0.1105, 0.1285], [0.026, 0.1085, 0.126]], { rows: 1, seg: 40, caps: false }), band, CLOTH, at)
    .put('head', loft([[-0.006, 0.1, 0.12], [-0.003, w, w * 1.04], [0.003, w, w * 1.04], [0.006, 0.1, 0.12]], { rows: 8, seg: 48, bend: (p, a) => { p[1] += 0.012 * cos(a * 2) * ease(0.1, w, hypot(p[0], p[2])); } }), color, CLOTH, at);
};
/** Hair to the shoulders, loose. */
export const long = (color: string): Top => (b, f) => {
  crop(color)(b, f);
  const cuts: Cut[] = [[-0.2, 0.105, 0.062, 0, -0.075, 2.3], [-0.12, 0.112, 0.085, 0, -0.055, 2.3], [-0.04, 0.108, 0.115, 0, -0.025, 2.3], [0.04, 0.1035, 0.125, 0, -0.012, 2.2], [0.1, 0.084, 0.104, 0, -0.012], [0.135, 0.046, 0.06, 0, -0.018], [0.146, 0.006, 0.008, 0, -0.022]];
  const o: Loft = { rows: 28, seg: 60, open: 1.1, caps: false, bend: (p, a) => { const w = 1 + 0.025 * sin(a * 13 + p[1] * 26); p[0] *= w; } };
  b.put('head', loft(cuts, o), color, HAIR, { y: HY, z: HZ }).put('head', loft(cuts, { ...o, grow: -0.006, inside: true }), color, HAIR, { y: HY, z: HZ }).tint('head', (_x, _y, _z, c) => dim(c, 0.45));
};

// ---- clothes for everybody else
/** An apron with a pocket, tied at the back. */
export function apron(b: Body, q: Frame, color: string, stain = 0): void {
  const jy = q.hips + 0.08;
  const swing = (_x: number, y: number): number => ease(jy + 0.04, jy - 0.1, y) * 0.85;
  const [R, C] = [less(22, 0.45, 8), less(18, 0.5, 8)];
  b.put('torso', sheet(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: C + 1 }, (_, j): V => { const y = mix(-0.36, 0.33, i / R); const u = (j / C) * 2 - 1; const w = y > 0.06 ? mix(0.15, 0.1, ease(0.06, 0.33, y)) : 0.17; return [u * w, y, (y > -0.1 ? 0.158 : 0.158 + (-0.1 - y) * 0.06) * Math.sqrt(1 - (u * 0.62) ** 2) + 0.004 * sin(y * 40 + u * 4)]; })), false), color, CLOTH)
    .tint('torso', (x, y, _z, c) => { if (stain) toward(c, [0.16, 0.08, 0.03], stain * max(0, sin(x * 61 + 2) * sin(y * 47 + 1))); }).blend('hips', swing);
  b.put('torso', rbox(0.17, 0.09, 0.012, 0.006), color, CLOTH, { y: -0.09, z: 0.166 }).tint('torso', (_x, _y, _z, c) => dim(c, 0.8)).blend('hips', swing);
  for (const s of [-1, 1]) b.put('torso', strap([[s * 0.09, 0.32, 0.146], [s * 0.1, 0.42, 0.1], [s * 0.085, 0.475, 0.02], [s * 0.03, 0.47, -0.09]], 0.011, 0.004, 20, 0.4), color, CLOTH);
  b.put('torso', loft([[-0.015, 0.192, 0.146, 0, 0, 2.5], [0.005, 0.19, 0.145, 0, 0, 2.5]], { rows: 1, seg: 36, caps: false }), color, CLOTH);
}
/** A work vest, with rows of whatever this person collects. */
export function vest(b: Body, q: Frame, color: string, rows: (b: Body, x: number, y: number, z: number, i: number) => void): void {
  const cuts: Cut[] = [[-0.08, 0.2, 0.152, 0, 0, 2.5], [0.06, 0.184, 0.142, 0, 0.002, 2.5], [0.2, 0.194, 0.15, 0, 0.008, 2.5], [0.33, 0.196, 0.144, 0, 0.004, 2.5], [0.4, 0.176, 0.122, 0, 0, 2.4], [0.45, 0.12, 0.096, 0, -0.004, 2.1]];
  b.put('torso', loft(cuts, { rows: 26, seg: 38, open: 0.2, caps: false }), color, CLOTH);
  let i = 0;
  for (let r = 0; r < 4; r++) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = s * (0.42 + k * 0.3); const y = -0.02 + r * 0.09; const [, w, d, , z, n] = cutAt(cuts, y); const e = 2 / n; rows(b, sgn(sin(a)) * abs(sin(a)) ** e * w, y, z + cos(a) ** e * d, i++); }
  void q;
}
/** A long coat, open, down to the knees. */
export function longCoat(b: Body, q: Frame, color: string, edge: string, st: Stuff = CLOTH): void {
  jacket(b, q, color, edge, st, 0.26);
  const k = q.sx / 0.178;
  const cuts: Cut[] = [[-0.42, 0.235 * k, 0.175, 0, -0.012, 2.3], [-0.25, 0.212 * k, 0.162, 0, -0.008, 2.4], [-0.1, 0.196 * k, 0.151, 0, -0.002, 2.4]];
  const jy = q.hips + 0.08;
  b.put('torso', loft(cuts, { rows: 16, seg: 40, open: 0.34, caps: false, bend: (p, a) => { const w = 0.012 * sin(a * 7) * ease(-0.12, -0.42, p[1]); p[0] += sin(a) * w; p[2] += cos(a) * w; } }), color, st).tint('torso', (_x, y, _z, c) => dim(c, mix(0.6, 0.85, ease(-0.42, -0.1, y)))).blend('hips', (_x, y) => ease(jy + 0.04, jy - 0.1, y)).put('torso', loft(cuts, { rows: 8, seg: 30, open: 0.34, caps: false, grow: -0.006, inside: true }), edge, CLOTH).blend('hips', (_x, y) => ease(jy + 0.04, jy - 0.1, y));
}
/** Smaller all over, but the head not so much. */
export const child = (r: Rig, k = 0.66): Rig => { r.root.scale.setScalar(k); (r as any).bones.get('head').scale.setScalar(1.13 * 1.28); return r; };
/** Heavier or slighter than most. */
export const build = (r: Rig, wide: number, tall: number): Rig => { r.root.scale.set(wide, tall, wide); return r; };
export { cyl, rbox, ball, ring, strap, cable, CLOTH, SHELL, LEATHER, PLASTIC, BARE, WORN, HAIR, MAGS, TEO, SALF, INESF };
export type { Body, Frame, Face };
/** The plainest thing to wear: a crew-neck work shirt. A starting point for everybody else in town. */
export function loftShirt(b: Body, color = '#44505a', k = 1): void {
  const cuts: Cut[] = [[-0.12, 0.2, 0.142, 0, 0, 2.5], [-0.05, 0.188, 0.136, 0, 0, 2.4], [0.06, 0.168, 0.124, 0, 0.002, 2.4], [0.2, 0.182, 0.134, 0, 0.01, 2.4], [0.31, 0.19, 0.13, 0, 0.006, 2.4], [0.385, 0.19, 0.114, 0, 0, 2.4], [0.437, 0.155, 0.096, 0, -0.004, 2.2], [0.468, 0.1, 0.082, 0, -0.002, 2], [0.482, 0.07, 0.07, 0, 0, 2]];
  for (const c of cuts) if (c[0] < 0.45) { c[1] *= k; if (c[0] > 0.1) c[2] *= (1 + k) / 2; }
  b.put('torso', loft(cuts, { rows: 40, seg: 40, bend: folds(0.02, 0.09, k < 1 ? 0.002 : 0.005, 6) }), color, CLOTH).tint('torso', (x, y, _z, c) => dim(c, (1 - 0.3 * ease(0.08, 0.17, abs(x)) * ease(0.36, 0.2, y)) * mix(0.66, 1, ease(-0.12, 0.06, y)))).put('torso', ring(0.062, 0.011, 30), color, CLOTH, { y: 0.484, z: 0.001, rx: PI / 2 - 0.12 });
}
const COATM = '#a97a1f';
export const mags = (): Rig => human({
  face: MAGS, frame: { hips: 0.9, arm: 0.275, fore: 0.255, sx: 0.186, thigh: 0.42, lx: 0.088, neck: 0.51 }, fat: 1.08,
  pants: '#2f3a49', cuff: 0.1, boots: ['#7a5232', '#1d1a18', '#c9b48a', 0.19], sleeve: { color: COATM, stuff: SHELL, fat: 1.08 }, gloves: { color: '#a9824f', tips: false },
  // the utility paid for the hand, back when it paid for things
  mods: { handL: { shell: '#b8772a', frame: '#6d747e', light: '#ffb347' } }, dress: dressMags, top: [hardhat, glasses('#3a3d42', '#c98a34', 0.0285, 0.019, 3.1)],
});
function dressMags(b: Body, q: Frame): void {
  const COAT = COATM;
  const TAPED = '#b4b8ae';
  // knee pads
  b.r.both((_s, n) => { b.put(`foot${n}`, loft([[-0.07, 0.045, 0.02, 0, 0, 3], [0, 0.056, 0.027, 0, 0, 3], [0.06, 0.044, 0.02, 0, 0, 3]], { rows: 8, seg: 18 }), '#23262b', RUBBER, { y: 0, z: 0.069 }).put(`foot${n}`, loft([[-0.018, 0.083, 0.088], [0.012, 0.083, 0.089]], { rows: 2, seg: 22, caps: false }), '#1b1d21', CLOTH, { y: -0.004 }); });
  const body: Cut[] = [[-0.135, 0.196, 0.142, 0, 0, 2.5], [-0.06, 0.188, 0.14, 0, 0.002, 2.5], [0.05, 0.176, 0.133, 0, 0.004, 2.5], [0.18, 0.186, 0.142, 0, 0.012, 2.5], [0.3, 0.194, 0.142, 0, 0.01, 2.5], [0.385, 0.194, 0.122, 0, 0, 2.4], [0.437, 0.158, 0.1, 0, -0.006, 2.2], [0.466, 0.105, 0.085, 0, -0.004, 2], [0.48, 0.07, 0.07, 0, -0.002, 2]];
  const wear = both(folds(0.05, 0.07, 0.0055, 1), folds(-0.1, 0.05, 0.005, 2), folds(0.33, 0.07, 0.003, 4));
  const jy = q.hips + 0.08;
  const swing = (_x: number, y: number): number => ease(jy + 0.04, jy - 0.1, y) * 0.75;
  b.put('torso', loft(body, { rows: 40, seg: 40, bend: wear }), COAT, SHELL).tint('torso', (x, y, z, c) => { dim(c, (1 - 0.32 * ease(0.08, 0.17, abs(x)) * ease(0.36, 0.2, y)) * mix(0.66, 1, ease(-0.14, 0.06, y))); if (z < 0) dim(c, 0.92); toward(c, [0.09, 0.06, 0.03], 0.3 * bump(x, y, 0.09, -0.07, 0.05, 0.05) + 0.24 * bump(x, y, -0.07, 0.1, 0.045, 0.035)); }).blend('hips', swing);
  // tape round the chest and up over the shoulders
  for (const [lo, hi] of [[0.115, 0.16], [-0.085, -0.045]] as const) b.put('torso', loft(body, { from: lo, to: hi, rows: 4, seg: 40, grow: 0.0035, bend: wear, caps: false }), TAPED, TAPE).blend('hips', swing);
  for (const s of [-1, 1]) b.put('torso', strap([[s * 0.12, 0.15, 0.143], [s * 0.122, 0.25, 0.146], [s * 0.121, 0.34, 0.135], [s * 0.117, 0.41, 0.099], [s * 0.112, 0.447, 0.045], [s * 0.11, 0.4555, -0.01], [s * 0.112, 0.432, -0.07], [s * 0.117, 0.36, -0.12], [s * 0.121, 0.25, -0.129], [s * 0.12, 0.15, -0.122]], 0.0185, 0.0045, 70, 0.38), TAPED, TAPE);
  // zip, storm flap, chest pocket and a radio
  const zip = (x: number, y0: number, y1: number, out: number): V[] => Array.from({ length: 12 }, (_, i): V => { const y = mix(y0, y1, i / 11); const [, , d, , z] = cutAt(body, y); return [x, y, z + d + out]; });
  b.put('torso', cable(zip(0, -0.13, 0.462, 0.002), 0.0055), '#1d2024', RUBBER).blend('hips', swing).put('torso', cable(zip(0.017, -0.13, 0.462, -0.001), 0.0065), COAT, SHELL).blend('hips', swing).put('torso', rbox(0.012, 0.024, 0.008, 0.003), '#b9bec7', CHROME, { y: 0.4, z: 0.127 });
  b.put('torso', rbox(0.078, 0.075, 0.018, 0.008), COAT, SHELL, { x: -0.085, y: 0.235, z: 0.146, ry: -0.13 }).tint('torso', (_x, _y, _z, c) => dim(c, 0.9)).put('torso', rbox(0.084, 0.024, 0.021, 0.006), COAT, SHELL, { x: -0.085, y: 0.268, z: 0.147, ry: -0.13 });
  b.put('torso', rbox(0.042, 0.088, 0.026, 0.008), '#1f2227', PLASTIC, { x: 0.088, y: 0.255, z: 0.15, ry: 0.14 }).put('torso', cyl(0.005, 0.006, 0.07, 8, 0.002), '#15171a', RUBBER, { x: 0.101, y: 0.33, z: 0.146 }).put('torso', rbox(0.026, 0.014, 0.004, 0.002), '#7dffb0', glow(0.9), { x: 0.089, y: 0.279, z: 0.1635, ry: 0.14 }).put('torso', cable([[0.075, 0.22, 0.158], [0.05, 0.16, 0.166], [0.075, 0.05, 0.15], [0.12, -0.02, 0.135]], 0.0036), '#15171a', RUBBER);
  // a stand-up collar with the sweatshirt showing inside it
  b.put('torso', loft([[0.43, 0.112, 0.1, 0, -0.006], [0.47, 0.092, 0.088, 0, -0.002], [0.505, 0.083, 0.084, 0, 0.001], [0.54, 0.085, 0.087, 0, 0.004]], { rows: 10, seg: 34, open: 0.3, caps: false }), COAT, SHELL).put('torso', cable(Array.from({ length: 30 }, (_, i): V => { const a = 0.3 + (i / 29) * (PI * 2 - 0.6); return [sin(a) * 0.082, 0.54, 0.004 + cos(a) * 0.084]; }), 0.0052), COAT, SHELL).put('torso', cable([[0.027, 0.45, 0.092], [0.025, 0.5, 0.079], [0.0245, 0.54, 0.084]], 0.0048), COAT, SHELL).put('torso', cable([[-0.027, 0.45, 0.092], [-0.025, 0.5, 0.079], [-0.0245, 0.54, 0.084]], 0.0048), COAT, SHELL).put('torso', loft([[0.46, 0.078, 0.076, 0, 0.002], [0.5, 0.07, 0.071, 0, 0.002], [0.53, 0.071, 0.074, 0, 0.004]], { rows: 6, seg: 30, open: 0.55 }), '#7a5a1c', CLOTH).put('torso', ring(0.0585, 0.0165, 30), '#5b646e', CLOTH, { y: 0.492, z: 0.001, rx: PI / 2 - 0.1 });
  b.put('torso', loft([[0.43, 0.09, 0.086, 0, 0.004], [0.492, 0.062, 0.064, 0, 0.003]], { rows: 4, seg: 24 }), '#4b535c', CLOTH);
  b.r.both((s, n) => {
    const w = -q.fore;
    b.put(`fore${n}`, loft([[w + 0.075, 0.0565, 0.0605], [w + 0.11, 0.0585, 0.0625]], { rows: 3, seg: 24, caps: false }), TAPED, TAPE);
    if (s > 0) b.put(`fore${n}`, loft([[w - 0.01, 0.04, 0.044], [w + 0.05, 0.047, 0.05]], { rows: 4, seg: 22 }), '#8b6b3f', LEATHER);
  });
  // the belt, and what hangs from it
  const belt: Cut[] = [[-0.03, 0.2, 0.152, 0, 0.002, 2.5], [0.014, 0.198, 0.15, 0, 0.002, 2.5]];
  b.put('hips', loft(belt, { rows: 3, seg: 36, caps: false }), '#4a2f1c', LEATHER, { y: 0.045 }).put('hips', rbox(0.05, 0.048, 0.012, 0.005), '#b08d4a', CHROME, { y: 0.038, z: 0.157 });
  b.put('hips', loft([[-0.13, 0.038, 0.026, 0, 0, 3.2], [-0.03, 0.05, 0.035, 0, 0, 3.2], [0.02, 0.05, 0.034, 0, 0, 3.2]], { rows: 8, seg: 20 }), '#6d4526', LEATHER, { x: 0.196, y: 0.03, z: 0.05, ry: 1.15 }).put('hips', cyl(0.012, 0.01, 0.1, 10, 0.004), '#c2371f', PLASTIC, { x: 0.215, y: 0.07, z: 0.06, rz: -0.12 }).put('hips', cyl(0.01, 0.009, 0.09, 10, 0.004), '#e0b13a', PLASTIC, { x: 0.205, y: 0.068, z: 0.03, rz: -0.05 }).put('hips', rbox(0.012, 0.11, 0.02, 0.004), '#a8aeb8', CHROME, { x: 0.212, y: 0.065, z: 0.088, rz: -0.16 });
  b.put('hips', ring(0.042, 0.009, 24), '#a3342a', CLOTH, { x: -0.212, y: -0.035, z: 0.03, ry: PI / 2 - 0.25 }).put('hips', ring(0.038, 0.009, 24), '#a3342a', CLOTH, { x: -0.224, y: -0.04, z: 0.032, ry: PI / 2 - 0.2 }).put('hips', cyl(0.024, 0.024, 0.05, 16, 0.006), '#1c1e22', RUBBER, { x: -0.15, y: 0.03, z: 0.135, ry: 0.5, rx: PI / 2 });

  // grey hair pulled back into a knot under the hat, with some that got away
  const G = MAGS.hair;
  b.put('head', loft([[-0.078, 0.05, 0.034, 0, -0.056], [-0.03, 0.084, 0.067, 0, -0.05], [0.0, 0.094, 0.087, 0, -0.0425], [0.03, 0.0985, 0.0985, 0, -0.034], [0.07, 0.1, 0.112, 0, -0.022]], { rows: 14, seg: 40, bend: (p, a) => { const w = 1 + 0.018 * sin(a * 17 + p[1] * 30); p[0] *= w; if (p[2] < 0) p[2] *= w; } }), G, HAIR, { y: HY, z: HZ }).tint('head', (x, y, _z, c) => { const k = 0.5 + 0.5 * sin(Math.atan2(x, y - HY) * 31 + x * 260); toward(c, [0.42, 0.4, 0.37], k * 0.4); });
  b.put('head', ball(0.043, 18), G, HAIR, { y: HY - 0.05, z: HZ - 0.13, sy: 0.9, sz: 0.85 }).tint('head', (x, y, _z, c) => toward(c, [0.4, 0.38, 0.35], 0.35 + 0.35 * sin(x * 300 + y * 180))).put('head', ring(0.026, 0.007, 18), '#1d2024', RUBBER, { y: HY - 0.045, z: HZ - 0.106, rx: 0.2 });
  for (const s of [-1, 1]) {
    // swept back from the temple, over the ear, into the knot
    for (let i = 0; i < 5; i++) b.put('head', strap([[s * (0.079 - i * 0.002), HY + 0.066, HZ + 0.052 - i * 0.012], [s * (0.0895 + i * 0.0012), HY + 0.036 - i * 0.004, HZ + 0.032 - i * 0.012], [s * (0.0925 + i * 0.001), HY + 0.013 - i * 0.002, HZ - 0.006 - i * 0.007], [s * 0.0845, HY - 0.012 - i * 0.005, HZ - 0.062], [s * 0.052, HY - 0.034 - i * 0.004, HZ - 0.108], [s * 0.012, HY - 0.045, HZ - 0.127]], 0.0088, 0.0034, 30), i % 2 ? '#c2b5a3' : G, HAIR);
    // the bit that always gets loose
    b.put('head', cable([[s * 0.082, HY + 0.052, HZ + 0.045], [s * 0.0885, HY + 0.022, HZ + 0.036], [s * 0.0875, HY - 0.012, HZ + 0.03], [s * 0.0835, HY - 0.03, HZ + 0.036]], 0.0016), G, HAIR);
  }
}
function hardhat(b: Body): void {
  const HAT = '#d2602a';
  const at: Place = { y: HY + 0.052, z: HZ - 0.004, rx: -0.09 };
  const dome: Cut[] = [[0, 0.119, 0.14], [0.035, 0.1165, 0.137], [0.068, 0.104, 0.123], [0.094, 0.08, 0.096], [0.11, 0.047, 0.058], [0.1165, 0.008, 0.01]];
  b.put('head', loft(dome, { rows: 24, seg: 56 }), HAT, PLASTIC, at).tint('head', (x, y, z, c) => { const k = sin(x * 91 + z * 47) * sin(z * 73 - y * 60) * sin(x * 37 - y * 88); if (k > 0.55) dim(c, 0.86); dim(c, mix(0.74, 1, ease(HY + 0.05, HY + 0.1, y))); });
  for (const x of [-0.034, 0, 0.034]) b.put('head', strap(Array.from({ length: 13 }, (_, i): V => { const a = -1.12 + (2.24 * i) / 12; const y = 0.1165 * cos(a * 0.98) ** 0.72; const [, w, d] = cutAt(dome, min(y, 0.1155)); void w; return [x * (1 - 0.1 * abs(a)), min(y, 0.1155) - (x ? 0.0062 * cos(a) : 0), sgn(a) * d * (x ? 0.965 : 1) * (abs(a) < 0.01 ? 0 : 1)]; }), 0.0065, 0.0042, 40), HAT, PLASTIC, at);
  // the brim comes to a short peak over the eyes
  b.put('head', loft([[-0.009, 0.124, 0.146], [-0.004, 0.1365, 0.16], [0.002, 0.1365, 0.16], [0.008, 0.12, 0.142]], { rows: 8, seg: 52, bend: (p, a) => { const f = max(0, cos(a)) ** 1.6; const out = hypot(p[0], p[2]) > 0.05 ? 1 : 0; p[2] += f * 0.03 * out; p[1] -= f * 0.007 * out; } }), HAT, PLASTIC, at).tint('head', (_x, _y, _z, c) => dim(c, 0.9));
  // lamp on a strap
  b.put('head', loft([[0.018, 0.1205, 0.1415], [0.042, 0.1165, 0.1375]], { rows: 3, seg: 44, caps: false }), '#1b1d21', RUBBER, at).put('head', rbox(0.058, 0.044, 0.026, 0.01), '#23262c', PLASTIC, { y: HY + 0.096, z: HZ + 0.146, rx: -0.12 }).put('head', cyl(0.0175, 0.0175, 0.012, 20, 0.003), '#aab2bd', CHROME, { y: HY + 0.097, z: HZ + 0.16, rx: PI / 2 - 0.12 }).put('head', cyl(0.014, 0.014, 0.008, 20, 0.003), '#fff1cf', glow(3.2), { y: HY + 0.098, z: HZ + 0.165, rx: PI / 2 - 0.12 });
  // a union sticker and one from a radio station that is gone
  b.put('head', cyl(0.017, 0.017, 0.004, 20, 0.001), '#e9e6da', PLASTIC, { x: 0.107, y: HY + 0.115, z: HZ + 0.032, rz: -PI / 2 + 0.38, ry: 0.05 }).put('head', cyl(0.011, 0.011, 0.005, 6, 0.001), '#2b5c8f', PLASTIC, { x: 0.1082, y: HY + 0.1155, z: HZ + 0.032, rz: -PI / 2 + 0.38, ry: 0.05 }).put('head', rbox(0.004, 0.018, 0.034, 0.001), '#2f8f86', PLASTIC, { x: -0.1085, y: HY + 0.112, z: HZ + 0.02, rz: -0.34 });
}

/** Twenty-five, always a bit cold: a shell he found, open over the hoodie he sleeps in, and his whole shop on his back. */
const COATT = '#1f6268';
export const teo = (): Rig => human({
  face: TEO, frame: { hips: 0.945, arm: 0.285, fore: 0.265, sx: 0.178, thigh: 0.445, lx: 0.08, neck: 0.515 }, fat: 1,
  pants: '#3b3a3c', cuff: 0.085, boots: ['#34373d', '#cfc8b8', '#e08a3c', 0.14], sleeve: { color: COATT, stuff: SHELL, fat: 0.98 }, gloves: { color: '#26282d', tips: true },
  // he fitted the eye himself, second-hand
  mods: { eyeL: '#ffb347', temple: '#5fffe6' }, dress: dressTeo, top: [beanie, glasses('#8a8f98', '#2f8f9a', 0.0262, 0.0245, 2.15)],
});
function dressTeo(b: Body, q: Frame): void {
  const COAT = COATT;
  const HOODIE = '#a65a34';
  // cargo pockets
  b.r.both((s, n) => { b.put(`leg${n}`, rbox(0.026, 0.12, 0.1, 0.01), '#3b3a3c', CLOTH, { x: s * 0.079, y: -0.25, z: 0.004, rz: s * 0.06 }).tint(`leg${n}`, (_x, _y, _z, c) => dim(c, 0.85)).put(`leg${n}`, rbox(0.03, 0.032, 0.106, 0.008), '#3b3a3c', CLOTH, { x: s * 0.081, y: -0.198, z: 0.004, rz: s * 0.06 }); });
  const inner: Cut[] = [[-0.09, 0.164, 0.124, 0, 0, 2.4], [-0.05, 0.166, 0.128, 0, 0, 2.4], [0.06, 0.152, 0.12, 0, 0.002, 2.4], [0.2, 0.162, 0.126, 0, 0.008, 2.4], [0.32, 0.166, 0.122, 0, 0.006, 2.4], [0.41, 0.15, 0.1, 0, 0, 2.3], [0.465, 0.105, 0.085, 0, -0.004, 2.1], [0.5, 0.074, 0.074, 0, -0.002, 2]];
  const outer: Cut[] = [[-0.115, 0.183, 0.139, 0, -0.002, 2.4], [-0.05, 0.178, 0.138, 0, -0.002, 2.4], [0.06, 0.166, 0.13, 0, 0, 2.4], [0.2, 0.175, 0.136, 0, 0.006, 2.4], [0.32, 0.184, 0.132, 0, 0.004, 2.4], [0.395, 0.182, 0.114, 0, -0.002, 2.3], [0.447, 0.145, 0.097, 0, -0.008, 2.1], [0.495, 0.088, 0.084, 0, -0.008, 2]];
  const jy = q.hips + 0.08;
  const swing = (_x: number, y: number): number => ease(jy + 0.04, jy - 0.1, y) * 0.75;
  b.put('torso', loft(inner, { rows: 34, seg: 36, bend: both(folds(0.04, 0.06, 0.005, 5), folds(0.25, 0.08, 0.0025, 2)) }), HOODIE, CLOTH).tint('torso', (x, y, _z, c) => dim(c, mix(0.68, 1, ease(-0.1, 0.1, y)) * mix(1, 0.6, ease(0.045, 0.1, abs(x))))).blend('hips', swing);
  // kangaroo pocket, drawstrings
  b.put('torso', loft([[-0.05, 0.09, 0.006, 0, 0, 3], [0.03, 0.08, 0.007, 0, 0, 3], [0.055, 0.056, 0.006, 0, 0, 3]], { rows: 8, seg: 20 }), HOODIE, CLOTH, { z: 0.123 }).tint('torso', (_x, _y, _z, c) => dim(c, 0.82)).blend('hips', swing);
  for (const s of [-1, 1]) b.put('torso', cable([[s * 0.026, 0.478, 0.082], [s * 0.031, 0.42, 0.108], [s * 0.028, 0.35, 0.127], [s * 0.03, 0.3 + s * 0.012, 0.134]], 0.0032), '#e8dcc4', CLOTH).put('torso', cyl(0.0042, 0.0042, 0.018, 8, 0.001), '#b9bec7', CHROME, { x: s * 0.03, y: 0.291 + s * 0.012, z: 0.1345 });
  // the jacket hangs open; a rolled edge gives it thickness
  const wear = both(folds(0.05, 0.07, 0.006, 7), folds(-0.08, 0.05, 0.005, 3), folds(0.33, 0.07, 0.003, 9));
  const gap = 0.36;
  b.put('torso', loft(outer, { rows: 38, seg: 40, bend: wear, open: gap, caps: false }), COAT, SHELL).tint('torso', (x, y, z, c) => { dim(c, (1 - 0.32 * ease(0.08, 0.16, abs(x)) * ease(0.36, 0.2, y)) * mix(0.62, 1, ease(-0.12, 0.06, y))); if (z < 0) dim(c, 0.92); }).blend('hips', swing);
  const edge = (s: number, out: number): V[] => Array.from({ length: 18 }, (_, i): V => { const y = mix(-0.115, 0.49, i / 17); const [, w, d, , z, n] = cutAt(outer, y); const e = 2 / n; return [s * sin(gap) ** e * (w + out), y, z + cos(gap) ** e * (d + out)]; });
  for (const s of [-1, 1]) b.put('torso', cable(edge(s, -0.002), 0.0072), '#17494e', SHELL).blend('hips', swing).put('torso', cable(edge(s * 0.97, 0.002), 0.0028), '#c9ced6', CHROME).blend('hips', swing);
  for (const s of [-1, 1]) b.put('torso', rbox(0.075, 0.016, 0.012, 0.005), '#17494e', SHELL, { x: s * 0.115, y: -0.012, z: 0.123, ry: s * 0.5, rz: s * 0.5 }).put('torso', rbox(0.06, 0.013, 0.01, 0.004), '#e0963a', TAPE, { x: s * 0.108, y: 0.3, z: 0.122, ry: s * 0.36 });
  // both hoods, one inside the other, lying on his shoulders
  const dip: Bend = (p, a, k) => { p[1] -= 0.05 * max(0, cos(a)) ** 5 * k; const w = sin(a * 5 + p[1] * 60) * 0.0025; p[0] += sin(a) * w; p[2] += cos(a) * w; };
  b.put('torso', loft([[0.45, 0.115, 0.104, 0, -0.006], [0.485, 0.102, 0.098, 0, -0.006], [0.515, 0.092, 0.094, 0, -0.008], [0.53, 0.082, 0.085, 0, -0.008], [0.528, 0.075, 0.078, 0, -0.008]].sort((x, y) => x[0] - y[0]) as Cut[], { rows: 16, seg: 44, bend: dip, caps: false }), HOODIE, CLOTH).tint('torso', (_x, y, _z, c) => dim(c, mix(0.75, 1, ease(0.44, 0.5, y))));
  b.put('torso', cable(Array.from({ length: 41 }, (_, i): V => { const a = (i / 40) * PI * 2; const p: V = [sin(a) * 0.08, 0.529, -0.008 + cos(a) * 0.083]; dip(p, a, 1); return p; }), 0.0095), HOODIE, CLOTH);
  b.put('torso', loft([[0.4, 0.078, 0.08, 0, -0.008], [0.495, 0.0735, 0.077, 0, -0.01]], { rows: 3, seg: 24 }), '#d8d2c4', CLOTH);
  b.put('torso', loft([[0.36, 0.05, 0.028, 0, -0.128, 2.2], [0.41, 0.1, 0.045, 0, -0.118, 2.2], [0.465, 0.12, 0.056, 0, -0.09, 2.2], [0.505, 0.098, 0.044, 0, -0.07, 2.2], [0.52, 0.05, 0.02, 0, -0.066, 2.2]], { rows: 14, seg: 30, bend: folds(0.45, 0.05, 0.004, 2) }), COAT, SHELL).put('torso', ball(0.07, 20), HOODIE, CLOTH, { y: 0.497, z: -0.075, sy: 0.42, sz: 0.55, sx: 1.12 });
  b.r.both((_s, n) => {
    const w = -q.fore;
    b.put(`fore${n}`, loft([[w - 0.005, 0.034, 0.038], [w + 0.015, 0.041, 0.045], [w + 0.045, 0.042, 0.046]], { rows: 6, seg: 20 }), HOODIE, CLOTH).put(`fore${n}`, loft([[w + 0.036, 0.0465, 0.0505], [w + 0.058, 0.0485, 0.0525]], { rows: 2, seg: 22, caps: false }), '#17494e', SHELL);
  });
  pack(b);

  const curl = TEO.hair;
  b.put('head', loft([[-0.062, 0.05, 0.034, 0, -0.056], [-0.025, 0.084, 0.069, 0, -0.049], [0.0, 0.0915, 0.086, 0, -0.0425], [0.03, 0.0945, 0.0975, 0, -0.0345], [0.07, 0.096, 0.108, 0, -0.0235]], { rows: 12, seg: 36, bend: (p, a) => { const w = 1 + 0.02 * sin(a * 15) * sin(p[1] * 220); p[0] *= w; p[2] *= w; } }), curl, HAIR, { y: HY, z: HZ });
  // curls pushed out from under the hat
  for (let i = 0; i < less(46, 0.6, 20); i++) { const r = (k: number): number => abs(sin(i * 12.9898 * k + k) * 43758.5) % 1; const x = -0.07 + 0.14 * r(1); const y = 0.063 + 0.012 * r(2) - 0.012 * r(3) ** 2 - abs(x) * 0.03; const p = onFace(TEO, x, y); b.put('head', ring(0.0052 + 0.003 * r(4), 0.0032, 10), curl, HAIR, { x: p[0], y: p[1], z: p[2] + 0.001 + 0.004 * r(5), rx: r(6) * 2.4 - 1.2, ry: r(7) * 2 - 1 }); }
  for (const s of [-1, 1]) for (let i = 0; i < less(16, 0.5, 8); i++) { const r = (k: number): number => abs(sin(i * 7.77 * k + s) * 9758.5) % 1; b.put('head', ring(0.0042 + 0.002 * r(1), 0.0028, 9), curl, HAIR, { x: s * (0.0885 + 0.003 * r(2)), y: HY + 0.058 - 0.045 * r(3), z: HZ + 0.012 + 0.03 * r(4), ry: PI / 2 + r(5), rx: r(6) * 2 }); }
}
function beanie(b: Body): void {
  const RED = '#97383a';
  const at: Place = { y: HY + 0.06, z: HZ - 0.008, rx: -0.2 };
  const knit = (deep: number): Bend => (p, a) => { const w = 1 + deep * sin(a * 34); p[0] *= w; p[2] *= w; };
  b.put('head', loft([[0.02, 0.1045, 0.122], [0.055, 0.106, 0.124], [0.09, 0.095, 0.112, 0, -0.006], [0.115, 0.07, 0.082, 0, -0.014], [0.128, 0.035, 0.042, 0, -0.02], [0.131, 0.005, 0.006, 0, -0.022]], { rows: 20, seg: 136, bend: knit(0.009) }), RED, CLOTH, at).tint('head', (x, _y, z, c) => dim(c, 0.86 + 0.14 * cos(Math.atan2(x, z - HZ) * 34)));
  b.put('head', loft([[-0.012, 0.1035, 0.121], [-0.006, 0.1105, 0.128], [0.012, 0.1135, 0.131], [0.032, 0.1115, 0.129], [0.038, 0.104, 0.122]], { rows: 12, seg: 136, bend: knit(0.013) }), RED, CLOTH, at).tint('head', (x, _y, z, c) => dim(c, 0.72 + 0.2 * cos(Math.atan2(x, z - HZ) * 34)));
  // welding goggles, pushed up
  b.put('head', loft([[0.05, 0.1085, 0.1265], [0.072, 0.1045, 0.1225]], { rows: 3, seg: 40, caps: false }), '#1d1a18', LEATHER, at);
  for (const s of [-1, 1]) b.put('head', cyl(0.031, 0.033, 0.034, 26, 0.006), '#4a3a2a', LEATHER, { x: s * 0.0375, y: HY + 0.143, z: HZ + 0.102, rx: PI / 2 - 0.42, rz: s * -0.24 }).put('head', ring(0.028, 0.0048, 26), '#b08d4a', CHROME, { x: s * 0.0412, y: HY + 0.1505, z: HZ + 0.118, rx: -0.42, ry: s * 0.24 }).put('head', cyl(0.0265, 0.0265, 0.006, 26, 0.002), '#5a3312', [0.08, 0.1, 0.12, 0], { x: s * 0.0412, y: HY + 0.1505, z: HZ + 0.1178, rx: PI / 2 - 0.42, rz: s * -0.24 });
  b.put('head', rbox(0.022, 0.012, 0.012, 0.004), '#b08d4a', CHROME, { y: HY + 0.148, z: HZ + 0.119, rx: -0.42 });
}
function pack(b: Body): void {
  const BAG = '#6b5740';
  b.put('torso', loft([[-0.02, 0.118, 0.062, 0, 0, 3.4], [0.03, 0.142, 0.078, 0, 0, 3.4], [0.2, 0.142, 0.08, 0, 0, 3.4], [0.32, 0.13, 0.072, 0, 0.004, 3.2], [0.375, 0.095, 0.05, 0, 0.012, 2.8]], { rows: 24, seg: 36, bend: folds(0.2, 0.2, 0.003, 4) }), BAG, CLOTH, { z: -0.205 }).tint('torso', (_x, y, _z, c) => dim(c, mix(0.65, 1, ease(-0.02, 0.15, y))));
  b.put('torso', loft([[0.02, 0.098, 0.03, 0, 0, 3.4], [0.13, 0.102, 0.034, 0, 0, 3.4], [0.17, 0.09, 0.026, 0, 0, 3.4]], { rows: 10, seg: 28 }), BAG, CLOTH, { z: -0.285 }).tint('torso', (_x, _y, _z, c) => dim(c, 0.82)).put('torso', cable([[-0.085, 0.152, -0.314], [0, 0.156, -0.32], [0.085, 0.152, -0.314]], 0.004), '#c9ced6', CHROME);
  // bedroll on top, wire on the side, and the aerial
  b.put('torso', cyl(0.043, 0.043, 0.25, 22, 0.01), '#3f4a3a', CLOTH, { y: 0.4, z: -0.2, rz: PI / 2 });
  for (const s of [-1, 1]) b.put('torso', ring(0.044, 0.0055, 20), '#2a211a', LEATHER, { x: s * 0.075, y: 0.4, z: -0.2, ry: PI / 2 });
  for (let i = 0; i < 3; i++) b.put('torso', ring(0.036, 0.0055, 22), ['#c2371f', '#1c1e22', '#d9a53a'][i], RUBBER, { x: 0.15 + i * 0.008, y: 0.13 - i * 0.004, z: -0.2, ry: PI / 2 });
  b.put('torso', cyl(0.0035, 0.0055, 0.4, 8, 0.001), '#aab2bd', CHROME, { x: -0.128, y: 0.5, z: -0.225, rz: 0.06 }).put('torso', ball(0.0095, 10), '#5fffe6', glow(2), { x: -0.14, y: 0.705, z: -0.225 });
  // straps over the shoulders
  for (const s of [-1, 1]) b.put('torso', strap([[s * 0.09, 0.33, -0.2], [s * 0.1, 0.41, -0.135], [s * 0.108, 0.452, -0.075], [s * 0.112, 0.466, -0.015], [s * 0.112, 0.44, 0.062], [s * 0.115, 0.38, 0.116], [s * 0.12, 0.28, 0.137], [s * 0.132, 0.17, 0.129], [s * 0.158, 0.085, 0.092], [s * 0.18, 0.045, 0.01], [s * 0.155, 0.035, -0.12]], 0.019, 0.0075, 60, 0.4), '#3a2f24', CLOTH);
  b.put('torso', rbox(0.034, 0.02, 0.01, 0.003), '#1c1e22', PLASTIC, { x: 0.119, y: 0.27, z: 0.147, ry: 0.35 });
}

/** The outline of a face from the side, for checking against real people. Heights and depths are parts of the head's height, from crown to chin. */
export function measure(f: Face): Record<string, number> {
  const pts = Array.from({ length: 1600 }, (_, i): V => { const p = skull(f, 0, mix(-1.5, 1.5, i / 1599)); return [p[0], p[1] - HY, p[2] - HZ]; });
  const all = Array.from({ length: 400 }, (_, i) => skull(f, PI, mix(-1.5, 1.5, i / 399))).map((p) => p[2] - HZ);
  const top = max(...pts.map((p) => p[1]));
  const low = min(...pts.map((p) => p[1]));
  const H = top - low;
  const inside = (a: number, b: number): V[] => pts.filter((p) => p[1] >= a && p[1] <= b);
  const out = (a: number, b: number): V => inside(a, b).reduce((p, q) => (q[2] > p[2] ? q : p));
  const inn = (a: number, b: number): V => inside(a, b).reduce((p, q) => (q[2] < p[2] ? q : p));
  const [brow, root, tip] = [out(0.016, 0.042), inn(-0.006, 0.02), out(-0.052, -0.02)];
  const base = inn(-0.066, -0.046);
  const [upper, lower] = [out(-0.0785, -0.066), out(-0.095, -0.081)];
  const fold = inn(-0.108, -0.092);
  const chin = out(-0.13, -0.104);
  const line = (y: number): number => tip[2] + ((chin[2] - tip[2]) * (y - tip[1])) / (chin[1] - tip[1]);
  const down = (p: V): number => (top - p[1]) / H;
  const r = (v: number): number => Math.round(v * 1000) / 1000;
  return { eyes: r((top - EYE.y) / H), brow: r(down(brow)), noseBase: r(down(base)), mouth: r((top + 0.08) / H), headLength: r((max(brow[2], root[2]) - min(...all)) / H), noseOut: r((tip[2] - base[2]) / H), rootIn: r((brow[2] - root[2]) / H), upperLipBehindLine: r((line(upper[1]) - upper[2]) / H), lowerLipBehindLine: r((line(lower[1]) - lower[2]) / H), foldIn: r((min(lower[2], chin[2]) - fold[2]) / H), chinVsBrow: r((chin[2] - brow[2]) / H), baseVsBrow: r((base[2] - brow[2]) / H) };
}
export const FACES = { mags: fitted(MAGS), teo: fitted(TEO) };

const SALF: Face = { w: 1.0, jaw: 0.75, chin: 0.6, nose: 1.12, noseW: 1.2, cheek: 1.05, age: 1.8, lip: 0.7, lids: -0.16, brow: 1.1, skin: '#d0a183', hair: '#dedad2', iris: '#5d7f96', lipTone: [0.36, 0.13, 0.11], stubble: 0, arch: 0.7, smile: 0.35, smirk: 0.15, beard: 1, under: [0.36, 0.31, 0.27] };
/** Nineteen years on the 14. Still wears the cap. */
export const sal = (): Rig => human({
  face: SALF, frame: { hips: 0.84, arm: 0.265, fore: 0.245, sx: 0.182, thigh: 0.39, lx: 0.092, neck: 0.495 }, fat: 1.12,
  pants: '#3b3f4a', cuff: 0.09, boots: ['#2a2624', '#141312', '#4a4642', 0.17], sleeve: { color: '#3d5566', stuff: CLOTH, fat: 1.08 }, gloves: { color: '#4a4038', tips: true },
  mods: { legR: { shell: '#7d7466', frame: '#5b626c', light: '#ffb347' } },
  dress: (b, q) => {
    loftShirt(b, '#b9ad96', 0.88);
    jacket(b, q, '#3d5566', '#2e4250');
    b.put('torso', rbox(0.05, 0.02, 0.006, 0.003), '#d9b45a', CHROME, { x: 0.095, y: 0.31, z: 0.148, ry: 0.25 });
    // a blanket from somebody who worried
    const wool: Cut[] = [[0.17, 0.32, 0.205, 0, -0.012, 3], [0.26, 0.312, 0.2, 0, -0.012, 3], [0.36, 0.288, 0.182, 0, -0.012, 2.9], [0.445, 0.215, 0.145, 0, -0.014, 2.5], [0.492, 0.112, 0.102, 0, -0.012, 2]];
    const o: Loft = { rows: 20, seg: 44, open: 0.62, caps: false, bend: (p, a) => { const w = 0.008 * sin(a * 9 + p[1] * 11) * ease(0.5, 0.2, p[1]); p[0] += sin(a) * w; p[2] += cos(a) * w; p[1] -= 0.02 * abs(sin(a)) * ease(0.3, 0.17, p[1]); } };
    b.put('torso', loft(wool, o), '#7c3b35', CLOTH).tint('torso', (_x, y, _z, c) => { if (sin(y * 150) > 0.72) toward(c, [0.42, 0.3, 0.2], 0.6); }).put('torso', loft(wool, { ...o, grow: -0.008, inside: true }), '#4d2522', CLOTH);
  },
  top: [crop('#d2cdc4'), peaked('#34495a', '#26343f', '#d9b45a'), beard('#d9d5cd', '#f2efe8', 0.062, 0.35)],
});

const INESF: Face = { w: 0.96, jaw: 0.45, chin: 0.6, nose: 0.95, noseW: 0.92, cheek: 1.0, age: 0.45, lip: 1.05, lids: -0.24, brow: 0.62, skin: '#dcae8f', hair: '#2b1b17', iris: '#4a3324', lipTone: [0.42, 0.11, 0.1], stubble: 0, arch: 0.35, smile: -0.05, smirk: 0.2 };
/** Reads everything twice. No upgrades, on purpose. */
export const ines = (): Rig => human({
  face: INESF, frame: { hips: 0.9, arm: 0.27, fore: 0.25, sx: 0.166, thigh: 0.42, lx: 0.082, neck: 0.495 }, fat: 0.98,
  pants: '#2b2d36', cuff: 0.09, boots: ['#3a2c28', '#1d1a18', '#3a2c28', 0.14], sleeve: { color: '#584374', stuff: CLOTH, fat: 0.94 },
  dress: (b, q) => { loftShirt(b, '#c9c4b8', 0.82); jacket(b, q, '#584374', '#453459'); },
  top: [bob('#2b1b17'), glasses('#26282d', null, 0.0265, 0.0205, 2.7), headset('#24272d', '#e14a7d')],
});
