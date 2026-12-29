// ───────── The card room of the Avalon, shut and snug ───────── (Rick, Dec 28)
// The two glass doors to the side decks (their frames are in 73c, PYSD) are shut unless somebody stands at them: you or a friend. A shut door stops your feet
// Every window has a roller blind. One tap at a window and all of them go down or up, for everybody aboard: bl = [down, how often it was turned]
const CRM={D:[-1,1].map(s=>({s,o:0,g:null})),z:(PYSD[0]+PYSD[1])/2,w:PYSD[0]-PYSD[1],x:3.2,dn:0,n:0,k:0,B:null};
// [where along the wall, how wide, 0 the side walls or 1 the wall aft, which side]
const CRW=[-1,1].flatMap(s=>[[3.7,2.46,0,s],[1.1,2.46,0,s],[-1.5,2.46,0,s],[-4.92,.84,0,s],[-6.70,2.40,0,s],[1.55,.98,1,s],[2.63,.98,1,s]]);
acStart.push(()=>{const keep=o=>{o.traverse(m=>{if(m.isMesh)m.userData.keep=1});PY.g.add(o);return o},gm=new THREE.MeshStandardMaterial({color:'#bfe0ea',transparent:true,opacity:.24,roughness:.05,metalness:.3,depthWrite:false,side:THREE.DoubleSide}),bm=new THREE.MeshStandardMaterial({color:BRASS,metalness:.8,roughness:.32}),H=2.02,W=CRM.w+.04;
 for(const d of CRM.D){d.o=0;const g=new THREE.Group(),bx=(a,b,c,y,z,m,x=0)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);q.position.set(x,y,z);g.add(q);return q};bx(.02,H-.08,W-.06,H/2,0,gm).renderOrder=8;for(const z of [-1,1])bx(.045,H-.03,.06,H/2,z*(W/2-.03),bm);for(const y of [.05,H-.045])bx(.045,.07,W-.04,y,0,bm);for(const x of [-1,1])bx(.02,.36,.02,1.03,W/2-.10,bm,x*.055);d.g=keep(g);cdPut(d)}
 // the blinds: a roller, the cloth and the bar at its lower edge, each kind drawn in one go
 const n=CRW.length,im=(q,m)=>{const o=new THREE.InstancedMesh(q,m,n);o.frustumCulled=false;return keep(o)},tx=(()=>{/* linen: threads down the cloth, a hem at the lower edge */const c=canv(256,128),x=c.getContext('2d'),R=seeded(7);x.fillStyle='#fff';x.fillRect(0,0,256,128);for(let i=0;i<256;i+=2){x.fillStyle=`rgba(120,92,52,${.05+R()*.17})`;x.fillRect(i,0,1+R(),128)}for(let i=0;i<5;i++){x.fillStyle='rgba(110,84,48,.10)';x.fillRect(12+i*56,0,5,128)}const g=x.createLinearGradient(0,112,0,128);g.addColorStop(0,'rgba(90,66,36,0)');g.addColorStop(.2,'rgba(90,66,36,.32)');g.addColorStop(.35,'rgba(90,66,36,.06)');g.addColorStop(1,'rgba(90,66,36,.22)');x.fillStyle=g;x.fillRect(0,112,256,16);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.x=3;t.anisotropy=8;return t})(),cl=new THREE.MeshStandardMaterial({color:'#e2d0ae',map:tx,emissiveMap:tx,roughness:.95,side:THREE.DoubleSide,emissive:'#d9b98a',emissiveIntensity:.10});
 CRM.B=[im(new THREE.CylinderGeometry(.034,.034,1,12).rotateZ(Math.PI/2),cl),im(new THREE.PlaneGeometry(1,1).translate(0,-.5,0),cl),im(new THREE.BoxGeometry(1,.028,.020),bm)];CRM.k=CRM.dn;cdBlinds()});
function cdPut(d){const e=d.o*d.o*(3-2*d.o);d.g.position.set(d.s*(CRM.x+.075),PYD.d2,CRM.z-(CRM.w+.03)*e)}
const _cdO=new THREE.Object3D();
function cdBlinds(){if(!CRM.B)return;const top=PYD.d3-.32-.115,full=top-PYD.d2-.20;CRW.forEach(([a,w,aft,s],i)=>{/* one a breath after the other */const u=smooth3(0,1,clamp(CRM.k*1.5-(i%7)*.083,0,1)),h=lerp(.10,full,u),x=aft?s*a:s*(CRM.x-.105),z=aft?5-.105:a,put=(m,y,sy)=>{_cdO.position.set(x,y,z);_cdO.rotation.set(0,aft?0:Math.PI/2,0);_cdO.scale.set(w,sy,1);_cdO.updateMatrix();m.setMatrixAt(i,_cdO.matrix)};put(CRM.B[0],top,1);put(CRM.B[1],top,h);put(CRM.B[2],top-h,1)});for(const m of CRM.B)m.instanceMatrix.needsUpdate=true}
function cdTurn(){CRM.dn=CRM.dn?0:1;CRM.n++;snd.click();cdHum();AC.near='?';if(M.on&&M.bt){M.last='';pub()}}
const cdHum=()=>{try{snd.tone(118,1.5,'triangle',.05,132);snd.hiss(1.4,900,.02,.8)}catch(e){}};
const cdAt=(d,x,y,z)=>Math.abs(y-PYD.d2)<1.2&&Math.hypot(x-d.s*CRM.x,z-CRM.z)<1.35;
function cdTick(dt){if(!PY.on)return;dt=Math.min(dt,.06);for(const d of CRM.D){if(!d.g)continue;let w=PY.ws&&cdAt(d,YWK.x,YWK.y,YWK.z);for(const m of YN.m.values())if(!w&&m.g&&cdAt(d,m.g.position.x,m.g.position.y,m.g.position.z))w=true;const o0=d.o;d.o=clamp(d.o+(w?1:-1)*dt*1.9,0,1);if((o0===0&&d.o>0||o0===1&&d.o<1)&&PY.ws&&Math.abs(YWK.y-PYD.d2)<1.2)try{snd.hiss(.4,1500,.04,.8,800)}catch(e){}if(d.o!==o0)cdPut(d)}
 const k0=CRM.k;CRM.k=clamp(k0+(CRM.dn?1:-1)*dt/1.7,0,1);if(CRM.k!==k0)cdBlinds()}
{const f0=wkFit;wkFit=(x,z,y,r)=>{if(!YDR.all&&Math.abs(z-CRM.z)<CRM.w/2+.05&&Math.abs(y-PYD.d2)<1.2)for(const d of CRM.D)if(d.g&&d.o<.55&&Math.abs(x-d.s*CRM.x)<.24)return null;return f0(x,z,y,r)};
 AC.spots.push({k:'blinds',near:()=>acNearY(PYD.d2)&&YWK.z>-7.8&&YWK.z<4.9&&Math.abs(YWK.x)<3.2&&(Math.abs(YWK.x)>2.5&&Math.abs(YWK.z-CRM.z)>.95||YWK.z>4.1&&Math.abs(YWK.x)>1),btn:()=>[[CRM.dn?tr('Blinds up','升起窗帘'):tr('Blinds down','放下窗帘'),cdTurn,{on:0}]]});
 const P=PLAY.partyyacht,tk=P.tick,st=P.start;P.start=function(){if(!M.bt)CRM.dn=CRM.n=0;st.call(this)};P.tick=function(dt){tk.call(this,dt);cdTick(dt);
  // Nick by the water is one of the game's own people: away while real friends are here
  if(PY.on&&PY.cr&&coop())for(const p of PY.cr)if(p.d[7].nm==='Nick'&&p.g)p.g.visible=false};
 // friends: whoever turned them last is right
 const y0=ynMe;ynMe=()=>({...y0(),bl:[CRM.dn,CRM.n]});
 const h0=ynHear;ynHear=()=>{h0();if(!PY.on)return;for(const p of ynAll()){const b=pz(p).bl;if(Array.isArray(b)&&b.length===2&&b.every(Number.isFinite)&&b[1]>CRM.n){CRM.n=b[1];if(CRM.dn!==(b[0]?1:0)){CRM.dn=b[0]?1:0;AC.near='?';if(Math.abs(YWK.y-PYD.d2)<1.2)cdHum()}}}}}
