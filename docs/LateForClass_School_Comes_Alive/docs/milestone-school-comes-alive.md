# LateForClass — The School Comes Alive

**Design status:** approved proposal for a substantial, owner-reviewable implementation batch, 17 December 2026.  
**Scope:** existing connected First Court school; no new geography.  
**Authoring:** design/specification by ChatGPT; production code, assets, runtime tests by Codex.  
**Primary objective:** make an ordinary five-minute walk through the existing school *feel inhabited, audible, reactive and memorable*, while preserving the navigational game and its dry institutional humor.

## Why this milestone

The current GitHub changelog records six standard lessons; opt-in Institutional Conduct; working Paper Trail practice (not yet the eighth lesson in the day); SHORT WAY self-sighting; visual furnishing passes; and fixes for the Paper Trail pickup and Cloister load failure. The published ROADMAP.md is behind current progress (it still calls for the sixth lesson). Do not implement work merely because that roadmap labels it future. The local checkout is authoritative.

Previous visual passes added many static objects but had modest impact on the game. This pass prioritizes **movement, sound, reaction and rhythm**. The result should be noticeably different from an ordinary first-person player's viewpoint and headphones, not just in staged screenshots or material counts.

## Gate 0 — Preserve and establish baseline

- Verify current local branch, dirty changes, worktrees and exact game modes before editing. Keep owner work untouched. Do not discard, merge, commit or push.
- Record successful entry points for standard six-class day, optional seventh, Paper Trail practice and SHORT WAY self-sighting. Do **not** assume the eighth lesson is scheduled; changelog explicitly says it is not.
- Run a single baseline normal browser exploration with sound enabled by a legitimate user interaction; record startup size, median render/CPU or frame timings, area residency, and a list of currently live light sources / audio if any.
- If a prerequisite is broken, repair only a directly blocking defect. Other geometry advisories should be documented, not become this milestone.

## Gate 1 — Sound: a school you can hear

**Create a small, coherent sound design system**, not a music track or constant generic ambience.

Must-have effects, each tied to real game events or locations:

1. **School bell:** distinctive layered, reasonably natural struck-bell sound with decay; audible when an active class begins or a scheduled bell event occurs. Use the existing authoritative school clock, no independent timer. Avoid repeated triggering on pause/resume, retry, or frame boundary; define which replay/reset is intentionally allowed. The bell should carry presence at distant parts of the school, not sound like a UI beep.
2. **Footsteps:** alternate footfalls only while genuinely walking on ground; cadence follows actual movement speed; distinguish stone/flagstone, wooden boards and stair steps using existing surface or area data when available. If exact contact material is unknown, fall back rather than adding costly floor casts every frame. Stop at idle/jump and avoid sounds while frozen, paused or loading.
3. **Doors:** subtle wood latch/hinge/open/close cues tied to actual door interaction, not simply pressing E. Avoid duplicate sounds during streaming restore.
4. **Area sound character:** quiet courtyard exterior, muffled library/reading ambience, warmer Great Hall interior with low activity, restrained stair/tower acoustics, classroom corridor murmurs. Transitions follow actual areas/residency; no persistent wall of noise. Do not invent spoken dialogue from identifiable real persons.
5. **Information cues:** soft, unobtrusive feedback for collecting the slip, receiving a countersignature, presenting Hall Pass and a prefect dialogue transition. Keep audible cues secondary to clear text.

Implementation constraints:

- Browser audio unlock only after legitimate user gesture; no autoplay errors. Handle tab hidden, focus lost, pause, restart and area unload. Clean up audio nodes. Avoid hundreds of simultaneous sources.
- Provide a simple **Sound volume** and **Mute** control, accessible on the start/pause options screen and persisted using the project's existing preferences pattern. Respect user mute and default to a comfortable level.
- Build original licensed-in-project sounds or deterministic synthesized audio with convincing tone; avoid downloading copyrighted game/film assets. Do not include background music in this gate.
- Do not change movement, collision, simulated clock rules, deadlines or game outcomes.

## Gate 2 — Visible life: modest and meaningful

Create **a small number of original, stylized, animated school inhabitants** in existing normal passages and gathering points. The school is busy, but gameplay should still centre on navigation. Avoid generic MMORPG NPC crowds and spooky motionless statues.

- Introduce 3–6 *distinct instances* across existing safely chosen locations: for example one walking pupil in East Range, one or two students crossing an unimportant lobby or court, a librarian or attendant with a restrained idle action, and one scholar moving near a teaching area. Locations are proposals; Codex must measure actual walkable and signed routes in the checked-out build.
- Distinguishable silhouettes: old-fashioned uniforms or modest scholar/staff dress, original stylized low-poly appearance consistent with existing self-sighting character, not copied franchise designs.
- **Actual motion:** walking gait with swinging legs and arms, brief waiting/turning, smooth orientation changes. Use deterministic short routes and local animation, no general AI/navigation engine. The figures should not slide or clip through walls.
- NPCs must not block essential doors, narrow stairs, portals, shortcuts or timed routes. Prefer nonblocking visual-only ambient characters initially. Where collisions would be visually confusing, keep distance from the player's actual path and demonstrate clearance.
- No interactions required with ambient NPCs. The *existing* prefect is an interactive rule-enforcer and should keep its independent behavior; do not break or replace it.
- Scope actors to streamed areas and dispose/reactivate deterministically. They may be absent from certain portal rendering passes if necessary for performance, but avoid obvious popping into view.
- Add rare context-appropriate low-key moments, e.g., a student abruptly changing direction at an overcomplicated noticeboard, carrying a stack of books, or someone standing at a door that says STAFF ONLY. No slapstick animation, cutscene or forced delay.

## Gate 3 — Moment-to-moment game feel and legibility

Improve the response to the player's actions without making the game look like an arcade HUD.

- Add brief, tasteful *in-world or restrained UI* confirmations for class reached, paperwork stage complete, pass obtained, restricted access denied and deadline approaching. Prevent overlays from obscuring signs, door prompts or the clock.
- At class completion or failure, show factual timing feedback derived from the authoritative clock: **arrived X seconds before the bell**, or **late by X seconds**, as appropriate. Make clear whether shown units mean real active seconds or school minutes. Do not fabricate route rankings or dynamic estimates.
- For retry, preserve all intended checkpoint/attendance semantics. Show at most one brief context hint based on what the player actually learned, without introducing omniscient GPS directions.
- Ensure dialogue, pauses, focused interaction and audio cues agree about whether the school clock is running.
- No new score, currency, mission markers, minimap, inventory system or save progression.

## Optional Gate 4 — Paper Trail full-day experiment, only if earlier gates are solid

The latest public changelog says `experiment=paper-trail` exists as a **practice-only** mode. Do not misreport it as an eighth scheduled lesson.

If implementation capacity remains **and** sound/life/feedback are fully integrated and verified, add an opt-in **eight-class experimental day** that extends the existing seven-class experimental schedule with Records & Corrections. Keep normal six-class day unchanged, keep seven-class mode unchanged, preserve the full paper slip → countersignature → Catalogue Room sequence. Measure genuine continuous travel from the seventh lesson, choose a fair provisional deadline, verify retry and retained attendance. Do not change existing published mode behavior or silently redefine `experiment=conduct`.

If architectural/timing semantics are uncertain, **skip Gate 4 explicitly** and report that practice remains available. It is optional and must not compromise Gates 1–3.

## Acceptance: what the owner should be able to experience

- Within 30 seconds of normal play, hear surface-appropriate footsteps and at least one authentic spatial or area sound; door operation responds audibly.
- On a reasonably brief untimed walk through two academic districts, encounter at least two animated people who look like inhabitants, not repeated static props.
- School bells and subtle institutional activity make the school feel active, not loud or chaotic.
- Short full-day/experimental tests show new sound and characters never change success, collision, deadlines, passage crossing or prefect logic.
- Regular six-class campaign works; opt-in seven-class, Paper Trail practice and SHORT WAY self-sighting still start correctly; both Great Hall balconies still function.
- Browser audio off/mute settings work; no background audio after pause/unload/restart; no asset/runtime startup regression beyond a documented minor amount; no uncontrolled rendering overhead.
- Provide one **uncut normal-player traversal recording with audio** and one compact matched visual demo showing animated actors. Silent screenshots are insufficient to validate this milestone.

## Validation protocol

1. Focused tests for event scheduling, audio unlock/mute/pause/disposal, actual move-vs-idle footsteps, animation state, and area unload/re-entry.
2. Headless or real Chrome interaction with actual keyboard movement through multiple areas (not teleported checkpoints or mocked room positions).
3. Full regression *once after combined implementation*: standard six-class campaign, optional seven-class run, Paper Trail practice full route, portal self-sighting, SHORT WAY, Great Hall balconies, prefect dialogue and courtyard floor safety.
4. Measure cold startup transfer, model sizes, worst and p95 callback intervals, draw calls/CPU costs at representative populated places, and active audio source counts. Report first-run failures separately rather than calling a rerun clean.
5. Produce `docs/school-comes-alive-review.md` with verified URLs, checks, audio/video evidence paths, known problems and honest assessment of remaining aesthetic limitations. `CHANGELOG.md` should record changes and test outcomes.

## Hard limits and execution boundaries

- Preserve all current uncommitted work; use a separate worktree only when it can safely access required local changes. No commits, pushes, merges or destructive git operations.
- Implement Gates 1–3 sequentially and autonomously. Fix local regressions attributable to the batch. Stop an affected gate for a genuine architectural blocker; continue independent work where safe.
- Do **not** rebuild the bell tower, Great Hall, classroom blocks, prefect dialogue or paperwork practice. Do not modify VISION.md / ROADMAP.md, add new geography, begin a ninth lesson, design a new NPC AI framework, add combat/chasing or load large decorations at startup.
- Prefer *few excellent, demonstrable results* over many nearly invisible props and unreliable screenshots. Test success is not substitute for real player experience.
