# Jump-cut plan: drop every detected pause (keep 0.06 s of air each side); remap word times onto the tightened timeline.
import json, sys
P = [tuple(map(float, p.split('-'))) for p in open(sys.argv[1]).read().split()]
W = json.load(open(sys.argv[2])); END = float(sys.argv[3]); PAD = 0.08
keep, t = [], 0.0
for s, e in P:
    if e - s < 0.18: continue
    a, b = s + PAD, e - PAD
    if a > t: keep.append((round(round(t * 30) / 30, 4), round(round(a * 30) / 30, 4)))
    t = b
keep.append((round(round(t * 30) / 30, 4), round(round(END * 30) / 30, 4)))
def remap(x):
    acc = 0.0
    for a, b in keep:
        if x < a: return acc
        if x <= b: return acc + (x - a)
        acc += b - a
    return acc
for w in W: w['start'], w['end'] = round(remap(w['start']), 3), round(remap(w['end']), 3)
total = sum(b - a for a, b in keep)
json.dump({'keep': keep, 'duration': round(total, 3)}, open('work/cuts.json', 'w'), indent=0)
json.dump(W, open('work/words.json', 'w'), ensure_ascii=False, indent=0)
print(len(keep), 'segments, new duration', round(total, 2), 's (was', END, ')')
