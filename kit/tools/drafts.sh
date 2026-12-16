#!/usr/bin/env bash
# مسودات الحركة: نفس الريل بأنماط حركة مختلفة، بجودة قليلة، فـ فيديو واحد 2×2 (1 فوق على اليمين).
#   bash kit/tools/drafts.sh <comp dir> <start> <end> <out.mp4> [preset1 preset2 preset3 preset4]
set -e
COMP=$(cd "$1" && pwd); A=$2; B=$3; OUT=$(realpath -m "$4"); shift 4
P=("${@:-chain push spring slide}"); [ $# -eq 0 ] && P=(chain push spring slide)
W=$(mktemp -d); FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
i=1; for m in "${P[@]}"; do
  (cd "$COMP" && npx --yes hyperframes@0.9.91 render . -o "$W/$i.mp4" --resolution portrait --fps 30 --quality draft --start "$A" --end "$B" \
     --variables "{\"motion\":\"$m\"}" --quiet >"$W/$i.log" 2>&1) || { tail -5 "$W/$i.log"; exit 1; }
  i=$((i+1)); done
lab() { echo "[$1:v]scale=540:960,drawtext=fontfile=$FONT:text=$2:x=w-tw-22:y=20:fontsize=56:fontcolor=0x0B0B0C:box=1:boxcolor=0xFFC400:boxborderw=14[v$2]"; }
ffmpeg -v error -y -i "$W/1.mp4" -i "$W/2.mp4" -i "$W/3.mp4" -i "$W/4.mp4" -filter_complex \
 "$(lab 0 1);$(lab 1 2);$(lab 2 3);$(lab 3 4);[v2][v1]hstack[top];[v4][v3]hstack[bot];[top][bot]vstack[v]" \
 -map "[v]" -map 0:a? -c:v libx264 -preset veryfast -crf 26 -c:a aac -b:a 128k -shortest -movflags +faststart "$OUT"
echo "$OUT"; rm -rf "$W"
