# LateForClass — The Great Hall and SHORT WAY

**Status:** Approved **design direction**, not authorization to implement.  
**Recorded:** 1 December 2026.  
**Relevant documents:** `VISION.md`, `ROADMAP.md`, `docs/absurdity-and-impossible-geography.md`, `docs/impossible-room-design.md` and `docs/milestone-24-stacked-teaching-ranges.md`.

## 1. Intent

Construct a magnificent, functionally important **Great Hall** within the continuous school, provisionally opposite **Room 31 (Book Office)** near Library Court's West Walk, subject to measured architectural survey. It is an actual campus hub, not merely the setting for a visual trick. From the start of a new game, its ordinary exits and its first subtle impossible connection are part of the school; the player is not obliged to discover the trick during the opening classes.

The Great Hall should feel normal by the school's standards: centuries of alterations, institutional notices, confusingly inherited nomenclature, assembled students, long tables, a dais, portraits, a fireplace or equivalent landmark, a prominent clock, high timber roof and distinctive windows. These are design cues, not permission to add all furnishings before the hall's routes and geometry have been verified.

## 2. SHORT WAY — the precise gag

The Great Hall has several separate, useful exits to other connected school routes. **Two exits, one on the north side and one on the east side, carry exactly the same plain sign:**

> **SHORT WAY**

They are two ends of **one genuinely short, perfectly straight corridor**, not two disconnected passages bearing similar names. The corridor is short in both perceived walking time and physical-looking length: approximately a brief crossing, with the exact dimensions determined by the eventual hall geometry. **Do not secretly make SHORT WAY a long, winding hallway. The fact that its label is literally true is part of the joke.**

Walking *straight* out through the **north** door and continuing through the passage returns the player through the **east** door **of the very same Great Hall**, from a 90-degree-different side. Walking from the east door through the same passage returns through the north door. The player never makes a turn in the passage; the entry and exit orientations are spatially incompatible with a single conventional Euclidean embedding. The relationship is bidirectional, stable, deterministic and learnable. There is no random destination swapping.

The punchline is not a glowing portal or a theatrical effect. It is that both plaques say SHORT WAY, the way is in fact short, and the school sees nothing worth explaining.

## 3. Hall and exits

- Provide **at least four meaningful exits**, ideally five or six after the surrounding circulation has been fitted. Aside from the two SHORT WAY mouths, connect other exits to legitimate existing or later school approaches: Library Court / West Walk, the school kitchens or service passage, a senior teaching corridor, and a further institutional route if geometry permits.
- **Do not invent an open doorway into occupied geometry.** Survey Room 31, the western and eastern faces of West Walk, south Library Court junctions, Book-carriers' Passage and area boundaries before finalizing hall placement. The placement opposite Room 31 is an intention, not a verified building footprint.
- Different exits should be useful for different school-day destinations. The hall remains interesting even if a player never enters SHORT WAY.
- The Great Hall has one **stable logical identity**. Its furniture, doors, state, central clock and landmarks must not quietly duplicate or reset just because the player uses the impossible passage.
- The two SHORT WAY signs should match exactly. Avoid explaining the impossibility through words such as *portal*, *warp*, *interdimensional*, or *teleporter*. Reserve the explicit **Interdimensional Studies** label for a later, openly absurd department.

## 4. Player experience

1. Approach a genuinely impressive, recognizable Great Hall through normal school circulation.
2. Notice an unusual amount of signage and at least two identically labelled SHORT WAY exits on **different** walls. Nothing in the introductory interface points out the trick.
3. Leave through the north SHORT WAY door. Walk straight through a **short** ordinary passage with no turn, visible reset or mandatory transition animation.
4. Emerge from the east SHORT WAY door, unmistakably **back in the same hall**. The identical clock, dais, portraits and current door states make this recognizable.
5. Reverse direction freely, emerging through the north door. Later the player may exploit the corridor as a real shortcut within a timed journey.

Keep early mandatory classes completable using ordinary routes. Initially this is discoverable, optional architecture, not an obligatory puzzle or a tutorial announcement. A later scheduled class may rely on its known, stable rule after the player has had fair opportunity to discover it.

## 5. Spatial and rendering contract

- **Single logical hall, two differently oriented doorways, one reversible short corridor.** A pair of disconnected copies of the hall is not an acceptable substitute.
- Do not assume that visual seamlessness can be obtained using a single `(x,y,z)` coordinate embedding. A dedicated logical connection with a deterministic positional **and orientation** transform is likely required, with explicit visibility and collision handling.
- The player should feel continuous walking without teleport flashes, fade-to-black, unexplained time penalties, camera roll or disorienting snaps. It is acceptable to study constrained portal views / local spaces before choosing the final implementation technique.
- Reciprocal traversal must preserve local left/right, turning, velocity/grounding where appropriate, and object state; the transforms must be inverse pairs and round trips deterministic.
- Consider line of sight at *both ends* and the case in which both exits are visible from inside the hall. This is a real rendering challenge; do not implement by blindly sharing the same world coordinates and hoping the meshes do not overlap.
- The corridor cannot introduce a new game clock, invent a loading hold, or make scheduled rooms unreachable. Its logical identity and two endpoints must cooperate with the area lifecycle and existing authoritative school clock.
- Design the passage so a player can turn around halfway and go back to the same doorway by which they entered. Do not require walking to the far exit to reverse the link.

## 6. Implementation approval gates — separate work, not all at once

**Gate A — Site survey and conventional Great Hall (future approval required).** Survey actual geometry opposite Room 31, select a fitting footprint, specify authentic normal exits, build a visually recognizable hall, and validate ordinary routes, streaming, collision, sightlines and performance. No impossible connection yet.

**Gate B — Isolated SHORT WAY proof of concept (future approval required).** In a minimal test fixture, validate a bidirectional 90-degree spatial transition through a physically short, visually straight corridor. Verify camera orientation, reverse-at-midpoint, two-way visibility, identity/state persistence, collision, and frame/streaming impact. No school-wide engine rewrite unless separately approved.

**Gate C — Install SHORT WAY in the Great Hall (future approval required).** Add matching signs and the proven link; ensure the hall remains a single recognizable place. Verify both directions, repeated loops, time-clock fairness, regular school-day routes, rendering from both doorways and correct re-entry after streaming retirement.

**Gate D — Later use as a learned route.** Only after discovery playtests, optionally place an ordinary scheduled class so the SHORT WAY is advantageous but fair. The hall may later become the stable anchor for approach-dependent *different surrounding wing geometries*, a separate, more advanced mechanic.

## 7. Acceptance / failure criteria

**Pass:** A player can walk north from the Great Hall into SHORT WAY, proceed *straight for a short distance*, and re-enter the identical Great Hall through its east side; repeat in reverse; also stop, turn back midway and return correctly. The other hall exits remain normal. There are no visible duplicated hall states, jarring transitions, missing walls, unannounced stalls, or broken schedule mechanics.

**Fail:** Passage is surprisingly long; the corridor bends; direction is one-way; the other end leads to a merely identical duplicate hall; players are teleported visibly; the exit depends randomly on previous attempts; the hall exists only as a decorative portal room; or the new geography breaks earlier classes.

## 8. Relationship to later impossible geography

SHORT WAY is an **early, fixed topological contradiction**, not the late-game casino/airport overlapping-place variant or the later route-dependent Grand Hall transformation. Preserve these as distinct mechanics. Once conventional stacked corridors and this small impossible link are established, increasingly absurd classes and context-dependent architecture can become part of navigation without undermining learnable routes.
