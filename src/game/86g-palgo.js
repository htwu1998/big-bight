// ───────── She comes along to the yachts ───────── whoever you invited walks behind you on the Avalon and the Olympic, the way you went, so she never has to find a way of her own
const PLG={m:null,on:'',tr:[],p:null,say:0,idle:0};
// where you are, and whether you are on your own two feet
const plgMe=()=>PLG.on==='star'?{x:PR.x,y:0,z:PR.z,h:PR.yaw,free:!MS.ride&&!MS.act&&!MS.show}:{x:YWK.x,y:YWK.y,z:YWK.z,h:YWK.yaw,free:!!PY.ws&&!PY.gate&&!JS.on&&!AC.on};
function plgOk(x,z,y){if(PLG.on==='star'){const s=msSolve(x,z);return !s[3]&&Math.hypot(s[0]-x,s[1]-z)<.05}const f=wkFit(x,z,y);return f!==null&&Math.abs(f-y)<.3}
// a free place next to you: behind you if there is one
function plgSpot(q){for(const R of [1.15,.85,.65])for(const a of [Math.PI,2.5,-2.5,1.9,-1.9,1.2,-1.2]){const h=q.h+a,x=q.x-Math.sin(h)*R,z=q.z-Math.cos(h)*R;if(plgOk(x,z,q.y))return[x,q.y,z]}return[q.x,q.y,q.z]}
function plgOut(){const m=PLG.m;PLG.m=null;PLG.on='';PLG.tr=[];PLG.p=null;$('plgb')?.remove();if(m){m.g.removeFromParent();freeP(m.g);const b='pal_'+m.k;LV.bub.get(b)?.s?.removeFromParent();LV.bub.delete(b)}}
function plgIn(on,par){plgOut();const k=palOn();if(!k||!par)return;const g=palLady(k,0);PLG.on=on;PLG.par=par;PLG.say=on==='star'?9:6;PLG.idle=0;g.visible=false;shady(g);PLG.lab=nameTag(palN(k),FCOL[3]);PLG.lab.position.y=2;g.add(PLG.lab);g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});/* she is carried from boat to boat, so where she was first drawn says nothing */par.add(g);PLG.m={k,g,t:{k:0,h:0},v:0,h:0,act:0};spLoad('pal')}
function plgSay(a){const m=PLG.m;if(m)palSay(m.k,a,{pri:1})}
function plgBtn(show){const h=$('pyb');let b=$('plgb');if(!h||!show){if(b)b.hidden=true;return}
 if(!b){b=el('button');b.id='plgb';b.onclick=()=>{snd.click();const m=PLG.m;if(!m)return;m.gx={k:Math.random()<.5?0:1,t:0};PLG.say=30;PLG.n=((PLG.n??-1)+1)%PALB.yacht.length;plgSay(PALB.yacht[PLG.n])};h.append(b)}
 b.hidden=false;const t=tr(`Talk to ${palN(PLG.m.k)}`,`跟${palN(PLG.m.k)}说句话`);if(b.textContent!==t)b.textContent=t}
function plgTick(dt){const m=PLG.m;if(!m)return;const g=m.g,p=g.position,d=Math.min(dt,.05);if(S.pal!==m.k||coop())return plgOut();
 // on the way over in the tender she sits on the bench
 if(PLG.on==='star'&&MS.ride){const b=MSB.m;if(b&&g.parent!==b){b.add(g);p.set(-.88,.56,1.5);g.rotation.y=-Math.PI/2;PLG.p=null}g.visible=true;PLG.lab.visible=false;m.v=0;m.eye=null;lvPose(m,d,13);return}
 if(g.parent!==PLG.par){PLG.par.add(g);PLG.p=null}
 const q=plgMe();if(!PLG.p&&!q.free){g.visible=false;return plgBtn(0)}
 const L=PLG.tr,l=PLG.p;
 if(q.free){const s=l?Math.hypot(q.x-l[0],q.z-l[2]):99;
  // you were taken somewhere else: up a ladder, to another deck
  if(!l||s>2.2||Math.abs(q.y-l[1])>1.1&&s<.6){p.set(...plgSpot(q));m.h=Math.atan2(-(q.x-p.x),-(q.z-p.z));L.length=0;PLG.p=[q.x,q.y,q.z];g.visible=true}
  else if(s>.2){L.push([q.x,q.y,q.z]);PLG.p=[q.x,q.y,q.z];if(L.length>260)L.shift()}}
 // how far it still is along the way you went
 let len=0,a=[p.x,p.y,p.z];for(const c of L){len+=Math.hypot(c[0]-a[0],c[2]-a[2]);a=c}len+=Math.hypot(q.x-a[0],q.z-a[2]);
 const D=Math.hypot(q.x-p.x,q.z-p.z),near=D<1.15&&Math.abs(q.y-p.y)<.4;let v=near||len<1.35?0:clamp((len-1.1)*2,.7,4.2),go=v*d,h=null;
 while(go>0&&L.length){const c=L[0],s=Math.hypot(c[0]-p.x,c[2]-p.z);if(s<.02){p.y=c[1];L.shift();continue}h=Math.atan2(-(c[0]-p.x),-(c[2]-p.z));const u=Math.min(1,go/s);p.set(lerp(p.x,c[0],u),lerp(p.y,c[1],u),lerp(p.z,c[2],u));go-=s*u;if(u>=1)L.shift();else break}
 if(h===null)v=0;if(near&&L.length>1)L.splice(0,L.length-1);
 // you walk into her: she makes room
 if(D<.72&&q.free&&Math.abs(q.y-p.y)<.4){const e=D>.03?[(p.x-q.x)/D,(p.z-q.z)/D]:[Math.sin(q.h),Math.cos(q.h)],k=1.7*d;for(const w of [0,1.3,-1.3]){const c=Math.cos(w),s=Math.sin(w),x=p.x+(e[0]*c-e[1]*s)*k,z=p.z+(e[0]*s+e[1]*c)*k;if(plgOk(x,z,p.y)){p.x=x;p.z=z;v=Math.max(v,.7);break}}}
 if(h===null)h=D>.3?Math.atan2(-(q.x-p.x),-(q.z-p.z)):m.h;m.h+=nrm(h-m.h)*(1-Math.exp(-d*(v?9:3.2)));g.rotation.y=m.h;m.v=lerp(m.v,v,1-Math.exp(-d*9));
 // music on, and nobody in a hurry: on the dance floor she dances
 PLG.idle=v?0:PLG.idle+d;const fl=PLG.on==='partyyacht'&&Math.abs(p.y-PYD.d1)<.3&&Math.abs(p.x)<2.2&&p.z>10.4&&p.z<14.4,cam=MG.cam;m.eye=cam;m.act=fl&&PLG.idle>2.5?10:0;lvPose(m,d,m.act);
 g.getWorldPosition(_mv);const C=_mv.distanceTo(cam.position);lvBubAt(g,'pal_'+m.k,Math.max(.5,D),1.98);PLG.lab.visible=C<9&&!LV.bub.has('pal_'+m.k);g.visible=D>.3||Math.abs(q.y-p.y)>.4;
 if(q.free&&!$('btk')&&!DK.on&&!SPV.on&&(PLG.say-=d)<=0){PLG.say=rnd(45,80);PLG.i=((PLG.i??-1)+1)%(PALB.yacht.length+1);plgSay(PALB.yacht[PLG.i]||palPick(PALB.idle))}
 plgBtn(q.free&&D<4)}
{const P=PLAY.partyyacht,s=P.start,t=P.tick,f=pyFree;P.start=function(...a){const r=s.apply(this,a);plgIn('partyyacht',PY.g);return r};P.tick=function(dt){t.call(this,dt);if(PLG.on==='partyyacht'&&PY.on)plgTick(dt)};pyFree=()=>{if(PLG.on==='partyyacht')plgOut();f()};
 lzOn('star',()=>{const Q=PLAY.star,s1=Q.start,t1=Q.tick,f1=msFree;Q.start=function(...a){const r=s1.apply(this,a);plgIn('star',MS.dk);return r};Q.tick=function(dt){t1.call(this,dt);if(PLG.on==='star'&&MS.on)plgTick(dt)};msFree=()=>{if(PLG.on==='star')plgOut();f1()}})}
document.head.append(Object.assign(document.createElement('style'),{textContent:'#pyb #plgb{background:var(--gari,#ff8a5c);color:#1c0d04}'}));
