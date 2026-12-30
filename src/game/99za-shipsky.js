// ───────── One sky ───────── (Rick, Dec 28: the weather on the yacht was not the weather you had been fishing in) the two big ships lie under the sky you came from: the same cloud, fog, rain and wind
// SSKY.w = that weather, taken once as you come aboard: from your own trip, or what Catalina has today. w3, h = the roofs seen from above, so that it only rains where there is nothing overhead
const SSKY={g:null,w:null,rt:null,h:null,b:null,at:0,n:0,s:0,rn:0},SSKN=[128,512];
const shOn=()=>!!MG.on&&(MG.k==='partyyacht'||MG.k==='star');
function shWx(){if(!shOn())return null;if(SSKY.g!==MG.g){SSKY.g=MG.g;const own_=MG.k==='star'?typeof MS!=='undefined'&&MS.h0!=null:PY.h0!=null;/* a trip that waits while you look in from the map counts too, not only one you stepped over from */SSKY.w=(own_||S.trip&&PLACES[S.trip.id]?.sea)&&G.w&&Number.isFinite(G.w.cover)?{...G.w}:{...wxFor('catalina')};SSKY.h=null;SSKY.n=SSKY.dn=SSKY.c=SSKY.r=0;SSKY.at=0}return SSKY.w}
// o = the light as the scene had it. At anchor beside the island a small sea lies down, but a big one comes round the point: grey rollers outside and a mirror here looked like two different days (Rick, Dec 28). k = on the water itself
const shSea=(s,k)=>k?clamp(s*.5+Math.max(0,s-4)*.2,.8,3.2):clamp(s*.10+Math.max(0,s-2.5)*.75,.12,3.2);
function shSky(h,o,k=0){const w=shWx();if(!w)return o;const wd=windNow(w,h);return{...o,rain:w.rain||0,cover:w.cover,fog:(w.fog||0)*clamp(1.25-(h-9)*.09,.35,1),wdir:(num(w.dir,-720,720,0)+180)*Math.PI/180-(MG.P?.dh||0),wind:k?clamp(wd*.7,3,16):clamp(wd*.5+Math.max(0,wd-12)*.4,1.5,17),swell:shSea(w.swell||0,k)}}
// ── what is overhead ── the ship drawn once from straight above, each point as high as it is
let shM=null,shSc=null,shC=null;
const shShip=()=>MG.k==='star'?typeof MS!=='undefined'?MS.dk?.parent:null:PY.g;
function shRoof(){const g=shShip();if(!g||!R3)return;const star=MG.k==='star',b=SSKY.b=star?[-11,-60,22,122,-2,44]:[-7.5,-28,15,58,-2,16],[W,H]=SSKN,p=g.parent,P=g.position.clone(),Q=g.quaternion.clone(),off=[];
 shM??=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{r:{value:new THREE.Vector2()}},vertexShader:'varying float vH;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;vH=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float vH;uniform vec2 r;void main(){gl_FragColor=vec4(vec3(clamp((vH-r.x)/r.y,0.,1.)),1.);}'});
 shSc??=new THREE.Scene();shSc.overrideMaterial=shM;shC??=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);const rt2=()=>new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});SSKY.rt??=rt2();SSKY.r2??=rt2();shM.uniforms.r.value.set(b[4],b[5]);
 Object.assign(shC,{left:-b[2]/2,right:b[2]/2,top:b[3]/2,bottom:-b[3]/2,far:b[5]+4});shC.up.set(0,0,-1);shC.position.set(b[0]+b[2]/2,b[4]+b[5]+1,b[1]+b[3]/2);shC.lookAt(b[0]+b[2]/2,0,b[1]+b[3]/2);shC.updateProjectionMatrix();
 // people, ropes and anything that draws a picture of its own stay out of it
 g.traverse(o=>{if(o.visible&&(o.isSkinnedMesh||o.isSprite||o.isLine||o.isPoints||o.isMesh&&o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender)){o.visible=false;off.push(o)}});
 const rt=R3.getRenderTarget(),cc=R3.getClearColor(new THREE.Color()),ca=R3.getClearAlpha(),ac=R3.autoClear;
 try{shSc.add(g);g.position.set(0,0,0);g.quaternion.identity();R3.setRenderTarget(SSKY.r2);R3.setClearColor(0,1);R3.autoClear=true;R3.clear();R3.render(shSc,shC);const h=new Uint8Array(W*H*4);R3.readRenderTargetPixels(SSKY.r2,0,0,W,H,h);let n=0;for(let i=0;i<h.length;i+=4)if(h[i])n++;
  // far below, the decks overhead are not drawn: such a picture has no roofs in it. The last good one stays, and it looks again. With none yet you are under all of them
  if(n>(SSKY.c?SSKY.c*.6:W*H*.08)){[SSKY.rt,SSKY.r2]=[SSKY.r2,SSKY.rt];SSKY.h=h;SSKY.c=n;SSKY.dn=0}else{if(!SSKY.h)SSKY.dn=1;if((SSKY.r=(SSKY.r||0)+1)<40){SSKY.n--;SSKY.at=performance.now()+3000}}}
 finally{R3.setRenderTarget(rt);R3.setClearColor(cc,ca);R3.autoClear=ac;for(const o of off)o.visible=true;p?.add(g);g.position.copy(P);g.quaternion.copy(Q);g.updateMatrixWorld(true)}
 for(const c of shCrew())c.wet=undefined}
// guests go in out of the rain, those who work stay where they are
const shCrew=()=>(MG.k==='star'?typeof MS!=='undefined'&&MS.cr:PY.cr)||[];
function shWet(c){if(MG.k!=='star')return!c.d[7]?.nm&&!['deal','cook','guard'].includes(c.d[5])&&!shDry(c.d[1],[1.01,PYD.d1,PYD.d2,PYD.d3,PYD.dL,PYD.dB][c.d[2]],c.d[3]);if(!c.g||c.d[7]?.o||c.d[5]==='deal')return false;const q=shShip().worldToLocal(c.g.getWorldPosition(V3()));return!shDry(q.x,q.y,q.z)}
// is there a roof over somebody who stands here, in the ship's own measure
function shDry(x,y,z){const b=SSKY.b,[W,H]=SSKN;if(!SSKY.h)return 0;const i=Math.floor((x-b[0])/b[2]*W),j=Math.floor((1-(z-b[1])/b[3])*H);if(i<0||j<0||i>=W||j>=H)return 0;return SSKY.h[(j*W+i)*4]/255*b[5]+b[4]>y+1.9?1:0}
// ── every picture ──
{const p0=paint;paint=c=>{const u=rainM?.uniforms;if(u){const on=shOn()&&U.uRain.value>.02&&c===MG.cam;u.uSO.value=0;if(c===MG.cam&&SSKY.mr)SSKY.mr(u,c);/* the hotel, 99zo13 */if(on){const t=performance.now(),g=shShip();/* rooms are built as you come to them: it is looked at again a few times */if(g&&SSKY.g===MG.g&&SSKY.n<3&&t>SSKY.at){SSKY.n++;SSKY.at=t+[2500,9000,0][SSKY.n-1];try{shRoof()}catch(e){SSKY.n=9;console.warn('roof',e)}}
   const in_=MG.k==='star'?MS.lv||MS.ww||MS.br:typeof YB!=='undefined'&&YB.wet;W3.rain.visible=!in_&&!SSKY.dn;if(g&&SSKY.h){g.updateMatrixWorld();u.uSM.value.copy(g.matrixWorld).invert();u.uSB.value.set(...SSKY.b.slice(0,4));u.uSR.value.set(SSKY.b[4],SSKY.b[5]);u.uSH.value=SSKY.rt.texture;u.uSO.value=1;for(const c of shCrew()){c.wet??=shWet(c);if(c.wet&&c.g)c.g.visible=false}}
   if(t>SSKY.s){SSKY.s=t+600;SSKY.rn=1;const q=g&&SSKY.h?g.worldToLocal(c.getWorldPosition(V3())):null,dry=in_||SSKY.dn||q&&shDry(q.x,q.y-1.6,q.z);snd.weather(windNow(SSKY.w,PY.hr??12)*(dry?.15:.6),U.uRain.value*(dry?.18:1))}}
  else if(SSKY.rn&&!MG.on){SSKY.rn=0;if(!G.on)snd.weather(5,0)}}p0(c)}}
// ── your own boat stays behind ── what lies on her deck (the fish box, the fish, a rod in its holder) hangs on the same frame as you do: it is put out of sight while you are aboard a ship, and is there again when you step back
{const en=enter,p0=paint;let hid=[],at=null;paint=c=>{if(c===MG.cam&&shOn()&&MG.g&&at!==MG.g){at=MG.g;for(const o of rig.children)if(o!==cam&&!o.isLight&&o.visible){o.visible=false;hid.push(o)}}p0(c)};enter=(...a)=>{for(const o of hid)if(o.parent===rig)o.visible=true;hid=[];return en(...a)}}
