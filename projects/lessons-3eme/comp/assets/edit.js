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

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    // الورقة
    { const pin = easeOutExpo(prog(t, SHEET_IN, SHEET_IN + 0.8)), pout = easeInOutCubic(prog(t, SHEET_OUT, SHEET_OUT + 0.5));
      S("sheet", { on: t >= SHEET_IN - 0.01 && t < SHEET_OUT + 0.5, y: lerp(900, 0, pin) + 950 * pout, o: 1, blur: 0, s: 1 }); }
    S("hdrMk", draw(t, SHEET_IN + 0.5, 0.35));
    // الأجزاء
    for (const k in SEC) {
      const [a, b] = SEC[k];
      S(k, rise(t, a, b, { dy: 70, out: 0.3 }));
      S(k + "Mk", draw(t, a + 0.35, 0.32));
    }
    // نظرة عامة على الأجزاء التلاتة فاش كتطلع الورقة
    S("s0", { on: t >= SHEET_IN && t < SEC.s1[0], y: 0, o: 1 - easeInCubic(prog(t, SEC.s1[0] - 0.25, SEC.s1[0])), blur: 0, s: 1 });
    [8.2, 8.5, 8.8].forEach((a, i) => S("ov" + (i + 1), rise(t, a, 99, { dy: 40 })));
    S("s1pts", popIn(t, 14.1 - L, SEC.s1[1]));
    for (const id in ROWS) {
      const a = ROWS[id] - L;
      S(id + "ck", popIn(t, a, 99));
      S(id + "tx", { on: true, y: 0, o: lerp(0.38, 1, clamp((t - a) * 6)), blur: 0, s: 1 });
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
  return { FPS, DUR, CLIP, CAPS, sceneAt };
})();
