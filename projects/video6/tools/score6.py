# «معرفة الغير» — custom score, synthesised (no licences). Emotional piano + investigation suspense.
# Sections follow the edit (rough-cut v1 seconds). usage: python3 score.py out.wav [variant]
#   variant: piano (approved direction) | dark (more suspense) | strings (more orchestral)
import sys, wave
import numpy as np

SR = 44100
DUR = 87.967
N = int(SR * DUR)
rng = np.random.default_rng(11)
VAR = sys.argv[2] if len(sys.argv) > 2 else "piano"

def hz(n): return 440.0 * 2 ** ((n - 69) / 12)          # MIDI → Hz
MAPO = [[0, 0], [2.2667, 2.2667], [4.2, 4.2], [5.8333, 5.8333], [6.6333, 6.6333], [7.6333, 7.6333], [10.1, 10.1], [12.7, 12.7], [14.0667, 14.0667], [15.9333, 15.9333], [21.4667, 21.4667], [25.0333, 25.0333], [26.2333, 26.2333], [27.5667, 27.5667], [29.5333, 29.5333], [32.1, 32.1], [32.9667, 32.9667], [35.0667, 35.0667], [36.7, 36.7], [40.3333, 40.3333], [41.1, 41.1], [41.8, 41.8], [44.0, 44.0], [45.4333, 45.4333], [46.7333, 46.7333], [49.8, 49.8], [51.7333, 51.7333], [54.4, 54.4], [63.3667, 63.3667], [65.1, 65.1], [66.7, 67.7333], [73.4333, 74.4667], [75.1667, 76.2], [76.3, 77.3333], [79.5667, 80.6], [84.0333, 85.0667], [85.2333, 86.2667]]; OLDT = 86.66666666666667; DD = 1.0333
def o2n(t):
    if t >= OLDT: return t - DD
    i = 0
    for k in range(len(MAPO)):
        if t >= MAPO[k][1]: i = k
    return MAPO[i][0] + (t - MAPO[i][1])
def place(buf, at, snd, g=1.0):
    at = o2n(at); i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(snd)); buf[i:j] += g * snd[: j - i]

# ---- instruments ----
def piano(n, dur=3.0, vel=0.7):
    f = hz(n); x = np.arange(int(SR * dur)) / SR
    s = np.zeros_like(x)
    for k, a in enumerate([1, .45, .25, .14, .08, .05], 1):
        fk = f * k * (1 + 0.0004 * k * k)                     # slight inharmonicity
        s += a * np.sin(2 * np.pi * fk * x) * np.exp(-x * (0.9 + 0.55 * k) * (f / 400) ** 0.3)
    s *= np.minimum(1, x / 0.004)
    ham = rng.standard_normal(int(0.01 * SR)) * np.exp(-np.arange(int(0.01 * SR)) / 60) * 0.05
    s[: len(ham)] += ham
    return s * vel * np.minimum(1, (dur - x) / 0.3)

def pad(notes, dur, att=1.5, rel=1.5, bright=0.25):
    x = np.arange(int(SR * dur)) / SR; s = np.zeros_like(x)
    for n in notes:
        f = hz(n)
        for d in (-0.12, 0.0, 0.13):                          # detuned unison = string section
            ff = f * 2 ** (d / 12)
            s += np.sin(2 * np.pi * ff * x + rng.random() * 6) + bright * np.sin(4 * np.pi * ff * x)
    s /= 3 * len(notes)
    return s * np.minimum(1, x / att) * np.minimum(1, (dur - x) / rel)

def boom(dur=4.0, f0=52, g=1.0):
    x = np.arange(int(SR * dur)) / SR
    s = np.sin(2 * np.pi * (f0 + 70 * np.exp(-x * 18)) * x) * np.exp(-x * 1.4)
    nz = rng.standard_normal(len(x)) * np.exp(-x * 9) * 0.25
    return (s + nz) * g

def pulse(n, dur=0.35):
    x = np.arange(int(SR * dur)) / SR
    return np.sin(2 * np.pi * hz(n) * x) * np.exp(-x * 9) * np.minimum(1, x / 0.003)

def tick(dur=0.04):
    x = np.arange(int(SR * dur)); s = rng.standard_normal(len(x)) * np.exp(-x / (0.004 * SR))
    return np.diff(np.concatenate([[0], s]))

def reverb(sig, secs=2.8, wet=0.32):
    n = int(SR * secs); x = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-x * 6.9 / secs); ir[0] = 0
    L = 1 << int(np.ceil(np.log2(len(sig) + n)))
    w = np.fft.irfft(np.fft.rfft(sig, L) * np.fft.rfft(ir, L), L)[: len(sig)]
    w /= np.abs(w).max() + 1e-9; w *= np.abs(sig).max()
    return sig * (1 - wet) + w * wet

pno = np.zeros(N); strg = np.zeros(N); low = np.zeros(N); perc = np.zeros(N)
prog_ = [[57, 64, 69, 72], [53, 60, 65, 69], [48, 55, 64, 67], [55, 62, 67, 71]]
def arps(a, b, step=0.42, vel=0.42, chords=prog_, bar=8):
    k = 0; x = a
    while x < b - 0.1:
        ch = chords[(k // bar) % len(chords)]; n = ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] + 12
        place(pno, x, piano(n, 2.2, vel * (1.0 if k % 8 == 0 else 0.75))); x += step; k += 1
def investigate(a, b, root=38):
    x = a; k = 0
    while x < b - 0.1:
        place(perc, x, tick(), 0.5 if k % 2 == 0 else 0.3)
        if k % 2 == 0: place(low, x, pulse(root, 0.3), 0.6)
        if k % 4 == 0: place(pno, x, piano([74, 77, 81, 77][(k // 4) % 4], 1.6, 0.3))
        x += 0.3; k += 1
# 1) typewriter hook: lone notes, a low boom on «واش متأكد؟»
for at, n in [(0.05, 76), (0.75, 72), (1.4, 69)]: place(pno, at, piano(n, 3.0, 0.48))
place(strg, 0.0, pad([45, 52], 2.4, 1.0, 0.3, 0.2), 0.55)
place(low, 2.12, boom(3.0, 46, 0.9))
# 2) the question, secret file, chapter
arps(2.4, 15.7, 0.44, 0.36)
place(strg, 2.4, pad([45, 52, 57], 13.3, 2.0, 1.5), 0.38)
place(low, 4.84, boom(2.0, 52, 0.7)); place(low, 7.45, boom(3.0, 44, 1.1))
# 3) Malebranche: mystery pulse behind the frosted glass, stamp
investigate(15.8, 25.8)
place(strg, 15.8, pad([50, 57, 62], 10.0, 2.5, 1.0, 0.2), 0.4)
place(low, 25.96, boom(2.0, 50, 0.85))
# 4) Sartre: object, not subject
arps(27.5, 40.2, 0.42, 0.34, [[50, 57, 62, 65], [46, 53, 58, 62]], 8)
place(strg, 27.5, pad([50, 57, 62], 12.7, 2.0, 1.0, 0.2), 0.38)
place(low, 41.04, boom(2.0, 50, 0.8)); place(low, 42.62, boom(1.6, 54, 0.6))
# 5) «لا هادا ولا هادا… وغادي يجي الجواب التالت»: rising tremolo
x = np.arange(int(SR * 8.4)) / SR
tr = pad([38, 45, 50, 53], 8.4, 6.0, 0.3, 0.5) * (0.5 + 0.5 * np.sin(2 * np.pi * 8 * x)) * np.minimum(1, x / 7.5)
place(strg, 43.9, tr, 0.85); place(low, 52.3, boom(3.0, 46, 1.0))
# 6) Merleau-Ponty: warm, hopeful; the wall breaks, the string joins, the glass clears
arps(52.3, 63.2, 0.4, 0.4, [[53, 60, 65, 69], [48, 55, 64, 67], [50, 57, 62, 65], [55, 62, 67, 71]], 4)
place(strg, 52.3, pad([53, 60, 65, 69], 11.0, 2.0, 1.0, 0.3), 0.55)
place(low, 54.68, boom(1.6, 58, 0.6))
for n in [72, 76, 79, 84]: place(pno, 61.78, piano(n, 3.0, 0.42))
place(strg, 63.2, pad([48, 55, 64, 67, 72], 3.6, 2.4, 0.8, 0.35), 0.7)
# 7) the verdicts: release
rel = [[45, 57, 64, 69, 72], [41, 53, 65, 69, 72], [48, 55, 64, 67, 72], [43, 55, 62, 67, 71], [45, 57, 64, 69, 76]]
for i, ch in enumerate(rel):
    at = 66.62 + i * 1.6
    for n in ch: place(pno, at, piano(n + 12 if n < 60 else n, 3.0, 0.4))
    place(strg, at, pad(ch, 2.0, 0.6, 0.8, 0.3), 0.55)
# 8) the friend again (masks), CTA, end card
for at, n in [(74.44, 76), (75.3, 72), (76.1, 69), (77.0, 64)]: place(pno, at, piano(n, 3.0, 0.45))
arps(78.0, 86.5, 0.46, 0.32)
place(strg, 74.4, pad([45, 52, 57], 12.1, 2.0, 1.5), 0.35)
for n in [45, 57, 64, 69, 72, 76]: place(pno, 86.6, piano(n, 2.3, 0.45))
place(strg, 86.6, pad([45, 57, 64, 69], 2.3, 0.3, 1.0), 0.5)

if VAR == "dark":   pno *= 0.6; perc *= 1.6; low *= 1.3
if VAR == "strings": pno *= 0.55; strg *= 1.8
mix = reverb(pno, 3.0, 0.35) * 0.9 + reverb(strg, 3.5, 0.4) * 0.75 + reverb(low, 2.0, 0.2) * 0.9 + reverb(perc, 1.2, 0.15) * 0.5
t = np.arange(N) / SR
mix *= np.minimum(1, (DUR - t) / 1.0)
mix = mix / (np.abs(mix).max() + 1e-9) * 0.85
pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
w = wave.open(sys.argv[1], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print(sys.argv[1])
