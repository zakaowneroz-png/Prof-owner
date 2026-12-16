#!/usr/bin/env bash
# فيديو 8: نفس لائحة القطع، من الخام 4K مباشرة، بالكادر القريب ×1.4 (crop 1543x2743 فوق 14%) + التلوين → work/source-crop.mp4
set -e
cd "$(dirname "$0")/.."
G=$(cat work/grade.txt)
rm -rf work/segc && mkdir -p work/segc
python3 - "$G" <<'PY'
import json, subprocess, sys
G=sys.argv[1]; cuts=json.load(open('cuts.json')); L=open('work/segc/list.txt','w')
VF=f"crop=1543:2743:308:154,scale=1080:1920:flags=lanczos,fps=30,{G},tpad=stop_mode=clone:stop=2,format=yuv420p"
for i,(a,b,_) in enumerate(cuts):
    n=round((b-a)*30); o=f'work/segc/s{i:02d}.mp4'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-i','raw/source.MOV','-t',f'{n/30+0.1:.3f}','-an',
      '-vf',VF,'-frames:v',str(n),'-c:v','libx264','-preset','medium','-crf','15','-g','30',o],check=True)
    L.write(f"file 's{i:02d}.mp4'\n")
PY
ffmpeg -nostdin -v error -y -f concat -i work/segc/list.txt -i work/voice-true.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart work/source-crop.mp4
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 work/source-crop.mp4
