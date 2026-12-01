# Synthesized SFX (no downloads, no licences): whoosh in/out, thud, pop, scratch, bell. 48 kHz mono WAV.
import numpy as np, wave
SR = 48000; rng = np.random.default_rng(7)
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    w = wave.open(f'audio/sfx/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def bandsweep(dur, f0, f1, q=0.25):
    n = int(SR * dur); noise = rng.standard_normal(n); out = np.zeros(n); y1 = y2 = 0.0
    f = np.geomspace(f0, f1, n)
    for i in range(n):  # resonant 2-pole filter swept over time
        w0 = 2 * np.pi * f[i] / SR; r = 1 - q * w0
        y = noise[i] * (1 - r) + 2 * r * np.cos(w0) * y1 - r * r * y2; out[i] = y; y2, y1 = y1, y
    return out
t = lambda d: np.arange(int(SR * d)) / SR
d = 0.45; env = np.sin(np.pi * np.clip(t(d) / d, 0, 1)) ** 2 * np.linspace(0.3, 1, len(t(d)))
save('whoosh_in', bandsweep(d, 300, 4000) * env)
save('whoosh_out', (bandsweep(d, 4000, 300) * env[::-1]))
d = 0.4; x = t(d); save('thud', np.sin(2 * np.pi * (90 - 40 * x / d) * x) * np.exp(-x * 11) + 0.15 * bandsweep(d, 1200, 400) * np.exp(-x * 14))
d = 0.09; x = t(d); save('pop', np.sin(2 * np.pi * (1400 - 900 * x / d) * x) * np.exp(-x * 60))
d = 0.32; x = t(d); s = np.zeros(len(x))
for k in range(3):
    a = int(SR * k * 0.05); seg = bandsweep(0.12, 5000, 1800, 0.5) * np.exp(-np.arange(int(SR * 0.12)) / SR * 30); s[a:a + len(seg)] += seg
save('scratch', s)
d = 1.2; x = t(d); save('bell', (np.sin(2 * np.pi * 880 * x) + 0.5 * np.sin(2 * np.pi * 1320 * x) + 0.25 * np.sin(2 * np.pi * 1760 * x)) * np.exp(-x * 4))
print('ok')
