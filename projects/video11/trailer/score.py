# Score + voice for the video 11 trailer, hits taken from trailer/marks.json. usage: python3 trailer/score.py out.wav
import sys, json, wave
import numpy as np
src = open('../../kit/tools/trailer_music.py').read().split('D2, F2, E2')[0]
exec(src)                                   # synth helpers (taiko, boom, braam, crash, riser, reverse_swell, choir, string_note, drone)
SR = 44100; M = json.load(open('trailer/marks.json')); DUR = M[-1]['at'] + M[-1]['dur']
N = int(SR * DUR); t = np.arange(N) / SR; L = np.zeros(N); R = np.zeros(N); W = np.zeros(N)
at = {(m['kind'], m['arg']): m['at'] for m in M}
D2, A1, D3 = 73.42, 55.0, 146.83; ost = [D2, D2, 87.31, D2, 82.41, D2, 65.41, D2]
k1, k2 = at[('card', 'k1')], at[('card', 'k2')]; y0 = at[('card', 'w1')]; q = at[('clip', 16.35)]
sil = at[('black', None)] if False else [m['at'] for m in M if m['kind'] == 'black'][1]; hold = at[('hold', 29.6)]; fin = at[('end', 'end')]
place(0.0, drone(36.71, k1 + 0.2), 0.8, wet=0.4)
for x in (k1, k2, q, fin): place(x - 0.7, reverse_swell(0.7), 0.55, wet=0.7)
place(k1, boom(), 1.0, wet=0.3); place(k1, braam(D2 / 2, 2.2), 0.8, wet=0.6); place(k1, taiko(58), 0.9, wet=0.8)
place(k1 + 0.3, drone(36.71, k2 - k1), 0.6, wet=0.4)
place(k2, boom(), 1.0, wet=0.3); place(k2, braam(D2 / 2, 1.2), 0.9, wet=0.6); place(k2, taiko(55), 1.0, wet=0.8); place(k2, crash(2.5), 0.2, wet=0.8)
for i in range(5):                                    # one hit per weight card
    x = y0 + i * (q - y0) / 5
    place(x, taiko(80 - i * 2, 0.5), 0.55 + 0.05 * i, pan=0.3 if i % 2 else -0.3, wet=0.6)
    place(x, string_note(ost[i % 8] * 4, 0.12), 0.5, pan=-0.4 if i % 2 else 0.4, wet=0.3)
    place(x + (q - y0) / 10, string_note(ost[(i + 3) % 8] * 4, 0.1), 0.4, wet=0.3)
place(y0, riser(q - y0), 0.75, wet=0.6)
place(q, boom(1.2), 0.7, wet=0.3); place(q, taiko(52, 0.9), 0.8, wet=0.8)
place(hold, drone(32.7, fin - hold - 0.1), 1.0, wet=0.6)       # suspended under «5 أوزان…»
place(hold + 1.6, taiko(48, 1.2), 0.5, wet=0.9)
place(fin, boom(3.2), 1.2, wet=0.3); place(fin, braam(D2 / 2, 3.2), 1.1, wet=0.7); place(fin, braam(A1 / 2, 3.2), 0.6, wet=0.7)
place(fin, taiko(50, 2.0), 1.0, wet=0.9); place(fin, crash(3.3), 0.45, wet=0.9); place(fin, choir([D3, D3 * 1.189, D3 * 1.498, D3 * 2], 3.3), 0.5, wet=0.9)
n = int(3.0 * SR); xi = np.arange(n) / SR
def ir(): r = rng.standard_normal(n) * np.exp(-xi * 2.3); return lp(r, 5000) * (1 - np.exp(-xi * 400))
def conv(a, b):
    m = len(a) + len(b); F = 1 << (m - 1).bit_length(); return np.fft.irfft(np.fft.rfft(a, F) * np.fft.rfft(b, F), F)[: len(a)]
WL, WR = conv(W, ir()), conv(W, ir()); wn = max(np.abs(WL).max(), np.abs(WR).max()) + 1e-9
L += 0.9 * WL / wn * np.abs(W).max(); R += 0.9 * WR / wn * np.abs(W).max()
S = np.stack([L, R], 1); S = np.tanh(1.3 * S / (np.abs(S).max() + 1e-9)) / np.tanh(1.3)
g = np.ones(N); i0, i1 = int(sil * SR), int((sil + 0.4) * SR); g[i0 - 600:i1] = 0.0; g[i0 - 600:i0] = np.linspace(1, 0, 600)   # hard silence
S *= g[:, None]
# voice
w = wave.open('work/voice-true.wav'); vr = w.getframerate(); V = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).mean(1) / 32768
V = np.interp(np.arange(int(len(V) * SR / vr)) * vr / SR, np.arange(len(V)), V)
VO = np.zeros(N); duck = np.ones(N)
for m in M:
    if m['kind'] not in ('clip', 'hold'): continue
    dur = min(m['dur'], 2.1) if m['kind'] == 'hold' else m['dur']
    a, b = int(m['src'] * SR), int((m['src'] + dur) * SR); s = V[a:b].copy(); f = int(0.01 * SR); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    i = int(m['at'] * SR); VO[i:i + len(s)] += s; duck[i:i + len(s)] = 0.45
duck = np.convolve(duck, np.ones(2000) / 2000, 'same')
VO *= 0.5 / (np.abs(VO).max() + 1e-9)
out = S * 0.55 * duck[:, None] + VO[:, None] * 1.0
out *= np.minimum(1, (DUR - t) / 0.7)[:, None]; out /= np.abs(out).max() / 0.9
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print(sys.argv[1], round(DUR, 3))
