// The two rules in CLAUDE.md, checked while the game is played. Call see() in the page once, read window.seen at the end.
// 1. Mags and Teo are both in the picture during dialogue.  2. No enemy stands in a wall.
export function see() {
  const S = eleventh.story, V = eleventh.three.Vector3, bad = [], since = {};
  const seen = (window.seen = { talks: 0, foes: 0, bad, skyline: false });
  // a camera on its way somewhere gets a moment to arrive
  const hold = (key, wrong, sec, text) => {
    if (!wrong) { delete since[key]; return; }
    since[key] ??= performance.now();
    if (performance.now() - since[key] > sec * 1000 && !bad.some((b) => b.startsWith(text))) bad.push(`${text} [${document.querySelector('.chat')?.textContent.slice(0, 60)}]`);
  };
  const skyline = /Did we do that|dead since March|a line.s down|you lose a whole chunk|shedding load|supposed to do|just saying|That.s the hospital|protected list|looking right at it|generator kicks in|There isn.t one|It.s a hospital|sold it last year|What.s that one|data hall|wrong breaker|Maybe\.|even have in there|some kind of lab|All forty-one|That was us|^MAGSListen|To what|That hum|You okay|hands are shaking|It.s back|still on|there is alive|our names|^MAGSNo\.|You.re not mad|have batteries|What was it for|drug study|hold on|Get in the van|any time|^MAGSFuck|^TEOWhat\?/;
  setInterval(() => {
    if (!S.on || !S.area || window.held) return;
    const chat = document.querySelector('.chat:not(.hide)');
    const cam = eleventh.app.stage.camera;
    if (chat && S.area.group.visible && !(S.sky && skyline.test(chat.textContent))) {
      seen.talks++;
      const box = chat.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      for (const [name, w] of [[S.save.who, S.me], [S.save.who === 'mags' ? 'teo' : 'mags', S.pal]]) {
        if (S.tale?.away === name) continue; // the story has sent one of them off on purpose (Chapter 3, the supper)
        if (S.solo && w === S.pal) continue; // a friend can be somewhere else on their own phone
        const p = w.rig.where('face', new V()), n = p.clone().project(cam);
        const x = (n.x + 1) / 2 * W, y = (1 - n.y) / 2 * H;
        let why = '';
        if (n.z > 1 || x < 8 || x > W - 8 || y < 4 || y > H - 4) why = 'is off the screen';
        else if (x > box.left && x < box.right && y > box.top) why = 'is behind the text box';
        else if (!w.rig.root.visible) why = 'is hidden';
        else {
          // a wall or a tall prop in between?
          const g = S.area.grid, own = g.of(p.x, p.z), from = cam.position;
          for (let i = 1; i < 60; i++) { const k = i / 60, q = g.of(from.x + (p.x - from.x) * k, from.z + (p.z - from.z) * k); if (q.c === own.c && q.r === own.r) break; if (from.y + (p.y - from.y) * k < S.area.top(q.c, q.r)) { why = 'is behind something'; break; } }
        }
        hold(name, why, 1.6, `${name} ${why}`);
      }
    } else { delete since.mags; delete since.teo; }
    // out in the tunnels: the whole animal has to be on floor somebody could stand on
    if (S.area.group.visible) for (const [i, r] of S.beasts.entries()) {
      seen.foes++;
      const p = r.root.position, g = S.area.grid;
      hold(`beast${i}`, [[0, 0], [0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]].some(([x, z]) => { const q = g.of(p.x + x, p.z + z); return ['wall', 'void'].includes(g.kind(q.c, q.r)); }), 0.15, `hound ${i + 1} is in a wall before the fight`);
    }
    if (S.area.group.visible) for (const w of S.tale?.prowlers ?? []) for (const [i, r] of [w.rig, ...w.more].entries()) {
      seen.foes++;
      const p = r.root.position, g = S.area.grid;
      hold(`${w.id}${i}`, [[0, 0], [0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]].some(([x, z]) => { const q = g.of(p.x + x, p.z + z); return ['wall', 'void'].includes(g.kind(q.c, q.r)); }), 0.15, `patrol ${w.id} ${i + 1} is in a wall`);
    }
    // in a fight: nobody inside the walls of the arena
    const f = window.game.fight;
    if (f && !S.area.group.visible && eleventh.walls) for (const u of f.s.units) {
      if (!u.id.startsWith('foe')) continue;
      const root = f.a(u.id)?.rig?.root;
      if (!root?.visible) continue;
      seen.foes++;
      const p = root.getWorldPosition(new V());
      hold(u.id, eleventh.walls.some(([a, b, c, d, h]) => Math.abs(p.x - a) < c + 0.3 && Math.abs(p.z - b) < d + 0.3 && p.y < h), 0.15, `${u.id} is in a wall during the fight`);
    }
  }, 50);
}
