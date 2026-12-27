// ───────── Your own strength ───────── one number per trip, 0 to 100. Fights, casts and the hours wear it down, a meal on the yacht brings it back, and too much food makes you sleepy
// kept in the trip as en (strength) and fu (how full you are). A new trip starts rested. With no trip (aboard the Olympic, or the Avalon reached from the pier) it is kept in S.sh, and going home fills it up (99e-shipstrength)
const STM={low:45,rest:40,full:70},stT=()=>S.trip||PY.back?.trip||(S.sh??={en:100,fu:0}),stEn=()=>{const t=stT();return t?t.en??100:100},stFu=()=>stT()?.fu||0,stSleepy=()=>stFu()>STM.full;
function stAdd(n){const t=stT();if(!t)return;const a=t.en??100;t.en=clamp(a+n,0,100);if(n<0&&a>=35&&t.en<35&&G.on)feed(stSleepy()?tr('You ate too much and your eyes are closing. It wears off in a while.','吃太饱了，眼皮打架。过一阵就好。'):pyvOk()?tr('You are getting tired. Reeling is slower. Rest a while, or go aboard the Avalon and eat.','你有点累了，收线变慢。歇一会儿，或者上阿瓦隆号吃点东西。'):tr('You are getting tired. Reeling is slower. Rest a while, or drink something.','你有点累了，收线变慢。歇一会儿，或者喝点东西。'))}
// how tired: 0 up to STM.low left, 1 with nothing left
const stTired=()=>clamp((STM.low-stEn())/STM.low,0,1);
// one bite: k is the share of the dish. Past full, food stops helping and starts to weigh on you
function stEat(d,k){const t=stT();if(!t)return;const was=stFu(),e=d.e*k;t.fu=Math.min(100,was+e*.8);stAdd(was>=STM.full?-e*.6:e)}
const stWord=()=>`${tr('Strength','体力')} ${Math.round(stEn())}${stSleepy()?tr(', sleepy','，犯困'):''}`;
document.head.append(Object.assign(document.createElement('style'),{textContent:'#wx .en.lo{background:#ff6a1c;color:#1c0d04}'}));
{const st=step,c=cast,fs=fightStep,ch=chips;
 step=dt=>{st(dt);if(!S.trip||!G.on||G.pause)return;const h=G.hr||0,z=stSleepy()?1.8:1,t=S.trip;t.fu=Math.max(0,(t.fu||0)-h*14);let n=-h*4*z;if(G.mode==='fight'&&G.F)n-=dt*(G.hold?1:.35)*(power()?.5:1)*z*(.05+.012*Math.min(25,G.F.P));else if(G.mode==='idle'&&stEn()<STM.rest&&!stSleepy())n=dt*.3;stAdd(n)};
 cast=(...a)=>{const o=SKN.cast,k=1-.2*stTired();SKN.cast=l=>o(l)*k;try{return c(...a)}finally{SKN.cast=o;if(S.trip)stAdd(-.5)}};
 // tired arms wind slower and lift less
 fightStep=(f,hold,dt,drag)=>{const k=S.trip?stTired():0;if(!k)return fs(f,hold,dt,drag);const q=f.q;f.q={...q,hand:(q.hand||1)*(1-.35*k),lift:q.lift*(1-.2*k)};try{return fs(f,hold,dt,drag)}finally{f.q=q}};
 chips=()=>{ch();if(!G.on||!S.trip)return;const e=$('wx'),s=el('span','gl en'+(stEn()<35||stSleepy()?' lo':''),stWord());e.insertBefore(s,e.children[1]||null);const top=e.children[0].offsetTop;while(e.children.length>2&&e.lastElementChild.offsetTop>top+4)e.lastElementChild.remove()}}
