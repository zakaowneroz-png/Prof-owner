#!/bin/bash
# story trailer: 1080 + 4K (media swapped from the 4K final/source for the 4K pass)
set -e; cd "$(dirname "$0")/.."
tools/trailer-media.sh 1080
(cd trailer && npx hyperframes render . -o ../renders/trailer-1080-raw.mp4 --fps 30 --quality looks) > work/trailer1080.log 2>&1
ffmpeg -nostdin -v error -y -i renders/trailer-1080-raw.mp4 -i trailer/assets/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 14M -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart renders/baqi-lwaqt-trailer-1080.mp4
echo TR1080_DONE
tools/trailer-media.sh 4k
(cd trailer && npx hyperframes render . -o ../renders/trailer-4k-raw.mp4 --fps 30 --resolution portrait-4k --video-bitrate 40M) > work/trailer4k.log 2>&1
ffmpeg -nostdin -v error -y -i renders/trailer-4k-raw.mp4 -i trailer/assets/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart renders/baqi-lwaqt-trailer-4k.mp4
tools/trailer-media.sh 1080
echo TR4K_DONE
