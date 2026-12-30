    /* One press at one moment, or a few in a row. Everything below is built on this: it judges the presses, each game
       only says when they are due and what you see. at = the moments, draw(c, t, b, got, over). Never a race to tap fast. */
    timed(f, k, o, at, { label, why = `MISSED IT`, sound = !0, wide = 1, up = 0, tick, draw }) {
      let got = at.map(() => null),
        next = () => got.indexOf(null),
        set = (i, v) => {
          ((got[i] = v), sound && at.length > 1 && f.snd.ring(v, i));
          if (next() >= 0) return;
          let p = got.filter((e) => e === `perfect`).length,
            m = got.filter((e) => e === `miss`).length;
          g.done(at.length === 1 ? v : m === 0 && p >= at.length / 2 ? `perfect` : m <= at.length / 2 ? `good` : `miss`, why);
        },
        g = {
          label,
          // how far above the usual spot the words go, for the taller instruments
          up,
          times: at,
          tap(t) {
            let i = next();
            if (i < 0 || t < o.open || (at.length > 1 && t < at[i] - 0.24)) return;
            i < at.length - 1 && Math.abs(t - at[i + 1]) < Math.abs(t - at[i]) && (set(i, `miss`), i++);
            this.over || set(i, gradeOf(t - at[i], k * wide));
          },
          good: (t) => at.some((e, i) => got[i] === null && Math.abs(t - e) <= GD * k * wide),
          tick(t) {
            tick?.(t);
            let i = next();
            i >= 0 && t > at[i] + GD * k * wide + 0.01 && set(i, `miss`);
          },
          draw(c, t) {
            draw(c, this.over ?? t, band(f), got, this.over);
          },
          best: () => ({ taps: at }),
        };
      return g;
    },
    // JACK, Clamp: two jaws close, slow and then all at once
    jaws(f, k, o) {
      let T = any(f.s, [0.95, 1.2, 1.5]),
        end = o.open + 0.15 + T;
      return GAMES.timed(f, k, o, [end], {
        label: `Press as they meet`,
        tick: (t) => f.a(o.robot).wind.to(clamp((t - o.open) / T, 0.2, 1), t, 0.05),
        draw(c, t, b, got) {
          let p = clamp((t - o.open - 0.15) / T, 0, 1),
            gap = (1 - p * p) * 92 + 7,
            col = got[0] ? tint(got[0]) : `#ff8a2b`;
          box(c, b.x - 122, b.y - 9, 244, 32, BACK, 6);
          for (let s of [-1, 1]) {
            let x = b.x + s * gap;
            ((c.fillStyle = col), c.beginPath(), c.moveTo(x, b.y - 6), c.lineTo(x + s * 26, b.y - 6), c.lineTo(x + s * 26, b.y + 20), c.lineTo(x, b.y + 20));
            for (let i = 0; i < 3; i++) (c.lineTo(x - s * 6, b.y + 15.6 - i * 8.6), c.lineTo(x, b.y + 11.3 - i * 8.6));
            c.fill();
          }
          dot(c, b.x, b.y + 7, 4, GOLD);
        },
      });
    },
    // JACK, Pry Bar: a heavy bar swings. Press at the bottom, both times.
    swing(f, k, o) {
      let half = any(f.s, [0.62, 0.74, 0.86]),
        a = o.open + 0.2 + half / 2,
        dir = cS(f.s) < 0.5 ? 1 : -1;
      return GAMES.timed(f, k, o, [a + half, a + half * 2], {
        label: `Press at the bottom, twice`,
        up: 22,
        draw(c, t, b, got) {
          let an = Math.sin(((t - a) / half) * Math.PI) * 1.05 * dir,
            x = b.x + Math.sin(an) * 62,
            y = b.y - 40 + Math.cos(an) * 62,
            n = got.filter(Boolean).length;
          (c.beginPath(), c.arc(b.x, b.y - 40, 62, Math.PI / 2 - 1.1, Math.PI / 2 + 1.1), (c.strokeStyle = BACK), (c.lineWidth = 24), c.stroke());
          (c.beginPath(), c.arc(b.x, b.y - 40, 62, Math.PI / 2 - 0.16, Math.PI / 2 + 0.16), (c.strokeStyle = GOLD), (c.lineWidth = 5), c.stroke());
          ((c.strokeStyle = `#aab2bd`), (c.lineWidth = 5), c.beginPath(), c.moveTo(b.x + Math.sin(an) * 24, b.y - 40 + Math.cos(an) * 24), c.lineTo(x, y), c.stroke());
          dot(c, x, y, 10, n ? tint(got[n - 1]) : `#ff8a2b`, INK);
          for (let i = 0; i < 2; i++) dot(c, b.x + 92 + i * 16, b.y + 14, 5, got[i] ? tint(got[i]) : DIM);
        },
      });
    },
    // JACK, Brace: four steel plates come down. Catch each one as it lands.
    plates(f, k, o) {
      let g0 = any(f.s, [[0, 0.5, 0.86, 1.4], [0, 0.42, 0.98, 1.4], [0, 0.6, 1.02, 1.44]]),
        at = g0.map((e) => o.open + 0.6 + e);
      return GAMES.timed(f, k, o, at, {
        label: `Catch each plate`,
        up: 28,
        draw(c, t, b, got) {
          box(c, b.x - 112, b.y - 46, 224, 68, BACK, 6);
          at.forEach((e, i) => {
            let x = b.x - 78 + i * 52,
              p = clamp(1 - (e - t) / 0.6, 0, 1);
            box(c, x - 20, b.y + 14, 40, 3, GOLD, 1);
            p > 0 && box(c, x - 18, b.y - 44 + p * p * 50, 36, 8, got[i] ? tint(got[i]) : `#c9d2de`, 2);
          });
        },
      });
    },
    // KETTLE, Steam Cloud: a wave rolls out from the middle. Press as it crosses each vent.
    spread(f, k, o) {
      let n = Math.max(2, uS(f.s, `foe`).length),
        far = n === 2 ? any(f.s, [[0.45, 0.95], [0.38, 0.8]]) : [0.34, 0.66, 1],
        run = 1.75,
        // it slows down as it spreads
        when = (d) => o.open + 0.3 + run * (1 - Math.sqrt(1 - d * 0.94)),
        at = far.map(when);
      return GAMES.timed(f, k, o, at, {
        label: `Press as it passes`,
        tick: (t) => Math.random() < 0.3 && f.fx.steam(f.a(o.robot).spot(`stack`)),
        draw(c, t, b, got) {
          let u = clamp((t - o.open - 0.3) / run, 0, 1),
            d = (1 - (1 - u) ** 2) / 0.94;
          box(c, b.x - 124, b.y - 10, 248, 34, BACK, 17);
          let r = Math.min(1, d) * 112;
          box(c, b.x - r, b.y - 3, r * 2, 20, `rgba(233,241,255,.16)`, 10);
          for (let s of [-1, 1]) {
            box(c, b.x + s * r - 2, b.y - 7, 4, 28, INK, 2);
            far.forEach((e, i) => ((c.lineWidth = 3), dot(c, b.x + s * e * 112, b.y + 7, 8, got[i] ? tint(got[i]) : null, got[i] ? tint(got[i]) : GOLD)));
          }
        },
      });
    },
    // KETTLE, Overpressure: the needle climbs faster and faster. Let go of the valve before it blows.
    redline(f, k, o) {
      let len = any(f.s, [1.5, 1.8, 2.15]),
        a = 3.1,
        pos = (u) => (Math.exp(a * u) - 1) / (Math.exp(a) - 1),
        end = o.open + 0.1 + len;
      return GAMES.timed(f, k, o, [end], {
        label: `Stop it in the red`,
        up: 32,
        why: `IT BLEW`,
        tick: (t) => (f.a(o.robot).wind.to(clamp(pos((t - o.open - 0.1) / len), 0.1, 1), t, 0.04), Math.random() < 0.4 && f.fx.steam(f.a(o.robot).spot(`stack`))),
        draw(c, t, b, got) {
          let u = Math.max(0, (t - o.open - 0.1) / len),
            p = Math.min(1.1, pos(u)),
            an = (e) => Math.PI * (1 + e * 0.92),
            y = b.y + 18;
          ((c.lineWidth = 16), (c.strokeStyle = BACK), c.beginPath(), c.arc(b.x, y, 56, Math.PI, Math.PI * 2.1), c.stroke());
          ((c.lineWidth = 9), (c.strokeStyle = `rgba(160,190,240,.35)`), c.beginPath(), c.arc(b.x, y, 56, Math.PI, an(0.86)), c.stroke());
          ((c.strokeStyle = BAD), c.beginPath(), c.arc(b.x, y, 56, an(0.86), an(1.03)), c.stroke());
          ((c.strokeStyle = GOLD), (c.lineWidth = 13), c.beginPath(), c.arc(b.x, y, 56, an(0.985), an(1.015)), c.stroke());
          ((c.strokeStyle = got[0] ? tint(got[0]) : INK), (c.lineWidth = 4), c.beginPath(), c.moveTo(b.x, y), c.lineTo(b.x + Math.cos(an(p)) * 60, y + Math.sin(an(p)) * 60), c.stroke());
          dot(c, b.x, y, 6, INK);
        },
      });
    },
    // PATCH, Tag: a crosshair drifts over the target and lines up now and then
    scope(f, k, o) {
      let w = any(f.s, [2.5, 2.9, 3.3]),
        T0 = o.open + 0.1,
        at = [T0 + Math.PI / w, T0 + (2 * Math.PI) / w, T0 + (3 * Math.PI) / w],
        flip = cS(f.s) < 0.5 ? 1 : -1,
        pick = (t) => at.reduce((a, e) => (Math.abs(e - t) < Math.abs(a - t) ? e : a)),
        g = GAMES.timed(f, k, o, [at[2]], {
          label: `Press when it lines up`,
          draw(c, t, b, got, over) {
            let p = f.hud.where(f.a(o.target).spot(`core`), f.stage.camera),
              u = t - T0,
              x = p.x + Math.sin(u * w) * 74 * flip,
              y = p.y + Math.sin(u * w * 2) * 30,
              col = got[0] ? tint(got[0]) : INK;
            ((c.lineWidth = 2.5), dot(c, p.x, p.y, 9, null, GOLD), dot(c, p.x, p.y, 2.5, GOLD));
            ((c.lineWidth = 3), dot(c, x, y, 21, null, col), (c.strokeStyle = col), c.beginPath());
            for (let [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) (c.moveTo(x + dx * 12, y + dy * 12), c.lineTo(x + dx * 30, y + dy * 30));
            c.stroke();
          },
        }),
        done = !1;
      // any of the three passes will do
      g.tap = function (t) {
        if (t < T0 || done) return;
        ((done = !0), this.done(gradeOf(t - pick(t), k * 1.1), `OFF TARGET`));
      };
      g.good = (t) => Math.abs(t - pick(t)) <= GD * k * 1.1;
      g.times = [at[0]];
      g.best = () => ({ taps: [at[0]] });
      return g;
    },
    // PATCH, Overclock: two dials at different speeds. Press when both point straight up.
    dials(f, k, o) {
      let T = any(f.s, [1.5, 1.75, 2]),
        [a, b1] = any(f.s, [[1, 2], [2, 3], [1, 3]]),
        end = o.open + 0.1 + T;
      return GAMES.timed(f, k, o, [end], {
        label: `Press when both point up`,
        up: 20,
        draw(c, t, b, got) {
          let u = (t - o.open - 0.1) / T;
          box(c, b.x - 74, b.y - 26, 148, 52, BACK, 26);
          [a, b1].forEach((n, i) => {
            let x = b.x + (i ? 36 : -36),
              an = -Math.PI / 2 + u * n * Math.PI * 2 * (i ? -1 : 1);
            ((c.lineWidth = 2.5), dot(c, x, b.y, 20, null, got[0] ? tint(got[0]) : `#2fe0c8`));
            box(c, x - 1.5, b.y - 26, 3, 8, GOLD, 1);
            ((c.strokeStyle = INK), (c.lineWidth = 4), c.beginPath(), c.moveTo(x, b.y), c.lineTo(x + Math.cos(an) * 16, b.y + Math.sin(an) * 16), c.stroke());
          });
        },
      });
    },
    // DOLLY, Paddles: a heartbeat runs across the screen. The little bump comes first. Press on the big one.
    pulse(f, k, o) {
      let gap = any(f.s, [0.3, 0.42, 0.55]),
        end = o.open + any(f.s, [1.05, 1.3, 1.6]),
        // the trace, by how long before or after the peak
        wave = (d) => (Math.abs(d) < 0.07 ? 1 - Math.abs(d) / 0.07 : d > 0.07 && d < 0.13 ? -0.35 * (1 - Math.abs(d - 0.1) / 0.03) : 0) + (Math.abs(d + gap) < 0.08 ? 0.32 * (1 - Math.abs(d + gap) / 0.08) : 0);
      return GAMES.timed(f, k, o, [end], {
        label: `Press on the big beat`,
        up: 22,
        draw(c, t, b, got) {
          let l = b.x - 116,
            now = b.x - 40;
          (box(c, l - 4, b.y - 28, 240, 52, `rgba(4,16,14,.82)`, 5), box(c, now - 1, b.y - 24, 2, 44, GOLD));
          ((c.strokeStyle = got[0] ? tint(got[0]) : `#5dffa8`), (c.lineWidth = 2.5), c.beginPath());
          for (let x = 0; x <= 232; x += 2) c.lineTo(l + x, b.y + 8 - wave(t + (l + x - now) / 150 - end) * 30);
          c.stroke();
        },
      });
    },
    // DOLLY, Stitch Up: a needle weaves through the cloth, quicker each time. Press as it goes through.
    weave(f, k, o) {
      let s0 = o.open + 0.55,
        gaps = any(f.s, [[0.62, 0.5], [0.7, 0.52], [0.56, 0.46]]),
        at = [s0, s0 + gaps[0], s0 + gaps[0] + gaps[1]],
        // half a wave between one stitch and the next
        ph = (t) => (t < at[0] ? (t - at[0]) / 0.62 : t < at[1] ? (t - at[0]) / gaps[0] : 1 + (t - at[1]) / gaps[1]);
      return GAMES.timed(f, k, o, at, {
        label: `Press as it goes through`,
        up: 20,
        draw(c, t, b, got) {
          box(c, b.x - 118, b.y - 26, 236, 56, BACK, 6);
          (box(c, b.x - 112, b.y + 1, 224, 3, `#ff9ab0`), at.forEach((e, i) => dot(c, b.x - 60 + i * 60, b.y + 2.5, 5, got[i] ? tint(got[i]) : GOLD)));
          let X = (p) => b.x - 60 + p * 60,
            Y = (p) => b.y + 2.5 - Math.sin(p * Math.PI) * 21,
            p = ph(t);
          ((c.strokeStyle = `rgba(238,243,255,.55)`), (c.lineWidth = 2), c.beginPath());
          for (let q = -0.9; q <= p; q += 0.05) c.lineTo(X(q), Y(q));
          (c.stroke(), dot(c, X(p), Y(p), 6, INK));
        },
      });
    },
    // DOLLY, Jolt: three lamps go out one after the other. Press the moment the last one does.
    lamps(f, k, o) {
      let d = any(f.s, [0.4, 0.52, 0.66]),
        s0 = o.open + 0.45,
        off = [s0, s0 + d, s0 + d * 2];
      return GAMES.timed(f, k, o, [off[2]], {
        label: `Press when the last one goes`,
        up: 8,
        why: `WRONG MOMENT`,
        draw(c, t, b, got) {
          box(c, b.x - 78, b.y - 16, 156, 40, BACK, 20);
          off.forEach((e, i) => {
            let on = t < e;
            (on && dot(c, b.x - 48 + i * 48, b.y + 4, 19, i === 2 ? `rgba(255,90,74,.25)` : `rgba(255,199,90,.2)`), dot(c, b.x - 48 + i * 48, b.y + 4, 13, on ? (i === 2 ? BAD : GOLD) : got[0] && i === 2 ? tint(got[0]) : `#1b2436`, `#7fa0cc`));
          });
        },
      });
    },
    // DOLLY, Rewire: two sparks run at each other along a wire, one faster than the other. Press as they cross.
    sparks(f, k, o) {
      let T = any(f.s, [0.95, 1.2, 1.45]),
        m = 0.28 + cS(f.s) * 0.44,
        end = o.open + 0.25 + T;
      return GAMES.timed(f, k, o, [end], {
        label: `Press as they cross`,
        draw(c, t, b, got) {
          let u = (t - o.open - 0.25) / T,
            l = b.x - 112,
            w = 224,
            y = (x) => b.y + 5 + Math.sin(x * 9) * 7;
          (box(c, l - 6, b.y - 14, w + 12, 38, BACK, 19), (c.strokeStyle = `#5b6b86`), (c.lineWidth = 3), c.beginPath());
          for (let x = 0; x <= 1; x += 0.04) c.lineTo(l + x * w, y(x));
          c.stroke();
          let p = Math.max(0, u) * m,
            q = 1 - Math.max(0, u) * (1 - m);
          (dot(c, l + p * w, y(p), 8, got[0] ? tint(got[0]) : `#49e2ff`, INK), dot(c, l + q * w, y(q), 8, got[0] ? tint(got[0]) : `#ff7a9a`, INK));
        },
      });
    },
    // Hotfix: a bolt spins and runs down. Press as the mark comes to the top for the last time.
    bolt(f, k, o) {
      let turns = any(f.s, [2, 3]),
        T = turns === 2 ? 1.6 : 2.1,
        end = o.open + 0.1 + T;
      return GAMES.timed(f, k, o, [end], {
        label: `Press as it stops at the top`,
        up: 26,
        wide: 1.15,
        draw(c, t, b, got) {
          let u = clamp((t - o.open - 0.1) / T, 0, 1.2),
            an = -Math.PI / 2 - (1 - (1 - Math.pow(1 - Math.min(1, u) * 0.82, 2)) / (1 - Math.pow(0.18, 2))) * turns * Math.PI * 2 + Math.max(0, u - 1) * 1.2;
          (dot(c, b.x, b.y - 4, 30, BACK), box(c, b.x - 1.5, b.y - 38, 3, 9, GOLD, 1), (c.fillStyle = got[0] ? tint(got[0]) : `#aab2bd`), c.beginPath());
          for (let i = 0; i < 6; i++) c.lineTo(b.x + Math.cos(an + (i * Math.PI) / 3) * 22, b.y - 4 + Math.sin(an + (i * Math.PI) / 3) * 22);
          (c.fill(), dot(c, b.x + Math.cos(an) * 16, b.y - 4 + Math.sin(an) * 16, 4.5, `#ff5a4a`));
        },
      });
    },
