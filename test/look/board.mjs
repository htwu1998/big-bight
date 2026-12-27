// Every picture the browser shows from "Cast off" to fishing, with its time: finds blank screens, loose parts, jumps.
//   node test/look/board.mjs tag boat film(1 or 0) [WxH]
import {game, out, sheet, size, sleep} from './lib.mjs';
import fs from 'node:fs';
const [tag = 'board', bt = 'sport', film = '1', sz = '844x390'] = process.argv.slice(2), [w, h] = size(sz);
const {p, end} = await game({w, h, save: {film: +film}}), d = out(tag); await sleep(5000);
const s = await p.context().newCDPSession(p), F = []; s.on('Page.screencastFrame', f => { F.push([f.metadata.timestamp * 1000, f.data]); s.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(() => {}); });
await p.evaluate(bt => { if (bt !== 'party' && bt !== 'skiff') S.fl = {...(S.fl || {}), own: [bt], use: bt}; S.boat = bt === 'party' ? bt : 'skiff'; titleOut(1); choose('catalina'); }, bt); await sleep(3500);
await s.send('Page.startScreencast', {format: 'jpeg', quality: 60, everyNthFrame: 1}); const t0 = await p.evaluate(() => { rideOut(); return Date.now(); });
if (film === '1') { await sleep(9000); await p.evaluate(() => filmOut(1)).catch(e => console.log(e.message.slice(0, 100))); }
await p.waitForFunction(() => G.on && !document.querySelector('#rdv'), null, {timeout: 60000}).catch(() => console.log('the cover never leaves')); await sleep(3000); await s.send('Page.stopScreencast');
const n = Math.max(1, Math.floor(F.length / 60)), L = F.filter((_, i) => i % n === 0); L.forEach(([, x], i) => fs.writeFileSync(`${d}/${String(i).padStart(3, '0')}.jpg`, Buffer.from(x, 'base64')));
console.log(F.length, 'pictures,', L.length, 'kept'); sheet(d, L.map(([t]) => Math.round(t - t0) + ' ms'), 8, 240); await end();
