// ───────── One menu for the table ───────── friends who dine together sit on chairs of their own, and there is one menu book: whoever holds it orders, then hands it on. The others see it go from hand to hand, and can ask for it.
// mp = [my chair (0..5 round the table), 0 no menu / 1 holding it / 2 handing it over, the chair it goes to, when, when I last asked for it, 1 while it is open in my hands]. Alone at the table nothing changes
const MPS={seat:0,st:1,to:-1,at:0,ask:0,got:0,heard:{},bk:null,lone:0,sig:''},MPT=1150;
// the chairs: 0 is the one the table keeps free for you, then on round the table. Each of you sees the own chair as that one
const mpChair=r=>{const s=r===0||r===1||r===5?1:-1,q=r===1||r===2?.85:r===4||r===5?-.85:0;return[DN.x+s*(r?.88:1.02),DN.z+q,s*Math.PI/2,s]},mpHold=r=>{const [x,z,,s]=mpChair(r);return V3(x-s*.37,PYD.d1+.87,z)};
const mpMates=()=>PY.on?[...YN.m.entries()].filter(([,m])=>Array.isArray(m.q?.mp)&&m.t?.k!==9).map(([id,m])=>({id,m,nm:m.nm2||tr('A friend','朋友'),s:num(m.q.mp[0],0,5)|0,st:num(m.q.mp[1],0,2)|0,to:num(m.q.mp[2],-1,5)|0,at:num(m.q.mp[3],0,9e15),ask:num(m.q.mp[4],0,9e15),op:num(m.q.mp[5],0,1)|0,j:num(m.q.j,0,9e15)})):[];
// where a friend's chair is on your screen
const mpRing=s=>DN.on?((s-MPS.seat+6)%6||1):s,mpPub=()=>{M.last='';pub()},mpSet=o=>{Object.assign(MPS,o,{at:Date.now()});mpPub();mpUi()};
{const y=ynMe;ynMe=()=>({...y(),mp:DN.on?[MPS.seat,MPS.st,MPS.to,MPS.at,MPS.ask,$('dnm')?1:0]:null})}
// a friend at the table sits on the chair, wherever they stood when they sat down
{const h=ynHear;ynHear=()=>{h();if(!PY.on)return;for(const f of mpMates()){const [x,z,ry]=mpChair(mpRing(f.s)),t=f.m.t;t.x=x;t.z=z;t.y=PYD.d1;t.h=ry;t.k=1}}}
function mpBook(){const g=new THREE.Group(),K=new PYKit();K.cush('gloss',.150,.014,.225,0,.007,0,'#f4efe4',0,0,.005);K.box('matte',.136,.004,.210,.002,.007,0,'#fffdf6');K.box('steel',.150,.0014,.020,0,.0148,.085,'#b87333');K.box('steel',.060,.0014,.006,0,.0148,-.03,'#b87333');K.box('steel',.040,.0014,.006,0,.0148,-.05,'#b87333');K.build(g);g.traverse(m=>m.userData.keep=1);return g}
const mpSmo=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
// ── who has it ──
const mpHolder=L=>L.find(f=>f.st===1)||L.find(f=>f.st===2),mpName=L=>{const f=mpHolder(L)||L.find(x=>x.st===2);return f?f.nm:''};
function mpPass(f){if(!DN.on||MPS.st!==1||!f)return;$('dnm')?.remove();MNB.lf=null;MPS.pt=Date.now();mpSet({st:2,to:f.s});snd.hiss(.14,1300,.12,.7);$('mc').textContent=tr(`You hand ${f.nm} the menu`,`你把菜单递给 ${f.nm}`);dnTable()}
function mpAsk(){const L=mpMates(),n=mpName(L);MPS.ask=Date.now();mpPub();snd.click();$('mc').textContent=n?tr(`You ask ${n} for the menu`,`你向 ${n} 要菜单`):'';const b=$('dnb')?.querySelector('[data-mp=ask]');if(b){b.disabled=true;setTimeout(()=>{if(b.isConnected)b.disabled=false},4000)}}
// the buttons at the table and in the book say who has the menu
function mpUi(){if(!DN.on)return;const L=mpMates(),bar=$('dnb'),bk=$('dnm');if(!L.length)return;
 if(bar){bar.querySelectorAll('[data-mp]').forEach(e=>e.remove());const mb=[...bar.children].find(b=>b.dataset.mn||b.textContent===tr('Menu','看菜单')||b.dataset.was);if(mb){mb.dataset.mn=1;mb.hidden=MPS.st!==1}
  const add=(t,f,k)=>{const b=el('button','go alt',t);b.dataset.mp=k;b.onclick=e=>{e.stopPropagation();snd.click();f()};bar.insertBefore(b,mb?.nextSibling||null);return b};
  if(MPS.st===1)for(const f of L.filter(x=>x.st===0).sort((a,b)=>b.ask-a.ask).slice(0,2))add(tr(`Menu to ${f.nm}`,`菜单给 ${f.nm}`),()=>mpPass(f),'to');else if(MPS.st===0){const n=mpName(L);if(n)add(tr(`Ask ${n} for the menu`,`向 ${n} 要菜单`),mpAsk,'ask')}}
 if(bk&&MPS.st===1){const t=bk.querySelector('.bt0');if(t){t.querySelectorAll('[data-mp]').forEach(e=>e.remove());for(const f of L.filter(x=>x.st===0).sort((a,b)=>b.ask-a.ask).slice(0,2)){const b=el('button','',tr(`Hand to ${f.nm}`,`递给 ${f.nm}`));b.dataset.mp='to';b.onclick=e=>{e.stopPropagation();mpPass(f)};t.insertBefore(b,t.lastChild)}}}}
{const s0=dnSit;dnSit=()=>{const was=DN.on;s0();if(!DN.on||was)return;const L=mpMates(),used=new Set(L.map(f=>f.s));let s=0;while(used.has(s)&&s<5)s++;Object.assign(MPS,{seat:s,st:mpHolder(L)?0:1,to:-1,at:Date.now(),ask:0,got:0,heard:{},lone:0});mpPub();if(MPS.st!==1){$('dnm')?.remove();MNB.lf=null;$('mc').textContent=tr(`${mpName(L)} has the menu`,`菜单在 ${mpName(L)} 手里`);dnTable()}else mpUi()};
 const m0=dnMenu;dnMenu=function(dir){if(DN.on&&MPS.st!==1&&mpMates().length){const n=mpName(mpMates());$('mc').textContent=n?tr(`${n} has the menu`,`菜单在 ${n} 手里`):'';if(!$('dnb'))dnTable();return}m0.call(this,dir);mpUi()};
 const t0=dnTable;dnTable=function(){t0.apply(this,arguments);mpUi()};
 const u0=dnUp;dnUp=()=>{const was=DN.on;u0();if(was&&!DN.on){MPS.st=1;MPS.seat=0;mpPub()}}}
// ── the turns ── several times a second: who sits where, who holds it, what comes my way
function mpTurn(){if(!PY.on)return;const L=mpMates(),now=Date.now();{const o=DN.on&&$('dnm')?1:0;if(o!==MPS.op){MPS.op=o;if(DN.on&&L.length)mpPub()}}
 // a friend dining on a chair where one of the ship's guests sits: the guest makes room
 for(const c of PY.cr||[])if(c.d[0]==='dine'&&c.g){const hit=L.some(f=>{const [x,z]=mpChair(mpRing(f.s));return Math.hypot(x-c.d[1],z-c.d[3])<.3});c.g.position.y=hit?-40:PYD.d1}
 if(!DN.on||!L.length){if(DN.on&&MPS.st!==1){MPS.st=1;mpPub();dnTable()}return}
 // two on one chair, or two with a menu: the one who came aboard later gives way
 const first=f=>f.j<M.j||f.j===M.j&&String(f.id)<String(NET.id||'');for(const f of L)if(f.s===MPS.seat&&first(f)){const used=new Set(L.map(x=>x.s));let s=0;while(used.has(s)&&s<5)s++;MPS.seat=s;mpPub()}
 if(MPS.st===1&&L.some(f=>f.st===1&&first(f))){$('dnm')?.remove();MNB.lf=null;mpSet({st:0});dnTable()}
 // it comes to me
 for(const f of L)if(f.st===2&&f.to===MPS.seat&&f.at!==MPS.got&&now-f.at<8000){MPS.got=f.at;MPS.in={f,t:now};snd.hiss(.14,1300,.12,.7);setTimeout(()=>{MPS.in=null;if(!DN.on)return;mpSet({st:1,to:-1});snd.tone(740,.10,'triangle',.13,880);$('mc').textContent=tr(`${f.nm} hands you the menu`,`${f.nm} 把菜单递给你`);if(!WAI.b&&!WAI.bill&&!WAI.paid&&!$('dnm'))dnMenu();else dnTable()},MPT)}
 // I handed it on: it is theirs once they have it, mine again if they got up
 if(MPS.st===2){const f=L.find(x=>x.s===MPS.to);if(f?.st===1||f&&now-MPS.at>MPT+2500)mpSet({st:0,to:-1});else if(!f&&now-MPS.at>MPT)mpSet({st:1,to:-1})}
 // nobody has it: the one on the lowest chair picks it up
 if(MPS.st===0&&!MPS.in&&!mpHolder(L)){MPS.lone=MPS.lone||now;if(now-MPS.lone>1800&&L.every(f=>f.s>MPS.seat)){MPS.lone=0;mpSet({st:1,to:-1})}}else MPS.lone=0;
 // somebody asks for it
 for(const f of L){const a=MPS.heard[f.id];if(a===undefined){MPS.heard[f.id]=f.ask;continue}if(f.ask!==a){MPS.heard[f.id]=f.ask;if(MPS.st===1&&f.st===0){snd.tone(660,.10,'triangle',.14,880);say(tr(`${f.nm} asks for the menu`,`${f.nm} 想看菜单`));mpUi()}}}
 const sig=MPS.st+'|'+L.map(f=>f.s+':'+f.st+':'+f.nm).join();if(sig!==MPS.sig){MPS.sig=sig;if($('dnb')&&!$('dnm'))dnTable();else mpUi()}}
setInterval(mpTurn,250);
// ── what you see ── the book in the hands that hold it, on its way across the table, or by your own plate
function mpDraw(){const L=mpMates(),now=Date.now();if(!PY.on||!PY.g||!L.length&&!MPS.bk)return;let p=null,ry=0,tilt=0;const mine=mpHold(0),flight=(a,b,t0)=>{const u=mpSmo((now-t0)/MPT);p=a.clone().lerp(b,u);p.y+=.10*Math.sin(Math.PI*u);tilt=.5*(1-u)};
 if(DN.on&&MPS.in)flight(mpHold(mpRing(MPS.in.f.s)),mine,MPS.in.t);else if(DN.on&&MPS.st===2&&now-MPS.at<MPT+400)flight(mine,mpHold(mpRing(MPS.to)),MPS.at);
 else if(DN.on&&MPS.st===1){if(!$('dnm')){p=V3(DN.px+.05,PYD.d1+.781,DN.z+.36);ry=.25}}
 else{const f=L.find(x=>x.st===2&&now-x.at<MPT+400)||L.find(x=>x.st===1);if(f){const a=mpHold(mpRing(f.s));if(f.st===2){const me=DN.on&&f.to===MPS.seat;if(!me)flight(a,mpHold(mpRing(f.to)),f.at)}else if(f.op){p=a;tilt=.75;ry=mpChair(mpRing(f.s))[2]}else{/* closed, beside their plate */const [x,z,r0,sd]=mpChair(mpRing(f.s));p=V3(x-sd*.62,PYD.d1+.781,z+.34);ry=r0+.25}}}
 if(!p||!L.length){if(MPS.bk)MPS.bk.visible=false;return}const b=MPS.bk&&MPS.bk.parent===PY.g?MPS.bk:(MPS.bk=mpBook(),PY.g.add(MPS.bk),MPS.bk);b.visible=true;b.position.copy(p);b.rotation.set(0,ry,0);b.rotateX(-tilt)}
// the arms of a friend who reads it, hands it on or takes it
function mpPose(m){const q=m.q?.mp,r=m.g?.userData.rig;if(!Array.isArray(q)||!r||m.t?.k!==1)return;const st=num(q[1],0,2)|0,now=Date.now(),at=num(q[3],0,9e15),h=.51,A=(S,p,dr,nn)=>{r.reach(S+' UpperArm',S+' Forearm',S+' Hand',p,V3((S==='L'?-1:1)*.9,-.6,.3));r.hand(S,dr,nn,.5,.35)};
 const inc=mpMates().find(f=>f.st===2&&f.to===(num(q[0],0,5)|0)&&now-f.at<MPT);
 if(st===1&&num(q[5],0,1)){for(const S of 'LR'){const k=S==='L'?-1:1;A(S,V3(k*.085,h+.36,-.37),V3(-k*.3,.3,-1),V3(-k*.8,-.5,.2))}r.done()}
 else if(st===2&&now-at<MPT){const u=mpSmo((now-at)/MPT),e=Math.sin(Math.PI*Math.min(1,u*1.15));A('R',V3(lerp(.10,.05,e),h+.36+.10*e,lerp(-.37,-.72,e)),V3(0,.2,-1),V3(-1,-.2,0));r.done()}
 else if(inc){const u=mpSmo((now-inc.at)/MPT),e=u*u;A('R',V3(.10,h+.34+.08*e,lerp(-.30,-.66,e)),V3(0,.2,-1),V3(-1,-.2,0));r.done()}}
{const y=ynPose;ynPose=(m,dt)=>{y(m,dt);if(PY.on)mpPose(m)};const P=PLAY.partyyacht,tk=P.tick,fr=pyFree;P.tick=function(dt){tk.call(this,dt);if(PY.on)mpDraw()};pyFree=()=>{MPS.bk=null;MPS.in=null;fr()}}
document.head.append(Object.assign(document.createElement('style'),{textContent:'#dnm .bt0 [data-mp]{margin-right:8px;white-space:nowrap}'}));
