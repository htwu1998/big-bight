// How long it takes until you can play, and what stops the picture after you board. Only on a computer with a real graphics chip
//   node test/look/start.mjs start [cpu slower: 4] [Mbit a second: 20]     from an empty browser to the first picture of the start screen, and what is fetched and worked on until then
//   node test/look/start.mjs board [yacht] [place]                         every picture later than 50 ms in the 15 seconds after boarding, and what the game was doing in it
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {createRequire} from 'node:module';
import {game, DIR} from './lib.mjs';
const [what = 'start', a1, a2] = process.argv.slice(2);
// where the time went: [ms, function:line], by itself or with all it called, for the samples between two moments (ms since the profile began)
function busy(P, from = 0, to = 1e12, whole = true, n = 14) {
  const by = new Map(P.nodes.map(x => [x.id, x])), up = new Map(), sum = new Map(); for (const x of P.nodes) for (const k of x.children || []) up.set(k, x.id);
  let t = 0; P.samples.forEach((id, i) => { const d = (P.timeDeltas[i] || 0) / 1000; t += d; if (t < from || t > to) return; const seen = new Set(); for (let k = id; k; k = whole ? up.get(k) : 0) { const f = by.get(k).callFrame, m = `${f.functionName || '(no name)'}:${f.lineNumber + 1}`; if (!seen.has(m)) { seen.add(m); sum.set(m, (sum.get(m) || 0) + d); } } });
  return [...sum].filter(e => !/^\((root|idle|program)/.test(e[0])).sort((a, b) => b[1] - a[1]).slice(0, n).map(e => `${e[1].toFixed(0).padStart(6)} ms  ${e[0]}`).join('\n');
}
if (what === 'start') {
  const {chromium} = createRequire(process.env.PW || import.meta.url)('playwright'), cpu = +(a1 || 4), mbit = +(a2 || 20), got = [], T = {html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png'};
  const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html', x = f.split('.').pop(); fs.readFile(path.join(DIR, f), (e, d) => { if (e) { r.writeHead(404); return r.end(); } const z = /html|js|json|css/.test(x), o = z ? zlib.gzipSync(d) : d; got.push([Date.now(), f, o.length]); r.writeHead(200, {'content-type': T[x] || 'application/octet-stream', ...(z ? {'content-encoding': 'gzip'} : {})}); r.end(o); }); }).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-gpu']}), rows = [];
  for (let i = 0; i < 3; i++) { got.length = 0; const c = await b.newContext({viewport: {width: 844, height: 390}, deviceScaleFactor: 3, hasTouch: true, serviceWorkers: 'block'}), p = await c.newPage(), cd = await c.newCDPSession(p); /* not p.route: that turns the browser's cache off */ 
    await cd.send('Network.enable'); await cd.send('Network.setBlockedURLs', {urls: ['*fonts.g*', '*googletagmanager*']}); await cd.send('Network.emulateNetworkConditions', {offline: false, latency: 60, downloadThroughput: mbit * 125000, uploadThroughput: mbit * 60000}); await cd.send('Emulation.setCPUThrottlingRate', {rate: cpu}); await cd.send('Profiler.enable'); await cd.send('Profiler.setSamplingInterval', {interval: 1000}); await cd.send('Profiler.start');
    await p.addInitScript(() => { window.__m = {}; const at = k => { __m[k] ??= Math.round(performance.now()); }; new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') __m.words = Math.round(e.startTime); }).observe({type: 'paint', buffered: true}); const f = () => { try { if (TT.on) at('menu'); if (TT.on && TT.me && TT.t > .1 && PPL.ok && POV.d.boat && PPL.left === 0) at('picture complete'); if (POV.ok && __m['picture complete']) at('hands and reels'); } catch {} requestAnimationFrame(f); }; f(); });
    const t0 = Date.now(); await p.goto(`http://127.0.0.1:${srv.address().port}/`, {waitUntil: 'commit', timeout: 120000}); await p.waitForFunction(() => window.__m?.['hands and reels'], null, {timeout: 120000, polling: 100}); await p.waitForTimeout(500); const m = await p.evaluate(() => __m), P = (await cd.send('Profiler.stop')).profile; rows.push(m);
    if (i === 2) { console.log('ms from the empty page, three runs: ' + JSON.stringify(rows)); const w = got.filter(g => g[0] - t0 <= m['picture complete']); console.log(`${(w.reduce((a, g) => a + g[2], 0) / 1e6).toFixed(1)} MB asked for until then: ` + w.filter(g => g[2] > 6e4).map(g => `${g[1]} ${(g[2] / 1e3) | 0}k at ${g[0] - t0}`).join(', ')); console.log('with all they call:\n' + busy(P, 0, 1e12, true, 40)); console.log('by themselves:\n' + busy(P, 0, 1e12, false, 14)); } await c.close(); }
  await b.close(); process.exit();
}
const boat = a1 || 'yacht', place = a2 || 'catalina', {p, end} = await game({w: 1440, h: 900, dpr: 2, gpu: 1}), cd = await p.context().newCDPSession(p);
await p.evaluate(([boat, place]) => { S.fl = {own: HULLS.slice(), use: boat}; S.own.bt = Object.keys(BOATS); S.boat = 'skiff'; S.place = place; S.trip = null; window.__f = []; let l = performance.now(); const f = t => { const n = performance.now(); __f.push([n, n - l]); l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); titleOut(1); }, [boat, place]);
await p.waitForTimeout(1500); await cd.send('Profiler.enable'); await cd.send('Profiler.setSamplingInterval', {interval: 500}); await cd.send('Profiler.start'); const t0 = await p.evaluate(() => { const t = performance.now(); openFish(); return t; }); await p.waitForTimeout(15000); const P = (await cd.send('Profiler.stop')).profile;
const F = await p.evaluate(t0 => __f.filter(q => q[0] >= t0).map(q => [q[0] - t0, q[1]]), t0), slow = F.filter(q => q[1] > 50); console.log(`${boat}, ${place}: ${F.length} pictures in 15 s, ${slow.length} later than 50 ms`);
for (const [t, d] of slow) console.log(`\n${Math.round(d)} ms, ending ${Math.round(t)} ms after boarding\n` + busy(P, t - d, t + 4, true, 16)); await end();
