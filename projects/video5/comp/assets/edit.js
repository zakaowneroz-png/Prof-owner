// وجود الغير (المحور 1) — the whole edit is a pure function of time (rough-cut v1b, seconds).
// Style «وثائقي + ملف التحقيق» (see projects/video4). This episode: «ثقب الباب» (each philosopher is seen through a
// keyhole) + «ختم الحكم» (his answer is stamped on the investigation wall). Hook: an eye through a keyhole, the hole
// opens on «راك غالط» and the teacher appears. Motion: calm (expo/cubic, damping ≥ 0.8), zooms ≤ 3.5 %.
window.EDIT = (() => {
  const FPS = 30, CLIP = 84.03, DUR = 85.967;
  // v2 cut tightened the pause around «واش» (−0.433 s): the edit keeps v1 times; REMAP maps render time → v1 time
  const REMAP = [[0, 0], [2.1667, 2.1667], [3.7333, 3.7333], [6.2667, 6.2667], [10.7333, 10.7333], [11.4667, 11.4667], [13.2, 13.4], [13.6667, 14.0667], [16.8667, 17.3], [18.3, 18.7333], [19.8333, 20.2667], [22.3, 22.7333], [25.4667, 25.9], [27.1667, 27.6], [30.7333, 31.1667], [30.9, 31.3333], [37.1667, 37.6], [38.6, 39.0333], [41.7333, 42.1667], [43.6, 44.0333], [44.5667, 45.0], [45.6333, 46.0667], [52.7667, 53.2], [53.6333, 54.0667], [54.3667, 54.8], [66.2, 66.6333], [67.0333, 67.4667], [68.4, 68.8333], [69.5333, 69.9667], [72.8, 73.2333], [77.0333, 77.4667]], NEWEND = 83.6;
  const toOld = (t) => { if (t >= NEWEND) return t + 0.4333; let i = 0; while (i + 1 < REMAP.length && t >= REMAP[i + 1][0]) i++; return REMAP[i][1] + (t - REMAP[i][0]); };
  const CAPS = window.CAPTIONS || [];
  const L = 2 / FPS;
  const JUMPS = [2.18, 3.73, 6.26, 10.72, 11.46, 13.4, 14.07, 17.31, 18.74, 20.27, 22.74, 25.91, 27.6, 31.16, 31.34, 37.59, 39.01,
    42.16, 44.03, 45.0, 46.05, 53.19, 54.05, 54.77, 66.61, 67.46, 68.83, 69.97, 73.23, 77.47];

  // documentary stills: [in, out, scale0, scale1, keyhole?]
  const BROLL = { desc: [20.0, 24.42, 1.04, 1.1], key: [39.6, 45.8, 1.0, 1.06], hegel: [54.6, 58.42, 1.04, 1.1] };
  const TYPE = [2.44];   // typewriter hook on black: 0 → «راك غالط»
  const CH = { ch1: [11.4, 13.02] };
  const WALL = { w1: [30.88, 34.26], w2: [50.18, 54.62], w3: [61.78, 66.52] };
  const SUM = [66.5, 77.34];
  const inW = (t, w) => t >= w[0] && t < w[1];
  const env = (t, a, b, i = 0.3, o = 0.3) => clamp((t - a) / i) * clamp((b - t) / o);

  // ---------- footage ----------
  const FULL = (k) => ({ x: 0, y: 0, w: 1080, h: 1920, k, ax: 540, ay: 600, fx: 540, fy: 600, pol: 0 });
  const POLA = { x: 330, y: 1300, w: 420, h: 500, k: 0.5, ax: 210, ay: 230, fx: 540, fy: 640, pol: 1 };
  function punch(t) { let i = 0; while (i < JUMPS.length && t >= JUMPS[i]) i++; return (i % 2 ? 1.035 : 1.0) + 0.004 * Math.sin(t * 0.3); }
  function footage(t) {
    const F = FULL(punch(t));
    if (t >= CLIP) return { box: F, o: 0 };
    for (const k in WALL) { const [a, b] = WALL[k]; if (t >= a && t < b) {
      const s = spring(t - (a + 0.45), { freq: 1.6, damping: 0.86 }), x = easeInCubic(prog(t, b - 0.3, b));
      return { box: POLA, o: clamp((t - a - 0.45) * 5) * (1 - x), rot: lerp(-14, -3, s), dy: lerp(160, 0, s) }; } }
    const hidden = [[-1, 2.44], [11.4, 13.02], [20.0, 24.42], [39.6, 45.8], [54.6, 58.42], [66.5, 77.34]];
    let o = 1; for (const [a, b] of hidden) if (t >= a && t < b) o = 0;
    for (const [, b] of hidden) if (b > 2.44 && t >= b - 0.25 && t < b) o = prog(t, b - 0.25, b);   // soft dissolve back
    return { box: F, o, rot: 0, dy: 0 };
  }

  // ---------- stills, keyhole, letterbox, grain ----------
  function broll(t) {
    const out = {};
    for (const k in BROLL) { const [a, b, s0, s1] = BROLL[k];
      out[k] = { on: t >= a && t < b + 0.01, o: env(t, a, b, 0.3, 0.25), s: lerp(s0, s1, prog(t, a, b)), x: lerp(-8, 8, prog(t, a, b)) }; }
    return out;
  }
  // keyhole mask: on the eye (opens on «راك غالط») and on the philosophers' portraits
  function keyhole(t) {
    for (const k of ["key"]) { const [a, b] = BROLL[k];
      if (t >= a && t < b) return { on: true, s: lerp(0.15, 1.25, easeOutExpo(prog(t, a, a + 0.9))) * (1 + 6 * easeInCubic(prog(t, b - 0.35, b))), o: 1 }; }
    return { on: false, s: 1, o: 0 };
  }
  function bars(t) {
    let e = t < 2.44 ? 1 : env(t, -1, 2.8, 0.3, 0.36);
    for (const k in BROLL) { const [a, b] = BROLL[k]; e = Math.max(e, env(t, a - 0.1, b + 0.1, 0.4, 0.4)); }
    for (const k in CH) { const [a, b] = CH[k]; e = Math.max(e, env(t, a - 0.1, b + 0.1, 0.35, 0.35)); }
    return easeInOutCubic(e) * 128;
  }
  function grain(t) {
    const dark = Object.values(BROLL).some((w) => inW(t, w)) || Object.values(CH).some((w) => inW(t, w));
    const r = mulberry32(Math.floor(t * FPS) * 7919 + 13);
    return { o: dark ? 0.16 : 0.07, x: Math.floor(r() * 512), y: Math.floor(r() * 512) };
  }
  function flash(t) { const f = (a, d, m) => (t >= a && t < a + d ? m * (1 - prog(t, a, a + d)) : 0); return Math.max(f(45.3, 0.18, 0.45), f(2.44, 0.16, 0.3)); }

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
  // a rubber stamp: lands from 1.6× with a short blur, settles (no shake)
  const stamp = (t, a, b, r) => { const s = spring(t - a, { freq: 2.0, damping: 0.85 }), x = easeInCubic(prog(t, b - 0.25, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 9) * (1 - x), blur: lerp(6, 0, clamp(s * 2)) + 4 * x, s: lerp(1.6, 1, s), r }; };
  function chapter(t, a, b, id, E) {
    const on = t >= a && t < b, x = easeInCubic(prog(t, b - 0.3, b));
    E[id + "Bg"] = { on, y: 0, o: env(t, a, b, 0.22, 0.3), blur: 0, s: 1 + 0.03 * prog(t, a, b) };
    E[id + "N"] = { ...rise(t, a + 0.1, b, { dy: 30 }), s: 1 + 0.03 * x };
    E[id + "T"] = { ...rise(t, a + 0.22, b, { dy: 60, blur: 14 }), s: 1 + 0.04 * x };
    E[id + "R"] = draw(t, a + 0.4, 0.5); E[id + "L"] = { on, y: 0, o: 1 - x, blur: 0, s: 1 };
  }

  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t, tt) {
    for (const k in els) delete els[k];
    // typewriter hook: the sentence types itself on black, word by word, then «راك غالط» cuts to the teacher
    S("typeBg", { on: t < 2.44, y: 0, o: 1, blur: 0, s: 1 });
    [[0.0, "tw1"], [0.12, "tw2"], [0.52, "tw3"], [0.8, "tw4"], [1.16, "tw5"], [1.5, "tw6"]].forEach(([a, id]) => S(id, { on: t >= a - L && t < 2.44, keep: 1, y: 0, o: clamp((t - a + L) * 12), blur: 0, s: 1 }));
    S("twMk", draw(t, 1.2, 0.3)); S("caret", { on: t < 2.44, y: 0, o: Math.floor(t * 2.4) % 2 ? 0.15 : 1, blur: 0, s: 1 });
    // Descartes: the portrait drops on Rembrandt's room + the cogito as a quote card
    S("pD", pin(t, 20.08 - L, 24.4, 14, 5)); S("qD", rise(t, 20.7 - L, 22.56, { dy: 40 })); S("qDMk", draw(t, 21.18, 0.32));
    // Hegel: the portrait drops on the chess king
    S("pH", pin(t, 55.0 - L, 58.4, 14, 5));
    // the secret file: «ملف رقم 02 · الغير · المحور 1»
    { const a = 8.1, b = 11.36, pIn = easeOutExpo(prog(t, a, a + 0.8)), pOut = easeInOutCubic(prog(t, b - 0.4, b));
      S("folder", { on: t >= a && t < b, y: lerp(1100, 0, pIn) + 1200 * pOut, o: 1, blur: 0, s: 0.86, r: -1.5 }); }
    S("stampF", stamp(t, 8.84 - L, 11.36, -10)); S("fSub", rise(t, 9.82 - L, 11.36, { dy: 24 }));
    chapter(t, CH.ch1[0], CH.ch1[1], "ch1", els);
    // wall 1 — Descartes
    { const [a, b] = WALL.w1;
      S("wall1", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.25, 0.3), blur: 0, s: 1.02 - 0.02 * prog(t, a, b) });
      S("n1", { ...rise(t, a + 0.1, b, { dy: 40 }), r: -2 });
      S("p1", pin(t, 31.64 - L, b, -14, -5)); S("st1", stamp(t, 33.34 - L, b, -9)); }
    // wall 2 — Sartre
    { const [a, b] = WALL.w2;
      S("wall2", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.25, 0.3), blur: 0, s: 1.02 - 0.02 * prog(t, a, b) });
      S("n2", { ...rise(t, a + 0.1, b, { dy: 40 }), r: 2 });
      S("p2", pin(t, 50.7 - L, b, 14, 5)); S("st2", stamp(t, 52.38 - L, b, 7)); S("st2b", stamp(t, 53.78 - L, b, -6)); }
    // wall 3 — Hegel: master ⇄ slave
    { const [a, b] = WALL.w3;
      S("wall3", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.25, 0.3), blur: 0, s: 1.02 - 0.02 * prog(t, a, b) });
      S("n3", { ...rise(t, a + 0.1, b, { dy: 40 }), r: -1.5 });
      S("p3", pin(t, 62.0, b, -14, -5)); S("m1", popIn(t, 63.24 - L, b)); S("m2", popIn(t, 64.68 - L, b)); S("s3", draw(t, 63.6, 0.6));
      S("st3", stamp(t, 65.3, b, -8)); }
    // summary: the three verdicts
    { const [a, b] = SUM;
      S("wallS", { on: t >= a && t < b, y: 0, o: env(t, a, b, 0.3, 0.3), blur: 0, s: 1.03 - 0.03 * easeInOutCubic(prog(t, a, a + 5)) });
      S("sT", rise(t, 66.54 - L, b, { dy: 30 }));
      S("sP1", pin(t, 66.8, b, -12, -4)); S("sP2", pin(t, 67.0, b, 12, 4)); S("sP3", pin(t, 67.2, b, -12, -3));
      S("sS1", stamp(t, 67.32 - L, b, -8)); S("sS2", stamp(t, 68.66 - L, b, 6)); S("sS3", stamp(t, 71.16 - L, b, -7)); S("sS3b", stamp(t, 72.26 - L, b, 5));
      S("sNote", rise(t, 74.58 - L, b, { dy: 30 })); S("sNoteMk", draw(t, 75.92, 0.35)); }
    // CTA
    S("cmt", rise(t, 77.74 - L, 83.95, { dy: 60 })); S("cmtW", draw(t, 78.5 - L, 0.45)); S("icSum", popIn(t, 80.8 - L, 83.95));
    // end card
    const eIn = CLIP;
    S("endSheet", { on: tt >= eIn, y: 1920 * (1 - easeOutExpo(prog(tt, eIn, eIn + 0.6))) });
    S("endLogo", popIn(tt, eIn + 0.35, 999)); S("endName", rise(tt, eIn + 0.5, 999, { dy: 40 })); S("endHandle", rise(tt, eIn + 0.62, 999, { dy: 30 }));
    S("endCta", rise(tt, eIn + 0.8, 999, { dy: 30 })); S("endCtaMk", draw(tt, eIn + 1.05, 0.35));
    return els;
  }

  // ---------- captions ----------
  const ZONE_TOP = { full: 1190, doc: 1450, folder: 800 };
  function zoneAt(t) {
    if (t >= CLIP) return null;
    if (Object.values(CH).some((w) => inW(t, w)) || Object.values(WALL).some((w) => inW(t, w)) || inW(t, SUM)) return null;
    if (t < 2.44 || (t >= 20.0 && t < 22.56)) return null;
    if (t >= 7.9 && t < 11.4) return "folder";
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
    return { t: tt, foot: footage(tt), broll: broll(tt), key: keyhole(tt), bars: bars(tt), grain: grain(tt), flash: flash(tt), ui: ui(t, tt),
      zone: zoneAt(tt), caps: CAPS.map((c, i) => capState(c, tt, i)) };
  }
  return { FPS, DUR, CLIP, CAPS, ZONE_TOP, sceneAt };
})();
