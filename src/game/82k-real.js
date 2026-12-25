// ───────── Today, for real ───────── wind, swell and water temperature the buoys and the forecast give for each island today, from Nick's Bite Report (github.com/htwu1998/bite-report)
const RO={d:null,day:'',t:0,st:'',u:'https://htwu1998.github.io/bite-report/latest.json'};
// the copy inside Claude may not call other sites, so it carries one morning's readings: knots, direction, feet, seconds, °F, small craft advisory
const RO1={day:'2026-12-25',i:{catalina:[12,280,2.6,18,69.6,0],clemente:[10,310,3.6,17,69.6,0],nicolas:[13,280,8.9,15,64.2,1],sbi:[14,280,2.6,16,68.7,1],anacapa:[15,280,2.6,15,69.1,0],santacruz:[15,290,2.6,15,69.1,0],santarosa:[13,280,8.5,16,67.6,1],sanmiguel:[13,280,9.5,16,68.4,1]}};
const num1=(...a)=>a.find(x=>typeof x==='number'&&isFinite(x));
function roTake(j){if(j?.schema_version!==1||!Array.isArray(j.islands))return false;const o={};for(const i of j.islands){const t=i.today||{},w=t.wind||{},s=t.seas||{},q=t.water||{},kt=num1(w.forecast_kt,w.buoy_kt),ft=num1(s.score_uses==='buoy'?s.buoy_ft:NaN,s.forecast_ft,s.buoy_ft);if(kt===undefined||ft===undefined||!PLACES[i.id])continue;o[i.id]=[clamp(kt,0,45),num1(w.buoy_direction_deg,285),clamp(ft,.4,16),num1(s.score_uses==='buoy'?s.buoy_period_s:NaN,s.forecast_period_s,s.buoy_period_s)||0,num1(q.temperature_f)||0,(t.advisories||[]).length?1:0]}
 if(!Object.keys(o).length)return false;RO.d=o;RO.day=j.report_date||'';RO.t=Date.now();return true}
async function roGet(){if(RO.st==='…'||RO.d&&Date.now()-RO.t<18e5)return;if(window.claude){RO.d=RO1.i;RO.day=RO1.day;RO.t=Date.now();return}RO.st='…';try{const c=new AbortController(),k=setTimeout(()=>c.abort(),9000),r=await fetch(RO.u,{signal:c.signal});clearTimeout(k);const j=r.ok&&await r.json();RO.st=j&&roTake(j)?'':'x'}catch{RO.st='x'}
 if(RO.d)WXC={};if(open==='trip')renderPanel()}
const roOn=id=>S.sky==='real'&&PLACES[id]?.sea;
// yesterday's numbers are still a good guess; older ones are not "today"
const roFresh=()=>{if(!RO.d)return false;if(window.claude)return true;const a=Date.parse(RO.day+'T12:00Z'),b=Date.parse(calDay().d+'T12:00Z');return Math.abs(a-b)<=864e5};
const roFor=id=>roFresh()?RO.d[id]||(id==='cortes'?RO.d.clemente:id==='monica'?RO.d.catalina:null):null;
{const mk=makeWeather;makeWeather=(id,m,kind,R,R2)=>{if(kind!=='real')return mk(id,m,kind,R,R2);const r=roFor(id);if(!r)return mk(id,m,'auto',R,R2);const w=mk(id,m,r[0]>16?'wind':'clear',R,R2);
  // the forecast is for the windiest part of the day, which here is three in the afternoon
  Object.assign(w,{kind:'real',wind:clamp(r[0]/1.22,1,36),dir:r[1],swell:clamp(r[2],.4,10),per:r[3]});if(r[4]){w.air+=(r[4]-w.water)*.8;w.water=r[4]}return w};
 const wf=wxFor;wxFor=(id=S.place)=>{if(roOn(id)&&!RO.d)roGet();return wf(id)}}
// picking it means today's month too
{const pc=$('pbody').onclick;$('pbody').onclick=e=>{const b=e.target.closest('button[data-set=sky]');const r=pc(e);if(b&&S.sky==='real'){const m=+calDay().d.slice(5,7)-1;if(S.month!==m){S.month=m;save()}WXC={};roGet();if(open==='trip')renderPanel()}return r}}
{const wc=wxCard;wxCard=id=>{let h=wc(id);if(!roOn(id))return h;const r=roFor(id),d=RO.day?new Date(RO.day+'T12:00Z').toLocaleDateString(LANG==='zh'?'zh-CN':'en-US',{month:'short',day:'numeric',timeZone:'UTC'}):'';h=h.replace(/<button class="go alt" data-wait[^>]*>.*?<\/button>/,'');
  const t=r?`${tr(`Real buoys and the marine forecast, ${d}.`,`${d}的真实浮标读数和海洋预报。`)}${r[4]?' '+tr(`The water is ${Math.round(r[4])}°F.`,`水温 ${Math.round(r[4])}°F。`):''}${r[3]?' '+tr(`Waves come every ${Math.round(r[3])} seconds.`,`每 ${Math.round(r[3])} 秒一个浪。`):''}${r[5]?' '+tr('There is a small craft advisory out there right now.','现在那边真有小艇警告。'):''} ${tr('For the game only. Check the official forecast before a real trip.','只用于游戏。真要出海，请看官方预报。')}`:RO.st==='…'?tr('Getting today’s readings…','正在读取今天的数据……'):tr('No fresh reading for this island, so this is an ordinary forecast.','这个岛今天没有新读数，先用普通预报。');return h+`<p class="note rol">${t}</p>`}}
