"""Adds the prologue and the remembered camera to the live game. Input orig/, output site/.
Every change to game.js is listed here, so it can be repeated on a newer game.js."""
import hashlib, json, pathlib, re, shutil
src, out = pathlib.Path('orig'), pathlib.Path('site')
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(src, out)
s = (src / 'game.js').read_text()

def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)

# ---- the yard, the rain and the ground become separate sets that can be hidden
i, j = s.index('    ground() {\n      let e = (function'), s.index('    light(e, t, n, r) {\n      (this.spark')
body = s[i:j]
body = body.replace('this.scene.add(', 'this.into.add(').replace('(this.wet = e.rough)', '(this.wet = e.rough), (this.normal = e.normal)')
s = s[:i] + body + s[j:]
sub('''        this.lights(),
        this.ground(),
        this.yard(),
        this.signs(),
        this.rain());''', '''        this.lights(),
        this.scene.add(this.floor, this.yardSet, this.drainSet, this.rainSet),
        (this.into = this.floor),
        this.ground(),
        (this.into = this.yardSet),
        this.yard(),
        this.signs(),
        (this.into = this.rainSet),
        this.rain(),
        (this.drainSet.visible = !1));''')
sub('''    quality = `high`;
''', '''    quality = `high`;
    floor = new ao();
    yardSet = new ao();
    drainSet = new ao();
    rainSet = new ao();
''')
sub('this.scene.add(new d1(`#7f9bd0`, `#1a1410`, 1));', 'this.scene.add((this.hemi = new d1(`#7f9bd0`, `#1a1410`, 1)));')
sub('''        this.scene.add(e));
      let n = new s0(`#ff7a2e`, 70, 26, 1.7);''', '''        this.scene.add(e, e.target),
        (this.key = e));
      let n = (this.lamp = new s0(`#ff7a2e`, 70, 26, 1.7));''')

# ---- camera walls follow the place
sub('y < 0.35 || WALLS.some(', 'y < 0.35 || (EM.walls ?? WALLS).some(')

# ---- enemy rules the prologue adds to
sub('''    let m = any(s, pool.length ? pool : [all[0]]);
    return ((u.lastMove''', '''    let fixed = all.find((e) => e.turn === s.round);
    fixed && (pool = [fixed]);
    let m = any(s, pool.length ? pool : [all[0]]);
    return ((u.lastMove''')
sub('BASIC, GAME, GAMES, HINT, TELL, RULE, MOVES, LEAD, HABITS,', 'BASIC, GAME, GAMES, HINT, TELL, RULE, MOVES, LEAD, TOUGH, XP, HABITS,')

# ---- the camera you set stays: next fight, next visit
sub('''      l.manual(!!i.mine),''', '''      camLoad(),
      l.manual(!!i.mine),''')
sub('(l.onAuto = () => (i.auto(), t.ui(`move`))),', '(l.onAuto = () => (i.auto(), camSave(), t.ui(`move`))),')
sub('''        if (t.plate) quiet = performance.now() + 60;''', '''        camSave();
        if (t.plate) quiet = performance.now() + 60;''')
sub('(i.zoom(Math.exp(t.deltaY * 0.001)), a?.manual(!0));', '(i.zoom(Math.exp(t.deltaY * 0.001)), a?.manual(!0), camSave());')
sub('''  /* Thumbs. One dragging turns''', '''  /* Where he put the camera, kept for the next fight and the next visit. Auto camera forgets it. */
  let camSave = () => {
      let e = i.mine,
        n = (e) => Math.round(e * 1e3) / 1e3;
      ((iT.view = e ? [e.at.x, e.at.y, e.at.z, e.yaw, e.tilt, e.far, e.fov].map(n) : null), aT());
    },
    camLoad = () => {
      let e = iT.view;
      if (!Array.isArray(e) || e.length !== 7 || !e.every(Number.isFinite)) return void (i.mine = null);
      let n = (e, a, b) => Math.max(a, Math.min(b, e));
      i.mine = { at: new W(n(e[0], -6.5, 6.5), n(e[1], 0.1, 4.5), n(e[2], -7, 8)), yaw: e[3], tilt: n(e[4], 0.04, 1.35), far: n(e[5], 4, 20), fov: n(e[6], 25, 60) };
    };
  /* Thumbs. One dragging turns''')
sub('`Camera: drag to turn, pinch to zoom, two thumbs to move.`', '`Camera: drag to turn, pinch to zoom. It stays where you put it.`')
sub('slide two thumbs to move it. Auto camera takes over again.`', 'slide two thumbs to move it. It stays there for your next fights. Auto camera takes over again.`')

# ---- the story: menu entry, its own fights, pause, back swipe
sub('''  function m() {
    (rT.replaceChildren(),''', '''  let telling = () => !!EM.story?.on,
    menuDraw = null,
    page = `home`;
  function m() {
    (EM.story?.stop(), EM.place?.(`yard`), rT.replaceChildren(),''')
sub('`Battle arena. Three robots, three fights, one rainy yard full of things that used to belong to people.`', '`Sable Point, the night the lights went out. Two people, three robots and a storm drain.`')
sub('  async function _(s) {\n    (t.start(),', '  async function _(s, opt) {\n    (EM.place?.(s.place ?? `yard`), t.start(),')
sub('teach: !iT.beaten.includes(`hounds`),', 'teach: opt ? opt.teach : !iT.beaten.includes(`hounds`),')
sub('        rank: CBT.squad().rank,\n        tempo: Math.max(0.82, 1 - 0.03 * CBT.squad().rank),', '        rank: opt ? 0 : CBT.squad().rank,\n        tempo: opt ? 1 : Math.max(0.82, 1 - 0.03 * CBT.squad().rank),')
sub('''      l,
    ));
    d();''', '''      l,
    ));
    opt && ((u.s.kits = opt.kits), EM.drop(u));
    d();''')
sub('e.won && !iT.beaten.includes(s.id) &&', 'e.won && !opt && !iT.beaten.includes(s.id) &&')
sub('o === u && v(s, e, CBT.award(s, e, u)));', 'o === u && v(s, e, CBT.award(s, e, u), opt));')
sub('  function v(e, t, won) {', '  function v(e, t, won, opt) {')
sub('let n = t.won ? aw[e.id] : ow[', 'let n = t.won ? (opt ? opt.after : aw[e.id]) : ow[')
sub('      a = t.won && i + 1 < aS.length ? aS[i + 1] : null;', '      a = !opt && t.won && i + 1 < aS.length ? aS[i + 1] : null;')
sub('''            gw(a ? `` : `main`, () => void _(e), t.won ? `Fight again` : `Try again`),''', '''            opt && t.won
              ? gw(`main`, () => (g(), rT.replaceChildren(), opt.done(!0)), `Go on`)
              : gw(a ? `` : `main`, () => void _(e, opt), t.won ? `Fight again` : `Try again`),''')
sub('    if (!o || e.paused || rT.querySelector(`.panel`)) return;', '    if ((!o && !telling()) || e.paused || rT.querySelector(`.panel`)) return;')
sub('''          `Every attack has its own move, shown at the bottom.''', '''          !o ? EM.story.help() : `Every attack has its own move, shown at the bottom.''')
sub('`Keep fighting`', 'o ? `Keep fighting` : `Keep going`')
sub('`Leave fight`', 'telling() ? `Main menu` : `Leave fight`')
sub('      document.hidden ? (o ? y() : t.sleep(!0))', '      document.hidden ? (o || telling() ? y() : t.sleep(!0))')
sub('    o && !e.paused && !rT.querySelector(`.panel`) && t.preventDefault();', '    (o || telling()) && !e.paused && !rT.querySelector(`.panel`) && t.preventDefault();')
sub('      if (!mine || o || document.hidden) return;', '      if (!mine || o || telling() || document.hidden) return;')
sub('e === mine || o || sessionStorage', 'e === mine || o || telling() || sessionStorage')
sub('l = !0), d());'.replace('l = !0), d());', 'r && !l && o && y());'), 'r && !l && (o || telling()) && y());')
sub('r && !l && o && performance.now()', 'r && !l && (o || telling()) && performance.now()')
sub('    if (o) o.frame(c);\n    else {', '    if (o) o.frame(c);\n    else if (telling()) EM.story.frame(c);\n    else {')
sub('''    m(),
    d());
  let x = (a) => {''', '''    (EM.app = {
      clock: e, snd: t, stage: n, fx: r, cam: i, ui: rT, prefs: iT, spot, menu: m, pause: y, resize: d,
      fight: (e, t) => void _(e, t),
      refresh: () => o || telling() || (rT.querySelector(`.menu`) && menuDraw?.()),
      // from the menu into the story
      begin: () => (t.start(), matchMedia(`(pointer:coarse)`).matches && iT.full && full(), g(), rT.replaceChildren()),
    }),
    m(),
    d());
  let x = (a) => {''')

sub('$(`h2`, ``, t.won ? `${e.name}: beaten`', '$(`h2`, ``, t.won ? (opt?.head ?? `${e.name}: beaten`)')

exec(compile(pathlib.Path('patch_coop.py').read_text(), 'patch_coop.py', 'exec'))
exec(compile(pathlib.Path('patch_menu.py').read_text(), 'patch_menu.py', 'exec'))

exec(compile(pathlib.Path('patch_combat.py').read_text(encoding='utf8'), 'patch_combat.py', 'exec'))
exec(compile(pathlib.Path('patch_music.py').read_text(encoding='utf8'), 'patch_music.py', 'exec'))
exec(compile(pathlib.Path('patch_look.py').read_text(encoding='utf8'), 'patch_look.py', 'exec'))
exec(compile(pathlib.Path('patch_ch3.py').read_text(encoding='utf8'), 'patch_ch3.py', 'exec'))
exec(compile(pathlib.Path('patch_persona.py').read_text(encoding='utf8'), 'patch_persona.py', 'exec'))

# leaving the story asks first, and says how long ago the last checkpoint was
sub('''              let n = o;
              (e.resume(), t.sleep(!1), n?.stop(), m());''', '''              let n = o,
                go = () => (e.resume(), t.sleep(!1), n?.stop(), m());
              telling() ? EM.story.leaving(go) : go();''')

# ---- the door between the two files
T = dict(BoxGeometry='rh', Group='ao', Mesh='lf', Vector2='U', Vector3='W', Color='q', MeshBasicMaterial='cd', MeshStandardMaterial='a_', PlaneGeometry='lg', PointLight='s0', DirectionalLight='u0', PerspectiveCamera='a0', FogExp2='mo', Scene='ho')
K = dict(rbox='Z', cyl='Q', ball='f7', ring='p7', cable='m7', glow='d7', PAINT='a7', STEEL='X', CHROME='o7', RUBBER='s7', CERAMIC='c7', PropBuilder='_7', Rig='e9', texture='h5', glowDot='e7', signCanvas='t7', towerCanvas='n7')
obj = lambda d: '{ ' + ', '.join(f'{k}: {v}' for k, v in d.items()) + ' }'
sub('try {\n  cT();', f'''/* What prologue.js uses. It loads after this file and adds `story`, `place` and `drop`. */
var EM = (window.eleventh = {{
  three: {obj(T)},
  kit: {obj(K)},
  tables: {{ robots: s9, foes: iS, body: BODY, songs: m9, moves: CBT.MOVES, lead: CBT.LEAD, tough: CBT.TOUGH, xp: CBT.XP, before: rw, words: CBT.WORDS }},
  dom: $, btn: gw, lend: CBT.lend, keepSquad: CBT.keep, quit: i5, lite: LITE, walls: null, sim: {{ unit: lS, alive: uS, bot: fC }},
}});
try {{
  cT();''')
(out / 'game.js').write_text(s)
pro = pathlib.Path('dist/prologue.js').read_text()
online = pathlib.Path('dist2/online.js').read_text()
(out / 'online.js').write_text(online)
(out / 'prologue.js').write_text('/* The Eleventh Model: the prologue. */\n' + pro)
css = (src / 'style.css').read_text().rstrip() + '\n\n' + pathlib.Path('src/story.css').read_text()
(out / 'style.css').write_text(css)
v = hashlib.sha1((s + pro + online + css).encode()).hexdigest()[:10]
h = (src / 'index.html').read_text()
old = re.search(r'name="version" content="(\w+)"', h)[1]
h = h.replace(old, v).replace(f'<script type="module" src="game.js?v={v}"></script>', f'<script type="module" src="game.js?v={v}"></script>\n<script type="module" src="prologue.js?v={v}"></script>')
h = h.replace('The Eleventh Model: battle arena', 'The Eleventh Model')
h = h.replace('Three robots, three fights, one rainy yard full of things that used to belong to people. Time your hits, dodge and parry. Free in your browser.', 'Two people, three robots and a storm drain on the night the lights went out. Play the prologue and the battle arena, free in your browser.')
assert 'prologue.js' in h
(out / 'index.html').write_text(h)
(out / 'version.json').write_text(json.dumps({'v': v}, separators=(',', ':')))
print('site', v)
