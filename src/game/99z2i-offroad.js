// ───────── Off the ice ───────── (Rick, Dec 31: the car stood still at the foot of the island) the snow car climbs the shore and the island. It stands on the ground that is drawn, so nothing floats or sinks: orH reads the height out of the two meshes
// Uphill pulls it back, sideways it slips. Tires give up at about 25 degrees, tracks go on to about 43. A lane through the forest (OR.T has the trees that are left) runs round the lake behind the first row of trees, with ways down to the ice and a board at each
// On the island of Emerald Bay a way winds from the east round the south side up to the walls of the tea house (orRp)
// Trees, houses, rocks stop it. Far up the snow is too deep. You get out on the ice only; a car left on land is back at its place after a while
const OR={on:0,y:0,vy:0,p:0,r:0,g0:0,air:0,t:0,cy:0,T:null,gr:null,il:null,src:null,lv:0,sg:[]};
const orGrid=(m,n)=>{const p=m.geometry.attributes.position,w=n+1,xs=new Float32Array(w),zs=new Float32Array(w),h=new Float32Array(w*w);for(let i=0;i<w;i++){xs[i]=p.getX(i);zs[i]=p.getZ(i*w)}for(let i=0;i<w*w;i++)h[i]=p.getY(i);return{xs,zs,h,w}};
// which of the two triangles of a square you stand on is the same as in THREE.PlaneGeometry
function orAt(G,x,z){const W=G.w,f=(A,v)=>{let a=0,b=W-1;while(b-a>1){const c=a+b>>1;A[c]<=v?a=c:b=c}return a};if(x<G.xs[0]||z<G.zs[0]||x>G.xs[W-1]||z>G.zs[W-1])return 0;const i=f(G.xs,x),j=f(G.zs,z),u=(x-G.xs[i])/(G.xs[i+1]-G.xs[i]),v=(z-G.zs[j])/(G.zs[j+1]-G.zs[j]),a=G.h[j*W+i],b=G.h[(j+1)*W+i],c=G.h[(j+1)*W+i+1],d=G.h[j*W+i+1];return u+v<1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v)}
function orH(x,z){if(!IBY.gr)return 0;if(OR.src!==IBY.gr){OR.src=IBY.gr;const n=m=>m.geometry?.parameters?.widthSegments;OR.gr=orGrid(IBY.gr,n(IBY.gr));const q=IBY.k==='caples'?null:orIsl();OR.il=q?orGrid(q,54):null}
 return Math.max(0,orAt(OR.gr,x,z),OR.il?orAt(OR.il,x,z):0)}
// ── the lane ── 17 to 26 m from the water, and the ways down: [x, z, which way it runs]
const ORG={emerald:[[9,172,0],[62,150,1],[130,62,1],[-130,40,1],[118,-40,1],[-118,-62,1]],caples:[[4,172,0],[-90,150,1],[134,40,1],[-118,56,1],[116,-70,1],[-96,-100,1]]};
// each way runs from the lake's middle outward
const orWays=()=>{const k=IBY.k;if(OR.wk===k)return OR.w;OR.wk=k;return OR.w=ORG[k].map(([x,z])=>{const cx=k==='caples'?cpC(Math.min(z,60)):10*Math.sin(Math.min(z,60)*.012),cz=clamp(z,-120,60),d=Math.hypot(x-cx,z-cz)||1,u=(x-cx)/d,v=(z-cz)/d;let t=20;while(t<260&&ibE(cx+u*t,cz+v*t)>0)t+=.5;return{x:cx+u*t,z:cz+v*t,u,v}})};
const orWay=(x,z,m=4.2)=>orWays().some(w=>{const a=x-w.x,b=z-w.z,l=a*w.u+b*w.v;return l>-8&&l<30&&Math.abs(a*w.v-b*w.u)<m}),orLane=(x,z)=>{const k=-ibE(x,z);return k>16&&k<27||k>-4&&k<27&&orWay(x,z)};
// the way up the island: [x, z, height], from the ice to a level place west of the tea house
const ORP=(()=>{const [a,b,c,d]=IBY.isl,L=[];for(let i=0;i<=70;i++){const u=i/70,w=(-28+213*u)*Math.PI/180,h=9.9*clamp((u-.07)/.84,0,1);/* as far out as the hill itself is that high, so it lies on the hill like a path */let k=0;while(k<.9&&12.5*Math.pow(ibS(0,.95,k),.8)<h)k+=.005;const r=u<.1?lerp(1.2,1.03,u/.1):1.05-k*.98;L.push([a+Math.cos(w)*c*r,b+Math.sin(w)*d*r,h])}/* no kinks */for(let n=0;n<4;n++)for(let i=1;i<70;i++)for(const q of [0,1])L[i][q]=(L[i-1][q]+2*L[i][q]+L[i+1][q])/4;return L})();
// how far from it, how high it is there, and whether you are on its outer side
function orRp(x,z){let m=1e9,y=0,o=0;const [A,B,C,D]=IBY.isl;for(let i=0;i+1<ORP.length;i++){const a=ORP[i],b=ORP[i+1],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1),d=Math.hypot(x-a[0]-u*t,z-a[1]-v*t);if(d<m){m=d;y=lerp(a[2],b[2],t);o=Math.hypot((x-A)/C,(z-B)/D)>Math.hypot((a[0]+u*t-A)/C,(a[1]+v*t-B)/D)?1:0}}return[m,y,o]}
const orIsl=()=>IBY.g.children.find(m=>m.geometry?.parameters?.widthSegments===54);
function orRamp(){const q=orIsl();if(!q)return;const p=q.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),[m,y,o]=orRp(x,z);/* a bank of snow along the outer side keeps the wheels on it */if(m<6.4&&y>.02)p.setY(i,lerp(p.getY(i),y,(1-ibS(2.2,o?6.4:4.6,m))*ibS(0,.55,y))+(o?.55*ibS(.3,1.5,y)*Math.exp(-(((m-2.9)/.75)**2)):0))}p.needsUpdate=true;q.geometry.computeVertexNormals()}
{const f0=ibForest;ibForest=L=>{const em=IBY.k!=='caples',Q=L.filter(t=>!orLane(t[0],t[2])&&!(em&&ibI(t[0],t[2])<1&&orRp(t[0],t[2])[0]<3.4));OR.T=new Map();for(const t of Q){const k=Math.floor(t[0]/4)+','+Math.floor(t[2]/4);OR.T.has(k)?OR.T.get(k).push(t):OR.T.set(k,[t])}return f0(Q)};
 const b0=ibBuild;ibBuild=()=>{const s=b0();OR.sg=[];const B=orWays().map(w=>[w.x+w.u*2.5+w.v*5.1,w.z+w.v*2.5-w.u*5.1,Math.atan2(-w.u,-w.v),'SNOW TRAIL']);if(IBY.k!=='caples'){orRamp();const [x,z]=ORP[0];B.push([x+1.2,z-3.6,Math.PI*.62,'TEA HOUSE'])}for(const [x,z,r,t] of B){const g=new THREE.Group(),P=[];for(const q of [-1,1])P.push([new THREE.BoxGeometry(.10,2.1,.10),'#5b4635',at4(q*.72,1.05,0)]);P.push([new THREE.BoxGeometry(1.95,.68,.06),'#4a392b',at4(0,1.72,0)]);g.add(merged(P,ibThing(1)));const m=new THREE.Mesh(new THREE.PlaneGeometry(1.85,.58),new THREE.MeshStandardMaterial({map:signArt(t,'#1f4a3a','#f3e6c8',816,256),roughness:.8,envMapIntensity:.7}));m.position.set(0,1.72,.034);m.userData.sign=1;g.add(m);g.position.set(x,Math.max(0,ibL(x,z))-.1,z);g.rotation.y=r;IBY.g.add(g);OR.sg.push([x,z])}return s};
 // on the plan a dashed line
 const p0=ibPlan;ibPlan=()=>{const was=IBP.c,c=p0();if(was)return c;const x=c.getContext('2d'),k=c.width/IBP.w,P=(a,b)=>[(a-IBP.x0)*k,(b-IBP.z0)*k];x.save();x.fillStyle='#8a5a34';for(let b=IBP.z0;b<IBP.z0+IBP.h;b+=1)for(let a=IBP.x0;a<IBP.x0+IBP.w;a+=1){const e=-ibE(a,b);if(e>20.2&&e<22.6&&(Math.floor((a+400)/6)+Math.floor((b+400)/6))%2)x.fillRect(...P(a,b),k+.5,k+.5)}x.strokeStyle='#8a5a34';x.lineWidth=2.1*k;x.setLineDash([5*k,4*k]);for(const w of orWays()){x.beginPath();x.moveTo(...P(w.x,w.z));x.lineTo(...P(w.x+w.u*21,w.z+w.v*21));x.stroke()}x.restore();return c}}
// ── what stops it ── '' is ice or land it can drive on
function orWhy(X,Z){const k=-ibE(X,Z),isl=ibI(X,Z)<1;if(k<-1.3&&!isl)return ibOk(X,Z)?'':'thing';if(k>96||Z<IBY.far-60||Math.abs(X)>330||Z>330)return'land';
 if(IBY.k==='caples'){if(Math.abs(X-30)<8.4&&Math.abs(Z-168)<6.9||CPB.some(b=>Math.hypot(b[0]-X,b[1]-Z)<b[2]*1.12+.2))return'thing'}else if(Math.abs(X+14)<10&&Z>179.6&&Z<190.4||isl&&Math.abs(X-IBY.isl[0])<2.8&&Math.abs(Z-IBY.isl[1])<2.8)return'thing';
 for(const s of OR.sg)if(Math.hypot(s[0]-X,s[1]-Z)<.8)return'thing';
 if(OR.T){const i=Math.floor(X/4),j=Math.floor(Z/4);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const t of OR.T.get(a+','+b)||[])if(Math.hypot(t[0]-X,t[2]-Z)<.32+t[3]*.022){OR.hit=t;return'tree'}}return''}
// a knock on a tree brings its snow down
function orShake(){const t=OR.hit,P=CT.sp;if(!t||!P?.length)return;for(let i=0;i<46;i++){const p=P[CT.si++%P.length],a=Math.random()*6.28,r=Math.random()*1.9;p.t=p.T=.9+Math.random()*.9;p.x=t[0]+Math.cos(a)*r;p.z=t[2]+Math.sin(a)*r;p.y=orH(p.x,p.z)+1.6+Math.random()*t[3]*.4;p.vx=p.vz=0;p.vy=-.5}}
// ── how it drives up there ── what the gas does to the speed: on a slope it can not do more than the snow holds
const orGas=(g,T)=>OR.air&&OR.y-OR.g0>.08?0:(T?5.0:7.7)*(1-(Math.max(0,CT.v)/(T?12.5:11))**2)*g;
function orPull(dt,g,br){if(OR.air&&OR.y-OR.g0>.08)return;const k=-ibE(CT.x,CT.z),s=9.8*Math.sin(OR.p);if(!g&&!br&&Math.abs(CT.v)<.45&&Math.abs(s)<4){CT.v=0}else CT.v-=s*dt;CT.sl-=9.8*Math.sin(OR.r)*dt*.8;
 const d=ibS(62,92,k);CT.v*=Math.exp(-dt*(.10+d*2.6));if(d>.35&&g&&(OR.dm||0)<IC.t){OR.dm=IC.t+12;icSay(tr('The snow is too deep up here','上面雪太深，过不去'),2.5)}
 if(g>.3&&CT.v<1.2&&s>3.4){OR.sp=(OR.sp||0)-dt;if(OR.sp<0){OR.sp=.16;snd.hiss(.22,700,.10,.6,420)}CT.rv=1;if(CT.v<-.4&&CT.ty&&(OR.tm||0)<IC.t){OR.tm=IC.t+30;icSay(tr('Too steep for tires. Tracks climb better','这个坡雪胎上不去，换履带能爬更陡的'),3.5)}}}
// where it stands now, for whoever drives: four wheels on the ground, and over an edge it flies
function orStep(dt){dt=Math.min(.05,Math.max(.001,dt));const h=(a,b)=>orH(...ctW(a,b)),fl=h(-.85,-1.4),fr=h(.85,-1.4),bl=h(-.85,1.4),br=h(.85,1.4),G0=(fl+fr+bl+br)/4,mid=h(0,0),G=Math.max(G0,mid-.10),far=Math.hypot(CT.x-(OR.x??CT.x),CT.z-(OR.z??CT.z))>6;OR.x=CT.x;OR.z=CT.z;
 const V=far?0:clamp((G-OR.g0)/dt,-12,12);OR.g0=G;OR.vg=far?0:lerp(OR.vg||0,V,1-Math.exp(-dt*12));if(far){OR.y=G;OR.vy=0;OR.air=0}
 if(OR.air){OR.vy-=9.8*dt;OR.y+=OR.vy*dt;if(OR.y<=G){const f=OR.vg-OR.vy;OR.y=G;OR.air=0;if(f>2){snd.thud(clamp(f/9,.2,.8),80);CT.jo=clamp(f/16,.08,.5);if(CT.seat)buzz(25)}}}
 else if(!far&&G<OR.y+(OR.vy-9.8*dt)*dt-.012){OR.air=1;OR.vy-=9.8*dt;OR.y+=OR.vy*dt}else{OR.y=G;OR.vy=OR.vg}
 const q=1-Math.exp(-dt*(far?1e3:OR.air?1.2:13));OR.p=lerp(OR.p,Math.atan2((fl+fr-bl-br)/2,2.8),q);OR.r=lerp(OR.r,Math.atan2((fr+br-fl-bl)/2,1.7),q);if(Math.abs(OR.p)<1e-4)OR.p=0;if(Math.abs(OR.r)<1e-4)OR.r=0;OR.on=G>.015||OR.air||ibE(CT.x,CT.z)<1.3||ibI(CT.x,CT.z)<.9?1:0;OR.cy=far?OR.y:lerp(OR.cy,OR.y,1-Math.exp(-dt*7));
 // nobody in it, and nobody can walk up to it: back to its place
 if(!CT.seat&&![...IC.mt?.values()||[]].some(w=>w.act===10)&&OR.on&&!ctSpot()){if((OR.t+=dt)>4){OR.t=0;[CT.x,CT.z,CT.h]=CTH;CT.v=CT.sl=CT.w=0;CT.N=null;CT.ts=ctStamp();icTell()}}else OR.t=0}
// flat things on the ground, laid on the slope
const _orN=new THREE.Vector3(),_orU=new THREE.Vector3(0,1,0),_orQ=new THREE.Quaternion();
function orLay(M,x,z){const y=orH(x,z);if(y<.01)return M;const e=.5;_orN.set(orH(x-e,z)-orH(x+e,z),2*e,orH(x,z-e)-orH(x,z+e)).normalize();_orQ.setFromUnitVectors(_orU,_orN);const p=_ic1.setFromMatrixPosition(M),s=_ic2.setFromMatrixScale(M);_icQ.setFromRotationMatrix(M.clone().scale(_icS1.set(1/s.x,1/s.y,1/s.z))).premultiply(_orQ);p.y+=y+.035;return M.compose(p,_icQ,s)}
const _icS1=new THREE.Vector3();
// the basket: [height, nose up or down]
const orSled=s=>{const a=orH(...twAt(s,0,-.9)),b=orH(...twAt(s,0,.9));return[(a+b)/2,Math.atan2(a-b,1.8)]};
// what the camera turns with in the seat
const _orE=new THREE.Euler();function orLook(c){if(!OR.p&&!OR.r)return;const q=_orQ.setFromEuler(_orE.set(0,CT.h,0)),t=CT.g.quaternion.clone().multiply(q.invert());c.quaternion.premultiply(t)}
// leaving the lake from up there is fine, getting out is not
{const l0=icLeave;icLeave=()=>{OR.lv=1;try{l0()}finally{OR.lv=0}};const c0=icClear;icClear=()=>{c0();Object.assign(OR,{on:0,y:0,vy:0,p:0,r:0,g0:0,vg:0,air:0,cy:0,x:undefined,z:undefined,src:null,gr:null,il:null,T:null})}}
