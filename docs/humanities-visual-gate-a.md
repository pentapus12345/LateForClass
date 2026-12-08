# LateForClass — Visual Identity Gate D1: Humanities Reference Wing

**Status:** approved design direction; implementation pending. **Scope:** North Teaching / Humanities (H wing) only. **Source inspected:** user-supplied `first-court(1).json` dated 5 December 2026, plus approved school numbering plan. The user has since approved room-numbering and signage implementation; use the current checked-out manifest as the final source of *as-built* geometry and public text.

## Goal and success criterion

Make the North Teaching languages wing immediately distinguishable from the Great Hall, the Science range, and the Library, **while remaining a believable, older English school**. From the West Walk/North Teaching approach a player should recognize a Humanities identity before reading room numbers. This is a **single reference treatment** for review, *not* permission to dress the entire school.

The reference visual language is burgundy and muted olive textiles, dark oak with age/wear, parchment and charcoal lettering, classical manuscript reproductions made as original artwork, and three distinct fictional portraits (different faces, periods, clothes, poses and frames). The wing should be learned via three landmarks: a large language-entry tapestry, a scholar display at the Latin/Greek decision, and an oak examination/honours board near the alternate Candidates’ entrance.

## Physical anchors from manifest

- `north-teaching` ground floor at `Y=0`; main teaching passage centered near `Z=72`, extending approximately `X=46.5–79.3`; North Teaching corridor ceiling `Y=3.7`.
- **History**, canonical `north-history`, current approved public code **H-001**, room center approx. `(50,0,77.5)`, main south doorway `(50,0,73.5)`.
- **Latin**, `north-latin`, **H-002**, room center `(57.5,0,77.5)`, main doorway `(61,0,77)` and second Candidates' entrance `(58.5,0,81.5)`.
- **Greek**, `north-greek`, **H-003**, center `(68.5,0,77.5)`, doorway `(65,0,77)`.
- Language lobby centered around `(63,0,77.5)` with a labeled southern opening near `Z=73.5`; its lintel sign is at `(63,3.29,73.3)` in the *earlier* manifest.
- Alternate Candidates’ approach around `X≈44.4, Z≈77–82.5` and northern return around `Z≈82.5`.
- Crucial existing signs include Humanities entrance direction boards at `(61.05,2.52,72.71)` and `(64.95,2.52,72.71)`, the language lintel at `(63,3.29,73.3)`, and the Candidates’ boards around `(47.89,2.68,73.294)` and `(56.02,2.12,81.723)`.

**All positions are reference anchors, not final decoration transforms.** First fit and mount each item to real, unobstructed as-built surfaces; if an anchor is unsafe, move locally or omit it and report. Do not cut new architecture or move existing doors/windows/signs to make decoration fit.

## Content and art direction

### H1 — Department landmark tapestry
An original woven-look textile (roughly 1.6–2.2 m tall; fitted width) on a **verified clear wall in the south approach to the language lobby**, not across the opening. A faded burgundy ground, olive-gold border, stylized laurel, scroll and ink motifs; optional small school quartered shield used as a secondary accent. It must visibly have a top hanging bar, finite thickness and a few real folds rather than a flat sign plane. It is the first sign that this is Humanities.

### H2 — Latin/Greek scholar display
**Two different fictional classical scholars**, not repeated Great Hall portraits, fitted on two **clear, readable wall bays** near the language-lobby choice. One older humanist in black robes with worn folio, one younger linguist in a faded academic red robe. Period-appropriate paintings, visibly different silhouettes and framing. Avoid placing a portrait behind a swinging door, a direction board, a window or the player-camera approach. Small original Latin/Greek inscriptions may appear as environmental detail but must **not** constitute wrong directions.

### H3 — Examination / honours board
An oak-framed academic notice near the **Candidates’ Passage** with aged parchment inserts and unevenly updated entries. It should read as bureaucracy, not a navigational sign. Example microcopy: `EXAMINATION DISTINCTIONS`, `TRANSLATION — Commended`, `PRONUNCIATION — Under Review`, `Candidates are requested to queue in alphabetical order, irrespective of name.` Keep ordinary text appropriately readable, and no fabricated directions. Obvious comic copy is limited to one discreet line; no fluorescent or modern UI.

### H4 — Smaller scholarly details
Original manuscript folios or wall chart with grammar paradigms, a small lectern or carved book stand, and a rolled-map shelf **only when the local wall/collision space supports them**. Include one fabric colour echo in History or the West approach so the identity is recognizable without filling every wall. Reuse existing compact geometry/materials where possible.

### H5 — Consistent walls, not a complete rebuild
Fitted dark oak dado/wall panels on a few prominent corridor bays, with aged plaster above. Preserve existing architecture and North Teaching's distinctive post-medieval style; do **not** copy the Great Hall's refectory tables, chandeliers, heraldic banners or stone mantle wholesale. Keep the area brighter and more scholarly than the ceremonial hall.

## Exact pilot inventory and priority

See `docs/humanities-visual-gate-a-placements.csv`. This is a constrained **8-installation** sample. Priority 1 must succeed; priority 2 may be omitted for geometric fit rather than moved to unrelated parts of school.

## Navigation and gameplay protections

- Preserve canonical room IDs, approved public numbers **H-001/H-002/H-003**, all room signs, directions and the approved overloaded-signage pilot.
- Keep **both** Latin entrances, History and Greek, North Teaching junctions and approach to Upper Schools clear. Do not block the five-class day, especially the 30-second Latin leg, its retry checkpoint or the route from Latin to the Schoolroom.
- Never place a tapestry over a window, door, portal, architectural seam or required wayfinding sign. Preserve normal E interaction and door swings.
- Use shared, original, compressed assets, loaded with `north-teaching`, without making them required on cold game startup; no per-portrait dynamic lights or expensive new shadows.
- Keep visuals plausible in oblique approach views; test from eye height, not just front-on orthographic.
- Treat age, patina and asymmetry as a feature but do not introduce gameplay-relevant misinformation.

## Acceptance gates

1. At least one **striking Humanities landmark visible from normal approach**; correctly legible Latin and Greek doors/room codes remain easily found.
2. Two **genuinely distinct** scholar portraits and a detailed examination board; no accidental Great Hall portrait repetition.
3. Real textile folds and credible suspension; no obvious floating surfaces, no clipping with doors or lanterns.
4. Matching first-person views before/after from the West approach, Latin/Greek lobby and Candidates’ return; visible improvement beyond small pixel detail.
5. Keyboard play through History, Latin (both doors), Greek and north-to-Upper-Schools connection; full school-day and SHORT WAY regressions at final submission.
6. Report asset/transfer and portal/camera impact. New decorations stream with the area and do not significantly increase the already exceeded 8 MiB startup budget.

## Implementation order

Build the largest tapestry and scholar portrait pair, capture normal-player views, **then** add smaller board and oak treatment; stop if pilot's visual design plainly fails. Do not proceed to Sciences, Arts or Library, and do not alter the school route graph. Change gameplay code only if essential for safe asset mounting or disposal.

## What remains for later

- Science and Mathematics: green-black slate, brass apparatus, natural philosophy collections.
- Arts and Surveying: faded indigo/ochre, student artwork and drawing/plaster casts.
- Library: rich oak stacks, fragile manuscript cases, warm focused lamps.
- Environmental NPCs, hall pass and self-sighting through SHORT WAY are roadmap ideas, **not part of this gate**.
