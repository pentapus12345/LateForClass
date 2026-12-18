# LateForClass — Development roadmap

**Reconciled:** 18 December 2026<br>
**Product direction:** [VISION.md](VISION.md)  
**Historical planning record:** [December 5 roadmap archive](docs/roadmap-history-through-2026-12-05.md)  
**Implementation evidence:** [CHANGELOG.md](CHANGELOG.md)

> **Status is not a task authorization.** The owner approves each implementation gate; Codex implements and tests approved code; ChatGPT handles design, specification, architecture review, mapping and roadmap maintenance. Neither commits nor pushes without owner instruction.

## At a glance

The [root game](http://localhost:8090/) opens the most complete playable school day. Every playable improvement belongs on that path immediately. Visual and listening review continues after integration. Preserve the Great Changeover, SHORT WAY and the latest inhabitants on the default day. See [AGENTS.md](AGENTS.md) for the standing convention.

The manifest defines the original six lessons. The normal day appends the existing prefect trial and the records challenge. Both have been completed from the Gatehouse with ordinary browser controls. Previous milestones below are retained for historical context.

### Current eight-class timetable

| Leg | Class | Destination | Bell | Time available from prior departure | State |
| --- | --- | --- | --- | --- | --- |
| 1 | Mathematics | Mathematics classroom, canonical `ER-G-01` | 09:00 | 45 s from 08:15 | Playable |
| 2 | Latin | Latin, canonical `north-latin` | 10:15 | 30 s from 09:45 | Playable |
| 3 | English Composition | Schoolroom, canonical `GH-G-02` | 11:45 | 45 s from 11:00 | Playable |
| 4 | Cartography | Upper Schools, canonical `upper-cartography` | 14:12 | 102 s from 12:30 | Playable; allowance expanded by owner |
| 5 | Applied Maintenance | **Great Hall Utility Closet**, canonical `utility-closet` | 15:19 | 34 s from 14:45 | Playable; SHORT WAY deliberately misleading |
| 6 | Campanology | G-301 Bell Chamber, `bell-chamber` | 17:20 | 80 s from 16:00 | Playable |
| 7 | Institutional Conduct | C-104 History Studies, `EC-F-02` | 19:10 | 85 s from 17:45 | Hall Pass, latch and prefect |
| 8 | Records & Corrections (Paper Trail) | L-002 Catalogue Room, `catalogue-room` | 21:15 | 90 s from 19:45 | Correction Slip via L-001 |

Time runs at 60 school seconds per real second. Retry restores the current departure. The timetable and final attendance count cover all eight. The original six-class Changeover and seven-class Conduct experiments remain available for comparisons. See the [room map](docs/school-room-map.csv) for public labels.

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

## 2. Integrated work for owner review

The Great Hall has its heraldry, portraits, joinery, table settings, gallery and lighting. The morning route now includes directional daylight, differentiated classrooms, a lifting service shutter, eight pupils, an usher, two Latin routes and a compact timetable. The soundscape uses movement-driven footsteps, local voices and intermittent room sounds. Review the first-person recordings for art, animation, sound and discoverability.

## 3. Recommended next gates — explicit order, none auto-approved

### V1. Distinctive wings rather than more generic décor

**Status: proposed design.** Extend the approved style deliberately into selected Humanities, Sciences, Arts and Library areas. Give each a recognizable material/fabric palette, original portrait/art variety, a few heraldic cues and useful landmarks. Keep much of the architecture plain; meaningful contrast is better than decoration density. A heraldic or trophy feature should be an orientation landmark, not just a repeated texture. Use compact streamed assets and verify resource cost. One wing at a time, with owner visual approval.

### P1. Focused unfamiliar-player playtests and route fairness

**Status: proposed for the eight-class day.** Observe an unfamiliar player entering the day in timed mode, ideally without prompting. Record recognition of the new wing-letter numbering, where overloaded but accurate signs help or frustrate, whether they discover SHORT WAY by inference, and whether current five lessons are fairly repeatable. **This is not a request to nerf tight deadlines automatically.** Document failures that yield useful knowledge vs failures caused by illegibility, collision or ambiguous directions.

### N1. Bell Tower and subsequent lessons

Delivered on the main path. Campanology uses the Bell Chamber and stairs. The last two legs use the North Link, East Court and Library Gallery.

### W1. Performance and physical reliability

In progress. The revalidating development server compresses startup and the game streams later wings and actors. The local compressed root fits 8 MiB. Profile cold transitions on target hardware. Retain the floor sweep, route, streaming and aperture checks.

### E1. Campus life

Delivered on the main path. Animated residents, the changeover cohort, usher and interactive prefect coexist. The prefect inspects the Hall Pass during Institutional Conduct.

### E2. Interaction and recoverable physical hazards

**Status: design backlog.** Local route-opening interactions (keys, gates, equipment, carts, valves), optional jump shortcuts, believable falls costing time rather than lives. Start with one focused, testable mechanic rather than general inventory, combat or a broad NPC system.

### E3. SHORT WAY self-sighting Easter egg

Implemented. The anonymous player proxy appears from the physically correct through-view and mirrors movement and jumping. Keep this unannounced.

## 4. Future architecture and surreal curriculum — design backlog

- **Great Hall further uses:** established safe overlook and jumpable gallery are DONE; later lessons may exploit them. Do not rebuild these balconies.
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
