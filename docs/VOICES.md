# Voices

## Rule

Each video request carries the narrator choice: female or male. It is an option per request, not one fixed channel voice (Ricardo, 2026-12-31).

## Approved voices

| Language | Voice | Engine | Notes |
|---|---|---|---|
| PT-PT, female | Raquel (`pt-PT-RaquelNeural`), rate -8% | Microsoft neural | Ricardo already uses her in other videos. The slower take is the approved one |
| PT-PT, male | `ricardo`: Ricardo's own voice, cloned | Sopro V2, open source, Apache 2.0, on his computer | Approved on 2027-01-01 after the pilot of short 2: "está aprovado, fica a voz PT-PT". The voice for published PT-PT videos |
| PT-PT, male, drafts only | Duarte (`pt-PT-DuarteNeural`) | Microsoft neural | Narrated the pilot and the draft v1 of the series. Not for publishing without Azure Speech |
| EN, male | Fable (`bm_fable`, UK) | Kokoro, open source, Apache 2.0 | Ricardo's pick ("UK 2") |

Rejected: every open-source Portuguese voice tried (Piper "tugão", Chatterbox imitating it, Kokoro Brazilian voices). Ricardo found the accents odd or Brazilian. Chatterbox was also unstable in Portuguese: one take stumbled, one ran on with noise after the last word.

The one open route that passed: Sopro V2 cloning Ricardo's own voice (see "Leaving Microsoft" below). The female PT-PT voice is still Raquel, a Microsoft voice, so a video with a female narrator in PT-PT has the same licence question open. Unconfirmed and untested from here: Microsoft Fernanda, Amazon Polly Inês, Google pt-PT voices, ElevenLabs.

## Measured narration length for the pilot script

| Voice | 8 lines, with 0.42 s gaps |
|---|---|
| Duarte | 33 s |
| Raquel at -8% | 44 s |
| Fable | 35 s |

Portuguese with Raquel runs about a quarter longer than English. Either the PT script is shorter or the PT short is longer.

## How the Microsoft voices are reached: two routes

`src/voice.py` reaches Duarte and Raquel in two ways:

| Route | What it is | Use |
|---|---|---|
| `azure` | Azure Speech with Ricardo's own key, which serves the same voices under a commercial licence | Anything published or monetised |
| `edge` | The `edge-tts` library, which talks to the Edge browser's read-aloud service. Unofficial | Tests and drafts only |

The route is chosen by `VOICE_ROUTE=azure` or `VOICE_ROUTE=edge`. Without it, `azure` when a key is set and `edge` otherwise. A final is built with `VOICE_ROUTE=azure`, which stops the build when there is no key instead of falling back. Each run prints the route and writes it to `<VOICE_DIR>/<voice>_route.txt`, so a finished narration says where it came from.

The key lives on Ricardo's computer, in `.env` in the repository folder (see `.env.example`): `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION`. It is never committed, never printed and never pasted into a chat.

State on 2027-01-01: the Azure route was written and tested against a stand-in server (request headers, escaping of the text, retries, a refused key). It has not yet spoken through the real service, because no key was in place. The first real run is the proof, and Ricardo's ear decides whether Duarte sounds the same as in the drafts.

Practical notes for the `edge` route:

- The service drops connections now and then ("closed the connection before sending any audio"). Retry a few times.
- Behind a TLS-inspecting proxy, `edge-tts` ignores the usual CA environment variables because it builds its own certificate context. Set `EDGE_CA_BUNDLE` to the proxy CA file and `src/voice.py` installs it. Never turn certificate checking off. The first attempt in the pilot failed on this and was wrongly reported as "blocked".

## Leaving Microsoft for the published PT-PT voice (2027-01-01)

Ricardo has no Microsoft subscription and does not want one, so the `azure` route stays in the code unused and Duarte and Raquel cannot narrate a published video. A published PT-PT video needs another voice, approved by his ear like the first ones. He asked about Google and Anthropic. What a first search found, none of it tested here:

- Anthropic: no text-to-speech in the Claude API. The voice in the Claude apps is not an export route.
- Google, Gemini TTS (`gemini-3.8-flash-tts` in the Gemini API and AI Studio): style and accent are steered by the prompt. Google's Cloud page lists Portuguese (Portugal) as a preview language for the earlier 2.5 family; for 3.8 it was not confirmed. Can be tried in AI Studio with a Google account, before any code.
- Google, Cloud Text-to-Speech: the classic voices include `pt-PT`. The search did not confirm a `pt-PT` voice in the newer Chirp 3 HD family. `voices:list` with `languageCode=pt-PT` gives the real list.
- Licence: Google's Gemini API terms say it claims no ownership of generated content, but give no explicit grant for commercial use; forum threads on exactly this (TTS in monetised videos) are unanswered by Google. On Azure, forum answers say the free tier F0 carries no commercial right and the paid S0 does. Both points come from forums, not from the terms themselves.

Ricardo found Google too expensive (he did not say which price he saw; by the API the series would cost cents, but it needs a billing account) and asked again for Anthropic or open voices. A second search, same day:

- Sopro V2 (`samuel-vitorino/sopro`, `pip install sopro`, release 2.2.0 of 2026-09-01): voice cloning from 5 to 20 seconds of reference audio, runs on a laptop CPU. Its README names "English, European Portuguese, French, and German". Code licence Apache-2.0 (GitHub and PyPI, read directly). The licence of the weights was not confirmed: the model card is on Hugging Face, which a cloud session cannot reach. Stated limits: numbers, abbreviations and symbols may be misread (write them out), mixed-language text is weak, no watermark.
- `logus2k/kokoro_tts_eu_pt` on Hugging Face: described in search results as a pt-PT voice fine-tuned from Kokoro-82M, Apache-2.0. Nothing about it was read directly (voice, gender, files, training data). It matters because the engine already runs Kokoro for Fable.
- Qwen3-TTS (Apache-2.0, cloning, lists Portuguese without saying which) and KugelAudio (MIT, 23 European languages, 7B) are fallbacks; neither says pt-PT.
- Ricardo's computer has an RTX 5070 Laptop GPU with 8 GB, enough for the small models above.

Cloning needs a reference voice that is his to use: his own recording, never an imitation of Duarte or of anyone else.

Audition v1 (2027-01-01, on his computer, waiting for his ear): the three opening lines of short 2 with both candidates, stored in the series folder under `apoio` as `Quatro anos de escola PT audição voz Kokoro pt-PT v1.mp3` and `Quatro anos de escola PT audição voz Sopro a imitar a Kokoro v1.mp3`.

- Read on his computer, from the model cards: the Kokoro pt-PT weights and voicepack are Apache-2.0, one speaker (gender not stated), phonemes by TugaPhone on the Lisbon lect, and the author says no listener evaluation was run. The Sopro weights are Apache-2.0.
- Both ran on CPU, faster than real time. The Kokoro lines start with about 0.4 s of silence, which the engine's trim removes.
- The Sopro sample clones the Kokoro audition, not a person: Ricardo had not recorded his voice yet. It shows Sopro's accent, not the voice a video would have. With Sopro the last line came out at 3.7 s against 5.9 s with Kokoro: listen for missing words.
- Neither sample was transcribed back: his computer has no recogniser installed, and for PT-PT it proves little anyway.
- Ricardo on audition v1: the Sopro sample is "excelente em termos de dicção, mas falta só emoção e um pouco de entoação". He said nothing about the plain Kokoro sample.
- Audition v2 (same day, waiting for his ear), four Sopro files named `... audição voz Sopro v2 A` to `D`. A and B keep the Kokoro model voice and raise the sampling (A: temperature 1.0; B: temperature 1.15, top_p 0.95, top_k 50). C and D take the English narrator Fable as the model voice (C: temperature 0.8, the default; D: 1.0). All with 4 solver steps instead of 2. Sopro has no emotion control: what it offers is the sampling and the reference, so an expressive reference is the real lever, and Ricardo's own reading is the one not yet tried.
- Ricardo on audition v2: the Fable model voice is not an option, "tem um sotaque inglês muito pronunciado" (C and D). A "está muito boa mas aparece muito rápida". He will record the same three lines himself, read as he would tell them, to serve as the reference. Sopro has no speed control, so the pace has to come from the reference or from slowing the result afterwards.
- Audition v3 (same day, waiting for his ear), four Sopro files named `... audição voz Sopro v3 A` to `D`. A, B and C take Ricardo's own reading of the three lines as the model voice (`voz-ricardo.m4a` in the project folder on his computer, ignored by git, not copied anywhere). D is the v2 A again (Kokoro model voice), 7% slower. All with 0.8 s between lines instead of 0.42 s.
- Measured on his recording: 18.5 s, very quiet (mean -47 dB), raised by 22 dB for the reference, which leaves the room noise about 34 dB under the speech. His own reading takes 5.9, 3.7 and 3.9 s for the three lines, 13.5 s in all, the same as the v2 A he found too fast (13.6 s): what differs is his pauses between sentences (0.8 to 1.0 s against 0.42 s). So "too fast" may be the pauses, not the speech. That is C's reading of the numbers, not something he said.
- Measured on Sopro with his voice: the pace changes a lot from take to take at the same settings. Five takes gave line 1 between 4.85 and 7.03 s. The take at 4.85 s was left out as probably rushed or short of words. So a Sopro route in the engine needs several takes per line and a check of each (length against the text, and the words transcribed back), not one pass.
- Audition v4 (same day, waiting for his ear): Ricardo recorded again (`voz-ricardo2.m4a`, 17.0 s, 16 kHz mono, mean -31.6 dB, so 15 dB louder than the first and needing only 5 dB of gain) without saying what he thought of v3. Three Sopro files named `... audição voz Sopro v4 A` to `C`, all with the second recording as the model voice and 0.8 s between lines: A and B at temperature 1.0 (two takes), C at 0.8. Chosen by line lengths out of seven takes; his own reading takes 5.5, 3.5 and 3.8 s. The takes again spread widely (line 1 from 4.8 to 6.4 s).
- Ricardo on audition v4: "adorei a C, vamos lá fazer um piloto com esta voz". C is his second recording as the model, temperature 0.8, top_p 0.9, top_k 25, 4 solver steps, seed 11.
- Pilot v1 (same day, waiting for his ear): short 2 in PT with that voice, `Quatro anos de escola PT piloto voz Ricardo v1.mp4`, 38.4 s against about 33 s with Duarte (estimated from the line lengths: narration 33.5 s against 28.1 s) and a 35 s target, because this voice reads slower. Scenes untouched. Its contact sheet and narration are in `apoio`.
- The route is in the engine as the voice `ricardo` (`src/voice_sopro.py`, run in the voices environment, see README). The whole script is read once per seed (11, 7, 23, 42, 5), every take is transcribed back with faster-whisper (`large-v3-turbo`) and measured, and per line the first take that passes both checks is used. Seed 11 first, because that is the take he chose by ear.
- What the check found in the pilot's 40 takes: 14 takes with a word heard differently, all in three lines. Line 1: "há apenas" for "apenas" in four takes of five. Line 2: "rígido" for "rijo" or a slurred "produtor florestal" in four of five, and the slurred one is the take of audition C that he liked. Line 7: "guarda" for "guardo" in three of five. Each of those lines had a take heard word for word, and that one was used: seed 11 for lines 1, 3, 4, 5 and 6, seed 5 for line 2, seed 23 for line 7, seed 7 for line 8 (seed 11 read it 27% longer than the median). The recogniser can be wrong in either direction, so this is a filter, not proof.
- Ricardo on pilot v1: "está aprovado, fica a voz PT-PT". He asked for no line to be changed.
- The rest of the series in PT with this voice (2027-01-01, waiting for his ear), built on his computer, scenes untouched, files `<title> PT voz Ricardo v1.mp4`:

  | Video | Length | Before, with Duarte | Lines with no take heard word for word |
  |---|---|---|---|
  | Short 1, "Perdi a sala" | 37.6 s | about 38 s | none |
  | Short 3, "A tua apresentação é uma montanha" | 48.2 s | 51 s | none (the recogniser writes "2." for "Dois.", which the check now reads as the same word) |
  | Short 4, "À volta da fogueira" | 40.1 s | not measured in PT | none that matters: "estórias" is written "histórias" by the recogniser in lines 4 and 5, the same sound |
  | Main video (16:9, 36 lines) | 198.3 s | not measured | three: 12, 21 and 34 |

  The forecast that every video would grow about 15% was wrong: it came from short 2 alone. Short 3 got shorter.
- The three lines of the main video, out of seven takes each. Line 12: "honro" for "honre" in all seven ("honre o que" runs together, so the recogniser may be guessing). Line 21: "eureka" heard as "oreca", "oiroca", "Eireca" or "euroca" in all seven, so the voice very probably does not say "eureka" as a Portuguese speaker would; a respelling in the narration text is the likely fix, his to decide. Line 34: six takes heard as "E se não veio do nada" for "Isso não veio do nada", the seventh with "Isso" right and "à minha falta" for "à minha volta"; the take of seed 11 was chosen by hand (`SOPRO_PICK=34:11`) because "falta" is another word and "isso/e se" is not.
- What the rebuild changed in `src/voice_sopro.py`: a finished pass is kept (the main video's 252 takes do not fit in one ten minute command), `SOPRO_SEEDS` and `SOPRO_PICK`, numbers up to ten compared as words, and the word rule tightened from 0.06 to 0.02 of the line's best match: at 0.06 a take with one wrong word passed next to a clean one (six lines of the main video). Measured: about 6.7 s per take with the check.
- Motion check with the new timing: no flag in shorts 2, 3, 4 and the main video (28 arms). Short 1 now has three (`c1N`, `c3F`, `c3N`, elbow jumps of 16.2 to 16.7 against a limit of 14, at about 16.8 s, 17.4 s and 28.9 s); with Duarte it had one (`c3F`, 14.2). Its lines 2 to 5 are shorter in this voice and the audience's gestures are squeezed. Stills around the three moments show no broken arm, which stills cannot prove.
- The prepared reference is `models/voz-ricardo-ref.wav` on his computer (his second recording from 1.3 s to 16.2 s, high-pass at 70 Hz, 5 dB of gain, 24 kHz mono).
- Ricardo on the v3 of short 2 (2027-01-01): "a minha voz parece que está num rádio", and he wants it clean before the other videos get the new structure. Cause found by measurement, on his computer: the recording the voice is cloned from has no treble. His second recording is 16 kHz mono AAC at 32 kbps, so nothing above 8 kHz exists in it, and 99% of its energy lies under 3.2 kHz. The clone copies that: in the narration takes the 8 to 12 kHz band sits 46 to 58 dB under the total, against 24 dB for Sopro cloning the Kokoro voice and 10 dB for Fable. The takes also carry the room noise of the recording (quiet frames only 32 to 40 dB under the loud ones). His first recording is a 48 kHz file but is just as empty above 8 kHz, so the microphone or the app he used cuts there: recording again the same way will not help. The mix is not the cause (it adds no filter to the voice). Also seen: some takes touch the ceiling for a few dozen samples.
- First cleaning, signal processing only, as an audition (`... limpeza audição v1 A como está` and `B limpa`, the first three lines of short 2): high-pass at 80 Hz, a spectral gate of at most 14 dB, a lift from 3 kHz, and air above 7.5 kHz made from the harmonics of the band below. After it the 8 to 12 kHz band measures 23 dB under the total, like the Kokoro clone. Made-up treble is not recorded treble: his ear decides. The script is `build/audicao-vozes/scripts/limpar.py` on his computer, not in the engine.
- Ricardo on the first cleaning: "A B está limpa mas estoira com qualquer coisa, parece que puxei no máximo de algo". Measured: the made-up air followed every "s" at full strength, so the loudest one (the "ss" of "pessoas", line 2) went from 6 dB under the level of the whole file to level with it, 19 dB over the usual treble. And a second thing, in the takes themselves: the loudest waves are cut flat at the ceiling (runs of up to 9 samples in lines 1 and 2), because `tts.save_wav` writes what the model gives without room; `synthesize` returns the samples, so the engine can save them itself with headroom. Not changed yet: to be done and tried on his computer with the next narration.
- Second cleaning (`... limpeza audição v2 C ar suave` and `D sem ar`, `limpar2.py` in the same folder): the flat runs redrawn as curves, the air held to its usual level, a de-esser on 5 to 9 kHz, a smaller lift from 3 kHz. The loudest "s" is back where it was in the takes (6.7 dB under the file's level). C has a little air (8 to 12 kHz at 39 dB under the total), D none (53 dB).
- Ricardo chose C (2027-01-01): "O C está muito melhor". It is now `src/voice_clean.py` in the engine (same steps and settings as `limpar2.py`, which stays on his computer as the audition's script): it writes the cleaned takes to a new folder and keeps the takes as narrated. Short 2 was built with it as `Quatro anos de escola PT voz Ricardo v4.mp4` (same pictures as v3; in the mix the 8 to 12 kHz band went from 44 to 38 dB under the total). Every PT narration in his voice goes through it before the mix, until there is a full-band reference.
- The real fix is a full-band reference: 15 to 20 s on the phone's own recorder (not a voice message, not a Bluetooth headset), sent as the original file. Then a new reference, one audition, and the narration of all five videos made again. A speech restoration model is the third route, not tried: it needs an install he has not been asked about.
- Installed for the audition, outside git: `build/venv-vozes` (its own Python environment, with `tts_eu_pt` 0.1.1, `sopro` 2.2.0 and, since the pilot, `faster-whisper` 1.2.1; the engine finds it there until a `.venv-vozes` exists) and `build/audicao-vozes/` (scripts, model cache). Deleting the two folders removes everything.

## Checking narration

Claude cannot hear. Every line is transcribed back with a small speech recogniser and compared with the script.

- English: reliable. The final mix transcribed correctly.
- PT-PT: the recogniser (Whisper tiny, multilingual) mishears European Portuguese even on the Microsoft voices, so a mismatch proves nothing. Ricardo's ear is the check. Say so every time.
