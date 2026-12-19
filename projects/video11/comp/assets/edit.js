// فيديو 11 «صيغ المبالغة» — نفس ستايل فيديو 8 (اسم الفاعل). كل وقت = ثواني المونطاج (cut16k.json).
// الحركة هادئة: expo.out / power3.inOut، 0.4–0.6 ث، عنصر واحد كيتحرك فالمرة.
const DUR = 43.633, CLIP = 41.233;
const JUMPS = [3.4, 3.933, 4.767, 12.067, 14.833, 18.167, 20.267, 22.767, 24.467, 25.267, 26.933, 27.667, 29.167, 29.867, 32.067, 34.233, 37.267, 38.033];

window.START = () => {
  const FACES = ['900 66px "Alexandria"', '800 40px "Alexandria"', '700 58px "Plex Arabic"', '600 30px "Plex Arabic"'];
  Promise.all(FACES.map((f) => document.fonts.load(f, "صيغ المبالغة نعّاس فعّال مِفعال 123"))).then(() => document.fonts.ready).then(() => {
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

  // ── البداية: «ناعس» ← «نعّاس» فإطار
  scene("hook1", 2.48, 4.62);
  on("h1a", 2.48, null);
  on("h1w", 4.04, null, { from: { scale: 1.1, filter: "blur(10px)" }, d: 0.5 });
  boxIn("h1box", 4.16);

  // ── 1: «صيغ المبالغة» فإطار + الشريط
  scene("s1", 4.64, 11.82);
  on("s1hero", 4.68, null, { from: { y: 40, scale: 1.08, filter: "blur(10px)" }, d: 0.6 });
  boxIn("s1box", 4.9);
  on("s1over", 5.3, null);
  on("s1def", 6.36, null);
  on("s1def2", 10.18, null);
  const rib = $("rib"), L = rib.getTotalLength();
  tl.set(rib, { strokeDasharray: L, strokeDashoffset: L }, 0);
  tl.to(rib, { strokeDashoffset: 0, duration: 0.9, ease: IO }, 4.76);

  // ── 2: بطاقة زجاجية: نائم ← نوّام
  card("gNawwam", 12.4, 14.56);
  on("gN2", 13.8, null);

  // ── 3: الأوزان الخمسة: الأستاذ فوق، اللوحة تحت
  tl.to("#footWrap", { y: -170, duration: 0.6, ease: IO }, 14.58);
  tl.to("#footWrap", { y: 0, duration: 0.6, ease: IO }, 29.74);
  scene("s3", 14.58, 29.9);
  tl.fromTo("#board", { y: 120 }, { y: 0, duration: 0.8, ease: E }, 14.58);
  [["r1", 18.06], ["r2", 20.3], ["r3", 22.8], ["r4", 25.3], ["r5", 27.52]].forEach(([id, t]) => {
    on(id, t, null, { from: { x: 40, filter: "blur(8px)" }, d: 0.45 });
    tl.set(`#${id} .wz`, { backgroundColor: "rgba(255,196,0,0)", color: "#FFC400" }, 0);
    tl.to(`#${id} .wz`, { backgroundColor: "#FFC400", color: "#0B0B0C", duration: 0.25, ease: "power2.out" }, t + 0.1);
    tl.to(`#${id} .wz`, { backgroundColor: "rgba(255,196,0,0)", color: "#FFC400", duration: 0.25 }, t + 2.0);
  });

  // ── 4: رد بالك: فعيل = مبالغة أو صفة مشبهة
  card("gFaeel", 30.0, 37.9);
  on("fa1", 34.44, null);
  on("fa2", 37.06, null);

  // ── 5: نوبتك: كَذَبَ ← ؟
  card("gTurn", 38.0, CLIP);
  on("tq", 39.6, null, { from: { scale: 1.25, filter: "blur(10px)" }, d: 0.5 });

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
