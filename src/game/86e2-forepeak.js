// ───────── The berth in the bow ───────── the sport fisher's salon ended in a wall behind its little stairs, and the skylight on the foredeck was only a picture. Now the stairs lead to a berth under the foredeck, and the skylight is its hatch: lift it and drop down onto the bed, or climb out of it from below (Rick, Dec 27)
const FPK={y:.75,za:-3.55,zb:-7.70,bed:-4.22,top:1.22,hz:-7.15,lid:null,a:0,open:0,near:0,hn:0,hl:null};
// half the width of the room at a place along the boat, and the underside of the deck over it
const fpkW=z=>lerp(1.18,.27,Math.pow(clamp((FPK.za-z)/(FPK.za-FPK.zb),0,1),1.15)),fpkH=z=>z>-5.1?lerp(2.86,2.01,clamp((FPK.za-z)/1.55,0,1)):2.01+(-5.1-z)*.19;
CBR.yacht.use.push({k:'bed',x:.05,z:-3.92,s:[0,-4.66,0,FPK.top-CBR.yacht.d],fp:1});
{const p0=cbParts;cbParts=k=>{const L=p0(k);if(k!=='yacht')return L;const K=new PYKit(),F=FPK,y=F.y,I=ABCO.in,H=3.02,wood='#d9c9b4';
  // the passage between the two bulkheads, floor and sides
  K.grid('walnut',1,1,(u,v)=>[lerp(-.33,.50,u),y,lerp(-3.30,F.za-.01,v)],'#ffffff');for(const x of [-.33,.50])K.grid('walnut',1,1,(u,v)=>[x,lerp(y-.1,H,v),lerp(-3.05,F.za,u)],wood);K.grid('ceil',1,1,(u,v)=>[lerp(-.33,.50,u),CBR.yacht.d+1.86,lerp(-3.05,F.za,v)],'#efeee8');
  // floor, sides, the deck overhead with the hatch left open, the end at the stem
  K.grid('walnut',1,3,(u,v)=>{const z=lerp(F.za,F.bed,v);return[lerp(-1,1,u)*fpkW(z),y,z]},'#ffffff');
  for(const s of [-1,1]){K.grid('plast',14,1,(u,v)=>{const z=lerp(F.za,F.zb,u);return[s*fpkW(z),lerp(y,fpkH(z),v),z]},I);K.grid('walnut',14,1,(u,v)=>{const z=lerp(F.bed,F.zb,u);return[s*(fpkW(z)-.008),lerp(F.top,F.top+.34,v),z]},wood);K.tube('brass',[s*(fpkW(F.bed-.3)-.03),F.top+.36,F.bed-.3],[s*(fpkW(-7.2)-.03),F.top+.36,-7.2],.009,'#c9a45a')}
  const top=(za,zb,a,b,n=6)=>K.grid('ceil',1,n,(u,v)=>{const z=lerp(za,zb,v),w=fpkW(z);return[lerp(a<-9?-w:a,b>9?w:b,u),fpkH(z),z]},'#efeee8'),hz0=F.hz+.25,hz1=F.hz-.25;top(F.za,hz0,-99,99,10);top(hz0,hz1,-99,-.27,1);top(hz0,hz1,.27,99,1);top(hz1,F.zb,-99,99,1);
  K.grid('plast',1,1,(u,v)=>[lerp(-1,1,u)*fpkW(F.zb),lerp(F.top,fpkH(F.zb),v),F.zb],I);
  for(let i=1;i<5;i++){const z=lerp(F.za,F.zb,i/5.6);K.box('walnut',fpkW(z)*2,.018,.03,0,fpkH(z)-.009,z,'#cbb496')}
  // the hatch from below: daylight in a wooden frame, two steps on the stem to reach it
  {const yh=fpkH(F.hz);K.put('gloss',new THREE.PlaneGeometry(.56,.52).rotateX(Math.PI/2),'#eaf7fd',at4(0,yh+.040,F.hz,.19,0,0));for(const s of [-1,1])K.box('plast',.03,.07,.54,s*.275,yh+.03,F.hz,'#ffffff',0,.19);for(const z of [hz0,hz1])K.box('plast',.58,.07,.03,0,fpkH(z)+.03,z,'#ffffff');for(const s of [-1,1])K.tube('steel',[s*.20,yh+.02,hz1+.03],[s*.20,yh-.16,hz1+.10],.008,ABCO.alu);for(let i=0;i<2;i++)K.box('steel',.26,.016,.10,0,F.top+.30+i*.30,F.zb+.09+i*.02,ABCO.alu)}
  // the bed: a base that follows the bow, a mattress, pillows aft, a blanket turned back
  K.grid('walnut',1,1,(u,v)=>[lerp(-1,1,u)*fpkW(F.bed),lerp(y,F.top-.13,v),F.bed],wood);K.grid('clothp',1,1,(u,v)=>[lerp(-1,1,u)*(fpkW(F.bed)-.02),lerp(F.top-.13,F.top,v),F.bed-.004],'#e9e4d8');K.grid('clothp',2,14,(u,v)=>{const z=lerp(F.bed-.004,F.zb,v);return[lerp(-1,1,u)*(fpkW(z)-.02),F.top,z]},'#e9e4d8');
  K.grid('clothp',2,10,(u,v)=>{const z=lerp(-5.55,F.zb+.05,v);return[lerp(-1,1,u)*(fpkW(z)-.035),F.top+.022+.012*Math.sin(u*Math.PI),z]},'#36506a');K.grid('clothp',2,1,(u,v)=>{const z=lerp(-5.33,-5.55,v);return[lerp(-1,1,u)*(fpkW(z)-.035),F.top+.030,z]},'#f1ece0');
  for(const s of [-1,1])K.cush('clothp',.50,.12,.32,s*.36,F.top+.07,F.bed-.30,'#ffffff',s*.10,0,.05);
  K.box('walnut',.56,.20,.26,.05,y+.10,F.bed+.14,'#ffffff');
  // a shelf with a lamp on either side, and one lamp overhead
  for(const s of [-1,1]){const z=-4.75,x=s*(fpkW(z)-.10);K.box('walnut',.18,.02,.40,x,F.top+.36,z,'#ffffff');K.cyl('brass',.030,.040,.05,x,F.top+.395,z,'#c9a45a',14);K.cyl('glow',.045,.062,.10,x,F.top+.47,z,'#ffdca8',16)}
  abLight(K,0,fpkH(-4.3)-.01,-4.3);
  const g=new THREE.Group();K.build(g,(x,yy)=>.64+.30*clamp((yy-y)/1.3,0,1));g.traverse(o=>{if(o.isMesh)o.geometry.userData.keep=1});return[...L,...g.children]}}
// ── walking in ── down the last of the stairs, through the passage, as far as the foot of the bed
{const f0=freFloor;freFloor=(x,z,y)=>{if(CB.on&&CB.k==='yacht'&&z<-2.56&&z>FPK.bed+.20&&(z>FPK.za?x>-.24&&x<.41:Math.abs(x)<.74)){const h=CBR.yacht.d-.15*clamp((-2.68-z)/.62,0,1);if(Math.abs(y-h)<.4)return h}return f0(x,z,y)}}
{const s0=cbSit;cbSit=u=>{s0(u);if(u.fp){FRE.yaw=0;FRE.pit=.46}}}
// under the foredeck nobody stands upright: the eye comes down as you step in, the way it dips at the cabin door
const fpkStoop=()=>{if(!CB.on||CB.k!=='yacht'||CB.sit)return 0;const t=clamp((-3.15-FRE.z)/.5,0,1);return .40*t*t*(3-2*t)};
{const d0=cbDip;cbDip=()=>Math.max(d0(),fpkStoop())}
// ── the hatch on the foredeck ── a lid of its own over the one in the picture, hinged at the bow end
function fpkLid(){if(!boatG)return;const g=new THREE.Group(),y=BOATS.yacht.deck+1.635,w=std('#f3f2ec',{roughness:.45}),d=std('#0e161b',{roughness:.08,metalness:.5});g.position.set(0,y,FPK.hz-.285);g.rotation.order='YXZ';const p=new THREE.Group();p.rotation.x=-.19;g.add(p);const m=(q,M,x,yy,z)=>{const o=new THREE.Mesh(q,M);o.position.set(x,yy,z);o.userData.soft=1;p.add(o);return o};
 for(const s of [-1,1])m(new THREE.BoxGeometry(.05,.034,.60),w,s*.295,.017,.285);for(const z of [0,.57])m(new THREE.BoxGeometry(.64,.034,.05),w,0,.017,z+.0);m(new THREE.BoxGeometry(.55,.014,.53),d,0,.020,.285);for(const s of [-1,1])m(new THREE.CylinderGeometry(.012,.012,.07,10).rotateZ(Math.PI/2),std('#dfe5e8',{metalness:1,roughness:.2}),s*.2,.02,-.01);
 FPK.lid=p;FPK.a=0;FPK.open=0;FPK.near=0;boatG.add(g)}
{const bb=buildBoat;buildBoat=k=>{FPK.lid=null;bb(k);if(k==='yacht'&&boatG?.children.length)fpkLid()}}
const fpkDeck=(x,z)=>{const d=BOATS.yacht.deck;for(let t=1;t<2;t+=.15){const f=freFloor(x,z,d+t);if(f!=null)return f}return d+1.4};
// it is one lid for everybody aboard: whoever moved it last is right. hl = [open, how often it has been moved], and the higher count wins, so no two clocks have to agree
function fpkTell(){FPK.hn++;FPK.hl=[FPK.open?1:0,FPK.hn];if(typeof pub==='function'&&M.bt)pub()}
function fpkTurn(){FPK.open=FPK.open?0:1;snd.thud?.(.22,FPK.open?150:95);snd.tone(FPK.open?420:300,.04,'triangle',.05);fpkTell();cbBar()}
function fpkDown(){if(CB.b||CB.on||!FRE.on)return;snd.click();CB.b=1;cbFade(()=>{CB.b=0;if(!FRE.on||G.boat!=='yacht')return;cbIn();Object.assign(FRE,{x:.05,z:-3.92,y:FPK.y,fy:0,yaw:0});cbSit(CBR.yacht.use.find(u=>u.fp));freUi()})}
function fpkUp(){if(CB.b||!CB.on)return;snd.click();CB.b=1;cbFade(()=>{CB.b=0;if(!FRE.on)return;cbUp(1);cbOut(1);if(!FPK.open){FPK.open=1;fpkTell()}Object.assign(FRE,{x:.02,z:FPK.hz+.95,y:fpkDeck(.02,FPK.hz+.95),fy:0,way:0,stuck:0,yaw:0,pit:-.45});freUi();cbBar()})}
{const t0=cbTick;cbTick=dt=>{t0(dt);if(fpkStoop()>0){if(!CB.dk)CB.dk=1;/* bent that far you would look into your own collar */if(fpkStoop()>.04&&typeof BW!=='undefined'&&BW.me)BW.me.visible=false}const p=FPK.lid;if(!p||W3.bk!=='yacht'||G.boat!=='yacht')return;const n=FRE.on&&!CB.on&&!CB.sit&&!FRE.self&&Math.hypot(FRE.x,FRE.z-FPK.hz)<1.3&&FRE.y>BOATS.yacht.deck+1?1:0;if(n!==FPK.near){FPK.near=n;cbBar()}}
 const b0=cbBar;cbBar=()=>{b0();/* put the rod away and take it up again beside the hatch: the button has to come back */if(!FRE.on)FPK.near=0;const b=$('cbb');if(!b||G.boat!=='yacht')return;const add=(t,f,on)=>{const q=el('button',on?'on':'',t);q.onclick=f;b.append(q);b.hidden=false};if(FPK.near&&!CB.on&&FRE.on){if(FPK.open){add(tr('Climb down','下去'),fpkDown,1);add(tr('Close the hatch','关上'),fpkTurn)}else add(tr('Open the hatch','打开天窗'),fpkTurn,1)}else if(CB.on&&CB.sit?.u.fp)add(tr('Out by the hatch','从天窗出去'),fpkUp)}}
// the lid swings whether you walk about or stand at the rail, and for a friend's hand as for your own
{const d0=draw3;draw3=dt=>{d0(dt);const p=FPK.lid;if(!p)return;FPK.a=lerp(FPK.a,FPK.open,1-Math.exp(-dt*6));const e=FPK.a*FPK.a*(3-2*FPK.a);p.rotation.x=-.19-1.18*e};
 const a0=lvAll;lvAll=()=>{const o=a0();o.hl=G.on&&G.boat==='yacht'?FPK.hl:null;return o};
 const n0=netNews;netNews=()=>{n0();if(!G.on||G.boat!=='yacht')return;for(const p of lvMates()){const h=pz(p).hl;if(!Array.isArray(h))continue;const n=num(h[1],0,9e9)|0;if(n>FPK.hn){FPK.hn=n;const o=h[0]?1:0;if(o!==FPK.open){FPK.open=o;snd.thud?.(.16,o?150:95);cbBar()}}}}}
// lying on the berth, head aft: friends get told where the feet are and which way the body lies (the rule for the other beds would lay you in the passage)
{const p0=lvPos;lvPos=()=>{const r=p0(),u=CB.sit?.u;if(r&&u?.fp&&FRE.on){const [x,z,,h]=u.s;return[2,lvR(x),lvR(CBR.yacht.d+h+.10),lvR(z-1.66),0,14]}return r}}
