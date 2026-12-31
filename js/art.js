// All pictures are drawn here as SVG: six gems, stamp scenes and ten collectors.
(function (root) {
  const G = root.Game;
  const HUE = [
    { bg: '#F7BE45', deep: '#8F5A06', pale: '#FDE5AB', chip: '#F0AE1B', ink: '#1B2A4A' },
    { bg: '#B9C6DD', deep: '#4A5F86', pale: '#E9EFF8', chip: '#FFFFFF', ink: '#1B2A4A' },
    { bg: '#9C86DB', deep: '#4B3596', pale: '#D3C7F5', chip: '#5F46B5', ink: '#fff' },
    { bg: '#EF8683', deep: '#8E1226', pale: '#FAC9C6', chip: '#C4182F', ink: '#fff' },
    { bg: '#5DBB8A', deep: '#0A5A38', pale: '#BCE8CF', chip: '#0B7A47', ink: '#fff' },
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
    topaz: [[-14, -46], [14, -46], [46, -14], [46, 14], [14, 46], [-14, 46], [-46, 14], [-46, -14]],
    amethyst: [[-13, -48], [13, -48], [35, -18], [35, 20], [13, 48], [-13, 48], [-35, 20], [-35, -18]],
    ruby: [[-30, -42], [30, -42], [46, -20], [40, 10], [0, 49], [-40, 10], [-46, -20]],
    emerald: [[-26, -48], [26, -48], [38, -36], [38, 36], [26, 48], [-26, 48], [-38, 36], [-38, -36]],
  };
  const GEM = [
    cut(OUT.topaz, ['#A96505', '#DB930C', '#F8C02F', '#FFE48A'], 0.5),
    '<circle r="46" fill="#C9CFE0"/><circle r="42" fill="#EEF1F8"/><path d="M-36 14A39 39 0 0 0 36 14Q0 34 -36 14Z" fill="#A9BCE6"/><ellipse cx="4" cy="6" rx="24" ry="19" fill="#CFE0FA"/><ellipse cx="6" cy="3" rx="12" ry="9" fill="#fff"/><path d="M-30 -10Q-24 -26 -8 -32" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>',
    cut(OUT.amethyst, ['#43298F', '#6A4BC4', '#8D70E0', '#BBA6F5'], 0.55),
    cut(OUT.ruby, ['#7C0C1F', '#B3152C', '#DD2F42', '#F7837F'], 0.55, -5),
    cut(OUT.emerald, ['#07512F', '#0B7A47', '#1FA866', '#7EDDAA'], 0.6),
    '<ellipse rx="40" ry="48" fill="#8FB8D8"/><ellipse rx="36" ry="44" fill="#DDF1F5"/><path d="M-28 -18L-6 -36L2 -12L-16 2Z" fill="#53C6C0"/><path d="M6 -36L26 -20L18 0L2 -12Z" fill="#F7A6B8"/><path d="M-32 4L-16 2L-6 24L-22 28Z" fill="#8E7BE0"/><path d="M-16 2L2 -12L18 0L8 20L-6 24Z" fill="#FFD36B"/><path d="M18 0L33 4L22 30L8 20Z" fill="#4C9FE0"/><path d="M-22 28L-6 24L8 20L16 36L-4 42Z" fill="#6FD39A"/><path d="M-22 -20Q-14 -33 -3 -36" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>',
  ];
  // Plain outlines behind the cost numbers. Every gem has its own outline, not only its own colour.
  const SHAPE = [`<path d="${poly(OUT.topaz)}"/>`, '<circle r="46"/>', `<path d="${poly(OUT.amethyst)}"/>`, `<path d="${poly(OUT.ruby)}"/>`, `<path d="${poly(OUT.emerald)}"/>`, '<ellipse rx="41" ry="49"/>'];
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

  // The Collectors: ten formal stamp portraits. Head at 46,38; shoulders from y 62; the object at the right.
  const BODY = 'M10 100C11 76 24 67 38 62L46 69L54 62C68 67 81 76 82 100Z';
  const dots = (list, r, f) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');
  const hand = (x, y, s) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${s}"/>`;
  const GOLD = '#E3B23C';
  const PEOPLE = [
    { sky: '#F9C784', skin: '#A9683F', hair: '#1E1714', coat: '#C22F6B', // Kite maker
      back: '<path d="M31 36C28 14 64 14 61 36L63 58C66 72 62 84 58 90L52 60H34Z" fill="#1E1714"/>',
      front: '<path d="M32 36C32 18 60 18 60 36C56 28 50 25 46 24C42 25 36 28 32 36Z" fill="#1E1714"/><circle cx="46" cy="30" r="1.7" fill="#C22F6B"/>',
      dress: `<path d="M14 82C24 70 32 66 38 62L46 69L70 100H48Z" fill="#F0792E"/>${[[24, 80], [36, 76], [44, 86], [56, 95]].map(([x, y]) => `<path d="M${x} ${y - 5}l4 5l-4 6l-4 -6Z" fill="#FFE08A"/>`).join('')}<path d="M37 63L46 70L55 63" stroke="${GOLD}" stroke-width="2.5" fill="none"/>`,
      item: '<path d="M80 34L95 54L80 80L65 54Z" fill="#2B7FC4"/><path d="M80 34L95 54H65Z" fill="#F6CF4A"/><path d="M80 34V80M65 54H95" stroke="#1B2A4A" stroke-width="1.4"/><path d="M80 80q-6 6 0 11t-2 9" stroke="#C22F6B" stroke-width="2.4" fill="none"/>', hold: [73, 76] },
    { sky: '#A9CFE3', skin: '#E3AE8B', hair: '#E9ECEF', coat: '#E9A91F', // Lighthouse keeper
      front: '<path d="M32 40C30 62 40 67 46 67C52 67 62 62 60 40C58 50 53 48 46 47C39 48 34 50 32 40Z" fill="#E9ECEF"/><path d="M41 51Q46 54 51 51" stroke="#A65B45" stroke-width="2" fill="none"/><path d="M31 28C30 12 62 12 61 28Z" fill="#22395F"/><path d="M30 27H62V32H30Z" fill="#16264A"/>',
      dress: `<path d="M46 69V100" stroke="#A97208" stroke-width="2"/><path d="M36 63L46 78L56 63L62 67L46 88L30 67Z" fill="#C98A10"/>${dots([[41, 90], [51, 90]], 2.2, '#FFF1C4')}`,
      item: '<path d="M72 56a8 8 0 0 1 16 0" stroke="#3B2F26" stroke-width="2.4" fill="none"/><path d="M69 57H91L88 63H72Z" fill="#7A4B22"/><rect x="72" y="63" width="16" height="20" fill="#FFF0A8"/><path d="M80 66c5 6 4 13 0 13s-5 -7 0 -13Z" fill="#F0792E"/><path d="M72 63V83M88 63V83" stroke="#7A4B22" stroke-width="2.4"/><rect x="69" y="83" width="22" height="6" fill="#7A4B22"/>', hold: [80, 49] },
    { sky: '#8CC7C1', skin: '#C98B63', hair: '#5A2F1B', coat: '#FAFBFC', // Ferry captain
      back: '<path d="M31 34C30 58 32 62 36 64H56C60 62 62 58 61 34Z" fill="#5A2F1B"/>',
      front: `<path d="M32 38C33 28 38 27 46 27C54 27 59 28 60 38L61 27H31Z" fill="#5A2F1B"/><path d="M28 20C32 9 60 9 64 20L61 27H31Z" fill="#fff"/><path d="M31 25H61V30H31Z" fill="#1B2A4A"/><circle cx="46" cy="21" r="3.4" fill="${GOLD}"/>`,
      dress: `<path d="M38 62L46 76L54 62L59 65L46 90L33 65Z" fill="#DCE3EB"/><path d="M14 78L30 68L33 74L15 84ZM78 78L62 68L59 74L77 84Z" fill="${GOLD}"/>${dots([[38, 92], [54, 92], [36, 82], [56, 82]], 2, GOLD)}<path d="M22 84Q30 94 37 80" stroke="${GOLD}" stroke-width="2.4" fill="none"/>`,
      item: `<g transform="translate(80 72)">${[0, 45, 90, 135].map((a) => `<path d="M0 -20V20" transform="rotate(${a})" stroke="#8A5527" stroke-width="3.6" stroke-linecap="round"/>`).join('')}<circle r="13" fill="none" stroke="#A96A30" stroke-width="4.5"/><circle r="4" fill="${GOLD}"/></g>`, hold: [69, 82] },
    { sky: '#F3D7A2', skin: '#8D5230', hair: '#1B1412', coat: '#1F7A55', // Tea grower
      back: '<path d="M27 42C22 10 70 10 65 42C68 56 70 64 74 70H18C24 62 26 54 27 42Z" fill="#D9482B"/>',
      front: '<path d="M32 36C33 22 59 22 60 36C54 29 38 29 32 36Z" fill="#1B1412"/><path d="M28 40C26 12 66 12 64 40C60 20 32 20 28 40Z" fill="#EE6A45"/><circle cx="51" cy="45" r="1.4" fill="#F6CF4A"/>',
      dress: '<path d="M12 90C18 74 28 68 38 63L46 70L76 100H52Z" fill="#45A377"/><path d="M12 90C18 74 28 68 38 63M46 70L76 100" stroke="#F6CF4A" stroke-width="3" fill="none"/>',
      item: '<rect x="60" y="82" width="38" height="4.5" rx="2" fill="#8A5527"/><path d="M66 68H82V74C82 80 78 82 74 82S66 80 66 74Z" fill="#FFFDF6"/><path d="M82 70q7 1 0 8" stroke="#FFFDF6" stroke-width="2.6" fill="none"/><path d="M66 71H82" stroke="#2B7FC4" stroke-width="2"/><path d="M71 64q-3 -5 0 -9t0 -9M78 64q-3 -5 0 -9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M88 82q-2 -9 5 -12q3 8 -5 12" fill="#2B8A5E"/>', hold: [67, 89] },
    { sky: '#E39A72', skin: '#D99B77', hair: '#9A431D', coat: '#5B2A6E', // Opal miner
      front: '<path d="M32 41C31 60 40 65 46 65C52 65 61 60 60 41C57 50 53 47 46 47C39 47 35 50 32 41Z" fill="#9A431D"/><path d="M41 51Q46 55 51 51" stroke="#5E1F12" stroke-width="2" fill="none"/><path d="M33 26C33 10 59 10 59 26Z" fill="#7B4A28"/><ellipse cx="46" cy="27" rx="25" ry="4.6" fill="#5E3519"/><circle cx="46" cy="19" r="4.6" fill="#FFF3B0" stroke="#C9CED6" stroke-width="1.6"/>',
      dress: `<path d="M38 62L46 69L54 62L58 64L46 86L34 64Z" fill="#F7EBD3"/><path d="M42 67L46 71L50 67L51 73L46 71L41 73Z" fill="#D9482B"/>${[[46, 90], [46, 97]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#DDF1F5"/><path d="M${x - 2} ${y}a2 2 0 0 1 4 0Z" fill="#53C6C0"/>`).join('')}<path d="M22 80L32 96M70 80L60 96" stroke="#7D4794" stroke-width="2.5"/>`,
      item: '<g transform="translate(80 65) scale(.34)"><use href="#gem5" x="-52" y="-52" width="104" height="104"/></g><path d="M80 41V36M97 52L101 48M63 52L59 48" stroke="#FFF3B0" stroke-width="2.6" stroke-linecap="round"/><path d="M68 80Q80 91 93 79L90 90Q80 97 70 90Z" fill="#D99B77"/>' },
    { sky: '#BFDDA0', skin: '#F0C3A2', hair: '#C98A3B', coat: '#F3E9CF', // Beekeeper
      back: '<path d="M31 32C28 56 30 66 35 70H57C62 66 64 56 61 32Z" fill="#C98A3B"/>',
      front: '<path d="M32 36C35 27 57 27 60 36L61 25H31Z" fill="#C98A3B"/><path d="M24 26L20 62C30 72 62 72 72 62L68 26Z" fill="#fff" opacity=".3"/><path d="M33 24C33 8 59 8 59 24Z" fill="#EFCB6B"/><ellipse cx="46" cy="25" rx="28" ry="5" fill="#DDB04A"/><path d="M33 19H59V23H33Z" fill="#7A3E9D"/>',
      dress: '<path d="M38 62L46 69L54 62L62 66L46 80L30 66Z" fill="#7A3E9D"/><path d="M46 80V100" stroke="#BFAE80" stroke-width="2"/><path d="M22 88H36V98H22Z" fill="#E0D1A5"/>',
      item: '<rect x="70" y="58" width="20" height="6" rx="2" fill="#D9482B"/><rect x="67" y="64" width="26" height="25" rx="5" fill="#F2A21B"/><rect x="71" y="70" width="18" height="11" fill="#FFF6DC"/><path d="M80 71.5l4 2.2v3.6l-4 2.2l-4 -2.2v-3.6Z" fill="#E08A0C"/><g transform="translate(84 43)"><ellipse cx="-2" cy="-5" rx="3.4" ry="5" fill="#fff" opacity=".9"/><ellipse cx="4" cy="-5" rx="3.4" ry="5" fill="#fff" opacity=".9"/><ellipse rx="7" ry="4.6" fill="#F6C52E"/><path d="M-2 -4.4V4.4M2.5 -4.4V4.4" stroke="#1B2A4A" stroke-width="2.2"/></g>', hold: [69, 91] },
    { sky: '#33477E', skin: '#9B5F3A', hair: '#26201E', coat: '#8E2430', // Night-train postmaster
      front: `<path d="M32 40L33 30H36V42ZM60 40L59 30H56V42Z" fill="#26201E"/><path d="M46 46C41 44 36 46 33 51C38 53 43 52 46 49C49 52 54 53 59 51C56 46 51 44 46 46Z" fill="#26201E"/><path d="M30 24C29 10 63 10 62 24Z" fill="#A82E3B"/><path d="M31 23H61V29H31Z" fill="${GOLD}"/><path d="M31 29Q46 25 61 29L58 32Q46 29 34 32Z" fill="#1B1720"/>`,
      dress: `<path d="M38 62L46 72L54 62L58 65L46 84L34 65Z" fill="#6B1722"/><path d="M46 84V100" stroke="#6B1722" stroke-width="2"/>${dots([[40, 88], [52, 88], [40, 96], [52, 96]], 2, GOLD)}<path d="M18 100L58 65" stroke="#7A4B22" stroke-width="4.5"/>`,
      item: '<rect x="64" y="56" width="31" height="21" fill="#D8E3EC" transform="rotate(9 79 66)"/><rect x="63" y="62" width="31" height="21" fill="#fff"/><path d="M63 62L78.500 74L94 62" stroke="#9FB1C0" stroke-width="1.8" fill="none"/><rect x="86" y="75" width="6" height="6" fill="#CC3B3B"/><path d="M74 62V83" stroke="#CC3B3B" stroke-width="2"/>', hold: [70, 86], stars: true },
    { sky: '#7CC8E6', skin: '#7A4629', hair: '#1D1512', coat: '#0E7C86', // Surf lifesaver
      back: `${dots([[31, 30], [30, 38], [31, 46], [61, 30], [62, 38], [61, 46], [36, 22], [46, 18], [56, 22]], 8, '#1D1512')}`,
      front: '<path d="M32 34C34 20 58 20 60 34C54 28 38 28 32 34Z" fill="#1D1512"/><path d="M31 30Q46 21 61 30L60 34Q46 26 32 34Z" fill="#F6CF4A"/>',
      dress: `<path d="M38 62L46 69L54 62L60 65L46 92L32 65Z" fill="#FFFDF6"/><path d="M32 65L46 92L60 65" stroke="#F6CF4A" stroke-width="3" fill="none"/><path d="M20 84q4 -5 8 0t8 0" stroke="#fff" stroke-width="2.4" fill="none"/>`,
      item: '<circle cx="80" cy="68" r="14" fill="none" stroke="#fff" stroke-width="8.500"/><circle cx="80" cy="68" r="14" fill="none" stroke="#E2572B" stroke-width="8.500" stroke-dasharray="11 11"/><circle cx="80" cy="68" r="19" fill="none" stroke="#B9C6DD" stroke-width="1.2"/>', hold: [69, 80] },
    { sky: '#E7C9B0', skin: '#B9784C', hair: '#2A1C17', coat: '#27408B', // Block printer
      front: `${dots([[35, 25], [42, 20], [50, 19], [57, 25], [33, 31], [59, 31], [46, 25]], 6, '#2A1C17')}<g fill="none" stroke="#1B2A4A" stroke-width="1.6"><circle cx="40.500" cy="38" r="4.8"/><circle cx="51.500" cy="38" r="4.8"/><path d="M45.300 38H46.700"/></g>`,
      dress: `<path d="M42 65L46 69L50 65V90H42Z" fill="#F7EBD3"/>${[[22, 84], [32, 76], [30, 92], [62, 76], [60, 92], [70, 86]].map(([x, y]) => `<path d="M${x} ${y - 4}l3 4l-3 4l-3 -4Z" fill="#CFE0FA"/><circle cx="${x}" cy="${y}" r="1" fill="#C22F6B"/>`).join('')}`,
      item: `<rect x="76" y="48" width="9" height="13" rx="4" fill="#8A5527"/><rect x="65" y="60" width="31" height="25" rx="2" fill="#A96A30"/><g transform="translate(80.500 72.500)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cy="-6" rx="2.6" ry="4.400" transform="rotate(${a})" fill="#F7D9A8"/>`).join('')}<circle r="2" fill="#C22F6B"/></g>`, hold: [68, 88] },
    { sky: '#C9B8E8', skin: '#A3643C', hair: '#C9CED6', coat: '#E58A17', // Stepwell guide
      back: '<circle cx="46" cy="17" r="8" fill="#B4BAC4"/><path d="M31 36C30 16 62 16 61 36L60 48H32Z" fill="#C9CED6"/>',
      front: `<path d="M32 38C33 24 42 23 46 22C50 23 59 24 60 38C55 32 50 28 46 26C42 28 37 32 32 38Z" fill="#C9CED6"/>${dots([[32.500, 48], [59.500, 48]], 2.2, GOLD)}<circle cx="46" cy="31" r="1.500" fill="#B3152C"/><path d="M37 47q-2 2 -1 4M55 47q2 2 1 4" stroke="#7B4524" stroke-width="1" fill="none"/>`,
      dress: '<path d="M12 90C18 74 28 68 38 63L46 70L74 100H46Z" fill="#B3152C"/><path d="M12 90C18 74 28 68 38 63M46 70L74 100" stroke="#F6CF4A" stroke-width="3.500" fill="none"/>',
      item: '<ellipse cx="80" cy="54" rx="9" ry="2.800" fill="#8F5A06"/><path d="M71 54Q74 59 75 62H85Q86 59 89 54Q80 58 71 54Z" fill="#E3A21E"/><path d="M75 62C62 66 63 88 74 89H86C97 88 98 66 85 62Z" fill="#D8921A"/><path d="M66 73H94" stroke="#FFE48A" stroke-width="2.400"/><path d="M71 68Q68 76 72 83" stroke="#FFE9AE" stroke-width="2.600" fill="none" stroke-linecap="round"/>', hold: [68, 88] },
  ];
  function collector(id) {
    const p = PEOPLE[id], lash = p.skin === '#7A4629' ? '#120C0A' : '#1B1412';
    return `<svg class="portrait" viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="100" height="100" fill="${p.sky}"/>
      ${p.stars ? dots([[12, 14], [22, 34], [74, 40], [10, 52], [70, 10]], 1.3, '#FFF3CF') : ''}<g fill="none" stroke="${p.stars ? '#fff' : '#1B2A4A'}" stroke-width="1.5" opacity=".38"><circle cx="82" cy="18" r="12"/><circle cx="82" cy="18" r="8"/><path d="M4 12q6 -4 12 0t12 0M4 18q6 -4 12 0t12 0M4 24q6 -4 12 0t12 0"/></g>
      ${p.back || ''}<path d="${BODY}" fill="${p.coat}"/><path d="M39 48H53V63L46 70L39 63Z" fill="${p.skin}"/><path d="M39 52Q46 60 53 52V57Q46 64 39 57Z" fill="#000" opacity=".14"/>${p.dress}
      <circle cx="32.500" cy="40" r="3" fill="${p.skin}"/><circle cx="59.500" cy="40" r="3" fill="${p.skin}"/><path d="M33 34C33 20 59 20 59 34C60 48 53 55 46 55C39 55 32 48 33 34Z" fill="${p.skin}"/>
      <g fill="${lash}"><circle cx="40.500" cy="38" r="1.700"/><circle cx="51.500" cy="38" r="1.700"/></g><path d="M37.500 33.500Q40.500 31.500 43.500 33.500M48.500 33.500Q51.500 31.500 54.500 33.500" stroke="${p.hair === '#E9ECEF' ? '#B4BAC4' : lash}" stroke-width="1.500" fill="none"/>
      <path d="M46 38L45 43.500H47.500" stroke="#000" stroke-opacity=".28" stroke-width="1.300" fill="none"/><path d="M41.500 47.500Q46 51.500 50.500 47.500" stroke="#7C2A22" stroke-width="1.700" fill="none" stroke-linecap="round"/>
      ${p.front}${p.item}${p.hold ? hand(p.hold[0], p.hold[1], p.skin) : ''}</svg>`;
  }
  root.Art = { HUE, defs, gem, chip, scene, collector };
})(window);
