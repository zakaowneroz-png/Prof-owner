// فيديو 5 «معرفة الغير» — ستايل الوثائقي v3. كل شي دالة ديال الوقت (ثواني المونطاج).
// الحركة: هادئة. ظهور = شفافية + صعود 14px + ضباب خفيف (0.45 ث، expo.out). الزوم على الصور ≤ 3.5%.
window.EDIT = (() => {
  const FPS = 30, CLIP = 81.33, DUR = 84.2;
  const JUMPS = [];

  // لقطات الصور (كتغطي الأستاذ): id, بداية, نهاية, زوم من→إلى, نقطة التركيز
  const SHOTS = [
    { id: "shPierrot1", a: 0, b: 2.6, k: [1.0, 1.02] },
    { id: "shCave", a: 17.4, b: 21.75, k: [1.0, 1.02] },
    { id: "shPierrot2", a: 21.3, b: 25.3, k: [1.02, 1.0] },
    { id: "shRain", a: 31.8, b: 36.9, k: [1.0, 1.02] },
    { id: "shRenoir", a: 64.6, b: 67.3, k: [1.0, 1.02] },
    { id: "shPierrot3", a: 70.5, b: 73.75, k: [1.0, 1.02] },
  ];
  const CHAPS = [
    { id: "chap1", a: 15.7, b: 17.75 }, { id: "chap2", a: 27.35, b: 29.6 }, { id: "chap3", a: 49.55, b: 52.4 },
  ];
  const WALLS = [
    { id: "wallQ", a: 8.3, b: 12.95, k: [1.0, 1.015] },
    { id: "wallPair", a: 56.8, b: 65.0, k: [1.0, 1.015] },
    { id: "wallFull", a: 66.85, b: 69.4, k: [1.015, 1.0] },
  ];
  const FADE_IN = 0.8, FADE_OUT = 0.8;
  const win = (t, a, b, fi = FADE_IN, fo = FADE_OUT) =>
    t < a || t >= b ? 0 : Math.min(a === 0 ? 1 : easeInOutCubic(prog(t, a, a + fi)), 1 - easeInOutCubic(prog(t, b - fo, b)));

  // ظهور هادئ
  function soft(t, a, b = 1e9, { dy = 14, out = 0.3 } = {}) {
    const p = easeOutExpo(prog(t, a, a + 0.55)), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, o: clamp((t - a) / 0.35) * (1 - x), y: lerp(dy, 0, p) - 10 * x, blur: lerp(6, 0, p) + 4 * x };
  }
  // كيطيح وكيتلصق (بطاقة/بولارويد): نزول قصير + دوران خفيف
  function land(t, a, b = 1e9, r = 0) {
    const p = easeOutCubic(prog(t, a, a + 0.5)), x = easeInCubic(prog(t, b - 0.3, b));
    return { on: t >= a - 0.01 && t < b, o: clamp((t - a) / 0.25) * (1 - x), y: lerp(-24, 0, p), s: lerp(1.015, 1, p), r: lerp(r - 1, r, p), blur: 0 };
  }
  // ختم: كيكبر وكيتضغط على الورقة
  function stamp(t, a, b = 1e9, r = -12) {
    const p = easeOutCubic(prog(t, a, a + 0.45)), x = easeInCubic(prog(t, b - 0.3, b));
    return { on: t >= a - 0.01 && t < b, o: clamp((t - a) / 0.2) * 0.88 * (1 - x), s: lerp(1.12, 1, p), r, y: 0, blur: lerp(3, 0, p) };
  }
  const draw = (t, a, d = 0.6) => ({ p: easeInOutCubic(prog(t, a, a + d)) });

  function teacherZoom(t) { return 1.0; }

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    // الملف السري: كيطلع قدام الأستاذ مع «المحور التالت… معرفة الغير»
    { const a = 4.16, b = 7.55, pin = easeOutExpo(prog(t, a, a + 0.8)), pout = easeInOutCubic(prog(t, b - 0.45, b));
      S("dossier", { on: t >= a && t < b, o: 1, y: lerp(900, 0, pin) + 900 * pout, r: -2, s: 1, blur: 0 }); }
    S("dClip", land(t, 4.75, 7.55, 5)); S("dStamp", stamp(t, 6.86, 7.55));
    // حيط السؤال
    S("qCard", land(t, 8.58, 12.65, 0)); S("qPin", land(t, 8.7, 12.65));
    S("slot1", soft(t, 9.4, 12.65)); S("slot2", soft(t, 9.6, 12.65)); S("slot3", soft(t, 9.8, 12.65));
    // فصول
    for (const [n, a] of [[1, 15.7], [2, 27.35], [3, 49.55]]) {
      const b = CHAPS[n - 1].b;
      S(`c${n}k`, soft(t, a + 0.15, b)); S(`c${n}p`, land(t, a + 0.35, b, n === 2 ? 3 : -3)); S(`c${n}t`, soft(t, a + 0.55, b)); S(`c${n}l`, draw(t, a + 0.7, 0.5));
    }
    // بطاقات «واقيلا» على بييرو
    S("tag1", land(t, 22.56, 24.95, -6)); S("tag2", land(t, 23.56, 24.95, 5)); S("tag3", land(t, 24.5, 24.95, -3));
    // بطاقة سارتر: موضوع / ذات
    S("objCard", soft(t, 40.36, 43.95, { dy: 20 })); S("obj1", soft(t, 40.52, 43.95)); S("obj2", soft(t, 41.76, 43.95)); S("objX", draw(t, 42.72, 0.5));
    // أنا / الغير
    S("pMe", land(t, 57.3, 65.0, -4)); S("pOther", land(t, 57.9, 65.0, 4));
    const tagOut = 64.2;
    S("thing1", stamp(t, 60.1, tagOut, -8)); S("thing2", stamp(t, 61.74, tagOut, 7));
    S("pairStr", draw(t, 62.98, 1.2));
    // الحيط كامل (الخلاصة) — كل عنصر كيبان بالترتيب
    const W = 66.95;
    S("wQ", land(t, W + 0.05, 69.4)); S("wMal", land(t, W + 0.25, 69.4, -5)); S("wMer", land(t, W + 0.4, 69.4, 2)); S("wSar", land(t, W + 0.55, 69.4, 4));
    S("wMe", land(t, W + 0.7, 69.4, -4)); S("wOther", land(t, W + 0.8, 69.4, 4));
    S("wN1", soft(t, W + 1.1, 69.4)); S("wN2", soft(t, W + 1.2, 69.4)); S("wN3", soft(t, W + 1.3, 69.4));
    S("wStr", draw(t, W + 0.9, 0.9));
    // التعليق
    S("cmt", soft(t, 76.64, 81.25, { dy: 20 }));
    // بطاقة النهاية
    const E0 = CLIP;
    S("end", { on: tt >= E0, o: easeInOutCubic(prog(tt, E0, E0 + 0.4)), y: 0, blur: 0 });
    S("eDos", land(tt, E0 + 0.25, 1e9, -2)); S("eStamp", stamp(tt, E0 + 1.0, 1e9, -10)); S("eHandle", soft(tt, E0 + 1.4));
    return els;
  }

  // الكتابة: سطرين، كل سطر كيبان فوقتو، والكلمة * بالأصفر
  const CAPS = [
    ["صاحبك اللي ديما كتشوفو", 0.0, "*فرحان وكيضحك", 1.22, 2.1],
    ["واش متأكد بالله", 2.12, "بالصح هو *فرحان؟", 3.06, 4.1],
    ["هادا المحور التالت", 4.16, "من مفهوم الغير", 5.6, 6.5],
    ["اللي هو *معرفة_الغير", 6.54, "", 0, 7.5],
    ["والإشكال ديالو:", 7.56, "واش معرفة الغير *ممكنة؟", 8.58, 10.0],
    ["واش بالصح كنقدرو نعرفو", 10.08, "الآخر على *حقيقتو؟", 11.5, 12.6],
    ["قدام هاد الأجوبة", 12.66, "واحد خصك *تركز عليه مزيان", 13.94, 15.6],
    ["اللي هو مجرد", 17.66, "*إسقاط فرضيات", 18.64, 19.5],
    ["أي أنك *مستحيل", 19.56, "تعرف الآخر", 20.74, 21.45],
    ["غير كتقول: واقيلا…", 21.5, "", 0, 24.9],
    ["داكشي اللي كنحسو بيه", 24.96, "كنديرو *إسقاط على الآخر", 26.06, 27.3],
    ["وكيقولك معرفة الغير", 29.54, "ممكنة غير *كشيء", 31.2, 32.05],
    ["أو كموضوع: كنعرفو", 32.1, "*الشكل واللون والطول", 33.62, 34.88],
    ["وبعض الأشياء", 34.94, "اللي كيبانو", 35.74, 36.6],
    ["ولكن ما يمكنش", 36.66, "نعرفو الإنسان على *حقيقتو", 38.64, 40.3],
    ["ممكنة *كموضوع", 40.36, "وغير ممكنة كذات واعية", 41.76, 44.0],
    ["إذن لا هادا ولا هادا", 44.06, "*كافي باش نجاوبو", 45.7, 46.7],
    ["وغادي يجي الجواب التالت", 46.78, "اللي خصك *تركز عليه", 48.34, 49.5],
    ["التواصل والحوار", 52.36, "كيكسرو النظرة *التشييئية", 54.64, 57.0],
    ["اللي كتخلي الغير", 57.1, "يشوف الأنا *كشيء", 58.7, 60.42],
    ["والأنا يشوف الغير", 60.5, "*كشيء", 61.74, 62.2],
    ["إذن فاش كيكفو الزوج", 62.28, "على *الانغلاق", 64.04, 64.86],
    ["وكينفتحو على بعضياتهم", 64.92, "", 0, 66.1],
    ["كيعرفو بعضياتهم", 66.18, "معرفة *حقيقية", 67.88, 68.9],
    ["ودابا بغيتك ترجع لصاحبك", 68.98, "", 0, 70.66],
    ["وتسولو: واش بالصح", 70.72, "وكيضحك *وفرحان؟", 72.58, 75.1],
    ["وما تنساش تابعني", 75.2, "وكتب ليا *«الغير»", 76.64, 78.4],
    ["باش نصيفط ليك فالخاص", 78.48, "*تلخيص المحور كامل", 79.58, 81.25],
  ];
  function capState(c, t) {
    const [l1, a1, l2, a2, out] = c, x = easeInCubic(prog(t, out - 0.25, out));
    const line = (a) => { const p = easeOutExpo(prog(t, a - 0.05, a + 0.5)); return { o: clamp((t - a + 0.05) / 0.3), y: lerp(14, 0, p), blur: lerp(6, 0, p) }; };
    return { on: t >= a1 - 0.06 && t < out, o: 1 - x, l1: line(a1), l2: l2 ? line(a2) : null };
  }

  function sceneAt(f) {
    const tt = f / FPS, t = Math.min(tt, CLIP - 0.001);
    const shots = SHOTS.map((s) => { const o = win(t, s.a, s.b); return { id: s.id, o, k: lerp(s.k[0], s.k[1], easeInOutCubic(prog(t, s.a, s.b))) }; });
    const chaps = CHAPS.map((c) => ({ id: c.id, o: win(t, c.a, c.b, 0.6, 0.6) }));
    const walls = WALLS.map((w) => ({ id: w.id, o: win(t, w.a, w.b), k: lerp(w.k[0], w.k[1], easeInOutCubic(prog(t, w.a, w.b))) }));
    return { t: tt, tz: teacherZoom(t), shots, chaps, walls, ui: ui(t, tt), caps: CAPS.map((c) => capState(c, tt)), capTop: tt >= 4.1 && tt < 7.6 ? 930 : 1400 };
  }
  return { FPS, DUR, CLIP, CAPS, SHOTS, sceneAt };
})();
