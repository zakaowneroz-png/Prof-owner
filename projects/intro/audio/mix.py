"""Intro sound mix: music bed + SFX cues timed to the composition. Usage: python3 mix.py <out.wav>"""
import subprocess, sys, os
K = os.path.join(os.path.dirname(__file__), "../../../kit/audio")
DUR = 23.05
D, E = 13.65, 17.65
F = E + 2.5
CUES = [  # (time s, file, gain dB)
    (0.10, "whoosh-short", -8), (0.15, "pen-soft", -3),
    (1.60, "whoosh", -7), (2.00, "pop", -9),
    (3.05, "whoosh-short", -10), (3.62, "click", -11), (4.05, "click", -11),
    (4.95, "whoosh-short", -10), (5.15, "pop", -9),
    (5.45, "whoosh", -7), (5.70, "pop", -9), (6.05, "whoosh-short", -12), (6.80, "whoosh", -7),
    (7.25, "pop", -10), (8.10, "pop", -10), (8.40, "pen-soft", -4), (9.60, "pop", -10), (9.90, "pen-soft", -4),
    (11.00, "pop", -10), (11.30, "pen-soft", -4), (12.45, "pop", -10), (12.75, "pen-soft", -4),
    (D, "pop", -8), (D + 1.3, "whoosh", -7),
    (E - 0.05, "whoosh-short", -9), (E + 1.0, "pop", -8), (E + 1.45, "ping", -10),
    (F - 0.05, "whoosh", -6), (F + 0.35, "impact-bass-2", -6), (F + 0.5, "sparkle", -9), (F + 0.95, "pen-soft", -4),
]
ext = lambda n: "pen-soft.wav" if n == "pen-soft" else n + ".mp3"
args = ["ffmpeg", "-y", "-v", "error", "-ss", "20", "-t", str(DUR), "-i", f"{K}/bgm-real-chill-beat.mp3"]
for _, n, _ in CUES:
    args += ["-i", f"{K}/sfx/{ext(n)}"]
fl = [f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-17dB,afade=t=in:d=0.6,afade=t=out:st={DUR-1.6}:d=1.6[m]"]
for i, (t, n, g) in enumerate(CUES, 1):
    ms = int(t * 1000)
    fl.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,adelay={ms}|{ms}[s{i}]")
fl.append("[m]" + "".join(f"[s{i}]" for i in range(1, len(CUES) + 1)) + f"amix=inputs={len(CUES)+1}:normalize=0:duration=first,apad=whole_dur={DUR},atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
args += ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", sys.argv[1]]
subprocess.run(args, check=True)
