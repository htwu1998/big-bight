// ───────── Dance on the Avalon ───────── (Rick, Dec 28: "stand on it and you can dance") step onto the lit floor and join in: you see yourself from outside, a finger or the mouse turns the picture, walking on ends it. Friends aboard see you dance: number 6 or 7 where 0 is walking (81n), and going from one to the other is another step
const YDN={on:0,g:null,n:0,a:0,p:.10,h:0};
const ydOn=()=>acNearY(PYD.d1)&&YWK.x>-1.95&&YWK.x<1.95&&YWK.z>10.4&&YWK.z<14.6;
function ydBar(){acBar([[tr('Another move','切换舞步'),ydMove,{on:0}],[tr('Stop dancing','停止跳舞'),()=>ydStop(),{on:1}]],1)}
function ydMove(){YDN.n++;const r=YDN.g?.userData.rig;if(r)r.ds=((r.ds||0)+1)%6;pub()}
// the picture starts in front of you, or as far round as it takes for nobody to stand in between
function ydSide(){let b=0,bd=1e9;for(let i=0;i<16;i++){const a=YWK.yaw+(i-8)*Math.PI/8-.3,dx=-Math.sin(a),dz=-Math.cos(a);let c=Math.abs(nrm(a-YWK.yaw))*.35;if(YWK.x+dx*2.5>2.2||YWK.z+dz*2.5<8.6)c+=.5;for(const o of [...PY.cr,...YN.m.values()]){const g=o.g;if(!g?.visible||Math.abs(g.position.y-YWK.y)>.6)continue;const X=g.position.x-YWK.x,Z=g.position.z-YWK.z,u=X*dx+Z*dz,w=Math.abs(X*dz-Z*dx);if(u>.3&&u<3.1&&w<.65)c+=1.2-w}if(c<bd){bd=c;b=a}}return nrm(b)}
function ydGo(){if(YDN.on||!PY.on||PY.gate||AC.on||JS.on||!PPL.ok||!ydOn())return;acLook(0);YDN.on=1;YDN.h=YWK.yaw;YDN.a=ydSide();YDN.p=.10;YDN.cp=null;AC.near=null;PY.gate=1;PY.yaw=PY.pit=0;YWK.k={};YWK.mv=[0,0];const g=YDN.g=person({...lookOf(S.look)},'stand',{fine:1,mood:1});g.traverse(o=>o.frustumCulled=false);shady(g);g.position.set(YWK.x,YWK.y,YWK.z);g.rotation.y=YDN.h;if(g.userData.rig)g.userData.rig.ds=(Math.random()*6)|0;PY.g.add(g);wkUi();if(dsNow().c===undefined)dsPick('neon');ydBar();pub()}
function ydFree(){YDN.on=0;if(YDN.g){YDN.g.removeFromParent();freeP(YDN.g);YDN.g=null}}
function ydStop(){if(!YDN.on)return;ydFree();if(!PY.on)return;PY.gate=0;acBar();AC.near='?';YWK.yaw=YDN.h;YWK.pit=0;YWK.k={};wkSet();wkUi();pub()}
function ydTick(dt){const g=YDN.g,r=g?.userData.rig;if(!g)return ydStop();
 YDN.a=nrm(YDN.a+PY.yaw*1.3);YDN.p=clamp(YDN.p-PY.pit*.8,-.10,.42);PY.yaw=PY.pit=0;if(PY.d)PY.d=[MG.px,MG.py,0,0];
 if(r)bodyDance(r,U.uT.value);
 const W=innerWidth>innerHeight,d=W?2.5:3.0,a=YDN.a+.10*Math.sin(U.uT.value*.3),P=V3(clamp(YWK.x+Math.sin(a)*Math.cos(YDN.p)*-d,-3.3,2.15),clamp(YWK.y+1.15+Math.sin(YDN.p)*d,YWK.y+.5,YWK.y+2.15),clamp(YWK.z-Math.cos(a)*Math.cos(YDN.p)*d,8.6,15.4)),T=V3(YWK.x,YWK.y+(W?1.0:.95),YWK.z),k=1-Math.exp(-dt*7);
 YDN.cp=YDN.cp?YDN.cp.lerp(P,k):P;PY.ws={k:'walk',n:['Dance floor','舞池'],p:YDN.cp.toArray(),t:T.toArray()}}
{const P=PLAY.partyyacht,t0=P.tick;P.tick=function(dt){if(YDN.on&&PY.on)ydTick(Math.min(dt,.06));t0.call(this,dt)};
 const f0=pyFree;pyFree=()=>{ydFree();f0()};
 addEventListener('keydown',e=>{if(!YDN.on||e.repeat||e.metaKey||e.ctrlKey||/INPUT|TEXTAREA/.test(e.target?.tagName))return;if(/^(Key[WASD]|Arrow|Escape)/.test(e.code)){e.preventDefault();ydStop()}});
 const s=AC.spots.find(s=>s.k==='floor'),b=s.btn;s.near=()=>ydOn()&&!AC.spots.find(s=>s.k==='dj').near();s.btn=()=>[[tr('Dance','跳舞'),ydGo,{on:1}],...b()];
 const m0=ynMe;ynMe=()=>YDN.on?{...ynPack(YWK.x,YWK.y,YWK.z,6+(YDN.n&1)),y:r2(nrm(YDN.h))}:m0();
 const p0=ynPose;ynPose=(m,dt)=>{const k=m.t?.k,r=m.g?.userData.rig;if(k===6||k===7){if(!r)return;if(m.dk!==k){m.ds=((m.ds??(Math.random()*6|0))+(m.dk>5?1:0))%6;m.dk=k}r.ds=m.ds;m.g.rotation.x=0;return bodyDance(r,U.uT.value)}if(m.dk>5&&r)r.root.quaternion.identity();if(m.dk!==undefined)m.dk=k;return p0(m,dt)}}
// ── a seat is for one ── the guests take turns on the sofa by themselves on every phone, so on yours somebody could be sitting where a friend has just sat down (Rick, Dec 28: she sat in a friend's lap). Who takes turns gets up and goes to dance; anybody else is not there while your friend is
const ydSat=c=>{if(!/^(lounge|perch|sit|lie)$/.test(c.d[5]))return 0;const y=[1.01,PYD.d1,PYD.d2,PYD.d3,PYD.dL,PYD.dB][c.d[2]],at=(x,Y,z)=>Math.abs(Y-y)<.6&&Math.hypot(c.d[1]-x,c.d[3]-z)<.48;for(const m of YN.m.values())if(m.t&&(m.t.k>0&&m.t.k<6)&&at(m.t.x,m.t.y,m.t.z))return 1;return LN.o&&AC.on&&at(LN.o.x,LN.o.y,LN.o.z)?1:0};
{const c0=pyCrew;pyCrew=()=>{c0();if(!YN.m.size&&!LN.o)return;for(const c of PY.cr){const b=ydSat(c);if(b&&c.d[7].tn&&!DNC.m&&c.g?.visible){const P=DNC.sp.filter(s=>!dnUsed(s[0],s[1]));if(P.length)dnGo(c,P[0],0)}if(b&&!(c.d[7].tn&&DNC.m?.c===c)&&c.g)c.g.visible=false}}}
