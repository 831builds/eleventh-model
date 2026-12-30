    // a hospital hand truck with a crash cart bolted on, a heart monitor for a face and a paddle in each fist
    dolly: function () {
      let e = `#e9e4da`,
        t = `#c8344c`,
        n = new e9();
      (n
        .joint(`hips`, null, 0, 0.62, 0)
        .joint(`torso`, `hips`, 0, 0.14, 0)
        .joint(`head`, `torso`, 0, 1.12, 0.1),
        n.add(`hips`, Z(0.66, 0.2, 0.5, 0.06), `#23252b`, X).add(`hips`, Q(0.06, 0.06, 0.98, 14), `#8a8f99`, o7, { y: -0.2, z: -0.12, rz: Math.PI / 2 }),
        n
          .add(`torso`, Z(0.78, 0.86, 0.5, 0.07), e, a7, { y: 0.48, z: 0.04 })
          .add(`torso`, Z(0.82, 0.09, 0.54, 0.03), t, a7, { y: 0.06, z: 0.04 })
          .add(`torso`, Z(0.82, 0.07, 0.54, 0.03), t, a7, { y: 0.93, z: 0.04 }));
      // three drawers and a red cross
      for (let r = 0; r < 3; r++)
        n.add(`torso`, Z(0.64, 0.2, 0.04, 0.02), r === 1 ? `#d6d0c4` : `#f1ede4`, a7, { y: 0.23 + r * 0.24, z: 0.3 }).add(`torso`, Z(0.22, 0.03, 0.05, 0.012), `#8a8f99`, o7, { y: 0.27 + r * 0.24, z: 0.335 });
      (n.add(`torso`, Z(0.055, 0.17, 0.03, 0.01), t, d7(0.8), { x: 0.27, y: 0.72, z: 0.335 }).add(`torso`, Z(0.17, 0.055, 0.03, 0.01), t, d7(0.8), { x: 0.27, y: 0.72, z: 0.335 }),
        // the hand truck behind: two rails with a bent handle, a bottle, a drip bag on a pole
        n.both((r) => {
          n.add(
            `torso`,
            m7(
              [
                [r * 0.3, -0.16, -0.3],
                [r * 0.3, 0.6, -0.32],
                [r * 0.29, 1.22, -0.34],
                [r * 0.2, 1.36, -0.48],
              ],
              0.032,
            ),
            t,
            a7,
          );
        }),
        n
          .add(`torso`, Q(0.03, 0.03, 0.42, 10), `#2a2d33`, s7, { y: 1.36, z: -0.48, rz: Math.PI / 2 })
          .add(`torso`, Q(0.11, 0.11, 0.62, 18), `#3f8f6a`, a7, { x: -0.16, y: 0.42, z: -0.34 })
          .add(`torso`, Q(0.045, 0.06, 0.1, 12), `#aab2bd`, o7, { x: -0.16, y: 0.78, z: -0.34 })
          .add(`torso`, Q(0.014, 0.014, 0.9, 8), `#aab2bd`, o7, { x: 0.3, y: 1.3, z: -0.24 })
          .add(`torso`, Z(0.15, 0.23, 0.06, 0.03), `#7fd8ff`, d7(0.5), { x: 0.3, y: 1.6, z: -0.2 })
          .add(
            `torso`,
            m7(
              [
                [0.3, 1.48, -0.2],
                [0.4, 1.1, -0.1],
                [0.42, 0.9, 0.02],
              ],
              0.012,
            ),
            `#bfeaff`,
            s7,
          ),
        // the face
        n
          .add(`head`, Q(0.07, 0.09, 0.16, 12), `#2a2d33`, X, { y: -0.08 })
          .add(`head`, Z(0.62, 0.46, 0.34, 0.07), `#4a525c`, a7, { y: 0.2, z: 0.02 })
          .add(`head`, Z(0.52, 0.34, 0.04, 0.03), `#04120e`, X, { y: 0.21, z: 0.19 }),
        n.both((r) => {
          n.add(`head`, Z(0.07, 0.1, 0.02, 0.015), `#5dffa8`, d7(3), { x: r * 0.12, y: 0.27, z: 0.215 }).add(`head`, Q(0.045, 0.045, 0.06, 12), `#c8344c`, d7(1.2), { x: r * 0.22, y: 0.47, z: 0 });
        }));
      // the heartbeat, for a mouth
      for (let [r, i, a, o] of [
        [-0.15, 0.13, 0.12, 0],
        [-0.065, 0.155, 0.075, 1.05],
        [-0.02, 0.14, 0.11, -1.25],
        [0.03, 0.115, 0.06, 1.0],
        [0.12, 0.13, 0.15, 0],
      ])
        n.add(`head`, Z(a, 0.018, 0.015, 0.006), `#5dffa8`, d7(2.6), { x: r, y: i, z: 0.216, rz: o });
      n.both((r, i) => {
        (n.joint(`arm${i}`, `torso`, r * 0.5, 0.82, 0.04).joint(`fore${i}`, `arm${i}`, r * 0.03, -0.42, 0),
          n
            .add(`arm${i}`, f7(0.13, 14), `#4a525c`, X)
            .add(`arm${i}`, Q(0.06, 0.055, 0.4, 12), `#aab2bd`, o7, { y: -0.2 })
            .add(`fore${i}`, f7(0.085, 12), `#2a2d33`, X)
            .add(`fore${i}`, Q(0.08, 0.07, 0.34, 14), e, a7, { y: -0.18 })
            .add(`fore${i}`, Z(0.1, 0.09, 0.1, 0.03), `#2a2d33`, s7, { y: -0.38 })
            // the paddle: a flat plate that lights up
            .add(`fore${i}`, Q(0.17, 0.17, 0.07, 22, 0.02), t, a7, { y: -0.46, z: 0.03 })
            .add(`fore${i}`, Q(0.13, 0.13, 0.03, 22, 0.01), `#9fe8ff`, d7(1.8), { y: -0.505, z: 0.03 })
            .add(
              `arm${i}`,
              m7(
                [
                  [r * 0.02, 0.02, -0.12],
                  [r * 0.12, -0.24, -0.12],
                  [r * 0.05, -0.52, -0.06],
                ],
                0.016,
              ),
              `#1a1c20`,
              s7,
            ),
          n.mark(`tip${i}`, `fore${i}`, 0, -0.52, 0.06),
          // wheels on short struts, so it can still step
          n.joint(`leg${i}`, `hips`, r * 0.42, -0.04, 0).joint(`foot${i}`, `leg${i}`, 0, -0.24, 0),
          n
            .add(`leg${i}`, Q(0.05, 0.05, 0.28, 10), `#aab2bd`, o7, { y: -0.12 })
            .add(`foot${i}`, p7(0.2, 0.075, 26), `#17181b`, s7, { y: -0.08, ry: Math.PI / 2 })
            .add(`foot${i}`, Q(0.13, 0.13, 0.08, 18), `#8a8f99`, X, { y: -0.08, rz: Math.PI / 2 })
            .add(`foot${i}`, Q(0.05, 0.05, 0.11, 14), t, a7, { y: -0.08, rz: Math.PI / 2 }));
      });
      return n.mark(`core`, `torso`, 0, 0.5, 0.3).build(`#ff9ab0`, 0.7);
    },
