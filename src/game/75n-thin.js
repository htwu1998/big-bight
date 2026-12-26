// ───────── Fewer triangles for far away ───────── the same corners, fewer triangles between them: an edge at a time is folded onto one of its ends, the one that changes the shape least.
// P: positions, three numbers a corner. I: three corners a triangle. Gives a new list of about `target` triangles that uses only corners that are there already, so the skin, the picture and the bones stay as they are.
// Corners that lie in the same place (a seam in the picture, front sewn to back) are folded together, each staying on its own side. The outer edge of a piece only moves along itself. src/lod.mjs runs this same file for the pictures' build
function lodThin(P,I,target){const m=I.length/3,key=new Map(),X=[],T=new Int32Array(I.length),C=Int32Array.from(I),alive=new Uint8Array(m);let nw=0,left=0;
 for(let i=0;i<I.length;i++){const v=I[i],k=Math.round(P[v*3]*2e4)+','+Math.round(P[v*3+1]*2e4)+','+Math.round(P[v*3+2]*2e4);let q=key.get(k);if(q===undefined){key.set(k,q=nw++);X.push(P[v*3],P[v*3+1],P[v*3+2])}T[i]=q}
 const vt=Array.from({length:nw},()=>new Set()),Q=new Float64Array(nw*10),bnd=new Uint8Array(nw),ver=new Int32Array(nw),ban=new Set(),ec=new Map(),
  plane=(v,a,b,c,d,w)=>{const p=v*10;Q[p]+=w*a*a;Q[p+1]+=w*a*b;Q[p+2]+=w*a*c;Q[p+3]+=w*a*d;Q[p+4]+=w*b*b;Q[p+5]+=w*b*c;Q[p+6]+=w*b*d;Q[p+7]+=w*c*c;Q[p+8]+=w*c*d;Q[p+9]+=w*d*d},
  nrm=(a,b,c)=>{const ux=X[b*3]-X[a*3],uy=X[b*3+1]-X[a*3+1],uz=X[b*3+2]-X[a*3+2],vx=X[c*3]-X[a*3],vy=X[c*3+1]-X[a*3+1],vz=X[c*3+2]-X[a*3+2];return[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx]};
 for(let t=0;t<m;t++){const a=T[t*3],b=T[t*3+1],c=T[t*3+2];if(a===b||b===c||a===c)continue;const N=nrm(a,b,c),l=Math.hypot(...N);if(l<1e-14)continue;alive[t]=1;left++;for(const v of [a,b,c])vt[v].add(t);const d=-(N[0]*X[a*3]+N[1]*X[a*3+1]+N[2]*X[a*3+2])/l;for(const v of [a,b,c])plane(v,N[0]/l,N[1]/l,N[2]/l,d,l);
  for(const [p,q] of [[a,b],[b,c],[c,a]]){const k=p<q?p*nw+q:q*nw+p,e=ec.get(k);if(e){e[0]++;e.push(N[0]/l,N[1]/l,N[2]/l)}else ec.set(k,[1,p,q,N[0]/l,N[1]/l,N[2]/l])}}
 // an outer edge keeps its line: a wall stands on it
 // and so does a fold, a hem turned in or the rim of a boot: the surface may thin out along it, the line stays where it is
 const wall=(p,q,nx,ny,nz,w)=>{const ex=X[q*3]-X[p*3],ey=X[q*3+1]-X[p*3+1],ez=X[q*3+2]-X[p*3+2],l=Math.hypot(ex,ey,ez)||1,wx=(ey*nz-ez*ny)/l,wy=(ez*nx-ex*nz)/l,wz=(ex*ny-ey*nx)/l,d=-(wx*X[p*3]+wy*X[p*3+1]+wz*X[p*3+2]);plane(p,wx,wy,wz,d,l*l*w);plane(q,wx,wy,wz,d,l*l*w)};
 for(const e of ec.values()){const [n,p,q,nx,ny,nz]=e;if(n===1){bnd[p]=bnd[q]=1;wall(p,q,nx,ny,nz,60)}else if(n===2&&nx*e[6]+ny*e[7]+nz*e[8]<.35){wall(p,q,nx,ny,nz,25);wall(p,q,e[6],e[7],e[8],25)}}
 const cost=(a,b)=>{const x=X[b*3],y=X[b*3+1],z=X[b*3+2],p=a*10,q=b*10,s=i=>Q[p+i]+Q[q+i],dx=X[a*3]-x,dy=X[a*3+1]-y,dz=X[a*3+2]-z;return Math.max(0,s(0)*x*x+2*s(1)*x*y+2*s(2)*x*z+2*s(3)*x+s(4)*y*y+2*s(5)*y*z+2*s(6)*y+s(7)*z*z+2*s(8)*z+s(9))+1e-9*(dx*dx+dy*dy+dz*dz)},
  H=[],up=e=>{let i=H.length;H.push(e);while(i){const p=i-1>>1;if(H[p][0]<=e[0])break;H[i]=H[p];i=p}H[i]=e},pop=()=>{const r=H[0],e=H.pop();if(H.length){let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=e[0])break;H[i]=H[c];i=c}H[i]=e}return r},
  push=a=>{let bc=Infinity,bb=-1;for(const t of vt[a])for(let k=0;k<3;k++){const b=T[t*3+k];if(b===a||ban.has(a*nw+b))continue;const c=cost(a,b);if(c<bc){bc=c;bb=b}}if(bb>=0)up([bc,a,bb,ver[a]])};
 for(let v=0;v<nw;v++)if(vt[v].size)push(v);
 while(left>target&&H.length){const [,a,b,v]=pop();if(v!==ver[a]||!vt[a].size)continue;const sh=[],fail=()=>{ban.add(a*nw+b);push(a)};for(const t of vt[a])if(T[t*3]===b||T[t*3+1]===b||T[t*3+2]===b)sh.push(t);
  if(sh.length!==(bnd[a]?1:2)){fail();continue}
  // the two ends may have no more in common than the edge's own triangles
  const na=new Set();for(const t of vt[a])for(let k=0;k<3;k++)na.add(T[t*3+k]);let cm=0;const sb=new Set();for(const t of vt[b])for(let k=0;k<3;k++){const q=T[t*3+k];if(q!==a&&q!==b&&na.has(q)&&!sb.has(q)){sb.add(q);cm++}}if(cm!==sh.length){fail();continue}
  let ok=true;const mv=[];for(const t of vt[a]){if(sh.includes(t))continue;const k=T[t*3]===a?0:T[t*3+1]===a?1:2,ca=C[t*3+k];let nb=-1;for(const s of sh){const ka=T[s*3]===a?0:T[s*3+1]===a?1:2;if(C[s*3+ka]===ca){nb=C[s*3+(T[s*3]===b?0:T[s*3+1]===b?1:2)];break}}if(nb<0){ok=false;break}
   const p=[T[t*3],T[t*3+1],T[t*3+2]],n0=nrm(...p);p[k]=b;const n1=nrm(...p),l0=Math.hypot(...n0),l1=Math.hypot(...n1);if(l1<1e-12||n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2]<.25*l0*l1){ok=false;break}mv.push(t,k,nb)}
  if(!ok){fail();continue}
  for(let i=0;i<mv.length;i+=3){const t=mv[i];T[t*3+mv[i+1]]=b;C[t*3+mv[i+1]]=mv[i+2];vt[b].add(t)}for(const s of sh){alive[s]=0;left--;for(let k=0;k<3;k++)vt[T[s*3+k]].delete(s)}vt[a].clear();for(let i=0;i<10;i++)Q[b*10+i]+=Q[a*10+i];
  const ar=new Set([b]);for(const t of vt[b])for(let k=0;k<3;k++)ar.add(T[t*3+k]);for(const q of ar){ver[q]++;push(q)}}
 const out=new (I.constructor===Array?Uint32Array:I.constructor)(left*3);let o=0;for(let t=0;t<m;t++)if(alive[t]){out[o++]=C[t*3];out[o++]=C[t*3+1];out[o++]=C[t*3+2]}return out}
