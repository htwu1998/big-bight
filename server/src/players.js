// Accounts. A username the player picks, and a UID made here. Together they sign in, so the UID is as private as a password.
// There is no email. One small object per username keeps the save and a fingerprint of the UID, never the UID itself.
import { DurableObject } from 'cloudflare:workers';

const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', BIG = 3e5, HOUR = 36e5;      // no I, L, O, 0 or 1. Largest save, one hour
const NEW_PER_HOUR = 60, WRONG_PER_HOUR = 30;                              // new accounts from one network, wrong UIDs for one name
const TAKEN = new Set(['admin', 'administrator', 'moderator', 'support', 'system', 'official', 'bigbight', 'big-bight', '开竿', '官方', '客服', '管理员', 'you', '你']);

export const cleanName = v => String(v ?? '').normalize('NFKC').replace(/[\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, '').trim();
export const nameOk = n => /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_.-]*$/u.test(n) && [...n].length >= 2 && [...n].length <= 16;
const keyOf = n => n.toLowerCase();
const uidIn = v => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const newUid = () => { const b = []; while (b.length < 12) for (const x of crypto.getRandomValues(new Uint8Array(16))) if (x < 248 && b.length < 12) b.push(ABC[x % 31]); return b.join('').replace(/(.{4})(?=.)/g, '$1-'); };
const print = async (uid, name) => { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`big-bight:${keyOf(name)}:${uidIn(uid)}`)); return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join(''); };
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

export async function players(req, env, what, known) {
  const from = req.headers.get('Origin') || '', h = { 'Access-Control-Allow-Origin': from, 'Vary': 'Origin', 'Cache-Control': 'no-store' }, say = (o, status = 200) => Response.json(o, { status, headers: h });
  if (!from || !known(from, req, env)) return new Response('Not from the game.\n', { status: 403 });
  if (req.method !== 'POST' || !['new', 'in', 'save', 'uid', 'gone'].includes(what)) return say({ no: 'what' }, 405);
  if (+(req.headers.get('Content-Length') || 0) > BIG) return say({ no: 'big' }, 413);
  let q; try { const t = await req.text(); if (t.length > BIG) return say({ no: 'big' }, 413); q = JSON.parse(t); } catch { return say({ no: 'what' }, 400); }
  const name = cleanName(q?.name); if (!nameOk(name)) return say({ no: 'name' }, 400);
  const him = env.PLAYER.getByName('u:' + keyOf(name));
  if (what === 'new') {
    if (TAKEN.has(keyOf(name))) return say({ no: 'taken' }, 409);
    const ip = (req.headers.get('CF-Connecting-IP') || 'here').split(':').slice(0, 4).join(':');      // one home, for the long kind of address
    if (!await env.PLAYER.getByName('ip:' + ip).knock(NEW_PER_HOUR)) return say({ no: 'slow' }, 429);
    const r = await him.create(name); return say(r, r.no ? 409 : 200);
  }
  const r = await him.act(what, String(q.uid ?? ''), { rev: q.rev, dev: String(q.dev || '').replace(/[^a-z0-9]/g, '').slice(0, 12), save: typeof q.save === 'object' && q.save ? JSON.stringify(q.save) : '' });
  // the save goes back as it came, without taking it apart again
  if (r.save !== undefined) { const { save, ...o } = r, head = JSON.stringify(o); return new Response(head.slice(0, -1) + `,"save":${save || 'null'}}`, { status: r.no ? 409 : 200, headers: { ...h, 'Content-Type': 'application/json' } }); }
  return say(r, r.no ? { who: 403, slow: 429, big: 413 }[r.no] || 400 : 200);
}

export class Player extends DurableObject {
  get kv() { return this.ctx.storage.kv; }
  // how often something has happened in the last hour. Used for one network's new accounts, then forgotten
  async knock(most) { const n = (this.kv.get('n') || 0) + 1; if (n === 1) await this.ctx.storage.setAlarm(Date.now() + HOUR); if (n > most) return false; this.kv.put('n', n); return true; }
  async alarm() { if (this.kv.get('me')) this.kv.delete('bad'); else await this.ctx.storage.deleteAll(); }
  async create(name) {
    if (this.kv.get('me')) return { no: 'taken' };
    const uid = newUid(), fp = await print(uid, name); if (this.kv.get('me')) return { no: 'taken' };
    this.kv.put('me', { name, fp, rev: 0, since: Date.now(), at: 0 }); return { name, uid, rev: 0 };
  }
  async act(what, uid, q) {
    const me = this.kv.get('me'), fp = await print(uid, me?.name || 'nobody');
    // the same answer for a wrong name and a wrong UID, so nobody can go looking for names here
    if (!me || !same(fp, me.fp)) { if (me) { const n = (this.kv.get('bad') || 0) + 1; if (n === 1) await this.ctx.storage.setAlarm(Date.now() + HOUR); if (n > WRONG_PER_HOUR) return { no: 'slow' }; this.kv.put('bad', n); } return { no: 'who' }; }
    if (what === 'in') return { name: me.name, rev: me.rev, at: me.at, by: me.by, save: me.rev ? this.kv.get('save') : '' };
    if (what === 'uid') { const u = newUid(); this.kv.put('me', { ...me, fp: await print(u, me.name) }); return { name: me.name, uid: u }; }
    if (what === 'gone') { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); return { ok: 1 }; }
    if (!/^\{.*"v":1[,}]/.test(q.save)) return { no: 'what' };
    // someone saved from another device since this one last looked: hand that back and let the player choose
    if (q.rev !== me.rev) return { no: 'newer', name: me.name, rev: me.rev, at: me.at, by: me.by, save: this.kv.get('save') };
    const now = Date.now(); if (me.rev && Math.floor(now / 864e5) !== Math.floor(me.at / 864e5)) this.kv.put('yesterday', this.kv.get('save'));
    this.kv.put('save', q.save); this.kv.put('me', { ...me, rev: me.rev + 1, at: now, by: q.dev }); return { rev: me.rev + 1, at: now };
  }
}
