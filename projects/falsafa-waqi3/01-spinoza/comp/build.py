# Writes index.html for video 1 from the shot list and the captions (times in the cut voice, seconds).
import json, re, html

SHOTS = [  # id, start, end
    ('s1', 0.00, 6.78), ('s2', 6.78, 10.42), ('s3', 10.42, 15.54), ('s4', 15.54, 17.32), ('s5', 17.32, 20.42),
    ('s6', 20.42, 27.54), ('s7', 27.54, 30.76), ('s8', 30.76, 34.42), ('s9', 34.42, 36.10), ('s10', 36.10, 38.10),
    ('s11', 38.10, 42.34), ('s12', 42.34, 46.56), ('s13', 46.56, 53.28), ('s14', 53.28, 59.10), ('s15', 59.10, 62.00),
    ('s16', 62.00, 67.06), ('s17', 67.06, 72.68), ('s18', 72.68, 80.18), ('s19', 80.18, 85.28), ('s20', 85.28, 90.64),
    ('s21', 90.64, 98.94), ('s22', 98.94, 104.96), ('s23', 104.96, 111.50), ('s24', 111.50, 112.84), ('s25', 112.84, 117.90),
    ('s26', 117.90, 121.40), ('s27', 121.40, 123.60)]
END = 123.60
BOTTOM = {'s18'}  # shots whose caption sits low (photo shots)

# (start, end, text, aside). *word* = yellow
CAPS = [
    (0.14, 2.64, 'فالمغرب، كاين واحد الورث ما كيتسجلش عند *العدول*', ''),
    (2.64, 6.78, 'وكيدوز من الأب للولد، وما كاين حتى واحد اللي كيوقّع عليه.', ''),
    (6.78, 10.42, 'ماشي دار، ولا أرض… ولكن هي *العصا*.', ''),
    (10.42, 15.54, 'تعرّف على عبد الإله: 38 عام، موظف، كيموت على *الأتاي* بالشيبة…', ''),
    (15.54, 17.32, '…*وكيسلخ* ولادو ومرتو.', ''),
    (17.32, 20.42, 'باش نفهمو عبد الإله، خاصنا نرجعو 30 عام *للور*.', ''),
    (20.42, 23.08, 'عبد الإله الصغير، ورقة النقط فيدو،', ''),
    (23.08, 26.10, 'وباه قدامو… والسمطة معلقة فالصالون', ''),
    (26.10, 27.54, 'بحال شي *لوحة فنية*.', ''),
    (27.54, 30.76, 'وباه كيقول ليه: «هادشي *لمصلحتك*»', ''),
    (30.76, 34.42, 'وعبد الإله… *ثيق* هضرة باه.', '(اللي ما عندوش ماستر فالتربية)'),
    (34.42, 36.10, 'نزربو شوية: *2024*.', ''),
    (36.10, 38.10, 'ولد عبد الإله جاب *7 على 20*.', ''),
    (38.10, 42.34, 'وهنا وقعات واحد الحاجة *غريبة*…', ''),
    (42.34, 46.56, 'وهو حتى هو غادي يورّث لولدو داكشي اللي ورث من عند باه… *العصا*.', ''),
    (46.56, 50.64, 'سولنا عبد الإله، وقلنا ليه: *علاش* كدير هكا؟', ''),
    (50.64, 53.28, 'قال لك: «أنا تربيت هكا، وخرجت *راجل*.»', ''),
    (53.28, 59.10, 'من بعد «غدا نبدا *نتريني*».', '(هادي، يا عزيزي المشاهد، أشهر جملة فالمغرب…)'),
    (59.10, 62.00, 'ولكن خلينا نسافرو لهولندا، فالقرن *17*…', ''),
    (62.00, 64.52, 'عند واحد الراجل كيصاوب *العدسات* ديال النظارات…', ''),
    (64.52, 67.06, 'هاديك هي خدمتو، وهاداكشي باش كيعيش.', ''),
    (67.06, 72.68, 'وفالليل كيكتب كتاب غادي *يقلب* الفلسفة من راسها لرجليها.', ''),
    (72.68, 74.66, 'سميتو *سبينوزا*.', ''),
    (74.66, 80.18, '«الناس كيحسبو راسهم أحرار، حيت واعيين بالأفعال ديالهم… وجاهلين *الأسباب* اللي كتحركهم.»', ''),
    (80.18, 85.28, 'يعني عبد الإله عارف شنو كيدير… ولكن ما عارفش *علاش*.', ''),
    (85.28, 90.64, 'بحال شي روبو خدام ببرمجة… البرمجة كتبها *باه* فـ1994.', ''),
    (91.74, 94.12, 'والحرية عند سبينوزا ماشي تدير اللي بغيتي…', ''),
    (94.12, 98.94, 'الحرية هي *تعرف* السبب اللي كيخليك تدير داك الحاجة اللي كتديرها دابا.', ''),
    (98.94, 104.58, 'والزوين؟ الراجل اللي كان كيصاوب النظارات، هو اللي عطانا *النظارات* باش نشوفو العالم.', ''),
    (104.96, 107.04, 'عبد الإله ما خاصوش يولي ملاك…', ''),
    (107.04, 111.50, 'خاصو غير يشوف السمطة اللي فالصالون، ويعرف *شكون* علقها.', ''),
    (111.50, 112.84, 'هادي هي *الحرية*.', ''),
]

def split(c):
    s, e, t, a = c
    if len(t) <= 46: return [c]
    # split at the punctuation nearest the middle
    mid = len(t) // 2
    cands = [m.end() for m in re.finditer(r'[،…:](\s)', t)]
    if not cands: cands = [m.start() for m in re.finditer(' ', t)]
    k = min(cands, key=lambda x: abs(x - mid))
    t1, t2 = t[:k].strip(), t[k:].strip()
    if t1.count('«') > t1.count('»'): t1 += '…»'; t2 = '«…' + t2
    m = s + (e - s) * len(t1) / (len(t1) + len(t2))
    return split((s, round(m, 2), t1, a)) + split((round(m, 2), e, t2, ''))

def fmt(t):
    t = html.escape(t)
    return re.sub(r'\*(.+?)\*', r'<span class="y">\1</span>', t)

def shot_of(t):
    for sid, a, b in SHOTS:
        if a <= t < b: return sid
    return 's27'

caps = [x for c in CAPS for x in split(c)]
cap_html = []
for i, (s, e, t, a) in enumerate(caps):
    pos = 'bot' if shot_of(s + 0.01) in BOTTOM else 'top'
    aside = f'<span class="as">{html.escape(a)}</span>' if a else ''
    cap_html.append(f'  <div id="c{i}" class="cap {pos} clip" data-start="{s:.2f}" data-duration="{e - s - 0.04:.2f}" data-track-index="3" style="z-index:30">{aside}<span class="t">{fmt(t)}</span></div>')

shot_html = []
for sid, a, b in SHOTS:
    inner = f'<svg id="{sid}svg" viewBox="0 0 1080 1920"></svg>'
    if sid == 's18':
        inner = ('<div class="ph"><img id="s18img" src="assets/img/spinoza-bw.jpg" alt=""/></div>'
                 '<div id="s18name" class="nm">باروخ سبينوزا · 1632–1677</div>')
    if sid == 's25':
        inner += ('<div id="s25card" class="lesson"><div class="chip">2 باك · مجزوءة الوضع البشري</div>'
                  '<div class="lt">درس <span class="y">الشخص</span></div><div class="ls">الشخص بين الضرورة والحرية</div></div>')
    if sid == 's26':
        inner += ('<div id="s26card" class="paper"><div class="pk">2 باك · مجزوءة الوضع البشري</div>'
                  '<div class="pt">درس <span class="y">الشخص</span></div>'
                  '<div class="pq">واش الإنسان حر،<br>ولا محكوم بأسباب ما كيعرفهاش؟</div>'
                  '<div class="pc">وانت، شنو ورثتي بلا ما توقّع؟<br>جاوب فالكومونتير</div></div>')
    if sid == 's27':
        inner += '<div id="s27sig" class="sig"><div class="sn">ZAKARIA FAYKHI</div><div class="sl"></div><div class="sh">@zakaria.faykhi</div></div>'
    shot_html.append(f'  <div id="{sid}" class="shot clip" data-start="{a:.2f}" data-duration="{b - a:.2f}" data-track-index="1" style="z-index:1">{inner}</div>')

SFX = [  # id, file, start, volume  (Mixkit free sound effects, see assets/audio/CREDITS.md)
    ('x1', 'sfx-stamp', 2.05, 0.7), ('x2', 'sfx-glint', 9.50, 0.45), ('x3', 'sfx-slide', 11.30, 0.5),
    ('x4', 'sfx-rewind', 17.30, 0.5), ('x5', 'sfx-whoosh', 23.05, 0.45), ('x6', 'sfx-glint', 26.55, 0.45),
    ('x7', 'sfx-fforward', 34.40, 0.5), ('x8', 'sfx-slide', 36.15, 0.5), ('x9', 'sfx-heartbeat', 45.95, 0.6),
    ('x10', 'sfx-page', 54.25, 0.5), ('x11', 'sfx-page', 55.65, 0.5), ('x12', 'sfx-page', 57.05, 0.5),
    ('x13', 'sfx-whoosh', 59.40, 0.4), ('x14', 'sfx-bigpage', 70.60, 0.6), ('x15', 'sfx-whoosh', 80.18, 0.4),
    ('x16', 'sfx-machine', 86.50, 0.45), ('x18', 'sfx-tone', 87.90, 0.4),
    ('x19', 'sfx-whoosh', 99.00, 0.45), ('x20', 'sfx-glint', 102.35, 0.35), ('x21', 'sfx-slide', 113.00, 0.45),
    ('x22', 'sfx-slide', 118.00, 0.45), ('x23', 'sfx-deepimpact', 121.45, 0.5)]
sfx_html = [f'  <audio id="{i}" class="clip" src="assets/audio/{f}.mp3" data-start="{s:.2f}" data-track-index="{6 + (n % 2)}" data-volume="{v}"></audio>' for n, (i, f, s, v) in enumerate(SFX)]

env = open('assets/env.json').read().strip()
tpl = open('index.tpl').read()
out = (tpl.replace('__END__', f'{END:.2f}').replace('__SHOTS__', '\n'.join(shot_html)).replace('__CAPS__', '\n'.join(cap_html))
          .replace('__SFX__', '\n'.join(sfx_html)).replace('__ENV__', env).replace('__SHOTLIST__', json.dumps(SHOTS))
          .replace('__CAPTIMES__', json.dumps([[round(s, 2), round(e, 2)] for s, e, _, _ in caps])))
open('index.html', 'w').write(out)
print(len(caps), 'captions,', len(SHOTS), 'shots')
