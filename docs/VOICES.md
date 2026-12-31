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

## How the Microsoft voices are reached today, and the licence problem

`src/voice.py` uses the `edge-tts` library, which talks to the Edge browser's read-aloud service. It is an unofficial route: fine for tests, not for published or monetised videos. Before publishing, switch to Azure Speech with Ricardo's own key, which serves the same voices under a commercial licence. The key lives in Ricardo's environment and is never pasted into a chat.

Practical notes:

- The service drops connections now and then ("closed the connection before sending any audio"). Retry a few times.
- Behind a TLS-inspecting proxy, `edge-tts` ignores the usual CA environment variables because it builds its own certificate context. Set `EDGE_CA_BUNDLE` to the proxy CA file and `src/voice.py` installs it. Never turn certificate checking off. The first attempt in the pilot failed on this and was wrongly reported as "blocked".

## Checking narration

Claude cannot hear. Every line is transcribed back with a small speech recogniser and compared with the script.

- English: reliable. The final mix transcribed correctly.
- PT-PT: the recogniser (Whisper tiny, multilingual) mishears European Portuguese even on the Microsoft voices, so a mismatch proves nothing. Ricardo's ear is the check. Say so every time.
