"""Long page (11 post rows): header + rows 1,3,4 from the sharp 1x desktop capture,
rows 2 and 5-11 from the user's phone screenshot upscaled x2 (Lanczos + light sharpen).
usage: python3 tools/prep_long.py capture_1x.png phone_shot.jpg assets/"""
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
cap_p, shot_p, out = sys.argv[1:4]
cap = np.asarray(Image.open(cap_p).convert('RGB')).copy()
cap[2128:2192, 565:874] = cap[2120:2121, 565:874].mean(axis=0, keepdims=True).astype(np.uint8)   # 'show more' button
cap[2128:2192, 538:563] = 255; cap[2128:2192, 877:904] = cap[2124:2125, 877:904]
shot = Image.open(shot_p).convert('RGB')
COLS = [253, 564, 876]; PW, PH = 311, 415
CAP_ROW = {0: 551, 2: 1381, 3: 1796}                # sharp rows in the capture (row 1 is under IG's login bar)
SX0, SY0, SW, SH = 92.0, 217.0, 156.33, 209.0       # phone screenshot grid
NROWS = 11; X0, X1 = 213, 1227
H = 551 + NROWS * PH + 158
page = np.full((H, 1440, 3), 255, np.uint8)
page[:551] = cap[:551]
src = {}
for k in range(NROWS):
    y = 551 + k * PH
    if k in CAP_ROW:
        page[y:y + PH] = cap[CAP_ROW[k]:CAP_ROW[k] + PH]; src[k] = 'capture'
    else:
        for c in range(3):
            box = (round(SX0 + c * SW) + 1, round(SY0 + k * SH) + 1, round(SX0 + (c + 1) * SW) - 1, round(SY0 + (k + 1) * SH) - 1)
            t = shot.crop(box).resize((PW, PH - 1), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
            page[y:y + PH - 1, COLS[c]:COLS[c] + PW] = np.asarray(t)
        src[k] = 'phone x2'
page[551 + NROWS * PH:] = cap[2212:2370]
full = Image.fromarray(page[:, X0:X1]); W = full.width
layers = []
def add(id, kind, box, mask=None, **kw):
    x, y, x2, y2 = box; layers.append(dict(id=id, kind=kind, x=x, y=y, w=x2 - x, h=y2 - y, **kw))
    piece = full.crop(box).convert('RGBA')
    if mask is not None: piece.putalpha(mask)
    pad = Image.new('RGBA', (piece.width + 56, piece.height + 56), (0, 0, 0, 0)); pad.paste(piece, (28, 28))
    pad.save(f'{out}/layers/{id}.png')
def circle(size, r):
    m = Image.new('L', (size * 4, size * 4), 0); d = ImageDraw.Draw(m); c = size * 2
    d.ellipse((c - r * 4, c - r * 4, c + r * 4, c + r * 4), fill=255); return m.resize((size, size), Image.LANCZOS)
add('avatar', 'avatar', (395 - X0 - 84, 187 - 84, 395 - X0 + 84, 187 + 84), circle(168, 84))
for i, hx in enumerate([338, 470, 602, 734, 866, 998, 1130]):
    add(f'chip{i}', 'chip', (hx - X0 - 47, 380 - 47, hx - X0 + 47, 380 + 47), circle(94, 47))
TESTI = (7, 2)
for k in range(NROWS):
    for c in range(3):
        x = COLS[c] - X0; y = 551 + k * PH
        add(f'post_{k}_{c}', 'post', (x, y, x + PW, y + PH), r=k, c=c, testimonial=(k, c) == TESTI)
base = full.copy(); d = ImageDraw.Draw(base)
for l in layers:
    if l['kind'] == 'post': d.rectangle((l['x'], l['y'], l['x'] + l['w'] - 1, l['y'] + l['h'] - 1), fill=(255, 255, 255))
    else: d.ellipse((l['x'] - 1, l['y'] - 1, l['x'] + l['w'] + 1, l['y'] + l['h'] + 1), fill=(255, 255, 255))
base.save(f'{out}/page-base.png'); full.save(f'{out}/page-ref.png')
json.dump(dict(W=W, H=H, layers=layers, rows_source=src, hero=dict(y0=58, y1=470),
               footer_y=551 + NROWS * PH + 29), open(f'{out}/layout.json', 'w'), indent=1)
print(W, H, len(layers), src)
