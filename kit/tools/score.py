# «الغير» — custom score, synthesised (no licences). Emotional piano + investigation suspense.
# Sections follow the edit (rough-cut v1 seconds). usage: python3 score.py out.wav [variant]
#   variant: piano (approved direction) | dark (more suspense) | strings (more orchestral)
import sys, wave
import numpy as np

SR = 44100
DUR = 86.3
N = int(SR * DUR)
rng = np.random.default_rng(11)
VAR = sys.argv[2] if len(sys.argv) > 2 else "piano"

def hz(n): return 440.0 * 2 ** ((n - 69) / 12)          # MIDI → Hz
def place(buf, at, snd, g=1.0):
    i = int(at * SR)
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

# 1) the empty house: lone piano notes, A minor
for at, n in [(0.15, 76), (1.1, 72), (1.9, 69), (2.75, 64)]: place(pno, at, piano(n, 4, 0.55))
# 2) shame / love: slow arpeggios Am – F – C – G (≈ 72 bpm)
prog_ = [[57, 64, 69, 72], [53, 60, 65, 69], [48, 55, 64, 67], [55, 62, 67, 71]]
def arps(a, b, step=0.42, vel=0.42, chords=prog_, bar=8):
    k = 0; x = a
    while x < b - 0.1:
        ch = chords[(k // bar) % len(chords)]; n = ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] + 12
        place(pno, x, piano(n, 2.2, vel * (1.0 if k % 8 == 0 else 0.75))); x += step; k += 1
arps(3.4, 11.4)
place(strg, 3.4, pad([45, 52, 57], 8.2, 2.0, 2.0), 0.5)
# 3) the crowd → «الغير»: swell, then a deep boom
place(strg, 11.3, pad([45, 52, 57, 64], 2.6, 2.2, 0.3, 0.4), 0.75)
place(low, 13.72, boom(4.5, 46, 1.2))
# 4) the secret file + CTA: soft heartbeat pulse under the piano
arps(14.6, 27.6, 0.46, 0.34)
for b in np.arange(14.6, 27.6, 0.857): place(low, b, pulse(33, 0.3), 0.55); place(low, b + 0.2, pulse(33, 0.25), 0.35)
place(strg, 14.6, pad([45, 57], 13.0, 2.5, 1.5), 0.35)
# 5) the investigation (axes 1 & 2): ticking clock + ostinato on D minor, booms on each chapter card
for c in (27.74, 39.92): place(low, c, boom(3.5, 48, 1.1))
def investigate(a, b):
    x = a; k = 0
    while x < b - 0.1:
        place(perc, x, tick(), 0.5 if k % 2 == 0 else 0.3)
        if k % 2 == 0: place(low, x, pulse(38, 0.3), 0.6)
        if k % 4 == 0: place(pno, x, piano([74, 77, 81, 77][(k // 4) % 4], 1.6, 0.3))
        x += 0.3; k += 1
investigate(28.9, 39.9); investigate(41.3, 48.1)
place(strg, 28.9, pad([50, 57, 62], 11.0, 2.5, 1.0, 0.2), 0.4); place(strg, 41.3, pad([50, 58, 62], 6.9, 2.0, 1.0, 0.2), 0.45)
arps(48.16, 51.7, 0.42, 0.36, [[50, 57, 62, 65]], 8)
# 6) relation: boom, then love (warm major) → conflict (low tremolo strings + hits)
place(low, 51.74, boom(3.5, 44, 1.2))
arps(53.2, 55.9, 0.42, 0.34, [[50, 57, 62, 65]], 8)
arps(55.9, 59.3, 0.38, 0.45, [[53, 60, 65, 69], [48, 55, 64, 67]], 4)
place(strg, 55.9, pad([53, 60, 65, 69, 72], 3.6, 1.0, 0.6, 0.35), 0.7)
trem = pad([38, 45, 50, 51], 4.5, 2.5, 0.4, 0.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * np.arange(int(SR * 4.5)) / SR))
place(strg, 59.2, trem, 0.9)
for h in (59.26, 60.72, 61.5, 62.72): place(low, h, boom(1.6, 58, 0.8))
# 7) the summary: release — full chords Am → F → C → G → Am, strings swell
rel = [[45, 57, 64, 69, 72], [41, 53, 65, 69, 72], [48, 55, 64, 67, 72], [43, 55, 62, 67, 71], [45, 57, 64, 69, 76]]
for i, ch in enumerate(rel):
    at = 63.66 + i * 1.8
    for n in ch: place(pno, at, piano(n + 12 if n < 60 else n, 3.2, 0.42))
    place(strg, at, pad(ch, 2.2, 0.6, 0.8, 0.3), 0.6)
# 8) next videos + outro: calm arpeggios, «يتبع» stamp hit, final chord on the end card
arps(72.78, 83.8, 0.46, 0.32)
place(strg, 72.78, pad([45, 52, 57], 11.0, 2.0, 2.0), 0.35)
place(low, 77.5, boom(2.5, 50, 0.8))
for n in [45, 57, 64, 69, 72, 76]: place(pno, 83.9, piano(n, 2.6, 0.45))
place(strg, 83.9, pad([45, 57, 64, 69], 2.4, 0.3, 1.2), 0.5)

if VAR == "dark":   pno *= 0.6; perc *= 1.6; low *= 1.3
if VAR == "strings": pno *= 0.55; strg *= 1.8
mix = reverb(pno, 3.0, 0.35) * 0.9 + reverb(strg, 3.5, 0.4) * 0.75 + reverb(low, 2.0, 0.2) * 0.9 + reverb(perc, 1.2, 0.15) * 0.5
t = np.arange(N) / SR
mix *= np.minimum(1, (DUR - t) / 1.0)
mix = mix / (np.abs(mix).max() + 1e-9) * 0.85
pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
w = wave.open(sys.argv[1], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print(sys.argv[1])
