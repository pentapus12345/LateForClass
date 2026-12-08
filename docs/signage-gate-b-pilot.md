# LateForClass — Gate B: Truthful, Overloaded and Unhelpful Signage

**Status:** Approved product direction; this file is an authored implementation specification, not an as-built report.  
**Source:** Current uploaded `first-court(1).json`, earlier 114-sign audit, approved 35-room public numbering map and accepted five-class school day.  
**Scope:** Pilot only: ten replacements of existing signs and up to two new boards. No renumbering, architecture or unrelated decoration.

## 1. The joke and the navigation contract

The school never lies. It offers unnecessarily specific, archaic, redundant or negatively phrased guidance that can be interpreted badly by a hurried pupil.

**Invariant:** The code of every room is reliable, the sign that names an exit accurately describes a reachable destination in that direction, and the sign that says `NOT THE WAY TO…` must be physically and contextually true **at that exact decision point**. A connected campus means most paths can eventually reach most places; negative boards therefore must mean the *immediate* direction or the *direct/recommended route*, not imply global impossibility.

Examples of the intended humour:

- `NOT THE WAY TO THE GREAT HALL` — only on a branch that genuinely heads away from the proper approach, ideally paired with `TURN BACK FOR GREAT HALL`.
- `NOT THE DIRECT WAY TO THE GREAT HALL` — where a roundabout route still eventually reaches it.
- `OTHER FIRST FLOORS ARE ELSEWHERE` — absurdly truthful wayfinding.
- `THESE ARE NOT ALL THE SAME RIGHT TURN` — a reminder that two destinations may share an initial direction but diverge later.
- `ALL ROOMS ARE NUMBERED CORRECTLY` — bureaucratic self-defence on a noticeboard.

Avoid a joke on every sign; the contrast with sober signs makes it funny. Do not add overt supernatural, nonsense or knowingly wrong arrows. Preserve the existing `SHORT WAY` ×2, `LONG WAY TO UTILITY CLOSET` and `UTILITY CLOSET` wording **exactly**, and preserve the timetable destination `Great Hall Utility Closet`.

## 2. Source inventory and exact pilot edits

`docs/signage-gate-b-pilot.csv` contains **10 uniquely identified existing sign edits**, grounded by name, area and original coordinates, plus **2 new sign candidates**. It also contains exact candidate wording and placement notes. The source audit has 114 signs, but this pilot changes only a small representative set.

The CSV pipe character `|` separates display lines; these are not literal pipes on the signs. Wording is approved conceptually; **arrows must be verified from each actual camera approach** before implementation. A requested direction that is not valid is a blocker for that board; do not quietly install misleading signage.

Three primary board clusters:

1. **Reception / South Court** (B01, B02, B11): a grand index with multiple departments and the negative-direction joke on a verified away-facing branch.
2. **Court junction / stairs** (B03, B04, B08, B12): stacked-floor destinations, exceptions and administrative over-qualification.
3. **Library Court / Great Hall** (B05–B07, B09–B10): multiple viable approaches, former entrances, the actual Great Hall route and one `NOT THE DIRECT WAY` board at Lower Stores.

## 3. Design rules for physical signs

**Hierarchy:** Room plaques are concise: `H-002 · LATIN`. Main junction boards lead with a destination and wing/floor range. Secondary lines show `VIA…` qualifiers and route caveats. Freestanding administrative notices carry the absurd prose. Do **not** overload classroom plaques; overwhelm the junction boards instead.

**Readability:** Main destination lines must remain readable from the normal approach; humour can be smaller. Wider oak boards or clustered boards are preferable to six illegible lines crammed into one 1.2 m plaque. Preserve existing pathways, sightlines and collision. Place dark lettering against a plausible historical surface; no translucent heads-up-display-style text. Decorative overcrowding can be visual but must not prevent the player finding an actual route.

**Periods and names:** Use the approved public wing codes `G, C, S, A, L, H, U` and three-digit numbers. `Great Hall` and `Utility Closet` remain unnumbered. Older names (`Old Library`, `Candidates’ Passage`, `Servants’ Stair`) may survive as alternate/historic route labels, but must describe real existing places. Distinguish the Great Hall from `Gatehouse` despite both starting with G.

**Negative directions:** They should be rare (only B10–B11 in this pilot), physically correct and non-malicious. The player should be able to understand why the board was technically correct on a later attempt.

## 4. Implementation acceptance

1. Compare candidate signs against the **actual current checkout**; if their names/coordinates changed after the source upload, use the matching semantic sign only when unambiguous; report differences before proceeding.
2. Apply B01–B10 without changing stable room IDs, destinations, collisions or navigation topology. Verify every arrow by standing at the relevant approach facing and checking walkability. If a proposed arrow or negative claim fails, **do not guess**—leave the original sign unchanged and report the exact discrepancy.
3. Place B11 only if its `NOT THE WAY…` claim is true from an actual approach. If no honest location exists, omit it rather than inventing a sign. B12 is a safe optional administrative notice. Keep any new sign clear of doors, stairs and windows.
4. Preserve the established five-class day, standalone modes, portal rendering, all Great Hall choice signs and all approved room codes.
5. Use targeted headless Chrome screenshot checks at the three clusters; include a human-readable view of the overloaded Reception board, the Book Office fork board, and negative signs. Test representative arrival routes and arrows from their true approach, not only synthetic camera positions.
6. Run full regression once at the end. Stop for owner visual/gameplay review; **no commit or push**.

## 5. Work ownership

The sign concept, wording, room numbers and edit selection are settled here. Codex should implement the data and appropriate sign layout, verify physical routes in the actual renderer and adjust layouts only to maintain legibility. It should not invent a new signwriting system or redesign the school identity. Design documentation remains with ChatGPT; Codex may update `CHANGELOG.md` with concise as-built results.

## 6. Future Gate C, not this task

After owner acceptance, roll out the strongest patterns across the remaining network and introduce heraldry, fabrics, portraits and trophy/display cabinets as **distinctive navigation landmarks**. These are separate from Gate B's sign pilot.
