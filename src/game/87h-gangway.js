// ───────── Down to the floats ───────── you walk there yourself (Rick, Dec 26: "how do I get down here"): a gap in the rail at each sign, the steps, and all the floats to walk on; whatever lies alongside is yours with one button.
// x is mirrored for the two sides: s = -1 the water sports, s = 1 the Olympic's tender. PR.fy is the height of the planks under your feet
const GWA=.575,GW={R:{},box:[[-39.7,-37.5,-38.5,-36.95],[-38.7,-35.1,-38.65,-37.7]],cir:[[-15.6,-37.9,.05]],near:'',told:{}};
{const both=[[8.3,10.25,-27.08,-26.62],[9.8,10.2,-32.25,-26.62],[9.9,11.2,-36.5,-32.05],[10.87,11.2,-36.5,-27.5]];GW.R[1]=both;GW.R[-1]=both.map(([a,b,c,d])=>[-b,-a,c,d]).concat([[-11.2,-9.9,-38.35,-32.1],[-37.2,-9.9,-38.35,-36.95]],WSD.fin.map(f=>[f-.36,f+.36,-37.3,-30.1]))}
const gwY=(x,z)=>{const a=Math.abs(x);return a<8.68?PR.D:a<10.6&&z>-32.05?z>-27.4?PR.D:lerp(PR.D,GWA,(-27.4-z)/4.65):GWA};
function gwSolve(x,z){const L=GW.R[Math.sign(x)||1],r=PRr;for(let n=0;n<3;n++){let hit=0;for(const [a,b,c,d] of GW.box){const X=clamp(x,a,b),Z=clamp(z,c,d),q=Math.hypot(x-X,z-Z);if(q>=r)continue;hit=1;if(q>1e-4){x=X+(x-X)/q*r;z=Z+(z-Z)/q*r}else z=d+r}for(const [X,Z,R] of GW.cir){const q=Math.hypot(x-X,z-Z);if(q<R+r&&q>1e-4){hit=1;x=X+(x-X)/q*(R+r);z=Z+(z-Z)/q*(R+r)}}
  let bx=0,bz=0,bd=1e9;for(const [a,b,c,d] of L){const X=clamp(x,a,b),Z=clamp(z,c,d),q=Math.hypot(x-X,z-Z);if(q<bd){bd=q;bx=X;bz=Z}}if(bd>1e-6){x=bx;z=bz;hit=1}if(!hit)break}return[x,z,null,0]}
{const so=prSolve;prSolve=(x,z)=>{if(!PR.on||!PR.gw)return so(x,z);const e=PR.T-PRr-.06;if(Math.abs(PR.x)>e+.004)return gwSolve(x,z);if(Math.abs(x)>e&&z<-26.25&&z>-27.45)return gwSolve(x,clamp(z,-27.08,-26.62));return so(x,z)};
 const wk=prWalk;prWalk=dt=>{wk(dt);if(!PR.on||!PR.gw)return;const y=gwY(PR.x,PR.z);PR.fy=PR.fy===undefined?y:lerp(PR.fy,y,1-Math.exp(-Math.min(dt,.06)*14));gwNear()}}
// ── what lies beside you ── (nobody up at the rail is near you down there)
{const b0=prBar;prBar=()=>{b0();const b=$('prw');if(b&&PR.gw&&GW.low&&!PR.w)b.hidden=true}}
function gwNear(force){const x=PR.x,z=PR.z,low=Math.abs(x)>8.68;if(low!==GW.low){GW.low=low;prBar()}const D=(X,Z)=>Math.hypot(x-X,z-Z),it=(q,a,b)=>[tr(`${a}, $${WSP.fee[q]}`,`${b}，$${WSP.fee[q]}`),()=>wspBook(q,'pier')];let k='',L=[];
 if(low&&!PYV.q&&!PAL.tk&&gwY(x,z)<1){const by=n=>WSDL.some(c=>c[0]===n&&D(c[1],c[2])<2.35),desk=D(-36.6,-37)<1.5;if(x>0){k='sea';L=[[msGoT(),()=>msGo()]]}else if(x>-12&&z>-36.8){k='boat';L=[it('wake','Go wakesurfing','去尾波冲浪'),it('sail','Go parasailing','去玩拖伞')]}else{if(by('jet')||desk){k+='j';L.push(it('jet','Take a jet ski','骑摩托艇'))}if(by('yak')||desk){k+='y';L.push(it('yak','Take a kayak','划皮划艇'))}if(desk){k+='s';L.push(it('surf','Go surfing','去冲浪'))}}}
 if(!low&&!PYV.q){const s=Math.sign(x);if(Math.hypot(Math.abs(x)-8.6,z+26.85)<2.1&&!GW.told[s]){GW.told[s]=1;prSay(s<0?tr('The rail is open here. Steps down to the jet skis, kayaks and the wake boat','栏杆这儿有个口，走台阶下去就是摩托艇、皮划艇和尾波艇'):tr('The rail is open here. Steps down to the Olympic’s boat','栏杆这儿有个口，走台阶下去坐奥林匹克号的小船'),5200)}}
 if(k===GW.near&&!force)return;GW.near=k;msBtns(L)}
// ── start and end ── back from a ride you stand on the float where you took it
const GWB={wake:[-11.05,-33.6,1.57],sail:[-11.05,-33.6,1.57],yak:[-30.2,-32.6,1.57],jet:[-18.25,-33.2,1.57],surf:[-36.4,-37,1.57]};
{const st=PLAY.pier.start,fr=prFree,lv=wspLeave;let at=null;/* the pier comes a moment later, behind its loading picture: keep the place till then */wspLeave=()=>{at=WSP.back==='pier'?GWB[MG.k]:null;return lv()};
 PLAY.pier.start=function(...a){const r=st.apply(this,a);PR.gw=1;PR.fy=undefined;GW.near='';GW.told={};GW.low=undefined;if(!$('msb')){const b=el('div');b.id='msb';$('miniv').append(b)}if(at){[PR.x,PR.z,PR.yaw]=at;PR.pit=-.08;PR.cpos=null;GW.told[-1]=1;at=null}PR.fy=gwY(PR.x,PR.z);return r};
 prFree=()=>{if(PR.on&&PR.gw)$('msb')?.remove();PR.gw=0;PR.fy=undefined;fr()};
 // fishing from the pier you stay up: a chain hangs across both gaps
 const x0=smExtra;smExtra=g=>{x0(g);const P=[];for(const s of [1,-1])for(const y of [.95,.55])for(let i=0;i<8;i++){const f=u=>V3(s*PR.T,PR.D+y-.16*4*u*(1-u),lerp(-27.35,-26.35,u)),q=span(f(i/8),f((i+1)/8),.014);P.push([q[0],'#f3efe4',q[1]])}add(g,shape(P),vmat({roughness:.5}))}}
