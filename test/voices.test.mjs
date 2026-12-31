// Every line that somebody says aloud on the Avalon, by the companion or on the bridge has a recording in the voices that can say it
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const D = new URL('../src/game/', import.meta.url), V = new URL('../voice/', import.meta.url), src = f => fs.readFileSync(new URL(f, D), 'utf8'), pack = (k, l) => JSON.parse(fs.readFileSync(new URL(`${k}-${l}.json`, V), 'utf8'));
const has = (P, s, vs) => vs.filter(v => !P[s]?.[v]);
test('guests, companion and captain have their lines recorded', () => {
  const k = src('99f-know.js'), {GSR, KNT, KNA} = new Function('tr', 'clamp', k.slice(k.indexOf('const GSR='), k.indexOf('const KN={')) + ';return{GSR,KNT,KNA}')((a) => a, () => 0);
  const w = src('86n-palwith.js'), PWL = new Function('return ' + w.slice(w.indexOf('PWL={') + 4, w.indexOf(';\nconst pwK')))();
  const SX = 'mmmmmmmffffmmfff', role = (p, i) => ({m: ['nico', 'sal'], f: ['ang2', 'dee']})[SX[p[2]] || 'm'][i % 2], all = ['nico', 'sal', 'ang2', 'dee'], miss = [];
  assert.equal(GSR.length, 47); // the last twenty have no recorded introduction yet
  for (const [l, j] of [['en', 0], ['zh', 1]]) {
    const G = pack('guest', l), P = pack('pal', l), S = pack('star', l), need = (Q, s, vs) => { const m = has(Q, s, vs); if (m.length) miss.push(`${l} ${m.join('+')}: ${s}`); };
    GSR.slice(0, 27).forEach((p, i) => need(G, j ? `你好！我叫${p[1][1]}。${p[4][1]}` : `Hello! I am ${p[1][0]}. ${p[4][0]}`, [role(p, i)]));
    for (const T of [KNT, KNA]) for (const a of Object.values(T)) for (const p of a) need(G, p[j], all);
    for (const p of [['There you are! Sit, sit.', '你来啦！快坐。'], ['Good to see you again.', '又见面了。'], ['Oh, hello again.', '噢，又是你，你好。']]) { need(G, p[j], all); assert.ok(k.includes(`'${p[0]}','${p[1]}'`), p[0]); }
    need(G, ['Good to meet you.', '很高兴认识你。'][j], ['mm', 'mf']);
    for (const a of Object.values(PWL)) for (const p of a) need(P, p[j], ['dee', 'ang2']);
    for (const p of [['Having a good time?', '玩得开心吗？'], ['Yes?', '怎么啦？'], ['What now?', '又怎么了？']]) { need(P, p[j], ['dee', 'ang2']); assert.ok(w.includes(`'${p[0]}','${p[1]}'`), p[0]); }
    need(S, ['Welcome to the bridge. Take the wheel if you like: she is yours as far as the buoys.', '欢迎来船长室。想掌舵就来，浮标以内都归你开。'][j], ['walt']);
    // Coco and June speak with voices of their own: every line of theirs and every line all companions share
    const f = src('86f-pal.js'), O = JSON.parse(fs.readFileSync(new URL('../src/voices-order.json', import.meta.url), 'utf8'));
    for (const c of ['coco', 'june']) { const Q = pack('pal-' + c, l), sh = [...O.pals, ...O.pal[c][1]]; assert.equal(Object.keys(Q).length, 63); for (const p of sh) need(Q, p[j], [c]); for (const p of O.pal[c][1]) assert.ok(f.includes(p[j]) || f.includes(p[j].replace(/’/g, "\\'")), p[j]); for (const a of Object.values(PWL)) for (const p of a) need(Q, p[j], [c]); }
    const V = JSON.parse(fs.readFileSync(new URL(`../voice/${l}.json`, import.meta.url), 'utf8')), C = JSON.parse(fs.readFileSync(new URL(`../voice/${l}-cap.json`, import.meta.url), 'utf8'));
    for (const q of O.common) if (q[0] !== 'bridge' && !V[q[0]]) miss.push(l + ' ' + q[0]); for (const a of Object.values(O.own)) for (const q of a) if (!C[q[0]]) miss.push(l + ' ' + q[0]);
  }
  assert.deepEqual(miss, []);
});
