# LateForClass — Sixth Class: Campanology in the Bell Tower

**Design approval:** Implementation scope for Codex; owner visual/gameplay acceptance required before commit.
**Prepared:** 7 December 2026
**Authoritative at implementation:** checked-out `AGENTS.md`, `ROADMAP.md`, `assets/schools/first-court.json`, current builders, portal implementation and relevant tests. This specification was grounded in the user-uploaded `first-court(2).json`; local code may have changed after that snapshot. Resolve conflicts in favor of the current functioning build and report substantive deviations.

## 1. Outcome and non-goals

Add **sixth lesson, Campanology**, whose destination is the **Bell Chamber in the existing First Court bell tower**. Make it a memorable vertical navigation challenge with **two genuinely navigable approaches**: an ordinary stair up the tower and an unexpected but consistent upper-floor connection. The player should feel they have learned more about the same school, not entered a separate level.

The lesson introduces **no prefects, hall passes, inventory, pickup items, NPCs, combat or new input controls**. Do not redecorate the whole school or redesign existing lessons. Do not implement the SHORT WAY avatar Easter egg in this gate.

## 2. Verified starting facts from the supplied manifest

- Existing `daySchedule` is a continuous five-class day. Final lesson `applied-maintenance` targets `utility-closet` with bell at **15:19**. Its canonical room ID is `utility-closet`, public label Great Hall Utility Closet.
- Existing clock is **60 simulated school minutes per active real second** (i.e. one school minute per real second).
- The existing decorative courtyard bell tower is centered at approximately **(x=17.7, z=28.5)**, with a **4.0 × 4.0 m** shaft extending to **y=13.9 m**, crown at approximately 13.9–14.4 m, and pinnacles to about 15.9 m. It is part of `west-cloister`'s structural definitions / exterior model, **not currently a walkable tower interior**.
- Existing accessible floors include the East Court first floor **y=2.90 m**, East Range first floor **y=4.86 m**, and East Range/High Teaching upper floor **y=8.60 m**. The High Teaching wing also has a stair linking its upper corridor back down to East Court first floor.
- Existing portal architecture handles the Great Hall SHORT WAY and two balconies. Reuse its verified transport/rendering concepts only if the current engine makes an additional connection safe and economical.
- Existing public labels use **wing-letter and floor code**, without changing stable internal room IDs.

**Important:** the values above are design anchors, not permission to place new geometry blindly. Check actual current model/world placement, collisions, area ownership, roofs and sightlines before implementation.

## 3. Proposed sixth lesson and schedule

| Item | Design |
| --- | --- |
| Lesson ID | `campanology` |
| Name | **Campanology** |
| Stable room ID | `bell-chamber` (or equivalent non-conflicting stable ID) |
| Public sign and HUD destination | **G-301 · Bell Chamber** |
| Departure after Applied Maintenance | **16:00** school time |
| Class bell | **17:20** school time |
| Initial allowance | **80 active real seconds**, provisional until verified by keyboard playthrough |
| Objective | Actually enter the Bell Chamber, not merely stand at the tower's exterior or climb to its roof |

The new class extends the same day; classes 1–5 retain existing start times, destinations, retries and end times. Extend the fifth lesson's `endTime` to **16:00** and add the sixth. On a successful fifth-class completion, the sixth leg begins at a **validated, playable departure checkpoint in the Utility Closet**, using the existing day-schedule transition semantics. The fifth leg still ends at its existing 15:19 bell; it does not consume the additional class period in active real time.

**Timing is a starting design decision, not a proven fairness claim.** Measure both routes with production keyboard controls, one plausible wrong-turn recovery and at least one unfamiliar-player attempt if possible. Adjust the sixth bell only if the measured route or owner review shows unfairness; report the adjustment instead of silently changing the schedule. Never alter earlier lesson allowances.

## 4. Tower architectural requirements

### A. A real playable tower, not a decorative shell

Turn the courtyard tower into a coherent climbable building. Provide a public entrance from an existing reachable courtyard/First Court circulation path; fit its door, lintel, thresholds and walls on both sides. Open the existing solid shaft at appropriate locations and coordinate its structural and exterior representations. The existing landmark must remain recognizable across the cloister and from upper windows. Retain a proportionate belfry crown, louvres and pinnacles, adjusting the upper enclosure only as necessary for a usable Bell Chamber.

Create an **ordinary continuous staircase** leading from ground to the Bell Chamber, with believable landings and clear headroom. A compact turnback stair or fitted spiral-like stair is fine if compatible with the actual player collider and step limits. If 4 × 4 m is insufficient, enlarge the tower **coherently**, including the external masonry and architectural roofline; do not bury or hide the collision problem with invisible ramps. The interior should convey upward travel through small windows, worn stone, timber trusses, bell ropes, and light changing by floor. Architectural collision and visible stair surfaces must match.

The Bell Chamber should be a convincing **tiny, impractically high classroom**: lectern, one or two student places, blackboard with a diagram about bell resonance, and visible bell machinery. It should feel more absurd because everyone treats it as an ordinary class. Leave the bell itself non-interactive this milestone. Avoid dangerous unguarded drops; a safe lookout through openings is fine.

### B. Two different, learnable approaches

**Route A — ordinary:** reach the tower's ground-level public door by normal circulation and climb its full staircase. It must remain navigable with no portals and work in both directions.

**Route B — unexpected:** from a suitable existing upper circulation location (prefer the **East Court first-floor or East Range upper network**, whichever provides an architecturally legible entrance and route choice), enter a consistent connection to a **high intermediate tower landing**; finish the climb to the same chamber. The connection can be spatially impossible, but must be **deterministic, reciprocal and visually coherent**. Prefer reusing existing portal machinery over adding a new transform/rendering system. It must not create a route that violates established portal culling, view composition, area streaming, or player physics. Keep its doorway modest and signs accurate but characteristically unhelpful. Avoid introducing a portal-visible decorative shutter, duplicate door leaf, or other known regression.

Neither route may be a scripted teleport-on-button shortcut. The player walks across the threshold using existing controls, and can reverse it. Portal rendering must show its true target according to the engine's capabilities, with no false preview; if the current engine cannot support the second connection safely without a substantial rewrite, **stop this gate and report the precise blocker** rather than silently replacing it with a conventional corridor or fake teleport.

The two approaches should offer a meaningful route-choice contrast: conventional but lengthy, versus unusual but learnable and shorter after discovery. Do not make the shorter route mandatory on a first successful playthrough.

### C. Area boundaries and ownership

Do not leave the old tower shell and a second interior tower superimposed. Define explicit area ownership, streaming residency, model references, collision and sightline guards. Ensure the tower and its approach look correct when viewed from the cloister, the court ranges, relevant upper floors, and the tower itself. All tower assets should be lazily resident where reasonable. Models must unload/reload without losing stable door state mid-attempt. Preserve existing first-person physics.

## 5. Signage and visual tone

- New ground door: `BELL TOWER` with a small correct but obstructive qualification such as `UPPER CLASSROOMS ARE UPSTAIRS`.
- Upper route: direction sign `BELL CHAMBER · G-301` plus a dry bureaucratic qualifier; arrows must match the actual player approach.
- Chamber plaque: `G-301` and `BELL CHAMBER` in the existing academic style.
- Bell-class teaching material should feel like a normal scholarly subject: resonance, striking patterns, timing regulations, approved pealing hours. No fantasy magical effects required.
- Reuse the established stone, aged oak, brass, fabric and school heraldry sparingly. This is a classroom challenge, not another grand-hall decorative gate.

## 6. Implementation gates and stop conditions

**Gate A — structural tower and ordinary route:** survey, build a real walkable stair, chamber, courtyard entry, render and collision fixtures; verify ascent, descent, exterior coherence and area streaming.

**Gate B — upper connection and wayfinding:** implement the reciprocal unexpected approach, render/collision/streaming checks, signs, and coherent views on both sides. Stop if this requires broad portal-engine restructuring.

**Gate C — schedule and six-class day:** add Campanology, end time/departure from Utility Closet, sixth-leg retry checkpoint, Restart Day, HUD text, timeouts and completion logic. Calibrate route duration against the initial 80-second budget; adjust only with evidence.

**Gate D — integrated review:** capture matched screenshots from the original courtyard tower landmark, ground entry, lower stair, high stair, both upper doorway approaches, Bell Chamber and outward lookout; prepare short video or keyboard evidence for the two routes. Full regression once at final boundary; targeted checks during iteration. Stop for owner approval; no commit or push.

**Stop and report instead of improvising** if any of these arise: existing tower cannot be made walkable without significant First Court reconstruction; the upper route requires a portal renderer rewrite; a route is physically impossible with current movement; a large asset/lighting change damages performance; or timing requires rewriting previous lessons.

## 7. Acceptance criteria

1. The full six-lesson day runs in one persistent world; the existing five lessons' deadlines and retry behavior are unchanged.
2. The fifth-class completion leads to the correct sixth-class departure checkpoint at 16:00; sixth-class timeout/retry and Restart Day are deterministic and tested.
3. The tower ground door, stairs and Bell Chamber are actually walkable. No phantom surfaces, exposed exterior shells, z-fighting or visually fake stair access.
4. Two functional distinct routes reach the chamber, including the reciprocal upper connection, with direct and wrong-turn recoveries possible.
5. The upper connection's camera view, clipping, rotation, collision and stream prefetch/unload all behave correctly. Existing SHORT WAY and both Great Hall balconies still work.
6. Both approaches have adequate signposting and no unreadable or contradictory room labels. Public `G-301` does not collide with existing codes.
7. The tower remains an intelligible landmark from established courtyard viewpoints. No unrelated school wings or the Great Hall are remodeled.
8. Report median/p95 traversal/render measurements, cold-start bytes versus the established 8 MiB target, additional streamed asset size, any regressions and known issues. **Passing a test suite is not equivalent to owner gameplay acceptance.**
9. No automated commits/pushes; one consolidated owner review package and a concise CHANGELOG entry.

## 8. Deferred ideas — deliberately not part of sixth class

Predictable prefect and hall pass (rules and penalties undecided); environmental hazards and interactable bell ropes; self-sighting avatar through SHORT WAY; later absurd curricula; full save/progression system. Preserve these on the roadmap without adding any of them incidentally.
