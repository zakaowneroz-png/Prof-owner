// فيديو 9 «نقطة الباك و3 حوايج» — نفس ستايل المرجع ديال فيديو 8 بألوان الهوية. كل وقت = ثواني المونطاج المسرّع 8% (work/cut16k.json).
// الحركة هادئة: expo.out / power3.inOut، 0.4–0.6 ث، عنصر واحد كيتحرك فالمرة.
const DUR = 35.2, CLIP = 32.9;
const JUMPS = [5.741, 12.222, 14.537, 18.086, 20.926, 23.457, 27.562, 31.883];

window.START = () => {
  const FACES = ['900 66px "Alexandria"', '800 40px "Alexandria"', '700 58px "Plex Arabic"', '600 30px "Plex Arabic"'];
  Promise.all(FACES.map((f) => document.fonts.load(f, "نقطة الباكالوريا حوايج 25% 123"))).then(() => document.fonts.ready).then(() => {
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
  const boxIn = (id, at) => { tl.set($(id), { opacity: 0, scale: 1.12 }, 0); tl.to($(id), { opacity: 1, scale: 1, duration: 0.45, ease: E }, at); };
  const card = (id, a, b) => on(id, a, b, { from: { y: -30, scale: 0.96, filter: "blur(10px)" }, d: 0.55 });

  // ── الشارة: التانية باك (حتى 2 ث)
  on("chips", 0.05, 1.981, { from: { y: -24, filter: "blur(6px)" } });

  // ── البداية أ: «25%» فإطار ← «مشات» كتشطب
  scene("hA", 0.0, 2.061);
  on("hAhero", 0.0, null, { from: { y: 40, scale: 1.08, filter: "blur(10px)" }, d: 0.6 });
  boxIn("hAbox", 0.198);
  on("hAover", 0.812, null);
  tl.set("#hAstrike", { scaleX: 0 }, 0);
  tl.to("#hAstrike", { scaleX: 1, duration: 0.35, ease: IO }, 1.328);

  // ── البداية ب: «25% التانية» صفرا + الشريط كيدور
  scene("hB", 2.061, 5.608);
  on("hBover", 2.081, null);
  on("hBhero", 2.18, null, { from: { y: 40, scale: 1.08, filter: "blur(10px)" }, d: 0.6 });
  boxIn("hBbox", 2.378);
  on("hBlab", 3.686, null);
  const rib = $("rib"), L = rib.getTotalLength();
  tl.set(rib, { strokeDasharray: L, strokeDashoffset: L }, 0);
  tl.to(rib, { strokeDashoffset: 0, duration: 0.9, ease: IO }, 2.279);

  // ── 2: مشهد أسود — 25 / 25 / 50 كيتعمرو مع الكلام
  scene("s2", 5.608, 12.087);
  tl.fromTo("#tilt2", { rotateY: -24, rotateX: 12, y: 60 }, { rotateY: -18, rotateX: 9, y: 0, duration: 1.0, ease: E }, 5.608);
  [["f1", "n1", "lg1", 7.649], ["f2", "n2", "lg2", 9.095], ["f3", "n3", "lg3", 10.72]].forEach(([f, n, lg, t]) => {
    tl.set($(f), { scaleX: 0 }, 0);
    tl.to($(f), { scaleX: 1, duration: 0.45, ease: IO }, t);
    on(n, t + 0.15, null, { from: { scale: 0.8, filter: "blur(6px)" }, d: 0.4 });
    on(lg, t + 0.2, null, { from: { y: 14, filter: "blur(6px)" }, d: 0.4 });
  });

  // ── 3: الفروض على الأبواب
  card("gFurud", 12.127, 14.485);

  // ── 4: «3 حوايج» كلمة ضخمة + ختم
  scene("s4", 14.485, 17.972);

  // ── 5: الحاجة 1 و 2
  card("gT1", 18.031, 20.667);
  card("gT2", 20.706, 23.322);

  // ── 6: الحاجة 3 — الملخص + الخط واللغة
  scene("s6", 23.362, 27.463);
  tl.fromTo("#tilt6", { rotateY: 24, rotateX: 12, y: 60 }, { rotateY: 18, rotateX: 9, y: 0, duration: 1.0, ease: E }, 23.362);
  on("st3", 24.075, null);
  on("ck1", 26.651, null, { from: { scale: 0.85, filter: "blur(6px)" }, d: 0.4 });
  on("ck2", 26.968, null, { from: { scale: 0.85, filter: "blur(6px)" }, d: 0.4 });

  // ── الدعوة
  on("cmt", 29.128, 31.307, { from: { y: -24, filter: "blur(6px)" } });

  // ── الترجمة: سطر واحد، كلمة صفرا (مخبية فالمشاهد الرسومية الكاملة؟ لا: كتبقى بحال فيديو 8)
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
