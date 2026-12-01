# Movie-trailer sound design (synthesised, no licences): drone, braams, hits, heartbeat, ticks, riser, sub-drop.
# usage: python3 trailer_sfx.py out.wav   (cue times below = the trailer timeline, seconds)
import sys, wave
import numpy as np

SR, DUR = 44100, 16.0
N = int(SR * DUR)
t = np.arange(N) / SR
out = np.zeros(N)
rng = np.random.default_rng(11)

def place(at, snd, g=1.0):
    i = int(at * SR); j = min(N, i + len(snd))
    if i < N: out[i:j] += g * snd[: j - i]

def lowpass(x, fc):
    # simple FFT brick-ish low-pass with soft knee
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))

def saw(f, x):
    return 2 * ((f * x) % 1) - 1

def braam(dur=3.2, root=43.65):          # deep detuned brass hit (F1)
    x = np.arange(int(SR * dur)) / SR
    s = sum(saw(root * m * (1 + d), x) for m in (1, 2, 1.5) for d in (-0.004, 0, 0.005))
    s = lowpass(s, 600)
    env = np.minimum(1, x / 0.05) * np.exp(-x * 1.1)
    return s * env / 6

def hit(dur=1.6):                        # sub boom + noise crack
    x = np.arange(int(SR * dur)) / SR
    sub = np.sin(2 * np.pi * (35 + 70 * np.exp(-x * 9)) * x) * np.exp(-x * 2.6)
    crack = lowpass(rng.standard_normal(len(x)), 3000) * np.exp(-x * 22) * 0.5
    return sub + crack

def heart():
    x = np.arange(int(0.3 * SR)) / SR
    th = np.sin(2 * np.pi * (45 + 35 * np.exp(-x * 30)) * x) * np.exp(-x * 13)
    s = np.zeros(int(0.6 * SR)); s[: len(th)] += th; k = int(0.2 * SR); s[k:k + len(th)] += 0.6 * th
    return s

def tick():
    n = int(0.04 * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 160) * 0.5

def riser(dur):
    x = np.arange(int(SR * dur)) / SR
    noise = rng.standard_normal(len(x))
    p = x / dur
    # sweep: blend low-passed to bright noise + rising sine
    s = lowpass(noise, 800) * (1 - p) + noise * p * 0.35
    s += 0.5 * np.sin(2 * np.pi * np.cumsum(200 + 1400 * p ** 2) / SR)
    return s * p ** 2

# --- drone bed (tension), fades out for the silence before the final drop
drone = (np.sin(2 * np.pi * 43.65 * t) + 0.6 * np.sin(2 * np.pi * 65.4 * t) + 0.3 * np.sin(2 * np.pi * 87.3 * t * (1 + 0.002 * np.sin(t))))
drone += 0.25 * lowpass(rng.standard_normal(N), 180)
denv = np.minimum(1, t / 1.5) * (0.35 + 0.25 * np.clip((t - 6) / 4, 0, 1))
denv *= np.where(t < 10.2, 1, np.where(t < 11.6, 0.0, 0.6 * np.exp(-(t - 11.6) * 0.5)))
out += drone * denv * 0.5

# --- cues
place(1.60, braam(), 1.0); place(1.60, hit(), 0.7)
place(3.60, hit(), 0.8)
for b in (4.0, 4.75, 5.45):
    place(b, heart(), 0.9)
place(5.05, hit(1.0), 0.5)                     # pen-circle lands on 7/20
place(7.30, braam(2.0, 49.0), 0.8)            # «السبب؟»
for k, b in enumerate((7.95, 8.25, 8.55)):     # 3 ✗
    place(b, hit(0.8), 0.6)
x = 8.7; dt = 0.22
while x < 10.1:                                 # ticks accelerate under the blurred montage
    place(x, tick(), 0.8); x += dt; dt = max(0.07, dt * 0.86)
place(8.7, riser(1.5), 0.6)
place(11.60, braam(4.0, 36.7), 1.2); place(11.60, hit(2.2), 1.0)   # final drop
place(13.20, hit(1.2), 0.5)                     # «غدا»

y = out / (np.abs(out).max() + 1e-9) * 0.9
y *= np.minimum(1, (DUR - t) / 1.2)
pcm = (np.stack([y, y], 1) * 32767).astype(np.int16)
w = wave.open(sys.argv[1], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print(sys.argv[1])
