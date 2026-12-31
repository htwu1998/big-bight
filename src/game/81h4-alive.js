// ───────── People who are not dolls ───────── whoever stands, deals or sits aboard shifts from one leg to the other, breathes, looks about, looks at you when you come close, and has things to do with the hands. All of it follows from the time and from who they are, so nothing ever jumps
const aH=(s,i)=>{const x=Math.sin(s*12.9898+i*78.233)*43758.5453;return x-Math.floor(x)};
// time cut into stretches of about T seconds: which one it is, and how far the change into it (D seconds) has got
const aK=(t,s,T,D)=>{const q=t/T+aH(s,1),i=Math.floor(q),a=aH(s,i+7)*(T-D);return[i,smooth3(0,1,((q-i)*T-a)/D)]},aV=(t,s,T,D,f)=>{const [i,u]=aK(t,s,T,D);return u<=0?f(i-1):u>=1?f(i):lerp(f(i-1),f(i),u)};
const aN=(t,s)=>.5*Math.sin(t*.73+s*5.1)+.3*Math.sin(t*1.31+s*9.7)+.2*Math.sin(t*2.17+s*3.3);
// where the head turns: quick, then still. base = how far down the work is. You come first, for a while
function aLook(r,t,base=0,wide=.55){const s=r.sd||0,c=r.who,dt=clamp(t-(r.lt??t),0,.1);r.lt=t;let y=aV(t,s,3.1,.42,i=>{const a=aH(s,i+50);return a<.42?0:(a-.71)*2*wide}),p=aV(t,s,3.1,.42,i=>aH(s,i+50)<.42?base:base*.25+(aH(s,i+90)-.5)*.10);y+=aN(t*1.4,s)*.035;p+=aN(t*1.2,s+4)*.02;
 let on=0,py=0,pp=0;const sb=DK.on&&c?.d[0]===DK.on.k?DK.on:0;if(c?.g&&PY.on&&PY.ws&&(!PY.gate||sb)&&!(c.hot>0)){const g=c.g,dx=(sb||YWK).x-g.position.x,dz=(sb||YWK).z-g.position.z,d=Math.hypot(dx,dz),a=g.rotation.y,X=dx*Math.cos(a)-dz*Math.sin(a),Z=dx*Math.sin(a)+dz*Math.cos(a),h=r.p[r.i('Head')].y+.06;py=Math.atan2(-X,-Z);pp=clamp(Math.atan2((YWK.ey??YWK.y)+1.60-g.position.y-h,Math.max(d,.4)),-.35,.35);
  if(d<3.1&&d>.3&&Math.abs(py)<(r.gz>.3?1.6:1.35)&&Math.abs(YWK.y-g.position.y)<.9){r.nt=(r.nt||0)+dt;on=r.nt<3.6||aH(s,Math.floor(r.nt/3.2)+200)>.62?1:0}else r.nt=0}
 // ashore and on the dock: whoever stands behind the camera
 else if(r.eye){const q=r.eyg.worldToLocal(_ae.copy(r.eye.position)),h=r.p[r.i('Head')].y+.06,d=Math.hypot(q.x,q.z);py=Math.atan2(-q.x,-q.z);pp=clamp(Math.atan2(q.y-h,Math.max(d,.4)),-.35,.35);if(d<5.5&&d>.3&&Math.abs(py)<1.35){r.nt=(r.nt||0)+dt;on=r.nt<4.2||aH(s,Math.floor(r.nt/3.2)+200)>.5?1:0}else r.nt=0}
 r.gz=lerp(r.gz||0,on,1-Math.exp(-dt*(on?6.5:3.5)));if(on||r.gy===undefined){const k=r.gz<.05?1:1-Math.exp(-dt*7);r.gy=lerp(r.gy??py,clamp(py,-1.15,1.15),k);r.gp=lerp(r.gp??pp,pp,k)}
 // a short nod by way of hello
 const n=on&&r.nt>.55&&r.nt<1.35?-.13*Math.sin(Math.PI*(r.nt-.55)/.8):0;return{y:lerp(y,r.gy,r.gz),p:lerp(p,r.gp,r.gz)+n,z:r.gz}}
const _ae=new THREE.Vector3();
// feet that go somewhere. Once the weight is over on one leg the other foot is picked up and put down in a new place: out, forward or back
function aStep(t,s,T,D,k){const q=t/T+aH(s,1),i=Math.floor(q),a=aH(s,i+7)*(T-D),loose=j=>(aH(s,j+31)<.5?-1:1)===-k,at=j=>[k*(-.01+.10*aH(s,j*2+k+400)),-.13+.21*aH(s,j*2+k+500),-k*(.02+.34*aH(s,j*2+k+600))];let p=i-1;while(p>i-9&&!loose(p))p--;if(!loose(i))return[...at(p),0,0];const u=clamp(((q-i)*T-a-D*.55)/(D*.45),0,1),A=at(p),Z=at(i),e=u*u*(3-2*u);return[lerp(A[0],Z[0],e),lerp(A[1],Z[1],e),lerp(A[2],Z[2],e),.055*Math.sin(Math.PI*u),u>=1&&aH(s,i+700)>.55?Math.max(0,Math.sin(t*6.2+s))*.16*smooth3(0,.5,((q-i)*T-a-D)):0]}
// the same for somebody sitting: each foot has its own clock
function aFoot(t,s,T,k){const D=.7,[i,u]=aK(t,s+30+k*3,T,D),at=j=>[(aH(s,j*2+k+410)-.35)*.13*k,(aH(s,j*2+k+510)-.5)*.26,-k*aH(s,j*2+k+610)*.35],A=at(i-1),Z=at(i);return[lerp(A[0],Z[0],u),lerp(A[1],Z[1],u),lerp(A[2],Z[2],u),.05*Math.sin(Math.PI*u)]}
// the body on two legs. The weight is on one of them, that hip is up and the shoulders come back the other way; the other knee is loose and its foot is a little out
function aBody(r,t,L,o={}){const s=r.sd||0,w=aV(t,s+3,o.T||7,1.25,i=>(aH(s,i+31)<.5?-1:1)*(.45+.55*aH(s,i+33)))*(o.w??1),n=aN(t,s+1),br=Math.sin(t*1.55+s*6),hx=.046*w+.007*n+(o.hx||0),y=L.y;
 stance(r,{step:0,...o,wide:(o.wide??.03),dip:(o.dip??.014)+.012*Math.abs(w),hx,hz:(o.hz||0)+.007*aN(t*.8,s+8),pr:.075*w,py:.05*w+y*.05,sw:-.115*w+.012*aN(t,s+2)+(o.sw||0),tw:(o.tw||0)+y*.30,hy:y*.85,hd:L.p,br:.020*br+(o.br||0),sh:.035+.030*br*.5+(o.sh||0),lean:(o.lean||0)+.012*n});
 for(const q of 'LR'){const k=q==='L'?-1:1,f=smooth3(.1,.9,-w*k),a=r.J[r.i(q+' Foot')].clone();const sp=o.ft?aStep(t,s+3,o.T||7,1.25,k):null;a.x+=k*((o.wide??.03)+.035*f);a.z+=k*(o.step??.012)-.055*f;a.y+=.010*f;if(sp){a.x+=sp[0]*o.ft;a.z+=sp[1]*o.ft;a.y+=sp[3]*o.ft+Math.abs(sp[4])*.25}r.reach(q+' Thigh',q+' Calf',q+' Foot',a,V3(k*(.22+.35*f),0,-1));r.setW(r.i(q+' Foot'),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.07*f+(sp?sp[4]-sp[3]*3:0),-k*(.14+.24*f)+(sp?sp[2]*o.ft:0),0,'YXZ')))}return{hx,w,n,br}}
// the wrist that puts the knuckles under the chin, wherever the head is
// where the elbow of one arm is, as it was drawn last: what the other hand takes hold of. Kept inside the space before the chest, so a hand never follows an elbow that hangs at the side
const ACH=[.10,-.03,-.105,.05,.25,0,.25,1,.9,-.6,-.35],aElbow=(r,m)=>{const e=r.p[r.i((m<0?'L':'R')+' Forearm')];return e?[clamp(e.x,-.30,.30),clamp(e.y,1.02,1.34),clamp(e.z,-.34,-.04)]:[m*.2,1.2,-.16]};
const aChin=(r,k)=>{const i=r.i('Head'),q=V3(k*.018,-.040,-.095).applyQuaternion(r.w[i]).add(r.p[i]);return[q.x+k*.020,q.y-.108,q.z-.004]};
// what the hands can do. Every entry gives, for the side k, the wrist, the way the elbow goes, the fingers' way, the palm's way, the curl and the thumb. m is the hand that leads
const aRest=(r,k,x,t,s)=>r.mv?mvRest(r,k):[[x*.8+k*(.258+r.wd),.90+.012*k,-.035+.018*aN(t*.9,s+k)],[k*.7,-.1,1],[-k*.06,-1,-.24],[-k,-.05,-.25],[.32,.42,.50,.58],.28];
// a hand on the hip lies on what is worn: a long army coat stands off so far that the whole hand sank into it (Rick, Dec 31). How wide and how deep the clothes are at that height, once for each piece; the arms do not count
const AHW=new WeakMap(),aHipOf=r=>r.hpw??=(()=>{const o=[.14,.10],B=r.root.parent;B?.traverse(q=>{if(!q.isSkinnedMesh)return;const g=q.geometry;let v=AHW.get(g);if(!v){v=[0,0];const P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,arm=AHW.b??=Object.entries(PPL.ix).reduce((a,[n,i])=>(a[i]=/arm|Hand|Finger/i.test(n),a),[]);if(P&&I&&W)for(let i=0;i<P.count;i++){const y=P.getY(i);if(y<.93||y>1.07)continue;let a=0;for(let j=0;j<4;j++)if(arm[I.getComponent(i,j)])a+=W.getComponent(i,j);if(a>.3)continue;const x=Math.abs(P.getX(i));if(x>.36)continue;v[0]=Math.max(v[0],x);if(x<.11)v[1]=Math.max(v[1],-P.getZ(i))}AHW.set(g,v)}o[0]=Math.max(o[0],v[0]);o[1]=Math.max(o[1],v[1])});return o})();
// round the side of the hip to the front: a goes from 0, straight at the side, to the middle of the body
const aHip=(r,k)=>{const [w,d]=aHipOf(r),i=r.i('Pelvis'),J=r.J[i],P=r.p[i],Q=r.w[i],at=(a,o,y)=>{const c=Math.cos(a),s=Math.sin(a),n=V3(c/w,0,-s/d).normalize();return V3(k*(w*c+n.x*o),y,-d*s+n.z*o).sub(J).applyQuaternion(Q).add(P)},A=at(.02,.050,1.015),B=at(.95,.030,.955),D=B.clone().sub(A).normalize(),n=V3(-k*Math.cos(.55)/w,0,Math.sin(.55)/d).normalize().applyQuaternion(Q);return[[A.x,A.y,A.z],[k,-.1,.55],[D.x,D.y,D.z],[n.x,n.y,n.z],[.16,.20,.25,.30],.12]};
const AHS={
 rest:aRest,
 hip:(r,k,x,t,s,m)=>k===m?aHip(r,k):aRest(r,k,x,t,s),
 clasp:(r,k,x,t,s,m)=>[[x+k*.070,.965+.006*aN(t,s),-.215-(k===m?.034:0)],[k*.9,-.55,.35],[-k*.80,-.55,-.12],[0,-.15,1],[.45,.5,.55,.6],.3],
 // an open hand that goes with what is being said
 talk:(r,k,x,t,s,m)=>{if(k!==m)return AHS.hip(r,k,x,t,s,-m);const a=aN(t*3.1,s+5),b=aN(t*2.4,s+11);return[[x+k*(.215+.045*b),1.13+.060*a,-.27-.035*b],[k*.8,-.8,.4],[-k*(.10-.35*b),.35+.35*a,-1],[-k*(.75-.25*a),.55,.05],[.22,.28,.34,.40],.12]},
 // the other hand holds the elbow of the arm that thinks: it hung palm up in front of the stomach, a hand's width from anything (Rick, Dec 27)
 chin:(r,k,x,t,s,m)=>{if(k===m)return[aChin(r,k),[k*.6,-1,.05],[-k*.22,1,.06],[-k*.25,.0,1],[.75,1.0,1.1,1.15],.3];const e=aElbow(r,m),H=ACH;return[[e[0]+k*H[0],e[1]+H[1],e[2]+H[2]],[k*H[8],H[9],H[10]],[-k,H[3],H[4]],[k*H[5],H[6],H[7]],[.85,.95,1.0,1.05],.45]}};
const aMix=(A,B,u,k=0)=>{if(u<=0)return A;if(u>=1)return B;const R=A.map((v,i)=>i===5?lerp(v,B[5],u):v.map((q,j)=>lerp(q,B[i][j],u)));
 // a palm that turns over goes round by the thumb side, not through nothing; so do the fingers
 for(const i of [2,3]){const a=A[i],b=B[i],c=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(Math.hypot(...a)*Math.hypot(...b));if(c<.3)R[i][i===3?0:2]-=(i===3?k||1:1)*Math.sin(Math.PI*u)*(.3-c)*.9}return R};
function aArms(r,f){for(const s of 'LR'){const k=s==='L'?-1:1,[p,o,d,n,c,th]=f(k);r.reach(s+' UpperArm',s+' Forearm',s+' Hand',V3(...p),V3(...o));r.hand(s,V3(...d),V3(...n),c,th)}}
// one thing after the other out of a list; the hands take a small arc between two of them, and the second hand comes a moment later
function aSeq(r,t,T,D,H,f){const s=r.sd||0,g=i=>{const n=H.length;let a=Math.floor(aH(s,i+60)*n);if(a===Math.floor(aH(s,i+59)*n))a=(a+1)%n;return H[a]},m=i=>aH(s,i+77)<.5?-1:1;aArms(r,k=>{const [i,u]=aK(t-(k>0?.10:0),s+5,T,D),A=f(g(i-1),k,m(i-1)),B=f(g(i),k,m(i)),R=aMix(A,B,u,k);if(u>0&&u<1){R[0]=[...R[0]];R[0][2]-=.035*Math.sin(Math.PI*u)}return R})}
const aHands=r=>{if(r.cw)cwOver(r);else r.done()};
function aStand(r,t=0,N){const s=r.sd||0,L=aLook(r,t,-.03,.75),B=mvStance(r,{lean:.01,tw:L.y*.30,hy:L.y*.85,hd:L.p,head:1},t,'stand')?{hx:r.hip.x}:aBody(r,t,L,{lean:.01,step:.012,ft:1});aSeq(r,t,8.5,1.1,N||['rest','hip','clasp','rest','talk','chin','hip'],(n,k,m)=>AHS[n](r,k,B.hx,t,s,m));aHands(r)}
// behind a table. While there is work in the hands the body keeps out of it
const ADL={
 edge:(k,x,t,s,m,h)=>[[x*.5+k*.235,1.03+h,-.335],[k*.9,-.6,.45],[-k*.22,-.14,-1],[-k*.1,-1,-.12],[.28,.32,.36,.4],.25],
 // squares up a stack of chips between the fingertips
 stack:(k,x,t,s,m,h)=>{const q=Math.max(0,Math.sin(t*5.2+s))*.022*(Math.sin(t*.9)>-.2?1:0);return[[x*.5+k*.088+m*.05,1.055+h+(k===m?q:0),-.375],[k*.9,-.65,.4],[-k*.48,-.38,-1],[-k*.95,-.30,.05],[.45,.5,.55,.6],.45]},
 // a flat hand goes over the felt from one side to the other and back
 wipe:(k,x,t,s,m,h)=>{if(k!==m)return ADL.edge(k,x,t,s,m,h);const q=Math.sin(t*1.45+s);return[[x*.5+k*(.13+.13*q),1.045+h,-.44-.05*Math.cos(t*1.45+s)],[k*.9,-.6,.35],[-k*(.30-.35*q),-.12,-1],[-k*.05,-1,-.05],[.12,.14,.16,.2],.15]},
 // palm up, the table is yours
 ask:(k,x,t,s,m,h)=>k===m?[[x+k*(.27+.02*aN(t*2,s)),1.17+(h>0?h:h*.4)+.02*aN(t*1.7,s+3),-.38],[k*.8,-.8,.45],[k*.30,.05,-1],[-k*.25,1,-.10],[.15,.2,.25,.3],.1]:ADL.edge(k,x,t,s,m,h),
 wait:(k,x,t,s,m,h)=>[[x+k*.062,1.07+Math.max(0,h)*.6,-.225-(k===m?.034:0)],[k*.95,-.5,.4],[-k*.85,-.35,-.15],[0,-.15,1],[.45,.5,.55,.6],.3]};
const ADK=[['edge',.13],['stack',.17],['wipe',.20],['ask',.07],['wait',.015]];
// how much lower than the usual counter each table is
const ADH={roulette:-.105,holdem:-.11,texas:-.18,bait:-.055};
function aDeal(r,t=0,h=ADH[r.who?.d[0]]||0){const s=r.sd||0,c=r.cw?.cw.sh||{x:0,y:0,z:0},dt=clamp(t-(r.dl??t),0,.1),L=aLook(r,t,-.20,.6);r.dl=t;r.wk=lerp(r.wk||0,r.who?.hot>0?1:0,1-Math.exp(-dt*5));const e=1-r.wk,H=[0,1,3,2,4,1],[i,u]=aK(t,s+5,6.2,.9),g=i=>{let a=Math.floor(aH(s,i+60)*6);if(a===Math.floor(aH(s,i+59)*6))a=(a+1)%6;return ADK[H[a]]},m=i=>aH(s,i+77)<.5?-1:1,A=g(i-1),Z=g(i);
 L.y*=lerp(1,.35,r.wk);L.p=lerp(L.p,-.22,r.wk);const B=aBody(r,t,L,{T:5.6,w:.8*e,lean:lerp(.13,lerp(A[1],Z[1],u),e)-c.z*1.5-c.y*.5,wide:.05,step:.02,dip:.018,ft:.55*e,hx:c.x*.45,hz:c.z*.25,tw:-c.x*.8,sw:-c.x*.4});L.y-=c.x*.6;
 aArms(r,k=>{const E=ADL.edge(k,B.hx,t,s,1,h),R=aMix(ADL[A[0]](k,B.hx,t,s,m(i-1),h),ADL[Z[0]](k,B.hx,t,s,m(i),h),u,k);if(u>0&&u<1){R[0]=[...R[0]];R[0][1]+=.03*Math.sin(Math.PI*u)}return aMix(E,R,e,k)});aHands(r)}
// the DJ: the head on the beat, one hand on the record, the other on a slider, on the headphones or in the air
function aDJ(r,t=0){const s=r.sd||0,b=pyBeat(t),q=Math.exp(-(((b%1)-.10)**2)*34)+Math.exp(-(((b%1)-1.10)**2)*34),L=aLook(r,t,-.16,.7),B=aBody(r,t,{y:L.y,p:L.p-.11*q},{T:4.4,w:.8,lean:.10+.025*q,dip:.02+.022*q,wide:.06});
 const [i,u]=aK(t,s+5,6.6,.6),f=(n,k)=>{const x=B.hx*.5,c=Math.sin(b*Math.PI*2)*.018;if(k<0)return[[x-.20+c,1.125,-.36+c],[-.9,-.6,.4],[.12,-.2,-1],[0,-1,-.1],[.25,.28,.3,.35],.25];return n===0?[[x+.17+.03*aN(t*1.6,s),1.15,-.37],[.9,-.6,.4],[-.25,-.35,-1],[-.1,-1,0],[.6,.75,.9,.95],.4]:n===1?[[x+.36,1.66+.055*q,-.16],[.9,-.6,.1],[.05,1,-.25],[-.3,0,-1],[.15,.18,.2,.25],.15]:[[x+.165,1.545,-.055],[1,-.7,.15],[-.25,.95,.15],[-1,0,.05],[.35,.4,.45,.5],.3]},g=i=>Math.floor(aH(s,i+60)*3);aArms(r,k=>aMix(f(g(i-1),k),f(g(i),k),u,k));aHands(r)}
// at a table or on a stool
const ASI={
 table:(r,k,t,s,m,h)=>[[k*.155,h+.32+(h>.6?.075:0)+Math.max(0,aN(t*1.1,s+k*2))*.022,r.mj||r.who?.d[0]==='mahjong'?-.245:-.355],[k*.9,-.6,.4],[-k*.35,-.1,-1],[-k*.3,-1,0],[.35,.4,.45,.5],.3],
 // one hand laid over the other at the edge of the table. No wrist goes past the middle: the arms lay across each other, and on the way to the next thing a hand hung before the other side, palm up (Rick, Dec 28)
 cross:(r,k,t,s,m,h)=>[[k*(k===m?.082:.070),h+.325+(h>.6?.075:0)+(k===m?.034:0),-.325-(k===m?.012:0)],[k*.95,-.5,.35],[-k*.80,-.06,-.55],[-k*.05,-1,-.10],[.26,.30,.34,.38],.2],
 chin:(r,k,t,s,m,h)=>k===m?[aChin(r,k),[k*.75,-1,-.15],[-k*.22,1,.06],[-k*.25,0,1],[.75,1,1.1,1.15],.3]:ASI.cross(r,k,t,s,-k,h),
 talk:(r,k,t,s,m,h)=>{if(k!==m)return ASI.table(r,k,t,s,m,h);const a=aN(t*3.1,s+5),b=aN(t*2.4,s+11);return[[k*(.20+.05*b),h+.50+.06*a,-.33-.04*b],[k*.8,-.8,.4],[-k*(.10-.35*b),.35+.35*a,-1],[-k*(.7-.25*a),.6,.05],[.22,.28,.34,.4],.12]},
 lap:(r,k,t,s,m,h)=>[[k*.105,h+.165,-.235],[k*.9,-.25,.6],[-k*.35,-.12,-1],[0,-1,-.1],[.25,.28,.32,.36],.25]};
const ASL={table:.10,cross:.13,chin:.17,talk:.07,lap:-.05};
function aSit(r,t=0,o={}){const s=r.sd||0,h=o.h??.50,dp=r.J[0].y-h-.12,L=aLook(r,t,-.12,.75),game=['mahjong','texas','guandan','ddz'].includes(r.who?.d[0]),N=o.N||(game?['table','lap','talk','table','lap']:['table','cross','talk','chin','lap']),[i,u]=aK(t,s+5,8,1.1),g=i=>{const n=N.length;let a=Math.floor(aH(s,i+60)*n);if(a===Math.floor(aH(s,i+59)*n))a=(a+1)%n;return N[a]},m=i=>aH(s,i+77)<.5?-1:1,dt=clamp(t-(r.dl??t),0,.1),n=aN(t,s+1),br=Math.sin(t*1.5+s*6);r.dl=t;r.wk=lerp(r.wk||0,r.who?.hot>0||r.cw&&['L','R'].some(q=>r.cw.cw.h[q]?.k>.02)?1:0,1-Math.exp(-dt*5));const e=1-r.wk,w=aV(t,s+3,7.5,1.2,i=>(aH(s,i+31)-.5)*2)*e;
 stance(r,{lean:lerp(.10,lerp(ASL[g(i-1)],ASL[g(i)],u),e)+.014*n,dip:dp,hz:.02,step:0,sw:-.07*w,pr:.03*w,tw:L.y*.35+.05*w,hy:L.y*.8*lerp(1,.5,r.wk),hd:L.p,br:.020*br,sh:.03+.016*br});
 const f=aV(t,s+9,11,.9,i=>aH(s,i+15)),tap=!game&&aH(s,Math.floor(t/9))>.55?Math.max(0,Math.sin(t*7.5))*.10*smooth3(0,.6,t%9)*smooth3(9,8.2,t%9):0;
 for(const q of 'LR'){const k=q==='L'?-1:1,a=r.J[r.i(q+' Foot')].clone(),z=k>0?f:1-f,F=aFoot(t,s,6.5,k),m1=o.up?.3:1;a.x+=k*(.04+.03*z)+F[0]*m1;a.y+=(o.up||0)+F[3]*m1;a.z-=.36-(o.up?0:.13*(z-.5))-F[1]*m1*.6;r.reach(q+' Thigh',q+' Calf',q+' Foot',a,V3(k*(.12+.10*z),.5,-1));r.setW(r.i(q+' Foot'),new THREE.Quaternion().setFromEuler(new THREE.Euler((k>0?tap:0)-F[3]*3*m1,-k*(.08+.12*z)+F[2]*m1,0,'YXZ')))}
 aArms(r,k=>aMix(ASI.table(r,k,t,s,1,h),aMix(ASI[g(i-1)](r,k,t,s,m(i-1),h),ASI[g(i)](r,k,t,s,m(i),h),u,k),e,k));aHands(r)}
// on the sofa: back in the cushions, now and then forward to say something
function aLounge(r,t=0){const s=r.sd||0,d=r.ds||0,h=.50,q=d%2?1:-1,L=aLook(r,t,-.02,.8),[i,u]=aK(t,s+5,7.5,1.1),g=i=>aH(s,i+60)<.42?1:0,k1=lerp(g(i-1),g(i),u),n=aN(t,s+1),br=Math.sin(t*1.5+s*6),w=aV(t,s+3,8,1.3,i=>(aH(s,i+31)-.5)*2);
 stance(r,{lean:lerp(-.10,.06,k1)+.012*n,dip:r.J[0].y-h-.12,hz:.02,step:0,hd:L.p,hy:L.y*.8,tw:q*.05+L.y*.35+.05*w,sw:.06*w,br:.018*br,sh:.02+.014*br});
 for(const S of 'LR'){const k=S==='L'?-1:1,a=r.J[r.i(S+' Foot')].clone();F=aFoot(t,s,7,k);a.x=k*.085+q*.10+.02*w+F[0];a.y+=F[3];a.z-=Math.max(.39,.40+(k===q?.07:0)+.02*w*k-F[1]*.7);r.reach(S+' Thigh',S+' Calf',S+' Foot',a,V3(q*.10+.05*w,.5,-1));r.setW(r.i(S+' Foot'),new THREE.Quaternion().setFromEuler(new THREE.Euler((k===q?Math.max(0,Math.sin(pyBeat(t)*Math.PI))*.18:0)-F[3]*3,-q*.15+F[2],0,'YXZ')))}
 aArms(r,k=>{const lap=k===q&&d!==1,A=lap?[[k*.10,h+.17,-.27],[k*.8,-.2,.8],[-k*.45,-.15,-1],[0,-1,-.1],[.22,.25,.28,.3],.3]:[[k*.25,h+.03,.17],[k*.8,-.2,.8],[k*.3,-.15,1],[0,-1,-.1],[.22,.25,.28,.3],.3];return k===q?aMix(A,ASI.talk(r,k,t,s,k,h),k1,k):A});aHands(r)}
Object.assign(PYPOSE,{stand:aStand,deal:(r,t)=>r.who?.d[0]==='dance'?aDJ(r,t):aDeal(r,t),rail:(r,t)=>aDeal(r,t,.17),sit:aSit,perch:(r,t)=>aSit(r,t,{h:.77,up:.27}),lounge:aLounge});
// everyone is somebody: their own clock and their own habits
{const f=pyMan;pyMan=(c,par)=>{f(c,par);const r=c.g?.userData.rig;if(!r)return;r.who=c;r.sd=(Math.abs(c.d[1]*7.31+c.d[3]*3.17+c.d[6]*1.9)%17)+.37;r.lt=r.dl=undefined;c.pose(r,c.t)}}
// close by they move on every frame, not just a few times a second
{const P=PLAY.partyyacht,tk=P.tick;P.tick=function(dt){const s=PY.ws;for(const c of PY.on&&s&&PY.cr||[])c.nr=!!c.g&&Math.hypot(c.g.position.x-s.p[0],c.g.position.z-s.p[2])<8;tk.call(this,dt)}}
