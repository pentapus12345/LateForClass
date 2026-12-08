# LateForClass — Great Hall Visual Identity, Gate B: The Lived-in Ceremonial Hall

**Status:** Design specification for implementation, pending owner visual review. 5 December 2026.

## Purpose and reference

The accepted Great Hall has a good 24 × 17.5 m footprint, a tall historic timber roof, a raised dais, working circulation and impossible connections, and the recent quartered arms, fictional portraits, banner, tapestry and honours cabinet. Yet from an ordinary floor-level view it still reads as a mostly empty refectory. This gate makes the existing space feel like an **imposing, eccentric, lived-in old English school hall**, evoking the atmosphere and density of a grand fantasy boarding-school dining hall **without copying distinctive copyrighted Harry Potter visual designs, house emblems or sets**.

This is an art-direction and architectural-furnishing gate, **not** another new room, gameplay, signs or world-space project. Use current as-built models and geometry as authoritative for exact mounting coordinates. Keep the original structural shell and hall scale.

## Visual hierarchy

1. **Dais as the focal point.** Move or rebuild the existing fireplace so its hearth is centred in the **raised dais end wall** beneath a monumental stone chimney breast / carved mantle. The college arms should remain prominently visible *above* the mantel (or on a banner beside it), and the large clock should be repositioned coherently to an adjacent visible bay rather than placed over a functioning chimney. The fireplace must read naturally as part of the end wall; don't paste a fireplace mesh onto a stage face. Protect the dais platform and existing portal/door routes. Add a headmaster's table or ceremonial high table on the dais, richly furnished.
2. **Long, inhabited dining tables.** Replace or substantially lengthen the thin, sparsely spaced existing tables and benches with a coherent banquet/refectory layout. Prefer **two or three long dining runs** oriented toward the dais, as fits the currently measured room, plus the separate high table. Add historically plausible details: mismatched candleholders, pewter plates, goblets, folded napkins, books, serving jugs, bread/covered dishes (not a repeated uniform grid). Leave a generous centre travel aisle and accessible edges; ensure player can get through both Great Hall doors, the LONG WAY and both SHORT WAY arches, approach the dais and pass beneath both balconies. Decorations on tables need not all be collidable; large furniture must have matching fitted collision.
3. **Textiles in layers.** Add substantial but restrained aged fabric: wall hangings, long vertical banners between window bays, heavy drapes or valances framing *selected* high windows, perhaps a fabric backdrop framing the high table. Use oxblood, deep pine green, dulled gold and parchment accents; avoid making every window identical or blocking important balcony and portal sightlines. Cloth should have folds, thickness and believable support rods, not flat rectangles glued to masonry. Keep existing heraldic banner and tapestry and harmonize with them instead of multiplying identical duplicates.
4. **Light from above.** Introduce two or three imposing, historically inspired **iron candle chandeliers** or suspended circular/rectangular candle frames along the hall's long axis. Candles may have simple low-cost emissive flame geometry, a handful of shared warm lights, and subtle variation. Avoid individual dynamic lights/shadows for every candle, heavy particles, transparent sorting artifacts, or flickering shaders. Retain good general visibility and test views from both balconies. Keep fixtures above head clearance and away from timber trusses.
5. **Human scale and institutional character.** Create clusters of benches and chair silhouettes, a serving sideboard, perhaps rolls of cloth, banners, honours plaques, old timetables, pennants, and small school-specific peculiarities. Add selective warm colour and asymmetry. Reuse the approved arms, new portrait variants and trophy cabinet, but improve their placement relative to the room's main sightlines. Limit new assets: do not build a cluttered museum or an endless set of repeated props.

## Environment storytelling

The institution should treat its eccentricity as completely normal. Possible extremely small readable details: a ceremonial register on the high table, an incongruously prized attendance cup, a very old seating chart. **Do not place jokes on every prop**. Retain all approved existing signage exactly, including SHORT WAY, LONG WAY TO UTILITY CLOSET and balcony labels. No new player interaction mechanics in this gate.

## Constraints / engineering

- Retain the Great Hall's 24 × 17.5 m shell, original roof silhouette and all established public connections.
- Protect the north/east SHORT WAY mouths and their rendered portal sightlines, LONG WAY, conventional West Walk / Book Passage entrances, Great Hall Utility Closet route, both impossible balconies, safe south-gallery railing and east-gallery jump/landing zone.
- Do **not** obstruct the balcony drop's floor landing, create overhead obstacles that snag jumping players, or place props inside portal camera clipping frusta.
- Ensure large furnishing collision matches visuals. Small decorative objects may be non-collidable if defensible, but must not create apparent solid barriers.
- Avoid new copyrighted insignia, portraits of identifiable actual persons, or recreations of recognizable film-set arrangements. Make all motifs original to LateForClass.
- Maintain cached/streamed residency: Great Hall visual assets load on demand, not with First Court startup. Prefer shared materials, instancing/combined geometry, compact textures and modest additional draw calls. The startup budget is **already exceeded**; report incremental cold-start bytes and CPU render cost, with special attention to portal views from the balcony and SHORT WAY.
- Do not modify the five-class timetable, floor numbering, global lighting system, movement code, or unrelated wings.

## Staging inside Gate B

**B1 — Focal composition:** fireplace + clock/crest relocation + high table + basic banquet table layout. Take a matched normal entrance screenshot before proceeding. If the hall no longer has coherent circulation, correct it before adding decorations.

**B2 — Textile and lighting richness:** drapes, banners, chandeliers/candles and selective furniture props. Avoid adding dozens of unique assets before checking actual impact.

**B3 — Finish and review:** material variation, edge fits, collision and visibility; captures from standard entrance positions and each impossible balcony.

These are internal implementation checkpoints, not authorization to redesign the hall. The owner accepts or rejects the whole visual result.

## Required visual acceptance

From the same entrance viewpoint as the owner's 5 December 10:08 screenshot:
- The dais is a distinctive focal point with a fireplace, school arms, high table and retained clock visible in a plausible position.
- Long tables and furnished place settings give the hall substance without blocking circulation.
- Curtains/banners and warm suspended lighting create a richer, more varied historic atmosphere.
- Overall space reads as an elaborate school hall rather than a sparse empty room; avoid flat texture-like details that disappear at walking distance.

Capture consistent-angle comparison screenshots: West Walk entry long axis; Book Passage entry; dais/fireplace/arms/clock; table-level furnishings; chandelier/roof; both balconies; both SHORT WAY viewpoints; optional daytime exterior windows. Check after cold load, unload/re-entry and restart.

## Verification / stopping rules

Focused headless visual checks first; full Node/Chrome and five-class regression **once** after finishing. Include an actual player's normal keyboard route through West Walk → Hall → SHORT WAY → Hall → LONG WAY → Utility Closet, plus balcony approaches/drop and continued movement. Report new model sizes, added cold-start bytes, frame p95/worst, render-pass/CPU cost and streaming holds. If the fireplace move compromises architecture or the new lighting causes major rendering costs, stop and report the smallest viable adjustment instead of silently reverting to the old sparse composition.

**Stop for owner review. Do not commit or push.**
