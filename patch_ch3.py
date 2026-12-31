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
