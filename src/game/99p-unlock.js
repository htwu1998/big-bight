// ───────── What opens later ───────── (Nick, Dec 27: a new player should not meet everything at once, and the party ships come after some time spent fishing)
// Ranks and fishing time open things, nothing is bought. S.all = 1: a player from before this, everything stays open for them for good, also after starting over. S.fs = seconds really spent fishing: casting, waiting, fighting, landing
// ULK.on is 0 until Nick has picked the order: the clock runs and saves are marked, and nothing is locked. xp is S.pts, min is minutes of S.fs
const ULK={on:0,k:{wheel:{xp:600},beach:{xp:600},dive:{xp:1800},lobster:{xp:1800},traps:{xp:1800},tuna:{xp:4200},dive2:{xp:4200},party:{min:30}}};
// is it open? guest: along with a friend who has it, which always works
const ulkOpen=(k,guest)=>{const q=ULK.k[k];return!ULK.on||!q||!!guest||!!ulkOld(S)||(q.xp?S.pts>=q.xp:(S.fs||0)>=q.min*60)};
// how much is missing: [XP, minutes], one of them is 0
const ulkLeft=k=>{const q=ULK.k[k];return ulkOpen(k)?[0,0]:q.xp?[q.xp-S.pts,0]:[0,Math.ceil(q.min-(S.fs||0)/60)]};
const ULKM=/^(wind|fly|sink|fight|land)$/;
{S.all=ulkOld(S);const a0=adopt;adopt=o=>{const r=a0(o);S.all=ulkOld(S);return r};
 // starting over is a save with nothing in it: whoever had everything keeps it
 const s0=swapSave;swapSave=(o,note)=>{const w=ulkOld(S);s0(o,note);if(w&&!S.all&&!played(o)){S.all=1;save()}};
 const t0=step;step=dt=>{t0(dt);if(G.on&&!G.pause&&ULKM.test(G.mode))S.fs=(S.fs||0)+Math.min(dt,.25)}}
