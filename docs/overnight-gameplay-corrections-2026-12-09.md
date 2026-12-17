# LateForClass — Overnight Gameplay Correction Batch

**Design date:** 2026-12-09  
**Status:** Approved design for implementation; owner review required before promotion to standard campaign.  
**Baseline:** Six-class school day ending in Campanology, with optional `experiment=conduct`, `experiment=prefect`, and `experiment=self-sighting` implemented. Preserve the existing six-class baseline and all accepted world geometry.  
**Task order:** Safety → prefect/dialogue → retry/lesson pacing → self-sighting animation → verification. Finish stages autonomously when checks pass. Do not add an eighth lesson.

## 0 — Non-destructive baseline

- Check current branch/worktree, uncommitted changes, and prior stabilization worktree. Preserve all owner changes. Keep a recoverable patch of any pre-existing changes before editing. Do not blindly merge worktrees, overwrite files, commit, push, or merge.
- Confirm optional experiment URLs are available, and confirm the normal six-class day remains unchanged.
- Read `AGENTS.md`, current `ROADMAP.md`, and the overnight batch v2 review report where available. Current checkout is authoritative.

## 1 — Courtyard floor-fall safety (highest priority)

**Observed:** Owner has fallen through the floor in multiple courtyard locations. Exact coordinates not yet supplied. This is a genuine movement/collision safety issue, not cosmetic polish.

- Reproduce systematically with production Player movement and collision, not merely a static camera. Survey *all* accessible First Court courtyard paving, grass, edges, cloister transitions, stair landings and relevant area-streaming seams. Include movement across cell edges, diagonals, backward movement, and jumps/landings. Test on both cold-load and return after streamed unload/re-entry.
- For each reproducible fall, identify the actual floor collider/geometry/streaming/root cause and repair it at source. Do not solve it by adding a giant invisible catch-all slab that masks intended holes or renders physical geometry inconsistent.
- Add deterministic traversal/regression tests for every confirmed location. A general development-only fall-through sweep should record player coordinates, supporting surface, active areas and the relevant surface/collider identifiers, and flag any descent beneath a documented safe floor elevation without intentional fall route.
- Protect intended east Great Hall balcony drop and any other deliberately designed vertical falls; the audit must distinguish permitted drops from breaches. Do not prevent normal jumping or legitimate stairs.
- If there are still suspect but unconfirmed cases, report precise inspection positions; do not claim entire school is floor-safe on the strength of a few samples.

**Acceptance:** Verified walking and jumping over the accessible courtyard route sample without falling through unintended floor; reproducible defects removed; gameplay preserved; before/after coordinates and tests recorded.

## 2 — Replace prefect time toll with an interactive rule-enforcement encounter

**Owner feedback:** Four seconds is not a meaningful penalty, particularly when pass collection takes comparable time. Prefect must interactively stop the player and ask about their Hall Pass. No arbitrary inspection clock debit. When lacking a pass, deny the restricted route and return player to the door where they entered the restricted zone, facing the warning sign.

**Specific behavior:**

1. On first valid encounter with the prefect in a restricted passage, freeze *active school clock*, movement and physics while an accessible dialogue panel is open. Avoid focus/pointer-lock traps. No school time passes while the panel is displayed. Narratively the prefect challenges the pupil and asks for the Hall Pass.
2. The dialogue should have straightforward controls: Enter/Space or click to proceed, Escape only if its behavior is explicit and safe. Show legible text and a clear response/action affordance without forcing a large dialogue tree. A pass holder can show the pass and continue; inspection has **zero artificial clock debit**. Ordinary travel to obtain the pass already costs time.
3. Without a pass, the prefect refuses entry and returns the player to the **actual route-entry threshold**, facing its posted restriction sign (not a vague central checkpoint). Restore valid grounded position, camera yaw/pitch, and local area streaming; ensure no portal loop or immediate retrigger. The dialogue closes before control resumes. Any physical walk time before interception counts normally; no detention/60-minute instantaneous debit in this design.
4. Interception and returning to the sign must be deterministic and bounded by clearly defined trigger volumes. Crossing the restricted threshold without a pass should not be possible by jumping, reversing or exploiting a collision seam. Allow leaving via public route normally.
5. The existing Hall Pass is held for the current attempt, is collected through `E`, and persists during permitted passage. On retry the pass returns to the rack. Avoid broad inventories, generalized NPC pathfinding or unrelated AI. Stationary prefect is acceptable for this batch; a moving patrol is explicitly **deferred**.
6. A replay encounter may shorten repeated dialogue but must still enforce the restriction. Don't spam the same dialogue while a player is standing on the trigger boundary. Test repeat crossings and backtracking.

**Suggested brief wording (editable for fit):** Prefect: “Hall Pass, please.” When pass held: “Very well. Proceed.” When absent: “No Hall Pass? This way is not permitted. Back to the notice.” Don't invent long narrative scenes.

**Acceptance:** With pass → dialogue pauses clock, pass is shown, passage permitted, no debit. Without pass → dialogue pauses clock, passage denied, player safely relocated to entry notice with correct facing, normal time resumes on dismissal. Public route remains playable. Normal six-class game remains unaffected.

## 3 — Teach through retry and rebalance Institutional Conduct

**Owner feedback:** If late, second attempt should start looking directly at the Hall Pass mounted on the wall. The seventh lesson currently doesn't allow enough time because the tower navigation is difficult. Don't assume expert scripted traversal times reflect first-time play.

- On **first seventh-lesson attempt**, keep the existing Bell Chamber departure framing unless user-facing guidance needs a small improvement. Start without pass and let the player discover the mechanic naturally.
- On **Retry after being late in Institutional Conduct**, keep all six prior attendances, reset the seventh attempt's clock/door/latch/pass state, and start the player grounded, positioned and yaw/pitch aimed **clearly at the Hall Pass rack and its sign**. Do not automatically give the pass. On repeated retries keep that same helpful framing. Do not change checkpoint positions for the six existing classes.
- Reevaluate the seventh-lesson window based on actual geometry and realistic routes, including tower descent and wrong turns. The current 42-second window is demonstrably harsh for a novice. Extend the deadline **generously enough** for the conventional public route plus recoverable mistakes, using at least one deliberately non-optimal manual/automated walk, not only waypoint-perfect navigation. Suggested *initial trial* window is **75–90 active seconds** (17:45 departure, 19:00–19:15 bell), subject to measured fairness; use the existing schedule conventions and protect the six prior lessons. Record final chosen time and why.
- Ensure challenge can be finished by both public and pass routes; without pass the prefect must deny restricted access, but the player can recover by finding pass or taking public route. Test a player who first tries the wrong way, is returned to the notice, then recovers without a forced instant failure.
- Keep `experiment=conduct` opt-in. Practice remains fast to enter. `Restart Day`, last-leg retry, pause and focus-loss clock semantics must remain correct. No new route shortcuts solely to solve time pressure.

**Acceptance:** Confirmed late/retry framing points at actual rack; improved completion margins for public, pass and recoverable wrong-turn routes; all six existing lessons unchanged.

## 4 — Animate SHORT WAY self-sighting legs

**Owner feedback:** Self-sighting works, but stiff legs spoil the gag. The figure should visibly walk/run when player moves and remain still when player stands.

- Preserve the *actual* camera/pass-transform-based self-sighting, only within `experiment=self-sighting`. Do not fake a staged duplicate or add expensive recursive render passes.
- Add an economical procedural leg-swing animation driven by player horizontal movement speed, direction/grounded state and accumulated movement phase. Alternate left/right leg swing in a plausible walking gait; include subtle arm counter-swing if simple. Idle stance must not treadmill. Jumping should differ visibly from walking (both legs can tuck/extend modestly). Avoid mesh stretching and foot sliding where feasible within low-detail silhouette constraints.
- Prefer transforming existing body/leg proxy parts with pivots, or narrowly rebuilding proxy hierarchy; no full skeletal system, global avatar customization or extra heavy assets. Animate consistently in both portal mouths and when changing view orientation. Ensure proxy remains invisible to ordinary first-person and balcony portal passes.
- Test moving, standing, jumping, reversing, self-sighting enabled/disabled, re-entry and restart. Produce matched moving/idle screenshots and ideally short video.

**Acceptance:** From achievable in-game self-sighting alignment, walking legs are plainly visible; animation responds to real player motion and incurs no new portal pass, negligible additional draw/CPU cost.

## 5 — Completion and evidence

- Use focused tests during each task, and one comprehensive regression once the integrated changes are ready. Investigate deterministic failures; clearly differentiate timeouts and retries from clean passes.
- Re-run both optional practice and seven-class routes, the standard six-class day, all existing SHORT WAY and Great Hall balcony traversals, streaming re-entry, retries, and Restart Day.
- Keep asset loading and cold startup under observation; note any deliberate exception rather than silently altering the budget. Prior experimental day was approximately 6.7 KB above 8 MiB; optimize only if modest and non-disruptive.
- Create a concise `docs/overnight-gameplay-corrections-review-2026-12-09.md` with: reproduction of every confirmed courtyard fall and fix, new prefect dialogue behavior, retry camera pose, final seventh-class clock, self-sighting animation evidence, test results, startup/render costs and unresolved issues. Update `CHANGELOG.md` only in addition to that review. Do not modify `VISION.md`/`ROADMAP.md`.
- Do not spend overnight pursuing unrelated visual defects or the remaining 35 geometry advisories unless one directly causes a reproduced floor fall.
- Stop at the end of this batch. No commits/pushes/merges. Stop an individual stage if it would require a major architectural rewrite or destructive operation; document the blocker and continue independent stages only if safe.

## Reviewer URLs

- Practice: `http://localhost:8090/?level=4&mode=practice&experiment=prefect`
- Seventh lesson: `http://localhost:8090/?level=4&mode=day&experiment=conduct`
- Self-sighting: `http://localhost:8090/?level=4&mode=explore&experiment=self-sighting`
- Baseline: `http://localhost:8090/?level=4&mode=day`
