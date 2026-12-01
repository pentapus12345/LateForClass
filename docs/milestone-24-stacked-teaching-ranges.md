# LateForClass — Milestone 24: Stacked Teaching Ranges

**Status:** Product design approved for Gate A implementation only; subsequent gates require separate owner acceptance.  
**Prepared:** 1 December 2026.  
**Baseline:** Owner-played and accepted four-class day through Cartography (Milestone 23 Gate C). Preserve committed source state, established deadlines, room IDs, streaming and clock fairness.  
**Relationship to the vision:** Conventional, physically possible but confusing multistorey school architecture, preceding the absurd curriculum and impossible geography in `docs/absurdity-and-impossible-geography.md`.

## 1. Why this milestone exists

The Upper Schools proved that stair choices can matter, but it is primarily another annex at a higher elevation. Now build **three genuinely stacked, occupiable floors above the same horizontal footprint** in an established wing already visible from the cloister. A player standing at the same corridor coordinate on the ground, first, and second floor must be in three different spaces, with windows overlooking the same court at three heights.

**Intended experience:** 'I recognize this window and corridor, but the door says 125 rather than 25. Am I one floor too high, or in the wrong historical range?' Correct floor-finding—not another lengthy sprint—is the new navigation problem. Route knowledge should let the player distinguish similar-looking floors and choose the right staircase. The whole structure must be physically coherent. No teleportation or context-dependent geometry yet.

## 2. Grounded geometry and invariants

The publicly inspectable `assets/schools/first-court.json` places the existing East Range corridor around **x=10…42, z=32…38**, with its main ground-floor boards centered at **(26, -0.25, 35)**, the court-facing wall around **z=32**, and its existing corridor ceiling at **y≈4.5**. Mathematics is in **Room 25**, canonical ID `ER-G-01`, behind the corridor near **(26, 0, 42)**. The East Range already has a small raised lookout/gallery and rooftop/finish assets. Existing First Court links and the courtyard tower are landmarks. These are design anchors, **not authorization to edit from rounded coordinates**: use the checked-out committed manifest, all room solids/colliders, GLB builder output and actual views to establish exact boundaries.

**Important source-staleness warning:** web snapshots of the school manifest sometimes lag the current committed four-class schedule. Codex must use the local committed checkout as authority, not a GitHub search snippet. The current game must remain playable through Mathematics, Latin, English Composition and Cartography.

Non-negotiable:
- Do **not** move, renumber, shorten, obstruct or change the existing Room 25 / Mathematics interior, its departure checkpoint, signs, original doors or any timed route.
- Do **not** bury an existing roof, tower, lookout, courtyard opening, window or upper-library gallery without replacing the visible architectural treatment coherently and checking sightlines from all sides.
- Do **not** introduce overlapping coplanar finish meshes, orphaned slabs or bright exposed junction faces. Earlier Upper Schools / Library Court defects must inform construction tests.
- The new rooms and corridors are truly above one another in x/z and disjoint in y; no fake stacked doors painted on an inaccessible façade.
- Do not require changes to the game's authoritative clock or school-day session logic for this milestone.

## 3. Architectural concept: the East Range Upper Schools (historic teaching floors)

Use the existing **East Range**, not the newer northern Upper Schools annex. This is a *vertical addition to the existing cloister-facing range* whose lower floor is already familiar. Give it a historic-institutional explanation: successive generations reused the same window rhythm and corridor plan, while teaching departments changed the furnishings and naming. From the courtyard, the roof and windows must read as one plausible multi-storey range, not independent boxes.

### Proposed footprint and elevations

Three principal circulation levels should occupy essentially the same x/z corridor run:

| Level | Provisional walkable elevation | Character | Public room numbering |
| --- | --- | --- | --- |
| Ground / G | existing y=0 | familiar, worn, dark oak, established Mathematics / map-store routes | existing **25**, **26** etc. unchanged |
| First / F | approx. y=4.6–4.9, subject to source survey | repeated windows and door positions; warmer oak, portraits, lesson notices | **125–127** (provisional) |
| Second / S | approx. y=8.2–8.8, subject to source survey | lower ceiling / subtle roof beams, older furnishing, different notices | **225–227** (provisional) |

The exact heights must be selected from existing clearance, beams and modeled façade; these numbers are not precise construction coordinates. Avoid placing upper corridors inside existing roofs or decorative geometry. **At least one first-floor room and one second-floor room should occupy roughly the same horizontal footprint** so the player can look at the same point on different floors and find different room numbers. Prefer **three rooms per upper floor** if the actual wall and stair clearances permit; two per floor is acceptable if fitting all three would produce cramped or implausible spaces. No more than one new wing/facade system.

The room numbers are a proposal, not an instruction to renumber old rooms. If the established East Range historical scheme makes `125/225` inconsistent, preserve the historical rationale and record the necessary adjustment *before* adding plaques. Stable canonical IDs should express area/floor, e.g. `ER-F-01` and `ER-S-01`, not derive gameplay identity solely from visible numbers.

### Similar but not identical corridors

Keep near-identical length, turns, window rhythm and door positions. Differentiate via low-key, stable cues:
- Ground: heavy flagstone or worn boarding, dark dado, familiar notice board and classroom traffic.
- First: worn oak boarding, restrained portrait sequence, a conspicuous long bench, different door paint and notices.
- Second: slightly lower upper roof, exposed beams, different wall lamps, teaching collections/cabinet and a characteristic skylight or narrow high window.

Do **not** make random rooms or ordinary corridor doors change identity. Once learned, a floor should always be the same floor. A player should eventually tell floor from sight, not just plaque numbers.

### Stair and route logic — intended final design

Provide three different stair **functions**, phased across gates:

1. **Public East Stair** (primary): reached from the eastern part of the ground corridor near the Library Court connection, serving G → F → S. It should be reasonably visible and wide enough to navigate without jumping.
2. **Old West Stair** (secondary): reached at the opposite, cloisterward end; serves G → F and stops there. A visitor who assumes it reaches S must recognize the error and change stairs on F.
3. **Upper Link Stair** (third, small): connects F → S near the central stretch, so a player using the West Stair has a viable, perhaps shorter, two-stair solution to reach the second floor without returning to ground. It must not undermine the Public East Stair or be hidden behind a locked classroom.

The plan should form at least **two meaningful floor-to-floor alternatives** with different costs and a recoverable wrong-stair choice. If the actual existing geometry makes these precise landing sites impossible without harming established rooms, adjust *within the same range* and record the trade-off; do not silently replace the concept with two unrelated towers.

### Lookouts and external recognition

Provide true windows into the court at all three levels; the same courtyard features should be visible at different elevations. Interior views toward ground-level landmarks should help orientation. The current decorative multi-level court façade must become consistent with the playable rooms behind it. No duplicate exterior wall blocking the player's windows; no exposed missing roof/wall from a high gallery viewpoint.

### Room identities and furnishing

For now all new upper rooms are plausible conventional school uses: Translation, Surveying, Natural Philosophy, Copywork, Essay Room, Examination Preparation, etc. Assign final names in keeping with historical range and available footprint. Reuse optimized models in modest quantities; at least one staged classroom upstairs should contain enough furnishings to make it an actual place rather than an empty labelled box. Avoid new large texture bundles in Gate A; record the startup budget, already marginally over 8 MiB.

No fifth class is scheduled in this milestone's architectural gates. Timed navigation through these floors is a later, separate approval once exploration proves the layout interesting.

## 4. Visual and accessibility requirements

- Real floors, stair treads, landings, under-stair and overhead collision; preserve y-specific room arrival volumes.
- Player can walk and reverse every public connection normally; no jumps needed to reach any floor.
- All visible guardrails must prevent accidental drops during ordinary navigation. Physical-fall hazards are deferred.
- Windows, walls, ceilings, trim, casing and signage must visually fit from both oblique and straight-on views. No z-fighting at slabs, lips, mitres or doorway reveals.
- Test sign legibility with door closed, partially open and fully open; arrows must point correctly from **the side a player reads them**.
- Follow area streaming's horizontal limitations carefully: two active floors share x/z. A new area should not assume an x/z required-region uniquely identifies its y-floor. Prefer grouping stacked floors in a coherent resident area and verify performance, or supply a minimal y-aware extension only with evidence and approval. No broad rewrite of the world architecture merely for convenience.
- Retain normal streamed startup rather than loading all regions at once; cold and warm traffic, browser asset caching and resource retention must be measured.

## 5. Implementation gates

### Gate A — Source survey and one genuine stacked slice (**approved for implementation**)

Construct a high-quality representative **G + F + S vertical slice** above a surveyed part of the existing East Range, including:
- a first-floor corridor segment physically above the ground hallway and a second-floor corridor segment above that, with aligned recognisable windows;
- at least one accessible, numbered room on each new level, vertically overlapping in x/z, fitted doors and appropriate but restrained furnishings;
- a **single working public staircase path** from ground to first to second floor, with safe landings and collision; this can be staged as a construction sample before the entire range is extended;
- plausible external elevation and roof/window integration, including first-person exterior views from cloister and lookout;
- an exploratory route to reach the slice and return to ground without special controls.

The first sample should occupy a contiguous portion of the eventual full-length stacked range, not a separate annex. If a fully accessible three-level sample cannot be safely tied to the existing ground range without overwriting critical geometry, **stop with exact conflicting source coordinates and a recommended alternate fit**. Do not improvise destructive edits.

**Do not** implement the West Stair, Upper Link Stair, six full rooms, a timed challenge, secret passages, impossible topology or an absurd classroom in Gate A. These belong to later gates.

### Gate B — Complete stacked teaching range (requires separate approval)

Extend similar circulation across a substantial portion of the existing corridor footprint; finish the planned first/second floor room set, Old West Stair, Upper Link Stair, windows, signs and meaningful routes. Survey all walls and surfaces globally to avoid the earlier piecemeal sign/finish defects.

### Gate C — Navigation/route calibration (requires separate approval)

Measure full first-person routes between G/F/S classrooms through alternative stairs, including wrong-floor and wrong-stair recovery. Evaluate whether these are cognitively distinct, not merely longer. Do not invent deadline values before real traversal measurements.

### Gate D — Fifth-class proposal (separate design and approval)

After actual player exploration, select a specific classroom, preceding-class departure, deadline and retry behavior. No timed-class changes without owner acceptance.

## 6. Gate A verification and review package

Provide one compact implementation report and screenshots from both inside and outside. Specifically:

1. **Survey record:** exact source wall/ceiling/roof and existing windows, elevations, proposed footprint, collision changes and proof Mathematics remains untouched; identify all existing models/variants affected.
2. **Matched visual views:** ground/first/second at the *same approximate x/z and facing*; first and second floor interiors; external court and tower/outlook from two elevations; stairs bottom/middle/top; every exposed floor/ceiling junction; room plaques with door open/closed.
3. **Runtime:** real player ascends and descends two floors, enters both new classrooms, walks back to established school, restarts/explores, and opens doors without collision, headroom or fall-through errors.
4. **Streaming:** ordinary entry with only initial areas resident, arrival and retreat, resource stability, zero unexpected holds and no 'Passage unavailable'; shader links and worst presented-frame gaps recorded as separate measures.
5. **Regression:** complete four-class school day (including Cartography), standalone Mathematics and Latin, current clock-fairness tests, sightline visibility including the *upper* viewing heights, and existing geometry checks.
6. **Budgets:** startup bytes compared to the *unchanged* 8 MiB target; report existing overage and delta attributable to Gate A, without silently changing the target. Reuse existing assets and prefer small optimizations; no major asset refactor in Gate A.
7. **Source and Git:** report commit SHA used, changed files and generated asset sizes. Leave changes uncommitted and unpushed until owner visual acceptance.

**Acceptance is primarily visual and experiential, not just a green test count.** The player must actually see three superposed usable corridors in the *same existing range*, not simply take a stair to a spatially separate wing.

## 7. Boundaries with the long-term impossible-school vision

This milestone **deliberately remains physically possible**. Later:
- Ordinary stacked corridors and plausible institutional numbering are learned first.
- Absurd classrooms (showers, boiler room, janitor closet) follow in credible service wings.
- Eventually a casino and airport share spatial coordinates via **deterministic approach-dependent architecture**; impossible connections link remote classrooms and corridors, including the official 'Interdimensional Studies' door.
- A recognizable grand hall can recur with different surrounding wings, depending on path history, without ordinary random doors changing destinations.

See `docs/absurdity-and-impossible-geography.md` for the authoritative creative details. Do not add portals, overlapping variant worlds or context-dependent meshes yet.

## 8. Roadmap numbering note

At the time of planning, the repository's older `ROADMAP.md` still reserves **Milestone 24** for 'Investigative class challenge — older names, numbers and clues'. The owner has now prioritized Stacked Teaching Ranges as the *next implemented milestone*. Preserve the older investigative challenge as **deferred and unnumbered pending roadmap reconciliation**; do not delete its content or implement it here. Because the whole file may differ locally from the publicly indexed copy, this standalone specification is the authoritative Gate A scope until the roadmap is updated from the exact current checkout. No Codex planning/rewrite of `ROADMAP.md` is required.
