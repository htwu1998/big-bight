// ───────── Friends in the casinos ───────── who is in there with you, over the same small server as a boat (server/src/boat.js): a room under your boat code, or the room of the friend who called you over.
// cs = [where: 1 casino deck of the Olympic, 2 her upper decks, 3 the Avalon, 4 White Waves, 5 the bridge (the beach club at the stern counts as 2, see 84q); x, z, heading, what you do (0 walking, 1 at a machine, 2 on a bar stool, 3 in a chair), which one, drink in hand + 1]
// cg = [what your hands just did: 1 round button, 2 a key, 3 lever, 4 cheer, 5 a sip, 6 an order, 7 cards, 8 chips; when; which drink]
// cm = what your machine shows: [pull, 1 turning 2 standing, stake, win, bun round, the three pots, then the pictures on the reels]
// The other half, what a friend looks like in there, comes with the casino files (91b)
// the hotel in Marina del Rey (99zi, and its own file 99zj): where = 7. cs = [7, x + 200, z + 200, heading, what you do, the colour of your room × 100 + which dish, the floor (0 the ground, 1 the hallway, 10 + whose room)]
const MR={on:0,me:()=>null};
const CN={go:null,own:0,g:null,m:null,n:0,busy:0},CNMAX=15;
const csnIn=()=>MR.on?7:IC.on?ibK().w:typeof MS!=='undefined'&&MS.on?MS.ride?0:MS.lv?1:MS.ww?4:MS.br?5:2:PY.on&&(!PY.gate||AC.on)?3:0,csnMates=()=>M.bt?aboard().filter(p=>!p.sameTab&&Array.isArray(pz(p).cs)):[];
function csnRoom(){if(M.bt||NET.want||!netOk()||!M.on||G.on||CN.go)return;M.bt=myCode();M.j=Date.now();M.wasCap=true;M.ct=M.bg=M.sh=M.rq=null;M.n=0;netOpen(M.bt,1,CNMAX);CN.own=1}
// the code friends reach you by, '' when you are not in a casino. Asking for it opens the room
// a list of friends opens your room by itself as soon as you are aboard. While nobody has come, it must not keep you from what you do alone (Dec 28: whoever had ever fished with a friend found no way to fish off the Avalon's stern)
const csnAlone=()=>!M.bt||!!CN.own&&aboard().length<2&&NET.list.length<2;
const csnHost=()=>{if(!csnIn())return'';csnRoom();return NET.code||M.bt||''};
// hands: said once, seen by everybody
const csnGest=(k,a=0)=>{CN.g=[k,Date.now(),a];if(M.bt&&csnIn()&&aboard().length>1)setTimeout(()=>{M.last='';pub()},0)};
let csnMe=()=>null,csnShow=()=>null;                                                                 // 91b tells where you are on the Olympic and what your machine shows
let avMe=()=>[3,0,0,0,0,0,0],avShow=()=>null;                                                       // 79y1e the same for the Avalon. cc = the money you have, told only while you sit at a machine: it stands on its glass
function csnOut(){const k=csnIn();if(!k)return{cs:null,cg:null,cm:null,cc:null};const al=aboard().length<2&&NET.list.length<2,cm=al?null:k===3?avShow():csnShow();return{cs:k===6||k===8?icmMe():k===7?MR.me():al?[k,0,0,0,0,0,0]:k===3?avMe():csnMe(k)||[k,0,0,0,0,0,0],cg:al?null:CN.g,cm,cc:cm?Math.round(S.cash):null}}
{const a=lvAll;lvAll=()=>({...a(),...csnOut(),...icmOut()});
 // on the Avalon the picture of you goes out from 81n; the hands ride along
 const q=netRoom.presence;netRoom.presence=o=>q(o.bt&&PY.on?{...o,...csnOut()}:o);
 const p=pub;pub=function(){if(!M.on||!M.bt||!(typeof MS!=='undefined'&&MS.on)&&!IC.on&&!MR.on)return p();const o={v:1,nm:tidy(S.nick)||null,bt:M.bt,j:M.j,md:8,lk:packLook(),...csnOut(),...icmOut(),...(IC.on?{ct:M.ct,n:M.n}:{})},s=JSON.stringify(o);if(s===M.last)return;M.last=s;M.room.presence(o).catch(()=>{})};
 // the door of the Olympic is not the end of the boat you share, and on leaving the casinos the room closes behind you
 const mi=miniIn;miniIn=k=>{const b=k==='star'&&!G.on?M.bt:null;if(b)M.bt=null;const w=CN.own||CN.in;mi(k);if(b&&typeof MS!=='undefined'&&MS.on)M.bt=b;else if(b)M.bt=b,csnBye();else if(w&&MG.on&&!csnIn()&&!PY.on)csnBye()};
 const mo=miniOut;miniOut=(...a)=>{const w=typeof MS!=='undefined'&&MS.on||IC.on||MR.on||CN.own||CN.in;const r=mo(...a);if(w&&!G.on)csnBye();return r}}
function csnBye(){if(CN.go||CN.keep)return;CN.own=CN.in=0;CN.g=null;if(M.bt||NET.code){M.bt=null;netQuit()}}
// ── to a friend ── the room answers, and says which ship it is on; then you go there, as their guest: no fare
function csnGuestIn(code){const c=codeIn(code);if(!netOk()||!M.on)return say(tr('Friends in the casino need an internet connection.','在赌场和朋友见面需要联网。'),1);if(!codeOk(c))return say(tr('A boat code has five letters and numbers.','船号是五位字母和数字。'),1);if(G.on)return say(tr('Bring the boat in first.','先把船开回来。'),1);if(!R3)return say(tr('This needs the 3D view.','这个需要 3D 画面。'),1);if(M.bt===c&&csnIn())return;CN.go={c,t:Date.now()};CN.own=CN.in=0;if(M.bt||NET.code){M.bt=null;netQuit()}netOpen(c,0,CNMAX);NET.want='';say(tr('On the way to your friend…','正在去找朋友…'))}
const csnNo=t=>{const g=CN.go;CN.go=null;if(g)csnBye();if(t)say(t,1)};
function csnTick(){const g=CN.go;if(!g||g.on)return;if(NET.code!==g.c)return csnNo(NET.msg?'':tr('Your friend is not there any more.','朋友已经不在那儿了。'));const L=[...NET.crew].filter(([i,p])=>i!==NET.id&&Array.isArray(p.cs)&&!p.aw);if(!NET.up||!L.length){if(Date.now()-g.t>12e3)csnNo(tr('Could not reach your friend. Try again.','没联系上朋友，再试一次。'));return}
 g.on=1;const [,p]=L[0];M.bt=g.c;M.j=Math.max(Date.now(),...[...NET.crew.values()].map(q=>num(q.j,0,9e15)+1));M.wasCap=false;M.ct=M.bg=M.sh=M.rq=null;M.n=0;csnGo((c=>c===3||c===6||c===7||c===8?c:c===1?1:2)(num(p.cs[0],1,9)|0),tidy(p.nm)||tr('a friend','朋友')).catch(e=>{console.warn(e);csnNo(tr('That did not work. Try again.','没成功，再试一次。'))})}
async function csnGo(k,nm){const w=t=>new Promise(r=>setTimeout(r,t)),ship=k===3?'partyyacht':'star',b=M.bt;if(k===7){if(!MR.on){if(MG.on){miniClear();MG.on=0;$('miniv').hidden=true}if(TT.on)titleOut(1);if(open)closePanel(1);$('smc')?.remove();miniIn('mdr');for(let i=0;i<450&&!MR.on;i++)await w(100);if(!MR.on)return csnNo('')}M.bt=b;CN.go=null;CN.in=1;M.last='';pub();hear();save();MR.to?.();return say(tr(`You are with ${nm}`,`你和 ${nm} 在一起了`))}if(k===6||k===8){const lk=k===8?'caples':'emerald';if(!IC.on||IBY.k!==lk){if(MG.on){miniClear();MG.on=0;$('miniv').hidden=true}if(TT.on)titleOut(1);if(open)closePanel(1);$('smc')?.remove();$('mapv').hidden=true;ibSet(lk);miniIn('ice');for(let i=0;i<300&&(!IC.on||$('ldv'));i++)await w(100);if(!IC.on)return csnNo('')}M.bt=b;CN.go=null;CN.in=1;M.last='';pub();hear();save();return say(tr(`You are with ${nm}`,`你和 ${nm} 在一起了`))}const ok=await new Promise(r=>{if(lzOk(ship))return r(1);lzGo(ship,()=>r(1));const i=setInterval(()=>{if(!LZ.busy&&!$('lzv')&&!lzOk(ship)){clearInterval(i);r(0)}else if(lzOk(ship))clearInterval(i)},400)});if(!ok)return csnNo('');
 if(k===3){if(!PY.on){if(MG.on){miniClear();MG.on=0}miniIn('partyyacht');for(let i=0;i<450&&(!PY.on||YLD.on);i++)await w(100);if(!PY.on)return csnNo('')}if(PY.gate){PYV.q?.remove();PYV.q=null;gchIn()}}
 else{if(!(typeof MS!=='undefined'&&MS.on)){if(MG.on){miniClear();MG.on=0}if(TT.on)titleOut();MS.go=1;MS.h0=null;miniIn('star');MS.go=0;MS.back=null;for(let i=0;i<60&&!MS.on;i++)await w(100);if(!MS.on)return csnNo('')}if(MS.ride){msRideEnd();for(let i=0;i<40&&MS.ride;i++)await w(100)}if(k===1&&!MS.lv){if(MS.act)msAct(null);await ocLoad();if(!MS.lv)return csnNo('');ocThere();msNear(1)}else if(k===4&&!MS.ww&&!MS.lv&&!MS.act&&typeof wwIn!=='undefined')wwIn()}
 M.bt=b;CN.go=null;CN.in=1;M.last='';pub();hear();save();say(tr(`You are with ${nm}`,`你和 ${nm} 在一起了`))}
// at the door: friends who are on the same boat code before you go in find you there, and a list of friends keeps the room open
setInterval(()=>{csnTick();const k=csnIn(),b=$('csinv');if(b)b.hidden=!k;if(k&&!M.bt&&!CN.go&&((S.pf||[]).length||(S.fr||[]).length))csnRoom()},400);
// ── what their hands just did ── drawn over whatever pose they have. m: {g, cgn, cgs}, q: what they tell, d: how far the machine is from the seat, lv: 1 there is a lever
function csnOver(m,dt,q,d=.98){const G=Array.isArray(q?.cg)?q.cg:null,n=G?num(G[1],0,9e15):0;if(m.cgn===undefined){m.cgn=n;return}if(n!==m.cgn){m.cgn=n;if(n&&G[0]!==9/* a move at the game table, 99zo17 */)m.cgs={k:num(G[0],0,9)|0,t:0,a:num(G[2],-1,99)|0}}const s=m.cgs,r=m.g?.userData.rig;if(!s||!r)return;s.t+=dt;const T=[0,.62,.55,1.0,2.4,2.4,1.4,.8,.8][s.k]||.6,u=s.t/T;if(u>=1){m.cgs=null;return}
 const e=smooth3(0,.35,u)*(1-smooth3(.65,1,u)),L=(a,b)=>V3(lerp(a[0],b[0],e),lerp(a[1],b[1],e),lerp(a[2],b[2],e)),A=(S,p,pole,dr,nn,c,th)=>{r.reach(S+' UpperArm',S+' Forearm',S+' Hand',p,pole);r.hand(S,dr,nn,c,th)};
 if(s.k===4)for(const S of 'LR'){const k=S==='L'?-1:1;A(S,L([k*.24,.92,-.30],[k*.27,1.62+.06*Math.abs(Math.sin(s.t*9)),-.12]),V3(k,-.3,.2),V3(k*.2,1,0),V3(0,0,-1),.12,.05)}
 else if(s.k===3){const w=smooth3(.2,.7,u);A('R',L([.20,.80,-.30],[.36,1.22-.34*w,-Math.min(.62,d*.72)+.10*w]),V3(.8,-.6,.3),V3(0,.1,-1),V3(0,-1,0),1.3,.8)}
 else if(s.k===5||s.k===6){const c=s.k===5;A('R',L([.22,.86,-.34],c?[.075,1.36,-.20]:[.24,1.34,-.30]),V3(.9,-.6,.1),c?V3(-.5,.15,-1):V3(0,1,-.1),c?V3(-.9,0,.4):V3(0,0,-1),c?.85:.12,c?.6:.1)}
 else if(s.k>6)A('R',L([.18,.82,-.32],[.10,.84,-.62]),V3(.8,-.5,.3),V3(-.1,-.1,-1),V3(0,-1,0),s.k===7?.5:.9,.4);
 else A('R',L([.20,.84,-.34],s.k===1?[.24,.93,-Math.min(.74,d*.82)]:[-.10,.92,-Math.min(.74,d*.82)]),V3(.8,-.5,.3),V3(0,-.35,-1),V3(0,-1,.2),[.12,.7,.9,1],.5);r.done()}
{const y=ynPose;ynPose=(m,dt)=>{y(m,dt);if(PY.on&&m.q&&m.t.k!==3)csnOver(m,dt,m.q,.92)}}
// on the Avalon a hand that goes to the table, the lever or the reels says so by itself
{const a=acHand;let t=0;acHand=function(s,p,o){if(p&&PY.on&&performance.now()-t>900&&aboard().length>1){t=performance.now();csnGest(typeof SL!=='undefined'&&SL.on?SL.on.busy?SL.on.i?1:3:2:7)}return a.apply(this,arguments)};lzOn('slots',()=>{const w=slEnd;slEnd=function(m,v){if(v>0)csnGest(4);return w.apply(this,arguments)}})}
// a code typed where boats are joined can belong to somebody who is in the hotel or a casino: then you go to them there, not to the dock to wait for a boat (Dec 28). Only the one longest aboard counts: who stays upstairs while the captain leaves is no reason to turn back
{const a=netNews;netNews=function(){const c=NET.want;if(c&&NET.up&&!CN.go&&!M.bt&&!G.on&&!MR.on&&(!MG.on||WDK.on)&&R3){const q=[...NET.crew].filter(([i,p])=>i!==NET.id&&!p.aw&&p.bt).sort((x,y)=>num(x[1].j,0,9e15)-num(y[1].j,0,9e15))[0]?.[1];if(q&&Array.isArray(q.cs)&&num(q.cs[0],0,9)>0){NET.want='';csnGuestIn(c);return}}return a.apply(this,arguments)}}
LVS.add('cs');
{const a=pub;pub=function(){a();if(M.bt&&(csnIn()>0&&csnIn()<3||IC.on||MR.on))netSend()}}
