# Overnight gameplay batch v2 — owner review

The standard day still ends after Campanology. The prefect encounter, seventh lesson and SHORT WAY self-sighting are playable opt-ins. All changes are local and ready for review.

## Play

Run `python3 -m http.server 8090` from the repository root. These links use the project's usual port. Verification ran on a separate localhost server and in isolated headless Chrome profiles.

| Mode | Link | What to try |
| --- | --- | --- |
| Standard six-class day | [School Day](http://localhost:8090/?level=4&mode=day) | Finish the day in G-301, retry a lesson or use Restart Day. |
| Untimed school | [Explore](http://localhost:8090/?level=4&mode=explore) | Follow the ordinary school routes, including both tower approaches. |
| Fastest prefect review | [Prefect practice](http://localhost:8090/?level=4&mode=practice&experiment=prefect) | Start in the Bell Chamber at 17:45. Use `E` to take the Hall Pass, lift the North Link latch or open an ordinary door. Follow the signs to C-104. |
| Full experiment | [Seven-class trial](http://localhost:8090/?level=4&mode=day&experiment=conduct) | Attend the six existing lessons. Start Institutional Conduct from the Bell Chamber. Retry keeps those six attendances. |
| Self-sighting | [SHORT WAY experiment](http://localhost:8090/?level=4&mode=explore&experiment=self-sighting) | In the Great Hall stand near X=72, Z=35, where the lines out of the two SHORT WAY mouths meet. Look into each mouth and move or jump slightly. |
| Portal fixture | [Standalone SHORT WAY](http://localhost:8090/tests/short-way/) | Cross either way and turn back at different depths. |

Use WASD to walk, mouse or arrow keys to look, Space to jump, Escape to pause and R to retry. Use **Restart Day** to return to Mathematics.

## Prefect and Institutional Conduct

The Bell Chamber's staffed-route notice sits above a physical pass rack on the masonry mullion. The shortcut descends to the existing East Range portal, follows the upper corridor, then goes through the latched North Link to History Studies. The longer public route follows the tower stairs, west cloister and Reception stair into Court Schools. The prefect is stationed beside the North Link threshold. Inspection requires crossing the opening at the correct elevation. Retreating one metre rearms it. The pass stays with the player for that attempt. After Retry, the slip returns to its rack and the latch closes.

[Opening announcement](references/overnight-batch-2026-12-08/conduct-announcement.jpg) · [Pass rack](references/overnight-batch-2026-12-08/conduct-pass-issue.jpg) · [Prefect and restriction notice](references/overnight-batch-2026-12-08/conduct-restricted-approach.jpg) · [Pass inspected](references/overnight-batch-2026-12-08/conduct-pass-inspection.jpg) · [Public route at Reception](references/overnight-batch-2026-12-08/conduct-public-reception.jpg) · [Detention result](references/overnight-batch-2026-12-08/conduct-no-pass-late.jpg) · [Seven attendances](references/overnight-batch-2026-12-08/conduct-day-complete.jpg)

[Public-route recording](/tmp/lfc-overnight-v2/review/public.mp4) · [Pass-route recording](/tmp/lfc-overnight-v2/review/pass.mp4) · [No-pass recording](/tmp/lfc-overnight-v2/review/no-pass.mp4). Each is an uncut capture from the same practice checkpoint to arrival or failure, using held movement keys and ordinary door interactions. The automated harness steers the first-person view toward waypoints. The footage is a guided route demonstration.

| Practice route | Measured active walking time including interactions | Distance | Instant debit | Result | Worst frame interval |
| --- | ---: | ---: | ---: | --- | ---: |
| Public route via Reception | 23.51 s | 138.91 m | 0 | Arrived with 18.49 s left | 33.4 ms |
| Hall Pass via North Link | 10.65 s | 82.42 m | 4 school min | Arrived with 27.35 s left | 50.1 ms |
| Restricted route without a pass | 5.96 s to crossing | 58.98 m | 60 school min | Immediately late and retryable | 33.4 ms |
| Public route with wrong turn toward the East Range | 28.53 s | 169.73 m | 0 | Arrived with 13.47 s left | 33.3 ms |
| Pass route with two reversals past the rearm distance | 13.52 s | 87.84 m | 12 school min total | Arrived with 16.48 s left | 50.0 ms |

No route sampled a loading hold. Each second of active control advances one minute at the existing 60× clock rate. From the real post-Campanology checkpoint, the seven-class walkthrough also finished the pass route in 10.57 active seconds plus the four-second debit. Arrival was validated against room ID `EC-F-02` and the existing C-104 arrival volume. The experimental 17:45–18:27 window gives the measured public wrong turn about 13.5 seconds of margin. Unfamiliar-player timing remains untested. The existing six lesson schedules, checkpoints and attendance rules were verified with the experiment disabled.

## SHORT WAY self-sighting

The established seven-metre passage already renders Hall → passage → Hall, applying the reciprocal 90° mouth transforms. Near the intersection of the mouth centre lines, those views expose the player's world position through the opposite arch. The optional low-detail uniform uses the real player position, height, yaw and velocity. A narrowly scoped render callback attaches it for that second-hop Hall pass only and removes it immediately after the draw. Tests checked both mouths, jumping, the ordinary first-person view and both Great Hall balcony views. Hall unload, walked re-entry and restart passed.

[North-facing view](references/overnight-batch-2026-12-08/self-visible-0.jpg) · [Matched control](references/overnight-batch-2026-12-08/self-control-0.jpg) · [East-facing view](references/overnight-batch-2026-12-08/self-visible-1.jpg) · [Jump](references/overnight-batch-2026-12-08/self-airborne.jpg)

In a fixed 1920×1080 view, 90 frames per condition used six scene passes in both cases. Median CPU render submission was 8.4 ms in each condition, and p95 was 8.8 ms. The proxy added 17 draw calls and 328 triangles to the measured frame. Worst render-start interval was 18.8 ms without the proxy and 18.2 ms with it. The figure is small at the far doorway and visible in a narrow alignment. The paired view shows how to find it.

## Startup and integration

| Page | Cold transfer | Warm transfer | Cold ready |
| --- | ---: | ---: | ---: |
| Standard day, before | 8,879,433 B | 600 B | 269 ms |
| Standard day, after | 8,385,234 B | 600 B | 272 ms |
| Experimental seventh lesson | 8,395,298 B | 900 B | 272 ms |
| Exploration with self-sighting | 8,388,393 B | 600 B | 269 ms |

The regular day is 3,374 B under the 8 MiB target. The experimental day is 6,690 B over it with its explicit opt-in JS and data. Its 80,736 B set of prefect, rack, slip and latch models streams with the encounter in lesson seven, or loads immediately when practice begins inside the tower. The self-sighting page is 215 B under the target and fetches a 2,859 B module. The standard day requests neither optional module and initially activates Gatehouse and West Cloister. Lossless recompression of two existing textures saved 500,240 B in the chair and display-shelves GLBs. PNG scanlines and metadata, geometry and non-PNG data were verified identical. Transfer figures include local HTTP overhead and are machine- and server-specific.

| Verification | Result |
| --- | --- |
| Shared Node and focused tests | 171 shared passing, plus 5 prefect, clock and optional-schedule tests and 6 standalone portal tests. |
| Shared isolated Chrome | 139 passing, including Bell Chamber checkpoint support, notice visibility, existing tower and balcony portal crossings, both balcony fall behaviours, room arrival and streaming. |
| Standalone SHORT WAY Chrome | Four groups passed after the harness waited for the pointer-lock event to finish, with 40 crossings. Compositor presentation intervals were p95 18.0 ms and max 18.7 ms. |
| Standard day | All six arrivals, Applied Maintenance and Campanology retries, Restart Day, and unflagged untimed exploration. Worst sampled animation-frame interval 66.7 ms, p95 16.8 ms, zero loading holds, peak eight active areas. [Six attendances](references/overnight-batch-2026-12-08/six-class-day-complete.jpg) |
| Experimental day | All seven arrivals in one persistent World, immediate no-pass failure followed by a seventh-leg retry, then Restart Day. Worst sampled interval 66.8 ms across the day, 16.8 ms during the seventh-leg pass attempt, zero loading holds, peak nine active areas. |
| Tower routes | 32.43 s and 192.67 m through the court, 22.71 s and 135.15 m through the upper doorway. Both walked in reverse with streamed unload and re-entry. |
| Whole-school audit | All 16 deterministic routes passed. The read-only scan covered ten areas and ten directed portal mouths. It reported 35 high-severity geometry advisories, including previously observed overlaps at the High Teaching gable and Book Passage junction. See the JSON in the evidence archive. |

Reproduce the shared checks with `node tests/movement/run-tests.js`, `node --test tests/movement/prefect-trial.test.mjs`, `node tests/short-way/run-tests.js`, the local [Chrome movement suite](http://localhost:8090/tests/movement/), `CHROME_HEADLESS=1 node tests/short-way/run-chrome.mjs` and `node scripts/audit-school.cjs`. Campaign frame intervals above are callback samples. The standalone fixture result is a compositor trace.

## Corrections and remaining limits

- The initial experimental day reached Campanology but rejected the subsequent departure. The authored 11.04 m and the collision top differed by about 1.8×10⁻¹⁵ m. Checkpoint validation now uses the same stationary floor contact as Player. The Chrome regression exercises the streamed Bell Chamber checkpoint.
- An early practice build opened the Bell Chamber leaf into the starting pocket. The trial checkpoint now opens it clear of the route. The issue rack was fitted to the solid mullion after the louvre obscured its notice in a rendered view.
- One early public-route driver omitted `E` at the tower exit. One retry script checked for the collected slip's removal before the next render. The final walkthroughs use the normal door prompt and wait for a rendered frame.
- Two earlier standalone headless runs timed out at the first north entry after advancing one frame. The fixture harness now waits for the pointer-lock handler to finish clearing input before sending movement. The subsequent official fixture run passed. The shared production portal suite also passed.
- The prefect is stationary. Timing and route discoverability need unfamiliar-player review. Main-game callback spikes reached 66.8 ms in a final campaign run and 100 ms in an earlier run. The legacy geometry advisories were left for separate review.

## Baseline and recovery

The starting checkout was `e64cd4b` on `master`. Both owner-supplied overnight documents were preserved. The older detached stabilization worktree remains untouched. Only its two byte-verified lossless model outputs and the corresponding compressor option were reused. A local reverse point consists of the starting commit, the backed-up untracked documents, a binary-capable implementation diff and a tar of new implementation files, all under `/tmp/lfc-overnight-v2`. The [evidence archive](/tmp/lfc-overnight-v2/overnight-batch-evidence.zip) contains the recordings, audit, measurements and screenshots.
