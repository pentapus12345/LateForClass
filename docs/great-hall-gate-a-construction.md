# LateForClass — Great Hall Gate A: conventional hall construction

**Decision date:** 4 December 2026  
**Status:** Approved design proposal for a single implementation gate; owner visual/gameplay acceptance still required.  
**Prerequisites:** Milestone 24 Gate A retained as baseline; Gate B1 elevated bridges are **not** approved. Gate 0 is a completed site survey, not authorization for arbitrary layout changes.  
**References:** `docs/great-hall-implementation-plan.md`; `docs/great-hall-and-short-way.md`; `docs/references/great-hall-gate-0/site-plan.svg`; `docs/milestone-24-stacked-teaching-ranges.md`; current `assets/schools/first-court.json` and the architecture builders.

## 1. Outcome and authority

Build a **genuinely grand, fully walkable conventional Great Hall** east and slightly south of Room 31, connected to the existing school by **two independent ordinary approaches**. The hall must have a strong visual identity and serve as a functional route between parts of the existing network, not merely a display room. Reserve two doors for the later impossible SHORT WAY, but **do not open them or implement their topology** in Gate A.

Codex is the **implementer and runtime verifier**, not the designer. Preserve the constraints here. If exact as-built geometry invalidates one of the placements, stop and report the conflict rather than independently redesigning the site. Only the owner authorizes consequential design changes.

## 2. Approved site: Footprint A

- **Exterior rectangle:** X **52.00–76.00**, Z **27.00–44.50**, Y=0 ground datum. Approximate floor area **420 m²** (24 × 17.5 m).
- **Roof proposal:** eaves around **Y=7.0 m**, ridge around **Y=10.2 m**. A high timber roof belongs to the hall's actual visible volume, not a shallow false ceiling. Choose roof orientation and exact structural set-out to preserve the approved envelope and prevent broken intersections. Do not quietly lower the hall to classroom scale.
- **Room 31 / Book Office:** centre approximately (44.05,45.0); door at (46.5,0,45). The **West Walk** is an existing independent circulation route, not a hall vestibule to be overwritten.
- **North interface:** the hall north edge is Z=44.50; the Book Passage reserved glazed bay is near (64,0,48.70). Keep the Book Passage itself open and don't bury its roof or existing windows. Survey reports ~3.79 m plan clearance from the proposed north eave to the Book Passage roof; this is not an independently verified 3D clearance.
- **Surroundings:** the site currently includes south-setback landscaping. Only change landscape inside the new hall/approved approaches where it is necessary. Respect existing courtyard, West Walk, Book Office, Catalogue Room, Old Library oriel and tower vistas. No other existing room relocations.
- **Site survey graphic:** `docs/references/great-hall-gate-0/site-plan.svg` is the geographic design source. Coordinates in this document are planning anchors to be reconciled with exact door sweeps, colliders and wall solids before cutting apertures.

## 3. Ordinary routes — implement two, reserve the third

### Entry 1: Room 31 / West Walk approach (mandatory)

- Open the **existing West Walk's east wall** approximately at **(49.50,0,45.00)**, opposite the Book Office.
- Build a short, **turning lobby** that reaches the hall's **west wall at roughly Z=42.70** (X=52). Its purpose is to reconcile the West Walk alignment with the hall being slightly south. Do **not** route through Room 31.
- Physically fit the threshold, floor, wall returns, overhead cover, entrance signage and door swings so neither the West Walk nor Book Office door is obstructed.
- From West Walk the Great Hall should be clearly identifiable and inviting, not a barely visible service door.

### Entry 2: Book Passage approach (mandatory)

- Adapt the **existing reserved glazed bay** around **(64.00,0,48.70)** to provide a genuine walkable connection to the **north wall of the Great Hall** (Z=44.50).
- Keep a physically finished, roofed connecting passage with no abrupt step, missing end face, exposed slab edge or blocked book-carriers route.
- Make this a separately useful exit to the Book Passage / North Teaching circulation, not merely a second door opening into the same lobby.
- Protect Book Passage roof, supports, glazing, current exits and existing streaming ownership.

### Entry 3: First Court / East Range approach (reserve only)

- Potential corridor from the East Range pier near **(41.12,0,32.00)** to the hall west wall around **Z=30.80**.
- **Do not build or open this in Gate A.** It requires further pier/jamb/parapet clearance review. Do not display an apparently usable door to nowhere. Reserve sensible internal wall space and note the future alignment.

**Acceptance route:** the player must be able to enter via West Walk, traverse the entire hall, leave via Book Passage, and return by the existing conventional school loop without invoking either future SHORT WAY mouth. Validate reverse direction as well. Note that the return loop may include existing ground-floor corridors; this gate does not claim an upper-floor loop.

## 4. Hall character and interior circulation

Build a large, unmistakable **historic English school assembly/refectory hall**:

- Strong long-axis composition, a **raised dais/head table at one end**, a prominent **high timber/hammerbeam-inspired roof** and readable masonry/window rhythm. Give the hall a recognizable long view from each public entrance.
- Several **long communal oak tables** and benches with a clear navigable central aisle; at least two practical cross-aisles between entries and aisles. Furnishing must be sparse enough for player movement and performance, but rich enough that 420 m² doesn't feel empty.
- **Portraits** of solemn school dignitaries, an oversized **school clock**, restrained flags/noticeboards, a hearth or similar characteristic landmark, and warm but not murky lighting. Do not add slapstick decorations, mystery/tutorial signage or magical effects.
- The clock is decorative/ambient: **no second authoritative game clock**. If it conveys current school time, derive it from existing time state; otherwise avoid misleading moving hands.
- Accessible and collision-correct dais, furniture, plinths, guard elements, doors and thresholds. No invisible colliders extending across walkable aisles. At least one clear sightline across the hall showing its scale and identity.
- Use **existing optimized architectural materials and model assets** where possible. Prefer one streamed area and reused mesh instances over numerous bespoke textures or large imports. Surface junctions, glazing and roof should be credible both from the courtyard and from upper-floor views.
- **Signage:** ordinary signs such as `GREAT HALL` at approaches; direction signs back toward West Walk and Book Passage. Reserve SHORT WAY door spaces but **do not put SHORT WAY signs on sealed walls in Gate A**: misleadingly signed unusable exits are not acceptable.

## 5. Preserve future SHORT WAY without building it

Two future wall positions must remain free of permanent furniture, major structural supports and normal-route conflicts:

- **North mouth:** approximately **(72,0,44.50)** on the hall's north wall.
- **East mouth:** approximately **(76,0,35.00)** on the hall's east wall.
- Reserve **at least 3 m clear space outside each wall** and adequate interior approach/door swing clearance, subject to the roof/support survey. The north mouth is separate from the ordinary Book Passage entry.
- Keep both walls **closed and visually finished** for Gate A; prepare stable anchor metadata or documented reference positions only if this adds negligible complexity. Do not introduce portal transforms, extra rooms, duplicate halls, fake portals, visible transitions or special rendering changes.
- Future behavior (not yet to be implemented): both mouths labelled exactly **SHORT WAY**, connected by one **genuinely short, visually straight, bidirectional** corridor; north-to-east and east-to-north are inverse transitions into the **same logical hall**. The passage is **not long**.

## 6. Technical implementation boundaries

- Add a **dedicated streamed Great Hall area** with stable ID and reciprocal integration into the existing world graph. Ensure area-required/prefetch regions protect vistas through both normal entries and the large hall windows; no gaps when approaching from West Walk, Book Passage or overlooking the roof from existing upper spaces.
- Share boundary ownership deliberately. Preserve the existing `World`, `Level`, `SchoolDefinition`, `GameSession`, `SchoolClock` and `Player` responsibilities; **no major engine refactor** to anticipate Gate B's impossible topology.
- Build collisions and opening geometry correctly in the manifest/builder source, not by creating fake non-collidable door textures over solid walls. Avoid z-fighting and discontinuities at roof/eaves, masonry returns, stairs, floors and landscape.
- Protect all four scheduled class routes, their checkpoint volumes, deadlines, clock-stall fairness, existing room IDs and current standalone modes. The Great Hall is **available from the start in exploration and school-day mode**, but not a mandatory route for the first four classes.
- Asset versioning: changes to GLB output must update versioned URLs where necessary so Chrome cannot silently use mismatched cached scripts/models. Cold and warm startup should be tested using the normal page bootstrap.
- Baseline measured cold startup: **8,603,195 B**, i.e. **214,587 B above 8 MiB**. Do not add hall geometry to the initial critical startup set without evidence; measure the new peak and streamed additional bytes. Performance risk is an explicit acceptance concern, not an invitation to bypass the budget by redefining it.
- Do not begin Milestone 24 B2/B3, a fifth class, elevated bridges, SHORT WAY Gate B/C, casino/airport, or other expansion in this gate.

## 7. Runtime verification and evidence required

1. **Entrances:** independently reach the hall from West Walk and Book Passage; exit via the other route; reverse; return via the existing school and re-enter. Doors must swing and the player must not snag at thresholds.
2. **Interior:** walk around furniture, across aisle and dais, through entry sightlines. No accidental fall, hidden blocker, detached walls or unsupported geometry.
3. **Exterior:** views from West Walk, the south Library Court junction, both hall approaches, court/porch, Old Library oriel direction and relevant high lookouts. Specifically check bell-tower visibility. Compare the Gate 0 survey claims with actual rendering.
4. **Streaming:** enter/retreat until the area unloads/re-enter; restart; confirm distant roof visibility as the hall is culled and restored. Report any ordinary-play loading holds, worst presented frame gaps and missing area coverage from meaningful sampled views.
5. **Existing gameplay:** run the complete four-class day (including restart and current-leg retry), standalone Mathematics, Latin and exploration. Run all Node and browser regression suites. **Report actual numbers, not assumed pass counts.**
6. **Resources:** baseline versus new cold startup transferred bytes; area-specific on-demand download and peak resident resources if measured; explain any material increase.
7. **Visual evidence:** minimum six matched screenshots: (a) Room 31 / West Walk approach, (b) Book Passage approach, (c) view from entrance down hall's long axis, (d) view back from the dais, (e) roof/exterior from courtyard or lookout, (f) north and east future SHORT WAY wall positions (two views if needed). Link to local relative repository paths, not machine-specific `/Users/...` paths.
8. Append a concise **Gate A implementation and verification record** to this file and a small `CHANGELOG.md` entry. Do not rewrite `VISION.md` / `ROADMAP.md` here unless a mechanical status update is necessary and explicitly supported by the owner's approval.

### Gate A completion criteria

**Pass only if:** a recognizably grand hall occupies the approved footprint; it has two truly distinct useful entrances; player can traverse and leave through either; existing school and four classes are intact; the north/east SHORT WAY sites remain viable; the hall streams cleanly; no severe architectural/junction defects; and measurements/screenshots are supplied for owner review.

**Stop and report instead of improvising if:** exact geometry contradicts the footprint or either mandatory connection; a required established route/room/window would be damaged; the reserved SHORT WAY mouths cannot remain feasible; or significant new gameplay/world-engine design is needed. **Do not commit or push.**

## 8. Gate A implementation and verification record

**Status:** Construction is ready for owner gameplay and visual review.

- The hall fills X 52.00–76.00 and Z 27.00–44.50 at Y 0. The roof rises from Y 7.00 to Y 10.20 over exposed timber trusses. The western dais rises in three 0.16 m increments. Four communal tables and eight benches leave a central aisle and cross-aisles at the door approaches. The north glazing overlooks the Book Passage. Diffusing panes, oak boarding, a dark hearth, static dial, portraits and lanterns complete the interior.
- The West Walk opening at X 49.50 has a 2.00 m clear structural width and a turning lobby to the west door at Z 42.70. The Book Passage opening at Z 48.70 reuses the full 2.50 m bay and leads to the north door at X 64. Both hall leaves use the existing door and collision system. Each existing range owns its cut wall and reveal. The hall owns the link floors, roofs and leaves.
- The two SHORT WAY wall positions and the First Court approach remain sealed and unsigned. The last roof truss sits outside the north mouth’s reserved space. The four-class schedule and checkpoints are unchanged.
- The hall has a separate, versioned GLB. The two opening changes rebuild the shared Library Court GLB. Both use existing stone and oak sources. A rendered area-ID sweep exposed distant ranges through the clear north windows and roof views from existing approaches. Those sightlines now have authored residency regions. No engine changes were needed.

| View | Evidence |
| --- | --- |
| Room 31 / West Walk | [Before](references/great-hall-gate-a/before-west-walk.jpg) · [After](references/great-hall-gate-a/west-walk.jpg) · [Lobby](references/great-hall-gate-a/west-lobby.jpg) |
| Book Passage and its south junction | [Before](references/great-hall-gate-a/before-book-passage.jpg) · [After](references/great-hall-gate-a/book-passage.jpg) · [Link](references/great-hall-gate-a/book-link.jpg) · [Junction before](references/great-hall-gate-a/before-south-junction.jpg) · [Junction after](references/great-hall-gate-a/south-junction.jpg) |
| Hall interior | [West entry](references/great-hall-gate-a/west-entry-axis.jpg) · [North entry](references/great-hall-gate-a/north-entry-axis.jpg) · [Long axis](references/great-hall-gate-a/long-axis.jpg) · [From the dais](references/great-hall-gate-a/from-dais.jpg) |
| Roof and exterior | [East arcade before](references/great-hall-gate-a/before-arcade-roof.jpg) · [East arcade after](references/great-hall-gate-a/arcade-roof.jpg) · [Elevated survey camera](references/great-hall-gate-a/high-north-facade.jpg) |
| Oriel and bell tower | [Oriel before](references/great-hall-gate-a/before-library-oriel.jpg) · [Oriel after](references/great-hall-gate-a/library-oriel.jpg) · [Tower before](references/great-hall-gate-a/before-tower.jpg) · [Tower after](references/great-hall-gate-a/tower.jpg) · [Looking through the hall glazing](references/great-hall-gate-a/north-glazing-view.jpg) |
| Closed future wall positions | [North](references/great-hall-gate-a/future-north.jpg) · [East](references/great-hall-gate-a/future-east.jpg) |

The before/after pairs use the same camera poses. The elevated survey image is a camera inspection, outside the playable route. Interior views exist only for the built hall.

### Gameplay, visibility and performance

- **145 Node and 116 Chrome regressions passed.** Normal desktop Chrome exploration entered through both routes in both directions, crossed the dais, retired and re-entered the area with both door states intact, and restarted from reception. The rendered visibility sweep found **0 uncovered viewpoints out of 1,802**. The separate real-material panorama regression also passed at both approaches, inside the hall and in the Candidates’ Passage.
- The four-class day passed with **15.48 s Mathematics, 14.39 s Latin, 27.29 s English Composition and 32.12 s Cartography**. The Cartography retry, clock-stall check and full restart passed. Both standalone Mathematics routes passed and standalone Latin arrived in **28.43 s** of its existing 30-second window.
- The 434 m hall traversal on Chrome 158 / Apple M5 Pro at 1920 × 1080, with 25 Mbit/s download and 40 ms latency, recorded **zero holds**, **7 peak active areas**, **16.70 ms** maximum animation-frame interval and **33.33 ms** maximum presented-frame gap (**8.33 ms p95**, 8,696 frame events). Hall request-to-activation was **206.8 ms** cold and **4.2 ms** on return. No WebGL program linked during traversal.
- The renderer reported **1,157 geometries and 171 textures** at both sampled hall visits and **638 geometries and 130 textures** after retreat. Model templates stabilized at **20**. The separately streamed hall GLB was **478,476 B** (**478,776 B transferred**). The rebuilt Library Court bundle grew by **7,064 B**.
- Cold startup subresource bodies were **8,618,922 B**, up **15,727 B** from the **8,603,195 B** baseline. That leaves **230,314 B** above the existing 8 MiB budget. The hall GLB stayed off the startup path. Including navigation and headers, cold transfer was **8,649,030 B** versus **8,633,303 B** before the hall. The cached day page reached readiness in **280 ms** with **1,235 B** of total transfer and 36 cached subresources. The figures cover this machine and these routes.
