# فيديو 10: المونطاج = B (كلام، مسرّع 8%) + لقطات صامتة (اليدين مشبوكين، بالسرعة العادية) تحت الأسئلة + C (كلام، مسرّع 8%).
# فيديو مطابق للفريم + صوت PCM مطابق للعينة. usage: python3 tools/rough.py [proxy|4k]
import json, subprocess, sys, wave, numpy as np
MODE = sys.argv[1] if len(sys.argv) > 1 else 'proxy'
SP_V, SP_F = 1.08, 1.0
FILLER = [(44.5, 52.0), (30.8, 36.3), (19.8, 21.57)]
cuts = json.load(open('cuts.json'))
SEGS = [(a, b, SP_V, 1) for a, b, l in cuts if l == 'B'] + [(a, b, SP_F, 0) for a, b in FILLER] + [(a, b, SP_V, 1) for a, b, l in cuts if l == 'C']
G = open('work/grade.txt').read().strip()
src, scale, tag, crf = ('work/proxy.mp4', '', '', '16') if MODE == 'proxy' else ('raw/source.MOV', ',scale=2160:3840:flags=lanczos', '-4k', '14')
subprocess.run(['mkdir', '-p', f'work/segs{tag}'])
L = open(f'work/segs{tag}/list.txt', 'w'); plan = []; t = 0
for i, (a, b, sp, voice) in enumerate(SEGS):
    n = round((b - a) / sp * 30); o = f'work/segs{tag}/s{i:02d}.mp4'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(a), '-t', f'{b-a+0.3:.3f}', '-i', src, '-an',
        '-vf', f'setpts=(PTS-STARTPTS)/{sp},fps=30{scale},{G},tpad=stop_mode=clone:stop=6', '-frames:v', str(n),
        '-c:v', 'libx264', '-preset', 'veryfast' if MODE == 'proxy' else 'medium', '-crf', crf, '-g', '30', '-pix_fmt', 'yuv420p', o], check=True)
    L.write(f"file 's{i:02d}.mp4'\n"); plan.append((round(t, 3), n, voice, a, b, sp)); t += n / 30
L.close()
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-i', f'work/segs{tag}/list.txt', '-c', 'copy', f'work/cut-video{tag}.mp4'], check=True)
if MODE == 'proxy':
    w = wave.open('work/orig48k.wav'); sr = w.getframerate()
    A = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float32)
    out = []
    for t0, n, voice, a, b, sp in plan:
        N = n * 1600
        if not voice: out.append(np.zeros((N, 2), np.float32)); continue
        seg = A[int(round(a * sr)):int(round(b * sr))].clip(-32768, 32767).astype(np.int16)
        r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '2', '-i', '-', '-af', f'atempo={sp}', '-f', 's16le', '-'],
                           input=seg.tobytes(), capture_output=True, check=True)
        s = np.frombuffer(r.stdout, dtype=np.int16).reshape(-1, 2).astype(np.float32)
        s = np.vstack([s, np.zeros((max(0, N - len(s)), 2), np.float32)])[:N]
        fi, fo = int(.012 * sr), int(.015 * sr); s[:fi] *= np.linspace(0, 1, fi)[:, None]; s[-fo:] *= np.linspace(1, 0, fo)[:, None]
        out.append(s)
    V = np.vstack(out).clip(-32768, 32767).astype(np.int16)
    o = wave.open('work/voice-true.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes(V.tobytes()); o.close()
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', 'work/cut-video.mp4', '-i', 'work/voice-true.wav', '-map', '0:v', '-map', '1:a',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'work/source-fixed.mp4'], check=True)
    json.dump(plan, open('work/plan.json', 'w'))
for p in plan: print(p)
print('total', round(t, 3), 's =', sum(p[1] for p in plan), 'frames')
