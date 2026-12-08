# Search Mixkit (free stock video, real footage) and list candidates.
# Usage: python3 mixkit_search.py out.json "query one" "query two" ...
import json, re, sys, urllib.request, urllib.parse
def get(url):
    r = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(r, timeout=30).read().decode('utf-8', 'ignore')
out = {}
for q in sys.argv[2:]:
    items, seen = [], set()
    for url in ['https://mixkit.co/free-stock-video/discover/' + urllib.parse.quote(q.replace(' ', '-')) + '/']:
        try: h = get(url)
        except Exception: continue
        for slug, vid in re.findall(r'/free-stock-video/([a-z0-9-]+?)-(\d{3,6})/', h):
            if vid in seen: continue
            seen.add(vid)
            items.append({'id': vid, 'name': slug.replace('-', ' '),
                          'thumb': f'https://assets.mixkit.co/videos/{vid}/{vid}-thumb-360-0.jpg',
                          'mp4': f'https://assets.mixkit.co/videos/{vid}/{vid}-720.mp4',
                          'page': f'https://mixkit.co/free-stock-video/{slug}-{vid}/'})
    out[q] = items; print(q, len(items))
# drop items that appear on most pages (site navigation, not results)
from collections import Counter
cnt = Counter(i['id'] for v in out.values() for i in v)
lim = max(3, len(out)//2)
out = {q: [i for i in v if cnt[i['id']] < lim] for q, v in out.items()}
for q, v in out.items(): print(q, len(v))
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
