// ريل التعريف بالحساب: كل شي دالة ديال الوقت t (ثواني). بلا ساعة وبلا Math.random.
(() => {
  const FPS = 30, DUR = 15, FR = DUR * FPS;
  const $ = (id) => document.getElementById(id);
  const blurF = (b) => (b > 0.2 ? `blur(${b.toFixed(2)}px)` : "none");
  const show = (el, on) => { el.style.display = on ? "" : "none"; return on; };

  // ظهور بالزوم + الضباب (كلمة/عنصر)
  const pop = (t, a, d = 0.45) => {
    const p = easeOutExpo(prog(t, a, a + d));
    return { on: t >= a, o: clamp((t - a) / 0.15), s: lerp(1.7, 1, p), b: lerp(18, 0, p) };
  };
  // خروج «zoom-through» فآخر x ثانية
  const out = (t, b, d = 0.25) => easeInCubic(prog(t, b - d, b));

  // ── الهاتف: مفاتيح الكاميرا [t, scale, fx, fy, rotX, rotY] (fx/fy = نقطة التركيز من مركز الشاشة)
  const CAM = [
    [0.0, 0.78, 0, 0, 12, -38],
    [2.0, 0.92, 0, 0, 6, -14],
    [2.85, 2.0, -11, -380, 16, -6],
    [3.65, 3.1, -147, -47, 24, 4],
    [4.05, 3.7, -147, -47, 27, 7],
  ];
  function cam(t) {
    for (let i = 0; i < CAM.length - 1; i++) {
      const A = CAM[i], B = CAM[i + 1];
      if (t <= B[0] || i === CAM.length - 2) {
        const raw = prog(t, A[0], B[0]), p = i === 0 ? easeOutCubic(raw) : easeInOutCubic(raw);
        const v = A.map((x, k) => lerp(x, B[k], p));
        v.push(i >= 1 && i <= 2 ? Math.sin(Math.PI * raw) : 0); // سرعة الحركة → ضباب
        return v;
      }
    }
  }

  function render(f) {
    const t = f / FPS;

    // ── 1–2: الهاتف
    if (show($("sPhone"), t < 4.08)) {
      const [, s, fx, fy, rx, ry, spd] = cam(t);
      $("phone").style.transform = `translateY(${lerp(40, 0, easeOutCubic(prog(t, 0, 2))).toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)}) translate(${(-fx).toFixed(2)}px, ${(-fy).toFixed(2)}px)`;
      $("phone").style.opacity = easeOutCubic(prog(t, 0, 0.6));
      $("halo").style.opacity = (0.55 + 0.45 * easeOutCubic(prog(t, 0.2, 1.6))) * (1 - prog(t, 2.2, 3.2) * 0.7);
      $("halo").style.transform = `scale(${lerp(0.7, 1.15, prog(t, 0, 2.6)).toFixed(3)})`;
      const on = easeOutCubic(prog(t, 0.55, 0.85));
      $("shot").style.opacity = on;
      $("shot").style.filter = blurF(spd * 2.6) + (t > 3.4 ? ` brightness(${lerp(1, 0.55, prog(t, 3.4, 3.9)).toFixed(3)})` : "");
      [["pop2", 3.4], ["pop1", 3.5]].forEach(([id, a]) => {
        const p = easeOutExpo(prog(t, a, a + 0.5)), el = $(id);
        el.style.opacity = t >= a ? 1 : 0;
        el.style.transform = `translateZ(${lerp(0, 70, p).toFixed(2)}px) scale(${lerp(1, 1.45, p).toFixed(3)})`;
        el.style.filter = t >= a ? `drop-shadow(0 0 ${(14 * p).toFixed(1)}px rgba(255,196,0,.9))` : "none";
      });
    }

    // ── 3: الهايلايت
    if (show($("sHl"), t >= 3.95 && t < 7.0)) {
      const zi = easeOutExpo(prog(t, 3.95, 4.4)), x = out(t, 7.0, 0.27);
      const L = $("sHl");
      L.style.transform = `scale(${(lerp(1.25, 1, zi) * lerp(1, 1.06, easeInOutCubic(prog(t, 5.6, 6.75))) * (1 + 0.35 * x)).toFixed(4)})`;
      L.style.filter = blurF(lerp(14, 0, zi) + 16 * x);
      L.style.opacity = 1 - x;
      document.querySelectorAll("#sHl .echo").forEach((e, i) => {
        e.style.transform = `translateX(${((i % 2 ? 1 : -1) * (t - 4) * 45).toFixed(2)}px)`;
      });
      [["hl2", 4.05], ["hl1", 4.85]].forEach(([id, a], j) => {
        const el = $(id);
        if (!show(el, t >= a)) return;
        const p = easeOutExpo(prog(t, a, a + 0.6)), r = easeOutExpo(prog(t, a + 0.08, a + 0.6));
        const fl = Math.sin((t - a) * 2.4 + j) * 9;
        const d = el.querySelector(".disk");
        d.style.transform = `translateY(${(lerp(280, 0, p) + fl).toFixed(2)}px) scale(${lerp(0.55, 1, p).toFixed(3)}) rotateY(${(Math.sin((t - a) * 1.7 + j) * 12).toFixed(2)}deg)`;
        d.style.opacity = clamp((t - a) / 0.15);
        el.querySelectorAll(".ring").forEach((g, k) => {
          g.style.transform = `rotateX(74deg) scale(${(lerp(0.2, 1, r) * (k ? 1 + 0.06 * Math.sin((t - a) * 3) : 1)).toFixed(3)})`;
          g.style.opacity = r * (k ? 0.45 : 1);
        });
        const lp = easeOutExpo(prog(t, a + 0.35, a + 0.8)), lb = el.querySelector(".lb");
        lb.style.opacity = clamp((t - a - 0.35) / 0.2);
        lb.style.transform = `translateY(${lerp(30, 0, lp).toFixed(2)}px)`;
        lb.style.filter = blurF(lerp(10, 0, lp));
      });
    }

    // ── 4: الكتابة الحركية
    show($("sBlack"), t >= 6.8 && t < 8.7);
    const paper = $("sPaper");
    if (show(paper, t >= 8.55 && t < 12.2)) {
      paper.style.opacity = clamp((t - 8.55) / 0.12) * (1 - easeInCubic(prog(t, 12.0, 12.2)));
    }
    const LINES = [
      { id: "k1", a: 6.95, b: 8.62, rows: [7.0, 7.25, 7.62], mk: 7.42, dir: -1 },
      { id: "k2", a: 8.55, b: 10.32, rows: [8.6, 8.98, 9.32], mk: 8.8, dir: 1 },
      { id: "k3", a: 10.25, b: 12.05, rows: [10.3, 10.52, 10.95], mk: 10.72, dir: -1 },
    ];
    for (const Ln of LINES) {
      const el = $(Ln.id);
      if (!show(el, t >= Ln.a && t < Ln.b)) continue;
      const q = prog(t, Ln.a, Ln.b), x = out(t, Ln.b, 0.25), inn = el.querySelector(".in");
      inn.style.transform = `rotateY(${lerp(16 * Ln.dir, -8 * Ln.dir, easeInOutCubic(q)).toFixed(2)}deg) rotateX(${lerp(10, 3, q).toFixed(2)}deg) rotateZ(${(-3 * Ln.dir).toFixed(2)}deg) scale(${(lerp(1, 1.08, q) * (1 + 0.8 * x)).toFixed(4)})`;
      inn.style.opacity = 1 - x;
      inn.style.filter = blurF(14 * x);
      el.querySelectorAll(".row").forEach((r, i) => {
        const P = pop(t, Ln.rows[i]);
        r.style.visibility = P.on ? "visible" : "hidden";
        r.style.opacity = P.o;
        r.style.transform = `scale(${P.s.toFixed(4)})`;
        r.style.filter = blurF(P.b);
      });
      el.querySelector(".mk").style.transform = `scaleX(${easeOutExpo(prog(t, Ln.mk, Ln.mk + 0.35)).toFixed(4)})`;
    }

    // ── 5: الاسم
    if (show($("sEnd"), t >= 12.0)) {
      const E = $("sEnd");
      E.style.opacity = clamp((t - 12.0) / 0.12);
      E.style.transform = `scale(${lerp(1, 1.04, easeInOutCubic(prog(t, 12.0, 15))).toFixed(4)})`;
      const av = spring(t - 12.05, { freq: 1.6, damping: 0.8 });
      $("avWrap").style.transform = `scale(${Math.max(0, av).toFixed(4)})`;
      $("avWrap").style.opacity = clamp((t - 12.05) / 0.15);
      const soft = (id, a, dy = 24) => {
        const p = easeOutExpo(prog(t, a, a + 0.5)), e = $(id);
        e.style.opacity = clamp((t - a) / 0.25);
        e.style.transform = `translateY(${lerp(dy, 0, p).toFixed(2)}px)`;
        e.style.filter = blurF(lerp(10, 0, p));
      };
      soft("prof", 12.35);
      const n = easeOutExpo(prog(t, 12.4, 13.1));
      $("name").style.opacity = clamp((t - 12.4) / 0.3);
      $("name").style.letterSpacing = `${lerp(34, 2, n).toFixed(2)}px`;
      $("name").style.filter = blurF(lerp(26, 0, n));
      soft("handle", 12.8);
      soft("follow", 13.1);
      $("follow").querySelector(".mk").style.transform = `scaleX(${easeOutExpo(prog(t, 13.35, 13.7)).toFixed(4)})`;
    }

    // ── الفلاش ديال الانتقالات
    const fl = [[3.97, 0.55], [8.55, 0.3], [12.0, 0.4]].reduce((m, [a, k]) => Math.max(m, t >= a ? k * Math.exp(-(t - a) * 14) : 0), 0);
    show($("flash"), fl > 0.01);
    $("flash").style.opacity = fl.toFixed(3);
  }

  const FACES = ['900 100px "Alexandria"', '800 100px "Alexandria"', '600 40px "Alexandria"'];
  Promise.all(FACES.flatMap((f) => [document.fonts.load(f, "أستاذ الفلسفة"), document.fonts.load(f, "ZAKARIA 2 BAC")]))
    .then(() => document.fonts.ready).then(() => {
      const tl = gsap.timeline({ paused: true }), proxy = { f: 0 };
      tl.to(proxy, { f: FR, duration: DUR, ease: "none", onUpdate: () => render(Math.min(FR - 1, Math.round(proxy.f))) }, 0);
      render(0);
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    });
})();
