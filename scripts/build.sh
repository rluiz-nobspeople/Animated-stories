#!/usr/bin/env bash
# Build one short in one language.
#   scripts/build.sh content/perdi-a-sala pt duarte "Perdi a sala PT"
#   scripts/build.sh content/perdi-a-sala en fable  "I lost the room EN"
# Add SKIP_VOICE=1 to reuse narration already in build/voice.
set -euo pipefail
CONTENT=$1; LANG_=$2; VOICE=$3; NAME=${4:-short-$LANG_}
mkdir -p build out
[ "${SKIP_VOICE:-0}" = 1 ] || python3 src/voice.py "$CONTENT" "$LANG_" "$VOICE"
cp "$CONTENT/timing_$LANG_.js" src/timing.js
node src/render.js meta
echo "--- motion check (FLAG lines need a look) ---"
node src/render.js check
python3 src/audio.py "$VOICE" build/meta.json build/mix.wav build/voice
FRAMES=$(python3 -c "import json;print(round(json.load(open('build/meta.json'))['total']*30))"); HALF=$((FRAMES/2))
node src/render.js video build/a.mp4 0 "$HALF" & node src/render.js video build/b.mp4 "$HALF" "$FRAMES" & wait
printf "file 'a.mp4'\nfile 'b.mp4'\n" > build/list.txt
ffmpeg -y -v error -f concat -i build/list.txt -c copy build/video.mp4
ffmpeg -y -v error -i build/video.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "out/$NAME.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "out/$NAME.mp4"
ffmpeg -i "out/$NAME.mp4" -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
echo "done: out/$NAME.mp4 (never overwrite a file Ricardo has already seen: add a version to NAME)"
