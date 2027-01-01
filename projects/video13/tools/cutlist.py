# v2: energy-based cuts at 10 ms resolution. Keep ranges = chosen takes; inside them drop pauses > MAXGAP.
import wave, struct, math, json
KEEP = [(17.5,21.45,'G1'),(26.15,31.65,'L2'),(45.55,54.9,'G2'),(65.85,70.95,'DEF'),(71.85,75.3,'EX1'),(76.8,80.4,'EX2'),
        (84.85,88.45,'W3'),(91.45,94.4,'EX3'),(99.85,106.2,'W4'),(110.4,119.15,'CMP'),(153.7,162.7,'G3'),(145.5,148.55,'EX4'),
        (198.25,202.75,'G4'),(209.8,213.0,'NO1'),(221.4,223.9,'NO2'),(226.5,230.3,'CTA')]
THR, STEP, MAXGAP, PAD = -40.0, 0.01, 0.16, 0.05
w = wave.open('work/audio16k.wav'); sr = w.getframerate()
def frames(a, b):
    w.setpos(int(a*sr)); n = int((b-a)*sr); d = struct.unpack('<%dh' % n, w.readframes(n)); k = int(STEP*sr)
    return [20*math.log10(math.sqrt(sum(x*x for x in d[i:i+k])/k)/32768+1e-9) for i in range(0, n-k+1, k)]
out = []
for a, b, lab in KEEP:
    db = frames(a, b); on = [v > THR for v in db]
    # smooth: fill speech holes shorter than MAXGAP, drop blips shorter than 60 ms
    runs, i = [], 0
    while i < len(on):
        j = i
        while j < len(on) and on[j] == on[i]: j += 1
        runs.append([on[i], i, j]); i = j
    for r in runs:
        if not r[0] and (r[2]-r[1])*STEP <= MAXGAP and r[1] > 0 and r[2] < len(on): r[0] = True
    sp = []
    for v, s, e in runs:
        if v:
            if sp and sp[-1][1] == s: sp[-1][1] = e
            else: sp.append([s, e])
    for s, e in sp:
        if (e-s)*STEP < 0.06: continue
        out.append([round(max(a, a+s*STEP-PAD),3), round(min(b, a+e*STEP+PAD),3), lab])
# merge touching
m = []
for s in out:
    if m and m[-1][0] <= s[0] <= m[-1][1] + 0.001: m[-1][1] = max(m[-1][1], s[1])  # only forward in time (a segment moved earlier stays its own)
    else: m.append(s)
json.dump(m, open('cuts.json','w'), ensure_ascii=False)
t=0; marks={}
for s,e,l in m: marks.setdefault(l, round(t,2)); t += e-s
print(len(m), 'segments, total', round(t,2), 's'); print(marks)
