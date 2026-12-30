import { boot } from './boot.mjs';
import fs from 'node:fs';
fs.mkdirSync('/tmp/shots', { recursive: true });
const { p, errs, end } = await boot(844, 390, process.argv[2] ? { 'eleventh.story': JSON.stringify({ who: 'mags', at: process.argv[2], kits: 1, seen: [], started: true }) } : {});
const tag = process.argv[2] ?? 'new';
const shot = async (n) => { await p.screenshot({ path: `/tmp/shots/${tag}-${n}.png`, timeout: 60000 }); };
await shot('menu');
await p.evaluate(() => { game.dev.draw = false; });
await p.locator('.fight.tale').click();
await p.waitForTimeout(500);
if (!process.argv[2]) { await shot('pick'); await p.locator('.pickers button').first().click(); }
const paint = async (n) => { await p.evaluate(() => { eleventh.app.clock.pause(); game.dev.draw = true; }); await p.waitForTimeout(900); await shot(n); await p.evaluate(() => { game.dev.draw = false; eleventh.app.clock.resume(); }); };
await p.waitForTimeout(1700); await paint('a');
for (let i = 0; i < 3; i++) { await p.mouse.click(420, 200); await p.waitForTimeout(1700); if (i < 2) await paint('b' + i); }
for (let i = 0; i < 8; i++) { await p.mouse.click(420, 200); await p.waitForTimeout(400); }
await p.waitForTimeout(1500); await paint('c');
console.log(tag, errs.slice(0, 4));
await end();
