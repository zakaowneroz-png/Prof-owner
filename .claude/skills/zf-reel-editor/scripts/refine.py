# Snap DTW phrase edges to detected pauses (within 0.5 s) and rescale the words inside each phrase.
import json, re, sys
W = json.load(open(sys.argv[1])); P = [tuple(map(float, p.split('-'))) for p in open(sys.argv[2]).read().split()]
ph, cur = [], []
for w in W:
    cur.append(w)
    if re.search(r'[،.؟:]$', w['w']): ph.append(cur); cur = []
if cur: ph.append(cur)
for g in ph:
    s0, e0 = g[0]['start'], g[-1]['end']
    s1 = min([e for s, e in P if abs(e - s0) <= 0.5] or [s0], key=lambda e: abs(e - s0))
    e1 = min([s for s, e in P if abs(s - e0) <= 0.5] or [e0], key=lambda s: abs(s - e0))
    k = (e1 - s1) / max(e0 - s0, 1e-3)
    for w in g: w['start'] = round(s1 + (w['start'] - s0) * k, 3); w['end'] = round(s1 + (w['end'] - s0) * k, 3)
json.dump(W, open(sys.argv[3], 'w'), ensure_ascii=False, indent=0)
for g in ph: print(f"{g[0]['start']:6.2f}-{g[-1]['end']:6.2f}  {' '.join(w['w'] for w in g)[:60]}")
# --- pass 2: no overlap with the previous phrase; blend word times 50/50 with an even letter-weighted spread
prev = 0.0
for g in ph:
    s, e = max(g[0]['start'], prev), g[-1]['end']
    L = [len(re.sub(r'[^\w]', '', w['w'])) + 1.5 for w in g]; tot = sum(L); acc = 0
    for w, q in zip(g, L):
        even = s + (e - s) * acc / tot; acc += q
        w['start'] = round(max(s, 0.5 * max(w['start'], s) + 0.5 * even), 3)
    for i, w in enumerate(g): w['end'] = round(g[i + 1]['start'] if i + 1 < len(g) else e, 3)
    prev = e
json.dump(W, open(sys.argv[3], 'w'), ensure_ascii=False, indent=0)
print('--- pass 2'); [print(f"{g[0]['start']:6.2f}-{g[-1]['end']:6.2f}  {' '.join(w['w'] for w in g)[:50]}") for g in ph[11:14]]
