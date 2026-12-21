"""Cut the 3 shorts from the finished voice: writes comp/shortN.map.js and work/shortN.wav. Ranges are v1 times."""
import json, wave, numpy as np
v1=json.load(open('work/words-v1.json')); v2=json.load(open('work/words.json'))
w=wave.open('work/voice.wav'); SR=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,w.getnchannels())
CTA=(350.1,352.8)
for n,segs in {1:[(29.6,49.6),CTA],2:[(209.9,239.2),CTA],3:[(240.2,253.1),(255.7,259.4),(302.2,321.4),CTA]}.items():
    out=[]; t=.12; m=[]; out.append(np.zeros((int(t*SR),a.shape[1]),np.int16))
    for lo,hi in segs:
        ix=[i for i,x in enumerate(v1) if lo<=x['start']<hi]; i,j=ix[0],ix[-1]
        s=max(v2[i]['start']-.06,(v2[i-1]['end']+v2[i]['start'])/2); e=min(v2[j]['end']+.12,(v2[j]['end']+v2[j+1]['start'])/2 if j+1<len(v2) else 1e9)
        m.append([round(lo-.05,3),round(t-.05,3)])
        for k in ix:
            if v1[k]['start']>m[-1][0]+.02: m.append([v1[k]['start'],round(t+v2[k]['start']-s,3)])
        m.append([v1[j]['end']+.01,round(t+e-s,3)])
        x=a[int(s*SR):int(e*SR)].astype(float); f=int(.01*SR); r=np.linspace(0,1,f)[:,None]; x[:f]*=r; x[-f:]*=r[::-1]
        out+=[x.astype(np.int16),np.zeros((int(.22*SR),a.shape[1]),np.int16)]; t+=len(x)/SR+.22
    D=round((t+1.3)*30)/30; m.append([400,D+ (400-m[-1][0])])
    x=np.concatenate(out); q=wave.open(f'work/short{n}.wav','wb'); q.setnchannels(a.shape[1]); q.setsampwidth(2); q.setframerate(SR); q.writeframes(x.tobytes()); q.close()
    m=[p for i,p in enumerate(m) if i==0 or p[0]>m[i-1][0]]
    open(f'comp/short{n}.map.js','w').write(f'const DUR={D:.4f}, MAP={json.dumps(m,separators=(",",":"))};\n'); print(n,round(D,2),'s')
