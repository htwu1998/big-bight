// ───────── Dots that stand where the place is ───────── the round mark sits on the real spot of the lake or island at any zoom, and only the name moves aside to find room.
// Before, mark and name were one piece, so a name that made way took the mark along: Castaic Lake stood on the coast at Santa Barbara, San Vicente out at sea (playtest, Dec 27)
const PNR=13;
// where a name may stand, seen from its dot: right, left, then above and below, straight or shifted. w and h are half its size
const pinSpots=(w,h)=>{const L=[[PNR+w,0],[-PNR-w,0]];for(const f of [0,.5,-.5,.85,-.85])L.push([w*f,PNR+h],[w*f,-PNR-h]);L.push([PNR*.6+w,PNR*.8+h],[PNR*.6+w,-PNR*.8-h],[-PNR*.6-w,PNR*.8+h],[-PNR*.6-w,-PNR*.8-h]);return L};
const boxOver=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
function pinsPlace(){const m=$('mapv'),W=m.clientWidth,H=m.clientHeight;if(!W||!vb)return;const key=LANG+tab+W+(document.fonts?.status||'')+'dot';if(PNW.k!==key){PNW.k=key;PNW.m.clear()}
 const wm=wideMap(),cd=$('card').getBoundingClientRect(),up=!wm&&cd.width>W*.6,g=AMO&&AM.free?-6:30,L=[],F=[],T=[],box=(r,p=3)=>[r.left-p,r.top-p,r.right+p,r.bottom+p];
 // the part of the chart you can see: under the top buttons, clear of the card
 const area=[wm?mapL()-10:up||cd.left>40?0:cd.right,wm?6:$('bar2').getBoundingClientRect().bottom+4,W,up?cd.top-4:H-4];
 for(const i of ['ava','bag1','cash1','openb']){const r=$(i)?.getBoundingClientRect();if(r?.width)F.push(box(r))}{const r=AMO?.btn.getBoundingClientRect();if(r?.width)F.push(box(r))}
 for(const e of $('pins').children){const id=e.id.slice(4),P=PLACES[id]||SHOPS[id],own=!!PLACES[id]&&Object.keys(PLACES).includes(id);e.classList.toggle('pl',own);if(e.hidden)continue;const X=(P.x-vb.x)*vb.s,Y=(P.y-vb.y)*vb.s,off=X<-g||X>W+g||Y<-g||Y>H+g||own&&!!AMO&&amOpen(id);e.classList.toggle('off',off);e.dot=null;if(off)continue;
  let z=PNW.m.get(e.id);if(!z){const r=e.firstElementChild.getBoundingClientRect();z=[r.width/2+1,r.height/2+1];if(z[0]>4)PNW.m.set(e.id,z)}
  // the pier, the harbor and the bait shop are three miles apart and keep the order 83-shore gives them. The names of the islands go round them
  if(!own){const x=parseFloat(e.style.left),y=parseFloat(e.style.top);if(Number.isFinite(x+y))T.push({e,x,y,w:z[0],h:z[1]});continue}
  e.dot=[X,Y];L.push({e,X,Y,w:z[0],h:z[1],c:pinSpots(...z),i:e.ps??0,b:null})}
 // only as far as it takes for their own names not to touch
 for(let n=0;n<40;n++){let moved=0;for(let i=0;i<T.length;i++)for(let j=0;j<i;j++){const a=T[i],b=T[j],dy=a.y-b.y,oy=a.h+b.h-Math.abs(dy);if(a.w+b.w-Math.abs(a.x-b.x)<=0||oy<=.05)continue;moved=1;const q=(oy/2+.1)*(dy<0?-1:1);a.y+=q;b.y-=q}/* under the buttons at the top, beside the round ones */for(const a of T)for(const f of F){if(!boxOver([a.x-a.w,a.y-a.h,a.x+a.w,a.y+a.h],f))continue;moved=1;if(f[1]<H*.25)a.y=f[3]+a.h+.3;else a.x=f[0]-a.w-.3}if(!moved)break}
 for(const a of T){a.x=clamp(a.x,area[0]+a.w+2,W-a.w-2);a.y=clamp(a.y,Math.min(area[1],area[3])+a.h,Math.max(area[1]+a.h,area[3]-a.h));a.e.style.left=a.x.toFixed(1)+'px';a.e.style.top=a.y.toFixed(1)+'px';F.push([a.x-a.w,a.y-a.h,a.x+a.w,a.y+a.h])}
 const at=(a,i)=>{const [x,y]=a.c[i];return[a.X+x-a.w,a.Y+y-a.h,a.X+x+a.w,a.Y+y+a.h]};for(const a of L)a.b=at(a,a.i);
 for(let n=0;n<5;n++){let moved=0;for(const a of L){let best=a.i,lo=1e9;a.c.forEach((q,i)=>{const b=at(a,i);let c=i*5-(i===a.e.ps?14:0);/* off the visible part costs most, then buttons and dots, then other names */c+=4*(Math.max(0,area[0]-b[0])+Math.max(0,b[2]-area[2]))*a.h+4*(Math.max(0,area[1]-b[1])+Math.max(0,b[3]-area[3]))*a.w;for(const f of F)c+=2.5*boxOver(b,f);for(const o of L)if(o!==a){c+=1.6*boxOver(b,o.b)+2.5*boxOver(b,[o.X-PNR,o.Y-PNR,o.X+PNR,o.Y+PNR]);/* a name nearer to somebody else's dot than to its own reads wrong */const near=q=>Math.hypot(Math.max(b[0]-q.X,0,q.X-b[2]),Math.max(b[1]-q.Y,0,q.Y-b[3]));if(near(o)<near(a)+3)c+=45}if(c<lo-.01){lo=c;best=i}});if(best!==a.i){a.i=best;a.b=at(a,best);moved=1}}if(!moved)break}
 for(const a of L){const [x,y]=a.c[a.i],s=a.e.style;a.e.ps=a.i;s.left=(a.X+x).toFixed(1)+'px';s.top=(a.Y+y).toFixed(1)+'px';s.setProperty('--dx',(-x).toFixed(1)+'px');s.setProperty('--dy',(-y).toFixed(1)+'px')}}
{const p0=pinsApart;pinsApart=function(){return $('mapv').classList.contains('apl')?pinsPlace():p0()};
 // Lakes on a phone: the whole state fits, with every dot clear of the round buttons on the right
 const g0=goalView;goalView=function(){const v=g0();if(tab!=='lake'||wideMap()||!AMO)return v;const W=$('mapv').clientWidth||innerWidth,r=AMO.btn.getBoundingClientRect(),X=Object.values(PLACES).filter(p=>!p.sea).map(p=>p.x),a=Math.min(...X),b=Math.max(...X),l=24,s=Math.min(v.s,(W-(r.width?W-r.left+PNR+6:24)-l)/(b-a)),cy=VIEW.lake[1]+VIEW.lake[3]/2;return{s,x:a-l/s,y:cy-(cy-v.y)*v.s/s}}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`.tg button.prt{background:none;box-shadow:inset 0 0 0 1.5px #e6d0c0;cursor:default}.tg .prt canvas{opacity:.55}.tg .prt b,.tg .prt small{color:var(--soft)}.tile .prt{font-weight:700;color:#7b2b83}
#mapv.apl #pins .pin.pl{padding:0;min-height:0}#mapv.apl #pins .pin.pl b{position:relative;padding:3px 7px}#mapv.apl #pins .pin.pl b::before{position:absolute;box-sizing:border-box;left:calc(50% + var(--dx,0px));top:calc(50% + var(--dy,0px));width:24px;height:24px;margin:-12px 0 0 -12px}
#mapv.apl #pins .pin.pl::before{content:'';position:absolute;left:calc(50% + var(--dx,0px));top:calc(50% + var(--dy,0px));width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%}#mapv.apl:has(#card:not(.min)) #pins .pin.pl.on b::before{background-color:#0a7cff}`}));
PNW.m.clear();if(vb&&!$('mapv').hidden)moveChart(1);
