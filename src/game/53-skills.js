// ───────── What you learn on the water: four skills that grow by doing, three kinds of water, and every ladder in the open ─────────
const SKL={cast:['Casting','抛投'],sense:['Fish Sense','鱼感'],hands:['Hands','手上功夫'],knot:['Knot Craft','绑结']},SKX=[0,40,110,230,420,700,1100,1650,2400,3400];
const lvOf=x=>{let l=1;while(l<10&&x>=SKX[l])l++;return l};
// a save from before skills gets credit for the fish already in its logbook
const skSeed=s=>{const n=fishN(s),k=Object.keys(s.caught).length;return{cast:Math.min(700,Math.round((s.casts||0)*1.6)),sense:Math.min(700,k*22+n*4),hands:Math.min(700,n*16),knot:Math.min(700,n*6)}};
const waterOf=k=>!placesOf(k).some(p=>p.sea)?'lake':TROPH.includes(k)||SP[k].md>150?'blue':'coast';
const paSeed=s=>{const o={lake:0,coast:0,blue:0};for(const k in s.caught)o[waterOf(k)]+=Math.min(12,s.caught[k].n)*SP[k].rar;return o};
const sks=()=>S.sk||(S.sk=skSeed(S)),pas=()=>S.pa||(S.pa=paSeed(S)),skl=k=>lvOf(sks()[k]||0);
// what each level is worth, in the numbers the game uses
const SKN={meter:l=>1+(l-1)*.06,cast:l=>1+(l-1)*.015,win:l=>1+(l-1)*.05,see:l=>Math.min(7,4+((l-1)/2|0)),reel:l=>1+(l-1)*.03,easy:l=>1-(l-1)*.045,knot:l=>1+(l-1)*.012,wear:l=>1-(l-1)*.07};
const pct=x=>Math.round(Math.abs(x-1)*100);
const SKFX={
cast:l=>tr(`Meter ${pct(SKN.meter(l))}% slower, casts ${pct(SKN.cast(l))}% longer`,`力度条慢 ${pct(SKN.meter(l))}%，抛投远 ${pct(SKN.cast(l))}%`),
sense:l=>tr(`Lists ${SKN.see(l)} kinds of fish, ${pct(SKN.win(l))}% longer to set the hook${l>=6?', and you can tell what is biting':l>=3?', and you can tell big from small':''}`,`名单显示 ${SKN.see(l)} 种鱼，扬竿时间长 ${pct(SKN.win(l))}%${l>=6?'，能分辨是什么鱼在咬':l>=3?'，能分辨大鱼小鱼':''}`),
hands:l=>tr(`Reel ${pct(SKN.reel(l))}% faster, fish shake off ${pct(SKN.easy(l))}% less`,`收线快 ${pct(SKN.reel(l))}%，脱钩少 ${pct(SKN.easy(l))}%`),
knot:l=>tr(`Knots ${pct(SKN.knot(l))}% stronger, and they wear ${pct(SKN.wear(l))}% slower`,`线结强 ${pct(SKN.knot(l))}%，磨损慢 ${pct(SKN.wear(l))}%`)};
const SKHOW={cast:['Cast. Stop the ring near full for a clean one.','多抛竿，力度条接近满时松手最好。'],sense:['Set hooks, find new species.','多扬竿，多找新鱼种。'],hands:['Land fish. Bigger ones teach more.','多上鱼，鱼越大学得越多。'],knot:['Fight fish close to the limit and win. Retie worn knots.','在极限拉力下把鱼拉上来，及时重绑磨损的结。']};
// what earned it: [skill, words]. A trip keeps the sum of each (xw), so the dock can say where the points came from
const XPW={clean:['cast','clean cast','抛得漂亮'],cast:['cast','cast','抛投'],perf:['sense','perfect hookset','完美扬竿'],good:['sense','good hookset','扬竿不错'],mark:['sense','place marked','标记钓点'],late:['sense','late hookset','扬竿晚了'],kind:['sense','new species','新鱼种'],fish:['hands','fish landed','上鱼'],won:['knot','fight won','遛鱼成功'],tie:['knot','worn knot retied','重绑旧结']};
let xpSay=()=>{};// the line above the button, see 99j-xp
function learn(k,n,w){n=Math.round(n);if(!(n>0))return;if(w){if(S.trip){const q=S.trip.xw||(S.trip.xw={}),o=q[w]||(q[w]=[0,0]);o[0]++;o[1]+=n}xpSay(k,n,w)}const s=sks(),a=skl(k);s[k]=(s[k]||0)+n;if(S.trip){const t=S.trip.xp||(S.trip.xp={});t[k]=(t[k]||0)+n}const b=skl(k);if(b>a)lvUp(`${tr(...SKL[k])} ${b}. ${SKFX[k](b)}`)}
// tying a tired knot again teaches a little, a good one nothing
const learnTie=r=>{if((r?.cond??1)<.8)learn('knot',4,'tie')};
const xpWhy=(t,k)=>Object.entries(t?.xw||{}).filter(([w])=>XPW[w]?.[0]===k).map(([w,[n,x]])=>`${tr(XPW[w][1],XPW[w][2])}${n>1?' ×'+n:''} +${x}`).join(tr(', ','，'));
// good news waits until your hands are free
const LVQ=[];function lvUp(t){LVQ.push(t);setTimeout(()=>{if(!G.on||!/^(fight|land|card|fly)$/.test(G.mode))lvOut()},80)}
function lvOut(){if(!LVQ.length)return;snd.level();LVQ.splice(0).slice(-3).forEach((t,i)=>setTimeout(()=>feed(t,'lv'),i*900))}
// where you fish the most shapes the angler you become
const WAYS={lake:['Lake','湖泊'],coast:['Islands','近岸'],blue:['Bluewater','外海']},WAYU={lake:['lake fish','条湖鱼'],coast:['island fish','条近岸鱼'],blue:['bluewater fish','条外海鱼']},WAYX=[8,30,80];
const WAYP={lake:[['Line of 8 lb or less holds 15% more','8 磅以下的线多承受 15%'],['Lake fish bite 20% more at the right depth','深度对时，湖鱼咬口多 20%'],['Trophy lake fish show up half again as often','湖里的大物多出现一半']],coast:[['30% fewer snags','挂底少 30%'],['Fish take 30% longer to reach the rocks','鱼钻进礁石要多花 30% 时间'],['Live and fresh bait gets 20% more bites','活饵鲜饵咬口多 20%']],blue:[['Rods lift 15% more on big water','在外海，竿子多抬起 15%'],['Offshore fish show up 8% more often','外海大鱼多 8% 的机会出现'],['Fish over 40 lb tire 15% sooner','40 磅以上的鱼早 15% 没力气']]};
const way=k=>WAYX.filter(v=>(pas()[k]||0)>=v).length;
const wayHere=(k,P=G.P)=>!P.sea?'lake':TC.on||P.deep||P.sp?.kind==='reef'||TROPH.includes(k)?'blue':'coast';
function drift(k){const w=wayHere(k),p=pas(),a=way(w);p[w]=(p[w]||0)+SP[k].rar;const b=way(w);if(b>a)lvUp(`${tr(...WAYS[w])} ${b}. ${tr(...WAYP[w][b-1])}`)}
// points, ranks, and what a promotion pays
const RKPAY=[0,100,250,500,1000,2500],rankIx=p=>RANKS.filter(r=>p>=r[0]).length-1;
function addPts(n){const a=S.rk??rankIx(S.pts);S.pts+=n;const b=rankIx(S.pts);S.rk=Math.max(a,b);if(b<=a)return'';let c=0;for(let i=a+1;i<=b;i++)c+=RKPAY[i];S.cash+=c;snd.level();return tr(`Promoted to ${RANKS[b][1].toLowerCase()}. +${money(c)}`,`升为${RANKS[b][1]}，奖金 +${money(c)}`)}
// a big fish on light line is worth more points
const ltOf=(w,B)=>clamp(1+.225*Math.log2(Math.max(.01,w/B)/.25),1,2);
// how much a fish minds seeing the line, 0 to 1
const SHY={rainbow:.6,brown:1,cutthroat:.7,kokanee:.4,mackinaw:.4,largemouth:.6,smallmouth:.5,striper:.3,carp:1,crappie:.3,sacperch:.2,calico:.4,yellowtail:.6,wsb:.7,bluefin:1,yellowfin:1,dorado:.4,bonito:.3,barracuda:.2,halibut:.3,opaleye:1,marlin:.4,swordfish:.3,opah:.3,wahoo:.3,skipjack:.5,bluemarlin:.4,trigger:.6};
const shyOf=(k,see)=>Math.pow(clamp(see,.4,1.4),1.9*(SHY[k]||0));
const shyWord=k=>{const s=SHY[k]||0;return s>=.9?tr('Very line-shy','非常怕线'):s>=.55?tr('Line-shy','怕线'):''};
// how well what is tied on suits a fish: 2 good, 1 fair, 0 poor
const fitN=v=>v>=.55?2:v>=.25?1:0,baitFit=(k,E=G.E||rigEnd())=>fitN((SP[k].like[E.f]||0)*endFit(k,SP[k].zone[0]*100,E));
// up to three it really wants. A fish that likes nothing much (the opaleye eats seaweed) still gets the best there is, never an empty line
const bestOn=k=>{const L=Object.entries(SP[k].like).filter(([l,v])=>v>0&&LURES[l]).sort((a,b)=>b[1]-a[1]),q=L.filter(e=>e[1]>=.55);return(q.length?q.slice(0,3):L.slice(0,1)).map(([l])=>LURES[l].n)};
const timeWord=k=>({dawn:tr('early and late','清晨和傍晚'),day:tr('daytime','白天'),night:tr('night','夜里'),dusk:tr('evening','傍晚')})[SP[k].time]||'';
// ── every ladder on one page ──
const lvBar=(p,c='')=>`<div class="lvb ${c}"><i style="width:${Math.round(clamp(p,0,1)*100)}%"></i></div>`;
const lvFmt=n=>n.toLocaleString('en-US');
// how each skill earns, one line each — the numbers are what learn() pays at its call sites
const SKEARN={cast:()=>tr('Every cast +2 · a clean cast +7','每抛一次 +2 · 抛得漂亮 +7'),sense:()=>tr('A hookset +4 to +11 · a new species +20','扬竿 +4 到 +11 · 新鱼种 +20'),hands:()=>tr('Land fish: +6 and up, more for bigger fish','钓上鱼：+6 起，鱼越大越多'),knot:()=>tr('Win a fight near the limit · retie a worn knot +4','在极限拉力下遛赢 · 重绑磨损的结 +4')};
function skRow(k,gain,why){const x=sks()[k]||0,l=lvOf(x),mx=l>=10,a=SKX[l-1],b=SKX[l],fx=l>1?SKFX[k](l):tr(...SKHOW[k]);
 const cnt=mx?tr(`Lv ${l} · ${lvFmt(x)} pts`,`${l} 级 · ${lvFmt(x)} 点`):tr(`Lv ${l} · ${lvFmt(x)} / ${lvFmt(b)} pts`,`${l} 级 · ${lvFmt(x)} / ${lvFmt(b)} 点`);
 const nx=mx?`<small class="got">✓ ${tr('Max level','已满级')}</small>`:`<small class="nx">${tr(`Next: ${lvFmt(b-x)} points to level ${l+1} — `,`下一级：再得 ${lvFmt(b-x)} 点升到 ${l+1} 级 — `)}${(()=>{const f=SKFX[k](l+1);return LANG==='zh'?f:f[0].toLowerCase()+f.slice(1)})()}</small>`;
 return`<div class="skr"><span class="big">${l}</span><div><div class="skh"><b>${tr(...SKL[k])}${gain?` <em>+${gain}</em>`:''}</b><span class="skp">${cnt}</span></div>${lvBar(mx?1:(x-a)/(b-a))}${why?`<small class="why">${why}</small>`:''}<small class="fx">${fx}</small>${nx}</div></div>`}
function growHtml(){const r=rankIx(S.pts),nx=RANKS[r+1],pts=S.pts.toLocaleString('en-US'),topK=Object.keys(SKL).reduce((m,k)=>skl(k)>skl(m)?k:m,'cast');
 let h=`<div class="rk"><b>${RANKS[r][1]}</b><span>${pts} ${tr('XP','经验')}</span>${nx?lvBar((S.pts-RANKS[r][0])/(nx[0]-RANKS[r][0]))+`<small>${tr(`${(nx[0]-S.pts).toLocaleString('en-US')} to ${nx[1].toLowerCase()}, which pays ${money(RKPAY[r+1])}`,`再得 ${(nx[0]-S.pts).toLocaleString('en-US')} 经验升为${nx[1]}，奖金 ${money(RKPAY[r+1])}`)}</small>`:lvBar(1)}<small>${tr(`Top skill: ${SKL[topK][0]} · Lv ${skl(topK)}`,`最强技能：${SKL[topK][1]} · ${skl(topK)} 级`)}</small></div>
 <h3>${tr('How you earn points','熟练度怎么来')}</h3><div class="led earn">${Object.keys(SKL).map(k=>`<p class="lg"><span><b>${tr(...SKL[k])}</b> — ${SKEARN[k]()}</span></p>`).join('')}</div>
 <h3>${tr('Skills','技能')}</h3><div class="sks">${Object.keys(SKL).map(k=>skRow(k)).join('')}</div>
 <h3>${tr('Your kind of water','你的水域')}</h3><p class="note" style="margin:0 0 8px">${tr('Each fish you land counts toward the water it came from. A common one counts as 1, rarer ones as 2 to 5.','每条鱼都会算进它所在的水域：常见的算 1 条，稀有的算 2 到 5 条。')}</p><div class="sks">${Object.keys(WAYS).map(w=>{const x=pas()[w]||0,l=way(w),mx=l>=WAYX.length,b=WAYX[l],a=l?WAYX[l-1]:0,cnt=mx?tr(`${lvFmt(x)} ${WAYU[w][0]}`,`${lvFmt(x)} ${WAYU[w][1]}`):tr(`${lvFmt(x)} / ${lvFmt(b)} ${WAYU[w][0]}`,`${lvFmt(x)} / ${lvFmt(b)} ${WAYU[w][1]}`);return`<div class="skr"><span class="big">${l}</span><div><div class="skh"><b>${tr(...WAYS[w])}</b><span class="skp">${cnt}</span></div>${lvBar(b?(x-a)/(b-a):1)}${WAYP[w].map((p,i)=>i<l?`<small class="got">✓ ${tr(...p)}</small>`:i===l?`<small class="nx">${tr('Next: ','下一项：')}${tr(...p)}${tr(` — ${lvFmt(b-x)} more ${WAYU[w][0]} to go`,` — 还差 ${lvFmt(b-x)} ${WAYU[w][1]}`)}</small>`:`<small class="nx">${tr(...p)}</small>`).join('')}${mx?`<small class="got">✓ ${tr('All perks unlocked','全部加成已解锁')}</small>`:''}</div></div>`}).join('')}</div>
 <h3>${tr('Trophies','目标大物')} <small>${Object.keys(S.sig).length} / ${Object.keys(PLACES).length}</small></h3><p class="note" style="margin:0 0 8px">${tr('One fish at each place, $150 the first time you land it.','每个地点一种鱼，第一次钓到奖 $150。')}</p><div class="rows trs">${Object.values(PLACES).map(p=>`<div class="row ${S.sig[p.id]?'on':''}"><canvas data-f="${p.goal[0]}" data-c="1"></canvas><div><b>${p.s}</b><small>${LANG==='zh'?SP[p.goal[0]].n:SP[p.goal[0]].n}${p.goal[1]?tr(`, ${p.goal[1]} lb or more`,`，${p.goal[1]} 磅以上`):tr(', any size','，大小不限')}</small></div>${S.sig[p.id]?`<b>${tr('Done','完成')}</b>`:''}</div>`).join('')}</div>
 <h3>${tr('Ranks','等级')}</h3><div class="led">${RANKS.map((q,i)=>`<p class="lg ${i<r?'good':i===r?'good cur':i===r+1?'nxt':'dim'}"><span>${i<=r?'✓ ':''}${q[1]}${i===r?` <em class="tag">${tr('You','当前')}</em>`:i===r+1?` <em class="tag nx2">${tr('Next','下一级')}</em>`:''}</span><b>${q[0].toLocaleString('en-US')}${RKPAY[i]?`, ${money(RKPAY[i])}`:''}</b></p>`).join('')}</div>
 <h3>${tr('How far your boat goes','你的船能去多远')}</h3><div class="led">${HULLS.flatMap(h=>FLEET[h].reach.map((m,i)=>[h,m,i])).map(([h,m,i])=>{const L=Object.keys(MILES).filter(k=>MILES[k]<=m),ok=hulls().includes(h)&&(boatSet(h).eng|0)>=i;return`<p class="lg ${ok?'good':'dim'}"><span>${ok?'✓ ':''}${BOATS[h].n}${tr(', ','，')}${lc(engName(i,h))}</span><b>${tr(`${m} miles, ${L.length>=9?'every island'+(L.length>9?' and Cortes Bank':''):L.length+' islands'}`,`${m} 英里，${L.length>=9?'所有岛'+(L.length>9?'和科尔特斯浅滩':''):L.length+' 座岛'}`)}</b></p>`}).join('')}</div>
 <p class="note">${tr('These are calm-day numbers. Wind, swell and fog shorten them. A party boat goes to every island for the price of a seat, unless it blows a gale.','这是风平浪静时的距离，风浪和雾会让它变短。包船付船票就能去任何一个岛，除非刮大风。')}</p>`;return h}
document.head.append(Object.assign(document.createElement('style'),{textContent:`.skh{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.skp{font:600 14px/1.2 Barlow,"PingFang SC",sans-serif;color:var(--soft);white-space:nowrap;font-variant-numeric:tabular-nums}.skr small.fx{font-size:15.5px;font-weight:600}.earn .lg span b{font:700 17px/1.2 var(--cond),"PingFang SC",sans-serif}.led .lg.cur{background:#fdf0dd;margin:0 -8px;padding-left:8px;padding-right:8px;border-radius:9px}.led .lg.nxt{color:var(--ink)}.led .lg.nxt b{color:#a63d06}.tag{font-style:normal;font:700 12.5px/1 Barlow,"PingFang SC",sans-serif;background:#7b2b83;color:#fff;border-radius:6px;padding:2.5px 7px;vertical-align:2px;white-space:nowrap}.tag.nx2{background:var(--gari);color:#241003}`}));
// ── range ── the far islands need a bigger engine, or a seat on a party boat
const engName=(i,k='skiff')=>{const r=FLEET[k].eng?.[i];return r?tr(r[0],r[1]):tr(BKIT.eng[i][1],BKIT.eng[i][2])};
