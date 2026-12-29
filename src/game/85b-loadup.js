// ───────── From the truck to the boat ───────── (Rick, Dec 29) before you leave Marina del Rey the captain takes the gear off the old truck in the lot, one move of the camera follows it along the front of the hotel you live in and down to the dock, everything goes aboard, and then the captain steps off the boat and asks whether everybody is ready
// D.ph of the dock shot (85): 1 at the truck, 2 on the way, 0 loading as before, 3 the captain comes off the boat and talks
const LUP={z:{},T:8.2,hid:[2.3,2.9],seen:0},LUT={
 off:['Coming down! Everything is aboard.','我下来喽！东西都装好了。'],
 ask:['How’s everybody doing today? You ready?','大家今天怎么样？准备好了吗？'],
 a:[[['Been waiting all week!','好得很，就等今天了！'],['That’s what I like to hear. Climb aboard.','我就爱听这个，上船吧。']],[['Barely slept last night','昨晚激动得没睡着'],['Nobody sleeps before a fishing trip. There’s coffee on the boat.','出海前谁睡得着啊，船上有咖啡。']]]};
for(const k of CPK)SPW['c_'+k]=[k];
const lpKey=()=>capNow()||'walt',lpName=()=>tr(...CPS[lpKey()].n),lpSea=()=>!!RIDE.P?.sea;
const lpSay=(D,q)=>{lvBub('lpcap',tr(...q));spk('c_'+lpKey(),q,{pri:2})};
// the cart: its front, where the handle is, points to -z
function lpCart(){const P=[],bx=(w,h,d,c,x,y,z)=>P.push([new THREE.BoxGeometry(w,h,d),c,at4(x,y,z)]),bar=(a,b,r,c)=>{const q=span(V3(...a),V3(...b),r);P.push([q[0],c,q[1]])},W=[];bx(.85,.06,1.5,'#3f6f8c',0,.345,0);bx(.88,.05,.04,'#2b4d62',0,.385,-.74);bx(.88,.05,.04,'#2b4d62',0,.385,.74);for(const s of [1,-1])for(const t of [1,-1]){P.push([new THREE.CylinderGeometry(.13,.13,.06,18).rotateZ(Math.PI/2),'#1d262b',at4(s*.36,.135,t*.5)],[new THREE.CylinderGeometry(.055,.055,.065,12).rotateZ(Math.PI/2),'#aab2b8',at4(s*.36,.135,t*.5)]);bar([s*.30,.135,t*.5],[s*.30,.32,t*.5],.018,'#2b4d62')}
 for(const s of [1,-1])bar([s*.13,.36,-.74],[s*.13,.80,-1.22],.013,'#aab2b8');bar([-.17,.80,-1.22],[.17,.80,-1.22],.017,'#1d262b');const g=new THREE.Group(),m=new THREE.Mesh(shape(P),vmat({roughness:.7}));m.castShadow=m.receiveShadow=true;g.add(m);return g}
const lpSlot=i=>[i%2?.18:-.18,.375+(i>1?.02:0),-.55+i*.27];
// from the truck's own measure to the harbor's: she stands with her nose to +x
const lpT=(x,y,z)=>[LOTP.x-z,LOTP.y+.006+y,LOTP.z+x],LPB=[[.36,2.42],[-.10,1.82],[.55,1.95],[-.36,2.34],[.34,2.02]];
function lpStart(D){const F=RIDE,o=D.o,m=D.mn[0],c=m.c;if(!F.hb||!c||!lpSea())return;const n0=LUP.seen++?Math.max(0,D.N-2):0;
 Object.assign(D,{ph:1,pt:0,c:n0,ca:lpCart(),cs:'a',cw:0});D.g.add(D.ca);D.ca.position.set(30.1,LOTP.y,42.05);D.ca.rotation.y=Math.PI/2;
 D.cap={g:c.g,t:{k:0,h:0},v:0,h:-Math.PI/2};c.g.position.set(30.75,LOTP.y,43.6);c.g.rotation.y=-Math.PI/2;
 D.it.forEach((q,i)=>{const k=D.N<5?[0,2,3][i]:i;if(i<n0){q.lp=1;return}const b=LPB[k],p=lpT(b[0],.915,b[1]);q.m.position.set(...p);q.m.rotation.y=k===2?0:Math.PI/2+i*.3});lpRide(D);
 const p=D.mn[1].c;if(p){p.g.position.set(o.cx-.85,.61,o.cz-1.9);p.g.rotation.y=Math.PI+.4}
 D.say=[3.7,'c_'+lpKey(),['Morning! Let’s get this gear off the truck before the ice melts.','来啦！先把皮卡上的东西卸了，别让冰化了。']];D.sayb=1;lpAim(D)}
// what lies on the cart goes where the cart goes
function lpRide(D){const g=D.ca,a=g.rotation.y,s=Math.sin(a),c=Math.cos(a);D.it.forEach((q,i)=>{if(q.lp!==1)return;const [x,y,z]=lpSlot(i),k=D.N<5?[0,2,3][i]:i;q.m.position.set(g.position.x+x*c+z*s,g.position.y+y,g.position.z-x*s+z*c);q.m.rotation.y=a+(k===2?Math.PI/2:i*.4)})}
// a step toward a place; true once there
function lpGo(m,x,z,v,dt,end){const p=m.g.position,X=x-p.x,Z=z-p.z,l=Math.hypot(X,Z);if(l<.05){m.v=lerp(m.v,0,1-Math.exp(-dt*12));if(end===undefined)return true;m.h+=nrm(end-m.h)*(1-Math.exp(-dt*9));return Math.abs(nrm(end-m.h))<.35}const w=Math.atan2(-X,-Z);m.h+=nrm(w-m.h)*(1-Math.exp(-dt*10));m.v=lerp(m.v,v,1-Math.exp(-dt*7));const k=Math.min(l,m.v*dt*clamp(1.35-Math.abs(nrm(w-m.h))*.8,.25,1));p.x+=X/l*k;p.z+=Z/l*k;return false}
const lpPose=(D,m,dt)=>{m.g.rotation.y=m.h;lvPose(m,Math.min(dt,.05),0)};
// the cart runs after whoever pulls it
function lpPull(D,dt){const m=D.cap,g=D.ca,p=m.g.position,L=1.62,x=p.x-g.position.x,z=p.z-g.position.z,l=Math.hypot(x,z)||1;if(l>L){g.position.x+=x/l*(l-L);g.position.z+=z/l*(l-L)}const w=Math.atan2(-x,-z);g.rotation.y+=nrm(w-g.rotation.y)*(1-Math.exp(-dt*9));g.position.y=p.y;const r=m.g.userData.rig;if(r){r.reach('R UpperArm','R Forearm','R Hand',V3(.24,.80,.40),V3(.7,-.4,.6));r.hand('R',V3(.05,-.75,.6),V3(-.9,0,.1),.9,.6);r.done()}lpRide(D)}
function lpTick(D,dt){const F=RIDE,o=D.o,m=D.cap,p=m.g.position,q=clamp(D.sp/1.9,1,2.6);D.sp=Math.max(1.9,D.sp-dt*.35);D.pt+=dt*(D.ph===2?Math.min(1.6,q):q);const d=dt*q;
 if(D.ph===1){const i=D.c,it=D.it[i],r=m.g.userData.rig;D.cw+=d;let hold=0;
  if(D.cs==='a'){const k=D.N<5?[0,2,3][i]:i,b=lpT(LPB[k][0],0,0);if(lpGo(m,30.80,clamp(b[2],43.3,44.1),1.25,d,-Math.PI/2)){D.cs='t';D.cw=0;it.f=it.m.position.clone();it.fr=it.m.rotation.y}}
  if(D.cs==='t'||D.cs==='b'||D.cs==='p'){const s=Math.sin(m.h),c=Math.cos(m.h),hx=p.x-s*.42,hz=p.z-c*.42,hy=p.y+.86;
   if(D.cs==='t'){const u=clamp(D.cw/.55,0,1),e=u*u*(3-2*u);it.m.position.set(lerp(it.f.x,hx,e),lerp(it.f.y,hy,e)+Math.sin(u*Math.PI)*.10,lerp(it.f.z,hz,e));hold=.35+.65*u;if(u>=1){D.cs='b';snd.hiss(.05,500,.05,.8)}m.v*=.8}
   else if(D.cs==='b'){it.m.position.set(hx,hy,hz);it.m.rotation.y=m.h;hold=1;if(lpGo(m,30.1+(i-2)*.12,42.95,1.25,d,0)){D.cs='p';D.cw=0;it.f=it.m.position.clone();it.fr=it.m.rotation.y}}
   else{const u=clamp(D.cw/.42,0,1),[x,y,z]=lpSlot(i),a=D.ca.rotation.y,X=D.ca.position.x+x*Math.cos(a)+z*Math.sin(a),Z=D.ca.position.z-x*Math.sin(a)+z*Math.cos(a);it.m.position.set(lerp(it.f.x,X,u),lerp(it.f.y,D.ca.position.y+y,u)+Math.sin(u*Math.PI)*.06,lerp(it.f.z,Z,u));hold=1-u*.7;m.v*=.8;if(u>=1){it.lp=1;D.c++;snd.thud(.20,96);D.cs=D.c>=D.N?'c':'a';D.cw=0;if(!D.out)depPanel()}}}
  else if(D.cs==='c'&&lpGo(m,28.45,42.05,1.25,d,Math.PI/2)){D.ph=2;D.pt=0;D.cs='';if(!D.out)depPanel()}
  lpPose(D,m,dt);if(r&&hold)depHold(r,lerp(.80,1.0,clamp(hold,0,1)));lpRide(D);return}
 // on the way. While the camera looks at the hotel he takes the short cut nobody sees
 const y=(x,z)=>z>36?x>28?LOTP.y:MRD.MY:z>19.6?MRD.DY:.605;
 if(!D.cut){lpGo(m,12,42.05,1.55,d);if(D.pt>LUP.hid[0]){D.cut=1;const e=[o.cx,o.cz-1.62],a=o.pw,W=[[3.42,30],[3.42,22],[a,18.4],[a,15],[o.cx,Math.max(o.cz+1.2,Math.min(12.5,F.z1+3))],e].filter((q,i)=>i===5||q[1]>o.cz+1);/* so far from the end that he gets there with the camera */let left=1.55*(LUP.T-LUP.hid[0]+.5),i=W.length-1;while(i>0){const l=Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1]);if(l>=left)break;left-=l;i--}const A=W[Math.max(1,i)],B=W[Math.max(0,i-1)],l=Math.hypot(A[0]-B[0],A[1]-B[1])||1,k=Math.min(1,left/l);p.set(lerp(A[0],B[0],k),0,lerp(A[1],B[1],k));D.way=W.slice(Math.max(1,i));m.h=Math.atan2(-(A[0]-p.x),-(A[1]-p.z));D.ca.position.set(p.x+Math.sin(m.h)*1.62,0,p.z+Math.cos(m.h)*1.62);D.ca.rotation.y=m.h}}
 else if(D.way.length){const [x,z]=D.way[0];if(lpGo(m,x,z,1.55,d)||D.way.length>1&&Math.hypot(x-p.x,z-p.z)<.5)D.way.shift()}
 else if(D.pt>LUP.T){D.ph=0;D.ca.position.set(o.cx,.605,o.cz);D.ca.rotation.y=0;D.cap.v=0;lpPose(D,m,dt);lpRide(D);for(const q of D.it)q.lp=0;D.mn[0].k=.2;if(!D.out)depPanel();return}
 p.y=y(p.x,p.z);lpPose(D,m,dt);lpPull(D,dt)}
// ── the camera ── one move from the truck to the boat
const lpC1=()=>new THREE.CatmullRomCurve3(LUP.P),lpE=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
function lpDock(t){const F=RIDE,k=F.k,o=F.dp?.o,tl=F.tall,dr=Math.sin(t*.17),x=(o?.x0||F.hw+.34)+2.5;return{p:[x+(tl?1.6:3.0)+.8*k+dr*.3,2.75+.45*k,F.z1*.5-(tl?8.6:6.4)-1.5*k],l:[x-(tl?1.5:2.6)-.35*k,1.35+.25*k-(tl?1.3:.55),F.z1*.5+1.5],f:tl?62:50}}
const tl_=()=>RIDE.tall;
function lpLot(t){const tl=RIDE.tall,dr=Math.sin(t*.2);return tl?{p:[26.2+dr*.2,4.7,37.4],l:[31.0,2.5,43.4],f:64}:{p:[26.0+dr*.25,4.15,39.1],l:[30.75,3.0,42.35],f:54}}
function lpAim(D){const tl=RIDE.tall;D.P=[[20.5,5.6,31.5],[14.6,5.3,21.5]].map(q=>V3(...q));D.L=[[14.5,tl?6.6:7.2,46],[4.6,tl?4.6:5.4,46]].map(q=>V3(...q))}
{const c0=depCam;depCam=(n,t,e)=>{const D=RIDE.dp;if(n!=='dock'||!lpSea()||!D||D.k!=='dock')return c0(n,t,e);const B=lpDock(t);if(D.ask&&RIDE.tall){D.tk=lerp(D.tk||0,1,.06);B.l[1]-=1.15*D.tk}if(!D.ph||D.ph===3){D.sun=null;return B}const A=lpLot(t);if(D.ph===1){D.sun=[31.6,2.6,43];return A}
  const u=clamp(D.pt/LUP.T,0,1),k=lpE(u)*.55+u*.45,f=new THREE.CatmullRomCurve3([V3(...A.p),...D.P,V3(...B.p)],false,'centripetal').getPoint(k),l=new THREE.CatmullRomCurve3([V3(...A.l),...D.L,V3(...B.l)],false,'centripetal').getPoint(k);D.sun=k>.45?null:[31.6,2.6,43];/* once he is on the dock the camera finds him again */{const c=D.cap.g.position,w=.92*cvSmo(.50,.74,k)*(1-cvSmo(.86,1,k));if(D.cut&&w>0){const a=l.clone().sub(f).normalize(),b=V3(c.x,tl_()?.2:1.1,c.z).sub(f).normalize();l.copy(f).addScaledVector(a.lerp(b,w),10)}}return{p:f.toArray(),l:l.toArray(),f:lerp(A.f,B.f,k)+Math.sin(k*Math.PI)*6}}}
// ── off the boat ──
// where he steps over her side: the lowest place with open deck behind it, found once for every boat. [z, height of the side]
function lpRail(){const F=RIDE,k0=F.bk;if(LUP.z[k0])return LUP.z[k0];const rc=new THREE.Raycaster(),L=[],dk=BOATS[k0].deck,vis=o=>{for(let q=o;q&&q!==boatG;q=q.parent)if(!q.visible)return false;return true};rig.updateMatrixWorld(true);boatG.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!vis(o))return;o.geometry.boundingBox||o.geometry.computeBoundingBox();const b=new THREE.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(b.max.x>F.hw*.3&&b.max.y>dk-.1)L.push(o)});
 const top=(x,z)=>{rc.set(V3(x,dk+1.95,z),V3(0,-1,0));rc.far=2.2;return rc.intersectObjects(L,false)[0]?.point.y??0};let best=null;for(let i=0;i<9;i++){const z=lerp(F.z1*.80,F.z0*.12,i/8),h=Math.max(dk,top(F.hw*.80,z),top(F.hw*.88,z),top(F.hw*.95,z)),q=Math.max(top(F.hw*.50,z),top(F.hw*.64,z)),c=h+Math.max(0,q-dk-.12)*3+i*.012;if(!best||c<best[2])best=[z,h,c]}return LUP.z[k0]=best}
function lpTalk(D){const F=RIDE,o=D.o,m=D.mn[0].c;D.ph=3;D.pt=0;D.idle=0;if(D.ca)D.ca.updateMatrixWorld();D.cap=D.cap||{g:m.g,t:{k:0,h:0}};Object.assign(D.cap,{v:0,h:m.g.rotation.y});const zs=F.bk==='kayak'?null:lpRail(),ze=zs?zs[0]:0,C=[o.x0+o.W*.52,F.z1*.5-(D.pl?.7:2.4)],dk=BOATS[F.bk].deck;D.W=[];
 if(F.bk!=='kayak'){const rh=zs[1],up=rh-.61>1.0?rh-.42-.605:0,xs=o.x0+.36,in_=[F.hw*.58,dk,ze];if(up){D.st=lpSteps(up);D.st.position.set(xs,.605,ze);D.g.add(D.st)}const l=up*.95+.1,top=[xs,.605+up,ze],foot=[xs,.605,ze-l-.25];
  D.W.push({k:'go',x:foot[0],z:foot[2],e:up?Math.PI:Math.PI/2});if(up)D.W.push({k:'up',a:foot,b:top});D.W.push({k:'over',a:top,b:in_,h:rh,e:Math.PI/2},{k:'wait',s:.9,e:-2.2},{k:'say'},{k:'wait',s:.5,e:-Math.PI/2},{k:'over',a:in_,b:top,h:rh,e:-Math.PI/2});if(up)D.W.push({k:'up',a:top,b:foot})}
 D.W.push({k:'go',x:C[0],z:C[1]},{k:'ask'})}
// steps up to a high side, along the hull
function lpSteps(h){const P=[],n=Math.max(2,Math.round(h/.26)),g=new THREE.Group(),l=h*.95+.1;for(let i=0;i<n;i++){const y=h*(i+1)/n,z=-l+l*(i+.5)/n;P.push([new THREE.BoxGeometry(.62,.05,l/n+.03),'#d9d6cc',at4(0,y-.025,z)],[new THREE.BoxGeometry(.56,y-.05,.03),'#f1f1ec',at4(0,(y-.05)/2,z-l/n/2+.02)])}P.push([new THREE.BoxGeometry(.62,.05,.62),'#d9d6cc',at4(0,h-.025,.28)]);for(const s of [1,-1])P.push([new THREE.BoxGeometry(.04,h-.05,.58),'#f1f1ec',at4(s*.28,(h-.05)/2,.28)]);const r=(a,b)=>{const q=span(V3(...a),V3(...b),.018);P.push([q[0],'#c9ced0',q[1]])};r([.30,.02,-l],[.30,.90,-l]);r([.30,h,.56],[.30,h+.88,.56]);r([.30,.90,-l],[.30,h+.88,0]);r([.30,h+.88,0],[.30,h+.88,.56]);const m=new THREE.Mesh(shape(P),vmat({roughness:.7}));m.castShadow=m.receiveShadow=true;g.add(m);return g}
function lpTalkTick(D,dt){const m=D.cap,p=m.g.position,r=m.g.userData.rig,d=dt*1.15;let over=-1;const w=D.W[0],next=()=>{D.W.shift();D.pt=0};if(!D.ask)D.idle=0;
 if(w){D.pt+=d;if(w.k==='go'){if(lpGo(m,w.x,w.z,1.2,d,w.e))next()}
  else if(w.k==='up'){const L=Math.hypot(w.a[1]-w.b[1],w.a[2]-w.b[2]),u=clamp(D.pt*.85/L,0,1);p.set(lerp(w.a[0],w.b[0],u),lerp(w.a[1],w.b[1],u),lerp(w.a[2],w.b[2],u));m.h+=nrm(Math.atan2(0,-(w.b[2]-w.a[2]))-m.h)*(1-Math.exp(-d*8));m.v=u<1?.8:0;if(u>=1)next()}
  else if(w.k==='over'){m.h+=nrm(w.e-m.h)*(1-Math.exp(-d*9));const u=clamp((D.pt-.25)/1.0,0,1),e=u*u*(3-2*u),y=lerp(w.a[1],w.b[1],e),k=Math.max(.06,w.h-.30-lerp(w.a[1],w.b[1],.5));p.set(lerp(w.a[0],w.b[0],e),y+Math.sin(e*Math.PI)*k,lerp(w.a[2],w.b[2],e));m.v=0;over=u;if(u>=1){snd.thud(.18,80);next()}}
  else if(w.k==='wait'){m.v=0;m.h+=nrm(w.e-m.h)*(1-Math.exp(-d*5));if(D.pt>w.s)next()}
  else if(w.k==='say'){lpSay(D,LUT.off);next()}
  else{lpSay(D,LUT.ask);{const b=LV.bub.get('lpcap');if(b)b.u=Infinity}/* it stays until you answer */m.gx={k:0,t:0};D.ask=1;D.idle=0;next();if(!D.out)depPanel()}}
 else{m.v=0;const c=RIDE.cam.position,h=Math.atan2(-(c.x-p.x),-(c.z-p.z));m.h+=nrm(h-m.h)*(1-Math.exp(-d*5));m.eye=RIDE.cam}
 lpPose(D,m,dt);
 // one leg over, then the other
 if(r&&over>0&&over<1){for(const s of 'LR'){const k=s==='L'?-1:1,u=clamp((over-(s==='R'?0:.30))/.70,0,1),q=Math.sin(u*Math.PI);r.reach(s+' Thigh',s+' Calf',s+' Foot',V3(k*.11,.09+q*.42,-.10-q*.26),V3(k*.2,.1,-1))}r.done()}}
function lpAnswer(D,i){const q=LUT.a[i];D.ans=1;D.idle=0;const m=D.cap;m.gx={k:i?0:1,t:0};lpSay(D,q[1]);depPanel()}
// ── hooks ──
{const s0=depShot;depShot=n=>{s0(n);const D=RIDE.dp;if(n!=='dock'||!D)return;try{lpStart(D);if(D.ph)depPanel()}catch(e){console.warn('truck',e);D.ph=0}if(lpSea()&&!D.ca){D.ca=lpCart();D.ca.position.set(D.o.cx,.605,D.o.cz);D.g.add(D.ca)}};
 const t0=depTick;depTick=dt=>{const D=RIDE.dp;if(D?.k==='dock'&&D.o){if(RIDE.st>(D.ca&&lpSea()?3.5:6.5)&&!D.ttl){D.ttl=1;$('fcard').className=''}/* the title goes, what he says is drawn there */if(D.sayb&&D.say&&RIDE.st>D.say[0]){D.sayb=0;lvBub('lpcap',tr(...D.say[2]))}
   if(D.ph===1||D.ph===2)lpTick(D,dt);else if(D.ph===3)lpTalkTick(D,dt);else if(D.n>=D.N&&D.mn[0].c&&D.mn[0].s===3&&D.mn[0].c.wk?.n===2)lpTalk(D);
   if(RIDE.dp===D&&D.mn[0].c&&LV.bub.has('lpcap')){const g=D.mn[0].c.g;const c=RIDE.cam,d=g.position.distanceTo(c.position);lvBubAt(g,'lpcap',d,2.02);/* never over the edge of the picture */const s=LV.bub.get('lpcap')?.s;if(s){c.updateMatrixWorld();const p=g.localToWorld(V3(0,2.02,0)).project(c),w=s.scale.x*g.scale.x/2/(d*Math.tan(c.fov*Math.PI/360)*c.aspect),o=Math.max(0,Math.abs(p.x)+w-.97);s.center.x=.5+Math.sign(p.x)*Math.min(.45,o/(2*w))}}}t0(dt)};
 const c0=depClear;depClear=()=>{const b=LV.bub.get('lpcap');b?.s?.removeFromParent();LV.bub.delete('lpcap');c0()}}
