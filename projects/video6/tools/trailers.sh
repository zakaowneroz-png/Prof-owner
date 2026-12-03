set -e
cd "$(dirname "$0")/.."
while pgrep -f "tools/build-4k.sh" >/dev/null; do sleep 20; done
(cd trailer && npx hyperframes render . -o ../renders/trailer-raw.mp4 --fps 30 --quality looks > ../renders/trailer.log 2>&1)
ffmpeg -v error -y -i renders/trailer-raw.mp4 -i trailer/assets/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 256k -shortest -movflags +faststart renders/maarifa-trailer-1080.mp4
mkdir -p trailer4k && cp -r trailer/. trailer4k/
ffmpeg -v error -y -ss 19.98 -i work/source-4k.mp4 -t 1.6 -an -c:v libx264 -crf 16 -preset fast trailer4k/assets/img/face1.mp4
ffmpeg -v error -y -ss 2.12 -i work/source-4k.mp4 -t 2.16 -an -c:v libx264 -crf 16 -preset fast trailer4k/assets/img/face2.mp4
(cd trailer4k && npx hyperframes render . -o ../renders/trailer4k-raw.mp4 --resolution portrait-4k --fps 30 --video-bitrate 45M > ../renders/trailer4k.log 2>&1)
ffmpeg -v error -y -i renders/trailer4k-raw.mp4 -i trailer/assets/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart renders/maarifa-trailer-4k.mp4
for f in renders/maarifa-trailer-1080.mp4 renders/maarifa-trailer-4k.mp4; do ffprobe -v error -show_entries format=duration,size:stream=width,height -of compact $f; done
echo TRAILERS_DONE
