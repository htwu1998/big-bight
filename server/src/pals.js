// Friends: who is online, where they are, and a tap that calls them over. One small object per player, under the code their own boat keeps.
// It answers only friends: each has the other on the list, because they have been on a boat together or because one asked and the other said yes.
// Anybody else hears nothing. Somebody who asks to be a friend learns only whether that code belongs to a player.
import { DurableObject } from 'cloudflare:workers';
const CODE = /^[a-hj-km-np-z2-9]{5}$/, KEY = /^[a-z0-9]{16,40}$/, WHERE = ['home', 'dock', 'sea', 'casino', 'game', 'off'], KINDS = ['sea', 'casino'];
const FRESH = 7e4, CALL = 3e5, MONTHS = 60 * 864e5, MOST = 24, CALLS = 6, BIG = 1500;   // still online, how long a call waits, forgotten after, most friends, most calls waiting, longest message
const ASKS = 12, ASKING = 30 * 864e5, ADAY = 20;   // most who wait for a yes, how long they wait, how many a player may ask in a day
const text = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff<>]/g, '').trim().slice(0, n) : '';
const look = v => Array.isArray(v) && v.length <= 24 ? v.map(x => Number.isFinite(x) ? Math.min(999, Math.max(-99, x)) : 0) : null;
const code = v => typeof v === 'string' && CODE.test(v) ? v : '';

export async function pals(req, env, known) {
  const from = req.headers.get('Origin') || '', h = { 'Access-Control-Allow-Origin': from, 'Vary': 'Origin', 'Cache-Control': 'no-store' }, say = (o, status = 200) => Response.json(o, { status, headers: h });
  if (!from || !known(from, req, env)) return new Response('Not from the game.\n', { status: 403 });
  if (req.method !== 'POST') return say({ no: 'post' }, 405);
  let q; try { const t = await req.text(); if (t.length > BIG) return say({ no: 'big' }, 413); q = JSON.parse(t); } catch { return say({ no: 'json' }, 400); }
  const me = code(q?.me); if (!me || typeof q.key !== 'string' || !KEY.test(q.key)) return say({ no: 'who' }, 400);
  const at = c => env.PALS.getByName(c), list = Array.isArray(q.fr) ? [...new Set(q.fr.map(code))].filter(c => c && c !== me).slice(0, MOST) : null;
  const now = { nm: text(q.nm, 16), lk: look(q.lk), st: WHERE.includes(q.st) ? q.st : 'home', bt: code(q.bt), pl: /^[a-z]{0,14}$/.test(q.pl) ? q.pl : '', hid: q.hid ? 1 : 0, hr: Number.isInteger(q.hr) && q.hr > 200 && q.hr < 2117 ? q.hr : 0 };
  const nay = Array.isArray(q.nay) ? q.nay.map(code).filter(Boolean).slice(0, 40) : [];
  const r = await at(me).beat(q.key, now, list, nay); if (r.no) return say(r, 403);
  // may I be your friend? 2: you are already on their list. 1: it waits for them, also while they are away. 0: no player has that code. -1: enough for today
  if (q.ask) { const to = code(q.ask); if (!to || !r.list.includes(to)) return say({ no: 'ask' }, 400); return say({ asked: await at(me).may(to) ? await at(to).knock(me, { nm: now.nm, lk: now.lk }) : -1 }); }
  if (q.call) { const to = code(q.call.to), k = KINDS.includes(q.call.k) ? q.call.k : 'sea', bt = code(q.call.bt); if (!to || !bt || !r.list.includes(to)) return say({ no: 'call' }, 400); return say({ called: await at(to).call(me, { nm: now.nm, lk: now.lk, k, bt, pl: now.pl }) }); }
  // only when asked for: looking at eight friends is eight more questions
  const out = { calls: r.calls, asks: r.asks }; if (list) out.fr = Object.fromEntries((await Promise.all(list.map(async c => [c, await at(c).peek(me)]))).filter(([, v]) => v));
  return say(out);
}

export class Pals extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.me = ctx.storage.kv.get('me') || null; this.kept = this.me?.at || 0; }
  async print(key) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('big-bight-pals:' + key)); return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  async beat(key, now, list, nay = []) {
    const fp = await this.print(key), m = this.me; if (m && m.fp !== fp) return { no: 'key' };
    const t = Date.now(), sig = o => JSON.stringify([o?.nm, o?.lk, o?.st, o?.bt, o?.pl, o?.hid, o?.hr, o?.list, o?.asks?.map(a => a.c)]);
    const n = this.me = { fp, ...now, list: list || m?.list || [], at: t, calls: [], did: m?.did };
    // whoever is on the list by now has the answer, and a no is simply forgotten: nobody is told
    n.asks = (m?.asks || []).filter(a => t - a.at < ASKING && !n.list.includes(a.c) && !nay.includes(a.c));
    // written down when something changed, or now and then, not at every sign of life
    if (sig(m) !== sig(n) || m?.calls?.length || t - this.kept > 6e5) this.keep();
    return { calls: (m?.calls || []).filter(c => t - c.at < CALL && n.list.includes(c.c)), list: n.list, asks: n.asks };
  }
  peek(who) {
    const m = this.me; if (!m || !m.list.includes(who)) return null;
    const on = !m.hid && m.st !== 'off' && Date.now() - m.at < FRESH; return { on: on ? 1 : 0, nm: m.nm, lk: m.lk, ...(m.hr ? { hr: m.hr } : {}), ...(on ? { st: m.st, bt: m.bt, pl: m.pl } : m.hid ? {} : { at: m.at }) };
  }
  // 1: it is waiting for them. 0: they are not online, or do not know you
  call(who, c) { const m = this.me; if (!m || m.hid || !m.list.includes(who) || m.st === 'off' || Date.now() - m.at > FRESH) return 0; m.calls = [...m.calls.filter(x => x.c !== who), { ...c, c: who, at: Date.now() }].slice(-CALLS); this.keep(); return 1; }
  // the same code twice counts once
  may(to) { const m = this.me, d = Math.floor(Date.now() / 864e5), o = m.did?.d === d ? m.did : { d, c: [] }; if (o.c.includes(to)) return true; if (o.c.length >= ADAY) return false; m.did = { d, c: [...o.c, to] }; this.keep(); return true; }
  knock(who, a) { const m = this.me; if (!m) return 0; if (m.list.includes(who)) return 2; m.asks = [...(m.asks || []).filter(x => x.c !== who), { ...a, c: who, at: Date.now() }].slice(-ASKS); this.keep(); return 1; }
  keep() { this.kept = Date.now(); this.ctx.storage.kv.put('me', this.me); this.ctx.storage.setAlarm(this.kept + MONTHS); }
  async alarm() { if (Date.now() - (this.me?.at || 0) < MONTHS - 864e5) return this.ctx.storage.setAlarm(Date.now() + MONTHS); this.me = null; await this.ctx.storage.deleteAll(); }
}
