// Rules of the game. Pure functions, no DOM: used by the page and by the tests.
(function (root) {
  const COLORS = ['topaz', 'moonstone', 'amethyst', 'ruby', 'emerald'];
  const NAMES = ['Topaz', 'Moonstone', 'Amethyst', 'Ruby', 'Emerald', 'Opal'];
  const OPAL = 5, WIN = 15, HAND = 10, MAX_SAVED = 3;

  // Costs are written relative to the card's own colour, then rotated through all five.
  const PATTERNS = [
    [[[0,2,1,0,1],0],[[1,0,0,2,1],0],[[0,0,3,0,1],0],[[0,1,0,2,2],0],[[1,1,2,1,0],0],[[0,0,0,2,1],0],[[0,1,1,0,2],0],[[0,0,1,4,0],1]],
    [[[0,3,2,0,2],1],[[2,0,0,4,1],1],[[0,0,5,1,1],2],[[3,4,0,1,0],2],[[0,2,0,1,5],2],[[1,0,6,0,2],3]],
    [[[0,5,2,3,3],3],[[2,0,0,7,2],4],[[4,0,3,0,6],4],[[3,7,0,0,4],5]],
  ];
  const CARDS = [];
  PATTERNS.forEach((list, tier) => list.forEach(([rel, pts]) => {
    for (let c = 0; c < 5; c++) {
      const cost = [0, 0, 0, 0, 0];
      rel.forEach((n, i) => { cost[(c + i) % 5] = n; });
      CARDS.push({ id: CARDS.length, tier, color: c, pts, cost });
    }
  }));

  // The visitors are The Collectors. Code and saved games still call them birds, so that games
  // started before the change can continue.
  const BIRD_NAMES = ['Kite maker', 'Lighthouse keeper', 'Ferry captain', 'Tea grower', 'Opal miner', 'Beekeeper', 'Night-train postmaster', 'Surf lifesaver', 'Block printer', 'Stepwell guide'];
  const BIRDS = BIRD_NAMES.map((name, id) => {
    const rel = id < 5 ? [3, 3, 2, 0, 0] : [4, 0, 3, 1, 0], need = [0, 0, 0, 0, 0];
    rel.forEach((n, i) => { need[(id + i) % 5] = n; });
    return { id, name, need, pts: 3 };
  });

  const clone = (x) => JSON.parse(JSON.stringify(x));
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function newGame(people, first = 0, rnd = Math.random) {
    const decks = [0, 1, 2].map((t) => shuffle(CARDS.filter((c) => c.tier === t).map((c) => c.id), rnd));
    return {
      phase: 'play', turn: first, first, moves: 0, last: null, final: false, winner: null,
      bank: [4, 4, 4, 4, 4, 5],
      decks, rows: decks.map((d) => d.splice(0, 4)),
      birds: shuffle(BIRDS.map((b) => b.id), rnd).slice(0, 3),
      players: people.map((p) => ({ id: p.id, name: p.name, tokens: [0, 0, 0, 0, 0, 0], cards: [], saved: [], birds: [] })),
    };
  }

  const bonus = (p) => { const b = [0, 0, 0, 0, 0]; p.cards.forEach((id) => b[CARDS[id].color]++); return b; };
  const points = (p) => sum(p.cards.map((id) => CARDS[id].pts)) + 3 * p.birds.length;

  // What the player hands over for a card, or null when they cannot afford it.
  function payment(p, id) {
    const b = bonus(p), pay = [0, 0, 0, 0, 0, 0];
    CARDS[id].cost.forEach((n, c) => {
      const due = Math.max(0, n - b[c]);
      pay[c] = Math.min(due, p.tokens[c]);
      pay[OPAL] += due - pay[c];
    });
    return pay[OPAL] <= p.tokens[OPAL] ? pay : null;
  }
  function shortfall(p, id) {
    const b = bonus(p);
    return CARDS[id].cost.map((n, c) => Math.max(0, n - b[c] - p.tokens[c]));
  }

  // null when the set of colours is legal, otherwise the reason it is not.
  function takeProblem(s, cs) {
    if (!cs.length) return 'Choose some gems first.';
    if (cs.some((c) => !Number.isInteger(c) || c < 0 || c > 4)) return 'Opal only comes from saving a stamp.';
    if (cs.length === 2 && cs[0] === cs[1]) return s.bank[cs[0]] >= 4 ? null : 'Two of the same needs at least 4 in that pile.';
    if (cs.length > 3 || new Set(cs).size !== cs.length) return 'Take 3 different gems, or 2 of the same.';
    if (cs.some((c) => s.bank[c] < 1)) return 'That pile is empty.';
    const want = Math.min(3, s.bank.slice(0, 5).filter((n) => n > 0).length);
    return cs.length < want ? `Take ${want} different gems, or 2 of the same.` : null;
  }
  const waitingBirds = (s, p) => { const b = bonus(p); return s.birds.filter((id) => BIRDS[id].need.every((n, c) => b[c] >= n)); };

  function canMove(s) {
    const p = s.players[s.turn], shown = s.rows.flat().filter((x) => x !== null);
    return s.bank.slice(0, 5).some((n) => n > 0)
      || (p.saved.length < MAX_SAVED && (shown.length > 0 || s.decks.some((d) => d.length)))
      || shown.concat(p.saved).some((id) => payment(p, id));
  }

  function endTurn(s) {
    const p = s.players[s.turn];
    if (points(p) >= WIN) s.final = true;
    const next = (s.turn + 1) % s.players.length;
    s.moves++;
    s.phase = 'play';
    if (s.final && next === s.first) {
      s.phase = 'over';
      const [a, b] = s.players, d = points(a) - points(b) || b.cards.length - a.cards.length;
      s.winner = d > 0 ? 0 : d < 0 ? 1 : 'tie';
      return;
    }
    s.turn = next;
  }
  function welcome(s, id) {
    s.birds = s.birds.filter((x) => x !== id);
    s.players[s.turn].birds.push(id);
    s.last.bird = id;
    endTurn(s);
  }
  function afterMove(s) {
    const p = s.players[s.turn];
    if (sum(p.tokens) > HAND) { s.phase = 'return'; return; }
    const w = waitingBirds(s, p);
    if (w.length > 1) s.phase = 'bird';
    else if (w.length) welcome(s, w[0]);
    else endTurn(s);
  }

  function apply(old, seat, a) {
    const s = clone(old), p = s.players[seat];
    const need = (ok, why) => { if (!ok) throw new Error(why); };
    need(s.phase !== 'over', 'The game is finished.');
    need(seat === s.turn, 'It is not your turn.');

    if (a.t === 'return') {
      need(s.phase === 'return', 'There is nothing to return.');
      need(a.n.length === 6 && a.n.every((n, c) => Number.isInteger(n) && n >= 0 && n <= p.tokens[c]), 'You do not have those gems.');
      need(sum(p.tokens) - sum(a.n) === HAND, `Return until you hold ${HAND}.`);
      a.n.forEach((n, c) => { p.tokens[c] -= n; s.bank[c] += n; });
      s.last.returned = a.n;
      afterMove(s);
      return s;
    }
    if (a.t === 'bird') {
      need(s.phase === 'bird' && waitingBirds(s, p).includes(a.id), 'That collector cannot visit now.');
      welcome(s, a.id);
      return s;
    }
    need(s.phase === 'play', 'Finish your turn first.');
    s.last = { seat, t: a.t };

    // Take a card out of the display (and refill it) or out of the saved cards.
    const lift = (id) => {
      const mine = p.saved.indexOf(id);
      if (mine >= 0) { p.saved.splice(mine, 1); return true; }
      for (let t = 0; t < 3; t++) {
        const i = s.rows[t].indexOf(id);
        if (i >= 0) { s.rows[t][i] = s.decks[t].length ? s.decks[t].shift() : null; return true; }
      }
      return false;
    };

    if (a.t === 'take') {
      const why = takeProblem(s, a.c);
      need(!why, why);
      a.c.forEach((c) => { s.bank[c]--; p.tokens[c]++; });
      s.last.c = a.c;
    } else if (a.t === 'buy') {
      need(p.saved.includes(a.id) || s.rows.flat().includes(a.id), 'That stamp is gone.');
      const pay = payment(p, a.id);
      need(pay, 'You cannot pay for that stamp yet.');
      lift(a.id);
      pay.forEach((n, c) => { p.tokens[c] -= n; s.bank[c] += n; });
      p.cards.push(a.id);
      s.last.id = a.id;
    } else if (a.t === 'save') {
      need(p.saved.length < MAX_SAVED, `You can save only ${MAX_SAVED} stamps.`);
      if (a.id !== undefined) {
        need(s.rows.flat().includes(a.id), 'That stamp is gone.');
        lift(a.id);
        p.saved.push(a.id);
        s.last.id = a.id;
      } else {
        need(s.decks[a.tier] && s.decks[a.tier].length, 'That pile is empty.');
        p.saved.push(s.decks[a.tier].shift());
        s.last.tier = a.tier;
      }
      if (s.bank[OPAL]) { s.bank[OPAL]--; p.tokens[OPAL]++; s.last.opal = true; }
    } else if (a.t === 'pass') {
      need(!canMove(s), 'You still have a move.');
    } else need(false, 'Unknown move.');
    afterMove(s);
    return s;
  }

  // The computer player: buys the best card, otherwise collects towards the most promising one.
  function bot(s, rnd = Math.random) {
    const p = s.players[s.turn], b = bonus(p);
    if (s.phase === 'bird') return { t: 'bird', id: waitingBirds(s, p)[0] };
    const shown = s.rows.flat().filter((x) => x !== null), all = shown.concat(p.saved);
    const worth = (id) => {
      const k = CARDS[id];
      const birds = s.birds.reduce((n, x) => n + (BIRDS[x].need[k.color] > b[k.color] ? 1 : 0), 0);
      return k.pts * 2 + birds * 0.9 + 1.2 + rnd() * 0.4;
    };
    const ranked = all.map((id) => ({ id, gap: Math.max(0, sum(shortfall(p, id)) - p.tokens[OPAL]), w: worth(id) }))
      .sort((x, y) => y.w / (y.gap + 1.5) - x.w / (x.gap + 1.5));
    const goal = ranked[0], lack = goal ? shortfall(p, goal.id) : [0, 0, 0, 0, 0];
    if (s.phase === 'return') {
      const n = [0, 0, 0, 0, 0, 0];
      for (let k = sum(p.tokens) - HAND; k > 0; k--) {
        let best = 0, score = -99;
        for (let c = 0; c < 5; c++) {
          const v = p.tokens[c] - n[c] > 0 ? p.tokens[c] - n[c] - (goal ? Math.max(0, CARDS[goal.id].cost[c] - b[c]) : 0) : -99;
          if (v > score) { score = v; best = c; }
        }
        n[score === -99 ? OPAL : best]++;
      }
      return { t: 'return', n };
    }
    const buys = ranked.filter((x) => x.gap === 0).sort((x, y) => y.w - x.w);
    if (buys.length) return { t: 'buy', id: buys[0].id };
    const open = [0, 1, 2, 3, 4].filter((c) => s.bank[c] > 0);
    if (goal && shown.includes(goal.id) && CARDS[goal.id].pts >= 3 && p.saved.length < 2 && s.bank[OPAL] && goal.gap <= 3) return { t: 'save', id: goal.id };
    // With a full hand or almost empty piles, taking gems goes nowhere: save a stamp for the opal.
    const dry = open.length < 2 || sum(p.tokens) >= HAND;
    if (dry && s.bank[OPAL] && p.saved.length < MAX_SAVED && shown.length) {
      return { t: 'save', id: (ranked.find((x) => shown.includes(x.id))).id };
    }
    if (open.length) {
      const two = open.find((c) => s.bank[c] >= 4 && lack[c] >= 2);
      if (two !== undefined && lack.filter((n) => n > 0).length === 1) return { t: 'take', c: [two, two] };
      return { t: 'take', c: open.sort((x, y) => lack[y] - lack[x] || rnd() - 0.5).slice(0, 3) };
    }
    if (p.saved.length < MAX_SAVED) {
      if (goal && shown.includes(goal.id)) return { t: 'save', id: goal.id };
      const t = s.decks.findIndex((d) => d.length);
      if (t >= 0) return { t: 'save', tier: t };
    }
    return { t: 'pass' };
  }

  const api = { COLORS, NAMES, OPAL, WIN, HAND, MAX_SAVED, CARDS, BIRDS, newGame, apply, bot, bonus, points, payment, shortfall, takeProblem, waitingBirds, canMove, sum };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
