# Short punchy captions (≤3 words, 2/1 lines) on footage only; accent words big + yellow; scene windows have no captions.
import json, re, sys
W = json.load(open('work/words.json')); SC = json.load(open('work/scenes.json'))
ACCENT = {4, 14, 15, 21, 27, 28, 34, 35, 41, 49, 50, 72, 73, 88, 95, 96, 104, 116, 134, 141, 149, 154, 162, 169, 170}
REPLACE = {162: 'Abonne-toi'}
# words already shown big behind the teacher are not repeated on the chest (user note)
BEHIND_WORDS = {4, 27, 28, 34, 35, 40, 41, 49, 50, 88, 95, 96, 104, 115, 116, 140, 141, 149, 162}
inscene = lambda t: any(a - 0.05 <= t < b for a, b in SC)
clean = lambda s: re.sub(r'[،.؟:]$', '', s)
caps, cur = [], []
def flush():
    global cur
    if not cur: return
    n = len(cur); l1, l2 = (cur[:2], cur[2:]) if n == 3 else (cur, [])
    wd = lambda j: ('*' if j in ACCENT else '') + REPLACE.get(j, clean(W[j]['w']))
    caps.append({'l1': [wd(j) for j in l1], 't1': [W[j]['start'] for j in l1], 'l2': [wd(j) for j in l2], 't2': [W[j]['start'] for j in l2],
                 'out': round(W[cur[-1]]['end'] + 0.25, 3)})
    cur = []
for i, w in enumerate(W):
    if inscene(w['start']): flush(); continue
    if i in BEHIND_WORDS:
        if re.search(r'[،.؟:]$', w['w']): flush()
        continue
    cur.append(i)
    if re.search(r'[،.؟:]$', w['w']) or len(cur) == 3 or i in ACCENT and len(cur) >= 2: flush()
flush()
open('comp/assets/captions.js', 'w').write('window.CAPTIONS = ' + json.dumps(caps, ensure_ascii=False) + ';\n')
open('comp/assets/words.js', 'w').write('window.WORDS = ' + json.dumps([w['start'] for w in W]) + ';\n')
print(len(caps), 'captions')
