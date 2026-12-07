import sys, numpy as np, wave
from faster_whisper import WhisperModel
m=WhisperModel('large-v3',compute_type='int8',cpu_threads=4)
w=wave.open(sys.argv[1]); sr=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
P='بالدارجة المغربية: صاحبك، الصداقة، أرسطو، هيغل، كريستيفا، الغير، الهيمنة، الاعتراف، السيد والعبد.'
for r in sys.argv[2:]:
    s,e=map(float,r.split('-'))
    seg,_=m.transcribe(a[int(s*sr):int(e*sr)],language='ar',initial_prompt=P,word_timestamps=True,condition_on_previous_text=False)
    for x in seg: print(f'{s:6.1f}-{e:6.1f} |', ' '.join(f'{w.word.strip()}@{s+w.start:.2f}' for w in x.words),flush=True)
