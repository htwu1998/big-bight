// ───────── What lies round the board, and whose turn it is ───────── (Rick, Dec 29)
// On the rim of the cover, beside every chair in the colour of that chair: spare engines, wagons and ships, or money and coins, with the houses and hotels left over in the corners. Only to look at
const BGX={g:null,k:0,ar:null,s:-1,u:0,a:0};
function bgxFree(){const g=BGX.g;BGX.g=BGX.ar=null;BGX.k=0;if(!g)return;g.traverse(o=>{if(o.geometry&&!o.userData.lent)o.geometry.dispose();if(o.material&&!o.userData.lent)o.material.dispose()});g.removeFromParent()}
// a place on the rim: s the chair, u along its edge from left to right, d out from the middle of the board
const bgxAt=(s,u,d)=>{const a=s*Math.PI/2;return[Math.sin(a)*d+Math.cos(a)*u,Math.cos(a)*d-Math.sin(a)*u]};
function bgxBuild(){bgxFree();if(!GRM.cv||!BGT.g)return;const g=BGX.g=new THREE.Group(),R=seeded(31+BGT.k),c=new THREE.Color(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),P=[],K=mrKit(P);BGX.k=BGT.k;g.position.y=.0258;
 const lay=(src,L,col)=>src.forEach(o=>{const n=new THREE.InstancedMesh(o.geometry,o.material,L.length);n.userData.lent=1;n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;L.forEach(([x,z,ry,sc,h],i)=>{n.setMatrixAt(i,m.compose(V3(x,0,z),q.setFromAxisAngle(UP,ry),sc));if(col)n.setColorAt(i,c.set(h))});g.add(n)});
 if(BGT.k===3){const T=[[],[],[]];for(let s=0;s<4;s++){/* thrown down, none on top of another */const a=s*Math.PI/2;[[.23,.586,0],[.298,.592,1],[.366,.578,0],[.432,.600,0],[.496,.580,2],[-.27,.590,0],[-.345,.582,2]].forEach(([u,d,w])=>{const [x,z]=bgxAt(s,u+(R()-.5)*.014,d+(R()-.5)*.012);T[w].push([x,z,a+(R()-.5)*1.1,V3(.054,1.35,1.35),BGC[s]])});
   /* tickets and a pile of cards, face down */const [x,z]=bgxAt(s,-.47,.588),C=K.at(at4(x,0,z,0,a+.2));for(let i=0;i<4;i++)C.bx(.070,.0014,.045,i%2?'#fff8e6':'#efe3c6',(R()-.5)*.006,.0008+i*.0015,(R()-.5)*.005,(R()-.5)*.12);C.bx(.062,.0008,.037,'#b5342a',0,.0066,0);C.bx(.050,.0009,.026,'#fff2d0',0,.0068,0);C.bx(.044,.0010,.020,'#8f261f',0,.0070,0)}
  T.forEach((L,w)=>lay(RW.tn[w],L,1))}
 else{const H=[],J=[];for(let s=0;s<4;s++){const a=s*Math.PI/2;
   /* money: a fan of notes, two piles of coins, a few that rolled off */const [x,z]=bgxAt(s,.30,.575),C=K.at(at4(x,0,z,0,a));['#7fb58a','#d9b45c','#cf7f6a','#7fa6c9'].forEach((h,i)=>{C.bx(.084,.0008,.042,h,-.024+i*.021,.0007+i*.0010,(R()-.5)*.006,-.22+i*.15);C.bx(.066,.0009,.026,'#f7efdb',-.024+i*.021,.0008+i*.0010,0,-.22+i*.15)});
   [[.385,.590,5],[.412,.566,3],[.440,.598,1],[-.25,.594,1],[-.285,.572,4]].forEach(([u,d,n])=>{const [X,Z]=bgxAt(s,u,d);for(let i=0;i<n;i++)K.cy(.0115,.0115,.0030,i%2?'#e2b13a':'#f0cb5a',X+(R()-.5)*.003,.0016+i*.0032,Z+(R()-.5)*.003,20);K.cy(.0082,.0082,.0034,BGC[s],X,.0016+(n-1)*.0032,Z,18)});
   /* what the box still holds */for(let i=0;i<4;i++){const [X,Z]=bgxAt(s,.50+(i%2)*.040+(R()-.5)*.010,.555+(i>>1)*.036+(R()-.5)*.008);(s%2?J:H).push([X,Z,R()*6.28,V3(1.15,1.15,1.15)])}}
  lay([DW.hs],H);lay([DW.ht],J.filter((_,i)=>i%4!==3))}
 mrMesh(g,P,mrMat({roughness:.55}));
 // the arrow: it hangs over the edge of the board and points at whoever is to move
 {const S=new THREE.Shape();[[0,.075],[.056,.012],[.023,.012],[.023,-.055],[-.023,-.055],[-.023,.012],[-.056,.012]].forEach(([x,y],i)=>i?S.lineTo(x,y):S.moveTo(x,y));S.closePath();const G=(d,b)=>{const e=new THREE.ExtrudeGeometry(S,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1});e.rotateX(Math.PI/2);return e},A=BGX.ar=new THREE.Group(),i=new THREE.Mesh(G(.010,.003),new THREE.MeshBasicMaterial({color:'#fff',toneMapped:false})),o=new THREE.Mesh(G(.004,.0085),new THREE.MeshBasicMaterial({color:'#fff8ea',toneMapped:false}));o.position.y=-.0035;i.position.y=.0035;i.castShadow=true;A.add(o,i);A.userData.i=i;A.visible=false;g.add(A)}
 GRM.cv.add(g)}
function bgxTick(dt){if(!BGT.g){if(BGX.g)bgxFree();return}if(!BGX.g||BGX.k!==BGT.k||BGX.g.parent!==GRM.cv)bgxBuild();const A=BGX.ar,G=BGT.G;if(!A)return;const s=G&&(bgLive()||G.ph===7)?bgE().who(G):-1;A.visible=s>=0;if(s<0){BGX.s=-1;return}
 const to=s*Math.PI/2;if(BGX.s<0){BGX.a=to;BGX.u=0}else if(BGX.s!==s)BGX.u=0;BGX.s=s;BGX.u+=dt;BGX.a+=nrm(to-BGX.a)*(1-Math.exp(-dt*7));A.userData.i.material.color.set(BGC[s]);
 // it swings round with a little hop when the turn goes on; at your own edge it hangs higher, clear of the buttons
 const mine=MR.act?.gr===s,b=calmUI.matches?0:Math.sin(U.uT.value*4.2),d=(mine?.40:.50)+.014*b,h=.075+(mine?.05:0)+.05*Math.max(0,1-BGX.u/.5);A.position.set(Math.sin(BGX.a)*d,h,Math.cos(BGX.a)*d);A.rotation.set(mine?.35:.12,BGX.a,0,'YXZ');/* your own only at the beginning: after that it would lie over the map */A.scale.setScalar(mine?.80*(1-smooth3(2.4,3.0,BGX.u))+1e-4:1.05)}
{const t=bgtTick;bgtTick=dt=>{t(dt);if(MR.fl>=10)bgxTick(dt)};const f=mrFree;mrFree=()=>{bgxFree();f()}}
// a friend at the table: both hands on the edge of it, one of them over the board while it is their turn. In the lap they lay under the skirts of a long coat
function bgHands(w,r,T,H){const s=grAt(w.tx,w.tz);if(s<0||!BGT.k)return false;const G=BGT.G,on=G&&bgLive()&&bgE().who(G)===s&&G.who[s]===2+w.nid?1:0;w.bh=lerp(w.bh||0,on,.06);const e=w.bh,y=.845/H,m=s%2?-1:1,hv=Math.sin(T*1.7)*.5+.5,tp=Math.max(0,Math.sin(T*5.2))*(aH(s+3,Math.floor(T/5))>.6?1:0)*(1-e);
 aArms(r,k=>{const a=k===m?1:0,o=a*e;return[[k*lerp(.155,.10,o),y+.004*tp*a+o*(.045+.035*hv),lerp(-.375-.012*a,-.53-.05*hv,o)/H],[k*.9,-.62,.4],[-k*lerp(.30,.12,o),lerp(-.05,-.30,o),-1],[-k*.12,-1,lerp(-.05,.2,o)],a?[lerp(.16,.12,o)+.22*tp,.24+.5*o,.30+.6*o,.36+.65*o]:[.20,.24,.30,.36],.25]});r.done();return true}
