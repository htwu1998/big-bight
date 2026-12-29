// ───────── The rods you brought stand in the holders ───────── along the bridge rail and on the hard top, one tube for each rod aboard, except the one in your hands (Rick, Dec 28). Friends' rods stand there too
// where the tubes of each boat are, measured on the models: [x's], bottom, top, z in the middle, how far the tube leans aft
const RUT={yacht:[[[-.8,-.42,-.03,.35,.73,1.12,1.5],4.01,4.33,2.70,.26],[[-1.15,1.15,-.86,.86,-.58,.58,-.29,.29,0],5.45,5.73,2.38,.26]],
 sport:[[[-.9,.9,-.67,.67,-.45,.45,-.22,.22,0],2.89,3.17,1.38,.26]],express:[[[-1,1,-.75,.75,-.5,.5,-.25,.25,0],3.15,3.43,1.65,.26]],
 cabin:[[[-.72,.72,-.48,.48,-.24,.24,0],2.87,3.15,1.15,.26]],skiff:[[[-.44,.44,-.22,.22,0],2.67,2.94,2.64,.26]],kayak:[[[-.23,.23],.39,.80,.83,.26]]};
// the reel each rod is sold with, unless one of your rigs says otherwise
const RUR={ul:'s3',mb:'bc',lb:'sd',js:'tor',rr:'l1',su:'intl',lb2:'avet',js2:'tn',rr2:'maka',xb:'conq',fx:'s3',dd:'e1'};
const RUP={b:null,sg:'',G:new Map(),L:[],t:0};
const ruMine=()=>{const h=RIG().rod;return rdAb().slice(0,rdN()).filter(k=>k!==h)};
// everybody's rods, the captain's first and then in the order people came aboard, so all of you see the same rod in the same tube
function ruAll(){if(!M.bt)return ruMine();const K=Object.keys(RODS);return aboard().flatMap(p=>p.sameTab?ruMine():Array.isArray(pz(p).rd)?pz(p).rd.slice(0,20).map(i=>K[i]).filter(Boolean):[])}
// The reel in your hands is made to be looked at from a hand's breadth: 40,000 triangles a rod, and there may be nine in a row. Up there every point goes to the nearest corner of a fine grid, and what falls flat is dropped
function ruThin(g){const P=g.attributes.position,C=g.attributes.color,id=new Map(),p=[],c=[],I=[],q=[0,0,0];for(let i=0;i<P.count;i+=3){for(let j=0;j<3;j++){const x=P.getX(i+j),y=P.getY(i+j),z=P.getZ(i+j),h=z>-.42?.0085:.0013,k=Math.round(x/h)+','+Math.round(y/h)+','+Math.round(z/(z>-.42?h:.008))+','+(C.getX(i+j)*9|0)+(C.getY(i+j)*9|0)+(C.getZ(i+j)*9|0);let n=id.get(k);if(n===undefined){n=p.length/3;id.set(k,n);p.push(x,y,z);c.push(C.getX(i+j),C.getY(i+j),C.getZ(i+j))}q[j]=n}if(q[0]!==q[1]&&q[1]!==q[2]&&q[0]!==q[2])I.push(...q)}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));o.setIndex(I);o.computeVertexNormals();g.dispose();return o}
// one rod with its reel in a single piece, made once for each kind
function ruGeo(k){const rg=Object.values(S.rig||{}).find(r=>r?.rod===k),rl=REELS[rg?.reel]?rg.reel:RUR[k]||'sd',id=k+rl;if(RUP.G.has(id))return RUP.G.get(id);const o=rhRod({...RIG(),rod:k,reel:rl});if(!o)return null;rhBend(o,.02,0,-1);const g=o.g,w=new THREE.Group();w.add(g);g.position.set(0,0,0);g.rotation.set(0,0,0);let m=bake(w,{tint:1})[0];if(!m)return null;m=new THREE.Mesh(ruThin(m.geometry),m.material);m.geometry.userData.keep=1;RUP.G.set(id,m);return m}
function ruSet(){const T=RUT[G.boat];for(const m of RUP.L)m.removeFromParent();RUP.L=[];RUP.b=boatG;if(!T||!boatG||!POV.ok)return;const A=ruAll();let i=0;for(const [xs,y0,y1,z,a] of T)for(const x of xs){const k=A[i];if(!k)return;i++;const q=ruGeo(k);if(!q)continue;const m=new THREE.Mesh(q.geometry,q.material),d=(y1-y0)/2+.19;m.position.set(x,(y0+y1)/2+d*Math.cos(a),z+d*Math.sin(a));m.rotation.set(Math.PI/2+a,0,0);m.castShadow=true;m.userData.soft=m.userData.keep=1;boatG.add(m);RUP.L.push(m)}}
const ruSig=()=>G.boat+ruAll().join();
{const b0=buildBoat;buildBoat=(...a)=>{const r=b0(...a);try{RUP.sg=ruSig();ruSet()}catch(e){console.warn('rods in the holders',e)}return r}}
// you take another rod in your hands, a friend comes aboard: the rack follows
setInterval(()=>{try{if(!G.on||!boatG||!RUT[G.boat]||!POV.ok||document.hidden)return;const s=ruSig();if(s!==RUP.sg||RUP.b!==boatG){RUP.sg=s;ruSet()}}catch(e){}},700);
{const a=lvAll;lvAll=()=>{const K=Object.keys(RODS);return{...a(),rd:M.bt&&G.on?ruMine().map(k=>K.indexOf(k)):null}}}
