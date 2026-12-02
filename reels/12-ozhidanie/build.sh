#!/bin/sh
# One-command build. Needs the Lemo-Opuscar library (LIB) with deps installed (LEMO_ANGLE=swiftshader without a GPU).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/music.py"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers 3 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/12-ozhidanie_full.mp4" 30 1
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix_voice.wav" "$HERE/out/12-ozhidanie_voice_only.mp4" 30 1
