// ───────── Hot and cold ───────── one temperature for the whole game (Rick, Dec 27: too hot or too cold wears you down, and going inside slows that or stops it). The day's weather, the hour, the wind, sun and rain make what it feels like where you stand; the body follows it slowly, and quickly back to normal once you are inside. Only a body that is really cold or hot loses strength (80b)
// TMP.b = the body: -1 freezing, 0 fine, +1 overheated. TMP.f = what it feels like, in °F. TMP.q = how sheltered: 0 in the open, 1 in a warm room
// src: other places say what they are like: a function that gives {air, wind (knots), sun, rain, q, shade} or null. coat: how warm the clothes are, 0 to 1
const TMP={b:0,f:68,q:0,src:[],coat:[],on:0,said:0,at:0,h0:0,t:0};
HIC.cold='<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500"/>';HIC.sunny='<circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200L19 19M19 5l-1.800 1.800M6.800 17.200L5 19"/>';HIC.hot='<path d="M5 9h11v6a5 5 0 01-5 5H10a5 5 0 01-5-5zM16 11h1.500a2.500 2.500 0 010 5H16M8 3c-1 1.500 1 2 0 3.500M12 3c-1 1.500 1 2 0 3.500"/>';
const tmpAdd=d=>{TMP.b=clamp(TMP.b+d,-1,1)},tmpCoat=()=>clamp(Math.max(0,...TMP.coat.map(f=>{try{return+f()||0}catch{return 0}})),0,.9);
// how much the air swings between the afternoon and the hours before dawn: little over the sea, a lot in the hills
const TMSW={bigbear:14,crowley:15,tahoe:14,castaic:12,sanvicente:11,clearlake:12},tmpDay=(id,h)=>(TMSW[id]||3.5)*Math.cos((h-15)/12*Math.PI);
const tmpSun=(h,c,r)=>clamp(Math.sin((h-6.2)/13*Math.PI),0,1)*(1-.8*clamp(c||0,0,1))*(1-clamp(r||0,0,1));
// the weather of a place at an hour, as a source
function tmpWx(id,w,h,o={}){return{air:w.air+tmpDay(id,h),wind:windNow(w,h),sun:tmpSun(h,w.cover,w.rain),rain:w.rain||0,q:0,shade:0,...o}}
function tmpHere(){for(const f of TMP.src){let r=null;try{r=f()}catch(e){}if(r)return r}
 if(G.on&&G.P&&!MG.on){const b=G.boat,own_=own(b)?boatSet(b):null,roof=b==='kayak'||b==='smpier'?0:b==='skiff'?(own_?.top?.5:0):.45;return tmpWx(G.P.id,G.w,S.hour,{q:CB.on?1:typeof cbInA==='function'&&FRE.on&&cbInA()?.9:0,shade:roof})}
 // the two ships: warm rooms, open decks
 if(PY.on){const y=YWK.y,z=YWK.z,inn=y<PYD.d1-.6||Math.abs(y-PYD.d1)<.6&&z<8.6||Math.abs(y-PYD.d2)<.6&&z<11.4;return tmpWx('catalina',wxFor('catalina'),PY.hr??S.hour,{q:inn&&!JS.on?1:0,shade:.3})}
 if(typeof MS!=='undefined'&&MS.on&&!MS.ride)return tmpWx('catalina',wxFor('catalina'),S.hour,{q:MS.lv||MS.ww||MS.br?1:0,shade:.2});return null}
// wind chill below fifty, a breeze that takes a little off above it, sun and rain on top
function tmpFeel(s){const o=1-clamp(s.q||0,0,1),mph=(s.wind||0)*1.15*o,T=s.air;let f=T<=50&&mph>3?35.74+.6215*T-35.75*Math.pow(mph,.16)+.4275*T*Math.pow(mph,.16):T-mph*.22*clamp((78-T)/20,0,1);f+=(9*(s.sun||0)-7*(s.rain||0))*(1-(s.shade||0))*o;/* a room is at room warmth */return lerp(f,70,1-o)}
// what the place does to you: -1 to 1, nothing between fifty two and eighty two
const tmpPush=(f,q=0)=>{const k=1-clamp(q,0,1),c=clamp((52-f)/42,0,1)*(1-tmpCoat()),h=clamp((f-82)/22,0,1);return(h-c)*k};
function tmpStep(dt,r){const f=TMP.f=tmpFeel(r),q=TMP.q=clamp(r.q||0,0,1),w=tmpPush(f,q),b=TMP.b,back=Math.abs(w)<Math.abs(b)||w*b<0;TMP.b=w+(b-w)*Math.exp(-dt/(back?lerp(26,9,q):48));if(!w&&Math.abs(TMP.b)<.004)TMP.b=0;
 const a=Math.abs(TMP.b),lose=a>.12?(a-.12)/.88:0,trip=G.on&&!!S.trip;
 // by the trip's clock out on the water, by your own where no clock runs. Inside, the day itself stops wearing you down as well
 if(lose&&q<1)stAdd(-lose*(1-q)*(trip?18*dt/HR:.15*dt));if(q>0&&trip&&G.mode!=='fight')stAdd(q*4*(stSleepy()?1.8:1)*dt/HR);
 if(a>.42&&q<.5&&!(TMP.said&(TMP.b<0?1:2))){TMP.said|=TMP.b<0?1:2;const c=TMP.b<0?tr('You are chilled through. Get inside, or drink something hot.','冻透了，进屋里待会儿，或者喝点热的。'):tr('Too much sun. Find some shade or a cold drink.','晒得发晕，找个阴凉，或者喝点凉的。');G.on?feed(c):say(c)}}
function tmpTick(){const n=performance.now(),dt=Math.min(1.2,(n-(TMP.t||n))/1000);TMP.t=n;if(document.hidden||!dt)return;const r=G.on&&(G.pause||G.moving)||TT.on||RIDE.on?undefined:tmpHere();if(r===undefined)return tmpDraw();/* a new trip, or another ship, starts comfortable */const k=G.on?S.trip||1:r?2:0;if(k!==TMP.h0){TMP.h0=k;TMP.said=0;TMP.b=0}TMP.on=r?1:0;if(r)tmpStep(dt,r);tmpDraw()}
// ── what you see of it ── a small sign beside the weather only when the place is too cold or too hot for you, and frost or glare at the edge of the picture
let tmpV=null;function tmpDraw(){if(!tmpV){tmpV=el('div');tmpV.id='tmv';tmpV.setAttribute('aria-hidden','true');document.body.append(tmpV)}const b=TMP.on?TMP.b:0,o=Math.round(clamp((Math.abs(b)-.22)/.6,0,1)*(calmUI.matches?.6:.9)*20)/20;if(tmpV._o!==o){tmpV._o=o;tmpV.style.opacity=o}const c=b<0?'c':'h';if(o&&tmpV.className!==c)tmpV.className=c;tmpChip()}
const tmpSay=()=>{const w=tmpPush(TMP.f,TMP.q);return TMP.on&&TMP.q<.9&&(Math.abs(w)>.1||Math.abs(TMP.b)>.2)?(w||TMP.b)<0?'cold':'sunny':''};
function tmpChip(){if(!G.on)return;const e=$('wx');if(!e||!e.children.length)return;const k=tmpSay();let c=$('tmc');if(!k){c?.remove();return}if(!c||c.parentNode!==e){c?.remove();c=el('span','gl hc');c.id='tmc';e.insertBefore(c,e.children[Math.min(2,e.children.length)]||null)}const v=k+Math.round(TMP.f);if(c.dataset.v===v)return;c.dataset.v=v;c.className='gl hc '+k;c.innerHTML=`${hic(k)}<b>${uq('t',Math.round(TMP.f),TMP.f)}°</b>`;c.title=tr(`Feels like ${Math.round(TMP.f)}°F`,`体感 ${Math.round(TMP.f)}°F`);c.setAttribute('aria-label',c.title);const top=e.children[0].offsetTop;while(e.children.length>3&&e.lastElementChild.offsetTop>top+4&&e.lastElementChild!==c)e.lastElementChild.remove()}
{const c0=chips;chips=()=>{c0();tmpChip()};setInterval(()=>{try{tmpTick()}catch(e){console.warn('temperature',e)}},400);
 // a cup from the kettle in the cabin warms you too
 let k0=0;setInterval(()=>{const k=CB.kt>0;if(k0&&!k&&CB.on)tmpAdd(.5);k0=k},500)}
document.head.append(Object.assign(document.createElement('style'),{textContent:'#wx .hc.cold{background:#2f7fd0;color:#fff}#wx .hc.sunny{background:#ff8a1c;color:#241000}#tmv{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:1;transition:opacity 1.2s}#tmv.c{background:radial-gradient(ellipse at center,transparent 52%,rgba(190,225,255,.30) 82%,rgba(225,242,255,.62) 100%)}#tmv.h{background:radial-gradient(ellipse at center,transparent 50%,rgba(255,170,60,.20) 82%,rgba(255,120,20,.42) 100%)}'}));
