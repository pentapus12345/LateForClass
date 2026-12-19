# LateForClass • Beyond the Bell
## One continuous twelve-lesson day

**Local Codex · GPT-6.3 Astra · Extra High reasoning**

Execute this whole assignment in the current LateForClass checkout. Implement, play, critique, repair and replay. Make the changes in the actual game. The first thing Jeremy opens in the morning is http://localhost:8090/ and Begin School Day. Everything below belongs on that path. Preserve the world he already knows and take it somewhere he could never have predicted.

The creative test is simple. After finishing a leg, does the player want to know what is behind the next door? On a second attempt, do they have a cleverer plan? Make both answers yes.

## Mandate and working method

- Read local AGENTS.md, VISION.md, current CHANGELOG.md, ROADMAP.md, docs/absurdity-and-impossible-geography.md, the existing replay and the runtime they describe. Inspect the working tree and current branch. Commit 700675b is historical context for the first eight lessons. Work from current files, including uncommitted changes. Take a local recovery snapshot of files you will change, including untracked sources, outside the served tree. No commits, pushes, resets, deletion of user work or publication.
- This brief replaces older creative instructions to stop after a visual prototype, preserve a shorter default day, require sign-off between jobs or hide playable work in an experiment. Continue across all sections. Use judgement on implementation details. Keep explicit test entrances useful, with a single shared implementation. No saved level selection, fallback flag or stale manifest may silently launch an older game at /.
- Use the project's local server and tools. Reuse its code, editable art and audio. Allow substantial targeted refactoring. Avoid spending the run on an engine migration, general crowd simulation, unrelated warnings or a new menu. No paid services, accounts or unlicensed assets. Retain editable originals, reproducible builds and provenance. Keep development speakers muted while capturing the real game mix. Preserve player sound settings.
- Create a dated Beyond-the-Bell review directory on the Desktop outside the game. Keep a short STATUS.md there with baseline, changed systems, current playable state, exact next action and test commands. Update it at working milestones. Resume from it after interruption, verifying against source. Do not use the report as a substitute for implementation.
- Establish the real baseline from / before editing. Save the old timetable, eight route times, representative captures, first-use stalls and startup bytes where measurable. Use the existing replay. Avoid turning baseline collection into a blocker. Keep all tests that prove intended behaviour and update obsolete eight-class assumptions explicitly.

## Delivery order

1. Build a complete playable example from the Mathematics doorway through attendance, seating, departure, Great Changeover and Latin. Prove the clock, retry and skipping behaviour here.
2. Establish continuous progression through the existing eight, then connect the new wing from the Catalogue Room through four physically reachable teaching locations. Get the whole route running early. Replace all temporary geometry and placeholder interactions before declaring completion.
3. Implement the waterworks, laundry carrier, freight lift and impossible return. Make each work in normal first-person play. Integrate them into the journey, then finish the differentiated arrivals, art, sound and route choices across all twelve.
4. Play through the whole day. Critique the weakest stretches, materially improve them, then repeat with the final assets. Do not stop after any numbered milestone. If a particular method fails, simplify that method, keep the experience and continue independent work.

## A. Make arrival worth running for

At your first Mathematics arrival the room is already occupied. Chalk stops halfway through a diagram. A teacher turns, checks the wall clock, then meets your gaze. A few pupils look round in a ripple. One slides a satchel off the empty seat. You know where you belong before a prompt appears.

**Make it happen in the world.** Reuse and extend the best rigged cast. Seat pupils with actual bent hips and knees, hands at desk height, eyes aimed at plausible targets and feet grounded. Compose convincing groups at the entrance. Target 12–20 pupils in principal classrooms where space permits. Use smaller seminars, standing practicals or an adjoining audience for cramped rooms. Keep the Utility Closet recognisably tiny. Never wedge twenty bodies in a cupboard. Vary posture, attention, reading, writing and fidgeting. Teachers need distinct adult silhouettes, subject-specific actions and readable reactions. Avoid simultaneous swivels, fixed grins, identical books and endless head tracking.

**Attendance and seating**

- Opening the door reveals the scene. Legitimately crossing the correct attendance boundary with required documents secures the player's time immediately. Use the existing deadline convention consistently. Looking through a portal, triggering the wrong room or opening the door from outside earns nothing. Prevent duplicate awards, including backing out and returning.
- Replace the routine success overlay and Go to next class click with a short, interactive arrival. Keep free look and player control. Attendance freezes deadline pressure. Walk to the conspicuous vacant place and use E to sit, or take a marked standing position at a practical. Show a small contextual hint only if necessary. Offer an immediate keyboard skip once checked in. Someone choosing to look around must not time out or be stranded by a blocked seat.
- Ease to a seated eye height without camera spins. Show the hands of the clock advancing, a change on the board and the pupils settling or packing up. Use a short dissolve where needed. Aim for 4–8 seconds of authored action after taking the place, shorter on repeat. Respect reduced motion. An ordinary skip and the full sequence must yield identical departure state. Avoid accidental skipping from the same held key that opened the door.
- At dismissal return control at a believable walkable position inside that room. The next travel clock starts only when controls are usable and exits are loaded. Give a clear view towards the next objective. One bell only. Coordinate the Mathematics departure with the existing shutter and pupils. A pupil who exits with the player must not also sit at a desk. Keep the same collision, portal and streaming rules during every transition.
- Pause, lost focus, retry and restart must remain safe in every phase. Retry the current leg from the last departure with its proper documents and machinery. Never force a repeat of an attended lesson or an entire day for a missed jump.

**Give each subject a recognisable beat.** Write a small, varied bank of dry reactions per teacher, selected by arrival margin and prior encounters. Use gesture, board work and brief readable subtitles. Use spoken lines only if convincing. No robotic narration. Lateness can be funny without adding a punishment system.

| Lesson | What the player sees on entry |
|---|---|
| 1 Mathematics | Chalk stops. The teacher checks the clock. A satchel moves. |
| 2 Latin | Recitation breaks off at different times. The pupil from the shutter is already finding a place if their route allowed it. |
| 3 English Composition | A pupil reads an essay entitled “The Shortest Way”. The teacher quietly turns over the page. |
| 4 Cartography | A wall map omits the room you are standing in. The teacher adds it in pencil. |
| 5 Applied Maintenance | The teacher works inside the Utility Closet. The class takes notes from outside. Keep the threshold clear. |
| 6 Campanology | Ear defenders go on just before a restrained bell strike. The teacher continues conducting the decay. |
| 7 Institutional Conduct | The teacher inspects your pass and straightens an already straight rule book. Preserve the actual prefect inspection. |
| 8 Records & Corrections | The countersigned slip is filed under “Pending”. A drawer opens to reveal the next timetable and the service route. |
| 9 Personal Hygiene | Pupils take immaculate notes facing a blackboard above the basins. The teacher wipes it with a hand dryer. |
| 10 Hydrodynamics | A pressure gauge is used as a pointer. Everyone raises their notebooks just before the demonstration sprays the floor. |
| 11 Textile Management | The professor reaches out without looking and takes a folded shirt from a passing carrier. |
| 12 Thermodynamics | The tweed-clad professor pours tea from a tiny tap on an immense boiler. The class calmly applauds. |

Preserve existing room IDs and prerequisites. Where a specific animation proves infeasible, author an equally readable physical beat. No twelve copies of the same room with changed nameplates.

## B. Pacing and consequences

Use one simulation clock. Prototype 20 school seconds per real second during travel. Present coherent school times with a readable real-time countdown. Retain the 08:15 start. Author one timetable shared by the display, clock, triggers, replay and retry. Use these initial values, then tune against actual runs. The last column is real seconds at 20×.

| # | Subject | Depart | Due | Allowance |
|---|---|---|---|---:|
| 1 | Mathematics | 08:15 | 08:35 | 60 |
| 2 | Latin | 09:00 | 09:15 | 45 |
| 3 | English Composition | 09:40 | 10:00 | 60 |
| 4 | Cartography | 10:25 | 11:05 | 120 |
| 5 | Applied Maintenance | 11:30 | 11:50 | 60 |
| 6 | Campanology | 12:15 | 12:50 | 105 |
| 7 | Institutional Conduct | 13:15 | 13:50 | 105 |
| 8 | Records & Corrections | 14:15 | 14:55 | 120 |
| 9 | Personal Hygiene | 15:20 | 15:55 | 105 |
| 10 | Hydrodynamics | 16:20 | 17:05 | 135 |
| 11 | Textile Management | 17:30 | 18:25 | 165 |
| 12 | Thermodynamics | 18:50 | 19:50 | 180 |

- Keep mechanisms, footsteps, character movement and changeover choreography in active real seconds. Audit hard-coded 60× assumptions, scheduled shutters, subtitles, audio and old retry fixtures. Avoid tripling the wait for a door or slowing a lift. Pause and loading stalls cannot consume travel time. Advance classroom time independently to the next fixed departure.
- Keep tension. Run a direct route, a plausible hesitant route with a wrong turn and a recovered mistake on each new leg. Allow time to read a clue and recover once. Shorten empty stretches or tighten allowances where a first visit is routinely trivial. Avoid padding with slow doors or idle rides. Preserve a short, satisfying sprint between larger challenges.
- Try a 10-real-second grace period after the bell. Show LATE clearly, allow a sheepish entry and a teacher reaction, and record the mark. Beyond grace offer immediate leg retry. Mark a timely arrival even if its reaction animation finishes late. Final results distinguish on time, late and retried without double counting. No detention loop. On the last lesson skip or finish the classroom scene before final results.

## C. Build the school beneath the school

Create a connected lower school with working circulation, cross-links, service stairs, sightlines into later spaces and a physical return to a known landmark. Use the existing world and room registry, streamed areas and portal architecture. Keep current navigation legible. Give each new lesson a stable room identity, timetable listing, door plaque, local directions, attendance volume, furnished teaching area and believable neighbours. A player in Explore should be able to find and operate the new spaces without a hidden campaign trigger.

**The big reveal.** The filing room after lesson eight overlooks a two-storey linen sorting hall, far too big to fit below the library. A mountain of folded uniform shirts passes below the window. Across the void a line of pupils disappears behind a door labelled PERSONAL HYGIENE. High above them is the unmistakable Great Hall clock. Later, you will travel across this exact view. Let the player see a solution before needing it.

### 9 • Personal Hygiene — “Temporary teaching accommodation since 1894”

From L-002, follow the new distribution counter to a descending staff passage. Give the player an early choice between the signposted stairs and a short cut over a stationary linen trolley onto a low sorting platform. Teach the jump in safety. A miss leaves them on the public route. Show another pupil taking the shortcut when feasible. Reunite both paths at blue-and-white tiles, high cisterns, scratched brass fittings and a very ordinary attendance plaque.

The lavatory has been set up as a fully clothed, coeducational seminar in the dry washbasin area. All cubicles closed. No bathing or undressing. Make the architecture and straight-faced lesson the joke. The professor's board contains a simple pipe diagram that foreshadows the next route. On departure the diagram is still available at the junction.

### 10 • Hydrodynamics — “Please leave the water as you found it”

Show the classroom across a drained shower hall through ribbed glass. A maintenance bridge is raised. Two colour-and-symbol coded pipe runs lead from a brass selector to a counterweight tank and a washdown manifold. Operating the selector routes pressure. Pulling the lever visibly moves the corresponding equipment. The correct combination lowers the bridge. The other starts a brief shower over an empty test bay, spins a gauge and exposes a service path. Let an observant player take that route too. Never require brute-forcing unlabelled switches.

Teach a simple rule through connected pipes, moving needles, mechanical sounds and line of sight. Let the player see the consequence from the control. Supply a pressure reset on both sides, prevent trapping, and make reverse travel work. A sign on the far side reads “WET FLOOR — THEORY ONLY”. This is an engineering practical with everyone fully dressed.

### 11 • Textile Management — “Pupils must travel separately from linen”

Deliver the standout traversal sequence. The destination is a glazed classroom suspended above the sorting floor seen after lesson eight. Vast moving laundry carriers, rollers, fabric, floor numbers and pools of industrial light make the route legible. Let the player observe a complete machine cycle during the approach. Use short cycles, generous surfaces and predictable motion.

1. A floor switch calls a broad loading deck. Step aboard without jumping and learn that the platform carries you.
2. A lever diverts the next carrier from dispatch to teaching. An overhead destination board and physical points change together. The wrong route drops you at a useful return walkway with an obvious second control.
3. A low, clearly framed transfer gives jump a real purpose. Make the landing readable from first-person eye height. A confident player can jump from a moving carrier to a fixed catwalk and cut across the hall. A lower recovery belt catches misses and carries you to a stair. Recovery should cost seconds and keep you moving.
4. Provide a slower accessible route using a stop control and docked carrier. It still requires understanding the apparatus. No mandatory pixel-perfect platforming. A perfect shortcut should save meaningful time.

From the catwalk, see the Catalogue Room window. For an extra impossible detail, let a parcel posted at the lower station emerge high above before the belt could possibly reach it. Never take control of the camera to point this out.

### 12 • Thermodynamics — “Ground floor, below basement level three”

Combine everything. Power an antique goods lift by diverting steam at a familiar selector, call it from a physical landing button, open its concertina gate and choose a destination. The cage really travels. The player can move and look out during the ride. A brass indicator advances with the landings. A separate stair wraps around the shaft and offers a viable slower route. Provide controls from both sides, prevent gate crushing and ensure a missed lift is promptly recoverable.

On the downward journey, pass the Great Hall gallery at least twice, each time with the same clock and a different surrounding wing. Achieve the contradiction using the existing portal system or properly aligned streamed view geometry. Keep the lift ride continuous and brief. Make the recurring architecture readable without explanation. A plate says “GROUND FLOOR — SECOND OCCURRENCE”.

The final boiler hall combines a pressure control with a moving crossing. Reveal a fast jump and a deliberate mechanical route. Do not merely repeat the laundry puzzle. The destination is a tiny oak classroom on a platform against a furnace several storeys tall. Give it the most memorable light, scale and sound in the game. After tea and dismissal, the exit opens into the familiar Gatehouse from an impossible direction. The noticeboard reads “TOMORROW — NORMAL TIMETABLE”. Give the player a moment to recognise where they are, then show the twelve-class register, individual times, late marks and retries. Offer replay of any completed leg and a fresh day. No invented thirteenth objective.

## D. Make the original journey more playful too

Do not save all the fun for players who finish class eight. Add two meaningful, low-risk choices in the first half. One should be visible within the first minute.

- On the Gatehouse approach, a caretaker is rolling a low equipment trolley across a side passage. A broad, forgiving hop takes a faster line. Walking around remains obvious. Do not block the main entrance or obscure the signs.
- At an appropriate upper-school or library junction, a physical brass release moves linked shelving or a sliding stair to open a diagonal route with a clear sightline to its destination. Teach the same lever language used below. Keep existing routes available. Make the interaction tempting even when the player has ample time.
- Preserve both Latin approaches, the satchel pupil, reciprocal shutter, upper floors, intentional balcony jump, SHORT WAY self-sighting, Campanology tower, Hall Pass, prefect, slip and countersignature. Solve any route starvation introduced by new traffic. The class-eight visit to L-002 must flow into the new wing.

## E. Build reusable movement and interaction systems

Inspect the actual Player, World, Level, GameSession, SchoolClock and interaction code first. Extend current systems where practical. Keep authoritative mechanical state separate from scene objects. One mechanism should drive its visible parts, support surfaces, sounds and navigation state.

- Define consistent reach, line of sight and input edge handling for E. Prevent operation through opaque walls or between disconnected spaces sharing coordinates. Prioritise the intended nearby control over a door behind it. Physical switches, moving linkages and signs must explain state without relying on colour or text alone.
- Update moving supports and player motion in the same simulation steps. Carry a grounded rider by the deck displacement, including lift travel. Preserve sensible take-off motion once, avoid drift, ceiling squeeze, side clipping, double velocity and walk-off snapping. Sweep fast movement and test reversal underfoot. Camera and collision must agree without jitter or forced yaw.
- Measure actual run speed, step height, jump apex and reachable gap. Size obstacles from these values. Add forgiving jump buffering and a short ledge grace window if needed. Clear them on teleport, pause, retry and landing where appropriate. No unintended double jump. Use broad landings, clear edges, depth cues and generous headroom.
- Gate and lift interlocks must reopen or wait when occupied. Never move a floor out from under a trapped player. Keep recovery catwalks physically supported. Honour world-space and portal-local transforms, particularly when a room appears twice. Never use an invisible wall or routine teleport to disguise corrupt collision.
- Machinery must follow deterministic active time with pause/resume, streaming, reload and retry handled. Preserve state across temporary unloading during a leg, and restore a known solvable departure on retry. Avoid resetting a distant lift to an unreachable position. Deactivate abandoned sounds, event handlers, rigs and textures. Keep repeated visits stable.

## F. Raise visual and audio quality where players will notice

- Build visual identity through light, materials and scale. Follow cool morning daylight into warm afternoon oak, glazed tile, damp service masonry, the pale laundry and a furnace-lit evening. Make the time of day apparent when revisiting rooms. Keep important controls, sign lettering and landing edges readable. Avoid uniform brown lighting and equally bright walls. Show contact between people, chairs and floor. Give machinery credible supports and moving components.
- Revisit the Gatehouse, the Great Hall and one previously empty teaching room at ordinary eye height. Improve the weakest view in each. Use selective bevels, coherent texture scale, contact shading and daylight falloff. Look for flat faces, toy-like figures, intersecting desks, duplicated poses, obvious seams and motion shimmer. Maintain recognisable school heraldry and dry British institutional typography.
- Keep the recorded surface footsteps, differentiated door sounds and actual silence. No continuous river-like ambience. Build short, spatially grounded audio cues for chalk stopping, chairs, valve engagement, lift arrival, a distant laundry rhythm and a furnace settling. Machinery falls away behind walls and after leaving. Avoid twelve identical arrival stings. Ensure captions communicate mechanically significant sounds. Listen to the recording where supported and distinguish level checks from listening.
- Stream classrooms and upcoming areas early enough to avoid empty rooms on opening doors. Cool down distant idle animations, reuse assets and budget portal rendering. Treat 8 MiB as a startup target. Report measured costs and tradeoffs. Optimise first-use hitches, especially at attendance, lift travel and impossible transitions. Keep the creative work visible on /.

## G. Prove the game works, then make it better

Run relevant existing tests plus new deterministic checks. Use project browser tooling with muted output. A passing test suite cannot establish that the game is fun.

1. **Real campaign.** Extend the existing replay for all twelve classes. Launch / in fresh and returning profiles. Complete a real uncut run from Begin School Day through the final register using normal keys, mouse and visible prompts. No state writes, teleportation, synthetic attendance, debug shortcuts, clock acceleration beyond the player-facing lesson transition or staged spawns in this proof. Read-only telemetry is fine. Leave reproducible commands. Verify every arrival is unique and the last four occur naturally after the Catalogue Room.
2. **Teacher and clock.** Test a normal arrival, a near-bell arrival, grace, expiry, retry, wrong room, missing document, held E, skip, pause during seating, lost focus, backing out, restart and final completion. Compare skipped and watched departure states. Ensure a registered player cannot be marked late while finding the chair.
3. **Movement.** Exercise supports at 30, 60 and 120 simulation updates per second plus a frame hitch. Test riding still, walking, jumping from a moving deck, missing deliberately, recovering, riding both directions, blocked gates, lift recall, reversal, pause mid-ride and unload/re-entry. Audit the courtyard and new floors for gaps. Retain legitimate drops and impossible crossings. Distinguish existing geometry advisories from new defects.
4. **Choice.** Traverse both approaches to Latin, both routes through the waterworks, both laundry strategies and the lift and stair. Demonstrate a useful early jump, a failed moving jump with recovery and a late arrival. Measure travel, forced waiting and margin separately. If a route consists mostly of waiting or following empty corridors, redesign it. The player should understand what to try differently next time.
5. **Critique.** Review actual first-person captures and the uncut run. Identify five moments that drag, confuse, look unfinished or feel unfair. Rank them by impact on the player, fix the worst, and recapture. Run a final uninterrupted twelve-class replay on the corrected build. Never equate scripted route knowledge with a human playtest. State what Jeremy still needs to judge.
6. **Evidence.** Produce a local review index with relative links. Include a short spoiler-light highlight, complete run with game audio, before/after pairs for existing locations, the four new arrivals, machinery in motion, alternate routes, recovery and results. Check that media opens. Report median, 95th percentile and worst frame times in unrecorded runs, cold bytes, memory proxies and repeated area visits. Keep media outside the shipped game.

## Morning handoff

Start with the working plain root link and where to find the review. Give a short list of things to try in the first minute and a way to replay the new chapter without redoing earlier classes. Include a table of twelve actual allowances, route times, margins and evidence. State which results came from continuous gameplay, isolated tests or inspection. List any remaining blocker and next reproducible action. Keep repo notes factual and concise.

Only call this complete when the player can reach all twelve through / and the new interactions, arrival scenes and ending are present. If hard limits intervene, preserve the best continuous playable result, identify unfinished work explicitly and leave a resumable checkpoint. Never silently fall back to the old eight-class game or substitute a video for a playable feature.
