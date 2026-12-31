# Music

## Decision

Keep the code-generated bed and variants of it for now. Ricardo will look at open-licence music or buy libraries himself later (2026-12-31). When he brings tracks, the cuts are synchronised to the narration lines.

## The generator (`src/audio.py`)

100 bpm, 0.6 s beat, 2.4 s bars. Layers: sustained pad, plucked arpeggio, legato melody with vibrato, felt kick, brushed off-beats, soft bass, one shared reverb. Bells mark interface moments (clock, card flips, end line); a soft whoosh marks each staging cut.

Version 1 was one loop with a constant kick. Ricardo asked for variation and more flow, so version 2 follows the story in sections. Since phase 1 each section is a named mood in `src/library/moods.json`, and each scene of a script names its mood (`"music": "doubt"`). A new section starts where the mood changes.

| Mood | Pilot scenes | Moment | Music |
|---|---|---|---|
| `confident` | 1 | Confident | Light arpeggio, no drums |
| `doubt` | 2 | Doubt | Minor chords, sparse arpeggio, melody enters |
| `stop` | 3 | "I stopped." | Almost only the pad, so the line can breathe |
| `listen` | 4, 5 | Ask and listen | New chords, calm melody, very soft drums |
| `build` | 6 | The mockups | Builds: full arpeggio, bass, rising melody |
| `release` | 7 | The ice breaks | Fullest point, melody an octave up on the repeat |
| `resolve` | 8 | Closing line | Resolves on the home chord |

Sound cues come from the scenes too: props emit them (clock, card flip, ice breaking, end-card punch line) and every `fade` cut gives a whoosh. What each cue sounds like is the `SFX` table in `src/audio.py`.

Inside a section, every second pass through the chords is a variation: the arpeggio reverses and the melody shifts.

Mix: music ducks to about a third under narration with half-second ramps. Target level about -19 dB mean, peak below -1 dB.

## Next step for the machine

Add four general moods to `src/library/moods.json`: lively, intense, serious, celebration. The seven there today were written for the pilot's story and are named after its moments.

## Open library tried and set aside

Incompetech (Kevin MacLeod): CC BY 4.0, commercial use allowed with a credit line in the video description. Sixteen tracks were auditioned in four moods. Drawbacks: very widely used, so it can sound familiar. Pixabay was not reachable from the cloud workspace. Free Music Archive varies track by track and some licences forbid commercial use.
