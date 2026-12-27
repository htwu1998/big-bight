// ───────── The Olympic's stern ───────── a beach club let into her stern (Rick's photograph, Dec 26): the aft deck is a terrace, a stair curves down each quarter, and a teak platform lies just above the water
// In the ship's own space. Her old stern ends at SBD.ZC: aft of it everything is built here. Both stairs follow one ellipse (sbXc); the outer wall stands .78 outside it (sbXo) and closes at 62.5
const SBD={ZC:54,PY:.9,TY:6.14,A:6.6,ZO:44,B:18.5,z0:50.4,z1:58.7,TZ:55,N:29,s0:.35,P:null};
const sbXc=z=>SBD.A*Math.sqrt(Math.max(0,1-Math.pow((z-SBD.ZO)/SBD.B,2))),sbXo=z=>sbXc(z)+.78;
// from the top deck down to the terrace: three stairs, each an L that turns as it goes down, one for every floor of the house. [x, z where it leaves the floor above, that floor's height, the height below, way of the first flight, way of the second, a landing before the first flight]
const SBL=[[0,40.4,16.6,13.4,[0,1],[-1,0]],[-1.5,45.4,13.4,10.2,[0,1],[-1,0]],[-3.8,50.0,10.2,6.14,[1,0],[0,1],1]],SBLG=.27,SBLW=1.2;
// the line a stair runs along: [x, z, height] from the floor above to the floor below
function sbLine([x,z,y0,y1,a,b,top],n=sbLn(y0,y1)){const g=SBLG,w=SBLW,r=(y0-y1)/(2*n),L=(n-1)*g,ym=y0-n*r,lx=x+a[0]*(L+w/2),lz=z+a[1]*(L+w/2),P=[];if(top)P.push([x-a[0]*w,z-a[1]*w,y0]);P.push([x-a[0]*.3,z-a[1]*.3,y0],[x,z,y0],[x+a[0]*L,z+a[1]*L,ym],[lx,lz,ym],[lx+b[0]*w/2,lz+b[1]*w/2,ym],[lx+b[0]*(w/2+L),lz+b[1]*(w/2+L),y1],[lx+b[0]*(w/2+L+.5),lz+b[1]*(w/2+L+.5),y1]);return P}
const sbLn=(y0,y1)=>Math.round((y0-y1)/.36);
// how wide her old hull is at a height
const sbHx=(z,y)=>{const v=(y+1.6)/8.6;let a=.5,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;msSkin(m,v)[2]<z?a=m:b=m}return msSkin(a,v)[0]};
// the middle of the starboard stair, with how far along it each point is. The port one is its mirror
function sbPath(){if(SBD.P)return SBD.P;const P=[],n=56;let s=0;for(let i=0;i<=n;i++){const z=lerp(SBD.z0,SBD.z1+.9,i/n),x=sbXc(z);if(i)s+=Math.hypot(x-P[i-1][0],z-P[i-1][1]);P.push([x,z,s]);if(z<=SBD.z1+1e-6)SBD.s1=s}SBD.L=s;return SBD.P=P}
const sbSz=z=>{const P=sbPath(),u=clamp((z-SBD.z0)/(SBD.z1+.9-SBD.z0),0,1)*(P.length-1),i=Math.min(P.length-2,u|0);return lerp(P[i][2],P[i+1][2],u-i)};
const sbAt=s=>{const P=sbPath();let i=1;while(i<P.length-1&&P[i][2]<s)i++;const a=P[i-1],b=P[i],l=b[2]-a[2],u=clamp((s-a[2])/l,0,1);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u),(b[0]-a[0])/l,(b[1]-a[1])/l]};
// the height of the steps there: level for a pace at the top, then down to the platform
const sbYs=s=>{sbPath();return SBD.TY-(SBD.TY-SBD.PY)*clamp((s-SBD.s0)/(SBD.s1-SBD.s0),0,1)};
function sbBuild(sh,m){const {ZC,PY,TY,N}=SBD,D2=THREE.DoubleSide;sbPath();const s1=SBD.s1,sC=sbSz(ZC),r=(TY-PY)/N,go=(s1-SBD.s0)/N,g=SBD.g=new THREE.Group(),W=[],K=[],G=[],L=[],Nn=[],T=[],S=[],
  cream='#f1ebdd',teak='#b98f5e',hull='#13201d',steel='#dfe3e3',
  bx=(A,w,h,d,c,x,y,z,ry=0)=>A.push([new THREE.BoxGeometry(w,h,d),c,at4(x,y,z,0,ry,0)]),
  geo=(p,ix)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();return q},
  rib=(A,c,n,f)=>{const p=[],ix=[];for(let i=0;i<=n;i++){p.push(...f(i/n));if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}A.push([geo(p,ix),c,null])},
  srf=(A,c,nu,nv,f)=>{const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...f(i/nu,j/nv));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,a+1,b,a+1,b+1,b)}A.push([geo(p,ix),c,null])},
  tube=(A,c,Q,rr=.022)=>{for(let i=1;i<Q.length;i++){const s=span(V3(...Q[i-1]),V3(...Q[i]),rr);A.push([s[0],c,s[1]])}},
  h54=y=>sbHx(ZC,Math.min(y,7)),xo54=sbXo(ZC),xout=(z,y)=>sbXo(z)+Math.max(0,h54(y)-xo54)*(1-smooth3(ZC,ZC+2,z)),ys=z=>sbYs(sbSz(z)),
  top=z=>lerp(lerp(7,ys(z)+1,smooth3(ZC,ZC+1.6,z)),PY-.07,smooth3(58.6,59.5,z)),zt=u=>SBD.ZO+SBD.B*Math.sin(lerp(Math.asin((ZC-SBD.ZO)/SBD.B),Math.PI/2,u));
 // ── the platform by the water, on a block of her own colour ──
 {const O=[];for(let i=0;i<=24;i++){const z=zt(i/24);O.push([sbXo(z),z])}const Pl=[...O,...O.slice().reverse().map(([x,z])=>[-x,z])];T.push(msTeakUV(msSolid(Pl,PY-.07,PY)));K.push([msSolid(Pl,-1,PY-.07),hull,null]);SBD.out=O}
 {const xa=sbXc(ZC)-.68,xb=sbXc(SBD.TZ)-.68;SBD.ext=[xa,xb];T.push(msTeakUV(msSolid([[xa,ZC-.02],[xb,SBD.TZ],[-xb,SBD.TZ],[-xa,ZC-.02]],TY-.14,TY)))}
 for(const sg of [1,-1]){
  // the wall outside each stair sweeps down from her rail; forward of it the hull swells out to meet the block
  srf(K,hull,28,8,(u,v)=>{const z=lerp(ZC,59.5,u),y=lerp(PY-.07,top(z),v);return[sg*xout(z,y),y,z]});
  srf(K,hull,12,10,(u,v)=>{const z=lerp(49.5,ZC,u),y=lerp(-1,4.3,v);return[sg*(sbHx(z,y)+Math.max(0,xo54-h54(y))*smooth3(49.5,ZC,z)+.012),y,z]});
  srf(K,'#4a1f1a',10,1,(u,v)=>{const z=lerp(49.5,ZC,u),y=lerp(-.74,0,v);return[sg*(sbHx(z,y)+Math.max(0,xo54-h54(y))*smooth3(49.5,ZC,z)+.03),y,z]});srf(K,'#4a1f1a',24,1,(u,v)=>[sg*(sbXo(zt(u))+.02),lerp(-.74,0,v),zt(u)]);
  // steps: a cream block under a teak tread. The first lies level with the deck, the last is the platform
  for(let i=-1;i<N-1;i++){const s=i<0?SBD.s0/2:SBD.s0+(i+.5)*go,[x,z,tx,tz]=sbAt(s),y=TY-(i+1)*r,ry=Math.atan2(sg*tx,tz),d=i<0?SBD.s0:go;bx(W,1.2,r+.3,d+.04,cream,sg*x,y-.04-(r+.3)/2,z,ry);bx(W,1.24,.04,d+.07,teak,sg*x,y-.02,z,ry)}
  const o=(s,d)=>{const [x,z,tx,tz]=sbAt(s);return[sg*(x+tz*d),z-tx*d]},R=(A,c,a,b,d,f0,f1,n=26)=>rib(A,c,n,u=>{const s=lerp(a,b,u),[x,z]=o(s,d);return[x,f0(s,z),z,x,f1(s,z),z]}),sE=sbSz(59.5),sA=sbSz(50.8);
  // walls of the well in the deck, the wall under the open flight, and the lining of the outer wall with a varnished cap
  R(W,cream,0,sC,-.62,s=>sbYs(s)-.3,()=>TY);R(W,cream,0,sC,.62,s=>sbYs(s)-.3,()=>TY);R(W,cream,sC,s1,-.62,()=>PY,s=>sbYs(s));R(W,cream,sC,sE,.62,s=>Math.max(PY,sbYs(s)-.3),(s,z)=>top(z));
  rib(W,cream,26,u=>{const z=lerp(ZC,59.5,u),[x,zz]=o(sbSz(z),.62),y=top(z)+.004;return[x,y,zz,sg*xout(z,y),y,z]});rib(W,'#8a5a34',26,u=>{const z=lerp(ZC,59.5,u),s=sbSz(z),[x,zz]=o(s,.56),[x2,z2]=o(s,.72),y=top(z)+.03;return[x,y,zz,x2,y,z2]});bx(W,h54(7)-sbXc(ZC)-.62,.87,.05,cream,sg*(h54(7)+sbXc(ZC)+.62)/2,TY+.43,ZC);
  // glass on both sides of the well and down the open side of the flight, a steel rail on top
  R(G,0,sA,sC,-.66,()=>TY+.06,()=>TY+.93,10);R(G,0,sA,sC,.66,()=>TY+.06,()=>TY+.93,10);R(G,0,sC+.05,s1,-.58,s=>sbYs(s)+.14,s=>sbYs(s)+.93);
  const [xa,xb]=SBD.ext,dk=(d,n=7)=>Array.from({length:n+1},(_,i)=>{const [x,z]=o(lerp(sA,sC,i/n),d);return[x,TY+.95,z]}),st=Array.from({length:15},(_,i)=>{const s=lerp(sC+.05,s1+.25,i/14),[x,z]=o(s,-.58);return[x,sbYs(s)+.95,z]});
  tube(S,steel,[...dk(-.66),[sg*xb,TY+.95,SBD.TZ],[0,TY+.95,SBD.TZ]]);tube(S,steel,dk(.66));tube(S,steel,st);for(const Q of [dk(-.66,3),dk(.66,3),[[sg*xb,TY+.95,SBD.TZ],[sg*xb*.5,TY+.95,SBD.TZ]]])for(const [x,y,z] of Q)tube(S,steel,[[x,TY,z],[x,y,z]],.018);
  for(let i=0;i<15;i+=2)tube(S,steel,[[st[i][0],st[i][1]-.95,st[i][2]],st[i]],.018);
  rib(G,0,1,u=>[sg*lerp(xa,xb,u),TY+.06,lerp(ZC,SBD.TZ,u),sg*lerp(xa,xb,u),TY+.93,lerp(ZC,SBD.TZ,u)]);rib(G,0,1,u=>[sg*xb*u,TY+.06,SBD.TZ,sg*xb*u,TY+.93,SBD.TZ])}
 // ── under the terrace: a cream wall with glass doors and a lit sign ──
 {const w=sbXc(ZC)-.6;bx(W,2*w,TY-PY-.14,.16,cream,0,(PY+TY-.14)/2,ZC+.08);for(let i=-2;i<=2;i++){bx(i%2?Nn:L,1.52,2.3,.06,'#2c3b40',i*1.62,PY+1.17,ZC+.17);bx(W,.07,2.36,.09,'#d9cfbb',i*1.62-.79,PY+1.18,ZC+.17)}bx(W,.07,2.36,.09,'#d9cfbb',2*1.62+.79,PY+1.18,ZC+.17);bx(W,8.5,.09,.62,'#d9cfbb',0,PY+2.42,ZC+.39);bx(W,2*sbXc(SBD.TZ)-1.36,.16,.06,'#d9cfbb',0,TY-.08,SBD.TZ);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.62),new THREE.MeshBasicMaterial({map:signArt('BEACH CLUB','#14231f','#f0b848',768,132),transparent:true,toneMapped:false}));q.position.set(0,PY+3.05,ZC+.175);g.add(q);
  // the middle door is the lift's: steel leaves, a lit call button, her sign
  bx(S,.72,2.2,.05,'#aab4b8',-.37,PY+1.13,ZC+.215);bx(S,.72,2.2,.05,'#aab4b8',.37,PY+1.13,ZC+.215);bx(W,.12,.2,.04,'#2a2f33',.95,PY+1.2,ZC+.22);{const b=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.02),m.lamp);b.position.set(.95,PY+1.2,ZC+.245);g.add(b);const l=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.26),new THREE.MeshBasicMaterial({map:signArt('LIFT','#14231f','#f0b848',384,92),transparent:true,toneMapped:false}));l.position.set(0,PY+2.52,ZC+.72);g.add(l)}
  // a shower by the wall, a staff with her pennant at the rail above, a ladder into the sea at the very end
  tube(S,steel,[[-4.2,PY,ZC+.42],[-4.2,PY+2.25,ZC+.42],[-4.2,PY+2.3,ZC+.72]],.024);S.push([new THREE.CylinderGeometry(.10,.10,.03,14),steel,at4(-4.2,PY+2.28,ZC+.72)]);bx(W,.8,.03,.8,'#cfc6b4',-4.2,PY+.016,ZC+.72);
  tube(S,steel,[[0,TY,SBD.TZ],[0,TY+2.85,SBD.TZ]],.03);S.push([new THREE.SphereGeometry(.06,10,8),'#d8a53c',at4(0,TY+2.9,SBD.TZ)]);{const f=new THREE.Shape();f.moveTo(0,0);f.lineTo(.95,.13);f.lineTo(.62,.24);f.lineTo(.95,.36);f.lineTo(0,.48);W.push([new THREE.ShapeGeometry(f).rotateY(-Math.PI/2),'#c23a2a',at4(0,TY+2.3,SBD.TZ+.03)])}
  for(const s of [1,-1]){tube(S,steel,[[s*.3,PY,62.2],[s*.3,PY+.82,62.26],[s*.3,PY+.9,62.5],[s*.3,PY+.74,62.72],[s*.3,-.7,62.74]],.024)}for(let i=0;i<4;i++)tube(S,steel,[[-.3,PY-.2-i*.3,62.74],[.3,PY-.2-i*.3,62.74]],.02)}
 // ── the three L stairs down the stern: steps, a landing where each turns, a wall under the lower flight, steel rails ──
 for(const q of SBL){const [x,z,y0,y1,a,b,top]=q,n=sbLn(y0,y1),r=(y0-y1)/(2*n),g2=SBLG,w=SBLW,L=(n-1)*g2,ym=y0-n*r,lx=x+a[0]*(L+w/2),lz=z+a[1]*(L+w/2),ry=d=>Math.atan2(d[0],d[1]),sd=d=>[d[1],-d[0]];
  const flight=(X,Z,d,Y,sup)=>{const t=sd(d);for(let i=0;i<n-1;i++){const cx=X+d[0]*(i+.5)*g2,cz=Z+d[1]*(i+.5)*g2,y=Y-(i+1)*r,h=sup?y-y1+.02:r+.22;bx(W,w,h,g2+.02,cream,cx,y-.04-h/2,cz,ry(d));bx(W,w+.04,.04,g2+.05,teak,cx,y-.02,cz,ry(d))}
   for(const e of [-1,1]){const A=[X+t[0]*e*w/2,Y+.95,Z+t[1]*e*w/2],B=[X+d[0]*L+t[0]*e*w/2,Y-n*r+.95,Z+d[1]*L+t[1]*e*w/2];tube(S,steel,[A,B]);/* posts you can see from across the deck, and a second rail half way up: thin as wire they vanished and the hand rails seemed to hang in the air (Rick, Dec 27) */for(const u of [0,.25,.5,.75,1])tube(S,steel,[[lerp(A[0],B[0],u),lerp(A[1],B[1],u)-.95,lerp(A[2],B[2],u)],[lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[2],B[2],u)]],.028);tube(S,steel,[[A[0],A[1]-.48,A[2]],[B[0],B[1]-.48,B[2]]],.02);if(!sup)rib(W,cream,1,u=>{const p=u?B:A;return[p[0],p[1]-.95-(u?.3:.05),p[2],p[0],p[1]-.95+(u?.02:.0)-.5*(1-u)*0,p[2]]})}};
  flight(x,z,a,y0,0);/* under the hanging flight one sloping beam, so the steps are not a row of blocks in the air (Rick, Dec 27) */{const th=Math.atan2(r,g2),len=Math.hypot(L+g2,n*r),cy=y0-(n/2)*r-r-.24;W.push([new THREE.BoxGeometry(w-.02,.2,len),cream,at4(x+a[0]*L/2,cy,z+a[1]*L/2,0,ry(a),0).multiply(at4(0,0,0,th,0,0))])}bx(W,w,.16,w,cream,lx,ym-.10,lz);bx(W,w+.04,.04,w+.04,teak,lx,ym-.02,lz);flight(lx+b[0]*w/2,lz+b[1]*w/2,b,ym,1);
  // the landing stands on two posts, with a rail on its two open sides
  for(const e of [-1,1]){const t=sd(a);bx(W,.12,ym-y1-.16,.12,cream,lx+a[0]*.5+t[0]*e*.5,(ym+y1-.16)/2,lz+a[1]*.5+t[1]*e*.5)}
  {const c=[lx+a[0]*w/2,lz+a[1]*w/2],o=[lx-b[0]*w/2,lz-b[1]*w/2],k=[[c[0]-b[0]*w/2,c[1]-b[1]*w/2],[c[0]+b[0]*w/2,c[1]+b[1]*w/2]],k2=[[o[0]-a[0]*w/2,o[1]-a[1]*w/2],[o[0]+a[0]*w/2,o[1]+a[1]*w/2]];for(const Q of [k,k2]){tube(S,steel,Q.map(([X,Z])=>[X,ym+.95,Z]));tube(S,steel,Q.map(([X,Z])=>[X,ym+.48,Z]),.02);for(const [X,Z] of [...Q,[(Q[0][0]+Q[1][0])/2,(Q[0][1]+Q[1][1])/2]])tube(S,steel,[[X,ym,Z],[X,ym+.95,Z]],.03)}}
  if(top){bx(W,w,.2,w,cream,x-a[0]*w/2,y0-.1,z-a[1]*w/2);bx(W,w+.04,.04,w+.04,teak,x-a[0]*w/2,y0+.0,z-a[1]*w/2);for(const e of [-1,1])bx(W,.12,y0-y1-.2,.12,cream,x-a[0]*w/2+e*.45,(y0+y1-.2)/2,z+.5)}}
 // a rail along the open edge of both roofs, with a gap where a stair leaves
 for(const [zz,yy,xm,gx] of [[45.36,13.4,4.5,-1.5],[49.36,10.2,4.7,-4.4]]){for(const [a,b] of [[-xm,gx-.7],[gx+.7,xm]]){tube(S,steel,[[a,yy+1,zz],[b,yy+1,zz]]);tube(S,steel,[[a,yy+.5,zz],[b,yy+.5,zz]],.014);for(let X=a;X<=b+.01;X+=(b-a)/Math.max(1,Math.round((b-a)/1.6)))tube(S,steel,[[X,yy,zz],[X,yy+1,zz]],.018)}}
 // ── the house above stands on a plinth now, with four wide steps down from its doors ──
 W.push([msSolid(msPlan(-28.8,47.4,6.65,9,2.6),TY-.03,7),'#e2d6c0',null]);bx(W,6.4,.9,1.1,cream,0,6.55,47.95);bx(W,6.44,.04,1.14,teak,0,7.0,47.95);for(let k=1;k<4;k++){bx(W,6.4,.86-.215*k+.02,.3,cream,0,TY+(.86-.215*k)/2,48.35+k*.3);bx(W,6.44,.04,.34,teak,0,7.0-.215*k,48.35+k*.3)}
 // ── put together ──
 const put=(A,mt,sd)=>{if(!A.length)return;const q=new THREE.Mesh(shape(A),mt);q.castShadow=q.receiveShadow=!!sd;g.add(q);return q};
 put(K,vmat({roughness:.22,metalness:.15,envMapIntensity:.9,side:D2}),1);put(W,vmat({roughness:.55,envMapIntensity:.7,side:D2}),1);put(S,m.steel,1);put(Nn,m.win);put(L,m.lit);{const q=put(G,m.glass);q.renderOrder=3}
 const tk=SBD.teak=new THREE.MeshStandardMaterial({map:msTeak(),color:'#e6d3b4',roughness:.85,envMapIntensity:.5});for(const q of T){const w=new THREE.Mesh(q,tk);w.receiveShadow=true;g.add(w)}
 // lamps at night: under the terrace, along the edge of the platform, and a glow in the water round it
 {const Q=[];for(let i=-3;i<=3;i++)Q.push([i*1.25,TY-.17,ZC+.55,.05]);for(const s of [1,-1])for(const [x,z] of SBD.out)if(z>59.4)Q.push([s*(x-.14),PY+.03,z-.05,.045]);const q=instOf(new THREE.SphereGeometry(1,7,5),m.lamp,Q.length,(M,i)=>{const [x,y,z,rr]=Q[i];M.makeScale(rr,rr,rr);M.setPosition(x,y,z)});q.castShadow=q.receiveShadow=false;g.add(q);sh.userData.sbl=q;
  const w=new THREE.Mesh(new THREE.PlaneGeometry(22,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex('rgba(110,235,255,.60)','rgba(40,150,255,.16)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:0}));w.position.set(0,.17,59.5);w.renderOrder=3;g.add(w);sh.userData.sbw=w}
 {const D=MSD.D,P=sh.userData.rail,I=sh.children.find(o=>o.isInstancedMesh&&o.count===P.length);if(I){const M=new THREE.Matrix4().makeScale(0,0,0);P.forEach(([px,pz],i)=>{if(Math.abs(px)<.9&&pz>39.5)I.setMatrixAt(i,M)});I.instanceMatrix.needsUpdate=true}
  const gl=sh.children.find(o=>o.isMesh&&o.material===m.glass&&Math.abs(o.position.z-39.9)<.06&&Math.abs(o.position.x)<.2&&Math.abs(o.position.y-D-.56)<.1);if(gl){gl.removeFromParent();for(const e of [-1,1]){const w2=new THREE.Mesh(new THREE.PlaneGeometry(3.05,.92),m.glass);w2.position.set(e*2.475,D+.56,39.9);sh.add(w2)}}}
 g.traverse(o=>{o.userData.keep=1;if(o.geometry)o.geometry.userData.keep=1});sh.add(g);sbCut(m)}
// her own hull, gold line and aft deck stop where the bay begins, and the deck opens over the two stairs
function sbCut(m){const F=v=>v.toFixed(3),xc=`${F(SBD.A)}*sqrt(max(0.,1.-pow((vSb.z-${F(SBD.ZO)})/${F(SBD.B)},2.)))`,hook=(mt,k,test)=>{const f=mt.onBeforeCompile,c=mt.customProgramCacheKey?.bind(mt);mt.onBeforeCompile=function(s,r){f?.call(this,s,r);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSb;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSb=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSb;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nif(${test})discard;`)};mt.customProgramCacheKey=()=>(c?c():'')+'sb'+k;mt.needsUpdate=true};
 for(const mt of [m.hull,m.line])hook(mt,'h',`vSb.z>${F(SBD.ZC)}&&vSb.y>.8`);hook(m.white,'w',`vSb.z>39.6&&vSb.z<40.2&&abs(vSb.x)<.95&&vSb.y>${F(MSD.D+.3)}&&vSb.y<${F(MSD.D+1.4)}`);hook(m.deck,'d',`vSb.y<8.&&(vSb.z>${F(SBD.ZC)}||vSb.z>${F(SBD.z0)}&&abs(abs(vSb.x)-${xc})<.62)`)}
{const f=msShip;msShip=()=>{const had=MS.ship,g=f();if(!had){try{sbBuild(g,MS.mt)}catch(e){console.warn('stern',e)}msLit()}return g};
 const l=msLit;msLit=()=>{l();const u=MS.ship?.userData,n=1-U.uDay.value;if(!u?.sbl)return;u.sbl.visible=n>.12;u.sbw.visible=n>.1;u.sbw.material.opacity=.7*n}}
