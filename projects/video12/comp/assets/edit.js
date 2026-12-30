// فيديو 12 «كيفاش تحفظ الدرس وما تنساهش» — روح المرجع (كتابة كلمة بكلمة، كلمة فمستطيل أصفر، صور أبيض وكحل بورق مقطوع، بطاقات صفرا)
// بألوان الأستاذ: كحل + أصفر القلم. كل وقت = ثواني المونطاج (cut16k.json).
const DUR = 38.067, CLIP = 35.667;
const JUMPS = [];
// فين كتبان الصور (الترجمة كتنزل تحت الصورة)
const IMG_WIN = [[0.0, 5.14], [11.0, 18.46], [21.9, 32.3]];

window.START = () => {
  const FACES = ['900 66px "Alexandria"', '800 40px "Alexandria"', '700 58px "Plex Arabic"'];
  Promise.all(FACES.map((f) => document.fonts.load(f, "حفظتي الدرس المراجعة التباعدية 123"))).then(() => document.fonts.ready).then(() => {
    const tl = gsap.timeline({ paused: true });
    tl.set({}, {}, DUR);
    build(tl);
    window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
  });
};

function build(tl) {
  const $ = (id) => document.getElementById(id);
  const E = "expo.out", IO = "power3.inOut", B = "back.out(1.6)";
  const inWin = (t) => IMG_WIN.some(([a, b]) => t >= a && t < b);

  // صورة بالورق المقطوع: كتطيح بدوران خفيف
  const pic = (id, a, b, rot) => {
    tl.set($(id), { opacity: 0, scale: 0.86, rotation: rot - 6, y: 40 }, 0);
    tl.to($(id), { opacity: 1, scale: 1, rotation: rot, y: 0, duration: 0.5, ease: B }, a);
    tl.to($(id), { opacity: 0, scale: 0.94, y: 30, duration: 0.25, ease: "power1.in" }, b - 0.25);
  };
  pic("pStudy", 0.15, 4.45, -2);
  tl.fromTo("#pStudy", { x: 0 }, { x: 0, keyframes: [{ x: -10 }, { x: 10 }, { x: -6 }, { x: 0 }], duration: 0.35 }, 2.2); // «كتنساه؟» كتتهز
  pic("pClass", 4.45, 5.14, 2);
  pic("pWrite", 11.0, 13.6, 2);
  pic("pRed", 13.6, 18.46, -2);
  pic("spc", 21.9, 28.35, 0);
  pic("pBrain", 28.2, 32.3, -1.5);
  // خط القلم الأحمر فوق الصورة ملي كيقول «حمر»
  const rl = $("redline"), RL = rl.getTotalLength();
  tl.set(rl, { strokeDasharray: RL, strokeDashoffset: RL }, 0);
  tl.to(rl, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, 17.95);

  // البطاقات الصفرا المرقمة: مسح من اليمين
  const card = (id, a, b) => {
    tl.set($(id), { clipPath: "inset(0 0 0 100%)" }, 0);
    tl.to($(id), { clipPath: "inset(0 0 0 0%)", duration: 0.28, ease: IO }, a);
    tl.fromTo(`#${id} .n`, { scale: 0.6, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.5, ease: B }, a + 0.1);
    tl.fromTo(`#${id} .lb`, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: E }, a + 0.22);
    tl.to($(id), { clipPath: "inset(0 100% 0 0)", duration: 0.28, ease: IO }, b - 0.28);
  };
  card("c1", 7.22, 8.3);
  card("c2", 10.02, 10.70);
  card("c3", 18.46, 20.3);

  // الاسم: «أنا الأستاذ زكريا»
  tl.set("#name", { opacity: 0, x: 80 }, 0);
  tl.to("#name", { opacity: 1, x: 0, duration: 0.5, ease: E }, 5.2);
  tl.to("#name", { opacity: 0, duration: 0.25 }, 7.0);

  // خط المراجعة التباعدية: كل نقطة كتبان ملي كيقولها، والخط كيتمد ليها (المسافات كيكبرو)
  const T = [22.9, 23.76, 24.9, 25.96, 27.38];
  T.forEach((t, i) => {
    tl.set(`#t${i}`, { scale: 0, opacity: 0 }, 0);
    tl.set(`#l${i}`, { opacity: 0, y: i % 2 ? -16 : 16 }, 0);
    if (i > 0) {
      const s = $(`s${i}`), L = s.getTotalLength();
      tl.set(s, { strokeDasharray: L, strokeDashoffset: L }, 0);
      tl.to(s, { strokeDashoffset: 0, duration: Math.min(0.55, 0.15 + L / 1400), ease: "power2.out" }, t - 0.3);
      tl.set(`#t${i - 1}`, { className: "dt" }, t);
    }
    tl.to(`#t${i}`, { scale: 1, opacity: 1, duration: 0.35, ease: B }, t);
    tl.set(`#t${i}`, { className: "dt on" }, t);
    tl.to(`#l${i}`, { opacity: 1, y: 0, duration: 0.3, ease: E }, t + 0.05);
  });
  tl.set("#spc .tt", { opacity: 0 }, 0);
  tl.to("#spc .tt", { opacity: 1, duration: 0.4 }, 24.9);

  // الدعوة
  tl.set("#cmt", { opacity: 0, y: 30 }, 0);
  tl.to("#cmt", { opacity: 1, y: 0, duration: 0.5, ease: B }, 32.5);
  tl.to("#cmt", { opacity: 0, duration: 0.25 }, CLIP - 0.25);

  // الترجمة: كلمة بكلمة، كلمة وحدة فمستطيل أصفر
  const holder = $("caps");
  (window.CAPTIONS || []).forEach((c) => {
    const el = document.createElement("div"); el.className = "cap" + (inWin(c.t1[0]) ? " low" : "");
    el.innerHTML = c.l1.map((w) => w.startsWith("*") ? `<span class="w y">${w.slice(1).replace(/_/g, " ")}</span>` : `<span class="w">${w.replace(/_/g, " ")}</span>`).join(" ");
    holder.appendChild(el);
    let f = 74; el.style.fontSize = f + "px";
    while (el.scrollWidth > 980 && f > 50) { f -= 2; el.style.fontSize = f + "px"; }
    const ws = el.querySelectorAll(".w");
    tl.set(ws, { opacity: 0, y: 22 }, 0);
    ws.forEach((w, i) => tl.to(w, { opacity: 1, y: 0, duration: 0.22, ease: E }, Math.max(0, c.t1[i] - 0.05)));
    tl.to(el, { opacity: 0, duration: 0.1 }, c.out - 0.1);
  });

  // النهاية
  tl.set($("end"), { opacity: 0 }, 0);
  tl.to($("end"), { opacity: 1, duration: 0.4, ease: IO }, CLIP);
  tl.fromTo("#end .zf", { scale: 0.7, rotation: -10, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.6, ease: B }, CLIP + 0.15);
  tl.fromTo("#end .cta", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: E }, CLIP + 0.5);
}
