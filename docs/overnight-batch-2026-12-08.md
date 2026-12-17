# LateForClass — Overnight development batch, 8 December 2026

**Status:** Owner-approved implementation batch, **not** approval of visual/playtest quality. This supplement is subordinate to `AGENTS.md`, the checked-out `VISION.md`, and the existing sixth-class Campanology specification. Do not treat stale public GitHub commits as the local source of truth.

## Purpose

Make substantive gameplay progress with a bounded, unattended batch of independent deliverables. Avoid cosmetic work and indiscriminate geometry polishing. Known non-blocking visual bugs may remain on the defect list. Do not repair unrelated defects merely because the audit mentions them.

## Stage 0 — Working-tree integration and safety (mandatory)

The last reported state has **architectural repairs in the main workspace** and **stabilization changes in `/tmp/lfc-stabilization/checkout`**, with a patch and untracked files as fallback. Both are uncommitted; the stabilization branch reportedly restores cold startup to 8,321,824 bytes. Other work may have occurred since the report.

Before implementation:

1. Inspect `git status`, `git diff`, worktree list, untracked files, repository `AGENTS.md`, `ROADMAP.md`, `VISION.md`, most recent `CHANGELOG.md`, and relevant design docs.
2. Establish whether the stabilized models, source, manifest, tests, and geometry audit are already present in the main workspace. **Do not reset, overwrite, discard, cherry-pick blindly, or mix incompatible versioned GLBs.**
3. Use **one coherent baseline** that contains the owner's accepted work and both stabilization and architectural repair changes. If changes cannot safely be integrated, stop and report the exact conflict; do not build new features on an older partial baseline.
4. Create a distinct local development worktree for this batch if safe, with a documented base revision and a recoverable patch including any untracked authored files. No automatic commits or pushes. Avoid running concurrent code-changing agents on overlapping files.
5. Run quick startup and six? **Existing five-class** smoke checks on the chosen baseline to record the starting state. Do not call the sixth lesson existing until verified.

## Goal 1 — Sixth class: Campanology / Bell Tower

Implement the complete `docs/milestone-6-bell-tower-campanology.md` in gates A–D. That document is part of this package and contains the approved route, schedule, room identity and architectural constraints. Summary:

- Turn the existing *decorative* courtyard bell tower into an actual playable building, preserving its landmark identity; genuine walkable lower entrance, interior stairs, Bell Chamber.
- Two learnable routes to the same chamber: conventional courtyard-to-top climb; unexpected reciprocal upper-floor connection that reuses the existing portal architecture if feasible. Do not fake it with a button teleport.
- Add **Campanology** as the sixth consecutive class, **G-301 · Bell Chamber**, stable room ID `bell-chamber`, departure from Utility Closet at **16:00**, provisional bell **17:20** (80 active seconds at the existing 60× clock). Keep lessons 1–5 intact. Verify route durations, checkpoint, exact deadline, retries and Restart Day.
- Stop this goal if a broad portal-engine redesign, extensive unrelated courtyard rebuilding, or an unreasonably narrow tower stair is necessary; do not substitute different geography without approval.
- At the end, save evidence of both directions of both routes, direct and recoverable wrong turns, area lifecycle, tower exterior, timeouts and the six-class day. A visual review by the owner is still required.

## Goal 2 — SHORT WAY player self-sighting (feasibility, conditional small implementation)

The gag: when looking through the Great Hall SHORT WAY from the geometrically appropriate viewpoint, the first-person player **may be able to see a mundane uniformed version of themselves** at the other side, moving, turning and jumping in synchrony. No customary third-person camera. No hardcoded decoy placed in a hallway. Respect the established stable, reversible portal and one continuous Great Hall.

1. Inspect the actual SHORT WAY portal transform, render textures/cameras, clipping planes, culling and recursion depth. Establish rigorously whether true player geometry can appear in the existing portal view. Demonstrate the exact transform and expected visibility with a controlled runtime check.
2. **Only if** a modest implementation is possible without changing the game's normal camera, adding rendering recursion, new portal passes or broad engine refactoring: make a lightweight shared-material player proxy, normally excluded from the first-person/main camera and included in the correct portal camera pass. It should have an understated old English school uniform silhouette; face and customization are unnecessary. Player movement and jumping must be represented faithfully, including reverse crossings.
3. If genuine correct-position self-sighting is **not** possible cheaply, **do not implement a fake duplicate**. Finish with a short feasibility report explaining the blocker, estimated engineering changes, and a test or screenshot that shows why. Proceed to Goal 3 if the rest of the game is healthy.
4. If implemented, verify no proxy appears in ordinary first-person views, its position/orientation/jump match the player's true transformed pose, no portal extra passes and no regression in Great Hall balconies. Save clear photographic evidence of the gag.

## Goal 3 — Prefect + hall-pass **opt-in prototype**, not a campaign mechanic

Implement a small, learnable **development-only vertical slice**. This is not approval to put a prefect into the six-class day or to add a seventh class. The motivation is to test a new *decision* rather than only more walking.

- Make the prototype accessible via a clearly isolated opt-in development flag or existing standalone fixture, **off by default** in normal `mode=day` and normal exploration. Do not spawn it in current timed routes without the opt-in flag.
- Use a **single** clearly visible strict school prefect in an existing broad corridor or fixture with enough room to pass. Simple original uniformed representation is fine; no expensive character model. Use deterministic stationary inspection zone or simple repeatable patrol, not random detection or maze-wide chasing.
- Provide a single, visibly discoverable **Hall Pass** pickup or issue point within the same testable slice, with a very limited boolean possession state. `E` or the existing interaction pattern should work; do not add a general inventory UI/system.
- The player must be able to test three outcomes: avoid the prefect by another route; encounter the prefect **with** a pass for an approximately **4-second active-time** inspection; encounter **without** a pass for an **immediate simulated one-school-hour time debit**, not a forced 60-second real-world wait. For this isolated demo, show the debit and resulting school clock clearly; avoid modifying the authoritative current-day scheduler or making missed deadlines wait before failure. This is a balance **prototype**, not a proven production rule.
- Interactions must pause or preserve control coherently; no repeated penalties while standing in the inspection zone, no detection through solid walls, no impossible unavoidable checkpoint. Explain the enforcement rule with in-world signage or minimal prompt.
- Reset/restart clears pass ownership and inspection encounter state. Add unit tests for pass state, once-per-crossing enforcement, pass/no-pass penalty, clock consistency, and dev-mode isolation; verify with browser walkthrough.
- If the present session architecture cannot support simulated-time debits safely without modifying production scheduler semantics, **stop this goal with a technical prototype/test fixture rather than rewriting timekeeping**. The normal campaign must remain unchanged.

## Shared operational constraints

- **Progress order:** Stage 0 → Goal 1 → Goal 2 → Goal 3. Within a goal, proceed autonomously through implementation and test gates; do not request new prompts for ordinary implementation details.
- **Hard blockers:** stop only for a genuine architectural ambiguity, destructive Git conflict, core engine rewrite, invalid gameplay state, permission requirement, or inability to verify a serious feature. Do not keep attempting unbounded variants. For Goal 2's known feasibility branch, report and move on.
- **Testing:** targeted Node/Chrome/keyboard tests while implementing; full regression at completion of each *major* gameplay goal or when shared engine code changes, and one final combined run. Reproduce failures and distinguish flaky environment from deterministic regressions. Do not claim seven failures disappearing on rerun are a clean first pass.
- **Performance:** maintain the achieved <8 MiB startup transfer where feasible; new tower, NPC or proxy assets should load only when applicable. Compare frame cost and portal-pass counts. Stop if a significant regression cannot be resolved with local optimizations.
- **Never:** delete accepted work, invent/renumber existing rooms, change lessons 1–5, auto-commit, push, merge, alter `VISION.md` or `ROADMAP.md`, introduce global save/progression/inventory, add new decorative passes, or take speculative design decisions outside this document.
- **Deliverables:** updated game code/assets/tests, short `CHANGELOG.md` notes, recoverable local diff, a single `tmp`/local review folder with screenshots and targeted browser walkthrough evidence, a stage-by-stage PASS / PARTIAL / BLOCKED report, and an explicit list of known defects deferred for later. If all goals finish, **stop**, do not pick additional roadmap ideas independently.

## Review checklist for owner

1. Can I climb the real tower and discover both routes, with correct visual/collision geometry?
2. Is Campanology a genuinely playable sixth class with a fair timetable and no damage to the original five?
3. Does the SHORT WAY show *me* at the right viewpoint only, or is there a clear technical reason not to implement it?
4. Does the opt-in prefect demo create a comprehensible choice, without changing the campaign?
5. Are evidence and undo paths sufficient to review each goal separately, rather than accepting one enormous opaque diff?
