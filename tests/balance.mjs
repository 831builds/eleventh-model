// Plays whole fights by itself, fast, at three levels of skill. node tests/balance.mjs <fight,fight> [fights each] [hard,medium,easy] [level]
import { boot } from './boot.mjs';
const [names = 'first,pair,boltz', many = '4', hards = 'medium', lvl = '0', skills = 'new,average,good'] = process.argv.slice(2);
export const FIGHTS = { first: [['hound'], 1], pair: [['hound', 'hound'], 2], boltz: [['boltz'], 3], lockjaw: [['hound', 'lockjaw', 'hound'], 4], tallyman: [['tallyman'], 6] };
const SKILL = { new: { ring: [0.1, 0.65], guard: [0.1, 0.5] }, average: { ring: [0.25, 0.85], guard: [0.3, 0.75] }, good: { ring: [0.5, 0.95], guard: [0.6, 0.92] } };
const jobs = [];
for (const h of hards.split(',')) for (const n of names.split(',')) for (const s of skills.split(',')) jobs.push({ h, n, s });
const rows = [];
const work = async () => {
  const { p, errs, end } = await boot(640, 320, {}, 7);
  await p.evaluate(() => { game.dev.draw = false; });
  for (let j; (j = jobs.shift());) {
    // a chapter fight is written as its enemies and the level a squad has by then: badge+tagger+hound@7
    const [foes, level, tier] = FIGHTS[j.n] ?? [j.n.split('@')[0].split('+'), +j.n.split('@')[1] || +lvl || 4, +j.n.split('@')[1] || 1];
    const r = await p.evaluate(async ({ foes, level, tier, many, hard, skill }) => {
      const E = eleventh, wait = (ms) => new Promise((r) => setTimeout(r, ms)), all = [];
      const pick = ([a, b], [x, y, z]) => { const r = Math.random(); return r < a ? x : r < b ? y : z; };
      for (let i = 0; i < many; i++) {
        E.app.prefs.hard = hard; E.lend(level); E.app.begin(); E.walls = null;
        E.app.fight({ id: 'pair', name: 'b', foes, blurb: '', bpm: 120, music: 'clock', place: 'yard', level: 1, tier }, { kits: 2, plain: true, teach: false, head: 'x', after: { who: 'MAGS', text: 'x' }, done: () => {} });
        while (!game.fight || game.fight === window.lastF) await wait(20);
        const f = (window.lastF = game.fight); f.auto = () => pick(skill.ring, ['perfect', 'good', 'miss']);
        const t0 = f.t; let guard = 0;
        while (!f.s.over && guard++ < 60000) {
          f.skip?.();
          if (f.choosing && f.choice) { const free = f.s.units.filter((u) => u.side === 'squad' && u.hp > 0 && !u.acted); const c = E.sim.bot(f.s, free[0].id); f.sel = c.unit; f.choice(c); f.choice = null; await wait(10); continue; }
          if (f.guardFor && f.sched) for (const x of f.sched) if (!x.sent && x.t - f.t < 0.12) { x.sent = 1; const w = pick(skill.guard, ['parry', 'dodge', '']); if (w) f.guardFor(x.k === 'wave' || x.k === 'grab' || x.k === 'stomp' ? 'dodge' : w, x.k === 'wave' ? x.t - 0.2 : x.t - 0.04); }
          await wait(4);
        }
        const us = f.s.units.filter((u) => u.side === 'squad');
        all.push({ won: f.s.over === 'won', rounds: f.s.round, left: us.reduce((a, u) => a + u.hp / u.max, 0) / us.length, down: us.filter((u) => u.hp <= 0).length, kits: 2 - f.s.kits, sec: f.t - t0 });
        await wait(300); E.app.out?.();
      }
      const avg = (k) => all.reduce((a, r) => a + r[k], 0) / all.length;
      return { won: `${Math.round(avg('won') * 100)}%`, rounds: +avg('rounds').toFixed(1), 'health left': `${Math.round(avg('left') * 100)}%`, 'robots down': +avg('down').toFixed(1), minutes: +(avg('sec') / 60).toFixed(1) };
    }, { foes, level, tier, many: +many, hard: j.h, skill: SKILL[j.s] });
    rows.push({ fight: j.n, difficulty: j.h, player: j.s, ...r });
  }
  if (errs.length) console.log(errs.slice(0, 2));
  await end();
};
await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, work));
rows.sort((a, b) => names.indexOf(a.fight) - names.indexOf(b.fight) || a.difficulty.localeCompare(b.difficulty) || Object.keys(SKILL).indexOf(a.player) - Object.keys(SKILL).indexOf(b.player));
console.table(rows);
