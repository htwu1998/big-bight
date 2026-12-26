// ───────── Mind where that points ───────── swing the gun across somebody and they jump: the rod goes in the holder, hands go up, or arms over the head. The gun will not fire while a person is in the way, and on a boat with a deckhand it gets taken off you if you keep at it
const FLN={tg:null,n:0,nt:0,hold:0,ban:0,sh:0,at:0};
const FLS={
 hit:[['Whoa, whoa! Point that somewhere else!','哎哎哎！枪别对着我！'],['Don’t shoot! I’m not a seal!','别开枪！我不是海豹！'],['Are you crazy? Put it down!','你疯了？快放下！'],['Hands are up! Hands are up!','我举手了！我举手了！'],['Hey! Watch where you’re pointing that!','喂！看着点枪口！']],
 more:[['Again? Are you serious?','又来？有完没完！'],['I said put it down!','叫你放下，听见没有！'],['Somebody take that thing off them!','谁快把那枪拿走！']],
 calm:[['That was not funny.','一点都不好笑。'],['You nearly gave me a heart attack.','吓死我了。'],['My hands are still shaking.','我手到现在还在抖。']],
 lost:[['And now my fish is gone. Thanks a lot.','好了，我的鱼也跑了，谢谢你啊。']],
 hand:[['That’s it. The gun stays with me for a while.','够了，枪先放我这儿。']]};
// names that go with the faces
const FLNF=['Marisol','Tina','Rosa','Joy','Nina','Mei','Carla','Dee','Yuki','Pat'],FLNM=['Ray','Dutch','Kenji','Big Al','Luis','Pham','Walt','Gus','Tomás','Hank'];
const flPick=k=>{const L=FLS[k];FLN[k]=((FLN[k]??Math.random()*L.length|0)+1)%L.length;return L[FLN[k]]};
// everybody within reach: strangers and friends. A friend's figure reacts too, but nobody puts words in a friend's mouth
function flAll(){const o=[];if(!G.on||!boatG)return o;(W3.crew||[]).forEach((c,i)=>{if(c.g?.visible!==false&&c.g?.userData.rig)o.push({g:c.g,c,i,n:c.hand?tr('Deckhand','水手'):c.n})});let i=20;for(const m of M.mates.values())if(m.p&&m.g?.visible&&m.g.userData.rig)o.push({g:m.g,m,i:i++,n:m.tag});return o}
const flF=p=>p.g.userData.fr||(p.g.userData.fr={f:0,on:0,t:0,k:'up',q:0,y:0,sd:p.i*1.7+.3,p});
function flSay(p,k,pri=2){if(p.m)return;const s=flPick(k);feed(`${p.n}${tr(': ','：')}${tr(...s)}`);spk('x'+p.g.userData.rig.x+p.i%3,s,{pri})}
const FLK=['up','duck','stop'];
function flScare(p,d=0,side=0){const F=flF(p),c=p.c;if(F.on<=0){F.t=-d;F.q=(F.q||0)+(side?0:1);F.k=side?(p.i%2?'duck':'stop'):FLK[(p.i+F.q)%3];F.side=side;F.said=0;if(c&&c.m==='fight'){c.m='sink';c.t=rnd(40,90);F.lost=1}}F.on=Math.max(F.on,side?1.5:2.1)}
const _fa=V3(),_fb=V3(),_fc=V3(),_fd=V3(),_fe=V3();
// a cabin wall between the two of you counts
function flSee(p,H){if(FMP.b!==boatG)return true;const a=boatG.worldToLocal(_fe.copy(_fa)),ax=a.x,ay=a.y,az=a.z,g=p.g.position;for(const h of [H*.92,H*.62]){let ok=1;const n=Math.ceil(Math.hypot(g.x-ax,g.z-az)/.08);for(let i=4;i<n-5;i++){const k=i/n;if(dkwHard(lerp(ax,g.x,k),lerp(ay,g.y+h,k),lerp(az,g.z,k))){ok=0;break}}if(ok)return true}return false}
// who is under the cross: the line of sight against a body from the knees to the hat
function flAim(pad=0){const R=flAll();let b=null,bd=1e9;if(!R.length)return null;cam.getWorldPosition(_fa);cam.getWorldDirection(_fb);for(const p of R){p.g.getWorldPosition(_fc);const H=(p.g.userData.rig.x==='f'?1.68:1.80)-.45*(p.g.userData.fr?.f&&p.g.userData.fr.k==='duck'?p.g.userData.fr.f:0);const dx=_fc.x-_fa.x,dz=_fc.z-_fa.z,h=Math.hypot(_fb.x,_fb.z)||1e-4,d=(dx*_fb.x+dz*_fb.z)/h;if(d<.25||d>45)continue;const off=Math.abs(dx*_fb.z-dz*_fb.x)/h,y=_fa.y+_fb.y/h*d;if(off<.27+pad+d*.006&&y>_fc.y+.15-pad&&y<_fc.y+H+.08+pad&&d<bd&&(pad||flSee(p,H))){b=p;bd=d}}return b}
function flStep(dt){if(FLN.sh>0)FLN.sh-=dt*.04;if(FLN.n&&G.t-FLN.nt>45)FLN.n=0;const p=GUN.on?flAim():null;if(p&&FLN.tg&&p.g===FLN.tg.g)FLN.at+=dt;else FLN.at=0;FLN.tg=p;
 if(p&&FLN.at>.09){const F=flF(p),fresh=F.on<=0;flScare(p);if(fresh){FLN.n++;FLN.nt=G.t;FLN.hold=0;F.calm=0;buzz(30);snd.hiss(.10,1500,.20,1.4,700);for(const o of flAll())if(o.g!==p.g&&Math.hypot(o.g.position.x-p.g.position.x,o.g.position.z-p.g.position.z)<3.1)flScare(o,.22+.13*(o.i%3),1)}FLN.hold+=dt;if(!F.said&&F.t>.30){F.said=1;flSay(p,F.q>1?'more':'hit')}
  const h=(W3.crew||[]).findIndex(c=>c.hand);if(h>=0&&(FLN.n>=4||FLN.hold>4.5)){FLN.n=0;FLN.hold=0;FLN.ban=G.t+20;FLN.tg=null;gunOff();const o=flAll().find(o=>o.c?.hand);if(o){for(const c of flAll())c.g.userData.fr&&(c.g.userData.fr.said=1);flSay(o,'hand',3)}say(tr('The deckhand took the gun. You get it back in 20 seconds.','水手把枪收走了，20 秒后还你。'),1)}}
 for(const o of flAll()){const F=o.g.userData.fr;if(!F)continue;F.p=o;if(F.on>0){F.t+=dt;if(F.t>0){F.on-=dt;if(F.on<=0){F.on=0;F.cd=1.0}}}else if(F.cd>0&&(F.cd-=dt)<=0&&!F.side&&!FLN.tg&&F.said)flSay(o,F.lost?'lost':'calm',0),F.lost=0;const w=F.on>0&&F.t>0?1:0;F.f=lerp(F.f,w,1-Math.exp(-dt*(w?13:3.2)));if(F.f<.004)F.f=0;if(F.j>0)F.j=Math.max(0,F.j-dt*1.9)}}
// ── the body ── what the hands were doing on the rod, and what they do now
const FLR={L:[[-.06,1.25,-.36],[-.75,-.8,.45],[1,.05,-.32],[0,.7,.7],[1,1.1,1.15,1.2],.95],R:[[.157,1.12,-.08],[.75,-.8,.45],[-.35,-.15,-1],[-1,-.15,.3],[.9,1,1.05,1.1],.65]};
function flArm(F,s,k,H,t){const a=Math.sin(t*23+F.sd)*.006+Math.sin(t*37+F.sd*2)*.004;
 if(F.k==='duck')return[[k*.105,H[1]+.085+a,H[2]-.03+k*.03],[k*1,.15,-.45],[-k*.85,.25,.30],[0,-1,.12],[.35,.4,.45,.5],.3];
 if(F.k==='stop')return k>0?[[.17+a,1.36+a,-.52],[.8,-.7,.2],[-.05,1,-.12],[-.05,-.1,-1],[.06,.05,.07,.12],.05]:[[-.02,H[1]-.16+a,H[2]-.215],[-.9,-.5,-.1],[.75,.75,-.05],[.10,.05,-1],[.22,.26,.3,.34],.2];
 return[[k*(.325+a),1.555+a*2+.02*Math.sin(t*2.1+F.sd),-.20],[k*.85,-.85,.15],[k*.16,1,-.03],[-k*.14,-.02,-1],[.08,.05,.07,.12],.05]}
function flPose(g,dt){const u=g.userData,F=u.fr,r=u.rig,b=g.children[0],f=F.f,j=F.j>0?Math.sin(Math.PI*Math.min(1,F.j))*F.jk:0,q=u.rm;if(!f&&!j){if(F.was){F.was=0;b.rotation.y=0;b.position.set(0,0,0);q.position.set(0,0,0);u.ln.position.set(0,0,0);if(u.face)u.face.userData.f=null}return}F.was=1;const t=G.t,e=f*f*(3-2*f),q0=u.an?r.b.map(o=>o.quaternion.clone()):0,p0=q0&&r.root.position.clone(),st=F.t>0&&F.t<.5?Math.sin(Math.PI*Math.min(1,F.t/.42)):0;
 // turn to the one with the gun, as far as the rail and the feet allow
 cam.getWorldPosition(_fd);g.worldToLocal(_fd);const ya=Math.atan2(-_fd.x,-_fd.z);F.y=lerp(F.y,ya,1-Math.exp(-dt*(F.f>.2?8:3)));const d=Math.hypot(_fd.x,_fd.z)||1,bt=clamp(F.y,-2.7,2.7);b.rotation.y=bt*.86*e;const back=F.k==='duck'?.05:.17;let bx=-_fd.x/d*back*e,bz=-_fd.z/d*back*e;if(bz<-.02)bz=-.02;if(bz>.17)bz=.17;b.position.set(bx,0,bz);
 // the rod stands in the holder on the rail meanwhile
 q.position.set(.34*e,-.10*e,-.15*e);u.ln.position.copy(q.position);
 const H0=r.x==='f'?1.60:1.68,k=F.k,hy=clamp(bt*.14,-.4,.4)*e,dk=k==='duck'?1:0,sj=st*(1-.4*dk)+j,tr1=Math.sin(t*21+F.sd)*.004*e;
 stance(r,{lean:lerp(.03,k==='duck'?.62:k==='stop'?-.14:-.10,e)-.16*sj,dip:.02+(dk*.36+.05*sj+(k==='stop'?.05:.02))*e+.03*j,step:lerp(.10,dk?.16:.12,e),wide:.03+.06*e,hd:lerp(-.08,dk?.42:k==='stop'?.06:.02,e)+.10*sj,hy:hy+(k==='stop'?.42*e:0),tw:k==='stop'?.24*e:0,sh:.10*e+.09*sj,sw:tr1*4,hx:tr1,bk:1});
 const h=r.p[r.i('Head')],H=[h.x,h.y+(dk?.12:.06),h.z];for(const s of 'LR'){const kk=s==='L'?-1:1,[p,o,D,n,c,th]=aMix(FLR[s],flArm(F,s,kk,H,t),e,kk),jp=j*.09;r.reach(s+' UpperArm',s+' Forearm',s+' Hand',V3(p[0],p[1]+jp,p[2]),V3(...o));r.hand(s,V3(...D),V3(...n),c,th)}r.done();if(q0){const w=Math.max(smooth3(0,.45,f),Math.min(.9,Math.abs(j)*1.6));if(w<1){r.b.forEach((o,i)=>o.quaternion.copy(_qa.copy(q0[i]).slerp(o.quaternion,w)));r.root.position.lerpVectors(p0,V3().copy(r.root.position),w)}}if(u.face)u.face.userData.f=[0,0,f>.3||j>.2?.75:0,f>.3?.9:0]}
{const pm0=poseMate;poseMate=(g,dt,t)=>{const u=g.userData,F=u.fr;if(F?.f>.05){u.want=.05;u.wp=1.28}pm0(g,dt,t);if(F&&u.rig)flPose(g,dt||0)};
 const gs=gunStep;gunStep=dt=>{gs(dt);if(G.on)flStep(dt)};
 // no shot while somebody stands in the way, and a shot makes everybody near it jump, a little less each time
 const gf=gunFire;gunFire=()=>{if(!GUN.on)return;const p=flAim(.22+(GUNS[GUN.k].wd||0)*4);if(p){if(!(FLN.no>G.t)){FLN.no=G.t+1.4;snd.tone(900,.02,'square',.05);if(!FLN.tg)say(tr('Somebody is standing there. Point it at the water first.','那边有人，枪口先移开。'),1)}GUN.tr=0;return}const n=GUN.mag[GUN.k];gf();if(GUN.on&&GUN.mag[GUN.k]!==n){const k=clamp(1-FLN.sh*.22,.3,1);FLN.sh=Math.min(4,FLN.sh+1);for(const o of flAll()){const F=flF(o);if(!F.f){F.j=1;F.jk=k*(.75+.25*aH(F.sd,3));F.k=F.k||'up'}}}};
 const go=gunOn;gunOn=()=>{if(!GUN.on&&FLN.ban>G.t){const s=Math.ceil(FLN.ban-G.t);return say(tr(`The deckhand has the gun. Back in ${s} seconds.`,`枪在水手那儿，${s} 秒后还你。`),1)}go();if(GUN.on)freMap()};
 const gd=gunDraw;gunDraw=()=>{gd();const e=$('gx'),on=!!(GUN.on&&FLN.tg);e.classList.toggle('no',on);if(on){e.classList.remove('on');const s=tr('That is a person. Point it away','那是人，枪口移开');if($('gdir').textContent!==s)$('gdir').textContent=s}};
 const bc=buildCrew;buildCrew=(...a)=>{Object.assign(FLN,{tg:null,n:0,hold:0,ban:0,sh:0,at:0,no:0});const r=bc(...a),U=new Set;for(const c of W3.crew||[])if(!c.hand){const f=c.g.userData.rig?.x==='f',L=f?FLNF:FLNM;if(L.includes(c.n)&&!U.has(c.n)){U.add(c.n);continue}c.n=L.find(n=>!U.has(n))||c.n;U.add(c.n)}return r};
 document.head.append(Object.assign(document.createElement('style'),{textContent:'#gunv:has(#gx.no) #gdir{top:auto;bottom:calc(26px + env(safe-area-inset-bottom));background:#8a2413;color:#fff}@media(max-aspect-ratio:1/1){#gunv:has(#gx.no) #gdir{bottom:auto;top:calc(50% + 74px)}}#gx.no{transform:rotate(45deg)}#gx.no i{background:#ff3b30}#gx.no i:nth-child(1),#gx.no i:nth-child(2){height:20px}#gx.no i:nth-child(3),#gx.no i:nth-child(4){width:20px}'}))}
// the middle of the hats' crowns came without a direction to face, and shone like a lamp from above
{const p0=partGeo;partGeo=(...a)=>{const g=p0(...a);if(/_(bucket|capA|beanie)/.test(a[0])&&!g.userData.up1){g.userData.up1=1;const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(!(Math.hypot(N.getX(i),N.getY(i),N.getZ(i))>.5))N.setXYZ(i,0,1,0);N.needsUpdate=true}return g}}
