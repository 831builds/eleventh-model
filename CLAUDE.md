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

## How places look
- `src/look.ts`: skins (floor, walls, fences, light and fog of a kind of place), the big painted floor, and lamps painted into one picture that every surface looks up (`patch_look.py` teaches the shared material to do that).
- `src/clutter.ts`: props that do nothing, and what hangs on walls. `src/dressing.ts`: one entry per part with its skin, floor paint and list of props.
- Props in `more` block the way unless they are `flat`, so run `node tests/paper.mjs` after every change. Anything taller than 1.65 m ducks when it is in front of somebody.
