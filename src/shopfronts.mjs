// Draws the outside of the big store and the pro shop in both languages (the local shop is a path-traced picture, see src/paint/shop) and saves the pictures the game shows: pov/shop_<shop>_<language>.webp
//   PW=/path/with/playwright/ CHROME=/usr/bin/google-chrome node src/shopfronts.mjs
// Needs the real fonts, so run it where fonts.googleapis.com can be reached, or give FONTS=<a css file with the faces inside>
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(process.env.PW || import.meta.url)('playwright'), R = fileURLToPath(new URL('..', import.meta.url)), W = 900, H = 418;
const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(R + p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png' }[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r));
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const lang of ['en', 'zh']) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 700 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => console.log('page error:', e.message));
  if (process.env.FONTS) await p.route(/fonts\.googleapis/, r => r.fulfill({ contentType: 'text/css', body: fs.readFileSync(process.env.FONTS, 'utf8') }));
  await p.addInitScript(l => localStorage.setItem('big-bight-save', JSON.stringify({ v: 1, film: 0, lic: 1, casts: 9, gfx: 1, tips: { off: 1 }, lang: l })), lang); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  await p.waitForFunction(() => POV.ok && POV.d.lures && POV.d.boat && PPL.ok, null, { timeout: 120000 }); await p.addScriptTag({ path: R + 'src/shopfront.js' }); await p.evaluate(() => Promise.all(['700 50px "Barlow Condensed"', '600 50px "Barlow Condensed"'].map(f => document.fonts.load(f)))); await p.waitForTimeout(3000);
  for (const k of ['chain', 'pro']) {
    const u = await p.evaluate(async ([k, w, h]) => {
      window.requestAnimationFrame = () => 0; const s = shopFront(k), q = new THREE.PerspectiveCamera(34, w / h, .1, 200), X = k === 'chain' ? 17.5 : k === 'pro' ? 14.5 : 11, D = Math.max(X / (2 * Math.tan(17 * Math.PI / 180) * (w / h)), (k === 'chain' ? 8.6 : 5.6) / (2 * Math.tan(17 * Math.PI / 180)));
      q.position.set(D * .24, k === 'chain' ? 3.0 : 2.2, D * .97); q.lookAt(0, k === 'chain' ? 3.3 : 1.9, 0); R3.setPixelRatio(1); R3.setSize(w * 2, h * 2, false); R3.toneMappingExposure = .98; R3.render(s, q); await new Promise(r => setTimeout(r, 1500)); R3.render(s, q);
      const c = canv(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(R3.domElement, 0, 0, w, h); return c.toDataURL('image/webp', .84);
    }, [k, W, H]), f = `pov/shop_${k}_${lang}.webp`; fs.writeFileSync(R + f, Buffer.from(u.split(',')[1], 'base64')); console.log(f, fs.statSync(R + f).size);
  }
  await p.close();
}
await b.close(); process.exit();
