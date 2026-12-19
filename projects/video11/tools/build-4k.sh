# فيديو 11: 4K حقيقية من الـ MOV بنفس المونطاج (tools/rough.py 4k) + نفس الصوت، ثم 1080 و4K خفيفة.
set -e
cd "$(dirname "$0")/.."
python3 tools/rough.py 4k
ffmpeg -nostdin -v error -y -i work/cut-video-4k.mp4 -i work/voice-true.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest work/source-4k.mp4
cp comp/assets/media/source.mp4 work/source-1080-backup.mp4 2>/dev/null || true
ln -f work/source-4k.mp4 comp/assets/media/source.mp4
(cd comp && npx hyperframes render . -o ../renders/final-4k-raw.mp4 --resolution portrait-4k --fps 30 --video-bitrate 45M --video-frame-format png > ../work/render4k.log 2>&1)
ln -f work/source-fixed.mp4 comp/assets/media/source.mp4
ffmpeg -nostdin -v error -y -i renders/final-4k-raw.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart renders/video11-final-4k.mp4
ffmpeg -nostdin -v error -y -i renders/video11-final-4k.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset slow -b:v 16M -maxrate 20M -bufsize 32M -pix_fmt yuv420p -c:a copy -movflags +faststart renders/video11-final-1080.mp4
ffmpeg -nostdin -v error -y -i renders/video11-final-4k.mp4 -c:v libx264 -preset slow -b:v 13.5M -maxrate 16M -bufsize 27M -pix_fmt yuv420p -c:a copy -movflags +faststart renders/video11-final-4k-share.mp4
ls -la renders/video11-final-*
