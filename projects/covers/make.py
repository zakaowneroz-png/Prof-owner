# Generates branded reel covers (brand/frame.md) -> <slug>.html ; render with render.js
import json,sys
COVERS=[
 dict(slug="khitab-sahafi",face="face_sahafi.png",notes="notes_sahafi.png",tag="نموذج الجهوي",
      chips=["الجهوي 2024"],t1="الخطاب",t2="الصحفي",size=150,hook=["منهجية السؤال الأول","بلا ما تضيّع <span class=n>0.5</span>"],scrib="answer"),
 dict(slug="khitab-ishhari",face="face_ishhari.png",notes="notes_ishhari.png",tag="أنواع الخطاب",
      chips=["الجهوي"],t1="الخطاب",t2="الإشهاري",size=142,hook=["الدليل اللغوي والأيقوني","+ الأساليب ديال السؤال <span class=n>6</span>"],scrib="top"),
 dict(slug="adad",face="face_adad.png",notes="notes_adad.png",tag="المطابقة والمخالفة",
      chips=["الدرس اللغوي"],t1="",t2="العدد",size=230,hook=["متى نطابق ومتى نخالف؟","العدد والمعدود بلا غلط"],scrib="mid"),
 dict(slug="jihawi-25",face="face_jihawi.png",notes="notes_jihawi.png",tag="نفس المراقبة… نتيجة أخرى",
      subject="نصائح",chips=["الجهوي"],t1="نقطة",t2="الجهوي",size=150,ptop=-30,hook=["ما كتسواش غير <span class=n>25%</span>","كيفما كيسحاب ليك"],scrib="jihawi"),
 dict(slug="shakhs-hurriya",face="face_hurriya.png",notes="notes_hurriya.png",tag="سبينوزا vs سارتر",
      level="2ème BAC",subject="الفلسفة",chips=["الوضع البشري"],t1="واش نتا",t2="حُرّ؟",size=150,ptop=300,hook=["الشخص بين الضرورة والحرية","إلا خرج ليك السبع وهربتي…"],scrib="none"),
 dict(slug="tamyiz",face="face_tamyiz.png",notes="notes_tamyiz.png",tag="أنواع التمييز",
      chips=["الدرس اللغوي"],t1="",t2="التمييز",size=210,hook=["«عطيني كيلو…» كيلو ديال آش؟","تمييز الذات وتمييز النسبة"],scrib="mid"),
]
SCRIB={
 "answer":'<svg class="scrib" style="left:-6px;top:300px" width="570" height="130" viewBox="0 0 570 130"><path d="M30 70 C 40 20, 300 6, 520 22 C 575 28, 560 98, 440 112 C 300 126, 70 124, 26 92 C 6 76, 40 52, 96 46"/></svg>',
 "top":'<svg class="scrib" style="left:300px;top:40px" width="260" height="120" viewBox="0 0 260 120"><path d="M30 64 C 30 20, 200 10, 236 46 C 258 72, 210 104, 120 106 C 50 108, 14 86, 40 50"/></svg>',
 "jihawi":'<svg class="scrib" style="left:20px;top:60px" width="170" height="150" viewBox="0 0 170 150"><path d="M40 80 C 30 30, 140 20, 150 70 C 158 112, 90 132, 50 116 C 24 104, 30 70, 60 56"/></svg>',
 "none":'',
 "mid":'<svg class="scrib" style="left:40px;top:120px" width="470" height="170" viewBox="0 0 470 170"><path d="M30 92 C 34 30, 360 8, 440 60 C 476 90, 420 150, 250 154 C 110 158, 16 132, 26 88 C 32 64, 80 50, 130 46"/></svg>',
}
TPL=open("template.html").read()
for c in COVERS:
    chips=''.join(f'<div class="chip o d">{x.replace("2024","<bdi>2024</bdi>").replace(" ","&nbsp;")}</div>' for x in c["chips"])
    title=(f'{c["t1"]} ' if c["t1"] else '')+f'<span class="hl">{c["t2"]}</span>'
    h=TPL.replace("{{FACE}}","assets/"+c["face"]).replace("{{NOTES}}","assets/"+c["notes"]).replace("{{TAG}}",c["tag"])\
      .replace("{{CHIPS}}",chips).replace("{{PTOP}}",str(c.get("ptop",500))).replace("{{LEVEL}}",c.get("level","1ère BAC")).replace("{{SUBJECT}}",c.get("subject","اللغة العربية")).replace("{{TITLE}}",title).replace("{{SIZE}}",str(c["size"]))\
      .replace("{{HOOK}}","<br>".join(c["hook"])).replace("{{SCRIB}}",SCRIB[c["scrib"]])
    open(c["slug"]+".html","w").write(h)
    print(c["slug"])
