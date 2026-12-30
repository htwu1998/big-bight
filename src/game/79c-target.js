// ───────── Pick a fish, get a plan: place, season, boat, rig and bait for each species ─────────
// gear: rod, reel, line, strength, knot, bait. The place and time are worked out from the same rules that decide the bites
const TGT={
yellowtail:['js','s8','braid',50,'sdjam','iron','Cast past the birds and wind the iron fast near the top.','朝有鸟的方向抛远一点，铁板贴着水面快收。'],
calico:['lb','sd','mono',20,'palomar','sardine','Fly-line a sardine along the kelp and turn its head right away.','沙丁鱼不加铅，沿着海藻边漂，中鱼后马上把它拉离海藻。'],
bluefin:['rr','l1','braid',80,'sdjam','jig','Drop a knife jig 100 to 250 feet after dark, or fish a flyer under a kite by day.','天黑后把铁板放到 100 到 250 英尺，白天可以用风筝挂飞鱼。'],
yellowfin:['js','l1','braid',50,'sdjam','sardine','Stay near the top in warm, clear water.','在温暖清澈的水里，守住上层。'],
wahoo:['js','s8','braid',50,'sdjam','iron','Cast iron past the paddy or the bank edge and wind as fast as you can. Those teeth wear a knot.','铁板抛过海藻团或浅滩边，能收多快收多快。它的牙很利，记得检查线结。'],
skipjack:['lb','sd','mono',20,'palomar','iron','Small iron wound fast through breaking fish.','小铁板，快速收过翻花的鱼群。'],
bluemarlin:['su','l3','mono',130,'uni','flyer','Warm cobalt water over the banks. Settle in, this one is measured in hours.','浅滩上方的深蓝暖水。坐稳了，这条鱼要耗很久。'],
trigger:['lb','sd','mono',20,'palomar','squid','Small squid next to kelp or rock, halfway down. It nibbles, so wait for weight.','海藻或礁石旁，中层放小块鱿鱼。它先小口啃，等到有分量再扬竿。'],
dorado:['lb','sd','mono',25,'sdjam','sardine','Find a drifting kelp paddy and pitch a live sardine next to it.','找一片漂浮的海藻，把活沙丁鱼抛到旁边。'],
wsb:['lb','sd','mono',30,'palomar','squid','Fish squid near the kelp in the dark, a few cranks off the bottom.','夜里在海藻边用鱿鱼，离底收几圈。'],
halibut:['lb','sd','mono',20,'sdjam','sardine','Drift a sardine over sand and let it eat for a second before you set.','在沙底上漂沙丁鱼，让它吃稳一秒再扬竿。'],
sheephead:['lb','sd','mono',30,'palomar','squid','Put squid right on the rocks and pull hard at the first dig.','鱿鱼直接放到礁石上，它第一下往下钻时要用力顶住。'],
barracuda:['lb','sd','mono',20,'palomar','iron','Steady wind near the surface. Watch those teeth.','贴着水面匀速收，小心它的牙。'],
bonito:['lb','sd','mono',20,'palomar','iron','Anything small and fast near the top.','上层，又小又快的都行。'],
sandbass:['lb','sd','mono',20,'palomar','squid','Bounce the sand beside structure in summer.','夏天，在结构旁边的沙底上点着走。'],
lingcod:['js','sd','braid',50,'palomar','jig','Drop a jig into the rocks, two cranks up, and hang on.','铁板放进礁石区，收两圈，然后抓稳。'],
vermilion:['lb','sd','mono',30,'palomar','squid','Squid strips on the bottom around rock.','礁石旁贴底放鱿鱼条。'],
copper:['lb','sd','mono',25,'palomar','squid','Rocky bottom and small strips of squid.','礁石底，用小条鱿鱼。'],
bocaccio:['lb','sd','mono',30,'palomar','jig','Work a jig from the bottom up 30 feet.','铁板从水底一直抽到离底 30 英尺。'],
whitefish:['lb','sd','mono',25,'palomar','squid','Gravel and rock edges with squid.','碎石和礁石边，用鱿鱼。'],
cabezon:['lb','sd','mono',25,'palomar','squid','Shallow rocks. It eats like a rock and pulls like one.','浅水礁石区。咬口很沉，拉力也很沉。'],
sculpin:['lb','sd','mono',15,'palomar','squid','Squid on the bottom at night. Mind the spines.','夜里贴底用鱿鱼，小心背刺。'],
opaleye:['lb','sd','mono',15,'palomar','squid','Tiny bait close to the kelp.','靠近海藻，用很小的饵。'],
leopard:['lb','sd','mono',20,'palomar','squid','Shallow sand in the evening with squid.','傍晚的浅沙底，用鱿鱼。'],
batray:['lb','sd','mono',30,'palomar','squid','Soft bottom at night. Bring patience.','夜里的软泥底，要有耐心。'],
thresher:['su','l3','mono',80,'uni','flyer','Slow and near the top. It whips the bait with its tail.','在上层放慢，它会先用尾巴抽饵。'],
mako:['su','l3','mono',100,'uni','flyer','Offshore, near the top. Let go when it jumps.','外海上层。它跳起来时要松手。'],
marlin:['su','l3','mono',100,'uni','flyer','Warm offshore water in late summer. Bow when it jumps.','夏末温暖的外海。它跳起来时要送竿。'],
swordfish:['dd','e2','braid',100,'palomar','sword','Drop to the bottom by day and watch for the softest tap.','白天放到海底，盯住最轻的那一下。'],
sablefish:['dd','e1','braid',80,'palomar','drop','As deep as you can go, right on the mud.','越深越好，直接贴着泥底。'],
opah:['dd','e2','braid',80,'palomar','jig','Halfway down over deep water. Stop the drop and wait.','深水的中层，停住线等它。'],
chilipepper:['dd','e1','braid',60,'palomar','drop','They school up. Drop right back after each one.','成群的鱼，钓上一条马上再放下去。'],
greenspotted:['dd','e1','braid',60,'palomar','drop','Deep rock, just off the bottom.','深水礁石，略微离底。'],
blackgill:['dd','e1','braid',60,'palomar','drop','Dark and deep on the slope.','又黑又深的斜坡。'],
largemouth:['mb','bc','fluoro',12,'palomar','swim','Slow swimbait along the weeds at first light.','天刚亮时，沿水草边慢收泳饵。'],
smallmouth:['ul','s3','mono',8,'palomar','worm','Rocky banks and cool water.','石岸，凉一点的水。'],
striper:['lb','sd','mono',20,'palomar','swim','Look for shad boiling in open water.','在开阔水面找翻花的小鱼群。'],
rainbow:['ul','s3','mono',6,'clinch','worm','Light line, cool mornings, top half of the lake.','细线，凉爽的早晨，湖的上半层。'],
brown:['ul','s3','mono',8,'palomar','spoon','Last light, deeper than the rainbows.','天快黑时，比虹鳟更深。'],
cutthroat:['ul','s3','mono',8,'palomar','spoon','Lift and drop a spoon in cool water.','在凉水里一提一放地用勺形饵。'],
mackinaw:['mb','bc','braid',20,'palomar','spoon','Go down past 100 feet and jig the bottom.','放到 100 英尺以下，在底层抽动。'],
kokanee:['ul','s3','mono',6,'palomar','spoon','Early, in open water, 30 to 80 feet down.','清早，湖心，水下 30 到 80 英尺。'],
crappie:['ul','s3','mono',4,'clinch','worm','Brush and evening light. Go easy, the mouth tears.','傍晚的树枝丛边。轻一点，它的嘴很薄。'],
bluegill:['ul','s3','mono',4,'clinch','worm','Warm shallows and half a worm.','温暖的浅水，半条蚯蚓。'],
sacperch:['ul','s3','mono',4,'clinch','worm','Weed edges with a small worm.','水草边，用小段蚯蚓。'],
channel:['lb','sd','mono',20,'palomar','cut','Stinky bait on the bottom after dark.','天黑后，贴底放味道重的饵。'],
bluecat:['lb','sd','mono',30,'palomar','cut','Big bait, deep water, long waits.','大饵，深水，慢慢等。'],
carp:['mb','s3','mono',12,'palomar','worm','Quiet shallows. They feel everything.','安静的浅水，它什么都感觉得到。']};
const TIPT=k=>tr(TGT[k][6],TGT[k][7]);const seaFish=k=>placesOf(k).some(p=>p.sea);
// first and last month people really go for each one off Southern California (rockfish boats run April to December)
const TMO={wahoo:[6,10],skipjack:[6,9],bluemarlin:[7,9],trigger:[5,10],yellowtail:[3,9],calico:[4,9],bluefin:[4,10],yellowfin:[6,9],dorado:[6,9],wsb:[2,6],halibut:[2,6],barracuda:[4,8],bonito:[5,10],sandbass:[5,7],leopard:[4,8],batray:[4,8],thresher:[3,6],mako:[5,9],marlin:[7,9],swordfish:[6,10],opah:[6,9]};for(const k of 'sheephead lingcod vermilion copper bocaccio cabezon whitefish sculpin chilipepper greenspotted blackgill sablefish'.split(' '))TMO[k]=[3,11];
// the exact lure, and the line setup for bait
const TGI={yellowtail:'iron_light.1.mw',bluefin:'jig_knife.2.gl',barracuda:'iron_light.0.ch',bonito:'iron_light.0.bw',wahoo:'iron_light.1.ch',skipjack:'iron_light.0.ch',bluemarlin:'flyer_rubber.1.na',lingcod:'jig_flat.1.gl',bocaccio:'jig_slow.1.pk',opah:'jig_knife.1.gl',thresher:'flyer_rubber.1.na',mako:'flyer_rubber.1.na',marlin:'flyer_rubber.1.na',largemouth:'swim_paddle.1.bb',striper:'swim_paddle.1.sh',brown:'spoon_caster.1.gd',cutthroat:'spoon_caster.1.ch',mackinaw:'spoon_flutter.1.gl',kokanee:'spoon_caster.0.pk',swordfish:'b_sword'};
const TSU={calico:['fly',1],dorado:['fly',1],trigger:['slide',1],yellowfin:['fly',1],halibut:['slide',2],wsb:['slide',2],sheephead:['drop',4],vermilion:['drop',8],copper:['drop',8],whitefish:['drop',8],cabezon:['drop',4],sculpin:['drop',4],sandbass:['slide',2],opaleye:['fly',1],leopard:['slide',2],batray:['slide',4],rainbow:['split',.125],crappie:['bob',.125],bluegill:['bob',.125],smallmouth:['drop',.25],sacperch:['split',.125],carp:['fly',.125],channel:['slide',1],bluecat:['slide',1]};
const PLN={};
const canGo=k=>!onlyVis(k)||OCEAN().e>0;
function bestPlan(k){const PK=k+ocKey();if(PLN[PK])return PLN[PK];const g=TGT[k],lu=g[5];let b=null;for(const P0 of placesOf(k))SPOTS[P0.id].forEach((s,i)=>{const P=placeAt(P0.id,i);if(!fishOf(P)[k])return;const [m0,m1]=tmo(k),fame=P0.goal[0]===k?1.35:1;for(let m=m0;m<=m1;m++){const wt=tempAt(P0.id,m);if(tempFit(k,wt)<.3)continue;const w={water:wt,wind:CLIME[P0.id][2]*.7*shelter({dir:285},s),cover:.3,rain:0};for(const h of HOURS)for(let z=0;z<4;z++){let sum=0,me=0;for(const p of presence(z,P,w,h[0])){const a=p.v*((SP[p.k].like[lu]||0)+.01);sum+=a;if(p.k===k)me=a}if(!me)continue;const v=(me/sum*(1-Math.exp(-sum/3.2))+me*.004)*fame;if(!b||v>b.v)b={v,id:P0.id,i,m,h:h[0],z,deep:!!P.deep}}}});return PLN[PK]=b}
const planRig=k=>{const g=TGT[k];return{rod:g[0],reel:g[1],line:g[2],lb:g[3],knot:g[4],join:'fg',drag:.3,cond:1}};
// what is missing from your locker. A party boat lends the basic deep-drop outfit
function planNeeds(k,deep=bestPlan(k).deep){const g=TGT[k],o=[],lend=deep&&!hasPower();for(const [t,j,D] of [['rods',0,RODS],['reels',1,REELS],['lines',2,LINES],['lures',5,LURES]]){const id=g[j];if(t==='lures'){const it=TGI[k]||famDef(id),n=2;if(famStock(id).length||it.startsWith('b_')&&!gPrice(it))continue;o.push({t,id,x:{n:gName(it)},c:gPrice(it)*(NB[it]?1:n),it,n:NB[it]?NB[it][4]:n});continue}if(S.own[t].includes(id)||lend&&(id==='dd'||id==='e1'||t==='lines'))continue;o.push({t,id,x:D[id],c:D[id].cost})}return o}
const rentOf=c=>Math.max(5,Math.round(c*.1/5)*5);
function usePlan(k,how){const b=bestPlan(k),g=TGT[k],key=b.deep?'deep':PLACES[b.id].sea?'sea':'lake',need=planNeeds(k),cost=need.reduce((a,n)=>a+(n.t==='lures'?(how==='own'?0:n.c):how==='buy'?n.c:how==='rent'?rentOf(n.c):0),0);if(how!=='own'&&S.cash<cost)return say(tr(`That takes ${money(cost)}.`,`需要 ${money(cost)}。`)+tpuTip());planGear(k,how,key,need,cost);
 S.place=b.id;S.spot[b.id]=b.i;chartIt(b.id,b.i);S.month=b.m;S.hour=b.h;S.sky='auto';if(b.deep&&!hasPower()){S.boat='party';S.capk='sal'}S.tgt=k;S.planned=1;cost?snd.cash():snd.click();save();if(!$('mapv').hidden)choose(S.place,1);chrome();renderPanel();say(how==='rent'?tr('Rented for this trip. You are set.','已租好这趟的装备，准备出发。'):tr('Plan set. Cast off when you are ready.','行程排好了，随时可以出发。'))}
// the closest you own, when the right one is not in your locker
const planNear=(D,own,id,f)=>{const L=own.filter(q=>D[q]&&(D[q].type==='power')===(D[id].type==='power'));return(L.length?L:own.filter(q=>D[q])).reduce((p,q)=>Math.abs(Math.log(D[q][f]/D[id][f]))<Math.abs(Math.log(D[p][f]/D[id][f]))?q:p)};
// put the outfit for a fish onto the lake, sea or deep rig: bought, rented for the trip, or as near as your own gear gets
function planGear(k,how,key,need,cost){const g=TGT[k];if(!G.on)rentBack(1);
 need.forEach(n=>{if(n.t==='lures'){if(how!=='own')addStock(n.it,n.n)}else if(how==='buy')S.own[n.t].push(n.id)});if(TSU[k])S.su={...S.su,[g[5]]:TSU[k]};const old=JSON.parse(JSON.stringify(S.rig[key])),oldL=S.lure[key];S.cash-=cost;const r=planRig(k);if(how==='own'){const c=S.rig[key];c.rod=need.some(n=>n.t==='rods')?planNear(RODS,S.own.rods,r.rod,'lift'):r.rod;c.cond=1;c.reel=need.some(n=>n.t==='reels')?planNear(REELS,S.own.reels,r.reel,'drag'):r.reel;if(!need.some(n=>n.t==='lines'))c.line=r.line;const [a,z]=RODS[c.rod].line;c.lb=TESTS.filter(t=>t>=a&&t<=z).reduce((p,t)=>Math.abs(t-r.lb)<Math.abs(p-r.lb)?t:p);c.knot=r.knot;if(!need.some(n=>n.t==='lures'))S.lure[key]=g[5];else S.lure[key]=Object.keys(LURES).filter(l=>lureKey(l)===key&&ownsFam(l)).sort((p,q)=>(SP[k].like[q]||0)-(SP[k].like[p]||0))[0]||oldL}else{S.rig[key]=r;S.lure[key]=g[5]}{const f=S.lure[key],w=TGI[k];S.tie={...S.tie,[key]:w&&gFam(w)===f&&stock(w)>0?w:famStock(f)[0]||famDef(f)}}
 if(how==='rent'&&need.length)S.rent={key,old,lure:oldL,paid:need.reduce((a,n)=>a+(n.t==='lures'?0:rentOf(n.c)),0)};}
// rented gear goes back at the end of the trip, or for a refund if you never left the dock
function rentBack(undo){const r=S.rent;if(!r)return;delete S.rent;S.rig[r.key]=r.old;S.lure[r.key]=r.lure;if(undo&&!r.out)S.cash+=r.paid;save()}
const unrented=s=>{if(!s.rent)return s;const o=JSON.parse(JSON.stringify(s)),r=o.rent;o.rig[r.key]=r.old;o.lure[r.key]=r.lure;return o};
function targetHtml(){const sea=!!PLACES[S.place].sea,L=Object.keys(TGT).filter(k=>seaFish(k)===sea&&canGo(k)),k=L.includes(S.tgt)?S.tgt:'';const P0=allFish(S.place),K0=kindsAt(S.place),nH=K0.length,PR=K0.filter(f=>!TGT[f]);let h=`<h3>${tr('What do you want to catch?','想钓什么？')} <small>${tr(`${nH} kinds here`,`这里有 ${nH} 种`)}</small></h3><div class="tg">${`<button data-tgt="-" aria-pressed="${!k}"><i>?</i><b>${tr('Anything','都可以')}</b></button>`+(H=>[...H.filter(f=>P0[f]),...PR.map(f=>'!'+f),'|',...H.filter(f=>!P0[f])].map((f,i)=>f==='|'?`<span class="tgl">${tr('Other places','其他地方')}</span>`:f[0]==='!'?`<button class="prt" disabled><canvas data-f="${f.slice(1)}" data-c="1"></canvas><b>${SP[f.slice(1)].n}</b><small>${tr('Protected','受保护')}</small></button>`:`<button data-tgt="${f}" aria-pressed="${f===k}"><canvas data-f="${f}" data-c="1"></canvas><b>${SP[f].alt&&LANG!=='zh'&&SP[f].alt.length<SP[f].n.length-4?SP[f].alt:SP[f].n.replace(/^(California|Pacific|Common|Shortfin|Barred|Black|Lahontan) (.)/,(m,a,b)=>b.toUpperCase())}</b></button>`).join(''))(L)}</div>${PR.length?`<p class="note" style="margin:6px 0 0">${PR.map((f,i)=>i&&LANG!=='zh'?lc(SP[f].n):SP[f].n).join(tr(' and ','和'))}${tr(': ','：')}${protTxt()[0].toLowerCase()+protTxt().slice(1)}${tr('.','。')}</p>`:''}`;if(!k)return h;
 const b=bestPlan(k),P=placeAt(b.id,b.i),g=TGT[k],need=planNeeds(k),tot=need.reduce((a,n)=>a+n.c,0),rent=need.reduce((a,n)=>a+(n.t==='lures'?n.c:rentOf(n.c)),0),hr=HOURS.find(x=>x[0]===b.h)[1],on=S.place===b.id&&S.spot[b.id]===b.i&&S.month===b.m&&curLure()===g[5]&&RIG().rod===g[0];const li=(t,v)=>`<p><span>${t}</span><b>${v}</b></p>`;
 h+=`<div class="plan"><p class="tp">${TIPT(k)}</p>${li(tr('Where','地点'),`${PLACES[b.id].s}<br>${P.sp.n}`)}${li(tr('Face','朝向'),`${zoneNames(P)[b.z]}, ${uv('f',zoneFt(b.z,P))}${tr(' deep','深')}`)}${li(tr('Best season','最佳季节'),`${monthTxt(b.m)}${tr(', ','，')}${LANG==='zh'?hr:hr.toLowerCase()}`)}${TROPH.includes(k)?li(tr('Odds','把握'),tr(`${Math.round(showChance(k,b.id,b.m)*100)}% chance they show up`,`${Math.round(showChance(k,b.id,b.m)*100)}% 的机会遇到`)):''}${li(tr('Rod and reel','竿和轮'),`${RODS[g[0]].n}${tr(', ','，')}${LANG==='zh'?REELS[g[1]].n:lc(REELS[g[1]].n)}`)}${li(tr('Line','线'),`${uv('w',g[3])} ${LANG==='zh'?LINES[g[2]].n:lc(LINES[g[2]].n)}${g[2]==='braid'?tr(', fluorocarbon leader','，碳素前导'):''}`)}${li(tr('Knot and bait','结和饵'),`${KNOTS[g[4]].n}${tr(', ','，')}${TGI[k]?(LANG==='zh'?gName(TGI[k]):lc(gName(TGI[k]))):LANG==='zh'?LURES[g[5]].n:lc(LURES[g[5]].n)}`)}`;
 if(on)return h+`<p class="ok">${tr('This plan is set.','这套行程已设好。')}</p></div>`;if(need.length)h+=`<p class="tp">${tr('Not in your locker yet: ','你还没有：')}${need.map(n=>LANG==='zh'?n.x.n:lc(n.x.n)).join(tr(', ','、'))}.</p>`.replace(/。?\.<\/p>$/,LANG==='zh'?'。</p>':'.</p>');
 return h+`<div class="btns">${need.length?`<button class="go" data-plan="rent">${tr(`Rent it, ${money(rent)}`,`租用，${money(rent)}`)}</button><button class="go alt" data-plan="buy" ${S.cash<tot?'disabled':''}>${tr(`Buy it, ${money(tot)}`,`买下，${money(tot)}`)}</button><button class="go alt" data-plan="own">${tr('Use my own gear','用自己的装备')}</button>`:`<button class="go" data-plan="own">${tr('Use this plan','用这套行程')}</button>`}</div></div>`}
