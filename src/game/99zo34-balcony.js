// ───────── The balcony door and the curtains ───────── (Rick, Dec 31: "the balcony has to open and shut, and the curtains too")
// The right leaf of the French door slides over the fixed one. The curtains are one pair in the living room (bit 1 of cu) and one in the bedroom of the suite (bit 2). MRGM bc says how the door stands (0 open, 1 shut) and cu which pairs are drawn, so friends in the room see the same. The rooms are built once and kept, so BCN.L holds a set for each of them
const BCN={L:[],d:1,c:[0,0],b:[99,99,99,99]};
const bcHas=()=>{const k=mrK();return k===2||k===3&&(RMR.t===3||RMR.t===5)},bcDoor=()=>num(MRGM.of().bc,0,1)|0?0:1,bcCur=i=>(num(MRGM.of().cu,0,3)|0)>>i&1;
function bcPose(){const e=smooth3(0,1,BCN.d);for(const q of BCN.L){if(q.leaf)q.leaf.position.x=1.50*(1-e);for(const [m,x,s,w,i] of q.dr){const v=lerp(.28,1,smooth3(0,1,BCN.c[i]));m.scale.x=v;m.position.x=x+s*w*v/2}}}
function bcBuild(g,Y,door,bed,cr='#fbf9f3'){const q={dr:[]};BCN.L.push(q);
 if(door){const G=q.leaf=new THREE.Group(),P=[],K=mrKit(P),x=1.99,w=1.62,z=46.02;for(const y of [.05,2.40])K.bx(w,.10,.05,cr,x,Y+y,z);for(const s of [-1,1])K.bx(.08,2.45,.05,cr,x+s*(w/2-.04),Y+1.225,z);K.bx(w,.03,.03,cr,x,Y+.833,z);
  // a long handle on both faces
  for(const s of [-1,1]){K.cy(.011,.011,.34,mrGold,x+w/2-.04,Y+1.08,z+s*.062,10);for(const y of [.94,1.22])K.cy(.008,.008,.04,mrGold,x+w/2-.04,Y+y,z+s*.044,8,Math.PI/2)}
  mrMesh(G,P,MR.m0);const p=mrPlane(G,w-.1,2.30,mrGlass(),x,Y+1.225,z);p.receiveShadow=p.castShadow=false;g.add(G)}
 for(const [x,s,w,i] of [[.51,1,2.22,0],[4.89,-1,2.22,0],...(bed?[[-5.11,1,2.0,1],[-1.17,-1,2.0,1]]:[])]){const m=new THREE.Mesh(mrDrape(w,2.62,8,.040),MR.dr);m.position.set(x,Y+1.33,46.385);m.castShadow=m.receiveShadow=true;g.add(m);q.dr.push([m,x,s,w,i])}
 bcPose()}
const bcBox=()=>[1.0,4.4,45.99,46.15].forEach((v,i)=>BCN.b[i]=bcHas()&&BCN.d<.35?v:99);
function bcTick(dt){if(MR.fl<10||!BCN.L.length)return;let mv=0;const go=(v,to,s)=>v===to?v:(mv=1,to>v?Math.min(to,v+dt*s):Math.max(to,v-dt*s)),d=bcDoor();
 if(d!==BCN.to&&bcHas()){snd.hiss(.62,d?520:440,.07,.9,d?380:560);BCN.to=d;MR.near='-'}const o=BCN.d;BCN.d=go(o,d,1.5);if(o!==BCN.d&&BCN.d===d&&bcHas())snd.thud(d?.08:.16,d?200:150);
 for(const i of [0,1]){const c=bcCur(i);if(c!==BCN['t'+i]){BCN['t'+i]=c;snd.hiss(.32,c?1500:2100,.09,.7,c?900:2700);MR.near='-'}BCN.c[i]=go(BCN.c[i],c,.95)}
 if(mv){bcPose();bcBox();if(R3)R3.shadowMap.needsUpdate=true}}
{MRC[2].push(BCN.b);const q=mrSuite;mrSuite=g=>{q(g);bcBuild(g,MRD.UY,1,1)};const b=rmBuild;rmBuild=t=>{const g=b(t);bcBuild(g,MRD.UY,t===3,0);return g};
 const r=rmShow;rmShow=k=>{r(k);if(k===3)MRC[3].push(BCN.b)};
 const t=PLAY.mdr.tick;PLAY.mdr.tick=function(...a){t.apply(this,a);if(MR.on===1)bcTick(Math.min(a[0]||0,.1))};
 // you come in and all of it stands already as it stands
 const s=mrShow;mrShow=()=>{s();BCN.d=BCN.to=bcDoor();for(const i of [0,1])BCN.c[i]=BCN['t'+i]=bcCur(i);bcPose();bcBox()};const f=mrFree;mrFree=()=>{BCN.L=[];f()};
 const p=mrSpots;mrSpots=()=>{const L=p(),k=mrK();if(k!==2&&k!==3)return L;const cu=(i,at)=>[bcCur(i)?tr('Open the curtains','拉开窗帘'):tr('Draw the curtains','拉上窗帘'),Object.assign(()=>{MRGM.set('cu',(num(MRGM.of().cu,0,3)|0)^(1<<i));MR.near='-'},{at}),{alt:1}],
   dr=()=>[bcDoor()?tr('Shut the balcony','关阳台门'):tr('Open the balcony','开阳台门'),Object.assign(()=>{MRGM.set('bc',bcDoor());MR.near='-'},{at:bcDoor()?[2.76,46.05,1.12]:[4.26,46.05,1.12]}),{alt:1}];
  if(bcHas()){L.push({x:3.5,z:46.95,r:1.05,b:[dr(),cu(0,[4.72,46.36,1.45])]},{x:3.5,z:45.45,r:.80,b:[dr()]})}else L.push({x:2.9,z:47.0,r:1.05,b:[cu(0,[4.62,46.36,1.45])]});
  if(k===2)L.push({x:-3.6,z:47.2,r:1.10,b:[cu(1,[-4.80,46.36,1.45])]});return L}}
