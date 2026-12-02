# Epic movie-trailer score for the «الغير» story teaser (time-stretched from the «أخطاء الفلسفة» score) (synthesised, stereo, big reverb).
# Layers: taiko drums, sub booms, saturated braams, staccato string ostinato (D minor) that speeds up,
# "aah" choir pad, cymbal crash, risers and reverse swells.  usage: python3 trailer_music.py out.wav
import sys, wave
import numpy as np

SR, DUR = 44100, 16.7
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(23)
L = np.zeros(N); R = np.zeros(N)          # dry stereo bus
W = np.zeros(N)                           # send to the big hall reverb (mono in, stereo out)

def S(x):   # old trailer timeline → «الغير» timeline (longer voice slots)
    if x < 6.0: return x
    if x < 7.3: return 6.0 + (x - 6.0) * 1.6 / 1.3
    if x < 9.84: return x + 0.3
    if x < 11.6: return 10.14 + (x - 9.84) * 2.16 / 1.76
    return x + 0.7
def place(at, snd, g=1.0, pan=0.0, wet=0.5):
    at = S(at); i = int(at * SR); j = min(N, i + len(snd))
    if i >= N: return
    s = g * snd[: j - i]
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan)); W[i:j] += s * wet

def fft_filter(x, H):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * H(f), len(x))
lp = lambda x, fc: fft_filter(x, lambda f: 1 / (1 + (f / fc) ** 4))
hp = lambda x, fc: fft_filter(x, lambda f: 1 / (1 + (fc / np.maximum(f, 1)) ** 4))
def bp(x, fc, q): return fft_filter(x, lambda f: np.exp(-((f - fc) / (fc / q)) ** 2))
def saw(f, x): return 2 * ((f * x) % 1) - 1
def ar(x, a, d): return np.minimum(1, x / a) * np.exp(-x / d)

def taiko(pitch=70, dur=1.2):
    x = np.arange(int(SR * dur)) / SR
    body = np.sin(2 * np.pi * (pitch + 90 * np.exp(-x * 40)) * x) * np.exp(-x * 5)
    skin = lp(rng.standard_normal(len(x)), 1800) * np.exp(-x * 35) * 0.6
    return np.tanh(2.2 * (body + skin)) * 0.8

def boom(dur=3.0):
    x = np.arange(int(SR * dur)) / SR
    sub = np.sin(2 * np.pi * (28 + 60 * np.exp(-x * 7)) * x) * np.exp(-x * 1.1)
    return np.tanh(2.5 * sub)

def braam(root, dur=3.5):
    x = np.arange(int(SR * dur)) / SR
    s = sum(saw(root * m * (1 + d), x) for m in (1, 2, 3, 1.5) for d in (-0.006, 0, 0.007))
    s = lp(s, 700)
    return np.tanh(1.8 * s / 4) * ar(x, 0.04, 1.4)

def crash(dur=4.0):
    x = np.arange(int(SR * dur)) / SR
    return hp(rng.standard_normal(len(x)), 5000) * np.exp(-x * 1.3) * 0.5

def riser(dur):
    x = np.arange(int(SR * dur)) / SR; p = x / dur
    n = rng.standard_normal(len(x))
    s = hp(n, 300) * p ** 2.2 * 0.5 + 0.35 * np.sin(2 * np.pi * np.cumsum(120 + 900 * p ** 2) / SR) * p ** 2
    return s

def reverse_swell(dur=0.8):
    x = np.arange(int(SR * dur)) / SR
    n = lp(rng.standard_normal(len(x)), 3000)
    return n / np.abs(n).max() * (x / dur) ** 3

def choir(freqs, dur, att=0.6):
    x = np.arange(int(SR * dur)) / SR
    src = sum(saw(f * (1 + 0.004 * np.sin(2 * np.pi * (5 + k) * x)), x) for k, f in enumerate(freqs))
    v = bp(src, 800, 3) + 0.7 * bp(src, 1150, 4) + 0.25 * bp(src, 2900, 6)      # "aah"
    return v / (np.abs(v).max() + 1e-9) * np.minimum(1, x / att) * np.exp(-np.maximum(0, x - 1.5) * 0.6)

def string_note(f, dur=0.16):
    x = np.arange(int(SR * dur)) / SR
    s = sum(saw(f * (1 + d), x) for d in (-0.003, 0.004))
    return lp(s, 2200) * ar(x, 0.006, 0.07) * 0.5

def drone(f, dur):
    x = np.arange(int(SR * dur)) / SR
    s = sum(saw(f * m * (1 + d), x) for m in (1, 2) for d in (-0.004, 0.003))
    return lp(s, 260) * np.minimum(1, x / 1.0) * np.minimum(1, (dur - x) / 0.6) * 0.35

D2, F2, E2, C2, A1, D3 = 73.42, 87.31, 82.41, 65.41, 55.0, 146.83
ost = [D2, D2, F2, D2, E2, D2, C2, D2]

# --- bed: low drone through the build, cut for the silence moments
place(0.0, drone(36.71, 6.0), 0.9, wet=0.4)
place(7.3, drone(36.71, 2.6), 0.9, wet=0.4)
place(9.84, drone(32.7, 2.2), 1.0, wet=0.6)          # suspended under «فالوطني…»
place(11.6, drone(36.71, 4.4), 1.0, wet=0.6)

# --- reverse swells into every big hit
for at in (1.6, 3.6, 7.3, 11.6):
    place(at - 0.8, reverse_swell(0.8), 0.6, wet=0.7)

# --- hit 1 (exam sheet)
place(1.6, boom(), 1.0, wet=0.3); place(1.6, braam(D2 / 2), 0.9, wet=0.6); place(1.6, taiko(60), 0.9, wet=0.8); place(1.6, crash(3), 0.25, wet=0.8)
# --- string ostinato (8ths at 120 bpm) 1.75 → 5.9, octave up after 3.6
x = 1.75; k = 0
while x < 5.85:
    f = ost[k % 8] * (2 if x >= 3.6 else 1)
    place(x, string_note(f * 2), 0.5, pan=-0.4 if k % 2 else 0.4, wet=0.35); x += 0.25; k += 1
# taiko pattern under it
for b in (2.25, 2.75, 3.0, 3.25):
    place(b, taiko(85, 0.6), 0.45, pan=0.2, wet=0.6)
place(3.6, boom(2.5), 0.9, wet=0.3); place(3.6, taiko(55), 1.0, wet=0.8)
for b in (4.1, 4.35, 4.6, 4.85, 5.35, 5.6):
    place(b, taiko(78, 0.6), 0.5, pan=-0.2, wet=0.6)
place(5.05, braam(D2 / 2, 1.5), 0.6, wet=0.6)        # 7/20 circle
# --- 6.0–7.3: near silence for «حافظ وما فاهمش» (only a soft sub pulse)
place(6.0, drone(29.14, 1.6), 0.5, wet=0.5)
# --- «السبب؟» + 3 ✗
place(7.3, braam(36.71, 2.5), 1.0, wet=0.6); place(7.3, boom(2.0), 0.9, wet=0.3)
for b in (7.95, 8.25, 8.55):
    place(b, taiko(58, 1.0), 1.0, wet=0.8); place(b, boom(1.0), 0.5, wet=0.2)
# --- montage: 16ths accelerating + riser + snare-ish roll
x, dt, k = 8.7, 0.125, 0
while x < 9.8:
    place(x, string_note(ost[k % 8] * 4, 0.1), 0.45, pan=-0.5 if k % 2 else 0.5, wet=0.3)
    place(x, lp(rng.standard_normal(int(0.08 * SR)), 4000) * np.exp(-np.arange(int(0.08 * SR)) / SR * 40) * 0.3, 1.0, wet=0.5)
    x += dt; dt = max(0.06, dt * 0.93); k += 1
place(8.7, riser(1.1), 0.7, wet=0.6)
# --- final drop
place(11.6, boom(4.0), 1.2, wet=0.3); place(11.6, braam(D2 / 2, 4.4), 1.1, wet=0.7); place(11.6, braam(A1 / 2, 4.4), 0.6, wet=0.7)
place(11.6, taiko(50, 2.0), 1.0, wet=0.9); place(11.6, crash(4.4), 0.45, wet=0.9)
place(11.6, choir([D3, D3 * 1.189, D3 * 1.498, D3 * 2], 4.4), 0.55, wet=0.9)    # D minor "aah"
place(13.2, taiko(62, 1.5), 0.8, wet=0.9); place(13.2, boom(2.0), 0.6, wet=0.3)

# --- big hall reverb (stereo, ~3.2 s)
n = int(3.2 * SR); xi = np.arange(n) / SR
def ir():
    r = rng.standard_normal(n) * np.exp(-xi * 2.1)
    return lp(r, 5000) * (1 - np.exp(-xi * 400))
IRL, IRR = ir(), ir()
def conv(a, b):
    m = len(a) + len(b); F = 1 << (m - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(a, F) * np.fft.rfft(b, F), F)[: len(a)]
WL, WR = conv(W, IRL), conv(W, IRR)
wn = max(np.abs(WL).max(), np.abs(WR).max()) + 1e-9
L += 0.9 * WL / wn * np.abs(W).max(); R += 0.9 * WR / wn * np.abs(W).max()

M = np.stack([L, R], 1)
M = np.tanh(1.3 * M / (np.abs(M).max() + 1e-9)) / np.tanh(1.3)      # glue/saturation
M *= np.minimum(1, (DUR - t) / 1.0)[:, None] * 0.92
w = wave.open(sys.argv[1], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((M * 32767).astype(np.int16).tobytes()); w.close()
print(sys.argv[1])
