// The mahjong rules, run without the table: friends' phones each play the same game from the same seed, so it has to come out the same every time
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const c = vm.createContext({clamp: (v, a, b) => Math.max(a, Math.min(b, v))});
vm.runInContext(fs.readFileSync(new URL('../src/game/81o-mjrules.js', import.meta.url), 'utf8') + ';globalThis.X={mjNew,mjPlay,mjThink,mjFar,mjWaits}', c);
const {mjNew, mjPlay, mjThink, mjFar, mjWaits} = c.X;
const hand = s => { const c = Array(27).fill(0); for (const [u, d] of Object.entries(s)) for (const x of d) c['wbd'.indexOf(u) * 9 + (+x - 1)]++; return c; };

test('hands', () => {
  assert.equal(mjFar(hand({w: '123456789', b: '11122'}), 0), -1);
  assert.equal(mjFar(hand({w: '11223344', b: '556677'}), 0), -1, 'seven pairs');
  assert.equal(mjFar(hand({w: '123456', b: '11122'}), 1), -1, 'one set on the table');
  assert.deepEqual([...mjWaits(hand({w: '1112345678999'}), 0, 2)], [0, 1, 2, 3, 4, 5, 6, 7, 8], 'nine gates');
  assert.deepEqual([...mjWaits(hand({w: '1112345678999'}), 0, 0)], [], 'never with the suit you gave up');
});

test('whole games: no tile lost, money adds up, two phones agree', async () => {
  for (let s = 1; s <= 60; s++) {
    const run = async () => { const G = mjNew(s * 977), log = []; await mjPlay(G, async (...a) => { const v = mjThink(G, ...a); log.push(v); return v; }, async () => {}); return [G, log]; };
    const [G, a] = await run(), [H, b] = await run();
    assert.equal(a.join(), b.join()); assert.equal(G.d.join(), H.d.join());
    assert.equal(G.d.reduce((x, y) => x + y, 0), 0);
    const T = new Set([...G.hand.flat(), ...G.river.flat(), ...G.meld.flat().flatMap(m => [...m.T]), ...G.won.filter(Boolean).map(w => w.t), ...G.W.slice(G.wi)]);
    assert.equal(T.size, 108, `game ${s}`);
  }
});
