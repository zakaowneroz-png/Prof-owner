# كيجمع المسودات التلاتة ففيديو واحد مرقم: بطاقة رقم (1 ث) + المسودة، مع شارة الرقم فالركن
set -e; cd "$(dirname "$0")/.."
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
L=""; i=0
for k in a b c; do i=$((i+1))
  ffmpeg -v error -y -i renders/draft-$k-raw.mp4 -i work/mix-$k.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart renders/draft-$i.mp4
  ffmpeg -v error -y -f lavfi -i color=c=black:s=1080x1920:r=30:d=1.2 -f lavfi -i anullsrc=r=48000:cl=stereo -t 1.2 \
    -vf "drawtext=fontfile=$F:text='$i':fontsize=420:fontcolor=0xFFC400:x=(w-tw)/2:y=(h-th)/2-80,drawbox=x=440:y=1150:w=200:h=12:color=0xF5F3EE@0.9:t=fill" \
    -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k work/card$i.mp4
  ffmpeg -v error -y -i renders/draft-$i.mp4 -vf "drawtext=fontfile=$F:text='$i':fontsize=90:fontcolor=0x0B0B0C:box=1:boxcolor=0xFFC400:boxborderw=26:x=60:y=60" \
    -c:v libx264 -crf 18 -preset medium -c:a copy work/badge$i.mp4
  L="$L -i work/card$i.mp4 -i work/badge$i.mp4"
done
ffmpeg -v error -y $L -filter_complex "[0:v][0:a][1:v][1:a][2:v][2:a][3:v][3:a][4:v][4:a][5:v][5:a]concat=n=6:v=1:a=1[v][a]" -map "[v]" -map "[a]" \
  -c:v libx264 -crf 19 -preset medium -c:a aac -b:a 192k -movflags +faststart renders/drafts-123.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 renders/drafts-123.mp4
