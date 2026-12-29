// The bonus rounds of the eight line machines, run without the picture: how often they come and what comes back over time
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const rd = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
const g = vm.runInContext(rd('79y1-slots.js').split('const SLN=')[0] + rd('84f-fivereel.js').split('// ── the picture')[0] + rd('84f3-bonus.js').split('// ── the picture')[0] + '\n;({bnRtp,bnSpin,bnRound,BNS,f5Line,f5Win})', vm.createContext({ console }));

test('between 93 and 98 of 100 come back on each machine, the bonus round included', () => {
  for (let th = 0; th < 8; th++) { const r = g.bnRtp(th, 60000); console.log(th, Object.entries(r).map(([k, v]) => k + ' ' + v.toFixed(3)).join(', ')); assert.ok(r.rtp > .93 && r.rtp < .985, th + ': ' + r.rtp); }
});
test('a spin pays its lines and its round, and nothing else', () => {
  for (let th = 0; th < 8; th++) { let n = 0; for (let i = 0; i < 6000; i++) { const s = g.bnSpin(th, 10, 1, 10); assert.ok(Math.abs(s.pay - s.base - (s.q ? s.q.sum : 0)) < 1e-9); if (s.q) { n++; if (s.q.k === 'free') assert.ok(Math.abs(s.q.sum - s.q.S.reduce((a, q) => a + q.sum, 0)) < 1e-9); } } assert.ok(n > 10, th + ' never has a round'); }
});
test('the BONUS picture ends a line', () => { assert.equal(g.f5Line([9, 9, g.BNS, 9, 9]).pay, 0); assert.equal(g.f5Line([0, g.BNS, g.BNS, 9, 9]).pay, 0); });
