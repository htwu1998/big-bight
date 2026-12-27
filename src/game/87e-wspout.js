// ───────── Heading out, and changing sport on the water ───────── from the desk you walk down the float and step aboard, she backs out of her berth and runs for the open bay (three shots, a button skips them).
// Once out there you may change from the wave to the parachute and back without going home: the boat stops, you sit on the stern a moment, and the next one begins where she lies (Rick, Dec 26)
document.head.append(Object.assign(document.createElement('style'),{textContent:'#wspf{position:absolute;inset:0;background:#0b0714;opacity:0;pointer-events:none;transition:opacity .24s}#wspf.on{opacity:1}#wspx{white-space:nowrap}body.wspq #wk,body.wspq #ms{display:none}'}));
function wspFade(f){let e=$('wspf');if(!e){e=el('div');e.id='wspf';$('miniv').prepend(e)}e.classList.add('on');clearTimeout(WSP.ft);WSP.ft=setTimeout(()=>{e.classList.remove('on');if(WSP.on)f()},270)}
// which opening, if any: out from the berth, a moment on the stern between two sports, or none when you go again
function wspOpen(k){const v=WSP.via,b=k==='wake'||k==='sail',o=!b?'':v?'aboard':WSP.sea?'':'out';WSP.via=0;WSP.sea=b?1:0;return o}
// ── the shots ── each has a length, what it sets up, and what it does every frame. The boat is steered by hand (b.at); u is the time in the shot
const wspRun=(p,ph,v)=>{const r=p.userData.rig;r.free=1;bodyRun(r,ph,v)},wspSeat=(q,p,x,z,h)=>{q.b.g.add(p);p.position.set(x,.405,z);p.rotation.set(0,h,0);q.crew.push([p,null])};
const WSQ={
 // down the float, over the side, sit
 board:{T:k=>k==='sail'?6.2:5.2,start(q){q.b.at=[-13.05,-32.2,0];q.b.v=0;for(const p of q.ps){MG.g.add(p);p.position.set(0,-9,0)}},
  tick(q,u,dt){const K=[[0,-10.35,.585,-27.9],[2.7,-11.25,.585,-31.75],[3.05,-11.45,.585,-32.05],[3.5,-11.98,1.05,-32.05],[3.95,-12.6,.44,-32.05],[4.6,-13.1,.44,-32.0]];
   q.ps.forEach((p,i)=>{const t=clamp(u-i*1.05,0,4.6);let j=1;while(j<K.length-1&&t>K[j][0])j++;const a=K[j-1],b=K[j],f=clamp((t-a[0])/(b[0]-a[0]),0,1),hop=j===3||j===4,y=lerp(a[2],b[2],f)+(hop?Math.sin(f*Math.PI)*.16:0),h=Math.atan2(b[1]-a[1],-(b[3]-a[3])),X=lerp(a[1],b[1],f),go=t<4.6&&u>=i*1.05;
    p.visible=u>=i*1.05-.4;p.position.set(X-WSP.ox,y+(j>3?q.b.y:0),lerp(a[3],b[3],f)-WSP.oz);q.h[i]=q.h[i]===undefined?h:q.h[i]+nrm(h-q.h[i])*(1-Math.exp(-dt*9));p.rotation.set(0,-q.h[i],0);q.ph[i]=(q.ph[i]||0)+dt*(go?hop?5.5:7.2:0);if(go)wspRun(p,q.ph[i],hop?.72:.36);else bodyStand(p.userData.rig,u)});
   const f=smooth3(0,6,u);return[[lerp(-10.7,-11.6,f),lerp(2.25,2.0,f),lerp(-38.0,-37.5,f)],[lerp(-11.2,-12.5,f),1.2,-31.2],44]}},
 // astern out of the berth, then the bow comes round to the west
 away:{T:()=>7.4,start(q){q.b.at=[-13.05,-32.2,0];q.b.v=0;wspSeat(q,q.ps[0],-.92,.15,-Math.PI/2);if(q.ps[1])wspSeat(q,q.ps[1],.92,1.05,Math.PI/2)},
  tick(q,u,dt){const b=q.b,a=b.at;q.v=u<3.6?-3.8*smooth3(.2,1.2,u)*smooth3(3.7,2.9,u):6.5*smooth3(3.6,5.2,u);q.w=u<3.6?-.12*smooth3(1.6,3.4,u):-.62*smooth3(3.6,4.6,u);const f=smooth3(0,7.4,u);return[[lerp(-16.8,-17.2,f),lerp(1.9,2.3,f),-37.6],[a[0],1.0,a[1]],lerp(48,40,f)]}},
 // the open bay: she comes up on her wake with the pier astern
 run:{T:()=>5.4,start(q){q.b.at=[-26,-62,-.32];q.b.v=6.5;q.b.tr=[];q.v=9;q.w=0},
  tick(q,u){const a=q.b.at,f=smooth3(0,5.4,u),h=a[2]+lerp(-.62,.75,f),r=lerp(9.5,7.6,f);q.v=9;q.w=.05;return[[a[0]+Math.sin(h)*r,lerp(1.5,2.5,f),a[1]-Math.cos(h)*r],[a[0],1.15,a[1]],50]}},
 // between two sports: she lies still, you sit on the platform with your feet over the edge
 aboard:{T:()=>3.8,start(q){const [x,z,h]=wspPath(q.b.s);q.b.at=[x,z,h];q.b.v=2.4;q.b.tr=[];q.v=.5;q.w=0;const L=q.k==='wake'?[[q.ps[0],-.35]]:[[q.ps[0],-.40],[q.ps[1],.40]];for(const [p,x] of L)if(p){q.b.g.add(p);p.position.set(x,-.20,3.88);p.rotation.set(0,Math.PI,0);q.sit.push(p)}
   if(q.k==='wake'){q.brd=wsfBoard();q.b.g.add(q.brd);q.brd.position.set(-.35,.02,4.42);q.brd.rotation.y=Math.PI/2}else{q.can=wpsCanopy();q.can.scale.set(.16,.05,.16);q.can.position.set(0,1.28,2.75);q.b.g.add(q.can)}},
  tick(q,u){q.sit.forEach((p,i)=>wspSit(p.userData.rig,u+i*1.7,.50,q.k==='sail'?k=>V3(k*.26,1.42,.02):null));if(q.brd)q.brd.position.y=.02-q.b.y+Math.sin(u*2)*.015;const a=q.b.at,h=a[2]+Math.PI+lerp(.75,.25,smooth3(0,3.8,u)),r=lerp(8.4,6.6,smooth3(0,3.8,u));return[[a[0]+Math.sin(h)*r,1.75,a[1]-Math.cos(h)*r],[a[0]-Math.sin(a[2])*2.6,.85,a[1]+Math.cos(a[2])*2.6],46]}}};
function wspSeq(o,k){const q=WSP.q={k,L:o==='out'?['board','away','run']:['aboard'],i:-1,u:0,ps:[],h:[],ph:[],crew:[],sit:[],b:WSP.b,v:0,w:0};document.body.classList.add('wspq');if(PPL.ok){const me=wspMe();shady(me);try{wspVest(me,'#e2407f')}catch(e){}q.ps.push(me);if(k==='sail'){const p=person(PYL(4,{top:3,bot:0,boot:1,print:5,shirt:6,pants:4}),'stand',{small:1});shady(p);try{wspVest(p,'#f08a1c')}catch(e){}q.ps.push(p)}}
 wspBtns([[tr('Skip','跳过'),()=>wspSeqEnd(),1]]);wspShot(0);$('mc').textContent=o==='out'?'':k==='wake'?tr('Board in the water, hands on the rope','板子下水，抓好绳子'):tr('Harness on, and up you go','系好安全带，准备升空')}
function wspShot(i){const q=WSP.q;q.i=i;q.u=0;WSQ[q.L[i]].start(q);wspSeqTick(0,U.uT.value)}
function wspSeqTick(dt,t){const q=WSP.q,s=WSQ[q.L[q.i]],b=q.b;q.u+=dt;q.v??=0;const a=b.at;WSP.ox=a[0];WSP.oz=a[1];
 const [c,l,fov]=s.tick(q,q.u,dt);a[2]+=q.w*dt;a[0]+=Math.sin(a[2])*b.v*dt;a[1]-=Math.cos(a[2])*b.v*dt;WSP.ox=a[0];WSP.oz=a[1];wspBoatMove(b,dt,t,q.v);for(const [p,hd] of q.crew)wspSit(p.userData.rig,t+1,.36,hd);wspBob(t);
 const C=MG.cam;C.position.set(c[0]-WSP.ox,Math.max(.4,c[1]),c[2]-WSP.oz);C.up.set(0,1,0);C.lookAt(l[0]-WSP.ox,l[1],l[2]-WSP.oz);C.fov=fov*(WSP.asp<.8?1.35:1);C.near=.08;C.updateProjectionMatrix();C.updateMatrixWorld();WSP.sy=.8;
 if(!q.cut&&q.u>s.T(q.k)-.27){q.cut=1;if(q.i+1<q.L.length)wspFade(()=>{if(WSP.q===q&&!q.end){q.cut=0;wspShot(q.i+1)}});else wspSeqEnd()}}
function wspSeqEnd(){const q=WSP.q;if(!q||q.end)return;q.end=1;q.cut=1;wspBtns([]);wspFade(()=>{if(WSP.q!==q)return;wspSeqFree();$('mc').textContent='';wspGo(q.k)})}
function wspSeqFree(){const q=WSP.q;if(!q)return;WSP.q=null;document.body.classList.remove('wspq');for(const p of q.ps){p.removeFromParent();freeP(p)}for(const o of [q.brd,q.can])if(o){o.removeFromParent();freeP(o)}q.b.at=null}
// ── another sport without going home ──
function wspMenu(){if(!WSP.on||WSP.q||PYV.q)return;const L=['wake','sail','yak','jet','surf'].filter(k=>k!==WSP.k),over=!$('mres').hidden;if(WSP.k==='wake'&&!over&&WSF.st==='ride'&&!WSF.rope&&!WSF.spin)wsfTake();WSP.key={};PR.mv=[0,0];$('mres').hidden=true;const sea=WSP.k==='wake'||WSP.k==='sail';
 pyTalk([[sea?tr('Skipper','船长'):tr('Beach desk','沙滩预约处'),sea?tr('What next? For the wave or the parachute we stay right out here. The kayak, the jet ski and the surf boards are inshore, I run you in.','接下来玩什么？冲浪和拖伞就在这儿换，不用回去。皮划艇、摩托艇和冲浪板在岸边，我送你过去。'):tr('Fancy a change? The boat leaves from the float beside you.','换个玩法？船就从旁边的浮台出发。'),[...L.map(k=>`${tr(...MINI[k].n)}${tr(', ','，')}$${WSP.fee[k]}`),tr('Carry on','接着玩')]]],c=>{if(c>=0&&c<L.length&&wspSwitch(L[c]))return;if(over&&WSP.on)$('mres').hidden=false})}
function wspSwitch(k){if(S.cash<WSP.fee[k]){say(tr(`${MINI[k].n[0]} is $${WSP.fee[k]}. You have ${money(S.cash)}.`,`${MINI[k].n[1]}要 $${WSP.fee[k]}，你现在有 ${money(S.cash)}。`),1);return 0}
 // the points of a surf you break off still count
 if(WSP.k==='wake'){const n=Math.round(WSF.pts);if(n>mBest('wake')){S.mini={...S.mini,wake:n};save()}}WSP.s0=WSP.b?.s;wspFade(()=>{WSP.via=WSP.b&&(k==='wake'||k==='sail')?1:0;wspBook(k,WSP.back)});return 1}
function wspBar(){if($('wspx'))return;const b=el('button','pill',tr('Switch','换项目'));b.id='wspx';b.onclick=e=>{e.stopPropagation();snd.click();wspMenu()};$('mq').after(b)}
{const mo=$('mot').onclick;$('mot').onclick=e=>WSP.on?wspMenu():mo(e)}
