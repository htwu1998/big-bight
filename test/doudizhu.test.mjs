// The rules of Dou Dizhu, run without the picture: what a set of cards is, what beats what, and whole hands between guests
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
const g = vm.runInContext(read('81o2-ddrules.js') + '\n;({ddV,ddKinds,ddBeats,ddRead,ddMoves,ddNew,ddBid,ddBidThink,ddPlay,ddThink,ddMult,ddCost,ddCnt})', vm.createContext({ console }));
const R = '23456789TJQKA', S = 'shcd';
const cards = t => t.split(' ').map(t => t === 'jo' ? 52 : t === 'JO' ? 53 : R.indexOf(t[0]) + 13 * S.indexOf(t[1]));
const is = t => { const k = g.ddKinds(cards(t))[0]; return k ? [k.t, k.v] : null; };
const eq = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);

test('sets are read for what they are', () => {
  eq(is('3s'), ['1', 0]); eq(is('2s'), ['1', 12]); eq(is('JO'), ['1', 14]);
  eq(is('9s 9h'), ['2', 6]); eq(is('jo JO'), ['rocket', 14]); eq(is('9s jo'), null);
  eq(is('9s 9h 9d 3c'), ['31', 6]); eq(is('9s 9h 9d 3c 3d'), ['32', 6]); eq(is('9s 9h 9d 3c 4d'), null);
  eq(is('9s 9h 9d 9c'), ['bomb', 6]);
  eq(is('3s 4h 5d 6c 7s'), ['5', 4]); eq(is('Ts Jh Qd Kc As'), ['5', 11]); eq(is('Js Qh Kd Ac 2s'), null); eq(is('3s 4h 5d 6c'), null);
  eq(is('3s 3h 4s 4h 5s 5h'), ['22', 2]); eq(is('3s 3h 4s 4h'), null); eq(is('Ks Kh As Ah 2s 2h'), null);
  eq(is('3s 3h 3d 4s 4h 4d'), ['33', 1]); eq(is('As Ah Ad 2s 2h 2d'), null);
  eq(is('3s 3h 3d 4s 4h 4d 7s 9s'), ['331', 1]); eq(is('3s 3h 3d 4s 4h 4d 7s 7h 9s 9h'), ['332', 1]); eq(is('3s 3h 3d 4s 4h 4d 7s 7h 9s Th'), null);
  eq(is('3s 3h 3d 4s 4h 4d 5s 5h 5d 7s 7h 7d'), ['331', 2]);
  eq(is('8s 8h 8d 8c 3s 4s'), ['411', 5]); eq(is('8s 8h 8d 8c 3s 3h 4s 4h'), ['422', 5]);
});
test('higher beats lower, bombs beat sets, the rocket beats all', () => {
  const b = (a, c) => g.ddBeats(g.ddKinds(cards(a))[0], g.ddKinds(cards(c))[0]);
  assert.ok(b('2s', 'As')); assert.ok(!b('3s', '3h')); assert.ok(!b('4s 4h', '3s'));
  assert.ok(b('4s 5h 6d 7c 8s', '3s 4h 5d 6c 7s')); assert.ok(!b('4s 5h 6d 7c 8s 9s', '3s 4h 5d 6c 7s'));
  assert.ok(b('3s 3h 3d 3c', '2s 2h')); assert.ok(b('4s 4h 4d 4c', '3s 3h 3d 3c')); assert.ok(b('jo JO', '2s 2h 2d 2c')); assert.ok(!b('8s 8h 8d 8c 3s 4s', '3s 3h 3d 3c'));
});
test('every suggested play is allowed, and beats what it has to', () => {
  for (let seed = 1; seed < 40; seed++) { const G = g.ddNew(seed * 977); for (const last of [null, ...['5s', '4s 4h', '3s 3h 3d 4c', '3s 4h 5d 6c 7s'].map(t => g.ddKinds(cards(t))[0])]) for (const m of g.ddMoves(G.h[0], last)) { assert.ok(m.c.every(c => G.h[0].includes(c))); assert.equal(new Set(m.c).size, m.c.length); assert.ok(g.ddRead(m.c, last)); } }
});
test('whole hands between guests come to an end, and both sides win some', () => {
  let lord = 0, n = 0, none = 0, slow = 0, mult = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const G = g.ddNew(seed * 7919); let r = false; while (r === false) r = g.ddBid(G, g.ddBidThink(G, G.turn)); if (r === null) { none++; continue; }
    assert.equal(G.h[G.lord].length, 20); assert.equal(new Set(G.h.flat()).size, 54);
    let q = 0; for (; q < 300 && !G.end; q++) { const t = Date.now(), C = g.ddThink(G); slow = Math.max(slow, Date.now() - t); assert.ok(g.ddPlay(G, C), 'a guest played what is not allowed'); }
    assert.ok(G.end, 'a hand without an end'); assert.equal(G.h[G.win].length, 0); n++; lord += G.lw; mult = Math.max(mult, g.ddMult(G));
  }
  console.log({ n, none, lord: +(lord / n).toFixed(2), slow, mult });
  assert.ok(n > 200); assert.ok(lord / n > .3 && lord / n < .7, 'one side wins nearly always'); assert.ok(slow < 400);
});
