# Rules for anyone working on this game, human or AI

## Every play test must check these two things
A run that breaks either one has failed, even if the game reached the end.

1. **Mags and Teo are both visible during dialogue.** On screen, not cut off by the edge, not behind a wall, a prop or the text box. The only exceptions are the shots that show the skyline on purpose: the blackout, and the hospital and data hall at the end.
2. **Enemies never spawn in walls and never walk into them.** Check when they appear, while they move, and during the fight.

`tests/see.mjs` checks both, and `tests/all.mjs` uses it. If you write a new play test, use it there too. Look at a few screenshots yourself as well.
