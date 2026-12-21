#!/usr/bin/env bash
# فحص التسليم: bash kit/tools/verify.sh <video.mp4> [--no-sheet]
# كيتحقق من: المقاس والفريمات، طول الصوت = طول الفيديو (انزياح الشفاه)، −14 LUFS ±0.5، الذروة ≤ −1.5 dBTP،
# وكيصاوب صورة 15 لحظة من فريمات محددة بالرقم (ماشي -ss) فـ <video>-sheet.jpg
# exit 0 = كلشي مزيان، 1 = كاين مشكل
set -uo pipefail
V="${1:?usage: verify.sh <video.mp4>}"; SHEET=1; [ "${2:-}" = "--no-sheet" ] && SHEET=0
[ -s "$V" ] || { echo "❌ الملف ما كاينش: $V"; exit 1; }
FAIL=0; WARN=0; out=()
ok()   { out+=("✅ $*"); }
bad()  { out+=("❌ $*"); FAIL=1; }
warn() { out+=("⚠️ $*"); WARN=1; }

read -r W H FR NF < <(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=width,height,r_frame_rate,nb_read_packets -of json "$V" \
  | python3 -c "import json,sys;s=json.load(sys.stdin)['streams'][0];print(s['width'],s['height'],s['r_frame_rate'],s['nb_read_packets'])")
FPS=$(python3 -c "a,b='$FR'.split('/');print(round(int(a)/int(b),3))")
VDUR=$(python3 -c "print(round($NF/$FPS,3))")
case "${W}x${H}" in 1080x1920|2160x3840|1920x1080|3840x2160) ok "المقاس ${W}x${H}";; *) bad "المقاس ${W}x${H} (خاصو 1080x1920 أو 2160x3840، وأفقي 1920x1080 أو 3840x2160)";; esac
[ "$FPS" = "30.0" ] && ok "30 fps" || bad "الفريمات ${FPS} fps (خاصها 30)"

if ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$V" | grep -q audio; then
  BYTES=$(ffmpeg -nostdin -v error -i "$V" -map 0:a:0 -ac 1 -ar 48000 -f s16le - | wc -c)
  ADUR=$(python3 -c "print(round($BYTES/2/48000,3))")
  DIFF=$(python3 -c "print(round(abs($ADUR-$VDUR),3))")
  if python3 -c "exit(0 if $DIFF<=0.05 else 1)"; then ok "الصوت ${ADUR}s = الفيديو ${VDUR}s"
  else bad "الصوت ${ADUR}s ≠ الفيديو ${VDUR}s (فرق ${DIFF}s → انزياح أو نهاية بلا صوت: apad / ما تجمعش AAC بالـ concat)"; fi
  LOUD=$(ffmpeg -nostdin -hide_banner -i "$V" -map 0:a:0 -af ebur128=peak=true -f null - 2>&1 | tail -15)
  I=$(echo "$LOUD" | awk '/I:/{print $2; exit}'); TP=$(echo "$LOUD" | awk '/Peak:/{print $2; exit}')
  python3 -c "exit(0 if abs($I+14)<=0.5 else 1)" && ok "الصوت ${I} LUFS" || bad "الصوت ${I} LUFS (خاصو −14 ±0.5)"
  python3 -c "exit(0 if $TP<=-1.5 else 1)" && ok "الذروة ${TP} dBTP" || bad "الذروة ${TP} dBTP (خاصها ≤ −1.5)"
else
  case "$V" in *raw*) warn "بلا صوت (مسودة raw: خاصها mux مع mix.wav)";; *) bad "بلا مسار صوت";; esac
fi

if [ $SHEET = 1 ]; then
  S="${V%.*}-sheet.jpg"
  SEL=$(python3 -c "n=$NF;print('+'.join(f'eq(n\\\\,{int(n*(k+.5)/15)})' for k in range(15)))")
  ffmpeg -nostdin -v error -y -i "$V" -vf "select='$SEL',scale=$([ "$W" -gt "$H" ] && echo 640:360 || echo 216:384),tile=5x3:padding=6:color=black" -frames:v 1 -fps_mode vfr "$S" \
    && ok "صورة 15 لحظة: $S" || warn "ما تصاوبتش صورة اللحظات"
fi

echo "فحص $(basename "$V") — ${VDUR}s"; printf '%s\n' "${out[@]}"
[ $FAIL = 0 ] && echo "النتيجة: ✅ جاهز للتسليم" || echo "النتيجة: ❌ ما يتسلمش قبل الإصلاح"
exit $FAIL
