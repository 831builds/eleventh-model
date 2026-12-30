import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
export async function boot(w = 844, h = 390, seed = {}, fast = 1) {
  const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };
  const srv = http.createServer((q, r) => { const f = path.join('site', decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); r.end(d); }); });
  await new Promise((ok) => srv.listen(0, ok));
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
  await ctx.addInitScript((s) => { for (const [k, v] of Object.entries(s)) if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, seed);
  // time runs `fast` times as quick, for tests that only want the outcome
  if (fast > 1) await ctx.addInitScript((k) => { const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window), st = setTimeout.bind(window); performance.now = () => now() * k; window.requestAnimationFrame = (f) => raf(() => f(performance.now())); window.setTimeout = (f, ms, ...a) => st(f, (ms ?? 0) / k, ...a); }, fast);
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.stack ?? String(e)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const url = `http://localhost:${srv.address().port}/?debug`;
  await p.goto(url);
  await p.waitForTimeout(1200);
  return { b, p, errs, url, end: async () => { await b.close(); srv.close(); } };
}
