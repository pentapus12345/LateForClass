# LateForClass • Clear the Clutter

Local Codex · GPT-6.3 Astra · Extra High

Execute a complete writing, signage and visual cleanup of the existing thirteen-lesson campaign. Work in the current local checkout. Implement the changes, play the results, inspect the images and refine them. Keep the latest game on /. Add zero lessons, puzzles, storylines, currencies or new characters. The school can be impossible. Its pupils should be easy to understand.

## Start here

Public reference 34fc6f5465a4e0e5e72c2a1eeeb12894cb6cdd07. Read current project instructions and preserve local work. Check actual source before changing names or conditions. No commits, pushes or destructive Git operations. Keep development playback muted and the game’s normal sound intact. Use the current local server and browser replay. Keep review files outside the served tree.

The previous Desktop review ran from e100a8d and contains multiple iterations. Prefer stills/final, then stills/film for missing views. Compare baseline/ap-views/A.jpg and B.jpg only as older references. If absent, reproduce the named situations on the current build. Do not depend on the owner moving any files. Keep before captures from this checkout at matched camera positions.

## 1. Give the player one understandable problem at a time

Inventory every player-facing line across all thirteen journeys. Include generated signs, placards baked into models, machine labels, direct starts, incorrect choices, hints, dialogue, item names, notebook, timetable, teacher reactions and results. Trace the source and conditions. Edit working content directly. Avoid a second version of the script that can drift from the game.

Write each leg's purpose in one ordinary sentence. If that needs three newly invented terms, simplify the task or naming first. Use these editorial decisions.

- The player is a pupil trying to get to class. The attendance error is a small story spanning Latin and Records. Resolve it clearly at Records. Let the ending be a callback. Other subjects can have their own jokes. No implication that earlier progress was lost or the player has ceased to exist.
- A pupil speaks casually. A teacher speaks clearly about a subject. A clerk may sound formal but says what document is missing and why. Let each joke follow the useful information. Cut jokes that require a second explanation. Keep “Temporary teaching accommodation since 1894”, the two Ground floors and SHORT WAY.
- Directions use the same nouns as signs. Say Gatehouse, porter, Latin register, stamped copy, freezer key, bench and drawer. Retain internal identifiers where needed. Avoid alternating between impression, extract, original, tally, counterfoil and certification for a single object. Kit’s door count and the teacher’s class register remain distinct facts.
- Keep the compact timetable. During travel show destination and deadline in one place. For a changed objective add one short plain sentence only when it provides new information. Retire it when satisfied. Use existing notes for details. No persistent walkthrough, waypoint trail or pop-up on every turn.
- Conversation, held item and notebook must agree. A question should make sense with what this player has encountered. Allow a knowledgeable player to act without exhausting dialogue. An unfamiliar player must be able to ask a basic question. Use direct replies, one speaker at a time and distinct choices with clear intent. Prefer two useful choices to four variants. Leave and ask again must work. Avoid a dialogue tree for an ordinary button or obvious handover.

## 2. Rewrite the scenes, including failure and return states

Check js/Casebook.js in particular. Line numbers below refer to the reference commit. Adapt examples to the actual state. Keep the information needed to solve a puzzle without disclosing the entire solution at first contact.

**Latin, around lines 269–286.** Kit’s buckle and the ablative are a poor introduction to a spatial puzzle. Start with “Trying to get to Latin? I ended up back at Maths twice.” Offer “What happened?” and “Can I follow you?” Let the existing demonstration do the teaching. If asked about door duty, “I counted people going through the door. Mr Varro took the register in class.” Call the item “Kit’s door count”. For the normal Library Court path never imply the player used the gallery. Let the doors keep their mystery.

**Records, around lines 287–331.** The registrar currently says the pupil’s line as well. Split it into an actual exchange.

Registrar — “You’re marked absent from Latin.”
Player choices — “But I was there.” / “How do I fix it?”
Registrar after protest — “I believe you. The school needs it in writing.”
Registrar on what to do — “Ask Mr Vale at the Gatehouse for a stamped copy of the Latin register. Bring it back here.”

Support skipping straight to the practical question. Let the player see the relevant fact in notes after either conversation. L-001 can point to the Gatehouse in one sentence. No extra trip. Keep the cross-campus route and the benefit of preparing early.

Mr Vale — “I’ve got three entries under your name. Which one do you need stamped?”
Show separate, aligned rows with the actual time and event, e.g. “Passed the gallery”, “In class · H-002”, “Left H-002”. Use the real approach. Omit unknown timestamps on direct starts. Wrong answer — “That only proves you went through the door. Which entry shows you were in class?” Success — “Here’s your stamped copy. The staff stairs are open if you’re in a hurry.”
On return, offer “Here’s the stamped copy.” Registrar — “There you are. Present for Latin.” End the task. Remove obsolete choices like asking for the original while handing over the proof. Verify Kit’s alternative evidence still works.

**Laundry and lift, around lines 334–354.** Replace “one nick”, “the return”, “house arms” and “the horizontal pipe is my breakfast” with things the player can see. Mrs Pike — “Those marks tell us what’s in each load. One stripe for shirts, two for exam papers.” On asking where the teacher is — “She rides with the clean shirts.” Match teacher pronouns and actual marks. If using stripes, put the same stripes on the carriers. Engineer — “There are two stops called Ground. Look at the school crest when the gates open.” On follow-up, “The crest’s backwards on the boiler floor.” A hint should reward looking. Keep the stop choice.

**Waterworks.** Keep the machine puzzle. Label the actual physical parts consistently, including tank, catch and gate. Replace “pawl” in an introductory clue with “catch”. Mrs Pike — “Hear that click? That’s the catch. It can hold the weight while the pump does something else.” Never depend on hearing it. Show movement and a visible change on the gauge. Reserve the full order of operations for the final requested hint.

**Anatomy, around lines 101–204.** The frog is the joke. Let the player understand it immediately. Teacher — “You need a frog for today’s practical. Have you collected yours?” If missing, “They’re in the basement freezer. Kit borrowed the key.” Keep the eleven pupils and ten frogs line for the right situation. If Kit is elsewhere, give current directions. Key received — “Here you go. Bring it back after class.” Do not invent a required return trip. Where a porter unlocks an alternate route, name that entrance. On arrival with a case, talk about that case.

Reduce the code to one deduction. Use “Bench 4” on timetable, seat and notes, then a single current chart matching benches to drawer symbols. Keep an old crossed-out assignment only if the replacement is unmistakably current. Remove the simultaneous Roman-numeral, bird-name, month and cabinet-number decoding. A bird motif may remain decoration. “Bench 4” plus a spiral symbol on the chart and a matching symbol and word on the drawer is enough. The player still has to find the key, read the correct chart, reach the freezer, retrieve a case and get back. Wrong case — “That one’s for my bench. Want to swap?” Only offer the swap when state permits it. Test all labels together. Avoid referring to Kit’s Latin tally in a freezer conversation.

**Other lessons.** Review every arrival, hint, conversation and prompt through the same lens. Keep the original subject names and room numbers. On first mention add a plain destination where a subject offers no useful direction, e.g. “Campanology · Bell Tower”. Keep quiet journeys quiet. Do not turn every arrival into a conversation.

## 3. Fix signs in the world

These named captures are starting points for a campus-wide pass.

| View | Problem to inspect | Desired result |
|---|---|---|
| final/ledger.jpg | PORTER · ORIGINAL ENTRIES obscures the delivery register behind it. COLLECTIONS competes on the left. | One legible porter identification. Move parcel business to a separate wall or desk. Test before talking and during the conversation. |
| final/loading.jpg | A moving load and structural edges obscure the long instruction. POINTS, DOCK STOP, next pair, I, II and CALL DECK compete. | Put durable control labels on the actual controls. Give the active load one distinct marker. Move the optional joke away from moving parts. |
| final/pressure.jpg | Large symbol legend, dial, pressure sign and gauge all demand attention. | One compact legend attached to the selector, visible pipe associations and a readable gauge. |
| final/closed.jpg | Much of the frame is filled by cropped letters at the locked door. | Reproduce at the usable interaction distance. Put identification on the jamb or adjacent wall. Do not force the player against lettering. |
| final/thermodynamics-entry.jpg | PUPILS OUT, board, teacher and vacancy marker share a narrow sightline. | Separate the exit from the teaching focal point and keep the teacher face and writing readable. |
| final/allocation.jpg and final/anatomy-entry.jpg | The oversized board and overlapping naming systems compete with the conversation and seat. | One readable current allocation at the approach. Leave the person’s face, specimen and bench visible. |

Inspect other junctions in both directions, including entrances, shutters, portal returns, classroom exits, both Grounds, stairs and moving decks. Remove redundant content before moving or shrinking signs. Give each wall an owner. Combine related directions on a single board. Give a door one identity, with separate directional signs only where the player makes a route decision. Use different size and material for room plaques, junction boards, machine plates and small optional notices. Preserve the school’s existing typography where readable. Keep lettering physically supported, off moving door sweeps and clear of the camera at normal use distance. Fix source placements, anchors and mounting geometry. No arbitrary depth overrides, invisible bumpers, global font reduction or hiding signs when approached.

Add a repeatable sign-specific check. Record stable identity, source, parent area, surface and transformed corners for generated text faces, including panels on props and moving objects. Check intersecting rectangles on the same mounting plane, clipping outside host surfaces and duplicate occupants. Separately sample projected overlap and occlusion from actual approach poses and interaction distances. Use depth and visibility so a sign behind a wall, a distinct portal space and a deliberate painted backing are handled correctly. Include the open and closed state and several machine positions. Human inspection of the flagged views is essential. The old geometry audit’s 37 coplanar overlaps, 6 door mismatches and 3 cross-area overlaps describe baseline geometry, not a count of bad signs. Retain the audit and track sign findings separately.

## 4. Visual polish and proof

Keep the green, brass and cream school identity. Make interactive writing easier to read than decorative lettering. Improve dialogue type size, contrast, spacing and line breaks at 1280×720, 1440×900 and 1920×1080. Keep speaker names, replies and keyboard focus obvious. Avoid tiny serif paragraphs, corner clipping, stacked hints and repeated route instructions. Keep faces clear of panels. Check selected answers, controller focus where supported, back, escape, pause and entering a conversation with a held key. Preserve camera control on return.

Review the most common talking distances. Correct awkward framing, empty stares, hands through props, bodies blocking signs and floating nameplates. Use the existing lighting and materials to draw attention to the person or machine. Do not initiate another large graphical expansion.

Run relevant automated checks and the complete thirteen-lesson input replay from /. Preserve gameplay, clock, grace period, machinery, alternative paths, early item collection, self-sighting and new register. Update tests that match old wording without weakening their state assertions. Test the following paired conditions with normal interaction.

- Latin through the gallery and Library Court. Kit consulted and ignored.
- Records prepared and unprepared, wrong answer and correction, then a return after filing.
- A machine mistake, a useful hint and recovery, plus step-free travel.
- Anatomy early case, no case, wrong case, exchange and correct hand-in.
- Direct starts on all thirteen legs, watched and skipped scenes, retry and restart. No references to imaginary previous meetings or items.

Keep timings unchanged for this pass unless a defect prevents completion. A rehearsed route measures feasibility. It cannot tell us whether a new player understands the language. Walk the unfamiliar route using only clues the character has seen, record where the text actually explains each dependency, and flag any missing link. Do not present this as independent human testing.

Deliver a short local comparison with matched before/after views, a plain-language script export by journey and state, unresolved visual findings with locations, and tests that actually ran. Include a spoiler-free five-minute human playtest using the existing lesson chooser. Ask the player, without showing a solution, “What are you trying to do?”, “Why?” and “Where would you look next?” Success means the player can answer these while still having to solve the puzzle. Leave / ready for Jeremy.
