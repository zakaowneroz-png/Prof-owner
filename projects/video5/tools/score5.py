# «وجود الغير» — custom score, synthesised (no licences). Emotional piano + investigation suspense.
# Sections follow the edit (rough-cut v1 seconds). usage: python3 score.py out.wav [variant]
#   variant: piano (approved direction) | dark (more suspense) | strings (more orchestral)
import sys, wave
import numpy as np

SR = 44100
DUR = 85.967
N = int(SR * DUR)
rng = np.random.default_rng(11)
VAR = sys.argv[2] if len(sys.argv) > 2 else "piano"

def hz(n): return 440.0 * 2 ** ((n - 69) / 12)          # MIDI → Hz
MAPO = [[0, 0], [2.1667, 2.1667], [3.7333, 3.7333], [6.2667, 6.2667], [10.7333, 10.7333], [11.4667, 11.4667], [13.2, 13.4], [13.6667, 14.0667], [16.8667, 17.3], [18.3, 18.7333], [19.8333, 20.2667], [22.3, 22.7333], [25.4667, 25.9], [27.1667, 27.6], [30.7333, 31.1667], [30.9, 31.3333], [37.1667, 37.6], [38.6, 39.0333], [41.7333, 42.1667], [43.6, 44.0333], [44.5667, 45.0], [45.6333, 46.0667], [52.7667, 53.2], [53.6333, 54.0667], [54.3667, 54.8], [66.2, 66.6333], [67.0333, 67.4667], [68.4, 68.8333], [69.5333, 69.9667], [72.8, 73.2333], [77.0333, 77.4667]]; OLDT = 84.03333333333333; DD = 0.4333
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
# 1) the eye through the keyhole: lone notes + held low drone, opening boom on «غالط»
for at, n in [(0.1, 76), (0.9, 72), (1.6, 69)]: place(pno, at, piano(n, 3.5, 0.5))
place(strg, 0.0, pad([45, 52], 2.6, 1.2, 0.4, 0.2), 0.6)
place(low, 2.6, boom(3.5, 46, 1.0))
# 2) intro + secret file
arps(2.9, 11.3, 0.44, 0.38)
place(strg, 2.9, pad([45, 52, 57], 8.4, 2.0, 1.5), 0.4)
place(low, 8.84, boom(2.0, 52, 0.7))
# 3) chapter card, the question, the philosophers split
place(low, 11.4, boom(3.5, 44, 1.2))
arps(13.0, 20.0, 0.42, 0.34, [[50, 57, 62, 65], [46, 53, 58, 62]], 8)
place(strg, 13.0, pad([50, 57, 62], 7.0, 2.0, 1.0, 0.2), 0.4)
# 4) Descartes: investigation pulse, stamp
investigate(20.0, 33.2)
place(strg, 20.0, pad([50, 57, 62], 13.2, 2.5, 1.0, 0.2), 0.4)
place(low, 33.34, boom(2.2, 50, 0.9))
# 5) «جوج فلاسفة غيقلبو هاد الشي» → Sartre: rising tremolo up to «بالحشمة»
arps(34.2, 39.5, 0.4, 0.36, [[53, 60, 65, 69]], 8)
x = np.arange(int(SR * 6.0)) / SR
tr = pad([38, 45, 50, 53], 6.0, 3.5, 0.3, 0.5) * (0.5 + 0.5 * np.sin(2 * np.pi * 8 * x)) * np.minimum(1, x / 5.5)
place(strg, 39.4, tr, 0.9); place(low, 45.32, boom(3.0, 46, 1.1))
investigate(45.8, 52.2, 41)
place(low, 52.38, boom(2.0, 50, 0.8)); place(low, 53.78, boom(1.6, 54, 0.6))
# 6) Hegel: master ⇄ slave — low strings + slow hits
place(low, 54.6, boom(3.0, 44, 1.0))
trem = pad([38, 45, 50, 51], 11.0, 3.0, 0.8, 0.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(int(SR * 11.0)) / SR))
place(strg, 54.8, trem, 0.75)
for h in (59.4, 61.84, 63.24, 64.68): place(low, h, boom(1.4, 58, 0.6))
place(low, 65.3, boom(2.0, 50, 0.9))
# 7) the verdicts: release — full chords, strings swell
rel = [[45, 57, 64, 69, 72], [41, 53, 65, 69, 72], [48, 55, 64, 67, 72], [43, 55, 62, 67, 71], [45, 57, 64, 69, 76], [41, 53, 60, 65, 69]]
for i, ch in enumerate(rel):
    at = 66.54 + i * 1.8
    for n in ch: place(pno, at, piano(n + 12 if n < 60 else n, 3.2, 0.4))
    place(strg, at, pad(ch, 2.2, 0.6, 0.8, 0.3), 0.55)
# 8) CTA + end card
arps(77.38, 83.9, 0.46, 0.32)
place(strg, 77.38, pad([45, 52, 57], 6.6, 2.0, 1.5), 0.35)
for n in [45, 57, 64, 69, 72, 76]: place(pno, 84.03, piano(n, 2.3, 0.45))
place(strg, 84.03, pad([45, 57, 64, 69], 2.3, 0.3, 1.0), 0.5)

if VAR == "dark":   pno *= 0.6; perc *= 1.6; low *= 1.3
if VAR == "strings": pno *= 0.55; strg *= 1.8
mix = reverb(pno, 3.0, 0.35) * 0.9 + reverb(strg, 3.5, 0.4) * 0.75 + reverb(low, 2.0, 0.2) * 0.9 + reverb(perc, 1.2, 0.15) * 0.5
t = np.arange(N) / SR
mix *= np.minimum(1, (DUR - t) / 1.0)
mix = mix / (np.abs(mix).max() + 1e-9) * 0.85
pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
w = wave.open(sys.argv[1], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print(sys.argv[1])
