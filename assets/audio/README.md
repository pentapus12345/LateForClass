# Recorded school sounds

The runtime loads only `foley.mp3` after audio unlock. The editable takes in `source/` are local and require no account or network connection. Rebuild from the project root with Python 3 and FFmpeg including libmp3lame.

```sh
python3 scripts/build_foley.py
```

The source pages below identify the sounds as [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Retain the credits and source links with future edits.

| Author and source | Selection |
| --- | --- |
| Kenney, [Impact Sounds](https://kenney.nl/assets/impact-sounds), [OGG archive](https://github.com/Boyquotes/kenney-impact-sounds-for-godot/tree/999dd1684873f8b020a3aa5b26e713da21688924) | Concrete for masonry, grass and wood 000–004, carpet 000, 001 and 003. The duplicate carpet takes are excluded. |
| Kenney, [RPG Audio](https://kenney.nl/assets/rpg-audio), [OGG archive](https://github.com/Boyquotes/kenney-rpg-audio-for-godot/tree/22eb79bb843bbcadcaa6ed119353a33265ffad11) | Book flips, book placements and creaks 1–3, cloth, door opening and door closing 1–2 |
| Corsica_S, isolated by Iwan Gabovitch, [42 Snow and Gravel Footsteps](https://opengameart.org/content/42-snow-and-gravel-footsteps) | Snow-covered gravel 01, 03, 05, 07 and 09 for the fine gravel margin |

## Field recordings

FLAC excerpts from the high-quality MP3 previews on Freesound, downmixed to mono at 32 kHz. Times are offsets in the source in seconds. Filenames retain the Freesound ID and zero-based take. No music or continuous ambience is used.

| Recording | Starts | Length |
| --- | --- | ---: |
| [eneahead, blackbird](https://freesound.org/people/eneahead/sounds/472793/) | 2.66, 10.95, 12.46 | 2.12 |
| [Borgory, soft wind in the trees](https://freesound.org/people/Borgory/sounds/751473/) | 3.8, 16.25 | 2.71 |
| [thetrain1919, medium crowd chatter](https://freesound.org/people/thetrain1919/sounds/182738/) | 0.9, 11.5, 29.75 | 2.68 |
| [craigsmith, whispering crowd](https://freesound.org/people/craigsmith/sounds/438384/) | 4.92, 10.57 | 1.90 |
| [DeanHopkins, chalk board writing, Natasha Martinez](https://freesound.org/people/DeanHopkins/sounds/266841/) | 0.84, 5.58, 12.49 | 1.46 |
| [SpliceSound, wooden chair](https://freesound.org/people/SpliceSound/sounds/188204/) | 0.05, 15.22 | 1.05 |
| [olehenriksen, silverware](https://freesound.org/people/olehenriksen/sounds/771253/) | 1.32, 5.1, 12.55 | 1.03 |
| [ST303, mechanical alarm clock](https://freesound.org/people/ST303/sounds/171043/) | 0.17, 5.1 | 2.16 |

The builder removes subsonic rumble, filters distant sounds, adjusts loudness with a peak limit and fades each clip before padding to multiples of 576 ms. The slot offsets and take counts in `SchoolAudio.js` must agree with its printed table. The assembled bank contains 124 slots lasting 71.424 seconds in total. Slots are random access. An individual event plays only the selected excerpt.

The distant voices are non-specific crowd fragments. The page shuffle, book thump and shoe sounds are reused for documents, the countersignature and distant passing pupils. The bell, shutter, brief result cues and prefect's stylised call are still generated in the game.
