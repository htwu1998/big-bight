// ───────── The run to another spot ───────── two short pictures in place of a dark screen: she pulls away from the old spot, and she comes off the plane at the new one. Skip takes you straight there.
// The boat stays in the middle and the world slides past, the way the ride to the yacht is drawn (81g-ride)
const MVR={on:0,cam:null};
const mvOk=()=>!!R3&&G.on&&S.film!==0&&!calmUI.matches&&!document.hidden&&!!boatG&&!W3.pic&&!YF.on&&!MVR.on&&!['kayak','smpier','pyacht'].includes(G.boat)&&typeof landG!=='undefined'&&!!landG;
function mvRide(txt,go,done){const F=Object.assign(MVR,{on:1,i:0,st:0,t:G.t,go,done,bye:0,went:0,land:landG.position.clone(),px:rig.position.clone(),rr:rig.rotation.clone()}),bk=G.boat;G.moving=true;G.pause=true;closePanel(1);document.body.classList.add('film');$('filmv').hidden=false;$('fcard').className='';$('fmet').hidden=true;$('fskip').textContent=tr('Skip','跳过');const c=$('fcap');c.textContent=txt;c.className='on';
 for(const o of [rodG,outer,lureMesh,W3.lion,G.fm])if(o)o.visible=false;try{lineOut().visible=false}catch{}clearBits();RIDE.run??={value:0};
 // you at the wheel of your own boat. On a boat with a crew the skipper is in the wheelhouse
 const h=HELM[bk];if(h&&PPL.ok){const m=F.me=human(S.look,'stand',{mood:0});m.position.set(h[0],h[1],h[2]);rig.add(m);shady(m);bodyHelm(m.userData.rig,0,0,h[3]);F.h=h[3]}
 F.g=new THREE.Group();const a=hullFoam(bk,boatG).attributes.position.array;F.z0=1e9;F.z1=-1e9;F.hw=0;for(let i=0;i<a.length;i+=6){F.z0=Math.min(F.z0,a[i+2]);F.z1=Math.max(F.z1,a[i+2]);F.hw=Math.max(F.hw,Math.abs(a[i]))}F.len=F.z1-F.z0;F.k=Math.pow(F.len/6.6,.72);F.foam=new THREE.Mesh(hullFoam(bk,boatG),foamMat());F.foam.renderOrder=3;F.bow=new THREE.Mesh(bowWave(bk,boatG),rushMat());F.bow.renderOrder=5;F.wk=wakeMesh();for(const o of [F.foam,F.bow])o.userData.keep=1;F.g.add(F.foam,F.bow,F.wk);scene.add(F.g);
 F.vm=bk==='barge'?7:bk==='party'?11:14;if(!F.cam){F.cam=new THREE.PerspectiveCamera(44,1,.05,9000);F.cam.rotation.order='YXZ'}const w=cv.clientWidth,H=cv.clientHeight;F.cam.aspect=w/H;F.tall=w/H<1;snd.tone(120,.7,'sawtooth',.05,170);
 // a hidden page draws no frames: the run must still end
 clearTimeout(F.safe);F.safe=setTimeout(()=>MVR.on&&mvOut(),9000);mvShot(0);requestAnimationFrame(mvLoop)}
// what the land looks like from the new spot comes in between the two pictures, behind the dark
function mvGo(){const F=MVR;if(F.went)return;F.went=1;landG.position.copy(F.land);U.uOff.value.set(0,0);rig.position.copy(F.px);rig.rotation.copy(F.rr);try{F.go()}catch(e){console.error(e)}G.pause=true;F.land=landG.position.clone();F.rr=rig.rotation.clone();F.px=rig.position.clone();for(const o of [rodG,outer,lureMesh,W3.lion,G.fm])if(o)o.visible=false;try{lineOut().visible=false}catch{}}
function mvShot(i){const F=MVR;F.i=i;F.st=0;F.bye=0;$('fade').className='';void $('fade').offsetWidth;$('fade').className='in';snd.wake?.()}
let mvT0=0;function mvLoop(t){if(!MVR.on)return;requestAnimationFrame(mvLoop);const dt=clamp((t-mvT0)/1000||.016,.001,.08);mvT0=t;if(!document.hidden)mvTick(dt)}
const MVT=[2.7,3.0];
function mvTick(dt){const F=MVR;if(!F.on)return;const T=MVT[F.i],k=F.k,tl=F.tall?1.3:1;F.st+=dt;F.t+=dt;G.t=F.t;U.uT.value=F.t;const u=clamp(F.st/T,0,1),t=F.t,hd=-F.rr.y,sx=Math.sin(hd),sz=-Math.cos(hd);
 // how far she is from where the picture starts or ends, and how fast
 let s,v;if(F.i===0){s=F.vm*T*u*u*.5;v=F.vm*u}else{const D=F.vm*T*.5;s=-D*(1-u)*(1-u);v=F.vm*(1-u)}const q=clamp(v/14,0,1),W=[sx*s,sz*s];
 landG.position.set(F.land.x-W[0],F.land.y,F.land.z-W[1]);if(PYV.g?.parent&&typeof TF!=='undefined'&&TF.yx!==undefined){PYV.g.position.set(TF.yx-W[0],0,TF.yz-W[1]);TF.at?.position.set(TF.yx-W[0],0,TF.yz-W[1])}U.uOff.value.set(W[0],W[1]);RIDE.run.value+=v*dt;
 const y0=waveAt(0,0,t);rig.position.set(0,y0*.7-.02*q,0);rig.rotation.order='YXZ';rig.rotation.set(.06*q+Math.sin(t*4.1)*.008*q,-hd,Math.sin(t*1.05)*.014);F.g.rotation.y=-hd;F.foam.position.y=y0*.5;F.foam.visible=q<.5;F.bow.visible=q>.12;F.bow.position.y=y0*.6-.02;F.bow.scale.y=.3+.9*q;F.wk.visible=v>.8;wakeSet(F.wk,F.z1,F.hw,q*1.05,t);if(F.me)bodyHelm(F.me.userData.rig,Math.sin(t*.8)*.12,0,F.h);
 // the camera stays where it is on the water: she leaves it behind, or comes up to it
 const ca=Math.cos(-hd),sa=Math.sin(-hd),R=(X,Z)=>[X*ca+Z*sa,-X*sa+Z*ca],e=smooth3(0,1,u),c=F.cam,[px,pz]=F.i===0?R(lerp(3.4,2.6,e)*k*tl,lerp(7.6,9.0,e)*k*tl):R(-lerp(4.6,3.6,e)*k*tl,-lerp(9.5,8.2,e)*k*tl),py=F.i===0?lerp(2.0,2.6,e)*k+.8:lerp(1.5,1.9,e)*k+.5,P=[px-W[0]*(F.i===0?.82:1),py,pz-W[1]*(F.i===0?.82:1)];
 c.fov=(F.i===0?lerp(46,40,e):lerp(40,46,e))+(F.tall?16:0);c.position.set(P[0],Math.max(P[1],waveAt(P[0],P[2],t)+.5),P[2]);c.lookAt(sx*2*k*(F.i===0?1:-.3),1.15*k,sz*2*k*(F.i===0?1:-.3));c.updateProjectionMatrix();c.updateMatrixWorld();sunAt(0,1.2,0);snd.engine(v,0,1);paint(c);
 if(F.st>T-.32&&!F.bye){F.bye=1;$('fade').className='out'}if(F.st>=T){if(F.i===0){mvGo();mvShot(1)}else mvOut()}}
function mvOut(){const F=MVR;if(!F.on)return;mvGo();F.on=0;clearTimeout(F.safe);snd.engine(0,0,0);document.body.classList.remove('film');$('filmv').hidden=true;$('fade').className='';const c=$('fcap');c.textContent='';c.className='';F.g.removeFromParent();F.wk.geometry.dispose();F.bow.material.dispose();if(F.me){F.me.removeFromParent();freeP(F.me);F.me=null}
 landG.position.copy(F.land);if(PYV.g?.parent&&typeof TF!=='undefined'&&TF.yx!==undefined){PYV.g.position.set(TF.yx,0,TF.yz);TF.at?.position.set(TF.yx,0,TF.yz)}U.uOff.value.set(0,0);rig.position.copy(F.px);rig.rotation.copy(F.rr);if(rodG)rodG.visible=true;clearBits();G.moving=false;G.pause=!!open;const d=F.done;F.go=F.done=null;if(G.on)ui();d?.();save()}
{const r3=run3;run3=(txt,go,done,ms)=>mvOk()?mvRide(txt,go,done):r3(txt,go,done,ms);
 const fs=$('fskip'),o=fs.onclick;fs.onclick=e=>MVR.on?(snd.click(),mvOut()):o.call(fs,e);addEventListener('keydown',e=>{if(!MVR.on)return;e.preventDefault();e.stopImmediatePropagation();if(/Escape|Space|Enter/.test(e.code))mvOut()},true)}
