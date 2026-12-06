# Six cinematic looks as 33-point LUTs. usage: python3 make_lut_looks.py outdir
import sys, numpy as np
n = 33; g = np.linspace(0, 1, n); b, gg, r = np.meshgrid(g, g, g, indexing='ij')
Y0 = np.stack([r, gg, b], -1).reshape(-1, 3)
L = lambda v: (v * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
def look(wb, exp, sat, black, contrast, sh, mid, hi, shoulder=0.86, skin=0.0):
    x = Y0 ** 2.2 * np.array(wb) * exp; y = np.clip(x, 0, None) ** (1 / 2.2)
    l = L(y); y = l + (y - l) * sat
    s = lambda v: 3 * v**2 - 2 * v**3
    y = np.clip(y, 0, 1); y = (1 - contrast) * y + contrast * s(y)       # S-curve
    y = black + (shoulder - black) * y                                    # lifted blacks / rolled whites
    l = L(y); w_sh = np.clip(1 - l * 2.2, 0, 1); w_mid = np.exp(-((l - 0.45) / 0.22) ** 2); w_hi = np.clip(l * 2 - 1, 0, 1)
    y = y + w_sh * sh + w_mid * mid + w_hi * hi
    if skin:                                                              # push orange hues richer (skin)
        R, G, B = y[:, :1], y[:, 1:2], y[:, 2:]
        m = np.clip((R - B) * 3, 0, 1) * np.clip(1 - abs((G - B) / (R - B + 1e-4) - 0.55) * 2, 0, 1)
        y = y + m * skin * np.array([0.04, 0.01, -0.03])
    return np.clip(y, 0, 1)
LOOKS = {
 '1_amber_current': None,
 '2_kodak_film': dict(wb=[1.05, 1.0, 0.9], exp=0.9, sat=1.08, black=0.015, contrast=0.8, sh=[-0.03, 0.01, 0.035], mid=[0.03, 0.008, -0.03], hi=[0.035, 0.02, -0.035], shoulder=0.95, skin=1.5),
 '7_kodak_warm':  dict(wb=[1.13, 1.0, 0.8], exp=0.9, sat=1.05, black=0.018, contrast=0.8, sh=[-0.012, 0.01, 0.018], mid=[0.048, 0.016, -0.042], hi=[0.04, 0.025, -0.045], shoulder=0.95, skin=1.5),
 '3_teal_orange': dict(wb=[1.0, 1.0, 1.0], exp=0.9, sat=1.0, black=0.03, contrast=0.55, sh=[-0.08, 0.03, 0.09], mid=[0.06, 0.0, -0.06], hi=[0.04, 0.01, -0.04], shoulder=0.93, skin=2.5),
 '4_golden_honey': dict(wb=[1.28, 1.04, 0.62], exp=1.1, sat=0.95, black=0.07, contrast=0.2, sh=[0.05, 0.025, -0.02], mid=[0.06, 0.035, -0.05], hi=[0.04, 0.03, -0.02], shoulder=0.96),
 '5_bleach_drama': dict(wb=[1.02, 1.0, 0.94], exp=0.9, sat=0.32, black=0.02, contrast=0.95, sh=[0.0, 0.006, 0.015], mid=[0.02, 0.01, -0.01], hi=[0.015, 0.012, 0.005], shoulder=0.9),
 '6_vintage_faded': dict(wb=[1.12, 1.03, 0.82], exp=1.02, sat=0.6, black=0.14, contrast=0.15, sh=[-0.02, 0.04, 0.02], mid=[0.045, 0.025, -0.02], hi=[0.05, 0.035, 0.0], shoulder=0.86),
}
for k, p in LOOKS.items():
    if p is None: continue
    y = look(**p)
    with open(f'{sys.argv[1]}/{k}.cube', 'w') as f:
        f.write(f'TITLE "{k}"\nLUT_3D_SIZE 33\n'); [f.write(f'{v[0]:.6f} {v[1]:.6f} {v[2]:.6f}\n') for v in y]
