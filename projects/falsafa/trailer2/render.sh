cd "$(dirname "$0")/comp" && npx hyperframes render . -o ../raw.mp4 --fps 30 --quality looks --video-bitrate 16M > ../render.log 2>&1
cd .. && ffmpeg -nostdin -v error -y -i raw.mp4 -i comp/assets/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../renders/falsafa-trailer-cinema.mp4
