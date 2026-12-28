// People by themselves, how they stand and move, before anyone meets them in the game. One line of pictures for every person and pose
//   node test/look/people.mjs tag m,f,mbig,fbig rod,an,stand,idle,walk,stroll,run,mg,hold,wave,sit [turn: 0 from the front, 1.57 from the side] [times: 0,.2,.4] [WxH] [close: 1 face, 0 all]
import {game, still, out, keep, sheet, size} from './lib.mjs';
const [tag = 'people', who = 'm,f', poses = 'rod,idle,walk,run', yaw = '.6', times = '0,1.3,2.6,3.9,5.2,6.5', sz = '260x420', close = '0'] = process.argv.slice(2), [w, h] = size(sz);
const {p, end} = await game({gfx: 2, dice: 1}), d = out(tag), T = []; await still(p);
await p.evaluate(async ([close, w, h]) => {
  enter('catalina'); await new Promise(r => setTimeout(r, 2500)); draw3(.02); const s = window.__s = new THREE.Scene(); s.environment = scene.environment; s.background = new THREE.Color('#9db5c0');
  const k = new THREE.DirectionalLight(0xfff1de, 3), f = new THREE.HemisphereLight(0xdfeaf2, 0x77706a, .9), fl = new THREE.Mesh(new THREE.CircleGeometry(4, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({color: '#cfcac3', roughness: .95})); k.position.set(1.6, 3, -2.2); s.add(k, f, fl);
  window.__c = new THREE.PerspectiveCamera(+close ? 18 : 27, w / h, .05, 60); R3.setPixelRatio(1); R3.setSize(w, h, false);
}, [close, w, h]);
for (const q of who.split(',')) for (const o of poses.split(',')) for (const [i, t] of times.split(',').entries()) {
  const u = await p.evaluate(async ([q, o, t, i, yaw, close, dir]) => {
    const f = q[0] === 'f', B = {thin: 1, big: 2, huge: 3}, b = Math.max(0, ...Object.entries(B).map(([n, v]) => q.includes(n) ? Math.min(v, BLD[f ? 'f' : 'm'].length - 1) : 0));
    if (i === 0) { window.__g?.removeFromParent(); const l = lookOf({...S.look, face: +(q.match(/\d+/)?.[0] ?? (f ? 9 : 0)), build: b, ...(+close ? {eyes: 1, hat: 4, beard: 0} : {})}), g = window.__g = o === 'an' ? angler(1, l) : human(l, {hold: 'hold', wave: 'wave'}[o] || (o === 'rod' ? 'rod' : 'stand'), {}); window.__s.add(g); await new Promise(r => setTimeout(r, 1500)); }
    const g = window.__g, r = g.userData.rig, v = +t; r.sd = 2; U.uT.value = v; r.free = o === 'mg' ? 0 : 1;
    if (o === 'an') { const u = g.userData; if (!u.an) { anOn(g, 3); u.do = {st: 'sink'}; } u.do.st = v > 6 ? 'fight' : 'sink'; u.do.w = 20; for (let j = 0; j < 40; j++) anNext(u, u.an, u.do), anPose(g, .03); }
    else if (o === 'stroll') { const c = {g, t: 0, wp: bodyStroll, wk: {n: 0, v: 0, w: 0, a: 0, f: null, sw: null, last: 'R', to: [0, -8], end: 0}}; g.position.set(0, 0, 0); g.rotation.y = 0; for (let j = 0; j < v * 40; j++) { c.t += .025; gdWalk(c, .025); } g.position.z = 0; }
    else ({rod: () => bodyRod(r, .7, {crank: v * 4, pull: v > 5 ? 1 : 0}), stand: () => bodyStand(r, v), idle: () => aStand(r, v * 4), walk: () => bodyRun(r, v * 7.2, .36), run: () => bodyRun(r, v * 12, 1), mg: () => bodyRun(r, v * 12, 1), sit: () => bodySit(r, v)}[o] || (() => 0))();
    const c = window.__c, H = 1.75, hd = r.p[r.i('Head')]; if (+close) { c.position.set(Math.sin(+yaw) * -1.35, hd.y + .06, -Math.cos(+yaw) * 1.35); c.lookAt(hd.x, hd.y + .05, hd.z); } else { c.position.set(Math.sin(+yaw) * -4.1, 1.25, -Math.cos(+yaw) * 4.1); c.lookAt(0, .92, 0); }
    g.updateMatrixWorld(true); R3.setRenderTarget(null); R3.shadowMap.autoUpdate = true; R3.render(window.__s, c); return R3.domElement.toDataURL('image/jpeg', .9);
  }, [q, o, t, i, yaw, close]).catch(e => { console.log(q, o, t, e.message.slice(0, 400)); return ''; });
  if (u) { keep(d, String(T.length).padStart(3, '0') + '.jpg', u); T.push(`${q} ${o} ${t}`); }
}
sheet(d, T, times.split(',').length, 260); await end();
