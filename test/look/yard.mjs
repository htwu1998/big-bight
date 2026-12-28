// The nine boats as they come from the yard, for the cards in "My boat" while the real picture is on its way: writes pov/yard_<boat>.webp. Build first, then: node test/look/yard.mjs
import path from 'node:path';
import {game, keep, DIR} from './lib.mjs';
const {p, end} = await game();
for (const k of await p.evaluate(() => { S.boats = undefined; return HULLS; })) {
  const u = await p.evaluate(async k => { const c = document.createElement('canvas'); Object.assign(c.style, {position: 'fixed', left: '-999px', top: 0, width: '528px', height: '264px'}); document.body.append(c); BSH.t = .75; boatShot(c, k); const u = c.toDataURL('image/webp', .82); c.remove(); return u; }, k);
  keep(path.join(DIR, 'pov'), `yard_${k}.webp`, u); console.log(k, Math.round(u.length * .75 / 1024) + ' KB');
}
await end();
