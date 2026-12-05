# موسيقى «بيانو عاطفي + تشويق» للستايل الوثائقي (v3). مصنوعة بالكامل، بلا حقوق.
# بيانو (أصوات تركيبية بأوتار غير متناسقة شوية + تخامد)، أوتار منخفضة، نبض تشويق خفيف، وضربة عميقة فكل فصل.
# الاستعمال:
#   DUR=180 CHAPTERS=12.4,55.0,120.3 END=170 python3 score.py out.wav
#   python3 score.py --air air.wav      (صوت الانتقال «هوا خفيف» soft-air)
import os, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(11)

def write(path, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.89
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()

def lp(x, fc):                       # low-pass بالـ FFT (سريع وما كيسببش طقطقة)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))

def hp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (1 - 1 / np.sqrt(1 + (f / fc) ** 4)), len(x))

def reverb(x, secs=2.6, mix=0.32):   # صدى قاعة: استجابة نبضية من ضوضاء متخامدة
    n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / secs)
    ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    N = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[: len(x)]
    return (1 - mix) * x + mix * wet

def place(buf, at, snd, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(snd))
    if 0 <= i < len(buf): buf[i:j] += g * snd[: j - i]

def midi(m): return 440.0 * 2 ** ((m - 69) / 12)

def piano(m, dur=3.5, vel=0.7):
    f0 = midi(m); n = int(dur * SR); x = np.arange(n) / SR; s = np.zeros(n)
    B = 0.0004                                        # عدم تناسق الأوتار
    for k in range(1, 9):
        fk = f0 * k * np.sqrt(1 + B * k * k)
        if fk > 9000: break
        decay = 1.2 + 0.9 * k + f0 / 300
        s += (0.6 ** (k - 1)) * np.sin(2 * np.pi * fk * x + rng.uniform(0, 6.28)) * np.exp(-x * decay)
    att = np.minimum(1, x / 0.004)
    hammer = rng.standard_normal(n) * np.exp(-x * 300) * 0.05
    rel = np.minimum(1, np.maximum(0, (dur - x) / 0.3))
    return (s * att + hammer) * rel * vel

def strings(freqs, dur, att=2.5):
    n = int(dur * SR); x = np.arange(n) / SR; s = np.zeros(n)
    for f in freqs:
        for d in (-0.15, 0.0, 0.17):                   # كورس خفيف
            s += np.sin(2 * np.pi * (f * (1 + d / 100)) * x + 0.003 * np.sin(2 * np.pi * 5.2 * x))
    env = np.minimum(1, x / att) * np.minimum(1, (dur - x) / att)
    return lp(s / (3 * len(freqs)), 1800) * env

def boom(dur=4.0):                                     # ضربة عميقة للفصول
    n = int(dur * SR); x = np.arange(n) / SR
    s = np.sin(2 * np.pi * (38 + 30 * np.exp(-x * 6)) * x) * np.exp(-x * 1.4)
    s += lp(rng.standard_normal(n), 300) * np.exp(-x * 3) * 0.4
    return s

def air(dur=0.9):                                      # «هوا خفيف»: نفس ناعم، بلا whoosh حاد
    n = int(dur * SR); x = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(x / dur, 0, 1)) ** 2
    s = lp(hp(rng.standard_normal(n), 400), 2200) * env
    return s

# تتابع الكوردات: Am – F – C – G / Dm – Am – E (حزين ومشوّق)
PROG = [(57, [45, 52, 57, 60, 64]), (53, [41, 48, 53, 57, 60]), (48, [36, 43, 48, 52, 55]), (55, [43, 50, 55, 59, 62]),
        (50, [38, 45, 50, 53, 57]), (57, [45, 52, 57, 60, 64]), (52, [40, 47, 52, 56, 59]), (57, [45, 52, 57, 60, 64])]
MELODY = [76, 74, 72, 71, 72, 69, 71, 64]

def score(dur, chapters, end):
    out = np.zeros(int(dur * SR)); bar = 4.0                  # 60 bpm، 4 ث للمازورة
    t = 0.5; i = 0
    while t < dur - 1:
        root, ch = PROG[i % len(PROG)]
        pat = [ch[0], ch[2], ch[3], ch[4], ch[3], ch[2]]       # أربيج هادئ
        for k, m in enumerate(pat):
            place(out, t + k * (bar / 6), piano(m, 3.5, 0.32 if k else 0.45))
        if (i // len(PROG)) % 2 == 1 or i >= 4:                # اللحن كيدخل من بعد
            place(out, t + bar * 0.5, piano(MELODY[i % 8], 3.6, 0.38))
        place(out, t, strings([midi(ch[0]), midi(ch[2])], bar + 1.2), 0.30)
        t += bar; i += 1
    x = np.arange(len(out)) / SR                               # نبض تشويق منخفض (كيقوى قبل كل فصل)
    pulse = np.zeros_like(out); p = 0.5
    thump = boom(0.5) * 0.35
    while p < dur - 1:
        near = min([abs(c - p) for c in chapters] + [9])
        if near < 6: place(pulse, p, thump, 0.4 + 0.5 * (1 - near / 6))
        p += 1.0
    out += pulse
    for c in chapters:
        place(out, c, boom(), 0.9)
    fade = np.clip((dur - x) / 2.5, 0, 1) * np.minimum(1, x / 1.5)
    if end:                                                    # النهاية: البيانو بوحدو، صافي
        fade *= np.where(x > end, 0.8, 1)
    return reverb(out * fade)

if __name__ == "__main__":
    if sys.argv[1] == "--thud":                      # ختم/بطاقة كتطيح: ضربة ناعمة منخفضة
        n = int(0.35 * SR); x = np.arange(n) / SR
        th = np.sin(2 * np.pi * (70 + 60 * np.exp(-x * 40)) * x) * np.exp(-x * 18) + lp(rng.standard_normal(n), 900) * np.exp(-x * 60) * 0.5
        write(sys.argv[2], reverb(th, 0.8, 0.2)); sys.exit()
    if sys.argv[1] == "--air":
        write(sys.argv[2], reverb(air(), 1.2, 0.25)); sys.exit()
    DUR = float(os.environ.get("DUR", 60))
    CH = [float(v) for v in os.environ.get("CHAPTERS", "").split(",") if v]
    END = float(os.environ.get("END", 0)) or None
    write(sys.argv[1], score(DUR, CH, END))
    print(sys.argv[1], DUR, "s")
