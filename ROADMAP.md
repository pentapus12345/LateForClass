# LateForClass — Development roadmap

**Reconciled:** 5 December 2026  
**Product direction:** [VISION.md](VISION.md)  
**Historical planning record:** [December 5 roadmap archive](docs/roadmap-history-through-2026-12-05.md)  
**Implementation evidence:** [CHANGELOG.md](CHANGELOG.md)

> **Status is not a task authorization.** The owner approves each implementation gate; Codex implements and tests approved code; ChatGPT handles design, specification, architecture review, mapping and roadmap maintenance. Neither commits nor pushes without owner instruction.

## At a glance

**The current game is a continuous five-lesson day in First Court and connected Library Court**, with accelerated 60× school time, the five-class retry/checkpoint model, navigable upper floors, school-wide public room codes, redesigned wayfinding signs, a fully explorable Great Hall and three working impossible spatial experiences. The game is playable and enjoyable, but it remains a developing prototype, **not** a completed campus or finalized visual experience.

**Current implementation boundary:** The **Great Hall visual-identity Gate A** (heraldry, portrait variety, fabrics and trophy cabinet) was under implementation at this reconciliation; do **not** mark it completed until the owner reports results and approves the visuals.

**Latest accepted owner observations:** Five-class Applied Maintenance and SHORT WAY work as intended; the two Great Hall balconies were tested, accepted and committed; the reworked public room numbering and signage pilot were accepted; High Teaching Wing circulation works. The repaired South/East Court visual returns were improved after multiple iterations. Other architectural imperfections and performance debt remain.

### Shipped/owner-played five-class day

| Leg | Class | Destination | Bell | Time available from prior departure | State |
| --- | --- | --- | --- | --- | --- |
| 1 | Mathematics | Mathematics classroom, canonical `ER-G-01` | 09:00 | 45 s from 08:15 | Playable |
| 2 | Latin | Latin, canonical `north-latin` | 10:15 | 30 s from 09:45 | Playable |
| 3 | English Composition | Schoolroom, canonical `GH-G-02` | 11:45 | 45 s from 11:00 | Playable |
| 4 | Cartography | Upper Schools, canonical `upper-cartography` | 14:12 | 102 s from 12:30 | Playable; allowance expanded by owner |
| 5 | Applied Maintenance | **Great Hall Utility Closet**, canonical `utility-closet` | 15:19 | 34 s from 14:45 | Playable; SHORT WAY deliberately misleading |

These are the most recent reported lesson timings, **not a guarantee that the checked-out manifest was inspected after every subsequent local edit**. Always preserve canonical IDs and verify the local manifest before changing schedules. The public wing-code mapping is in [school-room-map.csv](docs/school-room-map.csv) and its design in [school-identity-and-room-numbering.md](docs/school-identity-and-room-numbering.md). Public labels can change without changing game identities.

## 1. Delivered foundation — historical milestones 1–25 and approved recovery gates

The old roadmap used milestone numbers for **proposals** that subsequently diverged from what was actually built. Keep the original text in the [archive](docs/roadmap-history-through-2026-12-05.md), but do not treat its proposals as current implementation orders.

| Workstream | Delivered, not merely proposed | Remaining qualification |
| --- | --- | --- |
| Early prototypes, milestones 1–19.5 | First-person player, jumping/gravity, clock and deadline, classroom arrival, options, asset pipeline, architectural kit, baseline tests, separated World/Level/area streaming | Historical prototypes remain regression fixtures, not future game geography |
| M20 — First Court | Gatehouse, Reception, cloisters, Mathematics, room links, physical school fragment, recoverable timed route | Some aesthetic debt remains |
| M21 — Library Court | Old Library, book passages, North Teaching, Latin and genuine multiple routes, streaming corrections | No need to reimplement old proposal stages |
| M22 — Repeated school day | Continuous timetable, several classes, stateful current-leg retry, Restart Day, readable clock and per-leg announcements | Future save/progression beyond a day undecided |
| M23 — Vertical navigation | Upper Schools, Great Stair, Servants' Stair, Cartography fourth class, alternate route timing | Original “service shortcuts and grounds” proposal is **superseded**, not an incomplete Gate A |
| M24/M25 construction and recovery | Stacked East Range levels, South/East Court two-storey occupancy, Reception and north links, High Teaching Wing, second high-level descent, corrected blocked stairs and visual returns | Owner repeatedly rejected small isolated extensions; inspect the **whole network** for future changes |
| Great Hall and impossible space | Great Hall with normal entrances; SHORT WAY, 7 m straight and bidirectional; LONG WAY and Utility Closet; impossible safe viewing balcony from East Range lookout; impossible jump balcony from Upper Schools | Preserve single logical hall and portal visibility; slight oblique aliasing remains |
| School identity / wayfinding | 35 public room records mapped into wing codes, numbered plaques, accepted 10-board signage pilot plus one notice; directions verified against walkable routes | Remaining signage audit and wing-specific art are *new* work, not incomplete numbering |

**Do not repeat as future proposals:** “first connected school,” “two or three classes,” “first multistorey staircase,” “build Great Hall,” “prove SHORT WAY,” “first impossible geometry,” “add Utility Closet,” “introduce five-class day,” “invent wing numbering.” They have already been done. Where the old roadmap called for something *different* (e.g. service grounds or historic clue puzzles), retain the idea below as an optional future design, not an obligation to execute an obsolete milestone.

## 2. Current gate — Great Hall visual identity

**Status: in implementation / awaiting owner visual review.** [Gate A design](docs/visual-identity-gate-a.md) and [location mapping](docs/visual-identity-gate-a-locations.csv).

- Original fictional heraldic arms, three distinctive fictional historical portraits, selectively placed fabric/banners, and an oak-and-glass trophy cabinet at a useful approach.
- Preserve both impossible balconies, SHORT WAY, LONG WAY, the Utility Closet, all signs, five-class timetable, streaming, collision and view lines.
- **Approval depends on noticeable visual improvement from ordinary player viewpoints**, not test counts or tiny pixel deltas alone. Do not spread a generic style everywhere without a successful reference area.
- After owner approval, record the actual state and choose the next gate; no automatic expansion.

## 3. Recommended next gates — explicit order, none auto-approved

### V1. Distinctive wings rather than more generic décor

**Status: proposed design.** Extend the approved style deliberately into selected Humanities, Sciences, Arts and Library areas. Give each a recognizable material/fabric palette, original portrait/art variety, a few heraldic cues and useful landmarks. Keep much of the architecture plain; meaningful contrast is better than decoration density. A heraldic or trophy feature should be an orientation landmark, not just a repeated texture. Use compact streamed assets and verify resource cost. One wing at a time, with owner visual approval.

### P1. Focused unfamiliar-player playtests and route fairness

**Status: proposed; high priority before a sixth class.** Observe an unfamiliar player entering the day in timed mode, ideally without prompting. Record recognition of the new wing-letter numbering, where overloaded but accurate signs help or frustrate, whether they discover SHORT WAY by inference, and whether current five lessons are fairly repeatable. **This is not a request to nerf tight deadlines automatically.** Document failures that yield useful knowledge vs failures caused by illegibility, collision or ambiguous directions.

### N1. A sixth lesson that exploits the existing multistorey network

**Status: proposed, not scheduled.** Choose the location and name after playtesting the high-level spaces; avoid another construction gate just to host a classroom. Study measured routes, entry/checkpoint, wrong-floor recovery, and deadline calibration. Possible starting idea: an upper-floor study or tower-associated lesson, not approved as the next class.

### W1. Performance and visual reliability cleanup

**Status: ongoing debt, not a blocker to every artistic gate.** Most recent reported cold campaign startup was **8,815,442 bytes** versus an **8 MiB (8,388,608-byte)** target, an overage of **426,834 bytes**, before the unfinished visual-identity work. Avoid increasing startup transfers when possible, preserve lazy-loaded models, and report portal rendering overhead, long-frame spikes, cache-version behavior, stair approaches, architectural seams and streaming. A separate optimization gate is justified if worsening metrics impact actual play; do not spend every milestone obsessively shaving a few bytes.

### E1. More campus life, carefully scoped

**Status: design backlog.** A single predictable prefect with a legible patrol and an optional Hall Pass may create a route-choice penalty: brief inspection with a pass, potentially one simulated school hour (60 active seconds) of detention without. Avoid arbitrary unavoidable stops, random punishment, or forcing the player to watch time after a mathematically lost run. Inventory, pass acquisition, detection, reset semantics and exact timings **not decided**. Only implement alongside a specific lesson that needs the mechanic.

### E2. Interaction and recoverable physical hazards

**Status: design backlog.** Local route-opening interactions (keys, gates, equipment, carts, valves), optional jump shortcuts, believable falls costing time rather than lives. Start with one focused, testable mechanic rather than general inventory, combat or a broad NPC system.

### E3. SHORT WAY self-sighting Easter egg

**Status: feasibility first; not approved to implement.** Through the established Great Hall SHORT WAY portal, a very simple old-fashioned school-uniformed **player representation** may be visible from the geometrically correct viewpoint and mirror movement/jump. Normally omit it from the first-person camera. Do not fake a preplaced duplicate, demand customization or mandate expensive recursive portal rendering for a sight gag. Check real source/destination view transforms before commissioning.

## 4. Future architecture and surreal curriculum — design backlog

- **Great Hall further uses:** established safe overlook and jumpable gallery are DONE; later lessons may exploit them. Do not rebuild these balconies.
- **Bell tower upper access and summit classroom:** distinctive vertical goal with more than one learned approach. The tower's existing exterior is **not** a playable tower interior; survey and design before building it. Potential class can be absurdly mundane at an absurd height.
- **Real grounds and service passages:** playable gardens, sports pitch, kitchens, delivery routes, boiler or furnace room, underground infrastructure. Some service passage gameplay exists already (LONG WAY, Lower Stores); new areas should be worthwhile and interconnected, not mere extensions.
- **Investigative/historic clues:** older names, renamed doors, true but overloaded notices, institutional rules and learned relationships. Retain the *intellectual challenge* from the old M24 proposal, not its now-conflicting milestone number.
- **Strange curricula:** eventual lessons in toilets, showers, locker rooms, janitor closet, boiler/furnace, tunnels, freezer, workshop, greenhouse, pizzeria, casino, operating theatre, airport, and ominous disciplinary rooms. Absurdity escalates without the school acknowledging it as extraordinary. See [Absurdity and Impossible Geography](docs/absurdity-and-impossible-geography.md).
- **Advanced impossible geography:** route-dependent versions of a recognizable Great Hall, same-world-coordinate casino/airport entered through different learnable approaches, impossible distant door connections; **distinct from the already delivered stable SHORT WAY and balconies**. Keep mental-map logic deterministic, avoid random classroom door reassignment and avoid a premature whole-engine rewrite.
- **Persistent discoveries and between-day changes:** what persists across class retries, Restart Day and future days remains an explicit design question. Do not implement random world changes without specifying persistence, clues, and reachability.

## 5. Design and validation rules

1. **Game first:** urgent timed class navigation is the primary experience. Optional exploration is currently a useful testing mode, not a replacement for it.
2. **Spatial honesty:** visible floors and windows should usually have real occupied space behind them; avoid making tiny samples under grand façades. New upper circulation should have alternative routes and usable stairways, not merely measured length.
3. **Learnable impossible spaces:** stable, reversible portal connections without conspicuous magic, preserving one persistent world/Great Hall; advanced context-dependent spaces only when deliberately designed.
4. **Correct but excessive signage:** public codes and arrows are dependable; historical notices and negative directions may be comically cumbersome but must remain factually true at their installation viewpoints. Preserve the SHORT WAY / LONG WAY joke.
5. **Tests plus owner gameplay:** normal off-centre player movement, streaming, collision, portals, full-day retries and rendered screenshots; passing automated tests is necessary but cannot approve visual quality or navigation enjoyment.
6. **Keep Codex efficient:** ChatGPT prepares geometry/architecture plans, sign wording, room mappings and complete design files; Codex implements approved code/builds assets and tests actual runtime. Focused headless tests during development, full regression once at review; never commandeer the owner's browser.
7. **Commits:** Codex stops for review without committing/pushing unless explicitly instructed. Product owner approves gates. Historical plans are documentation, not blanket authorization.

## Source documents

- [Product vision](VISION.md) · [Detailed original roadmap/history](docs/roadmap-history-through-2026-12-05.md) · [Changelog](CHANGELOG.md)
- [School identity and room codes](docs/school-identity-and-room-numbering.md) · [Room map](docs/school-room-map.csv) · [Sign audit](docs/sign-audit.csv) · [Signage pilot](docs/signage-gate-b-pilot.md)
- [Great Hall / SHORT WAY](docs/great-hall-and-short-way.md) · [Gate C integration](docs/short-way-gate-c-integration.md) · [Impossible-geography addendum](docs/absurdity-and-impossible-geography.md)
- [First Court reconstruction](docs/first-court-multistorey-reconstruction.md) · [High-floor network recovery](docs/upper-floor-network-recovery.md)
