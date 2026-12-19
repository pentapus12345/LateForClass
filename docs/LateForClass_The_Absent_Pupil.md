# LateForClass • The Absent Pupil
## One integrated development run • GPT-6.3 Astra • Extra High • Local

Implement the whole brief in the current LateForClass checkout. Start at the ordinary root URL, play the game, change it, attempt to break it, refine it and play it again. This is the next job after Beyond the Bell. Aim for a player who puts down the keyboard thinking “Hang on, I know where that door comes out.” Make the first discovery possible in the first two lessons.

### What Jeremy actually experienced

The industrial wing is promising but buggy. The challenges are too easily solved by doing whatever the nearest label suggests. The Mathematics shutter is delightful and annihilates Latin. L-001 and L-002 turn paperwork into a few steps. He wants conversations, convincing reasons for cross-campus missions, real problems to solve and richer physical detail. He suggested a key and fetching a frog from the basement freezer before Anatomy. Use those ideas.

Keep the eccentric, matter-of-fact English school. Give the player a mystery running through the day. The register says one pupil is absent. That pupil is you. Several people saw you, including, quite possibly, yourself. Let this emerge through play. No opening exposition or compulsory lore screens.

### Starting evidence and execution rules

I inspected public commit e100a8d37aa2e62bef252296b4d4928eaed0e326. Check local history, working changes, AGENTS.md, design docs, source, tests and current day before applying these directions. Work forward from what exists. Preserve uncommitted work and take a recoverable local snapshot outside the served tree. No commits, pushes, publication or destructive resets. Keep licensed local assets and editable sources. No external AI dialogue service, new accounts, paid assets or dependency-heavy framework.

- The published changelog reports 359.4 seconds for an automated replay including all twelve classes. This is a skilled scripted run. Treat it as a baseline, never an estimate of human enjoyment or required running time.
- The published timetable has Latin at 45 s, Records at 120 s, then 36, 51, 75 and 78 s for the industrial lessons. Check current code. Keep the 20× clock and late grace unless actual testing exposes a conflict. Rebalance per journey.
- Look at js/Machinery.js, js/Mill.js, js/LowerSchool.js, js/Foundry.js, js/Workshop.js, js/FirstTwoBells.js, js/Lesson.js, js/SchoolDay.js, js/GameSession.js, js/GameUI.js, js/World.js and tests/replay/school-day.mjs. Trace actual owners before editing. The old pressure selector starts on the counterweight and either pressure line lowers a crossing. The old dispatch prompt gives away the recovery move.
- All completed work runs at / in the latest day. Integrate thirteen lessons. Keep direct practice, Explore, the register and replay useful. No extra campaign fork or experiment approval step. Keep player preferences. Development output muted, actual recordings retain sound. Work through implementation, observation and refinement autonomously. If interrupted keep a usable STATUS.md and original baseline in a dated Desktop review folder.
- First reproduce the two lower-school views and test traversal. Next close the Latin loop from an ordinary root launch. Build the conversations and Records route, rebuild the lower-school challenges, add Anatomy and the ending. Integrate the visual work throughout. Keep the campaign runnable between passes. Continue until the whole brief is covered. No stop for sign-off between sections.

## 1. Put the player in the conversation

Create a small authored dialogue system that works while looking at someone in the world. Use the existing cast and make the recurring pupil with the satchel recognisable by posture, name and voice in the writing. Suggested name Kit. The Latin master speaks precisely, the records clerk takes contradictions seriously, the laundry forewoman is impatient because she is working. Give each a concern beyond waiting to tell you the answer.

- E near a visible person at conversational distance opens a short exchange. The person turns, pauses the relevant task and returns to it convincingly. Keep faces visible and the player's view stable. Two to four natural questions or replies, selectable by number, keyboard and mouse. Always allow leaving. No automatic choice, repeated bark or camera lock on passing. Keep the doorway clear. Show speaker and concise captions. No synthetic speech required.
- Pause the travel clock and relevant world simulation together while a choice is open. No exploiting conversation to move, carry a platform, open a timed door or freeze a particular actor while the rest advance. Handle pointer lock, Escape, focus loss, held E and pause without phantom input. Preserve the active route and current machine phase on resume.
- Choices can reveal a fact, arrange assistance, transfer an item or challenge a mistaken claim. Write responses for early, late, prepared, empty-handed, returning and already-resolved visits where applicable. A conversation is meaningful if at least two answers lead to different useful consequences. Avoid colour-coded right answers.
- Track physical items separately from learned facts. Possession of the right evidence works even if the player deduced it without seeing a dialogue node. No magic “talked to X” gate unless that person actually performs an action. On retry restore a consistent departure snapshot. Preserve notes about discoveries without silently reissuing spent items. Restart Day clears story state. Supply coherent starting conditions for practice and register replays.
- Turn the timetable into an optional pocket notebook. Include a tiny inventory and short remembered facts with their source. Let the player re-read a slip, key tag or quote. Default display gives subject, room and time. Remove persistent solution text such as “Blue tiles beyond the sorting floor”. Context prompts name the action, e.g. “Read register”, “Turn selector”, “Ask Kit”. Changes in the world communicate the result. Offer optional graduated hints on request. Keep useful ordinary signs and legible symbols. No giant arrows.
- Build at least four substantial interactions that affect routes or world state across Latin, Records, the works and Anatomy. Add brief, optional callbacks to earlier choices. Keep several existing classes as uninterrupted navigation sprints.

## 2. Latin • The room across the court

Keep the dramatic bell, crowd, real portal sightline, reciprocal traversal and the satchel pupil. Replace the free delivery to H-002 with an architectural puzzle. You can see the Latin master through the shutter. You can even wave. You cannot just hold W and take attendance.

Build an upper translation gallery across a narrow open court from H-002. Include a distinctive cracked bust, a striped awning or another unmistakable landmark visible from the original corridor, gallery and classroom. Make the actual classroom door visible across the gap. The shutter travels to the gallery. It is the same world the player sees through the opening. Use physical separation and continuous architecture. No disguised teleport, arbitrary lock, invisible wall or duplicate attendance room.

The gallery contains a double-sided, freestanding school doorway marked IN and OUT with distinct physical faces. Approaching IN from the gallery returns to the familiar changeover corridor. Walking around the frame and entering OUT from behind leads across the court to the Latin vestibule. The rule is approach side, independent of facing, camera tricks, frame rate or arrival time. Give each side a physically coherent view. Keep the destinations stable during crossings. Work out reciprocal mouths explicitly, including the return from the vestibule. Keep walking backwards through a given face consistent. Sightlines, collision, sound and character paths must agree.

Teach it with evidence. Kit can be watched walking round the frame and appearing beside the bust. The floor has a worn arc around one jamb. A small notice reads “Pupils entering by the exit are reminded to leave by the entrance.” The first walk through the wrong side should return you somewhere instantly recognisable, with no long punishment. A player who asks Kit “Why do you go the long way round?” hears “Because that side comes back here.” Another choice, “Show me”, gets a brief physical demonstration. Watching is optional.

Keep Library Court as a competitive conventional path, with a genuine navigational decision and no arbitrary errand. A learned shortcut deserves to be faster. Verify that a straight run after Mathematics cannot award Latin, an observant player can solve it without dialogue or a hint, and a player who loops once can still finish. Tune the timetable using these routes. Avoid turning all subsequent portals into this same trick. Preserve the Great Hall SHORT WAY self-sighting as a separate, subtle sight gag.

## 3. Records & Corrections • Proof of absence

Move the authority to correct attendance to the opposite side of campus. Keep L-001 as the Book Office and L-002 as the Catalogue Room. They may remain neighbours. Their proximity becomes the joke. Walking between them can no longer complete the mission.

During Institutional Conduct, the pupil can notice two contradictory marks for Latin, one entry at the gallery and one at H-002. For the conventional route use a believable alternate cause, e.g. a duplicate class list for the two approaches. The school has struck out both entries. Keep actual game marks truthful. This is a disputed paper record.

At L-002 the registrar looks up from the ledger.

> “You've been marked absent.”
>
> “But I'm standing here.”
>
> “Yes. That's the discrepancy.”

Offer real lines such as “Who reported me missing?”, “Let me see the original” and, when earned, “I brought the counterfoil.” The ledger names the two doors and records the time. L-001 keeps the catalogue of forms and can identify the keeper of the original. The clerk cannot certify their own copy. Let the player read the slip or speak directly to the registrar. A pupil who noticed the discrepancy earlier can go straight to the far end before visiting either library room.

Choose an actual remote counter at the Gatehouse, East Range or another established district by measuring walkable paths with the live portal graph. The original brass time stamp was installed in the gate porter's lodge to record pupils entering and leaving. If that lodge is too close, place the counter in a genuinely remote, staffed attendance office with its own time stamp and adapt the story. Use at least two recognisable districts and a consequential route choice in each direction. Verify no existing portal quietly makes these adjacent again.

At the counter the player must work out which record certifies the lesson. The original ledger lists passage, attendance and departure, with actual times and room identifiers from this run. Ask for the teaching-room entry, or show evidence obtained from Kit that distinguishes a doorway from attendance. Both yield a stamped original. An incorrect request reveals a useful contradiction at this desk and can be corrected here. Never require a second full round trip for choosing an ambiguous line.

Let the return feel different. The far-side clerk opens a one-way staff records stair or service passage with a view into a previously familiar place. The player may also take a known public route. Give the stamped counterfoil directly to the registrar at L-002. The amendment is filed, lesson eight registers once, and the distribution route opens. An empty-handed visit permits dialogue without an automatic attendance award or a forced restart. If local code restricts the room, provide a reachable desk at the threshold.

Test an unprepared L-002-first trip, a prepared far-office-first trip, a wrong ledger request, a return via both routes and a skipped Latin scene. Base the allowance on the full unprepared trip. No squeezing a longer route into the old 120 seconds just to preserve a timetable row.

## 4. Lower school • Make the machines understandable and worth understanding

First audit the current implementation. Jeremy reported unspecified bugs. The following are tests to run, not claims that these faults exist. Reproduce and fix what you find at source. Start at /?lesson=9 and again through L-002. Check the stair sign and rail, trolley shortcut, B-101 lintel and door, the control stands, both water crossings, dispatch, catch belt, deck edges, lift gates, stairs, piston, seat positions and return. Walk diagonally along seams, jump at corners, use controls twice, stand under moving pieces, interrupt with dialogue, leave and return. Try fresh start, retry from each leg and replay after a completed day. Compare visible surfaces, collision and interaction rays. Keep a short reproduction and before/after evidence for each confirmed defect.

### Personal Hygiene

Use the descent for orientation. Give the player a meaningful conversation with the forewoman at the sorting overlook. She is trying to keep teaching linen separate from examination papers. Ask about her chalk marks to learn the loading system, or ask about the tapping sound to learn what holds up a bridge. She points towards actual machinery. A player who walks past can still infer both rules. Keep the fully dressed basin seminar, the 1894 plaque and an uninterrupted quick route. Let this be a breather.

### Hydrodynamics • One pump, two demands

Replace the current binary “either answer opens a route” behaviour. A pump can serve one circuit at a time. The inlet fills a counterweight. A non-return latch can hold its weight while pressure is diverted to withdraw the far gate bolt. Connect the controls by visible pipes, valve stems, a real gauge, a ratchet and a bolt in view. The pressure line should explain itself at running height.

- Initially the bridge is up, the bolt is out, the tank empty. Select the tank and work the pump. Watch the bridge lower as the gauge rises. A clacking pawl seats at full travel. The player can now engage the retaining catch. Diverting too early drains the tank and raises the empty bridge safely. With the catch engaged, pressure reaches the bolt and both conditions can hold together.
- A cutaway above the basins shows a raised weight and a pawl under load. A teacher can demonstrate the principle with a little model. Neither delivers a numbered sequence. A failed diversion should visibly explain the loss of pressure. Ensure the required positions can be observed and reached on foot.
- Retain the washdown route as an alternative spatial solution. It exposes a low return passage to the other side of the same bolt. The player must trace the exhaust pipe and open a manual bleed from the correct side. A player who merely presses the old nearest lever cannot win. Allow recovery and safe reversal. Keep physical interlocks for an occupied bridge.
- In tests enumerate the meaningful selector, latch, tank and gate states. Check there is no solution by repeating one input and no reachable state that requires retry. Avoid time-critical valve spamming or waiting through lengthy cycles.

### Textile Management • The class is moving

Make the destination a travelling teaching compartment that docks at two stations, rather than an obvious fixed exit labelled Teaching. The forewoman's board pairs load symbols with destinations. The two visible carrier tags are for clean linen and examination papers. The teaching compartment follows the clean load. A whistle and matching physical flag announce a track change. Make it possible to see one complete example while walking up.

Let a player read the schedule and set points, or ask the forewoman to hold one load while they cross on foot. Holding a load changes the order visibly. The brake makes boarding accessible but cannot solve routing. A misroute goes through the absurdly serious examination-paper sorting bay, where a return lever and a view down onto the junction teach what happened. A good jump cuts across a moving gap. The lower belt provides a quick second attempt. Give the correctly docked classroom a stable attendance threshold, with no transition while a pupil straddles the gap. Teach control by observation, not by “Recall and divert to Teaching” text.

### Thermodynamics • Find the second ground floor

Use the two existing Hall-clock passes as a navigation problem. The lift serves two distinct landings labelled Ground. One looks onto the usual gallery. The other has the same clock, a reversed crest and steam pipes feeding the practical room. A boiler diagram and a line from the engineer identify the live feed. Pull the stop request for the next landing, with enough warning to walk to the lever. No reflex test. The wrong Ground offers a revealing view, a short return and an opportunity to catch the next stop. Service stairs expose the same choice at a junction. Keep a genuine alternate route through the piston crossing. Let both versions of Ground be physically explorable. Avoid a false shortcut to end-of-day results.

## 5. New lesson 13 • Comparative Anatomy

Thermodynamics ends with the familiar arch. Return to the Gatehouse, where the register unfolds to reveal an overlooked final line. “Comparative Anatomy. Bring your own frog.” The line was folded under the brass clip all day. A perceptive player could have found it earlier. Move actual final results to after Anatomy.

Build a small Natural Sciences wing on the far side of campus, with specimens under glass, a tiered teaching theatre, a preparation room and a recognisable circular window visible from a familiar route. Give the basement freezer a real location off the industrial wing, beyond an insulated anteroom. Place signs and sightlines on both journeys. The frog is a sealed, labelled classroom prop. No dissection simulation. The challenge is identifying and delivering your allocation.

The professor takes attendance at the theatre entrance.

> “I make that eleven pupils and ten frogs.”
>
> “Can I come in?”
>
> “Certainly. Which one are you?”

- The class register assigns the player a particular bench. Beside it is an old illustrated allocation chart. Match the bench emblem to the corresponding drawer mark. Kit has the other half of the bench and can explain why last term's chart points to the wrong cabinet. A dated correction is also visible on the chart. Give the player enough evidence to reason it out without reading every line of dialogue.
- The stores key has been signed out. The caretaker's hook holds a dated loan tag, not a magically highlighted objective. Ask the responsible pupil to lend it, or present the allocation to the porter who can unlock the staffed service entrance. Each path changes what happens. One favours a quick return via the keeper's stair, the other gets a view of the cabinet index. No key or character permanently disappears. Preserve reverse access.
- A prepared pupil can learn the bench from the folded timetable and collect the correct case on the way out of the industrial district. Make this a genuine reward for curiosity. Carry it through the arch, dismissal and retry consistently. The key and stores must be reachable during the early opportunity. Earlier lessons remain completable without it. If that opportunity is missed, the regular theatre-first route is fully viable.
- Show several distinct cases with readable labels at normal eye height. A wrong case can be checked against the allocation in the anteroom. If the player takes it all the way to the professor, allow a logically explained local exchange with the classmate holding the complementary case, or a short return using the service link. Never make an innocent mistake cost a full replay. No acceptance without the correct case.
- The return uses a freight door marked “SPECIMENS ONLY”. It opens above the anatomy theatre, unexpectedly looking through the circular window seen from campus. Let the player discover the shorter way by following the cases. Provide an ordinary return too. Place the proper case at the matching bench and secure the mark once. The final register recognises the earlier correction. Add a quiet final joke in the margin, “Frog present. Pupil provisionally present.”
- Preserve the existing endings' individual journey replay and fresh start. Adapt all hard-coded lesson counts, register paging, deadlines, room lookup, shortcuts, late and retry data. Check leg thirteen both from a fresh practice start with the normal clues and from real continuity.

## 6. Visual direction • The school employs a maintenance department

Recreate both ordinary first-person views described below before editing. The original Mac captures were taken at 14.44.24 and 14.44.35 on 18 December. If the images are not local, use these descriptions and the current source. Keep the brass clock, dark green trusses, institutional type and lightly absurd inscriptions.

**View A, top of public stair looking across Distribution.** The 3.2-unit-wide PUBLIC STAIR sign at roughly (143.8, .91, -7) in Mill.js occupies much of the lower centre and competes with the entire view. Walk up to that precise point. Move the sign to a credible post or wall off the walking line, with actual fixings and a useful reading distance. Reveal the descending stair, a working machine, the blue-tile landmark and the distant clock in one composition. Check approach and reverse. Hide developer collision instructions in normal play while keeping the debug control available.

**View B, flagstones facing Personal Hygiene.** The near-black door has little readable depth. Inspect the light wedges at the head, jambs and threshold for actual geometry or lighting defects. Add a convincing reveal, usable handle, aged brass kick plate, hinges and edge highlights. Make the tank's weight credible with a cradle, structural connections, supply and overflow. Distinguish glazed tile from grout, painted iron from bare fasteners, patched stone from polished traffic paths. Fix apparent floating or intersecting pieces. Keep the small 1894 joke legible after reducing redundant signage.

**Light and people.** Give the roof windows a consistent daylight direction, darker truss undersides, patterned light across selected bays and local warm pools under the pendants. Separate foreground, action and background through value. Try a baked or vertex-light pass against a more dynamic alternative on the actual renderer. Inspect movement for flicker and portal mismatch. Use contact shading, subtle wear, bevels and varied roughness at plausible physical scale. No blanket brown filter, excessive haze, uniform dirt or painted-on shadows across moving decks. Improve hands, gazes, facial profiles and idle gestures at conversational distance for the recurring cast. Compose the cold freezer and warm anatomy theatre as distinct destinations. Carry the best gains to Latin and the records counter.

## 7. Balance, test and revise

Measure the current timetable before changing it. Use these as first trial windows in real seconds, never as pass criteria.

| Journey | Starting allowance | Required imperfect route |
|---|---:|---|
| Latin | 60–75 | Take the wrong face once, orient and correct |
| Records | 180–240 | Visit L-002 without evidence, cross campus, request a correction and return |
| Hygiene | 45–60 | Stop at the overlook and take stairs |
| Hydrodynamics | 105–150 | Lose pressure once and recover |
| Textile Management | 120–165 | Ride the wrong line once and recover |
| Thermodynamics | 120–165 | Alight at the first Ground and correct |
| Anatomy | 240–300 | Visit theatre first, locate key, check case and return |

Use a single authoritative timetable. At 20×, three active seconds equal one school minute. Recalculate all departure times, due times and fixed dismissals chronologically. Keep the whole day within a coherent school date by shifting later times and shortening classroom spans where necessary. Do not preserve expired hard-coded triggers. No accidental time debit during reading dialogue, attendance scenes, pause or loading. If grace is used, dismissal must still follow the actual arrival.

For each redesigned leg record a direct run, the imperfect run above and an alternate route. Log travel, reading, machine waits, attempts and margin separately. Allow a player who makes one sensible error to finish on time with a little room to spare. If an informed player succeeds immediately, reward that knowledge. If holding forward, blindly pressing E at everything or using a step-free path bypasses reasoning, repair the design. Never use faster clocks, arbitrary delays or invisible prerequisites as the principal difficulty increase.

Run movement, portal, replay, geometry and affected regression suites. Add focused tests for dialogue actions, item ownership, alternate ordering, duplicate awards, cancellation, re-entry, retry, restart, previously saved preferences, approach from both portal sides, stair recovery and machine states. Check moving solids at 30, 60 and 120 updates per second, stall and resume, streaming and repeated revisits. Compare known geometry warnings with baseline. Keep the courtyard, balcony jump, SHORT WAY, prefect, watch/skip, original controls and sound working.

Complete a continuous playthrough from plain / to the thirteen-entry register with normal keyboard and mouse input. No teleporting, state writes, debug attendance, artificial clocks or invisible test-only routes. Use read-only telemetry. Record alternate outcomes separately. Review the ordinary gameplay and identify where the answer is given away, where the player might get stuck and where a prop looks fake. Fix the weakest three moments and repeat the affected routes, then verify the final root day. A scripted replay proves feasibility. Reserve claims about enjoyment for a human player.

### Morning handoff

Leave the server running if practical. Supply one plain root link, a spoiler-light first-minute suggestion, working lesson links and a local review index outside the shipped game. Include an uncut run with audio, short clips of the discoveries, matching before/after views A and B, honest timing and performance comparisons, bug reproductions, fixes and remaining issues. Separate developer solutions from the player introduction. Update changelog and factual play instructions. Report any incomplete work clearly, with the next runnable checkpoint. Do not claim a fix on the strength of a document or a staged screenshot.
