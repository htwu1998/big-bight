// What a picture costs: the heaviest shapes, for the picture and for the shadows, as made and as drawn.
//   node test/look/heavy.mjs [boat] [place] [hour] [how many]
import {game, aboard, still} from './lib.mjs';
const [bt = 'skiff', pl = 'catalina', hr = '10', top = '24'] = process.argv.slice(2), {p, end} = await game({dpr: 3}); await aboard(p, bt, pl, +hr); await still(p);
const R = await p.evaluate(async top => {
  G.yaw = G.pit = 0; for (let i = 0; i < 4; i++) draw3(.03); for (let i = 0; i < 220; i++) { paint(cam); await new Promise(r => setTimeout(r, 25)); if (i > 6 && !LGT.busy && !LGT.q.length && !LGT.looking) break; }
  const run = on => { LGT.on = on; const M = new Map(), rb = R3.renderBufferDirect; R3.renderBufferDirect = (c, s, g, m, o, gr) => { const sh = m.isMeshDepthMaterial || c !== cam && c.isOrthographicCamera, k = (gr ? gr.count : g.index ? Math.min(g.index.count, g.drawRange.count) : g.attributes.position?.count || 0) / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1), q = M.get(o) || [0, 0]; q[sh ? 1 : 0] += k; M.set(o, q); rb.call(R3, c, s, g, m, o, gr); }; paint(cam); R3.renderBufferDirect = rb; LGT.on = true; return M; };
  const A = run(false), B = run(true), nm = o => { let a = o, s = ''; while (a && a !== scene) { if (a.name) s = a.name + '/' + s; a = a.parent; } return (s || o.type).slice(-50) + ' ' + (o.material.name || o.material.color?.getHexString?.() || o.material.type) + (o.isInstancedMesh ? ' x' + o.count : ''); }, K = v => Math.round(v);
  const L = [...B].map(([o, v]) => [nm(o), v, A.get(o) || [0, 0], o.geometry.boundingSphere?.radius?.toFixed(1)]).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]), S = [0, 0, 0, 0]; for (const l of L) { S[0] += l[2][0]; S[1] += l[2][1]; S[2] += l[1][0]; S[3] += l[1][1]; }
  return [`${B.size} things drawn. Picture ${K(S[0])} > ${K(S[2])} triangles, shadows ${K(S[1])} > ${K(S[3])}`, ...L.slice(0, top).map(l => `${K(l[1][0])} + ${K(l[1][1])}  (made of ${K(l[2][0])} + ${K(l[2][1])})  radius ${l[3]}  ${l[0]}`)];
}, +top); console.log(R.join('\n')); await end();
