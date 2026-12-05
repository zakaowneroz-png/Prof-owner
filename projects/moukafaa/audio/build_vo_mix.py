# Voiceover mix for «المكافأة»: edit (retakes removed), clean voice, synthesised emotional score,
# sound design (clock, heartbeat, swells, riser, silence drop, real room/class ambience), ducking, reverb.
# usage: python3 build_vo_mix.py <vclean48.wav> <amb_dir> <kit_sfx_dir> <out_dir>
import sys, json, wave, subprocess
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
VC, AMB, KIT, OUT = sys.argv[1:5]
rng = np.random.default_rng(7)

def load(path, mono=True):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1' if mono else '2', '-ar', str(SR),
                          '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).astype(np.float64)
    return a if mono else a.reshape(-1, 2).T
def save(path, st):
    st = np.clip(st, -1, 1); x = (st.T * 32767).astype(np.int16)
    w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
def filt(x, kind, fc, order=2):
    return sosfilt(butter(order, fc, kind, fs=SR, output='sos'), x)
db = lambda d: 10 ** (d / 20)

# ---------------------------------------------------------------- 1. voice edit
v = load(VC)
def quiet(t0, t1):           # quietest 10 ms point inside [t0,t1]
    i0, i1 = int(t0 * SR), int(t1 * SR); h = 480
    e = [np.sum(v[i:i + h] ** 2) for i in range(i0, i1 - h, h // 2)]
    return (i0 + np.argmin(e) * h // 2 + h // 2) / SR
GAME_SRC = 11.44                    # «لعبنا» inside the flashback sentence (kept whole: no real pause there)
# (source start, source end, gap after, tag)
P = [(0.50, 3.20, 1.2, 'saket'), (3.48, 6.70, 2.2, 'qalb'), (6.88, 15.22, 0.6, 'flash'),
      (15.42, 18.70, 0.45, 'p3'), (19.05, 22.95, 0.35, 'p4'),
     (23.25, 24.55, 1.4, 'p5'), (24.92, 27.30, 2.6, 'lahda'), (27.75, 29.22, 0.5, 'return'),
     (29.45, 33.10, 1.3, 'p8'), (33.50, 35.40, 0.7, 'ijtihad'), (35.63, 39.95, 0.5, 'p10'),
     (40.30, 43.56, 0.9, 'p11'),            # flubbed «واللي كيجتهد… ضمت» dropped
     (48.62, 51.78, 1.6, 'retake'),         # second take of «واللي كيجتهد اليوم… غدا»
     (66.45, 72.25, 1.1, 'jihawi'),         # ending: SECOND take only (first take 52–63 dropped)
     (72.45, 76.70, 1.0, 'blasstek'), (77.15, 78.15, 0.0, 'maana')]
LEAD = 3.2                                  # clock + room tone before first word
tl = []; t = LEAD
for s, e, gap, tag in P:
    tl.append(dict(tag=tag, src=[round(s, 2), round(e, 2)], at=round(t, 3), end=round(t + e - s, 3))); t += (e - s) + gap
TOTAL = t + 7.0
N = int(TOTAL * SR)
voice = np.zeros(N); keysend = np.zeros(N)
for seg in tl:
    s, e = seg['src']; x = v[int(s * SR):int(e * SR)].copy(); f = int(0.012 * SR)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(seg['at'] * SR); voice[i:i + len(x)] += x
    ks = {'saket': 0.3, 'qalb': 0.3, 'lahda': 1.0, 'maana': 1.0}.get(seg['tag'])   # last word into the long echo
    if ks:
        k = int(0.75 * SR); keysend[i + len(x) - k:i + len(x)] += x[-k:] * ks
T = {s['tag']: s for s in tl}
voice *= db(-1.0) / (np.max(np.abs(voice)) + 1e-9) * 0.9

# ---------------------------------------------------------------- reverbs
def ir(rt60, length, bright, seed):
    r = np.random.default_rng(seed); n = int(length * SR); tt = np.arange(n) / SR
    out = []
    for c in range(2):
        x = r.standard_normal(n) * np.exp(-6.9 * tt / rt60)
        x = filt(x, 'low', bright) * 0.6 + filt(x, 'low', bright / 3) * 0.4
        x[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR)); out.append(x / np.sqrt(np.sum(x ** 2)))
    return out
IR_V, IR_H = ir(1.3, 1.8, 6000, 1), ir(3.6, 5.0, 4500, 2)
def verb(x, I): return np.stack([fftconvolve(x, I[0])[:N], fftconvolve(x, I[1])[:N]])
def st(x, pan=0.0): return np.stack([x * np.sqrt(.5 * (1 - pan)), x * np.sqrt(.5 * (1 + pan))])

V = st(voice) + 0.16 * verb(voice, IR_V)
dl = np.zeros(N); d = int(0.42 * SR); src = keysend.copy()
for k in range(1, 6): dl[d * k:] += src[:N - d * k] * (0.42 ** k)
V += 0.55 * verb(keysend + dl, IR_H) + st(filt(dl, 'low', 3500) * 0.25, 0.3)

# ---------------------------------------------------------------- instruments
def env(n, a, r_, sus=1.0):
    e = np.ones(n) * sus; ai = max(1, min(int(a * SR), n // 2)); ri = max(1, min(int(r_ * SR), n - ai))
    e[:ai] = np.linspace(0, sus, ai); e[-ri:] *= np.linspace(1, 0, ri); return e
def piano(f, dur=4.0, vel=0.5):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for h in range(1, 9):
        fh = f * h * np.sqrt(1 + 0.0004 * h * h)
        if fh > 9000: break
        x += np.sin(2 * np.pi * fh * tt) * (1 / h ** 1.3) * np.exp(-tt * (0.9 + 0.55 * h) * (f / 260) ** 0.35)
    x *= np.minimum(1, tt / 0.004)
    ham = filt(rng.standard_normal(int(.01 * SR)), 'low', 2500) * np.exp(-np.arange(int(.01 * SR)) / 60) * 0.08
    x[:len(ham)] += ham
    return x * vel * (0.55 + 0.45 * vel)       # louder = brighter-ish
def strings(f, dur, a=1.6, r_=1.8):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for dt in (-7, -3, 0, 3, 7):
        ff = f * 2 ** (dt / 1200) * (1 + 0.003 * np.sin(2 * np.pi * 5.1 * tt + dt))
        ph = np.cumsum(ff) / SR; x += 2 * (ph % 1) - 1
    return filt(x / 5, 'low', min(2200, f * 6)) * env(n, a, r_)
def sine(f, dur, a=2, r_=2): n = int(dur * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * f * tt) * env(n, a, r_)
nt = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(bus, at, x, g=1.0):
    i = int(at * SR); j = min(N, i + len(x))
    if i < N and j > i: bus[i:j] += g * x[:j - i]

PIA, STR, LOW, SFX = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
# A minor world: Am F C G   (midi)
CH = {'Am': [45, 57, 60, 64, 69], 'F': [41, 53, 57, 60, 65], 'C': [48, 55, 60, 64, 67], 'G': [43, 55, 59, 62, 67],
      'Em': [40, 52, 55, 59, 64], 'Fmaj7': [41, 53, 57, 60, 64]}
BEAT = 60 / 70; BAR = 4 * BEAT
def arp(t0, t1, prog, vel, dens=1):
    t = t0; k = 0; b = 0
    pat = [0, 2, 3, 4, 3, 2, 1, 2]
    while t < t1:
        ch = CH[prog[b % len(prog)]]
        for s in range(8 * dens):
            tt = t + s * BAR / (8 * dens)
            if tt >= t1: break
            m = ch[pat[s % 8]] + 12
            put(PIA, tt, piano(nt(m), 3.0, vel * (1.0 if s % 4 == 0 else 0.72)))
            if s == 0: put(PIA, tt, piano(nt(ch[0]), 4.5, vel * 0.9))
        t += BAR; b += 1
def pads(t0, t1, prog, g, a=1.6):
    t = t0; b = 0
    while t < t1:
        ch = CH[prog[b % len(prog)]]; d = min(BAR + 1.2, t1 - t + 1.5)
        for m in ch[1:]: put(STR, t, strings(nt(m), d, a, 1.6), g / 4)
        put(LOW, t, strings(nt(ch[0]), d, a, 1.6), g * 0.5)
        t += BAR; b += 1

tf = T['flash']['at']; tg = tf + (GAME_SRC - T['flash']['src'][0])
t5, tl_end = T['p5']['at'], T['lahda']['end']
tr, tb, tj, td, tm = T['return']['at'], T['p11']['at'], T['jihawi']['at'], T['blasstek']['at'], T['maana']['at']

# Section 1: the hall. low drone, no harmony
put(LOW, 0.0, sine(nt(33), tf + 1.5, 3, 1.5) + 0.5 * sine(nt(40), tf + 1.5, 4, 1.5), 0.10)
# Section 2: flashback → piano enters, then strings at the game
arp(tf - 0.15, t5 - 0.2, ['Am', 'F', 'C', 'G'], 0.30)
pads(tg, tl_end, ['Am', 'F', 'C', 'G', 'Am', 'F'], 0.16, a=3.0)
# pre-climax: denser piano + crescendo
arp(t5 - 0.2, tl_end, ['F', 'G'], 0.42, dens=2)
cres = np.zeros(N); i0, i1 = int((t5 - 1) * SR), int(tl_end * SR); cres[:i0] = 1
cres[i0:i1] = np.linspace(1, 2.4, i1 - i0); STR *= cres; LOW *= cres
STR[i1:] = 0; LOW[i1:] = 0; PIA[i1:] = 0                     # hard cut = the silence drop (tails stay in reverb)
# Section 3: return, big and warm (F = hope)
pads(tr, tj, ['F', 'C', 'G', 'Am', 'F', 'C', 'G', 'G'], 0.30, a=0.25)
arp(tr, tj, ['F', 'C', 'G', 'Am', 'F', 'C', 'G', 'G'], 0.40)
for k in range(int((tj - tr) / BAR) + 1):                     # low octave on every bar
    put(PIA, tr + k * BAR, piano(nt([41, 48, 43, 45][k % 4]), 5, 0.55))
# pulse that grows into the message
tt = tb
while tt < tj - 0.2:
    g = 0.15 + 0.35 * (tt - tb) / max(1, tj - tb)
    put(PIA, tt, piano(nt(33), 1.2, g)); tt += BEAT / 2
# Section 4: «الجهوي قريب» → thin out (urgency), then final swell and resolve on «معانا»
arp(tj, td, ['Am', 'F'], 0.26)
pads(tj, td, ['Am', 'F'], 0.10, a=1.0)
pads(td, tm, ['F', 'G'], 0.28, a=1.2)
arp(td, tm, ['F', 'G'], 0.38)
fin = CH['C']
for m in fin: put(PIA, tm + 0.05, piano(nt(m + 12), 9, 0.45))
put(PIA, tm + 0.05, piano(nt(36), 9, 0.6))
for m in fin[1:]: put(STR, tm, strings(nt(m), 7.5, 0.6, 5), 0.07)
put(LOW, tm, strings(nt(36), 7.5, 0.6, 5), 0.16)

# ---------------------------------------------------------------- sound design
def click(f, g):
    n = int(0.06 * SR); x = filt(rng.standard_normal(n), 'band', [f * 0.7, f * 1.4]) * np.exp(-np.arange(n) / (0.004 * SR))
    return x * g
def heart(g):
    n = int(0.7 * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for at, a in ((0, 1), (0.16, 0.7)):
        u = tt - at; m = u >= 0
        x[m] += a * np.sin(2 * np.pi * (48 + 40 * np.exp(-u[m] * 30)) * u[m]) * np.exp(-u[m] * 14)
    return x * g
def boom(g):
    n = int(4 * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * (32 + 60 * np.exp(-tt * 8)) * tt) * np.exp(-tt * 1.3)
    x += filt(rng.standard_normal(n), 'low', 180) * np.exp(-tt * 3) * 0.4
    return x * g
def riser(dur, g):
    n = int(dur * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); h = n // 40
    for k in range(40):
        fc = 300 * (25 ** (k / 39)); s = slice(k * h, (k + 1) * h + 2048)
        out[s] += filt(x[s], 'band', [fc * 0.8, fc * 1.25])[:len(out[s])] * np.hanning(len(out[s]))
    return out * (tt / dur) ** 2 * g
def rswell(dur, g):                 # reversed piano chord swell
    x = sum(piano(nt(m + 12), dur, 0.5) for m in CH['Am'][1:])
    x = fftconvolve(x, IR_H[0])[:len(x)]; return x[::-1] * np.linspace(0, 1, len(x)) ** 2 * g

# clock: from the start until the flashback; it returns (softer) on «الجهوي قريب»
for (a_, b_, g) in ((0.6, tf - 0.3, 0.55), (tj - 0.2, td - 0.3, 0.32)):
    k = 0; tt = a_
    while tt < b_:
        fade = min(1, (b_ - tt) / 1.5); put(SFX, tt, click(2600 if k % 2 == 0 else 2100, g * fade)); tt += 1.0; k += 1
# heartbeat after «القلب», and once inside the silence drop
hq = T['qalb']['end'] + 0.15
for k in range(3): put(SFX, hq + k * 0.95, heart(0.42 * (1 - 0.25 * k)))
put(SFX, tl_end + 0.85, heart(0.6))
put(SFX, tf - 1.6, rswell(1.6, 0.5))                       # time rewinds into the memory
put(SFX, tl_end - 4.0, riser(4.0, 0.22))                   # build into «وصلات اللحظة»
put(SFX, tl_end - 0.02, boom(0.55))                         # …the drop
put(SFX, tr - 1.2, rswell(1.2, 0.45))                       # breath in before the return
put(SFX, tm - 0.05, boom(0.35))                             # soft final landing on «معانا»

# real ambience from the footage
def amb(name, start, dur, g, lp=None, fade=1.5):
    x = load(f'{AMB}/amb_{name}.wav')
    reps = int(np.ceil(dur * SR / len(x))) + 1; x = np.tile(x, reps)[:int(dur * SR)]
    if lp: x = filt(x, 'low', lp)
    x = filt(x, 'high', 90); x *= env(len(x), fade, fade); return start, x * g
room = np.concatenate([load(f'{AMB}/amb_IMG_1629.wav'), load(f'{AMB}/amb_IMG_1589.wav')])
AMBB = np.zeros(N)
def put_amb(at, x): put(AMBB, at, x)
def roomtone(at, dur, g):
    x = np.tile(room, int(np.ceil(dur * SR / len(room))) + 1)[:int(dur * SR)]
    x = filt(x, 'high', 90) / (np.sqrt(np.mean(room ** 2)) + 1e-9) * db(-46) * g
    put_amb(at, x * env(len(x), 1.0, 1.5))
roomtone(0.0, tf + 0.5, 1.0)                     # exam hall: pens, chairs, breathing
roomtone(tj - 0.3, td - tj + 1.0, 0.8)            # callback: the hall again
s_, x = amb('IMG_8699', tg - 0.3, (t5 - tg) + 1.2, 1.0, lp=1400, fade=1.2)   # the game, as a memory
x *= db(-35) / (np.sqrt(np.mean(x ** 2)) + 1e-9); put_amb(s_, x)
s_, x = amb('vid_17bd', tr + 0.1, 5.5, 1.0, lp=1800, fade=1.0)              # the prize: cheers, far away
x *= db(-33) / (np.sqrt(np.mean(x ** 2)) + 1e-9); put_amb(s_, x)

# ---------------------------------------------------------------- mix
MUS = st(PIA * 0.55, -0.15) + st(STR * 0.8, 0.15) + st(LOW * 0.9)
MUS += 0.32 * verb(PIA * 0.55 + STR * 0.8, IR_H)
SFXS = st(SFX) + 0.25 * verb(SFX, IR_H)
AMBS = st(AMBB) + 0.35 * verb(AMBB, IR_H)
# duck music + ambience under the voice
e = np.abs(voice); w_ = int(0.02 * SR); e = np.convolve(e, np.ones(w_) / w_, 'same')
gate = (e > db(-40)).astype(float); sm = np.zeros(N); a_, r_ = np.exp(-1 / (0.08 * SR)), np.exp(-1 / (0.45 * SR)); y = 0
for i in range(0, N, 48):
    tgt = gate[i]; c = a_ if tgt > y else r_; c = c ** 48; y = tgt + (y - tgt) * c; sm[i:i + 48] = y
duck = db(-7) ** sm
MUS *= duck; AMBS *= db(-3) ** sm
STEMS = dict(voice=V, music=MUS, sfx=SFXS, ambience=AMBS)
G = dict(voice=1.0, music=0.55, sfx=0.9, ambience=1.0)
mix = sum(STEMS[k] * G[k] for k in STEMS)
mix[:, -int(3 * SR):] *= np.linspace(1, 0, int(3 * SR)) ** 1.5
pk = np.max(np.abs(mix)); mix *= 0.89 / pk
for k in STEMS: save(f'{OUT}/stem_{k}.wav', STEMS[k] * G[k] * 0.89 / pk)
save(f'{OUT}/mix_raw.wav', mix)
json.dump(dict(total=round(TOTAL, 2), segments=tl, beat=BEAT), open(f'{OUT}/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('total', round(TOTAL, 2), 'flash', tf, 'drop', tl_end, 'return', tr, 'maana', tm)
