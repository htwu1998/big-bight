// ───────── What a phone can carry ───────── (Rick, Dec 30: "some say their phone can not carry it")
// Three things, measured scene by scene: what a scene leaves behind when you walk out of it, the shadows, and the number of points.
const CYW={n:0,lag:.016,px:1,hold:6,sh:0,bad:0,good:0,l:0,on:0};
// yacht and Olympic have had the same since 81g and 84a
const cywMine=()=>MG.on&&!!MG.k&&MG.k!=='partyyacht'&&MG.k!=='star'&&!PY.on;
// ── nothing stays behind ── one forgotten piece of a room holds on to its parent, and with it to the whole building. The groups a visit builds are emptied when it is over
// The pictures on them leave the chip too: three.js puts one back by itself the next time it is drawn. Collected before anything is taken down, and what the scene still shows afterwards stays
function cywTex(S=new Set()){scene.traverse(o=>{for(const m of [].concat(o.material||[])){for(const k in m){const t=m[k];if(t?.isTexture)S.add(t)}if(m.uniforms)for(const k in m.uniforms){const t=m.uniforms[k]?.value;if(t?.isTexture)S.add(t)}}});return S}
{const old=[],T=new Set();/* the hotel is a pack of its own that comes later */lzOn('marina',()=>{const f=mrFree;mrFree=()=>{if(MR.on)cywTex(T),old.push(MR.g,MR.ex,MR.g0,MR.g1,MR.g2,MR.g3,MR.g4,MR.gp,VLT.g);f()}});const y=pyFree;pyFree=()=>{if(PY.g)cywTex(T),old.push(PY.g);y();PY.m=null};
 lzOn('star',()=>{const f=msFree;msFree=()=>{cywTex(T);f()}});const mc=miniClear;miniClear=()=>{const g=MG.g;if(g)cywTex(T);mc();if(g&&!g.parent)g.clear();for(const o of old.splice(0))if(o&&!o.parent)o.clear();if(R3){R3.renderLists.dispose();lgLeave();const on=cywTex();for(const t of T)if(!on.has(t)&&!t.isRenderTargetTexture&&!t.isFramebufferTexture)t.dispose()}T.clear()}}
// ── only when it can not keep up ── (Rick, Dec 30: walking in must not cost any quality, a computer that carries it shows all of it.) Every visit begins with everything on.
// Slow for two seconds on end, after the finish has gone (75c): first the shadows are drawn for every third picture, they are half of all the work in the hotel, then there are fewer points, as on the yacht.
// A screen that never goes faster than thirty is not a slow one (qlSlow). Settings on full: never. A phone known to be weak starts with the lighter shadows
{const cl=miniClear;miniClear=()=>{if(CYW.on&&R3){R3.shadowMap.autoUpdate=true;CYW.on=0}Object.assign(CYW,{n:0,hold:6,sh:0,px:1,bad:0,good:0,lag:.016});cl()};
 const px=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R3.setPixelRatio(Math.min(devicePixelRatio||1,w*h>700000?1.25:dprCap())*CYW.px);R3.setSize(w,h,false)},step=()=>{CYW.hold=2;CYW.bad=CYW.good=0};
 const mt=miniTick;miniTick=dt=>{const me=cywMine()&&dt;if(me){const m=R3.shadowMap;if(S.gfx!==1&&(CYW.sh||cywWeak())){CYW.on=1;m.autoUpdate=false;if(CYW.n++%3===0||CYW.n<8)m.needsUpdate=true}else if(CYW.on){CYW.on=0;m.autoUpdate=true}}
  mt(dt);if(!me||!cywMine())return;if(S.gfx===1&&CYW.px<1){CYW.px=1;px()}
  const now=performance.now(),d=Math.min(.2,Math.max(0,(now-CYW.l)/1000-PACE.x));CYW.l=now;if(d>.19||S.gfx||document.hidden||QL.hold>0){CYW.hold=Math.max(CYW.hold,1);return}if(CYW.hold>0){CYW.hold-=d;CYW.lag=.016;return}CYW.lag=lerp(CYW.lag,d,1-Math.exp(-d*1.4));
  if(CYW.lag>qlSlow()){CYW.good=0;if((CYW.bad+=d)>2){if(!CYW.sh){CYW.sh=1;step()}else if(CYW.px>.6){CYW.px=Math.max(.58,CYW.px*.86);step();px()}}}else{CYW.bad=0;if(CYW.lag<qlGood()&&CYW.px<1){if((CYW.good+=d)>25){CYW.px=Math.min(1,CYW.px*1.12);step();px()}}else CYW.good=0}};
 const ms=miniSize;miniSize=()=>{ms();if(cywMine()&&CYW.px<1)px()}}
