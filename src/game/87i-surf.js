// ───────── Surfing the beach break ───────── at Santa Monica, after Rick's photograph of somebody in the barrel (Dec 26). A real wave: it stands up, throws its lip over, runs along the beach and falls to white water behind you, all the while changing
// The wave comes in toward the sand (+z) and peels toward the pier (+x). s = metres ahead of the place where the lip lands: ahead is open face, 0 to -6 the barrel, behind that the white water. p = how high on the face you stand, 0 in the trough, 1 under the lip
WSP.fee.surf=25;
MINI.surf={big:1,n:['Surfing','冲浪'],d:['The beach break west of the Santa Monica pier. Three waves: drop in, carve up and down the face, turn off the lip, and pull back to let the barrel close over you. $25 with a board.','圣塔莫尼卡栈桥西边的沙滩浪。一共三道浪：起乘冲下去，在浪壁上来回切，冲到浪唇再甩回来；往回拉减速，就能钻进浪管。25 美元，含板子。'],cue:['',''],u:['points','分'],hour:9.4};
MICO.surf=ic('<path d="M3 36c4-19 18-28 33-24-7 1-11 6-9 11 2 5 9 5 11 1 4 6 0 13-8 14-9 1-18-2-27-2zM12 41q6 3 12 0t12 0"/>');
const SRF={H:2.7,C:7.7,n:0},SRN=17;
// the wave cut across, seventeen points from the sea side over the crest, along the lip to its tip, back under it and down the face to the flat water in front: [toward the beach, height] in wave heights
const SRK=(()=>{const f=L=>new Float32Array(L.flat()),O=[[-4.5,0],[-2.6,.02],[-1.5,.05],[-.6,.10],[-.05,.12],[0,.12],[.05,.12],[.1,.12],[.14,.119],[.18,.118],[.25,.116],[.5,.10],[.9,.07],[1.4,.035],[2,.01],[3,0],[4.5,0]],
 A=[[-4.5,0],[-2.6,.06],[-1.5,.18],[-.6,.36],[-.05,.43],[0,.43],[.05,.43],[.1,.428],[.14,.426],[.18,.42],[.24,.41],[.45,.35],[.8,.23],[1.25,.10],[1.9,.02],[3,0],[4.5,0]],
 B=[[-4.5,0],[-2.4,.14],[-1.25,.42],[-.45,.74],[-.04,.86],[0,.87],[.05,.865],[.09,.85],[.085,.83],[.07,.80],[.06,.74],[.10,.54],[.24,.31],[.52,.13],[1.0,.03],[2.2,0],[4.5,0]],
 C=[[-4.5,0],[-2.3,.18],[-1.15,.52],[-.4,.88],[0,1],[.28,1.01],[.54,.93],[.70,.78],[.52,.85],[.28,.89],[.05,.82],[-.07,.58],[.02,.30],[.32,.09],[.88,.01],[2.2,0],[4.5,0]],
 D=[[-4.5,0],[-2.2,.20],[-1.1,.56],[-.35,.90],[.08,1.02],[.54,1.0],[.98,.72],[1.20,.05],[1.06,.58],[.62,.86],[.12,.86],[-.17,.58],[-.12,.28],[.18,.07],[.74,.01],[2.3,0],[4.5,0]],
 E=[[-4.5,0],[-2.2,.16],[-1.1,.42],[-.35,.62],[.1,.70],[.6,.70],[1.08,.50],[1.42,.04],[1.30,.10],[1.10,.16],[.80,.20],[.50,.20],[.50,.10],[.75,.05],[1.2,.01],[2.4,0],[4.5,0]],
 F=[[-4.5,0],[-2.3,.10],[-1.2,.25],[-.4,.37],[.1,.42],[.55,.44],[.95,.38],[1.3,.22],[1.42,.15],[1.52,.10],[1.62,.07],[1.72,.05],[1.82,.03],[1.95,.02],[2.2,0],[2.8,0],[4.5,0]];return Object.fromEntries(Object.entries({O,A,B,C,D,E,F,G:O}).map(([k,v])=>[k,f(v)]))})();
// which cut stands where along the wave. The barrel breathes: longer and shorter, its mouth moving a little
const srKeys=t=>{const a=-5.4-1.5*Math.sin(t*.55),b=.8+.5*Math.sin(t*.83+1);return[[-62,'G'],[-32,'F'],[-15,'F'],[a-3.2,'E'],[a,'D'],[b,'D'],[b+2.7,'C'],[b+7,'B'],[20,'A'],[44,'O'],[70,'O']]};
function srCut(s,K,H,o){let i=0;while(i<K.length-2&&s>K[i+1][0])i++;const [a,k]=K[i],[b,m]=K[i+1],u=smooth3(0,1,clamp((s-a)/(b-a),0,1)),P=SRK[k],Q=SRK[m];for(let j=0;j<SRN*2;j++)o[j]=(P[j]+(Q[j]-P[j])*u)*H;return o}
const srCr=(o,v,k)=>{const f=clamp(v,0,1)*(SRN-1),i=Math.min(SRN-2,f|0),t=f-i,g=j=>o[clamp(j,0,SRN-1)*2+k],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
const srV=p=>lerp(.875,.640,p);
// ── the water ── its own skin: blue where it is deep, green and bright where the lip is thin and the sky comes through, fine lines running up the face, and white water
function srWave(){const lo=matchMedia('(pointer:coarse)').matches,ns=lo?84:110,nv=lo?50:62,n=ns*nv,g=new THREE.BufferGeometry(),A=(k,w)=>{const b=new THREE.BufferAttribute(new Float32Array(n*w),w);b.usage=THREE.DynamicDrawUsage;g.setAttribute(k,b);return b.array},ix=[];const W={ns,nv,P:A('position',3),Q:A('q',4),S:[],V:[]};for(let i=0;i<ns;i++){const w=i/(ns-1)*2-1;W.S.push(3+w*19+w*w*w*44)}for(let j=0;j<nv;j++){const u=j/(nv-1);W.V.push(u)}for(let i=0;i<ns-1;i++)for(let j=0;j<nv-1;j++){const b=i*nv+j;ix.push(b,b+1,b+nv,b+1,b+nv+1,b+nv)}g.setIndex(ix);g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));
 const m=W.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,uRun:{value:0}},transparent:true,side:THREE.DoubleSide,vertexShader:`attribute vec4 q;varying vec4 vQ;varying vec3 vP,vN;void main(){vQ=q;vN=normal;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`uniform sampler2D tN;uniform float uT,uDay,uFogD,uRun;uniform vec3 uFog,uTop,uLow,uSun,uSunC,uDeep;varying vec4 vQ;varying vec3 vP,vN;
float nz(vec2 p){return texture2D(tN,p).r;}
void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float s=vQ.x,v=vQ.y,h=vQ.w;
 // the water is drawn up the face: lines along it that climb and bend
 vec2 a=vec2(s*.085,v*2.1-uT*.16),b=vec2(s*.31+v*.7,v*5.2-uT*.42);float r1=nz(a),r2=nz(b),r3=nz(b*2.7+7.);vec3 T=normalize(cross(N,vec3(1.,0.,0.))+1e-4);N=normalize(N+T*((r1-.5)*.34+(r2-.5)*.30+(r3-.5)*.16)+vec3(1.,0.,0.)*(r2-r1)*.16);
 float nv=max(0.,dot(N,V)),fr=.03+.80*pow(1.-nv,4.2);vec3 R=reflect(-V,N);vec3 sky=mix(uLow,uTop,smoothstep(-.05,.65,R.y))*.92;
 // how thin the water is here: the lip and the top of the face
 float thin=smoothstep(.24,.40,v)*(1.-smoothstep(.62,.84,v))*smoothstep(.55,2.2,h),back=pow(max(0.,dot(-V,normalize(uSun+vec3(0.,.25,0.)))),2.)*.6+.4;
 vec3 deep=mix(uDeep,vec3(.012,.085,.20),.55),mid=vec3(.015,.22,.42),lit=vec3(.10,.55,.66);float day=.05+.95*uDay;
 vec3 c=mix(deep,mid,smoothstep(.0,2.0,h)*(.55+.45*r1));c=mix(c,lit,thin*back*(.55+.6*r2));c*=day;
 c=mix(c,sky,fr);vec3 H=normalize(V+uSun);c+=uSunC*pow(max(0.,dot(N,H)),240.)*2.2*uDay+uSunC*pow(max(0.,dot(N,H)),26.)*.07*uDay;
 // white water: lace on the face, solid at the lip and where it lands
 vec2 q0=vec2(s*.62+v*1.3,v*3.6-uT*.50);float n0=nz(q0*.45),n1=nz(q0+vec2(n0*.35,0.)),n2=nz(vec2(s*1.75,v*11.-uT*1.1)+n1*.3),n3=nz(vec2(s*4.6,v*27.-uT*1.6));/* threads and holes, not clouds: ridges of the noise, finer and finer */float lace=(1.-abs(n1*2.-1.))*.50+(1.-abs(n2*2.-1.))*.30+n3*.20,k=vQ.z,f=smoothstep(1.02-1.02*k,1.22-.86*k,lace+.10*n0);f*=smoothstep(.0,.06,k);
 float shade=.62+.38*clamp(dot(N,uSun)*.8+.4,0.,1.);c=mix(c,(vec3(.93,.97,.99)*uSunC*.55+vec3(.42,.47,.50))*shade*(.62+.22*n1+.18*n2+.22*n3)*day*1.04,f*.95);
 float al=smoothstep(0.,.10,v)*(1.-smoothstep(.90,.995,v))*smoothstep(-64.,-48.,s)*(1.-smoothstep(46.,64.,s))*smoothstep(-.02,.10,h+f*.12);
 c=mix(c,uFog,1.-exp(-pow(length(vP-cameraPosition)*uFogD,1.25)));gl_FragColor=vec4(c,max(al,f*al));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));m.frustumCulled=false;m.renderOrder=2;m.userData.keep=1;return W}
const _srO=new Float32Array(SRN*2);
function srWaveSet(W,t,xs,z0){const K=SRF.K,{ns,nv,P,Q,S,V}=W,H=SRF.H*SRF.a;let k=0,b=K[4][0],e=K[5][0];for(let i=0;i<ns;i++){const s=S[i],wob=1+.05*Math.sin(s*.9+t*2.2)+.035*Math.sin(s*2.3-t*3.1);srCut(s+.35*Math.sin(t*1.7+s*.3)*smooth3(6,-2,s),K,H*wob,_srO);
  const wh=1-smooth3(b-3.5,b+.6,s),die=1-.72*smooth3(-14,-46,s),op=smooth3(e+7,e+1,s)*(1-wh),lip=smooth3(e+4.5,e,s)*(1-wh);for(let j=0;j<nv;j++){const v=V[j],z=srCr(_srO,v,0),y=srCr(_srO,v,1);P[k*3]=s-xs;P[k*3+1]=y+.05+.10*wh*Math.sin(s*3.1+v*17+t*5)*Math.sin(v*11-t*3)*smooth3(.1,.6,y);P[k*3+2]=z-z0;
   // where it is white: all of it behind the barrel, the edge of the lip, the place it lands, a veil up the face near the breaking part
   let f=wh*die*smooth3(.12,.26,v)*(1-smooth3(.86,.97,v));f=Math.max(f,lip*.95*Math.exp(-Math.pow((v-.44)/.045,2)));f=Math.max(f,op*.92*Math.exp(-Math.pow((z-1.15*H)/(.42*H),2))*smooth3(.8,.88,v));f=Math.max(f,op*.34*smooth3(.60,.70,v)*(1-smooth3(.80,.9,v)));f=Math.max(f,.22*smooth3(20,2,s)*Math.exp(-Math.pow((v-.29)/.05,2)));
   Q[k*4]=s+SRF.xc;Q[k*4+1]=v;Q[k*4+2]=clamp(f,0,1);Q[k*4+3]=y;k++}}
 // the shader wants s from the lip for its edges, the pattern wants the place on the water: both fit in one number because the wave is short
 for(let i=0,q=0;i<ns;i++)for(let j=0;j<nv;j++,q++)Q[q*4]=S[i];const g=W.m.geometry;g.attributes.position.needsUpdate=g.attributes.q.needsUpdate=true;g.computeVertexNormals();W.m.material.uniforms.uRun.value=SRF.xc}
// what flies: the lip's feathers, the burst where it lands, the mist of the white water
function srSpray(dt){const K=SRF.K,H=SRF.H*SRF.a,R=Math.random,X=SRF.xc,Z=SRF.zc,b=K[4][0],e=K[5][0];if(SRF.a<.45)return;SRF.sp=(SRF.sp||0)+dt*260*SRF.a;while(SRF.sp>1){SRF.sp--;const w=R();if(w<.38){const s=lerp(b,e+2.5,R());srCut(s,K,H,_srO);wspDrop(X+s,srCr(_srO,.44,1)+.05,Z+srCr(_srO,.44,0),2+R()*2,.4+R()*1.8,-1.5-R()*2.2,.5+R()*.6,.05+R()*.14,.55)}else if(w<.72){const s=lerp(b-3,e,R());wspDrop(X+s,.15,Z+1.25*H,1.5+(R()-.3)*3,1.6+R()*3.4,1.2+R()*2.6,.5+R()*.6,.14+R()*.36,.55)}else{const s=b-2-R()*13;wspDrop(X+s,.5*H*R()+.4,Z+.9*H+R()*.6,1+R()*2,.8+R()*2.2,.8+R()*1.6,.6+R()*.7,.25+R()*.55,.34)}}}
// ── you ──
function srPose(r,t,o){wsfPose(r,t,{low:o.low,k:o.k,fwd:o.fwd,look:o.look})}
function srSet(n){Object.assign(SRF,{n,s:8,p:.94,vp:0,vx:SRF.C,u:0,st:'go',a:.30,xc:-345,zc:4,tb:0,tm:0,pw:0,top:0,sec:5+Math.random()*3,sc:0,kick:0,cx:undefined,wp:0});SRF.K=srKeys(U.uT.value);SRF.kw={};const g=WSP.brd;if(g){g.visible=true;g.children[0].visible=true}if(WSP.me){WSP.me.position.set(0,0,0);WSP.me.rotation.set(0,.95,0)}JSP.l.fill(0);for(let i=0;i<JSP.n;i++)JSP.s[i*3+1]=0;srUi()}
function srUi(){mqSay(tr('Finish','结束'));$('ms').textContent=tr(`${SRF.n}/3, ${Math.round(SRF.pts)} pts`,`${SRF.n}/3，${Math.round(SRF.pts)} 分`)}
const srMsg=(a,b,ms=3200)=>{$('mc').textContent=tr(a,b);clearTimeout(WSP.tm);WSP.tm=setTimeout(()=>{if(WSP.on&&WSP.k==='surf')$('mc').textContent=''},ms)};
function srStart(){Object.assign(SRF,{pts:0,best:0,t:0});MG.n=0;SRF.W=srWave();MG.g.add(SRF.W.m);const g=WSP.brd=new THREE.Group(),b=wsfBoard();b.scale.set(1,1,1.38);g.add(b);if(PPL.ok){const p=WSP.me=wspMe();shady(p);g.add(p)}MG.g.add(g);WSP.oz=0;srSet(1);
 srMsg(matchMedia('(pointer:coarse)').matches?'Stick left climbs the face, right drops down. Forward is speed, back slows you into the barrel':'A climbs the face, D drops down, W is speed, S slows you into the barrel',matchMedia('(pointer:coarse)').matches?'摇杆往左上浪壁，往右冲下来；往前加速，往回拉减速就能钻进浪管':'A 上浪壁，D 冲下来，W 加速，S 减速钻进浪管',9000)}
function srFall(a,b){if(SRF.st!=='ride')return;SRF.st='fell';SRF.u=0;snd.splash(1.2);MG.sh=.3;const n=Math.round(SRF.tb>.6?SRF.tb*25:0);SRF.pts+=n;srMsg(a,b,2600);for(let i=0;i<110;i++){const q=Math.random()*6.28,v=1+Math.random()*3.5;wspDrop(WSP.ox,SRF.y+.2,WSP.oz,Math.cos(q)*v+4,1+Math.random()*4,Math.sin(q)*v,.6+Math.random()*.7,.16+Math.random()*.45,.6)}splash1(.7);srUi()}
function srOut(a,b){if(SRF.st!=='ride')return;SRF.st='out';SRF.u=0;SRF.pts+=40;srMsg(a,b,2600);pop(tr('Made it +40','滑完 +40'),0,1.8,0);srUi()}
function srNext(){if(SRF.go)return;SRF.go=1;wspFade(()=>{SRF.go=0;if(WSP.k!=='surf'||!WSP.me&&PPL.ok)return;if(SRF.n>=3){SRF.st='over';MG.n=Math.round(SRF.pts);miniEnd();return}srSet(SRF.n+1);srMsg(`Wave ${SRF.n} of 3`,`第 ${SRF.n} 道浪，共 3 道`)})}
const _srX=V3(),_srY=V3(),_srZ=V3(),_srM=new THREE.Matrix4(),_srQ=new THREE.Quaternion();
function srTick(dt,t){const f=SRF,K=WSP.key,H0=f.H,C=f.C;if(!f.W)return;f.u+=dt;f.t+=dt;const rd=f.st==='ride',go=f.st==='go';f.K=srKeys(t);const b=f.K[4][0],e=f.K[5][0];
 let st=rd?clamp(PR.mv[0]+(K.r?1:0)-(K.l?1:0),-1,1):0,ln=rd?clamp(-PR.mv[1]+(K.u?1:0)-(K.d?1:0),-1,1):0;
 // a section now and then: the lip runs faster for two seconds
 if(rd){f.sec-=dt;if(f.sec<0){f.sec=7+Math.random()*5;f.fs=2.1;srMsg('The lip is racing. Go!','浪头在加速，往前冲！',1700)}}f.fs=Math.max(0,(f.fs||0)-dt);const c=C+(f.fs>0?1.7*Math.sin(Math.PI*Math.min(1,f.fs/2.1)):0);
 f.a=go?lerp(.30,1,smooth3(0,2.3,f.u)):f.st==='out'?lerp(1,.35,smooth3(.3,2.4,f.u)):f.a;if(f.st!=='over'){f.xc+=c*dt;f.zc+=3.5*dt}
 if(go){f.s=lerp(9,6.5,smooth3(.6,2.6,f.u));f.p=lerp(.98,.62,smooth3(1.5,2.7,f.u));f.vx=c;if(f.u>2.7){f.st='ride';f.wp=f.xc}}
 else if(rd){f.wt=(f.wt||0)+dt;const pw=1-smooth3(7,19,f.s),tr1=smooth3(-.05,.3,f.p)*(1-.25*smooth3(.75,1,f.p)),tube=f.s<e+.4;
  // up and down: the stick, and the face that pulls you down. Sliding down makes speed, climbing spends it
  const lim=lerp(.72,1.02,smooth3(e+1.6,e+7,f.s));/* under the lip there is no top to ride */f.vp=lerp(f.vp,-st*1.15-.10*pw+(tube?(.36-f.p)*.9:0),1-Math.exp(-dt*4.2));f.p+=f.vp*dt;if(f.p<0){f.p=0;f.vp=Math.max(0,f.vp)}
  const T=c*(.74+.42*pw*tr1)-f.vp*2.6+(ln>0?1.5*ln:3.4*ln)*(tube&&ln<0?.45:1)-(tube?.25+.25*f.tb:0);f.vx=lerp(f.vx,T,1-Math.exp(-dt*(1.25)));f.s+=(f.vx-c)*dt;
  f.pts+=dt*(tube?60:f.s<9?12:4);
  if(tube){if(!f.tb)srMsg('In the barrel! Push forward to come out','进浪管了！往前推就能钻出来',2200);f.tb+=dt;f.tm=Math.max(f.tm,f.tb)}else if(f.tb&&f.s>e+1.2){const n=Math.round(f.tb*70);if(f.tb>.5){f.pts+=n;pop(tr(`Out of the barrel! ${f.tb.toFixed(1)} s +${n}`,`钻出浪管！${f.tb.toFixed(1)} 秒 +${n}`),0,1.9,0);snd.win?.(0);splash1(.25)}f.tb=0}
  // off the lip: right up to the top and back down
  if(f.p>.88&&!tube&&f.s>e+1)f.top=1.6;else if(f.top>0){f.top-=dt;if(f.p<.55){f.top=0;f.pts+=35;pop(tr('Off the lip +35','回切 +35'),0,1.8,0);snd.cash?.()}}
  if(f.p>=lim){f.p=lim;f.vp=Math.min(0,f.vp);if(st<-.4)f.kick+=dt;if(f.kick>.5&&tube)srFall('The lip took you down','被浪唇砸下来了');else if(f.kick>.7&&f.s>e+6)srOut('You kicked out over the back','从浪背翻出去了')}else if(f.p<lim-.03)f.kick=0;
  if(f.s<b-1.0)srFall('The white water caught you','被后面的白浪卷走了');else if(f.s>21)srOut('You ran out of wave','跑到浪前面去了，浪没力了');
  if(f.xc>-82||f.zc>124)srOut('All the way to the pier','一路滑到栈桥边了')}
 else if(f.st==='fell'){f.s-=2.6*dt;f.p=Math.max(.05,f.p-dt);if(f.u>2.4)srNext()}else if(f.st==='out'){f.s+=.8*dt;f.p=lerp(f.p,.12,1-Math.exp(-dt*1.5));if(f.u>2.3)srNext()}
 // the place on the water, and how the board lies there
 srCut(f.s,f.K,H0*f.a,_srO);const v=srV(clamp(f.p,0,1.03)),z=srCr(_srO,v,0),y=srCr(_srO,v,1)+.05,zu=srCr(_srO,v-.012,0),yu=srCr(_srO,v-.012,1)+.05,l=Math.hypot(zu-z,yu-y)||1,tz=(zu-z)/l,ty=(yu-y)/l;WSP.ox=f.xc+f.s;WSP.oz=f.zc+z;const wy=waveAt(0,0,t)*.7;f.y=y+wy;srWaveSet(f.W,t,f.s,z);f.W.m.position.set(0,wy,0);
 const g=WSP.brd,fell=f.st==='fell',ps=clamp(Math.atan2(f.vp*H0*1.15,Math.max(3,f.vx)),-.75,.75);f.ps=lerp(f.ps||0,ps,1-Math.exp(-dt*8));_srZ.set(Math.cos(f.ps),Math.sin(f.ps)*ty,Math.sin(f.ps)*tz).normalize();_srY.set(0,-tz*.62+.52,ty*.62);_srX.crossVectors(_srZ,_srY).normalize();_srY.crossVectors(_srX,_srZ).normalize();_srM.makeBasis(_srX,_srY,_srZ.multiplyScalar(-1));_srQ.setFromRotationMatrix(_srM);if(go&&f.u<.05)g.quaternion.copy(_srQ);else g.quaternion.slerp(_srQ,1-Math.exp(-dt*11));g.position.set(0,fell?f.y-.25-.5*Math.min(1,f.u):f.y+.05,0);
 const tb=smooth3(e+2.2,e-.6,f.s)*(rd?1:0);f.tl=lerp(f.tl||0,tb,1-Math.exp(-dt*3.5));f.sk=lerp(f.sk||0,st,1-Math.exp(-dt*7));const p=WSP.me;if(p){if(fell){const u=Math.min(1,f.u*1.8);p.position.set(.5*u,.5*Math.sin(u*2.6)-.9*u*u,.8*u);p.rotation.set(1.3*u,.95,1.1*u);p.visible=f.u<1.4}else{p.visible=true;const up=go?1-smooth3(1.5,2.3,f.u):0;srPose(p.userData.rig,t,{low:.8+1.5*f.tl+2.6*up+.6*Math.abs(f.sk),k:-f.sk*.9,fwd:.4+ln*.6,look:.35+.3*f.tl})}}g.children[0].visible=!fell||f.u<.5;
 // water off the rail when you turn, and the line you draw
 if(!fell&&f.st!=='over'){f.rs=(f.rs||0)+dt*(26+150*Math.abs(f.sk)*(f.p>.7?1.5:1));const R=Math.random;while(f.rs>1){f.rs--;wspDrop(WSP.ox-.7*Math.cos(f.ps)+(R()-.5)*.3,f.y+.04,WSP.oz+(R()-.5)*.25,f.vx*.35+(R()-.5)*1.5,.5+R()*(1.2+2.2*Math.abs(f.sk)),(f.sk<0?-1:1)*Math.abs(f.sk)*(1+R()*2.2)+(R()-.5)*.8,.3+R()*.45,.05+R()*.15,.6)}}
 srSpray(dt);
 // the eye: behind and out in front of the face, so you see the wall and the lip; in the barrel right behind, low, looking out of it
 const P0=PR.mv,asp=WSP.asp<.8;WSP.sy=f.y+.8;wspEye(dt,{x:lerp(1.4,1.9,f.tl),y:f.y+lerp(1.05,.75,f.tl),z:lerp(-.35,.05,f.tl)},Math.PI/2-lerp(f.yo=lerp(f.yo??.9,lerp(1.12,.72,smooth3(3,11,f.s)),1-Math.exp(-dt*1.6)),.13,f.tl),lerp(asp?7.4:6.7,3.7,f.tl),lerp(.13,.035,f.tl),lerp(56,70,f.tl),1);
 f.rr=(f.rr||0)-dt;if(f.rr<0){f.rr=.34;const n=clamp(1.2-Math.abs(f.s-b)/22,.15,1)*f.a;snd.hiss(.16,420+380*f.tl,.10+.16*n,.62,170);if(f.tl>.5)snd.hiss(.2,2100,.06,.5,900)}
 if((WSP.ut=(WSP.ut||0)+dt)>.2){WSP.ut=0;srUi()}}
WSM.surf=[srStart,srTick];
PLAY.surf={P:()=>placeAt('catalina',0),start(){wspStart('surf')},cam(c,a){WSP.asp=a},down(){},move(){},score:()=>tr(`${Math.round(SRF.pts)} points`,`${Math.round(SRF.pts)} 分`),tick(dt){wspTick(dt)},quit(){if(SRF.st!=='over'&&SRF.pts>=1){SRF.st='over';MG.n=Math.round(SRF.pts);return miniEnd()}wspLeave()}};
{const f0=wspFree;wspFree=()=>{if(WSP.on&&WSP.k==='surf'){const m=SRF.W?.m;if(m){m.removeFromParent();m.geometry.dispose();m.material.dispose()}SRF.W=null;SRF.go=0;SPL.on=0;SPL.L=[];SPL.k=0;SPL.c?.remove()}f0()}}
