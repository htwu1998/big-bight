// ───────── People who move like people ───────── (Haotian, Dec 27: arms and legs felt awkward; of the two on the trial page the new one was better.) How somebody stands, breathes, walks and runs comes from the animations of the library our bodies are from (Microsoft Rocketbox, MIT), on the same bones: people/moves.json. What the hands do stays our own work, so they are on the rod, the reel and the fish as before
// Every clip is the turn of the 22 bones that are not fingers, frame by frame, the way of the hips, and one set of fingers. x_name, x = m or f; d = how long it takes, v = metres a second of a gait
const MV={ok:0,c:null,core:[],fing:[]};
async function mvGet(){try{const [h,b]=await binGet('people/moves.json'),nc=h.core.length;for(const k in h.c){const c=h.c[k],e=c.o+c.n*nc*8;c.q=new Int16Array(b,c.o,c.n*nc*4);c.p=new Int16Array(b,e,c.n*3);c.f=new Int16Array(b,e+c.n*6,h.fing.length*4)}Object.assign(MV,h,{ok:1})}catch(e){console.warn('moves did not load',e)}}
// ── shorter arms ── (Haotian, Dec 27: "abnormally long".) By the book the arms fit the height, but the legs of these bodies are short, and hands that hang to the middle of the thigh look long on them. The bones are shortened, and what they carry with them, at the moment of drawing: no shape and no print changes
const ARMK=[.92,.90,.95],AFC={};
function armFit(r){const J0=r.J,key=r.x+'|'+(BLD[r.x]?r.bl||0:0);let A=AFC[key];if(!A){const J=J0.map(p=>p.clone()),M=[],I=new THREE.Matrix4(),along=(a,b,k,to)=>{const d=J0[b].clone().sub(J0[a]).normalize(),q=k-1,o=J0[a];return new THREE.Matrix4().set(1+q*d.x*d.x,q*d.x*d.y,q*d.x*d.z,0,q*d.y*d.x,1+q*d.y*d.y,q*d.y*d.z,0,q*d.z*d.x,q*d.z*d.y,1+q*d.z*d.z,0,0,0,0,1).multiply(I.makeTranslation(-o.x,-o.y,-o.z)).premultiply(new THREE.Matrix4().makeTranslation(to.x,to.y,to.z))};
  for(const s of 'LR'){const a=PPL.ix[s+' UpperArm'],b=PPL.ix[s+' Forearm'],c=PPL.ix[s+' Hand'];M[a]=along(a,b,ARMK[0],J0[a]);J[b].applyMatrix4(M[a]);M[b]=along(b,c,ARMK[1],J[b]);J[c].applyMatrix4(M[b]);const h=ARMK[2],m=new THREE.Matrix4().set(h,0,0,J[c].x-h*J0[c].x,0,h,0,J[c].y-h*J0[c].y,0,0,h,J[c].z-h*J0[c].z,0,0,0,1);M[c]=m;PPL.d.b.forEach((n,i)=>{if(n.startsWith(s+' Finger')){M[i]=m;J[i].applyMatrix4(m)}})}
  A=AFC[key]={J,inv:J.map((p,i)=>{const m=new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z);return M[i]?m.multiply(M[i]):m})}}
 r.J=A.J;/* how far from the shoulder a hand can take hold */r.al=A.al??=(A.J[PPL.ix['L Forearm']].distanceTo(A.J[PPL.ix['L UpperArm']])+A.J[PPL.ix['L Hand']].distanceTo(A.J[PPL.ix['L Forearm']]))*1.05;return A.inv}
// ── a clip on the bones ── at the time t (it goes round), mixed in by w; w = 1 replaces
const _mv1=new THREE.Quaternion(),_mv2=new THREE.Quaternion(),_mv3=new THREE.Quaternion(),_mvE=new THREE.Euler(),_mvI=new THREE.Quaternion();
const mvClip=(r,n)=>MV.c[r.x+'_'+n];
function mvPlay(r,name,t,w=1){const c=mvClip(r,name),n=c.n-1,u=(((t/c.d)%1)+1)%1*n,i=Math.min(n-1,u|0),f=u-i,nc=MV.core.length,Q=c.q,P=c.p,h=r.hip;
 for(let k=0;k<nc;k++){const a=(i*nc+k)*4,b=a+nc*4,q=r.l[MV.core[k]];_mv1.set(Q[a],Q[a+1],Q[a+2],Q[a+3]).normalize();_mv2.set(Q[b],Q[b+1],Q[b+2],Q[b+3]).normalize();_mv1.slerp(_mv2,f);w>=1?q.copy(_mv1):q.slerp(_mv1,w)}
 for(let k=0;k<MV.fing.length;k++){const a=k*4,q=r.l[MV.fing[k]];_mv1.set(c.f[a],c.f[a+1],c.f[a+2],c.f[a+3]).normalize();w>=1?q.copy(_mv1):q.slerp(_mv1,w)}
 const at=d=>(P[i*3+d]*(1-f)+P[i*3+3+d]*f)/1e4;w>=1?h.set(at(0),at(1),at(2)):h.set(lerp(h.x,at(0),w),lerp(h.y,at(1),w),lerp(h.z,at(2),w))}
// a bone turned a little further, with all it carries; before fk
const mvAdd=(r,n,x,y=0,z=0)=>r.l[r.i(n)].premultiply(_mv3.setFromEuler(_mvE.set(x,y,z,'YXZ')));
// may this figure use them? Not before they are loaded, and not on somebody with bones of her own (75l, 81h3)
const mvOn=r=>MV.ok&&r.mvk&&!calmUI.matches;
// stance() with life in it: the same wishes, on top of somebody who stands there. Returns false where the clips cannot be used, and the caller takes stance(). name = the clip, t = its clock, o.legs = 0 leaves the feet to the caller
function mvStance(r,o={},t=0,name='calm'){if(!mvOn(r))return false;const u=t+(r.sd||0)*3,bk=o.bk?r.bk:0;r.clear();mvPlay(r,name,u);if(name==='calm')mvPlay(r,'breathe',u,.35);else if(name==='stand'){const w=smo(.0,.8,Math.sin(u*.16)*2-.9);if(w>0)mvPlay(r,'look',u*.9,w)}
 // the head has its own mind in the game (aLook), the clip gives only a little to it
 const hk=o.head??.6;if(hk)for(const n of ['Neck','Head'])r.l[r.i(n)].slerp(_mvI,hk);
 const L=o.lean||0,tw=o.tw||0,sw=o.sw||0,hd=o.hd||0,hy=o.hy||0;if(o.py||o.pr)mvAdd(r,'Pelvis',0,o.py||0,o.pr||0);if(o.sh){mvAdd(r,'L Clavicle',0,0,-o.sh);mvAdd(r,'R Clavicle',0,0,o.sh)}mvAdd(r,'Spine',-L*.5,tw*.4,sw*.5);mvAdd(r,'Spine1',-L*.5,tw*.3,sw*.3);mvAdd(r,'Spine2',o.br||0,tw*.3,0);mvAdd(r,'Neck',hd*.4,hy*.4,0);mvAdd(r,'Head',hd*.6,hy*.6,-sw*.6);
 r.hip.x+=o.hx||0;r.hip.y-=o.dip||0;r.hip.z+=(o.hz||0)+bk;r.fk();
 if(o.legs!==0)for(const s of 'LR'){const k=s==='L'?-1:1,F=r.i(s+' Foot'),a=r.p[F].clone(),q=r.w[F].clone();a.x+=k*(o.wide||0)-(o.hx||0);a.y+=o.dip||0;a.z+=(o.step||0)*k-(o.hz||0);r.reach(s+' Thigh',s+' Calf',s+' Foot',a,V3(k*.16,0,-1));r.setW(F,q)}
 mvArms(r);r.mv=1;return true}
// where the arms are in the clip, told the way the hands are asked for everywhere (81h4 AHS): wrist, elbow, fingers, palm
function mvArms(r){const H=r.mvh||(r.mvh={});for(const s of 'LR'){const k=s==='L'?-1:1,S=r.p[r.i(s+' UpperArm')],E=r.p[r.i(s+' Forearm')],c=r.i(s+' Hand'),W=r.p[c],d=r['h'+s].d.clone().applyQuaternion(r.w[c]),n=r['h'+s].n.clone().applyQuaternion(r.w[c]);
 H[s]=[[k*Math.max(k*W.x,.225+r.wd+k*r.hip.x),W.y,W.z],[E.x-(S.x+W.x)/2,E.y-(S.y+W.y)/2,E.z-(S.z+W.z)/2],[d.x,d.y,d.z],[n.x,n.y,n.z],[.30,.38,.45,.50],.22]}}
const mvRest=(r,k)=>r.mvh[k<0?'L':'R'];
// ── an arm that goes somewhere ── the elbow bends round its own hinge, and the hand's turn begins in the forearm. Before, the shortest way from bone to bone was taken: the sleeve wound itself up at the shoulder and the wrist did all the turning
const mvBasis=(u,h,m)=>{const z=V3().crossVectors(u,h).normalize();return m.makeBasis(u,V3().crossVectors(z,u).normalize(),z)};
function mvReach(r,s,T,pole){const A=r.i(s+' UpperArm'),B=r.i(s+' Forearm'),C=r.i(s+' Hand'),J=r.J,u0=J[B].clone().sub(J[A]),l0=J[C].clone().sub(J[B]),l1=u0.length(),l2=l0.length();u0.normalize();l0.normalize();const h0=V3().crossVectors(u0,l0).normalize(),S=r.p[A],d=T.clone().sub(S),L=clamp(d.length(),.1,(l1+l2)*.988);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),e=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),E=S.clone().addScaledVector(d,x).addScaledVector(e,h),W=S.clone().addScaledVector(d,L),u=E.clone().sub(S).normalize(),l=W.clone().sub(E).normalize(),hh=V3().crossVectors(u,l).normalize();
 const set=(i,a,b)=>r.setW(i,new THREE.Quaternion().setFromRotationMatrix(mvBasis(b,hh,new THREE.Matrix4()).multiply(mvBasis(a,h0,new THREE.Matrix4()).transpose())));set(A,u0,u);r.p[B].copy(E);set(B,l0,l);r.p[C].copy(W);r.w[C].copy(r.w[B]);return W}
function mvTwist(r,s){const B=r.i(s+' Forearm'),C=r.i(s+' Hand'),J=r.J,ax=J[C].clone().sub(J[B]).normalize(),q=r.l[C];let a=2*Math.atan2(ax.x*q.x+ax.y*q.y+ax.z*q.z,q.w);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;const b=Math.abs(a);_mv1.setFromAxisAngle(ax,a*.6*(1-smo(2.3,3.1,b)));const w=r.w[C].clone();r.setW(B,_mv2.copy(r.w[B]).multiply(_mv1));r.setW(C,w)}
// a hand that would not get there takes the shoulder along, as far as a shoulder goes: forward, up or across. With the shorter arms the wheel, the table and the handlebars are as near as they were
function mvShould(r,s,T){const A=r.i(s+' UpperArm'),c=r.i(s+' Clavicle'),J=r.J,l=(r.al/1.05)*.985,d=_mvd.copy(T).sub(r.p[A]),n=d.length()-l;if(n<=0)return;const u=_mvu.copy(r.p[A]).sub(r.p[c]),R=u.length(),x=_mvx.crossVectors(u,d),k=x.length()/(R*d.length());if(k<.15)return;x.normalize();const w=_mv1.setFromAxisAngle(x,Math.min(.42,n/(R*k))).multiply(r.w[c]),q=_mv2.copy(r.w[PPL.d.par[c]]).invert().multiply(w),a=2*Math.acos(Math.min(1,Math.abs(q.w)));if(a>.46)q.slerp(_mvI,1-.46/a);r.setW(c,_mv3.copy(r.w[PPL.d.par[c]]).multiply(q));r.p[A].copy(J[A]).sub(J[c]).applyQuaternion(r.w[c]).add(r.p[c])}
const _mvd=V3(),_mvu=V3(),_mvx=V3();
{const P=Rig.prototype,re=P.reach,ha=P.hand,cl=P.clear;P.reach=function(a,b,c,T,pole){if(this.mvk&&a[2]==='U')mvShould(this,a[0],T);return this.mv&&a[2]==='U'?mvReach(this,a[0],T,pole):re.call(this,a,b,c,T,pole)};P.hand=function(s,...o){ha.call(this,s,...o);if(this.mv)mvTwist(this,s)};P.clear=function(){this.mv=0;return cl.call(this)}}
// ── on foot ── the part of a stride, 0 to 1: at 0 the left foot is the furthest back and leaves the ground, at .5 the right one. Where that is in a clip is measured once
function mvBeat(r,c,name){if(c.t0!==undefined)return c.t0;const L=r.i('L Foot'),R=r.i('R Foot');let m=-9;for(let i=0;i<60;i++){r.clear();mvPlay(r,name,i/60*c.d);r.fk();const d=r.p[L].z-r.p[R].z;if(d>m){m=d;c.t0=i/60}}return c.t0}
// how much of which gait: v = 0 standing, 1 a stroll, 2 a walk, 3 a jog, 4 a run
const MVG=['stroll','walk','jog','run'];
function mvGait(r,v,ph,t){const g=clamp(v,1,4)-1,i=Math.min(2,g|0),w=g-i,go=clamp(v,0,1),B=[i,i+1].map(j=>mvBeat(r,mvClip(r,MVG[j]),MVG[j]));r.clear();const at=j=>(ph+B[j-i])*mvClip(r,MVG[j]).d;if(go<1)mvPlay(r,'stand',t+(r.sd||0)*3);if(go>0){mvPlay(r,MVG[i],at(i),go);if(w>0)mvPlay(r,MVG[i+1],at(i+1),w*go)}}
// feet that somebody else puts down (gdWalk): from where they are follows the part of the stride, and from that the rest of the body
function mvStroll(r,t){if(!mvOn(r))return false;const w=r.wa||0,F=r.ft;if(F){const s=F.L[2]-F.R[2],m=r.mva=Math.max(.22,Math.abs(s),(r.mva||.3)*.995),a=Math.acos(clamp(s/m,-1,1))/6.2832,to=F.L[1]>.002?a:F.R[1]>.002?1-a:(r.mvp??0),d=to-(r.mvp??to);r.mvp=(r.mvp??to)+(d-Math.round(d))*.45}
 mvGait(r,w*1.7,r.mvp||0,t);/* as high as the foot on the ground lets him: the leg that carries is straight */if(F){const g=r.J[r.i('L Thigh')].y-.10;let m=0;for(const q of 'LR')m=Math.max(m,Math.abs(F[q][2]-r.J[r.i(q+' Foot')].z-r.hip.z)*(1-Math.min(1,F[q][1]/.07)));r.hip.y=-.007-(g-Math.sqrt(g*g-Math.min(.16,m*m)))}r.fk();
 if(F)for(const s of 'LR'){const k=s==='L'?-1:1,[x,y,z,h,p]=F[s],J=r.J[r.i(s+' Foot')];r.reach(s+' Thigh',s+' Calf',s+' Foot',V3(x,J.y+y,z),V3(k*.12+Math.sin(-h)*.5,0,-1));r.setW(r.i(s+' Foot'),new THREE.Quaternion().setFromEuler(new THREE.Euler(p,h,0,'YXZ')))}
 mvWide(r);mvArms(r);r.mv=1;return true}
// somebody broad carries the arms further out
function mvWide(r){if(!r.wd)return;for(const s of 'LR'){const k=s==='L'?-1:1,c=r.p[r.i(s+' Hand')],o=.225+r.wd-k*(c.x-r.hip.x);if(o>0){const i=r.i(s+' UpperArm');r.setW(i,_mv2.setFromAxisAngle(V3(0,0,1),k*o/.5).multiply(r.w[i]));}}r.fk()}
const mvStill=r=>{mvWide(r);r.done()};
// bodyRun: ph and sp as its callers count them. The right hand has the rod unless r.free
function mvRun(r,ph,sp,fall=0){if(!mvOn(r))return false;const v=sp<.22?sp/.22*1.4:sp<.45?lerp(1.4,2,(sp-.22)/.23):Math.min(4,2+(sp-.45)/.5*2);mvGait(r,v,ph/6.2832+.25,U.uT.value);if(fall){mvAdd(r,'Spine',-fall*.3);mvAdd(r,'Head',fall*.15)}r.fk();mvWide(r);r.mv=1;
 if(!r.free){r.reach('R UpperArm','R Forearm','R Hand',V3(.235,1.07+r.hip.y+.03*Math.cos(ph)*sp,-.20),V3(.6,-.8,.6));r.hand('R',V3(-.05,-.1,-1),V3(-1,.1,.1),1.05,.7)}r.done();return true}
// the wrist and what follows it lie deeper in a long sleeve: where the arm turned, skin came through the cuff
PSHAPE.hand=(P,n,x)=>{const J=PPL.J0[x],p=V3(),c=V3();for(const s of 'LR'){const a=J[PPL.ix[s+' Forearm']],b=J[PPL.ix[s+' Hand']],d=b.clone().sub(a),L=d.length();d.normalize();for(let i=0;i<n;i++){p.set(P[i*3],P[i*3+1],P[i*3+2]);if(p.x*a.x<0)continue;const u=p.clone().sub(a).dot(d);if(u>L)continue;c.copy(a).addScaledVector(d,u);p.sub(c).multiplyScalar(1-.6*smo(L-.004,L-.045,u)).add(c);P[i*3]=p.x;P[i*3+1]=p.y;P[i*3+2]=p.z}}};
