# 11. Combat study: Expedition 33 and The Eleventh Model

Written 2026-12-30. It compares how Clair Obscur: Expedition 33 (E33) fights with the version of our game that was live that day (site commit b3d6d7e).
I read the live code and calculated from it. I did not play it on a phone, and I could not watch the boss videos in the guides, so exact E33 rhythms are missing.

## The short version

The last rework already took the right things from E33: a full parry earns a counter, a filled bar needs a skill to stun, each robot has its own resource, and fake-outs and delays exist. The weak spots now are different ones:

1. **One mistake in a fast combo tends to cost the next hit too.**
2. **The hardest-hitting move is also one of the hardest to read.**
3. **Each robot has only two attacks per fight.** That is the biggest gap in depth.
4. **Enemies vary in timing, but they don't change what you want to do on your own turn.**
5. **Levels run out long before a 20-hour game does.**

## How E33 does it

### Defense
| | What it does |
|---|---|
| Dodge | Easier window. No damage. A last-moment dodge counts as "perfect" and uses the parry timing |
| Parry | Tighter. +1 AP each. Parry every hit of a combo and you counterattack |
| Jump | For ground sweeps and similar, marked by a gold flare. Also earns a counter |
| Gradient Counter | From Act II. The screen goes grey, neither dodge nor parry works, and the window is generous |

- Window sizes: one guide gives datamined figures of about 0.35 to 0.22 s for dodge and 0.25 to 0.15 s for parry, easiest to hardest. **Not confirmed**, and the guide itself says so. [guidevault]
- Story mode was later made 40% wider, with damage taken cut by 50%. [Fextralife patch notes]
- Every attack can be avoided, on purpose. Deaths should be the player's own mistake. [spilled.gg]

### Making attacks readable
- **Six-hit combos caused a "cascade of failure" in playtests.** They made some animations easier, so that a player lands at least one parry per combo. [MobileSyrup, talk by lead designer Michel Nohra]
- **Attacks that are hard to read do less damage per hit.** [same]
- The sound team built the timing cue into the attack's own rush of sound, placed so it leads to the impact. They rejected a plain "parry now" beep. [GamesRadar, GDC talk]
- Slow motion, zoom and shake mark the key moment. [MobileSyrup]

### How enemies differ
From the Maxroll boss guides, the recurring tricks are:
- **Same combo, delayed last hit.** Renoir: five hits; below half health, six with a late final one.
- **Learn it, then a twist.** Below half health Mask Keeper's known combos grow from 3 hits to 6 or from 4 to 6.
- **Mixed answers in one string.** Dualliste: parry, jump, parry, parry. Tisseur: parry twice, jump twice, parry.
- **A finisher with its own answer.** Nine quick hits, then a Gradient Counter.
- **A threat you handle on your own turn.** Eveque charges for two turns unless you shoot its weak spot. Lampmaster's lamps must be shot in order.
- **Something you lose if you fail.** Shields, healing for the boss, a party member removed.

### Your turn
- Six skills equipped at once, out of about 25 per character. Earlier builds had 40, with four enemies per group instead of three. They cut both because real-time defense already took so much attention. [MobileSyrup]
- Free Aim costs 1 AP a shot, hits weak spots and breaks shields. [Game8]
- Break: any damage fills the yellow bar, but only certain skills can break it. A broken enemy loses its next turn. [Sportskeeda, Game8]
- Each character has one rule of their own. Gustave stores up to 10 charges. Lune collects and spends elemental stains. Maelle swaps stances, and her best one triples damage. Sciel stacks and cashes in Foretell. Verso's rank climbs with good play and drops when hit. Monoco turns a wheel of masks.
- The stated goal: "real-time hard but juicy and turn-based simple but with depth."

### Leveling
- Each level: 3 attribute points and 1 Lumina point, plus skill points. Level cap 99.
- Pictos: wear up to three. Win 4 battles with one and its passive becomes a Lumina that anyone can switch on for points. Costs vary with strength (3 for +3 AP on a break, 10 for +30% damage until hit).
- Weapons go to 33 and gain passives at 4, 10 and 20. Their scaling rewards certain attributes.
- **What went wrong:** passives stack until bosses die in one hit, so players skip the parrying. [Tampere University Playlab] Nohra also says they should have told players that the final boss is only tuned for people who fight it before the side content. [PC Gamer]

## Where our game stands

| | E33 | Ours now | Verdict |
|---|---|---|---|
| Parry window | about 0.15 s (unconfirmed) | 0.18 s | Fine |
| Dodge window | about 0.22 s (unconfirmed) | 0.35 s | Kinder, right for a phone |
| Jump | Yes | Yes, 0.41 s | Fine |
| Sound cue leading to impact | Yes | Rising tone, then a star tick | Good |
| Stun bar | Needs a break skill | Needs any skill | Good |
| Attack mini games | One simple prompt | 11 different ones | More varied than E33 |
| Skills per fight | 6 | **1, plus the basic attack** | Thin |
| Jobs on your turn (weak spots, charges) | Yes | None found | Missing |
| Boss changes | Known strings grow | New moves join in each phase | Could do both |
| Passives | Points budget, many | 8 habits, 1 or 2 slots per robot | Good start |

### Problems, with the numbers
1. **Fast strings against the early-tap lock.** Tapping too early locks you for 250 ms. Compound Interest ends with hits 328 ms apart, and Overtime speeds that up to about 269 ms. Joint Custody has a 375 ms gap and Itemized Invoice 352 ms. The design document promised at least 420 ms. This is E33's "cascade of failure".
2. **Lockjaw's Final Notice** takes about 85% of PATCH's hull at level 1, 70% of KETTLE's and 49% of JACK's, before parts or Cores. The version that holds for 1.9 seconds hits exactly as hard as the short one.
3. **The first enemy has the shortest warning.** The star comes 220 ms before a Repo Hound's hit, 270 for TALLYMAN and 340 for Lockjaw. Someone reacting to the star alone has from 100 to 280 ms to parry a hound, before any phone delay. The rising tone helps those who listen.
4. **A Core replaces the robot's own skill,** so a robot has two attacks either way.
5. **Levels.** Going from 1 to 20 takes 5,510 experience. TALLYMAN gives 190, so about 29 boss wins reach the cap. Fine for an arena, far too short for 20 hours.
6. **No tap test for phone delay.** The design calls for a 20-second calibration. I found only an automatic sound-delay correction.

## What to do next, in order

1. **Make strings forgiving.** After a mistake inside a combo, shorten the lock to about 120 ms, and keep hits at least 420 ms apart in Chapter 1. Save faster ones for later chapters. Make one hit per string clearly easy. *Small job.*
2. **Hard to read means lighter.** Cut the long-hold Final Notice by about a third. Use that rule for every new move. *Small job.*
3. **Give hounds a longer warning** (about 300 ms) and let later enemies shorten it. *Small job.*
4. **Three skills per robot:** its own, its Core's, and one learned by leveling. Make them feed each other, such as KETTLE heats, JACK cracks what is hot, PATCH cashes it in. *Medium, and the biggest gain in depth.*
5. **Aimed shot for 1 Compute** at a glowing part. Use it to stop a two-turn charge, drop a shield or free a grabbed Core. *Medium.*
6. **Bosses that twist what you learned.** Below half health, TALLYMAN's Audit gains one late hit. *Small per boss.*
7. **One "everything stops" attack** per boss from Chapter 2: the screen drains of color, one big generous window, one huge counter. *Medium.*
8. **Levels for 20 hours.** Set an expected level per chapter. Let levels unlock skills and habit points, with small stat gains. Give habits a cost, and limit how much damage bonuses can stack. Tell the player which fights are meant to come first. *Do this with the chapter work.*
9. **Practice yard and tap test.** Pick any enemy you've met and repeat one of its moves. *Medium.*

**Keep as it is:** the 11 mini games, the red star and gold wave rule, parry chains, the stun bar and the three robot bonuses. Don't add a twelfth mini game before number 4; the choices are thinner than the inputs.

## A recipe for each new enemy
Give it one idea, then fill in:
1. A rhythm no other enemy has.
2. One safe hit that a new player can parry.
3. One trick: a delay, a fake, a mixed answer or a pair attack.
4. One thing the player can do about it on their own turn.
5. Damage that falls as reading difficulty rises.
6. For bosses: which known string grows below half health, and how.

## Sources
- MobileSyrup, Nohra's talk: https://mobilesyrup.com/2025/11/27/clair-obscur-expedition-33-devs-combat-hard-juicy/
- GamesRadar, parry sound: https://www.gamesradar.com/games/rpg/parrying-was-not-easy-clair-obscur-expedition-33-devs-had-to-turn-to-sound-to-fix-an-integral-part-of-the-jrpgs-combat/
- spilled.gg, avoidable deaths: https://spilled.gg/clair-obscur-expedition-33-director-combat-system-frustrating-deaths-patterns-random-chance
- Automaton, defense guide: https://automaton-media.com/en/tips/clair-obscur-expedition-33-how-to-get-the-hang-of-dodges-parries-jumps-and-gradient-counters/
- Maxroll boss guides: https://maxroll.gg/clair-obscur-expedition-33/guides/act-1-boss-parry-guide and https://maxroll.gg/clair-obscur-expedition-33/guides/act-2-boss-parry-guide
- Maxroll systems: https://maxroll.gg/clair-obscur-expedition-33/guides/getting-started-in-clair-obscur-expedition-33-beginners-guide , https://maxroll.gg/clair-obscur-expedition-33/guides/weapon-attributes-upgrades-guide , https://maxroll.gg/clair-obscur-expedition-33/guides/pictos-lumina-guide
- Lumina costs: https://www.destructoid.com/clair-obscur-expedition-33-pictos-and-lumina-explained/
- Break: https://sportskeeda.com/esports/how-break-system-work-clair-obscur-expedition-33 and https://game8.co/games/Clair-Obscur-Expedition-33/archives/517965
- Free Aim: https://game8.co/games/Clair-Obscur-Expedition-33/archives/515700
- Characters: https://sportskeeda.com/esports/all-clair-obscur-expedition-33-playable-characters-abilities , https://www.gamepressure.com/clair-obscur-expedition-33/what-are-maelles-stances/ze1192a , https://maxroll.gg/clair-obscur-expedition-33/guides/verso-skills-guide
- Datamined windows (unconfirmed): https://guidevault.online/clair-obscur/extras/parry-guide
- Patch notes: https://expedition33.wiki.fextralife.com/Patch_Notes
- Level cap: https://www.gamepressure.com/clair-obscur-expedition-33/character-development/z511955
- Balance critique: https://blogs.tuni.fi/playlab/game-related-media/expedition-33s-potentially-problematic-player-power-progression/
- Final boss tuning: https://www.pcgamer.com/games/rpg/clair-obscur-expedition-33s-lead-says-they-messed-up-a-little-by-putting-a-ton-of-great-endgame-content-next-to-a-final-boss-you-can-easily-outlevel-we-werent-sure-if-our-game-was-going-to-be-that-good
