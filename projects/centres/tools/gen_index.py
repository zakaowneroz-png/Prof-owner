import json
G=json.load(open('comp/assets/geo.json'))
C=G['centres']; ORDER=["sc-othmane","achraf","sc-moumen","top"]
Z={'A-z12':(-99,15.6),'B-z14':(12.3,16.9),'C-west-z16':(14.2,99),'C-east-z16':(14.2,99)}
lay=''
for l in G['layers']:
    n=l['src'].split('/')[-1][:-4]; zmin,zmax=Z.get(n,(15.9,99))
    lay+=f'<img class="lyr" id="ly-{n}" src="{l["src"]}" data-zmin="{zmin}" data-zmax="{zmax}" data-x="{l["x"]:.3f}" data-y="{l["y"]:.3f}" data-w="{l["w"]:.3f}" data-h="{l["h"]:.3f}" alt="">\n'
regs={'casa':'casablanca','so':'sidi-othmane','mr':'moulay-rachid','sm':'sidi-moumen','an':'anassi'}
svg=''
for k,d in regs.items():
    p=G['districts'][d]
    svg+=f'<path id="sh-{k}" class="shade" d="M-30000 -30000 H30000 V30000 H-30000 Z {p}" fill-rule="evenodd"/>\n'
for k,d in regs.items():
    svg+=f'<path id="ol-{k}" class="outline" d="{G["districts"][d]}"/>\n'
COL={'sc-othmane':'#E6B840','achraf':'#F7CE76','sc-moumen':'#E6B840','top':'#E07020'}
pts=''; rings=''
for k in ORDER:
    x,y=C[k]['w']; pts+=f'<div class="pt" data-k="c-{k}" data-x="{x:.3f}" data-y="{y:.3f}"></div>\n'
    rings+=f'<circle id="rg-{k}" class="ring" cx="{x:.3f}" cy="{y:.3f}" r="1" stroke="{COL[k]}"/>\n'
    for j,m in enumerate(C[k]['lm']):
        if m['w']: pts+=f'<div class="pt" data-k="l-{k}-{j}" data-x="{m["w"][0]:.3f}" data-y="{m["w"][1]:.3f}"></div>\n'
ICON={
 'road':('#55524c','<path d="M9 2h2l-1 20H6zm4 0h2l3 20h-4zM11.4 6h1.2v3h-1.2zm0 5h1.2v3h-1.2zm0 5h1.2v3h-1.2z"/>'),
 'tram':('#0F8A5F','<path d="M8 2h8v2h-3v2h3a3 3 0 0 1 3 3v8a3 3 0 0 1-2 2.8L18 22h-2l-1.5-2h-5L8 22H6l1-2.2A3 3 0 0 1 5 17V9a3 3 0 0 1 3-3h3V4H8zm0 6a1 1 0 0 0-1 1v4h10V9a1 1 0 0 0-1-1zm0 8.5a1.2 1.2 0 1 0 0 .01zm8 0a1.2 1.2 0 1 0 0 .01z"/>'),
 'uni':('#1E4FC2','<path d="M12 3 1 9l11 6 9-4.9V17h2V9z"/><path d="M5 13.2v3.6L12 21l7-4.2v-3.6L12 17z"/>'),
 'cafe':('#8A5A2B','<path d="M4 8h13v5a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6zm13 1h1.5a2.5 2.5 0 0 1 0 5H17v-2h1.5a.5.5 0 0 0 0-1H17zM3 20h16v2H3zM8 2h1.6v4H8zm3.2 0h1.6v4h-1.6z"/>'),
 'mall':('#B8336A','<path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.2A2.8 2.8 0 1 0 12 11.8 2.8 2.8 0 0 0 12 6.2z"/>'),
 'shop':('#E1251B','<path d="M3 3h2.4l.6 3H21l-2 8H7.6l.4 2H19v2H6.4L4 5H3zm5 17a1.6 1.6 0 1 1 0 .01zm9 0a1.6 1.6 0 1 1 0 .01z"/>'),
 'mosque':('#0F6E4F','<path d="M12 2c1.8 2 4.5 3.3 4.5 6.5H7.5C7.5 5.3 10.2 4 12 2zM6 10h12v12h-4v-5a2 2 0 0 0-4 0v5H6zM2 8h2v14H2zm18 0h2v14h-2z"/>'),
 'school':('#1E4FC2','<path d="M12 2 2 7l10 5 8-4v6h2V7zM5 11v5l7 4 7-4v-5l-7 3.5z"/>'),
}
lm=''
for k in ORDER:
    for j,m in enumerate(C[k]['lm']):
        col,path=ICON[m['icon']]
        lm+=f'<div class="stem" id="st-{k}-{j}"></div><div class="ldot" id="dt-{k}-{j}"></div><div class="pill" id="lm-{k}-{j}"><span class="ic" style="background:{col}"><svg viewBox="0 0 24 24" fill="#fff">{path}</svg></span><span class="ln">{m["name"]}</span><span class="walk">{m["walk"]}</span></div>\n'
CARD={'sc-othmane':'<img src="assets/img/sc-logo.png" style="width:120px"><div><b>Super Cours</b><i>Sidi Othmane</i></div>',
      'achraf':'<img src="assets/img/achraf-logo.jpg" style="width:300px;border-radius:14px">',
      'sc-moumen':'<img src="assets/img/sc-logo.png" style="width:120px"><div><b>Super Cours</b><i>Sidi Moumen</i></div>',
      'top':'<div style="text-align:center"><img src="assets/img/top-logo.jpg" style="width:300px"><i>Anassi</i></div>'}
fx=''
for k in ORDER:
    fx+=f'<div class="beam" id="bm-{k}" style="background:linear-gradient({COL[k]}00,{COL[k]});box-shadow:0 0 22px {COL[k]}aa"></div>\n<div class="lcard" id="cd-{k}">{CARD[k]}</div>\n'
SUBJ={'sc-othmane':[('1ère Bac','Arabe'),('2ème Bac','Philosophie'),('3ème AC','Arabe')],
      'achraf':[('1ère Bac','Arabe'),('2ème Bac','Philosophie')],
      'sc-moumen':[('1ère Bac','Arabe'),('2ème Bac','Philosophie'),('3ème AC','Arabe')],
      'top':[(None,'Éducation islamique'),('3ème AC','Arabe')]}
AREA={'sc-othmane':'Sidi Othmane','achraf':'Moulay Rachid','sc-moumen':'Sidi Moumen','top':'Anassi'}
CTN={'sc-othmane':'Super Cours','achraf':'Achraf Academy','sc-moumen':'Super Cours','top':'Top Cours'}
T={'sc-othmane':(11.4,14.75),'achraf':(20.0,23.35),'sc-moumen':(28.8,32.15),'top':(36.6,39.95)}
def subj(k): return '<div class="subj">'+''.join(f'<div>{f"<em>{a}</em>" if a else ""}<span>{b}</span></div>' for a,b in SUBJ[k])+'</div>'
def flogo(k): return f'<div class="flogo">{CARD[k]}</div>'
grad='<div class="fgrad"></div>'
ft=''
s,e=T['sc-othmane']; ft+=f'<div class="foot" id="ft-sc-othmane"><video id="v-so" class="clip kb" src="assets/media/so.mp4" data-start="{s}" data-duration="{e-s:.2f}" data-track-index="2" muted playsinline></video>{grad}{flogo("sc-othmane")}{subj("sc-othmane")}</div>\n'
ft+=f'<div class="foot" id="ft-achraf"><img class="bgimg" src="assets/img/achraf-bg.jpg" alt=""><div class="photo kb"><img src="assets/img/achraf-facade.jpg" alt=""></div>{grad}{flogo("achraf")}{subj("achraf")}</div>\n'
s,e=T['sc-moumen']; ft+=f'<div class="foot" id="ft-sc-moumen"><video id="v-sm" class="clip kb" src="assets/media/sm.mp4" data-start="{s}" data-duration="{e-s:.2f}" data-track-index="3" muted playsinline></video>{grad}{flogo("sc-moumen")}{subj("sc-moumen")}</div>\n'
ft+=f'<div class="foot" id="ft-top"><img class="bgimg kb" src="assets/img/top-z19.jpg" alt=""><div class="tpin"><div class="tring"></div><div class="tbeam"></div></div>{grad}{flogo("top")}{subj("top")}<div class="credit2">Imagery © Esri, Maxar</div></div>\n'
ct=''.join(f'<div class="ctitle" id="ct-{k}"><div class="crumb">Casablanca › {AREA[k]}</div><div class="big">{CTN[k]}</div></div>\n' for k in ORDER)
rt=''.join(f'<div class="rtitle" id="rt-{k}"><div class="crumb">{c}</div><div class="big">{n}</div></div>\n' for k,c,n in [('casa','Maroc ›','Casablanca'),('so','Casablanca ›','Sidi Othmane'),('mr','Casablanca ›','Moulay Rachid'),('sm','Casablanca ›','Sidi Moumen'),('an','Casablanca ›','Anassi')])
html=open('tools/index.tpl.html').read()
for a,b in [('{{LAYERS}}',lay),('{{SVG}}','<g id="gw">'+svg+rings+'</g>'),('{{PTS}}',pts),('{{FX}}',fx),('{{LM}}',lm),('{{FOOT}}',ft),('{{CT}}',ct),('{{RT}}',rt)]: html=html.replace(a,b)
open('comp/index.html','w').write(html)
print('ok',len(html))
