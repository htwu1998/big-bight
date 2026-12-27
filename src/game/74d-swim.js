// ───────── How fish move ───────── the spine bends, fins trail behind it, gills breathe, and each family swims its own way
// [head sway, where the bend starts (higher = only the tail), waves along the body, pectoral sculling, fin ripple]
const SWIM={tuna:[.10,3.4,4.4,.10,.25],bill:[.12,3.2,4.4,.10,.35],wahoo:[.12,3.0,4.8,.12,.35],dorado:[.18,2.2,5.6,.35,.8],cigar:[.16,2.4,5.6,.3,.5],trout:[.20,1.8,6.0,.5,.6],croak:[.20,1.9,5.8,.5,.6],bass:[.20,1.8,5.8,.9,.8],carp:[.22,1.7,5.8,.7,.7],pan:[.16,2.0,5.4,1.2,.9],rock:[.18,1.9,5.4,1.1,.8],sheep:[.12,2.2,5.0,1.6,.9],trig:[.08,2.8,4.8,.5,2.4],ling:[.30,1.4,7.2,1.1,.9],cat:[.32,1.4,7.0,.7,.6],shark:[.30,1.5,6.6,0,0]};
const swimOf=k=>k==='halibut'?[.10,1.2,6.4,.4,1.6]:k==='mako'?[.14,2.8,4.8,0,0]:k==='yellowtail'?[.14,2.6,5.0,.2,.4]:SWIM[ART[k]?.f]||SWIM.bass;
// how the fish of each family leaves the water
const LEAP={marlin:'walk',bluemarlin:'walk',swordfish:'walk',mako:'flip',thresher:'flip',dorado:'roll',rainbow:'roll',kokanee:'arc',cutthroat:'roll',bluefin:'arc',yellowfin:'arc',skipjack:'arc'},leapOf=k=>LEAP[k]||'shake';
// these flash with color while they are fired up
const LITUP={marlin:1,bluemarlin:1,dorado:.8,wahoo:.7,yellowtail:.25};
// a small fish beats its tail fast, a big one slowly. len in meters, e = effort 0..1, gives beats per second
const beatHz=(len,e)=>lerp(.75,clamp(4.6/Math.pow(Math.max(.12,len),.62),2.1,9),clamp(e,0,1));
// a bent fish carries its nose off to the side: how far, along the body and across it, for a fish one unit long
const PIV=.42,noseOff=b=>{const s=b/1.0;return Math.abs(s)<1e-3?[0,0]:[-PIV+Math.sin(s*PIV)/s+0,(1-Math.cos(s*PIV))/s]};
const fishStill=()=>{fishU.uBd.value=0;fishU.uBr.value=0;fishU.uLit.value=0};
// ── one fish of its own ── a copy with its own beat, so a school does not swim in step
function swimClone(k){const src=fish3d(k),g=src.clone(),D=src.userData,own={};/* the one it is copied from may still lie where the last photo or the last fight left it */g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.set(1,1,1);for(const n of ['uPh','uAm','uBd','uBr','uLit'])own[n]={value:n==='uAm'?.06:0};const M=new Map(),a=[],b=[];src.traverse(o=>o.isMesh&&a.push(o));g.traverse(o=>o.isMesh&&b.push(o));b.forEach((o,i)=>{const m0=a[i].material;if(!m0.userData.swim)return;let m=M.get(m0);if(!m){m=m0.clone();m.userData={...m0.userData,own};m.onBeforeCompile=m0.onBeforeCompile;M.set(m0,m)}o.material=m;
  // the skin may still be loading when the copy is made
  o.onBeforeRender=()=>{if(m.map!==m0.map||m.normalMap!==m0.normalMap){m.map=m0.map;m.normalMap=m0.normalMap;m.color.copy(m0.color);m.needsUpdate=true}}});g.userData={...D,own,ph:Math.random()*6.28};return g}
// ── the fish on your line ──
const SWF={k:'',t:0};
function swimReset(k,len,yaw){Object.assign(SWF,{k,len,t:G.t,ph:Math.random()*6.28,yaw,vy:0,roll:0,pit:0,bd:0,vb:0,am:.06,e:.6,side:Math.random()<.5?1:-1,jp:null,mid:null,bl:0,air:0,lit:.6,kick:0,kt:1.2})}
// how hard it is working in each mood
const EFF={run:1,jump:1,charge:.85,dig:.95,shake:.45,heavy:.6,light:.4,steady:.38,tired:.10};
// c = where the line meets the fish, wa = the way out from the boat, y = its depth. Places the model and gives back where its mouth is
function swimFight(fm,F,c,wa,wy,y){const was=SWF.air,t0=SWF.t,f0=SWF.F;swimPose(fm,F,c,wa,wy,y);const len=SWF.len,air=G.jump?1:0,mid=V3(-PIV*len,0,0).applyQuaternion(fm.quaternion).add(fm.position);
 // going into a jump and coming out of one, the body carries on from where it was
 if(SWF.F===f0&&SWF.mid){if(was!==air){SWF.bl=1;SWF.bp=SWF.mid.clone().sub(mid);SWF.bq=SWF.q.clone().multiply(fm.quaternion.clone().invert());if(SWF.bq.w<0)SWF.bq.set(-SWF.bq.x,-SWF.bq.y,-SWF.bq.z,-SWF.bq.w);SWF.bT=Math.max(air?.16:.55,2*Math.acos(Math.min(1,SWF.bq.w))*.13)}if(SWF.bl>0){SWF.bl=Math.max(0,SWF.bl-clamp(G.t-t0,0,.1)/SWF.bT);const k=ezS(SWF.bl);mid.addScaledVector(SWF.bp,k);fm.quaternion.premultiply(new THREE.Quaternion().slerp(SWF.bq,k))}}else SWF.bl=0;
 SWF.air=air;SWF.mid=mid.clone();SWF.q=fm.quaternion.clone();fm.position.copy(mid).add(V3(PIV*len,0,0).applyQuaternion(fm.quaternion));return noseAt(fm,len)}
const ezS=x=>x*x*(3-2*x);
function swimPose(fm,F,c,wa,wy,y){const D=fm.userData,t=G.t,len=SWF.len=inches(F.k,F.w)*.0254,out=Math.PI-wa,big=clamp(len,.25,3);if(SWF.k!==F.k||SWF.F!==F||t-SWF.t>1.5||t<SWF.t){swimReset(F.k,len,out+.4*(Math.random()<.5?1:-1));SWF.F=F}const dt=clamp(t-SWF.t,0,.1);SWF.t=t;
 const m=F.mood,spent=!!F.spent||m==='tired',calmK=calmUI.matches?.5:1;
 // effort rises in a blink and fades slowly. A tired fish glides, then tries a few more beats
 let want=EFF[m]??.4;want*=.55+.45*F.st;if(spent){SWF.kt-=dt;if(SWF.kt<0){SWF.kt=1.6+Math.random()*2.4;SWF.kick=.55+.3*Math.random()}SWF.kick=Math.max(0,SWF.kick-dt*.8);want=Math.max(want,SWF.kick)}SWF.e=lerp(SWF.e,want,1-Math.exp(-dt*(want>SWF.e?9:2.2)));
 SWF.ph+=dt*6.283*beatHz(len,SWF.e);SWF.am=lerp(SWF.am,lerp(.030,.115,SWF.e)*(D.bill?.9:1),1-Math.exp(-dt*7));SWF.lit=lerp(SWF.lit,spent?.05:clamp(SWF.e*1.1,.25,1),1-Math.exp(-dt*2));
 const X=V3();
 if(G.jump)return leap(fm,F,c,wa,wy,dt,len);
 SWF.jp=null;
 // which way it faces: out when it runs, sideways when it circles, at you when it charges or is being led in
 const toB=out+Math.PI;let to=m==='run'||m==='dig'?out+.30*SWF.side*Math.sin(t*.9+F.w):m==='charge'||spent?toB+.25*Math.sin(t*.8):m==='heavy'?out+1.25*SWF.side:m==='light'?toB-1.0*SWF.side:out+SWF.side*(1.05+.55*Math.sin(t*.55+F.w));
 if(was2(m))SWF.side*=Math.random()<.5?-1:1;
 // turning takes effort, and a big fish takes longer about it. The body curls into the turn and leans
 const w=clamp(5.2/Math.sqrt(big),2.4,8)*(spent?.45:.6+.6*SWF.e),a0=nrm(to-SWF.yaw);SWF.vy+=(w*w*.5*clamp(a0,-1.4,1.4)-w*1.35*SWF.vy)*dt;SWF.yaw+=SWF.vy*dt;
 let sh=0,sb=0;if(m==='shake'){const f=clamp(3.6/Math.sqrt(big),1.7,5)*6.283;sh=.30*Math.sin(t*f)*calmK;sb=-.85*Math.sin(t*f-.9)*calmK}
 const bt=clamp(SWF.vy*-.42,-1.1,1.1)+sb;SWF.bd=lerp(SWF.bd,bt,1-Math.exp(-dt*14));
 const rt=spent?SWF.side*lerp(.35,1.15,clamp(1-F.st*4,0,1))*(1-SWF.kick*.8)+.10*Math.sin(t*1.1):clamp(SWF.vy*-.30,-.75,.75)+(m==='heavy'?.45*SWF.side:0)+.07*Math.sin(t*1.9);SWF.roll=lerp(SWF.roll,rt,1-Math.exp(-dt*3.2));
 const pt=m==='dig'?-.62:m==='run'?-.22:m==='charge'?.12:spent?.20:F.v<0?.14:-.06;SWF.pit=lerp(SWF.pit,pt,1-Math.exp(-dt*3));
 // the head swings a little against the tail
 const yaw=SWF.yaw+sh-SWF.am*.35*Math.sin(SWF.ph);
 fm.rotation.set(D.ray||D.flat?SWF.roll*.35:SWF.roll,yaw-Math.PI/2,SWF.pit,'YZX');if(D.flat)fm.rotation.x+=Math.PI/2*-1;
 fm.position.set(c.x,y+.025*Math.sin(t*2.3)*(1-SWF.e*.5),c.z);setSwim();
 return noseAt(fm,len)}
let lastM='';const was2=m=>{const r=m!==lastM;lastM=m;return r};
function setSwim(){fishU.uPh.value=SWF.ph;fishU.uAm.value=SWF.am;fishU.uBd.value=SWF.bd;fishU.uLit.value=SWF.lit*(LITUP[SWF.k]||0);fishU.uBr.value=.5+.5*Math.sin(G.t*(3.2+SWF.e*4)/Math.sqrt(clamp(SWF.len,.4,2)))}
const noseAt=(fm,len)=>{const o=noseOff(fishU.uBd.value);return V3(o[0]*len,0,o[1]*len).applyQuaternion(fm.quaternion).add(fm.position)};
// ── out of the water ── a thrown body: it rises and falls like any weight, and turns about its middle, not its nose
function leap(fm,F,c,wa,wy,dt,len){const j=G.jump,D=fm.userData,u=clamp((j.t-.12)/1.13,0,1),T=1.13,q=calmUI.matches?.45:1;let L=SWF.jp;
 if(!L||L.j!==j){const way=leapOf(F.k),r=Math.random();L=SWF.jp={j,way,r,h:clamp(.45+len*.72,.55,2.3)*(way==='walk'?.62:1)*(.85+.3*r),run:clamp(.8+len*.95,1.1,3.6)*(way==='walk'?1.35:1),out:0,hd:-wa+(j.dir>0?0:Math.PI),sp:Math.random()<.5?1:-1}}
 const mid=.42*len,h=L.h,vx=L.run/T,vy=4*h*(1-2*u)/T,path=Math.atan2(vy,vx),s=Math.sin(u*Math.PI);
 let pit=path,roll=0,yaw=0,bd=0;const f=clamp(3.1/Math.sqrt(clamp(len,.3,2.6)),1.9,4.6)*6.283,w=j.t*f,air=smooth3(0,.12,u)*smooth3(1,.86,u);
 if(L.way==='walk'){pit=lerp(1.02,.62,u)-.55*smooth3(.72,1,u);roll=.35*Math.sin(w*.8)*q;yaw=.42*Math.sin(w)*q;bd=-1.15*Math.sin(w-.7)*q}
 else if(L.way==='flip'){pit=1.15-q*(5.0+1.4*L.r)*smooth3(.05,1,u);roll=L.sp*.9*u;bd=.7*Math.sin(w*.7)*q}
 else if(L.way==='roll'){pit=lerp(path,.25,.35);roll=L.sp*(1.6+2.2*L.r)*smooth3(.1,.95,u)*q;bd=.95*Math.sin(w*1.1)*q}
 else if(L.way==='arc'){roll=L.sp*.35*s;bd=.25*Math.sin(w)}
 else{pit=lerp(1.12,-.25,smooth3(.15,1,u));yaw=.38*Math.sin(w)*q;bd=-1.35*Math.sin(w-.8)*q;roll=L.sp*lerp(.15,1.25,smooth3(.45,1,u))}
 SWF.bd=bd*air;SWF.am=lerp(SWF.am,.10,1-Math.exp(-dt*10));SWF.lit=1;
 // its middle follows the arc. It starts and ends with its back just under
 const x=L.run*u*j.dir,cx=c.x+Math.cos(wa)*x,cz=c.z+Math.sin(wa)*x,cy=wy-.55*mid*(1-air)-.10*len+4*h*u*(1-u);
 fm.rotation.set(D.ray?roll*.3:roll,L.hd+yaw,pit,'YZX');fm.position.copy(V3(mid,0,0).applyQuaternion(fm.quaternion)).add(_l3b.set(cx,cy,cz));setSwim();
 // it leaves the surface in a sheet of water and drips all the way over
 if(!calmUI.matches&&u>.02&&u<.7){L.out-=dt;if(L.out<0){L.out=.045;drip(V3(-(.35+Math.random()*.6)*len,0,0).applyQuaternion(fm.quaternion).add(fm.position),2+Math.round(len*1.5*(1-u)),vx*j.dir*Math.cos(wa)*.6,vy*.55,vx*j.dir*Math.sin(wa)*.6)}}
 SWF.yaw=L.hd+yaw+Math.PI/2;SWF.vy=0;SWF.roll=nrm(roll);SWF.pit=clamp(nrm(pit),-.9,.5);
 return noseAt(fm,len)}
const _l3b=V3();
// drops that fall off the body, in the air
function drip(p,n,vx,vy,vz){const a=spray.geometry.attributes.position.array;for(let i=0;i<n;i++){const j=G.bi=(G.bi+1)%260;a[j*3]=p.x+(Math.random()-.5)*.12;a[j*3+1]=p.y+(Math.random()-.5)*.10;a[j*3+2]=p.z+(Math.random()-.5)*.12;G.bv.set([vx+(Math.random()-.5)*.9,vy+(Math.random()-.3)*.8,vz+(Math.random()-.5)*.9,.45+Math.random()*.4,.012+Math.random()*.026],j*5)}}
// ── in your hands ── mostly still, breathing hard, then a sudden kick
const HK={t:0,n:1.1,k:0,s:1};
function heldFish(t,len,start){if(start||t<HK.t||t-HK.t>1)Object.assign(HK,{t,n:t+1.0,k:start?1:0,s:1});const dt=t-HK.t;HK.t=t;if(t>HK.n){HK.n=t+2.2+Math.random()*3.4;HK.k=.55+.45*Math.random();HK.s=-HK.s}HK.k*=Math.exp(-dt*2.3);const f=clamp(3/Math.sqrt(clamp(len,.25,2)),2,5)*6.283,q=calmUI.matches?.3:1;fishU.uPh.value=t*f*.55;fishU.uAm.value=.006+.035*HK.k*q;fishU.uBd.value=HK.s*HK.k*.62*Math.sin(t*f)*q;fishU.uBr.value=Math.pow(.5+.5*Math.sin(t*5.2),1.6);fishU.uLit.value=0;return HK.k*q}
const fishSplash=(F,n,b)=>G.fm&&G.fm.visible&&SWF.jp?splashAt(V3(-.42*SWF.len,0,0).applyQuaternion(G.fm.quaternion).add(G.fm.position),n,b):splash(F.h*.3048,G.az+F.az,n,b);
// a leaping copy over a feeding school: u = 0..1 through the air, len in meters
function leapClone(m,u,len,yaw,pk,run,dt){const o=m.userData.own,ph=m.userData.ph=(m.userData.ph||0)+dt*6.283*beatHz(len,1);o.uPh.value=ph;o.uAm.value=.10;o.uBd.value=.45*Math.sin(ph*.5+1)*Math.sin(u*Math.PI);o.uLit.value=.3;m.rotation.set(.35*Math.sin(u*Math.PI)*Math.sin(m.id),yaw,Math.atan2(pk*4*(1-2*u),run)*.92,'YZX')}
