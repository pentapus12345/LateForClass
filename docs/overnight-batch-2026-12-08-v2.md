# LateForClass — Overnight gameplay batch v2 (8 December 2026)

**Owner authorization:** This document approves the bounded, opt-in implementation tasks below, not unattended product acceptance. **Campanology and its six-class day are already implemented. Do not rebuild, re-time, or treat them as pending work.** `AGENTS.md`, current checked-out `VISION.md`, and the actual current source take precedence where this document assumes an outdated local layout.

## Desired result by morning

An intact, playable **six-class baseline**, plus (1) an **opt-in prefect / Hall Pass gameplay mechanic** with a real route-choice test, (2) an **opt-in seventh-class trial** using that mechanic and one small environmental interaction, and (3) a **feasibility-tested SHORT WAY self-sighting Easter egg**, implemented only if cheap and geometrically truthful. Deliver runnable review URLs, evidence, and a list of known defects. Do not spend the night extending the campus or decorating it.

## Stage 0 — Verify the starting point and safeguard it

- Inspect `git status`, `git worktree list`, the current branch, untracked files, `AGENTS.md`, `VISION.md`, `ROADMAP.md`, and the latest `CHANGELOG.md`. Examine any outstanding stabilization worktree and patches. **Do not blindly apply the old overnight package or reimplement its Bell Tower stage.**
- Verify **Campanology is built and playable as lesson six**, with its completed timetable, bell chamber, two access routes, retries and Restart Day. Check which earlier stabilization repairs are actually present in this checkout. If Campanology is not present, **stop rather than create a second implementation** and report the mismatch.
- Preserve the owner's local work. Work in one safe isolated worktree or in the current working tree only after confirming no other agent is editing the same files. Record a recoverable noncommitted patch/checkpoint, including new assets and tests. Do not `reset --hard`, discard files, overwrite independent changes, commit, merge or push.
- Capture quick six-class smoke and cold-start byte baseline. Existing nonblocking cosmetic defects should go on a known-issues list, **not** trigger unbounded cleanup.

## Goal 1 — Prefect and Hall Pass: a playable, deterministic mechanic

Implement this first in an explicitly **opt-in** scenario (e.g. `/?level=4&mode=explore&experiment=prefect` or a dedicated existing fixture). The ordinary six-class day and exploration must show **no prefect and no pass** until expressly enabled.

**The encounter:** One visible, old-school prefect watches a clearly signed **RESTRICTED PASSAGE** within a corridor already connected to an alternative public route. Use a broad existing corridor *only if its geometry safely supports the encounter*; otherwise use a small standalone test fixture with the same production interaction and clock code. The prefect must appear school-authoritative, not threatening or supernatural. Stationary supervision with visible turning/attention is acceptable; predictable bounded patrol is optional if it remains fully deterministic. No combat, pathfinding framework, random pursuit, or detection through walls.

**Player decision:** One Hall Pass is visibly obtained from a nearby issuing point with the existing `E` interaction. Show a concise temporary pickup confirmation and a small, readable 'Hall Pass' status. Do not implement an inventory system. Three reproducible outcomes: take the public detour unchallenged; cross the restricted area **with** pass and lose **4 school minutes** (= 4 real seconds at 60×); cross **without** pass and lose **60 school minutes** (= 60 real seconds at 60×). For a time debit, advance the *authoritative simulated school clock immediately*, **not** by making the player sit in a 60-second real-time freeze. The short 4-minute debit is also immediate; use a brief readable inspection feedback animation/overlay rather than freezing input for four real seconds. If a configured deadline is thereby crossed, failure is immediate and retryable, with no subsequent unnecessary wait.

**Fairness:** Enforce once per meaningful entry/crossing; prevent rapid re-triggering when standing still; require exit/rearm for a new encounter; preserve controls and focus/pause semantics; no remote detection or penalty from behind walls. When the pass is present, the prefect acknowledges it but does not consume it in this prototype. Restart and Retry clear ownership, inspection state and the clock debit. Signs explain the restriction without excessive handholding. Prefer stable entity and item IDs over hardcoded positions in Game.

**Tests:** Pure logic/unit tests for pass acquisition, 4-minute/60-minute debit, deadline crossing, pause/focus, encounter rearming and reset. Chrome walking demonstration of all three choices. Confirm unflagged standard day and exploration are unchanged. If the authoritative session cannot safely support a time debit with a narrow interface, make a proper small isolated session API; do **not** directly mutate HUD strings or implement a parallel clock. Stop this goal if fixing it demands broad session-state refactoring.

## Goal 2 — Experimental seventh lesson: Institutional Conduct

Give the new rules **a reason to exist**. Add a seventh lesson **only** to an opt-in experimental extension of the completed six-class day. For example a separate `mode=day&experiment=conduct` route or approved existing development entry point. **The ordinary six-class day must remain six lessons** until owner review.

- Provisional class: **Institutional Conduct**. Use one **existing, accessible, unused classroom** whose route from the completed Bell Chamber can support a legitimate public detour and an optional restricted shortcut. Candidate **C-104 · History Studies** is a candidate only, **not an instruction to use it irrespective of route geometry**. Pick the actual room by inspecting current manifest and routes; preserve its canonical ID and existing public room code. Do not create arbitrary new classrooms just to stage the lesson.
- Start at the real **post-Campanology departure checkpoint**, not a guessed spawn inside solid geometry. Pick a bell time based on **measured active-time routes** (public route; pass+shortcut route; restricted no-pass route), including predictable novice wrong turns. Choose a fair but meaningful deadline that rewards understanding without making the public route impossible. Record the chosen times, route samples and rationale. Do not alter earlier six lessons' timings or records.
- The prefect restriction should present a **meaningful spatial choice**: detour, fetch a pass then take the shorter route, or accept a costly penalty. A no-pass 60-minute debit should usually make this lesson late, clearly and immediately, but **never** make a mandatory encounter unavoidable.
- Include **one small, physical environmental interaction** on the experimental route: for example a manual latch/service gate opened with `E` that stays open for the attempt and restores on Retry/Restart. It must be visible, grounded in the school's architecture, have matching collision and a distinct purpose in route choice. Avoid creating a generalized keys/gates/inventory system. If a clean placement is impossible within current geometry, use a small bounded fixture for this mechanic rather than obstructing an accepted school route.
- Verify door interactions, route choice, arrival, deadline, failure, Retry from current leg, Restart Day, streaming and backwards traversal. Provide one uncut keyboard walkthrough of at least two different successful choices and one no-pass failure. Record measured times. No stealth horror mechanics.
- If there is no fair existing route without structural redesign, **deliver Goal 1 as a complete opt-in challenge and record this goal as blocked**; proceed to Goal 3. Do not fabricate impossible timing numbers or corrupt the approved school topology merely to claim a seventh class.

## Goal 3 — SHORT WAY self-sighting: feasibility first, tiny implementation conditional

At the right angle, the player should be able to catch sight of their own old-fashioned uniformed silhouette through the Great Hall SHORT WAY. It must derive from the **player's actual transformed position/pose**, not a mannequin scripted to occupy a likely viewpoint. Examine real portal camera, source-to-destination transforms, clipping and recursion. Check whether a player proxy visible **only in the correct portal pass** is achievable without additional portal recursion or sizable engine changes.

- **If feasible cheaply:** implement a simple low-detail school-uniform player proxy (blazer, satchel; no faces or customization). It must match movements, turns, crouch only if supported, and jumps. Hide it from the normal first-person view and from incorrect non-portal passes. Use existing portal passes if possible; test both SHORT WAY directions and the two Great Hall balcony portals.
- **If infeasible or unclear:** do **not** add fake scenery, recursive rendering, or a custom avatar system. Produce `docs/short-way-self-sighting-feasibility.md` showing exact geometric condition, portal transform reasoning, observed blocker, and a focused test or screenshot. Record as feasible/not feasible; leave current portals untouched.
- Always protect startup transfer, frame cost, area unloading/re-entry, and existing portal clipping.

## Goal 4 — Packaging and combined verification, not another feature

- Produce a single local review index, `docs/overnight-batch-review-2026-12-08.md`, with: baseline verified, goals finished/blocked, URLs to exercise every feature, controls, settings/flags, screenshots/recordings, measured route times, startup and frame costs, tests passed/failed, every flaky run with cause if known, and outstanding visual bugs. Do not claim an experimental seventh lesson is part of the approved campaign.
- Focused checks while implementing; one complete Node + Chrome regression at each significant shared-engine change and a final six-class campaign run. Include standalone SHORT WAY checks, Great Hall balconies, Campanology conventional and alternate entrances, streamed unload/re-entry, Retry and Restart Day.
- Run the whole-school geometry audit in **read-only/report mode** if it already exists; do not relaunch broad stabilization or repair minor unrelated findings. Maintain the previously achieved **under 8 MiB cold-start goal** where practical; new optional assets must be deferred. If new features push default startup over budget, fix local loading or report a blocker rather than quietly raising the budget.
- Keep working until the approved gates are finished **or** a genuine blocker requires user design approval; do not skip all later independent goals solely because an optional feature proved infeasible. Limit repeated attempts: after two materially different failed fixes for one blocker, document and move to the next independent goal where safe.
- **No automatic commits, pushes, merges, destructive Git operations, broad portal-engine rewrites, or edits to `VISION.md`/`ROADMAP.md`.** Implementation results in `CHANGELOG.md`, review in the new review file. Leave all code and assets reviewable and recoverable.

## Priority if running out of capacity or context

1. Preserve six-class baseline and safety.
2. Deliver a working playable prefect/pass demo with all three outcomes.
3. Make an opt-in Institutional Conduct seventh-class trial if geometry and clock permit.
4. Assess self-sighting; implement only if low-risk.
5. Consolidated evidence and report. **Never sacrifice the baseline to complete a lower-priority goal.**
