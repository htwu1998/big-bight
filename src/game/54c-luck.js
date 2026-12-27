// ───────── Every spot has its own day ───────── hot, normal or quiet, rolled once per trip. A school thins out as it is fished, and your chart remembers what you learn
const LUCK=[{w:.42,r:.42,cap:7},{w:1,r:1,cap:12},{w:1.3,r:1.25,cap:19}],LKD={at:0,said:{}};
// same roll on every phone of a shared boat, because it grows from the shared forecast
function luckPlan(id,seed){const R=seeded((seed|0)+strSeed(id)*31+7),L=SPOTS[id],o=L.map(()=>1),ix=L.map((s,i)=>i).filter(i=>L[i].kind!=='deep');for(let i=ix.length;i>1;){const j=Math.floor(R()*i--);[ix[i],ix[j]]=[ix[j],ix[i]]}
 const n=ix.length,hot=n>3&&R()<.25?2:1,cold=n>3?(R()<.35?2:1):R()<.6?1:0;for(let i=0;i<hot;i++)o[ix[i]]=2;for(let i=0;i<cold;i++)o[ix[n-1-i]]=0;L.forEach((s,i)=>{if(s.kind==='deep'){const q=R();o[i]=q<.18?0:q<.4?2:1}});return o}
const dayOn=(P=G.P)=>G.on&&P===G.P&&S.trip?.luck&&S.trip.id===P?.id&&!TC.on?S.trip:null;
const useOf=(i,T=S.trip)=>{const a=T.sp||(T.sp={});return a[i]||(a[i]=[0,0,0,0])}; // hours here, your fish, the boat's fish, how hard it has been fished
const luckOf=(i=G.P?.sp.i)=>S.trip?.luck?.[i]??1,thinOf=(i=G.P?.sp.i)=>{const u=S.trip?.sp?.[i]?.[3]||0,c=LUCK[luckOf(i)].cap;return clamp((u-c*.35)/c,0,1)};
const luckW=P=>dayOn(P)?LUCK[luckOf()].w*(1-.35*thinOf()):1,biteK=()=>luckK()*tideK()*drfBite();
// how good the day itself is, before the tide
function luckK(){const T=dayOn();return T?LUCK[luckOf()].r*(1-.55*thinOf())*(T.bet===0?.75:1):1}
function boatFish(mine,k,w){const T=dayOn();if(!T)return;const u=useOf(G.P.sp.i);u[mine?1:2]++;u[3]+=mine?1:.12;if(mine&&k)chartIt(G.P.id,G.P.sp.i,k,w)}
function luckStart(T,seed){T.luck=luckPlan(T.id,seed);T.sp={};LKD.at=G.out;LKD.said={}}
// time passes: this spot gets fished, the others rest
function luckStep(){const T=dayOn();if(!T){LKD.at=G.out;return}const dh=clamp(G.out-LKD.at,0,3),i=G.P.sp.i,u=useOf(i);LKD.at=G.out;u[0]+=dh;u[3]+=dh*1.1;for(const j in T.sp)if(+j!==i)T.sp[j][3]=Math.max(0,T.sp[j][3]-dh*1.3);
 if(u[0]>.45&&chartIt(T.id,i))feed(tr(`On your chart now: ${fameOf(T.id,i)}`,`记到海图上了：${fameOf(T.id,i)}`),'ev');
 if(T.cap||M.bt&&!isCap()||HL()>1||G.moving)return;const l=luckOf(i),t=thinOf(i),tell=(k,s)=>{if(LKD.said[k+i])return;LKD.said[k+i]=1;feed(s,'ev')};
 if(l===0&&u[0]>.8)tell('q',tr('Quiet here today. Another spot may be better','今天这里没什么口，换个钓点试试'));else if(l===2&&u[0]>.4&&t<.3)tell('h',tr('They are biting well here today','今天这里口很好'));if(t>.62)tell('t',tr('The bite is thinning out. A move would help','这里的鱼快钓散了，该挪一挪'))}
// ── your chart ── a spot goes on it once you have fished there. [your fish, biggest kind, its weight]
function chartAll(){if(!S.chart){S.chart={};for(const id in S.spot||{})if(SPOTS[id]?.[S.spot[id]])S.chart[id]={[SPOTS[id][S.spot[id]].k]:[0,'',0]}}return S.chart}
const chartOf=(id,i)=>chartAll()[id]?.[SPOTS[id][i].k],charted=(id,i)=>i===0||!!chartOf(id,i);
function chartIt(id,i,k,w){const C=chartAll(),q=C[id]||(C[id]={}),n=SPOTS[id][i].k,isNew=!q[n]&&i>0,o=q[n]||(q[n]=[0,'',0]);if(k){o[0]++;if(w>o[2]){o[1]=k;o[2]=+w.toFixed(1)}}return isNew}
const nmS=k=>LANG==='zh'?SP[k].n:lc(SP[k].n.replace(/^(California|Pacific|Common|Shortfin|Barred|Black|Lahontan) (?=.)/,''));
function fameOf(id,i){const s=SPOTS[id][i],f=s.fam,up=t=>t[0].toUpperCase()+t.slice(1),n=Object.keys(placeAt(id,i).fish).length;if(s.kind==='deep')return tr(`Deep drop, ${n} kinds`,`深海，${n} 种鱼`);if(!f.length)return tr(`A bit of everything, ${n} kinds`,`什么都有一点，${n} 种`);if(f.length===1)return tr(`${up(nmS(f[0]))} stronghold`,`${nmS(f[0])}窝子`);return tr(`${up(nmS(f[0]))} and ${nmS(f[1])}`,`${nmS(f[0])}和${nmS(f[1])}`)}
// one line for the spot list: what your chart says, and how it is going today
function spotNote(id,i,go){const c=chartOf(id,i);if(!charted(id,i))return tr('New to you. Fish it once and it goes on your chart','还没去过，钓过一次就记到海图上');let t=fameOf(id,i);if(c?.[0])t+=tr(`. You: ${c[0]} fish, best ${nmS(c[1])} ${Math.round(c[2])||'<1'} lb`,`。你钓过 ${c[0]} 条，最大${nmS(c[1])} ${Math.round(c[2])||'不到 1'} 磅`);return t}
function todayNote(i){const u=S.trip?.sp?.[i];if(!u||u[0]<.4)return'';return thinOf(i)>.6?tr('Fished down for now','暂时钓散了'):[tr('Quiet today','今天没口'),tr('Steady today','今天一般'),tr('Hot today','今天口好')][luckOf(i)]}
