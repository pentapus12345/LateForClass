# LateForClass — Milestone 25: The Upper School Network

**Design status:** Approved architectural direction; **Gate A is the only authorized implementation gate**. Owner review required between gates.  
**Prepared:** 4 December 2026.  
**Current gameplay baseline:** Accepted five-class school day, ending in **Applied Maintenance — Great Hall Utility Closet**; accepted reversible open-arch SHORT WAY; preserve the subsequently extended Cartography allowance and all established lesson state, retries, clock fairness, room IDs and streamed areas. The local source snapshot used for the detailed geometric anchors below predates the Great Hall and fifth-class implementation: **Codex must read the current committed checkout for exact construction geometry**. This caveat is not an invitation to redesign the plan.

## 1. The design decision

Build a **connected, substantial three-dimensional school**, not another small three-floor demonstration. Players should be able to reach upstairs classrooms, follow long upper corridors, transfer between building ranges **without returning to ground level**, and descend elsewhere. Correct-floor navigation must matter. Preserve an internally coherent, *physically possible* campus here; SHORT WAY remains the intentional, isolated impossible connection in the Great Hall.

**Priority order:** (1) long usable upper-floor circulation; (2) an interconnected upper-level network across ranges; (3) stairs with distinct destinations; (4) classrooms and furnishings; (5) measured navigation; (6) optional sixth class later. **Do not prioritize decorating a few small rooms instead of solving circulation.**

### Concrete experience requirements

- Upper corridors must extend for **a meaningful uninterrupted distance**, with several doors or architectural bays, not just the current short segment. Target approximately **20 m or more of walkable corridor per extended East Range upper level**, if possible within preservation constraints; the exact adopted length must be measured and reported. This is a quality target, not permission to bulldoze protected geometry.
- From one continuous upper-level excursion, the player can visit **at least two distinct ranges or wings without descending to ground level**. By the end of the milestone, a traversable route **ascends in one building and descends in a different building**, with at least one alternative upper-level path/loop.
- Two floors should share substantial x/z alignment and window rhythm but differ in stable, readable architectural cues. Room numbers must support learning, not randomize.
- The new wing must be **substantial and deliberately connected**; do not produce an isolated annex reachable only by its own ground-floor stairs.

## 2. Source-grounded geometry and existing constraints

These anchors are from the owner-supplied `first-court.json` and the Milestone 24 Gate A record. They are approximate design constraints, **not final build coordinates**.

| Element | Confirmed reference | Architectural consequence |
| --- | --- | --- |
| East Range ground corridor | x ~10–42, z ~32–38, y=0 | Protect original circulation and Mathematics access |
| Gate A stacked portion | x ~30.35–42, z ~32–38 | Expand meaningfully beyond this limited eastern sample |
| First / second corridor floors | y=4.86 / y=8.60 | Proposed connected wing should match these levels where practical |
| Existing upper classrooms | 125 Translation (`ER-F-01`); 225 Natural Philosophy (`ER-S-01`) | Preserve both room IDs, floor elevations, door behaviors and recognizability |
| Classroom bay | x ~37.32–42.18, z ~38–43.58 | Existing occupied upper space: don't route passages through it |
| Mathematics | Room 25 (`ER-G-01`), x~22–30, z~38–46 | Existing roof/volume requires a coherent upper-range roof redesign, not an overlapping slab |
| Mathematics roof | projects west of x~30.13, reaches y~6.12 | **Known obstruction** to a casual first-floor corridor extension |
| Existing lookout | y~1.44, x~34–37, z~40.56–42.75 | Preserve verified bell-tower sightline and current lookout use |
| Old Library gallery | y=2.40, begins around z=58.5 | Not directly level with East Range first floor; earlier two-bridge proposal was rejected |
| Upper Schools gallery | y=3.24 | Not an automatic same-level connection; do not silently route through roofs |
| Great Hall | approved x=52–76, z=27–44.5 | **New protected landmark.** Do not put the connecting wing/bridge through the Great Hall, SHORT WAY mouths, LONG WAY or closet service route |

The accepted Gate B1 geometry survey found that connecting the East Range to the Old Library gallery would require two independent long crossings, about 2.46 m of vertical adjustment on each, and would threaten the West Walk and oriel. **Do not resurrect that scheme by default.** It is not the selected network architecture.

## 3. Proposed architectural solution

### A. Expand the East Range *as a coherent building*

Retain the current three-level eastern slice, then make its two upper corridors long, room-bearing circulation. Favor extending westward **within the East Range's historic alignment** because this allows the player to recognize the ground-floor plan from upstairs. Treat the Mathematics roof collision as a real design problem: the upper structure must be integrated with redesigned roof volumes, setbacks or a different surveyed partial alignment that leaves the existing Mathematics room, lookout and court view untouched. An unsupported floating deck or a corridor intersecting a pitched roof is unacceptable.

If extending west in the expected line makes a credible school impossible without sacrificing protected views, **stop with the exact occupied volumes and propose a measured alternative at the same architectural scale**. Don't implement an 8-metre substitute and declare the milestone done.

First-floor rooms continue the 12x numbering (existing 125); second-floor rooms continue 22x (existing 225). Provisional additions may include 123–124, 126 and 223–224, 226, but **final numbers must follow approach/walking order**, avoiding conflicts with established rooms. Stable IDs: `ER-F-*`, `ER-S-*`. Keep the public stairs and room 125/225 where they are. Match window rhythm across all three levels; distinguish by wood finish, teaching collections, notices and roof beams. Avoid large new textures if existing assets suffice.

### B. A new neighbouring multistorey teaching wing — not an elevated bridge retrofit

Build a coherent **adjacent range** with ground, first and second levels planned together, connected into the East Range's upper circulation at aligned floor levels y=4.86 and y=8.60 (or through short, physically credible stepped transitions). This must be a real building with a plausible façade and roof, not two thin connecting tubes over the court.

**Siting principle:** Extend from an actual free or replaceable edge of the existing school **after overlaying the current geometry**, especially the finished Great Hall and all existing service paths. Preserve the bell tower, lookout, current courtyard views and public walks. We have not validated a numerical footprint for the new wing from the post–Great Hall checkout. **No precise new-wing coordinates are approved yet**. Codex may fit the detailed footprint *within the chosen circulation concept* while implementing Gate B, but must report and stop if none can satisfy protected volumes; no detached annex or forced bridge as an expedient.

Target at least one physically continuous **first-floor cross-range link**, one **second-floor cross-range link**, and a different staircase in the new wing. Include ordinary interconnecting ground circulation, but it may not be the only connection.

### C. Stairs and route topology

The circulation graph at milestone completion must include:

```
                         SECOND (y≈8.60)
 East Range S ========== New Wing S
       |      \            |
       |       \ Upper      |  Wing stair
       |        \ link      |
 East Range F ========== New Wing F
       |                  |
       | Public East      |  Different ground exit
       | Stair            |
 East Range G --------- New Wing G
```

`==========` denotes **walkable horizontal links between ranges**; `|` denotes stairs. The diagonal is an **optional** alternative vertical link, not a physically impossible ramp. At least one path should ascend at Public East Stair, transfer into the new wing upstairs, and descend by the new wing's staircase without touching ground in between. If the first/second level connections are in the same end bay and the route remains trivial, extend the circulation before acceptance.

Different stairs should have different reach: Public East Stair G↔F↔S; an additional stair G↔F only, and/or an upper link F↔S, such that wrong-stair recovery is understandable. The precise secondary-stair placement is a Gate C decision informed by the built wing, not a reason to obstruct Gate A.

## 4. Gate plan and ownership

### Gate A — Full-length East Range upper-corridor extension (**IMPLEMENT NEXT**)

**Scope:** Extend existing first and second floors substantially in the historic East Range; integrate roofs, walls, windows, floor slabs, collision and doors. Fit at least **two new accessible room openings on each of F and S** where the physically possible layout permits; actual room use/furnishings can be restrained pending later details. Keep room 125 and 225. Existing Public East Stair must still reach both. Test and measure the actual two long upper corridors; they must read as one coherent range and not a second isolated annex.

**Hard preservation:** protect Mathematics 25 and Map Store 26, existing lookout/bell-tower view, East Range links, current five-class school day and Great Hall/SHORT WAY/LONG WAY. Use a coherent roof and structural envelope above the extended upper floors. No sixth class, no new impossible link, no neighbouring-wing implementation yet.

**Acceptance requires:** clear before/after overhead and courtyard views; long same-coordinate comparison across all three floors; room entrance and stair tests; the owner can walk along a meaningful upper corridor rather than a tiny platform. Target ~20 m per upper level unless a documented approved alternative accomplishes the same experience. No disguised eight-metre extension.

**Stop condition:** If existing roof, building density or bell-tower sightline prevents an architecturally credible extension at this scale, STOP before altering geometry and report exact volume conflict plus a *specific* alternative scheme preserving the desired long upper circulation. Do not have Codex spend time trying multiple speculative variants.

### Gate B — Construct adjoining multistorey range and direct upper-level links (**requires owner approval after A**)

Use the site-aware circulation concept above to build the new wing with meaningful upper corridors and direct F/S horizontal links to East Range. Include ordinary ground connections and an independent stair. Preserve all known landmark view cones and Great Hall/service footprints. Build a *network*, not isolated structures with a ground-only connecting walk.

### Gate C — Alternative stairs, loops and wrong-floor navigation (**requires approval**)

Add different-service stair routes, ensure upper loops with meaningful choice, verify floor identity and room numbering, and measure alternate paths/wrong turns. Finalize room furnishing and signs in context.

### Gate D — Timed sixth-class design (**not authorized yet**)

Choose the next subject, destination, checkpoint and deadline only after the upper navigation has been personally explored and measured. No class design or timetable changes in Gates A–C.

## 5. Engineering invariants and tests

- Preserve existing five lessons and their latest accepted times, checkpoints, retries and school clock. The owner has changed Cartography's deadline since the attached historical snapshot, so always read current local schedule; **do not reset it from an old design file**.
- No edits to the approved Great Hall footprint, archways, SHORT WAY reciprocal transformations, LONG WAY or Utility Closet.
- Match the present modular manifest/area, Blender GLB builders and stream/residency architecture. Same x/z on multiple floors is expected; y-aware room arrival/collision is required. Reuse existing architecture/materials where possible.
- No slab intersecting an existing roof; no zero-thickness facades, z-fighting, missing reveals, stair gaps, or rails that players can pass through. Respect sign mounting and door swing.
- Include cold/warm boot and streaming tests, re-entry after unload, fixture regression for SHORT WAY, five-class day smoke checks, and actual movement through every newly added stair/room. Don't test only with all areas pre-activated.
- Protect the established **8 MiB cold-start budget**. Baseline was already over: last reported ~8.68 MB after Applied Maintenance. Record exact delta, and avoid introducing unnecessary startup-resident models. Architecture added to streamed areas should stay on demand where feasible.
- Use headless Chrome in a separate browser profile, never hijack the owner's personal window. Run focused tests during work and full suite at gate completion. Owner performs actual gameplay review.
- Keep implementation findings concise in a gate-specific record or CHANGELOG; ChatGPT manages architectural design documents and updates. **No automatic commit or push.**

## 6. Owner review questions

1. Can I spend a meaningful stretch of time on each new East Range upper floor, passing multiple doors, without immediately returning to a stair?
2. Can I recognize the same courtyard and building rhythm at different heights without floors looking copy/pasted?
3. Does the extended façade remain plausible from the courtyard, lookout and Mathematics approach?
4. Do the existing fifth-class and Great Hall jokes still work exactly as before?
5. Does Gate A finally feel like a substantial piece of school, even before the neighbouring wing arrives?

**Gate B cannot be approved simply because Gate A tests pass; owner must experience the enlarged corridors first.**
