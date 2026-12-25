// The rules of Guandan, run without the picture: what a set of cards is, what beats what, and whole matches between guests
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
const g = vm.runInContext(read('81o-mjrules.js') + '\n' + read('81o1-gdrules.js') + '\n;({gdKinds,gdBeats,gdRead,gdMoves,gdNew,gdPlay,gdThink,gdTrib,gdBack,gdBackBest,gdBackOk,gdUp,gdP,gdWild})', vm.createContext({ console }));

const R = '23456789TJQKA', S = 'shcd';
// "Th" is the ten of hearts, "Th'" the one from the second deck, "jo" and "JO" the jokers
const card = t => (t.endsWith("'") ? 54 : 0) + (t.startsWith('jo') ? 52 : t.startsWith('JO') ? 53 : R.indexOf(t[0]) + 13 * S.indexOf(t[1]));
const cards = t => t.split(' ').map(card);
const LV = R.indexOf('5');
const is = (t, L = LV) => { const k = g.gdKinds(cards(t), L)[0]; return k ? [k.t, k.v, k.B] : null; };
const eq = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);

test('sets are read for what they are', () => {
  eq(is('7s'), ['1', 5, 0]);
  eq(is('5s'), ['1', 13, 0]);
  eq(is("JO JO'"), ['2', 15, 0]);
  assert.equal(is('jo JO'), null);
  assert.equal(is('5h JO'), null);
  eq(is('7s 7d 7c 9s 9h'), ['32', 5, 0]);
  eq(is("7s 7d 7c jo jo'"), ['32', 5, 0]);
  assert.equal(is('7s 7d 7c jo JO'), null);
  eq(is('As 2h 3d 4c 5s'), ['5', 3, 0]);
  eq(is('Ts Jh Qd Kc As'), ['5', 12, 0]);
  assert.equal(is('Js Qh Kd Ac 2s'), null);
  eq(is('As Ah 2s 2h 3d 3c'), ['222', 1, 0]);
  eq(is('8s 8h 8d 9s 9h 9c'), ['33', 7, 0]);
  eq(is('7s 7h 7d 7c'), ['bomb', 5, 4]);
  eq(is('6s 7s 8s 9s Ts'), ['bomb', 8, 5.5]);
  eq(is("jo jo' JO JO'"), ['bomb', 0, 99]);
});
test('the level heart is wild, but never a joker', () => {
  eq(is('9s 5h'), ['2', 7, 0]);
  eq(is('9s 9d 9c 5h'), ['bomb', 7, 4]);
  eq(is('6s 7s 5h 9s Ts'), ['bomb', 8, 5.5]);
  eq(is('9s 9d Ks Kd 5h'), ['32', 11, 0]);
  eq(is("5h 5h'"), ['2', 13, 0]);
});
test('bombs beat in the right order', () => {
  const k = t => g.gdKinds(cards(t), LV)[0], up = ['Ks Kh Kd 9s 9d', '7s 7h 7d 7c', '9s 9h 9d 9c', "3s 3h 3d 3c 3s'", '6s 7s 8s 9s Ts', "3s 3h 3d 3c 3s' 3h'", "jo jo' JO JO'"].map(k);
  for (let i = 1; i < up.length; i++) { assert.ok(g.gdBeats(up[i], up[i - 1])); assert.ok(!g.gdBeats(up[i - 1], up[i])); }
  assert.ok(!g.gdBeats(k('Ks Kh Kd'), k('9s 9d')));
  assert.ok(g.gdBeats(k('5s'), k('As')) && !g.gdBeats(k('5s'), k('5d')));
});
test('every move that is offered is allowed, and guests finish whole matches', () => {
  let hands = 0, plays = 0, bombs = 0, ups = [0, 0, 0, 0];
  for (let m = 0; m < 12; m++) {
    const lv = [0, 0]; let team = 0, ord = null;
    for (let n = 0; n < 12; n++) {
      const L = lv[team], G = g.gdNew(m * 100 + n, L); hands++;
      if (ord) {
        const X = g.gdTrib(G, ord);
        if (X) for (const x of X) { const c = g.gdBackBest(G, x.to); assert.ok(g.gdBackOk(G, x.to).includes(c)); g.gdBack(G, x, c); }
      }
      eq(G.h.map(h => h.length), [27, 27, 27, 27]);
      assert.equal(new Set(G.h.flat()).size, 108);
      for (let i = 0; ; i++) {
        assert.ok(i < 600, 'the hand never ends');
        const s = G.turn, left = G.h[s].length;
        if (i % 9 === 0) for (const k of g.gdMoves(G.h[s], L, G.last)) {
          assert.equal(new Set(k.c).size, k.n); assert.equal(k.c.length, k.n);
          assert.ok(g.gdKinds(k.c, L).some(q => q.t === k.t && q.v === k.v && q.B === k.B), JSON.stringify([k, L, g.gdKinds(k.c, L)]));
        }
        const c = g.gdThink(G); if (!G.last) assert.ok(c, 'whoever leads has to play');
        const r = g.gdPlay(G, c); assert.ok(r); plays++; if (r.k?.B) bombs++;
        assert.equal(G.h[s].length, left - (c ? c.length : 0));
        if (r.end) break;
      }
      ord = G.ord; assert.equal(new Set(ord).size, 4);
      const u = g.gdUp(ord); assert.ok(u > 0); ups[u]++; team = ord[0] % 2; lv[team] = Math.min(12, lv[team] + u);
    }
  }
  console.log({ hands, plays: plays / hands, bombs: bombs / hands, ups });
});
