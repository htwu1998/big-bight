// ───────── Every seat in every cabin ───────── (Rick, Dec 28: "I want to be able to sit down in the cabin")
// Each bench, sofa, berth edge and captain's chair is a line [x1,z1,x2,z2] where the eyes of whoever sits there are. You sit where you stand along it, and beside a friend who is already there
const CBS={
cabin:[[-.60,-1.66,-.60,-.62,-Math.PI/2,.46],[.52,-.92,.52,-.92,0,.56]],
express:[[-.78,-3.16,-.78,-2.40,-Math.PI/2,.46],[-.32,-3.52,.32,-3.52,Math.PI,.63]],
sport:[[-.26,-2.34,.26,-2.34,Math.PI,.59]],
yacht:[[-1.24,-.12,-1.24,1.36,-Math.PI/2,.46],[-1.40,-2.26,-.84,-2.26,Math.PI,.46],[-1.40,-1.14,-.84,-1.14,0,.46]],
hardtop:[[-.62,-.15,-.62,-.15,-Math.PI/2,.80],[.56,-.35,.56,-.35,0,.56]],
pilot:[[-.62,-.52,-.62,-.36,-Math.PI/2,.46],[.56,-.43,.56,-.43,0,.56]],
longhaul:[[-.78,-2.21,-.32,-2.21,Math.PI,.46],[-.78,-1.25,-.32,-1.25,0,.46],[.70,-2.27,.70,-2.27,0,.56]]};
// the old single points go; the map and the rest of the game still find a seat in the list of things to use
for(const k in CBS){const D=cbDef(k);D.use=D.use.filter(u=>u.k!=='seat');for(const [a,b,c,e,ry,h] of CBS[k])D.use.push({k:'seat',L:[a,b,c,e],s:[(a+c)/2,(b+e)/2,ry,h],x:(a+c)/2,z:(b+e)/2})}
const cbOnL=([a,b,c,e],x,z)=>{const l=(c-a)**2+(e-b)**2,t=l?clamp(((x-a)*(c-a)+(z-b)*(e-b))/l,0,1):0;return[lerp(a,c,t),lerp(b,e,t)]};
// the seat you mean: close to you, or a little further off when you look at it
function cbSeat(){const D=cbDef();if(!D||CB.sit||CB.rise||!cbInside()||Math.abs(FRE.y-(CB.on?CBR[CB.k].d:ALU[G.boat].d))>.3)return null;let b=null,bd=9;for(const u of D.use){if(!u.L)continue;const p=cbOnL(u.L,FRE.x,FRE.z),dx=p[0]-FRE.x,dz=p[1]-FRE.z,d=Math.hypot(dx,dz),c=d>.05?(dx*Math.sin(FRE.yaw)-dz*Math.cos(FRE.yaw))/d:1;if(d>(c>.6?1.7:1.05))continue;const q=d-.5*c;if(q<bd){bd=q;b=u}}return b}
// where along it: as near as you can get to where you stand, but not on somebody's lap
function cbSpot(u){const [a,b,c,e]=u.L,me=cbOnL(u.L,FRE.x,FRE.z),O=[...M.mates.values()].filter(m=>m.g?.visible).map(m=>m.g.position),free=p=>O.every(o=>Math.hypot(o.x-p[0],o.z-p[1])>.46);if(free(me))return me;let r=null,rd=9;for(let i=0;i<=8;i++){const p=[lerp(a,c,i/8),lerp(b,e,i/8)],d=Math.hypot(p[0]-me[0],p[1]-me[1]);if(free(p)&&d<rd){rd=d;r=p}}return r}
{const s0=cbSit;cbSit=u=>{if(!u.L)return s0(u);const p=cbSpot(u);if(!p)return say(tr('Somebody sits there.','那儿有人坐了。'));const f=[FRE.x,FRE.z,FRE.y,FRE.yaw,FRE.pit];s0({...u,s:[p[0],p[1],u.s[2],u.s[3]]});CB.sit.fr=f;CB.sit.to=[FRE.x,FRE.z,FRE.y,FRE.yaw,FRE.pit];CB.sit.a=0;[FRE.x,FRE.z,FRE.y,FRE.yaw,FRE.pit]=f};
 // getting up takes a moment too. Whoever is thrown out of the cabin (1) is out at once
 const u0=cbUp;cbUp=q=>{const s=CB.sit;CB.rise=null;if(!s?.to||q===1)return u0(q);const f=[FRE.x,FRE.z,FRE.y];u0(q);CB.rise={f,t:[FRE.x,FRE.z,FRE.y],a:0};[FRE.x,FRE.z,FRE.y]=f};
 const fs=freStep;freStep=dt=>{const s=CB.sit,r=CB.rise;if(s?.to&&s.a<1){s.a=Math.min(1,s.a+dt/.55);const k=smooth3(0,1,s.a);[FRE.x,FRE.z]=[0,1].map(i=>lerp(s.fr[i],s.to[i],smooth3(0,.8,s.a)));FRE.y=lerp(s.fr[2],s.to[2],smooth3(.25,1,s.a));FRE.yaw=nrm(s.fr[3]+nrm(s.to[3]-s.fr[3])*k);FRE.pit=lerp(s.fr[4],s.to[4],k)}else if(r&&!s){if(!FRE.on||!cbInside()&&!CB.on){CB.rise=null}else{r.a=Math.min(1,r.a+dt/.42);FRE.x=lerp(r.f[0],r.t[0],smooth3(.15,1,r.a));FRE.z=lerp(r.f[1],r.t[1],smooth3(.15,1,r.a));FRE.y=lerp(r.f[2],r.t[2],smooth3(0,.8,r.a));if(r.a>=1){CB.rise=null;CB.key='';FRE.fy=0}return}}fs(dt)};
 const fo=freOff;freOff=q=>{CB.rise=null;fo(q)};const co=cbOut;cbOut=(...a)=>{CB.rise=null;return co(...a)};const bb=buildBoat;buildBoat=k=>{CB.rise=null;bb(k)}}
// your own legs in front of you, hands in your lap. The arm with the remote is the one on the picture, so the body leaves its own out
function bwSeat(g,r,m,dt){const s=CB.sit,[x,z,ry,h]=s.u.s,yaw=-ry,d=(CB.on?CBR[CB.k].d:ALU[G.boat].d),b=.12;g.visible=!s.to||s.a>.45;g.rotation.order='YXZ';g.rotation.set(0,-yaw,0);g.position.set(x-Math.sin(yaw)*b,d+h-.51,z+Math.cos(yaw)*b);aSit(r,U.uT.value,{h:.51,N:['lap']});m.v=0;m.x=FRE.x;m.z=FRE.z;m.h=undefined;r.b[r.i('R UpperArm')].scale.setScalar(typeof TVR!=='undefined'&&TVR.g||FRE.dr?.001:1);g.updateMatrixWorld(true)}
