#!/usr/bin/env bash
# Redmi Note 17 Pro Max edit: colour grade + transparent overlay (name, icons, Arabic text, EN subtitles) + voice/SFX/nature bed
# Usage: ./build.sh <source.mp4>
set -euo pipefail
cd "$(dirname "$0")"
SRC="$(realpath "$1")"; mkdir -p build output
node render.js build 4
ffmpeg -loglevel error -y -i "$SRC" -af "highpass=f=70,lowpass=f=15000,afftdn=nr=8:nf=-40,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2,loudnorm=I=-16:TP=-2:LRA=7" -ar 48000 -ac 2 build/voice.wav
python3 mix_audio.py build/voice.wav build/cues.json build/audio.wav
GRADE="hqdn3d=1.0:1.0:3:3,eq=saturation=1.12:contrast=1.04,vibrance=intensity=0.15,vignette=angle=PI/6,scale=1080:1920:flags=lanczos"
ffmpeg -loglevel error -y -i "$SRC" -f concat -safe 0 -i build/segments.txt -i build/audio.wav \
  -filter_complex "[0:v]${GRADE}[g];[g][1:v]overlay=format=auto,format=yuv420p[v]" \
  -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 17 -r 30 -c:a aac -b:a 256k -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -shortest -movflags +faststart output/redmi-note-17-pro-max.mp4
echo "done: output/redmi-note-17-pro-max.mp4"
