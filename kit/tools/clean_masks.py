# Keep only the subject in each rembg mask.
# 1) drop the desk (y > 1290), 2) binary opening (erode 9 px) breaks thin bridges to the shelf
#    portrait / wall frames, 3) keep the largest blob, 4) grow it back and use it as a gate on the soft mask.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    m = np.array(Image.open(os.path.join(src, f)).convert("L"))
    m[1290:, :] = 0
    core = ndimage.binary_erosion(m > 110, iterations=9)
    lab, n = ndimage.label(core)
    if n:
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        gate = ndimage.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=14)
        m = np.where(gate, m, 0).astype(np.uint8)
    Image.fromarray(m).save(os.path.join(dst, f))
print("cleaned", src)
