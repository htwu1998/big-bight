// What the game says about the real world, and about itself: places, records, sink rates, seasons and counts. Run with: node --test test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
// the page is not there: everything asked of it answers with itself
const ghost = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : ghost, set: () => true, apply: () => ghost, construct: () => ghost });
const box = vm.createContext({ console, Intl, document: ghost, window: {}, navigator: {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout: () => 0, clearTimeout() {}, addEventListener() {}, performance: { now: () => 0 }, G: { on: false }, M: {}, THREE: ghost, location: { hash: '', search: '' } });
const daily = read('82l-daily.js'), src = ['20-data.js', '22-tackle.js', '24-zh.js', '24b-units.js', '23-more.js', '26-spots.js', '33-gear.js', '50-state.js', '53-skills.js', '54-ocean.js', '54d-tide.js'].map(read);
// one-line rules that live beside things this test can not load
const line = (f, n) => (read(f).match(new RegExp(`const ${n}=.*\\n`)) || [''])[0];
const g = vm.runInContext([...src, line('78-play.js', 'gauss'), line('78-play.js', 'tempFit'), line('78-play.js', 'isBottom'), line('79e-trip.js', 'TROPH'),
  daily.slice(daily.indexOf('const DCL='), daily.indexOf('const DC=')), daily.match(/function dcFor\(d\)\{.*\}\n/)[0], read('79c-target.js').match(/const TMO=.*\n/)[0], read('79m-log.js').match(/const RECS=[\s\S]*?\};/)[0],
  ';({SP,PLACES,SPOTS,GV,LURES,RECS,TMO,DCL,S,TDD,lbs,kindsAt,allFish,placesOf,placeAt,fishOf,bestOn,sinkV,fallAt,SINKW,DROPK,dcFor,dcOnIn,tripDay,dateFresh,tempAt,tempFit,onlyVis,CLIME,realDay})'].join('\n;\n'), box);
const { SP, PLACES, GV } = g;

test('every place stands where it is on the real map', () => {
  // latitude and longitude, USGS names database. The chart runs 81.9 units a degree east from 125.5 W and 100 a degree south from 42.6 N
  const REAL = { catalina: [33.39, -118.42], clemente: [32.9, -118.5], cortes: [32.45, -119.13], nicolas: [33.25, -119.5], sbi: [33.48, -119.04], anacapa: [34.01, -119.39], santacruz: [34.02, -119.76], santarosa: [33.96, -120.1], sanmiguel: [34.04, -120.37], coronados: [32.41, -117.25],
    castaic: [34.52, -118.61], bigbear: [34.24, -116.94], sanvicente: [32.92, -116.92], crowley: [37.59, -118.73], tahoe: [39.09, -120.04], clearlake: [39.03, -122.8] };
  for (const k of Object.keys(PLACES)) {
    assert.ok(REAL[k], `${k} has no real position in this test`); const la = 42.6 - PLACES[k].y / 100, lo = PLACES[k].x / 81.9 - 125.5;
    const mi = Math.hypot((la - REAL[k][0]) * 69, (lo - REAL[k][1]) * 57.5); assert.ok(mi < 8, `${k} is ${mi.toFixed(0)} miles off: ${la.toFixed(2)}, ${lo.toFixed(2)}`);
  }
});

test('records are the state’s own, to the ounce', () => {
  // wildlife.ca.gov/Fishing/Records, looked up in December 2026: pounds, ounces
  const REC = { calico: [14, 7], sandbass: [13, 3], sheephead: [30, 8], halibut: [67, 4], yellowtail: [63, 1], wsb: [79, 0], barracuda: [15, 15], bonito: [21, 5], bluefin: [395, 6], yellowfin: [265, 0], dorado: [66, 0], marlin: [339, 0], swordfish: [663, 12], mako: [1098, 12], thresher: [575, 0], leopard: [47, 1], batray: [181, 0], gsb: [563, 8], lingcod: [56, 0], vermilion: [14, 9], copper: [8, 5], bocaccio: [17, 8], cabezon: [23, 4], whitefish: [13, 12], sculpin: [3, 10], opaleye: [6, 4], opah: [163, 0], skipjack: [26, 0], bluemarlin: [692, 0], greenspotted: [3, 5], cowcod: [21, 14],
    largemouth: [21, 12], smallmouth: [9, 13], striper: [67, 8], rainbow: [27, 0], brown: [26, 8], mackinaw: [37, 6], cutthroat: [31, 8], kokanee: [5, 2], sacperch: [3, 10], bluegill: [3, 14], crappie: [4, 5], channel: [53, 8], bluecat: [113, 5], carp: [52, 0] }, NONE = ['chilipepper', 'blackgill', 'sablefish', 'wahoo', 'trigger'];
  for (const k in SP) {
    if (NONE.includes(k)) { assert.ok(SP[k].nr && !g.RECS[k], `${k}: the state lists no record, the game must not either`); continue; }
    assert.ok(REC[k], `${k} is not in this test`); assert.equal(SP[k].rec, REC[k][0] + REC[k][1] / 16, k); assert.ok(g.RECS[k]?.[0] && g.RECS[k][1] > 1900, `${k}: where and when is missing`);
    assert.equal(g.lbs(SP[k].rec, 1), REC[k][0].toLocaleString('en-US') + ' lb' + (REC[k][1] ? ` ${REC[k][1]} oz` : ''), `${k} reads wrong`);
  }
});

test('no fish has an empty bait list', () => { for (const k in SP) assert.ok(g.bestOn(k).length, k); });

test('one count of the kinds at a place, and every page can show all of them', () => {
  const tgt = new Set([...read('79c-target.js').split('const TIPT')[0].matchAll(/^(\w+):\['/gm)].map(m => m[1]));
  for (const oc of ['z', 'n2', 'a']) { g.S.ocx = oc; for (const id of Object.keys(PLACES)) { const L = g.kindsAt(id); assert.ok(L.length, id); for (const k of L) { assert.ok(tgt.has(k) || SP[k].protect, `${k} at ${id} is neither a target nor protected, so the trip page would leave it out without a word`); assert.ok(g.placesOf(k).some(p => p.id === id), `the logbook does not say that ${k} lives at ${id}`); } } }
  for (const k in SP) assert.equal(tgt.has(k), !SP[k].protect, `${k}: planned trips and protection disagree`); g.S.ocx = 'z';
});

test('how fast things sink follows weight and shape, for everything', () => {
  for (const k in GV) { const m = GV[k]; assert.ok(m.sw, `${k} has no word for how it sinks`); let was = 0;
    for (const s of m.s) { assert.equal(s[3], g.sinkV(s[6], m.sk), `${k} ${s[0]}`); assert.ok(!m.sk || s[3] > was, `${k}: the heavier ${s[0]} does not sink faster`); was = s[3]; } }
  // no lure that swims or flutters gets down before a baited sinker of the same weight, only bare metal made for it does
  for (const k in GV) for (const s of GV[k].s) assert.ok((s[3] > g.sinkV(s[6])) === GV[k].sk > 1, `${k} ${s[0]} against a sinker of ${s[6]} oz`);
  const at = (k, i) => GV[k].s[i][3]; assert.ok(at('spoon_flutter', 1) > at('spoon_caster', 1), 'a 1½ oz spoon sinks slower than a ¾ oz one'); assert.ok(g.sinkV(1) > at('spoon_caster', 1), 'a 1 oz sinker is slower than a ¾ oz spoon');
  for (const f of ['79h-store.js', '81-shops.js', '78-play.js']) assert.ok(!/5\.1\*Math\.sqrt/.test(read(f)), `${f} works out a sink rate of its own`);
  assert.equal(g.fallAt(10, 0, 'mono'), 10); assert.ok(g.fallAt(10, 5000, 'braid') <= 28.01);
});

test('the daily challenge is dated today, with fish that are in season', () => {
  g.S.ocx = 'z';
  for (let m = 1; m <= 12; m++) { const L = g.DCL.filter(r => g.dcOnIn(r, m)); assert.ok(new Set(L.map(r => r[0])).size >= 6, `only ${L.length} challenges in month ${m}`);
    for (const [k, id, i] of L) { const t = g.TMO[k]; assert.ok(!t || m - 1 >= t[0] && m - 1 <= t[1], `${k} is out of season in month ${m}`); assert.ok(g.tempFit(k, g.tempAt(id, m - 1)) > .45, `${id} is ${g.tempAt(id, m - 1).toFixed(0)}°F in month ${m}, wrong for ${k}`); assert.ok(g.placeAt(id, i).fish[k] > .3, `${k} does not live at spot ${i} of ${id}`); assert.ok(!SP[k].protect && !g.placeAt(id, i).deep, `${k} can not be asked for`); } }
  for (let d = Date.UTC(2026, 11, 27), n = 0; n < 400; n++, d += 864e5) { const s = new Date(d).toISOString().slice(0, 10), c = g.dcFor(s), e = g.dcFor(new Date(d + 864e5).toISOString().slice(0, 10)); assert.equal(c.m, +s.slice(5, 7) - 1); if (s.slice(0, 7) === e.d.slice(0, 7)) assert.notEqual(c.k + c.id, e.k + e.id, `the same challenge twice from ${s}`); }
});

test('a trip has a real date, and starts out as today', () => {
  g.TDD.day = '2026-12-27'; assert.equal(g.tripDay(11), '2026-12-27'); assert.equal(g.tripDay(7), '2027-08-27'); assert.equal(g.tripDay(1), '2027-02-27'); g.TDD.day = '2027-01-31'; assert.equal(g.tripDay(1), '2027-02-28'); assert.equal(g.tripDay(11), '2027-12-31'); g.TDD.day = '';
  Object.assign(g.S, { month: 7, hour: 14, dday: '' }); g.dateFresh(); assert.equal(g.S.month, +g.realDay().slice(5, 7) - 1); assert.ok(g.S.hour < 7);
  const m = (g.S.month + 5) % 12; g.S.month = m; g.dateFresh(); assert.equal(g.S.month, m, 'a month you picked is lost the same day'); Object.assign(g.S, { dday: '2020-01-01', planned: 1 }); g.dateFresh(); assert.equal(g.S.month, m, 'a planned trip lost its month');
});
