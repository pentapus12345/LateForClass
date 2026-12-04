# LateForClass — SHORT WAY Gate C: Great Hall Integration

**Status:** Approved *design specification for implementation*, contingent on user-accepted Gate B prototype. This document is not an implementation record.  
**Prepared:** 4 December 2026.  
**Baseline:** Great Hall Gate A was accepted for its shape, scale and ordinary layout; Gate B's standalone `tests/short-way/` fixture was played, accepted, committed and pushed.  
**Scope:** Integrate the proven bidirectional impossible corridor into the *real Great Hall*, without changing the four-class timetable or introducing any new impossible-space behavior.

**Read with:** `AGENTS.md`, `docs/great-hall-and-short-way.md`, `docs/great-hall-gate-a-construction.md`, `docs/short-way-gate-b-technical-spec.md`, `docs/great-hall-implementation-plan.md`, and the actual committed Gate B implementation. The local checked-out source is authoritative; this document does not claim to know unprovided Gate B internal module names or rendering implementation.

## 1. The exact player experience

The player enters the *ordinary, persistent* Great Hall by West Walk or Book Passage. The room has a recognizable timber roof, clock, portraits, dais and long tables. Two **different doors on different walls** are labelled identically, exactly:

> **SHORT WAY**

- North mouth: near **(X 72, Y 0, Z 44.50)** in the Great Hall's **north wall**.
- East mouth: near **(X 76, Y 0, Z 35.00)** in the **east wall**.
- These are **planning centres**, not permission to cut wall meshes blindly. Reconcile them with as-built wall openings, door swings, real floor support, collision, exterior clearance, roof eaves and area ownership.
- The corridor is **actually short**: aim for the **7-metre walkable length proven in Gate B**. It looks perfectly straight from within, has no corner or noticeable mid-passage transition, and works in **both** directions.
- Leave through the north door, walk straight and enter the **same** Great Hall through the east door with the correct apparent heading. Reverse the journey and re-enter through the north door. Turning around partway along the corridor leads back to the *entrance just used*, not to a randomly selected exit.
- A person already standing in the hall can see both SHORT WAY doors in the same view. The two aperture views must remain coherent, including oblique viewpoints and an open doorway at each mouth.
- No explanation, special sound, UI callout, particle effect, conspicuous camera spin, fade, or portal-style signage. The joke is that *SHORT WAY is literally short*, and the school considers two such signs on different hall walls ordinary.

**Accessibility from day one:** SHORT WAY exists in ordinary exploration and the school-day world from the outset, but the four existing classes must remain reachable without using it. Do not force a discovery sequence, change school start positions or insert a fifth class.

## 2. Integration design — reuse, do not re-invent

Gate B established a functioning portal/transform mechanism in an isolated fixture. **Inspect the actual committed fixture implementation first** to identify its traversal, render, clipping, camera and transform ownership. Adapt its reusable primitives to the main game, rather than copy-pasting an independent engine or rebuilding a second, incompatible portal mechanism.

Recommended boundaries (map to existing classes and APIs rather than inventing duplicate authorities):

1. **Logical link definition:** one stable `SHORT WAY` connection with two named, reciprocal threshold frames (Great Hall north and east) and one local passage frame. Define mouth normals from the exact built geometry, derive transforms mathematically, and assert reciprocity; do not hardcode camera yaw jumps or guess signs of rotations.
2. **Player transition:** the existing player/movement loop remains the authority for collision, yaw/pitch, movement input, grounded state, pointer lock and remaining per-step displacement. Insert crossing handling at the correct point in the established movement pipeline, using Gate B's tested plane-crossing and re-trigger protection. Never run a second independent player controller.
3. **Render views:** adapt Gate B's proven two-way doorway rendering, including per-aperture masking/clipping and bounded recursion if Gate B uses it. The camera must show the actual Great Hall from the correct viewpoint, not a separately instantiated hall whose objects and doors diverge. Reuse scene and lighting resources when possible.
4. **World and area lifecycle:** the real Great Hall remains a single logical room, with unchanged ordinary exits, persistent door/object state and area id. The passage is a navigable logical location with a stable identity. Its rendering residency must cooperate with the school's streamed-area lifecycle and must not require keeping all of Library Court and First Court permanently loaded. Do not assume an ordinary x/z shared-aperture link can represent this connection.
5. **Door and signage construction:** open genuine physical passages at both reserved locations in the authoritative manifest/builder geometry and colliders (not just visual overlays). Fit period-appropriate paired doors, arch reveals, collision-safe thresholds, lighting and identical SHORT WAY signs readable when each door is open or shut. No wall or door panel may remain across the traversable aperture.

### Critical geometric subtlety

The two mouth points are separated far more than seven metres in ordinary hall/world coordinates and their normals differ by 90 degrees. **Do not stretch a physical hallway through the outside landscape or draw a bent corridor and call it straight.** The Gate B technology must create the local passage and transform at its boundaries so that the *perceived* short, straight hall is independent of the incompatible global world coordinates.

### Visibility and recognition

Views **from the Great Hall into both mouths**, **from the corridor into the Great Hall at both ends**, and **while crossing each threshold** must be convincing. The Great Hall's actual clock/dais and other asymmetric landmarks must appear at the expected orientation; no mirrored signs, duplicated live hall, unexpected opaque rectangle, missing wall, outside-world breakthrough, unbounded recursion, or single-frame exposure of the portal's implementation.

If the real Great Hall's depth and broad sightlines reveal an issue that Gate B's simple fixture could not expose, fix that specific issue in the shared primitive where practical. **Stop and report** if satisfying it requires a substantial new rendering architecture, changed hall footprint, duplicated independent hall state, or fundamentally different passage topology. Never hide a broken view behind forced door closure or a black/fade transition.

## 3. Preserved invariants

- The **24 × 17.5 m** Great Hall, eaves/ridge, timber roof, dais, clock, furniture and normal entrance positions remain substantially as accepted. Minor door/trim fitting around the two reserved mouths is allowed; wholesale visual redesign is not.
- **West Walk** and **Book Passage** remain two distinct ordinary hall routes and still form the tested normal school loop in both directions. Do not turn either into a portal endpoint.
- The **First Court** third connection remains **reserved**, not constructed as part of this task.
- All four school-day classes and clocks remain unchanged: Mathematics Room 25 09:00; Latin Room 42 10:15; English Composition Room 14 11:45; Cartography Upper Schools U2 13:12. Preserve individual leg retries, restart, and bounded rendering-stall fairness.
- All standalone Mathematics and Latin modes, exploration, access via `/?level=4&mode=day` and normal Level 4 remain playable.
- No new user-facing prompts about impossible geometry, school progression gating, additional schedule legs or time bonuses. The corridor should be present on day one, not contingent on progress.
- No upgrade or rewrite of the unrelated stacked-range or Upper Schools geometry, area graph, core game coordinator or asset pipeline without a demonstrated need.
- The existing `tests/short-way/` fixture remains working as the focused regression harness. Prefer sharing the same implementation components with the campaign instead of diverging copies.

## 4. Construction and execution order

**C1 — Source-fit and exact anchor reconciliation (small, implementer-local check).** Locate as-built hall wall meshes, collision rectangles, door identifiers, reserved outside clearances, existing model builder outputs and current streamed-area ownership. Record final mouth frames, floor elevations, opening dimensions and any change from the intended centres. This is a *fit check*, not a repeat site-selection study. If a reserved mouth cannot open safely, stop with the exact collision.

**C2 — Physical installation.** Create two genuine openings and reversible doors, matching labels, local passage appearance, lighting, colliders and floor continuity. The corridor must be short and visually straight; do not add a physically curved exterior corridor.

**C3 — Shared impossible-link integration.** Connect both doors with Gate B's already accepted reciprocal transforms and rendering approach; introduce only the minimal adapters needed by the real player/world loop and area streaming. Preserve the one hall state.

**C4 — Debug and verify.** Run fixture and campaign tests, capture matched viewpoints, measure first load, streaming, rendering cost and state persistence, and resolve only integration defects. Stop for owner review.

There is **no design approval gate between C1 and C4** if the geometry is as surveyed and the accepted mechanic works. If a genuine blocker changes architecture, stop rather than improvise.

## 5. Required automated and manual acceptance tests

### Crossing and movement

- At least **20 complete traversals each direction** north → east and east → north, with a mixture of walking, diagonal approaches and held movement input.
- Midpoint reversal at approximately 25%, 50% and 75% passage progress from **each** mouth; the player returns to the starting mouth on every reversal.
- Stand still exactly on a threshold, strafe across it, turn at the seam, repeatedly cross and retreat. No instant bounce, double trigger, collision snag, unintended velocity changes, pointer-lock loss, roll or visible camera snap.
- Round-trip pose tests allow small floating-point tolerances and must transform the pose and residual displacement as a whole; no path-length cheating or surprising additional game-time charges.

### Hall identity and visual continuity

- The **same hall**, not a separate independently mutable duplicate, remains the destination from both sides. Verify a mutable marker (e.g. existing hall door state) and clock/state across loops, streaming retirement, reload and restart as appropriate.
- Capture the hall containing **both labelled mouths in one camera view**, plus oblique hall-to-corridor views for each, views from the corridor back to the hall, seam-adjacent frames in both directions and a recognizable view toward dais/clock as the player emerges.
- Inspect normal exterior facades and nearby West Walk, Book Passage and rooftop/lookout sightlines after cutting the apertures; no outdoor geometry sticking into the impossible local passage, z-fighting, floating thresholds or visible unsealed roof returns.
- Both doors and identical signs should be readable and remain operational after area unload/reload and while using the other conventional hall door.

### Game modes and world lifecycle

- Cold and cache-warm boot with **exact** `/?level=4&mode=day` plus `/?level=4&mode=explore`; verify no stale script/model/version mismatch. Existing startup budget is already over target, so itemize actual extra normal startup bytes separately from lazy-loaded portal resources.
- Walk from West Walk into the hall, traverse SHORT WAY, leave via Book Passage, force area retirement through ordinary travel, then return and traverse in reverse. Verify correct player spatial state, visibility and doors after reload and on restart.
- Run full existing Node and Chrome suites; play all four class legs as a regression; verify standalone Mathematics and Latin. Do not claim successes without running the tests.
- Record the maximum *presented-frame gap*, portal-specific worst and median if practical, cold startup bytes, local passage resources, extra render-camera passes and any streaming holds. The accepted fixture had a measured **16.67 ms** worst presentation interval in its own 1440×900 test, but **this is not an automatic campaign performance budget or guarantee**.
- Confirm SHORT WAY is optionally discoverable during ordinary play and does not alter authoritative school-clock fairness. Passage traversal should consume only the time actually spent walking, using existing stall compensation as appropriate.

## 6. Quality bar and stop conditions

**Pass Gate C only if:** the player personally experiences one short, perfectly straight, genuinely reversible passage joining north and east of the same recognizable Great Hall; the effect holds while turning and looking sideways; the two identical signs are present; normal exits and timed routes still work; hall and world state persist through streaming; and loading/render performance is honestly measured.

**Fail or stop** for a long or visibly curved corridor; one-way transition; a corridor that resets orientation unpredictably; independent hall copies; obvious teleports/fades/door tricks; unreliable reverse-at-midpoint; walls or collision across doorways; unstable or dishonest sightlines; newly broken old routes; uncontrolled startup/resource growth; or a required major unapproved architectural refactor.

Non-blocking minor visual polish (portrait variety, brighter window treatment, etc.) belongs to a **later** Great Hall finishing pass, not this gate. Small measured doorway edge aliasing inherited from Gate B may be recorded as an explicit visual limitation for owner review rather than silently treated as perfect.

## 7. Exact deliverables from Codex

1. Play URL(s), including ordinary campaign exploration and school-day routes; keep standalone fixture accessible.
2. Short implementation summary naming the actual reused Gate B primitive and any minimal integration adapters.
3. Final world coordinates/frame directions for both mouth openings, corridor apparent length, and retained conventional routes.
4. Executed test counts, actual running-world traversal/streaming result and measured resource/frame figures.
5. Matched, *repository-relative* screenshots of north/east mouths, both in one hall view, both corridor ends, oblique crossings and external fitted openings.
6. Append concise Gate C as-built/verification notes to **this document** and `CHANGELOG.md` only, plus relevant automated regression tests. Do not rewrite `VISION.md`, `ROADMAP.md`, design rationale, or unrelated files.
7. Explicit remaining limitations and confirmation that no commit or push was made.

**Implementation is deliberately delegated.** This file documents the approved experience and constraints; it does not modify the game.

## 8. As built and verification

Play through [exploration](http://localhost:8090/?level=4&mode=explore) or the [four-class day](http://localhost:8090/?level=4&mode=day). The [Gate B fixture](http://localhost:8090/tests/short-way/) still runs independently. From reception, take the East Range corridor into Library Court and enter through West Walk opposite Room 31. Open either SHORT WAY door with **E**. The other leaf can also be opened from inside the passage.

| Opening | Threshold centre (X, Y, Z) | Outward frame | Clear aperture |
| --- | --- | --- | --- |
| North | (72.00, 0.00, 44.50) | +Z | 1.80 × 2.54 m |
| East | (76.00, 0.00, 35.00) | +X | 1.80 × 2.54 m |

Both planes fit the surveyed centres. The doors sit 0.18 m inside the outer faces and swing into the hall. Both use the existing oak leaf and matching signs. The ashlar jambs and flat heads fit the rectangular leaves, and the panelling ends at the jambs. The east cut fits below the gable window and preserves its sill. Outward-facing blind masonry closes each exterior elevation. The existing West Walk and Book Passage doors, hall furnishings, footprint, trusses and eaves retain their Gate A positions. The First Court reservation remains sealed.

The passage is 7.00 m between its planes at Y 0. It borrows the hall's stone and flagstone finishes. The fixture and campaign share the signed plane crossing in `Threshold.js`, Player's substep and camera rotation code, and the clipped secondary-camera rendering and seam mask in `ApertureRenderer.js`. The campaign's `ShortWay.js` owns the local passage. World prepares the areas visible from both mouths when approaching either threshold, keeps them available during traversal and retires the passage and its render targets with the hall. Both destination views render the existing world scene, including the same door and clock objects.

Matched oblique views exposed depth fighting on far trim in the initial campaign render. A higher-precision depth attachment fixed the visible striping in the captured Great Hall view. The renderer retains its three-level recursion limit and reduced-resolution aperture targets. WebGL 1 without the depth-texture extension uses the original renderbuffer and can show reduced depth precision. Minor edge aliasing remains visible at some grazing angles.

| Chrome evidence | Views |
| --- | --- |
| The two hall doors | [Both open](references/short-way-gate-c/both-open.jpg), [north shut](references/short-way-gate-c/north-closed.jpg), [north open](references/short-way-gate-c/north-open.jpg) |
| Oblique approaches | [North](references/short-way-gate-c/north-oblique.jpg), [east](references/short-way-gate-c/east-oblique.jpg) |
| From inside the passage | [Toward north](references/short-way-gate-c/corridor-north.jpg), [toward east](references/short-way-gate-c/corridor-east.jpg), [arrival facing the dais and clock](references/short-way-gate-c/east-arrival-clock.jpg) |
| Matched north seam | [Before](references/short-way-gate-c/north-matched-before.jpg), [on the plane](references/short-way-gate-c/north-matched-on.jpg), [after](references/short-way-gate-c/north-matched-after.jpg) |
| Matched east seam | [Before](references/short-way-gate-c/east-matched-before.jpg), [on the plane](references/short-way-gate-c/east-matched-on.jpg), [after](references/short-way-gate-c/east-matched-after.jpg) |
| Exterior camera survey | [North blind bay](references/short-way-gate-c/north-exterior.jpg), [east blind bay](references/short-way-gate-c/east-exterior.jpg) |
| Ordinary views | [West Walk](references/short-way-gate-c/west-walk.jpg), [Book Passage](references/short-way-gate-c/book-passage.jpg), [East Range lookout](references/short-way-gate-c/lookout.jpg), [arcade roof sightline](references/short-way-gate-c/arcade-roof.jpg) |

The shared suite passed **146 Node tests** and **117 Chrome tests**, including the new streamed Hall regression. The standalone fixture passed **six Node tests and four Chrome check groups**, including 40 threshold crossings. Chrome ran the complete four-class day and a full restart, including the Cartography deadline, 600 ms stall and retries. Cartography took 32.13 of 42 active seconds. Both standalone Mathematics routes and Latin passed.

A 1440 × 900 Chrome trace covered **20 north-to-east and 20 east-to-north traversals** with held movement, including diagonal input. The same run verified all six quarter, midpoint and three-quarter reversals, stationary thresholds and sideways movement, with both door states retained. There were zero loading holds through the measured circuits. In the exact school-day URL, a held-key crossing spent **1,174.8 ms** of the Mathematics window over **1,174.7 ms** of elapsed time. The ordinary streaming sightline survey found **zero uncovered views across 1,803 sampled positions**.

| Measurement | Result |
| --- | --- |
| Presented-frame intervals during the 40 recorded traversals | 16.67 ms median, 17.17 ms p95, **17.73 ms maximum** across 4,945 intervals |
| Render submission for frames in hall and passage views | 2.30 ms median, 3.80 ms p95, 6.90 ms maximum |
| Recorded render passes | Up to four total, including the primary view. Up to 1,695 draw calls across all passes and no recursion cutoff in this trace |
| Exact day and explore URLs, cold transfer | **8,672,600 B** each, up **23,570 B** from the Gate A day baseline. Readiness 3.17 s in both samples |
| Exact day and explore URLs, warm transfer | **1,235 B** each. Readiness 278 ms for day and 283 ms for exploration |
| Lazy resources | Great Hall GLB **496,956 B** on first visit. Zero hall requests during startup. The passage itself requires no downloads and borrows the existing hall materials. The six 960 × 600 colour and depth target slots represent an upper bound of about 26.4 MiB of attachments at the measured viewport using four bytes each for colour and depth |

A separate Chrome traversal entered by West Walk, crossed SHORT WAY, left by Book Passage, and retired the hall through ordinary walking. Re-entry through Book Passage restored all four door states, reused the one downloaded hall GLB and allowed a reverse crossing. Restart from inside the passage returned to reception. The route peaked at seven active school areas and had zero loading holds.

The pre-existing cold startup budget overage remains. The measurements are from this machine and these Chrome runs.
