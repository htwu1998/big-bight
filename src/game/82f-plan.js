// ───────── The trip on one page ───────── a float plan, the sheet you leave at the dock: where, what boat, who, when. Each line shows your choice, and opens when you tap it
const FPL={open:''},FPQ=['where','boat','who','when','len','wx','cash','pack','fish','rig'];
const plWord=k=>({where:tr('Where','去哪'),boat:tr('Boat','船'),who:tr('Who','同行'),when:tr('When','时间'),len:tr('How long','多久'),wx:tr('Weather','天气'),cash:tr('Cash','现金'),pack:tr('Packed','装备'),fish:tr('Fish','鱼'),rig:tr('Rig','钓组')})[k];
function plSay(k){const id=S.place,P=PLACES[id],bk=boatFor(P),B=BOATS[bk],l=tripLen(bk,id),cap=capTrip(bk);
 if(k==='where')return cap?tr('The captain picks the spots','钓点由船长定'):SPOTS[id][spotIx(id)].n;
 if(k==='boat'){const n=own(bk)&&tidy(boatSet(bk).name);return(n?n+tr(', ','，')+lc(B.n):B.n)+(cap?tr(', ','，')+(capKey()?tr(...CPS[capKey()].n):tr('whoever is up','船长随机')):'')}
 if(k==='who')return M.want?seatsOn()<2?tr('Just you, a kayak has one seat','只有你，皮划艇一个座位'):codeUp()?tr(`Friends, boat code ${codeUp()}`,`朋友，船号 ${codeUp()}`):tr('Friends can join','朋友可以加入'):tr('Just you','就你自己');
 if(k==='when')return`${MONTHS[S.month]}${tr(', ','，')}${clock(S.hour)}`;
 if(k==='len')return tr(l[1],l[2])+(l[0]?tr(`, ${l[0]} hours`,`，${l[0]} 小时`):'');
 if(k==='wx'){const w=wxFor(id),a=Math.round(windNow(w,7)),b=Math.round(peakWind(w));return`${wxName(w)}${tr(', ','，')}${tr(`wind ${a===b?a:`${Math.min(a,b)} to ${Math.max(a,b)}`} knots`,`风 ${a===b?a:`${Math.min(a,b)} 到 ${Math.max(a,b)}`} 节`)}`}
 if(k==='cash')return prsNow()?tr(`Take ${money(prsNow())}`,`带 ${money(prsNow())}`):tr(`All ${money(S.cash)}`,`全带上 ${money(S.cash)}`);
 if(k==='pack'){PKW='';pkFix();const B=pkB();return`${B.boat?tr('Boat locker','船上储物舱'):tr(...B.n)}${tr(', ','，')}${pkUsed()}/${B.w*B.h}`}
 if(k==='rig'){const r=RIG();return tr(`${RODS[r.rod].n}, ${r.lb} lb ${lc(LINES[r.line].n)}`,`${RODS[r.rod].n}，${r.lb} 磅${LINES[r.line].n}`)}
 return FPL.fish||''}
// what it costs and when you are back, on the button you leave with
function plFoot(){const id=S.place,bk=boatFor(PLACES[id]),l=tripLen(bk,id)[0],c=own(bk)?tripCost(id).all:seatOf(bk),b=$('pgo');if(b.disabled)return;const t=b.textContent;b.textContent='';b.append(el('b','',t),el('small','',[c?own(bk)?tr(`About ${money(c)} to run`,`开船约 ${money(c)}`):tr(`Seat ${money(c)}`,`船票 ${money(c)}`):own(bk)?'':tr('First ride free','第一次免费'),l?tr(`back around ${clock((S.hour+l)%24)}`,`约 ${clock((S.hour+l)%24)} 回来`):tr('no clock','不限时')].filter(Boolean).join(tr(', ','，')).replace(/^./,x=>x.toUpperCase())))}
// the page is written as plain sections (see renderPanel). Here they become lines of the plan, and only the open one keeps its insides
function planUi(B){const by={},keep=[];let k='';for(const n of [...B.childNodes]){const p=n.dataset?.p;if(p)k=p;if(k)(by[k]||(by[k]=[])).push(n);else keep.push(n)}
 FPL.fish=(by.fish||[]).flatMap(n=>n.querySelectorAll?[...n.querySelectorAll('.row b:first-child')].slice(0,2).map(b=>b.textContent):[]).map((t,i)=>i?lc(t):t).join(tr(', ','、'))||tr('Not much in this season','这个季节不多');
 const f=el('div','fpl');for(const q of FPQ){const L=by[q];if(!L)continue;const s=el('section','fp'+(FPL.open===q?' open':'')),h=el('button','fph');s.dataset.fp0=q;h.dataset.pl=q;h.setAttribute('aria-expanded',FPL.open===q);h.append(el('span','',plWord(q)),el('b','',plSay(q)));h.insertAdjacentHTML('beforeend',q==='rig'?'<svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>':'<svg class="i" viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg>');s.append(h);
  if(FPL.open===q&&q!=='rig'){const d=el('div','fpx');d.append(...L);if(q==='where'){const b=el('button','go alt',tr('Pick another place on the map','在地图上换个地方'));b.style.cssText='width:100%;margin-top:12px';b.onclick=e=>{e.stopPropagation();snd.click();if(TT.on)titleOut(1);closePanel(1);$('card').classList.add('min');moveChart()};d.append(b)}s.append(d)}else for(const n of L)n.remove();f.append(s)}
 B.append(f);$('ptitle').textContent=tr(`Trip to ${PLACES[S.place].s}`,`去${PLACES[S.place].s}`);plFoot()}
$('pbody').addEventListener('click',e=>{const b=e.target.closest?.('[data-pl]');if(!b)return;e.stopImmediatePropagation();const k=b.dataset.pl;snd.click();if(k==='rig')return panel('rig','trip');FPL.open=FPL.open===k?'':k;renderPanel();const s=$('pbody').querySelector(`[data-fp0="${k}"]`);if(s&&FPL.open)s.scrollIntoView({block:'nearest',behavior:calmUI.matches?'auto':'smooth'})},true);
// ───────── Names on the chart that do not sit on each other ───────── each label keeps close to its island and moves only as far as it must
const PNW={k:'',m:new Map()};
function pinsApart(){const m=$('mapv'),W=m.clientWidth;if(!W)return;const key=LANG+tab+W+(document.fonts?.status||'');if(PNW.k!==key){PNW.k=key;PNW.m.clear()}const L=[];for(const e of $('pins').children){if(e.hidden)continue;let z=PNW.m.get(e.id);if(!z){const r=e.firstElementChild.getBoundingClientRect();z=[r.width/2+2,r.height/2+2];if(z[0]>4)PNW.m.set(e.id,z)}const x=parseFloat(e.style.left),y=parseFloat(e.style.top);if(!Number.isFinite(x+y))continue;L.push({e,x,y,x0:x,y0:y,w:z[0],h:z[1]})}
 // the names stay on the part of the chart you can see: under the top buttons, clear of the island card
 const wm=wideMap(),cd=$('card').getBoundingClientRect(),up=!wm&&cd.width>W*.6,l=wm?mapL()-10:up||cd.left>40?0:cd.right,b=up?cd.top-6:m.clientHeight-6,t=wm?6:$('bar2').getBoundingClientRect().bottom+6;
 // on a wide screen the buttons at the top right stand over land, so only the names near them move
 const O=wm?['ava','bag1','cash1','openb'].map(i=>$(i)?.getBoundingClientRect()).filter(r=>r?.width).map(r=>({x:r.left+r.width/2,y:r.top+r.height/2,w:r.width/2+4,h:r.height/2+4})):[];
 for(let n=0;n<60;n++){let moved=0;for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j],dx=a.x-b.x,dy=a.y-b.y,ox=a.w+b.w-Math.abs(dx),oy=a.h+b.h-Math.abs(dy);if(ox<=0||oy<=0)continue;moved=1;if(oy<=ox*1.4){const q=oy/2+.3,s=dy<0?-1:1;a.y+=q*s;b.y-=q*s}else{const q=ox/2+.3,s=dx<0?-1:1;a.x+=q*s;b.x-=q*s}}for(const a of L)for(const o of O){const dx=a.x-o.x,dy=a.y-o.y,ox=a.w+o.w-Math.abs(dx),oy=a.h+o.h-Math.abs(dy);if(ox<=0||oy<=0)continue;moved=1;a.y=o.y+o.h+a.h+.3}for(const a of L){a.x=clamp(a.x,l+a.w+3,W-a.w-3);a.y=clamp(a.y,t+a.h,Math.max(t+a.h,b-a.h));a.x+=(a.x0-a.x)*.02;a.y+=(a.y0-a.y)*.02}if(!moved)break}
 for(const a of L){a.e.style.left=a.x.toFixed(1)+'px';a.e.style.top=a.y.toFixed(1)+'px'}}
{const s0=setChart;setChart=v=>{s0(v);pinsApart()};document.fonts?.ready?.then(()=>{if(!$('mapv').hidden)moveChart(1)})}
