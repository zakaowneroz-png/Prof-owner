# SFX cue sheet from the same word-pinned events as comp/assets/edit.js (peaks land on t).
import json
W = json.load(open('work/words.json')); Wd = lambda i: W[i]['start']; VEND = 66.766
S = json.load(open('work/scenes.json'))
BEHIND = [4, 27, 34, 40, 49, 88, 95, 104, 115, 140, 149, 162]
PARTS = [Wd(51), Wd(66), Wd(84), Wd(86), Wd(121) + 0.1, Wd(125), Wd(133) + 0.05, Wd(134)]
cues = []
for k, (a, b) in enumerate(S):
    if k != 3: cues.append({"t": round(a, 3), "file": "sfx/whoosh_in.wav", "gain": -8})      # S3→S4 is one continuous block
    if k != 2: cues.append({"t": round(b, 3), "file": "sfx/whoosh_out.wav", "gain": -11})
cues += [{"t": round(Wd(i), 3), "file": "sfx/thud.wav", "gain": -9} for i in BEHIND]
cues += [{"t": round(t, 3), "file": "sfx/pop.wav", "gain": -15} for t in PARTS]
cues += [{"t": round(Wd(5), 3), "file": "sfx/scratch.wav", "gain": -10}, {"t": round(Wd(162), 3), "file": "sfx/pop.wav", "gain": -13},
         {"t": VEND + 0.05, "file": "sfx/bell.wav", "gain": -9}]
cues.sort(key=lambda c: c["t"]); json.dump(cues, open('audio/cues.json', 'w'), indent=0)
print(len(cues), 'cues')
