"""Fly-over score, 15 s, made from scratch (no rights issues).
Glide bed (warm plucks + pad, filter slowly opening) 0-8.2, riser into whoosh 8.66,
whoosh 9.80, hit 9.97, then a resolved pad + sparse plucks under the title card.
usage: python3 tools/music.py out.wav"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../../kit/tools'))
import numpy as np
from score2 import SR, rng, lp, hp, reverb, place, midi, pluck, kick, hat, pad, bass, write

TS = float(os.environ.get('TS', '0.85'))     # timeline scale of the film
DUR = round(14.5 * TS, 3)
N = int(DUR * SR); out = np.zeros(N + SR); x_all = np.arange(N + SR) / SR
BPM = 96 / TS; beat = 60 / BPM; bar = beat * 4
CH = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 64]]   # Am7 Fmaj7 G7sus Em7 (bright, light)

# glide bed 0 .. 8.6
bed = np.zeros_like(out); t, i = 0.0, 0
while t < 8.6 * TS:
    ch = CH[i % 4]
    place(bed, t, pad(ch, bar + 0.8), 0.20)
    place(bed, t, bass(ch[0] - 24, bar * 0.9), 0.38 if t > 1.2 else 0.0)
    arp = [ch[0] + 12, ch[2] + 12, ch[3] + 12, ch[1] + 24, ch[3] + 12, ch[2] + 12, ch[1] + 12, ch[2] + 24]
    for k, m in enumerate(arp):
        place(bed, t + k * beat / 2, pluck(m, 0.8, 3200), 0.15 if k % 2 else 0.2)
    if t >= bar * 1 - 0.01:                      # soft pulse joins as the glide reaches cruise
        for b in range(4):
            place(bed, t + b * beat, kick(0.5), 0.42 if b in (0, 2) else 0.0)
            place(bed, t + b * beat + beat / 2, hat(), 0.7)
    t += bar; i += 1
# filter opening over the flight: 3 bands crossfaded
lo, mid = lp(bed, 1400), lp(bed, 4200)
k = np.clip(x_all / (8.0 * TS), 0, 1)
bed = lo * (1 - k) + mid * k
bed *= np.clip((8.75 * TS - x_all) / 0.3, 0, 1) * np.minimum(1, x_all / 0.5)   # duck out into the rise
out += bed

def noise(n): return rng.standard_normal(n)
def riser(t0, t1, g):
    n = int((t1 - t0) * SR); x = np.arange(n) / n
    s = noise(n); s = hp(s, 300) * (x ** 2.2)
    # rising band: crossfade low/high filtered copies
    s = lp(s, 2000) * (1 - x) + lp(s, 9000) * x
    place(out, t0, s, g)
def whoosh(tc, dur, g, fc=2500):
    n = int(dur * SR); x = np.arange(n) / SR; u = x / dur
    env = np.sin(np.pi * np.clip(u, 0, 1)) ** 2 * np.exp(-2 * np.maximum(u - .5, 0))
    s = lp(hp(noise(n), 250), fc) * env
    place(out, tc - dur * 0.5, s, g)
def hit(t0):
    n = int(2.8 * SR); x = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (42 + 60 * np.exp(-x * 18)) * x) * np.exp(-x * 2.6)
    click = hp(noise(n), 2500) * np.exp(-x * 70) * 0.5
    air = lp(hp(noise(n), 3000), 11000) * np.exp(-x * 2.2) * 0.12
    place(out, t0, boom * 0.9 + click + air, 1.0)

riser(7.6 * TS, 8.66 * TS, 0.20)
whoosh(8.66 * TS, 0.8, 0.42)
whoosh(9.80 * TS, 0.5, 0.38, 3500)
HIT = 9.97 * TS
hit(HIT)
# title card: resolved chord + three sparse plucks, all fading by 15 s
place(out, HIT, pad([48, 55, 60, 64, 67], DUR - HIT), 0.30)
place(out, HIT, bass(36, 3.0), 0.45)
for j, (dt, m) in enumerate([(0.15, 76), (0.39, 79), (0.63, 84), (1.6, 72), (2.6, 74)]):
    place(out, HIT + dt, pluck(m, 1.6, 4000), 0.18)

out = reverb(out, 1.6, 0.2)[:N]
out *= np.clip((DUR - np.arange(N) / SR) / 1.2, 0, 1)
L = out; R = out.copy()
write(sys.argv[1], np.stack([L, R], 1))
