# تفريغ كل جزيرة كلام بوحدها (باش تبان البدايات الخاطئة)
import sys, json, subprocess, re
from faster_whisper import WhisperModel
wav = sys.argv[1]; out = sys.argv[2]
log = subprocess.run(['ffmpeg','-i',wav,'-af','highpass=f=100,silencedetect=noise=-38dB:d=0.4','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wav],capture_output=True,text=True).stdout)
isl=[]; prev=0.0
for s,e in zip(st,en+[dur]):
    if s-prev>0.25: isl.append((max(0,prev-0.15),min(dur,s+0.15)))
    prev=e
if dur-prev>0.25: isl.append((prev-0.15,dur))
m=WhisperModel('large-v3',compute_type='int8',cpu_threads=4)
import numpy as np, wave
w=wave.open(wav); sr=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
res=[]
for s,e in isl:
    seg,_=m.transcribe(a[int(s*sr):int(e*sr)],language='ar',condition_on_previous_text=False,beam_size=5)
    t=' '.join(x.text.strip() for x in seg)
    res.append([round(s,2),round(e,2),t]); print(f'{s:7.2f}-{e:7.2f} | {t}',flush=True)
json.dump(res,open(out,'w'),ensure_ascii=False,indent=0)
