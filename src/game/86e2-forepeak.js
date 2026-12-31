// ───────── The berth in the bow ───────── the sport fisher's salon ended in a wall behind its little stairs, and the skylight on the foredeck was only a picture. Now the stairs lead to a berth under the foredeck, and the skylight is its hatch: lift it and drop down onto the bed, or climb out of it from below (Rick, Dec 27)
const FPK={y:.75,za:-3.55,zb:-7.70,bed:-4.22,top:1.22,hz:-7.15,lid:null,a:0,open:0,near:0,hn:0,hl:null};
// the window over the bed: from z to z, half its width
const FPS=[-3.84,-4.96,.60];
// half the width of the room at a place along the boat, and the underside of the deck over it
const fpkW=z=>lerp(1.18,.27,Math.pow(clamp((FPK.za-z)/(FPK.za-FPK.zb),0,1),1.15)),fpkH=z=>z>-5.1?lerp(2.86,2.01,clamp((FPK.za-z)/1.55,0,1)):2.01+(-5.1-z)*.19;
CBR.yacht.use.push({k:'bed',x:.05,z:-3.92,s:[0,-4.56,0,FPK.top-CBR.yacht.d],fp:1,r:1.15});
{const p0=cbParts;cbParts=k=>{const L=p0(k);if(k!=='yacht'){/* on the other boats the hatch is a pane of daylight in the ceiling over the bunk, where the bunk lies inside the room */const H=typeof FPH!=='undefined'&&FPH[k],R=CBR[k];if(!H||H.z<R.z0+.3)return L;const o=new THREE.Mesh(new THREE.PlaneGeometry(.54,.50).rotateX(Math.PI/2).translate(H.x,R.h-.014,H.z),FPK.pm??=new THREE.MeshBasicMaterial({color:'#cfe4ef',fog:false}));o.name='fpkglass';o.geometry.userData.keep=1;const fr=new THREE.Mesh(new THREE.BoxGeometry(.62,.02,.58).translate(H.x,R.h-.008,H.z),FPK.fm??=new THREE.MeshBasicMaterial({color:'#f4f2ea',fog:false}));fr.geometry.userData.keep=1;return[...L,fr,o]}const K=new PYKit(),F=FPK,y=F.y,I=ABCO.in,H=3.02,wood='#d9c9b4';
  // the passage between the two bulkheads, floor and sides
  K.grid('walnut',1,1,(u,v)=>[lerp(-.33,.50,u),y,lerp(-3.30,F.za-.01,v)],'#ffffff');for(const x of [-.33,.50])K.grid('walnut',1,1,(u,v)=>[x,lerp(y-.1,H,v),lerp(-3.05,F.za,u)],wood);K.grid('ceil',1,1,(u,v)=>[lerp(-.33,.50,u),CBR.yacht.d+1.86,lerp(-3.05,F.za,v)],'#efeee8');
  // floor, sides, the deck overhead with the hatch left open, the end at the stem
  K.grid('walnut',1,3,(u,v)=>{const z=lerp(F.za,F.bed,v);return[lerp(-1,1,u)*fpkW(z),y,z]},'#ffffff');
  for(const s of [-1,1]){/* the sides go up through the ceiling and the ceiling out through the sides: they were cut to the same line, each in its own steps, and the sky showed in the corners (Rick, Dec 28) */for(const [a,b,n] of [[F.za,-5.1,8],[-5.1,F.zb,10]])K.grid('plast',n,1,(u,v)=>{const z=lerp(a,b,u);return[s*fpkW(z),lerp(y,fpkH(z)+.06,v),z]},I);K.grid('walnut',14,1,(u,v)=>{const z=lerp(F.bed,F.zb,u);return[s*(fpkW(z)-.008),lerp(F.top,F.top+.34,v),z]},wood);K.tube('brass',[s*(fpkW(F.bed-.3)-.03),F.top+.36,F.bed-.3],[s*(fpkW(-7.2)-.03),F.top+.36,-7.2],.009,'#c9a45a')}
  const top=(za,zb,a,b,n=6)=>K.grid('ceil',1,n,(u,v)=>{const z=lerp(za,zb,v),w=fpkW(z)+.07;return[lerp(a<-9?-w:a,b>9?w:b,u),fpkH(z),z]},'#efeee8'),hz0=F.hz+.25,hz1=F.hz-.25,[s0,s1,sx]=FPS;top(F.za+.02,s0,-99,99,2);top(s0,s1,-99,-sx,4);top(s0,s1,sx,99,4);top(s1,-5.1,-99,99,2);top(-5.1,hz0,-99,99,6);
  // the window over the pillows, behind the dark band across the front of the house: from the bed you look up into the weather
  {const Q=(x,z)=>[x,fpkH(z)+.02,z],P=[Q(-sx,s0),Q(sx,s0),Q(sx,s1),Q(-sx,s1)];abQuad(K,'pane',...P,'#1c2a30');for(const [a,b] of [[P[0],P[1]],[P[1],P[2]],[P[2],P[3]],[P[3],P[0]]]){const a1=a.slice(),b1=b.slice();a1[1]-=.026;b1[1]-=.026;K.tube('walnut',a1,b1,.026,'#cbb496')}K.tube('walnut',[0,P[0][1]-.02,s0],[0,P[2][1]-.02,s1],.014,'#cbb496')}
  top(hz0,hz1,-99,-.27,1);top(hz0,hz1,.27,99,1);top(hz1,F.zb,-99,99,1);
  K.grid('plast',1,1,(u,v)=>[lerp(-1,1,u)*fpkW(F.zb),lerp(F.top,fpkH(F.zb),v),F.zb],I);
  for(const z of [-5.1]){K.box('walnut',fpkW(z)*2,.018,.03,0,fpkH(z)-.009,z,'#cbb496')}
  // the hatch from below: daylight in a wooden frame, two steps on the stem to reach it
  {const yh=fpkH(F.hz);for(const s of [-1,1])K.box('plast',.03,.07,.54,s*.275,yh+.03,F.hz,'#ffffff',0,.19);for(const z of [hz0,hz1])K.box('plast',.58,.07,.03,0,fpkH(z)+.03,z,'#ffffff');for(const s of [-1,1])K.tube('steel',[s*.20,yh+.02,hz1+.03],[s*.20,yh-.16,hz1+.10],.008,ABCO.alu);for(let i=0;i<2;i++)K.box('steel',.26,.016,.10,0,F.top+.30+i*.30,F.zb+.09+i*.02,ABCO.alu)}
  // the bed: a base that follows the bow, a mattress, pillows aft, a blanket turned back
  K.grid('walnut',1,1,(u,v)=>[lerp(-1,1,u)*fpkW(F.bed),lerp(y,F.top-.13,v),F.bed],wood);K.grid('clothp',1,1,(u,v)=>[lerp(-1,1,u)*(fpkW(F.bed)+.01),lerp(F.top-.13,F.top,v),F.bed-.004],'#e9e4d8');K.grid('clothp',2,14,(u,v)=>{const z=lerp(F.bed-.004,F.zb,v);return[lerp(-1,1,u)*(fpkW(z)+.01),F.top,z]},'#e9e4d8');
  K.grid('clothp',2,10,(u,v)=>{const z=lerp(-5.55,F.zb+.05,v);return[lerp(-1,1,u)*(fpkW(z)+.004),F.top+.022+.012*Math.sin(u*Math.PI),z]},'#7fa3c4');K.grid('clothp',2,1,(u,v)=>{const z=lerp(-5.33,-5.55,v);return[lerp(-1,1,u)*(fpkW(z)+.004),F.top+.030,z]},'#f1ece0');
  for(const s of [-1,1])K.cush('clothp',.50,.12,.32,s*.36,F.top+.07,F.bed-.30,'#ffffff',s*.10,0,.05);
  K.box('walnut',.56,.20,.26,.05,y+.10,F.bed+.14,'#ffffff');
  // a shelf with a lamp on either side, and one lamp overhead
  for(const s of [-1,1]){const z=-4.75,x=s*(fpkW(z)-.10);K.box('walnut',.18,.02,.40,x,F.top+.36,z,'#ffffff');K.cyl('brass',.030,.040,.05,x,F.top+.395,z,'#c9a45a',14);K.cyl('glow',.045,.062,.10,x,F.top+.47,z,'#ffdca8',16)}
  abLight(K,0,fpkH(-5.45)-.01,-5.45);
  const g=new THREE.Group();K.build(g,(x,yy)=>.64+.30*clamp((yy-y)/1.3,0,1));
  // the glass of the closed lid, seen from below: a piece of its own, because with the lid up there is sky in its place
  {const o=new THREE.Mesh(new THREE.PlaneGeometry(.56,.52).rotateX(Math.PI/2).applyMatrix4(at4(0,fpkH(F.hz)+.040,F.hz,.19,0,0)),FPK.pm??=new THREE.MeshBasicMaterial({color:'#cfe4ef',fog:false}));o.name='fpkpane';g.add(o)}
  g.traverse(o=>{if(o.isMesh)o.geometry.userData.keep=1});return[...L,...g.children]}}
// ── walking in ── down the last of the stairs, through the passage, as far as the foot of the bed
{const f0=freFloor;freFloor=(x,z,y)=>{if(CB.on&&CB.k==='yacht'&&z<-2.56&&z>FPK.bed+.20&&(z>FPK.za?x>-.24&&x<.41:Math.abs(x)<.74)){const h=CBR.yacht.d-.15*clamp((-2.68-z)/.62,0,1);if(Math.abs(y-h)<.4)return h}return f0(x,z,y)}}
{const s0=cbSit;cbSit=u=>{s0(u);if(u.fp){FRE.yaw=0;FRE.pit=.92}}}
// under the foredeck nobody stands upright: the eye comes down as you step in, the way it dips at the cabin door
const fpkStoop=()=>{if(!CB.on||CB.k!=='yacht'||CB.sit)return 0;const t=clamp((-3.15-FRE.z)/.5,0,1);return .50*t*t*(3-2*t)};
{const d0=cbDip;cbDip=()=>Math.max(d0(),fpkStoop())}
// ── the hatch on the foredeck ── a lid of its own over the one in the picture, hinged at the bow end
// where the hatch is on each boat that has a berth below: x, z of its middle, then where you stand when you have climbed out and which way you face. The yacht's own lid lies on the hatch in her picture; the other three get theirs on the foredeck over the bunk (Rick, Dec 27: not only the sport fisher; Dec 29: not the cabin boat, she has no bunk any more)
const FPH={yacht:{x:0,z:-7.15,y:1.635,out:[.02,-6.2,0]},express:{x:0,z:-4.8,out:[0,-3.75,0]},sport:{x:0,z:-3.25,out:[.45,-4.3,Math.PI]}},fpkH0=()=>W3.bk===G.boat&&FPH[G.boat]||null;
const fpkDeck=(x,z,k=G.boat)=>{const d=BOATS[k].deck;for(let t=k==='yacht'?1:.25;t<2.3;t+=.15){const f=freFloor(x,z,d+t);if(f!=null)return f}return d+(k==='yacht'?1.4:.8)};
function fpkLid(k){const H=FPH[k];if(!boatG||!H)return;const g=new THREE.Group(),w=std('#f3f2ec',{roughness:.45}),d=std('#0e161b',{roughness:.08,metalness:.5});g.position.set(H.x,BOATS[k].deck+(H.y??.8),H.z-.285);g.rotation.order='YXZ';g.rotation.x=H.tilt||0;const p=new THREE.Group();g.add(p);const m=(q,M,x,yy,z,P=p)=>{const o=new THREE.Mesh(q,M);o.position.set(x,yy,z);o.userData.soft=1;P.add(o);return o};
 for(const s of [-1,1])m(new THREE.BoxGeometry(.05,.034,.60),w,s*.295,.017,.285);for(const z of [0,.57])m(new THREE.BoxGeometry(.64,.034,.05),w,0,.017,z+.0);m(new THREE.BoxGeometry(.55,.014,.53),d,0,.020,.285);for(const s of [-1,1])m(new THREE.CylinderGeometry(.012,.012,.07,10).rotateZ(Math.PI/2),std('#dfe5e8',{metalness:1,roughness:.2}),s*.2,.02,-.01);
 // where the picture of the boat has no hatch, the dark of the cabin shows under the lid, in a low frame
 if(H.y===undefined){m(new THREE.BoxGeometry(.54,.004,.52),new THREE.MeshBasicMaterial({color:'#05080b'}),0,.004,.285,g);for(const s of [-1,1])m(new THREE.BoxGeometry(.03,.012,.58),w,s*.285,.006,.285,g);for(const z of [0,.57])m(new THREE.BoxGeometry(.60,.012,.03),w,0,.006,z,g)}
 Object.assign(FPK,{lid:p,lg:g,set:H.y!==undefined,a:0,open:0,near:0});boatG.add(g)}
{const bb=buildBoat;buildBoat=k=>{FPK.lid=null;bb(k);if(FPH[k]&&boatG?.children.length)fpkLid(k)}}
// it is one lid for everybody aboard: whoever moved it last is right. hl = [open, how often it has been moved], and the higher count wins, so no two clocks have to agree
function fpkTell(){FPK.hn++;FPK.hl=[FPK.open?1:0,FPK.hn];if(typeof pub==='function'&&M.bt)pub()}
function fpkTurn(){FPK.open=FPK.open?0:1;snd.thud?.(.22,FPK.open?150:95);snd.tone(FPK.open?420:300,.04,'triangle',.05);fpkTell();cbBar()}
// the bed under the hatch: the berth in the bow on the yacht, the bunk on the others
const fpkBed=(k=G.boat)=>CBR[k]?.use.find(u=>k==='yacht'?u.fp:u.k==='bed')||null;
function fpkDown(){if(CB.b||CB.on||!FRE.on||!fpkH0())return;snd.click();CB.b=1;const k=G.boat;cbFade(()=>{CB.b=0;if(!FRE.on||G.boat!==k)return;cbIn();if(k==='yacht')Object.assign(FRE,{x:.05,z:-3.92,y:FPK.y,fy:0,yaw:0});const u=fpkBed(k);if(u)cbSit(u);freUi()})}
function fpkUp(){const H=fpkH0();if(CB.b||!CB.on||!H)return;snd.click();CB.b=1;cbFade(()=>{CB.b=0;if(!FRE.on)return;cbUp(1);cbOut(1);if(!FPK.open){FPK.open=1;fpkTell()}const [x,z,yaw]=H.out;Object.assign(FRE,{x,z,y:fpkDeck(x,z),fy:0,way:0,stuck:0,yaw,pit:-.45});freUi();cbBar()})}
{const t0=cbTick;cbTick=dt=>{t0(dt);if(fpkStoop()>0){if(!CB.dk)CB.dk=1;/* bent that far you would look into your own collar */if(fpkStoop()>.04&&typeof BW!=='undefined'&&BW.me)BW.me.visible=false}const p=FPK.lid,H=fpkH0();if(!p||!H)return;
  /* the deck is only known once you walk on it: the lid is laid on it then, tilted as the deck is */if(!FPK.set&&FRE.on&&!CB.on){FPK.set=1;const a=fpkDeck(H.x,H.z-.26),b=fpkDeck(H.x,H.z+.26);FPK.lg.position.y=a+.008;FPK.lg.rotation.x=Math.atan2(a-b,.52)}
  const n=FRE.on&&!CB.on&&!CB.sit&&!FRE.self&&Math.hypot(FRE.x-H.x,FRE.z-H.z)<1.3&&(G.boat!=='yacht'||FRE.y>BOATS.yacht.deck+1)?1:0;if(n!==FPK.near){FPK.near=n;cbBar()}}
 const b0=cbBar;cbBar=()=>{b0();/* put the rod away and take it up again beside the hatch: the button has to come back */if(!FRE.on)FPK.near=0;const b=$('cbb');if(!b||!fpkH0())return;const add=(t,f,on)=>{const q=el('button',on?'on':'',t);q.onclick=f;b.append(q);b.hidden=false};if(FPK.near&&!CB.on&&FRE.on){if(FPK.open){add(tr('Climb down','下去'),fpkDown,1);add(tr('Close the hatch','关闭'),fpkTurn)}else add(tr('Open the hatch','打开天窗'),fpkTurn,1)}else if(CB.on&&CB.sit&&CB.sit.u===fpkBed(CB.k))add(tr('Out by the hatch','从天窗出去'),fpkUp)}}
// the lid swings whether you walk about or stand at the rail, and for a friend's hand as for your own
{const d0=draw3;draw3=dt=>{d0(dt);const p=FPK.lid;if(!p)return;FPK.a=lerp(FPK.a,FPK.open,1-Math.exp(-dt*6));const e=FPK.a*FPK.a*(3-2*FPK.a);p.rotation.x=-1.22*e};
 const a0=lvAll;lvAll=()=>{const o=a0();o.hl=G.on&&FPH[G.boat]?FPK.hl:null;return o};
 const n0=netNews;netNews=()=>{n0();if(!G.on||!FPH[G.boat])return;for(const p of lvMates()){const h=pz(p).hl;if(!Array.isArray(h))continue;const n=num(h[1],0,9e9)|0;if(n>FPK.hn){FPK.hn=n;const o=h[0]?1:0;if(o!==FPK.open){FPK.open=o;snd.thud?.(.16,o?150:95);cbBar()}}}}}
// lying on the berth, head aft: friends get told where the feet are and which way the body lies (the rule for the other beds would lay you in the passage)
{const p0=lvPos;lvPos=()=>{const r=p0(),u=CB.sit?.u;if(r&&u?.fp&&FRE.on){const [x,z,,h]=u.s;return[2,lvR(x),lvR(CBR.yacht.d+h+.10),lvR(z-1.66),0,14]}return r}}
// ── sky through the open hatch ── while you are below, the deck's own picture of the hatch (glass and the plate under it) is cut out of the hull, so with the lid up you look at the sky and at the lid standing against it
{const c0=cbCut;cbCut=on=>{c0(on);if(!on||CB.k!=='yacht')return;const B=[-.31,.31,2.36,2.62,FPK.hz-.30,FPK.hz+.30];FPK.gc??={};for(const m of boatG.children){if(!m.isMesh||m===CB.g||m.isInstancedMesh||m.parent!==boatG)continue;const q=m.geometry;let n=FPK.gc[q.uuid];if(n===undefined){const P=q.attributes.position,I=q.index,N=I?I.count:P.count,J=[];for(let i=0;i<N;i+=3){const a=[0,1,2].map(j=>I?I.getX(i+j):i+j);/* a piece goes when it lies flat at the height of the deck and reaches over the opening: from below only the opening shows, the rest is behind the lining */let x0=9,x1=-9,y0=9,y1=-9,z0=9,z1=-9;for(const v of a){const x=P.getX(v),y=P.getY(v),z=P.getZ(v);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z)}if(y0>B[2]&&y1<B[3]&&x1>B[0]&&x0<B[1]&&z1>B[4]&&z0<B[5])continue;J.push(...a)}if(J.length===N)n=null;else{n=new THREE.BufferGeometry();for(const t in q.attributes)n.setAttribute(t,q.attributes[t]);n.setIndex(J);n.userData={keep:1}}FPK.gc[q.uuid]=n}if(n){if(!CB.cut.some(c=>c[0]===m))CB.cut.push([m,q]);m.geometry=n}}}
 // the deck of the old model dips lower than the ceiling just ahead of the bed. Whoever stood there had it across the room at the height of the eyes, so that stretch is cut out while you are below (Rick, Dec 27)
 const c1=cbCut,gd={};cbCut=on=>{c1(on);if(!on||CB.k!=='yacht')return;for(const m of boatG.children){if(!m.isMesh||m===CB.g||m.isInstancedMesh||!m.geometry.attributes.position)continue;const q=m.geometry,n=gd[q.uuid]??=cdClip(cdClip(q,[-1.24,.70,-6.70,1.24,2.31,-3.60]),[-FPS[2]-.08,2.0,-5.4,FPS[2]+.08,3.32,-3.5]);if(n===q)continue;if(!CB.cut.some(c=>c[0]===m))CB.cut.push([m,q]);m.geometry=n}}
 const t1=cbTick,cd=new THREE.Color('#cfe4ef'),cn=new THREE.Color('#0d1824');cbTick=dt=>{t1(dt);if(!CB.on)return;FPK.pm?.color.copy(cd).lerp(cn,clamp(U.uNight.value,0,1));if(CB.k!=='yacht')return;if(FPK.pg!==CB.g){FPK.pg=CB.g;FPK.pn=[];boatG.traverse(o=>{if(o.name==='fpkpane')FPK.pn.push(o)})}for(const p of FPK.pn)p.visible=FPK.a<.35}}
