# Stitch Esri World Imagery tiles into one image centred on (lat,lng). Imagery: Esri, Maxar, Earthstar Geographics.
import math, os, sys, json, urllib.request, io
from PIL import Image
CACHE=os.path.join(os.path.dirname(__file__),'..','tiles')
URL={'sat':'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
     'lbl':'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
     'road':'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}'}
def px(lat,lng,z):
    s=256*2**z; x=(lng+180)/360*s
    y=(1-math.log(math.tan(math.radians(lat))+1/math.cos(math.radians(lat)))/math.pi)/2*s
    return x,y
def tile(kind,z,x,y):
    f=os.path.join(CACHE,f'{kind}-{z}-{x}-{y}.png')
    if not os.path.exists(f):
        req=urllib.request.Request(URL[kind].format(z=z,x=x,y=y),headers={'User-Agent':'promo-map/1.0'})
        Image.open(io.BytesIO(urllib.request.urlopen(req,timeout=30).read())).convert('RGBA').save(f)
    return Image.open(f)
def stitch(lat,lng,z,w,h,kinds=('sat',)):
    cx,cy=px(lat,lng,z); x0,y0=cx-w/2,cy-h/2
    out=Image.new('RGBA',(w,h))
    for k in kinds:
        for tx in range(int(x0//256),int((x0+w)//256)+1):
            for ty in range(int(y0//256),int((y0+h)//256)+1):
                out.alpha_composite(tile(k,z,tx,ty),(int(tx*256-x0),int(ty*256-y0))) if False else out.paste(tile(k,z,tx,ty),(int(tx*256-x0),int(ty*256-y0)),tile(k,z,tx,ty))
    return out,(x0,y0)
if __name__=='__main__':
    lat,lng,z,w,h,o=float(sys.argv[1]),float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
    kinds=tuple(sys.argv[7].split(',')) if len(sys.argv)>7 else ('sat',)
    im,(x0,y0)=stitch(lat,lng,z,w,h,kinds); im.convert('RGB').save(o,quality=90)
    pts=json.load(open(os.path.join(os.path.dirname(__file__),'..','centres.json')))
    print(json.dumps({c['id']:[round(px(c['lat'],c['lng'],z)[0]-x0),round(px(c['lat'],c['lng'],z)[1]-y0)] for c in pts}))
