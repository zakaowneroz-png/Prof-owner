# Synthesised music beds for «أخطاء الفلسفة» (no licences needed). Tension builds with each mistake
# (7.6 s, 18.8 s, 30.86 s) and releases when the grade comes back to 20 (40.92 s); end card to 44.6 s.
# usage: python3 music.py <clock|heart|shepard> out.wav
import sys, wave
import numpy as np

import os
SR = 44100
DUR = float(os.environ.get("DUR", 44.6))
M = [float(x) for x in os.environ.get("MISTAKES", "7.6,18.8,30.86").split(",")]
REL = float(os.environ.get("REL", 40.92))
t = np.arange(int(SR * DUR)) / SR
rng = np.random.default_rng(7)

def level(x):                      # tension 0..3 (steps eased over 1.5 s)
    return sum(np.clip((x - m) / 1.5, 0, 1) for m in M)
def env_rel(x):                    # 1 before release, fades to 0 over 1.2 s
    return np.clip(1 - (x - REL) / 1.2, 0, 1)
def lp(sig, a):                    # one-pole low-pass
    out = np.empty_like(sig); y = 0.0
    for i, v in enumerate(sig): y += a * (v - y); out[i] = y
    return out
def place(buf, at, snd, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(snd))
    if i < len(buf): buf[i:j] += g * snd[: j - i]
def chord(freqs, dur, att=1.2):
    x = np.arange(int(SR * dur)) / SR
    s = sum(np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x) for f in freqs) / len(freqs)
    return s * np.minimum(1, x / att) * np.exp(-np.maximum(0, x - 1.5) * 0.9)
RES = chord([220.0, 277.18, 329.63, 440.0], DUR - REL + 0.5)   # warm A major release
L = level(t); R = env_rel(t)

def drone():
    d = np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.41 * t) + 0.25 * np.sin(2 * np.pi * 110.3 * t)
    return d * (0.25 + 0.12 * L) * R * np.minimum(1, t / 2)

def clock():
    out = drone()
    tick = np.exp(-np.arange(int(0.05 * SR)) / (0.006 * SR)) * rng.standard_normal(int(0.05 * SR))
    tick = np.diff(np.concatenate([[0], tick]))            # brighter click
    x, k = 0.4, 0
    while x < REL - 0.1:
        rate = 1.0 + 0.18 * level(np.array([x]))[0]           # the clock speeds up with each mistake
        place(out, x, tick * (0.9 if k % 2 == 0 else 0.6))
        x += 0.5 / rate; k += 1
    place(out, REL, RES, 0.9)
    return out

def heart():
    out = drone() * 0.8
    n = int(0.25 * SR); x = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (48 + 40 * np.exp(-x * 30)) * x) * np.exp(-x * 14)
    b = 0.5
    while b < REL - 0.2:
        bpm = 68 + 14 * level(np.array([b]))[0]                # heartbeat rises: 68 → 110 bpm
        place(out, b, thump, 1.0); place(out, b + 0.22, thump, 0.65)
        b += 60 / bpm
    place(out, REL, RES, 0.9)
    return out

def shepard():
    out = np.zeros_like(t)
    for k in range(6):                                          # endless rising Shepard–Risset tone
        oct_ = (k + t / 9.0) % 6
        f = 55 * 2 ** oct_
        amp = np.exp(-((oct_ - 3) ** 2) / 1.6)
        ph = 2 * np.pi * np.cumsum(f) / SR
        out += amp * np.sin(ph)
    out *= (0.10 + 0.05 * L) * R * np.minimum(1, t / 2)
    out += drone() * 0.6
    place(out, REL, RES, 0.9)
    return out

kind, dst = sys.argv[1], sys.argv[2]
y = {"clock": clock, "heart": heart, "shepard": shepard}[kind]()
y = y / (np.abs(y).max() + 1e-9) * 0.8
fade = np.minimum(1, (DUR - t) / 1.5); y *= fade
pcm = (np.stack([y, y], 1) * 32767).astype(np.int16)
w = wave.open(dst, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print(dst)
