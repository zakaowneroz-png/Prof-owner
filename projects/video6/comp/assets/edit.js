// معرفة الغير (المحور 2) — the whole edit is a pure function of time (rough-cut v1b, seconds).
// Style «وثائقي + ملف التحقيق». This episode uses all four devices, by meaning (user: «بغيت كلهم و يبانو حسب السياق»):
//  القناع (comedy/tragedy masks) on the happy friend · الزجاج المضبّب (the teacher behind frosted glass: fully blurred for
//  Malebranche, only the shape for Sartre, clearing with Merleau-Ponty) · الجسر (two people talking, the wall between them
//  breaks and a yellow string joins them) · ختم الحكم (verdict stamps on the investigation wall + summary).
window.EDIT = (() => {
  const FPS = 30, CLIP = 86.6, DUR = 87.967;
  // v2 cut removed the repeated «إذن فاش…» at 1:06 (−1.033 s): the edit keeps v1 times; REMAP maps render time → v1 time
  const REMAP = [[0, 0], [2.2667, 2.2667], [4.2, 4.2], [5.8333, 5.8333], [6.6333, 6.6333], [7.6333, 7.6333], [10.1, 10.1], [12.7, 12.7], [14.0667, 14.0667], [15.9333, 15.9333], [21.4667, 21.4667], [25.0333, 25.0333], [26.2333, 26.2333], [27.5667, 27.5667], [29.5333, 29.5333], [32.1, 32.1], [32.9667, 32.9667], [35.0667, 35.0667], [36.7, 36.7], [40.3333, 40.3333], [41.1, 41.1], [41.8, 41.8], [44.0, 44.0], [45.4333, 45.4333], [46.7333, 46.7333], [49.8, 49.8], [51.7333, 51.7333], [54.4, 54.4], [63.3667, 63.3667], [65.1, 65.1], [66.7, 67.7333], [73.4333, 74.4667], [75.1667, 76.2], [76.3, 77.3333], [79.5667, 80.6], [84.0333, 85.0667], [85.2333, 86.2667]], NEWEND = 85.63333333333334;
  const toOld = (t) => { if (t >= NEWEND) return t + 1.0333; let i = 0; while (i + 1 < REMAP.length && t >= REMAP[i + 1][0]) i++; return REMAP[i][1] + (t - REMAP[i][0]); };
  const CAPS = window.CAPTIONS || [];
  const L = 2 / FPS;
  const JUMPS = [2.27, 4.2, 5.83, 6.63, 7.63, 10.1, 12.7, 14.07, 15.93, 21.47, 25.03, 26.23, 27.57, 29.53, 32.1, 32.97, 35.07, 36.7, 40.33,
    41.1, 41.8, 44.0, 45.43, 46.73, 49.8, 51.73, 54.4, 63.37, 65.1, 66.7, 67.73, 74.47, 76.2, 77.33, 80.6, 85.07, 86.27];

  const BROLL = { talk: [52.3, 63.2, 1.03, 1.09], masks2: [74.4, 78.0, 1.06, 1.12] };
  const CH = { ch1: [7.45, 8.6] };
  const WALL = { w1: [25.0, 27.52], w2: [40.28, 43.96] };
  const SUM = [66.62, 74.42];
  const MUG = [32.8, 36.62];   // Sartre: the other as an object — a police mugshot of the teacher (real footage)
  const FROST = { f1: [17.9, 25.0, 26, 0.5], f3: [63.2, 66.62, 26, 0.5] };
  const inW = (t, w) => t >= w[0] && t < w[1];
  const env = (t, a, b, i = 0.3, o = 0.3) => clamp((t - a) / i) * clamp((b - t) / o);

  // ---------- footage ----------
  const FULL = (k) => ({ x: 0, y: 0, w: 1080, h: 1920, k, ax: 540, ay: 600, fx: 540, fy: 600, pol: 0 });
  const MUGB = { x: 240, y: 380, w: 600, h: 760, k: 0.62, ax: 300, ay: 300, fx: 540, fy: 560, pol: 0 };
  const POLA = { x: 330, y: 1300, w: 420, h: 500, k: 0.5, ax: 210, ay: 230, fx: 540, fy: 640, pol: 1 };
  function punch(t) { let i = 0; while (i < JUMPS.length && t >= JUMPS[i]) i++; return (i % 2 ? 1.035 : 1.0) + 0.004 * Math.sin(t * 0.3); }
  function frost(t) {
    for (const k in FROST) { const [a, b, bl, hz] = FROST[k]; if (t >= a - 0.4 && t < b + 0.4) {
      let e = env(t, a - 0.4, b + 0.4, 0.4, 0.4);
      if (k === "f3") e = (t < a ? clamp((t - a + 0.4) / 0.4) : 1) * (1 - easeInOutCubic(prog(t, 63.8, 66.2)));   // the glass clears
      return { blur: bl * e, haze: hz * e }; } }
    return { blur: 0, haze: 0 };
  }
  function footage(t) {
    const F = FULL(punch(t));
    if (t >= CLIP) return { box: F, o: 0 };
    for (const k in WALL) { const [a, b] = WALL[k]; if (t >= a && t < b) {
      const s = spring(t - (a + 0.45), { freq: 1.6, damping: 0.86 }), x = easeInCubic(prog(t, b - 0.3, b));
      return { box: POLA, o: clamp((t - a - 0.45) * 5) * (1 - x), rot: lerp(-14, -3, s), dy: lerp(160, 0, s), fr: { blur: 0, haze: 0 } }; } }
    if (t >= MUG[0] && t < MUG[1]) { const p = easeOutExpo(prog(t, MUG[0], MUG[0] + 0.6)), x = easeInCubic(prog(t, MUG[1] - 0.3, MUG[1]));
      return { box: MUGB, o: clamp((t - MUG[0]) * 5) * (1 - x), rot: 0, dy: lerp(80, 0, p), gray: 1, fr: { blur: 0, haze: 0 } }; }
    const hidden = [[-1, 2.12], [7.45, 8.6], [52.3, 63.2], [66.62, 78.0]];
    let o = 1; for (const [a, b] of hidden) if (t >= a && t < b) o = 0;
    for (const [, b] of hidden) if (b > 2.12 && t >= b - 0.25 && t < b) o = prog(t, b - 0.25, b);
    return { box: F, o, rot: 0, dy: 0, fr: frost(t) };
  }

  // ---------- stills, letterbox, grain ----------
  function broll(t) {
    const out = {};
    for (const k in BROLL) { const [a, b, s0, s1] = BROLL[k];
      out[k] = { on: t >= a && t < b + 0.01, o: env(t, a, b, 0.3, 0.3), s: lerp(s0, s1, prog(t, a, b)), x: lerp(-8, 8, prog(t, a, b)) }; }
    return out;
  }
  function bars(t) {
    let e = 0;
    for (const k in BROLL) { const [a, b] = BROLL[k]; e = Math.max(e, env(t, a - 0.1, b + 0.1, 0.4, 0.4)); }
    for (const k in CH) { const [a, b] = CH[k]; e = Math.max(e, env(t, a - 0.1, b + 0.1, 0.35, 0.35)); }
    if (t < 2.12) e = 1; else e = Math.max(e, env(t, -1, 2.5, 0.3, 0.38));
    return easeInOutCubic(e) * 128;
  }
  function grain(t) {
    const dark = Object.values(BROLL).some((w) => inW(t, w)) || Object.values(CH).some((w) => inW(t, w));
    const r = mulberry32(Math.floor(t * FPS) * 7919 + 13);
    return { o: dark ? 0.16 : 0.07, x: Math.floor(r() * 512), y: Math.floor(r() * 512) };
  }
  function flash(t) { const f = (a, d, m) => (t >= a && t < a + d ? m * (1 - prog(t, a, a + d)) : 0); return Math.max(f(61.78, 0.2, 0.25), f(66.2, 0.2, 0.2), f(2.12, 0.16, 0.3)); }

  // ---------- element states ----------
  function rise(t, a, b, { dy = 50, blur = 8, out = 0.25 } = {}) {
    const s = spring(t - a, { freq: 1.6, damping: 0.86 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(dy, 0, s) - 70 * x, o: clamp((t - a) * 6) * (1 - x), blur: lerp(blur, 0, clamp(s * 1.4)) + 8 * x, s: 1 };
  }
  const popIn = (t, a, b, out = 0.22) => { const s = spring(t - a, { freq: 1.8, damping: 0.82 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 7) * (1 - x), blur: 5 * x, s: lerp(0.8, 1, s) * (1 - 0.1 * x) }; };
  const draw = (t, a, d = 0.32) => ({ p: easeInOutCubic(prog(t, a, a + d)) });
  const pin = (t, a, b, r0, r1) => { const s = spring(t - a, { freq: 1.5, damping: 0.84 }), x = easeInCubic(prog(t, b - 0.3, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(-220, 0, s) - 40 * x, o: clamp((t - a) * 6) * (1 - x), blur: lerp(10, 0, clamp(s * 1.5)) + 6 * x, s: lerp(1.15, 1, s), r: lerp(r0, r1, s) }; };
  const stamp = (t, a, b, r) => { const s = spring(t - a, { freq: 2.0, damping: 0.85 }), x = easeInCubic(prog(t, b - 0.25, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 9) * (1 - x), blur: lerp(6, 0, clamp(s * 2)) + 4 * x, s: lerp(1.6, 1, s), r }; };
  // a projected guess floats onto the frosted glass, drifts a little, never shakes
  const guess = (t, a, b, dx) => { const p = easeOutExpo(prog(t, a, a + 0.7)), x = easeInCubic(prog(t, b - 0.3, b));
    return { on: t >= a - 0.01 && t < b, x: lerp(dx, 0, p), y: lerp(30, 0, p) + 5 * Math.sin(t * 1.1 + dx), o: clamp((t - a) * 5) * (1 - x), blur: lerp(8, 0, p) + 6 * x, s: 1 }; };
  function chapter(t, a, b, id, E) {
    const on = t >= a && t < b, x = easeInCubic(prog(t, b - 0.3, b));
    E[id + "Bg"] = { on, y: 0, o: env(t, a, b, 0.22, 0.3), blur: 0, s: 1 + 0.03 * prog(t, a, b) };
    E[id + "N"] = { ...rise(t, a + 0.08, b, { dy: 30 }), s: 1 + 0.03 * x };
    E[id + "T"] = { ...rise(t, a + 0.18, b, { dy: 60, blur: 14 }), s: 1 + 0.04 * x };
    E[id + "R"] = draw(t, a + 0.35, 0.45); E[id + "L"] = { on, y: 0, o: 1 - x, blur: 0, s: 1 };
  }

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    // typewriter hook on black (user's choice), then «واش متأكد؟» cuts to the teacher
    S("typeBg", { on: t < 2.12, y: 0, o: 1, blur: 0, s: 1 });
    [[0.0, "tw1"], [0.36, "tw2"], [0.52, "tw3"], [0.74, "tw4"], [1.22, "tw5"], [1.6, "tw6"]].forEach(([a, id]) => S(id, { on: t >= a - L && t < 2.12, keep: 1, y: 0, o: clamp((t - a + L) * 12), blur: 0, s: 1 }));
    S("twMk", draw(t, 1.26, 0.3)); S("caret", { on: t < 2.12, y: 0, o: Math.floor(t * 2.4) % 2 ? 0.15 : 1, blur: 0, s: 1 });
    // the secret file: «ملف رقم 03 · الغير»
    { const a = 4.2, b = 7.42, pIn = easeOutExpo(prog(t, a, a + 0.8)), pOut = easeInOutCubic(prog(t, b - 0.4, b));
      S("folder", { on: t >= a && t < b, y: lerp(1100, 0, pIn) + 1200 * pOut, o: 1, blur: 0, s: 0.86, r: -1.5 }); }
    S("stampF", stamp(t, 4.84 - L, 7.42, -10)); S("fSub", rise(t, 6.86 - L, 7.42, { dy: 24 }));
    chapter(t, CH.ch1[0], CH.ch1[1], "ch1", els);
    // Malebranche: guesses projected onto the frosted glass
    S("g1", guess(t, 21.86 - L, 25.0, 60)); S("g2", guess(t, 23.46 - L, 25.0, -60)); S("g3", guess(t, 24.4 - L, 25.0, 40));
    S("gQ", popIn(t, 19.98 - L, 25.0));
    // Sartre: only the shape is known
    S("mug", { on: inW(t, MUG), y: 0, o: env(t, MUG[0], MUG[1], 0.3, 0.3), blur: 0, s: 1 });
    S("mPlate", rise(t, 33.0, MUG[1], { dy: 30 }));
    S("o1", popIn(t, 33.52 - L, MUG[1])); S("o1b", draw(t, 33.52, 0.4)); S("o2", popIn(t, 33.9 - L, MUG[1])); S("o3", popIn(t, 34.42 - L, MUG[1])); S("o3b", draw(t, 34.42, 0.45));
    // walls
    { const [a, b] = WALL.w1;
      S("wall1", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.25, 0.3), blur: 0, s: 1.02 - 0.02 * prog(t, a, b) });
      S("n1", { ...rise(t, a + 0.1, b, { dy: 40 }), r: -2 }); S("p1", pin(t, 25.1, b, -14, -5)); S("st1", stamp(t, 25.96 - L, b, -9)); }
    { const [a, b] = WALL.w2;
      S("wall2", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.25, 0.3), blur: 0, s: 1.02 - 0.02 * prog(t, a, b) });
      S("n2", { ...rise(t, a + 0.1, b, { dy: 40 }), r: 2 }); S("p2", pin(t, 40.42, b, 14, 5));
      S("st2", stamp(t, 41.04 - L, b, 7)); S("st2b", stamp(t, 42.62 - L, b, -6)); }
    // Merleau-Ponty: the wall between two people breaks, a string joins them
    { const brk = easeInOutCubic(prog(t, 54.68, 55.4));
      S("barA", { on: t >= 52.6 && t < 63.2, x: -40 * brk, y: 60 * brk, o: clamp((t - 52.6) * 4) * (1 - brk), blur: 0, s: 1, r: -8 * brk });
      S("barB", { on: t >= 52.6 && t < 63.2, x: 40 * brk, y: -60 * brk, o: clamp((t - 52.6) * 4) * (1 - brk), blur: 0, s: 1, r: 8 * brk });
      S("bridge", draw(t, 61.78 - L, 0.7)); S("bridgeL", { on: t >= 52.3 && t < 63.2, y: 0, o: 1 - prog(t, 62.9, 63.2), blur: 0, s: 1 }); }
    // summary
    { const [a, b] = SUM;
      S("wallS", { on: t >= a && t < b, y: 0, o: env(t, 67.73, b, 0.3, 0.3), blur: 0, s: 1.03 - 0.03 * easeInOutCubic(prog(t, 67.73, 72.7)) });
      S("sT", rise(t, 67.75, b, { dy: 30 }));
      S("sP1", pin(t, 67.85, b, -12, -4)); S("sP2", pin(t, 68.05, b, 12, 4)); S("sP3", pin(t, 68.25, b, -12, -3));
      S("sS1", stamp(t, 68.4, b, -8)); S("sS2", stamp(t, 69.0, b, 6)); S("sS3", stamp(t, 69.6, b, -7));
      S("sNote", rise(t, 71.62 - L, b, { dy: 30 })); S("sNoteMk", draw(t, 73.28, 0.35)); }
    // CTA
    S("cmt", rise(t, 81.94 - L, 86.55, { dy: 60 })); S("cmtW", draw(t, 82.46 - L, 0.45)); S("icSum", popIn(t, 84.92 - L, 86.55));
    // end card
    const eIn = CLIP;
    S("endSheet", { on: tt >= eIn, y: 1920 * (1 - easeOutExpo(prog(tt, eIn, eIn + 0.6))) });
    S("endLogo", popIn(tt, eIn + 0.35, 999)); S("endName", rise(tt, eIn + 0.5, 999, { dy: 40 })); S("endHandle", rise(tt, eIn + 0.62, 999, { dy: 30 }));
    S("endCta", rise(tt, eIn + 0.8, 999, { dy: 30 })); S("endCtaMk", draw(tt, eIn + 1.05, 0.35));
    return els;
  }

  // ---------- captions ----------
  const ZONE_TOP = { full: 1190, doc: 1300, folder: 800 };
  function zoneAt(t) {
    if (t >= CLIP) return null;
    if (Object.values(CH).some((w) => inW(t, w)) || Object.values(WALL).some((w) => inW(t, w)) || inW(t, SUM)) return null;
    if (t < 2.12) return null;
    if (inW(t, MUG)) return "doc";
    if (t >= 4.0 && t < 7.45) return "folder";
    if (Object.values(BROLL).some((w) => inW(t, w))) return "doc";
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
    const tt = toOld(f / FPS), t = Math.min(tt, CLIP - 0.001);
    return { t: tt, foot: footage(tt), broll: broll(tt), bars: bars(tt), grain: grain(tt), flash: flash(tt), ui: ui(t, tt),
      zone: zoneAt(tt), caps: CAPS.map((c, i) => capState(c, tt, i)) };
  }
  return { FPS, DUR, CLIP, CAPS, ZONE_TOP, sceneAt };
})();
