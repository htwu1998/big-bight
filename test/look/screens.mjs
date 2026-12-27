// The buttons on the map, aboard, with the line out and in a fight, on several phones and in both languages: pictures, and which lie on each other or are covered.
//   node test/look/screens.mjs tag [boat] [WxH,WxH] [en,zh]
import {game, aboard, out, sheet, size, sleep} from './lib.mjs';
const [tag = 'screens', bt = 'skiff', sizes = '844x390,667x375,390x844', langs = 'en,zh'] = process.argv.slice(2), d = out(tag), T = [];
const laps = () => { const E = [...document.querySelectorAll('button,.chip,[role=button]')].filter(e => { if (!e.checkVisibility?.({checkOpacity: true, checkVisibilityCSS: true})) return 0; const r = e.getBoundingClientRect(); return r.width > 6 && r.height > 6 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; }), o = [], n = e => e.id || String(e.className).slice(0, 24);
  for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const a = E[i], c = E[j]; if (a.contains(c) || c.contains(a)) continue; const r = a.getBoundingClientRect(), s = c.getBoundingClientRect(), w = Math.min(r.right, s.right) - Math.max(r.left, s.left), h = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top); if (w > 5 && h > 5) o.push(`${n(a)} on ${n(c)} ${Math.round(w)}x${Math.round(h)}`); }
  for (const e of E) { const r = e.getBoundingClientRect(), t = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2))); if (t && !e.contains(t) && !t.contains(e)) o.push(n(e) + ' covered'); if (r.right > innerWidth + 2 || r.left < -2) o.push(n(e) + ' off the side'); } return `${E.length} buttons` + (o.length ? ': ' + o.join('; ') : ', all free'); };
for (const sz of sizes.split(',')) for (const lang of langs.split(',')) {
  const [w, h] = size(sz), {b, p} = await game({w, h, lang, dpr: 1, gfx: 0}); const shot = async what => { console.log(sz, lang, what.padEnd(6), await p.evaluate(laps)); await p.screenshot({path: `${d}/${String(T.length).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 85, timeout: 90000}); T.push(`${sz} ${lang} ${what}`); };
  await p.evaluate(() => openMapNow()); await sleep(1200); await shot('map'); await aboard(p, bt); await sleep(1500); await shot('aboard');
  await p.evaluate(() => { G.pause = false; CO.now = null; G.mode = 'sink'; G.L = {h: 60, d: 40, still: 0}; G.D = 120; G.zone = 1; ui(); }); await sleep(1200); await shot('line');
  await p.evaluate(() => { const k = 'yellowtail'; G.bite = {k, sp: k, w: 22, st: 'on', t: 0, T: 9}; hook(); }).catch(e => console.log(e.message.slice(0, 200))); await sleep(1500); await shot('fight'); await b.close();
}
sheet(d, T, 4, 420); process.exit();
