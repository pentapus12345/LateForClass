# LateForClass — Milestone 25: The Upper School Network

**Design status:** Revised after 4 December 2026 Gate A geometry stop. The original westward extension is rejected; **revised Gate A (eastern turn / cross-range continuation) is approved for implementation subject to the explicit clearance stop conditions below**. Owner review required between gates.  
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

Retain the current three-level eastern slice, then make its two upper corridors long, room-bearing circulation. The 4 December survey conclusively rules out westward extension on the existing x/z alignment: it destroys the lookout-to-bell-tower sightline, while a rearward shift would intersect the Mathematics roof. **Do not retry the westward scheme.** The approved replacement extends both upper corridors **east through the present X≈42 gables, then turns north along West Walk near X≈48 toward Z≈46**. This is explicitly a **cross-range expansion**, not a claim that the entire new corridor overlies the ground-floor East Range. Keep the existing 11.29 m physically stacked sample and make its two upper levels part of a genuinely longer, connected, architecturally supported L-shaped route. Avoid exposed sky bridges or a floating deck. The first- and second-floor continuations should be vertically related to each other and should read as inhabitable upper storeys above the established ground circulation.

**Do not force a full 20-m straight corridor or move the lookout.** Preserve the original design goal of more extensive directly stacked floorplates for a future wing that is designed for them from the outset.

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

### Gate A — East Range upper-floor cross-range continuation (**REVISED; IMPLEMENT NEXT**)

**Decision and source of measurements (4 December 2026).** The previous Gate A stopped without edits. Its measured 11.29 m clear span cannot be lengthened westward while preserving protected architecture: the proposed slab would intercept 2,015 of 2,133 sampled bell-tower sightline rays; a full-volume extension intersects all 2,133. The lookout ray crosses the proposed volume at `(29.52,6.40,37.82)` and `(25.94,8.75,35.00)`. Mathematics roof occupies X 22.25–30.56, Z 38.105–45.895 and reaches Y 6.155; at Y=4.86 the narrow rear strip between Z=37.0 and the roof is only 1.105 m before finishes. These measurements come from the user's latest Codex report; they are not independently remeasured here. Their geometry is consistent with the supplied manifest/builders. **Abandon the westward proposal.**

**Approved circulation concept:** retain the existing G/F/S East Range slice, extend **both** F (Y=4.86) and S (Y=8.60) through the existing eastern X≈42 gables, turn toward the West Walk alignment around X≈48, then run north to approximately Z≈46. This yields an *estimated* ~28 m continuous upper circulation on each level, including existing 11.29 m; build-stage as-built lengths must be measured. The turning section crosses over the existing Library Court entry and part of West Walk. It is therefore a **coherent cross-range upper addition**, not a westward East Range extension or a pair of elevated pedestrian tubes. Do not extend toward the Great Hall beyond its protected west edge X=52, or obstruct its arches, SHORT WAY, LONG WAY or Utility Closet. Allow space for two new classroom bays per upper level only where real clearance permits; keep existing 125/225.

**Construction requirements:**
- Treat the east gable openings and turning upper block as one plausible structural composition, supported and enclosed from the ground-level architecture. Provide aligned first/second-floor circulation, exterior walls, real roofs, stairs/thresholds as needed, working windows and safe parapets. Preserve the public ground-level library entrance and West Walk below, with their full practical head clearance and unmodified navigation.
- Inspect and fit the existing Library Court entry roof/soffit around Y≈3.55, neighbouring Book Office/Catalogue roofs, ornamental facades, the Great Hall western edge and windows. A corridor floor at Y=4.86 is not automatically clear just because its centreline is unobstructed. Resolve *local* roof-and-wall junctions without modifying landmark geometry. Never create a slab through an occupied building or a structurally implausible hanging corridor.
- Maintain unobstructed tower lookout sightlines, original windows and all ground-floor links. Protect the Great Hall sightlines and the Book Office entrance. Preserve all five scheduled classes, Short Way and Long Way in their accepted form.
- Make the cross-range segment long enough to feel useful and contain multiple recognisable architectural bays and room entrances, not another 5-m bridge. Maintain stable floor-specific visual differences. Both F and S must remain walkable and have measurable additional distance.
- Accommodate actual streaming boundaries and overlap of x/z across different y; verify correct collision, area residency, unloading and return. Keep architecture streamed on demand and monitor the existing over-budget startup transfer.

**Hard stop before extensive construction:** If the **West Walk or library-entry roof clearance**, the **Great Hall envelope**, or **existing occupied upper volumes** make the outlined L-shaped block impossible without destroying protected architecture or reducing ground-level access, stop and report the specific exact collision and one alternative. Do not shift back west, remove the roof, close the existing West Walk, or substitute another tiny sample. Small local fitting changes are acceptable if the protected routes and the essential L-shaped network remain.

**Acceptance:** owner can walk a substantially longer F corridor and S corridor via the X≈42→48 turn, passing multiple coherent bays and classroom entrances; upper floors remain accessible from Public East Stair, existing 125/225 work, and original ground-level circulation remains intact. Provide photographs inside each level, from courtyard, West Walk, lookout and Great Hall approaches; report exact geometry, crossing clearances, route distances, startup delta, sightline survey and normal streamed entry/re-entry. Headless focused tests throughout, one full suite at the end. **This gate need not yet create an independent elevated loop or second staircase**; those remain Gates B/C.

### Gate B — Construct adjoining multistorey range and direct upper-level links (**requires owner approval after A**)

Use the newly built Gate A upper-level turn as an anchor for a genuinely adjacent, multistorey wing, with meaningful upper corridors and direct F/S horizontal links to the existing route. Include ordinary ground connections and an independent stair. Preserve all known landmark view cones and Great Hall/service footprints. Build a *network*, not isolated structures with a ground-only connecting walk.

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

## 7. Pending design opportunities (do not implement in Gates A–C)

- A **Great Hall Gallery**, entered from a remote high-floor corridor, above the hall and overlooking the dais; eventually a deliberate jump-down route with consistent fall/recovery behavior. Not an ordinary stair accessed only inside the Great Hall.
- A navigable **bell tower with a summit classroom**, multiple entrances at different elevations and at least one high-level route from the future upper network. Avoid using the protected tower lookout as a new construction footprint.
- No sixth lesson, hall gallery jumping mechanic or tower summit class until the connected-floor layout is built and the owner has approved it.
