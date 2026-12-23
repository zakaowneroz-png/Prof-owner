# مجسم 3D فوق مكتب الأستاذ (Blender)
مثال: جبل جليد فمكعب ماء لدرس «الوعي واللاوعي» (7 ث، 210 إطار، حوالي 30 دقيقة تصيير على 4 أنوية).

1. `uv venv --python 3.11 v && uv pip install --python v/bin/python "bpy>=4.2,<5" opencv-python-headless numpy pillow`
2. `photo.jpg` = لقطة 1080×1920 من التصوير (الكاميرا ثابتة)، و`cap/` فيها خطوط `brand/fonts`.
3. المعايرة: `albedo.png` = نسخة من `photo.jpg`، ثم 3 مرات: `rm -rf empty; scene.py empty 100 64 1 --empty` و`calib.py`، ثم مرة أخيرة بـ 256 عينة.
4. التصيير: `scene.py fm 75 16 12-212 --mask`، `scene.py f 75 36 12-36`، `scene.py f 75 36 38-212:2` (كيكمل من حيث وقف).
5. `node cap/shot.cjs`، ثم `build.py`، ثم mux مع الصوت و`kit/tools/verify.sh`.

- الكاميرا فـ `scene.py` مضبوطة على لقطة `brand/still_graded.jpg` (39 سم فوق المكتب، ميلان 6°). لقطة أخرى = معايرة جديدة.
- `comp.py` خدام بصورة ثابتة؛ للفيديو: فرق الإضاءة نفسه كيتزاد على كل إطار، وإلا دازت اليد قدام المجسم خاص قناع.
- الشريط الأصفر خاصو يغطي نقط الياء (padding تحت 34px).
