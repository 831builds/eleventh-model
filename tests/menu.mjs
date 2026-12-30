// The menu pages, save slots, level select, Unstuck, the talk camera and the two hounds.
import assert from 'node:assert/strict';
import { boot } from './boot.mjs';
const old = { who: 'mags', at: 'yard', kits: 2, seen: ['sal'], done: true, started: false };
const squad = { v: 1, xp: 10, lvl: 7, parts: { jack: [1, 1, 0, 0], kettle: [0, 0, 0, 0], patch: [0, 0, 0, 0] }, did: {}, wear: { jack: [], kettle: [], patch: [] }, rank: 0, top: 1 };
const { p, errs, end } = await boot(844, 390, { 'eleventh.story': JSON.stringify(old), 'eleventh.squad': JSON.stringify(squad) });
const shot = async (n) => { await p.evaluate(() => { game.dev.draw = true; }); await p.waitForTimeout(900); await p.screenshot({ path: `/tmp/m/${n}.png` }); await p.evaluate(() => { game.dev.draw = false; }); };
const click = (sel, text) => p.evaluate(([sel, text]) => { const q = [...document.querySelectorAll(sel)].filter((q) => q.offsetParent && (!text || q.textContent.includes(text))); if (!q.length) throw new Error(`no ${sel} ${text}`); q[0].click(); }, [sel, text]);
const ls = (k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), k);
const free = async () => { for (let i = 0; i < 400; i++) { if (await p.evaluate(() => { const S = eleventh.story; if (S.next) S.next(); return S.on && !!S.area && S.free && !S.busy; })) return; await p.waitForTimeout(60); } throw new Error('never free'); };
const pause = (t) => p.evaluate(() => eleventh.app.pause());
const text = (s) => p.evaluate((s) => document.querySelector(s)?.innerText.replace(/\n+/g, ' | '), s);
await shot('1-home'); console.log('home:', await text('.side'));
await click('.fight', 'Practice arena'); await shot('2-arena'); await click('button', 'Back');
await click('.fight', 'Settings'); await shot('3-settings'); await click('button', 'Back');
// a new game goes into a slot of its own
await click('.fight.new'); await p.waitForTimeout(300); await click('.pickers button', 'Teo'); await p.waitForTimeout(300);
assert.deepEqual(await ls('eleventh.story'), old); assert.equal((await ls('eleventh.story.2')).who, 'teo'); assert.equal(await p.evaluate(() => eleventh.story.saves.on), 2);
assert.equal((await ls('eleventh.squad')).lvl, 7); assert.equal(await p.evaluate(() => eleventh.story.saves.level(2)), 1);
await p.evaluate(() => eleventh.app.menu()); console.log('slot 2 going:', await text('.side')); await shot('4-home2');
await click('.fight.load'); await shot('5-saves'); console.log('saves:', await text('.side')); await click('button', 'Back');
// level select touches nothing
const before = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /story|squad|slot/.test(k)).sort()));
await click('.fight.pick'); await shot('6-levels'); console.log('levels:', await text('.side'));
for (const [i, at] of ['yard', 'drain', 'gate', 'door', 'won'].entries()) {
  await p.evaluate((i) => document.querySelectorAll('.fight.level')[i].click(), i); if (!i) await p.waitForTimeout(1500); await free();
  const s = await p.evaluate(() => { const S = eleventh.story; return { at: S.save.at, kits: S.save.kits, pos: S.cell(S.me) }; }); assert.equal(s.at, at); console.log('level', JSON.stringify(s));
  // stuck inside a wall, then unstuck
  await p.evaluate(() => { const S = eleventh.story; S.me.pos.set(0, 0, 0); }); await pause(); if (i === 1) await shot('7-pause'); await click('.panel button', 'Unstuck'); if (i === 1) await shot('8-unstuck'); await click('.panel button', 'Put me back'); await p.waitForTimeout(100);
  assert(await p.evaluate(() => { const S = eleventh.story, c = S.cell(S.me), q = S.cell(S.pal); return S.area.grid.passable(c.c, c.r) && S.area.grid.passable(q.c, q.r); }), 'back on the floor');
  await p.evaluate(() => eleventh.app.menu()); assert.match(await text('.side'), /Level select/);
}
// the part starts again, also from the middle of a scene and from a fight
await click('.fight.level', 'sluice'); await free(); await p.evaluate(() => { const S = eleventh.story; S.area.grid.block('R').c = 10; S.me.place(16, 0, 16); }); await p.waitForTimeout(1700);
const dogs = await p.evaluate(() => { const S = eleventh.story; return S.beasts.map((r) => { const T = eleventh.three; r.root.updateMatrixWorld(true); const b = [1e9, -1e9, 1e9, -1e9]; r.root.traverse((o) => { if (!o.geometry) return; o.geometry.computeBoundingBox(); const q = o.geometry.boundingBox; for (const x of [q.min.x, q.max.x]) for (const y of [q.min.y, q.max.y]) for (const z of [q.min.z, q.max.z]) { const v = new T.Vector3(x, y, z).applyMatrix4(o.matrixWorld); b[0] = Math.min(b[0], v.x); b[1] = Math.max(b[1], v.x); b[2] = Math.min(b[2], v.z); b[3] = Math.max(b[3], v.z); } }); return b.map((v) => +v.toFixed(2)); }); });
console.log('hounds, tunnel floor is x 15 to 17:', JSON.stringify(dogs)); assert.equal(dogs.length, 2); for (const d of dogs) assert(d[0] > 15 && d[1] < 17); assert(dogs[1][3] < dogs[0][2] + 0.3, 'not inside each other');
await shot('9-hounds-a'); for (let i = 0; i < 50 && !(await p.evaluate(() => /There.s two/.test(document.querySelector('.chat').textContent))); i++) await p.waitForTimeout(100); await p.waitForTimeout(1500); await shot('9-hounds-b');
await pause(); await click('.panel button', 'Unstuck'); await click('.panel button', 'Start this part again'); await p.waitForTimeout(300); await free();
console.log('again', JSON.stringify(await p.evaluate(() => { const S = eleventh.story; return [S.save.at, S.cell(S.me), S.area.grid.block('R').c, S.beasts.length]; })));
await p.evaluate(() => { const S = eleventh.story; S.me.place(16, 0, 16); }); for (let i = 0; i < 300 && !(await p.evaluate(() => !!game.fight)); i++) { await p.evaluate(() => eleventh.story.next?.()); await p.waitForTimeout(60); }
await p.waitForTimeout(1200); console.log('fight squad', await p.evaluate(() => JSON.stringify(game.fight.s.units.map((u) => [u.id, u.max])))); await p.evaluate(() => { window.f1 = game.fight; }); await pause(); await click('.panel button', 'Unstuck'); await shot('10-unstuck-fight'); await click('.panel button', 'Start this fight again'); await p.waitForTimeout(1200); assert(await p.evaluate(() => game.fight && game.fight !== f1), 'a new try');
await pause(); await click('.panel button', 'Unstuck'); await click('.panel button', 'Start this part again'); await p.waitForTimeout(300); await free(); assert(await p.evaluate(() => !game.fight && eleventh.story.area.group.visible));
const after = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /story|squad|slot/.test(k)).sort())); assert.equal(after, before, 'level select left the saves alone');
// keep it
await pause(); await click('.panel button', 'Keep in a save slot'); console.log(await text('.panel .row')); assert.equal((await ls('eleventh.story.3')).at, 'gate'); assert.equal((await ls('eleventh.squad.3')).lvl, 1); assert.equal((await ls('eleventh.story.2')).at, 'yard');
await click('.panel button', 'Main menu'); await click('.panel:last-child button', 'Main menu'); await click('button', 'Back'); console.log('home now:', await text('.side'));
// the talk camera: everywhere two people can stand, both can be seen (checked against the real shapes)
await click('.fight.go'); await free();
const cam = async (where) => p.evaluate(() => {
  const S = eleventh.story, T = eleventh.three, g = S.area.grid, cells = [], bad = []; let n = 0;
  for (let r = 0; r < g.h; r++) for (let c = 0; c < g.w; c++) if (g.passable(c, r)) cells.push({ c, r });
  const save = [S.me.pos.clone(), S.pal.pos.clone(), S.beasts];
  for (const a of cells) for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const b = { c: a.c + x, r: a.r + y }; if (!g.passable(b.c, b.r)) continue; n++;
    S.me.pos.set(a.c * 2, g.height(a.c * 2, a.r * 2), a.r * 2); S.pal.pos.set(b.c * 2, g.height(b.c * 2, b.r * 2), b.r * 2);
    const m = [a.c + b.c, a.r + b.r]; const all = [S.me, S.pal].map((w) => ({ x: w.pos.x, y: w.pos.y, z: w.pos.z, h: 1.5, own: true }));
    S.frameUp(all, [m[0], S.me.pos.y + 0.85, m[1]], 4); const e = S.watch.pos, i = S.area.grid;
    for (const w of [S.me, S.pal]) { let hit = false; const h = [w.pos.x, w.pos.y + 1.5, w.pos.z]; for (let k = 0; k < 1; k += 0.01) { const q = h.map((v, j) => e[j] + (v - e[j]) * k), c = i.of(q[0], q[2]); if (i.kind(c.c, c.r) === 'wall' && q[1] < S.area.top(c.c, c.r)) hit = true; } if (hit) bad.push([a, b]); }
  }
  S.me.pos.copy(save[0]); S.pal.pos.copy(save[1]); S.watch = null; return { n, bad: bad.length, first: bad[0] };
});
console.log('drain talks', JSON.stringify(await cam()));
await p.evaluate(() => { const S = eleventh.story; S.latched = true; S.me.place(4, 0, 28, Math.PI); S.pal.place(6, 0, 28, Math.PI); S.log.send({ k: 'read', id: 'L', w: 0 }); }); await p.waitForTimeout(1800); await shot('11-locker');
for (let i = 0; i < 4; i++) { await p.evaluate(() => eleventh.story.next?.()); await p.waitForTimeout(300); } console.log(await text('.chat')); await shot('12-locker');
await p.evaluate(() => eleventh.app.menu()); await click('.fight.pick'); await click('.fight.level', 'pump'); await p.waitForTimeout(1500); await free(); console.log('yard talks', JSON.stringify(await cam()));
console.log(errs.length ? errs : 'menu ok'); await end(); process.exit(errs.length ? 1 : 0);
