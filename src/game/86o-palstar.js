// ───────── Good company on the Olympic ───────── on the Olympic she only walked behind you on the top deck (Rick, Dec 27). Now she comes down to the casino, into White Waves and onto the bridge, gets into the pool and the sea with you, takes the sunbed next to yours and a place in the hot tub, dances at the light show and stands by your machine and cheers when it pays. Her mood and her card are the ones from the Avalon (86n)
const PS={on:'',win:0,bed:null,t:0};
// what a figure hangs on in the room you are in
const psPar=()=>MS.lv?OC.g:MS.ww?(typeof WW!=='undefined'?WW.g:null):MS.br?(typeof WHL!=='undefined'?WHL.g:null):MS.dk;
// glad once per thing, not every frame
function psJoy(k,d,L){if(PS.on===k)return;PS.on=k;if(PW.cool>0||!L)return;PW.cool=40;pwAdd(d);palSay(PLG.m.k,pwPick(L))}
// a few steps towards a place, at a walk
function psTo(m,x,z,d,sp=1.3){const p=m.g.position,dx=x-p.x,dz=z-p.z,D=Math.hypot(dx,dz);if(D>6){p.x=x;p.z=z;m.v=0;return 0}if(D>.04){const s=Math.min(D,sp*d);p.x+=dx/D*s;p.z+=dz/D*s;m.h+=nrm(Math.atan2(-dx,-dz)-m.h)*(1-Math.exp(-d*8));m.v=lerp(m.v||0,sp,1-Math.exp(-d*8))}else m.v=lerp(m.v||0,0,1-Math.exp(-d*8));m.g.rotation.y=m.h;return D}
// in the water and in the sun she wears a two piece: her own face and hair on the figure the sunbathers have, since her clothes come from one picture each
function psWear(w){const m=PLG.m;if(!m||!!PS.w===!!w)return;PS.w=w?1:0;const a=m.g;if(w){PS.dry=a;if(!PS.wet){const q=PS.wet=lady(PALS[m.k].look,{o:'ruffle',old:1,boots:0});shady(q);q.traverse(o=>{if(o.isMesh)o.frustumCulled=false})}PS.wet.position.copy(a.position);PS.wet.rotation.y=a.rotation.y;(a.parent||PLG.par).add(PS.wet);a.visible=false;m.g=PS.wet}else{const q=PS.dry;q.position.copy(a.position);q.rotation.set(0,a.rotation.y,0);a.removeFromParent();(a.parent||PLG.par)?.add(q);m.g=q;q.visible=true}m.K=undefined;m.bq=null}
// the sea here is so clear that a swimmer seems to stand on it: a patch of deeper water just under the surface hides what is below, as at the Avalon's slide (98)
function psDeep(on,x,z){if(!on){if(PS.dp){PS.dp.removeFromParent();PS.dp.geometry.dispose();PS.dp.material.dispose();PS.dp=null}return}if(!PS.dp){PS.dp=new THREE.Mesh(new THREE.CircleGeometry(3.6,40).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uDeep:U.uDeep,uDay:U.uDay},transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xz/3.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 uDeep;uniform float uDay;void main(){float r=length(v);gl_FragColor=vec4(uDeep*(.1+.9*uDay)*1.15+vec3(0.,.012,.018)*uDay,.86*smoothstep(1.,.4,r));}'}));PS.dp.userData.keep=1;MS.ship.add(PS.dp)}PS.dp.position.set(x,-.17,z)}
const psCrewAt=(x,z,r=.9)=>(MS.cr||[]).some(c=>c.g?.visible&&Math.hypot(c.g.position.x-x,c.g.position.z-z)<r);
{const t0=plgTick;plgTick=dt=>{const m=PLG.m;if(!m||PLG.on!=='star'||typeof MS==='undefined'||!MS.on||MS.ride||PW.gone)return t0(dt);if(S.pal!==m.k||coop())return plgOut();
  const A=MS.act;psWear((A?.sea||A?.swim||A?.k==='tub'||A?.k==='sun')&&pwMood()>=20&&!PW.free);
  const d=Math.min(dt,.05),g=m.g,p=g.position,par=psPar(),fw=[-Math.sin(PR.yaw),-Math.cos(PR.yaw)],rt=[Math.cos(PR.yaw),-Math.sin(PR.yaw)];PW.cool-=d;PS.t+=d;
  const still=(k,pose=0)=>{g.visible=true;m.eye=null;lvPose(m,d,pose);PLG.lab.visible=false;plgBtn(0)};
  // another room: she is beside you when you get there
  if(par&&PLG.par!==par&&!A?.sea){PLG.par=par;PLG.p=null;PLG.tr.length=0}
  // the sea off the beach club: in after you, and beside you all the way
  if(A?.sea){if(g.parent!==MS.ship){MS.ship.add(g);p.set(clamp(PR.x+rt[0],-9,9),-1.20,clamp(PR.z+rt[1],63.2,71));m.h=PR.yaw;snd.splash?.(.5)}psTo(m,clamp(PR.x+rt[0]*.7+fw[0]*1.05,-9,9),clamp(PR.z+rt[1]*.7+fw[1]*1.05,63.2,71),d,1.5);p.y=-1.20+.035*Math.sin(PS.t*2.1);if(m.v<.2){m.h+=nrm(Math.atan2(-(PR.x-p.x),-(PR.z-p.z))-m.h)*(1-Math.exp(-d*3));g.rotation.y=m.h}psDeep(1,p.x,p.z);psJoy('sea',6,PWL.swim);return still('sea')}
  if(PS.dp)psDeep(0);
  if(g.parent===MS.ship&&par){par.add(g);PLG.p=null}
  if(pwMood()>=20&&!PW.free){
   // the pool: chest deep on the tiles, the same as a friend
   if(A?.swim){if(PS.on!=='pool'){p.set(clamp(PR.x+rt[0]*.9,-MSP.x+.4,MSP.x-.4),.05-PD.deep,clamp(PR.z+rt[1]*.9,MSP.z0+.4,MSP.z1-.4));snd.splash?.(.4)}psTo(m,clamp(PR.x+rt[0]*.7+fw[0]*1.0,-MSP.x+.4,MSP.x-.4),clamp(PR.z+rt[1]*.7+fw[1]*1.0,MSP.z0+.4,MSP.z1-.4),d,1.1);p.y=.05-PD.deep;if(m.v<.2){m.h+=nrm(Math.atan2(-(PR.x-p.x),-(PR.z-p.z))-m.h)*(1-Math.exp(-d*3));g.rotation.y=m.h}psJoy('pool',6,PWL.swim);return still('pool')}
   // the sunbed next to yours, if nobody has it
   if(A?.k==='sun'){if(PS.on!=='sun'){const z0=A.at[1],L=[0,1,2,3,4].map(i=>-8.4+i*2.1).filter(z=>Math.abs(z-z0)>.5&&!psCrewAt(-5.9,z,1.0)).sort((a,b)=>Math.abs(a-z0)-Math.abs(b-z0));PS.bed=L.length?L[0]:null}
    if(PS.bed!==null){psJoy('sun',4,PWL.sit);p.set(-5.18,.30,PS.bed);g.rotation.y=m.h=-Math.PI/2;m.v=0;return still('sun',14)}PS.on='sun'}
   // the hot tub: across from you
   if(A?.k==='tub'){const c=[A.at[0]+fw[0]*.78,A.at[1]+fw[1]*.78],a=1.75,v=[A.at[0]-c[0],A.at[1]-c[1]],x=c[0]+v[0]*Math.cos(a)-v[1]*Math.sin(a),z=c[1]+v[0]*Math.sin(a)+v[1]*Math.cos(a);psJoy('tub',5,PWL.sit);p.set(x,-.17,z);g.rotation.y=m.h=Math.atan2(-(c[0]-x),-(c[1]-z));m.v=0;return still('tub',13)}
   // at your machine: she stands at your shoulder, and when it pays she cheers
   if(MS.lv&&OC.on){const mm=OC.on,sd=[Math.cos(mm.ry),-Math.sin(mm.ry)];let q=null;for(const s of [1,-1]){const x=mm.sx+sd[0]*.98*s-Math.sin(mm.ry)*.42,z=mm.sz+sd[1]*.98*s-Math.cos(mm.ry)*.42;if(plgOk(x,z,0)){q=[x,z];break}}if(q){if(PS.on!=='mach'){PS.on='mach';PS.win=mm.win||0;if(Math.hypot(q[0]-p.x,q[1]-p.z)>5){p.x=q[0];p.z=q[1]}}const D=psTo(m,q[0],q[1],d,1.4);p.y=0;if(D<.06){m.h+=nrm(mm.ry-m.h)*(1-Math.exp(-d*6));g.rotation.y=m.h}const w=mm.win||0;if(w>PS.win&&!mm.busy2){m.gx={k:1,t:0};if(PW.cool<=0){PW.cool=25;pwAdd(2)}}PS.win=mm.busy2?PS.win:w;g.visible=true;m.eye=MG.cam;lvPose(m,d,0);PLG.lab.visible=false;PLG.p=null;return plgBtn(0)}}}
  if(PS.w&&PS.dry)PS.dry.visible=false;
  if(PS.on){PS.on='';PLG.p=null;PLG.tr.length=0}
  // told to look around: she stays where she is until you call her
  if(PW.free){g.visible=true;m.v=0;m.eye=null;lvPose(m,d,MS.act?.k==='show'?10:0);const D=Math.hypot(PR.x-p.x,PR.z-p.z);PLG.lab.visible=D<9;return plgBtn(!MS.act&&D<4)}
  /* the walk behind you is reckoned on one level; where the stern steps down she is set on the floor afterwards */p.y=0;t0(dt);
  // the light show: she dances where she stands
  if(A?.k==='show'&&(m.v||0)<.2&&g.visible)lvPose(m,d,10);
  // the stairs and the platform at the stern
  if(MS.bc&&typeof sbFy==='function'&&g.parent===MS.dk&&p.z>49.4){p.y=sbFy(p.x,p.z)-MSD.D;g.visible=g.visible||Math.hypot(PR.x-p.x,PR.z-p.z)>.3}}
 // her card on the Olympic: a chip beside the cash, since there is no row of places as on the Avalon
 const b0=plgBtn;plgBtn=show=>{if(PLG.on!=='star')return b0(show);const h=$('cstop')||$('miniv');let b=$('plgs');if(!h||!show||!PLG.m){if(b)b.hidden=true;return}if(!b||b.parentElement!==h){b?.remove();b=el('button');b.id='plgs';b.onclick=e=>{e.stopPropagation();snd.click();pwMenu()};h.append(b)}b.hidden=false;const t=`${palN(PLG.m.k)} ${pwHearts(pwMood())}`;if(b.textContent!==t)b.textContent=t};
 const o0=plgOut;plgOut=()=>{$('plgs')?.remove();PS.on='';const m=PLG.m;if(m&&PS.w&&PS.dry){m.g.removeFromParent();m.g=PS.dry}if(PS.wet){PS.wet.removeFromParent();freeP(PS.wet)}PS.wet=PS.dry=null;PS.w=0;psDeep(0);return o0()}}
