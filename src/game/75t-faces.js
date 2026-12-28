// ───────── Faces ───────── (Haotian, Dec 27: the faces are off; learn from the big Asian mobile games.) What those games do, on our own heads: eyes a little larger and more alive, a slimmer jaw and nose, a shorter lower face, even skin whose shadows stay soft, a dark lash line, a light in every eye. No part of any of those games is in here
// All heads of the library share one layout of their picture, so a place on it is the same place on everybody: [u, v] of the eyes, the mouth, the tip of the nose, the chin
const FCE={on:1,eye:[[.432,.720],[.566,.720]],mo:[.5,.592],no:[.5,.660],ch:[.5,.505],bare:/^(m7|m8|m9)$/};
// how much of each, for men and women: eyes, nose, jaw, lower face, mouth
const FCK={m:{ey:.08,no:.10,jw:.075,lo:.045,mo:.03,br:.0008},f:{ey:.115,no:.13,jw:.10,lo:.06,mo:.04,br:.0014}};
const fcAt=(P,U,n,[u,v],r=.03,ok)=>{const s=[0,0,0];let w=0;for(let i=0;i<n;i++){const d=Math.hypot(U[i*2]-u,U[i*2+1]-v);if(d>r||ok&&!ok(i))continue;const k=(1-d/r)**2;w+=k;for(let j=0;j<3;j++)s[j]+=P[i*3+j]*k}return w?s.map(q=>q/w):null};
// the places in space, measured on the head as it lies in the file
const FCP={};function fcMarks(h,P,U,n){if(FCP[h])return FCP[h];const E=[-1,1].map(k=>{let m=[0,0,0],c=0,lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<n;i++)if(Math.hypot(U[i*2]-.262,U[i*2+1]-.068)<.06&&P[i*3]*k>.008)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],P[i*3+j]);hi[j]=Math.max(hi[j],P[i*3+j])}return lo.map((v,j)=>(v+hi[j])/2)}),M=fcAt(P,U,n,FCE.mo),N=fcAt(P,U,n,FCE.no,.02),C=fcAt(P,U,n,FCE.ch,.035);return FCP[h]={E,M,N,C}}
// where a point of the head goes
function fcWarp(q,m,K){let [x,y,z]=q;const {E,M,N,C}=m,ey=(E[0][1]+E[1][1])/2,fr=1-smo(M[2]+.055,M[2]+.105,z);
 // the lower face: narrower toward the chin, and a little shorter. It ends at the neck and behind the ears
 const d=smo(ey-.012,M[1]-.008,y)*fr,nk=smo(C[1]-.030,C[1]-.004,y),side=smo(.018,.05,Math.abs(x));x*=1-K.jw*d*nk*(.35+.65*side);
 if(y<N[1])y+=(N[1]-y)*K.lo*smo(N[1]-.004,N[1]-.02,y)*nk*fr;
 // the nose: slimmer, not so far out
 const nr=Math.exp(-(((y-N[1])/.017)**2))*(1-smo(.012,.030,Math.abs(q[0])))*(1-smo(N[2]+.018,N[2]+.034,q[2]));x*=1-K.no*nr*1.25;z+=.0022*nr*K.no*8;
 const mr=Math.exp(-(((y-M[1])/.012)**2))*(1-smo(.024,.040,Math.abs(q[0])))*fr;x*=1-K.mo*mr;
 // the eyes with all that is round them; the outer corner goes up a hair
 E.forEach((e,i)=>{const k=i?1:-1,dx=q[0]-e[0],dy=q[1]-e[1],w=1-smo(.0165,.040,Math.hypot(dx,dy*1.25));if(w>0&&q[2]<e[2]+.022){x+=dx*K.ey*w;y+=dy*K.ey*1.25*w+K.br*w*smo(0,.016,dx*k);z+=(q[2]-e[2])*K.ey*w}});
 return[x,y,z]}
function fcHead(P,n,h,U,N){const m=fcMarks(h,P,U,n),K=FCK[h[0]],e=6e-4,o=[0,0,0],a=V3(),b=V3(),c=V3(),r=V3();if(!m.M||!m.N||!m.C)return;for(let i=0;i<n;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]],q=fcWarp(p,m,K);if(Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])+Math.abs(q[2]-p[2])<1e-5)continue;const t=j=>{const s=[...p];s[j]+=e;return fcWarp(s,m,K)};a.fromArray(t(0)).sub(r.fromArray(q));b.fromArray(t(1)).sub(r);c.fromArray(t(2)).sub(r);
  if(N){const v=V3().crossVectors(b,c).multiplyScalar(N[i*4]).add(V3().crossVectors(c,a).multiplyScalar(N[i*4+1])).add(V3().crossVectors(a,b).multiplyScalar(N[i*4+2])).normalize();N[i*4]=v.x*127;N[i*4+1]=v.y*127;N[i*4+2]=v.z*127}for(let j=0;j<3;j++)P[i*3+j]=q[j]}}
// ── the paint ── in the shader of the head (75-people headMat), after its picture is read. Even skin: small blotches go, brows, lips and lashes stay. The iris is larger and clearer
const FCGL=`vec4 fcTex(vec2 u){float e=step(u.y,.17)*step(.185,u.x)*step(u.x,.36);if(e>.5){vec2 c=vec2(.2625,.0675),d=u-c;float r=length(d);return texture2D(map,c+d*mix(.75,1.,smoothstep(.019,.044,r)));}vec4 t=texture2D(map,u);vec3 b=texture2D(map,u,3.2).rgb;float l=abs(dot(t.rgb-b,vec3(.3,.59,.11)));float k=.75*(1.-smoothstep(.025,.085,l));t.rgb=mix(t.rgb,b,k);return t;}
float fcLash(vec2 u){float a=0.;for(int i=0;i<2;i++){vec2 d=u-(i==0?vec2(.4345,.7152):vec2(.5655,.7152));d.x*=i==0?-1.:1.;float x=d.x/.0262,y=.0090*sqrt(max(0.,1.-x*x))+.0012*x;float w=mix(.0022,.0040,smoothstep(-.6,.9,x));a=max(a,(1.-smoothstep(w*.55,w*1.5,abs(d.y-y)))*step(-.0015,d.y)*(1.-smoothstep(.98,1.12,abs(x))));}return a;}
`;
// lashes, clearer eyes. And the light in the eye: every one of those games paints it, wherever the sun is
const FCIN='{vec2 a=vec2(abs(vMapUv.x-.5)-.0655,vMapUv.y-.7150);float u=exp(-pow(a.x/.030,2.)-pow((a.y+.013)/.014,2.));sk=mix(sk,sk*vec3(1.05,1.12,1.15),u);}sk*=1.-.80*fcLash(vMapUv);sk=mix(sk,sk*1.18+.012,gEye);',FCOUT=`if(gEye>.5){vec3 V=normalize(vViewPosition),R=reflect(-V,normalize(vNormal));float a=smoothstep(.955,.975,dot(R,normalize(vec3(-.38,.52,.76)))),b=smoothstep(.985,.995,dot(R,normalize(vec3(.42,-.20,.88))));outgoingLight+=vec3(.85,.90,.95)*(a+.25*b)*(.25+.75*saturate(reflectedLight.indirectDiffuse.g*3.));}`;
// The women's wardrobe (75h) has faces of its own, shaped and painted over the same heads: they stay exactly as they are
{const off=f=>(...a)=>{const o=FCE.on;FCE.on=0;try{return f(...a)}finally{FCE.on=o}};lady=off(lady);ldScalp=off(ldScalp)}
