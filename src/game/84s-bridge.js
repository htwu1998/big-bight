// ───────── The Olympic's bridge ───────── one deck below the top deck, in the round front of the house (Rick, Dec 27: the wheel stood in the open at the bow with the captain beside it; the captain's room belongs a deck down, at the front)
// A companionway in the bow of the top deck leads down. The room follows the curve of the house: glass all round the front with the foredeck and the sea beyond, the wheel and its console in the middle, the captain at his post, a chart table, the captain's chair, a bench along the back wall.
// The sailing game starts here now. WHL.g is a child of the ship; while you are in it only the hull and the foredeck are drawn of the rest
const WHL={Y:13.3,H:2.86,ZF:-27.15,DF:8.85,RW:6.0,ZB:-22.0,g:null,cr:[],box:[],spots:[],vis:null,keep:null,helm:null};
// half the room's width at z: the round front of the house
const whlX=z=>{const c=clamp(1-(z-WHL.ZF)/WHL.DF,-1,1);return WHL.RW*Math.sqrt(Math.max(0,1-c*c))};
const WHLP=[['bridge',-1.3,0,-25.2,-18,'stand',1,{top:4,bot:1,shirt:9,pants:7,hat:0,hatc:6,beard:1,hair:0}],['bridge',2.75,0,-23.9,8,'stand',11,{top:4,bot:1,shirt:9,pants:7,hat:4,hair:1,eyes:1}]];
function whlBuild(){const g=WHL.g=new THREE.Group(),{H,ZF,DF,RW,ZB}=WHL,P=[],E=[],GL=[],B=WHL.box=[];g.name='bridge';
 const bx=(w,h,d,c,x,y,z,ry=0,A=P)=>A.push([new THREE.BoxGeometry(w,h,d),c,at4(x,y,z,0,ry,0)]),cy=(a,b,h,c,x,y,z,n=16,A=P)=>A.push([new THREE.CylinderGeometry(a,b,h,n),c,at4(x,y,z)]);
 const wood='#7a4a30',dkw='#4a2c1c',cream='#efe6d3',white='#f6f1e4',gold='#c99a3e',navy='#1d2f45',brass='#9c7838';
 // the plan: the curve in front, a straight wall behind
 const N=18,C=[];for(let i=0;i<=N;i++){const a=i/N*Math.acos(1-(ZB-ZF)/DF);C.push([RW*Math.sin(a),ZF+DF*(1-Math.cos(a))])}const plan=[...C,...C.slice().reverse().map(([x,z])=>[-x,z])];
 {const f=new THREE.Mesh(msTeakUV(msSolid(plan,-.06,0)),MS.mt.deck);f.receiveShadow=true;g.add(f)}P.push([msSolid(plan,H,H+.06),'#f4ecdb',at4(0,0,0)]);
 // the front: a panelled dado, a band of glass, a frieze, a brass post at every joint
 for(const s of [1,-1])for(let i=0;i<N;i++){const [x0,z0]=C[i],[x1,z1]=C[i+1],l=Math.hypot(x1-x0,z1-z0),an=-Math.atan2(z1-z0,x1-x0)*s,x=s*(x0+x1)/2,z=(z0+z1)/2;bx(l+.02,.92,.10,white,x,.46,z,an);bx(l+.02,.03,.13,gold,x,.90,z,an);bx(l*.7,.44,.115,cream,x,.44,z,an);bx(l+.02,H-2.42,.10,white,x,(H+2.42)/2,z,an);bx(l+.02,.04,.13,gold,x,2.44,z,an);GL.push([new THREE.PlaneGeometry(l,1.50),'#ffffff',at4(x,1.67,z,0,an,0)]);bx(.06,1.52,.12,brass,s*x1,1.67,z1,an)}
 bx(.06,1.52,.12,brass,0,1.67,ZF);
 // the back wall, with the companionway in its starboard end
 {const w=whlX(ZB)*2;bx(w+.2,H,.12,white,0,H/2,ZB+.06);bx(w,.04,.03,gold,0,.92,ZB-.01);bx(w,.04,.03,gold,0,2.44,ZB-.01);for(const x of [-3.9,-1.3,1.3])for(const [a,b,c,d] of [[1.7,.03,0,.12],[1.7,.03,0,.78],[.03,.69,-.85,.45],[.03,.69,.85,.45]])bx(a,b,.02,gold,x+c,d,ZB-.012)}
 // ── the companionway: open treads up through the deck above, a brass rail, light falling in ──
 {const x=4.15;for(let i=0;i<9;i++)bx(.95,.05,.27,wood,x,.30+i*.30,ZB-.32-i*.135);for(const s of [-1,1]){const q=span(V3(x+s*.5,.95,ZB-.35),V3(x+s*.5,2.75,ZB-1.42),.025);P.push([q[0],brass,q[1]]);for(const [a,b] of [[.02,ZB-.35],[1.75,ZB-1.42]])cy(.022,.022,.95,brass,x+s*.5,a+.475,b,8)}bx(1.15,.05,1.3,'#fff3d6',x,H-.02,ZB-.75,0,E);B.push([x-.62,x+.62,ZB-1.5,ZB])}
 // ── the wheel and its console ── where they stood on the deck above, three metres lower
 bx(1.9,.95,.55,wood,0,.475,-26.2);bx(1.96,.06,.61,cream,0,.98,-26.2);bx(1.9,.05,.03,gold,0,.93,-25.92);for(const [x,c] of [[-.62,'#0d2a30'],[0,'#0d1a1f'],[.62,'#0d2a30']]){bx(.5,.32,.05,'#15191c',x,1.17,-26.33,0);bx(.44,.26,.012,c,x,1.17,-26.30,0);bx(.40,.02,.014,x?'#5fe0c8':'#ffb060',x,1.13+.03*(x?1:-1),-26.293,0,E)}{const q=new THREE.Mesh(new THREE.RingGeometry(.05,.11,24),new THREE.MeshBasicMaterial({color:'#5fe0c8',side:THREE.DoubleSide}));q.position.set(-.62,1.19,-26.29);g.add(q)}B.push([-.98,.98,-26.5,-25.9]);
 {const w=MS.wheel=new THREE.Group(),L=[[new THREE.TorusGeometry(.40,.032,10,36),wood,at4(0,0,0)],[new THREE.TorusGeometry(.12,.03,8,20),gold,at4(0,0,0)]];for(let i=0;i<8;i++){const a=i*Math.PI/4,s=span(V3(0,0,0),V3(Math.cos(a)*.54,Math.sin(a)*.54,0),.018);L.push([s[0],wood,s[1]])}w.add(new THREE.Mesh(shape(L),vmat({roughness:.4})));w.position.set(0,1.14,-25.8);g.add(w);cy(.05,.07,.62,brass,0,.86,-25.86,12)}
 // engine telegraphs either side, a compass in its brass binnacle ahead of the wheel
 for(const s of [-1,1]){cy(.07,.10,.95,brass,s*1.35,.475,-25.95,14);cy(.16,.16,.09,brass,s*1.35,1.02,-25.95,20);P[P.length-1][2]=at4(s*1.35,1.02,-25.95,0,0,Math.PI/2);cy(.012,.012,.34,'#2b2320',s*1.35,1.15,-25.95,6);P.push([new THREE.SphereGeometry(.03,10,8),'#a8322c',at4(s*1.35,1.33,-25.95)]);B.push([s*1.35-.2,s*1.35+.2,-26.15,-25.75])}
 cy(.13,.17,.9,dkw,0,.45,-26.78,16);P.push([new THREE.SphereGeometry(.15,18,12,0,Math.PI*2,0,Math.PI/2),brass,at4(0,.9,-26.78)]);
 // ── the chart table, to starboard ──
 {const x=2.75,z=-24.75;bx(1.7,.06,1.05,wood,x,.92,z);for(const [a,b] of [[-.78,-.45],[.78,-.45],[-.78,.45],[.78,.45]])bx(.07,.9,.07,dkw,x+a,.45,z+b);bx(1.6,.5,.95,dkw,x,.55,z);bx(1.3,.006,.8,'#e9dfc6',x-.05,.954,z);for(let i=0;i<5;i++)bx(1.24,.002,.004,'#7fa6c4',x-.05,.958,z-.32+i*.16);for(let i=0;i<7;i++)bx(.004,.002,.76,'#7fa6c4',x-.62+i*.19,.958,z);bx(.5,.003,.012,'#c4322b',x+.1,.96,z+.05,.6);cy(.04,.06,.02,brass,x+.62,.965,z-.3,14);cy(.012,.012,.34,brass,x+.62,1.13,z-.3,6);cy(.10,.14,.12,'#f3e2b8',x+.62,1.34,z-.3,14,E);B.push([x-.9,x+.9,z-.58,z+.58])}
 // ── the captain's chair, to port, and a bench along the back wall ──
 {const x=-2.35,z=-24.45;cy(.07,.2,.62,'#2b3034',x,.31,z,14);cy(.25,.25,.03,'#2b3034',x,.02,z,18);bx(.56,.10,.54,navy,x,.68,z);bx(.56,.62,.10,navy,x,1.02,z+.26);for(const s of [-1,1])bx(.07,.05,.44,dkw,x+s*.31,.90,z);B.push([x-.34,x+.34,z-.32,z+.36])}
 {bx(3.4,.42,.6,wood,-2.6,.21,ZB-.32);bx(3.3,.12,.56,navy,-2.6,.48,ZB-.34);bx(3.3,.46,.10,navy,-2.6,.80,ZB-.08);B.push([-4.35,-.85,ZB-.66,ZB])}
 // a brass bell, a clock and a glass on the back wall, and her name
 cy(.10,.14,.16,brass,.9,1.86,ZB-.16,16);cy(.015,.015,.16,brass,.9,2.0,ZB-.08,6);P[P.length-1][2]=at4(.9,2.0,ZB-.08,Math.PI/2,0,0);for(const [x,c] of [[-.4,'#f7f2e6'],[.18,'#d9e6ea']]){P.push([new THREE.CylinderGeometry(.15,.15,.04,24).rotateX(Math.PI/2),brass,at4(x,1.86,ZB-.02)],[new THREE.CylinderGeometry(.125,.125,.045,24).rotateX(Math.PI/2),c,at4(x,1.86,ZB-.025)]);bx(.012,.10,.01,'#1c1512',x,1.90,ZB-.052);bx(.07,.012,.01,'#1c1512',x+.03,1.86,ZB-.052)}
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.4),new THREE.MeshBasicMaterial({map:signArt('OLYMPIC','#f6f1e4','#b0801f',736,128),transparent:true,alphaTest:.5}));m.position.set(-2.6,1.75,ZB-.005);m.rotation.y=Math.PI;g.add(m)}
 // lamps in the ceiling
 for(const [x,z] of [[0,-25.2],[-3,-23.6],[3,-23.6],[0,-23]])cy(.16,.16,.03,'#ffe9c4',x,H-.015,z,20,E);
 const m=new THREE.Mesh(shape(P),vmat({roughness:.6,envMapIntensity:.7}));m.castShadow=m.receiveShadow=true;g.add(m);g.add(new THREE.Mesh(shape(E),new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
 {const q=new THREE.Mesh(shape(GL),new THREE.MeshStandardMaterial({color:'#cfe6ee',transparent:true,opacity:.14,roughness:.04,metalness:.3,depthWrite:false,side:THREE.DoubleSide}));q.renderOrder=7;g.add(q)}
 g.traverse(o=>{if(o.isMesh)o.userData.keep=1});return g}
// ── your feet ──
function whlSolve(x,z){const r=.27,{ZF,ZB}=WHL;for(let n=0;n<4;n++)for(const [a,b,c,d] of WHL.box){const X=clamp(x,a,b),Z=clamp(z,c,d),q=Math.hypot(x-X,z-Z);if(q>=r)continue;if(q>1e-4){x=X+(x-X)/q*r;z=Z+(z-Z)/q*r}else{const e=[x-a,b-x,z-c,d-z],i=e.indexOf(Math.min(...e));if(i===0)x=a-r;else if(i===1)x=b+r;else if(i===2)z=c-r;else z=d+r}}z=clamp(z,ZF+.55,ZB-r-.08);const w=Math.max(.2,whlX(z-.32)-.38);return[clamp(x,-w,w),z]}
const whlName=()=>{$('ms').textContent=MS.br?tr('Bridge','船长室'):tr(...MINI.star.n)};
function whlPeople(){if(WHL.cr.length||!PPL.ok)return;WHLP.forEach((d,i)=>{const c={d,t:i*3.1+1,pt:0};try{pyMan(c,WHL.g);c.g.position.y=0;WHL.cr.push(c)}catch(e){console.warn('bridge',e)}})}
function whlLit(){const n=1-U.uDay.value;hemi.intensity=(WHL.keep?.hi??hemi.intensity)*(1.15+.45*n);MS.L1.intensity=MS.L2.intensity=4+6*n}
function whlIn(){const sh=MS.ship,g=WHL.g||whlBuild();g.position.set(0,WHL.Y,0);sh.add(g);WHL.vis=sh.children.filter(c=>c!==g&&c.visible&&!c.userData.sk);for(const c of WHL.vis)c.visible=false;
 WHL.keep={hi:hemi.intensity,L:[MS.L1,MS.L2].map(l=>[l.parent,l.position.clone(),l.color.clone(),l.intensity,l.distance])};[[MS.L1,[-2.4,2.5,-24]],[MS.L2,[2.4,2.5,-24]]].forEach(([l,p])=>{g.add(l);l.position.set(...p);l.color.set('#ffe6c4');l.distance=16});whlLit();
 MS.br=1;MS.bc=0;MS.dy=WHL.Y-MSD.D;PR.x=3.2;PR.z=-23.0;PR.yaw=.75;PR.pit=-.03;whlPeople();whlName();try{gpuRest()}catch(e){}$('mc').textContent='';prSay(tr('“Welcome to the bridge. Take the wheel if you like: she is yours as far as the buoys.”','“欢迎来船长室。想掌舵就来，浮标以内都归你开。”'),5200)}
function whlOut(){if(!MS.br)return;MS.br=0;MS.dy=0;for(const c of WHL.vis||[])c.visible=true;WHL.vis=null;const k=WHL.keep;if(k){hemi.intensity=k.hi;[MS.L1,MS.L2].forEach((l,i)=>{const [p,q,c,n,d]=k.L[i];(p||MS.dk).add(l);l.position.copy(q);l.color.copy(c);l.intensity=n;l.distance=d})}WHL.keep=null;const g0=WHL.g;WHL.g?.removeFromParent();try{gpuRest([g0])}catch(e){}PR.x=1.3;PR.z=-23.4;PR.yaw=Math.PI-.55;PR.pit=-.03;msGlow();whlName()}
const whlGo=dn=>{if(MS.act||MS.ride)return;msBtns([]);snd.thud?.(.14,170);msFade(()=>{if(!MS.on)return;dn?whlIn():whlOut();MS.near='-';msNear(1)})};
function whlSpots(){return[{k:'brup',at:[4.15,-22.95],r:1.0,btn:()=>[[tr('Up to the top deck','上顶层甲板'),()=>whlGo(0)]]},{k:'helm',at:[0,-25.2],r:1.25,btn:()=>WHL.helm?.()||[]},{k:'brchair',at:[-2.35,-24.0],r:.9,btn:()=>[[tr('Sit in the captain’s chair','坐船长的椅子'),()=>{PR.yaw=0;PR.pit=-.05;msAct({k:'chair',at:[-2.35,-24.42],ey:1.24,btn:[msStop(tr('Get up','起身'))],start(){prSay(tr('The whole foredeck before you, and the sea beyond it.','整个前甲板都在眼前，再往前就是海。'),4200)},end(){whlName()}});whlName()},{big:1}]]}]}
function whlNear(force){if(MS.act||MS.ride)return;let b=null,bd=1e9;for(const s of WHL.spots){const d=Math.hypot(s.at[0]-PR.x,s.at[1]-PR.z);if(d<s.r&&d-s.r<bd){b=s;bd=d-s.r}}const k=b?.k||'';if(k===MS.near&&!force)return;MS.near=k;msBtns(b?b.btn():[])}
function whlTick(dt){dt=Math.min(dt,.05);for(const c of WHL.cr){c.t+=dt;c.pt+=dt;if(c.pt>.05){c.pt=0;c.pose(c.g.userData.rig,c.t)}}if(sunL.castShadow&&!MS.ride){sunL.target.position.y=WHL.Y;sunL.position.copy(sunL.target.position).addScaledVector(_sd,44);sunL.target.updateMatrixWorld()}}
// the plan of the room for the little map
function whlMap(){const {ZF,ZB}=WHL,w=whlX(ZB);return shmLayer(-w-.8,w+.8,ZF-.8,ZB+.8,x=>{const path=o=>{x.beginPath();for(let i=0;i<=40;i++){const z=lerp(ZF-o,ZB+o,i/40),q=whlX(clamp(z,ZF,ZB))+o;i?x.lineTo(q,z):x.moveTo(q,z)}for(let i=40;i>=0;i--){const z=lerp(ZF-o,ZB+o,i/40);x.lineTo(-whlX(clamp(z,ZF,ZB))-o,z)}x.closePath()};x.fillStyle=SHH;path(.4);x.fill();x.fillStyle=SHF;path(0);x.fill();shmBox(x,WHL.box)})}
const WHLS=[['Wheel','舵轮',0,-25.6,'up'],['Chart table','海图桌',2.75,-24.75,'up'],['Stairs','楼梯',4.15,-22.6,'up']];
// ── into the ship ── the companionway on the top deck where the wheel stood, your feet, the buttons, the little map, and tidying up
{const i=MS.spots.findIndex(s=>s.k==='helm');WHL.helm=MS.spots[i].btn;MS.spots.splice(i,1,{k:'bridge',at:[0,-24.3],r:1.5,btn:()=>[[tr('Down to the bridge','下到船长室'),()=>whlGo(1)]]});
 const st=PLAY.star.start,tk=PLAY.star.tick;PLAY.star.start=function(){const r=st.call(this);MS.br=0;WHL.spots=whlSpots();return r};PLAY.star.tick=function(dt){tk.call(this,dt);if(MS.on&&MS.br)whlTick(dt)};
 const so=msSolve;msSolve=(x,z)=>MS.br?whlSolve(x,z):so(x,z);const mn=msNear;msNear=f=>MS.br?whlNear(f):mn(f);const ac=msAct;msAct=A=>{ac(A);if(MS.br)whlName()};const gl=msGlow;msGlow=()=>{gl();if(MS.br)whlLit()};
 const fr=msFree;msFree=()=>{if(MS.br){MS.br=0;MS.dy=0;WHL.vis=null;WHL.keep=null}for(const c of WHL.cr){c.g.removeFromParent();freeP(c.g)}WHL.cr=[];if(WHL.g){WHL.g.removeFromParent();gpuFree(WHL.g);WHL.g=null}fr()};
 const at=shmAt;shmAt=()=>{const r=at();if(!r||!MS.br||!MS.on)return r;return{...r,k:'bridge',n:['Bridge','船长室'],mk:whlMap,P:WHLS,C:WHL.cr.map(c=>c.g.position)}};
 // the lift, the stairs aft and the list of places take you from the top deck: come up first
 const g0=msGuide;msGuide=on=>{if(MS.br&&on!==0&&!$('msg'))whlOut();return g0(on)}}
