# Working in this repository

This is Ricardo Luiz's pipeline for animated story shorts (Idea H in his idea backlog). Read `docs/PLAN.md` first. It says what is engine, what is still hand made, and which phase is next. A video is one data file, `content/<slug>/script.json`; its format is in `docs/SCENE_SPEC.md`.

## How Ricardo works

- Research and agree on a plan before building. Ask before large builds; proceed on clear, cheap steps.
- Proof of concept first: one scene, one audition, one gesture reel. Change until approved, then build the rest.
- He writes in Portuguese (Portugal) and sometimes English. Answer in the language of his last message.
- Never use em dashes in anything written for him or for the videos. Use commas, colons or parentheses.
- Never overwrite a file he has already seen. Add a version to the name (`... v4.mp4`).

## Rules for this pipeline

- No generative video. Animation in code only.
- Every video request states the narrator: female or male. Voices are in `docs/VOICES.md`.
- Every `at` in a timeline is a fraction of the narration line's measured length, never seconds. That is what lets one set of scenes render in both languages. The one exception Ricardo approved (2026-12-31): `"in"` and `"out"`, the cuts into and out of a scene, with an offset of a fraction of a second for staggers (`"in+0.15"`). Never use them to place something on a word.
- A new video is a new `script.json`, not new code. Code changes only to add a library piece (staging, character, pose, motion, prop, mood) in `src/library/`, and after any change to the engine or the library `node scripts/accept.js pt` and `en` must still pass.
- English is adapted, not translated. One render per language. One channel per language.
- Every claim, name and number in a video comes from the source or from Ricardo. Flag anything you added.
- Characters: stylised figures (tall head, column body, tube arms), warm paper palette. Do not go back to paper-cut blobs or realistic busts; both were rejected. See `docs/MOTION.md`.
- A new gesture goes into the library with anticipation, eased action, overshoot, settle and return, and must pass `node src/render.js check`.
- Each video brings one or two new pieces (staging, prop, gesture) so the channel does not look templated.

## Checks before sending anything

1. `node src/render.js check`: fix flags or name the ones left.
2. Stills at the middle of every line and around every cut, viewed as a contact sheet.
3. Duration, streams and level of the final file (mean about -19 dB, peak below -1 dB).
4. English mix transcribed back. For PT-PT say that the recogniser is unreliable and Ricardo's ear is the check.

## Honesty when reporting

You only see still frames and cannot hear. Say so, say what you did check, name what he should watch or listen for, and say what you decided without asking. When something fails, find the cause before calling it blocked: the Microsoft voices were once reported as blocked when the real problem was a certificate setting on our side.

## Secrets

The Azure Speech key belongs in Ricardo's environment (`.env`, never committed). Do not ask for keys in chat and do not print them.
