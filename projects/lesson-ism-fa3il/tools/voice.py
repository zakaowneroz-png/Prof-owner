"""Join the voice notes in lesson order, cut every pause over GAP, remap word times.
usage: voice.py <dir with NN.48.wav and turbo/NN.json> <out dir>"""
import sys, json, wave
import numpy as np
SRC, OUT = sys.argv[1:3]
ORDER = [21, 16, 17, 18, 19, 20]        # 15 = first take of the intro, replaced by 21
SR, GAP, SECT, PAUSE, TH = 48000, .16, .45, 3.0, -42.0
out, words, t, removed = [], [], 0.0, []
def add(x):
    global t
    out.append(x); t += len(x) / SR
for n in ORDER:
    w = wave.open(f"{SRC}/{n}.48.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    dur = len(a) / SR; H = SR // 100
    F = np.fft.rfft(a); F[np.fft.rfftfreq(len(a), 1/SR) < 100] = 0; b = np.fft.irfft(F, len(a))
    db = 20*np.log10(np.sqrt(np.mean(b[:len(b)//H*H].reshape(-1, H)**2, 1)) + 1e-9)
    loud = db > TH; runs, i = [], 0                       # speech runs, joined across gaps <= GAP
    while i < len(loud):
        if loud[i]:
            j = i
            while j < len(loud) and loud[j]: j += 1
            if runs and (i - runs[-1][1]) / 100 <= GAP: runs[-1][1] = j
            else: runs.append([i, j])
            i = j
        else: i += 1
    runs = [r for r in runs if r[1] - r[0] >= 5]          # under 50 ms = click
    keep = [(max(0, r[0]/100 - .08), min(dur, r[1]/100 + .08)) for r in runs]   # 80 + 80 ms = GAP
    if out: add(np.zeros(int(SECT * SR), np.float32))
    W = [x for s in json.load(open(f"{SRC}/turbo/{n}.json"))["segments"] for x in s["words"]]; paused = False; t0 = t
    for i, (s, e) in enumerate(keep):
        if i:
            g = s - keep[i-1][1]; removed.append(g)
            if n == 19 and not paused and 21 < keep[i-1][1] < 24.6 and g > 1: add(np.zeros(int(PAUSE*SR), np.float32)); paused = True   # student tries alone
        seg = a[int(s*SR):int(e*SR)].copy(); f = int(.008*SR); r = np.linspace(0,1,f); seg[:f] *= r; seg[-f:] *= r[::-1]
        lo = -1 if i == 0 else (keep[i-1][1] + s) / 2; hi = 1e9 if i == len(keep)-1 else (e + keep[i+1][0]) / 2
        for x in W:
            m = (x["start"] + x["end"]) / 2
            if lo <= m < hi: words.append(dict(w=x["word"].strip(), start=round(t + min(max(0, x["start"]-s), e-s),3), end=round(t + min(e, x["end"]) - s,3), src=n))
        add(seg)
    print(n, f"{dur:.1f}s ->", round(t - t0, 1), "parts", len(keep), "paused" if paused else "")
x = np.concatenate(out)
w = wave.open(f"{OUT}/voice-raw.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
json.dump(words, open(f"{OUT}/words.json","w"), ensure_ascii=False, indent=0); print("removed", round(sum(removed),1), "s in", len(removed), "cuts; total", round(t, 2), "words", len(words))
