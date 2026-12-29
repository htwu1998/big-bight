// ───────── The open decks at the Olympic's stern ───────── a rail that goes all the way round both of them and meets every stair, teak underfoot, and glass you can look into (Rick, Dec 28: the rails outside and the restaurant's way in)
// The two roofs you cross on the stern stairs: [height, how far aft, half as wide as, round corner, where the balcony rail along her side ends and stands, stair opening from x to x]
const AFDK=[[13.4,45.4,8.03,3.4,37.55,7.55,-2.1,-.9],[10.2,49.4,8.28,3.4,42.05,7.8,-5,-3.8]],ADG={m:null};
// what is behind the glass: ten views side by side, every pane shows one of them. k 1: the restaurant with its lanterns and white tables, 0: a saloon with curtains
function adGlass(k){const c=canv(1024,192),x=c.getContext('2d'),R=seeded(31+k*7),g=x.createLinearGradient(0,0,0,192);g.addColorStop(0,k?'#5a4632':'#54483a');g.addColorStop(.6,k?'#8a6a44':'#7a6850');g.addColorStop(1,'#33271c');x.fillStyle=g;x.fillRect(0,0,1024,192);
 const glow=(X,Y,r,a)=>{const q=x.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,`rgba(255,226,160,${a})`);q.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=q;x.fillRect(X-r,Y-r,2*r,2*r)};
 x.fillStyle='rgba(30,20,14,.55)';x.fillRect(0,150,1024,42);x.fillStyle='rgba(255,236,200,.35)';x.fillRect(0,8,1024,4);
 for(let i=0;i<10;i++){const X=51.2+i*102.4;if(k){glow(X,58,46,.75);x.fillStyle='#ffe9b8';x.fillRect(X-6,46,12,24);x.strokeStyle='#4a3418';x.lineWidth=2;x.strokeRect(X-7,45,14,26);x.beginPath();x.moveTo(X,45);x.lineTo(X,0);x.stroke();x.fillStyle='#efe6d4';x.fillRect(X-30,124,60,48);x.fillStyle='#2f6fa8';x.fillRect(X-3,108,6,16);for(const s of [-1,1]){x.fillStyle='#3a2a1e';x.fillRect(X+s*40-7,104,14,62)}}
  else{x.fillStyle=`rgba(236,226,206,${.55+R()*.25})`;x.fillRect(X-46,0,20,176);x.fillRect(X+28,0,18,176);x.strokeStyle='rgba(90,70,50,.35)';for(let j=0;j<3;j++){x.beginPath();x.moveTo(X-42+j*6,0);x.lineTo(X-42+j*6,176);x.stroke()}if(i%2){glow(X,92,44,.8);x.fillStyle='#ffe6b4';x.beginPath();x.moveTo(X-9,84);x.lineTo(X+9,84);x.lineTo(X+14,102);x.lineTo(X-14,102);x.fill();x.fillStyle='#4a3a2a';x.fillRect(X-2,102,4,40);x.fillRect(X-20,142,40,30)}else{x.fillStyle='#6f7f86';x.fillRect(X-26,132,52,34);x.fillStyle='#8c9aa0';x.fillRect(X-26,116,52,18)}}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// sh: the ship, m: her paint, W S G T: the parts sbBuild gathers (cream, steel, glass, teak)
function adBuild(sh,m,{W,S,G,T,rib,g}){const steel='#dfe3e3',brass='#b08a4a',frame='#e9e2d2',N=10,
  ball=(p,r)=>S.push([new THREE.IcosahedronGeometry(r,1),steel,at4(...p)]),
  bar=(a,b,r)=>{const s=span(V3(...a),V3(...b),r);S.push([s[0],steel,s[1]])},
  box=(w,h,d,c,x,y,z,ry=0)=>W.push([new THREE.BoxGeometry(w,h,d),c,at4(x,y,z,0,ry,0)]),
  // a length of rail: hand rail with a round joint at every turn, a post at least every 1.5 m, glass between
  run=(P,y)=>{for(let i=0;i<P.length;i++){const a=P[i],A=[a[0],y+.95,a[1]];ball(A,.032);bar([a[0],y,a[1]],A,.024);if(!i)continue;const b=P[i-1],l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(l/1.5);bar([b[0],y+.95,b[1]],A,.026);for(let k=1;k<n;k++){const X=lerp(b[0],a[0],k/n),Z=lerp(b[1],a[1],k/n);bar([X,y,Z],[X,y+.95,Z],.022)}rib(G,0,1,u=>{const X=lerp(b[0],a[0],u),Z=lerp(b[1],a[1],u);return[X,y+.10,Z,X,y+.86,Z]})}},
  arc=(h,b,r,s,o)=>Array.from({length:N+1},(_,i)=>{const a=i/N*Math.PI/2;return[s*(h-r+(r-o)*Math.cos(a)),b-r+(r-o)*Math.sin(a)]});
 for(const [y,b,h,r,z0,x0,s0,s1] of AFDK){const zz=b-.04;
  // port side aft to the stair, and from the stair round to starboard. .16 in from the edge at the sides, right on it where a stair leaves
  const side=(s,to)=>{const q=arc(h,b,r,s,.16).map(([X,Z],i)=>[X,lerp(Z,Z+.12,i/N)]);return[[s*x0,z0],...(Math.abs(h-.16-x0)>.05?[[s*(h-.16),z0+.45]]:[]),...q,[to,zz]]};
  run(side(-1,s0),y);run(side(1,s1),y);
  // teak from side to side, a pale margin left round the edge
  const E=(s)=>[[s*(h-.3),z0-.6],...arc(h,b,r,s,.3)];T.push(msTeakUV(msSolid([...E(1),...E(-1).reverse()],y-.02,y+.014)))}
 // the landing outside the rail where the lowest stair begins had no rail of its own: round its two open sides, into the hand rail of the flight
 {const [,,y]=SBL[2];const Y=SBL[2][2];for(const Q of [[[-5,49.36],[-5,50.6],[-3.8,50.6]]]){Q.forEach(([X,Z])=>{ball([X,Y+.95,Z],.032);bar([X,Y,Z],[X,Y+.95,Z],.028)});for(let i=1;i<Q.length;i++){bar([Q[i-1][0],Y+.95,Q[i-1][1]],[Q[i][0],Y+.95,Q[i][1]],.026);bar([Q[i-1][0],Y+.47,Q[i-1][1]],[Q[i][0],Y+.47,Q[i][1]],.018)}}}
 // from the rail of the top deck to the first stair: a post where her rail stops, and a short length to the hand rail
 for(const s of [-1,1]){const y=SBL[0][2];ball([s*.95,y+1.1,39.9],.034);bar([s*.95,y,39.9],[s*.95,y+1.1,39.9],.026);bar([s*.95,y+1.1,39.9],[s*.6,y+.95,40.4],.026);bar([s*.95,y+.5,39.9],[s*.6,y+.47,40.4],.018);ball([s*.6,y+.95,40.4],.034)}
 // ── glass in the aft walls ── it follows the wall round its corners. One picture runs through the whole of it
 ADG.m=[0,1].map(k=>{const t=adGlass(k);return new THREE.MeshStandardMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.3,roughness:.12,metalness:.1,envMapIntensity:1.1})});
 [[7,47.4,6.65,0],[10.2,43.4,6.4,1],[13.3,38.9,6.15,0]].forEach(([y,b,h,k],j)=>{const r=2.6,o=.05,f=h-r,L=[],n=5;if(!j)y+=.02;
  /* the wall turns its corner in five flats: a pane on each */for(let i=1;i<=5;i++){const a0=Math.PI/2*(5-i)/5+.03,a1=Math.PI/2*(6-i)/5-.03;L.unshift([f+(r+o)*Math.sin(a1),b-r+(r+o)*Math.cos(a1),f+(r+o)*Math.sin(a0),b-r+(r+o)*Math.cos(a0)])}
  L.sort((p,q)=>q[1]-p[1]);const Q=[];for(let i=0;i<n;i++)Q.push([lerp(-f,f,i/n)+.05,b+o,lerp(-f,f,(i+1)/n)-.05,b+o]);for(const [X0,Z0,X1,Z1] of L){Q.push([X1,Z1,X0,Z0]);Q.unshift([-X0,Z0,-X1,Z1])}
  const p=[],uv=[],ix=[];Q.forEach(([xa,za,xb,zb],i)=>{if(xa>xb)[xa,za,xb,zb]=[xb,zb,xa,za];const y0=y+.14,y1=y+2.36,v=p.length/3,l=Math.hypot(xb-xa,zb-za),ry=-Math.atan2(zb-za,xb-xa),cx=(xa+xb)/2,cz=(za+zb)/2;p.push(xa,y0,za,xb,y0,zb,xb,y1,zb,xa,y1,za);{const u=i%10/10;uv.push(u,0,u+.1,0,u+.1,1,u,1)};ix.push(v,v+1,v+2,v,v+2,v+3);
   for(const Y of [y0-.03,y1+.03,y0+1.72])box(l+.06,Y>y0&&Y<y1?.035:.07,.09,frame,cx,Y,cz,ry);for(const [X,Z] of [[xa,za],[xb,zb]])box(.07,y1-y0+.12,.09,frame,X,(y0+y1)/2,Z,ry)});
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();g.add(new THREE.Mesh(q,ADG.m[k]))});
 // the two radar domes on feet of their own at the corners of the upper deck (one hung half in the ceiling of the deck below)
 for(const s of [-1,1]){W.push([new THREE.CylinderGeometry(.16,.24,.5,16),frame,at4(s*7.02,13.65,40.6)],[new THREE.SphereGeometry(.46,20,14),'#f6f3ea',at4(s*7.02,14.25,40.6)])}}
{const l=msLit;msLit=()=>{l();const n=1-U.uDay.value;for(const m of ADG.m||[])m.emissiveIntensity=.22+.85*n}}
