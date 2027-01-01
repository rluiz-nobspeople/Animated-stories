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

## 2027-01-01

- R: male narrator for this set (Duarte in PT-PT, Fable in EN).
- The set from the storytelling article is now: short 1 (the pilot, "Perdi a sala em dois minutos"), the main video in 16:9, short 2 about his grandfather ("Quatro anos de escola"), short 3 (the mountain) and short 4 (around the fire, from R's own idea). Scripts approved as `content/rascunhos/guioes-artigo-storytelling-v5.md`.
- R gave the opening line in his own words and the grandfather's trades: a tough country man, farmer, timber grower and tailor. The story of Susan Weinschenk was taken out of every video, and so was a piece of advice C had added.
- R keeps the Portuguese spelling from before the orthographic agreement in narration and captions: "é uma das minhas marcas".
- Stage names in Portuguese follow the mountain: contexto, subida, cume, descida, chegada.
- The grandfather's figure: three proposals shown; R chose A (flat cap, waistcoat, measuring tape) without the moustache. Everything else about his look is C's invention.
- Short 2 was built from scene records in a new generic player (`src/film.html`), not by hand. The pilot still plays in `src/short.html`: phase 1's own proof (the pilot rebuilt from records) has not been done.
- Short 2 draft v1 sent in both languages. The English narration runs 42 s against a 35 s target; R: keep it at 42 s with the approved text.
- The English mix came out about 3 dB under the target level, in the pilot too. `src/audio.py` now lifts a quiet mix with a limiter; the Portuguese mix is unchanged.
- Where things run: the engine was installed on R's Windows computer and builds there with one command. Backups of finals go through the Google Drive disk on that computer; a cloud session can only carry files under about 7.5 MB.
- Medium refuses automated readers: the article was read through the real browser on R's computer. Sources from sites like that enter as text.
- R asked for the remaining videos to be built without waiting for his review of short 2 (2027-01-01). Shorts 3 and 4 and the main video were built as draft v1 in both languages on the same player.
- Lengths were not cut to the targets: short 3 runs 51 s in Portuguese and 48 s in English (target 45), short 4 runs 43 s in English. The approved text was kept; shortening is R's call.
- The main video is 16:9, with captions in a band under the picture, cut automatically at punctuation. The mountain is the map of the film: it comes back each time a stage starts.
- Every picture detail in these three videos is set dressing chosen here, not from the source: the icons under the mountain, the fire and the silhouettes, the bubbles of "another time", the cogs, the wall of ice, the team, the formulas, the room. The only on-screen claim is the Freytag credit, which was in the approved script.
- The mix now stops half a dB lower, because the AAC encode was pushing peaks to the -1 dB limit.
- Storage is now by month, week of the month and series title (R, 2027-01-01). A series is the main video and the shorts from one source. The storytelling article's series is "A montanha que o meu avô me ensinou", stored under `2027-01/Semana 1/`; the pilot belongs to it as short 1. The week by days of the month and the `apoio` subfolder for sheets and other support files were chosen here.
- R: change the route, work in local sessions (2027-01-01). The 10 MB limit belongs to the Drive connector of a cloud session, not to Drive. Video work now runs in sessions on R's computer, where the Drive disk has no such limit. That a cloud session stays for text, and the fast forward to `main` before a build, were written here.
- R reviewed the draft v1 of shorts 2, 3 and 4 and of the main video (2027-01-01): "não tenho comentários, os vídeos ficaram muito bons". No scene changes. That the lengths stay as built (short 3 at 51 s and 48 s, short 4 at 43 s in English) is C's reading of "no comments", not something R said.
- R: prepare the finals (2027-01-01). `src/voice.py` gained the Azure Speech route, chosen with `VOICE_ROUTE=azure` and a key in `.env`. Tested against a stand-in server only; no key was in place.
- R chose Azure for the PT narration, then said he has no Microsoft subscription and does not want to create one (2027-01-01). The Azure route stays in the code, unused. He asked to explore Google or Anthropic voices: Anthropic has none; the Google options are in `docs/VOICES.md`. A new PT-PT voice needs his approval by ear.
- R will not open a Microsoft or Google billing account for the PT-PT voice. After four auditions of open voices on his computer he chose his own voice, cloned with Sopro V2 from his reading (audition v4 C: "adorei a C, vamos lá fazer um piloto com esta voz"). C built the route into the engine as the voice `ricardo`, with several takes per line and a word check, and made pilot v1 of short 2 in PT. Chosen by C without asking: short 2 as the pilot (the auditions used its lines), the seeds, the check thresholds, and a speech recogniser installed in the voices environment. The pilot waits for his ear. See docs/VOICES.md.
- R approved the pilot: "está aprovado, fica a voz PT-PT". The PT-PT male narrator for published videos is his own cloned voice (`ricardo`). Duarte stays for drafts only.
- The whole series is now built in PT with R's voice (2027-01-01): `<title> PT voz Ricardo v1.mp4` for short 1, short 3, short 4 and the main video, next to the pilot of short 2, all in the series folder in Drive with contact sheets and narration in `apoio`. Decided here without asking: the file names; line 34 of the main video chosen by hand; the main video narrated one pass per command and rendered in eight parts (`scripts/render_parts.sh`) because one command on his computer may not run longer than ten minutes; and a one line change in `src/audio.py` (the ducking curve smoothed with `fftconvolve` instead of `np.convolve`, same numbers to 1e-15, 7 s instead of more than ten minutes on a three minute film). Waiting for his ear. See docs/VOICES.md for what to listen for.
- R on openings and endings (2027-01-01): "Os vídeos devem começar por enunciar um problema, que será o problema para o qual iremos apontar uma solução no final. No final devemos acabar com um fundo com o logo da NBP, o QR code para a nobspeople.com e uma mensagem de para mais exemplos de como criar produtos, equipas eficazes, IA e Agentes visitem nobspeople.com". Both are now rules in CLAUDE.md.
- End card, proof v1 (same day, waiting for R): a still, not yet in the player. `A montanha que o meu avô me ensinou cartão final NBP prova v1.jpg` in `apoio`, four frames: dark ground in PT, light ground in PT, dark in EN, dark in 16:9. Built from the NBP design system read through the artifact connector: the wordmark "No Bullshit People" in Archivo at weight 900 and 70% width, "People" on the highlight, the square full stop; colours ink #121212, paper #F3F2EE, highlight #D7FF3A; the address on the highlight; the QR on a paper tile with the hard 6 px shadow. The QR holds `https://nobspeople.com` (version 3, error level H) and was read back from each rendered frame, also at a third of the size. Chosen here, his to change: the wordmark instead of the business lockup "NoBS People"; the message in his words, ending in the address; the line beside the QR ("Ou ler o código com a câmara"); no marker line, because no Portuguese tagline is approved.
- Open on the card: dark or light ground; whether the narrator reads the invitation; how long it stays; "visitem" (his word) against the "tu" of the narration; whether a phone short needs the QR at all, since its viewer is holding the only camera. The fonts (Archivo, JetBrains Mono, both under the Open Font License) must be files in the repository before the card goes into the player, so a render does not depend on the network.
- R on proof v1 of the end card (2027-01-01): "No bullshit people pode ser muito forte. Prefiro usar o NBP e mudar a mensagem para o que os ajudamos a fazer, algo do género \"Ajudamos a criar e escalar experiências, produtos e equipas\"", with variants welcome if they are good hooks for people who feel the pains NBP solves with consulting, development and training. So: the wordmark is out of the videos, the monogram "NBP" is in, and the invitation ("para mais exemplos ... visitem") gives way to what NBP helps to do. The rule in CLAUDE.md was rewritten to match.
- End card, proof v2 (same day, waiting for R): `A montanha que o meu avô me ensinou cartão final NBP prova v2.jpg` in `apoio`, dark ground, three message variants in 9:16 and the third in 16:9. The monogram follows the design system's own component (tile, "NBP" at 45% of the side, highlight square at 12.5%). Variant 1 is his sentence as the headline. Variants 2 and 3 put a question first ("O produto não sai do papel?", "Muita reunião, pouco produto?") and his sentence under it. Both questions are mine, not his and not from any source; so is the line "Consultoria · Desenvolvimento · Formação", built from his three words. The QR (same code as v1) was read back from every frame.
- R on proof v2 of the end card (2027-01-01): "Gosto". He did not name a variant. Taken as yes to the card with variant 3, the one recommended to him ("Muita reunião, pouco produto?" over his sentence); it is one constant in `src/film.html` if he meant another.
- The card is in the player (same day): `"outro": {"card": "nbp", "secs": 5}` in a record adds it after the last scene. Rendered from the player it matches the approved proof, and its QR reads `https://nobspeople.com`. The English card says "Lots of meetings, little product?" over "We help you build and scale experiences, products and teams." (adapted here, not seen by him yet).
- Pilot of opening and ending, short 2 (same day, records only, not built): a new first scene in a meeting room of today (presenter at a slide, three people not looking, a question mark) with the line "Achas que prender uma sala é um dom com que se nasce?" ("Think holding a room is a gift you are born with?"). The line is Claude's, not from the article; the video's own line 7 ("Observava as pessoas, estudava-as, e praticava.") is the answer. With the card the short goes from 38.4 s to about 47.5 s in PT, well over its 35 s target: his to accept or cut.
- The new line's length in `timing_pt.js` and `timing_en.js` is an estimate (marked `"estimated": [1]`) until it is narrated. To keep the eight takes he approved, narrate the new line by itself and put it in front of them: a full pass with nine lines would change every take, because a pass is one seed for the whole script in order.

## Open

- Gesture approvals, one by one (R had not found the files the first time; they were sent again).
- Music source. (The narration licence question is closed for the male PT-PT voice: R's own, open source route. Azure Speech stays in the code unused. Raquel, the female PT-PT voice, is still a Microsoft voice.)
- Channel niche, name and language.
- Phase 1 of docs/PLAN.md: the pilot rebuilt from records, so that one player serves every video.
- Before publishing: R's ear on the four PT renders in his voice (and "eureka" in line 21 of the main video), the three motion flags of short 1 in that voice, and the music source. The English renders are still the draft v1 files, and the English main video v1 has no backup copy.
- Whether the article text goes into the repository (it is public).
