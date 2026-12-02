# فيديو مراجعة اللقطات المعاودة: كل محاولة بلونها ورقمها (G1-A، G1-B…) باش الأستاذ يختار.
# الاستعمال: bash takes.sh work/proxy.mp4 takes/list.txt takes-review.mp4
# list.txt: سطر لكل محاولة «LABEL START END» مثلاً «G1-A 39.55 42.15» (أوقات الفيديو الخام بالثواني)
set -e
SRC=$1; LIST=$2; OUT=$3
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
D=$(mktemp -d); i=0; : > $D/concat.txt
while read l s e; do i=$((i+1)); d=$(python3 -c "print(round($e-$s,2))")
  ffmpeg -nostdin -v error -y -ss $s -i "$SRC" -t $d -vf "scale=540:960,drawbox=y=0:w=iw:h=110:color=black@0.75:t=fill,drawtext=fontfile=$F:text='$l':x=20:y=18:fontsize=44:fontcolor=0xFFC400,drawtext=fontfile=$F:text='src $s s':x=20:y=70:fontsize=26:fontcolor=white" -c:v libx264 -preset veryfast -crf 23 -r 30 -c:a aac -ar 48000 -ac 2 $D/$i.mp4
  echo "file '$i.mp4'" >> $D/concat.txt
done < "$LIST"
ffmpeg -nostdin -v error -y -f concat -i $D/concat.txt -c copy "$OUT"
echo "$OUT"
