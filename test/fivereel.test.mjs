// The five-reel machines of the casino deck, run without the picture: lines, the wild, and what comes back over time
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const g = vm.runInContext(fs.readFileSync(new URL('../src/game/84f-fivereel.js', import.meta.url), 'utf8').split('// ── the picture')[0] + '\n;({F5S,F5P,F5L,f5Pick,f5Line,f5Win,f5Rtp})', vm.createContext({ console }));
const L = t => { const r = g.f5Line(t.split(' ').map(n => g.F5S.findIndex(s => s[0] === n))); return [g.F5S[r.s][0], r.n, r.pay]; };

test('a line pays from the left, and the wild stands for the others', () => {
  assert.deepEqual(L('hook hook hook bar hook'), ['hook', 3, g.F5P.hook[0]]);
  assert.deepEqual(L('wild hook wild hook bar'), ['hook', 4, g.F5P.hook[1]]);
  assert.deepEqual(L('wild wild wild wild wild'), ['wild', 5, g.F5P.wild[2]]);
  assert.equal(L('bar hook hook hook hook')[2], 0); assert.equal(L('7 7 bar 7 7')[2], 0);
});
test('ten different lines, only the chosen ones pay', () => {
  assert.equal(new Set(g.F5L.map(String)).size, 10);
  const all = Array.from({ length: 5 }, () => [9, 9, 9]); assert.equal(g.f5Win(all, 1, 5).sum, g.F5P.hook[2] * 5); assert.equal(g.f5Win(all, 10, 5).w.length, 10);
});
test('the chances add up, and between 93 and 97 of 100 come back', () => {
  assert.ok(Math.abs(g.F5S.reduce((n, s) => n + s[1], 0) - 1) < 1e-9); const r = g.f5Rtp(); console.log(r); assert.ok(r.rtp > .93 && r.rtp < .97);
});
