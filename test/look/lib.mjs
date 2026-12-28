// Opens the built game in a real browser for the picture tools in this folder. See README.md beside it.
//   PW=/folder/with/node_modules/ CHROME=/usr/bin/google-chrome DIR=another/build FONTS=fonts.css
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DIR = path.resolve(process.env.DIR || path.join(here, '../..'));
const TYPES = {html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png'};
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const size = s => s.split('x').map(Number);

// a page with the game on its map, tips and sound off, money in the bank. o: {w,h,dpr,lang,gfx,save,dice: the same dice every time, gpu: the machine's own graphics chip}
export async function game(o = {}) {
  const {chromium} = createRequire(process.env.PW || import.meta.url)('playwright');
  const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(DIR, f), (e, d) => { r.writeHead(e ? 404 : 200, {'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream'}); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1');
  srv.unref(); await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({executablePath: process.env.CHROME || undefined, args: o.gpu ? ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const c = await b.newContext({viewport: {width: o.w || 844, height: o.h || 390}, deviceScaleFactor: o.dpr || 1, hasTouch: true}), p = await c.newPage(), css = process.env.FONTS ? fs.readFileSync(process.env.FONTS, 'utf8') : '';
  p.on('pageerror', e => console.log('PAGE ERROR', e.message.slice(0, 300), (e.stack || '').split('\n')[1]?.slice(0, 160)));
  await p.route(/fonts\.g|googletagmanager/, r => css && /fonts\.googleapis/.test(r.request().url()) ? r.fulfill({contentType: 'text/css', body: css}) : r.abort());
  if (o.dice) await p.addInitScript(() => { let s = 7; window.__dice = n => { s = n; }; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
  await p.addInitScript(s => { try { if (!localStorage.getItem('big-bight-save')) localStorage.setItem('big-bight-save', s); } catch {} },
    JSON.stringify({v: 1, film: 0, prep: 0, gfx: o.gfx ?? 1, lic: 1, cash: 56000, pts: 0, place: 'catalina', hour: 10, month: 7, sky: 'clear', snd: 0, vox: 0, casts: 400, tips: {off: 1, hook: 1, cast: 1, reel: 1}, lang: o.lang || 'en', ...(o.save || {})}));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`, {timeout: 120000, waitUntil: 'domcontentloaded'});
  await p.waitForFunction(() => typeof boot === 'function' && PPL.ok && POV.ok && POV.d.boat, null, {polling: 200, timeout: 180000});
  await p.evaluate(() => { if (TT.on) titleOut(1); if (open) closePanel(1); return Promise.all(HULLS.map(k => new Promise(r => hullLoad(k, r)))); });
  return {b, p, end: async () => { await b.close(); process.exit(); }};
}
// aboard and ready to fish. The browser here has no graphics chip, so the game would turn its own quality down: that is held off
export const aboard = (p, boat = 'skiff', place = 'catalina', hour = 10) => p.evaluate(async ([boat, place, hour]) => {
  window.__raf ??= requestAnimationFrame; window.requestAnimationFrame = window.__raf; clearInterval(window.__k); window.__k = setInterval(() => { QL.hold = 1e9; GLOW.lag = .016; G.lag = .016; G.dmax = undefined; }, 50);
  const own = boat !== 'party' && boat !== 'barge'; if (own) S.fl = {...(S.fl || {}), own: HULLS.slice(), use: boat}; S.own.bt = Object.keys(BOATS); S.boat = own ? 'skiff' : boat; S.place = place; S.hour = hour; S.trip = null;
  titleOut(1); openFish(); requestAnimationFrame(loop); const T = Date.now(); while (Date.now() - T < 60000) { await new Promise(r => setTimeout(r, 500)); if (G.on && !document.querySelector('#rdv,#ldv') && Date.now() - T > 6000) break; } CO.now = null; G.pause = false; return [G.boat, G.on, G.mode];
}, [boat, place, hour]);
// stops the game's own drawing: from here a tool moves the clock itself, frame by frame
export const still = p => p.evaluate(async () => { window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 400)); });
// a clean folder in test/out for this run
export function out(tag) { const d = path.join(here, '../out', tag); fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true}); return d; }
export const keep = (d, name, url) => fs.writeFileSync(path.join(d, name), Buffer.from(url.split(',')[1], 'base64'));
// all pictures of a folder on one sheet, with their names: <folder>.jpg
export function sheet(d, list, cols = 6, w = 300) { fs.writeFileSync(path.join(d, 'list.txt'), list.join('\n')); const r = spawnSync('python3', [path.join(here, 'sheet.py'), d, String(cols), String(w)], {encoding: 'utf8'}); console.log(r.status ? 'no sheet: ' + (r.stderr || r.error?.message || '').trim().split('\n').pop() : r.stdout.trim()); }
