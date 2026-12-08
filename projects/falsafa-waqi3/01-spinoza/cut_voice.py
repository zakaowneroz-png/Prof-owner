# Voice-only cut (whole file): drop unwanted ranges, shorten pauses, keep intentional long pauses a bit longer.
# Usage: python3 cut_voice.py  (run in work/; reads orig48k.wav, writes voice-cut.wav + voice-cut-map.json)
import json, wave, numpy as np
DROP = [(123.75, 129.5)]          # take 29a + a stray sound; 29b starts ~129.66
THR, STEP = -42.0, 0.01
SHORT, LONG, LONG_IF = 0.25, 0.45, 0.8   # gaps > SHORT become SHORT; gaps > LONG_IF become LONG
w = wave.open('orig48k.wav'); sr = w.getframerate(); ch = w.getnchannels()
A = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch).astype(np.float32)
m = A.mean(1); k = int(STEP*sr); n = len(m)//k
d = 20*np.log10(np.sqrt((m[:n*k].reshape(n,k)**2).mean(1))/32768 + 1e-9)
on = d > THR
for a, b in DROP: on[int(a/STEP):int(b/STEP)] = False
runs, i = [], 0
while i < n:
    j = i
    while j < n and on[j] == on[i]: j += 1
    if on[i]: runs.append([i*STEP, j*STEP])
    i = j
sp = []
for a, b in runs:                      # merge runs split by tiny dips
    if sp and a - sp[-1][1] < 0.2: sp[-1][1] = b
    else: sp.append([a, b])
sp = [[max(0, a-0.05), b+0.08] for a, b in sp if b - a >= 0.08]
def fade(x, ms=10):
    q = min(len(x)//2, int(sr*ms/1000)); r = np.linspace(0, 1, q)[:, None]
    x = x.copy(); x[:q] *= r; x[-q:] *= r[::-1]; return x
out, mp, t = [], [], 0.0
for idx, (a, b) in enumerate(sp):
    clip = fade(A[int(a*sr):int(b*sr)]); out.append(clip)
    mp.append([round(a, 3), round(b, 3), round(t, 3)]); t += len(clip)/sr
    if idx < len(sp)-1:
        g = sp[idx+1][0] - b
        g = LONG if g > LONG_IF else min(g, SHORT)
        g = max(g, 0.0); out.append(np.zeros((int(sr*g), ch), np.float32)); t += g
y = np.clip(np.concatenate(out), -32768, 32767).astype(np.int16)
o = wave.open('voice-cut.wav', 'wb'); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
json.dump(mp, open('voice-cut-map.json', 'w'))   # [orig_start, orig_end, cut_start] per kept piece
print(len(sp), 'pieces, cut length', round(t, 2), 's')
