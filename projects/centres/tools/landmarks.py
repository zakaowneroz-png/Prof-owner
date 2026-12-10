import json,urllib.request,urllib.parse,math,sys
C=json.load(open('centres.json'))
def q(lat,lng,r):
    s=f'''[out:json][timeout:60];(
 nwr(around:{r},{lat},{lng})[name][amenity~"^(place_of_worship|university|college|school|hospital|clinic|marketplace|townhall|police|post_office|cinema|bank)$"];
 nwr(around:{r},{lat},{lng})[name][shop~"^(mall|supermarket)$"];
 nwr(around:{r},{lat},{lng})[name][leisure~"^(stadium|park|sports_centre|pitch)$"];
 nwr(around:{r},{lat},{lng})[name][railway~"^(station|tram_stop|halt)$"];
 nwr(around:{r},{lat},{lng})[name][highway~"^(bus_stop)$"][public_transport];
 nwr(around:{r},{lat},{lng})[name][junction=roundabout];
 way(around:{r//2},{lat},{lng})[name][highway~"^(primary|secondary|trunk|motorway)$"];
);out center tags;'''
    import time
    for i in range(6):
        url=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'][i%3]
        try:
            req=urllib.request.Request(url,data=urllib.parse.urlencode({'data':s}).encode(),headers={'User-Agent':'promo-map/1.0'})
            return json.load(urllib.request.urlopen(req,timeout=90))['elements']
        except Exception as e: print('retry',url,e,file=sys.stderr); time.sleep(4)
    raise SystemExit('overpass failed')
out={}
for c in C:
    els=q(c['lat'],c['lng'],900); seen={}; 
    for e in els:
        la=e.get('lat') or e.get('center',{}).get('lat'); lo=e.get('lon') or e.get('center',{}).get('lon')
        t=e['tags']; n=t.get('name:fr') or t.get('name'); kind=t.get('amenity') or t.get('shop') or t.get('leisure') or t.get('railway') or t.get('highway') or t.get('junction')
        d=round(math.hypot((la-c['lat'])*111000,(lo-c['lng'])*111000*math.cos(math.radians(la))))
        if n not in seen or seen[n][1]>d: seen[n]=(kind,d,la,lo,t.get('name'))
    out[c['id']]=sorted([{'name':k,'kind':v[0],'m':v[1],'lat':v[2],'lng':v[3],'orig':v[4]} for k,v in seen.items()],key=lambda x:x['m'])
    print('==',c['id'],c['name']); [print(f"  {x['m']:4}m {x['kind']:16} {x['name']}") for x in out[c['id']][:40]]
json.dump(out,open('geo/landmarks.json','w'),ensure_ascii=False,indent=1)
