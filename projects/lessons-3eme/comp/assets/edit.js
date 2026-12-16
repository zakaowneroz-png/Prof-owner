// دروس المحلي — الثالثة إعدادي. كل المونطاج دالة ديال الوقت (ثواني على source-fixed).
// الفكرة: «ورقة الامتحان المحلي» كتطلع فوق الطبلة؛ كل جزء صفحة، والدروس كيتعمرو بمربع أصفر ملي كيتقالو.
// الحركة: هادئة (expo/cubic، spring damping ≥ 0.8).
window.EDIT = (() => {
  const FPS = 30, CLIP = 48.833, DUR = 51.2;
  const CAPS = window.CAPTIONS || [];
  const L = 2 / FPS;

  // jump cuts (من cuts.json): التكبير كيتبدل فكل قطعة باش يتخبى القطع
  const JUMPS = [6.167, 12.633, 15.267, 17.167, 18.333, 19.267, 24.1, 25.6, 26.4, 27.1, 32.733, 34.633, 35.367, 38.667, 40.6, 42.833, 43.0, 44.633];
  function zoom(t) {
    let i = 0; while (i < JUMPS.length && t >= JUMPS[i]) i++;
    return (i % 2 ? 1.07 : 1.0) + 0.006 * Math.sin(t * 0.45);
  }

  // الورقة: كتطلع مع «درس بدرس» وكتهبط مع الختام
  const SHEET_IN = 7.7 - L, SHEET_OUT = 42.3;
  // الأجزاء: [بداية، نهاية]
  const SEC = { s1: [12.6, 26.9], s2: [26.9, 35.2], s3: [35.2, SHEET_OUT] };
  // الدروس: الوقت ديال النطق
  const ROWS = {
    s1r1: 16.08, s1r2: 18.14, s1r3: 19.94, s1r4: 22.98, s1r5: 23.9, s1r6: 25.46,
    s2r1: 29.26, s2r2: 30.9, s2r3: 33.42,
    s3r1: 37.0, s3r2: 38.46, s3r3: 41.42,
  };

  const rise = (t, a, b, { dy = 50, blur = 8, out = 0.25 } = {}) => {
    const s = spring(t - a, { freq: 1.6, damping: 0.86 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(dy, 0, s) - 60 * x, o: clamp((t - a) * 6) * (1 - x), blur: lerp(blur, 0, clamp(s * 1.4)) + 8 * x, s: 1 };
  };
  const popIn = (t, a, b, out = 0.22) => { const s = spring(t - a, { freq: 1.8, damping: 0.84 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 7) * (1 - x), blur: 5 * x, s: lerp(0.7, 1, s) * (1 - 0.1 * x) }; };
  const draw = (t, a, d = 0.3) => ({ p: easeInOutCubic(prog(t, a, a + d)) });

  // ---------- الحركة المترابطة (مسودات الحركة) ----------
  // 4 أنماط بنفس الشكل: chain «سلسلة»، push «دفع»، spring «نابض»، slide «تقليب».
  // القاعدة: حتى عنصر ما كيتحرك بوحدو. الورقة كتجر اللي فوقها (تأخير صغير)، والسطور كيتبعو بعضياتهم.
  let MOTION = "chain";
  const setMotion = (m) => { MOTION = ["chain", "push", "spring", "slide"].includes(m) ? m : "chain"; };
  const PAGES = [["s0", SHEET_IN, 12.6], ["s1", 12.6, 26.9], ["s2", 26.9, 35.2], ["s3", 35.2, SHEET_OUT]];
  const ITEMS = { s0: ["ov1", "ov2", "ov3"], s1: ["s1h", "s1r1", "s1r2", "s1r3", "s1r4", "s1r5", "s1r6"],
    s2: ["s2h", "s2r1", "s2r2", "s2r3"], s3: ["s3h", "s3r1", "s3r2", "s3r3"] };

  function sheetY(t) {
    const d = t - SHEET_IN, out = 950 * easeInOutCubic(prog(t, SHEET_OUT, SHEET_OUT + 0.5));
    let y;
    if (MOTION === "push") y = 900 * (1 - spring(d, { freq: 1.5, damping: 0.8 }));
    else if (MOTION === "spring") y = 900 * (1 - spring(d, { freq: 1.25, damping: 0.8 }));
    else y = lerp(900, 0, easeOutExpo(prog(t, SHEET_IN, SHEET_IN + 0.8)));
    return (d < 0 ? 900 : y) + out;
  }
  // تبعية: العنصر كيبقى اللور على الورقة بـ lag ثانية (كيتجر معاها)
  const K = () => (MOTION === "spring" ? 0.55 : 0.3);
  const drag = (t, lag) => clamp((sheetY(t - lag) - sheetY(t)) * K(), -70, 70);

  // دخول/خروج كل عنصر فالصفحة؛ i = الترتيب فالصفحة، n = العدد
  function item(t, i, n, a, b, first) {
    const st = { on: true, x: 0, y: drag(t, 0.06 + 0.035 * i), o: 1, s: 1, r: 0 };
    const inT = first ? SHEET_IN + 0.3 : a;              // أول صفحة كتجي مع الورقة
    if (MOTION === "chain") {
      const d = t - (inT + (first ? 0.12 : 0.07) * i + (first ? 0 : 0.05)), sp = spring(d, { freq: 2.1, damping: 0.82 });
      st.y += 44 * (1 - sp); st.o = clamp(d * 6);
      const od = b - 0.34 + 0.045 * (n - 1 - i), p = easeInCubic(prog(t, od, od + 0.2));   // كيخرجو من التحت للفوق
      st.y -= 54 * p; st.o *= 1 - p;
    } else if (MOTION === "push") {
      if (!first) { const P = easeInOutCubic(prog(t, a - 0.15 + 0.03 * i, a + 0.45 + 0.03 * i)); st.y += 720 * (1 - P); st.o = clamp(P * 2.5); }
      else { const d = t - (inT + 0.08 * i); st.o = clamp(d * 6); st.y += 30 * (1 - spring(d, { freq: 2, damping: 0.82 })); }
      const P = easeInOutCubic(prog(t, b - 0.15 + 0.03 * i, b + 0.45 + 0.03 * i)); st.y -= 720 * P; st.o *= 1 - clamp(P * 1.6);
    } else if (MOTION === "spring") {
      const d = t - (inT + (first ? 0.1 : 0.06) * i + (first ? 0 : 0.04)), sp = spring(d, { freq: 1.7, damping: 0.8 });
      st.s = lerp(0.82, 1, sp); st.y += 34 * (1 - sp); st.o = clamp(d * 7);
      const od = b - 0.26 + 0.03 * (n - 1 - i), p = easeInCubic(prog(t, od, od + 0.2));
      st.s *= 1 - 0.1 * p; st.o *= 1 - p;
    } else {                                              // slide: الصفحة كتمشي لليمين والجديدة كتجي من اليسار
      if (!first) { const P = easeInOutCubic(prog(t, a - 0.2 + 0.035 * i, a + 0.32 + 0.035 * i)); st.x -= 1000 * (1 - P); }
      else { const d = t - (inT + 0.08 * i); st.o = clamp(d * 6); st.x -= 60 * (1 - spring(d, { freq: 2, damping: 0.84 })); }
      const P = easeInOutCubic(prog(t, b - 0.2 + 0.035 * i, b + 0.32 + 0.035 * i)); st.x += 1000 * P;
    }
    st.on = st.o > 0.002;
    return st;
  }
  // الورقة كتتفاعل مع تبديل الصفحة (push: كتنزل شوية تحت الضغط، slide: كتميل مع الاتجاه)
  function sheetReact(t) {
    let y = 0, r = 0;
    for (const [, a] of PAGES.slice(1)) {
      if (MOTION === "push") y += 22 * Math.sin(Math.PI * prog(t, a - 0.15, a + 0.5));
      if (MOTION === "slide") r += 1.1 * Math.sin(Math.PI * prog(t, a - 0.2, a + 0.45));
    }
    return { y, r };
  }

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    { const R = sheetReact(t);
      S("sheet", { on: t >= SHEET_IN - 0.01 && t < SHEET_OUT + 0.5, y: sheetY(t) + R.y, r: R.r, o: 1, blur: 0, s: 1 }); }
    S("hdrMk", draw(t, SHEET_IN + 0.45, 0.35));
    PAGES.forEach(([k, a, b], pi) => {
      const first = pi === 0, ids = ITEMS[k];
      S(k, { on: t >= (first ? SHEET_IN : a - 0.25) && t < b + 0.6, y: 0, o: 1, s: 1 });
      ids.forEach((id, i) => S(id, item(t, i, ids.length, a, b, first)));
      if (!first) S(k + "Mk", draw(t, a + (MOTION === "chain" ? 0.3 : 0.4), 0.32));
    });
    S("s1pts", popIn(t, 14.1 - L, SEC.s1[1] + 0.6));
    // علامة الصح: المربع كيتعمر، ومن بعد النص كيتسود، والسطر اللي تحتو كيتهز شوية (سلسلة)
    for (const id in ROWS) {
      const a = ROWS[id] - L, d = t - a;
      S(id + "ck", popIn(t, a, 99));
      const kick = d > 0 ? Math.exp(-7 * d) * Math.sin(12 * d) : 0;
      S(id + "tx", { on: true, x: (MOTION === "spring" ? 16 : 8) * kick, y: 0, o: lerp(0.38, 1, clamp((d - 0.05) * 6)), blur: 0, s: 1 });
      const nx = id.slice(0, 3) + (+id[3] + 1);
      if (els[nx] && d > 0.05) els[nx].y += (MOTION === "spring" ? 6 : 3) * Math.exp(-8 * (d - 0.05)) * Math.sin(12 * (d - 0.05));
    }
    // بطاقة الختام
    const eIn = CLIP;
    S("endSheet", { on: tt >= eIn, y: 1920 * (1 - easeOutExpo(prog(tt, eIn, eIn + 0.6))) });
    S("endLogo", popIn(tt, eIn + 0.35, 999)); S("endName", rise(tt, eIn + 0.5, 999, { dy: 40 })); S("endHandle", rise(tt, eIn + 0.62, 999, { dy: 30 }));
    S("endCta", rise(tt, eIn + 0.8, 999, { dy: 30 })); S("endCtaMk", draw(tt, eIn + 1.05, 0.35));
    return els;
  }

  // ---------- الترجمة ----------
  const ZONE_TOP = { full: 1190, top: 120 };
  function wordState(t, start) {
    const d = t - (start - L), s = spring(d, { freq: 1.9, damping: 0.82 });
    return { y: lerp(46, 0, s), blur: lerp(8, 0, clamp(s * 1.4)), o: clamp(d * 8), mk: easeOutCubic(prog(t, start + 0.04, start + 0.3)) };
  }
  const firstOf = (c) => (c.t1.length ? c.t1[0] : c.t2[0]);
  const EXIT = CAPS.map((c, i) => {
    const next = CAPS[i + 1] ? firstOf(CAPS[i + 1]) - L - 0.02 : Infinity, last = (c.t2.length ? c.t2 : c.t1).at(-1);
    const a = Math.max(last + 0.1, Math.min(c.out, next - 0.24));
    return { a, b: Math.max(a + 0.16, Math.min(a + 0.28, next)) };
  });
  function capState(c, t, i) {
    const X = EXIT[i], p = easeInCubic(prog(t, X.a, X.b));
    return { visible: t >= firstOf(c) - 0.1 && t < X.b + 0.02 && t < CLIP, top: ZONE_TOP[c.zone || "full"],
      exit: { y: -90 * p, blur: 10 * p, o: 1 - p },
      l1: c.t1.map((s) => wordState(t, s)), l2: c.t2.map((s) => wordState(t, s)) };
  }

  function sceneAt(f) {
    const tt = f / FPS, t = Math.min(tt, CLIP - 0.001);
    return { t: tt, zoom: zoom(t), footOn: tt < CLIP + 0.7, ui: ui(t, tt), caps: CAPS.map((c, i) => capState(c, tt, i)) };
  }
  return { FPS, DUR, CLIP, CAPS, sceneAt, setMotion };
})();
