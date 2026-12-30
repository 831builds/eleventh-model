# Run by patch.py: tap-through text, and what two players in one fight need (src/coop.ts has the other half).
sub("""      (this.hud.talk(e),
        await Promise.race([
          this.clock.wait(1.6 + e.text.length * 0.052),
          new Promise((e) => {
            this.skip = e;
          }),
        ]),""", """      (this.hud.talk(e),
        await this.clock.wait(0.2),
        await new Promise((e) => {
          this.skip = e;
        }),""")
sub("""    async squadTurn() {
""", """    async squadTurn() {
      if (this.co) return this.co.squadTurn();
""")
sub('if (!this.choosing || e === this.set.bot) return;', 'if (!this.choosing || e === this.set.bot) return;\n      if (this.co && !this.co.mine(e)) return this.snd.ui(`no`);')
sub('n.jammed ? `Jammed` : this.bot === n.id ? `Bot`', 'n.jammed ? `Jammed` : this.who?.(n.id) ? this.who(n.id) : this.bot === n.id ? `Bot`')
# the mini games roll dice of their own, so the shared dice stay the same on both phones
sub("""      g = GAMES[id](f, k, o),
      res = null;""", """      dice = f.s.seed,
      g = (f.co && (f.s.seed = (Math.random() * 2 ** 32) >>> 0), GAMES[id](f, k, o)),
      res = null;
    f.co && (f.s.seed = dice);""")
# attacks: the one who attacks sends each hit as it lands, the other phone plays the hits it is sent
sub('      id = atk.game ?? GAME[atk.id],\n      last = atk.power.length - 1;', """      id = atk.game ?? GAME[atk.id],
      last = atk.power.length - 1,
      co = f.co,
      base = co?.take(8),
      far1 = co && e.seat !== co.me,
      sent = 0;""")
sub('(f.show(), f.hud.say(atk.name, bot ? `Bot partner` : ``));', '(f.show(), f.hud.say(atk.name, far1 ? (e.seat === `bot` ? `Bot` : co.room.mateName) : bot ? `Bot partner` : ``));')
sub('let hit = (n, grade, at = Math.max(f.t, go + 0.62) + 0.1) => {', 'let hit = (n, grade, at = Math.max(f.t, go + 0.62) + 0.1, all = null) => {')
sub("""        let ev = land(f, e, atk, n, grade, mult, n === last ? (last ? (id === `blind` ? grade : sum(grades)) : grade) : null);""", """        let whole = n === last ? (all ?? (last ? (id === `blind` ? grade : sum(grades)) : grade)) : null;
        co && !far1 && co.put(base + sent++, { n, g: grade, w: whole });
        let ev = land(f, e, atk, n, grade, mult, whole);""")
sub('    if (bot || f.auto) {\n      await f.clock.until(go + 0.95);', """    if (far1) {
      await f.clock.until(go + 0.7);
      for (let i = 0; ; i++) {
        let v = await co.grade(base + i, e.seat, () => {
          if (stop || i > last) return { end: 1 };
          let g = co.luck();
          return { n: i, g, w: i === last ? (last && id !== `blind` ? sum([...grades.slice(0, i), g]) : g) : null };
        });
        if (v.end) break;
        (hit(v.n, v.g, void 0, v.w), await Promise.all(jobs));
        v.n === last && f.say(c, v.w === `perfect` ? `PERFECT` : v.w === `good` ? `GOOD` : `MISS`, v.w === `miss` ? `hurt` : `word`);
      }
    } else if (bot || f.auto) {
      await f.clock.until(go + 0.95);""")
sub('    await Promise.all(jobs);\n    (await f.clock.wait(0.26)', '    await Promise.all(jobs);\n    co && !far1 && co.put(base + sent, { end: 1 });\n    (await f.clock.wait(0.26)')
sub("""      let r = this.snd.nextBeat(this.t + 1.9);
      for (let e of this.s.units)""", """      let r = this.snd.nextBeat(this.t + 1.9),
        co = this.co,
        base = co?.take(8),
        far1 = co && e.seat !== co.me;
      for (let e of this.s.units)""")
sub('        let c = await this.ringTap(e.target, n, n - [0.86, 0.58, 0.4][o], o, null),', """        let c = far1
          ? (await this.clock.until(n), await co.grade(base + o, e.seat, () => co.luck()))
          : await this.ringTap(e.target, n, n - [0.86, 0.58, 0.4][o], o, null);
        co && !far1 && co.put(base + o, c);
        let""")
# enemy attacks
sub('      isBot = (e) => e === f.set.bot,\n      a = f.snd.nextBeat(f.t + 0.35),', """      co = f.co,
      base = co ? co.take(64) : 0,
      isBot = (e) => e === f.set.bot || (co && !co.mine(e)),
      a = (co && (await co.ready(base, e.targets)), f.snd.nextBeat(f.t + 0.35)),""")
i = s.index('    for (; g < hits.length; g++) {\n      let h = hits[g],')
j = s.index('    ((f.guardFor = null), (f.sched = null), f.hud.hint(null)', i)
loop = s[i:j]
def rep(a, b):
    global loop
    assert loop.count(a) == 1, (loop.count(a), a)
    loop = loop.replace(a, b)
head, tail = '      for (let [t, r, ev] of res) {\n', '        f.apply(ev, e.foe);\n      }\n'
k, m = loop.index(head), loop.index(tail)
show = '    let rang = ``;\n    let show = (h, t, r) => {\n' + loop[k + len(head):m] + '    };\n    let chain = Promise.resolve();\n'
loop = loop[:k] + '      for (let [t, r, ev] of res) (show(h, t, r), f.apply(ev, e.foe));\n' + loop[m + len(tail):]
rep('        }),\n        rang = ``;\n', '        });\n      rang = ``;\n')
rep('await f.clock.until(h.t), f.check());', """await f.clock.until(h.t), f.check());
      if (co) {
        // my robots answer at once, on what I pressed. The damage is counted in the same order on both phones.
        let slot = base + 2 + g * 4,
          own = new Map();
        rang = ``;
        h.to.forEach((t, i) => {
          if (isBot(t) || lS(f.s, t).hp <= 0) return;
          let r = got[g] ?? `hit`;
          (own.set(t, r), co.put(slot + i, r), f.report[r === `hit` ? `hits` : r === `parry` ? `parry` : `dodge`]++, show(h, t, r));
        });
        chain = chain.then(async () => {
          for (let [i, t] of h.to.entries()) {
            if (f.s.over || lS(f.s, t).hp <= 0) continue;
            let r = own.get(t);
            if (!r) {
              r = (await co.wait(slot + i, co.owner(t), () => co.guess(h.k))).v;
              let u = f.a(t);
              r !== `hit` && (r === `jump` ? u.hop : r === `parry` ? u.block : u.side).to(r === `jump` ? 0.8 : 1, f.t, 0.05).to(0, f.t + 0.16, 0.24);
              (own.size || (rang = ``), show(h, t, r));
            }
            (hist.get(t)?.push(r), f.apply(take(f, e, t, r, h), e.foe));
          }
          f.show();
        });
        chain.catch(noop);
        continue;
      }""")
s = s[:i] + show + loop + '    co && (await chain, f.check());\n' + s[j:]
sub('    opt && ((u.s.kits = opt.kits), EM.drop(u));', '    opt && ((u.s.kits = opt.kits), opt.begin?.(u), EM.drop(u));')
sub('o === u && v(s, e, CBT.award(s, e, u), opt));', 'o === u && opt?.over?.(e.won), o === u && v(s, e, CBT.award(s, e, u), opt));')
sub(': gw(a ? `` : `main`, () => void _(e, opt), t.won ? `Fight again` : `Try again`),', ': gw(a ? `` : `main`, () => (opt?.again ? opt.again() : void _(e, opt)), t.won ? `Fight again` : `Try again`),')
sub('      fight: (e, t) => void _(e, t),', """      fight: (e, t) => void _(e, t),
      // out of a fight without a result
      out: () => (o?.stop(), g(), rT.replaceChildren()),""")
sub('      if (!mine || o || telling() || document.hidden) return;', '      if (!mine || o || telling() || EM.room?.busy || document.hidden) return;')
sub('location.replace(`./?v=${e}`)', 'location.replace(`./?v=${e}${location.hash}`)')
sub('o || telling() || sessionStorage', 'o || telling() || EM.room?.busy || sessionStorage')
