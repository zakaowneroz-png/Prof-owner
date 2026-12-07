#!/bin/bash
# trailer media: stills + 2 voice clips (muted video) from the finals. usage: tools/trailer-media.sh 1080|4k
set -e; cd "$(dirname "$0")/.."; R=$1; O=trailer/assets/img; mkdir -p $O
if [ "$R" = 4k ]; then FIN=renders/baqi-lwaqt-final-4k.mp4; SRC=work/source-4k.mp4; Q=2; else FIN=renders/baqi-lwaqt-final-1080.mp4; SRC=work/media-1080/source.mp4; Q=2; fi
st(){ ffmpeg -nostdin -v error -y -ss $2 -i $1 -frames:v 1 -q:v $Q $O/$3.jpg; }
st $SRC 1.9 sheet; st $FIN 3.0 counter
st $FIN 9.0 g1; st $FIN 18.7 g2; st $FIN 23.9 g3; st $FIN 32.8 g4
clip(){ ffmpeg -nostdin -v error -y -ss $1 -i $SRC -t $2 -an -c:v libx264 -crf 14 -preset medium -pix_fmt yuv420p -g 1 $O/$3.mp4; }
clip 3.08 1.22 face; clip 19.46 2.06 hook
