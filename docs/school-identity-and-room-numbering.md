# LateForClass — School Identity, Room Numbers & Deliberately Overloaded Wayfinding

**Status:** design proposal for owner approval; NOT implemented.
**Source of truth inspected:** `assets/schools/first-court.json` supplied 5 December 2026 (`first-court(1).json`).
**Inventory:** 35 room records and 114 authored sign objects in 9 areas.

## 1. Design principle

The room-numbering system must be reliable, systematic and learnable. The wayfinding system may be fussy, crowded, old-fashioned, superficially contradictory, or humorously bureaucratic, but every actionable route instruction must be genuinely true from the position and viewing direction in which it is encountered. Difficulty must come from prioritising correct information, not from fabricated wrong arrows.

## 2. Numbering grammar

`<WING>-<FLOOR><SEQUENCE:two digits>`: e.g. `C-104`, `S-201`, `H-002`. G=0, first=1, second=2 *relative to each wing*, not fixed global Y. Sequence runs in a documented physical walking order starting from the wing’s principal public approach. Do not renumber floors simply because different historic wings have different absolute elevations. Stair landings, corridors, galleries, assemblies and some service destinations are named rather than numbered. Canonical engine IDs, triggers, door IDs and bounds do not change.

### Wing directory (proposed)

| Letter | Public wing name | Grounded physical grouping | Distinguishing wayfinding identity |
|---|---|---|---|
| G | Gatehouse & General Schools | Reception, Schoolroom, Lodge, Reading and Cloakroom | Black/brown oak, cream notices, porter seals |
| C | Court Schools | South and East Court, two near-identical occupied storeys | Green court heraldry, south/east sublabels and floor cues |
| S | Science & Mathematics | Established East Range at 0/4.86/8.60 m | Brass instruments, blue-black slate, geometry boards |
| A | Arts & Surveying | New High Teaching Wing at 8.60 m | Ochre-blue textiles, student drawings, surveying awards |
| L | Library & Collections | Book Office, Catalogue, Old Library, Binding, Map | Bookplates, lending regulations, shelf registers |
| H | Humanities & Languages | North Teaching: History, Latin, Greek | Burgundy fabric, classical portraits, examination notices |
| U | Upper Schools | Writing and Cartography at 3.24 m, Records at 0 m | Crests and old parchment notices, stair-specific labels |
| — | Great Hall | Hall and Utility Closet | Named destinations; preserve SHORT WAY and LONG WAY verbatim |

**Caveat about thematic assignment:** names reflect academic tradition, not exclusive subject ownership: Translation may occur in Sciences, Drawing in Court Schools, and Cartography in Upper Schools. This intentional drift is credible *only if labels and route guidance remain consistent*. Avoid implying every subject is in its eponymous wing.

### Floor/sequence rules

- Ground rooms are `X-0xx`; first floor `X-1xx`; second floor `X-2xx`; no `X-201` unless a genuinely second-floor room exists in wing X.
- Number in walking order from each wing’s documented entry, with room numbers stable across routes, signage and timetable. Reassess if a wing’s primary entrance changes.
- `G-003`, `S-001`, `H-002`, `U-102` are public room codes; existing engine IDs such as `GH-G-02`, `ER-G-01`, `north-latin`, `upper-cartography` remain untouched.
- No printed number on Great Hall, Utility Closet or SHORT WAY arches; the fifth destination stays **Great Hall Utility Closet** in timetable/announcement, **UTILITY CLOSET** on its actual door.
- For service rooms without accessible doors, retain a provisional number in data but do not create a fake accessible entrance (for example Bursar and Map Store).

## 3. Complete 35-room mapping

| Current area | Room / internal ID | Current label | Proposed code | Public room title |
|---|---|---|---|---|
| gatehouse | `porters-lodge` | 12 | **G-001** | Porter’s Lodge |
| gatehouse | `bursar` | 13 | **G-002** | Bursar |
| gatehouse | `GH-G-02` | 14 | **G-003** | Schoolroom |
| gatehouse | `reading-room` | 15 | **G-004** | Reading Room |
| west-cloister | `cloakroom` | 24 | **G-005** | Cloakroom |
| east-range | `HT-S-226` | 226 | **A-201** | Drawing Studio |
| east-range | `HT-S-227` | 227 | **A-202** | Seminar Room |
| east-range | `HT-S-228` | 228 | **A-203** | Survey Room |
| east-range | `SC-G-01` | 16 | **C-001** | Reading |
| east-range | `SC-G-02` | 17 | **C-002** | Languages |
| east-range | `EC-G-01` | 18 | **C-003** | Drawing |
| east-range | `EC-G-02` | 19 | **C-004** | History Studies |
| east-range | `EC-G-03` | 20 | **C-005** | Natural History |
| east-range | `SC-F-01` | 116 | **C-101** | Reading |
| east-range | `SC-F-02` | 117 | **C-102** | Languages |
| east-range | `EC-F-01` | 118 | **C-103** | Drawing |
| east-range | `EC-F-02` | 119 | **C-104** | History Studies |
| east-range | `EC-F-03` | 120 | **C-105** | Natural History |
| east-range | `ER-F-01` | 125 | **S-101** | Translation |
| east-range | `ER-S-01` | 225 | **S-201** | Natural Philosophy |
| east-range | `ER-G-01` | 25 | **S-001** | Mathematics |
| east-range | `map-store` | 26 | **S-002** | Map Store |
| library-gallery | `book-office` | 31 | **L-001** | Book Office |
| library-gallery | `catalogue-room` | 32 | **L-002** | Catalogue Room |
| library-gallery | `old-library` | 33 | **L-003** | Old Library |
| north-teaching | `north-history` | 41 | **H-001** | History |
| north-teaching | `north-latin` | 42 | **H-002** | Latin |
| north-teaching | `north-greek` | 43 | **H-003** | Greek |
| book-passage | `binding-room` | 45 | **L-004** | Binding Room |
| book-passage | `map-room` | 44 | **L-005** | Map Room |
| upper-schools | `upper-writing` | U1 | **U-101** | Writing Room |
| upper-schools | `upper-cartography` | U2 | **U-102** | Cartography |
| upper-schools | `upper-records` | G1 | **U-001** | Master’s Records |
| great-hall | `great-hall` | Great Hall | **UNNUMBERED** | Great Hall |
| great-hall | `utility-closet` | Utility Closet | **UNNUMBERED** | Utility Closet |

### Five scheduled lessons — displayed destination updates only

| Lesson | Stable room ID | Proposed timetable destination |
|---|---|---|
| Mathematics | `ER-G-01` | `S-001 · Mathematics` |
| Latin | `north-latin` | `H-002 · Latin` |
| English Composition | `GH-G-02` | `G-003 · Schoolroom` |
| Cartography | `upper-cartography` | `U-102 · Cartography` |
| Applied Maintenance | `utility-closet` | **Great Hall Utility Closet** (exception preserved) |

Existing schedule times, class names, strict deadlines, attendance, retries and restart remain identical. Announcements may show class and destination separately; never replace a subject with a wing name. `announcementRoom` for Cartography needs coordinated update, rather than a second competing label.

## 4. The sign system: correct, confusing, overburdened

Signs have **four separate roles**, with distinct typography so the player can learn how much to trust them:

1. **Room identity plaque (high trust):** one wing-floor code and room name, beside the actual entrance. No jokes or wrong numbers. Inaccessible rooms must not pretend to be enterable.
2. **Primary decision board (high trust, deliberately overloaded):** at genuine junctions, 3–6 destination lines grouped by wing/floor, including multiple legitimate route alternatives. Arrow orientation verified from the approach side. The desired destination is present but may be buried among less relevant truthful information.
3. **Legacy and administrative signage (historical trust):** old school regulations, traditional passage names, route qualifiers such as “via Book-carriers’ Entrance,” notices about stairs that stop, or “Candidates only (former designation)”. Older boards may use obsolete *wing names*, but never wrong active room numbers without an explicitly legible ‘FORMERLY’ note.
4. **Narrative decoration (not navigation):** crest, honors roll, trophy cupboard, school directives, unhelpful regulations and subtle humour. Decorative jokes must not appear to contradict the real navigational rules.

### The comedy rule

**SHORT WAY** is a seven-metre corridor returning to the same Great Hall, so the sign remains perfectly true. **LONG WAY TO UTILITY CLOSET** is genuinely long and leads to the Utility Closet. Do not add “this way to Applied Maintenance” to SHORT WAY. Campus signs direct toward GREAT HALL; in the hall the player must interpret the two choices. The school’s signposting is accurate, its hierarchy is ridiculous.

### Example primary boards (conceptual text; arrows NOT approved until viewpoint checks)

Reception / southern decision board:
```text
COURT SCHOOLS · C-001–C-105
SCIENCE & MATHEMATICS · S-001–S-201
LIBRARY & COLLECTIONS · L-001–L-005
GREAT HALL — via West Walk
UPPER SCHOOLS · U-001–U-102 — via North Schools
STUDENTS ARE REMINDED TO READ ALL NOTICES
```

Upper Court landing:
```text
COURT SCHOOLS · FIRST FLOOR · C-101–C-105
SCIENCE & MATHEMATICS · FIRST FLOOR · S-101
ARTS & SURVEYING · SECOND FLOOR · A-201–A-203
PUBLIC EAST STAIR · S-001 / S-201
RECEPTION — alternate descent
THE SHORTEST STAIR IS NOT NECESSARILY THE CORRECT ONE
```

Library Court fork board:
```text
HUMANITIES · H-001–H-003
LIBRARY · L-001–L-005
GREAT HALL — West Walk approach
BOOK-CARRIERS’ ENTRANCE — alternate approach
UPPER SCHOOLS · U-001–U-102
RETURN OF BOOKS BEFORE EVENSONG
```

These are **content models**, not copy-paste instructions for their current mount points. Codex must confirm arrow direction, available line width, visibility and physical truth before implementation. A smaller board or two adjacent boards is better than unreadable microscopic type.

## 5. Sign-by-sign audit of the supplied manifest

The attached `sign-audit.csv` enumerates all 114 signs, their exact source names, current text, coordinates, yaw, size, and an initial action category. This is an **inventory**, not a verified spatial route audit: source coordinates alone do not establish which side a player can read or whether a displayed arrow is geometrically correct.

### Priority redesign clusters

**Reception and Court:** unify Gatehouse, South/East Court, East Range and the two stair networks into high-density but truthful decision boards. Avoid conflating “first floor” across buildings at 2.90 versus 4.86 m; include the wing code.

**East Range and High Teaching:** retire old labels `ROOM 125`, `ROOM 225`, and contradictory legacy room-range boards. Place `S-101` and `S-201` on the corresponding doors, `A-201`–`A-203` on the High Teaching rooms, and add correct floor-specific stair destinations.

**Library Court and North Teaching:** current boards explicitly refer to `31–45`, `41–43`, `42–43`, `44–45`, `Room 42` and `U1–U2`; replace with `L`, `H`, `U` ranges. Retain historically named Candidates’ Passage and book-carriers’ alternatives.

**Great Hall:** retain identical `SHORT WAY` signs at north and east mouths, the adjacent exact `LONG WAY TO UTILITY CLOSET`, and `UTILITY CLOSET` on the destination room. No numerical room plaque added.

**Old notices and signs:** time-of-day and historic decorations are retained where appropriate but need hierarchy and style diversity. `FIRST COURT`, `OLD LIBRARY GALLERY`, `SCHOLARS’ PASSAGE` and other named place labels remain useful independent of wing codes.

## 6. Visual identity without ornament spam

Prototype a single area first. Use a coherent palette per wing, original heraldic shield / *Wappen*, varied portraits, cloth runners and banners, a trophy cabinet with original award inscriptions, collection cabinets and portraits that become route landmarks. Reuse optimized shared mesh/material assets; avoid large texture bundles. Each landmark should be associated with a real navigational decision, not repeated uniformly.

Suggested landmark placements (design candidates, geometry needs confirmation): trophy case near a significant Gatehouse or Great Hall junction; burgundy tapestry at Humanities language lobby; instrument cabinet at Sciences stair; student print series in High Teaching; benefactors’ crest in Library Court. Protect sign legibility and player collision clearance.

## 7. Implementation sequence and gates

**Design review (this document, no Codex):** approve wing letters, physical ordering, all proposed public room codes, exception for the Utility Closet, overloaded-but-truthful sign style and first prototype location.

**Gate A — Public room identity:** update only public `number` and room labels/plaques plus synchronized timetable/announcement display; preserve immutable room IDs and source geometry, tests for numbering uniqueness by wing+floor, every destination displaying correct code. Correct special records: `U1/U2/G1` become `U-101/U-102/U-001` in public UI only. Avoid changing the actual room schedule.

**Gate B — Wayfinding pilot:** redesign a small, consequential route (Reception → Court → East Range / High Teaching, plus Great Hall junction) with new typography and overloaded but correct signs. Verify arrows and readable approach sides in headless Chrome; novice navigation review with owner. Do not mass-replace all 114 signs before evaluating the pilot.

**Gate C — Campus rollout and identity:** expand the approved system to Library, North Teaching, Upper Schools and existing service routes. Add one visual landmark set and benchmark cold startup, streaming, readability and collision.

**Gate D — Decoration rollout:** only after the pilot looks good; vary portraits, textiles, heraldry, trophy cabinet and wing-specific instruments. No sixth scheduled class in these gates.

## 8. Nonnegotiable verification

- All 35 public room records resolve to their existing canonical IDs; no duplicate public code within a wing; special unnumbered destinations remain unnumbered.
- Walking order on each floor is manually verified from the chosen wing entry; especially library/book-passage and Court South→East route.
- Every primary decision board uses actual route geometry and the side the player reads; arrows must not point into walls; no stale numeric ranges remain.
- At least one naive walk from Reception to each of the five scheduled destinations after renumbering; retain all original session and retry tests.
- Preserve both Great Hall SHORT WAY entrances, LONG WAY, the exact Utility Closet wording and all independent stair loops.
- Compare sign readability at ordinary first-person distance and 1440×900; no illegible microtext; prioritize real signs over massive HUD overlays.
- Use isolated headless tests; user should be free to browse/work; full suite at end of each approved gate.

## 9. Scope notes / unresolved design questions

- The newly uploaded manifest includes 35 room records, with some non-enterable service rooms. Their proposed numbers are logical directory entries, not approval to open new doors.
- The floor convention is **relative to wing**. This is explicit because the courtyard first floor at 2.90 m connects to a Science first floor at 4.86 m.
- Some current room *titles* repeat on both Court levels. This is acceptable: numbering distinguishes them and students may find the repetition mildly confusing; do not randomly swap doors.
- Before implementation, confirm final numbering with the owner; the mapping is a concrete proposal, not an applied code change.

## 10. Related artifacts

- `docs/school-room-map.csv` — all 35 rooms, IDs, old labels, proposed public codes and their recorded elevation.
- `docs/sign-audit.csv` — all 114 current signs, literal text, original positions/angles and review flags.
- This proposal **does not modify** `VISION.md`, `ROADMAP.md`, `first-court.json`, or the five-class timetable.
