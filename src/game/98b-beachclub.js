// ───────── The Avalon's stern ───────── after Rick's photograph: the platform runs four metres further out over the water, with rounded corners, a row of loungers and a pool behind glass between the two flights of steps. In the middle four broad steps go down into the sea, and the jet skis lie at the foot of them
// Seen from the ship's middle: x to starboard, z aft. The slide comes down along the starboard side, your own boat drifts further out
const BC={z0:24.3,z1:28.4,w:4.3,r:1.3,xn:2.25,zn:27.0,n:4,d:.36,h:.22,top:1.0,pool:[2.15,17.72,20.3,1.95]};
const bcW=z=>z<25.3?lerp(pyHalf(Math.min(z,24.5),1),BC.w,smooth3(BC.z0,25.3,z)):z<BC.z1-BC.r?BC.w:BC.w-BC.r+Math.sqrt(Math.max(0,BC.r*BC.r-(z-BC.z1+BC.r)**2));
// the hull runs on under it, so it is there from far away too
function bcHull(K){const C=PYC,{z0,z1,r,xn,zn,n,d,h,top}=BC,zE=zn+n*d;
 const E=[];for(let i=0;i<=8;i++)E.push([0,lerp(z0,z1-r,i/8)]);E.forEach(p=>p[0]=bcW(p[1]));for(let i=1;i<=10;i++){const a=i/10*Math.PI/2;E.push([BC.w-r+r*Math.cos(a),z1-r+r*Math.sin(a)])}E.push([xn,z1]);const L=E.length-1;
 for(const s of [-1,1]){const band=(k,c,y0,y1,nv=1)=>K.grid(k,L,nv,(u,v)=>{if(s>0)v=1-v;const i=Math.round(u*L),[x,z]=E[i],y=lerp(y0,y1,v),q=y<.12?.16*(1-(y+1.3)/1.42):0;return[s*(x-q),y,z-(z>27.4?q:0)]},c);
  band('hullb','#1d2a33',-1.3,.12,3);band('gloss',C.navy,.12,.42);band('gloss',C.orange,.42,.5);band('gel',C.gel,.5,top+.02,2);
  // the edge: a white cap, a thin blue light under it and small lamps let into the planks
  K.grid('gel',L,1,(u,v)=>{const [x,z]=E[Math.round(u*L)];const k=v*.14;return[s*(x-(z<z1-.01||x>BC.w-r+.01?k:0)),top+.022,z-(z>z1-r?k:0)]},C.gel);
  for(let i=1;i<L;i++){const a=E[i],b=E[i+1];K.tube('glow',[s*(a[0]+.012),.40,a[1]+.006],[s*(b[0]+.012),.40,b[1]+.006],.016,'#4cc8ff')}
  for(const [x,z] of [[4.02,25.2],[4.08,26.1],[4.08,27.0],[3.75,27.85],[3.05,28.16],[2.42,28.16],[2.42,27.3]])K.cyl('glow',.028,.028,.012,s*x,top+.026,z,'#ffe2b0',10);
  // the planks beside the steps, and the wall down to the water
  K.grid('teak',8,1,(u,v)=>{const z=lerp(z1-.10,zn,u),w=bcW(Math.min(z,z1-.12))-.12;return[s>0?lerp(xn,w,v):lerp(-w,-xn,v),top,z]},C.teak);K.grid('gel',1,1,(u,v)=>[s*xn,lerp(-1.2,top+.02,s>0?v:1-v),lerp(z1,zn,u)],C.gel)}
 K.grid('teak',10,1,(u,v)=>{const z=lerp(zn,z0+.08,u),w=bcW(z)-.12;return[lerp(-w,w,v),top,z]},C.teak);
 for(let i=0;i<n;i++){const y=top-h*(i+1),z=zn+i*d;K.box('gel',2*xn,y-.02,d,0,(y+.02)/2-.015,z+d/2,C.gel);K.box('teak',2*xn-.02,.03,d-.02,0,y,z+d/2,C.teak);K.box('glow',2*xn-.5,.028,.014,0,y+h-.075,z+.004,'#4cc8ff')}K.box('hullb',2*xn,1.2,.6,0,-.52,zE-.29,'#1d2a33');K.box('glow',2*xn-.5,.028,.014,0,top-h*n-.06,zE+.026,'#4cc8ff')}
{const p0=pyHull;pyHull=(K,far)=>{p0(K,far);bcHull(K)}}
// what stands on it
function pyClub(K,far){const C=PYC,{xn,zn,z1}=BC,[px,pa,pb,pt]=BC.pool,mid=(pa+pb)/2;
 // the pool: planked rim, white sides, the end toward the sea is glass with the light behind it
 for(const s of [-1,1]){K.box('gel',.16,pt-1,pb-pa,s*(px-.08),(1+pt)/2,mid,C.gel);K.box('teak',.26,.04,pb-pa+.10,s*(px-.09),pt+.02,mid,C.teak);K.box('gloss',.50,1.02,2.0,s*2.41,1.51,18.72,C.navy);K.box('teak',.52,.04,2.02,s*2.41,2.04,18.72,C.teak);for(let i=0;i<4;i++)K.ball('matte',.21,s*2.41,2.18,17.98+i*.49,['#5f8a55','#6f9a5c'][i%2],9,.95);K.box('glow',.012,.03,1.8,s*2.155,1.12,18.72,'#ffe2b0')}
 K.box('teak',2*px,.04,.26,0,pt+.02,pa+.1,C.teak);K.box('gel',2*px,.24,.16,0,1.12,pb-.08,C.gel);K.box('teak',2*px+.10,.04,.20,0,pt+.02,pb-.07,C.teak);/* behind the glass you look into the water: a tiled floor and walls in sea blue, and the water itself as a sheet just inside the pane (it was one pale card: Rick, Dec 27) */K.box('gloss',2*px-.32,.04,pb-pa-.3,0,1.22,mid,'#1f8fb0');K.box('gloss',2*px-.32,pt-1.2,.04,0,(pt+1.2)/2,pa+.19,'#1a7c9c');for(const s of [-1,1])K.box('gloss',.04,pt-1.2,pb-pa-.3,s*(px-.17),(pt+1.2)/2,mid,'#1a7c9c');for(let i=0;i<9;i++)K.box('glow',.012,.012,pb-pa-.4,-px+.5+i*(2*px-1)/8,1.245,mid,'#7fe3f2');K.grid('water',6,3,(u,v)=>[lerp(-px+.17,px-.17,u),lerp(pt-.09,1.24,v),pb-.15+.004*Math.sin(u*13)],'#5fd3ea');K.box('glass',2*px-.3,.70,.03,0,1.59,pb-.03,'#fff');for(let i=-1;i<=1;i++)K.box('steel',.03,.72,.05,i*1.32,1.59,pb-.03,C.steel);
 K.grid('water',14,8,(u,v)=>[lerp(-px+.15,px-.15,u),pt-.09+.008*Math.sin(u*19+v*7),lerp(pb-.14,pa+.2,v)],'#4fc6de');K.box('teak',1.5,.46,.36,0,1.23,pb+.20,C.teak);K.box('glow',1.3,.02,.012,0,1.12,pb+.386,'#ffe2b0');
 // loungers that look out to sea, with towels, small tables and lanterns
 for(const x of [-3.38,-2.42,2.42,3.38]){const z=25.55;K.box('teak',.74,.06,1.96,x,1.27,z,C.teak);for(const a of [-.3,.3])for(const b of [-.85,.85])K.box('teak',.06,.26,.06,x+a,1.13,z+b,C.teak);K.cush('vinyl',.70,.12,1.28,x,1.36,z+.32,C.seat);K.cush('vinyl',.70,.12,.74,x,1.50,z-.62,C.seat,0,.45);K.cush('matte',.46,.09,.24,x,1.66,z-.80,Math.abs(x)>3?C.orange:C.navy,0,.45,.03);K.box('matte',.71,.02,.42,x,1.43,z+.66,Math.abs(x)>3?C.navy:C.orange)}
 for(const s of [-1,1]){K.cyl('teak',.19,.19,.03,s*2.9,1.42,25.0,C.teak,18);K.cyl('steel',.02,.10,.40,s*2.9,1.21,25.0,C.steel,12);for(const [x,z] of s<0?[[-2.9,25.0]]:[[s*2.9,25.0],[s*3.7,27.2]]){const y=z>26?1.01:1.435;K.box('gloss',.17,.02,.17,x,y+.01,z,C.dark);K.box('gloss',.17,.02,.17,x,y+.27,z,C.dark);for(const a of [-1,1])for(const b of [-1,1])K.box('gloss',.012,.26,.012,x+a*.078,y+.14,z+b*.078,C.dark);K.cyl('glow',.035,.035,.12,x,y+.09,z,'#ffcf86',10)}
  // rails beside the steps
  const a=[[s*(xn+.07),1.0,zn+.06],[s*(xn+.07),1.88,zn+.06],[s*(xn+.07),1.88,z1-.42],[s*(xn+.07),1.0,z1-.30]];for(let i=0;i<3;i++)K.tube('steel',a[i],a[i+1],.022,C.steel);K.tube('steel',[s*(xn+.07),1.45,zn+.06],[s*(xn+.07),1.45,z1-.36],.014,C.steel)}
 // the ladder you climb after the slide
 for(const x of [2.68,3.16]){const q=[[x,1.0,27.5],[x,1.95,27.55],[x,2.05,27.75],[x,1.95,27.95],[x,.2,28.52]];for(let i=0;i<4;i++)K.tube('steel',q[i],q[i+1],.022,C.steel)}for(let i=0;i<4;i++)K.tube('steel',[2.68,.12+i*.30,28.55-i*.085],[3.16,.12+i*.30,28.55-i*.085],.018,C.steel)}
// ── the water round the stern is lit blue after dark ──
{const P=PLAY.partyyacht,st=P.start,tk=P.tick;let L=null;
 P.start=function(){st.call(this);const m=new THREE.MeshBasicMaterial({map:glowTex('rgba(90,205,255,.85)','rgba(24,120,235,.34)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:0}),g=L=new THREE.Group();for(const [x,z,w,d] of [[0,28.5,19,17],[-4.6,20,11,18],[4.6,20,11,18],[-4.4,6,9,26],[4.4,6,9,26]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),m);q.position.set(x,.17,z);q.renderOrder=3;g.add(q)}g.userData.m=m;g.traverse(o=>{o.userData.keep=1});PY.g.add(g)};
 P.tick=function(dt){tk.call(this,dt);if(!L||!PY.on)return;const n=1-U.uDay.value;L.visible=n>.08&&!JS.on;L.userData.m.opacity=.9*n*(.94+.06*Math.sin(U.uT.value*1.7))}}
