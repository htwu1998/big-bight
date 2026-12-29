// ───────── A cup of coffee ───────── (Rick, Dec 28: "no animation") the kettle comes to the boil and whistles, you lift it, pour, put it back on its ring, and drink. The kettle and the cup are the ones that stand there (99zf)
const CFE={on:0};
const cfE=(a,b,t)=>smooth3(a,b,t);
// where to stand: right up against the counter in front of kettle and cup, closer than the walking floor goes, and the free floor to step back to
function cfStand(k,c){const T=LSD[LSO.k]?.t[k.i.t];let b=[FRE.x,FRE.z],bd=9;for(let r=.50;r<1.5;r+=.06)for(let i=0;i<32;i++){const a=i/32*Math.PI*2,x=k.x+Math.cos(a)*r,z=k.z+Math.sin(a)*r,f=freFloor(x,z,FRE.y);if(f===null||Math.abs(f-FRE.y)>.06)continue;const d=r+Math.hypot(x-FRE.x,z-FRE.z)*.2;if(d<bd){bd=d;b=[x,z]}}if(!T)return[b,b];const s=Math.sin(T.ry),q=Math.cos(T.ry),L=(x,z)=>[(x-T.x)*q-(z-T.z)*s,(x-T.x)*s+(z-T.z)*q],X=(L(k.x,k.z)[0]+L(c.x,c.z)[0])/2,Z=(Math.sign(L(b[0],b[1])[1])||1)*(T.d/2+.06);return[[T.x+X*q+Z*s,T.z-X*s+Z*q],b]}
function cbKettle(){if(CFE.on||FRE.dr||!LSO.g||!LSO.s)return;const L=LSO.s,ki=L.findIndex(s=>s.i.k==='kettle');if(ki<0)return;const k=L[ki],near=s=>Math.hypot(s.x-k.x,s.z-k.z),cups=L.map((s,i)=>[s,i]).filter(([s])=>(s.i.k==='mug'||s.i.k==='cup')&&s.h<2&&!s.sp&&near(s)<.8&&Math.abs(s.y-k.y)<.15).sort((a,b)=>near(a[0])-near(b[0]));
 /* you go to the counter first: poured from across the cabin the arm was two metres long (Rick, Dec 28) */
 const o=CFE.o={fx:FRE.x,fz:FRE.z,ki,k,km:LSO.g.children[ki],t:0,ls:LSO.g,n:0};let c=cups[0];
 if(c){o.c=c[0];o.cm=LSO.g.children[c[1]];o.c.vx=o.c.vz=0}else{/* every cup is on the floor: a clean one from the cupboard */const T=LSD[LSO.k].t[k.i.t],s=Math.sin(T.ry),q=Math.cos(T.ry),X=clamp((k.x-T.x)*q-(k.z-T.z)*s+.24,-T.w/2+.08,T.w/2-.08),Z=.04;o.tmp=1;o.c={x:T.x+X*q+Z*s,y:T.y+LSH.mug,z:T.z-X*s+Z*q,q:new THREE.Quaternion(),i:{k:'mug',c:'#f1ece0'}};o.cm=lsMake(o.c.i);o.cm.position.set(o.c.x,o.c.y,o.c.z);LSO.g.add(o.cm)}
 const [at,bk]=cfStand(k,o.c);[o.x,o.z]=at;o.bk=bk;
 k.hold=1;o.c.hold=1;o.co=o.cm.userData.o;o.co.visible=false;o.p0=o.km.position.clone();o.q0=o.km.quaternion.clone();
 // over the cup: the spout ends .11 to the side of the kettle's middle. It turns to the cup, then tips
 const dx=o.c.x-k.x,dz=o.c.z-k.z,h=Math.atan2(dz,-dx);o.q1=new THREE.Quaternion().setFromAxisAngle(UP,h+.464);o.dir=new THREE.Vector3(dx,0,dz).normalize();o.ax=new THREE.Vector3(o.dir.z,0,-o.dir.x);
 // steam from the spout, and the stream
 o.st=[];const m=czMats().steam;for(let i=0;i<8;i++){const s=new THREE.Sprite(m.clone());s.material.depthTest=true;s.renderOrder=10;LSO.g.add(s);o.st.push(s)}
 o.jet=new THREE.Mesh(CFE.jg??=(()=>{const g=new THREE.CylinderGeometry(.0042,.0030,1,8).translate(0,-.5,0);g.userData.keep=1;return g})(),CFE.jm??=(()=>{const q=new THREE.MeshStandardMaterial({color:'#5a3419',roughness:.12,transparent:true,opacity:.92});q.userData.keep=1;return q})());o.jet.visible=false;LSO.g.add(o.jet);
 if(POV.ok)try{const a=povHand('cradle');o.h=a;a.visible=false;a.traverse(q=>{q.userData.soft=1;if(q.isMesh){q.castShadow=false;q.raycast=()=>{}}});LSO.g.add(a)}catch{}
 const a=Math.atan2((k.x+o.c.x)/2-at[0],-((k.z+o.c.z)/2-at[1]));o.yaw=a;o.pit=-Math.atan2(FRE.y+1.72-k.y-.12,Math.max(.3,Math.hypot(k.x-at[0],k.z-at[1])));CFE.on=1;snd.tone(700,.03,'square',.05,500);snd.hiss(1.7,900,.10,.9,2600);cbBar()}
// everything back as it was
function cfEnd(){const o=CFE.o;if(!o)return;if(!o.dn&&o.bk&&FRE.on&&LSO.g===o.ls&&CB.on)[FRE.x,FRE.z]=o.bk;CFE.on=0;CFE.o=null;delete o.k.hold;delete o.c.hold;o.k.g=o.c.g=6;o.km.position.copy(o.p0);o.km.quaternion.copy(o.q0);o.co.position.y=0;o.co.visible=!o.c.sp;o.cm.visible=true;if(o.tmp)o.cm.removeFromParent();for(const s of o.st){s.removeFromParent();s.material.dispose()}o.jet.removeFromParent();if(o.h){o.h.removeFromParent();o.h.traverse(q=>{if(q.isMesh&&!q.material.userData.keep&&!q.geometry.userData.keep)q.material.dispose()})}if(o.dr&&FRE.dr===o.dr){freEnd();FRE.sip=0;freUi()}cbBar()}
const cfT=new THREE.Quaternion(),cfV=new THREE.Vector3(),cfW=new THREE.Vector3();
function cfTick(dt){const o=CFE.o;if(!o)return;if(!FRE.on||!G.on||LSO.g!==o.ls||!o.dr&&(CB.sit||FRE.self))return cfEnd();const T=o.t+=dt,K=o.km,C=o.c;
 // look at what your hands are doing
 if(T<1.05){const e=cfE(0,1,T);FRE.x=lerp(o.fx,o.x,e);FRE.z=lerp(o.fz,o.z,e)}else if(T>5.15&&!o.dn){const e=cfE(5.15,5.95,T);FRE.x=lerp(o.x,o.bk[0],e);FRE.z=lerp(o.z,o.bk[1],e);if(e>=1)o.dn=1}else if(T<5.15){FRE.x=o.x;FRE.z=o.z}if(T<5.4){const e=1-Math.exp(-dt*4.5);FRE.yaw=nrm(FRE.yaw+nrm(o.yaw-FRE.yaw)*e);FRE.pit=lerp(FRE.pit,o.pit,e)}
 const once=(t,f)=>{if(T>=t&&o.n<t){o.n=t;f()}},go=cfE(1.75,2.5,T)*(1-cfE(4.55,5.25,T)),tip=cfE(2.45,2.85,T)*(1-cfE(4.25,4.6,T))*.86;
 once(1.25,()=>{snd.tone(1650,.55,'sine',.07,2250);snd.tone(1700,.55,'triangle',.03,2300)});once(1.8,()=>snd.tone(420,.05,'triangle',.08,520));once(2.8,()=>snd.hiss(1.5,700,.13,.8,1900));once(5.2,()=>{snd.thud(.22,300);snd.tone(900,.04,'triangle',.05,700)});
 // the lid rattles as it boils, then it is lifted over
 const boil=cfE(.5,1.3,T)*(1-go);cfV.set(C.x,C.y+.115,C.z).addScaledVector(o.dir,-.118);K.position.lerpVectors(o.p0,cfV,go);K.position.y+=Math.sin(Math.PI*go)*.07+boil*.0012*Math.sin(T*70);K.quaternion.copy(o.q0).slerp(o.q1,go).premultiply(cfT.setFromAxisAngle(o.ax,tip));K.position.y+=tip*.045;K.updateMatrix();
 // the stream
 const pour=tip>.6;cfV.set(-.110,.093,.055).applyQuaternion(K.quaternion).add(K.position);o.lv=lerp(-.056,0,clamp((T-2.75)/1.6,0,1));const y1=C.y+.031+o.lv,l=cfV.y-y1;o.jet.visible=pour&&l>0;if(o.jet.visible){o.jet.position.copy(cfV);cfW.set(C.x-cfV.x,-l,C.z-cfV.z);o.jet.scale.set(1,cfW.length(),1);o.jet.quaternion.setFromUnitVectors(lsV.set(0,-1,0),cfW.normalize())}o.co.visible=T>2.75;o.co.position.y=o.lv;
 // steam: from the spout while it boils, from the cup once it is full
 o.st.forEach((s,i)=>{const cup=T>3.2,u=(T*.55+i/8)%1,b=cup?1:cfE(.4,1.3,T)*(1-.6*go);if(cup)s.position.set(C.x+Math.sin(u*6+i*2)*.014,C.y+.05+u*.20,C.z+Math.cos(u*5+i)*.012);else s.position.set(cfV.x+Math.sin(u*5+i)*.012-o.dir.x*0,cfV.y+.012+u*.20,cfV.z+Math.cos(u*4+i)*.012);s.scale.setScalar(.035+u*.10);s.material.opacity=o.dr?0:.5*b*Math.sin(Math.PI*u)});
 // your hand on the handle: it reaches out, and lets go when the kettle stands
 if(o.h){const a=cfE(1.35,1.75,T)*(1-cfE(5.2,5.6,T));o.h.visible=a>.02;if(o.h.visible){const E=cfW.set(FRE.x+Math.cos(FRE.yaw)*.24-Math.sin(FRE.yaw)*.10,FRE.y+1.22,FRE.z+Math.sin(FRE.yaw)*.24+Math.cos(FRE.yaw)*.10).clone(),g=CFH;o.h.quaternion.setFromEuler(lsE.set(g[3],g[4],g[5],'YXZ')).premultiply(cfT.setFromAxisAngle(UP,-FRE.yaw));cfV.set(0,.183,0).applyQuaternion(K.quaternion).add(K.position);const q=new THREE.Vector3(g[0],g[1],g[2]).applyQuaternion(o.h.quaternion);cfV.add(q);o.h.position.copy(E).lerp(cfV,a);const d=o.h.position.distanceTo(E);if(d>.05)aimSleeve(o.h,E);/* the sleeve is as long as the reach: its open end stays behind you */const sl=o.h.userData.s;sl.scale.z=clamp(d/.30,1,2.9);/* what is sewn to the cuff keeps its own length */for(const q of sl.children)q.scale.z=1/sl.scale.z}}
 // and now the cup
 if(T>5.45&&!o.dr){const g=new THREE.Group(),m=lsMake({...C.i,k:'mug'});m.position.y=-.012;m.rotation.y=-.6;g.add(m);if(POV.ok)try{const h=povHand('cradle');h.position.set(.052,-.012,.012);h.rotation.set(0,0,1.35);h.scale.setScalar(.98);g.add(h);g.userData.h=h}catch{}g.traverse(q=>{if(q.isMesh){q.castShadow=false;q.frustumCulled=false;q.onBeforeRender=depthNear;q.onAfterRender=depthAll}});cam.add(g);o.cm.visible=false;o.dr=FRE.dr={g,k:'h',t:0,q:0,did:1,cf:1};freUi()}
 if(o.dr){if(FRE.dr!==o.dr)return cfEnd();if(o.dr.t>3.7&&!o.ok){o.ok=1;stAdd(12);tmpAdd(1);say(tr('Hot coffee. You are wide awake.','热咖啡下肚，精神来了。'))}}}
// how the hand lies on the handle: where, and which way
const CFH=[0,-.02,.03,-.2,0,1.35];
{const b0=cbBar;cbBar=()=>{b0();if(CFE.on){const b=$('cbb');b.replaceChildren();b.hidden=true}};const e0=freEnd;freEnd=()=>{const c=FRE.dr?.cf;e0();if(c&&CFE.o){CFE.o.dr=null;cfEnd()}};
 const t0=cbTick;cbTick=dt=>{t0(dt);try{cfTick(dt)}catch(e){console.warn('coffee',e);CFE.on=0;CFE.o=null}};const o0=cbOut;cbOut=q=>{cfEnd();return o0(q)}}
