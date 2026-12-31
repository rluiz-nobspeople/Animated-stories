# Decision log

Newest at the bottom. "R" is Ricardo, "C" is Claude.

## 2026-12-30

- Idea registered as Idea H in the backlog. Provisional score 14 of 25. C recommended: build the machine after the proof, not before; one own channel; long video for revenue and shorts for discovery; creator offer aimed at podcasters, newsletter writers and trainers.
- R wants a pipeline pilot right away and plans two podcast channels next.

## 2026-12-31

- R: no generative video, animation only.
- R defined the flow: take existing content, extract the main story and 1 to 3 shorts, script each, choose visual style, music and narrator voice, export PT-PT and EN.
- Source for the pilot: R's Medium article on the five stages of storytelling. Short 1 approved with the script as drafted.
- Style round 1 (paper cut, chalk, poster): only paper cut is a possible base; characters must not look childish.
- Style round 2 (realistic busts in three treatments): better, but anatomically wrong, arms above all.
- Style round 3: characters inspired by the article's own illustrations. Accepted ("tudo bom" after the full short).
- EN voice: Fable. PT voices: all open-source ones rejected; Microsoft Raquel (slower) and Duarte approved.
- R agreed to the motion approach: rig with fixed bones, gesture library approved once, gestures driven by script intent, automatic checks.
- Short v1 built in both languages. R: very good, music should vary and flow more. v2: sectioned music.
- R asked for open-library samples; 16 Incompetech tracks auditioned. R: leave it, use the generated music and variants for now, he will choose or buy libraries later.
- R: narrator gender is an option on every request.
- v3: scene 2 metaphor is now A on the screen and B? in the audience's mind; clients spread out in the side view; ice wall appears in scene 4, cracks in 5, breaks in 7. R: all good.
- R: move to Git or Claude Code and keep the structure and suggestions in skills and markdown files. This repository is the result.

## 2026-12-31, phase 1 (in the repository)

- R asked for phase 1 of docs/PLAN.md: scenes as data, the pilot rebuilt from the data file alone, a format proposal approved before building. Narrator for the request: male (Duarte, Fable).
- Setup in the cloud workspace: the Microsoft voice host was refused by the network policy (not a certificate problem this time). R approved a cloud environment `animated-stories` that allows `speech.platform.bing.com`; with `EDGE_CA_BUNDLE` set the voice works.
- The hand-coded code in the repository reproduces the two v3 videos R sent (every frame, lowest PSNR 47.8 dB, so differences are at compression level).
- R approved the format in docs/SCENE_SPEC.md and the list of blocks. Changes from the draft: `in` and `out` cut anchors with short offsets in seconds (a narrow exception to "never seconds"), a first pose without `at`, `hold`, `with`, `motion`, props kept across scenes with `keep` and given `events`, `cut` as `open`, `none` or `fade`, cast as roles mapped to library characters.
- C chose, without asking: the ids of the four characters (`teal-wavy`, `coral-bob`, `navy-beard`, `mustard-curls`) and the names of the eleven poses that were inline code; the seven music moods are the pilot's sections as they were; the channel profile stays for phase 3; clock readings are prop events (`"do": "show"`), not nested arguments as in the proposal.
- Result of the acceptance test (`scripts/accept.js`, every frame, PT and EN, at the line lengths of v3): PT identical pixel for pixel on all 1138 frames; EN identical on 1205 of 1208. On EN frames 705 to 707 the label "2 days later" sits a fraction of a pixel apart (about 400 to 620 pixels in a 215 by 36 box). Cause found: Chromium keeps fonts by size rounded to a hundredth of a pixel and reuses the first exact size seen, so under the slow zoom a text's exact size depends on what the page drew before. In a clean browser both players draw those frames identically. Motion check identical, audio mix byte-identical (music and cues; checked with the same narration files on both sides). The one flag is the known one: the clap of the third client in scene 7.
- Files built from the script: `Perdi a sala PT v5.mp4` (37.93 s, mean -19.3 dB, peak -1.4 dB) and `I lost the room EN v5.mp4` (40.27 s, mean -22.3 dB, peak -0.9 dB), both at the line lengths of v3 (`SKIP_VOICE=1`). Same figures as v3. Against the v3 files: picture PSNR 51 dB on average, lowest 47.8 dB (compression only). The EN mix transcribed back matches the script on all eight lines. The PT narration is a new take of the same voice, so it is not sample-identical to v3; R's ear is the check.
- Found on the way: the Microsoft voice does not always come back the same length (line 5 measured 5.05 s instead of 5.04 s), and every build rewrites the timing file. The acceptance test therefore reads the timing from the pilot commit.

## Open

- Gesture approvals, one by one (R had not found the files the first time; they were sent again).
- Narration licence route (Azure Speech) and music source.
- Channel niche, name and language.
- Phase 2 of docs/PLAN.md: shorts 2 and 3 from the same article.
- English level of the mix (about -22 dB mean, -0.9 dB peak) against the target in CLAUDE.md.
