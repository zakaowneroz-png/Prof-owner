// IMG_1428 · دليل الجهوي — 6 tips. The whole edit is a pure function of time (rough-cut timeline, s).
window.EDIT = (() => {
  const FPS = 30, CLIP = 100.0333, DUR = 102.35;
  const CAPS = window.CAPTIONS || [];
  const JUMPS = [1.8, 2.567, 4.3, 5.133, 6.0, 11.933, 14.8, 20.467, 21.333, 21.9, 22.933, 23.8, 24.733, 26.6, 28.0, 30.8, 36.0, 36.967, 39.033, 39.8, 40.533, 43.2, 46.4, 49.5, 52.533, 54.7, 56.367, 61.767, 68.2, 70.667, 71.367, 74.2, 74.933, 75.767, 76.067, 77.133, 78.167, 79.633, 81.933, 82.967, 83.9, 85.7, 88.7, 89.6, 94.033, 94.9, 99.067];
  const KICKS = [3.48, 23.24, 24.2, 26.78, 93.1, 94.62, 100.92];
  // the design (captions, words, graphics) was timed on an audio track that drifted ~20 ms per cut;
  // SEG maps true video time -> design time, segment by segment: [trueStart, designStart]
  const SEG = [[0, 0.0213], [1.8, 1.856], [2.5667, 2.6239], [4.3, 4.3947], [5.1333, 5.2693], [6.0, 6.144], [11.9333, 12.1173], [14.8, 14.9973], [20.4667, 20.6719], [21.3333, 21.5466], [21.9, 22.1227], [22.9333, 23.1893], [23.8, 24.064], [24.7333, 25.024], [26.6, 26.9013], [28.0, 28.3307], [30.8, 31.168], [36.0, 36.3947], [36.9667, 37.3759], [39.0333, 39.4453], [39.8, 40.2133], [40.5333, 40.9813], [43.2, 43.6693], [46.4, 46.8907], [49.5, 50.0267], [52.5333, 53.0986], [54.7, 55.2747], [56.3667, 57.4933], [61.7667, 62.9333], [68.2, 69.3973], [70.6667, 71.8719], [71.3667, 72.5973], [74.2, 75.456], [74.9333, 76.224], [75.7667, 77.0986], [76.0667, 77.4399], [77.1333, 78.528], [78.1667, 79.5946], [79.6333, 81.0666], [81.9333, 83.392], [82.9667, 84.4586], [83.9, 85.4186], [85.7, 87.2532], [88.7, 91.456], [89.6, 92.3947], [94.0333, 96.8533], [94.9, 97.728], [99.0667, 101.9002]];
  const toD = (t) => { let i = SEG.length - 1; while (i > 0 && SEG[i][0] > t) i--; return t + (SEG[i][1] - SEG[i][0]); };
  const LIFT = 392; // behind words sit high in the frame (brand: level 4)

  // ---------- footage framings ----------
  const FULL = (k) => ({ x: 0, y: 0, w: 1080, h: 1920, r: 0, k, ax: 540, ay: 600, fx: 540, fy: 600, bw: 0 });
  const CARD = { x: 72, y: 268, w: 300, h: 380, r: 32, k: 0.40, ax: 150, ay: 175, fx: 540, fy: 600, bw: 5 };
  const BAND = { x: 60, y: 300, w: 960, h: 560, r: 40, k: 0.92, ax: 480, ay: 250, fx: 540, fy: 560, bw: 0 };
  const lerpBox = (a, b, p) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], p); return o; };
  function punch(t) {
    let i = 0; while (i < JUMPS.length && t >= JUMPS[i]) i++;
    const kicks = KICKS.reduce((a, at) => a + 0.025 * Math.max(0, kick(t - at + 0.03, { freq: 1.2, decay: 4 })), 0);
    return (i % 2 ? 1.075 : 1.0) + 0.008 * Math.sin(t * 0.5) + kicks;
  }
  const pop = (t, a) => { const s = spring(t - a, { freq: 1.8, damping: 0.72 }); return { s: lerp(0.86, 1, s), o: clamp((t - a) * 6) }; };

  function footage(t, tt) {
    const F = FULL(punch(tt)), mo = (a, b, A, B) => lerpBox(A, B, easeInOutCubic(prog(t, a, b)));
    const base = { clip: 0, dim: 0, o: 1, s: 1, full: false };
    if (t < 5.06) return { ...base, box: F, full: true };
    if (t < 21.85) { const p = pop(t, 5.06); return { ...base, box: CARD, s: p.s }; }
    if (t < 22.25) return { ...base, box: mo(21.85, 22.25, CARD, F) };
    if (t < 30.95) return { ...base, box: F, full: true };
    if (t < 31.35) { const e = easeInCubic(prog(t, 30.95, 31.35)); return { ...base, box: F, clip: 1920 * e, dim: 0.5 * e, full: true }; }
    if (t < 56.75) { const p = pop(t, 31.35); return { ...base, box: CARD, s: p.s, o: p.o }; }
    if (t < 57.2) { const q = easeInOutCubic(prog(t, 56.75, 57.2)); return { ...base, box: CARD, s: 1 + 0.06 * Math.sin(Math.PI * q) }; }
    if (t < 76.85) return { ...base, box: CARD };
    if (t < 77.3) return { ...base, box: mo(76.85, 77.3, CARD, BAND) };
    if (t < 90.1) return { ...base, box: BAND };
    if (t < 90.5) return { ...base, box: mo(90.1, 90.5, BAND, F) };
    if (tt < CLIP) return { ...base, box: F, full: true };
    return { ...base, box: F, o: 0 };
  }
  const ZB = [{ at: 5.06, f1: { x: 540, y: 640 }, f2: { x: 222, y: 460 } }];
  function camera(t) {
    for (const z of ZB) {
      if (t >= z.at - 0.28 && t < z.at) { const p = easeInCubic(prog(t, z.at - 0.28, z.at)); return { s: 1 + 0.85 * p, blur: 22 * p, f: z.f1 }; }
      if (t >= z.at && t < z.at + 0.6) { const q = spring(t - z.at, { freq: 1.4, damping: 0.78 }); return { s: lerp(1.3, 1, q), blur: lerp(14, 0, clamp(q * 1.3)), f: z.f2 }; }
    }
    return { s: 1, blur: 0, f: { x: 540, y: 960 } };
  }
  function bgs(t) {
    return {
      paper1: t >= 5.06 && t < 22.3,
      green: t >= 30.95 && t < 57.3,
      paper2: t >= 56.75 && t < 77.4, paper2R: lerp(0, 2700, easeInCubic(prog(t, 56.75, 57.2))),
      dark: t >= 76.85 && t < 90.6, darkY: 1920 * (1 - easeOutCubic(prog(t, 76.85, 77.3))),
    };
  }

  // ---------- element states ----------
  function rise(t, a, b, { dy = 60, blur = 10, out = 0.22 } = {}) {
    const s = spring(t - a, { freq: 1.9, damping: 0.7 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(dy, 0, s) - 90 * x, o: clamp((t - a) * 7) * (1 - x), blur: lerp(blur, 0, clamp(s * 1.4)) + 10 * x, s: 1 };
  }
  const popIn = (t, a, b, out = 0.2) => { const s = spring(t - a, { freq: 2.2, damping: 0.55 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 8) * (1 - x), blur: 6 * x, s: lerp(0.6, 1, s) * (1 - 0.15 * x) }; };
  const marker = (t, a, d = 0.28) => ({ p: easeOutCubic(prog(t, a, a + d)) });
  const L = 2 / FPS;

  // tracker: which tip is current (graphic scenes only)
  const TIPS = [[5.06, 21.85], [21.9, 30.95], [30.95, 56.75], [56.75, 76.85], [76.85, 90.1], [90.1, 96.74]];
  const tipAt = (t) => TIPS.findIndex(([a, b]) => t >= a && t < b);
  const trackerOn = (t) => (t >= 5.3 && t < 21.8) || (t >= 31.4 && t < 90.05);

  const BEHIND = [
    { id: "b1", text: "نقاط كبار", a: 2.76, b: 5.0, size: 161, y: 520, mk: true },
    { id: "b2", text: "استخرج", a: 23.24, b: 24.18, size: 165, y: 520, mk: true },
    { id: "b3", text: "حدد", a: 24.2, b: 26.74, size: 255, y: 540, mk: true },
    { id: "b4", text: "«النص»", a: 26.78, b: 30.36, size: 212, y: 530, mk: false, yellow: true },
    { id: "b5", text: "الدليل", a: 30.4, b: 30.95, size: 185, y: 530, mk: true },
    { id: "b6", text: "سؤال خاوي؟", a: 93.1, b: 94.58, size: 123, y: 520, mk: true },
    { id: "b7", text: "0.5 > 0", a: 94.62, b: 96.7, size: 221, y: 540, mk: false, yellow: true, ltr: true },
  ];
  const SUBJ = []; // words sit above the head now: no subject cut-out needed

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    S("chips", rise(t, 0.25, 2.6, { dy: -40 }));
    S("tracker", { on: trackerOn(t), y: 0, o: Math.min(clamp((t - 5.3) * 4), 1), blur: 0, s: 1 });
    // T1 — الفرضية (paper)
    const o1 = 21.8;
    S("t1Title", rise(t, 5.15, o1, { dy: 50 })); S("t1TitleMk", marker(t, 5.45));
    S("t1Box", rise(t, 7.12 - L, o1, { dy: 60 }));
    S("t1Line2", rise(t, 8.82 - L, o1, { dy: 30 }));
    S("t1f1", popIn(t, 12.98 - L, o1)); S("t1f2", popIn(t, 13.58 - L, o1)); S("t1f3", popIn(t, 15.64 - L, o1));
    S("t1Check", rise(t, 16.94 - L, o1, { dy: 40 }));
    S("t1c1", popIn(t, 18.18 - L, o1)); S("t1c2", popIn(t, 19.72 - L, o1));
    S("t1Stamp", popIn(t, 20.5 - L, o1)); S("t1Strike", marker(t, 20.6, 0.25)); S("t1Yes", popIn(t, 21.16 - L, o1));
    // T3 — الحقول (green)
    const o3 = 56.7;
    S("t3Title", rise(t, 31.5, o3, { dy: 50 })); S("t3TitleMk", marker(t, 31.8));
    S("t3Fields", rise(t, 32.38 - L, o3, { dy: 60 }));
    [[1, 34.1], [2, 34.46], [3, 35.32]].forEach(([n, a]) => { S("t3a" + n, popIn(t, a - L, o3)); S("t3b" + n, popIn(t, a - L + 0.08, o3)); });
    S("t3Rel", popIn(t, 37.9 - L, o3)); S("t3Ctx", rise(t, 42.38 - L, o3, { dy: 20 }));
    S("t3Meter", rise(t, 44.2 - L, o3, { dy: 30 })); S("t3MeterFill", marker(t, 44.5, 0.9));
    [["t3r1", 47.66], ["t3r2", 48.24], ["t3r3", 49.64], ["t3r4", 52.12]].forEach(([id, a]) => S(id, popIn(t, a - L, o3)));
    S("t3Why", popIn(t, 56.0 - L, o3));
    // T4 — الإنشاء (paper)
    const o4 = 76.8;
    S("t4Title", rise(t, 57.3, o4, { dy: 50 })); S("t4TitleMk", marker(t, 57.6));
    S("t4Grid", rise(t, 59.64 - L, o4, { dy: 60 }));
    [["t4k1", 62.68], ["t4k2", 65.3], ["t4k3", 67.38], ["t4k4", 71.14], ["t4k5", 74.18]].forEach(([id, a]) => { S(id, popIn(t, a - L, o4)); S(id + "Mk", marker(t, a + 0.05, 0.3)); });
    // T5 — الوقت (dark band)
    const o5 = 90.05;
    S("t5Title", rise(t, 78.82 - L, o5, { dy: 40 }));
    S("t5Bar", rise(t, 79.0, o5, { dy: 30 }));
    [["t5s1", 79.34], ["t5s2", 80.92], ["t5s3", 83.06], ["t5s4", 85.24]].forEach(([id, a]) => { S(id + "Fill", marker(t, a - L, 0.5)); S(id + "Lab", popIn(t, a - L, o5)); });
    [["t5n1", 79.34], ["t5n2", 80.92], ["t5n3", 83.06], ["t5n4", 85.24]].forEach(([id, a]) => S(id, popIn(t, a + 0.15, o5)));
    // T7 — CTA
    S("icSave", popIn(t, 96.74, 99.9)); S("icSend", popIn(t, 100.6, 101.6));
    // end card
    const eIn = 99.9;
    S("endSheet", { on: tt >= eIn, y: 1920 * (1 - easeOutCubic(prog(tt, eIn, eIn + 0.38))) });
    S("endLogo", popIn(tt, 100.35, 999)); S("endName", rise(tt, 100.55, 999, { dy: 40 })); S("endHandle", rise(tt, 100.7, 999, { dy: 30 }));
    S("endCta", rise(tt, 100.9, 999, { dy: 30 })); S("endCtaMk", marker(tt, 101.15, 0.35));
    return els;
  }

  function behind(t) {
    return BEHIND.map((B) => {
      const s = spring(t - B.a + L, { freq: 1.6, damping: 0.72 }), x = easeInCubic(prog(t, B.b - 0.2, B.b));
      return { on: t >= B.a - L && t < B.b, y: lerp(140, 0, s) - 160 * x, sc: lerp(1.18, 1, s), o: clamp((t - B.a + L) * 6) * (1 - x),
        blur: lerp(16, 0, clamp(s * 1.3)) + 14 * x, mk: marker(t, B.a + 0.12, 0.3).p };
    });
  }

  // ---------- captions ----------
  const ZONE_TOP = { full: 1190, band: 1470 };
  const zoneAt = (t) => (t < 5.06 ? "full" : t < 22.25 ? null : t < 30.95 ? "full" : t < 90.2 ? null : t < 101.55 ? "full" : "end");
  function wordState(t, start) {
    const d = t - (start - L), s = spring(d, { freq: 2.0, damping: 0.6 });
    return { y: lerp(60, 0, s), blur: lerp(10, 0, clamp(s * 1.4)), o: clamp(d * 8), mk: marker(t, start + 0.04, 0.24).p };
  }
  const firstOf = (c) => (c.t1.length ? c.t1[0] : c.t2[0]);
  const EXIT = CAPS.map((c, i) => {
    const next = CAPS[i + 1] ? firstOf(CAPS[i + 1]) - L - 0.02 : Infinity, last = (c.t2.length ? c.t2 : c.t1).at(-1);
    const a = Math.max(last + 0.1, Math.min(c.out, next - 0.24));
    return { a, b: Math.max(a + 0.16, Math.min(a + 0.3, next)) };
  });
  function capState(c, t, i) {
    const X = EXIT[i], p = easeInCubic(prog(t, X.a, X.b));
    return { visible: t >= firstOf(c) - 0.1 && t < X.b + 0.02, exit: { y: -120 * p, blur: 12 * p, o: 1 - p },
      l1: c.t1.map((s) => wordState(t, s)), l2: c.t2.map((s) => wordState(t, s)) };
  }

  function sceneAt(f) {
    const tt = f / FPS, t = tt < CLIP ? toD(tt) : tt + 999;   // after the footage ends only the end card (true time) plays
    const td = tt < CLIP ? t : toD(CLIP - 0.001);
    return { t: tt, foot: footage(td, tt), cam: camera(td), bg: bgs(td), ui: ui(td, tt), behind: behind(td), tip: tipAt(td),
      subj: SUBJ.map((W) => tt >= W.a && tt < W.b), zone: tt < 99.9 ? zoneAt(td) : "end", caps: CAPS.map((c, i) => capState(c, td, i)) };
  }
  return { FPS, DUR, CLIP, CAPS, BEHIND, SUBJ, ZONE_TOP, LIFT, sceneAt };
})();
