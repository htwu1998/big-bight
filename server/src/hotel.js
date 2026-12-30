// Who has which room in the hotel. One small object for the house: every player gets one room, nobody gets a room somebody else has (Rick, Dec 29).
// A room is given, not bought, and it stays with its player. It keeps the player's own code, a fingerprint of their key and the day they last came by.
// Everybody may see WHICH rooms are taken. Whose they are is not told here: friends hear that from each other (pals.js, hr).
import { DurableObject } from 'cloudflare:workers';
const CODE = /^[a-hj-km-np-z2-9]{5}$/, KEY = /^[a-z0-9]{16,40}$/, HOUSES = ['mdr'], PER = 16, FLOORS = 20, IDLE = 90 * 864e5, DAY = 864e5, NEW_PER_HOUR = 40;
const roomNo = i => (2 + Math.floor(i / PER)) * 100 + 1 + i % PER, ALL = Array.from({ length: PER * FLOORS }, (_, i) => roomNo(i));

export async function hotel(req, env, house, known) {
  const from = req.headers.get('Origin') || '', h = { 'Access-Control-Allow-Origin': from, 'Vary': 'Origin', 'Cache-Control': 'no-store' }, say = (o, status = 200) => Response.json(o, { status, headers: h });
  if (!from || !known(from, req, env)) return new Response('Not from the game.\n', { status: 403 });
  if (req.method !== 'POST') return say({ no: 'post' }, 405);
  if (!HOUSES.includes(house)) return say({ no: 'house' }, 404);
  let q; try { const t = await req.text(); if (t.length > 300) return say({ no: 'big' }, 413); q = JSON.parse(t); } catch { return say({ no: 'json' }, 400); }
  if (typeof q?.me !== 'string' || !CODE.test(q.me) || typeof q.key !== 'string' || !KEY.test(q.key)) return say({ no: 'who' }, 400);
  const at = env.HOTEL.getByName(house); let r = await at.stay(q.me, q.key, +q.want || 0, false);
  if (r.no === 'new') {
    // one network cannot fill the house
    const ip = (req.headers.get('CF-Connecting-IP') || 'here').split(':').slice(0, 4).join(':');
    if (!await env.PLAYER.getByName('hotel:' + ip).knock(NEW_PER_HOUR)) return say({ no: 'slow' }, 429);
    r = await at.stay(q.me, q.key, +q.want || 0, true);
  }
  return say(r, r.no ? { key: 403, full: 409 }[r.no] || 400 : 200);
}

export class Hotel extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.R = new Map([...ctx.storage.kv.list({ prefix: 'r:' })].map(([k, v]) => [+k.slice(2), v])); }
  async print(key) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('big-bight-hotel:' + key)); return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  put(no, v) { this.R.set(no, v); this.ctx.storage.kv.put('r:' + no, v); }
  async stay(c, key, want, may) {
    const fp = await this.print(key), t = Date.now(), mine = [...this.R].find(([, v]) => v.c === c);   // from here on nothing waits, so two who ask at once cannot get the same room
    if (mine && mine[1].fp !== fp) return { no: 'key' };
    if (!mine && !may) return { no: 'new' };
    let room = mine?.[0];
    if (mine) { if (t - mine[1].at > DAY) this.put(room, { ...mine[1], at: t }); }
    else { room = this.pick(want, t); if (!room) return { no: 'full' }; this.put(room, { c, fp, at: t }); }
    return { room, taken: [...this.R.keys()].sort((a, b) => a - b) };
  }
  // the number that is on their door already, when it is free. Else the first free one from the bottom up. Only a full house gives away a room nobody has come back to for months
  pick(want, t) {
    if (ALL.includes(want) && !this.R.has(want)) return want;
    const free = ALL.find(n => !this.R.has(n)); if (free) return free;
    const old = [...this.R].sort((a, b) => a[1].at - b[1].at)[0]; return t - old[1].at > IDLE ? old[0] : 0;
  }
}
