// ───────── Where the music comes from ───────── (Rick, Dec 29: "on the Avalon the songs are loudest at the DJ, everywhere else they should sound far away, and in the underwater lounge you can hardly hear them") the DJ's speakers stand at one place; how loud and how dull they reach you depends on how far you are and what is between
const AVO={x:null,f:null,g:null,v:-1,c:-1,t:0};
// how loud (1 = in front of the booth) and up to which pitch, for an ear at x, y, z
function avoAt(x,y,z){const D=[PYD.dB,PYD.dL,PYD.d1,PYD.d2,PYD.d3],k=D.reduce((b,d,i)=>Math.abs(y-1.45-d)<Math.abs(y-1.45-D[b])?i:b,0),d=Math.hypot(x-PYDJ,z-15),far=1/(1+Math.pow(Math.max(0,d-2.5)/8.5,1.5));
 if(Math.abs(x)>6.2||z>28||z<-27)return[.42/(1+Math.pow(d/26,1.4)),lerp(1100,320,clamp(d/90,0,1))];// out on the water
 if(k===0)return[.030,150];// under the keel: a thump in the hull
 if(k===1)return[.05+.09*far,360+200*far];// the cabins, a floor below
 if(k===2)return z>17.6?[.62*far+.06,3200]:z<-8.4?[.55*far,1500]:[1.18*far,lerp(2600,19000,Math.pow(far,.7))];// the same hall: only the distance
 if(k===3)return z>5.2?[.12+.40*far,1900]:[.10+.30*far,1000];
 return[.05+.20*far,900]}
function avoNew(){const x=snd.ctx,f=x.createBiquadFilter(),g=x.createGain();f.type='lowpass';f.Q.value=.4;f.frequency.value=19000;g.gain.value=.3;f.connect(g);g.connect(snd.oM);Object.assign(AVO,{x,f,g,v:-1,c:-1,t:0});return f}
function avoTick(){const now=performance.now();if(now<AVO.t)return;AVO.t=now+120;const p=MG.cam?.position;if(!p)return;const [v,c]=avoAt(p.x,p.y,p.z);if(Math.abs(v-AVO.v)<.004&&Math.abs(c-AVO.c)<c*.02)return;const n=AVO.x.currentTime,k=AVO.v<0?.01:.30;AVO.v=v;AVO.c=c;AVO.g.gain.setTargetAtTime(v,n,k);AVO.f.frequency.setTargetAtTime(c,n,k)}
{const t0=lgTick;lgTick=()=>{if(PY.on&&S.snd){snd.on();if(snd.ctx&&snd.oM){if(AVO.x!==snd.ctx||LGE.dest!==AVO.f){lgStop();LGE.dest=AVO.x===snd.ctx?AVO.f:avoNew()}avoTick()}}t0()};
 const P=PLAY.partyyacht,q0=P.quit;P.quit=function(...a){if(AVO.f&&LGE.dest===AVO.f){lgStop();LGE.dest=null}return q0.apply(this,a)};
 // whatever plays next has its own way out
 const m0=miniClear;miniClear=(...a)=>{const r=m0(...a);if(AVO.f&&LGE.dest===AVO.f&&!PY.on){lgStop();LGE.dest=null}return r}}
