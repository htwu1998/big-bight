// The harbor: which open party boats have a place left, one small object per island. Anybody can ask it for a boat.
// It knows a boat code, a head count and two times. It never learns who is aboard.
import { DurableObject } from 'cloudflare:workers';
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789', CODE = /^[a-hj-km-np-z2-9]{5}$/, PLACE = /^[a-z]{3,14}$/;
const SAIL = 6e5, DOCK = 6e4, QUIET = 1.5e5, HOLD = 1.5e4, MOST = 300;   // too far into the trip to join, too long at the dock, not heard from, promised to somebody who is on the way

export async function harbor(req, env, place, known) {
  const from = req.headers.get('Origin') || '', h = { 'Access-Control-Allow-Origin': from, 'Vary': 'Origin', 'Cache-Control': 'no-store' }, say = (o, status = 200) => Response.json(o, { status, headers: h });
  if (!known(from, req, env)) return new Response('Not from the game.\n', { status: 403 });
  if (req.method !== 'POST') return say({ no: 'post' }, 405);
  if (!PLACE.test(place)) return say({ no: 'place' }, 404);
  let b = {}; try { const t = await req.text(); if (t.length > 300) return say({ no: 'big' }, 413); b = JSON.parse(t || '{}') || {}; } catch { return say({ no: 'json' }, 400); }
  return say(await env.HARBOR.getByName(place).find(Array.isArray(b.not) ? b.not.slice(0, 8).filter(c => typeof c === 'string' && CODE.test(c)) : []));
}

export class Harbor extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.L = new Map(ctx.storage.kv.get('L') || []); }
  // the fullest boat that still has room, so people end up together instead of alone on ten boats. None: the asker opens one
  find(not) {
    const now = Date.now(); this.sweep(now);
    const free = [...this.L].filter(([c, b]) => !not.includes(c) && b.n + b.due.length < b.max && now - b.t < (b.go ? SAIL : DOCK)).sort((a, b) => b[1].go - a[1].go || b[1].n - a[1].n);
    if (free.length) { const [code, b] = free[0]; b.due.push(now); this.keep(); return { code, make: 0, n: b.n }; }
    if (this.L.size >= MOST) return { no: 'full' };
    let code; do code = [...crypto.getRandomValues(new Uint8Array(5))].map(b => ABC[b % 31]).join(''); while (this.L.has(code));
    this.L.set(code, { n: 0, max: 15, go: 0, t: now, at: now, due: [now] }); this.keep(); return { code, make: 1, n: 0 };
  }
  // a boat says how many are aboard and whether it has left
  note(code, n, max, go) {
    const now = Date.now(), b = this.L.get(code); if (!n) this.L.delete(code);
    else { const more = Math.max(0, n - (b?.n || 0)); this.L.set(code, { n, max, go: go ? 1 : 0, t: b ? go && !b.go ? now : b.t : now, at: now, due: (b?.due || []).slice(more) }); }
    this.sweep(now); this.keep();
  }
  sweep(now) { for (const [c, b] of this.L) { b.due = b.due.filter(t => now - t < HOLD); if (now - b.at > QUIET || !b.n && !b.due.length) this.L.delete(c); } }
  keep() { this.L.size ? this.ctx.storage.kv.put('L', [...this.L]) : this.ctx.storage.deleteAll(); }
}
