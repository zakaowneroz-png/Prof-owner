// فيديو 6 «باقي الوقت؟ لا، أجي نصدمك» — the whole edit is a pure function of time (montage-1 timeline, seconds).
// Big idea: «العدّاد ديال الشهور» — a glass card behind the teacher: 6 شهور → struck by رمضان / العطلة / الفروض → 3 شهور ونص.
// Motion brief: calm and professional, one element moving at a time, expo/cubic eases, springs damping ≥ 0.82.
window.EDIT = (() => {
  const FPS = 30, CLIP = 35.166, DUR = 37.666;
  const CAPS = window.CAPTIONS || [];
  const L = 2 / FPS;

  // section cuts (punch-in alternates to hide the jump)
  const JUMPS = [4.29, 10.62, 17.48, 21.563, 25.353, 29.223];
  function punch(t) { let i = 0; while (i < JUMPS.length && t >= JUMPS[i]) i++; return i % 2 ? 1.05 : 1.0; }

  const rise = (t, a, b, { dy = 50, blur = 8, out = 0.25 } = {}) => {
    const s = spring(t - a, { freq: 1.6, damping: 0.86 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(dy, 0, s) - 60 * x, o: clamp((t - a) * 6) * (1 - x), blur: lerp(blur, 0, clamp(s * 1.4)) + 8 * x, s: 1 };
  };
  const popIn = (t, a, b, out = 0.22) => { const s = spring(t - a, { freq: 1.8, damping: 0.84 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 7) * (1 - x), blur: 5 * x, s: lerp(0.86, 1, s) * (1 - 0.08 * x) }; };
  const draw = (t, a, d = 0.32) => ({ p: easeInOutCubic(prog(t, a, a + d)) });
  // big words rising from behind the head (they sit under the cut-out)
  const behind = (t, a, b) => { const s = spring(t - a, { freq: 1.4, damping: 0.88 }), x = easeInCubic(prog(t, b - 0.35, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(220, 0, s) + 160 * x, o: clamp((t - a) * 5) * (1 - x), blur: lerp(10, 0, clamp(s * 1.3)) + 6 * x, s: 1 }; };

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    // the counter card lives behind the teacher from frame 0 until the CTA
    // rises from behind the teacher's head and settles above it (never under the hair)
    const cIn = spring(t - 0.05, { freq: 0.9, damping: 0.9 }), cOut = easeInCubic(prog(t, 24.783, 25.133));
    S("card", { on: t < 25.133, y: lerp(420, 0, cIn) + 380 * cOut, o: clamp(t * 6) * (1 - cOut), blur: 0, s: 1 });
    S("cLabel", { on: true, y: 0, o: 1, s: 1 });
    // phase A (0 → 10.5): «6 شهور»
    S("cSix", { on: t < 10.62, y: 0, o: 1 - prog(t, 10.3, 10.62), s: 1 });
    S("cAsk", { on: t < 3.12, y: 0, o: clamp((t - 0.6) * 4) * (1 - prog(t, 2.95, 3.12)), s: 1 });
    S("cSixX", draw(t, 7.87 - L, 0.35));
    S("p1", popIn(t, 4.87 - L, 10.4)); S("p1x", draw(t, 5.2, 0.3));
    S("p2", popIn(t, 6.89 - L, 10.4)); S("p2x", draw(t, 7.08, 0.3));
    S("p3", popIn(t, 7.27 - L, 10.4)); S("p3x", draw(t, 7.5, 0.3));
    // phase B (10.6 → CTA): the card keeps «3 شهور ونص»
    S("cNew", rise(t, 10.5, 99, { dy: 40 }));
    S("cRing", { on: t >= 18.2 && t < 19.6, y: 0, o: clamp((t - 18.2) * 5) * (1 - prog(t, 19.2, 19.6)), s: 1 });
    // the reveal on the chest: «3 شهور ونص»
    S("big", popIn(t, 8.57 - L, 10.55, 0.3)); S("bigMk", draw(t, 8.5, 0.05));
    // hook: level words rise from behind the head
    S("bBac", behind(t, 0.48 - L, 2.45)); S("bFirst", behind(t, 1.06 - L, 2.6));
    // the answer, said in June
    S("ans", rise(t, 23.333 - L, 25.183, { dy: 60 })); S("ansOk", popIn(t, 23.803, 25.183)); S("ansMk", draw(t, 24.203, 0.45));
    // CTA
    S("icSend", popIn(t, 25.933 - L, 29.133)); S("icPrep", popIn(t, 28.633 - L, 29.133, 0.15));
    S("phone", rise(t, 30.513 - L, 35.133, { dy: 120, out: 0.3 }));
    // end card
    const eIn = CLIP;
    S("endSheet", { on: tt >= eIn, y: 1920 * (1 - easeOutExpo(prog(tt, eIn, eIn + 0.6))) });
    S("endLogo", popIn(tt, eIn + 0.35, 999)); S("endName", rise(tt, eIn + 0.5, 999, { dy: 40 })); S("endHandle", rise(tt, eIn + 0.62, 999, { dy: 30 }));
    S("endCta", rise(tt, eIn + 0.8, 999, { dy: 30 })); S("endCtaMk", draw(tt, eIn + 0.8, 0.3));
    return els;
  }

  // captions: chest height; hidden while a front graphic owns that zone
  const ZONE_TOP = { full: 1190 };
  const zoneAt = (t) => ((t >= 8.5 && t < 10.6) || (t >= 23.333 && t < 25.183) || t >= CLIP ? null : "full");
  function wordState(t, start) {
    const d = t - (start - L), s = spring(d, { freq: 1.9, damping: 0.84 });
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
    return { visible: t >= firstOf(c) - 0.1 && t < X.b + 0.02, exit: { y: -90 * p, blur: 10 * p, o: 1 - p },
      l1: c.t1.map((s) => wordState(t, s)), l2: c.t2.map((s) => wordState(t, s)) };
  }

  // «الوقت كيتكتك»: darkness closes in with each lost chunk of time, light returns on «بدا من دابا»
  const DARK = [[4.87, 0.35], [6.89, 0.55], [7.27, 0.7], [8.57, 0.85]];
  function vignette(t) {
    let v = 0;
    for (const [a, lv] of DARK) v = lerp(v, lv, easeInOutCubic(prog(t, a - L, a + 0.6)));
    return v * (1 - easeInOutCubic(prog(t, 21.563, 22.733)));
  }
  // «التجميد» on «شهر 6»: half a second frozen in black and white
  const FZ = [18.6, 18.8];
  function freeze(t) {
    const on = easeOutCubic(prog(t, FZ[0], FZ[0] + 0.08)), off = easeInOutCubic(prog(t, FZ[1], FZ[1] + 0.25));
    return { g: on * (1 - off), frame: on * (1 - easeInCubic(prog(t, FZ[1], FZ[1] + 0.15))) };
  }
  // the Instagram profile zooms onto the «الأولى باك / الثانية باك» highlights
  const phoneZoom = (t) => easeInOutCubic(prog(t, 32.333, 33.433));

  function sceneAt(f) {
    const tt = f / FPS, t = Math.min(tt, CLIP - 0.001);
    return { t: tt, k: punch(t), vig: vignette(t), fz: freeze(t), pz: phoneZoom(t), footOn: tt < CLIP, ui: ui(t, tt), zone: zoneAt(tt), caps: CAPS.map((c, i) => capState(c, tt, i)) };
  }
  return { FPS, DUR, CLIP, CAPS, ZONE_TOP, sceneAt };
})();
