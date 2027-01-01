// Plays a part of a chapter inside the page. Alone it does everything. With a friend, `lead` does the work and `mate` comes along, stands on plates and votes.
export async function bot({ part, last, role = '', limit = 840 }) {
  const g = window.game, E = window.eleventh, S = E.story, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  g.dev.draw = false;
  E.app.prefs.hard = 'medium';
  const $ = (q) => document.querySelector(q), tap = (el) => el?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 420, clientY: 160 }));
  const save = () => (role ? S.save : JSON.parse(localStorage.getItem('eleventh.story')));
  const n = { walk: 0, fight: 0, words: 0, boxes: 0, fights: 0, panels: 0, pics: 0, lost: 0 }, used = new Map(), per = [];
  const pic = async (s) => { if (role) return; if (n.pics < 26) await window.snap(`${String(++n.pics).padStart(2, '0')}-${s}`); };
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]], K = (c) => c.r * 99 + c.c;
  const copy = (q) => Object.assign(Object.create(Object.getPrototypeOf(q)), q, { opened: new Set(q.opened), blocks: q.blocks.map((b) => ({ ...b })) });
  const flood = (q, c) => { const seen = new Map([[K(c), c]]), l = [c]; for (const a of l) for (const [x, y] of D) { const b = { c: a.c + x, r: a.r + y }; if (!seen.has(K(b)) && q.step(a, b)) { seen.set(K(b), b); l.push(b); } } return l; };
  const reach = (cells, s) => cells.filter((c) => Math.hypot(c.c * 2 - s.x, c.r * 2 - s.z) < s.reach - 0.25).sort((a, b) => Math.hypot(a.c * 2 - s.x, a.r * 2 - s.z) - Math.hypot(b.c * 2 - s.x, b.r * 2 - s.z))[0];
  const idle = () => S.free && !S.busy && S.area?.group.visible && !$('.panel') && !S.next;
  // walks there, unless something happens on the way
  const go = async (to) => {
    const T = E.app.clock.now(); let was = '', since = E.app.clock.now();
    while (idle()) {
      window.why = `walking to ${to.c},${to.r}`; const me = S.cell(S.me), way = S.area.grid.path(me, to);
      if (!way) { S.thumb = null; return false; }
      const q = way[1] ?? way[0], dx = q.c * 2 - S.me.pos.x, dz = q.r * 2 - S.me.pos.z, d = Math.hypot(dx, dz);
      if (way.length < 2 && d < 0.25) break;
      const at = `${S.me.pos.x.toFixed(1)},${S.me.pos.z.toFixed(1)}`; if (at !== was) { was = at; since = E.app.clock.now(); } else if (E.app.clock.now() - since > 4) { S.thumb = null; throw new Error(`stuck at ${me.c},${me.r} on the way to ${to.c},${to.r}`); }
      S.thumb = { id: -1, x: 0, y: 0, dx: dx / Math.max(d, 0.4), dy: dz / Math.max(d, 0.4) };
      await sleep(16);
    }
    S.thumb = null; n.walk += E.app.clock.now() - T;
    return idle();
  };
  const plates = () => S.tale.groups.filter((q) => !S.area.grid.opened.has(q.gate));
  // the next breaker to throw to get to a spot
  const throwNext = (s) => {
    const w = S.tale.wiring; if (!w.size) return null;
    const q0 = copy(S.area.grid); for (const k of S.tale.groups) q0.opened.add(k.gate); const start = S.cell(S.me), seen = new Set(), l = [{ q: q0, c: start, by: [] }];
    for (const a of l) {
      const cells = flood(a.q, a.c), id = `${Math.min(...cells.map(K))}|${[...a.q.opened].sort()}`;
      if (seen.has(id)) continue; seen.add(id);
      if (reach(cells, s)) return a.by[0] ?? null;
      for (const [at, flips] of w) { const p = a.q.at(at), c = reach(cells, { x: p.x, z: p.z, reach: 2.6 }); if (!c) continue; const q = copy(a.q); for (const ch of flips) q.opened.has(ch) ? q.opened.delete(ch) : q.opened.add(ch); l.push({ q, c, by: [...a.by, at] }); }
    }
    return null;
  };
  const useAt = async (s) => { const c = reach(flood(S.area.grid, S.cell(S.me)), s); if (!c) return false; if (!(await go(c))) return true; for (let i = 0; i < 20 && S.near?.id !== s.id && idle(); i++) await sleep(20); if (!idle()) return true;
    if (S.near?.id !== s.id) { // something else is nearer: try the other sides
      for (const [x, y] of D) { const b = { c: Math.round(s.x / 2) + x, r: Math.round(s.z / 2) + y }; if (S.area.grid.passable(b.c, b.r) && (await go(b))) { await sleep(60); if (S.near?.id === s.id) break; } if (!idle()) return true; } }
    if (S.near?.id !== s.id) { log.push(`could not pick ${s.id}, got ${S.near?.id}`); return true; }
    tap($('.use')); await sleep(200); return true; };
  const boxes = async () => {
    const grp = plates()[0], q = S.area.grid; if (!grp) return false;
    const on = (id) => { const c = q.cell(id); return q.blocks.some((b) => b.c === c.c && b.r === c.r); };
    if (grp.plates.filter(on).length < grp.plates.length - 2) {
      // push a box onto one of the plates, the shortest way
      let best = null;
      const placed = (b) => grp.plates.some((id) => { const c = q.cell(id); return c.c === b.c && c.r === b.r; });
      for (const b0 of q.blocks) {
        if (placed(b0)) continue;
        const s = copy(q), seen = new Set(), l = [{ b: { c: b0.c, r: b0.r }, me: S.cell(S.me), by: [] }];
        for (const a of l) {
          Object.assign(s.block(b0.id), a.b);
          if (placed(a.b)) { if (!best || a.by.length < best.by.length) best = { id: b0.id, by: a.by }; break; }
          const cells = new Set(flood(s, a.me).map(K));
          for (const [x, y] of D) { const wh = { c: a.b.c + x, r: a.b.r + y }; if (!cells.has(K(wh))) continue; for (const k of [1, -1]) { Object.assign(s.block(b0.id), a.b); const m = s.shove(b0.id, wh, x * k, y * k); if (!m) continue; const nb = { c: s.block(b0.id).c, r: s.block(b0.id).r }, id = `${K(nb)}|${K(m)}`; if (!seen.has(id)) { seen.add(id); l.push({ b: nb, me: m, by: [...a.by, [wh, x * k, y * k]] }); } } }
        }
      }
      if (!best) { log.push(`no way to push a box onto ${grp.plates} from ${JSON.stringify(q.blocks)} me ${JSON.stringify(S.cell(S.me))}`); return false; }
      for (const [wh, dx, dy] of best.by) {
        const at = S.cell(S.me); if (at.c !== wh.c || at.r !== wh.r || !S.grab) { if (S.grab) { tap($('.use')); await sleep(80); } if (!(await go(wh))) return true; await sleep(80); if (S.handy() !== best.id) throw new Error('cannot take hold of the box'); if ($('.use').textContent !== 'Grab') log.push(`button says ${$('.use').textContent} at the box`); tap($('.use')); await sleep(200); }
        const b = q.block(best.id), was = `${b.c},${b.r}`; S.thumb = { id: -1, x: 0, y: 0, dx, dy }; for (let i = 0; i < 80 && `${b.c},${b.r}` === was; i++) await sleep(20); S.thumb = null; await sleep(450);
        if (`${b.c},${b.r}` === was) throw new Error('the box did not move');
      }
      if (S.grab) { tap($('.use')); await sleep(100); }
      return true;
    }
    if (role) { const free = grp.plates.filter((id) => !on(id)), at = q.cell(role === 'lead' ? free[0] : free[free.length - 1]); if (free.length) await go(at); for (let i = 0; i < 100 && !q.opened.has(grp.gate) && idle(); i++) await sleep(50); return true; }
    if (!S.sent) { const free = grp.plates.filter((id) => !on(id)); if (!free.length) return true; tap($('.send')); await sleep(200); if (!S.sent) { log.push('Teo or Mags had no plate to go to'); return false; } }
    const mine = grp.plates.find((id) => !on(id) && id !== S.sent.plate); if (mine) await go(q.cell(mine));
    for (let i = 0; i < 500 && !q.opened.has(grp.gate) && idle(); i++) await sleep(50);
    if (!idle()) return true;
    if (!q.opened.has(grp.gate)) throw new Error(`gate ${grp.gate} did not open`);
    await pic(`gate-${grp.gate}`); return true;
  };
  // `Continue` loads the saved robots, so the level a squad has by now goes on after it
  if (!role) { $('.fight.tale').click(); await sleep(50); E.lend(({ c1market: 3, c1low: 3, c1plan: 5, c1lot: 5, c1sub: 7, c1hosp: 8, c1flats: 8, c1cold: 9, c1dock: 10, c2gate: 10, c2stack: 11, c2cust: 12, c2d14: 12, c2office: 13, c2meet: 13, c2crane: 14, c2ship: 14, c2hold: 15, c2raid: 15, c3road: 16, c3town: 16, c3house: 16, c3day: 16, c3faces: 17, c3levers: 17, c3voices: 17, c3load: 17, c3eve: 18, c3climb: 18, c3sky: 18, c3leak: 19, c3night: 19, c3knock: 19, c3pumps: 19, c3home: 19, c3video: 19, c3proof: 19, c3vote: 19, c3lift: 20, c3studio: 20, c3after: 21, c3shed: 21, c3leave: 21, c3drive: 21 })[part] ?? 9, 0); }
  const t0 = E.app.clock.now(); const T0 = performance.now(); let err = '', lastText = '', lastF = null, talks = 0, still = performance.now(), key = '';
  try {
    while (true) {
      if (performance.now() - T0 > 1000 * limit) throw new Error(`out of time, doing: ${window.why}`);
      await sleep(20);
      const st = save(); if (st.at !== part || st.done) break;
      const mark = `${st.seen.length}|${S.me && K(S.cell(S.me))}|${$('.chat')?.textContent}|${g.fight?.s?.round}|${g.fight?.s?.units.map((u) => u.hp)}|${S.busy}`; if (mark !== key) { key = mark; still = performance.now(); } else if (performance.now() - still > 60000) throw new Error(`nothing happens: ${mark} ${$('.panel')?.textContent.slice(0, 80) ?? ''}`);
      const f = g.fight;
      if (role && f) continue;
      if (f && S.on && S.area && !S.area.group.visible) {
        if (f !== lastF) { lastF = f; n.fights++; f.auto = () => 'good'; f.skill = f.t; setTimeout(() => pic(`fight${n.fights}`), 5200); }
        const doneKey = [...document.querySelectorAll('.box button')].find((b) => /Go on|Try again/.test(b.textContent));
        if ($('.talk:not(.hide)')) tap($('#view'));
        if (doneKey) { n.fight += f.t - f.skill; f.skill = f.t; if (/Try/.test(doneKey.textContent)) { if (++n.lost > 2) throw new Error(`lost ${f.s.units.filter((u) => u.side !== 'squad').map((u) => u.name)} three times`); } else per.push(`${f.s.units.filter((u) => u.side !== 'squad').map((u) => u.robot ?? u.kind).join('+')}: ${f.s.round} rounds, ${Math.round(f.s.units.filter((u) => u.side === 'squad').reduce((a, u) => a + u.hp / u.max, 0) * 25)}% health left`); doneKey.click(); await sleep(300); continue; }
        f.skip?.();
        if (f.choosing && f.choice) { const free = f.s.units.filter((u) => u.side === 'squad' && u.hp > 0 && !u.acted); if (free.length) { const c = E.sim.bot(f.s, free[0].id); f.sel = c.unit; const h = f.choice; f.choice = null; h(c); } }
        if (f.guardFor && f.sched) for (const x of f.sched) if (!x.sent && x.t - f.t < 0.14) { x.sent = 1; if (Math.random() < 0.7) f.guardFor(['wave', 'grab', 'stomp'].includes(x.k) ? 'dodge' : 'parry', x.k === 'wave' ? x.t - 0.2 : x.t - 0.04); }
        continue;
      }
      if ($('.panel')) {
        const z = $('.puzzle'), solve = z?.solve ? z : $('.wires')?.solve ? $('.wires') : null, ch = [...document.querySelectorAll('.picks button')];
        if (solve && role === 'mate') await sleep(100);
        else if (solve) { n.panels++; await sleep(400); await pic('puzzle'); solve.solve(); for (let i = 0; i < 100 && solve.isConnected; i++) await sleep(50); }
        else if (ch.length) { await pic('choice'); const buy = /You have \d+ batteries/.test($('.panel').textContent); { const k = ch[buy ? 1 : last ? ch.length - 1 : 0]; if (!k.classList.contains('main')) k.click(); } await sleep(200); }
        else if (/dropped out/.test($('.panel').textContent)) { await sleep(200); still = performance.now(); }
        else { log.push(`panel: ${$('.panel').innerText.slice(0, 60)}`); $('.panel button')?.click(); await sleep(200); }
        continue;
      }
      const chat = $('.chat:not(.hide)');
      if (S.next) { if (chat && chat.textContent !== lastText) { lastText = chat.textContent; n.words += lastText.split(/\s+/).length; n.boxes++; const b = chat.getBoundingClientRect(); if (b.top < 0 || b.bottom > innerHeight + 1 || chat.scrollHeight > chat.clientHeight + 2) log.push(`text does not fit: ${lastText.slice(0, 40)}`); if (talks++ % 9 === 3) { await sleep(500); await pic('talk'); } } S.next?.(); continue; }
      if (!idle()) continue;
      const t = S.tale; if (!t) continue;
      if (n.pics === 0) await pic('start');
      if (role === 'mate') { // stay close, unless a plate needs somebody
        const grp = plates()[0], gr = S.area.grid, cells0 = flood(gr, S.cell(S.me));
        if (grp && grp.plates.filter((id) => { const c = gr.cell(id); return gr.blocks.some((b) => b.c === c.c && b.r === c.r); }).length >= grp.plates.length - 2 && grp.plates.every((id) => gr.blocks.some((b) => b.c === gr.cell(id).c && b.r === gr.cell(id).r) || cells0.some((c) => K(c) === K(gr.cell(id))))) { await boxes(); continue; }
        const f = S.cell(S.pal), to = cells0.filter((c) => Math.abs(c.c - f.c) + Math.abs(c.r - f.r) === 2)[0]; if (to && Math.hypot(S.me.pos.x - S.pal.pos.x, S.me.pos.z - S.pal.pos.z) > 5) await go(to); else await sleep(60); still = performance.now(); continue;
      }
      // everything else first, the way on last
      const cells = flood(S.area.grid, S.cell(S.me));
      const all = S.spots.filter((s) => !s.id.startsWith('back') && !t.wiring.has(s.id) && (s.when?.() ?? true));
      const side = all.filter((s) => s.id !== t.aim && (used.get(s.id) ?? 0) < 3 && reach(cells, s)).sort((a, b) => (used.get(a.id) ?? 0) - (used.get(b.id) ?? 0) || Math.hypot(a.x - S.me.pos.x, a.z - S.me.pos.z) - Math.hypot(b.x - S.me.pos.x, b.z - S.me.pos.z))[0];
      const aim = S.spots.find((s) => s.id === t.aim && (s.when?.() ?? true));
      if (!side && !aim && S.area.grid.blocks.some((b) => b.id === t.aim) && (await boxes())) continue;
      const next = side ?? aim ?? all.find((s) => (used.get(s.id) ?? 0) < 8 && reach(cells, s));
      if (!next) { if (await boxes()) continue; throw new Error(`nothing left to do, aim ${t.aim}`); }
      if (reach(cells, next)) { used.set(next.id, (used.get(next.id) ?? 0) + 1); if (next === aim && used.get(next.id) > 12) throw new Error(`the goal ${next.id} does not go on`); await useAt(next); continue; }
      const br = throwNext(next);
      if (br) { log.push(`breaker ${br}`); await useAt(S.spots.find((s) => s.id === br)); await sleep(500); continue; }
      if (await boxes()) continue;
      throw new Error(`no way to ${next.id}`);
    }
  } catch (e) { err = String(e.stack ?? e).slice(0, 400); S.thumb = null; await pic('error'); }
  S.thumb = null;
  const never = (S.spots ?? []).filter((s) => !used.has(s.id) && !s.id.startsWith('back') && !S.tale?.wiring.has(s.id)).map((s) => s.id);
  return { part, err, at: save().at, seen: save().seen, lvl: JSON.parse(localStorage.getItem('eleventh.squad') ?? '{}').lvl, per, n: { ...n, walk: Math.round(n.walk), fight: Math.round(n.fight), clock: Math.round(E.app.clock.now() - t0) }, never: err ? never : [], log };
}
