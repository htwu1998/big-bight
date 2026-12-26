// ───────── Feet that stay where they are put ───────── a body may move, turn and lean; the feet are planted on the deck and are picked up one at a time when it has gone too far from them
// F = {L, R} in the parent's space (the deck). x, z, h = where the body stands and how it is turned. w = how much wider than at rest, fw = how far the left foot is ahead, K = the figure's scale
const _fq=new THREE.Quaternion(),_fe0=new THREE.Euler();
function feetStep(F,r,x,z,h,K,dt,o={}){const c=Math.cos(h),s=Math.sin(h),out=o.out??.14,thr=o.thr??.085;let mv=0,far=null,fe=thr;
 for(const q of 'LR'){const k=q==='L'?-1:1,J=r.J[r.i(q+' Foot')],lx=(J.x+k*(o.w??.03))*K,lz=(J.z+k*(o.fw??.05))*K,tx=x+lx*c+lz*s,tz=z-lx*s+lz*c,th=h-k*out;let f=F[q];if(!f||Math.hypot(tx-f.x,tz-f.z)>1.6)f=F[q]={x:tx,z:tz,h:th,u:1,y:0};f.tx=tx;f.tz=tz;f.th=th;
  if(f.u<1){f.u=Math.min(1,f.u+dt/f.T);const e=f.u*f.u*(3-2*f.u);f.x=lerp(f.ax,tx,e);f.z=lerp(f.az,tz,e);f.h=f.ah+nrm(th-f.ah)*e;f.y=f.up*Math.sin(Math.PI*f.u);if(f.u<1)mv=1;else f.y=0}
  else{const e=Math.hypot(tx-f.x,tz-f.z)+Math.abs(nrm(th-f.h))*.16;if(e>fe){fe=e;far=f}}}
 // the other foot may leave the deck as soon as the first is nearly down
 const busy=mv&&['L','R'].some(q=>F[q].u<(o.fast?.72:.97));if(far&&!busy&&dt)Object.assign(far,{u:0,ax:far.x,az:far.z,ah:far.h,T:clamp((o.T??.40)-fe*.35,.20,.6),up:clamp(.03+fe*.22,.03,.11)});return F}
// puts the legs on them. After stance(), before done(). x, z, h as above; tp = {L, R} lifts the toes
function feetPut(F,r,x,z,h,K,o={}){const c=Math.cos(h),s=Math.sin(h);for(const q of 'LR'){const f=F[q],k=q==='L'?-1:1,dx=(f.x-x)/K,dz=(f.z-z)/K,a=V3(dx*c-dz*s,r.J[r.i(q+' Foot')].y+f.y/K+(o.y||0),dx*s+dz*c),pitch=f.u<1?-.55*Math.sin(Math.PI*f.u)*(f.u<.5?1:-.35)*Math.min(1,f.up/.06):0;
  r.reach(q+' Thigh',q+' Calf',q+' Foot',a,V3(k*(.20+(o.kn||0)),0,-1));r.setW(r.i(q+' Foot'),_fq.setFromEuler(_fe0.set(pitch,f.h-h,0,'YXZ')).clone())}}
// a hand closed around a pole. g = the place on the pole, p = along the pole, toward the thumb
const _gpD=V3(),_gpN=V3();
function gripPole(r,s,g,p,o={}){const S=r.p[r.i(s+' UpperArm')],k=s==='L'?-1:1;_gpD.copy(g).sub(S);if(o.d)_gpD.lerp(o.d,.5);_gpD.addScaledVector(p,-_gpD.dot(p));if(_gpD.lengthSq()<1e-4)_gpD.set(0,0,-1).addScaledVector(p,p.z);_gpD.normalize();s==='R'?_gpN.crossVectors(p,_gpD):_gpN.crossVectors(_gpD,p);_gpN.normalize();
 const D=_gpD.clone(),N=_gpN.clone();r.reach(s+' UpperArm',s+' Forearm',s+' Hand',g.clone().addScaledVector(D,-.080).addScaledVector(N,-.034),o.pole||V3(k*.8,-.8,.35));r.hand(s,D,N,o.curl||[1.12,1.18,1.22,1.26],o.th??.8)}
