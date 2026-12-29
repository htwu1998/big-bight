// ───────── What is not tied down ───────── (Rick, Dec 28: "when the waves are big, things fall on the floor") cups, the bowl of fruit, the chart, the pencil and the bottles stand loose on their tables. When she rolls hard they slide, go over the edge, land on the floor and roll about there until you pick them up. On a fair day nothing moves
// LSO.s = where everything is on this boat, kept while the room itself is put away and hung again; h = 0 at its place, 1 on its top, 2 in the air or on the floor, 3 in your hand on its way back
const LSO={k:'',s:null,g:null,ac:0,jx:0,jz:0,jt:0,sp:null},LSG=9.8*3.1;
// how hard she has to lean before it moves, its radius lying down, how much it jumps
const LSK={mug:[1.10,.036,.30],cup:[1.05,.034,.30],bowl:[1.25,.026,.22],fruit:[.10,.026,.42],chart:[1.0,.002,0],pen:[.80,.004,.2],bottle:[1.20,.035,.25]};
// the floor between the furniture, wider than where you can walk
const LSF={yacht:[[-.50,-2.55,1.10,1.70],[-1.0,-.70,-.45,1.70]]};
const lsFl=k=>LSF[k]??=(CBR[k]||ABI[k]).floor.map(([a,b,c,d])=>[a-.12,b-.10,c+.12,d]);
const lsLathe=(pf,n=22)=>new THREE.LatheGeometry(pf.map(p=>new THREE.Vector2(...p)),n);
// every thing has its middle at 0, so that it turns about itself
function lsMake(i){const g=new THREE.Group(),Q=new PYKit(),c=i.c,o=new THREE.Group();
 if(i.k==='mug'||i.k==='cup'){const m=i.k==='mug',r=m?.038:.036;Q.put('gloss',lsLathe([[0,-.040],[r-.006,-.040],[r-.003,-.036],[r,.040],[r-.002,.0425],[r-.005,.040],[r-.007,-.032],[0,-.033]]),c);if(m)Q.put('gloss',new THREE.TorusGeometry(.024,.006,8,18),c,at4(.044,0,0));const q=new PYKit();q.cyl('gloss',r-.006,r-.006,.002,0,.031,0,'#4a2f1e',18);q.build(o,()=>1);g.add(o);g.userData.o=o}
 else if(i.k==='bowl')Q.put('gloss',lsLathe([[0,-.022],[.046,-.022],[.050,-.019],[.070,.020],[.069,.023],[.066,.021],[.047,-.013],[0,-.014]],28),c);
 else if(i.k==='fruit'){Q.ball('gloss',.026,0,0,0,c,14);Q.cyl('gloss',.003,.003,.006,0,.026,0,'#4a6a2a',6)}
 else if(i.k==='chart'){const [w,d]=c;Q.box('gloss',w,.0016,d,0,0,0,'#dfeef2');Q.box('gloss',w*.38,.0018,d*.44,-w*.08,.0002,.03,'#e6cf9a',.38);Q.box('gloss',w*.19,.0018,d*.28,w*.19,.0002,-d*.24,'#e6cf9a',.78);for(let n=0;n<3;n++)Q.box('gloss',w*.92,.0017,.0012,0,.0001,d*(.3-n*.3),'#b9ccd2')}
 else if(i.k==='pen'){Q.tube('gloss',[-.065,0,0],[.055,0,0],.004,c);Q.tube('gloss',[.055,0,0],[.066,0,0],.0026,'#e8d2a8')}
 else if(i.k==='bottle')Q.put('gloss',lsLathe([[0,-.14],[.033,-.14],[.0355,-.135],[.0355,.035],[.030,.062],[.0135,.090],[.0125,.140],[.0145,.142],[.0145,.150],[0,.150]]),c);
 Q.build(g,()=>.96);g.traverse(q=>{q.userData.soft=1;if(q.isMesh){q.castShadow=false;q.receiveShadow=true;q.raycast=()=>{}}});return g}
const LSH={mug:.040,cup:.040,bowl:.022,fruit:.026,chart:.0016,pen:.004,bottle:.14};
const lsFresh=k=>LSD[k].i.map(i=>({i,h:0,x:i.x,y:i.y+LSH[i.k]+(i.k==='fruit'?.030:0),z:i.z,vx:0,vy:0,vz:0,q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,i.a,0)),w:V3(),t:0,n:0}));
// hang them in a room, where they were left
function lsPut(g,k){const D=LSD[k];if(!D?.i.length)return;const c=new THREE.Group();c.name='loose';for(const i of D.i)c.add(lsMake(i));g.add(c);g.userData.ls=c;c.userData.k=k;lsShow(c,LSO.k===k&&LSO.s||lsFresh(k))}
function lsShow(c,L){L.forEach((s,n)=>{const m=c.children[n];if(!m)return;m.position.set(s.x,s.y,s.z);m.quaternion.copy(s.q);if(m.userData.o)m.userData.o.visible=!s.sp})}
// which sides of a top lead to the floor
function lsOpen(k,T){return T.op??=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>{const s=Math.sin(T.ry),q=Math.cos(T.ry),F=lsFl(k);for(let e=.08;e<.56;e+=.08){const X=a*(T.w/2+e),Z=b*(T.d/2+e),x=T.x+X*q+Z*s,z=T.z-X*s+Z*q;if(F.some(f=>x>f[0]&&x<f[2]&&z>f[1]&&z<f[3]))return 1}return 0})}
function lsHit(s,v){if(!CZ.in&&!FRE.on)return;const d=Math.hypot(s.x-FRE.x,s.z-FRE.z),k=clamp(v*.35,.1,1)*clamp(1.3-d*.18,.15,1),t=s.i.k;if(t==='chart')return void snd.hiss(.16,2400,.10*k,.6,1200);if(t==='fruit')return void snd.thud(.30*k,150);if(t==='pen')return void snd.tone(1500,.03,'triangle',.05*k,1100);const f=t==='bottle'?1250:t==='bowl'?1700:2100;snd.tone(f*(1+Math.random()*.08),.09,'triangle',.16*k,f*.93);snd.tone(f*2.4,.05,'sine',.06*k,f*2.3);snd.thud(.22*k,190)}
const lsV=new THREE.Vector3(),lsQ=new THREE.Quaternion(),lsE=new THREE.Euler();
function lsGo(s){s.h=2;s.sp=s.i.k==='mug'||s.i.k==='cup'?1:0;const v=Math.hypot(s.vx,s.vz)||.01,r=2+Math.random()*3;/* it tips the way it goes */s.w.set(s.vz/v*r,(Math.random()-.5)*2,-s.vx/v*r);s.vx*=1.15;s.vz*=1.15;s.vy=.05}
function lsStep(k,L,h,ax,az){const D=LSD[k],F=lsFl(k),fl0=(CBR[k]||ALU[k]).d+.008,a=Math.hypot(ax,az);
 for(const s of L){const [mu,r,jump]=LSK[s.i.k];if(s.h===3){s.t+=h;const u=clamp(s.t/.55,0,1),e=u*u*(3-2*u),H=s.o;s.x=lerp(s.f[0],H.x,e);s.z=lerp(s.f[2],H.z,e);s.y=lerp(s.f[1],H.y,e)+Math.sin(Math.PI*u)*.16;s.q.copy(s.fq).slerp(H.q,e);if(u>=1){Object.assign(s,{h:0,sp:0,vx:0,vy:0,vz:0,g:14});s.q.copy(H.q);snd.tone(900,.03,'triangle',.05,700)}continue}
  if(s.g>0)s.g-=h;
  if(s.h<2){if(s.i.k==='fruit'){/* the fruit stays in the bowl until the bowl goes */const b=L.find(q=>q.i.k==='bowl'&&q.i.t===s.i.t);if(b&&b.h===2){s.vx=b.vx*(.7+Math.random()*.7)+(Math.random()-.5)*.4;s.vz=b.vz*(.7+Math.random()*.7)+(Math.random()-.5)*.5;lsGo(s);s.vy=.3+Math.random()*.4}else if(b&&b.h===1){s.x=b.x+s.i.x-b.i.x;s.z=b.z+s.i.z-b.i.z}continue}
   const v=Math.hypot(s.vx,s.vz),T=D.t[s.i.t],op=lsOpen(k,T);if(v<.004){if(s.g>0||a<mu)continue;s.h=1}
   /* sliding: what pulls it, less what holds it */s.vx+=ax*h*.8;s.vz+=az*h*.8;const n=Math.hypot(s.vx,s.vz),f=Math.max(0,n-mu*.30*h);s.vx*=f/(n||1);s.vz*=f/(n||1);s.x+=s.vx*h;s.z+=s.vz*h;if(s.i.k==='pen')s.q.premultiply(lsQ.setFromAxisAngle(lsV.set(0,1,0),n*h*2));else s.q.premultiply(lsQ.setFromAxisAngle(lsV.set(0,1,0),n*h*.6*(s.i.x>0?1:-1)));
   const S=Math.sin(T.ry),C=Math.cos(T.ry),dx=s.x-T.x,dz=s.z-T.z;let X=dx*C-dz*S,Z=dx*S+dz*C,VX=s.vx*C-s.vz*S,VZ=s.vx*S+s.vz*C,out=0,cl=0;const e=s.i.k==='chart'?-.02:.030;
   const side=(p,q,half,i,j)=>{const g=half-e;if(p>g){if(op[i]&&(!T.rail||q>.22||s.i.k==='pen'&&q>.1)){if(p>half+.004)out=1}else{cl=1;return[g,-q*.25]}}else if(p<-g){if(op[j]&&(!T.rail||q<-.22)){if(p<-half-.004)out=1}else{cl=1;return[-g,-q*.25]}}return[p,q]};
   [X,VX]=side(X,VX,T.w/2,0,1);[Z,VZ]=side(Z,VZ,T.d/2,2,3);if(cl){s.x=T.x+X*C+Z*S;s.z=T.z-X*S+Z*C;s.vx=VX*C+VZ*S;s.vz=-VX*S+VZ*C}if(out)lsGo(s);continue}
  // in the air, or on the floor
  const pa=s.i.k==='chart',/* the rug of the yacht is a centimeter thick */fl=fl0+(k==='yacht'&&s.z>-2&&s.z<1.6&&Math.abs(s.x)<(pa?.65:.41)?.010:0),fy=fl+(s.i.k==='bowl'?.023:r),air=s.y>fy+.004||s.vy>.05;let ox=0,oz=0,bd=9;for(const f of F){const qx=s.x<f[0]+r?f[0]+r-s.x:s.x>f[2]-r?f[2]-r-s.x:0,qz=s.z<f[1]+r?f[1]+r-s.z:s.z>f[3]-r?f[3]-r-s.z:0,d=Math.hypot(qx,qz);if(d<bd){bd=d;ox=qx;oz=qz}}
  if(air){s.t+=h;s.vy-=pa?Math.min(6,9.8)*h:9.8*h;if(pa){s.vy=Math.max(s.vy,-.75);s.vx+=Math.cos(s.t*7)*1.6*h;s.q.premultiply(lsQ.setFromAxisAngle(lsV.set(1,0,0),Math.cos(s.t*7)*.9*h));s.n=0}else s.q.premultiply(lsQ.setFromAxisAngle(lsV.copy(s.w).normalize(),Math.min(9,s.w.length())*h));s.y+=s.vy*h;if(bd>.001){/* the front of the furniture sends it out into the room */s.vx+=clamp(ox*22,-5,5)*h;s.vz+=clamp(oz*22,-5,5)*h}
   if(s.y<fy){s.y=fy;const v=-s.vy;if(v>.35)lsHit(s,v);s.vy=v>.5?v*jump:0;s.vx*=.72;s.vz*=.72;if(s.sp===1){s.sp=2;lsSpill(s,fl)}s.w.multiplyScalar(.6)}}
  else{s.y=fy;s.vy=0;const round=s.i.k==='fruit'||s.i.k==='mug'||s.i.k==='cup'||s.i.k==='bottle'||s.i.k==='pen',rf=s.i.k==='fruit'?.10:s.i.k==='bottle'?.16:round?.24:1.5;
   if(round||Math.hypot(s.vx,s.vz)>.03||a>mu*1.2){s.vx+=ax*h*(round?.55:.35);s.vz+=az*h*(round?.55:.35)}const n=Math.hypot(s.vx,s.vz),f=Math.max(0,n-(rf+n*.45)*h);s.vx*=f/(n||1);s.vz*=f/(n||1);s.x+=s.vx*h;s.z+=s.vz*h;
   if(bd>.001){s.x+=ox*Math.min(1,h*14);s.z+=oz*Math.min(1,h*14);if(ox*s.vx<0){if(Math.abs(s.vx)>.35)lsHit(s,Math.abs(s.vx)*.6);s.vx*=-.35}if(oz*s.vz<0){if(Math.abs(s.vz)>.35)lsHit(s,Math.abs(s.vz)*.6);s.vz*=-.35}}
   if(s.i.k==='fruit'){if(n>.002)s.q.premultiply(lsQ.setFromAxisAngle(lsV.set(s.vz/n,0,-s.vx/n),n*h/r))}
   else if(round){/* it lies on its side and rolls across its own length: the long way it only skids */const up=s.i.k==='pen'?[1,0,0]:[0,1,0],A=lsV.set(...up).applyQuaternion(s.q),y=A.y,ln=Math.hypot(A.x,A.z)||1e-3,cx=A.x/ln,cz=A.z/ln;if(Math.abs(y)>.01){const B=V3(cx,0,cz),A0=V3(A.x,A.y,A.z);s.q.premultiply(lsQ.setFromUnitVectors(A0,A0.clone().lerp(B,Math.min(1,h*12)).normalize()))}
    const al=s.vx*cx+s.vz*cz,cr=s.vx*-cz+s.vz*cx,k2=Math.exp(-h*5);s.vx-=cx*al*(1-k2);s.vz-=cz*al*(1-k2);s.q.premultiply(lsQ.setFromAxisAngle(V3(cx,0,cz),cr*h/r))}
   else{/* flat again */const A=V3(0,1,0).applyQuaternion(s.q),B=V3(0,A.y<-.2&&!pa?-1:1,0);s.q.premultiply(lsQ.identity().slerp(new THREE.Quaternion().setFromUnitVectors(A,B),Math.min(1,h*9)))}}}}
// the coffee that was in it
let lsSpM=null;function lsSpill(s,fl){const c=LSO.g;if(!c)return;lsSpM??=(()=>{const q=canv(128,128),x=q.getContext('2d'),R=seeded(5);x.fillStyle='#fff';x.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.2832,r=40+8*Math.sin(a*3+1)+5*Math.sin(a*7);x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}x.fill();for(let i=0;i<9;i++){const a=R()*6.28,r=48+R()*13;x.beginPath();x.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,1.5+R()*3,0,7);x.fill()}const t=new THREE.CanvasTexture(q),m=new THREE.MeshStandardMaterial({map:t,color:'#3a2415',transparent:true,opacity:.62,roughness:.18,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});m.userData.keep=1;return m})();const m=new THREE.Mesh(new THREE.PlaneGeometry(.30,.30).rotateX(-Math.PI/2),lsSpM);m.position.set(s.x,fl+.003,s.z);m.rotation.y=Math.random()*6;m.renderOrder=2;m.userData={soft:1,sp:s};m.raycast=()=>{};c.parent.add(m);(LSO.sm??=[]).push(m)}
function lsWipe(s){LSO.sm=(LSO.sm||[]).filter(m=>{if(s&&m.userData.sp!==s&&m.parent)return true;m.removeFromParent();m.geometry.dispose();return false})}
const lsRoom=()=>CB.on?CB.g:CDR.k===G.boat&&CDR.g?CDR.g:ALU[G.boat]?boatG:null;
function lsTick(dt){const k=W3.bk;if(!G.on||MG.on||!boatG||k!==G.boat){return}if(LSO.k!==k){LSO.k=k;LSO.s=null;lsWipe()}if(!LSD[k])return;const g=lsRoom()?.userData.ls||null;if(!g||g.userData.k!==k){LSO.g=null;return}LSO.s??=lsFresh(k);if(LSO.g!==g){LSO.g=g;lsShow(g,LSO.s)}
 /* the worse the sea, the harder she throws things about: a fair day is left alone */const bo=LSG*(1+2.6*czSea());let ax=-Math.sin(rig.rotation.z)*bo,az=Math.sin(rig.rotation.x)*bo;if(LSO.jt>0){LSO.jt-=dt;ax+=LSO.jx;az+=LSO.jz}LSO.a=Math.hypot(ax,az);const calm=LSO.a<.8&&LSO.s.every(s=>s.h===0);if(!G.P?.sea||calm)return;
 LSO.ac=Math.min(LSO.ac+dt,.1);while(LSO.ac>.012){LSO.ac-=.012;lsStep(k,LSO.s,.012,ax,az)}lsShow(g,LSO.s);const st=(CB.on?CB.g:lsRoom())?.userData.cz?.st;if(st){const hot=LSO.s.find(s=>s.i.k==='cup'),on=!hot||hot.h===0;if(st[0].visible!==on)for(const q of st)q.visible=on}}
// ── picking it up ── whatever lies within reach goes back to its place
const lsNear=()=>LSO.g&&LSO.s&&FRE.on&&cbInside()&&!CB.sit?LSO.s.filter(s=>s.h===2&&s.y<(CBR[LSO.k]||ALU[LSO.k]).d+.2&&Math.hypot(s.x-FRE.x,s.z-FRE.z)<1.15):[];
function lsPick(){let L=lsNear();if(!L.length)return;/* a bowl comes with its fruit */const bw=s=>s.i.k==='bowl'||s.i.k==='fruit',T=new Set(L.filter(bw).map(s=>s.i.t));L=[...new Set([...L,...LSO.s.filter(s=>s.h===2&&bw(s)&&T.has(s.i.t))])];snd.hiss(.2,700,.12,.8,300);const H=lsFresh(LSO.k);L.forEach((s,n)=>{Object.assign(s,{h:3,t:-.12*n,f:[s.x,s.y,s.z],fq:s.q.clone(),o:H[LSO.s.indexOf(s)]});lsWipe(s)});bwBar()}
BW.acts.push(()=>!DF.c&&!BW.dn&&!BW.cl&&lsNear().length?[[tr('Pick it up','捡起来'),lsPick,1]]:null);
{const d0=draw3;draw3=dt=>{d0(dt);try{lsTick(clamp(dt,0,.1))}catch(e){if(!LSO.er){LSO.er=1;console.warn('loose',e)}}};
 // a wave that strikes the side gives everything a shove
 const h0=czHit;czHit=k=>{h0(k);if(k<.45)return;const a=Math.random()*6.283;LSO.jx=Math.cos(a)*2.2*k;LSO.jz=Math.sin(a)*1.6*k;LSO.jt=.22}}
