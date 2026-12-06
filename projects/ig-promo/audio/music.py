# موسيقى ريل التعريف (15 ث، 120 BPM) + المؤثرات → mix.wav
# usage: python3 music.py <kit_sfx_dir> <out.wav>
# البنية: 0–2 جو + رايزر · 2–4 كيك مفلتر كيطلع · 4 drop (الهايلايت) · 4–12 بيت كامل · 12 ضربة الاسم + ذيل.
import sys, subprocess, wave
import numpy as np

SR, DUR = 44100, 15.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
BEAT = 0.5

def place(at, snd, g=1.0, pan=0.0):
    i = int(at * SR); j = min(N, i + len(snd))
    if i >= N or j <= i: return
    s = g * snd[: j - i]
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def env(n, a=0.002, d=0.2):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)

def kick(g=1.0):
    n = int(0.45 * SR); x = np.arange(n) / SR
    f = 45 + 110 * np.exp(-x * 28)
    return g * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.16)

def snare():
    n = int(0.3 * SR); x = np.arange(n) / SR
    return 0.55 * rng.standard_normal(n) * env(n, 0.001, 0.07) + 0.4 * np.sin(2 * np.pi * 190 * x) * env(n, 0.001, 0.05)

def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR)
    w = rng.standard_normal(n); w = np.diff(np.concatenate([[0], w]))
    return 0.22 * w * env(n, 0.0005, 0.08 if open_ else 0.015)

def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))

def tone(freq, dur, kind="saw", a=0.01, d=1.0):
    n = int(dur * SR); x = np.arange(n) / SR
    ph = (freq * x) % 1
    w = 2 * ph - 1 if kind == "saw" else np.sin(2 * np.pi * freq * x)
    return w * env(n, a, d)

# Am – F – C – G (بالدرج)، باس ونغمة pad
ROOT = [110.0, 87.31, 130.81, 98.0]
def chord_at(k): return ROOT[k % 4]

# 0–4: pad + رايزر
pad = np.zeros(N)
for k in range(8):
    a = k * 2.0; f = chord_at(k)
    for m in (1, 1.5, 2, 2.52):
        seg = tone(f * m, 2.2, "saw", 0.4, 3.0) * 0.06
        i = int(a * SR); j = min(N, i + len(seg)); pad[i:j] += seg[: j - i]
pad = lowpass(pad, 1400)
pad *= np.interp(t, [0, 1.5, 4, 11.8, 12.2, 15], [0, 0.9, 0.7, 0.7, 1.0, 0.0])
L += pad; R += pad

def riser(a, b, g=0.5):
    n = int((b - a) * SR); x = np.linspace(0, 1, n)
    w = rng.standard_normal(n); w = lowpass(w, 6000) * x ** 2.5
    s = np.sin(2 * np.pi * np.cumsum(200 + 1600 * x ** 2) / SR) * x ** 3 * 0.3
    place(a, g * (w * 0.6 + s))
riser(0.6, 2.0, 0.35); riser(2.6, 3.97, 0.6); riser(11.0, 12.0, 0.45)

# 2–4: كيك مفلتر كل beat
for k in range(4):
    place(2.0 + k * BEAT, lowpass(np.pad(kick(0.7), (0, 2000)), 300))

# 4–12: البيت
for b in range(16):
    a = 4.0 + b * BEAT
    place(a, kick(1.0))
    if b % 2 == 1: place(a, snare(), 0.9)
    place(a + BEAT / 2, hat(b % 4 == 3), 1.0, 0.3)
    place(a + BEAT / 4, hat(), 0.6, -0.3); place(a + 3 * BEAT / 4, hat(), 0.6, -0.3)
    f = chord_at(b // 4) / 2
    place(a, lowpass(np.pad(tone(f, 0.45, "saw", 0.005, 0.35), (0, 3000)), 500) * 0.5)
    if b % 2 == 0: place(a + 0.25, lowpass(np.pad(tone(f, 0.22, "saw", 0.005, 0.15), (0, 3000)), 500) * 0.35)

# الضربات الكبيرة
def boom(g=1.0):
    n = int(2.5 * SR); x = np.arange(n) / SR
    f = 32 + 70 * np.exp(-x * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.9)
    return g * (s + lowpass(rng.standard_normal(n) * env(n, 0.001, 0.25), 2500) * 0.4)
place(3.97, boom(0.9)); place(12.0, boom(1.0))

music = np.stack([L, R], 1)

# ── المؤثرات من kit/audio/sfx
SFX = sys.argv[1]
def load(name):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{SFX}/{name}", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
CUES = [("whoosh.mp3", 1.85, 0.7), ("whoosh-short.mp3", 2.85, 0.5), ("impact-bass-1.mp3", 4.05, 0.8), ("pop.mp3", 4.1, 0.6),
        ("impact-bass-2.mp3", 4.85, 0.7), ("pop.mp3", 4.9, 0.6), ("whoosh.mp3", 6.75, 0.6), ("whoosh-short.mp3", 8.45, 0.6),
        ("whoosh-short.mp3", 10.15, 0.6), ("whoosh.mp3", 11.8, 0.6), ("sparkle.mp3", 12.4, 0.6), ("click.mp3", 13.35, 0.5)]
fx = np.zeros((N, 2))
for name, at, g in CUES:
    s = load(name); i = int(at * SR); j = min(N, i + len(s)); fx[i:j] += g * s[: j - i]

mix = music / (np.abs(music).max() + 1e-9) * 0.7 + fx * 0.8
fade = np.clip((DUR - t) / 0.6, 0, 1)[:, None]; mix *= fade
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
