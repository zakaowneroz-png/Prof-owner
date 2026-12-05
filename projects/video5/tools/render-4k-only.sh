set -e
cd "$(dirname "$0")/.."
cd comp && node /home/user/Prof-owner/.claude/skills/hyperframes/scripts/plugin-cli.mjs render . -o ../renders/final-4k-raw.mp4 --resolution portrait-4k --fps 30 --video-bitrate 45M --video-frame-format png > ../work/render4k.log 2>&1
cd .. && ffmpeg -nostdin -v error -y -i renders/final-4k-raw.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart renders/ghayr-final-4k.mp4
ffmpeg -nostdin -v error -y -i renders/ghayr-final-4k.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset slow -b:v 16M -maxrate 20M -bufsize 32M -pix_fmt yuv420p -c:a copy -movflags +faststart renders/ghayr-final-1080.mp4
ffmpeg -nostdin -v error -y -i renders/ghayr-final-4k.mp4 -c:v libx264 -preset slow -b:v 13.5M -maxrate 16M -bufsize 27M -pix_fmt yuv420p -c:a copy -movflags +faststart renders/ghayr-final-4k-share.mp4
ln -f work/media-1080/source.mp4 comp/assets/media/source.mp4
for f in renders/ghayr-final-4k.mp4 renders/ghayr-final-1080.mp4 renders/ghayr-final-4k-share.mp4; do ffprobe -v error -show_entries format=duration,size:stream=width,height -of compact $f; done
echo ALL_DONE
