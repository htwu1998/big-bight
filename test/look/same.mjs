// Is the lighter picture the same picture? Draws every view twice, with the originals and with the light copies (src/game/75d-light.js), and measures the difference.
//   node test/look/same.mjs tag boat:place:hour,... [WxH] [dpr]
// Good: the mean below .1 of 255 and fewer than one point in a thousand off by more than 24, all of them loose points along edges. The sheet shows the places that differ most: original, light, difference times four
import {game, aboard, still, out, keep, size, sleep} from './lib.mjs';
import {spawnSync} from 'node:child_process';
const [tag = 'same', list = 'skiff:catalina:10,party:catalina:10,sport:clemente:17,yacht:catalina:13,cabin:nicolas:8,skiff:coronados:21', sz = '844x390', dpr = '3'] = process.argv.slice(2), [w, h] = size(sz), {p, end} = await game({w, h, dpr: +dpr}), d = out(tag); let n = 0;
for (const it of list.split(',')) {
  const [bt, pl, hr] = it.split(':'); await aboard(p, bt, pl, +hr); await still(p);
  const R = await p.evaluate(async () => {
    const O = [], C = canv(cv.width, cv.height), x = C.getContext('2d', {willReadFrequently: true}), shot = on => { LGT.on = on; if (GLOW.fin) GLOW.fin.u.sd.value = 1; const i = R3.info, a = i.autoReset; i.autoReset = false; i.reset(); paint(cam); const T = i.render.triangles; i.autoReset = a; x.drawImage(cv, 0, 0, C.width, C.height); return [x.getImageData(0, 0, C.width, C.height), T, C.toDataURL('image/png')]; };
    for (const [nm, yaw, pit] of [['ahead', 0, 0], ['left', -1.3, -.1], ['right', 1.3, -.1], ['behind', 3, -.12], ['down', .4, -.75]]) {
      G.yaw = yaw; G.pit = pit; for (let i = 0; i < 4; i++) { G.t += .03; draw3(.03); } cam.updateMatrixWorld(); LGT.on = true; for (let i = 0; i < 220; i++) { paint(cam); await new Promise(r => setTimeout(r, 25)); if (i > 6 && !LGT.busy && !LGT.q.length && !LGT.looking) break; }
      const [a, ta, ua] = shot(false), [b, tb, ub] = shot(true), N = a.width * a.height; let s = 0, m = 0, c = 0; for (let i = 0; i < a.data.length; i += 4) { const q = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2])); s += q; if (q > m) m = q; if (q > 24) c++; }
      O.push([`${nm.padEnd(7)} ${Math.round(ta / 1e3)}k > ${Math.round(tb / 1e3)}k triangles, mean ${(s / N).toFixed(3)}, most ${m}, over 24: ${(c / N * 100).toFixed(4)} %`, ua, ub]);
    } LGT.on = true; return O;
  }).catch(e => { console.log(it, e.message.slice(0, 300)); return []; });
  for (const [t, a, b] of R) { console.log(it.padEnd(20), t); const q = String(n++).padStart(3, '0'); keep(d, q + 'a.png', a); keep(d, q + 'b.png', b); }
}
const r = spawnSync('python3', [new URL('differ.py', import.meta.url).pathname, d], {encoding: 'utf8'}); console.log((r.stdout + r.stderr).trim().split('\n').pop()); await end();
