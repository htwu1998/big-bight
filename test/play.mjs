// Plays the built game the way a person would: a normal trip, then all nine mini games, with touch.
//   sh src/build.sh && node test/play.mjs            Chrome's engine
//   node test/play.mjs webkit                        Safari's engine
//   node test/play.mjs chromium traps num            only some parts
// Needs once: npm i --no-save playwright && npx playwright install --with-deps chromium webkit
// DIR=folder tests another build. CHROME=path uses an installed Chrome. Pictures of failures land in test/out.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(process.env.DIR || path.join(here, '..')), OUT = path.join(here, 'out');
const [eng = 'chromium', ...only] = process.argv.slice(2);
const pw = createRequire(process.env.PW || import.meta.url)('playwright');
let calm = null;
const want = k => !only.length || only.includes(k);
const W = 844, H = 390, sleep = ms => new Promise(r => setTimeout(r, ms));

const TYPES = {html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png', webmanifest: 'application/manifest+json'};
const missing = [];
const srv = http.createServer((q, r) => {
  const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html';
  fs.readFile(path.join(DIR, f), (e, d) => {
    if (e) { if (f !== 'favicon.ico') missing.push(f); r.writeHead(404); return r.end(); }
    r.writeHead(200, {'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream'}); r.end(d);
  });
}).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));

const results = [];
let page, cdp, errors = [];
const check = (ok, what) => { if (!ok) throw new Error(what); };
const ev = (f, a) => page.evaluate(f, a);
const TRAIL = [];   // what was waited for last, so a wait that fails says where in the part it stood
async function until(f, what, ms = 60000, a) {
  await page.waitForFunction(f, a, {timeout: ms, polling: 100}).catch(() => { throw new Error('gave up waiting: ' + what + (TRAIL.length ? ' (after: ' + TRAIL.slice(-3).join(' > ') + ')' : '')); }); TRAIL.push(what); if (TRAIL.length > 6) TRAIL.shift();
}
async function part(name, f) {
  if (!want(name)) return;
  const t = Date.now(); errors = []; missing.length = 0; let bad = '';
  try { await f(); check(!errors.length, 'errors on the page: ' + errors.slice(0, 3).join(' / ')); check(!missing.length, 'files not found: ' + missing.slice(0, 5).join(', ')); }
  catch (e) { bad = String(e.message).split('\n')[0].slice(0, process.env.ALL ? 4000 : 400); if (errors.length && !bad.startsWith('errors on')) bad += ' | errors on the page: ' + errors.slice(0, 3).join(' / ').slice(0, 500); fs.mkdirSync(OUT, {recursive: true}); await page.screenshot({path: path.join(OUT, `${eng}-${name}.png`), timeout: 60000}).catch(() => {}); }
  results.push([name, bad]); console.log(`${bad ? 'FAIL' : 'ok  '} ${name} ${Math.round((Date.now() - t) / 1000)}s${bad ? '  ' + bad : ''}`);
}

// ── one finger. Chrome gets real touch events; Safari's engine here only takes a pointer
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts.map(([x, y]) => ({x, y, id: 0}))});
// a finger waits until a loading picture is gone, as anybody would
const clear = () => until(() => !document.querySelector('#ldv:not(.off), #yld:not(.off), #lzv:not(.off), #rdv:not(.off)'), 'the loading picture to go', 60000);
const down = async (x, y) => { await clear(); if (cdp) return touch('touchStart', [[x, y]]); await page.mouse.move(x, y); await page.mouse.down(); };
const move = (x, y) => cdp ? touch('touchMove', [[x, y]]) : page.mouse.move(x, y);
const up = () => cdp ? touch('touchEnd', []) : page.mouse.up();
async function tap(q, hold = 60) {
  await until(q => { const e = document.querySelector(q); return e && e.getClientRects().length; }, q + ' to show', 30000, q); await clear();
  // a row of buttons can still be filling or sliding, and the finger would come down on the one next to it: wait until it stands still
  await ev(async q => { let was = '', same = 0; for (let i = 0; i < 40 && same < 3; i++) { const e = document.querySelector(q); e?.scrollIntoView({block: 'center'}); const r = e?.getBoundingClientRect(), k = r ? [r.x, r.y, r.width].map(Math.round).join() : ''; same = k && k === was ? same + 1 : 0; was = k; await new Promise(d => setTimeout(d, 50)); } }, q);
  const [x, y, by] = await ev(q => { const e = document.querySelector(q); e.scrollIntoView({block: 'center'}); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, h = document.elementFromPoint(x, y); return [x, y, e.contains(h) ? '' : h ? h.id || h.className || h.tagName : 'nothing']; }, q);
  check(!by, `${q} is covered by ${by}`); await down(x, y); await sleep(hold); await up(); await sleep(300);
}
const drag = async (n = 10) => { for (let i = 0; i < n; i++) { await move(W * (.5 + .2 * Math.sin(i / 2)), H * (.55 - .15 * Math.cos(i / 2))); await sleep(110); } };

// ── is the 3D picture really being drawn, and is it a new picture?
let titlePic;
const look = () => ev(() => {
  const n = R3.info.render.frame; if (SH.on) shopTick(.016); else if (RIDE.on) filmTick(.016, 1); else if (MG.on) miniTick(.016); else if (G.on) draw3(.016); else titleTick(.016, 1);
  const c = document.createElement('canvas'); c.width = 48; c.height = 24; const x = c.getContext('2d'); x.drawImage(R3.domElement, 0, 0, 48, 24);
  const d = x.getImageData(0, 0, 48, 24).data, px = []; for (let i = 0; i < d.length; i += 4) px.push(d[i], d[i + 1], d[i + 2]);
  return {passes: R3.info.render.frame - n, px};
});
const apart = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
async function drawn(where) { await clear();
  const p = await look(), avg = p.px.reduce((s, v) => s + v, 0) / p.px.length;
  check(p.passes > 0, `${where}: the 3D scene is not drawn`);
  check(p.px.some(v => Math.abs(v - avg) > 12), `${where}: the picture is one flat color`);
  if (titlePic) check(apart(p.px, titlePic) > 6, `${where}: still shows the title picture`);
  return p.px;
}

const browser = await pw[eng].launch(eng === 'chromium' ? {executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']} : {});
async function open(save) {
  await page?.context().close(); titlePic = null;
  const c = await browser.newContext({viewport: {width: W, height: H}, hasTouch: true, isMobile: true, serviceWorkers: 'block'}); page = await c.newPage();
  // there is no boat server in this test (server/ has its own), and Safari reports the refused call as an error
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && !/Failed to load resource|ERR_|fonts\.|127\.0\.0\.1:8787/.test(m.text()) && errors.push(m.text().slice(0, 300)));
  await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort()); cdp = eng === 'chromium' ? await c.newCDPSession(page) : null;
  await page.addInitScript(s => { try { if (!localStorage.getItem('big-bight-save')) localStorage.setItem('big-bight-save', s); } catch {} }, JSON.stringify({v: 1, film: 0, cash: 3000, pts: 2500, place: 'catalina', hour: 10, month: 8, sky: 'clear', snd: 1, casts: 40, tips: {off: 1}, ...save}));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`, {timeout: 120000});
}
async function ready() {
  await until(() => typeof PPL !== 'undefined' && PPL.ok && POV.ok, 'the people and boats to load', 120000);
  await until(() => TT.on && !document.querySelector('#tmini').hidden, 'the title menu'); await sleep(800); titlePic = (await look()).px;
}
const money = async () => { const c = await ev(() => S.cash); check(Number.isFinite(c), 'the wallet is not a number: ' + c); return c; };

// ───────── the very first thing a new player sees: the fishing license ─────────
if (want('license')) {
  await open({casts: 0, cash: 0, pts: 0, tips: {}}); await part('license', async () => {
    await until(() => typeof LIC !== 'undefined' && LIC.on && PPL.ok && !!LIC.m, 'the license form', 120000); await tap('#lics'); check(await ev(() => !$('lice').hidden), 'no word about the missing name');
    await ev(() => { const n = $('licn'); n.value = 'Tester' + Date.now() % 1e6; n.oninput(); }); await tap('[data-s="f"]'); await tap('[data-b="4"]'); check(await ev(() => $('licn').value.startsWith('Tester')), 'the name was lost');
    await tap('#lics'); await until(() => LIC.step === 'card', 'the finished license', 30000); const y0 = await ev(() => { $('licf').scrollIntoView({block: 'center'}); return $('licf').getBoundingClientRect().y; }); check(await ev(() => { const l = lookOf(S.look); return sexOf(l) === 'f' && l.build === 4 && S.nick.startsWith('Tester') && !!S.lic; }), 'the license was not saved'); await sleep(1500); check(Math.abs(await ev(() => $('licf').getBoundingClientRect().y) - y0) < 2, 'the card flying in let the page scroll, and the button moved');
    await tap('#licf'); await until(() => G.on && !LIC.on, 'to be on the water'); await ev(() => { coHide?.(); }).catch(() => {});
  });
}

// ───────── the first trip teaches, as much as each player needs and no more ─────────
if (want('tutor')) {
  await open({casts: 0, cash: 0, pts: 0, tips: {}, lic: 1}); await ready(); await part('tutor', async () => {
    // one player who does everything right, one who gets it wrong first. Both must land a fish and both must be left alone in the end
    for (const good of [1, 0]) {
      await ev(() => { if (TT.on) titleOut(1); if (G.on) { S.trip = null; openMapNow(); } RIG().cond = 1; S.tut = null; Object.assign(S, {casts: 0, caught: {}, place: 'catalina', boat: 'skiff', hour: 8}); openFish(); }); await sleep(900);
      check(await ev(() => TU.on && S.tut.st === 'on'), 'the lessons do not start for a new player'); await ev(() => tuStep(.1)); check(await ev(() => !$('tut').hidden && $('tutt').textContent.length > 6 && $('coach').hidden), 'the first cast has no words');
      const r = await ev(good => { const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; let help = 0, slow = 0, n = 0, wrong = 0, miss = 0; const dt = 1 / 30;
        for (; n < 160000 && S.tut.st === 'on'; n++) { G.out = 0; step(dt); if (G.mode === 'card') { settle(1); continue; } const k = TU.k, F = G.F; if (!$('tut').hidden) help++; if (TU.sl < .9) slow++;
          if (G.mode === 'idle') { if (!G.hold && !(G.lock > 0)) { if (k === 'look' && good) { G.yawT += .4; step(dt); } tuCheck(); if (S.tut.st === 'on') press(); } }
          else if (G.mode === 'wind') { if (G.pow > .85) release(); } else if (G.mode === 'sink') { if (G.stuck) { G.stuck = null; } if (G.bite?.st === 'tap' && !good && wrong < 1) { wrong++; if (G.bite.t > .3) press(); release(); } else if (biteOn(G.bite)) { if (!good && miss < 1) { if (G.bite.st === 'late') miss++; } else { press(); release(); } } else if (G.hold) release(); }
          else if (F) { G.lion = null; const c = CUES[F.mood][1] === 1; if (!good && S.tut.n.ease === undefined) { if (!G.hold) press(); } else if (c !== G.hold) c ? press() : release(); } }
        window.requestAnimationFrame = raf; const o = [S.tut.st, S.tut.fish, Object.values(S.tut.n).reduce((a, b) => a + b, 0), help, slow, n]; coachOut(); return o; }, good); await sleep(1600); await ev(() => { while (CO.now) coachOut(); RIG().cond = 1; });
      check(r[0] === 'done' && r[1] >= 2, `the lessons never end: ${r}`); if (good) calm = r; else check(r[2] > 0 && r[4] > calm[4], `a player with mistakes gets no more help: ${calm} and ${r}`);
    }
    await ev(() => { S.trip = null; openMapNow(); openFish(); }); await sleep(600); check(await ev(() => !TU.on && $('tut').hidden), 'the lessons come back after they are done');
  });
}

// ───────── a normal trip, on the settings everybody starts with ─────────
if (['title', 'friends', 'dress', 'trip', 'reel', 'strike', 'losses', 'depths', 'boats', 'landing', 'people', 'mates', 'photo', 'box', 'light', 'tidy', 'ready'].some(want)) {
  await open({});
  if (!want('title')) await ready();
  await part('title', async () => { await ready(); titlePic = null; await drawn('title');
    // every way in is on the screen, none covers another, and the clock keeps to its corner
    const v = page.viewportSize(); for (const [w, h] of [[390, 664], [952, 538], [844, 390], [820, 1180], [v.width, v.height]]) { await page.setViewportSize({ width: w, height: h }); await sleep(500);
      const bad = await ev(() => { const P = [...document.querySelectorAll('#tmenu>button,#topt>button,#tclk')].map(e => [e.id, e.getBoundingClientRect()]).filter(q => q[1].width), o = []; P.forEach(([n, r], i) => { if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) o.push(n + ' is off the screen'); P.slice(0, i).forEach(([m, q]) => r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1 && o.push(n + ' on ' + m)); }); return P.length < 8 ? 'buttons are missing' : o.join(', '); }); check(!bad, `the start screen at ${w}x${h}: ${bad}`); } });
  await part('dress', async () => {
    // every shoe, the padded jackets and the winter pants, on a man and on a woman
    await until(() => PPL.ok, 'the people'); const was = await ev(() => { titleOut(1); const l = JSON.stringify(S.look); panel('me'); return l; });
    for (const sex of ['m', 'f']) { await ev(s => document.querySelector(`[data-sex="${s}"]`).click(), sex); check(await ev(s => sexOf(lookOf(S.look)) === s, sex), 'the body did not change');
      for (const [k, L] of [['boot', [...Array(15).keys()]], ['top', [5, 6]], ['bot', [3]]]) for (const v of L) { await ev(([k, v]) => document.querySelector(`[data-look="${k}"][data-v="${v}"]`).click(), [k, v]);
        const n = await ev(([k, v]) => { const c = $('mebig'), g = person(S.look, 'stand', {small: 1}); let a = 0; g.traverse(q => { if (q.userData.shoe && q.geometry.attributes.position.count > 20) a++; }); freeP(g); return [lookOf(S.look)[k] === v, a >= 2, c.width > 0, unpackLook()]; function unpackLook() { return lookOf(packLook())[k] === v; } }, [k, v]); check(n.every(Boolean), `${k} ${v} on ${sex}: ${n}`); } }
    await ev(l => { S.look = JSON.parse(l); save(); closePanel(1); }, was);
  });
  await part('trip', async () => {
    await ev(() => titleOut(1)); await sleep(500);
    // the chart opens with nothing picked, and looking at the lakes picks nothing either
    const none = () => ev(() => !$('sail').getClientRects().length && !$('pname').getClientRects().length); check(await none(), 'an island is picked before you tap one'); await tap('#tlake'); await sleep(700); check(await none() && await ev(() => S.place === 'catalina' && !$('pin-tahoe').hidden && $('pin-catalina').hidden), 'the lakes tab picks a lake'); await tap('#tsea'); await sleep(700);
    // on a wide screen the chart has the full height, and no name sits on a button, on another name or off the edge
    { const v = page.viewportSize(); for (const [w, h] of [[952, 538], [844, 390], [1180, 820], [v.width, v.height]]) { await page.setViewportSize({ width: w, height: h }); await sleep(500); await ev(() => moveChart(1)); await sleep(300);
      const bad = await ev(() => { const R = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, P = [...document.querySelectorAll('.pin:not([hidden]) b')].map(e => [e.textContent, R(e)]), B = ['bar2', 'card', 'ava', 'cash1'].map(i => [i, R($(i))]), o = []; P.forEach(([n, r], i) => { if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) o.push(n + ' is off the screen'); if (wideMap()) for (const [m, q] of B) if (hit(r, q)) o.push(n + ' on ' + m); P.slice(0, i).forEach(([m, q]) => hit(r, q) && o.push(n + ' on ' + m)); }); return o.join(', '); }); check(!bad, `the chart at ${w}x${h}: ${bad}`); } }
    await tap('#pin-clemente'); await sleep(700); check(await ev(() => S.place === 'clemente' && $('sail').getClientRects().length > 0), 'tapping an island does not open it'); const still = () => until(() => { const g = goalView(); return Math.abs(vb.s - g.s) < 1e-6 && Math.abs(vb.y - g.y) < .01; }, 'the chart to come to rest', 20000); await still(); await tap('#pin-catalina'); await sleep(700); await still(); await tap('#sail'); for (let i = 0; i < 60 && await ev(() => !G.on && !RIDE.on); i++) { if (await ev(() => !!open && $('pgo').getClientRects().length > 0)) await tap('#pgo'); await sleep(900); }
    await until(() => G.on && !RIDE.on, 'the boat to reach the spot'); await until(() => /idle|ready|aim/.test(G.mode) || G.mode, 'the rod'); await sleep(600); await drawn('on the boat');
    const [x, y] = await ev(() => { const r = $('act').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await down(x, y); await sleep(1300); await up(); await until(() => G.mode === 'sink', 'the cast to land', 90000);
    // this simple angler never walks with the fish, and lets the line go loose, so it loses about every second fish. Give it seven tries
    let end; for (let n = 0; n < 7 && end?.[0] !== 'card'; n++) {
    await ev(n => { if (n) { lostOff(); G.lock = 0; G.D = 150; G.L = {h: 60, d: 60, still: 0}; G.E = rigEnd(); G.mode = 'sink'; } G.bite = {k: 'yellowtail', w: 14, st: 'take', t: 0, win: 60}; ui(); }, n); await down(x, y); await sleep(400); await up(); await until(() => G.mode === 'fight' && G.F, 'the hook to set');
    await drawn('fighting a fish');
    // fight without the picture, so it does not depend on how fast this machine draws
    end = await ev(() => { G.lion = null; for (let i = 0; i < 15000 && G.F; i++) { const F = G.F; CUES[F.mood][1] && F.ten / F.q.B < .7 ? G.hold || press() : release(); step(1 / 30); } release(); for (let i = 0; i < 900 && G.mode !== 'card' && G.mode !== 'idle'; i++) step(1 / 30); return [G.mode, G.catch?.w, G.catch?.cash]; });
    }
    check(end[0] === 'card' && end[1] > 0, 'the fish never reached the boat: ' + JSON.stringify(end)); check(Number.isFinite(end[2]), 'the fish has no price');
    await tap('#keep'); await money(); // a lesson may pop up just now, over the button. It is put away like a player would do it
    for (let i = 0; i < 4 && await ev(() => G.on); i++) { await until(() => CO.now !== 'leave' || !$('coach').hidden, 'the coach'); await ev(() => { while (CO.now && CO.now !== 'leave') coachOut(1); }); if (await ev(() => CO.now !== 'leave')) await ev(() => $('back').click()); await until(() => !G.on || CO.now, 'the question before heading in'); if (await ev(() => CO.now === 'leave')) await tap('#coach .go.alt'); await sleep(600); }
    await until(() => !G.on, 'the trip to end');
  });
  await part('friends', async () => {
    if (await ev(() => TT.on)) await tap('#tfri'); else await ev(() => { if (G.on) goHome(); if (open) closePanel(1); panel('friends'); }); await until(() => open === 'friends' && !!$('bcode'), 'the page to join a boat');
    // letter by letter, the way a person types it. Lower case, a space, and a letter that codes never use
    await tap('.hull'); await page.keyboard.type('k7 o'); check(await ev(() => $('frn').innerText.replace(/\s/g, '') === 'K7' && /never use/.test($('nst').textContent)), 'typing a code: ' + await ev(() => $('frn').innerText + '|' + $('nst').textContent));
    check(await ev(() => $('pbody').querySelector('.frj .go').disabled), 'Join is on before the code is whole'); await page.keyboard.type('mzq'); await until(() => NET.want === 'k7mzq' || /k7mzq/i.test($('nst')?.textContent || '') || !!$('nst')?.textContent, 'the fifth letter to join by itself');
    // a whole invite works in the same place
    await ev(() => { frStop(); const i = $('bcode'); window.gotCode = ''; const j = frJoin; frJoin = c => { window.gotCode = codeIn(c); frJoin = j; }; i.value = 'Come fish https://bigbight.app/#boat-ab23c now'; i.oninput(); }); await until(() => window.gotCode === 'ab23c', 'a pasted link to be read');
    // opening a boat leads to the plan, with the code on the bow
    await ev(() => { frStop(); [...document.querySelectorAll('.frp .go')].find(b => /Open a boat/.test(b.textContent)).click(); }); await until(() => open === 'trip' && !!document.querySelector('[data-fp0="where"].open'), 'the places to come first'); await ev(() => document.querySelector('[data-pl="who"]').click()); await until(() => open === 'trip' && $('tcode') && /^[A-Z2-9]{5}$/.test($('tcode').innerText.replace(/\s/g, '')) && $('tcode').innerText.replace(/\s/g, '') === codeUp(), 'a boat code on the trip page');
    // every line of the plan opens, one at a time, and says what is picked
    for (const k of await ev(() => [...document.querySelectorAll('[data-pl]')].map(b => b.dataset.pl).filter(k => k !== 'rig'))) { await ev(k => { FPL.open = ''; renderPanel(); document.querySelector(`[data-pl="${k}"]`).click(); }, k); check(await ev(k => { const L = document.querySelectorAll('.fpx'); return L.length === 1 && L[0].textContent.length > 8 && !!L[0].closest(`[data-fp0="${k}"]`) && [...document.querySelectorAll('.fph b')].every(b => b.textContent && !/undefined|NaN|null/.test(b.textContent)); }, k), 'the plan line ' + k); }
    await ev(() => { M.want = 0; netHome(); FPL.open = ''; closePanel(1); });
    // a friend by code, without sharing a boat: the request, the wait, the yes, and one that comes in
    const fr = await ev(async () => { const p0 = olPost, w = t => new Promise(r => setTimeout(r, t)), out = []; let yes = 0, asks = []; OL.busy = 0; olPost = async o => o.ask ? { asked: o.ask === 'zzzzz' ? 0 : 1 } : { calls: [], asks, fr: yes ? Object.fromEntries((o.fr || []).map(c => [c, { on: 1, nm: 'Sam', st: 'home' }])) : {} };
      panel('friends'); await w(200); document.querySelector('.olad').click(); const say = async v => { const i = $('olcode'); i.value = v; i.oninput(); [...$('ola').querySelectorAll('.go')].find(b => /Send request/.test(b.textContent)).click(); await w(300); return $('ola').querySelector('.note').textContent; };
      out.push(/No player/.test(await say('zzzzz')), /Request sent/.test(await say('see https://bigbight.app/#friend-ab23c'))); $('ola').remove(); out.push(/Waiting for a yes/.test($('frw').innerText)); yes = 1; await w(50); OL.busy = OL.t = OL.tf = 0; await olBeat(1); await w(100); out.push(!S.pf.find(f => f.c === 'ab23c').w && /Sam/.test($('frw').innerText));
      asks = [{ c: 'mnpqr', nm: 'Kim', at: Date.now() }]; OL.busy = 0; await olBeat(1); await w(100); const r = document.querySelector('[data-ask=mnpqr]'); out.push(!!r); r?.querySelectorAll('.go')[1].click(); await w(100); out.push(S.pf[0].c === 'mnpqr' && !document.querySelector('[data-ask]')); olPost = p0; S.pf = []; OL.fr = {}; OL.asks = []; closePanel(1); return out; });
    check(fr.every(Boolean), 'adding a friend by code: ' + fr);
  });
  const fishing = () => ev(() => { if (TT.on) titleOut(1); if (open) closePanel(1); openFish(); });
  const sinking = () => ev(() => { G.lock = 0; G.walk = null; G.bite = null; G.F = null; G.mode = 'sink'; G.hold = G.latch = false; G.D = 120; G.L = {h: 30, d: 60, still: 0}; G.E = rigEnd(); G.free = false; G.quiet = -99; ui(); });
  const mid = q => ev(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, q);
  await part('reel', async () => {
    await fishing(); await sleep(900);
    // the words inside the button are redrawn on every press, so press right on them
    for (let i = 0, bit = 0; i < 3; i++) { await sinking(); await down(...await mid('#actt small')); await sleep(350);
      // a fish can bite in that moment, and then the same press sets the hook, as it should. Try again without one
      if (await ev(() => !G.hold && !!(G.bite || G.F)) && bit++ < 6) { await up(); await sleep(350); i--; continue; }
      check(await ev(() => G.hold), 'pressing Reel does nothing'); await up(); await sleep(350); check(!await ev(() => G.hold), 'Reel stays on after the finger lifts'); }
    await ev(() => { G.mode = 'idle'; G.lock = 0; G.bite = null; ui(); walkTo((G.st + 1) % BOATS[G.boat].st.length); G.walk.T = 1.5; }); await down(...await mid('#act')); await until(() => !G.walk && G.mode === 'wind', 'a press during a walk to count', 30000); await up(); await sleep(300); check(!await ev(() => G.hold), 'the cast is stuck on');
    const e = await ev(() => { window.requestAnimationFrame = () => 0; const o = [], go = s => { for (let i = 0; i < s * 30; i++) { G.bite = null; G.quiet = -99; G.L.d = Math.max(G.L.d, 60); step(1 / 30); } }, was = RIG().reel; RIG().reel = Object.keys(REELS).find(k => REELS[k].type === 'power'); G.q = rigStats(); G.lock = 0; G.mode = 'sink'; G.D = 120; G.L = {h: 30, d: 90, still: 0}; G.E = rigEnd(); G.hold = G.latch = false; press(); go(.1); release(); go(.4); o.push(G.hold); press(); go(1); o.push(G.hold); release(); go(.1); o.push(!G.hold); RIG().reel = was; G.q = rigStats(); return o; });
    check(e.every(Boolean), 'electric reel: tap runs, hold reels, lift stops: ' + e);
    // the sound follows the reel: winding, a fish taking line, a free spool, and quiet when nothing turns
    const n = await ev(() => { S.snd = 1; snd.on(); const o = [], run = snd.ctx?.state === 'running', see = (t, k) => { snd.frame(.03); if (!reelNow()[k]) o.push('no ' + t); if (run && !Object.keys(REEL).length) o.push(t + ' is silent'); }, quiet = t => { const r = reelNow(); snd.frame(.03); if (r.turn || r.out || r.free || r.motor || Object.keys(REEL).length) o.push('sound while ' + t); };
      for (const k of Object.keys(REELS)) { RIG().reel = k; G.q = rigStats(); const w = REELS[k].type === 'power' ? 'motor' : 'turn'; Object.assign(G, {mode: 'sink', F: null, bite: null, stuck: null, free: false, hold: true, pause: false, bot: false}); see(k + ' winding in', w); G.hold = false; quiet(k + ' is still'); G.free = true; G.fallV = 6; see(k + ' dropping', 'free'); G.free = false;
        G.mode = 'fight'; G.F = newFight('yellowtail', 18, G.q, 60, 60, 150, 0); G.F.v = 9; see(k + ' drag', 'out'); G.F.v = -2; G.hold = true; see(k + ' winding on a fish', w); G.pause = true; quiet('paused'); G.pause = false; G.F = null; G.mode = 'idle'; G.hold = false; quiet('done'); } return o; });
    check(!n.length, 'reel sound: ' + n.slice(0, 4).join(', '));
  });
  // the button says "Set it": every tap hooks, none of them winds line, and Space and Enter do the same
  await part('strike', async () => {
    await open({}); await ready(); await fishing(); await sleep(900); const bite = (o = {}) => ev(o => { G.lock = 0; G.walk = null; G.F = null; G.mode = 'sink'; G.hold = G.latch = false; G.ar = null; G.D = 120; G.L = {h: 30, d: 60, still: 3}; G.E = rigEnd(); G.q = rigStats(); G.free = false; G.quiet = -99; G.bite = {k: 'calico', w: 3, st: 'tap', t: 0, T: .1, next: 9, n: 1, ...o}; ui(); }, o);
    for (const how of ['tap', 'Space', 'Enter']) {
      await bite({st: 'take', win: 90}); await until(() => /Set it/.test($('actt').textContent), 'the button to say Set it'); const d = await ev(() => Math.hypot(G.L.h, G.L.d));
      if (how === 'tap') { await down(...await mid('#act')); await up(); } else await page.keyboard.press(how);
      await until(() => G.mode === 'fight' && !!G.F, `${how} on "Set it" to hook the fish`, 8000); check(await ev(() => (G.F?.out ?? 0) > 30, d), `${how} wound line in`);
    }
    // step by step: any moment of the window hooks, the full bend is the perfect one, the words change in the same step, and a tap that was already on its way still counts
    const bad = await ev(() => { window.requestAnimationFrame = () => 0; const o = [], S0 = k => { Object.assign(G, {mode: 'sink', F: null, hold: false, latch: false, free: false, lock: 0, pause: false, D: 100, E: rigEnd(), q: rigStats(), L: {h: 40, d: 60, still: 3}, ar: null, out: 0}); G.bite = {k, w: 3, st: 'tap', t: 0, T: .1, next: 9, n: 1}; while (G.bite?.st === 'tap') step(1 / 60); }, says = () => /Set it/.test($('actt').textContent);
      for (const k of ['calico', 'yellowtail', 'wsb', 'bluefin']) { S0(k); const W = G.bite.win; if (W < 1.9) o.push(`${k}: only ${W.toFixed(1)} s to set the hook`); for (const u of [.02, .3, .5, .9, .99]) { S0(k); while (G.bite.t < W * u && G.bite.st === 'take') step(1 / 60); if (!says()) o.push(`${k} at ${u}: the button does not say Set it`); press(); release(); if (G.mode !== 'fight') o.push(`${k}: a tap at ${u} of the window missed`); else if ((G.F.gr === 'p') !== (u > .25 && u < .52)) o.push(`${k}: a tap at ${u} was graded ${G.F.gr}`); }
        S0(k); while (G.bite?.st === 'take') { if (!says()) { o.push('the words went away early'); break; } step(1 / 60); } if (says()) o.push('Set it stays up after the window'); press(); release(); if (G.mode !== 'fight' || G.F.gr !== 'l') o.push('a tap a moment late is ignored'); }
      S0('calico'); while (G.bite) step(1 / 60); if (says()) o.push('Set it with no fish there'); G.bite = {k: 'calico', w: 3, st: 'tap', t: .5, T: 9, next: 9, n: 1}; const d = G.L.d; press(); for (let i = 0; i < 20; i++) step(1 / 60); release(); if (G.L.d < d - .01) o.push('an early tap wound line in'); return o; });
    check(!bad.length, bad.slice(0, 4).join(', '));
    // the finger is still down when the fish takes: winding a lure, or on Set it. That finger does not wind against the first run, so nothing breaks at once, whatever the drag and however worn the knot
    const held = await ev(() => { const o = [], r0 = {...RIG()}, l0 = {...S.lure}; for (const how of ['winding', 'set']) for (const [k, w] of [['bonito', 7], ['yellowtail', 22]]) for (const [drag, cond] of [[.3, 1], [.6, 1], [.3, .5], [.45, .6]]) { Object.assign(RIG(), {drag, cond}); Object.assign(G, {mode: 'sink', F: null, hold: false, latch: false, free: false, lock: 0, pause: false, D: 180, ar: null, stuck: null, out: 0}); G.E = rigEnd(); G.q = rigStats(); G.L = {h: 60, d: 50, still: 0}; G.bite = {k, w, st: 'tap', t: 0, T: .1, next: 9, n: 1}; G.lion = null;
        if (how === 'winding') G.hold = true; while (G.bite?.st === 'tap') step(1 / 60); if (how === 'set') press(); if (!G.F) { o.push(`${how}: no fight`); continue; } const u = `${k}, ${how}, drag ${drag}, knot ${cond}`; if (G.q.drag > G.q.B * (drag + .02)) o.push(`${u}: the drag is ${(G.q.drag / G.q.B).toFixed(2)} of what the knot holds`);
        for (let i = 0; i < 72 && G.F; i++) step(1 / 30); if (!G.F && G.mode !== 'land') o.push(`${u}: gone within 2.4 s`); G.hold = false; G.F = null; G.mode = 'idle'; $('lost').hidden = true; }
      // an electric reel: the tap that sets the hook does not start the motor
      const was = RIG().reel; RIG().reel = Object.keys(REELS).find(k => REELS[k].type === 'power'); Object.assign(RIG(), {drag: .3, cond: 1}); Object.assign(G, {mode: 'sink', F: null, hold: false, latch: false, lock: 0, D: 180}); G.E = rigEnd(); G.q = rigStats(); G.L = {h: 60, d: 50, still: 0}; G.bite = {k: 'yellowtail', w: 22, st: 'tap', t: 0, T: .1, next: 9, n: 1}; while (G.bite?.st === 'tap') step(1 / 60); press(); step(1 / 60); release(); if (G.latch || G.hold) o.push('the tap on Set it started the motor');
      // a thumb beside the button in that moment leaves the drag alone
      const d = RIG().drag; setDrag(1); if (RIG().drag !== d) o.push('the drag moved during the hookup'); if (G.F) { G.F.t = 2; setDrag(1); if (RIG().drag === d) o.push('the drag buttons are dead'); }
      Object.assign(RIG(), r0); RIG().reel = was; S.lure = l0; G.F = null; G.hold = G.latch = false; G.mode = 'idle'; G.q = rigStats(); return o; });
    check(!held.length, held.slice(0, 4).join(', '));
    const z = await ev(() => { const o = [], L = Object.values(GV).find(g => g.f === 'iron'), id = `${L.k}.1.${L.c[0]}`; S.lure.sea = 'iron'; addStock(id, 3); S.tie = {...S.tie, sea: id}; const go = v => { Object.assign(G, {mode: 'sink', F: null, bite: null, free: false, bot: false, stuck: null, hold: true, lock: 0, D: 400, E: rigEnd(), q: rigStats(), L: {h: 900, d: 60, still: 0}, rt: null, rv: 0}); S.rs = v; for (let i = 0; i < 50; i++) { G.bite = null; G.quiet = -99; step(1 / 30); } spdUi(); return [$('spd').hidden, +$('spn').textContent, $('spd').dataset.z, $('spdw').textContent, lureAct().m]; };
      const a = go(0), b = go(2); G.E = {...G.E}; if (a[0] || Math.abs(a[1] - 1) > .1 || a[2] !== '0' || !/slow/i.test(a[3]) || a[4] > .31) o.push('slow retrieve: ' + a); if (Math.abs(b[1] - 3) > .1 || b[2] !== '2' || !/In the zone/.test(b[3]) || b[4] < 1) o.push('fast retrieve: ' + b);
      S.rs = 1; S.rp = 'go'; Object.assign(G, {hold: false, L: {h: 900, d: 60, still: 0}, rt: null}); press(); const t = []; for (let i = 0; i < 150; i++) { G.bite = null; G.quiet = -99; step(1 / 30); t.push(G.hold); } if (!G.ar || !t.includes(true) || !t.includes(false) || G.rt?.k !== 'go') o.push('stop and go does not run: ' + G.rt?.k); G.bite = {k: 'calico', w: 3, st: 'tap', t: 0, T: .1, next: 9, n: 1}; for (let i = 0; i < 12; i++) step(1 / 30); if (G.mode === 'fight') o.push('an automatic retrieve set the hook by itself'); press(); if (G.mode !== 'fight') o.push('a tap during an automatic retrieve did not hook'); release(); delete S.rp;
      G.F = null; Object.assign(G, {mode: 'sink', bite: null, hold: false, ar: null, free: true, bot: false, L: {h: 5, d: .5, still: 0}, D: 300}); for (const l of ['mono', 'braid']) { RIG().line = l; G.L.d = .5; G.free = true; step(1 / 60); if (fallN(G.fallV) !== fallN(G.E.fs)) o.push(`${l} sinks at ${G.fallV} but the store says ${G.E.fs}`); } return o; });
    check(!z.length, z.slice(0, 3).join(', '));
    // your arms (88j): cranking on a good fish empties the blue bar in seconds and letting go fills it again; empty, you hardly wind; something from the cool box makes it last longer. The bar is on the screen while a fish is on
    { const r = await ev(() => { const o = {}, keep = [G.F, S.trip.bo, S.trip.en]; S.trip.en = 90; const go = bo => { const f = newFight('yellowtail', 14, rigStats(), 30, 60, 120, .1); G.F = f; S.trip.bo = bo; let t = 0; while (t < 90 && !f.spent) { fightStep(f, true, .05, f.q.drag); f.st = 1; f.d = 60; t += .05; } const q = f.q, a = t, full = f.arm; let b = 0; while (b < 40 && f.arm < 99) { fightStep(f, false, .05, f.q.drag); b += .05; } return [+a.toFixed(1), +full.toFixed(1), +b.toFixed(1), f.q === q, f.spent]; };
        o.plain = go(null); o.bar = go([...FDR.g.bo]); o.left = S.trip.bo?.[2]; [G.F, S.trip.bo, S.trip.en] = keep; o.box = ['e', 'g', 'n'].map(k => frBox()[k] >= 0 && FDR[k].bo.length === 3); return o; });
      check(r.plain[0] > 5 && r.plain[0] < 25 && r.plain[1] === 0 && r.plain[2] < 9 && r.plain[3] && !r.plain[4], `the arms do not tire and recover in seconds (${JSON.stringify(r.plain)})`); check(r.bar[0] > r.plain[0] * 1.4 && r.bar[2] < r.plain[2] && r.left < 150 && r.box.every(Boolean), `a snack does not help the arms (${JSON.stringify(r)})`);
      await bite({k: 'yellowtail', w: 14, st: 'take', win: 90}); await ev(() => hook()); { const q = await ev(() => { /* one step by hand: a tip card may have stopped the clock */ if (G.F) { fightStep(G.F, false, .02, G.q.drag); gauge(); } return [!!$('arb'), $('arb')?.hidden, $('arb')?.offsetHeight, G.F?.arm, G.mode, G.pause, !!S.trip, $('fgt')?.hidden, showBar()]; }); check(q[0] && !q[1] && (q[2] > 0 || !q[8]) && q[3] !== undefined, `the bar of the arms is not there with a fish on (${JSON.stringify(q)})`); } await ev(() => { G.F = null; G.mode = 'idle'; ui(); }); }
    // hot and cold (80d): out in it the body goes cold or hot and strength goes with it, in a room it stops and comes back, something hot warms you, and nothing happens on a mild day
    { const r = await ev(() => { const o = {}, keep = [S.trip.en, S.trip.fu, TMP.b, TMP.said, G.w]; const go = (s, sec) => { S.trip.en = 80; for (let i = 0; i < sec * 5; i++) tmpStep(.2, s); return +(stEn() - 80).toFixed(2); }, wx = (air, wind) => ({air, wind, sun: 0, rain: 0, q: 0, shade: 0});
        TMP.said = 3; TMP.b = 0; o.mild = go(wx(66, 6), 60); o.b0 = TMP.b; o.cold = go(wx(24, 16), 60); o.b1 = TMP.b; o.room = go({...wx(24, 16), q: 1}, 40); o.b2 = TMP.b; o.hot = go(wx(102, 2), 60); o.b3 = TMP.b; TMP.b = 0; go(wx(40, 4), 60); o.cool = TMP.b; TMP.b = 0; o.tent = go({...wx(24, 16), q: .8}, 60);
        TMP.b = -.8; tmpAdd(FDR.h.hot); o.tea = TMP.b; TMP.b = -.6; TMP.f = 20; TMP.q = 0; TMP.on = 1; tmpChip(); o.sign = !!$('tmc')?.classList.contains('cold'); TMP.b = 0; TMP.f = 68; tmpChip(); o.none = !$('tmc'); TMP.b = TMP.w = 0; const rainy = {...wx(58, 26), rain: 1, sea: 8.5}; o.storm = go(rainy, 60); o.wet = TMP.w; o.wb = TMP.b; TMP.b = TMP.w = 0; o.stormIn = go({...rainy, q: 1}, 60); o.wetIn = TMP.w; TMP.b = 0; TMP.w = 1; go({...wx(58, 5), q: 1}, 45); o.dry = TMP.w; TMP.w = TMP.r = 0; [S.trip.en, S.trip.fu, TMP.b, TMP.said, G.w] = keep; return o; });
      check(r.storm < -4 && r.wet > .6 && r.wb < -.12 && r.stormIn >= 0 && r.wetIn === 0 && r.dry < .1, 'a storm did not soak and tire you, or the room did not keep it out: ' + JSON.stringify(r)); check(r.cool < -.12, 'a cool night never reached you: ' + JSON.stringify(r)); check(r.mild === 0 && r.b0 === 0, 'a mild day wore you down: ' + JSON.stringify(r)); check(r.b1 < -.4 && r.cold < -2 && r.b3 > .4 && r.hot < -2, 'cold and heat did not wear you down: ' + JSON.stringify(r)); check(r.room >= 0 && r.b2 > -.05, 'a room did not warm you: ' + JSON.stringify(r)); check(r.tent > r.cold / 3, 'the tent did not help: ' + JSON.stringify(r)); check(r.tea > -.3 && r.sign && r.none, 'hot tea or the sign beside the weather: ' + JSON.stringify(r)); }
  });
  // every way to lose a fish ends with the reason, the trace and one thing to try, all of it on the screen
  await part('losses', async () => {
    await fishing(); await sleep(700); const bad = await ev(async () => { window.requestAnimationFrame = () => 0; const o = []; S.tips = {}; for (const why of ['snap', 'slack', 'snag', 'toss', 'spool', 'chafe', 'lion']) for (const n of [0, 60]) { Object.assign(G, {mode: 'fight', E: rigEnd(), q: rigStats(), lock: 0, pause: false, lion: null, jump: null}); G.F = newFight('yellowtail', 18, G.q, 60, 60, 150, .5); G.hold = true; for (let i = 0; i < n && G.F && !G.F.over; i++) { G.F.mood = 'steady'; G.F.mt = 9; fightStep(G.F, true, 1 / 30, G.q.drag); fightWatch(G.F, 1 / 30); } const bar = !$('fgt').hidden; ui(); if ($('fgt').hidden) o.push('no line bar in the fight'); endFight(why); const e = $('lost'), c = e.querySelector('canvas'), r = e.getBoundingClientRect(), x = c?.getContext('2d').getImageData(0, 0, c.width, c.height).data; if (e.hidden || !$('coach').hidden) o.push(why + ': no loss card'); else if (!c || c.hidden || !x.some(v => v)) o.push(why + ': no trace'); else if (e.querySelector('b').textContent.length < 12 || e.querySelector('p').textContent.length < 12) o.push(why + ': no reason or tip'); if (r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight) o.push(why + ': the card is off the screen'); lostOff(); } return o; });
    check(!bad.length, bad.slice(0, 4).join(', '));
    // back at the dock with nothing, then with fish: a finished picture either way
    const pic = async log => { await ev(l => { S.trip.log = l; S.trip.out = G.out = 3; if (!G.on) return; goHome(); }, log); await until(() => open === 'review', 'the dock page'); await sleep(2600); const v = await ev(() => { const c = $('rvc'), w = 60, h = 34, k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.drawImage(c, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, a = []; for (let i = 0; i < d.length; i += 4) a.push((d[i] + d[i + 1] + d[i + 2]) / 3); const m = a.reduce((p, q) => p + q, 0) / a.length; return Math.sqrt(a.reduce((p, q) => p + (q - m) ** 2, 0) / a.length); }); await ev(() => { closePanel(1); }); return v; };
    const none = await pic([]); check(none > 25, 'the dock with no fish is an empty panel: ' + none.toFixed(0)); await fishing(); await sleep(700); const some = await pic([{k: 'yellowtail', w: 18, kept: 1, cash: 40, pts: 90}]); check(some > 12, 'the dock does not show the catch: ' + some.toFixed(0));
    // the gun is only offered while a seal or sea lion is about
    { await ev(() => closePanel(1)); await fishing(); await sleep(900);
      const o = await ev(() => { S.own.guns = ['bolt']; S.gun = 'bolt'; G.pause = false; G.moving = false; G.mode = 'idle'; G.w.wind = 8; if (!gunCan() || !G.P.sea || G.P.deep) return 'no gun to test the button with';
        const seal = (up, dt) => { G.lion = null; GUN.fl = []; GUN.T = LSL * 20 + 15; GUN.lv.clear(); for (const i of [0, 1, 2]) GUN.lv.set('20/' + i, { id: '20/' + i, i, hp: 3, up: up && !i, seal: 0, t0: 1, len: 75, a: .3, w: 0, d: 6, p: 5 }); G.t += dt; gunDraw(); return !$('gunb').hidden; };
        return seal(false, 9) ? 'it shows with no seal about' : !seal(true, .1) ? 'it does not show with a seal by the boat' : !seal(false, 2) ? 'it goes the moment the seal dives' : seal(false, 6) ? 'it stays after the seal has gone' : ''; }); check(!o, 'the gun button: ' + o); }
    // the card of a fish too big to lift: nothing of the fishing view on top of it, and the boat behind it sits in the water
    await ev(() => closePanel(1)); const v0 = page.viewportSize();
    for (const [w, h] of [[1260, 728], [390, 844]]) {
      await page.setViewportSize({ width: w, height: h }); await fishing(); await sleep(900);
      await ev(() => { G.film = 0; G.catch = { sp: 'swordfish', w: 127, lt: 1.6, t: 60 }; $('gunb').hidden = false; G.mode = 'card'; showCatch(G.catch); }); await sleep(900);
      const o = await ev(() => { const A = $('catch').firstElementChild.getBoundingClientRect(), bad = new Set(); for (let x = A.left + 8; x < A.right - 4; x += 16) for (let y = A.top + 8; y < A.bottom - 4; y += 16) { const e = document.elementFromPoint(x, y); if (e && !$('catch').contains(e)) bad.add(e.id || e.parentNode.id || e.className); } if (getComputedStyle($('gunb')).display !== 'none') bad.add('the gun button'); if (!HERO.on) bad.add('no picture'); else if (rig.position.y + .08 > hullY(G.t) - .2) bad.add('a boat above the water'); return [...bad].join(', '); });
      check(!o, `the catch card at ${w}x${h}: ${o}`); await ev(() => settle(0)); await sleep(300);
    }
    await page.setViewportSize(v0);
  });
  await part('depths', async () => {
    const bad = await ev(() => { window.requestAnimationFrame = () => 0; const o = []; for (const P of Object.keys(PLACES)) { enter(P); for (const z of [0, 1, 2, 3]) for (let i = 0; i < 6; i++) { G.zone = z; G.here = presence(); G.D = zoneFt() * (.75 + .35 * i * .137); G.mode = 'sink'; G.L = {h: 20, d: i * 7.77, still: 0}; G.E = rigEnd(); DP.k = ''; depthUi(); chips(); /* a space between any two pieces of text, or 7.0 lb and 59 ft read as 7.059 */ const txt = q => { const w = document.createTreeWalker($(q), 4), a = []; while (w.nextNode()) a.push(w.currentNode.data); return a.join(' '); }, s = txt('dep') + ' ' + txt('hud'), m = s.match(/\S*\d\.\d{2,}|\d\.\d* +ft/); if (m) o.push(P + ': ' + m[0]); } } return o; });
    check(!bad.length, 'depths with decimals: ' + bad.slice(0, 3).join(', '));
  });
  await part('boats', async () => {
    const bad = await ev(async () => {
      window.requestAnimationFrame = () => 0; enter('catalina'); await Promise.all(HULLS.map(k => new Promise(r => hullLoad(k, r)))); const real = R3.render; R3.render = () => {}; const rc = new THREE.Raycaster(), o = []; rc.far = 6;
      const shut = () => { draw3(.05); boatG.updateMatrixWorld(true); cam.updateMatrixWorld(true); let n = 0, t = 0; for (let i = -4; i <= 4; i++) for (let j = -1; j <= 4; j++) { t++; rc.setFromCamera(new THREE.Vector2(i * .22, j * .22), cam); const h = rc.intersectObject(boatG, true).find(h => h.object.visible && !h.object.isSkinnedMesh); if (h && h.distance < 2.2) n++; } return n / t; };
      for (const k of HULLS) { G.boat = k; buildBoat(k); if (W3.bk !== k) o.push(k + ' is not the boat on screen'); BOATS[k].st.forEach((s, i) => { stand(i); for (const v of views()) { G.yaw = G.yawT = v.y; G.pit = 0; for (let q = 0; q < 6; q++) step(1 / 30); const n = shut(); if (n > .25) o.push(`${k}, ${s.n}: ${Math.round(n * 100)}% blocked`); } }); }
      R3.render = real; return o;
    });
    check(!bad.length, 'the boat is in the way: ' + bad.slice(0, 4).join(', '));
  });
  // the net, the gaff and the tail rope on every boat: the hands stay on the pole, the fish on the hook or in the bag, from the water to the deck
  await part('landing', async () => {
    const bad = await ev(async () => {
      window.requestAnimationFrame = () => 0; const o = [], real = R3.render; R3.render = () => {}; if (!PPL.ok || !POV.ok) return ['the people never came']; enter('catalina'); await Promise.all(HULLS.map(k => new Promise(r => hullLoad(k, r)))); const big = Object.keys(SP).find(k => SP[k].protect && SP[k].rec > 200), seen = new Set();
      const all = [['calico', 4], ['yellowtail', 24], ['swordfish', 190], [big, 160]]; for (const [k] of all) fish3d(k); await new Promise(r => setTimeout(r, 2500));
      const run = (b, i, f, w) => { stand(i); G.F = null; G.fm = null; G.L.h = 2; G.L.d = 0; G.catch = {sp: f, w, lt: 12, t: 60}; G.mode = 'land'; G.land = 0; G.az = G.yaw = G.yawT = 0; const way = landWay(G.catch); seen.add(way); if (!lsStart()) return o.push(`${b} ${f}: no ${way}`); const T = liftT(); let e = 0, g = 0, n = 0;
        while (G.land < T && LAN.on) { G.t += 1 / 30; U.uT.value = G.t; G.land += 1 / 30; draw3(1 / 30); n++; if (LAN.err) e = Math.max(e, ...LAN.err); g = Math.max(g, LAN.gap || 0); const p = LAN.fm?.position; if (p && !(Math.abs(p.x + p.y + p.z) < 60)) { o.push(`${b} ${f}: the fish is nowhere`); break; } }
        if (n < 60) o.push(`${b} ${f}: over after ${n} frames`); if (!(e < .07)) o.push(`${b} ${way}: a hand is ${(e * 100).toFixed(0)} cm off the pole`); if (!(g < .12)) o.push(`${b} ${way}: the fish is ${(g * 100).toFixed(0)} cm away from the ${way}`); lsOff(); G.mode = 'idle'; G.catch = null; (window.__st = window.__st || []).push([b, way, +e.toFixed(3), +g.toFixed(3), n].join(' ')); };
      for (const [n, b] of [...HULLS, 'party'].entries()) { G.boat = b; buildBoat(b); buildCrew(); BOATS[b].st.length; const L = b === 'skiff' || b === 'party' ? all : [all[n % 2], all[2 + n % 2]]; for (const [f, w] of L) run(b, n % BOATS[b].st.length, f, w); }
      for (const w of ['net', 'gaff', 'tie', 'side']) if (!seen.has(w)) o.push('never tried: ' + w); R3.render = real; G.boat = 'skiff'; buildBoat('skiff'); stand(0); return o;
    });
    check(!bad.length, bad.slice(0, 5).join(', '));
  });
  // the people at the rail for two minutes: hands on the rod, no jumps, nothing that is not a number, and the deckhand keeps to the open deck
  await part('people', async () => {
    const bad = await ev(async () => {
      window.requestAnimationFrame = () => 0; anSee = (g, dt) => dt; const o = new Set(), acts = new Set(); enter('catalina'); G.boat = 'party'; buildBoat('party'); buildCrew(); stand(6); G.mode = 'idle'; G.here = presence(); boatG.updateMatrixWorld(true); freMap(); fish3d('calico'); const L = W3.crew.filter(c => c.g.userData.an), h = W3.crew.find(c => c.hand), last = new Map(), D = BOATS.party.deck; let walked = 0, hx = h.g.position.clone(), fast = 0;
      if (L.length < 6) return ['only ' + L.length + ' people fish'];
      for (let i = 0; i < 3600; i++) { G.t += 1 / 30; U.uT.value = G.t; if (i % 240 === 60) { const c = L[(i / 240 | 0) % L.length]; if (c.m === 'sink') c.t = 0; } stepCrew(1 / 30);
        for (const c of L) { poseMate(c.g, 1 / 30); const u = c.g.userData, A = u.an, r = u.rig, K = c.g.children[0].scale.x; acts.add(A.act); if (ANK.some(k => !Number.isFinite(A.p[k]))) o.add('not a number while ' + A.act); const a = A.p.aa, dir = V3(0, Math.sin(a), -Math.cos(a)).applyAxisAngle(UP, A.p.yw);
          for (const s of 'LR') { const q = r.p[r.i(s + ' Hand')], w = s === 'L' ? A.L : A.R, k = s === 'L' ? A.lu : A.ru, id = c.j + s, z = last.get(id); if (z) { const v = z.distanceTo(q) * 30; if (v > fast) fast = v; if (v > 11) o.add(`a hand jumps while ${A.act}`); } last.set(id, q.clone());
            if (k >= 1 && /under|butt|reel|thumb/.test(w)) { const e = q.clone().sub(A.seat), t = e.dot(dir), off = e.addScaledVector(dir, -t).length(); if (off > .20) o.add(`the ${s === 'L' ? 'left' : 'right'} hand (${w}) is ${(off * 100).toFixed(0)} cm from the rod while ${A.act}`); } } }
        const p = h.g.position; walked += Math.hypot(p.x - hx.x, p.z - hx.z); hx.copy(p); const f = freFloor(p.x, p.z, D); if (f === null || Math.abs(f - D) > .2) o.add(`the deckhand stands in something at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); }
      // every way he could take, not only the ones he took: from any of his places to any other
      { const A = [[0, 7.3], [.7, 10.3], [-.7, 10.3]]; for (const q of [-1, 1]) for (const z of [5.4, 6.4, 7.3, 8.2, 9.2]) A.push([q * dhX(z), z]); for (const a of A) for (const b of A) if (a !== b) { let p = a; for (const q of dhWay(...a, ...b)) { for (let u = 0; u <= 1; u += .05) { const x = lerp(p[0], q[0], u), z = lerp(p[1], q[1], u), f = freFloor(x, z, D); if (f === null || Math.abs(f - D) > .2) o.add(`his way from ${a.map(v => v.toFixed(1))} to ${b.map(v => v.toFixed(1))} goes through something`); } p = q; } } }
      if (walked < 6) o.add('the deckhand never walks'); for (const a of ['set', 'pump', 'run', 'bait', 'jig', 'drop']) if (!acts.has(a)) o.add('never seen: ' + a); window.__fast = fast; return [...o];
    });
    check(!bad.length, bad.slice(0, 5).join(', '));
  });
  // a phone held sideways: the top is one row that fits whatever is in it, what was put away is in the list and works, and a tap on the map opens the name under the finger
  await part('tidy', async () => { await open({}); await ready();
    const bad = await ev(async () => {
      const o = []; if (!LOW.on) return ['the sideways layout is not on']; S.place = 'catalina'; S.boat = 'skiff'; openFish(); G.pause = false; await new Promise(r => setTimeout(r, 1500)); const f = $('ftop'), fits = (w, f0 = chips) => { f0(); const r = f.getBoundingClientRect(); if (f.scrollWidth > f.clientWidth + 1) o.push(w + ': the top row is ' + (f.scrollWidth - f.clientWidth) + ' px too long'); for (const e of f.children) { const q = e.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.top > 64 && !e.classList.contains('all'))) o.push(w + ': ' + (e.id || e.className) + ' is out of the row'); } };
      fits('day'); const news = () => { chips(); $('wx').querySelector('.ev')?.remove(); $('wx').insertAdjacentHTML('beforeend', '<span class="gl ev">Whale feeding near the back side, 45 min</span>'); lowFit(); }; fits('news', news); S.hour = 21; G.out = S.trip.len ? S.trip.len - .4 : 0; relight(1); await new Promise(r => setTimeout(r, 900)); fits('news at night', news); S.hour = 10; G.out = 0; relight(1); chips();
      for (const id of ['bdeck', 'bag', 'set2']) { $('hmo').click(); const b = document.querySelector(`#hmm [data-for=${id}]`); if (!b) { o.push('not in the list: ' + id); lowMenu(0); continue; } b.click(); await new Promise(r => setTimeout(r, 120)); if (!$('hmm').hidden) o.push('the list stays open'); if (id === 'bdeck' ? $('deck').hidden : !open) o.push(id + ' does not open'); if (open) closePanel(1); $('deck').hidden = true; }
      openMapNow(); await new Promise(r => setTimeout(r, 700)); for (const t of ['tsea', 'tlake']) { $(t).click(); await new Promise(r => setTimeout(r, 400)); for (const p of document.querySelectorAll('#pins .pin')) { if (p.hidden || !p.getClientRects().length) continue; const r = p.firstElementChild.getBoundingClientRect(); for (const [x, y] of [[r.left + 13, r.top + r.height / 2], [r.left + r.width * .6, r.top + 3], [r.left + r.width * .6, r.bottom - 3]]) { const q = pinAt(x, y); if (q !== p) o.push(`a tap on ${p.id} opens ${q?.id}`); } } } $('tsea').click(); return o;
    }).catch(e => [e.stack.split('\n').slice(0, 4).join(' ')]);
    check(!bad.length, bad.length + ': ' + bad.slice(0, 5).join(', '));
  });
  // from the film to the rail: its last picture stays up until everything is ready, and nothing new has to be built for the first fish
  await part('ready', async () => { await open({}); await ready();
    await ev(() => { S.film = 1; S.prep = 0; S.place = 'catalina'; S.boat = 'skiff'; S.hour = 10; rideOut(); }); await until(() => RIDE.on || G.on, 'the film'); await sleep(2500);
    const c = await ev(() => { if (!RIDE.on) return 'no film'; filmOut(1); const e = document.querySelector('#rdv'), v = e?.querySelector('canvas'); if (!v) return 'no picture stands in'; const x = v.getContext('2d').getImageData(0, 0, v.width, v.height).data; let a = 0, b = 0, n = 0; for (let i = 0; i < x.length; i += 4 * 997) { const l = x[i] + x[i + 1] + x[i + 2]; a += l; b += l * l; n++; } return Math.sqrt(b / n - (a / n) ** 2) < 12 ? 'the picture is empty' : ''; }); check(!c, c);
    await until(() => !document.querySelector('#rdv') && G.on, 'the picture to give way', 90000); /* without a graphics chip one picture takes seconds: let the work go on without them */ await ev(() => { window.__d3 = draw3; draw3 = () => {}; }); await until(() => RDY.n === 1, 'everything to be ready', 120000); await ev(() => { draw3 = window.__d3; }); const r = await ev(() => { S.film = 0; return [RDY.n, RDY.set.length, RDF.n, !!LAN.gf]; }); check(r[0] === 1, 'not everything was ready: ' + r.join()); check(r[1] > 5 && r[2] === 0 && r[3], 'the fish or the landing are missing: ' + r.join());
    await ev(() => openMapNow());
  });
  if (want('tidy') || want('ready')) { await open({}); await ready(); }
  // the photo: a big boat shows herself, the fish lies on her rail, in two people's arms or in the water beside her, never through her, and everything goes back to its place
  await part('photo', async () => {
    const bad = await ev(async () => {
      window.requestAnimationFrame = () => 0; const o = [], real = R3.render; R3.render = () => {}; enter('catalina'); await Promise.all(HULLS.map(k => new Promise(r => hullLoad(k, r)))); const F = [['calico', 5], ['yellowtail', 28], ['bluefin', 160], ['swordfish', 220], ['gsb', 300], ['batray', 60]], ways = new Set(); for (const [k] of F) fish3d(k); await new Promise(r => setTimeout(r, 2000));
      const num = v => Number.isFinite(v.x + v.y + v.z);
      for (const b of [...HULLS, 'party', 'barge']) { G.boat = b; buildBoat(b); buildCrew(); stand(BOATS[b].st.length >> 1); G.mode = 'idle'; const n0 = scene.children.length, r0 = rig.children.length; for (const [k, w] of F) for (const a of [0, 1, 2]) { const at = `${b} ${k} ${a}`; let s; try { s = stage({sp: k, w}, a, 844, 390); } catch (e) { o.push(at + ': ' + e.message.slice(0, 80)); continue; }
        if (!num(s.fm.position) || !num(photoCam.position) || !num(s.me.position)) o.push(at + ': nowhere'); const S1 = s.side, big = S1 && b !== 'party'; if (s.long && b !== 'skiff' && b !== 'kayak' && b !== 'barge' && !S1) o.push(at + ': posed in front of a small boat'); if (S1) { ways.add(S1.way); if (SP[k].protect && S1.way !== 'side') o.push(at + ': a protected fish out of the water'); }
        if (rig.children.length > r0) o.push(at + ': another boat in the picture'); if (S1 && S1.way !== 'two') { scene.updateMatrixWorld(true); const p = boatG.worldToLocal(s.fm.position.clone()), l = boatG.worldToLocal(V3(s.fm.position.x - s.span * .5, s.fm.position.y, s.fm.position.z)); if (S1.way === 'side' && inHull(l.x, l.z, 0)) o.push(at + ': the fish lies inside the hull'); if (S1.way === 'rail' && Math.abs(Math.abs(l.x) - BOATS[b].land[0][0]) > .4) o.push(at + ': the fish is not on the rail'); }
        s.back(); if (scene.children.length > n0 || boatG.rotation.y || boatG.position.length() > .001) o.push(at + ': something stays behind'); } }
      for (const w of ['rail', 'side', 'two']) if (!ways.has(w)) o.push('never tried: ' + w); R3.render = real; G.boat = 'skiff'; buildBoat('skiff'); stand(0); return o;
    });
    check(!bad.length, bad.length + ': ' + bad.slice(0, 5).join(', '));
  });
  // a fish you keep: it lies on the deck where the game says it lies, whatever was photographed before, and a tuna finds a place on every boat
  await part('box', async () => {
    const bad = await ev(async () => {
      window.requestAnimationFrame = () => 0; const o = [], real = R3.render; R3.render = () => {}; await Promise.all(HULLS.map(k => new Promise(r => hullLoad(k, r)))); const F = [['calico', 5], ['yellowtail', 28], ['bluefin', 160], ['swordfish', 220]], S0 = JSON.stringify(S); for (const [k] of F) fish3d(k); await new Promise(r => setTimeout(r, 1500));
      const pn = performance.now.bind(performance); let T = pn(); performance.now = () => T; const step = n => { for (let i = 0; i < n; i++) { T += 33; G.t += .033; U.uT.value = G.t; draw3(.033); } }, land = (k, w) => { G.catch = {sp: k, w, lt: 1, t: 60}; G.mode = 'card'; showCatch(G.catch); const kept = !$('keep').hidden; settle(kept ? 1 : 0); G.mode = 'idle'; return kept; };
      try {
        S.fl = {...S.fl, own: ['yacht'], use: 'yacht'}; S.boat = 'skiff'; S.place = 'catalina'; titleOut(1); openFish(); G.pause = false; step(3);
        for (const [k, w] of F) { stage({sp: k, w}, 0, 844, 390).back(); if (!land(k, w)) { o.push(k + ' could not be kept on the yacht'); continue; } step(60); const q = (DF.L || []).find(q => q.k === k), h = q && DF.m.get(q.key); if (!h) { o.push(k + ' is not on the deck'); continue; } scene.updateMatrixWorld(true); const c = rig.worldToLocal(h.m.localToWorld(V3(.0, 0, 0))), d = Math.hypot(c.x - q.x, c.z - q.z); if (d > h.L * .75 + .3 || Math.abs(c.y - BOATS.yacht.deck) > .6) o.push(`${k} lies ${d.toFixed(1)} m from where it should`); if (h.L > 1.35 && dfBad(q.x, q.z, q.a, h.L * .9) > 3) o.push(k + ' lies through the boat'); }
        // dragged to the box and into the ice
        freOn(); const q = DF.L.find(q => q.k === 'bluefin'); if (q && DF.bx && !DF.bx.no) { dfTake(q); step(20); const h = DF.m.get(q.key); if (!h?.g.rotation.z) o.push('the tuna is not dragged by its tail'); FRE.x = DF.bx.x; FRE.z = DF.bx.z + .8; step(5); const n = S.trip.log.filter(f => f.dk).length; dfStow(); step(70); if (DF.sink?.length) o.push('the tuna never gets into the ice'); if (S.trip.log.filter(f => f.dk).length !== n - 1) o.push('the tuna is still on the deck'); if (DF.c) dfDown(); } freOff(1); openMapNow();
        // a party boat takes what is too big for your own box
        S.boat = 'party'; S.trip = null; openFish(); G.pause = false; step(3); const t = land('bluefin', 200), f = S.trip?.log.at(-1); if (!t || !f?.kept) o.push('a big tuna has to go back on the party boat'); else if (!f.hd && !fbFits('calico', 3)) o.push('the tuna fills your box'); openMapNow();
      } catch (e) { o.push(e.message.slice(0, 200)); } finally { performance.now = pn; R3.render = real; } Object.assign(S, JSON.parse(S0)); S.trip = null; return o;
    });
    check(!bad.length, bad.length + ': ' + bad.slice(0, 5).join(', '));
  });
  // friends aboard, at every place of every boat: feet on the deck, rod and line over the water, eyes where they look
  await part('mates', async () => {
    const bad = await ev(async () => {
      window.requestAnimationFrame = () => 0; const o = new Set(), real = R3.render, see = mateLod; R3.render = () => {}; mateLod = () => true; anSee = (g, dt) => dt; enter('catalina'); await Promise.all(HULLS.map(k => new Promise(r => hullLoad(k, r)))); G.mode = 'idle'; let places = 0, turned = 0;
      const yaw = m => { const r = m.g.userData.rig, v = V3(0, 0, -1).applyQuaternion(r.w[r.i('Head')]); return Math.atan2(v.x, -v.z) - m.g.rotation.y; };
      for (const b of [...HULLS, 'party', 'barge']) { if (BOATS[b].max < 2) continue; G.boat = b; buildBoat(b); buildCrew(); W3.crew = []; const B = BOATS[b]; stand(B.st.length >> 1); boatG.updateMatrixWorld(true); freMap(); if (inHull(9, 0)) o.add(`the ${b} is measured far too wide`);
        for (let i = 0; i < B.st.length; i++) { places++; const m = {c: 0, g: angler(2, {}, 5), p: {peer: 'p', presence: {st: i, y: 0, md: 0, a: 0, r: 30}}, tag: 'x', md: 0, fresh: 1}, P = m.p.presence, at = `${b}, ${B.st[i].n}`; M.mates.clear(); M.mates.set('p', m);
          const run = (q, n) => { Object.assign(P, q); m.md = q.md; for (let k = 0; k < n; k++) { G.t += 1 / 20; U.uT.value = G.t; drawMates(1 / 20); } };
          run({md: 0, y: 0}, 24); const g = m.g.position, f = freFloor(g.x, g.z, g.y); if (f === null || Math.abs(f - g.y) > .16) o.add(`${at}: feet ${f === null ? 'inside something' : ((g.y - f) * 100).toFixed(0) + ' cm off the deck'}`); const y0 = yaw(m); run({md: 0, y: 1}, 40); turned += yaw(m) - y0;
          for (const [md, y, a, r] of [[2, 1.3, 1.2, 60], [3, -1.3, -1.2, 5], [3, 1.3, 0, 12], [2, 0, 0, 30]]) { run({md: 0, y, a}, 8); run({md, y, a, r}, 50); let n = 0, w = 0; const l = m.g.userData.ln.geometry.attributes.position; for (let k = 0; k < 10; k++) { run({md, y, a, r}, 3); m.g.updateMatrixWorld(true); const [A, Z] = [0, 1].map(j => boatG.worldToLocal(m.g.localToWorld(V3().fromBufferAttribute(l, j)))); if (!Number.isFinite(A.x + A.y + Z.x + Z.y)) o.add(at + ': not a number'); for (let t = 0; t <= 1; t += .05) { const e = A.clone().lerp(Z, t); n++; if (inHull(e.x, e.z, -.03) && e.y < g.y + .45) w++; } } if (w / n > .06) o.add(`${at}: ${(w / n * 100).toFixed(0)}% of the line runs through the boat (look ${y}, line ${a})`); }
          m.g.removeFromParent(); } }
      M.mates.clear(); mateLod = see; R3.render = real; G.boat = 'skiff'; buildBoat('skiff'); stand(0); if (places < 50) o.add('only ' + places + ' places'); turned /= places; if (!(turned > .6 && turned < 1.3)) o.add(`they look ${turned.toFixed(1)} when they should look 1.0 to the right`); return [...o];
    });
    check(!bad.length, bad.length + ': ' + bad.slice(0, process.env.ALL ? 99 : 6).join(', '));
  });
  // drawn with only as much as the screen can show: the same picture from far fewer triangles, the originals back in place after it, and the originals alone where a second thread cannot run
  await part('light', async () => {
    const bad = await ev(async () => {
      window.requestAnimationFrame = () => 0; const o = [], S0 = JSON.stringify(S), wait = ms => new Promise(r => setTimeout(r, ms)), fix = () => { QL.hold = 1e9; GLOW.lag = .016; G.lag = .016; G.dmax = undefined; }; const T0 = performance.now();
      const C = document.createElement('canvas'); C.width = 1000; C.height = Math.round(1000 * cv.height / cv.width); const x = C.getContext('2d', {willReadFrequently: true});
      const shot = on => { fix(); LGT.on = on; const i = R3.info, a = i.autoReset; i.autoReset = false; i.reset(); paint(cam); const n = i.render.triangles; i.autoReset = a; x.drawImage(cv, 0, 0, C.width, C.height); return [x.getImageData(0, 0, C.width, C.height).data, n]; };
      try {
        S.boat = 'party'; S.place = 'catalina'; S.hour = 10; S.trip = null; titleOut(1); openFish(); G.pause = false; CO.now = null; let all = 0, now = 0;
        for (const yaw of [0, 1.3]) { G.yaw = yaw; G.pit = -.05; for (let i = 0; i < 3; i++) draw3(.03); LGT.on = true; for (let i = 0; i < 400 && performance.now() - T0 < 150000; i++) { fix(); paint(cam); await wait(20); if (i > 6 && !LGT.busy && !LGT.q.length && !LGT.looking) break; }
          if (LGT.w === false) { o.push('the second thread does not start'); break; }
          const [a, na] = shot(false), [b, nb] = shot(true); all += na; now += nb; let d = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 24) d++;
          d = d / a.length * 400; if (d > .25) o.push(`looking ${yaw}: ${d.toFixed(2)} % of the picture differs`); const light = new Set(), ix = new Set(), im = new Set(); for (const r of LGT.R.values()) for (const q of r.lv.values()) if (q) { light.add(q); ix.add(q.index); } for (const q of LGT.see?.m.values() || []) { if (q.q) light.add(q.q); if (q.im) im.add(q.im); } const left = []; scene.traverse(q => { if (light.has(q.geometry) || q.geometry?.index && ix.has(q.geometry.index) || q.instanceMatrix && im.has(q.instanceMatrix)) left.push(q.name || q.geometry.type); }); if (!light.size) o.push('no light copy was made'); if (left.length) o.push(`${left.length} light copies stay in the game after the picture`); }
        if (LGT.w !== false && !(now < all * .8)) o.push(`${Math.round(all / 1e3)} thousand triangles only come down to ${Math.round(now / 1e3)}`);
        // no second thread: everything is drawn as it is
        const w = LGT.w; LGT.w = false; LGT.R = new Map(); LGT.see = null; LGT.L = []; LGT.t = -9e9; LGT.q = []; const n1 = shot(true)[1], n0 = shot(false)[1]; if (Math.abs(n1 - n0) > n0 * .02) o.push('without the second thread something is missing'); LGT.w = w; LGT.on = true; openMapNow();
      } catch (e) { o.push(e.message.slice(0, 200)); } Object.assign(S, JSON.parse(S0)); S.trip = null; return o;
    });
    check(!bad.length, bad.length + ': ' + bad.slice(0, 5).join(', '));
  });
}

// ───────── pictures: nothing half drawn, nothing that stands for something else (playtest of Dec 27, items 24 to 29) ─────────
if (want('faces')) {
  await open({}); await ready();
  await part('faces', async () => {
    // on the skiff's bow both boots can be seen from where the start screen looks, not only one of them
    const boots = await ev(async () => { for (let i = 0; i < 100 && !(TT.me?.userData.rig && TT.k === 'skiff'); i++) await new Promise(r => setTimeout(r, 200)); scene.updateMatrixWorld(true); const M = [], R = new THREE.Raycaster(), A = TT.cam.getWorldPosition(V3()); rig.traverse(o => { let on = 1; for (let p = o; p; p = p.parent) if (!p.visible || p === TT.me) on = 0; if (on && o.isMesh && !o.material.transparent) M.push(o); });
      return ['L Foot', 'R Foot'].map(n => { const p = TT.me.localToWorld(TT.me.userData.rig.p[PPL.ix[n]].clone()); return [0, .06, .12, .18].some(y => { const q = p.clone().add(V3(0, y - .06, 0)), d = q.clone().sub(A), l = d.length(); R.set(A, d.normalize()); R.far = l - .05; return !R.intersectObjects(M, false).length; }); }); });
    check(boots.every(Boolean), 'a boot is hidden on the start screen, left and right: ' + boots);
    // the faces to pick from while their pictures are still on the way, and once they are here
    await page.route(/people\/h_/, async r => { await sleep(2500); r.continue().catch(() => {}); }); await ev(() => { titleOut(1); S.look = {...lookOf(S.look), face: 0}; panel('me'); });
    const dark = () => ev(() => [...document.querySelectorAll('[data-face] canvas, canvas[data-face]')].map(c => { const x = document.createElement('canvas'), g = x.getContext('2d'); x.width = x.height = 40; g.drawImage(c, 0, 0, 40, 40); const d = g.getImageData(15, 13, 10, 11).data; let n = 0, col = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 200 && d[i] + d[i + 1] + d[i + 2] < 90) n++; if (d[i + 3] > 200 && d[i] > d[i + 2] + 12) col++; } return [n / (d.length / 4), col / (d.length / 4)]; }));
    for (const T = Date.now(); Date.now() - T < 5000; await sleep(300)) { const d = await dark(), i = d.findIndex(q => q[0] > .5); check(i < 0, `face ${i + 1} is a black head while it loads`); }
    let d; for (const T = Date.now(); Date.now() - T < 60000; await sleep(500)) { d = await dark(); if (d.length > 5 && d.every(q => q[1] > .4)) break; } check(d.length > 5 && d.every(q => q[1] > .4), 'a face never came: ' + JSON.stringify(d.map(q => +q[1].toFixed(2))));
    await ev(() => closePanel(1));
  });
}

// what you pick, buy or own is what you see: baits, spoons and hooks each with a picture of their own, boat cards never empty, and your own boat under you
if (want('own')) {
  await open({cash: 90000}); await ready();
  await part('own', async () => {
    // ten baits, four hooks, two spoons in two colours: no two pictures the same. A small picture of each, compared point by point
    const same = await ev(async () => {
      await lureGet(); const G = ['b_sard b_anch b_mack b_strip b_squid b_worm b_red b_cut b_drop b_sword', 'hook.j.1 hook.circle.1 hook.live.1 hook.treble.1', 'spoon_flutter.1.ch spoon_flutter.1.gd spoon_flutter.1.pk spoon_caster.1.ch spoon_caster.1.gd'].map(l => l.split(' ')), o = [];
      const px = id => { const c = document.createElement('canvas'), g = c.getContext('2d', {willReadFrequently: true}); c.width = 48; c.height = 32; g.fillStyle = '#f6d9c8'; g.fillRect(0, 0, 48, 32); const k = document.createElement('canvas'); itemShot({isConnected: true, clientWidth: 120, clientHeight: 80, set width(v) { k.width = v; }, set height(v) { k.height = v; }, getContext: q => k.getContext(q)}, id, .86); g.drawImage(k, 0, 0, 48, 32); return g.getImageData(0, 0, 48, 32).data; };
      for (const L of G) { const P = L.map(px); for (let a = 0; a < L.length; a++) for (let b = 0; b < a; b++) { let n = 0; for (let i = 0; i < P[a].length; i += 4) if (Math.abs(P[a][i] - P[b][i]) + Math.abs(P[a][i + 1] - P[b][i + 1]) + Math.abs(P[a][i + 2] - P[b][i + 2]) > 36) n++; if (n < 40) o.push(`${L[b]} and ${L[a]} (${n})`); } } return o; });
    check(!same.length, 'the same picture for two things: ' + same.join(', '));
    // the big hulls come slowly here: their cards still show the right boat from the start
    await page.route(/pov\/(hull_|)(cabin|longhaul|express|yacht)[^/]*\.(pk|json|jpg)/, async r => { await sleep(11000); r.continue().catch(() => {}); }); await ev(() => { titleOut(1); panel('boat'); }); await sleep(3500);
    const cards = () => ev(() => [...document.querySelectorAll('canvas')].filter(c => c.width === 264 && c.isConnected).map(c => { const d = c.getContext('2d').getImageData(0, 0, 264, 132).data; let n = 0; const s = new Set(); for (let i = 0; i < d.length; i += 44) { if (d[i + 3] > 200) n++; s.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); } return [n / (d.length / 44), s.size]; }));
    const c = await cards(); check(c.length >= 9 && c.every(q => q[0] > .8 && q[1] > 12), 'an empty boat card: ' + JSON.stringify(c)); await page.unroute(/pov\/(hull_|)(cabin|longhaul|express|yacht)[^/]*\.(pk|json|jpg)/); await ev(() => closePanel(1));
    // the boat in use is the boat in the scene, and a bigger engine is a different one to look at
    for (const k of await ev(() => HULLS.filter(k => k !== 'kayak'))) {
      const r = await ev(async k => { S.fl = {own: HULLS.slice(), use: k}; for (let i = 0; i < 200 && !(k === 'skiff' ? POV.d.boat : POV.d[k]); i++) { if (i % 20 === 0) hullLoad(k); await new Promise(r => setTimeout(r, 200)); } const look = e => { putBoat(k, {...boatSet(k), eng: e}); buildBoat(myHull()); const s = []; boatG.traverse(o => { if (o.isMesh) s.push(o.geometry.uuid); }); return s; }, a = look(0), b = look(1); putBoat(k, {...boatSet(k), eng: 0}); return [W3.bk, a.length, b.some(q => !a.includes(q)), FLEET[k].eng || BKIT.eng]; }, k);
      check(r[0] === k && r[1] > 5, `you own the ${k} but the scene has the ${r[0]}`); check(r[2] || ['express', 'yacht'].includes(k), `a second engine on the ${k} cannot be seen`);
    }
    await ev(() => { S.fl = {own: HULLS.slice(), use: 'cabin'}; tunaIn(); }); await until(() => TC.on && MG.on && W3.bk, 'the tuna chase'); check(await ev(() => W3.bk === 'cabin' && TC.k === 'cabin'), 'the tuna chase is in another boat than yours'); await ev(() => tunaEnd());
  });
}

// what lives around the boat comes and goes, and a torch that is off gives no light
if (want('night')) {
  await open({}); await ready();
  await part('night', async () => {
    await ev(() => { S.hour = 10; S.trip = null; titleOut(1); openFish(); }); await until(() => G.on && !document.querySelector('#rdv,#ldv') && GUL.F.sea, 'the boat and its gulls', 60000); await ev(async () => { for (let i = 0; i < 400 && (GUL.pk?.n || 0) < 70; i++) { gullSeek(.1); if (i % 20 === 0) await new Promise(r => setTimeout(r, 30)); } });
    const g = await ev(() => { const F = GUL.F.sea, o = U.uDay.value, r = (d, n) => { let a = 0; U.uDay.value = d; for (let i = 0; i < n * 10; i++) { gullFly(F, .1); if (F.L.some(g => g.userData.s.k === 'sit')) a++; } return a / n / 10; }, day = r(1, 2400); r(.1, 40); const still = F.L.filter(g => g.userData.s.k !== 'fly').length; U.uDay.value = o; return [day, still]; });
    check(g[0] < .45, `a gull stands on the boat ${Math.round(g[0] * 100)}% of the day`); check(!g[1], 'a gull sleeps on the bow all night');
    // night: the water around you with the torch on and off
    const l = await ev(async () => { S.hour = 23; G.lit = null; const w = async v => { S.tor = v; for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 150)); if (v ? TOR.i > .5 : TOR.i < .02) break; } await new Promise(r => setTimeout(r, 400)); return [TOR.i, U.uFlI.value]; }; for (let i = 0; i < 60 && !torNight(); i++) await new Promise(r => setTimeout(r, 200)); const on = await w(1), off = await w(0); S.tor = 1; return [torNight(), on, off]; });
    check(l[0], 'it never got dark'); check(l[1][1] > .1, 'the torch gives no light: ' + l); check(l[2][1] < .02, 'the torch is off and the water is still lit: ' + l);
  });
}

// ───────── the party boat: a captain with a plan, and spots that differ ─────────
if (want('captains') || want('spots')) {
  await open({boat: 'party', len: 1, rides: 2, place: 'clemente', cash: 5000, spot: {clemente: 2}}); await ready();
  await part('spots', async () => {
    const bad = await ev(() => {
      const o = [], over = []; for (const id in SPOTS) { const L = SPOTS[id].map((s, i) => { const P = placeAt(id, i), m = {}; let t = 0; for (const z of [0, 1, 2]) for (const k in P.fish) if (!SP[k].protect) { const v = P.fish[k] * reach(k, s, P); m[k] = Math.max(m[k] || 0, v); } for (const k in m) t += m[k]; for (const k in m) m[k] /= t; if (!t) o.push(`${id} ${s.k} is empty`); if (s.kind !== 'deep' && s.fam.length === 1 && m[s.fam[0]] < .33) o.push(`${id} ${s.k} is not full of ${s.fam[0]}: ${m[s.fam[0]]}`); return s.kind === 'deep' ? 0 : m; }).filter(Boolean); for (let a = 0; a < L.length; a++) for (let b = 0; b < a; b++) { let x = 0; for (const k in L[a]) x += Math.min(L[a][k], L[b][k] || 0); over.push(x); } for (let n = 0; n < 40; n++) { const l = luckPlan(id, n * 977); if (!l.includes(2)) o.push(id + ' has no good spot today'); } }
      const av = over.reduce((a, b) => a + b, 0) / over.length; if (av > .72) o.push('spots are too alike: ' + av.toFixed(2)); return o; });
    check(!bad.length, bad.slice(0, 4).join(', '));
  });
  await part('captains', async () => {
    await ev(() => { titleOut(1); panel('trip'); }); await sleep(500); await tap('[data-pl="boat"]'); await sleep(700); check(await ev(() => document.querySelectorAll('[data-cface]').length === 3), 'three captains should be at the dock');
    const k = await ev(() => dayCaps()[0]); await tap(`[data-cap="${k}"]`); await tap('#pgo'); await until(() => G.on && S.trip?.cap, 'the captain to take the boat out');
    check(await ev(k => S.trip.cap.k === k && G.P.sp.i === S.trip.cap.st[0].i, k), 'wrong captain, or not at the first stop'); await until(() => !$('capb').hidden && $('capb').innerText.length > 20, 'the captain to say the plan'); check(await ev(() => S.spot.clemente === 2), 'the captain changed the spot you had picked for your own boat');
    await ev(() => capHush()); await tap('#bspot'); check(await ev(() => !!$('mini') && document.querySelectorAll('[data-rq]').length > 4), 'the route page'); const from = await ev(() => { CPS[S.trip.cap.k].yes = 9; return G.P.sp.i; });
    await ev(() => { window.dice = Math.random; Math.random = () => .01; }); await tap('[data-rq="move"]'); await ev(() => { Math.random = window.dice; }); await until(i => G.P.sp.i !== i && !G.moving, 'the boat to move when asked', 60000, from); check(await ev(() => S.trip.cap.n === 1 && S.trip.cap.ask === 'y'), 'the request was not counted'); await drawn('at the second stop');
    // an overnight that goes on to a second island: the trip carries on, and comes home to where it started
    await ev(() => { const T = S.trip, p = 'catalina', q = {p, i: 1, h: 2}; T.log = [{k: 'calico', w: 4, kept: 1, cash: 9, pts: 30}]; T.cap.st = [...T.cap.st.slice(0, T.cap.n + 1), q]; G.mode = 'idle'; G.F = null; G.bite = null; window.was = [T.seed, G.out]; CP.mv = {...q, why: 'time', t: 0}; capGo(); });
    await until(() => !G.moving && G.P.id === 'catalina' && G.on, 'the run to the second island', 60000); check(await ev(() => S.trip.id === 'catalina' && S.trip.from === 'clemente' && S.trip.log.length === 1 && G.out > was[1] + 1 && G.P.sp.i === 1 && !!S.trip.past.clemente && S.trip.luck.length === SPOTS.catalina.length), 'the trip did not carry over to the second island'); await drawn('at the second island'); await ev(() => capHush()); await tap('#bspot'); check(await ev(() => /San Clemente/.test($('panel').textContent) && /Catalina/.test($('panel').textContent)), 'the route page does not show both islands'); await ev(() => closePanel(1));
    await ev(() => { G.out = S.trip.len + .1; }); await until(() => !G.on && open === 'review', 'the captain to head home', 60000); check(await ev(() => S.place === 'clemente' && /San Clemente and Catalina/.test($('pbody').textContent)), 'the trip did not come home to where it started'); check(await ev(() => /route with/.test($('pbody').textContent)), 'the route is missing from the review'); await money(); await ev(() => closePanel(1));
  });
}

// ───────── the map: the chart you start from, and the page of spots in a trip ─────────
if (want('maps')) {
  await open({place: 'catalina', cash: 3000, hour: 10}); await ready();
  await part('maps', async () => {
    await ev(() => { titleOut(1); }); await sleep(1500); await until(() => AM.e.ca?.o && AM.e.ca.g.ok, 'the chart of the whole coast');
    // the pictures and the names have to be on it, in every kind of map
    /* a machine without a graphics card paints late, so it gets time, but an empty map still fails */ const looks = async (sel, what) => until(sel => { const c = document.querySelector(sel); if (!c?.width) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 97) s.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); return s.size > 12; }, what, 20000, sel);
    for (const m of ['std', 'depth', 'wind', 'sat']) { await tap('#mapv [data-am="mode"]'); await tap(`#mapv [data-m="${m}"]`); await sleep(900); if (await ev(() => !!document.querySelector('#mapv .amm'))) await tap('#mapv .amm header button'); await looks('#mapv .amv', `the ${m} chart to be drawn`); }
    await ev(() => { S.mp = 'std'; AMO.turn(); choose('catalina'); }); await sleep(900); await tap('#mapv [data-am="loc"]'); await until(() => AMO.pt?.some(p => p.id === 'catalina'), 'the spots of the island to show up close');
    // however far a finger drags, the chart stops at its edge (where the screen shows more than there is, open sea to the west or south may stay in view, never more than that)
    const pull = async (sel, fy, dx, dy, n) => { const [x, y, r] = await ev(([q, f]) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x + r.width * .45, r.y + r.height * f, Math.min(r.width, r.height) * .2]; }, [sel, fy]); for (let k = 0; k < n; k++) { await down(x - dx * r, y - dy * r); for (const u of [-.4, .2, .7, 1]) await move(x + dx * r * u, y + dy * r * u); await up(); await sleep(50); } /* the flick runs out by itself, later on a slow machine */ let a, b = ''; do { a = b; await sleep(500); b = await ev(() => JSON.stringify([AMO.get(), AMH.v])); } while (a !== b); };
    const past = who => ev(who => { const h = who === 'home' ? AMO : AMH, v = h.get(), z = h.size(), b = amBox(who === 'home' ? 'ca' : h.pid), m = who === 'home' ? 0 : .31, p = who === 'home' ? [0, 0, 0, 0] : amPad(), w = (b[2] - b[0]) * m, t = (b[3] - b[1]) * m; return [(b[0] - w - v.x) * v.s - p[0], (b[1] - t - v.y) * v.s - p[1], (v.x + z.w / v.s - b[2] - w) * v.s - p[2], (v.y + z.h / v.s - b[3] - t) * v.s - p[3]].map(Math.round); }, who);
    for (const t of ['Islands', 'Lakes']) { await ev(t => { AM.free = 0; [...document.querySelectorAll('#mapv button')].find(b => b.textContent.trim() === t).click(); }, t); await sleep(900); await ev(() => AMO.set(goalView())); await sleep(200); const from = await ev(() => { const v = AMO.get(); return [v.x, v.y]; }), first = await past('home'), had = (await ev(() => { const v = AMO.get(), z = AMO.size(), b = amBox('ca'), x = z.w - (b[2] - b[0]) * v.s, y = z.h - (b[3] - b[1]) * v.s; return [x, 0, 0, y]; })).map((q, i) => Math.max(q, i % 3 ? 0 : first[i], 0) + 3);
      for (const [dx, dy] of [[-1, -1], [1, 1]]) { await pull('#mapv', .42, dx, dy, 14); const e = await past('home'); check(e.every((q, i) => q <= had[i]), `the ${t} chart slides past its edge: ${e} px`); if (dx < 0) check(await ev(q => Math.abs(AMO.get().x - q[0]) > 5, from), `a finger does not move the ${t} chart`); } }
    await ev(() => { [...document.querySelectorAll('#mapv button')].find(b => b.textContent.trim() === 'Islands').click(); choose('catalina'); }); await sleep(700);
    // every way between two spots stays on the water and is no silly detour
    const bad = await ev(async () => { const o = []; for (const id of ['catalina', 'bigbear', 'cortes', 'tahoe']) { await amGet(id).p; SPOTS[id].forEach((s, i) => { if (!i) return; const W = amWay(id, 0, i), d = amMi(W), q = amMi([W[0], W[W.length - 1]]); if (!(d > 0) || d > q * 3.2 + 1) o.push(`${id} 1 to ${i + 1}: ${d}`); }); } return o; }); check(!bad.length, bad.join(', '));
    await ev(() => openFish(0)); await until(() => G.on, 'the water'); await sleep(900); await ev(() => panel('spots')); await until(() => AM.e.catalina?.g.ok, 'the map of the island'); await sleep(700); await looks('#amc ~ .spots .amv, .spots .amv', 'the map of spots to be drawn');
    { const x0 = await ev(() => AMH.get().x); for (const d of [-1, 1]) { await pull('.amh', .22, d, d, 8); const e = await past('trip'); check(Math.max(...e) < 3, `the map of the island slides past its edge: ${e} px`); if (d < 0) check(await ev(x => Math.abs(AMH.get().x - x) > .3, x0), 'a finger does not move the map of the island'); } await ev(() => amSeat(0)); await sleep(300); }
    const i = await ev(() => AMH.cur === 1 ? 2 : 1); await ev(() => { window.CLK = 0; addEventListener('click', () => CLK++, true); });
    // a machine without a graphics card is still painting the map here, and a tap it answers late counts as a long press, which is no click. So: wait for quick frames, and tap again if no click came at all
    for (let k = 0; k < 3 && !await ev(() => CLK); k++) { await ev(async () => { for (let i = 0, n = 0; i < 40 && n < 3; i++) { const t = performance.now(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); n = performance.now() - t < 200 ? n + 1 : 0; } }); await tap(`#mini .ams[data-i="${i}"]`); await sleep(900); } { const q = await ev(i => AMH.sel === i && !$('amk').hidden && AMH.ways().length === 1 ? '' : `${CLK} clicks, picked ${AMH.sel} of ${AMH.pt.length}, card ${$('amk').hidden ? 'hidden' : 'open'}, ${AMH.ways().length} ways, page ${open}, view ${JSON.stringify(AMH.v)}`, i); check(!q, `tapping spot ${i + 1} does not show it, or the way to it: ${q}`); } await drawn('a spot picked on the map');
    await tap('.amgo'); await until(i => G.P.sp.i === i && !G.moving, 'the boat to go to the spot picked on the map', 60000, i);
  });
}

// ───────── the yacht's bar: a drink, a talk with an answer you pick, something to eat, and a toast ─────────
if (want('bar')) {
  await open({place: 'catalina', cash: 5000, hour: 14}); await ready();
  await part('bar', async () => {
    await ev(() => { titleOut(1); miniIn('partyyacht'); }); await until(() => PY.on && PY.g && PPL.ok && !YLD.on, 'the yacht'); await sleep(900);
    await ev(() => { $('pytalk')?.remove(); PYV.q = null; PY.gate = 0; /* a slow picture must not slow the clock down: it makes up for the time a frame took */ let t0 = performance.now(); window.barClock = setInterval(() => { const t = performance.now(), n = Math.max(4, Math.min(100, Math.round((t - t0) / 50))); t0 = t; for (let i = 0; i < n; i++) if (PY.on && AC.on) PLAY.partyyacht.tick(.05); }, 60); });
    const btn = async t => { await until(t => [...document.querySelectorAll('#acb button')].some(b => b.textContent === t && !b.disabled), `the button “${t}”`, 60000, t); await ev(t => [...document.querySelectorAll('#acb button')].find(b => b.textContent === t).click(), t); };
    const pick = async t => { await until(t => [...document.querySelectorAll('#acm button')].some(b => b.textContent.includes(t)), `“${t}” on the menu`, 20000, t); await ev(t => [...document.querySelectorAll('#acm button')].find(b => b.textContent.includes(t)).click(), t); };
    const [en, zh] = [await ev(() => LANG !== 'zh'), 0], T = (e, z) => en ? e : z;
    for (const i of [0, 1]) {
      await ev(i => { const b = DKB[i]; YWK.x = b.x - b.f[0] * .35; YWK.y = YWK.ey = PYD[b.y]; YWK.z = b.z - b.f[1] * .35; dkSit(b); }, i); await until(() => DK.on && !DK.busy, 'a seat at the bar');
      // somebody speaks first, and the answer you pick is remembered
      await until(() => !!$('btk'), 'somebody to start a conversation', 60000); const id = await ev(() => Object.keys(BT.seen).at(-1)); check(await ev(() => document.querySelectorAll('#btk .as button').length > 1), 'no answers to pick from');
      await ev(() => document.querySelector('#btk .as button').click()); await until(() => !$('btk') && !!$('pys'), 'an answer to what you said'); check(await ev(id => S.bt.a[id] === 0, id), 'what you said was not remembered');
      await ev(() => { BT.shut = 1; }); await until(() => !$('btk'), 'the talk to end'); let c = await money();
      await btn(T('Order a drink', '点酒')); await pick(i ? T('Margarita', '玛格丽特') : T('Draft beer', '扎啤')); await btn(T('Take a sip', '喝一口')); check(await ev(c => S.cash < c, c), 'the drink cost nothing'); await until(() => !DK.busy && DK.gl.left === 2, 'the first sip'); await drawn('at the bar');
      await ev(() => { BT.shut = 1; btShut(); }); await btn(T('Cheers', '碰杯')); await until(() => !DK.busy && DK.gl.left === 1, 'the toast'); check(await ev(() => !(AC.o.ln > .001)), 'you did not sit back after the toast');
      c = await money(); await btn(T('More', '更多')); await pick(T('Bar food', '下酒小吃')); await pick(T('Olives', '橄榄')); await btn(T('Have a bite', '吃一口')); check(await ev(c => S.cash === c - 6, c), 'the olives cost something else'); await until(() => !DK.busy, 'the bite');
      await ev(() => acUp()); await until(() => !DK.on, 'to get up');
    }
    await ev(() => { clearInterval(window.barClock); miniOut(); }); await sleep(400);
  });
}

// ───────── the yacht's dining table: the waiter brings what you order, you pay at the end, and what you owe waits at the gangway ─────────
if (want('dine')) {
  await open({place: 'catalina', cash: 5000, hour: 19}); await ready();
  await part('dine', async () => {
    await ev(() => { titleOut(1); S.dnd = {o: 0, d: 0, g: null}; miniIn('partyyacht'); }); await until(() => PY.on && PY.g && PPL.ok && !YLD.on, 'the yacht'); await sleep(900);
    // the Avalon's two sliding doors (79y3-doors): the bridge door stops you until you tap it and shuts again behind you; the galley door opens by itself
    await ev(() => { $('pytalk')?.remove(); PYV.q = null; PY.gate = 0; }); await until(() => !!YWK.R && !!YDR.L[1].P, 'the walking plan and the doors', 60000);
    { const r = await ev(async () => { const T = n => { for (let i = 0; i < n; i++) PLAY.partyyacht.tick(.05); }, put = (x, y, z) => { const [q] = wkNear(x, y, z); [YWK.x, YWK.y, YWK.z] = q; YWK.ey = YWK.y; wkSet(); }, B = YDR.L[1], G = YDR.L[0], o = {}; put(0, PYD.d2, -7.1); T(4); o.shut = B.o === 0 && wkFit(0, B.z, PYD.d2) === null; o.btn = AC.spots.find(s => s.k === 'brdoor').near(); o.plan = YWK.R.some(p => Math.abs(p[1] - PYD.d2) < .3 && p[2] < -9);
        ydrOpen(); T(30); o.open = B.o === 1 && wkFit(0, B.z, PYD.d2) !== null; put(.3, PYD.d2, -3.0); T(40); o.again = B.o === 0; put(.2, PYD.d1, -2.6); T(30); o.gfar = G.o === 0; put(.1, PYD.d1, -5.9); T(30); o.gnear = G.o === 1; return o; });
      check(r.shut && r.btn && r.plan && r.open && r.again, 'the bridge door does not stop you, open on a tap or shut behind you: ' + JSON.stringify(r)); check(r.gfar && r.gnear, 'the galley door does not open by itself: ' + JSON.stringify(r)); }
    // the glass pool at the stern can be got into, and gives strength back (79y3-doors, 98b-beachclub)
    // the people aboard have names and stay themselves (99f-know): nobody twice, a first hello tells you the name and leaves a closeness behind; and the waiter has things to do between orders (79x5)
    { const r = await ev(async () => { const G2 = PY.cr.filter(c => c.d[7]?.gid), ids = G2.map(c => c.d[7].gid); const [q] = wkNear(1.2, PYD.d1, -5.1); [YWK.x, YWK.y, YWK.z] = q; YWK.ey = YWK.y; wkSet(); for (let i = 0; i < 40 && !knNear(); i++) await new Promise(d => setTimeout(d, 100)); const c = knNear(), id = c?.d[7].gid, lab0 = c ? knLabel(c) : ''; if (c) { knTalk(c); for (let i = 0; i < 12 && (PYV.q || i < 2); i++) { PYV.q?.click(); await new Promise(d => setTimeout(d, 150)); } } return [G2.length > 12, new Set(ids).size === ids.length, ids.every(i => !!gsrOf(i)), !!c, lab0 === tr('Say hello', '打个招呼'), c ? knOf(id)[0] === 8 && knOf(id)[1] === 1 : false, c ? knLabel(c).includes(tr(...gsrOf(id)[1])) : false, typeof wjTick === 'function' && typeof wjHome === 'function' && WJS.length === 4, typeof pwMenu === 'function' && pwHearts(60) === '♥♥♥♡♡' && pwHearts(0).length === 5]; }); check(r.every(Boolean), `the Avalon's guests have no names of their own, or a hello leaves nothing behind: ${r}`); }
    { const r = await ev(async () => { const [q] = wkNear(0, BC.top, 21.3); [YWK.x, YWK.y, YWK.z] = q; YWK.ey = YWK.y; wkSet(); stT().en = 50; const o = {near: AC.spots.find(s => s.k === 'gpool').near()}; glpIn(); o.sit = AC.on === 1 && GPL.on === 1; for (let i = 0; i < 40; i++) PLAY.partyyacht.tick(.05); o.en = stEn(); acUp(); o.out = !AC.on && Math.abs(YWK.z - q[2]) < .01; return o; }); check(r.near && r.sit && r.en > 51 && r.out, 'the glass pool can not be got into, or gives no strength: ' + JSON.stringify(r)); }
    await ev(() => { $('pytalk')?.remove(); PYV.q = null; PY.gate = 0; let t0 = performance.now(); window.dineClock = setInterval(() => { const t = performance.now(), n = Math.max(4, Math.min(100, Math.round((t - t0) / 50))); t0 = t; for (let i = 0; i < n; i++) if (PY.on && DN.on) PLAY.partyyacht.tick(.05); }, 60); YWK.x = DN.x - .8; YWK.z = DN.z + 1.2; YWK.y = PYD.d1; dnSit(); });
    await until(() => !!$('dnm') || !!$('dnb'), 'the table'); const c = await money();
    await ev(() => { dnMenu(); }); await until(() => !!$('dnm'), 'the menu'); check(await ev(() => /[a-z]/i.test($('dnm').textContent) && /[\u4e00-\u9fff]/.test($('dnm').textContent)), 'the menu is not in two languages');
    await ev(() => { dnOrder(DISH.find(d => d.k === 'steak')); }); await until(() => WAI.tab.length === 1 && !!$('pys'), 'the waiter to serve'); check(await money() === c, 'something was charged before the bill');
    await until(() => !WAI.busy, 'the waiter to leave'); await ev(() => dnBite()); await until(() => !WAI.b && dnLeftP() === 2 || dnLeftP() < 3 && !WAI.b, 'a bite'); await drawn('at the table');
    await ev(() => dnUp()); check(await ev(() => !!DN.on), 'you got up without paying'); await until(() => !!$('dnl'), 'the bill'); await tap('#dnl .tp button:nth-child(4)'); await tap('#dnl .go');
    check(await money() === c - Math.round(48 * .3) - 48, 'the bill does not add up'); check(await ev(() => S.dnd.g === 30 && !S.dnd.o && !S.dnd.d), 'the tip was not remembered');
    await until(() => !WAI.busy, 'the waiter to take the bill'); await ev(() => dnUp()); await until(() => !DN.on, 'to get up');
    // a friend at the table holds the menu: you sit on another chair, ask for it, get it handed and hand it on; and the next visit has other guests
    const mp = await ev(async () => { const w = t => new Promise(r => setTimeout(r, t)), out = [], q = { md: 7, mp: [0, 1, -1, Date.now(), 0, 1], j: 1, lk: packLook() }, m = { q, t: { x: 0, y: PYD.d1, z: -4, k: 1, h: 0 }, nm2: 'Sam', g: null }; YN.m.set('zz', m); dnSit(); await w(300); out.push(MPS.seat === 1 && MPS.st === 0 && !$('dnm') && !!$('dnb').querySelector('[data-mp=ask]')); $('dnb').querySelector('[data-mp=ask]')?.click(); out.push(MPS.ask > 0); q.mp = [0, 2, 1, Date.now(), 0, 0]; await w(1700); q.mp = [0, 0, -1, Date.now(), 0, 0]; await w(700); out.push(MPS.st === 1 && !!$('dnm') && !!$('dnm').querySelector('[data-mp=to]')); $('dnm')?.querySelector('[data-mp=to]')?.click(); await w(300); out.push(MPS.st === 2 && !$('dnm')); m.g?.removeFromParent(); YN.m.delete('zz'); await w(1900); out.push(MPS.st === 1); dnUp(); await w(200); out.push(!DN.on);
      const who = n => gstMix(n).filter(gstIs).map(d => d[6] + (d[7].lady || '')).join(); out.push(who(11) !== who(12) && PYCREW.some(d => d[7].nm === 'guard') && PYCREW.filter(d => d[7].o).length > 5); return out; });
    check(mp.every(Boolean), 'the menu at a table of friends, and other guests: ' + mp);
    // the next time you owe something, the guard says so before anything else
    await ev(() => { clearInterval(window.dineClock); S.dnd.o = 40; miniOut(); }); await sleep(500); const d = await money(); await ev(() => { PY.fr = 0; miniIn('partyyacht'); }); await until(() => PY.on && !YLD.on && !!PYV.q, 'the guard'); check(await ev(() => PYV.q.innerText.includes('$40')), 'the guard does not ask for what you owe'); await ev(() => PYV.q.querySelector('button').click()); await until(() => S.dnd.d === 0, 'to pay what you owe'); check(await money() === d - 40, 'the guard took something else');
    await ev(() => { $('pytalk')?.remove(); PYV.q = null; miniOut(); }); await sleep(400);
  });
}

// ───────── somebody on the pier who would like to come fishing, and then does ─────────
if (want('pal')) {
  await open({film: 1, casts: 60, cash: 5000, hour: 10}); await ready(); await until(() => canFilm() && PPL.ok, 'the boat and the people');
  await part('pal', async () => {
    await ev(() => { titleOut(1); miniIn('pier'); }); await until(() => PR.on && !!PAL.L[0]?.g, 'somebody on the pier', 90000);
    const cash0 = await ev(() => { S.cash = Math.max(S.cash, 2000); return S.cash; });
    const k = await ev(() => { const m = PAL.L[0]; PR.x = m.g.position.x + (m.g.position.x > 0 ? -1.5 : 1.5); PR.z = m.g.position.z; return m.k; });
    await until(() => PAL.nr && !$('palb').hidden, 'the button to say hello');
    await until(() => { const g = PAL.L[0].g, B = ['f_bootL|0', 'f_bootR|0'].map(n => PPL.g[n]); let n = 0; g.traverse(q => { if (q.isSkinnedMesh && q.visible && B.includes(lodOf(q.geometry))) n++; }); return n === 2; }, 'her boots');
    // her lips move while she is heard, and her hair has a weight of its own (75b-body, 75m-hair)
    await ev(() => faceTalk(PAL.L[0].g, 1.5)); await until(() => { let m = 0; PAL.L[0].g.traverse(q => { if (q.isSkinnedMesh && q.visible && q.userData.mood !== undefined) m = Math.max(m, q.morphTargetInfluences[2]); }); return m > .12; }, 'her lips to move', 8000);
    check(await ev(() => PICG[PAL.L[0].k]?.v ? PICG[PAL.L[0].k].v.hr[1].userData.hv.value.isVector3 : true), 'her hair has no weight');
    // far away she is drawn with fewer triangles: the thinner lists are in her files
    check(await ev(() => { const g = PAL.L[0].g, T = f => { LOD.fix = f; let n = 0; g.traverse(q => { if (q.isMesh && q.visible && q.geometry.userData.R) { q.onBeforeRender(null, null, cam); n += q.geometry.drawRange.count; } }); return n; }, a = T(0), b = T(1), c = T(2); LOD.fix = -1; return PBODY.v.I1.length > 0 && a > b * 1.8 && b > c * 1.4 && c > 0; }), 'she has no thinner levels for far away');
    // the game's own anglers are drawn thinner when they are far (75o-far), and whole again when near
    const thin = () => PR.L.reduce((n, a) => { a.b?.traverse(q => { if (q.isSkinnedMesh && q.geometry.userData.of) n++; }); return n; }, 0);
    await ev(() => { LOD.fix = 2; }); await until(() => PR.L.reduce((n, a) => { a.b?.traverse(q => { if (q.isSkinnedMesh && q.geometry.userData.of) n++; }); return n; }, 0) > 3, 'thinner anglers', 40000);
    await ev(() => { LOD.fix = 0; }); await sleep(600); check(await ev(thin) === 0, 'an angler stayed thin up close'); await ev(() => { LOD.fix = -1; });
    // every button has to be the one that a finger on it reaches
    await until(() => !!$('acts'), 'the one button'); if (await ev(() => $('miniv').classList.contains('many'))) await tap('#acts'); const row = await ev(() => [...document.querySelectorAll('#acts, #actp button, #prwb button')].filter(b => b.offsetParent && !b.hidden).map(b => { const r = b.getBoundingClientRect(), x = r.x + Math.min(r.width / 2, 24); return [b.textContent, x > innerWidth || document.elementFromPoint(x, r.y + r.height / 2)?.closest('button') === b]; })); check(row.length > 1 && row.every(r => r[1]), 'a finger reaches the wrong button: ' + row.filter(r => !r[1])); if (await ev(() => !!$('actp'))) await ev(() => [...document.querySelectorAll('#actp button.a')].find(b => /hello|Talk|招呼|聊聊/i.test(b.textContent)).click()); else await tap('#palb');
    // two questions with an answer to pick, then the invitation
    for (let i = 0; i < 3; i++) { await until(() => !!$('btk'), 'her line ' + i, 60000); check(await ev(() => document.querySelectorAll('#btk .as button').length > 1), 'no answers to pick from'); await drawn('talking on the pier'); // a second tap lands where the answer was. Nothing may be waiting there, least of all a button that starts something and costs money
      check(await ev(() => { const L = [...document.querySelectorAll('#btk .as button')].map(b => b.getBoundingClientRect()); document.querySelector('#btk .as button').click(); return L.every(r => !document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button')); }), 'a button lies under the answers'); }
    await until(() => !PAL.tk, 'the talk to end', 60000); check(await ev(() => !!S.pal && S.pals[S.pal] === 0), 'the promise was not remembered'); const who = await ev(() => S.pal);
    check(await ev(c => S.cash === c - PALFEE && S.palp === S.pal, cash0), 'inviting her did not cost what it said');
    await ev(() => miniOut()); await until(() => !PR.on && !MG.on, 'to leave the pier'); check(await ev(() => !PAL.L.length && !PAL.tk && !$('btk')), 'the pier left people behind');
    // she follows you on both yachts, up the stairs of the first and out of the tender on the second
    await ev(() => { S.cash = Math.max(S.cash, 2000); });
    for (const y of ['partyyacht', 'star']) {
      await ev(y => miniIn(y), y); if (y === 'partyyacht') { await until(() => PY.on && PY.g && PPL.ok && !!PLG.m && !YLD.on, 'the yacht', 90000); await sleep(900); /* past the guard */ await ev(() => { PY.gate = 0; PY.scan = null; PYV.q?.remove(); PYV.q = null; $('pytalk')?.remove(); pyGo(PYSTOPS.findIndex(s => s.k === 'dance'), 1); }); }
      await until(y => PLG.on === y && !!PLG.m && (y === 'star' ? MS.on : !!PLG.p), 'her aboard ' + y, 90000, y);
      if (y === 'star') { await until(() => PLG.m.g.visible, 'her in the tender'); check(await ev(() => PLG.m.g.parent === MSB.m), 'she is not in the tender'); await ev(() => msRideEnd()); await until(() => !MS.ride && !!PLG.p, 'to step aboard'); }
      const from = await ev(() => { const q = plgMe(); (PLG.on === 'star' ? PR : YWK).k.f = 1; return [q.x, q.z]; }); await until(a => { const q = plgMe(); return Math.hypot(q.x - a[0], q.z - a[1]) > 1.5; }, 'to walk on ' + y, 90000, from); await ev(() => { YWK.k = {}; PR.k = {}; });
      await until(() => { const q = plgMe(), p = PLG.m.g.position; /* at the Olympic's stern you both stand on the platform, a long way under the top deck */const fy = PLG.on === 'star' && MS.bc ? SBW.y - MSD.D : q.y; return PLG.m.g.visible && Math.hypot(p.x - q.x, p.z - q.z) < 2 && Math.abs(p.y - fy) < .6; }, 'her to catch up on ' + y, 30000); await drawn('with company on ' + y);
      await ev(() => miniOut()); await until(() => !PY.on && !MS.on, 'to leave ' + y, 60000); check(await ev(() => !PLG.m && !$('plgb')), 'she was left behind on ' + y); await ev(() => { if (MG.on) miniOut(); }); await until(() => !MG.on, 'to be back after ' + y);
    }
    // she is on the dock, and can be left there
    await ev(() => { S.place = 'catalina'; S.boat = 'skiff'; RIDE.seen = {catalina: 1}; rideOut(); }); await until(() => RIDE.n === 'dock' && !!RIDE.dp?.pl, 'her on the dock'); await drawn('at the dock with company');
    await ev(() => { PCL.force = 'yes'; document.querySelector('#dockp .pal button').click(); }); check(await ev(() => !S.pal && !RIDE.dp.pl), 'she could not be left behind'); await ev(w => [...document.querySelectorAll('#dockp .pal button')].find(b => b.textContent === palN(w)).click(), who); check(await ev(() => RIDE.dp.call?.st === 'ring'), 'the phone does not ring'); await until(() => !!RIDE.dp?.pl && !RIDE.dp.pl.way, 'her to come after the call', 60000);
    await tap('#fskip'); await until(() => G.on && !RIDE.on && !!PAL.c, 'her aboard'); await sleep(600);
    // she has her own place, hooks something, and lands or loses it
    check(await ev(() => PAL.c.st !== G.st && W3.crew.includes(PAL.c)), 'she stands where you stand');
    await until(() => G.here?.length > 0, 'fish to be here'); const bit = await ev(() => { const r = Math.random; Math.random = () => .5; try { PAL.c.act = 0; /* on a slow machine she may have one on already */ PAL.c.m = 'sink'; PAL.c.t = 0; stepCrew(.01); } finally { Math.random = r; } return [PAL.c.m, PAL.c.act, PAL.c.t, G.mode]; }); check(bit[0] === 'fight', 'no bite for her: ' + bit);
    await ev(() => { const r = Math.random; Math.random = () => .5; try { PAL.c.act = 0; PAL.c.m = 'fight'; PAL.c.t = 0; stepCrew(.01); } finally { Math.random = r; } }); check(await ev(() => PAL.c.m !== 'fight' && !!PAL.c.fish), 'her fish did not come up'); await sleep(500); await drawn('with company aboard');
    await ev(() => { G.out = 2; goHome(); }); check(await ev(w => S.pals[w] === 1, who), 'the trip together was not counted'); check(await ev(() => !S.pal && !S.palp), 'the next trip would be free'); await money();
  });
}

// ───────── all nine mini games, one after another without reloading, so leftovers show ─────────
const QUICK = {
  num: () => { MG.hp = 0; }, net: () => { MG.left = 0; miniEnd(); }, pool: () => { MG.T = MG.t + .1; }, squid: () => { MG.T = MG.t + .1; }, scoop: () => { MG.T = MG.t + .1; },
  run: () => PLAY.run.done.call(PLAY.run, MG.fin = MG.fin || {got: 0}),
};
const games = [...Object.keys(QUICK), 'lobster', 'traps', 'jetski', 'tuna', 'dive', 'shop'];
if (games.some(want)) {
  await open({gfx: 2, lang: 'zh'}); await ready();
  const parts = () => ev(() => [...$('miniv').querySelectorAll('[id]')].filter(e => !e.closest('#mres') && (!e.closest('[hidden]') || e.closest('[hidden]') === $('miniv'))).map(e => e.id)), clean = await parts();
  const enter = async k => {
    await ev(() => { if (MG.on) miniOut(); if (open) closePanel(1); if (!TT.on) titleIn(); }); await sleep(400); await tap('#tmini'); await tap(`[data-mini="${k}"]`);
    await until(k => MG.on && MG.k === k, k + ' to open', 30000, k); await sleep(900);
    const old = (await parts()).filter(i => i === 'nptr' && k !== 'num'); check(!old.length, 'left on screen by an earlier game: ' + old);
  };
  const left = async () => { const s = await ev(() => [!!MG.on, !!IN.m1]); check(!s[0], 'the game did not close'); check(!s[1], 'a finger is stuck'); const more = (await parts()).filter(i => !clean.includes(i)); check(!more.length, 'left on screen: ' + more); await money(); };
  for (const k of Object.keys(QUICK)) await part(k, async () => {
    await enter(k); await down(W * .5, H * .55); await drag(); check(await ev(() => MG.dn), 'does not feel the finger'); await drawn(k);
    // the number fish swims the way the finger slides, wherever on the screen it lies, and turns as soon as the finger does. A mouse, which is all Safari's engine has here, leads the fish to where it points
    if (k === 'num') { const go = async (dx, dy) => { await up(); await ev(() => { MG.x = MG.y = MG.vx = MG.vy = 0; MG.imm = 9; }); const [X, Y, q] = cdp ? [W * .3, H * .75, 12] : [W * .5, H * .5, Math.min(W, H) * .07]; await down(X, Y); for (let i = 1; i < 6; i++) { await move(X + dx * i * q, Y + dy * i * q); await sleep(40); } /* a slow machine swims slowly too */for (let i = 0; i < 40; i++) { await sleep(200); if (await ev(([a, b]) => MG.x * a - MG.y * b > .45, [dx, dy])) break; } return ev(() => [MG.x, MG.y]); };
      const r = await go(1, 0), l = await go(-1, 0), u = await go(0, -1); check(r[0] > .4 && l[0] < -.4 && u[1] > .4, `the fish does not follow the finger: right ${r}, left ${l}, up ${u}`); if (cdp) check(await ev(() => !$('nstk').hidden), 'the stick under the finger is missing'); }
    // the finger is still down when time runs out, as it would be in play
    await ev(QUICK[k]); await sleep(1200); await up(); await until(() => !$('mres').hidden, 'the score card'); await tap('#mot'); await sleep(400); await left();
  });
  const pull = async () => { for (let i = 0; i < 80 && await ev(() => LB.st) === 'pull'; i++) { await down(W * .6, H * .25); await move(W * .6, H * .5); await sleep(60); await move(W * .6, H * .8); await sleep(60); await up(); } };
  const sort = async () => {
    await until(() => LB.st === 'sort' && LB.sort, 'the lobsters on deck'); await drawn('sorting lobsters');
    for (let i = 0; i < 14; i++) { const s = await ev(() => LB.st !== 'sort' || $('msort').hidden ? 'over' : LB.sort && LB.sort.i < LB.sort.L.length ? LB.sort.L[LB.sort.i] >= LEGAL : 'wait');
      if (s === 'over') { check(i, 'there was nothing to sort'); return; } if (s === 'wait') { await sleep(300); continue; }
      const was = await ev(() => LB.sort.i); await tap(s ? '#mkeep' : '#mtoss'); await until(n => LB.st !== 'sort' || !LB.sort || LB.sort.i !== n || $('msort').hidden, 'the next lobster', 20000, was); await sleep(700); }
  };
  await part('lobster', async () => {
    await enter('lobster'); for (const [x, y] of [[.2, .45], [.35, .6], [.5, .4], [.65, .55], [.8, .42]]) { await down(W * x, H * y); await sleep(60); await up(); await sleep(200); }
    await tap('#mdip'); await until(() => LB.st === 'pull', 'the nets to soak'); await sleep(500); await drawn('pulling a hoop net'); await pull(); check(await ev(() => LB.st) !== 'pull', 'the net never came up');
    if (await ev(() => LB.st === 'sort')) await sort(); await ev(() => miniOut()); await left();
  });
  await part('traps', async () => {
    await enter('traps'); await drawn('running the trap line'); await until(() => LB.st === 'cruise' && LB.buoy.visible && !LB.got, 'a buoy to come up', 60000);
    // a slow machine blinks past the moment it is alongside, so hold it there for the tap
    await ev(() => { LB.bz = LB.zz; }); await down(W * .6, H * .5); await sleep(60); await up();
    // a slow machine can miss the buoy, so the hook itself may be given
    if (!await ev(() => !!LB.got)) await ev(() => { LB.bz = LB.zz; PLAY.traps.down?.(MG.px, MG.py); }); await until(() => LB.got || LB.st !== 'cruise', 'the hook to catch the buoy', 20000);
    await sort(); await ev(() => { LB.T = .1; }); await until(() => !$('mres').hidden, 'the score card'); await tap('#mdn'); await sleep(500); await left();
  });
  // every shop from its card: the door shows at once, the room opens, a thing comes off the shelf, and nothing is left behind
  await part('shop', async () => {
    await until(() => POV.d.lures && POV.d.rods && PPL.ok, 'the tackle to load', 90000);
    for (const k of ['bait', 'chain', 'pro']) {
      await ev(() => panel('shops')); check(await ev(async k => { const m = document.querySelector(`[data-shop=${k}] img`); await m.decode().catch(() => 0); return m.naturalWidth > 100; }, k), 'no picture of the ' + k + ' shop');
      await ev(k => document.querySelector(`[data-shop=${k}]`).click(), k); check(await ev(() => SH.on && !$('shw').hidden && !$('shopv').hidden), 'the door of the ' + k + ' shop did not show');
      await until(() => SH.on && !SH.wait && $('shw').hidden, 'the ' + k + ' shop to open', 90000); await drawn('the ' + k + ' shop');
      const r = await ev(() => { const n = SH.items.length, tags = SH.items.filter(q => q.tag).length, kinds = new Set(SH.items.map(q => q.sec)).size; shopTo(SHOPS[SH.k].sec.findIndex((c, i) => SH.items.some(q => q.sec === i && q.kind !== 'bait'))); const it = SH.items.find(q => q.sec === SH.ix); shopPick(it); return [n, tags, kinds, !!$('shb').querySelector('h3')]; });
      check(r[0] > 9 && r[1] > 5 && r[2] > 3 && r[3], 'the shelves of ' + k + ' are wrong: ' + r); await sleep(400); await ev(() => { shopBack(); shopOut(); }); check(await ev(() => !SH.on && !SH.s && $('shopv').hidden && !$('mapv').hidden), 'still inside after leaving');
    }
    // back out while the lights are still off
    await ev(() => { shopIn('chain'); $('shwx').click(); }); await sleep(600); check(await ev(() => !SH.on && $('shopv').hidden && !Object.keys(SHJ).length), 'leaving at the door does not work');
  });
  // over the side: swim, look, shoot a bass put in front of the gun, bring it in, come up, go home with it
  await part('dive', async () => {
    await enter('dive'); await until(() => DV.f.length > 10 && DV.mk >= DV.f.length, 'the fish to load', 90000); await down(W * .2, H * .6); await up(); await sleep(300); await drawn('diving');
    const at = () => ev(() => [DV.p.x, DV.p.y, DV.p.z, DV.yaw, DV.pit]); let a = await at();
    if (cdp) { await down(W * .2, H * .6); await move(W * .2, H * .6 - 60); /* a slow machine swims slowly too */await until(a => Math.hypot(DV.p.x - a[0], DV.p.y - a[1], DV.p.z - a[2]) > .4, 'the left thumb to swim', 40000, a); await up(); let b = await at(); check(await ev(() => !DV.in.stick), 'the swim stick is stuck'); a = b;
      await down(W * .6, H * .4); for (let i = 1; i < 7; i++) { await move(W * .6 - i * 8, H * .4 + i * 10); await sleep(30); } await until(a => DV.yaw > a[3] + .1 && DV.pit < a[4] - .1, 'the right thumb to look around', 20000, a); await up(); }
    else await move(W * .5, H * .5); // a mouse steers by where it points, so it rests in the middle
    await sleep(300);
    await ev(() => { const f = DV.f.find(f => f.k === 'calico' && !f.gone); window.tf = f; f.w = 4; f.len = dvLen('calico', 4) * .0254; f.sp = 0; DV.p.set(0, -4, -3); DV.v.set(0, 0, 0); DV.yaw = 0; DV.pit = 0; DV.air = 1; DV.ld = 1; f.p.set(0, -4, -5.4); f.v.set(0, 0, 0); f.yaw = 0; f.pt = 0; f.al = -99; f.bt = 0; f.g = f.p.clone(); f.t = 99; f.gr = null; });
    // cold water wears you down, warm water does not, the boat's side warms you, and climbing out of a pool leaves you wet (80d)
    { const r = await ev(() => { const o = {}, keep = [DV.p.clone(), DV.w, TMP.b, TMP.w, TMP.said, {...stT()}]; TMP.said = 3; const go = (t, p, sec) => { DV.w = {...DV.w, water: t}; DV.p.set(...p); stT().en = 80; const s = tmpSwim(); for (let i = 0; i < sec * 5; i++) tmpStep(.2, s); return +(stEn() - 80).toFixed(2); };
        TMP.b = 0; o.cold = go(56, [0, -5, -30], 120); o.b = TMP.b; dvTemp(); o.sign = $('dvt').children.length; o.boat = go(56, [DVS.boat.position.x + 1, -.33, DVS.boat.position.z + 2], 40); o.b2 = TMP.b; TMP.b = 0; o.warm = go(76, [0, -1, -30], 120); o.wet = TMP.w; dvTemp(); o.none = $('dvt').children.length;
        DV.p.copy(keep[0]); [DV.w, TMP.b, TMP.w, TMP.said] = keep.slice(1, 5); Object.assign(stT(), keep[5]); return o; });
      check(r.cold < -4 && r.b < -.35 && r.sign === 2, 'cold water did nothing: ' + JSON.stringify(r)); check(r.boat > -2 && r.b2 > -.15, 'the boat did not warm you: ' + JSON.stringify(r)); check(r.warm === 0 && r.wet === 1 && r.none === 0, 'warm water: ' + JSON.stringify(r)); }
    const press = async q => { const r = !cdp ? [W * .5, H * .5] : await ev(q => { const r = $(q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, q); await down(...r); };
    await press('dvf'); await until(() => !!(DV.F || DV.s?.back || tf.gone), 'the shaft to fly', 20000); await up(); check(await ev(() => !!DV.F || tf.gone), 'a shot from eight feet missed');
    await ev(() => { if (DV.F) DV.F.e = 0; }); await press('dvf'); await until(() => DV.bag.length === 1, 'the fish to come in', 40000); await up(); check(await ev(() => !DV.bag[0].s), 'a legal bass was called short');
    const cash = await ev(() => S.cash); await ev(() => { DV.p.y = -.33; MG.t = DV.T; }); await until(() => !$('mres').hidden, 'the score card'); check(await ev(() => S.cash) > cash, 'the fish was not paid for'); await tap('#mot'); await sleep(400); await left(); check(await ev(() => !DVS.s && !$('dvh')), 'the reef is still loaded');
  });
  // the starter kit, a thing dragged to another cell, what stays home, and the way back
  await part('backpack', async () => {
    await ev(() => { if (MG.on) miniOut(); if (open) closePanel(1); S.cash = 2000; delete S.own.kit; S.pk = null; S.fbs = 0; S.bt = {...S.bt, cool: 0}; S.own.bt = []; ST.tab = 'kit'; hidePops?.(); panel('tackle'); });
    await tap('[data-bx=kit]'); check(await ev(() => S.own.kit === 1 && S.cash === 2000 - KIT.c && fbT() === 1 && snTier() > 0), 'the starter kit was not handed over');
    await ev(() => { panel('pack'); PKU.pg = 'bag'; packPanel($('pbody')); }); await sleep(900); await ev(() => document.querySelector('.bk').scrollIntoView({block: 'start'})); await sleep(200);
    const at = await ev(() => { const i = S.pk.it.findIndex(e => pkDim(e[0])[1] === 1), e = S.pk.it[i], g = document.querySelector('.bkc'), c = (x, y) => { const r = g.querySelectorAll('span')[y * PKB.s.w + x].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (!pkHit(x, y, 1, 1).length && c(x, y)[1] < innerHeight - 10) return {k: e[0], from: c(e[1], e[2]), to: c(x, y), cell: [x, y]}; const o = S.pk.it.find(q => q !== e && pkDim(q[0])[1] === 1); return {k: e[0], from: c(e[1], e[2]), to: c(o[1], o[2]), cell: [o[1], o[2]]}; });
    await down(...at.from); await sleep(60); for (let i = 1; i <= 5; i++) { await move(at.from[0] + (at.to[0] - at.from[0]) * i / 5, at.from[1] + (at.to[1] - at.from[1]) * i / 5); await sleep(40); } await up(); await sleep(300);
    check(await ev(a => { const e = S.pk.it.find(q => q[0] === a.k); return e[1] === a.cell[0] && e[2] === a.cell[1] && S.pk.m === 1 && !document.querySelector('.fly'); }, at), 'the thing did not land where it was dropped');
    const r = await ev(() => { const own = () => JSON.stringify(pkKinds().map(k => [k, pkTot(k)]).sort()); S.pk.it = S.pk.it.filter(e => e[0] !== 'sonar' && e[0] !== 'b_red'); const a = own(), o = {on: G.on, trip: S.trip}; closePanel(1); G.boat = 'skiff'; G.w0 = {...wxFor(S.place), rk: .5}; tripStart(0); o.boat = pkWhere(); o.guns = gunsOwn().length === (S.own.guns || []).length; o.hold = [fbBox().w, fbBox().h, fbFits('bluefin', 250)]; S.trip.log = []; S.trip.out = 0; closeTrip(); G.boat = 'kayak'; tripStart(0); o.home = S.hm?.b_red?.[0]; o.sonar = snTier(); o.fits = [fbFits('calico', 3), fbFits('bluefin', 250)]; const b = own() !== a; S.trip = {...S.trip, log: [], out: 0}; closeTrip(); return {...o, less: b, same: own() === a, left: !!S.hm}; });
    check(r.boat === 'boat' && r.guns && r.hold[0] === 10 && r.hold[1] >= 10 && r.hold[2], 'your own boat has no locker and hold: ' + JSON.stringify(r)); check(r.home > 0 && r.sonar === 0 && r.less && r.same && !r.left, 'what stayed home did not come back: ' + JSON.stringify(r)); check(r.fits[0] && !r.fits[1], 'the small fish box holds the wrong fish');
    // rods aboard (81k5-rodrack): a boat carries a rod for each holder, the rest lie in the locker five cells long, and what stayed at home can not be used at sea
    // friends aboard: what they carry takes rows of the hold from the bottom, as far as your own things leave them free, and the hold folds to the rows in use
    { const r = await ev(() => { const keep = [JSON.stringify(S.pk), S.place, S.fl && JSON.stringify(S.fl), PKW]; S.place = 'catalina'; S.fl = {own: [], use: 'skiff'}; PKW = 'boat'; pkS().bt = {it: []}; const H = LKH[lkHull()], a = pkB().h; PKU.gs = [{n: 'Ann', c: 25}, {n: 'Bo', c: 8}]; const b = pkB().h, t = lkTaken(); pkS().bt.it = [['ice', 0, H - 2, 0]]; const c = pkB().h; PKU.gs = null; const d = pkB().h; S.pk = JSON.parse(keep[0]); S.place = keep[1]; S.fl = keep[2] ? JSON.parse(keep[2]) : undefined; PKW = keep[3]; return [a === H, b === H - 4, t === 33, c >= H - 2 + 1 && c <= H, d === H, typeof pkCarry() === 'number']; }); check(r.every(Boolean), `the hold does not make room for what friends bring: ${r}`); }
    { const r = await ev(async () => { const keep = [S.own.rods.slice(), JSON.stringify(S.pk), S.place, S.fl && JSON.stringify(S.fl), RDH.skiff]; S.place = 'catalina'; S.fl = {own: [], use: 'skiff'}; S.own.rods = ['ul', 'lb', 'mb', 'js', 'rr', 'su']; S.pk.rd = []; PKW = 'boat'; const o = {n: rdN(), yacht: RDH.yacht, kayak: RDH.kayak, hand: rdAb()[0] === RIG().rod, ab0: rdAb().length};
        RDH.skiff = rdAb().length; o.add = rdAdd('js'); o.over = rdOver().slice(); o.cell = pkP().it.filter(e => e[0] === 'rod.js').map(e => pkWH(e)); o.has = rdHas('js'); o.home = rdHas('su');
        const it = pkP().it; for (let y = 0; y < pkB().h; y++) for (let x = 0; x < pkB().w; x++) if (!pkHit(x, y, 1, 1).length) it.push(['b_anch', x, y, 0]); o.full = rdRoom(); o.no = rdAdd('rr'); pkP().it = it.filter(e => e[0] !== 'b_anch'); o.drop = rdDrop('js'); o.gone = !pkP().it.some(e => e[0] === 'rod.js');
        panel('pack'); await new Promise(r => setTimeout(r, 400)); o.strip = !!document.querySelector('.bkrod'); closePanel(1); [S.own.rods, , S.place] = keep; S.pk = JSON.parse(keep[1]); if (keep[3]) S.fl = JSON.parse(keep[3]); else delete S.fl; RDH.skiff = keep[4]; PKW = ''; return o; });
      check(r.n === 8 && r.yacht === 16 && r.kayak === 2 && r.hand && r.strip, 'the rod holders are not counted or not shown: ' + JSON.stringify(r)); check(r.add === 1 && r.over[0] === 'js' && r.cell.length === 1 && r.cell[0][0] * r.cell[0][1] === 5 && r.has && !r.home, 'a rod beyond the holders does not lie five cells long in the locker: ' + JSON.stringify(r)); check(r.full === 0 && r.no === 0 && r.drop === 1 && r.gone, 'a rod came along with no room for it, or would not go home: ' + JSON.stringify(r)); }
  });
  // aboard the yacht, out on a jet ski with the walking stick, back, and off the yacht again, all by touch
  await part('jetski', async () => {
    await ev(() => { S.cash = 5000; if (MG.on) miniOut(); if (open) closePanel(1); if (!TT.on) titleIn(); miniIn('partyyacht'); }); await until(() => PY.on && PY.g && PPL.ok && !YLD.on, 'the yacht');
    // the guard is not what this is about
    await ev(() => { PY.gate = 0; PY.scan = null; PYV.q?.remove(); PYV.q = null; $('pytalk')?.remove(); const g = PY.cr.find(c => c.d[7].nm === 'guard'); if (g) { g.d[1] = 99; if (g.g) g.g.position.x = 99; } pyGo(PYSTOPS.findIndex(s => s.k === 'ski'), 1); });
    const at = () => ev(() => { const r = $('wk').querySelector('i').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); let [x, y] = await at();
    await down(x, y); await move(x, y - 50); await until(() => !!$('jsb'), 'the jet skis to be in reach'); await up(); await tap('#acts'); await tap('#actp button.a:last-child, #actp button.a:nth-of-type(3)'); await until(() => JS.on && !!JS.me, 'the jet ski'); await drawn('on the jet ski');
    [x, y] = await at(); await down(x, y); await move(x, y - 50); await until(() => JS.me.v > 4, 'the jet ski to speed up'); const h = await ev(() => JS.me.h); await move(x + 45, y - 30); await until(h => Math.abs(nrm(JS.me.h - h)) > .5, 'the jet ski to turn', 60000, h);
    await move(x, y + 55); await until(() => JS.me.v < .5, 'the jet ski to brake'); await up(); await tap('#mq', 450); await until(() => !JS.on && PY.ws, 'to be back on the yacht'); await sleep(500);
    // a hand of mahjong and a spin of the wheel. The tables' clock runs on by itself here: at a frame or two a second a deal would take minutes
    await ev(() => { window.tableClock = setInterval(() => { for (let i = 0; i < 4; i++) if (PY.on && AC.on) PLAY.partyyacht.tick(.05); }, 60); });
    await ev(() => { Object.assign(YWK, {x: -.6, z: 3.7, y: PYD.d2, ey: PYD.d2}); }); await until(() => AC.near && /mahjong|川麻/i.test($('acb')?.textContent || ''), 'the mahjong table to be in reach'); await tap('#acb button'); await until(() => MJT.s === 0, 'a chair at the table'); await sleep(600); await tap('#acb button');
    await until(() => MJT.ask?.w === 'que', 'the deal', 60000); await sleep(300); await tap('#acb button'); await until(() => MJT.g.river.flat().length > 0 || MJT.ask?.w === 'turn', 'the game to go on', 60000); await drawn('at mahjong'); await tap('#mq'); await until(() => !AC.on, 'to get up');
    // Dou Dizhu beside it: two guests, the bids, and one set of cards played from your hand
    await ev(() => { Object.assign(YWK, {x: .8, z: 3.6, y: PYD.d2, ey: PYD.d2}); }); await until(() => AC.near && /Dou Dizhu|斗地主/i.test($('acb')?.textContent || ''), 'the Dou Dizhu table to be in reach'); check(await ev(() => PY.cr.filter(c => c.d[0] === 'ddz' && !c.gone).length === 2), 'nobody to play Dou Dizhu with'); await tap('#acb button'); await until(() => DZT.on && !!$('acb'), 'a chair at Dou Dizhu'); await sleep(600); await tap('#acb button');
    // whoever wants it is the landlord, with 20 cards against 17 and 17
    await until(() => !!DZT.ask, 'your turn at Dou Dizhu', 60000); await ev(() => { if (DZT.ask.bid !== undefined) [...document.querySelectorAll('#gdh .a button')].pop().click(); }); await until(() => DZT.g?.lord >= 0 && !!DZT.ask && DZT.ask.bid === undefined, 'the first card to play', 90000); check(await ev(() => { const g = DZT.g; return g.h[g.lord].length <= 20 && $('gdh').querySelectorAll('.d .c').length === g.h[0].length; }), 'the hand on the screen is not yours');
    const n0 = await ev(() => { const n = DZT.g.h[0].length, b = [...document.querySelectorAll('#gdh .a button')].find(x => /Hint|提示/.test(x.textContent)); if (!b || b.disabled) { [...document.querySelectorAll('#gdh .a button')].find(x => /Pass|不出/.test(x.textContent)).click(); return 0; } b.click(); [...document.querySelectorAll('#gdh .a .go:not(.alt)')][0].click(); return n; });
    if (n0) await until(n => DZT.g.h[0].length < n, 'the cards to leave the hand', 20000, n0); await sleep(400); await drawn('at Dou Dizhu'); await tap('#mq'); await until(() => !AC.on && !DZT.on && !$('gdh'), 'to leave Dou Dizhu');
    await ev(() => { Object.assign(YWK, {x: -.6, z: 5.6, y: PYD.d1, ey: PYD.d1}); }); await until(() => /roulette|轮盘/i.test($('acb')?.textContent || ''), 'the roulette table to be in reach'); await tap('#acb button'); await until(() => !!$('rlb'), 'the betting board'); await sleep(600); await tap('#rlb button.g'); await tap('#acb button'); await until(() => RL.hist.length > 0 && !RL.st, 'the ball to land', 60000); await drawn('at roulette'); { const y = await ev(() => [PY.yaw, PY.pit]); await down(W * .5, H * .3); await move(W * .7, H * .45); await up(); check(await ev(y => Math.abs(PY.yaw - y[0]) > .1 && Math.abs(PY.pit - y[1]) > .05, y), 'you can not look round from a seat on the Avalon'); } await tap('#mq'); await until(() => !AC.on, 'to leave the table');
    await ev(() => { clearInterval(window.tableClock); pyGo(PYSTOPS.findIndex(s => s.k === 'ski'), 1); });
    // a line over the stern, back to the party, and off
    await until(() => !!$('acb') && !!$('acts'), 'the way to fish off the stern'); if (await ev(() => $('miniv').classList.contains('many'))) { await tap('#acts'); await tap('#actp button.a'); } else await tap('#acb .go'); await until(() => G.on && G.boat === 'pyacht' && G.mode === 'idle' && !G.pause, 'to fish off the yacht'); await drawn('off the stern'); await sleep(500);
    await tap('#bspot'); await until(() => PY.on && PY.ws && !G.on && !PY.gate, 'to be back at the party'); await sleep(500); await tap('#mq'); await tap('#pygo'); await until(() => !PY.on && G.on && G.boat === 'pyacht', 'to be fishing again'); await ev(() => { S.trip = null; openMapNow(); });
  });
  await part('tuna', async () => {
    await enter('tuna'); await down(W * .5, H * .55); await drag(8); await drawn('chasing tuna'); await up();
    // the rest without the picture: find a school, fly the kite, fight, land and settle up
    const r = await ev(() => {
      window.requestAnimationFrame = () => 0; const draw = R3.render; R3.render = () => {}; const go = (s, f) => { for (let i = 0; i < s * 30; i++) { f && f(); if (MG.on) miniTick(1 / 30); else if (G.on) step(1 / 30); } };
      MG.wait = 0; TC.x0 = .5; const steer = s => { MG.px = TC.x0 + Math.max(-.3, Math.min(.3, nrm(s.b - TC.h) * .5)); }, near = () => TC.sch.filter(q => q.up).sort((a, b) => a.D - b.D)[0];
      for (let k = 0; k < 90; k++) { const s = near(); if (!s) { go(1); continue; } if (s.D < 95) break; go(.5, () => { MG.dn = s.D > 75 ? 1 : 0; steer(s); }); }
      const s = near(); if (!s) return ['no school']; TC.wa = s.b; s.T = 90; for (let k = 0; k < 60 && !TC.rdy; k++) go(.3, () => { MG.dn = s.D > 42 && TC.v < 3 ? 1 : 0; steer(s); }); go(.1, () => { MG.dn = 0; }); if (!TC.rdy) return ['never in reach'];
      PLAY.tuna.act(); go(1); const K = G.K; let t = 0; while (G.K && K.st === 'fly' && t < 60) { go(.1, () => { G.hold = K.h + K.v * .25 < .2; }); t += .1; } G.hold = true; t = 0; while (G.K && t < 8) { go(.1); t += .1; } if (!G.F) return ['no bite', K.st, G.mode];
      G.lion = null; t = 0; while (G.mode === 'fight' && t < 500) { go(.2, () => { const F = G.F; if (!F) return; if (canSkip()) return skipReel(); G.hold = !!(CUES[F.mood][1] && F.ten / F.q.B < .7); }); t += .2; }
      const lost = G.mode === 'idle'; for (let i = 0; i < 80 && G.mode !== 'card' && !lost; i++) go(.5); const c = G.catch?.cash; if (!lost && G.mode === 'card') { settle(1); go(1.5); } R3.render = draw; return [lost ? 'lost' : 'landed', c, S.cash];
    });
    check(/landed|lost/.test(r[0]), 'the chase stopped: ' + r.join(', ')); if (r[0] === 'landed') check(Number.isFinite(r[1]) && Number.isFinite(r[2]), 'the tuna has no price: ' + r.join(', ')); await money();
  });
}

// ───────── the dock, the bait barge, the pier and the ship off it ─────────
if (['depart', 'pier', 'olympic'].some(want)) {
  await open({film: 1, casts: 60}); await ready(); await until(() => canFilm(), 'the boat model, which comes after the hands and rods');
  await part('depart', async () => {
    // your own boat at the dock, a scoop of sardines on the way out, and then the ride. The picture is slow here, so only the taps are real time
    await ev(() => { titleOut(1); S.place = 'catalina'; S.boat = 'skiff'; S.bait = {sardine: 0, squid: 0}; RIDE.seen = {catalina: 1}; rideOut(); }); await until(() => RIDE.on && RIDE.n === 'dock' && !!$('depgo'), 'the boat at the dock'); await drawn('at the dock');
    await tap('#depfast'); check(await ev(() => RIDE.dp.sp > 1.9), 'the loaders do not speed up'); await tap('#depgo'); await until(() => RIDE.n === 'bait' && RIDE.dp?.up, 'the bait barge', 120000); await drawn('at the bait barge');
    const c = await money(); await tap('#dockp .go.alt'); check(await ev(c => S.bait.sardine === 30 && S.cash === c - 8, c), 'a scoop of sardines was not sold'); await tap('#depgo'); await until(() => RIDE.n !== 'bait' && !$('dockp'), 'the boat to leave the barge', 120000);
    await tap('#fskip'); await until(() => G.on && !RIDE.on && G.boat === 'skiff', 'the fishing to start'); await sleep(400);
    // skipping it all from the dock, and switching it off for good
    await ev(() => { S.trip = null; openMapNow(); rideOut(); }); await until(() => RIDE.n === 'dock' && !!$('depgo'), 'the dock again'); await tap('#fskip'); await until(() => G.on && !RIDE.on && !$('dockp') && !RIDE.dp, 'the skip to work');
    check(await ev(() => { S.prep = 0; const L = filmPlan().L; S.prep = 1; return !L.includes('dock') && !L.includes('bait'); }), 'the dock can not be switched off'); await ev(() => { S.trip = null; openMapNow(); });
  });
  await part('pier', async () => {
    const c = await money(); await tap('#pin-monica'); await tap('#smc .go'); await until(() => G.on && G.boat === 'smpier' && G.mode === 'idle', 'to stand on the pier'); await drawn('fishing on the pier'); check(await ev(c => S.cash === c - 5, c), 'the pier costs something else'); check(await ev(() => $('gunb').hidden), 'a gun on a public pier'); check(await ev(() => { const r = $('smt').getBoundingClientRect(); return r.width && ![...document.querySelectorAll('#fishv button,#sonar')].some(e => { const o = e.getBoundingClientRect(); return e.id !== 'smt' && o.width && getComputedStyle(e).visibility !== 'hidden' && r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top; }); }), 'the boat button covers something');
    await ev(() => { press(); }); await sleep(900); await ev(() => release()); await until(() => G.mode === 'sink', 'the cast off the pier to land', 90000); await ev(() => { S.trip = null; openMapNow(); }); check(await ev(() => S.place !== 'monica'), 'the chart is stuck on the pier');
  });
  await part('olympic', async () => {
    const c = await money(); await ev(() => miniIn('star')); await until(() => typeof MS !== 'undefined' && MS.on && MS.ride, 'the boat to the Olympic'); await drawn('on the way to the Olympic'); await tap('#msb .go'); await until(() => !MS.ride && MS.cr.length > 12, 'the deck and its people', 120000); check(await ev(c => S.cash === c - 30, c), 'the ticket costs something else'); await sleep(500); await drawn('on the Olympic');
    // the boat lets you off on the platform at her stern; the lift behind the glass doors goes up to the top deck
    check(await ev(() => MS.bc === 1 && Math.abs(SBW.y - SBD.PY) < .01 && PR.z > 58 && MSB.m.parent === MS.ship), 'the boat does not let you off at the stern'); await ev(() => { PR.x = 0; PR.z = 55.3; msNear(1); }); check(await ev(() => document.querySelectorAll('#msb button').length === 3), 'the lift at the stern has not three other stops'); await ev(() => { sbLiftGo('top'); }); await until(() => !MS.bc && MS.dy === 0 && PR.z < 26 && !$('msf').classList.contains('on'), 'the lift to the top deck'); await sleep(300);
    // Dec 27: the staff wear the black sequin dress, somebody lies on a spread towel with her back on the rest, the slide's trough has a wall, and the arcade is white and gold with milky windows
    check(await ev(() => ['arcade', 'lift'].every(k => /^staff/.test(MSCREW.find(d => d[0] === k)[6].lady || '')) && !!LDO.sequin && MSCREW.filter(d => d[4] === 'lie').every(d => d[6].lady || d[6].wear === 'trunks')), 'the Olympic staff are not in the sequin dress, or a sunbather has no body of her own');
    check(await ev(() => MS.sm.geometry.index.count > 90 * 24 * 6 && MS.sm.geometry.boundingBox !== undefined && MS.dk.children.some(m => m.material?.transparent && Math.abs(m.material.opacity - .52) < .01)), 'the slide is still one thin sheet, or the arcade has no milky glass');
    // White Waves, the restaurant on its half deck (84r-whitewaves): the lift's fourth stop, guests none alike, a table by the window, the private room, and back up
    await ev(() => { window.gm0 = R3.info.memory.geometries; sbLiftGo('ww'); }); await until(() => MS.ww === 1 && !$('msf').classList.contains('on') && WW.cr.length === WWP.length && !!WW.wt, 'the lift to White Waves and its guests', 60000); await drawn('White Waves'); check(await ev(() => csnIn() === 4 && cmRoom() === 4 && cmPar(4) === WW.g), 'friends are not told you are in White Waves'); check(await ev(() => { const a = OC.g, q = shmOc(); return q.mach.length > 40 && q.box.length > 10 && (a || !OC.g); }), 'the plan of the casino is empty before you have been down there');
    // what is out of sight gives its graphics memory back: the ship while you sit in the restaurant, the restaurant once you are back on deck (Dec 27: a phone ran out and lost the 3D picture)
    check(await ev(() => R3.info.memory.geometries < window.gm0 + 50), 'in White Waves the hidden ship still fills the graphics memory');
    check(await ev(() => Math.abs(MS.dy - (WW.Y - MSD.D)) < .01 && WW.g.parent === MS.ship && MS.ship.children.filter(c => c.visible).length === 1 && $('ms').textContent.includes('White Waves')), 'in the restaurant the rest of the ship is still drawn, or you stand at the wrong height');
    check(await ev(() => { const one = L => { const K = L.filter(c => { const o = c.d[7] || {}; return !(o.o || o.chef || o.santa || o.lady); }).map(c => pySame(c.d[6], c.d[7] || {}, -1)); return new Set(K).size === K.length; }; return one(WW.cr) && one(MS.cr) && WW.cr.some(c => c.d[7].eyes === 0); }), 'two guests aboard have the same head: face, hair, hat, glasses and beard (79p3-nobodytwice)');
    check(await ev(() => { const a = wwSolve(-7.2, wwZ(2)), b = wwSolve(-20, 5), c = wwSolve(-4.7, -4); return Math.hypot(a[0] + 7.2, a[1] - wwZ(2)) > .3 && b[0] > WW.X0 && Math.abs(c[0] + 4.7) < .01 && Math.abs(c[1] + 4) < .01; }), 'you walk through a table or the glass, or the door to the private room is shut');
    { const c0 = await money(); await ev(() => { stT().en = 50; PR.x = -6.1; PR.z = wwZ(4); msNear(1); }); await tap('#msb .go'); await until(() => MS.act?.k === 'dine' && document.querySelectorAll('#msb button').length === 5, 'the menu at the window table'); await ev(() => document.querySelectorAll('#msb button')[0].click()); await until(() => /bite|吃一口/.test($('msb').textContent), 'the dish');
      for (let i = 0; i < 3; i++) { await ev(() => document.querySelector('#msb button').click()); await sleep(150); } check(await ev(c => S.cash === c - 28 && stEn() > 90, c0), 'dinner at White Waves cost or fed you wrong'); await ev(() => msAct(null)); }
    await ev(() => { PR.x = -4.7; PR.z = -5.7; msNear(1); }); check(await ev(() => /private|包厢/.test($('msb').textContent) && WW.dr >= 0), 'no seat in the private room');
    // the map of the ship opens as a stack of her decks: tap one and it opens flat, and back (87f-shipmap)
    await ev(() => { PR.x = -4.9; PR.z = 10; msNear(1); }); await until(() => !!$('shm') && SHM.k === 'ww', 'the little map of the restaurant'); await tap('#shm'); await until(() => SHM.S?.mode === 'stack' && SHM.S.T?.length === 7 && SHM.S.D[SHM.S.cur]?.k === 'ww' && SHM.S.D.filter(d => d.shut).length === 3, 'the stack of seven decks, three of them not open yet'); await sleep(700); await drawn('the decks');
    await ev(() => { const r = SHM.big.children[1].getBoundingClientRect(), t = SHM.S.T.find(t => t.i === 0); SHM.big.dispatchEvent(new MouseEvent('click', {clientX: r.left + 20, clientY: r.top + t.ly, bubbles: true})); }); await until(() => SHM.S?.mode === 'plan' && SHM.S.sel === 0, 'the top deck opened flat');
    await ev(() => { const r = SHM.big.children[1].getBoundingClientRect(); SHM.big.dispatchEvent(new MouseEvent('click', {clientX: r.left + 30, clientY: r.top + 18, bubbles: true})); }); await until(() => SHM.S?.mode === 'stack', 'all decks again'); await ev(() => shmBig(0)); check(await ev(() => !SHM.big && !SHM.S), 'the map does not close');
    check(await ev(() => { const a = wwSolve(-7, 22), b = wwSolve(-4.7, 22), c = WW.cr.find(c => c.d[7].lady === 'staffC'); return a[1] > 22.2 || a[1] < 21.8 ? Math.abs(b[1] - 22) < .01 && c.g.position.z > 22.4 : 0; }), 'the foyer of White Waves has no wall with a way through, or nobody stands at the stand'); check(await ev(() => WW.spots.some(q => q.k === 'wwout') && SBW.spots.some(q => q.k === 'wwdoor') && WW.door?.parent === MS.ship), 'White Waves has no door to the aft deck'); await ev(() => { PR.x = -3.2; PR.z = WW.ZL - .9; msNear(1); }); check(await ev(() => document.querySelectorAll('#msb button').length === 3), 'the lift in White Waves has not three other stops'); await ev(() => { sbLiftGo('top'); }); await until(() => !MS.ww && MS.dy === 0 && PR.z < 26 && !$('msf').classList.contains('on') && MS.ship.children.filter(c => c.visible).length > 20, 'the lift from White Waves to the top deck'); await sleep(300); await drawn('the top deck again'); check(await ev(() => R3.info.memory.geometries < window.gm0 + 80 && typeof texFit === 'function'), 'back on deck the restaurant still fills the graphics memory');
    for (const [k, x, z] of [['claw0', -2.7, 13.7], ['show', 0, -13.6], ['bridge', 0, -24.2], ['dine', 0, 35.6], ['pbar', 1.9, 1.9], ['pool', -3.0, -4]]) { await ev(([x, z]) => { PR.x = x; PR.z = z; msNear(1); }, [x, z]); check(await ev(() => document.querySelectorAll('#msb button').length > 0), 'nothing to do at ' + k); }
    // the bridge, a deck below at the bow (84s-bridge): down the companionway, the captain at his post, the wheel takes her sailing from here, and back up
    await ev(() => { PR.x = 0; PR.z = -23.9; msNear(1); }); check(await ev(() => MS.near === 'bridge' && !MSCREW.some(d => d[0] === 'helm')), 'no way down to the bridge at the bow, or the captain still stands in the open'); await ev(() => document.querySelector('#msb button').click()); await until(() => MS.br === 1 && !$('msf').classList.contains('on') && WHL.cr.length === 2, 'the way down to the bridge', 30000); await drawn('the bridge');
    check(await ev(() => Math.abs(MS.dy - (WHL.Y - MSD.D)) < .01 && WHL.g.parent === MS.ship && MS.wheel.parent === WHL.g && MS.ship.children.filter(c => c.visible).length === 3 && $('ms').textContent.includes(tr('Bridge', '船长室'))), 'on the bridge the rest of the ship is still drawn, or the wheel is not there'); check(await ev(() => csnIn() === 5 && cmRoom() === 5 && cmPar(5) === WHL.g), 'friends are not told you are on the bridge');
    check(await ev(() => { const a = whlSolve(0, -30), b = whlSolve(9, -22.5), c = whlSolve(0, -26.2); return a[1] > WHL.ZF && Math.abs(b[0]) < whlX(b[1]) && !(Math.abs(c[0]) < .9 && c[1] < -25.95 && c[1] > -26.45); }), 'you can walk through the glass or the console on the bridge');
    await ev(() => { PR.x = 0; PR.z = -25.2; msNear(1); }); check(await ev(() => MS.near === 'helm' && document.querySelectorAll('#msb button').length === 2), 'the wheel on the bridge offers nothing'); await ev(() => document.querySelector('#msb button').click()); await until(() => MS.act?.k === 'helm', 'taking the wheel', 20000); await sleep(600); check(await ev(() => MS.br === 1 && Math.abs(MS.wheel.rotation.z) < 3), 'sailing does not start from the bridge'); await ev(() => [...document.querySelectorAll('#msb button')].pop().click()); await until(() => !MS.act && !$('msf').classList.contains('on'), 'giving the wheel back', 20000); check(await ev(() => MS.br === 1 && Math.abs(PR.z + 24.4) < .3), 'after sailing you are not on the bridge');
    await ev(() => { PR.x = 3.3; PR.z = -23.0; msNear(1); }); check(await ev(() => MS.near === 'brup'), 'no way up from the bridge'); await ev(() => document.querySelector('#msb button').click()); await until(() => !MS.br && MS.dy === 0 && !$('msf').classList.contains('on') && MS.ship.children.filter(c => c.visible).length > 20, 'the way up from the bridge', 20000);
    // nothing stands in the way of the first stern stair: the fin that stood on the middle line behind its landing is gone (Dec 27: the stair faced a wall)
    check(await ev(() => { MS.ship.updateMatrixWorld(true); const R = new THREE.Raycaster(V3(0, 16.35, 41).applyMatrix4(MS.ship.matrixWorld), V3(0, -.02, 1).normalize()), h = R.intersectObject(MS.ship, true).find(q => q.object.visible && !q.object.material?.transparent); return !h || MS.ship.worldToLocal(h.point.clone()).z > 47.5; }), 'something stands right behind the landing of the first stern stair');
    // the tender lies clear of the platform and her skipper has come aboard
    check(await ev(() => { const b = MSB.m.position, c = MS.cr.find(c => c.d[7]?.nm === 'skip'); const a = MSB.m.rotation.y, f = [-Math.sin(a), -Math.cos(a)]; let ok = 1; for (let u = -4.8; u <= 4.8; u += .4) { const x = b.x + f[0] * u - f[1] * -1.45 * -1, z = b.z + f[1] * u; if (z < 62.5 && Math.abs(x) - 1.45 < sbXo(z) + .1) ok = 0; } return ok && !!c && c.g === MS.bo && c.g.parent === MS.dk; }), 'the tender lies in the platform, or her skipper is still at the wheel');
    // the way a player gets there: straight ahead from where the boat lets you off, and by the deck plan
    await ev(() => { PR.x = -1.4; PR.z = 27.2; PR.yaw = .02; for (let i = 0; i < 400 && !/claw/.test(MS.near); i++) { PR.mv = [0, -1]; msWalk(.05); msNear(); } PR.mv = [0, 0]; }); check(await ev(() => /claw/.test(MS.near)), 'the claw machines are not straight ahead');
    // the ship's announcement runs across once and is gone, and a drink at the pool bar is paid for and drunk
    await ev(() => tkSay('Welcome aboard')); check(await ev(() => $('tk')?.getBoundingClientRect().height < 60), 'the announcement is not one thin line'); await until(() => !$('tk'), 'the announcement to run past', 30000);
    { const c = await ev(() => { PR.x = 1.9; PR.z = 1.9; msNear(1); pdBar(); return S.cash; }); await ev(() => $('msb').querySelector('button').click()); check(await ev(c => S.cash < c, c), 'the drink was not paid for'); for (let i = 0; i < 3; i++) { await ev(() => $('msb').querySelector('.big').click()); await sleep(200); await ev(() => { for (let i = 0; i < 40; i++) MS.act.tick(.05); }); } check(await ev(() => $('msb').querySelectorAll('button').length === 4), 'the glass does not get empty'); await ev(() => msAct(null)); }
    await ev(() => { PR.x = 0; PR.z = 34; msNear(1); }); await until(() => SHM.k === 'star' && !!$('shm') && !!$('acts'), 'the little map and the one button'); check(await ev(() => getComputedStyle($('pyb')).display === 'none'), 'the row of buttons lies flat'); await tap('#shm'); await until(() => !!$('shmx'), 'the whole deck'); await tap('#shmx'); check(await ev(() => !$('shmx') && !!$('shm')), 'the map did not fold away'); await tap('#acts'); await ev(() => { [...document.querySelectorAll('#actp button')].find(b => /Deck plan|船上导览/.test(b.textContent)).click(); }); await tap('#msg button'); await until(() => /claw/.test(MS.near), 'the deck plan to lead to the claw machines'); await sleep(700); await tap('#msb .go'); await until(() => MS.act?.k === 'claw', 'the claw machine'); await tap('#msb .go');
    // the claw needs five seconds of its own clock, and a frame here can take two real ones, so the clock runs on by itself as at the yacht's tables
    await ev(() => { window.tableClock = setInterval(() => { for (let i = 0; i < 6; i++) if (MS.act?.k === 'claw') PLAY.star.tick(.05); }, 60); }); await until(() => /Try again|Again|One more/i.test($('msb').textContent), 'the claw to come back up', 120000); await ev(() => { clearInterval(window.tableClock); msAct(null); });
    // the casino below: down the steps, a machine that takes the stake and pays what it shows, the bar, and up again into the same daylight
    await ev(() => { PR.x = 2.7; PR.z = 28.3; msNear(1); window.sun0 = sunL.intensity; }); await tap('#msb .go'); await until(() => MS.act?.esc && !!$('msb').querySelector('button'), 'the escalator'); await drawn('on the escalator'); await until(() => MS.lv === 1 && OC.mach.length > 40 && !MS.act, 'the casino deck', 60000); await sleep(600); await drawn('in the casino');
    check(await ev(() => { for (const m of OC.mach) { if (m.busy) continue; const [x, z] = ocSolve(m.sx, m.sz); if (Math.hypot(x - m.sx, z - m.sz) > .3) return 0; } return 1; }), 'a machine nobody can reach');
    check(await ev(() => { PR.x = 0; PR.z = 17; PR.yaw = 0; for (let i = 0; i < 900 && PR.z > -14; i++) { const round = PR.z > 12 ? 1.5 : Math.abs(PR.z) < 4 ? 2.6 : 0; PR.mv = [PR.x < round ? 1 : 0, PR.z > 15.6 && PR.x < 1.3 ? 0 : -1]; msWalk(.05); } PR.mv = [0, 0]; return PR.z < -13; }), 'no way through to the bar');
    // the membership card is offered at the door, lies in the backpack in one cell, earns a point for a dollar staked, and your strength shows beside your cash
    await until(() => !!$('mcv') || !!S.mc?.o, 'the offer of a membership card', 20000); await ev(() => { $('mcv')?.querySelector('button').click(); }); check(await ev(() => !!S.mc.o && pkS().it.filter(e => e[0] === 'mco').length === 1 && pkDim('mco').join() === '1,1' && mcWith('o')), 'the card is not in the backpack in one cell'); await until(() => !!$('mcc') && !!$('shsn'), 'the card and your strength beside the cash');
    await ev(() => { /* one of the inner rows: by the wall a sofa is in reach too, and two things to do fold into one button */ const m = OC.mach.find(m => !m.busy && m.th < 4 && Math.abs(m.sx) < 3); PR.x = m.sx; PR.z = m.sz; msNear(1); }); await tap('#msb .go'); await until(() => !!OC.on, 'a seat at a machine'); const c1 = await money(); await tap('#msb .go'); check(await ev(c => S.cash === c - OC.bet, c1), 'the stake was not taken'); await sleep(150); check(await ev(() => Math.abs(S.mc.o.p - OC.bet) < .01 && S.mc.o.w === OC.bet && stEn() < 100), 'the stake earned no points or cost no strength');
    await ev(() => { const i = SLS.findIndex(s => s[0] === '7'); OC.on.res = [i, i, i]; OC.on.pay = slPay(OC.on.res) * OC.bet; window.tableClock = setInterval(() => { for (let i = 0; i < 6; i++) if (OC.on?.busy2) PLAY.star.tick(.05); }, 60); }); await until(() => OC.on && !OC.on.busy2, 'the reels to stop', 120000); check(await ev(c => S.cash === c - OC.bet + 500 * OC.bet, c1), 'three sevens did not pay 500 times'); await drawn('three sevens');
    await ev(() => { ocLeave(); const m = OC.mach.find(m => !m.busy && !m.hx && m.th > 3 && Math.abs(m.sx) < 3); PR.x = m.sx; PR.z = m.sz; msNear(1); }); await tap('#msb .go'); await until(() => OC.on?.th > 3 && OC.on.p.length === 5, 'a seat at a five-reel machine');
    const c2 = await money(), b2 = await ev(() => { clearInterval(window.tableClock); return OC.f5.lines * OC.f5.bet; }); await until(() => !OC.on.busy2, 'the machine at rest'); await ev(() => ocSpin()); await ev(() => { OC.on.st = 0; OC.on.k = 0; OC.on.res = Array.from({length: 5}, () => [3, 9, 9]); const r = f5Win(OC.on.res, OC.f5.lines, OC.f5.bet); OC.on.W = r.w; OC.on.pay = r.sum; window.tableClock = setInterval(() => { for (let i = 0; i < 6; i++) if (OC.on?.busy2) PLAY.star.tick(.05); }, 60); }); await until(() => OC.on && !OC.on.busy2, 'the five reels to stop', 120000);
    check(await ev(([c, b]) => OC.on.w.length === 3 && S.cash === c - b + OC.on.pay && [0, 1, 2, 3, 4].every(r => OC.on.strip[r][(OC.on.p[r] + 1) % 60] === 3 && OC.on.strip[r][OC.on.p[r]] === 9), [c2, b2]), 'five reels paid something other than what they show'); await drawn('five reels');
    // the board machine by the stairs: a run round the bay pays what its plan says, and getting up in the middle of one pays the same
    await ev(() => { stT().en = 100; clearInterval(window.tableClock); ocLeave(); const m = OC.mach.find(m => m.br); PR.x = m.sx; PR.z = m.sz; msNear(1); }); await tap('#msb .go'); await until(() => OC.on?.br, 'a seat at Bay Runner'); await drawn('at Bay Runner');
    // a finger on the picture turns your head, sideways and up and down; two quick taps look straight ahead again
    { await sleep(500); const a = await ev(() => { const v = MS.act.view(1); return [v.yaw, v.pit]; }); await down(W * .4, H * .4); await move(W * .55, H * .55); await up(); const b = await ev(() => { const v = MS.act.view(1); return [v.yaw, v.pit]; }); check(Math.abs(b[0] - a[0]) > .1 && Math.abs(b[1] - a[1]) > .1, 'you can not look round from the seat'); await ev(() => { $('wk').setPointerCapture = () => {}; const e = t => $('wk').dispatchEvent(new PointerEvent(t, {bubbles: true, clientX: 90, clientY: 200, pointerId: 7})); for (let i = 0; i < 2; i++) { e('pointerdown'); e('pointerup'); } }); check(await ev(() => PR.yaw === 0 && PR.pit === 0), 'two taps do not look straight ahead'); }
    await until(() => !OC.on.busy2, 'Bay Runner at rest', 60000);
    for (const leave of [0, 1]) { const w = await ev(leave => { S.cash += 100; const b = brSpin; let q; do q = b(0); while (!q.run); brSpin = () => q; const c = S.cash; ocSpin(); brSpin = b; BRS.fast = 1; if (leave) { for (let i = 0; i < 60; i++) PLAY.star.tick(.05); ocLeave(1); return S.cash - c + 20 - q.units; } const log = []; let i = 0; for (; i < 6000 && OC.on.busy2; i++) { const m = OC.on, w0 = m.win, c0 = S.cash, k = m.ph?.k; PLAY.star.tick(.05); if (S.cash !== c0) log.push([i, k, 'cash', S.cash - c0]); if (OC.on !== m || OC.on.win < w0) log.push([i, k, 'win', w0, OC.on?.win]); } const a1 = S.cash - c + 20 - q.units, a2 = OC.on.win - q.units; return OC.on.busy2 ? 'still going' : a1 || a2 ? JSON.stringify([a1, a2, i, OC.br, q.units, q.line, q.run.sum, q.run.S.length, !!q.free, log.slice(0, 6)]) : 0; }, leave); check(w === 0, `Bay Runner paid wrong by ${w}, ${leave ? 'left early' : 'played out'}`); }
    // the dice machine in the middle of the longer room (84t-dice): six seats round the dome, the rules pay as written, a played hand moves the right money, and your bets come back when you get up
    check(await ev(() => BUB.m.length === 6 && BUB.dice.length === 2 && BUB.m.every(m => m.hx === BUBH && OC.mach.includes(m)) && BUB.Z < -12.8 && BUB.Z - 1.3 > RB.z + 2.4 && ocSolve(0, -40)[1] < -24), 'the dice machine is not there with its six seats, or the room is not longer');
    check(await ev(() => { const T = (pt, b, a, c) => { const G = {...bubNew(), pt, b: {pass: 0, dont: 0, field: 0, seven: 0, craps: 0, ...b}}, o = bubRoll(G, a, c); return [o.pay, o.lose, G.pt, bubDown(G)].join(); }; return [T(0, {pass: 10}, 3, 4) === '20,0,0,0', T(0, {pass: 10, dont: 10}, 1, 1) === '20,10,0,0', T(0, {dont: 10}, 6, 6) === '10,0,0,0', T(0, {pass: 10}, 2, 2) === '0,0,4,10', T(4, {pass: 10, field: 5}, 1, 3) === '30,0,0,0', T(4, {pass: 10, dont: 5, seven: 5}, 3, 4) === '35,10,0,0', T(6, {pass: 10, field: 5, craps: 5}, 6, 6) === '60,0,6,10', T(6, {field: 5}, 3, 4) === '0,5,0,0'].every(Boolean); }), 'the dice machine pays a throw wrong');
    { await ev(() => { ocLeave(1); const m = BUB.m[1]; PR.x = m.sx; PR.z = m.sz; ocNear(1); }); check(await ev(() => document.querySelector('#msb button')?.textContent.includes(tr('CRAPS', '电子骰子机'))), 'no button to sit at the dice machine'); await ev(() => document.querySelector('#msb button').click()); await until(() => OC.on?.hx === BUBH, 'sitting down at the dice machine', 20000);
      const r = await ev(() => { stT().en = 100; const c = S.cash; bubBet('pass'); bubBet('pass'); bubBet('seven'); const c1 = S.cash; BUB.force = [5, 2]; ocSpin(); for (let i = 0; i < 80 && (BUB.roll || OC.on.busy2); i++) PLAY.star.tick(.05); const c2 = S.cash; bubBet('field'); ocLeave(); return [c - c1, c2 - c1, S.cash - c2, !!OC.on, BUB.G.pt, bubDown(BUB.G)]; }); check(r.join() === '15,45,0,false,0,0', `a hand at the dice machine went wrong: ${r}`); }
    // the dragon machines: pearls that stay and the dragon's free games pay what was worked out, played out or left half way; and no kind of machine has gone from the room
    check(await ev(() => OCT.every((_, i) => OC.mach.some(m => m.th === i))), 'a kind of machine has no machine left');
    await ev(() => { ocLeave(); const m = OC.mach.find(m => m.dt === 1); PR.x = m.sx; PR.z = m.sz; msNear(1); }); await tap('#msb .go'); await until(() => OC.on?.dt === 1, 'a seat at Dragon Tide'); await drawn('at Dragon Tide');
    for (const [kind, leave] of [['hold', 0], ['free', 0], ['hold', 1]]) { const w = await ev(([kind, leave]) => { S.cash += 100; const o = dtSpin; let q; do q = o(); while (!q[kind] || kind === 'hold' && !q.hold.S.some(s => s.n.length)); dtSpin = () => q; const c = S.cash; ocSpin(); dtSpin = o; if (leave) { for (let i = 0; i < 90; i++) PLAY.star.tick(.05); ocLeave(1); return S.cash - c + 20 - q.units; } for (let i = 0; i < 6000 && OC.on.busy2; i++) PLAY.star.tick(.05); return OC.on.busy2 ? 'still going' : S.cash - c + 20 - q.units + (OC.on.win - q.units); }, [kind, leave]); check(w === 0, `Dragon Tide (${kind}) paid or showed wrong by ${w}, ${leave ? 'left early' : 'played out'}`); }
    await ev(() => ocLeave()); await until(() => SHM.k === 'casino' && !!$('shm'), 'the map of the casino'); await ev(() => ocSit(OC.mach.find(m => m.dt === 0))); await until(() => !$('shm'), 'the map to make way for the machine');
    // the hot pot machines: a bun round, a lantern and getting up half way all pay what was worked out
    await ev(() => { ocLeave(); const m = OC.mach.find(m => m.th === 10); PR.x = m.sx; PR.z = m.sz; msNear(1); }); await tap('#msb .go'); await until(() => OC.on?.th === 10, 'a seat at Lucky Hot Pot'); await drawn('at Lucky Hot Pot');
    for (const [kind, leave] of [['mode', 0], ['k', 0], ['mode', 1]]) { const w = await ev(([kind, leave]) => { S.cash += 200; const o = htPlan; let q; do q = o(SL.bet); while (!q[kind]); htPlan = () => q; const c = S.cash, b = SL.bet; ocSpin(); htPlan = o; const go = n => { for (let i = 0; i < n && OC.on.busy2; i++) { PLAY.star.tick(.05); if (OC.on.ph?.k === 'lan') HTH.pick(OC.on); } }; if (leave) { go(90); ocLeave(1); return S.cash - c + b - q.pay; } go(9000); return OC.on.busy2 ? 'still going' : S.cash - c + b - q.pay + (OC.on.win - q.pay); }, [kind, leave]); check(w === 0, `Lucky Hot Pot (${kind}) paid or showed wrong by ${w}, ${leave ? 'left early' : 'played out'}`); }
    await ev(() => { clearInterval(window.tableClock); ocLeave(); PR.x = 2.4; PR.z = 22.9; msNear(1); });
    // a chair by the window with the sea behind the glass, the arm at the bar serves a drink that goes along to a machine, and a word with one of the women
    check(await ev(() => !!LQWM.m), 'no windows'); await until(() => $('cstop')?.textContent.includes(money(S.cash)), 'your cash on the screen');
    await ev(() => { const s = LQS.find(s => s.sofa); PR.x = 3.7; PR.z = s.z; PR.yaw = -Math.PI / 2; msNear(1); lqSit(s); }); await until(() => MS.act?.lg && /up|起身/i.test($('msb').textContent), 'a seat by the window'); await drawn('by the window'); await ev(() => msAct(null));
    { const c = await money(); await ev(() => { roSit(-.7); roOrder(ROD[0]); window.tableClock = setInterval(() => { for (let i = 0; i < 6; i++) PLAY.star.tick(.05); }, 60); }); await until(() => RB.cup?.it.left > 0 && RB.cup.st === 'idle', 'the arm to serve', 120000); check(await ev(c => S.cash === c - ROD[0].p, c), 'the drink cost something else'); await ev(() => { msAct(null); ocSit(OC.mach.find(m => !m.busy && m.th < 4)); }); check(await ev(() => !!RB.cup), 'the drink stayed at the bar'); await ev(() => { ocLeave(); clearInterval(window.tableClock); }); }
    check(await ev(() => LQL.L.length === 3 && LQL.L.every(w => w.g.parent)), 'the women are not there'); await ev(() => { const w = LQL.L.find(w => w.w === 'window'); PR.x = w.x + 1.3; PR.z = w.z; msNear(1); }); await until(() => !!LQL.nr, 'to stand beside her'); await ev(() => lqTalk(LQL.nr)); for (let i = 0; i < 3; i++) { await until(() => $('btk')?.querySelector('button:not(.x)'), 'something to say', 60000); await ev(() => $('btk').querySelector('button:not(.x)').click()); } await until(() => !LQL.tk && !MS.act, 'the talk to end', 60000);
    await ev(() => { PR.x = 2.4; PR.z = 22.9; msNear(1); }); await tap('#msb .go'); await until(() => !MS.lv, 'the top deck again'); await until(() => !MS.act && !MS.ride, 'the escalator to bring you up', 60000); await sleep(500); check(await ev(() => Math.abs(sunL.intensity - window.sun0) < .01 && MS.dk.visible && !OC.g?.parent && Math.hypot(PR.x - ESC.up, PR.z - ESC.uz) < 1.2), 'the top deck is not as it was'); await drawn('back on the top deck');
    // the beach club at her stern: through the gate in the rail down to the terrace, on your own feet down a stair to the water, a sunbed, a sofa, a swim off the ladder, and up again
    await ev(() => { PR.x = SBW.top[0]; PR.z = SBW.top[1]; msNear(1); }); check(await ev(() => /beach|海滩/i.test($('msb').textContent)), 'no way down to the beach club'); await tap('#msb .go'); await until(() => MS.bc === 1 && Math.abs(SBW.y - SBD.TY) < .01 && !$('msf').classList.contains('on'), 'the terrace'); await sleep(400); await drawn('on the terrace'); await until(() => SHM.k === 'sbay', 'the map of the beach club');
    check(await ev(() => { const go = (x, z) => { for (let i = 0; i < 300; i++) { const dx = x - PR.x, dz = z - PR.z; if (Math.hypot(dx, dz) < .12) return; PR.yaw = Math.atan2(-dx, -dz); PR.mv = [0, -1]; msWalk(.05); } }; go(6.1, 50.1); for (let s = .5; s < SBD.s1 + .4; s += .5) go(...sbAt(s)); go(0, 60); PR.mv = [0, 0]; return Math.abs(SBW.y - SBD.PY) < .01 && Math.abs(MS.dy - (SBD.PY - MSD.D)) < .01 && PR.z > 58; }), 'the stair does not lead down to the platform'); await sleep(300); await drawn('on the platform');
    check(await ev(() => { const y = SBW.y, [x, z] = sbSolve(PR.x, 53); return SBW.y === y && z > 54; }), 'you can walk through the wall under the terrace');
    await ev(() => { PR.x = .5; PR.z = 60.55; msNear(1); }); await tap('#msb .go'); await until(() => MS.act?.k === 'bed' && /up|起身/i.test($('msb').textContent), 'a sunbed'); await drawn('on a sunbed'); await ev(() => msAct(null));
    await ev(() => { PR.x = 0; PR.z = 61.9; PR.yaw = Math.PI; msNear(1); }); await tap('#msb .go'); await until(() => MS.act?.sea && !MS.act.view, 'the sea', 60000); check(await ev(() => MS.dy === -MSD.D && PR.z > 63), 'you are not in the water'); await ev(() => { PR.mv = [0, 1]; for (let i = 0; i < 200; i++) msWalk(.05); PR.mv = [0, 0]; }); check(await ev(() => PR.z > 63), 'you swim through the platform'); await sleep(300); await drawn('in the sea');
    await tap('#msb .go'); await until(() => !MS.act && SBW.y === SBD.PY && !$('msf').classList.contains('on'), 'the platform again');
    await ev(() => { PR.x = 2.5; PR.z = 52.1; SBW.y = SBD.TY; MS.dy = SBW.y - MSD.D; msNear(1); }); await tap('#msb .go'); await until(() => MS.act?.k === 'sofa', 'a seat on the sofa'); await drawn('on the sofa'); await ev(() => msAct(null));
    await ev(() => { PR.x = 1.0; PR.z = 50.0; msNear(1); }); await tap('#msb .go'); await until(() => !MS.bc && !$('msf').classList.contains('on'), 'the top deck from the beach club'); check(await ev(() => MS.dy === 0 && PR.z < 39 && /Olympic|奥林匹克/.test($('ms').textContent)), 'the top deck is not where you came back to');
    check(await ev(() => { const go = (x, z) => { for (let i = 0; i < 300; i++) { const dx = x - PR.x, dz = z - PR.z; if (Math.hypot(dx, dz) < .1) return; PR.yaw = Math.atan2(-dx, -dz); PR.mv = [0, -1]; msWalk(.05); } }; PR.x = 0; PR.z = 38.2; go(0, 39.6); const a = MS.bc; for (const Q of SBW.co) { for (const [x, z] of Q) go(x, z); if (Q === SBW.co[0]) go(-1.5, 44.9); if (Q === SBW.co[1]) go(-4.4, 49.2); } go(1, 54); PR.mv = [0, 0]; return a === 1 && Math.abs(SBW.y - SBD.TY) < .01 && PR.z > 53; }), 'the stairs from the gate do not lead down to the terrace'); await ev(() => { MS.bc = 0; MS.dy = 0; PR.x = 0; PR.z = 34; msNear(1); });
    // whoever you brought along is good company here too (86o): a chip with her name, into the pool with you in a two piece and dry again afterwards, the sunbed next to yours, down to the casino with you
    { const r = await ev(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = {}, keep = [S.pal, JSON.stringify(S.palm || {})], sv = save; save = () => {}; try { if (MS.act) msAct(null); for (const k of ['ww', 'br']) if (MS[k]) (k === 'ww' ? wwOut : whlOut)(); if (MS.lv) { ocBack(); for (let i = 0; i < 60 && MS.lv; i++) await w(100); } S.pal = Object.keys(PALS)[0]; S.palm = {[S.pal]: 60}; PR.x = -1; PR.z = -12; plgIn('star', MS.dk); for (let i = 0; i < 40 && !(PLG.m && PLG.m.g.visible); i++) await w(100); const m = PLG.m; o.in = [!!m, m?.g.parent === MS.dk, !!$('plgs') && !$('plgs').hidden];
        msSwim(-1, -4); for (let i = 0; i < 40 && PS.on !== 'pool'; i++) await w(100); o.pool = [PS.on, m.g === PS.wet, m.g.visible, Math.abs(m.g.position.y - (.05 - PD.deep)) < .02, Math.abs(m.g.position.x) < MSP.x, PS.dry.visible]; MS.act.btn[0][1](); for (let i = 0; i < 40 && !(PS.on === '' && m.g.visible); i++) await w(100); o.dry = [PS.on, m.g === PS.dry, m.g.visible];
        pdLie(2); for (let i = 0; i < 40 && PS.on !== 'sun'; i++) await w(100); o.sun = [PS.on, PS.bed, +m.g.position.z.toFixed(1), (MS.cr || []).some(c => c.g?.visible && Math.hypot(c.g.position.x + 5.9, c.g.position.z - PS.bed) < 1)]; msAct(null); await w(300);
        const q = psPar(); await ocLoad(); ocThere(); for (let i = 0; i < 60 && !(MS.lv && m.g.parent === OC.g); i++) await w(100); o.cas = [MS.lv, m.g.parent === OC.g, psPar() === OC.g, q === MS.dk]; plgOut(); o.out = [!PLG.m, !$('plgs'), !PS.wet]; } finally { [S.pal] = keep; S.palm = JSON.parse(keep[1]); save = sv; } return o; });
      check(r.in.every(Boolean), `whoever you invited does not come along on the Olympic (${JSON.stringify(r.in)})`); check(r.pool[0] === 'pool' && r.pool.slice(1, 5).every(Boolean) && !r.pool[5] && r.dry[0] === '' && r.dry[1] && r.dry[2], `she does not come into the pool with you, or stays in her two piece (${JSON.stringify([r.pool, r.dry])})`);
      check(r.sun[0] === 'sun' && r.sun[1] !== null && r.sun[2] === r.sun[1] && !r.sun[3], `she does not take a free sunbed next to yours (${JSON.stringify(r.sun)})`); check(r.cas.every(Boolean) && r.out.every(Boolean), `she does not come down to the casino, or is not gone when she leaves (${JSON.stringify([r.cas, r.out])})`); }
    await ev(() => miniOut()); await sleep(400);
  });
}

// the guard and guns, the songs on the dance floor, the run to another spot, the skipper's stereo, and the water sports off Santa Monica
if (['sound', 'afoot', 'gate', 'move', 'wake', 'drift'].some(want)) {
  await open({place: 'catalina', cash: 5000, hour: 14}); await ready();
  await part('sound', async () => {
    // the sound stops by itself now and then on a phone: it comes back when asked, and when it does not, the next touch makes it anew
    await ev(() => { S.snd = 1; }); await tap('#bspot, #cv').catch(() => {}); await ev(() => snd.on()); await until(() => snd.ctx?.state === 'running', 'the sound to start');
    await ev(() => snd.ctx.suspend()); await until(() => snd.ctx.state === 'running', 'the sound to come back by itself', 15000);
    const r = await ev(() => { const old = snd.ctx; SNC.bad = 1; document.body.dispatchEvent(new KeyboardEvent('keydown', {key: 'F15', bubbles: true})); return [snd.ctx !== old, SNC.bad, old.state]; }); check(r[0] && !r[1], 'a stuck sound is not made anew'); await until(() => snd.ctx.state === 'running' && snd.ctx.currentTime > .2, 'the new sound to run', 15000); await ev(() => { snd.click(); snd.cash(); });
  });
  await part('afoot', async () => {
    // on foot on a fishing yacht: the little map lies on none of the buttons, with a gun aboard and for either hand, on four screens; the plan of places closes with its cross, beside it and with Escape
    await ev(() => { if (MG.on) miniOut(1); S.boat = 'skiff'; S.anc = 1; gunBuy('gun', Object.keys(GUNS)[0], 1); if (TT.on) titleOut(1); openFish(0); }); await until(() => G.on && !!G.P && !G.moving && G.boat === 'skiff', 'the boat', 40000);
    await ev(() => { const c = $('coach'); for (let i = 0; i < 6 && !c.hidden; i++) c.querySelector('button.go,button')?.click(); if (open) closePanel(1); G.boat = 'yacht'; buildBoat('yacht'); stand(0); G.mode = 'idle'; freOn(); }); await until(() => FRE.on && !!$('shm'), 'the little map');
    for (const [w, h] of [[961, 591], [844, 390], [360, 640], [W, H]]) for (const rt of [0, 1]) {
      await page.setViewportSize({width: w, height: h}); await ev(rt => { VW().rt = rt; const gd = gunDraw; if (!window.gunAlways) { window.gunAlways = 1; gunDraw = () => { gd(); $('gunb').hidden = false; }; } freUi(); }, rt); await sleep(700);
      const bad = await ev(() => { shmTick(); const o = [], R = e => e.getBoundingClientRect(), a = R($('shm')); if (a.height < 80 || a.left < 0 || a.right > innerWidth || a.top < 0) o.push('off the screen'); for (const e of document.querySelectorAll('#frb button,#gunb,#frk,#frr,#wx span,#ftop>:not(.sp)')) { const b = R(e); if (b.width && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) o.push(e.id || e.textContent); } return o; });
      check(!bad.length, `the little map at ${w} by ${h}${rt ? ', stick on the right' : ''} lies on: ${bad.join(', ')}`);
    }
    await ev(() => { VW().rt = 0; freUi(); }); const shown = () => ev(() => !$('deck').hidden), aboard = () => ev(() => FRE.on);
    await tap('#fra'); await sleep(350); await tap('#fr-m'); check(await shown(), 'the plan of places does not open'); await tap('#dkx'); check(!await shown() && await aboard(), 'the cross does not close the plan');
    await tap('#fra'); await sleep(350); await tap('#fr-m'); await down(W - 40, 130); await up(); await sleep(200); check(!await shown() && await aboard(), 'a tap beside the plan does not close it');
    await tap('#fra'); await sleep(350); await tap('#fr-m'); await page.keyboard.press('Escape'); check(!await shown() && await aboard(), 'Escape does not close the plan alone'); await drawn('on foot on the yacht'); await ev(() => freOff(1));
    // the sport fisher: the outriggers stand on the flybridge and clear the side deck; the skylight on the foredeck opens, you drop onto the berth below it, walk out through the salon or climb back out; a friend who thinks has a hand on the other elbow; friends are judged by the drone's camera while it flies
    { await ev(() => { if (!FRE.on) freOn(); }); await until(() => FRE.on && !!FPK.lid, 'the hatch on the foredeck', 30000);
      const r = await ev(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = {}; const P = povGeo('yacht', 'hull@ttop_alu').attributes.position; o.low = 0; for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i); if (x > 1.85 && x < 3 && z > 0 && z < 2.6 && y > 2.3 && y < 3.7) o.low++; }
        Object.assign(FRE, {x: .02, z: -6.2, y: fpkDeck(.02, -6.2), yaw: 0}); cbTick(.02); o.near = FPK.near; o.b0 = [...document.querySelectorAll('#cbb button')].length; fpkTurn(); o.open = FPK.open; fpkDown(); for (let i = 0; i < 60 && !(CB.on && CB.sit && !CB.b); i++) await w(100); o.in = [CB.on, !!CB.sit?.u.fp, +FRE.z.toFixed(2)]; o.b1 = [...document.querySelectorAll('#cbb button')].length; cbUp(); o.foot = [+FRE.z.toFixed(2), +FRE.y.toFixed(2), freFloor(.05, -3.9, FRE.y), freFloor(.1, -3.2, .8) !== null, freFloor(.9, -3.2, .8)]; cbSit(CBR.yacht.use.find(u => u.fp)); fpkUp(); for (let i = 0; i < 60 && (CB.on || CB.b); i++) await w(100); o.out = [CB.on, FRE.y > BOATS.yacht.deck + 1, +FRE.z.toFixed(2)]; fpkTurn();
        const g = angler(2, lookOf({...S.look}), 5), R = g.userData.rig; boatG.add(g); R.sd = 3; for (let i = 0; i < 40; i++) aStand(R, i * .016, ['chin']); const e = ['L', 'R'].map(s => [R.p[R.i(s + ' Forearm')], R.p[R.i(s + ' Hand')]]); o.grip = +Math.min(e[0][1].distanceTo(e[1][0]), e[1][1].distanceTo(e[0][0])).toFixed(3); g.removeFromParent(); freeP(g);
        const d0 = DRN.on, c0 = DRN.cam; DRN.on = 1; DRN.cam = DRN.cam || new THREE.PerspectiveCamera(); o.drn = viewCam() === DRN.cam; DRN.on = d0; DRN.cam = c0; o.eye = viewCam() === cam || LAN.on; return o; });
      check(r.low === 0, `the outriggers cross the side deck at head height (${r.low} points)`); check(r.near === 1 && r.b0 >= 1 && r.open === 1, `no button to open the hatch by it (${JSON.stringify([r.near, r.b0, r.open])})`); check(r.in[0] && r.in[1] && r.b1 >= 2, `the hatch does not lead onto the berth (${JSON.stringify(r.in)}, ${r.b1} buttons)`);
      check(r.foot[0] > -4.1 && r.foot[0] < -3.6 && Math.abs(r.foot[1] - .75) < .01 && r.foot[2] !== null && r.foot[3] && r.foot[4] === null, `getting up from the berth does not stand you at its foot (${JSON.stringify(r.foot)})`); check(!r.out[0] && r.out[1] && r.out[2] < -5.5, `no way out by the hatch (${JSON.stringify(r.out)})`);
      check(r.grip < .16, `the hand does not hold the elbow of the arm that thinks (${r.grip} m apart)`); check(r.drn && r.eye, 'friends are not judged by the drone\'s camera');
      // the lid is one lid for everybody: a friend's hand moves yours, the higher count wins; lying on the berth friends are told where on the bed you are
      const s = await ev(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = {}, n = FPK.hn; NET.crew.set('zz', {bt: 'x', hl: [1, n + 2]}); netNews(); o.open = FPK.open; NET.crew.get('zz').hl = [0, n + 1]; netNews(); o.stale = FPK.open; NET.crew.get('zz').hl = [0, n + 3]; netNews(); o.shut = FPK.open; NET.crew.delete('zz'); netNews();
        Object.assign(FRE, {x: .02, z: -6.2, y: fpkDeck(.02, -6.2), yaw: 0}); fpkTurn(); o.told = JSON.stringify(lvAll().hl); o.n = FPK.hn - n; fpkDown(); for (let i = 0; i < 60 && !(CB.on && CB.sit && !CB.b); i++) await w(100); const mb = M.bt; M.bt = 'x'; o.lie = lvPos(); M.bt = mb; cbUp(1); cbOut(1); fpkTurn(); return o; });
      check(s.open === 1 && s.stale === 1 && s.shut === 0, `a friend's hand does not move the hatch (${JSON.stringify([s.open, s.stale, s.shut])})`); check(/^\[1,\d+\]$/.test(s.told), `opening the hatch is not told to friends (${s.told})`);
      check(Array.isArray(s.lie) && s.lie[5] === 14 && s.lie[3] < -5.9 && s.lie[3] > -7.2 && s.lie[4] === 0 && Math.abs(s.lie[2] - 1.3) < .08, `friends are not told you lie on the berth (${JSON.stringify(s.lie)})`);
      // the three other boats with a bunk: a lid on the foredeck over it, down onto the bunk, and out again
      for (const b of ['cabin', 'express', 'sport']) { const q = await ev(async b => { const w = ms => new Promise(r => setTimeout(r, ms)), o = {}; freOff(1); G.boat = b; buildBoat(b); stand(0); G.mode = 'idle'; freOn(); const H = FPH[b], [x, z, h] = H.out; Object.assign(FRE, {x, z, y: fpkDeck(x, z), yaw: h}); cbTick(.02); o.lid = !!FPK.lid && FPK.lg.parent === boatG; o.near = FPK.near; o.y = +(FPK.lg.position.y - BOATS[b].deck).toFixed(2); fpkTurn(); fpkDown(); for (let i = 0; i < 60 && !(CB.on && CB.sit && !CB.b); i++) await w(100); o.in = [CB.on, CB.sit?.u.k, [...document.querySelectorAll('#cbb button')].length]; fpkUp(); for (let i = 0; i < 60 && (CB.on || CB.b); i++) await w(100); o.out = [CB.on, Math.hypot(FRE.x - x, FRE.z - z) < .05, FPK.open]; fpkTurn(); return o; }, b);
        check(q.lid && q.near === 1 && q.y > .4 && q.y < 1.4, `${b}: no hatch on the foredeck (${JSON.stringify(q)})`); check(q.in[0] === 1 && q.in[1] === 'bed' && q.in[2] >= 2 && !q.out[0] && q.out[1] && q.out[2] === 1, `${b}: the hatch does not lead to the bunk and back (${JSON.stringify(q)})`); }
      await ev(() => { freOff(1); G.boat = 'yacht'; buildBoat('yacht'); stand(0); G.mode = 'idle'; });
      // night lights (81k6): sold with the boat's kit; after dark the ring makes the water glow in its colour and the searchlight takes the one beam over from the torch; all of it off again
      const n = await ev(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = {}, keep = [JSON.stringify(S.bts || {}), JSON.stringify(S.lit || null), S.hour, S.tor]; try { const K = kitOf('yacht').lite; o.kit = [K?.length, K?.[1][3] > 0, !!BKN.lite, kitOf('skiff').lite?.[1][3] > 0, !kitOf('kayak').lite]; o.none = [blHas(), U.uRgI.value];
        S.bts = {...(S.bts || {}), yacht: {...(S.bts?.yacht || {}), lite: 1}}; S.lit = {r: 1, h: 325, w: 0, s: 1, lk: null}; S.tor = 1; S.hour = 23; relight(1); for (let i = 0; i < 60 && !(U.uRgI.value > 1 && U.uFlI.value > 1.5); i++) await w(100); const c = blCol(); o.on = [blHas(), blNight(), !!BLT.ring && BLT.ring.parent === boatG, +U.uRgI.value.toFixed(2), U.uRgC.value.x > .8 && U.uRgC.value.y < .3, +U.uFlI.value.toFixed(2), U.uFlP.value.distanceTo(boatG.localToWorld(BLT.mt.clone())) < .05, !!$('blb') && !$('blb').hidden];
        blPut({s: 0, r: 0}); for (let i = 0; i < 60 && (U.uRgI.value > .01 || BLT.on); i++) await w(100); o.off = [U.uRgI.value, BLT.on, TOR.l.angle, U.uFlI.value <= 1.01]; } finally { S.bts = JSON.parse(keep[0]); S.lit = JSON.parse(keep[1]); S.hour = keep[2]; S.tor = keep[3]; relight(1); } return o; });
      check(n.kit.every(Boolean) && !n.none[0] && n.none[1] === 0, `night lights are not for sale with the boat, or shine without being bought (${JSON.stringify([n.kit, n.none])})`); check(n.on[0] && n.on[1] && n.on[2] && n.on[3] > 1 && n.on[4] && n.on[5] > 1.5 && n.on[6] && n.on[7], `after dark the ring and the searchlight do not light (${JSON.stringify(n.on)})`); check(n.off[0] === 0 && !n.off[1] && Math.abs(n.off[2] - .31) < .001 && n.off[3], `the lights do not go off again (${JSON.stringify(n.off)})`); }
  });
  await part('gate', async () => {
    const talk = () => ev(() => PYV.q?.querySelector('p')?.textContent || ''), next = () => ev(() => PYV.q?.click()), answer = i => ev(i => PYV.q?.querySelectorAll('button')[i]?.click(), i);
    const board = async () => { await ev(() => { if (!TT.on && !MG.on) titleIn(); titleOut(1); miniIn('partyyacht'); }); await until(() => PY.on && PY.g && PPL.ok && !!PYV.q, 'the guard to speak', 90000); };
    // no gun: one card, and you are in
    await ev(() => { S.own.guns = []; S.gun = ''; }); await board(); check(/gun|枪/.test(await talk()) && await ev(() => PYV.q.querySelectorAll('button').length === 2), 'without a gun the guard still searches'); await answer(0); /* the wristband goes on first, and on a busy computer it can start late: free means free for a second and a half */ await until(() => { const f = !PY.gate && !PYV.q && !PY.scan, n = performance.now(); if (!f) window.gFree = 0; else window.gFree ||= n; return f && n - window.gFree > 1500; }, 'to be let aboard', 30000); check(await ev(() => !PY.gh), 'a gun was taken that nobody had');
    // the songs: on the floor and at the decks, and the beat is the song's
    await ev(() => { pyGo(PYSTOPS.findIndex(s => s.k === 'dance'), 1); }); await sleep(700); await drawn('by the dance floor'); await ev(() => { Object.assign(YWK, {x: 0, z: 12.5, y: PYD.d1, ey: PYD.d1}); wkSet(); }); // a dancer may stand where you land and push you off the floor: try a few places on it
    await until(() => { const b = [...document.querySelectorAll('#acb button')].some(b => /song|换歌/i.test(b.textContent)); if (!b) { const t = (performance.now() / 3000 | 0) % 4, P = [[0, 12.5], [1.2, 11.4], [-1.2, 13.6], [.6, 13.9]][t]; if (window.flTry !== t) { window.flTry = t; Object.assign(YWK, {x: P[0], z: P[1], y: PYD.d1, ey: PYD.d1}); wkSet(); } } return b; }, 'the song button on the floor', 45000);
    await ev(() => [...document.querySelectorAll('#acb button')].find(b => /song|换歌/i.test(b.textContent)).click()); await until(() => document.querySelectorAll('.dsl button').length === 6, 'six songs to pick from'); await ev(() => document.querySelector('.dsl button[data-k=slow]').click());
    check(await ev(() => S.song === 'slow' && dsNow().bpm === 104 && document.querySelector('.dsl button[data-k=slow]').getAttribute('aria-pressed') === 'true'), 'the song was not changed'); await ev(() => AC.shut?.());
    await ev(() => miniOut(1)); await until(() => !PY.on, 'to leave the yacht', 60000);
    // a gun: found, kept, and handed back
    await ev(() => { S.own.guns = ['pst']; S.gun = 'pst'; S.cash = 5000; }); await board(); await next(); await until(() => /gun|枪/.test(PYV.q?.querySelector('p')?.textContent || '') && PYV.q.querySelectorAll('button').length === 2, 'the wand to find the gun', 60000);
    await answer(0); await until(() => PY.gh === 'pst' && !!PY.gm, 'the guard to take it'); await next(); await until(() => (PYV.q?.querySelectorAll('button').length || 0) === 2, 'the rule about recording'); await answer(0); await sleep(500); await until(() => !PY.gate && !PYV.q && !PY.scan, 'to be let aboard with the gun left behind', 30000);
    check(await ev(() => !PY.gm), 'the gun is still in his hand'); await ev(() => miniOut(1)); await until(() => !PY.on && !PY.gh, 'the gun to come back', 60000); check(await ev(() => gunNow() === 'pst'), 'the gun was lost');
    // and whoever says no stays ashore
    await board(); await next(); await until(() => (PYV.q?.querySelectorAll('button').length || 0) === 2, 'the wand to find the gun again', 60000); await answer(1); await until(() => !PY.on, 'to be sent back', 60000); check(await ev(() => !PY.gh && gunNow() === 'pst'), 'the gun went missing on the way back');
  });
  await part('move', async () => {
    await ev(() => { if (MG.on) miniOut(1); S.own.guns = []; S.boat = 'party'; if (TT.on) titleOut(1); openFish(0); }); await until(() => G.on && !!G.P && !G.moving, 'the boat', 90000); await ev(() => { const c = $('coach'); for (let i = 0; i < 6 && !c.hidden; i++) c.querySelector('button.go,button')?.click(); if (open) closePanel(1); });
    const from = await ev(() => G.P.sp.i), film = await ev(() => mvOk()); await ev(() => goSpot((G.P.sp.i + 1) % SPOTS[G.P.id].length));
    if (film) { check(await ev(() => MVR.on === 1 && G.moving && document.body.classList.contains('film')), 'the run to the next spot has no picture'); await sleep(1200); await drawn('running to another spot'); }
    await until(() => !G.moving && !MVR.on, 'to arrive', 30000); check(await ev(a => G.P.sp.i !== a && !document.body.classList.contains('film') && landG.position.lengthSq() < 1e-6 && U.uOff.value.lengthSq() < 1e-9 && rodG.visible, from), 'the boat did not arrive properly');
    // skipping takes you there at once
    if (film) { await ev(() => goSpot((G.P.sp.i + 1) % SPOTS[G.P.id].length)); await sleep(300); await ev(() => $('fskip').click()); check(await ev(a => !G.moving && !MVR.on && G.P.sp.i === (a + 2) % SPOTS[G.P.id].length, from), 'skip did not end the run'); }
    // the skipper's stereo comes on by itself and goes off again
    await ev(() => { snd.on(); RDO.next = RDO.t + .2; }); await until(() => RDO.on === 1 || !S.snd || snd.ctx?.state !== 'running', 'the stereo', 30000);
    if (await ev(() => RDO.on === 1)) { // a song from the packed files, or one of the game's own when those cannot be had
      await until(() => !!RDO.src || !!DSC.rk || !RDO.on, 'the song to load', 30000); check(await ev(() => (RDO.src ? RDO.src.buffer.duration > 60 && RDO.src.buffer.numberOfChannels === 1 && !DSC.rk : !!LGE.dest && !!DSC.rk) && /stereo|song|音响/.test($('feed').textContent)), 'the stereo plays through the wrong speaker');
      await ev(() => { RDO.end = RDO.t; }); await until(() => !RDO.on && !RDO.src && !LGE.on && !LGE.dest, 'the stereo to go quiet', 30000); }
    // the songs of our own (86p): the night one after dark, another on the page after the trip
    if (await ev(() => S.snd && snd.ctx?.state === 'running')) { const keep = await ev(() => { const k = [S.hour, RDO.next]; RDO.next = RDO.t + 9999; S.hour = 23; relight(1); return k; });
      await until(() => BGS.q === 'night' && !!BGS.s, 'the song of the night', 30000); const a = await ev(() => [BGS.s.buffer.duration, BGS.s.buffer.numberOfChannels]); check(a[0] > 120 && a[1] === 2, `the night song is not whole (${a})`);
      await ev(() => { window.TRR = TR.r; TR.r = {log: [], net: 0, out: 1}; open = 'review'; }); await until(() => BGS.q === 'trip' && !!BGS.s, 'the song of the trip page', 30000); check(await ev(() => !TTU.on), 'the title tune plays over the song');
      await ev(k => { open = null; TR.r = window.TRR; S.sng = 0; S.hour = k[0]; RDO.next = k[1]; relight(1); }, keep); await until(() => !BGS.q && !BGS.s, 'the songs to stop', 30000); await ev(() => { delete S.sng; }); }
  });
  await part('drift', async () => {
    // a boat you run yourself is carried off the spot by wind and tide (86k-drift): the world slides, the anchor holds her, and you can motor back
    await ev(() => { if (MG.on) miniOut(1); S.boat = 'skiff'; S.anc = 0; S.drt = 1; if (TT.on) titleOut(1); openFish(0); }); await until(() => G.on && !!G.P && !G.moving && G.boat === 'skiff', 'the skiff', 90000); await ev(() => { const c = $('coach'); for (let i = 0; i < 6 && !c.hidden; i++) c.querySelector('button.go,button')?.click(); if (open) closePanel(1); G.w.wind = 14; });
    await until(() => drfOk() && drfFar() > 1.2, 'her to drift', 60000); check(await ev(() => Math.abs(landG.position.x + DRF.x) < .01 && Math.abs(U.uOff.value.y - DRF.z) < .01 && !$('banc').hidden && drfBite() > 1), 'the world does not slide with the drift');
    await tap('#banc'); await until(() => DRF.anc === 1 && S.anc === 1 && !!DRF.ln?.visible, 'the anchor to go down'); await sleep(2500); const a = await ev(() => drfFar()); await sleep(1500); check(await ev(a => Math.abs(drfFar() - a) < .12, a), 'she drags her anchor');
    // far off the spot there are fewer bites, and the button takes you back
    await ev(() => { DRF.x = 150; DRF.z = 40; }); await until(() => /Back|开回/.test($('banct').textContent), 'the way back to show'); check(await ev(() => drfBite() < .8), 'as many bites far off the spot'); await tap('#banc'); await until(() => !G.moving && !MVR.on && drfFar() < 3 && landG.position.length() < 3, 'to be back on the spot', 40000);
    // with a crew the skipper keeps her where she is
    await ev(() => { S.boat = 'party'; S.trip = null; openMapNow(); }); 
  });
  await part('wake', async () => {
    // booked at the desk on the pier: wakesurfing behind the wake boat, then parasailing over the bay (87b-watersport)
    await ev(() => { if (MG.on) miniOut(); S.cash = Math.max(S.cash, 500); if (TT.on) titleOut(1); miniIn('pier'); }); await until(() => PR.on && !!$('wspo') && !!WSP.pg, 'the desk on the pier', 90000);
    // the boat lies at a float you can walk down to, not under the planks
    check(await ev(() => WSP.pg.position.x < -12 && Math.abs(WSP.pg.position.z + 32.2) < 1 && PR.g.children.length > 44), 'the wake boat has no float to board from');
    // Santa Monica behind it: the coaster with its train, the surf, and the detailed row on the sea front (87c-monica)
    check(await ev(() => !!SMX.cars?.parent && SMX.surf.length === 3 && PR.ap.length > 20 && PR.g.children.length > 40 && smSand(0, 200) > 2), 'the fairground, the beach or the sea front is missing');
    // down there on your own feet: through the gap in the rail, down the steps, along the floats to the last kayak, and up again; and nowhere off the planks (87h-gangway)
    { const w = await ev(() => { const go = (x, z) => { for (let i = 0; i < 900 && Math.hypot(PR.x - x, PR.z - z) > .15; i++) { PR.yaw = Math.atan2(-(x - PR.x), -(z - PR.z)); PR.mv = [0, -1]; prWalk(.05); } PR.mv = [0, 0]; return Math.hypot(PR.x - x, PR.z - z) < .3; }, bad = []; PR.x = -6; PR.z = -26.8; PR.w = null; for (const [n, x, z, y] of [['the gap', -9.95, -26.85, PR.D], ['the foot of the steps', -10.1, -33, .575], ['the long float', -11, -37.3, .575], ['the kayaks', -30, -37.2, .575], ['the kayaks', -30, -33, .575]]) { if (!go(x, z)) { bad.push(n + ' ' + [PR.x, PR.z].map(v => v.toFixed(1))); break; } if (Math.abs(PR.fy - y) > .3) bad.push('height at ' + n + ' ' + PR.fy); } if (!/kayak|皮划艇/i.test($('msb').textContent)) bad.push('no kayak button'); PR.yaw = 1; for (let i = 0; i < 200; i++) { PR.yaw += .37; PR.mv = [0, -1]; prWalk(.05); if (!GW.R[-1].some(([a, b, c, d]) => PR.x >= a - .01 && PR.x <= b + .01 && PR.z >= c - .01 && PR.z <= d + .01)) { bad.push('off the planks'); break; } } for (const [x, z] of [[-30, -37.2], [-11, -37.3], [-11, -34], [-10, -32.4], [-10, -26.85], [-6, -26.85]]) if (!go(x, z)) { bad.push('no way back at ' + [PR.x, PR.z].map(v => v.toFixed(1))); break; } if (Math.abs(PR.fy - PR.D) > .1) bad.push('not up again'); PR.x = 6; for (const [x, z] of [[9.95, -26.85], [10.1, -33.5]]) go(x, z); if (!/Olympic|奥林匹克/.test($('msb').textContent)) bad.push('no boat to the Olympic'); PR.x = 0; PR.z = -20; prWalk(.05); return bad; }); check(!w.length, 'the way down to the floats: ' + w.join('; ')); }
    let c = await money(); await ev(() => $('wspo').click()); await until(() => !!PYV.q, 'the desk to answer'); await ev(() => PYV.q.querySelectorAll('button')[0].click());
    // heading out: down the float and aboard, astern out of the berth, then the open bay. Then she pulls you up out of the water
    await until(() => WSP.on && WSP.k === 'wake' && WSP.q?.L[WSP.q.i] === 'board' && WSP.q.u > 1, 'to walk down the float', 90000); check(await ev(c => S.cash === c - 40, c), 'wakesurfing costs something else'); check(await ev(() => WSP.q.ps[0].visible && Math.hypot(WSP.b.x + 13.05, WSP.b.z + 32.2) < 1 && !!$('wspb').querySelector('button')), 'the boat is not in her berth, or there is no way to skip'); await drawn('walking down the float');
    await until(() => WSP.q?.L[WSP.q.i] === 'away' && WSP.b.v < -1, 'the boat to back out', 60000); await until(() => WSP.q?.L[WSP.q.i] === 'run', 'the open bay', 60000); await drawn('heading out');
    await until(() => !WSP.q && !!WSP.me && WSF.gu > .3 && WSF.gu < 1, 'the rope to pull', 60000); check(await ev(() => !$('wspb').children.length), 'the rope can be dropped before you stand'); await until(() => WSF.gu === 1 && WSP.b.v > 4, 'to be up on the board', 60000); await drawn('wakesurfing');
    check(await ev(() => WSF.rope === 1 && WSP.rope.visible && Math.abs(WSF.d - 4.05) < .5 && WSP.brd.position.y > -.3), 'you are not on the rope behind the boat'); check(await ev(() => WKB.tow[1] < .8 && WKB.tow[2] > 3.3), 'the surf rope is not tied low at the stern');
    // let go and hold a line on the face of the wave: the points come
    await ev(() => { PR.mv = [-.45, 0]; }); await sleep(1500); await tap('#wspb .go'); await until(() => WSF.rope === 0 && WSF.pts > 25, 'points on the wave', 40000); check(await ev(() => WSF.st === 'ride' && WSF.d < 9 && !WSP.rope.visible), 'the wave was lost while holding a line on it');
    // with no steering the wave leaves you behind, you fall, and the boat comes round with the rope
    await ev(() => { PR.mv = [0, 0]; }); await until(() => WSF.falls === 1, 'the fall behind the wave', 40000); await until(() => WSF.st === 'ride' && WSF.rope === 1 && WSF.gu === 1, 'the boat to come round', 40000);
    // another sport right out there: the parachute goes up from the same boat, where she lies, for its own fare
    c = await money(); const lay = await ev(() => WSP.b.s); await tap('#wspx'); await until(() => !!PYV.q, 'the skipper to ask what next'); await ev(() => PYV.q.querySelectorAll('button')[0].click()); await until(() => WSP.k === 'sail' && WSP.q?.L[0] === 'aboard' && WSP.q.u > .5, 'a moment on the stern', 60000);
    check(await ev(([c, s]) => S.cash === c - 50 && Math.abs(WSP.b.s - s) < 60, [c, lay]), 'the parachute cost something else, or the boat went home first'); await drawn('sitting on the stern');
    await until(() => WSP.on && WSP.k === 'sail' && !WSP.q && WPS.la > .3 && WPS.y < 3, 'to sit on the platform', 60000); await until(() => WPS.y > 12, 'to be in the air', 90000); await drawn('parasailing'); check(await ev(() => WSP.can.position.y > WPS.y + 5 && !!WSP.pal && !$('wk')), 'no canopy overhead, or nobody beside you');
    await ev(() => $('wspb').children[2].click()); await until(() => WPS.dip === 2 && WPS.y < 1, 'the toe dip', 60000); await until(() => WPS.dip === 0 && WPS.y > 5, 'to go up again', 60000);
    // and back to the wave, skipping the wait. Finishing shows the score; Done leads back to the pier
    await tap('#wspx'); await until(() => !!PYV.q, 'the skipper to ask again'); await ev(() => PYV.q.querySelectorAll('button')[0].click()); await until(() => WSP.k === 'wake' && !!WSP.q, 'the stern again', 60000); await tap('#wspb .go'); await until(() => WSP.on && !WSP.q && WSF.gu > .1, 'the wave without the wait', 30000);
    await ev(() => { WSF.pts = 12; PLAY.wake.quit(); }); await until(() => !$('mres').hidden && /\d/.test($('mrt').textContent), 'the score', 15000); await tap('#mdn'); await until(() => PR.on && !WSP.on && !!$('wspo') && !$('wspb') && !$('wspx') && !document.body.classList.contains('wspq'), 'to be back on the pier', 90000);
    // the floats: jet skis and kayaks in their slips, and one of each to take out yourself (87d-docks)
    check(await ev(() => WSD.craft.length >= 7 && WSD.craft.every(c => !!c.parent)), 'the slips are empty');
    for (const [i, k, fee, o, v] of [[2, 'yak', 15, 'yk', 1.4], [3, 'jet', 35, 'js', 3]]) {
      c = await money(); await ev(() => $('wspo').click()); await until(() => !!PYV.q, 'the desk'); await ev(i => PYV.q.querySelectorAll('button')[i].click(), i); await until(([k, o]) => WSP.on && WSP.k === k && !!WSP[o], 'the ' + k, 90000, [k, o]); check(await ev(([c, fee]) => S.cash === c - fee, [c, fee]), 'the ' + k + ' costs something else');
      const at = await ev(o => [WSP[o].x, WSP[o].z], o); await ev(() => { PR.mv = [0, -1]; }); await until(([o, v, at]) => Math.abs(WSP[o].v) > v && Math.hypot(WSP[o].x - at[0], WSP[o].z - at[1]) > 4, 'the ' + k + ' to get under way', 40000, [o, v, at]); await drawn('out on the ' + k); await ev(() => { PR.mv = [0, 0]; });
      await ev(k => PLAY[k].quit(), k); await until(() => PR.on && !WSP.on && !$('wspb') && WSD.craft.length >= 7, 'to be back at the floats', 90000); await clear(); await until(() => PR.x < -17 && PR.fy < 1, 'to stand on the float you left from', 15000);
    }
  });
}

// ───────── the ice on Lake Tahoe ───────── its pin and its months, the walk, a hole, the tent, a trout through the ice, and home again with nothing left behind. All of it on the sea's own screen
if (want('ice')) {
  await open({place: 'tahoe', month: 6, gfx: 2, lang: 'en', icn: 9}); await ready();
  await part('ice', async () => {
    const mid = q => ev(q => { const r = $(q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, q), hold = async q => down(...await mid(q));
    // in July the pin is there, grey, and the card lets nobody out
    await ev(() => { titleOut(1); openMapNow(); }); await sleep(500); await ev(() => { if (tab !== 'lake') $('tlake').click(); }); await until(() => !!$('pin-tahoeice') && !$('pin-tahoeice').hidden && !$('pin-tahoeice').classList.contains('off'), 'the pin on the map'); await sleep(700);
    check(await ev(() => $('pin-tahoeice').classList.contains('shut') && !$('pin-tahoe').hidden && !Object.keys(PLACES).includes('tahoeice')), 'the ice looks open in July, or the lake is gone from the map');
    await tap('#pin-tahoeice b'); await until(() => !!$('smc'), 'the card'); check(await ev(() => $('smc').querySelector('.go').disabled && /December/.test($('smc').textContent)), 'the card does not say it is shut'); await ev(() => icGo()); await sleep(200); check(await ev(() => !MG.on), 'out on the ice in July');
    await tap('#smc .icm button:nth-child(1)'); check(await ev(() => S.month === 0 && !$('smc').querySelector('.go').disabled && !$('pin-tahoeice').classList.contains('shut')), 'January is shut too');
    const cash0 = await money(); await tap('#smc .go'); await until(() => IC.on && MG.on && MG.k === 'ice' && !$('ldv'), 'the ice', 90000); await drawn('out on the ice'); check(await ev(() => MG.sc3 === IBY.s), 'a boat on the ice');
    // the screen is the sea's: its bars and signs, the walking buttons of your boat, nothing of the old set, nothing on top of anything
    const over = () => ev(() => { const L = [...$('fishv').querySelectorAll('button,#wx,#dep,#fgt,#cue,#spd,#frk')].filter(e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 4 && c.visibility !== 'hidden' && !e.closest('#dep,#spd,#dr,#picker,#frm') | ['dep', 'spd', 'dr'].includes(e.id) && c.visibility !== 'hidden' && r.width > 4; }), o = []; for (const a of L) for (const b of L) { if (a === b || a.contains(b) || b.contains(a) || L.indexOf(a) > L.indexOf(b)) continue; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (x > 5 && y > 5) o.push((a.id || a.className || a.dataset.k) + ' on ' + (b.id || b.className || b.dataset.k)); } return o.slice(0, 4).join(', '); });
    const seen = L => ev(L => L.filter(i => { const e = $(i), r = e?.getBoundingClientRect(); return !e || !r.width || getComputedStyle(e).visibility === 'hidden'; }).join(), L); let miss = await seen(['back', 'wtb', 'wx', 'cash2', 'frk', 'frr', 'frb', 'icp']); check(!miss, 'missing while you walk: ' + miss); check(await ev(() => $('miniv').hidden && !$('ich') && $('wx').querySelector('.hp') && !document.body.classList.contains('title')), 'not the sea’s screen'); let ov = await over(); check(!ov, 'walking: ' + ov);
    // the stick walks, the other thumb looks
    let a = await ev(() => [IC.x, IC.z, IC.yaw]); const st = await mid('frk'); await down(...st); await move(st[0], st[1] - 45); await until(a => Math.hypot(IC.x - a[0], IC.z - a[1]) > 1, 'to walk', 40000, a); await up(); await sleep(200); check(await ev(() => !FRE.mx && !FRE.mz), 'the stick is stuck');
    await down(W * .5, H * .4); for (let i = 1; i < 6; i++) { await move(W * .5 - i * 20, H * .4); await sleep(30); } await up(); await sleep(200); check(await ev(a => Math.abs(IC.yaw - a[2]) > .1, a), 'the view does not turn');
    check(await ev(() => { const o = []; for (const [n, x, z] of [['the shore', 130, 0], ['the island', 34, -30], ['open water', 0, -170], ['the wall of the tent', -9 - 1.85, 84], ['a hole', IC.H[0].x, IC.H[0].z]]) if (icFree(x, z)) o.push(n); return o.join(); }) === '', 'you can walk through the shore, the island, the tent or a hole');
    // a hole of your own: hold, through, out. Let go halfway and it waits
    await ev(() => { IC.x = 3; IC.z = 101; FRE.yaw = -.1; FRE.pit = -.1; }); await until(() => /Drill/.test($('frr').textContent), 'the drill button'); const n = await ev(() => IC.H.length); await hold('frr'); await until(() => IC.dl?.q.d > .25, 'the auger to bite', 40000); await drawn('drilling'); await up(); await until(() => IC.dl.q.v < .05, 'the drill to stop', 20000); const d = await ev(() => IC.dl.q.d); await sleep(700); check(await ev(d => IC.dl.q.d - d < .02 && !IC.dl.q.up, d), 'it drills with nobody holding it');
    await hold('frr'); await until(() => !IC.dl, 'the hole to be through', 60000); await up(); check(await ev(n => IC.H.length === n + 1 && IC.H[n].d === 1 && IC.mode === 'walk', n), 'no hole');
    await until(() => /Fish/.test($('frr').textContent), 'a seat at your own hole'); await tap('#frr'); await until(() => IC.mode === 'sit' && IC.rod.visible, 'to sit down'); await sleep(300); miss = await seen(['act', 'lf', 'rg', 'stow', 'may', 'wx', 'back']); check(!miss, 'missing at the hole: ' + miss); ov = await over(); check(!ov, 'at the hole: ' + ov);
    // the lure is picked from the card on the left, as at sea
    await tap('#lf'); await until(() => !$('picker').hidden && $('picker').children.length === 3, 'the lures'); await tap('#picker button:nth-child(2)'); check(await ev(() => S.icj === 1 && $('picker').hidden), 'no other lure'); await ev(() => { S.icj = 0; }); await tap('#stow'); await until(() => IC.mode === 'walk' && icFree(IC.x, IC.z), 'to stand again');
    // into the tent by its door
    await ev(() => { IC.x = -9; IC.z = 88.6; FRE.yaw = 0; IC.k.f = 1; }); await until(() => icIn(IC.x, IC.z) && IC.z < 86.2, 'to walk in at the door', 40000); await ev(() => { IC.k.f = 0; }); await until(() => IC.near?.tent, 'a stool'); await drawn('in the tent'); await tap('#frr'); await until(() => IC.mode === 'sit' && !!IC.sit.h.tent, 'a seat in the tent');
    // let it sink, stop it, tap a fish on the ruler, work the lure by one of the sea's ways, hold still, set the hook, bring it up
    await tap('#act'); await until(() => IC.sit.st === 'drop' && IC.sit.z > 4 && !$('dep').hidden, 'the line to go down', 30000); ov = await over(); check(!ov, 'sinking: ' + ov); await tap('#lf'); check(await ev(() => IC.sit.st === 'set'), 'the line does not stop'); const z0 = await ev(() => IC.sit.z); await tap('#dep button:nth-of-type(2)'); await until(z => IC.sit.st === 'set' && IC.sit.z > z + 8, 'the lure at the depth of the second fish', 40000, z0);
    await ev(() => { IC.sit.V = null; IC.sit.near = -99; IC.sit.wn = []; }); const zz = await ev(() => IC.sit.z); await hold('act'); await until(z => IC.sit.z < z - 4, 'to wind the line up', 30000, zz); await up();
    await until(() => !$('spd').hidden, 'the ways to work a lure'); await ev(() => { delete S.rp; }); await tap('#spa'); await tap('#spa'); check(await ev(() => S.rp === 'twitch' && $('spa').textContent === 'Twitching'), 'the ways are not the sea’s'); ov = await over(); check(!ov, 'waiting: ' + ov);
    await ev(() => { IC.sit.V = {k: 'rainbow', w: 2, warm: .4, T: .8}; }); await tap('#act'); check(await ev(() => !!IC.ar && /Stop/.test($('act').textContent)), 'the lure does not work by itself'); await until(() => IC.sit.V?.near, 'the fish to come close', 40000); await tap('#act'); check(await ev(() => !IC.ar), 'the lure does not stop'); await until(() => IC.sit.st === 'bite', 'the bite', 30000); check(await ev(() => /Set it/.test($('act').textContent) && $('act').classList.contains('hot')), 'no word to set the hook'); await ev(() => { press(); release(); }); check(await ev(() => IC.sit.st === 'fight'), 'the hook does not set'); await until(() => !$('fgt').hidden, 'the fight panel');
    miss = await seen(['act', 'dr', 'fgt', 'stb', 'arb', 'cue']); check(!miss, 'missing in the fight: ' + miss); ov = await over(); check(!ov, 'fighting: ' + ov); const dr = await ev(() => icDr()); await tap('#dp'); check(await ev(d => icDr() > d, dr), 'the drag does not turn');
    await ev(() => { window.kp = setInterval(() => { if (IC.sit?.st === 'fight') { IC.sit.F.w = 2; IC.sit.F.P = .6; IC.hold = IC.sit.F.run > 0 || IC.sit.F.spent ? 0 : 1; } }, 15); }); await until(() => !$('catch').hidden && !!IC.cd, 'the catch card', 90000); await ev(() => { clearInterval(kp); IC.hold = 0; }); await sleep(500); await drawn('holding the trout'); check(await ev(() => /Rainbow/.test($('cname').textContent) && $('keep').getBoundingClientRect().width > 40 && $('letgo').getBoundingClientRect().width > 40 && !$('hud').getClientRects().length), 'the catch card is not right');
    await tap('#keep'); await until(() => IC.sit?.st === 'up' && IC.fish[0]?.t > 2.6, 'it to lie still', 40000); await drawn('a trout in the snow'); check(await ev(() => { const f = IC.fish[0], p = f.m.position; return f.m.visible && p.y > 0 && p.y < .2 && Math.hypot(p.x - f.hx, p.z - f.hz) < .8 && S.caught[f.k]?.n === 1 && S.caught[f.k].at === 'tahoeice'; }), 'the fish is not by the hole, or not in the book');
    // the map opens and shuts, then home: paid once, everything put away, the sea's screen as it was
    await tap('#stow'); await until(() => IC.mode === 'walk' && $('icp').getClientRects().length, 'to walk again'); await tap('#icp'); await until(() => $('icpx')?.getBoundingClientRect().height > innerHeight * .7, 'the large map'); await tap('#icpx'); check(await ev(() => !$('icpx')), 'the map stays open');
    await tap('#back'); await until(() => !!$('icc'), 'the catch to be counted'); await tap('#icc .go'); await until(() => !MG.on && !$('mapv').hidden, 'the map again'); check(await ev(c => S.cash > c && !S.ico && !IC.on && !IBY.s && !$('icp') && !$('icc') && !MG.sc3 && tab === 'lake' && S.place === 'tahoe' && !document.body.classList.contains('onice') && $('fishv').hidden, cash0), 'the ice is still about, or the fish was not paid for');
    await ev(() => { S.film = 0; S.prep = 0; openFish(); }); await until(() => G.on && G.mode === 'idle' && !document.querySelector('#rdv,#ldv'), 'the lake by boat', 90000); await sleep(500); check(await ev(() => /Cast/.test($('act').textContent) && !!$('rname').textContent && !$('fishv').classList.contains('free') && PLACES.tahoe.fish.cutthroat === 1), 'the sea’s screen was left changed'); await ev(() => { press(); }); await sleep(300); check(await ev(() => G.mode === 'wind'), 'the big button does not cast any more'); await ev(() => { release(); S.trip = null; openMapNow(); });
  });
}

// ───────── more on the ice ───────── the flasher, flag lines, the cold, winter clothes and friends
if (want('icegear') || want('icecrew')) {
  await open({place: 'tahoe', month: 0, gfx: 2, lang: 'en', icn: 5}); await ready(); await ev(() => { titleOut(1); if (open) closePanel(1); icGo(); }); await until(() => IC.on && !$('ldv'), 'the ice', 90000);
  await part('icegear', async () => {
    // the flasher: dark with nothing down there, a band for a fish, redder the nearer it comes to the jig, and no words on it
    const px = V => ev(V => { const s = IC.sit; s.V = V; s.wn = []; s.gh = []; s.t = 0; const c = IC.fx.userData.c; ilDial(c, s); const d = c.getContext('2d').getImageData(0, 0, 256, 256).data; let r = 0, g = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 180 && d[i + 1] < 110) r++; if (d[i + 1] > 110 && d[i] < 130 && d[i + 1] > d[i + 2] * 1.3) g++; } s.V = null; return [r, g]; }, V);
    await ev(() => { const h = {x: 2, z: 98.9, d: 1, own: 1}; IC.H.push(h); icSet(); IC.x = 2; IC.z = 99.8; icSitDown(h); IC.sit.st = 'set'; IC.sit.z = 90; IC.sit.wn = []; IC.sit.near = -9; }); await until(() => IC.fx.visible, 'the flasher by the hole'); await drawn('at the hole with the flasher');
    const fish = off => ({k: 'mackinaw', w: 6, warm: .1, T: 9, off}), none = await px(null), far = await px(fish(9)), near = await px(fish(.3)); check(far[1] > none[1] + 40 && near[0] > none[0] + 100 && near[0] > far[0] + 60, `the flasher does not tell a fish: ${none}, ${far}, ${near}`);
    check(await ev(() => { const s = IC.sit; s.V = {k: 'mackinaw', w: 6, warm: .2, T: 9, off: 7}; for (let i = 0; i < 90; i++) ilSwim(s, 1 / 30); const a = Math.abs(s.V.off); s.V.warm = .9; for (let i = 0; i < 90; i++) ilSwim(s, 1 / 30); return a > 3 && Math.abs(s.V.off) < 2; }), 'a fish does not come closer when it likes the jig'); await ev(() => { IC.sit.V = null; icStand(); });
    // a flag line at a hole: set with a tap, up when a fish takes, shown on the screen while you look away, pulled in by hand
    await ev(() => { IC.x = 2; IC.z = 100; IC.yaw = 0; IC.pit = -.3; }); await until(() => IC.near && !!document.querySelector('#frb [data-k=flag]'), 'the flag button'); await tap('#frb [data-k=flag]'); await until(() => IC.tp.length === 1 && IC.near?.tip && /Take it up/.test($('frr').textContent), 'a line under its flag'); await sleep(300); check(await ev(() => !document.querySelector('#frb [data-k=flag]')), 'two lines in one hole');
    check(await ev(() => { const t = IC.tp[0]; t.t = 10; let i = 0; for (; i < 4000 && t.st === 'set'; i++) { ilTick(.25); } return t.st === 'up' && ICF.includes(t.k) && t.w > 0 && i > 1; }), 'no fish ever takes the bait'); await ev(() => { IC.x = 2; IC.z = 104; IC.yaw = Math.PI; IC.tp[0].t = .5; }); await until(() => !$('ilf').hidden && $('ilf').classList.contains('off'), 'the flag at the edge of the screen'); await sleep(900); check(await ev(() => Math.abs(IC.tp[0].g.userData.a.rotation.x) < .4), 'the flag does not stand up');
    await ev(() => { IC.x = 2; IC.z = 99.9; IC.yaw = 0; IC.tp[0].t = 1; }); await until(() => /Pull it in/.test($('frr').textContent), 'to stand at the flag'); await tap('#frr'); check(await ev(() => IC.sit?.tip && IC.sit.st === 'fight' && IC.hl.visible && !IC.rod.visible), 'no line in your hands'); await drawn('pulling in a flag line');
    await ev(() => { window.kp = setInterval(() => { const F = IC.sit?.F; if (F && IC.sit.st === 'fight') { F.w = 2; F.P = .6; F.d = Math.min(F.d, 25); IC.hold = F.run > 0 || F.spent ? 0 : 1; } }, 15); }); await until(() => !!IC.cd, 'the fish in your hands', 90000); await tap('#keep'); await until(() => IC.mode === 'walk' && !IC.tp.length, 'to be on your feet, the flag back on the sled', 30000); await ev(() => { clearInterval(kp); IC.hold = 0; }); check(await ev(() => IC.bag.length === 1 && icFree(IC.x, IC.z)), 'the fish does not count');
    // arms: the blue bar of a fight empties while you pull and fills when you let go
    check(await ev(() => { const F = {k: 'mackinaw', w: 8, d: 100, max: 150, ten: .4, e: 1, run: 0, nx: 99, t: 0, v: 0}; icPull(F, 0, .01); for (let i = 0; i < 90; i++) icArms(F, 1, 1 / 30); const a = F.arm; for (let i = 0; i < 60; i++) icArms(F, 0, 1 / 30); return a < 80 && F.arm > a + 10; }), 'your arms do not tire');
    // hot and cold are the whole game's (80d): the ice says what it is like, the body cools outside and warms in the tent and with a cup
    const cool = await ev(() => { const at = (x, z) => { IC.x = x; IC.z = z; IC.in = icIn(x, z) ? 1 : 0; return tmpHere(); }; const o = {...at(2, 110)}, i = {...at(-9, 86)}; TMP.b = 0; at(2, 110); for (let n = 0; n < 200; n++) tmpStep(1, tmpHere()); const b = TMP.b, e = S.sh.en = 60; for (let n = 0; n < 60; n++) tmpStep(1, tmpHere()); const lost = e - stEn(); at(-9, 86); for (let n = 0; n < 60; n++) tmpStep(1, tmpHere()); return {o, i, b, lost, in: TMP.b, coat: tmpCoat()}; });
    check(cool.o.air < 32 && cool.o.q === 0 && cool.i.q > .7 && cool.b < -.12 && cool.lost > 0 && cool.in > cool.b / 2 && Math.abs(cool.coat - .7) < .01, 'the cold: ' + JSON.stringify(cool));
    await ev(() => { IC.x = 2; IC.z = 110; IC.in = 0; S.sh.en = 60; TMP.b = -.8; }); await tap('#frb [data-k=cup]'); await until(() => !$('frm').hidden && /Flask of hot tea/.test($('frm').textContent), 'the drinks of the sea'); const tea = await ev(() => frBox().h); await ev(() => [...document.querySelectorAll('#frm .fdr')].find(b => /hot tea/.test(b.textContent)).click()); await until(() => !FRE.dr && TMP.b > -.5, 'the tea to help', 40000); check(await ev(t => stEn() > 60 && frBox().h === t - 1, tea), 'the tea is not counted'); await ev(() => { S.sh.en = 3; IC.yaw = 0; icPress(); icLift(); }); check(await ev(() => IC.mode === 'walk'), 'you drill with no strength left'); check(await ev(() => { S.sh.en = 50; TMP.b = 0; IC.x = -9; IC.z = 86; IC.in = 1; const t = IC.t; for (let i = 0; i < 600; i++) icCold(.05); IC.t = t; return stEn() > 53; }), 'a rest in the tent does not help'); await ev(() => { S.sh.en = 100; });
  });
  await part('icecrew', async () => {
    await ev(() => { if (IC.sit) { IC.sit.st = 'up'; icStand(); } });
    // your own clothes, in the picture and in the wardrobe
    check(await ev(() => { const l = icWear(), g = person(l, 'stand', {small: 1}); let n = 0; g.traverse(o => { if (o.isMesh && o.geometry.attributes.aH) n++; }); freeP(g); return l.top === 7 && l.hat === 5 && l.boot === 15 && n >= 6 && l.shirt === lookOf(S.look).shirt; }), 'no parka, fur hat and boots'); check(await ev(() => { let n = 0; IC.dr.traverse(o => { if (o.isMesh && o.geometry.attributes.aH) n++; }); return n === 2; }), 'your own sleeves are not the parka’s'); check(await ev(() => LOOKN.top === 8 && LOOKN.hat === 6 && LOOKN.boot === 16 && wear(lookOf(S.look), () => '', (k, a) => a.map(n => n[0]).join()).includes('Fur hat')), 'the wardrobe does not have them');
    // three friends: one walks, one drills, one sits in the tent. Their holes, flags and fish are there for everybody, their seat is not
    await ev(() => { Object.assign(M, {on: true, room: netRoom, bt: 'abcde', j: 5}); Object.assign(NET, {code: 'abcde', board: 1, id: 1}); const lk = f => LK.map(k => ({face: f, shirt: f % 5, hatc: 3})[k] || 0); window.fr = (i, x, z, h, a, n, more = {}) => { NET.crew.set(i, {bt: 'abcde', nm: 'Mate' + i, j: i + 5, lk: lk(i * 4), cs: [6, x + 200, z + 300, h, a, n, 0], ct: {k: 'rainbow', w: 2, n: 1}, ...more}); netNews(); };
      IC.x = 0; IC.z = 112; IC.yaw = 0; IC.pit = -.1; fr(2, 0, 107, 0, 0, 0); fr(3, 5, 105, 0, 1, 30); const p = IGP[0]; fr(4, p.sx, p.sz, 1.57, 3, 0, {ih: [80, 2000], ik: [80, 2000, 0, 0, 0, 1], iq: [0, 20, 200, 5000, 0]}); });
    await until(() => IC.mt.size === 3 && [...IC.mt.values()].every(w => w.g && w.g.parent), 'the friends', 60000); await drawn('friends on the ice'); const w = await ev(() => { const g = i => IC.mt.get('p' + i); return [g(2).g.userData.rig ? 1 : 0, !!g(3).pr2, IC.H.some(h => h.by === 'p3' && h.d > .2 && h.d < .5), IC.H.some(h => h.by === 'p4' && h.d === 1 && Math.abs(h.x - 4) < .1), IC.tp.length === 1 && IC.tp[0].by === 'p4', IC.fish.some(f => f.by === 'p4'), !!icUsed(IC.H[0])]; }); check(w.every(Boolean), 'figure, drill, hole being drilled, hole, flag, fish, seat taken: ' + w);
    await ev(() => { IC.x = IGP[0].sx + 1.4; IC.z = IGP[0].sz + .35; }); await sleep(400); check(await ev(() => icNear() !== IC.H[0]), 'you can sit on a friend');
    // their flag goes up: you may pull it in, and they are told
    await ev(() => { const p = IGP[0]; fr(4, p.sx, p.sz, 1.57, 3, 0, {ih: [80, 2000], ik: [80, 2000, 1, 3, 25, 1], iq: [0, 20, 200, 5000, 0]}); }); await until(() => IC.tp[0]?.st === 'up' && IC.tp[0].k === 'brown', 'their flag'); await ev(() => { IC.x = 4; IC.z = 101; IC.yaw = 0; }); await until(() => /Pull it in/.test($('frr').textContent), 'to stand at their flag'); await tap('#frr'); check(await ev(() => IC.sit?.tip && icmOut().ig?.[0] === 4 && icmOut().ig[1] === 1), 'they are not told'); await ev(() => { icLost('x'); });
    // what goes out about you, and somebody taking one of yours
    check(await ev(() => { const h = {x: 8, z: 104, d: 1, own: 1}; IC.H.push(h); IC.x = 8; IC.z = 105; ilSet(h); const t = h.tip, o = icmOut(), c = icmMe(); ilUp(t, 'kokanee', 1); fr(2, 8.6, 104, 0, 6, 40, {ig: [1, t.id, Date.now()]}); return c[0] === 6 && c[1] === 208 && c[2] === 405 && o.ih.includes(160) && o.ik.length === 6; }), 'the news about you is wrong'); await until(() => !IC.tp.some(t => !t.by), 'your flag to be taken in by a friend');
    // where the friends page says you are, and everybody gone again
    check(await ev(() => csnIn() === 6 && olState().pl === 'tahoeice'), 'nobody knows you are on the ice'); await ev(() => { NET.crew.clear(); netNews(); }); await until(() => !IC.mt.size && !IC.tp.some(t => t.by), 'them to go home'); await ev(() => { M.bt = null; NET.code = ''; NET.board = 0; miniOut('map'); }); check(await ev(() => !IC.on && !IBY.s && !$('icq') && !$('icmm') && !M.bt), 'something of the ice is left');
  });
}

const bad = results.filter(r => r[1]);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${eng === 'webkit' ? 'Safari’s engine' : 'Chrome'}\n\n| Part | Result |\n|---|---|\n${results.map(r => `| ${r[0]} | ${r[1] ? '❌ ' + r[1].replace(/\|/g, '/') : '✅'} |`).join('\n')}\n`);
console.log(bad.length ? `${bad.length} of ${results.length} failed` : `all ${results.length} passed`);
await browser.close(); process.exit(bad.length ? 1 : 0);
