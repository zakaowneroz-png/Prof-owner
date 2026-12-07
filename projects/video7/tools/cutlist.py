# v2: energy-based cuts at 10 ms resolution. Keep ranges = chosen takes; inside them drop pauses > MAXGAP.
import wave, struct, math, json, os
KEEP = [(24.4,29.6,'hook'),(36.5,41.0,'arastu2300'),(52.6,59.8,'intro'),(62.2,63.85,'intro2'),(85.2,94.45,'G1-B'),(101.0,105.05,'manfaa'),(109.6,112.2,'manfaa2'),(119.0,127.0,'mutaa'),(140.1,142.95,'G2-C'),(149.2,155.1,'fadila'),(158.5,164.3,'fadila2'),(169.0,172.4,'fadila3'),(197.0,207.25,'G3-B hegel'),(208.55,212.2,'G4-A'),(226.8,233.55,'siraa'),(233.6,238.25,'sayyid'),(272.1,279.85,'G5-C kristeva'),(305.35,309.1,'G6-B'),(309.8,312.05,'taqabbul'),(325.8,330.1,'G7-B cta'),(334.8,341.7,'cta2')]
THR, STEP, MAXGAP, PAD, PADEND, TAIL = -42.0, 0.01, 0.45, 0.06, 0.18, float(os.environ.get('TAIL', -53))
TAILPAD = float(os.environ.get('TAILPAD', 0.10)); OUT = os.environ.get('OUT', 'cuts.json')  # v3: كلمات ما كتقطعش فالحرف الأخير
w = wave.open('work/audio16k.wav'); sr = w.getframerate()
def frames(a, b):
    w.setpos(int(a*sr)); n = int((b-a)*sr); d = struct.unpack('<%dh' % n, w.readframes(n)); k = int(STEP*sr)
    return [20*math.log10(math.sqrt(sum(x*x for x in d[i:i+k])/k)/32768+1e-9) for i in range(0, n-k+1, k)]
out = []
for a, b, lab in KEEP:
    db = frames(a, b+0.4); on = [v > THR for v in db]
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
    sp = [x for x in sp if (x[1]-x[0])*STEP >= 0.06]
    for s, e in sp:
        # نهاية الكلمة: نتبعو الصوت حتى يطيح للأرضية (−49 dB) باش الحرف الأخير يكمل، وبلا سكوت زايد
        k = e
        while k < len(db) and k < e + 35 and db[k] > TAIL: k += 1
        out.append([round(max(a, a+s*STEP-PAD),3), round(min(b+0.4, a+k*STEP+TAILPAD),3), lab])
# merge touching
m = []
for s in out:
    if m and s[0] <= m[-1][1] + 0.001: m[-1][1] = max(m[-1][1], s[1])
    else: m.append(s)
json.dump(m, open(OUT,'w'), ensure_ascii=False)
t=0; marks={}
for s,e,l in m: marks.setdefault(l, round(t,2)); t += e-s
print(len(m), 'segments, total', round(t,2), 's'); print(marks)
