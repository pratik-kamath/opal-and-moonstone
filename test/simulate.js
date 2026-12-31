const test = require('node:test'), assert = require('node:assert');
const G = require('../js/engine.js');
const fresh = () => G.newGame([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]);
module.exports = () => test('500 computer games: always legal, nothing lost, they end', () => {
  const wins = [0, 0, 0]; let turns = 0;
  for (let g = 0; g < 500; g++) {
    let s = fresh(), guard = 0;
    while (s.phase !== 'over') {
      s = G.apply(s, s.turn, G.bot(s));
      assert.ok(++guard < 600, 'game did not end');
      for (let c = 0; c < 6; c++) assert.equal(s.bank[c] + s.players[0].tokens[c] + s.players[1].tokens[c], c === 5 ? 5 : 4);
      const ids = [...s.decks.flat(), ...s.rows.flat().filter((x) => x !== null), ...s.players.flatMap((p) => [...p.cards, ...p.saved])];
      assert.equal(new Set(ids).size, 90); assert.equal(ids.length, 90);
    }
    wins[s.winner === 'tie' ? 2 : s.winner]++; turns += s.moves / 2;
  }
  console.log('wins first/second/tie', wins, 'average rounds', (turns / 500).toFixed(1));
});
