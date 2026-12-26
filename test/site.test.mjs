// bigbight.app gets its own copy of the game from server/site.sh. A folder left off that list is missing there and nowhere else
import {test} from 'node:test'; import assert from 'node:assert/strict'; import {execFileSync} from 'node:child_process'; import {existsSync, readFileSync} from 'node:fs'; import {fileURLToPath} from 'node:url';
const top = fileURLToPath(new URL('..', import.meta.url));
test('bigbight.app gets every file the game asks for', () => {
  execFileSync('sh', [top + 'server/site.sh']);
  const gone = Object.keys(JSON.parse(readFileSync(top + 'files.json', 'utf8'))).filter(f => f.includes('/') && !existsSync(top + 'server/public/' + f));
  assert.deepEqual(gone.slice(0, 5), [], gone.length + ' files are not copied by server/site.sh');
});
