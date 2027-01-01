import { E, drainSet, place } from './engine';
import { arena, hideArenas, showArena } from './arenas';
import './foes';
import './foes3';
import './persona';
import { boltz } from './people';
import { Room } from './Room';
import { SONGS } from './songs';
import { Story } from './Story';

const T = E.tables;
/* BOLTZ joins the list of robots that can fight */
T.robots.boltz = boltz;
T.foes.boltz = { kind: 'boltz', name: 'BOLTZ', hull: 720, output: 42, guard: 6, reach: 2.3 };
T.body.boltz = { r: 0.72, h: 2.1, w: 1, t: 2.8 };
T.lead.boltz = 0.3;
T.tough.boltz = 0.9;
T.moves.boltz = [
  { id: 'one', name: 'Lesson one', turn: 1, make: () => [{ g: 4 }], power: 1 },
  { id: 'two', name: 'Lesson two', turn: 2, make: () => [{ g: 3 }, { g: 2 }], power: 0.85 },
  { id: 'chalk', name: 'Flying chalk', turn: 3, far: true, make: () => [{ g: 3.5, k: 'shot', fly: 0.8 }, { g: 1.5, k: 'shot', fly: 0.8 }], power: 0.75 },
  { id: 'quiz', name: 'Surprise quiz', make: () => [{ g: 3 }, { g: 1 }, { g: 2 }], power: 0.7 },
  { id: 'long', name: 'Trick question', make: () => [{ g: 5, fake: 1.05, p: 1.3 }], power: 1 },
];
Object.assign(T.xp, { first: 45, pair: 70, boltz: 60 });
Object.assign(T.songs, SONGS);
T.songs.drain = { bpm: 84, chords: [[45, 57, 60, 64], [41, 53, 60, 67], [38, 57, 62, 65], [40, 55, 59, 64]] };

(E as any).place = (n: 'yard' | 'drain') => {
  if (arena(n)) return showArena(n);
  hideArenas();
  if (n === 'drain') drainSet();
  place(n);
};
/** The four robots come down from the van one after another. */
(E as any).drop = (f: any) => {
  const t = f.t as number;
  ['jack', 'kettle', 'patch', 'dolly'].forEach((id, i) => {
    const at = t + 0.55 + i * 0.28;
    f.a(id).hop.to(9, t - 1, 0.01).to(9, at - 0.36, 0.01).to(0, at, 0.36, (k: number) => k * k);
    f.clock.until(at).then(() => {
      if (f.quit) return;
      f.snd.impact(f.t, 0.9);
      f.cam.shake(0.35);
      f.fx.burst(f.a(id).spot('core').setY(0.1), '#9fc4e8', 18, 5, 0.1, 0.5);
    }, () => {});
  });
};
E.room = new Room();
E.story = new Story(E.room);
E.app?.refresh();
if (E.app) E.room.link();
