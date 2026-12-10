# Satellite base + projected district outline / city outline / landmarks, for boards.
import json,sys,math
sys.path.insert(0,'tools')
from stitch import stitch,px
def ring(geo):
    g=json.load(open(geo))['features'][0]['geometry']
    return g['coordinates'][0] if g['type']=='Polygon' else max((p[0] for p in g['coordinates']),key=len)
def make(name,geo,z,lat,lng,out,extra=()):
    W,H=1080,1920
    im,(x0,y0)=stitch(lat,lng,z,W*2,H*2,('sat',))  # render at z then downscale = z-1 look with crisp tiles
    im.convert('RGB').resize((W,H)).save(out,quality=88)
    P=lambda la,lo:((px(la,lo,z)[0]-x0)/2,(px(la,lo,z)[1]-y0)/2)
    res={}
    for gname,g in geo.items():
        pts=[P(la,lo) for lo,la in ring(g)]
        res[gname]='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+' Z'
    for k,(la,lo) in extra: res[k]=[round(v,1) for v in P(la,lo)]
    return res
if __name__=='__main__':
    r=make('mr',{'mr':'geo/moulay-rachid.json','casa':'geo/casablanca.json'},15,33.566,-7.545,'boards/img/mr.jpg',
      [('achraf',(33.564889,-7.544750)),('fac',(33.5659475,-7.5408662)),('harti',(33.5660914,-7.543212)),('falah',(33.5632396,-7.5479507)),('stade',(33.5659594,-7.5367992))])
    r2=make('casa',{'casa':'geo/casablanca.json','mr':'geo/moulay-rachid.json','so':'geo/sidi-othmane.json','sm':'geo/sidi-moumen.json'},12,33.565,-7.58,'boards/img/casa.jpg',[])
    json.dump({'mr':r,'casa':r2},open('boards/img/geo.json','w'))
    print({k:v for k,v in r.items() if isinstance(v,list)})
