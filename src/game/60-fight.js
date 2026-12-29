// ───────── The fight, in pounds and feet. Kept apart from drawing so it can be tuned on its own ─────────
// q = rig numbers from rigStats(). d = depth, h = distance from the boat, D = bottom depth here, rocks = structure nearby 0..1
const MOOD={steady:.2,run:1,dig:.92,jump:.5,shake:.34,tired:.05,charge:.03,heavy:.5,light:.1};
// how fast line comes back in each state: quick when it swims at you or gives up, slow while it digs or circles away
const GAIN={steady:1,shake:.6,dig:.35,tired:1.9,charge:2.3,heavy:.25,light:1.9,run:.8,jump:.8};
function newFight(k,w,q,h,d,D,rocks){const P=1.5*Math.pow(w,.74)*SP[k].ff,st=SP[k].style;return{k,w,cf:rollCf(),P,q,h,d,D,rocks,st:1,ten:q.drag*.4,snap:0,slack:0,snag:0,toss:0,az:0,av:0,mood:st==='dig'?'dig':'run',mt:st==='dig'?1.7:1.6,style:st,T:(18+31*Math.log(1+w))*clamp(P/q.drag/3,1,2.2)*(q.tire||1),t:0,out:Math.hypot(h,d),peak:0,line:0,over:'',vmax:(st==='run'?20:st==='bull'?11:16)+Math.min(16,w*.05),big:1+Math.min(1.3,w/140),cyc:0,trophy:w>40||w>SP[k].rec*.4,circ:w>24||st==='bull'&&w>8}}
function nextMood(f){let s=f.style;const e=f.st,q=Math.random(),m=f.mood;if(e<.1)return['tired',9];
 // big fish swing in circles: hang on while it goes away, wind when it swings back
 if(m==='heavy')return['light',rnd(1.5,2.2)];if(m==='light'&&f.cyc-->0)return['heavy',rnd(1.5,2.3)];
 // out of a run, some turn and swim straight at the boat
 if((m==='run'||m==='jump')&&f.h>26&&q<.42)return['charge',rnd(1.8,2.8)];
 if(m!=='steady'){if(f.circ&&e<.82&&e>.2&&Math.random()<.4){f.cyc=1+(Math.random()*3|0);return['heavy',rnd(1.5,2.3)]}return[e<.32&&q<.5?'tired':'steady',rnd(2.2,3.8)+(1-e)*1.3]}
 if(s!=='dig'&&f.rocks>.25&&f.w<90&&Math.random()<f.rocks*.75)s='dig';
 if(s==='dig')return q<.6?['dig',Math.max(1.4,rnd(1.4,2.3)*(.5+.5*e))]:['shake',rnd(1.6,2.4)];if(s==='run')return q<.75?['run',Math.max(1.5,rnd(1.8,3.6)*(.45+.55*e)*f.big)]:['shake',rnd(1.6,2.4)];if(s==='jump')return q<.55?['jump',1.5]:['run',Math.max(1.5,rnd(1.6,2.8)*(.45+.55*e))];return q<.5?['shake',rnd(1.6,2.6)]:['run',Math.max(1.5,rnd(1.6,3)*(.4+.6*e))]}
// cranking while a strong fish takes line twists and wears it. Small fish can not pull hard enough for it to matter
const TWIST=.33,EASE=.11;
// f.hs: the finger that set the hook, or that was winding when the fish took, is still down. It does not wind against the first run; it starts when the fish stops
function fightStep(f,hold,dt,drag){const q=f.q;f.t+=dt;f.mt-=dt;const was=f.mood;if(f.mt<=0)[f.mood,f.mt]=nextMood(f);/* a new move by the fish is not punished at full rate at once: the first 1.2 s of any phase counts at a discount, so one late reaction is a scare, not a loss. Sustained wrong play still fills every meter */f.ma=was!==f.mood?0:(f.ma||0)+dt;const grc=f.ma<1.2?.3+.7*f.ma/1.2:1;const m=f.mood,go=m==='run'||m==='jump';if(f.hs){if(go)hold=false;else f.hs=0}f.rl=hold;let k=MOOD[m];if(m==='shake')k+=.24*Math.sin(f.t*13);
 if(!f.sw&&f.st<.31&&f.st>.16&&f.w>14&&f.trophy){f.sw=1;f.st=Math.min(.62,f.st+.26);f.mood='run';f.mt=rnd(2.2,3.4);f.ma=0;f.wind2=1;k=1}
 const F=f.F=f.P*k*(.38+.62*f.st)*Math.min(1,.4+f.t*.5)*(1+.0004*f.w),lift=hold?Math.min(q.lift*.5,drag*.8,f.P*.9+1.5):0;
 // the drag slips once the pull passes its setting; cranking against a running fish adds load
 let T=Math.min(F+lift,drag);if(hold&&go)T*=1.75;if(hold&&m==='heavy')T*=1.35;if(was!==m&&(go||m==='dig'))f.jolt=(1.12-q.give*.5)*(hold?1:.55)*Math.min(1,F/drag);f.jolt=Math.max(0,(f.jolt||0)-dt*4);T*=1+f.jolt*.95;T*=1+.018*(f.sea||0)*(1.2-q.give)*Math.sin(f.t*2.1);
 f.ten+=(T-f.ten)*(1-Math.exp(-dt*(9-4*q.give)));const load=f.ten/q.B;f.peak=Math.max(f.peak,load);if(load>.86)f.snap+=dt*(.6+(load-.86)*5.5)*grc*(f.t<4?.4:1)*(f.nu||1);/* right after the hookup there is time to see it and let go */else f.snap=Math.max(0,f.snap-dt*.7);
 // rod work with the free hand: lean against the run to turn it, lift to gain, then wind as you lower
 const ln=f.lean||0,pm=f.pump||0,against=go&&Math.abs(f.av)>.03?-ln*Math.sign(f.av):Math.abs(ln)*.5;f.av+=ln*dt*.55;if(pm>.2)f.ten*=1+Math.min(.22,pm*.10);const slip=Math.max(0,F-drag)/f.P,ws=.62+.05*Math.sqrt(q.ips);
 // feet per second of line: out is +, in is -
 let v=slip>0?f.vmax*Math.sqrt(slip)*(.55+.45*f.st):0;if(hold&&slip<=0){const heavy=clamp((q.lift*2.4)/(F+f.w*.05+1),.22,1);v=-q.ips/12*2.9*heavy*(1-.55*clamp(F/drag,0,1))*GAIN[m]*(f.spent?1.25:1)*lerp(1.1,.38,f.st)*(q.hand||1)}else if(!hold&&slip<=0)v=go||m==='dig'?1.4:.45;
 if(pm>.2&&slip<=0)v-=pm*3.2;else if(pm<-.2&&hold&&slip<=0)v*=1+Math.min(.5,-pm*.28);f.v=v;if(m!=='jump'||v>0){const o=Math.max(1,Math.hypot(f.h,f.d));if(v<0){const u=Math.min(1,-v*dt/o);f.h*=1-u;f.d*=1-u*(f.d<8?.5:1)}else{const dn=m==='dig'?.95:f.style==='bull'?.55:m==='run'?(f.d<25?.12:.3):.3;f.d=Math.min(f.D-.5,f.d+v*dt*dn);f.h+=v*dt*Math.sqrt(1-dn*dn)}}
 if(m==='tired'||(m==='steady'&&f.st<.5))f.d=Math.max(1,f.d-dt*(1+f.st));f.out=Math.hypot(f.h,f.d);
 if(go&&was!==m)f.av=rnd(-.34,.34)*(f.w>10?1.4:1);f.av*=1-dt*.7;f.az+=f.av*dt*(go?1:.35);
 // f.armOut: arms that are done (88j) still hold the rod up, so a rest you are forced to take does not lose the fish
 if(!hold&&!go&&slip<=0&&!f.spent&&!f.armOut)f.slack+=dt*(m==='dig'||m==='heavy'?0:m==='charge'?.38:.20)*grc*(f.grip||1)*(q.easy||1);else f.slack=Math.max(0,f.slack-dt*2.2);
 if(m==='dig'&&f.rocks>.05)f.snag=Math.max(0,f.snag+dt*.6*grc*f.rocks*(1-.45*Math.abs(ln))*(slip>0?.42+1.15*Math.sqrt(slip):hold?-.25:.8));else f.snag=Math.max(0,f.snag-dt*.5);
 f.twist=clamp((f.twist||0)+(hold&&go&&slip>0?dt*TWIST*Math.max(grc,.6)*clamp((f.P-5)/11,0,1)*(q.easy||1):-dt*EASE),0,1);
 if(m==='jump')f.toss=Math.max(0,f.toss+dt*(hold?(.55+.25*(1-q.give))*grc*(f.grip||1)*(q.easy||1):-.6));else f.toss=Math.max(0,f.toss-dt*.9);
 const work=clamp(f.ten/(f.P*.5),0,1.5);f.st=Math.max(0,f.st-dt/f.T*(.3+1.15*work)*(v>0?1.15:1)*(1+clamp(against,-.3,1)*.38+Math.max(0,pm)*.12));
 if(f.out<18&&f.st>.36&&f.P>drag*.7&&!go&&m!=='dig'){f.mood='run';f.mt=rnd(1.5,2.2);f.ma=0;f.boat=1}
 if(f.snap>=1||f.twist>=1)f.over='snap';else if(f.out>q.cap)f.over='spool';else if(f.slack>=1)f.over='slack';else if(f.snag>=1)f.over='snag';else if(f.toss>=1)f.over='toss';else if((f.chafe||0)>=1)f.over='chafe';else if(f.out<(q.gaff||9)&&(f.st<.36||f.P<drag*.8)&&m!=='jump')f.over='land';return f}
const CUES={run:['Running! Let it take line',0],jump:['Jumping! Let go of Reel',0],dig:['Diving! Keep the pressure on',1],shake:['Head shakes. Keep it steady',1],tired:['It’s tired. Bring it in',1],steady:['Resting. Reel in',1],charge:['Coming at you! Reel fast',1],heavy:['Circling away. Hang on',2],light:['Swinging in. Wind now!',1]};
const LOST={chafe:'It went around the boat and sawed you off on the hull. Walk with your fish.',snap:'Snap! Too much load on that knot. Back the drag off, or stop reeling when it runs.',slack:'You gave it slack and it shook the hook.',snag:'It got into the rocks and cut you off. More drag when it dives.',toss:'It jumped and threw the hook. Let go when it jumps.',spool:'It took every yard on the reel. Bigger spool or more drag next time.'};
for(const k in CUES)reg(CUES[k],0,ZH.cu[k]);for(const k in LOST)reg(LOST,k,ZH.lo[k]);
