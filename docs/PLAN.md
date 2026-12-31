# The machine: plan for producing animated story shorts at scale

Written 2026-12-31 after the pilot (one short, "Perdi a sala", in PT-PT and EN). This is the plan Ricardo agreed to move into a repository. It belongs to Idea H in the project's idea backlog.

## What is already engine and what is not

Reusable today:

- Character rig with fixed bone lengths and a gesture library (docs/MOTION.md).
- Timing driven by the measured length of each narration line, so one set of scenes renders in any language.
- Captions, narration (docs/VOICES.md), a sectioned music generator (docs/MUSIC.md), render, mix, and automatic motion checks.

Hand made in the pilot, and therefore the part that does not scale:

- The eight scenes. Sets, props, metaphors and who does what on each line were written in code, one scene at a time, in `src/short.html`. (Phase 1, done 2026-12-31, moved them to `content/perdi-a-sala/script.json` and made `src/short.html` a generic player.)

## The five parts of the machine

1. **A scene format in data.** Each scene becomes a record: the line in PT and EN, the staging, the characters, the gesture by intent, the prop or metaphor, the highlighted text, the music mood. The engine reads the record. Nobody writes code per video. Draft in docs/SCENE_SPEC.md.
2. **A library of blocks.** Stagings (room with a screen, table face to face, close-up, text card), a cast of characters, gestures, animated props, transitions, music moods. Every new piece made for a video stays in the library.
3. **A channel profile.** Palette, typography, cast, voices, music moods, caption rules. A new channel or a partner creator is a new profile, not a new machine.
4. **A production line with two human stops.** Stop 1: Ricardo picks the story, the shorts and the narrator (female or male, chosen per request). Stop 2: he watches the draft and comments. Everything else runs unattended, up to final files with title, description and credits.
5. **A fixed place to run.** This repository, with the Azure Speech key on Ricardo's side and output to a folder of his. The cloud workspace used for the pilot is temporary.

## Phases

| Phase | Work | Proof it worked |
|---|---|---|
| 1 (done) | Extract the scene format and rebuild the pilot short from the data file alone | It comes out the same as v3 with no new code. Result: picture identical to the hand-coded code (PT all 1138 frames, EN 1205 of 1208 with three frames a fraction of a pixel apart in one label), same motion check, same audio mix |
| 2 | Make shorts 2 and 3 from the same article | The third takes under 30 minutes with at most two new pieces |
| 3 | Long video in 16:9, channel profile, a batch of 10 | A batch runs without touching the engine |
| 4 | Second channel or first outside creator | Only the profile changes |

The phase 2 criterion decides whether the machine exists. The 30 minutes is a target, not a measurement.

## Risks

- **Repetition.** With few blocks the videos look alike. That tires viewers and is the kind of templated, mass-produced content YouTube stops monetising (the rule applies to the whole channel). Working rule: every video brings at least one or two new pieces and rotates stagings.
- **Metaphors.** Choosing the right image for each idea is the creative part and the hardest to automate. Stop 2 exists mostly for this.
- **Claude cannot see motion or hear audio.** Automatic checks catch mechanical errors. Taste still goes through Ricardo.
- **Licences.** Narration must move to Azure Speech and music to libraries Ricardo chooses before anything is published.

## The production flow (agreed 2026-12-31)

| # | Step | In | Out | Ricardo decides? |
|---|---|---|---|---|
| 1 | Ingest | Transcript, article, PDF or link | Clean text with source and author | No |
| 2 | Extract | Clean text | The main story and 1 to 3 short candidates, each with a hook | Yes, picks which go ahead |
| 3 | Script | Approved candidates | Script by scene: narration, what we see, on-screen text | Yes, approves the text |
| 4 | Visual style | Script | Proposals on the same test scene | Once per channel |
| 5 | Voice | Script | Audition, same line in several voices | Gender per request, voices once per channel |
| 6 | Music | Tone of the script | Mood per scene | Once per channel |
| 7 | Render | All of the above | 9:16 video (16:9 for the long one) with captions | No |
| 8 | Export | Render | PT-PT and EN versions with title, description, hashtags | Final review |

Design rules behind it:

- Style, voice and music belong to the channel, not the video. Variation between videos comes from story and scenes.
- English is adapted, not translated. Scene length follows each language's audio, so there is one render per language. On-screen text is kept separate from the scenes.
- One channel per language.
- No generative video. Animation only.

## Business context (short)

- Shorts pay very little in ad revenue compared with long-form, so shorts are for discovery and the long video is where revenue is.
- TikTok's creator rewards are not available to accounts in Portugal.
- The creator offer (animated versions of a creator's existing content for a revenue share) should target podcasters, newsletter writers and trainers, run as a new channel operated by Ricardo, and come after 10 own videos exist as a portfolio.

Detail and sources are in the idea backlog, Idea H.

## Open items after the pilot

- Ricardo's approval of the six base gestures, one by one.
- Licence route for narration (Azure Speech) and for music.
- Niche and language of the first own channel; the two podcast channels he wants to start are a likely content source.
- English level: the EN mix of v3 sits at about -22 dB mean with a -0.9 dB peak, outside the target in CLAUDE.md (about -19 dB, peak below -1 dB). Phase 1 kept it as it was so the rebuild could be compared.
