// The board games of the hotel room, their rules without a table: whole games between computer players, and the corners of the rules
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const c = vm.createContext({clamp: (v, a, b) => Math.max(a, Math.min(b, v))});
const src = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
vm.runInContext(src('99zo5-deeds.js') + src('99zo5a-ladeeds.js') + ';globalThis.D={DPXK,DPXG,DPXP,DPXE,DPXN,DPXR,DPXS,DPXO,DPXH,DPXC,dpOn,dpIx,dpBox,dpNew,dpDo,dpThink,dpWho,dpPack,dpOpen,dpRent,dpWorth,dpLeft,dpHouses,dpHotels,dpJoin,dpLeave}', c);
const D = c.D, rnd = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };

test('the three boards are whole', () => {
  for (const E of D.DPXE) { assert.equal(E.sq.length, 56); assert.equal(E.c.length, E.key === 'la' ? 12 : 16); assert.equal(E.d.length, E.c.length); for (const q of [...E.sq, ...Object.values(E.w), ...E.c, ...E.d]) assert.ok(q[0] && /[\u4e00-\u9fff0-9]/.test(q[1]), q[0]); for (const q of [...E.c, ...E.d]) if (q[2] === 'g') assert.ok(q[1].includes(Math.abs(q[3])) && q[0].includes(Math.abs(q[3])), q[0]); }
  for (const L of [D.DPXK, D.DPXP]) assert.equal(L.length, 56);
  for (const n of [40, 48, 56]) { const O = D.DPXO[n], q = n / 4; assert.deepEqual([...O].sort((a, b) => a - b), Array.from({length: n}, (_, i) => i), 'every square once'); for (let k = 0; k < 4; k++) assert.equal(O[k * q], k * 10, 'the corners'); for (const S of D.DPXS.filter(S => S[0] < n)) { assert.ok(S.every(i => i < n)); assert.equal(new Set(S.map(i => O.indexOf(i) / q | 0)).size, 1, 'a colour lies on one side'); } const P = O.filter(i => D.DPXK[i] === 'p').map(i => D.DPXP[i]); assert.ok(P.every((p, i) => !i || p >= P[i - 1]), 'dearer all the way round: ' + P); }
  assert.equal(D.DPXH.length, 12); assert.equal(new Set(D.DPXC).size, 12);
  { const G = D.dpNew(0, Array(8).fill(1), 0, rnd(1)); G.own[46] = G.own[54] = G.own[5] = G.own[15] = G.own[25] = G.own[35] = 3; assert.equal(D.dpRent(G, 54), 400); G.own[12] = G.own[28] = G.own[47] = 1; assert.equal(D.dpRent(G, 47, 6), 96); assert.equal(D.dpOn(G, 39, 1), 0); assert.equal(D.dpOn(G, 0, -1), 39); assert.equal(D.dpOn(G, 9, 1), 40); }
  const G = D.dpNew(0, [1, 1, 0, 0], 0, rnd(1)); assert.equal(D.dpPack(G).length, D.DPXN);
  G.own[39] = 1; G.bld[39] = 5; assert.ok(D.dpRent(G, 39) > 1500); G.own[5] = G.own[15] = 2; assert.equal(D.dpRent(G, 5), 50);
});

test('the cards of Los Angeles: miss a turn, roll again, back and pay, so much for a building', () => {
  const E = D.DPXE[2], at = (q, k, w) => E[q ? 'd' : 'c'].findIndex(c => c[2] === k && (!w || c[3][2] === w)), draw = (q, i, f = () => {}) => { const G = D.dpNew(2, [1, 1, 0, 0], 0, rnd(3)); G.cur = 0; G.dk[q] = [15, i, ...G.dk[q].filter(v => v !== i && v !== 15)]; G.pos[0] = q ? 0 : 5; f(G); const r = [0, 0]; /* one and one: two squares on */ D.dpDo(G, 0, 'roll', undefined, undefined, () => r.length ? r.pop() : .5); return G; };
  let G = draw(0, at(0, 's'), G => { G.dbl = 0; }); assert.equal(G.free[0] & 4, 4); G.ph = 5; G.dbl = 0; D.dpDo(G, 0, 'end'); assert.equal(G.cur, 1); G.ph = 5; D.dpDo(G, 1, 'end'); assert.equal(G.cur, 1, 'the one who is stuck misses the turn'); assert.equal(G.free[0], 0); G.ph = 5; D.dpDo(G, 1, 'end'); assert.equal(G.cur, 0);
  G = draw(0, at(0, 'a')); assert.equal(G.ph, 1); assert.equal(G.cur, 0);
  G = draw(0, at(0, 'b')); assert.equal(G.pos[0], 4); assert.equal(G.cash[0], 1500 - 50 - 200);
  G = draw(0, at(0, 'b'), G => { G.cash[0] = 20; G.own[1] = 1; G.own[39] = 1; }); assert.equal(G.ph, 4); D.dpDo(G, 0, 'mort', 39); assert.ok(D.dpDo(G, 0, 'settle')); assert.equal(G.pos[0], 4);
  const h = at(1, 'h', 50); assert.equal(draw(1, h).cash[0], 1450); assert.equal(draw(1, h, G => { G.bld[1] = 3; G.own[1] = G.own[3] = 1; }).cash[0], 1425);
});

test('whole games: they end, no house too many, and what friends are sent is the same game', () => {
  let over = 0;
  for (let s = 1; s <= 60; s++) {
    const r = rnd(s * 7919), n = 2 + s % 3; let G = D.dpNew(s % 3, [1, 1, n > 2 ? 1 : 0, n > 3 ? 1 : 0], s % 3 ? 0 : 20, r), k = 0;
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

test('six and eight at the big table: the turn goes round, whole games end, a full table still fits into what is sent', () => {
  for (const N of [6, 8]) {
    const R0 = [0, 4, 1, 6, 2, 5, 3, 7].filter(s => s < N); let over = 0;
    for (let s = 1; s <= 24; s++) {
      const r = rnd(s * 104729 + N), who = Array(N).fill(1); if (s % 3 === 0) who[s % N] = 0;
      let G = D.dpNew(s % 3, who, s % 2 ? 0 : 20, r), k = 0, cur = G.cur, rd = G.rd;
      for (; k < 30000 && G.ph !== 6; k++) {
        const w = D.dpWho(G), m = D.dpThink(G, w, r); assert.ok(m && D.dpDo(G, w, m[0], m[1], undefined, r), `${N} players, game ${s}: ${JSON.stringify(m)} in phase ${G.ph}`);
        if (G.ed !== 2 /* there a card makes you miss a turn */ && G.cur !== cur && G.ph !== 6 && !G.who.some((_, t) => G.out[t])) { let i = R0.indexOf(cur), n = 0; do { i = (i + 1) % N; n++; } while (!G.who[R0[i]]); assert.equal(G.cur, R0[i], 'the next one round the table'); }
        cur = G.cur; assert.ok(G.rd >= rd); rd = G.rd;
        assert.ok(D.dpHouses(G) <= D.dpBox(G)[0] && D.dpHotels(G) <= D.dpBox(G)[1]); assert.equal(G.own.length, N > 6 ? 56 : 48); assert.ok(G.pos.every(p => p >= 0 && p < G.own.length)); assert.ok(G.cash.every(v => v >= 0)); const P = D.dpPack(G); assert.ok(P.length <= 228, 'too long to send: ' + P.length); assert.ok(P.every(v => Number.isSafeInteger(v) && v >= 0));
        if (k % 5 === 0) { const Q = D.dpOpen(JSON.parse(JSON.stringify(P))); assert.equal(JSON.stringify(D.dpPack(Q)), JSON.stringify(P)); assert.equal(Q.who.length, N); G = Q; }
      }
      if (G.ph === 6) over++;
    }
    assert.ok(over >= 20, `${N} players, games that ended: ${over} of 24`);
    const G = D.dpNew(0, [2, ...Array(N - 1).fill(1)], 0, rnd(5)); assert.ok(D.dpJoin(G, N - 1, 9)); assert.equal(G.who[N - 1], 9); assert.ok(D.dpLeave(G, N - 1)); assert.equal(G.who[N - 1], 0); assert.ok(D.dpLeave(G, 0)); assert.equal(G.ph, 0); assert.equal(G.who.length, N);
  }
  assert.equal(D.dpOpen(Array(150).fill(0)), null);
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
vm.runInContext('globalThis.tr=(a,b)=>b;globalThis.rwEd=()=>{};' + src('99zo6a-railmaps.js') + src('99zo6b-railwords.js') + ';globalThis.Q={RLED,rlEd,rlPair,rlKnow,get C(){return RLXC},get T(){return RLXT},get D(){return RLXD},get N(){return RLXN}}', c);
for (const k of [4, 5]) test(`the map ${k}: every town is reached, has something to eat, and whole games end`, () => {
  const Q = c.Q; Q.rlEd(k); try {
    assert.equal(Q.RLED[k].S.length, Q.C.length); assert.ok(Q.RLED[k].S.every(q => /[\u4e00-\u9fff]/.test(q[0]) && /^[A-Za-z' -]+$/.test(q[1])));
    const at = new Set([0]); for (let n = 0; n < Q.C.length; n++) for (const [a, b] of Q.T) if (at.has(a) || at.has(b)) { at.add(a); at.add(b); } assert.equal(at.size, Q.C.length);
    for (const [a, b] of Q.T) { const p = Q.rlPair(a, b), s = Q.rlKnow(a, b); assert.ok(p.includes(Q.C[a][1]) && p.includes(Q.C[b][1]), p); assert.ok(s.startsWith('你知道吗') && [a, b].every(q => s.includes(Q.C[q][1] + '有' + Q.RLED[k].S[q][0])) && s.length < 40, s); }
    for (let s = 1; s <= 8; s++) { const r = rnd(s * 3571); let G = R.rlNew([1, 1, s % 2, 0], r), n = 0; for (; n < 3000 && G.ph !== 6; n++) { const w = R.rlWho(G), m = R.rlThink(G, w, r); assert.ok(R.rlDo(G, w, m[0], m[1], undefined, r)); const P = R.rlPack(G); assert.ok(P.length <= 230 && P.every(v => Number.isSafeInteger(v) && v >= 0), 'cannot be sent'); const H = R.rlOpen(JSON.parse(JSON.stringify(P))); assert.equal(H.rt.join(), G.rt.join()); G = H; } assert.equal(G.ph, 6); }
  } finally { Q.rlEd(3); }
});

test('by land and sea the ships are a pile of their own', () => {
  const Q = c.Q; Q.rlEd(4); try {
    const r = rnd(11), G = R.rlNew([1, 1, 0, 0], r), sea = Q.T.findIndex(t => t[4] === 2 && t[2] === 3), land = Q.T.findIndex(t => t[4] !== 2 && t[3]), sum = a => a.reduce((x, y) => x + y, 0);
    assert.equal(G.hand[0].length, 21); assert.equal(sum(G.hand[0].slice(0, 9)), 3); assert.equal(sum(G.hand[0].slice(9)), 3); assert.ok(G.up.slice(0, 3).every(q => q < 9) && G.up.slice(3).every(q => q > 8 && q < 21));
    const all = [G.dk, G.ds, ...G.hand].reduce((a, h) => a + sum(h), 0) + G.up.length; assert.equal(all, 14 + 96 + 24 + 36);
    const give = o => { G.hand[0].fill(0); for (const k in o) G.hand[0][k] = o[k]; }, pays = i => JSON.stringify(R.rlHow(G, 0, i));
    give({1: 9, 2: 9, [Q.T[land][3]]: 9}); assert.equal(pays(sea), '[]', 'trains do not sail'); assert.notEqual(pays(land), '[]');
    give({9: 6, 15: 3}); assert.equal(pays(land), '[]', 'ships do not run on land'); assert.equal(pays(sea), '[[9,1,0,1]]', 'a double fills two');
    give({15: 2}); assert.equal(pays(sea), '[[9,0,0,2]]', 'one ship too many may go'); give({15: 1, 0: 1}); assert.equal(pays(sea), '[[9,0,1,1]]', 'the engine sails too'); give({9: 1, 16: 1}); assert.equal(pays(sea), '[]', 'two colours do not mix');
    G.ph = 2; G.cur = 0; give({15: 2}); const d = G.ds[15], left = G.left[0]; assert.ok(R.rlDo(G, 0, 'lay', sea, undefined, r)); assert.equal(G.ds[15], d + 2); assert.equal(G.left[0], left - 3);
    G.ph = 2; G.cur = 0; give({}); assert.ok(R.rlDo(G, 0, 'draw', 1, undefined, r)); assert.equal(sum(G.hand[0].slice(9)), 1); assert.ok(R.rlDo(G, 0, 'draw', 0, undefined, r)); assert.equal(sum(G.hand[0].slice(0, 9)), 1);
  } finally { Q.rlEd(3); }
});

// ── xiangqi (99zo20) ──
vm.runInContext(src('99zo20-xqrules.js') + ';globalThis.X={XQE,XQN,xqNew,xqDo,xqPack,xqOpen,xqBan,xqWho,xqUndo}', c);
const X = c.X;
test('xiangqi: every piece goes as it should, counted against the known numbers', () => {
  const n = (b, s, d) => { const L = X.XQE.legal(b, s); if (d === 1) return L.length; let k = 0; for (const m of L) { const f = m / 90 | 0, t = m % 90, q = b[t]; b[t] = b[f]; b[f] = 0; k += n(b, 1 - s, d - 1); b[f] = b[t]; b[t] = q; } return k; };
  assert.deepEqual([1, 2, 3].map(d => n(X.XQE.ST.slice(), 0, d)), [44, 1920, 79666]);
});
test('xiangqi: whole games end, only the one whose turn it is moves, and a move can be taken back', () => {
  for (let g = 0; g < 8; g++) { const r = rnd(g * 31 + 7); let G = X.xqNew([1, 0, 1, 0]);
    for (let k = 0; k < 900 && G.ph === 2; k++) { const m = X.XQE.think(G.b, G.sd, 1, X.xqBan(G), r), was = G.b.join(); assert.equal(X.xqDo(G, 2 - G.sd * 2, 'mv', m), false); assert.ok(X.xqDo(G, G.sd * 2, 'mv', m), 'move ' + m); const P = X.xqPack(G); assert.ok(P.length <= 228 && P.every(v => Number.isSafeInteger(v) && v >= 0)); if (G.ph === 2 && k % 9 === 0) { G = X.xqOpen(JSON.parse(JSON.stringify(P))); assert.ok(G); const H = X.xqOpen(P); X.xqUndo(H, 1 - H.sd); assert.equal(H.b.join(), was); } }
    assert.equal(G.ph, 6, 'game ' + g + ' never ended'); assert.ok(G.res > 0); }
});
test('xiangqi: the corners of the rules', () => {
  const at = o => { const b = Array(90).fill(0); for (const [i, p] of Object.entries(o)) b[i] = p; return b; };
  /* two generals on one open file: the piece between may not leave it */
  const b = at({4: 8, 85: 1, 49: 5}); assert.ok(X.XQE.legal(b, 0).filter(m => (m / 90 | 0) === 49).every(m => m % 9 === 4));
  /* giving check for ever loses */
  const G = X.xqNew([2, 0, 3, 0]); G.b = at({3: 8, 84: 0, 86: 1, 17: 5}); const go = (s, f, t) => assert.ok(X.xqDo(G, s * 2, 'mv', f * 90 + t), `${f} ${t}`); go(0, 17, 8); let k = 0; for (; k < 9 && G.ph === 2; k++) { go(1, k % 2 ? 12 : 3, k % 2 ? 3 : 12) ; if (G.ph !== 2) break; go(0, k % 2 ? 17 : 8, k % 2 ? 8 : 17); } assert.equal(G.ph, 6); assert.equal(G.res, 4); assert.equal(G.cur, 2);
  /* asked and answered */
  const H = X.xqNew([2, 0, 3, 0]); X.xqDo(H, 0, 'mv', 64 * 90 + 67); assert.ok(X.xqDo(H, 0, 'un')); assert.equal(X.xqDo(H, 0, 'ok'), false); assert.ok(X.xqDo(H, 2, 'ok')); assert.equal(H.n, 0); assert.equal(H.sd, 0);
  assert.ok(X.xqDo(H, 2, 'rs')); assert.equal(H.cur, 0);
});

// ── the islands (99zo22) ──
vm.runInContext(src('99zo22-isrules.js') + ';globalThis.I={ISH,ISV,ISE,ISP,ISC,isMap,isNew,isPack,isOpen,isDo,isThink,isWho,isPts,isRoad,isSum,isLeft,isRate,isVs,isCnt,isLeave,isJoin,isFree}', c);
const I = c.I;
test('the islands: the map is whole', () => {
  assert.deepEqual([I.ISH.length, I.ISV.length, I.ISE.length, I.ISP.length], [19, 54, 72, 9]); assert.equal(I.ISV.filter(v => v.p).length, 18); assert.ok(I.ISV.every(v => v.n.length > 1 && v.n.length < 4));
  for (let s = 1; s < 60; s++) { const m = I.isMap(rnd(s * 77)), red = h => [6, 8].includes(m.hx[h] & 15); assert.ok(!I.ISE.some(e => e.h.length > 1 && red(e.h[0]) && red(e.h[1])), 'two red numbers side by side'); assert.equal(m.hx.filter(q => !(q >> 4)).length, 1); }
});
test('the islands: whole games end, nothing is lost or made up, only one may act', () => {
  let turns = 0, over = 0; const kinds = new Set();
  for (let g = 1; g <= 40; g++) { const r = rnd(g * 7919 + 3), n = 2 + g % 3; let G = I.isNew([1, n > 3 ? 1 : 0, 1, n > 2 ? 1 : 0], g % 4 ? 10 : 8, r), k = 0;
    for (; k < 9000 && G.ph === 2; k++) { const w = I.isWho(G), m = I.isThink(G, w, r), was = JSON.stringify(G); assert.equal(I.isDo(G, (w + 1) % 4, m[0], m[1], 0, r), false); assert.equal(JSON.stringify(G), was); assert.ok(I.isDo(G, w, m[0], m[1], 0, r), `game ${g} step ${k}: ${JSON.stringify(m)} st ${G.st}`); kinds.add(m[0]);
      for (let t = 0; t < 5; t++) assert.ok(I.isLeft(G, t) >= 0 && G.h.every(a => a[t] >= 0)); const P = I.isPack(G); assert.ok(P.length <= 228 && P.every(v => Number.isSafeInteger(v) && v >= 0)); if (k % 11 === 0) { const H = I.isOpen(JSON.parse(JSON.stringify(P))); assert.ok(H); assert.equal(JSON.stringify(I.isPack(H)), JSON.stringify(P)); G = H; }
      I.ISE.forEach((e, i) => { if (G.V[e.a] && G.V[e.b]) assert.fail('two houses side by side'); }); }
    if (G.ph === 6) { over++; assert.ok(I.isPts(G, G.cur) >= G.gl); } turns += k; }
  assert.ok(over >= 38, over + ' of 40 games ended'); for (const q of ['h', 'r', 'c', 'd', 'kn', 'ro', 'rb', 'dc', 'bt', 'en']) assert.ok(kinds.has(q), 'never seen: ' + q);
});
test('the islands: trading, the longest road, coming and going', () => {
  const r = rnd(5), G = I.isNew([2, 0, 3, 1], 10, r); while (G.st < 2) { const w = I.isWho(G), m = I.isThink(G, w, r); assert.ok(I.isDo(G, w, m[0], m[1], 0, r)); }
  assert.equal(I.isCnt(G, 0).h, 2); assert.equal(I.isCnt(G, 2).r, 2); const s = G.sd; G.st = 3; G.h = [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0]); G.h[s] = [4, 0, 0, 0, 0]; const o = [0, 2, 3].filter(q => q !== s); G.h[o[0]] = [0, 0, 0, 0, 1]; G.h[o[1]] = [0, 0, 0, 0, 1];
  assert.equal(I.isDo(G, s, 'of', [[1, 0, 0, 0, 0], [0, 0, 1, 0, 0]]), false, 'nobody has wool'); assert.ok(I.isDo(G, s, 'of', [[1, 0, 0, 0, 0], [0, 0, 0, 0, 1]])); const a = G.ac; assert.notEqual(a, s); assert.ok(I.isDo(G, a, 'na')); assert.notEqual(G.ac, a); assert.ok(I.isDo(G, G.ac, 'ya')); assert.equal(G.ac, s); assert.deepEqual([...G.h[s]], [3, 0, 0, 0, 1]);
  assert.ok(I.isLeave(G, s)); assert.notEqual(G.sd, s); assert.equal(G.who[s], 0); assert.equal(I.isJoin(G, 1, 7), false, 'that chair never played'); assert.ok(I.isJoin(G, s, 7));
  const H = I.isNew([1, 0, 1, 0], 10, r); const e = I.ISH[9].e; for (let i = 0; i < 5; i++) H.E[e[i]] = 1; assert.equal(I.isRoad(H, 0), 5); const mid = [I.ISE[e[1]].a, I.ISE[e[1]].b].find(v => [I.ISE[e[2]].a, I.ISE[e[2]].b].includes(v)); H.V[mid] = 5; assert.equal(I.isRoad(H, 0), 3);
});
