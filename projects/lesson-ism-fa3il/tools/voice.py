"""Join the voice notes in lesson order, shorten pauses, remap word times.
usage: voice.py <dir with NN.48.wav and turbo/NN.json> <out dir>"""
import sys, json, re, subprocess, wave
import numpy as np
SRC, OUT = sys.argv[1:3]
paused = False
ORDER = [21, 16, 17, 18, 19, 20]        # 15 = first take of the intro, replaced by 21
SR, GAP, SECT, PAUSE = 48000, .35, .8, 3.0
out, words, chapters, t = [], [], [], 0.0
def add(x):
    global t
    out.append(x); t += len(x) / SR
for n in ORDER:
    w = wave.open(f"{SRC}/{n}.48.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    dur = len(a) / SR
    log = subprocess.run(["ffmpeg","-nostdin","-i",f"{SRC}/{n}.48.wav","-af","highpass=f=100,silencedetect=noise=-40dB:d=0.3","-f","null","-"],capture_output=True,text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([-\d.]+)", log)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    if len(en) < len(st): en.append(dur)
    keep, p = [], 0.0
    for s, e in zip(st, en):
        if s - p > .08: keep.append((max(0, p - .1), min(dur, s + .12)))   # .08 s min: drop clicks
        p = e
    if dur - p > .08: keep.append((max(0, p - .1), dur))
    if out: add(np.zeros(int((SECT) * SR), np.float32))
    chapters.append((n, round(t, 2)))
    W = [x for s in json.load(open(f"{SRC}/turbo/{n}.json"))["segments"] for x in s["words"]]
    for i, (s, e) in enumerate(keep):
        if i:
            real = s - keep[i-1][1]
            g = min(max(real, 0), GAP - .22)
            if n == 19 and not paused and 21 < keep[i-1][1] < 24.6: g, paused = PAUSE, True   # student tries alone
            add(np.zeros(int(g * SR), np.float32))
        seg = a[int(s*SR):int(e*SR)].copy(); f = int(.01*SR); r = np.linspace(0,1,f); seg[:f] *= r; seg[-f:] *= r[::-1]
        for x in W:
            m = (x["start"] + x["end"]) / 2
            lo = -1 if i == 0 else (keep[i-1][1] + s) / 2; hi = 1e9 if i == len(keep)-1 else (e + keep[i+1][0]) / 2
            if lo <= m < hi: words.append(dict(w=x["word"].strip(), start=round(t + max(0, x["start"]-s),3), end=round(t + min(e, x["end"]) - s,3), src=n))
        add(seg)
    print(n, f"{dur:.1f}s -> parts", len(keep), "cut to", round(t - chapters[-1][1], 1))
x = np.concatenate(out)
w = wave.open(f"{OUT}/voice-raw.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
json.dump(words, open(f"{OUT}/words.json","w"), ensure_ascii=False, indent=0); print("chapters", chapters, "total", round(t, 1), "words", len(words))
