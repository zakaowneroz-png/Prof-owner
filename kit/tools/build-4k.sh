set -e
cd /home/user/my-project/edits/IMG_1426
source ~/.claude/skills/video-editor-skill/scripts/env.sh
mkdir -p work/segs4k work/roto4k
# 1) re-cut the ORIGINAL 4K footage with the same cut list (video only; audio comes from mix.wav)
python3 - <<'PY'
import json, subprocess
cuts = json.load(open('cuts.json')); L = open('work/segs4k/list.txt','w')
for i,(a,b,_) in enumerate(cuts):
    o=f'work/segs4k/s{i:02d}.mp4'
    G=open('work/grade-chosen.txt').read().strip()
    d=b-a
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-i','../../footage/IMG_1426.MOV','-t',f'{d:.3f}','-map','0:v:0','-map','0:a:0',
      '-vf',f'scale=2160:3840:flags=lanczos,fps=30,{G},format=yuv420p','-c:v','libx264','-preset','medium','-crf','16','-g','30',
      '-af',f'afade=t=in:d=0.012,afade=t=out:st={max(0,d-0.015):.3f}:d=0.015','-c:a','aac','-b:a','192k','-ar','48000',o],check=True)
    L.write(f"file 's{i:02d}.mp4'\n")
L.close()
PY
ffmpeg -nostdin -v error -y -f concat -i work/segs4k/list.txt -c copy -movflags +faststart work/source-4k.mp4
echo "4k cut: $(ffprobe -v error -show_entries format=duration -of csv=p=0 work/source-4k.mp4)s"
# 2) 4K cut-outs: same windows, cleaned 1080 mattes scaled up to 2160x3840
for w in "w1 0 11.0" "w2 21.4 30.4" "w3 57.57 64.77"; do set -- $w
  D=work/roto4k/$1; rm -rf $D; mkdir -p $D
  ffmpeg -nostdin -v error -y -ss $2 -to $3 -i work/source-4k.mp4 -r 30 -an -c:v libx264 -preset fast -crf 14 -pix_fmt yuv420p $D/clip.mp4
  ffmpeg -nostdin -v error -y -i $D/clip.mp4 -framerate 30 -i work/roto/$1/masks-clean/%05d.png -filter_complex \
   "[1:v]format=gray,tmix=frames=3,lut=y='clip((val-56)*1.4,0,255)',erosion,gblur=sigma=0.8,scale=2160:3840:flags=bicubic[m];[0:v]setpts=PTS-STARTPTS[v];[v][m]alphamerge,format=yuva420p[o]" \
   -map "[o]" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 26 -row-mt 1 -deadline good -cpu-used 5 -metadata:s:v:0 alpha_mode=1 -an work/roto4k/$1.webm
  echo "$1 4k cut-out: $(ffprobe -v error -show_entries format=duration -of csv=p=0 work/roto4k/$1.webm)s"
done
# 3) swap the 4K media into the composition (keep the 1080 media for drafts)
mkdir -p comp/assets/media-1080 && cp -l comp/assets/media/*.mp4 comp/assets/media/*.webm comp/assets/media-1080/ 2>/dev/null || true
ln -f work/source-4k.mp4 comp/assets/media/source.mp4
for w in w1 w2 w3; do ln -f work/roto4k/$w.webm comp/assets/media/$w.webm; done
# 4) render at 2160x3840 and mux the mix
cd comp && hyperframes render . -o ../renders/final-4k-raw.mp4 --resolution portrait-4k --fps 30 --video-bitrate 45M --video-frame-format png 2>&1 | tail -2
cd .. && ffmpeg -nostdin -v error -y -i renders/final-4k-raw.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart renders/IMG_1426-final-4k.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact renders/IMG_1426-final-4k.mp4
# 1080 upload master from the 4K render (same grade)
ffmpeg -nostdin -v error -y -i renders/IMG_1426-final-4k.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset slow -b:v 16M -maxrate 20M -bufsize 32M -pix_fmt yuv420p -c:a copy -movflags +faststart renders/IMG_1426-final-1080-v2.mp4
cp renders/IMG_1426-final-4k.mp4 renders/IMG_1426-final-1080-v2.mp4 /home/user/my-project/
echo ALL_DONE
