// The boat server, run for real on this computer. Run with: npm install && npm test
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';

const PORT = 8791, AT = `localhost:${PORT}`, SITE = 'https://htwu1998.github.io', wait = ms => new Promise(r => setTimeout(r, ms));
let srv, n = 0;
const codeOf = () => { let c = '', x = Date.now() % 1e6 * 100 + n++; for (let i = 0; i < 5; i++) { c += 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]; x = Math.floor(x / 31); } return c; };
before(async () => {
  srv = spawn('npx', ['wrangler', 'dev', '--cwd', '..', '--port', PORT, '--inspector-port', '0', '--persist-to', `/tmp/boat-test-${process.pid}`], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'ignore', detached: true });
  for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://${AT}/`)).ok) return; } catch { } await wait(500); }
  throw Error('the server did not start');
});
after(() => { try { process.kill(-srv.pid); } catch { } });

// one player
function sail(code, { make = 0, max = 4, key, origin = SITE } = {}) {
  const me = { key: key || 'key-' + Math.random().toString(36).slice(2).padEnd(14, 'x'), crew: {}, raw: [], closed: 0 };
  me.ws = new WebSocket(`ws://${AT}/boat/${code}?key=${me.key}&make=${make}&max=${max}`, { origin });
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
test('a code nobody opened, a code in use, and a full boat', async () => {
  const c = codeOf(); assert.equal((await sail(c)).closed, 4404);
  const a = await sail(c, { make: 1, max: 3 }); assert.equal((await sail(c, { make: 1 })).closed, 4409);
  const b = await sail(c), d = await sail(c); assert.equal((await sail(c)).closed, 4429);
  b.say({ bye: 1 }); await wait(150); const e = await sail(c); assert.equal(e.closed, 0); for (const x of [a, d, e]) x.say({ bye: 1 });
});
test('fifteen on a party boat, never sixteen', async () => {
  const c = codeOf(), L = [await sail(c, { make: 1, max: 15 })]; for (let i = 0; i < 14; i++) L.push(await sail(c));
  assert.ok(L.every(x => !x.closed)); assert.equal((await sail(c)).closed, 4429);
  L.forEach((x, i) => x.say({ bt: c, nm: 'P' + i, st: i })); await wait(400);
  for (const x of L) assert.equal(Object.values(x.crew).filter(p => p.nm).length, 15); L.forEach(x => x.say({ bye: 1 }));
});
test('the captain puts the phone away to send the code, and a friend can still board', async () => {
  const c = codeOf(), a = await sail(c, { make: 1 }); a.say({ bt: c, nm: 'Nick', tr: TRIP }); a.say({ zz: 1 }); await wait(100); a.ws.terminate(); await wait(300);
  const b = await sail(c); assert.equal(b.closed, 0); assert.equal(b.crew[a.id].tr.p, 'catalina'); b.say({ bt: c, nm: 'Sam' });
  await wait(5600); assert.equal(b.crew[a.id].aw, 1, 'shown as away');
  const a2 = await sail(c, { key: a.key, make: 1 }); assert.equal(a2.id, a.id, 'same seat'); await wait(200);
  assert.equal(b.crew[a.id].aw, 0); assert.ok(b.crew[a.id].j < b.crew[b.id].j, 'still captain'); a2.say({ bye: 1 }); b.say({ bye: 1 });
});
test('junk, floods and strangers are turned away', async () => {
  const c = codeOf(); assert.equal((await sail(c, { make: 1, origin: 'https://elsewhere.example' })).closed, 403);
  const a = await sail(c, { make: 1 }), b = await sail(c); a.say('not json'); a.say('[]'); a.say('null');
  a.say({ nm: '<b>\u202eBoss</b> and a very long name', st: 'x', y: 1e99, ct: { k: '__proto__', w: 'x' }, evil: 1, __proto__: { q: 1 }, bt: 'other' }); await wait(200);
  const p = b.crew[a.id]; assert.ok(p.nm.length <= 16 && !/[<>\u202e]/.test(p.nm)); assert.equal(p.st, null); assert.equal(p.y, 7); assert.equal(p.ct, null); assert.equal(p.evil, undefined); assert.equal(p.bt, null);
  a.say('x'.repeat(4000)); await wait(200); assert.equal(a.closed, 4400);
  for (let i = 0; i < 200; i++) if (b.ws.readyState === 1) b.say({ st: i % 4 }); await wait(300); assert.equal(b.closed, 4400);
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
