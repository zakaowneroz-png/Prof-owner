// Hand-coded SVG drawing kit for «فلسفة الواقع» video 1 (style D: flat colours at night).
// Every function returns an SVG string in a 1080×1920 space. No AI, no external images.
(function () {
  const P = {
    night: '#2B241C', wall: '#5A4A36', wall2: '#4A3C2C', frieze: '#1F4038', gold: '#8E6A2E', gold2: '#B48A3E',
    sed: '#5E1218', sed2: '#4A0E13', carpet: '#3E0A0F', wood: '#4E3218', wood2: '#3A2412', metal: '#8C8C92', metal2: '#6E6E75',
    skin: '#9A6A47', skin2: '#86593A', hair: '#1A1411', ink: 'rgba(10,8,6,.85)', paper: '#E9E2D2', paper2: '#CFC5AE',
    shirt: '#3B4A5E', jellaba: '#6B5A44', jellaba2: '#574834', kid: '#2E4A6E', red: '#B23A2E', glass: '#C9B27A',
    belt: '#120E0B', buckle: '#A9A9B0', yellow: '#FFC400', canal: '#1C2C33', sky: '#141C24', lamp: '#FFC98A'
  };
  const LW = 4;
  const s = (fill, extra = '') => `fill="${fill}" stroke="${P.ink}" stroke-width="${LW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;
  const ln = (w = LW, c = P.ink) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const g = (x, y, sc, inner, extra = '') => `<g transform="translate(${x} ${y}) scale(${sc})" ${extra}>${inner}</g>`;

  // ---------- faces ----------
  // expr: neutral | sad | angry | proud | worried | calm
  function face({ adult = true, mustache = false, beard = false, old = false, expr = 'neutral', hairStyle = 'short', skin = P.skin, glasses = false }) {
    const brow = { neutral: [0, 0], sad: [10, -8], angry: [-12, 10], proud: [-4, 0], worried: [12, -10], calm: [0, 2] }[expr] || [0, 0];
    const mouth = { neutral: 'M-26 62 Q0 66 26 62', sad: 'M-26 70 Q0 56 26 70', angry: 'M-28 66 Q0 58 28 66', proud: 'M-28 58 Q0 74 28 58', worried: 'M-22 68 Q0 60 22 68', calm: 'M-24 60 Q0 70 24 60' }[expr];
    const lid = expr === 'sad' || expr === 'calm' ? `<path d="M-52 2 Q-36 -8 -20 2" ${ln(5, P.hair)}/><path d="M20 2 Q36 -8 52 2" ${ln(5, P.hair)}/>` : '';
    let hair = '';
    if (hairStyle === 'short') hair = `<path d="M-74 -30 C-78 -96 -30 -118 6 -114 C52 -110 80 -84 74 -30 C62 -62 30 -76 -4 -76 C-40 -76 -64 -60 -74 -30Z" fill="${old ? '#3A3430' : P.hair}" stroke="${P.ink}" stroke-width="${LW}"/>`;
    if (hairStyle === 'kid') hair = `<path d="M-70 -20 C-80 -100 -20 -120 10 -112 C56 -104 82 -70 70 -18 C60 -56 40 -70 18 -60 C8 -80 -30 -84 -44 -58 C-58 -54 -66 -40 -70 -20Z" fill="${P.hair}" stroke="${P.ink}" stroke-width="${LW}"/>`;
    if (hairStyle === 'bald') hair = `<path d="M-74 -10 C-80 -40 -70 -60 -60 -66 M74 -10 C80 -40 70 -60 60 -66" ${ln(10, '#3A3430')}/>`;
    const must = mustache ? `<path d="M-40 40 C-26 26 -8 30 0 38 C8 30 26 26 40 40 C30 50 10 46 0 44 C-10 46 -30 50 -40 40Z" fill="${old ? '#3A3430' : P.hair}" stroke="${P.ink}" stroke-width="3"/>` : '';
    const brd = beard ? `<path d="M-66 30 C-60 96 -30 116 0 118 C30 116 60 96 66 30 C50 70 30 84 0 84 C-30 84 -50 70 -66 30Z" fill="${P.hair}" opacity=".9"/>` : '';
    const wr = old ? `<path d="M-40 -46 Q0 -54 40 -46" ${ln(3, P.skin2)}/><path d="M-60 40 Q-56 58 -48 66 M60 40 Q56 58 48 66" ${ln(3, P.skin2)}/>` : '';
    const gl = glasses ? `<circle cx="-36" cy="0" r="24" ${ln(5, '#1A1411')}/><circle cx="36" cy="0" r="24" ${ln(5, '#1A1411')}/><path d="M-12 0 L12 0" ${ln(5, '#1A1411')}/>` : '';
    return `
      <ellipse cx="-78" cy="8" rx="14" ry="22" ${s(skin)}/><ellipse cx="78" cy="8" rx="14" ry="22" ${s(skin)}/>
      <ellipse cx="0" cy="0" rx="76" ry="${adult ? 96 : 86}" ${s(skin)}/>
      ${brd}${hair}${wr}
      <path d="M-56 ${-28 + brow[1]} L-18 ${-30 - brow[0] / 2}" ${ln(9, P.hair)}/>
      <path d="M18 ${-30 - brow[0] / 2} L56 ${-28 + brow[1]}" ${ln(9, P.hair)}/>
      <ellipse cx="-36" cy="0" rx="15" ry="11" fill="#EDE6D6"/><ellipse cx="36" cy="0" rx="15" ry="11" fill="#EDE6D6"/>
      <circle cx="-34" cy="1" r="7.5" fill="#1A1411"/><circle cx="38" cy="1" r="7.5" fill="#1A1411"/>
      <circle cx="-31" cy="-2" r="2.4" fill="#fff"/><circle cx="41" cy="-2" r="2.4" fill="#fff"/>
      ${lid}${gl}
      <path d="M-2 4 C-8 22 -14 32 -4 36 L8 34" ${ln(4, P.skin2)}/>
      ${must}
      <path d="${mouth}" ${ln(5, '#2A1712')}/>`;
  }

  // ---------- full figures (front, ~720 tall at sc=1, feet at y=0) ----------
  function man({ x, y, sc = 1, top = P.shirt, pants = '#2A2C33', jellaba = false, hood = false, armUp = false, holdGlass = false, ...f }) {
    const torso = jellaba
      ? `<path d="M-150 -520 C-170 -380 -170 -120 -160 0 L160 0 C170 -120 170 -380 150 -520 C110 -556 -110 -556 -150 -520Z" ${s(P.jellaba)}/>
         <path d="M0 -540 L0 -300" ${ln(4, P.jellaba2)}/><circle cx="0" cy="-420" r="5" fill="${P.jellaba2}"/><circle cx="0" cy="-370" r="5" fill="${P.jellaba2}"/>
         ${hood ? `<path d="M-90 -540 C-110 -600 -70 -640 0 -640 C70 -640 110 -600 90 -540" ${s(P.jellaba2)}/>` : ''}`
      : `<path d="M-30 -300 L-130 -300 L-120 -8 L-20 -8Z" ${s(pants)}/><path d="M30 -300 L130 -300 L120 -8 L20 -8Z" ${s(pants)}/>
         <path d="M-130 -24 L-10 -24 L-6 6 L-140 6Z" ${s('#1A1411')}/><path d="M10 -24 L130 -24 L140 6 L6 6Z" ${s('#1A1411')}/>
         <path d="M-150 -520 C-168 -420 -160 -330 -140 -290 L140 -290 C160 -330 168 -420 150 -520 C110 -556 -110 -556 -150 -520Z" ${s(top)}/>
         <path d="M-40 -548 L0 -500 L40 -548" ${s('#D8D2C4')}/>`;
    const armL = armUp
      ? `<path d="M-148 -510 C-210 -560 -230 -660 -220 -760" ${ln(64, P.ink)}/><path d="M-148 -510 C-210 -560 -230 -660 -220 -760" ${ln(56, jellaba ? P.jellaba : top)}/><circle cx="-220" cy="-790" r="38" ${s(f.skin || P.skin)}/>`
      : `<path d="M-148 -510 C-190 -430 -196 -360 -186 -280" ${ln(64, P.ink)}/><path d="M-148 -510 C-190 -430 -196 -360 -186 -280" ${ln(56, jellaba ? P.jellaba : top)}/><circle cx="-186" cy="-262" r="34" ${s(f.skin || P.skin)}/>`;
    const armR = holdGlass
      ? `<path d="M148 -510 C200 -440 200 -400 120 -390" ${ln(64, P.ink)}/><path d="M148 -510 C200 -440 200 -400 120 -390" ${ln(56, jellaba ? P.jellaba : top)}/>${tea(96, -380, 0.9)}<circle cx="110" cy="-386" r="32" ${s(f.skin || P.skin)}/>`
      : `<path d="M148 -510 C190 -430 196 -360 186 -280" ${ln(64, P.ink)}/><path d="M148 -510 C190 -430 196 -360 186 -280" ${ln(56, jellaba ? P.jellaba : top)}/><circle cx="186" cy="-262" r="34" ${s(f.skin || P.skin)}/>`;
    return g(x, y, sc, `<ellipse cx="0" cy="8" rx="190" ry="22" fill="rgba(0,0,0,.3)"/>${torso}${armL}${armR}
      <rect x="-34" y="-590" width="68" height="70" ${s(f.skin || P.skin)}/>${g(0, -680, 1, face({ ...f }))}`);
  }

  function kid({ x, y, sc = 1, top = P.kid, card = false, cardText = '7/20', expr = 'sad', headDown = false }) {
    const head = g(0, -470, 0.9, face({ adult: false, expr, hairStyle: 'kid' }), headDown ? 'transform-origin="0 0"' : '');
    return g(x, y, sc, `<ellipse cx="0" cy="6" rx="120" ry="16" fill="rgba(0,0,0,.3)"/>
      <path d="M-24 -220 L-90 -220 L-84 -6 L-18 -6Z" ${s('#2A2C33')}/><path d="M24 -220 L90 -220 L84 -6 L18 -6Z" ${s('#2A2C33')}/>
      <path d="M-96 -20 L-10 -20 L-8 6 L-104 6Z" ${s('#1A1411')}/><path d="M10 -20 L96 -20 L104 6 L8 6Z" ${s('#1A1411')}/>
      <path d="M-104 -380 C-116 -300 -110 -250 -96 -210 L96 -210 C110 -250 116 -300 104 -380 C76 -404 -76 -404 -104 -380Z" ${s(top)}/>
      <path d="M-102 -370 C-130 -310 -110 -260 -60 -250" ${ln(48, P.ink)}/><path d="M-102 -370 C-130 -310 -110 -260 -60 -250" ${ln(40, top)}/>
      <path d="M102 -370 C130 -310 110 -260 60 -250" ${ln(48, P.ink)}/><path d="M102 -370 C130 -310 110 -260 60 -250" ${ln(40, top)}/>
      ${card ? `<g transform="rotate(-6)"><rect x="-74" y="-330" width="148" height="190" rx="4" ${s(P.paper)}/>
        <path d="M-52 -296 H52 M-52 -268 H52 M-52 -240 H20" ${ln(4, P.paper2)}/>
        <text x="0" y="-168" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="44" fill="${P.red}">${cardText}</text></g>` : ''}
      <circle cx="-56" cy="-250" r="26" ${s(P.skin)}/><circle cx="56" cy="-250" r="26" ${s(P.skin)}/>
      <rect x="-26" y="-410" width="52" height="40" ${s(P.skin)}/>${head}`);
  }

  // ---------- busts (close-ups: head + shoulders, head centre at x,y) ----------
  function bust({ x, y, sc = 1, top = P.shirt, jellaba = false, finger = false, ...f }) {
    const col = jellaba ? P.jellaba : top;
    return g(x, y, sc, `
      <path d="M-300 520 C-300 300 -220 200 -100 180 L100 180 C220 200 300 300 300 520Z" ${s(col)}/>
      ${jellaba ? `<path d="M-110 180 C-120 120 -90 100 0 100 C90 100 120 120 110 180" ${s(P.jellaba2)}/><path d="M0 200 L0 520" ${ln(4, P.jellaba2)}/>` : `<path d="M-60 170 L0 250 L60 170" ${s('#D8D2C4')}/>`}
      <rect x="-40" y="100" width="80" height="90" ${s(f.skin || P.skin)}/>
      ${face({ ...f })}
      ${finger ? `<path d="M210 440 C230 300 240 180 250 60" ${ln(78, P.ink)}/><path d="M210 440 C230 300 240 180 250 60" ${ln(70, col)}/>
        <ellipse cx="252" cy="20" rx="40" ry="48" ${s(f.skin || P.skin)}/><rect x="244" y="-70" width="24" height="80" rx="12" ${s(f.skin || P.skin)}/>` : ''}`);
  }

  // ---------- props ----------
  function teapot(x, y, sc = 1) {
    return g(x, y, sc, `<path d="M-70 0 C-96 -40 -86 -96 -40 -112 L40 -112 C86 -96 96 -40 70 0Z" ${s(P.metal)}/>
      <path d="M-40 -112 L-30 -150 L30 -150 L40 -112" ${s(P.metal2)}/><path d="M-30 -150 C-26 -176 26 -176 30 -150" ${s(P.metal)}/>
      <circle cx="0" cy="-186" r="12" ${s(P.metal2)}/><path d="M76 -40 C120 -50 140 -90 170 -150" ${ln(18, P.ink)}/><path d="M76 -40 C120 -50 140 -90 170 -150" ${ln(12, P.metal)}/>
      <path d="M-76 -96 C-130 -100 -130 -20 -74 -24" ${ln(14, P.ink)}/><path d="M-76 -96 C-130 -100 -130 -20 -74 -24" ${ln(8, P.metal2)}/>
      <path d="M-60 -60 Q0 -40 60 -60" ${ln(3, P.metal2)}/><ellipse cx="0" cy="4" rx="80" ry="12" ${s(P.metal2)}/>`);
  }
  function tea(x, y, sc = 1) {
    return g(x, y, sc, `<path d="M-30 0 L-38 -92 L38 -92 L30 0Z" ${s('rgba(201,178,122,.55)')}/><path d="M-34 -50 L34 -50 L30 0 L-30 0Z" fill="${P.glass}" opacity=".9"/>
      <path d="M-38 -92 L38 -92" ${ln(4, P.gold2)}/><path d="M-24 -84 L-28 -10" ${ln(4, 'rgba(255,255,255,.35)')}/>`);
  }
  function tray(x, y, sc = 1) {
    return g(x, y, sc, `<ellipse cx="0" cy="0" rx="260" ry="54" ${s(P.metal2)}/><ellipse cx="0" cy="-8" rx="230" ry="42" ${s(P.metal)}/>
      ${teapot(-60, -10, 0.95)}${tea(90, -14, 1)}${tea(170, -4, 0.9)}`);
  }
  function belt(x, y, sc = 1, glint = false) {
    return g(x, y, sc, `<circle cx="0" cy="0" r="10" fill="#1A1411"/>
      <path d="M-36 16 L36 16 L44 96 L-44 96Z" fill="none" stroke="${P.buckle}" stroke-width="12" stroke-linejoin="round"/>
      <path d="M0 18 L0 90" ${ln(6, P.buckle)}/>
      <path d="M-30 96 L-30 520 Q0 556 30 520 L30 96Z" ${s(P.belt)}/>
      <path d="M-22 96 L-22 512" ${ln(3, 'rgba(255,255,255,.12)')}/>
      ${[200, 260, 320].map(v => `<circle cx="0" cy="${v}" r="6" fill="${P.wall2}"/>`).join('')}
      ${glint ? `<path d="M-40 30 L-20 30 M-30 20 L-30 40" ${ln(5, P.yellow)}/>` : ''}`);
  }
  function frame(x, y, w, h, inner = '') {
    return `<rect x="${x + 16}" y="${y + 18}" width="${w}" height="${h}" fill="rgba(0,0,0,.35)"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" ${s(P.gold)}/><rect x="${x + 16}" y="${y + 16}" width="${w - 32}" height="${h - 32}" ${s(P.gold2)}/>
      <rect x="${x + 34}" y="${y + 34}" width="${w - 68}" height="${h - 68}" ${s(P.wall2)}/>${inner}`;
  }
  function frieze(y, h = 120) {
    let st = '';
    for (let i = 0; i < 10; i++) { const cx = 60 + i * 120; st += `<path d="M${cx} ${y + 18} L${cx + 12} ${y + 48} L${cx + 42} ${y + 60} L${cx + 12} ${y + 72} L${cx} ${y + 102} L${cx - 12} ${y + 72} L${cx - 42} ${y + 60} L${cx - 12} ${y + 48}Z" fill="${P.gold}" stroke="${P.ink}" stroke-width="3"/><circle cx="${cx}" cy="${y + 60}" r="10" fill="${P.frieze}"/>`; }
    return `<rect x="-10" y="${y}" width="1100" height="${h}" fill="${P.frieze}" stroke="${P.ink}" stroke-width="${LW}"/>${st}<line x1="-10" y1="${y + h + 10}" x2="1090" y2="${y + h + 10}" ${ln(6, P.gold)}/>`;
  }
  function salon({ beltOn = 'none', glint = false } = {}) {
    let cush = '';
    for (let i = 0; i < 5; i++) cush += `<rect x="${-10 + i * 225}" y="1030" width="205" height="160" rx="30" ${s(P.gold)}/><circle cx="${92 + i * 225}" cy="1110" r="40" ${s(P.sed)}/>`;
    const bWall = beltOn === 'frame' ? frame(560, 560, 360, 440, belt(740, 640, 0.62, glint)) : beltOn === 'nail' ? belt(740, 600, 0.75, glint) : '';
    return `<rect width="1080" height="1920" fill="${P.wall}"/>${frieze(300)}
      <rect x="-10" y="440" width="1100" height="560" fill="${P.wall2}" opacity=".25"/>${bWall}
      <rect x="-20" y="1010" width="1120" height="190" rx="26" ${s(P.sed)}/>${cush}
      <rect x="-20" y="1190" width="1120" height="150" rx="18" ${s(P.sed)}/><rect x="-20" y="1330" width="1120" height="50" ${s(P.wood)}/>
      <rect x="-10" y="1380" width="1100" height="560" ${s(P.carpet)}/><rect x="40" y="1430" width="1000" height="460" ${ln(4, P.gold)} stroke-dasharray="18 14"/>`;
  }
  function table(x, y, sc = 1, withTea = true) {
    return g(x, y, sc, `<ellipse cx="0" cy="150" rx="230" ry="40" fill="rgba(0,0,0,.3)"/><rect x="-30" y="10" width="60" height="150" ${s(P.wood)}/>
      <ellipse cx="0" cy="0" rx="240" ry="54" ${s(P.wood)}/><ellipse cx="0" cy="-6" rx="214" ry="42" ${s(P.wood2)}/>${withTea ? tray(0, -12, 0.62) : ''}`);
  }
  function adoulDoc(x, y, sc = 1) {
    let lines = '';
    for (let i = 0; i < 9; i++) lines += `<path d="M${-230 + (i % 2) * 20} ${-120 + i * 48} C-120 ${-130 + i * 48} 40 ${-110 + i * 48} ${230 - (i % 3) * 30} ${-122 + i * 48}" ${ln(6, '#3A2A1E')}/>`;
    return g(x, y, sc, `<rect x="-300" y="-420" width="600" height="840" rx="8" ${s(P.paper)}/><rect x="-300" y="-420" width="600" height="840" fill="url(#paperG)" opacity=".5"/>
      <circle cx="0" cy="-270" r="88" ${s('#7A5A3A')}/><circle cx="0" cy="-270" r="70" ${ln(4, '#4A3424')}/>
      <path d="M0 -330 L18 -288 L62 -270 L18 -252 L0 -210 L-18 -252 L-62 -270 L-18 -288Z" ${ln(4, '#4A3424')}/>${lines}
      <path d="M140 330 C170 300 200 340 230 310 C200 360 160 370 140 330Z" fill="#3A2A1E"/>`);
  }
  function examPaper(x, y, sc = 1, grade = '7/20') {
    return g(x, y, sc, `<rect x="-220" y="-300" width="440" height="600" rx="6" ${s(P.paper)}/>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M-170 ${-200 + i * 56} H${130 - (i % 3) * 40}" ${ln(6, P.paper2)}/>`).join('')}
      <circle cx="120" cy="-210" r="78" ${ln(8, P.red)}/><text x="120" y="-186" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="64" fill="${P.red}">${grade}</text>`);
  }
  function hand(x, y, sc = 1, col = P.skin, raised = true) {
    return g(x, y, sc, `<path d="M-60 300 L-50 40 C-90 -20 -96 -120 -80 -200 C-74 -230 -40 -226 -40 -196 L-36 -110 L-30 -250 C-28 -282 8 -284 8 -250 L8 -120 L22 -270 C26 -300 62 -296 60 -264 L50 -116 L74 -240 C80 -270 112 -262 108 -232 L84 -60 C110 -110 140 -120 150 -96 C140 -40 100 30 60 60 L60 300Z" ${s(col)}/>`);
  }
  function ghostHand(x, y, sc = 1) {
    return g(x, y, sc, `<path d="M-60 300 L-50 40 C-90 -20 -96 -120 -80 -200 C-74 -230 -40 -226 -40 -196 L-36 -110 L-30 -250 C-28 -282 8 -284 8 -250 L8 -120 L22 -270 C26 -300 62 -296 60 -264 L50 -116 L74 -240 C80 -270 112 -262 108 -232 L84 -60 C110 -110 140 -120 150 -96 C140 -40 100 30 60 60 L60 300Z" ${ln(6, '#F5F3EE')} stroke-dasharray="2 14"/>`);
  }
  function canal() {
    let houses = '';
    const cols = ['#3B2A22', '#4A3326', '#2E3A3A', '#46301F', '#3A2E2A', '#2F3236'];
    for (let i = 0; i < 6; i++) {
      const x = -40 + i * 190, h = 620 + (i % 3) * 90, top = 1180 - h;
      houses += `<path d="M${x} 1180 L${x} ${top + 80} L${x + 40} ${top + 80} L${x + 40} ${top + 40} L${x + 80} ${top} L${x + 120} ${top + 40} L${x + 120} ${top + 80} L${x + 170} ${top + 80} L${x + 170} 1180Z" ${s(cols[i])}/>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) houses += `<rect x="${x + 30 + c * 70}" y="${top + 140 + r * 130}" width="44" height="78" fill="${(r + c + i) % 3 === 0 ? P.lamp : '#161210'}" opacity="${(r + c + i) % 3 === 0 ? .85 : 1}" stroke="${P.ink}" stroke-width="3"/>`;
    }
    return `<rect width="1080" height="1920" fill="${P.sky}"/><circle cx="820" cy="300" r="70" fill="#D8D2BE" opacity=".85"/>${houses}
      <rect x="-10" y="1180" width="1100" height="40" ${s('#2A2420')}/><rect x="-10" y="1220" width="1100" height="720" fill="${P.canal}"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${80 + i * 170} ${1300 + (i % 2) * 60} h70" ${ln(5, 'rgba(255,201,138,.35)')}/>`).join('')}
      <path d="M380 1420 L700 1420 L660 1480 L420 1480Z" ${s('#3A2412')}/>`;
  }
  function candle(x, y, sc = 1) {
    return g(x, y, sc, `<ellipse cx="0" cy="-260" rx="160" ry="200" fill="${P.lamp}" opacity=".12"/><ellipse cx="0" cy="-230" rx="70" ry="100" fill="${P.lamp}" opacity=".18"/>
      <rect x="-40" y="-200" width="80" height="200" ${s('#E6DCC4')}/><path d="M0 -200 L0 -220" ${ln(4, '#1A1411')}/>
      <path d="M0 -300 C30 -260 20 -228 0 -220 C-20 -228 -30 -260 0 -300Z" fill="${P.yellow}" stroke="${P.ink}" stroke-width="3"/><ellipse cx="0" cy="6" rx="90" ry="16" ${s(P.metal2)}/>`);
  }
  function glassesBig(x, y, sc = 1) {
    return g(x, y, sc, `<circle cx="-190" cy="0" r="160" fill="rgba(200,220,230,.12)" stroke="#1A1411" stroke-width="22"/>
      <circle cx="190" cy="0" r="160" fill="rgba(200,220,230,.12)" stroke="#1A1411" stroke-width="22"/>
      <path d="M-40 -10 Q0 -40 40 -10" ${ln(20, '#1A1411')}/><path d="M-350 -20 L-460 -60 M350 -20 L460 -60" ${ln(18, '#1A1411')}/>
      <path d="M-260 -80 Q-230 -110 -190 -116" ${ln(10, 'rgba(255,255,255,.4)')}/><path d="M120 -80 Q150 -110 190 -116" ${ln(10, 'rgba(255,255,255,.4)')}/>`);
  }
  function robot(x, y, sc = 1) {
    return g(x, y, sc, `<rect x="-200" y="-200" width="400" height="330" rx="40" ${s(P.metal)}/><rect x="-150" y="-140" width="300" height="160" rx="20" ${s('#1C2C33')}/>
      <circle cx="-70" cy="-60" r="34" fill="${P.yellow}" stroke="${P.ink}" stroke-width="4"/><circle cx="70" cy="-60" r="34" fill="${P.yellow}" stroke="${P.ink}" stroke-width="4"/>
      <path d="M-80 40 C-60 10 -20 14 0 30 C20 14 60 10 80 40 C50 56 20 50 0 44 C-20 50 -50 56 -80 40Z" fill="${P.hair}"/>
      <path d="M0 -200 L0 -280" ${ln(10, P.metal2)}/><circle cx="0" cy="-300" r="22" ${s(P.red)}/>
      <rect x="-260" y="150" width="520" height="440" rx="30" ${s(P.metal2)}/><rect x="-150" y="230" width="300" height="200" rx="10" ${s(P.paper)}/>
      ${[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4, 5].map(c => `<rect x="${-120 + c * 42}" y="${258 + r * 40}" width="22" height="16" fill="${(r * 7 + c * 3) % 4 ? '#1A1411' : P.paper}"/>`).join('')).join('')}
      <text x="0" y="530" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="64" fill="${P.paper}">1994</text>`);
  }
  function lensMaker() {
    return `<rect width="1080" height="1920" fill="${P.night}"/><rect x="-10" y="1160" width="1100" height="780" ${s(P.wood)}/>
      ${candle(860, 1160, 0.9)}${man({ x: 380, y: 1500, sc: 1.05, top: '#2A2320', pants: '#1E1A17', expr: 'calm', hairStyle: 'short' })}
      <path d="M220 1150 L560 1150 L540 1180 L240 1180Z" ${s(P.metal2)}/><ellipse cx="560" cy="1060" rx="70" ry="70" fill="rgba(200,220,230,.35)" stroke="${P.ink}" stroke-width="5"/>
      <path d="M520 1030 Q540 1010 566 1006" ${ln(6, 'rgba(255,255,255,.6)')}/>`;
  }
  function writing() {
    return `<rect width="1080" height="1920" fill="${P.night}"/>${candle(800, 1120, 1.1)}
      <rect x="-10" y="1120" width="1100" height="820" ${s(P.wood2)}/>
      <path d="M200 1080 L700 1080 L740 1150 L160 1150Z" ${s(P.paper)}/><path d="M450 1080 L450 1150" ${ln(4, P.paper2)}/>
      ${[0, 1, 2].map(i => `<path d="M220 ${1096 + i * 16} H420 M480 ${1096 + i * 16} H680" ${ln(3, '#3A2A1E')}/>`).join('')}
      <path d="M560 1110 C620 940 700 820 820 720 C760 860 680 980 580 1116Z" ${s('#E9E2D2')}/><path d="M560 1110 L820 720" ${ln(3, P.paper2)}/>`;
  }
  function sofaJoke() {
    return `<rect width="1080" height="1920" fill="${P.wall}"/><rect x="-10" y="1300" width="1100" height="640" ${s(P.carpet)}/>
      <rect x="140" y="900" width="800" height="300" rx="50" ${s('#3E4A3A')}/><rect x="100" y="1100" width="880" height="220" rx="40" ${s('#4A5846')}/>
      ${man({ x: 540, y: 1330, sc: 0.95, top: '#3B4A5E', expr: 'calm', mustache: true })}
      <path d="M760 1300 L880 1300 L900 1340 L740 1340Z" ${s('#E9E2D2')}/><path d="M770 1300 Q820 1270 870 1300" ${ln(4, P.red)}/>
      <rect x="160" y="520" width="300" height="300" rx="8" ${s(P.paper)}/><rect x="160" y="520" width="300" height="70" ${s(P.red)}/>
      <text x="310" y="760" text-anchor="middle" font-family="Alexandria" font-weight="900" font-size="120" fill="#1D1D22">غدا</text>`;
  }

  // ---------- paper / film helpers ----------
  const defs = `<defs><linearGradient id="paperG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#8A6A40" stop-opacity=".25"/></linearGradient>
    <radialGradient id="lampG" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="${P.lamp}" stop-opacity=".22"/><stop offset="1" stop-color="${P.lamp}" stop-opacity="0"/></radialGradient></defs>`;
  const svg = (inner, extra = '') => `<svg viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" ${extra}>${defs}${inner}</svg>`;

  window.DRAW = { P, svg, face, man, kid, bust, teapot, tea, tray, belt, frame, frieze, salon, table, adoulDoc, examPaper, hand, ghostHand, canal, candle, glassesBig, robot, lensMaker, writing, sofaJoke, g, s, ln };
})();
