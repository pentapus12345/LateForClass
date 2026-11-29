# Route-dependent impossible architecture — a recognizable hall in another building

**Status:** Long-range design intent for milestone 26. **Not approved for implementation.** Keep ordinary school geometry and milestone 21 unchanged.

## The intended experience

The player explores an enormous, confusing but initially physically plausible school. They learn a distinctive **grand hall, atrium or courtyard**: its proportions, central staircase or structural rhythm, perhaps a portrait, statue, vault or unforgettable window. They follow a circuit through other passages and eventually return to what is unmistakably **the same hall**.

But the architecture around that hall is different. A corridor that previously entered on one side may be absent; another wing, staircase or pair of new passage openings may now be present. The apparent level or building served by those connections can be incompatible with the hall's previously observed surroundings. It feels as if **the same recognizable space now belongs to a different building**. Even a careful floor plan cannot embed both visits in one ordinary three-dimensional structure.

This is **not** a classroom being redecorated, a completely unrelated room substituted for the original, or an unchanged room with identical-looking doors secretly routing to different destinations. **Different architectural configurations must be visibly real:** adjoining walls, corridor mouths, staircases, circulation geometry, sightlines and connected wings can differ. The core identity of the hall remains recognizable, but its perimeter and connections need not be identical.

For example:

- **Arrival A, by the west cloister:** The monumental hall has a north colonnade, three visible passages, a library stair and a south gallery.
- **Arrival B, after circling through the east academic range:** The same signature vault, columns and central portrait are there, but the north colonnade opens into two extra corridors, the stair is elsewhere or has a different landing, and the south gallery joins a distant wing that cannot coexist with the first layout.
- Both versions must feel like complete, architecturally plausible parts of the school when examined locally. The impossibility emerges through *comparison and familiarity*, not through collapsing walls in front of the player.

M. C. Escher is an artistic analogy for spatial contradiction and relative orientation, not a requirement to reproduce any specific artwork. The institution treats the situation as bureaucratically ordinary.

## Non-negotiable design principles

1. **Recognition:** Retain enough defining architectural proportions, landmarks, materials and central spatial identity that the player recognizes the hall across visits. Its perimeter is allowed to differ; exact floor plans and exit locations are **not** invariant.
2. **Architectural change, not just exit remapping:** At least one clearly visible and traversable difference exists in the surrounding structure: a new or missing passage, differently located stair, incompatible wing, changed gallery or altered opening arrangement.
3. **Deterministic, learnable context:** Arrival route, directional circuit or another explicitly authored traversal rule selects one coherent architectural configuration. No random rebuilds and no unmotivated changes while the player observes the surfaces.
4. **Locally coherent construction:** Every configuration has fitted geometry, correct collisions, credible sightlines, controlled illumination and functioning exits. The space should look constructed, not glitched.
5. **Reliable navigation:** Backtracking, reversing direction, doors, recovery, retry and objectives have defined behavior. There are no soft-locks or silently unreachable scheduled classrooms.
6. **Most geography stays trustworthy:** The effect is introduced late, sparingly and meaningfully. Players must have learned the familiar place first; strange configurations eventually become something they can understand and exploit.
7. **Gameplay first:** A configuration can provide an alternative route or a timed advantage. A future puzzle should depend on discovering *which architecture can be reached how*, not guessing which identical doorway teleports somewhere else.

## Technical design questions — investigate when the milestone is approved

The current implementation uses one shared world coordinate space, world-space connection apertures, and position-based area residency. Streaming alone cannot create the illusion. A future proof of concept should answer, without rewriting the entire engine prematurely:

- **Place identity vs configuration:** How can a recognizable hall have one logical identity and multiple authored geometric configurations, potentially with different footprints, neighboring areas and connection graphs?
- **Local frames and transformations:** How will the player move between otherwise incompatible coordinate frames while preserving view direction, perceived momentum, floor contact and normal first-person controls?
- **Configuration selection:** What minimal traversal history is recorded? When is the chosen configuration fixed, and how do quick reversals or retracing the route behave?
- **Rendering and occlusion:** What does a player see through a doorway, arch or courtyard window *before* crossing? Can a bend, antechamber or visibility gate conceal the transition without obvious popping? Do we eventually need actual portal rendering?
- **Atomic lifecycle:** How can a configuration change swap the correct **visible geometry, colliders, doors, lights, signs and streaming dependencies together**, rather than temporarily exposing an impossible hybrid or costing time to compile assets?
- **Persistence and fairness:** Which door/object states belong to the recognizable hall and which belong to a specific architectural configuration? Can tests verify reachability, reversible pathways and safe class deadlines for each context?
- **Performance:** Can memory and graphics resources remain bounded if a hall has two or more variants and is revisited repeatedly? Never just keep every possible configuration resident.

Do **not** implement a portal framework, global-coordinate rewrite, configuration manager or general procedural architecture system as part of milestone 21 or the next routine gameplay milestone. Future engineering choices require a specific approved fixture and measured evidence.

## Proposed minimal proof of concept — only after separate approval

Build a **small isolated test hall** with a memorable central landmark and two distinct, coherent surrounding architectural layouts. Its core is recognizably the same in both versions, but:

- Variant A offers a library-side gallery and two corridor mouths.
- Variant B offers a differently positioned staircase and additional corridor mouths that cannot fit in the same physical footprint as variant A.

Two clearly defined circuits lead to the two variants. Re-enter both ways, inspect the architecture from multiple viewpoints, use all exits, reverse direction, pause/retry, and demonstrate that visible walls and collision agree throughout. Test the player seeing through openings before crossings and verify no frame stalls or incomplete geometry. The proof is not complete if only an unchanging doorway's destination is modified; the hall's **surrounding architectural layout must actually differ**.

Only after this fixture is satisfying should the mechanic enter an existing, familiar school district. Preserve normal navigation and timed-class functionality during the experiment.

## Relationship to other planned mechanics

- **Ordinary, labyrinthine architecture** exists from the first minutes and is physically plausible. Unnecessary corridors, inconsistent renovation histories and correct-but-unhelpful signs are not supernatural changes.
- **Recoverable physical hazards** (jumps, missed gaps, detours back upstairs) are a different earlier gameplay tool; they cost time without changing geography.
- **Subtle changes to familiar routes** may precede this milestone, but the signature late-game effect is a **recognizable hall embedded in an architecturally incompatible version of the surrounding building**, not just a corridor whose endpoint has been relinked.
