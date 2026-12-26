// Dragon Tide, the pearl machines of the casino deck, played without the picture: pearls that stay, the dragon that walks, the money, and what comes back over time
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
const g = vm.runInContext(src('84f-fivereel.js').split('// ── the picture')[0] + '\n' + src('84j-dragonrules.js') + '\n;({DTC,DTV,dtPearl,dtLine,dtWin,dtHold,dtFree,dtSpin,dtRtp})', vm.createContext({ console }));
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

test('what is written on the pearls adds up, and a pearl or a gong ends a line', () => {
  assert.ok(Math.abs(g.DTV.reduce((n, v) => n + v[2], 0) - 1) < 1e-9);
  assert.equal(g.dtLine([3, 3, 3, 10, 3]).n, 3); assert.equal(g.dtLine([3, 11, 3, 3, 3]).pay, 0); assert.equal(g.dtLine([0, 3, 0, 3, 3]).n, 5); assert.equal(g.dtLine([10, 3, 3, 3, 3]).pay, 0);
});
test('held pearls never move, a new one brings back three spins, and the sum is what they say', () => {
  const r = seeded(5); let grands = 0; const old = g.DTC.more;
  for (let n = 0; n < 6000; n++) {
    g.DTC.more = n % 3 ? old : .4; const v = Array(15).fill(-1); for (let i = 0; i < 6 + n % 4; i++) v[(i * 4 + n) % 15] = i % 10;
    const H = g.dtHold(v, r), now = [...v]; let left = 3;
    for (const s of H.S) { assert.ok(left > 0); for (const [c, x] of s.n) { assert.equal(now[c], -1); now[c] = x; } left = s.n.length ? 3 : left - 1; assert.equal(s.left, left); }
    assert.equal(now.join(), H.v.join()); assert.ok(left === 0 || H.grand); assert.equal(H.grand, !now.includes(-1)); if (H.grand) grands++;
    assert.equal(H.sum, now.reduce((a, c) => a + (c < 0 ? 0 : g.dtPearl(c)), 0) + (H.grand ? g.DTC.grand : 0));
  }
  g.DTC.more = old; assert.ok(grands > 100);
});
test('a spin pays its lines, its pearls and its free games, and nothing else', () => {
  const r = seeded(9); let hold = 0, free = 0;
  for (let n = 0; n < 60000; n++) {
    const o = g.dtSpin(r), k = o.v.filter(v => v >= 0).length; assert.equal(!!o.hold, k >= 6); assert.equal(k, o.g.flat().filter(c => c === 10).length);
    assert.equal(!!o.free, [1, 2, 3].every(x => o.g[x].includes(11))); if (o.hold) hold++; if (o.free) { free++; o.free.forEach((f, i) => { assert.equal(f.at, 4 - i); assert.ok(f.g[f.at].every(c => c === 0)); }); }
    assert.equal(o.units, g.dtWin(o.g).sum + (o.hold ? o.hold.sum : 0) + (o.free ? o.free.reduce((a, q) => a + q.sum, 0) : 0));
  }
  const R = g.dtRtp(); assert.ok(Math.abs(hold / 60000 * R.hit - 1) < .12, 'holds as often as worked out'); assert.ok(Math.abs(free / 60000 * R.gongs - 1) < .16, 'free games as often as worked out');
});
test('between 93 and 97 of 100 come back, and playing agrees with the sum', () => {
  const R = g.dtRtp(); console.log(R); assert.ok(R.rtp > .93 && R.rtp < .97);
  const r = seeded(21), N = 250000, want = (R.rtp - 1 / R.grand * g.DTC.grand / g.DTC.cost); let s = 0; for (let n = 0; n < N; n++) { const o = g.dtSpin(r); s += o.units - (o.hold?.grand ? g.DTC.grand : 0); }
  assert.ok(Math.abs(s / N / g.DTC.cost - want) < .04, `${s / N / g.DTC.cost} against ${want}`);
});
