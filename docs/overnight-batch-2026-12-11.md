# LateForClass — Overnight batch: The Paper Trail

**Prepared:** 11 December 2026  
**Status:** Design approved for an opt-in prototype, pending owner gameplay review. Not authorization to merge the experimental content into the ordinary campaign.  
**Baseline:** Existing six-class day ends with Campanology. The seventh Institutional Conduct experiment, interactive prefect correction, late-retry/pass framing, courtyard fall fixes, and animated SHORT WAY avatar were assigned in the preceding batch. **Their completion has not been confirmed to ChatGPT.** Codex must inspect the current local files, actual current CHANGELOG, and the prior batch review and continue from the genuine state. **Do not recreate completed features or assume unfinished ones have passed.**

## Why this batch

The school now has considerable traversable area and architecture. Further indiscriminate rooms and decoration will not improve the game as much as a new, learnable kind of deadline pressure. This batch introduces a short administrative errand *within* the navigation challenge, makes the existing prefect less mechanical in an isolated experiment, and adds actionable post-run feedback. Avoid random traps, new world topology, sprawling inventory, horror or generic quests.

## Stage 0 — Establish an accurate safe baseline (mandatory)

- Read `AGENTS.md`, `VISION.md`, the current `ROADMAP.md`, current `CHANGELOG.md`, and `docs/overnight-gameplay-corrections-2026-12-09.md` plus its implementation review if present.
- Inspect `git status`, branches, alternate worktrees and untracked files. Never assume older archived plans override checked-out code. Create a recoverable local *patch and untracked-file archive* before editing; do not commit, push, merge, delete or rewrite the owner's changes.
- Verify the ordinary six-class day, the seventh-class experiment, the prefect dialogue, late-retry viewpoint, courtyard ground integrity, and walking self-sighting with **focused checks**. Distinguish verified, missing and defective items in an initial status note.
- If a predecessor is incomplete, do not silently declare it finished. Complete only limited integration needed for this batch when low-risk; otherwise keep the new mechanics isolated and report blockers. The new eighth class must not be appended to a broken/unverified experimental seventh-day chain.

## Goal 1 — A small reusable school-errand mechanism

Build a simple, **data-driven ordered errand** mechanic with 2–3 checkpoints defined by stable location/object IDs. It must fit the existing World, school clock, area streaming, and per-leg retry architecture. We need only one carried document state and one desk interaction; **no general inventory framework**.

- `E` near an authored object collects, stamps or submits as appropriate. Clear context-specific prompts and concise institutional messages identify the next required step.
- State flow for the prototype: **collect correction slip → have it countersigned/stamped → physically enter the scheduled destination classroom**. Reaching the destination without satisfying earlier steps does not count as attendance; the UI explains the missing paperwork without teleporting or locking the player into a dialogue.
- The simulated clock runs during ordinary interactions; dialogs that truly seize movement may pause it, but avoid free clock pauses as an exploit. Pause/focus-loss rules follow the existing game semantics.
- State is retained while switching streamed areas; *Retry Current Class* resets the current errand reliably while preserving prior attendances; Restart Day resets all experimental state.
- Clearly indicate physical object visibility and collision consistency; avoid placing props over signs or obstructing doors. Add targeted tests of out-of-order events, wrong object, crossing area boundaries, retries, paused clock and destination gating.

## Goal 2 — Opt-in eighth lesson: Records & Corrections

**Class:** Records & Corrections  
**Public destination:** `L-002 · Catalogue Room` (existing Library & Collections room)  
**Canonical room:** `catalogue-room` (verify against checked-out manifest)  
**Departure checkpoint:** after **Institutional Conduct**, inside the existing `C-104 · History Studies` room (`EC-F-02`); preserve a valid grounded pose and open the exit door appropriately.  
**Proposed departure:** 19:45 school time. **Provisional deadline:** 21:15, i.e. 90 active seconds. These timings are *design starting values*, not permission to overwrite any prior approved timetable. Verify the actual end time of seventh lesson first. If 19:45 is inconsistent, choose the next sensible departure after it and preserve a roughly 90-second trial allowance. Report exact selected times.

### School-office sequence

1. **C-104, History Studies:** collect one small official **Correction Slip** from a visible rack near the classroom exit. The departing notice says, for example: “Records & Corrections · L-002. Correction slips must first be countersigned at the Book Office.”
2. **L-001, Book Office:** use `E` at a clearly labelled **Countersignature Desk** to stamp the slip. Keep the Book Office a believable staffed administrative place even if no interactive NPC is modelled. Sign reads “COUNTERSIGNATURES · Correction slips only.”
3. **L-002, Catalogue Room:** enter the already existing room with the countersigned slip to complete the eighth class. The deadline still applies at the final physical entry. There is no special marker overriding room-arrival geometry.

This is a **learnable, dryly comic bureaucratic detour**, not a fetch-quest progression framework. Signs and UI must give truthful instructions. If the player goes straight to L-002 without the stamp, they should learn what is missing, not mysteriously fail.

**Opt-in:** Add `experiment=records` to enable the seven-class trial **plus** this eighth leg. The ordinary six-class campaign must remain six classes; existing `experiment=conduct` must remain seven. If option composition requires a small clean explicit experiment selector, do that rather than introducing fragile combinations. Provide a **fast practice entry** for the eighth leg, not just a full six/seven-class replay. The practice checkpoint starts in C-104 with correct lesson state and no collected slip. Do not misuse generic mode URLs if the actual code exposes another pattern; document real working URLs.

**Timing:** Test at least (a) correct route with all interactions, (b) direct trip to Catalogue Room without visiting the Book Office, (c) Book Office but missing original slip, (d) one plausible wrong turn, (e) late/retry, (f) full eight-class campaign if the seventh predecessor is healthy. Estimate a comfortable novice margin but label it an estimate; owner has limited playtest time. **Do not secretly increase movement speed, teleport, or revise earlier six/seven lessons to make this work.**

## Goal 3 — Predictable moving prefect (opt-in, independent)

Extend the existing prefect prototype into a **single deterministic short patrol** only in a separate experiment, e.g. `experiment=patrol`, reusing the established North Link restricted area and existing prefect dialogue.

- One short back-and-forth route with fixed patrol bounds and clearly readable approach/turn pauses; no random waypoints or wide-area pursuit. A recognizable silhouette that visibly moves is sufficient; no generic agent/NPC AI system.
- Intercept only on a meaningful restricted-zone crossing/inspection event within the agreed rule volume. Preserve existing interactive question, paused clock, pass decision and no-pass refusal/return-to-notice; *do not reinstate a time toll*. Moving around, jumping, or overtaking a prefect must not accidentally bypass a posted restriction. If a moving patrol would create inconsistent rules, retain stationary enforcement at threshold plus independently animated patrol *outside* the authoritative detection trigger.
- During inspection stop the animation and movement; on dismiss resume from a deterministic state. Make repeated entry/reversal and streaming unload/re-entry safe. Avoid spawn/return collisions and overlapping NPC/player volume.
- Provide a quick practice URL and a fixed-position demonstration recording. Do not enable patrol in standard day or existing seventh/eighth lessons before owner review.
- If this needs a generalized navigation/pathfinding or broad AI rewrite, stop this goal with a technical feasibility report and continue Goal 4.

## Goal 4 — Useful performance/learning feedback and integrated review

Build a compact **per-leg result panel** for the experimental eighth class and practice entry: show destination, deadline, active travel time, interaction/order summary (slip collected, countersigned), and whether the player arrived on time, was late, or reached the destination missing paperwork. On Retry, preserve *knowledge*, not carried documents or stamps. This is not a scoring/XP/achievements system. If easy to reuse safely for the six/seven-class results, do so; otherwise keep it scoped to the eighth trial.

Create `docs/overnight-batch-review-2026-12-11.md` with (1) exact baseline, (2) screenshot of each checkpoint, (3) matched route captures or video, (4) timing table including wrong turn, (5) prefect patrol demonstration and no-pass enforcement, (6) performance/startup transfer and streamed asset size, (7) test totals and any reruns, (8) high-confidence regressions, (9) direct local review URLs, (10) what *remains experimental*.

Use targeted Node/Chrome checks during construction and one full test sweep per coherent integration boundary, not for every tiny prop. Recheck six-class day, seventh-class conduct, eighth trial, checkpoint resets, both Great Hall balconies, SHORT WAY including self-sighting and walking legs if present, courtyard ground, area streaming and startup budget. Report any 8 MiB breach honestly; do not sacrifice visual quality or conceal modules to manipulate timing.

## Hard boundaries and stop conditions

- **No ninth class, new wing, new large architecture, campus-wide cosmetic pass or advanced context-dependent geometry**. No random discipline, combat, monsters, procedural quests, generalized inventory, broad NPC framework or automatic full-story design.
- Preserve all accepted room numbers, proper destinations, routes, bell tower, portal transforms, experimental feature opt-in gating, and six original lessons.
- Do not touch `ROADMAP.md` or `VISION.md` (ChatGPT maintains product documentation). Codex may update `CHANGELOG.md` and the requested implementation review only.
- No commits, pushes, merges, destructive rebases or clean/reset commands. Keep all work recoverable.
- Continue autonomously between independent stages. **Stop a dependent stage** if its prerequisite fails, but continue independent work when safe; never fake acceptance. Cap repeated debugging and record blockers.
- Final answer must distinguish **implemented and verified**, **implemented but unverified**, and **deferred**. Stop after these goals and leave work for the owner's decision.
