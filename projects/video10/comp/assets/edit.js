// فيديو 10 «أسئلة الغير فالفرض الثاني» — نفس ستايل فيديو 9 (بطاقة زجاجية، كلمة فإطار + شريط، ورقة) بألوان الهوية.
// الأوقات = ثواني المونطاج (كلام مسرّع 6.5%) (work/plan.json): B 0–5.03، الأسئلة 5.1–15.5 (1 ث لكل سؤال) (الأستاذ ساكت، اليدين مشبوكين)، C 15.5–22.03.
const DUR = 24.4, CLIP = 22.033;
const JUMPS = [2.8, 3.467, 5.1, 12.6, 15.5, 18.333];
const Q0 = 5.1, Q1 = 15.5;

window.START = () => {
  const FACES = ['900 66px "Alexandria"', '800 40px "Alexandria"', '700 40px "Plex Arabic"', '600 30px "Plex Arabic"'];
  Promise.all(FACES.map((f) => document.fonts.load(f, "هل يمكن معرفة الغير الوطني 2010 123"))).then(() => document.fonts.ready).then(() => {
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
  tl.set("#footWrap", { scale: 1 }, 0);
  JUMPS.forEach((j, i) => tl.set("#footWrap", { scale: i % 2 ? 1 : 1.04 }, j));

  const on = (id, a, b, { from = { y: 18, filter: "blur(8px)" }, d = 0.5, out = 0.3 } = {}) => {
    const el = $(id);
    tl.set(el, { opacity: 0, ...from }, 0);
    tl.to(el, { opacity: 1, y: 0, x: 0, scale: 1, filter: "blur(0px)", duration: d, ease: E }, a);
    if (b != null) tl.to(el, { opacity: 0, filter: "blur(6px)", duration: out, ease: "power1.in" }, b - out);
  };
  const scene = (id, a, b) => { tl.set($(id), { opacity: 0 }, 0); tl.to($(id), { opacity: 1, duration: 0.35, ease: IO }, a); tl.to($(id), { opacity: 0, duration: 0.35, ease: IO }, b - 0.35); };

  // ── الشارة
  on("chips", 0.05, 2.43, { from: { y: -24, filter: "blur(6px)" } });

  // ── 1: الفرض الثاني → سؤال فلسفي
  on("gFard", 0.1, 2.49, { from: { y: -30, scale: 0.96, filter: "blur(10px)" }, d: 0.55 });
  on("gFardRow", 1.72, null, { from: { y: 12, filter: "blur(6px)" }, d: 0.4 });

  // ── 2: «مفهوم الغير» فإطار + الشريط
  scene("hG", 2.51, Q0);
  on("hGover", 2.53, null);
  on("hGhero", 3.06, null, { from: { y: 40, scale: 1.08, filter: "blur(10px)" }, d: 0.6 });
  tl.set("#hGbox", { opacity: 0, scale: 1.12 }, 0);
  tl.to("#hGbox", { opacity: 1, scale: 1, duration: 0.45, ease: E }, 3.25);
  const rib = $("rib"), L = rib.getTotalLength();
  tl.set(rib, { strokeDasharray: L, strokeDashoffset: L }, 0);
  tl.to(rib, { strokeDashoffset: 0, duration: 0.9, ease: IO }, 3.35);

  // ── 3: ورقة الأسئلة (الأستاذ فوق، الورقة تحت)
  tl.set("#shade", { opacity: 0 }, 0);
  tl.to("#shade", { opacity: 1, duration: 0.5, ease: IO }, Q0);
  tl.to("#shade", { opacity: 0, duration: 0.4, ease: IO }, Q1 - 0.4);
  on("qtop", Q0 + 0.1, Q1, { from: { y: -24, filter: "blur(6px)" } });
  tl.set("#sheet", { opacity: 0, y: 260 }, 0);
  tl.to("#sheet", { opacity: 1, y: 0, duration: 0.6, ease: E }, Q0);
  tl.to("#sheet", { opacity: 0, y: 120, filter: "blur(6px)", duration: 0.4, ease: "power2.in" }, Q1 - 0.4);

  const STEP = 1.0, P1 = Q0 + 0.45, FLIP = 11.0, P2 = FLIP + 0.5;
  const rows = [[1, P1], [2, P1 + STEP], [3, P1 + 2 * STEP], [4, P1 + 3 * STEP], [5, P1 + 4 * STEP], [6, P2], [7, P2 + STEP], [8, P2 + 2 * STEP]];
  rows.forEach(([k, t], i) => {
    const el = $("q" + k), n = el.querySelector(".n"), src = el.querySelector(".src");
    on("q" + k, t, null, { from: { y: 22, filter: "blur(8px)" }, d: 0.5 });
    // السؤال الحالي: رقم وأصل بالأصفر، ويرجع عادي ملي كيبان اللي من بعدو
    tl.set(n, { backgroundColor: "#0B0B0C", color: "#F5F3EE" }, 0);
    tl.set(src, { backgroundColor: "rgba(0,0,0,0)", borderColor: "#0B0B0C" }, 0);
    tl.set(n, { backgroundColor: "#FFC400", color: "#0B0B0C" }, t);
    tl.set(src, { backgroundColor: "#FFC400", borderColor: "#FFC400" }, t);
    const next = rows[i + 1] && k !== 5 ? rows[i + 1][1] : null;
    if (next) { tl.set(n, { backgroundColor: "#0B0B0C", color: "#F5F3EE" }, next); tl.set(src, { backgroundColor: "rgba(0,0,0,0)", borderColor: "#0B0B0C" }, next); }
  });
  // تقليب الصفحة: معرفة الغير ← العلاقة مع الغير
  tl.set("#p2", { opacity: 1 }, 0);
  tl.to("#p1", { opacity: 0, x: -60, filter: "blur(6px)", duration: 0.35, ease: "power2.in" }, FLIP);
  tl.set("#h2", { opacity: 0 }, 0);
  tl.to("#h1", { opacity: 0, duration: 0.3, ease: IO }, FLIP);
  tl.to("#h2", { opacity: 1, duration: 0.4, ease: IO }, FLIP + 0.3);
  tl.set("#pg", { textContent: "1/2" }, 0);
  tl.set("#pg", { textContent: "2/2" }, FLIP + 0.3);

  // ── الدعوة
  on("cmt", 19.28, 22.0, { from: { y: -24, filter: "blur(6px)" } });

  // ── الترجمة: سطر واحد، كلمة صفرا
  const holder = $("caps");
  (window.CAPTIONS || []).forEach((c) => {
    const el = document.createElement("div"); el.className = "cap";
    el.innerHTML = c.l1.map((w) => w.startsWith("*") ? `<span class="y">${w.slice(1).replace(/_/g, " ")}</span>` : w.replace(/_/g, " ")).join(" ");
    holder.appendChild(el);
    const a = Math.max(0, c.t1[0] - 0.066);
    tl.set(el, { opacity: 0, y: 14, filter: "blur(5px)" }, 0);
    tl.to(el, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.3, ease: E }, a);
    tl.to(el, { opacity: 0, duration: 0.12, ease: "power1.in" }, Math.max(a + 0.35, c.out - 0.12));
  });

  tl.fromTo("#spark", { rotate: 0 }, { rotate: 90, duration: CLIP, ease: "none" }, 0);
  tl.to("#spark", { opacity: 0, duration: 0.3 }, CLIP - 0.3);

  tl.set($("end"), { opacity: 0 }, 0);
  tl.to($("end"), { opacity: 1, duration: 0.45, ease: IO }, CLIP);
  tl.fromTo("#end .zf", { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: E }, CLIP + 0.15);
  tl.fromTo("#end .cta", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: E }, CLIP + 0.5);
}
