  /* Hold a finger on a skill and a card says what it does and how, with the robot doing it and the timing game playing itself.
     Let go and it is gone. A quick tap still uses the skill. Nothing in here touches the fight. */
  // [what it does, what a Perfect adds, the word that pops up on whoever it happens to]
  const MORE = {
      haymaker: [`Damage to one enemy, and it gives 1 Compute. It uses up JACK's springs: each one makes it 25% stronger.`, `The most damage.`, ``],
      jabs: [`Three quick hits on one enemy, and it gives 1 Compute. Clean jabs build steam for KETTLE's next skill.`, `Every jab does more damage.`, ``],
      poke: [`Damage to one enemy, and it gives 1 Compute. Clean moves keep PATCH's nerve up, for more damage.`, `The most damage.`, ``],
      paddles: [`A shock for one enemy, and it gives 1 Compute.`, `The most damage.`, ``],
      clamp: [`Damages one enemy and pins it. A pinned enemy can't use its special attacks.`, `It stays pinned longer.`, `PINNED`],
      pry: [`Damages one enemy and cuts its armor in half, so everybody hits it harder.`, `Its armor stays cracked longer.`, `CRACKED`],
      brace: [`Gives every robot a shield. A shield stops one hit completely.`, `JACK's own shield stops two hits, and it loads a spring.`, `SHIELD`],
      boil: [`Damages one enemy and puts 3 Hot on it. Hot burns it at the end of every round and cools by one each time.`, `4 Hot instead of 3.`, `3 HOT`],
      cloud: [`Hits every enemy and puts 1 Hot on each of them.`, `2 Hot on each.`, `HOT`],
      burst: [`Sets off all the Hot on one enemy at once. The more Hot it has, the bigger the blast, so heat it up first.`, `A much bigger blast.`, `BOOM`],
      tag: [`A light hit that marks one enemy. The next hit on it does 50% more damage.`, `The mark stays longer.`, `MARKED`],
      ghost: [`Damages one enemy and confuses it. Its next attack hits its own side.`, `It stays confused longer.`, `CONFUSED`],
      overclock: [`The strongest robot that still has to act does 30% more damage. Use it early in the round.`, `It powers up two robots.`, `POWERED`],
      stitch: [`Repairs your weakest robot by about a third, and clears a jam.`, `It repairs almost half.`, `REPAIRED`],
      jolt: [`Shocks one enemy and slows it. A slowed enemy hits a third softer.`, `It stays slowed longer.`, `SLOWED`],
      rewire: [`Shocks one enemy and repairs whichever robot is worst off.`, `A bigger repair.`, `SHOCKED`],
      hotfix: [`Repairs your weakest robot.`, `A bigger repair.`, `REPAIRED`],
    },
    GLOW = { jack: `#ff9a3a`, kettle: `#ff6a3a`, patch: `#2fe0c8`, dolly: `#8fd8ff` };
  let card = null,
    held = !1,
    wait = 0;
  // one round of the timing game, played perfectly by nobody
  function demo(id, c, actor, t0, onHit) {
    if (!GAMES[id] || id === `spots` || id === `sides`) return null;
    let w = 250,
      h = 128,
      f = {
        s: { seed: (Math.random() * 2 ** 32) >>> 0, units: [{ id: `me`, side: `squad`, hp: 1, max: 1, status: {} }, { id: `one`, side: `foe`, hp: 1, max: 1, status: {} }, { id: `two`, side: `foe`, hp: 1, max: 1, status: {} }] },
        t: t0,
        set: { k: 1.2 },
        co: null,
        a: () => ({ wind: actor.wind, spot: () => new W() }),
        hud: { size: { w, h }, where: () => ({ x: w / 2, y: 66 }), hint: noop },
        snd: { ring: noop, beat: 0.5, nextBeat: (t) => t },
        fx: { steam: noop },
        stage: { camera: null },
      },
      g = GAMES[id](f, 1.2, { unit: `me`, robot: `me`, target: `one`, open: t0 + 0.55, hit: (n) => onHit(n) }),
      i = 0,
      down = !1,
      seen = -9;
    ((g.id = id), (g.over = null), (g.grade = ``), (g.done = (v) => g.over ?? ((g.over = f.t), (g.grade = v), g.many || onHit(0))));
    let b = g.best(),
      press = (t) => (seen = t);
    return {
      get over() {
        return g.over;
      },
      step(t) {
        f.t = t;
        if (g.over === null) {
          if (b.taps) for (; i < b.taps.length && t >= b.taps[i]; i++) (press(t), (f.t = b.taps[i]), g.over === null && g.tap(b.taps[i]), (f.t = t));
          else if (b.boil) {
            let want = b.boil();
            want !== down && ((down = want), want ? g.down(t) : g.up(t));
          } else if (b.slot) t >= b.slot[0] && !i++ && (press(t), g.down(t, b.slot[1](), h - 20));
          else if (b.down) {
            !i && t >= b.down && ((i = 1), (down = !0), g.down(b.down));
            i === 1 && t >= b.up && ((i = 2), (down = !1), g.up(b.up));
          }
          g.over === null && g.tick?.(t);
        }
        (c.setTransform(2, 0, 0, 2, 0, 0), c.clearRect(0, 0, w, h));
        c.globalAlpha = g.over === null ? 1 : Math.max(0, 1 - (t - g.over) / 0.7);
        (g.draw(c, t), word(c, w / 2, 14, g.over === null ? g.label : g.grade === `perfect` ? `PERFECT` : `GOOD`, g.over === null ? INK : GOLD));
        // the thumb: filled while it presses
        let on = down || t - seen < 0.16;
        ((c.globalAlpha = 1), (c.lineWidth = 2), dot(c, w - 14, 14, on ? 9 : 7, on ? GOLD : null, on ? INK : DIM));
      },
    };
  }
  // the robot, a hound to hit, and somebody to help
  function booth(u, atk) {
    let S = new ho(),
      ally = atk.on === `ally`,
      now = performance.now() / 1e3,
      cam = new a0(30, 1.6, 0.1, 40),
      key = new u0(`#ffe6c8`, 3.2),
      rim = new u0(`#5aa0ff`, 1.8),
      floor = new lf(new lg(30, 30), new a_({ color: `#1d2940`, roughness: 0.95 })),
      me = new f9(`me`, u.robot, new U(0, 1.5), !1),
      others = ally ? [new f9(`pal`, u.robot === `jack` ? `patch` : `jack`, new U(-1.5, 0.2), !1)] : atk.on === `foes` ? [new f9(`one`, `hound`, new U(-0.8, -1.4), !0), new f9(`two`, `hound`, new U(0.9, -1.7), !0)] : [new f9(`one`, `hound`, new U(0, -1.4), !0)];
    S.background = new q(`#121b2e`);
    (key.position.set(5, 6, 4), rim.position.set(-4, 3, -3), (floor.rotation.x = -Math.PI / 2));
    S.add(key, rim, floor, me.rig.root, ...others.map((e) => e.rig.root));
    (cam.position.set(...(ally ? [2.6, 2.1, -6] : [6.4, 2.4, 1.4])), cam.lookAt(ally ? -0.6 : 0, 0.85, ally ? 0.8 : 0));
    let flashes = (ally ? [me, ...others] : others).map((e) => {
      let m = new lf(new lg(1, 1), new cd({ map: e7(), color: `#000000`, transparent: !0, blending: 2, depthWrite: !1 }));
      (m.position.set(e.home.x, 0.9, e.home.y), S.add(m), m.quaternion.copy(cam.quaternion));
      return m;
    });
    let at = -9;
    for (let e of [me, ...others]) e.lastT = now;
    return {
      S,
      cam,
      me,
      go: (t) => ally || me.charge(new U(0, -1.4), nS[u.robot].reach + 0.3, t, t + 0.55),
      hit(t, n) {
        at = t + 0.12;
        if (ally) return void (me.cheer.to(1, t, 0.12).to(0, t + 0.5, 0.3), others[0].cheer.to(1, t + 0.1, 0.12).to(0, t + 0.6, 0.3));
        ((me.arm = n % 2 ? -1 : 1), me.swing(t, at, 0.05));
        for (let e of others) (e.jolt.to(1, at, 0.05).to(0, at + 0.08, 0.4), e.flash.to(1, at, 0.02).to(0, at + 0.05, 0.2));
      },
      back: (t) => ally || (me.back(t), me.wind.to(0, t, 0.2)),
      get since() {
        return performance.now() / 1e3 - at;
      },
      step(t) {
        for (let e of [me, ...others]) e.update(t);
        let k = clamp((t - at) / 0.45, 0, 1),
          v = t < at ? 0 : (1 - k) ** 2;
        for (let m of flashes) (m.scale.setScalar(1.2 + k * 2.6), m.material.color.set(GLOW[u.robot] ?? `#ffffff`).multiplyScalar(v * 1.6));
      },
      end() {
        for (let e of [me, ...others]) e.rig.dispose();
        for (let m of [floor, ...flashes]) (m.geometry.dispose(), m.material.dispose());
      },
    };
  }
  function peek(hud, u, atk) {
    unpeek();
    let id = atk.game ?? GAME[atk.id],
      [what, more, label] = MORE[atk.id] ?? [atk.text, ``, ``],
      view = $(`canvas`, `robot`),
      pad = $(`canvas`, `game`),
      how = HINT[id] ?? TELL[id];
    ((view.width = 420), (view.height = 256), (pad.width = 500), (pad.height = 256));
    let box = $(
      `div`,
      `peek`,
      $(`div`, `hd`, $(`b`, ``, atk.name), $(`em`, ``, atk.cost ? `Costs ${atk.cost} Compute` : `Free`), ...(atk.breaker ? [$(`em`, `brk`, `Breaker`)] : [])),
      $(`p`, ``, what),
      $(`div`, `show`, view, pad),
      ...(how ? [$(`p`, ``, $(`b`, ``, `How: `), how)] : []),
      ...(more ? [$(`p`, ``, $(`b`, ``, `Perfect: `), more)] : []),
      ...(atk.breaker ? [$(`p`, ``, $(`b`, ``, `Breaker: `), `Use it when an enemy's stall bar is full. The enemy loses its turn and takes more damage.`)] : []),
    );
    hud.root.append(box);
    let set = booth(u, atk),
      c = pad.getContext(`2d`),
      v = view.getContext(`2d`),
      game = null,
      end = 0,
      gone = !1;
    pad.classList.toggle(`none`, !GAMES[id] || id === `spots` || id === `sides`);
    card = {
      atk,
      box,
      set,
      off() {
        (box.remove(), set.end());
      },
      // called just before the fight itself is drawn, so the big canvas can be borrowed for a moment
      draw(stage) {
        let t = performance.now() / 1e3;
        if (!end) {
          (set.go(t), (gone = !1));
          game = demo(id, c, set.me, t, (n) => set.hit(performance.now() / 1e3, n));
          end = game ? 1 / 0 : t + 3;
          game || setTimeout(() => card?.set === set && set.hit(performance.now() / 1e3, 0), 900);
        }
        game?.step(t);
        let done = game ? game.over : end - 2.1;
        if (done !== null && t > done + 0.55 && !gone) ((gone = !0), set.back(t));
        done !== null && t > done + 1.7 && (end = 0);
        set.step(t);
        let r = stage.renderer,
          p = r.getPixelRatio(),
          w = Math.min(210, stage.w),
          h = Math.min(128, stage.h);
        (r.setScissorTest(!0), r.setScissor(0, 0, w, h), r.setViewport(0, 0, w, h), r.render(set.S, set.cam), v.drawImage(r.domElement, 0, r.domElement.height - Math.round(h * p), Math.round(w * p), Math.round(h * p), 0, 0, 420, 256));
        (r.setScissorTest(!1), r.setViewport(0, 0, stage.w, stage.h));
        let k = set.since;
        label && k > 0 && k < 1.2 && (v.save(), v.scale(2, 2), (v.globalAlpha = Math.min(1, (1.2 - k) * 3)), word(v, 105, 34 - k * 9, label, GOLD, 19), v.restore());
      },
    };
  }
  function unpeek() {
    (clearTimeout(wait), card?.off(), (card = null));
  }
  // makes a button something you can hold
  function holds(hud, b, u, atk) {
    b.peek = () => peek(hud, u, atk);
    b.addEventListener(`pointerdown`, (e) => {
      held = !1;
      clearTimeout(wait);
      let x = e.clientX,
        y = e.clientY,
        open = () => ((held = !0), b.peek()),
        move = (e) => {
          if (!held) return void (Math.hypot(e.clientX - x, e.clientY - y) > 22 && clearTimeout(wait));
          // slide to another one and it shows that one
          let o = document.elementFromPoint(e.clientX, e.clientY)?.closest(`.act`);
          o?.peek && o !== b && ((b = o), o.peek());
        },
        up = () => {
          unpeek();
          for (let [n, g] of [[`pointermove`, move], [`pointerup`, up], [`pointercancel`, up]]) window.removeEventListener(n, g, !0);
        };
      e.target.releasePointerCapture?.(e.pointerId);
      wait = setTimeout(open, 330);
      for (let [n, g] of [[`pointermove`, move], [`pointerup`, up], [`pointercancel`, up]]) window.addEventListener(n, g, !0);
    });
    if (hud.acts.holds) return;
    hud.acts.holds = 1;
    // after a hold the finger comes up on a button, and that must not use it
    hud.acts.addEventListener(`click`, (e) => held && ((held = !1), e.stopPropagation(), e.preventDefault()), !0);
    hud.acts.addEventListener(`contextmenu`, (e) => e.preventDefault());
  }
