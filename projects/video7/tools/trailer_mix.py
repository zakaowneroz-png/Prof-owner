# ميكس تريلر فيديو 7: موسيقى ملحمية + جملتين بصوت الأستاذ ← −14 LUFS
import numpy as np, subprocess, wave
SR, DUR = 48000, 16.0
def load(p, ss=None, t=None):
    a = ['ffmpeg', '-v', 'error'] + (['-ss', str(ss)] if ss is not None else []) + ['-i', p] + (['-t', str(t)] if t else [])
    out = subprocess.run(a + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).reshape(-1, 2).copy()
N = int(DUR * SR); mus = np.zeros((N, 2), np.float32); m = load('audio/trailer-music.wav')[:N]; mus[:len(m)] = m
voc = np.zeros((N, 2), np.float32); duck = np.ones(N, np.float32)
for at, ss, d in [(5.62, 0.0, 1.69), (9.7, 66.72, 1.9)]:
    v = load('work/voice-true.wav', ss, d); f = int(0.015 * SR); v[:f] *= np.linspace(0, 1, f)[:, None]; v[-f:] *= np.linspace(1, 0, f)[:, None]
    a = int(at * SR); voc[a:a + len(v)] += v * 1.6
    r = int(0.15 * SR); duck[a - r:a + len(v) + r] = 10 ** (-9 / 20)
duck = np.convolve(duck, np.ones(4800) / 4800, 'same')
mix = mus * duck[:, None] * 0.8 + voc
w = wave.open('work/trailer-raw.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'work/trailer-raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), 'publish/trailer/assets/mix.wav'], check=True)
print('ok')
