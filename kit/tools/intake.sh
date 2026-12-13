#!/usr/bin/env bash
# الاستلام + التفريغ بأمر واحد.
# الاستعمال: bash kit/tools/intake.sh <رابط Drive | ID | مسار ملف> <اسم المشروع>
# النتيجة فـ projects/<name>/:
#   raw/source.MOV, work/proxy.mp4, work/orig48k.wav, work/audio16k.wav
#   work/full.json + work/words.json + work/transcript.txt   (تفريغ كامل بلا VAD)
#   work/islands.txt   (كل جزيرة كلام مفرغة بوحدها: باش تبان البدايات الخاطئة)
#   takes/list.txt + takes/takes-review.mp4   (مسودة اللقطات المعاودة، إلا لقاها)
set -euo pipefail
SRC="${1:?usage: intake.sh <drive-url|id|file> <project>}"; NAME="${2:?project name}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
P="$ROOT/projects/$NAME"; mkdir -p "$P/raw" "$P/work/islands" "$P/takes"
SK="$ROOT/.claude/skills/video-editor-skill/scripts"
step() { echo; echo "▶ $*"; }

step "1/6 المساحة"
AVAIL=$(df -Pk "$P" | awk 'NR==2{print int($4/1048576)}')
echo "متاح: ${AVAIL} GB"; [ "$AVAIL" -lt 8 ] && { echo "❌ أقل من 8 GB: نقّي work/ و renders/ القديمة أولاً"; exit 1; }

step "2/6 التحميل"
RAW="$P/raw/source.MOV"
if [ -f "$SRC" ]; then ln -f "$SRC" "$RAW" 2>/dev/null || cp "$SRC" "$RAW"
elif [ ! -s "$RAW" ]; then
  ID=$(echo "$SRC" | sed -nE 's#.*(/d/|id=)([A-Za-z0-9_-]+).*#\2#p'); ID=${ID:-$SRC}
  curl -sSL -o "$RAW" "https://drive.usercontent.google.com/download?id=${ID}&export=download&confirm=t"
fi
file "$RAW" | grep -qiE 'quicktime|mp4|iso media' || { echo "❌ الملف المحمل ماشي فيديو (الرابط خاص يكون عام)"; head -c 300 "$RAW"; exit 1; }
ls -lh "$RAW" | awk '{print "الحجم:", $5}'

step "3/6 النسخة الخفيفة + الصوت"
W="$P/work"
[ -s "$W/proxy.mp4" ] || ffmpeg -nostdin -v error -y -i "$RAW" -map 0:v:0 -map 0:a:0 -vf scale=1080:1920,fps=30 -c:v libx264 -preset veryfast -crf 20 -g 30 -c:a aac "$W/proxy.mp4"
[ -s "$W/orig48k.wav" ] || ffmpeg -nostdin -v error -y -i "$RAW" -map 0:a:0 -ac 2 -ar 48000 -c:a pcm_s16le "$W/orig48k.wav"
ffmpeg -nostdin -v error -y -i "$W/orig48k.wav" -ac 1 -ar 16000 -c:a pcm_s16le "$W/audio16k.wav"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$W/proxy.mp4"); echo "المدة: ${DUR}s"

step "4/6 التفريغ الكامل (بلا VAD — VAD كيضيع البداية والنهاية)"
command -v whisper-ctranslate2 >/dev/null || bash "$SK/install.sh" transcribe
WH=(whisper-ctranslate2 --model "${WHISPER_MODEL:-large-v3}" --language ar --word_timestamps True --output_format json
    --condition_on_previous_text False --compute_type int8 --threads "$(nproc)")
[ -s "$W/full.json" ] || { "${WH[@]}" --output_dir "$W" "$W/audio16k.wav" >/dev/null && mv "$W/audio16k.json" "$W/full.json"; }
python3 - "$W/full.json" "$W" <<'PY'
import json, sys, os
d = json.load(open(sys.argv[1], encoding="utf-8")); out = sys.argv[2]
words = [{"w": w["word"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3), "p": round(w.get("probability", 1), 3)}
         for s in d["segments"] for w in s.get("words", []) if w["word"].strip()]
json.dump(words, open(f"{out}/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
open(f"{out}/transcript.txt", "w", encoding="utf-8").write(
    "\n".join(f"[{s['start']:7.2f}] {s['text'].strip()}" for s in d["segments"]) + "\n")
print(f"{len(words)} كلمة")
PY

step "5/6 جزر الكلام (كل وحدة مفرغة بوحدها)"
ffmpeg -nostdin -v info -i "$W/orig48k.wav" -af highpass=f=100,silencedetect=noise=-38dB:d=0.4 -f null - 2>&1 \
  | grep -oE 'silence_(start|end): [0-9.]+' > "$W/silence.txt" || true
python3 - "$W/silence.txt" "$DUR" > "$W/islands.tsv" <<'PY'
import sys
ev = [l.split(": ") for l in open(sys.argv[1])]; dur = float(sys.argv[2])
t, isl = 0.0, []
for k, v in ev:
    v = float(v)
    if k == "silence_start": isl.append((t, v))
    else: t = v
isl.append((t, dur))
for s, e in isl:
    if e - s >= 0.35: print(f"{max(0, s - 0.1):.2f}\t{min(dur, e + 0.1):.2f}")
PY
N=$(wc -l < "$W/islands.tsv"); echo "$N جزيرة"
i=0; : > "$W/islands.txt"
while IFS=$'\t' read -r s e; do i=$((i+1)); f="$W/islands/$(printf %03d $i)"
  if [ ! -s "$f.json" ]; then
    ffmpeg -nostdin -v error -y -ss "$s" -i "$W/audio16k.wav" -t "$(python3 -c "print($e-$s)")" "$f.wav"
    "${WH[@]}" --output_dir "$W/islands" "$f.wav" >/dev/null 2>&1 || echo '{"segments":[]}' > "$f.json"; rm -f "$f.wav"
  fi
  txt=$(python3 -c "import json,sys;print(' '.join(s['text'].strip() for s in json.load(open(sys.argv[1]))['segments']))" "$f.json")
  printf '%03d\t%s\t%s\t%s\n' "$i" "$s" "$e" "$txt" >> "$W/islands.txt"
  printf '\r%d/%d' "$i" "$N"
done < "$W/islands.tsv"; echo

step "6/6 مسودة اللقطات المعاودة"
python3 - "$W/islands.txt" "$P/takes/list.txt" <<'PY'
import sys, re, difflib
rows = [l.rstrip("\n").split("\t") for l in open(sys.argv[1], encoding="utf-8")]
norm = lambda t: re.sub(r"[^\w\s]", "", t).split()
groups, used = [], set()
for i, (n, s, e, t) in enumerate(rows):
    if i in used or len(norm(t)) < 2: continue
    g = [i]
    for j in range(i + 1, min(i + 12, len(rows))):   # retakes come close to each other
        a, b = norm(t)[:4], norm(rows[j][3])[:4]
        if j not in used and len(b) >= 2 and difflib.SequenceMatcher(None, a, b).ratio() >= 0.6: g.append(j); used.add(j)
    if len(g) > 1: groups.append(g); used.add(i)
with open(sys.argv[2], "w", encoding="utf-8") as f:
    for gi, g in enumerate(groups, 1):
        for k, j in enumerate(g): f.write(f"G{gi}-{'ABCDEFGH'[k]} {rows[j][1]} {rows[j][2]}\n")
print(f"{len(groups)} مجموعة لقطات معاودة")
PY
if [ -s "$P/takes/list.txt" ]; then
  bash "$ROOT/kit/tools/takes.sh" "$W/proxy.mp4" "$P/takes/list.txt" "$P/takes/takes-review.mp4" >/dev/null
  echo "✅ فيديو المراجعة: projects/$NAME/takes/takes-review.mp4"
fi
echo; echo "✅ الاستلام سالا. الخطوة الجاية: كتابة النص بالدارجة من work/transcript.txt و work/islands.txt (علّم ❓ اللي ما واضحش)."
