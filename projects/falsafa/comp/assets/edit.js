// أخطاء الفلسفة — the whole edit is a pure function of time (rough-cut v3 timeline, seconds).
// Concept: «عدّاد النقطة» — the corrector's grade (red felt pen) drops 20 → 16 → 11 → 7, then back to 20.
// Motion brief (user): smooth and calm — expo/cubic eases, springs with damping ≥ 0.8, no shakes.
window.EDIT = (() => {
  const FPS = 30, CLIP = 42.2, DUR = 44.6;
  const CAPS = window.CAPTIONS || [];
  const L = 2 / FPS;
  const RED = "#E10600";

  // scene windows
  const SC = { hook: [0, 5.3], full1: [5.3, 9.867], paper1: [9.867, 13.3], green: [13.3, 19.567], full2: [19.567, 22.833],
    band: [22.833, 27.733], paper2: [27.733, 33.333], full3: [33.333, CLIP] };
  const inS = (t, k) => t >= SC[k][0] && t < SC[k][1];
  const JUMPS = [1.933, 18.067, 21.967, 24.9, 31.567];

  // ---------- footage framings ----------
  const FULL = (k) => ({ x: 0, y: 0, w: 1080, h: 1920, r: 0, k, ax: 540, ay: 600, fx: 540, fy: 600, bw: 0 });
  const HOOKC = { x: 290, y: 70, w: 500, h: 560, r: 36, k: 0.62, ax: 250, ay: 250, fx: 540, fy: 640, bw: 5 };
  const CARD = { x: 718, y: 80, w: 300, h: 380, r: 32, k: 0.40, ax: 150, ay: 175, fx: 540, fy: 600, bw: 5 };
  const BAND = { x: 60, y: 130, w: 960, h: 640, r: 40, k: 0.92, ax: 480, ay: 270, fx: 540, fy: 600, bw: 0 };
  const lerpBox = (a, b, p) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], p); return o; };
  const ease = easeInOutCubic;
  function punch(t) {
    let i = 0; while (i < JUMPS.length && t >= JUMPS[i]) i++;
    return (i % 2 ? 1.07 : 1.0) + 0.008 * Math.sin(t * 0.45);
  }
  function footage(t) {
    const F = FULL(punch(t)), mo = (a, b, A, B) => lerpBox(A, B, ease(prog(t, a, b)));
    const base = { o: 1, full: false, bg: 0 };
    if (t < 4.95) return { ...base, box: HOOKC, bg: 1 };
    if (t < 5.4) return { ...base, box: mo(4.95, 5.4, HOOKC, F), bg: 1 - prog(t, 4.95, 5.4) };
    if (t < 9.867) return { ...base, box: F, full: true };
    if (t < 10.35) return { ...base, box: mo(9.867, 10.35, F, CARD) };
    if (t < 19.42) return { ...base, box: CARD };
    if (t < 19.9) return { ...base, box: mo(19.42, 19.9, CARD, F) };
    if (t < 22.833) return { ...base, box: F, full: t >= 19.7 };
    if (t < 23.3) return { ...base, box: mo(22.833, 23.3, F, BAND) };
    if (t < 27.733) return { ...base, box: BAND };
    if (t < 33.333) return { ...base, box: CARD };
    if (t < 33.8) return { ...base, box: mo(33.333, 33.8, CARD, F), full: t >= 33.6 };
    if (t < CLIP) return { ...base, box: F, full: true };
    return { ...base, box: F, o: 0 };
  }
  // zoom-blur match cut into the conclusion sheet
  function camera(t) {
    const at = 27.733;
    if (t >= at - 0.26 && t < at) { const p = easeInCubic(prog(t, at - 0.26, at)); return { s: 1 + 0.5 * p, blur: 16 * p, f: { x: 540, y: 460 } }; }
    if (t >= at && t < at + 0.55) { const q = easeOutExpo(prog(t, at, at + 0.55)); return { s: lerp(1.18, 1, q), blur: lerp(12, 0, q), f: { x: 540, y: 900 } }; }
    return { s: 1, blur: 0, f: { x: 540, y: 960 } };
  }
  function bgs(t) {
    const g0 = 13.3, iris = 9.867;
    return {
      paper1: t >= iris && t < 13.8, paper1R: lerp(0, 2700, easeInOutCubic(prog(t, iris, iris + 0.5))),
      green: t >= g0 && t < 19.9, greenY: 1920 * (1 - easeOutExpo(prog(t, g0, g0 + 0.6))), greenO: 1 - prog(t, 19.5, 19.9),
      dark: t >= 22.833 && t < 27.8, darkY: 1920 * (1 - easeOutExpo(prog(t, 22.833, 23.4))),
      paper2: t >= 27.733 && t < 33.8, paper2O: 1 - prog(t, 33.45, 33.8),
    };
  }

  // ---------- element states (smooth: damping 0.85) ----------
  function rise(t, a, b, { dy = 50, blur = 8, out = 0.25 } = {}) {
    const s = spring(t - a, { freq: 1.6, damping: 0.86 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(dy, 0, s) - 70 * x, o: clamp((t - a) * 6) * (1 - x), blur: lerp(blur, 0, clamp(s * 1.4)) + 8 * x, s: 1 };
  }
  const popIn = (t, a, b, out = 0.22) => { const s = spring(t - a, { freq: 1.8, damping: 0.82 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 7) * (1 - x), blur: 5 * x, s: lerp(0.8, 1, s) * (1 - 0.1 * x) }; };
  const draw = (t, a, d = 0.32) => ({ p: easeInOutCubic(prog(t, a, a + d)) });   // pen / highlighter progress
  // floating chip: glides in from (dx,dy) and keeps a slow, tiny drift (never jittery)
  const glide = (t, a, b, dx, dy, ph) => { const p = easeOutExpo(prog(t, a, a + 0.9)), x = easeInCubic(prog(t, b - 0.25, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(dy, 0, p) + 6 * Math.sin(t * 1.1 + ph) - 60 * x, x: lerp(dx, 0, p) + 5 * Math.cos(t * 0.9 + ph),
      o: clamp((t - a) * 5) * (1 - x), blur: lerp(10, 0, p) + 6 * x, s: 1, r: lerp(-8, 0, p) + 1.2 * Math.sin(t * 0.8 + ph) }; };

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    // HOOK — the national-exam sheet rises, the red pen marks three mistakes and writes 7/20
    { const pIn = easeOutExpo(prog(t, 0.05, 0.85)), pOut = easeInOutCubic(prog(t, 4.95, 5.35));
      S("sheet", { on: t < 5.35, y: lerp(1300, 0, pIn) + 1400 * pOut, o: 1, blur: 0, s: 1 }); }
    S("hx1", draw(t, 1.0 - L, 0.28)); S("hx2", draw(t, 1.2 - L, 0.28)); S("hx3", draw(t, 1.36 - L, 0.28));
    S("hu1", draw(t, 0.95, 0.3)); S("hu2", draw(t, 1.15, 0.3)); S("hu3", draw(t, 1.31, 0.3));
    S("hCircle", draw(t, 3.34 - L, 0.5)); S("h7", draw(t, 3.5, 0.4)); S("hSubjMk", draw(t, 4.66 - L, 0.3));
    // FULL 1
    S("chip1", rise(t, 5.26 - L, 9.8, { dy: -30 }));
    // PAPER 1 — what the corrector looks for
    const o1 = 13.25;
    S("t1Title", rise(t, 10.0, o1)); S("t1TitleMk", draw(t, 10.25, 0.3));
    S("t1Box", rise(t, 10.2, o1, { dy: 60 }));
    S("t1rA", popIn(t, 10.76 - L, o1)); S("t1rAMk", draw(t, 11.0, 0.35)); S("t1rAck", popIn(t, 11.12, o1));
    S("t1rB", popIn(t, 12.06 - L, o1)); S("t1rBst", draw(t, 12.4, 0.3)); S("t1rBx", draw(t, 12.62, 0.25));
    // GREEN — the thesis is not tied to the question; ideas thrown around, no wording
    const o2 = 19.45;
    S("t2Title", rise(t, 13.62 - L, o2)); S("t2TitleMk", draw(t, 13.9, 0.3));
    S("t2Pair", { on: t >= 14.4 && t < o2, y: 0, o: 1 - prog(t, o2 - 0.25, o2), blur: 0, s: 1 });
    S("t3Row", { on: t >= 23.7 && t < 27.7, y: 0, o: 1 - prog(t, 27.45, 27.7), blur: 0, s: 1 });
    S("t2cA", popIn(t, 14.54 - L, o2)); S("t2cB", popIn(t, 15.04 - L, o2));
    S("t2link", draw(t, 14.36, 0.5)); S("t2x", draw(t, 15.15, 0.3));
    S("t2f1", glide(t, 16.28 - L, o2, 260, -160, 0)); S("t2f2", glide(t, 16.78 - L, o2, -220, -200, 2)); S("t2f3", glide(t, 17.38 - L, o2, 240, 140, 4));
    S("t2noW", rise(t, 17.98 - L, o2, { dy: 30 })); S("t2wave", draw(t, 18.34 - L, 0.45));
    // BAND — memorising + method are not enough, you must understand
    const o3 = 27.7;
    S("t3a", popIn(t, 23.86 - L, o3)); S("t3plus", popIn(t, 24.5, o3)); S("t3b", popIn(t, 24.84 - L, o3));
    S("t3no", popIn(t, 25.52 - L, o3)); S("t3x", draw(t, 25.6, 0.28));
    S("t3need", rise(t, 26.38 - L, o3, { dy: 40 })); S("t3needMk", draw(t, 27.14 - L, 0.3));
    // PAPER 2 — the conclusion: no synthesis of the results
    const o4 = 33.3;
    S("t4Title", rise(t, 28.0, o4)); S("t4TitleMk", draw(t, 28.25, 0.3));
    S("t4Sheet", rise(t, 28.62 - L, o4, { dy: 80 }));
    S("t4Box", popIn(t, 29.62 - L, o4)); S("t4q", draw(t, 30.24, 0.5));
    S("t4Row", rise(t, 31.42 - L, o4, { dy: 30 })); S("t4u", draw(t, 32.48 - L, 0.4));
    // FULL 3 — CTA
    S("icSend", popIn(t, 36.42 - L, 42.15)); S("icSub", popIn(t, 37.72 - L, 42.15));
    S("cmt", rise(t, 38.4 - L, 42.15, { dy: 60 })); S("cmtW", draw(t, 39.04 - L, 0.45));
    // end card
    const eIn = CLIP;
    S("endSheet", { on: tt >= eIn, y: 1920 * (1 - easeOutExpo(prog(tt, eIn, eIn + 0.6))) });
    S("endLogo", popIn(tt, eIn + 0.35, 999)); S("endName", rise(tt, eIn + 0.5, 999, { dy: 40 })); S("endHandle", rise(tt, eIn + 0.62, 999, { dy: 30 }));
    S("endCta", rise(tt, eIn + 0.8, 999, { dy: 30 })); S("endCtaMk", draw(tt, eIn + 1.05, 0.35));
    return els;
  }

  // ---------- the grade counter (corrector's red felt pen) ----------
  const GRADES = [{ at: 5.45, v: "20", tag: null, first: true }, { at: 7.66 - L, v: "16", tag: "−4" }, { at: 18.8 - L, v: "11", tag: "−5" },
    { at: 30.86 - L, v: "7", tag: "−4" }, { at: 40.92 - L, v: "20", tag: "+13", final: true }];
  function grade(t) {
    const on = t >= 5.35 && t < CLIP;
    let i = -1; while (i + 1 < GRADES.length && t >= GRADES[i + 1].at) i++;
    const pin = easeOutExpo(prog(t, 5.35, 5.95));
    const st = { on, y: lerp(-60, 0, pin), o: clamp((t - 5.35) * 5) * (1 - prog(t, CLIP - 0.2, CLIP)), cur: null, prev: null, strike: 0, move: 0, write: 0, circle: 0, tag: null };
    if (i < 0) return st;
    const G = GRADES[i], d = t - G.at;
    st.cur = G.v;
    if (G.first) { st.write = easeInOutCubic(clamp(d / 0.55)); return st; }
    st.prev = GRADES[i - 1].v;
    st.strike = easeInOutCubic(clamp(d / 0.25));                 // red line through the old grade
    st.move = easeInOutCubic(clamp((d - 0.2) / 0.5));            // old grade slides up-left, shrinks
    st.write = easeInOutCubic(clamp((d - 0.3) / 0.6));           // new grade is written
    if (G.final) st.circle = easeInOutCubic(clamp((d - 0.85) / 0.55));
    const ti = clamp(d * 5) * (1 - easeInCubic(clamp((d - 1.6) / 0.3)));
    st.tag = ti > 0 ? { text: G.tag, o: ti, y: lerp(20, 0, easeOutExpo(clamp(d * 2))), good: !!G.final } : null;
    return st;
  }

  // ---------- captions ----------
  const ZONE_TOP = { hook: 660, full: 1190 };
  const zoneAt = (t) => (t < 5.3 ? "hook" : t < 9.867 ? "full" : t < 19.567 ? null : t < 22.833 ? "full" : t < 33.333 ? null : t < CLIP ? "full" : null);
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
    return { visible: t >= firstOf(c) - 0.1 && t < X.b + 0.02, exit: { y: -90 * p, blur: 10 * p, o: 1 - p },
      l1: c.t1.map((s) => wordState(t, s)), l2: c.t2.map((s) => wordState(t, s)) };
  }

  function sceneAt(f) {
    const tt = f / FPS, t = Math.min(tt, CLIP - 0.001);
    return { t: tt, foot: footage(tt < CLIP ? tt : 99), cam: camera(t), bg: bgs(tt), ui: ui(t, tt), grade: grade(tt),
      zone: zoneAt(tt), caps: CAPS.map((c, i) => capState(c, tt, i)) };
  }
  return { FPS, DUR, CLIP, CAPS, ZONE_TOP, RED, sceneAt };
})();
