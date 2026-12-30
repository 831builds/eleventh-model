  /* What every skill does besides damage. It happens on a good hit, lasts longer on a perfect one, and is weak or
     missing on a miss. f = fight, u = who did it, t = the target, g = how well. */
  const turns = (g) => (g === `perfect` ? 3 : 2),
    put = (t, s, g, ev) => {
      if (t.hp <= 0 || g === `miss`) return;
      if (t.immune[s]) return void ev.push({ e: `immune`, id: t.id });
      ((t.status[s] = Math.max(t.status[s] ?? 0, turns(g))), ev.push({ e: `status`, id: t.id, s }));
    },
    burn = (t, n, u, ev) => {
      t.hp > 0 && n > 0 && ((t.hot = Math.min(9, (t.hot ?? 0) + n)), (t.hotBy = u.output), ev.push({ e: `status`, id: t.id, s: `hot`, n: t.hot }));
    },
    friends = (s) => uS(s, `squad`),
    weakest = (s) => friends(s).reduce((a, b) => (b.hp / b.max < a.hp / a.max ? b : a)),
    mend = (s, t, part, ev) => {
      let n = Math.min(t.max - t.hp, Math.round(t.max * part));
      ((t.hp += n), ev.push({ e: `heal`, id: t.id, n }));
      let d = s.units.find((e) => e.robot === `dolly`);
      n > 0 && d && load(d, 1);
    },
    EFFECT = {
      clamp: (f, u, t, g, ev) => put(t, `lock`, g, ev),
      pry: (f, u, t, g, ev) => put(t, `throttle`, g, ev),
      brace(f, u, t, g, ev) {
        for (let e of g === `miss` ? [u] : friends(f.s)) ((e.shield = g === `perfect` && e === u ? 2 : 1), ev.push({ e: `status`, id: e.id, s: `shield` }));
        g === `perfect` && load(u, 1);
      },
      boil: (f, u, t, g, ev) => burn(t, { perfect: 4, good: 3, miss: 1 }[g], u, ev),
      cloud(f, u, t, g, ev) {
        for (let e of uS(f.s, `foe`)) burn(e, { perfect: 2, good: 1, miss: 0 }[g], u, ev);
      },
      burst(f, u, t, g, ev) {
        // everything that burns goes off at once
        if (!t.hot || t.hp <= 0) return;
        let n = t.hot;
        ((t.hot = 0), hS(f.s, u, t, n * { perfect: 0.42, good: 0.34, miss: 0.2 }[g], void 0, ev), ev.push({ e: `burst`, id: t.id, n }));
      },
      tag: (f, u, t, g, ev) => put(t, `mark`, g, ev),
      ghost: (f, u, t, g, ev) => put(t, `hallucinate`, g, ev),
      overclock(f, u, t, g, ev) {
        // whoever has still to act this round first, the strongest of them
        let l = friends(f.s)
          .filter((e) => e !== u)
          .sort((a, b) => a.acted - b.acted || b.output - a.output);
        for (let e of l.slice(0, g === `perfect` ? 2 : 1)) ((e.status.power = g === `miss` ? 1 : 2), ev.push({ e: `status`, id: e.id, s: `power` }));
      },
      stitch(f, u, t, g, ev) {
        let e = weakest(f.s);
        ((e.jammed = 0), mend(f.s, e, { perfect: 0.44, good: 0.34, miss: 0.16 }[g], ev));
      },
      jolt: (f, u, t, g, ev) => put(t, `slow`, g, ev),
      rewire: (f, u, t, g, ev) => mend(f.s, weakest(f.s), { perfect: 0.3, good: 0.22, miss: 0.1 }[g], ev),
    };
  // one hit is caught by a shield. True means nothing else happens.
  function guarded(t, ev) {
    if (!(t.shield > 0)) return !1;
    (t.shield--, ev.push({ e: `block`, id: t.id }));
    return !0;
  }
  // what the state of both sides does to one hit
  function edge(t, n) {
    let m = n.stalled ? 1.35 : 1;
    t.side === `squad` && n.status.mark && ((m *= 1.5), delete n.status.mark);
    t.status.power && (m *= 1.3);
    t.status.slow && (m *= 0.65);
    return m;
  }
  // the heat does its work when the round is over, and cools by one
  function cook(s) {
    let ev = [];
    for (let t of uS(s, `foe`)) {
      if (!t.hot) continue;
      let n = Math.max(1, Math.round(t.hot * t.hotBy * 0.11));
      ((t.hp = Math.max(0, t.hp - n)), t.hot--, ev.push({ e: `damage`, id: t.id, n, hot: 1 }), t.hp <= 0 && ((t.status = {}), (t.hot = 0), ev.push({ e: `down`, id: t.id })));
    }
    return gS(s, ev);
  }
  /* What the bot partner does with a robot. It never spends the last 2 Compute. */
  function bot(s, id) {
    let u = lS(s, id),
      foes = uS(s, `foe`),
      low = foes.reduce((a, b) => (b.hp < a.hp ? b : a)),
      big = foes.reduce((a, b) => (b.hp > a.hp ? b : a)),
      hurt = weakest(s),
      out = (kind, target = low.id) => ({ unit: id, kind, target }),
      can = (n) => {
        let i = u.skills.findIndex((e) => e.id === n);
        return i >= 0 && !tC(s, id, `s${i}`) && s.compute - u.skills[i].cost >= 1 ? `s${i}` : null;
      },
      k;
    if (hurt.hp / hurt.max < 0.4) {
      if ((k = can(`stitch`) ?? can(`rewire`) ?? can(`hotfix`))) return out(k);
      if (!tC(s, id, `kit`) && hurt.hp / hurt.max < 0.3) return out(`kit`);
    }
    let ready = foes.find((e) => e.strain >= 100);
    if (ready && (k = can(`burst`) ?? can(`pry`) ?? can(`rewire`))) return out(k, ready.id);
    let hot = foes.find((e) => (e.hot ?? 0) >= 4);
    if (hot && (k = can(`burst`))) return out(k, hot.id);
    if (cS(s) < 0.62) {
      let list = [
        [`tag`, !big.status.mark],
        [`pry`, !big.status.throttle],
        [`boil`, (big.hot ?? 0) < 4],
        [`cloud`, foes.length > 1],
        [`clamp`, !big.status.lock],
        [`ghost`, !big.status.hallucinate && !big.immune.hallucinate],
        [`jolt`, !big.status.slow],
        [`brace`, friends(s).filter((e) => !e.shield).length > 2],
        [`overclock`, friends(s).some((e) => !e.acted && e !== u)],
        [`chain`, !0],
        [`herd`, foes.length > 1],
        [`crosswind`, !0],
      ].filter(([e, ok]) => ok && can(e));
      if (list.length) return out(can(any(s, list)[0]), big.id);
    }
    return out(`basic`);
  }
