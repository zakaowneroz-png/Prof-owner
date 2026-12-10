// Mes centres à Casablanca — Prof Zakaria Faykhi. The whole video is a pure function of time.
// Map: Esri World Imagery layers in one world space (Web-Mercator pixels at zoom 13, see tools/layers.py),
// drawn on a tilted CSS 3D plane. The camera (look-at x,y, zoom, pitch, bearing) is keyframed below.
window.EDIT = (() => {
  const FPS = 30, DUR = 47.0;
  const G = window.GEO;
  const C = G.centres;
  const ORDER = ["sc-othmane", "achraf", "sc-moumen", "top"];
  const CY = 1010; // screen row of the look-at point

  // ---------- easing ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const ioc = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const expo = (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
  const win = (t, a, b, fi = 0.35, fo = 0.3) => Math.min(expo(prog(t, a, a + fi)), 1 - ioc(prog(t, b - fo, b)));

  // ---------- geo helpers ----------
  function bbox(d) {
    const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }
  const fitZ = (b, screenW) => 13 + Math.log2(screenW / Math.max(b.w, b.h * 0.75));
  const D = { casa: G.districts["casablanca"], so: G.districts["sidi-othmane"], mr: G.districts["moulay-rachid"], sm: G.districts["sidi-moumen"], an: G.districts["anassi"] };
  const BB = Object.fromEntries(Object.entries(D).map(([k, d]) => [k, bbox(d)]));

  // ---------- camera ----------
  const cam = (x, y, z, p, b = 0) => ({ x, y, z, p, b });
  const W = (k) => C[k].w;
  const OVER = cam(735, 560, 13.35, 54, -6);
  const OVER2 = cam(735, 566, 13.5, 54, -2);
  const CITY = cam(BB.casa.cx + 60, BB.casa.cy + 40, fitZ(BB.casa, 900), 32, 0);
  const DIST = (k, z = 0) => cam(BB[k].cx, BB[k].cy + BB[k].h * 0.06, fitZ(BB[k], 820) + z, 42, 0);
  const CLOSE = (k, b = 0) => cam(W(k)[0], W(k)[1] + 1.6, 17.25, 50, b);
  const CLOSE2 = (k, b = 0) => cam(W(k)[0], W(k)[1] + 1.6, 17.45, 50, b);

  // scene times
  const S = {
    hook: [0, 3.2], city: [3.2, 5.6],
    so: { fd: 5.6, hd: 6.9, fc: 8.0, lm: 9.2, ft: 11.4, end: 14.4 },
    mr: { fd: 14.4, hd: 15.6, fc: 16.6, lm: 17.8, ft: 20.0, end: 23.0 },
    sm: { fd: 23.0, hd: 24.3, fc: 25.4, lm: 26.6, ft: 28.8, end: 31.8 },
    top: { fd: 31.8, hd: 33.0, fc: 34.0, lm: 35.2, ft: 36.6, end: 39.6 },
    fin: [39.6, 42.6], endc: [42.6, DUR],
  };
  // camera segments: [t0, t1, from, to, arc]
  const SEG = [
    [0, 3.2, OVER, OVER2, 0],
    [3.2, 4.4, OVER2, CITY, 0],
    [4.4, 5.6, CITY, { ...CITY, z: CITY.z + 0.12 }, 0],
    [5.6, 6.9, { ...CITY, z: CITY.z + 0.12 }, DIST("so"), 0],
    [6.9, 8.0, DIST("so"), DIST("so", 0.15), 0],
    [8.0, 9.2, DIST("so", 0.15), CLOSE("sc-othmane", -10), 0],
    [9.2, 14.4, CLOSE("sc-othmane", -10), CLOSE2("sc-othmane", -4), 0],
    [14.4, 15.6, CLOSE2("sc-othmane", -4), DIST("mr"), 0],
    [15.6, 16.6, DIST("mr"), DIST("mr", 0.15), 0],
    [16.6, 17.8, DIST("mr", 0.15), CLOSE("achraf", 8), 0],
    [17.8, 23.0, CLOSE("achraf", 8), CLOSE2("achraf", 3), 0],
    [23.0, 24.3, CLOSE2("achraf", 3), DIST("sm"), 0],
    [24.3, 25.4, DIST("sm"), DIST("sm", 0.15), 0],
    [25.4, 26.6, DIST("sm", 0.15), CLOSE("sc-moumen", -8), 0],
    [26.6, 31.8, CLOSE("sc-moumen", -8), CLOSE2("sc-moumen", -3), 0],
    [31.8, 33.0, CLOSE2("sc-moumen", -3), DIST("an"), 0],
    [33.0, 34.0, DIST("an"), DIST("an", 0.15), 0],
    [34.0, 35.2, DIST("an", 0.15), CLOSE("top", 6), 0],
    [35.2, 39.6, CLOSE("top", 6), CLOSE2("top", 2), 0],
    [39.6, 41.2, CLOSE2("top", 2), OVER, 0],
    [41.2, DUR, OVER, OVER2, 0],
  ];
  function camAt(t) {
    let s = SEG[SEG.length - 1];
    for (const g of SEG) if (t >= g[0] && t < g[1]) { s = g; break; }
    const [a, b, A, B, arc] = s;
    const hold = A === B || (B.z - A.z < 0.5 && Math.hypot(B.x - A.x, B.y - A.y) < 3);
    const p = hold ? prog(t, a, b) : ioc(prog(t, a, b));
    const o = {};
    for (const k of ["x", "y", "z", "p", "b"]) o[k] = lerp(A[k], B[k], p);
    if (arc) o.z -= arc * Math.sin(Math.PI * p);
    return o;
  }

  // ---------- region spotlights & titles ----------
  const REG = [
    // key, shade window, title window
    ["casa", [3.5, 5.95], [3.55, 5.6]],
    ["so", [5.95, 14.75], [6.3, 8.1]],
    ["mr", [14.75, 23.35], [15.2, 16.75]],
    ["sm", [23.35, 32.15], [24.0, 25.55]],
    ["an", [32.6, 39.9], [32.95, 34.15]],
  ];
  const CT = { "sc-othmane": "so", achraf: "mr", "sc-moumen": "sm", top: "top" };

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  let els = null;
  function grab() {
    els = {
      root: $("root"), plane: $("plane"), layers: [...document.querySelectorAll(".lyr")],
      pts: Object.fromEntries([...document.querySelectorAll(".pt")].map((e) => [e.dataset.k, e])),
    };
  }
  function proj(k) {
    const r = els.pts[k].getBoundingClientRect(), R = els.root.getBoundingClientRect(), s = R.width / 1080;
    return [(r.left - R.left) / s, (r.top - R.top) / s];
  }
  const show = (el, o) => { el.style.opacity = o.toFixed(3); el.style.visibility = o > 0.002 ? "visible" : "hidden"; };

  function render(t) {
    if (!els) grab();
    // camera
    const c = camAt(t), Sc = Math.pow(2, c.z - 13);
    // the plane is only tilted; world positions are scaled here so every layer rasterises at its real size
    els.plane.style.transform = `translate(540px, ${CY}px) rotateX(${c.p}deg) rotateZ(${c.b}deg)`;
    const X = (v) => ((v - c.x) * Sc).toFixed(2) + "px", Y = (v) => ((v - c.y) * Sc).toFixed(2) + "px";
    for (const l of els.layers) {
      const lo = +l.dataset.zmin, hi = +l.dataset.zmax;
      const o = Math.min(clamp((c.z - lo) / 0.7), 1 - clamp((c.z - hi) / 0.4));
      l.style.opacity = o.toFixed(3); l.style.display = o > 0.001 ? "block" : "none";
      if (o > 0.001) { const d = l.dataset; l.style.left = X(+d.x); l.style.top = Y(+d.y); l.style.width = (d.w * Sc).toFixed(2) + "px"; l.style.height = (d.h * Sc).toFixed(2) + "px"; }
    }
    for (const p of Object.values(els.pts)) { p.style.left = X(+p.dataset.x); p.style.top = Y(+p.dataset.y); }
    $("gw").setAttribute("transform", `translate(${(-c.x * Sc).toFixed(2)} ${(-c.y * Sc).toFixed(2)}) scale(${Sc.toFixed(5)})`);
    // spotlights (in the plane; stroke widths stay constant on screen)
    for (const [k, sw] of REG) {
      const o = win(t, sw[0], sw[1], 0.6, 0.5);
      $("sh-" + k).style.opacity = (0.66 * o).toFixed(3);
      $("ol-" + k).style.opacity = o.toFixed(3);
    }
    // rings on the ground scale with the zoom so they keep their size on screen
    for (const k of ORDER) { const r = $("rg-" + k); r.setAttribute("r", (26 / Sc).toFixed(4)); r.setAttribute("stroke-width", (6 / Sc).toFixed(4)); }

    // ---------- beams + logo cards ----------
    const allOn = win(t, 0.25, 3.35, 0.5, 0.3) + win(t, 40.6, DUR, 0.5, 0.01);
    const cardsAll = win(t, 0.45, 3.25, 0.5, 0.3) + win(t, 40.9, 42.9, 0.5, 0.3);
    const cityOn = win(t, 3.2, 5.7, 0.3, 0.3);
    ORDER.forEach((k, i) => {
      const sc = S[CT[k]];
      const mine = win(t, sc.lm - 0.55, sc.ft + 0.1, 0.5, 0.25);
      const stagger = expo(prog(t, 0.25 + i * 0.18, 1.0 + i * 0.18));
      const beamO = Math.max(Math.min(allOn, stagger) , mine, cityOn * 0.9);
      const [x, y] = proj("c-" + k);
      const close = mine > 0.01 && t > 4;
      const H = close ? 300 : { "sc-othmane": 120, achraf: 300, "sc-moumen": 230, top: 130 }[k] * (t > 38 ? 1 : 1);
      const hh = H * (close ? expo(prog(t, sc.lm - 0.55, sc.lm + 0.2)) : stagger);
      const bm = $("bm-" + k);
      bm.style.transform = `translate(${x - 10}px, ${y - hh}px)`; bm.style.height = hh + "px"; show(bm, beamO);
      show($("rg-" + k), beamO);
      const cd = $("cd-" + k);
      const cardO = Math.max(Math.min(cardsAll, stagger), mine);
      const big = close ? 1 : 0.62;
      const pop = close ? expo(prog(t, sc.lm - 0.3, sc.lm + 0.25)) : expo(prog(t, 0.45 + i * 0.18, 1.1 + i * 0.18));
      cd.style.transform = `translate(${x}px, ${y - hh - 14}px) translate(-50%, -100%) scale(${(big * (0.7 + 0.3 * pop)).toFixed(3)})`;
      show(cd, cardO);
    });

    // ---------- landmarks ----------
    const prevTy = {};
    for (const k of ORDER) {
      const sc = S[CT[k]];
      C[k].lm.forEach((m, j) => {
        const pin = $(`lm-${k}-${j}`), stem = $(`st-${k}-${j}`), dot = $(`dt-${k}-${j}`);
        const a = sc.lm + 0.15 + j * 0.28;
        const o = win(t, a, sc.ft + 0.15, 0.45, 0.3);
        if (o <= 0.002) { show(pin, 0); show(stem, 0); show(dot, 0); return; }
        const [cx, cy] = proj("c-" + k);
        if (m.icon === "road") {
          // street sign: to the left of the centre, joined by a short horizontal line
          const y = cy + 26, x1 = cx - 56, len = 70 * expo(prog(t, a, a + 0.4));
          stem.style.transform = `translate(${x1 - len}px, ${y - 2}px)`; stem.style.width = len + "px"; stem.style.height = "4px";
          dot.style.transform = `translate(${cx - 8}px, ${cy - 8}px)`;
          const xr = Math.max(x1 - len, 44 + pin.offsetWidth);
          pin.style.transform = `translate(${xr}px, ${y}px) translate(-100%, -50%) scale(${(0.85 + 0.15 * expo(prog(t, a, a + 0.45))).toFixed(3)})`;
        } else {
          const [px, py] = proj(`l-${k}-${j}`);
          let ty = Math.max(py + 90, cy + 110 + (j - 1) * 120);
          if (prevTy[k] !== undefined) ty = Math.max(ty, prevTy[k] + 86);
          prevTy[k] = ty;
          const len = (ty - py) * expo(prog(t, a, a + 0.4));
          stem.style.transform = `translate(${px - 2}px, ${py}px)`; stem.style.height = Math.max(0, len) + "px"; stem.style.width = "4px";
          dot.style.transform = `translate(${px - 8}px, ${py - 8}px)`;
          const lx = clamp(px, 330, 750);
          pin.style.transform = `translate(${lx}px, ${py + len}px) translate(-50%, 0) scale(${(0.85 + 0.15 * expo(prog(t, a + 0.1, a + 0.5))).toFixed(3)})`;
        }
        show(pin, o); show(stem, o); show(dot, o);
      });
    }

    // ---------- titles ----------
    const hk = t < 2.8 ? 1 : 1 - ioc(prog(t, 2.8, 3.15));
    show($("hook"), hk);
    
    $("hq2").style.transform = `scale(${(0.8 + 0.2 * expo(prog(t, 0.45, 0.95))).toFixed(3)})`;
    show($("hq2"), expo(prog(t, 0.45, 0.8)));
    show($("hchip"), expo(prog(t, 0.95, 1.4)));
    for (const [k, , tw] of REG) {
      const o = win(t, tw[0], tw[1], 0.45, 0.3);
      show($("rt-" + k), o);
      $("rt-" + k).style.transform = `translateY(${(1 - expo(prog(t, tw[0], tw[0] + 0.5))) * 30}px)`;
    }
    for (const k of ORDER) {
      const sc = S[CT[k]];
      show($("ct-" + k), win(t, sc.lm - 0.4, sc.ft + 0.1, 0.45, 0.25));
    }

    // ---------- footage cards ----------
    for (const k of ORDER) {
      const sc = S[CT[k]], f = $("ft-" + k);
      const o = win(t, sc.ft, sc.end + 0.35, 0.3, 0.35);
      show(f, o);
      const inP = expo(prog(t, sc.ft, sc.ft + 0.5)), outP = ioc(prog(t, sc.end, sc.end + 0.35));
      f.style.transform = `scale(${(1.08 - 0.08 * inP - 0.04 * outP).toFixed(4)})`;
      const media = f.querySelector(".kb");
      if (media) media.style.transform = `scale(${(1.0 + 0.06 * prog(t, sc.ft, sc.end + 0.35)).toFixed(4)})`;
      const lg = f.querySelector(".flogo");
      const lp = expo(prog(t, sc.ft + 0.25, sc.ft + 0.8));
      lg.style.transform = `translateX(${(1 - lp) * -80}px)`; show(lg, lp);
      f.querySelectorAll(".subj > div").forEach((s, j) => {
        const sp = expo(prog(t, sc.ft + 0.6 + j * 0.16, sc.ft + 1.1 + j * 0.16));
        s.style.transform = `translateY(${(1 - sp) * 40}px)`; show(s, sp);
      });
    }

    // ---------- finale + end card ----------
    show($("fin"), win(t, 40.9, 42.9, 0.5, 0.3));
    const ec = win(t, 42.6, DUR + 1, 0.5, 0.01);
    show($("dim"), ec * 0.78);
    const cp = expo(prog(t, 42.75, 43.45));
    $("igcard").style.transform = `translateY(${(1 - cp) * 120}px)`; show($("igcard"), cp);
    const dm = expo(prog(t, 43.5, 44.0));
    $("dmline").style.transform = `translateY(${(1 - dm) * 30}px)`; show($("dmline"), dm);
    show($("credit"), t < 42.6 ? 1 : 0.6);
  }
  return { FPS, DUR, render, C, ORDER };
})();
