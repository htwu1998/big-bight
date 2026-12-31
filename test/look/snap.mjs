// One look at the built game, the same camera every time: the start screen, then aboard each boat named, ahead and down at the reel, with the clock and the dice held still.
//   node test/look/snap.mjs [tag] [skiff,yacht] [WxH]
// Leaves test/out/<tag>/<boat>-<view>.png and a sheet (<tag>.jpg). Exits with 1 when the page threw an error or a picture came out blank.
// Part of test/verify.sh (Dec 31, from the X post of Boris Cherny that Haotian sent: give Claude one way to check its own work, build, tests and a picture)
import fs from 'node:fs';
import path from 'node:path';
const [tag = 'snap', list = 'skiff', sz = '844x390'] = process.argv.slice(2);
const {game, aboard, still, keep, size, out, sheet} = await import('./lib.mjs'), d = out(tag), [w, h] = size(sz), {b, p} = await game({w, h, dice: 1}), errs = [], names = [];
p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
const blank = async f => p.evaluate(u => new Promise(r => { const i = new Image(); i.onload = () => { const C = canv(64, 32), x = C.getContext('2d'); x.drawImage(i, 0, 0, 64, 32); const a = x.getImageData(0, 0, 64, 32).data; let lo = 255, hi = 0; for (let k = 0; k < a.length; k += 4) { const v = a[k] + a[k + 1] + a[k + 2]; lo = Math.min(lo, v); hi = Math.max(hi, v); } r(hi - lo < 30); }; i.src = u; }), f);
let bad = 0;
for (const bt of list.split(',')) {
  await aboard(p, bt, 'catalina', 10); await still(p);
  const R = await p.evaluate(async () => {
    let T = 1e6; const D = Date.now(), n0 = performance.now, d0 = Date.now, p0 = paint; performance.now = () => T; Date.now = () => D - D % 6e7 + T; const O = [];
    const go = k => { paint = () => 0; for (let i = 0; i < k; i++) { T += 33; draw3(.033); } paint = p0; };
    for (const [nm, yaw, pit] of [['ahead', 0, 0], ['down', .4, -.75]]) {
      window.__dice(7); G.yaw = yaw; G.pit = pit; G.t = 100; U.uT.value = 100; U.uOff.value.set(0, 0); if (GLOW.fin) GLOW.fin.u.sd.value = 1; go(12); cam.updateMatrixWorld(); paint(cam);
      const C = canv(cv.width, cv.height); C.getContext('2d').drawImage(cv, 0, 0); O.push([nm, C.toDataURL('image/png')]);
    } performance.now = n0; Date.now = d0; return O;
  });
  for (const [nm, u] of R) { const f = `${bt}-${nm}.png`; keep(d, f, u); names.push(f); if (await blank(u)) { bad++; console.log('blank picture:', f); } }
}
if (errs.length) { bad++; console.log('errors on the page:', errs.slice(0, 3).join(' / ')); }
sheet(d, names, 2, 422); await b.close();
console.log(bad ? 'snap: not good' : `snap: ${names.length} pictures in ${path.relative(process.cwd(), d)}`); process.exit(bad ? 1 : 0);
