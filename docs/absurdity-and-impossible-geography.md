# LateForClass — Absurd Curriculum and Impossible Geography

**Status:** Long-term product direction, approved as a design concept; **not authorization to implement**.  
**Created:** 1 December 2026.  
**Relationship to existing documents:** Extends `VISION.md` and the existing `docs/impossible-room-design.md` concept. If those documents conflict on the precise type of impossibility, the distinctions in this document are the intended product direction. It does not amend any completed milestones or change the ongoing four-class school day.

## 1. Core direction

LateForClass begins as a beautiful, credible, centuries-old English boarding school with unwieldy but learnable architecture and an oppressive timetable. As the player progresses, both the curriculum and the architecture become increasingly impossible. The institution regards every absurdity as an ordinary administrative fact. The comedy is deadpan and bureaucratic, not random spectacle; the atmosphere can be unsettling but need not become primarily horror.

The game remains fundamentally about **arriving before the bell**. Knowledge of routes, landmarks, room numbers, how one entered an area, and the rules of impossible connections becomes the player's primary form of progression. The campus should be large and interconnected: **run out of time, not places to go**.

## 2. Escalation in five overlapping stages

### Stage A — Credible, layered school

Historically accreted wings, courts, galleries, basements and genuinely stacked floors; redundant stairs and corridors; conflicting yet locally truthful naming and numbering conventions. Multiple similar corridors directly above one another, with repeated windows, portraits and plans, but stable floor-specific room numbers and learned architectural distinctions. The buildings visible across First Court's cloister should eventually be enterable on multiple floors, with rooms actually occupying overlapping horizontal footprints.

### Stage B — Inappropriate classrooms

Lessons appear in locations belonging to a plausible institution but plainly unsuitable for teaching: toilets, showers, changing rooms, a janitor's closet, boiler/furnace room and maintenance spaces. Each has a believable service purpose and real adjacent corridors, not just a one-off joke or a single themed portal. Treat the location as a scheduled classroom without anyone commenting on the absurdity.

### Stage C — Hidden institutional infrastructure

Deep service corridors, underground rail or delivery tunnel, bunker, cold stores, loading areas, workshops and garages. These connect remote places through useful loops, stairs and shortcuts. Spatial understanding remains meaningful; a bunker is not just a decorative scene. Different routes vary in travel time, navigability and the cost of a wrong turn.

### Stage D — Full institutional absurdity

A casino, greenhouse, pizzeria, operating theatre, airport terminal, and ominous old disciplinary/torture chamber appear as actual interconnected departments of the school. Keep the treatment satirical and atmospheric, not gratuitously graphic. Their interiors should have ordinary architectural anatomy—offices, staff corridors, service doors, store rooms and secondary entries—and relate to the established campus.

### Stage E — Impossible geography becomes ordinary infrastructure

The absurd spaces and the impossible architecture converge. The casino **is also the airport, at exactly the same physical coordinates**; following one long approach consistently produces the casino while following another consistently produces the airport. A corridor returns to a familiar but geographically impossible part of campus. A classroom's rear door leads directly into a classroom on the far side of a courtyard, labelled **INTERDIMENSIONAL STUDIES**. Eventually the player deliberately uses these contradictions to reach class in time.

These stages can foreshadow one another but must not jump directly to full surrealism. Early architectural trust is necessary so the later betrayal is perceptible.

## 3. Three distinct types of spatial impossibility

1. **Persistent impossible connection.** Two otherwise stable places are linked by a corridor or doorway despite being impossibly far apart or geometrically incompatible. The connection is consistent and learnable. A classroom door can connect to a different classroom across the courtyard; it is not a random per-use destination switch.
2. **Approach-dependent co-located places.** Different complete environments occupy the same mathematical space (casino/airport). A discoverable route, approach or prior transition determines which *logical place* is encountered. The variant remains stable while occupied, including the room, props, exits and relevant adjacent architecture. It is not simply one ordinary room changing its wallpaper.
3. **Context-dependent grand hall topology.** A recognizable major landmark—its defining staircase, central portrait, proportions, roof or other anchors—appears again with **different surrounding architecture**: wing connections, passage mouths, stairways, courtyards, exterior context and sometimes the full local building configuration change as a deterministic consequence of route/history. The hall's identity remains evident. This is **not** the same ordinary room with individual doors secretly redirecting to different destinations.

All three may coexist later, but each should first be introduced through a limited, comprehensible case.

## 4. Player fairness and learnability

- Impossible changes must be deterministic, legible and testable. A knowledgeable player must be able to reproduce a useful route, not hope for a random correct destination.
- Never make a routine classroom door arbitrarily lead somewhere different with no discoverable reason; ordinary rooms remain ordinary.
- Retain stable landmarks where needed to expose contradictions. Let players notice matching windows, columns, clocks and courtyards in two incompatible spaces.
- On first encounter, contradictions may be mysterious. On repeated encounters, they become usable knowledge; eventually they may become necessary under tight deadlines.
- Do not rely on black-screen teleports or forced loading screens as the core illusion. Aim for visually continuous thresholds when feasible, with occlusion/streaming designed to keep architectural contradictions coherent. However, do not promise fully visible non-Euclidean portals before the renderer supports them.
- Avoid unfair countdown losses from engine stalls, trick signage with objectively false orientation, arbitrary resets, or hidden state changes that players cannot infer.
- The school should treat its impossible departments as mundane: schedules, room numbering, notices, access policies and dry official language should explain them in-world.

## 5. Examples and tone

- `INTERDIMENSIONAL STUDIES — Through access to the Fourth Form. No running between dimensions.`
- A casino officially scheduled as an applied probability teaching room.
- An airport departure hall sharing columns, ceiling dimensions and a clock with the casino, discovered only after a long approach through another wing.
- An apparently mundane corridor that reconnects to the opposite side of the familiar cloister despite impossible geometry; a player later uses it as a crucial shortcut.
- An operating theatre or cold room treated as a normal classroom for the day's attendance register.

Examples are creative candidates, **not** a locked sequence of future classes or permission to add all spaces at once.

## 6. Near-term architectural groundwork

**Priority after the currently approved Cartography implementation:** real multi-storey, horizontally overlapping architecture in the existing visible court ranges. Build several directly stacked corridors with similar plans, differentiated by numbering and subtle environmental details. Multiple staircases should connect *different sections of genuinely occupied levels*, not just isolated platforms at new heights.

Later, implement unsuitable teaching rooms inside plausible service infrastructure; then connected underground facilities. Only after a player has a robust conventional mental map should one tightly scoped impossible-connection prototype be built.

## 7. Future engine requirements — design constraints, not immediate refactor work

The current area streaming and collision model is primarily based on global `(x, y, z)` space and spatial residency. Fully overlapping worlds and approach-dependent grand hall topology will eventually require at least:

- Stable **logical place IDs** distinct from world-space coordinates, rooms and visual meshes.
- A contextual graph of traversable connections, with well-defined, deterministic transition rules.
- Place-local or instance-local coordinates / transforms where needed, so coincident mathematical coordinates need not imply the same active area.
- Context-aware residency, rendering, collisions, sound, light and visibility across transitions, preventing mutually incompatible variants from becoming simultaneously visible or collidable.
- Persistent door/object state scoped to the right logical place and timeline, with reproducible retries and session restarts.
- Tests for route-dependent transitions, backwards traversal, contextual reuse, origin/destination identity, and absence of duplicate colliders or contradictory lines of sight.

**Do not rewrite the current `World`, streaming, or coordinate model simply because of this future requirement.** First deliver conventional stacked geometry and a useful full school day. Later, develop a tiny controlled topology/portal proof of concept in isolation, compare rendering/complexity costs, then adopt the minimum architectural change that demonstrates the intended experience.

## 8. Roadmap intent / sequencing

1. Complete and playtest Cartography as the fourth school-day class; preserve the three previous legs.
2. Construct genuinely vertically stacked ranges across the cloister, with repeated but distinguishable corridors and alternate routes.
3. Introduce inappropriate but plausible school facilities as classrooms and connect them through service passages.
4. Expand through underground/industrial/service areas; integrate recoverable falls when lower routes exist.
5. Prototype a single stable impossible connection.
6. Prototype approach-dependent co-located environments (casino/airport).
7. Prototype context-dependent surrounding architecture around a recognizable grand hall.
8. Combine learned conventional and impossible navigation rules into later timed lessons, including Interdimensional Studies.

Every milestone requires separate explicit approval and staged visual/runtime testing. Codex is for **implementation and runtime debugging**; product design, specifications and documentation are prepared and reviewed in ChatGPT.

## 9. Great Hall and SHORT WAY — early optional spatial impossibility

The first impossible connection should appear **early**, not be held until the late-game Interdimensional Studies department. Place a prominent Great Hall provisionally across the West Walk from **Room 31 / Book Office**, subject to actual architectural survey. The hall must be useful as a normal hub with **several** outward passages and unmistakable common landmarks.

Two hall exits, on the **north and east** sides, are labelled with the exact same matter-of-fact plaque, **SHORT WAY**. Both signs are correct: they lead to **one genuinely short, perfectly straight, two-way passage**. The player walks north out of the hall, straight through this short passage, and re-enters **the same hall** via its east door (or walks back the other way, east exit to north entry). The changed entry orientation is impossible in ordinary geometry; there is no corner, fade, glow, random routing or long corridor hiding the contradiction. **It is funnier precisely because SHORT WAY really is short.** The school does not comment on its unusual geometry.

This connection is optional to discover during the earliest timetabled lessons and should not be required to beat the already-established four-class school day. Later it may become a useful learned shortcut under a deadline. **One logical hall identity** must survive repeated use, and a player who reverses halfway down the passage must return naturally through the same opening. Implement the corridor using a validated local spatial transition, not two fake copies of the same room.

This is distinct from the **later** possibility of arriving at that recognizable hall amid genuinely different surrounding wings and staircases, and from the casino/airport sharing physical coordinates under different arrival contexts. Those later arrangements are complex configurations; SHORT WAY is a fixed, reciprocal, local topological impossibility.

Full intent, phased proof-of-concept and acceptance criteria: [Great Hall and SHORT WAY](great-hall-and-short-way.md).

