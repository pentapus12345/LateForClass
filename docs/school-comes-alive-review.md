# The School Comes Alive

> **Update, 18 December 2026.** [Play the current eight-class day](http://localhost:8090/). The Great Changeover, SHORT WAY self-sighting, Institutional Conduct and Paper Trail are on the main path. The [current timetable](../ROADMAP.md) and [recorded audio credits](../assets/audio/README.md) supersede the historical scope below. The earlier walkthroughs document their original builds.

## Original milestone review

Implemented sound, four animated inhabitants, and timing and interaction feedback in the existing school. The milestone is ready for owner review.

## Play and review

- [Standard six-class day](http://localhost:8092/) starts in Reception. Walk toward the Cloister for stone steps and outdoor air. Open the Mathematics door to hear the latch and hinge. Let the clock reach the deadline to hear the bell and see the late result.
- [Untimed walk](http://localhost:8092/?level=4&mode=explore) is the route used in the recording. The pupil is to the right of the Reception route. The Science master walks beside the East Range vestibule, the attendant carries a book along the Library Gallery wall, and the reader walks west of the Great Hall tables.
- [Seven-class Conduct day](http://localhost:8092/?level=4&mode=day&experiment=conduct), [Prefect practice](http://localhost:8092/?level=4&mode=practice&experiment=prefect), [Paper Trail practice](http://localhost:8092/?level=4&mode=practice&experiment=paper-trail), and [SHORT WAY self-sighting](http://localhost:8092/?level=4&mode=explore&experiment=self-sighting) keep their existing entries.

| Evidence | What it shows |
| --- | --- |
| [First-person walk with game audio](references/school-comes-alive/first-person-walk.mp4) | One uncut 50-second Chrome run from the ordinary exploration spawn via Reception, Cloister, Mathematics, Library Gallery and Great Hall. Movement and camera turns were driven through keyboard input. The soundtrack is the game's live master output captured in Chrome. |
| [Inhabitants side by side](references/school-comes-alive/inhabitants.mp4) | Short simultaneous excerpts from the walk showing the pupil and the Hall reader. |
| [Bell at the Mathematics deadline](references/school-comes-alive/bell.webm) | The live browser mix just before 09:00 and through the two strikes and their decay. The clock reached the deadline naturally. |
| [Reception frame A](references/school-comes-alive/reception-1.png) · [Frame B](references/school-comes-alive/reception-2.png) | The pupil from the same viewpoint while walking and at the end of the route. |
| [Great Hall frame A](references/school-comes-alive/hall-1.png) · [Frame B](references/school-comes-alive/hall-2.png) | The reader's end-of-route movement seen from the Hall aisle. |

The default volume is 55%. **Options** saves **Sound volume** and **Mute** with the other controls. Browser capture verified the sound track contains the footfalls, latch, and area transitions from the normal walk. Audio analysis measured a peak of −9.8 dBFS in the walk and −11.6 dBFS in the deadline clip. The timbre, balance, and headphone experience remain for owner audition.

## Implementation and behavior

- Steps alternate on actual grounded displacement. Stone, boards, steps and lawn use distinct sounds. The contact surface is checked at footfalls against the existing colliders. The area bed crossfades across courtyards, corridors, Library Gallery, Great Hall and the tower. Synthesis supplies the sounds locally. Doors sound when the player opens the latch and swings the leaf. Doors restored by streaming or reset are silent.
- Active play unlocks browser audio. Pause, loading holds, focus loss, retry, and unload stop or release the associated sound. Result and dialogue cues may finish while their screen is open. Each attempt can ring once, when its authoritative session enters the late phase. A later retry can ring at its own deadline.
- Four original silhouettes use short deterministic movement loops, planted rests, turns, gait and book-checking gestures. Route probes checked floor support and clearance across all four paths before placement. The figures have no colliders, and their resources are released on area unload. They share the existing scene and portal passes.
- The result screen shows the arrival margin in active seconds from the school clock. For a late result at the deadline, it reports that the bell rang before arrival. The existing paperwork and prefect text confirmations are accompanied by short cues. Retry keeps the established checkpoint and attendance rules.

## Verification

The starting checkout was `342c2a3`. The owner supplied the specification in a nested folder, which remains intact. The canonical copy is [here](milestone-school-comes-alive.md). I saved a recoverable local patch and archive of the supplied files before editing.

| Run | Result |
| --- | --- |
| Baseline | 172 shared Node checks, eight focused experiment checks, and six SHORT WAY Node checks. In Chrome I walked Mathematics through to Latin, and opened Conduct, Prefect practice, Paper Trail and self-sighting. |
| Combined regression | 172 shared Node checks and 140 shared Chrome checks. The Node campaign test covers all six results, multiple retries and Restart Day. The after-change Chrome walk from the standard root completed Mathematics and advanced to Latin. |
| Conduct | Chrome verified all seven results with staged earlier classroom arrivals. In the final leg I used keyboard input to cross the gate, verified refusal and suspended clock, retried with six attendances retained, collected and presented the pass, walked into C-104, and saw Day Complete. |
| Paper Trail | A fresh end-to-end Chrome run used keyboard traversal from C-104 to the Book Office and Catalogue Room, finishing with 46.4 active seconds left. |
| Portals and streaming | Six standalone SHORT WAY Node checks, four standalone Chrome checks, and the shared balcony and courtyard cases passed. Chrome also rendered the live self-sighting avatar while walking in the Hall after entering the test viewpoint. A separate lifecycle probe verified the Library Gallery figure detached, its geometry disposed, and a new figure was created on re-entry. |
| Sound and timing | The browser test verified gesture unlock, zero continuing world sources after pause, zero sources while muted, one bell at the actual deadline, and no repeat on Retry. Eleven focused Node checks covered the new sound, animation and timing logic plus the existing experiments. |

Early recording attempts drifted into the East Range stair approach or stopped at a steering dead zone in the test driver. The completed recording uses a ground-corridor line and aligned turns. The initial staged Conduct test also had to resume explicitly after the streamed checkpoint reset. These reruns are separate from the reported successful checks.

## Performance

Chrome on the local Mac at 1440×780 for the fixed views. Cold transfer includes HTTP response overhead. Fixed-view CPU numbers are render submission times from 36 samples per setting, with the camera and active areas held constant.

| Measurement | Baseline or figures hidden | This build or figures visible |
| --- | ---: | ---: |
| Standard cold startup transfer | 8,391,258 B | 8,414,696 B |
| Mathematics route median callback interval | 16.7 ms | 16.7 ms |
| Mathematics route p95 callback interval | 16.8 ms | 16.7 ms |
| Mathematics route worst callback interval | 33.4 ms | 66.7 ms |
| Reception fixed view median CPU and draw calls | 3.2 ms / 1,869 | 3.4 ms / 1,939 |
| Great Hall fixed view median CPU and draw calls | 3.3 ms / 1,802 | 3.5 ms / 1,870 |

The startup increase is 23,438 B. The measured cold total is 26,088 B over the 8 MiB target. Startup still has 21 live lights and the same two active areas. This batch adds zero GLBs or downloaded audio assets. The runtime voice cap is eight, and the recorded walk peaked at three. The screen capture run had 16.7 ms p95 callbacks and a 917 ms outlier while recording. The unrecorded route had a 66.7 ms maximum, so sustained stalls did not reproduce there.

The optional eighth-class campaign was deferred. Paper Trail remains available as standalone practice. The ordinary and Conduct schedules retain six and seven lessons respectively. The low-poly figures and the sound mix need the owner's aesthetic review. Changes remain uncommitted.
