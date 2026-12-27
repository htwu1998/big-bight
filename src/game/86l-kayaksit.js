// ───────── Sitting in the kayak ───────── seen from outside you sat nowhere: you stood on a ten-foot kayak. Now you sit in its chair, legs out in front on the foot mats: with the rod on the title page,
// and with the paddle in your hands when the kayak is under way in the film of the ride out. A figure that is posed standing is lowered until its hips meet the seat, and only its legs are bent again
const KYS={y:.43,z:.40,pad:null};
// the legs of a seated figure: feet forward and a little below the hips, knees up
function kyLegs(r,t=0,sw=0){const h=r.p[0]?.y??r.J[0].y;for(const s of 'LR'){const k=s==='L'?-1:1,a=V3(k*.115,h-.235+.012*Math.sin(t*1.1+k)+k*sw*.03,-.70-k*sw*.04);r.reach(s+' Thigh',s+' Calf',s+' Foot',a,V3(k*.18,1,-.25));r.setW(r.i(s+' Foot'),new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),-.85))}r.done()}
// side saddle: turned to the fish, knees over the gunwale, feet in the water
function kySide(r,t=0){const h=r.p[0]?.y??r.J[0].y;for(const s of 'LR'){const k=s==='L'?-1:1,a=V3(k*.135,h-.52+.015*Math.sin(t*1.3+k*1.4),-.50-.02*Math.sin(t*1.1+k));r.reach(s+' Thigh',s+' Calf',s+' Foot',a,V3(k*.12,.5,-1));r.setW(r.i(s+' Foot'),new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),.35))}r.done()}
// where the soles of a standing figure would be, so that its hips are in the seat
const kySole=l=>KYS.y-.94*Math.max(.8,tallK(lookOf(l)));
// how far the figure has to come down: its own hips to the seat
const kyDrop=g=>{const r=g.userData.rig,s=g.userData.tall||g.scale.x||1;return KYS.y-(r?(r.p[0]?.y??r.J[0].y):.94)*s};
// a paddle of its own for the hands: a shaft and two blades set at an angle to each other
function kyPaddle(){if(!KYS.pad){const K=new PYKit();K.tube('matte',[-1.06,0,0],[1.06,0,0],.0145,'#2a2f33');for(const d of [-1,1])K.put('plast',new THREE.SphereGeometry(1,16,10).scale(.21,.085,.009),'#ff6a1c',at4(d*1.13,0,0,d>0?.5:-.4));const g=new THREE.Group();K.build(g,()=>1);g.traverse(o=>{if(o.isMesh){o.userData.keep=1;o.geometry.userData.keep=1;o.castShadow=true}});KYS.pad=[...g.children]}const g=new THREE.Group();g.add(...KYS.pad.map(m=>{const q=m.clone();q.userData={keep:1};return q}));return g}
// paddling: the shaft tips from side to side and the hands go with it; ph is where in the stroke, pw how hard (0 rests it across the lap)
function kyStroke(p,pad,ph,pw=1){const r=p.userData.rig,h=r.p[0]?.y??r.J[0].y,a=Math.sin(ph)*.62*pw,c=Math.cos(ph)*pw,cy=h+.30+.05*pw,cz=-.36-.05*Math.abs(c),ca=Math.cos(a),sa=Math.sin(a);stance(r,{lean:.10+.05*pw,dip:.03,step:0,tw:-a*.55,hd:-.05,hy:-a*.2,br:Math.sin(ph*2)*.006});
 for(const s of 'LR'){const k=s==='L'?-1:1;r.reach(s+' UpperArm',s+' Forearm',s+' Hand',V3(k*.34*ca,cy+k*.34*sa,cz+k*c*.16),V3(k*.5,-.9,.4));r.hand(s,V3(0,-.1,-1),V3(-k*.2,-1,0),.95,.7)}kyLegs(r,ph*.5,Math.sin(ph)*pw);pad.position.set(0,cy,cz);pad.rotation.set(0,-c*.42,a,'YXZ')}
{// landing a fish: side saddle, the hands keep the pole
 const lb=lsBody;lsBody=function(...a){const r=lb(...a);if(G.boat==='kayak'&&!LAN.crew&&LAN.gb?.userData.rig)try{kySide(LAN.gb.userData.rig,G.t)}catch(e){}return r};
 // and the photo after it: in the chair, legs out in front
 const st=stage;stage=function(...a){const s=st(...a);if(G.boat==='kayak')s.me.traverse(o=>{if(o.userData.rig)try{kyLegs(o.userData.rig,G.t)}catch(e){}});return s};}
{// the title page: in the chair, facing the bow, rod in hand
 const ts=titleStand;titleStand=function(){ts();const m=TT.me,sit=TT.k==='kayak'&&!!m?.userData.rig;if(m){m.userData.sit=sit?1:0;if(sit){m.position.set(0,kyDrop(m),KYS.z);m.rotation.y=0}}};
 const pm=poseMate;poseMate=function(g,dt,t){pm(g,dt,t);if(g.userData.sit&&g.userData.rig)kyLegs(g.userData.rig,t||U.uT.value)};
 // the ride out: somebody has to be paddling her
 const ft=filmTick;filmTick=function(dt,force){const F=RIDE;try{if(F.on&&F.bk==='kayak'&&PPL.ok&&rig&&boatG?.parent&&!F.kyk&&!F.me&&!F.an){const p=F.kyk=person(S.look,'stand',{mood:0});p.position.set(0,kyDrop(p),KYS.z);shady(p);rig.add(p);F.kyp=kyPaddle();p.add(F.kyp)}if(!F.on&&F.kyk){F.kyk.removeFromParent();freeP(F.kyk);F.kyk=F.kyp=null}}catch(e){console.info('no paddler',e)}ft(dt,force);if(F.on&&F.kyk)try{F.kph=(F.kph||0)+dt*3.1;kyStroke(F.kyk,F.kyp,F.kph,1)}catch(e){}};
 const fo=filmOut;filmOut=function(skip){const F=RIDE;if(F.kyk){F.kyk.removeFromParent();freeP(F.kyk);F.kyk=F.kyp=null}return fo(skip)}}
