// The boat server, run for real on this computer. Run with: npm install && npm test
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';

const PORT = 8791, AT = `localhost:${PORT}`, SITE = 'https://htwu1998.github.io', wait = ms => new Promise(r => setTimeout(r, ms < 500 && process.env.CI ? ms * 3 : ms));   // GitHub's machines stop for breath now and then
// news takes a moment, and on a busy machine a longer one
const until = async ok => { for (let i = 0; i < 100 && !ok(); i++) await wait(50); };
let srv, n = 0;
const codeOf = () => { let c = '', x = Date.now() % 1e6 * 100 + n++; for (let i = 0; i < 5; i++) { c += 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]; x = Math.floor(x / 31); } return c; };
before(async () => {
  srv = spawn('npx', ['wrangler', 'dev', '--cwd', '..', '--port', PORT, '--inspector-port', '0', '--persist-to', `/tmp/boat-test-${process.pid}`], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'ignore', detached: true });
  for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://${AT}/`)).ok) return; } catch { } await wait(500); }
  throw Error('the server did not start');
});
after(() => { try { process.kill(-srv.pid); } catch { } });

// one player
function sail(code, { make = 0, max = 4, key, origin = SITE, open = '' } = {}) {
  const me = { key: key || 'key-' + Math.random().toString(36).slice(2).padEnd(14, 'x'), crew: {}, raw: [], closed: 0 };
  me.ws = new WebSocket(`ws://${AT}/boat/${code}?key=${me.key}&make=${make}&max=${max}&open=${open}`, { origin });
  me.say = o => me.ws.send(typeof o === 'string' ? o : JSON.stringify(o));
  me.ready = new Promise(done => {
    me.ws.on('message', b => {
      const s = String(b); if (s === 'pong') return me.raw.push(s); const d = JSON.parse(s); me.raw.push(d);
      if (d.no) { me.closed = d.no; done(me); }
      if (d.hi) { me.id = d.hi; me.max = d.max; me.crew = d.crew; done(me); }
      if (d.u) for (const i in d.u) Object.assign(me.crew[i] ||= {}, d.u[i]);
      if (d.x) delete me.crew[d.x];
    });
    me.ws.on('close', c => { me.closed ||= c; done(me); }); me.ws.on('unexpected-response', (_, r) => { me.closed = r.statusCode; done(me); }); me.ws.on('error', () => { });
  });
  return me.ready;
}
const TRIP = { p: 'catalina', s: 1, b: 'skiff', h: 9.5, mo: 7, oc: '', w: [7, 200, 2, 0, .4, 0, 66, 72, .5] };

test('two friends see each other, and the first is captain', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }); a.say({ bt: c, nm: 'Nick', st: 0, tr: TRIP }); await wait(60);
  const b = await sail(c); assert.equal(b.max, 4); assert.deepEqual(b.crew[a.id].tr, TRIP); assert.equal(b.crew[a.id].nm, 'Nick');
  b.say({ bt: c, nm: 'Sam', st: 2, ct: { k: 'yellowtail', w: 22.5, n: 1 } }); await wait(200);
  assert.equal(a.crew[b.id].nm, 'Sam'); assert.equal(a.crew[b.id].ct.w, 22.5); assert.ok(a.crew[a.id].j < a.crew[b.id].j);
  b.say({ tr: { ...TRIP, s: 3 } }); await wait(150); assert.equal(a.crew[b.id].tr, undefined, 'only the captain moves the boat');
  b.say({ bye: 1 }); await wait(150); assert.equal(a.crew[b.id], undefined); a.say({ bye: 1 });
});
test('what friends do to each other arrives, and nonsense does not', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c), good = { hd: [-12, 3, 0, 2, 0], ld: [77, 1, 2], hm: [1, 5], ar: [2, 40], av: [2, 9], en: 61, rh: [3, 1, 40, 0, 1, 2], fd: [1, 2, 3], fx: [4, 5], fp: [6, 7], ca: [1, 2], pk: 14, hl: [1, 3, 2, 5], nw: [3, 4, 250, 2, 1], nh: [1, 3, 2], wp: 5, dr: [3, 7, 1766900000, 1], tv: [4, 1766900000123], li: [1, 275, 0], ho: 1766900000123, rd: [0, 4, 9], hr: [7, 3123456789] };
  a.say({ bt: c, nm: 'Nick', st: 0, tr: TRIP }); a.say(good); await until(() => b.crew[a.id]?.wp === 5); for (const k in good) assert.deepEqual(b.crew[a.id][k], good[k], k);
  await wait(300); a.say({ hd: 'x', ld: { a: 1 }, hm: [1, 2, 3, 4], av: [9e9, 'x'], en: 5000, ar: [2, 40, 5], pk: 9e9, hl: [1, 2, 3, 4, 5], nw: [1, 2, 3, 4, 5, 6], nh: ['x'], nm: 'Nicky' }); await until(() => b.crew[a.id].nm === 'Nicky'); const q = b.crew[a.id]; for (const k of ['hd', 'ld', 'hm', 'av', 'ar', 'nw', 'nh']) assert.ok(q[k] === undefined || q[k] === null || Array.isArray(q[k]) && q[k].length <= good[k].length && q[k].every(v => Number.isFinite(v)), k); assert.ok(!(q.en > 100)); assert.ok(!(q.pk > 200)); assert.ok(!q.hl || q.hl.length === 4);
  await wait(300); a.say({ hd: null, av: null, hm: null, nm: 'Nick' }); await until(() => b.crew[a.id].nm === 'Nick'); assert.ok(!b.crew[a.id].av); a.say({ bye: 1 }); b.say({ bye: 1 });
});
test('a party boat captain’s route reaches guests, a guest can ask, and nobody else can steer', async () => {
  const c = codeOf(), CR = [1, 1, 413759289, 15, .3, 0, 0, 2, 0, 1, 2, 0, 1, 3, 1, 3, 1.5, 0, 2, 2], a = await sail(c, { make: 1 }); a.say({ bt: c, nm: 'Nick', tr: TRIP, cr: CR }); await wait(80);
  const b = await sail(c); assert.deepEqual(b.crew[a.id].cr, CR); b.say({ bt: c, rq: [2, 4, 1.7e12], cr: [1, 0, 1] }); await wait(200);
  assert.deepEqual(a.crew[b.id].rq, [2, 4, 1.7e12]); assert.equal(a.crew[b.id].cr, undefined, 'only the captain sets the route'); a.say({ cr: Array(80).fill(1) }); await wait(150); assert.equal(b.crew[a.id].cr, null, 'a route that is too long is dropped'); for (const x of [a, b]) x.say({ bye: 1 });
});
test('what everybody does is seen: moving about, a wave, a word over the head, and a photo only the captain calls', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }); a.say({ bt: c, nm: 'Nick', tr: TRIP }); await wait(60); const b = await sail(c);
  b.say({ bt: c, nm: 'Sam', lv: [2, 1.5, .6, -3, 1.2, 4], gx: [1, 1.7e12], tx: { t: 'x'.repeat(200), n: 1 }, ps: [1, 2, 3], fh: { k: 'yellowtail', w: 20, n: 1 }, gp: [1, 1.7e12] }); await wait(200); const s = a.crew[b.id];
  assert.deepEqual(s.lv, [2, 1.5, .6, -3, 1.2, 4]); assert.deepEqual(s.gx, [1, 1.7e12]); assert.equal(s.tx.t.length, 60, 'a word is short'); assert.deepEqual(s.ps, [1, 2, 3]); assert.equal(s.fh.w, 20); assert.equal(s.gp, undefined, 'only the captain calls a photo');
  a.say({ gp: [1, 1.7e12], lv: ['x', {}, 1, 2, 3, 4, 5, 6, 7] }); await wait(150); assert.deepEqual(b.crew[a.id].gp, [1, 1.7e12]); assert.ok(!b.crew[a.id].lv, 'junk is dropped'); for (const x of [a, b]) x.say({ bye: 1 });
});
test('friends in a casino see where each is, what the hands do and what the machine shows, and junk is dropped', async () => {
  const c = codeOf(), a = await sail(c, { make: 1, max: 15 }), b = await sail(c, { max: 15 });
  a.say({ v: 1, nm: 'Ann', bt: c, j: 1, md: 8, cs: [1, 5.55, -4.2, 1.55, 1, 9, 0], cg: [1, 1798340312294, 0], cm: [1, 0, 25, 100, 0, 3, 0, 2, 7, 6, 0] });
  await until(() => b.crew[a.id]?.cs); assert.deepEqual(b.crew[a.id].cs, [1, 5.55, -4.2, 1.55, 1, 9, 0]); assert.deepEqual(b.crew[a.id].cg, [1, 1798340312294, 0]); assert.equal(b.crew[a.id].cm[3], 100); assert.equal(b.crew[a.id].md, 8);
  a.say({ cm: Array(60).fill(5), cs: [1, 1e9, 'x', 0, 0, 0, 0] }); await until(() => b.crew[a.id].cm === null);
  const q = b.crew[a.id]; assert.equal(q.cm, null, 'a list that is too long is dropped'); assert.ok(q.cs[1] <= 999 && q.cs[2] === 0); for (const x of [a, b]) x.say({ bye: 1 });
});
test('friends on the ice: where you stand, your holes, flag lines, fish and a line you took in arrive; rubbish does not', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c), me = () => b.crew[a.id];
  a.say({ v: 1, nm: 'Ann', bt: c, j: 1, md: 8, cs: [6, 191.05, 384.2, -1.55, 3, 0, 12], ih: [60, 1980, -20, 1900], ik: [60, 1980, 1, 4, 62, 3], iq: [0, 14, 55, 4900, -120], ig: [2, 1, 1798340312294] });
  await until(() => me()?.ig); assert.deepEqual(me().cs, [6, 191.05, 384.2, -1.55, 3, 0, 12]); assert.deepEqual(me().ih, [60, 1980, -20, 1900]); assert.deepEqual(me().ik, [60, 1980, 1, 4, 62, 3]); assert.deepEqual(me().iq, [0, 14, 55, 4900, -120]); assert.deepEqual(me().ig, [2, 1, 1798340312294]);
  a.say({ is: [2, 3, 73, 710, 4660, 1798340312294], pt: [-127, 0, 1399, 1798340312295] }); await until(() => me().pt); assert.deepEqual(me().is, [2, 3, 73, 710, 4660, 1798340312294], 'a fish I took off somebody else’s ice'); assert.deepEqual(me().pt, [-127, 0, 1399, 1798340312295], 'what I point at'); a.say({ is: Array(30).fill(1), pt: [1, 2, 3, 4, 5] }); await until(() => me().pt === null); assert.equal(me().is, null);
  a.say({ ih: Array(200).fill(1), ik: 'x', iq: [NaN, 1e9] }); await until(() => me().ih === null); assert.equal(me().ik, null); assert.ok(me().iq.every(v => Math.abs(v) <= 9999));
  for (const x of [a, b]) x.say({ bye: 1 });
});
test('friends on the yacht: jet ski, drone, slide and the card tables arrive, and junk is dropped', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c), good = { js: [1, 280, 790, 314, 230, -40, 0], dn: [1, -20, 55, 110, 157, 1], sl: [3, 64], mp: [1, 2, 3, 1766800000000, 0, 1], tb: [2, 1, 1, 1, 20747689439, 338, 17, 0, 0, 0, 5, 0, 1023, 7, 0, 4194304] };
  a.say({ v: 1, nm: 'Ann', bt: c, j: 1, md: 7, ...good });
  await until(() => b.crew[a.id]?.tb, 'the hand of cards'); for (const k in good) assert.deepEqual(b.crew[a.id][k], good[k], k);
  a.say({ tb: Array(40).fill(1), js: 'x', dn: null, sl: [1, 2, 3, 4], mp: Array(9).fill(1) }); await until(() => b.crew[a.id].tb === null, 'junk gone'); for (const k of ['js', 'dn', 'sl', 'mp']) assert.equal(b.crew[a.id][k], null, k);
  for (const x of [a, b]) x.say({ bye: 1 });
});
test('a code nobody opened, a code in use, and a full boat', async () => {
  const c = codeOf(); assert.equal((await sail(c)).closed, 4404);
  const a = await sail(c, { make: 1, max: 3 }); assert.equal((await sail(c, { make: 1 })).closed, 4409);
  const b = await sail(c), d = await sail(c); assert.equal((await sail(c)).closed, 4429);
  b.say({ bye: 1 }); await wait(150); const e = await sail(c); assert.equal(e.closed, 0); for (const x of [a, d, e]) x.say({ bye: 1 });
});
test('fifteen on a party boat, never sixteen', async () => {
  const c = codeOf(), L = [await sail(c, { make: 1, max: 15 })]; for (let i = 0; i < 14; i++) L.push(await sail(c));
  assert.ok(L.every(x => !x.closed)); assert.equal((await sail(c)).closed, 4429);
  L.forEach((x, i) => x.say({ bt: c, nm: 'P' + i, st: i })); await until(() => L.every(x => Object.values(x.crew).filter(p => p.nm).length === 15));
  for (const x of L) assert.equal(Object.values(x.crew).filter(p => p.nm).length, 15); L.forEach(x => x.say({ bye: 1 }));
});
test('open party boats: strangers meet on one boat, typed names stay home, a full or finished boat is not offered', async () => {
  const ask = async (not = [], place = 'clemente', o = SITE) => { const r = await fetch(`http://${AT}/harbor/${place}`, { method: 'POST', headers: { Origin: o }, body: JSON.stringify({ not }) }); return r.status === 200 ? r.json() : r.status; };
  const f = await ask(); assert.equal(f.make, 1); const a = await sail(f.code, { make: 1, max: 15, open: 'clemente' }); a.say({ bt: f.code, nm: 'Rude words', st: 0, tr: { ...TRIP, p: 'clemente', b: 'party' } }); await wait(200);
  const g = await ask(); assert.deepEqual([g.code, g.make, g.n], [f.code, 0, 1]); const b = await sail(g.code); b.say({ bt: g.code, nm: 'Also rude', st: 1 }); await wait(250);
  for (const x of [a, b]) for (const p of Object.values(x.crew)) { assert.equal(p.nm, undefined, 'a typed name got through'); assert.ok(p.hn >= 0 && p.hn < 57600); } assert.notEqual(a.crew[a.id].hn, a.crew[b.id].hn);
  const L = [a, b]; for (let i = 0; i < 13; i++) { const q = await ask(); assert.equal(q.code, f.code, 'the ' + (i + 3) + 'th went to another boat'); L.push(await sail(q.code)); await wait(30); } await wait(200);
  assert.ok(L.every(x => !x.closed)); const h = await ask(); assert.equal(h.make, 1); assert.notEqual(h.code, f.code);
  assert.equal((await ask([], 'anacapa')).make, 1, 'another island is another harbor'); L.forEach(x => x.say({ bye: 1 })); await wait(400); const k = await ask([h.code]); assert.equal(k.make, 1); assert.notEqual(k.code, f.code, 'the boat has gone home');
  assert.equal(await ask([], 'x'), 404); assert.equal(await ask([], 'clemente', 'https://example.com'), 403);
});
test('the captain puts the phone away to send the code, and a friend can still board', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }); a.say({ bt: c, nm: 'Nick', tr: TRIP }); a.say({ zz: 1 }); await wait(100); a.ws.terminate(); await wait(300);
  const b = await sail(c); assert.equal(b.closed, 0); assert.equal(b.crew[a.id].tr.p, 'catalina'); b.say({ bt: c, nm: 'Sam' });
  await wait(5600); assert.equal(b.crew[a.id].aw, 1, 'shown as away');
  const a2 = await sail(c, { key: a.key, make: 1 }); assert.equal(a2.id, a.id, 'same seat'); await wait(200);
  assert.equal(b.crew[a.id].aw, 0); assert.ok(b.crew[a.id].j < b.crew[b.id].j, 'still captain'); a2.say({ bye: 1 }); b.say({ bye: 1 });
});
// a busy machine can take a while to hang up
// a phone without signal says nothing and closes nothing. Two people who sit still would never have been told: the boat naps, and with every waking everybody looked fresh
test('a line that goes quiet is noticed, also on a quiet boat', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c); a.say({ bt: c, nm: 'Ann' }); b.say({ bt: c, nm: 'Bo' }); const beat = setInterval(() => { b.say('ping'); b.say({ hb: 1 }); }, 12e3);
  try { for (let i = 0; i < 120 && !b.crew[a.id]?.aw; i++) await wait(500); assert.equal(b.crew[a.id].aw, 1, 'nobody was told'); assert.ok(!b.crew[b.id].aw); a.say({ st: 1 }); await wait(500); assert.equal(b.crew[a.id].aw, 0, 'back again'); } finally { clearInterval(beat); } a.say({ bye: 1 }); b.say({ bye: 1 });
});
const shut = async p => { for (let i = 0; i < 100 && !p.closed; i++) await wait(50); };
test('junk, floods and strangers are turned away', async () => {
  const c = codeOf(); assert.equal((await sail(c, { make: 1, origin: 'https://elsewhere.example' })).closed, 403);
  const a = await sail(c, { make: 1 }), b = await sail(c); a.say('not json'); a.say('[]'); a.say('null');
  a.say({ nm: '<b>\u202eBoss</b> and a very long name', st: 'x', y: 1e99, ct: { k: '__proto__', w: 'x' }, evil: 1, __proto__: { q: 1 }, bt: 'other' }); await wait(200);
  const p = b.crew[a.id]; assert.ok(p.nm.length <= 16 && !/[<>\u202e]/.test(p.nm)); assert.equal(p.st, null); assert.equal(p.y, 7); assert.equal(p.ct, null); assert.equal(p.evil, undefined); assert.equal(p.bt, null);
  a.say('x'.repeat(7000)); await shut(a); assert.equal(a.closed, 4400);
  // what a phone had waiting while it was without a signal is no flood
  for (let i = 0; i < 200; i++) b.say({ st: i % 4 }); await wait(400); assert.equal(b.closed, 0);
  for (let i = 0; i < 900; i++) if (b.ws.readyState === 1) b.say({ st: i % 4 }); await shut(b); assert.equal(b.closed, 4400);
});
test('a ping is answered without waking the boat', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }); a.say('ping'); await wait(150); assert.ok(a.raw.includes('pong')); a.say({ bye: 1 });
});

// ── moving a saved game ──
const bag = (path = '', o = {}) => fetch(`http://${AT}/bag${path}`, { ...o, headers: { Origin: SITE, ...o.headers } });
test('a saved game with photos moves once, and only for the game', async () => {
  const big = JSON.stringify({ v: 1, save: { v: 1, cash: 5 }, photos: Array.from({ length: 24 }, (_, i) => ({ id: i, j: 'data:image/jpeg;base64,' + 'Ab9/'.repeat(5e4) + i })) });
  const r = await bag('', { method: 'POST', body: big }), { code } = await r.json(); assert.match(code, /^[a-hj-km-np-z2-9]{8}$/); assert.equal(r.headers.get('access-control-allow-origin'), SITE);
  assert.equal(await (await bag('/' + code)).text(), big, 'every byte arrives'); assert.equal((await bag('/' + code)).status, 200, 'still there until it is safely saved');
  assert.equal((await bag('/' + code, { headers: { Origin: 'https://elsewhere.example' } })).status, 403);
  assert.equal((await fetch(`http://${AT}/bag/${code}`)).status, 200, 'the game at the same address sends no Origin');
  assert.equal((await bag(`/${code}/done`, { method: 'POST' })).status, 200); assert.equal((await bag('/' + code)).status, 404);
  assert.equal((await bag('/zzzzzzzz')).status, 404); assert.equal((await bag('', { method: 'POST', body: 'x'.repeat(17e6) })).status, 413);
});
test('the game itself is served from the same address', async () => {
  const home = await fetch(`http://${AT}/`); assert.match(await home.text(), /<title>Big Bight/); assert.match(await (await fetch(`http://${AT}/boats`)).text(), /running/);
  const sw = await (await fetch(`http://${AT}/sw.js`)).text(); assert.ok(sw.includes("fetch(at(''),{cache"));
});

test('the code goes out before the boat does: friends wait at the dock', async () => {
  const c = codeOf(), a = await sail(c, { make: 1, max: 2 }), b = await sail(c); assert.equal(b.closed, 0);
  a.say({ max: 6 }); await wait(100); const d = await sail(c); assert.equal(d.closed, 0, 'a bigger boat has more seats');
  a.say({ zz: 1 }); await wait(300); a.say({ zz: 0 }); a.say({ bt: c, nm: 'Nick', tr: TRIP }); await until(() => b.crew[a.id].tr); assert.equal(b.crew[a.id].tr.p, 'catalina', 'the one who opened it is still captain');
  const e = codeOf(), h = await sail(e, { make: 1 }), w = await sail(e); h.say({ bye: 1 }); await wait(200); assert.equal(w.closed, 4404, 'nobody waits for a boat that is not coming');
});

// ── accounts ──
const me = async (what, q, o = {}) => { const r = await fetch(`http://${AT}/me/${what}`, { method: 'POST', body: JSON.stringify(q), headers: { Origin: SITE, 'CF-Connecting-IP': o.ip || '10.0.0.1', ...o.headers } }); return { status: r.status, ...(r.headers.get('content-type')?.includes('json') ? await r.json() : {}) }; };
const nm = () => 'T' + Math.random().toString(36).slice(2, 9);
test('make an account, save, and pick it up on another phone', async () => {
  const name = nm(), a = await me('new', { name }); assert.equal(a.status, 200); assert.match(a.uid, /^[A-HJKMNP-Z2-9]{4}(-[A-HJKMNP-Z2-9]{4}){2}$/);
  assert.equal((await me('new', { name: name.toUpperCase() })).no, 'taken', 'capitals do not make a new name');
  assert.equal((await me('in', { name, uid: a.uid })).save, null, 'nothing saved yet');
  const save = { v: 1, cash: 900, nick: '小李', caught: { calico: { n: 2, best: 3.1, at: 'catalina' } } }, s = await me('save', { name, uid: a.uid, rev: 0, save }); assert.equal(s.rev, 1);
  const b = await me('in', { name: name.toLowerCase(), uid: a.uid.toLowerCase().replace(/-/g, ' ') }); assert.equal(b.name, name); assert.deepEqual(b.save, save); assert.equal(b.rev, 1);
});
test('two phones at once: the later one is told, and nothing is lost by accident', async () => {
  const name = nm(), { uid } = await me('new', { name }); await me('save', { name, uid, rev: 0, save: { v: 1, cash: 1 } }); await me('save', { name, uid, rev: 1, save: { v: 1, cash: 2 } });
  const c = await me('save', { name, uid, rev: 1, save: { v: 1, cash: 99 } }); assert.equal(c.status, 409); assert.equal(c.no, 'newer'); assert.equal(c.save.cash, 2); assert.equal(c.rev, 2);
  assert.equal((await me('save', { name, uid, rev: 2, save: { v: 1, cash: 99 } })).rev, 3); assert.equal((await me('in', { name, uid })).save.cash, 99);
});
test('a wrong UID, a wrong name, a new UID, and leaving for good', async () => {
  const name = nm(), { uid } = await me('new', { name }), no = await me('in', { name, uid: 'AAAA-BBBB-CCCC' }), none = await me('in', { name: nm(), uid }); assert.equal(no.status, 403); assert.deepEqual(no, none, 'looks the same');
  const n = await me('uid', { name, uid }); assert.notEqual(n.uid, uid); assert.equal((await me('in', { name, uid })).status, 403); assert.equal((await me('in', { name, uid: n.uid })).status, 200);
  for (let i = 0; i < 40; i++) await me('in', { name, uid: 'AAAA-BBBB-CCC2' }); assert.equal((await me('in', { name, uid: 'AAAA-BBBB-CCC2' })).status, 429); assert.equal((await me('in', { name, uid: n.uid })).status, 200, 'guessing never locks the owner out');
  assert.equal((await me('gone', { name, uid: n.uid })).ok, 1); assert.equal((await me('in', { name, uid: n.uid })).status, 403); assert.equal((await me('new', { name })).status, 200, 'the name is free again');
});
test('names, sizes, strangers and too many new accounts', async () => {
  for (const name of ['', 'a', 'a b', '<b>x', 'x'.repeat(17), '..', 'admin', '客服', '\u202eboss!']) assert.ok((await me('new', { name })).status >= 400, name);
  assert.equal((await me('new', { name: '钓鱼的小李' + Math.floor(Math.random() * 1e6) })).status, 200); const name = nm(), { uid } = await me('new', { name });
  assert.equal((await me('save', { name, uid, rev: 0, save: 'hello' })).no, 'what'); assert.equal((await me('save', { name, uid, rev: 0, save: { v: 1, x: 'y'.repeat(4e5) } })).status, 413);
  assert.equal((await me('in', { name, uid }, { headers: { Origin: 'https://elsewhere.example' } })).status, 403);
  let ok = 0; for (let i = 0; i < 64; i++) ok += (await me('new', { name: nm() }, { ip: '10.9.9.9' })).status === 200; assert.equal(ok, 60);
});

test('the daily board: best counts, friends are picked out, codes stay private, odd days are refused', async () => {
  const day = new Date().toISOString().slice(0, 10), id = () => (Math.random().toString(36).slice(2) + 'abcdefghijklmnopqrst').slice(0, 20), post = async (b, d = day, o = SITE) => { const r = await fetch(`http://${AT}/daily/${d}`, { method: 'POST', headers: { Origin: o }, body: JSON.stringify(b) }); return [r.status, r.status === 403 ? null : await r.json()]; };
  const a = id(), b = id(), c = id();
  let [s, r] = await post({ id: a, n: 'Nick', w: 12.345, c: 'abcde' }); assert.equal(s, 200); assert.deepEqual(r.top[0], { p: 1, w: 12.35, me: 1 });
  await post({ id: b, n: '<b>Bo</b>', w: 20, c: 'fghjk' }); [, r] = await post({ id: a, n: 'Nick', w: 9, c: 'abcde', fr: ['fghjk'] });
  assert.equal(r.at, 2); assert.equal(r.of, 2); assert.equal(r.top[1].w, 12.35, 'a worse day must not count'); assert.equal(r.top[0].n, 'bBo/b'); assert.equal(r.fr.length, 2); assert.ok(!JSON.stringify(r).includes('fghjk'), 'a code got out'); assert.ok(!JSON.stringify(r).includes(b), 'an id got out');
  [, r] = await post({ id: c, fr: [] }); assert.ok(!JSON.stringify(r).includes('Bo') && !JSON.stringify(r).includes('Nick') && r.top.every(q => q.h >= 0 && q.h < 57600), 'a stranger sees what somebody typed'); assert.equal(r.of, 2, 'looking is not taking part'); assert.equal(r.at, 0); assert.equal(r.fr.length, 0);
  assert.equal((await post({ id: a, w: 5 }, '2020-01-01'))[0], 404); assert.equal((await post({ id: 'x', w: 5 }))[0], 400); assert.equal((await post({ id: a, w: 5 }, day, 'https://example.com'))[0], 403);
});

test('friends: online is told only to people who both know each other, and a call reaches them', async () => {
  const pal = async (b, o = SITE) => { const r = await fetch(`http://${AT}/pals`, { method: 'POST', headers: { Origin: o }, body: JSON.stringify(b) }); return [r.status, r.status === 200 ? await r.json() : null]; };
  const [a, b, c] = [codeOf(), codeOf(), codeOf()], k = x => 'key' + x + 'abcdefghijklmnop', A = { me: a, key: k('a'), nm: 'Nick', lk: [1, 2], st: 'sea', bt: a, pl: 'catalina' }, B = { me: b, key: k('b'), nm: '<b>Sam', lk: [3], st: 'home', bt: '', pl: 'catalina' }, C = { me: c, key: k('c'), nm: 'Who' };
  assert.deepEqual((await pal({ ...A, fr: [b] }))[1].fr, {}, 'nobody there yet'); await pal({ ...B, fr: [a] }); await pal({ ...C, fr: [a, b] });
  let [, r] = await pal({ ...A, fr: [b, c] }); assert.deepEqual(Object.keys(r.fr).sort(), [b, c].sort()); assert.equal(r.fr[b].on, 1); assert.equal(r.fr[b].nm, 'bSam'); assert.equal(r.fr[b].st, 'home');
  await pal({ ...A, fr: [b] }); [, r] = await pal({ ...C, fr: [a, b] }); assert.deepEqual(r.fr, {}, 'a stranger learned something');
  assert.deepEqual((await pal({ ...A, call: { to: b, k: 'sea', bt: a } }))[1], { called: 1 }); [, r] = await pal(B); assert.equal(r.calls.length, 1); assert.equal(r.calls[0].c, a); assert.equal(r.calls[0].bt, a); assert.equal(r.calls[0].nm, 'Nick'); assert.equal((await pal(B))[1].calls.length, 0, 'a call rings once');
  assert.equal((await pal({ ...C, call: { to: b, k: 'sea', bt: c } }))[1].called, 0, 'a stranger cannot call'); assert.equal((await pal({ ...A, call: { to: c, k: 'sea', bt: a } }))[0], 400);
  assert.equal((await pal({ ...A, key: k('z') }))[0], 403, 'another key on the same code'); assert.equal((await pal(A, 'https://elsewhere.example'))[0], 403); assert.equal((await pal({ me: 'x', key: k('a') }))[0], 400);
  await pal({ ...B, hid: 1 }); [, r] = await pal({ ...A, fr: [b] }); assert.equal(r.fr[b].on, 0); assert.equal(r.fr[b].at, undefined); await pal({ ...B, st: 'off' }); [, r] = await pal({ ...A, fr: [b] }); assert.equal(r.fr[b].on, 0); assert.ok(r.fr[b].at > 0); assert.equal(r.fr[b].bt, undefined);
});

test('friends: anybody can ask with a code, it waits for the other, and only a yes makes them friends', async () => {
  const pal = async b => { const r = await fetch(`http://${AT}/pals`, { method: 'POST', headers: { Origin: SITE }, body: JSON.stringify(b) }); return [r.status, r.status === 200 ? await r.json() : null]; };
  const [a, b, c] = [codeOf(), codeOf(), codeOf()], k = x => 'ask' + x + 'abcdefghijklmnop', A = { me: a, key: k('a'), nm: '<i>Nick', lk: [1, 2] }, B = { me: b, key: k('b'), nm: 'Sam' };
  assert.equal((await pal({ ...A, fr: [b], ask: b }))[1].asked, 0, 'no such player'); await pal(B); await pal({ ...B, st: 'off' });
  assert.equal((await pal({ ...A, fr: [b], ask: b }))[1].asked, 1); assert.equal((await pal({ ...A, fr: [b], ask: b }))[1].asked, 1); assert.deepEqual((await pal({ ...A, fr: [b] }))[1].fr, {}, 'asking alone tells nothing');
  let [, r] = await pal({ ...B, fr: [] }); assert.equal(r.asks.length, 1, 'twice is one'); assert.equal(r.asks[0].c, a); assert.equal(r.asks[0].nm, 'iNick'); assert.deepEqual(r.asks[0].lk, [1, 2]); assert.equal((await pal(B))[1].asks.length, 1, 'it waits for an answer');
  [, r] = await pal({ ...B, nay: [a] }); assert.equal(r.asks.length, 0); assert.deepEqual((await pal({ ...A, fr: [b] }))[1].fr, {}, 'a no is not a yes');
  await pal({ ...A, fr: [b], ask: b }); [, r] = await pal({ ...B, fr: [a] }); assert.equal(r.asks.length, 0); assert.equal(r.fr[a].on, 1); assert.equal((await pal({ ...A, fr: [b] }))[1].fr[b].on, 1); assert.equal((await pal({ ...A, fr: [b], ask: b }))[1].asked, 2);
  assert.equal((await pal({ ...A, fr: [b], ask: c }))[0], 400, 'whoever asks has them on the own list'); assert.equal((await pal({ ...A, key: k('z'), fr: [b], ask: b }))[0], 403);
  for (let i = 0; i < 19; i++) { const x = codeOf(); await pal({ ...A, fr: [x], ask: x }); } const x = codeOf(); assert.equal((await pal({ ...A, fr: [x], ask: x }))[1].asked, -1, 'enough for a day');
});

test('a catch carries how fat it is, pulled back to the game’s range, and a fish from an old game is unchanged', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c); a.say({ bt: c, nm: 'Nick', tr: TRIP });
  a.say({ ct: { k: 'bluefin', w: 130, n: 1, cf: 1.05 }, bg: { k: 'bluefin', w: 130, cf: .95 }, fh: { k: 'yellowtail', w: 20, n: 1, cf: 3 } });
  await until(() => b.crew[a.id]?.ct?.cf === 1.05); assert.equal(b.crew[a.id].bg.cf, .95); assert.equal(b.crew[a.id].fh.cf, 1.08, 'over the top is pulled back to 1.08');
  a.say({ ct: { k: 'calico', w: 3, n: 2 }, bg: { k: 'calico', w: 3, cf: 'fat' } });
  await until(() => b.crew[a.id]?.ct?.k === 'calico'); assert.equal(b.crew[a.id].ct.cf, undefined, 'a game that does not say sends nothing of it'); assert.equal(b.crew[a.id].bg.cf, undefined, 'nonsense is left out, not clamped into a fish');
  a.say({ fd: [0, 1, 100, 0, 0, 0], fx: [1, 100], fc: [1050], xc: [920], ca: [1, 100, 1080] });
  await until(() => b.crew[a.id]?.fc); assert.deepEqual(b.crew[a.id].fc, [1050], 'the deck fish carry theirs too'); assert.deepEqual(b.crew[a.id].xc, [920]); assert.deepEqual(b.crew[a.id].ca, [1, 100, 1080], 'and the one in the hands');
  a.say({ cf: 1.07 }); await until(() => b.crew[a.id]?.cf === 1.07); a.say({ cf: 2 }); await until(() => b.crew[a.id]?.cf === 1.08);
  for (const x of [a, b]) x.say({ bye: 1 });
});
test('only the captain takes somebody off the boat, they are told why, and that line stays off while the boat is out', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }); a.say({ bt: c, nm: 'Nick', tr: TRIP }); await wait(60);
  const b = await sail(c); b.say({ bt: c, nm: 'Sam' }); await until(() => a.crew[b.id]);
  b.say({ kick: a.id }); await wait(300); assert.ok(a.crew[b.id], 'a guest’s kick does nothing'); assert.equal(a.closed, 0); assert.equal(b.closed, 0);
  a.say({ kick: 99 }); await wait(200); assert.ok(a.crew[b.id], 'a kick at nobody does nothing');
  a.say({ kick: b.id }); await until(() => b.closed); assert.equal(b.closed, 4403, 'the line is told the captain took it off');
  await until(() => !a.crew[b.id]); assert.equal((await sail(c, { key: b.key })).closed, 4403, 'the same line is not let back on');
  const d = await sail(c); assert.equal(d.closed, 0, 'anybody else still can'); d.say({ bye: 1 });
  a.say({ bye: 1 }); await wait(250);
  const b2 = await sail(c, { make: 1, key: b.key }); assert.equal(b2.closed, 0, 'once the boat has gone home, the same line can open a fresh one'); b2.say({ bye: 1 });
});
test('a diver from the boat is seen by the others, and nothing else gets through with it', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c); a.say({ bt: c, nm: 'Nick', st: 0, tr: TRIP }); b.say({ bt: c, nm: 'Rick', st: 1, md: 7, dv: [2, 15, -148, -30, 157, -20, 1, 6] });
  await until(() => a.crew[b.id]?.dv); assert.deepEqual(a.crew[b.id].dv, [2, 15, -148, -30, 157, -20, 1, 6]);
  b.say({ dv: [1, 2, 3, 4, 5, 6, 7, 8, 9] }); await until(() => a.crew[b.id]?.dv === null); assert.equal(a.crew[b.id].dv, null);
  b.say({ dv: null, md: 0 }); await until(() => a.crew[b.id]?.md === 0); assert.equal(a.crew[b.id].dv, null); a.ws.close(); b.ws.close();
});

test('where the boat lies and that she is under way reach the others, and nothing longer does', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c), at = [240, -310, 0, 1, 157, 120, 5]; a.say({ bt: c, nm: 'Nick', st: 0, tr: { ...TRIP, at } });
  await until(() => b.crew[a.id]?.tr?.at); assert.deepEqual(b.crew[a.id].tr.at, at);
  b.say({ bt: c, nm: 'Rick', st: 1 }); a.say({ tr: { ...TRIP, at: [9e9, 'x', 0, 0, 0, 0, 0] } }); await until(() => b.crew[a.id]?.tr?.at?.[0] === 1500); assert.deepEqual(b.crew[a.id].tr.at, [1500, 0, 0, 0, 0, 0, 0]);
  a.say({ tr: { ...TRIP, at: [1, 2, 3, 4, 5, 6, 7, 8] } }); await until(() => b.crew[a.id]?.tr?.at === null); a.ws.close(); b.ws.close();
});

test('chips on the roulette table, the ball everybody plays, and a glass or a bath aboard reach the others', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c); a.say({ bt: c, nm: 'Nick', st: 0, tr: TRIP });
  b.say({ bt: c, nm: 'Rick', st: 1, md: 7, rc: [1, 180, 45, 5, 17, 20], rs: [1798529104387, 17, 6], bv: [1, 5, 10, 0, 1, -245, 91, 318] });
  await until(() => a.crew[b.id]?.rc); assert.deepEqual(a.crew[b.id].rc, [1, 180, 45, 5, 17, 20]); assert.deepEqual(a.crew[b.id].rs, [1798529104387, 17, 6]); assert.deepEqual(a.crew[b.id].bv, [1, 5, 10, 0, 1, -245, 91, 318]);
  b.say({ rc: null, bv: null }); await until(() => a.crew[b.id]?.rc === null); assert.equal(a.crew[b.id].bv, null);
  for (const x of [a, b]) x.say({ bye: 1 });
});

test('one table in White Waves: dishes, bites and who pays reach the others', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c), wt = [1, 2, 1798529104 % 1e6 | 0, 1, 0, 0, 96, 80, 2, 9999999, 4, 7, 12, 95, 52, 9999999, 2]; a.say({ bt: c, nm: 'Nick', st: 0, tr: TRIP });
  b.say({ bt: c, nm: 'Rick', st: 1, md: 8, wt }); await until(() => a.crew[b.id]?.wt); assert.deepEqual(a.crew[b.id].wt, wt);
  b.say({ wt: null }); await until(() => a.crew[b.id]?.wt === null);
  for (const x of [a, b]) x.say({ bye: 1 });
});

test('how somebody did up their hotel room reaches the others, and only four small numbers of it', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c); a.say({ bt: c, nm: 'Nick', st: 0, tr: TRIP });
  b.say({ bt: c, nm: 'Rick', st: 1, md: 9, rm: [4, 5, 2, 1] }); await until(() => a.crew[b.id]?.rm); assert.deepEqual(a.crew[b.id].rm, [4, 5, 2, 1]);
  b.say({ rm: [1, 2, 3, 4, 5] }); await until(() => a.crew[b.id]?.rm === null);
  b.say({ gm: [1, 1767000000000, 3, 1767000000001, 1, 1767000000002, 1, 1767000000003, 2, 1767000000004] }); await until(() => a.crew[b.id]?.gm); assert.deepEqual(a.crew[b.id].gm, [1, 1767000000000, 3, 1767000000001, 1, 1767000000002, 1, 1767000000003, 2, 1767000000004]);
  a.say({ hw: [62, 100, 14, 83, 187] }); await until(() => b.crew[a.id]?.hw); assert.deepEqual(b.crew[a.id].hw, [62, 100, 14, 83, 187], 'the weather over the hotel');
  b.say({ fu: [6, 2, 3, 1, 5, 0, 8, 4, 1] }); await until(() => a.crew[b.id]?.fu); assert.deepEqual(a.crew[b.id].fu, [6, 2, 3, 1, 5, 0, 8, 4, 1]);
  // the whole board game on the table in one list, and nothing longer
  const gb = [1, 1767000000000, ...Array(209).fill(1500)]; b.say({ gb }); await until(() => a.crew[b.id]?.gb); assert.deepEqual(a.crew[b.id].gb, gb); b.say({ gb: Array(231).fill(1) }); await until(() => a.crew[b.id]?.gb === null);
  // the slate of a game room, and games somebody saw end there
  { const wb = { n: ['', 'Mia', '*'], c: [3, 7, 1], w: 1, g: 129, z: 2 }; b.say({ wb, wc: [1767000000000, 2] }); await until(() => a.crew[b.id]?.wb); assert.deepEqual(a.crew[b.id].wb, wb); assert.deepEqual(a.crew[b.id].wc, [1767000000000, 2]); b.say({ wb: { n: Array(7).fill('x'), c: [] }, wc: null }); await until(() => !a.crew[b.id]?.wb); }
  for (const x of [a, b]) x.say({ bye: 1 });
});

test('how the captain painted the boat and her name reach the friends aboard, and nothing longer does', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c), bp = [6, 1, 3, 2, 2, 1, 1, 20, 3, 5, 2, 1];
  a.say({ bt: c, nm: 'Nick', st: 0, tr: { ...TRIP, p: 'slip' }, bp, bn: 'Lucky Ben' }); await until(() => b.crew[a.id]?.bp); assert.deepEqual(b.crew[a.id].bp, bp); assert.equal(b.crew[a.id].bn, 'Lucky Ben'); assert.equal(b.crew[a.id].tr.p, 'slip');
  a.say({ bp: [...bp, 1] }); await until(() => b.crew[a.id]?.bp === null);
  for (const x of [a, b]) x.say({ bye: 1 });
});

test('the snow car with its slide and four snowmobiles reach the others, and a fifth does not', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }), b = await sail(c), vc = [1798529104000, 172, 2030, 62, 80, 0, 3, 1, 1, -35], one = [0, 1798529104000, -334, 593, 85, 195, 100, 59], sm = [0, 1, 2, 3].flatMap(i => [i, ...one.slice(1)]);
  a.say({ bt: c, nm: 'Nick', st: 0, tr: TRIP }); b.say({ bt: c, nm: 'Rick', st: 1, cs: [6, 206, 401, 0, 11, 8, 0], vc, sm }); await until(() => a.crew[b.id]?.sm); assert.deepEqual(a.crew[b.id].sm, sm); assert.deepEqual(a.crew[b.id].vc, vc); assert.deepEqual(a.crew[b.id].cs, [6, 206, 401, 0, 11, 8, 0]);
  b.say({ sm: [...sm, ...one] }); await until(() => a.crew[b.id]?.sm === null);
  for (const x of [a, b]) x.say({ bye: 1 });
});

test('the hotel: everybody gets one room of their own, keeps it, and sees which are taken without learning whose', async () => {
  const go = async (b, o = SITE, house = 'mdr') => { const r = await fetch(`http://${AT}/hotel/${house}`, { method: 'POST', headers: { Origin: o }, body: JSON.stringify(b) }); return [r.status, r.status === 200 ? await r.json() : null]; };
  const who = (w, want) => ({ me: codeOf(), key: 'room' + w + 'abcdefghijklmnop', want }), A = who('a', 207), B = who('b', 207), C = who('c', 9999);
  const a = (await go(A))[1], b = (await go(B))[1], c = (await go(C))[1];
  assert.equal(a.room, 207, 'the number already on the door stays when it is free'); assert.equal(b.room, 201, 'somebody has it: the first free one'); assert.equal(c.room, 202);
  assert.deepEqual(c.taken, [201, 202, 207]); assert.deepEqual(Object.keys(c).sort(), ['room', 'taken'], 'nothing about who lives there');
  assert.equal((await go({ ...A, want: 203 }))[1].room, 207, 'one room each'); assert.equal((await go({ ...A, key: 'other' + 'abcdefghijklmnop' }))[0], 403, 'another key on the same code');
  // many at once, all wanting the same one, and the house goes on upstairs
  const L = await Promise.all([...Array(16)].map((_, i) => go(who('m' + i, 210)))), rooms = L.map(r => r[1].room); assert.equal(new Set([...rooms, 201, 202, 207]).size, 19, 'two got the same room: ' + rooms); assert.ok(rooms.includes(301) && !rooms.includes(217), String(rooms));
  assert.equal((await go(A, 'https://elsewhere.example'))[0], 403); assert.equal((await go(A, SITE, 'ritz'))[0], 404); assert.equal((await go({ me: 'x', key: A.key }))[0], 400);
});

test('the hotel: with the right code of a door you see how the room looks, a few wrong ones and it is over for an hour', async () => {
  const go = async b => { const r = await fetch(`http://${AT}/hotel/mdr`, { method: 'POST', headers: { Origin: SITE }, body: JSON.stringify(b) }); return [r.status, await r.json()]; };
  const who = w => ({ me: codeOf(), key: 'visit' + w + 'abcdefghijklmnop' }), A = who('a'), B = who('b'), look = { rm: [1, 2, 0, 1], rt: [5, 0, 1], fu: [0, 1, 2], gm: [1, 1767000000000, 4], gr: [7, 0, 2], col: 3, nm: 'Nick', x: { y: 1 } };
  const no = (await go(A))[1].room; await go(B); const visit = (lk, b = B) => go({ ...b, op: 'visit', room: no, lk });
  assert.equal((await visit(111))[1].no, 'none', 'no lock, no visitors'); assert.equal((await go({ ...A, op: 'look', lk: 4711, look }))[1].ok, 1); assert.equal((await go({ ...A, key: 'other' + 'abcdefghijklmnop', op: 'look', lk: 1, look }))[1].no, 'key', 'only the owner sets it');
  const r = (await visit(4711))[1]; assert.deepEqual(r, { look: { rm: [1, 2, 0, 1], rt: [5, 0, 1], fu: [0, 1, 2], gm: [1, 1767000000000, 4], gr: [7, 0, 2], col: 3 } }, 'numbers only, and nothing about who lives there');
  assert.equal((await go({ ...who('c'), op: 'visit', room: no, lk: 4711 }))[1].no, 'key', 'only guests of the house'); assert.equal((await go(A))[1].room, no, 'the room stays theirs');
  for (let i = 0; i < 12; i++) assert.equal((await visit(100 + i))[1].no, 'code'); assert.deepEqual(await visit(4711), [429, { no: 'slow' }]);
  await go({ ...A, op: 'look', lk: 0, look: null }); const D = who('d'); await go(D); assert.equal((await visit(4711, D))[1].look, undefined, 'the lock is off, nobody looks in');
});

test('friends: messages wait for whoever is away, both keep the talk, and nobody else can write or read', async () => {
  const pal = async b => { const r = await fetch(`http://${AT}/pals`, { method: 'POST', headers: { Origin: SITE }, body: JSON.stringify(b) }); return [r.status, r.status === 200 ? await r.json() : null]; };
  const [a, b, c] = [codeOf(), codeOf(), codeOf()], k = x => 'msg' + x + 'abcdefghijklmnop', A = { me: a, key: k('a'), nm: 'Nick', lk: [1, 2] }, B = { me: b, key: k('b'), nm: 'Sam' }, C = { me: c, key: k('c'), nm: 'Who' }, line = (to, t, id) => ({ say: { to, t, id } });
  await pal({ ...A, fr: [b] }); await pal(B); assert.equal((await pal({ ...A, ...line(b, 'hi', 'aaaaaa') }))[1].said, 0, 'asking to be friends is not enough');
  await pal({ ...B, fr: [a], st: 'off' }); const s = (await pal({ ...A, ...line(b, 'see you at the <dock>\u202e', 'aaaaa1') }))[1].said; assert.ok(s > 0); assert.equal((await pal({ ...A, ...line(b, 'again', 'aaaaa1') }))[1].said, s, 'twice is one'); await pal({ ...A, ...line(b, 'x'.repeat(300), 'aaaaa2') });
  let [, r] = await pal(B); assert.equal(r.news.length, 1); assert.equal(r.news[0].c, a); assert.equal(r.news[0].n, 2); assert.equal(r.news[0].nm, 'Nick'); assert.equal(r.news[0].t.length, 200); assert.equal((await pal(B))[1].news.length, 1, 'it stays new until it is read'); assert.equal((await pal({ ...A, talk: { w: b } }))[1].read, null, 'not read yet');
  [, r] = await pal({ ...B, talk: { w: a } }); assert.deepEqual(r.talk.map(x => [x.me, x.t.slice(0, 21)]), [[0, 'see you at the <dock>'], [0, 'x'.repeat(21)]]); assert.equal((await pal(B))[1].news.length, 0, 'read');
  await pal({ ...B, ...line(a, 'on my way', 'bbbbb1') }); [, r] = await pal({ ...A, talk: { w: b } }); assert.deepEqual(r.talk.map(x => x.me), [1, 1, 0]); assert.equal(r.read.id, 'aaaaa2', 'read up to there'); await pal({ ...A, ...line(b, 'one more', 'aaaaa3') }); assert.equal((await pal({ ...A, talk: { w: b } }))[1].read.id, 'aaaaa2', 'the new one is not'); assert.equal((await pal({ ...C, talk: { w: a } }))[1].read, null, 'nobody else is told'); assert.equal((await pal({ ...A, talk: { w: b, from: r.talk[1].at } }))[1].talk.length, 2, 'only what came since');
  await pal({ ...C, fr: [a, b] }); assert.equal((await pal({ ...C, ...line(b, 'hello', 'ccccc1') }))[1].said, 0, 'a stranger can not write'); assert.deepEqual((await pal({ ...C, talk: { w: a } }))[1].talk, []); assert.equal((await pal({ ...A, ...line(c, 'hello', 'ccccc2') }))[0], 400); assert.equal((await pal({ ...A, key: k('z'), talk: { w: b } }))[0], 403);
  await pal({ ...A, talk: { w: b, gone: 1 } }); assert.equal((await pal({ ...A, talk: { w: b } }))[1].talk.length, 0); assert.equal((await pal({ ...B, talk: { w: a } }))[1].talk.length, 4, 'the other copy stays');
  let no = 0; for (let i = 0; i < 24; i++) no += (await pal({ ...B, ...line(a, 'n' + i, 'dddd' + String(i).padStart(2, '0')) }))[1].said === -1; assert.ok(no >= 4, 'no flood'); await pal({ ...A, fr: [] }); assert.equal((await pal({ ...A }))[1].news.length, 0, 'nothing from whoever was taken off the list');
});

test('friends: the number of your room goes to friends only', async () => {
  const pal = async b => (await fetch(`http://${AT}/pals`, { method: 'POST', headers: { Origin: SITE }, body: JSON.stringify(b) })).json();
  const [a, b, c] = [codeOf(), codeOf(), codeOf()], k = x => 'rooms' + x + 'abcdefghijklmnop', A = { me: a, key: k('a'), nm: 'Ben', st: 'home', hr: 305 }, B = { me: b, key: k('b'), nm: 'Mia', st: 'home', hr: 5 };
  await pal({ ...A, fr: [b] }); await pal({ ...B, fr: [a] }); assert.equal((await pal({ ...B, fr: [a] })).fr[a].hr, 305); assert.equal((await pal({ ...A, fr: [b] })).fr[b].hr, undefined, 'no such room'); assert.deepEqual((await pal({ me: c, key: k('c'), nm: 'Who', fr: [a] })).fr, {});
});
