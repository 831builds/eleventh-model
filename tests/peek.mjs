// Hold a finger on every skill: a card says what it does, with a preview, and letting go uses nothing. A quick tap still works.
// node tests/peek.mjs [WxH]
import { boot } from './boot.mjs';
import fs from 'node:fs';
const [w, h] = (process.argv[2] ?? '844x390').split('x').map(Number);
const dir = '/tmp/peek'; fs.mkdirSync(dir, { recursive: true });
const { p, errs, end } = await boot(w, h);
const cdp = await p.context().newCDPSession(p);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
// an upright phone has to turn the game round first
if (h > w) { await p.evaluate(() => [...document.querySelectorAll('button')].find((b) => /Rotate the game/.test(b.textContent))?.click()); await p.waitForTimeout(400); }
let bad = 0; const no = (s) => { bad++; console.log('  NOT OK', s); };
await p.evaluate(() => { const E = eleventh; E.lend(6); E.app.begin(); E.walls = null; E.app.fight({ id: 'pair', name: 'b', foes: ['hound', 'hound'], blurb: '', bpm: 120, music: 'clock', place: 'yard', level: 1, tier: 1 }, { kits: 2, plain: true, teach: false, head: 'x', after: { who: 'MAGS', text: 'x' }, done: () => {} }); });
await p.waitForFunction(() => game.fight?.choosing && game.fight.choice, null, { timeout: 30000 });
const mid = async (i) => { const b = await p.evaluate((i) => { const r = document.querySelectorAll('.acts .act')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i); return b; };
const state = () => p.evaluate(() => ({ choosing: !!game.fight.choosing && !!game.fight.choice, compute: game.fight.s.compute, card: document.querySelector('.peek .hd b')?.textContent ?? '', open: [...document.querySelectorAll('.acts .act b')].map((b) => b.textContent).join('|') }));
const units = await p.evaluate(() => game.fight.s.units.filter((u) => u.side === 'squad').map((u) => [u.id, u.robot]));
for (const [id, robot] of units) {
  await p.evaluate((id) => { game.fight.sel = id; game.fight.hud.menu(game.fight.s, null); game.fight.hud.menu(game.fight.s, id); }, id);
  for (let i = -1; i < 3; i++) {
    if (i === 0) await p.evaluate(([id]) => { const h = game.fight.hud; h.open = id; h.menu(game.fight.s, id); }, [id]);
    const [x, y] = await mid(Math.max(0, i));
    const was = await state();
    await touch('touchStart', x, y); await p.waitForTimeout(700);
    const s = await state(); if (!s.card) no(`${robot} ${i}: no card`);
    const fit = await p.evaluate(() => { const c = document.querySelector('.peek'); if (!c) return ''; const r = c.getBoundingClientRect(), a = document.querySelector('.acts').getBoundingClientRect(), turned = document.querySelector('#app').classList.contains('turn'); return r.bottom > innerHeight || r.right > innerWidth || r.top < 0 ? `card runs off the screen ${Math.round(r.right)},${Math.round(r.bottom)}` : !turned && r.right > a.left ? 'card covers the buttons' : ''; });
    if (fit) no(`${robot} ${s.card}: ${fit}`);
    await p.waitForTimeout(500); await p.screenshot({ path: `${dir}/${robot}${i + 1}.png` });
    await p.waitForTimeout(600); await p.screenshot({ path: `${dir}/${robot}${i + 1}b.png` });
    // slide to the next one
    if (i === 0) { const [a, b] = await mid(1); await touch('touchMove', a, b); await p.waitForTimeout(120); const n = await state(); if (n.card === s.card || !n.card) no(`${robot}: sliding does not change the card`); await touch('touchEnd'); } else await touch('touchEnd');
    await p.waitForTimeout(150);
    const e = await state(); if (e.card) no(`${robot} ${s.card}: card stays`); if (!e.choosing || e.compute !== was.compute || e.open !== was.open) no(`${robot} ${s.card}: letting go did something`);
    console.log(`  ${robot}: ${s.card}`);
  }
}
// a quick tap still opens the skills
await p.evaluate((id) => { const h = game.fight.hud; h.open = null; h.menu(game.fight.s, id); }, units[0][0]);
{ const [x, y] = await mid(1); await touch('touchStart', x, y); await p.waitForTimeout(60); await touch('touchEnd'); await p.waitForTimeout(200); const s = await state(); if (!/Back/.test(s.open)) no(`a tap on Skills does nothing: ${s.open}`); }
{ const [x, y] = await mid(0); await touch('touchStart', x, y); await p.waitForTimeout(60); await touch('touchEnd'); await p.waitForTimeout(400); const s = await state(); console.log('  after a quick tap on a skill:', JSON.stringify(s)); }
console.log(errs.slice(0, 3)); if (errs.length) bad++;
console.log(bad ? 'NOT OK peek' : 'PASS peek'); await end(); process.exitCode = bad ? 1 : 0;
