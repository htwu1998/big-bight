// ───────── A slow phone starts light ───────── (Rick, Dec 29: "somebody says the beginner's lesson stutters on a Mate 70") the picture used to begin with everything on and give things up one by one while the player was learning to cast, and again on every visit. Now this device remembers what it can carry, a phone nobody knows yet starts without the costliest shade, and what turned out too heavy is said once where it is chosen.
// v: what this device carries. ao, off: that part of the finish is gone. d: fewer picture points (G.dmax). f: how often going back up failed. s: it has been slow. h: the hint was given
const PHL={k:'big-bight-pace',v:null,said:{},up:-1};
const phlSlow=()=>S.gfx===2||!!PHL.v?.s;
const phlNow=()=>({ao:GLOW.noao?1:0,off:GLOW.off?1:0,d:G.dmax?+G.dmax.toFixed(2):0}),phlCost=v=>v.off*100+v.ao*10+(v.d?1/v.d:0);
function phlKeep(o){PHL.v={...(PHL.v||{f:0,s:0}),...o};try{localStorage.setItem(PHL.k,JSON.stringify(PHL.v))}catch{}}
function phlStart(){let v=null;try{v=JSON.parse(localStorage.getItem(PHL.k)||'null')}catch{}if(v&&typeof v==='object'){PHL.v={ao:v.ao?1:0,off:v.off?1:0,d:num(v.d,0,2),f:num(v.f,0,4)|0,s:v.s?1:0,h:v.h?1:0};v=PHL.v}if(S.gfx)return;if(v){GLOW.noao=v.ao;GLOW.off=v.off;if(v.d)G.dmax=v.d;QL.wait=Math.min(300,20*3**v.f)}else if(matchMedia('(pointer:coarse)').matches&&!/iPhone|iPad|Macintosh/.test(navigator.userAgent))GLOW.noao=1}
// lighter is kept at once, better only when it has held for half a minute
function phlLook(){if(S.gfx||GLOW.bad||GLOW.pend||document.hidden||!(G.on||MG.on||TT.on||RIDE.on))return;const n=phlNow(),v=PHL.v;if(!v)return QL.t>30||n.off?phlKeep({...n,s:n.off}):0;const a=phlCost(n),b=phlCost(v);if(a>b){const back=PHL.up>=0;PHL.up=-1;return phlKeep({...n,s:n.off||v.s,f:back?Math.min(4,v.f+1):v.f})}
 if(a<b){if(PHL.up<0)PHL.up=QL.t;else if(QL.t-PHL.up>30){PHL.up=-1;phlKeep({...n,s:n.off?1:0,f:0})}}else{/* it went up and had to come down again */if(PHL.up>=0)phlKeep({f:Math.min(4,v.f+1)});PHL.up=-1}}
setInterval(phlLook,1500);
// a word where something heavy is switched on, once a visit and only on a device that has been slow
function phlHint(k){if(!phlSlow()||PHL.said[k])return;PHL.said[k]=1;const t=k==='ar'?tr('If it stutters, take the glasses off','卡的话，摘掉眼镜会更流畅'):tr('This device runs smoother in clear weather','这台设备在晴天会更流畅');setTimeout(()=>MG.on&&typeof prSay==='function'?prSay(t,3200):say(t),60)}
const phlWet=k=>k==='rain'||k==='storm';
// on the trip page the heavy skies carry it in the open
const phlLine=()=>phlSlow()&&phlWet(S.sky)?`<p class="note lgn">${tr('Heavier to draw. This device runs smoother in clear weather.','雨天更费性能，这台设备选晴天会更流畅。')}</p>`:'';
phlStart();
