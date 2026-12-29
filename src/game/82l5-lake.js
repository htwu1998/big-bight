// ───────── The lake, alive ───────── a bobber you can watch, and fish rising somewhere out there
// The bobber set (33-gear) is lake-only and its card has always said "watch it dip", but nothing
// floated on the water: in sink the line's end is under the surface and the lure mesh is hidden.
// So here is the bobber itself, sitting where the line meets the water (the same sums draw3 makes
// for the line), riding the waves, trembling while a fish looks, dipping with every tap, and going
// under as the rod loads. The dock game (86b) already plays its bobber this way; this is that
// promise kept on the lake. And on a lake with fish that feed on top, one rises now and then away
// from your line — a ring to cast at next time, nothing more. It never touches a bite or a number.
const BOB={g:null,d:0,pl:0,rt:0};
function bobMesh(){if(BOB.g)return BOB.g;const g=new THREE.Group();
 const top=new THREE.Mesh(new THREE.SphereGeometry(.055,14,8,0,Math.PI*2,0,Math.PI/2),std('#e2452f',{roughness:.35}));
 const bot=new THREE.Mesh(new THREE.SphereGeometry(.055,14,8,0,Math.PI*2,Math.PI/2,Math.PI/2),std('#f2f0e9',{roughness:.35}));
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.07,6),std('#2b2f33',{roughness:.5}));stem.position.y=.07;
 g.add(top,bot,stem);g.scale.setScalar(1.7);g.visible=false;scene.add(g);return BOB.g=g}
// a ring on the water, now and then, where a fish that lives near the top is feeding — lakes only
function lakeRise(dt){if(!G.P||G.P.sea||G.bite||W3.pic||!(G.mode==='idle'||G.mode==='sink')){BOB.rt=Math.max(BOB.rt||0,4);return}
 BOB.rt-=dt;if(BOB.rt>0)return;BOB.rt=rnd(7,14);
 const top=(G.here||[]).filter(p=>SP[p.k].zone[0]<=.22&&p.v>.7);if(!top.length)return;
 const a=rnd(Math.PI*2),r=rnd(9,26),x=G.cx+Math.sin(a)*r,z=G.cz-Math.cos(a)*r;
 if(G.mode==='sink'){const L=G.L,lx=G.cx+Math.sin(G.hdg+G.az)*L.h*.3048,lz=G.cz-Math.cos(G.hdg+G.az)*L.h*.3048;if(Math.hypot(x-lx,z-lz)<6)return}
 boil(x,z,3,.3);if(Math.random()<.35)setTimeout(()=>{if(G.on&&!G.P?.sea)boil(x+rnd(-1.5,1.5),z+rnd(-1.5,1.5),2,.22)},650)}
function bobDraw(dt){const E=G.on?(G.E||rigEnd()):null,on=G.on&&G.mode==='sink'&&!!E?.bob&&!W3.pic&&!G.pause&&G.L.h>4;
 if(!on){if(BOB.g)BOB.g.visible=false;BOB.d=0;BOB.pl=0;lakeRise(dt);return}
 const g=BOB.g||bobMesh(),L=G.L,t=G.t;
 // where the line goes in: tip height and distance from the middle, then the same entry point
 let tr=.55,th=1.25;const tp=typeof GUR!=='undefined'?GUR.t:null;if(tp){tr=Math.hypot(tp.x-G.cx,tp.z-G.cz);th=Math.max(.4,tp.y)}
 const h=L.h*.3048,d=L.d*.3048,rr=Math.max(tr+.25,tr+(h-tr)*th/(th+d)),p=lineIn(rr,G.az),y=waveAt(p.x,p.z,t);
 const b=G.bite;let want=0;
 if(b){if(b.st==='take'||b.st==='late')want=.05+.17*rodLoad(b);else want=(b.st==='tap'?.015+.12*G.tw:.010+.16*G.tw)}
 BOB.d=lerp(BOB.d||0,want,1-Math.exp(-dt*9));
 if(BOB.d>.13&&!BOB.pl){BOB.pl=1;splashAt(p,6,.4)}if(!b)BOB.pl=0;
 const sx=(waveAt(p.x,p.z-1.4,t)-waveAt(p.x,p.z+1.4,t))/2.8,sz=(waveAt(p.x+1.4,p.z,t)-waveAt(p.x-1.4,p.z,t))/2.8;
 g.position.set(p.x,y+.012-BOB.d,p.z);g.rotation.set(-sx*1.6+BOB.d*1.6,G.hdg+G.az,sz*1.6);g.visible=true;lakeRise(dt)}
{const d0=draw3;draw3=dt=>{d0(dt);bobDraw(dt)}}
