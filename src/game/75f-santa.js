// ───────── Holiday uniform for the yacht's crew ───────── worn over the same anglers: red velvet, white fur, a hood and a white belt. Women get the dress, men the coat
const SANTA={red:'#b5121b',fur:'#f7f3ec'};
const santaM=k=>PPL.m['sn'+k]||(PPL.m['sn'+k]=Object.assign(new THREE.MeshStandardMaterial({red:{color:SANTA.red,roughness:.74,envMapIntensity:.55,side:THREE.DoubleSide},fur:{color:SANTA.fur,roughness:1,envMapIntensity:.85},belt:{color:'#f4f1ea',roughness:.35,envMapIntensity:.9},gold:{color:'#e0b550',metalness:.9,roughness:.25,envMapIntensity:1.3}}[k]),{userData:{keep:1}}));
// fur is a tube with a ruffled surface
function furGeo(pts,r,closed,n=56,flat=1){const c=new THREE.CatmullRomCurve3(pts,closed),g=new THREE.TubeGeometry(c,n,r,9,closed),p=g.attributes.position,N=g.attributes.normal,R=seeded(41),ring=10;for(let i=0;i<p.count;i++){const a=i%ring,b=i/ring|0;if(a===ring-1||closed&&b===n)continue;const k=(R()-.38)*r*.5;p.setXYZ(i,p.getX(i)+N.getX(i)*k,p.getY(i)+N.getY(i)*k,p.getZ(i)+N.getZ(i)*k)}
 for(let b=0;b<=n;b++){const s=(closed&&b===n?0:b)*ring,d=b*ring;for(let a=0;a<ring;a++){const q=s+(a===ring-1?0:a);p.setXYZ(d+a,p.getX(q),p.getY(q),p.getZ(q))}}g.computeVertexNormals();return g}
const santaG={};
// every piece is drawn where it sits on the standing body, then hung on the bone that carries it
function santaParts(x){if(santaG[x])return santaG[x];const f=x==='f',J=PPL.J0[x],L=[],put=(bone,mat,g)=>{const j=J[PPL.ix[bone]];g.translate(-j.x,-j.y,-j.z);g.userData.keep=1;L.push([bone,mat,g])},oval=(y,rx,rz,cz,n=28)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return V3(Math.cos(a)*rx,y,cz+Math.sin(a)*rz)});
 // skirt: pleats that open toward the hem
 const S=f?{y0:1.045,y1:.585,a:[.150,.122],b:[.330,.300],cz:.022,pl:.020}:{y0:1.02,y1:.76,a:[.186,.148],b:[.232,.196],cz:-.014,pl:.006},N=112,M=12,P=[],I=[];
 for(let j=0;j<=M;j++){const t=j/M,q=Math.pow(t,f?.72:.8);for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,w=Math.sin(a*14)*S.pl*t;P.push(Math.cos(a)*(lerp(S.a[0],S.b[0],q)+w),lerp(S.y0,S.y1,t),S.cz+Math.sin(a)*(lerp(S.a[1],S.b[1],q)+w))}}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1)}const sk=new THREE.BufferGeometry();sk.setAttribute('position',new THREE.Float32BufferAttribute(P,3));sk.setIndex(I);sk.computeVertexNormals();put('Pelvis','red',sk);
 for(const k of [0,.032])put('Pelvis','fur',furGeo(oval(S.y1+k,S.b[0]+.004,S.b[1]+.004,S.cz),.026,true,90));
 // belt and ring buckle
 {const y=f?1.05:1.03,a=S.a[0]+.012,b=S.a[1]+.012,g=new THREE.CylinderGeometry(1,1,.052,44,1,true).scale(a,1,b).translate(0,y,S.cz);put('Spine','belt',g);const g2=new THREE.CylinderGeometry(1,1,.052,44,1,true).scale(a-.012,1,b-.012);g2.dispose();put('Spine','gold',new THREE.TorusGeometry(.036,.007,8,26).translate(0,y,S.cz-b-.006))}
 // collar, bow and bell
 if(f){put('Spine2','fur',furGeo([V3(-.105,1.425,.025),V3(-.085,1.37,-.045),V3(-.045,1.31,-.078),V3(0,1.26,-.086)],.022,false,26));put('Spine2','fur',furGeo([V3(.105,1.425,.025),V3(.085,1.37,-.045),V3(.045,1.31,-.078),V3(0,1.26,-.086)],.022,false,26));for(const s of [-1,1])put('Spine2','red',new THREE.ConeGeometry(.026,.06,10).rotateZ(s*Math.PI/2).translate(s*.030,1.255,-.108));put('Spine2','gold',new THREE.SphereGeometry(.013,12,10).translate(0,1.250,-.116))}
 else{put('Spine2','fur',furGeo([V3(0,1.47,-.105),V3(0,1.36,-.142),V3(0,1.25,-.156),V3(0,1.16,-.156)],.024,false,30));put('Spine','fur',furGeo([V3(0,1.17,-.156),V3(0,1.10,-.156),V3(0,1.05,-.158)],.022,false,14))}
 // cuffs
 for(const s of 'LR'){const a=J[PPL.ix[s+' Forearm']],b=J[PPL.ix[s+' Hand']],d=b.clone().sub(a).normalize(),q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d);for(const k of [-.045,-.012]){const c=b.clone().addScaledVector(d,k),r=f?.043:.046,O=Array.from({length:16},(_,i)=>V3(Math.cos(i/8*Math.PI)*r,0,Math.sin(i/8*Math.PI)*r).applyQuaternion(q).add(c));put(s+' Forearm','fur',furGeo(O,.021,true,32))}}
 // hood: a deep shell open at the face, with a fur edge
 {const H=f?{c:[0,1.605,.085],r:[.150,.178,.172],t:1.80}:{c:[0,1.672,-.006],r:[.134,.176,.158],t:1.78},g=new THREE.SphereGeometry(1,34,20,0,Math.PI*2,0,H.t).rotateX(Math.PI/2).scale(...H.r),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i);if(z>0&&y>0)p.setXYZ(i,p.getX(i),y+z*.10,z+Math.max(0,y)*.22);if(y<-.06){const k=clamp((-.06-y)/.12,0,1);p.setX(i,p.getX(i)*(1+.10*k))}}g.computeVertexNormals();g.translate(...H.c);put('Head','red',g);const zr=H.c[2]+Math.cos(H.t)*H.r[2],k=Math.sin(H.t);put('Head','fur',furGeo(Array.from({length:30},(_,i)=>{const a=i/15*Math.PI,y=Math.sin(a);return V3(Math.cos(a)*H.r[0]*k*(1+.08*Math.max(0,-y)),H.c[1]+y*H.r[1]*k,zr-.004)}),.024,true,84))}
 return santaG[x]=L}
// what the wearer has on underneath: a long red top, no cap, no pliers
const santaLook=(face,o={})=>{const f=FACES11[face][0]==='f';return{skin:[1,1,2,1,4,0,1,1,0,2,1,1,3,1,1,0][face],hat:4,hatc:9,hair:0,hairc:0,eyes:1,beard:0,buff:0,buffc:0,face,bot:f?0:1,boot:0,hcol:0,build:0,tall:0,print:0,mood:0,shirt:1,pants:6,top:0,...o}};
function santaOn(g){const r=g.userData.rig;if(!r)return g;const x=r.x,hide=new Set(),tops=new Set();for(const k in PPL.m){if(/^p(logoT|chestT)|^(sheath|pliers|o_)/.test(k))hide.add(PPL.m[k])}
 g.traverse(o=>{if(o.isSkinnedMesh&&hide.has(o.material))o.visible=false});for(const [b,m,q] of santaParts(x)){const s=new THREE.Mesh(q,santaM(m));s.userData.keep=1;s.castShadow=s.receiveShadow=true;r.b[r.i(b)].add(s)}
 const top=PPL.g[(x==='f'?'f_hoodie':'m_hoodie')+'|0'],pan=PPL.g[x+'_pants|0'];g.traverse(o=>{if(o.isSkinnedMesh&&(o.geometry===top||o.geometry===pan))o.material=santaM('red')});return g}
const santa=(face,pose='stand',o)=>santaOn(person(santaLook(face,o),pose,{small:1}));
