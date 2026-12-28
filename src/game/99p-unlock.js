// ───────── What opens later ───────── (Nick, Dec 27: a new player should not meet everything at once, diving comes with experience, and the party ships after some time spent fishing. The order is his pick, "Balanced")
// Ranks and fishing time open things, nothing is bought. S.all = 1: a player from before this, everything stays open for them for good, also after starting over. S.fsec = seconds (S.fs is the sea's own number, 54-ocean) really spent fishing: casting, waiting, fighting, landing
// xp is S.pts, min is minutes of S.fsec, trips is S.trips. n: what it is called when it opens
const ULK={on:1,k:{quick:{trips:1,n:['quick games','小游戏']},wheel:{xp:600,n:['taking the wheel','自己掌舵']},beach:{xp:600,n:['Santa Monica pier and beach','圣塔莫尼卡的栈桥和海滩']},dive:{xp:1800,n:['diving and spearfishing','潜水打鱼']},lobster:{xp:1800,n:['lobster night','龙虾之夜']},traps:{xp:1800,n:['trap boat shift','龙虾笼船上工']},tuna:{xp:4200,n:['tuna chase','追金枪鱼']},dive2:{xp:4200,n:['the harder dives','更难的潜水']},party:{min:30,n:['the Avalon and the Olympic','阿瓦隆号和奥林匹克号']}},
 // what each special trip belongs to. What is not in here is always open
 of:{partyyacht:'party',star:'party',pier:'beach',wake:'beach',sail:'beach',yak:'beach',jet:'beach',surf:'beach',dive:'dive',lobster:'lobster',traps:'traps',tuna:'tuna',net:'quick',squid:'quick',scoop:'quick',run:'quick',pool:'quick',num:'quick'}};
// is it open? guest: along with a friend, which always works
const ulkOpen=(k,guest)=>{const q=ULK.k[k];return!ULK.on||!q||!!guest||!!ulkOld(S)||(q.xp?S.pts>=q.xp:q.trips?(S.trips||0)>=q.trips:(S.fsec||0)>=q.min*60)};
// on a friend's boat, on the way to one, or somebody aboard has paid for everybody
const ulkGuest=()=>!!(CN.go||CN.in||M.bt&&!isCap()||pyPaid());
const ulkFish=n=>{const c=fishN(),a=c>2?clamp(S.pts/c,40,260):105;return Math.max(1,Math.ceil(n/a))};
// what is missing, in words
const ulkSay=k=>{const q=ULK.k[k];if(q.trips)return tr('Opens after your first trip.','第一次出海回来后开放。');if(q.min){const m=Math.max(1,Math.ceil(q.min-(S.fsec||0)/60));return tr(`Opens after ${m} more minute${m>1?'s':''} of fishing.`,`再钓 ${m} 分钟鱼就开放。`)}const r=RANKS.filter(r=>r[0]===q.xp)[0],n=ulkFish(q.xp-S.pts);return tr(`Opens when you reach the rank ${r?r[1]:q.xp+' XP'}, about ${n} more fish.`,`升到${r?r[1]:q.xp+' 经验'}时开放，大约再钓 ${n} 条鱼。`)};
const ulkNames=L=>{const t=joinAnd(L.map(k=>tr(...ULK.k[k].n)));return t[0].toUpperCase()+t.slice(1)};
const ulkNo=(k,g)=>{if(ulkOpen(k,g))return false;snd.tone(240,.08,'triangle',.1);say(ulkSay(k),1);return true};
const ULKM=/^(wind|fly|sink|fight|land)$/;
{S.all=ulkOld(S);const a0=adopt;adopt=o=>{const r=a0(o);S.all=ulkOld(S);return r};
 // starting over is a save with nothing in it: whoever had everything keeps it
 const s0=swapSave;swapSave=(o,note)=>{const w=ulkOld(S);s0(o,note);if(w&&!S.all&&!played(o)){S.all=1;save()}};
 // ── the clock, and the news when something opens ──
 const t0=step;step=dt=>{t0(dt);if(G.on&&!G.pause&&ULKM.test(G.mode)){const a=ulkOpen('party');S.fsec=(S.fsec||0)+Math.min(dt,.25);if(!a&&ulkOpen('party'))ulkNews(['party'])}};
 const p0=addPts;addPts=n=>{const a=Object.keys(ULK.k).filter(k=>ULK.k[k].xp&&!ulkOpen(k)),r=p0(n);ulkNews(a.filter(k=>ulkOpen(k)&&!ULK.k[k].soon));return r};
 // ── the doors ── a trip that is going on already is never stopped at one: back from the water to the yacht, or from the tuna's boat to the rail
 const mi=miniIn;miniIn=(k,...a)=>{const q=ULK.of[k];if(q&&!FY.re&&!TC.on&&!MS.go&&ulkNo(q,ulkGuest()))return;return mi(k,...a)};
 const wb=wspBook;wspBook=(k,...a)=>ulkNo('beach')?undefined:wb(k,...a);const mg=msGo;msGo=(...a)=>S.trip?.ms||!ulkNo('party',ulkGuest())?mg(...a):undefined;
 const pb=pyBoard;pyBoard=()=>ulkNo('party',ulkGuest())?undefined:pb();const pi=pyInvite;pyInvite=()=>{if(ulkOpen('party',ulkGuest()))return pi();PYV.off=0;PYV.wait=60};
 const sm=smCard;smCard=()=>ulkOpen('beach')?sm():chartCard(tr('Santa Monica Pier','圣塔莫尼卡栈桥'),[tr('Fishing from the planks, surfing, parasailing, jet skis and kayaks.','栈桥钓鱼、冲浪、拖伞、摩托艇和皮划艇。'),ulkSay('beach')],[])}
const ulkNews=L=>{if(!L.length)return;/* the wheel is on your own boat, the rest is a trip of its own */const w=L.includes('wheel'),o=L.length>1||!w;lvUp(tr(`Now open: ${ulkNames(L)}. ${o?'Look under More trips':'Tap the wheel on your own boat'}`,`新开放：${ulkNames(L)}。${o?'在“更多玩法”里':'在自己船上点舵轮'}`))};
// ── the page of special trips ── only what is open, and in a line or two what comes next
const ulkNext=()=>{const L=Object.keys(ULK.k).filter(k=>!ulkOpen(k)&&!ULK.k[k].soon),x=Math.min(...L.map(k=>ULK.k[k].xp||1e9)),o=[];if(L.includes('quick'))o.push(['quick']);const r=L.filter(k=>ULK.k[k].xp===x);if(r.length)o.push(r);if(L.includes('party'))o.push(['party']);return o};
const ulkNextHtml=()=>{const L=ulkNext();return L.length?`<h3>${tr('Opens next','接下来开放')}</h3><div class="rows ulkn">${L.map(q=>`<div class="row bx"><div><b>${ulkNames(q)}</b><small>${ulkSay(q[0])}</small></div></div>`).join('')}</div>`:''};
{const mp=miniPanel;miniPanel=B=>{mp(B);if(ULK.on&&!ulkOld(S)){for(const b of B.querySelectorAll('[data-mini]')){const q=ULK.of[b.dataset.mini];if(q&&!ulkOpen(q))b.closest('.row').remove()}for(const r of B.querySelectorAll('.rows'))if(!r.children.length){let e=r.previousElementSibling;while(e){const p=e.previousElementSibling,h=e.tagName==='H3';e.remove();if(h)break;e=p}r.remove()}B.insertAdjacentHTML('beforeend',ulkNextHtml())}};
 const gh=growHtml;growHtml=()=>gh()+ulkNextHtml();
 const tu=titleUi;titleUi=()=>{tu();const s=$('tmini').querySelector('small');if(s&&TT.on&&!ulkOpen('tuna'))s.textContent=ulkOpen('lobster')?tr('Diving, lobster, games','潜水、龙虾、小游戏'):ulkOpen('beach')?tr('Pier, beach, games','栈桥、海滩、小游戏'):ulkOpen('quick')?tr('Practice, games','练习、小游戏'):tr('Practice cast','练习抛竿')}}
// ───────── The first three trips ───────── one thing to aim for at a time. S.gl: l landed one, d stopped the bait at a depth, b changed the bait, s sold one, y bought something
const ULG=()=>[['l',tr('Land your first fish','钓上第一条鱼')],['db',tr('Change your bait, then tap a fish on the depth ruler','换一种饵，再点水深标尺上的鱼')],['sy',tr('Keep a fish to sell, then buy one thing at the tackle shop','留一条鱼卖掉，再去渔具店买一样东西')]];
const ulgS=()=>S.gl||(S.gl={}),ulgOk=g=>[...g[0]].every(c=>ulgS()[c]),ulgOn=()=>ULK.on&&!ulkOld(S)&&!S.prc&&S.tut?.st!=='skip',ulgNow=()=>ULG().find(g=>!ulgOk(g));
function ulgDid(c){if(!ulgOn()||ulgS()[c])return;const a=ULG().filter(ulgOk).length;S.gl[c]=1;if(ULG().filter(ulgOk).length>a){const n=ulgNow();lvUp(n?tr(`Goal done. Next: ${n[1]}`,`目标完成！下一个：${n[1]}`):tr('Goal done. You know the ropes now','目标完成！你已经上手了'))}}
const ulgHtml=()=>ulgOn()&&(ulgNow()||S.trips<4)?`<h3>${tr('Your first goals','新手目标')}</h3><div class="led">${ULG().map(g=>`<p class="lg ${ulgOk(g)?'good':g===ulgNow()||g[0]===ulgNow()?.[0]?'':'dim'}"><span>${ulgOk(g)?'✓ ':''}${g[1]}</span></p>`).join('')}</div>`:'';
{const rv=reviewHtml;reviewHtml=()=>{const h=rv(),g=h&&ulgHtml(),i=h.lastIndexOf('<div class="btns"><button class="go" data-rv="again"');return g&&i>0?h.slice(0,i)+g+h.slice(i):h};
 const se=settle;settle=k=>{const c=G.catch;se(k);if(c)ulgDid('l')};const dt0=dropTo;dropTo=(...a)=>{const r=dt0(...a);if(G.mode==='sink')ulgDid('d');return r};
 const ct=closeTrip;closeTrip=()=>{const r=ct();if(r?.weigh>0)ulgDid('s');return r};
 // a bait picked or a thing bought shows in the save
 const bt=()=>JSON.stringify([S.lure,S.tie||0]),ow=()=>JSON.stringify(S.own).length+Object.values(S.tk||{}).reduce((a,v)=>a+(+v[0]||0),0);let b0=bt(),o0=ow(),c0=S.cash;
 const sv=save;save=(...a)=>{if(ulgOn()&&!ulgOk(ULG()[2])||ulgOn()&&!ulgS().b){const b=bt(),o=ow();if(b!==b0&&G.on&&open)ulgDid('b');if(o>o0&&S.cash<c0)ulgDid('y');b0=b;o0=o;c0=S.cash}return sv(...a)};
 const of=openFish;openFish=(...a)=>{const r=of(...a),n=ulgOn()&&ulgNow(),lp=S.lp;b0=bt();o0=ow();c0=S.cash;if(G.on&&!S.prc){S.lp=Date.now();if(n&&n[0]!=='l')setTimeout(()=>G.on&&feed(tr(`Your goal: ${n[1]}`,`这次的目标：${n[1]}`)),2600);/* back after two weeks: the hints come along for the first fish */if(lp&&S.lp-lp>12096e5)tuBack(TUC)}return r}}
// ── buttons that arrive when they matter ── the first fish needs the cast, the reel and the view. They keep their places, so nothing jumps when they come
const ulkSt=()=>!ULK.on||ulkOld(S)||M.bt||S.prc||S.tut?.st==='skip'||(S.trips||0)>0?2:fishN()?1:0;
{const u=ui;ui=(...a)=>{const r=u(...a),s=G.on?ulkSt():2,c=document.body.classList;c.toggle('ulk0',s===0);c.toggle('ulk1',s<2);return r}}
// ───────── Help comes back ───────── two fish lost the same way in a row, or two weeks away: the lessons from the first trip return for that one thing and leave again once it goes well. Never for somebody who skipped them or wants fewer hints
const ULH={k:'',n:0};
function tuBack(L){if(TU.on||HL()||S.tips.off||S.prc||S.tut?.st==='skip'||!fishN())return false;const p={};for(const k of [...TUC,...TUX])p[k]=L.includes(k)?.45:.9;S.tut={st:'on',re:1,p,n:{},x:{look:2,drop:2,swing:2},q:0,fish:3,lost:0,ct:2,w:6};tuStart();return true}
function ulhMiss(k){if(TU.on)return;ULH.n=ULH.k===k?ULH.n+1:1;ULH.k=k;if(ULH.n>1&&tuBack([k])){ULH.n=0;setTimeout(()=>feed(({ease:tr('Twice the line was too tight. Watch for “Let go” on the next one','两次都是线太紧。下一条注意看“松手”'),reel:tr('Twice the line went slack. The next one gets a hint','两次都是线松了，下一条会提示你'),hook:tr('Two bites missed. The next one gets a hint','错过两次咬口，下一次会提示你'),wait:tr('Twice too early. The next one gets a hint','两次都太早了，下一次会提示你')})[k]),900)}}
{const ef=endFight;endFight=why=>{const h=!!G.F;ef(why);if(!h)return;const k={snap:'ease',toss:'ease',slack:'reel'}[why];k?ulhMiss(k):ULH.n=0};
 const hl=hkLog;hkLog=(r,b)=>{hl(r,b);if(r==='missed')ulhMiss('hook');else if(r==='early')ulhMiss('wait');else if(ULH.k==='hook'||ULH.k==='wait')ULH.n=0};
 const s1=settle;settle=k=>{s1(k);ULH.n=0};const td=tuDone;tuDone=()=>{if(!S.tut?.re)return td();tuEnd('done');say(tr('That’s it. You have it back.','就是这样，手感回来了。'))}}
document.head.append(Object.assign(document.createElement('style'),{textContent:'body.ulk1 :is(#stow,#banc),body.ulk0 :is(#bdeck,#bspot,#bag,#lf,#rg,#cmi,#cash2,#wx){visibility:hidden!important}'}));
