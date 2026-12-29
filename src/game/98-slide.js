// ───────── The slide at the Avalon's stern ───────── from the upper deck round the starboard side and into the sea. You sit down, go, splash, swim back and climb the ladder. Friends on board see all of it
// The whole ride is a function of its own clock, so a friend's screen only has to know when it began: sl = [number of the ride, clock ×10]
const SLD={on:0,t:0,id:0,me:null,out:0,ph:-1,fr:new Map(),wet:0,again:0,cp:null};
const SLPT=[[2.6,5.52,14.95],[2.6,5.50,15.6],[2.85,5.06,16.9],[3.7,4.22,18.7],[4.70,3.50,20.5],[5.16,2.78,22.9],[5.28,2.06,25.4],[5.12,1.42,27.9],[4.80,.96,29.8],[4.62,.74,31.0]],SLR=.44,SLA=[2.6,5.4,14.1];
let slCv=null;const slCurve=()=>slCv||(slCv=new THREE.CatmullRomCurve3(SLPT.map(p=>V3(...p)),false,'centripetal'));
// a point of the bed with its three directions: along, to starboard, up out of the bed
function slFrame(u){const c=slCurve(),p=c.getPointAt(clamp(u,0,1)),t=c.getTangentAt(clamp(u,0,1)),s=V3().crossVectors(t,V3(0,1,0)).normalize(),n=V3().crossVectors(s,t);return{p,t,s,n}}
// how fast you go: the slope pulls, the wet bed and the air hold back
let slTb=null;function slTab(){if(slTb)return slTb;const L=slCurve().getLength(),U=[];let d=.55,v=.7;while(d<L&&U.length<900){U.push(d/L);const t=slFrame(d/L).t,h=Math.hypot(t.x,t.z);v=Math.max(.7,v+(9.8*(-t.y)-9.8*.05*h-.030*v*v)*.01);d+=v*.01}return slTb={U,T:U.length*.01,v,L,u0:.55/L}}
const SLDT={a:1.7,air:.36,wet:1.9,up:2.7},SLEND=[2.92,1.0,27.1];
// where each part of the ride begins
let slTm=null;function slTimes(){if(slTm)return slTm;const Q=slTab(),e=slFrame(1),a=SLDT.a,b=a+Q.T,c=b+SLDT.air+SLDT.wet,run=Q.v*SLDT.air+Q.v*.42*(1-Math.exp(-SLDT.wet*2.4)),h=V3(e.t.x,0,e.t.z).normalize(),B=e.p.clone().addScaledVector(h,run),L=V3(2.92,0,29.25),d=c+Math.hypot(B.x-L.x,B.z-L.z)/1.18+.5;return slTm={a,b,c,d,e:d+SLDT.up,B,L,h,E:e}}
// the body at any moment. H is the hip, or the seat while you sit; yaw, lean (rx) and k: 0 sitting down, 1 sliding, 2 in the air and under, 3 swimming, 4 climbing
function slAt(t){const M=slTimes(),Q=slTab(),W=waveAt(4,29,U.uT.value)*.7;
 if(t<M.a){const f=slFrame(Q.u0),u=t/M.a,w=smooth3(0,.42,u),d=smooth3(.42,1,u);return{k:0,u,H:V3(lerp(SLA[0],f.p.x,w),lerp(SLA[1]+.95,f.p.y+.10,d),lerp(SLA[2],f.p.z-.02,w)),yaw:Math.PI,rx:0,sit:d}}
 if(t<M.b){const u=(t-M.a)/Q.T,i=u*(Q.U.length-1),j=Math.floor(i),s=lerp(Q.U[j],Q.U[Math.min(j+1,Q.U.length-1)],i-j),f=slFrame(s);return{k:1,u,s,f,H:f.p.clone().addScaledVector(f.n,.10),yaw:Math.atan2(-f.t.x,-f.t.z),rx:Math.asin(clamp(f.t.y,-1,1)),sit:1}}
 const yB=Math.atan2(-M.h.x,-M.h.z);
 if(t<M.c){const q=t-M.b,a=Math.min(q,SLDT.air),w=Math.max(0,q-SLDT.air),x=Q.v*a+Q.v*.42*(1-Math.exp(-w*2.4)),p=M.E.p.clone().addScaledVector(M.h,x),y0=M.E.p.y+.10+.35*SLDT.air-4.9*SLDT.air*SLDT.air;p.y=w>0?lerp(lerp(y0,-1.15,smooth3(0,.30,w)),-.62+W,smooth3(.38,1.25,w)):M.E.p.y+.10+.35*a-4.9*a*a;return{k:2,u:q/(M.c-M.b),w,H:p,yaw:yB,rx:lerp(0,.25,smooth3(0,.4,q))*(1-smooth3(.5,1.1,w)),sit:1-smooth3(.1,.7,w)}}
 if(t<M.d){const u=(t-M.c)/(M.d-M.c),e=smooth3(0,.12,u)*.12+u*.88,x=lerp(M.B.x,M.L.x,e)+.55*Math.sin(Math.PI*u),z=lerp(M.B.z,M.L.z,e),y1=Math.atan2(M.B.x-M.L.x-.9,M.B.z-M.L.z),y=yB+nrm(y1-yB)*smooth3(0,.22,u)+nrm(0-y1)*smooth3(.72,1,u),pr=smooth3(.04,.24,u)*(1-smooth3(.84,1,u));return{k:3,u,H:V3(x,lerp(-.62,-.16,pr)+W,z),yaw:y,rx:-1.38*pr,pr,sit:0}}
 const u=clamp((t-M.d)/SLDT.up,0,1),y=smooth3(0,.70,u),o=smooth3(.62,1,u);return{k:4,u,H:V3(lerp(M.L.x,SLEND[0],smooth3(.72,1,u)),lerp(-.62,1.0+.95,y),lerp(lerp(29.25,28.65,y),SLEND[2],o)),yaw:0,rx:-.10*(1-o),sit:0,o}}
// ── the body ── sitting with the legs out and the arms in the air, treading water, a crawl, and hand over hand up the ladder
function slPose(r,q,t){const hip=r.J[0].y,F=s=>r.J[r.i(s+' Foot')].clone(),leg=(s,a,b)=>r.reach(s+' Thigh',s+' Calf',s+' Foot',a,b),arm=(s,a,b,f,p,c=.25)=>{r.reach(s+' UpperArm',s+' Forearm',s+' Hand',a,b);r.hand(s,f,p,c,.3)};
 if(q.k===3){const p=q.pr,a=t*4.6;stance(r,{lean:0,dip:.02,step:.02,wide:.04,hd:.62*p,hy:.22*Math.sin(a)*p,sw:.05*Math.sin(a)*p,br:0});for(const s of 'LR'){const k=s==='L'?-1:1,c=a+(k<0?0:Math.PI),f=F(s);f.z+=.13*Math.sin(t*11+(k<0?0:Math.PI));f.y+=.05;leg(s,f,V3(0,.1,-1));const sn=Math.sin(c),up=V3(k*(.23+.07*Math.max(0,-sn)),1.30+.62*Math.cos(c),-.10-.40*Math.max(0,sn)+.26*Math.max(0,-sn)),td=V3(k*(.48+.12*Math.sin(t*3)),1.12,-.28);arm(s,td.lerp(up,p),V3(k*.8,-.1,.6),V3(0,lerp(-.2,1,p*Math.max(0,Math.cos(c))),-.6),V3(-k*.1,-.3,-1),.1)}return r.done()}
 if(q.k===4){const c=q.u*Math.PI*5,o=q.o||0;stance(r,{lean:.10*(1-o),dip:.05,step:.02,wide:.03,hd:-.15,br:0});for(const s of 'LR'){const k=s==='L'?-1:1,w=Math.max(0,Math.sin(c+(k<0?0:Math.PI)))*(1-o),f=F(s);f.y+=.30*w+.02;f.z-=.24*w+.10*(1-o);leg(s,f,V3(0,.1,-1));arm(s,V3(k*.25,1.20+.22*w,-.46).lerp(V3(k*.27,.90,-.06),smooth3(.3,1,o)),V3(k*.6,-.6,.4),V3(0,lerp(.2,-1,o),-1),V3(-k*.4,-.6,-.3),.8*(1-o)+.2)}return r.done()}
 const d=q.sit,whee=q.k===1?smooth3(.12,.24,q.u)*(1-smooth3(.80,.95,q.u)):q.k===2?1-smooth3(.5,1.2,q.w||0):0,tr1=q.k===2?1-d:0;
 stance(r,{lean:lerp(.03,q.k===1?-.16:-.02,d),dip:(hip-.12)*d+.02,step:0,wide:.02,hd:lerp(0,.10,d),hy:q.k===1?.10*Math.sin(t*2.2):0,br:Math.sin(t*3)*.004});
 for(const s of 'LR'){const k=s==='L'?-1:1,f=F(s),ph=t*5+(k<0?0:Math.PI);if(tr1>0){f.z+=.20*Math.sin(ph)*tr1;f.y+=.10*tr1}const st=V3(k*.105,.10+.05*Math.sin(ph)*(q.k===2?1:0),-.80);leg(s,f.lerp(st,d),V3(k*.1,lerp(.1,.9,d),lerp(-1,-.45,d)));
  const lap=V3(k*.34,lerp(.90,.20,d),lerp(-.05,-.04,d)),hi=V3(k*(.42+.03*Math.sin(t*9+k)),lerp(1.95,1.16,d),lerp(-.1,-.16,d)),tw=V3(k*(.55+.10*Math.sin(t*4)),1.10,-.30+.16*Math.cos(t*4));arm(s,lap.lerp(hi,whee).lerp(tw,tr1),V3(k*.9,-.5,.5),V3(k*.1,lerp(-1,1,whee),-.3),V3(-k*.6,-.2,-.6),.15)}
 r.done()}
function slSet(g,q,t){const r=g.userData.rig,H=g.scale.y,sitH=lerp(.95,.10/H,q.sit),R=new THREE.Euler(q.rx,q.yaw,0,'YXZ'),o=V3(0,sitH*H,0).applyEuler(R);g.rotation.copy(R);g.position.copy(q.H).sub(o);if(r)slPose(r,q,t);g.updateMatrixWorld(true)}
const slFig=l=>{const g=swmFig(l);shady(g);g.traverse(m=>{m.frustumCulled=false;m.userData.keep=1});return g};
// ── water flying about ──
function slDrops(x,y,z,n,pw,sz=.10,al=.75,vx=0,vz=0){if(JS.on)return;if(!JSP.m?.parent)jspOn();SLD.wet=2.6;const R=Math.random;for(let e=0;e<n;e++){const i=JSP.i=(JSP.i+1)%JSP.n,j=i*3,k=i*4,a=R()*6.283,o=R();JSP.p[j]=x+Math.cos(a)*.25*o;JSP.p[j+1]=y+R()*.1;JSP.p[j+2]=z+Math.sin(a)*.25*o;JSP.v[j]=Math.cos(a)*pw*(.35+.8*o)+vx;JSP.v[j+1]=pw*(.8+1.3*R())*(1.1-.6*o);JSP.v[j+2]=Math.sin(a)*pw*(.35+.8*o)+vz;JSP.l[k]=0;JSP.l[k+1]=.55+.75*R();JSP.l[k+2]=sz*(.5+1.2*R());JSP.l[k+3]=al*(.5+.5*R())}}
// the sea off Catalina is so clear that a swimmer looks as if they stood on it. A patch of deeper water just under the surface hides what is below
function slDeep(e,q){const H=q?.H,on=q&&q.k>1&&(q.k!==4||q.u<.6);if(!on){if(e.dp){e.dp.removeFromParent();e.dp.geometry.dispose();e.dp.material.dispose();e.dp=null}return}if(!e.dp){const m=e.dp=new THREE.Mesh(new THREE.CircleGeometry(3.4,40).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uDeep:U.uDeep,uDay:U.uDay},transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xz/3.4;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform vec3 uDeep;uniform float uDay;void main(){float r=length(v);gl_FragColor=vec4(uDeep*(.1+.9*uDay)*1.15+vec3(0.,.012,.018)*uDay,.80*smoothstep(1.,.45,r));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));m.renderOrder=.5;m.userData.keep=1;PY.g.add(m)}e.dp.position.set(H.x,waveAt(H.x,H.z,U.uT.value)-.03,Math.max(H.z,28.1))}
// what happens along the way, for you and for the friends you see. q0 is how it was a frame ago
function slFx(e,q,t,loud){const k0=e.k0??-1,H=q.H;if(q.k===1&&Math.random()<.5)slDrops(H.x,H.y-.05,H.z,1,.7,.05,.45,q.f.t.x*2,q.f.t.z*2);if(q.k===1&&k0!==1&&loud)snd.whee?.();
 if(q.k===2&&q.w>0&&!e.sp){e.sp=1;slDrops(H.x,.05,H.z,150,2.9,.20,.95,slTimes().h.x*1.2,slTimes().h.z*1.2);slDrops(H.x,.05,H.z,60,4.2,.10,.9);const d=loud?0:Math.hypot(H.x-(PY.ws?.p[0]??0),H.z-(PY.ws?.p[2]??0));snd.splash(1.3*Math.exp(-d/14));if(loud)buzz(40)}
 if(q.k===2&&q.w>.7&&!e.s2){e.s2=1;slDrops(H.x,.05,H.z,34,1.3,.09,.8)}
 if(q.k===3){e.st=(e.st||0)+1/60;if(e.st>.34){e.st=0;const c=Math.cos(q.yaw),s=Math.sin(q.yaw);slDrops(H.x-s*.9,.02,H.z-c*.9,6,.7,.08,.6);if(loud)snd.hiss(.16,900+300*Math.random(),.05,.8)}}
 if(q.k===4&&k0!==4)slDrops(H.x,.1,H.z,24,1.0,.07,.7);slDeep(e,q);e.k0=q.k}
// ── your own ride ──
function sldGo(){if(SLD.on||AC.on||JS.on||!PY.on||PY.gate||DRN.on)return;SLD.on=1;SLD.t=0;SLD.id=(SLD.id+1)%1000;SLD.k0=-1;SLD.sp=SLD.s2=SLD.st=0;SLD.again=0;SLD.cp=null;SLD.ph=-1;PY.gate=1;PY.yaw=PY.pit=0;YWK.k={};YWK.mv=[0,0];acLook(0);acBar();AC.near=null;$('jsb')?.remove();$('mc').textContent='';if(PPL.ok){SLD.me=slFig(S.look);PY.g.add(SLD.me)}wkUi();sldBar();snd.hiss(.3,500,.10,.7);if(M.bt)pub()}
function sldBar(){$('sldb')?.remove();if(!SLD.on)return;const w=el('div'),b=el('button','go alt',SLD.out?tr('My own eyes','自己的视角'):tr('From outside','从外面看'));w.id='sldb';b.onclick=()=>{snd.click();SLD.out=SLD.out?0:1;SLD.cp=null;PY.yaw=PY.pit=0;sldBar()};w.append(b);$('miniv').append(w)}
function sldHead(on){const r=SLD.me?.userData.rig;if(r)r.b[r.i('Head')].scale.setScalar(on?1:.001)}
function sldEyes(q,dt){const out=SLD.out||q.k>1,H=q.H,F=V3(-Math.sin(q.yaw),0,-Math.cos(q.yaw));let P,T,k=6;
 if(!out){if(q.k===0){P=V3(H.x,lerp(SLA[1]+1.62,H.y+.74,q.sit),H.z-.02);T=P.clone().add(V3(.15*q.sit,-.34-.12*q.sit,1.2))}else{const a=slFrame(Math.min(1,q.s+.20)),f=q.f;P=H.clone().addScaledVector(f.n,.70).addScaledVector(f.t,-.06);T=a.p.clone().addScaledVector(a.n,.42);if(q.s>.80)T.lerp(P.clone().addScaledVector(f.t,3),smooth3(.80,1,q.s))}k=40}
 else if(q.k<2){const f=q.f||slFrame(slTab().u0);P=H.clone().addScaledVector(V3(f.t.x,0,f.t.z).normalize(),-3.1).add(V3(1.3,1.75,0));T=H.clone().add(V3(0,.45,0)).addScaledVector(f.t,1.2)}
 else{const e=smooth3(0,1,q.k===2?q.u:1),w=q.k===4?1:q.k===3?smooth3(.55,1,q.u):0;P=V3(H.x+3.0,Math.max(.75,lerp(1.8,1.45,e)),H.z+lerp(2.8,2.2,e)).lerp(V3(3.25,1.85,29.3),w);T=V3(H.x,Math.max(H.y+.25,-.05),H.z-.3);k=3.2}
 const cut=!SLD.cp||out!==SLD.co;SLD.co=out;if(cut){SLD.cp=P.clone();SLD.ct=T.clone()}else{const a=1-Math.exp(-dt*k);SLD.cp.lerp(P,a);SLD.ct.lerp(T,1-Math.exp(-dt*k*1.5))}
 PY.ws={k:'walk',n:['Water slide','滑梯'],p:SLD.cp.toArray(),t:SLD.ct.toArray()};sldHead(out)}
function sldEnd(){SLD.on=0;slDeep(SLD);$('sldb')?.remove();if(SLD.me){SLD.me.removeFromParent();freeP(SLD.me);SLD.me=null}}
function sldOff(){sldEnd();PY.gate=0;PY.yaw=PY.pit=0;const [q]=wkNear(...SLEND);[YWK.x,YWK.y,YWK.z]=q;YWK.ey=YWK.y;YWK.at=null;YWK.yaw=0;YWK.pit=.08;YWK.nm=null;SLD.again=20;S.slides=(S.slides||0)+1;save();wkSet();wkUi();skiBar();AC.near='?';$('mc').textContent=S.slides>1?tr(`Slide number ${S.slides}. Again?`,`第 ${S.slides} 次了，再来一次？`):tr('That was fast! Go again?','真快！再来一次？');const x=$('mc').textContent;setTimeout(()=>{if($('mc').textContent===x)$('mc').textContent=''},4500);if(M.bt)pub()}
function sldAgain(){const f=$('pyf');f.classList.add('on');PY.gate=1;setTimeout(()=>{f.classList.remove('on');if(!PY.on)return;PY.gate=0;sldGo()},260)}
// ── friends on it ──
const sldAll=()=>YN.on||M.bt?ynAll().map(p=>({id:p.peer,q:pz(p),nm:nameOf(p)})).filter(e=>Array.isArray(e.q.sl)&&e.q.sl.length>1):[];
function sldFriends(dt){const L=sldAll(),E=slTimes().e;for(const e of L){const n=e.q.sl[0]|0,t=num(e.q.sl[1],0,9999)/10;let o=SLD.fr.get(e.id);if(!o||o.n!==n){if(t>E-.5||o&&o.n===n)continue;if(o)sldLose(e.id);o={n,t:t+.12,h:t};SLD.fr.set(e.id,o);if(!JS.on)say(tr(`${e.nm} is on the slide!`,`${e.nm} 去滑滑梯了！`))}else if(o.h!==t){o.h=t;if(Math.abs(o.t-t-.12)>.6)o.t=t+.12}
  const lk=JSON.stringify(e.q.lk);if(PPL.ok&&(!o.g||o.lk!==lk)){if(o.g){o.g.removeFromParent();freeP(o.g)}o.lk=lk;o.g=slFig(lookOf(e.q.lk));const c=nameTag(e.nm,'#ffd98a');if(c){c.position.y=2.05;c.userData.keep=1;o.g.add(c)}PY.g.add(o.g)}}
 for(const [id,o] of SLD.fr){o.t+=dt;if(o.t>=E||!YN.m.has(id)){if(!L.some(e=>e.id===id&&(e.q.sl[0]|0)===o.n)||!YN.m.has(id))sldLose(id);else{if(o.g)o.g.visible=false;slDeep(o)}continue}const q=slAt(o.t);if(o.g){o.g.visible=true;slSet(o.g,q,U.uT.value)}slFx(o,q,o.t,0);const m=YN.m.get(id);if(m?.g)m.g.visible=false}}
function sldLose(id){const o=SLD.fr.get(id);if(o)slDeep(o);if(o?.g){o.g.removeFromParent();freeP(o.g)}SLD.fr.delete(id);const m=YN.m.get(id);if(m)m.fresh=1}
function sldTick(dt){SLD.wet=Math.max(0,SLD.wet-dt);if(SLD.again>0)SLD.again-=dt;if(!SLD.on)return;SLD.t+=dt;PY.gate=1;const M=slTimes();if(SLD.t>=M.e)return sldOff();const q=slAt(SLD.t);if(q.k!==SLD.ph){SLD.ph=q.k;if(q.k===2)$('sldb')?.remove();if(M_bt())pub()}if(SLD.me)slSet(SLD.me,q,U.uT.value);slFx(SLD,q,SLD.t,1);if(q.k===1&&Math.random()<dt*10)snd.hiss(.22,1300+q.u*1200,.12,.7,800);if(q.k>1){[YWK.x,YWK.y,YWK.z]=SLEND;YWK.ey=YWK.y}sldEyes(q,dt)}
const M_bt=()=>!!M.bt;
{const P=PLAY.partyyacht,tk=P.tick,st=P.start;P.tick=function(dt){const d=Math.min(dt,.05);if(PY.on)sldTick(d);tk.call(this,dt);if(PY.on)sldFriends(d)};
 P.start=function(){st.call(this);const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({map:signArt('WATER SLIDE','#0c5c78','#ffd25a',512,128),roughness:.55,transparent:true,alphaTest:.5});for(const s of [0,Math.PI]){const q=add(g,new THREE.PlaneGeometry(1.5,.375),m,2.6,PYD.d2+2.42,15.02+(s?-.035:.035));q.rotation.y=s}g.traverse(o=>o.userData.keep=1);PY.g.add(g)};
 const f0=pyFree;pyFree=()=>{sldEnd();for(const id of [...SLD.fr.keys()])sldLose(id);SLD.again=0;f0()};
 const y0=ynMe;ynMe=()=>({...y0(),sl:SLD.on?[SLD.id,Math.round(SLD.t*10)]:null});
 const r0=skiRide;skiRide=k=>{if(SLD.on)return;r0(k);if(JS.on)JS.rk?.push([5.3,25,.5],[5.1,28,.5],[4.7,30.6,.4])}}
PYSTOPS.push({k:'slide',n:['Water slide','滑梯'],p:[2.6,7.02,13.75],t:[2.7,6.5,16]});
AC.spots.push({k:'slide',near:()=>acAt(SLA[0],PYD.d2,SLA[2]+.15,1.05),btn:()=>[[tr('Slide into the sea','滑到海里'),sldGo]]},{k:'slagain',near:()=>SLD.again>0&&acNearY(1.0)&&YWK.z>22,btn:()=>[[tr('Slide again','再滑一次'),sldAgain]]});
SHP.d2.push(['Water slide','滑梯',2.6,14.4,'sea']);
document.head.append(Object.assign(document.createElement('style'),{textContent:'#sldb{position:absolute;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:3}#sldb .go{min-height:46px;padding:0 16px}'}));
// ── the slide itself ── a half pipe in two blues with white sides and orange rims, on steel legs, with a gate at the top
function slBuild(K){const N=44,F=[];for(let i=0;i<=N;i++)F.push(slFrame(i/N));const at=(u,a,r)=>{const x=u*N,i=Math.min(N-1,Math.floor(x)),w=x-i,q=(k,o)=>lerp(F[i][k][o],F[i+1][k][o],w),sn=Math.sin(a)*r,up=SLR-Math.cos(a)*r;return['x','y','z'].map(o=>q('p',o)+q('s',o)*sn+q('n',o)*up)},R=Math.PI/180,strip=(a,b,r,c,m)=>K.grid('plast',N,m,(u,v)=>at(u,lerp(a,b,v)*R,r),c);
 strip(-96,-30,SLR,'#1f9fbe',5);strip(-30,30,SLR,'#7fd6e6',5);strip(30,96,SLR,'#1f9fbe',5);strip(-96,96,SLR+.05,'#f4f6f5',12);
 for(const s of [-1,1])for(let i=0;i<N;i++)K.tube('gloss',at(i/N,s*96*R,SLR+.025),at((i+1)/N,s*96*R,SLR+.025),.045,'#ff7a2a');for(const e of [0,1]){let p=null;for(let i=0;i<=14;i++){const q=at(e,lerp(-96,96,i/14)*R,SLR+.025);if(p)K.tube('gloss',p,q,.040,'#ff7a2a');p=q}}
 // legs: every one stands on the cap of the ship's side, clear of the steps and the platform. One pair stood in the middle of the steps and another ended in the air (Rick, Dec 28)
 const leg=(u,...T)=>{const p=at(u,0,SLR+.06);for(const t of T){K.tube('steel',p,t,.032,PYC.steel);K.cyl('steel',.062,.068,.022,t[0],t[1]+.008,t[2],PYC.steel,18)}let a=null;for(let i=0;i<=10;i++){const q=at(u,lerp(-94,94,i/10)*R,SLR+.066);if(a)K.tube('steel',a,q,.022,PYC.steel);a=q}},ux=z=>{let b=0,d=9;for(let i=0;i<=N;i++){const e=Math.abs(F[i].p.z-z);if(e<d){d=e;b=i}}return b/N};
 leg(ux(18.3),[4.60,3.54,17.6],[4.60,3.52,18.4]);leg(ux(20.4),[4.55,2.88,19.4],[4.35,1.98,20.2]);leg(ux(22.8),[4.10,1.14,22.1],[4.10,1.14,23.4]);leg(ux(25.4),[4.2,1.01,24.9],[4.25,1.01,25.9]);leg(ux(28.0),[4.2,1.01,27.1],[4.22,.3,27.3]);
 // the gate
 const y=PYD.d2;for(const s of [-1,1])K.cyl('steel',.028,.028,2.62,2.6+s*.60,y+1.31,15.02,PYC.steel,14);K.tube('steel',[2.0,y+2.62,15.02],[3.2,y+2.62,15.02],.028,PYC.steel);K.tube('steel',[2.0,y+2.20,15.02],[3.2,y+2.20,15.02],.018,PYC.steel);for(const s of [-1,1])for(let i=0;i<2;i++)K.tube('steel',[2.6+s*.60,y+.95-.45*i,15.02],[2.6+s*.60,y+.95-.45*i,15.45],.018,PYC.steel);K.box('teak',1.15,.10,.55,2.6,y+.05,14.72,PYC.teak)}
{const r=pyRooms;pyRooms=(K,far)=>{r(K,far);slBuild(K)}}
