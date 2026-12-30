import fs from 'node:fs';
const { L } = await import('../src/lines.ts');
const S = {
open: ['Two sizes of bolt', 'The pump yard, ten at night, heavy rain. Mags and Teo are taking apart a dead flood pump.'],
van: ['The pin', "Ines's van. Teo is looking at the parked robots, and touching them."],
board: ['Forty job cards', 'The notice board by the fence. Teo is reading old job cards.'],
vend: ['One free tonight', 'A vending machine that still works. Teo is trying to argue with it.'],
vendAgain: ['One free tonight, second visit', 'The same machine.'],
sal: ['The 14', 'An oil drum with a fire in it. Sal, a retired bus driver, is waiting for a bus that no longer runs.'],
truck: ['Frozen dinners', 'A self-driving truck, abandoned in the yard. Teo is testing whether it can see him.'],
meter: ['Minutes', 'The street power meter. Teo is trying to read it by flashlight.'],
pump: ['Eighty kilos', 'Both of them have hold of the pump housing. It is dripping on Teo.'],
dark: ['The blackout', 'Still at the pump, seal in hand, as the skyline starts to go out.'],
drain: ['Not a percentage', 'The bottom of the hatch ladder. Teo is checking the water line on the wall.'],
gateSign: ['Two people and something heavy', 'A locked gate with two floor plates. Teo is reading the sign.'],
gateDone: ['The bar', 'Mags is wedging the gate open.'],
hound0: ['Mostly paid up', 'The far side of the gate. Something with teeth is standing in the tunnel.'],
hound1: ['Once every five seconds', "The hound is down. Teo is turning over its collar."],
locker: ["Priya's locker", 'A crew locker nobody emptied. Teo is going through it.'],
supply: ['Best before 2027', 'A supply box in the corner.'],
valveSign: ['The lump', 'The sluice wheel. They need to cross a flooded channel, and there is a raft in the wrong place.'],
low: ['Water down', 'The channel has just drained.'], high: ['Water up', 'The channel is filling again.'],
memo: ['Page nine', 'Knee deep in the drained channel. Teo is peeling a plastic sleeve off the wall.'],
pair0: ['Spares', 'The tunnel past the channel. Two hounds this time.'], pair1: ['A chicken in it', 'Clearing two broken hounds out of the doorway.'],
boltz0: ['A short exam', "The switch room. A robot in a bow tie is sitting on the thing they need."],
boltz1: ['The left contact spits', "After the fight. BOLTZ is dusting chalk off itself."], boltzMore: ['A syllabus', 'BOLTZ, if you talk to it again.'],
switchHint: ['On three', 'Both of them have hold of the switch.'],
lit: ['The hum', 'Back in the yard. The hospital windows are coming on.'], eleven: ['Somewhere else', 'The same moment. Every speaker on the street turns on.'],
};
const G = { dark: ['dark1', 'dark2', 'dark3', 'dark4', 'dark5'] };
let o = `# The Eleventh Model: Dialogue Scenes

**Version 1.0, 29 December 2026.** Prologue, Chapter 1 and Chapter 3, rewritten as scenes. This replaces the one-line regrets for those chapters in \`DIALOGUE_GUIDE.md\` Section 4. Chapters 2 and 4 to 8 still have the old one-liners.

Every line is invented. Dario Amodei, Jensen Huang and Mark Zuckerberg appear here as satirical characters, and nothing they say is a real quote.

**On a phone:** long speeches are split over two or three text boxes. The old 140-character limit is gone.

## Who sounds like what

| Voice | How they talk |
|---|---|
| **Mags** | Trade talk, short practical orders, corrects people. Gets defensive when asked if she knew better. Changes the subject to the job in hand |
| **Teo** | Rushes, restarts sentences, thinks out loud, asks the obvious question. Likes nice things and says so |
| **Ines** | Exact, polite, qualifies everything. Bad news arrives as a correction |
| **Eleven** | Warm, brief, never wrong, leaves out the important part |
| **BOLTZ** | A lecturer. Topics, numbering, no sense of urgency at all |
| **Sal, Gus, Tilly, the Reader** | Four kinds of old: wanders off the point, needles you, interrogates you, qualifies like a notary |
| **Volt, Linh, Dov, Pete** | Four kinds of trader: haggles, multitasks, dodges, is vain about his craft |
| **Walt / Yusuf** | Precise and wounded / loud and generous |
| **Dot, Femi, Rena, Bettina** | People for whom it's going fine, or who made a sensible choice and don't care for your tone |
| **Amodei** | Careful, long, concedes a cost and then defends the decision |
| **Huang** | Delighted by hardware, sells while he explains, never at fault |
| **Zuckerberg** | Metrics, product words, sincerely proud, walks away from the hard question |

---

## Prologue: Brownout

These scenes are in the game now.

`;
let n = 0;
for (const [k, [t, d]] of Object.entries(S)) {
  o += `### P.${++n} ${t}\n*${d}*\n\n` + (G[k] ?? [k]).flatMap((x) => L[x]).map(([w, s]) => (w ? `- **${w}:** ${s}` : `- *${s}*`)).join('\n') + '\n\n';
}
o += '---\n\n' + fs.readFileSync('doc/body.md', 'utf8') + `
---

## What the scenes rest on

You shouldn't need this table to follow a scene. It is here for whoever checks the facts. Sources are in \`DIALOGUE_GUIDE.md\` Section 7, except the two marked *report*, which are in \`research/\`.

| Scene | The real thing underneath |
|---|---|
| P.8 Minutes, 1.1 Eleven batteries | The largest US grid bought far less power than it needs for 2029/30, and prices hit the cap |
| P.3 Forty job cards | Jobs for 22 to 25 year olds in AI-exposed work lag behind. The cause is disputed |
| P.22 Page nine | Tests where a model could tell it was probably being tested |
| 1.2 Three star anise | AI versions of the dead comforted people, and blurred their real memories |
| 1.6 The address, 1.8 Start at the edge | AI-supported breast screening missed fewer cancers. People solve less alone after leaning on AI help |
| 3.3 Fourteen inches, 3.8 Bottom drawer | Chatbots sided with users more than people did, and users became less willing to make up |
| 3.9 Two things, 3.14 It's very popular | About half of viewers who were warned a video was fake still used it to judge guilt |
| 3.10 Jam on page sixty | AI trained on AI-written text gets worse with each round (*report*) |
| 3.11 Does it plug in? | A shut-down reactor still needs power for its cooling pumps (*report*) |
`;
fs.writeFileSync(new URL('../design/DIALOGUE_SCENES.md', import.meta.url), o);
const sc = o.split(/\n### /).slice(1).map((s) => [s.split('\n')[0], (s.match(/^- /gm) ?? []).length]);
console.log(sc.filter(([t]) => !t.startsWith('P')).map((x) => x.join(' ')).join('\n')); console.log(Object.keys(L).filter((k) => !S[k] && !k.startsWith('dark')), sc.length, o.length);
