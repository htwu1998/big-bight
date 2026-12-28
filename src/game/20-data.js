// ───────── Data: species, tackle, places ─────────
// rec = California state record, pounds + ounces/16, exactly as the state lists it (where, when and the source are in RECS, 79m-log). It is written down here and nowhere else.
// nr = the state lists no record for it (checked with the list in December 2026); rec is then only the game's own yardstick and is never shown. typ = typical fish in the game.
// protect = may not be kept in California
// zone = share of the water column [top, bottom]. style = how it fights. like = lure appeal 0..1.
const SP={
calico:{n:'Calico bass',alt:'Kelp bass',rec:14+7/16,typ:3,rar:1,zone:[.12,.7],style:'dig',ff:1.15,time:'dawn',like:{sardine:1,squid:.7,iron:.8,jig:.3},fact:'Lives in the kelp and can reach 30 years old. Turn its head fast or it wraps you.'},
sandbass:{n:'Barred sand bass',rec:13+3/16,typ:2.6,rar:1,zone:[.72,.98],style:'dig',ff:1,time:'day',like:{sardine:.8,squid:.9,jig:.5},fact:'Named for the dusky bars on its sides. Hugs the sand next to structure.'},
sheephead:{n:'California sheephead',rec:30+8/16,typ:5,rar:2,zone:[.6,.97],style:'dig',ff:1.15,time:'day',like:{squid:1,sardine:.3,jig:.15},fact:'Every sheephead is born female. The biggest ones turn into black and red males.'},
halibut:{n:'California halibut',rec:67+4/16,typ:11,rar:2,zone:[.93,.99],style:'bull',ff:.9,time:'day',like:{sardine:1,squid:.7,jig:.4},fact:'Lies flat on the sand with both eyes up. Can be left-eyed or right-eyed.'},
yellowtail:{n:'Yellowtail',rec:63+1/16,typ:17,rar:2,zone:[.08,.75],style:'run',ff:1.3,time:'dawn',like:{sardine:.9,iron:1,jig:.8,squid:.6},fact:'A jack, not a tuna, and the reason people drive to the islands at 3 a.m.'},
wsb:{n:'White seabass',rec:79,typ:24,rar:3,zone:[.35,.9],style:'run',ff:1,time:'night',like:{squid:1,sardine:.6,jig:.3},fact:'A giant croaker, not a bass. Shows up when the squid do, mostly in the dark.'},
barracuda:{n:'Pacific barracuda',rec:15+15/16,typ:5,rar:1,zone:[.03,.35],style:'run',ff:.9,time:'day',like:{iron:1,sardine:.8},fact:'Hunts in schools near the top. Big ones are called logs.'},
bonito:{n:'Pacific bonito',rec:21+5/16,typ:5,rar:1,zone:[.03,.4],style:'run',ff:1.35,time:'day',like:{iron:1,sardine:.9,jig:.5},fact:'A small cousin of the tunas that pulls like something twice its size.'},
bluefin:{n:'Pacific bluefin tuna',rec:395+6/16,typ:75,rar:4,zone:[.1,.85],style:'run',ff:1.35,time:'night',like:{jig:1,flyer:1,sardine:.45,iron:.2},fact:'Spawned near Japan, then crosses the whole Pacific to eat off California.'},
yellowfin:{n:'Yellowfin tuna',rec:265,typ:38,rar:3,zone:[.04,.5],style:'run',ff:1.35,time:'day',like:{sardine:.8,flyer:.9,jig:.6,iron:.5},fact:'A warm-water visitor with long yellow sickle fins.'},
dorado:{n:'Dorado',alt:'Mahi mahi',rec:66,typ:14,rar:3,zone:[.02,.25],style:'jump',ff:1.2,time:'day',like:{sardine:1,iron:.8,flyer:.4},fact:'Hangs under drifting kelp paddies. Grows fast and rarely sees age five.'},
marlin:{n:'Striped marlin',rec:339,typ:135,rar:5,zone:[.02,.3],style:'jump',ff:1.2,time:'day',like:{flyer:1,sardine:.35},fact:'Its stripes light up blue when it hunts. Bow the rod when it jumps.'},
swordfish:{n:'Swordfish',rec:663+12/16,typ:190,rar:5,zone:[.65,.97],style:'bull',ff:1.25,time:'night',like:{squid:.55,flyer:.8,jig:.5},fact:'Feeds deep by day and rises toward the surface after dark.'},
mako:{n:'Shortfin mako',rec:1098+12/16,typ:130,rar:4,zone:[.03,.5],style:'jump',ff:1.15,time:'day',like:{flyer:.9,sardine:.4,squid:.25},fact:'The fastest shark in the sea, and it jumps.'},
thresher:{n:'Common thresher',rec:575,typ:120,rar:4,zone:[.1,.55],style:'run',ff:1.05,time:'dawn',like:{flyer:.8,sardine:.5},fact:'Stuns baitfish with a tail as long as the rest of its body.'},
leopard:{n:'Leopard shark',rec:47+1/16,typ:13,rar:2,zone:[.85,.98],style:'bull',ff:.8,time:'night',like:{squid:1,sardine:.7},fact:'Harmless to people. Cruises shallow sand for crabs and worms.'},
batray:{n:'Bat ray',rec:181,typ:34,rar:2,zone:[.86,.98],style:'bull',ff:1.1,time:'night',like:{squid:1,sardine:.4},fact:'Crushes clams with flat, plate-like teeth. Pulls like a wet mattress with opinions.'},
gsb:{n:'Giant sea bass',alt:'Black sea bass',rec:563+8/16,typ:170,rar:5,zone:[.6,.95],style:'bull',ff:1,time:'dusk',like:{sardine:.35,squid:.5,flyer:.6},protect:1,fact:'Can live more than 70 years. Protected in California, so this one always swims home.'},
lingcod:{n:'Lingcod',rec:56,typ:11,rar:2,zone:[.86,.99],style:'dig',ff:1,time:'day',like:{jig:1,squid:.6,sardine:.7},fact:'All mouth and teeth. Some have turquoise meat that turns white when cooked.'},
vermilion:{n:'Vermilion rockfish',rec:14+9/16,typ:3.4,rar:2,zone:[.8,.97],style:'dig',ff:.8,time:'day',like:{squid:1,jig:.8,sardine:.6},fact:'Better known on the boat as a red.'},
copper:{n:'Copper rockfish',rec:8+5/16,typ:2.4,rar:2,zone:[.78,.96],style:'dig',ff:.85,time:'day',like:{squid:1,jig:.7,sardine:.6},fact:'Look for the clear pale stripe along the back half of its side.'},
bocaccio:{n:'Bocaccio',rec:17+8/16,typ:4.5,rar:2,zone:[.6,.92],style:'dig',ff:.8,time:'day',like:{jig:1,squid:.8,sardine:.6},fact:'Another rockfish, but long and big-mouthed. The name says as much in Italian.'},
cabezon:{n:'Cabezon',rec:23+4/16,typ:4.5,rar:3,zone:[.9,.99],style:'dig',ff:1,time:'day',like:{squid:1,sardine:.3,jig:.3},fact:'Spanish for big head. The meat is superb and the eggs are poisonous.'},
whitefish:{n:'Ocean whitefish',rec:13+12/16,typ:3,rar:1,zone:[.68,.94],style:'dig',ff:1,time:'day',like:{squid:1,sardine:.5,jig:.6},fact:'Not really a whitefish. It belongs to the tilefishes.'},
sculpin:{n:'California scorpionfish',alt:'Sculpin',rec:3+10/16,typ:1.1,rar:1,zone:[.92,.99],style:'dig',ff:.7,time:'night',like:{squid:1,sardine:.4,jig:.3},fact:'Spines carry real venom. Look, admire, use pliers.'},
opaleye:{n:'Opaleye',rec:6+4/16,typ:2,rar:2,zone:[.1,.45],style:'dig',ff:1.2,time:'day',like:{squid:.5,sardine:.1},fact:'Mostly eats seaweed. Old-timers bait it with frozen peas.'},
largemouth:{n:'Largemouth bass',rec:21+12/16,typ:4,rar:2,zone:[.1,.75],style:'jump',ff:1.1,time:'dawn',like:{worm:.8,swim:1,spoon:.4},fact:'Most of the 25 biggest ever caught in the U.S. came out of California.'},
smallmouth:{n:'Smallmouth bass',rec:9+13/16,typ:2.2,rar:2,zone:[.3,.85],style:'jump',ff:1.3,time:'dawn',like:{worm:1,spoon:.7,swim:.5},fact:'Likes rock and cool water. Fights well above its weight.'},
striper:{n:'Striped bass',rec:67+8/16,typ:9,rar:2,zone:[.1,.7],style:'run',ff:1.15,time:'dawn',like:{swim:1,cut:.8,spoon:.6,worm:.3},fact:'Rode the California Aqueduct into Southern California lakes.'},
rainbow:{n:'Rainbow trout',rec:27,typ:2.4,rar:1,zone:[.08,.6],style:'jump',ff:1.1,time:'dawn',like:{worm:1,spoon:.9},fact:'A California native. The ones that go to sea come back as steelhead.'},
brown:{n:'Brown trout',rec:26+8/16,typ:3.4,rar:3,zone:[.3,.85],style:'run',ff:1.1,time:'dusk',like:{spoon:.9,worm:.7,swim:.9},fact:'Brought over from Europe in the 1800s. Big ones eat smaller trout after dark.'},
mackinaw:{n:'Mackinaw',alt:'Lake trout',rec:37+6/16,typ:7,rar:3,zone:[.55,.97],style:'bull',ff:.95,time:'day',like:{spoon:1,swim:.7,cut:.6,worm:.3},fact:'A char that lives in the cold dark. At Tahoe it often sits below 100 feet.'},
kokanee:{n:'Kokanee',rec:5+2/16,typ:1.5,rar:2,zone:[.2,.5],style:'jump',ff:1.1,time:'dawn',like:{spoon:1,worm:.4},fact:'A sockeye salmon that never leaves the lake.'},
cutthroat:{n:'Lahontan cutthroat',rec:31+8/16,typ:3.2,rar:4,zone:[.15,.65],style:'run',ff:1,time:'dawn',like:{spoon:.9,worm:.8,swim:.4},fact:'The native giant of Tahoe. Its state record has stood since the early 1900s.'},
sacperch:{n:'Sacramento perch',rec:3+10/16,typ:1,rar:2,zone:[.4,.9],style:'dig',ff:.9,time:'day',like:{worm:1,spoon:.5},fact:'The only sunfish native to California.'},
bluegill:{n:'Bluegill',rec:3+14/16,typ:.6,rar:1,zone:[.08,.55],style:'dig',ff:1,time:'day',like:{worm:1},fact:'Everybody’s first fish, for good reason.'},
crappie:{n:'Black crappie',rec:4+5/16,typ:1,rar:2,zone:[.25,.75],style:'dig',ff:.7,time:'dusk',like:{worm:.8,spoon:.7},fact:'Has a paper-thin mouth. Gathers around sunken brush.'},
channel:{n:'Channel catfish',rec:53+8/16,typ:6,rar:1,zone:[.85,.99],style:'bull',ff:1,time:'night',like:{cut:1,worm:.7},fact:'Has taste buds all over its skin. In a way, it is a swimming tongue.'},
bluecat:{n:'Blue catfish',rec:113+5/16,typ:26,rar:3,zone:[.8,.98],style:'bull',ff:1.1,time:'night',like:{cut:1,worm:.25,swim:.2},fact:'The state record, 113 lb 5 oz, came from San Vicente.'},
carp:{n:'Common carp',rec:52,typ:9,rar:1,zone:[.7,.97],style:'bull',ff:1.05,time:'day',like:{worm:1,cut:.2},fact:'Tough, clever and strong. Many anglers rate it above trout for the fight.'},
greenspotted:{n:'Greenspotted rockfish',rec:3+5/16,typ:1.2,rar:1,zone:[.8,.98],style:'dig',ff:.7,time:'day',like:{drop:1,jig:.5,squid:.6},fact:'The green spots are real, and they show best when the fish is wet.'},
chilipepper:{n:'Chilipepper rockfish',rec:5,nr:1,typ:1.9,rar:1,zone:[.7,.95],style:'dig',ff:.7,time:'day',like:{drop:1,jig:.9,squid:.6},fact:'Travels in big schools off the bottom, so when you get one, drop right back.'},
blackgill:{n:'Blackgill rockfish',rec:6.5,nr:1,typ:2.6,rar:2,zone:[.86,.99],style:'dig',ff:.7,time:'day',like:{drop:1,jig:.3},fact:'Lives slowly in the dark. The inside of the gill cover really is black.'},
cowcod:{n:'Cowcod',rec:21+14/16,typ:9,rar:4,zone:[.86,.99],style:'dig',ff:.8,time:'day',like:{drop:.9,jig:.6,sword:.1},protect:1,fact:'The giant of the deep rockfish. Nobody may keep one in California, so it rides back down on a descending device.'},
sablefish:{n:'Sablefish',alt:'Black cod',rec:24,nr:1,typ:5,rar:2,zone:[.88,.99],style:'dig',ff:.8,time:'day',like:{drop:1,jig:.3},fact:'Sold as black cod and as butterfish, and it is neither. Rich, oily and worth the long wind up.'},
opah:{n:'Opah',alt:'Moonfish',rec:163,typ:78,rar:5,zone:[.25,.7],style:'bull',ff:1.1,time:'day',like:{jig:.7,drop:.3,sword:.5},fact:'Round as a manhole cover, and the first fish found to be warm-blooded all the way through.'},
wahoo:{n:'Wahoo',rec:158,nr:1,typ:38,rar:4,zone:[.02,.3],style:'run',ff:1.55,time:'day',like:{iron:1,flyer:.7,jig:.6,sardine:.35},fact:'One of the fastest fish alive, with teeth like scissors. It only reaches California when the water runs warm.'},
skipjack:{n:'Skipjack tuna',rec:26,typ:8,rar:2,zone:[.02,.35],style:'run',ff:1.35,time:'day',like:{iron:1,sardine:.9,jig:.5,flyer:.1},fact:'Dark stripes on the belly, not the back. Shows up by the acre in warm years.'},
bluemarlin:{n:'Blue marlin',rec:692,typ:260,rar:5,zone:[.02,.35],style:'jump',ff:1.25,time:'day',like:{flyer:1,sardine:.12},fact:'A tropical giant. California lists one state record, 692 lb off Balboa in 1931.'},
trigger:{n:'Finescale triggerfish',rec:13,nr:1,typ:4,rar:3,zone:[.35,.85],style:'dig',ff:1.05,time:'day',like:{squid:1,sardine:.45},fact:'Locks its first back spine upright so nothing can pull it out of a crack. A Baja regular that rides warm water north.'}
};
const LURES={
sardine:{n:'Live sardine',sea:1,cost:0,cast:0.85,live:1,d:'Eats almost everything on the coast. Good first bait.'},
squid:{n:'Squid strip',sea:1,cost:0,cast:0.95,live:1,d:'For the bottom: sheephead, rockfish, rays, white seabass at night.'},
iron:{n:'Surface iron',sea:1,cost:90,cast:1.18,d:'Keep it moving near the top for yellowtail, bonito and barracuda.'},
jig:{n:'Knife jig',sea:1,cost:240,cast:1.2,d:'Drops fast. Lingcod, big rockfish and bluefin.'},
flyer:{n:'Flying fish',sea:1,cost:700,cast:0.5,live:1,d:'Big-game bait: marlin, mako, thresher, bluefin, swordfish.'},
worm:{n:'Nightcrawler',cost:0,cast:0.75,live:1,d:'Trout, bass, panfish and carp all say yes.'},
cut:{n:'Cut mackerel',cost:60,cast:0.85,live:1,d:'Stinks. Catfish and stripers love it.'},
spoon:{n:'Flutter spoon',cost:90,cast:1.1,d:'Lift and drop it for trout, kokanee and mackinaw.'},
drop:{n:'Deep-drop rig',sea:1,deep:1,cost:0,cast:.2,live:1,d:'Five pounds of lead, a small light and strips of squid. For the dark end of the pool.'},
sword:{n:'Swordfish rig',sea:1,deep:1,cost:350,cast:.2,live:1,d:'A whole squid sewn to one big hook, with a strobe. For daytime swordfish on the bottom.'},
swim:{n:'Trout swimbait',cost:150,cast:1.0,d:'A slow, big meal for trophy largemouth, brown trout and stripers.'}
};
const FINDER={n:'Sonar',cost:220};
// x,y = map units. ft = deepest water in reach. fish = how common each species is. goal = [species, pounds].
const PLACES={
catalina:{n:'Santa Catalina',s:'Catalina',sea:1,x:576.6,y:920,ft:180,u:1250,fact:'Big-game fishing took off here with Avalon’s Tuna Club in 1898. The state record striped marlin, 339 lb, is a Catalina fish.',goal:['marlin',0],fish:{calico:9,yellowtail:5,barracuda:5,bonito:5,sheephead:4,whitefish:3,wsb:2,halibut:2,marlin:1.2,mako:.7,bluefin:.8,gsb:.5,opaleye:2,batray:1}},
clemente:{n:'San Clemente Island',s:'San Clemente',sea:1,x:574.4,y:968,ft:220,u:1350,fact:'Navy island, stepped terraces, thick kelp. The state record calico bass, 14 lb 7 oz, came from here.',goal:['calico',7],fish:{calico:10,yellowtail:5,sheephead:4,bonito:4,whitefish:3,bluefin:2.2,wsb:2,yellowfin:1.5,vermilion:2,dorado:1.2,swordfish:.5,opaleye:2,marlin:.6}},
cortes:{n:'Cortes Bank',s:'Cortes Bank',sea:1,x:514.7,y:1012.2,ft:120,u:1500,wind:1,fact:'An island that never made it to the surface. Bishop Rock stops a few feet short, a clipper ship hit it in 1855, and tuna stack up on the edges.',goal:['bluefin',150],fish:{bluefin:6,yellowtail:6,yellowfin:2.2,whitefish:5,sheephead:4,calico:3.2,vermilion:4,lingcod:4,bocaccio:3.5,bonito:3,wsb:1.4,mako:1,swordfish:.8,marlin:.5,dorado:1}},
nicolas:{n:'San Nicolas Island',s:'San Nicolas',sea:1,x:490.4,y:935,ft:260,u:1450,wind:1,fact:'Windy, Navy-owned and farther out than any other Channel Island. The setting of Island of the Blue Dolphins.',goal:['vermilion',7],fish:{vermilion:7,lingcod:4,copper:4,sheephead:4,whitefish:4,bocaccio:4,calico:4,yellowtail:2.5,bluefin:1.8,halibut:1.5,cabezon:1.5,swordfish:.4}},
sbi:{n:'Santa Barbara Island',s:'Santa Barbara Is.',sea:1,x:529.5,y:912.5,ft:200,u:1300,fact:'One square mile of cliffs and sea lions. The state record yellowtail, 63 lb 1 oz, came from here.',goal:['yellowtail',40],fish:{yellowtail:8,calico:6,sheephead:4,whitefish:4,bonito:4,wsb:2.5,vermilion:2,barracuda:3,bluefin:1.5,mako:.9,copper:2,gsb:.4}},
anacapa:{n:'Anacapa',s:'Anacapa',sea:1,x:499.6,y:858.5,ft:140,u:1100,fact:'Three slivers of rock and a lighthouse. The record giant sea bass (563 lb 8 oz) and mako (1,098 lb 12 oz) are both from here.',goal:['gsb',0],fish:{calico:7,barracuda:5,sheephead:4,halibut:3,bonito:4,whitefish:3,sandbass:3,gsb:1.5,mako:1,wsb:2,thresher:.9,sculpin:3,batray:1.5}},
santacruz:{n:'Santa Cruz Island',s:'Santa Cruz',sea:1,x:473.7,y:858,ft:180,u:1250,fact:'The biggest of the Channel Islands, with one of the largest sea caves in the world, Painted Cave.',goal:['wsb',30],fish:{calico:7,wsb:4,halibut:4,sheephead:4,whitefish:4,vermilion:3,yellowtail:2.5,barracuda:3,copper:2.5,thresher:.9,leopard:2,batray:1.5,opaleye:1.5}},
santarosa:{n:'Santa Rosa Island',s:'Santa Rosa',sea:1,x:441,y:863,ft:160,u:1200,fact:'White beaches, rare Torrey pines, wide sand flats. The state record halibut, 67 lb 4 oz, came from here.',goal:['halibut',25],fish:{halibut:7,vermilion:4,copper:4,lingcod:3,wsb:3,cabezon:2,calico:3,leopard:3,whitefish:3,batray:2,bocaccio:2.5,thresher:.7}},
sanmiguel:{n:'San Miguel Island',s:'San Miguel',sea:1,x:418.7,y:855,ft:280,u:1500,wind:1,fog:1,fact:'The far west end: cold water, fog and one of the biggest seal and sea lion gatherings anywhere.',goal:['lingcod',20],fish:{lingcod:7,vermilion:6,copper:5,bocaccio:5,cabezon:3.5,halibut:2.5,wsb:1.5,mako:.6,swordfish:.5,leopard:1}},
coronados:{n:'Coronado Islands',s:'Coronado Is.',sea:1,x:675.7,y:1019.5,ft:200,u:1300,fact:'Four rocky islets just south of San Diego, in Mexican waters. San Diego’s half-day home of the yellowtail.',goal:['yellowtail',25],fish:{yellowtail:9,calico:6,bonito:5,barracuda:4,sheephead:3,whitefish:3,vermilion:3,dorado:2.2,yellowfin:2.2,bluefin:1.6,sculpin:3,marlin:.6,swordfish:.4}},
castaic:{n:'Castaic Lake',x:564.3,y:807,ft:120,u:950,fact:'The state record largemouth, 21 lb 12 oz, was landed at the main boat ramp in 1991.',goal:['largemouth',10],fish:{largemouth:7,striper:6,rainbow:4,channel:4,bluegill:5,crappie:3,smallmouth:1.5}},
bigbear:{n:'Big Bear Lake',x:701.9,y:835,ft:50,u:800,fact:'Snowmelt, pines and trout in the San Bernardino Mountains, almost 7,000 feet up.',goal:['rainbow',6],fish:{rainbow:9,smallmouth:4,largemouth:3,carp:4,channel:3,bluegill:4,crappie:2.5,brown:.8}},
sanvicente:{n:'San Vicente Reservoir',s:'San Vicente',x:702.7,y:968,ft:140,u:1050,fact:'Deep water behind a tall dam near San Diego. It gave up the state record blue catfish, 113 lb 5 oz.',goal:['bluecat',40],fish:{largemouth:7,bluecat:4,channel:4,bluegill:5,crappie:4,carp:3,rainbow:2}},
crowley:{n:'Crowley Lake',x:555.3,y:500,ft:70,u:820,fact:'Eastern Sierra trout water with odd stone columns on the shore, and the state record Sacramento perch.',goal:['brown',8],fish:{rainbow:8,brown:5,sacperch:6,cutthroat:2.2}},
tahoe:{n:'Lake Tahoe',x:447.2,y:350,ft:420,u:1550,fact:'Over 1,600 feet deep and clear enough to see it. State records for mackinaw, kokanee and cutthroat all come from Tahoe.',goal:['mackinaw',15],fish:{mackinaw:7,kokanee:6,rainbow:5,brown:3,cutthroat:1,smallmouth:2}},
clearlake:{n:'Clear Lake',x:221.1,y:358,ft:30,u:680,fact:'Warm, green and full of bass under Mount Konocti. The state record black crappie, 4 lb 5 oz, is from here.',goal:['crappie',2],fish:{largemouth:9,crappie:6,bluegill:6,channel:5,carp:5}}
};
for(const k in PLACES){PLACES[k].id=k;PLACES[k].s||=PLACES[k].n}
SP.swordfish.like={flyer:.5,squid:.3,jig:.4,drop:.12,sword:1};Object.assign(SP.vermilion.like,{drop:.9});Object.assign(SP.bocaccio.like,{drop:1});Object.assign(SP.lingcod.like,{drop:.7});
// x: to the ounce at any weight, the way a record is written. A big fish on the scale is rounded to the pound
const lbs=(w,x)=>{if(UNI)return uWt(w);let o=Math.round(w*16);const l=Math.floor(o/16);o%=16;const P=tr('lb','磅'),Z=tr('oz','盎司');return l>=100?`${l.toLocaleString('en-US')} ${P}${x&&o?` ${o} ${Z}`:''}`:l?`${l} ${P}${o?` ${o} ${Z}`:''}`:`${o} ${Z}`};
const lc=n=>/^(California|Pacific|Sacramento|Lahontan)/.test(n)?n:n[0].toLowerCase()+n.slice(1);
const lcs=n=>/^(Front|Back|North|South|East|West|Main|By|Along|Under|Outer)/.test(n)?n[0].toLowerCase()+n.slice(1):n;
const $=i=>document.getElementById(i);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const seeded=s=>()=>(s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296);
