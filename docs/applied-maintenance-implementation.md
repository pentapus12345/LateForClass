# Fifth class — Applied Maintenance

**Status:** Playable and awaiting owner gameplay review. The deadline is provisional.

[Play the five-class day](http://localhost:8090/?level=4&mode=day). After Cartography, the player starts in U2 at **14:45** with the Cartography door open. The bell for **Applied Maintenance** is **15:19**, giving **34 seconds** of active gameplay. The destination in the timetable and announcement is **Great Hall Utility Closet**. The sign on the door reads **UTILITY CLOSET**. The destination uses the canonical room ID `utility-closet`. Retry restores the Cartography checkpoint and the first four attendance records. Restart Day returns to Mathematics.

## Layout and implementation

- The intended approach comes down the Great Stair, through North Teaching and West Walk, and into the Great Hall opposite Room 31. Four direction boards point toward **GREAT HALL** without advertising the closet.
- From the West Walk arch the east wall presents **LONG WAY TO UTILITY CLOSET** on the left at `(76, 0, 31.65)` and **SHORT WAY** on the right at `(76, 0, 35)`. Book Passage remains an ordinary entrance. Both ordinary hall entrances and both SHORT WAY mouths now use open ashlar arches.
- SHORT WAY retains its seven-metre walkable length, reciprocal transforms, and north threshold `(72, 0, 44.5)`. The east and north cuts are 2.25 m wide with a 3.42 m crown. The passage still joins the same hall in both directions.
- LONG WAY uses the open ground east of the hall. From the east arch it turns south at X 85.1, branches at Z 24.175, then turns west at Z 18.575. The route measures about 35.8 m from the arch to the closet door. The six-metre equipment spur ends in the same service wing and adds distance if taken by mistake. Flagstones, ashlar, lanterns, and working clearances follow the existing hall kit. The closet contains a shelf, supply tubs, cleaning tools and pipework.
- The service passage and closet stream with the existing hall. The new soffit and arch collision bands match their fitted geometry. The shared SHORT WAY transform and renderer continue to handle the impossible link. SchoolDay accepts five lessons and uses the normal checkpoint, clock, arrival and retry paths.

## Route calibration

Headless Chrome measured held-key journeys with the normal Player, collisions, streaming and room-entry detection. The exploration probes began at the proposed Cartography checkpoint. Timing includes the route driver’s turns and door interaction.

| Journey | Elapsed | Moved | Cost versus direct |
| --- | ---: | ---: | ---: |
| Direct via LONG WAY | 26.18 s | 157.1 m | — |
| East SHORT WAY, recover from north mouth, then LONG WAY | 29.56 s | 177.2 m | 3.38 s |
| LONG WAY with an equipment-spur detour | 28.31 s | 169.7 m | 2.13 s |

The 34-second allowance leaves 7.82 seconds over the measured direct run and 4.44 seconds after the SHORT WAY mistake. That keeps a recovered mistake viable and leaves less time for reading, hesitation or another detour. The provisional value is authored in `assets/schools/first-court.json` for owner calibration. Route familiarity in the automated runs leaves unfamiliar-player timing unmeasured.

## Review captures

| View | Chrome evidence |
| --- | --- |
| Hall choices | [From the West Walk approach](references/applied-maintenance/approach-choices.jpg), [both signs and passages](references/applied-maintenance/choices-close.jpg) |
| Public arches | [West Walk](references/applied-maintenance/west-arch.jpg), [Book Passage](references/applied-maintenance/book-arch.jpg) |
| SHORT WAY | [North](references/applied-maintenance/north-arch.jpg), [east](references/applied-maintenance/east-arch.jpg), [north before](references/applied-maintenance/north-matched-before.jpg), [on](references/applied-maintenance/north-matched-on.jpg), [after](references/applied-maintenance/north-matched-after.jpg), [east before](references/applied-maintenance/east-matched-before.jpg), [on](references/applied-maintenance/east-matched-on.jpg), [after](references/applied-maintenance/east-matched-after.jpg) |
| Service wing | [Entrance passage](references/applied-maintenance/long-entrance.jpg), [branch](references/applied-maintenance/long-turn.jpg), [closet door](references/applied-maintenance/closet-door.jpg), [interior](references/applied-maintenance/utility-interior.jpg) |
| Campus signs | [Cartography landing](references/applied-maintenance/sign-gallery.jpg), [stair foot](references/applied-maintenance/sign-stair-foot.jpg), [North Teaching](references/applied-maintenance/sign-teaching.jpg), [West Walk](references/applied-maintenance/sign-west-walk.jpg) |
| School day | [Fifth announcement](references/applied-maintenance/maintenance-announcement.jpg), [all five attended](references/applied-maintenance/five-class-day-complete.jpg) |

## Runtime verification

- The full five-class Chrome playthrough verified the exact announcement and timetable text, a missed fifth bell, retry inside Cartography with the previous four classes attended, Utility Closet arrival, and Restart Day. The final timed fifth leg reached the closet in 25.95 active seconds. Both standalone Mathematics routes, standalone Latin and ordinary untimed exploration passed.
- The streamed exploration run opened no hall leaves. It crossed the open SHORT WAY arches six times in each direction, reversed at 25%, 50% and 75% from both ends, and exercised stationary and sideways input at the seams. It entered and left the closet, left via Book Passage, retired the hall through normal walking, and returned via Book Passage. Re-entry retained the closet door state and reused the hall GLB. Restart from inside SHORT WAY returned to reception. This run peaked at seven active areas and recorded zero loading holds. The isolated route-measurement probes each observed one initial loading hold after placing the player in Cartography. The full school-day fifth leg had zero holds.
- The streaming survey initially identified 27 positions with newly exposed scenery. Residency now covers the affected slices of the south side of the Great Hall, the service entrance reveal and the East Range views. The repeat survey found zero uncovered positions across 1,945 sampled locations. The sign audit checks backing, door sweep, mounting and arrow direction.
- The shared suites passed **147 Node** and **118 Chrome** tests. The standalone SHORT WAY fixture passed six Node tests and four Chrome groups, including 40 crossings.
- At 1440 × 900 on the test Mac, the open-arch traversal trace measured **17.98 ms maximum**, 17.37 ms p95 and 16.66 ms median across 1,549 presented-frame intervals. Submission time peaked at 13.6 ms with a median of 1.90 ms. The view used up to five total render passes and hit no recursion cutoff.
- The exact day and exploration boot URLs each transferred **8,680,724 bytes** cold and **1,235 bytes** warm. That adds **8,124 bytes** to the Gate C cold transfer. Both cold samples reached readiness in about 3.2 s and the cached samples in about 0.3 s. The rebuilt Great Hall GLB is about 536 KB and stays off the startup path. The existing cold-start budget remains exceeded.

At 1440 × 900, the open-arch Chrome trace recorded 1,549 presentation intervals. The median was 16.66 ms, p95 was 17.37 ms, and the worst was 17.98 ms. Active portal frames used up to five total render passes and never reached the recursion cutoff. The reduced-resolution portal views can show minor edge aliasing at grazing angles. The timing is provisional pending owner play and unfamiliar-player calibration.
