# Word timings from the user's taps: tap k = start of phrase k+2 (phrase 1 starts at 0); last tap = end of speech.
# Each start: tap − 0.2 s reaction, snapped to a detected pause end within 0.35 s. Words inside a phrase follow its syllable peaks.
import sys, json, re, wave, numpy as np
words_p, pauses_p, wav, taps_s, out = sys.argv[1:6]
W = json.load(open(words_p)); P = [tuple(map(float, p.split('-'))) for p in open(pauses_p).read().split()]
taps = json.loads(taps_s)
ph, cur = [], []
for i, w in enumerate(W):
    cur.append(i)
    if re.search(r'[،.؟:]$', w['w']): ph.append(cur); cur = []
assert len(ph) == len(taps), (len(ph), len(taps))
def snap(t):
    c = [e for s, e in P if abs(e - t) <= 0.35]
    return min(c, key=lambda e: abs(e - t)) if c else t
starts = [0.0] + [snap(t - 0.2) for t in taps[:-1]]
speech_end = taps[-1] - 0.2
ends = []
for k in range(len(ph)):
    nxt = starts[k + 1] if k + 1 < len(ph) else speech_end
    c = [s for s, e in P if starts[k] + 0.3 < s < nxt and nxt - e < 0.05]   # pause right before the next phrase
    ends.append(c[-1] if c else nxt)
# syllable peaks
w_ = wave.open(wav); x = np.frombuffer(w_.readframes(w_.getnframes()), np.int16).astype(float)
hop = 160; n = len(x) // hop; e = np.sqrt(np.mean(x[:n*hop].reshape(n, hop) ** 2, axis=1)) + 1e-9
db = np.convolve(20 * np.log10(e), np.ones(5) / 5, 'same'); floor = np.percentile(db, 30); pk = []
for i in range(2, n - 2):
    if db[i] == db[i-2:i+3].max() and db[i] > floor + 12:
        if not pk or i - pk[-1] > 9: pk.append(i)
        elif db[i] > db[pk[-1]]: pk[-1] = i
T = np.array(pk) * hop / 16000
for g, a, b in zip(ph, starts, ends):
    L = [len(re.sub(r'[^\w]', '', W[i]['w'])) for i in g]
    tp = T[(T >= a) & (T < b)]; k = len(tp)
    if k >= 2:
        grid = np.concatenate([[a], (tp[:-1] + tp[1:]) / 2, [b]]); cum = np.concatenate([[0], np.cumsum(L)]) / sum(L) * k
        at = lambda s: float(np.interp(s, np.arange(k + 1), grid))
    else:
        cum = np.concatenate([[0], np.cumsum(L)]) / sum(L); at = lambda s: a + (b - a) * s
    for j, i in enumerate(g): W[i]['start'], W[i]['end'], W[i]['p'] = round(at(cum[j]), 3), round(at(cum[j + 1]), 3), 0.8
json.dump(W, open(out, 'w'), ensure_ascii=False, indent=0)
for g, a, b in zip(ph, starts, ends): print(f"{a:6.2f}-{b:6.2f}  {' '.join(W[i]['w'] for i in g)[:58]}")
