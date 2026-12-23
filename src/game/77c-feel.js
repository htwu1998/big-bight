// ───────── Weight ───────── everything you hold hangs on springs: it lags when you turn, dips when a fish loads it, and settles after a cast
const FL={k:{}};
// a damped spring: w = how quick, z = how much it overshoots (1 = not at all). Small steps, so slow phones feel the same
function spr(n,to,w,z,dt){const o=FL.k[n]||(FL.k[n]={x:to,v:0});let T=Math.min(dt,.25);while(T>1e-5){const h=Math.min(T,1/90);o.v+=(w*w*(to-o.x)-2*z*w*o.v)*h;o.x+=o.v*h;T-=h}return o.x}
const kick=(n,v)=>{const o=FL.k[n];if(o)o.v+=v};
// smooth wandering noise, for a body that is never perfectly still
const wob=(t,s)=>(Math.sin(t*1.13+s)+Math.sin(t*1.87+s*2.3)*.6+Math.sin(t*3.11+s*4.1)*.28)/1.88;
function feel(dt,m,F,wide){const t=G.t,q=calmUI.matches?.25:1,b=FL,yaw=G.yaw+G.hdg,pit=G.pit,h=Math.max(dt,.004);
 // turning: the head goes first, the rod follows
 const dy=b.y0===undefined?0:clamp(nrm(yaw-b.y0)/h,-3,3),dp=b.p0===undefined?0:clamp((pit-b.p0)/h,-2,2);b.y0=yaw;b.p0=pit;
 // the boat moves under you: hands ride the difference
 const ry=rig.position.y,rv=b.r0===undefined?0:clamp((ry-b.r0)/h,-1.2,1.2);b.r0=ry;
 const load=F?clamp(F.ten/(G.q.lift||20),0,1.4):0,run=F&&F.v>1?1:0,reel=G.hold&&(m==='fight'||m==='sink')&&!power()?1:0,cr=G.crank;
 const o={x:0,y:0,z:0,p:0,w:0,cx:0,cy:0,cp:0,cr:0};
 o.w=spr('lagw',-dy*.075,11,.62,dt)*q;o.x=spr('lagx',dy*.016,9,.7,dt)*q;o.p=spr('lagp',dp*.05,10,.7,dt)*q;
 o.y=spr('ride',-rv*.055,8,.55,dt)*q-spr('sag',load*.030+(G.hold&&m==='fight'?.006:0),7,.6,dt);
 o.z=spr('drawn',run*-.055-load*.02,6,.65,dt);
 // breath, small muscle noise, and the turn of the handle
 const still=m==='wind'?.4:1;o.y+=(Math.sin(t*1.45)*.0028+wob(t*.8,3)*.0016)*still*q;o.x+=wob(t*.7,1)*.0022*still*q;o.w+=wob(t*.6,5)*.006*still*q;o.p+=wob(t*.75,8)*.005*still*q;
 const rk=spr('reel',reel,9,1,dt);o.y+=Math.sin(cr)*.0024*rk;o.x+=Math.cos(cr)*.0020*rk;o.w+=Math.cos(cr)*.006*rk;o.p+=Math.sin(cr)*.007*rk;
 if(F&&F.mood==='shake'){o.w+=Math.sin(t*17)*.020*q;o.y+=Math.sin(t*21)*.004*q}if(run){o.p+=wob(t*9,2)*.010*q;o.w+=wob(t*8,6)*.010*q}
 // the head: leans into the fight, nods on the cast, rolls a touch with the turn
 o.cr=spr('roll',clamp(-dy*.010,-.03,.03)-(F?(G.lean||0)*.050:0),6,.8,dt)*q;o.cp=spr('nod',(F?-.020*load+(G.lift||0)*.035:0)+(m==='wind'?.030*G.pow:0),7,.75,dt)*q;
 o.cx=spr('lean',F?(G.lean||0)*.09:0,5,.9,dt)*q;o.cy=spr('sink',F?-.035*load:0,5,.9,dt)*q+Math.sin(t*1.45)*.0022*q;
 if(G.walk){const s=t*8.4;o.cy+=.030*Math.abs(Math.sin(s))*q-.010;o.cx+=.014*Math.sin(s)*q;o.cr+=.007*Math.sin(s)*q;o.y+=.010*Math.sin(s*2+.6)*q;o.x+=.010*Math.sin(s+.5)*q}
 return o}
// your inner ear works too: the deck tilts more than your eyes do
const _hq=new THREE.Quaternion(),_h0=new THREE.Quaternion();
const steady=k=>{_hq.copy(rig.quaternion).invert();cam.quaternion.premultiply(_h0.identity().slerp(_hq,k))};
