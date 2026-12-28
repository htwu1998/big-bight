// ───────── Anglers at work ───────── everybody with a rod on the same boat: they bait up, cast or drop, feel the bottom, look about, set the hook, pump and wind, swing a fish aboard and drop it in the sack.
// A performance (anGoal) says where the rod, the hips, the shoulders and the hands should be; every number gets there on a spring, so nothing jumps, and the feet stay planted until a step is needed (75p-steps).
// Everything is told from outside by a few words: sink, fight, idle, wind (stepCrew for the regulars, drawMates for friends)
// Where the rod is: on = its butt rests against the body, th = where on the waist (0 the belt, 1.5 under the left arm, −1.5 the right hip), by = how high, sl = pushed back under the arm. on 0 = held free at x y z.
// a = pitch, yw = to the side, pl = its bend, le tw sw = lean, twist, side bend, hx hz dp = hips, sh = shoulders, w fw = stance, px pz ry = the body itself, hd hy = head, ls = left hand along the rod
const AN0={x:.09,y:1.05,z:-.34,on:1,th:1.42,by:1.07,sl:.0,a:.30,yw:0,pl:.05,le:.02,tw:.04,sw:0,hx:0,hz:0,dp:.018,sh:.02,w:.035,fw:.08,px:0,pz:0,ry:0,hd:-.12,hy:0,ls:.30},ANK=Object.keys(AN0);
// how quickly each of them follows: arms and rod faster than the body
const ANW={x:7,y:7,z:7,on:7,th:4.6,by:6,sl:6,a:7,yw:4.5,pl:9,le:4.6,tw:4.8,sw:4,hx:3.6,hz:4,dp:5,sh:6,w:3,fw:3,px:2.6,pz:3,ry:2.6,hd:6,hy:6,ls:6};
const anH=(A,i)=>aH(A.s,A.n*7+i);
function anOn(g,seed=Math.random()*99){const u=g.userData;if(!u.rig||u.an)return g;const ri=u.ri=new THREE.Group();u.rm.add(ri);ri.add(u.blank,u.kit,u.gd);u.an={s:seed%97+.37,act:'soak',t:Math.random()*5,T:4+Math.random()*6,n:0,p:{...AN0},v:Object.fromEntries(ANK.map(k=>[k,0])),F:{},L:'under',R:'knob',lu:1,ru:1,cr:Math.random()*6,cv:0,big:0,mv:0,r:7,az:0,out:7,az1:0,st:'',ph:Math.random()*9,sty:seed%3|0,lk:0};u.rig.sd??=u.an.s;return g}
function anAct(A,k,T,o){A.act0=A.act;A.act=k;A.t=0;A.T=T;A.n++;Object.assign(A,o||{})}
// ── where things are ── the rail in front of somebody, if it is close enough to lean on: [height above the deck, how far ahead]
function anRail(g){const u=g.userData;if(u.rl!==undefined&&u.rx===g.position.x)return u.rl;u.rx=g.position.x;const B=BOATS[G.boat],L=B.land?.[0];u.rl=null;if(L&&Math.abs(Math.abs(Math.sin(g.rotation.y))-1)<.05&&Math.abs(L[2])===90){const d=Math.abs(L[0])-Math.abs(g.position.x);if(d>.12&&d<.75)u.rl=[L[3]-B.deck,d]}return u.rl}
// ── what comes next ──
const ANSOAK=['jig','jig','turns','look','hip','feel','cap','jig','lean','turns','step','wipe','feel','pocket'];
function anNext(u,A,m){const g=A.g,st=m.st;
 if(st!==A.st){const was=A.st;A.st=st;if(st==='gun'||st==='lead')return anAct(A,st,1e9);
  if(st==='fight')return anAct(A,'set',.62,{big:clamp(((+m.w||6)-2)/22,0,1),run:0,mv:0});
  if(was==='fight'){if(A.fish)return anAct(A,'hold',3.2);return m.me?anAct(A,'soak',3):anAct(A,'lost',2.4)}
  if(st==='wind')return anAct(A,'wind',9);
  if(st==='sink'&&was==='wind')return anAct(A,'cast',1.5);
  if(st==='sink'&&was==='idle')return anAct(A,'drop',5);
  if(st==='idle')return anAct(A,'ready',6);
  return anAct(A,'soak',2+anH(A,2)*4)}
 // a fish of a size to swing is brought over the rail at the end
 if(A.act==='pump'&&m.win&&m.left<2.5&&m.w<16&&!A.big1)return anAct(A,'bring',9,{k:m.k,w:m.w});
 if(A.t<A.T||A.act==='gun'||A.act==='lead')return;
 switch(A.act){
  case'set':case'run':return anAct(A,'pump',4+anH(A,3)*7,{t0:A.ph});
  case'pump':return anAct(A,'run',1.6+anH(A,4)*2.2*(.5+A.big),{mv:(anH(A,5)-.5)*2});
  case'hold':return anAct(A,'sack',1.5);
  case'sack':case'lost':return anAct(A,'bait',3.4+anH(A,6)*1.6);
  case'bait':return A.sty===2||A.far?anAct(A,'wind',1.15,{own:1}):anAct(A,'drop',4+anH(A,7)*3);
  case'wind':if(A.own){A.own=0;return anAct(A,'cast',1.7)}return;
  case'cast':return anAct(A,'drop',2.2+anH(A,7)*2,{short:1});
  case'drop':return anAct(A,'turns',1.6);
  case'ready':return anAct(A,anH(A,8)<.5?'ready':'cap',3+anH(A,9)*5);
  case'soak':{if(st==='idle')return anAct(A,'ready',5);const c=ANSOAK[anH(A,10)*ANSOAK.length|0];/* now and then the bait wants a look */if(!m.me&&A.n%17===16)return anAct(A,'up',2.6);return anAct(A,c,{jig:4.4,turns:1.5+anH(A,11)*2,look:2.6,hip:5,feel:3.6,cap:1.8,lean:7+anH(A,11)*6,step:1.4,wipe:2,pocket:6}[c],{mv:(anH(A,12)-.5)*2})}
  case'up':return anAct(A,'bait',3.6);
  default:return anAct(A,st==='idle'?'ready':'soak',2.5+anH(A,13)*6)}}
// ── the performance ── fills T with where everything should be now, and says what the hands do
const _aT={...AN0};
function anGoal(u,A,dt){const T=Object.assign(_aT,AN0),t=A.t,n=aN(A.ph,A.s),n2=aN(A.ph*.7,A.s+5),e=x=>smooth3(0,1,x),rl=anRail(A.g);A.vk=1;let L='under',R='knob',cr=0,out=A.far?16:5.5+A.sty*1.2,pin=null;
 // the weight goes from one leg to the other and the rod breathes with it
 const wt=aV(A.ph,A.s+3,8.5,1.5,i=>(aH(A.s,i+31)<.5?-1:1)*(.35+.65*aH(A.s,i+33)));T.hx=.040*wt+.006*n;T.sw=-.085*wt+.012*n2;T.dp+=.010*Math.abs(wt);T.a=.27+.035*n+(A.sty===1?.10:0);T.yw=.05*n2;T.pl=.055+.015*Math.sin(A.ph*1.7);T.le=.03+.015*n2;if(A.sty===1){T.th=.30;T.by=.985;T.a+=.16}T.yw-=.20*T.th/1.5;
 switch(A.act){
 case'soak':break;
 // a slow lift, a wait at the top, and down again with the line tight
 case'jig':{const c=(t%1.47)/1.47,up=e(c/.26)*(1-e((c-.42)/.50));T.a=(A.sty===1?.34:.16)+.58*up;T.pl=.05+.13*Math.max(0,1-Math.abs(c-.16)/.16);T.le=.05-.09*up;T.dp+=.012*(1-up);T.sh=.02+.05*up;T.hd=-.10+.05*up;cr=c>.45&&c<.85?2.4:0;A.vk=1.6;break}
 case'turns':T.a+=.05;T.le=.05;T.hd=-.22;cr=5.4;break;
 case'feel':{const c=e(t/1.1)*(1-e((t-2.6)/.8));T.a-=.12*c;T.le=.03+.07*c;T.hd=-.10-.16*c;T.hy=.05;R='thumb';break}
 case'look':T.hy=(A.mv>0?1:-1)*(.55+.35*Math.abs(A.mv));T.tw+=T.hy*.16;T.hd=.02;break;
 case'hip':R='hip';T.a+=.05;T.sw+=.03;break;
 case'pocket':R='rest';break;
 case'cap':R=t>.15&&t<1.35?'cap':'rest';T.hd=.02;break;
 case'wipe':R=t>.15&&t<1.5?'wipe':'rest';T.hd=-.02;break;
 // forearms on the rail, the rod over it
 case'lean':if(rl){const c=e(t/1.2)*(1-e((t-A.T+1.2)/1.2));T.pz=-Math.max(0,rl[1]-.34)*c;T.le=lerp(.03,.36,c);T.hz=.07*c;T.dp=.02+.02*c;T.th=1.42;T.by=lerp(1.07,rl[0]+.07,c);T.a=.14;T.hd=lerp(-.12,.14,c);T.hy=.25*n2;R='rail'}break;
 case'step':T.px=.12*A.mv;break;
 case'ready':T.a=.62+.05*n;T.hy=.35*n2;R=A.sty?'thumb':'rest';out=0;break;
 // ── a fish ── rod tip down to the water, then everything at once
 case'set':{const c=t/.62;T.a=c<.34?.06:1.22;T.le=c<.34?.16:-.24;T.pl=c<.34?.35:.95;T.th=.45;T.by=1.0;T.fw=.15;T.w=.09;T.dp=.05;T.hd=.02;T.tw=c<.34?.05:.22;R=c<.34?'knob':'thumb';A.vk=2.6;cr=c<.34?9:0;out=Math.max(4,A.out*.9);break}
 // pump and wind: the back lifts, the hands win line on the way down
 case'pump':{const P=2.5+A.big*.9,c=((A.ph-(A.t0||0))%P)/P,up=e(c/.46)*(1-e((c-.52)/.40)),b=A.big;T.a=lerp(.50,1.10,up);T.le=lerp(.02,-.20-.12*b,up);T.dp=.05+.045*b+.03*(1-up);T.pl=lerp(.44,.78+.16*b,up)+.02*Math.sin(A.ph*13);T.th=.10;T.by=.955;T.ls=.30;T.fw=.15;T.w=.09+.04*b;T.hz=-.035*up;T.sh=.03+.05*up;T.hd=.04-.05*up;T.hx=.02*Math.sin(A.ph*1.1);T.sw*=.4;T.tw=.10+.08*up;T.px=.16*(A.mv||0);T.yw=.28*Math.sin(A.ph*.43+A.s)+.12*(A.mv||0);T.hy=T.yw*.8;cr=c>.50&&c<.95?9.5:0;if(!cr)R='knob';A.vk=1.25;out=Math.max(2.2,A.out-dt*(cr?1.3:0));break}
 // it goes: line pours off, the angler hangs on and follows along the rail
 case'run':{const b=A.big,q=Math.sin(A.ph*17)*.5+Math.sin(A.ph*11.3)*.5;T.a=.74+.02*q;T.pl=.90+.12*b+.035*q;T.le=-.14-.14*b+.012*q;T.dp=.075+.05*b;T.th=.10;T.by=.955;T.ls=.33;T.fw=.17;T.w=.10+.04*b;T.hz=-.03;T.tw=.12;T.yw=.42*A.mv;T.hy=T.yw*.9;T.px=(.10+.22*b)*A.mv;T.hd=.05;T.sh=.05;R='thumb';A.vk=1.4;out=Math.min(26,A.out+dt*(2+3*b));break}
 // rod down and winding fast, then up, and the fish comes over the rail
 case'bring':{const lift=e((t-1.05)/.75),inn=e((t-1.55)/.7);T.a=lerp(.04,1.22,lift);T.le=lerp(.24,-.05,lift);T.th=lerp(1.2,-1.05,inn);T.by=lerp(1.17,.98,lift)-.18*inn;T.pl=lerp(.42,.30+.25*clamp((A.w||4)/14,0,1),lift);T.pz=rl?-Math.max(0,rl[1]-.40)*(1-inn):0;T.hd=lerp(-.55,-.10,lift);T.yw=-.15*(1-inn);T.fw=.12;T.w=.07;cr=t<1.15?11:0;R=t<1.2?'knob':'thumb';L=inn>.45?'catch':'under';A.vk=1.5;A.lift=lift;A.inn=inn;out=1.1;break}
 // look at that
 case'hold':T.a=1.16;T.th=-1.05;T.by=.80;T.yw=-.16;T.pl=.07;T.le=-.03;T.hd=-.16;T.hy=.24;T.tw=.10;R='thumb';L='catch';T.ry=.30*e(t/1)*(1-e((t-2.5)/.7))*(A.mv<0?-1:1);A.lift=A.inn=1;out=0;break;
 case'sack':{const c=e(t/.95);T.a=1.14;T.th=-1.05;T.by=.80;T.yw=-.16;T.le=.22*c;T.dp=.02+.09*c;T.sw=.20*c;T.hd=-.42;T.hy=.55*c;T.tw=.18*c;R='thumb';L='sack';A.lift=A.inn=1;out=0;break}
 case'lost':{const c=Math.exp(-t*3.2);T.a=1.05-.55*e((t-.5)/1.2);T.le=-.16*c;T.pz=.06*c;T.th=.45;T.by=1.0;T.pl=.03;T.hd=t<.5?.10:-.36;T.hy=t>.7&&t<2.2?.26*Math.sin((t-.7)*7)*Math.exp(-(t-.7)*1.1):0;T.sh=.02-.05*e((t-.6)/.8);cr=t>1?6:0;A.vk=2;out=Math.max(1.5,A.out-dt*4);break}
 case'up':T.a=.36+.7*e((t-1.5)/.9);T.le=.04;T.hd=-.20;cr=t<1.8?10.5:0;out=Math.max(1.2,A.out-dt*4.5);break;
 // the rod under the arm, both hands on the hook
 case'bait':T.th=1.5;T.by=1.13;T.sl=.17;T.a=.86;T.yw=.02;T.pl=.03;T.le=.05;T.hd=-.52;T.hy=.05+.05*n;T.tw=0;L='pinch';R='pinch';out=0;pin=[.02,1.20+.012*Math.sin(A.ph*2.3),-.27];break;
 // back over the shoulder, a breath, and forward from the feet up
 case'wind':{const c=e(t/.62);T.on=0;T.x=lerp(.05,.21,c);T.y=lerp(1.08,1.24,c);T.z=lerp(-.36,-.03,c);T.a=lerp(.5,2.25,c);T.yw=-.16*c;T.pl=.10*Math.sin(Math.min(1,t/.5)*3.1);T.tw=lerp(.04,-.40,c);T.le=lerp(.03,-.12,c);T.hz=.04*c;T.hx=.035*c;T.sw=-.05*c;T.fw=.17;T.w=.07;T.hy=.30*c;T.hd=.06;T.sh=.05;L='butt';R='reel';A.vk=1.5;out=0;break}
 case'cast':{const c=t/.30,f=c<1;T.fw=.20;T.w=.07;T.on=t<.75?0:1;T.th=.9;T.by=1.02;T.x=f?.13:.05;T.y=f?1.28:1.14;T.z=f?-.40:-.42;T.a=f?.70:.42;T.yw=.04;T.pl=f?-.05:.05;T.tw=f?.34:.20;T.le=f?.22:.13;T.hz=-.05;T.hd=.06;T.hy=-.12;T.sh=.05;L=t<.75?'butt':'under';R=t<.8?'reel':'thumb';A.vk=f?4.2:1.5;A.far=1;out=A.t<.16?1.5:Math.min(19,A.out+dt*34);break}
 // thumb on the spool while it goes down
 case'drop':T.a=.24+.02*n;T.pl=.03;T.le=.06;T.hd=-.30;T.hy=.04*n;R='thumb';out=A.short?A.out:lerp(A.out,3.2+A.sty*1.2,1-Math.exp(-dt*2));break;
 // a gun at the shoulder, pointed over the rail
 case'gun':T.on=0;T.x=.10;T.y=1.30;T.z=-.30;T.a=.04+.015*n;T.yw=.02*n2;T.pl=0;T.le=.05;T.tw=-.12;T.w=.07;T.fw=.14;T.hd=.02;T.hy=.06;T.ls=.24;R='reel';out=0;break;
 // beside the gaff: the rod low and steady, the fish led to the hook
 case'lead':T.a=A.a1??.5;T.pl=A.pl1??.8;T.le=.10-.16*(A.pl1??.8);T.dp=.06;T.th=.15;T.by=.965;T.ls=.30;T.fw=.15;T.w=.09;T.hd=-.34;T.hy=A.hy1||0;if(A.up1){T.le=-.04;T.dp=.03;T.hd=-.16;R='thumb'}else{R='knob';cr=1.4*(1+Math.sin(A.ph*1.3))}A.vk=1.4;break}
 // a friend's eyes go where his player looks, whatever the line does
 if(A.look)T.hy-=A.look*.8;
 // on the way to another place the rod is carried upright
 if(A.wk>.01&&!A.fish&&!/gun|lead/.test(A.act)){const w=A.wk;T.on=lerp(T.on,1,w);T.a=lerp(T.a,/pump|run|set/.test(A.act)?1.0:1.18,w);T.th=lerp(T.th,.7,w);T.by=lerp(T.by,1.0,w);T.yw*=1-w;T.hy*=1-w;T.tw*=1-w;T.pz*=1-w;T.px*=1-w;T.w=lerp(T.w,.0,w);T.fw*=1-w;T.le=lerp(T.le,.07,w);if(!/pump|run/.test(A.act))out=0}
 A.pin=pin;A.out=out;return[L,R,cr]}
// ── the hands ── every entry gives wrist, elbow, fingers, palm, curl and thumb in the body's own space
const _anh0=V3(),_anh1=V3(),_anh2=V3(),_anh3=V3();
function anGrip(r,s,g,p,o={}){const S=r.p[r.i(s+' UpperArm')],k=s==='L'?-1:1,d=g.clone().sub(S);if(o.d)d.lerp(o.d,.6);d.addScaledVector(p,-d.dot(p));if(d.lengthSq()<1e-4)d.set(0,0,-1);d.normalize();const n=s==='R'?V3().crossVectors(p,d):V3().crossVectors(d,p);n.normalize();const w=g.clone().addScaledVector(d,-.080).addScaledVector(n,-.034);return[[w.x,w.y,w.z],o.pole||[k*.8,-.8,.4],[d.x,d.y,d.z],[n.x,n.y,n.z],o.c||[1.08,1.14,1.18,1.22],o.th??.8]}
function anHand(u,A,r,s,kind,U){const k=s==='L'?-1:1,t=A.ph,K=U.K,at=(v,w=0)=>_anh0.copy(U.b).addScaledVector(U.u,v/K).addScaledVector(U.n,w/K).clone(),yw=v=>v.applyAxisAngle(UP,A.p.yw),pa=U.a;
 switch(kind){
 // the palm under the rod, fingers round it. A rod that stands up is held like a pole
 case'under':{/* as far up the grip as the arm goes */const S=r.p[r.i('L UpperArm')];let ls=A.p.ls;while(ls>.11&&at(ls).distanceTo(S)>r.al)ls-=.02;const g=at(ls),st=smooth3(.95,1.32,Math.abs(pa)),d=yw(V3(1,.05,-.32)).addScaledVector(U.u,.12).normalize(),n=yw(V3(.10,Math.cos(pa),Math.sin(pa))),w=g.clone().addScaledVector(d,-.088).addScaledVector(n,-.034),a=[[w.x,w.y,w.z],r.mv?[-.5,-1,.2]:[-.75,-.8,.45],[d.x,d.y,d.z],[n.x,n.y,n.z],[1.0,1.1,1.15,1.2],.95];return st>0?aMix(a,anGrip(r,s,g,U.u),st,k):a}
 // the fingers go round with the handle
 case'knob':{const g=at(.09,.052).add(yw(V3(.078/K,0,0))).addScaledVector(U.u,.062/K*Math.cos(A.cr)).addScaledVector(U.n,.062/K*Math.sin(A.cr)),w=g.add(yw(V3(.018,.004,.080)));const d=yw(V3(-.35,-.15,-1)),n=yw(V3(-1,-.15,.3));return[[w.x,w.y,w.z],r.mv?[.48,-1,.32]:[.75,-.8,.45],[d.x,d.y,d.z],[n.x,n.y,n.z],[.9,1,1.05,1.1],.65]}
 case'thumb':{const g=at(.045,.055),d=U.u.clone().addScaledVector(U.n,-.35).normalize(),n=U.n.clone().multiplyScalar(-1).addScaledVector(U.u,-.35).normalize(),w=g.addScaledVector(d,-.062).addScaledVector(n,-.040);return[[w.x,w.y,w.z],[k*.85,-.75,.35],[d.x,d.y,d.z],[n.x,n.y,n.z],[.75,.95,1.05,1.1],.45]}
 case'reel':return anGrip(r,s,at(.02),U.u,{pole:[k*.9,-.35,.25]});
 case'butt':return anGrip(r,s,at(-.21),U.u,{pole:[k*.9,-.7,.1]});
 case'hip':case'rest':case'clasp':return AHS[kind](r,k,A.p.hx,t,A.s,k);
 case'cap':{const i=r.i('Head'),q=V3(k*.035,.105,-.155).applyQuaternion(r.w[i]).add(r.p[i]);return[[q.x+k*.055,q.y-.055+.010*Math.sin(t*7),q.z+.035],[k*.9,-.5,.1],[-k*.62,.55,-.45],[-k*.30,-.55,.75],[.5,.62,.75,.85],.5]}
 case'wipe':{const i=r.i('Head'),x=Math.sin(clamp((A.t-.45)/.75,0,1)*Math.PI*1.0-1.57),q=V3(k*.02+x*.05,.055,-.125).applyQuaternion(r.w[i]).add(r.p[i]);return[[q.x+k*.095,q.y-.035,q.z+.015],[k*1,-.25,.1],[-k*1,.25,-.10],[0,-.15,1],[.35,.4,.45,.5],.3]}
 case'rail':{const L=u.rl||[1.05,.4];return[[A.p.px*0+k*.22,L[0]/K+.055,-(L[1]+A.p.pz)/K+.10],[k*.9,-.35,.5],[-k*.55,-.10,-1],[0,-1,-.1],[.3,.35,.4,.45],.3]}
 // thumb and finger on the hook, the other hand on the bait
 case'pinch':{const P=A.pin||[0,1.2,-.27],j=k>0?Math.sin(t*5.1)*.012:0;return[[P[0]+k*(.058+.010*Math.sin(t*1.9+k))+j,P[1]-.075+j,P[2]+.050],[k*.85,-.8,.35],[-k*.55,.72,-.45],[-k*.70,.20,.55],[.75,.95,1.1,1.2],.75]}
 // the leader right above the mouth
 case'catch':{const sw=.02*Math.sin(t*2.4);return[[-.155+sw,1.36,-.33],[-.85,-.75,.25],[.55,.35,-.75],[.70,-.10,.45],[1.1,1.2,1.25,1.3],.8]}
 case'sack':{const c=smooth3(0,1,A.t/.9),b=1-smooth3(0,1,(A.t-1.05)/.45);return[[lerp(-.155,-.40,c*b),lerp(1.36,.80,c*b),lerp(-.33,-.02,c*b)],[-.9,-.5,.3],[lerp(.55,-.1,c),lerp(.35,-.9,c),-.35],[.75,-.1,.35],A.t>1?[.35,.35,.35,.35]:[1.1,1.15,1.2,1.2],.6]}}
 return AHS.rest(r,k,A.p.hx,t,A.s,k)}
// ── putting it on the figure ──
// how deep and how wide this person is at the waist, from the clothes they wear
function anWaist(g,u){let f=.10,w=.13;g.children[0].traverse(q=>{if(!q.isSkinnedMesh)return;const P=q.geometry.attributes.position;for(let i=0;i<P.count;i+=2){const y=P.getY(i);if(y<.95||y>1.22)continue;const x=Math.abs(P.getX(i));if(x<.09)f=Math.max(f,-P.getZ(i));if(x<.225)w=Math.max(w,x)}});u.bf=Math.min(f,.26);u.bw=Math.min(w,.21)}
const _as=V3(),_asq=new THREE.Quaternion(),_asp=V3();
function anSeat(u,A,r,K){if(!u.bf)anWaist(A.g,u);const p=A.p,i=r.i('Spine1'),C=r.p[i],Q=r.w[i],y0=r.J[i].y,rl=A.rl0;
 _as.set(-Math.sin(p.th)*(u.bw+.04),p.by-y0,-Math.cos(p.th)*(u.bf+.02)).applyQuaternion(Q).add(C);
 let a=p.a;if(rl){const run=rl[1]/K+p.pz/K+_as.z;if(run>.1){const m=Math.atan((rl[0]/K+.045-_as.y)/run)*p.on;if(a<m+.06){const d=clamp((m+.06-a)/.12,0,1);a=Math.max(a,m)+.06*d*d*(a>m?1:1)}}}p.aa=a;
 _au.set(0,Math.sin(a),-Math.cos(a)).applyAxisAngle(UP,p.yw);_an.set(0,Math.cos(a),Math.sin(a)).applyAxisAngle(UP,p.yw);
 _ab.set(p.x,p.y,p.z).lerp(_as.addScaledVector(_au,(.31-p.sl)/K),clamp(p.on,0,1));
 _asq.copy(Q).invert();let push=0;for(const v of [-.31,-.20,-.09,.02,.12]){_asp.copy(_ab).addScaledVector(_au,v/K).sub(C).applyQuaternion(_asq);const y=_asp.y+y0,x=Math.abs(_asp.x)/(u.bw+.02);if(y<.80||y>1.46||x>=1)continue;const lim=-(u.bf+.012)*Math.sqrt(1-x*x);if(_asp.z>lim&&_asp.z<u.bf)push=Math.max(push,_asp.z-lim)}
 _ab.z-=push;A.push=push;(A.seat||(A.seat=V3())).copy(_ab);return{b:_ab,u:_au,n:_an,K,a}}
function anRod(u,A,K){const p=A.p,ri=u.ri,P=u.blank.geometry.attributes.position,LEN=2.15,yw=p.yw+p.ry;ri.position.copy(A.seat).multiplyScalar(K).applyAxisAngle(UP,p.ry);ri.position.x+=p.px;ri.position.z+=p.pz;ri.rotation.y=yw;let y=0,z=0,a=p.aa,gi=0;const pl=p.pl;u.kit.position.set(0,0,0);u.kit.rotation.x=a-Math.PI/2;for(let i=0;i<u.N;i++){const f=i/(u.N-1),r=lerp(.0125,.0022,f**.8),ca=Math.cos(a),sa=Math.sin(a);for(let j=0;j<u.SD;j++){const q=j/u.SD*6.283,c=Math.cos(q)*r,s=Math.sin(q)*r;P.setXYZ(i*u.SD+j,c,y+s*ca,z+s*sa)}
  if(i>3&&(i%2===1||i===u.N-1)&&gi<6){const s=lerp(.017,.0055,f);_gq.setFromAxisAngle(_gv.set(1,0,0),a);u.gd.setMatrixAt(gi++,_gm.compose(_gv.set(0,y+s*ca,z+s*sa),_gq,_gs.set(s,s,s)))}if(i===u.N-1)break;const s=LEN/(u.N-1);a=p.aa-pl*2.1*((i+.5)/(u.N-1))**2;y+=Math.sin(a)*s;z-=Math.cos(a)*s}
 u.gd.count=gi;u.gd.instanceMatrix.needsUpdate=true;P.needsUpdate=true;u.blank.geometry.computeVertexNormals();(u.tip||(u.tip=V3())).set(0,y,z).applyAxisAngle(UP,yw).add(ri.position)}
const _au=V3(),_an=V3(),_ab=V3(),_aq=new THREE.Quaternion();
function anPose(g,dt){const u=g.userData,A=u.an,r=u.rig,b=g.children[0],K=b.scale.x,p=A.p,v=A.v,fr=1-(u.fr?.f||0);A.g=g;const D=Math.min(dt,.25);A.ph+=D;A.t+=D;
 const [L,R,cr]=anGoal(u,A,D),T=_aT;A.rl0=anRail(g);
 // the deck tilts, people do not
 const up=_au.set(0,1,0).applyQuaternion(g.getWorldQuaternion(_aq).invert()),c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),rx=up.x,rz=up.z;T.sw-=rx*.75;T.le-=rz*.75;T.hx+=rx*.25;
 for(let q=D;q>1e-5;q-=.02){const h=Math.min(q,.02);for(const k of ANK){if(!(Math.abs(p[k])<99)){p[k]=AN0[k];v[k]=0}if(!(Math.abs(T[k])<99))T[k]=AN0[k];const w=ANW[k]*A.vk;v[k]+=(w*w*(T[k]-p[k])-1.85*w*v[k])*h;p[k]+=v[k]*h}}
 A.cv=lerp(A.cv,cr,1-Math.exp(-D*10));A.cr+=A.cv*D;/* a hand that is called away half way goes on from where it is */if(L!==A.L){A.LS=A.lu<1||/sack|cap|wipe/.test(A.L)?A.LL:null;A.L0=A.L;A.L=L;A.lu=0}if(R!==A.R){A.RS=A.ru<1||/sack|cap|wipe/.test(A.R)?A.RL:null;A.R0=A.R;A.R=R;A.ru=0}const hs=k=>D/((/cap|wipe|hip|rest|pinch|sack/.test(k)?.46:.30)/Math.min(2.2,A.vk));A.lu=Math.min(1,A.lu+hs(A.L));A.ru=Math.min(1,A.ru+hs(A.R));
 if(fr<1){p.px*=fr;p.pz*=fr;p.ry*=fr;p.yw*=fr}
 b.position.set(p.px,0,p.pz);b.rotation.y=p.ry;
 // the head follows its own mind, and what is worth seeing
 r.eye=A.eye||null;r.eyg=g;const lk=/bait|sack|hold|bring|drop|up|turns|lead|gun/.test(A.act)?0:/pump|run|set|wind|cast/.test(A.act)?.25:1,q=lk?aLook(r,A.ph+A.s,p.hd,.5):null,hy=q?lerp(p.hy,q.y+p.hy*.5,lk):p.hy,hd=q?lerp(p.hd,q.p,lk):p.hd;
 const sq={lean:p.le,hx:p.hx,hz:p.hz,dip:p.dp,py:p.hx*1.1,pr:p.hx*1.5,sw:p.sw,tw:p.tw+hy*.12,sh:p.sh+.012*Math.sin(A.ph*1.5+A.s),br:.012*Math.sin(A.ph*1.5+A.s),hy:hy*.85,hd,step:0,wide:p.w,bk:1};mvStance(r,{...sq,br:0,legs:0,head:.8},A.ph)||stance(r,sq);
 const X=g.position.x+p.px*c+p.pz*s,Z=g.position.z-p.px*s+p.pz*c,H=g.rotation.y+p.ry;feetStep(A.F,r,X,Z,H,K,D,{w:p.w,fw:p.fw,thr:A.act==='set'||A.act==='cast'?.05:.075,T:.42,fast:Math.hypot(A.gx-X||0,A.gz-Z||0)>.02});A.gx=X;A.gz=Z;feetPut(A.F,r,X,Z,H,K);
 // the butt sits on the waist and moves with it; nothing of the rod goes through the body, and it clears the rail
 const U=anSeat(u,A,r,K);anRod(u,A,K);
 const one=(S,k0,k1,q,sn)=>{const z=anHand(u,A,r,S,k1,U);if(q>=1||!k0)return z;const e=smooth3(0,1,q),y=aMix(sn||anHand(u,A,r,S,k0,U),z,e,S==='L'?-1:1);y[0]=[...y[0]];const o=Math.sin(Math.PI*e)*.035;y[0][0]+=(S==='L'?-1:1)*o;y[0][2]-=o*.4;return y};
 const HL=A.LL=one('L',A.L0,A.L,A.lu,A.LS),HR=A.RL=one('R',A.R0,A.R,A.ru,A.RS);for(const [S,h] of [['L',HL],['R',HR]]){const kk=S==='L'?-1:1,sh=r.p[r.i(S+' UpperArm')],cx=smooth3(.10,.36,(sh.x-h[0][0])*kk);if(cx>0){const q=h[1];h[1]=[lerp(q[0],kk*1,cx),lerp(q[1],-.55,cx),lerp(q[2],-.75,cx)]}r.reach(S+' UpperArm',S+' Forearm',S+' Hand',V3(...h[0]),V3(...h[1]));r.hand(S,V3(...h[2]),V3(...h[3]),h[4],h[5])}r.done();
 u.kit.userData.h.rotation.x=A.cr;if(u.face)u.face.userData.f=/pump|run|set/.test(A.act)?[0,0,.10+.25*A.big,.9]:/hold|bring/.test(A.act)&&A.inn>.5?[.8,0,.1,.3]:null;
 anLine(g,u,A,K,D);u.pull=p.pl;u.pitch=p.aa}
// ── the line, and what hangs on it ──
const _aE=V3(),_aW=V3(),_anTip=V3();
// tip: the line runs straight from it to the water, and all of that has to be outside the boat, not only where it goes in: a fish that ran aft drew it across the corner of the stern
function anSea(g,az,r,D,tip){const h=g.rotation.y,E=_aE;if(g.parent!==boatG)return E.set(Math.sin(az)*r,D,-Math.cos(az)*r);let x,z;const T=tip&&_anTip.copy(tip).applyAxisAngle(UP,h).add(g.position),cut=()=>{if(T)for(const t of [.62,.74,.86])if(inHull(lerp(T.x,x,t),lerp(T.z,z,t),.02))return true;return false};for(let i=0;i<40;i++,r+=.2){const a=az-h;x=g.position.x+Math.sin(a)*r;z=g.position.z-Math.cos(a)*r;if(!inHull(x,z,.32)&&!cut())break}
 boatG.localToWorld(_aW.set(x,0,z));_aW.y=waveAt(_aW.x,_aW.z,G.t);boatG.worldToLocal(_aW);return E.copy(_aW).sub(g.position).applyAxisAngle(UP,-h)}
function anLine(g,u,A,K,dt){const l=u.ln.geometry.attributes.position,D=-g.position.y+.02,tip=u.tip;l.setXYZ(0,tip.x,tip.y,tip.z);A.r=lerp(A.r,Math.max(.4,A.out),1-Math.exp(-dt*(A.act==='cast'?14:5)));const az=u.az*(A.act==='run'||A.act==='pump'?0:1)+(A.p.yw+A.p.ry)*1.2,wet=!/ready|hold|sack|bait|wind|gun/.test(A.act)&&!(A.act==='cast'&&A.t<.16),hand=()=>{const i=u.rig.i('L Hand');return _anh3.copy(u.rig.p[i]).multiplyScalar(K).applyAxisAngle(UP,A.p.ry).add(_anh2.set(A.p.px,0,A.p.pz))};
 if(A.act==='bring'||A.fish){const lift=A.lift||0,inn=A.inn||0,x=Math.sin(az)*1.1,z=-Math.cos(az)*1.1-tip.z*0;if(A.act==='bring'&&!A.fish&&A.t>.35)anFish(g,u,A,K);const f=A.fish;
  // from the water to under the tip, then to the hand
  const top=_anh0.set(lerp(x,tip.x,lift),lerp(D-.05,tip.y-1.15,lift),lerp(z-.25,tip.z,lift));let u2=A.act==='bring'?smooth3(.35,1,inn):1;const h=hand();h.y-=.06;h.z-=.03;top.lerp(h,u2);const rl=A.rl0;if(f&&rl){const q=1-Math.abs(-top.z-rl[1])/.42;if(q>0)top.y=Math.max(top.y,lerp(top.y,rl[0]+.05+f.scale.x,smooth3(0,.75,q)*lift))}if(f){const N=f.userData,len=f.scale.x;
    if(A.act==='sack'&&A.t>.98){f.position.y-=dt*3.2;if(A.t>1.25)anFishOff(A)}
    else{N.vx=(N.vx||0)+(-(N.sx||0)*46-(N.vx||0)*2.2+(top.x-(N.ox??top.x))/Math.max(dt,.004)*.9)*dt;N.vz=(N.vz||0)+(-(N.sz||0)*46-(N.vz||0)*2.2+(top.z-(N.oz??top.z))/Math.max(dt,.004)*.9)*dt;N.sx=clamp((N.sx||0)+N.vx*dt,-.7,.7);N.sz=clamp((N.sz||0)+N.vz*dt,-.7,.7);N.ox=top.x;N.oz=top.z;const hang=Math.max(lift,.12);
     _anh1.set(-N.sx*.8,lerp(.25,1,hang),-N.sz*.8-lerp(.9,0,hang)).normalize();_anh2.set(0,0,-1).applyAxisAngle(UP,.9+A.p.ry);fishTurn(f.quaternion,_anh1,_anh2);const o=N.own,fl=N.fl=(N.fl||0)*Math.exp(-dt*1.6)+(Math.random()<dt*(A.act==='bring'?2.2:.55)?1:0);o.uPh.value+=dt*18;o.uAm.value=.02+.06*Math.min(1,fl);o.uBd.value=Math.sin(A.ph*21)*.75*Math.min(1,fl);f.position.copy(fishAt(_anh2,len,0,0,o.uBd.value).applyQuaternion(f.quaternion)).negate().add(top)}
   if(A.fish)l.setXYZ(1,top.x,top.y,top.z);else l.setXYZ(1,tip.x,tip.y-.4,tip.z)}else l.setXYZ(1,top.x,top.y,top.z)}
 else if(A.act==='bait'){const h=A.pin;l.setXYZ(1,h[0]*K,h[1]*K,h[2]*K)}
 else if(wet){const E=anSea(g,az,A.r,D,tip),D0=E.y,y=A.act==='cast'?lerp(tip.y,D0,clamp((A.t-.16)/.75,0,1)**2)+Math.sin(Math.PI*clamp((A.t-.16)/.75,0,1))*1.4:D0;l.setXYZ(1,E.x,y,E.z)}
 else l.setXYZ(1,tip.x,tip.y-.5,tip.z+.02*Math.sin(A.ph*2));l.needsUpdate=true}
function anFish(g,u,A,K){if(!A.k||!PPL.ok)return;try{const f=swimClone(A.k),len=inches(A.k,A.w)*.0254;f.scale.setScalar(len);f.traverse(o=>{o.userData={...o.userData,keep:1};if(o.isMesh)o.castShadow=true});f.visible=true;g.add(f);A.fish=f;const m=g.parent;if(m){_anh0.set(Math.sin(u.az)*1.1,0,-1.4).applyAxisAngle(UP,g.rotation.y).add(g.position);_anh0.y=0;m.localToWorld(_anh0);if(_anh0.distanceTo(cam.position)<16)splashAt(_anh0,12,.6)}}catch(e){A.k=null}}
function anFishOff(A){const f=A.fish;if(!f)return;A.fish=null;f.removeFromParent();f.traverse(o=>{if(o.isMesh)o.material?.dispose?.()})}
// the sack by their feet
let sackG=null;function anSack(g){if(!sackG){const p=[[0,0],[.15,.0],[.19,.06],[.20,.22],[.185,.40],[.165,.50],[.175,.56],[.15,.55],[.14,.48],[.15,.3],[.15,.12],[0,.10]].map(q=>new THREE.Vector2(...q)),q=new THREE.LatheGeometry(p,18),P=q.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),k=1+.06*Math.sin(a*3+P.getY(i)*9)+.04*Math.sin(a*7);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k*.82)}q.computeVertexNormals();q.userData.keep=1;const m=std('#a58a5e',{roughness:.96});m.side=THREE.DoubleSide;m.userData.keep=1;sackG=new THREE.Mesh(q,m)}const s=sackG.clone();s.userData.keep=1;s.castShadow=s.receiveShadow=true;s.position.set(-.44,0,.02);s.rotation.y=g.userData.an.s;g.add(s);return s}
// ── who is in the picture ── close by every frame, further off every second or third; behind you not at all
const _aw=V3(),_af=V3();
function anSee(g,dt){const u=g.userData,c=LAN.on&&LAN.cam||(typeof MG!=='undefined'&&MG.on&&MG.cam)||cam;g.getWorldPosition(_aw);_aw.y+=1;_aw.sub(c.position);const d=_aw.length();c.getWorldDirection(_af);const on=d<2.6||_aw.dot(_af)>d*.30;u.dt=(u.dt||0)+dt;u.fn=(u.fn||0)+1;if(!on&&u.fn%12)return 0;if(d>13?u.fn%3:d>7?u.fn%2:0)return 0;const t=u.dt;u.dt=0;return t}
{const pm=poseMate;poseMate=(g,dt,t)=>{const u=g.userData,A=u.an;if(!A||!PPL.ok)return pm(g,dt,t);A.g=g;const m=u.do||(u.do={st:'sink'});anNext(u,A,m);const q=dt?anSee(g,dt):.001;if(q)anPose(g,q)}}
// ── the regulars ──
{const bc=buildCrew;buildCrew=(...a)=>{for(const c of W3.crew||[])if(c.g.userData.an)anFishOff(c.g.userData.an);const r=bc(...a);for(const c of W3.crew||[]){if(c.hand||c.pal)continue;anOn(c.g,(c.j||0)*13.7+3);const u=c.g.userData;if(!u.an)continue;u.an.far=Math.abs(c.g.position.z)>8.4&&G.boat==='party'?1:0;u.do={st:'sink'};anSack(c.g)}return r};
 const sc=stepCrew;stepCrew=dt=>{/* nothing bites while the hook is in the hand */for(const c of W3.crew||[])if(c.m==='sink'&&c.t<.5&&/hold|sack|bait|wind|cast|up|lost/.test(c.g?.userData.an?.act))c.t=.5+Math.random();sc(dt);for(const c of W3.crew||[]){const u=c.g?.userData;/* whoever came along with you fishes the same way */if(c.pal&&u?.rig&&!u.an&&PPL.ok){anOn(c.g,u.seed??23);u.do={st:'sink',me:1}}const A=u?.an;if(!A)continue;const m=u.do;if(c.m!==m.st){m.st=c.m;if(c.m==='fight'){const k=m.k=c.pal?c.fk:c.k;m.w=c.pal?c.fw:c.w;m.win=c.win;if(k&&!SP[k]?.protect)(window.requestIdleCallback||setTimeout)(()=>{try{fish3d(k)}catch{}})}}m.left=c.t;/* you, walking about, are worth a look and a nod */A.eye=FRE.on?cam:null}}}
// ── friends ── the same performance, told by what their game says: 0 waiting, 1 winding up, 2 line down, 3 a fish
const ANMD=['idle','wind','sink','fight','idle'];
// where a friend stands: the places in B.st are where your eyes are, in the middle of the boat. Seen from outside people stand at the rail in front of them. [x, z, height over the deck], measured with freFloor; a test keeps them on the floor
const MRL={skiff:[[0,-1.70,.20],[.78,.92,0],[0,2.70,0],[-.78,.92,0]],
 party:[[0,-10.35,0],[1.47,-9.0,0],[2.44,-6.30,0],[2.80,-2.34,0],[2.80,.6,0],[2.80,3.5,0],[2.76,6.24,0],[2.50,10.50,0],[0,11.08,0],[-2.50,10.50,0],[-2.80,5.95,0],[-2.80,3.3,0],[-2.80,.6,0],[-2.44,-6.30,0],[-1.47,-9.0,0]],
 barge:[[0,-2.95,0],[.90,-1.5,0],[.90,1.5,0],[0,2.95,0],[-.90,1.5,0],[-.90,-1.5,0]],
 cabin:[[0,-3.45,.90],[.74,2.3,0],[0,2.80,0],[-.74,2.3,0]],
 express:[[0,-5.45,1.10],[1.22,2.95,0],[1.14,3.86,0],[0,3.95,0],[-1.14,3.86,0],[-1.22,2.95,0]],
 sport:[[0,-5.62,.50],[.70,-2.90,0],[.92,2.45,0],[.90,3.78,0],[0,4.05,0],[-.90,3.78,0],[-.92,2.45,0],[-.70,-2.90,0]],
 yacht:[[0,-7.50,1.70],[1.66,3.75,0],[1.64,5.12,0],[.95,5.26,0],[0,5.26,0],[-1.64,5.12,0],[-1.66,3.75,0]],
 hardtop:[[-.28,-2.62,.38],[.72,1.95,0],[.22,2.08,0],[-.72,1.60,0]],pilot:[[0,-2.95,1.0],[.72,1.85,0],[.22,1.98,0],[-.72,1.50,0]],
 longhaul:[[0,-5.0,1.12],[1.10,2.35,0],[.70,2.85,0],[0,2.80,0],[-.70,2.85,0],[-.80,2.35,0]]};
const mateAt=(i,k=G.boat,show)=>{const s=BOATS[k].st[i],q=MRL[k]?.[i];/* with a fish to show he takes a step back from the rail */const b=show?.42:0;return q?{x:q[0]-Math.sin(s.h)*b,z:q[1]+Math.cos(s.h)*b,y:q[2],h:s.h}:s};
// and turns to you with it
function mateShow(m,s){const px=FRE.on?FRE.x:G.cx,pz2=FRE.on?FRE.z:G.cz;return Math.hypot(px-s.x,pz2-s.z)>.5?nrm(Math.atan2(px-m.g.position.x,-(pz2-m.g.position.z))-s.h):0}
// which way he faces. With a line out he faces it, and his eyes go where he looks; the rod always ends over the water, never along the deck
function mateTurn(m,s,q){const y=num(q.y,-1.5,1.5),a=num(q.a,-2,2),wet=m.md===2||m.md===3;let b=m.gn?y:wet?clamp(a,-1.25,1.25):clamp(y*.6,-.8,.8);if(!m.gn)for(let i=0;i<12&&Math.abs(b)>.02;i++){const x=s.x+Math.sin(s.h+b)*1.2,z=s.z-Math.cos(s.h+b)*1.2;if(!inHull(x,z,.12))break;b*=.8}m.look=clamp(y-b,-1.1,1.1);return b}
function anMate(m){const u=m.g.userData;if(!u.rig||!PPL.ok)return;if(!u.an){anOn(m.g,m.c*17+5);u.do={st:'idle',me:1};u.an.act='ready'}const d=u.do;d.st=m.gn?'gun':ANMD[m.md]||'idle';if(d.st==='fight'&&u.an.st!=='fight')d.w=4+Math.random()*10;u.an.eye=FRE.on?cam:null;u.an.look=m.look||0;u.an.wk=lerp(u.an.wk||0,m.way?.length&&m.wv>.3?1:0,.12)}
// from one place at the rail to the next on foot, round the house where there is one
function anMove(m,s,i,dt){const p=m.g.position,B=BOATS[G.boat];if(m.fresh||m.si===undefined){m.si=i;m.way=null;p.x=s.x;p.z=s.z;return 0}
 if(m.si!==i){m.way=wayOf(B,m.si,i,[p.x,p.z,s.y||0]).slice(1);if(m.way.length)m.way[m.way.length-1]=[s.x,s.z];m.si=i;m.wv=0}
 if(!m.way?.length&&Math.hypot(s.x-p.x,s.z-p.z)>.6){m.way=[[s.x,s.z]];m.wv=0}if(!m.way?.length){const k=1-Math.exp(-dt*3);p.x=lerp(p.x,s.x,k);p.z=lerp(p.z,s.z,k);return 0}
 let L=0,a=[p.x,p.z];for(const q of m.way){L+=Math.hypot(q[0]-a[0],q[1]-a[1]);a=q}m.wv=Math.min((m.wv||0)+dt*2.4,Math.sqrt(3.2*L)+.05,L>5?2.6:1.35);let go=m.wv*dt;while(go>0&&m.way.length){const q=m.way[0],dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz);if(d<=go){p.x=q[0];p.z=q[1];go-=d;m.way.shift()}else{p.x+=dx/d*go;p.z+=dz/d*go;go=0}}return m.wv}
// ── the deckhand ── walks the deck, stands next to whoever has a fish on, and is glad about it
const DHP=[[1.35,5.2],[1.6,5.8],[1.6,7.2],[1.95,8],[2.15,8.6],[2.1,9.2],[1.7,10.1]];
const dhX=z=>{let i=1;while(i<DHP.length-1&&z>DHP[i][1])i++;const [a,b]=[DHP[i-1],DHP[i]];return lerp(a[0],b[0],clamp((z-a[1])/(b[1]-a[1]),0,1))};
function dhWay(x0,z0,x1,z1){const P=[],s0=Math.abs(x0)<.95?0:Math.sign(x0),s1=Math.abs(x1)<.95?0:Math.sign(x1),run=(s,a,b)=>{const q=DHP.filter(v=>v[1]>Math.min(a,b)+.15&&v[1]<Math.max(a,b)-.15).map(v=>[v[0]*s,v[1]]);if(b<a)q.reverse();P.push(...q)};
 /* from the middle of one cross way to the middle of the other: the bait tanks are between them, so round by the side */if(!s0&&!s1){const a=z0>8.8?10.2:7.25,b=z1>8.8?10.2:7.25,q=x0+x1<0?-1:1;if(a!==b){P.push([q*dhX(a),a]);run(q,a,b);P.push([q*dhX(b),b])}}else if(s0&&s0===s1)run(s0,z0,z1);else{const zc=!s0?z0>8.8?10.2:7.25:!s1?z1>8.8?10.2:7.25:Math.abs(z0-7.25)+Math.abs(z1-7.25)<Math.abs(z0-10.2)+Math.abs(z1-10.2)?7.25:10.2;if(s0){run(s0,z0,zc);P.push([s0*dhX(zc),zc])}if(s1){P.push([s1*dhX(zc),zc]);run(s1,zc,z1)}}P.push([x1,z1]);return P}
function dhPose(c){const H=c.h;return(r,t)=>{if(!H.see)return;const w=!c.away||r.wa>.02,k=w?'w':'s';if(H.k&&H.k!==k){H.q=r.b.map(b=>b.quaternion.clone());H.p=r.root.position.clone();H.u=0}H.k=k;r.eye=H.eye||null;r.eyg=c.g;if(w)bodyStroll(r,t);else aStand(r,t);if(H.q){H.u+=H.dt/.45;const u=smooth3(0,1,H.u);if(u>=1)H.q=null;else{r.b.forEach((b,i)=>b.quaternion.copy(_aq.copy(H.q[i]).slerp(b.quaternion,u)));r.root.position.lerpVectors(H.p,_aw.copy(r.root.position),u)}}}}
function dhGo(c,x,z,end){const p=c.g.position;if(Math.hypot(x-p.x,z-p.z)<.25&&Math.abs(nrm(end-c.g.rotation.y))<.35)return;const W=dhWay(p.x,p.z,x,z),r=c.g.userData.rig;c.away=0;r.ft=null;c.wk={n:0,v:0,w:0,a:0,f:null,sw:null,last:'R',to:W.shift(),via:W,end}}
function handStep(c,dt){const g=c.g,r=g.userData.rig;if(!r||!PPL.ok||G.boat!=='party'){g.rotation.y=Math.PI+Math.sin(G.t*.3)*.9;return}
 const H=c.h||(c.h={n:6,lv:{t:{k:0,h:0},v:0,g}});if(!c.wp){r.sd??=7.7;c.away=1;c.wp=dhPose(c);g.rotation.y=Math.PI}
 // who needs a hand: you first, then a regular
 const B=BOATS.party,s=B.st[G.st|0],me=G.mode==='fight'&&s.z>3.4&&s.z<10.6&&Math.abs(s.x)>1.5&&{x:s.x,z:s.z,me:1},f=me||(W3.crew||[]).filter(q=>!q.hand&&q.m==='fight'&&q.g.position.z>3&&q.g.position.z<10&&q.t>2.5).map(q=>({x:q.g.position.x,z:q.g.position.z,c:q}))[0]||null,id=f?f.me?'me':f.c.n:'';
 if(id!==H.id){const was=H.id;H.id=id;if(f){const sd=Math.sign(f.x),z=clamp(f.z+(f.z<6?.95:-.95),5.3,9.3),x=sd*dhX(z);dhGo(c,x,z,Math.atan2(-(sd*3.4-x),-(f.z-z)));H.n=5}else{H.n=4+Math.random()*4;if(was&&c.away&&(was==='me'?/card|land/.test(G.mode):Math.random()<.7))H.lv.gx={k:Math.random()<.5?2:1,t:0}}}
 else if(!f&&(H.n-=dt)<0&&c.away&&!H.lv.gx){H.n=12+Math.random()*18;const q=Math.random(),sd=Math.random()<.5?-1:1;if(q<.25)dhGo(c,0,7.3,Math.PI+(Math.random()-.5)*2);else if(q<.42)dhGo(c,(Math.random()-.5)*1.4,10.3,Math.PI);else{const z=5.4+Math.random()*3.8,x=sd*dhX(z);dhGo(c,x,z,-sd*Math.PI/2+(Math.random()-.5)*.9)}}
 // nobody walks through you
 const px=FRE.on?FRE.x:G.cx,pz2=FRE.on?FRE.z:G.cz,p=g.position,W=c.wk;if(W&&!c.away){const hx=W.to[0]-p.x,hz=W.to[1]-p.z;const d=Math.hypot(px-p.x,pz2-p.z);W.hold=d<.75&&(px-p.x)*hx+(pz2-p.z)*hz>.77*d*Math.hypot(hx,hz)?1:0;H.wt=W.hold?(H.wt||0)+dt:0;if(H.wt>3){H.wt=0;W.to=[p.x,p.z];W.via=[]}}
 g.getWorldPosition(_aw);_aw.y+=1;const cm=LAN.on&&LAN.cam||cam;_aw.sub(cm.position);cm.getWorldDirection(_af);H.see=g.visible&&(_aw.length()<2.6||_aw.dot(_af)>_aw.length()*.3);H.dt=dt;H.eye=FRE.on&&!f?cam:null;c.t2=(c.t2||0)+dt;
 if(!c.away){const t0=c.t;c.t=c.t2;gdWalk(c,dt);c.t=t0}else if(H.lv.gx){if(H.see){lvPose(H.lv,dt,0);H.k='g'}else H.lv.gx=null;g.rotation.x=0}else c.wp(r,c.t2)}
