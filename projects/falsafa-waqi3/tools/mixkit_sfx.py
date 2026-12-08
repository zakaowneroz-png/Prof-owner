# List Mixkit free sound effects for given category slugs. Usage: python3 mixkit_sfx.py out.json slug1 slug2 ...
import json, re, sys, urllib.request
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read().decode('utf-8', 'ignore')
out = {}
for slug in sys.argv[2:]:
    try: h = get(f'https://mixkit.co/free-sound-effects/{slug}/')
    except Exception as e: print('fail', slug, e); continue
    items = []
    for m in re.finditer(r'data-audio-player-item-id-value="(\d+)"', h):
        i = m.group(1); seg = h[m.end(): m.end() + 4000]
        t = re.search(r'item-grid-card__title[^>]*>\s*([^<]+?)\s*<', seg)
        d = re.search(r'data-test-id="duration">\s*([0-9:]+)', seg)
        items.append({'id': i, 'name': t.group(1) if t else '?', 'dur': d.group(1) if d else '?',
                      'url': f'https://assets.mixkit.co/active_storage/sfx/{i}/{i}-preview.mp3'})
    out[slug] = items; print(slug, len(items), ' | '.join(f"{x['id']}:{x['name'][:28]}({x['dur']})" for x in items[:12]))
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
