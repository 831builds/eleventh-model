# Rules for anyone working on this game, human or AI

## Every play test must check these two things
A run that breaks either one has failed, even if the game reached the end.

1. **Mags and Teo are both visible during dialogue.** On screen, not cut off by the edge, not behind a wall, a prop or the text box. The only exceptions are the shots that show the skyline on purpose: the blackout, and the hospital and data hall at the end.
2. **Enemies never spawn in walls and never walk into them.** Check when they appear, while they move, and during the fight.

`tests/see.mjs` checks both, and `tests/all.mjs` uses it. If you write a new play test, use it there too. Look at a few screenshots yourself as well.

## Chapters
Each part of a chapter is one entry in `src/chapters/chN.ts`: a map drawn in letters, who and what stands on it, and a script. The words are in `chN.lines.ts`, at most 235 characters a box. After changing a part, run:

- `node tests/paper.mjs` checks every map without graphics in a few seconds: everything can be reached, every fence, box and ice puzzle can be solved, and none of them can lock you in.
- `node tests/part.mjs <part> [first|last] [mags|teo]` plays it for real, alone. `first` and `last` are the two ways to answer choices.
- `node tests/duopart.mjs <part>` plays it with two phones. Start the emulator in `tests/emulator` first.
- `node tests/peek.mjs` holds a finger on every skill in a fight and checks the card that explains it.
- `node tests/balance.mjs "badge+tagger+hound@8" 3 easy,medium,hard` plays that fight at level 8 as a new, an average and a good player.

Chapter 3 adds: `t.stroll(id, lines, hit)` for a talk that runs while you keep walking (each phone reads it at its own speed; call `await t.finish()` before a must-see scene so no line is lost), `t.overhear(id, at, lines)` for people talking to each other, `marks` in the map for named places where people can stand, `meet` on a fight so the enemies are in the picture while they talk, `light` for real daylight, `t.every(f)` for things that move by themselves, and `t.apart` and `t.off` for staging. New people are in `src/cast3.ts`, enemies in `src/foes3.ts` with `patch_ch3.py`, props in `src/props3.ts`. `src/chapters/ch3.lines.ts` is made from the script: never edit it by hand. `line` on a patrol is where it notices you, so a fight can't be walked around. Call `t.door` after `t.open`. The Mirror Kid's copies are `echo` in `patch_ch3.py`: one entry per robot, so a new robot or attack needs one too. While a Yes-Man stands, `flat` shows every grade as PERFECT. `t.seat` and `t.rise` sit the two of them down and up again, `t.shot(lines, walkers, {yaw})` films a talk from a side you choose, and `t.gone4now('mags')` takes one of them out of a scene on purpose (tests/see.mjs then doesn't ask for them; use it only when the script says so). `t.spans` are pieces of walkway that winches slide in and out (the same as a fence for the map checker). `bare` on a part leaves out the city skyline, `view` on a fight steps the camera back for somebody tall. The game's 3D library is cut down: only what `src/three.ts` lists exists, so no instancing, no lines; the build prints IMPORT_IS_UNDEFINED when you forget. The Groundskeeper's lamps and buckets are in `patch_ch3.py`; `tools/keeper.mjs` writes down a whole fight to check its rules. A part that changes the light of the whole game puts it back through `t.leaving`.

## How places look
- `src/look.ts`: skins (floor, walls, fences, light and fog of a kind of place), the big painted floor, and lamps painted into one picture that every surface looks up (`patch_look.py` teaches the shared material to do that).
- `src/clutter.ts`: props that do nothing, and what hangs on walls. `src/dressing.ts`: one entry per part with its skin, floor paint and list of props.
- Props in `more` block the way unless they are `flat`, so run `node tests/paper.mjs` after every change. Anything taller than 1.65 m turns see-through when it hides Mags, Teo or whoever they talk to, and only then. It never folds, shrinks or moves: the player said that looked like a popup book.
