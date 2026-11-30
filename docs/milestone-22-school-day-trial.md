# Milestone 22 — School-day trial and timetable interface

**Status** — Gate B implemented and awaiting product-owner gameplay review. The product owner approved the playable two-class trial.

**Preparation ownership:** Game design, technical breakdown, interface mock-up, state transitions and verification criteria were prepared outside the coding agent to minimize implementation-agent token use. Repository-based conclusions are distinguished from unmeasured playtest assumptions.

**Relationship to roadmap:** This is a bounded design proposal for the existing Milestone 22, "Repeated timed journeys — route knowledge as progression." It does not itself authorize implementation or mark Milestone 21 complete. It preserves the approved connected campus and deliberately defers full day persistence, scores, new geography, hazards and impossible architecture.

## Product hypothesis

A connected school becomes more compelling when arriving at one class creates the *starting location* of the next journey. The timetable becomes the structure of play, while players learn routes and improve through unlimited retries of individual journeys. The player should feel increasing urgency, but the interface must not obstruct their ability to see signs, passages and obstacles.

## Proposed playable trial

Use a single existing six-area school and **two linked classes** as the first vertical slice, with an optional third destination considered only after review.

| Lesson | Scheduled start | End of lesson | Start of navigational attempt | Destination |
| --- | --- | --- | --- | --- |
| Mathematics | 09:00 | 09:45 | Existing initial time (08:15 for baseline trial) | Room 25 |
| Latin | 10:15 | TBD (not needed in the two-class trial) | 09:45, after Mathematics ends | Room 42 |

**Important:** The Latin leg above offers **30 school minutes / 30 real seconds at 60×**, but *starts from Room 25*, not the original entrance. It must be measured and tuned based on the new route. The existing independent 09:30–10:00 Latin challenge should remain available for regression and comparisons, unchanged. The 09:45–10:15 figures are a proposed trial, not pre-approved difficulty targets.

When the player enters Room 25 before 09:00, Mathematics succeeds. Show a brief, controllable transition such as "Mathematics — attended · Class ends 09:45"; no simulated 45-minute wait. Retain the same world instance, loaded assets, and stable room identities. Begin the Latin attempt with the player **physically at the end of Mathematics**, ideally inside or just at the classroom threshold as determined by the actual exit and collision geometry. The player must leave the classroom and find Latin. Avoid teleporting to First Court reception or restarting the entire school.

The next attempt's clock begins only after the player explicitly chooses "Go to next class" and resumes control. Do not consume precious class-change time while the result screen or pointer-lock interaction is displayed.

## Retry and state rules to approve before coding

- Failure in Latin retries **only Latin** from the same agreed Mathematics end position and the same 09:45 clock start, without replaying Mathematics.
- Unlimited immediate retries of the active journey; retry is fast, deterministic, and does not rebuild the whole renderer or school.
- An explicit "Restart day" option restarts Mathematics from its original spawn and clock. Do not conflate day reset with class retry.
- Within the trial, preserve the same school topology and room identity throughout. Define whether doors reset on class retry; prefer resetting transient door swings to an authored per-leg state and testing the result. Treat longer-term object and discovery persistence as a future decision.
- Preserve the standalone Mathematics and Latin URL challenge entries unchanged as regression paths.
- A class is successful only after physically entering the correct room strictly before its scheduled start. Do not add points, grades, NPCs, class attendance simulation, or narrative content now.
- If Latin proves impossible or excessively harsh from Room 25, adjust its provisional timetable transparently after measuring the route; don't secretly increase speed or shorten the geometry.

## Clock and timetable experience

### Design principle

The HUD should feel like a school timetable with an urgent clock, **not a control dashboard** or a phone app laid over the scenery. Gameplay remains first-person, and reading signs and landmarks remains central.

### Recommended desktop layout

Use a slender right-hand overlay panel, roughly 240–300 px wide where screen space allows; keep the **3D view full-size underneath** (no camera aspect changes merely for the HUD). On narrower windows, collapse gracefully to a compact corner card. Avoid covering central sightlines and the interaction prompt. Consider an optional compact mode later, but don't let display customization balloon the milestone.

Information hierarchy:

1. **Large school clock**, prominently readable, using the existing authoritative school-clock state.
2. **Time remaining to next bell**, numerically precise to seconds of real play for tight challenges; do not rely only on displayed school minutes.
3. **Active class**: name, room number, start time.
4. **Day timetable**: last class marked attended, active class emphasized, following class visible as context. A simple vertical list is sufficient.

### Escalating urgency

- Normal state: restrained parchment/ink or other institutional palette, not modern neon gaming graphics.
- **Approaching deadline:** stronger accent when remaining time passes below a provisional threshold (for example 10 active seconds), and **critical state** below 5 seconds. Thresholds must be based on actual remaining time, not merely the two-digit school clock. Values are trial defaults, not final tuning.
- Color alone must not indicate danger: show remaining time and an explicit label, e.g. "Bell in 00:08".
- A subtle visual pulse may convey the last few seconds, but no flashing or rapid movement that obstructs navigation. Respect reduced-motion preferences where available.
- Optional quiet clock/bell audio can be investigated later; don't add compulsory one-second ticking in the first implementation. Repeated attempts could make it irritating, and it may distract from environmental audio.
- Pause, load-hold, focus loss, arrival, failure and any engine-stall compensation must update the display from the authoritative clock; never add an independent HUD timer.

## Implementation boundaries

- Existing roles should remain intact: `Game` coordinates, `GameSession` owns active challenge state, `SchoolClock` owns simulated time, `GameUI` renders state, `World` persists school areas. A small day/lesson progression owner may be justified; avoid placing all progression logic into `GameUI` or `Game.js`.
- A data-defined list of lessons should reference stable room identifiers and existing school assets. Do not duplicate the full `first-court.json` manifest for each lesson.
- Do not rebuild the `World`, GLB cache, renderer, or lighting infrastructure when transitioning between lessons.
- An explicit transition API should separate **start next lesson**, **retry current journey**, and **restart entire day**. The active session should expose useful clock state to the UI instead of requiring the DOM to compute deadlines.
- Preserve single-challenge and developer exploration URLs.
- Do not implement route-dependent impossible architectural configurations in this milestone.

## Acceptance and review gates

**Gate A — Design and timing evidence:** Demonstrate measured route times from Mathematics Room 25 to Latin Room 42, state exactly where the second leg starts and whether 30 seconds is feasible, and provide a compact timetable/HUD mock-up for owner approval. Do not implement progression until this gate is approved.

**Gate B — Playable two-class slice:** Mathematics can succeed, class time advances to 09:45 as an explicit transition, Latin starts from Mathematics without world reload, and only Latin is retried after failure. The player sees which lesson is complete and which is active. The existing standalone challenges still work.

**Gate C — Polish and regression:** Verify keyboard/pointer-lock transitions, clock continuity, all existing routes, streaming sightlines, door states, stall-fairness behavior, retry determinism, frame and resource measurements, and HUD readability at desktop and narrow viewports. Evaluate whether urgency indicators actually improve the feeling of pressure without hindering navigation.

**Deferred / explicitly out of scope:** Real-time class attendance, automatic 45-minute waiting, a full day of six lessons, grades or scores, persistent saves, story content, NPC schedules, new wings, visual rework of existing rooms, and impossible architecture. Further Scholars' Passage furnishing remains separate visual debt.

## Gate A — prepared decisions and implementation contract

### Decisions recommended for this first trial

1. **School-day opt-in, preserve existing URLs.** Keep `/?level=4` as standalone Mathematics, `/?level=4&challenge=latin` as standalone Latin and `/?level=4&mode=explore` as untimed development. Add an explicit school-day selection such as `/?level=4&mode=day`. The specific URL spelling can follow existing parsing conventions, but do not silently replace the established entry points.
2. **Single world for the entire day.** Construct `World`, renderer, `ModelCache` and area lighting once. A new leg changes the active challenge/session, not the school instance. Loaded areas may still retire normally.
3. **Start next class from Room 25.** When the player reaches Mathematics, record a valid **fixed transition checkpoint inside Mathematics** (a local position and facing that leave room for door opening and are independent of the exact doorway-crossing frame). For the first iteration, use a surveyed fixed point just inside the classroom exit; do not teleport the player to reception. Show the class-attended transition, set the next school's simulated time to 09:45 and begin the Latin deadline only on explicit Continue after play access is regained.
4. **Retry only the current leg.** Latin retry returns the player to that exact checkpoint, facing and 09:45 time, and restores the leg's deterministic door state. Mathematics stays marked attended. Restart Day clears completed lessons and uses the original spawn/time.
5. **Door policy for the trial:** Preserve door state on seamless movement *within* a leg and on stream unload/reload. At the transition to a new leg or a retry, reset doors to the authored baseline except the immediate departure doorway, which must be in a known traversable initial state. For the two-leg slice, choose and document that state; verify no player-door intersection. This avoids tracking increasingly complicated mutable state before deciding which environmental changes will persist across a whole school day.
6. **Time pressure:** Keep standalone 30-second Latin unchanged. The proposed 09:45–10:15 school-day leg is a **different route**, so 30 seconds remains only an initial tuning hypothesis. Measure the Room-25-to-42 direct route and an avoidable detour in the running browser before treating the deadline as fair. Do not represent theoretical geometric distance or a scripted path as an unfamiliar player's time.
7. **Failure and victory semantics:** Strict arrival before the bell remains authoritative. On Mathematics success, display a brief result with Continue to Latin and Restart Day. On Latin failure, show Retry Latin and Restart Day. On Latin success, show Day Complete, with restart. Buttons must not accidentally call the existing `Game.start()` logic that restarts the entire world on any finished session.
8. **Clock behavior:** Reuse `SchoolClock` and the approved stall-fairness policy. Only one authoritative active clock is allowed. Class-transition time jumps are explicit; menu/scene loading/pointer-lock delays do not consume travel time. Do not allow the clock to run behind a transition screen.
9. **Visual hierarchy:** The clock and countdown dominate a thin right-hand inset; the class name and room are next; previously attended classes are quiet context. Urgency escalates with contrast and wording rather than a compulsory tick or screen-filling flashes. On narrower viewports, collapse the timetable while retaining time, room and countdown.

### State transition table

| Current state | Event | Next state | Player position | Clock and retained progress |
| --- | --- | --- | --- | --- |
| Day ready | Start | Travelling to Mathematics | Original First Court entrance | 08:15, mathematics active |
| Mathematics active | Enter Room 25 before 09:00 | Mathematics attended / transition | Record valid Room 25 checkpoint | Clock frozen; Mathematics attended |
| Transition | Continue + play access | Travelling to Latin | Room 25 checkpoint | Jump to 09:45, deadline 10:15; resume only on player control |
| Latin active | Enter Room 42 before 10:15 | Day complete | Current Latin position | Clock frozen; both attended |
| Latin active | Deadline reached | Latin late | Current position | Clock frozen; Mathematics still attended |
| Latin late | Retry Latin | Latin ready | Same Room 25 checkpoint | 09:45 reset; Mathematics still attended |
| Any day state | Restart Day | Day ready | Original entrance | 08:15; attendance cleared; authored baseline restored |
| Travelling | Pause, focus loss, loading hold | Paused / blocked | Unchanged | No travel-time consumption while control is unavailable |

### Proposed minimal implementation ownership

- **Data:** A separate optional `daySchedule` in `assets/schools/first-court.json`, referencing existing room IDs, lesson start/end times, and a designed/checkable departure checkpoint. Keep standalone `challenge` and `challenges.latin` unchanged. Validate duplicate IDs, chronology, reachable destination and checkpoint geometry.
- **Progression:** Introduce a small `SchoolDay` (or similarly narrow) coordinator to own lesson index, attended status, next-leg config, checkpoint and retry/day-reset boundaries. It should not own geometry, clocks, rendering, or DOM elements.
- **GameSession:** Continue owning the phase and clock of **one active leg**; provide a deliberate way to create/reset a session for the new lesson. Use the existing stall-credit implementation rather than a second timing system.
- **Game:** Wire selected day mode, completed-leg transition, player checkpoint reset and UI actions. Do not recreate `World` or renderer between classes. Keep ordinary single-challenge paths unchanged. Avoid making `Game` a calendar/state-management class.
- **GameUI:** Render a supplied school-day snapshot plus active session countdown and control states. All button labels/actions must match the phase. Keep DOM free of gameplay decisions.
- **SchoolClock:** Expose precise remaining **real active seconds** or milliseconds to its existing owner, accounting for pauses, holds and stall compensation. The current `HH:MM` format alone cannot supply a correct sub-minute countdown. Do not run an independent UI timer.

### Desktop and compact HUD mock-up

The following is an illustrative content and placement specification, **not a pixel-perfect design or implemented screenshot**.

```text
DESKTOP — slender overlay against right edge, gameplay still full-width
┌─────────────────────────┐
│ NORTH SCHOOLS · TIMETABLE│
│                         │
│       10:07             │  ← large school clock
│  BELL IN 00:08           │  ← precise active-time countdown
│  CRITICAL · FIND CLASS!  │
│ ━━━━━━━━━━━━━━━━━━━━    │
│ NOW  LATIN               │
│      ROOM 42 · 10:15     │
│                         │
│ ✓ 09:00  MATHEMATICS     │
│ → 10:15  LATIN           │
└─────────────────────────┘

NARROW VIEW — collapse completed timetable; never obscure centre aim
┌─────────────────────────┐
│ 10:07   LATIN · ROOM 42  │
│ BELL IN 00:08 · CRITICAL │
└─────────────────────────┘
```

- Recommend desktop overlay width **240–280 CSS px**, with adequate right-edge safe margin; no change to camera field of view or aspect ratio. Confirm the 3D scene remains usable at common laptop widths and high-DPI scaling.
- Normal: aged parchment background, dark ink, restrained border. Urgent at **10 active real seconds remaining**: higher contrast and amber warning. Critical at **5 seconds**: readable red accent + `BELL IN 00:05`; optional gentle opacity pulse respecting reduced motion. No mandatory audible ticking.
- Use `mm:ss` for exact remaining *real play time* and `HH:MM` for the in-world accelerated school clock. Distinguish these clearly, so `BELL IN 00:08` does not imply eight school minutes.
- Complete/pause/failure screens must keep the timetable and active lesson understandable; do not let the start overlay conceal what has already been attended.
- Support high contrast and a non-color warning label; respect `prefers-reduced-motion`.

### Timing evidence — what has and has not been verified

The owner has found **standalone Latin from the original entrance** achievable and enjoyable with a 30-second allowance. That result does **not** establish the travel time from Room 25. Existing reported Chrome tests similarly verify the separate class routes and a Mathematics → Latin → Mathematics sequence in one live world, but that is **not** a measured Room-25-to-42 school-day leg. I cannot run the user's local browser from this design review.

**Required short implementation-agent measurement before final balance approval:** instrument a direct traversal from the valid Room 25 checkpoint to Room 42, a modest wrong-turn recovery, and an alternate route in the current game. Report path length, active time, target 09:45–10:15 outcome and whether a new player has been tested. If the direct route cannot comfortably fit the proposed 30-second window, stop before changing the timetable and request product-owner approval of a different release time or Latin start time.

### Acceptance tests — concrete scenarios

1. Start the new day-mode URL, reach Mathematics, click Continue, and confirm the player leaves **Room 25**, not reception. Assert exactly one `World`, renderer and model cache for both legs.
2. Confirm that the school clock is 09:45 at the next-leg start, remains frozen through the transition and pointer-lock acquisition, and advances at 60× only during active control.
3. Fail Latin and retry it at least three times. Verify Mathematics remains attended, Room 25 checkpoint and camera orientation repeat exactly, Latin timer resets to 09:45, and all door states follow the defined policy.
4. Restart Day after Latin failure and after success: Mathematics returns as active, initial spawn/clock restored, no stale timetable state.
5. Win Mathematics strictly before 09:00 and Latin strictly before 10:15; entering a wrong classroom cannot advance the day. Exact-at-deadline arrival remains late.
6. Keep standalone `/?level=4`, `/?level=4&challenge=latin` and developer explore mode fully compatible.
7. Inject an area-loading hold and a 600-ms renderer/construction stall near the Latin deadline. Verify the approved fairness policy and that the HUD countdown agrees with authoritative deadline logic.
8. Check desktop 1920×1080, laptop 1366×768 and narrow/mobile-sized viewports for sign visibility, interaction prompts and clock readability; verify normal/urgent/critical styling and reduced motion.
9. Ten alternating library trips must not grow retained resources unexpectedly; confirm no missing streaming scenery, blocking doors, stale lights or needless reinitialization.

### Implementation staging and approval

- **Gate A — design:** This section supplies the recommended product decisions, interaction/state model, UI hierarchy, data model and tests. Route-time evidence remains to be measured in the actual browser before gameplay balancing is finalized. **No code change is required merely to complete this document.**
- **Gate B — playable two-class vertical slice:** After explicit approval, implement day mode, school-day controller, clock snapshot, retry/current-leg and restart-day transitions, and minimally functional timetable UI. Keep design polish restrained. Stop for owner playtest.
- **Gate C — HUD visual polish and final regression:** Refine hierarchy and urgency effects only after the owner has played the two-class loop. Do not automatically add a third class or modify ordinary challenges.

## Open product decisions, with recommended defaults

- **Exact checkpoint:** Survey a point just inside the Mathematics exit; do not copy the success-frame coordinate blindly. This is more reliable for fast retries and prevents door collisions.
- **Door state:** Use a known deterministic authored state per leg; choose a traversable Room 25 exit. Persistent doors across a whole day are an attractive later experiment, but complicate immediate retries for little benefit now.
- **Deadline:** 09:45 → 10:15 remains provisional until a measured Room-25-to-42 playtest; don't confuse it with standalone Latin's 09:30 → 10:00 challenge.
- **Sound:** Defer ticking until testing shows visual urgency is insufficient; consider a single optional distant bell instead.

**No implementation authorization is implied by this document.**


## Gate B implementation and verification

Gate B was built on `5631dcc`, which contains the accepted Milestone 21 clock correction and architectural audit. Open `/?level=4&mode=day` to play Mathematics followed by Latin. Mathematics runs from 08:15 to the 09:00 bell. Entering Room 25 opens the attended screen. **Go to next class** advances the school clock to the 09:45 release and prepares the Latin journey to Room 42 for the 10:15 bell. The clock starts when play access returns. Standalone Mathematics, standalone Latin and untimed exploration use their established query parameters.

The day schedule uses stable room and door IDs in the school manifest. The coordinator owns sequence and attendance. It uses a fresh `GameSession` for each leg and the existing `SchoolClock` for timing. Both legs use the same world, player, renderer, lighting and model cache. [Schedule and checkpoint](../assets/schools/first-court.json) · [Day coordinator](../js/SchoolDay.js)

Latin departs the grounded point **(26, 0, 39.45) m** in Room 25 facing north along the exit centreline toward **(26, 1.60, 35) m**. The Mathematics door opens outward with authored swing **−1** so the leaf and collider clear the checkpoint and egress path. At the handoff and Latin retry, other doors return to their authored closed state. Door swings persist through streaming within a leg. If the checkpoint areas have retired, the existing loading and resume flow readies them before returning control. **Restart Day** resettles at reception and clears attendance and transient door swings.

### Room 25 to Room 42 timing

The timing survey used the existing physics, collision, streaming, room entry and clock in Chrome. Scripted waypoints chased the fixed start and tapped the appropriate door interactions. Distances are measured player travel up to accepted arrival. The Book Office wrong turn included a short entry and return. The alternate route used the east Book Passage walk round the court.

| Route | Distance | Active time | Time before the 10:15 bell |
| --- | ---: | ---: | ---: |
| Direct by the west walk | 85.59 m | 14.27 s | 15.73 s |
| Book Office wrong turn and recovery | 91.60 m | 15.27 s | 14.73 s |
| East Book Passage walk | 115.40 m | 19.24 s | 10.76 s |

The full UI-driven two-class run reached Mathematics after 15.45 s and Latin after 14.40 s from Room 25. The measured routes support keeping the provisional 09:45–10:15 timetable. These are repeatable route times. An unfamiliar-player test still needs to observe wayfinding and hesitation.

### Test results

- **138 Node and 108 shared Chrome tests passed.** Coverage includes schedule validation, exact-at-bell failure, the checkpoint when East Range has retired, three Latin-only retries, and full-day reset from both failure and success. The existing ten-loop streaming regression kept cached templates, scene children, fixtures and colliders stable at equivalent retirement points and restored door swings.
- A full Chrome pass used normal pointer lock and movement for both lessons. It verified the frozen Mathematics result, the 09:45 start while pointer lock was delayed, the same world and renderer across lessons, three retries, and day restart after a late or completed run.
- An injected load hold froze the exact remaining time and position. An injected 600 ms renderer stall with 250 ms left left about 199 ms on the authoritative clock. The HUD showed **Bell in 00:01** and the session stayed active. The warning thresholds are 10 and 5 active seconds.
- The full-width canvas, central prompt and timetable were checked at 1920 × 1080, 1366 × 768 and 390 × 844. The narrow layout keeps the clock, countdown and active room and collapses the lesson list. Urgency has text labels and uses static styling. The Latin door prompt cleared the panel at all three widths. [Latin doorway](references/school-day-trial/latin-door-prompt.jpg) · [Desktop](references/school-day-trial/hud-desktop.jpg) · [Laptop](references/school-day-trial/hud-laptop.jpg) · [Compact](references/school-day-trial/hud-compact.jpg)
- Both standalone Mathematics approaches and standalone Latin still finished at 08:30, 08:34 and 09:58. Untimed exploration opened with no clock. The six-area Chrome ownership survey found zero uncovered sightlines at 1,117 positions. Peak cold startup across the three standalone route runs was 8,354,942 B including HTML, with a 3.10 s median at 25 Mbit/s and 40 ms latency.

Gate B awaits owner gameplay review. Gate C remains the separate polish and final regression gate.
