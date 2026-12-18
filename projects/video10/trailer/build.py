# Cinematic B&W trailer for video 10. usage: python3 trailer/build.py  (run from projects/video10)
import json, subprocess, os
FPS = 30
SRC = 'work/cut-video-4k.mp4'
os.makedirs('trailer/segs', exist_ok=True)
BW = "eq=contrast=1.1:brightness=-0.02:saturation=0.95,vignette=angle=PI/4.2,noise=alls=9:allf=t+u,format=yuv420p"
# (kind, arg, seconds)
PLAN = [('black', None, 0.5), ('clip', 0.00, 0.90), ('card', 'k1', 0.90), ('clip', 1.70, 0.85), ('card', 'k2', 0.90)]
PLAN += [('card', 'y' + y, 0.25) for y in ('2008', '2010', '2011', '2013', '2017', '2018', '2020', '2022')]
PLAN += [('clip', 3.38, 0.85), ('black', None, 0.40), ('hold', 6.0, 2.80), ('clip', 15.47, 0.60), ('end', 'end', 3.30)]
def run(a): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y'] + a, check=True)
t, segs, marks = 0.0, [], []
for i, (k, a, d) in enumerate(PLAN):
    n = round(d * FPS); out = f'trailer/segs/{i:02d}.mp4'; enc = ['-frames:v', str(n), '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', out]
    if k == 'black':
        run(['-f', 'lavfi', '-i', 'color=black:s=1080x1920:r=30', *enc])
    elif k in ('card', 'end'):
        fade = ',fade=t=out:st=%.2f:d=0.7' % (d - 0.7) if k == 'end' else ''
        run(['-f', 'lavfi', '-i', 'color=black:s=1080x1920:r=30', '-loop', '1', '-i', f'trailer/png/{a}.png', '-filter_complex',
             f'[0][1]overlay=0:0,noise=alls=7:allf=t+u{fade},format=yuv420p', *enc])
    else:
        z = 0.06 if k == 'hold' else 0.035
        zp = f"zoompan=z='1+{z}*on/{n}':x='iw/2-iw/zoom/2':y='ih*0.42-ih/zoom*0.42':d=1:s=1080x1920:fps=30"
        vf = f'{zp},{BW}'
        if k == 'hold':
            run(['-ss', str(a), '-i', SRC, '-loop', '1', '-i', 'trailer/png/t1.png', '-loop', '1', '-i', 'trailer/png/t2.png', '-filter_complex',
                 f"[0:v]{vf}[v];[1]format=rgba,fade=in:st=0.3:d=0.3:alpha=1,fade=out:st=1.35:d=0.2:alpha=1[a];[2]format=rgba,fade=in:st=1.6:d=0.3:alpha=1[b];"
                 f"[v][a]overlay=0:0:shortest=1[v2];[v2][b]overlay=0:0:shortest=1,format=yuv420p", *enc])
        else:
            run(['-ss', str(a), '-i', SRC, '-vf', vf, *enc])
    segs.append(out); marks.append({'kind': k, 'arg': a, 'at': round(t, 3), 'dur': n / FPS, 'src': a if k in ('clip', 'hold') else None}); t += n / FPS
open('trailer/segs/list.txt', 'w').write(''.join(f"file '{os.path.basename(s)}'\n" for s in segs))
run(['-f', 'concat', '-safe', '0', '-i', 'trailer/segs/list.txt', '-c', 'copy', 'trailer/video.mp4'])
json.dump(marks, open('trailer/marks.json', 'w'), ensure_ascii=False, indent=0)
print('total', round(t, 3))
