/** The songs. A song is chords, a drum kit, and short patterns; the player in patch_music.py reads them. One letter is a
 *  sixteenth note. Everything stays at 142 beats a minute or slower, so hits that land on the beat can always be parried.
 *  Drums: k kick, s snare, c clap, h closed hat, o open hat, t low tom, m metal clank, d water drop, b bell, w wood, f foghorn.
 *  bass and arp: a digit picks a note of the chord (0 is the bass note), an upper case A to D is the same note an octave up.
 *  lead: [step, note, length], counted over four bars. */
export interface Voice { wave: OscillatorType; cut: number; vol: number; len: number; oct?: number; wide?: number }
export interface Part { drums: string[]; bass: string; arp?: string; lead?: [number, number, number][] }
export interface Song { calm?: boolean; bpm: number; chords: number[][]; swing?: number; pad: { vol: number; cut: number; wave?: OscillatorType }; bass: Voice; arp: Voice; lead: Voice; parts: Part[] }

const v = (wave: OscillatorType, cut: number, vol: number, len: number, more: Partial<Voice> = {}): Voice => ({ wave, cut, vol, len, ...more });

export const SONGS: Record<string, Song> = {
  /* Prologue: wet pipes, a tight and nervous beat in A minor */
  drip: {
    bpm: 118, chords: [[33, 57, 60, 64], [33, 57, 60, 65], [29, 57, 60, 65], [28, 56, 59, 64]],
    pad: { vol: 0.02, cut: 600 }, bass: v('sawtooth', 420, 0.3, 1.5), arp: v('triangle', 2600, 0.075, 1.2, { oct: 12 }), lead: v('square', 1500, 0.07, 1, { wide: 1.004 }),
    parts: [
      { drums: ['k...k...k...k.k.', '....s.......s...', 'h.h.h.h.h.h.h.hh', '..d......d....d.'], bass: '0..0..0.0..0..A.', arp: '1.....2...3.....' },
      { drums: ['k...k...k...k.k.', '....s.......s..s', 'hhh.hhh.hhh.hhhh', 'd.....d....d....'], bass: '0..0..0.0..0..A.', arp: '1..2..3.2..1..2.', lead: [[0, 76, 3], [6, 75, 2], [8, 76, 5], [22, 72, 4], [32, 77, 3], [38, 76, 2], [40, 77, 5], [48, 75, 4], [54, 71, 3], [58, 68, 5]] },
      { drums: ['k.....k...k.....', '....s.......s...', '..h...h...h...h.', 'd..d..d..d..d..d'], bass: '0.....0...0.....', arp: '1.2.3.2.1.2.3.2.' },
      { drums: ['k...k...k...k.k.', '....s..s....s.ss', 'hhhhhhhhhhhhhhhh', '...d......d.....'], bass: '0.00..0.0.00..A.', arp: '1232123212321232', lead: [[0, 81, 6], [8, 79, 4], [12, 76, 4], [16, 77, 8], [26, 76, 4], [32, 81, 6], [40, 84, 6], [48, 83, 6], [56, 80, 7]] },
    ],
  },
  /* BOLTZ: an old computer giving a lecture. A little behind the beat, and very pleased with itself. */
  lecture: {
    bpm: 112, swing: 0.16, chords: [[38, 62, 65, 69], [43, 62, 67, 71], [36, 60, 64, 67], [33, 61, 64, 69]],
    pad: { vol: 0.014, cut: 900, wave: 'square' }, bass: v('square', 500, 0.2, 1.1), arp: v('square', 3200, 0.05, 0.6, { oct: 12 }), lead: v('square', 2600, 0.075, 0.8),
    parts: [
      { drums: ['k.....k.k.....k.', '....w.......w...', 'h..hh..hh..hh..h'], bass: '0...0..A..0.0...', arp: '1.2.3...1.2.3...' },
      { drums: ['k.....k.k.....k.', '....w..w....w.w.', 'h..hh..hh..hh..h', '..............b.'], bass: '0...0..A..0.0...', arp: '1.2.3...1.2.3...', lead: [[0, 74, 1], [2, 77, 1], [4, 81, 2], [8, 80, 1], [10, 81, 3], [16, 79, 1], [18, 83, 1], [20, 86, 2], [28, 83, 2], [32, 76, 1], [34, 79, 1], [36, 84, 2], [40, 83, 1], [42, 84, 3], [48, 85, 2], [52, 81, 2], [56, 76, 2], [60, 73, 3]] },
      { drums: ['k...k...k...k...', 'w.w.w.w.w.w.w.w.', '....c.......c...'], bass: '0.A.0.A.0.A.0.A.', arp: '3.2.1.2.3.2.1.2.' },
      { drums: ['k..kk..kk..kk..k', '....c..w....c.ww', 'hhhhhhhhhhhhhhhh', 'b.......b.......'], bass: '0.A.0.A.0.A.0.A.', arp: '1231231231231231', lead: [[0, 86, 2], [4, 81, 2], [8, 77, 2], [12, 81, 2], [16, 86, 4], [24, 83, 4], [32, 88, 2], [36, 84, 2], [40, 79, 2], [44, 84, 2], [48, 85, 4], [56, 88, 6]] },
    ],
  },
  /* Chapter 1, exploring: power hum, rain, distant trains */
  sable: {
    calm: true, bpm: 84, chords: [[33, 57, 60, 64], [29, 53, 60, 64], [26, 57, 62, 65], [28, 55, 59, 64]],
    pad: { vol: 0.042, cut: 520 }, bass: v('triangle', 300, 0.24, 12), arp: v('sine', 1800, 0.06, 3, { oct: 12 }), lead: v('triangle', 1500, 0.07, 1),
    parts: [
      { drums: ['................'], bass: '0...............', arp: '1.......3.......' },
      { drums: ['............d...'], bass: '0.........0.....', arp: '1.....2...3.....', lead: [[0, 69, 6], [8, 72, 6], [16, 72, 12], [32, 74, 6], [40, 77, 6], [48, 67, 14]] },
    ],
  },
  /* The Night Market: loose, warm, nearly cheerful */
  market: {
    bpm: 98, swing: 0.2, chords: [[36, 60, 64, 67], [33, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]],
    pad: { vol: 0.022, cut: 800 }, bass: v('triangle', 700, 0.34, 1.8), arp: v('triangle', 2400, 0.075, 0.9, { oct: 0 }), lead: v('triangle', 3000, 0.1, 1),
    parts: [
      { drums: ['k.....k...k.....', '....w.......w..w', 'h.hhh.hhh.hhh.hh'], bass: '0..0..A...0.2...', arp: '..1.2.3...1.3.2.' },
      { drums: ['k.....k...k.....', '....c.......c..w', 'h.hhh.hhh.hhh.hh', '......b.........'], bass: '0..0..A...0.2...', arp: '..1.2.3...1.3.2.', lead: [[0, 76, 2], [3, 79, 2], [6, 84, 4], [12, 81, 3], [16, 79, 2], [19, 76, 2], [22, 72, 6], [32, 77, 2], [35, 81, 2], [38, 84, 4], [44, 86, 3], [48, 83, 3], [54, 79, 3], [58, 74, 5]] },
      { drums: ['k...k...k...k...', '..w...w...w...w.', '....c.......c...'], bass: '0.2.A.2.0.2.A.2.', arp: '1.3.2.3.1.3.2.3.', lead: [[8, 72, 2], [11, 74, 2], [14, 76, 6], [40, 77, 2], [43, 76, 2], [46, 74, 6]] },
    ],
  },
  /* Chapter 1 fights: heavy bass, and the hum of the wires playing the tune */
  brownout: {
    bpm: 124, chords: [[33, 57, 60, 64], [31, 55, 59, 62], [29, 53, 57, 60], [28, 56, 59, 62]],
    pad: { vol: 0.024, cut: 700 }, bass: v('sawtooth', 380, 0.36, 1.1, { wide: 1.007 }), arp: v('sawtooth', 1700, 0.05, 0.9, { oct: 12 }), lead: v('sawtooth', 2300, 0.085, 1, { wide: 1.006 }),
    parts: [
      { drums: ['k...k...k...k...', '....s.......s...', '..o...o...o...o.', 'h.h.h.h.h.h.h.h.'], bass: '0.00.0.00.00.0A0', arp: '1...2...3...2...' },
      { drums: ['k...k...k...k..k', '....s.......s...', '..o...o...o...o.', 'hhhhhhhhhhhhhhhh'], bass: '0.00.0.00.00.0A0', arp: '1.2.3.2.1.2.3.2.', lead: [[0, 69, 6], [6, 72, 2], [8, 76, 8], [16, 74, 6], [22, 71, 2], [24, 67, 8], [32, 69, 6], [38, 72, 2], [40, 77, 8], [48, 76, 6], [54, 74, 2], [56, 68, 8]] },
      { drums: ['k.....k.....k...', '....t..t....t.tt', 'h...h...h...h...'], bass: '0.....0.....0...', arp: '1.1.2.2.3.3.2.2.' },
      { drums: ['k.k.k...k.k.k.k.', '....s..s....s...', '..o...o...o...o.', 'hhhhhhhhhhhhhhhh'], bass: '00A000A000A000A0', arp: '1212323212123232', lead: [[0, 81, 4], [4, 79, 4], [8, 76, 8], [16, 79, 4], [20, 78, 4], [24, 74, 8], [32, 81, 4], [36, 84, 4], [40, 81, 8], [48, 80, 8], [56, 83, 8]] },
    ],
  },
  /* TALLYMAN: a stamping machine. Four hard hits, over and over, and the bill keeps growing. */
  stamp: {
    bpm: 128, chords: [[28, 52, 55, 59], [28, 52, 57, 60], [29, 53, 57, 60], [27, 51, 54, 59]],
    pad: { vol: 0.022, cut: 560 }, bass: v('square', 340, 0.32, 0.8), arp: v('square', 1500, 0.045, 0.5, { oct: 24 }), lead: v('sawtooth', 2000, 0.09, 1, { wide: 1.008 }),
    parts: [
      { drums: ['k...k...k...k...', 'm...m...m...m...', '........s.......'], bass: '0...0...0...0.00', arp: '1.1.1.1.1.1.1.1.' },
      { drums: ['k...k...k...k...', 'm...m...m...m.mm', '....s.......s...', 'h.h.h.h.h.h.h.h.'], bass: '0.0.0.0.0.0.0.00', arp: '1.2.1.2.1.3.1.3.', lead: [[0, 64, 4], [4, 64, 4], [8, 67, 4], [12, 64, 4], [16, 69, 4], [20, 69, 4], [24, 72, 8], [32, 65, 4], [36, 65, 4], [40, 69, 4], [44, 65, 4], [48, 66, 8], [56, 63, 8]] },
      { drums: ['k.kkk.kkk.kkk.kk', 'm...m...m...m...', '....s.......s...'], bass: '000.000.000.000.', arp: '1231231231231231' },
      { drums: ['k.k.k.k.k.k.k.k.', 'mm..mm..mm..mm..', '....s..s....s.ss', 'hhhhhhhhhhhhhhhh'], bass: '0A0A0A0A0A0A0A0A', arp: '1323132313231323', lead: [[0, 76, 4], [4, 76, 4], [8, 79, 4], [12, 76, 4], [16, 81, 4], [20, 81, 4], [24, 84, 8], [32, 77, 4], [36, 77, 4], [40, 81, 4], [44, 77, 4], [48, 78, 4], [52, 75, 4], [56, 71, 8]] },
    ],
  },
  /* Chapter 2, exploring: ice fog on the docks */
  berth: {
    calm: true, bpm: 76, chords: [[26, 57, 62, 65], [34, 58, 62, 65], [31, 55, 58, 62], [33, 57, 61, 64]],
    pad: { vol: 0.045, cut: 480 }, bass: v('triangle', 260, 0.24, 14), arp: v('sine', 3000, 0.07, 4, { oct: 24 }), lead: v('sine', 2400, 0.08, 1),
    parts: [
      { drums: ['f...............'], bass: '0...............', arp: '....3.......2...' },
      { drums: ['................', '........m.......'], bass: '0.......0.......', arp: '1.......2...3...', lead: [[4, 77, 8], [16, 74, 10], [36, 79, 8], [48, 76, 12]] },
    ],
  },
  /* Chapter 2 fights: clanking chains, a foghorn for a bass, bells of ice */
  thaw: {
    bpm: 116, chords: [[26, 57, 62, 65], [26, 58, 62, 67], [34, 58, 62, 65], [33, 57, 61, 64]],
    pad: { vol: 0.026, cut: 620 }, bass: v('sawtooth', 300, 0.38, 2.4), arp: v('sine', 5200, 0.085, 1.6, { oct: 24 }), lead: v('triangle', 3200, 0.13, 1),
    parts: [
      { drums: ['k.....k.k.......', 'm.......m..m....', '....s.......s...', 'f...............'], bass: '0.....0.0...0...', arp: '1...3...2...3...' },
      { drums: ['k.....k.k.....k.', 'm..m..m.m..m..m.', '....s.......s...', 'h.h.h.h.h.h.h.h.'], bass: '0.....0.0...0.A.', arp: '1.3.2.3.1.3.2.3.', lead: [[0, 74, 6], [8, 77, 4], [12, 81, 10], [24, 79, 6], [32, 77, 6], [40, 74, 4], [44, 70, 10], [56, 73, 8]] },
      { drums: ['t..t..t.t..t..t.', 'm...............', 'f...............'], bass: '0...............', arp: '3.2.1.2.3.2.1.2.' },
      { drums: ['k..k..k.k..k..k.', 'm.m.m.m.m.m.m.m.', '....s.......s.s.', 'hhhhhhhhhhhhhhhh'], bass: '0..0..0.0..0..A.', arp: '1323132313231323', lead: [[0, 86, 4], [6, 81, 4], [12, 77, 4], [16, 79, 8], [26, 82, 4], [32, 86, 4], [38, 82, 4], [44, 77, 4], [48, 85, 8], [58, 81, 6]] },
    ],
  },
  /* Chapter 3, the road in: one guitar, outdoors, early */
  orchard: {
    calm: true, bpm: 86, chords: [[38, 62, 66, 69], [35, 59, 62, 66], [43, 59, 62, 67], [45, 57, 61, 64]],
    pad: { vol: 0.036, cut: 700 }, bass: v('triangle', 420, 0.36, 5), arp: v('triangle', 2300, 0.15, 2.2, { oct: 0 }), lead: v('triangle', 2600, 0.11, 1),
    parts: [
      { drums: ['................'], bass: '0.......2.......', arp: '1...2...3...2...' },
      { drums: ['................'], bass: '0.......2.......', arp: '1.2.3...2.3.2...', lead: [[0, 78, 6], [8, 76, 6], [16, 74, 10], [32, 71, 6], [40, 74, 6], [48, 73, 12]] },
      { drums: ['........w.......'], bass: '0.....2.........', arp: '1.3.2.3.1.3.2.3.', lead: [[4, 81, 4], [10, 78, 6], [20, 74, 8], [36, 79, 4], [42, 78, 4], [50, 76, 12]] },
    ],
  },
  /* Commons, exploring: an ice-cream van that is very sure of itself. Every fourth bar one note is a little wrong. */
  commons: {
    calm: true, bpm: 100, swing: 0.14, chords: [[36, 60, 64, 67], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]],
    pad: { vol: 0.03, cut: 1100 }, bass: v('triangle', 620, 0.44, 2.2), arp: v('sine', 4200, 0.12, 1.4, { oct: 12 }), lead: v('sine', 4600, 0.12, 0.9, { oct: 0 }),
    parts: [
      { drums: ['w.......w.......'], bass: '0...2...0...2...', arp: '1...2...3...2...' },
      { drums: ['w.......w.......', 'b...............'], bass: '0...2...0...2...', arp: '1.2.3.2.1.2.3.2.', lead: [[0, 84, 3], [4, 88, 3], [8, 91, 6], [16, 88, 3], [20, 84, 3], [24, 81, 6], [32, 84, 3], [36, 89, 3], [40, 88, 6], [48, 86, 3], [52, 83, 3], [56, 80, 7]] },
      { drums: ['w...h...w...h...'], bass: '0...2...0.2.A...', arp: '3...1...2...1...', lead: [[8, 79, 3], [12, 81, 3], [24, 84, 6], [40, 81, 3], [44, 79, 3], [56, 78, 7]] },
    ],
  },
  /* Commons, fights: the happiest song in the Bay. Handclaps, sunshine, and a tune that keeps landing half a step off. */
  sunshine: {
    bpm: 126, chords: [[36, 60, 64, 67], [43, 59, 62, 67], [45, 60, 64, 69], [41, 60, 65, 69]],
    pad: { vol: 0.02, cut: 1300 }, bass: v('square', 620, 0.24, 1), arp: v('triangle', 4200, 0.08, 0.7, { oct: 12 }), lead: v('square', 3400, 0.075, 0.9, { wide: 1.012 }),
    parts: [
      { drums: ['k...k...k...k...', '....c.......c...', '..h...h...h...h.'], bass: '0..0..A.0..0..2.', arp: '1.2.3.2.1.2.3.2.' },
      { drums: ['k...k...k...k...', '....c.......c..c', 'h.hhh.hhh.hhh.hh'], bass: '0..0..A.0..0..2.', arp: '1.2.3.2.1.2.3.2.', lead: [[0, 76, 2], [2, 79, 2], [4, 84, 4], [10, 83, 2], [12, 79, 4], [16, 74, 2], [18, 79, 2], [20, 83, 4], [28, 80, 4], [32, 76, 2], [34, 81, 2], [36, 84, 4], [42, 86, 2], [44, 84, 4], [48, 81, 4], [52, 77, 4], [56, 78, 8]] },
      { drums: ['k.....k.k.....k.', '....c..c....c...', 'b.......b.......'], bass: '0...0...0...0...', arp: '3.3.2.2.1.1.2.2.' },
      { drums: ['k...k...k...k.k.', '....c.......c.cc', 'hhhhhhhhhhhhhhhh', 'b...............'], bass: '0.A.0.A.0.A.0.2.', arp: '1232123212321232', lead: [[0, 88, 3], [3, 86, 3], [6, 84, 4], [12, 79, 4], [16, 86, 3], [19, 83, 3], [22, 80, 6], [32, 84, 3], [35, 83, 3], [38, 81, 4], [44, 76, 4], [48, 77, 3], [51, 81, 3], [54, 85, 8]] },
    ],
  },
  /* Number 43, one candle: a few notes on something like a piano, and a lot of room between them */
  candle: {
    calm: true, bpm: 60, chords: [[36, 55, 60, 64], [33, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 65]],
    pad: { vol: 0.03, cut: 420 }, bass: v('triangle', 300, 0.36, 10), arp: v('triangle', 1800, 0.13, 3.5, { oct: 0 }), lead: v('triangle', 2200, 0.13, 1),
    parts: [
      { drums: ['................'], bass: '0...............', arp: '..1...2...3.....' },
      { drums: ['................'], bass: '0...............', arp: '....2.......3...', lead: [[2, 76, 6], [10, 74, 5], [16, 72, 10], [34, 69, 6], [42, 72, 5], [48, 71, 12]] },
    ],
  },
  /* Behind the sky: rain on steel, and one line that goes up like somebody breathing out */
  downpour: {
    calm: true, bpm: 72, chords: [[33, 57, 60, 64], [29, 57, 60, 65], [36, 55, 60, 64], [31, 55, 59, 62]],
    pad: { vol: 0.055, cut: 620 }, bass: v('triangle', 320, 0.34, 12), arp: v('sine', 3200, 0.1, 3, { oct: 12 }), lead: v('triangle', 1900, 0.1, 1),
    parts: [
      { drums: ['d.......d.....d.'], bass: '0...............', arp: '1...2...3...2...' },
      { drums: ['d..d....d...d...'], bass: '0.......0.......', arp: '1...2...3...2...', lead: [[0, 76, 7], [8, 79, 7], [16, 77, 12], [32, 79, 7], [40, 84, 7], [48, 83, 13]] },
    ],
  },
  /* The Groundskeeper: something very big on rails, doing its best. The sunshine tune is in there, in the minor, an octave down. */
  dusk: {
    bpm: 120, chords: [[33, 57, 60, 64], [28, 56, 59, 64], [29, 57, 60, 65], [28, 56, 59, 62]],
    pad: { vol: 0.03, cut: 620 }, bass: v('sawtooth', 340, 0.38, 1.4, { wide: 1.006 }), arp: v('triangle', 3000, 0.085, 0.8, { oct: 12 }), lead: v('sawtooth', 2100, 0.095, 1, { wide: 1.007 }),
    parts: [
      { drums: ['k.....k.k.......', 'm...m...m...m...', 'f...............'], bass: '0.....0.0.......', arp: '1...2...3...2...' },
      { drums: ['k.....k.k.....k.', 'm...m...m...m...', '....s.......s...', 'h.h.h.h.h.h.h.h.'], bass: '0..0..0.0..0..A.', arp: '1.2.3.2.1.2.3.2.', lead: [[0, 72, 4], [4, 76, 4], [8, 81, 8], [16, 80, 4], [20, 76, 4], [24, 71, 8], [32, 72, 4], [36, 77, 4], [40, 81, 8], [48, 80, 8], [56, 76, 8]] },
      { drums: ['t..t..t.t..t..t.', 'm...m...m...m...', 'f.......f.......'], bass: '0.......0.......', arp: '3.3.2.2.1.1.2.2.' },
      { drums: ['k.k...k.k.k...k.', 'mm..mm..mm..mm..', '....s..s....s.ss', 'hhhhhhhhhhhhhhhh'], bass: '0.A.0.A.0.A.0.0.', arp: '1232123212321232', lead: [[0, 84, 3], [3, 83, 3], [6, 81, 6], [16, 83, 3], [19, 80, 3], [22, 76, 6], [32, 84, 3], [35, 86, 3], [38, 88, 6], [48, 87, 4], [52, 83, 4], [56, 80, 8]] },
    ],
  },
  /* PERSONA: everybody's tune, and none of them its own. It starts like the night market, turns into a lullaby, and then the needle sticks. */
  persona: {
    bpm: 122, chords: [[33, 57, 60, 64], [32, 56, 60, 63], [29, 56, 60, 65], [28, 56, 59, 62]],
    pad: { vol: 0.026, cut: 760 }, bass: v('sawtooth', 360, 0.34, 1.3, { wide: 1.006 }), arp: v('triangle', 2900, 0.085, 0.8, { oct: 12 }), lead: v('square', 2500, 0.08, 1, { wide: 1.01 }),
    parts: [
      { drums: ['k.......k.......', '....w.......w...'], bass: '0.....0.0.......', arp: '1...2...3...2...' },
      { drums: ['k.....k.k.....k.', '....s.......s..w', 'h.hhh.hhh.hhh.hh'], bass: '0..0..A.0..0..2.', arp: '..1.2.3...1.3.2.', lead: [[0, 76, 2], [3, 79, 2], [6, 84, 4], [12, 81, 3], [16, 80, 2], [19, 75, 2], [22, 72, 6], [32, 77, 2], [35, 80, 2], [38, 84, 4], [44, 86, 3], [48, 83, 3], [54, 80, 3], [58, 74, 5]] },
      { drums: ['k.......k.......', 'b.....b.....b...', '....w.......w...'], bass: '0.......0...A...', arp: '1.3.2.3.1.3.2.3.', lead: [[0, 84, 6], [8, 81, 3], [12, 84, 4], [16, 83, 10], [32, 80, 6], [40, 77, 3], [44, 80, 4], [48, 76, 12]] },
      { drums: ['kk..kk..k.kkk.k.', 's...s.ss....s.ss', 'hhhhhhhhhhhhhhhh', 'm..m..m..m..m..m'], bass: '00A.00A.0A0A00A0', arp: '1112223331112223', lead: [[0, 84, 1], [1, 84, 1], [2, 84, 1], [4, 84, 4], [12, 81, 2], [16, 83, 1], [17, 83, 1], [18, 83, 1], [20, 83, 6], [32, 80, 1], [33, 80, 1], [34, 80, 1], [36, 80, 4], [44, 77, 2], [48, 76, 1], [49, 76, 1], [50, 75, 1], [52, 74, 8]] },
    ],
  },
  /* The pump hall: a heart that has stopped, and somebody doing it by hand */
  pumps: {
    calm: true, bpm: 76, chords: [[33, 57, 60, 64], [33, 57, 62, 65], [29, 57, 60, 65], [28, 56, 59, 64]],
    pad: { vol: 0.05, cut: 520 }, bass: v('sine', 240, 0.5, 2.2), arp: v('sine', 3400, 0.09, 2.4, { oct: 12 }), lead: v('triangle', 1700, 0.1, 1),
    parts: [
      { drums: ['m...............'], bass: '0..0............', arp: '....1.......2...' },
      { drums: ['m.......m.......'], bass: '0..0....0..0....', arp: '1...2...3...2...', lead: [[4, 76, 6], [14, 74, 4], [20, 72, 10], [36, 69, 6], [46, 71, 4], [52, 68, 10]] },
      { drums: ['m...m...m...m...', 'd.......d.......'], bass: '0..0....0..0....', arp: '1.2.3.2.1.2.3.2.' },
    ],
  },
  /* Noon after no sleep: the ice-cream tune of the first morning, too slow, and nobody finishing it */
  noon: {
    calm: true, bpm: 70, chords: [[33, 57, 60, 64], [29, 57, 60, 65], [36, 55, 60, 64], [31, 55, 59, 65]],
    pad: { vol: 0.045, cut: 760 }, bass: v('triangle', 380, 0.38, 3.4), arp: v('triangle', 2200, 0.1, 2, { oct: 0 }), lead: v('sine', 3600, 0.11, 1, { oct: 0 }),
    parts: [
      { drums: ['w...............'], bass: '0.......2.......', arp: '1.......3.......' },
      { drums: ['w.......w.......'], bass: '0.......2.......', arp: '1...2...3...2...', lead: [[0, 84, 3], [4, 88, 3], [8, 91, 8], [32, 84, 3], [36, 89, 3], [40, 88, 6], [50, 83, 10]] },
    ],
  },
  /* The supper: the same tune as the morning, slower, on something like an accordion, with everybody nearly in time */
  supper: {
    calm: true, bpm: 84, swing: 0.2, chords: [[36, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 59, 62, 65]],
    pad: { vol: 0.03, cut: 1000 }, bass: v('triangle', 520, 0.42, 2.6), arp: v('triangle', 2600, 0.12, 1.4, { oct: 0 }), lead: v('sawtooth', 1500, 0.06, 1, { wide: 1.008 }),
    parts: [
      { drums: ['w.......w.......'], bass: '0...2...0...2...', arp: '..1.2.3...1.3.2.' },
      { drums: ['w.....w.w.......', '....c.......c...'], bass: '0...2...0...2...', arp: '..1.2.3...1.3.2.', lead: [[0, 79, 4], [6, 76, 2], [8, 72, 6], [16, 76, 4], [22, 72, 2], [24, 69, 6], [32, 72, 4], [38, 77, 2], [40, 76, 6], [48, 74, 4], [54, 71, 2], [56, 67, 7]] },
      { drums: ['w.......w...w...'], bass: '0.....2.0.......', arp: '1...3...2...3...', lead: [[8, 67, 3], [12, 72, 4], [40, 69, 3], [44, 65, 4], [56, 66, 6]] },
    ],
  },
  /* The Friend Works: a music box with a belt drive. It means well. */
  assembly: {
    calm: true, bpm: 112, chords: [[41, 60, 65, 69], [38, 57, 62, 65], [43, 58, 62, 67], [36, 58, 64, 67]],
    pad: { vol: 0.034, cut: 900 }, bass: v('square', 420, 0.29, 0.8), arp: v('sine', 5200, 0.16, 0.7, { oct: 12 }), lead: v('sine', 5200, 0.15, 0.8),
    parts: [
      { drums: ['m...w...m...w...', 'h.h.h.h.h.h.h.h.'], bass: '0...2...0...2...', arp: '1.2.3.2.1.2.3.2.' },
      { drums: ['m...w...m...w.w.', 'h.h.h.h.h.h.h.h.'], bass: '0...2...0...2...', arp: '1.2.3.2.1.2.3.2.', lead: [[0, 81, 2], [4, 84, 2], [8, 89, 4], [16, 86, 2], [20, 81, 2], [24, 77, 4], [32, 79, 2], [36, 82, 2], [40, 86, 4], [48, 84, 2], [52, 82, 2], [56, 79, 5]] },
      { drums: ['m.......m.......', '....w.......w.w.'], bass: '0.......0.......', arp: '3...2...1...2...' },
    ],
  },
  /* The third floor: almost nothing. A held breath, and a note now and then, like somebody about to speak. */
  hush: {
    calm: true, bpm: 66, chords: [[33, 57, 60, 64], [33, 56, 60, 64], [29, 57, 60, 65], [31, 55, 59, 65]],
    pad: { vol: 0.06, cut: 520 }, bass: v('triangle', 260, 0.32, 12), arp: v('sine', 2600, 0.09, 4, { oct: 12 }), lead: v('sine', 2000, 0.08, 1),
    parts: [
      { drums: ['................'], bass: '0...............', arp: '....3...........' },
      { drums: ['................'], bass: '0...............', arp: '1.......3.......', lead: [[4, 76, 7], [20, 76, 5], [28, 74, 4], [36, 72, 9], [52, 71, 8]] },
    ],
  },
  /* OCTET: eight voices that come in one at a time */
  octet: {
    bpm: 132, chords: [[26, 62, 65, 69], [24, 60, 64, 67], [34, 58, 62, 65], [33, 57, 61, 64], [31, 58, 62, 67], [29, 57, 60, 65], [28, 55, 58, 64], [33, 57, 61, 67]],
    pad: { vol: 0.02, cut: 800 }, bass: v('square', 420, 0.27, 0.9), arp: v('sawtooth', 2600, 0.045, 0.6, { oct: 12 }), lead: v('square', 2800, 0.075, 1, { wide: 1.005 }),
    parts: [
      { drums: ['k...k...k...k...'], bass: '0...............' },
      { drums: ['k...k...k...k...', '..h...h...h...h.'], bass: '0...0...0...0...', arp: '1...............' },
      { drums: ['k...k...k...k...', '..h...h...h...h.', '....c.......c...'], bass: '0.0.0.0.0.0.0.0.', arp: '1.2.3.2.1.2.3.2.' },
      { drums: ['k...k...k...k.k.', 'hhhhhhhhhhhhhhhh', '....s.......s..s', 'b...............'], bass: '0.A.0.A.0.A.0.A.', arp: '1231231231231232', lead: [[0, 81, 4], [4, 77, 4], [8, 74, 4], [12, 77, 4], [16, 79, 4], [20, 76, 4], [24, 72, 8], [32, 77, 4], [36, 74, 4], [40, 70, 4], [44, 74, 4], [48, 76, 4], [52, 73, 4], [56, 69, 8]] },
    ],
  },
};
