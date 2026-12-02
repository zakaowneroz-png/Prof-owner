# Soft transition sounds (synthesised). usage: python3 soft_sfx.py outdir
import sys, wave, numpy as np
SR = 48000; rng = np.random.default_rng(5); out = sys.argv[1]
def save(name, y):
    y = y / (np.abs(y).max() + 1e-9) * 0.5
    w = wave.open(f"{out}/{name}.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()
def lp(x, a):
    y = np.empty_like(x); v = 0.0
    for i, s in enumerate(x): v += a * (s - v); y[i] = v
    return y
# 1 air: low-passed noise, slow swell and release (peak in the middle)
n = int(1.2 * SR); x = np.arange(n) / SR
env = np.sin(np.pi * x / 1.2) ** 2
save("soft-air", lp(lp(rng.standard_normal(n), 0.02), 0.05) * env)
# 2 bell: soft low chime (sine + octave, slow decay)
n = int(2.0 * SR); x = np.arange(n) / SR
save("soft-bell", (np.sin(2*np.pi*440*x) + .35*np.sin(2*np.pi*880*x) + .15*np.sin(2*np.pi*1320*x)) * np.exp(-x*2.2) * np.minimum(1, x/0.01))
# 3 page: gentle paper turn (band-limited noise, short)
n = int(0.6 * SR); x = np.arange(n) / SR
nz = lp(rng.standard_normal(n), 0.25) - lp(rng.standard_normal(n), 0.02)
save("soft-page", nz * np.exp(-((x - 0.22) / 0.12) ** 2))
# 4 swell: reverse-piano-like soft swell into the cut (rises then stops)
n = int(1.0 * SR); x = np.arange(n) / SR
tone = np.sin(2*np.pi*220*x) + .5*np.sin(2*np.pi*330*x) + .3*np.sin(2*np.pi*440*x)
save("soft-swell", tone * (x / 1.0) ** 2.5 * np.minimum(1, (1.0 - x) / 0.04))
print("ok")
