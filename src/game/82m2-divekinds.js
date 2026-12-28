// ───────── The four dives and what you take along ───────── (Nick, Dec 27: diving trips with a few options, and spearfishing gear with options). This file is the lists and the rules, 82n plays the dive, 82n2 is the page and the shop, 99x2 dives from a boat with friends
// W: the water (DVS.W in 82m). T: seconds. at: kinds of spots it can be done from a boat. c: what the trip costs by itself, cb: from your own boat. fish: [how many, shallowest, deepest, where], left out = DVF's own
const DVK={
 kelp:{n:['Kelp forest','海藻森林'],s:['One breath','一口气'],d:['Shafts of sun, and bass between the stalks. The easiest place to start.','阳光从海藻间照下来，海鲈就在藤蔓之间。最适合入门。'],de:[10,60],ulk:'dive',W:DVW0,T:360,at:['front','cove','back','end'],c:0,cb:0},
 night:{n:['Lobster at night','夜潜抓龙虾'],s:['One breath, a torch','一口气，带手电'],d:['No spear: California lobster is taken by hand. Find them with the torch, grab before they shoot off, and gauge every one.','不用鱼枪：加州规定龙虾只能徒手抓。用手电找，趁它没弹走一把抓住，每只都要量。'],de:[15,40],ulk:'dive',W:{b:-5.2,sl:.24,lo:-12.5,sn:11,rk:40,gr:420,kp:6,day:.05,tor:1},T:300,at:['front','cove','back','end'],c:12,cb:0,hand:1,dark:1,fish:{sculpin:[4,4,13,'rock'],opaleye:[5,3,9,'rock'],garibaldi:[2,3,9,'rock'],calico:[3,4,10,'kelp']}},
 reef:{n:['Deep reef and wreck','深礁与沉船'],s:['Tank','背气瓶'],d:['Rockfish, lingcod and big sheephead around a sunken fishing boat. Come up slowly, with a safety stop on the way.','沉船周围有石斑、灵鳕和大羊头鱼。上浮要慢，路上要做安全停留。'],de:[50,100],ulk:'dive2',W:{b:-15.5,sl:.42,lo:-30,sn:9,rk:38,big:1.35,gr:420,kp:0,day:.92,tor:.5,wreck:1},T:600,at:['front','back','end','reef'],c:60,cb:25,tank:1,fish:{lingcod:[4,15,30,'rock'],copper:[5,15,30,'rock'],vermilion:[5,16,30,'rock'],sheephead:[4,14,25,'rock'],cabezon:[2,14,26,'rock'],whitefish:[5,16,28,'sand'],halibut:[3,16,30,'sand'],sculpin:[3,14,28,'rock'],wsb:[2,13,20,'rock'],gsb:[1,15,26,'rock']},any:['copper','vermilion','lingcod','sheephead','sculpin']},
 blue:{n:['Open blue water','大洋蓝水'],s:['One breath','一口气'],d:['No bottom in sight, only a drifting kelp paddy and a string of mirrors. Yellowtail, dorado and tuna come to look at you.','看不到海底，只有漂着的海藻团和一串反光片。黄尾、鬼头刀和金枪鱼会过来看你。'],de:[0,60],ulk:'dive2',W:{none:1,b:-900,sl:0,lo:-900,sn:6,rk:0,gr:0,kp:17,day:1,tor:0,fla:1},T:360,at:['reef','deep','end'],c:120,cb:0,vis:8,fish:{yellowtail:[7,3,13,'blue'],dorado:[6,1.6,7,'blue'],bonito:[6,2,10,'blue'],yellowfin:[4,4,15,'blue'],bluefin:[3,6,17,'blue'],barracuda:[5,2,6,'blue']},any:['yellowtail','bonito']}};
const dvKind=()=>DVK[DV.kind]||DVK.kelp;
// ── is it open? ── the one place that says so, for a dive and for a piece of gear. Levels hang on here (99p-unlock's ulkOpen): the first two dives with 'dive', the harder ones and the better guns with 'dive2'. guest: along on a friend's boat, which always works
const dvUlk=(k,guest)=>typeof ulkOpen==='undefined'||!!ulkOpen(k,guest?1:0);
let dvLock=(k,guest)=>{const u=DVK[k]?.ulk||dvGr(k)?.ulk;if(!u||dvUlk(u,guest))return'';const r=RANKS.find(r=>r[0]===ULK.k[u].xp)?.[1]||'';return tr(`Opens at the rank ${r}`,`升到“${r}”开放`)};
// ── spearguns ── r: how far it carries, v: how fast the shaft is, ld: seconds to load, z: how much it scares the rest, p: how well it holds big fish, tn: how fast you turn with it, g: where the hand goes on it, l: from hand to muzzle
const DVU={
 pole:{n:['Pole spear','手抛鱼叉'],d:['A rubber loop and a fiberglass shaft. Silent and quick to load, but you have to get close.','一根橡皮圈、一支玻璃钢叉。没有声音，上弦快，但要靠得很近。'],c:60,r:3.0,v:15,ld:.9,z:.12,p:.7,tn:1.12},
 reef:{n:['Reef gun','礁石鱼枪'],d:['Teak, one band. Handy between rocks and kelp.','柚木枪身，单皮筋。在礁石和海藻间很灵活。'],c:0,r:4.7,v:27,ld:2.4,z:.75,p:1,tn:1},
 roll:{n:['Roller gun','滚轮鱼枪'],d:['Carbon, with wheels at the muzzle. Long band pull, so it shoots far and flat with little noise.','碳纤维枪身，枪口有滚轮。皮筋行程长，射得远、弹道平、声音小。'],c:640,r:5.9,v:34,ld:3.1,z:.5,p:1.25,tn:.94,ulk:'dive2'},
 blue:{n:['Bluewater gun','大洋鱼枪'],d:['Heavy teak, three bands, a float on the line. Made for tuna. Slow to load and slow to turn.','厚重柚木、三根皮筋，线上带浮球，专打金枪鱼。上弦慢，转向也慢。'],c:1450,r:7.6,v:33,ld:5,z:.95,p:2.3,tn:.76,fl:1,ulk:'dive2'}};
// ── what is on the end of the shaft ── t: how fast the hole tears, [small fish, big fish]; wd: how much wider it hits; lx: seconds more to load
const DVI={
 flop:{n:['Flopper','单翼倒钩'],d:['One wing holds the fish. Good for everything.','一片倒钩卡住鱼，什么都能打。'],c:0,t:[1,1],wd:0,lx:0},
 trident:{n:['Trident','三叉头'],d:['Three prongs, hard to miss a small fish with. Tears out of anything over 10 lb.','三根叉，小鱼很难打偏。超过 10 磅的鱼会撕脱。'],c:45,t:[.7,2.3],wd:.055,lx:0},
 slip:{n:['Slip tip','脱落式枪头'],d:['Comes off inside the fish and turns sideways on a cable. Big fish stay on. A little slower to load.','打进鱼身后脱开，横着卡在钢索上，大鱼跑不掉。上弦稍慢。'],c:95,t:[1,.42],wd:-.004,lx:.7}};
// ── wetsuits ── w: degrees warmer than the thin one, k: how much slower you swim
const DVY={s3:{n:['3 mm wetsuit','3 毫米潜水服'],d:['For warm water, summer and fall.','水暖的时候穿，夏天和秋天。'],c:0,w:0,k:1},s5:{n:['5 mm wetsuit','5 毫米潜水服'],d:['For the northern islands and for spring.','去北边的岛、春天下水穿它。'],c:260,w:9,k:.97},s7:{n:['7 mm wetsuit with hood','7 毫米带帽潜水服'],d:['Warm in any water here, and a little stiff.','这里的水都不怕冷，稍微有点僵。'],c:480,w:18,k:.92}};
// ── fins ── k: how fast, a: how much air a kick costs
const DVJ={f1:{n:['Rubber fins','橡胶脚蹼'],d:['Short and sturdy.','短而结实。'],c:0,k:1,a:1},f2:{n:['Long blades','长脚蹼'],d:['Freediving fins: faster, and less air for each kick.','自由潜长蹼，更快，每一下更省气。'],c:180,k:1.14,a:.9},f3:{n:['Carbon blades','碳纤维长蹼'],d:['The fastest there are.','最快的一种。'],c:560,k:1.26,a:.82,ulk:'dive2'}};
// ── the scooter ── (Rick, Dec 28) it pulls you along with both hands on the grips. v: how fast, T: seconds the battery lasts. 82n4 drives it
const DVSC={s0:{n:['Just your fins','只用脚蹼'],d:['Leave the scooter on deck.','推进器留在船上。'],c:0},sc:{n:['Underwater scooter','水下推进器'],d:['Hold on and it pulls you along, twice as fast as your fins and easy on your breath. Fish hear the motor, so put it away before you shoot. The battery lasts 4 minutes.','双手握住就拉着你走，比脚蹼快一倍，还省气。马达声会吓跑鱼，射击前先收起来。电池能用 4 分钟。'],c:5800,v:3.4,T:240}};
const DVGK={g:DVU,t:DVI,y:DVY,f:DVJ,s:DVSC},DVG0={g:'reef',t:'flop',y:'s3',f:'f1',s:'s0'},DVGN={s:['Scooter','推进器'],g:['Spearguns','鱼枪'],t:['Tips','枪头'],y:['Wetsuits','潜水服'],f:['Fins','脚蹼']};
const dvGr=k=>DVU[k]||DVI[k]||DVY[k]||DVJ[k]||DVSC[k],dvHas=k=>!(dvGr(k)?.c)||(S.own.dv||[]).includes(k);
// what you dive with. S.dvg holds the choice, S.own.dv what was bought
const dvUse=c=>{const k=S.dvg?.[c];return DVGK[c][k]&&dvHas(k)?k:DVG0[c]},dvIt=c=>DVGK[c][dvUse(c)];
function dvPick(k){const c=Object.keys(DVGK).find(q=>DVGK[q][k]);if(!c||!dvHas(k))return false;S.dvg={...S.dvg,[c]:k};save();return true}
function dvBuy(k){const q=dvGr(k);if(!q||dvHas(k)||S.trip||S.cash<q.c||dvLock(k))return false;S.cash-=q.c;S.own.dv=[...(S.own.dv||[]),k];dvPick(k);snd.cash();buzz?.(20);save();chrome();return true}
// ── where and when ── '' when this dive can be done here, else why not
const dvWhere=(k,sp)=>{const K=DVK[k];if(!sp||K.at.includes(sp.kind))return'';return k==='blue'?tr('Only off the points, over a bank or in deep water','只能在岬角外、浅滩或深水区下潜'):sp.kind==='deep'?tr('The bottom is far too deep here','这里水太深，够不着底'):k==='reef'?tr('No deep reef in this cove','这个湾里没有深礁'):tr('Too deep here. Move closer to the island','这里太深，靠近岛一点再下水')};
// spiny lobster: early October to the middle of March (months count from 0). The special trip goes in season by itself
const dvSeason=m=>m>=9||m<=2,dvDark=h=>h>=19||h<5.6;
