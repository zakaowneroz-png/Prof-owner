set -e
cd "$(dirname "$0")/.."
G="colorchannelmixer=rr=0.952:gg=0.995:bb=1.066,lutrgb=r='val*0.78':g='val*0.78':b='val*0.78'"
echo "$G" > work/grade.txt
rm -rf work/segs && mkdir -p work/segs
python3 - <<'PY'
import json, subprocess
cuts=json.load(open('cuts.json')); L=open('work/segs/list.txt','w')
for i,(a,b,_) in enumerate(cuts):
    n=round((b-a)*30); o=f'work/segs/s{i:02d}.mp4'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-i','work/proxy.mp4','-t',f'{n/30+0.1:.3f}','-an',
      '-vf','fps=30,tpad=stop_mode=clone:stop=2','-frames:v',str(n),'-c:v','libx264','-preset','veryfast','-crf','16','-g','30',o],check=True)
    L.write(f"file 's{i:02d}.mp4'\n")
PY
ffmpeg -nostdin -v error -y -f concat -i work/segs/list.txt -c copy work/roughcut-video.mp4
uv run -q --with numpy python -I - <<'PY'
import numpy as np, wave, json
w=wave.open('work/orig48k.wav'); sr=w.getframerate(); A=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).reshape(-1,2).astype(np.float32)
out=[]
for s,e,l in json.load(open('cuts.json')):
    N=round((e-s)*30)*1600; a=int(round(s*sr)); seg=A[a:a+N].copy()
    fi,fo=int(.012*sr),int(.015*sr); seg[:fi]*=np.linspace(0,1,fi)[:,None]; seg[-fo:]*=np.linspace(1,0,fo)[:,None]; out.append(seg)
V=np.vstack(out).clip(-32768,32767).astype(np.int16)
o=wave.open('work/voice-true.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes(V.tobytes()); o.close()
print('voice',len(V)/sr)
PY
ffmpeg -nostdin -v error -y -i work/roughcut-video.mp4 -i work/voice-true.wav -map 0:v -map 1:a -vf "$G,format=yuv420p" -c:v libx264 -preset medium -crf 17 -g 30 -c:a aac -b:a 192k -shortest -movflags +faststart work/source-fixed.mp4
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 work/source-fixed.mp4
# speed-up (user decision 2026-12-17): video + voice ×1.07, pitch kept (atempo); lengths matched to the frame
SP=1.07
mv work/voice-true.wav work/voice-true-1x.wav
N=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 work/roughcut-video.mp4)
M=$(python3 -c "print(round($N/$SP))")
ffmpeg -nostdin -v error -y -i work/roughcut-video.mp4 -vf "setpts=PTS/$SP,fps=30" -frames:v $M -an -c:v libx264 -preset veryfast -crf 16 -g 30 work/roughcut-video-fast.mp4
ffmpeg -nostdin -v error -y -i work/voice-true-1x.wav -af "atempo=$SP,apad=whole_len=$((M*1600)),atrim=end_sample=$((M*1600))" -c:a pcm_s16le work/voice-true.wav
ffmpeg -nostdin -v error -y -i work/roughcut-video-fast.mp4 -i work/voice-true.wav -map 0:v -map 1:a -vf "$G,format=yuv420p" -c:v libx264 -preset medium -crf 17 -g 30 -c:a aac -b:a 192k -shortest -movflags +faststart work/source-fixed.mp4
echo "fast frames: $M"
