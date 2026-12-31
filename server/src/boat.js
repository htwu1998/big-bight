// The boat server. Each boat code is one small object that passes along who is aboard, where they stand and what they caught.
// Every phone runs its own fish. Nothing is kept after a boat goes home.
// It also carries a saved game from one device or address to another (Bag), and keeps accounts (players.js).
import { DurableObject } from 'cloudflare:workers';
import { players } from './players.js';
export { Player } from './players.js';
import { daily } from './daily.js';
export { Daily } from './daily.js';
import { harbor } from './harbor.js';
export { Harbor } from './harbor.js';
import { pals } from './pals.js';
export { Pals } from './pals.js';
import { hotel } from './hotel.js';
export { Hotel } from './hotel.js';

const CODE = /^[a-hj-km-np-z2-9]{5}$/;                        // no i, l, o, 0 or 1: they are easy to misread
const AWAY = 5e3, HAND = 9e4, GONE = 6e5, QUIET = 35e3;        // shown as away, captain passed on, seat given up, no sign of life
const SEATS = 15, BIG = 6000, FAST = 25, HEAP = 400;          // most seats, longest message, messages a second, and how many may come at once: a phone that had no signal for a quarter of a minute sends all it had waiting in one go, and was thrown off the boat for it (Rick, Dec 29)
// why a boat closes a line. The game turns these into words
const NOBOAT = 4404, TAKEN = 4409, FULL = 4429, ELSEWHERE = 4410, RUDE = 4400, KICKED = 4403;

// say why, then close. The words arrive at once, while closing a line can take seconds
const known = (from, req, env) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from) || from === new URL(req.url).origin || (env.SITES || '').split(/\s+/).includes(from);
const hangUp = (ws, no) => { try { ws.send(JSON.stringify({ no })); ws.close(no, 'no'); } catch { } };

export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname;
    if (p === '/' || p === '/boats') return new Response('The Big Bight boat server is running.\n');
    if (p.startsWith('/daily/')) return daily(req, env, p.slice(7), known);
    if (p.startsWith('/harbor/')) return harbor(req, env, p.slice(8), known);
    if (p.startsWith('/hotel/')) return hotel(req, env, p.slice(7), known);
    if (p === '/pals') return pals(req, env, known);
    if (p.startsWith('/me/')) return players(req, env, p.slice(4), known);
    if (p === '/bag' || p.startsWith('/bag/')) return bags(req, env, p);
    const code = p.match(/^\/boat\/([a-z0-9]+)$/)?.[1];
    if (!code || !CODE.test(code)) return new Response('No such page.\n', { status: 404 });
    if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response('This address is for the game.\n', { status: 426 });
    const from = req.headers.get('Origin') || '';
    if (!known(from, req, env)) return new Response('Not from the game.\n', { status: 403 });
    return env.BOAT.getByName(code).fetch(req);
  }
};

// ── what a player may say. Anything else is dropped ──
const fin = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : null;
const text = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff<>]/g, '').trim().slice(0, n) : null;
// a fish somebody caught: its kind, its weight, how many so far — and how fat this one is (cf, 0.92 to 1.08), when the game that caught it says so.
// A game too old to know the word leaves it out, and the others simply show the fish as it usually comes
const fish = v => { if (!v || typeof v !== 'object' || !/^[a-z0-9]{2,24}$/i.test(v.k)) return null; const cf = fin(v.cf, .92, 1.08), o = { k: v.k, w: fin(v.w, 0, 3000), n: fin(v.n, 0, 1e6) ?? 0 }; if (cf !== null) o.cf = cf; return o; };
const list = (v, n, a, b) => Array.isArray(v) && v.length <= n ? v.map(x => fin(x, a, b) ?? 0) : null;
const SAY = {
  v: v => fin(v, 0, 99), bt: (v, c) => v === c ? c : null, nm: v => text(v, 16), st: v => fin(v, 0, 40), md: v => fin(v, 0, 9),
  y: v => fin(v, -7, 7), a: v => fin(v, -7, 7), r: v => fin(v, 0, 3000), n: v => fin(v, 0, 1e6),
  ct: fish, bg: fish, sh: v => list(v, 2, 0, 9e15), lk: v => list(v, 24, -99, 999),
  // how fat the fish I am fighting now is (for the friend with the net), and the same ×1000 for each of my fish on the deck (fc) and in the box (xc), in the order of fd and fx
  cf: v => fin(v, .92, 1.08), fc: v => list(v, 16, 0, 2000), xc: v => list(v, 80, 0, 2000),
  cr: v => list(v, 50, -1, 9e15), rq: v => list(v, 3, -1, 9e15),   // a party boat captain's route, and a guest asking for something
  // where you are when you are not at the rail, and what your hands are doing: [0 aboard, 1 on the dock, 2 walking about the boat; x, y, z, heading, what you do]
  lv: v => list(v, 6, -999, 999), gx: v => list(v, 2, 0, 9e15),                                   // gx: a wave, a cheer: [which, when]
  tx: v => v && typeof v === 'object' ? { t: text(v.t, 60), n: fin(v.n, 0, 9e15) } : null,        // words over your head, for a boat of friends only
  rh: v => list(v, 6, -99, 9999),                                                                 // your rod in a holder at the rail: [place, fish on, line out, side, rod, reel]
  en: v => fin(v, 0, 100),                                                                        // how much strength is left
  // fish on the deck and the box everybody shares: fd = [number, kind, weight ×10, 2 in my hands, x ×20, z ×20] for each of mine still on the planks, fx = [kind, weight ×10] for each in the box,
  // fp = what I do with somebody else's: [whose, number, 1 carrying 2 in the box 3 put down, x ×20, z ×20], ca = what I carry: [kind, weight ×10, how fat it is ×1000], wp = how often I hosed the deck clean
  fd: v => list(v, 96, -9999, 99999), fx: v => list(v, 160, -1, 99999), fp: v => list(v, 30, -9999, 99999), ca: v => list(v, 3, -1, 99999), wp: v => fin(v, 0, 1e6),
  // helping each other with the net: nw = my fish is close [which fight, kind, weight ×10, 1 coming up 2 in reach 3 landed, who helps], nh = I have the net for somebody [whose, which fight, 1 ready 2 now]
  nw: v => list(v, 5, -1, 99999), nh: v => list(v, 3, 0, 99999),
  // hd = [look up or down ×100, 1 torch + 2 water running + 4 reloading, who the gun points at, who gets wet, whose eyes the torch is in], ld = the ride out on the captain's phone: [which, shot, what turns up]
  // ar = how friends come out to a boat that is already fishing: [1 by boat, 2 by helicopter and parachute; seconds she has been out], av = your own way there: [how, seconds on the way]
  ar: v => list(v, 2, 0, 1e6), av: v => list(v, 2, 0, 60),
  pk: v => fin(v, 0, 200),                                                                        // how many cells of the hold your backpack fills: the captain's hold makes room
  pt: v => list(v, 4, -9999, 9e15),                                                               // what I point at: [x ×20, y ×20, z ×20 in the measure of the place we are in, which time]
  is: v => list(v, 24, -9999, 9e15),                                                              // fish I took off the ice that were somebody else's, six numbers each: [whose, kind, weight ×10, x ×50, z ×50, when]
  // io = my cooler on the ice [x ×20, z ×20, heading ×50, open, on the sled, which size], bq = my fish on the grill there, up to three times [place, kind + 1, weight ×10, one side ×50, the other ×50, which is down], bw = a bear or wolves I drove off [which visit, how many ms into it]
  io: v => list(v, 6, -9999, 9999), bq: v => list(v, 18, 0, 999), bw: v => list(v, 2, 0, 1e6),
  // vc = the snow car, from whoever drove it last [when, x ×20, z ×20, heading ×100, speed ×10, steering ×100, tires 1 + paint ×2, how often the horn blew, my seat, sideways ×10]
  vc: v => list(v, 10, -9999, 9e15),
  // sm = the snowmobiles that were moved, four at most [which, when, x ×20, z ×20, heading ×100, speed ×10, steering ×100, sideways ×10 …]
  sm: v => list(v, 32, -9999, 9e15),
  bl: v => list(v, 2, 0, 1e9),                                                                    // the blinds of the Avalon's card room: [down, how often they were turned]
  hl: v => list(v, 4, 0, 1e9),                                                                    // the hatch on the foredeck: [open, how often it was turned], then the curtains of the cabin: [drawn + 2 * cloth, how often]
  // what everybody aboard hears and sees alike: dr = the radio [how many songs so far, which, since when in seconds, channel], tv = the television below [channel, when it was changed], li = the captain's ring of light [on, hue, white],
  // ho = when the horn was last blown (never hn: that is a guest's number on an open boat, given by the server), rd = the rods I have standing in the holders, by number
  dr: v => list(v, 4, 0, 9e15), tv: v => list(v, 2, 0, 9e15), li: v => list(v, 3, 0, 360), ho: v => fin(v, 0, 9e15), rd: v => list(v, 20, 0, 99),
  js: v => list(v, 7, -9999, 9999),                                                               // out on a jet ski: [which, x ×10, z ×10, heading ×100, speed ×10, steering ×100, 0 drives 1 sits behind]
  tb: v => list(v, 16, 0, 9e15),                                                                  // at a card table: [which, chair, playing, stake, game, where the match stands, answers so far, who left ×3, the last six answers]
  rc: v => list(v, 74, 0, 9999),                                                                  // at the Avalon's roulette table: [my place + 1, my stacks in $5 chips, then for every bet its field and its chips]
  bv: v => list(v, 8, -9999, 9999),                                                               // on the Avalon: [in a tub, my drink, how full, at the lips, always held, where the glass stands ×100]
  wt: v => list(v, 110, 0, 1e7),                                                                  // at a table in White Waves (84r2-wwtable): [table + 1, chair, what I say about the bill ×5, what I owe, how many dishes, each three numbers, then what I ate of which]
  hr: v => list(v, 3, 0, 5e9),                                                                    // in the hotel: [my door from 1, what my lock makes of its code, 0 when it is open, which floor of rooms I am on from 1]
  hw: v => list(v, 5, 0, 720),                                                                    // the weather over the hotel, from the host: rain, cloud, fog in hundredths, wind in tenths of a knot, where it comes from
  rm: v => list(v, 4, 0, 99),                                                                     // how your hotel room looks (99zo-suite): paper, floor, curtains, sofa
  rt: v => list(v, 3, 0, 9),           // the room I rent (99zo24): its kind, a computer or not, in debt
  fu: v => list(v, 9, 0, 99),          // the furniture in it (99zo11): sofa, bed, chairs, lamps and their cloth
  gm: v => list(v, 6, 0, 9e15),        // the hotel room's computer, card table and bedroom doors: on or off and when, what lies on the table and when, shut or open and when
  gb: v => list(v, 230, 0, 9e15),      // the board game on that table: which one, when it began, then the whole game (99zo5, 99zo6)
  // wins in a game room (99zo7a): wb = the slate of my own room, names and how often, what hangs on that wall, which games I own (g), how large the room is (z); wc = games I saw end in somebody's room [which, the winner's line + 1, …]
  wb: v => v && typeof v === 'object' && Array.isArray(v.n) && v.n.length <= 6 ? { n: v.n.map(x => text(x, 16) ?? ''), c: list(v.c, 6, 0, 99999), w: fin(v.w, 0, 9), g: fin(v.g, 0, 4095), z: fin(v.z, 0, 3) } : null, wc: v => list(v, 6, 0, 9e15),
  bp: v => list(v, 12, 0, 99), bn: v => text(v, 24),                                              // the captain's boat as it is painted [hull, engines, deck, vinyl, radar, tower, top, hull drawing, letters, their color, box, brackets], and her name
  rs: v => list(v, 3, 0, 9e15),                                                                   // the ball everybody at the table plays: [which spin, the number, seconds until it runs]
  sl: v => list(v, 2, 0, 9999),                                                                   // on the Avalon's water slide: [number of the ride, its clock ×10]
  mp: v => list(v, 6, -1, 9e15),                                                                  // dining with friends on the Avalon: [chair, 0 no menu / 1 holding it / 2 handing it on, the chair it goes to, when, when I asked for it, 1 open in my hands]
  dn: v => list(v, 6, -9999, 9999),                                                               // your drone in the air: [which, x ×5, y ×5, z ×5, heading ×100, lights]
  pc: v => typeof v === 'string' && CODE.test(v) ? v : null,                                       // your own boat code, so friends find each other again. Not on an open boat
  // hm = heading home: [1 finishing the last cast, 2 on the way, which time]
  hm: v => list(v, 2, 0, 1e9),
  hd: v => list(v, 5, -999, 999), ld: v => list(v, 3, 0, 1e9),
  gp: v => list(v, 2, 0, 9e15), ps: v => list(v, 9, -9, 99), fh: fish,                            // a photo together: the captain calls it, everybody sets their own pose and fish
  // in the casinos. cs = [1 casino deck of the Olympic 2 her upper decks 3 the Avalon, x, z, heading, 0 walking 1 at a machine 2 on a stool 3 in a chair, which one, the drink in hand],
  // cg = what the hands just did: [press, key, lever, cheer, sip, order, cards, chips; when; which drink], cm = the machine: [pull, turning, stake, win, bun round, three pots, then up to 15 pictures]
  cs: v => list(v, 7, -60, 999), cg: v => list(v, 3, -1, 9e15), cm: v => list(v, 23, -9, 1e9), cc: v => fin(v, 0, 1e12),   // cc = the money of whoever sits at a machine, it stands on the glass
  // on the ice of Lake Tahoe, with 8 in place of 6 on Caples Lake (cs = [6, x + 200, z + 300, heading, act, …]). ih: holes I drilled, two numbers each. ik: my flag lines, six each. iq: my fish in the snow, five each. ig: I pulled in a line of yours [whose, which, when]
  ih: v => list(v, 60, -9999, 9999), ik: v => list(v, 24, -9999, 1e6), iq: v => list(v, 60, -9999, 9999), ig: v => list(v, 3, 0, 9e15),
  // diving from the boat: [which dive, x ×10, y ×10, z ×10, heading ×100, up or down ×100, 0 swimming 1 a fish on 2 a lobster in hand, gun + 4 × long fins]
  dv: v => list(v, 8, -9999, 9999),
  // where the boat trip is, and at = where she lies on that water: [x, z, at anchor, under way, heading ×100, speed ×10, the captain's marks]
  tr: v => v && typeof v === 'object' ? { p: text(v.p, 24), s: fin(v.s, 0, 99), b: text(v.b, 16), h: fin(v.h, 0, 24), mo: fin(v.mo, 0, 11), oc: text(v.oc, 12), w: list(v.w, 12, -360, 360), ...(v.at ? { at: list(v.at, 7, -1500, 1500) } : {}) } : null
};
const clean = (d, code) => { const o = {}; for (const k in SAY) if (Object.hasOwn(d, k)) o[k] = SAY[k](d[k], code); return o; };

export class Boat extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.crew = new Map(); this.news = {}; this.due = null; this.swept = 0;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    // waking up again: people on the line carry their own notes, people who dropped off are in storage
    for (const [, p] of ctx.storage.kv.list({ prefix: 'off:' })) this.crew.set(p.id, { ...p, ws: null });
    for (const ws of ctx.getWebSockets()) { const p = ws.deserializeAttachment(); if (p?.id) /* not 'just seen': the boat naps after ten quiet seconds, and with every waking a lost phone looked fresh again */ this.crew.set(p.id, { ...p, ws, seen: p.seen || Date.now(), room: FAST }); }
  }

  // ── coming aboard ──
  async fetch(req) {
    const u = new URL(req.url), q = u.searchParams, code = u.pathname.split('/').pop(), key = String(q.get('key') || '').slice(0, 40), make = q.get('make') === '1';
    // an open party boat: anyone may come aboard, so nobody hears a name that somebody typed. Everyone gets a number, and the game makes a boat name of it
    const open = /^[a-z]{3,14}$/.test(q.get('open') || '') ? q.get('open') : '';
    const [mine, ws] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(ws);
    const no = why => { hangUp(ws, why); return new Response(null, { status: 101, webSocket: mine }); };
    if (key.length < 12) return no(RUDE);
    if (this.ctx.storage.kv.get('kick:' + key)) return no(KICKED);   // the captain took this line off this boat: it does not come back while the boat is out. When the boat goes home the note goes with her (drop wipes the store)
    this.tidy(true);
    let p = [...this.crew.values()].find(x => x.key === key);
    if (p) {
      if (p.ws) { const old = p.ws; p.ws = null; old.serializeAttachment(null); hangUp(old, ELSEWHERE); }
      if (p.off) this.ctx.storage.kv.delete('off:' + p.id);
      const moved = p.late && !this.others(p).some(x => x.ws); if (moved) p.j = 0;   // nobody else is on the line, so it is still your boat
      const j = p.j; p.ws = ws; p.off = 0; p.late = false; this.tell(p.id, { aw: 0, j });
    } else {
      if (make && this.crew.size) return no(TAKEN);
      if (!make && !this.crew.size) return no(NOBOAT);
      const max = make ? Math.max(2, Math.min(SEATS, +q.get('max') || 4)) : [...this.crew.values()][0].max;
      if (this.crew.size >= max) { const idle = [...this.crew.values()].filter(x => x.off && Date.now() - x.off > HAND).sort((a, b) => a.off - b.off)[0]; if (!idle) return no(FULL); this.drop(idle); }
      let id = 1; while (this.crew.has(id)) id++;
      const op = make ? open : [...this.crew.values()][0].open || '';
      p = { id, key, code, max, host: make, open: op, hn: op ? this.number() : 0, ws, j: this.last() + 1, s: {}, off: 0, late: false }; this.crew.set(id, p); this.tell(id, { j: p.j, aw: 0, ...(op ? { hn: p.hn } : {}) }); this.port();
    }
    p.seen = Date.now(); p.room = HEAP; p.at = p.seen; this.note(p);
    ws.send(JSON.stringify({ hi: p.id, max: p.max, crew: Object.fromEntries([...this.crew.values()].map(x => [x.id, this.view(x)])) }));
    return new Response(null, { status: 101, webSocket: mine });
  }

  // ── on the way ──
  webSocketMessage(ws, m) {
    const p = this.who(ws); if (!p) return;
    const now = Date.now(); p.room = Math.min(HEAP, p.room + (now - p.at) / 1000 * FAST) - 1; p.at = p.seen = now;
    if (typeof m !== 'string' || m.length > BIG || p.room < 0) { hangUp(ws, RUDE); return this.lost(p); }
    let d; try { d = JSON.parse(m); } catch { return; } if (!d || typeof d !== 'object') return;
    if (d.bye) { this.drop(p); return ws.close(1000, 'bye'); }
    if ('zz' in d) return d.zz ? this.lost(p, true) : this.back(p);
    if (p.off) this.back(p);
    // the captain switched to a bigger or smaller boat before leaving
    if ('max' in d && p.host) { const max = Math.max(2, Math.min(SEATS, +d.max || 4)); for (const x of this.crew.values()) { x.max = max; this.keep(x); } }
    // the captain takes somebody off the boat. Only the captain's own line can, and never the captain themselves.
    // The one taken off is told why (KICKED), and neither their line's key nor — on a boat where codes are shared — their friend code boards this boat again while she is out
    if ('kick' in d) { const t = [...this.crew.values()].find(x => x.id === +d.kick); if (t && t !== p && this.captain() === p) { this.ctx.storage.kv.put('kick:' + t.key, now); if (t.s.pc) this.ctx.storage.kv.put('kickc:' + t.s.pc, now); const ws = t.ws; this.drop(t); if (ws) hangUp(ws, KICKED); } }
    const o = clean(d, p.code), left = p.s.bt; if (p.open) { delete o.nm; delete o.tx; delete o.pc; } if ((o.tr || o.cr || o.gp) && this.captain() !== p) { delete o.tr; delete o.cr; delete o.gp; }   // only the captain moves the boat and calls everybody together for a photo
    if (now - this.swept > 15e3) this.tidy();   // before anything else: a heartbeat (hb) says nothing, and is only there so that quiet lines are noticed
    if (!Object.keys(o).length) return;
    Object.assign(p.s, o);
    // a new line under a friend code the captain already took off this boat: the key alone would not have told us, the code does
    if (o.pc && this.ctx.storage.kv.get('kickc:' + o.pc)) { const ws = p.ws; this.drop(p); if (ws) hangUp(ws, KICKED); return; }
    this.note(p); this.tell(p.id, o); if (!left && o.bt) this.port();
  }
  webSocketClose(ws, code) { const p = this.who(ws); if (p) this.lost(p); try { ws.close(code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code) ? code : 1000); } catch { } }
  webSocketError(ws) { const p = this.who(ws); if (p) this.lost(p); }
  alarm() { this.tidy(); }

  // ── keeping count ──
  who(ws) { return [...this.crew.values()].find(p => p.ws === ws); }
  others(p) { return [...this.crew.values()].filter(x => x !== p); }
  last() { return Math.max(0, ...[...this.crew.values()].map(p => p.j)); }
  // the captain is the one longest on the water. Someone waiting at the dock for the boat to leave does not count
  captain() { const all = [...this.crew.values()].sort((a, b) => a.j - b.j); return all.find(p => p.s.bt) || all[0]; }
  number() { let h; do h = crypto.getRandomValues(new Uint32Array(1))[0] % 57600; while ([...this.crew.values()].some(x => x.hn === h)); return h; }
  // tell the harbor how many places are left
  port() { const L = [...this.crew.values()], p = L[0] || this.was; if (!p?.open) return; this.was = p; this.ctx.waitUntil(this.env.HARBOR.getByName(p.open).note(p.code, L.length, p.max, L.some(x => x.s.bt)).catch(() => { })); }
  view(p) { return { ...p.s, ...(p.open ? { hn: p.hn } : {}), j: p.j, aw: p.off && Date.now() - p.off >= AWAY ? 1 : 0 }; }
  keep(p) { if (p.ws) this.note(p); else this.ctx.storage.kv.put('off:' + p.id, { id: p.id, key: p.key, code: p.code, max: p.max, host: p.host, open: p.open, hn: p.hn, j: p.j, s: p.s, off: p.off, late: p.late }); }
  note(p) { p.ws?.serializeAttachment({ seen: p.seen, id: p.id, key: p.key, code: p.code, max: p.max, host: p.host, open: p.open, hn: p.hn, j: p.j, s: p.s, off: p.off, late: p.late }); }
  // dropped off the line, or put the phone away. The seat waits a while
  lost(p, still) {
    if (!still) p.ws = null;
    if (!p.off) p.off = Date.now();
    this.keep(p);
    this.next();
  }
  back(p) { if (!p.off) return; p.off = 0; if (p.late && !this.others(p).some(x => x.ws && !x.off)) p.j = 0; p.late = false; this.note(p); this.tell(p.id, { aw: 0, j: p.j }); }
  drop(p) {
    this.crew.delete(p.id); delete this.news[p.id]; this.ctx.storage.kv.delete('off:' + p.id);
    if (p.ws) p.ws.serializeAttachment(null); this.all(JSON.stringify({ x: p.id }));
    // the captain changed their mind before leaving: nobody waits at the dock for a boat that is not coming
    if (p.host && !p.s.bt && ![...this.crew.values()].some(x => x.s.bt)) for (const x of [...this.crew.values()]) { this.crew.delete(x.id); this.ctx.storage.kv.delete('off:' + x.id); if (x.ws) { const w = x.ws; x.ws = null; w.serializeAttachment(null); hangUp(w, NOBOAT); } }
    if (!this.crew.size) this.was = p; this.port();
    if (!this.crew.size) { this.ctx.storage.deleteAlarm(); this.ctx.storage.deleteAll(); }
  }
  // look for quiet lines, pass the wheel on, give up old seats
  tidy(all) {
    const now = this.swept = Date.now();
    for (const p of [...this.crew.values()]) {
      if (p.ws && !p.off && now - Math.max(p.seen, +this.ctx.getWebSocketAutoResponseTimestamp(p.ws) || 0) > QUIET) { p.off = now - QUIET; this.note(p); }
      if (!p.off) continue; const t = now - p.off;
      if (t >= GONE) { const ws = p.ws; this.drop(p); if (ws) hangUp(ws, NOBOAT); continue; }
      if (t >= AWAY && !p.said) { p.said = true; this.tell(p.id, { aw: 1 }); }
      if (t >= HAND && !p.late && this.others(p).some(x => !x.off && x.s.bt)) { p.late = true; p.j = this.last() + 1; this.keep(p); this.tell(p.id, { j: p.j }); }
    }
    for (const p of this.crew.values()) if (!p.off) p.said = false;
    if (!all) this.port();
    if (!all || this.crew.size) this.next();
  }
  // wake up when the next of those is due
  next() {
    const now = Date.now(), t = [...this.crew.values()].filter(p => p.off).map(p => p.off + (now - p.off < AWAY ? AWAY : now - p.off < HAND ? HAND : GONE));
    if (t.length) this.ctx.storage.setAlarm(Math.max(now + 200, Math.min(...t) + 50));
  }
  // news is gathered for a moment, so fifteen people make one message instead of fifteen
  tell(id, o) { if (this.crew.size < 2) return; Object.assign(this.news[id] ||= {}, o); this.due ||= setTimeout(() => { const u = this.news; this.news = {}; this.due = null; this.all(JSON.stringify({ u })); }, 60); }
  all(s) { for (const p of this.crew.values()) if (p.ws && !p.off) try { p.ws.send(s); } catch { } }
}

// ── moving bags ── a saved game and its photos, waiting under an eight-letter code for the other device to pick up.
// A bag is thrown away once it has been picked up, or after an hour.
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789', HOUR = 36e5, MOST = 16e6, PIECE = 15e5;
async function bags(req, env, p) {
  // the game at this same address sends no Origin with a plain GET. Another site's page always sends one
  const from = req.headers.get('Origin') || (req.method === 'GET' ? new URL(req.url).origin : '');
  const h = { 'Access-Control-Allow-Origin': from, 'Vary': 'Origin', 'Cache-Control': 'no-store' }, say = (o, status = 200) => Response.json(o, { status, headers: h });
  if (!known(from, req, env)) return new Response('Not from the game.\n', { status: 403 });
  if (req.method === 'POST' && p === '/bag') {
    if (+(req.headers.get('Content-Length') || 0) > MOST) return say({ no: 'big' }, 413);
    const code = [...crypto.getRandomValues(new Uint8Array(8))].map(b => ABC[b % 31]).join('');
    const r = await env.BAG.getByName(code).pack(req.body); return r ? say({ code }) : say({ no: 'big' }, 413);
  }
  const [, code, done] = p.match(/^\/bag\/([a-hj-km-np-z2-9]{8})(\/done)?$/) || [];
  if (!code) return say({ no: 'code' }, 404);
  const bag = env.BAG.getByName(code);
  if (done && req.method === 'POST') { await bag.empty(); return say({ ok: 1 }); }
  if (done || req.method !== 'GET') return say({ no: 'code' }, 405);
  const body = await bag.open(); return body ? new Response(body, { headers: { ...h, 'Content-Type': 'application/json' } }) : say({ no: 'gone' }, 404);
}
export class Bag extends DurableObject {
  async pack(body) {
    if (!body) return false; const kv = this.ctx.storage.kv; let n = 0, all = 0, hold = [], held = 0;
    const put = () => { const a = new Uint8Array(held); let o = 0; for (const x of hold) { a.set(x, o); o += x.length; } kv.put('p' + String(n++).padStart(3, '0'), a); hold = []; held = 0; };
    for await (let x of body) {
      all += x.length; if (all > MOST) { this.empty(); return false; }
      while (held + x.length >= PIECE) { const k = PIECE - held; hold.push(x.subarray(0, k)); held += k; x = x.subarray(k); put(); }
      if (x.length) { hold.push(x); held += x.length; }
    }
    if (held) put(); if (!n) return false; kv.put('n', n); await this.ctx.storage.setAlarm(Date.now() + HOUR); return true;
  }
  open() {
    const kv = this.ctx.storage.kv, n = kv.get('n'); if (!n) return null; let i = 0;
    return new ReadableStream({ type: 'bytes', pull(c) { if (i >= n) { c.close(); c.byobRequest?.respond(0); return; } c.enqueue(new Uint8Array(kv.get('p' + String(i++).padStart(3, '0')))); } });
  }
  async empty() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  alarm() { return this.empty(); }
}
