# خريطة الرحلات (travel-map)

ريل عمودي 1080×1920، 30fps: خريطة أقمار صناعية، الطرق الحقيقية كتترسم بالأصفر، وعدّاد الكيلومترات كيطلع. المرجع: instagram.com/reel/DhgA1FRRt4B.

| ملف | شنو كيدير |
|---|---|
| `trips.sample.json` | رحلات تجريبية (كتبان عليها شارة «نموذج») |
| `trips.json` | رحلات الأستاذ الحقيقية: **ما كتطلعش للمستودع**. نفس الشكل، بلا `"sample"` |
| `tools/build-data.mjs` | الطرق من OSRM والمسافات ← `film/data.js` (كيختار `trips.json` إلا كان) |
| `film/index.html` | الفيلم: `seek(t)` |
| `tools/music.py` | الموسيقى على إيقاع المشاهد، من بعد `loudnorm` لـ −14 LUFS |
| `tools/render.js` | `stills 0 2.5 …` أو `video out.mp4 audio/score.wav` |

```bash
export NODE_USE_ENV_PROXY=1
node tools/build-data.mjs && node tools/render.js stills 0 5 10
python3 tools/music.py audio/raw.wav
node tools/render.js video renders/out.mp4 audio/score.wav
```

الخصوصية: إحداثيات الأماكن كتمشي لـ OSRM وسيرفرات الخرائط. وسط المدينة كافي، بلا عنوان الدار.
الصور: Sentinel-2 cloudless 2016 (EOX، CC BY 4.0) من بعيد، Esri World Imagery من قريب. الحقوق مكتوبة لتحت فالفيديو.
