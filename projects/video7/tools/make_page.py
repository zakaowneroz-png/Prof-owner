# كيوجد صفحة الإخراج (page/index.html) من tools/page_data.json
import json, html
D = json.load(open('tools/page_data.json'))
TAKES = [
  ["k1","«تلاتة ديال الأنواع ديال الصداقة»","المحاولة 2 من 2 (الأولى ما كملاتش)"],
  ["k2","«هادو بجوج ما كيدوموش»","المحاولة 3 من 3"],
  ["k3","«ماشي ديما صداقة وحب وفضيلة»","المحاولة 2 من 2"],
  ["k4","«الصراع على الهيمنة ونزع الاعتراف»","المحاولة 2 من 2"],
  ["k5","كريستيفا «ما خصناش نشوفو الآخر غريب»","المحاولة 3 من 3 (الكاملة)"],
  ["k6","«حنا غرابة على راسنا»","المحاولة 2 من 2"],
  ["k7","الدعوة «إلا عندك شي صاحب…»","المحاولة 2 من 2"],
]
data = json.dumps({"s": D, "k": TAKES}, ensure_ascii=False).replace("<", "\\u003c")
page = open('tools/page_template.html').read().replace("__DATA__", data)
open('page/index.html', 'w').write(page); print('page/index.html', len(page))
