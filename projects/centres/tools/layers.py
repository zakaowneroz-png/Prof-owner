# Builds the map layers (Esri World Imagery) and geo data in one world space: Web-Mercator pixels at zoom 13 (W13).
import json,sys,os,math
sys.path.insert(0,'tools')
from stitch import stitch,px
OUT='comp/assets/map'
O=(1004000,840000)
def W(la,lo):
    x,y=px(la,lo,13); return (x-O[0],y-O[1])
def layer(name,la,lo,z,w,h,q=86):
    f=f'{OUT}/{name}.jpg'
    im,(x0,y0)=stitch(la,lo,z,w,h,('sat',))
    if not os.path.exists(f): im.convert('RGB').save(f,quality=q,progressive=True)
    k=2**(13-z)
    return {'src':f'assets/map/{name}.jpg','x':x0*k-O[0],'y':y0*k-O[1],'w':w*k,'h':h*k}
C={c['id']:c for c in json.load(open('centres.json'))}
L=[layer('A-z12',33.56,-7.56,12,4096,4096),layer('B-z14',33.575,-7.545,14,4096,4096)]
L.append(layer('C-west-z16',33.566,-7.556,16,3072,3072))
L.append(layer('C-east-z16',33.593,-7.505,16,3072,3072))
for k in C: L.append(layer(f'D-{k}-z18',C[k]['lat'],C[k]['lng'],18,2048,2048))
def ring(f):
    g=json.load(open(f))['features'][0]['geometry']
    r=g['coordinates'][0] if g['type']=='Polygon' else max((p[0] for p in g['coordinates']),key=len)
    return 'M'+' L'.join('%.1f %.1f'%W(la,lo) for lo,la in r)+' Z'
D={k:ring(f'geo/{k}.json') for k in ['casablanca','moulay-rachid','sidi-othmane','sidi-moumen','anassi']}
LM={
 'sc-othmane':[('road','Av. Anoual',None,'1 min'),('tram','Tram · Nil',(33.5665552,-7.564823),'2 min'),('cafe','Café Al Hawzia',(33.563515,-7.5699404),'7 min')],
 'achraf':[('road','Bd Driss El Harti',None,'1 min'),('tram',"Tram · Faculté Ben M'Sik",(33.5660893,-7.5430586),'3 min'),('uni',"Faculté des Sciences Ben M'Sik",(33.5659475,-7.5408662),'5 min')],
 'sc-moumen':[('road','Autoroute urbaine',None,'2 min'),('mall','Al Jawhara',(33.5925249,-7.5187515),'2 min'),('shop','Atacadão',(33.5960324,-7.5225868),'5 min')],
 'top':[('road','Bd Omar Ibn Al Khattab',None,'5 min'),('mosque','Mosquée Allal El Fassi',(33.5924809,-7.4956062),'7 min'),('school','Lycée Moulay Youssef',(33.5981552,-7.4896262),'8 min')],
}
cent={k:{'name':c['name'],'area':c['area'],'w':W(c['lat'],c['lng']),'lm':[{'icon':i,'name':n,'w':(W(*p) if p else None),'walk':m} for i,n,p,m in LM[k]]} for k,c in C.items()}
json.dump({'layers':L,'districts':D,'centres':cent},open('comp/assets/geo.js'.replace('.js','.json'),'w'))
open('comp/assets/geo.js','w').write('window.GEO='+json.dumps({'layers':L,'districts':D,'centres':cent})+';')
print(json.dumps({k:[round(v) for v in c['w']] for k,c in cent.items()}))
for l in L: print(l['src'],round(l['x']),round(l['y']),round(l['w']),round(l['h']))
