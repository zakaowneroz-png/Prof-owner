# موسيقى مصنوعة (بلا حقوق) على إيقاع المشاهد: python3 tools/music.py audio/raw.wav
# كتقرا film/data.js: كل مشهد كيبدا على ضربة، whoosh قبل كل انتقال، والختام انفراج.
import json, os, sys
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(R, '../../kit/tools'))
import score2 as k
SR = k.SR
D = json.loads(open(os.path.join(R, 'film/data.js')).read()[len('window.DATA='):])
B = 60 / D['bpm']; starts = np.cumsum([0] + [s['beats'] for s in D['scenes']]); fin = int(starts[-1]); beats = fin + D['finaleBeats']
N = int(beats * B * SR); drums, mus, fx = np.zeros(N), np.zeros(N), np.zeros(N)
CH = [(45, [57, 60, 64, 71]), (41, [57, 60, 65, 72]), (48, [55, 60, 64, 71]), (43, [55, 59, 62, 69])]   # Am9 Fmaj C G
def swell(d, a, b):   # whoosh ناعم
    n = int(d * SR); x = np.linspace(0, 1, n); w = k.rng.standard_normal(n); lo, hi = k.lp(w, a), k.lp(w, b)
    return (lo * (1 - x) + hi * x) * np.sin(np.pi * x ** 1.6) ** 2
def clap():
    n = int(.2 * SR); x = np.arange(n) / SR; return k.lp(k.hp(k.rng.standard_normal(n), 900), 5000) * np.exp(-x * 26)
def boom():
    n = int(1.6 * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * (38 * x + 40 / 14 * (1 - np.exp(-14 * x)))) * np.exp(-x * 2.6)
arp = [0, 2, 1, 3, 2, 1, 3, 2]
for b in range(beats):
    root, ch = CH[(b // 4) % 4]; t = b * B; F = b >= fin; intro = b < 4
    if b % 4 == 0:
        k.place(mus, t, k.pad([m for m in ch], 4 * B + .4), .5)
    if not F or b == fin:
        k.place(drums, t, k.kick(), .9 if not intro else .6)
        if not intro and b % 2 == 1: k.place(drums, t, clap(), .22)
        for h in (.5,) if intro else (0, .25, .5, .75): k.place(drums, t + h * B, k.hat(), .55 if h == .5 else .28)
        for h in (0, .75) if b % 2 else (0, .5): k.place(mus, t + h * B, k.bass(root - 12, B * .45), .55)
    for i in (0, 1) if not F else (0,):
        k.place(mus, t + i * B / 2, k.pluck(ch[arp[(b * 2 + i) % 8]] + 12, .9, 3200), .17)
for s in starts[1:]:
    k.place(fx, s * B - .55, swell(.95, 500, 3500), .5)
    k.place(fx, s * B, boom(), .5 if s != fin else 1.0)
duck = np.ones(N)                                       # side-chain خفيف
for b in range(fin + 1):
    a = int(b * B * SR); n = min(int(.28 * SR), N - a)
    if n > 0: duck[a:a + n] = np.minimum(duck[a:a + n], .5 + .5 * np.linspace(0, 1, n))
nz = lambda x: x / (np.max(np.abs(x)) + 1e-9)
out = nz(drums) * .6 + k.reverb(nz(mus), 1.8, .16) * duck * .75 + nz(fx) * .4
e = int(1.4 * SR); out[-e:] *= np.linspace(1, 0, e) ** 1.5
k.write(sys.argv[1], np.tanh(out * 1.1)); print(sys.argv[1], round(N / SR, 2), 's')
