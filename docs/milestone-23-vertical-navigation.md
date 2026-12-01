# LateForClass — Milestone 23: The Upper Schools and Lower Passage

**Status:** Gate A architecture blockout implemented for product-owner gameplay review.  
**Prepared:** 30 November 2026  
**Authority:** This file defines the proposed vertical-navigation experiment. It does not alter the approved Milestone 22 school day, the existing VISION.md, or the code. Implementation needs a separate explicit approval under AGENTS.md.

## 1. Why this milestone exists

Milestone 22 established a three-class school day in one continuous school: reception → Mathematics (Room 25) → Latin (Room 42) → English Composition (Room 14), with leg checkpoints and fast retries. Do not change that sequence, its deadlines, the timetable presentation, or clock fairness.

The next challenge is not to add another long hallway. It is to force the player to understand *which level connects to which*, and why a staircase that appears useful may lead to the wrong gallery. Successful navigation must depend on understanding a stable, coherent three-dimensional building.

The proposed addition is **the Upper Schools**, a former teaching annex appended to the north side of Library Court, with a raised gallery, two non-equivalent staircases, and a lower service passage. It should feel like an old English college rebuilt over several centuries, not a generic dungeon or interchangeable corridor kit.

### Design principles

- One continuous, physically coherent world. No portals, teleportation, moving door destinations, or impossible-space variants yet.
- Every passage, stair and landing has an understandable architectural function and a believable historical explanation.
- Multiple routes must not be cosmetically different variants of the same short hallway. Vertical choices should have measurable navigation consequences.
- The annex needs recognisable landmarks from multiple floors: a tall window, enclosed stair tower, visible gallery or a courtyard prospect. The player should be able to mentally triangulate their position.
- Allow the player to see intriguing unused spaces and views without requiring those spaces to be complete in Gate A.
- Floor changes must feel physically traversed. No elevator, teleport or menu-based floor transition.
- New geometry must be built with coherent visual finishes, correct door surrounds and usable signage at the initial construction stage; do not knowingly repeat the Library Court sign and exposed-return problems.

## 2. Existing-school integration: verified facts and unverified coordinates

The published `assets/schools/first-court.json` registers six areas: `gatehouse`, `west-cloister`, `east-range`, `library-gallery`, `north-teaching`, and `book-passage`. The source records the existing junctions between `library-gallery` and `north-teaching`, between `library-gallery` and `book-passage`, and between `book-passage` and `north-teaching`. Keep all these intact.

**Primary proposed connection:** a new doorway from a suitable *outer wall* of the existing **North Teaching Range** into the Upper Schools' lower entrance vestibule. This is conceptually a northward expansion, not an invitation to assume any particular wall coordinate. The exact aperture, approach volumes and position must be derived from the current geometry before implementing them. It must not destroy existing classroom thresholds, windows, court views or navigable loops.

**Secondary proposed connection:** a different ground-level approach from the **Book-carriers' Passage** to the annex's lower passage, making a meaningful loop back into the annex. This should follow an existing usable exterior face or believable connecting service structure, not punch through occupied rooms. If physical review reveals no credible second opening at the desired locations, revise the concept within this document before cutting geometry; do not silently invent a connection or overwrite an existing area.

Coordinates, wall thicknesses, exact floor elevations and collider counts **are not specified as verified here**. They must be established from current authoritative scene data in the implementation step, with a brief recorded mapping. No unverified numerical coordinates in this specification are instructions to build at that position.

## 3. Architectural concept and physical topology

### Three vertical strata

**Lower Passage (L):** a slightly sunken, utilitarian corridor under the annex: stone flags, low barrel vaults, iron grilles, storage alcoves and glimpses of former coal or delivery access. It is traversable, not an isolated decorative basement. It returns to the Book-carriers' Passage through a separate opening. It must be sufficiently high and wide for existing player collision and camera behavior.

**Ground Schools (G):** the main annex entrance, a tall double-height stair hall, a public staircase, and a comparatively direct main corridor to the other stair tower. Stone and plaster below; later painted timber classroom doors and a few institutional notices. This floor is the natural way into the annex from North Teaching.

**Upper Gallery (U):** an overlooking passage around one side of the double-height hall, at least two distinct destination rooms, an exterior-facing window/view, and access to *both* stair systems. The upper gallery should let the player visibly connect what they saw from below with where they now stand.

### Two non-equivalent stairs

**The Great Stair:** the obvious, ceremonious staircase near the North Teaching entrance. It is broad, readable and reasonably direct to the Upper Gallery. It should be the route first-time players are drawn toward. Its upper landing takes the player toward the public gallery, not directly to every upper-room door.

**The Servants' Stair:** a narrower, later or older staircase reached from the Lower Passage and at a different point on the ground floor, rising to the *other end* of the Upper Gallery. It should be physically plausible and free to use. Its less obvious entrance and geometry can make it a shortcut from some origins but a long detour from others.

These stairs should **not** be functionally identical: reaching the same upper corridor via the two stairs should produce different approach angles and route costs. They must not converge into a tiny shared landing that trivialises the choice.

### Proposed topology (conceptual, not metric)

```text
                 EXISTING NORTH TEACHING RANGE
                              |
                         Main vestibule
                              |
                         G: Stair hall -------- G: Ground corridor
                          |       |                     |
                     Great Stair  |                Servants' Stair
                          |       |                     |
                   U: West Gallery ============ U: East Gallery
                          |                         |    |
                   U: Teaching Room          U: Archive Room  View
                                                     |
                                              (stair down)
                                                     |
                  Book-carriers' Passage --- L: Lower Passage
                                             |
                                        G: auxiliary link
```

The plan above illustrates loops and vertical relationships; it is not an instruction to connect one stair into physically impossible points. The exact ground/upper loop must be resolved into one coherent model with legitimate clearances and no contradictory overlapping volumes. Keep one clear public loop and one alternative loop involving the service stair/lower passage.

## 4. Rooms, numbering and institutional clues

Do **not** reuse 12–15, 24–26 or 31–33/41–45. Existing room IDs are stable and the present school day depends on them.

Provisional names (IDs to be assigned after checking the canonical numbering convention and existing manifest):

| Place | Floor | Purpose / landmark |
|---|---|---|
| Upper Schools Vestibule | G | Historic entrance to the annex; physical link to North Teaching |
| Great Stair Hall | G + U | Double-height orientation landmark visible from below and above |
| Lower Store Passage | L | Staff delivery route and second exit toward Book-carriers' Passage |
| East Stair Tower | L + G + U | Distinct narrow stair and alternate upper-floor approach |
| Writing Room | U | Future classroom destination, no new scheduled lesson in Gate A |
| Cartography Room | U | Visually distinctive room, large map cabinets and north-facing windows |
| Master's Record Room | G | Small administration room, demonstrates annex purpose |

**Numbering rule:** Preserve the institution's existing area-specific historical schemes. Assign unique IDs only after consulting the current room registry, neighboring signs and the scheme described in design sources. If upper-floor rooms use a prefix or convention not yet implemented, define a concise locally consistent annex convention in the build record. Do not invent a global single numbering scheme or renumber existing classrooms. Show the floor change via landing signage and inscriptions rather than exclusively via HUD instructions.

Signage should occasionally be officious, outdated or inconvenient, but not wrong in a way that makes the route unsolvable. Example environmental prose (optional, not exact asset copy): “Upper Schools — Public Stair”; “Lower Deliveries — No Through Traffic” even though an old route remains passable; “East Stair / Upper Rooms”. Give each sign a legitimate intended viewpoint and verify door swings, frames and backing using the existing audit rules.

## 5. Playable route experiments

Gate A is **untimed exploration**, not a fourth class. Build it so that subsequent Gate C challenges can test:

1. **Public route:** from North Teaching, enter via vestibule, climb Great Stair and reach the Writing Room.
2. **Back-route:** from Book-carriers' Passage, enter Lower Passage, use the Servants' Stair and reach the same Writing Room from the other side.
3. **Wrong-level recovery:** take the wrong staircase or descend to the Lower Passage; return to an appropriate level without restarting or being trapped.
4. **Cross-level mental map:** look down at Great Stair Hall from the upper gallery, then later recognise the hall from the ground floor.
5. **Return journey:** from the upper room, reach either existing-school exit without forced backtracking through the original entrance.

A route that looks shorter in a two-dimensional plan may be slower because its stair approach is longer, but this must be *demonstrated*, not assumed. Gate B measures walking times and first-person comprehension after the architecture is playable. Do not tune a fourth-class deadline before those measurements.

## 6. Visual language and geometry rules

- Keep the school's old English collegiate character: believable stone stairs, worn timber, tall divided windows, plastered classrooms, iron stair rails, carved details used sparingly.
- Use **three distinct material zones** (public stone/plaster, upper timber/plaster, lower utilitarian stone) that meet at finished thresholds, jambs and returns.
- Provide sightlines across height: at least one visible upper passage from below and at least one downward view from above, with a proper railing/collision barrier.
- Use genuine arched door openings and suitably scaled frames wherever the surrounding architectural language demands them; avoid an abrupt castle/dungeon look.
- Avoid blank slabs, exposed untextured mesh backs, floating signs, intersecting frames and oversized room-title boards.
- Furniture is selective at Gate A: enough to identify institutional use and scale, not a full decorative pass.
- All windows looking outside need coherent exterior views; no unbuilt voids masquerading as open scenery.
- The annex should be visibly related to Library Court but show a distinct construction era, not simply duplicate the original geometry.

## 7. Systems constraints

- Preserve `Game`, `World`, `SchoolDefinition`, `Level`, `Player`, `GameSession`, `SchoolClock`, model cache and lighting ownership boundaries.
- Add new streaming areas as appropriate; do not increase one monolithic area's footprint if it produces wasteful loading.
- The current streaming implementation uses horizontal footprints and authored prefetch dependencies. A new multi-storey area can stress vertical visibility. Gate A must explicitly verify upper/lower co-visibility, loading from each staircase, and both-way traversals. **Do not introduce a major streaming rewrite unless tests demonstrate a requirement.** A bounded floor-aware visibility treatment may be needed later, but first prefer small explicit dependencies.
- Stairs must function under existing step, slope, fall, ceiling and ground collision rules. Do not introduce a second player movement system.
- Falling from the gallery should be prevented at Gate A by real railings and colliders. Recoverable drop/fall shortcuts are a **separate later gate**.
- Use established geometry-generation and finish-sharing mechanisms wherever genuinely reusable. No general-purpose architectural framework or speculative portal implementation.
- Keep current tests, all three day-mode lessons, standalone challenge URLs and HUD unchanged.
- Protect the current clock compensation and avoid loading holds during traversals.
- Preserve consistent object identity and bounded resources over repeated entry/exit through the annex and existing court.

## 8. Implementation gates and explicit approval boundaries

### Gate A — Connected blockout and architectural traversal (first implementation task)

**Scope:** Add the annex as a real, traversable part of the existing school. Include three vertical strata, two non-equivalent stairs, the two plausible existing-school entrances, upper gallery, a small number of identifiable rooms, basic era-appropriate finishes, reliable doorways/signs, railings, and working streaming/collision. Provide a developer exploration entry without changing the day timetable.

**Before geometry changes:** Map and record exact existing attachments, room IDs, floor heights, required opening construction, and current HEAD. If both proposed connections cannot be made without destroying the existing school or violating plausible topology, stop and report the conflict rather than altering existing rooms silently.

**Required proof:** First-person captures of each connection, both stairs, each landing, upper gallery, lower corridor and return loop. Traversal in both directions without teleportation, collider gaps, fall-through, unloaded scenery or blank junctions. Existing three-class day unchanged. Report active areas, cached models, renderer resources and frame/presentation gaps after repeated loops. Test relevant collision, room registry and sign checks.

**Gate A exit:** Stop for the owner's visual and exploration review. No class added. No auto commit/push.

### Gate B — Navigation-quality and wayfinding review (separate approval)

Instrument and measure the public and back routes. Photograph/sign-check both approaches, inspect scenery from two heights and review whether there are meaningful choices or merely complicated-looking corridors. Correct *specific* visual and navigation defects, without expanding scope. Only after player experience establishes a good mental map should we specify a fourth-class target and timetable.

### Gate C — Fourth timed destination (separate approval)

Choose a class and room based on Gate B evidence. Start from the preceding class's real ending classroom, preserve the persistent world, tune deadline using measured runs and unfamiliar-player observation, and offer current-leg retries. Do not precommit to a time or room before Gate B.

### Gate D — Optional physical hazard prototype (future, separately approved)

One readable optional shortcut requiring a jump; a failed jump drops the player into a **connected** lower corridor and demands a meaningful recovery route, not instant death/reset. Test whether the time cost is frustrating or satisfying. This gate is not part of the initial annex build.

## 9. Acceptance checklist for Gate A

- [ ] Existing six areas, all existing connection apertures and all three class journeys unchanged.
- [ ] Main annex entrance from North Teaching is real and bidirectional.
- [ ] Lower Passage has a physically plausible second connection to Book-carriers' Passage.
- [ ] Two distinct stairs connect the intended levels with usable headroom/landings.
- [ ] Upper gallery overlooks a real occupied hall and provides physical orientation landmarks.
- [ ] No path to a required area depends on jumping over normal stairs or on a teleport.
- [ ] Both entry routes, both stair approaches and both return loops work without blocked doors, exposed geometry gaps or dead ends.
- [ ] Unique IDs, signs, room boundaries and door associations agree with the current school data.
- [ ] Rendering and collision match at steps, railings, doorways and landings.
- [ ] Streaming covers vertical views and repeated upper/lower traversals, without unbounded resources.
- [ ] All existing regression tests pass, including the three-class day and the clock-stall cases.
- [ ] Reviewer can explore the annex without a new class deadline.
- [ ] Actual implementation and performance evidence recorded; no automatic commit/push.

## 10. Roadmap reconciliation (important)

At preparation time the publicly available `ROADMAP.md` still identifies **Milestone 23** as **“Service shortcuts and playable school grounds”**, while our subsequent explicit product discussion chose **“Vertical Navigation”** as the next milestone. This document represents the newer proposed design direction. The original service-shortcuts/outdoor concept is **deferred, not deleted**; portions of its service-connection theme are incorporated into the Lower Passage.

Do **not** have Codex independently rewrite ROADMAP.md or silently renumber later milestones. The roadmap needs a separate full-document preservation edit by ChatGPT once a verified current complete version is available, recording the owner-approved order and retaining future investigation, impossible-architecture and service/grounds concepts.

## 11. Source and design confidence

Grounded in the public repository's `VISION.md`, `AGENTS.md`, `ROADMAP.md`, `assets/schools/first-court.json`, and the Milestone 22 Gate C record as reviewed 30 November 2026. Public GitHub views may lag local commits. The exact extension footprint, available exterior walls and local floor heights remain implementation-mapping prerequisites, *not* verified construction instructions. This specification intentionally avoids fabricated coordinates.

## Gate A implementation record

The survey used HEAD `a478300` and the checked-out [school manifest](../assets/schools/first-court.json). Coordinates below are in metres, with positive Z toward the north extension. The existing six area identities, existing seven connections, 15 room numbers and three-class schedule remain in the manifest.

| Attachment | Survey and construction |
| --- | --- |
| North Teaching language lobby | The existing 0.36 m extension wall is at Z 81.5. The lobby floor is Y 0 and the ceiling is Y 3.70. Converted its existing 2.20 m reservation at X 63 to a 2.65 m high doorway. The opening stays between X 61.90 and 64.10 and clear of both teaching-room thresholds. The vestibule continues north to the hall at Z 86. |
| Book-carriers’ Passage | The 0.20 m west wall is at X 38.95 and the existing 2.30 m passage floor is Y 0. Cut a 1.90 × 2.44 m opening centred at Z 54.40 into the unoccupied exterior strip. Shifted the nearby returns notice 0.30 m along its wall to clear the casing. The new entry descends five 0.18 m risers to Y −0.90. |
| Separate service link | Lower Stores follows the west exterior at X 35.25–37.55. Its east wall is clear of the Old Library’s outer face at X 38.32. The passage turns east at Z 83 and joins the annex stair tower through a 2.20 × 2.65 m opening at Z 85. |

The main hall is approximately 28 × 14 m, with a 6.60 m ceiling. The broad 4 m Great Stair uses eighteen 0.18 m risers with 0.36 m treads. The enclosed Servants’ Stair is 2.20 m between wall centrelines. Its five-riser lower flight reaches the ground-floor side entrance, and a separate eighteen-riser flight reaches the west end of the gallery. The tower sits west of the Great Stair because that side aligns with the free exterior strip. The gallery is at Y 3.24, with at least 3.12 m of headroom under the crossing ties and a continuous 1.24 m safety barrier at its exposed edge.

The local annex labels are **G1** for Master’s Records, **U1** for Writing and **U2** for Cartography. The stone public hall, oak upper deck and lower barrel-vaulted store passage use the existing material library. The divided hall window, gallery prospect and lower delivery recess provide landmarks across floors. The two new streamed areas are `upper-schools` and `lower-stores`. The [Library Court builder](../scripts/build_library_court.py) refits the two existing openings and exports the annex finishes as separate variants in the shared asset. The current exploration URL is `/?level=4&mode=explore`.

### Streaming visibility

A Chrome ownership render checked 1,050 collision-valid floor positions using six view directions at standing height and at the raised eye height where headroom permitted it. The first headroom-filtered survey found 234 positions with visible geometry outside its owner's required regions. The adjusted regions cover northward roof views from Library Court, the vestibule sightline, and the landing, lower-passage and gallery views that cross area boundaries. The repeated survey found zero missing owner regions. Region checks still use the existing horizontal footprints.

### First-person walkthrough

- Public connection and Great Stair. [North Teaching entrance](references/upper-schools-blockout/north-teaching-entry.jpg) · [Return toward North Teaching](references/upper-schools-blockout/main-vestibule-return.jpg) · [Stair from the hall](references/upper-schools-blockout/great-stair-from-hall.jpg) · [Upper landing](references/upper-schools-blockout/great-stair-landing.jpg)
- Gallery and destinations. [Gallery overlooking the hall](references/upper-schools-blockout/upper-gallery-across-hall.jpg) · [Writing](references/upper-schools-blockout/writing-room.jpg) · [Cartography](references/upper-schools-blockout/cartography-room.jpg) · [Master’s Records](references/upper-schools-blockout/records-room.jpg)
- Service connection and alternate stair. [Book-carriers’ approach](references/upper-schools-blockout/carriers-entry.jpg) · [Return to Book-carriers’ Passage](references/upper-schools-blockout/carriers-return.jpg) · [Lower Stores barrel vault](references/upper-schools-blockout/lower-stores.jpg) · [Lower landing](references/upper-schools-blockout/servants-lower-landing.jpg) · [Ground landing](references/upper-schools-blockout/servants-ground-landing.jpg) · [Upper landing](references/upper-schools-blockout/servants-upper-landing.jpg)

### Runtime verification

- **140 Node and 110 shared Chrome tests passed.** The new route regression walks both stairs, the ground-floor crossover and all three apertures in both directions with the existing movement controller. The gallery barrier also stopped a jump toward the edge. The school-wide geometry audit checked backing, readability clearance and door sweep clearance for all 94 signs.
- The Chrome walkthrough started at reception, entered by the public vestibule, visited all three annex rooms, descended the Servants’ Stair to the Book-carriers’ return, and then ran the service-to-public loop twice. It covered 653 m with no streaming holds. The run peaked at seven active areas out of eight. At the same Book-carriers’ checkpoint after each repeated loop, the same four areas were active, with 19 cached model templates, 470 renderer geometries, 128 textures and 296 colliders.
- Headless Chrome recorded a 16.8 ms maximum animation-frame interval. The compositor trace recorded a 41.76 ms maximum presentation gap over 6,678 presentation events. The shared finish GLB grew from 894,108 to 950,372 bytes.
- The complete timed school day passed in one persistent World. Mathematics, Latin and English Composition took 15.47 s, 14.37 s and 27.37 s of active time respectively. The browser run also checked class retries, Restart Day, loading holds, stall compensation, both standalone entry points and exploration. The manifest comparison confirmed that the school day, standalone challenges, checkpoints, existing doors and room definitions, and the original seven connections match HEAD.

Gate A is ready for visual and gameplay review. Wayfinding quality and unfamiliar-player comprehension remain for the next separately approved gate.

### Gate A streaming correction

The review reported **Passage unavailable** before the player could reach either stair. On the normal exploration route from reception via East Range and Library Court, Chrome reproduced the screen near `(48.02, 0, 40.68)` when the original model URL served the pre-annex GLB. The current school manifest request succeeded. The old GLB also returned HTTP 200 and parsed successfully. The browser could construct the existing Library Court areas from that template, but `Level.build()` failed for `upper-schools` when `EnvironmentObjectFactory.instantiateModel()` threw `Unknown model variant UpperSchools in models/runtime/architecture/library_court.glb`. The area went from unloaded to loading, then back to unloaded with a recorded load error. It never became loaded or active. The browser reproduction supplied the prior GLB at the old URL to model a stale cache. The reviewer's original network log was unavailable.

All seven catalog entries that share the GLB now use `/assets/models/runtime/architecture/library_court.glb?v=d7b22ec7f5d7`, with the revision taken from the first 12 hexadecimal digits of the file's SHA-256. When rebuilding the GLB, update that revision on all seven references together. The unversioned request could previously reuse a model missing both annex variants. The revised URL preserves one shared parsed template and the existing residency, unloading and error recovery behavior. The fix changes no geometry.

| Check | Result |
| --- | --- |
| Before, on `http://localhost:8090/?level=4&mode=explore` | `GET /assets/schools/first-court.json` and `GET /assets/models/runtime/architecture/library_court.glb` both returned 200. With the prior GLB substituted at its old URL, `upper-schools` recorded `unloaded → loading → unloaded` and displayed the recovery screen. |
| After, with the same stale-response fixture available at the old GLB URL | Chrome requested only the revisioned GLB for Library Court, received 200, and crossed the public entrance in both directions. |
| Regression | The new test starts with Gatehouse and West Cloister resident. It fails at `upper-schools` with the same missing-variant error when the revision is stripped. With the revision present, it reaches the upper landing, retreats until the area unloads and re-enters using the same cached model templates. |
| Fresh Chrome exploration | The 653 m run crossed both exterior connections and both stairs in both directions and completed two repeat loops. There were zero loading holds and the maximum animation-frame interval was 16.8 ms. |
| Suites and timed gameplay | 141 Node and 111 shared Chrome tests passed. The full three-class day passed, including retries, restart and simulated loading and rendering interruptions. The visibility survey again found zero uncovered owners at 1,050 positions. |

### Gate A rendering correction

The [school manifest](../assets/schools/first-court.json) supplies collision boxes and the [Library Court builder](../scripts/build_library_court.py) supplies the fitted finish variants. The fault came from overlapping authored surfaces. The coincident faces render with the same outward normals, so texture or material differences become visible where depth precision alternates between the faces.

| Junction | Diagnosis and correction |
| --- | --- |
| Ground Servants’ doorway and hall face | `Public hall west and servants stair wall` and `Servants’ lower landing east foundation` had the same X faces at 39.85 and 40.15 over Z 86–87.8 and Y 0–2.55. Cream plaster and textured limestone competed on both sides of the doorway. The builder now draws one continuous stone base and a lime-plaster upper wall, fitted to the existing jambs and lintel. The plaster return continues above the short foundation to the existing soffit. |
| Upper stair and gallery | `Stair tower footing return` and `Gallery ground support` topped out on the same Y 3.24 plane as the oak deck. The rear support also overlapped the upper classroom floor edges. The fitted masonry stops at the deck underside where planks are present. The stair-top return uses the existing dressed-stone finish. |
| Lower Stores | The `Lower Stores west foundation` opening left a sill cap on Y −0.90, equal to the passage and recess slabs. The recess slab overlapped the passage too. The same wall-cap problem occurred at `Lower Stores end wall`. The builder brings the wall bases below the floor plane while the flagstones meet edge-to-edge. The Book-carriers’ threshold had a 0.20 m duplicate floor strip, now removed. The trimmed floor boxes preserve walkable coverage through the adjoining slabs. The reverse view from the tower also exposed a gap where the barrel vault met the flat cross-landing roof. The builder now closes that seam between the vault profile and the existing roof. |

The tower wall and sill collision shapes remain in the school definition. Their old render shells are hidden using the same convention as the vault collision shoulders. The Great Stair, gallery railings, signs, streaming regions and school-day data retain their existing geometry or behavior. All seven shared GLB references now use the rebuilt revision `48a7fc7656bb`. The asset is 964,548 bytes, up 14,176 bytes from the prior build.

#### Matched Chrome views

The pairs use the same first-person camera positions and aims. Close and oblique views concentrate on the sampled seams. The entrance and stair views also show the larger returns.

| View | Before | After |
| --- | --- | --- |
| Great Stair, bottom | [Before](references/upper-schools-finishes/before-great-bottom.jpg) | [After](references/upper-schools-finishes/after-great-bottom.jpg) |
| Great Stair, halfway | [Before](references/upper-schools-finishes/before-great-middle.jpg) | [After](references/upper-schools-finishes/after-great-middle.jpg) |
| Great Stair, upper landing | [Before](references/upper-schools-finishes/before-great-top.jpg) | [After](references/upper-schools-finishes/after-great-top.jpg) |
| Servants’ Stair, lower flight approach | [Before](references/upper-schools-finishes/before-service-bottom.jpg) | [After](references/upper-schools-finishes/after-service-bottom.jpg) |
| Servants’ Stair, ground doorway oblique | [Before](references/upper-schools-finishes/before-service-ground.jpg) | [After](references/upper-schools-finishes/after-service-ground.jpg) |
| Servants’ Stair, ground enclosure return | [Before](references/upper-schools-finishes/before-service-return.jpg) | [After](references/upper-schools-finishes/after-service-return.jpg) |
| Servants’ Stair, upper flight halfway | [Before](references/upper-schools-finishes/before-service-middle.jpg) | [After](references/upper-schools-finishes/after-service-middle.jpg) |
| Servants’ Stair, upper landing | [Before](references/upper-schools-finishes/before-service-top.jpg) | [After](references/upper-schools-finishes/after-service-top.jpg) |
| Gallery west toward the stair doorway | [Before](references/upper-schools-finishes/before-gallery-west.jpg) | [After](references/upper-schools-finishes/after-gallery-west.jpg) |
| Gallery east toward the Great Stair | [Before](references/upper-schools-finishes/before-gallery-east.jpg) | [After](references/upper-schools-finishes/after-gallery-east.jpg) |
| Hall face of the stair tower | [Before](references/upper-schools-finishes/before-hall-tower.jpg) | [After](references/upper-schools-finishes/after-hall-tower.jpg) |
| Gallery planks and stair-top return | [Before](references/upper-schools-finishes/before-gallery-footing.jpg) | [After](references/upper-schools-finishes/after-gallery-footing.jpg) |
| Lower Stores recess, close | [Before](references/upper-schools-finishes/before-recess-near.jpg) | [After](references/upper-schools-finishes/after-recess-near.jpg) |
| Lower Stores recess, farther oblique | [Before](references/upper-schools-finishes/before-recess-far.jpg) | [After](references/upper-schools-finishes/after-recess-far.jpg) |
| Lower Stores stair tower threshold | [Before](references/upper-schools-finishes/before-lower-tower.jpg) | [After](references/upper-schools-finishes/after-lower-tower.jpg) |
| From Book-carriers’ Passage | [Before](references/upper-schools-finishes/before-carriers-in.jpg) | [After](references/upper-schools-finishes/after-carriers-in.jpg) |
| Return to Book-carriers’ Passage | [Before](references/upper-schools-finishes/before-carriers-out.jpg) | [After](references/upper-schools-finishes/after-carriers-out.jpg) |
| From North Teaching | [Before](references/upper-schools-finishes/before-north-in.jpg) | [After](references/upper-schools-finishes/after-north-in.jpg) |
| Return to North Teaching | [Before](references/upper-schools-finishes/before-north-out.jpg) | [After](references/upper-schools-finishes/after-north-out.jpg) |

Additional threshold views show the final finish. [Writing Room](references/upper-schools-finishes/after-writing-entry.jpg) · [Cartography Room](references/upper-schools-finishes/after-cartography-entry.jpg) · [Master’s Records](references/upper-schools-finishes/after-records-entry.jpg) · [Tower looking back into Lower Stores](references/upper-schools-finishes/after-lower-tower-out.jpg)

#### Regression evidence

- **142 Node tests and 112 Chrome regressions passed.** The new shared geometry test casts front-face rays at six affected positions. Each ray must hit exactly one visible wall or floor at the expected distance. Stair traversal, rail protection and the sign and door-sweep audit still pass.
- The full three-class day completed on the final revision, including the Latin and English retries, Restart Day, existing standalone entry points and the forced hold and stall checks. A manifest comparison verified identical doors, room and sign definitions, school-day data and streaming regions. The two trimmed floor boxes lost only volume already covered by an adjoining box at the same elevation.
- The final ordinary exploration replay covered 653 m from reception through both entrances and staircases, with two completed return loops, zero loading holds and a maximum animation-frame interval of 16.8 ms.
- The final Chrome visibility survey found zero uncovered areas at 1,050 sampled positions. Close, oblique and medium-distance renders were checked at the repaired seams. The checkerboarding, repeating floor-edge artifacts and the two visible ceiling-return gaps were absent in those views. Gate A remains open for visual approval.
