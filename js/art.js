// All pictures are drawn here as SVG: six gems, stamp scenes and ten birds.
(function (root) {
  const G = root.Game;
  const HUE = [
    { bg: '#F2A02B', deep: '#B4540A', pale: '#FBD48A', chip: '#C95F0C', ink: '#fff' },
    { bg: '#B9C6DD', deep: '#4A5F86', pale: '#E9EFF8', chip: '#FFFFFF', ink: '#1B2A4A' },
    { bg: '#9C86DB', deep: '#4B3596', pale: '#D3C7F5', chip: '#5F46B5', ink: '#fff' },
    { bg: '#F08CAE', deep: '#A52458', pale: '#FBCBDB', chip: '#D13C74', ink: '#fff' },
    { bg: '#6DB58D', deep: '#1E5F45', pale: '#BFE3CB', chip: '#23754F', ink: '#fff' },
    { bg: '#5AA6DC', deep: '#14507F', pale: '#BBDDF4', chip: '#1F74B5', ink: '#fff' },
  ];
  // Each gem is centred on 0,0 and about 50 units in radius. A cut gem is an outline plus a
  // smaller copy of it (the flat top); the facets between them are shaded by their direction.
  const poly = (pts) => 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z';
  function cut(pts, shades, k, dy = 0) {
    const inner = pts.map(([x, y]) => [x * k, y * k + dy]);
    return pts.map((p, i) => {
      const n = (i + 1) % pts.length, q = pts[n], light = -((p[0] + q[0]) * 0.5 + (p[1] + q[1])) / 130;
      const shade = shades[Math.max(0, Math.min(3, Math.round(1.5 + light * 2)))];
      return `<path d="${poly([p, q, inner[n], inner[i]])}" fill="${shade}" stroke="${shade}" stroke-width=".6"/>`;
    }).join('') + `<path d="${poly(inner)}" fill="${shades[2]}"/><path d="${poly([inner[0], inner[1], [inner[1][0] * 0.2, inner[1][1] * 0.2 + dy], [inner[0][0] * 0.6, inner[0][1] * 0.1 + dy]])}" fill="#fff" opacity=".38"/>`;
  }
  const OUT = {
    amethyst: [[-13, -48], [13, -48], [35, -18], [35, 20], [13, 48], [-13, 48], [-35, 20], [-35, -18]],
    garnet: [[-26, -38], [26, -38], [49, -10], [27, 24], [0, 48], [-27, 24], [-49, -10]],
    jade: [[-28, -44], [28, -44], [44, -28], [44, 28], [28, 44], [-28, 44], [-44, 28], [-44, -28]],
  };
  const DROP = 'M0 -50C10 -30 38 -10 38 14A38 35 0 0 1 -38 14C-38 -10 -10 -30 0 -50Z';
  const GEM = [
    `<path d="${DROP}" fill="#C95F0C"/><path d="M0 -40C8 -22 30 -6 30 14A30 27 0 0 1 -30 14C-30 -6 -8 -22 0 -40Z" fill="#F08A1D"/><path d="M4 -14C20 0 24 12 14 28C2 36 -10 32 -12 22C6 22 10 6 4 -14Z" fill="#FFC65A"/><path d="M-20 8Q-19 -4 -9 -14" stroke="#FFF1CF" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="-8" cy="22" r="2.6" fill="#8A3D05"/><circle cx="8" cy="4" r="2" fill="#8A3D05"/>`,
    '<circle r="46" fill="#C9CFE0"/><circle r="42" fill="#EEF1F8"/><path d="M-36 14A39 39 0 0 0 36 14Q0 34 -36 14Z" fill="#A9BCE6"/><ellipse cx="4" cy="6" rx="24" ry="19" fill="#CFE0FA"/><ellipse cx="6" cy="3" rx="12" ry="9" fill="#fff"/><path d="M-30 -10Q-24 -26 -8 -32" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>',
    cut(OUT.amethyst, ['#43298F', '#6A4BC4', '#8D70E0', '#BBA6F5'], 0.55),
    cut(OUT.garnet, ['#8A123F', '#B82459', '#DC4A7D', '#F78FB1'], 0.52, -4),
    cut(OUT.jade, ['#14573A', '#23754F', '#45A377', '#8AD3AC'], 0.6),
    '<ellipse rx="40" ry="48" fill="#8FB8D8"/><ellipse rx="36" ry="44" fill="#DDF1F5"/><path d="M-28 -18L-6 -36L2 -12L-16 2Z" fill="#53C6C0"/><path d="M6 -36L26 -20L18 0L2 -12Z" fill="#F7A6B8"/><path d="M-32 4L-16 2L-6 24L-22 28Z" fill="#8E7BE0"/><path d="M-16 2L2 -12L18 0L8 20L-6 24Z" fill="#FFD36B"/><path d="M18 0L33 4L22 30L8 20Z" fill="#4C9FE0"/><path d="M-22 28L-6 24L8 20L16 36L-4 42Z" fill="#6FD39A"/><path d="M-22 -20Q-14 -33 -3 -36" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>',
  ];
  // Plain outlines behind the cost numbers. Every gem has its own outline, not only its own colour.
  const SHAPE = [`<path d="${DROP}"/>`, '<circle r="46"/>', `<path d="${poly(OUT.amethyst)}"/>`, `<path d="${poly(OUT.garnet)}"/>`, `<path d="${poly(OUT.jade)}"/>`, '<ellipse rx="41" ry="49"/>'];
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${GEM.map((f, i) => `<symbol id="gem${i}" viewBox="-52 -52 104 104">${f}</symbol>`).join('')}</defs></svg>`;
  const gem = (c, cls = '') => `<svg class="gem ${cls}" viewBox="-52 -52 104 104" aria-hidden="true"><use href="#gem${c}" x="-52" y="-52" width="104" height="104"/></svg>`;
  const chip = (c, n) => `<svg class="chip" viewBox="-54 -54 108 108" role="img" aria-label="${n} ${G.NAMES[c]}"><g fill="${HUE[c].chip}" ${c === 1 ? 'stroke="#4A5F86" stroke-width="5" paint-order="stroke"' : ''}>${SHAPE[c]}</g><text y="21" text-anchor="middle" fill="${HUE[c].ink}">${n}</text></svg>`;

  function rng(seed) { let x = seed * 7919 + 13; return () => { x = (x * 48271) % 2147483647; return x / 2147483647; }; }
  const use = (c, x, y, r, rot = 0) => `<use href="#gem${c}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"/>`;

  // Row 1: one gem in raw rock. Row 2: gems in a sunny hillside. Row 3: gems by moonlit water.
  function scene(card) {
    const h = HUE[card.color], r = rng(card.id + 3), c = card.color;
    let g = '';
    if (card.tier === 0) {
      const lean = (r() - 0.5) * 24, x = 50 + lean * 0.4, spin = r() * 30, a = 96 + r() * 6;
      const ray = (d) => `<path d="M${x} 62L${x - 9} -50H${x + 9}Z" transform="rotate(${spin + d} ${x} 62)" fill="${h.pale}" opacity=".6"/>`;
      g = `<rect width="100" height="140" fill="${h.bg}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(ray).join('')}<circle cx="${x}" cy="62" r="40" fill="#fff" opacity=".6"/>
        <path d="M0 ${a + 8}L${18 + r() * 8} ${a - 8}L40 ${a + 6}L62 ${a - 2}L${80 + r() * 8} ${a - 14}L100 ${a + 4}V140H0Z" fill="${h.deep}"/>
        ${use(c, x, 62, 31 + r() * 4, lean)}${r() > 0.4 ? use(c, 50 - lean * 2.2, 98, 11, -lean * 2) : ''}
        <path d="M0 ${a + 22}L26 ${a + 8}L48 ${a + 20}L74 ${a + 9}L100 ${a + 22}V140H0Z" fill="#1B2A4A" opacity=".45"/>`;
    } else if (card.tier === 1) {
      const sx = 25 + r() * 50, a = 74 + r() * 12;
      g = `<rect width="100" height="140" fill="${h.pale}"/><circle cx="${sx}" cy="50" r="${15 + r() * 6}" fill="${c === 0 ? '#D9482B' : '#F6B73C'}"/>
        <path d="M0 ${a}Q28 ${a - 26} 55 ${a - 4}T100 ${a - 12}V140H0Z" fill="${h.bg}"/><path d="M0 ${a + 18}Q40 ${a - 4} 100 ${a + 14}V140H0Z" fill="${h.deep}" opacity=".78"/>
        ${[0, 1, 2, 3, 4].map((i) => use(c, 10 + i * 20 + r() * 6, a + 14 + r() * 24, 9 + r() * 5, r() * 60 - 30)).join('')}${use(c, 30 + r() * 40, 78, 19, r() * 30 - 15)}`;
    } else {
      const mx = 28 + r() * 44;
      g = `<rect width="100" height="140" fill="${h.deep}"/>${Array.from({ length: 16 }, () => `<circle cx="${(r() * 100).toFixed(0)}" cy="${(r() * 76).toFixed(0)}" r="${(0.5 + r()).toFixed(1)}" fill="#fff" opacity=".8"/>`).join('')}
        <circle cx="${mx}" cy="46" r="17" fill="#FFF3CF"/><circle cx="${mx + 7}" cy="42" r="15" fill="${h.deep}"/>
        <path d="M0 84L20 66L38 80L62 58L84 78L100 70V92H0Z" fill="${h.chip}" opacity=".75"/><rect y="90" width="100" height="50" fill="#12253F" opacity=".75"/>
        ${[98, 106, 115].map((y, i) => `<path d="M${mx - 14 + i * 3} ${y}h${26 - i * 5}" stroke="#FFF3CF" stroke-width="1.6" opacity=".6"/>`).join('')}
        ${use(c, 20, 94, 17, -14)}${use(c, 80, 96, 15, 16)}${use(c, 51, 84, 25)}`;
    }
    return `<svg class="scene" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
  }

  // body, belly, wing, head, beak, backdrop, crest style, beak length, tail style
  const LOOK = [
    ['#1C6FA8', '#1C6FA8', '#2A9C78', '#1557A0', '#4A4A4A', '#F6D58A', 'fan', 9, 'train'],
    ['#EDE3CF', '#FFF8E8', '#7A5638', '#EDE3CF', '#3C3530', '#A9CBB2', 'mask', 19, 'short'],
    ['#1E7FC2', '#F08A2C', '#14598F', '#1E7FC2', '#23262C', '#D6E6C5', 'none', 21, 'short'],
    ['#3BA24A', '#F2742B', '#2C8038', '#2F55C7', '#E2452F', '#FBE3A0', 'none', 7, 'long'],
    ['#E3A36B', '#F0C79C', '#2D2A2A', '#E3A36B', '#4A3B32', '#B9D8E8', 'plume', 20, 'short'],
    ['#22315F', '#F2F0EA', '#6E5B4B', '#3FA7E8', '#22242B', '#F4C3CF', 'none', 7, 'up'],
    ['#7B5B4A', '#F3EADD', '#5C4236', '#23201F', '#23201F', '#CFE3A9', 'peak', 8, 'red'],
    ['#EC7A97', '#EC7A97', '#A9AEBB', '#F7C3CF', '#E9DFCB', '#BFD9E6', 'cap', 7, 'short'],
    ['#6CC04A', '#A4DB7C', '#48973A', '#6CC04A', '#DB3A34', '#F5CFA0', 'collar', 7, 'long'],
    ['#6B2F8F', '#F3C73B', '#4B1F68', '#1E7F74', '#22242B', '#F9DDB5', 'none', 17, 'short'],
  ];
  function bird(id) {
    const [body, belly, wing, head, beak, sky, crest, bl, tail] = LOOK[id];
    const tails = {
      short: `<path d="M34 66L10 84L18 90L42 76Z" fill="${wing}"/>`,
      long: `<path d="M36 64L4 98L14 100L46 76Z" fill="${wing}"/><path d="M36 68L12 99L18 99L44 76Z" fill="${belly}"/>`,
      up: `<path d="M34 66L16 24L25 22L44 58Z" fill="${body}"/>`,
      red: `<path d="M34 66L10 84L18 90L42 76Z" fill="${wing}"/><circle cx="37" cy="74" r="6" fill="#D93A2E"/>`,
      train: `<path d="M40 58C20 60 4 78 2 100L46 100L54 72Z" fill="${wing}"/>${[[14, 90], [24, 78], [30, 92], [38, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#E8B23A"/><circle cx="${x}" cy="${y}" r="2.4" fill="#163E8C"/>`).join('')}`,
    };
    const crests = {
      none: '', mask: `<path d="M56 34Q68 30 80 36L79 40Q66 36 55 40Z" fill="#5A4030"/>`, peak: `<path d="M58 28L62 10L72 24Z" fill="${head}"/>`,
      cap: `<path d="M56 30Q66 14 78 29Q67 24 56 30Z" fill="#FBE6EA"/>`, collar: `<path d="M55 44Q66 53 79 45" stroke="#C5304C" stroke-width="4" fill="none"/>`,
      plume: [-34, -16, 2, 20].map((a) => `<g transform="rotate(${a} 66 34)"><path d="M66 24L62 6L70 6Z" fill="${body}"/><path d="M63 9L62 5H70L69 9Z" fill="#2D2A2A"/></g>`).join(''),
      fan: [-26, 0, 26].map((a) => `<g transform="rotate(${a} 66 34)"><path d="M66 24V10" stroke="${head}" stroke-width="2"/><circle cx="66" cy="9" r="3.2" fill="#2A9C78"/></g>`).join(''),
    };
    return `<svg class="birdart" viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="100" height="100" fill="${sky}"/><path d="M0 91Q50 82 100 90" stroke="#6B4A32" stroke-width="5" fill="none"/>
      ${tails[tail]}<path d="M52 78V87M60 78V87" stroke="#4A3B32" stroke-width="2.5"/><ellipse cx="54" cy="62" rx="22" ry="18" transform="rotate(-28 54 62)" fill="${body}"/><path d="M76 46C80 64 66 82 48 79C60 72 66 60 66 48Z" fill="${belly}"/>
      <path d="M78 33L${80 + bl} 37L78 42Z" fill="${beak}"/><circle cx="67" cy="37" r="13" fill="${head}"/>${crests[crest]}<circle cx="71" cy="35" r="3.4" fill="#fff"/><circle cx="71.6" cy="35" r="2.1" fill="#111827"/>
      <path d="M62 56C52 48 36 56 28 74C44 78 60 72 62 56Z" fill="${wing}"/></svg>`;
  }
  root.Art = { HUE, defs, gem, chip, scene, bird };
})(window);
