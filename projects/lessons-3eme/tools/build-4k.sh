set -e
cd "$(dirname "$0")/.."
G=$(cat work/grade.txt)
rm -rf work/segs4k && mkdir -p work/segs4k
python3 - <<PY
import json, subprocess
cuts=json.load(open('cuts.json')); L=open('work/segs4k/list.txt','w')
for i,(a,b,_) in enumerate(cuts):
    n=round((b-a)*30); o=f'work/segs4k/s{i:02d}.mp4'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-i','raw/source.MOV','-t',f'{n/30+0.1:.3f}','-map','0:v:0','-an',
      '-vf',"fps=30,scale=2160:3840:flags=lanczos,$G,tpad=stop_mode=clone:stop=2,format=yuv420p",'-frames:v',str(n),
      '-c:v','libx264','-preset','medium','-crf','14','-g','30',o],check=True)
    L.write(f"file 's{i:02d}.mp4'\n")
PY
ffmpeg -nostdin -v error -y -f concat -i work/segs4k/list.txt -c copy -movflags +faststart work/source-4k.mp4
echo "4k frames: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 work/source-4k.mp4)"
mkdir -p work/media-1080 && cp -f comp/assets/media/source.mp4 work/media-1080/source.mp4
ffmpeg -nostdin -v error -y -i work/source-4k.mp4 -i work/voice-true.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest work/source-4k-a.mp4
ln -f work/source-4k-a.mp4 comp/assets/media/source.mp4
(cd comp && npx --yes hyperframes@0.9.91 render . -o ../work/final-4k-raw.mp4 --resolution portrait-4k --fps 30 --video-bitrate 45M --video-frame-format png > ../work/render4k.log 2>&1) || { ln -f work/media-1080/source.mp4 comp/assets/media/source.mp4; exit 1; }
ln -f work/media-1080/source.mp4 comp/assets/media/source.mp4
# speed +7% (same as the 1080 delivery), mix already −14 LUFS
ffmpeg -nostdin -v error -y -i work/final-4k-raw.mp4 -i audio/mix.wav -filter_complex "[0:v]setpts=PTS/1.07,fps=30[v];[1:a]atempo=1.07,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v 45M -maxrate 55M -bufsize 90M -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart renders/lessons-3eme-v2-fast7-4k.mp4
ffmpeg -nostdin -v error -y -i renders/lessons-3eme-v2-fast7-4k.mp4 -c:v libx264 -preset slow -b:v 13.5M -maxrate 16M -bufsize 27M -pix_fmt yuv420p -c:a copy -movflags +faststart renders/lessons-3eme-v2-fast7-4k-share.mp4
echo ALL_DONE
