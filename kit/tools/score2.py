# موسيقى جديدة مصنوعة بالكامل (بلا حقوق) لستايلات v4.
#   DUR=22.6 HITS=7.2,14.15 python3 score2.py lofi out.wav     ← «محادثة الهاتف»: بيت هادئ، بلّوك دافي، كيك ناعم
#   DUR=22.6 HITS=7.2,14.15 python3 score2.py marimba out.wav  ← «السبورة»: ماريمبا فضولية + باص خشبي
#   python3 score2.py --pop pop.wav      صوت رسالة ناعم
#   python3 score2.py --chalk chalk.wav  حكة طباشير خفيفة (ماشي حادة)
import os, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def write(path, x, peak=0.89):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()

def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))

def hp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (1 - 1 / np.sqrt(1 + (f / fc) ** 4)), len(x))

def reverb(x, secs=1.8, mix=0.25):
    n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / secs)
    ir = lp(ir, 4500); ir /= np.sqrt(np.sum(ir ** 2))
    N = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[: len(x)]
    return x * (1 - mix) + wet * mix * 3

def place(buf, at, snd, g=1.0):
    a = int(at * SR)
    if a >= len(buf): return
    n = min(len(snd), len(buf) - a); buf[a:a + n] += snd[:n] * g

def midi(m): return 440.0 * 2 ** ((m - 69) / 12)

def pluck(m, dur=1.2, bright=2500):            # بلّوك دافي (Karplus-ish بالتخامد)
    n = int(dur * SR); x = np.arange(n) / SR; f = midi(m)
    s = sum(np.sin(2 * np.pi * f * h * x) * np.exp(-x * (3 + h * 2.2)) / h for h in (1, 2, 3, 4))
    return lp(s * np.minimum(1, x / 0.004), bright)

def marimba(m, dur=1.4):
    n = int(dur * SR); x = np.arange(n) / SR; f = midi(m)
    s = np.sin(2 * np.pi * f * x) * np.exp(-x * 4.5) + 0.35 * np.sin(2 * np.pi * f * 3.98 * x) * np.exp(-x * 14)
    s += 0.12 * np.sin(2 * np.pi * f * 9.2 * x) * np.exp(-x * 40)
    return s * np.minimum(1, x / 0.002)

def kick(g=1.0):
    n = int(0.45 * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (48 + 70 * np.exp(-x * 30)) * x) * np.exp(-x * 9) * g

def hat():
    n = int(0.08 * SR); x = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-x * 60) * 0.25

def snare_soft():
    n = int(0.3 * SR); x = np.arange(n) / SR
    return (lp(hp(rng.standard_normal(n), 900), 5000) * np.exp(-x * 22) * 0.5 + np.sin(2 * np.pi * 190 * x) * np.exp(-x * 25) * 0.4)

def pad(ms, dur):
    n = int(dur * SR); x = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * midi(m) * x * (1 + d)) for m in ms for d in (-0.002, 0.002))
    env = np.minimum(1, x / 1.2) * np.minimum(1, (dur - x) / 1.0)
    return lp(s, 1400) * env / len(ms)

def bass(m, dur):
    n = int(dur * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * midi(m) * x) * np.exp(-x * 2.2) * np.minimum(1, x / 0.01)

# Fmaj7 – Em7 – Dm7 – Cmaj7 (دافي، فضولي، بلا حزن)
CH = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]

def lofi(dur, hits):
    out = np.zeros(int(dur * SR) + SR); beat = 60 / 84; bar = beat * 4
    t, i = 0.0, 0
    while t < dur:
        ch = CH[i % 4]
        place(out, t, pad(ch, bar + 0.6), 0.22)
        place(out, t, bass(ch[0] - 12, bar * 0.9), 0.5)
        for k, m in enumerate([ch[3] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[3] + 12, ch[2] + 12, ch[0] + 12, ch[2] + 12]):
            place(out, t + k * beat / 2 + (0.02 if k % 2 else 0), pluck(m, 0.9), 0.16 if k % 2 else 0.22)
        if t > 0.1:                                       # الإيقاع كيدخل من بعد أول مازورة
            for b in range(4):
                place(out, t + b * beat, kick(0.55 if b in (0, 2) else 0) if b in (0, 2) else snare_soft(), 0.5)
                place(out, t + b * beat + beat / 2, hat())
        t += bar; i += 1
    for h in hits: place(out, h, kick(1.0), 0.7)
    out = out[: int(dur * SR)]; x = np.arange(len(out)) / SR
    return reverb(lp(out, 6000), 1.2, 0.18) * np.minimum(1, x / 0.8) * np.clip((dur - x) / 1.2, 0, 1)

def marimba_score(dur, hits):
    out = np.zeros(int(dur * SR) + SR); beat = 60 / 96; bar = beat * 4
    PAT = [0, 2, 1, 3, 2, 1, 3, 2]
    t, i = 0.0, 0
    while t < dur:
        ch = CH[i % 4]
        place(out, t, bass(ch[0] - 12, bar * 0.7), 0.45)
        for k, idx in enumerate(PAT):
            if (k == 5 and i % 2): continue                # فراغات صغيرة = فضول
            place(out, t + k * beat / 2, marimba(ch[idx] + 12), 0.28 if k % 2 else 0.36)
        if i % 2 == 1: place(out, t + bar * 0.75, marimba(ch[3] + 24, 1.8), 0.22)
        t += bar; i += 1
    for h in hits:
        place(out, h, bass(CH[0][0] - 24, 1.5), 0.8)
        place(out, h, marimba(CH[0][3] + 24, 2.0), 0.3)
    out = out[: int(dur * SR)]; x = np.arange(len(out)) / SR
    return reverb(out, 1.6, 0.22) * np.minimum(1, x / 0.6) * np.clip((dur - x) / 1.2, 0, 1)

def pop():
    n = int(0.18 * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (700 + 500 * np.exp(-x * 40)) * x) * np.exp(-x * 30)

def chalk():
    n = int(0.5 * SR); x = np.arange(n) / SR
    grain = (rng.random(n) < 0.06) * rng.standard_normal(n)
    env = np.sin(np.pi * x / 0.5) ** 1.5
    return lp(hp(grain + rng.standard_normal(n) * 0.15, 1500), 6000) * env

if __name__ == "__main__":
    if sys.argv[1] == "--pop": write(sys.argv[2], reverb(pop(), 0.5, 0.15)); sys.exit()
    if sys.argv[1] == "--chalk": write(sys.argv[2], chalk()); sys.exit()
    DUR = float(os.environ.get("DUR", 30))
    HITS = [float(v) for v in os.environ.get("HITS", "").split(",") if v]
    f = {"lofi": lofi, "marimba": marimba_score}[sys.argv[1]]
    write(sys.argv[2], f(DUR, HITS)); print(sys.argv[2], DUR, "s")
