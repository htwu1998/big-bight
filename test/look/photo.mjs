// The catch photo on any boat with any fish, before anyone meets it in the game.
//   node test/look/photo.mjs tag boats fish:lb,... [WxH] [angles]     angle -1 is the card after the catch, 0 to 2 are the photos
import {game, still, out, keep, sheet, size} from './lib.mjs';
const [tag = 'photo', boats = 'skiff,sport,yacht', fish = 'calico:5,yellowtail:28,bluefin:160,swordfish:220', sz = '844x390', angles = '-1,0'] = process.argv.slice(2), [w, h] = size(sz);
const {p, end} = await game({w, h, gfx: 2, save: {boat: 'party'}}), d = out(tag), T = []; await still(p);
for (const bt of boats.split(',')) for (const f of fish.split(',')) for (const a of angles.split(',')) {
  const [k, lb] = f.split(':'), u = await p.evaluate(async ([bt, k, w, a]) => {
    if (HERO.on) heroOff(); const pl = BOATS[bt].lake ? 'tahoe' : 'catalina'; if (window.__pl !== pl || G.boat !== bt) { S.boat = bt; enter(pl); G.boat = bt; buildBoat(bt); buildCrew(); stand(bt === 'kayak' ? 0 : BOATS[bt].st.length >> 1); window.__pl = pl; S.hull = bt; }
    fish3d(k); window.__d ??= {}; if (!window.__d[k]) { await new Promise(r => setTimeout(r, 1800)); window.__d[k] = 1; } $('fishv').hidden = false; G.W = innerWidth; G.H = innerHeight; for (let i = 0; i < 6; i++) { G.t += .03; U.uT.value = G.t; draw3(.03); }
    const c = {sp: k, w: +w, lt: 12, t: 60}; G.catch = c; G.mode = 'card'; let o; if (+a < 0) { HERO.on = 0; heroOn(c); for (let i = 0; i < 26; i++) { G.t += .05; U.uT.value = G.t; if (HERO.on && i < 24) HERO.t += .05; if (i > 23) heroDraw(.05); } o = R3.domElement.toDataURL('image/jpeg', .85); heroOff(); } else o = shoot(c, +a).toDataURL('image/jpeg', .85);
    G.mode = 'idle'; G.catch = null; return o;
  }, [bt, k, lb, a]).catch(e => { console.log(bt, f, a, e.message.slice(0, 300)); return ''; });
  if (u) { keep(d, String(T.length).padStart(3, '0') + '.jpg', u); T.push(`${bt} ${k} ${lb} lb ${a}`); }
}
sheet(d, T, angles.split(',').length * 2, 420); await end();
