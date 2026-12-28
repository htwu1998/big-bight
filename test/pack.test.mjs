// Every 3D file lies there twice: .json, and .pk, which is what a phone really loads. Somebody who changes one and forgets the other would see the old model, or none. Unpacked with the game's own code (72b-pov)
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = fs.readFileSync(root + '/src/game/72b-pov.js', 'utf8'), from = src.indexOf('async function binGet'), to = src.indexOf('async function packGet');
assert.ok(from > 0 && to > from, 'binGet is not where it was in 72b-pov');
const fetch = async f => ({ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')), arrayBuffer: async () => { const b = fs.readFileSync(path.join(root, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); }});
const code = src.slice(from, to) + ';return binGet', get = (packed, said) => new Function('fetch', 'DecompressionStream', 'console', code)(fetch, packed ? DecompressionStream : undefined, {info: (...a) => said.push(a)});
const files = [...fs.readdirSync(root + '/pov').filter(f => f.endsWith('.json')).map(f => 'pov/' + f), 'people/people.json', 'people/moves.json'];
for (const f of files) test(f + ' and its .pk hold the same', async () => {
  const said = [], [d, b] = await get(1, said)(f), [e, c] = await get(0, said)(f); assert.deepEqual(said, [], 'the .pk could not be read'); delete d.bin; delete e.bin;
  assert.deepEqual(d, e, 'run python3 src/pack3d.py ' + f); assert.ok(Buffer.from(b).equals(Buffer.from(c)), 'run python3 src/pack3d.py ' + f);
  for (const [n, q] of f.startsWith('pov/') ? Object.entries(d.parts) : []) { const I = new (q.big ? Uint32Array : Uint16Array)(b, q.f, q.i); let m = 0; for (const i of I) if (i > m) m = i; assert.ok(m < q.v && q.p + q.v * 6 <= b.byteLength, n + ' points outside itself'); }
});
