// مشترك بين المسودات التلاتة (فيديو 7، طريقة v4). كلشي فـ GSAP timeline واقفة (HyperFrames كيقلب فيها).
window.V7 = (() => {
  const DUR = 22.8, CLIP = 22.2;
  // القطع (jump cuts) فالمونطاج: الأستاذ كيتبدل بين 1.0 و1.03 باش ما يبانش القطع
  const JUMPS = [1.96, 3.4, 3.84, 7.2, 7.82, 9.6, 13.0, 14.15, 16.96, 19.97];
  // الكتابة: [بداية, نهاية, نص]. *كلمة = صفرا، _ = فراغ داخل الكلمة الصفرا. ‹رقم› = لاتيني معزول.
  const CAPS = [
    [0.05, 1.65, "واش شي مرة كان عندك *شي_صاحب"],
    [1.69, 3.75, "ومن ديك الساعة اللي سالات مصلحتو… *غبر؟"],
    [3.8, 7.0, "*أرسطو شرح لينا هادشي قبل ‹2300› عام"],
    [7.05, 9.55, "المحور التالت: *العلاقة_مع_الغير"],
    [9.6, 11.6, "غنفهمو اليوم طبيعة العلاقة"],
    [11.6, 12.8, "اللي كتربطنا مع الآخر"],
    [12.85, 13.95, "*والحقيقة ديالها"],
    [14.0, 16.7, "غنبداو بالعلاقة اللي *ما_كتدومش"],
    [16.76, 19.2, "شرحها لينا أرسطو: *تلاتة_أنواع"],
    [19.26, 21.3, "ديال الصداقة… الصداقة الأولى"],
    [21.3, 22.2, "صداقة *المنفعة"],
  ];
  const fmt = (s) => s.split(" ").map((w) => w.startsWith("*") ? `<span class="y">${w.slice(1).replace(/_/g, " ")}</span>` : w).join(" ")
    .replace(/‹(.+?)›/g, '<span class="n">$1</span>');

  // كتابة هادئة: شفافية + صعود 12px + ضباب خفيف. وحدة فالمرة.
  function captions(tl, holder, caps, { hide = [] } = {}) {
    caps.filter((c) => !hide.some(([a, b]) => c[0] >= a - 0.01 && c[1] <= b + 0.01)).forEach(([a, b, txt]) => {
      const el = document.createElement("div"); el.className = "cap"; el.innerHTML = `<span class="ln">${fmt(txt)}</span>`;
      holder.appendChild(el);
      tl.set(el, { opacity: 0, y: 12, filter: "blur(5px)" }, 0);
      tl.to(el, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.35, ease: "expo.out" }, a);
      tl.to(el, { opacity: 0, duration: 0.15, ease: "power1.in" }, Math.max(a + 0.4, b - 0.15));
    });
  }

  function teacherJumps(tl, sel) {
    tl.set(sel, { scale: 1 }, 0);
    JUMPS.forEach((j, i) => tl.set(sel, { scale: i % 2 ? 1 : 1.03 }, j));
  }

  // كيرسم خط SVG (path) من 0 للآخر
  function draw(tl, el, at, d = 0.6, ease = "power2.inOut") {
    const L = el.getTotalLength(); tl.set(el, { strokeDasharray: L, strokeDashoffset: L, opacity: 0 }, 0); tl.set(el, { opacity: 1 }, at);
    tl.to(el, { strokeDashoffset: 0, duration: d, ease }, at);
  }
  // ظهور هادئ / خروج
  const inSoft = (tl, el, at, v = {}) => { tl.set(el, { opacity: 0, y: 14, filter: "blur(6px)", ...(v.from || {}) }, 0);
    tl.to(el, { opacity: 1, y: 0, x: 0, scale: 1, filter: "blur(0px)", duration: v.d || 0.55, ease: "expo.out" }, at); };
  const outSoft = (tl, el, at, d = 0.3) => tl.to(el, { opacity: 0, filter: "blur(4px)", duration: d, ease: "power1.in" }, at);

  function start(build) {
    const FACES = ['900 66px "Alexandria"', '800 40px "Alexandria"', '700 58px "Plex Arabic"', '600 40px "Plex Arabic"'];
    Promise.all(FACES.map((f) => document.fonts.load(f, "العلاقة مع الغير 2300"))).then(() => document.fonts.ready).then(() => {
      const tl = gsap.timeline({ paused: true });
      tl.set({}, {}, DUR);                     // طول التايملاين = طول الفيديو
      build(tl);
      window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
    });
  }
  return { DUR, CLIP, JUMPS, CAPS, captions, teacherJumps, draw, inSoft, outSoft, start, fmt };
})();
