# Run by patch.py: a music player that can play whole songs from src/songs.ts, each with its own drums, bass, chords and tune.
sub('    note(e, t, n) {\n', '''    // the fight can hold the band for a moment, and thin it out when a robot is nearly gone
    hush = 0;
    thin = !1;
    hit(k, t, v = 1) {
      let c = this.song;
      k === `k`
        ? this.tone(c, 150, t, 0.2, 0.7 * v, `sine`, 42)
        : k === `s`
          ? (this.noise(c, t, 0.16, 0.34 * v, 1900, `bandpass`, 0.8), this.tone(c, 210, t, 0.09, 0.16 * v, `triangle`, 120))
          : k === `c`
            ? [0, 0.012, 0.026].forEach((e) => this.noise(c, t + e, 0.1, 0.2 * v, 1500, `bandpass`, 1.6))
            : k === `h`
              ? this.noise(c, t, 0.03, 0.1 * v, 8e3, `highpass`)
              : k === `o`
                ? this.noise(c, t, 0.13, 0.12 * v, 7e3, `highpass`)
                : k === `t`
                  ? this.tone(c, 118, t, 0.26, 0.42 * v, `sine`, 60)
                  : k === `m`
                    ? [523, 811, 1287, 1950].forEach((e, i) => this.tone(c, e, t, 0.22 - i * 0.03, 0.07 * v, `square`, e * 0.985, 3600))
                    : k === `d`
                      ? this.tone(c, 900 + Math.random() * 500, t, 0.09, 0.11 * v, `sine`, 2100)
                      : k === `b`
                        ? [1, 2.76, 5.4].forEach((e, i) => this.tone(c, 1046 * e, t, 0.9 - i * 0.25, 0.05 / (i + 1), `sine`))
                        : k === `w`
                          ? this.tone(c, 880, t, 0.045, 0.2 * v, `triangle`, 620)
                          : k === `f` && [58.3, 58.9, 87.3].forEach((e, i) => this.tone(c, e, t, 1.7, i === 2 ? 0.1 : 0.17, `sawtooth`, e * 0.97, 260));
    }
    // four bars to a part, then the next one. More of the band plays as the fight gets hotter.
    band(q, e, t, n) {
      let i = e % 16,
        bar = Math.floor(e / 16),
        lv = this.thin ? 1 : this.intensity,
        part = q.parts[Math.floor(bar / 4) % q.parts.length],
        ch = q.chords[bar % q.chords.length],
        c = this.song,
        off = q.swing && i % 2 ? n * q.swing : 0,
        pick = (l, oct = 0) => (l >= `0` && l <= `9` ? ch[+l % ch.length] : ch[(l.charCodeAt(0) - 65) % ch.length] + 12) + oct,
        play = (o, m, len, vol = 1) => {
          (this.tone(c, p9(m), t + off, n * len, o.vol * vol, o.wave, void 0, o.cut + lv * o.cut * 0.18),
            o.wide && this.tone(c, p9(m) * o.wide, t + off, n * len, o.vol * vol * 0.7, o.wave, void 0, o.cut));
        };
      if (i === 0) for (let m of ch.slice(1)) this.pad(p9(m), t, n * 16, q.pad.vol, q.pad);
      if (lv < 1) {
        let b = part.bass[i];
        (b !== `.` && i === 0 && play(q.bass, pick(b), Math.max(6, q.bass.len), 0.8), part.arp && part.arp[i] !== `.` && i % 4 === 0 && play(q.arp, pick(part.arp[i], q.arp.oct), q.arp.len));
        q.calm && part.lead?.forEach(([s, m, l]) => s === (bar % 4) * 16 + i && play(q.lead, m, l));
        return;
      }
      part.drums.forEach((d, r) => {
        let k = d[i];
        k !== `.` && (r < 2 || lv >= 2 || k === `s` || k === `c`) && !(this.thin && r > 1) && this.hit(k, t + off, i % 4 ? 0.8 : 1);
      });
      let b = part.bass[i];
      b !== `.` && play(q.bass, pick(b), q.bass.len);
      if (this.thin) return;
      part.arp && part.arp[i] !== `.` && play(q.arp, pick(part.arp[i], q.arp.oct), q.arp.len, lv >= 2 ? 1 : 0.65);
      part.lead?.forEach(([s, m, l]) => s === (bar % 4) * 16 + i && play(q.lead, m, l * q.lead.len, lv >= 2 ? 1 : 0.7));
    }
    // a note that belongs to the chord of the moment: good play adds to the song
    chordNote(i) {
      let q = m9[this.mode];
      if (!q?.parts) return null;
      let ch = q.chords[Math.floor((this.clock.now() - this.origin) / (this.beat * 4)) % q.chords.length].slice(1);
      return ch[i % ch.length] + 12 * (1 + Math.floor(i / ch.length));
    }
    note(e, t, n) {
      if (m9[this.mode].parts) return this.clock.now() < this.hush ? void 0 : this.band(m9[this.mode], e, t, n);
''')
sub('    pad(e, t, n, r) {\n', '    pad(e, t, n, r, how) {\n')
sub('        ((o.type = `sawtooth`),\n          (o.frequency.value = e * a),\n          (c.frequency.value = 700 + this.intensity * 250),', '        ((o.type = how?.wave ?? `sawtooth`),\n          (o.frequency.value = e * a),\n          (c.frequency.value = (how?.cut ?? 700) + this.intensity * 250),')
# breaking an enemy stops the band for half a beat
sub('''          let e = this.a(t.id);
          (this.snd.boom(),
            this.cam.shake(0.7),''', '''          let e = this.a(t.id);
          ((this.snd.hush = this.t + this.snd.beat * 0.75), this.snd.boom(),
            this.cam.shake(0.7),''')
sub('    show() {\n      (this.choosing && (this.hud.foe = null),', '    show() {\n      this.snd.thin = !this.s.over && uS(this.s, `squad`).some((e) => e.hp / e.max < 0.25);\n      (this.choosing && (this.hud.foe = null),')
sub('      let r = 76 + [0, 3, 8][t % 3];\n', '      let r = this.chordNote(t % 3) ?? 76 + [0, 3, 8][t % 3];\n')
