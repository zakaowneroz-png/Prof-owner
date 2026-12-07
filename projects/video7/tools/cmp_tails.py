# مقارنة 4 نسخ لنهاية الجمل: نفس 3 لحظات، كل نسخة برقمها
import numpy as np, wave, json, subprocess, sys
w=wave.open('work/orig48k.wav'); sr=w.getframerate(); A=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).reshape(-1,2).astype(np.float32)
MOM=[29.2,40.6,211.6]  # غبر، عام، الاعتراف (وقت الفيديو الخام)
pieces=[]
for v in range(1,5):
    cuts=json.load(open(f'work/cmp/c{v}.json')); out=[]; t=0; mp={}
    for s,e,l in cuts:
        N=int(round((e-s)*sr)); a=int(round(s*sr)); seg=A[a:a+N].copy()
        fi,fo=int(.012*sr),int(.03*sr); seg[:fi]*=np.linspace(0,1,fi)[:,None]; seg[-fo:]*=np.linspace(1,0,fo)[:,None]
        for m in MOM:
            if s-0.5<=m<=e+0.5 and m not in mp: mp[m]=t+min(m,e)-s
        out.append(seg); t+=e-s
    V=np.vstack(out)
    for m in MOM:
        x=mp[m]; a=int((x-2.2)*sr); b=int((x+1.6)*sr)
        pieces.append((v,V[a:b]))
gap=np.zeros((int(0.5*sr),2),np.float32)
o=wave.open('work/cmp/cmp.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr)
marks=[]; t=0
for v,p in pieces:
    if not marks or marks[-1][0]!=v: marks.append((v,t))
    o.writeframes(np.vstack([p,gap]).clip(-32768,32767).astype(np.int16).tobytes()); t+=(len(p)+len(gap))/sr
o.close(); json.dump(marks,open('work/cmp/marks.json','w')); print(marks, t)
