# LateForClass

LateForClass is a first-person browser game written in JavaScript, HTML, and CSS with Three.js r128. The school day now runs for fifteen lessons, including The School Railway. Find your classroom, take your place and make the next bell.

## Run locally

From the repository root, start the local Python 3 server. It compresses models and revalidates files on every visit so edits appear on reload.

```bash
python3 scripts/serve.py 8090
```

Open <http://localhost:8090/> in a desktop browser and click **Begin School Day**. Follow the signs to S-001 and press **E** to open the door. Enter Mathematics to stop the travel clock. Walk to the brass card and press **E** to sit. **Enter** skips a registered lesson. When the bell goes, watch what the pupil with the satchel does. Library Court still leads to Latin. The browser needs WebGL and Pointer Lock. The game includes Three.js r128 and runs directly from source. [Three.js license](assets/vendor/three-r128/LICENSE)

Open the [level picker](http://localhost:8090/levels/) or click **Choose a level** from the game screen to test any lesson. **Begin at a lesson** starts the selected journey at its departure point with a fresh clock and continues through the day. Only journeys you play earn marks. Names and bells come from `DAY_REGISTER` in `js/SchoolDay.js`. The separate practice list includes the older levels from `assets/levels.json`.

Share the main game URL to send players straight to the school day. The First Court bookmark `/?level=4` opens the same campaign. The level picker also links to the [standalone Mathematics challenge](http://localhost:8090/?level=4&challenge=mathematics). Use [Explore First Court](http://localhost:8090/?level=4&mode=explore) to visit the school at your own pace.

## The live school day

The plain root `/` always runs the latest playable school day. It includes the Great Changeover after Mathematics, SHORT WAY in the Great Hall, the Bell Tower, Institutional Conduct and Records & Corrections. The Catalogue Room leads to Distribution, the boiler house and Natural Sciences. The railway carries the last two lessons on to the Greenhouse. Keep the same entry point for sharing and development. Only explicit links select a specific old level or test. The game saves controls and audio preferences independently of the chosen level.

For development, revalidate entry HTML and scripts, including nested imports, on the host. Static servers such as `python3 -m http.server 8090` can still run the game. Use [the browser replay](tests/README.md#school-day-replay) to check the actual root after changes.

| Purpose | Link |
| --- | --- |
| Latest day | [Begin School Day](http://localhost:8090/) |
| Choose a journey | [All fifteen departures](http://localhost:8090/levels/) |
| Live gallery | [Latin](http://localhost:8090/?lesson=2) |
| From C-104 | [Records & Corrections](http://localhost:8090/?lesson=8) |
| From the Catalogue Room | [Personal Hygiene](http://localhost:8090/?lesson=9) |
| From the Gatehouse after tea | [Comparative Anatomy](http://localhost:8090/?lesson=13) |
| From Natural Sciences | [Transport Geography](http://localhost:8090/?lesson=14) |
| From the train | [Botany](http://localhost:8090/?lesson=15) |
| Current changeover from S-001 | [Practice](http://localhost:8090/?mode=practice&experiment=first-two-bells) |
| Original changeover for comparison | [Day](http://localhost:8090/?mode=day&experiment=changeover) or [practice](http://localhost:8090/?mode=practice&experiment=changeover) |
| Other trials | [Audition](http://localhost:8090/?mode=explore&experiment=audition), [Conduct](http://localhost:8090/?mode=day&experiment=conduct), [Paper Trail](http://localhost:8090/?mode=practice&experiment=paper-trail) |

### Playing beyond the Bell Tower

After Campanology, continue from the Bell Chamber. Check the Hall Pass and find C-104. Look at the margin during Institutional Conduct. During Records & Corrections, someone must certify the original entry before the registrar at L-002 can amend the record. The shorter L-001 countersignature exercise is still available in standalone Paper Trail practice.

From L-002, look for Distribution. Watch the load markings and the machines. Walking routes are available throughout. Leave Thermodynamics by the oak arch and check your timetable again. After Anatomy, check the timetable for your coach. You can move between classes on the train. The register after Botany links to each completed journey.

Use **E** to talk or inspect something nearby. Select a reply by number, mouse, or ↑/↓ and Enter. **Esc** leaves. **T** opens your timetable, pockets, notes and optional hints. Conversations and reading pause travel and machinery. **R** returns you to the last dismissal with the belongings you had then. You keep what you learned. Restart Day clears the notebook and returns to Mathematics.

Travel runs at 20 school seconds per real second. The countdown shows real time. The bell starts ten seconds of grace. A late mark counts, expiry offers a retry. Sound starts with the first user gesture. Options lets you adjust volume or mute the game. See [sound credits and rebuild instructions](assets/audio/README.md) and the [fifteen-class timetable](ROADMAP.md).

## Controls and options

Choose **Options** on the start or pause screen. The Standard layout uses WASD to move and the arrow keys to look. The Swapped layout reverses those roles. The Keyboard and Mouse sections let you turn each look input on or off, adjust camera speed and mouse sensitivity, invert vertical mouse look, and optionally jump with a left click.

Changes apply when you play and are saved in this browser. **Back** returns to the menu, and **Restore Defaults** resets both sections. The default keyboard camera speed is 120°/s and mouse sensitivity is 1×.

| Input | Action |
| --- | --- |
| T | Open or close the pocket timetable |
| WASD | Move relative to the camera |
| Mouse or arrow keys | Look around |
| Space | Jump from the ground or a platform |
| Enter | Skip a registered lesson |
| E | Talk, inspect, take a place, use machinery or doors, handle documents or confirm the Hallway objective |
| Escape | Pause and release the mouse. Click Resume to continue. |
| R | Retry the current journey before check-in, or restart a standalone level |

Choose **Play Again** on the completion screen to return to the starting position.

## Physics Playground

Open <http://localhost:8090/?level=2> to load the development level. The blue decks mark the gap to jump across. On the far side, try the purple platforms, the amber staircase and elevated deck, and the red low ceiling. Press **R** to restart after a fall into the pit. Open [Hallway](http://localhost:8090/?level=1) for the original wireframe level.

## Corridor and Classroom

Open <http://localhost:8090/?level=3> and check the schedule. Rooms **001–003** are on the ground floor and **101–103** are upstairs. The default challenge is **Mathematics in Room 102**. You can explore Room 101 while the clock runs. Follow the signed passage beside Room 003 to the public staircase. Match the scheduled room number to its door plaque, press **E** to open the door, and walk through it. Press **R** or select **Play Again** to restore the starting position and close every door.

The public stairs, vaulted hall, and Room 101 showcase the historic-school finishes. [First-person screenshots and browser measurements](docs/historic-slice.md)

Look into the quadrangle from the corridor window near Room 103 or from inside Room 101. [Courtyard views](docs/courtyard-window-review.md)

The **Next class** panel shows the current school time and the scheduled class, room, and start time. The prototype starts at **08:00** and class begins at **09:00**. At 60× speed, that's 60 seconds of active play. Pause, loss of focus, or loss of pointer lock stops the clock. Enter your scheduled room before 09:00 to win. At 09:00 the game shows **You’re Late!** and **Retry**. **Retry**, **Play Again**, and **R** all restore the starting time.

The level's `schedule` entry in `assets/levels.json` supplies `className`, `roomId`, and the class `startTime`. Its `clock` entry supplies the initial `startTime` and a positive `timeScale` (60× by default). Both times use 24-hour `HH:MM` on the same school day, with the clock starting at or before class time. Change `schedule.roomId` to choose any room from `classrooms`, such as `002` for the alternate ground-floor route. Each room defines its ID, sign placement and rotation, and three-dimensional `bounds`. Entries in `doors` link to those IDs through `roomId`. An X-facing door uses `axis: "x"`. The room's floors, walls, and ceilings use the existing `platforms` geometry.

The level's `signs` entries place floor and direction signs. The approved two-floor map is in the [roadmap](ROADMAP.md#105-multi-floor-school-prototype).

Room 003 and the ground-floor corridor contain sample furniture. Each `environmentObjects` entry selects a `type` and an `x`, `y`, and `z` placement. Optional `rotationY` is in degrees around world-up Y, `color` overrides colors on procedural furniture, and `collidable` controls whether the object blocks movement. The whiteboard is decorative by default.

Set `asset` to a name from the level's `modelCatalog` to use an imported visual. A placement can also specify a GLB path relative to `assets/levels.json` with `model`. The bundled r128 GLTFLoader reads each distinct path at startup. Imported models keep their authored materials and horizontal origin, with the lowest point aligned to placement `y` (default 0). Each solid model gets one world-aligned box enclosing its rotated geometry. Press **V** to see the collider. Restart rebuilds the instances and outlines and retains the shared geometries and materials.

The six classroom GLBs retain the source geometry and materials with textures reduced to a maximum edge of 1024 pixels. The shelf copy uses seven books arranged to fit between its dividers. The imported chair's facing correction is set in the catalog. The first-floor hall uses two reusable rib-vault bays, textured masonry, flagstones, and a pointed stair portal. The existing oak leaves swing within deeper classroom reveals. See the [historic asset kit](docs/historic-asset-kit.md) for placement conventions and offline build commands.

The level’s `lighting` entry holds `lights` and visible ceiling `fixtures`. Light types are `ambient`, `hemisphere`, `directional`, `point`, and `spot`. Directional and spot lights can specify `position` and `target`. Add a `shadow` configuration to an eligible source, then use `castShadow` and `receiveShadow` on platform, door, and furniture entries to select the surfaces involved. Room 003 uses one 512-pixel soft shadow map. Collision view hides the fixtures and suspends shadow mapping.

Corridor and Classroom opens in solid view. Press **V** to switch between solid surfaces and wireframe collision outlines. You can also use the view button on the start and pause screens. The selected view stays active when you restart.

## Player physics

Y is vertical and X/Z are horizontal. The player position tracks the feet, and the camera stays at eye height above them. Movement follows camera yaw, and camera pitch leaves walking speed unchanged.

`assets/gameConfig.js` sets gravity to 9.8 world units per second squared and jump height to 1 world unit in open space. Its `maxStepHeight` of 0.35 world units limits automatic step-ups and ground following when stepping down. The player uses short time steps for wall sliding and checks the full vertical travel in each step for floors, ceilings, and platform faces.

Level definitions can include an optional `platforms` array of solid boxes. Each box uses `x` and `z` for its center, `y` for its bottom, and `width`, `height`, and `depth` for its size. Visible wireframes use those same collision bounds. The playground uses these boxes for its enclosure and each individual feature.

## Project layout

- [index.html](index.html) defines the game interface and loads the scripts in dependency order.
- [js/main.js](js/main.js) starts `Game` and its interface with the shared settings in [assets/gameConfig.js](assets/gameConfig.js).
- [js/controls.js](js/controls.js) defines the key layouts, control defaults, and browser storage.
- [Game](js/Game.js) loads the level and coordinates rendering, browser input, Pointer Lock, and the game loop.
- [GameSession](js/GameSession.js) owns the schedule, run phase, and arrival result. It uses [SchoolClock](js/SchoolClock.js) to track active school time and checks the deadline before movement.
- [GameUI](js/GameUI.js) renders the session, HUD, and menus and forwards menu actions to `Game`.
- [Player](js/Player.js) owns movement, physics, and the camera. It asks `World` about active geometry and handles collision response.
- [SchoolDefinition](js/SchoolDefinition.js) adapts each selectable level into one area and registers stable room and area identities.
- [World](js/World.js) coordinates loading, activation, unloading, door state and spatial queries across active areas. Each [Level](js/Level.js) builds and clears one area's geometry and uses [Wall](js/Wall.js) for collision.
- [ModelCache](js/ModelCache.js) shares pending GLB requests and loaded templates across areas and releases them on world teardown. [Ownership and lifecycle](docs/connected-school-architecture.md)
- [LightingManager](js/LightingManager.js) registers school-wide illumination and releases each area’s lights, shadow maps and fixtures independently.
- [EnvironmentObjectFactory](js/EnvironmentObjectFactory.js) instantiates GLB templates and builds furniture and collision boxes from level placements. Procedural resources are shared within a build. Imported resources stay shared across restarts.
- [tests/](tests/README.md) contains the offline test runner and the browser test page. [AGENTS.md](AGENTS.md) documents the development workflow.
- Run the [whole-school geometry audit](tests/README.md#whole-school-geometry-audit) after rebuilding an architectural model or changing a corridor, stair, streamed boundary or portal.

## Tests

```bash
node tests/movement/run-tests.js
```

With the local server running, open <http://localhost:8090/tests/movement/> to run the shared test cases with Three.js in the browser.
