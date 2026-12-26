// Bay Runner, the board machine by the casino stairs, played without the picture: the ring of stops, the skipper, the money, and what comes back over time
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
const g = vm.runInContext(src('84f-fivereel.js').split('// ── the picture')[0] + '\n' + src('84f2-bayrules.js') + '\n;({BRT,BRC,BRW,BRV,brLand,brRun,brSpin,brRtp,f5Win})', vm.createContext({ console }));
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

test('28 stops with a corner every seven, and the wheel adds up', () => {
  assert.equal(g.BRT.length, 28); assert.equal([0, 7, 14, 21].map(i => g.BRT[i][1]).join(), 'home,fog,moor,rip');
  assert.ok(Math.abs(g.BRW.reduce((n, w) => n + w[2], 0) - 1) < 1e-9); assert.ok(g.brLand(10, 1, 0) > g.brLand(10, 0, 0) && g.brLand(10, 1, 5) > g.brLand(10, 1, 4));
});
test('a run adds up: what is covered, the bags, the way round and the money', () => {
  const r = seeded(7);
  for (let n = 0; n < 3000; n++) {
    const R = g.brRun([n & 1, n >> 1 & 1, n >> 2 & 1], r); let p = 0, sum = 0, size = 2;
    assert.equal(R.own.reduce((a, b) => a + b, 0), n >> 1 & 1 ? g.BRC.own2 : g.BRC.own);
    for (const s of R.S) {
      assert.equal(s.from, p); assert.equal(s.size, size); assert.ok(s.x + s.size <= 5 && s.y + s.size <= 5 && s.d >= 1 && s.d <= 6);
      let take = 0, bag = 0; for (let a = 0; a < s.size; a++) for (let b = 0; b < s.size; b++) { const c = s.g[(s.y + b) * 5 + s.x + a]; take += g.BRV[c]; if (c === 10) bag++; }
      assert.equal(s.take, take); assert.equal(s.bag, bag); assert.equal(s.q, (p + s.d) % 28); assert.equal(s.end, g.BRT[s.q][1] === 'rip' ? 0 : s.q);
      assert.equal(s.win, take + (s.top || 0) + s.E.reduce((a, e) => a + (e[0] === 'bags' ? 0 : e[1]), 0)); p = s.end; size = s.size2; sum += s.win;
    }
    assert.equal(R.sum, sum); assert.equal(R.S.at(-1).left, 0); assert.ok(R.S.length >= R.n);
  }
});
test('a spin pays its lines, its run and its free games, and nothing else', () => {
  const r = seeded(3); let m = 0, runs = 0, free = 0;
  for (let n = 0; n < 20000; n++) { const o = g.brSpin(m, r); m = o.m; assert.ok(m >= 0 && m < g.BRC.fill); if (o.run) runs++; if (o.free) { free++; assert.equal(o.free.length, g.BRC.free); } assert.equal(o.units, g.f5Win(o.g, 10, 1).sum + (o.run ? o.run.sum : 0) + (o.free ? o.free.reduce((a, q) => a + q.sum, 0) : 0)); if (o.run) o.tr.forEach((v, i) => v && assert.ok(o.coin[i] >= 0)); }
  assert.ok(runs > 400 && runs < 740 && free > 120); 
});
test('between 93 and 97 of 100 come back', () => { const r = g.brRtp(150000, seeded(11)); console.log(r); assert.ok(r.rtp > .93 && r.rtp < .97); });
