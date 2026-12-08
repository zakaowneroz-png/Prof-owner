// Scenes for video 1 «الورث اللي ما كيتسجلش عند العدول». Each scene: build() -> SVG markup for its shot, anim(tl, t0, t1).
// Everything is a pure function of timeline time (no timers, no randomness).
(function () {
  const D = window.DRAW, R = window.RIG, P = D.P;
  const DEFS = D.svg('').match(/<defs>[\s\S]*<\/defs>/)[0] +
    `<defs><filter id="toBlack"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.04  0 0 0 0 0.03  0 0 0 0.85 0"/></filter></defs>`;
  const S = {};
  const ENV = () => window.__ENV || [];

  // ---------- helpers ----------
  function blink(tl, sel, times) { times.forEach(t => { tl.set(sel, { opacity: 1 }, t); tl.set(sel, { opacity: 0 }, t + 0.1); }); }
  function talk(tl, name, a, b, gain = 1.3) {
    const env = ENV(), m = `#${name}-mouthO`;
    tl.set(m, { opacity: 0, scaleY: 0, transformOrigin: '50% 0%' }, a);
    for (let f = Math.round(a * 30); f < Math.min(env.length, Math.round(b * 30)); f++) {
      const v = Math.min(1, env[f] * gain);
      tl.set(m, { opacity: v > 0.08 ? 1 : 0, scaleY: Math.max(0.15, v), transformOrigin: '50% 0%' }, f / 30);
    }
    tl.set(m, { opacity: 0 }, b);
  }
  function breathe(tl, sel, a, b, amt = 0.012, per = 1.3) {
    const n = Math.max(1, Math.floor((b - a) / per));
    tl.fromTo(sel, { scaleY: 1 }, { scaleY: 1 + amt, duration: per / 2, ease: 'sine.inOut', yoyo: true, repeat: n * 2 - 1, transformOrigin: '50% 100%' }, a);
  }
  function brows(tl, name, mood, t, d = 0.25) {
    const a = { angry: [14, -14], sad: [-14, 14], up: [0, 0], calm: [0, 0], worried: [-10, 10] }[mood] || [0, 0];
    const y = mood === 'up' ? -8 : 0;
    tl.to(`#${name}-browL`, { rotation: a[0], y, duration: d, transformOrigin: '50% 50%', ease: 'power2.out' }, t);
    tl.to(`#${name}-browR`, { rotation: a[1], y, duration: d, transformOrigin: '50% 50%', ease: 'power2.out' }, t);
  }
  function look(tl, name, x, y, t, d = 0.25) { tl.to(`#${name}-pupils`, { x, y, duration: d, ease: 'power2.out' }, t); }
  function mouthShape(name, d) { const el = document.getElementById(`${name}-mouthC`); if (el) el.setAttribute('d', d); }
  const flick = (tl, sel, a, b, lo = 0.75, hi = 1) => { for (let t = a, i = 0; t < b; t += 0.1, i++) tl.set(sel, { opacity: [hi, lo + 0.1, hi - 0.05, lo, hi][i % 5] }, t); };
  const push = (tl, sel, a, b, s0, s1, origin) => tl.fromTo(sel, { scale: s0 }, { scale: s1, duration: b - a, ease: 'none', svgOrigin: origin }, a);
  const card = (x, y, w, h, t1, t2) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="22" fill="rgba(11,11,12,.82)" stroke="${P.yellow}" stroke-width="5"/>
    <text x="${w - 34}" y="${h * 0.46}" text-anchor="start" font-family="Alexandria" font-weight="900" font-size="54" fill="#F5F3EE">${t1}</text>
    <text x="${w - 34}" y="${h * 0.8}" text-anchor="start" font-family="PlexAr" font-size="38" fill="#C9C4BA">${t2}</text></g>`;
  const years = (list, big) => list.map((y, i) => `<text class="yr" id="${big}${i}" x="540" y="900" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="230" fill="#F5F3EE" opacity="0">${y}</text>`).join('');
  const sprockets = id => `<g id="${id}">${Array.from({ length: 22 }, (_, i) => `<rect x="70" y="${-200 + i * 150}" width="56" height="96" rx="12" fill="#2E2822"/><rect x="954" y="${-200 + i * 150}" width="56" height="96" rx="12" fill="#2E2822"/>`).join('')}</g>`;

  // ---------- S1 adoul document ----------
  S.s1 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wood2}"/><rect id="s1glow" width="1080" height="1920" fill="url(#lampG)"/>
      <g id="s1cam"><g id="s1doc">${D.adoulDoc(540, 820, 1.12)}</g>
      <g id="s1ring" opacity="0"><circle cx="540" cy="518" r="110" fill="none" stroke="${P.yellow}" stroke-width="8"/></g>
      <g id="s1pen"><path d="M820 1260 L1010 940" stroke="#1A1411" stroke-width="18" stroke-linecap="round"/><path d="M820 1260 L840 1226" stroke="${P.gold2}" stroke-width="18" stroke-linecap="round"/></g></g>`,
    anim: (tl, a, b) => {
      push(tl, '#s1cam', a, b, 1, 1.12, '540 820');
      tl.fromTo('#s1doc', { rotation: -2 }, { rotation: 0, duration: b - a, ease: 'none', svgOrigin: '540 820' }, a);
      flick(tl, '#s1glow', a, b, 0.8);
      tl.fromTo('#s1ring', { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power3.out', svgOrigin: '540 518' }, a + 2.0);
      tl.to('#s1ring', { opacity: 0, duration: 0.6 }, a + 2.6);
      tl.fromTo('#s1pen', { x: 120, y: 60 }, { x: 0, y: 0, duration: 1.2, ease: 'power2.out' }, a + 3.2);
      tl.to('#s1pen', { x: -30, y: 20, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 3 }, a + 4.4);
    }
  };

  // ---------- S2 the belt on the nail ----------
  S.s2 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall}"/><rect width="1080" height="1920" fill="${P.wall2}" opacity=".4"/><rect width="1080" height="1920" fill="url(#lampG)"/>
      <g id="s2cam"><g id="s2belt">${D.belt(540, 330, 1.55)}</g>
      <path id="s2gl" d="M0 -60 L13 -13 L60 0 L13 13 L0 60 L-13 13 L-60 0 L-13 -13Z" fill="${P.yellow}" transform="translate(505 400)" opacity="0"/></g>`,
    anim: (tl, a, b) => {
      push(tl, '#s2cam', a, b, 1.08, 1, '540 700');
      tl.fromTo('#s2belt', { rotation: 3 }, { rotation: -3, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 3, svgOrigin: '540 330' }, a);
      tl.fromTo('#s2gl', { opacity: 0, scale: 0.2, rotation: 0 }, { opacity: 1, scale: 1, rotation: 45, duration: 0.25, ease: 'back.out(3)', svgOrigin: '505 400' }, a + 2.75);
      tl.to('#s2gl', { opacity: 0, scale: 0.4, duration: 0.3 }, a + 3.1);
    }
  };

  // ---------- S3 meet Abdelilah ----------
  S.s3 = {
    build: () => `<g id="s3cam">${D.salon()}${D.table(820, 1500, 0.85)}${R.make('a3', 'abd', { x: 400, y: 1720, sc: 0.95 })}</g>
      <g id="s3card">${card(470, 560, 540, 170, 'عبد الإله · 38', 'موظف · الأتاي بالشيبة')}</g>`,
    anim: (tl, a, b) => {
      push(tl, '#s3cam', a, b, 1, 1.06, '400 1100');
      breathe(tl, '#a3-body', a, b);
      tl.fromTo('#s3card', { x: 640, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }, a + 0.9);
      tl.to('#a3-head', { rotation: -6, duration: 0.4, ease: 'power2.out', transformOrigin: '50% 100%' }, a + 1.0);
      brows(tl, 'a3', 'up', a + 1.0); mouthShape('a3', 'M-26 66 Q0 90 26 66');
      look(tl, 'a3', 8, -2, a + 1.0);
      tl.to('#a3-armR', { rotation: -40, duration: 0.5, ease: 'power2.inOut', transformOrigin: '50% 0%' }, a + 2.8);
      tl.to('#a3-armR-lo', { rotation: -110, duration: 0.5, ease: 'power2.inOut', transformOrigin: '50% 0%' }, a + 2.8);
      tl.to('#a3-head', { rotation: 4, duration: 0.5, ease: 'power2.inOut', transformOrigin: '50% 100%' }, a + 3.2);
      blink(tl, '#a3-lids', [a + 0.5, a + 2.4, a + 4.3]);
    }
  };

  // ---------- S4 the shadow ----------
  S.s4 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall2}"/><rect width="1080" height="1920" fill="url(#lampG)"/>
      <g filter="url(#toBlack)">${R.make('h4', 'abd', { x: 600, y: 2050, sc: 1.9 })}</g>
      ${R.make('a4', 'abd', { x: 640, y: 1760, sc: 0.75 })}`,
    anim: (tl, a, b) => {
      ['h4', 'a4'].forEach(n => {
        tl.to(`#${n}-armR`, { rotation: -160, duration: 0.45, ease: 'power3.out', transformOrigin: '50% 0%' }, a + 0.25);
        tl.to(`#${n}-armR-lo`, { rotation: -20, duration: 0.45, ease: 'power3.out', transformOrigin: '50% 0%' }, a + 0.25);
      });
      brows(tl, 'a4', 'angry', a + 0.1); mouthShape('a4', 'M-28 72 Q0 62 28 72');
      tl.fromTo('#h4', { scale: 0.96 }, { scale: 1.04, duration: b - a, ease: 'none', transformOrigin: '50% 100%' }, a);
    }
  };

  // ---------- S5 / S9 rewind & fast-forward ----------
  function timeJump(id, list, rev) {
    return {
      build: () => `<rect width="1080" height="1920" fill="#16120E"/>${sprockets(id + 'sp')}<rect id="${id}fl" width="1080" height="1920" fill="#F5F3EE" opacity="0"/>
        ${years(list, id + 'y')}
        <text id="${id}tag" x="540" y="660" text-anchor="middle" font-family="PlexAr" font-size="44" fill="#A9A6A0" opacity="0">${rev ? '◀◀  30 عام للور' : '30 عام للقدام  ▶▶'}</text>`,
      anim: (tl, a, b) => {
        tl.fromTo(`#${id}sp`, { y: 0 }, { y: rev ? 600 : -600, duration: b - a, ease: 'power1.inOut' }, a);
        const n = list.length, step = Math.min(0.32, (b - a - 1.0) / n);
        list.forEach((_, i) => { tl.set(`#${id}y${i}`, { opacity: 1 }, a + 0.2 + i * step); if (i < n - 1) tl.set(`#${id}y${i}`, { opacity: 0 }, a + 0.2 + (i + 1) * step); });
        tl.fromTo(`#${id}y${n - 1}`, { scale: 1.25 }, { scale: 1, duration: 0.4, ease: 'back.out(2)', svgOrigin: '540 820' }, a + 0.2 + (n - 1) * step);
        tl.to(`#${id}tag`, { opacity: 1, duration: 0.3 }, a + 0.2);
        for (let t = a; t < a + 0.2 + n * step; t += 0.08) tl.set(`#${id}fl`, { opacity: (Math.round(t * 100) % 3) * 0.03 }, t);
        tl.set(`#${id}fl`, { opacity: 0 }, a + 0.2 + n * step);
      }
    };
  }
  S.s5 = timeJump('s5', ['2024', '2019', '2014', '2009', '2004', '1999', '1994'], true);
  S.s9 = timeJump('s9', ['1994', '1999', '2004', '2009', '2014', '2019', '2024'], false);

  // ---------- S6 kid, father arrives, the belt "work of art" ----------
  S.s6 = {
    build: () => `<g id="s6cam">${D.salon({ beltOn: 'frame' })}
      <path id="s6gl" d="M0 -46 L10 -10 L46 0 L10 10 L0 46 L-10 10 L-46 0 L-10 -10Z" fill="${P.yellow}" transform="translate(712 690)" opacity="0"/>
      ${D.table(860, 1500, 0.75)}
      <g id="s6kidW">${R.make('k6', 'kid', { x: 620, y: 1660, sc: 1.05 })}
        <g transform="translate(620 1660) scale(1.05)"><g id="s6card" transform="rotate(-6)"><rect x="-92" y="-470" width="184" height="236" rx="6" ${D.s(P.paper)}/>
        <path d="M-64 -430 H64 M-64 -396 H64 M-64 -362 H30" ${D.ln(5, P.paper2)}/><text x="0" y="-268" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="56" fill="${P.red}">9/20</text></g></g></g>
      <g id="s6dad">${R.make('d6', 'dad', { x: 230, y: 1900, sc: 1.08 })}</g></g>`,
    anim: (tl, a, b) => {
      const L = t => a + t;  // local helper
      tl.fromTo('#s6cam', { scale: 1 }, { scale: 1.07, duration: 2.6, ease: 'none', svgOrigin: '600 1150' }, a);
      breathe(tl, '#k6-body', a, a + 7);
      look(tl, 'k6', 0, 8, L(0.1)); brows(tl, 'k6', 'worried', L(0.1)); mouthShape('k6', 'M-20 70 Q0 60 20 70');
      tl.fromTo('#s6card', { rotation: -6 }, { rotation: -3, duration: 0.18, ease: 'sine.inOut', yoyo: true, repeat: 15, svgOrigin: '0 -350' }, L(0.2));
      blink(tl, '#k6-lids', [L(1.3), L(4.8)]);
      tl.fromTo('#s6dad', { x: -640 }, { x: 0, duration: 0.8, ease: 'power3.out' }, L(2.65));
      brows(tl, 'd6', 'angry', L(2.7)); mouthShape('d6', 'M-30 76 Q0 68 30 76');
      tl.to('#k6-head', { rotation: -8, duration: 0.3, ease: 'power2.out', transformOrigin: '50% 100%' }, L(2.9));
      look(tl, 'k6', -12, 4, L(2.9));
      tl.to('#s6kidW', { y: 12, duration: 0.15 }, L(2.9)).to('#s6kidW', { y: 0, duration: 0.5 }, L(3.05));
      blink(tl, '#d6-lids', [L(3.9)]);
      tl.to('#s6cam', { scale: 1, duration: 0.5, ease: 'power2.inOut', svgOrigin: '600 1150' }, L(2.6));
      tl.to('#s6cam', { scale: 2.5, x: -200, y: 120, duration: 2.7, ease: 'power2.inOut', svgOrigin: '740 790' }, L(3.9));
      tl.to('#s6cam', { scale: 2.62, duration: b - L(6.6), ease: 'none', svgOrigin: '740 790' }, L(6.6));
      tl.fromTo('#s6gl', { opacity: 0, scale: 0.2, rotation: 0 }, { opacity: 1, scale: 1, rotation: 45, duration: 0.25, ease: 'back.out(3)', svgOrigin: '712 690' }, L(6.15));
      tl.to('#s6gl', { opacity: 0, scale: 0.4, duration: 0.3 }, L(6.5));
    }
  };

  // ---------- S7 father: «هادشي لمصلحتك» ----------
  S.s7 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall}"/>${D.frieze(170)}<rect width="1080" height="1920" fill="url(#lampG)"/>
      <g id="s7cam">${R.bust('d7', 'dad', { x: 520, y: 900, sc: 1.55, pointR: true })}</g>`,
    anim: (tl, a, b) => {
      push(tl, '#s7cam', a, b, 1, 1.07, '540 950');
      brows(tl, 'd7', 'angry', a, 0.1);
      tl.fromTo('#d7-head', { rotation: -2 }, { rotation: 2, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 5, transformOrigin: '50% 100%' }, a);
      tl.fromTo('#d7-armR', { rotation: -8 }, { rotation: 8, duration: 0.26, ease: 'sine.inOut', yoyo: true, repeat: 9, transformOrigin: '50% 100%' }, a + 0.3);
      talk(tl, 'd7', a + 0.05, b - 0.05);
      blink(tl, '#d7-lids', [a + 1.4]);
    }
  };

  // ---------- S8 kid believes his father ----------
  S.s8 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall}"/>${D.frieze(170)}<g id="s8cam">${R.bust('k8', 'kid', { x: 540, y: 960, sc: 1.75 })}</g>`,
    anim: (tl, a, b) => {
      push(tl, '#s8cam', a, b, 1.05, 1, '540 960');
      brows(tl, 'k8', 'sad', a, 0.1); mouthShape('k8', 'M-20 72 Q0 62 20 72'); look(tl, 'k8', 0, 6, a);
      [a + 2.1, a + 2.6].forEach(t => { tl.to('#k8-head', { y: 18, rotation: 3, duration: 0.18, ease: 'power2.out', transformOrigin: '50% 100%' }, t); tl.to('#k8-head', { y: 0, rotation: 0, duration: 0.22, ease: 'power2.in', transformOrigin: '50% 100%' }, t + 0.18); });
      blink(tl, '#k8-lids', [a + 1.0, a + 3.2]);
    }
  };

  // ---------- S10 the son and 7/20 ----------
  S.s10 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall}"/>${D.frieze(170)}
      <g id="s10paper">${D.examPaper(540, 700, 1.05)}</g>${R.make('o10', 'son', { x: 540, y: 1820, sc: 1.0 })}`,
    anim: (tl, a, b) => {
      tl.fromTo('#s10paper', { y: -700, rotation: -8 }, { y: 0, rotation: 0, duration: 0.55, ease: 'back.out(1.4)', svgOrigin: '540 700' }, a + 0.05);
      look(tl, 'o10', 0, -10, a + 0.4); brows(tl, 'o10', 'worried', a + 0.4); mouthShape('o10', 'M-20 70 Q0 60 20 70');
      breathe(tl, '#o10-body', a, b, 0.015, 0.8);
    }
  };

  // ---------- S11 the hand rises (and his father's behind it) ----------
  S.s11 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall2}"/><rect id="s11glow" width="1080" height="1920" fill="url(#lampG)"/>
      <g id="s11ghost" opacity="0">${D.ghostHand(610, 790, 1.55)}</g><g id="s11hand">${D.hand(520, 850, 1.45, '#A06E4A')}</g>`,
    anim: (tl, a, b) => {
      tl.fromTo('#s11hand', { y: 900 }, { y: 0, duration: 2.2, ease: 'power2.out' }, a + 0.1);
      tl.fromTo('#s11ghost', { y: 900, opacity: 0 }, { y: 0, opacity: 0.9, duration: 2.6, ease: 'power2.out' }, a + 0.5);
      tl.to('#s11ghost', { x: -18, y: -14, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: 1 }, a + 3.0);
      flick(tl, '#s11glow', a, b, 0.7);
    }
  };

  // ---------- S12 the hand reaches the belt ----------
  S.s12 = {
    build: () => `<g id="s12cam">${D.salon({ beltOn: 'nail' })}</g><g id="s12hand">${D.hand(760, 1260, 1.2, '#A06E4A')}</g><rect id="s12dark" width="1080" height="1920" fill="#000" opacity="0"/>`,
    anim: (tl, a, b) => {
      push(tl, '#s12cam', a, b, 1.1, 1.3, '740 800');
      tl.fromTo('#s12hand', { x: 260, y: 700, rotation: 20 }, { x: -40, y: -120, rotation: -6, duration: 3.4, ease: 'power1.inOut', svgOrigin: '760 1500' }, a + 0.2);
      tl.to('#s12dark', { opacity: 0.55, duration: 0.25 }, b - 0.6);
    }
  };

  // ---------- S13 «تربيت هكا وخرجت راجل» ----------
  S.s13 = {
    build: () => `<g id="s13bg">${D.salon()}</g><rect width="1080" height="1920" fill="rgba(0,0,0,.25)"/><g id="s13cam">${R.bust('a13', 'abd', { x: 540, y: 920, sc: 1.6 })}</g>`,
    anim: (tl, a, b) => {
      push(tl, '#s13cam', a, b, 1, 1.05, '540 1000');
      brows(tl, 'a13', 'calm', a, 0.1); look(tl, 'a13', 0, 0, a);
      talk(tl, 'a13', a + 4.05, b - 0.05);
      brows(tl, 'a13', 'up', a + 4.1); mouthShape('a13', 'M-26 66 Q0 88 26 66');
      tl.to('#a13', { scale: 1.04, duration: 0.6, ease: 'back.out(2)', transformOrigin: '50% 100%' }, a + 5.3);
      blink(tl, '#a13-lids', [a + 0.9, a + 2.7, a + 5.0]);
    }
  };

  // ---------- S14 «غدا نبدا نتريني» ----------
  S.s14 = {
    build: () => `<g id="s14cam">${D.sofaJoke().replace(/<rect x="160" y="520"[\s\S]*?<\/text>/, '')}
      <g transform="translate(160 520)"><rect width="300" height="300" rx="8" ${D.s(P.paper)}/><rect width="300" height="70" ${D.s(P.red)}/>
        <g id="s14pg"><rect y="70" width="300" height="230" fill="${P.paper}" stroke="rgba(12,9,7,.9)" stroke-width="4"/>
        <text x="150" y="240" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="120" fill="#1D1D22">غدا</text></g></g></g>`,
    anim: (tl, a, b) => {
      push(tl, '#s14cam', a, b, 1, 1.06, '540 900');
      [a + 1.0, a + 2.4, a + 3.8].forEach(t => { tl.to('#s14pg', { scaleY: 0, duration: 0.15, ease: 'power2.in', transformOrigin: '50% 0%' }, t); tl.to('#s14pg', { scaleY: 1, duration: 0.18, ease: 'power2.out', transformOrigin: '50% 0%' }, t + 0.15); });
    }
  };

  // ---------- S15 Netherlands, 17th century ----------
  S.s15 = {
    build: () => `<g id="s15cam">${D.canal()}</g><g id="s15t" opacity="0">${card(300, 1080, 480, 130, 'هولندا', 'القرن 17')}</g>`,
    anim: (tl, a, b) => {
      push(tl, '#s15cam', a, b, 1.06, 1, '540 1000');
      tl.fromTo('#s15t', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, a + 0.3);
    }
  };

  // ---------- S16 the lens grinder ----------
  S.s16 = {
    build: () => `<rect width="1080" height="1920" fill="${P.night}"/><rect id="s16glow" width="1080" height="1920" fill="url(#lampG)"/>
      <g id="s16cam">${R.make('p16', 'spin', { x: 470, y: 1700, sc: 0.95 })}
      <rect x="-10" y="1180" width="1100" height="760" ${D.s(P.wood)}/>${D.candle(880, 1180, 0.85)}
      <g id="s16lens"><ellipse cx="560" cy="1130" rx="80" ry="80" fill="rgba(200,220,230,.35)" stroke="rgba(12,9,7,.9)" stroke-width="6"/>
      <path d="M515 1095 Q540 1072 570 1068" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="7" stroke-linecap="round"/></g>
      <g id="s16hand"><ellipse cx="610" cy="1160" rx="40" ry="34" ${D.s('#C79A78')}/></g></g>`,
    anim: (tl, a, b) => {
      push(tl, '#s16cam', a, b, 1, 1.08, '540 1150');
      tl.fromTo('#s16hand', { x: -40, y: 6 }, { x: 40, y: -6, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: Math.floor((b - a) / 0.35) - 1 }, a);
      tl.fromTo('#s16lens', { rotation: 0 }, { rotation: 40, duration: b - a, ease: 'none', svgOrigin: '560 1130' }, a);
      look(tl, 'p16', 10, 14, a); brows(tl, 'p16', 'calm', a);
      tl.to('#p16-head', { rotation: 8, duration: 0.6, ease: 'power2.out', transformOrigin: '50% 100%' }, a + 0.2);
      flick(tl, '#s16glow', a, b, 0.7);
      blink(tl, '#p16-lids', [a + 1.6, a + 3.9]);
    }
  };

  // ---------- S17 writing at night; the book turns philosophy upside down ----------
  S.s17 = {
    build: () => `<rect width="1080" height="1920" fill="${P.night}"/><rect id="s17glow" width="1080" height="1920" fill="url(#lampG)"/>
      <g id="s17cam">${D.candle(830, 1100, 1.05)}<rect x="-10" y="1100" width="1100" height="840" ${D.s(P.wood2)}/>
      <g id="s17book"><path d="M180 1000 L540 1030 L540 1240 L160 1210Z" ${D.s(P.paper)}/><path d="M540 1030 L900 1000 L920 1210 L540 1240Z" ${D.s(P.paper)}/>
        ${[0, 1, 2, 3, 4].map(i => `<path d="M210 ${1050 + i * 30} L500 ${1070 + i * 30} M580 ${1070 + i * 30} L860 ${1050 + i * 30}" fill="none" stroke="#3A2A1E" stroke-width="4" stroke-linecap="round"/>`).join('')}
        <text x="540" y="980" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="64" fill="${P.paper}">الأخلاق</text></g>
      <g id="s17q"><path d="M620 1110 C690 920 780 790 900 690 C840 840 760 960 640 1118Z" ${D.s('#E9E2D2')}/><path d="M620 1110 L900 690" fill="none" stroke="${P.paper2}" stroke-width="3"/></g></g>`,
    anim: (tl, a, b) => {
      push(tl, '#s17cam', a, b, 1, 1.06, '540 1100');
      tl.fromTo('#s17q', { x: -60, y: 0 }, { x: 60, y: 10, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 9 }, a);
      flick(tl, '#s17glow', a, b, 0.7);
      tl.to('#s17book', { rotation: 180, duration: 0.55, ease: 'back.inOut(1.6)', svgOrigin: '540 1110' }, a + 3.55);
    }
  };

  // ---------- S19 split: Spinoza on paper, Abdelilah below ----------
  S.s19 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall}"/><g id="s19cam">${R.bust('a19', 'abd', { x: 540, y: 1430, sc: 1.25 })}</g>
      <rect width="1080" height="960" fill="#EFE4CC"/>
      <path d="M0 950 L1080 950 L1080 980 L960 1000 L840 972 L700 1004 L560 975 L420 1002 L280 970 L140 1000 L0 975Z" fill="#EFE4CC"/>
      <g id="s19ph" transform="rotate(-2 760 520)"><rect x="580" y="300" width="360" height="460" fill="#fff"/>
      <image href="assets/img/spinoza-bw.jpg" x="596" y="316" width="328" height="428" preserveAspectRatio="xMidYMid slice"/></g>
      <text x="500" y="470" text-anchor="start" font-family="Alexandria" font-weight="900" font-size="84" fill="#1D1D22">سبينوزا</text>
      <text x="500" y="540" text-anchor="start" font-family="PlexAr" font-size="40" fill="#6A5A40">1632 – 1677</text>`,
    anim: (tl, a, b) => {
      tl.fromTo('#s19ph', { y: -500, rotation: -10 }, { y: 0, rotation: -2, duration: 0.5, ease: 'back.out(1.4)', svgOrigin: '760 520' }, a);
      look(tl, 'a19', 0, -12, a + 0.3); brows(tl, 'a19', 'worried', a + 0.3); mouthShape('a19', 'M-22 74 Q0 66 22 74');
      blink(tl, '#a19-lids', [a + 1.6, a + 3.9]);
      tl.fromTo('#a19-head', { rotation: -3 }, { rotation: 3, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: 3, transformOrigin: '50% 100%' }, a);
    }
  };

  // ---------- S20 the robot programmed in 1994 ----------
  S.s20 = {
    build: () => `<rect width="1080" height="1920" fill="${P.night}"/><g id="s20bot">${D.robot(540, 720, 1.05)}
      <g id="s20lids" opacity="0"><rect x="430" y="550" width="80" height="80" fill="#1C2C33"/><rect x="577" y="550" width="80" height="80" fill="#1C2C33"/></g></g>
      <g id="s20card"><rect x="380" y="1360" width="320" height="140" rx="8" ${D.s(P.paper)}/><text x="540" y="1458" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="72" fill="#1D1D22">1994</text></g>`,
    anim: (tl, a, b) => {
      tl.fromTo('#s20bot', { y: 0 }, { y: -10, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: Math.floor((b - a) / 0.45) - 1 }, a);
      blink(tl, '#s20lids', [a + 1.2, a + 1.5, a + 3.6]);
      tl.fromTo('#s20card', { y: -260, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, a + 2.6);
    }
  };

  // ---------- S21 freedom = knowing the cause ----------
  S.s21 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall}"/><rect id="s21glow" width="1080" height="1920" fill="url(#lampG)" opacity=".3"/>
      <g id="s21cam">${R.bust('a21', 'abd', { x: 600, y: 960, sc: 1.45 })}</g><g id="s21hand">${D.hand(250, 1250, 0.95, '#A06E4A')}</g>`,
    anim: (tl, a, b) => {
      push(tl, '#s21cam', a, b, 1, 1.05, '600 1000');
      tl.to('#s21glow', { opacity: 1, duration: b - a, ease: 'power1.in' }, a);
      tl.fromTo('#s21hand', { y: 500 }, { y: 0, duration: 1.0, ease: 'power2.out' }, a + 0.4);
      look(tl, 'a21', -14, 12, a + 0.8); brows(tl, 'a21', 'worried', a + 0.8);
      brows(tl, 'a21', 'up', a + 4.4); mouthShape('a21', 'M-22 68 Q0 76 22 68'); look(tl, 'a21', 0, 0, a + 5.6);
      blink(tl, '#a21-lids', [a + 2.2, a + 4.2, a + 6.6]);
    }
  };

  // ---------- S22 the glasses ----------
  S.s22 = {
    build: () => `<rect width="1080" height="1920" fill="${P.wall2}"/><rect width="1080" height="1920" fill="url(#lampG)"/>
      <g id="s22in">${D.hand(350, 900, 0.7, '#A06E4A')}${D.hand(730, 900, 0.7, '#A06E4A')}</g>
      <g id="s22gh" opacity="0">${D.ghostHand(390, 860, 0.7)}${D.ghostHand(770, 860, 0.7)}</g>
      <g id="s22gl">${D.glassesBig(540, 860, 1.05)}</g>`,
    anim: (tl, a, b) => {
      tl.fromTo('#s22gl', { y: -900 }, { y: 0, duration: 0.6, ease: 'back.out(1.3)' }, a + 0.1);
      tl.fromTo('#s22in', { opacity: 0 }, { opacity: 1, duration: 0.4 }, a + 0.5);
      tl.to('#s22gh', { opacity: 1, duration: 0.6 }, a + 3.4);
    }
  };

  // ---------- S23 he looks at the belt; who hung it? ----------
  S.s23 = {
    build: () => `<g id="s23cam">${D.salon({ beltOn: 'frame' })}
      <g id="s23ref" opacity="0"><g transform="translate(740 980) scale(.38)" filter="url(#toBlack)">${R.make('d23', 'dad', {})}</g></g>
      <g id="s23beltCover" opacity="0"><rect x="594" y="594" width="292" height="372" fill="${P.wall2}"/></g>
      ${D.g(540, 1960, 1.3, `<path d="M-150 0 L-150 -500 C-150 -580 -90 -620 0 -620 C90 -620 150 -580 150 -500 L150 0Z" fill="${P.shirt}" stroke="rgba(12,9,7,.9)" stroke-width="4"/><circle cx="0" cy="-700" r="92" fill="${P.hair}" stroke="rgba(12,9,7,.9)" stroke-width="4"/><ellipse cx="-92" cy="-690" rx="15" ry="24" fill="#A06E4A"/><ellipse cx="92" cy="-690" rx="15" ry="24" fill="#A06E4A"/>`)}</g>`,
    anim: (tl, a, b) => {
      push(tl, '#s23cam', a, b, 1, 1.15, '740 800');
      tl.to('#s23ref', { opacity: 0.55, duration: 0.8 }, a + 5.0);
      tl.to('#s23beltCover', { opacity: 1, duration: 0.8 }, b - 0.9);
      tl.to('#s23ref', { opacity: 0, duration: 0.6 }, b - 0.9);
    }
  };

  // ---------- S24 father and son, reading ----------
  S.s24 = {
    build: () => `${D.salon()}<rect width="1080" height="1920" fill="url(#lampG)"/>${R.make('a24', 'abd', { x: 360, y: 1720, sc: 0.88 })}${R.make('o24', 'son', { x: 760, y: 1720, sc: 1.0 })}
      <g id="s24book"><path d="M440 1130 L560 1150 L560 1260 L430 1240Z" ${D.s(P.paper)}/><path d="M560 1150 L680 1130 L690 1240 L560 1260Z" ${D.s(P.paper)}/></g>`,
    anim: (tl, a, b) => {
      mouthShape('a24', 'M-24 66 Q0 84 24 66'); mouthShape('o24', 'M-20 62 Q0 78 20 62');
      look(tl, 'a24', 10, 10, a); look(tl, 'o24', -10, 12, a);
      tl.to('#a24-head', { rotation: 6, duration: 0.6, transformOrigin: '50% 100%' }, a); tl.to('#o24-head', { rotation: -6, duration: 0.6, transformOrigin: '50% 100%' }, a);
      blink(tl, '#a24-lids', [a + 0.7]); blink(tl, '#o24-lids', [a + 1.0]);
    }
  };

  // ---------- S25 lesson card over the blurred document ----------
  S.s25 = { build: () => `<rect width="1080" height="1920" fill="${P.wood2}"/><g opacity=".3">${D.adoulDoc(540, 820, 1.12)}</g><rect width="1080" height="1920" fill="rgba(11,11,12,.35)"/>`, anim: () => {} };
  S.s26 = { build: () => `<rect width="1080" height="1920" fill="${P.wood2}"/><rect width="1080" height="1920" fill="url(#lampG)"/>`, anim: () => {} };
  S.s27 = { build: () => `<rect width="1080" height="1920" fill="#000"/>`, anim: () => {} };

  window.SCENES = { S, DEFS };
})();
