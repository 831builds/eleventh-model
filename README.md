# The Eleventh Model
A landscape browser game for phones: Golden Sun style exploring, timed fights, one or two players with voice chat. TypeScript and Three.js, every model, picture and sound made in code.

Play it: https://831builds.github.io/eleventh-model/

## Where things are
- `src/` the story: rooms, people, dialogue, saves, two players, voice. Every line of dialogue in the prologue is in `src/lines.ts`, the maps are in `src/maps.ts`.
- `orig/` the battle arena the story is built on. `patch.py`, `patch_coop.py` and `patch_menu.py` list every change made to its `game.js`.
- `site/` the finished game, made by the build. This is what goes on the web page.
- `design/` game design, story outline, dialogue guide, scenes and research. `tools-dialogue/` makes `DIALOGUE_SCENES.md`.
- `tests/` browsers that play the game by themselves.

## Build
`npm install`, then `npm run build`. Needs Node 22 and Python 3.

## Put it live
The web page is the folder `eleventh-model/` in the public repo `831builds/831builds.github.io`. Copy `site/` over it and push. Pushing to this repo does not change the live game.

## Tests
- `node tests/menu.mjs` menu, saves, level select, Unstuck, talk camera
- `node tests/all.mjs yard` the whole prologue alone, `node tests/misc.mjs`, `node tests/camera.mjs`
- `node tests/duo.mjs yard done voice` the prologue on two phones. Start the Firebase emulator first with `tests/emulator/` (auth 9099, database 9000).

Two players use the same Firebase project as Last Call Valley.
