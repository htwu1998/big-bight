// Did a change alter the picture? Draws the same views in two builds, with the same clock, the same swell and the same dice, and measures the difference.
//   node test/look/versus.mjs tag /folder/of/the/other/build boat:place:hour,... [WxH] [dpr]
// The other build is a folder with index.html and everything beside it: git worktree add /tmp/old origin/main. First run it against a copy of the same build: what still differs then (gulls, a passing boat) is noise.
// The sheet shows the views that differ most: other build, this build, difference times four. A sea that differs all over means the clocks ran apart, not that the sea changed
import fs from 'node:fs';
import {spawn, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const me = fileURLToPath(import.meta.url), [tag = 'versus', other = '', list = 'skiff:catalina:10,yacht:catalina:18,party:catalina:22', sz = '844x390', dpr = '1', side = ''] = process.argv.slice(2), views = [['ahead', 0, 0], ['left', -1.3, -.1], ['behind', 3, -.12], ['down', .4, -.75]];
if (!side) {
  if (!other || !fs.existsSync(other + '/index.html')) { console.log('Say where the other build is: a folder with index.html'); process.exit(1); }
  const {out} = await import('./lib.mjs'), d = out(tag), codes = await Promise.all(['a', 'b'].map(s => new Promise(r => spawn(process.execPath, [me, tag, other, list, sz, dpr, s], {stdio: 'inherit', env: {...process.env, ...(s === 'a' ? {DIR: other} : {})}}).on('close', r))));
  if (codes.some(c => c)) { console.log('one of the two builds did not finish'); process.exit(1); }
  const names = JSON.parse(fs.readFileSync(d + '/b.json', 'utf8')), r = spawnSync('python3', ['-c', `
import sys,numpy as np
from PIL import Image
d=sys.argv[1]
for i,n in enumerate(sys.argv[2:]):
    a,b=[np.asarray(Image.open(f'{d}/{i:03d}{s}.png').convert('RGB')).astype('i2') for s in 'ab'];q=np.abs(a-b).max(2);print(f'{n:32s} mean {q.mean():.3f}, most {q.max()}, over 24: {(q>24).mean()*100:.3f} %')`, d, ...names], {encoding: 'utf8'});
  console.log((r.stdout + r.stderr).trim()); const s = spawnSync('python3', [fileURLToPath(new URL('differ.py', import.meta.url)), d], {encoding: 'utf8'}); console.log((s.stdout + s.stderr).trim().split('\n').pop()); process.exit(r.status || 0);
}
const {game, aboard, still, keep, size} = await import('./lib.mjs'), d = fileURLToPath(new URL('../out/' + tag, import.meta.url)), [w, h] = size(sz), {b, p} = await game({w, h, dpr: +dpr, dice: 1}), names = []; let n = 0;
for (const it of list.split(',')) {
  const [bt, pl, hr] = it.split(':'); await aboard(p, bt, pl, +hr); await still(p);
  const R = await p.evaluate(async views => {
    // from here on nothing asks the real clock or real dice
    let T = 1e6; const D = Date.now(), n0 = performance.now, d0 = Date.now, p0 = paint; performance.now = () => T; Date.now = () => D - D % 6e7 + T; const go = k => { paint = () => 0; for (let i = 0; i < k; i++) { T += 33; draw3(.033); } paint = p0; }, O = [];
    for (const [nm, yaw, pit] of views) {
      window.__dice(7); G.yaw = yaw; G.pit = pit; G.t = 100; U.uT.value = 100; U.uOff.value.set(0, 0); if (GLOW.fin) GLOW.fin.u.sd.value = 1; go(12); cam.updateMatrixWorld(); LGT.on = false; paint(cam);
      const C = canv(cv.width, cv.height); C.getContext('2d').drawImage(cv, 0, 0); O.push([nm, C.toDataURL('image/png')]);
    } LGT.on = true; performance.now = n0; Date.now = d0; return O;
  }, views);
  for (const [nm, u] of R) { names.push(it + ' ' + nm); keep(d, String(n++).padStart(3, '0') + side + '.png', u); }
}
fs.writeFileSync(`${d}/${side}.json`, JSON.stringify(names)); await b.close(); process.exit();
