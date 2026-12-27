// Ice fishing without the picture: the drill, who lives where under the ice, the beat of the jig, the fight, and the months it is open
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert.ok(i >= 0 && j > i, 'not found: ' + a); return s.slice(i, j); };
const rules = cut(read('82r-iceplay.js'), '// ── the rules', '// ── sound'), bay = cut(read('82p-icebay.js'), 'const IBY=', 'const IBG=');
const box = vm.createContext({console, Math});
const cold = cut(read('82t-icecold.js'), 'const ICC=', '\nfunction icCold'), lines = read('82s-icelines.js').match(/const ilRate=[^\n]*/)[0].replace('const ilRate=(B,sl)=>{const W=icWho', 'const ilRate=(B,sl)=>{const W=icWho');
const g = vm.runInContext(['20-data.js', '22-tackle.js', '24-zh.js'].map(read).join('\n') + ';const ICF=["rainbow","kokanee","brown","mackinaw"];' + rules + bay + cut(read('95b-iceplace.js'), 'const ICM=', '\n') + ';' + cold.replace(/^/, '\nconst lerp2=0;') + '\n' + lines + '\n;({icWind,icSun,icChill,ICC,ilRate,SP,PLACES,ICF,icDrill,icWho,ICP,icBeat,icWait,icPull,icWeigh,ibD,ibE,ibI,ibOk,IBY,ICM,icOpen:m=>ICM.includes(m)})', box);
const dice = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

test('held down, the drill goes through in a few seconds and comes out again; let go, it stops where it is', () => {
  const q = {d: 0, v: 0, up: 0}, seen = []; let t = 0;
  while (t < 20 && !seen.includes('out')) { const e = g.icDrill(q, !seen.length, 1 / 60); t += 1 / 60; if (e) seen.push(e); }
  assert.deepEqual(seen, ['through', 'out']); assert.ok(t > 4 && t < 11, `took ${t.toFixed(1)} s`);
  const p = {d: 0, v: 0, up: 0}; for (let i = 0; i < 120; i++) g.icDrill(p, 1, 1 / 60); for (let i = 0; i < 90; i++) g.icDrill(p, 0, 1 / 60); const d = p.d; for (let i = 0; i < 600; i++) g.icDrill(p, 0, 1 / 60);
  assert.ok(d > .1 && d < .9 && p.d - d < .002 && !p.up, 'a drill nobody holds goes on by itself');
});
test('each of the four has its own depth, and all four are Tahoe’s', () => {
  const top = (z, B, s = 0) => { const w = g.icWho(z, B, s); return Object.keys(w).sort((a, b) => w[b] - w[a])[0]; };
  assert.equal(top(12, 30), 'rainbow'); assert.equal(top(60, 160), 'kokanee'); assert.equal(top(46, 48, .8), 'brown'); assert.equal(top(156, 160), 'mackinaw');
  for (const k of g.ICF) assert.ok(g.PLACES.tahoe.fish[k] > 0, k + ' is not in Lake Tahoe');
});
test('a lift in time wins the fish over, any other beat does not', () => {
  for (const k of g.ICF) {
    const play = beat => { const V = {k, P: g.ICP[k], ph: 0, warm: .36, n: 0}; let since = 0; for (let t = 0; t < 40; t += 1 / 60) { since += 1 / 60; const r = g.icWait(V, 1 / 60); if (r) return r; if (since >= beat) { since = 0; g.icBeat(V); } } return ''; };
    assert.equal(play(g.ICP[k]), 'take', k); assert.equal(play(g.ICP[k] * .4), 'gone', k + ' takes a jig that never rests'); assert.equal(play(99), 'gone', k + ' takes a jig that hangs still');
  }
});
test('letting go while it runs lands fish of every kind, holding on breaks the line on a good one', () => {
  const fight = (k, w, d, hold, R) => { const F = {k, w, d, max: d + 45, ten: .45, e: 1, run: .55, nx: 2.2, t: 0, v: 0}; let lag = 0, h = 0; for (let t = 0; t < 240; t += 1 / 30) { const want = hold(F); if (want !== h && (lag += 1 / 30) > .25) { h = want; lag = 0; } const e = g.icPull(F, h, 1 / 30, R); assert.ok([F.d, F.ten, F.e].every(Number.isFinite)); if (e) return [e, t]; } return ['long', 240]; };
  for (const [k, w, d] of [['rainbow', 1.2, 14], ['kokanee', 1, 60], ['brown', 4, 50], ['mackinaw', 5, 150], ['mackinaw', 18, 150]]) {
    const R = dice(w * 100), a = Array.from({length: 40}, () => fight(k, w, d, F => F.run > 0 ? 0 : 1, R)), up = a.filter(r => r[0] === 'up');
    assert.ok(up.length >= 35, `${k} ${w} lb: ${up.length} of 40`); const m = up.map(r => r[1]).sort((x, y) => x - y)[up.length >> 1]; assert.ok(m > 5 && m < 90, `${k} ${w} lb takes ${m.toFixed(0)} s`);
  }
  const R = dice(7), hard = Array.from({length: 30}, () => fight('mackinaw', 7, 120, () => 1, R)).filter(r => r[0] === 'snap').length; assert.ok(hard >= 26, `only ${hard} of 30 broke off`);
  const slack = Array.from({length: 30}, () => fight('brown', 3, 60, () => 0, R)).filter(r => r[0] === 'off').length; assert.ok(slack >= 26, `only ${slack} of 30 came off a slack line`);
});
test('tired arms wind slower, and pull less hard on the line', () => {
  const run = u => { const F = {k: 'mackinaw', w: 5, d: 100, max: 140, ten: .4, e: .5, run: 0, nx: 99, t: 0, v: 0, u}; for (let i = 0; i < 60; i++) g.icPull(F, 1, 1 / 30, () => .5); return F; };
  const a = run(0), b = run(1); assert.ok(100 - b.d < (100 - a.d) * .5 && b.d < 100, `${100 - a.d} and ${100 - b.d} feet in two seconds`); assert.ok(b.ten < a.ten);
});
test('the cold: a day outside wears you down in ten minutes or so, a gust more than a lull, the tent, tea and the sun bring it back', () => {
  let out = 100, t = 0; for (; t < 3600 && out > 30; t += .5) { const w = g.icWind(t), s = g.icSun(t); assert.ok(w > 0 && w <= 1.2 && s >= 0 && s <= 1); out += g.icChill(w, s, 0, 0) * .5; out = Math.min(100, out); } assert.ok(t > 300 && t < 1500, `down to 30 after ${(t / 60).toFixed(1)} minutes`);
  assert.ok(g.icChill(1.2, 0, 0, 0) < g.icChill(.2, 0, 0, 0) && g.icChill(.2, 0, 0, 0) < 0, 'the wind makes no difference'); assert.ok(g.icChill(.6, 0, 0, 1) < g.icChill(.6, 0, 0, 0), 'drilling costs nothing'); assert.ok(g.icChill(1.2, 0, 1, 0) > .1 && g.icChill(1, 1, 0, 0) > 0); assert.ok(g.ICC.cup > 15 && g.ICC.cups > 2);
  const sunny = Array.from({length: 3000}, (_, i) => g.icSun(i)).filter(s => s > .5).length / 3000; assert.ok(sunny > .1 && sunny < .4, 'sun ' + sunny);
});
test('a flag goes up within a minute or three, sooner where the fish are', () => {
  const m = B => 1 / g.ilRate(B, .3); for (const B of [20, 50, 100, 160]) assert.ok(m(B) > 45 && m(B) < 200, `${B} ft: ${m(B).toFixed(0)} s`); assert.ok(m(160) < m(10));
});
test('weights stay between a pan fish and what fits through the hole', () => {
  const R = dice(3); for (const k of g.ICF) { const a = Array.from({length: 800}, () => g.icWeigh(k, R)).sort((x, y) => x - y); assert.ok(a[0] >= .4 && a[799] <= Math.min(21, g.SP[k].rec), `${k}: ${a[0]} to ${a[799]}`); assert.ok(a[400] > .4 && a[400] < g.SP[k].typ, `${k}: usually ${a[400]}`); }
});
test('the bay: water under the ice, land round it, deep in the middle, and room to walk', () => {
  assert.ok(g.ibOk(0, 111) && g.ibOk(-9, 95) && g.ibOk(0, 0)); assert.ok(!g.ibOk(200, 0) && !g.ibOk(g.IBY.isl[0], g.IBY.isl[1]) && !g.ibOk(0, g.IBY.edge), 'you can walk on land, through the island or onto open water');
  let max = 0; for (let x = -120; x < 120; x += 4) for (let z = -140; z < 165; z += 4) { const d = g.ibD(x, z); assert.ok(Number.isFinite(d)); if (g.ibOk(x, z)) assert.ok(d >= 2); max = Math.max(max, d); } assert.ok(max > 150 && max < 260, 'deepest ' + max);
});
test('open in December, January and February only', () => { assert.deepEqual(Array.from({length: 12}, (_, m) => m).filter(g.icOpen), [0, 1, 11]); });
