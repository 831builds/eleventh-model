# Run by patch.py: the main menu in pages (story, practice arena, level select, settings), and the borrowed squad for level select.
i = s.index('        e.replaceChildren(\n          $(`div`, `duo`, shop, extra),')
j = s.index('    (r(),\n      rT.append(\n', i)
s = s[:i] + '''        menuDraw = r;
        let go = (p) => () => {
            ((page = p), t.ui(`move`), r(), (e.scrollTop = 0));
          },
          card = (cls, name, text, f) => gw(`fight ${cls}`, f, $(`div`, ``, $(`b`, ``, name), $(`span`, ``, text))),
          head = (name) => $(`h3`, `sect`, name),
          top = (name) => $(`div`, `sect back`, gw(``, go(`home`), `Back`), $(`h3`, ``, name)),
          beat = aS.filter((e) => iT.beaten.includes(e.id)).length,
          story = EM.story;
        e.replaceChildren(
          ...(page === `arena`
            ? [
                top(`Practice arena`),
                ...aS.map((e) =>
                  gw(`fight${iT.beaten.includes(e.id) ? ` done` : ``}`, () => void _(e), $(`div`, ``, $(`b`, ``, e.name), $(`span`, ``, e.blurb))),
                ),
                $(`div`, `duo`, shop, extra),
              ]
            : page === `levels` && story
              ? [
                  top(`Level select`),
                  $(`p`, `note`, `For trying things out. You get a ready-made squad at the right level, and your own game and robots stay as they are.`),
                  $(
                    `div`,
                    `opts`,
                    n(`You play`, story.tryAs === `mags` ? `Mags` : `Teo`, `Tap to change`, () => {
                      story.tryAs = story.tryAs === `mags` ? `teo` : `mags`;
                    }),
                  ),
                  ...story.levels(),
                  $(`p`, `note`, `Chapters 1 to 8 show up here as they are built.`),
                ]
              : page === `saves` && story
              ? [
                  top(`Saved games`),
                  $(`p`, `note`, story.saves.free() ? `Your place is saved on this phone each time you reach a new room.` : `All slots are in use. Delete one to start a new game.`),
                  ...story.slots(r),
                ]
              : page === `setup`
                ? [
                    top(`Settings`),
                    $(
                      `div`,
                      `opts`,
                      n(`Timing`, oS[iT.diff].name, { story: `Wide windows`, standard: `As designed`, frontier: `Tight windows` }[iT.diff], () => {
                        iT.diff = p(Object.keys(oS), iT.diff);
                      }),
                      n(`PATCH is driven by`, iT.bot ? `Bot partner` : `You`, iT.bot ? `It picks its own moves` : `You control all three`, () => {
                        iT.bot = !iT.bot;
                      }),
                      n(`Sound and motion`, `Settings`, ``, () => h()),
                      ...[`jack`, `kettle`, `patch`].map((e) => {
                        let t = iT.cores[e];
                        return n(`${nS[e].name}'s Core`, t ? rS[t].name : `None`, t ? `${rS[t].skill.name}. ${rS[t].shift}` : `Skill: ${nS[e].skill.name}`, () => {
                          iT.cores[e] = p(i, t);
                        });
                      }),
                    ),
                  ]
                : [
                    ...(story ? [head(`Story`), ...story.cards({ saves: go(`saves`) }), $(`div`, `duo`, EM.room.card(), card(`pick`, `Level select`, `Try any part that is built`, go(`levels`)))] : []),
                    head(`Practice`),
                    card(`arena`, `Practice arena`, beat ? `${beat} of ${aS.length} fights beaten` : `Three fights to learn the timing`, go(`arena`)),
                    $(`div`, `duo`, shop, card(`setup`, `Settings`, `Timing, Cores, sound`, go(`setup`))),
                  ]),
        );
      };
''' + s[j:]
# a squad for trying a level: never saved, and your own comes back afterwards
sub('''  let data = null;
  function save() {
''', '''  let data = null,
    lent = !1;
  function lend(lvl, xp = 0) {
    ((lent = !!lvl), (data = null));
    if (!lvl) return;
    ((data = fresh()), (data.lvl = lvl), (data.xp = xp));
    // one part for each level, spread so every robot gets what suits it
    ROB.forEach((e, i) => {
      for (let n = 0; n < lvl - 1; n++) data.parts[e][(i + n) % 4]++;
    });
  }
  function save() {
    if (lent) return;
''')
sub('    squad, save, gear,', '    squad, save, lend, keep: () => ((lent = !1), save()), gear,')
# each save slot has its own robots. Slot 1 keeps the name it had before there were slots
sub('''  let data = null,
    lent''', '''  let slotKey = () => {
    let n = 1;
    try {
      n = Number(localStorage.getItem(`eleventh.slot`));
    } catch {}
    return `eleventh.squad${n > 1 && n < 6 ? `.${n}` : ``}`;
  };
  let data = null,
    lent''')
sub('localStorage.setItem(`eleventh.squad`, ', 'localStorage.setItem(slotKey(), ')
sub('localStorage.getItem(`eleventh.squad`)', 'localStorage.getItem(slotKey())')
sub('} else if (iT.beaten?.length) {', '} else if (iT.beaten?.length && slotKey() === `eleventh.squad`) {')
# pause: Unstuck, and keeping a level select game
sub('  async function _(s, opt) {\n    (', '  let bout = null;\n  async function _(s, opt) {\n    ((bout = [s, opt]), ')
sub('''          gw(``, h, `Settings`),
          gw(
            ``,
            () => {
              let n = o;''', '''          gw(``, h, `Settings`),
          gw(``, () => n.replaceChildren(stuck(n)), `Unstuck`),
          ...(EM.story?.loose
            ? [
                gw(
                  ``,
                  (ev) => {
                    let n = EM.story.keepTry();
                    ev.currentTarget.textContent = n ? `Saved in slot ${n}` : `All save slots are full`;
                  },
                  `Keep in a save slot`,
                ),
              ]
            : []),
          gw(
            ``,
            () => {
              let n = o;''')
sub('''  function y() {
    if ((!o && !telling())''', '''  /* For when something has gone wrong: ways out that don't lose the game. */
  function stuck(n) {
    let on = (f) => () => {
        (n.remove(), t.sleep(!1), e.resume(), f());
      },
      way = telling() ? EM.story.rescue() : { text: `Start this fight again.`, ways: [] },
      again = o && !o.co;
    return $(
      `div`,
      `box`,
      $(`h2`, ``, `Unstuck`),
      $(`p`, ``, again && telling() ? `Start this fight again, or this whole part of the story.` : way.text),
      $(
        `div`,
        `row`,
        ...(again
          ? [
              gw(
                `main`,
                on(() => (o.stop(), void _(...bout))),
                `Start this fight again`,
              ),
            ]
          : []),
        ...way.ways.map(([name, f]) => gw(``, on(f), name)),
        gw(``, () => (n.remove(), t.sleep(!1), e.resume(), y()), `Back`),
      ),
    );
  }
  function y() {
    if ((!o && !telling())''')
sub('        cores: iT.cores,\n        k:', '        cores: opt?.plain ? { jack: null, kettle: null, patch: null } : iT.cores,\n        k:')
sub('        bot: iT.bot ? `patch` : null,\n        seed', '        bot: iT.bot && !opt?.plain ? `patch` : null,\n        seed')

sub('$(`b`, ``, `Workshop: level ${CBT.squad().lvl}`), $(`span`, ``, owed ?', '$(`b`, ``, `Workshop: level ${CBT.squad().lvl}`), $(`span`, ``, (EM.story ? `Save ${EM.story.saves.on}: ` : ``) + (owed ?')
sub(' to fit` : `Parts and habits for your robots`)),', ' to fit` : `parts and habits`))),')
