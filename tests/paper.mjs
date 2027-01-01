// Plays every chapter map on paper: no graphics, a few seconds. node tests/paper.mjs [part] [--search]
// Checks that every place in the script exists and can be reached, that fences and boxes can be solved and never lock you in, and that lines fit the text box.
import { rolldown } from 'rolldown';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
const [only = '', search] = process.argv.slice(2);
const stub = { name: 'stub', resolveId: (id) => (/(engine|cast|props3?|pumphall|tower|arenas|Walker|Story|firebase|Area)$/.test(id) || id === 'three' ? `\0stub` : null), load: (id) => (id === '\0stub' ? { code: 'const f = new Proxy(function(){}, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : f), apply: () => f, construct: () => f }); export const $ = f, btn = f, cyl = f, E = f, glow = f, halo = f, PAINT = f, PropBuilder = f, rbox = f, ring = f, STEEL = f, CAST = f, PROPS = f, Walker = f; export default f; export { f as ball, f as CERAMIC, f as BoxGeometry, f as MeshBasicMaterial, f as Group, f as PointLight, f as faces, f as skyTop, f as waiting, f as grip, f as screen, f as folk, f as lift, f as cab, f as studioSet }; export const hall = () => ({ group: {}, heat: [0, 0, 0], flow: [0, 0, 0], spin: [0, 0, 0], park() {}, tick() {} }), film = () => ({ frames: [], marks: [] }); export const TOP_Y = 17.5, climbAt = () => [0, 0];', moduleSideEffects: false } : null) };
const out = `node_modules/.paper-${process.pid}.mjs`;
fs.writeFileSync(`src/.paper-${process.pid}.ts`, "export * from './chapters'; export { Grid } from './Grid'; export { YARD, DRAIN } from './maps'; export { DRESS } from './dressing';");
const b = await rolldown({ input: `src/.paper-${process.pid}.ts`, plugins: [stub], external: [], shimMissingExports: true, logLevel: 'silent' });
await b.write({ file: out, format: 'esm' }); await b.close(); fs.rmSync(`src/.paper-${process.pid}.ts`);
const { PARTS: BUILT, DRAFTS, Grid, YARD, DRAIN, DRESS } = await import(pathToFileURL(out).href); fs.rmSync(out);
const PARTS = [...BUILT, ...DRAFTS];
let bad = 0;
const no = (part, s) => { bad++; console.log(`  NOT OK ${part}: ${s}`); };
/** Runs a part's script with a stand-in for the game, and writes down what it asks for. */
async function script(def, yes) {
  const got = { breakers: {}, fences: '', gates: [], doors: [], boxes: {}, spots: [], prowl: [], fights: [], lines: 0, words: 0, panels: 0, zones: [], stood: '' };
  const flags = new Set(), handlers = [];
  const say = async (l) => { for (const [, t] of l) { got.lines++; got.words += t.split(/\s+/).length; if (t.length > 235) no(def.id, `line too long (${t.length}): ${t.slice(0, 50)}`); } };
  const t = {
    def, s: { dark: { classList: { add() {}, remove() {} } }, wait: async () => {}, shared: false, flashHint() {}, show() {}, save: { who: 'mags', seen: [], kits: 1 }, human: false, scene() {}, look() {}, beside() {}, duo: () => [], now: 0, me: { pos: { x: 0, y: 0, z: 0, distanceTo: () => 0 } }, pal: { pos: { x: 0, y: 0, z: 0 } }, whose: () => ({ face() {}, gesture() {}, place() {}, pos: { x: 0, y: 0, z: 0, set() {} }, rig: { bones: new Map() } }), talk: (l) => say(l), put() {}, follow() {}, trail: [], frameUp() {}, weather() {}, area: { group: { add() {}, remove() {} }, raise() {} } }, cells: 9, kits: 1, hunted: 0, people: new Map(),
    has: (f) => flags.has(f), set: (f) => flags.add(f), kit() {}, pay: () => true, open: async () => {}, person(at) { got.stood += at; return { pos: { set() {} }, heading: 0 }; }, gone() {}, dog(at) { got.stood += at; }, wreck(at) { got.stood += at; }, robot: () => ({ root: {} }), live: () => true, door(id) { got.doors.push(id); },  move(_w, at) { got.stood += at; }, up: async () => {}, unlock: (g) => flags.add(`open:${g}`), dress() {}, flip() {}, goal: (_t, s) => { if (s) got.spots.push([s, 2.6]); },
    spot(at, _l, f, o = {}) { got.spots.push([at, o.reach ?? 2.6, o.x ?? 0, o.z ?? 0]); handlers.push([o.id ?? at, f, o]); }, look(at, _l, l, o = {}) { got.spots.push([at, o.reach ?? 2.6]); handlers.push([o.id ?? at, async () => { await say(typeof l === 'function' ? l() : l); o.then?.(); }, o]); },
    zone(id, hit, f) { got.zones.push(hit); handlers.push([id, f, {}, 1]); }, zoneAt(id, at, f, near = 1) { got.spots.push([at, near * 2 + 0.1]); handlers.push([id, f, {}, 1]); },
    stroll: (_i, l, h) => { got.walks = (got.walks ?? 0) + 1; got.zones.push(h); void say(l); }, overhear: (_i, at, l) => { got.spots.push([at, 6]); void say(l); }, finish: async () => {}, off: async () => {}, apart: async () => {}, caption: async () => {}, seat: async () => {}, rise() {}, gone4now() {}, shot: (l) => say(l), every() {}, leaving: [], grid: new Grid(def.map),
    say, first: say, choose: async (id, _a, o) => { if (/^buy/.test(id)) return 1; return yes ? 0 : o.length - 1; }, fight: async (id, o) => { got.fights.push([id, o.foes]); if (o.before) await say(o.before); await say([[o.who, o.text]]); },
    prowl(id, way, foes, o, after) { got.prowl.push(way); handlers.push([id, async () => { await t.fight(id, { ...o, foes }); flags.add(id); await after?.(); }, {}, 1]); },
    fence(l) { got.fences += l; }, spans(l) { got.fences += l; }, ice(w, d) { got.fences += w + d; }, breaker(at, f, o = {}) { got.breakers[at] = f; got.spots.push([at, 2.6]); if (o.then) handlers.push([at, o.then, {}]); }, gate(p, g) { got.gates.push([p, g]); flags.add(`gate:${def.id}:${g}`); }, box(id, back) { got.boxes[id] = back; }, panel: async () => { got.panels++; return true; },
    async until(done) { // touch everything until nothing new happens
      const used = new Map();
      for (let i = 0; i < 60 && !done(); i++) for (const [id, f, o, one] of handlers) { if (done()) break; if (o.when && !o.when()) continue; const n = used.get(id) ?? 0; if (n >= (one ? 1 : 6)) continue; used.set(id, n + 1); await f({}); }
      if (!done()) no(def.id, 'the script never reaches its end');
    },
  };
  try { await def.play(t); } catch (e) { no(def.id, `script broke: ${e.stack?.split('\n').slice(0, 3).join(' ')}`); }
  got.flags = flags;
  return got;
}
const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** Every state of the fences you can get into on foot, and how. */
function solve(def, br, fences, open, goal) {
  const g = new Grid(def.map);
  for (const o of open) g.opened.add(o);
  const start = g.cell('S'), L = [...fences];
  const base = new Set(g.opened);
  const flood = (c, mask) => { g.opened.clear(); for (const o of base) g.opened.add(o); L.forEach((f, i) => { if (mask >> i & 1) g.opened.add(f); }); const seen = new Set([c.r * 99 + c.c]), q = [c]; for (const p of q) for (const [a, d] of D) { const n = { c: p.c + a, r: p.r + d }, k = n.r * 99 + n.c; if (!seen.has(k) && g.step(p, n)) { seen.add(k); q.push(n); } } return { seen, q }; };
  const near = (seen, at, reach = 2.6, dx = 0, dz = 0) => { const p = g.at(at); for (const k of seen) { const r = Math.floor(k / 99), c = k % 99; if (Math.hypot(c * 2 - p.x - dx, r * 2 - p.z - dz) < reach) return { c, r }; } return null; };
  const nodes = new Map(), key = (f, m) => `${Math.min(...f.seen)}|${m}`;
  const f0 = flood(start, 0), k0 = key(f0, 0); nodes.set(k0, { f: f0, m: 0, d: 0, by: '', to: [] });
  const q = [k0];
  for (const k of q) { const n = nodes.get(k); for (const [at, flips] of Object.entries(br)) { const c = near(n.f.seen, at); if (!c) continue; let m = n.m; for (const ch of flips) m ^= 1 << L.indexOf(ch); const f = flood(c, m), kk = key(f, m); n.to.push(kk); if (!nodes.has(kk)) { nodes.set(kk, { f, m, d: n.d + 1, by: n.by + at, to: [] }); q.push(kk); } } }
  const all = new Set(); for (const n of nodes.values()) for (const c of n.f.seen) all.add(c);
  const wins = [...nodes].filter(([, n]) => goal(n.f.seen, near)).sort((a, b) => a[1].d - b[1].d);
  // could you ever get stuck?
  const ok = new Set(wins.map(([k]) => k)); for (let more = true; more;) { more = false; for (const [k, n] of nodes) if (!ok.has(k) && n.to.some((x) => ok.has(x))) { ok.add(k); more = true; } }
  return { all, near, win: wins[0]?.[1], stuck: nodes.size - ok.size, nodes: nodes.size };
}
// the prologue: its props may not stand on anything, in front of anything, or cut a place off
for (const [id, map] of [['yard', YARD], ['drain', DRAIN]]) {
  const more = DRESS[id].more ?? [], bare = new Grid({ ...map }), g = new Grid({ ...map, more });
  for (const q of [bare, g]) { q.high = true; for (const c of map.gates ?? '') q.opened.add(c); }
  for (const [what, c, r, o] of more) if (!o?.flat) { if (map.rows[r]?.[c] !== '.') no(id, `${what} at ${c},${r} stands on ${map.rows[r]?.[c]}`); for (const [a, d] of D.filter(([, d]) => d < 1)) { const ch = map.rows[r + d]?.[c + a]; if (/[A-Za-z]/.test(ch) && (map.solid ?? '').includes(ch)) no(id, `${what} at ${c},${r} is in the way of ${ch}`); } }
  const all = (q) => { const l = [q.cell('S')], n = new Set([l[0].r * 99 + l[0].c]); for (const p of l) for (const [a, d] of D) { const m = { c: p.c + a, r: p.r + d }, k = m.r * 99 + m.c; if (!n.has(k) && q.step(p, m)) { n.add(k); l.push(m); } } return n; };
  const was = all(bare), now = all(g); const lost = [...was].filter((k) => !now.has(k) && !g.taken(k % 99, Math.floor(k / 99))); if (lost.length) no(id, `cut off: ${lost.map((k) => `${k % 99},${Math.floor(k / 99)}`).join(' ')}`);
  console.log(`${id}: ${more.length} props, ${now.size} squares to walk on`);
}
const sum = {};
for (const def of PARTS.filter((p) => !only || only.startsWith('--') || p.id === only)) {
  const got = await script(def, true), other = await script(def, false);
  const rows = def.map.rows, w = rows[0].length;
  rows.forEach((r, i) => { if (r.length !== w) no(def.id, `row ${i} is ${r.length} wide, not ${w}`); });
  for (const ch of (def.map.solid ?? '')) if (!rows.some((r) => r.includes(ch))) no(def.id, `solid ${ch} is not on the map`);
  for (const ch of Object.keys(def.props ?? {})) if (!rows.some((r) => r.includes(ch))) no(def.id, `prop ${ch} is not on the map`);
  // you can squeeze past people, but never past them to somewhere you should not be yet
  { const flood = (soft) => { const g = new Grid(def.map), who = Object.keys(def.people ?? {}).filter((ch) => !def.props?.[ch]); const ok = (c, r) => g.passable(c, r) || (soft && who.includes(def.map.rows[r]?.[c])); const q = [g.cell('S')], sn = new Set([q[0].r * 99 + q[0].c]); for (const a of q) for (const [x, y] of D) { const n = { c: a.c + x, r: a.r + y }, k = n.r * 99 + n.c; if (!sn.has(k) && ok(n.c, n.r)) { sn.add(k); q.push(n); } } return [...sn].filter((k) => g.passable(k % 99, Math.floor(k / 99))); }; const hard = flood(false), extra = flood(true).filter((k) => !hard.includes(k)); if (extra.length) no(def.id, `you can get past somebody to a place that is shut: ${extra.map((k) => `${k % 99},${Math.floor(k / 99)}`).join(" ")}`); }
  // nothing invisible in your way: every solid letter is a thing, or somebody who comes to stand there
  for (const ch of (def.map.solid ?? '')) if (!def.props?.[ch] && !def.people?.[ch] && !(def.map.blocks ?? []).some((b) => b.id === ch) && !(ch === 'v' && def.props?.V) && !got.breakers[ch] && !(got.stood + other.stood).includes(ch)) no(def.id, `solid ${ch} blocks the way, but there is nothing to see`);
  for (const [what, c, r, o] of def.map.more ?? []) for (let y = 0; y < (o?.h ?? 1); y++) for (let x = 0; x < (o?.w ?? 1); x++) if (!o?.flat && !(def.theme === 'town' ? '.,:_-' : '.').includes(def.map.rows[r + y]?.[c + x] ?? '#')) no(def.id, `${what} at ${c},${r} stands on ${def.map.rows[r + y]?.[c + x] ?? 'nothing'}`);
  { const n = new Set(); for (const [what, c, r, o] of def.map.more ?? []) if (!o?.flat) for (let y = 0; y < (o?.h ?? 1); y++) for (let x = 0; x < (o?.w ?? 1); x++) { const k = `${c + x},${r + y}`; if (n.has(k)) no(def.id, `two things at ${k}, one is ${what}`); n.add(k); } }
  // whoever stands at a named place stands on free ground, and nobody shares it
  { const g = new Grid(def.map), on = new Map(); for (const at of Object.keys(def.people ?? {}).filter((q) => def.map.marks?.[q])) { const c = g.cell(at), k = `${c.c},${c.r}`; if (!g.passable(c.c, c.r) && !g.taken(c.c, c.r) && !['seat'].includes(def.props?.[rows[c.r][c.c]])) no(def.id, `${at} stands in ${rows[c.r][c.c]} at ${k}`); if (g.taken(c.c, c.r)) no(def.id, `${at} stands in a prop at ${k}`); if (on.has(k)) no(def.id, `${at} and ${on.get(k)} share ${k}`); on.set(k, at); } }
  const plates = got.gates.map(([, g]) => g);
  // boxes first: can each one get onto a plate of its gate, with only the gates before it open?
  got.gates.forEach(([ps, gate], i) => {
    const g = new Grid(def.map); for (const f of [...got.fences, ...got.doors]) g.opened.add(f); plates.slice(0, i).forEach((p) => g.opened.add(p));
    { // every plate has to be on this side of its gate, and there may be only one of each
      const l = [g.cell('S')], sn = new Set([l[0].r * 99 + l[0].c]); for (const a of l) for (const [x, y] of D) { const n = { c: a.c + x, r: a.r + y }, k = n.r * 99 + n.c; if (!sn.has(k) && g.step(a, n)) { sn.add(k); l.push(n); } }
      for (const p of ps) { const c = g.cell(p); if (!sn.has(c.r * 99 + c.c)) no(def.id, `plate ${p} is behind its own gate ${gate}`); if (rows.join('').split(p).length > 2) no(def.id, `there are two plates ${p}`); }
      g.opened.add(gate); const G0 = g.cell(gate);
      for (const p of ps) for (const id of Object.keys(got.boxes)) { const h = g.cell(id); Object.assign(g.block(id), g.cell(p)); if (!g.path(g.cell('S'), G0)) no(def.id, `a box on plate ${p} blocks its own gate ${gate}`); Object.assign(g.block(id), h); }
      g.opened.delete(gate);
    }
    {
      let okBox = null;
      for (const id of Object.keys(got.boxes)) {
        const s0 = { ...g.cell(id) }, me0 = g.cell('S');
        const seen = new Set(), q = [{ b: s0, me: me0, n: 0 }];
        for (const s of q) {
          Object.assign(g.block(id), s.b);
          if (ps.split('').some((p) => { const c = g.cell(p); return c.c === s.b.c && c.r === s.b.r; })) { okBox = `${id} in ${s.n} pushes`; break; }
          const reach = new Set([s.me.r * 99 + s.me.c]), fl = [s.me]; for (const p of fl) for (const [a, d] of D) { const n = { c: p.c + a, r: p.r + d }, k = n.r * 99 + n.c; if (!reach.has(k) && g.step(p, n)) { reach.add(k); fl.push(n); } }
          for (const [a, d] of D) { const who = { c: s.b.c + a, r: s.b.r + d }; if (!reach.has(who.r * 99 + who.c)) continue; for (const k of [1, -1]) { Object.assign(g.block(id), s.b); const m = g.shove(id, who, a * k, d * k); if (!m) continue; const b = { c: g.block(id).c, r: g.block(id).r }, key = `${b.c},${b.r},${m.c},${m.r}`; if (!seen.has(key)) { seen.add(key); q.push({ b, me: m, n: s.n + 1 }); } } }
        }
        g.resetBlock(id);
        if (okBox) break;
      }
      if (ps.length > 2 && !okBox) no(def.id, `no box can reach a plate of gate ${gate}`); else console.log(`  ${def.id}: gate ${gate} ok, box ${okBox}`);
    }
  });
  const target = def.end;
  const r = solve(def, got.breakers, got.fences, [...got.doors, ...plates], (seen, near) => { const s = got.spots.find((q) => q[0] === target) ?? [target, 2.6]; return near(seen, target, s[1], s[2], s[3]); });
  if (plates.length) { const sp = got.spots.find((q) => q[0] === target) ?? [target, 2.6]; if (solve(def, got.breakers, got.fences, [...got.doors, ...plates.slice(0, -1)], (seen, near) => near(seen, target, sp[1], sp[2], sp[3])).win) no(def.id, `gate ${plates.at(-1)} can be walked around`); }
  if (!r.win) no(def.id, `can't reach ${target}`);
  if (r.stuck) no(def.id, `${r.stuck} of ${r.nodes} fence states lock you in`);
  for (const [at, reach, x, z] of [...got.spots, ...other.spots]) { let c; try { c = r.near(r.all, at, reach, x, z); } catch { no(def.id, `no place ${at} on the map`); continue; } if (!c) no(def.id, `${at} can't be reached`); }
  for (const way of got.prowl) { const g = new Grid(def.map); for (let i = 0; i < way.length; i++) { const a = g.at(way[i]), b = g.at(way[(i + 1) % way.length]); for (let k = 0; k <= 1; k += 0.05) for (const [dx, dz] of [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]]) { const q = g.of(a.x + (b.x - a.x) * k + dx, a.z + (b.z - a.z) * k + dz); if (['wall', 'void'].includes(g.kind(q.c, q.r)) || g.taken(q.c, q.r) || (def.map.solid ?? '').includes(rows[q.r][q.c]) || (def.map.gates ?? '').includes(rows[q.r][q.c])) { no(def.id, `patrol ${way} walks through ${rows[q.r][q.c]} at ${q.c},${q.r}`); k = 2; break; } } } }
  console.log(`${def.id}: ${got.lines} lines, ${got.words} words, ${got.fights.length} fights, ${got.panels} panels${got.fences ? `, fences: ${r.win?.by} (${r.nodes} states)` : ''}`);
  const s = (sum[def.chapter] ??= { lines: 0, words: 0, fights: 0, foes: 0, panels: 0 }); s.lines += got.lines; s.words += got.words; s.fights += got.fights.length; s.foes += got.fights.flatMap((f) => f[1]).length; s.panels += got.panels;
  if (search && got.fences) { // look for a better wiring
    const F = [...got.fences], keys = Object.keys(got.breakers), found = [];
    for (let i = 0, T = Date.now(); i < 200000 && Date.now() - T < 40000; i++) { const br = Object.fromEntries(keys.map((k) => [k, F.filter(() => Math.random() < 1.9 / F.length).join('')])); if (Object.values(br).some((v) => !v)) continue; const t = solve(def, br, got.fences, plates, (seen, near) => near(seen, target, got.spots.find((q) => q[0] === target)?.[1] ?? 2.6)); if (!t.win || t.stuck) continue; if ([...got.spots].some(([at, re, x, z]) => !t.near(t.all, at, re, x, z))) continue; found.push([t.win.d, new Set(t.win.by).size, t.win.by, JSON.stringify(br)]); }
    found.sort((a, b) => b[1] - a[1] || b[0] - a[0]); console.log(found.slice(0, 12).map((f) => f.join('  ')).join('\n'));
  }
}
console.log(JSON.stringify(sum));
console.log(bad ? `NOT OK: ${bad} problems` : 'PASS paper');
process.exitCode = bad ? 1 : 0;
