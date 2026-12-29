// ───────── Two on a jet ski ───────── friends on the Avalon see each other ride. A ski a friend has taken is gone from the stern and out on the water, with its wake and its spray, and there is room for one more behind whoever drives
// js = [which ski, x ×10, z ×10, heading ×100, speed ×10, steering ×100, 0 drives 1 sits behind]
const JT={m:new Map(),pas:'',p2:null,n:'',sp:0,no:0};
// the rides of the others, as they were last heard
const jtAll=()=>YN.on||M.bt?ynAll().map(p=>({id:p.peer,q:pz(p),nm:nameOf(p)})).filter(e=>Array.isArray(e.q.js)&&e.q.js.length>=7).map(e=>{const j=e.q.js.map((v,i)=>num(v,-9999,9999));return{...e,k:clamp(Math.round(j[0]),0,2),x:j[1]/10,z:j[2]/10,h:j[3]/100,v:j[4]/10,st:clamp(j[5]/100,-1,1),s:j[6]?1:0,sig:e.q.js.join()}}):[];
const jtDrv=k=>[...JT.m.values()].find(o=>o.k===k),jtSec=k=>k>1?null:jtAll().find(e=>e.s&&e.k===k);
{const y0=ynMe;ynMe=()=>{const r=y0(),m=JS.me;return{...r,js:JS.on&&m?[m.k,Math.round(m.x*10),Math.round(m.z*10),Math.round(nrm(m.h)*100),Math.round(m.v*10),Math.round(m.st*100),JT.pas?1:0]:null}}}
// ── the one who sits behind ── knees outside the driver's, arms round the waist
function bodyPill(r,t=0,o={}){const hip=r.J[0].y,k0=o.k||0,v=o.v||0;stance(r,{lean:.17+v*.10,dip:hip-.55-(o.up||0),hz:.03,step:0,hd:-.12-v*.04,hy:-k0*.30+(1-v)*.18*Math.sin(t*.5),tw:-k0*.08,sw:-k0*.12,br:Math.sin(t*2.1+1)*.01});for(const s of 'LR'){const k=s==='L'?-1:1,a=r.J[r.i(s+' Foot')].clone();a.x=k*.345;a.z=-.30;r.reach(s+' Thigh',s+' Calf',s+' Foot',a,V3(k*.8,.40,-1));r.setW(r.i(s+' Foot'),new THREE.Quaternion());r.reach(s+' UpperArm',s+' Forearm',s+' Hand',V3(k*.135,.86-(s==='L'?.03:0),-.58),V3(k*1,-.55,.35));r.hand(s,V3(-k*.75,-.05,-.62),V3(-k*.62,-.1,.78),.75,.5)}r.done()}
const JTV=['#e2407f','#1f9cf0','#f08a1c','#6fcf5a'];
function jtSit(o,look,col){if(!PPL.ok)return;const p=person(look,'stand',{small:1});shady(p);p.position.set(0,.33,.90);p.traverse(q=>q.userData.keep=1);try{wspVest(p,col)}catch(e){}o.g.add(p);o.p2=p}
function jtUp(o){if(!o?.p2)return;o.p2.removeFromParent();freeP(o.p2);o.p2=null}
// ── a friend's ski ──
function jtNew(e){const o=skiOne(e.k,e.x,e.z,e.h);o.g.rotation.order='YXZ';o.g.add(...skiModel(e.k));o.w=wakeMesh();o.w.scale.set(.4,1,.4);o.f=skiFoam();o.g.add(o.f);o.w.userData.keep=o.f.userData.keep=1;scene.add(o.g,o.w);if(PPL.ok){skiRider(o,lookOf(e.q.lk));try{wspVest(o.p,JTV[1])}catch(q){}}const t=nameTag(e.nm,'#ffd98a');if(t){t.position.y=2.15;t.userData.keep=1;o.g.add(t);o.tag=t}o.v=e.v;return o}
function jtFree(o){jtUp(o);if(o.p){o.p.removeFromParent();freeP(o.p)}o.g.removeFromParent();o.w.removeFromParent();o.w.geometry.dispose();o.w.material.dispose();o.f.geometry.dispose();o.f.material.dispose();if(o.tag){o.tag.material.map?.dispose();o.tag.material.dispose()}}
// where it is by now: the news is up to a fifth of a second old
function jtAim(o,e,dt){if(o.sig!==e.sig){o.sig=e.sig;o.age=0}o.age=Math.min(.7,(o.age||0)+dt);const d=e.v*(o.age+.08);return[e.x+Math.sin(e.h)*d,e.z-Math.cos(e.h)*d]}
function jtMove(o,e,dt){const [x,z]=jtAim(o,e,dt),far=Math.hypot(x-o.x,z-o.z);if(far>25){o.x=x;o.z=z;o.h=e.h;o.v=e.v;o.tr=[]}const k=1-Math.exp(-dt*6);o.v=lerp(o.v,e.v,k);o.h=nrm(o.h+nrm(e.h-o.h)*k);o.x=lerp(o.x,x,1-Math.exp(-dt*4));o.z=lerp(o.z,z,1-Math.exp(-dt*4));JT.no=1;try{JT.sm(o,dt,e.v<-.1?-1:clamp(e.v/JSK[e.k].v+.15*(e.v>.6),0,1),e.st,U.uT.value)}finally{JT.no=0}}
// while you sit behind, the ski goes where the driver takes it
{const s0=skiMove;JT.sm=s0;skiMove=(o,dt,th,st,t)=>{if(JT.pas&&o===JS.me){const e=jtAll().find(q=>q.id===JT.pas);if(e)return jtMove(o,e,dt)}return s0(o,dt,th,st,t)};
 const p0=skiPush;skiPush=o=>{if(JT.pas&&o===JS.me||o.hide)return 0;let b=0;if(o===JS.me)for(const q of JT.m.values()){const dx=o.x-q.x,dz=o.z-q.z,d=Math.hypot(dx,dz)||.01;if(d<2.3){o.x+=dx/d*(2.3-d);o.z+=dz/d*(2.3-d);b=Math.max(b,Math.abs(o.v-q.v)*.6);o.v*=.93}}return Math.max(b,p0(o))};const sp=skiSpray;skiSpray=(o,...a)=>{if(!o.hide)sp(o,...a)}}
// ── getting on behind a friend ──
const jtNear=o=>Math.hypot(o.x,o.z-26)<48;
function jtRide(id){const o=JT.m.get(id),e=jtAll().find(q=>q.id===id&&!q.s);if(!o||!e||JS.on||!PY.on)return;if(jtSec(o.k))return say(tr('Somebody is already sitting there.','后座已经有人了。'));if(!jtNear(o))return say(tr(`${e.nm} is too far out. Wait until they come back`,`${e.nm} 骑远了，等开回来再上`));JT.pas=id;JT.n=e.nm;skiRide(o.k);const m=JS.me;m.x=o.x;m.z=o.z;m.h=o.h;m.v=o.v;m.y=o.y;m.tr=[];if(m.p){m.p.removeFromParent();freeP(m.p);m.p=null}skiRider(m,lookOf(e.q.lk));try{wspVest(m.p,JTV[1])}catch(q){}jtSit(m,S.look,JTV[0]);$('jsc')?.remove();$('miniv').classList.add('jtp');$('mc').textContent=tr(`Hold on, ${e.nm} is driving. Drag to look around`,`坐稳了，${e.nm} 在开。拖动画面看四周`);clearTimeout(JS.tm);JS.tm=setTimeout(()=>{if(JS.on&&JT.pas)$('mc').textContent=''},5000);pub()}
{const r0=skiRide;skiRide=k=>{if(!JT.pas&&JS.on!==1){const o=jtDrv(k);if(o)return jtRide(o.id)}r0(k);if(JS.on&&!JT.pas){if(JS.me?.p)try{wspVest(JS.me.p,JTV[0])}catch(e){}if(M.bt)pub()}jtNick()};
 const s0=skiStop;skiStop=()=>{const on=JS.on;if(on){jtUp(JS.me);$('miniv').classList.remove('jtp')}JT.pas='';s0();if(on&&JT.m.size)jspOn();if(on&&M.bt&&PY.on)pub()};
 const b0=skiBar;skiBar=()=>{b0();const b=$('jsb');if(!b)return;[...b.children].forEach((e,i)=>{const o=jtDrv(i);if(!o)return;const full=!!jtSec(i),near=jtNear(o),n=o.nm;e.textContent=full?tr(`${n} and a friend are out on it`,`${n} 带着人骑出去了`):near?tr(`Get on behind ${n}`,`坐到 ${n} 后面`):tr(`${n} is out on it`,`${n} 骑出去了`);e.disabled=full||!near;e.onclick=()=>{snd.click();jtRide(o.id)}})}}
// Nick gives his up as soon as a friend wants it
function jtNick(){const n=JS.nk;if(!n)return;const h=!!jtDrv(n.k)||!!JT.pas;if(!!n.hide!==h){n.hide=h;n.g.visible=n.w.visible=!h}
 // with friends about nobody rides it: it lies at its place, empty
 const al=coop();if(!!n.al!==al){n.al=al;for(const c of n.g.children)if(c===n.p||c.isSprite)c.visible=!al}if(al&&!h&&JS.me){const [x,z,q]=jsPark[n.k];n.x=x;n.z=z;n.h=q;n.v=n.sl=n.yr=0;n.tr=[];n.w.visible=false;n.g.position.x=x-JS.me.x;n.g.position.z=z-JS.me.z}else if(!h)n.w.visible=true}
// ── every frame on board ──
function jtTick(dt){const L=jtAll(),D=L.filter(e=>!e.s),seen=new Set();let ch=0;
 for(const e of D){seen.add(e.id);let o=JT.m.get(e.id);if(o&&(o.k!==e.k||o.lk!==JSON.stringify(e.q.lk))){jtFree(o);JT.m.delete(e.id);o=null}if(!o){o=jtNew(e);o.id=e.id;o.nm=e.nm;o.lk=JSON.stringify(e.q.lk);JT.m.set(e.id,o);ch=1;if(!JS.on)say(e.k>1?tr(`${e.nm} is out on a foil board`,`${e.nm} 踩着水翼板出去了`):tr(`${e.nm} is out on a jet ski`,`${e.nm} 骑摩托艇出去了`))}
  const mine=JT.pas===e.id;o.hide=mine;o.g.visible=o.w.visible=!mine;const s=e.k<2&&L.find(q=>q.s&&q.k===e.k);if(!!s!==!!o.p2){s?jtSit(o,lookOf(s.q.lk),JTV[2]):jtUp(o);ch=1}if(!mine)jtMove(o,e,dt);const nr=jtNear(o);if(nr!==o.nr){o.nr=nr;ch=1}}
 for(const [k,o] of JT.m)if(!seen.has(k)){jtFree(o);JT.m.delete(k);ch=1}
 // two reached for the same one: the one with the later number sits behind
 if(JS.on&&!JT.pas&&JS.me.k<2){const e=D.find(q=>q.k===JS.me.k);if(e&&String(e.id)<String(aboard().find(p=>p.sameTab)?.peer||'')){if((JT.tie=(JT.tie||0)+dt)>.5){JT.tie=0;skiEnd();jtRide(e.id)}}else JT.tie=0}
 // on your own ski: who sits behind you
 if(JS.on&&!JT.pas&&JS.me.k<2){const s=L.find(q=>q.s&&q.k===JS.me.k);if(!!s!==!!JS.me.p2){if(s){jtSit(JS.me,lookOf(s.q.lk),JTV[2]);say(tr(`${s.nm} got on behind you. Hold tight!`,`${s.nm} 坐到你后面了，开稳点！`));snd.thud?.(.2,150)}else{jtUp(JS.me);say(tr('Your passenger got off','后座的朋友下去了'))}}}
 // the driver is back at the stern, or gone
 if(JT.pas&&!D.some(e=>e.id===JT.pas)){const n=JT.n;skiEnd();say(tr(`${n} brought you back`,`${n} 把你送回来了`))}
 const t=U.uT.value;for(const o of [...JT.m.values(),JS.on?JS.me:null])if(o?.p2)bodyPill(o.p2.userData.rig,t,{k:o.st,v:clamp(o.v/25,0,1),up:o.air?.05:0});
 jtNick();if(ch||!!skiShow()!==!!$('jsb'))skiBar();if(!JS.on&&(JT.m.size||SLD.wet>0)){if(!JSP.m?.parent)jspOn();jspStep(Math.min(dt,.05),0,0)}else if(!JS.on&&JSP.m?.parent)JSP.m.removeFromParent()}
const jtClear=()=>{for(const o of JT.m.values())jtFree(o);JT.m.clear();JT.pas=''};
{const P=PLAY.partyyacht,tk=P.tick;P.tick=function(dt){tk.call(this,dt);if(!PY.on)return;const d=Math.min(dt,.05);jtTick(d);/* friends on the decks move on while you ride past */if(!JS.on)for(const m of YN.m.values())if(m.g?.visible&&Math.hypot(m.g.position.x-YWK.x,m.g.position.z-YWK.z)<.42&&Math.abs(m.g.position.y-YWK.y)<1)m.g.visible=false;if(JS.on&&YN.m.size){ynTick(d);for(const m of YN.m.values())if(m.g){const n=m.t?.k!==8&&Math.hypot(m.g.position.x-JS.me.x,m.g.position.z-JS.me.z)<75;m.g.visible=n;if(n)ynPose(m,d)}}};
 const i0=skiIdle;skiIdle=t=>{i0(t);PY.sk?.forEach((g,i)=>{if(jtDrv(i))g.visible=false})};const f0=pyFree;pyFree=()=>{jtClear();f0()}}
// ── the sign over them ── only when you are out on the aft deck, and the line about them just the first two times, never over a game
{const t0=skiTell;skiTell=dt=>{const p=PY.ws?.p,aft=p&&!AC.on&&p[2]>9,say1=aft&&p[2]<20;if(!JS.told&&((S.tips.jsk|0)>1||!say1)){if((S.tips.jsk|0)>1)JS.told=1;const a=JS.told;JS.told=1;t0(dt);JS.told=a}else{const a=JS.told;t0(dt);if(JS.told&&!a){S.tips.jsk=(S.tips.jsk|0)+1;save();JS.tl=$('mc').textContent;setTimeout(()=>{if(JS.tl&&$('mc').textContent===JS.tl)$('mc').textContent=''},4200)}}if(JS.tl&&(AC.on||!say1)){if($('mc').textContent===JS.tl)$('mc').textContent='';JS.tl=''}const s=PY.sksign;if(s?.visible)s.visible=!!aft&&(p[1]<3.4||p[2]>16)&&!(jtDrv(0)&&jtDrv(1))}}
document.head.append(Object.assign(document.createElement('style'),{textContent:'#miniv.jtp #wk i{display:none}#jsb .go:disabled{opacity:.72;animation:none}@media(max-width:560px){#jsb{flex-wrap:wrap}}'}));
