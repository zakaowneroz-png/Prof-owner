# Fly-over 3D: صفحة إنستغرام @zakaria.faykhi

فيلم 14.5 ث، 1440×1152، 60fps. كاميرا وحدة كتطير فوق صفحة الإنستغرام، كتطلع فوقها، وكتغطس فالواجهة اللي كتولّي بطاقة تحت عنوان الختام.

| ملف | شنو كيدير |
|---|---|
| `tools/prep_draft.py` | الصفحة (نسخة أولية) من تصويرة كاملة بعرض 1440: كيحيد صف 2 (اللي مغطي بشريط إنستغرام)، كيقطّع الصورة الشخصية والهايلايتس والمنشورات (padding 28px) ← `assets/` |
| `capture/capture.js` | التصوير المباشر بـ Playwright (×2، `data-layer`) |
| `film/index.html` | صفحة WebGL2: `seek(t)`، منحنى السرعة، DOF لكل بيكسل (40 نقطة)، ظلال، motion blur (subframes) |
| `tools/stills.js` | `node tools/stills.js stills 0 1.6 2.5 5 6.5 9.3 11` |
| `tools/render.js` | `node tools/render.js renders/final.mp4 60 16 audio/score.wav` (فالويندوز كيزيد `--use-angle=d3d11`) |
| `tools/music.py` | الموسيقى (15 ث): whoosh 8.66 و9.80، ضربة 9.97؛ من بعد `loudnorm=I=-14:TP=-2` |
| `tools/flowcheck.py` | فحص البروفة بالتدفق البصري: السرعة ما كتنقصش، والزوم ما كيرجعش لزوم-إن |

جملة الختام والاسم كيتبدلو بلا ما تمس الكود: `film/index.html?cfg={"line1":"…","line2":"…"}`.
