// The board games of the hotel room, their rules without a table: whole games between computer players, and the corners of the rules
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const c = vm.createContext({clamp: (v, a, b) => Math.max(a, Math.min(b, v))});
const src = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
vm.runInContext(src('99zo5-deeds.js') + ';globalThis.D={DPXK,DPXG,DPXP,DPXE,DPXN,DPXR,dpNew,dpDo,dpThink,dpWho,dpPack,dpOpen,dpRent,dpWorth,dpLeft,dpHouses,dpHotels,dpJoin,dpLeave}', c);
const D = c.D, rnd = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };

test('the two boards are whole', () => {
  for (const E of D.DPXE) { assert.equal(E.sq.length, 40); assert.equal(E.c.length, 16); assert.equal(E.d.length, 16); for (const q of [...E.sq, ...Object.values(E.w), ...E.c, ...E.d]) assert.ok(q[0] && /[\u4e00-\u9fff0-9]/.test(q[1]), q[0]); for (const q of [...E.c, ...E.d]) if (q[2] === 'g') assert.ok(q[1].includes(Math.abs(q[3])) && q[0].includes(Math.abs(q[3])), q[0]); }
  assert.equal(D.DPXK.length, 40); assert.equal(D.DPXP.length, 40);
  const G = D.dpNew(0, [1, 1, 0, 0], 0, rnd(1)); assert.equal(D.dpPack(G).length, D.DPXN);
  G.own[39] = 1; G.bld[39] = 5; assert.ok(D.dpRent(G, 39) > 1500); G.own[5] = G.own[15] = 2; assert.equal(D.dpRent(G, 5), 50);
});

test('whole games: they end, no house too many, and what friends are sent is the same game', () => {
  let over = 0;
  for (let s = 1; s <= 60; s++) {
    const r = rnd(s * 7919), n = 2 + s % 3; let G = D.dpNew(s % 2, [1, 1, n > 2 ? 1 : 0, n > 3 ? 1 : 0], s % 3 ? 0 : 20, r), k = 0;
    for (; k < 20000 && G.ph !== 6; k++) {
      const w = D.dpWho(G), m = D.dpThink(G, w, r), was = JSON.stringify(G); assert.ok(m, 'phase ' + G.ph);
      assert.equal(D.dpDo(G, (w + 1) % 4, ...[m[0], m[1]], undefined, r), false, 'only one may act'); assert.equal(JSON.stringify(G), was);
      assert.ok(D.dpDo(G, w, m[0], m[1], undefined, r), `game ${s}: ${JSON.stringify(m)} in phase ${G.ph}`);
      assert.ok(D.dpHouses(G) <= 32 && D.dpHotels(G) <= 12); assert.ok(G.cash.every(v => v >= 0), 'cash below nothing');
      const P = D.dpPack(G); assert.ok(P.every(v => Number.isSafeInteger(v) && v >= 0), 'a number that cannot be sent: ' + P.findIndex(v => !Number.isSafeInteger(v) || v < 0)); if (k % 7 === 0) G = D.dpOpen(JSON.parse(JSON.stringify(P)));
    }
    if (G.ph === 6) { over++; if (!G.lim) assert.equal(D.dpLeft(G).length, 1); }
  }
  assert.ok(over >= 54, 'games that came to an end: ' + over + ' of 60');
});

vm.runInContext(src('99zo6-rails.js') + ';globalThis.R={RLXC,RLXT,RLXD,RLXV,RLXL,RLXN,rlNew,rlDo,rlThink,rlWho,rlPack,rlOpen,rlLeft,rlDone,rlMine,rlLong,rlHow,rlJoin,rlLeave}', c);
const R = c.R;

test('the railway: every city can be reached, tickets are worth their way', () => {
  assert.ok(R.RLXV.every(v => v > 3 && v < 27), [...R.RLXV].join()); assert.equal(new Set(R.RLXD.map(q => q.join())).size, R.RLXD.length);
  assert.ok(R.RLXT.every(([a, b, n, k]) => a !== b && R.RLXC[a] && R.RLXC[b] && n > 0 && n < 7 && k >= 0 && k < 9));
  const G = R.rlNew([1, 1, 0, 0], rnd(5)); assert.equal(R.rlPack(G).length, R.RLXL);
});

test('whole railway games: no card lost, they end, and the same game is sent', () => {
  let done = 0, all = 0; const T = [];
  for (let s = 1; s <= 60; s++) {
    const r = rnd(s * 104729), n = 2 + s % 3; let G = R.rlNew([1, 1, n > 2 ? 1 : 0, n > 3 ? 1 : 0], r), k = 0;
    for (; k < 3000 && G.ph !== 6; k++) {
      const w = R.rlWho(G), m = R.rlThink(G, w, r); assert.equal(R.rlDo(G, (w + 1) % 4, m[0], m[1], undefined, r), false);
      assert.ok(R.rlDo(G, w, m[0], m[1], undefined, r), `game ${s}: ${JSON.stringify(m)} in phase ${G.ph}`);
      const cards = [...G.hand.flat(), ...G.dk, ...G.ds].reduce((a, b) => a + b, 0) + G.up.filter(c => c < 9).length; assert.equal(cards, 110);
      for (const p of R.rlLeft(G)) assert.equal(G.left[p] + R.RLXT.reduce((a, t, i) => a + (G.rt[i] === p + 1 ? t[2] : 0), 0), R.RLXN);
      const P = R.rlPack(G); assert.ok(P.every(v => Number.isSafeInteger(v) && v >= 0), 'cannot be sent'); G = R.rlOpen(JSON.parse(JSON.stringify(P)));
    }
    assert.equal(G.ph, 6, 'game ' + s + ' did not end'); T.push(k); for (const p of R.rlLeft(G)) for (const q of R.rlMine(G, p)) { all++; if (R.rlDone(G, p, q)) done++; }
  }
  assert.ok(done / all > .6, 'tickets the computer players finish: ' + (done / all).toFixed(2));
});

test('people come and go in the middle of a game: it always goes on, nothing is lost', () => {
  for (const [X, nw, who, think, act, join, leave, pack, open] of [[D, (w, r) => D.dpNew(0, w, 0, r), D.dpWho, D.dpThink, D.dpDo, D.dpJoin, D.dpLeave, D.dpPack, D.dpOpen], [R, R.rlNew, R.rlWho, R.rlThink, R.rlDo, R.rlJoin, R.rlLeave, R.rlPack, R.rlOpen]]) for (let s = 1; s <= 60; s++) {
    const r = rnd(s * 104729); let G = nw([2, s % 2, 0, 3], r), k = 0, moved = 0; const on = () => G.ph > 0 && G.ph !== 6;
    for (; k < 3000 && on(); k++) {
      if (r() < .06) { const q = Math.floor(r() * 4), n = G.who[q]; if (n > 1) { if (G.who.filter(w => w > 1).length > 1 || r() < .02) { assert.ok(leave(G, q, r)); assert.equal(G.who[q], 0); moved++; } } else { assert.ok(join(G, q, 5 + q, r)); assert.equal(G.who[q], 5 + q); moved++; } if (!on()) break; }
      const w = who(G); assert.ok(G.who[w] > 0, `an empty chair is to move: ${w} in phase ${G.ph}`); const m = think(G, w, r); assert.ok(m && act(G, w, m[0], m[1], undefined, r), `game ${s}: ${JSON.stringify(m)} in phase ${G.ph}`);
      if (X === R) assert.equal(G.dk.concat(G.ds, ...G.hand).reduce((a, b) => a + b, 0) + G.up.filter(c => c < 9).length, 110, 'cards');
      const P = pack(G); assert.ok(P.every(v => Number.isSafeInteger(v) && v >= 0)); G = open(JSON.parse(JSON.stringify(P)));
    }
    assert.ok(moved || k < 60);
  }
  const G = D.dpNew(0, [2, 1, 0, 0], 0, rnd(3)); assert.ok(D.dpLeave(G, 0)); assert.equal(G.ph, 0);
});

// The two painted maps (Rick, Dec 29): China by land and sea, Xinjiang. Same rules, other towns
vm.runInContext('globalThis.tr=(a,b)=>b;globalThis.rwEd=()=>{};' + src('99zo6a-railmaps.js') + src('99zo6b-railwords.js') + ';globalThis.Q={RLED,rlEd,rlQuip,rlQuipT,get C(){return RLXC},get T(){return RLXT},get D(){return RLXD},get N(){return RLXN}}', c);
for (const k of [4, 5]) test(`the map ${k}: every town is reached, has something to eat, and whole games end`, () => {
  const Q = c.Q; Q.rlEd(k); try {
    assert.equal(Q.RLED[k].S.length, Q.C.length); assert.ok(Q.RLED[k].S.every(q => /[\u4e00-\u9fff]/.test(q[0]) && /^[A-Za-z' -]+$/.test(q[1])));
    const at = new Set([0]); for (let n = 0; n < Q.C.length; n++) for (const [a, b] of Q.T) if (at.has(a) || at.has(b)) { at.add(a); at.add(b); } assert.equal(at.size, Q.C.length);
    Q.T.forEach((t, i) => { const s = Q.rlQuip(i); assert.ok(s.includes(Q.RLED[k].S[t[0]][0]) && s.includes(Q.RLED[k].S[t[1]][0]) && s.length < 30, s); if (Q.C[t[0]][0] === 'Yichang' || Q.C[t[1]][0] === 'Yichang') assert.ok(!s.includes('漂洋'), s); });
    for (let s = 1; s <= 8; s++) { const r = rnd(s * 3571); let G = R.rlNew([1, 1, s % 2, 0], r), n = 0; for (; n < 3000 && G.ph !== 6; n++) { const w = R.rlWho(G), m = R.rlThink(G, w, r); assert.ok(R.rlDo(G, w, m[0], m[1], undefined, r)); const P = R.rlPack(G); assert.ok(P.length <= 230 && P.every(v => Number.isSafeInteger(v) && v >= 0), 'cannot be sent'); const H = R.rlOpen(JSON.parse(JSON.stringify(P))); assert.equal(H.rt.join(), G.rt.join()); G = H; } assert.equal(G.ph, 6); }
  } finally { Q.rlEd(3); }
});

// ── xiangqi (99zo20) ──
vm.runInContext(src('99zo20-xqrules.js') + ';globalThis.Q={XQE,XQN,xqNew,xqDo,xqPack,xqOpen,xqBan,xqWho,xqUndo}', c);
const Q = c.Q;
test('xiangqi: every piece goes as it should, counted against the known numbers', () => {
  const n = (b, s, d) => { const L = Q.XQE.legal(b, s); if (d === 1) return L.length; let k = 0; for (const m of L) { const f = m / 90 | 0, t = m % 90, q = b[t]; b[t] = b[f]; b[f] = 0; k += n(b, 1 - s, d - 1); b[f] = b[t]; b[t] = q; } return k; };
  assert.deepEqual([1, 2, 3].map(d => n(Q.XQE.ST.slice(), 0, d)), [44, 1920, 79666]);
});
test('xiangqi: whole games end, only the one whose turn it is moves, and a move can be taken back', () => {
  for (let g = 0; g < 8; g++) { const r = rnd(g * 31 + 7); let G = Q.xqNew([1, 0, 1, 0]);
    for (let k = 0; k < 900 && G.ph === 2; k++) { const m = Q.XQE.think(G.b, G.sd, 1, Q.xqBan(G), r), was = G.b.join(); assert.equal(Q.xqDo(G, 2 - G.sd * 2, 'mv', m), false); assert.ok(Q.xqDo(G, G.sd * 2, 'mv', m), 'move ' + m); const P = Q.xqPack(G); assert.ok(P.length <= 228 && P.every(v => Number.isSafeInteger(v) && v >= 0)); if (G.ph === 2 && k % 9 === 0) { G = Q.xqOpen(JSON.parse(JSON.stringify(P))); assert.ok(G); const H = Q.xqOpen(P); Q.xqUndo(H, 1 - H.sd); assert.equal(H.b.join(), was); } }
    assert.equal(G.ph, 6, 'game ' + g + ' never ended'); assert.ok(G.res > 0); }
});
test('xiangqi: the corners of the rules', () => {
  const at = o => { const b = Array(90).fill(0); for (const [i, p] of Object.entries(o)) b[i] = p; return b; };
  /* two generals on one open file: the piece between may not leave it */
  const b = at({4: 8, 85: 1, 49: 5}); assert.ok(Q.XQE.legal(b, 0).filter(m => (m / 90 | 0) === 49).every(m => m % 9 === 4));
  /* giving check for ever loses */
  const G = Q.xqNew([2, 0, 3, 0]); G.b = at({3: 8, 84: 0, 86: 1, 17: 5}); const go = (s, f, t) => assert.ok(Q.xqDo(G, s * 2, 'mv', f * 90 + t), `${f} ${t}`); go(0, 17, 8); let k = 0; for (; k < 9 && G.ph === 2; k++) { go(1, k % 2 ? 12 : 3, k % 2 ? 3 : 12) ; if (G.ph !== 2) break; go(0, k % 2 ? 17 : 8, k % 2 ? 8 : 17); } assert.equal(G.ph, 6); assert.equal(G.res, 4); assert.equal(G.cur, 2);
  /* asked and answered */
  const H = Q.xqNew([2, 0, 3, 0]); Q.xqDo(H, 0, 'mv', 64 * 90 + 67); assert.ok(Q.xqDo(H, 0, 'un')); assert.equal(Q.xqDo(H, 0, 'ok'), false); assert.ok(Q.xqDo(H, 2, 'ok')); assert.equal(H.n, 0); assert.equal(H.sd, 0);
  assert.ok(Q.xqDo(H, 2, 'rs')); assert.equal(H.cur, 0);
});
