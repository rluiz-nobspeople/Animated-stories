#!/usr/bin/env bash
# Render a film from records in several parts at once, join them and add the mix already in build/mix.wav.
# For a long film, or a computer where one command may not run longer than ten minutes.
#   bash scripts/render_parts.sh <content> <lang> "<name>" <frame 0> <frame 1> ... <last frame>
# Needs src/timing.js, build/meta.json and build/mix.wav of this film (the first steps of scripts/build.sh):
#   cp <content>/timing_<lang>.js src/timing.js
#   FILM=<content> FILM_LANG=<lang> node src/render.js meta      # total length: frames = total * 30
#   FILM=<content> FILM_LANG=<lang> node src/render.js check     # about 5 minutes on a three minute film
#   python src/audio.py <voice> build/meta.json build/mix.wav <VOICE_DIR>
# The main video (198 s, 16:9) rendered in eight parts in 1 min 11 s on a 28 core laptop.
set -euo pipefail
CONTENT=$1; LANG_=$2; NAME=$3; shift 3
export FILM="$CONTENT" FILM_LANG="$LANG_"
[ ! -e "out/$NAME.mp4" ] || { echo "out/$NAME.mp4 exists: choose a new version"; exit 1; }
mkdir -p out
: > build/list.txt
i=0; prev=$1; shift
for b in "$@"; do
  node src/render.js video "build/p$i.mp4" "$prev" "$b" &
  printf "file 'p%s.mp4'\n" "$i" >> build/list.txt
  prev=$b; i=$((i + 1))
done
wait
ffmpeg -y -v error -f concat -i build/list.txt -c copy build/video.mp4
ffmpeg -y -v error -i build/video.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "out/$NAME.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "out/$NAME.mp4"
ffmpeg -i "out/$NAME.mp4" -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
echo "done: out/$NAME.mp4"
