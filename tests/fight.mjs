// Every attack in the fight: the menu opens, each timing game can be hit perfectly and missed, and its effect happens.
// node tests/fight.mjs [games|balance]
import assert from 'node:assert/strict';
import { boot } from './boot.mjs';
const what = process.argv[2] ?? 'games';
const { p, errs, end } = await boot(844, 390);
await p.evaluate(() => { game.dev.draw = false; });
const start = (def, lvl) => p.evaluate(([def, lvl]) => { const E = eleventh; E.lend(lvl); E.app.begin(); E.walls = null; window.over = null; E.app.fight({ blurb: '', bpm: 120, music: 'clock', place: 'yard', level: 1, ...def }, { kits: 3, plain: true, teach: false, head: 'x', after: { who: 'MAGS', text: 'x' }, done: () => {} }); }, [def, lvl]);
if (what === 'games') {
  await start({ id: 'pair', name: 'test', foes: ['hound', 'hound'] }, 5);
  await p.waitForFunction(() => window.game.fight?.choosing || document.querySelector('.talk:not(.hide)'), null, { timeout: 20000 });
  const out = await p.evaluate(async () => {
    const f = game.fight, wait = (ms) => new Promise((r) => setTimeout(r, ms)), res = [];
    while (!f.choosing) { f.skip?.(); await wait(50); }
    const foe = f.s.units.find((u) => u.id === 'foe0');
    for (const u of f.s.units.filter((u) => u.side === 'squad')) for (const kind of ['basic', 's0', 's1', 's2']) for (const off of [0, 0.3]) {
      for (const e of f.s.units) { e.acted = false; if (e.side === 'foe') Object.assign(e, { hp: 9000, max: 9000, status: {}, immune: {}, hot: 5, strain: 0, stalled: false }); else Object.assign(e, { hp: Math.round(e.max * (e.id === 'jack' ? 0.4 : 0.8)), status: {}, shield: 0 }); }
      f.s.compute = 9; f.target = 'foe0';
      const before = { hp: foe.hp, jack: f.s.units[0].hp };
      const done = f.perform({ unit: u.id, kind, target: 'foe0' }, false);
      let g = null;
      for (let i = 0; i < 400 && !(g = f.game); i++) await wait(5);
      const b = g.best(), id = g.id;
      // press exactly on time, or off by `off`
      if (b.taps) for (const t of b.taps) { while (f.t < t + off - 0.004 && g.over === null) await new Promise((r) => requestAnimationFrame(r)); if (g.over === null) g.tap(off ? f.t : t); }
      else if (b.up) { while (f.t < b.down) await wait(4); g.down(b.down); while (f.t < b.up + off) await wait(4); g.up(b.up + off); }
      else if (b.boil) { let on = false; while (g.over === null) { const w = off ? false : b.boil(); if (w !== on) { on = w; on ? g.down() : g.up(); } await wait(4); } }
      else if (b.slot) { while (f.t < b.slot[0]) await wait(4); if (!off) g.down(f.t, b.slot[1](), f.hud.size.h - 20); }
      await done;
      res.push({ who: u.id, atk: kind === 'basic' ? 'basic' : u.skills[+kind[1]].id, game: id, off, grade: g.grade, hurt: before.hp - foe.hp, status: Object.keys(foe.status).join() + (foe.hot !== 5 ? ` hot${foe.hot}` : ''), ours: f.s.units.filter((e) => e.side === 'squad').map((e) => (e.shield ? 'S' : '') + (e.status.power ? 'P' : '')).join('') + (f.s.units[0].hp > before.jack ? ' mend' : '') });
    }
    return res;
  });
  console.table(out);
  const seen = new Map();
  for (const r of out) { if (!r.off) { assert.equal(r.grade, 'perfect', `${r.who} ${r.atk}: on time is perfect`); assert(!seen.has(r.game) , `${r.atk} shares its game with ${seen.get(r.game)}`); seen.set(r.game, r.atk); } else assert.notEqual(r.grade, 'perfect', `${r.who} ${r.atk}: late is not perfect`); }
  const did = { clamp: 'lock', pry: 'throttle', tag: 'mark', ghost: 'hallucinate', jolt: 'slow' };
  for (const [a, st] of Object.entries(did)) assert(out.find((r) => r.atk === a && !r.off).status.includes(st), `${a} leaves ${st}`);
  assert.equal(seen.size, 16, 'sixteen attacks, sixteen games');
  console.log('games ok', errs.slice(0, 3));
} else {
  // a robot plays whole fights with a given skill, on a clock that runs fast
  console.log('see tests/balance.mjs');
}
assert.equal(errs.length, 0, errs[0]);
await end();
