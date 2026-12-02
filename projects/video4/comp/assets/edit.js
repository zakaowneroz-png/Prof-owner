// مفهوم الغير — the whole edit is a pure function of time (rough-cut v1 timeline, seconds).
// Concept (user): «وثائقي» + «ملف التحقيق»: real documentary stills (muted cinematic grade, grain, letterbox),
// the teacher disappears and his voice carries on; a secret case file «ملف رقم 01: الغير» opens and its photos
// are pinned on an investigation wall with yellow strings, one axis at a time, then the whole wall.
// Motion brief: smooth and calm — expo/cubic eases, springs with damping ≥ 0.8, no shakes.
window.EDIT = (() => {
  const FPS = 30, CLIP = 83.9, DUR = 86.3;
  const CAPS = window.CAPTIONS || [];
  const L = 2 / FPS;
  const JUMPS = [3.43, 3.81, 4.53, 8.68, 9.86, 11.52, 14.13, 14.62, 19.32, 19.97, 28.01, 31.91, 33.3, 34.69, 34.87, 37.74, 39.24,
    42.14, 43.85, 45.42, 48.22, 50.64, 51.84, 56.03, 57.86, 63.81, 69.24, 72.95, 78.84, 79.66, 82.07];

  // ---------- windows ----------
  const BROLL = { house: [0, 3.5, 1.1, 1.3], alone: [4.4, 7.02, 1.06, 1.16], eye: [6.9, 8.64, 1.25, 1.42],
    crowd: [11.34, 13.82, 1.08, 1.2], hands: [55.88, 59.34, 1.06, 1.18], duel: [59.22, 63.72, 1.1, 1.24] };
  const CH = { ch1: [27.74, 28.95], ch2: [39.92, 41.3], ch3: [51.74, 53.2] };
  const WALL = { w1: [28.85, 34.58], w2: [41.2, 48.2] };
  const SUM = [63.6, 72.82];
  const BIGG = [13.72, 14.6];
  const inW = (t, w) => t >= w[0] && t < w[1];
  const env = (t, a, b, i = 0.3, o = 0.3) => clamp((t - a) / i) * clamp((b - t) / o);

  // ---------- footage ----------
  const FULL = (k) => ({ x: 0, y: 0, w: 1080, h: 1920, r: 0, k, ax: 540, ay: 600, fx: 540, fy: 600, pol: 0 });
  const POLA = { x: 330, y: 1300, w: 420, h: 500, r: 6, k: 0.5, ax: 210, ay: 230, fx: 540, fy: 640, pol: 1 };
  function punch(t) { let i = 0; while (i < JUMPS.length && t >= JUMPS[i]) i++; return (i % 2 ? 1.07 : 1.0) + 0.008 * Math.sin(t * 0.45); }
  function footage(t) {
    const F = FULL(punch(t));
    if (t >= CLIP) return { box: F, o: 0, rot: 0 };
    for (const k in WALL) { const [a, b] = WALL[k]; if (t >= a && t < b) {
      const s = spring(t - (a + 0.5), { freq: 1.6, damping: 0.86 }), x = easeInCubic(prog(t, b - 0.3, b));
      return { box: POLA, o: clamp((t - a - 0.5) * 5) * (1 - x), rot: lerp(-14, -3, s), dy: lerp(160, 0, s) }; } }
    const hidden = [[3.5 - 99, 3.2], [4.48, 8.56], [11.42, 14.54], [27.78, 34.52], [39.95, 48.16], [51.78, 53.2], [55.94, 72.78]];
    // soft dissolves at the edges of each hidden window
    let o = 1;
    for (const [a, b] of hidden) { if (t >= a && t < b) o = 0; }
    if (t >= 3.2 && t < 3.5) o = prog(t, 3.2, 3.5);
    return { box: F, o, rot: 0, dy: 0 };
  }

  // ---------- documentary stills (Ken Burns), letterbox, grain ----------
  function broll(t) {
    const out = {};
    for (const k in BROLL) { const [a, b, s0, s1] = BROLL[k];
      const on = t >= a && t < b + 0.01;
      out[k] = { on, o: k === "house" ? 1 - prog(t, 3.2, 3.5) : env(t, a, b, 0.3, 0.25), s: lerp(s0, s1, easeInOutCubic(prog(t, a, b))), x: lerp(-14, 14, prog(t, a, b)) }; }
    return out;
  }
  function bars(t) {
    let e = 0;
    for (const k in BROLL) { const [a, b] = BROLL[k]; e = Math.max(e, env(t, a - 0.1, b + 0.1, 0.4, 0.4)); }
    for (const k in CH) { const [a, b] = CH[k]; e = Math.max(e, env(t, a - 0.1, b + 0.1, 0.35, 0.35)); }
    e = Math.max(e, env(t, BIGG[0] - 0.2, BIGG[1] + 0.05, 0.3, 0.3));
    if (t < 0.4) e = 1;
    return easeInOutCubic(e) * 128;
  }
  function grain(t) {
    const dark = t < 3.5 || [BROLL.alone, BROLL.eye, BROLL.crowd, BROLL.hands, BROLL.duel].some((w) => inW(t, w)) || Object.values(CH).some((w) => inW(t, w));
    const r = mulberry32(Math.floor(t * FPS) * 7919 + 13);
    return { o: dark ? 0.16 : 0.07, x: Math.floor(r() * 512), y: Math.floor(r() * 512) };
  }

  // ---------- element states ----------
  function rise(t, a, b, { dy = 50, blur = 8, out = 0.25 } = {}) {
    const s = spring(t - a, { freq: 1.6, damping: 0.86 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(dy, 0, s) - 70 * x, o: clamp((t - a) * 6) * (1 - x), blur: lerp(blur, 0, clamp(s * 1.4)) + 8 * x, s: 1 };
  }
  const popIn = (t, a, b, out = 0.22) => { const s = spring(t - a, { freq: 1.8, damping: 0.82 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 7) * (1 - x), blur: 5 * x, s: lerp(0.8, 1, s) * (1 - 0.1 * x) }; };
  const draw = (t, a, d = 0.32) => ({ p: easeInOutCubic(prog(t, a, a + d)) });
  // a photo pinned on the wall: drops from above, rotates into place, settles calmly
  const pin = (t, a, b, r0, r1) => { const s = spring(t - a, { freq: 1.5, damping: 0.84 }), x = easeInCubic(prog(t, b - 0.3, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(-220, 0, s) - 40 * x, o: clamp((t - a) * 6) * (1 - x), blur: lerp(10, 0, clamp(s * 1.5)) + 6 * x, s: lerp(1.15, 1, s), r: lerp(r0, r1, s) }; };
  // a word that appears in a sentence (used on the wall notes)
  const wd = (t, a, b) => { const s = spring(t - (a - L), { freq: 1.9, damping: 0.84 });
    return { on: t >= a - L - 0.01 && t < b, y: lerp(26, 0, s), o: clamp((t - a + L) * 8) * (1 - prog(t, b - 0.25, b)), blur: lerp(6, 0, clamp(s * 1.4)), s: 1 }; };
  // chapter card: number + title rise, rule draws, then a slow push and fade
  function chapter(t, a, b, el) {
    const on = t >= a && t < b, x = easeInCubic(prog(t, b - 0.3, b));
    el[el.id + "Bg"] = { on, y: 0, o: env(t, a, b, 0.22, 0.3), blur: 0, s: 1 + 0.06 * prog(t, a, b) };
    el[el.id + "N"] = { ...rise(t, a + 0.1, b, { dy: 30 }), s: 1 + 0.06 * x };
    el[el.id + "T"] = { ...rise(t, a + 0.22, b, { dy: 60, blur: 14 }), s: 1 + 0.08 * x };
    el[el.id + "R"] = draw(t, a + 0.4, 0.5);
    el[el.id + "L"] = { on, y: 0, o: 1 - x, blur: 0, s: 1 };
  }

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    // big title «الغير» on black
    S("bigG", { on: inW(t, BIGG), y: 0, o: env(t, BIGG[0], BIGG[1], 0.15, 0.25), blur: 0, s: 1 });
    S("bigGT", { ...rise(t, BIGG[0] + 0.1, BIGG[1], { dy: 80, blur: 16, out: 0.22 }), s: 1 + 0.05 * prog(t, BIGG[0], BIGG[1]) });
    S("bigGMk", draw(t, BIGG[0] + 0.3, 0.32));
    // the secret file rises in front of the teacher
    { const a = 15.62, b = 19.84, pIn = easeOutExpo(prog(t, a, a + 0.8)), pOut = easeInOutCubic(prog(t, b - 0.4, b));
      S("folder", { on: t >= a && t < b, y: lerp(1100, 0, pIn) + 1200 * pOut, o: 1, blur: 0, s: 0.86, r: -1.5 }); }
    { const a = 16.44 - L, sp = spring(t - a, { freq: 2.0, damping: 0.8 });
      S("stamp", { on: t >= a && t < 19.84, y: 0, o: clamp((t - a) * 8), blur: lerp(6, 0, clamp(sp * 2)), s: lerp(1.7, 1, sp), r: -10 }); }
    S("fSub", rise(t, 18.36 - L, 19.84, { dy: 24 }));
    // CTA in the middle
    S("icSend", popIn(t, 21.18 - L, 27.7)); S("icSum", popIn(t, 24.6 - L, 27.7));
    S("cmt", rise(t, 22.6 - L, 27.7, { dy: 60 })); S("cmtW", draw(t, 23.7 - L, 0.45));
    // chapters
    for (const k in CH) { const e = {}; e.id = k; chapter(t, CH[k][0], CH[k][1], e); delete e.id; for (const j in e) S(j, e[j]); }
    // wall 1 — existence
    { const [a, b] = WALL.w1;
      S("wall1", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.25, 0.3), blur: 0, s: 1.04 - 0.04 * prog(t, a, b) });
      S("n1", { ...rise(t, a + 0.15, b, { dy: 40 }), r: -2 });
      S("n1pre", wd(t, 28.84, b));
      const Q = [[31.84, "n1q1"], [32.54, "n1q2"], [32.88, "n1q3"], [33.16, "n1q4"], [33.74, "n1q5"], [34.3, "n1q6"]];
      for (const [s, id] of Q) S(id, { ...wd(t, s, b), keep: 1 });
      S("n1Mk", draw(t, 33.3, 0.3));
      S("p1a", pin(t, 29.9, b, -16, -6)); S("p1b", pin(t, 30.5, b, 14, 5)); S("s1", draw(t, 31.1, 0.55)); }
    // wall 2 — knowledge
    { const [a, b] = WALL.w2;
      S("wall2", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.25, 0.3), blur: 0, s: 1.04 - 0.04 * prog(t, a, b) });
      S("n2", { ...rise(t, a + 0.15, b, { dy: 40 }), r: 2 });
      S("n2pre", wd(t, 42.1, b));
      const Q = [[43.52, "n2q1"], [43.98, "n2q2"], [44.38, "n2q3"], [44.7, "n2q4"]];
      for (const [s, id] of Q) S(id, { ...wd(t, s, b), keep: 1 });
      S("n2Mk", draw(t, 44.85, 0.3)); S("n2sub", rise(t, 46.98 - L, b, { dy: 24 }));
      S("p2a", pin(t, 42.0, b, -14, -5)); S("p2b", pin(t, 42.6, b, 14, 6)); S("s2", draw(t, 43.2, 0.55)); }
    // axis 3 — relation, pinned on the documentary stills
    S("p3a", pin(t, 57.74 - L, 59.3, -14, -6)); S("p3b", pin(t, 58.34 - L, 59.3, 12, 5));
    S("p3c", pin(t, 60.72 - L, 63.66, 14, 5));
    // summary wall
    { const [a, b] = SUM;
      S("wallS", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.3, 0.3), blur: 0, s: 1.1 - 0.1 * easeInOutCubic(prog(t, a, a + 4)) });
      S("sC", popIn(t, 63.66, b)); S("sCMk", draw(t, 63.9, 0.35));
      S("sN1", { ...rise(t, 64.24 - L, b, { dy: 40 }), r: -2 }); S("sN2", { ...rise(t, 65.28 - L, b, { dy: 40 }), r: 2 }); S("sN3", { ...rise(t, 66.04 - L, b, { dy: 40 }), r: -1.5 });
      S("sP1", pin(t, 64.5, b, -14, -7)); S("sP2", pin(t, 64.7, b, 14, 6));
      S("sP3", pin(t, 65.5, b, -12, -5)); S("sP4", pin(t, 65.7, b, 12, 4));
      S("sP5", pin(t, 66.25, b, -12, -6)); S("sP6", pin(t, 66.45, b, 12, 5));
      S("sS1", draw(t, 66.78, 0.5)); S("sS2", draw(t, 67.1, 0.5)); S("sS3", draw(t, 67.4, 0.5));
      S("sChip", rise(t, 71.3 - L, b, { dy: 30 })); }
    // next videos — the file comes back, «يتبع…»
    { const a = 76.14 - L, b = 78.72, pIn = easeOutExpo(prog(t, a, a + 0.8)), pOut = easeInOutCubic(prog(t, b - 0.4, b));
      S("folder2", { on: t >= a && t < b, y: lerp(1100, 0, pIn) + 1200 * pOut, o: 1, blur: 0, s: 0.86, r: 1.5 });
      const sp = spring(t - (77.5 - L), { freq: 2.0, damping: 0.8 });
      S("stamp2", { on: t >= 77.5 - L && t < b, y: 0, o: clamp((t - 77.5 + L) * 8), blur: lerp(6, 0, clamp(sp * 2)), s: lerp(1.7, 1, sp), r: -8 }); }
    S("axes", rise(t, 74.66 - L, 78.7, { dy: -30 }));
    // outro
    S("icSub", popIn(t, 79.36 - L, 83.85)); S("icSend2", popIn(t, 80.42 - L, 83.85));
    // end card
    const eIn = CLIP;
    S("endSheet", { on: tt >= eIn, y: 1920 * (1 - easeOutExpo(prog(tt, eIn, eIn + 0.6))) });
    S("endLogo", popIn(tt, eIn + 0.35, 999)); S("endName", rise(tt, eIn + 0.5, 999, { dy: 40 })); S("endHandle", rise(tt, eIn + 0.62, 999, { dy: 30 }));
    S("endCta", rise(tt, eIn + 0.8, 999, { dy: 30 })); S("endCtaMk", draw(tt, eIn + 1.05, 0.35));
    return els;
  }

  // ---------- captions ----------
  const ZONE_TOP = { full: 1190, doc: 1250, folder: 800 };
  function zoneAt(t) {
    if (t >= CLIP) return null;
    if (inW(t, BIGG) || Object.values(CH).some((w) => inW(t, w)) || Object.values(WALL).some((w) => inW(t, w)) || inW(t, SUM)) return null;
    if (t >= 15.4 && t < 19.9) return "folder";
    if (t >= 76.0 && t < 78.76) return "folder";
    if ([BROLL.house, BROLL.alone, BROLL.eye, BROLL.crowd, BROLL.hands, BROLL.duel].some((w) => inW(t, w))) return "doc";
    return "full";
  }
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
    return { t: tt, foot: footage(tt), broll: broll(tt), bars: bars(tt), grain: grain(tt), ui: ui(t, tt),
      zone: zoneAt(tt), caps: CAPS.map((c, i) => capState(c, tt, i)) };
  }
  return { FPS, DUR, CLIP, CAPS, ZONE_TOP, sceneAt };
})();
