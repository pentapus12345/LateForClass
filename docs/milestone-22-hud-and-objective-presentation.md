# LateForClass — Milestone 22: Clock, Timetable and Objective Presentation

**Status:** Design approved for a bounded implementation trial; gameplay and timing rules unchanged.  
**Owner direction:** 29 November 2026.  
**Scope:** Presentation of the current clock, next class, day timetable and start-of-leg objective.  
**Depends on:** Milestone 22 Gate B two-class school day (`/?level=4&mode=day`).  
**Source of truth:** `VISION.md`, `ROADMAP.md`, `AGENTS.md` and `docs/milestone-22-school-day-trial.md` remain authoritative for gameplay, architecture and approvals. This is a complete focused design specification; do not replace those broader documents with an abbreviated version.

## 1. Experience objective

The game is a time-pressured navigation experience in a prestigious, centuries-old English school. The interface should convey a strict, faintly ominous institution—not a modern productivity dashboard or a horror game. Time pressure must become unmistakable near the bell while leaving doors, junctions and signs visible. The existing day-mode playtest has been accepted as feeling right; **do not modify journey times, timetable, checkpoint rules, clock speed, geometry or gameplay difficulty in this pass**.

## 2. Clock and timetable: approved layout direction

- Keep the existing timetable in the **top-right area**, visually integrated as aged cream paper, dark ink, restrained old-school typography and a subtle border. The panel should remain readable against dark and bright interiors.
- Place a prominent **analog school clock** at the top. The **hour and minute hands** must read from the existing authoritative simulated school time. Use a legible face, twelve markers/numerals, appropriate hour/minute hand lengths and clear hand contrast. Do not create a second clock or timer state.
- Retain a **small digital `HH:MM` readout** beside or beneath the analog clock, secondary in hierarchy. The analog clock replaces the current oversized `School time` number as the primary depiction; it does **not** replace the precise bell countdown.
- Below the clock, keep **`Bell in MM:SS`** as the most immediately useful *numeric* indication, then the next class, room, class start and brief current/next/completed timetable lines. Do not introduce an enormous persistent sidebar.
- On smaller viewports, compact the analog face and panel text and avoid hiding essential signs. No horizontal overflow. The panel must not intercept ordinary mouse-look or door interaction except where explicitly interactive.
- The analog clock should convey simulated hours and minutes, **not** depict simulated seconds with an ultra-fast second hand. At 60× speed a simulated-second hand would spin once per real second, creating a distracting gimmick and unnecessary animation.

## 3. Urgency design

Time-to-bell is calculated exclusively from the current simulation clock and the current class deadline. At 60×, the following thresholds are **real elapsed gameplay seconds**, equivalent to the stated school-minute countdown:

| State | Active real time remaining | Visual presentation |
| --- | --- | --- |
| Normal | More than 10 s | Aged paper, dark hands and clear countdown; no animation. |
| Warning | More than 5 s and at most 10 s | Obvious amber/orange clock-rim treatment and countdown emphasis; restrained pulse. |
| Critical | More than 0 s and at most 5 s | Strong, unmistakable red clock ring and countdown, visible but non-obscuring rhythmic pulse. |
| Deadline | 0 s | Existing deterministic missed-class result, no new UI-owned timeout. |

- Urgency must not rely on color alone: increased ring weight, bold countdown and a short status word (`HURRY` / `BELL IMMINENT`) offer redundant cues.
- Prefer **ring/outline pulsing** or a slight scale pulse confined to the clock or countdown, not flashing the whole screen, camera shake or shaking the timetable.
- Support `prefers-reduced-motion`: keep high-contrast urgent states but turn off pulses. Avoid rapid flashes and aggressive strobes.
- Do not implement audible ticking, alarm sounds, screen shake or vibration in this pass. Audio is a separate opt-in design question.
- Timetable entries remain readable in every warning state. The classroom destination must never disappear behind an effect.
- Update visible clock/countdown when the authoritative clock changes, and hold them constant during pause, pointer-lock interruption, loading holds, successful attendance and engine-stall compensation. Do not use a separate `setInterval`-based countdown.

## 4. Beginning-of-leg objective announcement

Replace the small, permanently centered `Find Room 25` message with a **large, memorable, serious institutional announcement** shown at the start of each timed leg (initial Mathematics, onward Latin, and current-leg Retry).

Suggested text treatment:

> YOUR NEXT LESSON  
> **MATHEMATICS**  
> ROOM 25  
> **BE SEATED BEFORE 09:00**

The announcement should feel like a stern school summons—large typography, warm paper, deep ink, slight shadow, restrained red seal or rule—not a jump scare or generic neon alert. Derive the text from current class data; do not hardcode Mathematics or Room 25. The initial class can be worded `FIRST LESSON` and subsequent ones `NEXT LESSON`, as appropriate.

**Critical interaction decision:** The full-screen announcement is a **pre-run start state** with an explicit `Begin`/`Continue` input; the school clock does not advance while gameplay control is unavailable. A click or Enter should dismiss it immediately, acquire/restore pointer lock according to the existing game flow and start the timed leg only when playable. On repeated retries, the same announcement may appear in a more compact skippable form; never impose an unskippable 1–1.5-second delay before every retry. If the current start/menu flow already handles pointer lock, adapt the presentation to that flow rather than constructing a competing pause system.

After dismissal, the announcement may fade rapidly while gameplay continues, **but it must not block input, consume significant deadline time or obscure the route for longer than a moment**. Remove the old persistent center-screen objective label. The top-right panel remains the reliable reference for class/room/time. A subtle one-off accessibility label is acceptable if it does not persist center-screen.

## 5. Wireframes (schematic, not final artwork)

Normal top-right panel:

```text
┌────────────────────────────┐
│      THE SCHOOL DAY        │
│        ╭────────╮          │
│        │   XII  │ 08:23    │
│        │ IX  ● Ⅲ│          │
│        │   VI   │          │
│        ╰────────╯          │
│  BELL IN 00:37             │
│  MATHEMATICS               │
│  Room 25 · 09:00           │
│  ──────────────────────    │
│  09:00 Maths       NOW     │
│  10:15 Latin       NEXT    │
└────────────────────────────┘
```

Critical state uses the same layout. The clock ring becomes visibly red/pulsing, the countdown gets stronger and `BELL IMMINENT` appears. Preserve content position to avoid jitter.

Opening announcement:

```text
                 THE SCHOOL REQUIRES YOUR PRESENCE

                           MATHEMATICS

                            ROOM 25

                        BE SEATED BY 09:00

                         [ BEGIN LESSON RUN ]
```

This is **not** an instruction to play an actual classroom lesson—`Begin` starts the trip to class.

## 6. Technical boundaries

- **Presentation-only:** adapt existing `GameUI` or its owned view components/CSS. Avoid extending `World`, `Level`, `SchoolClock` or `GameSession` unless needed for a minimal read-only interface, and explain any exception.
- Clock hands, countdown, urgency and announcement data must derive from existing current school time, class definition and session phase. No independent timers or duplicated deadline logic.
- Preserve both standalone challenge URLs, `/?level=4&mode=day`, optional exploration mode, Maths → Latin handoff, retry-Latin-only checkpoint, restart-day semantics, pause/resume, focus and loading-hold fairness, and 600 ms stall compensation.
- Keep existing debugging controls and display (`V` collision toggle). Do not edit the world art, doors, navigation, room numbers or streaming configuration.
- Avoid creating unnecessary browser rendering work each frame: adjust clock hands efficiently, use CSS transform for gentle pulse where appropriate, and respect reduced-motion preferences.

## 7. Acceptance and verification

1. Opening Mathematics shows a dramatic announcement, but no school time is lost before the player gains control. Enter/click starts promptly. Repeat retries can be dismissed immediately.
2. Starting Latin after Mathematics displays Latin and Room 42, not Mathematics/Room 25, in both announcement and timetable. Latin retry also shows correct class and checkpoint.
3. Analog hand angles match fixed clock test values (for example 09:00, 09:45, 10:15). Digital `HH:MM` agrees with the authoritative clock.
4. Urgency transitions around remaining 10 seconds and 5 seconds are correct, deterministic and visually distinct. At 10 seconds: warning; at 5 seconds: critical. The existing deadline remains authoritative.
5. Clock/countdown visibly freeze during pause, focus interruption and loading holds, without drifting; a forced stall retains the existing fairness protection.
6. The primary countdown and destination remain legible on ordinary desktop and narrow screens. No critical environment features are hidden by the panel.
7. With reduced-motion enabled, urgent contrast and text remain obvious while pulses are disabled.
8. No new canvas/WebGL resources are leaked; rendering and input remain normal. All relevant Node and Chrome regressions pass.
9. Capture real screenshots of beginning-of-leg, normal, warning, critical, Latin handoff, and narrow viewport. Owner visually approves before commit.

## 8. Explicit exclusions and decisions deferred

No extra classes or schedule progression changes; no deadline retuning; no saved game system; no NPCs; no audio or ticks; no additional world geometry; no irreversible failure penalties; no full-screen alarm during ordinary play; no new model cache or rendering architecture. The owner may decide later whether to add a quiet bell/audio option, additional timetable entries, or an in-world wall-clock motif.

## 9. Coding-agent handoff principle

ChatGPT owns specification, UX design, architecture decisions and documentation. Codex is used **only for implementation, runtime debugging, executing tests and evidence capture**. Implement this approved document without reopening planning. Stop for owner visual review; no automatic commit or push.

## Implementation verification

The timetable reads the current session snapshot. The analog hands follow the same displayed school minute as the digital clock. The countdown rounds up to the next displayed second, while urgency uses the exact remaining time. On narrow screens the compact panel moves to the lower right to leave the upper sightline clear. The existing door interaction hint still appears when a door can be operated.

Node passed 138 tests, including fixed hand positions, the exact warning and critical boundaries, and pause and retry behavior. The shared Chrome suite passed 108 tests. A separate live Chrome run completed Mathematics and Latin, verified the Room 42 handoff and three Latin-only retries, exercised Restart Day, and checked both standalone starts and exploration. The clock stayed frozen while pointer lock was unavailable and during a forced streaming hold. With approximately 250 ms left, a 600 ms injected renderer stall left approximately 199 ms on the authoritative clock. Chrome also verified the compact layout at 390 × 844 and that reduced-motion mode disables the pulse.

### Chrome captures

- [Opening Mathematics announcement](references/school-clock-presentation/opening.jpg)
- [Normal countdown](references/school-clock-presentation/normal.jpg)
- [Amber warning](references/school-clock-presentation/warning.jpg)
- [Red critical state](references/school-clock-presentation/critical.jpg)
- [Latin handoff](references/school-clock-presentation/latin-handoff.jpg)
- [Narrow viewport with reduced motion](references/school-clock-presentation/narrow.jpg)
