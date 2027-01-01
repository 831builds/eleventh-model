// Two browsers play a part of a chapter together, against a local copy of the real database rules (start the emulator in tests/emulator first).
// node tests/duopart.mjs <part> [first|last]
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { bot } from './bot.mjs'; import { see } from './see.mjs';
const [part, which = 'first'] = process.argv.slice(2), extra = [];
const seen = JSON.parse(fs.readFileSync(new URL('./before.json', import.meta.url), 'utf8'))[part] ?? [];
const T0 = Date.now(), say = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1), ...a), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join('site', decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); r.end(d); }); });
await new Promise((ok) => srv.listen(0, ok));
const url = `http://localhost:${srv.address().port}/?debug`;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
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
}
async function phone(name, seed = {}) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, permissions: ['microphone'] });
  await ctx.addInitScript((s) => {
    window.eleventhTest = { cfg: { apiKey: 'fake', projectId: 'demo-eleven', databaseURL: 'https://demo-eleven-default-rtdb.firebaseio.com' }, emu: { host: '127.0.0.1', port: 9000, auth: 'http://127.0.0.1:9099' } };
    for (const [k, v] of Object.entries(s)) if (!localStorage.getItem(k)) localStorage.setItem(k, v);
  }, { 'eleventh.room': JSON.stringify({ name }), ...seed });
  // both phones play quicker than a person would
  await ctx.addInitScript((k) => { const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window), st = setTimeout.bind(window); performance.now = () => now() * k; window.requestAnimationFrame = (f) => raf(() => f(performance.now())); window.setTimeout = (f, ms, ...a) => st(f, (ms ?? 0) / k, ...a); }, 2.5);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { errs.push(`${name}: ${e.stack ?? e}`); say('ERROR', name, e.stack ?? e); });
  p.on('console', (m) => { if (/differs|room /.test(m.text())) say(name, m.text()); });
  return Object.assign(p, { who: name });
}
const tap = (p, t) => p.evaluate((t) => { const q = [...document.querySelectorAll('.panel button')].find((q) => new RegExp(t).test(q.textContent)); if (!q) throw new Error('no button ' + t + ' in ' + document.querySelector('.panel')?.innerText); q.click(); }, t);
const until_ = async (what, f, sec = 60) => { const t = Date.now(); for (;;) { if (await f()) return; if (Date.now() - t > sec * 1000) { say('STUCK', what); for (const p of [A, B]) say(p.who, JSON.stringify(await p.evaluate(() => window.stat?.() ?? document.body.innerText.slice(0, 200)).catch(String))); throw new Error('stuck: ' + what); } await sleep(120); } };
const shot = async (p, n) => { if (!extra.includes('shots')) return; await p.evaluate(() => { game.dev.draw = true; }); await sleep(700); await p.screenshot({ path: `/tmp/duo/${n}.png` }); await p.evaluate(() => { game.dev.draw = false; }); };
const at = (p) => p.evaluate(() => eleventh.story.save.at + (eleventh.story.save.done && !eleventh.story.save.started ? '!' : ''));
const A = await phone('Dana', { 'eleventh.story': JSON.stringify({ who: 'mags', at: part, kits: 3, seen, started: true, when: 1 }), 'eleventh.squad': JSON.stringify({ v: 1, xp: 5, lvl: 7 }) }), B = await phone('Kit');
let ok = false;
try {
  await A.goto(url); await sleep(900);
  await A.evaluate(() => document.querySelector('.fight.two').click());
  await tap(A, 'Invite a friend');
  await until_('room', () => A.evaluate(() => eleventh.room.phase === 'in'), 20);
  const code = await A.evaluate(() => eleventh.room.net.code);
  await A.evaluate(() => { game.dev.draw = false; }); await B.goto(`${url}#k=${code}`, { waitUntil: 'commit' });
  await until_('B in room', () => B.evaluate(() => window.eleventh?.room?.phase === 'in' && eleventh.room.net.mate?.name === 'Dana'), 45);
  await until_('A sees B', () => A.evaluate(() => /Kit is here/.test(document.querySelector('.panel').innerText)), 10);
  for (const p of [A, B]) { await p.evaluate(pilot); await p.evaluate(see); await p.evaluate(() => { for (const f of Object.values(eleventh.tables.foes)) { f.hull = f.boss ? 260 : 30; f.output = 5; } }); }
  await tap(A, '^(Start|Go)');
  await until_('both started', async () => (await Promise.all([A, B].map((p) => p.evaluate(() => eleventh.story.on && !!eleventh.story.area)))).every(Boolean), 30);
  say('both in', await A.evaluate(() => eleventh.story.save.who), await B.evaluate(() => eleventh.story.save.who), 'flags', await A.evaluate(() => eleventh.story.save.seen.length), await B.evaluate(() => eleventh.story.save.seen.length));
  const done = Promise.all([[A, 'lead'], [B, 'mate']].map(([p, role]) => p.evaluate(bot, { part, last: which === 'last', role, limit: 800 })));
  const tick = setInterval(async () => say(...(await Promise.all([A, B].map((p) => p.evaluate(() => { const S = eleventh.story, c = S.area && S.me ? S.cell(S.me) : {}; return `[${c.c},${c.r} busy ${S.busy} log ${S.log.at} fight ${S.fightId ? `${game.fight?.s?.round} ${S.out ? "OUT" : ""} choosing ${game.fight?.choosing} n ${game.fight?.co?.n} say ${document.querySelector(".say:not(.hide), .hud .note")?.textContent ?? ""} acts ${document.querySelectorAll(".act").length} foes ${game.fight?.s?.units.filter((u) => u.side !== "squad").map((u) => u.hp + ":" + u.phase)}` : "-"} ${window.why ?? ''} ${document.querySelector('.panel')?.textContent.slice(0, 30) ?? ''} ${document.querySelector('.chat:not(.hide)')?.textContent.slice(0, 30) ?? ''}]`; }).catch(() => ''))))), 8000);
  const [x, y] = await done; clearInterval(tick);
  for (const [n, o] of [['Dana', x], ['Kit', y]]) say(n, o.err ? `NOT OK ${o.err}` : `on to ${o.at}`, 'flags', o.seen.length, 'fights', await (n === 'Dana' ? A : B).evaluate(() => T.fight), o.log.join(', ').slice(0, 300));
  const norm = (o) => o.seen.slice().sort().join(' '); if (norm(x) !== norm(y)) { say('NOT OK the phones remember different things', JSON.stringify([x.seen.filter((f) => !y.seen.includes(f)), y.seen.filter((f) => !x.seen.includes(f))])); errs.push('flags'); }
  for (const p of [A, B]) { const s = await p.evaluate(() => window.seen); if (s.bad.length) { say(p.who, 'rules BROKEN', JSON.stringify(s.bad)); errs.push('rules'); } }
  ok = !x.err && !y.err;
} catch (e) { say('FAILED', e.message.slice(0, 600)); }
say(ok && !errs.length ? `PASS duo ${part}` : `NOT OK duo ${part}`, errs.length);
await b.close(); srv.close(); process.exit(ok && !errs.length ? 0 : 1);
