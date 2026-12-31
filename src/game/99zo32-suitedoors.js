// ───────── The glass doors between bedroom and living room ───────── (Rick, Dec 30: "you walk through the doors, and make them open and shut")
// Two leaves on hinges at the bedroom side of the wall, they swing into the bedroom. SDR.k: 0 shut, 1 open. MRGM bd says how they stand in this room (0 open, 1 shut), so friends in it see the same. While they move, whoever stands in the way is led aside; what you bump into (SDR.b) comes back when they stand still
const SDR={k:1,to:1,L:null,b:[0,1,2].map(()=>[99,99,99,99])},SDX=-.712,SDZ=[50.336,52.064];
const sdWant=()=>num(MRGM.of().bd,0,1)|0?0:1;
function sdPose(){const e=smooth3(0,1,SDR.k);SDR.L?.forEach((G,i)=>{const s=i?1:-1;G.rotation.y=s*Math.PI/2+s*e*(Math.PI/2+.06)})}
function sdBuild(g,Y){const cr='#fbf9f3',W=.884,X=.420;SDR.L=[-1,1].map((s,i)=>{const G=new THREE.Group(),p=[],D=mrKit(p);for(const [w,h,x,y] of [[W,.10,X,2.215],[W,.16,X,.088],[.08,2.257,X-W/2+.04,1.1365],[.08,2.257,X+W/2-.04,1.1365],[W-.16,.04,X,1.13]])D.bx(w,h,.045,cr,x,y,0);
  // a handle on both faces, three hinges
  for(const e of [-1,1]){D.cy(.012,.012,.22,mrGold,X+W/2-.05,1.05,e*.058,10);for(const y of [.97,1.13])D.cy(.008,.008,.04,mrGold,X+W/2-.05,y,e*.040,8,Math.PI/2)}for(const y of [.30,1.13,1.98])D.cy(.013,.013,.11,mrGold,-.018,y,s*.024,10);
  mrMesh(G,p,MR.m0);const q=mrPlane(G,W-.15,2.0,MR.fr??=new THREE.MeshStandardMaterial({color:'#eef4f5',transparent:true,opacity:.62,roughness:.55,side:THREE.DoubleSide}),X,1.165,0);q.castShadow=false;G.position.set(SDX,Y+.004,SDZ[i]);g.add(G);return G});sdPose()}
// where the leaves pass, with room for your shoulders: into the bedroom, and the opening itself
const sdIn=(x,z)=>x>-1.90&&x<-.34&&z>50.05&&z<52.35;
function sdBox(on){const B=on?SDR.k>.5?[[-1.60,-.69,50.24,50.36],[-1.60,-.69,52.04,52.16]]:[[-.76,-.66,50.3,52.1]]:[],hit=B.some(([a,b,c,d])=>Math.hypot(MR.x-clamp(MR.x,a,b),MR.z-clamp(MR.z,c,d))<MRr-.02);SDR.b.forEach((q,i)=>{const v=!hit&&B[i]||[99,99,99,99];v.forEach((n,j)=>q[j]=n)});return hit}
function sdTick(dt){if(!SDR.L||mrK()!==2)return;const w=sdWant();if(w!==SDR.to){SDR.to=w;snd.thud(.10,w?240:200);snd.hiss(.7,w?380:460,.05,1.6,w?560:300);MR.near='-'}
 const mv=SDR.k!==SDR.to;if(mv){const o=SDR.k;SDR.k=SDR.to?Math.min(1,o+dt*1.25):Math.max(0,o-dt*1.25);sdPose();if(R3)R3.shadowMap.needsUpdate=true;if(SDR.k===SDR.to)snd.thud(SDR.to?.08:.22,SDR.to?190:130)}
 // somebody in the opening goes to the nearer room
 if((mv||sdBox(!mv))&&!MR.act&&sdIn(MR.x,MR.z)){const d=MR.x<-.71?-1:1,st=2.4*dt;MR.x=d<0?Math.max(-1.92,MR.x-st):Math.min(-.32,MR.x+st)}if(mv)sdBox(0)}
function sdTurn(){const v=sdWant();MRGM.set('bd',v);MR.near='-'}
{MRC[2].push(...SDR.b);const q=mrSuite;mrSuite=g=>{q(g);sdBuild(g,MRD.UY)};
 const t=PLAY.mdr.tick;PLAY.mdr.tick=function(...a){t.apply(this,a);if(MR.on===1)sdTick(Math.min(a[0]||0,.1))};
 // you come in and they stand already as they stand
 const s=mrShow;mrShow=()=>{s();SDR.k=SDR.to=sdWant();sdPose();sdBox(1)};const f=mrFree;mrFree=()=>{SDR.L=null;sdBox(0);f()};
 const p=mrSpots;mrSpots=()=>{const L=p();if(mrK()!==2)return L;const o=SDR.to,b=side=>[o?tr('Close the doors','关门'):tr('Open the doors','开门'),Object.assign(()=>sdTurn(),{at:o?[-1.52,MR.z<51.2?50.36:52.04,1.10]:[-.70,51.2,1.10]}),{alt:1}];L.push({x:.20,z:51.2,r:.98,b:[b()]},{x:-1.55,z:51.2,r:.98,b:[b()]});return L}}
