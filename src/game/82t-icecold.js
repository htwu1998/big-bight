// ───────── The cold ───────── wind and a little sun for the temperature of the whole game (80d), a thermos, your breath, and the arms of a fight (Rick, Dec 27)
// IC.wd: how hard it blows, 0 to 1.2. IC.su: how much sun, 0 to 1. Both only from the clock, so friends on the same ice could work them out too
const icWind=t=>clamp(.55+.33*Math.sin(t*.11)+.24*Math.sin(t*.043+2)+.10*Math.sin(t*.71),.12,1.2),icSun=t=>ibS(.70,.90,Math.sin(t*.0205+.4));
// what it is like out here, for the one temperature of the whole game (80d): a hard winter's day, the wind, the sun, the tent. How cold you get, what it costs and what you see of it comes from there
{TMP.src.push(()=>IC.on&&MG.on&&MG.k==='ice'?{air:22,wind:4+20*(IC.wd??.5),sun:IC.su||0,rain:0,q:.8*(IC.in||0),shade:0}:null);
 // a winter coat, the hat and the boots: on the ice whoever owns a coat has them on (99z4), elsewhere whoever took them from the wardrobe
 TMP.coat.push(()=>{if(IC.on&&(IC.lent||wcTop()))return .7;const l=lookOf(S.look);return(wcIs(l.top)?.55:0)+(l.hat===WNT.hat?.08:0)+(l.boot===WNT.boot?.07:0)})}
const icBody=()=>TMP.b;
// work costs strength, a rest in the tent gives it back once you are warm
const icWorn=(work,F,hold)=>-(work?.16:0)-(F?(hold?1:.35)*(.05+.012*Math.min(25,F.F||0)):0),icRest=(inn,b)=>inn>.8&&b>-.2?.16:0;
function icCold(dt){const t=IC.t;IC.wd=icWind(t);IC.su=icSun(t);const u=IBG.u;u.uSu.value=IC.su;u.uWo.value+=dt*(1.2+5.5*IC.wd);u.uWd.value=IC.wd;const work=IC.mode==='drill'&&IC.dl.q.v>.3,F=IC.sit?.st==='fight'?IC.sit.F:null;stAdd((icWorn(work,F,IC.hold)*(stSleepy()?1.8:1)+(work||F?0:icRest(IC.in,icBody())))*dt);const b=stEn();
 // chilled through, you shiver
 const c=clamp((-icBody()-.40)/.5,0,1)*(calmUI.matches?0:1);IC.shv=c?Math.sin(t*43)*.0016*c*Math.max(0,Math.sin(t*2.3)):0;icBreath(dt)}
// your breath, a small cloud every few seconds, quicker when you work
function icBreath(dt){const L=IC.br;if(!L)return;if((IC.bt=(IC.bt||1)-dt)<0){IC.bt=(IC.mode==='drill'||IC.sit?.st==='fight'?1.7:3.4)*(1-.4*clamp(-icBody(),0,1));const p=L.find(q=>q.t<=0);if(p&&!FRE.dr){p.t=1.6;const s=Math.sin(IC.yaw),c=Math.cos(IC.yaw);p.p.set(MG.cam.position.x-s*.30,MG.cam.position.y-.15,MG.cam.position.z-c*.30);p.v.set(-s*.34,.05,-c*.34)}}for(const q of L){if(q.t<=0){q.s.visible=false;continue}q.t-=dt;q.p.addScaledVector(q.v,dt);q.v.multiplyScalar(1-dt*1.6);q.p.x+=dt*.25*IC.wd*(1-IC.in);const k=1-q.t/1.6;q.s.visible=true;q.s.position.copy(q.p);q.s.scale.setScalar(.07+.34*k);q.s.material.opacity=.20*Math.sin(Math.PI*Math.min(1,k+.12))}}
function icBreaths(s){const c=canv(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(250,252,255,.4)');g.addColorStop(1,'rgba(250,252,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);IC.br=[0,1,2,3].map(()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.visible=false;m.renderOrder=18;s.add(m);return{s:m,t:0,p:V3(0,0,0),v:V3(0,0,0)}})}
// ── something to drink ── the sea's own box and bottles (81k), on the sled, with more hot tea in it
function icBox(){FRE.ck=null;const b=frBox();b.h=4;return b}
function icDrinkT(dt){const q=FRE.dr;if(!q)return;if(q.g.parent!==MG.cam)MG.cam.add(q.g);G.W=cv.clientWidth;G.H=cv.clientHeight;freSip(dt);IC.qp=(IC.qp||0)+(FRE.sip||0)*.10}
// ── arms ── the blue bar of a fight on the boat (88j): the same arms, the same numbers. F.F: how hard it pulls, in pounds
function icArms(F,hold,dt){F.F=(F.run>0?9:5.5)*(F.P||.7)*(.45+.55*F.e)+1;const a=F.arm??100;armStep(F,hold,dt);/* the reel in the backpack may be an electric one. It is not on this rod */if(hold&&power())F.arm=Math.max(0,F.arm-Math.max(0,a-F.arm)*2.33);const k=stTired();F.u=clamp((F.armOut?1:clamp((ARMS.low-F.arm)/ARMS.low,0,1)*.35)+.3*k,0,1);}
