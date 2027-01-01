// ───────── Fish artwork: every species is drawn from numbers, nose to the right ─────────
const FX=[0,.05,.14,.28,.45,.62,.76,.84];           // stations along the body, nose to tail root
const FORM={ // [top heights, bottom heights], as shares of the half depth
bass:[[.1,.42,.8,1.05,1,.72,.4,.27],[.1,.42,.75,.95,.95,.72,.36,.27]],
rock:[[.12,.5,.92,1.08,.98,.7,.36,.26],[.14,.48,.78,.95,.95,.72,.34,.26]],
tuna:[[.05,.4,.8,1.02,1,.62,.22,.08],[.05,.42,.82,1.04,1,.6,.2,.08]],
trout:[[.12,.5,.82,1,1,.78,.44,.32],[.14,.5,.8,1,1,.8,.44,.32]],
cigar:[[.12,.45,.75,.95,1,.85,.5,.34],[.2,.55,.8,1,1,.85,.48,.34]],
pan:[[.08,.34,.72,1.05,1.02,.66,.3,.2],[.08,.36,.72,1,1,.68,.3,.2]],
carp:[[.1,.36,.72,1.06,1,.7,.4,.28],[.16,.46,.74,.9,.92,.72,.38,.28]],
cat:[[.22,.55,.82,1.02,.92,.68,.44,.34],[.25,.6,.82,.92,1,.72,.42,.34]],
ling:[[.2,.62,.95,1.05,.9,.66,.42,.3],[.25,.66,.95,1,.9,.66,.4,.3]],
dorado:[[.45,1.05,1.3,1.18,.9,.58,.3,.18],[.3,.62,.85,.95,.85,.58,.3,.18]],
croak:[[.16,.52,.86,1.05,1,.74,.42,.3],[.16,.46,.74,.92,.94,.74,.4,.3]],
sheep:[[.22,.74,1.12,1.12,1,.78,.52,.44],[.26,.6,.84,.98,.98,.8,.5,.44]],
bill:[[.1,.44,.84,1.06,.94,.66,.3,.12],[.1,.46,.84,1,.94,.62,.28,.12]],
wahoo:[[.10,.36,.70,.96,1,.80,.36,.12],[.14,.42,.74,.97,1,.80,.34,.12]],
trig:[[.10,.42,.88,1.08,1.04,.74,.34,.24],[.12,.44,.90,1.05,1.02,.72,.34,.24]],
shark:[[.06,.4,.78,1.02,1,.62,.3,.18],[.05,.32,.66,.92,.9,.58,.28,.18]]};
// ───────── One skeleton per species ───────── an sk block in ART gives a species its own back line (top),
// belly line (bot), width profile (wid: half width at each FX station, as a share of the local half depth),
// cross-section exponent (sec), head length share (head) and peduncle depth share (ped, = (top[6]+bot[6])*h/2).
// Species without sk resolve to their family FORM and the family width, exactly as before.
// Every body builder and skin painter reads the body through this one resolver, so they cannot drift apart.
function profileOf(A){const S=A.sk,F=FORM[A.f];if(!S)return{top:F[0],bot:F[1],wid:null,wm:0,sec:A.shark?1:.86,head:.22,ped:(F[0][6]+F[1][6])*A.h/2};let wm=0;for(let i=0;i<8;i++)if(S.wid[i]>wm)wm=S.wid[i];return{top:S.top,bot:S.bot,wid:S.wid,wm,sec:S.sec,head:S.head,ped:S.ped}}
// h = body depth / length. c = [back, side, belly]. fc = fin colour. d/a = dorsal / anal fins [kind,start,end,height].
const ART={
calico:{f:'bass',h:.29,c:['#4d5a2c','#8d8a4a','#e6dcae'],fc:'#7c7a3a',d:[['spin',.27,.5,.1],['soft',.5,.73,.11]],a:[['soft',.6,.73,.08]],t:'trunc',p:['checks','#ece2b4'],sk:{top:[.10,.44,.84,1.05,1.00,.70,.40,.29],bot:[.10,.42,.76,.94,.95,.70,.38,.28],wid:[.28,.46,.55,.56,.50,.38,.28,.25],sec:.80,head:.26,ped:.065}},
sandbass:{f:'bass',h:.28,c:['#5b5f5a','#99988a','#efe9d4'],fc:'#8b8a72',d:[['spin',.27,.48,.13],['soft',.5,.73,.1]],a:[['soft',.6,.73,.08]],t:'trunc',p:['bars',7,'#4f5247',.35],sk:{top:[.10,.42,.82,1.04,1.00,.71,.39,.27],bot:[.10,.40,.74,.93,.95,.71,.37,.26],wid:[.27,.45,.54,.55,.49,.37,.27,.24],sec:.80,head:.26,ped:.060}},
sheephead:{f:'sheep',h:.33,c:['#d0483c','#e2604e','#ef8a72'],fc:'#33272e',d:[['long',.25,.78,.08]],a:[['soft',.55,.76,.07]],t:'trunc',p:['sheep'],sk:{top:[.26,.80,1.10,1.08,.96,.74,.50,.42],bot:[.28,.64,.86,.97,.96,.78,.48,.40],wid:[.34,.52,.56,.54,.48,.38,.30,.27],sec:.80,head:.28,ped:.075}},
yellowtail:{f:'tuna',h:.205,c:['#2b5f73','#a9c0bd','#f4f1df'],fc:'#e8b92e',d:[['spin',.3,.4,.04],['falc',.43,.76,.09]],a:[['falc',.56,.76,.07]],t:'fork',p:['line','#e8b92e',.0,.055],sk:{top:[.06,.42,.85,1.02,1,.70,.30,.13],bot:[.06,.44,.86,1.02,1,.70,.29,.13],wid:[.20,.38,.45,.46,.44,.36,.20,.10],sec:.8,head:.22,ped:.069}},
wsb:{f:'croak',h:.225,c:['#5d7387','#b4c1c8','#f4f3ea'],fc:'#8d99a0',d:[['spin',.29,.45,.09],['soft',.47,.75,.06]],a:[['soft',.62,.71,.06]],t:'trunc',p:['bars',6,'#5c6b78',.16],sk:{top:[.14,.50,.86,1.04,1.00,.72,.40,.25],bot:[.14,.45,.74,.92,.94,.72,.37,.24],wid:[.30,.50,.59,.59,.52,.38,.27,.23],sec:.90,head:.25,ped:.050}},
barracuda:{f:'cigar',h:.125,c:['#46606b','#b8c6c6','#f5f3e6'],fc:'#d6b64b',d:[['spin',.38,.45,.019],['soft',.63,.71,.020]],a:[['soft',.64,.72,.020]],t:'dent',p:['line','#5f7a80',.05,.012],jaw:1,pec:.8,sk:{top:[.10,.40,.72,.90,.95,.82,.48,.32],bot:[.16,.50,.78,.93,.95,.81,.46,.31],wid:[.26,.40,.46,.48,.46,.38,.28,.25],sec:1.05,head:.30,ped:.035}},
bonito:{f:'tuna',h:.19,c:['#24506e','#a3bccb','#f1f1ec'],fc:'#5c7480',d:[['spin',.27,.48,.10],['falc',.52,.6,.07]],a:[['falc',.58,.66,.06]],t:'lunate',p:['slants',6,'#1c3f5a'],fl:'#7f95a0',pec:.7,sk:{top:[.05,.40,.82,1,1,.66,.24,.09],bot:[.05,.42,.84,1.02,1,.63,.22,.09],wid:[.24,.50,.58,.60,.58,.46,.27,.13],sec:.9,head:.23,ped:.052}},
bluefin:{f:'tuna',h:.24,c:['#12304f','#6d90a8','#eef1f0'],fc:'#33506a',d:[['spin',.27,.45,.10],['falc',.5,.57,.1]],a:[['falc',.57,.64,.09]],t:'lunate',p:['sheen','#d9e6ea'],fl:'#e8bd34',pec:.72,sk:{top:[.06,.50,.95,1.05,1,.60,.19,.07],bot:[.06,.52,.98,1.07,1,.57,.18,.07],wid:[.30,.62,.78,.82,.80,.62,.34,.16],sec:1,head:.26,ped:.054}},
yellowfin:{f:'tuna',h:.232,c:['#1d3f63','#9fb9c2','#f4f2e4'],fc:'#eebc2b',d:[['spin',.27,.43,.08],['falc',.47,.54,.24]],a:[['falc',.55,.62,.24]],t:'lunate',p:['line','#edc24a',-.02,.05],fl:'#f2c935',pec:1,sk:{top:[.05,.42,.85,1.02,1,.60,.19,.06],bot:[.05,.44,.88,1.03,1,.56,.17,.06],wid:[.29,.61,.73,.75,.73,.56,.31,.14],sec:.95,head:.24,ped:.045}},
dorado:{f:'dorado',h:.22,c:['#1c8f7d','#b9cc3e','#f5dd4c'],fc:'#2a7fa6',d:[['long',.1,.8,.12]],a:[['long',.48,.8,.05]],t:'deep',p:['dots','#1a6f96',46],sk:{top:[.48,1.02,1.10,1.10,.86,.56,.30,.20],bot:[.30,.60,.84,.94,.84,.56,.29,.18],wid:[.26,.40,.44,.42,.36,.26,.19,.16],sec:.75,head:.26,ped:.050}},
wahoo:{f:'wahoo',h:.122,c:['#123f66','#6fa3bd','#e9f1f0'],fc:'#2a4a62',d:[['wspin',.25,.60,.055],['falc',.64,.70,.045]],a:[['falc',.66,.72,.045]],t:'lunate',p:['bars',21,'#0c3a80',.85,.013],fl:'#3a5a70',jaw:1,sk:{top:[.06,.36,.72,.98,1,.78,.34,.11],bot:[.07,.40,.76,1,1,.78,.33,.11],wid:[.22,.46,.54,.56,.55,.46,.25,.11],sec:.9,head:.235,ped:.052}},
skipjack:{f:'tuna',h:.215,c:['#1b2c4e','#8a9db2','#eef0ee'],fc:'#4a5a70',d:[['spin',.27,.45,.125],['falc',.52,.58,.06]],a:[['falc',.59,.65,.055]],t:'lunate',p:['belly',5,'#26324c'],fl:'#5a6a80',pec:.6,bigeye:1,sk:{top:[.05,.44,.88,1.03,1,.62,.21,.08],bot:[.06,.55,1,1.08,1.02,.60,.20,.08],wid:[.29,.59,.65,.66,.65,.51,.31,.15],sec:.92,head:.27,ped:.054}},
bluemarlin:{f:'bill',h:.17,c:['#0f2c5c','#4f7fae','#e9eef0'],fc:'#1c3a72',d:[['sail',.2,.62,.125],['soft',.74,.79,.03]],a:[['falc',.58,.66,.09]],t:'lunate',p:['bars',15,'#9fd0ee',.42,.012],bill:.29,sk:{top:[.07,.48,.92,1.04,1,.64,.26,.10],bot:[.06,.46,.88,1.02,1,.60,.24,.10],wid:[.26,.55,.62,.63,.60,.46,.26,.12],sec:.95,head:.215,ped:.050}},
trigger:{f:'trig',h:.50,c:['#5a5d58','#858474','#a59f8c'],fc:'#5e6058',d:[['spin',.30,.42,.11],['soft',.56,.76,.13]],a:[['soft',.58,.76,.12]],t:'dent',p:['mottle','#474a48','#9fb0b4'],eye:'#6d8aa0',sk:{top:[.12,.46,.86,1.07,1.02,.70,.30,.20],bot:[.12,.44,.86,1.04,1.01,.71,.29,.19],wid:[.20,.29,.32,.31,.27,.19,.14,.12],sec:.55,head:.30,ped:.045}},
marlin:{f:'bill',h:.145,c:['#173a68','#6f9dbd','#eef2f0'],fc:'#24497c',d:[['sail',.2,.62,.17],['soft',.74,.79,.03]],a:[['falc',.58,.66,.08]],t:'lunate',p:['bars',12,'#a9d4ea',.75],bill:.29,sk:{top:[.06,.44,.86,1.02,1,.64,.26,.10],bot:[.06,.44,.84,1,.98,.60,.24,.10],wid:[.22,.48,.55,.56,.53,.42,.24,.11],sec:.92,head:.21,ped:.043}},
swordfish:{f:'bill',h:.19,c:['#3b3444','#8d8088','#d9cfca'],fc:'#3f3747',d:[['falc',.18,.28,.2]],a:[['falc',.62,.68,.07]],t:'lunate',p:['sheen','#b8aaae'],bill:.48,bigeye:1,sk:{top:[.07,.46,.88,1,1.02,.68,.30,.13],bot:[.07,.48,.90,1.02,1.02,.66,.29,.13],wid:[.28,.56,.62,.63,.62,.50,.30,.15],sec:.9,head:.25,ped:.056}},
mako:{f:'shark',h:.2,c:['#2b4f80','#7ea4c2','#f3f4f0'],fc:'#33598a',d:[['falc',.38,.5,.12],['falc',.74,.77,.02]],a:[['falc',.75,.78,.02]],t:'mako',shark:1,sk:{top:[.06,.38,.74,1,1.02,.68,.34,.24],bot:[.05,.32,.66,.95,1,.62,.30,.22],wid:[.30,.55,.68,.72,.66,.45,.30,.34],sec:1.1,head:.25,ped:.05}},
thresher:{f:'shark',h:.21,c:['#4c4a5e','#8b8ca0','#eeedea'],fc:'#53516a',d:[['falc',.4,.52,.1]],a:[],t:'thresher',shark:1,pec:1.3,sk:{top:[.08,.42,.78,1.02,1,.64,.32,.22],bot:[.06,.36,.70,.96,.98,.58,.28,.20],wid:[.30,.52,.64,.68,.62,.42,.28,.32],sec:1.05,head:.22,ped:.045}},
leopard:{f:'shark',h:.14,c:['#8b8672','#b7b19a','#f1ecdb'],fc:'#948e78',d:[['falc',.36,.47,.08],['falc',.6,.69,.06]],a:[['falc',.66,.72,.03]],t:'shark',shark:1,p:['saddles','#3f3a30'],sk:{top:[.10,.44,.80,1,1.02,.72,.40,.28],bot:[.08,.36,.68,.92,.96,.64,.34,.24],wid:[.34,.55,.65,.68,.62,.44,.30,.28],sec:1,head:.24,ped:.04}},
gsb:{f:'rock',h:.36,c:['#3d3a40','#6d6766','#a99f90'],fc:'#3a3740',d:[['spin',.29,.52,.07],['soft',.53,.73,.08]],a:[['soft',.6,.73,.08]],t:'trunc',p:['dots','#25222a',26],sk:{top:[.14,.55,.95,1.08,1.00,.72,.40,.28],bot:[.16,.52,.82,.97,.97,.74,.38,.27],wid:[.36,.58,.68,.66,.56,.40,.28,.25],sec:1.00,head:.28,ped:.075}},
lingcod:{f:'ling',h:.2,c:['#5b4e36','#8f7c55','#d8caa2'],fc:'#7a6844',d:[['spin',.24,.54,.117],['soft',.48,.78,.105]],a:[['soft',.55,.76,.047]],t:'trunc',p:['mottle','#3f3423','#c9a964'],jaw:1,sk:{top:[.18,.72,1.13,1.10,1.04,.64,.50,.38],bot:[.22,.76,1.12,1.03,1.00,.62,.48,.36],wid:[.42,.62,.70,.68,.58,.42,.30,.26],sec:.95,head:.28,ped:.055}},
vermilion:{f:'rock',h:.33,c:['#c23a22','#e8603a','#f6b58d'],fc:'#d1432a',d:[['spin',.27,.53,.12],['soft',.54,.72,.12]],a:[['soft',.6,.71,.11]],t:'trunc',p:['mottle','#a92d1c','#f3895f'],sk:{top:[.12,.50,.92,1.07,.99,.71,.37,.26],bot:[.14,.48,.79,.95,.95,.72,.35,.26],wid:[.30,.50,.60,.60,.52,.38,.27,.24],sec:.85,head:.27,ped:.065}},
copper:{f:'rock',h:.34,c:['#6e4526','#b2743b','#f3e2bf'],fc:'#8a5a2e',d:[['spin',.27,.53,.13],['soft',.54,.72,.12]],a:[['soft',.6,.71,.11]],t:'trunc',p:['copper','#f1dfb4','#54331c'],sk:{top:[.13,.54,.96,1.06,.97,.70,.37,.26],bot:[.15,.50,.80,.95,.94,.71,.35,.25],wid:[.31,.52,.61,.60,.52,.38,.27,.24],sec:.85,head:.27,ped:.065}},
bocaccio:{f:'croak',h:.27,c:['#8a4a34','#c47a58','#f1cdb0'],fc:'#a65c42',d:[['spin',.29,.54,.1],['soft',.55,.73,.09]],a:[['soft',.6,.71,.09]],t:'trunc',jaw:1,p:['dots','#5e2f22',12],sk:{top:[.10,.44,.82,1.03,1.00,.72,.38,.26],bot:[.12,.42,.72,.92,.95,.72,.36,.25],wid:[.28,.46,.55,.56,.50,.37,.26,.23],sec:.85,head:.29,ped:.055}},
cabezon:{f:'ling',h:.27,c:['#574a3c','#8b7156','#cdbd94'],fc:'#6e5a43',d:[['spin',.24,.48,.08],['soft',.5,.78,.11]],a:[['soft',.55,.76,.08]],t:'round',p:['mottle','#3a3026','#b9a273'],horn:1,jaw:1,sk:{top:[.24,.78,1.08,1.02,.82,.58,.38,.30],bot:[.26,.72,1.00,.96,.80,.56,.36,.28],wid:[.55,.85,.92,.78,.60,.40,.28,.24],sec:.90,head:.33,ped:.06}},
whitefish:{f:'croak',h:.26,c:['#8c7b52','#c9b886','#f6f0dc'],fc:'#d9c25d',d:[['long',.24,.78,.08]],a:[['long',.48,.77,.06]],t:'fork',p:['line','#6fb3c4',.1,.02],sk:{top:[.13,.48,.85,1.05,1.00,.71,.39,.26],bot:[.14,.45,.75,.93,.94,.71,.36,.25],wid:[.28,.47,.56,.56,.50,.37,.26,.23],sec:.85,head:.24,ped:.055}},
sculpin:{f:'rock',h:.36,c:['#a7452b','#d0744a','#eec59c'],fc:'#b9542f',d:[['spin',.25,.52,.082],['soft',.54,.72,.062]],a:[['soft',.6,.71,.048]],t:'round',p:['dots','#6d2719',44],horn:1,jaw:1,pec:.8,sk:{top:[.22,.60,.93,.90,.80,.55,.34,.30],bot:[.22,.67,.86,.85,.78,.53,.32,.28],wid:[.55,.90,.95,.78,.58,.38,.27,.24],sec:.80,head:.35,ped:.060}},
opaleye:{f:'pan',h:.39,c:['#3f5a45','#6f8f74','#b9c9a4'],fc:'#48604d',d:[['spin',.29,.52,.06],['soft',.53,.73,.08]],a:[['soft',.58,.73,.08]],t:'trunc',p:['pearl','#eef0dc'],eye:'#5fc2d8',sk:{top:[.09,.36,.74,1.05,1.02,.68,.38,.30],bot:[.09,.37,.73,1.00,1.00,.69,.37,.29],wid:[.22,.34,.40,.40,.37,.30,.24,.22],sec:.65,head:.25,ped:.070}},
largemouth:{f:'bass',h:.3,c:['#3e5a2f','#8ba65a','#f1efd4'],fc:'#6f7f3f',d:[['spin',.3,.5,.08],['soft',.54,.73,.11]],a:[['soft',.6,.72,.09]],t:'dent',p:['band','#2b3a22'],jaw:1,sk:{top:[.11,.46,.86,1.05,1.00,.71,.40,.27],bot:[.11,.44,.78,.95,.95,.71,.38,.26],wid:[.29,.48,.57,.57,.51,.38,.28,.25],sec:.85,head:.28,ped:.060}},
smallmouth:{f:'bass',h:.29,c:['#5b4a24','#a58a48','#eee2bb'],fc:'#7d6a34',d:[['spin',.3,.5,.07],['soft',.54,.73,.1]],a:[['soft',.6,.72,.08]],t:'dent',p:['bars',9,'#5a4720',.5],eye:'#c4402a',sk:{top:[.11,.45,.85,1.04,1.00,.72,.39,.25],bot:[.11,.43,.77,.94,.95,.72,.36,.24],wid:[.28,.46,.55,.55,.50,.37,.27,.24],sec:.85,head:.28,ped:.055}},
striper:{f:'croak',h:.24,c:['#40576a','#c3cfd0','#f7f5ea'],fc:'#7b8b90',d:[['spin',.32,.49,.1],['soft',.52,.71,.09]],a:[['soft',.58,.7,.08]],t:'fork',p:['stripes',7,'#2c3a46'],sk:{top:[.12,.47,.85,1.04,1.00,.70,.37,.24],bot:[.12,.43,.73,.91,.93,.70,.34,.22],wid:[.28,.47,.56,.56,.50,.36,.25,.22],sec:.88,head:.26,ped:.050}},
rainbow:{f:'trout',h:.225,c:['#56703f','#b9c6a0','#f3f0e2'],fc:'#8f9b72',d:[['soft',.4,.54,.09],['adip',.73,.77,.03]],a:[['soft',.62,.72,.08]],t:'dent',p:['trout','#e2607a','#2f3a26'],sk:{top:[.12,.50,.83,1.00,1.00,.78,.44,.32],bot:[.14,.50,.81,1.00,1.00,.79,.43,.31],wid:[.30,.50,.59,.60,.55,.42,.30,.27],sec:1.00,head:.24,ped:.055}},
brown:{f:'trout',h:.23,c:['#6b4c22','#c59643','#f6e2a8'],fc:'#a87a35',d:[['soft',.4,.54,.09],['adip',.73,.77,.03]],a:[['soft',.62,.72,.08]],t:'dent',p:['trout','','#4a2f16','#cc4a2c'],sk:{top:[.12,.51,.85,1.01,1.00,.77,.44,.32],bot:[.14,.50,.82,1.00,1.00,.78,.43,.31],wid:[.30,.50,.59,.60,.55,.42,.30,.27],sec:1.00,head:.25,ped:.055}},
mackinaw:{f:'trout',h:.22,c:['#4c5e58','#8a9c8c','#e7e6d3'],fc:'#a4754a',d:[['soft',.4,.54,.09],['adip',.73,.77,.03]],a:[['soft',.62,.72,.08]],t:'fork',p:['pale','#e3e8cf'],sk:{top:[.13,.52,.87,1.02,1.00,.76,.44,.32],bot:[.15,.52,.84,1.00,.99,.77,.43,.31],wid:[.32,.53,.62,.62,.56,.42,.30,.27],sec:1.00,head:.26,ped:.055}},
kokanee:{f:'trout',h:.24,c:['#2f6f8f','#b9d2d8','#f6f5ee'],fc:'#7d9aa6',d:[['soft',.41,.54,.08],['adip',.73,.77,.03]],a:[['soft',.6,.73,.08]],t:'fork',p:['sheen','#e9f3f3'],sk:{top:[.11,.48,.82,1.00,1.00,.77,.42,.30],bot:[.13,.48,.80,.99,1.00,.78,.41,.29],wid:[.28,.47,.56,.57,.52,.40,.29,.26],sec:1.00,head:.23,ped:.050}},
cutthroat:{f:'trout',h:.225,c:['#70663a','#c79a6a','#f2dfbe'],fc:'#a5754c',d:[['soft',.4,.54,.09],['adip',.73,.77,.03]],a:[['soft',.62,.72,.08]],t:'dent',p:['trout','#d9705a','#33291a','','cut'],sk:{top:[.12,.50,.83,1.00,1.00,.78,.44,.32],bot:[.14,.50,.81,1.00,1.00,.79,.43,.31],wid:[.29,.49,.58,.59,.54,.41,.30,.27],sec:1.00,head:.25,ped:.055}},
sacperch:{f:'pan',h:.38,c:['#4b4a3c','#8c8b72','#e4dfc6'],fc:'#6d6b56',d:[['spin',.28,.56,.09],['soft',.56,.73,.12]],a:[['soft',.54,.73,.1]],t:'dent',p:['bars',7,'#34342b',.5],sk:{top:[.09,.35,.73,1.05,1.01,.67,.37,.28],bot:[.09,.36,.72,.99,1.00,.68,.36,.27],wid:[.23,.35,.41,.41,.38,.30,.24,.22],sec:.70,head:.27,ped:.065}},
bluegill:{f:'pan',h:.44,c:['#34504a','#6f8a6a','#e78b38'],fc:'#4e6656',d:[['spin',.28,.52,.09],['soft',.52,.74,.13]],a:[['soft',.55,.73,.11]],t:'dent',p:['gill',6,'#2b4038'],sk:{top:[.08,.34,.72,1.05,1.02,.66,.34,.26],bot:[.08,.36,.72,1.00,1.00,.67,.33,.25],wid:[.20,.30,.34,.34,.32,.26,.22,.20],sec:.60,head:.25,ped:.060}},
crappie:{f:'pan',h:.39,c:['#4a5a4c','#a9b79f','#eef0de'],fc:'#6f7d68',d:[['spin',.38,.52,.1],['soft',.52,.72,.17]],a:[['soft',.48,.73,.16]],t:'dent',p:['mottle','#2c3830','#dfe6cf'],sk:{top:[.08,.33,.71,1.04,1.01,.65,.30,.22],bot:[.08,.35,.71,.99,1.00,.66,.29,.21],wid:[.21,.31,.35,.35,.32,.25,.20,.18],sec:.60,head:.26,ped:.050}},
channel:{f:'cat',h:.21,c:['#4f5d63','#93a0a0','#f0ede0'],fc:'#647075',d:[['falc',.32,.41,.11],['adip',.7,.77,.04]],a:[['soft',.55,.74,.08]],t:'fork',p:['dots','#2f393d',16],barb:1,sk:{top:[.20,.54,.84,1.02,.94,.70,.44,.32],bot:[.24,.58,.84,.94,1.00,.72,.42,.30],wid:[.60,.95,.92,.72,.58,.42,.30,.26],sec:.90,head:.26,ped:.055}},
bluecat:{f:'cat',h:.235,c:['#4a6076','#8fa5b5','#eef0ec'],fc:'#5a6f84',d:[['falc',.32,.41,.12],['adip',.7,.77,.04]],a:[['long',.52,.76,.09]],t:'fork',p:['sheen','#c3d2da'],barb:1,sk:{top:[.20,.62,.95,1.08,.98,.70,.44,.33],bot:[.24,.58,.84,.95,1.00,.72,.42,.31],wid:[.58,.92,.90,.72,.58,.42,.30,.26],sec:.90,head:.27,ped:.060}},
carp:{f:'carp',h:.31,c:['#6b5628','#b9903f','#f0d99a'],fc:'#a06a34',d:[['falc',.34,.68,.13]],a:[['soft',.62,.71,.08]],t:'fork',p:['scales','#7d6129'],barb:2,sk:{top:[.10,.38,.74,1.06,1.00,.72,.42,.30],bot:[.16,.46,.76,.92,.94,.74,.40,.29],wid:[.28,.44,.52,.53,.49,.38,.29,.26],sec:.85,head:.25,ped:.065}},
greenspotted:{f:'rock',h:.33,c:['#b8622f','#e2904c','#f7ddb8'],fc:'#d07a3c',d:[['spin',.27,.53,.12],['soft',.54,.72,.12]],a:[['soft',.6,.71,.11]],t:'trunc',p:['dots','#4c8a35',60],sk:{top:[.12,.50,.93,1.07,.98,.70,.36,.25],bot:[.14,.48,.79,.95,.95,.71,.34,.25],wid:[.30,.50,.59,.59,.51,.37,.26,.23],sec:.85,head:.26,ped:.060}},
chilipepper:{f:'croak',h:.25,c:['#c14a35','#e88768','#f9e0d0'],fc:'#d4634a',d:[['spin',.29,.54,.1],['soft',.55,.73,.09]],a:[['soft',.6,.71,.09]],t:'dent',p:['line','#d8402a',.03,.02],jaw:1,sk:{top:[.11,.45,.84,1.03,1.00,.73,.38,.25],bot:[.12,.43,.73,.91,.94,.73,.35,.24],wid:[.27,.45,.54,.54,.49,.36,.25,.22],sec:.85,head:.26,ped:.050}},
blackgill:{f:'rock',h:.3,c:['#6e2422','#a8453f','#dfa79b'],fc:'#5a1d1c',d:[['spin',.27,.53,.12],['soft',.54,.72,.11]],a:[['soft',.6,.71,.1]],t:'trunc',p:['mottle','#4a1716','#c26a5e'],sk:{top:[.11,.46,.87,1.05,1.00,.72,.38,.26],bot:[.13,.44,.75,.93,.95,.72,.36,.25],wid:[.28,.47,.56,.57,.50,.37,.26,.23],sec:.85,head:.26,ped:.055}},
cowcod:{f:'rock',h:.35,c:['#cf4a2a','#ef8452','#f9cfae'],fc:'#d9562f',d:[['spin',.26,.53,.107],['soft',.54,.72,.070]],a:[['soft',.6,.71,.062]],t:'trunc',p:['bars',5,'#a8351d',.4],jaw:1,sk:{top:[.13,.66,.97,1.06,.98,.70,.56,.42],bot:[.15,.62,.84,.95,.95,.71,.54,.41],wid:[.33,.55,.64,.63,.54,.39,.28,.24],sec:.90,head:.28,ped:.070}},
sablefish:{f:'cigar',h:.19,c:['#1d2326','#465052','#a6afad'],fc:'#2c3436',d:[['spin',.25,.44,.082],['soft',.6,.73,.034]],a:[['soft',.6,.73,.028]],t:'fork',p:['pale','#6d797a'],sk:{top:[.12,.46,.84,1.04,1.00,.70,.42,.30],bot:[.14,.46,.76,.93,.95,.69,.39,.28],wid:[.28,.46,.55,.56,.50,.37,.27,.24],sec:.95,head:.25,ped:.045}},
opah:{f:'pan',h:.48,c:['#36557f','#8aa0b8','#e58870'],fc:'#d4311f',d:[['falc',.3,.44,.23],['soft',.46,.78,.05]],a:[['soft',.5,.78,.05]],t:'fork',p:['dots','#f2f1ea',70],eye:'#e8b92e',pec:1.9,sk:{top:[.10,.52,.92,1.06,1.00,.72,.22,.16],bot:[.10,.50,.90,1.04,1.00,.74,.22,.16],wid:[.18,.27,.31,.30,.27,.21,.17,.16],sec:.55,head:.31,ped:.065}},
garibaldi:{f:'pan',h:.48,c:['#f05a12','#ff7a1c','#ff9b3d'],fc:'#ff6a14',d:[['long',.26,.76,.11]],a:[['soft',.55,.74,.11]],t:'dent',sk:{top:[.12,.44,.80,1.06,1.01,.68,.36,.28],bot:[.10,.38,.74,1.00,1.00,.69,.35,.27],wid:[.22,.33,.38,.38,.35,.28,.23,.21],sec:.62,head:.27,ped:.065}},
sardineF:{f:'tuna',h:.19,c:['#2d5a78','#c9d8dc','#f6f6f0'],fc:'#8fa6b0',d:[['soft',.42,.52,.07]],a:[],t:'fork',p:['dots','#1d3c52',6],sk:{top:[.06,.40,.80,.98,1,.72,.34,.16],bot:[.08,.48,.88,1.02,1,.72,.32,.15],wid:[.18,.32,.36,.37,.36,.28,.16,.08],sec:.78,head:.21,ped:.063}}
};
function spline(c,p){for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],d=p[i+1],e=p[i+2]||d;c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}}
const hAt=(arr,x)=>{for(let i=1;i<8;i++)if(x<=FX[i]){const t=(x-FX[i-1])/(FX[i]-FX[i-1]);return lerp(arr[i-1],arr[i],t)}return arr[7]};
const strSeed=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);
function drawPattern(c,A,H,R){const P=A.p||[];const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(-x,y,r,0,7);c.fill()};
 if(P[0]==='bars'){c.fillStyle=P[2];c.globalAlpha=P[3];for(let i=0;i<P[1];i++){const x=.24+i*(.56/P[1]),w=P[4]||.026;c.beginPath();c.moveTo(-x,-H*1.2);c.quadraticCurveTo(-x+.012,0,-x-.004,H*.62);c.quadraticCurveTo(-x-w-.004,0,-x-w,-H*1.2);c.fill()}}
 else if(P[0]==='gill'){c.fillStyle=P[2];c.globalAlpha=.4;for(let i=0;i<P[1];i++){const x=.3+i*.085;c.fillRect(-x-.022,-H*1.2,.026,H*1.8)}c.globalAlpha=1;dot(.235,-.03,.034,'#16202b');c.fillStyle='rgba(68,130,190,.6)';c.beginPath();c.ellipse(-.13,.09,.1,.05,.3,0,7);c.fill()}
 else if(P[0]==='stripes'){c.strokeStyle=P[2];c.lineWidth=.009;for(let i=0;i<P[1];i++){const v=-.66+i*.2;c.beginPath();c.moveTo(-.2,v*H);c.bezierCurveTo(-.4,v*H*1.12,-.6,v*H*.85,-.84,v*H*.22);c.stroke()}}
 else if(P[0]==='belly'){c.strokeStyle=P[2];c.lineWidth=.011;for(let i=0;i<P[1];i++){const v=.14+i*.17;c.beginPath();c.moveTo(-(.23+i*.012),v*H);c.bezierCurveTo(-.38,v*H*1.08,-.54,v*H*1.0,-(.74-i*.035),v*H*.62);c.stroke()}}
 else if(P[0]==='slants'){c.strokeStyle=P[2];c.lineWidth=.012;for(let i=0;i<P[1];i++){c.beginPath();c.moveTo(-(.22+i*.09),-H*.18);c.lineTo(-(.42+i*.09),-H*1.05);c.stroke()}}
 else if(P[0]==='line'){c.strokeStyle=P[1];c.lineWidth=P[3];c.beginPath();c.moveTo(-.12,P[2]*.6);c.bezierCurveTo(-.35,P[2]*.6-.01,-.6,P[2]*.3,-.86,0);c.stroke()}
 else if(P[0]==='sheen'){c.fillStyle=P[1];c.globalAlpha=.5;c.beginPath();c.moveTo(-.18,H*.1);c.bezierCurveTo(-.4,H*.0,-.6,H*.05,-.82,0);c.bezierCurveTo(-.6,H*.4,-.4,H*.45,-.18,H*.1);c.fill()}
 else if(P[0]==='checks'){for(let r=0;r<3;r++)for(let i=0;i<8;i++){c.fillStyle=P[1];c.globalAlpha=.75-r*.2;const x=.26+i*.068+(r%2)*.034,y=-H*(.72-r*.34)*(1-Math.max(0,x-.5)*1.1);c.beginPath();c.ellipse(-x,y,.024,.014,0,0,7);c.fill()}}
 else if(P[0]==='dots'){for(let i=0;i<P[2];i++){c.globalAlpha=.35+R()*.45;const x=.16+R()*.66,y=(R()*1.3-.9)*H*(1-Math.max(0,x-.45)*1.1);dot(x,y,.004+R()*.009,P[1])}}
 else if(P[0]==='mottle'){for(let i=0;i<46;i++){c.globalAlpha=.3+R()*.4;c.fillStyle=i%3?P[1]:P[2];const x=.08+R()*.78,y=(R()*1.7-1)*H;c.beginPath();c.ellipse(-x,y,.012+R()*.03,.008+R()*.016,R()*3,0,7);c.fill()}}
 else if(P[0]==='saddles'){for(let i=0;i<8;i++){c.globalAlpha=.85;c.fillStyle=P[1];const x=.16+i*.088;c.beginPath();c.ellipse(-x,-H*.62*(1-Math.max(0,x-.5)),.026,.02,0,0,7);c.fill();c.globalAlpha=.7;dot(x+.044,-H*.05,.011,P[1])}}
 else if(P[0]==='sheep'){c.fillStyle='#2a222b';c.beginPath();c.moveTo(.1,-1);c.lineTo(-.235,-1);c.quadraticCurveTo(-.3,0,-.22,1);c.lineTo(.1,1);c.fill();c.beginPath();c.moveTo(-.64,-1);c.quadraticCurveTo(-.56,0,-.62,1);c.lineTo(-1,1);c.lineTo(-1,-1);c.fill();c.fillStyle='#f4ece0';c.beginPath();c.ellipse(-.07,H*.86,.1,.075,-.4,0,7);c.fill()}
 else if(P[0]==='copper'){c.fillStyle=P[2];c.globalAlpha=.5;for(let i=0;i<4;i++){c.beginPath();c.ellipse(-(.26+i*.12),-H*.6,.045,.05,.3,0,7);c.fill()}c.globalAlpha=.95;c.strokeStyle=P[1];c.lineWidth=.045;c.beginPath();c.moveTo(-.44,H*.02);c.quadraticCurveTo(-.65,-H*.05,-.86,0);c.stroke()}
 else if(P[0]==='pearl'){dot(.4,-H*.72,.03,P[1]);dot(.49,-H*.7,.018,P[1])}
 else if(P[0]==='band'){c.fillStyle=P[1];for(let i=0;i<13;i++){const x=.2+i*.05;c.globalAlpha=.85;c.beginPath();c.ellipse(-x,-.003+R()*.008,.034,.013+R()*.011,0,0,7);c.fill()}c.globalAlpha=.3;for(let i=0;i<20;i++)dot(.2+R()*.5,-H*(.3+R()*.6),.008,P[1])}
 else if(P[0]==='trout'){if(P[1]){c.fillStyle=P[1];c.globalAlpha=.7;c.beginPath();c.moveTo(-.08,0);c.bezierCurveTo(-.3,-H*.4,-.6,-H*.28,-.86,-.01);c.bezierCurveTo(-.6,H*.34,-.3,H*.4,-.08,0);c.fill()}for(let i=0;i<64;i++){c.globalAlpha=.9;const x=.14+R()*.7,y=-H*(R()*1.05-.12)*(1-Math.max(0,x-.5));dot(x,y,.0045+R()*.004,P[2])}if(P[3])for(let i=0;i<14;i++){const x=.24+R()*.55,y=(R()*.6-.3)*H;dot(x,y,.011,'#f3dcae');dot(x,y,.007,P[3])}if(P[4]){c.globalAlpha=1;c.strokeStyle='#d8321f';c.lineWidth=.014;c.beginPath();c.moveTo(-.06,H*.62);c.quadraticCurveTo(-.13,H*.8,-.2,H*.8);c.stroke()}}
 else if(P[0]==='pale'){for(let i=0;i<70;i++){c.globalAlpha=.75;const x=.16+R()*.68,y=(R()*1.35-.85)*H*(1-Math.max(0,x-.5));dot(x,y,.005+R()*.006,P[1])}}
 else if(P[0]==='scales'){c.strokeStyle=P[1];c.globalAlpha=.55;c.lineWidth=.004;for(let r=-4;r<5;r++)for(let i=0;i<16;i++){c.beginPath();c.arc(-(.24+i*.038+(r&1)*.019),r*.033,.021,-1.2,1.2);c.stroke()}}c.globalAlpha=1}
// Draws species k, L units long, centred on 0,0 and facing right.
function drawFish(c,k,L,part){
 if(k==='halibut')return drawHalibut(c,L);if(k==='batray')return drawRay(c,L);
 const A=ART[k],P=profileOf(A),F=[P.top,P.bot],H=A.h/2,R=seeded(strSeed(k));
 c.save();c.scale(L,L);c.translate(.5,0);c.lineJoin='round';c.lineCap='round';
 const bl=A.bill||0,s=1/(1+bl);c.scale(s,s);c.translate(-bl,0);           // leave room for a bill
 const T=FX.map((x,i)=>[-x,-F[0][i]*H]),B=FX.map((x,i)=>[-x,F[1][i]*H]);
 const top=x=>-hAt(F[0],x)*H,bot=x=>hAt(F[1],x)*H;
 const body=()=>{c.beginPath();c.moveTo(...T[0]);spline(c,T);c.lineTo(...B[7]);spline(c,B.slice().reverse());c.quadraticCurveTo(.012,0,...T[0]);c.closePath()};
 const dark='rgba(18,20,34,.28)';
 const fin=(kind,a,b,h,up)=>{const y=x=>(up?top(x):bot(x))*.93,g=up?-1:1,w=b-a;c.beginPath();c.moveTo(-a,y(a));
  if(kind==='spin'){const n=Math.max(4,Math.round(w/.035));for(let i=0;i<=n;i++){const u=i/n,x=a+w*u,e=h*Math.sin(Math.PI*(.18+u*.72))*(1-.25*u);c.lineTo(-(x+.012),y(x)+g*e);if(i<n)c.lineTo(-(x+w/n*.72),y(x)+g*e*.72)}c.lineTo(-b,y(b))}
  else if(kind==='soft'){c.bezierCurveTo(-(a+w*.1),y(a)+g*h*1.15,-(b-w*.02),y(b)+g*h*1.25,-(b+w*.12),y(b)+g*h*.55);c.quadraticCurveTo(-b,y(b)+g*h*.2,-b,y(b))}
  else if(kind==='falc'){c.quadraticCurveTo(-(a+w*.45),y(a)+g*h*.85,-(a+w*.95+h*.35),y(a)+g*h);c.quadraticCurveTo(-(a+w*.85),y(b)+g*h*.35,-b,y(b))}
  else if(kind==='long'){c.bezierCurveTo(-(a+w*.12),y(a)+g*h*1.25,-(a+w*.55),y(a+w*.5)+g*h*.95,-(b+.02),y(b)+g*h*.75);c.lineTo(-b,y(b))}
  else if(kind==='sail'){c.bezierCurveTo(-(a+.02),y(a)+g*h*1.1,-(a+w*.18),y(a)+g*h*1.05,-(a+w*.3),y(a)+g*h*.6);c.quadraticCurveTo(-(a+w*.6),y(a+w*.6)+g*h*.3,-b,y(b))}
  else if(kind==='adip'){c.quadraticCurveTo(-(a+w*.6),y(a)+g*h*1.3,-(b+.015),y(b)+g*h*.7);c.lineTo(-b,y(b))}
  c.closePath();c.fillStyle=A.fc;c.fill();
  c.save();c.clip();c.strokeStyle='rgba(18,20,34,.22)';c.lineWidth=.004;c.beginPath();for(let x=a+.02;x<b+.05;x+=.022){c.moveTo(-x,y(Math.min(x,b)));c.lineTo(-(x+h*.35),y(Math.min(x,b))+g*h*1.3)}c.stroke();c.restore()};
 // tail
 const tx=-.8,ty=.03;c.beginPath();
 if(A.t==='fork'||A.t==='deep'){const s=A.t==='deep'?.2:.15;c.moveTo(tx,-ty);c.quadraticCurveTo(-.89,-.05,-1,-s);c.quadraticCurveTo(-.95,-.05,-.91,0);c.quadraticCurveTo(-.95,.05,-1,s);c.quadraticCurveTo(-.89,.05,tx,ty)}
 else if(A.t==='lunate'){c.moveTo(-.82,-.012);c.quadraticCurveTo(-.9,-.05,-1,-.19);c.quadraticCurveTo(-.945,-.06,-.92,0);c.quadraticCurveTo(-.945,.06,-1,.19);c.quadraticCurveTo(-.9,.05,-.82,.012)}
 else if(A.t==='mako'){c.moveTo(-.8,-.02);c.quadraticCurveTo(-.9,-.06,-1,-.17);c.quadraticCurveTo(-.95,-.05,-.92,-.005);c.quadraticCurveTo(-.94,.05,-.975,.12);c.quadraticCurveTo(-.88,.05,-.8,.02)}
 else if(A.t==='shark'){c.moveTo(-.8,-.02);c.quadraticCurveTo(-.9,-.045,-1,-.11);c.quadraticCurveTo(-.985,-.05,-.93,.0);c.quadraticCurveTo(-.91,.035,-.9,.06);c.quadraticCurveTo(-.85,.03,-.8,.02)}
 else if(A.t==='thresher'){c.moveTo(-.8,-.02);c.bezierCurveTo(-.95,-.07,-1.25,-.2,-1.55,-.44);c.bezierCurveTo(-1.35,-.2,-1.05,-.02,-.93,.005);c.quadraticCurveTo(-.93,.04,-.95,.1);c.quadraticCurveTo(-.86,.05,-.8,.02)}
 else{const n=A.t==='round'?-1.03:A.t==='dent'?-.955:-.985;c.moveTo(tx,-ty);c.quadraticCurveTo(-.88,-.06,-.985,-.115);c.quadraticCurveTo(n,0,-.985,.115);c.quadraticCurveTo(-.88,.06,tx,ty)}
 c.closePath();c.fillStyle=A.fc;c.fill();c.save();c.clip();c.strokeStyle='rgba(18,20,34,.22)';c.lineWidth=.005;c.beginPath();for(let i=-6;i<=6;i++){c.moveTo(-.8,i*.004);c.lineTo(-1.02,i*.03)}c.stroke();c.restore();
 for(const f of A.d||[])fin(...f,1);for(const f of A.a||[])fin(...f,0);
 if(part==='fins'){if(!A.shark&&k!=='swordfish'){c.beginPath();c.moveTo(-.3,bot(.3)*.9);c.quadraticCurveTo(-.36,bot(.3)+.09,-.43,bot(.4)+.05);c.quadraticCurveTo(-.4,bot(.4),-.36,bot(.36)*.9);c.fillStyle=A.fc;c.fill()}if(A.fl){c.fillStyle=A.fl;for(let i=0;i<5;i++){const x=.63+i*.036;for(const g of [1,-1]){const y=(g<0?top(x):bot(x));c.beginPath();c.moveTo(-x,y*.8);c.lineTo(-x-.026,y+g*.022);c.lineTo(-x-.02,y*.8);c.fill()}}}c.restore();return}
 // pelvic fin and bill
 if(!A.shark&&k!=='swordfish'){c.beginPath();c.moveTo(-.3,bot(.3)*.9);c.quadraticCurveTo(-.36,bot(.3)+.09,-.43,bot(.4)+.05);c.quadraticCurveTo(-.4,bot(.4),-.36,bot(.36)*.9);c.fillStyle=A.fc;c.fill()}
 if(bl){c.beginPath();c.moveTo(bl,-.004);c.lineTo(-.06,-.034);c.lineTo(-.06,.02);c.closePath();c.fillStyle=A.c[0];c.fill();c.beginPath();c.moveTo(bl*.34,.018);c.lineTo(-.06,.034);c.lineTo(-.06,.005);c.closePath();c.fill()}
 // body
 const g=c.createLinearGradient(0,-H*1.1,0,H*1.05);g.addColorStop(0,A.c[0]);g.addColorStop(.36,A.c[0]);g.addColorStop(.52,A.c[1]);g.addColorStop(.72,A.c[1]);g.addColorStop(.9,A.c[2]);g.addColorStop(1,A.c[2]);
 body();c.fillStyle=g;c.fill();c.save();c.clip();
 drawPattern(c,A,H,R);
 c.globalAlpha=1;
 // shade: belly shadow plane, light along the back
 c.fillStyle=dark;c.beginPath();c.moveTo(.05,H*2);c.lineTo(.05,H*.7);c.bezierCurveTo(-.2,H*.55,-.5,H*.62,-.9,H*.02);c.lineTo(-.9,H*2);c.globalAlpha=.55;c.fill();c.globalAlpha=1;
 c.strokeStyle='rgba(255,255,255,.34)';c.lineWidth=.012;c.beginPath();c.moveTo(T[1][0],T[1][1]+.016);spline(c,T.slice(1,7).map(p=>[p[0],p[1]+.016]));c.stroke();
 c.restore();
 // finlets
 if(A.fl){c.fillStyle=A.fl;for(let i=0;i<5;i++){const x=.63+i*.036;for(const g of [1,-1]){const y=(g<0?top(x):bot(x));c.beginPath();c.moveTo(-x,y);c.lineTo(-x-.026,y+g*.022);c.lineTo(-x-.02,y);c.fill()}}}
 // gill, pectoral, mouth, eye
 if(A.shark){c.strokeStyle='rgba(18,20,34,.45)';c.lineWidth=.005;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-.2-i*.014,-H*.3);c.quadraticCurveTo(-.212-i*.014,0,-.2-i*.014,H*.35);c.stroke()}}
 else{c.strokeStyle='rgba(18,20,34,.3)';c.lineWidth=.008;c.beginPath();c.moveTo(-.2,-H*.62);c.quadraticCurveTo(-.255,0,-.17,H*.66);c.stroke()}
 c.beginPath();const px=A.shark?.27:.25,py=A.shark?H*.42:H*.22,pl=A.shark||A.t==='lunate'?.19:.13;c.moveTo(-px,py-.012);c.quadraticCurveTo(-px-pl*.5,py+.0,-px-pl,py+(A.shark?.13:.055));c.quadraticCurveTo(-px-pl*.35,py+.055,-px-.01,py+.024);c.closePath();c.fillStyle=A.fc;c.fill();c.strokeStyle='rgba(18,20,34,.25)';c.lineWidth=.005;c.stroke();
 c.strokeStyle='rgba(18,20,34,.6)';c.lineWidth=.007;c.beginPath();if(A.shark){c.moveTo(-.035,H*.3);c.quadraticCurveTo(-.08,H*.62,-.12,H*.42)}else{c.moveTo(.004,H*.1);c.quadraticCurveTo(-.05,H*(A.jaw?.34:.2),A.jaw?-.12:-.065,H*(A.jaw?.4:.26))}c.stroke();
 const ex=k==='dorado'?.1:A.shark?.085:.095,ey=top(ex)*(A.h<.16?.28:.34),er=A.bigeye?.026:A.h<.16?.013:A.shark?.012:clamp(A.h*.068,.014,.024);
 dot2(c,-ex,ey,er*1.25,A.eye||'#e9d38a');dot2(c,-ex,ey,er*.8,'#10131c');dot2(c,-ex+er*.3,ey-er*.3,er*.26,'#fff');
 if(A.barb){c.strokeStyle=A.c[0];c.lineWidth=.007;const n=A.barb===1?[[.13,.1],[.1,.17],[.04,.16]]:[[.02,.08]];for(const [dx,dy] of n){c.beginPath();c.moveTo(-.02,H*.35);c.quadraticCurveTo(.0,dy*.7,-dx,dy+.03);c.stroke()}if(A.barb===1){c.beginPath();c.moveTo(-.02,-H*.2);c.quadraticCurveTo(.05,-.1,.03,-.16);c.stroke()}}
 if(A.horn){c.fillStyle=A.fc;c.beginPath();c.moveTo(-.11,top(.11)+.01);c.lineTo(-.135,top(.12)-.045);c.lineTo(-.16,top(.15)+.01);c.fill()}
 c.restore()}
function dot2(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function drawHalibut(c,L){const R=seeded(41);c.save();c.scale(L,L);c.translate(.5,0);
 const T=[[0,0],[-.06,-.09],[-.2,-.19],[-.42,-.225],[-.62,-.15],[-.78,-.05],[-.84,-.035]],B=T.map(p=>[p[0],-p[1]*.95+.01]);
 c.fillStyle='#8a7248';c.beginPath();c.moveTo(-.08,-.1);spline(c,[[-.08,-.1],[-.3,-.27],[-.46,-.3],[-.66,-.2],[-.8,-.05]]);c.lineTo(-.8,.05);spline(c,[[-.8,.05],[-.66,.2],[-.46,.29],[-.3,.26],[-.14,.12]]);c.fill();
 c.save();c.clip();c.strokeStyle='rgba(50,36,16,.35)';c.lineWidth=.004;c.beginPath();for(let i=0;i<44;i++){const x=-.08-i*.017;c.moveTo(x,-.32);c.lineTo(x+.03,0);c.lineTo(x,.32)}c.stroke();c.restore();
 c.beginPath();c.moveTo(-.8,-.03);c.quadraticCurveTo(-.9,-.09,-.99,-.13);c.quadraticCurveTo(-.965,0,-.99,.13);c.quadraticCurveTo(-.9,.09,-.8,.03);c.fill();
 c.beginPath();c.moveTo(0,0);spline(c,T);c.lineTo(...B[6]);spline(c,B.slice().reverse());c.closePath();const g=c.createLinearGradient(0,-.22,0,.22);g.addColorStop(0,'#6d5a36');g.addColorStop(.5,'#a48b59');g.addColorStop(1,'#80693f');c.fillStyle=g;c.fill();c.save();c.clip();
 for(let i=0;i<90;i++){c.globalAlpha=.35+R()*.4;dot2(c,-.05-R()*.76,(R()-.5)*.42,.006+R()*.014,i%2?'#4c3b20':'#d9c793')}c.globalAlpha=1;
 c.strokeStyle='rgba(40,28,12,.4)';c.lineWidth=.006;c.beginPath();c.moveTo(-.17,-.02);c.bezierCurveTo(-.24,-.12,-.32,-.02,-.84,0);c.stroke();c.fillStyle='rgba(18,20,34,.2)';c.beginPath();c.ellipse(-.45,.22,.42,.12,0,0,7);c.fill();c.restore();
 c.strokeStyle='#3b2c14';c.lineWidth=.008;c.beginPath();c.moveTo(-.004,.012);c.quadraticCurveTo(-.05,.03,-.1,.07);c.stroke();
 for(const [x,y] of [[-.085,-.055],[-.105,.0]]){dot2(c,x,y,.022,'#e2cf90');dot2(c,x,y,.013,'#10131c');dot2(c,x+.004,y-.005,.004,'#fff')}
 c.beginPath();c.moveTo(-.2,.02);c.quadraticCurveTo(-.26,.0,-.33,.05);c.quadraticCurveTo(-.26,.07,-.2,.045);c.fillStyle='#6a5632';c.fill();c.restore()}
function drawRay(c,L){c.save();c.scale(L,L);c.translate(.42,0);
 c.strokeStyle='#33291f';c.lineWidth=.014;c.lineCap='round';c.beginPath();c.moveTo(-.42,.0);c.bezierCurveTo(-.6,-.03,-.8,.05,-.95,-.02);c.stroke();
 c.fillStyle='#2e261f';c.beginPath();c.moveTo(-.06,.03);c.bezierCurveTo(-.2,.12,-.3,.26,-.5,.33);c.bezierCurveTo(-.44,.2,-.42,.1,-.42,.02);c.fill();
 const g=c.createLinearGradient(0,-.3,0,.12);g.addColorStop(0,'#6a5847');g.addColorStop(1,'#3f342a');c.fillStyle=g;c.beginPath();c.moveTo(.04,-.02);c.bezierCurveTo(-.02,-.09,-.1,-.08,-.14,-.1);c.bezierCurveTo(-.22,-.2,-.34,-.34,-.56,-.4);c.bezierCurveTo(-.48,-.26,-.45,-.1,-.44,.0);c.bezierCurveTo(-.36,.08,-.2,.1,-.06,.07);c.bezierCurveTo(.02,.05,.06,.02,.04,-.02);c.fill();
 c.fillStyle='#e8ddc8';c.beginPath();c.moveTo(.035,.02);c.bezierCurveTo(-.02,.075,-.2,.1,-.34,.055);c.bezierCurveTo(-.2,.07,-.05,.05,.035,.02);c.fill();
 c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=.01;c.beginPath();c.moveTo(-.14,-.09);c.bezierCurveTo(-.23,-.19,-.34,-.32,-.54,-.385);c.stroke();
 dot2(c,-.03,-.03,.017,'#e9d38a');dot2(c,-.03,-.03,.011,'#10131c');c.restore()}
const lenOf=w=>34*Math.pow(Math.max(w,.4),.3);
