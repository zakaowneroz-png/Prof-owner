# Render one montage option from a JSON edit list.
# usage: python3 render_cut.py edit.json raw_dir audio.wav grade.txt out.mp4
# edit.json: {"a0": audio start, "dur": seconds, "shots": [
#   {"at": t_out, "dur": d, "src": "IMG_1589.MOV", "in": t_src, "speed": 0.5,
#    "z": [z0, z1], "c": [[x0, y0], [x1, y1]], "xf": 0.0 (dissolve secs into this shot), "kick": 0}]}
import sys, json, subprocess
import numpy as np, cv2

W, H, FPS = 1920, 1080, 30
E = json.load(open(sys.argv[1])); RAW, AUD, GRADE, OUT = sys.argv[2:6]
N = int(round(E['dur'] * FPS))

def probe(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate',
                        '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip().split('\n')[0].strip(',').split('/')
    return float(r[0]) / float(r[1])

class Still:                                     # a photo, decoded once at full resolution
    def __init__(self, src, t_in):
        self.img = cv2.imread(f'{RAW}/{src}')
    def frame(self, t): return self.img
    def close(self): pass

class Reader:                                    # sequential decoder: portrait at native 2160 wide, landscape scaled to 1920
    def __init__(self, src, t_in):
        p = f'{RAW}/{src}'; self.fps = probe(p); self.t0 = t_in
        vw, vh = [int(v) for v in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                  'stream=width,height:stream_side_data=rotation', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.split('\n')[0].strip(',').split(',')[:2]]
        rot = '90' in subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream_side_data=rotation', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout
        if rot: vw, vh = vh, vw
        self.w = 2160 if vh > vw else 1920; self.h = int(round(self.w * vh / vw / 2)) * 2
        vf = f'scale={self.w}:{self.h}:flags=lanczos'
        self.pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(t_in), '-i', p, '-vf', vf, '-f', 'rawvideo',
                                    '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE, bufsize=10 ** 8)
        self.idx = -1; self.buf = {}
    def get(self, k):
        while self.idx < k:
            n = self.w * self.h * 3; raw = self.pr.stdout.read(n)
            if len(raw) < n: break
            self.idx += 1; self.buf[self.idx] = np.frombuffer(raw, np.uint8).reshape(self.h, self.w, 3)
            for old in [i for i in self.buf if i < self.idx - 2]: del self.buf[old]
        return self.buf[min(k, self.idx)]
    def frame(self, t):                          # t = seconds since t_in; blends neighbours for slow 30fps sources
        f = t * self.fps; k = int(f); a = f - k
        A = self.get(k)
        if a < 0.08 or self.fps > 45: return A
        B = self.get(k + 1); return cv2.addWeighted(A, 1 - a, B, a, 0)
    def close(self): self.pr.kill()

ease = lambda u: u * u * (3 - 2 * u)
def place(img, z, c, rw=W, rh=H):
    sh_, sw_ = img.shape[:2]
    s = max(rw / sw_, rh / sh_) * z              # output px per source px (cover-fit, then zoom)
    hw, hh = rw / (sw_ * s) / 2, rh / (sh_ * s) / 2            # keep the frame inside the picture
    cx, cy = min(max(c[0], hw), 1 - hw), min(max(c[1], hh), 1 - hh)
    M = np.float32([[s, 0, rw / 2 - cx * sw_ * s], [0, s, rh / 2 - cy * sh_ * s]])
    return cv2.warpAffine(img, M, (rw, rh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

shots = E['shots']
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                        '-i', '-', '-ss', str(E['a0']), '-t', str(E['dur']), '-i', AUD,
                        '-filter_complex', f"[0:v]{open(GRADE).read().strip()}[v];[1:a]afade=t=in:d=0.05,afade=t=out:st={E['dur']-0.35}:d=0.35[a]",
                        '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium',
                        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
readers = {}
def render_shot(i, t):                           # t = output time
    s = shots[i]; u = min(1, max(0, (t - s['at']) / s['dur']))
    if i not in readers: readers[i] = (Still if s['src'].lower().endswith('.jpg') else Reader)(s['src'], s['in'])
    img = readers[i].frame((t - s['at']) * s.get('speed', 1.0))
    z = s['z'][0] + (s['z'][1] - s['z'][0]) * ease(u)
    if s.get('kick'): z *= 1 + s['kick'] * np.exp(-(t - s['at']) * 9)
    c0, c1 = s['c']; c = (c0[0] + (c1[0] - c0[0]) * ease(u), c0[1] + (c1[1] - c0[1]) * ease(u))
    r = s.get('rect'); out = place(img, z, c, *(r[2:] if r else (W, H)))
    lt = t - s['at']
    if s.get('fi') and lt < s['fi']: out = (out * ease(lt / s['fi'])).astype(np.uint8)
    if s.get('fo') and s['dur'] - lt < s['fo']: out = (out * ease(max(0, s['dur'] - lt) / s['fo'])).astype(np.uint8)
    if s.get('mono'):                            # [m0, m1]: amount of black & white over the shot
        m = s['mono'][0] + (s['mono'][1] - s['mono'][0]) * ease(u)
        g = cv2.cvtColor(cv2.cvtColor(out, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
        out = cv2.addWeighted(out, 1 - m, g, m, 0)
    return out
black = np.zeros((H, W, 3), np.uint8)
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
def LEAK(u):                                     # orange/gold glow sweeping across the frame
    cx, cy = W * (1.2 - 1.0 * u), H * (0.25 + 0.3 * u)
    d = np.exp(-(((_xx - cx) / (W * 0.7)) ** 2 + ((_yy - cy) / (H * 0.45)) ** 2))
    return np.stack([d * 60, d * 150, d * 255], -1)
for n in range(N):
    t = n / FPS
    act = [i for i, s in enumerate(shots) if s['at'] <= t < s['at'] + s['dur']]
    cur = [i for i in act if 'rect' not in shots[i]]; strips = [i for i in act if 'rect' in shots[i]]
    if not cur: frame = black
    else:
        i = cur[-1]; frame = render_shot(i, t); xf = shots[i].get('xf', 0)
        pv = max([k for k in range(i) if 'rect' not in shots[k]], default=None)
        if xf and pv is not None and t - shots[i]['at'] < xf:
            a = (t - shots[i]['at']) / xf
            frame = cv2.addWeighted(render_shot(pv, t), 1 - a, frame, a, 0)
    if strips:
        frame = frame.copy()
        for i in strips:                         # split-screen bands, each fades/slides in
            x, y, rw, rh = shots[i]['rect']; img = render_shot(i, t)
            a = min(1, (t - shots[i]['at']) / shots[i].get('fin', 0.18))
            dy = int((1 - ease(a)) * 60 * shots[i].get('dir', 1))
            roi = frame[y:y + rh, x:x + rw]
            sh = np.roll(img, dy, axis=0) if dy else img
            frame[y:y + rh, x:x + rw] = cv2.addWeighted(roi, 1 - a, sh, a, 0) if a < 1 else sh
    for i in [k for k in readers if t > shots[k]['at'] + shots[k]['dur'] + 1]: readers.pop(i).close()
    for F in E.get('flashes', []):               # white flash: [t, dur, strength]
        if F[0] <= t < F[0] + F[1]:
            a = (1 - (t - F[0]) / F[1]) ** 2 * F[2]
            frame = cv2.addWeighted(frame, 1 - a, np.full_like(frame, 255), a, 0)
    for L in E.get('leaks', []):                 # warm light leak: [t_start, dur, strength]
        if L[0] <= t < L[0] + L[1]:
            u = (t - L[0]) / L[1]; a = np.sin(np.pi * u) ** 1.5 * L[2]
            frame = cv2.add(frame, (LEAK(u) * a).astype(np.uint8))
    enc.stdin.write(frame.tobytes())
enc.stdin.close(); enc.wait()
for r in readers.values(): r.close()
print('ok', OUT)
