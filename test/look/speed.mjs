// How long one picture takes on a machine with a real graphics chip, scene by scene. Says nothing on a computer without one (it prints which chip it found).
//   node test/look/speed.mjs [844x390] [dpr] [first]        CHROME=, PW= and DIR= as for the other tools
// Each number is one picture drawn and waited for (gl.finish), the middle of 60 and the slowest of twenty. 16.7 ms is a whole frame at 60 a second, and the game's own thinking comes on top
import {game, aboard, still, size} from './lib.mjs';
const [wh = '844x390', dpr = '3', only = ''] = process.argv.slice(2), [w, h] = size(wh), {p, end} = await game({w, h, dpr: +dpr, gpu: 1});
const one = name => p.evaluate(async name => {
  const c = TC.on ? MG.cam : cam, gl = R3.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), px = new Uint8Array(4), I = R3.info, T = [], C = [];
  const t0 = performance.now(), late = s => performance.now() - t0 > s * 1000; for (let i = 0; i < 260 && !late(12); i++) { paint(c); await new Promise(r => setTimeout(r, 15)); if (i > 8 && !LGT.busy && !LGT.q.length && !LGT.looking) break; }
  for (let i = 0; i < 70 && !(i > 12 && late(30)); i++) { const a = performance.now(); paint(c); C.push(performance.now() - a); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.finish(); T.push(performance.now() - a); if (i % 10 === 0) await new Promise(r => setTimeout(r, 0)); }
  const s = a => a.slice(10).sort((x, y) => x - y), t = s(T), k = s(C); I.autoReset = false; I.reset(); paint(c); const d = I.render.calls, n = Math.round(I.render.triangles / 1000); I.autoReset = true;
  return `${name.padEnd(28)} ${t[t.length >> 1].toFixed(1)} ms, slowest 5% ${t[Math.floor(t.length * .95)].toFixed(1)} ms, of it script ${k[k.length >> 1].toFixed(1)} ms   ${d} draws, ${n}k triangles, ${R3.domElement.width}x${R3.domElement.height}   ${name.startsWith('skiff, Catalina, 10') ? gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : ''}`;
}, name);
for (const [b, l, hr] of [['skiff', 'catalina', 10], ['skiff', 'catalina', 23], ['yacht', 'catalina', 18], ['party', 'clemente', 10], ['skiff', 'tahoe', 9]]) {
  await aboard(p, b, l, hr); await still(p); console.log(await one(`${b}, ${l[0].toUpperCase() + l.slice(1)}, ${hr}:00`)); await p.evaluate(() => { window.requestAnimationFrame = window.__raf; S.trip = null; openMapNow(); }); if (only) break;
}
if (!only) { await p.evaluate(async () => { S.fl = {own: HULLS.slice(), use: 'skiff'}; S.boat = 'skiff'; tunaIn(); requestAnimationFrame(loop); await new Promise(r => setTimeout(r, 6000)); CO.now = null; MG.wait = 0; }); await still(p); console.log(await one('tuna chase')); }
await end();
