// ───────── Wind and water that take their time ───────── the wind never jumps: it is always on its way to somewhere, a few knots an hour. The surface warms through the day and cools at night
// AIR: w and s = the wind (knots) and swell (feet) it is heading for, null when it stays as it is. q = what a band of warm water adds now. at = when it was last looked at, in hours out
// up, sw, wm = the most that wind, swell and water change in one hour (Nick's playtest, Dec 27: NW 4, 2, 16, 19, 6, 3 within one trip)
const AIR={w:null,s:0,q:0,at:0,p:0,up:7,sw:.8,wm:4};
function airTo(w,s){AIR.w=clamp(w,1,36);AIR.s=clamp(s,.4,10)}
// 1 while it builds, -1 while it eases
const airUp=()=>AIR.w===null||!G.w0?0:AIR.w-G.w0.wind>.5?1:G.w0.wind-AIR.w>.5?-1:0;
// what the forecast for the next two hours would say
const airPeak=()=>{const w={...G.w,wind:clamp((AIR.w??G.w0.wind)*(G.lee||1),1,38)};return Math.round(Math.max(windNow(w,S.hour+1),windNow(w,S.hour+2)))};
// how much the sun moves the surface, in °F either way. A shallow lake most, a deep cold one and the open sea least. Clouds take half of it
const AIRD={clearlake:2.4,tahoe:1,sea:.8,lake:1.8};
const airWater=(h=S.hour)=>{const P=G.P,w=G.w0;return w.water+(P.sea?AIRD.sea:AIRD[P.id]??AIRD.lake)*(1-.5*w.cover)*Math.cos((h-16.5)/12*Math.PI)+AIR.q};
function airStep(){if(!G.P||!G.w0||TC.on)return;const dh=clamp(G.out-AIR.at,0,3),w=G.w0;AIR.at=G.out;if(!dh)return;
 // on a shared boat the captain's weather is everybody's (76-mates)
 if(AIR.w!==null&&!(M.bt&&!isCap())){const a=w.wind;w.wind+=clamp(AIR.w-w.wind,-AIR.up*dh,AIR.up*dh);w.swell+=clamp(AIR.s-w.swell,-AIR.sw*dh,AIR.sw*dh);if((AIR.p+=Math.abs(w.wind-a))>1){AIR.p=0;pub()}if(Math.abs(w.wind-AIR.w)<.01&&Math.abs(w.swell-AIR.s)<.01)AIR.w=null}
 AIR.q+=clamp((S.trip&&evNow()?.k==='warm'?2:0)-AIR.q,-AIR.wm*dh,AIR.wm*dh);localWx()}
// time you let go by: with the clock's button, asleep, or on a rest. Waiting is resting (stNap in 80b)
function airWait(h){S.hour=(S.hour+h)%24;const o=G.w0;if(S.sky==='auto'&&!evNow()&&Math.random()<.15*h){G.w0={...makeWeather(S.place,S.month,'auto'),rk:Math.random()};airTo(G.w0.wind,G.w0.swell);G.w0.wind=o.wind;G.w0.swell=o.swell}G.out+=h;stNap(h);airStep();relight(1);G.here=presence();chips()}
{const l0=localWx;localWx=()=>{l0();if(G.P&&!TC.on)G.w.water=airWater()};
 const e0=enter;enter=(...a)=>{Object.assign(AIR,{w:null,q:0,at:0,p:0});const r=e0(...a);AIR.at=G.out;return r};
 const s0=stepEv;stepEv=()=>{airStep();return s0()}}
