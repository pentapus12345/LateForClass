# LateForClass — Visual Identity, Gate A: Great Hall & Approaches

**Status:** Approved design direction; construction gate awaiting owner visual review. **Scope:** one visual pilot only. **Prepared:** 5 December 2026.

## 1. Outcome, not a scatter of props

Make the Great Hall and its two normal public approaches feel like an eccentric, venerable college, with memorable landmarks that improve navigation. This must read as a selective historic layer added over time—not a medieval banquet theme park. The owner specifically wants **fabric/tapestries, varied portraits, heraldry (Wappen), a trophy cabinet, and more variation across places**.

Do **not** extend the campus, change the school timetable, revise the freshly approved wing numbering or directional signs, relocate the two Great Hall balconies, alter their impossible connections, or change SHORT WAY / LONG WAY / Utility Closet. Do not introduce other rooms or hazards. This gate is a *single demonstrator*; other wings will receive distinct schemes only after owner approval.

## 2. Historical language / palette

- Structure remains weathered warm limestone, aged limewash, dark oak trusses and wainscot, worn flags, iron lanterns. Architectural identity precedes applied décor.
- Hall palette: **deep oxblood, faded gold, charcoal, muted forest green** in small focal regions. Most stone remains visible. Textiles are matte, woven, slightly irregular—not shiny graphic banners.
- College heraldry: an **original fictional** quartered shield: upper-left a silver key on dark green; upper-right a gold open book on oxblood; lower-left three silver stars on dark blue; lower-right a small gold bell on charcoal. Original motto **“AD HORAM, QUOCUMQUE MODO”** (roughly “On time, by whatever means”); use modestly, not as a giant joke. No existing real-school logos or arms. Strong silhouette and two or three simple embroidered shapes, not detailed tiny text.
- Develop **three distinct original portraits** instead of repeating the same portrait file: stern early master (dark ruff), severe later headmistress (academic robes), eccentric natural philosopher (slightly untidy collar). Different compositions/frames and periods; keep dark painted style and low-key expression. Portraits are fictional, not recognisable real people. The human variety should be clear from normal movement distance.
- One or two **textile banners** and one slightly aged tapestry: no more. Different dimensions and patterns. Avoid making every wall symmetrical.
- One **real trophy/display cabinet**: wood/glass silhouette with a handful of distinctive trophies, plaques, and space to read the cabinet as a landmark. If detailed plaque text cannot be legibly presented at normal distance, omit it rather than generate noisy pseudo-text. Suggested small labels: “UNBROKEN ATTENDANCE · 1894” and “INTER-COLLEGIATE ORIENTATION · RUNNERS-UP”. These are nonessential decorative comedy, not route instructions.

## 3. Location plan from the supplied manifest

**Authoritative coordinates:** The supplied `first-court(1).json` shows Great Hall footprint approximately X=52–76, Z=27.18–44.32. It predates the most recently accepted two balcony integrations and signage pilot; **use the current committed checkout for actual geometry, portal openings and current signs**. Proposed coordinates below are *anchors*, not build coordinates; preserve all newer changes. Existing hall dais/head table at west end around X=54, Z=35; hearth around X=71.15, Z=27.95; Long Way mouth at east wall Z≈31.65; SHORT WAY east mouth Z≈35; north SHORT WAY mouth X≈72, Z≈44.32; ordinary west and north entrances near (52.18,42.9), (64,44.32).

| Anchor | Approved creative treatment | Geometric rule |
|---|---|---|
| Great Hall west dais / head-table backdrop | One commanding **college shield** above or beside dais; subdued carved oak or woven backing | Must not collide with the head table, clock, existing windows, gallery, or introduce surfaces through balcony railings |
| Long central hall wall bays | Replace **three** of the five duplicated portrait instances with three different fictional portraits; retain one or two older matching ones for continuity | Reuse existing portrait anchors where safe; no portal, window or doorway overlap. Preserve unique characters across unload/reload |
| North or south wall near a clear pier | One vertical oxblood-and-gold banner and one complementary darker narrow textile | No windows, stairs, balcony access, SHORT WAY mouths, or signs hidden; preserve sightlines from both balconies |
| Fireplace/hearth vicinity | Restrained tapestry or hanging with stitched bell/key motif as a subtle landmark | Keep safe clearance from hearth, do not block existing stone or window |
| Approaching Hall via West Walk / Book Office | A distinctive but compact **honours/trophy cabinet** at a safe existing alcove or wide wall run | Must not obstruct West Walk width, Book Office door, viewing approach, or existing directional signs. If no credible space, move inside hall to a dry wall bay and report precise reason |
| Approach via Book Passage | Small secondary heraldic crest or worn banner, coordinated with hall main motif | Do not add new navigation text or obstruct Book Passage, Great Hall entrance or external court views |

**Distribution:** At least two intentionally undecorated long stretches must remain. Nothing is to be placed simply because a wall is empty. The owner should recognize “the crest at the dais,” “the trophy case near the Book Office,” and “the tapestry by the fireplace” as *distinct mental-map landmarks*.

## 4. Required functional protection

1. The **south safe viewing balcony** and **east jumpable balcony** remain accessible through their existing impossible portals. Both balcony views into the hall must remain clear and convincing; no portal recursion or occlusion by new props.
2. Maintain the seven-metre, bidirectional SHORT WAY, both arch labels, the hall's two ordinary entrances, LONG WAY TO UTILITY CLOSET and the actual Utility Closet door.
3. Five-class school-day sequence and strict deadlines unchanged; leave all canonical IDs, public room codes and sign text unchanged.
4. No gameplay colliders for wall-mounted flat décor unless physically necessary; cabinet collision must match visible geometry and not impede normal player routes. Avoid z-fighting, coplanar panels, unrealistically floating banners, and bright untextured backing cards.
5. Avoid a substantial startup increase. Use compact original generated textures/atlas or procedural stylisation, shared geometry/materials and on-demand model residency. New content belongs to the hall's streamed asset group, not the initial school download. State actual bytes/VRAM/render implications.
6. Existing accessibility and reduced-motion behavior unchanged. No physics, no timed challenge added.

## 5. Visual acceptance criteria

A. From the ordinary west entrance, hall must look more lived-in and specific without losing scale, architecture, or clear route to the other exit. Dais crest and at least two different portraits visible naturally.

B. From the Book Passage approach, trophy cabinet/secondary heraldry form a memorable landmark without blocking directions.

C. From both balcony viewpoints, the focal decorations read as layered school history rather than repetitive stickers, and no new obstruction makes SHORT WAY or the hall incomprehensible.

D. At least **three visually different portrait subjects** (not merely three differently sized copies of one image); visible fabric; one distinctive heraldic shield; one glass-fronted trophy cabinet with varied contents. Decorative objects must be recognisable at regular first-person distance.

E. Owner review is **visual**, not just passing tests. Supply matched camera screenshots: west entry wide, Book Passage entry, dais close/wide, portrait comparison, tapestry, trophy cabinet, south viewing balcony, east jump balcony, SHORT WAY sightline. Report shortcomings rather than claiming a pass on invisible changes.

## 6. Execution boundary and gate structure

**Gate A only:** build the restrained Great Hall sample and its immediate approaches. No Hall roof redesign or environmental wholesale changes. Preserve the existing five-class day and the approved signage. Owner must approve before rolling variants into Humanities, Sciences, Arts, Library or Central/Court wings.

**After approval:** ChatGPT creates separate wing-specific design gates (warm Humanities fabrics; instruments and cabinets in Sciences; student art/casts in Arts; college records in Library; heraldic/administrative detail around Reception). Do not implement these now.

Codex may choose precise fittings and rendering techniques to suit current meshes, but not invent new wing themes, change the approved symbolism, or expand scope. Build, verify, provide screenshots, stop; no commit or push automatically.
