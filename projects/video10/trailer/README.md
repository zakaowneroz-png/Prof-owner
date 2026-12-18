# تريلر فيديو 10 (أبيض وكحل، بحال الأفلام)
من `projects/video10`:
1. `cd trailer && mkdir -p png && node cards.cjs && cd ..` (الشاشات الكحلة والكتابة)
2. `python3 trailer/build.py` (اللقطات من work/cut-video-4k.mp4 + trailer/marks.json)
3. `python3 trailer/score.py trailer/audio.wav` (البووم والموسيقى من kit/tools/trailer_music.py + صوت الأستاذ)
4. loudnorm جوج مرات (-14 LUFS، TP -2) وتجميع → `renders/video10-trailer.mp4`
