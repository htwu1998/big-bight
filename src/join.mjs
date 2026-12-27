// After a merge that stops at src/make.sh: both sides added files to its one long line. Keeps every word of both sides, in order, and does the same for whole lines in PLAN.md.
//   node src/join.mjs        then read `git diff`, build and test. It leaves a place alone, and says so, where both sides changed the same word
import fs from 'node:fs';
const C = /<<<<<<< [^\n]*\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> [^\n]*\n/g; let left = 0;
function both(a, b) { // the longest common part, with what either side has more
  const n = a.length, m = b.length, T = Array.from({length: n + 1}, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const o = []; let i = 0, j = 0, mine = [], new_ = []; const clash = [], flush = () => { if (mine.length && new_.length) clash.push([mine.join(''), new_.join('')]); o.push(...mine, ...new_); mine = []; new_ = []; };
  while (i < n || j < m) { if (i < n && j < m && a[i] === b[j]) { flush(); o.push(a[i]); i++; j++; } else if (j >= m || i < n && T[i + 1][j] >= T[i][j + 1]) mine.push(a[i++]); else new_.push(b[j++]); } flush(); return [o.join(''), clash];
}
for (const [file, cut, safe] of [['make.sh', /(?<=[ ;])/, w => /^[\w -]+$/.test(w)], ['../PLAN.md', /(?<=\n)/, () => true]]) {
  const f = new URL(file, import.meta.url), s = fs.readFileSync(f, 'utf8'); let n = 0;
  const r = s.replace(C, (all, a, b) => { const [t, clash] = both(a.split(cut), b.split(cut)), bad = clash.filter(c => !c.every(safe)); if (bad.length) { left++; console.log(`${file}: settle this by hand: ${bad[0].map(q => q.slice(0, 160)).join('  <>  ')}`); return all; } n++; return t; });
  fs.writeFileSync(f, r); console.log(`${file}: ${n} place${n === 1 ? '' : 's'} joined`);
}
process.exit(left ? 1 : 0);
