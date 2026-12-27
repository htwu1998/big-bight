// ───────── Tides ───────── the real tide on the real day. Eight tide-making forces of the sun and the moon, fitted to NOAA's times for Avalon (December 2026: within 6 minutes and an inch). The other islands run a little later
const TDF=[[1.609,143.35],[.667,128.84],[1.217,210.11],[.698,189.87],[.469,130.19],[.181,120.8],[.387,207.1],[.133,182.9]],TDL={clemente:2,cortes:6,nicolas:20,sbi:6,anacapa:23,santacruz:23,santarosa:32,sanmiguel:38,coronados:-2,monica:2};
function tideFt(ms,id=S.place){const t=(ms-9467280e5)/36e5-(TDL[id]||0)/60,d=t/24,R=Math.PI/180,s=218.3165+13.17639648*d,h=280.4661+.98564736*d,p=83.3532+.11140353*d,N=(125.0445-.05295377*d)*R,T=15*(t+12)+180,c=Math.cos(N),n=Math.sin(N),m=-2.1*n;
 const V=[[2*T-2*s+2*h+m,1-.037*c],[2*T,1],[T+h-90-8.9*n,1.006+.115*c],[T-2*s+h+90+10.8*n,1.009+.187*c],[2*T-3*s+2*h+p+m,1-.037*c],[2*T+2*h-17.7*n,1.024+.286*c],[T-h+90,1],[T-3*s+h+p+90+10.8*n,1.009+.187*c]];return V.reduce((a,[v,f],i)=>a+TDF[i][0]*f*Math.cos((v-TDF[i][1])*R),2.701)}
// midnight in California, for today or for the day being fished
const TDD={k:'',ms:0,day:''};
function calDay(now=new Date()){const q={};for(const p of new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(now))q[p.type]=p.value;return{d:`${q.year}-${q.month}-${q.day}`,ms:Math.floor(now/1e3)*1e3-(+q.hour*3600+ +q.minute*60+ +q.second)*1e3}}
// Every trip has a real date: today, or the same day of the month you picked, the next time it comes round. The tide is that day's too
const RDY1={m:0,d:''},realDay=()=>{const m=Date.now()/6e4|0;if(RDY1.m!==m){RDY1.m=m;RDY1.d=calDay().d}return RDY1.d};
const tripDay=(m=S.month)=>{const d=TDD.day||realDay(),[y,q,n]=d.split('-').map(Number);if(m===q-1)return d;const Y=m<q-1?y+1:y,p=v=>String(v).padStart(2,'0');return`${Y}-${p(m+1)}-${p(Math.min(n,new Date(Date.UTC(Y,m+1,0)).getUTCDate()))}`};
const dayTxt=(d,o={year:'numeric',month:'short',day:'numeric'})=>new Date(d+'T12:00Z').toLocaleDateString(LANG==='zh'?'zh-CN':'en-US',{timeZone:'UTC',...o}),monthTxt=m=>tr(`${MONTHS[m]} ${tripDay(m).slice(0,4)}`,`${tripDay(m).slice(0,4)} 年${MONTHS[m]}`);
// The trip page opens on today. A month you pick, or one a plan picks for you, holds until that trip is over, and the next day it is today again
function dateFresh(){const t=realDay();if(S.dday===t||S.trip||S.dcs||S.planned||G.on)return;S.dday=t;S.month=+t.slice(5,7)-1;S.hour=6.6;save()}
function tideDay(){const k=(Date.now()/6e4|0)+TDD.day+'/'+S.month;if(TDD.k!==k){TDD.k=k;TDD.ms=calDay(new Date(tripDay()+'T20:00:00Z')).ms}return TDD.ms}
const tideH=(h=S.hour,id)=>tideFt(tideDay()+h*36e5,id);
// feet an hour, up or down
const tideRun=(h=S.hour,id)=>(tideH(h+.15,id)-tideH(h-.15,id))/.3;
// slack water is slow, running water is good, and the best of it is a little before the peak
const tideK=(h=S.hour,P=G.P||PLACES[S.place],id=P?.id)=>{if(!P?.sea)return 1;const f=clamp(Math.abs(tideRun(h,id))/1.15,0,1),k=.79+.52*f*f*(3-2*f);return P.deep?.5+.5*k:k};
const tideSt=(h=S.hour,id)=>{const r=tideRun(h,id);return Math.abs(r)<.28?'slack':r>0?'up':'down'};
// the turns of a day: hour, height, 1 for high and 0 for low
function tideTurns(id=S.place,a=0,b=24){const o=[];let q=tideRun(a,id);for(let h=a+.1;h<=b;h+=.1){const r=tideRun(h,id);if(q*r<=0&&q!==r)o.push([h-.1+.1*Math.abs(q)/(Math.abs(q)+Math.abs(r)),0,q>0?1:0]);q=r}o.forEach(t=>t[1]=tideH(t[0],id));return o}
const tideNm=s=>({slack:tr('Slack tide','平潮'),up:tr('Tide coming in','涨潮'),down:tr('Tide going out','退潮')})[s];
const tdFt=f=>uq('d',f.toFixed(1).replace('-','−'),f);
