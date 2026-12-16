// فيديو 8 «اسم الفاعل» — ستايل المرجع بألوان الهوية. كل وقت = ثواني المونطاج (كلمة منطوقة من cut16k.json).
// الحركة هادئة: expo.out / power3.inOut، 0.4–0.6 ث، عنصر واحد كيتحرك فالمرة.
const DUR = 56.7, CLIP = 54.3;
const JUMPS = [6.533, 9.267, 10.567, 12.1, 12.733, 15.267, 16.767, 17.633, 18.267, 21.8, 28.967, 30.233, 34.2, 35.233, 36.2, 38.0, 40.0, 42.5, 44.567];

window.START = () => {
  const FACES = ['900 66px "Alexandria"', '800 40px "Alexandria"', '700 58px "Plex Arabic"', '600 30px "Plex Arabic"'];
  Promise.all(FACES.map((f) => document.fonts.load(f, "اسم الفاعل كاتِب مُنتظِر 123"))).then(() => document.fonts.ready).then(() => {
    const tl = gsap.timeline({ paused: true });
    tl.set({}, {}, DUR);
    build(tl);
    window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
  });
};

function build(tl) {
  const $ = (id) => document.getElementById(id);
  const E = "expo.out", IO = "power3.inOut";

  // الأستاذ: تكبير بديل فكل قطع باش ما يبانش (1.0 / 1.06) + زحف خفيف
  tl.set("#footWrap", { scale: 1 }, 0);
  JUMPS.forEach((j, i) => tl.set("#footWrap", { scale: i % 2 ? 1 : 1.04 }, j));

  // حاوية: on/off بالشفافية (كل حاوية عندها حالة)
  const on = (id, a, b, { from = { y: 18, filter: "blur(8px)" }, d = 0.5, out = 0.3 } = {}) => {
    const el = $(id);
    tl.set(el, { opacity: 0, ...from }, 0);
    tl.to(el, { opacity: 1, y: 0, x: 0, scale: 1, filter: "blur(0px)", duration: d, ease: E }, a);
    if (b != null) tl.to(el, { opacity: 0, filter: "blur(6px)", duration: out, ease: "power1.in" }, b - out);
  };
  const scene = (id, a, b) => { tl.set($(id), { opacity: 0 }, 0); tl.to($(id), { opacity: 1, duration: 0.35, ease: IO }, a); tl.to($(id), { opacity: 0, duration: 0.35, ease: IO }, b - 0.35); };
  const boxIn = (id, at) => { tl.set($(id), { opacity: 0, scale: 1.12 }, 0); tl.to($(id), { opacity: 1, scale: 1, duration: 0.45, ease: E }, at); };

  // ── البداية: «الأستاذ داخل» → «داخل» فإطار → «اسم فاعل؟»
  scene("hook1", 2.62, 4.36);
  on("h1txt", 2.62, null);
  boxIn("h1box", 2.75);
  on("h1lab", 3.3, null);

  // ── 1: «اسم الفاعل» فإطار + الشريط الأصفر كيدور
  scene("s1", 6.28, 9.06);
  on("s1hero", 6.32, null, { from: { y: 40, scale: 1.08, filter: "blur(10px)" }, d: 0.6 });
  boxIn("s1box", 6.55);
  on("s1over", 6.95, null);
  on("s1def", 7.6, null);
  const rib = $("rib"), L = rib.getTotalLength();
  tl.set(rib, { strokeDasharray: L, strokeDashoffset: L }, 0);
  tl.to(rib, { strokeDashoffset: 0, duration: 0.9, ease: IO }, 6.4);

  // ── 2: بطاقات زجاجية فوق الراس
  const card = (id, a, b) => on(id, a, b, { from: { y: -30, scale: 0.96, filter: "blur(10px)" }, d: 0.55 });
  card("gKatib", 9.86, 11.34);
  card("gHaris", 11.4, 12.62);

  // ── 3: مشهد أسود — الوزن «فاعل»
  scene("s3", 12.62, 18.1);
  tl.fromTo("#tilt3", { rotateY: -24, rotateX: 12, y: 60 }, { rotateY: -18, rotateX: 9, y: 0, duration: 1.0, ease: E }, 12.62);
  ["sl1", "sl2", "sl3", "sl4"].forEach((id, i) => {
    tl.set($(id), { backgroundColor: "rgba(255,196,0,0)", color: "#F5F3EE" }, 0);
    tl.to($(id), { backgroundColor: "#FFC400", color: "#0B0B0C", duration: 0.25, ease: "power2.out" }, 14.52 + i * 0.1);
  });
  on("p1", 15.4, null);
  on("p2", 16.64, null);

  // ── الأجوف: قال قائل، باع بائع ← الألف كتولي همزة
  card("gQal", 21.0, 24.88);
  on("gBaa", 23.46, null);
  card("gAjwaf", 24.92, 28.8);

  // ── 3ب: غير الثلاثي فخطوات (الخطوة 3 كتبان غير على الشاشة)
  scene("s3b", 28.84, 33.88);
  tl.fromTo("#tilt3b", { rotateY: 24, rotateX: 12, y: 60 }, { rotateY: 18, rotateX: 9, y: 0, duration: 1.0, ease: E }, 28.84);
  on("st1", 30.02, null); on("st2", 31.6, null); on("st3", 33.08, null);

  // ── 4: كلمة ضخمة + ختم
  scene("s4", 33.86, 37.68);
  on("s4a", 34.36, 35.94, { from: { scale: 1.1, filter: "blur(12px)" }, d: 0.6 });
  on("s4b", 35.94, null, { from: { scale: 1.1, filter: "blur(12px)" }, d: 0.6 });

  // ── العمل: طالبٌ حافظٌ درسَه
  card("gIrab", 42.34, 44.3);

  // ── الدعوة
  on("cmt", 47.4, 49.8, { from: { y: -24, filter: "blur(6px)" } });

  // ── الترجمة: سطر واحد، كلمة صفرا
  const holder = $("caps");
  (window.CAPTIONS || []).forEach((c) => {
    const el = document.createElement("div"); el.className = "cap";
    el.innerHTML = c.l1.map((w) => w.startsWith("*") ? `<span class="y">${w.slice(1).replace(/_/g, " ")}</span>` : w).join(" ");
    holder.appendChild(el);
    const a = Math.max(0, c.t1[0] - 0.066);
    tl.set(el, { opacity: 0, y: 14, filter: "blur(5px)" }, 0);
    tl.to(el, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.3, ease: E }, a);
    tl.to(el, { opacity: 0, duration: 0.12, ease: "power1.in" }, Math.max(a + 0.35, c.out - 0.12));
  });

  // النجمة فالركن: دوران بطيء
  tl.fromTo("#spark", { rotate: 0 }, { rotate: 90, duration: CLIP, ease: "none" }, 0);
  tl.to("#spark", { opacity: 0, duration: 0.3 }, CLIP - 0.3);

  // النهاية
  tl.set($("end"), { opacity: 0 }, 0);
  tl.to($("end"), { opacity: 1, duration: 0.45, ease: IO }, CLIP);
  tl.fromTo("#end .zf", { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: E }, CLIP + 0.15);
  tl.fromTo("#end .cta", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: E }, CLIP + 0.5);
}
