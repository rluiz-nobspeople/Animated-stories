# Animated stories

Turns existing content (an article, a podcast transcript, a talk) into narrated, animated story shorts for YouTube, Instagram and TikTok, in European Portuguese and English from the same scenes. No generative video: characters and scenes are drawn and animated in code, narration is synthetic, music is generated.

Pilot: "Perdi a sala" / "I lost the room", 8 scenes, about 40 seconds, from Ricardo Luiz's 2017 article on the five stages of storytelling.

**State: pilot.** The engine (rig, gestures, timing, captions, voice, music, render, checks) is reusable. The eight scenes of the pilot are still hand-coded in `src/short.html`. Making scenes data is phase 1 of [docs/PLAN.md](docs/PLAN.md).

## Layout

| Path | What |
|---|---|
| `src/short.html` | The pilot short: scenes, rig, timeline. Exposes `window.seek(t)` |
| `src/gestures.html` | Demo reel of the six base gestures |
| `src/render.js` | Frame capture, stills, motion check |
| `src/gestures.js` | Same for the gesture reel |
| `src/voice.py` | Narration per line, measured line lengths, timing file |
| `src/audio.py` | Music generator, narration mix, ducking |
| `scripts/build.sh` | One command per language |
| `content/<slug>/` | Script and timing for one piece of content |
| `docs/` | Plan, flow, motion, voices, music, scene format, decisions |
| `skills/` | Copies of the Claude skills that describe this method |
| `experiments/` | Rejected style rounds, kept for reference |

## Setup

Needs Node 20 or later, Python 3.11 or later, ffmpeg.

```
npm install
npx playwright install chromium
pip install -r requirements.txt
```

On a machine that already ships Chromium and Playwright (a cloud session or a scheduled run), skip `npx playwright install chromium`. `src/pw.js` picks a Playwright whose browser is really installed, so a newer copy brought by `npm install` does not break the render. Set `PLAYWRIGHT_PATH` to force a specific copy.

For the English voice, download `kokoro-v1.0.onnx` and `voices-v1.0.bin` (kokoro-onnx releases, tag `model-files-v1.0`) into `models/`.

### Windows

The pilot was built on Windows (x64) with Git Bash, which comes with Git for Windows. Run everything from Git Bash, in the repository folder.

```
winget install Python.Python.3.12
winget install Gyan.FFmpeg
npm install
npx playwright install chromium
"$LOCALAPPDATA/Programs/Python/Python312/python.exe" -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.txt
```

`scripts/build.sh` uses the Python in `.venv` when it exists, so there is no need for a `python3` command. It also finds ffmpeg where winget installs it, for a shell that was opened before the install. A pilot short took a little over 3 minutes per language.

### The voices environment (Ricardo's cloned voice)

The PT-PT voice `ricardo` is Ricardo's own voice, cloned with Sopro V2 from a recording of his that stays on his computer (`models/voz-ricardo-ref.wav`, never in git). Sopro and its speech recogniser live in a second environment, so the engine's `.venv` stays small:

```
python -m venv .venv-vozes
.venv-vozes/Scripts/python.exe -m pip install -r requirements-vozes.txt    # Linux: .venv-vozes/bin/python
```

`src/voice.py` hands a `ricardo` narration to `src/voice_sopro.py` in that environment (`SOPRO_PYTHON` names another Python). The models download from Hugging Face on the first run.

The script is read once per seed (five by default) and every take is transcribed back; per line the first take that is heard right and has a normal length is used. About 7 s per take on a laptop processor, so a short takes 5 minutes and the main video (36 lines) 20. A finished pass is kept and not read again, so a long script can be made one pass per run: `SOPRO_SEEDS=11`, then `SOPRO_SEEDS=11,7`, and so on. `SOPRO_SEEDS` with more seeds adds takes for the lines that have no clean one; `SOPRO_PICK=34:11` chooses a take by hand (line 34, seed 11).

### A long film

`scripts/build.sh` renders in two halves, which is right for a short. For the main video use its first steps by hand and then `scripts/render_parts.sh`, which renders any number of parts at once (its header has the steps). `scripts/contact_sheet.py` makes the sheet of stills to look at before sending.

## Build

```
scripts/build.sh content/perdi-a-sala pt duarte "Perdi a sala PT v4"
scripts/build.sh content/perdi-a-sala en fable  "I lost the room EN v4"
VOICE_DIR=build/voice-quatro-anos-pt scripts/build.sh content/quatro-anos-de-escola pt ricardo "Quatro anos de escola PT v2"
# the cloned voice is cleaned before the mix (docs/VOICES.md): clean the takes into a new folder, then build from it
python src/voice_clean.py build/voice-quatro-anos-pt build/voice-quatro-anos-pt-limpa ricardo
SKIP_VOICE=1 VOICE_DIR=build/voice-quatro-anos-pt-limpa scripts/build.sh content/quatro-anos-de-escola pt ricardo "Quatro anos de escola PT v3"
```

Each run generates narration, measures every line, renders the scenes to those lengths, runs the motion check, builds the music and writes `out/<name>.mp4`. A 40 second short took about 4 minutes per language on two cores.

Useful pieces on their own:

```
node src/render.js stills 1.65 6.9 13.8      # frames at given seconds into build/
node src/render.js check                     # hand speed, elbow jumps, reach, per arm
node src/gestures.js video out/gestures.mp4  # the gesture reel
```

## Before publishing anything

- PT-PT narration for a published video: Ricardo's cloned voice (`ricardo`, open source, nothing to license) once he approves the pilot. The Microsoft voices stay for drafts. If one of them is ever published, it goes through Azure Speech: put the key in `.env` (see `.env.example`) and build with `VOICE_ROUTE=azure`. Without a key the build uses an unofficial route, for drafts only. See [docs/VOICES.md](docs/VOICES.md).
- Music is a generated placeholder. See [docs/MUSIC.md](docs/MUSIC.md).

## Credits

Story and source article: Ricardo Luiz. Fonts: Fraunces and Inter (SIL Open Font License). English voice: Kokoro (Apache 2.0).
