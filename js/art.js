// All pictures are drawn here as SVG: five flowers, rain, stamp scenes and ten birds.
(function (root) {
  const G = root.Game;
  const HUE = [
    { bg: '#F2A02B', deep: '#B4540A', pale: '#FBD48A', chip: '#C95F0C', ink: '#fff' },
    { bg: '#EFE6C2', deep: '#8A7A3C', pale: '#FFFBEA', chip: '#FFFDF2', ink: '#1B2A4A' },
    { bg: '#9C86DB', deep: '#4B3596', pale: '#D3C7F5', chip: '#5F46B5', ink: '#fff' },
    { bg: '#F08CAE', deep: '#A52458', pale: '#FBCBDB', chip: '#D13C74', ink: '#fff' },
    { bg: '#6DB58D', deep: '#1E5F45', pale: '#BFE3CB', chip: '#23754F', ink: '#fff' },
    { bg: '#5AA6DC', deep: '#14507F', pale: '#BBDDF4', chip: '#1F74B5', ink: '#fff' },
  ];
  const ring = (n, f, off = 0) => Array.from({ length: n }, (_, i) => f(off + i * 360 / n)).join('');
  const petal = (d, fill, a, extra = '') => `<path d="${d}" fill="${fill}" transform="rotate(${a.toFixed(1)})" ${extra}/>`;

  // Each flower is centred on 0,0 and about 50 units in radius.
  const FLOWER = [
    ring(13, (a) => petal('M0 0C-15 -22 -13 -47 0 -49C13 -47 15 -22 0 0Z', '#E56A10', a))
      + ring(11, (a) => petal('M0 0C-12 -16 -11 -35 0 -37C11 -35 12 -16 0 0Z', '#F8891C', a), 12)
      + ring(9, (a) => petal('M0 0C-9 -10 -8 -23 0 -25C8 -23 9 -10 0 0Z', '#FFB53A', a), 5) + '<circle r="7" fill="#B4540A"/>',
    ring(5, (a) => petal('M0 0C-22 -14 -19 -48 0 -49C19 -48 22 -14 0 0Z', '#FFFFFF', a, 'stroke="#CFC48F" stroke-width="2"'))
      + ring(5, (a) => petal('M0 -8L0 -30', 'none', a, 'stroke="#D9CF9F" stroke-width="2"')) + '<circle r="8" fill="#F0B429"/><circle r="3" fill="#B07A0C"/>',
    '<path d="M-7 -48C-16 -26 -22 -10 -40 4C-46 12 -40 24 -28 22C-26 36 -12 40 0 32C12 40 26 36 28 22C40 24 46 12 40 4C22 -10 16 -26 7 -48Z" fill="#7459CF"/><path d="M-7 -48C-10 -34 -12 -22 -16 -12C-6 -4 6 -4 16 -12C12 -22 10 -34 7 -48Z" fill="#9C86EE"/><ellipse cy="13" rx="17" ry="11" fill="#3D2787"/><path d="M-6 20L-4 8M0 23L0 8M6 20L4 8" stroke="#FFE9A8" stroke-width="3" stroke-linecap="round"/><path d="M-9 -47L9 -47L4 -38L-4 -38Z" fill="#2E7A54"/>',
    [-78, 78, -52, 52].map((a) => petal('M0 26C-17 8 -14 -26 0 -40C14 -26 17 8 0 26Z', '#E0528A', a, 'style="transform-origin:0 26px"')).join('')
      + [-28, 28].map((a) => petal('M0 26C-19 6 -15 -32 0 -46C15 -32 19 6 0 26Z', '#F27FAB', a, 'style="transform-origin:0 26px"')).join('')
      + '<path d="M0 28C-20 8 -15 -32 0 -46C15 -32 20 8 0 28Z" fill="#FFC2D6"/><path d="M-26 30Q0 42 26 30Q0 24 -26 30Z" fill="#2E7A54"/>',
    '<path d="M-4 46C-46 30 -46 -14 -22 -46C-10 -16 -4 10 -4 46Z" fill="#2B8A5E"/><path d="M4 46C46 34 50 -8 34 -40C16 -16 4 10 4 46Z" fill="#46A878"/><path d="M-5 44C-20 20 -24 -10 -22 -40M5 44C14 18 26 -8 33 -34" stroke="#CDEBD6" stroke-width="2.5" fill="none"/>'
      + `<g transform="translate(3 -4)">${ring(16, (a) => petal('M0 0L0 -19', 'none', a, 'stroke="#E8413C" stroke-width="3" stroke-linecap="round"'))}<circle r="7" fill="#F6D264"/></g>`,
    '<path d="M0 -49C22 -18 34 -2 34 15A34 34 0 0 1 -34 15C-34 -2 -22 -18 0 -49Z" fill="#2F8FD0"/><path d="M-20 14A20 20 0 0 0 -2 34" stroke="#D8EFFD" stroke-width="6" stroke-linecap="round" fill="none"/>',
  ];
  // Plain outlines behind the cost numbers. Every flower has its own outline, not only its own colour.
  const SHAPE = [
    ring(10, (a) => `<circle cy="-34" r="14" transform="rotate(${a})"/>`) + '<circle r="38"/>',
    ring(5, (a) => `<ellipse cy="-27" rx="19" ry="22" transform="rotate(${a})"/>`) + '<circle r="28"/>',
    '<path d="M-20 -48L20 -48L30 -14L47 12L30 44L0 36L-30 44L-47 12L-30 -14Z" stroke-linejoin="round"/>',
    '<path d="M0 -50C12 -40 20 -30 24 -20C34 -28 42 -28 48 -26C48 14 30 42 0 44C-30 42 -48 14 -48 -26C-42 -28 -34 -28 -24 -20C-20 -30 -12 -40 0 -50Z"/>',
    '<path d="M-44 -46C10 -52 52 -14 44 46C-14 50 -52 10 -44 -46Z"/>',
    '<path d="M0 -52C24 -20 40 -4 40 12A40 38 0 0 1 -40 12C-40 -4 -24 -20 0 -52Z"/>',
  ];
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${FLOWER.map((f, i) => `<symbol id="fl${i}" viewBox="-52 -52 104 104">${f}</symbol>`).join('')}</defs></svg>`;
  const flower = (c, cls = '') => `<svg class="flower ${cls}" viewBox="-52 -52 104 104" aria-hidden="true"><use href="#fl${c}" x="-52" y="-52" width="104" height="104"/></svg>`;
  const chip = (c, n) => `<svg class="chip" viewBox="-54 -54 108 108" role="img" aria-label="${n} ${G.NAMES[c]}"><g fill="${HUE[c].chip}" ${c === 1 ? 'stroke="#8A7A3C" stroke-width="5" paint-order="stroke"' : ''}>${SHAPE[c]}</g><text y="21" text-anchor="middle" fill="${HUE[c].ink}">${n}</text></svg>`;

  function rng(seed) { let x = seed * 7919 + 13; return () => { x = (x * 48271) % 2147483647; return x / 2147483647; }; }
  const use = (c, x, y, r, rot = 0) => `<use href="#fl${c}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"/>`;

  // Row 1: one cut sprig. Row 2: a hillside in flower. Row 3: a garden by moonlit water.
  function scene(card) {
    const h = HUE[card.color], r = rng(card.id + 3), c = card.color;
    let g = '';
    if (card.tier === 0) {
      const lean = (r() - 0.5) * 26, x = 50 + lean, y = 58 + r() * 8;
      g = `<rect width="100" height="140" fill="${h.bg}"/><circle cx="${50 - lean}" cy="66" r="42" fill="${h.pale}" opacity=".55"/>
        <path d="M${x} ${y}Q${50 - lean * 0.6} 105 ${50 - lean * 0.4} 142" stroke="#2B6B4A" stroke-width="3.5" fill="none"/>
        ${[96, 112].map((ly, i) => { const s = i ? 1 : -1, w = 18 + r() * 9; return `<path d="M50 ${ly + 6}q${s * w * 0.5} -${10 + r() * 6} ${s * w} -4q${-s * w * 0.4} 9 ${-s * w} 4Z" fill="${i ? '#3E8A62' : '#2B6B4A'}"/>`; }).join('')}
        ${use(c, x, y, 29 + r() * 4, lean)}${r() > 0.45 ? use(c, 50 - lean * 1.5, 92, 11, -lean) : ''}`;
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
  root.Art = { HUE, defs, flower, chip, scene, bird };
})(window);
