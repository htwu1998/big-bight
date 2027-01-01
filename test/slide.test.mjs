// A list over the game view (#miniv) stands still under a finger until it is named in 10-page.html ("the lists over the game view"). The mouse wheel works all the same, so nobody notices on a computer (Rick, Dec 30 and 31).
// So every list that slides is either named there or named here as one that does not lie over that view
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const dir = new URL('../src/game/', import.meta.url), page = fs.readFileSync(new URL('10-page.html', dir), 'utf8');
const rule = page.split('\n').find(l => l.includes('the lists over the game view'));
// in the fishing view, in the film, on the charts, in a panel or on the page itself, where a finger slides them already
const ELSEWHERE = ['#shb', '#licp', '#mapv #card', '.amm', '#amc', '#gpp', '#gpp .fi', '#dockp .pal', '#cmp', '.byf', '#rtm', '.plc', '.olc2', '#olm .ls', '#frv:not(.cbi) #frm', '#wcn article', '#mtap', '.tpum', '.apr', '#who', '.tg', '#coach article', '.hls', '.tabs2', '.pop', '#catch article', '#pbody'];
const lists = () => { const out = []; for (const f of fs.readdirSync(dir).filter(f => /\.(js|html)$/.test(f))) { const s = fs.readFileSync(new URL(f, dir), 'utf8');
  for (const m of s.matchAll(/([^{}`'"]{1,200})\{([^{}]*overflow(?:-[xy])?:\s*(?:hidden )?auto[^{}]*)\}/g)) for (const q of m[1].trim().split('\n').pop().replace(/\/\*.*?\*\//g, '').split(',')) out.push([f, q.trim()]); } return out; };
test('every list that slides can be slid by a finger', () => {
  const L = lists(), named = q => [...q.matchAll(/#[a-zA-Z]\w*/g)].some(m => new RegExp(m[0] + '(?!\\w)').test(rule)); assert.ok(rule && L.length > 30, 'the rule or the lists were not found');
  const bad = L.filter(([, q]) => !named(q) && !ELSEWHERE.includes(q)).map(([f, q]) => `${f}: ${q}`);
  assert.deepEqual(bad, [], 'name them in 10-page.html (they lie over #miniv) or in ELSEWHERE (they do not)');
});
