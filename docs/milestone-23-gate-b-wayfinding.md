# LateForClass — Milestone 23, Gate B: Vertical Wayfinding and Route Validation

Status: Design approved for a bounded runtime validation task; Gate C not yet approved.
Prepared: 1 December 2026
Owner decisions: Gate A architecture and visual repairs accepted; changes committed and pushed. The three-class school day is the frozen gameplay baseline.

## Purpose

Determine whether the Upper Schools' two staircases and two entries produce *meaningful, learnable decisions* before scheduling a fourth class. This is not a construction milestone, another visual-polish pass, or permission to add a new lesson.

The desired experience is: after English Composition (Room 14), the player can navigate into the annex to reach an upper classroom and, with increasing familiarity, make an informed decision between the obvious public route and the less obvious lower service route. The building must remain stable and geographically coherent. The right stair should depend on origin and destination, not on a secret teleporter or a misleading sign that is simply false.

## Grounded current-world facts

- Existing day: Mathematics, Room 25, 09:00; Latin, Room 42, 10:15; English Composition, Room 14, 11:45. Preserve all deadlines, spawn points, attendance and retry behavior.
- Upper Schools is connected to North Teaching via the language lobby at the former extension wall and to Book-carriers' Passage through Lower Stores.
- Upper Schools public hall connects to the Great Stair; a separate enclosed Servants' Stair connects the lower/ground level with the opposite end of the upper gallery.
- Upper gallery floor is approximately Y=3.24, with a railing at its exposed edge.
- Existing annex room labels: G1 Master's Records, U1 Writing, U2 Cartography. Their canonical **room IDs** must be read from the committed current manifest; do not assume a label is an ID.
- Streaming model-cache URL revision is intentional, as are the recently repaired single-surface wall, threshold, and stair finishes. Do not undo them.

## Proposed fourth-class direction (not yet Gate C authorization)

**Primary candidate:** Cartography in U2, subject to empirical route testing. Cartography has a stronger architectural identity and gives the player a reason to understand the upper gallery. **Comparator:** Writing in U1. Do not assume either room makes one staircase preferable until measured from the actual preceding-class checkpoint.

**Provisional timetable concept, not binding:** English Composition finishes at 12:30; fourth class begins at 13:15, implying a 45-second active leg at 60×. This is an initial comparison only, not an approved deadline. If every sensible route is comfortably under the limit, a shorter leg or a different destination may be more interesting. If the fastest route approaches/exceeds it, increase the allowance. Avoid changing existing lesson durations or rescaling the whole day.

**Departure:** the verified English Composition Room 14 checkpoint/door state as used for a hypothetical fourth leg. Do not start from reception, the annex doorway, the gallery or a test teleport. For route measurement only, it is permissible to initialize the player at the exact established Room 14 departure position using an isolated test harness; this is not gameplay implementation.

## Gate B route matrix

Measure with the real Player controller, actual obstacles/door interaction, live streaming from normal resident areas, and no speed boosts. Capture intermediate checkpoints and total active travel time from the same Room 14 start to each room's actual arrival bounds.

| ID | Destination | Intended route | What this tests |
| --- | --- | --- | --- |
| C-P | Cartography U2 | North Teaching -> main annex entrance -> Great Stair -> upper gallery | Obvious public approach |
| C-S | Cartography U2 | Book-carriers' Passage -> Lower Stores -> Servants' Stair -> upper gallery | Less obvious service route |
| W-P | Writing U1 | North Teaching -> Great Stair | Comparison destination / staircase bias |
| W-S | Writing U1 | Book-carriers' Passage -> Servants' Stair | Comparison destination / staircase bias |
| C-R | Cartography U2 | Reach the wrong level or wrong stair, recognize the mistake, recover using built connections | Cost of a consequential mistake |
| C-X | Cartography U2 | Take public entrance, deliberately use ground cross-passage to the other stair | Tests whether stairs are genuinely non-equivalent |

At least one valid full reverse path from each upper destination back to the existing school must be demonstrated, without a navigation reset. Record time to identify each landing and sign; a route's total travel distance alone is not evidence of good wayfinding.

## Evaluation criteria

1. **Meaningful choice:** Public and service choices have distinguishable approach, visibility and travel costs. Neither should be a mere cosmetic duplicate. A useful difference may depend on which upper room is targeted; there is no requirement to make the secret route universally faster.
2. **Learnability:** An unfamiliar player should be able to infer the two stair systems from landmark architecture and signage after exploration, without a magical navigation arrow or relying entirely on memorized coordinates.
3. **Fair recovery:** A wrong stair or lower passage can cost time, but must not trap the player or require a reset. The route cannot depend on exploiting jump physics.
4. **Timetable stakes:** Before approving Gate C, identify which room and bell time leave a viable direct route while making major detours costly. Provide both script-measured times and explicit human-play uncertainty; don't confuse them.
5. **Integration:** The first three lessons, 30-second standalone Latin, pause/retry, clock stall protection, model cache, sightline residency and stable resources remain unchanged.
6. **Visual reliability:** Check stairs, turns, room door signs and both exits with normal resident-area streaming, not an all-areas-preloaded shortcut. Report any newly observed geometry/surface error rather than hiding it.

## Authorized implementation / runtime work

Codex may create a narrow **test-only route measurement harness or diagnostic instrumentation**, add targeted automated regressions where necessary, and fix only runtime defects that prevent valid measurements (report before broadening scope). Run instrumented routes and collect screenshots, durations, loading holds, and exact destination room IDs. No product gameplay changes are authorized at Gate B.

## Gate B evidence to return

- Committed HEAD identifier; verify `git status` is clean before instrumentation.
- Table for every route above: length, elapsed **active** seconds, stair used, doors opened, decisive turn, stall/loading holds, and completed arrival validity.
- Screenshots from the Room 14 starting viewpoint, both approach forks, lower entry, each stair foot and head, gallery fork, both upper-room doors, and representative wrong-turn recovery.
- Assessment whether U1 or U2 produces the more interesting *fourth* class, with concrete timing rationale and two alternative deadline suggestions.
- Node/Chrome tests changed and run, any new defects, performance and streaming regressions; leave tests/instrumentation uncommitted for review.
- Stop for owner review. No fourth class, no UI redesign, no new geometry, no Git commit or push.

## Approval sequence

- Gate A: Accepted, committed and pushed by product owner.
- **Gate B: Route measurement and wayfinding validation (this task).**
- Gate C: Separately approve specific fourth-class identity, room, departure, end time and retry/arrival rules *after* reading Gate B timings and playing the routes.
- Gate D: Optional recoverable physical hazard, strictly later.

## Source note

Based on the committed Milestone 23 implementation record at `docs/milestone-23-vertical-navigation.md` (as inspected 1 December 2026) and the established three-class schedule. GitHub's plain raw manifest view may lag current commits, so runtime test setup must use the checked-out, committed files as the source of exact IDs and dimensions.

## Runtime findings for review

**Build.** All measurements used committed HEAD `430fb45`. The tracked worktree matched HEAD before instrumentation. This Gate B design file was already present as an untracked document. Game files, geometry, timetable and assets remain at the committed versions.

**Method.** Each forward run used a fresh Chrome navigation and started with only Gatehouse and West Cloister resident. The manifest has no authored post-English checkpoint. The test used the existing Room 14 regression position at `(-16.75, 0, 16)`, grounded inside `GH-G-02` and facing the ordinary exit. The door started open with swing `+1`, matching an arrival through the west approach. A temporary untimed test session supplied the target room ID and used the ordinary room-entry result. The normal movement and collision loop drove the player at the configured speed, using steering waypoints and the same door operation as the game. The stopwatch ran from departure to the frame that accepted room entry and excludes inactive intervals. Turns, steering and opening the destination door are included. Scripted routes do not include time spent reading, choosing or hesitating. Photographs were taken on a separate live walkthrough. [Per-frame-derived totals and waypoint splits](references/upper-schools-wayfinding/routes.json)

### Complete route matrix

Distances are measured horizontal path lengths, with 3D displacement totals in parentheses. Every arrival was confirmed by the normal room lookup on the upper floor at Y 3.24. The only door opened during the timed leg was the destination leaf.

| ID | Active time | Distance, m | Stair and decisive choice | Door opened | Arrival | Loading holds / lost control | Longest frame |
| --- | ---: | ---: | --- | --- | --- | ---: | ---: |
| C-P | 31.37 s | 188.19 (190.10) | Public vestibule, Great Stair, short east turn | Cartography | `upper-cartography` | 0 / 0 ms | 16.8 ms |
| C-S | 34.41 s | 206.40 (209.36) | Carriers’ fork, Lower Stores, Servants’ Stair, full east gallery crossing | Cartography | `upper-cartography` | 0 / 0 ms | 16.8 ms |
| W-P | 33.52 s | 201.09 (202.99) | Public vestibule, Great Stair, west along the gallery | Writing | `upper-writing` | 0 / 0 ms | 16.8 ms |
| W-S | 31.27 s | 187.59 (190.55) | Carriers’ fork, Lower Stores, Servants’ Stair, short east turn | Writing | `upper-writing` | 0 / 0 ms | 16.8 ms |
| C-R | 40.74 s | 244.39 (247.36) | Public vestibule, west ground crossover, wrong descent to Lower Stores, reverse up Servants’ Stair | Cartography | `upper-cartography` | 0 / 0 ms | 16.8 ms |
| C-X | 38.36 s | 230.09 (232.00) | Public vestibule, west ground crossover, Servants’ Stair directly up | Cartography | `upper-cartography` | 0 / 0 ms | 16.8 ms |

**Reverse traversal.** After the U2 result, the same player and World returned through the still-open Cartography door, down the Servants’ Stair and through Lower Stores and Book-carriers’ Passage to the East Range at approximately `(40, 0, 35)`. That took **18.61 s and 111.60 m**. The reverse from U1 crossed the gallery, descended the Great Stair and left through North Teaching to the same endpoint in **17.84 s and 107.00 m**. Both resumed exploration with pointer lock at the arrival point. There was no position or World reset, no new door interaction and no loading hold.

### Wayfinding observations

| Cue or decision | Scripted first approach |
| --- | --- |
| Library Court entry turn | 17.3 s on all routes |
| Public vs Carriers’ choice by Book Office | About 19.0 s at the photographed board viewpoint |
| Carriers’ branch mouth and Lower Stores sign | 19.6 s at the turn and about 21.4 s at the pictured Lower Stores approach |
| Upper Schools board and Great Stair | About 27.0 s at the public-board viewpoint, 29.1 s at the stair foot and 30.5 s at the upper landing |
| Service tower and floor labels | 27.8 s at the lower stair foot, 28.6 s at the ground landing and 30.1 s at the upper landing |
| Ground crossover and wrong-level recovery | 32.6 s at the Servants’ ground landing, 33.8 s at the lower turnaround and 36.4 s at the upper landing in C-R |
| Room sign and opening position | C-P 31.1 s, C-S 34.1 s, W-P 33.2 s, W-S 31.0 s, C-X 38.0 s and C-R 40.4 s |

Landing and door times use movement splits. The approximate sign-view times interpolate only along the traversed straight segments. They establish when a cue becomes available at a demonstrated viewpoint. No unfamiliar-player sign recognition times were measured.

- **Reproducible sign placement defect.** The `Great Stair public approach` board sits on the south wall at `(60, 2.7, 86.177)`, facing into the hall. New arrivals looking forward do not see its face. Looking back to read it puts the straight-ahead arrow against the south wall while the staircase is behind the viewer. The open staircase itself remains a clear landmark. The board stayed in place during this measurement gate. [Sign from its readable side](references/upper-schools-wayfinding/great-board-return.jpg) · [Approaching the stair](references/upper-schools-wayfinding/great-foot.jpg)
- **Service route cues are local.** The Book Office board differentiates North Schools and Carriers’ Entrance but does not list U1/U2. The Lower Stores sign and “UP TO G & U” establish the service route’s purpose once the player has taken the branch. The gallery and room labels identify the final floor and destination from either stair. This sequence supplies learnable landmarks, with first-visit discoverability still open.
- Both room plaques, the gallery return, entrances and landing signs rendered during a normal streamed walkthrough. No new collision, door, surface or streaming failure was observed on the measured routes.

### Route choice and deadline comparison

U2 is the stronger Gate C candidate. The Great Stair wins by **3.04 s** for Cartography, while the Servants’ Stair wins by **2.25 s** for Writing. The two routes trade an earlier entry on the service side for opposite arrivals onto the gallery. For U2, switching from the public entrance to the west stair costs **6.99 s** over the Great Stair. Descending to Lower Stores and recovering adds another **2.38 s**, or **9.36 s** over the direct public route. The wrong turn is recoverable with the existing geometry.

The 45-second comparison permits all four scripted U2 variants. It leaves **13.63 s** on C-P and **4.26 s** on C-R. With a hypothetical 12:30 departure, two alternatives for owner review are:

| Allowance | Bell | Scripted U2 consequence |
| --- | --- | --- |
| 42 s | 13:12 | Leaves 10.63 s direct and 7.59 s via Lower Stores. The wrong-level run has only 1.26 s to spare. |
| 40 s | 13:10 | Leaves 8.63 s direct and 5.59 s via Lower Stores. The switch fits with 1.64 s left, and the wrong-level run misses by 0.74 s. |

42 seconds is the more forgiving alternative to playtest first. The 40-second option makes the wrong descent materially costly. Human recognition and wrong-turn recovery times still need observation before selecting a deadline. No fourth class or bell was installed.

### First-person evidence

- [Room 14 departure](references/upper-schools-wayfinding/room-14-departure.jpg) · [Library Court fork](references/upper-schools-wayfinding/library-fork.jpg) · [Carriers’ approach fork](references/upper-schools-wayfinding/carriers-approach.jpg) · [Lower Stores entry](references/upper-schools-wayfinding/lower-entry.jpg) · [Public entrance](references/upper-schools-wayfinding/public-entrance.jpg)
- [Great Stair foot](references/upper-schools-wayfinding/great-foot.jpg) · [Great Stair head](references/upper-schools-wayfinding/great-head.jpg) · [Servants’ Stair foot](references/upper-schools-wayfinding/servants-foot.jpg) · [Servants’ Stair head](references/upper-schools-wayfinding/servants-head.jpg) · [Gallery fork](references/upper-schools-wayfinding/gallery-fork.jpg)
- [Writing U1](references/upper-schools-wayfinding/writing-door.jpg) · [Cartography U2](references/upper-schools-wayfinding/cartography-door.jpg) · [Ground crossover](references/upper-schools-wayfinding/ground-crossover.jpg) · [Wrong-level recovery](references/upper-schools-wayfinding/wrong-level-return.jpg)

### Regression evidence

**142 Node tests and 112 shared Chrome tests passed.** The live three-class day passed with the original deadlines, both transitions, current-leg retries and Restart Day. It also exercised delayed pointer lock, a forced loading hold and an injected 600 ms renderer stall. The Chrome area-ownership survey found zero uncovered sightlines at 1,050 positions. Each timed route reached its destination with 19 cached model templates. The frame values above measure animation-frame intervals on this run. Temporary route instrumentation did not modify the shipped runtime or add dependencies.

Independent repeat runs returned **33.53 s** for W-P and **34.41 s** for C-S. The repeats differed from their first runs by less than one 16.8 ms frame. Both standalone Mathematics routes and the standalone Latin run passed, arriving at 08:30, 08:34 and 09:58 school time respectively. The standalone Latin run had zero loading holds.

A separate cold-start check using the existing standalone harness measured **8,401,820 bytes peak** and **3.13 s median** to enable Start at 25 Mbit/s with 40 ms latency. The committed build is **13,212 bytes over 8 MiB** by that harness's accounting. This was observed on the unchanged build and remains open.
