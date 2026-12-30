// Plays one part of a chapter by itself, in the real game: talks to everybody, solves everything, fights everything, and checks the rules in CLAUDE.md.
// node tests/part.mjs <part> [first|last] [mags|teo] [WxH] [speed]     first/last: which answer it picks when there is a choice
import { boot } from './boot.mjs';
import { see } from './see.mjs';
import { bot } from './bot.mjs';
import fs from 'node:fs';
const [part, pickWhich = 'first', who = 'mags', size = '844x390', speed = '5'] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
// what earlier parts leave behind
const BEFORE = JSON.parse(fs.readFileSync(new URL('./before.json', import.meta.url), 'utf8'));
const seen = BEFORE[part] ?? [];
const dir = `/tmp/${part}`; fs.mkdirSync(dir, { recursive: true });
const { p, errs, end } = await boot(w, h, { 'eleventh.story': JSON.stringify({ who, at: part, kits: 3, seen, started: true, when: 1 }) }, +speed);
await p.exposeFunction('snap', async (n) => {
  await p.evaluate(() => { window.held = true; eleventh.app.clock.pause(); game.dev.draw = true; });
  await p.waitForTimeout(260);
  await p.screenshot({ path: `${dir}/${n}.png`, timeout: 60000 });
  await p.evaluate(() => { game.dev.draw = false; eleventh.app.clock.resume(); window.held = false; });
});
await p.evaluate(see);
const out = await p.evaluate(bot, { part, last: pickWhich === 'last' });
const s = await p.evaluate(() => window.seen);
await end();
fs.writeFileSync(`${dir}/${pickWhich}.json`, JSON.stringify(out, null, 1));
// how long a person would take: they read, look around and think
const n = out.n, minutes = (n.words / 200 + n.boxes * 0.8 / 60) + (n.walk * 1.8) / 60 + n.fight * 1.35 / 60 + n.panels * 1.5 + out.log.filter((l) => l.startsWith('breaker')).length * 0.6;
console.log(`${part} ${who} ${pickWhich}: ${out.err ? 'NOT OK ' + out.err : 'reached the end'}\n  level ${out.lvl}, about ${minutes.toFixed(0)} minutes for a person`, JSON.stringify(n), `\n  ${out.per.join(' | ')}\n  ${out.log.join(', ').slice(0, 700)}`);
console.log('  rules in CLAUDE.md:', s.bad.length ? 'BROKEN ' + JSON.stringify(s.bad, null, 1) : 'kept', 'looks at dialogue ' + s.talks, 'at enemies ' + s.foes, errs.slice(0, 3));
const ok = !out.err && !s.bad.length && !errs.length;
console.log(ok ? `PASS ${part}` : `NOT OK ${part}`);
process.exitCode = ok ? 0 : 1;
