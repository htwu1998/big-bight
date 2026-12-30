// ───────── Wind and current ───────── a boat you run yourself does not stay where you stopped her: the wind pushes her and the tide carries her, and the land, the kelp and the water slide by.
// Off the spot the fish are fewer. Drop the anchor and she holds (where it is not too deep), or motor back. A boat with a crew is the skipper's business and stays put, and so do the pier, the shore and the yacht.
// As on the run to another spot (86h-move) the boat is the middle of the world: DRF.x, z is how far the world has been pushed the other way
// DRF.bx, bz is where you mean to be: the spot itself, or the place you drove to and stopped at (99x3-wheel)
const DRF={bx:0,bz:0,x:0,z:0,vx:0,vz:0,anc:0,P:null,sp:null,b:'',ut:0,told:0,ln:null,deep:250};
const drfOk=()=>G.on&&!!G.P&&G.P.id!=='slip'&&!!boatG&&!!BOATS[G.boat]&&!BOATS[G.boat].crew&&!['smpier','pyacht'].includes(G.boat)&&!(typeof fyOn==='function'&&fyOn())&&typeof landG!=='undefined'&&!!landG,drfFar=()=>Math.hypot(DRF.x-DRF.bx,DRF.z-DRF.bz),drfAway=()=>!!(DRF.bx||DRF.bz),drfFt=()=>{try{return zoneFt()||G.P.sp?.ft||0}catch{return G.P?.sp?.ft||0}};
// metres a second: a twenty-fifth of the wind, more on a kayak, and the tide along the shore as fast as it is rising or falling
function drfWant(){const wn=windNow(G.w,S.hour)*.514*(G.boat==='kayak'?.085:.065),a=windTo();let x=Math.sin(a)*wn,z=-Math.cos(a)*wn;if(G.P.sea){const r=(tideH(S.hour+.25,G.P.id)-tideH(S.hour-.25,G.P.id))/.5,c=clamp(r*.09,-.3,.3),b=1.1-(G.P.dh||0);x+=Math.sin(b)*c;z-=Math.cos(b)*c}return[x,z]}
function drfPut(){const x=DRF.x,z=DRF.z;landG.position.set(-x,0,-z);U.uOff.value.set(x,z);const k=W3.kelp;if(k){k.userData.d0??=k.position.clone();k.position.set(k.userData.d0.x-x,k.userData.d0.y,k.userData.d0.z-z)}if(PYV.g?.parent&&typeof TF!=='undefined'&&TF.yx!==undefined){PYV.g.position.set(TF.yx-x,0,TF.yz-z);TF.at?.position.set(TF.yx-x,0,TF.yz-z)}}
// a new spot, a new place or another boat: she starts on the spot again, at anchor if that is how you like it and the water is shallow enough
function drfNew(){const k=W3.kelp;if(k&&k.userData.d0&&DRF.P)k.position.copy(k.userData.d0);if(k)k.userData.d0=k.position.clone();Object.assign(DRF,{bx:0,bz:0,x:0,z:0,vx:0,vz:0,P:G.P,sp:G.P.sp,b:G.boat,told:0});DRF.anc=drfOk()&&S.anc===1&&drfFt()<=DRF.deep?1:0;if(drfOk())drfPut();drfUi()}
function drfStep(dt){if(!G.on||!G.P||MVR.on||G.moving)return;if(G.P!==DRF.P||G.P.sp!==DRF.sp||G.boat!==DRF.b)drfNew();const b=$('banc');if(!drfOk()){if(b&&!b.hidden)drfUi();return}
 const held=DRF.anc&&!(ANC.run&&ANC.k<.9),[wx,wz]=held?[0,0]:drfWant(),k=1-Math.exp(-dt*(held?1.4:.45));DRF.vx+=(wx-DRF.vx)*k;DRF.vz+=(wz-DRF.vz)*k;DRF.x+=DRF.vx*dt;DRF.z+=DRF.vz*dt;drfPut();
 const d=drfFar();if(!S.drt&&d>14&&!DRF.anc){S.drt=1;save();feed(tr('The boat drifts with the wind and the tide. Drop the anchor to hold the spot','船会跟着风和潮水漂。想停在钓点上就抛锚'))}
 if(!DRF.told&&d>110){DRF.told=1;say(drfAway()?tr(`You have drifted ${drfFeet(d)} ft off your mark. Fewer bites out here`,`已经漂离标记点 ${drfFeet(d)} 英尺，这边咬口少`):tr(`You have drifted ${drfFeet(d)} ft off the spot. Fewer bites out here`,`已经漂离钓点 ${drfFeet(d)} 英尺，这边咬口少`),1);snd.tone?.(520,.12,'sine',.05)}else if(DRF.told&&d<60)DRF.told=0;
 // the anchor line off the bow, taut against whatever pushes her
 drfLine();if((DRF.ut-=dt)<0){DRF.ut=.4;drfUi()}}
function drfLine(){let l=DRF.ln;if(!DRF.anc){if(l)l.visible=false;return}if(!l){l=DRF.ln=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)),new THREE.LineBasicMaterial({color:'#e9e4d6',transparent:true,opacity:.85}));l.frustumCulled=false;l.userData.keep=1}if(l.parent!==scene)scene.add(l);l.visible=true;
 const H=typeof HLW!=='undefined'&&HLW[G.boat],bz=H?H.z0+.25:-2.6,p=V3(0,.62,bz);rig.updateMatrixWorld();p.applyMatrix4(rig.matrixWorld);const [wx,wz]=drfWant(),n=Math.hypot(wx,wz)||1,a=l.geometry.attributes.position;a.setXYZ(0,p.x,p.y,p.z);a.setXYZ(1,p.x-wx/n*7.5,-3.2,p.z-wz/n*7.5);a.needsUpdate=true}
// written in feet like everything else: tr() turns it into metres for whoever reads those
const drfFeet=d=>Math.round(d*.3281)*10;
function drfUi(){const b=$('banc');if(!b)return;const ok=drfOk()&&G.mode==='idle'&&!G.pause;b.hidden=!ok;if(!ok)return;const d=drfFar(),v=Math.hypot(DRF.vx,DRF.vz)*1.944,t=d>100?drfAway()?tr(`Back to the mark, ${drfFeet(d)} ft`,`开回标记点 ${drfFeet(d)} 英尺`):tr(`Back to the spot, ${drfFeet(d)} ft`,`开回钓点 ${drfFeet(d)} 英尺`):DRF.anc?tr('At anchor. Weigh it','已抛锚 · 起锚'):tr(`Drifting ${v.toFixed(1)} kn. Anchor`,`漂流 ${v.toFixed(1)} 节 · 抛锚`),s=$('banct');if(s.textContent!==t)s.textContent=t;b.classList.toggle('on',!!DRF.anc&&d<=100)}
// a short run on this water: to the spot (0, 0) or to a place you marked
function drfRun(x,z,txt,at){const home=!x&&!z;run3(txt||(home?tr('Motoring back onto the spot','开回钓点'):tr('Motoring back onto the mark','开回标记点')),()=>{Object.assign(DRF,{bx:x,bz:z,x,z,vx:0,vz:0,told:0});drfPut()},()=>{drfPut();say(at||(home?tr('Back on the spot','回到钓点了'):tr('Back on the mark','回到标记点了')));drfUi()})}
function drfTap(){if(!drfOk())return;snd.click();if(drfFar()>100)return drfRun(DRF.bx,DRF.bz);
 if(DRF.anc){DRF.anc=0;S.anc=0;if(ANB[G.boat])ANC.tell=1;else say(tr('Anchor up. She drifts again','起锚了，船又开始漂'))}else if(drfFt()>DRF.deep)return say(tr(`${Math.round(drfFt())} ft is too deep to anchor. Drift, and motor back when you are off the spot`,`这里水深 ${Math.round(drfFt())} 英尺，锚够不着底。只能漂着钓，漂远了再开回来`),1);
 else{DRF.anc=1;S.anc=1;/* what it looks and sounds like, and the word when it has bitten: 99z8b */if(ANB[G.boat])ANC.tell=1;else{snd.splash(.5);say(tr('Anchor down. She holds here','锚抛下去了，船停住了'))}}save();drfUi()}
// off the spot there is less to catch; drifting over it finds a few more than sitting still
function drfBite(){if(!drfOk())return 1;const d=Math.hypot(DRF.x,DRF.z);return d<70?(DRF.anc?1:1.08):lerp(1,.4,smooth3(70,260,d))}
{const st=step;step=dt=>{st(dt);drfStep(dt)};$('banc').onclick=drfTap}
