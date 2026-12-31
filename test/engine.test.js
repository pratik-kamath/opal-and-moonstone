const test = require('node:test'), assert = require('node:assert');
const G = require('../js/engine.js');
const fresh = () => G.newGame([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]);

test('setup for two players', () => {
  assert.deepEqual([0, 1, 2].map((t) => G.CARDS.filter((c) => c.tier === t).length), [40, 30, 20]);
  const s = fresh();
  assert.deepEqual(s.bank, [4, 4, 4, 4, 4, 5]);
  assert.equal(s.birds.length, 3);
  assert.ok(s.rows.every((r) => r.length === 4));
});
test('taking flowers', () => {
  const s = fresh();
  assert.deepEqual(G.apply(s, 0, { t: 'take', c: [0, 1, 2] }).bank, [3, 3, 3, 4, 4, 5]);
  assert.equal(G.apply(s, 0, { t: 'take', c: [3, 3] }).players[0].tokens[3], 2);
  for (const c of [[0], [0, 1], [0, 0, 1], [0, 1, 2, 3], [5, 0, 1], []]) assert.throws(() => G.apply(s, 0, { t: 'take', c }));
  s.bank[3] = 3; assert.throws(() => G.apply(s, 0, { t: 'take', c: [3, 3] }));
  s.bank = [1, 0, 0, 1, 0, 5]; G.apply(s, 0, { t: 'take', c: [0, 3] });
  assert.throws(() => G.apply(s, 1, { t: 'take', c: [0, 3] }), /not your turn/);
  assert.throws(() => G.apply(s, 0, { t: 'pass' }));
});
test('saving gives rain, with a limit of three', () => {
  let s = fresh(); const id = s.rows[2][0], next = s.decks[2][0];
  s = G.apply(s, 0, { t: 'save', id });
  assert.deepEqual([s.players[0].saved, s.players[0].tokens[5], s.rows[2][0]], [[id], 1, next]);
  s.turn = 0; s = G.apply(s, 0, { t: 'save', tier: 0 }); s.turn = 0; s.bank[5] = 0;
  s = G.apply(s, 0, { t: 'save', tier: 1 }); assert.equal(s.players[0].tokens[5], 2);
  s.turn = 0; assert.throws(() => G.apply(s, 0, { t: 'save', tier: 1 }));
});
test('buying uses stamps, then flowers, then rain', () => {
  const s = fresh(), k = G.CARDS.find((c) => c.cost.join() === '0,2,1,0,1');
  s.rows[0][0] = k.id; s.decks[0] = s.decks[0].filter((x) => x !== k.id);
  const helper = G.CARDS.find((c) => c.color === 1);
  s.players[0].cards = [helper.id]; s.players[0].tokens = [0, 1, 0, 0, 1, 1];
  const n = G.apply(s, 0, { t: 'buy', id: k.id });
  assert.deepEqual(n.players[0].tokens, [0, 0, 0, 0, 0, 0]);
  s.players[0].tokens[5] = 0; assert.throws(() => G.apply(s, 0, { t: 'buy', id: k.id }));
});
test('more than ten must be returned', () => {
  let s = fresh(); s.players[0].tokens = [2, 2, 2, 2, 1, 0];
  s = G.apply(s, 0, { t: 'take', c: [0, 1, 2] });
  assert.equal(s.phase, 'return'); assert.equal(s.turn, 0);
  assert.throws(() => G.apply(s, 0, { t: 'return', n: [1, 0, 0, 0, 0, 0] }));
  s = G.apply(s, 0, { t: 'return', n: [1, 1, 0, 0, 0, 0] });
  assert.equal(G.sum(s.players[0].tokens), 10); assert.equal(s.turn, 1);
});
test('one bird per turn, chosen by the player', () => {
  let s = fresh(); s.birds = [0, 1, 2];
  s.players[0].cards = [0, 1, 2, 3, 4].flatMap((c) => G.CARDS.filter((k) => k.color === c && !k.pts).slice(0, 3).map((k) => k.id));
  s = G.apply(s, 0, { t: 'take', c: [0, 1, 2] }); assert.equal(s.phase, 'bird');
  s = G.apply(s, 0, { t: 'bird', id: 1 }); assert.deepEqual(s.players[0].birds, [1]); assert.equal(s.turn, 1);
});
test('the round is finished before the game ends; fewer stamps wins a tie', () => {
  const five = G.CARDS.filter((c) => c.pts === 5).slice(0, 3).map((c) => c.id), s = fresh();
  s.birds = []; s.players[0].cards = five;
  let n = G.apply(s, 0, { t: 'take', c: [0, 1, 2] }); assert.equal(n.phase, 'play'); assert.ok(n.final);
  n.players[1].cards = G.CARDS.filter((c) => c.pts === 3).slice(0, 5).map((c) => c.id);
  n = G.apply(n, 1, { t: 'take', c: [0, 1, 2] });
  assert.deepEqual([n.phase, n.winner], ['over', 0]);
});
