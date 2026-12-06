# Synthesised speech-linked SFX for video 6 (no licences). Soft, low, never harsh.
import numpy as np, wave, os
SR = 48000; os.makedirs('audio/sfx', exist_ok=True)
def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    w = wave.open(f'audio/sfx/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
t = lambda d: np.arange(int(SR * d)) / SR
rng = np.random.default_rng(3)
def thump(f0=55, d=0.35):
    x = t(d); f = f0 * (1 + 1.2 * np.exp(-x * 30)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-x * 11) * np.minimum(1, x / 0.004)
# heartbeat: lub-dub
hb = np.zeros(int(SR * 0.9)); a = thump(52, 0.4); b = 0.7 * thump(46, 0.4)
hb[:len(a)] += a; i = int(0.24 * SR); hb[i:i + len(b)] += b; save('heartbeat', hb)
# clock tick / tock (wooden, short)
def click(fc, d=0.06):
    x = t(d); n = rng.standard_normal(len(x)); s = np.sin(2 * np.pi * fc * x) * 0.6 + 0.4 * n
    return s * np.exp(-x * 160)
save('tick', click(2600)); save('tock', click(1700))
# reverse swell into a hit (1.0 s): filtered noise + rising tone, ends at the peak
x = t(1.0); env = (x / 1.0) ** 3
sw = (0.5 * rng.standard_normal(len(x)) * env + np.sin(2 * np.pi * (80 + 160 * x ** 2) * x) * env)
k = 40; sw = np.convolve(sw, np.ones(k) / k, 'same'); save('swell', sw)
# deep boom (impact with sub tail)
x = t(2.2); boom = np.sin(2 * np.pi * 42 * x) * np.exp(-x * 2.4) + 0.4 * np.sin(2 * np.pi * 63 * x) * np.exp(-x * 4) + 0.15 * rng.standard_normal(len(x)) * np.exp(-x * 25)
save('boom', boom * np.minimum(1, x / 0.003))
# distant school bell (inharmonic partials, soft attack)
x = t(2.0); bell = sum(g * np.sin(2 * np.pi * f * x) * np.exp(-x * dcy) for f, g, dcy in [(880, 1, 2.2), (2090, .5, 3.5), (3320, .25, 5), (1320, .3, 2.8)])
save('bell', bell * np.minimum(1, x / 0.01))
# notification ding (two soft notes)
x = t(0.5); n1 = np.sin(2 * np.pi * 1318.5 * x) * np.exp(-x * 9); n2 = np.sin(2 * np.pi * 1760 * x) * np.exp(-x * 7)
ding = np.zeros(int(SR * 0.65)); ding[:len(n1)] += n1; j = int(0.12 * SR); ding[j:j + len(n2)] += n2; save('ding', ding)
# hopeful shimmer (major arpeggio, soft)
x = t(1.4); sh = np.zeros(len(x))
for k2, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
    o = int(k2 * 0.07 * SR); y = t(1.4 - k2 * 0.07); sh[o:o + len(y)] += np.sin(2 * np.pi * f * y) * np.exp(-y * 3) * np.minimum(1, y / 0.02)
save('shimmer', sh)
print('ok')
