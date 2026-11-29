#!/bin/sh
# Rebuild: voice (ElevenLabs channel voice) → subs → mix → picture (flat 2D canvas via Lemo-Opuscar's renderer) → master.
set -e
LIB=${LIB:-/root/lemo-opuscar}; HERE=$(cd "$(dirname "$0")" && pwd)
(cd "$HERE/voice" && python3 tts.py --reuse) && ffmpeg -v error -y -i "$HERE/voice/voice.mp3" -ar 48000 -ac 1 "$HERE/voice.wav"
python3 "$HERE/make_subs.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
cd "$LIB" && node core/render/video.mjs "$HERE" --fps 30 --workers 2 --q 'ss=1' --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/the-curfew.mp4" 30 0
