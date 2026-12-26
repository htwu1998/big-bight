// ───────── Landing a fish ───────── the view goes up over the rail and looks down: color deep in the blue, circles, the gaff, and over the side
// everything here lives in the rail's own frame: x along the rail, y up from the waterline, r out over the water (r = -z). r = 0 is the outer edge of the gunwale
const LAN={on:0};
// where a fish can come over the side: x, z, heading, height of the rail, and how far in you stand
for(const k in BOATS)BOATS[k].back=.30;// how far you step back with a full net
BOATS.skiff.land=[[1.36,.30,90,1.02,.52],[-1.36,.30,-90,1.02,.52]];
BOATS.party.land=[[3.36,.7,90,2.58,.42],[-3.36,.7,-90,2.58,.42],[3.36,4.4,90,2.58,.42],[-3.36,4.4,-90,2.58,.42]];
BOATS.barge.land=[[1.36,-1.75,90,1.68,.36],[-1.36,-1.75,-90,1.68,.36]];
// the sea floor stand-in for looking straight down: blue that brightens where the light shafts meet
let deepW=null;function deepSea(){if(deepW)return deepW;const m=new THREE.ShaderMaterial({uniforms:{...U,uC:{value:new THREE.Vector2()},uL:{value:new THREE.Vector2()}},vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying vec3 vP;uniform vec3 uDeep,uScat;uniform vec2 uC,uL;uniform float uDay,uT,uGrey,uNight;uniform sampler2D tN;void main(){vec2 p=vP.xz-uC;float r=length(p),a=atan(p.y,p.x)/6.28318;
 float n=texture2D(tN,vec2(a*3.+uT*.010,.13+uT*.006)).r*.6+texture2D(tN,vec2(a*7.-uT*.014,.61)).g*.4,ray=smoothstep(.44,.74,n)*smoothstep(.2,2.4,r)*exp(-r*.13);
 vec3 c=uDeep*(.10+.9*uDay)*(.92+.30*exp(-r*.16))+uScat*uDay*(1.-uGrey*.85)*ray*.26+vec3(.004,.050,.055)*uNight*exp(-length(vP.xz-uL)*.30);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});deepW=new THREE.Mesh(new THREE.CircleGeometry(900,64).rotateX(-Math.PI/2),m);deepW.renderOrder=-5;deepW.visible=false;scene.add(deepW);return deepW}
// white water where a fish breaks the top
let boilG=null;function boilUp(){if(boilG)return boilG;const m=new THREE.ShaderMaterial({uniforms:{uT:U.uT,tN:U.tN,uDay:U.uDay,uA:{value:0},uR:{value:.4}},transparent:true,depthWrite:false,vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vU;uniform float uT,uDay,uA,uR;uniform sampler2D tN;void main(){float d=length(vU);vec2 q=vU*.55;float n=texture2D(tN,q*1.1+vec2(uT*.03,-uT*.02)).r,m=texture2D(tN,q*2.3-uT*.03).g,f=texture2D(tN,q*6.1+uT*.05).b;
 float lace=1.-smoothstep(.02,.11,abs(n-m)+.05*(f-.5)),ring=smoothstep(uR+.12,uR-.04,d)*smoothstep(uR-.50,uR,d),core=smoothstep(uR*.62,0.,d);float fine=.55+.9*(f-.3);float a=clamp(lace*(ring*1.1+core*.22)+smoothstep(.62,.95,core*.34+f*.55)*.7,0.,1.)*fine*uA*smoothstep(1.,.70,d);gl_FragColor=vec4(vec3(.93,.97,.98)*(.10+.95*uDay),clamp(a,0.,.92));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});boilG=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,1).rotateX(-Math.PI/2),m);boilG.renderOrder=3;boilG.visible=false;scene.add(boilG);return boilG}
// ── the gaff and the net ── each is as long as the job needs and keeps that length. The origin is the bend of the hook, or the middle of the hoop; +z runs up the pole
const LTOOL={};
function landTool(net,len=2.2,rad=.27,k=1){const K=(net?'n':'g')+len.toFixed(1)+rad.toFixed(2)+k.toFixed(1);if(LTOOL[K])return LTOOL[K];const g=new THREE.Group(),o=net?rad:.05,P=len-o,cyl=(a,b,h,z,m)=>add(g,new THREE.CylinderGeometry(a,b,h,18).rotateX(Math.PI/2),m,0,0,z),gr=std('#22272b',{roughness:.92}),al=std('#c9d2d6',{metalness:.85,roughness:.22,envMapIntensity:1.4});
 cyl(.0165,.0145,P,o+P/2,net?al:std('#f2efe4',{roughness:.3,envMapIntensity:1.1}));cyl(.0195,.0195,Math.min(.62,P*.3),len-Math.min(.62,P*.3)/2-.02,gr);cyl(.0195,.0195,.30,o+P*.42,gr);cyl(.019,.021,.03,len,gr);
 if(net){add(g,new THREE.TorusGeometry(rad,.0085,10,56).rotateX(Math.PI/2),al);for(const s of [-1,1]){const y=add(g,new THREE.CylinderGeometry(.008,.008,.17,10),al,s*.042,0,rad+.055);y.rotation.set(Math.PI/2,0,s*.42)}
  // the bag hangs by its own weight and closes around whatever lies in it: see bagDraw
  const nu=30,nv=11,v=new Float32Array(nu*(nv+1)*3),ix=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)ix.push(j*nu+i,(j+1)*nu+(i+(j%2?1:0))%nu,j*nu+i,(j+1)*nu+(i+(j%2?0:nu-1))%nu);const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(v,3));bg.setIndex(ix);const bag=new THREE.LineSegments(bg,new THREE.LineBasicMaterial({color:'#eef4ee',transparent:true,opacity:.92}));bag.frustumCulled=false;g.userData.bag=bag;g.userData.nu=nu;g.userData.nv=nv}
 else{const c=new THREE.CatmullRomCurve3([V3(0,0,.07),V3(0,0,-.02),V3(0,.01,-.10),V3(0,.055,-.145),V3(0,.105,-.12),V3(0,.12,-.055)].map(p=>p.multiplyScalar(k)));add(g,new THREE.TubeGeometry(c,30,.0054*Math.sqrt(k),10),std('#e4eaed',{metalness:1,roughness:.12,envMapIntensity:1.6}));cyl(.0175,.0175,.16,o+.10,gr)}
 g.traverse(o=>{if(o.geometry)o.geometry.userData.keep=1;if(o.material)o.material.userData.keep=1});shady(g);if(g.userData.bag)g.userData.bag.castShadow=false;g.userData.len=len;return LTOOL[K]=g}
// C = middle of the hoop, d = up the pole, N = the way the mouth faces, B = where the bag's bottom is, X = the fish's axis, ax, az, bt = half its length, width and thickness
const _bA=V3(),_bE=V3(),_b1=V3(),_b2=V3(),_bR=V3(),_bS=V3(),_bQ=V3();
function bagDraw(T,rad,C,d,N,B,X,ax,az,bt){const {bag,nu,nv}=T.userData,P=bag.geometry.attributes.position,w=ez(clamp(N.y,0,1));_bE.crossVectors(N,d);_b1.set(0,0,1).lerp(d,1-w);_b1.normalize();_b2.copy(X);_b2.y*=.3;if(_b2.dot(_bE)<0)_b2.negate();_b2.lerp(_bE,1-w).normalize();
 for(let i=0;i<nu;i++){const a=i/nu*6.2832,c=Math.cos(a),s=Math.sin(a);_bR.copy(C).addScaledVector(d,c*rad).addScaledVector(_bE,s*rad);_bS.copy(B).addScaledVector(_b1,c*az).addScaledVector(_b2,s*ax);const gap=_bR.distanceTo(_bS);_bQ.copy(_bR).lerp(_bS,.42);_bQ.y-=gap*.13;_bQ.addScaledVector(_bA.copy(_bR).sub(C),.10);
  for(let j=0;j<=nv;j++){const v=j/nv,i0=j*nu+i;if(v<=.72){const t=v/.72,q=1-t;P.setXYZ(i0,q*q*_bR.x+2*q*t*_bQ.x+t*t*_bS.x,q*q*_bR.y+2*q*t*_bQ.y+t*t*_bS.y,q*q*_bR.z+2*q*t*_bQ.z+t*t*_bS.z)}else{const t=(v-.72)/.28*1.45,k=Math.cos(t);P.setXYZ(i0,B.x+(_bS.x-B.x)*k,B.y+(_bS.y-B.y)*k-bt*Math.sin(t),B.z+(_bS.z-B.z)*k)}}}P.needsUpdate=true}
// where the outside edge of the rail really is, x along it: hulls get narrower toward the bow. null = nothing there
const edgeC={};function railEdge(x){const L=LAN,k=G.boat+L.s.slice(0,3)+x;if(k in edgeC)return edgeC[k];const R=new THREE.Raycaster(),B=boatG,d=V3(0,-1,0).transformDirection(L.g.matrixWorld);let e=null;if(B)for(let z=-.16;z<1&&e===null;z+=.04){R.set(L.g.localToWorld(V3(x,L.cap+.5,z)),d);R.far=.72;if(R.intersectObject(B,true).some(h=>h.object.visible&&!h.object.isInstancedMesh))e=z}return edgeC[k]=e}
// a tube on the rail that carries the rod while both your hands are on the net or the gaff
function rodTube(){if(LAN.tube)return LAN.tube;const g=new THREE.Group(),m=std('#c9d2d6',{metalness:.9,roughness:.2,envMapIntensity:1.4});m.side=THREE.DoubleSide;add(g,new THREE.CylinderGeometry(.027,.024,.24,18,1,true),m,0,.10,0);add(g,new THREE.TorusGeometry(.027,.005,8,20).rotateX(Math.PI/2),m,0,.22,0);shady(g);return LAN.tube=g}
// how this fish comes aboard
function landWay(c){const D=fish3d(c.sp).userData,len=inches(c.sp,c.w)*.0254,span=len*(D.ray?1.25:D.len);return SP[c.sp].protect&&c.w>18?'side':span>1.45?'tie':useNet(c)&&len<.98?'net':'gaff'}
function landSpot(){const L=BOATS[G.boat].land;if(!L)return null;const a=G.hdg+G.az;let b=null,m=1e9;for(const q of L){const v=Math.abs(nrm(q[2]*Math.PI/180-a))*2.2+Math.hypot(q[0]-G.cx,q[1]-G.cz)*.35;if(v<m){m=v;b=q}}return b}
const _l0=V3(),_l1=V3(),_l2=V3(),_l3=V3(),_lm=new THREE.Matrix4(),_lq=new THREE.Quaternion(),_lq2=new THREE.Quaternion();
// get the people ready while the fish is still coming up, so the cut is smooth
function lsCast(){const crew=hasMate(G.boat),key=crew+JSON.stringify(S.look)+PPL.ok;if(LAN.cast===key)return;for(const g of [LAN.gf,LAN.an])if(g)freeP(g);const mk=(look,pose)=>person(look,pose);LAN.cast=key;const gg=LAN.gf=new THREE.Group(),b=LAN.gb=mk(crew?DH.look():S.look,'stand');gg.add(b);shady(gg);LAN.an=angler(1,S.look,7);shady(LAN.an);if(!crew)LAN.an.children[0].visible=false;LAN.an.userData.ln.visible=false;LAN.crew=crew}
const ez=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},seg3=(t,a,b)=>ez((t-a)/(b-a));
// a smooth way through keys of [time 0..1, x, y, z]
function keyPath(K,u,o){let i=1;while(i<K.length-1&&u>K[i][0])i++;const a=K[i-1],b=K[i],p=K[i-2]||a,n=K[i+1]||b,h=b[0]-a[0],t=clamp((u-a[0])/h,0,1),t2=t*t,t3=t2*t,f=j=>{const m0=i>1?(b[j]-p[j])/(b[0]-p[0])*h:0,m1=i<K.length-1?(n[j]-a[j])/(n[0]-a[0])*h:0;return(2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[j]+(t3-t2)*m1};return o.set(f(1),f(2),f(3))}
// a place on the fish's middle line, c = how far behind the nose (in lengths), v = above it, as it is bent right now. The skin is bent by the graphics card the same way (SWGL in 74-fish3d)
const fishAt=(o,len,c,v,b)=>{const f=b*(c-PIV),s=Math.abs(b)<1e-3;return o.set(s?-c:-PIV-Math.sin(f)/b,v,s?0:(1-Math.cos(f))/b).multiplyScalar(len)};
// nose direction X, back direction Y -> the fish's turn. The nose is at the fish's own origin, tail toward -x
function fishTurn(q,X,Y){const x=_l0.copy(X).normalize(),z=_l1.crossVectors(x,Y).normalize(),y=_l2.crossVectors(z,x);return q.setFromRotationMatrix(_lm.makeBasis(x,y,z))}
function lsStart(){if(!PPL.ok||!POV.d.boat||calmUI.matches||!landSpot())return false;const c=G.catch,s=landSpot(),way=landWay(c),fm=fish3d(c.sp),D=fm.userData,len=inches(c.sp,c.w)*.0254;lsCast();
 const slow=clamp(Math.log(1+c.w)/4.5,.2,1),net=way==='net',cap=s[3],dk=BOATS[G.boat].deck,cs=s[5]||(s[2]>0?1:-1),up=clamp((cap-1)/1.6,0,1),low=way==='tie'||way==='side',Tc=net?(c.w<2.6?1.3:1.6):lerp(1.85,2.6,slow),hold=net?.42:low?.2:lerp(.36,.55,slow),lift=low?.2:(net?1.15:1.30)+up*.75+slow*.15,end=low?1.7:net?.50:.55;
 Object.assign(LAN,{on:1,t:0,c,way,net,low,cs,fm,D,len,s,cap,inn:s[4],dk,Tc,Ts:Tc,Tl:Tc+hold,lift,T:Tc+hold+lift+end,dir:-cs,hit:0,top:0,set:0,skip:0,clr:U.uClr.value,bl:0,hid:[],bh:(D.ray?.07:(ART[c.sp]?.h||.26)*.46)*len,th:0,vth:0,sw:0,vsw:0,jx:0,jv:0,feet:{},lean:.1,bs:0,bv:0,w:0,sg:undefined,s0:undefined,c1:null,v1:null,ax:0,ay:0,az:0,over:0,my:undefined,hy:undefined,hd:undefined,gy:undefined,pl:0,fl:0,shk:0,bm:null,dn:0,at:null,hv:null,curl:1,arc:0});
 const g=LAN.g||(LAN.g=new THREE.Group());g.clear();g.position.set(s[0],0,s[1]);g.rotation.set(0,-s[2]*Math.PI/180,0);rig.add(g);LAN.gf.position.set(-.40*cs,dk,LAN.inn);LAN.gf.rotation.y=-.10*cs;LAN.gf.visible=true;g.add(LAN.gf);
 // the rod: in your hands with a crew aboard, otherwise standing in the rail while you use both hands
 const solo=!LAN.crew;LAN.an.children[0].visible=!solo;LAN.an.position.set((solo?-1.0:-1.22)*cs,solo?cap-.83:dk,solo?.12:LAN.inn);LAN.an.rotation.y=(solo?-.12:-.34)*cs;Object.assign(LAN.an.userData,{pull:.75,want:.85,pitch:solo?.92:.50,wp:solo?.92:.50,wet:1});g.add(LAN.an);g.updateMatrixWorld(true);
 {const ex=railEdge(LAN.an.position.x)??0;if(solo){const a=LAN.an.userData.pitch,z=ex+.13,y=cap,T=1.04*LAN.an.userData.tall,b=.27;LAN.an.position.y=y+b*Math.sin(a)-T;LAN.an.position.z=z-b*Math.cos(a)+.16;const t=rodTube();t.position.set(LAN.an.position.x+.03,y,z);t.rotation.set(a-Math.PI/2,LAN.an.rotation.y,0,'YXZ');g.add(t)}else LAN.an.position.z=Math.max(LAN.inn,ex+LAN.inn)}
 if(!LAN.ln){LAN.ln=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3)),new THREE.LineBasicMaterial({color:'#dfe9ea',transparent:true,opacity:.75}));LAN.ln.frustumCulled=false;LAN.ln.renderOrder=8}g.add(LAN.ln);if(!LAN.lw){LAN.lw=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)),new THREE.LineBasicMaterial({color:'#7fb4bd',transparent:true,opacity:.34,depthTest:false}));LAN.lw.frustumCulled=false;LAN.lw.renderOrder=1}g.add(LAN.lw);
 lsPlan();if(LAN.tool){g.add(LAN.tool);if(net)g.add(LAN.tool.userData.bag)}
 fm.removeFromParent();G.fm=fm;g.add(fm);fm.visible=true;fm.scale.setScalar(len);fm.traverse(o=>{if(o.material)o.renderOrder=0});
 // clear the deck where you are working
 for(const m of W3.crew||[]){_l0.copy(m.g.position).sub(V3(s[0],0,s[1]));if(m.hand||Math.hypot(_l0.x,_l0.z)<1.7){LAN.hid.push([m.g,m.g.visible]);m.g.visible=false}}
 if(!LAN.cam)LAN.cam=new THREE.PerspectiveCamera(50,1,.05,9000);U.uClr.value=1;$('fishv').classList.add('cine');deepSea().visible=true;W3.under.visible=false;boilUp().visible=false;g.updateMatrixWorld(true);return true}
function lsOff(){if(!LAN.on)return;LAN.on=0;$('fishv').classList.remove('cine');for(const [g,v] of LAN.hid)g.visible=v;LAN.g?.removeFromParent();LAN.fm?.removeFromParent();G.fm=null;fishU.uSea.value.x=0;fishStill();U.uClr.value=LAN.clr;if(deepW)deepW.visible=false;if(boilG)boilG.visible=false;W3.under.visible=true}
// spray at a place in the rail's frame
function lsSplash(x,z,n,big){splashAt(LAN.g.localToWorld(_l3.set(x,0,z)),n,big)}
// ── the plan ── worked out once, before the first picture. x along the rail, y up from the water, z inboard. The fish swims past nose first toward whoever holds the rod.
// AN = where it is taken (on the fish, behind the head for a gaff), K = the way of the hook's point or of the hoop from the moment it has the fish, A0 = where the pole passes over the rail, in the lower hand
function lsPlan(){const L=LAN,{cs,cap:c,dk,len,net,D,bh}=L,bx=-.40*cs;L.rs=net?.66+len*.10:.62+Math.min(.34,len*.24);L.rad=clamp(.20+len*.17,.25,.37);L.dep=L.rad*.95+.20;L.hk=clamp(.75+len*.35,.85,1.5);L.ha=D.ray?.30:.25;
 L.back=clamp(Math.abs(L.s[0])-L.inn-.25,0,net?.30:.42);L.side=net?0:.16*clamp(L.back/.3,0,1);const zi=Math.min(net?.40:.57,L.inn+L.back-(net?.40:.36));L.A0=V3(bx+.24*cs,Math.max(c+.22,dk+.98),-lerp(.10,.02,clamp((c-1)/1.6,0,1)));
 const hang=len*(1-L.ha)*(D.bill?1.12:1.02);
 if(L.way==='side'){L.tool=null;return}
 if(net){const bot=L.dep+L.rad*.25;L.K=[[0,.06*cs,-.20,-L.rs],[.20,.06*cs,.12,-L.rs+.06],[.58,.03*cs,c+bot*.44+.04,-.34],[.78,.05*cs,c+bot*.56+.08,.05],[1,.12*cs,Math.max(dk+bot+.16,c*.5+dk*.5+.62),zi]];L.end=V3(-.80*cs,.52,.20).normalize()}
 else{const y1=Math.max(dk+.10+hang,dk+.92);L.K=[[0,0,0,-L.rs+.02],[.14,.02*cs,.16,-L.rs+.10],[.56,.02*cs,c+.16+hang*.38,-.27],[.82,.06*cs,Math.max(y1,c+.18+hang*.60),zi*.66],[1,.12*cs,y1,zi]];L.end=V3(-.46*cs,.90,-.06).normalize()}
 const far=L.A0.distanceTo(V3(0,-.12,-L.rs-.16));L.PL=far+.60;L.tool=landTool(net,L.PL,L.rad,L.hk);
 // hand over hand: how much pole goes through the hands, cut into whole pulls so that both hands hold it at the end
 const smin=net?L.rad+.14:.36,go=Math.max(0,far-smin-.05);L.smin=smin;L.far=far;L.pulls=Math.round(go/.46)/2;L.go=go}
// ── the fish before it is taken ── up from the deep in circles that get smaller, timed so that it passes the rail nose first and on its side
function lsSwim(q,wy,P,X,Y){const L=LAN,{len,D,dir,bh,rs}=L,k=clamp(q/L.Ts,0,1),e=ez(k),turns=SP[L.c.sp].style==='dig'?.35:lerp(1.05,1.5,clamp(len-.5,0,1)),ph=-Math.PI/2-dir*(1-k)*turns*2*Math.PI*(1+.15*(1-k)),R=lerp(1.15,.42,e)*clamp(.7+len*.4,.8,1.35),dep=lerp(3.3,.06+bh*.9,Math.pow(e,.8)),ln=D.ray?0:D.flat?1.45:lerp(.55,1.15,e),c=Math.cos(ph),n=Math.sin(ph);
 P.set(c*R,wy-dep,-(rs+R)-n*R);X.set(-n*dir,lerp(.75,.10,e),-c*dir);Y.set(-c*Math.sin(ln),Math.cos(ln),n*Math.sin(ln));const w=q-L.Ts;if(w>0)P.x+=dir*(L.net?.46:.10)*(1-Math.exp(-w*4.4));return k}
// tail beats, kicks and curls: how bent it is at this moment
function lsBend(w){const L=LAN,{len,Ts}=L,f=clamp(3/Math.sqrt(clamp(len,.25,2.4)),1.9,5)*6.283;let b,am,sp;if(w<0){const k=1+w/Ts;b=-L.dir*lerp(.30,.80,ez(k))*clamp(len*.8,.4,1);am=lerp(.09,.13,k);sp=lerp(8,13,k);L.fl=0}
 else{const fl=L.fl=(L.low?1.1:1.15)*Math.exp(-w*(L.net?1.9:1.5))+(L.low?.35:.5)*Math.pow(Math.max(0,Math.sin(w*2.3)),3)*Math.exp(-w*.35);b=Math.sin(w*f)*fl;am=.05+.10*Math.exp(-w*1.7);sp=22;if(L.net){const k=ez(w/.45);b=lerp(b,L.dir*L.curl+b*.42,k)}}
 if(L.D.ray||L.D.flat)b*=.45;return{b:clamp(b,-1.5,1.5),am,sp,f}}
const _k0=V3(),_k1=V3(),_kd=V3(),_kn=V3(),_kb=V3(),_kh=V3(),_ka=V3(),_kf=V3();
function lsDraw(dt){const L=LAN,s=G.t,q=L.t=G.land,{len,D,fm,Ts,Tl,net,low,cs,dk,bh}=L,c=L.cap,wide=G.W>G.H,e=1-Math.exp(-dt*6),t=q-Ts,u=clamp((q-Tl)/L.lift,0,1),up=low?0:lerp(u,ez(u),.65);
 if(L.skip&&q<L.T-.02)G.land=L.T;
 const y0=waveAt(0,0,s),calm=BOATS[G.boat].roll;rig.position.y=lerp(rig.position.y,y0*.82*calm,e);rig.rotation.x=lerp(rig.rotation.x,0,e*.4);rig.rotation.z=lerp(rig.rotation.z,clamp((waveAt(1.1,0,s)-waveAt(-1.1,0,s))/2.2*.34,-.05,.05)*calm,e*.4);L.g.updateMatrixWorld(true);
 // the water right beside the rail, in the rail's frame
 const wc=L.g.localToWorld(_l3.set(0,0,-.8)),wy=waveAt(wc.x,wc.z,s)-rig.position.y;fishU.uSea.value.set(1,wy+rig.position.y+.02,1-clamp(G.w.cover*.8+G.w.rain,0,.9),0);
 // ── the fish on its own ──
 const P=V3(),X=V3(),Y=V3(),bd=lsBend(t),b=bd.b,qs=new THREE.Quaternion(),qh=new THREE.Quaternion(),pos=V3();lsSwim(q,wy,P,X,Y);if(t>0){X.y+=.07*Math.sin(s*7)*Math.exp(-t*1.4)}fishTurn(qs,X,Y);
 fishU.uBd.value=b;fishU.uPh.value=(L.ph=(L.ph||0)+dt*bd.sp*clamp(1.1/Math.sqrt(clamp(len,.25,3)),.6,1.7));fishU.uAm.value=t>0?bd.am*(1-.7*u):bd.am;fishU.uBr.value=.5+.5*Math.sin(s*5.5);fishU.uLit.value=(LITUP[L.c.sp]||0)*(q<Tl?1:Math.max(0,1-u));
 const mid=(o,qq)=>o.copy(P).sub(fishAt(_kf,len,L.ha,0,b).applyQuaternion(qq));mid(pos,qs);
 // ── the tool ── C = the hook's hold or the middle of the hoop, d = up the pole, N = how it is turned
 const C=_k0,d=_kd,N=_kn;if(L.tool){const K=L.K,k1=K[1][0];
  if(t<0){const rd=seg3(t,-1.15,-.42),wob=.03*Math.sin(s*2.1)*(1-rd);if(net){const dip=seg3(t,-.62,-.16);C.set((.16-.10*dip)*cs,lerp(lerp(.60,.34,rd)+wob,wy-.20,dip),lerp(-L.rs*.72,-L.rs,rd))}
    else{const dip=seg3(t,-.34,-.12),pl=clamp((t+.12)/.12,0,1)**2;C.set(lerp(.10*cs,P.x*.3,rd),lerp(lerp(.62,.24,rd)+wob,wy-.14,dip),lerp(-L.rs*.7,-L.rs-.30,rd));/* the last pull goes to where the fish is at that moment */fishAt(_kf,len,L.ha,bh/len*.35,b).applyQuaternion(qs).add(pos);C.lerp(_kf,pl)}}
  else{const v=q<Tl?k1*ez(t/(Tl-Ts)):lerp(k1,1,up);keyPath(K,low?Math.min(v,k1):v,C);if(!net){if(!L.hit)L.at=fishAt(_kf,len,L.ha,bh/len*.35,b).applyQuaternion(qs).add(pos).clone();/* from the very place it was taken */C.lerp(L.at,1-ez(t/.22))}else C.y+=wy*(1-ez(t/.6))}
  // it pulls back: the pole gives and comes up again
  L.jv+=(-L.jx*190-L.jv*11)*Math.min(dt,.04);L.jx+=L.jv*Math.min(dt,.04);const jk=t>0?L.jx+L.fl*.016*Math.sin(t*bd.f+1):0;C.y-=jk;C.x+=jk*.4*L.dir;
  const w=L.w=t<=0||low?0:Math.max(L.w||0,ez((C.y-(L.A0.y-L.smin*.8-.62))/.66));/* the lower hand has a place of its own: over the rail first, then it comes up with the fish. The pole runs through it *//* it leans in over the shoulder while the fish is outside, and stands up as he steps back */const ed=_kh.set(net?-.15*cs:0,.74,.66).lerp(L.end,seg3(u,net?.42:.50,.90)).normalize();_ka.copy(C).addScaledVector(ed,L.smin);d.copy(L.A0).lerp(_ka,w).sub(C);const sg=d.length();d.normalize();
  L.sg=t<=0?sg:Math.min(L.sg??sg,sg);if(t>=0&&!L.hit)L.s0=L.sg;
  const T=L.tool;if(net){const ro=low?0:seg3(q,Tl-.12,Tl+L.lift*.50);N.set(cs*(1-ro),ro,0);N.addScaledVector(d,-N.dot(d)).normalize();T.position.copy(C);T.quaternion.setFromRotationMatrix(_lm.makeBasis(_l0.crossVectors(N,d),N,d))}
  else{N.set(0,-.35,1);N.addScaledVector(d,-N.dot(d)).normalize();T.quaternion.setFromRotationMatrix(_lm.makeBasis(_l0.crossVectors(N,d),N,d));T.position.copy(C).addScaledVector(N,-.085*L.hk).addScaledVector(d,.10*L.hk)}
  // how fast it is moving, for what hangs from it
  const h=Math.max(dt,.004);_l0.copy(C).sub(L.c1||(L.c1=C.clone())).divideScalar(h);L.c1.copy(C);const v0=L.v1||(L.v1=_l0.clone()),ax=clamp((_l0.x-v0.x)/h,-16,16),ay=clamp((_l0.y-v0.y)/h,-16,16),az=clamp((_l0.z-v0.z)/h,-16,16);v0.copy(_l0);const E=1-Math.exp(-dt*18);L.ax=lerp(L.ax||0,ax,E);L.ay=lerp(L.ay||0,ay,E);L.az=lerp(L.az||0,az,E)}
 // ── the fish on the hook ── it hangs from where the hook went in, swings, and slides over the rail
 if(t>=0&&L.tool&&!net){const tl=len*(1-L.ha)*(D.bill?1.1:1),lp=len*.45+.18,w2=9.8/lp,eq=Math.atan2(bh*.6,len*.19)*.8;for(let r=Math.min(dt,.2);r>1e-4;r-=.012){const h=Math.min(r,.012);L.vth+=(w2*(eq-L.th)-1.5*L.vth+L.az/lp*.8+L.fl*2.4*Math.sin(t*bd.f*.5))*h;L.th+=L.vth*h;L.vsw+=(-w2*L.sw-1.4*L.vsw+L.ax/lp*.8+L.fl*3*Math.sin(t*bd.f*.5+1))*h;L.sw+=L.vsw*h}L.sw=clamp(L.sw,-.6,.6);
   // the rail is in the way until the tail is over it; once inside, the tail stays inside
   let lo=-.12,hi=.9;const top=c+bh*.8+.02;if(C.z>-.06){const dy=C.y-top,dz=C.z+.05,reach=Math.hypot(dy,dz);if(!L.over){if(dy>0&&reach<tl)lo=Math.max(lo,Math.atan2(dz,dy));else if(dz>.10)L.over=1}if(u>.86&&!L.over)L.over=1;if(L.over)hi=Math.min(hi,Math.asin(clamp((C.z-.16)/tl,0,.95)))}if(L.th<lo){L.th=lo;L.vth=Math.max(0,L.vth)}if(L.th>hi){L.th=lerp(L.th,hi,1-Math.exp(-dt*14));L.vth=Math.min(0,L.vth)}
   const S=Math.sin(L.sw),Q=Math.cos(L.sw);X.set(S,Math.cos(L.th)*Q,Math.sin(L.th)*Q);Y.set(0,Math.sin(L.th),-Math.cos(L.th));fishTurn(qh,X,Y);const h=Math.max(.16*seg3(t,0,.3)*(low?1.5:1),low?0:ez((C.y-wy)/(tl*.75)));qs.slerp(qh,h);pos.copy(C).sub(fishAt(_kf,len,L.ha,bh/len*.35,b).applyQuaternion(qs))}
 // ── the fish in the net ── it swims in, sinks to the bottom of the bag and curls up there. The bag closes around it
 const B=_kb;if(net){const Ny=clamp(N.y,0,1),bt=Math.max(.02,bh*(D.ray?.8:.55)),ws=1-seg3(q,Tl-.10,Tl+.30),k=ez(t/.45),g1=Math.min(dt,.05);L.bv+=(-L.bs*120-L.bv*9-L.ay*.9)*g1;L.bs=clamp(L.bs+L.bv*g1,-.07,.09);const dep=L.dep+L.bs;B.copy(C);B.y-=dep+L.rad*.5*(1-Ny);B.addScaledVector(N,-(1-Ny)*.14);_k1.copy(C).addScaledVector(N,-L.dep*.80);_k1.y-=.05+.03*Math.sin(s*3);B.lerp(_k1,ws);
   const on=seg3(B.z,-.40,-.20)*(1-seg3(B.z,.20,.36));B.y=lerp(B.y,Math.max(B.y,c+.05+bt),on);if(L.fl)B.y+=L.fl*.018*Math.sin(t*bd.f);
   const fit=len*.5/(L.rad*1.1),ti=clamp((fit-.9)*1.0,0,.95);L.curl=clamp(1.15-ti,.25,1)*.95;X.set(L.dir*Math.cos(ti),-Math.sin(ti)-.02,.10);D.ray?Y.set(0,1,0):Y.set(0,.10,-1);fishTurn(qh,X,Y);const M=_l3.copy(B);M.y+=bt*.7+Math.sin(ti)*len*.30;const m0=fishAt(_kf,len,.44,0,b).applyQuaternion(qs).add(pos).clone();if(t>0){qs.slerp(qh,k);m0.lerp(M,k);pos.copy(m0).sub(fishAt(_kf,len,.44,0,b).applyQuaternion(qs))}
   X.set(1,0,0).applyQuaternion(qs);const empty=1-k;bagDraw(L.tool,L.rad,C,d,N,B,X,lerp(Math.min(len*.46*Math.cos(ti)+.03,L.rad*1.05),L.rad*.55,empty),lerp(Math.max(.07,bh*1.1+.03),L.rad*.5,empty),lerp(bt+.05,.06,empty));L.tool.userData.bag.material.color.setRGB(.93,.96,.93).multiplyScalar(lerp(.10,1,U.uDay.value))}
 fm.quaternion.copy(qs);fm.position.copy(pos);const nose=fishAt(_kf,len,0,0,b).applyQuaternion(qs).add(pos).clone(),M=fishAt(_kf,len,.45,0,b).applyQuaternion(qs).add(pos).clone(),tail=fishAt(_kf,len,.95,0,b).applyQuaternion(qs).add(pos).clone();
 lsBody(dt,t,u,d,C,M,nose,bd);
 // ── the strike ──
 if(t>-.5&&!L.top){L.top=1;L.bl=.8;lsSplash(M.x,M.z,14,.6);snd.splash(.45)}
 if(t>=0&&!L.hit){L.hit=1;L.bl=1.1;L.jv=net?.5:1.5;lsSplash(tail.x,tail.z,net?26:44,net?.8:1.1);L.shk=net?.5:1;if(L.tool){snd.thud(clamp(.3+L.c.w/90,.3,.9),clamp(105-L.c.w*.4,50,105));buzz([40,30,90])}}
 if(L.hit&&t<(low?1.4:.8)&&tail.y<wy+.15&&Math.random()<dt*8){lsSplash(tail.x,tail.z,13,.8);snd.splash(.3)}
 // water runs off it on the way up
 if(u>.10&&u<.97&&Math.random()<dt*28){const p=net&&Math.random()<.6?_l3.copy(B).add(_l1.set(rnd(-.1,.1),-.04,rnd(-.08,.08))):_l3.copy(M).lerp(tail,rnd(.2,1));dripAt(L.g.localToWorld(p))}
 if(u>=1&&!low&&!L.dn){L.dn=1;snd.thud(clamp(.25+L.c.w/110,.25,.7),clamp(120-L.c.w*.4,56,120));buzz(40)}
 L.bl=Math.max(0,L.bl-dt*.9);{const o=boilG,v=L.bl;if(M.y<wy+.25)L.bm=[lerp(M.x,tail.x,.7),lerp(M.z,tail.z,.7)];o.visible=v>.01&&!!L.bm;if(o.visible){const w=L.g.localToWorld(_l3.set(L.bm[0],0,L.bm[1]));o.position.set(w.x,waveAt(w.x,w.z,s)+.03,w.z);o.scale.setScalar(clamp(1.1+len*.8,1.3,2.8));o.material.uniforms.uA.value=Math.min(.85,v);o.material.uniforms.uR.value=lerp(.92,.45,clamp(v,0,1))}}
 // ── rod and line ──
 {const an=L.an,w=an.userData,on=t>0;w.want=on?.12:.80+.10*Math.sin(s*5);w.wp=an.children[0].visible?.50:.92;poseMate(an,dt);const g=w.blank.geometry.attributes.position,Q=(w.N-1)*w.SD;_l0.set(0,0,0);for(let j=0;j<w.SD;j++)_l0.add(_l1.fromBufferAttribute(g,Q+j));_l0.divideScalar(w.SD);const tip=L.g.worldToLocal(an.localToWorld(_l0.clone())),pa=L.ln.geometry.attributes.position,via=L.way==='side'&&L.hv,sag=(on&&!via?.10:0)*tip.distanceTo(nose);for(let i=0;i<12;i++){const f=i/11,g=Math.sin(Math.PI*f)*sag;if(via){const a=f<.5?tip:L.hv,o=f<.5?L.hv:nose,k=f<.5?f*2:f*2-1;pa.setXYZ(i,lerp(a.x,o.x,k),lerp(a.y,o.y,k),lerp(a.z,o.z,k))}else pa.setXYZ(i,lerp(tip.x,nose.x,f),lerp(tip.y,nose.y,f)-g,lerp(tip.z,nose.z,f))}pa.needsUpdate=true;/* the last part is under water and still seen */const a=via?L.hv:tip,k=clamp((a.y-wy)/Math.max(.01,a.y-nose.y),0,1),lp=L.lw.geometry.attributes.position;L.lw.visible=nose.y<wy-.03;lp.setXYZ(0,lerp(a.x,nose.x,k),wy,lerp(a.z,nose.z,k));lp.setXYZ(1,nose.x,nose.y,nose.z);lp.needsUpdate=true}
 lsCam(dt,t,u,M,wy,wc);
 const o1=lineOut();o1.visible=false;rodG.visible=false;if(lureMesh)lureMesh.visible=false;W3.lion.visible=false;for(const g of W3.gulls)g.visible=false;drawMates(dt);for(const m of W3.crew||[])if(m.g.visible)poseMate(m.g,dt);
 const sp3=L.g.localToWorld(_l3.set(0,c,-.3));sunAt(sp3.x,sp3.y,sp3.z);paint(L.cam)}
const c0=()=>LAN.c;
// ── whoever holds the pole ── feet planted, back and knees do the work, and the hands are always on the pole: one pulls while the other reaches down for the next grip
function lsBody(dt,t,u,d,C,M,nose,bd){const L=LAN,{cs,dk,net,low,gb,gf}=L,c=L.cap,s=G.t,r=gb.userData.rig,K=gb.scale.x,bx=(-.40+L.side*(low||!L.tool?0:seg3(u,.40,.85)))*cs,bk=low||!L.tool?0:seg3(u,.52,.92),e=1-Math.exp(-dt*9),lead=cs>0?'L':'R',rear=cs>0?'R':'L';
 const th=L.tool?lerp(.16,net?.30:.40,bk):.1;L.gy=lerp(L.gy??-cs*th,-cs*th,e);gf.position.set(bx,dk,L.inn+L.back*bk+(t>0&&t<.5&&!low?-.03*Math.sin(t*6.28):0));gf.rotation.y=L.gy;gf.updateMatrixWorld(true);const inv=v=>gf.worldToLocal(L.g.localToWorld(v.clone())).divideScalar(K),dir=v=>v.clone().transformDirection(L.g.matrixWorld).transformDirection(_lm.copy(gf.matrixWorld).invert());
 let gl,gr,open=[0,0],ph=0,pull=0;
 if(L.tool){const go=L.go,n=L.pulls,tp=n?Math.max(.2,(L.s0??L.sg)-L.smin)/n:1,st=n?.62*tp:.46,off=(f,i)=>{f-=Math.floor(f);if(!n)return i?.46:0;if(f<.62)return f/.62*st;const v=(f-.62)/.38;open[i]=Math.sin(Math.PI*v);return st*(1-ez(v))};ph=t>0&&n?((L.s0??L.sg)-L.sg)/tp:0;pull=Math.sin(ph*Math.PI*4);
  const s1=clamp(L.sg+off(ph,0)+(n?0:Math.max(0,(L.s0??L.sg)-L.sg)*.6),L.smin,L.PL-.06),s2=clamp(L.sg+off(ph+.5,1)+(n?0:Math.max(0,(L.s0??L.sg)-L.sg)*.6),L.smin,L.PL-.06);gl=s1;gr=s2}
 const o=L.tool?L.tool.position:nose,pt=v=>_l3.copy(o).addScaledVector(d,v);let a,b2;if(L.tool){a=inv(pt(gl));b2=inv(pt(gr))}else{L.hv=(L.hv||V3()).copy(L.A0).add(_l1.set(.02*Math.sin(s*3),-.02+.03*Math.sin(s*2.2),-.02));a=inv(L.hv);L.hr=c-dk>.8;b2=inv(L.hr?V3(-.66*cs,c+.035,.07):_l1.copy(L.hv).add(V3(-.05*cs,.26,.10)))}
 // bend as far as the hands need, and no further
 let nd=0,nb=1e9;for(let v=-.16;v<1.05;v+=.05){const sy=1.42-.47*(1-Math.cos(v)),sz=-.47*Math.sin(v)+v*.12,z=Math.max(0,Math.hypot(a.x,a.y-sy,a.z-sz)-.52)+Math.max(0,Math.hypot(b2.x,b2.y-sy,b2.z-sz)-.52)+Math.abs(v-.04)*.02;if(z<nb){nb=z;nd=v}}const load=t>0&&L.tool?Math.exp(-t*3)*.10:0;L.lean=L.set?lerp(L.lean,nd+load,e):nd;L.pl=lerp(L.pl||0,pull*(u>0&&u<1?1:0),1-Math.exp(-dt*14));const lean=L.lean,tw=(L.tool?-cs*lerp(.34,.16,bk):-cs*.1)+L.pl*.09*cs;
 const m=inv(M),H=r.J[r.i('Head')],yw=clamp(Math.atan2(-(m.x),-(m.z+lean*.4)),-1.3,1.3),pi=Math.atan2(m.y-(H.y-lean*.25),Math.hypot(m.x,m.z+lean*.4)),hd=clamp(pi+lean*.9,-.62,.35),br=Math.sin(s*2.1);L.hy=lerp(L.hy??0,clamp(yw-tw,-.95,.95),e);L.hd=lerp(L.hd??0,hd,e);
 stance(r,{lean,hz:lean*.12,dip:.035+Math.max(0,lean)*.055+(u>0&&u<1?.018*(1-L.pl):0)+load*.3,step:0,wide:.07,tw,hy:L.hy,hd:L.hd,br:.010*br,sw:cs*(L.tool?.05:0)*(1-bk),sh:.02+.03*bk});
 feetStep(L.feet,r,gf.position.x,gf.position.z,L.gy,K,dt,{w:.07,fw:.09*cs,thr:.10,T:.34});feetPut(L.feet,r,gf.position.x,gf.position.z,L.gy,K);
 L.err=[0,0];if(L.tool){const p=dir(d);[[lead,gl,open[0]],[rear,gr,open[1]]].forEach(([S,v,op],i)=>{
   // never past the end of the arm: the hand goes to the nearest place on the pole that it can reach
   const A=r.p[r.i(S+' UpperArm')],R=(r.J[r.i(S+' Forearm')].distanceTo(r.J[r.i(S+' UpperArm')])+r.J[r.i(S+' Hand')].distanceTo(r.J[r.i(S+' Forearm')]))*.97+.05,g=inv(pt(v)),w=A.clone().sub(g),x=w.dot(p),h2=w.lengthSq()-x*x,rg=Math.sqrt(Math.max(0,R*R-h2));let k=clamp(0,x-rg,x+rg);k=clamp(v+k*K,Math.min(L.smin,v),L.PL-.05)-v;g.addScaledVector(p,k/K);if(h2>R*R)L.err[i]=Math.sqrt(h2)-R;const kk=S==='L'?-1:1;if(op){g.addScaledVector(V3(kk*.5,0,.8),op*.07)}const cr=lerp(1,.45,op);gripPole(r,S,g,p,{curl:[1.12*cr,1.18*cr,1.22*cr,1.26*cr],th:.8*cr,pole:V3(kk*.9,-.55,.35)})})}
 else{gripPole(r,lead,a,dir(_l1.copy(L.hv).sub(nose).normalize()),{});if(!L.hr)gripPole(r,rear,b2,dir(_l1.copy(L.hv).sub(nose).normalize()),{});else r.reach(rear+' UpperArm',rear+' Forearm',rear+' Hand',b2.clone().add(V3(0,.03,.07)),V3(rear==='L'?-.8:.8,-.4,.6));if(L.hr)r.hand(rear,V3(0,-.12,-1),V3(0,-1,0),[.35,.4,.45,.5],.3)}
 r.done();L.set=1;if(gb.userData.face)gb.userData.face.userData.f=t>-.2&&u<.9?[0,0,.25,.9]:null}
// ── the camera ── from over the water, looking down at the fish and the side of the boat. It stays with the fish: close while it is in the water, then back and up with it over the rail
function lsCam(dt,t,u,M,wy,wc){const L=LAN,{cs,len,low}=L,c=L.cap,wide=G.W>G.H,K=L.cam,asp=G.W/G.H,s=G.t,wob=calmUI.matches?0:1,/* while it goes up the picture follows the fish, not the clock */my=L.my=lerp(L.my??M.y,M.y,1-Math.exp(-dt*12)),a=L.arc=low?seg3(t,.25,1.35):t<0?0:Math.max(L.arc||0,ez((my-wy-.12)/(c+.25))),sc=clamp(.62+len*.42,.72,1.25),in0=1+.16*Math.exp(-(t+L.Ts)*1.6);
 const el=lerp(1.12,.96,clamp((c-1)/1.6,0,1)),dist=(3.1+len*.55+c*.35)*in0,z0=seg3(t,-1.1,-.05),l0=V3(-.03*cs,wy+.10,-lerp(L.rs+.62,L.rs*.92,z0)),p0=V3(Math.cos(el)*.52*cs,Math.sin(el),-Math.cos(el)*.85).normalize().multiplyScalar(dist).add(l0);
 const l1=low?V3(-.10*cs,lerp(.62,1.0,clamp((c-1)/1.6,0,1)),-.30):V3(.02*cs,lerp(Math.max(M.y,L.dk+.6),L.dk+1.25,.55),.25),p1=low?V3((1.15+len*.22)*cs,c*.55+1.05,-(2.15+len*.42+c*.25)):V3(2.25*cs*sc,l1.y+.42*sc,-1.55*sc);
 const pc=p0.lerp(p1,a),lk=l0.lerp(l1,a);if(!low){lk.y=lerp(lk.y,my+.05,.9*Math.sin(Math.PI*Math.min(1,a*1.15)));pc.y+=.25*c*Math.sin(Math.PI*a)*.4}pc.x+=.03*Math.sin(s*.7)*wob;pc.y+=.02*Math.sin(s*.9+1)*wob;if(L.shk){L.shk=Math.max(0,L.shk-dt*2.8);const j=L.shk*L.shk*.035;pc.x+=Math.sin(s*71)*j;pc.y+=Math.sin(s*57+1)*j}
 const wp=L.g.localToWorld(pc.clone()),wl=L.g.localToWorld(lk.clone());_lm.lookAt(wp,wl,UP);K.position.copy(wp);K.quaternion.setFromRotationMatrix(_lm);
 const hv=low?lerp(lerp(2.75,1.75,z0)+len*.45,1.55+c*.62+len*.12,a):lerp(lerp(2.75,1.45,z0)+len*.45,1.62+len*.42,a),wv=lerp(len*1.35+lerp(1.3,.75,z0),len*.7+1.0,a),fv=clamp(2*Math.atan(Math.max(hv,wv/asp)*.5/pc.distanceTo(lk))*180/Math.PI,18,74);if(K.aspect!==asp||Math.abs(K.fov-fv)>.02){K.aspect=asp;K.fov=fv;K.updateProjectionMatrix()}K.updateMatrixWorld(true);
 U.uClr.value=lerp(1,L.clr,ez(a*1.4));K.userData.ao=lerp(.12,1,low?a*.4:a);
 // light: shafts meet under your own shadow, the deck light swings out at night
 deepW.position.set(wc.x,-8.5,wc.z);const sv=U.uSun.value,k9=8.5*.62/Math.max(.35,sv.y);deepW.material.uniforms.uC.value.set(K.position.x-sv.x*k9,K.position.z-sv.z*k9);deepW.material.uniforms.uL.value.set(wc.x,wc.z);if(W3.deckL){_l3.set(.3*cs,c+1.5,-.75);L.g.localToWorld(_l3);rig.worldToLocal(_l3);W3.deckL.position.copy(_l3);W3.deckL.intensity=U.uNight.value*lerp(17,9,a)}}

// everything the landing and the final pose will need, made ready while you wait for a bite
function landWarm(){if(!R3||!G.on||LAN.on||HERO.on||!PPL.ok||!POV.d.boat||calmUI.matches||!BOATS[G.boat].land)return;lsCast();const me=person(S.look,'hold',{fine:1,mood:1,w:.15,y:1.05,z:-.4}),wait=!glowOn()||GLOW.rt;if(!wait)return freeP(me);warm([LAN.gf,LAN.an,landTool(0),landTool(1),landTool(1).userData.bag,deepSea(),boilUp(),me]).then(()=>{freeP(me);if(GLOW.dof&&GLOW.d&&glowOn())warm([GLOW.dof],{s:GLOW.dof,c:gCam,rt:GLOW.d})})}
{const en=enter,hk=hook;enter=function(...a){const r=en(...a);/* new faces step in once they are ready, instead of stopping the picture */const c=(W3.crew||[]).filter(m=>m.g.visible);if(c.length&&PPL.ok&&(!glowOn()||GLOW.rt)){for(const m of c)m.g.visible=false;warm(c.map(m=>m.g)).then(()=>{for(const m of c)if(!LAN.hid?.some(h=>h[0]===m.g&&LAN.on))m.g.visible=true;else LAN.hid.find(h=>h[0]===m.g)[1]=true})}clearTimeout(LAN.wt);LAN.wt=setTimeout(landWarm,2600);return r};
 // and the fish itself, once when it is hooked and again when its skin has loaded
 hook=function(...a){const r=hk(...a),k=G.F?.k;if(k)for(const t of [60,1300])setTimeout(()=>G.F?.k===k&&warm([fish3d(k)]),t);return r}}
