# v2: energy-based cuts at 10 ms resolution. Keep ranges = chosen takes; inside them drop pauses > MAXGAP.
import wave, struct, math, json
KEEP = [(44.70,61.45,'hook'),(67.2,71.15,'intro1'),(75.55,82.0,'intro2'),(92.6,101.2,'cta-mid'),(113.65,121.6,'m1'),(128.5,134.55,'m1b'),(150.75,161.1,'m2'),(172.4,176.7,'m3a'),(183.95,188.7,'m3b'),(189.45,198.3,'m3c'),(217.8,230.65,'sum'),(252.0,258.5,'next'),(267.25,273.1,'outro')]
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
    if m and s[0] <= m[-1][1] + 0.001: m[-1][1] = max(m[-1][1], s[1])
    else: m.append(s)
json.dump(m, open('cuts.json','w'), ensure_ascii=False)
t=0; marks={}
for s,e,l in m: marks.setdefault(l, round(t,2)); t += e-s
print(len(m), 'segments, total', round(t,2), 's'); print(marks)
