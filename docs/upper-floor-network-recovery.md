# LateForClass — Upper-Floor Network Recovery

**Status:** Architectural design for owner-approved implementation gate; not yet built.  
**Prepared:** 5 December 2026.  
**Baseline:** Five-class school day; accepted Great Hall/SHORT WAY/LONG WAY; South and East Court reconstruction and repaired stairs. The most recent finish pass is pending commit/owner review.  
**Supersedes:** Any proposal to add isolated rooms or extend the East Range's highest floor with another short dead-end corridor.  
**Source precedence:** The current local game checkout is authoritative for exact geometry. The public `assets/schools/first-court.json` snapshot inspected during planning supports the known floor elevations and room arrangement, but may lag uncommitted finish work.

## 1. Problem and desired outcome

The player can navigate the South/East Court first floor at Y=2.90 m and reach the East Range first floor at Y=4.86 m, but the East Range's second floor at Y=8.60 m remains essentially a small branch served by the Public East Stair. The existing second-floor room 225 is a destination, not part of a compelling network. A large quantity of the school exterior suggests further inhabited storeys, but upper-level movement has limited choices.

**The task is topology first, architecture second, room dressing third.** The player must be able to walk onto the highest floor, move through a substantial *different part of the school*, and descend by another staircase. The player must have choices and recoverable wrong turns, not merely a longer out-and-back corridor.

## 2. Existing floors that must not be conflated

| Area | Existing traversable elevations | Preservation |
| --- | --- | --- |
| South Court and East Court reconstructed ranges | Y=0.00 and Y=2.90 m | Keep two-storey historic roofline, all Rooms 16–20 and 116–120, windows, Reception stair and first-floor court route |
| East Range | Y=0, Y=4.86, Y=8.60 m | Keep Mathematics 25, Translation 125, Natural Philosophy 225, Public East Stair, lookout and tower sightline |
| Old Library gallery | Y=2.40 m | Do not invent a level connection to Y=8.60 or force two long retrofit bridges |
| Upper Schools gallery | Y=3.24 m | Keep existing Great/Servants' Stairs and Cartography route |

The difference between Y=2.90 and Y=4.86 already requires a genuine stepped connection; Y=8.60 is *not* the same level as a neighbouring two-storey building's first floor. No floating bridges, discontinuous stairs, or magical elevation changes in this conventional architecture phase.

## 3. Approved network concept: High Teaching Wing

Build a **new, architecturally substantial high teaching wing** connected at the existing East Range Y=8.60 floor. This new wing is **not** a third floor placed directly on top of the original two-storey South/East Court façades. It has its own external walls, roof, interior volume and load-bearing relation to existing circulation. Its exact footprint must fit the current school geometry, preserving the Mathematics roof, tower sightlines, Great Hall and West Walk circulation below.

### Required graph (topological requirement, not guessed dimensions)

```
Reception / First Court ground (Y=0)
        | Reception Stair
South Court + East Court first-floor loop (Y=2.90)
        | existing North Link (stepped transition)
East Range first floor (Y=4.86)
        | Public East Stair
East Range second floor: Room 225 (Y=8.60)
        | NEW high-level horizontal connection
High Teaching Wing: multiple bays and branches (Y≈8.60)
        | NEW independent stair with landings
East Court / South Court first-floor route (Y=2.90)
        | Reception Stair
Reception / First Court ground (Y=0)
```

**Two distinct high-floor exits** are required for a true high-floor loop rather than a cul-de-sac. At minimum, the existing Public East Stair and the *new independent stair* must terminate at different usable points. More ambitious future cross-links may branch toward the tower and Great Hall Gallery, but **those destinations are reserved, not implemented now**.

### Size and lived experience

- The new wing needs a meaningful sustained walk: **at least 25 m of traversable upper-level circulation beyond the existing small Room 225 spur**, not merely a 25 m tape-measured path doubled back around a tiny footprint. Record unique path length, not repeated traversal.
- At least **three distinguishable functional spaces or classroom bays** along this new route, with multiple doors, windows and authentic corridors, not three closet-sized cubes lined up in an otherwise blank hall.
- A junction offering at least two route decisions and a destination visible from a different wing/window; the player should be able to mentally locate themselves in relation to the court.
- The first and second floors need architectural differentiation, but not random identity switching: signs/room numbering must accurately identify floor, building and staircase destinations.
- The alternative staircase must actually reach the established Y=2.90 first-floor court network or a clearly connected Y=4.86 corridor; it cannot terminate in another newly created isolated room.

### Exterior and interior coherence

The new wing must make visual sense from the court and existing higher viewpoints. Facade windows should have inhabited backs; the roof should fit the stair head and upper corridor. Preserve original window and roof elevations of the South and East Court ranges rather than artificially stretching them to accommodate Y=8.60. Do not intercept protected bell-tower sightlines; do not place floors through the slate Mathematics roof. Where a proposed alignment conflicts, change the new wing's footprint rather than damage protected architecture.

Use the established First Court architectural materials and finish conventions from Scholars' Passage, including finished reveals, complete wall returns, fitted beams/ceiling junctions, and shared material assets. Do not leave large bare cuboids, unfinished stairs or projection faces. Fit geometry before running all-model builds.

## 4. Scope and boundaries of the next gate

**Included:** a new high-floor branching wing; a genuine horizontal connection at Y≈8.60; multiple rooms/landmarks; a *second independent descent*; full architectural fit and human-playable navigation; clear stairs/signs; new focused regressions. May reuse previously rejected experimental components selectively, but do not inherit a disconnected layout merely to save code.

**Excluded:** sixth scheduled class; Great Hall Gallery; jumping from heights; bell-tower summit; another impossible-space mechanic; forced retrofit bridges to Old Library; broad engine/streaming refactoring unless a demonstrable small change is essential. Those are separate later gates.

This is a single acceptance slice: it is **not done** until a human can enter the upper floor from one staircase, explore a meaningful section of a different wing, and come down a different staircase without teleporting or dropping to the ground before the planned descent.

## 5. Gate staging to avoid another failed half-build

**Gate A — Network shell:** Build the complete graph with accurate footprint, upper floor, independent stair, landings, walls and roofs, enough room volumes to prove scale. No cosmetic shortcuts: show first-person screenshots and walk it end to end. Stop for owner approval before furnishing more rooms.

**Gate B — Inhabited rooms and visual finish:** Furnish/identify the rooms, fit windows, doors, wainscot, arches, lintels, ceiling beams, finish the whole route and correct the visual seams. Confirm each visible exterior bay corresponds to meaningful interior space.

**Gate C — Navigation calibration:** Add differentiated signs and route measurements, deliberately include a plausible wrong-stair recovery, then owner playtest; optionally plan Great Hall Gallery and tower connections from the established network. Only later discuss a sixth class.

## 6. Acceptance tests that matter

1. **Independent user route:** starting from Reception, reach the existing Room 225 at Y=8.60 by the Public East Stair; cross into the new High Teaching Wing; visit at least three distinct upper spaces; descend a separate new staircase into the court first-floor network; return to Reception. Reverse the route without teleportation.
2. **Second-floor access and exploration:** neither the new wing nor its stairs ends in a single dead-end closet; show distinct branch options and multiple room entry points.
3. **Bad approaches:** normal keyboard movement from the sides of both new stairs, no jumping, direct position injection or altered global step height. Test riser edges and transitions, which previously broke despite a centreline test passing.
4. **Visibility:** inspect original court façade, tower/lookout, mathematics roof, Great Hall exterior and new wing from inside/outside. Record unobstructed/affected views; do not claim a pixel-identical scene if the addition should be visible.
5. **Visual quality:** match live first-person screenshots of every major joining corner, stair and landing, showing coherent period materials and no unfinished exposed rectangles; inspect real generated GLB hashes/cache revision.
6. **Regressions:** five-class day and SHORT WAY unchanged; streamed transition and return, room state, cold and warm asset behavior and startup-size delta.

**Rejected even if all tests pass:** any layout which only increases nominal walk distance, adds a few tiny rooms off one staircase, forces the return along the same route, fails ordinary off-centre stair traversal, or contains visibly unfinished geometry.

## 7. Evidence and reporting

The implementation report must include: top-down graph with elevations and named entrances, unique traversable lengths, exact new stair endpoints, list of new rooms, marked exterior photos and interior captures, normal-controller bidirectional traversal, off-centre stair tests, any sightline trade-offs, startup/performance delta, and a clear remaining-inaccessible-bays list. Full headless regressions only at final submission; focused checks during work. Do not hijack the owner's Chrome window.

No automatic commit or push. Owner playtest approves every gate. The designer (ChatGPT) maintains the design documents; Codex implements and records implementation facts in CHANGELOG only.
