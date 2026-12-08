# v2: energy-based cuts at 10 ms resolution. Keep ranges = chosen takes; inside them drop pauses > MAXGAP.
import wave, struct, math, json
KEEP = [(24.35,30.35,'hook'),(36.45,40.9,'hook2'),(52.6,59.85,'intro'),(62.25,63.85,'intro2'),
(85.2,94.45,'aristo'),(100.95,105.05,'naf3'),(109.6,112.2,'naf3b'),(119.0,126.95,'mut3a'),(140.1,142.95,'la-tadum'),
(149.2,155.15,'fadila'),(158.45,164.3,'fadila2'),(169.05,172.4,'haqiqiya'),(196.95,201.25,'hegel'),(202.7,207.25,'hegel2'),
(215.75,219.35,'sira3'),(226.75,238.25,'sayed'),(272.1,279.85,'kristeva'),(291.85,295.35,'gharib'),(305.35,309.1,'ghraba'),
(309.8,312.05,'qabul'),(325.8,330.15,'cta'),(334.8,341.7,'cta2')]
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
