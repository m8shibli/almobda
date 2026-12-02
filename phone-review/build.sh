#!/usr/bin/env bash
# Phone review edit: colour grade -> motion graphics + B-roll + EN subtitles -> voice clean + SFX + music -> 1080x1920 MP4
# Usage: ./build.sh <source.mov>
set -euo pipefail
cd "$(dirname "$0")"
SRC="$1"; FR=build/frames
mkdir -p "$FR" output
GRADE="hqdn3d=1.5:1.5:4:4,curves=master='0/0.03 0.25/0.27 0.5/0.54 0.78/0.82 1/0.99',colorbalance=bs=0.03:bm=-0.015,eq=saturation=1.08:contrast=1.05:gamma=1.07,unsharp=5:5:0.6:5:5:0,vignette=angle=PI/5,scale=1080:1920:flags=lanczos"
if [ ! -f build/.frames_done ]; then
  ffmpeg -loglevel error -y -i "$SRC" -vf "$GRADE" -q:v 2 "$FR/%05d.jpg" && touch build/.frames_done
fi
export NFR=$(ls "$FR" | wc -l)
node render.js "$FR" build 4
ffmpeg -loglevel error -y -i "$SRC" -af "highpass=f=75,lowpass=f=15000,afftdn=nr=8:nf=-40,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2,loudnorm=I=-16:TP=-2:LRA=7" -ar 48000 -ac 2 build/voice.wav
python3 audio.py build/voice.wav build/cues.json build/audio.wav
ffmpeg -loglevel error -y -f concat -safe 0 -i build/segments.txt -i build/audio.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart output/phone-review.mp4
echo "done: output/phone-review.mp4"
