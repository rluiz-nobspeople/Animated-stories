# The machine: plan for producing animated story shorts at scale

Written 2026-12-31 after the pilot (one short, "Perdi a sala", in PT-PT and EN). This is the plan Ricardo agreed to move into a repository. It belongs to Idea H in the project's idea backlog.

## Where things stand (2027-01-01)

Read this before the rest: the sections below are the plan as agreed after the pilot and are not all up to date.

- Phase 1: `src/film.html` plays any `content/<slug>/script.json` in both languages and both formats (9:16 and 16:9). The pilot (`perdi-a-sala`) has its records since 2027-01-01, with separator and card, and was built from them in both languages (`Perdi a sala PT voz Ricardo v2.mp4`, `I lost the room EN v2.mp4`): waiting for Ricardo to watch them. So the five videos of the series now have the new structure in PT and EN. `src/short.html` is the old hand-made page, kept for comparison.
- One series exists: "A montanha que o meu avô me ensinou", from the storytelling article, male narrator (in PT-PT Ricardo's own cloned voice, `ricardo`, approved 2027-01-01; Fable in EN). Short 1 is the pilot (`perdi-a-sala`). Short 2 (`quatro-anos-de-escola`), short 3 (`a-apresentacao-e-uma-montanha`), short 4 (`a-volta-da-fogueira`) and the main video (`a-montanha-do-meu-avo`, 16:9) exist as draft v1 in both languages. The approved scripts are in `content/rascunhos/guioes-artigo-storytelling-v5.md`.
- Ricardo reviewed the four drafts on 2027-01-01 and had no comments ("ficaram muito bons"). No scene changes are pending. Every new build still gets a new version in its name.
- Video work runs in sessions on Ricardo's computer from now on (his decision, 2027-01-01; see CLAUDE.md, "Where sessions run"). The main video's draft v1 (Duarte, and the English one) has no backup copy in Drive: it was too large for the cloud route. The PT build in Ricardo's voice is there. A long film is built with `scripts/render_parts.sh` (README, "A long film").
- Not in git, so gone when a cloud container ends: the rendered files (`out/`), the narration audio (`build/voice-<slug>/`) and the text of the source article (read through the browser on Ricardo's computer, never committed because this repository is public). `scripts/build.sh content/<slug> <pt|en> <duarte|fable> "<name> vN"` narrates, times, renders and mixes again in one command.
- Before anything is published: PT-PT narration in a voice that may be published (the drafts use Duarte through the unofficial route), licensed music (the drafts use the generated one), and the pilot short's motion flags (one, `c3F`, with Duarte; three with Ricardo's voice, whose lines 2 to 5 are shorter).
- The PT-PT voice for publishing is settled (2027-01-01): Ricardo's own voice, cloned with an open model on his computer, in the engine as the voice `ricardo`. He approved it on the pilot of short 2 (`Quatro anos de escola PT piloto voz Ricardo v1.mp4`). The other four were rebuilt in PT with it the same day (`<title> PT voz Ricardo v1.mp4`: short 1 at 37.6 s, short 3 at 48.2 s, short 4 at 40.1 s, the main video at 198.3 s) and wait for his ear; every `timing_pt.js` and `voices_used` now says `ricardo`. The draft v1 files in PT keep Duarte's voice. The Azure route stays in the code unused. See docs/VOICES.md.
- Openings and endings (2027-01-01): every video opens on the problem it answers and ends on the NBP card (rules in CLAUDE.md). The card is in the player (`"outro"` in a record, docs/SCENE_SPEC.md) and Ricardo approved its look on a still ("Gosto"). Short 2 is the pilot: built in PT as `Quatro anos de escola PT voz Ricardo v2.mp4` (a meeting room scene as the opening, and the card), which he found very good but without an entrance. He chose the look of the opening separator (`sep`) and approved its question; the test of the whole structure is `Quatro anos de escola PT voz Ricardo v3.mp4` (separator, story, narration, card), which he approved for the other videos once his voice was clean. The voice is now cleaned before the mix (`src/voice_clean.py`, his choice by ear) and short 2 is built with it as v4. Shorts 4 and 3 and the main video are built the same way as v2 (their new lines are proposals, waiting for him, except the main video's closing message, which is his). Next, by his word: the English renders with the new openings and endings (the EN lines go to him first). Still to do in PT: short 1, which has to be rebuilt from records before it can take a separator and a card. Its English line is not narrated (`timing_en.js` holds an estimate). The other four videos and every English render still have the old opening and no card.
- English with the new openings and endings (2027-01-01): shorts 2, 3, 4 and the main video built as `... EN v2.mp4` on his computer and copied to Drive. Waiting for Ricardo to watch them. Short 1 (`perdi-a-sala`) has neither language in the new structure: it must first be rebuilt from records.
- The phase 2 criterion was not measured and would not have been met: each new video still needed new stagings and props written into the player. The library now holds them, so the next test of that criterion is a video from a new source.

## What is already engine and what is not

Reusable today:

- Character rig with fixed bone lengths and a gesture library (docs/MOTION.md).
- Timing driven by the measured length of each narration line, so one set of scenes renders in any language.
- Captions, narration (docs/VOICES.md), a sectioned music generator (docs/MUSIC.md), render, mix, and automatic motion checks.

Hand made in the pilot, and therefore the part that does not scale:

- The eight scenes. Sets, props, metaphors and who does what on each line were written in code, one scene at a time, in `src/short.html`.

## The five parts of the machine

1. **A scene format in data.** Each scene becomes a record: the line in PT and EN, the staging, the characters, the gesture by intent, the prop or metaphor, the highlighted text, the music mood. The engine reads the record. Nobody writes code per video. Draft in docs/SCENE_SPEC.md.
2. **A library of blocks.** Stagings (room with a screen, table face to face, close-up, text card), a cast of characters, gestures, animated props, transitions, music moods. Every new piece made for a video stays in the library.
3. **A channel profile.** Palette, typography, cast, voices, music moods, caption rules. A new channel or a partner creator is a new profile, not a new machine.
4. **A production line with two human stops.** Stop 1: Ricardo picks the story, the shorts and the narrator (female or male, chosen per request). Stop 2: he watches the draft and comments. Everything else runs unattended, up to final files with title, description and credits.
5. **A fixed place to run.** This repository, with the Azure Speech key on Ricardo's side and output to a folder of his. The cloud workspace used for the pilot is temporary.

## Phases

| Phase | Work | Proof it worked |
|---|---|---|
| 1 | Extract the scene format and rebuild the pilot short from the data file alone | It comes out the same as v3 with no new code |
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
