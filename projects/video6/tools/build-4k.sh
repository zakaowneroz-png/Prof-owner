# Video 6 — true 4K finals from the original MOV: same cut list, same 0.2 s freeze after «شهر 6», 4K cut-out.
set -e
cd "$(dirname "$0")/.."
G=$(cat work/grade.txt); F=558; N=6
rm -rf work/segs4k && mkdir -p work/segs4k
python3 - <<PY
import json, subprocess
cuts=json.load(open('cuts.json')); L=open('work/segs4k/list.txt','w')
for i,(a,b,_) in enumerate(cuts):
    n=round((b-a)*30); o=f'work/segs4k/s{i:02d}.mp4'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-i','raw/IMG.MOV','-t',f'{n/30+0.1:.3f}','-map','0:v:0','-an',
      '-vf',"fps=30,scale=2160:3840:flags=lanczos,$G,tpad=stop_mode=clone:stop=2,format=yuv420p",'-frames:v',str(n),
      '-c:v','libx264','-preset','medium','-crf','14','-g','30',o],check=True)
    L.write(f"file 's{i:02d}.mp4'\n")
PY
ffmpeg -nostdin -v error -y -f concat -i work/segs4k/list.txt -c copy work/cut-4k.mp4
# freeze + voice
ffmpeg -nostdin -v error -y -i work/cut-4k.mp4 -i work/voice-v3.wav -filter_complex "[0:v]split[a][b];[a]trim=end_frame=$F,setpts=PTS-STARTPTS,tpad=stop=$N:stop_mode=clone[v1];[b]trim=start_frame=$F,setpts=PTS-STARTPTS[v2];[v1][v2]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 14 -g 30 -c:a aac -b:a 192k -shortest -movflags +faststart work/source-4k.mp4
echo "4k frames: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 work/source-4k.mp4)"
# 4K cut-out (masks upscaled), then the same freeze
ffmpeg -nostdin -v error -y -i work/cut-4k.mp4 -framerate 30 -i work/roto/masks-v2/%05d.png -dn -filter_complex "[0:v]setpts=PTS-STARTPTS[v];[1:v]setpts=PTS-STARTPTS,scale=2160:3840:flags=bicubic,format=gray,tmix=frames=3,lut=y='clip((val-56)*1.4,0,255)',erosion,erosion,erosion,gblur=sigma=2.2[m];[v][m]alphamerge,format=yuva420p,split[a][b];[a]trim=end_frame=$F,setpts=PTS-STARTPTS,tpad=stop=$N:stop_mode=clone[v1];[b]trim=start_frame=$F,setpts=PTS-STARTPTS[v2];[v1][v2]concat=n=2:v=1:a=0,format=yuva420p[o]" \
  -map "[o]" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 26 -row-mt 1 -tile-columns 2 -deadline good -cpu-used 5 -metadata:s:v:0 alpha_mode=1 -an work/subject-4k.webm
mkdir -p work/media-1080 && cp -f comp/assets/media/source.mp4 work/media-1080/source.mp4 && cp -f comp/assets/media/subject.webm work/media-1080/subject.webm
ln -f work/source-4k.mp4 comp/assets/media/source.mp4; cp -f work/subject-4k.webm comp/assets/media/subject.webm
cd comp && npx hyperframes render . -o ../renders/final-4k-raw.mp4 --resolution portrait-4k --fps 30 --video-bitrate 45M --video-frame-format png > ../work/render4k.log 2>&1
cd .. && ffmpeg -nostdin -v error -y -i renders/final-4k-raw.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart renders/baqi-lwaqt-final-4k.mp4
ffmpeg -nostdin -v error -y -i renders/baqi-lwaqt-final-4k.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset slow -b:v 16M -maxrate 20M -bufsize 32M -pix_fmt yuv420p -c:a copy -movflags +faststart renders/baqi-lwaqt-final-1080.mp4
ffmpeg -nostdin -v error -y -i renders/baqi-lwaqt-final-4k.mp4 -c:v libx264 -preset slow -b:v 13.5M -maxrate 16M -bufsize 27M -pix_fmt yuv420p -c:a copy -movflags +faststart renders/baqi-lwaqt-final-4k-share.mp4
ln -f work/media-1080/source.mp4 comp/assets/media/source.mp4; cp -f work/media-1080/subject.webm comp/assets/media/subject.webm
for f in renders/baqi-lwaqt-final-4k.mp4 renders/baqi-lwaqt-final-1080.mp4 renders/baqi-lwaqt-final-4k-share.mp4; do ffprobe -v error -show_entries format=duration,size:stream=width,height -of compact $f; done
echo ALL_DONE
