// ───────── Practice cast ───────── the first trip again, any time: Clear Lake on a calm April morning, a worm under a bobber, and the lessons from the cast to the landing. Free, with a borrowed rod; your own things wait at home (Nick's playtest, Dec 27, point 44)
MINI.practice={big:1,n:['Practice cast','练习抛竿'],d:['Clear Lake, a worm under a bobber. From the cast to the landing, one step at a time. Free, with borrowed gear.','清水湖，浮漂下挂一条虫子。从抛竿到上鱼，一步一步来。免费，渔具也借给你。'],cue:['',''],u:['fish','条'],hour:7.5};
// it stands first in the list
{const L=Object.entries(MINI).filter(([k])=>k!=='practice'),p=MINI.practice;for(const k of Object.keys(MINI))delete MINI[k];MINI.practice=p;for(const [k,v] of L)MINI[k]=v}
MICO.practice=ic('<path d="M24 4v10M24 14c6 0 9 4 9 9H15c0-5 3-9 9-9zM15 23c0 5 4 8 9 8s9-3 9-8M24 31v6M4 38q5-4 10 0t10 0 10 0 10 0"/>');
const prcRig=()=>({rod:'ul',reel:'s3',line:'mono',lb:8,knot:'palomar',join:'fg',drag:.3,cond:1});
function prcGo(){if(M.bt)return say(tr('Leave the shared boat first.','先离开共享的船。'),1);if(G.on||S.trip||S.dcs)return;
 S.prc={place:S.place,spot:S.spot.clearlake??null,month:S.month,hour:S.hour,sky:S.sky,len:S.len|0,nc:S.nc||0,boat:S.boat,tgt:S.tgt||'',planned:S.planned||0,lure:S.lure.lake,tie:S.tie?.lake||'',su:S.su?.worm||null,hint:S.hint,hcue:S.hcue,hbar:S.hbar,off:S.tips.off||0,want:M.want||0};
 for(const k of ['hint','hcue','hbar','nc'])delete S[k];delete S.tips.off;M.want=0;Object.assign(S,{place:'clearlake',month:3,hour:7.5,sky:'clear',len:0,boat:'skiff',tgt:'',planned:0});S.spot.clearlake=Math.max(0,SPOTS.clearlake.findIndex(s=>s.kind==='cove'));S.lure.lake='worm';S.tie={...S.tie,lake:'b_worm'};S.su={...S.su,worm:['bob',.25]};S.tut=null;tuS();WXC={};G.rigX=prcRig();save();closePanel(1);PRC.go=1;openFish()}
const PRC={go:0};
function prcBack(){const o=S.prc;G.rigX=null;if(!o)return;delete S.prc;Object.assign(S,{place:PLACES[o.place]?o.place:'catalina',month:o.month,hour:o.hour,sky:o.sky,len:o.len,boat:o.boat,tgt:o.tgt,planned:o.planned});if(o.nc)S.nc=o.nc;if(o.spot===null)delete S.spot.clearlake;else S.spot.clearlake=o.spot;S.lure.lake=o.lure;if(o.tie)S.tie.lake=o.tie;else delete S.tie.lake;if(o.su)S.su.worm=o.su;else delete S.su.worm;for(const k of ['hint','hcue','hbar'])if(o[k]!==undefined&&S[k]===undefined)S[k]=o[k];if(o.off)S.tips.off=o.off;if(S.tut?.st==='on')S.tut.st='skip';M.want=o.want;WXC={};save()}
{const m0=miniIn;miniIn=k=>k==='practice'?prcGo():m0(k);
 const t0=tripStart;tripStart=(sh,t)=>{t0(sh,t);if(!PRC.go||!S.trip)return;PRC.go=0;S.trip.prc=1;S.trip.cost=null;S.trip.no={};S.trip.evs=[];TR.brk=0;save()};
 const c0=closeTrip;closeTrip=()=>{const p=!!S.trip?.prc,r=c0();if(p||S.prc)prcBack();return r};
 if(S.prc)if(S.trip?.prc)G.rigX=prcRig();else prcBack()}
