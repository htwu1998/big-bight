// The board for the daily challenge. One small object a day keeps everybody's best three fish and forgets the day after two days.
// A name, a weight and a boat code is all it knows. The code is never sent out: it only says which rows belong to friends.
import { DurableObject } from 'cloudflare:workers';
const DAY = 864e5, SHOW = 20, MOST = 20000;
const code = v => typeof v === 'string' && /^[a-hj-km-np-z2-9]{5}$/.test(v) ? v : '';
const name = v => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff<>]/g, '').trim().slice(0, 16) : '';

const mark = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 57600; };

export async function daily(req, env, day, known) {
  const from = req.headers.get('Origin') || '', h = { 'Access-Control-Allow-Origin': from, 'Vary': 'Origin', 'Cache-Control': 'no-store' }, say = (o, status = 200) => Response.json(o, { status, headers: h });
  if (!known(from, req, env)) return new Response('Not from the game.\n', { status: 403 });
  if (req.method !== 'POST') return say({ no: 'post' }, 405);
  // it is always today somewhere: a day either side of ours is fine, anything else is a wrong clock
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !(Math.abs(Date.parse(day + 'T20:00:00Z') - Date.now()) < 1.6 * DAY)) return say({ no: 'day' }, 404);
  let b; try { const t = await req.text(); if (t.length > 1500) return say({ no: 'big' }, 413); b = JSON.parse(t); } catch { return say({ no: 'json' }, 400); }
  if (!b || typeof b !== 'object' || typeof b.id !== 'string' || !/^[a-z0-9]{16,40}$/.test(b.id)) return say({ no: 'id' }, 400);
  const w = typeof b.w === 'number' && Number.isFinite(b.w) ? Math.min(2000, Math.max(0, Math.round(b.w * 100) / 100)) : 0;
  return say(await env.DAILY.getByName(day).mark({ id: b.id, w, n: name(b.n), c: code(b.c), fr: Array.isArray(b.fr) ? b.fr.slice(0, 8).map(code).filter(Boolean) : [] }));
}

export class Daily extends DurableObject {
  get kv() { return this.ctx.storage.kv; }
  all() { return this.rows ||= new Map([...this.kv.list({ prefix: 'p:' })].map(([k, v]) => [k.slice(2), v])); }
  async mark({ id, w, n, c, fr }) {
    const L = this.all(), had = L.get(id);
    // only a better day counts, but a new name is taken any time
    if (w > 0 && (!had || w > had.w || n !== had.n || c !== had.c) && (had || L.size < MOST)) {
      const r = { n, c, w: Math.max(w, had?.w || 0), t: had && w <= had.w ? had.t : Date.now() }; L.set(id, r); this.kv.put('p:' + id, r);
      if (!had && L.size === 1) await this.ctx.storage.setAlarm(Date.now() + 3 * DAY);
    }
    // what somebody typed as a name goes to friends only. Everyone else gets a number, and the game makes a boat name of it
    const set = new Set(fr), S = [...L].sort((a, b) => b[1].w - a[1].w || a[1].t - b[1].t), at = S.findIndex(r => r[0] === id), out = ([i, r], k) => ({ p: k + 1, w: r.w, ...(i === id ? { me: 1 } : r.c && set.has(r.c) && r.n ? { n: r.n } : { h: mark(i) }) });
    const near = S.map(out);
    return { of: S.length, at: at + 1, top: near.slice(0, SHOW), fr: near.filter((r, k) => r.me || S[k][1].c && set.has(S[k][1].c)).slice(0, SHOW) };
  }
  async alarm() { this.rows = null; await this.ctx.storage.deleteAll(); }
}
