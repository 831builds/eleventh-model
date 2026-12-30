// Two browsers play the prologue together, against a local copy of the real database rules.
// node tests/duo.mjs [start: yard|drain|gate|door|won] [stop at: same names or done] [extras: drop,reload,voice,shots]
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const from = process.argv[2] ?? 'yard', until = process.argv[3] ?? 'done', extra = (process.argv[4] ?? '').split(',');
const T0 = Date.now(), say = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1), ...a), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join('site', decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); r.end(d); }); });
await new Promise((ok) => srv.listen(0, ok));
const url = `http://localhost:${srv.address().port}/?debug`;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
fs.mkdirSync('/tmp/duo', { recursive: true });
const errs = [];
function pilot() { // runs in the page: taps through text, chooses attacks, answers hits
  const S = eleventh.story, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const T = (window.T = { log: [], lines: [], walking: false, fight: 0, hold: false, noTap: false, grade: 'good' });
  const press = (el) => el?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 420, clientY: 200 }));
  const view = document.getElementById('view');
  game.dev.draw = false;
  let last = '', seenF = null;
  setInterval(() => {
    if (T.hold) return;
    const f = game.fight;
    if (f && S.on && S.fightId) {
      if (f !== seenF) { seenF = f; T.fight++; f.auto = () => T.grade; }
      const done = [...document.querySelectorAll('.box button')].find((q) => /Go on|Try again/.test(q.textContent));
      if (done) { const t = document.querySelector('.box').innerText.replace(/\n+/g, ' | '); if (t !== last) { last = t; T.log.push(t.slice(0, 160)); } if (!T.stay) done.click(); return; }
      if (f.guardFor && f.sched) for (const x of f.sched) if (!x.sent && x.t - f.t < (x.k === 'wave' || x.k === 'grab' ? 0.2 : 0.09)) { x.sent = 1; if (T.guard !== false) f.guardFor(x.k === 'wave' || x.k === 'grab' ? 'dodge' : 'parry', f.t); }
      const a = [...document.querySelectorAll('.act')], on = (e) => e && !e.classList.contains('off');
      // attack, or open the skills and take one of them
      if (a.length && f.choosing) { const sk = a.filter((e) => e.classList.contains('skill') && on(e)), open = a.find((e) => e.classList.contains('skills')), back = a.find((e) => e.classList.contains('back')); (back ? sk[Math.floor(Math.random() * sk.length)] ?? back : on(a[3]) ? a[3] : on(open) && !/None|Not enough/.test(open.textContent) && Math.random() < 0.6 ? open : a[0]).click(); }
      return;
    }
    const c = document.querySelector('.chat:not(.hide)')?.textContent ?? '';
    if (c && c !== last) { last = c; T.lines.push(c); }
    if (S.next && !T.noTap) press(view);
  }, 40);
  window.go = async (c, r, near = 0.25) => {
    const t0 = performance.now();
    while (performance.now() - t0 < 25000) {
      if (S.busy || !S.area?.group.visible) { S.thumb = null; await sleep(30); continue; }
      const me = S.cell(S.me), way = S.area.grid.path(me, { c, r });
      if (!way) { S.thumb = null; await sleep(200); if (performance.now() - t0 > 8000) throw new Error(`no way to ${c},${r} from ${me.c},${me.r}`); continue; }
      const n = way[1] ?? way[0], dx = n.c * 2 - S.me.pos.x, dz = n.r * 2 - S.me.pos.z, d = Math.hypot(dx, dz);
      if (way.length < 2 && d < near) { S.thumb = null; return 'ok'; }
      S.thumb = { id: -1, dx: dx / Math.max(d, 0.4), dy: dz / Math.max(d, 0.4) };
      await sleep(16);
    }
    S.thumb = null; throw new Error(`never reached ${c},${r}`);
  };
  window.idle = async () => { while (S.busy) await sleep(60); };
  window.use = async () => { await idle(); await sleep(150); T.log.push('use ' + document.querySelector('.use').textContent); press(document.querySelector('.use')); await sleep(700); await idle(); };
  window.haul = async (dx, dy, n) => { for (let i = 0; i < n; i++) { const q = S.area.grid.block(S.grab), was = [q.c, q.r] + ''; S.thumb = { id: -1, dx, dy }; for (let k = 0; k < 150 && [q.c, q.r] + '' === was; k++) await sleep(20); S.thumb = null; await sleep(450); } };
  window.stat = () => ({ at: S.save.at, seen: S.save.seen.length, kits: S.save.kits, pos: S.me && S.area ? S.cell(S.me) : null, pal: S.pal && S.area ? S.cell(S.pal) : null, blocks: S.area?.grid.blocks.map((q) => [q.id, q.c, q.r]), high: S.area?.grid.high, busy: S.busy, line: S.line, log: S.log.id + ':' + S.log.at, chat: document.querySelector('.chat:not(.hide)')?.innerText ?? '', panel: document.querySelector('.panel')?.innerText.slice(0, 90) ?? '', fight: S.fightId, f: game.fight && [game.fight.s.round, game.fight.co?.n, JSON.stringify(game.fight.s.units.map((u) => Math.round(u.hp)))], here: eleventh.room.mateHere });
}
async function phone(name, seed = {}) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, permissions: ['microphone'] });
  await ctx.addInitScript((s) => {
    window.eleventhTest = { cfg: { apiKey: 'fake', projectId: 'demo-eleven', databaseURL: 'https://demo-eleven-default-rtdb.firebaseio.com' }, emu: { host: '127.0.0.1', port: 9000, auth: 'http://127.0.0.1:9099' } };
    for (const [k, v] of Object.entries(s)) if (!localStorage.getItem(k)) localStorage.setItem(k, v);
  }, { 'eleventh.room': JSON.stringify({ name }), ...seed });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { errs.push(`${name}: ${e.stack ?? e}`); say('ERROR', name, e.stack ?? e); });
  p.on('console', (m) => { if (/differs|room /.test(m.text())) say(name, m.text()); });
  return Object.assign(p, { who: name });
}
const tap = (p, t) => p.evaluate((t) => { const q = [...document.querySelectorAll('.panel button')].find((q) => new RegExp(t).test(q.textContent)); if (!q) throw new Error('no button ' + t + ' in ' + document.querySelector('.panel')?.innerText); q.click(); }, t);
const until_ = async (what, f, sec = 60) => { const t = Date.now(); for (;;) { if (await f()) return; if (Date.now() - t > sec * 1000) { say('STUCK', what); for (const p of [A, B]) say(p.who, JSON.stringify(await p.evaluate(() => window.stat?.() ?? document.body.innerText.slice(0, 200)).catch(String))); throw new Error('stuck: ' + what); } await sleep(120); } };
const shot = async (p, n) => { if (!extra.includes('shots')) return; await p.evaluate(() => { game.dev.draw = true; }); await sleep(700); await p.screenshot({ path: `/tmp/duo/${n}.png` }); await p.evaluate(() => { game.dev.draw = false; }); };
const at = (p) => p.evaluate(() => eleventh.story.save.at + (eleventh.story.save.done && !eleventh.story.save.started ? '!' : ''));
const seed = from === 'yard' ? { 'eleventh.story': JSON.stringify({ who: 'teo', at: 'yard', kits: 2, seen: [], done: true, started: false }), 'eleventh.squad': JSON.stringify({ v: 1, xp: 5, lvl: 4 }) } : { 'eleventh.story': JSON.stringify({ who: 'mags', at: from, kits: 2, seen: [], started: true }) };
const A = await phone('Dana', seed), B = await phone('Kit');
let ok = false;
try {
  await A.goto(url); await sleep(1200);
  await A.evaluate(() => document.querySelector('.fight.two').click());
  await shot(A, '01-lobby-out');
  await tap(A, 'Invite a friend');
  await until_('room', () => A.evaluate(() => eleventh.room.phase === 'in'), 20);
  await shot(A, '02-lobby-in');
  const code = await A.evaluate(() => eleventh.room.net.code);
  await A.evaluate(() => { game.dev.draw = false; }); await B.goto(`${url}#k=${code}`, { waitUntil: 'commit' }); 
  await until_('B in room', () => B.evaluate(() => window.eleventh?.room?.phase === 'in' && eleventh.room.net.mate?.name === 'Dana'), 45);
  await until_('A sees B', () => A.evaluate(() => /Kit is here/.test(document.querySelector('.panel').innerText)), 10);
  await shot(A, '03-lobby-both');
  const C = await phone('Third'); await B.evaluate(() => { game.dev.draw = false; }); await C.goto(`${url}#k=${code}`, { waitUntil: 'commit' }); await sleep(14000);
  say('third phone:', await C.evaluate(() => document.querySelector('.panel')?.innerText.replace(/\n+/g, ' | ')));
  await C.context().close();
  for (const p of [A, B]) await p.evaluate(pilot);
  await tap(A, '^Start');
  await until_('both started', async () => (await Promise.all([A, B].map((p) => p.evaluate(() => eleventh.story.on && !!eleventh.story.area)))).every(Boolean), 25);
  say('both in', await A.evaluate(() => eleventh.story.save.who), await B.evaluate(() => eleventh.story.save.who));
  const idle = () => Promise.all([A, B].map((p) => p.evaluate(() => idle())));
  const plan = {
    async yard() {
      await idle();
      await B.evaluate(() => go(9, 6)); await A.evaluate(() => go(8, 6));
      await sleep(600); say('A sees Kit at', JSON.stringify((await A.evaluate(() => stat())).pal), 'B is at', JSON.stringify((await B.evaluate(() => stat())).pos));
      await shot(A, '04-yard-together');
      const n = await A.evaluate(() => T.lines.length);
      await B.evaluate(() => use());
      say('Sal heard by both:', (await A.evaluate(() => T.lines.length)) - n);
      if (extra.includes('voice')) {
        await B.evaluate(() => { eleventh.room.voice.press(); }); await sleep(3000); await shot(A, '05-voice'); await B.evaluate(() => eleventh.room.voice.release()); await sleep(1500);
        say('voice pieces played on A:', await A.evaluate(() => eleventh.room.voice.pieces)); await sleep(9000);
        say('voice pieces left in the database:', await A.evaluate(async () => { const n = eleventh.room.net; return Object.keys((await n.fb.get(n.room('fight'))).val() ?? {}).filter((k) => k[0] === 'v').length; }));
      }
      // far apart: a private look
      await A.evaluate(() => go(2, 8)); await B.evaluate(() => go(14, 3));
      const m = await A.evaluate(() => T.lines.length);
      await B.evaluate(() => use()); say('vending machine heard by A (should be 0):', (await A.evaluate(() => T.lines.length)) - m, 'kits', await A.evaluate(() => stat().kits), await B.evaluate(() => stat().kits));
      await A.evaluate(() => go(7, 5)); await A.evaluate(() => use());
      await until_('pumped', async () => (await A.evaluate(() => eleventh.story.pumped && !eleventh.story.busy)) && (await B.evaluate(() => eleventh.story.pumped && !eleventh.story.busy)), 150);
      await B.evaluate(() => go(12, 5)); await B.evaluate(() => use());
    },
    async drain() {
      await idle(); await shot(B, '06-drain');
      await A.evaluate(() => go(7, 21)); await A.evaluate(() => use()); await A.evaluate(() => haul(-1, 0, 3)); await shot(B, '07-push'); await A.evaluate(() => use());
      await A.evaluate(() => go(3, 22)); await A.evaluate(() => use()); await A.evaluate(() => haul(0, -1, 3)); await A.evaluate(() => use());
      say('box', JSON.stringify((await A.evaluate(() => stat())).blocks), JSON.stringify((await B.evaluate(() => stat())).blocks));
      await B.evaluate(() => { const g = eleventh.story.area.grid, f = ['p', 'q'].map((k) => g.cell(k)).find((c) => !g.blocks.some((x) => x.c === c.c && x.r === c.r)); return go(f.c, f.r); });
      await sleep(600); await shot(A, '08-gate');
      await A.evaluate(() => go(6, 15)).catch((e) => say(String(e).slice(0, 80)));
      await idle(); await A.evaluate(() => go(6, 14)).catch(() => {});
    },
    async gate() {
      await idle();
      await B.evaluate(() => go(10, 12)); await B.evaluate(() => go(11, 12)); await B.evaluate(() => use()); await idle();
      await A.evaluate(() => go(4, 10)); await A.evaluate(() => use()); await A.evaluate(() => haul(1, 0, 3)); await A.evaluate(() => use());
      say('raft', JSON.stringify((await A.evaluate(() => stat())).blocks), JSON.stringify((await B.evaluate(() => stat())).blocks));
      await A.evaluate(() => go(4, 12)); await B.evaluate(() => use()); await idle(); await shot(A, '09-bridge');
      await A.evaluate(() => go(8, 9)); await A.evaluate(() => go(8, 8)).catch(() => {});
    },
    async door() { await idle(); await A.evaluate(() => go(6, 3)); await A.evaluate(() => { use(); }); },
    async won() { await idle(); await B.evaluate(() => go(5, 1)); await B.evaluate(() => go(6, 1)); await B.evaluate(() => { use(); }); },
  };
  const order = ['yard', 'drain', 'gate', 'door', 'won', 'done'];
  for (let i = order.indexOf(from); order[i] !== until; i++) {
    const k = order[i], nxt = order[i + 1];
    say('---', k);
    let failed = null;
    plan[k]().catch((e) => { failed = e; });
    let checked = 0, shotF = 0;
    await until_(k + ' to ' + nxt, async () => {
      if (failed) throw failed;
      const [x, y] = await Promise.all([A, B].map((p) => p.evaluate(() => stat())));
      if (x.fight && x.f && y.f && !shotF++) setTimeout(() => shot(A, `10-${k}-fight`).then(() => shot(B, `11-${k}-fight`)), 2500);
      if (extra.includes('drop') && x.fight && y.f?.[0] === 2 && !checked) { checked = 1; say('Kit closes the game mid-fight'); await B.close({ runBeforeUnload: false }); return true; }
      const [p, q] = [await at(A), await at(B)];
      return nxt === 'done' ? p.endsWith('!') && q.endsWith('!') : p === nxt && q === nxt;
    }, 240);
    if (checked) break;
    for (const p of [A, B]) say(p.who, JSON.stringify(await p.evaluate(() => { const l = T.log.splice(0); return l; })));
  }
  if (extra.includes('drop')) {
    const k = await at(A);
    await until_('A goes on alone', async () => (await at(A)) !== k, 200);
    say('Dana finished the fight with the bot:', await A.evaluate(() => T.log.splice(0)));
    const B2 = await B.context().newPage(); B2.on('pageerror', (e) => errs.push(String(e)));
    await B2.goto(url); await sleep(1200); await B2.evaluate(() => document.querySelector('.fight.two').click()); await tap(B2, 'Go back in'); await until_('Kit back in the room', () => B2.evaluate(() => eleventh.room.phase === 'in' && /Go in/.test(document.querySelector('.panel').innerText)), 40); say(await B2.evaluate(() => document.querySelector('.panel').innerText.slice(0, 160))); await B2.evaluate(pilot); await tap(B2, 'Go in'); await until_('both back', async () => (await A.evaluate(() => eleventh.room.mateHere)) && (await B2.evaluate(() => eleventh.story.on && eleventh.room.mateHere)), 40); await sleep(3000);
    const mode = await B2.evaluate(() => eleventh.story.save.at); await until_('they finish it together', async () => { for (const p of [A, B2]) await p.evaluate(() => eleventh.story.busy); return true; }); say('stage', mode, await at(A));
    if (mode === 'won') { await B2.evaluate(() => go(5, 1)); await B2.evaluate(() => go(6, 1)); await B2.evaluate(() => { use(); }); await until_('the end, together', async () => (await at(A)).endsWith('!') && (await at(B2)).endsWith('!'), 60); say('the end together after coming back'); }
    say('Kit is back:', JSON.stringify(await B2.evaluate(() => stat())), 'Dana:', JSON.stringify(await A.evaluate(() => stat())));
  }
  for (const p of [A, ...(extra.includes('drop') ? [] : [B])]) say(p.who, 'saves', JSON.stringify(await p.evaluate(() => { const v = eleventh.story.saves; return v.all().filter((n) => v.used(n)).map((n) => { const s = v.load(n); return [n, s.at, s.started, s.done, s.duo ? 'shared' : '', 'robots ' + v.level(n)]; }); })));
  ok = true;
} catch (e) { say('FAILED', e.message); }
say(ok && !errs.length ? 'PASS' : 'NOT OK', errs.length);
await b.close(); srv.close(); process.exit(ok ? 0 : 1);
