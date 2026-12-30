// Plays the prologue by itself from one checkpoint to the next. node tests/tale.mjs <yard|drain|gate|door|won> [WxH] [mags|teo]
import { boot } from './boot.mjs';
import fs from 'node:fs';
import { see } from './see.mjs';
fs.mkdirSync('/tmp/shots', { recursive: true });
const at = process.argv[2], [w, h] = (process.argv[3] ?? '844x390').split('x').map(Number), who = process.argv[4] ?? 'mags';
const fresh = true;
const { p, errs, end } = await boot(w, h, fresh ? {} : { 'eleventh.story': JSON.stringify({ who, at, kits: 1, seen: [], started: true }) });
await p.exposeFunction('snap', async (n) => {
  await p.evaluate(() => { window.held = true; eleventh.app.clock.pause(); game.dev.draw = true; });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `/tmp/shots/${at}-${n}.png`, timeout: 60000 });
  await p.evaluate(() => { game.dev.draw = false; eleventh.app.clock.resume(); window.held = false; });
});
await p.evaluate(see);
const out = await p.evaluate(async ({ at, who, fresh }) => {
  const g = window.game, E = window.eleventh, S = E.story, log = [], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  g.dev.draw = false;
  const press = (el) => el?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 420, clientY: 200 }));
  const view = document.getElementById('view');
  document.querySelector('.fight.tale').click();
  await sleep(400);
  if (fresh) document.querySelectorAll('.pickers button')[who === 'mags' ? 0 : 1].click();
  const t0 = performance.now(), read = () => JSON.parse(localStorage.getItem('eleventh.story'));
  let shots = 0, lastChat = '', fights = 0, stage = 0;
  const pic = async (n) => { if (shots++ < 0) await window.snap(`${String(shots).padStart(2, '0')}-${n}`); };
  // walk to a tile
  const go = async (c, r, near = 0.25) => {
    const T0 = performance.now();
    while (performance.now() - T0 < 20000) {
      if (S.busy || !S.area) { await sleep(30); if (document.querySelector('.chat:not(.hide)')) return 'talk'; continue; }
      const gr = S.area.grid, me = S.cell(S.me), way = gr.path(me, { c, r });
      if (!way) { S.thumb = null; throw new Error(`no way to ${c},${r} from ${me.c},${me.r}`); }
      const n = way[1] ?? way[0], dx = n.c * 2 - S.me.pos.x, dz = n.r * 2 - S.me.pos.z, d = Math.hypot(dx, dz);
      if (way.length < 2 && d < near) { S.thumb = null; return 'ok'; }
      S.thumb = { id: -1, dx: dx / Math.max(d, 0.4), dy: dz / Math.max(d, 0.4) };
      await sleep(16);
    }
    S.thumb = null; throw new Error(`never reached ${c},${r}`);
  };
  const use = async () => { press(document.querySelector('.use')); await sleep(350); };
  const talk = async () => { for (let i = 0; i < 400 && (document.querySelector('.chat:not(.hide)') || S.busy); i++) { if (S.next) press(view); await sleep(90); } };
  const haul = async (dx, dy, n) => { for (let i = 0; i < n; i++) { const b = S.area.grid.block(S.grab), was = [b.c, b.r] + ''; S.thumb = { id: -1, dx, dy }; for (let k = 0; k < 60 && [b.c, b.r] + '' === was; k++) await sleep(20); S.thumb = null; await sleep(450); } };
  const plan = {
    async yard() {
      while (S.busy) { if (S.next) press(view); await sleep(80); }
      for (const [n, c, r] of [['W', 9, 6], ['E', 14, 3], ['N', 10, 2], ['V', 3, 3], ['K', 3, 7], ['C', 2, 8]]) {
        await go(c, r); await sleep(250); log.push(`${n}:${document.querySelector('.use').textContent}`); if (n === 'E' || n === 'W') { await use(); await sleep(300); await pic(`talk${n}`); } else await use(); await talk(); await sleep(200);
      }
      await go(7, 5); await sleep(200); await pic('pump'); await use(); 
      while (!S.pumped) { const c = document.querySelector('.chat:not(.hide)')?.textContent ?? ''; if (/dead since March|the hospital\.|sold it|just came on|keep your refrigerator/.test(c) && c !== lastChat) { lastChat = c; await sleep(500); await pic('dark'); } if (S.next) press(view); await sleep(120); }
      await sleep(300); await go(12, 5); await sleep(300); await pic('hatch'); await use();
    },
    async drain() {
      while (S.busy) { if (S.next) press(view); await sleep(80); }
      await pic('start');
      await go(7, 21); await sleep(200); log.push(document.querySelector('.use').textContent); await use(); await haul(-1, 0, 3); await pic('box'); await use();
      await go(3, 22); await use(); await haul(0, -1, 3); await use();
      log.push('block', JSON.stringify(S.area.grid.block('B')));
      press(document.querySelector('.send')); await go(6, 17); await sleep(3500); await pic('gate');
      await go(6, 15);
    },
    async gate() {
      while (S.busy) { if (S.next) press(view); await sleep(80); }
      await go(2, 12); await use(); await talk(); await go(10, 12); await go(11, 12); await sleep(300); await pic('sluice'); await use(); await sleep(200); await talk(); await talk();
      await go(2, 10); await sleep(200); log.push(document.querySelector('.use').textContent); await use(); await talk();
      await go(4, 10); await sleep(300); await pic('low'); await use(); log.push('grab ' + S.grab); await haul(1, 0, 3); await use();
      await go(11, 12); await use(); await talk(); await sleep(300); await pic('bridge'); await go(8, 9); await go(8, 8);
    },
    async door() { while (S.busy) { if (S.next) press(view); await sleep(80); } await go(6, 3); await sleep(300); await pic('boltz'); await use(); },
    async won() { while (S.busy) { if (S.next) press(view); await sleep(80); } await go(5, 1); await go(6, 1); await sleep(300); await pic('switch'); await use(); },
  };
  let err = '', doing = true;
  (async () => { for (const k of ['yard', 'drain', 'gate', 'door', 'won']) { doing = false; while ((read()?.at ?? 'yard') !== k) await sleep(50); doing = true; await sleep(1500); await plan[k](); } })().catch((e) => { err = String(e); }).finally(() => { doing = false; });
  const want = 'nope';
  let seenF = null, hit = null;
  while (performance.now() - t0 < 330000 && !err) {
    await sleep(25);
    if (window.held) continue;
    if (read()?.done) break;
    const f = g.fight;
    if (f && S.on && !S.area.group.visible) {
      if (f !== seenF) { seenF = f; fights++; f.auto = () => 'good'; setTimeout(() => pic('drop'), 900); }
      if (document.querySelector('.talk:not(.hide)')) press(view);
      const done = [...document.querySelectorAll('.box button')].find((b) => /Go on|Try again/.test(b.textContent));
      if (done) { log.push(document.querySelector('.box').innerText.replace(/\n+/g, ' | ')); await pic('result'); if (/Try/.test(done.textContent)) { err = 'lost'; break; } done.click(); await sleep(200); continue; }
      if (f.guardFor && f.sched && stage++ === 0) pic('guard');
      if (f.guardFor && f.sched) for (const x of f.sched) if (!x.sent && x.t - f.t < (x.k === 'wave' ? 0.2 : x.k === 'grab' ? 0.2 : 0.09)) { x.sent = 1; f.guardFor(x.k === 'wave' || x.k === 'grab' ? 'dodge' : 'parry', f.t); }
      const a = [...document.querySelectorAll('.act')], on = (e) => e && !e.classList.contains('off');
      // attack, or open the skills and take one of them
      if (a.length) { const sk = a.filter((e) => e.classList.contains('skill') && on(e)), open = a.find((e) => e.classList.contains('skills')), back = a.find((e) => e.classList.contains('back')); (back ? sk[Math.floor(Math.random() * sk.length)] ?? back : on(a[3]) ? a[3] : on(open) && !/None|Not enough/.test(open.textContent) && Math.random() < 0.6 ? open : a[0]).click(); }
    } else if (!doing && S.next) { const c = document.querySelector('.chat:not(.hide)')?.textContent ?? ''; if (c !== lastChat && /one right there|name tag|There.s two|I am BOLTZ|late every time|when I say pull|All forty-one|That hum|drug study|any time/.test(c)) { lastChat = c; await sleep(600); await pic('scene'); } press(view); await sleep(120); }
  }
  S.thumb = null;
  await sleep(300);
  return { at, end: read(), err, fights, log, sec: Math.round((performance.now() - t0) / 1000), pos: S.area && [S.cell(S.me), S.cell(S.pal)] };
}, { at, who, fresh });
const seen = await p.evaluate(() => window.seen);
console.log(JSON.stringify(out), errs.slice(0, 5));
console.log('rules in CLAUDE.md:', seen.bad.length ? 'BROKEN ' + JSON.stringify(seen.bad, null, 1) : 'kept', 'looks at dialogue ' + seen.talks, 'at enemies ' + seen.foes);
if (seen.bad.length || !seen.talks || !seen.foes) process.exitCode = 1;
await end();
