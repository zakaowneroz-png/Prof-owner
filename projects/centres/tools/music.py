# Original upbeat promo bed (no licence needed): 112 BPM, four-on-the-floor, bass, plucked arpeggio, pad,
# risers into each new area and a soft landing on the end card. usage: python3 tools/music.py out.wav
import sys, wave, numpy as np
SR=48000; DUR=46.0; BPM=112; B=60/BPM
t=np.arange(int(SR*DUR))/SR; out=np.zeros((len(t),2))
rng=np.random.default_rng(3)
def put(at,s,g=1.0,pan=0.0):
    i=int(at*SR); j=min(len(out),i+len(s))
    if i>=len(out) or j<=i: return
    out[i:j,0]+=g*s[:j-i]*(1-pan); out[i:j,1]+=g*s[:j-i]*(1+pan)
def env(n,a,d):
    x=np.arange(n)/SR; return np.minimum(1,x/max(a,1e-4))*np.exp(-x/d)
def kick():
    n=int(.35*SR); x=np.arange(n)/SR; f=48+120*np.exp(-x*28)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*9)
def clap():
    n=int(.22*SR); x=np.arange(n)/SR; s=rng.standard_normal(n)
    s=np.convolve(s,np.ones(6)/6,'same'); return s*np.exp(-x*22)*.6
def hat():
    n=int(.05*SR); s=rng.standard_normal(n); s=s-np.convolve(s,np.ones(3)/3,'same'); return s*np.exp(-np.arange(n)/SR*90)*.35
def pluck(f,d=.28):
    n=int(d*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*f*x)+.45*np.sin(4*np.pi*f*x)+.2*np.sin(6*np.pi*f*x))*env(n,.003,.09)
def bass(f,d):
    n=int(d*SR); x=np.arange(n)/SR; s=np.tanh(2.2*np.sin(2*np.pi*f*x))
    return s*np.minimum(1,x/.01)*np.exp(-x*2.5)
def pad(fs,d):
    n=int(d*SR); x=np.arange(n)/SR
    s=sum(np.sin(2*np.pi*f*x+np.sin(2*np.pi*.3*x))+np.sin(2*np.pi*f*1.004*x) for f in fs)/len(fs)/2
    return s*np.minimum(1,x/.6)*np.minimum(1,(d-x)/.6)
def riser(d):
    n=int(d*SR); x=np.arange(n)/SR; s=rng.standard_normal(n)
    k=np.linspace(2,40,n).astype(int); y=np.zeros(n); acc=0
    for i in range(n): acc+= (s[i]-acc)/max(1,48-k[i]); y[i]=acc
    return y*(x/d)**2*.9
# chords (A minor feel, hopeful): Am F C G
PROG=[(220.0,[220,261.63,329.63]),(174.61,[174.61,220,261.63]),(130.81,[261.63,329.63,392]),(196.0,[196,246.94,293.66])]
bar=4*B; nb=int(DUR/bar)+1
END=41.6
for b in range(nb):
    t0=b*bar; root,ch=PROG[b%4]
    if t0>=DUR: break
    lvl=0.55 if t0<3.2 else 1.0
    if t0<END: put(t0,pad(ch,bar+.3),.10)
    for q in range(4):
        tq=t0+q*B
        if tq>=END+.01: break
        if not (t0<1.0 and q<2): put(tq,kick(),.9*lvl)
        if q in (1,3) and t0>=3.2: put(tq,clap(),.5,0.1)
        put(tq+B/2,hat(),.5*lvl,-.2); put(tq+B/4,hat(),.2*lvl,.3); put(tq+3*B/4,hat(),.2*lvl,.3)
        put(tq+B/2,bass(root/2,B/2*.95),.32*lvl)
        put(tq,bass(root/2,B/2*.95),.22*lvl)
    arp=[ch[0]*2,ch[1]*2,ch[2]*2,ch[1]*2]
    for s in range(8):
        ts=t0+s*B/2
        if ts<END and t0>=1.0: put(ts,pluck(arp[s%4]),.16,(-.4 if s%2 else .4))
for at in [3.2,5.6,14.4,23.0,31.8,38.6]:
    put(at-1.0,riser(1.0),.18)
    put(at,kick(),.6); 
# end: warm chord + soft hit
put(END,pad([220,261.63,329.63,440],DUR-END),.22); put(END,kick(),.8)
for i,f in enumerate([440,523.25,659.25,880]): put(END+.12*i,pluck(f,.8),.2)
# master
out=np.tanh(out*1.1)
fade=np.ones(len(t)); fe=int(1.2*SR); fade[-fe:]=np.linspace(1,0,fe); out*=fade[:,None]
out/=np.max(np.abs(out))/0.89
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
