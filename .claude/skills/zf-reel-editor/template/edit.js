// Video 1 · v4 — jump cuts (pauses removed), words rising from behind the teacher (cut-out on top),
// glass-card scenes on a dark green field (reference: insta-ref2). Every time is a word: Wd(i) from work/words.json.
(() => {
  const FPS = 30, DUR = 67.97, VEND = 66.766, LEAD = 2 / FPS;
  const $ = (id) => document.getElementById(id);
  const Wd = (i) => window.WORDS[i];
  const CUTS = window.CUTS || [0];
  const SCENES = [["s1", Wd(51) - 0.1, Wd(70) - 0.05], ["s2", Wd(78), Wd(88)], ["s3", Wd(121), Wd(133)], ["s4", Wd(133), Wd(135)], ["s5", Wd(152), Wd(159)]];
  const ZOOMS = [1.0, 1.13, 1.05, 1.2];

  // words that rise from behind the teacher: [html, in, out, top px, font px]
  const BEHIND = [
    ["السبع", Wd(4), Wd(6) + 0.2, 240, 300],
    ["<small>سلسلة</small>الوضع<br>البشري", Wd(27), Wd(29), 120, 190],
    ["الشخص<br><span style=\"opacity:.6\">الغير</span>", Wd(34), Wd(36), 130, 200],
    ['<small>المحور</small><span class="y">3</span>', Wd(40), Wd(45), 60, 520],
    ["الضرورة<br>والحرية", Wd(49), Wd(51) - 0.1, 170, 180],
    ["سبينوزا", Wd(88), Wd(92), 270, 230],
    ["يتوهم<br>الحرية", Wd(95), Wd(97), 150, 200],
    ["الخوف", Wd(104), Wd(107), 270, 270],
    ["ضرورة<br>الخوف", Wd(115), Wd(121), 150, 200],
    ["حرية<br>مطلقة", Wd(140), Wd(145), 150, 210],
    ["مسؤولية", Wd(149), Wd(152), 290, 165],
    ["تابع", Wd(162), Wd(165), 230, 300],
  ];
  // scene parts: [id, in, kind]
  const PARTS = [
    ["s1a", Wd(51), "card"], ["s1ad", Wd(55), "fade"], ["s1b", Wd(66), "card"], ["s1bd", Wd(68), "fade"],
    ["s2q", Wd(82), "rise"], ["s2o1", Wd(84), "card"], ["s2o2", Wd(86), "card"],
    ["s3a", Wd(121) + 0.1, "card"], ["s3b", Wd(125), "card"], ["s3c", Wd(131), "rise"],
    ["s4a", Wd(133) + 0.05, "card"], ["s4vs", Wd(133) + 0.3, "fade"], ["s4b", Wd(134), "card"],
    ["s5t", Wd(152) + 0.1, "rise"], ["s5f", Wd(158), "fade"],
  ];

  const segAt = (t) => { let i = 0; while (i + 1 < CUTS.length && t >= CUTS[i + 1]) i++; return i; };
  const sceneAt = (t) => SCENES.find(([, a, b]) => t >= a - 0.22 && t < b + 0.25);

  function partState(kind, t, a) {
    const d = t - (a - LEAD); if (d < 0) return { o: 0, tr: "none", f: 0 };
    const s = spring(d, { freq: 1.8, damping: 0.8 });
    if (kind === "card") return { o: clamp(d * 6), tr: `translateY(${lerp(70, 0, s)}px) scale(${lerp(0.94, 1, s)})`, f: lerp(10, 0, clamp(s * 1.4)) };
    if (kind === "rise") return { o: clamp(d * 6), tr: `translateY(${lerp(40, 0, s)}px)`, f: lerp(8, 0, clamp(s * 1.4)) };
    return { o: clamp(d * 5), tr: "none", f: 0 };
  }

  // captions
  const CAPS = window.CAPTIONS || [];
  const firstOf = (c) => (c.t1.length ? c.t1[0] : c.t2[0]);
  const EXIT = CAPS.map((c, i) => {
    const next = CAPS[i + 1] ? firstOf(CAPS[i + 1]) - LEAD - 0.02 : Infinity, last = (c.t2.length ? c.t2 : c.t1).at(-1);
    const hard = SCENES.map(([, a]) => a - 0.22).find((w) => w > last && w < (CAPS[i + 1] ? firstOf(CAPS[i + 1]) : 99)) ?? VEND;
    const a = Math.min(Math.max(last + 0.15, Math.min(c.out, next - 0.18)), hard - 0.12);
    return { a, b: Math.max(a + 0.12, Math.min(a + 0.22, next)) };
  });
  const wordHTML = (w) => { const s = w.startsWith("*"); w = w.replace(/^\*/, ""); const latin = /^[A-Za-z0-9 .,'!?%@+-]+$/.test(w);
    return `<span class="w${s ? " s" : ""}"${latin ? ' dir="ltr"' : ""}>${w}</span>`; };

  Promise.all(["800 40px Alexandria", "900 40px Alexandria", "600 40px Alexandria", "400 40px 'IBM Plex Sans Arabic'", "600 40px 'IBM Plex Sans Arabic'"]
    .map((f) => document.fonts.load(f, "العربية ZF"))).then(() => document.fonts.ready).then(() => {
    const bts = BEHIND.map(([html, a, b, top, size]) => {
      const el = document.createElement("div"); el.className = "bt"; el.innerHTML = html;
      Object.assign(el.style, { top: `${top}px`, fontSize: `${size}px` }); $("behind").appendChild(el); return { el, a, b };
    });
    const claws = [...document.querySelectorAll("#claws .cl")];
    claws.forEach((c) => { c.setAttribute("pathLength", "1"); c.setAttribute("stroke-dasharray", "1 1"); });
    ["s5line"].forEach((id) => { $(id).setAttribute("pathLength", "1"); $(id).setAttribute("stroke-dasharray", "1 1"); });
    const capsEl = CAPS.map((c) => {
      const el = document.createElement("div"); el.className = "cap";
      el.innerHTML = `<div class="ln">${c.l1.map(wordHTML).join(" ")}</div><div class="ln">${c.l2.map(wordHTML).join(" ")}</div>`;
      $("caps").appendChild(el); return { el, w: [...el.querySelectorAll(".w")], ts: [...c.t1, ...c.t2] };
    });

    function render(f) {
      const t = f / FPS;
      // jump-cut zoom per segment + slow drift; zoom-blur into and out of scenes
      const seg = segAt(t), z = ZOOMS[seg % ZOOMS.length] * (1 + 0.012 * Math.sin(t * 0.4));
      let s = z, blur = 0;
      for (const [, a, b] of SCENES) {
        if (t >= a - 0.22 && t < a) { const p = easeInCubic(prog(t, a - 0.22, a)); s *= 1 + 0.45 * p; blur = 18 * p; }
        if (t >= b && t < b + 0.25) { const p = 1 - easeOutCubic(prog(t, b, b + 0.25)); s *= 1 + 0.3 * p; blur = 14 * p; }
      }
      Object.assign($("stage").style, { transform: `scale(${s})`, filter: blur > 0.3 ? `blur(${blur}px)` : "none" });
      // behind words: rise from behind the shoulders, sink back out
      bts.forEach(({ el, a, b }) => {
        const d = t - (a - LEAD), on = d >= 0 && t < b;
        el.style.display = on ? "" : "none"; if (!on) return;
        const sp = spring(d, { freq: 1.6, damping: 0.78 }), out = easeInCubic(prog(t, b - 0.18, b));
        Object.assign(el.style, { transform: `translateY(${lerp(260, 0, sp) + 160 * out}px) scale(${lerp(0.9, 1, sp)})`, opacity: clamp(d * 5) * (1 - out) });
      });
      // claws on «وهربتي»
      $("claws").style.display = t >= Wd(5) - 0.1 && t < Wd(6) + 0.2 ? "" : "none";
      claws.forEach((c, i) => (c.style.strokeDashoffset = `${1 - easeOutCubic(prog(t, Wd(5) - LEAD + i * 0.05, Wd(5) + 0.1 + i * 0.05))}`));
      $("claws").style.opacity = 1 - prog(t, Wd(6), Wd(6) + 0.2);
      // scenes
      const cur = sceneAt(t);
      for (const [id, a, b] of SCENES) {
        const el = $(id), on = t >= a && t < b;
        el.style.display = on ? "flex" : "none"; if (!on) continue;
        const pin = easeOutCubic(prog(t, a, a + 0.3)), pout = easeInCubic(prog(t, b - 0.2, b));
        Object.assign(el.style, { opacity: Math.min(clamp((t - a) * 6), 1 - pout), transform: `scale(${lerp(1.12, 1, pin) * (1 - 0.05 * pout)})`, filter: pin < 0.98 ? `blur(${14 * (1 - pin)}px)` : "none" });
      }
      for (const [id, a, kind] of PARTS) { const p = partState(kind, t, a); Object.assign($(id).style, { opacity: p.o, transform: p.tr, filter: p.f > 0.3 ? `blur(${p.f}px)` : "none" }); }
      // poll bars settle at 50/50: the question stays open
      [["s2o1", Wd(87) + 0.2], ["s2o2", Wd(87) + 0.35]].forEach(([id, at]) => ($(id).querySelector("i").style.transform = `scaleX(${0.5 * easeOutCubic(prog(t, at, at + 0.6))})`));
      // future line
      const fl = easeInOutCubic(prog(t, Wd(155) - LEAD, Wd(158))); $("s5line").style.strokeDashoffset = `${1 - fl}`;
      $("s5head").style.opacity = fl > 0.97 ? 1 : 0; $("s5end").style.opacity = fl > 0.97 ? 1 : 0;
      // brand, tag, follow, end card
      const btOn = bts.some(({ a, b }) => t >= a - LEAD && t < b);
      $("brand").style.display = !cur && !btOn && t < VEND ? "" : "none";
      $("tag").style.display = t < 3.0 ? "flex" : "none"; $("tag").style.opacity = Math.min(prog(t, 0, 0.25), 1 - prog(t, 2.7, 3.0));
      const fo = t >= Wd(162) - LEAD && t < VEND; $("follow").style.display = fo ? "flex" : "none";
      if (fo) $("follow").style.transform = `translateY(${lerp(200, 0, easeOutExpo(prog(t, Wd(162) - LEAD, Wd(162) + 0.4)))}px)`;
      $("endCard").style.display = t >= VEND ? "flex" : "none";
      $("endCard").style.opacity = prog(t, VEND, VEND + 0.2);
      // captions (footage only)
      CAPS.forEach((c, i) => {
        const D = capsEl[i], X = EXIT[i], vis = t >= firstOf(c) - 0.1 && t < X.b + 0.02 && !cur;
        D.el.style.display = vis ? "" : "none"; if (!vis) return;
        const p = easeInCubic(prog(t, X.a, X.b));
        Object.assign(D.el.style, { top: "1150px", opacity: 1 - p, transform: `scale(${1 - 0.08 * p})`, filter: p > 0.05 ? `blur(${8 * p}px)` : "none" });
        D.w.forEach((w, k) => { const d = t - (D.ts[k] - LEAD), sp = spring(d, { freq: 2.2, damping: 0.7 });
          Object.assign(w.style, { opacity: clamp(d * 9), transform: `scale(${w.classList.contains("s") ? lerp(1.5, 1, sp) : lerp(1.15, 1, sp)})`, filter: d < 0.12 ? `blur(${lerp(6, 0, clamp(d / 0.12))}px)` : "none" }); });
      });
    }

    const tl = gsap.timeline({ paused: true }), proxy = { f: 0 }, FR = Math.round(DUR * FPS);
    tl.to(proxy, { f: FR, duration: DUR, ease: "none", onUpdate: () => render(Math.min(FR - 1, Math.round(proxy.f))) }, 0);
    render(0);
    window.__timelines = window.__timelines || {};
    window.__timelines["main"] = tl;
  });
})();
