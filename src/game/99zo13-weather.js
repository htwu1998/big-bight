// ───────── The day's weather over the marina ───────── (Rick, Dec 29: "aboard the weather is not the one on the dock") the quay, the front of the house and your balcony lie under the forecast your boat lies under in her slip (99zy3): the same cloud, fog, wind and rain. With friends it is the host's, for everybody
const MRX={h:null,b:[-46,6,92,98,0,25],n:0,at:0,g:null,rt:null,s:0,sig:''};
function mrWx(){const c=M.bt&&!isCap()?captain():null,q=c&&pz(c).hw;if(Array.isArray(q)&&q.length===5)return{rain:num(q[0],0,100)/100,cover:num(q[1],0,100)/100,fog:num(q[2],0,100)/100,wind:num(q[3],0,380)/10,dir:num(q[4],0,720)};return wxFor('catalina')}
// the basin behind the breakwater takes the edge off the wind, as in the slip
function mrSky(h){const w=mrWx(),v={...w,wind:Math.min(9,w.wind*.45)};return{wind:windNow(v,h),wdir:(w.dir+180)*Math.PI/180-(MG.P?.dh||0),rain:w.rain||0,cover:w.cover,fog:(w.fog||0)*clamp(1.25-(h-9)*.09,.35,1),swell:.12}}
const mrWxS=()=>{const w=mrWx();return[w.rain,w.cover,w.fog,w.wind,w.dir].map(v=>(+v||0).toFixed(2)).join()};
const mrRains=()=>U.uRain.value>.02;
{const a=lvAll;lvAll=()=>{const o=a();if(!M.bt||!isCap()||!(MR.on||slOn())){o.hw=null;return o}const w=wxFor('catalina');o.hw=[w.rain*100,w.cover*100,w.fog*100,w.wind*10,((w.dir%360)+360)%360].map(v=>Math.round(v));return o};
 const tk=PLAY.mdr.tick;let q=0;PLAY.mdr.tick=function(dt){tk.call(this,dt);if(!MR.on||(q-=dt)>0)return;q=.6;if(MRX.sig!==mrWxS())mrLight(PY.hr)};
 const st=PLAY.mdr.start;PLAY.mdr.start=function(...a){Object.assign(MRX,{h:null,n:0,at:0,sig:''});st.apply(this,a)}}
// ── what is overhead ── the house and the court drawn once from straight above (as the ships, 99za), so it is dry indoors, on the balconies and under the canopy
function mrRoof(){const g=MR.ex;if(!g||!R3)return;const N=512,b=MRX.b,p=g.parent,v=g.visible,off=[],ct=VLT.g,cv=ct?.visible;
 shM??=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{r:{value:new THREE.Vector2()}},vertexShader:'varying float vH;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;vH=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float vH;uniform vec2 r;void main(){gl_FragColor=vec4(vec3(clamp((vH-r.x)/r.y,0.,1.)),1.);}'});
 shSc??=new THREE.Scene();shSc.overrideMaterial=shM;shC??=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);MRX.rt??=new THREE.WebGLRenderTarget(N,N,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});shM.uniforms.r.value.set(b[4],b[5]);
 Object.assign(shC,{left:-b[2]/2,right:b[2]/2,top:b[3]/2,bottom:-b[3]/2,far:b[5]+4});shC.up.set(0,0,-1);shC.position.set(b[0]+b[2]/2,b[4]+b[5]+1,b[1]+b[3]/2);shC.lookAt(b[0]+b[2]/2,0,b[1]+b[3]/2);shC.updateProjectionMatrix();
 g.traverse(o=>{if(o.visible&&(o.isSkinnedMesh||o.isSprite||o.isLine||o.isPoints||o.isMesh&&(o.material?.isShaderMaterial||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender))){o.visible=false;off.push(o)}});
 const rt=R3.getRenderTarget(),cc=R3.getClearColor(new THREE.Color()),ca=R3.getClearAlpha(),ac=R3.autoClear;
 try{shSc.add(g);g.visible=true;if(ct)ct.visible=true;R3.setRenderTarget(MRX.rt);R3.setClearColor(0,1);R3.autoClear=true;R3.clear();R3.render(shSc,shC);const h=new Uint8Array(N*N*4);R3.readRenderTargetPixels(MRX.rt,0,0,N,N,h);let any=0;for(let i=0;i<h.length&&!any;i+=388)any=h[i];/* nothing on it: it was not drawn this time, so once more */if(any)MRX.h=h;else{MRX.n--;MRX.at=performance.now()+400}}
 finally{R3.setRenderTarget(rt);R3.setClearColor(cc,ca);R3.autoClear=ac;for(const o of off)o.visible=true;p?.add(g);g.visible=v;if(ct)ct.visible=cv;g.updateMatrixWorld(true)}
 for(const c of MR.pp||[])c.wet=undefined}
function mrDry(x,y,z){const b=MRX.b,N=512,i=Math.floor((x-b[0])/b[2]*N),j=Math.floor((1-(z-b[1])/b[3])*N);if(!MRX.h||i<0||j<0||i>=N||j>=N)return 0;return MRX.h[(j*N+i)*4]/255*b[5]+b[4]>y+1.9?1:0}
// guests go in out of the rain, the valets stay at their post
function mrWet(c){if(!mrRains()||!MRX.h||c.d.z>70)return false;return c.wet??=!mrDry(c.g.position.x,c.g.position.y,c.g.position.z)}
SSKY.mr=(u,c)=>{if(!MR.on||!mrRains())return;const t=performance.now();if(MRX.n<2&&t>MRX.at&&MR.ex){MRX.n++;MRX.at=t+6000;try{mrRoof()}catch(e){MRX.n=9;console.warn('roof',e)}}
 // the hallway has no window
 W3.rain.visible=MR.fl!==1&&!!MRX.h;if(MRX.h){const b=MRX.b;u.uSM.value.identity();u.uSB.value.set(b[0],b[1],b[2],b[3]);u.uSR.value.set(b[4],b[5]);u.uSH.value=MRX.rt.texture;u.uSO.value=1}
 if(t>MRX.s){MRX.s=t+600;SSKY.rn=1;const p=c.getWorldPosition(V3()),dry=MR.fl===1||mrDry(p.x,p.y-1.6,p.z),w=mrSky(PY.hr);snd.weather(w.wind*(dry?.2:.8),U.uRain.value*(MR.fl===1?.05:dry?.22:1))}};
