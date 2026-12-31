(function () {
  const G = Game, $ = (id) => document.getElementById(id);
  const app = $('app'), bar = $('bar'), sheet = $('sheet');
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem('jj:' + k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('jj:' + k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } },
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const myId = store.get('id') || Net.newCode(); store.set('id', myId);

  let room = null, code = null, doc = null, seat = null, solo = false, online = false;
  let picked = [], giving = [0, 0, 0, 0, 0, 0], peerSeen = 0, notes = [], wasMine = false, waited = false, epoch = 0;

  const game = () => doc && doc.game;
  const myTurn = () => game() && seat !== null && game().phase !== 'over' && game().turn === seat;
  const flowerName = (c) => G.NAMES[c].toLowerCase();
  let toastTimer;
  function toast(m) { $('toast').textContent = m; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2800); }

  // ---------- pieces ----------
  function stamp(id, act = 'card') {
    const k = G.CARDS[id], cost = k.cost.map((n, c) => n ? Art.chip(c, n) : '').join('');
    const label = `${G.NAMES[k.color]} stamp, ${k.pts} points, costs ${k.cost.map((n, c) => n ? `${n} ${flowerName(c)}` : '').filter(Boolean).join(', ')}`;
    const tag = act ? 'button' : 'div';
    return `<${tag} class="stamp" ${act ? `data-act="${act}" data-id="${id}" data-key="c${id}"` : ''} aria-label="${label}"><span class="face">${Art.scene(k)}${k.pts ? `<span class="pts">${k.pts}</span>` : ''}<span class="gives">${Art.flower(k.color)}</span><span class="cost">${cost}</span></span></${tag}>`;
  }
  function person(i) {
    const s = game(), p = s.players[i], b = G.bonus(p), me = i === seat, total = G.sum(p.tokens);
    const here = solo || me || Date.now() - peerSeen < 45000;
    const saved = p.saved.map((id) => me ? `<div class="slot ${myTurn() && s.phase === 'play' && G.payment(p, id) ? 'can' : ''}">${stamp(id)}</div>`
      : `<div class="slot"><div class="stamp back"><span class="face"><b>${G.CARDS[id].tier + 1}</b><span>saved</span></span></div></div>`).join('');
    return `<section class="person ${me ? 'me' : 'them'} ${s.phase !== 'over' && s.turn === i ? 'turn' : ''}" aria-label="${esc(p.name)}">
      <div class="who"><h2>${esc(p.name)}</h2>${me ? `<span class="dot on">You</span>` : `<span class="dot ${here ? 'on' : ''}">${solo ? 'Computer' : here ? 'Here now' : 'Away'}</span>`}<span class="score">${G.points(p)} <small>of ${G.WIN}</small></span></div>
      <div class="hold">${[0, 1, 2, 3, 4, 5].map((c) => `<div>${c < 5 ? `<span class="own ${b[c] ? '' : 'zero'}" style="background:${Art.HUE[c].chip};color:${Art.HUE[c].ink};${c === 1 ? 'box-shadow:inset 0 0 0 1px #8A7A3C' : ''}" title="${G.NAMES[c]} stamps">${b[c]}</span>` : `<span class="own" title="Flowers held">${total}/10</span>`}
        <span class="${p.tokens[c] ? '' : 'zero'}" title="${G.NAMES[c]} held">${Art.chip(c, p.tokens[c]).replace('class="chip"', `class="chip ${p.tokens[c] ? '' : 'zero'}"`)}</span></div>`).join('')}</div>
      ${p.saved.length || p.birds.length ? `<div class="keep">${p.birds.map((id) => `<span title="${G.BIRDS[id].name}, 3 points">${Art.bird(id)}</span>`).join('')}${saved}</div>` : ''}</section>`;
  }
  function lastMove() {
    const s = game(), l = s.last;
    if (!l) return s.first === seat ? 'You start.' : `${esc(s.players[s.first].name)} starts.`;
    const who = l.seat === seat ? 'You' : esc(s.players[l.seat].name);
    const what = l.t === 'take' ? `took ${l.c[0] === l.c[1] ? `2 ${flowerName(l.c[0])}` : l.c.map(flowerName).join(', ')}`
      : l.t === 'buy' ? `bought a ${flowerName(G.CARDS[l.id].color)} stamp${G.CARDS[l.id].pts ? ` for ${G.CARDS[l.id].pts} points` : ''}`
        : l.t === 'save' ? `saved a stamp${l.rain ? ' and took 1 rain' : ''}` : 'passed';
    return `${who} ${what}.${l.bird !== undefined ? ` The ${G.BIRDS[l.bird].name.toLowerCase()} came to visit: 3 points.` : ''}`;
  }

  // ---------- screens ----------
  function home(joining) {
    const last = store.get('last'), practice = store.get('practice');
    app.innerHTML = `<div class="home"><div><h1>Jasmine & Jacaranda</h1><p class="lead">A garden by post, for two. Collect flowers, buy stamps, and tempt the birds. The first to 15 points wins.</p></div>
      <div class="fan" aria-hidden="true">${[70, 42, 13].map((id) => `<div class="slot">${stamp(id, '')}</div>`).join('')}</div>
      <form id="start"><label>Your name<input id="name" maxlength="18" required value="${esc(store.get('name') || '')}"></label>
        <button class="main">${joining ? 'Join the game' : 'Start a game for two'}</button>
        ${joining ? '' : `${last ? `<button type="button" data-act="resume">Continue your last game</button>` : ''}<button type="button" data-act="practice">${practice ? 'Continue practice' : 'Practise against the computer'}</button>`}
        <button type="button" class="link" data-act="rules">How to play</button></form></div>`;
    $('notes').hidden = true; bar.className = '';
  }
  const link = () => location.href.split('#')[0] + '#' + code;
  function lobby() {
    app.innerHTML = `<div class="home"><div class="stack"><h1 style="font-size:3rem">Send the invitation</h1><p>Your partner opens this link in any browser. The game starts when they enter their name.</p><div class="share">${esc(link())}</div>
      <div class="row">${navigator.share ? '<button class="main" data-act="share">Share link</button>' : ''}<button ${navigator.share ? '' : 'class="main"'} data-act="copy">Copy link</button><button class="link" data-act="leave">Back</button></div>
      <p>${room.isKept() ? 'Ready. You can close this page and return later.' : 'Connecting. Keep this page open for a moment…'}</p>${location.protocol === 'file:' ? '<p><b>This page is open from a file on your computer, so the link works only here. Open the web address of the game instead.</b></p>' : ''}</div></div>`;
  }
  function waiting() {
    app.innerHTML = `<div class="home"><div class="stack"><h1 style="font-size:3rem">Finding the game</h1><p>${waited ? 'The game has not arrived yet. Ask the person who invited you to open their game page, then stay here.' : 'This takes a few seconds.'}</p><button class="link" data-act="leave">Back</button></div></div>`;
  }
  function claim() {
    app.innerHTML = `<div class="home"><div class="stack"><h1 style="font-size:3rem">Who are you?</h1><p>This game already has two players. If you changed your phone or browser, choose your name.</p>${doc.players.map((p, i) => `<button data-act="claim" data-id="${i}">${esc(p.name)}</button>`).join('')}<button class="link" data-act="leave">Back</button></div></div>`;
  }

  let shown = new Set();
  function table() {
    const s = game(), mine = myTurn(), play = mine && s.phase === 'play', me = s.players[seat], other = s.players[1 - seat];
    const focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
    let head, cls = '';
    if (s.phase === 'over') {
      const [a, b] = [G.points(me), G.points(other)];
      head = s.winner === 'tie' ? `A tie, ${a} points each.` : s.winner === seat ? `You win, ${a} to ${b}!` : `${esc(other.name)} wins, ${b} to ${a}.`; cls = 'you';
    } else if (mine) { head = s.phase === 'return' ? 'You hold more than 10. Return some.' : s.phase === 'bird' ? 'More than one bird wants to visit. Choose one.' : `Your turn${s.final ? '. This is your last one!' : ''}`; cls = 'you'; }
    else head = `${esc(other.name)} is thinking${s.final ? ' about the last turn' : ''}…`;
    const now = new Set(s.rows.flat());
    app.innerHTML = `<div class="table"><header class="top"><h1>Jasmine & Jacaranda</h1><span class="dot" id="net"></span><button class="link" data-act="rules">How to play</button><button class="link" data-act="leave">Leave</button></header>
      <div class="status ${cls}" aria-live="polite">${head}<small>${lastMove()}</small>${s.phase === 'over' ? '<button class="main" data-act="again" style="margin-top:8px">Play again</button>' : ''}</div>
      ${person(1 - seat)}
      <div class="birds">${s.birds.map((id) => { const b = G.BIRDS[id]; return `<div class="visitor" aria-label="${b.name}: 3 points">${Art.bird(id)}<div><b>${b.name}, 3 points</b><div class="need">${b.need.map((n, c) => n ? Art.chip(c, n) : '').join('')}</div></div></div>`; }).join('')}</div>
      <div class="board">${[2, 1, 0].map((t) => `<div class="line">${s.decks[t].length ? `<div class="slot"><button class="stamp back" data-act="deck" data-id="${t}" data-key="d${t}" aria-label="Face-down pile ${t + 1}, ${s.decks[t].length} left"><span class="face"><b>${t + 1}</b><span>${s.decks[t].length} left</span></span></button></div>` : '<div class="empty"></div>'}
        ${s.rows[t].map((id) => id === null ? '<div class="empty"></div>' : `<div class="slot ${play && G.payment(me, id) ? 'can' : ''} ${shown.size && !shown.has(id) ? 'new' : ''}">${stamp(id)}</div>`).join('')}</div>`).join('')}</div>
      <div class="bank" aria-label="Flower piles">${s.bank.map((n, c) => `<button class="pile ${n ? '' : 'none'} ${picked.includes(c) ? 'on' : ''}" data-act="pick" data-id="${c}" data-key="p${c}" ${c === 5 || !play ? 'disabled' : ''} aria-label="${G.NAMES[c]}, ${n} left" title="${G.NAMES[c]}">${Art.flower(c)}<span class="count">${n}</span></button>`).join('')}</div>
      ${person(seat)}</div>`;
    shown = now;
    netState();
    if (focus) { const el = app.querySelector(`[data-key="${focus}"]`); if (el) el.focus({ preventScroll: true }); }
    $('notes').hidden = solo;
    actionBar();
  }
  function netState() {
    const el = $('net'); if (!el) return;
    el.textContent = solo ? '' : !online ? 'Reconnecting…' : room.isKept() ? '' : 'Saving…';
    el.hidden = !el.textContent;
  }
  function actionBar() {
    const s = game(); let h = '';
    if (myTurn()) {
      const p = s.players[seat];
      if (s.phase === 'play' && picked.length) {
        h = `<span class="picked">${picked.map((c) => Art.flower(c)).join('')}</span><button class="main" data-act="take" ${G.takeProblem(s, picked) ? 'disabled' : ''}>Take flowers</button><button class="link" data-act="clear">Clear</button>`;
      } else if (s.phase === 'play' && !G.canMove(s)) h = '<span>You have no possible move.</span><button data-act="pass">Pass</button>';
      else if (s.phase === 'return') {
        const left = G.sum(p.tokens) - G.HAND - G.sum(giving);
        h = `<span>${left ? `Choose ${left} to return` : 'Ready'}</span><span class="picked">${p.tokens.map((n, c) => n ? `<button class="give" data-act="give" data-id="${c}" aria-label="Return ${G.NAMES[c]}, you hold ${n}">${Art.flower(c)}${giving[c] ? `<i>${giving[c]}</i>` : ''}</button>` : '').join('')}</span><button class="main" data-act="return" ${left ? 'disabled' : ''}>Return</button><button class="link" data-act="ungive">Clear</button>`;
      } else if (s.phase === 'bird') h = G.waitingBirds(s, p).map((id) => `<button data-act="bird" data-id="${id}">${G.BIRDS[id].name}</button>`).join('');
    }
    bar.innerHTML = h; bar.className = h ? 'show' : '';
  }
  function render() {
    if (!code && !solo) return home(false);
    if (solo) return table();
    if (!doc) return waiting();
    if (seat === null) return doc.players.length < 2 ? home(true) : claim();
    return game() ? table() : lobby();
  }

  // ---------- dialogs ----------
  function openCard(id) {
    const s = game(), p = s.players[seat], k = G.CARDS[id], mine = p.saved.includes(id), pay = G.payment(p, id), play = myTurn() && s.phase === 'play';
    const miss = G.shortfall(p, id), chips = (a) => a.map((n, c) => n ? Art.chip(c, n) : '').join('');
    sheet.innerHTML = `<div class="detail"><div class="slot">${stamp(id, '')}</div><div><h2>${G.NAMES[k.color]} stamp</h2><p>${k.pts ? `${k.pts} points. ` : ''}Makes every later stamp 1 ${flowerName(k.color)} cheaper.</p>
      ${pay ? (G.sum(pay) ? `<p>You pay</p><div class="pay">${chips(pay)}</div>` : '<p>Free for you: your stamps cover the cost.</p>') : `<p>You still need</p><div class="pay">${chips(miss)}</div>${p.tokens[5] ? `<p>Your ${p.tokens[5]} rain can replace any of these.</p>` : ''}`}
      <div class="acts"><button class="main" data-act="buy" data-id="${id}" ${play && pay ? '' : 'disabled'}>Buy stamp</button>
      ${mine ? '' : `<button data-act="save" data-id="${id}" ${play && p.saved.length < G.MAX_SAVED ? '' : 'disabled'}>${p.saved.length >= G.MAX_SAVED ? 'You already saved 3' : `Save for later${s.bank[5] ? ', take 1 rain' : ''}`}</button>`}<button class="link" data-act="close">Close</button></div></div></div>`;
    sheet.showModal();
  }
  function openDeck(t) {
    const s = game(), p = s.players[seat], ok = myTurn() && s.phase === 'play' && p.saved.length < G.MAX_SAVED;
    sheet.innerHTML = `<div class="rules"><h2>Face-down pile ${t + 1}</h2><p>Save the top stamp without seeing it first. Only you will see it.</p><div class="row" style="margin-top:14px"><button class="main" data-act="blind" data-id="${t}" ${ok ? '' : 'disabled'}>Save top stamp${s.bank[5] ? ', take 1 rain' : ''}</button><button class="link" data-act="close">Close</button></div></div>`;
    sheet.showModal();
  }
  function rules() {
    sheet.innerHTML = `<div class="rules"><h2>On your turn, do one thing</h2><ul><li>Take 3 different flowers.</li><li>Take 2 of the same flower, if that pile has 4 or more.</li><li>Buy a stamp. Tap it to see the price.</li><li>Save a stamp for later and take 1 rain. You can hold 3 saved stamps.</li></ul>
      <h2>Good to know</h2><ul><li>Each stamp you own makes later stamps 1 flower cheaper, in the colour at its top right.</li><li>Rain replaces any flower.</li><li>In each player's panel, the top row counts stamps and the lower row counts flowers.</li><li>You can hold 10 flowers and rain in total. Return the extra ones.</li><li>A bird visits when your stamps, not your flowers, match its needs. It gives 3 points. One bird can visit per turn.</li><li>When someone reaches 15 points, finish the round so both had the same number of turns. The higher score wins. If it is a tie, fewer stamps wins.</li><li>A violet edge marks each stamp you can buy now.</li></ul><button class="main" data-act="close">Close</button></div>`;
    sheet.showModal();
  }

  // ---------- playing ----------
  function chime() {
    try {
      const a = chime.ctx || (chime.ctx = new AudioContext());
      [660, 880].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.13; o.frequency.value = f; g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.4); });
    } catch { /* no sound allowed yet */ }
  }
  function changed() {
    if (sheet.open && game()) sheet.close();
    picked = []; giving = [0, 0, 0, 0, 0, 0];
    render();
    const mine = !!myTurn();
    if (mine && !wasMine) chime();
    wasMine = mine;
    document.title = (mine ? 'Your turn: ' : '') + 'Jasmine & Jacaranda';
  }
  function move(a) {
    let next;
    try { next = G.apply(game(), seat, a); } catch (e) { toast(e.message); return; }
    doc = { ...doc, game: next };
    if (solo) { store.set('practice', doc); changed(); computer(); } else { doc = room.set(doc); store.set('doc:' + code, doc); changed(); }
  }
  function computer() {
    const mark = epoch;
    if (solo && game().phase !== 'over' && game().turn === 1) setTimeout(() => {
      if (!solo || mark !== epoch || game().turn !== 1 || game().phase === 'over') return;
      doc = { ...doc, game: G.apply(game(), 1, G.bot(game())) }; store.set('practice', doc); changed(); computer();
    }, 900);
  }
  function practice() {
    leaveRoom(); solo = true; seat = 0;
    doc = store.get('practice') || { game: G.newGame([{ id: myId, name: store.get('name') || 'You' }, { id: 'computer', name: 'Postmaster' }]) };
    changed(); computer();
  }
  function findSeat() {
    const claimed = store.get('seat:' + code), i = doc.players.findIndex((p) => p.id === myId);
    seat = i >= 0 ? i : claimed !== null && doc.players.length === 2 ? claimed : null;
  }
  function enter(c) {
    leaveRoom(); code = c; waited = false;
    const saved = store.get('doc:' + c), mark = epoch;
    room = new Net.Room(c, {
      onDoc(d) { if (mark !== epoch) return; doc = d; store.set('doc:' + c, d); findSeat(); if (seat !== null) store.set('last', c); if (!(seat === null && $('start'))) changed(); else if (d.players.length > 1) render(); },
      onEvent(m) {
        if (mark !== epoch) return;
        if (m.from !== undefined && m.from !== seat) { const away = Date.now() - peerSeen > 45000; peerSeen = Date.now(); if (away && game()) table(); }
        if (m.t === 'note' && typeof m.text === 'string' && doc && doc.players[m.from]) { addNote(doc.players[m.from].name, m.text.slice(0, 200)); chime(); }
      },
      onKept() { if (mark !== epoch || seat === null) return; if (game()) netState(); else render(); },
      onStatus(up) { if (mark !== epoch) return; online = up; if (seat !== null && doc) render(); if (up) here(); },
    });
    if (saved) { room.doc = doc = saved; findSeat(); }
    setTimeout(() => { if (mark === epoch && !doc) { waited = true; render(); } }, 8000);
    changed();
  }
  function here() { if (room && seat !== null) room.event({ t: 'here', from: seat, v: doc ? doc.v : 0 }); }
  setInterval(() => { here(); if (!solo && game() && peerSeen && Date.now() - peerSeen > 45000) { peerSeen = 0; table(); } }, 15000);
  function leaveRoom() { epoch++; if (room) room.stop(); room = null; code = null; doc = null; seat = null; solo = false; online = false; peerSeen = 0; notes = []; $('log').innerHTML = ''; shown = new Set(); wasMine = false; }
  function addNote(name, text) { notes.push([name, text]); notes = notes.slice(-60); $('log').innerHTML = notes.map(([n, t]) => `<div><b>${esc(n)}:</b> ${esc(t)}</div>`).join(''); $('log').scrollTop = 1e6; }

  const act = {
    card: (id) => openCard(id), deck: openDeck, rules, close: () => sheet.close(),
    pick(c) {
      const s = game(), n = picked.filter((x) => x === c).length;
      if (picked.length === 1 && n === 1 && s.bank[c] >= 4) picked = [c, c];
      else if (n) picked = picked.filter((x) => x !== c);
      else if (!s.bank[c]) return toast('That pile is empty.');
      else if (picked.length === 2 && picked[0] === picked[1]) picked = [c];
      else if (picked.length < 3) picked = [...picked, c];
      else return toast('You can take 3 at most.');
      table();
    },
    clear() { picked = []; table(); }, take: () => move({ t: 'take', c: picked }), pass: () => move({ t: 'pass' }),
    give(c) { const p = game().players[seat]; if (G.sum(p.tokens) - G.HAND > G.sum(giving) && giving[c] < p.tokens[c]) giving[c]++; actionBar(); },
    ungive() { giving = [0, 0, 0, 0, 0, 0]; actionBar(); }, return: () => move({ t: 'return', n: giving }),
    bird: (id) => move({ t: 'bird', id }), buy: (id) => move({ t: 'buy', id }), save: (id) => move({ t: 'save', id }), blind: (tier) => move({ t: 'save', tier }),
    practice() { if ($('name').value.trim()) store.set('name', $('name').value.trim()); practice(); },
    resume() { history.pushState(null, '', '#' + store.get('last')); enter(store.get('last')); },
    leave() { leaveRoom(); history.pushState(null, '', location.href.split('#')[0]); document.title = 'Jasmine & Jacaranda'; home(false); },
    claim(i) { seat = i; store.set('seat:' + code, i); store.set('last', code); changed(); here(); },
    again() {
      const s = game(), g = G.newGame(s.players, 1 - s.first);
      doc = { ...doc, game: g }; shown = new Set();
      if (solo) { store.set('practice', doc); changed(); computer(); } else { doc = room.set(doc); store.set('doc:' + code, doc); changed(); }
    },
    async copy() { try { await navigator.clipboard.writeText(link()); toast('Link copied'); } catch { toast('Select the link and copy it.'); } },
    share() { navigator.share({ title: 'Jasmine & Jacaranda', text: 'Play with me:', url: link() }).catch(() => {}); },
  };
  document.addEventListener('click', (e) => {
    if (e.target === sheet) return sheet.close();
    const el = e.target.closest('[data-act]');
    if (el && !el.disabled) act[el.dataset.act](el.dataset.id === undefined ? undefined : +el.dataset.id);
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'noteform') {
      const t = $('note').value.trim(); if (!t || !room || seat === null) return;
      room.event({ t: 'note', from: seat, text: t }); addNote('You', t); $('note').value = ''; return;
    }
    const name = $('name').value.trim(); if (!name) return;
    store.set('name', name);
    const me = { id: myId, name };
    if (!code) { const c = Net.newCode(); history.pushState(null, '', '#' + c); enter(c); doc = room.set({ players: [me] }); }
    else if (doc.players.length < 2) { const players = [doc.players[0], me]; doc = room.set({ players, game: G.newGame(players, Math.random() < 0.5 ? 0 : 1) }); }
    findSeat(); store.set('doc:' + code, doc); store.set('last', code); changed(); here();
  });
  const route = () => { const c = location.hash.slice(1); if (/^[\w-]{22}$/.test(c)) { if (c !== code) enter(c); } else { leaveRoom(); home(false); } };
  addEventListener('hashchange', route); addEventListener('popstate', route);
  let hidden = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hidden = Date.now(); else if (room && Date.now() - hidden > 20000) room.wake(); });

  document.body.insertAdjacentHTML('afterbegin', Art.defs);
  route();
})();
