// Where two surfaces lie in one plane and flicker ("z-fighting"). Draws each view twice with the camera's near plane moved a hair (.05 m and .0517 m):
// the depth of every point is then rounded a little differently, which changes nothing anywhere except where two surfaces are equally near, so what differs is what flickers.
//   node test/look/flicker.mjs tag skiff,cabin,express,sport,yacht [WxH]
// Views: from where you stand (ahead, left, behind, down at the reel) and from outside the boat at 7, 20 and 45 m. Leaves a.png/b.png pairs, a sheet of the worst places (<tag>.jpg, via differ.py)
// (the boat and the rod, reel and hands in front of you) and prints, per view, how many points of the boat changed (the rest of the picture is masked out: far land differs too, and is not ours to judge here). Run it before and after a change to a model: the same views, the same clock.
// Dec 31, from the Blender Skills check of Dec 28 (Haotian: yes to fixing the spots that flicker on boats)
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const [tag = 'flicker', list = 'skiff,cabin,express,sport,yacht', sz = '844x390'] = process.argv.slice(2);
const {game, aboard, still, keep, size, out} = await import('./lib.mjs'), d = out(tag), [w, h] = size(sz), {b, p} = await game({w, h, dice: 1}), names = [];
const views = [['ahead', 0, 0], ['left', -1.3, -.1], ['behind', 3, -.12], ['down', .4, -.75], ['out7', 7, .9], ['out20', 20, .35], ['out45', 45, .2]];
let n = 0;
for (const bt of list.split(',')) {
  await aboard(p, bt, 'catalina', 10); await still(p);
  // TRY='code': runs in the page once aboard, to try a fix without building (as the material change below)
  if (process.env.TRY) await p.evaluate(process.env.TRY);
  // CONTROL=1: a red copy of the hull a hundredth of a millimetre out, which must flicker everywhere it shows. Proof that the tool sees it
  if (process.env.CONTROL) await p.evaluate(() => { let h; boatG.traverse(o => { if (!h && o.isMesh && /gel/.test(o.material?.name || '') ) h = o; }); h ??= boatG.getObjectByProperty('isMesh', true); const c = new THREE.Mesh(h.geometry, new THREE.MeshBasicMaterial({color: '#f00'})); c.position.copy(h.position); c.quaternion.copy(h.quaternion); c.scale.copy(h.scale).multiplyScalar(1.000003); h.parent.add(c); });
  const R = await p.evaluate(async views => {
    let T = 1e6; const D = Date.now(), n0 = performance.now, d0 = Date.now, p0 = paint; performance.now = () => T; Date.now = () => D - D % 6e7 + T;
    const go = k => { paint = () => 0; for (let i = 0; i < k; i++) { T += 33; draw3(.033); } paint = p0; }, O = [], shot = () => { const C = canv(cv.width, cv.height); C.getContext('2d').drawImage(cv, 0, 0); return C.toDataURL('image/png'); };
    for (const [nm, a, pit] of views) {
      window.__dice(7); G.t = 100; U.uT.value = 100; U.uOff.value.set(0, 0); if (GLOW.fin) GLOW.fin.u.sd.value = 1;
      if (nm.startsWith('out')) { G.yaw = 0; G.pit = 0; go(12); boatG.updateMatrixWorld(true); const c = boatG.localToWorld(V3(0, 1, 0)), e = boatG.localToWorld(V3(a * .62, a * pit + 1.5, a * .78)); cam.position.copy(e); cam.lookAt(c); }
      else { G.yaw = a; G.pit = pit; go(12); }
      cam.updateMatrixWorld(); LGT.on = false; const n1 = cam.near, r = [];
      for (const z of [.05, .0517]) { cam.near = z; cam.updateProjectionMatrix(); paint(cam); r.push(shot()); }
      // which points are the boat: everything else hidden, the boat in plain white on black
      const keep = new Set(), was = [], bg = scene.background, fg = scene.fog, ov = scene.overrideMaterial; let gear = W3.reelG; while (gear?.parent && gear.parent !== scene && gear.parent !== cam) gear = gear.parent;
      for (const g of [boatG, gear]) if (g) { g.traverse(o => keep.add(o)); for (let o = g; o; o = o.parent) keep.add(o); }
      scene.traverse(o => { if (!keep.has(o) && o.visible && !o.children.some(c => keep.has(c))) { was.push(o); o.visible = false; } }); scene.background = new THREE.Color(0); scene.fog = null; scene.overrideMaterial = new THREE.MeshBasicMaterial({color: '#fff'});
      cam.near = .05; cam.updateProjectionMatrix(); R3.setRenderTarget(null); R3.render(scene, cam); r.push(shot()); for (const o of was) o.visible = true; scene.background = bg; scene.fog = fg; scene.overrideMaterial = ov;
      cam.near = n1; cam.updateProjectionMatrix(); O.push([nm, ...r]);
    } LGT.on = true; performance.now = n0; Date.now = d0; return O;
  }, views);
  for (const [nm, ua, ub, um] of R) { const k = String(n++).padStart(3, '0'); names.push(bt + ' ' + nm); keep(d, k + 'a.png', ua); keep(d, k + 'b.png', ub); keep(d, k + 'm.png', um); }
}
await b.close();
const r = spawnSync('python3', ['-c', `
import sys,numpy as np
from PIL import Image
d=sys.argv[1];t=0
for i,n in enumerate(sys.argv[2:]):
    a,b,m=[np.asarray(Image.open(f'{d}/{i:03d}{s}.png').convert('RGB')).astype('i2') for s in 'abm'];m=m.max(2)>128;q=((np.abs(a-b).max(2)>24)&m).sum();t+=q;print(f'{n:22s} {q:6d} points of the boat flicker, of {m.sum()}')
    k=np.where(m[...,None],b,a).astype('u1');Image.fromarray(k).save(f'{d}/{i:03d}b.png')
print(f'{"all":22s} {t:6d}')`, d, ...names], {encoding: 'utf8'});
console.log((r.stdout + r.stderr).trim()); const s = spawnSync('python3', [fileURLToPath(new URL('differ.py', import.meta.url)), d, '16'], {encoding: 'utf8'}); console.log((s.stdout + s.stderr).trim().split('\n').pop()); process.exit();
