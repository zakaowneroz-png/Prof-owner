// IMG_1426 · الاستفهام — the whole edit as pure functions of time (cut timeline, seconds).
// index.html builds the DOM once and paints sceneAt(frame) every frame.
window.EDIT = (() => {
  const FPS = 30, CLIP = 64.22, DUR = 80.57;
  // restored Quran examples are inserted at INS (cut timeline); everything after them runs on t - D
  const INS = 43.26, D = 14.07, EX_END = INS + D + 0.45;
  // design timing was measured on an audio track that drifted ~20 ms per cut; SEG maps true time -> design time
  const SEG = [[0.0, 0.0213], [2.7333, 0.04], [4.0, 0.0533], [5.1333, 0.072], [7.7667, 0.084], [8.9333, 0.0907], [9.9333, 0.0934], [11.2, 0.1067], [13.6333, 0.1054], [14.3, 0.1213], [15.9, 0.1427], [21.6, 0.16], [22.2667, 0.176], [24.1333, 0.208], [24.7333, 0.2267], [25.9667, 0.252], [30.2333, 0.2734], [32.9667, 0.292], [34.9333, 0.3094], [37.0333, 0.3214], [37.5333, 0.3547], [43.6, 0.368], [48.0667, 0.3813], [49.6333, 0.4147], [50.6667, 0.4266], [53.7667, 0.4626], [54.8333, 0.484], [56.7333, 0.5254], [57.7333, 0.368], [59.4, 0.3866], [60.6333, 0.412], [62.4, 0.4159], [64.1333, 0.432], [65.2667, 0.4506], [67.2333, 0.468], [68.2333, 0.4706], [72.5667, 0.4892], [74.5667, 0.5159]];
  const toD = (t) => { let i = SEG.length - 1; while (i > 0 && SEG[i][0] > t) i--; return t + SEG[i][1]; };
  const CAPS = window.CAPTIONS || [];
  // jump cuts inside the footage (from cuts.json): alternate the framing on each one so the cut reads as intentional
  const JUMPS = [2.71, 3.96, 5.08, 7.69, 8.84, 9.81, 11.06, 13.47, 14.12, 15.7, 21.38, 22.04, 23.9, 24.48, 25.71, 29.97, 32.69, 34.65, 36.72, 37.22, 43.26, 44.92, 46.14, 47.88, 49.59, 50.7, 52.66, 53.64, 57.95, 59.95];
  // small camera kicks on hero words
  const KICKS = [2.06, 4.22, 5.12, 21.75, 26.06, 45.88, 49.64, 64.02];

  // ---------- footage framings ----------
  const FULL = (k) => ({ x: 0, y: 0, w: 1080, h: 1920, r: 0, k, ax: 540, ay: 600, fx: 540, fy: 600, bw: 0 });
  const CARD_GREEN = { x: 290, y: 400, w: 500, h: 620, r: 40, k: 0.62, ax: 250, ay: 270, fx: 540, fy: 600, bw: 5 };
  const CARD_PAPER = { x: 330, y: 230, w: 420, h: 520, r: 36, k: 0.52, ax: 210, ay: 230, fx: 540, fy: 600, bw: 5 };
  const BAND = { x: 60, y: 600, w: 960, h: 700, r: 40, k: 0.95, ax: 480, ay: 300, fx: 540, fy: 560, bw: 0 };
  const CARD_SUM = { x: 72, y: 210, w: 300, h: 380, r: 32, k: 0.40, ax: 150, ay: 175, fx: 540, fy: 600, bw: 5 };
  const lerpBox = (a, b, p) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], p); return o; };

  function punch(t) {
    let i = 0; while (i < JUMPS.length && t >= JUMPS[i]) i++;
    const base = i % 2 ? 1.075 : 1.0;
    const kicks = KICKS.reduce((a, at) => a + 0.025 * Math.max(0, kick(t - at + 0.03, { freq: 1.2, decay: 4 })), 0);
    return base + 0.008 * Math.sin(t * 0.5) + kicks;
  }
  const pop = (t, a) => { const s = spring(t - a, { freq: 1.8, damping: 0.72 }); return { s: lerp(0.86, 1, s), o: clamp((t - a) * 6) }; };

  // returns the footage box + extras; `full` = footage fills the frame (cut-out allowed)
  function footage(t, tr) {
    const F = FULL(punch(tr ?? t)), mo = (a, b, A, B) => lerpBox(A, B, easeInOutCubic(prog(t, a, b)));
    const base = { clip: 0, dim: 0, o: 1, s: 1, full: false };
    if (t < 11.2) return { ...base, box: F, full: true };
    if (t < 21.35) { const p = pop(t, 11.2); return { ...base, box: CARD_GREEN, s: p.s }; }
    if (t < 21.75) return { ...base, box: mo(21.35, 21.75, CARD_GREEN, F) };
    if (t < 30.05) return { ...base, box: F, full: true };
    if (t < 30.45) { const e = easeInCubic(prog(t, 30.05, 30.45)); return { ...base, box: F, clip: 1920 * e, dim: 0.5 * e, full: true }; }
    if (t < 37.05) { const p = pop(t, 30.45); return { ...base, box: CARD_PAPER, s: p.s, o: p.o }; }
    if (t < 37.55) return { ...base, box: mo(37.05, 37.55, CARD_PAPER, BAND) };
    if (t < 43.7) return { ...base, box: BAND };
    if (t < 50.6) return { ...base, box: F, full: true };
    if (t < 51.0) { const e = easeInCubic(prog(t, 50.6, 51.0)); return { ...base, box: F, clip: 1920 * e, dim: 0.5 * e, full: true }; }
    if (t < 58.6) { const p = pop(t, 51.0); return { ...base, box: CARD_SUM, s: p.s, o: p.o }; }
    if (t < CLIP) return { ...base, box: F, full: true };
    return { ...base, box: F, o: 0 };
  }

  // zoom-blur match cuts: push into the cut, settle out of it
  const ZB = [{ at: 11.2, f1: { x: 540, y: 640 }, f2: { x: 540, y: 700 } }, { at: 58.6, f1: { x: 222, y: 400 }, f2: { x: 540, y: 640 } }];
  function camera(t) {
    for (const z of ZB) {
      if (t >= z.at - 0.28 && t < z.at) { const p = easeInCubic(prog(t, z.at - 0.28, z.at)); return { s: 1 + 0.85 * p, blur: 22 * p, f: z.f1 }; }
      if (t >= z.at && t < z.at + 0.6) { const q = spring(t - z.at, { freq: 1.4, damping: 0.78 }); return { s: lerp(1.3, 1, q), blur: lerp(14, 0, clamp(q * 1.3)), f: z.f2 }; }
    }
    return { s: 1, blur: 0, f: { x: 540, y: 960 } };
  }

  // ---------- backgrounds ----------
  function bgs(t) {
    return {
      green: t >= 11.2 && t < 21.8,
      paper1: t >= 30.05 && t < 37.6,
      dark: t >= 37.05 && t < 44.2, darkR: lerp(0, 2700, easeInCubic(prog(t, 37.05, 37.5))),
      paper2: t >= 50.6 && t < 58.6,
    };
  }

  // ---------- generic element states ----------
  // rise in (spring) at a, leave at b (fast up + blur)
  function rise(t, a, b, { dy = 60, blur = 10, out = 0.22, dir = -1 } = {}) {
    const s = spring(t - a, { freq: 1.9, damping: 0.7 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: lerp(dy, 0, s) + dir * 90 * x, o: clamp((t - a) * 7) * (1 - x), blur: lerp(blur, 0, clamp(s * 1.4)) + 10 * x, s: 1 };
  }
  const popIn = (t, a, b, out = 0.2) => { const s = spring(t - a, { freq: 2.2, damping: 0.55 }), x = easeInCubic(prog(t, b - out, b));
    return { on: t >= a - 0.01 && t < b, y: 0, o: clamp((t - a) * 8) * (1 - x), blur: 6 * x, s: lerp(0.6, 1, s) * (1 - 0.15 * x) }; };
  const marker = (t, a, d = 0.28) => easeOutCubic(prog(t, a, a + d));

  // big words behind the subject (cut-out windows only)
  // extra lift (px) for the behind-subject words and the side pills; chosen by the user
  const LIFT = 240;
  const BEHIND = [
    { id: "b1", text: "نسلخك؟", a: 2.06, b: 4.2, size: 210, y: 380, mk: true },
    { id: "b2", text: "علاش؟", a: 4.22, b: 5.08, size: 330, y: 395, mk: false, yellow: true },
    { id: "b3", text: "الاستفهام", a: 5.12, b: 10.95, size: 165, y: 370, mk: true },
    { id: "b4", text: "هل؟", a: 21.75, b: 25.98, size: 240, y: 380, mk: true },
    { id: "b5", text: "الهمزة", a: 26.06, b: 29.98, size: 280, y: 370, mk: true },
    { id: "b6", text: "نسلخك؟", a: 45.88, b: 49.6, size: 205, y: 380, mk: true },
    { id: "b7", text: "توبيخ", a: 49.64, b: 50.62, size: 320, y: 395, mk: false, yellow: true },
  ];
  // the two answer types tucked behind the subject under «الهمزة»
  const BEHIND_PILLS = [{ id: "bp1", a: 28.16, b: 29.98 }, { id: "bp2", a: 29.3, b: 29.98 }];
  const SUBJ = [{ id: "subj1", a: 0, b: 11.0 }, { id: "subj2", a: 21.4, b: 30.4 }, { id: "subj3", a: 43.5, b: 50.7 }];

  // ---------- per-scene UI ----------
  const els = {};
  const S = (id, st) => (els[id] = st);
  function ui(t) {
    for (const k in els) delete els[k];
    // opening chips
    S("chips", rise(t, 0.25, 2.0, { dy: -40, dir: -1 }));
    // green: tools of the question
    const gOut = 21.5;
    S("gTitle", rise(t, 11.3, gOut, { dy: 50 }));
    S("gTitleMk", { p: marker(t, 12.0) });
    S("gCardL", rise(t, 13.1, gOut, { dy: 80 }));
    S("gCardN", rise(t, 16.48, gOut, { dy: 80 }));
    [["gc1", 13.68], ["gc2", 14.18], ["gc3", 17.02], ["gc4", 17.64], ["gc5", 18.12], ["gc6", 18.78], ["gc7", 19.6]].forEach(([id, a]) => S(id, popIn(t, a, gOut)));
    // yes / no
    S("yes", popIn(t, 23.74, 25.95)); S("no", popIn(t, 24.58, 25.95));
    // paper example
    const pOut = 37.0;
    S("exTag", popIn(t, 30.55, pOut));
    [["q1", 31.02], ["q3", 31.52], ["q4", 32.02], ["q5", 32.5]].forEach(([id, a]) => S(id, rise(t, a - 2 / FPS, pOut, { dy: 40 })));
    S("ans1", popIn(t, 34.54, pOut)); S("ansOr", rise(t, 34.95, pOut, { dy: 20 })); S("ans2", popIn(t, 35.34, pOut));
    S("ans1Mk", { p: marker(t, 34.6) }); S("ans2Mk", { p: marker(t, 35.4) });
    S("exRes", popIn(t, 36.46 - 2 / FPS, pOut)); S("exResMk", { p: marker(t, 36.55) });
    // band: real → rhetorical
    const bOut = 43.7;
    S("bReal", rise(t, 41.8 - 2 / FPS, bOut, { dy: 40 }));
    S("bArrow", { on: t >= 42.3 && t < bOut, p: easeInOutCubic(prog(t, 42.3, 42.75)), o: 1 - easeInCubic(prog(t, bOut - 0.2, bOut)) });
    S("bRhet", rise(t, 43.18 - 2 / FPS, bOut, { dy: 40 }));
    S("bRhetMk", { p: marker(t, 43.25, 0.18) });
    // summary
    const sOut = 58.45;
    S("sTitle", rise(t, 51.05, sOut, { dy: 50 })); S("sTitleMk", { p: marker(t, 51.3) });
    S("row1", rise(t, 52.78 - 2 / FPS, sOut, { dy: 50 })); S("r1res", popIn(t, 53.92 - 2 / FPS, sOut));
    S("row2", rise(t, 55.44 - 2 / FPS, sOut, { dy: 50 })); S("r2res", popIn(t, 57.08 - 2 / FPS, sOut));
    S("ctx", rise(t, 58.16 - 2 / FPS, sOut, { dy: 30, out: 0.15 }));
    // call to action icons
    S("icSave", popIn(t, 58.8, 60.75)); S("icSend", popIn(t, 59.86, 60.75));
    // end card
    const eIn = 63.9;
    S("endSheet", { on: t >= eIn, y: 1920 * (1 - easeOutCubic(prog(t, eIn, eIn + 0.38))) });
    S("endLogo", popIn(t, 64.4, 99)); S("endName", rise(t, 64.6, 99, { dy: 40 })); S("endHandle", rise(t, 64.75, 99, { dy: 30 }));
    S("endCta", rise(t, 64.95, 99, { dy: 30 })); S("endCtaMk", { p: marker(t, 65.2, 0.35) });
    return els;
  }

  // ---------- behind words ----------
  function behind(t) {
    return BEHIND.map((B) => {
      const s = spring(t - B.a + 2 / FPS, { freq: 1.6, damping: 0.72 }), x = easeInCubic(prog(t, B.b - 0.2, B.b));
      return { on: t >= B.a - 2 / FPS && t < B.b, y: lerp(140, 0, s) - 160 * x, sc: lerp(1.18, 1, s), o: clamp((t - B.a + 2 / FPS) * 6) * (1 - x),
        blur: lerp(16, 0, clamp(s * 1.3)) + 14 * x, mk: marker(t, B.a + 0.12, 0.3) };
    });
  }

  // ---------- captions ----------
  const ZONE_TOP = { full: 1190, band: 1395, ex: 1060 };
  const zoneAt = (t) => (t < 11.2 ? "full" : t < 21.75 ? null : t < 30.05 ? "full" : t < 37.55 ? null : t < 43.78 ? "band" : t < 50.6 ? "full" : t < 58.6 ? null : t < 63.9 ? "full" : "end");
  function wordState(t, start) {
    const d = t - (start - 2 / FPS), s = spring(d, { freq: 2.0, damping: 0.6 });
    return { y: lerp(60, 0, s), blur: lerp(10, 0, clamp(s * 1.4)), o: clamp(d * 8), mk: marker(t, start + 0.04, 0.24) };
  }
  const firstOf = (c) => (c.t1.length ? c.t1[0] : c.t2[0]);
  const EXIT = CAPS.map((c, i) => {
    const next = CAPS[i + 1] ? firstOf(CAPS[i + 1]) - 2 / FPS - 0.02 : Infinity, last = (c.t2.length ? c.t2 : c.t1).at(-1);
    const a = Math.max(last + 0.1, Math.min(c.out, next - 0.24));
    return { a, b: Math.max(a + 0.16, Math.min(a + 0.3, next)) };
  });
  function capState(c, t, i) {
    const X = EXIT[i], p = easeInCubic(prog(t, X.a, X.b));
    return { visible: t >= firstOf(c) - 0.1 && t < X.b + 0.02, exit: { y: -120 * p, blur: 12 * p, o: 1 - p },
      l1: c.t1.map((s) => wordState(t, s)), l2: c.t2.map((s) => wordState(t, s)) };
  }

  // ---------- the examples scene (real time INS … EX_END) ----------
  const EXCARD = { x: 290, y: 330, w: 500, h: 560, r: 40, k: 0.6, ax: 250, ay: 250, fx: 540, fy: 600, bw: 5 };
  const VERSES = [ // verse appears when he starts reciting; its purpose lands when he names it
    { a: 45.49, b: 47.35, lab: 46.97 }, { a: 47.42 - 0.05, b: 50.58, lab: 49.88 },
    { a: 50.64 - 0.05, b: 54.82, lab: 54.06 }, { a: 54.88 - 0.05, b: 57.42, lab: 57.08 },
  ];
  function exScene(t) {
    const base = { clip: 0, dim: 0, o: 1, s: 1, full: false };
    let box;
    if (t < 43.5) box = BAND;
    else if (t < 43.95) box = lerpBox(BAND, EXCARD, easeInOutCubic(prog(t, 43.5, 43.95)));
    else if (t < INS + D) box = EXCARD;
    else box = lerpBox(EXCARD, FULL(punch(EX_END - D)), easeInOutCubic(prog(t, INS + D, EX_END)));
    const U = ui(Math.min(t, 43.6)), fade = 1 - easeInCubic(prog(t, 43.4, 43.62));
    for (const id of ["bReal", "bRhet", "bArrow"]) if (U[id].on !== undefined) U[id] = { ...U[id], o: U[id].o * fade, on: U[id].on && fade > 0 };
    return { foot: { ...base, box }, ui: U };
  }
  function exUI(t, U) {
    const out = EX_END - 0.3;
    U.exSlots = rise(t, 43.95, out, { dy: -40 });
    U.exCard = popIn(t, 45.3, 57.42, 0.2);
    VERSES.forEach((V, i) => {
      U["ev" + i] = rise(t, V.a, V.b, { dy: 70, out: 0.2 });
      U["el" + i] = popIn(t, V.lab - 2 / FPS, V.b);
      U["es" + i] = popIn(t, V.lab - 2 / FPS, out);          // filled slot in the progress row
      U["en" + i] = { on: t >= 43.95 && t < out, y: 0, o: (t >= 43.95 ? 1 : 0) * (1 - easeInCubic(prog(t, out - 0.2, out))), blur: 0, s: 1 };
    });
    return U;
  }

  function sceneAt(f) {
    const tt = f / FPS, t = toD(tt), inEx = t >= INS && t < EX_END, tp = t < INS ? t : t - D;
    const ttp = tt < INS ? tt : tt - D;   // true footage time on the pre-insert timeline (jump cuts, cut-out windows)
    let foot, U;
    if (inEx) { const X = exScene(t); foot = X.foot; U = X.ui; } else { foot = footage(tp, ttp); U = ui(tp); }
    exUI(t, U);
    const zone = inEx ? (t < 43.7 ? "band" : t < 45.45 ? "ex" : null) : zoneAt(tp);
    return { t, foot, cam: inEx ? { s: 1, blur: 0, f: { x: 540, y: 960 } } : camera(tp),
      bg: inEx ? { green: false, paper1: false, dark: true, darkR: 2700, paper2: false } : bgs(tp), ui: U,
      behind: inEx ? BEHIND.map(() => ({ on: false })) : behind(tp),
      subj: SUBJ.map((W) => !inEx && ttp >= W.a && ttp < W.b), bpills: BEHIND_PILLS.map((P) => (inEx ? { on: false } : popIn(tp, P.a, P.b))),
      zone, caps: CAPS.map((c, i) => capState(c, t, i)) };
  }
  return { FPS, DUR, CLIP, CAPS, BEHIND, SUBJ, ZONE_TOP, LIFT, sceneAt };
})();
