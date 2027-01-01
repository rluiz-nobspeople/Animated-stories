#!/usr/bin/env bash
# Build one short in one language.
#   scripts/build.sh content/perdi-a-sala pt duarte "Perdi a sala PT"
#   scripts/build.sh content/perdi-a-sala en fable  "I lost the room EN"
# Add SKIP_VOICE=1 to reuse narration already made. VOICE_DIR=build/voice-<slug> keeps one video's narration apart from another's.
set -euo pipefail
CONTENT=$1; LANG_=$2; VOICE=$3; NAME=${4:-short-$LANG_}

# Python: $PYTHON if set, else the project's own environment (.venv), else python3 or python on PATH.
# On Windows there is no "python3", and a bare "python" can be the Microsoft Store stub.
if [ -z "${PYTHON:-}" ]; then
  for c in .venv/bin/python .venv/Scripts/python.exe; do if [ -x "$c" ]; then PYTHON=$c; break; fi; done
fi
if [ -z "${PYTHON:-}" ]; then
  for c in python3 python; do
    if "$c" -c "import sys; sys.exit(sys.version_info < (3, 11))" >/dev/null 2>&1; then PYTHON=$c; break; fi
  done
fi
[ -n "${PYTHON:-}" ] || { echo "No Python 3.11 or later found. Create .venv (see README) or set PYTHON."; exit 1; }
export PYTHONUTF8=1   # scripts and JSON are UTF-8; Windows would otherwise read them as cp1252

# ffmpeg: a shell opened before "winget install Gyan.FFmpeg" does not see it on PATH yet, so look where winget puts it.
if ! command -v ffmpeg >/dev/null 2>&1 && [ -n "${LOCALAPPDATA:-}" ] && command -v cygpath >/dev/null 2>&1; then
  for d in "$(cygpath -u "$LOCALAPPDATA")"/Microsoft/WinGet/Packages/Gyan.FFmpeg*/*/bin; do
    if [ -x "$d/ffmpeg.exe" ]; then PATH="$d:$PATH"; break; fi
  done
fi
command -v ffmpeg >/dev/null 2>&1 && command -v ffprobe >/dev/null 2>&1 || { echo "ffmpeg and ffprobe not found on PATH. Install ffmpeg (see README) and open a new shell."; exit 1; }
export PATH

mkdir -p build out
# A script.json with a "cast" is a film in records: it plays in the generic player (src/film.html), not in the pilot's page.
if grep -q '"cast"' "$CONTENT/script.json"; then export FILM="$CONTENT" FILM_LANG="$LANG_"; fi
[ "${SKIP_VOICE:-0}" = 1 ] || "$PYTHON" src/voice.py "$CONTENT" "$LANG_" "$VOICE"
cp "$CONTENT/timing_$LANG_.js" src/timing.js
node src/render.js meta
echo "--- motion check (FLAG lines need a look) ---"
node src/render.js check
"$PYTHON" src/audio.py "$VOICE" build/meta.json build/mix.wav "${VOICE_DIR:-build/voice}"
FRAMES=$("$PYTHON" -c "import json;print(round(json.load(open('build/meta.json'))['total']*30))"); HALF=$((FRAMES/2))
node src/render.js video build/a.mp4 0 "$HALF" & node src/render.js video build/b.mp4 "$HALF" "$FRAMES" & wait
printf "file 'a.mp4'\nfile 'b.mp4'\n" > build/list.txt
ffmpeg -y -v error -f concat -i build/list.txt -c copy build/video.mp4
ffmpeg -y -v error -i build/video.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "out/$NAME.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "out/$NAME.mp4"
ffmpeg -i "out/$NAME.mp4" -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
echo "done: out/$NAME.mp4 (never overwrite a file Ricardo has already seen: add a version to NAME)"
