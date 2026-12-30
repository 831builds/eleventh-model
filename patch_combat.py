# Run by patch.py, last: four robots, three skills each, effects that always work, and a timing game of its own for every attack.
# The new code itself is in src/fight/.
fight = lambda n: pathlib.Path(f'src/fight/{n}').read_text(encoding='utf8')
def cut(a, z, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    i = s.index(a); j = s.index(z, i)
    s = s[:i] + b + s[j:]

# ---- the timing games. The two that asked for fast tapping are gone.
cut('    // JACK, Clamp: tap fast, the jaws slip open again\n', '    // KETTLE, Flash Boil: hold for heat', '')
cut('    // Hotfix: tap the exact number\n', '    // Crosswind: arrows', '')
sub('  };\n  // three small grades into one\n', fight('games.js') + '  };\n  // three small grades into one\n')
sub('GAME = { clamp: `mash`, boil: `boil`, ghost: `shells`, chain: `blind`, herd: `spots`, hotfix: `count`, crosswind: `sides` },',
    'GAME = { clamp: `jaws`, pry: `swing`, brace: `plates`, boil: `boil`, cloud: `spread`, burst: `redline`, tag: `scope`, ghost: `shells`, overclock: `dials`, stitch: `weave`, jolt: `lamps`, rewire: `sparks`, chain: `blind`, herd: `spots`, hotfix: `bolt`, crosswind: `sides` },')
sub('      mash: `Tap as fast as you can.`,\n', '''      jaws: `Two jaws close. Press once, as they meet.`,
      swing: `The bar swings. Press at the bottom, both times.`,
      plates: `Four plates fall. Press as each one lands.`,
      spread: `Steam rolls outward. Press as it crosses each gold ring.`,
      redline: `The needle speeds up. Press on the gold line, before it blows.`,
      scope: `Press when the crosshair lines up with the gold dot.`,
      dials: `Two dials. Press when both point straight up.`,
      pulse: `Skip the small bump. Press as the big beat reaches the gold line.`,
      weave: `Press each time the needle goes through the cloth.`,
      lamps: `The lamps go out evenly. Press the moment the red one does.`,
      sparks: `Two sparks run at each other. Press as they cross.`,
      bolt: `The bolt slows down. Press as the red mark stops at the top.`,
''')
sub('      count: `Tap exactly that many times. Not one more.`,\n', '')
sub('      patch: { id: `poke`,', '      dolly: { id: `paddles`, name: `Paddles`, cost: 0, power: [0.85], on: `foe`, game: `pulse`, text: `Press on the big heartbeat. Gives 1 Compute` },\n      patch: { id: `poke`,')
sub('      patch: { name: `Nerve`,', '      dolly: { name: `Charge`, text: `Builds when a robot is hurt or repaired. Each adds 25% to the next shock.` },\n      patch: { name: `Nerve`,')

# ---- what an attack does
sub('u.robot === `kettle` && kind === `skill` && u.skill.on !== `ally` && ((m += 0.2 * c), (u.charge = 0)),',
    '(u.robot === `kettle` || u.robot === `dolly`) && kind[0] === `s` && eC(u, kind).on !== `ally` && ((m += (u.robot === `dolly` ? 0.25 : 0.2) * c), (u.charge = 0)),')
sub('  // one hit of an attack lands\n', fight('skills.js') + fight('peek.js') + '  // one hit of an attack lands\n')
sub('    if (atk.on === `ally`) {\n', '''    if (atk.on === `ally` && EFFECT[atk.id]) {
      whole && EFFECT[atk.id](f, u, null, whole, ev);
      return gS(s, ev);
    }
    if (atk.on === `ally`) {
''')
sub('e === t || atk.on === `foes`, atk.cost > 0, u, ev));', 'e === t || atk.on === `foes`, atk.cost > 0, u, ev, atk.breaker));')
sub('''    if (whole === `perfect` && atk.cost)
      (atk.status && t.hp > 0 && (t.immune[atk.status] ? ev.push({ e: `immune`, id: t.id }) : ((t.status[atk.status] = 2), ev.push({ e: `status`, id: t.id, s: atk.status }))),
        atk.id === `crosswind` && fS(s, 1, ev));''', '''    if (whole && atk.cost)
      (EFFECT[atk.id]?.(f, u, t, whole, ev), atk.status && put(t, atk.status, whole, ev), atk.id === `crosswind` && whole === `perfect` && fS(s, 1, ev));''')
sub('  function strain(f, t, grade, on, skill, u, ev) {', '  function strain(f, t, grade, on, skill, u, ev, breaker) {')
sub('t.strain >= 100 && skill && grade !== `miss` &&', 't.strain >= 100 && breaker && grade !== `miss` &&')
sub('        u.robot === `patch` && (u.charge = 0),\n', '        u.robot === `patch` && (u.charge = 0),\n        ((d) => d && d.hp > 0 && load(d, 1))(s.units.find((e) => e.robot === `dolly`)),\n')
sub('    edge: (t, n) => (n.stalled ? 1.35 : 1),\n', '    edge, guarded, cook, bot,\n')
sub('  if (n.hp <= 0) return;\n  let o = i === `perfect`', '  if (n.hp <= 0 || CBT.guarded(n, a)) return;\n  let o = i === `perfect`')
sub('((n.status = {}), a.push({ e: `down`, id: n.id }));', '((n.status = {}), (n.hot = n.shield = 0), a.push({ e: `down`, id: n.id }));')

# ---- names for what sticks to a robot
cut('  eS = {\n', '  tS = { id: `basic`', '''  eS = {
    hot: { name: `Hot`, icon: `HOT`, text: `Burns at the end of every round`, k: `hot` },
    throttle: { name: `Cracked`, icon: `CRACKED`, text: `Armor cut in half`, k: `crk` },
    mark: { name: `Marked`, icon: `MARKED`, text: `The next hit does 50% more`, k: `mrk` },
    lock: { name: `Pinned`, icon: `PINNED`, text: `No special attacks`, k: `pin` },
    hallucinate: { name: `Confused`, icon: `CONFUSED`, text: `Next attack hits its own side`, k: `cnf` },
    slow: { name: `Slowed`, icon: `SLOWED`, text: `Hits a third softer`, k: `slo` },
    overflow: { name: `Overloaded`, icon: `OVERLOADED`, text: `Loses its next attack`, k: `cnf` },
    shield: { name: `Shield`, icon: `SHIELD`, text: `Blocks one hit`, k: `shd` },
    power: { name: `Powered`, icon: `POWERED`, text: `30% more damage`, k: `pow` },
  },
''')

# ---- the squad
def skills(robot, end, js):
    a = f'    {robot}: {{\n      id: `{robot}`,'
    i = s.index(a); j = s.index('      skill: {', i); k = s.index('\n      },\n', j) + len('\n      },\n')
    return s[:j] + js + s[k:]
sk = lambda *l: '      skills: [\n' + ''.join(f'        {e},\n' for e in l) + '      ],\n'
s = skills('jack', None, sk(
    '{ id: `clamp`, name: `Clamp`, cost: 2, power: [1.5], on: `foe`, short: `Pinned`, text: `Pins an enemy: no special attacks` }',
    '{ id: `pry`, name: `Pry Bar`, cost: 2, power: [1.4], on: `foe`, short: `Cracks. Breaker`, breaker: !0, text: `Cracks its armor in half` }',
    '{ id: `brace`, name: `Brace`, cost: 2, power: [0], on: `ally`, short: `Shields everyone`, text: `A shield for each robot. It blocks one hit` }'))
s = skills('kettle', None, sk(
    '{ id: `boil`, name: `Flash Boil`, cost: 2, power: [1.1], on: `foe`, short: `3 Hot`, text: `Sets an enemy burning` }',
    '{ id: `cloud`, name: `Steam Cloud`, cost: 3, power: [0.75], on: `foes`, short: `Hits all. 1 Hot`, text: `Hits everyone and heats them up` }',
    '{ id: `burst`, name: `Overpressure`, cost: 4, power: [1.2], on: `foe`, short: `Pops Hot. Breaker`, breaker: !0, text: `Sets off all the heat on one enemy at once` }'))
s = skills('patch', None, sk(
    '{ id: `tag`, name: `Tag`, cost: 1, power: [0.6], on: `foe`, short: `Marked`, text: `The next hit on it does 50% more` }',
    '{ id: `ghost`, name: `Ghost Token`, cost: 2, power: [1.3], on: `foe`, short: `Confused`, text: `Its next attack hits its own side` }',
    '{ id: `overclock`, name: `Overclock`, cost: 2, power: [0], on: `ally`, short: `Powers a friend`, text: `The strongest robot still to act does 30% more` }'))
i = s.index('    patch: {\n      id: `patch`,')
s = s[:i] + '''    dolly: {
      id: `dolly`,
      name: `DOLLY`,
      role: `Medic`,
      color: `#ff7a9a`,
      hull: 110,
      output: 23,
      guard: 9,
      reach: 2.4,
''' + sk(
    '{ id: `stitch`, name: `Stitch Up`, cost: 2, power: [0], on: `ally`, short: `Repairs weakest`, text: `Repairs your weakest robot by a third` }',
    '{ id: `jolt`, name: `Jolt`, cost: 2, power: [1.4], on: `foe`, short: `Slowed`, text: `A shock. It hits a third softer afterwards` }',
    '{ id: `rewire`, name: `Rewire`, cost: 3, power: [1.2], on: `foe`, short: `+repair. Breaker`, breaker: !0, text: `Shocks an enemy and repairs whoever is worst off` }') + '    },\n' + s[i:]
s = s.replace('id: `chain`,\n', 'id: `chain`,\n        breaker: !0,\n        short: `Two beats. Breaker`,\n', 1).replace('id: `herd`,\n', 'id: `herd`,\n        breaker: !0,\n        short: `Hits all. Breaker`,\n', 1)
sub('skill: { id: `hotfix`, name: `Hotfix`, cost: 2, power: [0], on: `ally`, text: `Tap an exact number. Repairs your weakest robot by up to 42%` },', 'skill: { id: `hotfix`, name: `Hotfix`, cost: 2, power: [0], on: `ally`, short: `Repairs weakest`, text: `Repairs your weakest robot by up to 42%` },')
sub('skill: { id: `crosswind`, name: `Crosswind`, cost: 2, power: [1.4], on: `foe`,', 'skill: { id: `crosswind`, name: `Crosswind`, cost: 2, power: [1.4], on: `foe`, breaker: !0, short: `May refund 1`,')
sub('ROB = [`jack`, `kettle`, `patch`],', 'ROB = [`jack`, `kettle`, `patch`, `dolly`],')
sub('parts: { jack: [0, 0, 0, 0], kettle: [0, 0, 0, 0], patch: [0, 0, 0, 0] }, did: {}, wear: { jack: [], kettle: [], patch: [] }', 'parts: { jack: [0, 0, 0, 0], kettle: [0, 0, 0, 0], patch: [0, 0, 0, 0], dolly: [0, 0, 0, 0] }, did: {}, wear: { jack: [], kettle: [], patch: [], dolly: [] }')
sub('            a = [`jack`, `kettle`, `patch`].map((e) => {', '            a = [`jack`, `kettle`, `patch`, `dolly`].map((e) => {')
sub('                skill: r?.skill ?? t.skill,\n', '                skills: [...t.skills, ...(r ? [r.skill] : [])],\n                skill: r?.skill ?? t.skills[0],\n                hot: 0,\n                shield: 0,\n')
# some enemies carry a shield into the fight, and any boss can have three phases
sub('                status: {},\n                immune: {},\n              });', '                status: {},\n                immune: {},\n                shield: n.shield ?? 0,\n                hot: 0,\n              });')
sub('else if (n.kind === `tallyman`) {', 'else if (n.boss) {')
sub('for (let e of news) lines.push(`New habit:', 'if (!won && iT.hard !== `easy`) lines.push(`Too tough? The pause menu has an Easy setting.`);\n    for (let e of news) lines.push(`New habit:')
# every boss has words of its own, and with two phones a line moves on by itself so neither waits for the other's thumb
sub('await this.speak(iw[this.shown])', 'await this.speak((CBT.WORDS[e.kind] ?? iw)[this.shown])')
sub('''        await new Promise((e) => {
          this.skip = e;
        }),
        (this.skip = null),
        this.hud.talk(null),''', '''        await (this.co ? Promise.race([new Promise((e) => (this.skip = e)), this.clock.wait(3.2)]) : new Promise((e) => (this.skip = e))),
        (this.skip = null),
        this.hud.talk(null),''')
sub('  const GROW = {' if False else '  // end of a round\n  function round(f) {', '  const WORDS = {};\n  // end of a round\n  function round(f) {')
sub('(this.big = e.fight.foes.includes(`tallyman`))', '(this.big = e.fight.foes.some((e) => iS[e].boss))')
sub('units: a, compute: 4, merge: 0', 'units: a, compute: 5, merge: 0')
sub('(e.round++, e.round > 1 && fS(e, 1, t));', '(e.round++, e.round > 1 && fS(e, 2, t));')
sub('var eC = (e, t) => (t === `skill` && e.skill ? e.skill : (CBT.BASIC[e.robot] ?? tS));', 'var eC = (e, t) => (/^s\\d$/.test(t) ? e.skills[+t[1]] : (CBT.BASIC[e.robot] ?? tS));')
sub('  if (n === `skill`) {\n', '  if (/^s\\d$/.test(n)) {\n    if (!eC(r, n)) return `Not fitted`;\n')
sub('              t.kind === `skill` && fS(e, -eC(i, t.kind).cost, r),', '              /^s\\d$/.test(t.kind) && fS(e, -eC(i, t.kind).cost, r),')
cut('function fC(e, t) {\n', 'function pC(e) {', 'function fC(e, t) {\n  return CBT.bot(e, t);\n}\n')
sub('let n = [`Digit1`, `Digit2`, `Digit3`, `Digit4`].indexOf(e);\n      n >= 0 && this.choosing && this.choose([`basic`, `skill`, `kit`, `merge`][n]);', 'let n = [`Digit1`, `Digit2`, `Digit3`, `Digit4`, `Digit5`, `Digit6`].indexOf(e);\n      n >= 0 && this.choosing && this.choose([`basic`, `s0`, `s1`, `s2`, `kit`, `merge`][n]);')
sub('''  sw = [
    [`jack`, -0.2, 2.2],
    [`kettle`, 2.6, 5.2],
    [`patch`, -2.9, 4.4],
  ],''', '''  sw = [
    [`jack`, -1.2, 2.3],
    [`kettle`, 3, 4.5],
    [`patch`, -3.5, 4.7],
    [`dolly`, 0.9, 5.3],
  ],''')
sub('n - [0.86, 0.58, 0.4][o], o, null)', 'n - [0.86, 0.66, 0.5, 0.4][o], o, null)')
sub('let u = iC(this.s, e.target, c, o === 2);', 'let u = iC(this.s, e.target, c, o === sw.length - 1);')
sub('a === `Ensemble` ? 1 : 0.7) / 3;', 'a === `Ensemble` ? 1 : 0.7) / 4;')
sub('    kettle: { r: 0.75, h: 2.25, w: 1.05, t: 2.35 },\n', '    kettle: { r: 0.75, h: 2.25, w: 1.05, t: 2.35 },\n    dolly: { r: 0.62, h: 2.3, w: 1, t: 2.5 },\n')
sub('    hound: function () {', fight('dolly.js') + '    hound: function () {')
sub('        n === `patch` &&\n', '        n === `dolly` && (this.noise(this.sfx, r, 0.22, 0.4, 3400, `bandpass`, 2.5, 900), this.tone(this.sfx, 2600, r, 0.16, 0.12, `sawtooth`, 140), this.tone(this.sfx, 62, r, 0.3, 0.25, `square`, 48, 600)),\n        n === `patch` &&\n')
sub('    cores: { jack: null, kettle: null, patch: null },', '    cores: { jack: null, kettle: null, patch: null, dolly: null },')
sub('cores: opt?.plain ? { jack: null, kettle: null, patch: null }', 'cores: opt?.plain ? { jack: null, kettle: null, patch: null, dolly: null }')
sub('        new f9(`patch`, `patch`, new U(1.5, 5.2), !0),\n', '        new f9(`patch`, `patch`, new U(1.5, 5.2), !0),\n        new f9(`dolly`, `dolly`, new U(-5.1, 4.9), !0),\n')
sub('...[`jack`, `kettle`, `patch`].map((e) => {', '...[`jack`, `kettle`, `patch`, `dolly`].map((e) => {')
sub('`${rS[t].skill.name}. ${rS[t].shift}` : `Skill: ${nS[e].skill.name}`', '`Adds ${rS[t].skill.name}. ${rS[t].shift}` : `No extra skill`')
sub('`You control all three`', '`You control all four`')

# ---- the enemies meet four robots now
for a, b in [('      hull: 225,\n', 300), ('      hull: 420,\n', '560,\n      shield: 1'), ('      hull: 1900,\n', 2650)]:
    sub(a, f'      hull: {b},\n')

# ---- the end of a round: heat
sub('(await this.foeTurn(), dC(this.s), CBT.round(this));', '(await this.foeTurn(), await this.simmer(), dC(this.s), CBT.round(this));')
sub('    async foeTurn() {\n', '''    async simmer() {
      if (this.s.over || !uS(this.s, `foe`).some((e) => e.hot)) return;
      for (let e of uS(this.s, `foe`)) e.hot && (this.fx.burst(this.a(e.id).spot(`core`), `#ff6a1a`, 10 + e.hot * 4, 3, 0.16, 0.8, -3), this.a(e.id).jolt.kick(0.3, this.t, 0.25));
      (this.snd.ok() && this.snd.noise(this.snd.sfx, this.snd.ctx.currentTime, 0.6, 0.25, 900, `bandpass`, 0.8, 3000), this.apply(CBT.cook(this.s), null), await this.clock.wait(0.55), await this.phases());
    }
    async foeTurn() {
''')
sub('e.hp > 0 && e.status.throttle && this.fx.burst(', 'e.hp > 0 && e.hot && this.fx.burst(')
sub('        else if (t.e === `status`) (this.snd.ui(`status`), this.say(t.id, eS[t.s].name, `st2 cy`));', '''        else if (t.e === `status`) (this.snd.ui(t.s === `shield` || t.s === `power` ? `pick` : `status`), this.say(t.id, t.n ? `${eS[t.s].name} ${t.n}` : eS[t.s].name, `st2 cy`), t.s === `shield` && this.fx.wave(this.a(t.id).spot(`core`), `#7fd8ff`, 2.2, 0.45));
        else if (t.e === `block`) (this.say(t.id, `BLOCKED`, `st2 word`), this.fx.wave(this.a(t.id).spot(`core`), `#7fd8ff`, 3, 0.35), this.fx.sparkle(this.a(t.id).spot(`core`), `#bfeaff`, 1.8, 0.25));
        else if (t.e === `burst`) (this.snd.boom(), this.cam.shake(0.9), this.fx.burst(this.a(t.id).spot(`core`), `#ff6a1a`, 40 + t.n * 8, 10, 0.18, 0.9), this.fx.wave(this.a(t.id).spot(`core`), `#ffb066`, 6, 0.6), this.say(t.id, `BOOM`, `st2 word`));''')

# ---- the screen
s = s.replace('Math.max(w / 2, Math.min(w - 135, 424))', 'Math.max(w / 2, Math.min(w - 135, 590))')
sub('`USE A SKILL`', '`BREAK IT`')
sub('''        for (let e of Object.keys(t.status)) {
          let t = $(`span`, `st`, eS[e].icon);
          ((t.title = eS[e].name), o.append(t));
        }''', '''        t.shield > 0 && o.append($(`span`, `st k-shd`, `SHIELD`));
        t.hot > 0 && o.append($(`span`, `st k-hot`, `HOT ${t.hot}`));
        for (let e of Object.keys(t.status)) {
          let t = $(`span`, `st k-${eS[e].k}`, eS[e].icon);
          ((t.title = eS[e].text), o.append(t));
        }''')
sub('                  $(`small`, ``, `${n.hp}`),\n', '                  $(`small`, ``, `${n.hp}`),\n                  $(`div`, `on`, ...(n.shield > 0 ? [$(`span`, `st k-shd`, `SHIELD`)] : []), ...(n.status.power ? [$(`span`, `st k-pow`, `POWER`)] : [])),\n')
cut('    menu(e, t) {\n', '    guard(e, t = ``) {\n', '''    // your turn: four buttons, and the skills behind the second one
    open = null;
    menu(e, t) {
      CBT.unpeek();
      if ((this.acts.replaceChildren(), (this.tip.textContent = ``), this.acts.classList.remove(`many`), this.tip.classList.remove(`many`), !t)) return void (this.open = null);
      let me = e.units.find((e) => e.id === t),
        plain = eC(me, `basic`),
        rule = CBT.RULE[me.robot],
        add = (cls, name, small, off, go) => this.acts.append(gw(`act ${cls}${off ? ` off` : ``}`, go, $(`b`, ``, name), $(`span`, ``, small))),
        r = (n, name, small, cls = ``) => {
          let o = tC(e, t, n);
          add(cls, name, o ?? small, o, () => this.onAct(n));
        };
      this.open !== t && (this.open = null);
      if (this.open) {
        me.skills.forEach((k, i) => {
          let o = tC(e, t, `s${i}`);
          add(`skill`, k.name, k.short ?? k.text, o, () => this.onAct(`s${i}`));
          this.acts.lastChild.prepend($(`i`, `cost`, `${k.cost}`));
          CBT.holds(this, this.acts.lastChild, me, k);
        });
        add(`back`, `Back`, `${e.compute} Compute left`, !1, () => ((this.open = null), this.menu(e, t)));
        let many = me.skills.length > 3;
        (this.acts.classList.toggle(`many`, many), this.tip.classList.toggle(`many`, many));
        this.tip.replaceChildren($(`div`, ``, `The number is what it costs. Hold a button to see what it does.`));
        return;
      }
      let can = me.skills.filter((k, i) => !tC(e, t, `s${i}`)).length;
      (r(`basic`, plain.name, `Gain 1 Compute`, `main`),
        add(`skills`, `Skills`, can ? `${can} ready` : (tC(e, t, `s0`) ?? `None ready`), !can && me.jammed, () => ((this.open = t), this.menu(e, t))),
        r(`kit`, `Repair kit`, `${e.kits} left`),
        r(
          `merge`,
          `Merge`,
          e.merge >= 100
            ? { Monolith: `One huge hit`, Ensemble: `Hits all foes`, Consensus: `Hits all, +4 Compute` }[rC(e)]
            : `${Math.floor(e.merge)}% charged`,
          e.merge >= 100 ? `merge-on` : ``,
        ),
        this.tip.replaceChildren($(`div`, ``, me.charge ? `${rule.name} ${me.charge} of 3. ${rule.text}` : rule.text)),
        CBT.holds(this, this.acts.firstChild, me, plain));
    }
''')

sub('h - (g.id === `shells` || g.id === `sides` ? 48 : 41), g.label));', 'h - (g.id === `shells` || g.id === `sides` ? 48 : 41) - (g.up ?? 0), g.label));')

# ---- easy, medium, hard: only how much everybody can take. The timing never changes.
sub('  // end of a round\n  function round(f) {', '''  const HARD = { easy: { name: `Easy`, us: 1.65, them: 0.62 }, medium: { name: `Medium`, us: 1, them: 1 }, hard: { name: `Hard`, us: 0.63, them: 1.2 } };
  // sets everybody's health to a difficulty, in the middle of a fight too. Whoever was half broken stays half broken.
  function tune(s, to) {
    let d = HARD[to] ?? HARD.medium;
    s.hard = to;
    for (let u of s.units) {
      u.full ??= u.max;
      let part = u.hp / u.max;
      u.max = Math.max(1, Math.round(u.full * (u.side === `squad` ? d.us : d.them)));
      u.hp = u.hp > 0 ? Math.max(1, Math.round(u.max * part)) : 0;
    }
  }
  // end of a round
  function round(f) {''')
sub('(u.output *= 1 + 0.22 * r), (u.strain = 0));\n', '(u.output *= 1 + 0.22 * r), (u.strain = 0));\n    tune(s, iT.hard);\n')
# the story's enemies grow with the chapters. `tier` is the level a squad has by then; practice fights have none.
sub('((u.hp = u.max = Math.round(u.max * (1 + 0.35 * r))), (u.output *= 1 + 0.22 * r)', '((u.hp = u.max = Math.round(u.max * (1 + 0.35 * r) * (1 + GROW.hp * (u.boss ? 0.5 : 1) * ((set.fight?.tier ?? 1) - 1)))), (u.output *= (1 + 0.22 * r) * (1 + GROW.hit * (u.boss ? 0.32 : 1) * ((set.fight?.tier ?? 1) - 1)))')
sub('  const HARD = { easy:', '  const GROW = { hp: 0.045, hit: 0.1 };\n  const HARD = { easy:')
sub('    edge, guarded, cook, bot,\n', '    edge, guarded, cook, bot, tune, HARD, GROW, WORDS,\n')
sub('    cores: { jack: null, kettle: null, patch: null, dolly: null },', '    cores: { jack: null, kettle: null, patch: null, dolly: null },\n    hard: `medium`,')
sub('          gw(``, h, `Settings`),\n', '''          hardKey(),
          gw(``, h, `Settings`),
''')
sub('  let fingers = new Map(),\n', '''  // the difficulty button in the pause menu
  let hardKey = () => {
    let name = () => `Difficulty: ${(CBT.HARD[iT.hard] ?? CBT.HARD.medium).name}`,
      b = gw(
        ``,
        () => {
          let l = Object.keys(CBT.HARD);
          iT.hard = l[(l.indexOf(iT.hard) + 1) % l.length];
          (aT(), t.ui(`move`), (b.textContent = name()));
          // with a friend both phones have to agree, so it waits for the next fight
          o && !o.co && !o.s.over && (CBT.tune(o.s, iT.hard), o.show());
        },
        name(),
      );
    return b;
  };
  let fingers = new Map(),
''')

# hold a skill to see what it does
sub('    edge, guarded, cook,', '    holds, unpeek, show: (stage) => card?.draw(stage),\n    edge, guarded, cook,')
sub('      this.renderer.render(this.scene, this.camera);', '      CBT.show(this);\n      this.renderer.render(this.scene, this.camera);')
