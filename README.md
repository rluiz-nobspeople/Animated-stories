# Animated stories

Turns existing content (an article, a podcast transcript, a talk) into narrated, animated story shorts for YouTube, Instagram and TikTok, in European Portuguese and English from the same scenes. No generative video: characters and scenes are drawn and animated in code, narration is synthetic, music is generated.

Pilot: "Perdi a sala" / "I lost the room", 8 scenes, about 40 seconds, from Ricardo Luiz's 2017 article on the five stages of storytelling.

**State: phase 1 of [docs/PLAN.md](docs/PLAN.md) is done.** A video is one data file, `content/<slug>/script.json` (format in [docs/SCENE_SPEC.md](docs/SCENE_SPEC.md)). The player, the rig and the library of stagings, cast, poses, motions, props and music moods are shared. The pilot rebuilt from its data file matches the hand-coded v3 pixel for pixel (acceptance test in [docs/SCENE_SPEC.md](docs/SCENE_SPEC.md)). Next is phase 2: shorts 2 and 3 from the same article.

## Layout

| Path | What |
|---|---|
| `content/<slug>/script.json` | One video: narration, captions and, per scene, staging, cast, props and music |
| `content/<slug>/timing_<lang>.js` | Measured length of every narration line, written by `src/voice.py` |
| `src/short.html`, `src/engine.js` | The generic player. Reads the script, exposes `window.seek(t)` |
| `src/rig.js` | Character rig: figure, arms, pose interpolation |
| `src/library/` | The blocks: `stagings.js`, `cast.js`, `poses.js`, `motions.js`, `props.js`, `moods.json`, `style.js` |
| `src/use.js` | Chooses what the player plays: `node src/use.js content/<slug> <lang>` |
| `src/gestures.html` | Demo reel of the six base gestures |
| `src/render.js`, `src/check.js` | Frame capture, stills, motion check |
| `src/gestures.js` | Same for the gesture reel |
| `src/voice.py` | Narration per line, measured line lengths, timing file |
| `src/audio.py` | Music generator (moods per scene), sound cues, narration mix, ducking |
| `scripts/build.sh` | One command per language |
| `scripts/accept.js` | Compares the player with the hand-coded pilot, pixel for pixel |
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

For the English voice, download `kokoro-v1.0.onnx` and `voices-v1.0.bin` (kokoro-onnx releases, tag `model-files-v1.0`) into `models/`.

## Build

```
scripts/build.sh content/perdi-a-sala pt duarte "Perdi a sala PT v5"
scripts/build.sh content/perdi-a-sala en fable  "I lost the room EN v5"
```

Each run generates narration, measures every line, renders the scenes to those lengths, runs the motion check, builds the music and writes `out/<name>.mp4`. A 40 second short takes about a minute and a half per language on four cores.

Narration is measured again on every run and `timing_<lang>.js` is rewritten. The Microsoft voice does not always come back the same length (line 5 of the pilot has measured 5.04 s and 5.05 s). To render at the lengths already in the repository, keep the narration files in `build/voice` and add `SKIP_VOICE=1`.

Behind a TLS-inspecting proxy, set `EDGE_CA_BUNDLE` to the proxy CA file for the Portuguese voices (see [docs/VOICES.md](docs/VOICES.md)). The host `speech.platform.bing.com` has to be reachable.

Useful pieces on their own:

```
node src/use.js content/perdi-a-sala pt      # choose the video and language the player plays
node src/render.js stills 1.65 6.9 13.8      # frames at given seconds into build/
node src/render.js check                     # hand speed, elbow jumps, reach, per arm
node scripts/accept.js pt 1                  # player against the hand-coded pilot, every frame
node src/gestures.js video out/gestures.mp4  # the gesture reel
```

## Before publishing anything

- Narration uses an unofficial route to the Microsoft voices. Switch to Azure Speech first. See [docs/VOICES.md](docs/VOICES.md).
- Music is a generated placeholder. See [docs/MUSIC.md](docs/MUSIC.md).

## Credits

Story and source article: Ricardo Luiz. Fonts: Fraunces and Inter (SIL Open Font License). English voice: Kokoro (Apache 2.0).
