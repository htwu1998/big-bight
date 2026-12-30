// Which parts of test/play.mjs can your change touch? Prints their names, so that only those are played.
//   node test/pick.mjs                 what you changed since main, committed or not
//   node test/pick.mjs <commit>        what changed since that commit
//   node test/pick.mjs --why           the same, with the reason for each part
//   node test/pick.mjs --github        for .github/workflows/checks.yml
//   node test/pick.mjs --table folder  puts the parts played with COVER=folder into test/covers.json (for a new part, or when files were moved)
// Rick, Dec 28: checks of everything on every push cost far too much. A change is checked where it can do harm, nowhere else.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..'), TABLE = path.join(here, 'covers.json');
const MAX = 6;                                   // never more parts than this for one change
const CORE = ['title', 'landing', 'move'];       // for code that everything runs: the start, one whole fish, moving about
const EVERYWHERE = 15;                           // a function that more parts than this run says nothing about where to look
const git = (...a) => execFileSync('git', a, {cwd: root, encoding: 'utf8', maxBuffer: 1 << 28});
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

// the parts, with the lines they fill in play.mjs
export function parts(src = read('test/play.mjs')) {
  const L = src.split('\n'), at = []; let from = 0;
  L.forEach((l, i) => { if (/^\s*if \(want\('|^\/\/ ─────────/.test(l)) from = i; const m = [...l.matchAll(/await part\('([a-z]+)'/g)]; for (const q of m) at.push({k: q[1], a: from > (at.at(-1)?.i ?? -1) ? from : i, i}); });
  // the short games stand as one line each in a list and are played by the same few lines below it
  const q = L.findIndex(l => l.startsWith('const QUICK = {')); if (q >= 0) for (const [, k] of L.slice(q, q + 4).join(' ').matchAll(/[{,\s]([a-z]+): (?:\(\) =>|async|')/g)) at.push({k, a: k === 'num' ? q : 1e9, i: k === 'num' ? q : 1e9, b: 0}); for (const p of at) if (q >= 0 && p.i > q && p.a <= q) p.a = p.i; at.sort((x, y) => x.i - y.i);
  at.forEach((p, n) => { let e = at[n + 1]?.a < 1e9 ? at[n + 1].a : L.findIndex(l => l.startsWith('const bad = results')); p.b = e - 1; }); return at;
}

// names a line gives a meaning to: function x(, const x=, x=function, x=(a)=>, x=a=>
const NAMES = /\bfunction\s+([\w$]+)|(?:^|[^\w$.])([\w$]+(?:\.[\w$]+)*)\s*=\s*(?:async\s*)?(?:function\b|\([^()]*\)\s*=>|[\w$]+\s*=>)/g;
const named = t => [...t.matchAll(NAMES)].map(m => m[1] || m[2]);

export function choose(changes, T = JSON.parse(fs.readFileSync(TABLE, 'utf8')), P = parts()) {
  const score = new Map(), why = new Map(), known = new Set(P.map(p => p.k)); let core = '';
  const add = (k, n, r) => { if (!known.has(k)) return; score.set(k, (score.get(k) || 0) + n); if (!why.has(k)) why.set(k, r); };
  const every = Object.create(null); /* a word like toString is no name of ours */ for (const [f, F] of Object.entries(T.files)) for (const [n, v] of Object.entries(F)) (every[n] ??= new Set()).add(f);
  const partsOf = (f, n) => (T.files[f]?.[n] || []).map(i => T.parts[i]);
  for (const c of changes) {
    const f = c.file;
    // what is built, written about or only looked at needs no playing. The server has its own checks
    if (/^(index\.html|version\.json|files\.json|casino\/|pov\/news\/|server\/|\.claude\/|\.github\/|test\/look\/|test\/out\/|test\/covers\.json|test\/pick\.mjs|.*\.(md|test\.mjs|py)$)/.test(f)) continue;
    if (f === 'test/play.mjs') { for (const n of c.lines) { const p = P.find(p => n >= p.a + 1 && n <= p.b + 1); if (p) add(p.k, 50, 'its check changed'); else core ||= 'test/play.mjs, the part all checks share'; } continue; }
    const m = /^src\/game\/(?:look\/)?([\w-]+)\.js$/.exec(f);
    if (!m) { if (/^(voice)\//.test(f)) add('sound', 5, f); else if (/^(people)\//.test(f)) add('people', 5, f); else if (/^fish\//.test(f)) add('sealife', 5, f); else core ||= f; continue; }
    const key = m[1], F = T.files[key]; let hit = 0;
    for (const n of new Set(c.text.flatMap(named))) { const L = partsOf(key, n); if (!L.length) continue; if (L.length > EVERYWHERE) { core ||= `${key}: ${n}`; continue; } hit = 1; for (const k of L) add(k, 10 / L.length, `${key}: ${n}`); }
    if (hit) continue;
    if (F) { // the line names nothing we know, or only what everything runs: go by the rest of the file
      let some = 0; for (const [n, L] of Object.entries(F)) if (L.length <= EVERYWHERE) { some = 1; for (const i of L) add(T.parts[i], 1 / L.length / Object.keys(F).length, key); } if (!some) core ||= key; continue; /* a file whose every function runs everywhere is common code */
    }
    // a new file: where the functions it calls are at home
    const S = new Map(); for (const w of new Set(c.text.join('\n').match(/[A-Za-z_$][\w$]*/g) || [])) for (const g of every[w] || []) { const L = partsOf(g, w); if (L.length && L.length <= EVERYWHERE) for (const k of L) S.set(k, (S.get(k) || 0) + 1 / L.length); }
    const best = [...S].sort((a, b) => b[1] - a[1]).slice(0, 3); for (const [k, n] of best) add(k, n, `${key} is new and calls what this part plays`); if (!best.length) core ||= key;
  }
  let L = [...score].sort((a, b) => b[1] - a[1]).map(e => e[0]);
  // a change that spreads thin over many parts is one of common code: the best few stand for the rest
  const top = score.get(L[0]) || 0; L = L.filter(k => score.get(k) >= top * .12 || why.get(k) === 'its check changed');
  if (core) { const room = Math.max(MAX - CORE.length, 0); L = [...new Set([...L.slice(0, room), ...CORE])]; for (const k of CORE) if (!why.has(k)) why.set(k, core + ' (everything runs it)'); }
  return L.slice(0, MAX).map(k => [k, why.get(k)]);
}

export function changed(base) {
  const out = new Map(), get = f => out.get(f) || out.set(f, {file: f, lines: [], text: []}).get(f); let f = '', n = 0;
  const skip = [':(exclude)index.html', ':(exclude)casino', ':(exclude)files.json'];
  for (const l of git('-c', 'core.quotepath=off', 'diff', '--no-color', '--no-renames', '-U0', base, '--', '.', ...skip).split('\n')) {
    if (l.startsWith('diff --git ')) { f = l.slice(l.lastIndexOf(' b/') + 3); get(f); }
    else if (l.startsWith('@@')) { const m = /\+(\d+)(?:,(\d+))?/.exec(l); n = +m[1]; if (m[2] === '0') get(f).lines.push(n); }
    else if (l.startsWith('+') && !l.startsWith('+++ ')) { get(f).lines.push(n++); get(f).text.push(l.slice(1)); }
    else if (l.startsWith('-') && !l.startsWith('--- ')) get(f).text.push(l.slice(1));
  }
  for (const g of git('-c', 'core.quotepath=off', 'ls-files', '-o', '--exclude-standard', 'src', 'test').split('\n').filter(Boolean)) { const t = read(g).split('\n'); Object.assign(get(g), {lines: t.map((_, i) => i + 1), text: t}); }
  return [...out.values()];
}

function table(dir) {
  const old = fs.existsSync(TABLE) ? JSON.parse(fs.readFileSync(TABLE, 'utf8')) : {parts: [], files: {}}, files = {}, src = new Map(fs.readdirSync(path.join(root, 'src/game')).filter(f => f.endsWith('.js')).map(f => [f.slice(0, -3), read('src/game/' + f)]));
  const now = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)), names = [...new Set([...now, ...old.parts])].filter(k => parts().some(p => p.k === k)).sort(), at = new Map();
  // parts recorded now take the place of what was known of them, the others stay as they were
  for (const [f, F] of Object.entries(old.files)) if (src.has(f)) for (const [n, L] of Object.entries(F)) for (const i of L) { const k = old.parts[i]; if (!now.includes(k) && names.includes(k)) ((files[f] ??= {})[n] ??= new Set()).add(names.indexOf(k)); }
  now.filter(k => names.includes(k)).forEach(k => { const i = names.indexOf(k); for (const [n, L] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, k + '.json'), 'utf8')))) for (const t of L) {
    const id = n + '\0' + t; if (!at.has(id)) at.set(id, [...src].filter(([, s]) => s.includes(t)).map(e => e[0]));
    // the same words in two files say nothing
    const w = at.get(id); if (w.length !== 1) continue; const F = files[w[0]] ??= {}; (F[n] ??= new Set()).add(i); } });
  const o = Object.keys(files).sort().map(f => ' ' + JSON.stringify(f) + ':' + JSON.stringify(Object.fromEntries(Object.entries(files[f]).sort().map(([n, s]) => [n, [...s].sort((a, b) => a - b)]))));
  fs.writeFileSync(TABLE, `{"parts":${JSON.stringify(names)},\n"files":{\n${o.join(',\n')}\n}}\n`); console.log(`${names.length} parts, ${o.length} files, ${(fs.statSync(TABLE).size / 1024) | 0} KB`);
}

// on GitHub: what to play in which engine, and whether the boat server changed. It is held against the newest version before this one whose checks were green,
// so a push of a commit that has passed on its branch plays nothing again, and nothing that was cut short is forgotten
function github() {
  const all = parts().map(p => p.k), ask = (process.env.PARTS || '').trim().split(/\s+/).filter(Boolean); let L, server = 1, base = '';
  if (ask.length) L = ask[0] === 'all' ? all : ask.filter(k => all.includes(k));
  else {
    let green = []; try { green = JSON.parse(execFileSync('gh', ['api', `repos/${process.env.GITHUB_REPOSITORY}/actions/workflows/checks.yml/runs?status=success&per_page=100`], {encoding: 'utf8', maxBuffer: 1 << 28})).workflow_runs.map(r => r.head_sha); } catch (e) { console.log('no list of earlier runs: ' + e.message); }
    base = git('rev-list', '-n', '400', 'HEAD').split('\n').find(c => green.includes(c)); if (!base) { const m = git('merge-base', 'HEAD', 'origin/main').trim(); base = m === git('rev-parse', 'HEAD').trim() ? 'HEAD~1' : m; }
    const c = changed(base), P = choose(c); L = P.map(e => e[0]); server = +c.some(q => q.file.startsWith('server/'));
    const t = `Compared with ${base.slice(0, 7)}: ${c.length} files.\n\n${P.length ? '| Part | Why |\n|---|---|\n' + P.map(e => `| ${e[0]} | ${e[1].replace(/\|/g, '/')} |`).join('\n') : 'Nothing that has to be played.'}\n`; console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t);
  }
  // never played on GitHub, by the owner's word (Dec 28): the slot machines. The casino part is played by hand, not in the pipelines; the rules for the machines still run in the node checks
  const OUT = ['casino'];
  const cut = L.filter(k => OUT.includes(k)); L = L.filter(k => !OUT.includes(k));
  if (cut.length) console.log('Not played on GitHub: ' + cut.join(', '));
  // one job for each engine; everything at once is cut into three, which run side by side
  const n = L.length > 12 ? 3 : L.length ? 1 : 0, J = []; for (const [engine, name] of [['chromium', 'Chrome'], ['webkit', 'Safari\u2019s engine']]) for (let i = 0; i < n; i++) J.push({engine, name: name + (n > 1 ? `, ${i + 1} of ${n}` : ''), run: L.filter((_, j) => j * n / L.length >= i && j * n / L.length < i + 1).join(' ')});
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `jobs=${JSON.stringify(J)}\nserver=${server}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), i = a.indexOf('--table');
  if (i >= 0) table(a[i + 1]);
  else if (a.includes('--github')) github();
  else { const base = a.find(x => !x.startsWith('-')) || git('merge-base', 'HEAD', 'origin/main').trim(), L = choose(changed(base)); if (a.includes('--why')) for (const [k, w] of L) console.log(k.padEnd(10), w); else console.log(L.map(e => e[0]).join(' ')); }
}
