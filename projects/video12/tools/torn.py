# صور المرجع: أبيض وكحل + إطار ورق أبيض بحاشية مقطوعة. usage: python3 tools/torn.py in.jpg out.png W H [keepred]
import sys, random
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageEnhance
src, out, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); keep = len(sys.argv) > 5
im = ImageOps.fit(Image.open(src).convert('RGB'), (W, H), Image.LANCZOS)
g = ImageEnhance.Contrast(ImageOps.grayscale(im)).enhance(1.25).convert('RGB')
if keep:  # خلي غير الأحمر ديال القلم
    hsv = im.convert('HSV'); h, s, v = hsv.split()
    m = Image.eval(h, lambda x: 255 if (x < 12 or x > 240) else 0)
    m = Image.composite(m, Image.new('L', im.size, 0), Image.eval(s, lambda x: 255 if x > 110 else 0)).filter(ImageFilter.GaussianBlur(2))
    g = Image.composite(im, g, m)
P = 26; T = 14
def edge(w, h, seed):
    random.seed(seed); pts = []
    for x in range(0, w + 1, 9): pts.append((x, random.uniform(0, T)))
    for y in range(0, h + 1, 9): pts.append((w - random.uniform(0, T), y))
    for x in range(w, -1, -9): pts.append((x, h - random.uniform(0, T)))
    for y in range(h, -1, -9): pts.append((random.uniform(0, T), y))
    return pts
CW, CH = W + 2 * P, H + 2 * P
paper = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
m = Image.new('L', (CW, CH), 0); ImageDraw.Draw(m).polygon(edge(CW, CH, 3), fill=255)
paper.paste((245, 243, 238, 255), (0, 0), m)
pm = Image.new('L', (W, H), 0); ImageDraw.Draw(pm).polygon(edge(W, H, 9), fill=255)
paper.paste(g, (P, P), pm)
sh = Image.new('RGBA', (CW + 60, CH + 60), (0, 0, 0, 0)); sm = Image.new('L', sh.size, 0); sm.paste(m, (30, 42))
sh.putalpha(sm.filter(ImageFilter.GaussianBlur(14)).point(lambda a: a * 0.45))
sh.alpha_composite(paper, (30, 30)); sh.save(out)
