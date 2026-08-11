# Night Stalker Prep

A goal tracker for one specific route: **Basic Combat Training at Fort Jackson → 15G Aircraft
Structural Repairer AIT at Fort Eustis → Basic Airborne Course at Fort Benning → Enlisted Green
Platoon at Fort Campbell → 160th Special Operations Aviation Regiment.**

It tracks two things side by side — the physical standards and the academic/administrative ones —
because in this pipeline both decide the outcome, and only one of them gets talked about.

**Live: <https://ehartye.github.io/night-stalker-prep/>**

## Running it

```bash
npm install
npm run dev      # http://localhost:5180
npm test         # scoring-engine tests
npm run build    # static output in dist/
```

No server, no database, no account. Everything is stored in the browser's `localStorage` and can be
exported to JSON from **Setup**.

## What it does

- **Status board** — a readiness reticle showing current performance against every gate standard at
  once, the route as a six-phase timeline with countdowns, and a single "next" recommendation
  computed from the data rather than picked at random.
- **Standards** — every published standard in the pipeline with the current best, the gap, a trend
  line, and the source it came from.
- **AFT** — a real Army Fitness Test scorer. Per-event points come from the official score tables,
  not an approximation.
- **Logbook** — record a run, a ruck, or a hang against its standard.
- **Study** — the academic half of Basic. 150 drillable items across 10 blocks (general orders,
  Army Values, Soldier's Creed, phonetic alphabet, Code of Conduct, rank structure, terrain
  features, rifle cycle of function, warrior tasks, graduation requirements), transcribed from the
  manuals. Reading material plus progressive drilling on a Leitner ladder — an item is mastered at
  four correct recalls, spaced 1/2/4/7/14 days apart, and drops back to zero when missed. Covers
  Phase 01 (BCT) and Phase 02 (AIT at Fort Eustis).
- **Academic** — GT score, clearance, credentials, promotion points, degree progress, and the long
  paths (Non-Rated Crewmember, Warrant Officer Flight Training).
- **Field manual** — the preparation, load-carriage, session, and recovery guidance from the
  sources, plus an explicit list of what the research could *not* confirm.

## Where the numbers come from

Every standard in `src/lib/data/standards.js` carries a `source` key. The primary sources are:

| Source | Used for |
|---|---|
| [Army Fitness Test score tables](https://www.army.mil/aft/), eff. 1 JUN 25 | All AFT scoring, age band 17–21 |
| [160th SOAR Enlisted Combat Skills PT Prep Program v3.1](https://go160thsoar.com/wp-content/uploads/2024/11/HPW-Green-Platoon-PREP-v3.1.pdf) | 4-mile run / 4-mile ruck / 8-mile ruck benchmarks, warm-up, circuit, recovery |
| [160th SOAR Combat Skills Train-Up Program](https://home.army.mil/campbell/3715/7971/0449/160th_SOAR_Combat_Skills_Train-Up_Program.pdf) | Course PT events, pace standards, progression and foot-care rules |
| [USASOC ARSOF History — Enlisted 'Green Platoon'](https://arsof-history.org/articles/19sept_enlisted_green_platoon_page_1.html) | Course structure, graded road marches, attrition figures |
| [1-507th PIR Basic Airborne Course](https://www.benning.army.mil/Infantry/ARTB/1-507th/Airborne/Entrance-Req.html) | Flexed arm hang, 80-inch reach, 3-mile run gate |
| [go160thsoar.com enlisted requirements](https://go160thsoar.com/enlisted/) | GT 100, PULHES, clearance, authorized MOS list |
| [TRADOC Pam 600-4, The Soldier's Green Book](https://adminpubs.tradoc.army.mil/pamphlets/TP600-4.pdf), 26 AUG 25 | General orders, creed, values, phonetic alphabet, Code of Conduct, ranks, warrior tasks, BCT graduation requirements |
| [TC 3-25.26, Map Reading and Land Navigation](https://www.armywriter.com/board/references/TC3-25x26-Part1.pdf) | The ten terrain features and their contour signatures |
| [TC 3-22.9, Rifle and Carbine](https://www.everydaymarksman.co/resources/us-army-tc-3-22-9/) | The eight-phase cycle of function |

The full research — including source credibility ranking and the claims that did **not** survive
verification — lives in the wiki-master vault under the `Night Stalker Pipeline` MOC.

## What it deliberately does not claim

Four figures could not be pinned to a primary source, and the app marks them rather than guessing:

1. **15G AIT course length and ASVAB line score.** Every source stating them was an unmaintained
   MOS-mirror site. Ask a recruiter or check ATRRS.
2. **The 12-mile ruck standard.** USASOC confirms the distance is graded; no load or time is
   published. The 3:00:00 target in the app is the documented 15:00/mile pace carried to 12 miles,
   and is flagged `UNVERIFIED` in the interface.
3. **A swim event in Green Platoon.** Widely repeated, unsupported by any primary source. The
   confirmed water event is the two-day Dunker course, and it comes *after* Green Platoon.
4. **The FAA A&P pathway for 15G.** Army COOL blocked capture, live and archived.

Two numbers the app corrects, because the primary sources disagree with the internet:

- **GT score is 100**, per the regiment's own enlisted page — not the 110 commonly cited. (110 is
  the Warrant Officer Flight Training floor, which is a different gate.)
- **Green Platoon graduates about 60%** of those who report, per USASOC working from unit data —
  not the "70–80% failure rate" that circulates on secondary sites.
- **The manual recruits carry is the Soldier's *Green* Book**, renamed from *Blue Book*; the current
  edition is 26 August 2025. Most freely-available "Blue Book" PDFs are the **June 2017** edition.
- **The general orders read "perform all my duties" and "commander of relief."** Study sites print
  "all of my duties" and "commander of the relief" about as often, and neither is what the pamphlet
  says. The current Soldier's Creed also includes "I am a guardian of freedom and the American way
  of life," which many reproductions drop. The test suite pins all three.

## A note on when this is usable

Phones are restricted during Basic Combat Training. This is a tool for **before shipping** and for
the gates after it — and for family, who can read the same standards and know what is actually being
asked.
