// ───────── The beach club at the Olympic's stern ───────── what stands on the terrace and the platform (84p builds them), who is there, and how you walk it: down from the top deck, down either stair, onto a sofa or a sunbed, and off the ladder into the sea
// MS.bc says you are down here. Your feet know three floors: the terrace, the platform and the two stairs between; SBW.y is the height you stand at and MS.dy carries it to the camera
const SBW={y:0,box:[],cir:[],spots:[],f:null,top:[0,38.65]},SBX=z=>z<50.62?6.5:sbXc(Math.max(z,50.8))-.96,SBQ=z=>z<58.8?sbXc(z)-.92:sbXo(z)-.32;
// beds: [x, middle, taken]. Sofa seats: [x, z, heading]
const SBB=[[-1.25,60.55,1],[1.25,60.55,0],[-2.75,56.6,0],[2.75,56.6,1]],SBS=[[2.55,51.22,180],[-4.28,52.35,90]];
{const T=SBD.TY-MSD.D,Q=SBD.PY-MSD.D;MSCREW.push(['beach',-2.7,51.2,180,'sit',8,{wear:'dress',print:2,hcol:3},T+.02],['beach',4.28,52.3,-90,'sit',5,{shirt:6,pants:2},T+.02],['beach',-1.25,60.4,180,'lounge',14,{wear:'two',print:7,ds:2,hcol:1},Q-.10],['beach',2.75,56.45,180,'lounge',11,{wear:'trunks',shirt:2,pants:3,ds:4},Q-.10],['beach',-3.1,54.35,172,'stand',9,{wear:'dress',print:0,hcol:5},T])}
function sbFit(){if(SBW.f)return SBW.f;const g=SBW.f=new THREE.Group(),{TY,PY}=SBD,P=[],bx=(w,h,d,c,x,y,z,ry=0,rx=0)=>P.push([new THREE.BoxGeometry(w,h,d),c,at4(x,y,z,rx,ry,0)]),cy=(a,b,h,c,x,y,z,n=14)=>P.push([new THREE.CylinderGeometry(a,b,h,n),c,at4(x,y,z)]),
  cu=(w,h,d,c,x,y,z,ry=0,rx=0)=>P.push([new THREE.CapsuleGeometry(h/2,Math.max(.01,d-h),4,8).rotateX(Math.PI/2).scale(w/h,1,1),c,at4(x,y,z,rx,ry,0)],[new THREE.BoxGeometry(w*.96,h,Math.max(.01,d-h*1.2)),c,at4(x,y,z,rx,ry,0)]),
  wood='#7a5a3c',lin='#f3ede0',sea='#2f8f9a',sand='#d9b98a',box=(a,b,c,d,l)=>SBW.box.push([a,b,c,d,l]);SBW.box=[];SBW.cir=[];
 // ── the terrace: a corner sofa either side of the way through, a low table before each ──
 for(const s of [1,-1]){const y=TY;bx(3.3,.24,.92,wood,s*2.95,y+.12,51.2);bx(.92,.24,1.5,wood,s*4.29,y+.12,52.41);for(let i=0;i<3;i++){cu(1.06,.2,.84,lin,s*(1.85+i*1.1),y+.34,51.24);cu(.26,.44,1.02,'#ebe3d2',s*(1.85+i*1.1),y+.62,50.86,Math.PI/2,0)}for(let i=0;i<2;i++){cu(.84,.2,.72,lin,s*4.25,y+.34,52.05+i*.74);cu(.26,.44,.7,'#ebe3d2',s*4.62,y+.62,52.05+i*.74)}
  bx(3.34,.6,.14,wood,s*2.95,y+.42,50.72);bx(.14,.6,2.42,wood,s*4.74,y+.42,51.93);cu(.4,.14,.4,s>0?sea:sand,s*3.9,y+.56,51.02,.5,-.5);cu(.4,.14,.4,s>0?sand:sea,s*4.45,y+.56,52.85,1.2,-.5);cu(.36,.13,.36,'#e9c46a',s*1.6,y+.55,51.0,-.3,-.5);
  bx(1.1,.05,.62,wood,s*2.7,y+.36,52.62);for(const [a,b] of [[-.48,-.24],[.48,-.24],[-.48,.24],[.48,.24]])bx(.05,.34,.05,wood,s*2.7+a,y+.17,52.62+b);bx(.42,.02,.3,'#e8e0cf',s*2.55,y+.395,52.6,.2);cy(.035,.03,.11,'#f0a24a',s*2.52,y+.46,52.57);cy(.035,.03,.11,'#9ad4dc',s*2.66,y+.46,52.66);cy(.11,.09,.16,'#3a6b45',s*3.05,y+.47,52.66,10);
  box(...(s>0?[1.25,4.82]:[-4.82,-1.25]),50.6,51.72,0);box(...(s>0?[3.8,4.82]:[-4.82,-3.8]),51.72,53.2,0);box(...(s>0?[2.12,3.28]:[-3.28,-2.12]),52.28,52.96,0)}
 // ── the platform: four sunbeds with a towel at the foot, small tables, a basket of towels by the shower ──
 for(const [X,Z] of SBB){const y=PY;bx(.8,.06,1.92,wood,X,y+.27,Z);for(const [a,b] of [[-.34,-.85],[.34,-.85],[-.34,.85],[.34,.85]])bx(.06,.26,.06,wood,X+a,y+.13,Z+b);bx(.76,.09,1.16,lin,X,y+.345,Z+.36);bx(.76,.09,.80,lin,X,y+.52,Z-.60,0,.62);cu(.5,.12,.3,sea,X,y+.80,Z-.84,0,.62);cu(.16,.16,.6,'#f7f1e6',X,y+.47,Z+.78,Math.PI/2);box(X-.42,X+.42,Z-1.12,Z+.98,1)}
 for(const [X,Z,k] of [[0,60.1,0],[3.55,57.3,1],[-3.5,56.2,1]]){cy(.22,.22,.03,'#f3ece0',X,PY+.46,Z,18);cy(.03,.11,.45,'#caa24a',X,PY+.225,Z,10);cy(.035,.028,.13,k?'#9ad4dc':'#f0a24a',X+.06,PY+.54,Z+.03,10);SBW.cir.push([X,Z,.22,1])}
 bx(.62,.5,.42,'#b98f5e',-3.15,PY+.25,54.5);for(let i=0;i<3;i++)P.push([new THREE.CylinderGeometry(.085,.085,.38,10),i%2?'#f7f1e6':sea,at4(-3.33+i*.18,PY+.56,54.5,Math.PI/2)]);box(-3.5,-2.8,54.3,54.72,1);SBW.cir.push([-3.1,54.35,.26,0]);
 const q=new THREE.Mesh(shape(P),vmat({roughness:.72,envMapIntensity:.5}));q.castShadow=q.receiveShadow=true;g.add(q);g.traverse(o=>{o.userData.keep=1;if(o.geometry)o.geometry.userData.keep=1});return g}
// the way down, on the top deck: a brass gate in the stern rail with her sign over it
function sbGate(){if(MS.dk.userData.sb)return;MS.dk.userData.sb=1;const P=[],g=new THREE.Group(),[x,z]=SBW.top,Z=z+1.05;for(const s of [1,-1]){P.push([new THREE.CylinderGeometry(.03,.035,1.9,10),'#d5a648',at4(x+s*.95,.95,Z)],[new THREE.SphereGeometry(.055,10,8),'#d5a648',at4(x+s*.95,1.93,Z)])}P.push([new THREE.BoxGeometry(2.0,.05,.05),'#d5a648',at4(x,1.36,Z)],[new THREE.BoxGeometry(2.0,.05,.05),'#d5a648',at4(x,1.88,Z)]);const q=new THREE.Mesh(shape(P),vmat({roughness:.35,metalness:.5}));q.castShadow=true;g.add(q);
 for(const s of [1,-1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(1.86,.46),new THREE.MeshBasicMaterial({map:signArt('BEACH CLUB','#14231f','#f0b848',768,190),transparent:true,toneMapped:false}));b.position.set(x,1.62,Z-s*.012);if(s>0)b.rotation.y=Math.PI;g.add(b)}g.traverse(o=>{o.userData.keep=1;if(o.geometry)o.geometry.userData.keep=1});MS.dk.add(g)}
// ── feet ── every floor offers its nearest place; the one at your own height wins
function sbCands(x,z){const {TY,PY}=SBD,C=[];{const Z=clamp(z,49.62,54.7),m=SBX(Z);C.push([clamp(x,-m,m),Z,TY])}{const Z=clamp(z,54.5,62.25),m=SBQ(Z);C.push([clamp(x,-m,m),Z,PY])}
 const P=sbPath(),sg=x<0?-1:1,ax=Math.abs(x);let bd=1e9,bs=0,bl=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz,u=clamp(((ax-a[0])*dx+(z-a[1])*dz)/l2,0,1),px=a[0]+dx*u,pz=a[1]+dz*u,d=Math.hypot(ax-px,z-pz);if(d<bd){bd=d;bs=lerp(a[2],b[2],u);bl=((ax-px)*dz-(z-pz)*dx)/Math.sqrt(l2)}}
 const s=clamp(bs,0,SBD.s1+.45),[px,pz,tx,tz]=sbAt(s),l=clamp(bl,-.3,.3);C.push([sg*(px+tz*l),pz-tx*l,sbYs(s),s]);return C}
function sbSolve(x,z){if(MS.act?.sea)return[clamp(x,-9,9),clamp(z,63.2,71)];const r=.27,y0=SBW.y,lv=Math.abs(y0-SBD.TY)<.5?0:Math.abs(y0-SBD.PY)<.5?1:2;
 for(let n=0;n<3;n++){for(const [a,b,c,d,l] of SBW.box){if(l!==lv)continue;const X=clamp(x,a,b),Z=clamp(z,c,d),q=Math.hypot(x-X,z-Z);if(q>=r)continue;if(q>1e-4){x=X+(x-X)/q*r;z=Z+(z-Z)/q*r}else{const e=[x-a,b-x,z-c,d-z],i=e.indexOf(Math.min(...e));if(i===0)x=a-r;else if(i===1)x=b+r;else if(i===2)z=c-r;else z=d+r}}
  for(const [X,Z,R,l] of SBW.cir){if(l!==lv)continue;const q=Math.hypot(x-X,z-Z);if(q<R+r&&q>1e-4){x=X+(x-X)/q*(R+r);z=Z+(z-Z)/q*(R+r)}}}
 let b=null,bd=1e9;for(const c of sbCands(x,z)){if(Math.abs(c[2]-y0)>.45)continue;const d=Math.hypot(c[0]-x,c[1]-z);if(d<bd-1e-6){bd=d;b=c}}if(!b)return[PR.x,PR.z,null,1];SBW.y=b[2];MS.dy=b[2]-MSD.D;return[b[0],b[1],null]}
// where a friend stands who is at this place: on a stair if they are on its line, else on the floor that is there. In the sea only the head shows
const sbFy=(x,z)=>{if(z>62.7)return-1.42;const c=sbCands(x,z)[2];return Math.hypot(c[0]-x,c[1]-z)<.06&&z>50.5&&z<59?c[2]:z<54.72?SBD.TY:SBD.PY};
// ── down, and back up ──
const sbName=()=>{$('ms').textContent=MS.bc?tr('Beach club','海滩俱乐部'):tr(...MINI.star.n)};
function sbDown(){if(MS.bc||MS.lv||MS.act||MS.ride||MS.show)return;msBtns([]);msFade(()=>{MS.bc=1;PR.x=0;PR.z=49.95;PR.yaw=Math.PI;PR.pit=-.05;SBW.y=SBD.TY;MS.dy=SBW.y-MSD.D;MS.near='-';sbName();say(tr('The beach club. A stair on either side leads down to the water.','海滩俱乐部到了。两边的楼梯通到水边的平台。'))})}
function sbUp(){if(!MS.bc||MS.act)return;msBtns([]);msFade(()=>{MS.bc=0;MS.dy=0;PR.x=SBW.top[0];PR.z=SBW.top[1];PR.yaw=0;PR.pit=-.04;MS.near='-';sbName()})}
function sbSeat(p,yaw,pit,k){msAct({k,view:()=>({p,yaw,pit}),zoom:0,btn:[[tr('Get up','起身'),()=>msAct(null),{alt:1}]],end(){sbName()}});ocLook(MS.act);sbName()}
// off the ladder: a short leap, then you swim behind her stern until you climb out
function sbSwim(){const x0=PR.x,z0=PR.z,y0=SBD.PY+1.62;let u=0;PR.yaw=Math.PI;PR.pit=-.1;MS.dy=-MSD.D;msAct({k:'sea',sea:1,swim:1,ey:.36,btn:[[tr('Climb out','爬上平台'),sbOut,{alt:1}]],view(dt){u+=(dt||0)/.95;if(u>=1){this.view=null;PR.x=0;PR.z=64.1;MS.ey=.2;snd.splash(.8);return{p:[0,.2,64.1]}}const e=u*u;return{p:[lerp(x0,0,u),lerp(y0,.2,e)+.5*Math.sin(Math.PI*u)*(1-u),lerp(z0,64.1,u)],pit:lerp(-.1,-.5,u)}},end(){sbName()}});$('ms').textContent=tr('In the sea','海里')}
function sbOut(){msBtns([]);msFade(()=>{PR.x=0;PR.z=61.75;PR.yaw=0;PR.pit=.02;SBW.y=SBD.PY;MS.dy=SBW.y-MSD.D;MS.ey=1.62;msAct(null);snd.thud?.(.06,150)})}
function sbSpots(){const {TY,PY}=SBD,S=[{k:'sbup',at:[0,49.8],r:1.15,y:TY,btn:()=>[[tr('Back up to the top deck','回顶层甲板'),sbUp]]},{k:'sbsea',at:[0,62.0],r:1.05,y:PY,btn:()=>[[tr('Jump into the sea','跳下海游泳'),sbSwim,{big:1}]]}];
 SBS.forEach(([x,z,h],i)=>S.push({k:'sbs'+i,at:[h===180?x:x+.95,h===180?z+.95:z],r:1.05,y:TY,btn:()=>[[tr('Sit on the sofa','坐到沙发上'),()=>sbSeat([x,1.13,z+(h===180?.12:0)],h===180?Math.PI:-Math.PI/2,-.05,'sofa'),{big:1}]]}));
 SBB.forEach(([x,z,t],i)=>{if(!t)S.push({k:'sbb'+i,at:[x+(x<0?.75:-.75),z],r:1.0,y:PY,btn:()=>[[tr('Lie down on the sunbed','躺到躺椅上'),()=>sbSeat([x,.82,z-.62],Math.PI,.05,'bed'),{big:1}]]})});return S}
function sbNear(force){if(MS.act||MS.ride)return;let b=null,bd=1e9;for(const s of SBW.spots){if(Math.abs(s.y-SBW.y)>.6)continue;const d=Math.hypot(s.at[0]-PR.x,s.at[1]-PR.z);if(d<s.r&&d-s.r<bd){b=s;bd=d-s.r}}const k=b?.k||'';if(k===MS.near&&!force)return;MS.near=k;msBtns(b?b.btn():[])}
// ── the little map ──
function sbMap(){return shmLayer(-8.8,8.8,46.6,63.6,x=>{x.fillStyle=SHH;x.beginPath();for(const s of [1,-1]){const L=[];for(let z=46.6;z<54;z+=.5)L.push([sbHx(z,6.1),z]);L.push(...SBD.out);for(const [a,z] of s>0?L:L.reverse())x.lineTo(s*a,z)}x.fill();
 x.fillStyle=SHF;x.beginPath();for(const s of [1,-1]){const L=[[3.3,49.3],[6.5,49.6],[6.5,50.6]];for(let z=50.8;z<=54.7;z+=.3)L.push([SBX(z),z]);for(let z=54.7;z<=62.3;z+=.3)L.push([SBQ(z),z]);for(const [a,z] of s>0?L:L.reverse())x.lineTo(s*a,z)}x.fill();
 x.strokeStyle=SHF;x.lineWidth=1.0;x.lineCap='butt';for(const s of [1,-1]){x.beginPath();for(const [a,z] of sbPath())x.lineTo(s*a,z);x.stroke()}x.strokeStyle=SHWL;x.lineWidth=.08;for(const s of [1,-1])for(let i=0;i<SBD.N;i+=2){const [a,z,tx,tz]=sbAt(SBD.s0+i*(SBD.s1-SBD.s0)/SBD.N);x.beginPath();x.moveTo(s*(a-tz*.5),z+tx*.5);x.lineTo(s*(a+tz*.5),z-tx*.5);x.stroke()}
 shmBox(x,SBW.box.map(b=>b.slice(0,4)));x.fillStyle=SHWL;for(const [a,b,r] of SBW.cir){x.beginPath();x.arc(a,b,r,0,7);x.fill()}})}
const SBP=[['Up to the top deck','回顶层甲板',0,49.7,'up'],['Sofas','沙发',2.9,51.6,'rest'],['Sofas','沙发',-2.9,51.6,'rest',1],['Stairs to the water','下到水边的楼梯',5.6,53.4,'dn'],['Sunbeds','躺椅',1.25,60.5,'rest'],['Swim','下海游泳',0,62.1,'sea']];
SHP.star.push(['Beach club','下去海滩俱乐部',SBW.top[0],SBW.top[1],'dn']);
// ── hooks into the ship ──
{const st=PLAY.star.start,tk=PLAY.star.tick;PLAY.star.start=function(){const r=st.call(this);MS.bc=0;SBW.y=0;MS.ship.add(sbFit());sbGate();SBW.spots=sbSpots();if(!MS.spots.some(s=>s.k==='beach'))MS.spots.push({k:'beach',at:SBW.top,r:1.2,btn:()=>[[tr('Down to the beach club','下去海滩俱乐部'),sbDown,{big:1}]]});return r};
 PLAY.star.tick=function(dt){tk.call(this,dt);if(!MS.on)return;const D=MSD.D;
  // friends: whoever is aft of the house stands on the floor that is there
  if(typeof CM!=='undefined'&&!MS.lv)for(const w of CM.m.values()){const p=w.g?.position;if(p&&p.z>49.4)p.y=sbFy(p.x,p.z)-D}
  if(!MS.bc)return;MS.L1.position.y=2.6+MS.dy;if(sunL.castShadow&&!MS.ride){sunL.target.position.y=MS.act?.sea?1:SBW.y;sunL.position.copy(sunL.target.position).addScaledVector(_sd,44);sunL.target.updateMatrixWorld()}};
 const ac=msAct;msAct=A=>{ac(A);if(MS.bc&&!A)sbName()};
 const so=msSolve;msSolve=(x,z)=>MS.bc?sbSolve(x,z):so(x,z);const mn=msNear;msNear=f=>MS.bc?sbNear(f):mn(f);const fr=msFree;msFree=()=>{MS.bc=0;SBW.f?.removeFromParent();fr()};
 const at=shmAt;shmAt=()=>{const r=at();if(!r||r.k!=='star'||!MS.bc)return r;if(MS.act?.sea)return null;return{...r,k:'sbay',n:['Beach club','海滩俱乐部'],mk:sbMap,P:SBP,C:r.C.filter(p=>p.z>46)}}}
