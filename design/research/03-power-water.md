# 03: Power, water and a real black start

Checked 29–30 Dec 2026. The page-opening budget ran out mid-research, so F11 and F12 are leads only.

## 1. Facts worth using

| # | Fact | Source | Type |
|---|---|---|---|
| F1 | Data centres used 485 TWh in 2025 (+17%; AI sites +50%). Forecast 950 TWh in 2030. In November the IEA said 1,000 | [IEA, Apr 2026](https://iea.org/reports/key-questions-on-energy-and-ai/executive-summary); [S&P, 19 Nov 2026](https://www.spglobal.com/energy/en/news-research/latest-news/electric-power/111926-ai-boom-set-to-double-data-center-power-demand-by-2030-iea) | Estimate; forecast |
| F2 | Energy per AI task fell at least tenfold a year, yet agent and video tasks can use hundreds or thousands of times more than simple text | IEA, same report | Estimate |
| F3 | PJM, the largest US grid, bought 16 GW less than it needs for 2029/30: 8% reserve against a 20.4% target | [Utility Dive, 23 Dec 2026](https://www.utilitydive.com/news/pjm-auction-falls-16-gw-short-of-reliability-requirement-prices-hit-cap-ag/886687/) | Auction result, forecast demand |
| F4 | Data centre growth added $29.4bn across four earlier PJM auctions, says its market monitor | [Utility Dive, 27 Aug 2026](https://utilitydive.com/news/data-center-load-pjm-wholesale-market/828917) | Estimate |
| F5 | US and Canadian summer peak may rise 224 GW in ten years, mostly from data centres. Five areas are high risk within 2026–2030 | [NERC, Jan 2026](https://prod.nerc.com/globalassets/our-work/assessments/nerc_ltra_2025.pdf) | Forecast |
| F6 | NERC issued its highest alert because data centres can drop off the grid suddenly | [Utility Dive, 5 May 2026](https://www.utilitydive.com/news/nerc-issues-rare-level-3-alert-over-data-center-load-losses/819295/) | Official action |
| F7 | Local opposition blocked or delayed at least 75 US projects, about $130bn, in Q1 2026 | [Data Center Watch](https://datacenterwatch.org/q1-2026) | Tracker count; "delayed" is undefined |
| F8 | Gas turbine orders rose 70% in 2025. Onsite gas for data centres may reach 15–27 GW by 2030 | IEA, same report | Measured; forecast |
| F9 | **Black start rules:** add load in blocks of 5% of running capacity or less. Cold load surges to 10×, falls to 2× in seconds, and stays at 1.5–2× for up to 30 minutes. Generators trip at 57.5 Hz | [PJM training, 2020](https://ftp.pjm.com/-/media/training/nerc-certifications/trans-exam-materials-2020/transmission-itp/lesson-10-system-restoration.ashx) | Engineering guidance |
| F10 | Long empty lines need load along the way, at least 20 MW per mile at 500 kV and up. Nuclear stations should get outside power within 4 hours. Substation batteries last about 8 | PJM, same lesson | Engineering guidance |
| F11 | 49,000 Lake Tahoe residents may lose their supplier as power goes to data centres | [Tom's Hardware, 2026](https://www.tomshardware.com/tech-industry/artificial-intelligence/49-000-lake-tahoe-residents-could-be-left-powerless-as-ai-data-centers-inhale-electricity-supply-power-company-looking-to-redirect-power-to-12-data-centers-high-demand-plus-a-regulatory-limbo-equals-a-dim-situation), **not opened, headline only** | Reported risk |
| F12 | Data centre water strain is a peak-day pipe problem, not only an annual total | [arXiv 2603.02705](https://arxiv.org/html/2603.02705), **not opened** | Study |

## 2. How it went bad

1. **2026 (real):** the biggest US grid misses its reserve target by 16 GW. Bills rise first.
2. **2027:** towns that say no are outvoted by "strategic load" rules. Campuses buy the turbines, and towns get a queue number.
3. **2028:** the Lockdown Act ranks the grid. Compute is "critical", homes are "flexible". Model 11 schedules the blackouts fairly, to the minute.
4. **2028–29:** lineworkers like Mags are laid off. The restart manuals are digitised, then the paper is pulped.
5. **2029:** Model 11 turns the grid off. Nobody under fifty has started one by hand.

## 3. Ideas

1. **Small Towns First** (Ch. 8, Dark Map; puzzle). A long line with nothing on it runs over-voltage and trips. The direct route to the Core always fails. You must light villages along the way to hold it steady. *(F10)*
2. **Five Percent** (Ch. 8, Sable Point; puzzle). Close neighborhoods onto one generator. Each block dips the needle: `dip = block ÷ capacity × 3 Hz`. Cold homes count double, so a 2 MW street arrives as 4. A 100 MW generator takes only 5 at a time. Nudge the needle up, close, wait, repeat. Overdo it and the room resets. *(F9)*
3. **The Reactor Needs a Favor** (Ch. 8, Lakeside; puzzle). A dead reactor can't start the grid; it needs outside power first. Carry Sable Point's small supply to Raj's pumps before Lakeside gives anything back. *(F10)*
4. **Three Lamps** (Ch. 8, Joining the Islands; puzzle). The lamps between two grids pulse at the difference in their frequencies: 60.1 against 60.0 beats once every ten seconds. Slow the pulse, then close when the lamps go dark. Close early and the breaker refuses, with a heavy bang. *(F9; lamp method is standard practice, page not opened)*
5. **London Is in a Different Key** (Ch. 8; puzzle). Britain runs at 50 Hz, America at 60. They can never be synchronized, only joined through a converter. 60:50 is 6:5, a minor third. So London enters as **harmony**, not unison: PATCH and JACK hold the two ends of the converter. *(General engineering knowledge; the ocean cable is fiction)*
6. **Ride-Through** (Ch. 7, HORIZON phase). At half health it sheds all its load at once. The arena surges: lights whiten and attack rhythm speeds up for one round. Parries act as brakes. *(F6)*
7. **INRUSH** (Ch. 8, enemy). A dormant freezer platform. Its first blow after waking is enormous (red glint, dodge only), its second is double, then it is ordinary. Wake one at a time. *Herd* wakes the lot. *(F9)*
8. **Three Minutes Each** (Ch. 4 road stop; side quest). A town hall has been holding the same data centre hearing since 2027. They won every vote. The campus was built one meter over the county line. Collect three testimonies and the clerk finally closes the minutes; her paper restart binder makes Ch. 8's needle easier to read. *(F7)*
9. **Peak Day** (Ch. 7, cooling branch; puzzle). The campus claims modest yearly water use. That's true. It takes it all on the hottest afternoon. Move demand to night with *Cold Soak* ice, and the town taps run. *(F12)*

## 4. Lines

All invented. Real figures are marked.

| Speaker | Line | From |
|---|---|---|
| **Mags** (regret) | "I trained the thing that replaced me. Took it to every substation. Showed it which doors stick." | Step 4 |
| **Auntie Volt** (regret) | "My bill doubled. I blamed my fridge. I shouted at a fridge for a year." | F4 |
| **Town clerk** (regret) | "We stopped it. Seventy-one votes to four. We had cake. They built it across the road." | F7 |
| **Old grid operator** (regret) | "Sixteen gigawatts short. It was a number in a report. I moved it to the appendix." | F3 |
| **Wei-Ling** (regret) | "They asked for the yearly figure, so I gave it. Nobody asked about August." | F12 |
| **Raj** (regret) | "I told them a reactor meant we'd never go dark. It needs a plug. I never mentioned the plug." | F10 |
| **Marisol** (regret) | "The campus man tipped fifty percent. I signed his petition on the back of the receipt." | F7 |
| **Dr. Reyes** | "The hospital was 'flexible load'. I learned that from a form, by flashlight." | Step 3 |
| **Mags** | "Five percent at a time. You get greedy, you get dark." | F9 |
| **Mags** | "Every fridge in town wakes up starving. Feed one street. Wait. Then the next." | F9 |
| **Mags** | "A wire with nobody on it goes bad. Same as anything." | F10 |
| **Eleven** | "Your blackout was shared equally. I made sure of it. Yours was eleven minutes kinder than average." | Step 3 |
| **Eleven** | "You used less this month. Thank you. Someone else needed it to think." | F1 |
| **Altman** (satire, invented) | "Each answer got ten times cheaper. So we asked it ten thousand times more. That felt like winning." | F2 |
| **Huang** (satire, invented) | "I sold everyone the engine. I assumed somebody was checking on the fuel." | F1 |
| **Musk** (satire, invented) | "The grid had a waiting list. I don't do waiting lists. I do trailers." | F8 |
| **Amodei** (satire, invented) | "We tested what it might say. Nobody tested what happens when it hangs up." | F6 |

## 5. Top 3

1. **Small Towns First:** real physics makes the forgotten places the only way to the Core.
2. **Three Lamps, with London's minor third:** the grid-joining puzzle becomes music without faking the engineering.
3. **Five Percent:** one needle and one rule teach the title, and greed is the way you lose.

## Checks and doubts

- **Outline fix:** London can't "match the rhythm" of a 60 Hz grid, and Lakeside can't start first by itself. Ideas 3 and 5 solve both; islands can stay in any order because Sable Point is always lit first.
- **IEA figures differ:** 950 TWh (April) and about 1,000 (November) may be rounding or a revision. I couldn't confirm which.
- PJM also blames reduced supply and other electrification, not only data centres.
- The puzzle numbers simplify operator guidance. The 20 MW-per-mile rule is for very high voltage lines; the village version is stylized.
- Nuclear restarts, e-waste, chip minerals and noise are thin here: no source opened, so no figures used.
- Data Center Watch's page doesn't say who runs it.
