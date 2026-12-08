#!/usr/bin/env bash
# Final step after the HyperFrames render: speed the whole video up by 8% (picture + sound together, pitch kept).
# Usage: ./finish.sh render.mp4 out.mp4
set -e
ffmpeg -v error -y -i "$1" -filter_complex "[0:v]setpts=PTS/1.08,fps=30[v];[0:a]atempo=1.08[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$2"
