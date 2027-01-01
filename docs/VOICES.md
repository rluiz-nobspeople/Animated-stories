# Voices

## Rule

Each video request carries the narrator choice: female or male. It is an option per request, not one fixed channel voice (Ricardo, 2026-12-31).

## Approved voices

| Language | Voice | Engine | Notes |
|---|---|---|---|
| PT-PT, female | Raquel (`pt-PT-RaquelNeural`), rate -8% | Microsoft neural | Ricardo already uses her in other videos. The slower take is the approved one |
| PT-PT, male | Duarte (`pt-PT-DuarteNeural`) | Microsoft neural | Used in the pilot: first-person story told by a man |
| EN, male | Fable (`bm_fable`, UK) | Kokoro, open source, Apache 2.0 | Ricardo's pick ("UK 2") |

Rejected: every open-source Portuguese voice tried (Piper "tugão", Chatterbox imitating it, Kokoro Brazilian voices). Ricardo found the accents odd or Brazilian. Chatterbox was also unstable in Portuguese: one take stumbled, one ran on with noise after the last word.

Not yet tried: cloning Ricardo's own voice from a 30 to 60 second clean recording. Also unconfirmed and untested from here: Microsoft Fernanda, Amazon Polly Inês, Google pt-PT voices, ElevenLabs.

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

Next step, not yet agreed: one audition on his computer of the opening lines of short 2 with these open voices, for his ear, before any route is built.

## Checking narration

Claude cannot hear. Every line is transcribed back with a small speech recogniser and compared with the script.

- English: reliable. The final mix transcribed correctly.
- PT-PT: the recogniser (Whisper tiny, multilingual) mishears European Portuguese even on the Microsoft voices, so a mismatch proves nothing. Ricardo's ear is the check. Say so every time.
