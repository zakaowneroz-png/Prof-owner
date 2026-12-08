// Rigged cut-out characters for video 1 (style D). Hand-coded SVG, no AI.
// RIG.make(name, kind, opts) returns an SVG <g> whose parts have ids:
//   #<name>  (root, feet at 0,0)  #<name>-body  #<name>-head  #<name>-brows  #<name>-lids
//   #<name>-pupils  #<name>-mouth  #<name>-armL  #<name>-armL-lo  #<name>-armR  #<name>-armR-lo
// Pivots (svgOrigin, in the root's local space) are in RIG.pivots(kind).
(function () {
  const P = window.DRAW.P;
  const INK = 'rgba(12,9,7,.9)', LW = 4;
  const st = (f, w = LW) => `fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const ln = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

  const KINDS = {
    dad:  { h: 1.0, skin: '#9A6A47', shade: '#7E5435', hair: '#2E2824', grey: true, mustache: 'big', cloth: 'jellaba', col: '#6B5A44', col2: '#4F4130', trim: '#B48A3E', brow: 'heavy', age: 'old' },
    abd:  { h: 1.0, skin: '#A06E4A', shade: '#845A3A', hair: '#1A1411', mustache: 'neat', cloth: 'shirt', col: '#3B4A5E', col2: '#2C3848', pants: '#26282E', brow: 'normal', age: 'adult' },
    kid:  { h: 0.72, skin: '#A87650', shade: '#8C6040', hair: '#1A1411', mustache: null, cloth: 'sweater', col: '#2E4A6E', col2: '#243B58', stripe: '#C9A04A', pants: '#2A2C33', brow: 'thin', age: 'kid' },
    son:  { h: 0.72, skin: '#A87650', shade: '#8C6040', hair: '#241A14', mustache: null, cloth: 'sweater', col: '#6E3B2A', col2: '#552D20', stripe: '#D8D2C4', pants: '#2A2C33', brow: 'thin', age: 'kid' },
    spin: { h: 1.0, skin: '#C79A78', shade: '#A57C5C', hair: '#1A1411', mustache: 'thin', cloth: 'coat', col: '#1E1A17', col2: '#14110F', collar: '#E9E2D2', pants: '#1E1A17', brow: 'normal', age: 'adult', longHair: true }
  };

  // ---------- head (centre at 0,0; ~240 tall) ----------
  function head(n, k) {
    const K = KINDS[k], kid = K.age === 'kid';
    const jaw = kid
      ? 'M-80 -10 C-84 -96 -44 -128 0 -128 C44 -128 84 -96 80 -10 C78 50 52 96 0 104 C-52 96 -78 50 -80 -10Z'
      : 'M-78 -24 C-80 -98 -42 -128 0 -128 C42 -128 80 -98 78 -24 C76 44 54 102 0 116 C-54 102 -76 44 -78 -24Z';
    const hairStr = K.longHair
      ? `<path d="M-96 -20 C-110 -120 -40 -150 0 -146 C50 -146 110 -120 96 -20 C100 60 110 140 90 200 L60 160 C70 80 66 0 60 -56 C30 -90 -30 -90 -60 -56 C-66 0 -70 80 -60 160 L-90 200 C-110 140 -100 60 -96 -20Z" ${st(K.hair)}/>`
      : kid
        ? `<path d="M-84 -30 C-94 -120 -30 -150 6 -144 C60 -138 92 -100 84 -30 C74 -70 52 -84 30 -78 C20 -100 -18 -104 -34 -80 C-56 -80 -76 -60 -84 -30Z" ${st(K.hair)}/>
`
        : `<path d="M-82 -38 C-88 -118 -36 -146 6 -142 C58 -138 90 -108 82 -38 C74 -82 44 -96 0 -96 C-44 -96 -70 -80 -82 -38Z" ${st(K.grey ? '#4A433E' : K.hair)}/>
           ${K.grey ? `<path d="M-74 -60 C-60 -90 -30 -100 -6 -100 M20 -100 C46 -98 66 -86 74 -60" ${ln('#8C857E', 5)}/>` : `<path d="M-40 -104 C-20 -116 20 -118 40 -106" ${ln('#3A2E26', 5)}/>`}`;
    const browsW = K.brow === 'heavy' ? 13 : K.brow === 'thin' ? 7 : 10;
    const must = K.mustache === 'big'
      ? `<path d="M-54 48 C-40 28 -14 30 0 40 C14 30 40 28 54 48 C46 64 20 60 0 54 C-20 60 -46 64 -54 48Z" ${st(K.grey ? '#4A433E' : K.hair, 3)}/>`
      : K.mustache === 'neat' ? `<path d="M-40 46 C-28 34 -10 36 0 42 C10 36 28 34 40 46 C30 54 12 52 0 50 C-12 52 -30 54 -40 46Z" ${st(K.hair, 3)}/>`
        : K.mustache === 'thin' ? `<path d="M-30 46 Q0 36 30 46" ${ln(K.hair, 5)}/>` : '';
    const wr = K.age === 'old' ? `<path d="M-42 -60 Q0 -68 42 -60 M-34 -74 Q0 -80 34 -74" ${ln(K.shade, 3)}/><path d="M-58 36 Q-54 60 -44 72 M58 36 Q54 60 44 72" ${ln(K.shade, 4)}/>` : '';
    const eyeY = kid ? -6 : -10, ex = kid ? 36 : 34;
    return `<g id="${n}-head">
      <ellipse cx="-80" cy="${eyeY + 16}" rx="15" ry="24" ${st(K.skin)}/><path d="M-84 ${eyeY + 6} q-6 10 0 20" ${ln(K.shade, 3)}/>
      <ellipse cx="80" cy="${eyeY + 16}" rx="15" ry="24" ${st(K.skin)}/><path d="M84 ${eyeY + 6} q6 10 0 20" ${ln(K.shade, 3)}/>
      <path d="${jaw}" ${st(K.skin)}/>
      <path d="M78 -24 C76 44 54 102 0 116 C40 92 60 40 62 -20 C64 -70 50 -100 30 -120 C64 -104 80 -70 78 -24Z" fill="${K.shade}" opacity=".55"/>
      ${hairStr}${wr}
      <ellipse cx="-50" cy="${eyeY + 40}" rx="16" ry="9" fill="#C0604A" opacity=".18"/><ellipse cx="50" cy="${eyeY + 40}" rx="16" ry="9" fill="#C0604A" opacity=".18"/>
      <g id="${n}-eyes">
        <path d="M${-ex - 20} ${eyeY} Q${-ex} ${eyeY - 16} ${-ex + 20} ${eyeY} Q${-ex} ${eyeY + 12} ${-ex - 20} ${eyeY}Z" fill="#EFE8DA"/>
        <path d="M${ex - 20} ${eyeY} Q${ex} ${eyeY - 16} ${ex + 20} ${eyeY} Q${ex} ${eyeY + 12} ${ex - 20} ${eyeY}Z" fill="#EFE8DA"/>
        <g id="${n}-pupils"><circle cx="${-ex}" cy="${eyeY}" r="9.5" fill="#4A2E1C"/><circle cx="${ex}" cy="${eyeY}" r="9.5" fill="#4A2E1C"/>
          <circle cx="${-ex}" cy="${eyeY}" r="5" fill="#120C08"/><circle cx="${ex}" cy="${eyeY}" r="5" fill="#120C08"/>
          <circle cx="${-ex + 3}" cy="${eyeY - 4}" r="2.6" fill="#fff"/><circle cx="${ex + 3}" cy="${eyeY - 4}" r="2.6" fill="#fff"/></g>
        <path d="M${-ex - 22} ${eyeY - 1} Q${-ex} ${eyeY - 19} ${-ex + 22} ${eyeY - 1}" ${ln('#1A1411', 4.5)}/>
        <path d="M${ex - 22} ${eyeY - 1} Q${ex} ${eyeY - 19} ${ex + 22} ${eyeY - 1}" ${ln('#1A1411', 4.5)}/>
        <g id="${n}-lids" opacity="0"><path d="M${-ex - 22} ${eyeY - 1} Q${-ex} ${eyeY - 20} ${-ex + 22} ${eyeY - 1} Q${-ex} ${eyeY + 13} ${-ex - 22} ${eyeY - 1}Z" fill="${K.skin}" stroke="#1A1411" stroke-width="3"/>
          <path d="M${ex - 22} ${eyeY - 1} Q${ex} ${eyeY - 20} ${ex + 22} ${eyeY - 1} Q${ex} ${eyeY + 13} ${ex - 22} ${eyeY - 1}Z" fill="${K.skin}" stroke="#1A1411" stroke-width="3"/></g>
      </g>
      <g id="${n}-brows"><path id="${n}-browL" d="M${-ex - 24} ${eyeY - 30} Q${-ex} ${eyeY - 40} ${-ex + 22} ${eyeY - 32}" ${ln(K.grey ? '#4A433E' : K.hair, browsW)}/>
        <path id="${n}-browR" d="M${ex - 22} ${eyeY - 32} Q${ex} ${eyeY - 40} ${ex + 24} ${eyeY - 30}" ${ln(K.grey ? '#4A433E' : K.hair, browsW)}/></g>
      <path d="M-4 ${eyeY + 8} C-10 ${eyeY + 30} -18 ${eyeY + 42} -6 ${eyeY + 48} C2 ${eyeY + 52} 12 ${eyeY + 50} 16 ${eyeY + 44}" ${ln(K.shade, 4.5)}/>
      <g id="${n}-mouth"><path id="${n}-mouthC" d="M-24 ${kid ? 62 : 70} Q0 ${kid ? 70 : 76} 24 ${kid ? 62 : 70}" ${ln('#3A1E16', 5)}/>
        <path id="${n}-mouthO" opacity="0" d="M-22 ${kid ? 60 : 68} Q0 ${kid ? 58 : 64} 22 ${kid ? 60 : 68} Q0 ${kid ? 96 : 104} -22 ${kid ? 60 : 68}Z" fill="#3A1E16" stroke="#1A0E0A" stroke-width="3"/></g>
      ${must}</g>`;
  }

  // ---------- arm (shoulder at 0,0, hangs down; lower arm pivots at elbow) ----------
  function arm(n, side, K, pose = 'down') {
    const c = K.cloth === 'jellaba' ? K.col : K.col, sx = side === 'L' ? -1 : 1;
    const up = `<path d="M0 0 L${sx * 8} 170" ${ln(INK, 74)}/><path d="M0 0 L${sx * 8} 170" ${ln(c, 66)}/>`;
    const sleeve = K.cloth === 'jellaba' ? `<path d="M${sx * 8 - 38} 280 L${sx * 8 + 38} 280" ${ln(K.trim, 6)}/>` : K.cloth === 'shirt' ? `<path d="M${sx * 8 - 32} 284 L${sx * 8 + 32} 284" ${ln('#D8D2C4', 8)}/>` : '';
    const handFist = `<ellipse cx="${sx * 10}" cy="330" rx="34" ry="40" ${st(K.skin)}/><path d="M${sx * 10 - 20} 322 q${sx * 22} -8 ${sx * 40} 0" ${ln(K.shade, 3)}/>`;
    const handPoint = `<ellipse cx="${sx * 10}" cy="330" rx="34" ry="40" ${st(K.skin)}/><rect x="${sx * 10 - 11}" y="236" width="22" height="90" rx="11" ${st(K.skin)}/>`;
    return `<g id="${n}-arm${side}">${up}<g id="${n}-arm${side}-lo"><path d="M${sx * 8} 170 L${sx * 10} 300" ${ln(INK, 66)}/><path d="M${sx * 8} 170 L${sx * 10} 300" ${ln(c, 58)}/>${sleeve}${pose === 'point' ? handPoint : handFist}</g></g>`;
  }

  // ---------- body (feet at 0,0) ----------
  function body(n, k) {
    const K = KINDS[k];
    let b = '';
    if (K.cloth === 'jellaba') {
      b = `<path d="M-180 -720 C-206 -500 -210 -200 -196 0 L196 0 C210 -200 206 -500 180 -720 C130 -770 -130 -770 -180 -720Z" ${st(K.col)}/>
        <path d="M-120 -770 C-150 -840 -80 -880 0 -880 C80 -880 150 -840 120 -770 C80 -740 -80 -740 -120 -770Z" ${st(K.col2)}/>
        <path d="M0 -760 L0 -360" ${ln(K.trim, 7)}/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="0" cy="${-720 + i * 60}" r="6" fill="${K.trim}"/>`).join('')}
        <path d="M-150 -600 C-160 -420 -158 -260 -150 -80 M150 -600 C160 -420 158 -260 150 -80" ${ln(K.col2, 4)}/>
        <path d="M-60 0 L-50 20 L-150 20 L-140 0Z M60 0 L50 20 L150 20 L140 0Z" ${st('#C9A04A')}/>`;
    } else if (K.cloth === 'shirt' || K.cloth === 'coat') {
      const top = K.cloth === 'coat' ? K.col : K.col;
      b = `<path d="M-40 -420 L-150 -420 L-140 -10 L-30 -10Z" ${st(K.pants)}/><path d="M40 -420 L150 -420 L140 -10 L30 -10Z" ${st(K.pants)}/>
        <path d="M-156 -26 L-20 -26 L-14 8 L-166 8Z" ${st('#120E0B')}/><path d="M20 -26 L156 -26 L166 8 L14 8Z" ${st('#120E0B')}/>
        <path d="M-178 -720 C-196 -600 -186 -480 -164 -400 L164 -400 C186 -480 196 -600 178 -720 C130 -770 -130 -770 -178 -720Z" ${st(top)}/>
        ${K.cloth === 'shirt' ? `<path d="M-54 -760 L0 -690 L54 -760 L30 -770 L0 -730 L-30 -770Z" ${st('#E4DED0')}/><path d="M0 -690 L0 -410" ${ln(K.col2, 4)}/>${[0, 1, 2, 3].map(i => `<circle cx="10" cy="${-660 + i * 66}" r="6" fill="#D8D2C4"/>`).join('')}<path d="M-164 -410 L164 -410" ${ln('#1A1411', 14)}/><rect x="-18" y="-422" width="36" height="24" fill="${P.buckle}" stroke="${INK}" stroke-width="3"/>`
          : `<path d="M-70 -770 C-60 -720 60 -720 70 -770 L40 -700 L0 -730 L-40 -700Z" ${st(K.collar)}/>`}`;
    } else { // sweater (kids)
      b = `<path d="M-30 -330 L-120 -330 L-112 -8 L-22 -8Z" ${st(K.pants)}/><path d="M30 -330 L120 -330 L112 -8 L22 -8Z" ${st(K.pants)}/>
        <path d="M-126 -26 L-12 -26 L-8 8 L-136 8Z" ${st('#120E0B')}/><path d="M12 -26 L126 -26 L136 8 L8 8Z" ${st('#120E0B')}/>
        <path d="M-140 -560 C-156 -470 -150 -390 -132 -320 L132 -320 C150 -390 156 -470 140 -560 C100 -598 -100 -598 -140 -560Z" ${st(K.col)}/>
        <path d="M-146 -470 L146 -470 M-142 -440 L142 -440" ${ln(K.stripe, 10)}/><path d="M-40 -592 Q0 -566 40 -592" ${ln(K.col2, 8)}/>`;
    }
    return `<g id="${n}-body">${b}</g>`;
  }

  const GEO = {
    jellaba: { neck: -790, head: -925, shL: [-172, -700], shR: [172, -700] },
    shirt: { neck: -790, head: -925, shL: [-172, -700], shR: [172, -700] },
    coat: { neck: -790, head: -925, shL: [-172, -700], shR: [172, -700] },
    sweater: { neck: -600, head: -722, shL: [-134, -540], shR: [134, -540] }
  };
  function pivots(k) { const K = KINDS[k], G = GEO[K.cloth]; return { head: `0 ${G.neck}`, armL: `${G.shL[0]} ${G.shL[1]}`, armR: `${G.shR[0]} ${G.shR[1]}`, feet: '0 0' }; }

  function make(n, k, { x = 0, y = 0, sc = 1, poseR = 'down', poseL = 'down', hood = false } = {}) {
    const K = KINDS[k], G = GEO[K.cloth];
    const neck = `<rect x="-36" y="${G.neck}" width="72" height="80" ${st(K.skin)}/><rect x="-36" y="${G.neck + 30}" width="72" height="30" fill="${K.shade}" opacity=".5"/>`;
    const armsBack = `<g transform="translate(${G.shL[0]} ${G.shL[1]})">${arm(n, 'L', K, poseL)}</g>`;
    const armsFront = `<g transform="translate(${G.shR[0]} ${G.shR[1]})">${arm(n, 'R', K, poseR)}</g>`;
    return `<g transform="translate(${x} ${y}) scale(${sc})"><g id="${n}">
      <ellipse cx="0" cy="10" rx="${K.age === 'kid' ? 150 : 220}" ry="26" fill="rgba(0,0,0,.32)"/>
      ${body(n, k)}${neck}${armsBack}${armsFront}
      <g transform="translate(0 ${G.head}) scale(1.3)">${head(n, k)}</g></g></g>`;
  }

  // head-only close-up rig (bust): shoulders + head, head centre at 0,0
  function bust(n, k, { x = 0, y = 0, sc = 1, pointR = false } = {}) {
    const K = KINDS[k];
    const col = K.col;
    const shoulders = K.cloth === 'jellaba'
      ? `<path d="M-330 600 C-330 330 -240 220 -110 200 L110 200 C240 220 330 330 330 600Z" ${st(col)}/><path d="M-130 210 C-150 140 -100 110 0 110 C100 110 150 140 130 210" ${st(K.col2)}/><path d="M0 220 L0 600" ${ln(K.trim, 7)}/>`
      : K.cloth === 'sweater'
        ? `<path d="M-300 600 C-300 330 -220 230 -100 210 L100 210 C220 230 300 330 300 600Z" ${st(col)}/><path d="M-300 470 L300 470 M-300 500 L300 500" ${ln(K.stripe, 12)}/>`
        : `<path d="M-330 600 C-330 330 -240 220 -110 200 L110 200 C240 220 330 330 330 600Z" ${st(col)}/>${K.cloth === 'shirt' ? `<path d="M-70 196 L0 290 L70 196 L40 186 L0 240 L-40 186Z" ${st('#E4DED0')}/>` : `<path d="M-90 196 C-70 250 70 250 90 196 L50 290 L0 250 L-50 290Z" ${st(K.collar)}/>`}`;
    const neck = `<rect x="-44" y="90" width="88" height="120" ${st(K.skin)}/><rect x="-44" y="130" width="88" height="40" fill="${K.shade}" opacity=".5"/>`;
    const point = pointR ? `<g transform="translate(250 330)"><g id="${n}-armR"><path d="M0 0 C20 -100 30 -200 34 -280" ${ln(INK, 84)}/><path d="M0 0 C20 -100 30 -200 34 -280" ${ln(col, 76)}/>
      ${K.cloth === 'jellaba' ? `<path d="M0 -240 L68 -230" ${ln(K.trim, 6)}/>` : ''}<ellipse cx="36" cy="-320" rx="44" ry="50" ${st(K.skin)}/><rect x="24" y="-430" width="26" height="110" rx="13" ${st(K.skin)}/></g></g>` : '';
    return `<g transform="translate(${x} ${y}) scale(${sc})"><g id="${n}">${shoulders}${neck}${point}<g transform="translate(0 0)">${head(n, k)}</g></g></g>`;
  }

  window.RIG = { make, bust, pivots, KINDS };
})();
