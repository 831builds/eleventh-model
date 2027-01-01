// walks into everybody in a place from 12 sides, with real frames, and then tries to walk away. Also starts right inside them. Nobody may ever be stuck. node tests/bump.mjs <part,part> [how many people]
import { boot } from './boot.mjs';
const [list, max = '5'] = process.argv.slice(2);
const { p, errs, end } = await boot(844, 390, {}, 1); let bad = 0;
for (const part of list.split(',')) {
  await p.evaluate((id) => { const S = eleventh.story; S.battle = async () => {}; void S.open('try', id); }, part);
  for (let i = 0; i < 150; i++) { if (await p.evaluate((id) => { const S = eleventh.story; if (S.next) { S.next(); return 0; } const b = document.querySelector('.panel .row button, .box button'); if (b && S.area && !S.free) b.click(); return S.save.at === id && S.tale && S.free && !S.busy ? 1 : 0; }, part)) break; await p.waitForTimeout(100); }
  const r = await p.evaluate(async (max) => {
    const S = eleventh.story, g = S.area.grid, out = []; game.dev.draw = false; S.tale.zones = []; S.tale.prowlers = []; S.tale.talks = []; S.walkPal = () => {};
    // the game's own frame, as fast as it goes
    let t = S.last; const go = (dx, dz, n) => { S.thumb = dx || dz ? { id: -1, x: 0, y: 0, dx, dy: dz } : null; for (let i = 0; i < n; i++) S.frame((t += 1 / 30)); S.thumb = null; };
    for (const [name, f] of [...g.folk].slice(0, max)) for (let k = 0; k < 12; k++) for (const off of [0, 0.45, -0.45]) {
      const a = (k / 12) * Math.PI * 2, x = f.x + Math.cos(a) * 1.5 - Math.sin(a) * off, z = f.z + Math.sin(a) * 1.5 + Math.cos(a) * off;
      if (!g.fits(x, z, 0)) continue;
      S.me.pos.set(x, 0, z); go(-Math.cos(a), -Math.sin(a), 45);
      const at = [S.me.pos.x, S.me.pos.z]; let best = 0;
      for (let q = 0; q < 8; q++) { S.me.pos.set(at[0], 0, at[1]); go(Math.cos(q * Math.PI / 4), Math.sin(q * Math.PI / 4), 20); best = Math.max(best, Math.hypot(S.me.pos.x - at[0], S.me.pos.z - at[1])); }
      out.push({ name, stuck: best < 0.4, d: +Math.hypot(at[0] - f.x, at[1] - f.z).toFixed(2), past: Math.hypot(at[0] - x, at[1] - z) > 1.9 });
    }
    for (const [name, f] of [...g.folk].slice(0, max)) for (let q = 0; q < 8; q++) {
      // start inside, push one way until nothing moves, and then some other way has to lead out
      S.me.pos.set(f.x + 0.05, 0, f.z + 0.05); go(Math.cos(q * Math.PI / 4), Math.sin(q * Math.PI / 4), 30);
      const at = [S.me.pos.x, S.me.pos.z]; let best = 0;
      for (let w = 0; w < 8; w++) { S.me.pos.set(at[0], 0, at[1]); go(Math.cos(w * Math.PI / 4), Math.sin(w * Math.PI / 4), 30); best = Math.max(best, Math.hypot(S.me.pos.x - f.x, S.me.pos.z - f.z)); }
      out.push({ name: `inside ${name}`, stuck: best < 1, d: +best.toFixed(2), past: false });
    }
    return out;
  }, +max);
  const st = r.filter((q) => q.stuck); bad += st.length;
  console.log(`${part}: ${r.length} walks into ${new Set(r.map((q) => q.name)).size} people, stuck ${st.length}, got past ${r.filter((q) => q.past).length}`, st.slice(0, 3).map((q) => `${q.name} ${q.d}`).join(', '));
  await p.evaluate(() => { const S = eleventh.story; S.next?.(); S.stop(); eleventh.app.menu(); }); await p.waitForTimeout(200);
}
console.log(bad ? `NOT OK stuck ${bad} times` : 'PASS bump', errs.slice(0, 2)); await end();
