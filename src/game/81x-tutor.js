// ───────── Learning to fish by fishing ───────── there is no script. It watches what you do, keeps a guess of how well you know each thing, and helps exactly that much:
// 2 words, a hand that shows it and slow motion. 1 only words. 0 nothing. A thing done right fades its help, a mistake brings it back and says why
// S.tut: st on, done or skip. p how well you know a thing, 0 to 1. n mistakes. x how often an extra was offered. q how quick you are. w the size of the next fish
const TU={on:0,k:'',t:0,ot:0,sl:1,nud:0,e:'',et:0,mood:'',ep:0,held:0,free:0,sw:0,html:'',y0:0,cd:0};
const TUC=['cast','wait','hook','reel','ease'],TUX=['look','drop','swing'];
// a mistake is explained where it belongs, or in the quiet moment after it
const tuErr=k=>TU.e&&(TU.ek===tuSk(k)||/^(sink|cast)$/.test(k))?TU.e:'';
const tuS=()=>S.tut||(S.tut={st:'on',p:{},n:{},x:{},q:0,fish:0,lost:0,ct:0,w:3.2});
const tuP=k=>{const t=tuS();return t.p[k]??clamp(.18+.24*t.q,.05,.45)};
const tuHelp=k=>TU.nud?2:tuP(k)<.35?2:tuP(k)<.7?1:0;
const tuNew=()=>!S.tut&&!fishN()&&S.casts<3&&!HL()&&!S.tips.off;
// the ordinary rod in the hand, nothing else going on
const tuHere=()=>G.on&&!open&&!G.pause&&!G.walk&&!TC.on&&!GUN.on&&!FRE.on&&!PY.on&&!G.P?.deep&&/^(idle|wind|fly|sink|fight)$/.test(G.mode);
function tuOk(k,g=.5){if(!TU.on)return;const t=tuS(),p=tuP(k);t.p[k]=clamp(p+(1-p)*g,0,1);TU.nud=0;if(!TU.e||TU.ek===k)TU.e='';if(p<.7&&t.p[k]>=.7){TU.pop=k;snd.tone(660,.07,'sine',.08,880);save()}}
function tuBad(k,why){if(!TU.on)return;const t=tuS();t.p[k]=tuP(k)*.5;t.n[k]=(t.n[k]||0)+1;t.q=Math.max(-.5,t.q-.25);TU.e=why||'';TU.ek=k;TU.et=5;save()}
const tuCore=()=>TUC.every(k=>tuP(k)>=.6);
const tuClean=()=>!Object.values(tuS().n).some(Boolean);
// an extra has had its turn when you did it, or saw it often enough. Quick learners are asked once
const tuXd=k=>(tuP(k)>=.7)||(tuS().x[k]||0)>=(tuClean()?1:2);
// ── what is there to learn right now ──
function tuNow(){const t=tuS(),m=G.mode,b=G.bite;if(m==='wind')return'let';if(m==='fly')return'';
 if(m==='idle')return t.fish&&!tuXd('look')?'look':'cast';
 if(m==='sink')return G.stuck?'':b?biteOn(b)?'hook':'wait':t.ct>1&&t.fish&&!tuXd('drop')?'drop':'sink';
 const F=G.F;if(!F||G.lion&&G.lion.wait<=0||F.far)return'';const c=CUES[F.mood][1];if(c===0)return'ease';if(c===2)return'hang';return t.fish&&tuP('reel')>=.6&&!tuXd('swing')&&!F.spent?'swing':'reel'}
const TUS={let:'cast',sink:'wait',hang:'ease'},tuSk=k=>TUS[k]||k;
// what to say: [title, one more line]. Keyboards and thumbs get their own words
function tuWords(k){const K=KEYS.on,h=tuHelp(tuSk(k)),sp=K?tr(' or hold Space','，或按住空格'):'';return({
 cast:[tr('Hold Cast, then let go','按住“抛竿”，再松手'),h>1?tr(`The longer you hold, the farther it flies${sp?'. Space works too':''}`,`按得越久，抛得越远${K?'。也可以按空格':''}`):''],
 let:[tr('Let go on the green mark','圈走到绿色那段就松手'),h>1?tr('That is the cleanest, longest cast','这样抛得最远、最稳'):''],
 sink:[G.free&&!G.bot?tr('Your bait is sinking','饵正在往下沉'):tr('Now wait for a bite','等鱼来咬'),h>1?tr('Nothing to press. Watch the rod tip','什么都不用按，看着竿尖'):''],
 wait:[tr('Something is there. Not yet!','有鱼来了，先别动！'),h>1?tr('It taps first. Wait until the rod bends right down','它会先轻轻碰几下，等竿子整个弯下去'):tr('Wait for the bend','等竿子弯下去')],
 hook:[tr('Now! Set the hook','就是现在，扬竿！'),h>1?K?tr('Tap the orange button or Space','点橙色按钮，或按空格'):tr('Tap the orange button','点一下橙色按钮'):''],
 reel:[G.F?.spent?tr('It gave up. Hold Reel to bring it in','它没力气了，按住“收线”拉上来'):tr('Hold Reel to bring it in','按住“收线”，把它拉过来'),h>1&&shw('sfe')?tr('The ring around the button shows how tired it is','按钮外圈越满，鱼越累'):''],
 ease:[G.F?.mood==='jump'?tr('It jumps! Let go','它跳了，松手！'):tr('It runs! Let go','它在冲，松手！'),h>1?tr('Give it line now, wind again when it stops','让它拉线出去，停下来再收'):''],
 hang:[tr('It circles away. Let go and wait','它在绕圈往外游，松手等一等'),h>1?tr('Wind when it swings back to you','等它转回来再收'):''],
 look:[tr('Look around','看看四周'),K?tr('Drag the view. Each side is different water','拖动画面，每个方向的水都不一样'):tr('Slide a finger over the view. Each side is different water','手指在画面上滑动，每个方向的水都不一样')],
 drop:[tr('Pick a depth','选个深度'),tr('Tap a fish on the ruler and the bait stops where it lives','点左边标尺上的鱼，饵就停在它住的那一层')],
 swing:[tr('Swing the rod','摆动竿子'),K?tr('Keep winding, and drag the water the other way from the fish','一边收线，一边往鱼的反方向拖动画面'):tr('Keep winding, and drag the water with your other hand','一只手收线，另一只手在水面上拖动')]})[k]}
// ── the fish you get while you learn ── one that is really here, at the depth you are at, sized to how you are doing
function tuBite(){const L=G.L,E=G.E,t=tuS(),c=(G.here||[]).filter(p=>!SP[p.k].protect&&!TROPH.includes(p.k)&&SP[p.k].rar<4&&(SP[p.k].like[E.f]||0)>.1&&depthFit(p.k,L.d,G.D)>.35);if(!c.length)return false;
 const v=p=>p.v*SP[p.k].like[E.f]*depthFit(p.k,L.d,G.D);let r=Math.random()*c.reduce((a,p)=>a+v(p),0),i=0;while((r-=v(c[i]))>0&&i<c.length-1)i++;const k=c[i].k;let w=t.w*rnd(.9,1.15);for(let n=0;n<40&&SP[k].min&&inches(k,w)<SP[k].min*1.03;n++)w*=1.08;w=Math.min(w,SP[k].typ*2.4);
 G.bite={k,w,st:'look',t:0,next:.2,T:rnd(1.3,1.8),T2:1,tu:1};G.free=false;G.quiet=0;ui();return true}
const tuWait=()=>{const t=tuS();return t.fish?tuNow()==='drop'?13:6:t.ct>1?2:3.2};
// ── every frame ── dt is real time, whatever the slow motion does
function tuStep(dt){const t=tuS();if(!tuHere()){TU.sl=1;return tuDraw('')}
 const k=tuNow(),sk=tuSk(k);if(k!==TU.k){if(TUX.includes(TU.k)&&(TU.t>3||!/^(wait|hook)$/.test(k)))t.x[TU.k]=(t.x[TU.k]||0)+1;TU.k=k;TU.t=0;TU.nud=0;TU.y0=G.yawT}TU.t+=dt;if((TU.et-=dt)<=0)TU.e='';
 // stuck for a while? then it was not clear enough
 const act=k==='cast'||k==='hook'||k==='reel'&&!G.hold;if(act&&!TU.nud&&TU.t>(k==='hook'?1.6:tuHelp(sk)?6:9)){TU.nud=1;if(k!=='hook')t.q=Math.max(-.5,t.q-.15)}if(!act&&TU.nud)TU.nud=0;
 // nothing in the water and a moment to breathe: is there anything left to teach?
 if(G.mode==='idle'&&TU.t>(t.fish>4?.1:.9)&&!TU.asked){TU.asked=1;if(tuCheck())return}if(G.mode!=='idle')TU.asked=0;
 let sl=1;const b=G.bite,F=G.F;
 if(k==='let'){if(tuHelp('cast')>1)sl=.62}
 else if(k==='look'){if(Math.abs(nrm(G.yawT-TU.y0))>.3)tuOk('look',.9)}
 else if((k==='sink'||k==='drop')&&!b){if(t.fish<3&&G.quiet>tuWait()&&(TU.cd-=dt)<=0){TU.cd=.4;tuBite()}}
 else if(k==='wait'&&b){if(b.st==='look'){if(G.hold&&!b.tuh&&b.t>.45){b.tuh=1;tuBad('wait',tr('A fish is looking. Let go and hold still','有鱼在看饵，松手，别动'))}if(tuHelp('wait')>1)b.cold=Math.min(b.cold||0,.4);if(b.tu&&b.t>=b.T-.04)Object.assign(b,{st:'tap',t:0,T:rnd(...BPT[biteP(b.k)])*(LURES[(G.E||rigEnd()).f].live?1:.55),next:.05,n:0})}else if(tuHelp('wait')>1)sl=.8}
 else if(k==='hook'&&b){const h=tuHelp('hook');if(!b.tuo){b.tuo=1;if(!b.tub)tuOk('wait',b.tuh?.2:.5)}sl=h>1?.45:h?.7:1}
 else if(F)sl=tuFight(F,k,dt);
 /* slow motion on a slow phone only looks like more stutter */if(M.bt)sl=1;else if(phlSlow()||QL.lag>.034)sl=Math.max(sl,.85);TU.sl=sl>TU.sl?lerp(TU.sl,sl,1-Math.exp(-dt*12)):lerp(TU.sl,sl,1-Math.exp(-dt*20));if(sl===1&&TU.sl>.97)TU.sl=1;tuDraw(k)}
// one judgement for each thing the fish does: did the thumb follow it in time?
function tuFight(F,k,dt){const go=k==='ease',up=k==='reel'||k==='swing';if(TU.mood!==F.mood+k){TU.mood=F.mood+k;TU.ep=0;TU.wr=0;TU.h0=G.hold}if(k==='swing'&&Math.abs(G.lean||0)>.3)tuOk('swing',.9);if(!go&&!up)return 1;
 const right=go?!G.hold:G.hold,sk=go?'ease':'reel',h=tuHelp(sk);if(right){TU.rt=(TU.rt||0)+dt;if(!TU.ep&&TU.rt>.45){TU.ep=1;tuOk(sk,TU.wr>2.5?.12:go?TU.h0?.5:.28:.34)}return 1}
 TU.rt=0;TU.wr+=dt;if(!TU.ep&&TU.wr>(h>1?3.2:1.7)){TU.ep=1;tuBad(sk,go?tr('Winding while it pulls breaks the line','它往外冲时还收线，线会断'):tr('A loose line lets it shake the hook','线一松，它就能甩掉钩'))}
 return TU.wr>.15&&TU.wr<6?h>1?.55:h&&TU.wr>.9?.75:1:1}
// ── what it looks like ──
// the six stages of one fish by name, with where you are in them (Nick, Dec 27: interest, commit, set, fight, land)
const TUG=()=>[tr('Cast','抛竿'),tr('Interest','引鱼'),tr('Commit','咬口'),tr('Set','扬竿'),tr('Fight','遛鱼'),tr('Land','上鱼')];
function tuStages(k){const b=G.bite,i=/^(cast|let)$/.test(k)?0:k==='sink'||k==='wait'&&b?.st==='look'?1:k==='wait'?2:k==='hook'?3:G.F?.spent?5:4;return`<ol class="tug" aria-hidden="true">${TUG().map((t,j)=>`<li class="${j<i?'ok':j===i?'on':''}">${t}</li>`).join('')}</ol>`}
function tuDraw(k){const e=$('tut');if(!e)return;const t=tuS(),sk=k&&tuSk(k),h=k?tuHelp(sk):0,show=!!k&&(h>0||!!tuErr(k)||TUX.includes(k));document.body.classList.toggle('tuton',show);document.body.classList.toggle('tudim',show&&h>1&&!t.fish&&(k==='cast'||k==='let'));if(e.hidden===show)e.hidden=!show;tuHand(show&&h>1&&!(TU.t<.5)?k:'');if(!show)return;
 const w=tuWords(k),err=!!tuErr(k),s=tuErr(k)||w[1];const html=`${TUX.includes(k)?'':tuStages(k)}<b>${w[0]}</b>${s?`<small class="${err?'er':''}">${s}</small>`:''}`;if(html!==TU.html){TU.html=html;$('tutt').innerHTML=html;if(TU.pop){const p=TU.pop;setTimeout(()=>{if(TU.pop===p)TU.pop=''},700)}}e.className='gl'+(k==='hook'?' hot':k==='ease'?' go':'')}
// a hand that shows the move: hold, tap, lift off, or slide
function tuHand(k){const e=$('tuh'),how={cast:'hold',hook:'tap',reel:'hold',ease:'up',look:'slide',swing:'slide',drop:'tap'}[k]||'',off=!how||k==='reel'&&G.hold||k==='ease'&&!G.hold||k==='swing'&&TU.t>5;if(e.hidden!==off)e.hidden=off;if(off)return;if(e.className!==how)e.className=how;const p=$('fishv').getBoundingClientRect();let r;if(k==='look')r={left:p.left,top:p.top+p.height*.36,width:p.width,height:20};else if(k==='swing')r={left:p.left,top:p.top+p.height*.42,width:p.width*.7,height:20};else r=(k==='drop'&&($('dep').querySelector('button.f2')||$('dep').querySelector('button'))||$('act')).getBoundingClientRect();const o=how==='slide'?0:k==='drop'?.18:.34,x=Math.round(r.left+r.width*(.5+o)-p.left),y=Math.round(Math.min(r.top+r.height*(.5+o*.3)-p.top,p.height-58)),q=x+','+y;if(e.dataset.q!==q){e.dataset.q=q;e.style.left=x+'px';e.style.top=y+'px'}}
// ── start, skip, finish ──
function tuStart(){TU.on=0;if(tuNew())tuS();if(S.tut?.st!=='on')return;Object.assign(TU,{on:1,k:'',t:0,sl:1,nud:0,e:'',html:'',mood:'',cd:0})}
function tuEnd(st){const t=tuS();t.st=st;TU.on=0;TU.sl=1;for(const c of ['water','fight','swing'])S.tips['c_'+c]=1;S.tips.swing=1;document.body.classList.remove('tuton','tudim');$('tut').hidden=$('tuh').hidden=true;save();if(G.on)ui()}
function tuSkip(){snd.click();tuEnd('skip');say(tr('Lessons skipped. Settings can start them again.','教程已跳过，设置里可以重新开始。'))}
const TUN=()=>({cast:[tr('Casting','抛竿'),tr('Let go when the ring is on the green mark.','圈走到绿色那段再松手。')],hook:[tr('Setting the hook','扬竿'),tr('Wait through the taps. Strike when the rod bends all the way.','轻碰时忍住，竿子弯到底再扬。')],fight:[tr('Fighting a fish','遛鱼'),tr('Let go while it runs or jumps, wind in between.','它冲或跳就松手，其余时间收线。')]});
// how it went, the one thing worth practising, and how much the game should say from now on
function tuDone(){const t=tuS(),n=k=>t.n[k]||0,R=[['cast',n('cast'),tuP('cast')],['hook',n('wait')+n('hook'),Math.min(tuP('wait'),tuP('hook'))],['fight',n('reel')+n('ease')+t.lost,Math.min(tuP('reel'),tuP('ease'))]],weak=[...R].sort((a,b)=>b[1]-a[1]||a[2]-b[2])[0],ace=R.every(r=>!r[1]),W=TUN();
 tuEnd('done');CO.now='tut';G.pause=true;const B=$('coach'),a=el('article'),d=el('div'),f=el('div','btns');a.innerHTML=`<svg viewBox="0 0 96 96" aria-hidden="true">${cIc.fish}</svg>`;d.append(el('h2','',ace?tr('You are a natural','你很有天分'):tr('You can fish on your own now','可以自己钓了')));const u=el('ul','tur');for(const [k,b,p] of R){const g=!b?3:b<3&&p>=.5?2:1,li=el('li');li.append(el('span','',W[k][0]),el('i','',''),el('b','',[tr('Keep practising','再练练'),tr('Got it','学会了'),tr('First try','一次就会')][g-1]));li.children[1].innerHTML=[1,2,3].map(x=>`<u class="${x<=g?'on':''}"></u>`).join('');u.append(li)}d.append(u);
 d.append(el('p','',ace?tr('Want it closer to the real thing? With fewer hints you read the rod yourself. You can change it in settings.','想更像真的钓鱼？可以少一点提示，自己看竿尖判断。设置里随时能改。'):tr('Worth practising: ','可以多练：')+W[weak[0]][1]));
 const go=el('button','go',tr('Keep fishing','继续钓鱼'));go.onclick=()=>coachOut();if(ace){const l=el('button','go alt',tr('Fewer hints','少一点提示'));l.onclick=()=>{coachOut();S.hint=1;delete S.hcue;delete S.hbar;S.tips.c_less=1;save();chips();ui();say(tr('Fewer hints from now on.','以后提示会少一点。'))};f.append(go,l)}else f.append(go);
 a.append(d,f);B.replaceChildren(a);B.hidden=false;snd.level();go.focus({preventScroll:true})}
function tuCheck(){if(!TU.on||!tuHere()||G.mode!=='idle'||CO.now)return false;const t=tuS();if(!(t.fish&&(tuCore()&&t.fish>1&&TUX.every(tuXd)||t.fish>3)))return false;tuDone();return true}
function tuAgain(){S.tut=null;tuS();for(const k of ['hint','hcue','hbar'])delete S[k];delete S.tips.off;save();if(G.on){if(open)closePanel(1);tuStart();chips();ui()}say(G.on?tr('Here we go. Start with a cast.','开始吧，先抛一竿。'):tr('The lessons start on your next trip.','下次出海时开始教程。'))}
// ── joined to the game ──
{const H=$('mid'),e=el('div','gl');e.id='tut';e.hidden=true;e.setAttribute('role','status');const x=el('div');x.id='tutt';const s=el('button');s.id='tuts';s.onclick=tuSkip;e.append(x,s);H.insertBefore(e,$('cue'));const h=el('i');h.id='tuh';h.hidden=true;h.setAttribute('aria-hidden','true');h.innerHTML='<svg viewBox="0 0 48 60"><path d="M18 58c-4-8-9-13-14-19-3-4 2-8 6-5l7 6V9c0-6 8-6 8 0v17c0-5 7-5 7 0v3c0-5 7-4 7 1v3c0-4 6-4 6 1v12c0 5-2 8-4 12z" fill="#fff" stroke="#0a2230" stroke-width="2.600" stroke-linejoin="round"/></svg>';$('fishv').append(h);
 const st=step;step=dt=>{if(!TU.on)return st(dt);tuStep(dt);st(dt*(TU.on?TU.sl:1))};
 const cs=cast;cast=()=>{const q=G.wt<.2,p=G.pow,t=TU.on&&tuS();cs();if(!t)return;t.ct++;if(t.ct===1&&TU.ot<5&&!q)t.q=1;if(q)tuBad('cast',tr('A quick tap drops it by the boat. Hold longer to cast far','轻点只会放到船边，按久一点才抛得远'));else if(p<.4&&tuHelp('cast'))tuOk('cast',.2);else tuOk('cast',p>=.82&&p<=.95?.7:.42)};
 // too early: while you learn it never scares the fish away
 const ea=earlyTap;earlyTap=b=>{if(!TU.on)return ea(b);if(b.t<.25)return;if(b.T-b.t<.3)return ea(b);b.tub=1;tuBad('wait',tr('Too early. Those were only taps','太早了，那只是轻轻碰一下'));if(tuS().n.wait>3)return ea(b);Object.assign(b,{st:'look',t:0,T:rnd(1.1,1.7),n:0,next:.4,cold:0,tuo:0});ui()};
 const hk=hook;hook=auto=>{const b=G.bite,g=TU.on&&hookGrade(b,auto);hk(auto);if(!g)return;tuOk('hook',auto?.15:g==='p'?.7:g==='l'?.25:.5);if(tuS().fish<2)G.lion=null;if(G.F)G.F.rocks*=.4};
 const sb=stepBite;stepBite=dt=>{const b=G.bite,l=TU.on&&b.st==='late';sb(dt);if(l&&!G.bite&&G.mode==='sink'){tuBad('hook',tr('It let go. Strike the moment the rod bends down','它松口了，竿子一弯下去就要扬'));G.quiet=tuWait()-1.5}};
 // the line forgives more while you are new to it, and less with every fish you land
 const fs=fightStep;fightStep=(f,hold,dt,drag)=>{if(!TU.on||f!==G.F)return fs(f,hold,dt,drag);const K=['snap','slack','toss','snag','twist'],o=K.map(k=>f[k]||0),r=fs(f,hold,dt,drag),g=lerp(.3,1,clamp(Math.min(tuP('reel'),tuP('ease'))*1.1,0,1))*(tuS().lost?.7:1);K.forEach((k,i)=>{if(f[k]>o[i])f[k]=o[i]+(f[k]-o[i])*g});return r};
 const ef=endFight;endFight=why=>{ef(why);if(!TU.on||why==='lion')return;const t=tuS();t.lost++;t.w=Math.max(1.4,t.w*.55);tuBad(/snap|toss/.test(why)?'ease':'reel','');TU.e='';save()};
 const se=settle;settle=k=>{const c=G.catch;se(k);if(!TU.on||!c)return;const t=tuS();t.fish++;t.w=Math.min(18,t.w*(Object.values(t.n).reduce((a,b)=>a+b,0)>3?1.25:1.9));save()};
 const sc=showCatch;showCatch=c=>{sc(c);let n=$('tukn');if(!n){n=el('p');n.id='tukn';$('cbtn').before(n)}n.hidden=!TU.on||!!tuS().fish;n.textContent=c.short||SP[c.sp].protect?tr('This one has to go back. Releasing earns XP.','这条必须放回去，放流能得经验。'):tr('Weigh it in for money, or release it for more XP.','上秤能换钱，放流经验更多。')};
 const dt0=dropTo;dropTo=d=>{const a=G.free,m=G.mode;dt0(d);if(TU.on&&m==='sink'&&(G.stopAt||G.free))tuOk('drop',.9)};
 const co=coach;coach=id=>TU.on&&G.on&&!open&&/^(water|fight|swing|less|wind|bait|sonar)$/.test(id)?false:co(id);
 // no news about guns or slow water while somebody learns to cast
 const fe=feed;feed=(t,c,ok)=>{if(TU.on&&!tuS().fish&&/seals by the boat|bait seller|quiet here|biting well|船边有海豹|没什么口|口很好/i.test(t))return;fe(t,c,ok)};
 const of=openFish;openFish=t=>{of(t);TU.ot=0;tuStart()};
 const om=openMapNow;openMapNow=()=>{om();TU.on=0;document.body.classList.remove('tuton','tudim');$('tut').hidden=$('tuh').hidden=true};
 const u0=ui;ui=()=>{u0();if($('tuts').textContent!==tr('Skip','跳过'))$('tuts').textContent=tr('Skip','跳过');$('tuts').setAttribute('aria-label',tr('Skip the lessons','跳过教程'))};
 const sp=setPanel;setPanel=B=>{sp(B);const d=$('sopt')?.querySelector('.btns');if(!d)return;const b=el('button','go alt',tr('Learn to fish again','重新开始新手教程'));b.dataset.sv='tut';d.prepend(b)};
 const sa=saveAct;saveAct=k=>k==='tut'?(snd.click(),tuAgain()):sa(k);
 setInterval(()=>{if(TU.on&&tuHere()&&G.mode==='idle'&&!tuS().ct)TU.ot+=.25},250);
 document.head.append(Object.assign(document.createElement('style'),{textContent:`#tut{justify-self:center;position:relative;color:#fff;border-radius:14px;padding:10px 62px 11px 16px;min-width:min(100%,300px);text-align:left;pointer-events:none}#tut[hidden]{display:none}#tut b{display:block;font:700 22px/1.12 var(--cond)}#tut small{display:block;font:600 15px/1.3 Barlow,"PingFang SC",sans-serif;margin-top:3px;color:#f1dcef}#tut small.er{color:#ffd08a}#tut.hot{background:var(--gari);color:#241003}#tut.hot small{color:#241003}#tut.go{background:var(--foam);color:var(--ink)}#tut.go small{color:var(--soft)}#tut.go small.er{color:#8a2413}
#tuts{position:absolute;right:0;bottom:0;min-width:58px;min-height:44px;padding:0 12px;font:700 15px/1 Barlow,"PingFang SC",sans-serif;color:inherit;opacity:.85}.tug{list-style:none;display:flex;flex-wrap:nowrap;gap:3px 9px;margin:0 -50px 7px 0;padding:0;font:600 13.5px/1 Barlow,"PingFang SC",sans-serif}.tug li{opacity:.62;white-space:nowrap;padding:3px 0}.tug li.ok{opacity:.95}.tug li.ok::before{content:'✓ '}.tug li.on{opacity:1;background:#fff;color:var(--ink);border-radius:6px;padding:3px 7px}#tut.hot .tug li.on{background:#241003;color:#fff}.tup{display:flex;gap:5px;margin:1px 0 8px}.tup i{flex:0 1 34px;height:5px;border-radius:3px;background:rgba(140,170,180,.42);overflow:hidden}.tup i.on{box-shadow:0 0 0 1.5px currentColor}.tup u{display:block;height:100%;background:#ffb27a;transition:width .4s}#tut.hot .tup u,#tut.go .tup u{background:#b5417c}.tup i.pop{animation:tupop .6s}
.tuton #cue{display:none}.tudim :is(#wx,#may,#zl,#zr,#gunb,#sonar,#hud button:not(#act):not(#tuts)){opacity:.34;transition:opacity .4s}
#tuh{position:absolute;z-index:4;width:44px;height:55px;margin:-4px 0 0 -14px;pointer-events:none;filter:drop-shadow(0 3px 6px rgba(4,20,32,.5))}#tuh[hidden]{display:none}#tuh svg{width:100%;height:100%}#tuh::before{content:'';position:absolute;left:-14px;top:-24px;width:58px;height:58px;border-radius:50%;border:3px solid #ffb27a;opacity:0}#tuh.hold svg{animation:tuhold 2.2s infinite}#tuh.hold::before{animation:turing 2.2s infinite}#tuh.tap svg{animation:tutap .7s infinite}#tuh.tap::before{animation:turing .7s infinite}#tuh.up svg{animation:tuup 1.1s infinite}#tuh.slide{animation:tuslide 2.4s infinite ease-in-out}
@keyframes tupop{40%{transform:scaleY(2.4)}}@keyframes tuhold{0%,100%{transform:translate(8px,14px)}18%,74%{transform:none}}@keyframes tutap{0%,100%{transform:translate(4px,8px)}45%{transform:none}}@keyframes tuup{0%,25%{transform:none}80%,100%{transform:translate(14px,24px);opacity:.25}}@keyframes turing{0%,16%{opacity:0;transform:scale(.5)}40%{opacity:1}75%,100%{opacity:0;transform:scale(1.35)}}@keyframes tuslide{0%,100%{transform:translateX(-64px)}50%{transform:translateX(64px)}}
.tur{list-style:none;padding:0;margin:8px 0 4px;display:grid;gap:7px}.tur li{display:grid;grid-template-columns:minmax(78px,1fr) auto minmax(86px,auto);gap:10px;align-items:center;font-size:16px}.tur b{text-align:right;font-weight:700}.tur i{display:flex;gap:4px}.tur u{width:22px;height:8px;border-radius:4px;background:#ecd7c6}.tur u.on{background:#b5417c}#tukn{font-size:15px;font-weight:600;color:#7b2b83}#tukn[hidden]{display:none}
@media(min-aspect-ratio:1/1){#tut{justify-self:start}}@media(max-height:480px){#tut b{font-size:20px}#tut{padding-top:8px;padding-bottom:9px}.tup{margin-bottom:6px}}@media(prefers-reduced-motion:reduce){#tuh,#tuh *,#tuh::before{animation:none!important}#tuh::before{opacity:1}}`}))}
