// ───────── Chores are something you do together ───────── alone, or with a deckhand aboard, the deck cleans itself and nobody hands you a hose. With friends and no deckhand it is there to share (Nick, Dec 28: "Chores only with friends")
// And a button shows only where it does something: Friends lies under More while you are alone, waiting an hour is the captain's, the challenge and the practice cast are not offered on a shared boat
// CHR.on = 1 while there are chores. A friend whose phone drops out for a moment changes nothing: nt counts how long they are gone. t = seconds since the last fish left its mark
const CHR={on:0,nt:0,t:0,at:0,STAY:5,FADE:4};
const chrNow=()=>dkwUse()&&!hasMate(G.boat)&&trMates()>0;
// what is still to do, without a word, a sound or XP: nobody did it
function chrWipe(){const T=dkwT();if(DKW.g&&DKW.cx){DKW.cx.clearRect(0,0,DKW.cv.width,DKW.cv.height);DKW.M.fill(1);DKW.A.fill(0);DKW.Q.fill(0);DKW.artOn=0;DKW.dirty=0;DKW.art.needsUpdate=true;dkwUp()}Object.assign(T,{b:[],d:[],n:0,w:0,k:0});DKW.fd=null}
function chrStep(dt){const now=chrNow();if(now){CHR.nt=0;if(!CHR.on){CHR.on=1;if(FRE.on)freUi()}}else if(CHR.on&&((CHR.nt+=dt)>6||!dkwUse()||hasMate(G.boat))){CHR.on=0;CHR.t=0;if(DKW.on)dkwHose(0,1);if(FRE.on)freUi()}
 if(CHR.on||!DKW.g||DKW.b!==boatG||!dkwUse())return;const T=dkwT();if(!DKW.artOn&&!T.b.length&&!T.d.length)return;
 // it stays a moment, so a fish still leaves its mark, then the planks dry clean. What your friends knocked over stands up again
 CHR.t+=dt;for(const q of DKW.pr)if(q.s==='down'){q.s='lift';q.t=0;q.n=0;q.h=0;T.d=T.d.filter(k=>k!==q.k)}
 const k=1-(CHR.t-CHR.STAY)/CHR.FADE;if(k>=1)return;if(k<=0){chrWipe();save();return}for(let i=0;i<DKW.M.length;i++)if(DKW.M[i]>k)DKW.M[i]=k;dkwUp()}
{const s0=step;step=dt=>{s0(dt);if(G.on)chrStep(dt)};
 const c0=dkwCatch;dkwCatch=(...a)=>{CHR.t=0;return c0(...a)};const t0=dkwTip;dkwTip=(...a)=>CHR.on||chrNow()?t0(...a):undefined;const d0=dkwDone;dkwDone=()=>CHR.on?d0():undefined;
 const f0=freUi;freUi=()=>{f0();if(!CHR.on&&!chrNow())$('fr-w')?.remove()};
 // nothing is left over for the next trip either, unless you go out with friends again
 const ts=tripStart;tripStart=(...a)=>{if(S.dms)for(const k of Object.keys(S.dms))if(hasMate(k)||!trMates())delete S.dms[k];CHR.on=0;CHR.nt=CHR.t=0;return ts(...a)};
 const ct=closeTrip;closeTrip=()=>{const T=S.trip;if(T&&!CHR.on){delete T.ms;if(S.dms)delete S.dms[T.boat]}return ct()}}
// ── buttons ── solo: nobody aboard but you, also on a boat you have opened to friends who are not here yet. shb: a boat that is shared, on which what is for one alone would only refuse
const chrWait=()=>isCap()&&!S.trip?.cap;
function chrPut(){const c=document.body.classList,solo=G.on&&!IC.on&&!trMates();if(c.contains('solo')!==solo){c.toggle('solo',solo);if(!solo&&!LOW.on)lowMenu(0);if(solo)$('cmp')?.remove()}c.toggle('shb',!!M.bt);c.toggle('nowt',G.on&&!chrWait())}
{const u0=ui;ui=(...a)=>{chrPut();return u0(...a)};const h0=hear;hear=ch=>{h0(ch);chrPut()};setInterval(()=>{if(!document.hidden)chrPut()},500);$('wtc').querySelector('.b .go').id='wtgo'}
document.head.append(Object.assign(document.createElement('style'),{textContent:`.solo #cmi,#ftop :is(#fs2,#mute2),.nowt :is(#clock,#wtgo),.shb :is(#tday,#dcgo),.shb .row:has([data-mini=practice]){display:none!important}`}));
