// Every file in src/game shares one scope: a name used at the top of two files breaks the page, or quietly replaces the other. This finds them before a browser does.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../src/game/', import.meta.url);
// what stands at the top of a file: strings, comments, patterns and everything inside brackets left out
function top(s) {
  let out = '', d = 0, i = 0; const L = s.length;
  const str = q => { i++; while (i < L && s[i] !== q) { if (s[i] === '\\') i++; else if (q === '`' && s[i] === '$' && s[i + 1] === '{') { let k = 1; i += 2; while (i < L && k) { const c = s[i]; if (c === '{') k++; else if (c === '}') k--; else if (c === '"' || c === "'" || c === '`') { str(c); continue; } i++; } continue; } i++; } i++; };
  while (i < L) {
    const c = s[i], n = s[i + 1];
    if (c === '"' || c === "'" || c === '`') { str(c); if (!d) out += '0'; continue; }
    if (c === '/' && n === '/') { while (i < L && s[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { i = s.indexOf('*/', i) + 2; continue; }
    if (c === '/' && /[=(,:!&|?{;\[+>]\s*$/.test(s.slice(Math.max(0, i - 3), i))) { i++; let set = 0; while (i < L && (s[i] !== '/' || set) && s[i] !== '\n') { if (s[i] === '\\') i++; else if (s[i] === '[') set = 1; else if (s[i] === ']') set = 0; i++; } i++; continue; }
    if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!--d) out += ' '; } else if (!d) out += c;
    i++;
  }
  return out;
}
test('no name is used at the top of two game files', () => {
  const seen = new Map(), twice = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const t = top(fs.readFileSync(new URL(f, dir), 'utf8')).replace(/,\s*\n\s*/g, ',') /* a list of names goes on in the next line: BNK stood there twice, and the casino did not open after a visit to the hotel (Dec 31) */, N = new Set();
    for (const m of t.matchAll(/\b(?:function\*?|class)\s+([\w$]+)/g)) N.add(m[1]);
    for (const m of t.matchAll(/\b(?:const|let)\s+([^;\n]*)/g)) for (const p of m[1].split(',')) { const q = p.match(/^\s*([\w$]+)\s*(?:=|$)/); if (q) N.add(q[1]); }
    for (const n of N) { if (seen.has(n)) twice.push(`${n} in ${seen.get(n)} and ${f}`); else seen.set(n, f); }
  }
  assert.ok(seen.size > 3000, `only ${seen.size} names found, the search itself is broken`);
  assert.deepEqual(twice, []);
});
