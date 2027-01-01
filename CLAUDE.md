# Working in this repository

This is Ricardo Luiz's pipeline for animated story shorts (Idea H in his idea backlog). Read `docs/PLAN.md` first. It says what is engine, what is still hand made, and which phase is next.

## How Ricardo works

- Research and agree on a plan before building. Ask before large builds; proceed on clear, cheap steps.
- Proof of concept first: one scene, one audition, one gesture reel. Change until approved, then build the rest.
- He writes in Portuguese (Portugal) and sometimes English. Answer in the language of his last message.
- Never use em dashes in anything written for him or for the videos. Use commas, colons or parentheses.
- Never overwrite a file he has already seen. Add a version to the name (`... v4.mp4`).

## Rules for this pipeline

- No generative video. Animation in code only.
- Every video request states the narrator: female or male. Voices are in `docs/VOICES.md`.
- Every video request names its series: the title Ricardo gives to the main video and the shorts made from one source. That title names the folder where they are stored. If the request does not give it, ask; do not invent one.
- Every `at` in a timeline is a fraction of the narration line's measured length, never seconds. That is what lets one set of scenes render in both languages.
- English is adapted, not translated. One render per language. One channel per language.
- Every claim, name and number in a video comes from the source or from Ricardo. Flag anything you added.
- Characters: stylised figures (tall head, column body, tube arms), warm paper palette. Do not go back to paper-cut blobs or realistic busts; both were rejected. See `docs/MOTION.md`.
- A new gesture goes into the library with anticipation, eased action, overshoot, settle and return, and must pass `node src/render.js check`.
- Each video brings one or two new pieces (staging, prop, gesture) so the channel does not look templated.
- Every video opens by stating a problem, and that problem is the one the video answers at the end (Ricardo, 2027-01-01). The problem is stated on a separator that opens the video (his word: "separador"), not inside a story scene: `sep` in docs/SCENE_SPEC.md. It is a commercial or product problem of the viewer, asked as a question, not a question about storytelling (his examples: "Com quantos clientes falaste esta semana?", "Quando falas com clientes, só falas tu, ou consegues escutar o que eles têm para partilhar?").
- Every video ends on the NBP card: the NBP monogram, a message aligned with what that video is about (his words: "a mensagem deve estar alinhada com o conteúdo do vídeo"), the line that says what NBP helps people do, the address nobspeople.com and a QR code to it (Ricardo, 2027-01-01). The message is written per video and is his to approve, like any line. Use "NBP", never the full name "No Bullshit People": he finds it too strong for the videos. The brand rules are in the `nbp-brand` skill; the monogram is typographic, never an approximated image. Shape and wording of the card: docs/DECISIONS.md.

## Where sessions run

- Video work runs in sessions on Ricardo's computer (his decision, 2027-01-01): narration, render, mix, checks and the copy to Drive. The engine is installed there, the Drive disk is there, and nothing depends on the size of a connector call.
- A cloud session is for text: scripts, scene records, documents. When a request in a cloud session needs a build, attach his computer (the folder of this repository) or say that the work belongs in a local session. Do not build finals in the cloud container.
- Before building on his computer, bring its copy of the repository up to `main`: fast forward only, and only with a clean working tree. Otherwise say what is in the way.

## Checks before sending anything

1. `node src/render.js check`: fix flags or name the ones left.
2. Stills at the middle of every line and around every cut, viewed as a contact sheet.
3. Duration, streams and level of the final file (mean about -19 dB, peak below -1 dB).
4. English mix transcribed back. For PT-PT say that the recogniser is unreliable and Ricardo's ear is the check.
5. Copy in Google Drive made and its size checked (see below).

## Backup copy in Google Drive

Videos and audio are not in git (`.gitignore`), and a cloud session's files disappear with its container. So everything sent to Ricardo is also copied to his Google Drive before reporting.

- What: final renders, voice auditions, gesture reels, contact sheets, and the narration audio (`.wav`) behind a final render. Not intermediates (`build/`, `node_modules/`, `models/`) and never `.env`.
- Account: Ricardo's work Google account (the `nobspeople.com` one), not his personal Gmail. Before the first copy of a session, check the `owner` the Drive connector returns. If it does not end in `@nobspeople.com`, copy nothing, say which kind of account is connected, and send the files directly.
- Where: `Claude Projects/Animated stories/<YYYY-MM>/Semana <n>/<series title>/`. `Claude Projects` is the parent for all of his projects and this project has the subfolder `Animated stories`. Inside it there is one folder per month (`2027-01`), inside the month one per week of the month (`Semana 1` is days 1 to 7, `Semana 2` days 8 to 14, `Semana 3` days 15 to 21, `Semana 4` days 22 to 28, `Semana 5` the rest), and inside the week one per series, named with the title Ricardo gave it. The main video and its shorts sit together in the series folder; contact sheets, auditions, gesture reels and narration audio go in a subfolder `apoio`. Month and week are those of the day, in Ricardo's time (Lisbon), on which the first file of the series is stored; later versions go to that same folder, whatever the date. Find folders by name; do not create a second one.
- Names: the same versioned name as the file (`... v4.mp4`). Never replace a file in Drive: a new version is a new file.
- How (the route since 2027-01-01, no size limit): on Ricardo's computer. Google Drive for desktop is installed there and signed in to the work account. The Drive shows up as a disk (`G:` when it was set up), with the target folder at `My Drive/Claude Projects/Animated stories/`. Find the disk by its description ("Google Drive"), not by assuming the letter. Copy the file into the series folder without overwriting (`cp -n`), then compare size and checksum with the original. That proves the local copy only: the upload runs after it, so also check with the work Drive connector that the file is in the folder with the same `fileSize` and the work account as `owner`, or say that the upload was not confirmed. If the disk is missing, the Drive app is closed or signed out: say so and do not copy to another account.
- Not the route any more, kept because it was measured: from a cloud session, two Drive connectors are connected, personal and work. A file reference in `base64Content` (with `disableConversionToGoogleType: true`) works only on the personal one. The work connector refuses file references, and a video is too large to send as base64. Proven route: upload to the personal Drive with a file reference, share that file with the work account as reader, then `copy_file` with the work connector into the target folder. Check that the copy's `owner` is the work account and that its `fileSize` equals the local size.
- Clean up after the cloud route (Ricardo's rule): once the copy in the work account is checked, trash the staging file in the personal Drive. Staging files go in the root of the personal Drive, with no folder of their own. If the copy or the check fails, leave the staging file and say where it is.
- Report: give the Drive link of each copy, or say plainly that the copy failed and why. If the session has no Drive connector, say so and send the files directly.

Measured limit: the Drive connector refuses any call over 10 MB, which leaves room for about 7.5 MB of file. A 3.4 MB mp4 went through. The 9.3 MB pilot short (38 s) was refused, and a tighter encode of it still came to 7.0 MB. So the cloud route carries auditions, contact sheets and short reels, not final videos. Finals are built on Ricardo's computer and copied through the Drive disk (two 10 MB shorts went through that way). That limit is why video work moved to sessions on his computer (see "Where sessions run").

## Honesty when reporting

You only see still frames and cannot hear. Say so, say what you did check, name what he should watch or listen for, and say what you decided without asking. When something fails, find the cause before calling it blocked: the Microsoft voices were once reported as blocked when the real problem was a certificate setting on our side.

## Secrets

The Azure Speech key belongs in Ricardo's environment (`.env`, never committed). Do not ask for keys in chat and do not print them.
