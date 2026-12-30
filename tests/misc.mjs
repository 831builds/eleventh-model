import assert from 'node:assert/strict';
import { boot } from './boot.mjs';
const { p, errs, end } = await boot(844, 390, { 'eleventh.story': JSON.stringify({ who: 'mags', at: 'gate', kits: 1, seen: [], started: true }) });
const cdp = await p.context().newCDPSession(p);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) });
const pos = () => p.evaluate(() => { const q = eleventh.story.me.pos; return [q.x, q.z].map((v) => +v.toFixed(1)); });
await p.evaluate(() => { game.dev.draw = false; });
await p.locator('.fight.tale').click(); await p.waitForTimeout(2500);
const a = await pos();
await touch('touchStart', [[150, 260]]); await touch('touchMove', [[150, 200]]); await p.waitForTimeout(400); await touch('touchMove', [[90, 260]]); await p.waitForTimeout(700); await touch('touchEnd', []);
const b = await pos(); console.log('thumb walk', a, b); assert(b[0] < a[0] - 1);
await p.waitForTimeout(400); assert.deepEqual(await pos(), b, 'stops');
// pause, then turned phone
await p.locator('.tale-ui .pause').click(); console.log((await p.locator('.box').innerText()).slice(0, 60)); await p.getByText('Keep going').click();
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500);
await p.getByText("won't turn").click(); await p.waitForTimeout(300); if (await p.getByText('Keep going').count()) await p.getByText('Keep going').click();
const c = await pos(); // rotated: screen right (+x) is down the phone
await touch('touchStart', [[120, 150]]); await touch('touchMove', [[120, 230]]); await p.waitForTimeout(700); await touch('touchEnd', []);
const d = await pos(); console.log('turned', c, d); assert(d[0] > c[0] + 1);
await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(400); if (await p.getByText('Keep going').count()) await p.getByText('Keep going').click();
// lose a fight, try again, leave to the menu, come back
await p.evaluate(() => { eleventh.story.fight('pair', 'MAGS', 'x').catch(() => {}); });
await p.waitForTimeout(1500);
await p.evaluate(() => { for (const u of game.fight.s.units) if (u.side === 'squad') u.hp = 1; });
for (let i = 0; i < 200 && !(await p.getByText('Try again').count()); i++) { await p.evaluate(() => { const f = game.fight; f.skip?.(); f.auto = () => 'miss'; const e = [...document.querySelectorAll('.act')][0]; e?.click(); }); await p.waitForTimeout(200); }
await p.getByText('Try again').click(); await p.waitForTimeout(1200); console.log('retry foes', await p.evaluate(() => [game.fight.s.units.length, eleventh.app.stage.drainSet.visible, game.fight.s.kits]));
await p.locator('.hud .pause').click(); await p.getByText('Main menu').click(); await p.locator('.panel').last().getByText('Main menu').click(); await p.waitForTimeout(500);
console.log('menu', (await p.locator('.fight.tale').innerText()).replace('\n', ' | '), await p.evaluate(() => [eleventh.story.on, eleventh.app.stage.yardSet.visible]));
await p.locator('.fight.tale').click(); await p.waitForTimeout(2200); console.log('back at', await pos());
await p.evaluate(() => { game.dev.draw = true; }); await p.waitForTimeout(1200);
console.log(await p.evaluate(() => { const i = eleventh.app.stage.renderer.info; return [i.render.calls, i.render.triangles, i.memory.geometries]; }));
console.log('misc ok', errs); await end();
