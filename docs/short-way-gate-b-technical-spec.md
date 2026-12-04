# LateForClass — SHORT WAY, Gate B: isolated impossible-corridor proof

**Prepared:** 4 December 2026

**Status:** Implementation specification for **Gate B only**; the product owner must approve the implementation result before Gate C.

**Owner decisions:** The Great Hall's footprint, scale and ordinary layout have been accepted. The two future SHORT WAY mouths are on its **north** and **east** walls; both signs must eventually read exactly `SHORT WAY`. The passage is **genuinely short**, looks perfectly straight, is bidirectional, and returns to **the same logical hall**. Gate A's sealed walls must remain unchanged during this prototype.

**Read alongside:** `AGENTS.md`, `docs/great-hall-and-short-way.md`, `docs/great-hall-gate-a-construction.md`, `docs/great-hall-implementation-plan.md`, and the current `Player`, `World`, `SchoolDefinition`, camera and renderer code. The checked-out source is authoritative; uploaded or public snapshots may be older.

## 1. Goal and deliberate limits

Prove, **in a standalone runtime fixture**, that a player can walk out of an identifiable hall through a north-facing threshold, follow **one short straight passage**, and walk back into **that same hall** through an east-facing threshold, despite a **90° mismatch in world orientation**. The exact reciprocal journey must also work. The game should feel continuous to the player; it need not be globally embeddable in Euclidean 3D coordinates.

Gate B is a technology and interaction proof, **not** permission to cut the Great Hall's sealed walls, build the final passage in the campaign, add new classes, change the school clock, adopt a scene-wide portal architecture, or start Gate C. Keep normal game URLs, level data and existing routes unchanged.

**Success is a convincing first-person experience, not merely a successful teleport unit test.** If acceptable two-sided sightlines cannot be implemented efficiently using the current renderer, report the real limitation rather than masking a broken effect with black screens or doors that automatically slam shut.

## 2. Spatial contract

### Logical topology

Define exactly three logical locations in the fixture:

- **H:** one hall with two distinctive, differently oriented portal mouths **N** and **E**; fixed visible landmarks and one mutable stateful object.
- **P:** one single, straight passage approximately **6–8 m walkable length**, at a consistent elevation. Its length is a design target, not a mandate to distort the transition to fit exact coordinates.
- **Exterior (optional):** a conventional approach for testing that normal doors remain normal. Not necessary for proving the impossibility.

Topology is `H.N ↔ P.near` and `P.far ↔ H.E`. A player can enter or leave via either endpoint and **reverse halfway** without being sent to the other end. The corridor itself contains **no bend** and no corner masquerading as a straight line. There are no copies of H with separate state or arbitrary random exit choices.

### Frame mapping

Represent a traversable threshold as **two local frames** (position, forward normal, horizontal right vector, up), plus a rigid transform mapping the crossing from one frame into the other. For a world-up-Y game, the mapping is a translation and **yaw rotation**; it must not add camera roll or invert gravity. Crossing at either side must apply the inverse transform at the reciprocal boundary.

At every crossing preserve, with appropriate transformation:

- eye position relative to the threshold, including small offsets left/right;
- **yaw** (including continuous mouse-look input), **pitch**, and zero roll;
- horizontal movement direction and remaining displacement for the current simulation step, so the player does not stumble or lose distance;
- vertical velocity/grounding or ordinary movement-state continuity where relevant;
- input/button state (no artificial release of movement or pointer lock);
- the same authoritative world/time/session state.

The two exterior hall-mouth axes differ by **90°**. Do **not** interpret this as an order to rotate the player's camera by an abrupt, visibly perceptible 90° relative to the corridor: entering or leaving should preserve the **apparent local forward direction**. The global yaw changes to express the new reference frame, while the visual corridor remains straight to the player.

A round trip `N → passage → E → passage → N` should restore the original world-relative pose, within numerical tolerance, when the player follows the corresponding inverse path. The exact internal transform math must be derived from the actual frame definitions, not hardcoded by guessed cardinal directions.

### Crossing semantics

- Trigger at a **threshold plane crossed in the appropriate direction**, using segment/plane crossing with a small tolerance; never by mere proximity or an `if x > ...` check.
- At each frame, process at most the crossings actually traversed; avoid instant re-triggering on the destination plane. Use signed side, paired threshold identity, and a deliberate hysteresis/clearance rule.
- A player standing still on the boundary, strafing along it, approaching obliquely, or repeatedly moving across it must remain stable.
- Turning around in the middle of P and returning must exit through the same entrance at which the player entered, with no automatic end swap.
- Account for the player's radius/height, floor support and near-threshold colliders so the world transition cannot trap or clip the player. The camera alone crossing while the collision capsule remains behind must not strand either part of the player.
- Restart/reset must restore the fixture's intended initial location, frame and dynamic state reliably.

## 3. Visibility contract — the hardest part

A globally straight 6–8 m corridor between a north wall and an east wall of the same hall is topologically inconsistent with ordinary global world-space meshes. **The illusion requires local spaces and boundary views, not simply moving the player between remote global coordinates.**

Minimum visible behavior:

1. **Approach from H.N:** the doorway shows believable corridor depth, framing, lighting and a view toward the far doorway. No black rectangle or false wall that opens just before contact.
2. **Walk through P:** geometry reads as a single straight, short corridor; no visible corner, camera swivel, fade, forced animation, pause or geometry pop.
3. **Approach H.E from P:** the player can recognize the hall *before* fully entering (for example its prominent clock/dais), and sees correct orientation when emerging.
4. **Reverse the route:** both doorway views and the passage remain similarly coherent.
5. **Stand inside the hall and see N and E in one camera view:** both are stable, coherent apertures. Avoid obvious recursive rendering artifacts, mirrored text, duplicate room objects or incorrect room perspectives.
6. **Approach obliquely, look sideways, or back toward the doorway while crossing:** no glaring hole, clipped wall, one-frame flash or inverted view.

A portal/secondary-camera view clipped to an aperture, or a correctly masked local-space representation, are plausible strategies; **the implementation choice is not predetermined here**. Prefer the smallest reusable technique that genuinely meets the requirements. Do not fake success by restricting all tests to directly forward-looking camera angles. Recursion, if supported, must be explicitly bounded. If the renderer cannot meet a visibility requirement without disproportionate work, stop and show a minimal video/screenshot demonstrating the obstruction and a measured alternative; do not quietly reduce the experience.

The hall remains **one logical set of objects and state**. Rendering the same logical hall from an additional camera/view does not constitute a second gameplay instance. A duplicated independently mutable hall scene would fail this gate.

## 4. Fixture requirements

The fixture must run in the existing static-server/browser development setup (for example a **new isolated test route** or an opt-in test page). It must not change the normal `/?level=4&mode=day` experience. Use existing Three.js / game controls wherever viable; avoid new packages, build systems and complex new asset models.

Keep it simple: a rectangular hall with two differently oriented, labelled **N / E** test doors, a prominent asymmetric landmark (clock or colored wall panel), one interactive state marker (a toggled door or object that demonstrably persists), and a well-lit straight passage. The final Great Hall signs are **not** introduced in Gate B; test labels may make debugging easier. No need to reproduce the 420 m² finished hall or its furniture.

Do not add new authoritative clocks or new game modes. Reuse existing player camera and collision code if practical, with a narrow interception or extension point for threshold transitions. The prototype may introduce a small reusable component responsible for spatial transforms and portal visibility; it should not make `Game.js` a larger god object or force broad changes to the existing area graph.

## 5. Invariants and architecture boundaries

- `Player` remains the authority over yaw/pitch, input, velocity, grounded state and camera pose. Any crossing uses its existing rotation convention and must run in a defined order relative to movement/collision steps.
- Preserve world-up Y, explicit yaw/pitch and **zero camera roll**.
- The existing world/room IDs and four-class session are untouched. The fixture's unique location IDs are independent from the campaign's current x/z streaming rectangles.
- Do not model this link as an ordinary shared world-space aperture in the existing `SchoolDefinition` manifest; such apertures explicitly describe coincident geometry and are not sufficient for non-Euclidean topology.
- Keep the logical passage's lifetime and the hall's persistent state distinct from drawing/mesh instances. A renderer may show the same hall more than once, but the state must remain singular.
- Evaluate whether the portal view requires loading both sides before the player approaches; prewarm any necessary resources with measurable limits. Do not let the normal four-class startup pay for an isolated fixture.
- Preserve normal door swing, collider semantics, browser caching, restart and user input outside the fixture.
- Add only focused tests and a succinct implementation record; no vision/roadmap rewriting or unrelated cleanup.

## 6. Implementation stages **within Gate B**

1. **Transform and threshold test:** In a lightweight fixture, validate reciprocal 90° yaw transforms, inverse pose/velocity mapping, and crossing detection. Stop if movement is inconsistent or introduces camera roll.
2. **Two-sided visual prototype:** Build the short straight corridor and live views at both mouths. Verify that the hall landmark is visible through the appropriate doorway before crossing. Do not integrate into the real Great Hall yet.
3. **Interactive runtime validation:** Run first-person forward/reverse/mid-corridor turns, boundary jitter, oblique crossings, and simultaneous-view checks. Add automated regressions that exercise the normal controls and some genuine rendered browser output.
4. **Cost and risk report:** Measure worst presented-frame gap, additional graphics passes/render targets or other resource overhead if measurable, startup change to the **normal game**, and fixture-only overhead. State the approach chosen, its limits, and exactly what Gate C would require.

These stages belong to a **single isolated prototype deliverable**. The implementing agent must stop and report if the technique cannot meet acceptance without a major renderer/engine redesign. It must not self-authorize that redesign.

## 7. Verification checklist

**Geometry and physics**

- H.N → P → H.E and H.E → P → H.N work at normal walking speed, and with held input across the crossing.
- Turn around at 25%, 50% and 75% of P, returning through the original mouth each time.
- Cross the same threshold repeatedly, stand on it, strafe along it, approach diagonally, reverse at the plane, and test near wall edges.
- Camera yaw/pitch, sideways motion and grounded status remain coherent; zero roll; no camera snap or lost displacement.
- Landmark and mutable hall object retain identity/state across at least ten reciprocal traversals and after a retreat/re-entry into the fixture.

**Rendering**

- Screenshots or short clips from both hall mouths looking into P, both P mouths looking toward H, the corridor midpoint in both directions, and a hall vantage where both mouths can be seen together.
- Inspect oblique views and turns at thresholds; no opaque masks, exposed world void, hall duplication, abrupt geometry switching, or noticeable flicker.
- Verify no unresolved recursive-portal artifacts or unstable near-plane clipping in typical first-person views.

**Regression and performance**

- Run relevant Node transform/movement tests and browser tests of actual traversal; explicitly report added test count and existing test totals.
- Existing full four-class day, standalone Mathematics and Latin, and exploration remain unchanged and pass their usual regressions.
- Load the **normal game page** both cold and cache-warm, ensuring no new fixture bytes are on its critical startup path. Report measured normal cold transfer change (target **zero** within normal measurement noise).
- Record fixture-specific frame timings, rendering overhead and any extra area/model residency. Do not claim 60 FPS or zero regressions without measurement.
- Stop before commits/pushes and before opening the actual north/east Great Hall walls.

## 8. Accept / reject Gate B

**Approve only if** the owner can personally play a short, apparently straight corridor; leave the one hall through the north mouth; return through its east mouth; do the reverse; and turn back halfway, all without visible teleports, awkward orientation resets or duplicated hall state. Clear in-doorway sightlines must be convincing. The build must leave the normal game unaffected.

**Do not approve if** it relies on a long hallway, a curved hallway, one-way teleport, hidden loading screen, a new identical hall with independent state, a spin/roll of the camera, a mandatory closed-door transition, a discontinuity that is obvious when looking sideways, or a major unapproved engine rewrite.

**Gate C is deliberately not authorized.** Once Gate B passes user gameplay review, prepare a separate integration specification to fit the mechanism behind the sealed north `(72,0,44.50)` and east `(76,0,35)` Great Hall walls, with two identical `SHORT WAY` signs and ordinary hall routes unchanged.

## 9. Required implementer response

Return, concisely:

1. Fixture URL / exact run instructions.
2. Architectural technique selected and why it was the least invasive adequate approach.
3. Demonstrated traversal and visibility behavior, including limitations and known artifacts.
4. Test results **actually run**, performance/startup change, and concrete evidence links with **repository-relative paths**.
5. Files modified and clear statement that Great Hall campaign walls, four scheduled classes, and commits/pushes were untouched.

No staged gate escalation, extra features or unsolicited refactoring.

## 10. Gate B implementation and verification record

With the project served by `python3 -m http.server 8090`, open
[the standalone fixture](http://localhost:8090/tests/short-way/). Click **Enter the hall**. Walk through either N or E and continue straight or turn back inside the passage. Use **E** at the clock to switch its marker and **R** to reset the fixture.

The fixture keeps one hall scene and one seven-metre passage scene. `Threshold.js` defines each reciprocal frame and signed capsule crossing. `ThresholdPlayer.js` reuses Player input, pose and vertical physics and Level collision. It maps the unused horizontal stride and velocity before completing the step on the receiving side. `ApertureRenderer.js` renders the receiving scene from a transformed camera, clips at the receiving plane and samples the result on the doorway. An eye on the threshold has no projected doorway polygon, so the renderer tests that narrow case with a per-pixel ray mask. The mask keeps both halves of a sideways view live.

| Review view | Chrome captures |
| --- | --- |
| Both hall apertures | [One frame with N and E](references/short-way-gate-b/both-mouths.jpg) |
| Hall approaches | [N](references/short-way-gate-b/hall-north.jpg) · [E](references/short-way-gate-b/hall-east.jpg) · [N oblique](references/short-way-gate-b/north-oblique.jpg) · [E oblique](references/short-way-gate-b/east-oblique.jpg) |
| Passage looking into the same hall | [Near](references/short-way-gate-b/passage-near.jpg) · [Far](references/short-way-gate-b/passage-far.jpg) |
| Passage midpoint | [Toward N](references/short-way-gate-b/midpoint-north.jpg) · [Toward E](references/short-way-gate-b/midpoint-east.jpg) |
| Matching seam views | [Before](references/short-way-gate-b/east-before-seam.jpg) · [On the plane](references/short-way-gate-b/east-on-seam.jpg) · [After](references/short-way-gate-b/east-after-seam.jpg) |
| Sideways at the same crossing | [Before](references/short-way-gate-b/sideways-before.jpg) · [On the plane](references/short-way-gate-b/sideways-on-seam.jpg) · [After](references/short-way-gate-b/sideways-after.jpg) |

- **Six new Node tests** passed with `node --test tests/short-way/run-tests.js`. They cover inverse mapping, preserved step remainder and airborne state, stationary and tangential motion, jamb clearance, repeated seam reversals, both directions and all three retreat depths.
- **Four automated Chrome check groups** passed with `node tests/short-way/run-chrome.mjs`. They used Pointer Lock, real walking and mouse input, both entrances, six turn-backs and ten reciprocal circuits with the same marker. The first-person pixel check covered before, exactly on, and after the east threshold. The two comparisons averaged **0.15** and **0.13** levels of difference on an 8-bit channel. Both doorway views remained live in the same hall frame.
- At **1440 × 900** on Apple M5 Pro / ANGLE Metal, the 40-crossing trace measured **16.67 ms maximum** and **16.67 ms p95** between compositor presentation events across 3,326 samples. Renderer submission was **0.80 ms p95** and **1.10 ms maximum**. Axial traversal used at most three render passes per frame. The simultaneous two-mouth view used five passes with 153 draw calls. The fixture transferred **685,722 B** cold, including the vendored Three.js, and used no model downloads.
- Secondary views are capped at three nested apertures and 960 × 720 pixels. The measured targets were **960 × 600**. Six color/depth targets represent roughly **26.4 MiB** of attachments at that size, assuming four bytes each for color and depth. No measured walking frame reached the recursion cutoff. The reduced-resolution views have slight edge aliasing. This fixture keeps both local spaces resident and draws opaque geometry. Campaign integration would need to bound destination residency and test the Great Hall's materials, sightlines, and render cost.
- The existing campaign suites passed **145 Node and 116 Chrome tests**. Normal day-page startup transferred **8,649,030 B cold** and **1,235 B warm**, identical to the Great Hall baseline for both loads. The cold readiness sample was **3.17 s**, and cached readiness was **287 ms**. Gate B adds no script, model or rendering work to the campaign bootstrap.
- Separate Chrome playthroughs passed the full four-class day and full restart, Cartography deadline and retry checks, both standalone Mathematics routes, and standalone Latin. Untimed exploration from reception through West Walk activated the Great Hall and allowed a restart with zero fixture requests.
