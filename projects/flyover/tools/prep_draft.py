"""Draft page from the 1x full-page capture: drop post row 2 (covered by Instagram's sticky
login bar), patch the 'show more' button, crop to content, cut layers with 28px padding."""
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); a = np.asarray(im).copy()
# patch 'Afficher plus' button (x 538..902, y 2132..2188) with the post background
a[2128:2192, 565:874] = a[2120:2121, 565:874].mean(axis=0, keepdims=True).astype(np.uint8)
a[2128:2192, 538:563] = 255; a[2128:2192, 877:904] = a[2124:2125, 877:904]
# drop row 2 (y 966..1381)
a = np.concatenate([a[:966], a[1381:]], axis=0)
X0, X1 = 213, 1227
a = a[:, X0:X1]; full = Image.fromarray(a); W, H = full.size
COLS = [253, 564, 876]; PW = 311; ROWS = [551, 966, 1381]; PH = 415  # rows after the drop
layers = []
def add(id, kind, box, mask=None, **kw):
    x, y, x2, y2 = box; layers.append(dict(id=id, kind=kind, x=x, y=y, w=x2-x, h=y2-y, **kw))
    piece = full.crop(box).convert('RGBA')
    if mask is not None: piece.putalpha(mask)
    pad = Image.new('RGBA', (piece.width+56, piece.height+56), (0,0,0,0)); pad.paste(piece, (28,28))
    pad.save(f'{out}/layers/{id}.png')
def circle(size, r):
    m = Image.new('L', (size*4, size*4), 0); d = ImageDraw.Draw(m); c = size*2
    d.ellipse((c-r*4, c-r*4, c+r*4, c+r*4), fill=255); return m.resize((size, size), Image.LANCZOS)
# avatar
cx, cy, r = 395-X0, 187, 84
add('avatar', 'avatar', (cx-r, cy-r, cx+r, cy+r), circle(2*r, r))
# highlights
for i, hx in enumerate([338, 470, 602, 734, 866, 998, 1130]):
    cx, cy, r = hx-X0, 380, 47
    add(f'chip{i}', 'chip', (cx-r, cy-r, cx+r, cy+r), circle(2*r, r))
for ri, ry in enumerate(ROWS):
    for ci, cxp in enumerate(COLS):
        add(f'post{ri}{ci}', 'post', (cxp-X0, ry, cxp-X0+PW, ry+PH))
# base page: hide layers (paint page white)
base = full.copy(); d = ImageDraw.Draw(base)
for l in layers:
    if l['kind'] == 'post': d.rectangle((l['x'], l['y'], l['x']+l['w']-1, l['y']+l['h']-1), fill=(255,255,255))
    else: d.ellipse((l['x']-1, l['y']-1, l['x']+l['w']+1, l['y']+l['h']+1), fill=(255,255,255))
base.save(f'{out}/page-base.png'); full.save(f'{out}/page-ref.png')
json.dump(dict(W=W, H=H, scale=1, layers=layers, user=dict(x=565-X0, y=98, w=130, h=24),
               dots=dict(x=740-X0, y=110), tabs_y=528, hero=dict(x=0, y=0, w=W, h=480),
               footer_y=1955-150), open(f'{out}/layout.json', 'w'), indent=1)
print(W, H, len(layers))
