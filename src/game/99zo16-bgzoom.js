// ───────── Closer to the board ───────── (Rick, Dec 29: "some of it is hard to read: tap twice to go closer, twice again to go back"). Two taps on a place, the wheel, or two fingers; close up a drag moves along the board. Each looks for themselves, nothing is sent
const BZM={k:1,x:0,z:0,to:1,tx:0,tz:0,p:new Map(),pin:null,last:null,moved:0};
const bzmOn=()=>MR.on===1&&MR.act?.gr!==undefined&&!!BGT.k&&!!BGT.vw&&!open&&!!MG.cam,bzmHit=e=>e.target?.id==='wk'||e.target?.id==='miniv'||e.target?.tagName==='CANVAS';
const _bzR=new THREE.Raycaster(),_bzP=new THREE.Plane(V3(0,1,0),0);
function bzmSpot(X,Y){_bzR.setFromCamera(new THREE.Vector2(X/innerWidth*2-1,1-Y/innerHeight*2),MG.cam);_bzP.constant=-(MRD.UY+GRM.h+.033);const h=_bzR.ray.intersectPlane(_bzP,V3());return h?[h.x-GRM.x,h.z-GRM.z]:null}
function bzmClamp(){BZM.to=clamp(BZM.to,1,3.6);const m=1.05*(1-1/BZM.to),[w,h]=bgHalf();BZM.tx=clamp(BZM.tx,-m*w,m*w);BZM.tz=clamp(BZM.tz,-m*h,m*h)}
// nearer by f, and what lies under the finger stays there
function bzmBy(f,q){const k=clamp(BZM.to*f,1,3.6),r=1-BZM.to/k;if(q){BZM.tx+=(q[0]-BZM.tx)*r;BZM.tz+=(q[1]-BZM.tz)*r}BZM.to=k;bzmClamp()}
const bzmOff=()=>{BZM.to=1;BZM.tx=BZM.tz=0};
document.addEventListener('pointerdown',e=>{if(!bzmOn()||!bzmHit(e))return;BZM.p.set(e.pointerId,[e.clientX,e.clientY]);if(BZM.p.size===1)BZM.moved=0;else BZM.last=null;BZM.pin=null},true);
document.addEventListener('pointermove',e=>{const o=BZM.p.get(e.pointerId);if(!o)return;if(!bzmOn()){BZM.p.clear();return}const n=[e.clientX,e.clientY];BZM.p.set(e.pointerId,n);if(BZM.p.size===2){const [a,b]=[...BZM.p.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);BZM.moved=99;if(BZM.pin>20)bzmBy(d/BZM.pin,bzmSpot((a[0]+b[0])/2,(a[1]+b[1])/2));BZM.pin=d}else if(BZM.p.size===1){BZM.moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(BZM.to>1.02&&BZM.moved>8){const a=bzmSpot(...o),b=bzmSpot(...n);if(a&&b){BZM.tx+=a[0]-b[0];BZM.tz+=a[1]-b[1];bzmClamp()}}}},true);
const bzmUp=e=>{if(!BZM.p.delete(e.pointerId))return;BZM.pin=null;if(e.type!=='pointerup'||BZM.moved>12||BZM.p.size||!bzmOn())return;const t=performance.now(),l=BZM.last;if(l&&t-l[0]<340&&Math.hypot(l[1]-e.clientX,l[2]-e.clientY)<34){BZM.last=null;if(BZM.to>1.15)bzmOff();else{const q=bzmSpot(e.clientX,e.clientY);BZM.to=2.5;if(q){BZM.tx=q[0];BZM.tz=q[1]}bzmClamp()}/* the first tap may have picked something */setTimeout(()=>{if(BGT.sel>=0){BGT.sel=-1;bgUi()}},0)}else BZM.last=[t,e.clientX,e.clientY]};
document.addEventListener('pointerup',bzmUp,true);document.addEventListener('pointercancel',bzmUp,true);
document.addEventListener('wheel',e=>{if(!bzmOn()||!bzmHit(e))return;e.preventDefault();bzmBy(Math.exp(-clamp(e.deltaY,-60,60)*(e.ctrlKey?.012:.0045)),bzmSpot(e.clientX,e.clientY))},{passive:false,capture:true});
function bzmTick(dt){if(!bzmOn()){BZM.p.clear();bzmOff()}const e=1-Math.exp(-dt*9);BZM.k=lerp(BZM.k,BZM.to,e);BZM.x=lerp(BZM.x,BZM.tx,e);BZM.z=lerp(BZM.z,BZM.tz,e)}
{const t=bgtTick;bgtTick=dt=>{bzmTick(dt);t(dt)};const s=bgSat;bgSat=q=>{s(q);if(BGT.k&&!S.bgz){S.bgz=1;setTimeout(()=>{if(bzmOn()&&!document.querySelector('#gbv .big'))prSay(tr('Tap twice to look closer, twice again to go back.','双击放大看细节，再双击缩回来。'),4200)},1600)}}}
