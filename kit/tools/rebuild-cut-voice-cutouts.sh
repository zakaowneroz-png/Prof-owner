set -e
cd /home/user/my-project/edits/IMG_1428
source ~/.claude/skills/video-editor-skill/scripts/env.sh
G=$(cat work/grade.txt)
# 1) frame-exact video segments (no audio)
rm -rf segs && mkdir segs
python3 - <<'PY'
import json, subprocess
cuts=json.load(open('cuts.json')); L=open('segs/list.txt','w')
for i,(a,b,_) in enumerate(cuts):
    n=round((b-a)*30); o=f'segs/s{i:02d}.mp4'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-i','work/proxy.mp4','-t',f'{n/30+0.1:.3f}','-an',
      '-vf','fps=30,tpad=stop_mode=clone:stop=2','-frames:v',str(n),'-c:v','libx264','-preset','veryfast','-crf','16','-g','30',o],check=True)
    L.write(f"file 's{i:02d}.mp4'\n")
L.close()
PY
ffmpeg -nostdin -v error -y -f concat -i segs/list.txt -c copy work/roughcut-video.mp4
# 2) sample-exact voice
~/.local/share/uv/tools/rembg/bin/python -I - <<'PY'
import numpy as np, wave, json
P='/home/user/my-project/edits/IMG_1428/'
w=wave.open(P+'work/orig48k.wav'); sr=w.getframerate(); A=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).reshape(-1,2).astype(np.float32)
out=[]
for s,e,l in json.load(open(P+'cuts.json')):
    N=round((e-s)*30)*1600; a=int(round(s*sr)); seg=A[a:a+N].copy()
    fi,fo=int(.012*sr),int(.015*sr); seg[:fi]*=np.linspace(0,1,fi)[:,None]; seg[-fo:]*=np.linspace(1,0,fo)[:,None]; out.append(seg)
V=np.vstack(out).clip(-32768,32767).astype(np.int16)
o=wave.open(P+'work/voice-true.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes(V.tobytes()); o.close()
print('voice',len(V)/sr)
PY
# 3) graded source with the voice
ffmpeg -nostdin -v error -y -i work/roughcut-video.mp4 -i work/voice-true.wav -map 0:v -map 1:a -vf "$G,format=yuv420p" -c:v libx264 -preset medium -crf 15 -g 30 -c:a aac -b:a 192k -shortest -movflags +faststart work/source-fixed.mp4
ln -f work/source-fixed.mp4 comp/assets/media/source.mp4
echo "video frames: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 work/source-fixed.mp4)"
# 4) cut-outs: frames picked by exact index, no temporal averaging of the matte
T=../IMG_1426/work/tools
for w in "w1 0 156" "w2 654 279" "w3 2676 195"; do set -- $w
  D=work/roto/$1; rm -rf $D; mkdir -p $D/frames $D/masks
  ffmpeg -nostdin -v error -y -i work/source-fixed.mp4 -vf "select='between(n\,$2\,$(($2+$3-1)))'" -vsync 0 -frames:v $3 $D/frames/%05d.png
  rembg p -m u2net_human_seg -om $D/frames $D/masks >/dev/null 2>&1
  ~/.local/share/uv/tools/rembg/bin/python -I $T/clean_masks.py $D/masks $D/masks-clean >/dev/null
done
~/.local/share/uv/tools/rembg/bin/python -I $T/gate_static.py work/roto/w1 work/roto/w2 work/roto/w3
for w in w1 w2 w3; do D=work/roto/$w
  ffmpeg -nostdin -v error -y -framerate 30 -i $D/frames/%05d.png -framerate 30 -i $D/masks-clean/%05d.png -filter_complex "[1:v]format=gray,lut=y='clip((val-56)*1.4,0,255)',erosion,gblur=sigma=0.8[m];[0:v][m]alphamerge,format=yuva420p[o]" -map "[o]" -r 30 -g 1 -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 26 -row-mt 1 -deadline good -cpu-used 5 -metadata:s:v:0 alpha_mode=1 -an work/roto/$w.webm
  ln -f work/roto/$w.webm comp/assets/media/$w.webm
  echo "$w $(ffprobe -v error -show_entries format=duration -of csv=p=0 work/roto/$w.webm)"
done
echo REBUILD_DONE
