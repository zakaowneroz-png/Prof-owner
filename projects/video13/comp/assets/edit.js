// فيديو 13 «اسم المفعول» — نفس ستايل فيديو 11 (صيغ المبالغة). كل وقت = ثواني المونطاج (cut16k.json).
// الحركة هادئة: expo.out / power3.inOut، 0.4–0.6 ث، عنصر واحد كيتحرك فالمرة.
const DUR = 61.433, CLIP = 59.033;
const JUMPS = [3.1, 7.733, 16.033, 20.367, 22.967, 25.5, 28.0, 30.367, 31.567, 35.133, 39.967, 42.033, 42.6, 44.967, 46.333, 48.733, 50.633, 52.267, 53.4, 54.7, 56.3, 57.9];

window.START = () => {
  const FACES = ['900 66px "Alexandria"', '800 40px "Alexandria"', '700 58px "Plex Arabic"', '600 30px "Plex Arabic"'];
  Promise.all(FACES.map((f) => document.fonts.load(f, "اسم المفعول مَفْعول مُنتظَر 123"))).then(() => document.fonts.ready).then(() => {
    const tl = gsap.timeline({ paused: true });
    tl.set({}, {}, DUR);
    build(tl);
    window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
  });
};

function build(tl) {
  const $ = (id) => document.getElementById(id);
  const E = "expo.out", IO = "power3.inOut";

  // الأستاذ: تكبير بديل فكل قطع (1.0 / 1.04)
  tl.set("#footWrap", { scale: 1, y: 0 }, 0);
  JUMPS.forEach((j, i) => tl.set("#footWrap", { scale: i % 2 ? 1 : 1.04 }, j));

  const on = (id, a, b, { from = { y: 18, filter: "blur(8px)" }, d = 0.5, out = 0.3 } = {}) => {
    const el = $(id);
    tl.set(el, { opacity: 0, ...from }, 0);
    tl.to(el, { opacity: 1, y: 0, x: 0, scale: 1, filter: "blur(0px)", duration: d, ease: E }, a);
    if (b != null) tl.to(el, { opacity: 0, filter: "blur(6px)", duration: out, ease: "power1.in" }, b - out);
  };
  const scene = (id, a, b) => { tl.set($(id), { opacity: 0 }, 0); tl.to($(id), { opacity: 1, duration: 0.35, ease: IO }, a); tl.to($(id), { opacity: 0, duration: 0.35, ease: IO }, b - 0.35); };
  const boxIn = (id, at) => { tl.set($(id), { opacity: 0, scale: 1.12 }, 0); tl.to($(id), { opacity: 1, scale: 1, duration: 0.45, ease: E }, at); };
  const card = (id, a, b) => on(id, a, b, { from: { y: -30, scale: 0.96, filter: "blur(10px)" }, d: 0.55 });

  // ── البداية: «ممنوع الخروج»
  scene("hook1", 0, 7.46);
  on("h1a", 0.05, null);
  on("h1w", 1.58, null, { from: { scale: 1.25, rotation: -4, filter: "blur(10px)" }, d: 0.5 });
  on("h1b", 6.64, null, { from: { y: 20, scale: 0.9, filter: "blur(8px)" }, d: 0.45 });

  // ── الدعوة: «دروس لغوية»
  on("cmt", 10.34, 15.88, { from: { y: -30, scale: 0.92, filter: "blur(8px)" }, d: 0.5 });

  // ── 1: «اسم المفعول» فإطار + الشريط
  scene("s1", 15.9, 20.28);
  on("s1hero", 15.94, null, { from: { y: 40, scale: 1.08, filter: "blur(10px)" }, d: 0.6 });
  boxIn("s1box", 16.1);
  on("s1over", 16.4, null);
  on("s1def", 16.96, null);
  on("s1def2", 18.44, null);
  const rib = $("rib"), L = rib.getTotalLength();
  tl.set(rib, { strokeDasharray: L, strokeDashoffset: L }, 0);
  tl.to(rib, { strokeDashoffset: 0, duration: 0.9, ease: IO }, 16.0);

  // ── 2: بطاقة زجاجية: فهم ← مفهوم، ضرب ← مضروب
  card("gEx", 20.3, 25.26);
  on("gE1", 21.9, null);
  on("gE2", 24.5, null);

  // ── 3: كيفاش كنصاوبوه: الأستاذ فوق، اللوحة تحت
  tl.to("#footWrap", { y: -170, duration: 0.6, ease: IO }, 25.28);
  tl.to("#footWrap", { y: 0, duration: 0.6, ease: IO }, 42.4);
  scene("s3", 25.28, 42.52);
  tl.fromTo("#board", { y: 120 }, { y: 0, duration: 0.8, ease: E }, 25.28);
  [["r1", 26.66], ["r2", 28.14], ["r3", 31.4], ["r4", 33.38]].forEach(([id, t]) => on(id, t, null, { from: { x: 40, filter: "blur(8px)" }, d: 0.45 }));
  tl.fromTo("#mu", { scale: 1 }, { scale: 1.3, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, 33.04);
  // المقارنة: اسم الفاعل (كسر) / اسم المفعول (فتح)
  tl.to("#rows", { opacity: 0, duration: 0.3 }, 35.0);
  on("c1", 36.96, null, { from: { y: 30, filter: "blur(8px)" }, d: 0.5 });
  on("c2", 39.76, null, { from: { y: 30, filter: "blur(8px)" }, d: 0.5 });

  // ── 4: العمل: بحال المبني للمجهول
  card("gWork", 42.54, 48.46);
  on("wx", 46.12, null);

  // ── 5: رد بالك: ماشي أي اسم بالميم
  card("gWarn", 48.48, 56.12);
  on("wa1", 52.44, null);
  on("wa2", 54.5, null);

  // ── الدعوة الأخيرة
  on("share", 56.68, CLIP, { from: { y: -30, scale: 0.92, filter: "blur(8px)" }, d: 0.5 });

  // ── الترجمة: سطر واحد، كلمة صفرا
  const holder = $("caps");
  (window.CAPTIONS || []).forEach((c) => {
    const el = document.createElement("div"); el.className = "cap" + (c.t1[0] >= 25.2 && c.t1[0] < 42.5 ? " low" : "");
    el.innerHTML = c.l1.map((w) => w.startsWith("*") ? `<span class="y">${w.slice(1).replace(/_/g, " ")}</span>` : w.replace(/_/g, " ")).join(" ");
    holder.appendChild(el);
    let f = 60; while (el.scrollWidth > 980 && f > 44) { f -= 2; el.style.fontSize = f + "px"; el.querySelectorAll(".y").forEach((y) => (y.style.fontSize = f + 8 + "px")); }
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
