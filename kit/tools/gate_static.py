# Erase the mask over static wall objects that the person model mistakes for a person:
# the calligraphy frame (left of the head) and the shelf portrait (right). The head only reaches the
# frame's right border, so that border strip is left alone; a soft edge avoids a hard seam.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
ZONES = [(282, 172, 474, 508), (474, 172, 548, 288), (712, 96, 912, 302)]  # x0, y0, x1, y1 at 1080x1920
gate = np.ones((1920, 1080), np.float32)
for x0, y0, x1, y1 in ZONES: gate[y0:y1, x0:x1] = 0
gate = ndimage.gaussian_filter(gate, 4)
for w in sys.argv[1:]:
    for f in sorted(os.listdir(f"{w}/masks-clean")):
        m = np.array(Image.open(f"{w}/masks-clean/{f}").convert("L")).astype(np.float32) * gate
        Image.fromarray(m.clip(0, 255).astype(np.uint8)).save(f"{w}/masks-clean/{f}")
    print("gated", w)
