# Run by patch.py: what Chapter 3's enemies do besides hitting.
sub('        e.strike.grab && u.hp > 0 && ((u.jammed = 3), ev.push({ e: `jam`, id })),', '        e.strike.grab && u.hp > 0 && ((u.jammed = 3), ev.push({ e: `jam`, id })),\n        e.strike.mute && u.hp > 0 && ((u.jammed = 9), (u.muted = !0), ev.push({ e: `jam`, id })),')
sub('    await f.counter(e, sums);\n', '    await f.counter(e, sums);\n    m.gift && !f.s.over && lS(f.s, e.foe).hp > 0 && f.apply(gift(f.s, e.foe, m.gift), null);\n    unmute(f.s);\n')
sub('  // one hit reaches one robot\n', '''  // kind words: the strongest friend is powered up and mended a little. Alone, it talks itself into a shield.
  function gift(s, id) {
    let ev = [],
      me = lS(s, id),
      l = uS(s, `foe`).filter((e) => e !== me).sort((a, b) => b.hp - a.hp);
    if (!l.length) return (me.shield || ((me.shield = 1), ev.push({ e: `status`, id, s: `shield` })), ev);
    let t = l[0],
      n = Math.min(t.max - t.hp, Math.round(t.max * 0.08));
    ((t.status.power = 2), ev.push({ e: `status`, id: t.id, s: `power` }));
    n > 0 && ((t.hp += n), ev.push({ e: `heal`, id: t.id, n }));
    return ev;
  }
  // the one who shut you up is gone
  function unmute(s) {
    if (uS(s, `foe`).some((e) => MOVES[e.kind].some((m) => m.mute))) return;
    for (let u of s.units) u.muted && ((u.muted = !1), (u.jammed = 0));
  }
  // one hit reaches one robot
''')
sub('  function round(f) {', '  function round(f) {\n    unmute(f.s);')

# ---- the Mirror Kid does what you did last
sub('''    async perform(e, t) {
      let n = lS(this.s, e.unit),
''', '''    async perform(e, t) {
      this.s.last = { unit: e.unit, kind: e.kind };
      let n = lS(this.s, e.unit),
''')
sub('  let { strike: i } = t;\n', '  let { strike: i } = t;\n  n.kind === `mirror` && (i = CBT.echo(e) ?? i);\n')
sub('  // one hit reaches one robot\n', '''  // a copy of the last thing you did, with the same feeling in the thumb
  function echo(s) {
    let l = s.last,
      u = l && s.units.find((e) => e.id === l.unit);
    if (!u) return null;
    let big = /^s/.test(l.kind),
      of = l.kind === `merge` ? `merge` : l.kind === `kit` ? `kit` : u.robot,
      name = `Your ${ { merge: `Merge`, kit: `Repair Kit` }[of] ?? eC(u, l.kind).name }`,
      one = {
        jack: big ? { power: 0.6, make: () => [{ g: 3.5 }, { g: 1.5 }, { g: 2.5, p: 1.5, hold: 0.6 }] } : { power: 0.9, make: () => [{ g: 4, hold: 0.7 }] },
        kettle: big ? { far: !0, power: 0.55, make: () => [{ g: 3, k: `shot`, fly: 0.9 }, { g: 1, k: `shot`, fly: 0.9 }, { g: 1.5, k: `shot`, fly: 1.35, arc: 2.6 }] } : { far: !0, power: 0.9, make: () => [{ g: 4.5, k: `beam`, beep: 1 }] },
        patch: big ? { power: 1.1, make: () => [{ g: 5, fake: 1.05 }] } : { power: 0.4, make: () => [{ g: 3 }, { g: 0.75 }, { g: 0.75 }] },
        dolly: big ? { all: !0, far: !0, power: 0.5, make: () => [{ g: 2.5, k: `stomp` }, { g: 2.5, k: `stomp` }] } : { power: 0.8, make: () => [{ g: 3 }, { g: 1.5, k: `wave` }] },
        merge: { all: !0, far: !0, power: 0.6, make: () => [{ g: 2.5, k: `stomp` }, { g: 2, k: `stomp` }, { g: 2, k: `stomp` }] },
        kit: { far: !0, power: 0.2, make: () => [{ g: 4, k: `shot`, fly: 1.35, arc: 2.6 }] },
      }[of];
    return build(s, { id: `echo`, name, ...one });
  }
  // one hit reaches one robot
''')
# ---- the Yes-Man: as long as it stands, whatever you do is called perfect. The damage tells the truth.
sub('v.n === last && f.say(c, v.w === `perfect` ?', 'v.n === last && f.say(c, v.w === `perfect` || flat(f) ?')
sub('`MISS`, v.w === `miss` ? `hurt` : `word`);', '`MISS`, v.w === `miss` && !flat(f) ? `hurt` : `word`);')
sub('f.say(c, game.grade === `perfect` ? `PERFECT` : game.grade === `good` ? `GOOD` : game.why || `MISS`, game.grade === `miss` ? `hurt` : `word`)', 'f.say(c, game.grade === `perfect` || flat(f) ? `PERFECT` : game.grade === `good` ? `GOOD` : game.why || `MISS`, game.grade === `miss` && !flat(f) ? `hurt` : `word`)')
sub('f.say(c, game.grade === `perfect` ? `PERFECT` : game.grade === `good` ? `GOOD` : `OFF BEAT`, game.grade === `miss` ? `hurt` : `word`)', 'f.say(c, game.grade === `perfect` || flat(f) ? `PERFECT` : game.grade === `good` ? `GOOD` : `OFF BEAT`, game.grade === `miss` && !flat(f) ? `hurt` : `word`)')
sub('          l === `perfect` ? `PERFECT` : l === `good` ? `GOOD` : s === null ? `TOO LATE`', '          l === `perfect` || CBT.flat(this) ? `PERFECT` : l === `good` ? `GOOD` : s === null ? `TOO LATE`')
sub('          l === `miss` ? `hurt` : `word`,\n        ),\n        l\n', '          l === `miss` && !CBT.flat(this) ? `hurt` : `word`,\n        ),\n        l\n')
sub('  // kind words: the strongest friend', '  const flat = (f) => f.s.units.some((e) => e.kind === `yesman` && e.hp > 0);\n  // kind words: the strongest friend')
sub('    holds, unpeek,', '    holds, unpeek, echo, flat,')

# ---- the Groundskeeper: lamps that break, buckets that fill, and one change halfway
sub('    let e = n.hp / n.max > 0.6 ? 1 : n.hp / n.max > 0.25 ? 2 : 3;', '    let e = n.kind === `keeper` ? (n.hp / n.max > 0.5 ? 1 : 2) : n.hp / n.max > 0.6 ? 1 : n.hp / n.max > 0.25 ? 2 : 3;')
sub('pool = all.filter((e) => (!e.ph ||', 'pool = all.filter((e) => !e.pails && (!e.ph ||')
sub('    let m = any(s, pool.length ? pool : [all[0]]);\n', '    if (u.kind === `keeper` && s.pails >= 2 && !s.thrown) ((s.thrown = !0), (pool = all.filter((e) => e.pails)));\n    let m = any(s, pool.length ? pool : [all[0]]);\n')
sub('    for (let e of s.units) e.planned = !1;\n', '    for (let e of s.units) (e.planned = !1), e.kind === `keeper` && ((s.thrown = !1), (s.pails = Math.min(2, (s.pails ?? -1) + 1)), (e.lit ??= 8));\n')
sub('  n.kind === `mirror` && (i = CBT.echo(e) ?? i);\n', '''  n.kind === `mirror` && (i = CBT.echo(e) ?? i);
  // a lamp went out since last time: it stops and changes the bulb
  if (n.kind === `keeper` && CBT.lamps(n) < n.lit) return ((n.lit = CBT.lamps(n)), { how: `skip`, plan: t, ev: r });
  i.pails && (e.pails = 0);
''')
sub('lS(this.s, e.foe).stalled ? `Stalled` : `Lost its place`', 'lS(this.s, e.foe).stalled ? `Stalled` : lS(this.s, e.foe).kind === `keeper` ? `Changing the bulb` : `Lost its place`')
sub('  const flat = (f) =>', '''  // how many of its eight lamps are still on
  const lamps = (u) => Math.ceil((u.hp / u.max) * 8 - 1e-6);
  // lamps go dark, and the light in the buckets rises
  function glowing(f) {
    let u = f.s.units.find((e) => e.kind === `keeper`),
      rig = u && f.a(u.id)?.rig;
    if (!rig?.bones) return;
    let on = lamps(u);
    f.lampsOn ??= 8;
    for (let i = 0; i < 8; i++) rig.bones.get(`lamp${7 - i}`)?.scale.setScalar(i < 8 - on ? 0.001 : 1);
    for (; f.lampsOn > on; f.lampsOn--) (f.fx.burst(f.a(u.id).spot(`core`), `#ffd27a`, 34, 7, 0.1, 0.7, 6), f.snd.impact(f.t, 0.8, `patch`), f.say(u.id, `LAMP OUT`, `word`));
    let k = [0.25, 0.7, 1.25][f.s.pails ?? 0];
    for (let n of [`pailL`, `pailR`]) rig.bones.get(n)?.scale.setScalar(k);
  }
  // what a boss says when it changes, one line or several
  async function words(f, e) {
    e.kind === `keeper` && eleventh.dusk?.();
    for (let w of [(WORDS[e.kind] ?? iw)[f.shown]].flat()) await f.speak(w);
  }
  const flat = (f) =>''')
sub('    holds, unpeek, echo, flat,', '    holds, unpeek, echo, flat, lamps, glowing, words,')
sub('        t.hot > 0 && o.append(', '        t.kind === `keeper` && o.append($(`span`, `st k-hot`, `LAMPS ${CBT.lamps(t)}`), $(`span`, `st${(e.pails ?? 0) > 1 ? ` ready` : ` k-shd`}`, (e.pails ?? 0) > 1 ? `BUCKETS FULL` : `BUCKETS ${[0, 50][e.pails ?? 0]}%`));\n        t.hot > 0 && o.append(')
sub('await this.speak((CBT.WORDS[e.kind] ?? iw)[this.shown]),', 'await CBT.words(this, e),')
sub('    show() {\n      this.snd.thin =', '    show() {\n      CBT.glowing(this);\n      this.snd.thin =')
