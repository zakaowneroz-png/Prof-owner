# Builds the music bed for video 1, «storytelling» style: the music changes with each beat of the story,
# then it is levelled and ducked under the voice. Output: assets/audio/music-bed.mp3
# Tracks are Mixkit (free licence); files are expected in MUSIC_DIR as <id>.mp3.
import subprocess, sys, os

MUSIC_DIR = sys.argv[1] if len(sys.argv) > 1 else 'music'
END = 123.6
LEVEL = -28.0     # LUFS of each cue before ducking; after ducking the bed sits about 4 dB under draft v1
CUES = [  # start, end, track id, offset in track, fade in, fade out, note
    (0.0, 10.42, '595', 0.0, 0.8, 0.5, 'Secret Garden: the riddle (mysterious, playful)'),
    (10.42, 15.50, '2', 0.0, 0.2, 0.06, 'Comical: meet Abdelilah… cut dead on «وكيسلخ»'),
    (15.62, 17.40, '614', 40.0, 0.3, 0.4, 'Silent Descent: the shadow'),
    (17.32, 34.42, '22', 0.0, 0.6, 0.6, 'Piano Reflections: 1994 flashback'),
    (34.42, 53.28, '614', 0.0, 0.6, 0.8, 'Silent Descent: 2024, the hand, «تربيت هكا»'),
    (53.28, 59.10, '9', 0.0, 0.2, 0.4, 'Kidding Around: «غدا نبدا نتريني»'),
    (59.10, 85.28, '714', 0.0, 0.8, 0.6, 'Classical 7: Netherlands, Spinoza'),
    (85.28, 90.64, '2', 30.0, 0.2, 0.4, 'Comical: the robot'),
    (90.64, END, '580', 0.0, 1.2, 2.5, 'Sun and His Daughter: freedom, the ending'),
]

parts, inputs = [], []
for i, (s, e, tid, off, fi, fo, _) in enumerate(CUES):
    d = e - s
    inputs += ['-ss', str(off), '-t', str(d + 0.05), '-i', os.path.join(MUSIC_DIR, f'{tid}.mp3')]
    parts.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I={LEVEL}:TP=-6:LRA=11,'
                 f'afade=t=in:d={fi},afade=t=out:st={max(0, d - fo):.2f}:d={fo},adelay={int(s * 1000)}|{int(s * 1000)}[m{i}]')
n = len(CUES)
voice_idx = n
inputs += ['-i', 'assets/audio/voice.wav']
fc = ';'.join(parts) + ';' + ''.join(f'[m{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0:duration=longest,apad,atrim=0:{END}[mus];' \
     f'[{voice_idx}:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{END}[vsc];' \
     f'[mus][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=30:release=450:makeup=1[out]'
cmd = ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', fc, '-map', '[out]', '-c:a', 'libmp3lame', '-q:a', '3', 'assets/audio/music-bed.mp3']
subprocess.run(cmd, check=True)
print('assets/audio/music-bed.mp3 written')
