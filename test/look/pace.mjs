// How many minutes of fishing each rank takes. Plays by itself, without the picture, much faster than the clock
//   node test/look/pace.mjs [learner|steady] [place] [how many players] [stop at XP]
// learner: casts anywhere, holds a depth by chance, reacts in a second, misses signs in a fight one time in five. steady: picks a fish of the place and its depth, reacts in half a second, follows the signs
// Added for what the hands do outside the water: 5 s for each catch card, 3 s for each new cast, 60 s between trips (dock, map, ride)
import {game, aboard, still} from './lib.mjs';
const [who = 'learner', place = 'catalina', n = '3', top = '4200'] = process.argv.slice(2), {p, end} = await game({save: {tut: {st: 'skip'}, cash: 400, casts: 5, pts: 0}}); await aboard(p, 'skiff', place, 9); await still(p);
for (let i = 0; i < +n; i++) console.log(await p.evaluate(([who, place, top]) => {
  R3.render = () => {}; const good = who === 'steady', o = {t: 0, casts: 0, land: 0, lost: 0, miss: 0, trips: 1, bad: 0, at: {}, bite: []}; ULK.on = 1; S.all = 0; S.pts = 0; S.rk = 0; S.sk = {}; for (const k in SKL) S.sk[k] = 0; S.pa = {lake: 0, coast: 0, blue: 0}; S.caught = {}; S.sig = {}; S.trips = 1; S.fsec = 0; S.hour = 9; S.hint = 0; G.out = 0; G.F = null; G.bite = null; G.mode = 'idle'; G.pause = false; settleSafe();
  function settleSafe() { try { if (G.catch) settle(0); } catch {} } const mark = () => { for (const x of [600, 1800, 4200]) if (S.pts >= x && !o.at[x]) o.at[x] = [Math.round(o.t / 60), Math.round(S.fsec / 60), o.land]; };
  const dt = 1 / 20, go = (s, f) => { for (let i = 0; i < s / dt; i++) { if (f && f() === false) return; G.pause = false; step(dt); o.t += dt; } };
  if (S.trip) S.trip.len = 0; /* the clock of a trip ends at the map, where nobody casts: the breaks are counted below */
  while (S.pts < +top && o.t < 6 * 3600) {
    if (G.out > 4.6) { G.out = 0; S.hour = 9; o.trips++; o.t += 60; S.month = (S.month + 1) % 12; } RIG().cond = 1; if (G.walk) go(3);
    if (!G.on) return "back at the map after " + JSON.stringify(o); o.t += 3; o.casts++; Object.assign(G, {lock: 0, mode: 'idle', F: null, bite: null, stuck: null, hold: false, latch: false, want: 0, ar: null, free: false, pause: false, quiet: -99}); RLK = 0; if (!$('lost').hidden) lostOff(); if (open) closePanel(1); if (stock(tied()) < 9) { (S.bait ??= {}).sardine = S.bait.squid = 60; if (stock(tied()) < 9) return "out of bait: " + tied(); } press(); go(.7 + Math.random() * .5); release(); go(6, () => G.mode !== 'sink' ? undefined : false); if (G.mode !== 'sink') { G.mode = 'idle'; continue; }
    const fishes = Object.keys(G.P.fish || {}).filter(k => SP[k] && !SP[k].protect), k = fishes[Math.random() * fishes.length | 0], z = SP[k]?.zone?.[0] ?? .5, want = good ? z * Math.min(G.D, 200) : Math.random() * Math.min(G.D, 90), t0 = o.t; if (G.mode === 'sink') { G.free = true; go(40, () => G.L.d >= want || G.bot ? false : undefined); G.free = false; } G.hold = false;
    let seen = 0, tired = 0; go(good ? 100 : 75, () => { if (G.mode !== 'sink') return false; const b = G.bite; if (G.stuck) { G.hold = true; return; } G.hold = false; if (b && b.st === 'take') { seen += dt; if (seen > (good ? .5 : 1) + Math.random() * .3) { press(); release(); return; } } else seen = 0; });
    if (G.mode === 'sink') { if (G.bite) o.miss++; go(25, () => { G.hold = true; return G.mode === 'sink' ? undefined : false; }); G.hold = false; if (G.mode !== 'fight') { G.mode = 'idle'; continue; } }
    if (G.mode === 'fight') { o.bite.push(o.t - t0); let slip = 0; G.lion = null; go(400, () => { const F = G.F; if (!F || G.mode !== 'fight') return false; if (canSkip()) { skipReel(); return false; } if (!good && Math.random() < dt / 6) slip = 1.2; slip -= dt; const y = !!(CUES[F.mood][1] === 1 && F.ten / F.q.B < .72); G.hold = slip > 0 ? !y : y; }); G.hold = false; }
    go(12, () => G.mode === 'card' ? false : undefined); if (G.mode === 'card') { o.land++; o.t += 5; settle(Math.random() < .5 ? 1 : 0); go(.6); mark(); } else { o.lost++; if (!$('lost').hidden) lostOff(); }
  }
  mark(); const b = o.bite.sort((x, y) => x - y); return `${who}, ${place}: ` + Object.entries(o.at).map(([x, [a, f, n]]) => `${x} XP after ${a} min (${f} with a line out), ${n} fish`).join('; ') + `. ${o.casts} casts, ${o.land} landed, ${o.lost} lost or missed, half of the bites came within ${Math.round(b[b.length >> 1] || 0)} s, ${Math.round(S.pts / Math.max(1, o.land))} XP a fish, ${Math.round(o.t / 60)} min in all`;
}, [who, place, top]));
await end();
