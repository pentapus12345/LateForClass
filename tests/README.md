# LateForClass tests

Run the offline suite from the repository root.

```bash
node tests/movement/run-tests.js
```

The runner loads the production scripts and uses browser and Three.js stand-ins. It verifies the game entry point, local Three.js dependency, script order and casing, startup errors, and the start, pause, and restart flow. It also tests jump input and clearing movement on focus or pointer-lock loss. A failed test exits with a nonzero status.

To run the shared cases with Three.js, start the local server from the [project README](../README.md), open <http://localhost:8090/tests/movement/>, and click **Run tests**. The shared tests cover camera-relative movement across frame rates, mouse look, gravity, grounded transitions, wall sliding, and ceiling and platform collisions. They also verify level geometry, cleanup, and classroom interaction range. Elevated-platform cases construct their own collision geometry.

The camera regressions check the world-space forward and right axes for independent yaw and pitch, a level horizon, pitch limits, repeated turns, and restoration of the configured spawn view. Run the browser suite to exercise these checks with Three.js.

The controls regressions exercise every direction in both layouts, keyboard turn speed across frame rates, independent look toggles, mouse sensitivity and inversion, and camera roll. The offline runner also checks saved settings across reloads, Restore Defaults, unavailable storage, and jump input in and out of gameplay.

The playground regressions check the level selector, gap jumping, stair ascent and descent, step limits, head clearance, ledge falls, and exact correspondence between the rendered box bounds and colliders. The game itself is available at `/?level=2`.

The classroom regressions cover door range and nearest-door selection, blocked movement while closed, traversal in both directions, and reset with R. They check that closed and open panels and debug outlines match their colliders, including doors mounted along the side walls. Open `/?level=3` to try the doors in the game.

The two-floor route tests check grounded ascent and descent across all twelve treads at two frame rates, head clearance, and collision with the landing boundaries.

The classroom objective tests check full doorway clearance, containment between the room's floor and ceiling, the room label, and automatic arrival in the scheduled room. Restart coverage checks that the door and objective reset and that the previous sign texture is disposed.

The schedule tests replace the configured class, room, and start time and verify the displayed values and objective. They also check panel visibility on pause, resume, completion, and restart. A wrong-room entry leaves the scheduled objective and clock active. Changing the scheduled room is enough to win through either side door.

The wayfinding regressions check the fixed room order on both floors, sign orientation and text, texture cleanup, and that signs remain visible in debug view without adding colliders. Traversal tests walk the public passage and staircase with all six doors closed. The default challenge test visits Ground Room 003 and First-floor Room 101, checks that the clock advances inside Room 101, and then wins in scheduled Room 102. Alternate schedule tests also cover Ground Room 002.

The furniture tests cover all six procedural types, position and rotation, shared resources, collision overrides, debug outlines, and disposal on restart. A movement test walks through a decorative whiteboard and verifies that enabling its collider blocks the same route. Both suites parse the classroom GLB geometry with r128 GLTFLoader, and the browser also decodes the textures. The tests check imported seating and collider bounds, books within the shelf compartments, the route into Room 102, and one model request per path across a restart.

The lighting tests check the default lights, level-defined fixtures and shadow settings, selected casting and receiving surfaces, collision debug mode, and resource disposal on restart.

The clock regressions check scaling across frame intervals, active time across focus and pointer-lock changes, the exact deadline, arrival before it, and result and clock reset on retry. The shared cases run against the same clock used by the game.

The session unit tests supply timestamps and room IDs without creating a scene or DOM. The UI contract test supplies screen state and checks DOM output and menu callbacks without running the game loop. The startup and playthrough regressions exercise the assembled components.

Visual foundation tests verify that the solid surfaces and debug outlines match the colliders, that V preserves camera position, and that the debug outline follows the door as it opens. Both views use the same physics.

## Connected-area lifecycle

Both runners execute the async A/B fixture using Three.js r128, the actual GLTFLoader and the optimized student chair. The two definitions use different relative paths for the same GLB. The tests check request sharing, stable identities, load races and failure recovery, seam movement in world coordinates, restoration of both door swings, shadow and fixture release, stable light IDs, and disposal of borrowed and area-owned resources. Chrome renders B into a WebGL context after unloading A. Node also exercises the assembled Game with a running school clock across a reload and a second area's activation.

For performance comparison, use the milestone-19 network settings, resolution, and three timed Room 102 runs. The benchmark and representative paired first-person views are recorded in the [architecture decision](../docs/connected-school-architecture.md#verification).

## Whole-school geometry audit

Run this after rebuilding GLBs or editing structural placements, stairs, area boundaries or portal mouths. Run the shared browser suite for changes that affect views through impossible doorways.

```bash
node scripts/audit-school.cjs > school-geometry-report.json
node --test tests/geometry/audit.test.cjs
```

The command uses the production manifest, GLTFLoader, World, Level and Player. It indexes triangles from generated GLBs and runtime surfaces in a two-metre grid. It checks overlapping co-facing patches within 1 mm, keeps adjacent edges and opposed faces out of the overlap report, and sweeps recorded Player routes at body height. It probes vertical support, standing clearance, both sides of ordinary streamed openings, the closed and both open door poses, and the receiving plane of each impossible doorway. The shared Chrome suite also renders all eight directed portal views with the production aperture renderer and verifies that a marker is visible just inside each receiving plane and clipped just outside it.

The JSON records world coordinates in metres, area and placement names, asset URLs where applicable, mesh and triangle identifiers, and camera `eye` and `target` coordinates in `school` or local `short-way` space. Set an inspection camera to `eye`, point it at `target` with +Y up, and render with the indicated space active. An archived replay can override the manifest and GLB files by basename. Files absent from the override directory resolve from the current checkout.

```bash
node scripts/audit-school.cjs --manifest /path/to/archived-school.json \
    --models /path/to/archived-models > archived-geometry-report.json
node scripts/audit-school.cjs --inject-phantom > phantom-control.json
```

- `failure` identifies a deterministic invariant violation. It exits nonzero, as do a failed source load or a failed sampled route.
- `high` identifies a visible or route-backed finding to inspect. `review` identifies a weaker geometric indication. These readings need visual judgment. The default report groups related samples and shows up to eight pose-backed advisories per check. Use `--all` to include the rest.
- Add confirmed intentional interfaces to [exemptions.json](geometry/exemptions.json) using `kind`, exact `sources` IDs, world-space `min` and `max` arrays, and a `reason` that explains the intended construction. Confirm that the report's match count covers the expected interface. An exemption applies within its bounds and cannot hide a deterministic failure. Use `--exemptions PATH` to review a proposed set separately.

The offline run loads all areas in its own process for cross-area comparisons. Its route evidence comes from the existing traversal scenarios with collision-bound body samples. Coverage of unwalked floor corners and fine trim is heuristic. Texture alpha and moment-to-moment streaming visibility are checked in the browser where relevant. The audit never rebuilds models or changes geometry.

## First Court blockout

The shared tests load the actual First Court manifest and its GLBs. They cross all three apertures at three offsets, on foot and mid-jump, reverse direction, check the lintels, open the lodge and classroom, climb and descend the lookout stair, and attempt to jump the court parapet. A Three.js ray from each overlook must hit the same cloister-owned tower before any opaque obstruction. Both runners also walk the complete loop in both directions, check the seven public plaques, both staff doors, and validate schedule eligibility. The Node integration cases check both classroom destinations, renumbering across all UI states and the onward sign, the timed and development URLs, the exact deadline and retry. [First-person walk](../docs/first-court-blockout.md)

The streaming cases exercise the shipped approach and retention regions over ten alternating loops. They check jumping reversals, door swing restoration, stable collider and object counts, one parse per shared model, stale-load cancellation and cleanup. The assembled Node game injects delayed and failed preparation to check the hold, clock, retry and deadline. Chrome also compares fixed-camera WebGL renders before and after unloading from six viewpoints. [Reference walkthroughs and measurements](../docs/milestone-20-new-school.md#8-streaming-stage-implementation-and-evidence)

## School day replay

Start `python3 scripts/serve.py 8090` at the repository root. Use Node 22+ with desktop Chrome installed. Set `CHROME` to the browser executable outside the standard macOS location. Each invocation uses a fresh temporary Chrome profile, 1920 × 1080 rendering and muted output. The runner finds the game through the DevTools protocol, reads positions and observed attendance, and sends browser mouse and key events. It never advances a lesson or sets a pose or time. Check the fifteen `ATTENDED` lines, fifteen `SEAT` prompts and the `REGISTER` line. Screenshots taken from positioned inspection cameras are separate visual fixtures.

```sh
node tests/replay/school-day.mjs day
node tests/replay/school-day.mjs library
node tests/replay/school-day.mjs fast
node tests/replay/school-day.mjs hesitant
node tests/replay/school-day.mjs profile
node --test tests/movement/*.test.mjs
```

The default URL is the root. `day` uses the gallery, the staff route and the full fifteen-lesson timetable. Use `RETRIES=1` to miss the Conduct and Records deadlines and verify both retried departures. Use `Q='?mode=day&experiment=changeover' node tests/replay/school-day.mjs control` for the original six via Library Court. `library`, `fast`, `curious` and `hesitant` stop at Latin. Set `BASE` for a different local server and `Q` for an explicit query string. For example, use `Q='?mode=practice&experiment=first-two-bells' node tests/replay/school-day.mjs fast` to test the immediate exit. Replace `fast` with `counterflow` to hold the Mathematics doorway, back through the pupils and turn around for Latin. In `profile`, the first of four traversals uses an empty profile. Three further navigations reuse the browser cache. Set `RUNS=1 COLD=1` for a separate cache-disabled pass. The profiler measures browser calls and frame intervals. GPU execution can outlast the JavaScript calls being measured.

The lower school and interruption checks use the same runtime. Set `STILLS` to an existing directory to save arrival, machinery and register views. The full `day` proof needs no query. The lower entries begin at genuine departure checkpoints and only award marks for lessons actually played.

```sh
node --test tests/movement/beyond.test.mjs tests/movement/absence.test.mjs
node tests/replay/school-day.mjs chooser
Q='?lesson=2' STRAIGHT=1 node tests/replay/school-day.mjs curious
Q='?lesson=8' DESK=1 NO_SLIP=1 PUBLIC=1 node tests/replay/school-day.mjs lower
Q='?lesson=9' TIMEOUT=1 node tests/replay/school-day.mjs lower
Q='?lesson=10' DETOURS=1 node tests/replay/school-day.mjs lower
Q='?lesson=12' EARLY=1 RETRY_CASE=1 node tests/replay/school-day.mjs recall
Q='?lesson=8' LOCKED=1 REPLY=arrows node tests/replay/school-day.mjs lower
Q='?lesson=13' LOCKED=1 SERVICE=1 REPLY=mouse node tests/replay/school-day.mjs lower
Q='?lesson=13' MIX=1 REPLAY_LEG=1 node tests/replay/school-day.mjs lower
KIT=3 TALLY=1 INTRO=1 MIX=1 node tests/replay/school-day.mjs day
node tests/replay/school-day.mjs attendance
node tests/replay/school-day.mjs late
node tests/replay/school-day.mjs shortcut
Q='?lesson=9' REPLAY_LEG=1 node tests/replay/school-day.mjs stairs
Q='?lesson=9' DETOURS=1 node tests/replay/school-day.mjs stairs
Q='?lesson=11' node tests/replay/school-day.mjs recover
Q='?lesson=12' node tests/replay/school-day.mjs recall
Q='?mode=explore' node tests/replay/school-day.mjs explore
SKIP=1 MEASURE=1 node tests/replay/school-day.mjs day
RUNS=2 node tests/replay/school-day.mjs profile
```

`attendance` waits until just before the bell, backs out and returns, pauses seated, changes browser focus, retries Latin and restarts. `late` waits into grace, then expires Latin. `shortcut` takes the atlas opening both ways. `stairs` uses washdown, the brake and the service stair. `DETOURS` adds a wrong turn at each new lesson. `recover` intentionally misses the moving transfer and takes the piston. `recall` retries after a call, pauses in the moving lift and rides in both directions. `explore` returns via the second crossing. `SKIP` sends Enter after registration. `MEASURE` enables separate instrumentation. Profile rows are median, 95th percentile and maximum for frame intervals in ms, calls, triangles, geometries and textures. `visits` records changes to the active area set.

`chooser` clicks all fifteen links, checks the active lesson, inventory, pocket timetable and initial story state, then opens the ordinary root again. `CHECKPOINT=1` tests R after walking. `TIMEOUT=1` waits out the bell and grace. `STRAIGHT` checks the gallery rail before trying IN and OUT. `DESK` starts with the library offices and a mistaken ledger request. `PUBLIC` returns without the staff stair. `PIKE` requests help with a load. `EARLY` takes a case before leaving Thermodynamics. `SERVICE` uses the porter during Anatomy and `MIX` checks local recovery with the wrong case. `READ` lines are observed exchange intervals and `WAIT` lines are explicit machinery waits within active travel. The register is authoritative for margins.

`LOCKED` walks against the staff door before obtaining the porter's permission, then tries it again after the exchange. Run it with `?lesson=8` or `?lesson=13` and `SERVICE`. `REPLY` selects the input method in dialogue. The default uses the number row. Combine `RETRY_CASE` and `EARLY` to retry Anatomy after carrying the case through the arch.

The day replay looks up at the parcel chute after calling the carrier. This is mouse input from the driver. Players choose where to look. The register check compares every replay link against the journeys taken. With `REPLAY_LEG=1` the driver also clicks the first earned row and starts the journey again with an empty register. Leave this option off for the full film.

Recording uses the live browser compositor and a parallel Web Audio stream from the game's master gain. Keep the game itself audible in the temporary profile. Chrome's muted output protects the development environment. Use a fresh directory for each recording and retain the original Opus file.

```sh
FRAMES=/tmp/school-day-capture node tests/replay/school-day.mjs day
cd /tmp/school-day-capture
ffmpeg -f concat -safe 0 -i frames.txt -itsoffset "$(cat offset.txt)" -i audio.webm \
  -vf fps=30 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart day.mp4
```

### Ground and sound checks

```sh
node --test tests/movement/*.test.mjs
node scripts/audit-school.cjs --ground-only
node scripts/audit-school.cjs
```

The ground check samples connected public floors at 10 cm intervals and returns a failure on a reachable unsupported edge. It stops at the two physical SHORT WAY mouths and the descending stairs. The route suite covers the actual local passage, stair flights and balcony jumps separately. Shared First Court tests probe the court faces every 5 cm, press walls, jump diagonally, reload both owners and reopen the gate route. The joinery test casts against the rendered trim. The component suite checks footstep offsets, airborne and landing state, acoustic gaps and cleanup. Use a recorded Chrome run to review the mix.

The additional replay modes `perimeter` and `listen` start at the ordinary Gatehouse title. The former captures the gate view when recording, walks into the original fall site, jumps diagonally and returns from the other end of the court. The latter stands in the Cloister for 24 seconds while logging ambient events and active voice counts.

## Clear the Clutter and Bell Tower

Start `python3 scripts/serve.py 8090` from the repository root. Use a different empty directory for each run. The replay opens a temporary headless Chrome profile with muted output. It steers the pupil with mouse and keyboard events. It reads positions and session state to choose inputs. The clock, doors, story and movement run in the game.

```bash
node tests/movement/run-tests.js
node --test tests/movement/*.test.mjs tests/geometry/audit.test.cjs tests/geometry/sign-survey.test.mjs
node tests/short-way/run-tests.js
node scripts/audit-school.cjs > /tmp/school-geometry.json
review=$(mktemp -d)
runner=tests/replay/school-day.mjs
STILLS="$review/day" SURVEY=1 KIT=3 TALLY=1 LOCKED=1 INTRO=1 MIX=1 REPLAY_LEG=1 node "$runner" day
STILLS="$review/public" SURVEY=1 LIBRARY=1 DESK=1 NO_SLIP=1 PUBLIC=1 node "$runner" day
STILLS="$review/wash" Q='?lesson=9' SURVEY=1 DETOURS=1 SERVICE=1 SKIP=1 node "$runner" stairs
STILLS="$review/early" Q='?lesson=12' EARLY=1 RETRY_CASE=1 SKIP=1 node "$runner" recall
STILLS="$review/return" Q='?lesson=7' node "$runner" lower
for fall in drop flight jump; do
    STILLS="$review/$fall" Q='?lesson=7' FALL="$fall" node "$runner" lower
done
STILLS="$review/stores" Q='?mode=explore' STORES=1 SURVEY=1 node "$runner" explore
STILLS="$review/chooser" node "$runner" chooser
node scripts/export-school-script.cjs "$review/day" "$review/public" "$review/wash" "$review/stores" > "$review/script.txt"
```

Use `WIDTH` and `HEIGHT` for smaller screens. `REPLY=arrows`, `REPLY=mouse`, `BACK=1`, `HELD=1` and `CANCEL=1` exercise conversation input. The watched day takes several minutes. Leave the machine free enough to avoid missing a landing under GPU load. Setting `FRAMES` to a new directory saves a timestamped frame list and the game's audio mix. Capture finishes before following any register link.

`SURVEY=1` writes JSON beside each screenshot. Each active text face has a source, parent area, ID, mounting surface and four transformed corners. IDs of fittings use construction order within their owner, so compare like revisions. The survey checks coplanar rectangles and duplicate faces, then samples a 5 × 3 grid within 15 m. It casts backwards up to 11 cm for support and towards the eye for visibility, using individual instance matrices. It ignores invisible geometry, faint transparent layers and the other side of a rendered portal. A closer sign obscuring part of a visible sign is reported separately from people or structures. Full occlusion leaves a zero visible count. A frame edge or partial obstruction calls for image inspection. These samples can miss narrow clips and cannot assess legibility, moving limbs or the meaning of the writing. Baked mesh lettering requires separate inspection. Keep the geometry audit separate.

The script exporter evaluates the live timetable, board remarks, hints and reply functions in Node. It takes optional survey directories for generated and moving signs. Its last section is an index of other copy with source lines and runtime placeholders. Regenerate the export for each review.

## The School Railway

Run the following from the checkout with the server on port 8090. Each Chrome run starts with the normal start button. Keep capture directories outside the served tree. The replay uses the DevTools protocol for mouse, keys, screenshots, observations and an audio tap. Playback is muted.

```sh
node --test tests/movement/beyond.test.mjs
runner=tests/replay/school-day.mjs
review=$(mktemp -d /tmp/railway.XXXXXX)
STILLS="$review/day" FRAMES="$review/day-video" KIT=3 TALLY=1 LOCKED=1 INTRO=1 MIX=1 node "$runner" day
Q='?lesson=14' STILLS="$review/ride" MEASURE=1 SURVEY=1 node "$runner" lower
Q='?lesson=14' STILLS="$review/detour" WIDTH=1280 HEIGHT=720 INTERCEPT=1 WRONG_STAIR=1 TROLLEY=1 SPLASH=1 SKIP=1 node "$runner" lower
Q='?lesson=14' REPEAT_RAIL=1 SKIP=1 node "$runner" lower
Q='?lesson=14' BAY=jump STRADDLE=1 RELOAD=1 SKIP=1 node "$runner" lower
Q='?lesson=14' BAY=miss SKIP=1 node "$runner" lower
Q='?lesson=14' RAMP=1 SKIP=1 node "$runner" lower
Q='?lesson=15' TROLLEY=1 SKIP=1 node "$runner" lower
```

`INTERCEPT` takes the next stop and the mail van. `REPEAT_RAIL` waits a full cycle and walks backwards from Coach 1 during departure. `STRADDLE` holds the gates and checks the timetable freezes the train. `WRONG_STAIR` uses both doors in both directions. `RELOAD` leaves and reloads the garden twice. `MEASURE` reports median, 95th percentile and maximum frame intervals in the two Hall cutaways, at the garden entrance and at the junction. `SURVEY` writes the projected lettering and host samples alongside the stills.
