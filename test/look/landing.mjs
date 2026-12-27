// Films a landing, net or gaff, from the water to the deck, one picture every so many seconds of game time.
//   node test/look/landing.mjs tag boat fish:lb,... [WxH] [every] [place to stand]
import {game, aboard, still, out, keep, sheet, size, sleep} from './lib.mjs';
const [tag = 'landing', boat = 'party', jobs = 'yellowtail:18', sz = '844x390', every = '.25', st = ''] = process.argv.slice(2), [w, h] = size(sz);
const {p, end} = await game({w, h}); await aboard(p, boat); if (st) await p.evaluate(i => stand(i), +st); await sleep(2000); await still(p);
for (const job of jobs.split(',')) {
  const [k, lb] = job.split(':'), d = out(`${tag}-${k}`), T = [];
  const say = await p.evaluate(async ([k, w, every]) => {
    G.moving = true; const real = window.__p ??= paint; window.__f = []; fish3d(k); await new Promise(r => setTimeout(r, 2500)); G.F = null; G.catch = {sp: k, w: +w, lt: 12, t: 60}; G.mode = 'land'; G.land = 0; G.L.h = 2; G.L.d = 0; G.az = G.yaw;
    const way = landWay(G.catch); if (!lsStart()) return 'does not start: ' + way; const T = liftT(), c = R3.domElement; let next = 0, apart = 0; const dt = 1 / 40;
    while (G.land < T + .01) { G.t += dt; U.uT.value = G.t; G.land += dt; const shot = G.land >= next - 1e-6; paint = shot ? real : () => {}; draw3(dt); stepBits(dt); if (LAN.err) apart = Math.max(apart, ...LAN.err); if (shot) { __f.push([G.land, c.toDataURL('image/jpeg', .8)]); next += every; } if (!LAN.on) break; }
    paint = real; return `${way}, ${T.toFixed(1)} s, fish and tool at most ${(apart * 100).toFixed(1)} cm apart`;
  }, [k, lb, +every]).catch(e => e.message.slice(0, 300));
  console.log(boat, k, lb, 'lb:', say); (await p.evaluate(() => __f)).forEach(([t, u], i) => { keep(d, String(i).padStart(3, '0') + '.jpg', u); T.push(t.toFixed(2) + ' s'); }); if (T.length) sheet(d, T);
  await p.evaluate(() => { lsOff(); G.mode = 'idle'; G.catch = null; G.moving = false; });
}
await end();
