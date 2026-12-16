"""Optical-flow check of a preview: page speed must never dip during the cruise,
zoom must never turn into a zoom-in during the flight (0-8.2 s).
usage: python3 tools/flowcheck.py preview.mp4"""
import sys, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS)
prev = None; rows = []; n = 0
while True:
    ok, f = cap.read()
    if not ok or n / fps > 8.25: break
    g = cv2.cvtColor(cv2.resize(f, (720, 576)), cv2.COLOR_BGR2GRAY)
    if prev is not None:
        fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 4, 25, 3, 5, 1.2, 0)
        band = fl[230:346, 160:560]                       # sharp band around the frame centre
        vy = -np.median(band[..., 1]) * 2                  # px/frame at full res, content moves up = +
        ys = np.arange(150, 450); col = np.median(fl[150:450, 200:520, 1], axis=1)
        slope = np.polyfit(ys, col, 1)[0]                  # d(vy)/dy : >0 = expansion (zoom in)
        rows.append((n / fps, vy, slope))
    prev = g; n += 1
a = np.array(rows); t, v, s = a.T
cruise = (t > 1.7) & (t < 7.2)
vs = np.convolve(v, np.ones(3) / 3, 'same')
dips = [(round(t[i], 2), round(vs[i], 2)) for i in range(2, len(t) - 2) if cruise[i] and vs[i] < 0.95 * np.median(vs[cruise])]
print(f'cruise median {np.median(vs[cruise]):.2f} px/frame, min {vs[cruise].min():.2f}, max {vs[cruise].max():.2f}')
neg = [(round(t[i],2), round(v[i],2)) for i in range(len(t)) if t[i] > 0.5 and v[i] < 0]
print('speed reversals:', neg[:10] or 'none')
def spans(ts):
    out=[]
    for x in ts:
        if out and x-out[-1][1]<0.07: out[-1][1]=x
        else: out.append([x,x])
    return [f'{a:.2f}-{b:.2f}' for a,b in out]
print('cruise dips >5%:', spans([d[0] for d in dips]) or 'none')
print('zoom-in frames (expansion):', spans([t[i] for i in range(len(t)) if s[i] > 0.002]) or 'none')
for tt in [0.3, 0.9, 1.4, 1.6, 2.5, 4, 6, 7.3, 7.8, 8.1]:
    i = np.argmin(abs(t - tt)); print(f'  t={t[i]:.2f} speed={v[i]:.2f} px/f slope={s[i]:+.4f}')
