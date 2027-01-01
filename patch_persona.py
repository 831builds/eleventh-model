# Run by patch.py: PERSONA. Every round it sounds like somebody, and two robots hold back until one of the others has hit it.
sub('  // how many of its eight lamps are still on\n', '''  // whose voice it is this round, and who can't bring themselves to hit that person
  const HELD = { volt: [`jack`, `kettle`], teo: [`jack`, `kettle`], bram: [`patch`, `dolly`], sister: [`patch`, `dolly`], mags: [`patch`, `dolly`] };
  const guise = (s, u) => (u.phase === 2 ? `sister` : u.phase === 3 ? (s.round % 2 ? `mags` : `teo`) : s.round % 2 ? `volt` : `bram`);
  const shy = (n, id) => n.kind === `persona` && n.hp > 0 && !n.seen && (HELD[n.as] ?? []).includes(id);
  // the first time it uses a voice, it says something in it
  async function voices(f) {
    let u = f.s.units.find((e) => e.kind === `persona` && e.hp > 0);
    if (!u || u.phase > 1) return;
    f.heard ??= {};
    if (f.heard[u.as] || !eleventh.tables.voices?.[u.as]) return;
    f.heard[u.as] = 1;
    for (let w of eleventh.tables.voices[u.as]) await f.speak(w);
  }
  // how many of its eight lamps are still on
''')
sub('    for (let u of uS(s, `foe`)) {\n      if (u.planned) continue;\n', '    for (let e of s.units) e.kind === `persona` && ((e.as = guise(s, e)), (e.seen = !1));\n    for (let u of uS(s, `foe`)) {\n      if (u.planned) continue;\n')
sub('pool = all.filter((e) => !e.pails && (!e.ph ||', 'pool = all.filter((e) => !e.pails && (!e.as || e.as === u.as) && (!e.ph ||')
sub('    t.status.power && (m *= 1.3);\n', '    t.status.power && (m *= 1.3);\n    // a friend\'s face: half a swing. Once somebody else has hit it, everybody can see what it is. The Merge never fell for it\n    n.kind === `persona` && t.side === `squad` && (t.id !== `squad` && shy(n, t.id) ? (m *= 0.45) : (n.seen = !0));\n')
sub('n.kind === `keeper` ? (n.hp / n.max > 0.5 ? 1 : 2) : ', 'n.kind === `keeper` ? (n.hp / n.max > 0.5 ? 1 : 2) : n.kind === `persona` ? (n.hp / n.max > 0.5 ? 1 : n.hp / n.max > 0.2 ? 2 : 3) : ')
sub('    let u = f.s.units.find((e) => e.kind === `keeper`),\n      rig = u && f.a(u.id)?.rig;\n', '''    let pp = f.s.units.find((e) => e.kind === `persona`);
    if (pp && f.worn !== pp.as) (f.worn && (f.fx.burst(f.a(pp.id).spot(`core`), `#eaf4ff`, 26, 6, 0.1, 0.6), f.snd.ui(`status`)), (f.worn = pp.as), eleventh.wear?.(f.a(pp.id).rig, pp.as));
    let u = f.s.units.find((e) => e.kind === `keeper`),
      rig = u && f.a(u.id)?.rig;
''')
sub('    e.kind === `keeper` && eleventh.dusk?.();\n', '''    e.kind === `keeper` && eleventh.dusk?.();
    e.kind === `persona` && ((e.as = guise(f.s, e)), (e.seen = !1), eleventh.static?.(f.shown), glowing(f));
''')
sub('    for (let w of [(WORDS[e.kind] ?? iw)[f.shown]].flat()) await f.speak(w);\n', '''    for (let w of [(WORDS[e.kind] ?? iw)[f.shown]].flat()) await f.speak(w);
    // blue, then red: whoever was just talked through it comes back stronger
    if (e.kind === `persona`) for (let t of f.shown === 2 ? [`patch`, `dolly`] : [`jack`]) { let n = f.s.units.find((e) => e.id === t); n && n.hp > 0 && ((n.status.power = 2), f.apply([{ e: `status`, id: t, s: `power` }], null)); }
''')
sub('holds, unpeek, echo, flat, lamps, glowing, words,', 'holds, unpeek, echo, flat, lamps, glowing, words, shy, voices,')
sub('    async foeTurn() {\n      this.snd.intensity = this.level();\n', '    async foeTurn() {\n      this.snd.intensity = this.level();\n      await CBT.voices(this);\n')
sub('        t.kind === `keeper` && o.append(', '        t.kind === `persona` && o.append($(`span`, `st k-hot`, `AS ${ { volt: `VOLT`, bram: `BRAM`, sister: `HIS SISTER`, mags: `MAGS`, teo: `TEO` }[t.as] ?? `NOBODY`}`));\n        t.kind === `keeper` && o.append(')
sub('n.jammed ? `Jammed` : this.who?.(n.id)', 'n.jammed ? `Jammed` : e.units.some((e) => CBT.shy(e, n.id)) ? `Holds back` : this.who?.(n.id)')
