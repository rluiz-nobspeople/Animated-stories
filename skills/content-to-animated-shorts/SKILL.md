---
name: content-to-animated-shorts
description: Use when Ricardo wants existing content (article, podcast, talk, video) turned into narrated animated story shorts or a long video, in PT-PT and EN. Runs the flow from extraction to export.
---

# Content to animated story shorts

Turns something that already exists (an article, a podcast transcript, a talk) into narrated, animated story videos for YouTube, Instagram and TikTok. European Portuguese and English come from the same scenes. This skill is the director. Motion rules are in `rigged-character-motion`, narration and mixing in `film-voiceover-mix`, frame capture in `html-scene-film-render`. The code lives in the `Animated-stories` repository (rluiz-nobspeople/Animated-stories): read its `CLAUDE.md` and `docs/PLAN.md` first when it is available.

## Fixed decisions

- No generative video. Animation in code only.
- Style, voice and music belong to the channel, chosen once and kept in a channel profile. Variation between videos comes from the story and the scenes.
- English is adapted, not translated: the hook and the expressions change. One render per language, one channel per language.
- Shorts are for discovery; the long video is where the revenue is. Plan one long video and several shorts from each source.
- Every video brings one or two new pieces (staging, prop, gesture) so the channel does not look templated or mass produced.

## The flow, and where Ricardo decides

| # | Step | Out | Ricardo |
|---|---|---|---|
| 1 | Ingest | Clean text with source and author | |
| 2 | Extract | The main story and 1 to 3 short candidates, each with hook, length and why it stands alone | Picks which go ahead, and the narrator: female or male |
| 3 | Script | A table by scene: what we see, narration in each language, on-screen text | Approves the text |
| 4 | Style | Proposals on one test scene | Once per channel |
| 5 | Voice | Numbered audition | Once per channel |
| 6 | Music | Mood per scene | Once per channel |
| 7 | Render | Draft with narration, music, captions | Watches and comments |
| 8 | Export | PT-PT and EN files, title, description, hashtags, credits | Final review |

Ask the narrator question on every request. Ask at most a few questions per round, and start the work in the same reply when the request is clear.

## Extraction

- Read the whole source. If only an outline could be fetched, say so and ask him to correct facts: it is usually his own story.
- Find the one real anecdote with tension and a turn. That is the main story. Shorts are moments that work without the rest.
- Recommend one candidate for a pilot and say why. A good pilot has tension and payoff and exercises characters, on-screen text and timing.

## Script

- 6 to 9 scenes for a short, one idea per scene, lines of 2 to 6 seconds, written for the ear.
- Hook in the first 3 seconds. End on a line that can stand alone on screen.
- Every fact, name and number comes from the source or from him. Mark any line that is your wording and not his.
- For each scene pick an image that reads without the caption and works in both languages: letters, symbols, objects. Example that worked: "A" solved on the screen, "B?" in the audience's mind, for "solving a problem they did not have".
- A metaphor object should arrive early and change over scenes, not appear at the moment it is named. Example: the ice wall grows when he asks, cracks while he listens, breaks later.
- Portuguese narration runs longer than English for the same text. Check the measured lengths before promising a duration.

## Scenes and timing

- Vertical 1080x1920 for shorts. Captions at the top in short chunks, one at a time, with one highlighted phrase per line.
- Every timeline position is a fraction of the narration line's measured length, never seconds. This is what makes the second language a re-render and not a rebuild.
- Reuse stagings. The pilot needed three: front (screen, presenter, audience in the foreground), side (presenter facing clients across a table), end card.
- Keep people apart enough that arms do not overlap, and keep bubbles clear of props.

## Music

- Follow the story in sections (confident, doubt, pause, listening, build, release, resolve), not one loop.
- Duck under narration with slow ramps. Keep a version of the bed on its own.
- The generated bed is a placeholder until Ricardo brings licensed tracks; then cut to his tracks at the line boundaries.

## Rounds that failed, so do not repeat them

- Flat paper-cut blob people: "for children".
- Realistic busts hand-drawn in SVG: anatomy wrong, arms above all. Stylise instead of chasing realism.
- A constant kick and one chord loop: mechanical.
- Reporting a service as blocked after one failed call. Find the cause first.

## Deliverables and reporting

- Send drafts as soon as they are useful. Version every file name and never overwrite one he has seen.
- With each delivery: what you checked (frames at the middle of each line and around cuts, levels, transcript), what you could not check (motion, sound, PT-PT words), what you decided without asking, and where you expect him to stumble.
- Keep the script table in the reply so he can edit words without watching again.
- Record decisions in the project's idea backlog and in the repository's `docs/DECISIONS.md`.

## Before anything is published

- Narration on a licensed route (Azure Speech for the Microsoft voices).
- Music with a licence that allows monetised use, with credits in the description where required.
- His permission where the content or illustrations belong to someone else.
