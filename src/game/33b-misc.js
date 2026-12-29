// ───────── Misc gear: coolers, kill bags, gaffs, a net, storage, tools, and what a trip uses up ─────────
// The brand names are playful hints at the real makers, not the real names (owner's call). The prices follow the real ones.
// What you keep lives in S.own.misc, the way dive gear lives in S.own.dv. What a trip uses up is counted in S.misc.
// cap = pounds of fish it keeps cold. A 10 lb bag of ice covers 50 lb of fish, and fish on ice sell for 15% more (the same 15% a good boat box gives, and the two stack).
const MSCAT={
cool52:{n:'Arktic 52 Ultra-Light cooler',z:'Arktic 52 超轻冷藏箱',c:229,cap:50,d:'Rotomolded, 52 qt. Keeps about 50 lb of fish cold.',dz:'滚塑成型，52 夸脱。能冰镇约 50 磅鱼。'},
cool65:{n:'Angel 65 cooler',z:'Angel 65 冷藏箱',c:300,cap:65,d:'Rotomolded, 65 qt, and the ice in it lasts for days. Keeps about 65 lb of fish cold.',dz:'滚塑成型，65 夸脱，里面的冰能撑好几天。能冰镇约 65 磅鱼。'},
cool45:{n:'Yowie Tundra 45 cooler',z:'Yowie Tundra 45 冷藏箱',c:325,cap:45,d:'The famous one. Bear-proof, near indestructible, and priced like it. Keeps about 45 lb of fish cold.',dz:'大名鼎鼎的那一款。防熊，几乎摔不坏，价格也摆在那儿。能冰镇约 45 磅鱼。'},
bag48:{n:'Insulated kill bag, 20×48 in',z:'保温鱼获袋，20×48 英寸',c:245,cap:90,d:'Lies flat on the deck and swallows a tuna no hard box would take. Keeps about 90 lb of fish cold.',dz:'平铺在甲板上，硬箱装不下的金枪鱼它能吞下去。能冰镇约 90 磅鱼。'},
bag90:{n:'Insulated kill bag, 42×90 in',z:'保温鱼获袋，42×90 英寸',c:645,cap:350,d:'The big-boat bag, 475 qt. A whole day of cows fits in it. Keeps about 350 lb of fish cold.',dz:'大船用的袋子，475 夸脱。一整天的大家伙都装得下。能冰镇约 350 磅鱼。'},
gaff4:{n:'AFTKO Taper-Tip gaff, 4 ft',z:'AFTKO 搭钩，4 英尺',c:105,d:'For fish of 10 lb and up: you can land one from 13 ft of line out instead of 9, so it spends less time at the side of the boat.',dz:'10 磅以上的鱼用：线还剩 13 英尺时就能搭上钩，不必等到 9 英尺，鱼在船边折腾的时间短了。'},
gaffly:{n:'AFTKO flying gaff',z:'AFTKO 飞钩',c:390,d:'For fish of 50 lb and up: land one from 16½ ft of line out. The head breaks away on a rope, so a green cow cannot tear the pole out of your hands.',dz:'50 磅以上的鱼用：线还剩 16.5 英尺时就能下钩。钩头会脱开系在绳子上，没累透的大家伙也夺不走杆子。'},
net:{n:'ProMesh landing net',z:'ProMesh 抄网',c:110,d:'A 22×24 in hoop on a 48 in handle, the party-boat standard. For fish under 10 lb: land one from 11½ ft of line out instead of 9, and a net is the kind way to let one go.',dz:'22×24 英寸的网圈，48 英寸的柄，包船上的标准装备。10 磅以下的鱼：线还剩 11.5 英尺时就能抄上来，放流时也温柔些。'},
tray:{n:'Plan-O StowAway 3700 trays, 4-pack',z:'Plan-O 3700 收纳盒，四盒装',c:35,d:'Four trays for your lures and baits. Every slot in your pack carries half again as many of each.',dz:'四个装假饵和活饵的盒子。背包里每一格能多带一半。'},
tbag:{n:'Shrimpo Baltica tackle bag, large',z:'Shrimpo Baltica 大号渔具包',c:150,d:'A big soft bag with four trays in it. Every slot in your pack carries twice as many lures and baits. Covers the tray bonus too.',dz:'带四个盒子的大软包。背包里每一格能带两倍的假饵和活饵，收纳盒的加成也包含在内。'},
scale:{n:'BogaGrasp Model 130',z:'BogaGrasp 130 控鱼器',c:165,d:'A lip grip with a 30 lb scale built in, the certified kind. Fish you land while you own it are weighed on it, and the weight in your logbook gets a ✓.',dz:'带 30 磅秤的控鱼器，认证级的那种。拥有它时钓上的鱼都用它称，图鉴里的重量会带上一个 ✓。'},
tank19:{n:'Angel live bait cooler, 19 qt',z:'Angel 活饵冷藏箱，19 夸脱',c:110,d:'A cooler with an aerator, for bait you catch yourself. Your bait tank holds 60 more. Only the biggest tank you own counts.',dz:'带增氧泵的冷藏箱，装自己抓的活饵。活饵箱多装 60 条。只按你拥有的最大一个算。'},
tank24:{n:'Angler bait tank, 24 gal',z:'Angler 活饵箱，24 加仑',c:170,d:'A round 24 gallon tank. Your bait tank holds 150 more. Only the biggest tank you own counts.',dz:'圆形的 24 加仑活饵箱。活饵箱多装 150 条。只按你拥有的最大一个算。'},
pliers:{n:'Riptide split-ring pliers',z:'Riptide 开口环钳',c:30,d:'For split rings and jig hooks at the rail. No stat — just the right tool, where the cheap ones bend.',dz:'在船边换开口环和铁板钩用。没有加成——就是一把趁手的工具，便宜的会弯。'},
pliers2:{n:'Van Steel titanium pliers',z:'Van Steel 钛合金钳',c:400,d:'Titanium, with a sheath and a lanyard. Never rusts, never bends. Pure flex — no stat at all.',dz:'钛合金，带鞘和挂绳。永不生锈，永不变形。纯粹的排面——没有任何加成。'},
knife:{n:'Dexterr 7 in fillet knife',z:'Dexterr 7 英寸鱼片刀',c:14,d:'The dock-standard workhorse, thin and flexible. No stat — the fish tastes the same, it just comes apart cleaner.',dz:'码头上的标准工作刀，薄而韧。没有加成——鱼的味道一样，只是片得更利落。'},
ice:{n:'Bagged ice, 10 lb',z:'袋装冰，10 磅',c:3,use:1,d:'One bag covers 50 lb of fish in your cooler or kill bag. Used up as the fish come aboard.',dz:'一袋能冰 50 磅鱼，放进冷藏箱或鱼获袋里。鱼上船时慢慢用掉。'},
chum:{n:'Frozen chum block, 7 lb',z:'冻雾饵块，7 磅',c:9,use:1,d:'Use one on a trip and the bites come about 30% faster for the rest of it.',dz:'一趟行程用一块，剩下的时间里鱼口快大约三成。'}};
const msOwn=()=>(S.own.misc||(S.own.misc=[])),msHas=k=>msOwn().includes(k);
const msBag=()=>{if(!S.misc||typeof S.misc!=='object')S.misc={ice:0,chum:0};return S.misc},msCnt=k=>msBag()[k]||0;
function msBuy(k){const q=MSCAT[k];if(!q||q.use||msHas(k)||S.cash<q.c)return false;S.cash-=q.c;msOwn().push(k);snd.cash();save();return true}
function msStock(k,n=1){const q=MSCAT[k];if(!q||!q.use||S.cash<q.c*n)return false;S.cash-=q.c*n;const b=msBag();b[k]=(b[k]||0)+n;snd.cash();save();return true}
// ── cold storage ── your biggest cooler or kill bag is the one the fish go in
const msCap=()=>msOwn().reduce((a,k)=>Math.max(a,MSCAT[k]?.cap||0),0);
// how much of this fish (lb) goes on your ice: room left in the box, and ice left to cover it
function msCold(w){if(!S.trip)return 0;const cap=msCap();if(!cap)return 0;const used=S.trip.icedW||0;return clamp(Math.min(w,cap-used,((S.trip.iceUsed||0)+msCnt('ice'))*50-used),0,w)}
// the fish is kept: put its iced weight on the trip and use up bags as they are covered
function msIced(c){if(!S.trip||!c.iced)return;S.trip.icedW=(S.trip.icedW||0)+c.iced;const need=Math.ceil(S.trip.icedW/50),b=msBag();while((S.trip.iceUsed||0)<need&&(b.ice||0)>0){b.ice--;S.trip.iceUsed=(S.trip.iceUsed||0)+1}}
// ── at the rail ── a longer tool means the fish can come aboard with more line still out (the fight reads q.gaff, 9 ft with bare hands)
const msGaff=w=>msHas('gaffly')&&w>=50?16.5:msHas('gaff4')&&w>=10?13:msHas('net')&&w<10?11.5:0;
// ── carrying more ── storage raises what each pack slot holds (81k1 pkMax reads this); a bigger bait tank raises the tank (79a reads this)
const msStoreMul=()=>msHas('tbag')?2:msHas('tray')?1.5:1;
const msTankCap=()=>(typeof TANK!=='undefined'?TANK:200)+(msHas('tank24')?150:msHas('tank19')?60:0);
// ── chum ── one block a trip, set on this trip or marked for the next one (79e spends the mark when the trip starts)
function msChum(){if(S.trip){if(S.trip.chum||msCnt('chum')<1)return false;msBag().chum--;S.trip.chum=1}else{if(S.chumNext||msCnt('chum')<1)return false;S.chumNext=1}save();return true}
// ── the shop tab ──
const MSSEC=[['cold','Cold storage','冷藏'],['land','At the rail','船边'],['carry','Storage and bait tanks','收纳和活饵箱'],['tool','Tools','工具'],['use','Ice and chum','冰和雾饵']];
const MSIN={cold:['cool52','cool65','cool45','bag48','bag90'],land:['gaff4','gaffly','net'],carry:['tray','tbag','tank19','tank24'],tool:['scale','pliers','pliers2','knife'],use:['ice','chum']};
function msRow(k){const q=MSCAT[k];if(q.use){const n=msCnt(k);return`<div class="row bt"><span class="big">${k==='ice'?'10 lb':'7 lb'}</span><div><b>${tr(q.n,q.z)}</b><small>${tr(q.d,q.dz)}</small><small class="st">${n?tr(`You have ${n}`,`你有 ${n} 个`):tr('None yet','还没有')}</small></div><div class="col"><button class="go" data-msc="stock:${k}" ${S.cash<q.c?'disabled':''}>${money(q.c)}</button><button class="go alt" data-msc="stock3:${k}" ${S.cash<q.c*3?'disabled':''}>${tr(`3 for ${money(q.c*3)}`,`3 个 ${money(q.c*3)}`)}</button></div></div>`}
 const has=msHas(k);return`<div class="row bt ${has?'on':''}"><span class="big">${q.cap?tr(`${q.cap} lb`,`${q.cap} 磅`):k==='gaffly'?'16½ ft':k==='gaff4'?'13 ft':k==='net'?'11½ ft':k==='tray'?'×1.5':k==='tbag'?'×2':k==='tank19'?'+60':k==='tank24'?'+150':k==='scale'?'✓':''}</span><div><b>${tr(q.n,q.z)}</b><small>${tr(q.d,q.dz)}</small></div>${has?`<b>${tr('Yours','已拥有')}</b>`:`<button class="go" data-msc="buy:${k}" ${S.cash<q.c?'disabled':''}>${money(q.c)}</button>`}</div>`}
function msHtml(){let h=`<p class="note" style="margin:0 0 10px">${tr('The rest of the gear wall: what the fish go in, what brings them over the rail, and what a trip uses up.','渔具墙的其余部分：鱼装在哪里、靠什么上船、一趟行程会用掉什么。')}</p>`;
 for(const [sk,sn,sz] of MSSEC){h+=`<h3>${tr(sn,sz)}</h3><div class="rows">${MSIN[sk].map(msRow).join('')}</div>`;
  if(sk==='cold')h+=`<p class="note">${tr('Fish on ice sell for 15% more, on top of any boat fish-box bonus. Ice is used up as fish come aboard: one 10 lb bag covers 50 lb of fish, and your biggest cooler or kill bag caps how much can be on ice at once. Fish past that sell for the plain price.','上了冰的鱼多卖 15%，和船上鱼箱的加成叠加。冰在鱼上船时用掉：一袋 10 磅冰盖 50 磅鱼，你最大的冷藏箱或鱼获袋决定同时能上冰的量。超出的按平常价格卖。')}${S.trip&&msCap()?`<br>${tr(`On ice so far this trip: ${Math.round(S.trip.icedW||0)} of ${msCap()} lb.`,`这一趟已上冰：${Math.round(S.trip.icedW||0)} / ${msCap()} 磅。`)}`:''}</p>`;
  if(sk==='use'){const on=S.trip?.chum,next=!S.trip&&S.chumNext;h+=`<div class="btns">${on?`<b class="tied">${tr('A chum block is in the water on this trip','这一趟已经下了雾饵')}</b>`:next?`<button class="go alt" data-msc="chum">${tr('Marked for the next trip — tap to unmark','已标记下一趟用——点一下取消')}</button>`:`<button class="go alt" data-msc="chum" ${msCnt('chum')<1?'disabled':''}>${S.trip?tr('Use a chum block on this trip','这一趟用一块雾饵'):tr('Take a chum block on the next trip','下一趟带一块雾饵')}</button>`}</div>`}}
 return h}
function miscAct(d){const [a,k]=d.msc.split(':');let ok=0;
 if(a==='buy')ok=msBuy(k);else if(a==='stock')ok=msStock(k,1);else if(a==='stock3')ok=msStock(k,3);
 else if(d.msc==='chum'){if(!S.trip&&S.chumNext){S.chumNext=0;save();ok=1}else ok=msChum();if(ok)snd.click()}
 if(ok){save();chrome()}renderPanel()}
