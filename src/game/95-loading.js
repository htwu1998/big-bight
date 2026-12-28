// ───────── While it loads ───────── the name of the game, and one thing worth knowing: what the settings can change, where to board which boat, what there is to do aboard. The same on every waiting picture
const LTC={set:['Settings','设置里可以改'],go:['Where to go','去哪儿玩'],av:['On the Avalon','阿瓦隆号上'],ol:['On the Olympic','奥林匹克号上'],pr:['On the pier','栈桥上'],bt:['On your boat','自己的船上'],fr:['With friends','和朋友一起'],sh:['Shops and gear','店和装备'],fi:['Fishing','钓鱼']};
// [where it belongs, English, 中文]
const LTT=[
 ['set','Text and voices each have their own language: read in one, listen in the other.','屏幕文字和人声可以分开选语言，比如看中文、听英文。'],
 ['set','Pounds and feet, kilos and meters, or jin and centimeters: pick your units.','单位可以换：磅和英尺、公斤和米，或者斤和厘米。'],
 ['set','Turn fishing tips down or off. Without them every fish earns 20% more XP.','钓鱼提示可以减少或关掉。不要提示时，每条鱼多得 20% 经验。'],
 ['set','View too fast or too slow? There are five speeds, and up and down can be swapped.','视角太快或太慢？有五档速度，上下方向也能反过来。'],
 ['set','Left-handed? Move the joystick to the right side, and make it as big as you like.','摇杆可以放左边或右边，还有四种大小。'],
 ['set','Switch on phone motion: flick the phone to cast, flick it up to set the hook.','打开“体感”，甩一下手机就能抛竿，往上一甩就是扬竿。'],
 ['set','The film on the way out can be switched off, and loading the boat and buying bait too.','出海短片、码头装船和买饵，都可以关掉，直接开钓。'],
 ['set','The captain’s stereo can be switched off there too.','不想听歌，可以关掉船长的音响。'],
 ['set','Is it jerky? Run the speed test, or pick simpler graphics.','画面卡？测一下运行速度，或者把画面调简单一点。'],
 ['set','Forgot how something works? You can start the beginner’s lesson again.','忘了怎么玩？新手教程可以重新开始。'],
 ['go','The Avalon anchors off Catalina. Fish there and she calls you over. Boarding is $500.','阿瓦隆号停在卡塔利娜岛外。去那里钓鱼，它会邀请你上船，船票 $500。'],
 ['go','For the Olympic, go to the Santa Monica Pier. A small boat takes you over for $30.','想上奥林匹克号，先去圣塔莫尼卡栈桥，花 $30 坐小船过去。'],
 ['go','No boat of your own? A party boat takes you to the islands for $40, crew included.','没有自己的船？花 $40 坐海钓包船出海，船员会帮你。'],
 ['go','On the lakes a pontoon party boat takes you out for $20, or paddle your own kayak.','去湖里可以花 $20 坐浮筒派对船，也可以划自己的皮划艇。'],
 ['go','Tahoe, Bigbear and four more lakes are on the map too. Tap “Lakes”.','地图上还有太浩湖、大熊湖等六个湖，点“湖泊”就能看到。'],
 ['go','Squid by lamplight, lobster pots, spearfishing, chasing tuna: they are all under the mini games.','灯光捞鱿鱼、收龙虾笼、潜水打鱼、追金枪鱼，都在小游戏里。'],
 ['av','Main deck: roulette, craps, slot machines and hold’em against the house.','主甲板有轮盘、花旗骰、老虎机和赌场德扑。'],
 ['av','Upstairs: mahjong, Dou Dizhu, Guandan, Texas hold’em, pool and pinball.','二楼有川麻、斗地主、掼蛋、德州扑克、台球和弹珠台。'],
 ['av','The hot tub, a bar and the telescope are on the top deck. The stars come out after dark.','最顶层有热水池、酒吧和望远镜，天黑以后看星星最清楚。'],
 ['av','Desserts tonight are by Makkie Mua. Sit down at the dining table and the waiter brings them.','今晚的甜品是 Makkie Mua 的，坐到餐桌边点单，服务员端过来。'],
 ['av','Fish you kept on this trip can be cooked for a tenth of the price.','这趟钓到的鱼可以让厨房做，只收一成加工费。'],
 ['av','At the dining table you eat first and pay later. Tip well and the waiter remembers you.','餐桌是先吃后付。小费给得多，下次服务员会记得你。'],
 ['av','Hold sprint on the jet ski to go flat out, but watch the fuel on the dashboard.','摩托艇按住冲刺会更快，记得看仪表盘上的油量。'],
 ['av','Foil boards lie on the stern platform. No engine: pump it to stay up.','船尾平台上放着水翼板，没有马达，靠自己踩着飞起来。'],
 ['av','Two jet skis wait at the stern. Walk all the way back and ride.','船尾停着两台摩托艇，一直走到最后面的平台就能骑。'],
 ['av','There are cabins below. Sleep till morning, or till night.','下面有客房，可以一觉睡到早上，也可以睡到晚上。'],
 ['av','A water slide starts on the upper deck, at the stern. Friends see you go in.','二楼船尾有滑梯，直接滑进海里，朋友也看得到。'],
 ['av','The swimwear shop is on the cabin deck, with a rack for men and a rack for women.','客房层有泳装店，男款女款分开挂，买了就能穿。'],
 ['av','The card room upstairs has a door on either side. Turn toward the bow for the foredeck.','二楼棋牌室两边都有侧门，出去往船头走就是前甲板。'],
 ['bt','A drone from the shop can film your boat from the air. Fly too far and it drops.','商店里有无人机，可以从空中拍船。飞太远会断线掉下来。'],
 ['av','Out of bait? The seller stands on the upper deck.','饵用完了？二楼有人卖饵。'],
 ['av','Your wristband is good for the whole trip: come and go as you like.','手环整趟有效，随时下去钓鱼，随时再上来。'],
 ['av','Step onto the dance floor and pick your moves, or scratch at the DJ’s desk.','走进舞池可以自己选舞步，也能去 DJ 台搓碟。'],
 ['ol','The casino is below deck. Take the escalator down at the stern.','赌场在甲板下面，从船尾的扶梯下去。'],
 ['ol','Try the water slide, the pool and the hot tubs before dinner.','晚饭前可以先玩滑水梯、泳池和热水池。'],
 ['ol','Claw machines and basketball hoops are toward the stern. What you win goes on the shelf.','靠船尾有娃娃机和投篮机，抓到的都会摆上战利品架。'],
 ['ol','Take the wheel and set the sails yourself, up at the bow.','去船头可以自己掌舵、升帆。'],
 ['pr','Surf the beach break, wakesurf, fly behind a boat, ride a jet ski or paddle a kayak: ask at the water sports desk.','冲浪、尾波冲浪、拖伞、摩托艇、皮划艇，都在水上运动柜台报名。'],
 ['pr','You can fish from the pier, too. No boat needed.','栈桥上也能直接钓鱼，不用船。'],
 ['bt','Put the rod away and the whole boat is yours: walk about, climb the ladder, open the fridge.','放下鱼竿就能在船上到处走，爬梯子上二楼，或者开冰箱。'],
 ['bt','Set the rod in a holder at the rail and stretch your legs. Run back when it bends.','鱼竿可以插在船边的架子上，竿子一弯就跑回来。'],
 ['bt','With friends aboard and no deckhand, you wash the deck together. Alone it cleans itself.','和朋友出海又没有水手时，大家一起冲甲板。一个人出海，甲板会自己变干净。'],
 ['set','Fish strength, your own strength and the two-speed lever can each be switched off.','鱼的力气、你的体力、两速拨杆，都可以单独关掉。'],
 ['bt','Name your boat in “My boats”, with a banner and lettering of your own.','“我的船”里可以给船起名字，还能换字体、加横幅。'],
 ['bt','Fly a drone from any boat and take pictures from the air.','在自己的船上可以放无人机，从天上拍照。'],
 ['bt','Tired? A drink or something to eat brings your strength back.','没力气了？喝点东西、吃点东西就会恢复。'],
 ['av','Dining with friends? There is one menu at the table: order, then hand it on, or ask for it.','和朋友一起用餐时，桌上只有一本菜单：点完递给下一位，没拿到也可以开口要。'],
 ['ol','The lift on the Olympic has four stops: the top deck, White Waves the restaurant, the casino, and the beach club at her stern, where the boat lies.','奥林匹克号的电梯有四站：顶层甲板、White Waves 餐厅、赌场、船尾的海滩俱乐部，小船也停在船尾。'],
 ['ol','White Waves on the Olympic: sit down by the window, and the private room is at the far end.','奥林匹克号的 White Waves 餐厅：靠窗的桌子可以坐，最里面还有包厢。'],
 ['ol','Tap the little map on a ship to see all her decks at once. Tap a deck to open it.','在船上点小地图，可以看到所有楼层，点哪一层就展开哪一层。'],
 ['ol','Both casino ships give you a membership card. It takes one cell in your backpack, and at home it earns nothing.','两条船的赌场都能办会员卡。卡在背包里占一格，放家里不积分。'],
 ['av','The Avalon’s casino card comes in colours: White, Blue, Green, Gold and Purple.','阿瓦隆号的赌场会员卡按颜色分等级：白、蓝、绿、金、紫。'],
 ['ol','The Olympic has a beach club at her stern: through the gate in the rail of the top deck, down a curved stair to the water, and off the ladder for a swim.','奥林匹克号船尾有海滩俱乐部：从顶层甲板船尾的小门下去，沿弧形楼梯走到水边，还能从泳梯下海游泳。'],
 ['av','The other guests aboard change with every visit.','阿瓦隆号上的客人每次登船都不一样。'],
 ['fr','Add a friend by link or by code, under “Friends”. You do not have to share a boat first.','在“朋友”里点“加好友”，发链接或输入好友码就行，不用先上同一条船。'],
 ['fr','Tap “Friends” to see who is online, and ask them along with one tap.','点“朋友”就能看到谁在线，一下就能约。'],
 ['fr','Friends can join you at sea: a small boat is free, a helicopter costs you $100.','已经出海也能叫朋友来：坐小船免费，坐直升机跳伞要花你 $100。'],
 ['fr','Everybody aboard shares one fish box.','一条船上的人共用一个鱼箱。'],
 ['fr','A friend’s fish is close? Take the net or the gaff and land it for them.','朋友的鱼快到船边了？拿上抄网或搭钩，帮他弄上来。'],
 ['fr','No deckhand and friends aboard: kept fish land on the deck, and any of you can box them.','船上有朋友、没有水手时，留下的鱼会掉在甲板上，谁都可以搬进鱼箱。'],
 ['fr','Take a picture together on the way in. Everyone picks a pose of their own.','返航到码头可以一起合照，每个人自己选动作。'],
 ['fr','Careful with the hose and the torch: your friends really get wet and dazzled.','水管和手电别乱照：朋友真的会被淋湿、被晃眼。'],
 ['sh','Drones are sold at Coast and Timber, in three sizes.','海岸与山林大卖场有三种无人机。'],
 ['sh','One lure rack at Coast and Timber is on sale every day.','海岸与山林大卖场每天都有一排假饵打折。'],
 ['sh','The crew at Bluewater Supply reties your knots for free.','深蓝海钓专营店可以免费帮你重新绑结。'],
 ['fi','Early and late in the day most fish bite best.','清早和傍晚，大多数鱼最肯咬。'],
 ['fi','When the line starts to scream, let it run. Reel when the fish rests.','鱼线吱吱叫时先让它跑，等它歇下来再收线。'],
 ['fi','Watch the birds. Where they dive, there is bait, and bigger fish below.','留意海鸟，它们往下扎的地方有小鱼，下面常有大鱼。']];
const LTS={on:0,c:0,seen:[],t:0,h:0};
// about where you are going first, then anything. None comes twice until they have all been shown
function ldNext(k){const n=LTT.length;if(LTS.seen.length>=n)LTS.seen=LTS.seen.slice(-4);const L=LTT.map((t,i)=>i).filter(i=>!LTS.seen.includes(i)),A=k&&LTS.c%2===0?L.filter(i=>LTT[i][0]===k):[];LTS.c++;const P=A.length?A:L,i=P[Math.random()*P.length|0];LTS.seen.push(i);return LTT[i]}
const ldHead=()=>{const e=el('div','ldn');e.append(el('b','',tr('Big Bight','开竿')),el('span','',tr('California Fishing','加州钓鱼记')));return e};
// a tip that changes while you wait. It stops by itself when its picture is gone
function ldTip(k){const e=el('div','ldt'),b=el('b'),p=el('p');e.append(b,p);LTS.c=0;const put=()=>{const t=ldNext(k);b.textContent=tr(...LTC[t[0]]);p.textContent=tr(t[1],t[2]);e.classList.remove('in');void e.offsetWidth;e.classList.add('in')};put();const iv=setInterval(()=>{if(!e.isConnected)return clearInterval(iv);put()},5200);e.addEventListener('click',v=>{v.stopPropagation();put()});return e}
// ── a picture for every other jump ── go = what takes you there, all in one step
async function ldRun(go,k,h){if(LTS.on)return go();LTS.on=1;const w=el('div');w.id='ldv';w.setAttribute('role','status');w.append(ldHead(),el('h2','',h||''),el('i'),ldTip(k));w.children[2].append(el('b'));for(const n of ['pointerdown','click','touchstart'])w.addEventListener(n,e=>e.stopPropagation());document.body.append(w);const T=performance.now(),fr=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(f);setTimeout(f,160)});
 try{await fr();await fr();w.classList.add('a');go()}catch(e){console.error(e)}
  // gone when everything for the trip is ready (99y-ready) and the picture behind it runs, and not before the tip can be read
 if(RDY.p&&G.on)await Promise.race([RDY.p,new Promise(r=>setTimeout(r,12000))]);const t1=performance.now();
 for(let i=0,ok=0;i<40&&ok<4&&performance.now()-t1<4000;i++){const t=performance.now();await fr();ok=performance.now()-t<70?ok+1:0}w.classList.add('b');const left=1500-(performance.now()-T);if(left>0)await new Promise(r=>setTimeout(r,left));LTS.on=0;w.classList.add('off');setTimeout(()=>w.remove(),320)}
const LTK={pier:'pr',star:'ol',partyyacht:'av',dive:'go',wake:'pr',sail:'pr',yak:'pr',jet:'pr',surf:'pr'};
{const m0=miniIn;miniIn=k=>{if(LTS.on||!R3||!LTK[k]||k==='dive'&&DV.go!==2/* only the page with the four dives, 82n2 */||k==='partyyacht'||k==='star')return m0(k);void ldRun(()=>m0(k),LTK[k],tr(...MINI[k].n))};
 // the boat over to the Olympic: only once nothing is left to ask
 const s0=msGo;msGo=gk=>{if(LTS.on||!R3||!(S.trip?.ms||S.cash>=MSFEE)||gk!==1&&gchGun()&&(MG.on||G.on)||typeof lzOk==='function'&&!lzOk('star'))return s0(gk);void ldRun(()=>s0(gk),'ol',tr(...MINI.star.n))};
 // out to a friend's boat, and out without the film
 const j0=joinBoat;joinBoat=bt=>{const b=boatsOut().find(x=>x.bt===bt);if(LTS.on||!R3||!b||b.ps.length>=b.max)return j0(bt);LTS.jn=1;void ldRun(()=>{LTS.jn=0;j0(bt);if(!M.bt&&netOk())netQuit()},'fr',tr('Out to your friend’s boat','正在去朋友的船'))};
 const r0=rideOut;rideOut=()=>{if(LTS.on||!R3||canFilm())return r0();void ldRun(r0,PLACES[S.place]?.sea?'bt':'fi',PLACES[S.place]?.n)};
 // the Avalon and the shops have pictures of their own: the name and the tip go on those
 const y0=ylShow;ylShow=(h,p)=>{const w=y0(h,p),q=w.querySelector('p');q.replaceWith(ldTip('av'));w.prepend(ldHead());w.append(w.querySelector('.ldt'));return w};
 const o0=shopIn;shopIn=k=>{const r=o0(k),w=$('shw');w.querySelectorAll('.ldn,.ldt').forEach(e=>e.remove());if(SH.on){w.append(ldTip('sh'));w.insertBefore(ldHead(),w.children[1])}return r};
 if(typeof lzShow==='function'){const z0=lzShow;lzShow=(k,t)=>{const v=z0(k,t),b=v.querySelector('.lzb');if(!v.querySelector('.ldt')){b.prepend(ldHead());b.append(ldTip(k==='star'||k==='home'?'ol':'av'))}return v}}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`.ldn{position:relative;display:grid;justify-items:center;gap:2px;color:#fff1dc;pointer-events:none}.ldn b{font:400 clamp(46px,13vh,84px)/1 Yellowtail,'Brush Script MT',cursive;text-shadow:0 .045em 0 #7a1f63,0 .1em .3em rgba(20,4,34,.5);transform:rotate(-4deg)}html:lang(zh-CN) .ldn b{font-family:'Ma Shan Zheng','STKaiti','KaiTi',cursive}.ldn span{font:700 clamp(15px,3.4vh,19px)/1.2 var(--cond),"PingFang SC","Noto Sans SC",sans-serif;opacity:.92}
.ldt{position:relative;display:grid;justify-items:center;gap:6px;width:min(560px,100%);min-height:86px;align-content:start;color:#fff;text-align:center;cursor:pointer}.ldt b{font:700 15px/1 Barlow,"PingFang SC","Noto Sans SC",sans-serif;color:#2a1140;background:#ffc46b;border-radius:8px;padding:6px 10px}.ldt p,#yld .ldt p,#shw .ldt p,#lzv .ldt p{margin:0;max-width:34em;font:600 17px/1.45 Barlow,"PingFang SC","Noto Sans SC",sans-serif;color:#fff;text-wrap:balance;text-shadow:0 1px 8px rgba(0,0,0,.6);min-height:0;opacity:1}#ldv .ldt,#yld .ldt,#shw .ldt{background:rgba(24,8,40,.55);border-radius:16px;padding:12px 18px 14px;box-sizing:border-box;min-height:92px;align-content:center;flex:none}#shw>*{flex:none}.ldt.in{animation:ldi .4s cubic-bezier(.2,.8,.3,1)}@keyframes ldi{from{opacity:0;transform:translateY(8px)}}
#ldv{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,3vh,20px);padding:18px calc(24px + env(safe-area-inset-right,0px)) calc(18px + env(safe-area-inset-bottom,0px)) calc(24px + env(safe-area-inset-left,0px));color:#fff;text-align:center;background:linear-gradient(#5b2a6e 0,#b2486b 38%,#f08a4b 72%,#1d5a74 72.200%,#0b2a3c 100%);transition:opacity .3s}#ldv .ldn b{font-size:clamp(64px,21vh,150px)}#ldv .ldt{margin-top:clamp(0px,2vh,18px)}#ldv.off{opacity:0;pointer-events:none}#ldv h2{margin:0;font:700 clamp(22px,5.400vh,32px)/1.1 var(--cond),"PingFang SC","Noto Sans SC",sans-serif;text-shadow:0 1px 10px rgba(20,4,34,.6)}#ldv>i{display:block;width:min(64vw,340px);height:8px;border-radius:4px;background:rgba(255,255,255,.28);overflow:hidden}#ldv>i b{display:block;height:100%;width:12%;border-radius:4px;background:#ff6a1c;transition:width .5s}#ldv.a>i b{width:70%}#ldv.b>i b{width:100%}
#yld{justify-content:flex-end;gap:12px;padding-bottom:calc(5vh + env(safe-area-inset-bottom,0px))!important}#yld .ldn{margin-bottom:auto;margin-top:calc(5vh + env(safe-area-inset-top,0px))}#yld h2{font-size:clamp(22px,5.400vh,34px)!important}
@media(max-height:460px){.ldn b{font-size:clamp(34px,15vh,60px)}#shw>u{display:none}#shw{gap:9px!important}.ldt p,#yld .ldt p,#shw .ldt p,#lzv .ldt p{font-size:16px}}@media(prefers-reduced-motion:reduce){.ldt.in{animation:none}}`}));
