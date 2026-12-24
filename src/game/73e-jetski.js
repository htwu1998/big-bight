// ───────── Two jet skis ───────── drawn in code, bow at -z, waterline at y 0: a dark one with red lines and a blue one
const JSK=[{n:['Red Line','红线'],a:'#4a4f54',b:'#1a1d20',c:'#3a3f44',s:'#9a9fa3',t:'#17191b',x:'#d81f26',v:25,g:10.5},{n:['Blue Fin','蓝鳍'],a:'#1f52cc',b:'#123396',c:'#3f7be6',s:'#3b78dd',t:'#15181b',x:'#e9f1ff',v:26.5,g:9.5}];
const jsW=z=>.61*Math.pow(Math.max(0,1-Math.pow(clamp((-z+.05)/1.73,0,1),2.7)),.54)*(z>1.1?1-.10*(z-1.1)/.5:1),jsG=z=>.40+.13*Math.pow(clamp((-z+.2)/1.9,0,1),2);
// top of the hood along the middle, and how full it is
const jsH=z=>z<-1.64?.56:lerp(.56,1.02,Math.pow(clamp((z+1.64)/1.22,0,1),.56)),JSG={};
function skiModel(i){if(JSG[i])return JSG[i].map(m=>{const q=m.clone();q.userData={keep:1};return q});const K=new PYKit(),C=JSK[i],B=-1.68,E=1.56;
 for(const s of [-1,1]){
  // hull side in two colours, then the running surface
  K.grid('gel',50,6,(u,v)=>{const z=lerp(B,E,u),w=jsW(z),g=jsG(z);return[s*(w-.03*v*v),lerp(g,g-.24,v),z]},C.a);
  K.grid('gel',50,6,(u,v)=>{const z=lerp(B,E,u),w=jsW(z),g=jsG(z)-.24,k=-.20+.42*Math.pow(clamp((-z-.3)/1.38,0,1),2.6);return[s*(w-.03)*Math.pow(1-v,.8),lerp(g,Math.min(g,k),Math.pow(v,.75)),z]},C.b);
  // rub rail
  for(let k=0;k<26;k++){const z=lerp(B+.01,E,k/26),q=lerp(B+.01,E,(k+1)/26);K.tube('matte',[s*(jsW(z)+.004),jsG(z)+.004,z],[s*(jsW(q)+.004),jsG(q)+.004,q],.027,'#1a1d1f')}
  // foot wells and the raised gunwale beside them
  K.grid('gel',30,5,(u,v)=>{const z=lerp(-.5,1.2,u),w=jsW(z);return[s*lerp(w,w-.13,v),jsG(z)+.10*Math.sin(Math.PI*Math.min(1,v*1.1))*(1-smooth3(.7,1.2,z)),z]},C.a);
  K.grid('matte',30,5,(u,v)=>{const z=lerp(-.5,1.2,u),w=jsW(z);return[s*lerp(w-.13,.2,v),lerp(jsG(z)+.01,.27,Math.min(1,v*3)),z]},'#202427');
  for(let k=0;k<9;k++)K.box('matte',.17,.008,.03,s*.35,.279,-.2+k*.13,'#34393d');
  // sponsons, mirrors, air vents, a bright line down the flank
  K.cush('matte',.10,.13,.62,s*.60,.13,1.02,'#17191b',0,0,.03);K.cush('matte',.13,.035,.5,s*.625,.17,1.02,'#26292c',0,0,.012);
  K.put('gel',new THREE.SphereGeometry(1,14,10).scale(.15,.052,.10),C.c,at4(s*.47,.905,-.62,.1,s*.55,s*-.25));K.tube('matte',[s*.30,.86,-.66],[s*.44,.90,-.62],.028,'#17191b');K.put('matte',new THREE.SphereGeometry(1,12,8).scale(.115,.038,.02),'#0d1012',at4(s*.50,.905,-.54,.1,s*.35,s*-.25));
  K.grid('gloss',12,2,(u,v)=>{const z=lerp(-1.18,-.62,u);return[s*(jsHX(z,.62)+.012),jsHY(z,.62)+.008-v*.055*(1-u*.4),z]},'#0c0f11');
  K.grid('gloss',30,1,(u,v)=>{const z=lerp(-1.1,1.1,u),w=jsW(z);return[s*(w+.006),jsG(z)-.065-.03*Math.sin(u*2.6)-v*(.014+.030*u),z]},C.x);
  // seat side covers
  K.grid('gel',26,6,(u,v)=>{const z=lerp(-.52,1.22,u),t=jsSeat(z)-.09;return[s*lerp(.175+.015*Math.sin(u*3),.235,v),lerp(t,.27,v),z]},C.b);K.grid('gloss',18,1,(u,v)=>{const z=lerp(-.35,.75,u),t=lerp(.60,.70,u);return[s*(.208+.012*(1-v)),t-v*(.05-.03*u),z]},C.x);
  // grab rail behind
  K.tube('matte',[s*.17,.90,1.12],[s*.19,.98,1.30],.017,'#15181a')}
 K.tube('matte',[-.19,.98,1.30],[.19,.98,1.30],.017,'#15181a');
 // the hood in five strips, light in the middle
 for(const [a,b,c] of [[-1,-.72,C.a],[-.72,-.34,C.b],[-.34,.34,C.c],[.34,.72,C.b],[.72,1,C.a]])K.grid('gel',30,8,(u,v)=>{const z=lerp(-1.66,-.42,u),q=lerp(a,b,v);return[jsHX(z,Math.abs(q))*Math.sign(q||1),jsHY(z,Math.abs(q)),z]},c);
 // a raised blade on the hood with a dark mouth under it
 K.grid('gel',16,8,(u,v)=>{const z=lerp(-1.22,-.40,u),q=lerp(-1,1,v),w=lerp(.05,.23,u);return[q*w,jsHY(z,Math.abs(q)*w/Math.max(.1,jsW(z)))+.012+.055*(1-Math.pow(Math.abs(q),3))*Math.sin(Math.min(1,u*1.5)*Math.PI/2),z]},C.a);for(const s of [-1,1])K.tube('gloss',[s*.05,jsHY(-1.2,.1)+.035,-1.2],[s*.225,jsHY(-.44,.35)+.045,-.44],.009,C.x);
 for(let k=0;k<4;k++){const z=-1.36+k*.085;for(const s of [-1,1])K.box('gloss',.15-.012*k,.014,.055,s*(.115+k*.012),jsHY(z,.22)+.006,z,'#0a0c0e',s*.35,-.35)}
 // dash, handlebar pod and bars
 K.grid('matte',4,8,(u,v)=>{const q=lerp(-1,1,v),z=lerp(-.42,-.30,u);return[q*lerp(jsHX(-.42,1),.19,u),lerp(jsHY(-.42,Math.abs(q)),.74+.1*(1-q*q),u),z]},'#1b1e20');
 K.cyl('matte',.055,.085,.22,0,1.03,-.42,'#17191b',16,.35);K.cush('matte',.24,.09,.15,0,1.15,-.43,'#1c1f22',0,.25,.03);K.put('scr',new THREE.PlaneGeometry(.15,.075).rotateX(-.75),'#9fd8e8',at4(0,1.185,-.352));
 for(const s of [-1,1]){K.tube('steel',[s*.05,1.12,-.40],[s*.20,1.17,-.36],.014,'#aab0b4');K.tube('matte',[s*.20,1.17,-.36],[s*.27,1.165,-.33],.021,'#16181a');K.tube('vinyl',[s*.27,1.165,-.33],[s*.41,1.15,-.27],.021,i?'#2f6fd8':'#1b1d1f');K.tube('matte',[s*.25,1.15,-.38],[s*.38,1.145,-.33],.007,'#0f1113')}
 // seat: a scooped front, a step, a pillion
 const st=(a,b,c)=>K.grid('vinyl',26,12,(u,v)=>{const z=lerp(-.50,1.24,u),q=lerp(a,b,v),w=.185+.022*Math.sin(u*3);return[q*w,jsSeat(z)-.10*Math.pow(Math.abs(q),3.2),z]},c);if(!i)K.grid('vinyl',10,12,(u,v)=>{const z=lerp(.82,1.245,u),q=lerp(-1,1,v),w=.188+.022*Math.sin(u*.9+2.0);return[q*w,jsSeat(z)+.006-.10*Math.pow(Math.abs(q),3.2),z]},'#7d1c20');st(-1,-.72,C.t);st(-.72,.72,C.s);st(.72,1,C.t);K.grid('vinyl',4,10,(u,v)=>{const q=lerp(-1,1,v);return[q*.19*(1-.1*u),lerp(jsSeat(1.24)-.10*Math.pow(Math.abs(q),3.2),.46,u),1.24+.05*u]},C.t);K.box('gloss',.20,.05,.01,0,.83,1.262,C.x,0,-.1);
 // stern: the mat you climb on, two dark bumpers, the jet
 K.grid('gel',6,10,(u,v)=>{const z=lerp(1.18,E,u);return[lerp(-1,1,v)*jsW(z),jsG(z)+.012,z]},C.b);K.box('matte',.86,.012,.30,0,jsG(1.4)+.02,1.40,'#22262a');for(let k=0;k<5;k++)K.box('matte',.80,.008,.012,0,jsG(1.4)+.03,1.29+k*.055,i?'#2a62d8':'#3c4246');for(const s of [-1,1])K.cush('matte',.16,.12,.16,s*.50,.37,1.53,'#1a1d1f',0,0,.04);
 K.grid('gel',2,10,(u,v)=>{const q=lerp(-1,1,v);return[q*jsW(E)*.97,lerp(jsG(E),-.12+.2*q*q,u),E]},C.b);K.cyl('matte',.10,.085,.24,0,.03,1.62,'#0e1012',20,Math.PI/2);K.cyl('steel',.085,.085,.02,0,.03,1.74,'#8b9296',20,Math.PI/2);K.tube('steel',[-.2,.22,1.62],[.2,.22,1.62],.012,PYC.steel);
 const g=new THREE.Group();K.build(g,(x,y,z)=>Math.abs(x)<.47&&Math.abs(x)>.19&&z>-.5&&z<1.2&&y<.4?.62:1);
 const m=new THREE.MeshStandardMaterial({map:signTex('BIG BIGHT',i?'#1747d6':'#33373b',i?'#ffffff':'#ff4038',512,90),roughness:.3});m.userData.keep=1;for(const s of [-1,1]){const p=add(g,new THREE.PlaneGeometry(.86,.13,10,1),m),P=p.geometry.attributes.position;for(let k=0;k<P.count;k++){const z=.38-s*P.getX(k),y=jsG(z)-.165+P.getY(k);P.setXYZ(k,s*(jsW(z)+.004-.03*Math.pow((jsG(z)-y)/.24,2)),y,z)}p.geometry.computeVertexNormals()}
 g.traverse(o=>{if(o.isMesh){o.geometry.userData.keep=1;o.userData.keep=1;o.castShadow=o.receiveShadow=true}});JSG[i]=[...g.children];return skiModel(i)}
const jsHX=(z,q)=>q*Math.max(.012,jsW(z)-.02),jsHY=(z,q)=>{const g=jsG(z)+.01;return g+(jsH(z)-g)*Math.pow(Math.max(0,1-Math.pow(q,2.5)),.66)};
const jsSeat=z=>z<.38?.80+.10*Math.pow(clamp((-z-.12)/.38,0,1),2)+.05*smooth3(.2,.38,z):lerp(.85,.955,smooth3(.38,.52,z))-.02*smooth3(.9,1.24,z);
// astride: hips on the seat, feet in the wells, hands on the grips. k leans into the turn
function bodyRide(r,t=0,o={}){const hip=r.J[0].y,h=.43,k0=o.k||0,b=Math.sin(t*2.3)*.01;stance(r,{lean:.36+(o.v||0)*.10,dip:hip-h-.12-(o.up||0),hz:.03,step:0,hd:-.30-(o.v||0)*.05,hy:-k0*.35,tw:-k0*.12,sw:-k0*.10,br:b});for(const s of 'LR'){const k=s==='L'?-1:1,a=r.J[r.i(s+' Foot')].clone();a.x=k*.335;a.z=-.24;r.reach(s+' Thigh',s+' Calf',s+' Foot',a,V3(k*.75,.45,-1));r.setW(r.i(s+' Foot'),new THREE.Quaternion());r.reach(s+' UpperArm',s+' Forearm',s+' Hand',V3(k*.335,.90,-.60+k*k0*.07),V3(k*1,-.35,.5));r.hand(s,V3(-k*.12,-.12,-1),V3(-k*.1,-1,-.12),.95,.7)}r.done()}
