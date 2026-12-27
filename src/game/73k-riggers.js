// ───────── The yacht's outriggers ───────── the two long poles stood on the cabin wall a step above the side deck and leaned out across it at the height of your face: walking forward you had a pole through your head (Rick, Dec 27). They now stand on the side of the flybridge, as on a real sport fisher, and pass well over anybody on the side deck
const YRG={dx:0,dy:1.30};
function yrFix(){if(!POV.d.yacht)return;for(const n of ['hull@ttop_alu','hull@ttop_dark']){if(!POV.d.yacht.parts[n])continue;const g=povGeo('yacht',n);if(g.userData.yrg)continue;g.userData.yrg=1;const P=g.attributes.position,I=g.index;if(!I)continue;
  // pieces that hang together: points that share a place are one point
  const par=Array.from({length:P.count},(_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},key=new Map();for(let i=0;i<P.count;i++){const k=Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500);if(key.has(k))par[f(i)]=f(key.get(k));else key.set(k,i)}for(let i=0;i<I.count;i+=3){const a=f(I.getX(i));par[f(I.getX(i+1))]=a;par[f(I.getX(i+2))]=a}
  // a piece belongs to an outrigger when its lowest point is the foot on the cabin wall
  const C=new Map();for(let i=0;i<P.count;i++){const r=f(i),x=Math.abs(P.getX(i)),y=P.getY(i),z=P.getZ(i);let c=C.get(r);if(!c)C.set(r,c={x0:9,y0:9,z0:9});if(y<c.y0){c.y0=y;c.xb=x;c.zb=z}c.x0=Math.min(c.x0,x);c.z0=Math.min(c.z0,z)}
  const hit=c=>c.y0>2.4&&c.y0<2.7&&c.x0>1.7&&c.x0<2.05&&c.z0>.1&&c.z0<.45;let n1=0;for(let i=0;i<P.count;i++){if(!hit(C.get(f(i))))continue;const x=P.getX(i);P.setXYZ(i,x-Math.sign(x)*YRG.dx,P.getY(i)+YRG.dy,P.getZ(i));n1++}
  if(n1){P.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}}}
{const h0=povHull;povHull=(g,k,...a)=>{if(k==='yacht')yrFix();return h0(g,k,...a)}}
