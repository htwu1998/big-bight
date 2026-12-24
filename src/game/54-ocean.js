// ───────── What the whole ocean is doing: El Niño years, normal years and La Niña years ─────────
// e = strength, dt = how much warmer or colder the island water runs, in °F
const OCS={n2:{e:1,dt:5,n:['Strong El Niño','强厄尔尼诺']},n1:{e:.45,dt:2.3,n:['Mild El Niño','弱厄尔尼诺']},z:{e:0,dt:0,n:['Normal year','正常年份']},a:{e:-.75,dt:-2.8,n:['La Niña','拉尼娜']}};
// the cycle turns with your trips. It opens in a strong El Niño, like the real winter of 2026
const OSEQ=[['n2',12],['n1',7],['z',10],['a',8],['z',7],['n1',7]],ocLeft=()=>OSEQ[(S.oc?.i||0)%OSEQ.length][1]-(S.oc?.n||0);
const ocKey=()=>G.on&&OCS[G.oc]?G.oc:OCS[S.ocx]?S.ocx:OSEQ[(S.oc?.i||0)%OSEQ.length][0],OCEAN=()=>OCS[ocKey()];
function ocTurn(){const o=S.oc||(S.oc={i:0,n:0});o.n++;S.fs=Math.random()*1e9|0;if(o.n>=OSEQ[o.i%OSEQ.length][1]){o.i=(o.i+1)%OSEQ.length;o.n=0;if(!OCS[S.ocx])return tr(`The ocean is changing: ${OCEAN().n[0]}`,`海况变了：${OCEAN().n[1]}`)}return''}
// visitors from the south: how common each is at each island in a strong El Niño
const VIS={wahoo:{cortes:1.8,catalina:.9,clemente:1.2,coronados:1.5,sbi:.6,nicolas:.35},bluemarlin:{cortes:.7,catalina:.5,clemente:.55,coronados:.4,sbi:.2},skipjack:{cortes:5.5,catalina:5,clemente:5.5,coronados:5.5,sbi:3.5,nicolas:2.4,anacapa:2.2,santacruz:1.8,santarosa:.9,sanmiguel:.5},trigger:{catalina:1.8,clemente:1.6,coronados:2.4,sbi:.9,anacapa:.8,santacruz:.6},dorado:{catalina:3,sbi:1.8,nicolas:1.1,anacapa:1.2,santacruz:.9,santarosa:.4},yellowfin:{catalina:2.2,sbi:1.5,nicolas:1.2,anacapa:.7,santacruz:.5}};
const VKIND={reef:{wahoo:2.2,bluemarlin:3.4,skipjack:1.7,dorado:1.6,yellowfin:1.6,trigger:.25},cove:{trigger:1.8,wahoo:.25,bluemarlin:0,skipjack:.5},end:{wahoo:1.4,skipjack:1.2}};
// the locals feel it too: warm-water fish spread, cold-water fish and the squid eaters thin out
const WARMF={yellowtail:.35,dorado:1.2,yellowfin:1.1,marlin:.8,bonito:.2,barracuda:.25,swordfish:.15,mako:.1},COLDF={vermilion:.35,copper:.4,lingcod:.4,cabezon:.35,bocaccio:.3,wsb:.4,halibut:.2,bluefin:.15,sculpin:.1};
const onlyVis=k=>k==='wahoo'||k==='bluemarlin'||k==='trigger'||k==='skipjack';
const visE=(k,e)=>e>0?Math.pow(e,k==='bluemarlin'||k==='wahoo'?1.6:.9):k==='skipjack'&&!e?.06:0;
const ocMul=(k,e=OCEAN().e)=>WARMF[k]?Math.max(.25,1+WARMF[k]*(e>0?e:e*.9)):COLDF[k]?Math.max(.4,1-COLDF[k]*(e>0?e:e*.7)):1;
// every fish at a spot today, with the ocean and whatever is going on around the boat worked in
let FKEY='',FCACHE={};
function fishOf(P){const e=OCEAN().e,ev=G.on&&P===G.P&&S.trip?EVX():null,key=ocKey()+(ev?ev.id:'');if(key!==FKEY){FKEY=key;FCACHE={}}const q=P.id+P.sp?.i;if(FCACHE[q])return FCACHE[q];const f={};for(const k in P.fish)f[k]=P.fish[k]*(P.sea?ocMul(k,e):1);
 if(P.sea&&!P.deep)for(const k in VIS){const v=(VIS[k][P.id]||0)*(VKIND[P.sp?.kind]?.[k]??1)*visE(k,e)*(P.sp?.fam?.length?.5:1);if(v>.02)f[k]=Math.max(f[k]||0,v)}
 if(ev){for(const k in ev.add)if(!f[k]&&(!onlyVis(k)||e>0))f[k]=ev.add[k];for(const k in ev.mul)if(f[k])f[k]*=ev.mul[k];if(ev.top)for(const k in f)if(!isBottom(k))f[k]*=ev.top;if(ev.all)for(const k in f)f[k]*=ev.all}
 return FCACHE[q]=f}
// what makes this year different here, in words
const visHere=id=>Object.keys(VIS).filter(k=>(VIS[k][id]||0)*visE(k,OCEAN().e)>.12&&!(PLACES[id].fish[k]>1)).sort((a,b)=>SP[b].rar-SP[a].rar);
const nmLow=k=>lc((SP[k].alt||SP[k].n).replace(/^Finescale |( tuna)$/g,''));
function ocWords(id){const o=OCEAN(),v=visHere(id);return o.e>.8?tr(`Island water runs about ${Math.round(o.dt)}°F warmer than usual.${v.length?` ${(a=>a[0][0].toUpperCase()+a.join(', ').slice(1))(v.slice(0,5).map(k=>nmLow(k)))} have moved up from Mexico.`:''} Fewer rockfish and squid, more winter storms.`,`海水比往年高约 ${Math.round(o.dt)}°F。${v.length?v.map(k=>SP[k].n).join('、')+'从墨西哥北上。':''}石斑鱼和鱿鱼变少，冬天风暴更多。`):o.e>0?tr(`Water a couple of degrees warm.${v.length?` A few ${v.slice(0,3).map(nmLow).join(', ')} around.`:''}`,`海水略暖。${v.length?'偶尔有'+v.slice(0,3).map(k=>SP[k].n).join('、')+'。':''}`):o.e<0?tr('Cold water. Great for rockfish, lingcod and white seabass, poor for tuna and mahi mahi.','海水偏冷。石斑鱼、长蛇齿鱼和白海鲈都好，金枪鱼和鬼头刀很少。'):tr('Water close to the long-term average.','水温接近多年平均。')}
// ───────── Weather with consequences ─────────
// one forecast for the day, worked out per island from the same roll of the dice, so the planner and the trip agree
let WXC={};const wxSeed=()=>S.fs??(S.fs=Math.random()*1e9|0);
function wxFor(id=S.place){const k=[id,S.month,S.sky,wxSeed(),ocKey()].join();if(WXC.k0!==k.slice(id.length))WXC={k0:k.slice(id.length)};return WXC[id]||(WXC[id]=makeWeather(id,S.month,S.sky,seeded(wxSeed()*7+13),seeded(wxSeed()*3+strSeed(id))))}
const peakWind=w=>Math.max(windNow(w,9),windNow(w,12),windNow(w,15));
// 0 = flat calm, 1 = nobody should be out
const roughOf=w=>clamp((peakWind(w)-12)/17+Math.max(0,w.swell-6)*.07,0,1);
const seaTag=w=>{const p=peakWind(w);return p>=34?tr('Gale warning','大风警报'):p>=21||w.swell>=8?tr('Small craft advisory','小艇警告'):''};
// how far the skiff can run and still get home in this
const calmReach=(k=myHull())=>{const r=FLEET[k].reach;return r[clamp(boatSet(k).eng|0,0,r.length-1)]};
function reachOf(id=S.place,k=myHull()){const m=calmReach(k),b=boatSet(k);if(!PLACES[id].sea||k==='kayak')return m;const w=wxFor(id),r=roughOf(w),f=(1-.68*r*softOf(k,b))*(w.fog>.3&&!b.radar?.85:1);return Math.round(m*Math.min(1,f))}
const farm=()=>Math.max(...Object.values(MILES));
const tooFar=(id,k=myHull())=>!!PLACES[id].sea&&MILES[id]>reachOf(id,k);
// party boats stay tied up in a real blow
const blown=id=>!!PLACES[id].sea&&tooFar(id)&&(w=>peakWind(w)>=27&&MILES[id]>30)(wxFor(id));
const farWords=(id,k=myHull())=>{const P=PLACES[id],c=calmReach(k),r=reachOf(id,k);return blown(id)?tr(`Too rough today. Nobody is running ${MILES[id]} miles in this.`,`今天风浪太大，没有船会跑 ${MILES[id]} 英里。`):MILES[id]>c?tr(`${P.s} is ${MILES[id]} miles out and your boat is good for ${c}.`,`${P.s}离岸 ${MILES[id]} 英里，你的船只能跑 ${c} 英里。`):tr(`${P.s} is ${MILES[id]} miles out. In this wind your boat should turn back at ${r}.`,`${P.s}离岸 ${MILES[id]} 英里。这种风里，你的船最多跑 ${r} 英里。`)};
function wxCard(id){const P=PLACES[id],w=wxFor(id),p=Math.round(peakWind(w)),m=Math.round(windNow(w,7)),tag=P.sea?seaTag(w):p>=25?tr('Lake wind advisory','湖面大风警告'):'',c=calmReach(),r=reachOf(id),bits=[P.sea?tr(`${Math.round(w.swell)} ft swell`,`浪 ${Math.round(w.swell)} 英尺`):'',w.fog>.25?tr('fog early','早上有雾'):'',w.rain>.1?tr('rain','有雨'):''].filter(Boolean).join(tr(', ','，'));
 return`<div class="row wxr ${tag?'bad':''}"><span class="big" style="font-size:16px">${p}<br>${tr('kn','节')}</span><div><b>${wxName(w)}${tag?`<em>${tag}</em>`:''}</b><small>${comp(w.dir)} ${m===p?p:`${Math.min(m,p)} ${tr('to','到')} ${p}`} ${tr('knots by afternoon','节（下午最大）')}${bits?tr(', ','，')+bits:''}${tr('. ','。')}${P.sea?(r>=farm()?tr('Your boat can go anywhere today.','你的船今天哪里都能去。'):r<c?tr(`Your boat can run ${r} miles today, ${c} when it is calm.`,`你的船今天能跑 ${r} 英里，平静时 ${c} 英里。`):tr(`Your boat can run its full ${c} miles.`,`你的船能跑满 ${c} 英里。`)):''}${tr(' ','')}${biteWx(w,P)}</small></div><button class="go alt" data-wait="1">${tr('Wait a day','等一天')}</button></div>`}
const biteWx=(w,P)=>w.rain>.3?(P.sea?tr('Rain slows the surface bite, the bottom does not care.','下雨时上层咬口变慢，底层不受影响。'):tr('Rain washes food in. Trout and catfish turn on.','雨水冲来食物，鳟鱼和鲶鱼更爱开口。')):peakWind(w)>24?tr('Hard to feel a bite in this.','这种风里很难感觉到咬口。'):w.cover>.85?tr('Low light keeps fish feeding longer.','光线弱，鱼开口的时间更长。'):peakWind(w)<7?tr('Glassy water: line-shy fish see everything.','水面像镜子，怕线的鱼看得很清楚。'):tr('A little chop hides your line.','有点小浪，正好遮住鱼线。');
// how the day's weather changes the bites
const chopSee=w=>{const n=windNow(w,S.hour);return n<5&&w.cover<.6?.93:n>7&&n<18?1.08:1};
const wxBite=(k,w)=>{const b=isBottom(k),n=w.wind;return(w.rain>.3?(PLACES[S.place].sea?(b?1:.82):/rainbow|brown|cutthroat|channel|bluecat|striper/.test(k)?1.25:.95):1)*(n>24?(b?.8:.7):1)};
// the ride eats part of the day
const slowRide=(w,k=myHull())=>1+.55*roughOf(w)*softOf(k);
