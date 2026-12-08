# ميكس الفيديو كامل: صوت + موسيقى «بيانو عاطفي + تشويق» + هوا خفيف فالانتقالات + ضربة ناعمة للبطاقات ← −14 LUFS
import numpy as np, wave, subprocess
SR = 48000; DUR = 92.23
def load(p):
    out = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(out, np.float32).reshape(-1,2).copy()
def place(buf, at, snd, g):
    a = int(at*SR); n = min(len(snd), len(buf)-a)
    if n > 0: buf[a:a+n] += snd[:n]*g
db = lambda d: 10**(d/20)
AIR = [3.6, 7.2, 13.9, 16.7, 22.0, 25.6, 27.7, 32.8, 42.2, 47.4, 49.8, 53.6, 57.3, 69.3, 71.5, 76.2, 79.0, 81.8, 92.2]
THUD = [4.1, 7.8, 17.1, 21.4, 33.5, 36.6, 41.5, 54.0, 57.45, 58.5, 59.45, 66.7, 67.55, 79.23, 85.23]
mix = np.zeros((int(DUR*SR),2), np.float32)
place(mix, 0, load('work/voice-true.wav'), 1.0)
place(mix, 0, load('audio/music-full.wav'), db(-17))
air, thud = load('audio/air.wav'), load('audio/thud.wav')
# «هوا» محيّد: الأستاذ لقاه مزعج ملي كتبان وكتمشي الصورة
# for t in AIR: place(mix, t, air, db(-17))
for t in THUD: place(mix, t, thud, db(-15))
w = wave.open('work/mix-full-raw.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i','work/mix-full-raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(SR),'work/mix-full.wav'],check=True)
print('ok')
