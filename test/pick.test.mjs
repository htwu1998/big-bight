// The picker of checks (test/pick.mjs): a change plays the parts it can touch, and words or tools play nothing
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {choose, parts} from './pick.mjs';

const T = JSON.parse(fs.readFileSync(new URL('./covers.json', import.meta.url), 'utf8')), P = parts();
const src = f => fs.readFileSync(new URL(`../src/game/${f}.js`, import.meta.url), 'utf8').split('\n');
const names = c => choose(c, T, P).map(e => e[0]);
const line = (f, w) => { const text = src(f).filter(l => l.includes(w)); assert.ok(text.length, `${w} is no longer in ${f}`); return [{file: `src/game/${f}.js`, lines: [1], text}]; };

test('notes, tools, the server and the built page play nothing', () => {
  assert.deepEqual(names(['NOTES.md', 'index.html', 'casino/star.js', 'server/src/index.js', '.claude/skills/x/SKILL.md', 'test/look/pace.mjs', 'test/fight.test.mjs'].map(file => ({file, lines: [1], text: ['x']}))), []);
});
test('a change plays the part it belongs to', () => {
  assert.ok(names(line('84l-dragontide', 'function dtBuild')).includes('casino'));
  assert.ok(names(line('80d-temp', 'function ')).length > 0);
});
test('a changed check plays itself, and never more than six parts come out', () => {
  const p = P.find(p => p.k === 'landing'); assert.deepEqual(names([{file: 'test/play.mjs', lines: [p.i + 1], text: ['']}]), ['landing']);
  const all = Object.keys(T.files).map(f => ({file: `src/game/${f}.js`, lines: [1], text: Object.keys(T.files[f]).map(n => `function ${n}(){}`)})); assert.ok(names(all).length <= 6);
});
test('the table knows every part', () => { assert.deepEqual(P.map(p => p.k).filter(k => !T.parts.includes(k)), []); });
// a part is picked by its name alone, so the page it plays on has to open for it alone (backpack once waited for another part to open it)
test('every part can be played alone', () => {
  const src = fs.readFileSync(new URL('./play.mjs', import.meta.url), 'utf8').split('\n'), games = src.find(l => l.startsWith('const games = ')), bad = [];
  for (const p of P) { if (p.i >= 1e9 || p.k === 'num') continue; let i = p.i; while (i >= 0 && !/^if \(/.test(src[i])) i--; const c = src[i] + (/games/.test(src[i]) ? games : ''); if (!c.includes(`'${p.k}'`)) bad.push(p.k); }
  assert.deepEqual(bad, []);
});
