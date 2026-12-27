// ───────── Two sliding doors on the Avalon ───────── (Rick, Dec 27)
// The galley's door on the main deck opens by itself for whoever comes near, you or the waiter with a tray, and closes behind them.
// The bridge's door on the upper deck stays shut: come up to it and tap, it slides open, and closes again once you are well away on either side.
// Each is two panes of glass in brass that part in the middle. A shut door stops your feet (wkFit) like a wall
const YDR={L:[{k:'galley',y:()=>PYD.d1,x:0,z:-7.12,w:1.36,h:2.06,auto:1,o:0},{k:'bridge',y:()=>PYD.d2,x:0,z:-8.0,w:1.46,h:2.04,auto:0,o:0,want:0}],t:0};
acStart.push(()=>{const gm=new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:.26,roughness:.05,metalness:.3,depthWrite:false,side:THREE.DoubleSide}),bm=new THREE.MeshStandardMaterial({color:BRASS,metalness:.8,roughness:.32});
 for(const d of YDR.L){d.o=0;d.want=0;d.P=[-1,1].map(s=>{const g=new THREE.Group(),w=d.w/2,p=new THREE.Mesh(new THREE.PlaneGeometry(w,d.h),gm);p.position.y=d.h/2;p.renderOrder=8;g.add(p);for(const [a,b,c,x,y] of [[w,.05,.04,0,d.h-.025],[w,.07,.04,0,.035],[.04,d.h,.04,-w/2+.02,d.h/2],[.04,d.h,.04,w/2-.02,d.h/2]]){const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),bm);m.position.set(x,y,0);g.add(m)}const hd=new THREE.Mesh(new THREE.BoxGeometry(.03,.36,.07),bm);hd.position.set(-s*(w/2-.1),1.05,0);g.add(hd);g.userData.s=s;g.traverse(o=>{if(o.isMesh)o.userData.keep=1});PY.g.add(g);return g});
  // the rail it hangs from
  const r=new THREE.Mesh(new THREE.BoxGeometry(d.w*2+.1,.05,.07),bm);r.position.set(d.x,d.y()+d.h+.03,d.z);r.userData.keep=1;PY.g.add(r);ydrPut(d)}});
function ydrPut(d){const e=d.o*d.o*(3-2*d.o),w=d.w/2;for(const g of d.P)g.position.set(d.x+g.userData.s*(w/2+w*.96*e),d.y(),d.z)}
const ydrBy=(d,x,y,z,r)=>Math.abs(y-d.y())<1.2&&Math.hypot(x-d.x,z-d.z)<r;
function ydrTick(dt){if(!PY.on||!YWK.R)return;dt=Math.min(dt,.06);for(const d of YDR.L){if(!d.P)continue;const me=PY.ws&&ydrBy(d,YWK.x,YWK.y,YWK.z,d.auto?2.1:1.0),w=typeof WAI!=='undefined'?WAI.c?.g?.position:null,him=d.auto&&w&&ydrBy(d,w.x,w.y,w.z,1.9);
  if(d.auto)d.want=me||him?1:0;else if(d.want&&!ydrBy(d,YWK.x,YWK.y,YWK.z,3.2))d.want=0;
  const o0=d.o;d.o=clamp(d.o+(d.want?1:-1)*dt*1.8,0,1);if(o0===0&&d.o>0||o0===1&&d.o<1)try{if(PY.ws&&ydrBy(d,YWK.x,YWK.y,YWK.z,7))snd.hiss(.4,1500,.04,.8,800)}catch(e){}if(d.o!==o0)ydrPut(d)}}
function ydrOpen(){const d=YDR.L[1];d.want=1;snd.click();try{snd.thud(.12,200)}catch(e){}}
// a shut door is a wall to your feet
{const f0=wkFit;wkFit=(x,z,y,r)=>{if(!YDR.all)for(const d of YDR.L)if(d.P&&d.o<.55&&Math.abs(z-d.z)<.24&&Math.abs(x-d.x)<d.w/2+.08&&Math.abs(y-d.y())<1.2)return null;return f0(x,z,y,r)};
 /* the plan of where feet can go is drawn with every door open: the bridge is part of the ship */const r0=wkReach;wkReach=()=>{YDR.all=1;try{return r0()}finally{YDR.all=0}};
 AC.spots.push({k:'brdoor',near:()=>{const d=YDR.L[1];return!!d.P&&!d.want&&d.o<.2&&acNearY(d.y())&&Math.abs(YWK.x-d.x)<d.w/2+.5&&Math.abs(YWK.z-d.z)<1.25},btn:()=>[[tr('Open the bridge door','打开驾驶舱的门'),ydrOpen]]});
 const P=PLAY.partyyacht,tk=P.tick;P.tick=function(dt){tk.call(this,dt);ydrTick(dt)}}
// ── into the glass pool at the stern ── from the platform before its glass or from the main deck behind it you get in, sit in the water at the glass end and look out over the sea; the water gives a little strength back (Rick, Dec 27: the pool could not be entered)
const GPL={on:0,t:0};
function glpIn(){const [px,pa,pb,pt]=BC.pool,z=pb-.62,wy=pt-.09;if(!acSit({n:['Glass pool','玻璃泳池'],swim:1,eye:[0,wy+.40,z],at:[0,wy+.05,z+7],hip:[0,z],y:wy-.62,h:.16,up:.05,ry:Math.PI,end:()=>{GPL.on=0;snd.splash(.35)}}))return;GPL.on=1;GPL.t=0;snd.splash(.6);acBar([[tr('Get out','出来'),acUp]],1);$('mc').textContent=tr('Cool water, the sea beyond the glass. Your strength comes back slowly.','池水清凉，玻璃外面就是海。体力慢慢回来。');setTimeout(()=>{if(GPL.on)$('mc').textContent=''},5000)}
AC.spots.push({k:'gpool',near:()=>{const [px,pa,pb]=BC.pool;return acAt(0,BC.top,pb+1.0,1.9)||acAt(0,PYD.d1,pa-.6,1.7)},btn:()=>[[tr('Get into the glass pool','下玻璃泳池'),glpIn]]});
{const P=PLAY.partyyacht,tk=P.tick;P.tick=function(dt){tk.call(this,dt);if(GPL.on&&AC.on){GPL.t+=dt;stAdd(Math.min(dt,.1)*1.2)}else GPL.on=0}}
