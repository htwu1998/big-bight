// ───────── A friend with the net ───────── somebody's fish comes up: a friend aboard takes the net or the gaff, stands beside them at the rail and lands it (Nick, Dec 28). On every boat you share; with a friend there the deckhand stands back
// The game of the angler has the last word. nw = [which fight, kind, weight ×10, 1 coming up 2 in reach 3 landed, who helps], nh = [whose fish, which fight, 1 ready 2 now]
// NHLP.me = the fish I help with: {id, o, n, k, w, net, st, P: the way there, at}. In reach is further out than you get it alone (9 ft): that is what the help is worth. Nobody has to wait for a helper, a fish wound all the way in lands as always
const NHLP={n:0,F:null,nw:null,me:null,out:null,an:null,told:'',FAR:70,RCH:24};
const nhPals=()=>M.bt&&G.on&&!PY.on&&dkwUse()?aboard().filter(p=>!p.sameTab&&pz(p).md!==7&&!pz(p).aw):[];
const nhNear=F=>F.out<Math.max(NHLP.RCH,(G.q.gaff||9)+12)&&F.d<14&&!F.over&&!G.jump&&F.v<2&&(F.spent||F.st<.36||F.P<G.q.drag*.8)&&!(G.lion&&G.lion.wait<=0);
// "Only what the moment needs" hides the news while you fish, and what your helper says is news you need now: it stays bright for six seconds
let nhBright=0;const nhSay=t=>{feed(t);document.body.classList.add('nhs');clearTimeout(nhBright);nhBright=setTimeout(()=>document.body.classList.remove('nhs'),6000)};
// ── your own fish ──
function nhAsk(){const F=G.mode==='fight'&&G.F;if(F&&F!==NHLP.F){NHLP.F=F;NHLP.n=NHLP.n%9999+1;LAN.hp=null}
 let q=null;if(F&&!F.over&&F.w>=1&&!(SP[F.k].protect&&F.w>18)&&shw('snh')&&landSpot()&&nhPals().length&&(F.out<NHLP.FAR||F.spent||LAN.hp))q=[NHLP.n,dfK().indexOf(F.k),Math.round(F.w*10),nhNear(F)?2:1,LAN.hp?dfNum({peer:LAN.hp.id}):0];
 else if(LAN.hp&&G.catch&&G.catch===NHLP.c)q=[...NHLP.last.slice(0,3),3,dfNum({peer:LAN.hp.id})];if(q)NHLP.last=q;if(!q&&LAN.hp&&G.mode!=='land'&&G.mode!=='card')LAN.hp=null;
 if(JSON.stringify(q)!==JSON.stringify(NHLP.nw)){NHLP.nw=q;pub()}}
function nhHear(){if(!G.on)return;const F=G.mode==='fight'&&G.F,me=dfMe();if(F&&NHLP.nw&&F===NHLP.F){const L=nhPals().filter(p=>{const h=pz(p).nh;return Array.isArray(h)&&h[0]===me&&h[1]===NHLP.n});if(LAN.hp&&!L.some(p=>p.peer===LAN.hp.id)){const net=useNet({sp:F.k,w:F.w});nhSay(tr(`${LAN.hp.nm} put the ${net?'net':'gaff'} down`,`${LAN.hp.nm} 放下了${net?'抄网':'搭钩'}`));LAN.hp=null}
  if(!LAN.hp&&L[0]){const p=L[0],net=useNet({sp:F.k,w:F.w});LAN.hp={id:p.peer,nm:nameOf(p),look:lookOf(pz(p).lk)};snd.tone(620,.07,'sine',.07,840);nhSay(net?tr(`${LAN.hp.nm} has the net ready. Bring it closer`,`${LAN.hp.nm} 拿好抄网了，往船边带`):tr(`${LAN.hp.nm} has the gaff ready. Bring it closer`,`${LAN.hp.nm} 拿好搭钩了，往船边带`));if(PPL.ok&&!calmUI.matches)lsCast()}
  const p=LAN.hp&&L.find(p=>p.peer===LAN.hp.id);if(p&&pz(p).nh[2]===2&&!G.pause&&nhNear(F)){G.hold=G.latch=false;landFish();return}nhAsk()}
 nhWatch()}
{const l0=landFish;landFish=()=>{const h=LAN.hp;l0();NHLP.c=h?G.catch:null;if(h&&G.catch){const w=landWay(G.catch);h.how=w==='net'?1:0;say(h.how?tr(`${h.nm}: got the net under it!`,`${h.nm}：抄到了！`):tr(`${h.nm}: gaff is in, I have it!`,`${h.nm}：钩住了，我来！`))}nhAsk()};
 const c0=showCatch;showCatch=c=>{c0(c);const h=LAN.hp;if(h&&c===NHLP.c){const t=$('tags'),b=el('b','',h.how?tr(`Netted by ${h.nm}`,`${h.nm} 抄的鱼`):tr(`Gaffed by ${h.nm}`,`${h.nm} 搭的钩`));t.append(b);t.hidden=false}};
 const s0=settle;settle=k=>{const r=s0(k);if(!G.catch&&LAN.hp){LAN.hp=NHLP.c=null;nhAsk()}return r};
 // the friend at the rail is the one in the picture, not a second time beside it
 const d0=drawMates;drawMates=dt=>{d0(dt);if(LAN.on&&LAN.hp){const m=M.mates.get(LAN.hp.id);if(m)m.g.visible=false}}}
// ── somebody else's fish ──
function nhList(){const L=[];if(!G.on||IC.on)return L;for(const p of nhPals()){const a=pz(p).nw;if(!Array.isArray(a)||a.length!==5||a.some(v=>!Number.isFinite(v)))continue;const k=dfK()[a[1]];if(!k)continue;const w=clamp(a[2]/10,.1,SP[k].rec*1.1);L.push({p,id:p.peer,o:dfNum(p),n:a[0],k,w,cf:+pz(p).cf>0?clamp(+pz(p).cf,.92,1.08):undefined,st:a[3],by:a[4],net:useNet({sp:k,w})})}return L}
const nhFree=()=>G.boat!=='kayak'&&!NHLP.me&&!DF.c&&!CB.on&&!CB.sit&&!BW.cl&&!BW.dn&&!bwUp()&&!GUN.on&&!DRN.on&&!FRE.self&&!FRE.dr&&!RH.r;
const nhWant=()=>nhFree()&&nhList().find(q=>q.st<3&&!q.by)||null;
const nhWord=q=>q.net?tr(`Net ${nameOf(q.p)}’s fish`,`帮${nameOf(q.p)}抄鱼`):tr(`Gaff ${nameOf(q.p)}’s fish`,`帮${nameOf(q.p)}搭钩`);
// the place at the rail beside them: a step to the left or the right of where the fish comes over, whichever is nearer to you
function nhPlace(q){const s=BOATS[G.boat].st[num(pz(q.p).st,0,BOATS[G.boat].st.length-1)|0],a=num(pz(q.p).a,-7,7)+(s.h||0);let b=null,m=1e9;for(const e of BOATS[G.boat].land||[]){const v=Math.abs(nrm(e[2]*Math.PI/180-a))*2.2+Math.hypot(e[0]-s.x,e[1]-s.z)*.35;if(v<m){m=v;b=e}}if(!b)return null;
 const h=b[2]*Math.PI/180,ox=Math.sin(h),oz=-Math.cos(h),inn=Math.max(.42,b[4]);let P=null,d=1e9;for(const t of [.75,-.75,1.15,-1.15,0]){const g=bwSnap(b[0]-ox*inn-oz*t,b[1]-oz*inn+ox*t,.6);if(!g||Math.hypot(g[0]-s.x,g[1]-s.z)<.45)continue;const e=Math.hypot(g[0]-FRE.x,g[1]-FRE.z)+(Math.abs(t)>1?.6:0);if(e<d){d=e;P=g}}return P&&{x:P[0],z:P[1],h}}
function nhGo(q){if(!q||NHLP.me||!nhFree())return;const back=!FRE.on;if(back)freOn();if(!FRE.on)return;freGlass0();const A=nhPlace(q);if(!A){if(back)freOff();return say(tr('There is no room beside them.','旁边站不下了。'))}
 const L=bwWay([FRE.x,FRE.z],[A.x,A.z]);let len=0,c=[FRE.x,FRE.z];for(const e of L){len+=Math.hypot(e[0]-c[0],e[1]-c[1]);c=e}NHLP.me={id:q.id,o:q.o,n:q.n,k:q.k,w:q.w,net:q.net,st:q.st,nm:nameOf(q.p),L,v:Math.max(2.6,len/2),A,back,t:0,op:1};NHLP.an=null;LV.hold=q.net?9:17;NHLP.out=[q.o,q.n,1];BW.arm=nhArm;snd.click();$('say').className='';pub();bwBar();nhPill()}
const freGlass0=()=>{FRE.glass=0;freSelf(0);if(DKW.on)dkwHose(0,1);$('frm').hidden=true};
function nhStrike(){const q=NHLP.me;if(!q||q.st!==2||q.L.length||NHLP.an)return;q.op=2;q.ot=0;NHLP.out=[q.o,q.n,2];snd.hiss(.12,1200,.22,.7);buzz(30);pub();bwBar()}
function nhEnd(walk=1){const q=NHLP.me;if(!q)return;NHLP.me=NHLP.an=null;NHLP.out=null;LV.hold=0;if(BW.arm===nhArm)BW.arm=null;NHLP.g?.removeFromParent();NHLP.g=null;if(NHLP.f){NHLP.f.removeFromParent();NHLP.f.traverse(o=>{if(o.isMesh&&o.material.userData.own)o.material.dispose()});NHLP.f=null}pub();if(walk&&q.back&&FRE.on)freOff();else if(FRE.on)bwBar()}
function nhWatch(){const q=NHLP.me;if(!q){const w=G.on&&G.mode!=='idle'&&G.mode!=='fight'&&G.mode!=='land'&&G.mode!=='card'&&!FRE.on&&nhWant(),k=w&&w.id+w.n;if(k&&NHLP.told!==k){NHLP.told=k;nhSay(tr(`${nameOf(w.p)} has a fish coming up. Reel in and you can help with the ${w.net?'net':'gaff'}`,`${nameOf(w.p)} 的鱼快上来了，收好线就能去帮忙${w.net?'抄鱼':'搭钩'}`))}return}
 if(NHLP.an)return;const a=nhList().find(e=>e.id===q.id&&e.n===q.n);if(!a){say(tr('That fish is gone.','那条鱼没了。'));return nhEnd()}if(a.by&&a.by!==dfMe()){say(tr('Somebody else has the net already.','已经有人拿网了。'));return nhEnd()}
 if(a.st===3){if(a.by!==dfMe())return nhEnd();NHLP.an={t:0};q.L=[];q.op=1;NHLP.out=null;snd.splash(.9);buzz([40,30,90]);learn('hands',6+4*Math.min(4.2,Math.log(1+q.w)),'help');say(q.net?tr(`You netted ${q.nm}’s ${lc(SP[q.k].n)}, ${lbs(q.w)}!`,`你帮${q.nm}抄上来一条${SP[q.k].n}，${lbs(q.w)}！`):tr(`You gaffed ${q.nm}’s ${lc(SP[q.k].n)}, ${lbs(q.w)}!`,`你帮${q.nm}搭上来一条${SP[q.k].n}，${lbs(q.w)}！`));pub();return bwBar()}
 if(a.st!==q.st){q.st=a.st;if(a.st===2&&!q.L.length){snd.tone(720,.08,'sine',.08,980);buzz(25)}bwBar()}}
XPW.help=['hands','helped a friend land it','帮朋友上鱼'];
BW.acts.push(()=>{const q=NHLP.me;if(q)return NHLP.an?null:[...(q.st===2&&!q.L.length?[[q.net?tr('Net it now!','下网！'):tr('Gaff it now!','下钩！'),nhStrike,1]]:[]),[q.net?tr('Put the net down','放下抄网'):tr('Put the gaff down','放下搭钩'),()=>nhEnd()]];const w=nhWant();return w?[[nhWord(w),()=>nhGo(w),1]]:null});
function nhPill(){let p=NHLP.pill;if(!p){p=NHLP.pill=el('button');p.id='nhp';p.hidden=true;p.innerHTML=hic('fish')+'<b></b>';p.onclick=()=>{const q=nhWant();if(q&&(FRE.on||freOk()))nhGo(q)};$('fishv').append(p)}const q=!FRE.on&&freOk()&&nhWant();if(p.hidden===!!q)p.hidden=!q;if(q){const t=nhWord(q);if(p.lastChild.textContent!==t)p.lastChild.textContent=t}}
// ── on the way there, and with the pole in your hands ──
function nhStep(dt){const q=NHLP.me;if(!q)return;if(!FRE.on||G.mode!=='idle')return nhEnd(0);q.t+=dt;if(q.L.length){FRE.mx=FRE.mz=0;let go=q.v*dt;while(go>0&&q.L.length){const e=q.L[0],d=Math.hypot(e[0]-FRE.x,e[1]-FRE.z);if(d<=go){FRE.x=e[0];FRE.z=e[1];go-=d;q.L.shift()}else{FRE.x+=(e[0]-FRE.x)/d*go;FRE.z+=(e[1]-FRE.z)/d*go;go=0}}const f=freFloor(FRE.x,FRE.z,FRE.y);if(f!==null){FRE.ty=f;FRE.y=lerp(FRE.y,f,1-Math.exp(-dt*12))}FRE.stuck=0;FRE.fy=0;
   if(!q.L.length){if(q.st===1)say(tr('Wait until the fish is beside the boat.','等鱼到了船边再动手。'));bwBar()}}
 else if(!NHLP.an&&Math.hypot(FRE.x-q.A.x,FRE.z-q.A.z)>1.6)return nhEnd(0);
 if(q.t<2.6||NHLP.an){const k=1-Math.exp(-dt*5);FRE.yaw=nrm(FRE.yaw+nrm(q.A.h-FRE.yaw)*k);FRE.pit=lerp(FRE.pit,NHLP.an?-.42:-.36,k)}
 if(q.op===2&&!NHLP.an&&(q.ot+=dt)>1.6){q.op=1;NHLP.out=[q.o,q.n,1];pub()}
 if(NHLP.an&&(NHLP.an.t+=dt)>NHT)nhEnd()}
const NHT=3.1,_nha=V3(),_nhb=V3(),_nhz=new THREE.Vector3(0,0,1);
// the pole in the body's own space: G0 where the front hand holds it, T0 the hook or the middle of the hoop. Ready, over the rail and down, then up again with the fish
function nhArm(r,m,g){const q=NHLP.me;if(!q)return;if(!NHLP.g||NHLP.g.userData.net!==q.net){NHLP.g?.removeFromParent();NHLP.g=gaffKit(q.net?1:0,1);delete DH.k[(q.net?'net':'gaff')+'0'];NHLP.g.userData.net=q.net}const P=NHLP.g,t=NHLP.an?NHLP.an.t:-1,s=Math.sin(G.t*2.2)*.012,rd=q.L.length?0:1,dn=t>=0?smooth3(0,.42,t)*(1-smooth3(.62,1.5,t)):q.op===2?.55:0,up=t>=0?smooth3(.62,1.5,t):0;
 const G0=_nha.set(lerp(.06,.02,up),lerp(1.16,1.34,up)-.18*dn+s,lerp(-.40,-.50,Math.max(dn,up))),T0=_nhb.set(lerp(.0,.02,up),lerp(lerp(1.52,1.16,rd),1.42,up)+s*2,lerp(lerp(-1.2,-1.72,rd),-1.36,up));/* flat enough that the butt of the pole passes under your chin, not through your eyes */T0.y=lerp(T0.y,.36,dn);T0.z=lerp(T0.z,-1.85,dn);
 const d=G0.clone().sub(T0).normalize();if(P.parent!==g)g.add(P);P.position.copy(T0);P.quaternion.setFromUnitVectors(_nhz,d);gripPole(r,'L',G0,d,{});gripPole(r,'R',G0.clone().addScaledVector(d,.42),d,{});r.done();
 if(t>.42){if(!NHLP.f){const f=NHLP.f=swimClone(q.k);f.visible=true;f.traverse(o=>{o.userData={...o.userData,keep:1,soft:1};if(o.isMesh)o.frustumCulled=false});g.add(f);NHLP.fl=dfLen(q.k,q.w)/(g.scale.x||1)}const f=NHLP.f,D=f.userData,L=NHLP.fl,own=D.own;{const w=L*girth(q.k,q.w,q.cf);f.scale.set(L,w,w)}if(own){own.uPh.value=G.t*16;own.uAm.value=.05+.10*Math.exp(-(t-.42)*.9)}
  if(q.net){f.rotation.set(0,.25,0);f.position.set(T0.x+(D.len||1)*.5*L,T0.y-.20,T0.z)}else{f.rotation.set(0,Math.PI/2,Math.PI/2-.12+.10*Math.sin(G.t*7)*Math.exp(-(t-.42)),'YXZ');f.position.set(T0.x,T0.y+L*.24-.04,T0.z)}
  if(t<1.2&&Math.random()<.5)dripAt(g.localToWorld(V3(T0.x,T0.y-.3,T0.z)))}}
{const s0=step;let n=0;step=dt=>{s0(dt);if(G.on){nhAsk();nhStep(dt);if((n+=dt)>.15){n=0;nhPill()}}};const h0=netNews;netNews=()=>{h0();nhHear()};
 const f0=freOff;freOff=q=>{if(NHLP.me)nhEnd(0);return f0(q)};const m0=openMapNow;openMapNow=(...a)=>{nhEnd(0);LAN.hp=NHLP.c=NHLP.nw=NHLP.F=null;if(NHLP.pill)NHLP.pill.hidden=true;return m0(...a)};
 const a=lvAll;lvAll=()=>({...a(),nw:M.bt&&G.on?NHLP.nw:null,nh:M.bt&&G.on?NHLP.out:null,cf:M.bt&&G.on?(G.F?G.F.cf:G.catch?G.catch.cf:null):null})}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#nhp{position:absolute;left:50%;transform:translateX(-50%);top:calc(98px + env(safe-area-inset-top));display:flex;align-items:center;gap:8px;min-height:46px;padding:0 18px 0 14px;border-radius:23px;background:var(--gari);color:#241003;font:700 18px/1 var(--cond),"PingFang SC",sans-serif;cursor:pointer;white-space:nowrap;max-width:calc(100vw - 24px);z-index:2;pointer-events:auto}#nhp[hidden]{display:none}#nhp svg.i{width:22px;height:22px}#fishv:has(#nhp:not([hidden])) #dfp{display:none}body.nhs[data-phase] #fishv #feed{opacity:1}@media(max-width:480px){#nhp{top:calc(150px + env(safe-area-inset-top))}}`}));
