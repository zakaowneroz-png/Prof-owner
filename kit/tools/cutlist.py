# v2: energy-based cuts at 10 ms resolution. Keep ranges = chosen takes; inside them drop pauses > MAXGAP.
import wave, struct, math, json
KEEP = [(16.6,22.4,'P0 hook'),(61.7,81.0,'P1 الفرضية'),(86.7,102.0,'P2 استخرج'),(120.2,126.3,'P3 الحقول'),(130.0,138.9,'P3 العلاقة'),(144.1,159.2,'P3 النقطة'),(188.5,201.35,'P4 الإنشاء'),(209.6,219.0,'P4 ترتيب'),(232.5,244.5,'P5 الوقت'),(247.3,253.0,'P5 مراجعة'),(281.85,290.9,'P6 ما تخلي'),(299.2,306.4,'P7 CTA')]
THR, STEP, MAXGAP, PAD = -40.0, 0.01, 0.16, 0.05
w = wave.open('work/transcript/audio16k.wav'); sr = w.getframerate()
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
