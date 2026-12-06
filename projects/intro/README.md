# intro: ريل تعريفي (مستوحى من فيديو «أحمد الخالدي»)

1080×1920، 30 fps، 23 ث. المشاهد: «مرحبا بيكم» ← «أنا» على الظل ← الاسم ← الكبسولة الصفراء ←
«أستاذ / اللغة العربية / الفلسفة / للأولى / الثانية بكالوريا» ← الصورة في دائرة ← البطاقة ← الاسم + إنستغرام ← بطاقة ZF.

- التركيب: `comp/index.html` (GSAP، كل التوقيتات في السكريبت أسفل الملف).
- الظل: `comp/assets/img/silhouette.png` (rembg isnet-general-use على `me.jpg`، ثم تعبئة سوداء).
- الصوت: `python3 audio/mix.py renders/mix.wav` (موسيقى Real Chill Beat + مؤثرات kit، −14 LUFS).
- الإخراج: `cd comp && npx hyperframes render -o ../renders/x.mp4` ثم دمج الصوت بـ ffmpeg.
