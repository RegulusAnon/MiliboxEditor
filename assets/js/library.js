/*!
 * Pantheon Military Infobox Editor — library.js
 * Built-in image library, generated 100% offline as SVG:
 *  - national & organisation flags
 *  - flag maker (for fictional / alternate-history groups)
 *  - air-force roundels
 *  - coat-of-arms (shield) maker
 *  - patch / badge maker
 *  - NATO APP-6 style unit symbols
 * Powered by Pantheon Team.
 */
(function (W) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * SVG helpers
   * ------------------------------------------------------------------ */
  const NS = 'http://www.w3.org/2000/svg';
  const f2 = (n) => Math.round(n * 100) / 100;
  function doc(w, h, body) {
    return `<svg xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  }
  function toDataUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  function xml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function starPts(cx, cy, r, n, ratio, rot) {
    n = n || 5; ratio = ratio || 0.382; rot = rot == null ? -90 : rot;
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const rr = i % 2 ? r * ratio : r;
      const a = (rot + i * 180 / n) * Math.PI / 180;
      pts.push(f2(cx + rr * Math.cos(a)) + ',' + f2(cy + rr * Math.sin(a)));
    }
    return pts.join(' ');
  }
  const star = (cx, cy, r, fill, n, ratio, rot) => `<polygon points="${starPts(cx, cy, r, n, ratio, rot)}" fill="${fill}"/>`;
  const rect = (x, y, w, h, fill) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}"/>`;
  const circle = (cx, cy, r, fill, extra) => `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}" fill="${fill}"${extra || ''}/>`;

  /** Horizontal (or vertical) colour bands with optional proportions. */
  function bands(w, h, colors, ratios, vertical) {
    const tot = ratios ? ratios.reduce((a, b) => a + b, 0) : colors.length;
    let pos = 0, out = '';
    colors.forEach((c, i) => {
      const size = (vertical ? w : h) * ((ratios ? ratios[i] : 1) / tot);
      const pad = i < colors.length - 1 ? 0.4 : 0; // avoid hairline seams
      out += vertical ? rect(pos, 0, size + pad, h, c) : rect(0, pos, w, size + pad, c);
      pos += size;
    });
    return out;
  }
  /** Nordic cross (Sweden geometry, 16:10). */
  function nordic(w, h, bg, cross, inner) {
    const cx = w * 6 / 16, cy = h / 2, ow = inner ? h * 0.28 : h * 0.2, iw = h * 0.12;
    let s = rect(0, 0, w, h, bg) + rect(cx - ow / 2, 0, ow, h, cross) + rect(0, cy - ow / 2, w, ow, cross);
    if (inner) s += rect(cx - iw / 2, 0, iw, h, inner) + rect(0, cy - iw / 2, w, iw, inner);
    return s;
  }
  /** Union Jack in a 60x30 coordinate space. */
  function unionJack() {
    return '<clipPath id="ujs"><path d="M0,0v30h60v-30z"/></clipPath>' +
      '<clipPath id="ujt"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath>' +
      '<g clip-path="url(#ujs)"><path d="M0,0v30h60v-30z" fill="#012169"/>' +
      '<path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/>' +
      '<path d="M0,0L60,30M60,0L0,30" clip-path="url(#ujt)" stroke="#C8102E" stroke-width="4"/>' +
      '<path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/>' +
      '<path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></g>';
  }

  /* ------------------------------------------------------------------ *
   * Charges (symbols) drawn in a -20..20 box, scaled where used.
   * ------------------------------------------------------------------ */
  const CHARGES = {
    none: () => '',
    star: (c) => `<polygon points="${starPts(0, 1, 19)}" fill="${c}"/>`,
    cross: (c) => `<path d="M-4.5,-18h9v13.5h13.5v9h-13.5v13.5h-9v-13.5h-13.5v-9h13.5z" fill="${c}"/>`,
    anchor: (c) => `<g fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"><circle cy="-14.5" r="3.5"/><path d="M0,-11V17M-9,-6H9M-15,5Q-13,17 0,17Q13,17 15,5"/></g><polygon points="-18.5,8.5 -15,1 -11.2,6.5" fill="${c}"/><polygon points="18.5,8.5 15,1 11.2,6.5" fill="${c}"/>`,
    swords: (c) => [45, -45].map(r => `<g transform="rotate(${r})"><path d="M0,-20L2.2,-16V10H-2.2V-16Z" fill="${c}"/><rect x="-7" y="10" width="14" height="2.6" fill="${c}"/><rect x="-1.4" y="12.6" width="2.8" height="5" fill="${c}"/><circle cy="19" r="2" fill="${c}"/></g>`).join(''),
    wings: (c) => { const w = `<path d="M-3,0C-8,-9-17,-12-20,-8C-16,-7-13,-5-12,-3C-16,-3-19,-1-20,2C-15,1-11,1-9,2C-12,3-14,5-15,8C-9,7-5,4-3,2Z" fill="${c}"/>`; return w + `<g transform="scale(-1,1)">${w}</g><circle r="4.2" fill="${c}"/>`; },
    lightning: (c) => `<polygon points="6,-19 -9,2 -1,2 -6,19 10,-4 2,-4 9,-19" fill="${c}"/>`,
    tower: (c) => `<path d="M-11,17V-5H-13V-15H-8V-10H-3V-15H3V-10H8V-15H13V-5H11V17Z" fill="${c}"/><path d="M-4,17V8A4,4 0 0,1 4,8V17Z" fill="rgba(0,0,0,.35)"/>`,
    crown: (c) => `<path d="M-15,8L-17,-9L-8,-1L0,-14L8,-1L17,-9L15,8Z" fill="${c}"/><rect x="-15" y="10" width="30" height="4.5" fill="${c}"/>`,
    crescent: (c) => `<path d="M10.25,-12.29A16,16 0 1,0 10.25,12.29A13,13 0 1,1 10.25,-12.29Z" fill="${c}"/>`,
    disc: (c) => `<circle r="15" fill="${c}"/>`,
    parachute: (c) => `<path d="M-17,-2A17,15 0 0,1 17,-2Z" fill="${c}"/><path d="M-17,-2L0,17M-6,-2L0,17M6,-2L0,17M17,-2L0,17" stroke="${c}" stroke-width="1.6" fill="none"/>`,
    spearhead: (c) => `<path d="M0,-19L9,4L2,1V17H-2V1L-9,4Z" fill="${c}"/>`
  };
  const CHARGE_KEYS = Object.keys(CHARGES);
  function charge(name, cx, cy, size, color) {
    if (!CHARGES[name] || name === 'none') return '';
    return `<g transform="translate(${f2(cx)},${f2(cy)}) scale(${f2(size / 40)})">${CHARGES[name](color)}</g>`;
  }

  /* ------------------------------------------------------------------ *
   * National & organisation flags
   * code = ISO 3166-1 alpha-3 (what {{flag|XXX}} accepts on Wikipedia)
   * ------------------------------------------------------------------ */
  const FLAGS = [];
  const addFlag = (code, c2, w, h, body, simp, wikiName) => FLAGS.push({ code, c2, w, h, body, simp: !!simp, wikiName });

  // Horizontal bands
  addFlag('DEU', 'DE', 150, 90, bands(150, 90, ['#000000', '#DD0000', '#FFCE00']));
  addFlag('RUS', 'RU', 150, 100, bands(150, 100, ['#ffffff', '#0039A6', '#D52B1E']));
  addFlag('NLD', 'NL', 150, 100, bands(150, 100, ['#AE1C28', '#ffffff', '#21468B']));
  addFlag('AUT', 'AT', 150, 100, bands(150, 100, ['#C8102E', '#ffffff', '#C8102E']));
  addFlag('HUN', 'HU', 150, 75, bands(150, 75, ['#CE2939', '#ffffff', '#477050']));
  addFlag('BGR', 'BG', 150, 90, bands(150, 90, ['#ffffff', '#00966E', '#D62612']));
  addFlag('EST', 'EE', 154, 98, bands(154, 98, ['#0072CE', '#000000', '#ffffff']));
  addFlag('LTU', 'LT', 150, 90, bands(150, 90, ['#FDB913', '#006A44', '#C1272D']));
  addFlag('LVA', 'LV', 150, 75, bands(150, 75, ['#9E3039', '#ffffff', '#9E3039'], [2, 1, 2]));
  addFlag('ARM', 'AM', 150, 75, bands(150, 75, ['#D90012', '#0033A0', '#F2A800']));
  addFlag('YEM', 'YE', 150, 100, bands(150, 100, ['#CE1126', '#ffffff', '#000000']));
  addFlag('COL', 'CO', 150, 100, bands(150, 100, ['#FCD116', '#003893', '#CE1126'], [2, 1, 1]));
  addFlag('UKR', 'UA', 150, 100, bands(150, 100, ['#0057B7', '#FFD700']));
  addFlag('POL', 'PL', 160, 100, bands(160, 100, ['#ffffff', '#DC143C']));
  addFlag('IDN', 'ID', 150, 100, bands(150, 100, ['#FF0000', '#ffffff']));
  addFlag('ESP', 'ES', 150, 100, bands(150, 100, ['#AA151B', '#F1BF00', '#AA151B'], [1, 2, 1]), true);
  addFlag('THA', 'TH', 150, 100, bands(150, 100, ['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], [1, 1, 2, 1, 1]));
  addFlag('IRN', 'IR', 175, 100, bands(175, 100, ['#239F40', '#ffffff', '#DA0000']), true);
  // Vertical bands
  addFlag('FRA', 'FR', 150, 100, bands(150, 100, ['#002654', '#ffffff', '#ED2939'], null, true));
  addFlag('ITA', 'IT', 150, 100, bands(150, 100, ['#009246', '#ffffff', '#CE2B37'], null, true));
  addFlag('IRL', 'IE', 200, 100, bands(200, 100, ['#169B62', '#ffffff', '#FF883E'], null, true));
  addFlag('BEL', 'BE', 150, 130, bands(150, 130, ['#000000', '#FAE042', '#ED2939'], null, true));
  addFlag('ROU', 'RO', 150, 100, bands(150, 100, ['#002B7F', '#FCD116', '#CE1126'], null, true));
  addFlag('NGA', 'NG', 200, 100, bands(200, 100, ['#008751', '#ffffff', '#008751'], null, true));
  addFlag('MLI', 'ML', 150, 100, bands(150, 100, ['#14B53A', '#FCD116', '#CE1126'], null, true));
  addFlag('CIV', 'CI', 150, 100, bands(150, 100, ['#F77F00', '#ffffff', '#009E60'], null, true));
  addFlag('PER', 'PE', 150, 100, bands(150, 100, ['#D91023', '#ffffff', '#D91023'], null, true));
  addFlag('MEX', 'MX', 175, 100, bands(175, 100, ['#006847', '#ffffff', '#CE1126'], null, true) +
    circle(87.5, 50, 13, '#8C5B2B') + '<path d="M76,58Q87.5,68 99,58" stroke="#006847" stroke-width="3" fill="none"/>', true);
  // Nordic crosses
  addFlag('SWE', 'SE', 160, 100, nordic(160, 100, '#006AA7', '#FECC00'));
  addFlag('NOR', 'NO', 160, 116, nordic(160, 116, '#BA0C2F', '#ffffff', '#00205B'));
  addFlag('DNK', 'DK', 160, 120, nordic(160, 120, '#C8102E', '#ffffff'));
  addFlag('FIN', 'FI', 180, 110, nordic(180, 110, '#ffffff', '#002F6C'));
  addFlag('ISL', 'IS', 160, 115, nordic(160, 115, '#02529C', '#ffffff', '#DC1E35'));
  // Discs & simple emblems
  addFlag('JPN', 'JP', 150, 100, rect(0, 0, 150, 100, '#ffffff') + circle(75, 50, 30, '#BC002D'));
  addFlag('BGD', 'BD', 167, 100, rect(0, 0, 167, 100, '#006A4E') + circle(75, 50, 33, '#F42A41'));
  addFlag('CHE', 'CH', 100, 100, rect(0, 0, 100, 100, '#DA291C') + rect(40, 19, 20, 62, '#ffffff') + rect(19, 40, 62, 20, '#ffffff'));
  addFlag('VNM', 'VN', 150, 100, rect(0, 0, 150, 100, '#DA251D') + star(75, 52, 30, '#FFFF00'));
  addFlag('CZE', 'CZ', 150, 100, bands(150, 100, ['#ffffff', '#D7141A']) + '<polygon points="0,0 75,50 0,100" fill="#11457E"/>', false, 'the Czech Republic');
  addFlag('PHL', 'PH', 200, 100, bands(200, 100, ['#0038A8', '#CE1126']) + '<polygon points="0,0 86.6,50 0,100" fill="#ffffff"/>' +
    circle(29, 50, 9, '#FCD116') + star(9, 14, 5, '#FCD116') + star(9, 86, 5, '#FCD116') + star(73, 50, 5, '#FCD116'), true, 'the Philippines');
  addFlag('GRC', 'GR', 135, 90, (() => { let s = ''; for (let i = 0; i < 9; i++) s += rect(0, i * 10, 135, 10.3, i % 2 ? '#ffffff' : '#0D5EAF'); return s + rect(0, 0, 50, 50, '#0D5EAF') + rect(20, 0, 10, 50, '#ffffff') + rect(0, 20, 50, 10, '#ffffff'); })());
  addFlag('USA', 'US', 190, 100, (() => {
    let s = ''; const sh = 100 / 13;
    for (let i = 0; i < 13; i++) s += rect(0, i * sh, 190, sh + 0.3, i % 2 ? '#ffffff' : '#B22234');
    s += rect(0, 0, 76, sh * 7, '#3C3B6E');
    const dx = 76 / 12, dy = sh * 7 / 10;
    for (let r = 0; r < 9; r++) {
      const n = r % 2 ? 5 : 6;
      for (let c = 0; c < n; c++) s += star((r % 2 ? 2 * c + 2 : 2 * c + 1) * dx, (r + 1) * dy, 2.4, '#ffffff');
    }
    return s;
  })(), false, 'the United States');
  addFlag('GBR', 'GB', 120, 60, `<svg width="120" height="60" viewBox="0 0 60 30">${unionJack()}</svg>`, false, 'the United Kingdom');
  addFlag('CHN', 'CN', 150, 100, (() => {
    let s = rect(0, 0, 150, 100, '#EE1C25') + star(25, 25, 15, '#FFFF00');
    [[50, 10], [60, 20], [60, 35], [50, 45]].forEach(([x, y]) => {
      const rot = Math.atan2(25 - y, 25 - x) * 180 / Math.PI;
      s += star(x, y, 5, '#FFFF00', 5, 0.382, rot);
    });
    return s;
  })(), false, "the People's Republic of China");
  addFlag('TUR', 'TR', 150, 100, rect(0, 0, 150, 100, '#E30A17') + circle(53, 50, 25, '#ffffff') + circle(59.25, 50, 20, '#E30A17') +
    star(85, 50, 12.5, '#ffffff', 5, 0.382, 180), false, 'Turkey');
  addFlag('ISR', 'IL', 220, 160, rect(0, 0, 220, 160, '#ffffff') + rect(0, 15, 220, 25, '#0038B8') + rect(0, 120, 220, 25, '#0038B8') +
    `<g fill="none" stroke="#0038B8" stroke-width="5.5"><polygon points="${starPts(110, 80, 30, 3, 1, -90).split(' ').filter((_, i) => i % 2 === 0).join(' ')}"/><polygon points="${starPts(110, 80, 30, 3, 1, 90).split(' ').filter((_, i) => i % 2 === 0).join(' ')}"/></g>`);
  addFlag('BRA', 'BR', 200, 140, (() => {
    let s = rect(0, 0, 200, 140, '#009C3B') + '<polygon points="17,70 100,17 183,70 100,123" fill="#FFDF00"/>' + circle(100, 70, 35, '#002776');
    s += '<clipPath id="brc"><circle cx="100" cy="70" r="35"/></clipPath>' +
      '<path d="M60,62Q100,50 140,80" stroke="#ffffff" stroke-width="6" fill="none" clip-path="url(#brc)"/>';
    [[86, 82], [100, 90], [112, 84], [94, 96], [118, 94], [104, 100], [80, 90], [125, 74]].forEach(([x, y]) => { s += star(x, y, 2.2, '#ffffff'); });
    return s;
  })(), true);
  addFlag('ARG', 'AR', 160, 100, (() => {
    let s = bands(160, 100, ['#74ACDF', '#ffffff', '#74ACDF']);
    let rays = '';
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; rays += `<line x1="${f2(80 + 9 * Math.cos(a))}" y1="${f2(50 + 9 * Math.sin(a))}" x2="${f2(80 + 15 * Math.cos(a))}" y2="${f2(50 + 15 * Math.sin(a))}"/>`; }
    return s + `<g stroke="#F6B40E" stroke-width="2.2">${rays}</g>` + circle(80, 50, 8.5, '#F6B40E', ' stroke="#85340A" stroke-width=".8"');
  })());
  addFlag('CHL', 'CL', 150, 100, bands(150, 100, ['#ffffff', '#D52B1E']) + rect(0, 0, 50, 50, '#0039A6') + star(25, 26, 12, '#ffffff'));
  addFlag('CUB', 'CU', 200, 100, (() => { let s = ''; for (let i = 0; i < 5; i++) s += rect(0, i * 20, 200, 20.3, i % 2 ? '#ffffff' : '#002A8F'); return s + '<polygon points="0,0 86.6,50 0,100" fill="#CF142B"/>' + star(29, 51, 12, '#ffffff'); })());
  addFlag('PRT', 'PT', 150, 100, rect(0, 0, 60, 100, '#046A38') + rect(60, 0, 90, 100, '#DA291C') +
    circle(60, 50, 17, 'none', ' stroke="#FFE900" stroke-width="3.5"') +
    '<path d="M52,40H68V55Q68,63 60,64Q52,63 52,55Z" fill="#ffffff" stroke="#DA291C" stroke-width="2.5"/>', true);
  addFlag('VEN', 'VE', 150, 100, (() => {
    let s = bands(150, 100, ['#FFCC00', '#00247D', '#CF142B']);
    for (let i = 0; i < 8; i++) { const a = (-150 + i * (120 / 7)) * Math.PI / 180; s += star(75 + 28 * Math.cos(a), 76 + 28 * Math.sin(a), 3, '#ffffff'); }
    return s;
  })());
  addFlag('CAN', 'CA', 200, 100, `<svg width="200" height="100" viewBox="0 0 9600 4800"><path fill="#D52B1E" d="m0 0h2400l99 99h4602l99-99h2400v4800h-2400l-99-99h-4602l-99 99H0z"/><path fill="#ffffff" d="m2400 0h4800v4800h-4800zm2490 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z"/></svg>`);
  addFlag('IND', 'IN', 150, 100, (() => {
    let s = bands(150, 100, ['#FF9933', '#ffffff', '#138808']) + circle(75, 50, 13, 'none', ' stroke="#000080" stroke-width="1.8"');
    let sp = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; sp += `<line x1="75" y1="50" x2="${f2(75 + 13 * Math.cos(a))}" y2="${f2(50 + 13 * Math.sin(a))}"/>`; }
    return s + `<g stroke="#000080" stroke-width=".8">${sp}</g>` + circle(75, 50, 2.6, '#000080');
  })());
  addFlag('PAK', 'PK', 150, 100, rect(0, 0, 37.5, 100, '#ffffff') + rect(37.5, 0, 112.5, 100, '#01411C') +
    circle(96, 52, 26, '#ffffff') + circle(104, 45, 22.5, '#01411C') + star(108, 38, 8, '#ffffff', 5, 0.382, -150));
  addFlag('AUS', 'AU', 200, 100, rect(0, 0, 200, 100, '#012169') + `<svg x="0" y="0" width="100" height="50" viewBox="0 0 60 30">${unionJack()}</svg>` +
    star(50, 75, 14, '#ffffff', 7, 0.47) + star(150, 82, 7, '#ffffff', 7, 0.47) + star(125, 46, 7, '#ffffff', 7, 0.47) +
    star(150, 17, 7, '#ffffff', 7, 0.47) + star(171, 39, 7, '#ffffff', 7, 0.47) + star(160, 54, 3.5, '#ffffff', 5));
  addFlag('ZAF', 'ZA', 150, 100, rect(0, 0, 150, 50, '#E03C31') + rect(0, 50, 150, 50, '#001489') +
    '<path d="M-5,-4L62,50L-5,104M62,50H155" stroke="#ffffff" stroke-width="33" fill="none"/>' +
    '<path d="M-5,-4L62,50L-5,104M62,50H155" stroke="#007749" stroke-width="20" fill="none"/>' +
    '<polygon points="0,17 41,50 0,83" fill="#FFB81C"/><polygon points="0,26 30,50 0,74" fill="#000000"/>');
  // International organisations
  addFlag('EU', null, 150, 100, rect(0, 0, 150, 100, '#003399') +
    Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return star(75 + 33.3 * Math.cos(a), 50 + 33.3 * Math.sin(a), 5.5, '#FFCC00'); }).join(''), false, 'Europe');
  addFlag('UN', null, 150, 100, rect(0, 0, 150, 100, '#4B92DB') +
    '<g fill="none" stroke="#ffffff" stroke-width="2.2"><circle cx="75" cy="47" r="22"/><circle cx="75" cy="47" r="14"/><circle cx="75" cy="47" r="6"/><path d="M53,47H97M75,25V69"/><path d="M52,58Q48,30 66,22M98,58Q102,30 84,22"/><path d="M58,74Q75,80 92,74"/></g>', true, 'the United Nations');
  addFlag('NATO', null, 160, 120, rect(0, 0, 160, 120, '#004990') +
    '<circle cx="80" cy="60" r="20" fill="none" stroke="#ffffff" stroke-width="3"/>' +
    '<polygon points="80,22 86,54 80,60 74,54" fill="#ffffff"/><polygon points="118,60 86,66 80,60 86,54" fill="#ffffff"/>' +
    '<polygon points="80,98 74,66 80,60 86,66" fill="#ffffff"/><polygon points="42,60 74,54 80,60 74,66" fill="#ffffff"/>' +
    '<path d="M80,10V18M80,102V110M30,60H38M122,60H130" stroke="#ffffff" stroke-width="3"/>', true, 'NATO');

  const ORG_NAMES = { EU: 'European Union', UN: 'United Nations', NATO: 'NATO' };
  FLAGS.forEach(f => { f.svg = doc(f.w, f.h, f.body); f.src = toDataUrl(f.svg); });
  const FLAG_INDEX = {};
  FLAGS.forEach(f => { FLAG_INDEX[f.code.toUpperCase()] = f; if (f.c2) FLAG_INDEX[f.c2] = f; });

  /* Display names via the built-in Intl API (works offline). */
  const dnCache = {};
  function regionName(c2, lang) {
    if (!c2) return null;
    try {
      const k = lang || 'en';
      dnCache[k] = dnCache[k] || new Intl.DisplayNames([k], { type: 'region' });
      return dnCache[k].of(c2);
    } catch (e) { return null; }
  }
  function flagName(f, lang) {
    if (!f) return '';
    if (!f.c2) return (W.i18n && W.i18n.t('org.' + f.code)) || ORG_NAMES[f.code] || f.code;
    return regionName(f.c2, lang) || f.code;
  }
  /** English name used on Wikipedia ({{flag|...}} target & Commons file names). */
  function flagWikiName(f) {
    if (!f.c2) return ORG_NAMES[f.code];
    return (regionName(f.c2, 'en') || f.code).replace(/’/g, "'");
  }
  function flagFile(f) {
    const n = f.wikiName || (f.c2 ? flagWikiName(f) : ORG_NAMES[f.code]);
    return 'Flag of ' + n + '.svg';
  }
  /** Find a flag by alpha-3, alpha-2, English or localized name. */
  let nameIndex = null;
  function findFlag(q) {
    if (!q) return null;
    const key = String(q).trim();
    if (FLAG_INDEX[key.toUpperCase()]) return FLAG_INDEX[key.toUpperCase()];
    if (!nameIndex) {
      nameIndex = {};
      FLAGS.forEach(f => {
        [flagWikiName(f), f.wikiName, ORG_NAMES[f.code]].filter(Boolean)
          .forEach(n => { nameIndex[n.toLowerCase().replace(/^the /, '')] = f; });
      });
    }
    return nameIndex[key.toLowerCase().replace(/^the /, '')] || null;
  }
  /** Value to put inside {{flag|...}}: alpha-3 for countries, English name for organisations. */
  function flagTemplateArg(f) { return f.c2 ? f.code : ORG_NAMES[f.code]; }

  /* ------------------------------------------------------------------ *
   * Flag maker
   * ------------------------------------------------------------------ */
  const FLAG_PATTERNS = ['h3', 'h2', 'v3', 'v2', 'nordic', 'cross', 'saltire', 'canton', 'diagonal', 'triangle', 'border', 'plain'];
  function makeFlag(o) {
    const w = 150, h = 100, c1 = o.c1, c2 = o.c2, c3 = o.c3;
    let s = '', hoist = [37, 50];
    switch (o.pattern) {
      case 'h2': s = bands(w, h, [c1, c2]); hoist = [30, 25]; break;
      case 'h3': s = bands(w, h, [c1, c2, c3]); break;
      case 'v2': s = bands(w, h, [c1, c2], null, true); break;
      case 'v3': s = bands(w, h, [c1, c2, c3], null, true); hoist = [25, 50]; break;
      case 'nordic': s = nordic(w, h, c1, c2, c3 !== c2 ? c3 : null); hoist = [28, 25]; break;
      case 'cross': s = rect(0, 0, w, h, c1) + rect(w / 2 - 10, 0, 20, h, c2) + rect(0, h / 2 - 10, w, 20, c2) +
        (c3 !== c2 ? rect(w / 2 - 5, 0, 10, h, c3) + rect(0, h / 2 - 5, w, 10, c3) : ''); hoist = [37, 25]; break;
      case 'saltire': s = rect(0, 0, w, h, c1) + `<path d="M0,0L${w},${h}M${w},0L0,${h}" stroke="${c2}" stroke-width="20"/>` +
        (c3 !== c2 ? `<path d="M0,0L${w},${h}M${w},0L0,${h}" stroke="${c3}" stroke-width="8"/>` : ''); hoist = [75, 18]; break;
      case 'canton': s = rect(0, 0, w, h, c1) + rect(0, 0, 66, 50, c2); hoist = [33, 25]; break;
      case 'diagonal': s = `<polygon points="0,0 ${w},0 0,${h}" fill="${c1}"/><polygon points="${w},0 ${w},${h} 0,${h}" fill="${c2}"/>` +
        `<path d="M0,${h}L${w},0" stroke="${c3}" stroke-width="16"/>`; hoist = [30, 30]; break;
      case 'triangle': s = bands(w, h, [c2, c3]) + `<polygon points="0,0 62,50 0,100" fill="${c1}"/>`; hoist = [22, 50]; break;
      case 'border': s = rect(0, 0, w, h, c2) + rect(12, 12, w - 24, h - 24, c1); hoist = [w / 2, h / 2]; break;
      default: s = rect(0, 0, w, h, c1); hoist = [w / 2, h / 2];
    }
    const pos = o.chargePos === 'hoist' ? hoist : [w / 2, h / 2];
    s += charge(o.charge, pos[0], pos[1], o.chargeSize || 40, o.chargeColor);
    return doc(w, h, s);
  }

  /* ------------------------------------------------------------------ *
   * Roundels
   * ------------------------------------------------------------------ */
  function roundelRings(colors, center, centerColor) {
    const n = colors.length; let s = '';
    colors.forEach((c, i) => { s += circle(50, 50, 48 * (n - i) / n, c); });
    s += charge(center, 50, 50, Math.max(14, 80 / n), centerColor || '#ffffff');
    return doc(100, 100, s);
  }
  function starRoundel(outline, inner, fill) {
    return doc(100, 100, star(50, 53, 48, outline) + star(50, 53, 43, inner) + star(50, 53, 36, fill));
  }
  const ROUNDELS = [
    { id: 'GB', svg: roundelRings(['#00247D', '#ffffff', '#C8102E']) },
    { id: 'FR', svg: roundelRings(['#ED2939', '#ffffff', '#002395']) },
    { id: 'IT', svg: roundelRings(['#CE2B37', '#ffffff', '#009246']) },
    { id: 'BR', svg: roundelRings(['#009C3B', '#FFDF00', '#002776', '#ffffff']) },
    { id: 'ES', svg: roundelRings(['#AA151B', '#F1BF00', '#AA151B']) },
    { id: 'NL', svg: roundelRings(['#AE1C28', '#ffffff', '#21468B', '#F68E1F']) },
    { id: 'AR', svg: roundelRings(['#74ACDF', '#ffffff', '#74ACDF']) },
    { id: 'IN', svg: roundelRings(['#FF9933', '#ffffff', '#138808']) },
    { id: 'JP', svg: roundelRings(['#ffffff', '#BC002D']) },
    { id: 'PT', svg: roundelRings(['#006600', '#FF0000']) },
    { id: 'US', svg: doc(100, 100, rect(1, 37, 98, 26, '#0A3161') + rect(4, 40, 92, 20, '#ffffff') + rect(4, 47, 92, 6, '#B31942') + circle(50, 50, 30, '#0A3161') + star(50, 51.5, 28, '#ffffff')) },
    { id: 'RU', svg: starRoundel('#0039A6', '#ffffff', '#D52B1E') },
    { id: 'DE', svg: doc(100, 100, (() => {
      const arm = (sc, col) => [0, 90, 180, 270].map(r => `<path transform="rotate(${r} 50 50)" d="M${50 - 7 * sc},${50 - 7 * sc}L${50 - 16 * sc},${50 - 46 * sc}H${50 + 16 * sc}L${50 + 7 * sc},${50 - 7 * sc}Z" fill="${col}"/>`).join('') + rect(50 - 7 * sc, 50 - 7 * sc, 14 * sc, 14 * sc, col);
      return arm(1.06, '#ffffff') + arm(0.86, '#000000');
    })()) },
    { id: 'PL', svg: doc(100, 100, rect(4, 4, 92, 92, '#DC143C') + rect(8, 8, 42, 42, '#DC143C') + rect(50, 8, 42, 42, '#ffffff') + rect(8, 50, 42, 42, '#ffffff') + rect(50, 50, 42, 42, '#DC143C') + '<rect x="6" y="6" width="88" height="88" fill="none" stroke="#ffffff" stroke-width="4"/>') },
    { id: 'redstar', svg: starRoundel('#D52B1E', '#ffffff', '#D52B1E') },
    { id: 'balkenkreuz', svg: makeBalkenkreuz() }
  ];
  ROUNDELS.forEach(r => { r.src = toDataUrl(r.svg); });
  /** Straight-armed Balkenkreuz (black cross with white edges), 1935–1945 German military emblem. */
  function makeBalkenkreuz() {
    return doc(100, 100, rect(31, 2, 38, 96, '#ffffff') + rect(2, 31, 96, 38, '#ffffff') +
      rect(39, 2, 22, 96, '#000000') + rect(2, 39, 96, 22, '#000000') +
      '<path d="M31,2H69V31H98V69H69V98H31V69H2V31H31Z" fill="none" stroke="#000" stroke-width="1.5"/>');
  }
  function makeRoundel(o) {
    const cols = [o.c1, o.c2, o.c3, o.c4].slice(0, o.rings || 3);
    return roundelRings(cols, o.charge, o.chargeColor);
  }

  /* ------------------------------------------------------------------ *
   * Coat of arms (shield)
   * ------------------------------------------------------------------ */
  const SHIELD_PATH = 'M6,6H94V58C94,88 74,106 50,114C26,106 6,88 6,58Z';
  const DIVISIONS = ['plain', 'pale', 'fess', 'quarterly', 'bend', 'chevron', 'saltire', 'cross'];
  function makeShield(o) {
    const c2 = o.c2;
    const div = {
      plain: '',
      pale: rect(50, 0, 50, 120, c2),
      fess: rect(0, 0, 100, 58, c2),
      quarterly: rect(50, 0, 50, 58, c2) + rect(0, 58, 50, 62, c2),
      bend: `<polygon points="0,0 100,120 0,120" fill="${c2}"/>`,
      chevron: `<path d="M0,104L50,52L100,104V80L50,28L0,80Z" fill="${c2}"/>`,
      saltire: `<path d="M0,0L100,120M100,0L0,120" stroke="${c2}" stroke-width="18"/>`,
      cross: rect(41, 0, 18, 120, c2) + rect(0, 42, 100, 18, c2)
    }[o.division] || '';
    const body = `<clipPath id="shc"><path d="${SHIELD_PATH}"/></clipPath>` +
      `<g clip-path="url(#shc)">${rect(0, 0, 100, 120, o.c1)}${div}</g>` +
      charge(o.charge, 50, 56, o.chargeSize || 46, o.chargeColor) +
      `<path d="${SHIELD_PATH}" fill="none" stroke="${o.border}" stroke-width="4" stroke-linejoin="round"/>`;
    return doc(100, 120, body);
  }

  /* ------------------------------------------------------------------ *
   * Patch / badge
   * ------------------------------------------------------------------ */
  const PATCH_SHAPES = ['circle', 'shield', 'square', 'diamond', 'triangle', 'pentagon', 'tab'];
  function makePatch(o) {
    let w = 100, h = 100, shape;
    const st = ` fill="${o.bg}" stroke="${o.border}" stroke-width="5" stroke-linejoin="round"`;
    switch (o.shape) {
      case 'shield': h = 120; shape = `<path d="${SHIELD_PATH}"${st}/>`; break;
      case 'square': shape = `<rect x="5" y="5" width="90" height="90" rx="8"${st}/>`; break;
      case 'diamond': shape = `<polygon points="50,4 96,50 50,96 4,50"${st}/>`; break;
      case 'triangle': shape = `<polygon points="50,6 95,90 5,90"${st}/>`; break;
      case 'pentagon': shape = `<polygon points="50,96 5,52 5,5 95,5 95,52"${st}/>`; break;
      case 'tab': w = 160; h = 44; shape = `<rect x="4" y="4" width="152" height="36" rx="18"${st}/>`; break;
      default: shape = `<circle cx="50" cy="50" r="45"${st}/>`;
    }
    const text = (o.text || '').trim();
    let body = shape, cy = h / 2 + (o.shape === 'shield' ? -4 : 0) + (o.shape === 'triangle' ? 10 : 0);
    if (o.shape === 'tab') {
      if (text) body += `<text x="80" y="23" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="${text.length > 10 ? 14 : 18}" fill="${o.textColor}">${xml(text.toUpperCase())}</text>`;
      return doc(w, h, body);
    }
    const hasCharge = o.charge && o.charge !== 'none';
    if (hasCharge) body += charge(o.charge, 50, text ? cy - 10 : cy, o.shape === 'triangle' ? 34 : 46, o.chargeColor);
    if (text) {
      const fs = text.length <= 2 ? (hasCharge ? 20 : 40) : text.length <= 4 ? (hasCharge ? 17 : 28) : text.length <= 7 ? 15 : 11;
      body += `<text x="50" y="${hasCharge ? cy + 26 : cy}" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="${fs}" fill="${o.textColor}">${xml(text)}</text>`;
    }
    return doc(w, h, body);
  }

  /* ------------------------------------------------------------------ *
   * NATO APP-6 style unit symbols
   * ------------------------------------------------------------------ */
  const AFFILIATIONS = ['friend', 'hostile', 'neutral', 'unknown'];
  const NATO_FUNCTIONS = ['infantry', 'mech', 'armour', 'recon', 'artillery', 'airdef', 'engineer', 'signals', 'medical',
    'airborne', 'aviation', 'sf', 'supply', 'mountain', 'marine', 'military_police', 'none'];
  const ECHELONS = ['none', 'team', 'squad', 'section', 'platoon', 'company', 'battalion', 'regiment', 'brigade', 'division', 'corps', 'army', 'armygroup'];
  const AFF_FILL = { friend: '#80E0FF', hostile: '#FF8080', neutral: '#AAFFAA', unknown: '#FFFF80' };

  function makeNato(o) {
    const aff = AFFILIATIONS.includes(o.affiliation) ? o.affiliation : 'friend';
    const fill = o.mono ? '#ffffff' : AFF_FILL[aff];
    const top = 50, cx = 100;
    let frame, box, frameTop, frameBottom, frameLeft;
    const st = ` fill="${fill}" stroke="#000" stroke-width="4" stroke-linejoin="miter"`;
    if (aff === 'hostile') {
      frame = `<polygon points="${cx},${top - 6} ${cx + 76},${top + 70} ${cx},${top + 146} ${cx - 76},${top + 70}"${st}/>`;
      box = { x: cx - 38, y: top + 32, w: 76, h: 76 }; frameTop = top - 6; frameBottom = top + 146; frameLeft = cx - 76;
    } else if (aff === 'neutral') {
      frame = `<rect x="${cx - 55}" y="${top}" width="110" height="110"${st}/>`;
      box = { x: cx - 55, y: top, w: 110, h: 110 }; frameTop = top; frameBottom = top + 110; frameLeft = cx - 55;
    } else if (aff === 'unknown') {
      const r = 33, c = top + 64;
      frame = `<path d="M${cx - r},${c - r}A${r},${r} 0 0,1 ${cx + r},${c - r}A${r},${r} 0 0,1 ${cx + r},${c + r}A${r},${r} 0 0,1 ${cx - r},${c + r}A${r},${r} 0 0,1 ${cx - r},${c - r}Z"${st}/>`;
      box = { x: cx - r, y: c - r, w: 2 * r, h: 2 * r }; frameTop = c - 2 * r; frameBottom = c + 2 * r; frameLeft = cx - 2 * r;
    } else {
      frame = `<rect x="${cx - 75}" y="${top}" width="150" height="100"${st}/>`;
      box = { x: cx - 75, y: top, w: 150, h: 100 }; frameTop = top; frameBottom = top + 100; frameLeft = cx - 75;
    }
    const { x, y, w, h } = box;
    const L = (d, sw) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${sw || 4}" stroke-linecap="butt"/>`;
    const X = L(`M${x},${y}L${x + w},${y + h}M${x + w},${y}L${x},${y + h}`);
    const oval = `<rect x="${f2(x + w * 0.2)}" y="${f2(y + h * 0.25)}" width="${f2(w * 0.6)}" height="${f2(h * 0.5)}" rx="${f2(h * 0.25)}" fill="none" stroke="#000" stroke-width="4"/>`;
    const fns = {
      none: '',
      infantry: X,
      mech: X + oval,
      armour: oval,
      recon: L(`M${x},${y + h}L${x + w},${y}`),
      artillery: circle(x + w / 2, y + h / 2, h * 0.11, '#000'),
      airdef: L(`M${f2(x + w * 0.05)},${f2(y + h * 0.92)}Q${f2(x + w / 2)},${f2(y + h * 0.45)} ${f2(x + w * 0.95)},${f2(y + h * 0.92)}`),
      engineer: L(`M${f2(x + w * 0.28)},${f2(y + h * 0.66)}V${f2(y + h * 0.36)}H${f2(x + w * 0.72)}V${f2(y + h * 0.66)}M${f2(x + w / 2)},${f2(y + h * 0.36)}V${f2(y + h * 0.66)}`),
      signals: L(`M${x},${y}L${f2(x + w * 0.45)},${f2(y + h * 0.68)}L${f2(x + w * 0.55)},${f2(y + h * 0.32)}L${x + w},${y + h}`),
      medical: L(`M${x + w / 2},${y}V${y + h}M${x},${y + h / 2}H${x + w}`),
      airborne: X + L(`M${f2(x + w * 0.3)},${f2(y + h * 0.88)}Q${f2(x + w * 0.4)},${f2(y + h * 0.68)} ${f2(x + w / 2)},${f2(y + h * 0.88)}Q${f2(x + w * 0.6)},${f2(y + h * 0.68)} ${f2(x + w * 0.7)},${f2(y + h * 0.88)}`, 3),
      aviation: `<polygon points="${f2(x + w * 0.22)},${f2(y + h * 0.3)} ${f2(x + w * 0.78)},${f2(y + h * 0.7)} ${f2(x + w * 0.78)},${f2(y + h * 0.3)} ${f2(x + w * 0.22)},${f2(y + h * 0.7)}" fill="none" stroke="#000" stroke-width="4" stroke-linejoin="miter"/>`,
      sf: `<text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="${f2(h * 0.42)}">SF</text>`,
      supply: L(`M${x},${f2(y + h * 0.8)}H${x + w}`),
      mountain: X + `<polygon points="${f2(x + w * 0.38)},${y + h} ${x + w / 2},${f2(y + h * 0.74)} ${f2(x + w * 0.62)},${y + h}" fill="#000"/>`,
      marine: X + `<g transform="translate(${x + w / 2},${f2(y + h * 0.22)}) scale(${f2(h * 0.0055)})">${CHARGES.anchor('#000')}</g>`,
      military_police: `<text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="${f2(h * 0.42)}">MP</text>`
    };
    let body = frame + (fns[o.fn] || '');
    // Echelon indicator above the frame
    const ey = frameTop - 10, ech = o.echelon;
    const dots = (n) => Array.from({ length: n }, (_, i) => circle(cx + (i - (n - 1) / 2) * 15, ey - 6, 5.5, '#000')).join('');
    const bars = (n) => L(Array.from({ length: n }, (_, i) => `M${f2(cx + (i - (n - 1) / 2) * 11)},${ey}V${ey - 24}`).join(''), 4);
    const xs = (n) => L(Array.from({ length: n }, (_, i) => { const xc = cx + (i - (n - 1) / 2) * 24; return `M${xc - 9},${ey - 24}L${xc + 9},${ey}M${xc + 9},${ey - 24}L${xc - 9},${ey}`; }).join(''), 4);
    body += ({
      team: circle(cx, ey - 12, 10, 'none', ' stroke="#000" stroke-width="3.5"') + L(`M${cx - 14},${ey + 2}L${cx + 14},${ey - 26}`, 3.5),
      squad: dots(1), section: dots(2), platoon: dots(3),
      company: bars(1), battalion: bars(2), regiment: bars(3),
      brigade: xs(1), division: xs(2), corps: xs(3), army: xs(4), armygroup: xs(5)
    }[ech] || '');
    // Headquarters staff
    if (o.hq) body += L(`M${frameLeft + (aff === 'hostile' ? 76 - 38 : 0)},${frameBottom - (aff === 'hostile' ? 38 : 0)}V${frameBottom + 34}`, 4);
    let width = 200;
    const dsg = (o.designation || '').trim();
    if (dsg) {
      body += `<text x="${aff === 'hostile' ? cx + 84 : cx + (aff === 'unknown' ? 72 : aff === 'neutral' ? 62 : 82)}" y="${(frameTop + frameBottom) / 2}" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="26">${xml(dsg)}</text>`;
      width = 200 + Math.min(220, 16 * dsg.length + 10);
    }
    const height = (o.hq ? Math.max(frameBottom + 40, 206) : frameBottom + 8);
    return doc(width, height, body);
  }

  /* ------------------------------------------------------------------ *
   * Public API
   * ------------------------------------------------------------------ */
  W.library = {
    toDataUrl, xml, FLAGS, findFlag, flagName, flagFile, flagTemplateArg, flagWikiName, regionName,
    ROUNDELS, CHARGE_KEYS, FLAG_PATTERNS, DIVISIONS, PATCH_SHAPES, AFFILIATIONS, NATO_FUNCTIONS, ECHELONS,
    makeFlag, makeRoundel, makeShield, makePatch, makeNato, makeBalkenkreuz
  };
})(window.WBM = window.WBM || {});
