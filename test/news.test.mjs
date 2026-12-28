// The notes of what is new (src/game/99z6-news.js): newest on top, a picture for everything, both languages
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('..', import.meta.url).pathname, src = fs.readFileSync(root + 'src/game/99z6-news.js', 'utf8');
const NEWS = new Function(src.slice(src.indexOf('const NEWS='), src.indexOf('const nwSeen')) + ';return NEWS')();
test('every note has its number, its day, and a picture and two languages for each thing', () => {
  NEWS.forEach((e, i) => { assert.equal(e.n, NEWS.length - i, 'the numbers go down by one from the top'); assert.match(e.d, /^\d{4}-\d\d-\d\d$/); if (i) assert.ok(e.d <= NEWS[i - 1].d, 'the newest day stands on top'); assert.ok(e.L.length);
    for (const [k, t, w] of e.L) { const f = `${root}pov/news/${k}.webp`; assert.ok(fs.existsSync(f), 'no picture: ' + f); assert.ok(fs.statSync(f).size < 90000, 'too heavy: ' + k); for (const q of [t, w]) { assert.equal(q.length, 2); assert.ok(q.every(Boolean)); assert.match(q[1], /[\u4e00-\u9fff]/); } } });
});
