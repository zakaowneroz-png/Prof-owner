# Forced alignment without an ASR model: synthesize each transcript word with eSpeak NG (Arabic),
# then map synthetic word boundaries onto the real voice with DTW over MFCCs, per section.
import sys, json, re, ctypes, numpy as np, librosa, espeakng_loader as EL
words_in, wav, out = sys.argv[1:4]
SECTIONS = [(0.0, 17.92), (18.63, 29.98), (30.19, 50.30), (51.13, 71.18)]
lib = ctypes.cdll.LoadLibrary(EL.get_library_path())
CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)
buf = []
@CB
def cb(w, n, ev):
    if n > 0: buf.append(np.ctypeslib.as_array(w, shape=(n,)).copy())
    return 0
SR = lib.espeak_Initialize(1, 0, EL.get_data_path().encode(), 0)
lib.espeak_SetSynthCallback(cb); lib.espeak_SetVoiceByName(b"ar")
lib.espeak_SetParameter(1, 175, 0)   # rate (words/min)
def synth(text):
    buf.clear(); b = text.encode('utf-8')
    lib.espeak_Synth(b, len(b) + 1, 0, 0, 0, 0x01, None, None); lib.espeak_Synchronize()
    a = np.concatenate(buf).astype(np.float32) / 32768 if buf else np.zeros(1, np.float32)
    return librosa.resample(a, orig_sr=SR, target_sr=16000)
def trim(a):
    i = np.where(np.abs(a) > 0.01)[0]
    return a[i[0]:i[-1] + 1] if len(i) else a[:160]
def feats(a):
    m = librosa.feature.mfcc(y=a, sr=16000, n_mfcc=20, hop_length=160, n_fft=400)[1:]
    return (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6)
W = json.load(open(words_in)); real, _ = librosa.load(wav, sr=16000)
for a, b in SECTIONS:
    idx = [i for i, w in enumerate(W) if a - 0.05 <= W[i]['start'] < b]
    parts, bounds, t = [], [], 0
    for i in idx:
        s = trim(synth(re.sub(r'[،.؟:]', '', W[i]['w'])))
        gap = np.zeros(int(16000 * (0.22 if re.search(r'[،.؟:]$', W[i]['w']) else 0.03)), np.float32)
        bounds.append((t, t + len(s))); parts += [s, gap]; t += len(s) + len(gap)
    syn = np.concatenate(parts); seg = real[int(a * 16000):int(b * 16000)]
    X, Y = feats(syn), feats(seg)
    D, wp = librosa.sequence.dtw(X=X, Y=Y, metric='cosine', step_sizes_sigma=np.array([[1, 1], [0, 1], [1, 0]]))
    wp = wp[::-1]; m = {}
    for sx, ry in wp: m.setdefault(sx, ry)
    keys = np.array(sorted(m)); vals = np.array([m[k] for k in keys])
    f = lambda samp: a + float(np.interp(samp / 160, keys, vals)) * 0.01
    for i, (s0, s1) in zip(idx, bounds):
        W[i]['start'], W[i]['end'], W[i]['p'] = round(f(s0), 3), round(f(s1), 3), 0.7
json.dump(W, open(out, 'w'), ensure_ascii=False, indent=0)
ph = []
for w in W:
    ph.append(w)
    if re.search(r'[،.؟:]$', w['w']): print(f"{ph[0]['start']:6.2f}-{ph[-1]['end']:6.2f}  {' '.join(z['w'] for z in ph)}"); ph = []
