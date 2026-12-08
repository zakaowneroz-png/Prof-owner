// فيديو 7 «العلاقة مع الغير» — ستايل الوثائقي (المسودة 1 المختارة). كل وقت = ثواني المونطاج.
// الحركة هادئة: ظهور/خروج 0.4 ث، زوم الصور ≤ 3.5%، عنصر واحد كيتحرك فالمرة.
window.BUILD = (tl) => {
  const $ = (id) => document.getElementById(id), { inSoft, draw } = V7;
  V7.teacherJumps(tl, "#foot");

  // لقطة (صورة/فصل/حيط) كتغطي الأستاذ: ظهور ← زوم بطيء ← خروج
  const layer = (id, a, b, { k = [1, 1.03], inner = null, fi = 0.4, fo = 0.4 } = {}) => {
    const el = $(id), z = inner ? $(inner) : el;
    tl.set(el, { opacity: a === 0 ? 1 : 0 }, 0); tl.set(z, { scale: k[0] }, 0);
    if (a > 0) tl.to(el, { opacity: 1, duration: fi, ease: "power2.inOut" }, a);
    tl.to(z, { scale: k[1], duration: b - a, ease: "none" }, a);
    tl.to(el, { opacity: 0, duration: fo, ease: "power2.inOut" }, b - fo);
  };
  const land = (id, at, r) => { tl.set($(id), { opacity: 0 }, 0);
    tl.fromTo($(id), { opacity: 0, y: -24, scale: 1.04 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }, at); };
  const string = (id, at) => { draw(tl, $(id), at, 0.6); };
  const chapter = (id, a, b) => { layer(id, a, b, { k: [1, 1] }); tl.set($(id + "L"), { scaleX: 0 }, 0); tl.to($(id + "L"), { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, a + 0.7); };

  // ── البداية: بلا أستاذ
  layer("shTwo", 0, 3.35);
  layer("shLone", 2.95, 4.15, { k: [1, 1.02] });
  layer("shAthens", 3.75, 7.3, { k: [1, 1.035] });
  land("aName", 4.1); inSoft(tl, $("aSince"), 5.6);
  // ── الملف السري
  tl.set($("dossier"), { y: 900 }, 0);
  tl.to($("dossier"), { y: 0, duration: 0.8, ease: "expo.out" }, 7.35);
  tl.set($("dStamp"), { opacity: 0, scale: 1.35 }, 0);
  tl.to($("dStamp"), { opacity: 0.9, scale: 1, duration: 0.28, ease: "power3.out" }, 9.3);
  tl.to($("dossier"), { y: 900, duration: 0.6, ease: "power3.inOut" }, 11.4);

  // ── الفصل 1: أرسطو
  chapter("chap1", 14.0, 16.95);
  layer("wall1", 16.8, 22.25, { inner: "wall1In", k: [1, 1.02] });
  land("wPol", 17.1);
  ["sl1", "sl2", "sl3"].forEach((id, i) => inSoft(tl, $(id), 19.2 + i * 0.25));
  string("str1", 20.9); land("nt1", 21.4);
  layer("shMoney", 22.1, 25.75, { k: [1, 1.035] });          // المصلحة
  layer("shGames", 27.8, 33.1, { k: [1.03, 1.0] });          // المتعة: الضحك واللعب
  // الحيط كيرجع: المتعة، ما كيدوموش، الفضيلة
  tl.set($("wall1"), { opacity: 0 }, 22.25);
  tl.to($("wall1"), { opacity: 1, duration: 0.4, ease: "power2.inOut" }, 32.9);
  tl.fromTo($("wall1In"), { scale: 1.02 }, { scale: 1.035, duration: 9.5, ease: "none" }, 32.9);
  tl.to($("wall1"), { opacity: 0, duration: 0.4, ease: "power2.inOut" }, 42.0);
  string("str2", 33.1); land("nt2", 33.5);
  tl.set($("tDum"), { opacity: 0 }, 0);
  tl.fromTo($("tDum"), { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power3.out" }, 36.6);
  tl.to(["#nt1", "#nt2", "#str1", "#str2"], { opacity: 0.4, filter: "grayscale(1)", duration: 0.5 }, 36.7);
  tl.to($("tDum"), { opacity: 0, duration: 0.3 }, 38.2);
  string("str3", 41.0); land("nt3", 41.5);
  layer("shTwo2", 42.35, 47.6, { k: [1, 1.035] });           // كيف ما هو
  // ── الفصل 2: هيغل
  chapter("chap2", 49.95, 53.75);
  layer("shCudgels", 53.7, 57.5, { k: [1, 1.035] });
  land("hName", 54.0, 3);
  layer("wall2", 57.4, 60.2, { inner: "wall2In", k: [1, 1.02] });
  land("w2Pol", 57.45); string("str4", 58.2); land("nH1", 58.5); string("str5", 59.1); land("nH2", 59.45);
  // السيد / العبد فوق الأستاذ
  tl.set(["#tSayed", "#tAbd"], { opacity: 0 }, 0);
  tl.fromTo($("tSayed"), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, 66.7);
  tl.fromTo($("tAbd"), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, 67.55);
  tl.to(["#tSayed", "#tAbd"], { opacity: 0, duration: 0.3 }, 69.1);
  // ── الفصل 3: كريستيفا
  chapter("chap3", 69.45, 71.7);
  layer("shWander", 71.6, 76.45, { k: [1, 1.035] });
  layer("shRain", 76.35, 79.2, { k: [1, 1.03] });
  layer("shNarc", 79.1, 82.05, { k: [1.03, 1.0] });
  // ── الخلاصة: الحيط كامل
  layer("wall3", 81.95, 84.0, { inner: "wall3In", k: [1.035, 1.0] });
  land("qc", 82.0); land("f1", 82.1); land("f2", 82.2); land("f3", 82.3);
  ["sf1", "sf2", "sf3"].forEach((id) => { tl.set($(id), { opacity: 0 }, 0); tl.set($(id), { opacity: 1 }, 82.4); });
  ["fn1", "fn2", "fn3"].forEach((id, i) => inSoft(tl, $(id), 82.6 + i * 0.25));
  // ── الدعوة
  tl.set($("cmt"), { opacity: 0 }, 0);
  tl.fromTo($("cmt"), { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" }, 88.0);
  tl.to($("cmt"), { opacity: 0, duration: 0.3 }, 92.1);

  // ملي كتبان لوحة فالنص التحتاني: الأستاذ كيطلع شوية وكيصغر باش تبانو يديه
  const UP = { y: -170, scale: 1 };
  tl.set($("footWrap"), UP, 0);
  [[0, 7.3], [22.1, 25.75], [27.8, 33.1], [42.35, 47.6], [53.7, 57.5], [71.6, 82.05]].forEach(([a, b]) => {
    if (a > 0) tl.to($("footWrap"), { ...UP, duration: 0.5, ease: "power2.inOut" }, a);
    tl.to($("footWrap"), { y: 0, scale: 1, duration: 0.5, ease: "power2.inOut" }, b - 0.3);
  });
  V7.captions(tl, $("caps"), V7.CAPS, { hide: [[7.0, 11.6]] });
  // حبيبات حية
  for (let f = 0; f < 95 * 10; f++) tl.set($("grain"), { backgroundPosition: `${(f * 97) % 300}px ${(f * 53) % 300}px` }, f / 10);
  // النهاية: «يتبع…»
  tl.set($("end"), { opacity: 0 }, 0); tl.to($("end"), { opacity: 1, duration: 0.5 }, 92.3);
};
