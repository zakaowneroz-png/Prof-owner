# ميكس المسودات التلاتة: صوت الأستاذ + موسيقى (تحت الصوت) + مؤثرات ناعمة ← −14 LUFS بعد loudnorm
import numpy as np, wave, json, subprocess, sys
SR = 48000; DUR = 22.8
def load(p):
    out = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(out, np.float32).reshape(-1,2).copy()
def place(buf, at, snd, g):
    a = int(at*SR); n = min(len(snd), len(buf)-a)
    if n > 0: buf[a:a+n] += snd[:n]*g
db = lambda d: 10**(d/20)
CUES = {
 'a': {'music':'music-a.wav','mg':-17,'sfx':[('air.wav',[3.6,7.2,13.9,16.7],-16),('thud.wav',[4.1,9.3,17.1,21.4],-14)]},
 'b': {'music':'music-b.wav','mg':-19,'sfx':[('pop.wav',[0.25,0.95,1.7,2.45,5.1,6.1,21.35],-18),('air.wav',[3.65,7.2,14.1],-17)]},
 'c': {'music':'music-c.wav','mg':-19,'sfx':[('chalk.wav',[0.3,0.75,1.15,3.15,3.95,4.5,7.8,8.7,10.5,14.3,17.6,19.3,21.4],-20)]},
}
for k, c in CUES.items():
    mix = np.zeros((int(DUR*SR),2), np.float32)
    v = load('drafts/shared/media/voice.wav'); place(mix, 0, v, 1.0)
    m = load('audio/'+c['music']); place(mix, 0, m, db(c['mg']))
    for f, ts, g in c['sfx']:
        s = load('audio/'+f)
        for t in ts: place(mix, t, s, db(g))
    raw = f'work/mix-{k}-raw.wav'
    w = wave.open(raw,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(SR),f'work/mix-{k}.wav'],check=True)
    print(k, 'ok')
