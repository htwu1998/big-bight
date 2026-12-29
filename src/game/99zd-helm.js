// ───────── The helm ───────── (Rick, Dec 28: "you take the wheel after you have put the rod down", "when I drive there is no wheel", "either in the third person or in the first") a wheel that turns, with your hands on it, seen through your own eyes or from behind the boat. S.hsv: 1 from behind
// The wheel in the models is one piece with the console. The first time you drive it is taken out of the picture and one that turns stands in its place: [x, y, z of its middle, how far it leans, its size]
const HVC={skiff:[.12,1.358,2.076,.40,.155],express:[.40,1.992,-.922,.40,.185],sport:[-.02,1.760,-.870,.50,.185],yacht:[0,4.469,.592,1.25,.185],cabin:[.32,1.622,-1.505]};
// where the one that turns stands: clear of the console, on the yacht laid back over the teak (its lower half stood in the wood, Rick, Dec 28). The last number is how far it leans
const HVA={skiff:[.12,1.372,2.130,.42],express:[.40,1.985,-.842,.42],sport:[-.02,1.760,-.815,.42],yacht:[0,4.528,.565,1.06]};
const hvAt=k=>{const c=HVA[k]||HVC[k],h=HELM[k];return c?c:h?[h[0]+.06,h[1]+h[3],h[2]-.36]:null};
// in your own eyes: at the wheel of your own boat. A guest and a paddler look on from behind
const hvOwn=()=>HSD.on&&!HSD.gst&&G.boat!=='kayak'&&!!HSD.hv,hvEyes=()=>hvOwn()&&!S.hsv;
const HVT=new THREE.Vector3(),HVE=new THREE.Euler(0,0,0,'YXZ');
function hvStrip(c){const [x,y,z,a,R]=c,s=Math.sin(a),k=Math.cos(a),inv=new THREE.Matrix4(),M=new THREE.Matrix4(),v=new THREE.Vector3();boatG.updateMatrixWorld(true);inv.copy(boatG.matrixWorld).invert();boatG.traverse(m=>{const p=m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&m.geometry?.attributes.position,ix=p&&m.geometry.index;if(!ix)return;M.multiplyMatrices(inv,m.matrixWorld);const on=new Uint8Array(p.count);let n=0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);const dx=v.x-x,dy=v.y-y,dz=v.z-z,d=dy*s+dz*k,u=dy*k-dz*s;if(Math.abs(d)<.065&&Math.hypot(dx,u)<R+.032){on[i]=1;n++}}if(n<9)return;const A=ix.array.slice();let c2=0;for(let i=0;i+2<A.length;i+=3)if(on[A[i]]&&on[A[i+1]]&&on[A[i+2]]){A[i+1]=A[i+2]=A[i];c2++}if(!c2)return;const g=m.geometry.clone();g.userData={};g.setIndex(new THREE.BufferAttribute(A,1));m.geometry=g})}
function hvWheel(){const k=G.boat,c=hvAt(k),T=c?.[3]??.42;if(!c||!boatG)return null;if(boatG.userData.hvw)return boatG.userData.hvw;if(HVC[k]?.[4])hvStrip(HVC[k]);const old=boatG.userData.cab?.wheel;if(old)old.visible=false;
 const g=new THREE.Group(),w=new THREE.Group(),K=new PYKit(),Q=new PYKit(),wood=k==='yacht'||k==='express',R=.158;K.put(wood?'gloss':'vinyl',new THREE.TorusGeometry(R,.0155,14,48),wood?'#a5642f':'#3b444a');K.put('steel',new THREE.CylinderGeometry(.034,.042,.030,26).rotateX(Math.PI/2),'#cfd6da');K.put('gloss',new THREE.CylinderGeometry(.026,.026,.036,24).rotateX(Math.PI/2),'#12405a');
 for(let i=0;i<5;i++){const a=Math.PI/2+i*Math.PI*.4;K.tube('steel',[Math.cos(a)*.03,Math.sin(a)*.03,0],[Math.cos(a)*(R-.006),Math.sin(a)*(R-.006),.004],.0072,'#dfe5e8')}
 // a wrap of cord at the top, as sailors mark the middle of a wheel
 for(let i=-3;i<4;i++){const a=Math.PI/2+i*.058;K.put('matte',new THREE.TorusGeometry(.0172,.0042,6,14).rotateX(Math.PI/2),'#ff7a2a',at4(Math.cos(a)*R,Math.sin(a)*R,0,0,0,a))}
 K.build(w,()=>1);Q.put('steel',new THREE.CylinderGeometry(.020,.030,T>.6?.13:.20,18).rotateX(Math.PI/2),'#aeb6ba',at4(0,0,T>.6?-.075:-.11));Q.build(g,()=>1);g.add(w);g.position.set(c[0],c[1],c[2]);g.rotation.x=-T;g.traverse(o=>{o.userData.soft=1;if(o.isMesh)o.castShadow=true});boatG.add(g);
 // the pilot boat's own console stands behind dark glass in its model and is not drawn: here it is
 if(k==='cabin'){const D=new PYKit(),d=new THREE.Group();abDash(D,.30,.70,-1.65,1.12);D.build(d,()=>1);const x=abScreens(d,.30,.70,-1.65,1.12,2);x.visible=false;d.traverse(o=>o.userData.soft=1);d.visible=false;boatG.add(d);w.userData.dash=d;dsBuild(d)}
 return boatG.userData.hvw=w}
// both hands on the rim, wherever the wheel is turned to. As bodyHelm, with the arms further out: your eyes need the room
function hvHold(r,st,pu,wy,z){stance(r,{lean:.06+pu*.16,step:.05,wide:.06,dip:.02+pu*.02,hy:0,hd:0,tw:-st*.10});for(const s of 'LR'){const k=s==='L'?-1:1,a=(k>0?.42:Math.PI-.42)-st*.9,T=hvAt(G.boat)?.[3]??.42,p=V3(Math.cos(a)*.158,wy+Math.sin(a)*.158*Math.cos(T),z-Math.sin(a)*.158*Math.sin(T));r.reach(s+' UpperArm',s+' Forearm',s+' Hand',p.add(V3(k*.03,.03,.08)),V3(k*.8,-.7,.4));r.hand(s,V3(-k*.35,-.15,-1),V3(-k*.2,-1,-.25),.95,.6)}r.done()}
const HVZ=.46,HVY=.52;
// who stands there: without a head for your own eyes, as you are from behind
function hvFit(){const F=HSD,c=hvAt(G.boat);F.hv=0;if(!F.on||G.boat==='kayak'||!c)return hvUi();const w=F.hw2=hvWheel();if(!w)return hvUi();F.hv=1;const eyes=hvEyes(),h=HELM[G.boat];if(w.userData.dash)w.userData.dash.visible=eyes;
 if(PPL.ok&&!F.gst){if(F.me){F.me.removeFromParent();freeP(F.me);F.me=null}const m=F.me=eyes?person({...lookOf(S.look),hat:4,eyes:1},'stand',{small:1}):human(S.look,'stand',{mood:0}),r=m.userData.rig;m.traverse(o=>o.frustumCulled=false);if(eyes&&r){m.updateMatrixWorld(true);r.b[r.i('Head')].scale.setScalar(.001)}rig.add(m);shady(m)}
 if(F.me){if(eyes)F.me.position.set(c[0],c[1]-1.10,c[2]+HVZ+.05);else{F.me.position.set(c[0]-.06,h[1],c[2]+.36);F.hy=c[1]-h[1]}F.me.visible=eyes||G.boat!=='cabin'}
 F.ch=F.h;hvUi()}
function hvPose(F){const r=F.me.userData.rig;if(!r)return;if(hvEyes())hvHold(r,F.turn,Math.max(0,F.ac),1.10,-HVZ-.05);else bodyHelm(r,F.turn,Math.max(0,F.ac),F.hy)}
// your eyes: they go with the boat, and take the worst out of the pitching as a neck does
function hvCam(c,q){const a=hvAt(G.boat),F=HSD;rig.updateMatrixWorld();c.position.copy(rig.localToWorld(HVT.set(a[0],a[1]+HVY,a[2]+HVZ)));HVE.set(rig.rotation.x*.55-(F.tall?.44:.36),rig.rotation.y-F.turn*.09,rig.rotation.z*.55,'YXZ');c.up.set(0,1,0);c.quaternion.setFromEuler(HVE);c.fov=(F.tall?86:70)+q*4;c.updateProjectionMatrix();c.updateMatrixWorld()}
Object.assign(HIC,{hvin:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v6M5.200 16l5-3M18.800 16l-5-3"/>',hvout:'<path d="M12 2.500c3 3 4 6 4 10V17H8v-4.500c0-4 1-7 4-10z"/><path d="M9 20.500l-2 1.500M15 20.500l2 1.500M12 20v2"/>'});
function hvUi(){const b=$('hsx');if(!b)return;b.hidden=!hvOwn();const n=S.hsv?tr('At the wheel','第一人称'):tr('From behind','第三人称');if(b._n!==n){b._n=n;b.innerHTML=hic(S.hsv?'hvin':'hvout');b.title=n;b.setAttribute('aria-label',n)}}
function hvTurn(){if(!hvOwn()||HSD.end)return;S.hsv=S.hsv?0:1;save();snd.click();hvFit()}
{const b=el('button','gl');b.id='hsx';b.hidden=true;b.onclick=e=>{e.stopPropagation();hvTurn()};$('hsv').append(b);
 const s0=hsStart;hsStart=g=>{s0(g);if(HSD.on)hvFit()};const e0=hsEnd;hsEnd=c=>{const w=boatG?.userData.hvw;e0(c);if(w&&!HSD.on){w.rotation.z=0;if(w.userData.dash)w.userData.dash.visible=false}};
 addEventListener('keydown',e=>{if(e.code==='KeyC'&&HSD.on&&!e.repeat&&!e.metaKey&&!e.ctrlKey){e.preventDefault();hvTurn()}});
 // with the rod put down, wherever you stand aboard. By the wheel itself it is the first thing at hand
 const near=()=>{const c=hvAt(G.boat);return!!c&&Math.hypot(FRE.x-c[0],FRE.z-c[2])<1.1&&Math.abs(FRE.y+1-c[1])<.9};
 // Elsewhere aboard it is one of the icons in the + (Rick, Dec 29)
 const can=()=>hsWheel()&&!BW.dn&&!BW.cl&&!DF.c&&!CB.sit&&!HM.ph&&!G.moving;BW.acts.push(()=>can()&&near()?[[tr('Take the wheel','掌舵'),hsTake,1]]:null);
 const fu=freUi;freUi=()=>{fu();const B=$('frb');if(!FRE.on||FRE.self||!B||$('fr-h')||!hsWheel())return;const b=el('button','gl'),t=tr('Take the wheel','掌舵');b.id='fr-h';b.innerHTML=hic('helm')+`<span>${t}</span>`;b.setAttribute('aria-label',t);b.title=t;b.onclick=()=>{if(CB.sit)cbUp();if(can())hsTake()};B.prepend(b);fafPut();fafWay()};/* a new captain, a new rank: it comes and goes while you walk about */setInterval(()=>{if(!document.hidden&&FRE.on&&!FRE.self&&!CB.sit&&!!$('fr-h')!==hsWheel())freUi()},900)}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#hsv>#hsx{bottom:calc(138px + env(safe-area-inset-bottom,0px));min-width:54px;width:54px;padding:0;justify-content:center}@media(max-aspect-ratio:1/1){body.hskay #hsv>#hsx{bottom:calc(76px + env(safe-area-inset-bottom,0px))}}`}));
