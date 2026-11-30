# LateForClass — Milestone 22 Gate C: Third-Class Return Journey

**Status:** Gate C implemented and awaiting product-owner gameplay review.

**Source boundary:** Based on the public `master` branch `assets/schools/first-court.json`, `VISION.md`, and `ROADMAP.md`, plus the owner's accepted Gate B two-class gameplay and clock presentation. Local uncommitted changes may be newer; implementation must use the checked-out repository as the source of truth.

## Design rationale

Milestone 22 should test *transferable mental-map knowledge*, not merely append a trivial classroom visit. History (Room 41) and Greek (Room 43) are immediately adjacent to Latin (Room 42), so either as the third target would make an underwhelming traversal. A deliberately distant but already existing classroom is better for the next experiment.

**Proposed third lesson: English Composition in the original Schoolroom, Room 14 (room ID `GH-G-02`).** This room is already marked `kind: classroom` in the Gatehouse portion of the connected school. It creates a return journey from the northern teaching range back toward First Court, through the school's familiar but choice-rich connecting passages. The name *English Composition* is a proposed use of the existing classroom, not a claim that the current geometry or school data already labels it so.

The goal is not the third class itself. The goal is to test whether traversing a learned school in reverse, with a different start and a deadline, is more interesting than another one-way sprint.

## Proposed three-class school day

| Stage | Class / room | Class start | Lesson end / next leg start | Real-time leg budget |
| --- | --- | --- | --- | --- |
| First | Mathematics — Room 25 (`ER-G-01`) | 09:00 | 09:45 | Existing 08:15→09:00, 45 seconds |
| Second | Latin — Room 42 (`north-latin`) | 10:15 | 11:00 | Existing 09:45→10:15, 30 seconds |
| Third | English Composition — Room 14 (`GH-G-02`) | 11:45 **provisional** | End of trial | Proposed 11:00→11:45, 45 seconds **subject to measurement** |

At the accepted 60× clock speed, 1 school minute equals 1 real second of active gameplay. All entries must occur strictly before the deadline. **Do not silently adjust the first two lessons or their established time budgets.**

## Challenge character

- First leg: discover Mathematics from reception.
- Second leg: leave Mathematics and find Latin, applying local navigational knowledge.
- **Third leg: reverse and recombine learned routes** from Latin to the original Schoolroom, Room 14. The player is not spawned at reception. They leave from a deterministic, valid checkpoint *inside* Room 42.
- The player should be able to choose among real connected routes; no invisible barriers, fake shortcuts, arbitrary door locks, or misleading markers are added solely to produce difficulty.
- This is a *return-navigation challenge*, not yet an environmental hazard, riddling clue, or impossible-space challenge. Those are distinct future mechanics.

## Scope and state semantics

1. Add exactly one third lesson to the **day-mode** timetable; preserve standalone Mathematics, standalone Latin, exploration, and existing two-class behaviors where feasible.
2. When Latin succeeds, show an attended/lesson-complete transition. On explicit continuation, advance the simulated clock to 11:00 and place the player at the Room 42 lesson-exit checkpoint without rebuilding the world. Give the player control before advancing the deadline clock.
3. The position must be valid and collision-free, with a deterministic facing direction; entering or standing within the *origin* room does not automatically satisfy the new target.
4. The next objective is **English Composition, Room 14**, using existing room-ID-based arrival detection; physically entering Room 14 strictly before 11:45 wins.
5. **Retry third class:** restore the 11:00 Room 42 checkpoint, deterministic doors, school time and current-leg state while preserving attendance at Mathematics and Latin.
6. **Restart day:** return to original reception starting state, clear attendance, reset relevant doors and time.
7. Existing loading holds, focus/pause behavior, measured synchronous-stall compensation, and shared authoritative clock must carry across all legs.
8. The timetable must show three lessons, distinguish attended/current/upcoming, and preserve existing analog-clock and critical-warning designs. Avoid redesigning the user interface in this milestone.
9. All milestones remain owner-gated; no automatic commits, pushes, or milestone-status promotions.

## Performance and world behavior

- Reuse one `World`/renderer/model cache for the entire three-class sequence, subject to the current implementation's actual architecture.
- Preserve school streaming and tested corridor visibility through the return journey.
- Repeated leg retries should not accumulate renderer allocations or stale colliders. No new geometry is required.
- The lesson transition should remain a brief, immediately actionable game state; do not simulate a 45-minute class in real time.

## Route feasibility gate — **before locking 11:45**

Runtime measurement belongs to Codex because it requires running the game. Measure at least:

1. Direct effective Room 42 → Room 14 traversal.
2. A plausible alternative through the existing school circulation.
3. A genuine wrong turn or recoverable navigation mistake.
4. Door-opening and starting-orientation overhead.

Compare against the **provisional 45-second window**. A knowledgeable scripted route should have meaningful but not excessive slack; first-time confusion may lead to failure and is acceptable if retry produces useful knowledge. Do not choose an unrealistically easy or impossible deadline merely to fit a clock value. If 45 seconds fails this test, stop and return the measurements and a recommended alternative to the owner **before implementing the third leg**.

## Acceptance criteria

- Mathematics → Latin → English Composition succeeds as one persistent day, from three different physical starts.
- The third leg begins inside Room 42, not at reception or Room 25, and ends only upon actual entry to Room 14.
- Unlimited third-leg retries preserve first and second lesson attendance.
- Restart Day clears attendance and resets the complete sequence.
- All timetable, analog clock and countdown states derive from the existing authoritative school clock and remain accurate across inter-lesson jumps.
- A deadline reached before room entry causes an appropriate third-leg failure; arrival strictly before succeeds.
- Routes, doors, streaming, collision and stall/pause protections are unchanged except for the minimal third-leg requirements.
- Node and browser regression coverage includes the full day, third-leg failure and retries, restart, existing standalone URLs, pause/holds/stalls, and resource stability.
- Owner evaluates whether the reverse journey feels genuinely different and fun; test counts alone cannot grant gameplay approval.

## Explicitly deferred

No new wing, no new building, no service shortcuts, no fall-and-recovery hazard, no impossible architecture, no NPCs, no scoring, no fully simulated lessons, no randomized daily schedules, no compulsory ticking audio, and no decorative refresh of current school areas.

## Product-owner decision required

Approve or revise **Room 14 as the third destination**, **English Composition as the lesson**, and a **provisional 11:00–11:45 leg**. Once approved, Codex may measure runtime routes and implement this narrow scope if the measured timetable is fair.

## Implementation and verification

The day timetable adds English Composition at 11:45 in the existing Schoolroom (Room 14, `GH-G-02`). On continuation after Latin, the existing checkpoint flow places the player at `(59.35, 0, 77)` in Room 42 at 11:00, facing east toward its ordinary door. That door starts open and all other doors reset to their authored state. The same checkpoint is restored on English retry, with Mathematics and Latin still marked attended. Restart Day restores reception, 08:15 and the initial attendance state. The sequence accepts both two- and three-lesson data. At completion, the timetable labels the final lesson “Last class” and the result reads “All lessons attended.”

### Route measurements before implementation

Headless desktop Chrome steered the live game along waypoints using existing movement, collision, doors, streaming and room-entry checks. The three measured routes included a 350 ms allowance to orient at departure and 400 ms at each door interaction. The clock still started from the authored 11:00 departure and ended at the first valid room entry.

| Return route | Distance | Active time | Slack before 11:45 |
| --- | ---: | ---: | ---: |
| West walk, East Range and Scholars’ Passage | 162.69 m | 27.89 s | 17.11 s |
| East arcade, Book Passage and First Court cloister | 205.89 m | 35.08 s | 9.92 s |
| West walk with a wrong turn into Book Office, then Scholars’ Passage | 168.69 m | 29.32 s | 15.68 s |

The direct route without the added input allowances took 27.13 s. Crossing the already-open Latin doorway took 0.35 s, or 0.69 s with the orientation allowance. Opening the Schoolroom door and crossing into Room 14 took 0.32 s, or 0.73 s with the interaction allowance. The 45-second budget leaves room for route choices and a recoverable mistake. These scripted runs establish feasibility. Unfamiliar-player timing and the feel of the return journey remain for gameplay review.

### Regression results

- **139 Node and 109 shared Chrome tests passed.** The shared deadline check accepts entry to Room 14 at 44,999 ms and rejects it at 45,000 ms. The Node integration test exercises the two handoffs, delayed pointer lock, repeated retries, deterministic door resets and Restart Day.
- Two live Chrome runs completed all three classes with the same World, renderer, model cache and player. The return took 27.31–27.40 active seconds over about 164 m. Gatehouse streamed back in, the North Teaching Range retired, and neither return needed a loading hold. The longest measured animation-frame interval on that leg was 16.8 ms.
- Three English retries at the same checkpoint retained 582 renderer geometries, 141 renderer textures and 522 active colliders with the same five areas resident. The live run also checked that a delayed pointer lock leaves the full 45 seconds available, that a forced streaming hold freezes the authoritative clock, and that an injected 600 ms renderer stall retains the existing timing compensation.
- Both standalone Mathematics routes and standalone Latin completed at 08:30, 08:34 and 09:58 school time. All three runs recorded zero traversal holds. At 25 Mbit/s with 40 ms latency, cold startup peaked at 8,344,012 bytes and its median Start-ready time was 3.09 s. The exploration URL opened without a countdown.
