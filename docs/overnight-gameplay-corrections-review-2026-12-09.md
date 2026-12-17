# Overnight Gameplay Corrections Review

Implemented for owner review on 11 December 2026. The starting checkout was `e64cd4b` with the previous overnight work still present. A binary patch and archive of the pre-existing untracked files are in `/tmp/lfc-corrections/`. The detached stabilization checkout at `40ae792` was left in place.

## Open the reviewed build

Serve the repository using `python3 -m http.server 8090`.

| Review | URL |
| --- | --- |
| Standard six-class day | [Play the school day](http://localhost:8090/?level=4&mode=day) |
| Institutional Conduct after Campanology | [Play the experimental day](http://localhost:8090/?level=4&mode=day&experiment=conduct) |
| Prefect and Hall Pass in the Bell Chamber | [Start practice](http://localhost:8090/?level=4&mode=practice&experiment=prefect) |
| First Court courtyard | [Explore First Court](http://localhost:8090/?level=4&mode=explore) |
| SHORT WAY gait | [Explore with self-sighting](http://localhost:8090/?level=4&mode=explore&experiment=self-sighting) |

## Courtyard floor

The south flagged walk had three reproduced drop points with the West Cloister already resident. Its rendered flagstones extended to Z=2.96, but the invisible quadrangle box stopped at Z=4.00 and put its top at Y=−0.23. The flags had a top at Y=−0.195. A separate east-walk box and the tower-side support covered only portions of the paved area. I replaced those three boxes with supports matching the flags, raised lawn and four stone curbs emitted by the existing exterior builder. The flagstone support spans X=5.12–25.08 and Z=2.96–31.12. The lawn top is Y=−0.121 and curb tops are Y=−0.101. The visible meshes and the deliberate Hall balcony drop stayed in place. [School manifest](../assets/schools/first-court.json) · [Exterior builder](../scripts/build_first_court_exterior.py)

| South paving probe | Feet Y before | Feet Y after |
| --- | ---: | ---: |
| West, X=6.25, Z≈3.50 | −1.662 m, falling | −0.195 m |
| Centre, X=14.00, Z≈3.50 | −1.711 m, falling | −0.195 m |
| East, X=23.65, Z≈3.51 | −1.653 m, falling | −0.195 m |

To reproduce, walk from Reception through the cloister opening at X=5.06, Z=30.00. Walk south inside the courtyard, line up at Z=4.55 on the relevant lane, then hold forward toward Z=3.50. Each matched Chrome comparison used the same visible assets, production keyboard movement and the old or new floor definitions. The new automated sweep covers the three probes, the perimeter walks, a diagonal across the lawn, backward walking, jump landing, and the cloister opening in both directions. The focused test was red before the repair. A cold exploration run also crossed the tower threshold and first flight, retreated into Scholars’ Passage until West Cloister unloaded, and returned across the repaired strip at Y=−0.195. That 453 m run recorded zero loading holds, a 16.8 ms p95 frame callback interval and a 50.1 ms maximum. The sweep covers the First Court quadrangle and its approaches. [Sweep](../tests/movement/test-first-court.js)

- Player view from the south-west probe, looking back toward the tower. [Before](references/overnight-gameplay-corrections-2026-12-09/court-traversal-before.jpg) · [After](references/overnight-gameplay-corrections-2026-12-09/court-traversal-after.jpg)
- Collision outlines at the south-west probe. [Before](references/overnight-gameplay-corrections-2026-12-09/court-support-before.jpg) · [After](references/overnight-gameplay-corrections-2026-12-09/court-support-after.jpg)

## Prefect and Institutional Conduct

Crossing the North Link gate opens a focused dialogue and suspends movement, physics and the authoritative school clock. Enter, Space and click activate the visible response. Escape leaves the dialogue open. Presenting a collected pass allows passage with zero school-time debit. A refusal puts the pupil back on the side they entered, grounded and looking at that side’s warning notice. Time resumes when normal play access returns. Both sides were tested, including a jumped repeat attempt and backtracking with a pass. An early rendered check caught the south notice above the ceiling, so its mount and return aim moved alongside the gate. [North refusal](references/overnight-gameplay-corrections-2026-12-09/north-refusal-dialogue.jpg) · [North return](references/overnight-gameplay-corrections-2026-12-09/north-return.jpg) · [South return](references/overnight-gameplay-corrections-2026-12-09/south-return.jpg) · [Presenting the pass](references/overnight-gameplay-corrections-2026-12-09/present-hall-pass.jpg)

The first attempt still starts inside the Bell Chamber facing the exit at 17:45. A late retry keeps the six attendances, resets the latch and clock, and aims at the Hall Pass rack from the same grounded checkpoint. The pass remains on the rack until the player presses E. In the full run, I let the clock reach 19:10 after a refusal, retried, collected the pass and entered C-104. Restart Day returned to Reception with only Mathematics active. [Late retry](references/overnight-gameplay-corrections-2026-12-09/late-retry.jpg) · [Seven lessons attended](references/overnight-gameplay-corrections-2026-12-09/conduct-complete.jpg)

I chose **19:10**, giving **85 active seconds** and about 49 seconds of margin on the longest tested recovery. These are scripted walks with assisted aiming and production movement. Unfamiliar-player pacing remains for playtesting.

| Practice route | Active seconds | Margin at 85 s |
| --- | ---: | ---: |
| Collect pass and take the North Link | 10.6 | 74.4 |
| Show pass, reverse through the gate and cross again | 14.4 | 70.6 |
| Public tower stairs via Reception | 23.8 | 61.2 |
| Public route with a wrong turn toward the north cloister | 28.4 | 56.6 |
| Public route, refuse from the south, return to C-104 | 30.6 | 54.4 |
| Two north refusals, return through the tower and use the public route with a wrong turn | 36.3 | 48.7 |

For the long recovery, descend from the Bell Chamber to the upper tower doorway. Cross into East Range, follow the North Link down, open the gate, and accept refusal. Repeat once with a jump. Backtrack through the upper tower doorway, descend to the courtyard and go via Reception to the ground stair for C-104. At the north end of the cloister, briefly take the east turn before backtracking south toward Reception.

## SHORT WAY self-sighting

Walk to the crossing of the existing hall sightlines around X=72, Z=35. Face the north SHORT WAY arch, advance a few steps and stop. Back up and jump for the other poses. The second view works by facing the east arch from the same vicinity. Hip pivots swing the existing shoes and legs using actual player displacement. Idle settles into a standing pose. A jump tucks both legs. Browser checks covered both real portal views, backward gait, scoped visibility, Hall unloading and re-entry, and restart. [Idle](references/overnight-gameplay-corrections-2026-12-09/short-way-idle.jpg) · [Walking](references/overnight-gameplay-corrections-2026-12-09/short-way-walking.jpg) · [Jumping](references/overnight-gameplay-corrections-2026-12-09/short-way-airborne.jpg) · [Idle detail](references/overnight-gameplay-corrections-2026-12-09/short-way-idle-detail.jpg) · [Walking detail](references/overnight-gameplay-corrections-2026-12-09/short-way-walking-detail.jpg)

At the recorded Hall alignment, the existing figure still costs 17 draw calls and 328 triangles per frame with six portal passes in both samples. In 90 frames per setting at 1920×1080, median CPU render submission was 8.1 ms with the proxy disabled and 8.2 ms enabled. Maximum frame callback intervals were 18.6 and 18.7 ms respectively. The sample measures Chrome callbacks and submission time on one Mac. It does not estimate hardware display presentation latency.

## Regression and resource results

| Run | Verified result |
| --- | --- |
| Shared Node movement, school and geometry tests | 172 passed |
| Prefect Node tests | 5 passed |
| Shared isolated headless Chrome tests | 140 passed, including both Great Hall balconies, the deliberate drop, protective railing, and streamed portal views |
| Standalone SHORT WAY fixture | 6 Node and 4 Chrome checks passed |
| Standard complete keyboard day | Six classes, Maintenance and Campanology retries, Restart Day. Zero loading holds, 16.7–16.8 ms p95 and 66.7 ms maximum callback gap over the completed legs. [Day Complete](references/overnight-gameplay-corrections-2026-12-09/six-class-complete.jpg) |
| Experimental complete keyboard day | Seven classes, refusal, true timeout, rack-facing retry and Restart Day. Zero loading holds, 16.7–16.8 ms p95 and 83.4 ms maximum over the completed legs. |
| Hall Pass practice | Both gate approaches, all responses, repeated restriction, alternate public completion and real room arrival. Zero loading holds. |

The first full shared Chrome run caught the south sign sightline. The corrected run passed 140 checks. In an earlier focused run Enter did not activate the native button in headless Chrome. Explicit Enter and Space handling passed the follow-up keyboard runs. Two early practice captures recorded 850–867 ms callback gaps. The repeated instrumented practice runs recorded at most 50.1 ms outside capture windows and 16.8 ms within those windows. The earlier gaps did not recur and their cause remains unverified.

| Entry | Cold transfer | Warm transfer | Cold delta from previous batch |
| --- | ---: | ---: | ---: |
| Standard day | 8,388,190 B | 600 B | +2,956 B |
| Conduct day | 8,398,603 B | 900 B | +3,305 B |
| Self-sighting | 8,392,864 B | 600 B | +4,471 B |

Cold transfer includes localhost response overhead. The standard day is 418 B below 8 MiB. Conduct is 9,995 B above and self-sighting is 4,256 B above. All three booted with Gatehouse and West Cloister resident and 7,098,292 B of startup models. The existing 80,736 B prefect model streams with the encounter. No new runtime models were added. The new collision boxes match the existing paving asset. The standard day peaked at eight active areas and 29 cached model templates. Conduct peaked at nine and 30 respectively.

Verification used a separate localhost server and isolated Chrome profiles. The authored route, fall and portal regression cases run through `node tests/movement/run-tests.js`, `node --test tests/movement/prefect-trial.test.mjs`, `node tests/short-way/run-tests.js`, `/tests/movement/`, and `CHROME_HEADLESS=1 node tests/short-way/run-chrome.mjs`. Raw browser measurements and pre-repair snapshots are in `/tmp/lfc-corrections/`. Initial play by an unfamiliar pupil and performance on other machines remain unmeasured.
