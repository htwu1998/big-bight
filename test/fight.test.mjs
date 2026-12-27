// The fight rules, run without the picture. Run with: node --test test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const dir = new URL('../src/game/', import.meta.url);
const read = f => fs.readFileSync(new URL(f, dir), 'utf8');

// the game's scripts share one scope, so load them together. The same seed gives the same fights every time
function load(seed = 1) {
  let a = seed;
  const math = Object.create(Math, Object.getOwnPropertyDescriptors(Math));
  math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const box = vm.createContext({ Math: math, console });
  const src = ['20-data.js', '22-tackle.js', '24-zh.js', '60-fight.js'].map(read).join('\n');
  return vm.runInContext(src + '\n;({SP,CUES,LOST,newFight,fightStep})', box);
}
const LIGHT = { B: 23, drag: 6.9, lift: 12, cap: 900, ips: 30, give: .5, easy: 1, hand: 1 };
const HEAVY = { B: 80, drag: 24, lift: 40, cap: 2400, ips: 45, give: .3, easy: 1, hand: 1 };

// play one fight to its end. The spent rule lives in stepFight in 78-play.js
function play(g, k, w, rig, hold, { dt = .05, h = 60, d = 40, D = 180, rocks = .2 } = {}) {
  const f = g.newFight(k, w, { ...rig }, h, d, D, rocks);
  let t = 0;
  while (!f.over && t < 1500) {
    g.fightStep(f, hold(f), dt, rig.drag); t += dt;
    for (const n of ['h', 'd', 'out', 'ten', 'st', 'snap', 'slack', 'snag', 'toss']) assert.ok(Number.isFinite(f[n]), `${k}: ${n} is ${f[n]}`);
    if (!f.spent && f.st <= .15) { f.spent = 1; f.mood = 'tired'; f.mt = 1e9; }
  }
  return { over: f.over, t };
}
const many = (n, f) => Array.from({ length: n }, f);
const mid = a => a.sort((x, y) => x - y)[a.length >> 1];

test('following the cues lands fish of every style', () => {
  const g = load(1), cues = f => g.CUES[f.mood][1] === 1;
  for (const [k, w, rig] of [['calico', 3, LIGHT], ['yellowtail', 18, LIGHT], ['bluefin', 60, HEAVY], ['marlin', 160, HEAVY], ['largemouth', 4, LIGHT]]) {
    const won = many(40, () => play(g, k, w, rig, cues)).filter(r => r.over === 'land').length;
    assert.ok(won >= 34, `${k}: landed ${won} of 40`);
  }
});

test('never reeling gives slack and loses the fish', () => {
  const g = load(2);
  for (const k of ['calico', 'yellowtail']) for (const r of many(20, () => play(g, k, 10, LIGHT, () => false))) assert.equal(r.over, 'slack');
});

test('drag set past the strength of the line breaks it', () => {
  const g = load(3), rig = { ...LIGHT, drag: 40 };
  const lost = many(20, () => play(g, 'bluefin', 80, rig, () => true)).filter(r => r.over === 'snap').length;
  assert.ok(lost >= 18, `snapped ${lost} of 20`);
});

test('a finger left on the button at the bite does not break the line', () => {
  const g = load(11);
  // it was winding when the fish took and lets go late, with the drag set anywhere a person would set it
  for (const [k, w] of [['bonito', 7], ['yellowtail', 22], ['bluefin', 40]]) for (const u of [.3, .45, .6]) for (const late of [.6, 1.2, 2]) {
    const rig = { ...LIGHT, drag: LIGHT.B * u }; let n = 0;
    for (let i = 0; i < 40; i++) { const f = g.newFight(k, w, { ...rig }, 60, 40, 180, .2); f.hs = 1; for (let t = 0; t < 3.5 && !f.over; t += .05) { if (t >= late) f.hs = 0; g.fightStep(f, t < late, .05, rig.drag); } if (f.over === 'snap') n++; }
    assert.equal(n, 0, `${k}, drag at ${u} of the line, let go after ${late} s: ${n} of 40 broke`);
  }
});

test('a small reel runs out of line on a big fish', () => {
  const g = load(4), rig = { ...LIGHT, cap: 120 };
  const r = many(20, () => play(g, 'bluefin', 90, rig, () => false, { h: 100, d: 40 }));
  assert.ok(r.some(x => x.over === 'spool'), r.map(x => x.over).join());
});

test('bigger fish take longer', () => {
  const g = load(5), cues = f => g.CUES[f.mood][1] === 1;
  const time = w => mid(many(40, () => play(g, 'yellowtail', w, LIGHT, cues).t));
  const [small, big] = [time(6), time(30)];
  assert.ok(big > small * 1.3, `${small.toFixed(0)} s against ${big.toFixed(0)} s`);
});

test('a slow phone gets the same fight as a fast one', () => {
  const g = load(6), cues = f => g.CUES[f.mood][1] === 1;
  const time = dt => mid(many(80, () => play(g, 'yellowtail', 18, LIGHT, cues, { dt }).t));
  const [slow, fast] = [time(.05), time(1 / 120)];
  assert.ok(Math.abs(slow - fast) < fast * .25, `${slow.toFixed(0)} s against ${fast.toFixed(0)} s`);
});

test('every way to lose has words for it', () => {
  const g = load(7);
  for (const k of ['snap', 'slack', 'snag', 'toss', 'spool', 'chafe']) assert.ok(g.LOST[k]);
});

test('holding Reel the whole time loses strong fish', () => {
  const g = load(8), hold = () => true;
  for (const [k, w, rig, most] of [['yellowtail', 18, LIGHT, 20], ['wsb', 30, LIGHT, 14], ['bluefin', 40, LIGHT, 4], ['bluefin', 60, HEAVY, 4]]) {
    const won = many(40, () => play(g, k, w, rig, hold)).filter(r => r.over === 'land').length;
    assert.ok(won <= most, `${k} ${w} lb: landed ${won} of 40`);
  }
});

test('holding Reel still lands calico and other small fish', () => {
  const g = load(9), hold = () => true;
  for (const [k, w] of [['calico', 3], ['calico', 14], ['bonito', 5], ['barracuda', 5]]) {
    const won = many(40, () => play(g, k, w, LIGHT, hold)).filter(r => r.over === 'land').length;
    assert.ok(won >= 38, `${k} ${w} lb: landed ${won} of 40`);
  }
});

test('letting go a second late does not cost you the fish', () => {
  const g = load(10);
  for (const [k, w, rig] of [['yellowtail', 18, LIGHT], ['bluefin', 40, LIGHT], ['bluefin', 60, HEAVY]]) {
    const late = () => { let want = true, was = true, at = 0; return f => { const c = g.CUES[f.mood][1] === 1; if (c !== want) { was = want; want = c; at = f.t; } return f.t - at >= 1 ? want : was; }; };
    const won = many(40, () => play(g, k, w, rig, late())).filter(r => r.over === 'land').length;
    assert.ok(won >= 36, `${k} ${w} lb: landed ${won} of 40`);
  }
});
