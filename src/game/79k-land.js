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
 float lace=1.-smoothstep(.02,.11,abs(n-m)+.05*(f-.5)),ring=smoothstep(uR+.12,uR-.04,d)*smoothstep(uR-.50,uR,d),core=smoothstep(uR*.62,0.,d);float fine=.55+.9*(f-.3);float a=clamp(lace*(ring*1.1+core*.6)+smoothstep(.62,.95,core*.75+f*.55)*.9,0.,1.)*fine*uA*smoothstep(1.,.70,d);gl_FragColor=vec4(vec3(.93,.97,.98)*(.10+.95*uDay),clamp(a,0.,.92));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});boilG=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,1).rotateX(-Math.PI/2),m);boilG.renderOrder=3;boilG.visible=false;scene.add(boilG);return boilG}
// a gaff or a net with nobody's hands on it: hands belong to whoever holds it
const toolG={};function landTool(net){if(toolG[net?1:0])return toolG[net?1:0];const k=new THREE.Group(),w=gaffKit(net);for(const o of [...w.children])if(o.isMesh&&!w.userData.h?.children.includes(o)){const c=new THREE.Mesh(o.geometry,o.material);c.position.copy(o.position);c.quaternion.copy(o.quaternion);c.scale.copy(o.scale);k.add(c)}k.userData.h=k.children[0];shady(k);return toolG[net?1:0]=k}
// both hands on a pole over the rail. a, b = the two grips, p = which way the pole points, all in the body's own space
function bodyGaff(r,a,b,p,o){stance(r,{lean:o.lean,hz:o.lean*.10,dip:.03+o.lean*.045,step:.11,wide:.07,tw:o.tw||0,hd:-(.12+o.lean*.10),hy:o.hy||0,br:o.br||0});const d=V3(0,1,0).addScaledVector(p,-p.y).normalize();for(const [s,g,k] of o.sw?[['R',a,-1],['L',b,1]]:[['L',a,1],['R',b,-1]]){const n=V3().crossVectors(d,p).multiplyScalar(k).normalize();if(n.x*k<0)n.negate();r.reach(s+' UpperArm',s+' Forearm',s+' Hand',g.clone().addScaledVector(d,-.086).addScaledVector(n,-.032),V3(k<0?.75:-.75,-.75,.45));r.hand(s,d,n,[1.05,1.12,1.18,1.22],.85)}r.done()}
// where the outside edge of the rail really is, x along it: hulls get narrower toward the bow. null = nothing there
const edgeC={};function railEdge(x){const L=LAN,k=G.boat+L.s.slice(0,3)+x;if(k in edgeC)return edgeC[k];const R=new THREE.Raycaster(),B=boatG,d=V3(0,-1,0).transformDirection(L.g.matrixWorld);let e=null;if(B)for(let z=-.16;z<1&&e===null;z+=.04){R.set(L.g.localToWorld(V3(x,L.cap+.5,z)),d);R.far=.72;if(R.intersectObject(B,true).some(h=>h.object.visible&&!h.object.isInstancedMesh))e=z}return edgeC[k]=e}
// a tube on the rail that carries the rod while both your hands are on the net or the gaff
function rodTube(){if(LAN.tube)return LAN.tube;const g=new THREE.Group(),m=std('#c9d2d6',{metalness:.9,roughness:.2,envMapIntensity:1.4});m.side=THREE.DoubleSide;add(g,new THREE.CylinderGeometry(.027,.024,.24,18,1,true),m,0,.10,0);add(g,new THREE.TorusGeometry(.027,.005,8,20).rotateX(Math.PI/2),m,0,.22,0);shady(g);return LAN.tube=g}
// how this fish comes aboard
function landWay(c){const D=fish3d(c.sp).userData,len=inches(c.sp,c.w)*.0254,span=len*(D.ray?1.25:D.len);return SP[c.sp].protect&&c.w>18?'side':span>1.45?'tie':useNet(c)&&len<.98?'net':'gaff'}
function landSpot(){const L=BOATS[G.boat].land;if(!L)return null;const a=G.hdg+G.az;let b=null,m=1e9;for(const q of L){const v=Math.abs(nrm(q[2]*Math.PI/180-a))*2.2+Math.hypot(q[0]-G.cx,q[1]-G.cz)*.35;if(v<m){m=v;b=q}}return b}
const _l0=V3(),_l1=V3(),_l2=V3(),_l3=V3(),_lm=new THREE.Matrix4(),_lq=new THREE.Quaternion();
// get the people ready while the fish is still coming up, so the cut is smooth
function lsCast(){const crew=hasMate(G.boat),key=crew+JSON.stringify(S.look)+PPL.ok;if(LAN.cast===key)return;for(const g of [LAN.gf,LAN.an])if(g)freeP(g);const mk=(look,pose)=>person(look,pose);LAN.cast=key;const gg=LAN.gf=new THREE.Group(),b=LAN.gb=mk(crew?DH.look():S.look,'stand');gg.add(b);shady(gg);LAN.an=angler(1,S.look,7);shady(LAN.an);if(!crew)LAN.an.children[0].visible=false;LAN.an.userData.ln.visible=false;LAN.crew=crew}
function lsStart(){if(!PPL.ok||!POV.d.boat||calmUI.matches||!landSpot())return false;const c=G.catch,s=landSpot(),way=landWay(c),fm=fish3d(c.sp),D=fm.userData,len=inches(c.sp,c.w)*.0254;lsCast();
 const slow=clamp(Math.log(1+c.w)/4.5,.2,1),Tc=way==='swing'?1.15:way==='net'?(c.w<2.6?1.35:1.75):lerp(2.1,3.1,slow),lift=way==='swing'?.95:way==='net'?1.15:way==='gaff'?1.35:.2,end=way==='tie'||way==='side'?1.5:way==='gaff'?.55:.3;
 Object.assign(LAN,{on:1,t:0,c,way,cs:s[5]||(s[2]>0?1:-1),fm,D,len,s,cap:s[3],inn:s[4],dk:BOATS[G.boat].deck,Tc,Ts:Tc,Tl:Tc+(way==='swing'?0:way==='net'?.25:.32),lift,T:Tc+(way==='swing'?0:way==='net'?.25:.32)+lift+end,dir:Math.random()<.5?1:-1,hit:0,top:0,lean:.12,off:.32,set:0,th:0,skip:0,clr:U.uClr.value,bl:0,hid:[]});
 const g=LAN.g||(LAN.g=new THREE.Group());g.clear();g.position.set(s[0],0,s[1]);g.rotation.set(0,-s[2]*Math.PI/180,0);rig.add(g);const cs=LAN.cs;LAN.gf.position.set(-.40*cs,LAN.dk,LAN.inn);LAN.gf.rotation.y=-.20*cs;LAN.gf.visible=way!=='swing';if(way!=='swing')g.add(LAN.gf);
 // the rod: in your hands with a crew aboard, otherwise standing in the rail while you use both hands
 const solo=!LAN.crew&&way!=='swing';LAN.an.children[0].visible=!solo;LAN.an.position.set((way==='swing'?-.30:solo?-1.0:-1.22)*cs,solo?LAN.cap-.83:LAN.dk,solo?.12:LAN.inn);LAN.an.rotation.y=(way==='swing'?-.16:solo?-.12:-.34)*cs;Object.assign(LAN.an.userData,{pull:.75,want:.85,pitch:solo?.92:.50,wp:solo?.92:.50,wet:1});g.add(LAN.an);g.updateMatrixWorld(true);
 {const ex=railEdge(LAN.an.position.x)??0;if(solo){const a=LAN.an.userData.pitch,z=ex+.13,y=LAN.cap,T=1.04*LAN.an.userData.tall,b=.27;LAN.an.position.y=y+b*Math.sin(a)-T;LAN.an.position.z=z-b*Math.cos(a)+.16;const t=rodTube();t.position.set(LAN.an.position.x+.03,y,z);t.rotation.set(a-Math.PI/2,LAN.an.rotation.y,0,'YXZ');g.add(t)}else if(way!=='swing')LAN.an.position.z=Math.max(LAN.inn,ex+LAN.inn)}
 if(!LAN.ln){LAN.ln=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3)),new THREE.LineBasicMaterial({color:'#dfe9ea',transparent:true,opacity:.75}));LAN.ln.frustumCulled=false;LAN.ln.renderOrder=8}g.add(LAN.ln);
 LAN.tool=way==='gaff'||way==='tie'?landTool(0):way==='net'?landTool(1):null;if(LAN.tool)g.add(LAN.tool);
 fm.removeFromParent();G.fm=fm;g.add(fm);fm.visible=true;fm.scale.setScalar(len);fm.traverse(o=>{if(o.material)o.renderOrder=0});
 // clear the deck where you are working
 for(const m of W3.crew||[]){_l0.copy(m.g.position).sub(V3(s[0],0,s[1]));if(m.hand||Math.hypot(_l0.x,_l0.z)<1.7){LAN.hid.push([m.g,m.g.visible]);m.g.visible=false}}
 if(!LAN.cam){LAN.cam=new THREE.PerspectiveCamera(50,1,.05,9000)}cam.updateMatrixWorld(true);LAN.p0=cam.getWorldPosition(V3());LAN.q0=cam.getWorldQuaternion(new THREE.Quaternion());LAN.f0=cam.fov;LAN.far=LAN.p0.distanceTo(V3(s[0],LAN.cap+2,s[1]))>2.6;U.uClr.value=1;$('fishv').classList.add('cine');deepSea().visible=true;W3.under.visible=false;boilUp().visible=false;g.updateMatrixWorld(true);return true}
function lsOff(){if(!LAN.on)return;LAN.on=0;$('fishv').classList.remove('cine');for(const [g,v] of LAN.hid)g.visible=v;LAN.g?.removeFromParent();LAN.fm?.removeFromParent();G.fm=null;fishU.uSea.value.x=0;fishStill();U.uClr.value=LAN.clr;if(deepW)deepW.visible=false;if(boilG)boilG.visible=false;W3.under.visible=true}
// spray at a place in the rail's frame
function lsSplash(x,r,n,big){const c=LAN.g.localToWorld(_l3.set(x,0,-r));splashAt(c,n,big)}
const ez=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},seg3=(t,a,b)=>ez((t-a)/(b-a));
// where the hook (or the lip) is through the lift: keys of [time 0..1, r, y]
function liftPath(u){const L=LAN,c=L.cap,hang=L.way==='net'?.30:Math.min(L.len*.74,.92),K=L.way==='net'?[[0,.50,-.18],[.22,.44,c*.45],[.56,.24,c+.44],[1,-.24,Math.max(L.dk+.98,c+.42)]]:[[0,L.rs,-.06],[.16,L.rs*.86,.14],[.55,.24,c+.24],[.78,-.06,c+.42],[1,-.34,Math.max(c+.20,L.dk+.10+hang)]];let i=1;while(i<K.length-1&&u>K[i][0])i++;const a=K[i-1],b=K[i],p=K[i-2]||a,n=K[i+1]||b,h=b[0]-a[0],t=clamp((u-a[0])/h,0,1),f=j=>{const m0=i>1?(b[j]-p[j])/(b[0]-p[0])*h:0,m1=i<K.length-1?(n[j]-a[j])/(n[0]-a[0])*h:0,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[j]+(t3-t2)*m1};return[f(1),f(2)]}
// nose direction X, back direction Y -> the fish's turn. The nose is at the fish's own origin, tail toward -x
function fishTurn(o,X,Y){const x=_l0.copy(X).normalize(),z=_l1.crossVectors(x,Y).normalize(),y=_l2.crossVectors(z,x);o.quaternion.setFromRotationMatrix(_lm.makeBasis(x,y,z))}
function lsDraw(dt){const L=LAN,s=G.t,q=L.t=G.land,{len,D,fm,way,Ts,Tl,cap:c}=L,wide=G.W>G.H,hh=(D.h||.3)*len*.5,u=clamp((q-Tl)/L.lift,0,1),e=1-Math.exp(-dt*6);
 if(L.skip&&q<L.T-.02)G.land=L.T;
 const y0=waveAt(0,0,s),calm=BOATS[G.boat].roll;rig.position.y=lerp(rig.position.y,y0*.82*calm,e);rig.rotation.x=lerp(rig.rotation.x,0,e*.4);rig.rotation.z=lerp(rig.rotation.z,clamp((waveAt(1.1,0,s)-waveAt(-1.1,0,s))/2.2*.34,-.05,.05)*calm,e*.4);L.g.updateMatrixWorld(true);
 // the water right beside the rail, in the rail's frame
 const wc=L.g.localToWorld(_l3.set(0,0,-.8)),wy=waveAt(wc.x,wc.z,s)-rig.position.y;fishU.uSea.value.set(1,wy+rig.position.y+.02,1-clamp(G.w.cover*.8+G.w.rain,0,.9),0);
 // ── the fish ──
 const rs=L.rs=way==='net'?.62:.58+Math.min(.30,len*.22),dir=L.dir,X=V3(),Y=V3(),P=V3(),hs=way==='swing'?.01:way==='net'?.10:.23;let am=.10,sp=11,onHook=0,sink=0;
 if(q<Tl||way==='tie'||way==='side'){
  // up from the deep in tightening circles, timed so it passes the rail nose first at the strike
  const k=clamp(q/Ts,0,1),turns=way==='swing'||SP[c0().sp].style==='dig'?.35:lerp(1.05,1.6,clamp(len-.5,0,1)),ph=-Math.PI/2-dir*(1-k)*turns*2*Math.PI*(1+.15*(1-k)),R=lerp(1.25,.42,ez(k))*clamp(.7+len*.4,.8,1.35),dep=lerp(way==='swing'?2.2:5.2,.10+hh*.55,Math.pow(ez(k),.8)),cr=rs+R*(1);P.set(Math.cos(ph)*R,wy-dep,cr+Math.sin(ph)*R);X.set(-Math.sin(ph)*dir,lerp(.75,.10,ez(k)),Math.cos(ph)*dir);
  // leaning into the turn, flank to the sky
  const inw=V3(-Math.cos(ph),0,-Math.sin(ph)),ln=D.ray?0:lerp(.55,1.15,ez(k));Y.set(0,Math.cos(ln),0).addScaledVector(inw,Math.sin(ln));sp=lerp(8,13,k);am=lerp(.09,.13,k);
  if(q>=Ts){const w=q-Ts;P.set(0,wy-.10-hh*.45+.03*Math.sin(s*9)*Math.exp(-w),rs-.10*ez(w/.3));X.set(dir,.10+.10*Math.sin(s*7)*Math.exp(-w*1.4),-.06);am=.05+.17*Math.exp(-w*1.7);sp=24;onHook=way==='swing'?0:1;L.x0??=0}
  if(q>Ts-.55&&!L.top){L.top=1;L.bl=1;lsSplash(P.x,P.z,18,.7);snd.splash(.5)}
  // P is where the shoulder is, the nose sits ahead of it
  }
 else{const [r,y]=liftPath(u);onHook=1;if(way==='net')sink=lerp(.02,Math.min(.29,.10+len*.36),ez(u/.35));P.set(lerp(0,way==='net'?.30:.04,ez(u*1.2))*L.cs,y-sink,r);
  // the tail follows: straight down when it can, over the rail when it has to
  const tl=len*(1-hs)*(D.len>1&&!D.bill?1.05:1),Cx=.03,Cy=c+hh*.55+.03,want=way==='net'?-1.05:-Math.PI/2+.10*Math.sin(s*6)*Math.exp(-u*2);let a=want;if(r<Cx&&y>Cy-.05){const dr=Cx-r,dy=Cy-y,dd=Math.hypot(dr,dy);if(dd<tl){const over=Math.atan2(dy,dr);a=Math.max(want,over)}}if(y-tl*Math.sin(-a)<L.dk+.06&&r<Cx){const k2=clamp((y-L.dk-.06)/tl,-1,1);a=Math.max(a,-Math.asin(k2))}
  L.ta=L.ta===undefined?a:lerp(L.ta,a,1-Math.exp(-dt*13));
  // turn from lying along the hull to hanging under the hook
  const t2=ez(u/.34),dn=V3(0,Math.sin(L.ta),Math.cos(L.ta)).negate(),X0=V3(dir,.10,-.06);X.copy(X0).multiplyScalar(1-t2).addScaledVector(dn,t2);Y.set(-.10*L.cs*t2,1-t2,0).addScaledVector(V3(0,.12,-1),t2);if(way==='net'){X.copy(X0).multiplyScalar(1-t2).addScaledVector(V3(.25*dir,-1,-.15),t2);Y.set(0,1-t2,-t2)}am=lerp(.15,.035,ez(u*1.3));sp=lerp(22,7,u)}
 fishU.uPh.value=(L.ph=(L.ph||0)+dt*sp*clamp(1.1/Math.sqrt(clamp(len,.25,3)),.6,1.7));fishU.uAm.value=am*(way==='swing'?.8:1);landBend(L,q,Ts,Tl,u,s,len);X.z*=-1;Y.z*=-1;P.z*=-1;X.normalize();const nose=P.clone().addScaledVector(X,len*hs);if(D.flat){const f=q<Tl?1:1-ez(u/.34),a=V3().crossVectors(V3(0,1,0),X),b=V3(L.fl??1,0,0);Y.copy(a.lengthSq()>1e-4?a.normalize():b).multiplyScalar(f).addScaledVector(b,1-f)}fishTurn(fm,X,Y);fm.position.copy(nose);
 if(D.ray&&q<Tl)fm.rotation.x*=.4;
 // ── the pole and whoever holds it ──
 const G0=L.gf,H=V3(),A=V3(),top=Math.max(c+.30,L.dk+.92);if(way!=='swing'){const t=q-Ts,net=way==='net',far=.26+hh*.4;
  if(net){const rd=seg3(t,-.95,-.35),un=seg3(t,-.45,-.05);H.set(lerp(-.10*L.cs,P.x*.4,un),lerp(lerp(.75,.10,rd),wy-.42,un),lerp(lerp(.55,.95,rd),.62,un));if(t>0){const k=seg3(t,0,.25);H.y=lerp(wy-.42,-.18,k);H.z=lerp(.62,.50,k)}if(q>=Tl)H.set(P.x,P.y+sink,-P.z)}
  else{const rd=seg3(t,-1.0,-.34),dip=seg3(t,-.30,-.10),pull=seg3(t,-.12,0);H.set(lerp(-.05,0,rd)*L.cs,lerp(lerp(.70,.24,rd),wy-.10-hh*.35,dip),lerp(lerp(.35,rs+far+.10,rd),rs+far*(1-pull)*.6,Math.max(dip,pull)));if(t<0)H.x+=P.x*.35*(1-dip);if(onHook)H.set(P.x,P.y,-P.z);if(way==='side')H.set(nose.x,Math.max(nose.y,wy),-nose.z)}
  // the pole runs past the body on the side of the fish, never through it: A = where it passes your hip, sd = that side
  const lk=q>=Tl&&way!=='tie'&&way!=='side'?ez(u):0,k=L.gb.scale.x,sd=L.cs,bx=G0.position.x,off=L.off;if(net){G0.position.z=L.inn+BOATS[G.boat].back*lk;G0.updateMatrixWorld(true)}A.set(bx+off*sd,lerp(top,Math.max(L.dk+1.02,H.y+(net?.10:.30)),lk)+(t>0&&t<.35?.05*Math.sin(t*9):0),lerp(-.10,-L.inn-(net?BOATS[G.boat].back+.12:.20),lk));H.z*=-1;A.z*=-1;const rg=L.gb.userData.rig,R0=n=>rg.p[rg.i(n)],toG=v=>L.g.worldToLocal(G0.localToWorld(v.clone().multiplyScalar(k)));
  // settle the pose and the pole together: as close to the body as it goes without touching the head, the neck or the chest
  for(let pass=way==='side'?1:L.set?2:10;pass--;){
  A.x=bx+L.off*sd;const d=A.clone().sub(H),l=d.length();d.normalize();const T=L.tool,PLn=Math.max(net?1.25:1.15,l+lerp(.42,.34,lk)),Yh=V3(0,-1,0).addScaledVector(d,d.y).normalize();if(T){T.position.copy(H);const h=T.userData.h,o=net?.26:.05,kz=(PLn-o)/2.1;h.scale.z=kz;h.position.z=o+1.05*kz}if(!T){}else if(net){
    // the hoop stays level, the handle comes off it
    T.quaternion.setFromUnitVectors(_l0.set(0,0,1),d)}else{if(Math.abs(d.y)>.985)Yh.set(0,0,1);const xx=_l0.crossVectors(Yh,d).normalize();T.quaternion.setFromRotationMatrix(_lm.makeBasis(xx,Yh,d));T.position.addScaledVector(Yh,-.055*len**.3)}
  L.bagU=net;const mn=net?.36:.18,rs2=Math.max(mn+.40,Math.min(l+.10,PLn-.10)),rear=H.clone().addScaledVector(d,rs2),lead=H.clone().addScaledVector(d,way==='side'?rs2-.50:clamp(L.set?toG(R0((sd<0?'R':'L')+' UpperArm')).sub(H).dot(d)-.10:0,mn,rs2-.24)),inv=x=>G0.worldToLocal(L.g.localToWorld(x.clone())).divideScalar(k);if(!net&&T)for(const v of [rear,lead])v.addScaledVector(Yh,-.055*len**.3);G0.updateMatrixWorld(true);if(way==='side'){rear.set(-.62*L.cs,c+.07,.08)}const a=inv(lead),b=inv(rear),pv=a.clone().sub(b).normalize(),sw=way==='side'?0:sd<0?1:0,sa=sw?-.17:.17;
  // bend just as far as the job needs
  let nd=.10;for(let v=.10;v<1.12;v+=.06){nd=v;const sy=.95+.47*Math.cos(v),sz=-(.47*Math.sin(v))+v*.10;if(Math.hypot(a.x+sa*.55,a.y-sy,a.z-sz+.09)<.54&&Math.hypot(b.x-sa,b.y-sy,b.z-sz)<.54)break}L.lean=L.set?lerp(L.lean,nd,1-Math.exp(-dt*9)):nd;bodyGaff(L.gb.userData.rig,a,b,pv,{sw,lean:L.lean,tw:clamp(-H.x*.3,-.3,.3)-.05+(way==='side'?0:(sw?1:-1)*.52),hy:.1,br:.008*Math.sin(s*2)});if(way!=='side'){const near=v=>{const q=toG(v).sub(H),z=clamp(q.dot(d),.05,PLn);return q.addScaledVector(d,-z).length()},hd=R0('Head').clone().add(_l0.set(0,.10,0).applyQuaternion(rg.w[rg.i('Head')])),room=Math.min(near(hd)-.205,near(R0('Neck'))-.18,near(R0('Spine2'))-.20,near(R0('Spine'))-.20,near(R0('Pelvis'))-.21);L.off=clamp(L.off+clamp(-room*.7,L.set?-.006:-.03,.05),.16,.62)}}L.set=1;
  if(L.gb.userData.face)L.gb.userData.face.userData.f=t>-.2&&u<.9?[0,0,.25,.9]:null}
 // ── the strike ──
 if(q>=Ts&&!L.hit){L.hit=1;L.bl=1.25;lsSplash(0,rs,way==='swing'?14:60,way==='swing'?.6:1.15);if(way!=='swing'){L.shk=1;snd.thud(clamp(.3+L.c.w/90,.3,.9),clamp(105-L.c.w*.4,50,105));buzz([40,30,90])}}
 if(L.hit&&(way==='gaff'||way==='tie')&&q<Ts+.9&&Math.random()<dt*7){lsSplash(P.x-dir*len*.6,rs,15,.9);snd.splash(.35)}
 // water runs off it on the way up
 if(u>.12&&u<.95&&Math.random()<dt*26){const tail=nose.clone().addScaledVector(X,-len*rnd(.3,.95));dripAt(L.g.localToWorld(tail))}
 if(u>=1&&!L.dn){L.dn=1;snd.thud(clamp(.25+L.c.w/110,.25,.7),clamp(120-L.c.w*.4,56,120));buzz(40)}
 L.bl=Math.max(0,L.bl-dt*.85);{const b=boilG,v=L.bl;b.visible=v>.01;if(b.visible){const w=L.g.localToWorld(_l3.set(P.x*.6,0,-Math.max(.35,Math.min(rs,Math.abs(P.z)))));b.position.set(w.x,waveAt(w.x,w.z,s)+.03,w.z);b.scale.setScalar(clamp(1.2+len*.9,1.4,3));b.material.uniforms.uA.value=Math.min(1,v*1.3);b.material.uniforms.uR.value=lerp(.86,.30,clamp(v,0,1))}}
 // ── rod and line ──
 {const an=L.an,w=an.userData;w.want=way==='swing'?lerp(.80,.62,u):onHook?.12:.80+.10*Math.sin(s*5);w.wp=way==='swing'?lerp(.42,1.15,ez(u)):an.children[0].visible?.50:.92;poseMate(an,dt);const b=w.blank.geometry.attributes.position,N=(w.N-1)*w.SD;_l0.set(0,0,0);for(let j=0;j<w.SD;j++)_l0.add(_l1.fromBufferAttribute(b,N+j));_l0.divideScalar(w.SD);const tip=L.g.worldToLocal(an.localToWorld(_l0.clone())),m=nose.clone(),pa=L.ln.geometry.attributes.position,sg=(onHook&&way!=='swing'?.10:.0)*tip.distanceTo(m);for(let i=0;i<12;i++){const f=i/11,g=Math.sin(Math.PI*f)*sg;pa.setXYZ(i,lerp(tip.x,m.x,f),lerp(tip.y,m.y,f)-g,lerp(tip.z,m.z,f))}pa.needsUpdate=true;
  if(way==='swing'&&u>0){L.sw=1}}
 // ── the camera ── glide up and out, watch from above, then come round as it swings aboard
 const K=L.cam,big=clamp(len,.4,3),hi=wide?0:.25,in1=1,arc=way==='tie'||way==='side'?seg3(q,Ts+.25,Ts+1.35):seg3(q,Tl+.02,Tl+L.lift*.86),wob=calmUI.matches?0:1;
 const up=c+lerp(2.75,2.25,ez(q/Ts))+big*.35+(wide?0:.55),cs=L.cs,sc=clamp(.62+len*.42,.72,1.25),pt=V3((.22+.05*Math.sin(s*.7)*wob)*cs,up+.55*Math.exp(-q*3.2)*wob,-(.42+big*.10)),lt=V3(-.02*cs,.1,-((wide?.58:.34)+big*.16)),low=way==='tie'||way==='side',pa=low?V3((1.25+big*.24)*cs,c+.80+big*.08,-(1.45+big*.36)):V3(2.35*cs*sc,c+.55+.30*sc,-1.10*sc),la=low?V3(-.12*cs-dir*len*.12,.34,-.46):V3(-.16*cs,c+.34,.12),U0=V3(-cs*.9,0,-.42),U1=V3(0,1,0);
 const pc=pt.lerp(pa,arc),lc2=lt.lerp(la,arc),uv=U0.lerp(U1,ez(arc*1.1)).normalize();if(L.shk){L.shk=Math.max(0,L.shk-dt*2.6);const j=L.shk*L.shk*.05;pc.x+=Math.sin(s*71)*j;pc.y+=Math.sin(s*57+1)*j}
 const wp=L.g.localToWorld(pc),wl=L.g.localToWorld(lc2),wu=uv.transformDirection(L.g.matrixWorld);_lm.lookAt(wp,wl,wu);_lq.setFromRotationMatrix(_lm);if(in1<1){wp.lerp(L.p0,1-in1);_lq.copy(_lq).slerp(L.q0,1-in1)}K.position.copy(wp);K.quaternion.copy(_lq);
 const hf=low?1.7+big*.55:1.25+big*.30,dist=pa.distanceTo(la),f1=wide?56:74,f2=clamp(2*Math.atan(Math.max(1.0,hf/K.aspect*.62)/dist)*180/Math.PI,low&&wide?58:44,72),fv=lerp(lerp(L.f0,f1,in1),f2,arc);if(K.aspect!==G.W/G.H||Math.abs(K.fov-fv)>.02){K.aspect=G.W/G.H;K.fov=fv;K.updateProjectionMatrix()}K.updateMatrixWorld(true);
 U.uClr.value=lerp(1,L.clr,ez(arc*1.4));
 // light: shafts meet under your own shadow, the deck light swings out at night
 deepW.position.set(wc.x,-8.5,wc.z);const sv=U.uSun.value,k9=8.5*.62/Math.max(.35,sv.y);deepW.material.uniforms.uC.value.set(K.position.x-sv.x*k9,K.position.z-sv.z*k9);deepW.material.uniforms.uL.value.set(wc.x,wc.z);if(W3.deckL){_l3.set(.3*cs,c+1.5,-.75);L.g.localToWorld(_l3);rig.worldToLocal(_l3);W3.deckL.position.copy(_l3);W3.deckL.intensity=U.uNight.value*lerp(17,9,arc)}
 const o1=lineOut();o1.visible=false;rodG.visible=false;if(lureMesh)lureMesh.visible=false;W3.lion.visible=false;for(const g of W3.gulls)g.visible=false;drawMates(dt);for(const m of W3.crew||[])if(m.g.visible)poseMate(m.g,dt);
 const sp3=L.g.localToWorld(_l3.set(0,c,-.3));sunAt(sp3.x,sp3.y,sp3.z);paint(K)}
const c0=()=>LAN.c;

// on the way up it curls into its circles; once the hook or gaff has it, it fights with its whole body and gives up in bursts
function landBend(L,q,Ts,Tl,u,s,len){const f=clamp(3/Math.sqrt(clamp(len,.25,2.4)),1.9,5)*6.283,big=L.way==='tie'||L.way==='side';let b=0;if(q<Ts){const k=clamp(q/Ts,0,1);b=-L.dir*lerp(.30,.85,ez(k))*clamp(len*.8,.4,1)}else{const w=q-Ts;b=Math.sin(w*f)*(1.25*Math.exp(-w*1.5)+(big?0:.55*Math.pow(Math.max(0,Math.sin(w*2.1)),3)*(1-u*.5)))}if(L.D.ray||L.D.flat)b*=.45;fishU.uBd.value=lerp(fishU.uBd.value,b,.45);fishU.uBr.value=.5+.5*Math.sin(s*5.5);fishU.uLit.value=(LITUP[L.c.sp]||0)*(q<Tl?1:Math.max(0,1-u))}
// everything the landing and the final pose will need, made ready while you wait for a bite
function landWarm(){if(!R3||!G.on||LAN.on||HERO.on||!PPL.ok||!POV.d.boat||calmUI.matches||!BOATS[G.boat].land)return;lsCast();const me=person(S.look,'hold',{fine:1,mood:1,w:.15,y:1.05,z:-.4}),wait=!glowOn()||GLOW.rt;if(!wait)return freeP(me);warm([LAN.gf,LAN.an,landTool(0),landTool(1),deepSea(),boilUp(),me]).then(()=>{freeP(me);if(GLOW.dof&&GLOW.d&&glowOn())warm([GLOW.dof],{s:GLOW.dof,c:gCam,rt:GLOW.d})})}
{const en=enter,hk=hook;enter=function(...a){const r=en(...a);/* new faces step in once they are ready, instead of stopping the picture */const c=(W3.crew||[]).filter(m=>m.g.visible);if(c.length&&PPL.ok&&(!glowOn()||GLOW.rt)){for(const m of c)m.g.visible=false;warm(c.map(m=>m.g)).then(()=>{for(const m of c)if(!LAN.hid?.some(h=>h[0]===m.g&&LAN.on))m.g.visible=true;else LAN.hid.find(h=>h[0]===m.g)[1]=true})}clearTimeout(LAN.wt);LAN.wt=setTimeout(landWarm,2600);return r};
 // and the fish itself, once when it is hooked and again when its skin has loaded
 hook=function(...a){const r=hk(...a),k=G.F?.k;if(k)for(const t of [60,1300])setTimeout(()=>G.F?.k===k&&warm([fish3d(k)]),t);return r}}
