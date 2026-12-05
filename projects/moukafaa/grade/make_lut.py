# Warm cinematic grade as a 33-point 3D LUT.  usage: python3 make_lut.py out.cube
import sys, numpy as np
n = 33; g = np.linspace(0, 1, n)
b, gg, r = np.meshgrid(g, g, g, indexing='ij')          # .cube order: red fastest
rgb = np.stack([r, gg, b], -1).reshape(-1, 3)
x = rgb ** 2.2                                           # to ~linear
x = x * np.array([1.13, 1.0, 0.74])                      # warm white balance, kills fluorescent cast
x = x * np.array([1.0, 0.985, 1.0])                      # slight green removal
y = x ** (1 / 2.2)
lum = (y * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
# filmic tone: lifted blacks, soft shoulder
t = lambda v: 0.05 + 0.90 * (3 * v ** 2 - 2 * v ** 3) * 0.8 + 0.90 * v * 0.2
y2 = t(np.clip(y, 0, 1))
l2 = (y2 * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
# split tone: amber shadows, golden highlights
sh = np.clip(1 - l2 * 2, 0, 1); hi = np.clip(l2 * 2 - 1, 0, 1)
y2 = y2 + sh * np.array([0.05, 0.02, -0.035]) + hi * np.array([0.045, 0.025, -0.05])
# saturation 0.88, then skin-ish oranges kept
l3 = (y2 * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
y2 = l3 + (y2 - l3) * 0.88
y2 = np.clip(y2, 0, 1)
with open(sys.argv[1], 'w') as f:
    f.write('TITLE "moukafaa warm cinematic"\nLUT_3D_SIZE 33\n')
    for v in y2: f.write(f'{v[0]:.6f} {v[1]:.6f} {v[2]:.6f}\n')
