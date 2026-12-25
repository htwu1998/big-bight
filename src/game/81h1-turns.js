// ───────── Turns on the floor ───────── five people share four places to dance and the sofa beside the DJ. One gets up and joins in, then one of the dancers goes to sit down
// [x, z, facing]; a seat also has the spot on the deck in front of it
const DNC={w:9,m:null,last:null,sp:[[0,11.75,8],[-.95,12.5,-14],[.95,12.45,18],[.05,13.45,-6]],st:[[1.0,16.9,0,1.05,16.38],[1.7,16.9,0,1.7,16.38]]};
// from the pose somebody is in to another one, without a jump
function dnPose(c,k,T){const r=c.g.userData.rig,f=PYPOSE[k];c.bf=r.b.map(b=>b.quaternion.clone());c.bp=r.root.position.clone();c.bu=0;c.pose=(r,t)=>{f(r,t);if(!c.bf)return;const u=smooth3(0,1,c.bu/T);if(u>=1){c.bf=null;return}r.b.forEach((b,i)=>b.quaternion.copy(_qa.copy(c.bf[i]).slerp(b.quaternion,u)));r.root.position.lerpVectors(c.bp,r.root.position.clone(),u)}}
const dnUsed=(x,z)=>PY.cr.some(c=>c.d[2]===1&&Math.hypot(c.d[1]-x,c.d[3]-z)<.3)||Math.abs(YWK.y-PYD.d1)<.5&&Math.hypot(YWK.x-x,YWK.z-z)<.7||!!LN.o&&Math.hypot(LN.o.x-x,LN.o.z-z)<.45||[...YN.m.values()].some(o=>{const p=(o.g||o)?.position;return p&&Math.abs(p.y-PYD.d1)<.6&&Math.hypot(p.x-x,p.z-z)<.5});
// the way there: round the end of the booth, and past anyone standing on the line
function dnWay(c,a,b){const L=[a,[1.45,15.0],b],W=[];for(let i=1;i<L.length;i++){const [p,q]=[L[i-1],L[i]],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1,H=[];for(const o of PY.cr){if(o===c||!o.g||o.d[2]!==1)continue;const X=o.g.position.x-p[0],Z=o.g.position.z-p[1],u=(X*dx+Z*dz)/l,s=(X*dz-Z*dx)/l;if(u<.35||u>l-.35||Math.abs(s)>.55)continue;const k=(s>0?-1:1)*(.62-Math.abs(s));H.push([u,[p[0]+dx/l*u+dz/l*k,p[1]+dz/l*u-dx/l*k]])}H.sort((m,n)=>m[0]-n[0]);W.push(...H.map(h=>h[1]),q)}return W}
function dnGo(c,to,seat){const f=c.d[5]==='lounge'?DNC.st.find(s=>Math.hypot(s[0]-c.d[1],s[1]-c.d[3])<.3):null;c.d=[...c.d];[c.d[1],c.d[3],c.d[4]]=to;c.d[5]=seat?'lounge':'dance';DNC.last=c;DNC.w=9+Math.random()*7;
 // out of sight there is nothing to act out
 if(!c.g?.visible){if(c.g){c.g.position.set(to[0],c.g.position.y,to[1]);c.g.rotation.y=-to[2]*Math.PI/180;c.pose=PYPOSE[c.d[5]]}return}
 DNC.m={c,to,seat,f,t:0,k:f?'up':'walk',h:0};dnPose(c,'stroll',f?.85:.45);if(!f)dnWalk()}
function dnWalk(){const m=DNC.m,{c,to,seat}=m,p=c.g.position,W=dnWay(c,[p.x,p.z],seat?[to[3],to[4]]:[to[0],to[1]]),r=c.g.userData.rig;m.k='walk';r.ft=null;r.wa=0;c.away=0;c.wp=(r,t)=>c.pose(r,t);c.wk={n:0,v:0,w:0,a:0,f:null,sw:null,last:'R',to:W.shift(),via:W,end:-to[2]*Math.PI/180}}
function dnTick(dt){dt=Math.min(dt,.05);const T=PY.cr.filter(c=>c.d[7].tn);for(const c of T)if(c.bf){c.bu+=dt;if(c.g?.visible)c.pose(c.g.userData.rig,c.t)}const m=DNC.m;
 if(m){const {c,to,seat,f}=m;m.t+=dt;if(!c.g){DNC.m=null;return}const p=c.g.position;
  if(m.k==='up'){const u=smooth3(.1,.9,m.t);p.x=lerp(f[0],f[3],u);p.z=lerp(f[1],f[4],u);if(m.t>.95)dnWalk()}
  else if(m.k==='walk'){const W=c.wk,X=YWK.x-p.x,Z=YWK.z-p.z,d=Math.hypot(X,Z),A=c.g.rotation.y,near=Math.abs(YWK.y-p.y)<.6&&d<.8&&(-X*Math.sin(A)-Z*Math.cos(A))/d>.35;
   // waits for you to step aside, but not for ever
   m.h=near?m.h+dt:Math.max(0,m.h-dt*.5);W.hold=near&&m.h<2.2;if(c.g.visible)gdWalk(c,dt);else{p.x=seat?to[3]:to[0];p.z=seat?to[4]:to[1];c.away=1}
   if(c.away===1){c.wp=null;c.wk=null;c.g.userData.rig.ft=null;c.g.rotation.y=-to[2]*Math.PI/180;if(seat){m.k='down';m.t=0;dnPose(c,'lounge',.95)}else{dnPose(c,'dance',.7);DNC.m=null}}}
  else{const u=smooth3(.05,.9,m.t);p.x=lerp(to[3],to[0],u);p.z=lerp(to[4],to[1],u);if(m.t>1)DNC.m=null}
  return}
 DNC.w-=dt;if(DNC.w>0||!T.length)return;const on=T.filter(c=>c.d[5]==='dance'),sit=on.length<=3,A=(sit?T.filter(c=>c.d[5]==='lounge'):on).filter(c=>c!==DNC.last),P=(sit?DNC.sp:DNC.st).filter(s=>!dnUsed(s[0],s[1]));if(!A.length||!P.length){DNC.w=3;return}dnGo(A[Math.random()*A.length|0],P[Math.random()*P.length|0],!sit)}
{const P=PLAY.partyyacht,st=P.start,tk=P.tick;P.start=function(){DNC.m=DNC.last=null;DNC.w=9;st.call(this);if(YPH.length)ypHang(PY.g)};P.tick=function(dt){tk.call(this,dt);if(PY.on&&!JS.on)dnTick(dt)}}
