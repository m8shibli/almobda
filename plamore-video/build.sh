#!/usr/bin/env bash
# Plamore PLA+ review edit. Usage: ./build.sh <source.mov>
set -euo pipefail
cd "$(dirname "$0")"
SRC="$1"; FR=build/frames
mkdir -p "$FR" output
# product stills used inside the design come from the source footage
for p in box:3.2 spool:14.3 printer:44.0 heart:49.4; do
  ffmpeg -loglevel error -y -ss "${p#*:}" -i "$SRC" -frames:v 1 -q:v 2 "assets/${p%:*}.jpg"
done
ffmpeg -loglevel error -y -i "$SRC" -vf "scale=1080:1920:flags=lanczos,eq=saturation=1.08:contrast=1.03,unsharp=5:5:0.5:5:5:0" -q:v 2 "$FR/%05d.jpg"
node render_edit.js "$FR" build 4
ffmpeg -loglevel error -y -i "$SRC" -vn -af "highpass=f=75,afftdn=nr=8:nf=-40,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2,loudnorm=I=-16:TP=-2:LRA=7" -ar 48000 -ac 2 build/voice.wav
python3 edit_audio.py build/voice.wav build/cues.json build/audio.wav
ffmpeg -loglevel error -y -f concat -safe 0 -i build/segments.txt -i build/audio.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -c:a aac -b:a 224k -shortest -movflags +faststart output/plamore-edit.mp4
echo "done: output/plamore-edit.mp4"
