# Changelog

All notable changes to this project will be documented in this file.

Release headings use [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Older entries use the
file paths and test status from the time of the change.

## [Unreleased]

### 2026-12-18 — The School Railway

- Extended the live day at [the front gate](http://localhost:8090/) to fifteen lessons. Comparative Anatomy dismisses at 20:50. [Transport Geography](http://localhost:8090/?lesson=14) is due in Coach 2 at 21:20. [Botany](http://localhost:8090/?lesson=15) is due in the Greenhouse at 22:30. Dismissal is at 22:50. The chooser, pocket timetable, hints, checkpoints and results use the same register. Earlier bells, the grace period, the Latin correction and the frog remain intact.
- Connected Preparation to a station with a departing class, two stops, a repeat service, three walkable coaches, a porter and interlocked doors. The train carries the pupil, teaching space and collision surfaces along the track. Two views of the Hall pass the windows at different heights. The ride and skip share a departure.
- Added reciprocal Hall entrances on the footbridge, a glass-and-iron conservatory, two linked turning spans, moving potting trolleys, recovery stairs and the final practical. Reused the local cast and foley, with new rail, glass and water cues. The return shutter opens on approach so the Library and its neighbours need not render at a direct Geography start.
- A muted Chrome run from plain / finished all fifteen classes on time with zero retries. Retested the revised last two legs separately after improving the window views, station approach, planting and teaching poses. Verified all chooser starts, skip, timeout and retry, holding the doorway, timetable pause in motion, missed train, interception, both wrong coaches, both stairs, reverse crossings, reloads, a missed jump and both Botany routes. The wheel route took about 29 active seconds and the trolley route about 21 in the input replays.
- Ran 181 Node movement checks, 147 shared Chrome checks, 70 feature and geometry checks and six SHORT WAY unit checks. The Chrome portal run completed 40 crossings. Added [replay instructions](tests/README.md#the-school-railway) and saved the review, recordings and recovery copy outside the server in the Desktop folder School-Railway-2026-12-18.
- The two railway Hall views and the station landings use matching local architecture. The original Hall and its travel routes remain separate. The distant Greenhouse is a reduced exterior. Frame captures include occasional long frames, especially at lesson entry. Sign samples can be cropped at the edge of a moving view. Playback stayed muted, so listening and independent difficulty review remain open.

### 2026-12-18 — Clear the Clutter and the open Bell Tower

- Reviewed the thirteen journeys at [the front gate](http://localhost:8090/). Kept the timetable, deadlines, grace period, lesson chooser, SHORT WAY and alternative routes. The compact timetable now pairs subjects with destinations. Short tasks retire as the pupil acts. The conversation panel separates replies, timestamps and keyboard focus, supports Back and reopens with the current choices.
- Rewrote the clues, notes, teacher reactions and failure states. Records uses the actual Latin route and clock entries or leaves unknown times blank. Kit’s door count and Mr Varro’s initials remain useful. The registrar resolves the mistake once. In the practical, the chart matches Bench 4 to its drawer, cases move directly between drawer, pupil and bench, and Kit can exchange a wrong one.
- Combined or removed competing plaques and notices across First Court, reducing fixed signs and signed rooms from 158 to 103. Gave the porter, doors, gauges and controls their own lettering and mounts. Matched stripes to moving loads, repositioned the two Ground crests at the gates and separated exit and lesson sightlines.
- Rebuilt the Bell Tower with nine exposed perimeter flights and corner landings. The 11.04 m well is open all the way down. Solid treads and normal player gravity handle falls, jumps and recovery. Added oak supports, leaded windows, projected light and damped reflections. No fall damage or changes to other drops.
- Added [survey, replay and script export instructions](tests/README.md#clear-the-clutter-and-bell-tower). Ran 181 movement tests, 147 shared Chrome checks, 62 feature and geometry tests, six SHORT WAY unit checks and 40 Chrome portal crossings. Muted Chrome runs from / completed all thirteen lessons via both the gallery and Library Court. Checked direct starts, held input, grace and retry, clerk and machine mistakes, both Grounds, early and exchanged cases, stair ascent and descent, landing jump, tread fall and full drop. Compared first-person images at 1280×720, 1440×900 and 1920×1080.
- Remaining observations include occasional background lettering behind foreground objects, the small board behind the bell, and near-frame cropping at the lift and bench. The separate geometry audit retains the baseline counts of 37 coplanar, six door and three cross-area findings. Route replays establish feasibility. Independent player comprehension and listening review remain open. The local Desktop review is named Clear-the-Clutter-2026-12-18.

### 2026-12-18 — The Absent Pupil

- The [default day](http://localhost:8090/) now has thirteen lessons. The [level chooser](http://localhost:8090/levels/) starts any journey at its departure point and continues the timetable. The chooser and the game read the same register. T lists the subject alongside its room, even when the door sign names a different subject. Direct starts initialise the appropriate paperwork and possessions without inventing marks. Kept Explore, the earlier levels and isolated practice.
- Added authored conversations, physical evidence, a pocket timetable with optional notes and hints, and a disputed Latin entry. Choices pause travel and machinery. Retry restores belongings from departure while keeping discoveries. Restart Day clears the story.
- Rebuilt the Latin shutter exit around a two-sided door and an open court. Kit demonstrates an alternative to Library Court. The registrar now needs an original entry from the Gatehouse. The staff stair returns through the Hall. Fixed a closed door that could be crossed once its destination had loaded. Drawing, collision and traversal now respect the porter’s release.
- Reworked Distribution and the two Ground stops. Added a hydraulic catch and drawbolt, manual bleed, reversible load priority, travelling class, recovery routes and a live steam clue. Moved the public stair board out of the sightline, fitted the door at B-101, supported the tank and changed daylight, metalwork and cast gestures. Fixed a retry that lost play access while reloading the departure.
- Added Comparative Anatomy, Preparation, Cold Stores, a loan key, a staffed entrance, three specimen allocations, an early collection route, local exchange and freight access to the theatre. Widened the return aisle after a blocked run. The oak arch now leads to the last departure. The register records the correction and links to the journeys played. See the [timetable](ROADMAP.md#current-thirteen-class-timetable).
- The [Chrome replay](tests/README.md#school-day-replay) watched all thirteen lessons from plain `/` and earned thirteen on-time marks without retries. The 499.8-second uncut recording includes 337.9 seconds of active travel and the game mix. Browser playback stayed muted. The separate profile took 325.9 seconds of active travel, against 270.0 for the previous twelve. Median and p95 frame intervals were 16.7 and 16.8 ms in both profiles. The maximum rose from 216.7 to 250 ms with overlapping background work. Cold root transfer was about 5.27 MB against 5.24 MB. No budget change.
- Checked all thirteen departures, all eight standalone links, existing browser preferences, wrong turns, both Records returns, the two release conditions at the lodge, pressure loss, walking alternatives, catch belt, lift reversal, early case retention on retry, exchange, focus, grace and timeout. The filmed day predates the final closed-door, notebook and direct-start corrections. Repeated the root day with skips after the door fix, registered thirteen on time and clicked back into Mathematics with a fresh register. Opened T at every chooser departure after the notebook change. The older six-lesson comparison and reverse Explore crossing also passed.
- Passed 180 Node movement checks, 146 shared Chrome checks, 57 module and geometry checks, and six Node and four Chrome SHORT WAY checks. The original ten-area audit retained 46 findings. No gaps in 294,542 ground samples. The runtime additions have separate traversal and component coverage. The local Desktop review includes recordings, timings and matching stair and door views. Slow frames, close-up character contact, listening balance and unfamiliar-player difficulty remain review points.

### 2026-12-18 — Beyond the Bell

- Extended the playable day at `/` from eight to twelve lessons. The Catalogue Room now leads to Personal Hygiene, Hydrodynamics, Textile Management and Thermodynamics. After tea the oak arch returns to the Gatehouse for a register with individual times, late marks, retries and leg replay. [Start at Distribution](http://localhost:8090/?lesson=9) uses the same checkpoints.
- Arrival with the right documents secures the mark on entry. Find the brass place card and use E or skip a registered lesson with Enter. Added subject-specific reactions, seated groups, eight [editable staff designs](scripts/build_tutors.py), working clocks, demonstrations, changing light and spatial cues. Travel runs at 20× with ten real seconds of grace. Tuned the last four allowances to 36, 51, 75 and 78 seconds after direct, mistaken and recovery runs.
- Added a rolling trolley, the atlas release, pressure-routed crossings, a moving laundry deck with a catch belt and dock brake, a working goods lift with two views of the Hall clock, service stairs and a piston crossing. Moving supports, switches and interlocks share simulation state. Revised the Catalogue Room opening, dock and stair clearances, first-use lighting and lower-school prefetch after first-person review. Turned the upper parcel belt out of the path of the suspended laundry and checked clearance throughout the ride.
- A muted Chrome [replay](tests/README.md#school-day-replay) from Begin School Day watched all twelve lessons and returned through the arch in 359.4 seconds with twelve unique on-time marks. A second run skipped lessons. A four-lesson run clicked its first register row and restarted at L-002 without earlier marks. Separate input runs exercised the other Latin route, wrong pressure, Dispatch, a missed moving jump and recovery, reverse travel, grace, expiry, pause, focus loss and retry. The local Desktop review contains the uncut stereo recording, comparisons, input logs and profiles.
- Passed 180 Node movement cases, 146 shared Chrome cases, 44 component and geometry cases, six Node and four Chrome SHORT WAY cases. The original audit retained 46 advisories and no failures. The courtyard sweep reported no gaps in 294,542 samples. The new lower-school checks sampled another 48,992 positions.
- Cold startup transferred 5,241,630 bytes at the plain root on the local gzip server. The optional lesson-nine start loaded 9,056,606 bytes including the connecting areas. A separate unrecorded full-day profile measured 16.7 ms median, 16.8 ms p95 and a 233.3 ms worst frame while another browser recorded. Intermittent stalls, stylised hand contact, audio balance and unfamiliar-player timing remain review points.

### 2026-12-18 — Eight lessons, the first two bells and courtyard repairs

- The root now starts the full eight-class campaign with the current graphics, sound, interactive prefect, Great Changeover and SHORT WAY self-sighting. The original manifest ended at Campanology. The live timetable now composes the existing Conduct and Paper Trail trials after it, including item resets, the inspection and the Book Office countersignature. Isolated practice and six- and seven-class controls remain accessible. Documented the standing root convention in AGENTS.md and reconciled ROADMAP.md.
- Reworked Gatehouse through Latin lighting, finishes, teaching rooms and the through-service shutter. Added five editable pupil designs and an usher with distance-driven, planted strides, individual grips and foot contact. The satchel pupil crosses the same opening as the player. Corrected a queue blockage and kept the ordinary Latin sign visible. T restores or folds the timetable.
- Replaced the repeating filtered-noise bed with finite spatial events and quiet intervals. Rebuilt locomotion, document and door sounds from [locally stored CC0 takes](assets/audio/README.md). Door state, walls, distance and room reflections affect what reaches the player. Development output stayed muted. The 24-second stationary Cloister check measured quiet intervals of 6.92 and 10.42 seconds below −70 dB. Timbre and subjective balance await owner listening.
- Reproduced a fall to y −9.8 at the north edge while both neighbours were resident. The paving stopped at z 31.12, the old backing began at 31.82 and the visible façade was at 30.78. Extended the existing masonry down to its seat and out to the visible face. The new coping follows the two parapet sections and leaves the photographed gate clear. Also fitted flagstone meshes to exact slab spans and raised the Great Hall brace out of the balcony jump. No reset, invisible boundary or collision on trim.
- In headless Chrome, opened the plain root with fresh and returning profiles and completed all eight lessons with ordinary input. Traversed the shutter in both directions, took the Library Court route separately, checked the gallery drop and self-sighting, retried both final lessons after real timeouts, and traversed the repaired perimeter. The 1080p root walkthrough retains stereo game audio. The ground sweep reproduced 191 exposed positions on the original manifest and zero on 294,542 connected samples after the repair.
- Passed 180 Node movement tests, 146 shared Chrome checks, 24 component tests, six geometry tests, six Node and four browser SHORT WAY tests and 16 audited routes. The geometry report retains 46 other overlap and door-alignment findings. On the local revalidating gzip server, final startup transferred 5,423,996 bytes, below 8 MiB. The default 1080p traversal measured a 16.7 ms median with isolated first-use frames above 100 ms. See [replay instructions](tests/README.md#school-day-replay) and the separate Desktop review for the performance comparison and remaining risks.

### 2026-12-17 — School day launch, Gatehouse audition and Great Changeover

- Made the full six-class day the default for the root, incomplete or invalid level links and the old `/?level=4` bookmark. The start screen shows the lesson count and **Begin School Day**. The picker leads with the campaign. Hallway is still available at `/?level=1`, and single-class Mathematics now uses `/?level=4&challenge=mathematics`. Verified the root, a cached reload, the picker and the return link from Hallway in Chrome. The earlier clean root already selected the campaign, but its loading copy said Hallway, other links could select Hallway, and the school bookmark only offered Mathematics.
- Added an opt-in [Gatehouse audition](/?mode=explore&experiment=audition) with two original skinned figures, the editable `scripts/build_cast.py` source, distance-driven walking, idle and turn motion, yielding and physical separation. The ordinary cast, interactive prefect and SHORT WAY avatar remain separate. Contact checks at 30, 60 and 120 Hz measured zero body overlap and up to 0.142 s equivalent delay overtaking at close range.
- Added [The Great Changeover](/?mode=day&experiment=changeover) and its [direct Latin departure](/?mode=practice&experiment=changeover). Eight pupils and an usher move through East Range following Mathematics. The school clock drives the bell, door, prefect call and two-way through service to the language lobby. The normal route and timetable remain available. Fixed unloading before the shutter opens, queues at the jambs and a retry check affected by the previous procession.
- In muted 1920 × 1080 Chrome, walked from the Gatehouse to Mathematics and on to Latin by both routes. The original route took 17.85 s before and 17.95 s with the event. Through service took 5.64 s directly or 16.34 s with a return crossing. Verified pause, stationary and late approaches, timeout, retry, day restart, two identical input replays and five area reloads. Rechecked Paper Trail by keyboard, the standard SHORT WAY reveal, and six- and seven-lesson completion with staged intermediate arrivals. Passed 177 shared Node checks, 17 focused tests, six geometry utility tests, six Node portal checks, 143 shared Chrome checks and four Chrome portal checks.
- Standard cold transfer was 8,379,752 B, within 8 MiB. The audition (8,760,996 B), experimental day (8,778,827 B) and direct departure (17,998,838 B) exceed that limit. Keep these opt-in pending review of loading cost, the shortcut's difficulty, animation and the synthesized call. Captured the game mix and checked audio levels with desktop playback muted. Separate overnight review folders contain original captures, comparisons, timings and reproduction steps.

### 2026-12-17 — West Walk and Great Hall visual review

- Rebuilt the Hall and Book Office surrounds, timber ends and high-table screen. Added local window light, stone courses, contact shading and candle glow to make the Hall legible from the entrance and gallery. The [editable Blender kit](docs/refectory-kit.md) rebuilds either fitted group separately.
- Restored the original SHORT WAY self-sighting to the standard six-class day. The figure follows the player only in the existing two-mouth view. Verified both directions, a jump, crossing and retry from the base URL in Chrome. The original experiment link remains available.
- Streamed the richer finishes with the approaches. Released the hanging sign supports that previously retained 15 geometries per return. Five repeated visits held stable. Direct school startup skips the legacy layouts and measured 8,376,816 bytes cold, down from 8,414,669.
- Compared 12 first-person views and two uncut keyboard routes at 1080p. Across three warm runs median frame time held at 16.7 ms and p95 rose from 17.1 to 17.5 ms. The first traversal still hit 73.6 ms. Window light and contact shadows are static.
- Passed 176 shared Node and 143 shared Chrome checks, 17 focused checks, both SHORT WAY suites and 16 audited routes. Rechecked the Book Office, Hall entrances, balconies, deliberate drop, tower and Paper Trail. Verified the six-class result with keyboard Mathematics and positioned later arrivals. Existing geometry advisories remain. No timetable, portal or collider changes.

### 2026-12-17 — The School Comes Alive

- Added original synthesized school bells, surface-specific footsteps, spatial door sounds, streamed area ambience, and subtle interaction cues. Added saved Sound volume and Mute controls. Bells and arrival margins follow the existing active-time clock.
- Added four deterministic, nonblocking inhabitants in Reception, East Range, Library Gallery and Great Hall. Their routes stay clear of essential thresholds, and their render resources are released with their areas.
- Verified the six-class campaign, seven-class progression and interactive prefect, full keyboard Paper Trail route, both balconies, SHORT WAY, courtyard support and streaming. Passed 172 shared Node checks, 140 shared Chrome checks, 11 focused checks, and both standalone SHORT WAY suites. The eight-class experiment remains deferred. [Review, uncut footage and measurements](docs/school-comes-alive-review.md)

### 2026-12-17 — School day opens from the main URL

- The main game URL opens the standard six-class school day at the Mathematics announcement. Shared links with tracking parameters open the same day. Explicit level, challenge, and practice links still open their selected entries.
- Updated the README and startup regression to use the main URL. Played Mathematics through to Latin in Chrome and checked the existing Hallway, Mathematics, school-day, and Paper Trail links. Passed 172 shared Node checks, 140 shared Chrome checks, and eight focused checks.

### 2026-12-17 — Paper Trail pickup and C-104 finishes

- Replaced the Correction Slip label with a removable, sealed document visible from the C-104 spawn. The pickup prompt appears within reach of the sheet. Pickup and countersigning now confirm the action and show the next objective.
- Stopped the central gate masonry at the underside of the first-floor slab so its top cannot compete with the boards. Aligned the curved window infill texture with the interior masonry in the exterior builder and rebuilt the GLB.
- Completed practice from the regular spawn using keyboard controls through the Cloister, Book Office, and Catalogue Room. Verified a natural timeout and Retry, and walked the standard six-class game's Mathematics leg through to the Latin departure. Passed 172 shared Node checks, 140 shared Chrome checks, three focused checks, and the whole-school geometry audit. [Walkthrough](docs/references/paper-trail-practice/walkthrough.mp4) · [Before](docs/references/paper-trail-practice/before-spawn.png) · [After](docs/references/paper-trail-practice/after-spawn.png)

### 2026-12-17 — Paper Trail practice and Cloister streaming

- Added Records & Corrections as a standalone practice at `/?level=4&mode=practice&experiment=paper-trail` (`experiment=records` is also accepted in practice mode). The design-only entry previously fell through to Mathematics. Practice starts in C-104 at 19:45 and requires collecting the slip, countersigning it at L-001, and entering L-002 before 21:15. Retry clears the paperwork. The eighth lesson remains outside the school-day timetable.
- Retry a model transfer once when a network or timeout error interrupts the request. Chrome reproduced “Passage unavailable” when the East Range model connection was reset near the Cloister entrance. Verified that the failed request recovered and the normal Mathematics route crossed both Cloister thresholds in both directions.
- Verified the Paper Trail checkpoint, objective and slip pickup in headless Chrome. Checked countersigning and arrival gating from staged room positions. Passed 172 shared Node checks, 140 shared Chrome checks, five prefect checks, and two focused Paper Trail and streaming regression checks.

### 2026-12-11 — Overnight gameplay corrections

- Matched First Court collision to the full visible flagstone walk, lawn and four curbs. Reproduced falls on the south paving in three lanes, then verified supported walking, jumping, the tower threshold and a return after streamed unload.
- Replaced the opt-in prefect time toll with a keyboard-accessible dialogue. The clock and movement pause during inspection. Presenting a pass permits passage, and refusal returns the player to the warning notice on the side they entered.
- Set the optional Institutional Conduct bell to 19:10 for an 85-second active window. A late retry faces the Bell Chamber pass rack while retaining the prior six attendances. The longest measured refusal and public-route recovery took 36.3 active seconds.
- Animated the existing SHORT WAY self-sighting figure with motion-driven hip pivots and an airborne pose. Verified both portal views with no additional rendering passes.
- Passed 172 shared Node checks, 5 prefect checks, 140 shared Chrome checks and the standalone SHORT WAY fixture in Node and Chrome. Completed both school days with retries and Restart Day. The standard cold startup transferred 8,388,190 B. Both optional entries remain slightly over 8 MiB including response overhead. [Review and evidence](docs/overnight-gameplay-corrections-review-2026-12-09.md)

### 2026-12-09 — Overnight opt-in gameplay experiments

- Added standalone Prefect and Hall Pass practice and a seven-class experimental day. Institutional Conduct departs the Bell Chamber at 17:45 for C-104, with a provisional 18:27 bell. The public route took 23.5 active seconds. The latched North Link took 10.6 seconds with a pass and charged four school minutes. Crossing without a pass immediately made the player late. Retry restores the starting pass, latch and clock state.
- Added an opt-in SHORT WAY self-sighting. The moving uniformed figure appears through the existing two-hop Hall view in both directions, using the real player pose and no extra scene passes.
- Recovered 500,240 bytes through lossless texture compression of two existing models. The ordinary six-class day transferred 8,385,234 bytes cold. The experimental day is 6,690 bytes above 8 MiB at cold startup and defers the encounter model until the final leg.
- Verified both full days, both tower approaches, all three prefect outcomes, Retry, Restart Day and streaming. Passed 171 shared Node tests, 11 focused Node tests and 139 shared Chrome tests. The standalone portal Chrome run passed after synchronizing fixture input with pointer lock. See the [review and evidence](docs/overnight-batch-review-2026-12-08.md) for measurements, prior failed attempts and open limitations.

### 2026-12-07 — Campanology in the Bell Tower

- Opened the existing First Court tower from the west cloister and paved court approach. Eight stone flights climb to G-301 at Y=11.04 m inside the existing silhouette. The chamber has a fixed bell and rope, resonance slate, lectern and bench. The west lancet gives a guarded view over the court.
- Fitted a reversible doorway from the East Range first floor at Y=4.86 m to the tower's Y=6.90 m landing. The source finish now clears the aperture, and the stone sills have single visible surfaces. The portal reuses the existing crossing and clipping code and works with the Great Hall unloaded. Tower scenery streams for the measured cloister and upper-wing sightlines. The tower lights use the school's existing fixed light setup to prevent shader changes on retirement.
- Added Campanology as the sixth lesson. Applied Maintenance still rings at 15:19. Its Utility Closet checkpoint starts Campanology at 16:00, with an 80-second allowance until 17:20. Keyboard walkthroughs took about 32 seconds by the court, 23 by the upper doorway, and 26 with a wrong turn toward Library Court. First-time player timing is still unverified.
- Verified the full school day, deadline, retry, restart, and all existing portal views. Both tower approaches passed reverse traversal, unloading and re-entry. Passed 171 shared Node tests, 137 shared headless Chrome tests, and the standalone SHORT WAY fixture in Node and Chrome. The geometry audit reported zero deterministic failures across 16 sampled routes and ten directed portal mouths. Existing overlap advisories outside the tower remain open.
- Cold startup transferred 8,879,433 bytes on localhost, up 57,511 bytes from the working baseline and above the existing 8 MiB target. The 77,940-byte chamber fittings GLB loads with the tower. The new doorway's controlled views used 5.0–8.0 ms of median CPU render time at 1920×1080. Owner visual and gameplay review is pending.

### 2026-12-07 — Whole-school geometry integrity audit

- Added a development-only audit of the generated First Court GLBs, manifest surfaces and colliders. It indexes triangles, checks production movement traces and streamed boundaries, and records source and camera coordinates for review. The browser suite checks both sides of all eight directed portal clip planes using the production renderer.
- The archived replay detected the C-004 retaining wall and viewing-balcony shutter. A separate injected render-only wall verified phantom-wall detection. The original reported walk-through wall near the Public East Stair remains unconfirmed.
- The current scan passed all 15 sampled movement scenarios and found 34 high-confidence overlaps, including visible z-fighting at the High Teaching gable and Book Passage link. Left the flagged geometry for review. Passed 168 Node and 134 isolated headless Chrome tests.

### 2026-12-07 — First Court architectural integrity repair

- Moved the East Range garden and retaining wall outside the rebuilt Court Schools envelope. The old exterior GLB crossed the ground corridor beside History Studies C-004 at Z=19. Chrome showed the masonry obstruction before the rebuild and clear flagstones after it. The player walked the corridor in both directions and opened and entered C-004.
- Fitted the northern stair landing to the masonry return, closed the exposed joint over the wayfinding wall and replaced the overlapping landing and return faces with adjoining stone surfaces. The signed wall in the reported Public East Stair view stopped the player at Z=32.50. A separate walk-through wall did not reproduce there. The adjoining ground arch at X=28.80 remained open in both directions.
- Replaced the south gallery's exterior shutter with a masonry blind face beyond the portal clipping plane. The lookout view now shows the real Hall through the arch, and keyboard crossings reached Y=3.05 in the Hall and returned to Y=1.44 at the lookout. Fitted the Language Lobby soffit as one structural limestone lintel, removing the separate render-only strip.
- Rebuilt and versioned `first_court_exterior.glb` (`56f5dd3f725a`, 700,704 B), `great_hall.glb` (`33b34fc74b4c`, 2,864,240 B) and `library_court.glb` (`49e7a265b9d8`, 978,516 B). Combined model size fell by 2,740 B. The focused keyboard route recorded zero loading holds, a 16.7 ms p95 callback interval and a 66.6 ms maximum.
- The full runs passed 162 Node checks, 133 shared headless Chrome checks and the standalone SHORT WAY fixture's six Node and four Chrome checks. Three new geometry regressions cover the retaining wall, portal clipping and stair and lintel surface ownership. A separate keyboard run completed all five lessons, retries and Restart Day with zero loading holds.

### 2026-12-05 — The Living School campus furnishings

- Gave the East Range green teaching slates, brass instruments and specimen cabinets. Furnished the High Teaching Wing with drawing easels, plaster casts, an indigo seminar room and a survey table with plans and a theodolite.
- Fitted the Old Library with tall book presses and map tables. Gave the Book Office a receiving counter and dispatch pigeonholes, the Catalogue Room index drawers and a glazed manuscript table, and Book Passage a shallow inventory display. The shelf depth, table placement and map height leave the west reading aisle and existing exit sign clear.
- Retained the Humanities reference sample and fitted History, Latin and Greek with distinct study displays, keeping the existing Latin lesson notice visible. Gave the Court Schools reading, languages, drawing, history and natural history rooms subject-specific furnishings on both floors.
- Four area-owned GLBs use the established oak texture and original compact atlases. Furniture uses the existing placement collision, and mounted displays use the existing visual-only placements. East Range and Court Schools use 1,195,100 B, Library 533,364 B, Book Passage 70,880 B and Humanities 190,092 B. Cold startup gained 3,957 B from the manifest and fetched none of the new models.
- Captured 21 matched headless Chrome views. Median CPU render time at fixed views rose from 1.7 to 2.4 ms in Natural Philosophy, 1.8 to 2.7 ms in Drawing Studio, 1.2 to 2.7 ms in the Old Library, and 1.7 to 2.5 ms in Court Natural History. Keyboard exploration recorded zero loading holds, a 16.7 ms p95 callback interval and maxima of 50 ms and 66.6 ms on the two routes. Cold startup transferred 8,821,917 B, still above the existing 8 MiB target.
- Passed 130 shared Chrome checks, six Node and four Chrome SHORT WAY fixture checks, and the five-class keyboard playthrough with retries and Restart Day. The focused furniture check verified two-way access through 25 classroom doors. The final full Node run passed 152 of 159 checks. All seven failed movement and lifecycle checks passed on a focused rerun with the unchanged committed movement settings.

### 2026-12-05 — Humanities Reference Wing visual sample

- Hung a 1.83 × 1.85 m folded burgundy tapestry on a timber rod in the approach to the language lobby. Fitted 7.46 m of dark oak dado and a grammar folio along the same wall. Added a smaller textile at the Candidates’ return.
- Framed two original fictional scholars in distinct period styles. Mounted them farther into the language lobby to clear the Latin plaques and Greek teaching notice. Fitted the aged oak Examination Distinctions board beside the Candidates’ register. Omitted the optional lectern because the lobby has no recess clear of circulation.
- The North Teaching model (`67518e142805`) adds 457,024 B on approach, with 3,144 triangles and 25 material batches. Cold startup transferred 8,817,959 B, up 264 B for the manifest and still above the existing 8 MiB budget. Startup deferred the Humanities model. Warm startup transferred 1,235 B. At matched approach and lobby views, median CPU render time rose by 0.2–0.8 ms.
- Captured nine matched first-person viewpoints and three views from a production keyboard walkthrough. Opened and entered History, Greek and both Latin doors, crossed into Upper Schools and checked unloading, cached re-entry, persistent door state and restart. The walkthrough recorded zero loading holds, a 16.7 ms p95 callback interval and an 83.4 ms maximum.
- Passed 158 Node and 129 shared headless Chrome tests with the committed movement settings, plus six Node and four Chrome checks for the standalone SHORT WAY fixture. The added geometry test checks wall fit and door leaf clearance. Completed the five-class day, including retries and Restart Day, with zero loading holds. Latin took 14.38 s against its 30 s deadline.

### 2026-12-05 — Repair the Great Hall dais fireplace

- Rebuilt the firebox around a shared jamb and arch profile. The lower stone boxes and their trim previously exposed masonry at the inner cheeks. The new surround meets dark cheeks, a continuous arch lining, a fitted back and a raised hearth beneath the existing mantel. The fireplace collision footprint stayed in place.
- Replaced the uniform flame row with curved, layered emissive flame meshes rooted in split logs over a low ember bed and wrought-iron supports. The flames are static and use one shared gradient texture. The updated Hall model (`2976c9673ecf`) is 2,866,056 B, up 68,112 B on demand.
- Captured six matched headless Chrome views including close, oblique, floor-level and both balcony angles. Checked that both cheeks resolve to a single dark surface along the problem sightlines and that the crown and back are present. Passed 157 Node and 128 shared Chrome tests. The first full Chrome run timed out waiting for results. A fresh-profile rerun passed.

### 2026-12-05 — Recompose the Great Hall south gallery wall

- Recut five south-wall openings at Y=4.87–6.43 m, at least 0.60 m above the existing balustrade. Fitted leaded twin lights, stone reveals and sills on both faces, and moved the glazing colliders with the apertures. An exterior-facing recessed timber shutter closes the outward view of the impossible doorway while its interior view still follows the portal. Removed the two repeated portraits caught beneath the deck and retained the three fictional scholars.
- Fitted continuous dark oak with carved pilasters, skirting and a wall plate aligned to the gallery supports. Hung three folded heraldic banners from the fascia and two rod-mounted tapestries above Book Passage and LONG WAY. Added a linen chest and a plate chest clear of the main aisles. Kept the dais, heraldry, hearth tapestry, honours cabinet and refectory furniture.
- Tinted the Hall masonry and roof lining, strengthened the existing hearth and candle materials, and baked three warm reflections into the soffit. The new south glass gives diffuse daylight. Hall lighting uses emissive materials and the existing scene lighting.
- The versioned Hall model (`7b54e84b046c`) is 2,797,944 B on demand, up 412,280 B. The Hall mesh has 42,204 triangles and 33 material batches, up from 37,664 and 28. In 17 matched Chrome views at 1920 × 1080, median CPU render time changed by −0.2 to +0.1 ms with the same portal pass counts. Cold startup transferred 8,817,695 B, down 51 B and still above the 8 MiB target. Warm startup transferred 1,235 B. Both starts deferred the Hall models.
- Captured matching interior and exterior elevations, both balcony views, approaches, and the dais. The exterior uses an inspection camera outside playable space. A focused geometry test verifies light openings, both visible faces and matching glazing colliders. A normal keyboard run crossed both balconies in both directions, attempted the guarded jump, landed from the east balcony, continued through SHORT WAY and checked LONG WAY, unloading and return. Across 12,468 animation callback intervals the run had zero loading holds, with a 16.7 ms p95 and a 66.7 ms maximum.
- Passed 156 Node and 127 headless Chrome regressions, plus six Node and four Chrome checks for the standalone SHORT WAY fixture. Completed the five-class day, including deadline, retry and Restart Day checks. Applied Maintenance took 25.92 s with zero loading holds. The first standalone fixture and English Composition walkthrough attempts hit traversal timeouts. Both passed on fresh-profile reruns with the same code and routes.

### 2026-12-05 — Furnish the Great Hall for ceremony and dining

- Rebuilt the hearth in the west dais wall with a 2.08 m opening, a 3.80 m carved mantel and a chimney breast fitted to the existing roof. Remounted the college arms above it and placed the clock in the adjoining bay. Restored the oak panelling at the former hearth and retained the tapestry there as a service-bay hanging.
- Furnished the high table with a register, an attendance cup and place settings. Added two 12.22 m refectory runs, each split at the 1.80 m Book Passage cross aisle, with fitted trestle benches and 5.14 m clear through the centre. Added a serving sideboard, chairs, pewter, pottery, candles and bread with collision limited to substantial furnishings.
- Added rod-mounted burgundy and green window drapes with folded hems, table runners and three iron chandeliers. Kept the 32 chandelier flames emissive and authored the warm lift in the materials. The first Chrome pass found shader recompilation when the Hall’s two experimental point lights retired. The focused panorama check passed after that correction.
- The versioned Hall model (`b5463079372a`) is 2,385,664 B on demand, up 1,670,612 B from Gate A. Hall geometry increased from 9,548 to 37,664 triangles and from 11 to 28 material batches. Cold startup transferred 8,817,746 B, up 128 B and still above the 8 MiB target. Warm startup transferred 1,235 B. At 1920 × 1080, the 11 matched views added 0.1–0.4 ms of median CPU render time with the same portal pass counts.
- Walked from West Walk through SHORT WAY and LONG WAY to the Utility Closet and back via Book Passage. Verified both balcony crossings, the south railing, the east jump and landing, and Hall unloading and re-entry with the keyboard controller. The walkthrough recorded zero loading holds over 12,460 animation callback intervals, with a 16.8 ms p95 and an 83.3 ms maximum.
- Passed 155 Node and 126 Chrome regressions, the standalone SHORT WAY fixture’s six Node and four Chrome checks, and all five lessons with deadline, retry and Restart Day checks. Applied Maintenance took 25.93 s with zero loading holds. Captured 11 matched views for the visual review.

### 2026-12-05 — Great Hall visual identity pilot

- Mounted the original quartered college arms and motto above the dais clock, replaced three repeated portraits with fictional scholars, and fitted an oxblood banner, a woven hearth tapestry and a small Book Passage crest. Kept the hearth tapestry below the south gallery, where it reads from the Hall floor. The optional second banner was omitted to leave more masonry visible.
- Fitted a 1.41 × 0.43 × 1.99 m oak and glazed honours cabinet with five awards at the West Walk approach. Its collider follows the cabinet bounds and leaves roughly 2.21 m clear to the opposite wall. The cabinet sits clear of the Book Office door and original signs. The cabinet omits small award labels.
- Streamed all eight decorations from one 608,432 B GLB (`b01be486edec`), with an estimated 4.1 MiB of decoded RGBA8 texture data including mipmaps. Cold startup transferred 8,817,618 B, up 2,176 B and above the existing 8 MiB target. Warm startup transferred 1,235 B. The decoration GLB is fetched on approach to the Hall.
- At 1920 × 1080, matched west and Book Passage entrance views added 0.5 ms and 0.7 ms of median CPU render time. The south and east gallery views added 0.7 ms and 0.4 ms, respectively. The close hearth view added 2.6 ms. Portal pass counts matched at every captured position. The Hall walkthrough recorded zero loading holds and a 66.7 ms maximum animation callback interval. The five-class run had one 333.3 ms maximum during Latin while separate headless runs overlapped. That run has no matched timing baseline.
- Passed 155 shared Node and 126 shared Chrome checks, plus six Node and four Chrome checks for the standalone SHORT WAY fixture. Production keyboard walkthroughs verified both ordinary Hall entrances, Book Office access, reciprocal balcony crossings, the protective south railing, deliberate east-gallery jump, SHORT WAY after landing, and unload, re-entry and restart. Completed the five-class day including LONG WAY to the Utility Closet, retries and Restart Day. Captured 15 matched first-person views.

### 2026-12-05 — Connect both Great Hall balconies

- Reused the SHORT WAY threshold transforms and renderer for two direct, reversible connections into the same streamed Great Hall. The East Range lookout leads from Y=1.44 m to the 20.85 × 2.00 m south viewing gallery at Y=3.05 m. The marked Upper Schools door leads from Y=0 to the 2.15 × 5.25 m east gallery at Y=3.78 m. Both approaches prepare the remote area before the doorway comes into view.
- Fitted a high, continuous railing at the south gallery and one lower jump bay at the east gallery. Walked and reversed both connections with the production controller, retreated far enough to unload the Hall, re-entered, and restarted. A deliberate east-gallery jump landed in the Hall aisle and continued through SHORT WAY.
- Added the Great Hall Balcony arrow above the lookout stairs and replaced the remaining lookout pane with ashlar. Removed the overlapping floor slabs at the arch and used the wall's stone sill as the threshold. Moved the Hall portrait that showed through the floor edge to the adjoining bay. Closing the pane removes the view from that landing. The roof and courtyard tower geometry were retained.
- Rebuilt and versioned `first_court_exterior.glb` (`68b6c79d46b2`), `first_court_joints.glb` (`95680bdbadd1`), `great_hall.glb` (`bbdfdf3841bd`) and `library_court.glb` (`941555729fc3`). Cold startup transferred 8,815,442 B, an increase of 13,767 B over the pre-balcony build and still above the 8 MiB target. Warm startup transferred 1,235 B. The Hall GLB remained on demand.
- At 1920 × 1080, the balcony renderer added one pass in the sampled lookout and Hall views, costing about 2.0–2.5 ms and 1.3 ms of median CPU render time respectively on the test machine. The keyboard walkthroughs had zero loading holds and peaked at 66.6 ms between animation callbacks. Portal previews can show slight edge aliasing at oblique angles.
- Passed 154 shared Node and 125 shared Chrome tests, the separate SHORT WAY fixture with six Node and four Chrome checks, both standalone challenge entry points, and the five-class day with retries and Restart Day.

### 2026-12-05 — Pilot First Court wayfinding boards

- Replaced the ten approved Reception, stair, Court, Library and Great Hall boards with larger oak signs and smaller qualifying text. Corrected the three Reception arrows to point left from the arrival side. The 114 original sign records were retained, with changes limited to those ten.
- Added the new-pupil notice to the stair side of the High Teaching lintel, opposite the directions to East Court and Reception. Omitted the proposed Cloister warning because the forward route through the Cloister leads to the Great Hall.
- Mounted the Lower Stores board below the ceiling beam and above the returns plaque. Added an eye-height sightline check to the existing sign-clearance regression.
- Walked the pilot from normal exploration in isolated Chrome, including Book Passage, the Old Library court door, the Lower Stores approach to Servants’ Stair and the Great Hall return direction from North Teaching. Captured all eleven boards. The Library Court verification walk recorded zero loading holds.
- Passed 151 Node and 122 shared Chrome regressions, including sign clearance and streaming visibility, plus the separate SHORT WAY fixture with six Node and four Chrome checks. Verified both standalone challenge entry points and completed the five-class day with retries and Restart Day.

### 2026-12-05 — Apply the approved public room codes

- Applied the approved map to all 35 First Court room records. The 33 numbered plaques show wing codes. Great Hall and Utility Closet retain their names, and Applied Maintenance still displays Great Hall Utility Closet.
- Used the room destination labels in the timetable, opening announcements, arrival messages and standalone challenge displays. Canonical IDs, access, collisions, scheduling and retry checkpoints are preserved.
- Updated 13 existing signs and notices that cited obsolete room numbers. Kept their placement and arrows, and bumped the script cache versions for the new presentation.
- Passed 151 Node and 122 shared Chrome regressions, both standalone entry points, exploration, the five-class playthrough with retry and Restart Day, and the separate SHORT WAY fixtures.

### 2026-12-05 — Connect the High Teaching Wing

- Opened the East Range gable at Y=8.60 m into a new roofed teaching wing. Its main corridor adds 34.42 m of unique centreline circulation, with a further 12.66 m through the West Window Gallery branch. Rooms 226–228 are accessible through working doors.
- Added an independent two-flight stair from the high corridor to the East Court first floor at Y=2.90 m, with an intermediate landing at Y=5.75 m. The lower doorway opens onto the existing route to Reception. The Public East Stair and ground-level West Walk continue to serve their original routes.
- Scoped additional window and stair sightline residency to the relevant elevations. Extended the full-versus-resident Chrome panorama check to the new junction, gallery, classrooms and stair.
- Verified the existing bell-tower viewpoints and recorded the changed skyline behind East Court. Rebuilt the fitted interior bundle and separate on-demand wing asset. Cold startup transfer rose from 8,764,701 to 8,798,971 bytes, still above the existing 8 MiB target.
- Passed 151 Node and 122 Chrome regressions, the five-class browser playthrough and the standalone SHORT WAY fixture. Normal keyboard traversal completed both loops, entered all three new rooms, unloaded the range and re-entered using its cached model. The loop recorded zero loading holds, 16.8 ms p95 and 33.3 ms maximum between animation callbacks.

### 2026-12-05 — Finish the reconstructed Court turning bays

- Reused the Scholars’ Passage oak and limewash for the South and East Court corridors. Framed the broad partition returns at Rooms 16/116, 17/117, 18/118 and 20/120, faced their narrow setbacks in oak and fitted timber-bounded plaster soffits at the two larger turns.
- Seated 30 existing lanterns against their actual ceilings. Their mounting stems had pierced the floor above, and their housings were partly buried at the upper ceilings.
- Rebuilt both builders and verified the loaded GLB response hashes in cache-disabled Chrome. The inhabited finish pack is now `eec22be4feff` (371,632 bytes, up 30,712). The exterior and general interior packs rebuilt byte-identically.
- Matched four owner views using the visible corners. In the primary Room 117 pair, 14.5% of the game frame and 30.9% of the return crop changed by more than 12 levels in an RGB channel. Passed 150 Node and 121 shared Chrome regressions. The streamed keyboard check passed at both Languages and Natural History entrances on both floors, with zero loading holds.

### 2026-12-04 — Fit the South and East Court partition returns

- Carried the existing limewash, oak dado and wall plates around the exposed ends at Rooms 16/116, 17/117, 18/118 and 20/120. Used the actual division and partition edges to finish the two faces of each setback. Seated the corridor timbers around the rear corner and across the first-floor ceiling step.
- Aligned the inner lancet crowns with the adjoining masonry courses and extended the mullions to the arch soffits. The changes use the existing finish models and leave the structural bounds, collision and timetable intact.
- Checked matched first-person views of the reported approaches, both ranges, the glazing and both stair junctions. An isolated Chrome keyboard run confirmed collision at Room 117 and checked both Languages and Natural History classrooms on both floors with zero streaming holds. Passed 150 Node and 121 Chrome regressions.

### 2026-12-04 — Repair the reconstructed First Court stairways and finishes

- Aligned the Reception stair's south enclosure with the tread edge. The previous wall projected 15 cm into the flight and stopped an off-centre player on the first tread.
- Gave the north link a level turning landing before its first riser. The old entrance exposed the sides of two treads and could require a 35.64 cm rise against the 35 cm player step limit.
- Removed ground-floor wall lining that projected into the north flight and gave its landing and threshold one visible surface each. Fitted the reconstructed partitions with oak and limewash facing into the corridors, dressed the porch return, joined the ceiling trim to the walls, and finished the Reception balustrades and courtyard window reveals.
- Added two stair regressions that failed on the committed geometry. The room and loop regression now walks from the normal spawn with standard player dimensions and movement processed in frame-sized steps.
- The streamed keyboard walkthrough completed the loop both ways, used all ten reconstructed rooms, and verified retreat, re-entry and restart with zero loading holds. Live scene objects returned to the startup count on retreat, with 21 parsed model templates retained on the revisit.
- Passed 150 Node and 121 Chrome movement regressions and the standalone SHORT WAY fixture. The rendered visibility sweep found zero uncovered sightlines at 2,477 sampled positions. The full five-class day passed in Chrome with zero loading holds, including deadline, retry and Restart Day checks.
- Cold startup transferred 8,764,751 B, up 30,798 B and still over the 8 MiB target. Warm startup transferred 1,235 B on both builds. The repaired walkthrough measured 17.92 ms p95 and 46.92 ms maximum between presented frames. The committed comparison used the passable centreline and measured 17.23 ms p95 and 57.66 ms maximum.

### 2026-12-04 — Make the South and East Court Ranges inhabitable

- Opened two full storeys behind the original five South Court bays and seven East Court bays. Added Rooms 16–20 and 116–120, real glazing and a furnished Reading Room. The original East Court gate remains closed below its occupied upper bay.
- Joined the native Y=2.90 floors around the court corner and linked them to the existing Y=4.86 East Range. The Reception stair and Public East Stair give independent ways up and down. The ground floors also connect through both ends.
- Rebuilt the porch opening and north stair enclosure, preserved the Mathematics roof and verified the bell-tower sightline. Stream the new oak finish bundle with East Range and prefetch that area from the Reception approach.
- Passed 148 Node and 119 Chrome regressions, the standalone SHORT WAY fixture and the complete five-class day. The rendered area sweep found zero uncovered views across 2,466 positions after updating sightline residency. The headless keyboard walkthrough completed the loop in both directions, entered all ten rooms, and verified unloading and re-entry with zero loading holds.
- Cold startup transferred 8,733,953 B, 53,229 B over the accepted build and above the 8 MiB target. Warm startup transferred 1,235 B. The longer walkthrough recorded a 17.94 ms p95 and 47.89 ms maximum presented-frame gap. After retreat, live scene object counts returned to their startup values.

### 2026-12-04 — Give players an extra minute to reach Cartography

- Moved the Cartography bell to 14:12, allowing 102 seconds of active play from 12:30. Shifted the Applied Maintenance journey to 14:45–15:19 so its 34-second allowance stays intact.

### 2026-12-04 — Add Applied Maintenance as the fifth class

- Made the Great Hall Utility Closet the fifth timed destination. The journey begins in Cartography at 13:45 and uses a measured provisional 14:19 bell. Verified the complete day, fifth-leg timeout and retry, and Restart Day.
- Fitted open stone arches at the Great Hall entrances, set LONG WAY beside the existing SHORT WAY, and built the ordinary service route and closet. Verified both directions of SHORT WAY, streaming re-entry, and the route signs. [Implementation, timings, and captures](docs/applied-maintenance-implementation.md)

### 2026-12-04 — Connect the Great Hall through SHORT WAY

- Opened the north and east bays with matched oak doors and signs. A seven-metre local passage reuses the fixture's reciprocal crossing and aperture rendering. Both ends share the existing streamed Great Hall and its door state.
- Prefetched both approaches before crossing and increased portal depth precision to correct striping on distant hall trim. Verified both directions, six reversals, streaming re-entry, the four-class day, and 146 Node and 117 Chrome tests. Cold startup remains above budget. [As-built record and verification](docs/short-way-gate-c-integration.md#8-as-built-and-verification)

### 2026-12-04 — Prove the SHORT WAY in a standalone fixture

- Added a playable seven-metre passage linking the north and east mouths of one test hall. Reciprocal crossings preserve walking and camera orientation, and both mouths show live views of their destinations.
- Added focused movement and Chrome regressions, seam screenshots and render measurements. The fixture stays off the campaign startup path. [Gate B verification](docs/short-way-gate-b-technical-spec.md#10-gate-b-implementation-and-verification-record)

### 2026-12-04 — Build the conventional Great Hall for Gate A review

- Added the streamed Great Hall, with a timber roof, raised dais, refectory furniture and two fitted ground-floor entrances from West Walk and Book Passage. The future Short Way and First Court approaches remain sealed.
- Added regression coverage for both doorways, dais collision, sightline residency and door state on re-entry. Recorded desktop Chrome routes, startup performance and matched images. The original startup budget remains open. [Construction and verification](docs/great-hall-gate-a-construction.md#8-gate-a-implementation-and-verification-record)

### 2026-12-04 — Fit three usable floors into the East Range for Gate A review

- Added the Public East Stair and stacked classrooms 125 and 225 above the east end of the existing range. Fitted the window bays, roof, floor edges, joinery and furnishings around the original Mathematics room and lookout.
- Updated the south-porch prefetch and sightline coverage for the taller range. Added regression coverage for ascent, descent, room entry, glazing, the stairwell parapet and the upper-floor views. The cold startup budget remains open. [Survey, measurements and screenshots](docs/milestone-24-stacked-teaching-ranges.md#9-gate-a-implementation-record)

### 2026-12-01 — Check the four-class day startup in Chrome

- Matched the browser test page's SchoolDay script revision to the game page and added a regression that opens the normal four-class URL and checks the Mathematics announcement. The existing game-page revision loaded the current script on both fresh and cached Chrome visits.

### 2026-12-01 — Add Cartography to the school day for Gate C review

- English Composition finishes at 12:30, and the next journey starts inside Room 14 with 42 active seconds to reach Upper Schools U2. Fourth-leg retries preserve the three attended classes, and Restart Day returns to reception.
- Remounted the Great Stair board on the public vestibule wall with its arrow directed into the stair hall.
- Verified the exact deadline and upstairs arrival in Node and Chrome. The cold startup transfer remains above its existing budget. [Gate C implementation and review evidence](docs/milestone-23-gate-c-cartography.md#9-implementation-and-verification)

### 2026-11-30 — Fit the Upper Schools stair and threshold surfaces

- Removed competing plaster, masonry and floor surfaces at the Servants’ Stair and Lower Stores openings. Closed the stair enclosure return and retained the existing walkable envelope.
- Added runtime mesh checks and captured matched views from both stairs, both gallery directions and the annex thresholds. [Diagnosis and before/after views](docs/milestone-23-vertical-navigation.md#gate-a-rendering-correction)

### 2026-11-30 — Prevent a stale Library Court model from blocking the annex

- Versioned the shared Library Court GLB URL so the new school definition cannot reuse a cached pre-annex model. Added a streaming regression that starts at reception, walks into Upper Schools, retreats until the annex unloads, and enters it again. [Failure reproduction and verification](docs/milestone-23-vertical-navigation.md#gate-a-streaming-correction)

### 2026-11-30 — Open the Upper Schools for exploration

- Added the Great Stair, the enclosed Servants’ Stair, three annex rooms, and a guarded upper gallery. The North Teaching vestibule and the Lower Stores route from Book-carriers’ Passage form a continuous return loop.
- Verified the stairs and connections in both directions, gallery jump protection, and all 94 sign mountings. The Chrome visibility survey found no uncovered area ownership at 1,050 sampled positions. Passed 140 Node and 110 shared Chrome regressions. Gate A awaits gameplay review. [Geometry, walkthrough and screenshots](docs/milestone-23-vertical-navigation.md#gate-a-implementation-record)

### 2026-11-29 — Return to the Schoolroom for English Composition

- Added English Composition in Room 14 to the optional school day. The 11:00 departure and retries start inside Latin with the ordinary exit open. English retries retain both earlier attendances, and Restart Day returns to reception.
- The measured return routes took 27.89–35.08 active seconds, supporting the 11:45 deadline. Passed 139 Node and 109 Chrome regressions and completed the three-class day in one persistent world. The return journey awaits gameplay review. [Route measurements and verification](docs/milestone-22-gate-c-third-class.md#implementation-and-verification)

### 2026-11-29 — Show the school clock and announce each timed journey

- Added an analog school clock, secondary digital time, and a precise countdown with amber warning and red critical states. Reduced-motion mode keeps the warning text and contrast while disabling the pulse.
- Replaced the persistent centered objective with an immediately dismissible class announcement. The existing session still controls when its clock can advance.
- Passed 138 Node and 108 Chrome regressions, plus a live two-class run with retries, interruption checks and standalone URL checks. The presentation awaits visual review. [Verification and captures](docs/milestone-22-hud-and-objective-presentation.md#implementation-verification)

### 2026-11-29 — Play Mathematics and Latin in one school day

- Added the optional school-day mode with a live timetable, authoritative countdown, explicit class transition, Latin-only retry and Restart Day.
- Surveyed the Room 25 departure checkpoint and door swing. The measured direct, wrong-turn and east-walk routes reached Latin in 14.27, 15.27 and 19.24 active seconds against the provisional 30-second leg.
- Passed 138 Node tests, 108 Chrome regressions and the live two-class trial. Gate B awaits owner gameplay review. [Verification and captures](docs/milestone-22-school-day-trial.md#gate-b-implementation-and-verification)

### 2026-11-29 — Keep the class clock fair during exceptional engine stalls

- Credit measured renderer and streamed construction stalls beyond the movement cap. The clock and next physics step use the same adjustment, limited to one second per attempt.
- Passed 136 Node and 107 Chrome tests, both Mathematics routes, direct Latin, six retries and delayed passage recovery. A 600 ms render stall with 250 ms left charged about 51 ms and the run continued.
- The correction awaits review. The 30-second experienced-player Latin trial and unfamiliar-player validation remain recorded in the [Stage 3 implementation record](docs/milestone-21-library-court.md#bounded-clock-correction).

### 2026-11-29 — Audit signage and architectural junctions across the connected school

- Checked all 79 signs against their surrounds, backing and door sweeps. Fitted the overhead boards, corrected notice layout, and moved obstructed titles, numbers and directions to readable wall bays.
- Finished exposed returns at the porch, teaching vestibule, Library crossing, carriers’ doorway and Candidates’ landing. Seated the west walk ceiling ties and finished the lookout stair and the visible Binding Room elevation.
- Passed 132 Node and 105 Chrome tests. All 783 collider bounds matched, both timed challenges passed and the streaming survey found zero missing areas at 1,117 positions. Cold startup peaked at 8,338,717 B. The desktop trace recorded a maximum animation-frame interval of 9.5 ms and a maximum presentation gap of 25.0 ms.
- Stage 2 awaits owner review. [Complete inventory and photographs](docs/references/school-sign-junction-audit/README.md) · [Implementation and measurements](docs/milestone-21-library-court.md#stage-2-whole-school-sign-and-junction-audit)

### 2026-11-27 — Fit Library Court thresholds, junctions and room signs

- Finished the square East Range threshold with a fitted masonry return and flush sill. Wrapped oak and seated the ceiling ties at the Library Court entry.
- Finished the North Teaching arcade end walls, lobby returns and Candidates’ Passage turn. Corrected arcade soffit texture mapping and moved room titles clear of their door frames and tested swings.
- Passed 131 Node and 104 Chrome tests. All 783 collider bounds matched, both challenges passed on their direct routes, and the dense survey found zero uncovered sightlines. Desktop exploration peaked at a 33.33 ms gap between presented frames. [Diagnosis and matched images](docs/milestone-21-library-court.md#stage-2-architectural-integration-review)

### 2026-11-27 — Correct visible streaming gaps and shader stalls in First Court

- Aligned the Library Court sightline guards and prefetch approaches with the north porch, East Range, west walk, language lobby and candidates’ landing. Grouped the existing stair-well roof with the cloister skyline.
- Registered the school's eleven fixed local light sources alongside its existing global lights. Area transitions triggered 33 GPU program links on the original exploration route and zero after the fix. The longest observed gap between presented frames fell from 58.33 to 33.33 ms on the reference desktop and from 75.00 to 41.67 ms with CPU and network constraints.
- Passed 130 Node and 103 Chrome tests. The original 549-position sightline survey went from 91 uncovered positions to zero. Stage 2 is awaiting owner review. [Before/after evidence and Chrome traces](docs/milestone-21-library-court.md#stage-2-streaming-correction)

### 2026-11-27 — Give Library Court its architectural identity

- Fitted the Old Library and its accessible gallery with oak, bookcases, warm pendants and a furnished reading floor. Distinguished the later North Teaching Range from the Court arcade, book-carriers’ service corridor and former candidates’ entrance. Finished three glazed future bays and retained the First Court tower view.
- Reused the existing furniture and the shared offline architectural profiles. One area-variant GLB supplies the district finishes. Both First Court finish assets rebuilt byte-identically after the shared helpers moved.
- Passed 129 Node and 101 Chrome tests, 68 matched residency comparisons and the injected model-load failure and retry. Peak startup was 8,334,785 B and traversal p95 was 9.2 ms, with zero ordinary loading holds. Stage 2 awaits visual and gameplay review with the configured 30-second Latin trial. [Matched screenshots and results](docs/milestone-21-library-court.md#stage-2-as-built)

### 2026-11-27 — Give Library Court two historic passage circuits

- Connected the Book Office crossroads to the Old Library through a book-carriers’ passage, and the northwest arcade to Latin through a former candidates’ entrance behind History. Seven new signs and the revised fork board distinguish the formal approaches from the direct teaching route.
- Verified both circuits in both directions, both Mathematics routes, three Latin journeys, the gallery, four door swings across area retirement, and restart. Direct Latin arrived at 09:33 and the two historic passages at 09:37. All 128 Node and 100 shared Chrome tests passed.
- Cold startup increased by 6,698 B. Sampled decoded assets peaked at 63.99 MiB, frame p95 at 9.2 ms, with zero ordinary-play holds. Stage 1A awaits owner review. Latin’s 55-second allowance awaits a blind playtest. [Annotated plan, captures and measurements](docs/milestone-21-library-court.md#stage-1a-as-built)

### 2026-11-27 — Open the Library Court walkable blockout

- Connected East Range to three new areas around Library Court. Added Rooms 31–33 and 41–45, a public stair and 2.4 m upper gallery in the Old Library, and paths around both sides of the court.
- Added an opt-in Latin trial to the same school with a provisional 55-second allowance. Mathematics remains the default. The court windows and existing tower provide visible landmarks across the loop.
- All 126 Node and 98 Chrome tests passed. Desktop Chrome completed both timed classes and visited the district with zero loading holds. The largest startup was 8,314,290 B and traversal p95 peaked at 10.1 ms.
- Stage 1 awaits a timed-first owner walkthrough. [As-built plan, play links and measurements](docs/milestone-21-library-court.md#stage-1-walkable-blockout)

### 2026-11-27 — Fit First Court’s pointed stone doorways

- Replaced the deep classroom head and separate jamb finishes with one wall-depth stone assembly across the seven First Court openings. Continued the stone texture around the reveal, fitted the plaster above the arch and stopped the oak and signs at the casing.
- Kept the original head collision dimensions, oak door leaves and room access. A shared regression checks clear reveal surfaces and collision bounds for all seven openings. [Matched doorway captures](docs/first-court-visual-spec.md#13-pointed-doorway-repair)
- All 124 Node and 97 Chrome tests passed. The desktop walkthrough covered both Mathematics routes, the five public rooms, the two staff doors, reverse traversal and retry. The product owner approved the repair.

### 2026-11-27 — Reuse the Scholars’ Passage finish preset

- The Gatehouse passage and East Range vestibule builders share the Scholars’ oak, limewash and runner defaults. They read straight wall faces and supported opening dimensions from the First Court manifest, while fitted junctions and runner lengths stay explicitly authored.
- Both rebuilt runtime GLBs match their pre-change bytes. A temporary manifest test verified that moved walls and a resized arched opening move the derived finishes, and that missing, duplicate or misaligned sources fail the build. All 123 Node and 96 Chrome tests passed. The product owner approved the pilot as the foundation for future school expansion. [Authoring notes](docs/first-court-visual-spec.md#offline-finish-preset)

### 2026-11-27 — Make First Court’s architectural finishes consistent

- Carried the existing profiled oak, limewash, runner and ceiling assembly through Scholars’ Passage, the Reading Room leg, the cross passage and the East Range vestibule. Fitted the panel returns and doorway stops to the existing geometry.
- Completed the reception, teaching and reading room wall finishes. Used a lower dado in the lodge and a stone plinth in the cloakroom. Continued the cloister stone through its porches and fitted the East Range and lookout reveals.
- Captured 29 matched Chrome views. All 123 Node and 96 Chrome tests passed. The timed and untimed walks, restart, and 1,877-pose streaming visibility sweep passed.
- Peak startup transfer was 8,372,705 B against the 8 MiB limit. Timed routes peaked at 8.4 ms p95 with zero streaming holds. The finish pass awaits visual review. [Gallery and verification](docs/first-court-visual-spec.md#12-architectural-finish-consistency-pass)

### 2026-11-27 — Finish First Court’s courtyard and tower

- Rebuilt the existing tower as a limestone belfry with recessed louvres, a crenellated crown and four pinnacles. The same tower anchors both the cloister and stair lookout views.
- Varied the existing ranges with lancets, tall transomed hall windows, flat-headed mullioned windows and continuous slate roof sections. Added a flagstone walk, clipped lawn, and a small date plaque by the court gate.
- Fitted the cloister piers and coping, north porch wall, and the teaching roof and plinth below the lookout. Closed a jump-height sightline to an unloaded stair roof with the far court gable.
- All 123 Node and 96 Chrome tests passed. Both timed routes, both directions of the untimed loop, restart and area-load recovery passed. The visibility sweep found zero absent-area pixels across 1,877 poses.
- First Court startup peaked at 8,317,781 B, 70,827 B under 8 MiB. Peak estimated decoded assets were 59.87 MiB. Timed runs peaked at 9.2 ms p95 with zero streaming holds. Stage V4 awaits visual approval, with unfamiliar-player validation and the existing legacy startup exception still open. [V4 gallery and measurements](docs/first-court-visual-spec.md#11-stage-v4-courtyard-tower-and-final-review)

### 2026-11-26 — Furnish First Court’s teaching and public rooms

- Replaced the teaching furniture placeholders in Rooms 14 and 25 with optimized shared furniture, with copywork in the schoolroom and a geometry exercise in Mathematics. Furnished the Reading Room with bookcases, a reading table, upholstered chairs, a rug and a warm lantern.
- Fitted the lodge counter, pigeonholes and waiting bench. Added selective oak and limewash in reception and East Range, a working-room peg shelf in the cloakroom and one plaque in the stone arcade.
- All 122 Node and 95 Chrome tests passed, including streaming continuity and retained-resource checks. Chrome reached Room 25 via both routes and completed the untimed loop in both directions.
- First Court startup measured 7,596,007–7,596,342 B, down about 1.10 MB from V2 and below the unchanged 8 MiB gate. Peak estimated decoded assets fell to 57.89 MiB. Standard routes had a 9.1 ms p95 and zero streaming holds. V3 awaits visual review. [Matched Chrome views and measurements](docs/first-court-visual-spec.md#10-stage-v3-furnishings-and-room-identities)

### 2026-11-26 — Repair First Court’s architectural joins

- Joined the separate Scholars’ Passage plaster faces at the bright corner seam. Set the reception soffits back from the vault masonry and fitted the gable tops to the existing profile.
- Closed the unintended openings at both cloister vault ends, seated the ribs into the spine, and fitted the north soffit step. Finished the exposed lookout recess and corrected local oak trim and stone jamb joins.
- All 121 Node and 94 Chrome tests passed. The visibility sweep found no missing-area pixels across 1,887 sampled poses. The measured First Court startup was 8,695,772 B, above the existing 8 MiB gate. Stage V2 awaits review. [Matched Chrome views and verification](docs/first-court-visual-spec.md#9-stage-v2-architectural-geometry-review)

### 2026-11-26 — Fit the Scholars’ Passage visual sample

- Added warm limewash, fitted dark oak panelling and jambs, a muted runner, the existing John Locke portrait and iron lanterns, and schoolroom notices above a narrow ledge. The sample covers the passage past Rooms 13 and 14 through the first turn.
- Removed the competing solid-view dado and rail faces at local joins while preserving the original collision outlines. Both timed routes and both directions of the untimed loop passed, along with 120 Node and 93 Chrome regressions.
- Stage V1 awaits visual approval. The paired views, collision evidence, and startup and resource measurements are recorded with the sample. [Stage V1 review](docs/first-court-visual-spec.md#8-stage-v1-sample-for-visual-review)

### 2026-11-25 — Stream First Court’s three areas

- First Court starts with the gatehouse and cloister, then prefetches and retires areas using the three authored connections and the approved layout’s routes and sightlines. Door swings survive reloading. Cross-boundary lighting stays active, and reusing detached local lights bounds Three.js’s per-light uniform cache.
- A delayed passage pauses the active clock and clears movement before the player reaches missing scenery or collision. Retry passage and Resume keep the current attempt. Restart restores the initial area set, clock and closed doors.
- All 119 Node and 92 Chrome regressions passed. Three cold approaches had zero holds, and ten alternating loops kept the same retained area resources. Both startup byte budgets were exceeded. The streaming stage awaits product-owner review. [Measurements and verification](docs/milestone-20-new-school.md#8-streaming-stage-implementation-and-evidence)

### 2026-11-24 — Seven-room First Court blockout ready for timed-first review

- Connected both arms of First Court with a third physical passage. Added the seven approved room plaques, five working entrances and two furnished teaching rooms. Both the ordinary timed entry and optional development entry keep all three areas active.
- Room metadata now supplies public labels to plaques, range signs, instructions, the timetable, the objective and both results. Session and arrival logic use stable IDs across renumbering and retry.
- Verification covered both timed routes, a recoverable wrong turn, all working and restricted doors, both directions around the loop, and the alternate classroom schedule. The all-resident cold startup measured 3.11 s median and 8,406,276 B, 17,668 B above the eventual two-area byte target. The product owner’s first-time pacing and sightline review is pending. [Playtest and evidence](docs/first-court-blockout.md)

### 2026-11-24 — Open First Court for milestone 20 layout review

- Added a fourth selectable school with a gatehouse, a public porter’s lodge, a covered cloister, the ER-G-01 teaching room and a walkable stair overlooking the same courtyard tower. Three area definitions share one manifest and model cache. The original three level definitions keep their geometry and schedules.
- The ordinary entry begins Mathematics at 08:15 for a 09:00 class. An explicit development entry opens the same layout without a deadline. Startup and retry activate the authored area set.
- All 113 Node tests and 87 Chrome tests passed. A timed Chrome walk arrived at 08:30. An untimed walk visited both detours and crossed both seams in reverse. The fourth school used 1,764,600 B at startup. The original prototype stayed within its startup budget with 4,996 B of headroom in the largest sample.
- The three areas stay resident during layout review. Streaming, failure handling, final art and first-time playtesting follow the geometry and sightline decision. [First-person views and measurements](docs/first-court-blockout.md)

### 2026-11-24 — Prepare independently loaded school areas

- Adapted each playable level to a one-area school. World coordinates area lifecycle and delegates active-area queries. Level owns local instances and colliders, ModelCache shares GLBs, and LightingManager releases local lights and fixtures independently. Door swings survive unload and reload within a run.
- All 108 Node and 83 Chrome tests passed, including the concurrent two-area fixture. Browser walkthroughs covered all three levels and three timed Room 102 arrivals. Across eight fixed first-person comparisons, six pairs matched exactly and two differed at one pixel each.
- Startup increased by 14,564 bytes to 16,768,600 bytes, leaving 8,616 bytes under the 16 MiB ceiling. Median startup was 5.946 seconds, worst route p95 was 9.2 ms, and estimated decoded asset storage was 238.1 MiB. Cached templates live until world teardown. [Architecture decision and comparison](docs/connected-school-architecture.md#verification)

### 2026-11-24 — Add courtyard windows and daylight

- Opened the vaulted corridor near Room 103 and Room 101’s outer wall with matching mullioned windows onto a shared quadrangle. Added local daylight and thin blocking glazing with V outlines. The courtyard uses repeated stone bays, paved walks, and a central lawn.
- All 100 Node and 76 Chrome tests passed. Three timed Room 102 runs met the browser budgets, with 15.978 MiB at startup and a worst-run 95th-percentile frame interval of 9.3 ms. [First-person views and benchmark](docs/courtyard-window-review.md)

### 2026-11-24 — Complete milestone 18

- The product owner accepted the historic visual slice, including the collegiate corridor and Room 101’s student seating. The final implementation passed all 99 Node and 75 Chrome tests. [Screenshots and performance results](docs/historic-slice.md#collegiate-corridor-review)

### 2026-11-24 — Use student chairs in Room 101

- Room 101’s two desks now use the cataloged student-chair model, with both seats facing the chalkboard. All 99 Node and 75 Chrome tests passed, including a playthrough through Room 101 to the scheduled Room 102.

### 2026-11-24 — Refine the vaulted hall as a collegiate corridor

- Added pale, aged plaster above oak wainscoting, replaced the two corridor slabs with worn oak at the same finished floor height, and mounted a portrait and college noticeboard. Exposed stone marks the vault, arches, and thresholds.
- All 99 Node and 75 Chrome tests passed. Three timed runs visited Room 101 and finished in Room 102 within all four browser budgets. Startup used 15.93 MiB. [First-person comparison and benchmark](docs/historic-slice.md#collegiate-corridor-review)

### 2026-11-24 — Schedule Mathematics in Room 102

- Room 102 is now the default destination, so players can explore the historic Room 101 while the clock runs. The default-route regression verifies that visiting Room 101 keeps the game active and reaching Room 102 completes the run.
- All 98 Node and 74 Chrome tests passed. A Chrome playthrough explored Room 101 and finished in Room 102.

### 2026-11-24 — Finish the historic stair-to-classroom route

- Added textured stone stairs and walls, warm lanterns, and wooden signs along the vaulted route. Room 101 now has worn oak boards, timber beams, reused furniture, and a limewashed teaching wall. The brass-style classroom plaques draw their labels from room IDs.
- All 98 Node and 74 Chrome tests passed. Three timed runs finished in Room 101 and met all four browser budgets. Startup used 15.995 MiB of the 16 MiB budget. The first-person comparison is ready for visual acceptance. [Screenshots and benchmarks](docs/historic-slice.md)

### 2026-11-24 — Complete milestone 17

- The product owner accepted the historic architectural kit, including the vaulted hall, integrated masonry arches, and fitted oak doors. The final furniture and collision checks passed all 97 Node and 73 Chrome tests. [Roadmap](ROADMAP.md#17-asset-catalog-reproducible-model-pipeline-and-historic-architectural-kit)

### 2026-11-24 — Adjust the green hallway chair scale

- Enlarged the green hallway chair by 25% so it sits in better proportion to the console. Shifted it slightly away from the wall to fit the larger footprint while keeping the sign and walking route clear.
- All 97 Node and 73 Chrome tests passed. Checked the new proportions in first person and verified the fitted collision outline in V view.

### 2026-11-24 — Try the console and green chair in the vaulted hall

- Placed the imported hallway console and green chair along the first-floor wall, beside the stairs sign. Both have fitted colliders, with the center route and classroom thresholds clear.
- Corrected the chair source filename to `lfc_green_hallway_chair.glb`. The game loads two cataloged runtime copies with textures capped at 288 pixels, totaling about 0.79 MiB.
- All 97 Node and 73 Chrome tests passed. Three 1080p walkthroughs finished in Room 101 within the approved browser budgets. The startup download measured 15.96 MiB.

### 2026-11-24 — Fit oak leaves into pointed masonry openings

- Cut the same pointed profile through the three upstairs classroom openings and shaped their oak leaves from it. The existing E interaction, hinge poses, and room-arrival logic still apply. V shows the fitted collision sections. Rectangular doors remain supported.
- All 96 Node and 72 Chrome tests passed. Three 1080p runs met the browser budgets. Chrome also checked the closed fit from each side, both swing directions, and shared geometry after restart.

### 2026-11-24 — Rebuild the upstairs hall as a vaulted stone interior

- Replaced the flat first-floor corridor with two catalog-defined rib-vault bays, a pointed masonry portal at the stairs, deep classroom reveals, and worn flagstones. The corridor crown is about 6.5 units above the floor.
- All 95 Node and 71 Chrome tests passed. The existing Room 101 route met all four browser budgets in three 1080p runs. The kit documentation records the first-person views and comparison with the approved visual references.

### 2026-11-24 — Catalog classroom GLBs and add a historic starter kit

- Added level-data aliases for all six classroom GLBs, with the imported chair’s facing correction stored in the catalog. Added offline build commands and verified a byte-for-byte rebuild of the student chair.
- Added original limestone arches, oak doors and frames, and mullioned window samples to the upstairs benchmark route. Oak leaves use the existing door hinge and collision. Window frames are backed by the existing wall.
- All 95 Node and 71 Chrome tests passed. Three 1080p timed routes stayed within the approved browser budgets and finished in Room 101. The asset kit notes record screenshots and benchmark results.

### 2026-11-24 — Target Room 101 and prepare the historic school reference

- Mathematics now starts in Room 101. The route regression visits Rooms 003 and 102 before winning in Room 101. All 93 Node and 69 Chrome tests passed.
- Prepared a photographic reference sheet, an asset attribution register, and a desktop Chrome benchmark for the historic school. The product owner approved the reference direction, shortlist, benchmark route, and browser budgets.

### 2026-11-24 — Furnish Room 102 and correct imported chair facing

- Room 102 has two student desk-and-chair pairs, the teacher’s desk, a standing chalkboard, and wooden display shelves with seven decorative books. The two imported chairs in Room 003 now face their desks after the source model’s orientation change.
- The game uses six lighter GLB copies totaling 13.0 MiB. All 93 Node and 69 Chrome tests passed, including aisle clearance, collision view, model reuse across restart, and automatic arrival on the default timed route. Startup timing was measured on localhost.

### 2026-11-23 — Load original GLB desks and chairs in Room 003

- Added local Three.js r128 GLTFLoader and reused the furniture factory for two desks and two chairs. Model paths and rotations are configured in level JSON. Each model instance uses one fitted collision box shown in V view. Restart recreates the instances and wireframes while retaining shared model resources.
- All 92 Node and 68 Chrome tests passed. The Chrome walkthrough verified two model requests, shared resources across restart, the classroom aisles, and automatic arrival in both the furnished classroom and the default upstairs destination.

### 2026-11-23 — Prototype a visual style across both school floors

- Applied warm off-white walls and matte finishes, with teal ground-floor and ochre first-floor accents on the corridors, doors and plaques. Added stair and upper corridor lights and a whiteboard in Room 102. Floor names and room numbers continue to provide directions in text.
- All 90 Node and 67 Chrome regressions passed. The Chrome walkthrough verified signage on approach, visible stair treads, the collision view toggle, and timed arrival in Room 102.

### 2026-11-23 — Furnish Room 003 and its corridor

- Arranged eight desk-and-chair pairs in two rows, with a center aisle and a cross aisle. Added a teaching area at the far wall and grouped three lockers across from the corridor bench. Room 003 uses cool walls, warm furniture, and the existing soft shadows.
- All 90 Node and 67 Chrome tests passed. A Chrome walkthrough verified aisle clearance, solid and collision views, automatic arrival, the route to Room 102, and cleanup on restart. At 1000×600 with GPU readback, the test machine recorded median render times of 1.10 ms without shadows and 1.41 ms with shadows. The prototype uses basic geometry and flat materials.

### 2026-11-23 — Add configurable lighting and soft shadows

- Added level-defined lighting, three visible ceiling fixtures, and one 512-pixel soft shadow map for Room 003 and its corridor. Selected furniture, walls, doors, and floors participate in shadows. Collision view suspends shadow mapping and hides the fixtures.
- All 88 Node and 65 Chrome tests passed. Chrome confirmed visible door shadows in both positions, readable signs and stairs, resource disposal on restart, and the upstairs route. At 1000×600, median per-render time with GPU readback was 0.63 ms with shadows off and 0.77 ms with shadows on in the test session.

### 2026-11-23 — Add reusable school furniture

- Added student desks, student chairs, a teacher’s desk, a whiteboard, lockers, and benches as data-defined objects. The sample placements furnish Room 003 and the ground-floor corridor. Solid pieces use box colliders and appear in collision view. The whiteboard is decorative by default.
- All 86 Node and 63 Chrome tests passed. Chrome verified locker and desk collision, rotated debug bounds, resource disposal on restart, and the existing upstairs challenge route.

### 2026-11-23 — Close the rear wall of Room 003

- Sealed the old opening from Room 003 to the stair vestibule with a full-width wall. The public passage provides access to the stairs.
- All 83 Node and 60 Chrome tests passed. Chrome verified collision from both sides, the matching debug outline, and stair traversal through the public passage.

### 2026-11-23 — Set up the first complete class-navigation challenge

- The default schedule sends Mathematics to First-floor Room 102, with 60 seconds of active play from the existing ground-floor spawn. Ground Room 002 serves as an alternate test destination through the same schedule data.
- All 82 Node and 59 Chrome regression tests passed. Chrome visited a wrong room, won the default upstairs run, won the alternate ground-floor run, waited out the stock deadline, and verified reset. First-time wayfinding remains to be observed during playtesting.

### 2026-11-23 — Connect two playable floors

- Renumbered the ground-floor classrooms 001–003 and added Rooms 101–103 upstairs. Mathematics remains in the same physical room as Room 003. Floor and direction signs connect the numbered corridors to the public west passage and stairwell.
- Moved the existing twelve-tread flight and upper landing 2.5 world units along the stairwell to make room for a flat public approach. The upper landing opens into the new corridor. The rooms, signs, doors, and colliders come from level data.
- All 82 Node tests and 59 Chrome regression tests passed. Chrome verified all three upstairs destinations, the default ground-floor arrival, a wrong-floor visit, stair ascent and descent, both render modes, timeout, Retry, and sign visibility. First-time player comprehension remains to be verified in playtesting.

### 2026-11-23 — Fix the stuck loading screen

- Versioned the updated startup scripts and made the bootstrap show an error when a required component fails to load. Level data is revalidated on startup, and a stalled request times out after ten seconds.
- Included the existing Three.js r128 build and its license so the game and browser tests load it locally.
- All 79 Node tests and 57 Chrome tests passed. Chrome reproduced the loading hang with a blocked startup script, then verified the visible error, the level request timeout, and gameplay with the CDN blocked.

### 2026-11-23 — Establish discoverable room numbering

- Numbered the existing corridor from a fixed origin. Room 101 is east, Room 102 is west, and Room 103 is at the far end. Floor and direction signs show the routes from both ends. The Mathematics schedule follows its original physical classroom to Room 103.
- All 78 Node tests and 57 Chrome regression tests passed. Scripted Chrome routes verified Room 101 from the origin sign, Room 102 from the far-end sign, and Mathematics arrival in Room 103. First-time player comprehension remains to be verified during playtesting.

### 2026-11-23 — Extract game session and interface components

- Added `GameSession` as the owner of the run phase, schedule, and arrival result. It composes `SchoolClock` and applies the deadline before movement. `GameUI` owns the menus, options form, HUD, and result screens. `Game` coordinates rendering, browser input, and Pointer Lock.
- All 77 Node tests and 56 Chrome regression tests passed. New tests exercise session transitions and the UI contract independently. Chrome verified startup, all three room routes, pause and resume, Options and Restore Defaults, debug view, the full 60-second timeout, and Retry.

### 2026-11-23 — Add two numbered classrooms to the timed corridor

- Added Rooms 102 and 103 off the existing corridor. Level data defines the three rooms' signs, door associations, and arrival volumes. The nearest closed door opens with E, and the schedule selects which room completes the run.
- All 74 Node tests and 54 Chrome regression tests passed. Chrome verified the three signs in solid view, each room as a winning destination, the running clock after a wrong-room visit, and door reset. Tests also compared closed and open door panels and debug outlines with their colliders.

### 2026-11-23 — Add the accelerated school clock and deadline

- Corridor and Classroom starts at 08:00 and advances one school minute per active second. The schedule shows the current time and the class start time. Pause, loss of focus, and loss of pointer lock freeze the clock.
- Entering the scheduled classroom before class starts wins. At the deadline, **You’re Late!** ends the run and **Retry** restores the clock, spawn, and door. The starting time and speed are set in the level data.
- All 72 Node tests and 52 Chrome regression tests passed. Chrome verified automatic arrival, 08:10 after ten active seconds, pausing in Options, a full 60-second timeout, and retry. Deterministic tests covered the exact deadline and focus and visibility transitions.

### 2026-11-23 — Register classroom arrival at the doorway

- Corridor and Classroom now completes when the player fully enters the scheduled room. E opens the door. The classroom volume and door association come from level data, and the green destination marker has been removed.
- All 66 Node tests and 50 Chrome regression tests passed. A Chrome playthrough checked the closed door, partial threshold clearance, other floor heights, automatic Room 101 arrival, and restart. An alternate schedule verified that entering the wrong room leaves the objective active and the stairs traversable.

### 2026-11-22 — Add configurable controls and an Options screen

- Added Standard and Swapped keyboard layouts, independent keyboard and mouse look, adjustable keyboard camera speed and mouse sensitivity, inverted vertical mouse look, and optional left-click jumping. The Options screen is available before play and while paused. Changes save in the browser, and Restore Defaults resets all controls.
- Physical inputs map to gameplay actions before reaching Player. Keyboard and mouse look share the existing yaw and pitch model, with zero roll. Keyboard look starts at 120°/s and the existing mouse sensitivity is 1×.
- All 65 Node tests and 50 Chrome regression tests passed. A Chrome playthrough verified the Options screen, reload and restore, movement and camera controls in both layouts, Space and click jumping, the Room 101 route, and pause and restart.

### 2026-11-22 — Add the player schedule panel

- Added a **Next class** panel to Corridor and Classroom. The level data supplies the prototype entry, Mathematics in Room 101 at 09:00. The scheduled room drives the objective and arrival check. The start time is informational.
- All 58 Node tests and 46 Chrome regression tests passed. Tests verified updated configuration values, room matching, and panel visibility. A Chrome playthrough verified that the panel fits alongside the objective and view hint at desktop and 360-pixel widths, and that it works with movement, the door, arrival, pause, resume, and restart.

### 2026-11-22 — Fix the view toggle before start and while paused

- V previously required pointer lock. It now switches views in Corridor and Classroom before starting, during play, and while paused. The start and pause screens also have a button that switches views and redraws immediately.
- All 57 Node tests and 46 Chrome regression tests passed. A Chrome playthrough verified the shortcut and button on the start and pause screens and the shortcut during play.

### 2026-11-22 — Add solid rendering and collision debug view

- Corridor and Classroom now starts with opaque surfaces and basic lighting. The door, sign, stairs, and green arrival marker stand out in solid view.
- V switches between solid surfaces and wireframe collision outlines built from the same bounds. The view persists on restart. The Hallway and Physics Playground retain their wireframes.
- All 57 Node tests and 46 Chrome regression tests passed. A Chrome playthrough checked matching bounds in both views, the door, staircase ascent in solid view and descent in debug view, a jump on the landing, arrival, and reset.

### 2026-11-22 — Identify the classroom and record arrival

- Added prototype identifier Room 101 and a matching destination to Corridor and Classroom in `assets/levels.json`. `js/Level.js` renders the doorway label and checks room identity, horizontal bounds, and floor height. `js/Game.js` displays the named objective and records arrival with E.
- Updated the README, test documentation, and roadmap. All 54 Node tests and 44 Chrome regression tests passed. A Chrome playthrough verified the Room 101 objective, door interaction, arrival, and reset. Tests cover a mismatched room identifier and sign texture cleanup.

### 2026-11-22 — Complete one classroom objective

- Added a floor-level destination to Corridor and Classroom in `assets/levels.json`. `Level` draws a green marker and checks its footprint and floor height. `Game` displays the objective, keeps the door interaction available, and completes the run when E is pressed inside the marker.
- Updated the README, test documentation, and roadmap. All 53 Node tests and 43 Chrome regression tests passed. A Chrome playthrough verified opening the door, rejecting E outside the marker and on the upper landing, completing inside the marker, and resetting the objective and door with R.

### 2026-11-22 — Connect two floors by stairs

- Extended Corridor and Classroom in `assets/levels.json` with twelve treads, a stairwell, and an enclosed upper landing three world units above the classroom floor. The route uses the existing rendering and collision system.
- Updated the README, test documentation, and roadmap. All 51 Node and 42 Chrome regression tests passed. A Chrome playthrough verified opening the existing door, walking every tread in both directions while grounded, and stopping at the landing wall. Automated coverage checks head clearance and landing boundaries.

### 2026-11-22 — Add one interactive classroom door

- Added a data-defined door to Corridor and Classroom. `Level` keeps the panel and collider aligned as the door swings away from the player. `Game` shows the prompt in range, routes E to open it, and restores the closed state on restart.
- Updated the README, test documentation, and roadmap. All 48 Node tests and 39 Chrome regression tests passed. A Chrome playthrough verified both approaches, out-of-range input, traversal, reset, and matching panel and collider bounds in both states.

### 2026-11-22 — Add a level picker

- Added `/levels/` using `levels/index.html` and `js/level-picker.js`. It lists every level by name from `assets/levels.json` and opens the selected level through its existing URL.
- Added a picker link to the game screen and documented it in `README.md` and `ROADMAP.md`.
- All 47 Node tests passed, including future level entries and empty or unavailable data. Chrome verified all three level links, the return link, and the list at a narrow viewport.

### 2026-11-22 — Connect one corridor and one classroom

- Added the Corridor and Classroom development scene to `assets/levels.json` at `/?level=3`. A level doorway connects the two spaces, with the visible wireframe and collision using the existing box data. The default hallway and Physics Playground retain their level definitions.
- Documented the route in `README.md` and recorded the approved milestone as completed in `ROADMAP.md`.
- Updated the browser and Node test entry points and added doorway regressions in `tests/movement/`. All 45 Node tests and 38 Chrome regression tests passed. A Chrome playthrough verified the grounded round trip, collision beside the doorway, and R restoring spawn and view.

### 2026-11-22 — Physics Playground and stair movement

- Added the Physics Playground to `assets/levels.json` with a jump gap, three raised platforms, six stair treads, a low ceiling, and an elevated deck. `js/Game.js` selects it with `?level=2` and restarts the selected level. The original hallway remains the default with its existing definition and controls.
- Updated `js/Level.js` to draw each playground wireframe from the same box bounds used for collision. `js/Player.js` now clears short steps when grounded and follows nearby lower treads, subject to head clearance and the `maxStepHeight` setting in `assets/gameConfig.js`.
- Updated the project and test readmes and the runner, shared tests, and browser test page in `tests/movement/`. All 41 Node and 35 Chrome regression tests passed, including camera checks. A Chrome playthrough verified the gap jump, stair ascent and descent, elevated fall, restart, and matching rendered and collision bounds.
- The playground uses static axis-aligned boxes. Grounded stair motion follows each discrete tread height, and larger drops use gravity.

### 2026-11-22 — Unify first-person camera orientation

- Diagnosed two camera orientation paths in `js/Player.js`. Startup and restart used Three.js `lookAt()`, which could initialize pitch outside the mouse clamp. Chrome reproduced a pitch snap on the first horizontal-only mouse event after a vertical spawn. The stock hallway did not reproduce sideways roll during that check.
- Gave Player explicit yaw and pitch and one `YXZ` rotation method that applies zero roll. Startup targets, restart, and mouse look share the same clamp. WASD uses the same yaw to determine horizontal direction.
- Added the camera rule to `AGENTS.md` and documented the regression checks in `tests/README.md`. The Node and shared tests in `tests/movement/` check the world-space camera basis, including the horizontal right axis that keeps the horizon level.
- Passed 31 Node tests and 26 Chrome tests using Three.js. A pointer-locked Chrome session exercised horizontal turns while looking up and down, circular mouse input, multiple full turns, and restart. The horizon test also detected a deliberate rotation-order error in an isolated copy.

### 2026-11-22 — Player jumping and vertical collision

- Updated `js/Player.js` and `assets/gameConfig.js` with grounded jumps on Space, configurable gravity and jump height, and short physics steps that interleave vertical motion with camera-relative walking and wall sliding.
- Updated `js/Level.js` and `js/Wall.js` to find the first floor, ceiling, or platform face crossed in a vertical step. Optional solid platforms support landing, underside collision, and stepping off. The current level data and rendered geometry remain the same.
- Updated `js/Game.js` to route Space and stop accepting movement and mouse input on focus or pointer-lock loss. Pausing preserves vertical momentum for resume.
- Updated `README.md`, `tests/README.md`, and the Node and shared tests in `tests/movement/`. All 22 Node tests and 18 Chrome regression tests passed. A Chrome playthrough verified Space, landing, pointer lock, mouse look, pause and resume, wall collision, restart, and completion.
- Elevated platforms and ceiling impacts from high jumps are covered by test fixtures. The shipped hallway has a flat floor and no elevated platforms.

### 2026-11-22 — Repository cleanup and standardization

- Renamed `js/player.js` to `js/Player.js` and `js/wall.js` to `js/Wall.js` using intermediate Git moves. Moved `test/` to `tests/` and updated the game, browser test page, offline runner, and documentation references.
- Standardized JavaScript constants and names, HTML IDs and CSS selectors, and control-flow formatting. Removed the duplicate global config export and kept the existing startup path and class responsibilities.
- Added `AGENTS.md` as the shared development guide, pointed `CLAUDE.md` to it, and updated the project and test readmes.
- Passed all 14 Node tests and all 11 shared tests in Chrome. The playthrough verified controls, collisions, completion, and reset. Compared the rendered spawn, overlay styles, geometry, camera, and wall bounds with the baseline using a server that enforces exact filename casing.
- The game requires a desktop browser with WebGL, Pointer Lock, and access to the Three.js CDN.

### 2026-11-22 — Restore the minimal wireframe hallway

- Kept the verified `js/main.js` bootstrap and the single `Game` / `Player` / `Level` implementation. Moved camera creation and resizing into `js/player.js`. Updated `js/Game.js` to load level data before starting the renderer, and adjusted `index.html` and the on-screen instructions for the wireframe layout.
- Updated `js/Level.js`, `js/wall.js`, `assets/gameConfig.js`, and `assets/levels.json` to use the same hallway dimensions for the twelve outer edges and four invisible wall colliders. Restored the ten intended pillars and removed the rendered floor, grid, walls, and door. The existing classroom prompt still appears at the far end.
- Updated `README.md`, `test/README.md`, and the Node and shared tests in `test/movement/`. All 14 Node tests and all 11 Chrome regression tests passed. A separate Chrome playthrough verified the scene, mouse look, movement, pause, restart, wall collision, and completion.
- The starting level requires a desktop browser with WebGL, Pointer Lock, and access to the Three.js CDN.

### 2026-11-22 — First playable level

- Added `js/Game.js` and `js/Level.js` to complete the refactor. Updated `index.html` and `js/main.js` to use one startup path and load `js/player.js` with its exact filename.
- Updated `js/player.js` and `assets/gameConfig.js` to fix mouse look, frame-rate-dependent movement, braking, and camera height. Escape pauses the game, and Resume recaptures the mouse.
- Updated `js/wall.js` and `assets/levels.json` so the hallway walls match their collision geometry. Restart resets the player to spawn and disposes of the previous level's meshes.
- Added a classroom door and interaction prompt. Pressing E in range completes the level, and Play Again starts a fresh attempt.
- Updated `README.md`, `test/README.md`, and the three files under `test/movement/` to document the controls and test the production classes.
- Verified 11 Node tests and 10 Chrome regression tests. The Chrome playthrough also verified pointer lock, mouse look, Escape and Resume, wall collision, restart, completion, and Play Again.
- The game has one level and uses the Three.js CDN. It requires a desktop browser with WebGL and Pointer Lock support.

## [0.2.0] - 2026-11-22

### Added

- Game class (`js/Game.js`) for central application coordination
- Level class (`js/Level.js`) for level management and scene building
- Player class (`js/player.js`) for player movement and physics
- Wall class with improved collision detection (`js/wall.js`)
- Asynchronous level loading from assets/levels.json

### Changed

- Refactored main.js into a bootstrap file that initializes the Game object
- Implemented object-oriented architecture with clear separation of concerns
- Improved level loading to use JSON data instead of hardcoded values
- Enhanced Wall class to properly handle collision detection and rendering
- Centralized game logic in the Game class while delegating responsibilities to other classes

### Removed

- Duplicated physics code from main.js
- Hardcoded level geometry in main.js
- Global variables for movement state (now managed by Player)
- Redundant event listeners and input handling code

## [0.1.1] - 2026-11-20

### Added

- Level data structure in assets/levels.json including player starting position and look direction
- Frame-rate independent movement calculations
- Proper camera positioning based on level data

### Changed

- Refactored main.js to clean up scene creation and movement logic
- Normalized direction vectors for movement key combinations
- Optimized Three.js scene to use only 12 line segments for box edges
- Improved movement physics with proper delta time application
- Removed collision detection for middleWall that was blocking player movement

### Removed

- Unnecessary floor mesh and middleWall geometry
- Unused variables and code related to deleted elements

## [0.1.0] - 2026-11-20

### Added

- Initial HTML, CSS, and JavaScript project structure with `index.html`, `js/main.js`, `js/wall.js`, and `assets/gameConfig.js`.
- Movement test runner, browser test page, and documentation in `test/`. The initial movement tests used mock logic.
- Project documentation, development guidelines in `CLAUDE.md`, and this changelog.
