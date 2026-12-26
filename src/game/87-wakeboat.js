// ───────── The wake boat ───────── drawn in code, bow at -z, waterline at y 0: seven metres, an open bow, a windshield you walk through, a tower with a sun top, speakers and board racks,
// two sun pads over the engine and a swim platform. It carries its weight low at the stern, so it throws a wave you can surf. Red over black with a bright line; the name on the side is the game's own
const WKB={L:[-3.6,3.4],tow:[-.42,.60,3.50],g:null},
 wkW=z=>{const u=clamp((z+3.6)/7,0,1);return 1.25*Math.pow(Math.sin(Math.min(1,u/.44)*Math.PI/2),.6)*(1-.05*smooth3(.86,1,u))},
 wkS=z=>lerp(1.24,.98,smooth3(0,.72,clamp((z+3.6)/7,0,1))),
 // the keel, and the line where black meets red: it sweeps up to the stem
 wkK=z=>lerp(.30,-.40,Math.pow(smooth3(0,.42,clamp((z+3.6)/7,0,1)),.8)),wkP=z=>lerp(.78,.20,Math.pow(smooth3(0,.60,clamp((z+3.6)/7,0,1)),.7));
function wakeBoat(){if(WKB.g)return WKB.g.map(m=>{const q=m.clone();q.userData={keep:1};return q});const K=new PYKit(),[B,E]=WKB.L,RED='#c4201b',BLK='#101214',GRY='#6e7377',PAD='#565b60',LIN='#8f9498',TB='#0c0d0e';
 for(const s of [-1,1]){
  // topsides: black below the line, red above it, a little flare
  K.grid('gloss',64,6,(u,v)=>{const z=lerp(B,E,u),w=wkW(z),y0=wkP(z),y=lerp(y0,wkS(z),v);return[s*(w-.07*(1-v)*(1-v)),y,z]},RED);
  K.grid('gloss',64,4,(u,v)=>{const z=lerp(B,E,u),w=wkW(z),y1=wkP(z),y=lerp(.10,y1,v);return[s*(w-.07-.10*(1-v)),y,z]},BLK);
  // the running surface, in to the keel
  K.grid('hullb',64,5,(u,v)=>{const z=lerp(B,E,u),w=wkW(z)-.17;return[s*w*Math.pow(1-v,.85),lerp(.10,wkK(z),Math.pow(v,.8)),z]},'#1a1d20');
  // the bright line and the rub rail
  for(let k=0;k<40;k++){const a=lerp(B+.02,E,k/40),b=lerp(B+.02,E,(k+1)/40);K.tube('steel',[s*(wkW(a)-.068),wkP(a)+.012,a],[s*(wkW(b)-.068),wkP(b)+.012,b],.012,'#dfe5e8');K.tube('steel',[s*(wkW(a)+.004),wkS(a)-.02,a],[s*(wkW(b)+.004),wkS(b)-.02,b],.022,'#c9cfd3')}
  // the gunwale: a dark cap that slopes in, then the liner down to the floor
  K.grid('gloss',64,2,(u,v)=>{const z=lerp(B,E,u),w=wkW(z);return[s*(w-.16*v*Math.min(1,w*2)),wkS(z)+.012*(1-v),z]},BLK);
  K.grid('vinyl',50,3,(u,v)=>{const z=lerp(-3.05,3.2,u),w=wkW(z)-.16;return[s*Math.max(.05,w-.03*v),lerp(wkS(z)+.01,.40,v),z]},GRY);
  // seats: the bow lounge, the long bench down the side and round behind
  K.grid('vinyl',16,4,(u,v)=>{const z=lerp(-2.95,-1.62,u),w=wkW(z)-.19;return[s*lerp(w,Math.max(.14,w-.52),v),.74-.02*Math.sin(v*Math.PI),z]},PAD);K.grid('vinyl',16,3,(u,v)=>{const z=lerp(-2.95,-1.62,u),w=wkW(z)-.19;return[s*Math.max(.14,w-.52),lerp(.74,.42,v),z]},GRY);
  K.grid('vinyl',16,3,(u,v)=>{const z=lerp(-3.0,-1.62,u),w=wkW(z)-.17;return[s*(w-.07*(1-v)),lerp(wkS(z)-.02,.76,v),z]},LIN);
  if(s<0){K.cush('vinyl',.56,.14,2.3,-.92,.69,.35,PAD,0,0,.04);K.cush('vinyl',.14,.34,2.3,-1.15,.93,.35,LIN,0,0,.04);K.box('vinyl',.52,.27,2.28,-.92,.535,.35,GRY)}
  else{K.cush('vinyl',.56,.14,.95,.92,.69,1.02,PAD,0,0,.04);K.cush('vinyl',.14,.34,.95,1.15,.93,1.02,LIN,0,0,.04);K.box('vinyl',.52,.27,.93,.92,.535,1.02,GRY)}
  // sun pads over the engine, a step between them
  K.cush('vinyl',1.02,.13,1.36,s*.62,1.035,2.60,PAD,0,0,.045);K.cush('vinyl',.98,.035,.62,s*.62,1.10,2.28,'#62676c',0,0,.012);K.box('gloss',.98,.58,1.42,s*.56,.69,2.60,BLK);
  // the tower: two legs a side that lean forward and in, a bar over the top
  const T=[[1.19,wkS(-.25)+.02,-.25],[1.14,1.72,-.62],[1.00,2.24,-.42],[.86,2.38,-.20]],T2=[[1.19,wkS(.42)+.02,.42],[1.13,1.62,.20],[1.00,2.20,-.02],[.86,2.38,-.20]];for(const L of [T,T2])for(let k=0;k<3;k++)K.tube('gloss',[s*L[k][0],L[k][1],L[k][2]],[s*L[k+1][0],L[k+1][1],L[k+1][2]],k?.046:.052,TB);K.tube('gloss',[s*1.135,1.67,-.21],[s*1.14,1.72,-.62],.03,TB);
  for(const p of [T[0],T2[0]])K.cyl('steel',.07,.08,.05,s*p[0],p[1]-.01,p[2],'#c9cfd3',14);
  // speakers under the bar, looking aft
  K.cyl('gloss',.135,.11,.26,s*.50,2.19,-.12,TB,20,Math.PI/2);K.cyl('steel',.137,.137,.02,s*.50,2.19,.02,'#dfe5e8',20,Math.PI/2);K.cyl('matte',.10,.10,.012,s*.50,2.19,.034,'#1e2124',20,Math.PI/2);K.tube('gloss',[s*.50,2.33,-.14],[s*.50,2.36,-.2],.03,TB);
  // board racks outside the legs
  for(const z of [-.62,-.30]){K.tube('steel',[s*1.12,1.86,z],[s*1.40,1.92,z],.014,'#c9cfd3');K.tube('steel',[s*1.40,1.92,z],[s*1.42,2.10,z],.014,'#c9cfd3');K.tube('steel',[s*1.24,1.885,z],[s*1.26,2.07,z],.014,'#c9cfd3')}
  // cleats, and the handles by the platform
  for(const z of [-2.5,2.95])K.tube('steel',[s*(wkW(z)-.09),wkS(z)+.03,z-.07],[s*(wkW(z)-.09),wkS(z)+.03,z+.07],.012,'#dfe5e8');K.tube('steel',[s*.98,.62,3.43],[s*.98,.86,3.43],.014,'#dfe5e8')}
 // a wakeboard on one rack and a surf board on the other
 {const brd=(x,c,l,w,k)=>{const sh=new THREE.Shape();for(let i=0;i<=40;i++){const a=i/40*2*Math.PI,q=Math.cos(a),r=Math.sin(a),e=k?2.6:2.1;sh[i?'lineTo':'moveTo'](Math.sign(q)*Math.pow(Math.abs(q),2/e)*l/2,Math.sign(r)*Math.pow(Math.abs(r),2/e)*w/2)}K.put('gloss',new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1}).rotateY(Math.PI/2),c,at4(x+(x<0?-.04:.02),2.04,-.46,0,0,x<0?.16:-.16))};brd(1.33,'#f2f0ea',1.36,.42,1);brd(-1.33,'#e88a1a',1.42,.50,0);for(const z of [-.74,-.20])K.cush('matte',.07,.10,.24,1.40,2.06,z,'#22272c',0,0,.02)}
 K.tube('gloss',[-.86,2.38,-.20],[.86,2.38,-.20],.05,TB);K.cyl('steel',.03,.03,.09,0,2.44,-.2,'#dfe5e8',12);
 // the sun top, with a little crown to it
 K.grid('matte',10,8,(u,v)=>{const z=lerp(-1.75,.55,u),x=lerp(-1.02,1.02,v);return[x,2.47+.07*(1-(x/1.02)**2)-.05*(u-.5)*(u-.5),z]},'#15171a');for(const z of [-1.75,.55])K.tube('matte',[-1.02,2.47,z],[1.02,2.47,z],.016,TB);for(const s of [-1,1]){K.tube('matte',[s*1.02,2.47,-1.75],[s*1.02,2.47,.55],.016,TB);K.tube('gloss',[s*.9,2.36,-.3],[s*1.0,2.46,-1.2],.018,TB)}
 // the floor, the bow deck, the stem
 K.grid('matte',20,6,(u,v)=>{const z=lerp(-3.0,3.3,u),w=wkW(z)-.2;return[lerp(-w,w,v),.405,z]},'#3b4044');for(let k=0;k<26;k++)K.box('matte',1.5,.006,.012,0,.412,-1.5+k*.11,'#2a2e32');
 K.grid('gloss',8,8,(u,v)=>{const z=lerp(B+.01,-3.0,u),w=wkW(z);return[lerp(-w,w,v),wkS(z)+.012,z]},BLK);K.cyl('steel',.012,.012,.16,0,1.32,B+.12,'#dfe5e8',8);K.ball('gloss',.03,0,1.41,B+.12,'#e8f1f4',10);
 // the windshield: dark glass round both consoles, open in the middle, a frame along the top
 for(const s of [-1,1]){const W=u=>{const a=lerp(.10,1,u);return[s*lerp(.24,wkW(-1.25)-.10,a),-1.62+.62*a*a]};K.grid('glass',14,3,(u,v)=>{const [x,z]=W(u);return[x*(1-.02*v),lerp(wkS(-1.4)+.05,1.62,v),z+.16*v]},'#16262e');for(let k=0;k<14;k++){const a=W(k/14),b=W((k+1)/14);K.tube('matte',[a[0]*.98,1.62,a[1]+.16],[b[0]*.98,1.62,b[1]+.16],.016,TB)}K.tube('matte',[s*.24,wkS(-1.4)+.05,-1.62],[s*.235,1.62,-1.46],.016,TB);
  // the console under it
  K.grid('gloss',6,6,(u,v)=>{const x=lerp(.24,wkW(-1.3)-.17,v),z=lerp(-1.72,-1.02,u);return[s*x,lerp(wkS(-1.4)+.04,1.02,smooth3(.15,.75,u)),z]},BLK);K.box('vinyl',wkW(-1.3)-.42,.62,.05,s*(.24+(wkW(-1.3)-.42)/2),.72,-1.02,GRY)}
 // the helm to starboard: wheel, screen, throttle, a bucket seat
 K.put('gloss',new THREE.TorusGeometry(.17,.02,8,24),TB,at4(.70,1.06,-.98,-.35));K.cyl('steel',.02,.02,.14,.70,1.04,-1.03,'#c9cfd3',10,1.22);K.box('gloss',.34,.20,.02,.70,1.20,-1.14,'#0f1418',0,-.5);K.box('glow',.30,.16,.004,.70,1.203,-1.128,'#1c5a66',0,-.5);K.tube('steel',[1.04,.98,-.80],[1.04,1.10,-.86],.014,'#dfe5e8');K.ball('gloss',.026,1.04,1.11,-.865,TB,10);
 K.cush('vinyl',.50,.12,.48,.70,.74,-.42,PAD,0,0,.04);K.cush('vinyl',.48,.50,.12,.70,1.02,-.16,LIN,0,-.12,.04);K.cyl('gloss',.06,.10,.30,.70,.56,-.42,BLK,14);
 // the bench across the back
 K.cush('vinyl',1.26,.14,.50,-.20,.69,1.50,PAD,0,0,.04);K.cush('vinyl',1.26,.36,.14,-.20,.94,1.74,LIN,0,0,.04);K.box('vinyl',1.24,.27,.48,-.20,.535,1.50,GRY);
 // the stern: the transom, the platform with its grip, the exhausts
 K.grid('gloss',2,12,(u,v)=>{const x=lerp(-1,1,v)*wkW(E);return[x,lerp(wkS(E),.12,u),E+.02*u]},RED);K.box('gloss',.50,.045,1.45,0,.96,2.60,BLK);K.cush('matte',2.16,.07,.60,0,.235,3.72,'#22262a',0,0,.03);for(let k=0;k<9;k++)K.box('matte',2.0,.006,.03,0,.274,3.48+k*.06,'#3e4449');for(const s of [-1,1]){K.box('gloss',.12,.14,.34,s*.86,.16,3.50,BLK);K.cyl('steel',.035,.035,.06,s*.52,.30,3.43,'#aab0b4',12,Math.PI/2)}
 // the tow eye for the surf rope, low on the port side of the transom
 K.box('steel',.12,.09,.02,-.42,.60,3.43,'#c9cfd3');K.put('steel',new THREE.TorusGeometry(.032,.011,8,18),'#dfe5e8',at4(-.42,.60,3.47,0,Math.PI/2));
 const g=new THREE.Group(),O=K.build(g,(x,y,z)=>y<wkS(z)-.03&&y>.3&&Math.abs(x)<wkW(z)-.12&&z>-3.1&&z<1.9?.7:1);
 // both sides of a strip are painted: the port side is the starboard one mirrored
 for(const k of ['gloss','vinyl','matte','hullb'])if(O[k]){const m=O[k].material.clone();m.side=THREE.DoubleSide;m.userData={keep:1};O[k].material=m}
 // the name along each side
 const m=new THREE.MeshStandardMaterial({map:signTex('BIG BIGHT','#c4201b','#101214',512,96),roughness:.25});m.userData.keep=1;for(const s of [-1,1]){const p=add(g,new THREE.PlaneGeometry(1.7,.26,12,1),m),P=p.geometry.attributes.position;for(let k=0;k<P.count;k++){const z=.55-s*P.getX(k),y=.80+P.getY(k)-.02*(z-.55);P.setXYZ(k,s*(wkW(z)-.07*Math.pow(1-(y-wkP(z))/(wkS(z)-wkP(z)),2)+.004),y,z)}p.geometry.computeVertexNormals()}
 g.traverse(o=>{if(o.isMesh){o.geometry.userData.keep=1;o.userData.keep=1;o.castShadow=o.receiveShadow=true}});WKB.g=[...g.children];return wakeBoat()}
