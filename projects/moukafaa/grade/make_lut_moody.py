# "Moody amber" grade after the reference thumbnail: darker, warm amber mids, creamy highlights,
# brown lifted blacks, low saturation.  usage: python3 make_lut_moody.py out.cube
import sys, numpy as np
n = 33; g = np.linspace(0, 1, n)
b, gg, r = np.meshgrid(g, g, g, indexing='ij')
y = np.stack([r, gg, b], -1).reshape(-1, 3)
x = y ** 2.2 * np.array([1.22, 0.97, 0.66]) * 0.88        # warm WB, slightly darker
y = np.clip(x, 0, None) ** (1 / 2.2)
L = lambda v: (v * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
l = L(y); y = l + (y - l) * 0.78                           # muted colour
tone = lambda v: 0.055 + 0.86 * (1 - np.exp(-2.6 * v)) / (1 - np.exp(-2.6)) * 0.35 + 0.86 * (3 * v**2 - 2 * v**3) * 0.65
y = tone(np.clip(y, 0, 1))
l = L(y); sh = np.clip(1 - l * 2.2, 0, 1); mid = np.exp(-((l - 0.45) / 0.22) ** 2); hi = np.clip(l * 2 - 1, 0, 1)
y = y + sh * [0.035, 0.018, -0.005] + mid * [0.06, 0.022, -0.05] + hi * [0.02, 0.012, -0.03]
y = np.clip(y, 0, 1)
with open(sys.argv[1], 'w') as f:
    f.write('TITLE "moukafaa moody amber"\nLUT_3D_SIZE 33\n'); [f.write(f'{v[0]:.6f} {v[1]:.6f} {v[2]:.6f}\n') for v in y]
