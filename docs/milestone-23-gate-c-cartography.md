# LateForClass — Milestone 23, Gate C: Cartography as the Fourth Class

Status: **Approved design for implementation and owner gameplay review; not yet accepted as completed.**
Prepared: 1 December 2026
Source baseline: Milestone 23 Gate B route survey on committed `430fb45`, `docs/milestone-23-gate-b-wayfinding.md` (runtime evidence, lines 78–142). The first three-class day, clock, HUD and Upper Schools Gate A architecture are frozen.

## 1. Goal and design rationale

Add a fourth consecutive lesson to the **same persistent school day**, beginning at the existing post-English-Composition Room 14 departure and ending inside upstairs **Cartography U2**. The objective is to make stair choice, upper-floor orientation, and familiarity with the connected school consequential, without adding a new wing, a hazard, or a special navigation system.

Cartography is preferable to Writing for this trial: it gives a clear upper-floor destination, the public Great Stair is the quicker measured choice, and the indirect descent/recovery is a significant but recoverable mistake. Do not deliberately mislead the player through incorrect signage; the building should be confusing because of its layout and history, not because a sign is physically wrong.

## 2. The approved timetable

| Lesson | Room | Starts | Lesson finishes / next departure | Active travel allowance |
| --- | --- | --- | --- | --- |
| Mathematics | Room 25 | 09:00 | 09:45 | Keep existing 45 seconds |
| Latin | Room 42 | 10:15 | 11:00 | Keep existing 30 seconds |
| English Composition | Room 14 | 11:45 | **12:30** | Keep existing 45 seconds |
| **Cartography** | **Upper Schools U2** | **13:12** | End of four-class trial | **42 seconds (provisional)** |

The game runs school time 60× faster than real active time. Depart Room 14 at school time **12:30** and require entry into Cartography **strictly before 13:12**. The 42-second allowance is the *initial gameplay trial*, subject to the owner's hands-on review; it is not a permanent balancing decree.

**Evidence at the current checkpoint** (scripted movement, no sign-reading or hesitation): Great Stair 31.37 s, Servants' Stair 34.41 s, public-route ground crossover 38.36 s, wrong descent and recovery 40.74 s. These leave respectively 10.63, 7.59, 3.64 and 1.26 seconds at a 42-second bell. The scripted route evidence proves reachability, not unfamiliar-player difficulty. The 40-second alternative would already fail the wrong-descent route and is deliberately *not* selected yet. A 45-second option may be warranted if human attempts reveal avoidable frustration.

## 3. Destination and departure contract

- Read the **canonical** room ID for Cartography from the current checked-out manifest. Gate B's successful arrival reported `upper-cartography`, but use the committed source of truth and validate ownership of that upstairs room at Y approximately 3.24.
- Reuse the exact Room 14 post-English checkpoint, orientation, and door-swing convention. Gate B simulated departure at `(-16.75, 0, 16)`, inside `GH-G-02`, with the ordinary door open (swing +1), because no fourth leg was authored then. Cross-check against current gameplay rather than inventing a new checkpoint.
- Implement the fourth lesson in the **existing data-defined school-day schedule**. Avoid creating a second school-day controller or hardcoding progress in `Game` or `GameUI`.
- Completing English Composition advances to its attended state; the standard 'Go to next class' transition enters the same world at 12:30 from Room 14. The existing dramatic opening announcement identifies **CARTOGRAPHY**, Upper Schools U2, and the 13:12 bell; player control and clock-start rules remain unchanged.
- Successful entrance into the correct upstairs room **strictly before** 13:12 completes Cartography and the four-class day. Entering Writing U1, Master's Records G1, a room directly below U2, or a point at the right horizontal coordinates but the wrong elevation must not count.
- Failure and **Retry Cartography** restore only the Room 14 departure checkpoint, its intended door states, the 12:30 clock and the fourth leg's stall-credit allowance. Mathematics, Latin and English Composition attendance remains achieved.
- **Restart Day** returns to reception, resets the complete timetable and door/session state, and replays all four classes normally.
- Standalone Mathematics, standalone Latin and exploration mode retain their current behavior and URLs.

## 4. Wayfinding defect that must be corrected

Gate B identified a reproducible defect: the `Great Stair public approach` directional board at approximately `(60, 2.7, 86.177)` faces back into the hall; from its readable side, the up/straight arrow points toward a wall rather than the actual stair approach. This is a sign-placement error, not an intentional historical contradiction.

Correct that **one board** using the existing sign authoring and mounting conventions, ensuring its visible face and arrow are both sensible to a player approaching from the public entrance. Verify it does not intersect stair, wall, frame, any nearby board, or player path. Avoid wholesale signage changes. Retain the local signs that make the service staircase discoverable on a later attempt.

## 5. Existing technical and visual invariants

- Preserve the exact first three lesson deadlines and checkpoints, room numbering, player speed, route geometry, doors, collisions, both staircases and their reciprocal connections.
- Continue using the authoritative SchoolClock / GameSession timing and existing measured-stall compensation. Clock time must not advance while an undismissed announcement prevents control, during a legitimate loading hold, or while paused.
- Preserve streaming residency, the revisioned Upper Schools model URL, model-cache sharing and zero uncovered sightline behavior. Do not solve navigation by preloading all areas.
- The new fourth lesson should appear naturally in the timetable's attended/current/next states, and the analog clock, small digital time, accurate remaining countdown and urgency treatments should continue working.
- No jumping gaps, additional rooms, impossible-space behavior, full-HUD redesign, or unrelated visual polish.

## 6. Runtime acceptance tests for Codex

1. From a fresh normal day URL, complete all four classes in sequence **within one World**, with no renderer/model-cache reset at class transitions.
2. Start Cartography from **Room 14** with the expected heading and door state, at exactly 12:30 school time, and verify the 42-second allowance and strict 13:12 deadline boundary.
3. Reach Cartography upstairs via both the Great and Servants' Stairs under normal area streaming; assert actual upstairs room-entry recognition. The scripted measurements are reference values, not hard performance assertions.
4. Verify that U1, G1, and a floor underneath U2 are **not** accepted as Cartography arrivals.
5. Fail Cartography twice, retry the fourth leg twice without losing earlier attendance, then use Restart Day and verify reset to reception.
6. Verify the correct Cartography announcement and timetable state on handoff and retry, with normal/warning/critical countdown behavior, pause/focus and stall compensation.
7. Visually verify the corrected Great Stair sign from both practical approaches, including real first-person views. Ensure arrow direction is meaningful in context.
8. Rerun Node and shared Chrome regressions, standalone challenge URLs, streaming visibility survey and cold-start transfer check; report measurements rather than implying that passing tests prove visual correctness.
9. Record output screenshots of fourth-class start, approach choices, both staircase arrivals, room arrival, retry and four-class completion.

## 7. Known issue outside Gate C scope

The Gate B cold-start harness measured **8,401,820 bytes**, **13,212 bytes above** the nominal 8 MiB target, on the unchanged committed build. Record it as a known budget overage and retest after Gate C. Do **not** quietly enlarge the budget or introduce a risky GLB compression/refactor as part of this gameplay gate. If it materially worsens, report separately for an owner decision.

## 8. Required result and stopping point

Codex implements and debugs the authorized fourth-class gameplay and one verified sign repair, then reports exact code changes, test results, actual playthrough evidence, screenshots and any known limitations. **Stop for owner gameplay acceptance.** Do not begin Gate D, introduce hazards or revise the roadmap/vision. Do not commit or push automatically.

## 9. Implementation and verification

Gate C is implemented and awaiting owner gameplay review. Use [School Day](../index.html?level=4&mode=day) on the local game server.

- The school manifest gives English Composition a 12:30 finish and assigns its existing Room 14 to the next departure. The checkpoint is `(-16.75, 0, 16)`, facing west, with only the ordinary Schoolroom door open at swing +1. The destination is the registered upstairs classroom `upper-cartography` (U2). The existing SchoolDay coordinator supports the four entries and the opening announcement identifies Upper Schools U2.
- GameSession still owns the exact deadline and World still requires the player's full footprint and body to be inside the room. The tests recognize Cartography with feet at Y = 3.24 and reject Writing U1, Master's Records G1 and the same horizontal position at ground level. Arrival at 41.999 seconds succeeds and arrival at 42.000 seconds is late.
- The Great Stair board now sits on the west cheek of the public vestibule. Its face looks into the approach and its left arrow, read facing the board, points along the vestibule toward the stair hall. The sign survey checks its bearing, continuous backing, unobstructed face and door-swing clearance.
- Mathematics, Latin and the journey to English Composition retain their original travel windows. School-day transitions and retries keep the same World, renderer, player and model cache. Two fourth-leg retries restore the 12:30 checkpoint and preserve three attended classes. Restart Day clears attendance, door state and the timetable at reception at 08:15.

### Browser evidence

The traversal runs use fresh Chrome profiles at 1920 × 1080 on Apple M5 Pro with ANGLE Metal. They start at the normal day URL and use keyboard movement and interactions, with camera turns aimed at scripted waypoints. The annex streams in as the player approaches and the fourth leg concludes through the ordinary upstairs room-entry check. Travel times include brief stops to capture screenshots. Distance is horizontal travel measured from Player updates. Frame statistics are browser animation-frame intervals during active gameplay on these runs, and exclude pauses and the separate intentional stall trial.

| Review point | First-person evidence |
| --- | --- |
| Fourth-leg handoff and Room 14 start | [Announcement](references/upper-schools-cartography/cartography-announcement.jpg), [departure at 12:30](references/upper-schools-cartography/cartography-departure.jpg) |
| Countdown and retry | [Warning](references/upper-schools-cartography/cartography-warning.jpg), [critical](references/upper-schools-cartography/cartography-critical.jpg), [retry at 13:12](references/upper-schools-cartography/cartography-retry.jpg) |
| Great Stair board and approach | [From North Teaching](references/upper-schools-cartography/great-stair-vestibule.jpg), [from the hall](references/upper-schools-cartography/great-stair-board-return.jpg), [stair foot](references/upper-schools-cartography/great-stair-choice.jpg), [upper landing](references/upper-schools-cartography/great-stair-upstairs.jpg) |
| Servants' Stair approach and arrival | [Service flight](references/upper-schools-cartography/service-choice.jpg), [gallery from the west](references/upper-schools-cartography/service-upstairs.jpg) |
| Arrival and completion | [Open U2 doorway](references/upper-schools-cartography/cartography-open-door.jpg), [all four classes attended](references/upper-schools-cartography/public-day-complete.jpg) |

### Runtime results

| Journey | Active time | Distance | Time left | Max frame interval | Loading holds |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mathematics | 15.47 s | 92.70 m | 29.53 s | 16.8 ms | 0 |
| Latin | 14.38 s | 86.18 m | 15.62 s | 16.8 ms | 0 |
| English Composition | 27.35 s | 163.99 m | 17.65 s | 16.8 ms | 0 |
| Cartography via Great Stair | 32.28 s | 188.98 m | 9.72 s | 16.8 ms | 0 |
| Cartography via Servants’ Stair | 35.21 s | 207.40 m | 6.79 s | 16.8 ms | 0 |

The earlier three rows are from the Great Stair playthrough. Both playthroughs completed all four classes using a single World. On the timed fourth leg, the annex reactivated through ordinary streaming after unloading on the English return. Cartography arrival was recognized at Y = 3.24, and both playthroughs peaked at 7 resident areas and retained 19 model-cache entries. The fourth-leg frame interval was at most 16.8 ms at p95. [Raw measurements](references/upper-schools-cartography/measurements.json)

- **Node** passed all 143 tests. **Shared Chrome** passed all 113 tests, including the live annex stream-and-reload test and the sign geometry survey.
- Both standalone Mathematics routes finished, standalone Latin finished within its existing 30 seconds, and ordinary untimed exploration started and moved from reception.
- A separate Chrome trial checked lock wait, pause and resume, and both fourth-leg retries. With 250 ms left, a deliberately injected 600 ms render stall left 200 ms on the clock after the next frame, and the ordinary deadline then applied.
- The render-based visibility survey found zero uncovered areas at 1,050 sampled viewpoints across the eight streamed areas.
- Both routes fit the provisional 42-second window with scripted navigation. Time spent reading signs and recovering from unfamiliar wrong turns still requires hands-on testing.

### Existing cold-start budget overage

Three standalone cold loads at 25 Mbit/s and 40 ms latency took a median 3.10 seconds to enable Start. Peak startup resource bodies were **8,402,369 bytes**, **13,761 bytes over** the existing 8 MiB target. The Gate B baseline was 8,401,820 bytes on the same harness, a difference of 549 bytes. The GLB transfer total was unchanged at 7,351,912 bytes. The budget and asset-loading policy were kept.
