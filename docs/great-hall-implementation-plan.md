# LateForClass — Great Hall implementation plan

**Design baseline:** 4 December 2026. **Authority:** complements `docs/great-hall-and-short-way.md`, `docs/absurdity-and-impossible-geography.md`, `VISION.md`, and `ROADMAP.md`. **Status:** Great Hall site/ordinary-circulation planning approved for Codex survey; no unreviewed geometry is authorized. **Owner's direction:** ChatGPT designs and reviews; Codex implements and performs runtime debugging/tests.

## 1. Product decision

Prioritize a **real Great Hall** over forced elevated bridge retrofits. The hall should become a major, memorable, conventionally usable school hub, near Room 31, with several *distinct* ordinary routes. Introduce its impossible link early in the game's geography but only **after** the ordinary hall architecture is sound. Retain the previously specified SHORT WAY design: two **identically signed** north/east doors of the **same logical Great Hall**, joined by a genuinely **short**, visually **straight**, **bidirectional** passage; leaving north arrives east and vice versa, without visible loading or a duplicate hall. The corridor is short, not secretly long. It should feel mundanely institutional and unexplained. Do not implement SHORT WAY in this first phase.

The Great Hall **does not replace the current school hub**, does not require reworking the four-class schedule, and must not be constructed as a tiny featureless box merely to check an architectural requirement. Its useful ordinary passages come before the impossible connection. Future elevated circulation may branch from well-chosen hall landings, but this milestone must **not promise** unsupported upper-floor connections to existing East Range or Old Library.

## 2. Grounded as-built facts (from 2026-12-04 supplied school manifest)

- Room **31 / Book Office**: `id=book-office`; bounds center **(x=44.05, z=45.0)**, size **4.5 × 3.4 m**, ceiling **3.45 m**. Door at **(x=46.5, y=0, z=45)** opening toward the **West Walk**.
- **West Walk** circulation floor: center near **(x=48.0,z=52.5)**, 3 m wide by 31 m long. Its southern entry/turn runs near `(45.75, 35.25)`. The **Library south junction** is around `(51.75, 50.0)`.
- **Room 32 / Catalogue Room**: center `(44.05,54.5)`, 4.5 × 5.4 m; Room **33 / Old Library** center `(42.55,63.5)`, 7.5 × 9.4 m. The Old Library gallery is at **y=2.40**.
- **East Range** circulation runs roughly `x=10…42, z=32…38`; ground y=0; first y=4.86; second y=8.60. The currently built stacked slice is eastern, `x=30.35…42`. Its room 25 and lookout/tower sightline must remain unchanged.
- **North Teaching** and Book Passage lie farther north/east. Existing inter-area `library-gallery ↔ north-teaching` crossing is **z=68, x≈46.68…49.32**; `library-gallery ↔ book-passage` crossing is **x=54, z≈48.88…51.12**. These edges require careful protection; a plausible “empty lot opposite Room 31” has **not** been verified.
- Prior B1 geometry survey found that elevated East Range–Old Library crossings would require awkward ~2.46 m level changes and two independent new links for a loop. **Those bridges are not approved** and are not prerequisites for the Great Hall.
- The four-class day (Mathematics/Latin/English Composition/Cartography) is accepted and must remain unchanged. The latest supplied Gate A cold startup is **8,603,195 B**, **214,587 B over** the 8 MiB target. Prefer new assets that stream, reuse existing material/model families, and do not increase the critical cold boot unless justified.

**Important:** These are anchored survey coordinates, not final hall dimensions, clearance approval, or permission to move neighboring rooms. The local checkout is authoritative for full solids, roof forms, door swings, streaming ownership, and visibility.

## 3. Architectural brief: the hall must matter without its trick

- Character: an unusually grand, somewhat over-serious English school **assembly/refectory hall**; high timber roof, prominent head-table/dais, long communal tables or a flexible central aisle, portraits, one recognisable clock, tall windows, restrained institutional signs, deep timber/stone finishes. A coherent hall silhouette and multiple sightlines are more important than furnishing quantity.
- Size: plan enough volume to feel significantly larger than the library classrooms and to read unmistakably as a hub from its entrance. **No arbitrary dimensions without measured available footprint.** If the opposite-Room-31 site is too constrained for an actual great hall, report that and propose a nearby footprint/extension rather than quietly shrinking the hall.
- **Ordinary circulation:** target **at least three meaningful ordinary connections** to distinct existing routes/approaches (e.g., West Walk, a library/service approach, and a teaching-bound route) where actual geometry allows; at minimum two independent usable routes for initial hall gameplay, with a third reserved and physically plausible. **Do not count the two future SHORT WAY mouths as normal exits.** Avoid faux exits that terminate in unused geometry.
- Reserve locations on *north and east interior walls*, as appropriate after survey, for the two future SHORT WAY entrances. Their geometry must allow a short **straight-looking corridor** from either side, even though its topological link will violate the Euclidean orientation relationship. Do not build a physically curved conventional connection and label it SHORT WAY. Reserve enough door clearance and visibility, but keep the future openings closed until the portal mechanism is proven.
- Hall remains one stable logical location; paths and future link cannot split persistent hall state into cloned independent copies. Ensure wayfinding connects to established First Court / Library Court routes and leaves four scheduled paths intact.
- No late-game casino/airport overlap or approach-dependent Grand Hall transformations during these gates.

## 4. Approval gates

### Gate 0 — Exact site/route survey (do this **first**, stop for owner decision)

1. Inspect the current local `assets/schools/first-court.json`, `scripts/build_library_court.py`, other GLB builders, connection graph, collision/door footprints and sightline/streaming ownership. Include geometry across **x≈46…70, z≈35…68**, expanding as needed to include all obstructing roofs/rooms.
2. Produce a **dimensioned top-down plan** showing Room 31, West Walk, south junction, Book Passage, neighboring rooms, existing normal routes, proposed hall **walls/roof**, entrance points and the **two reserved SHORT WAY wall locations** (north/east, if feasible). Annotate corridors, conflicts, elevations, door sweeps, windows and courtyard/oriel sightlines.
3. Show **two or three realistic alternative hall footprints** if the original directly opposite Room 31 conflicts with circulation. Score each for grandeur, route usefulness, heritage visual consistency, build impact, future SHORT WAY feasibility and startup/streaming risk. Recommend exactly one. An architectural addition or extension can be proposed if honest about the implications.
4. Verify at least **two real independent ordinary entries/routes** and show how a third could be connected. A single entrance plus a decorative dead end does not qualify as a hub.
5. Show whether any hall entrance would alter current time-critical routes or existing roof/window/tower views. Preserve previous assets and destinations.
6. **Stop** after producing the survey with plan and recommendation; **do not build, alter code, commit, or push**. Owner will authorize a footprint and Gate A in a separate turn.

### Gate A — Build the conventional Great Hall (after survey/owner approval)

- Build shell, hall interior, room identity, normal doorways, roof/windows, basic landmark furniture and signage, correct collisions, area ownership, streaming and realistic architectural connections. Favor asset reuse and off-critical-path loading. Reserve future SHORT WAY door positions without enabling them.
- At least two useful distinct normal entrances in the playable first phase and a clearly documented route to the third, or complete all three if demonstrated feasible. The player should be able to enter by one route and leave by another.
- Verify all four classes, standalone modes, restart, door swing, visibility from inside/outside, retreat/unload/re-entry, cold-start bytes and frame/stall measurements. Include screenshots at entrances, hall long axis, future north/east wall positions and courtyard approaches. Stop for visual review; no auto-commit/push.

### Gate B — Isolated impossible-corridor engineering proof (separate approval)

- Prove a **short, straight-looking** passage linking *two differently oriented doorways of one logical room* in both directions, inverse coordinate+orientation transforms, stable player orientation and motion, reverse midway, no blink/fade, no duplicate room state, correct render/collision from both mouths, streaming/clock invariants. Use isolated fixture, avoid wholesale architecture refactor until justified.

### Gate C — Install SHORT WAY (separate approval)

- Fit the proven link to the two Great Hall wall positions. Both plaques read exactly **SHORT WAY**. The corridor is genuinely short; walking straight from the hall's north mouth returns through its east mouth, and the reverse works identically. The main hall does not duplicate or reset. Test both ends visible, repeated traversal, mid-passage U-turn, distinct normal exits, four-class regressions and return after streaming retirement. No special visual FX or tutorial.

### Gate D — Optional later route use

- After natural discovery playtests, consider a future class journey that benefits from SHORT WAY; do not retrofit the first four deadlines or force a tutorial.

## 5. Design review criteria and stop conditions

A convincing architectural footprint, independent normal hall exits, readable wayfinding, absence of broken established circulation, recognizable grandeur, and viable future reserved SHORT WAY mouths **outweigh** a rapid implementation. Stop Gate 0 if no fit exists near Room 31; show a larger/nearby alternative. Reject a hall crammed into the West Walk, a passage that occupies Room 31/32/33 or Book Passage, floating elevated bridges installed solely to close a loop, and any premature impossible geometry.

**Commit/push policy:** obtain a clean, committed local baseline before implementation so changes can be reviewed/reverted. A remote push is **optional** for purely local Codex work unless the user's workflow depends on remote access. Codex must not auto-commit or push.
