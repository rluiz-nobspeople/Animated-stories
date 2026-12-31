# Music

## Decision

Keep the code-generated bed and variants of it for now. Ricardo will look at open-licence music or buy libraries himself later (2026-12-31). When he brings tracks, the cuts are synchronised to the narration lines.

## The generator (`src/audio.py`)

100 bpm, 0.6 s beat, 2.4 s bars. Layers: sustained pad, plucked arpeggio, legato melody with vibrato, felt kick, brushed off-beats, soft bass, one shared reverb. Bells mark interface moments (clock, card flips, end line); a soft whoosh marks each staging cut.

Version 1 was one loop with a constant kick. Ricardo asked for variation and more flow, so version 2 follows the story in sections:

| Scenes | Moment | Music |
|---|---|---|
| 1 | Confident | Light arpeggio, no drums |
| 2 | Doubt | Minor chords, sparse arpeggio, melody enters |
| 3 | "I stopped." | Almost only the pad, so the line can breathe |
| 4, 5 | Ask and listen | New chords, calm melody, very soft drums |
| 6 | The mockups | Builds: full arpeggio, bass, rising melody |
| 7 | The ice breaks | Fullest point, melody an octave up on the repeat |
| 8 | Closing line | Resolves on the home chord |

Inside a section, every second pass through the chords is a variation: the arpeggio reverses and the melody shifts.

Mix: music ducks to about a third under narration with half-second ramps. Target level about -19 dB mean, peak below -1 dB.

## Next step for the machine

Turn the generator into four ready moods chosen per scene in the scene record: lively, intense, serious, celebration. Today the sections are written for this one short.

## Open library tried and set aside

Incompetech (Kevin MacLeod): CC BY 4.0, commercial use allowed with a credit line in the video description. Sixteen tracks were auditioned in four moods. Drawbacks: very widely used, so it can sound familiar. Pixabay was not reachable from the cloud workspace. Free Music Archive varies track by track and some licences forbid commercial use.
